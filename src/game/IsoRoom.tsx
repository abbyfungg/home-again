import { memo, useEffect, useRef, useState, type CSSProperties } from 'react'
import { accentSvg } from './paint'
import type { Avatar, IsoItem, LifeChapter } from '../types'
import { FLOOR, LIGHT, ROOM_H, ROOM_W, SHELL, SURFACES, isoDef, windowFor } from '../data/iso'
import { AvatarArt } from '../art/AvatarArt'

const ASPECT = ROOM_W / ROOM_H

function inPoly(x: number, y: number, P: [number, number][]) {
  let c = false
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}
/** Is the drawing actually painted at this screen point (not just inside its picture box)? */
const alphaCache = new Map<string, { w: number; h: number; a: Uint8ClampedArray }>()
function opaqueAt(img: HTMLImageElement, x: number, y: number) {
  const b = img.getBoundingClientRect()
  if (x < b.left || x > b.right || y < b.top || y > b.bottom || !img.naturalWidth) return false
  let m = alphaCache.get(img.src)
  if (!m) {
    const w = Math.min(256, img.naturalWidth), h = Math.round((w * img.naturalHeight) / img.naturalWidth)
    const c = document.createElement('canvas'); c.width = w; c.height = h
    const ctx = c.getContext('2d')!; ctx.drawImage(img, 0, 0, w, h)
    try { m = { w, h, a: ctx.getImageData(0, 0, w, h).data } } catch { return true }
    alphaCache.set(img.src, m)
  }
  let fx = (x - b.left) / b.width
  if (getComputedStyle(img.parentElement!).transform.includes('-1')) fx = 1 - fx
  const px = Math.floor(fx * m.w), py = Math.floor(((y - b.top) / b.height) * m.h)
  return m.a[(py * m.w + px) * 4 + 3] > 40
}
/** Rugs lie flat on the floor: always under everything that stands on the floor (but above the walls). */
export const depthOf = (it: IsoItem) => (isoDef(it.type).flatFloor ? 1.5 : it.z ?? (isoDef(it.type).layer === 'wall' ? 1 : it.y))
/** Interaction anchor: roughly the front-centre of the object's footprint. */
const anchor = (it: IsoItem) => ({ x: it.x, y: isoDef(it.type).layer === 'wall' ? Math.max(60, it.y + 18) : it.y })

/** One drawn object. Line-art items can be tinted: colour sits under the strokes via multiply. */
export const IsoSprite = memo(function IsoSprite({ it, style, className, onPointerDown, onClick, weather }: { it: IsoItem; style?: CSSProperties; className?: string; onPointerDown?: (e: React.PointerEvent) => void; onClick?: (e: React.MouseEvent) => void; weather?: string }) {
  const def = isoDef(it.type)
  const base = it.type === 'window' ? windowFor(weather) : def.src
  const [accent, setAccent] = useState<string | null>(null)
  useEffect(() => { let on = true; if (def.accent && it.tint) accentSvg(def.src, it.tint).then((u) => on && setAccent(u)); else setAccent(null); return () => { on = false } }, [def.accent, def.src, it.tint])
  const src = it.paint ?? accent ?? base
  return (
    <div className={`iso-sprite ${className ?? ''}`} data-id={it.id} onPointerDown={onPointerDown} onClick={onClick}
      style={{ left: `${it.x}%`, top: `${it.y}%`, width: `${it.w}%`, transform: `translate(-50%, -100%)${def.flat ? ` skewY(${it.x < 49.4 ? -27 : 27}deg)` : ''}${it.flip ? ' scaleX(-1)' : ''}`, ...style }}>
      <img src={src} alt="" draggable={false} />
      {it.imageUrl && <div className="iso-poster-img" style={{ backgroundImage: `url(${it.imageUrl})` }} />}
    </div>
  )
})

export function IsoRoom({ items, mode, avatar, chapter, onInteract, selectedId, onSelect, onMove, onDrop, memoryIds, paused, night, guest, weather }: {
  items: IsoItem[]
  mode: 'play' | 'build' | 'view'
  avatar?: Avatar
  chapter?: LifeChapter
  onInteract?: (it: IsoItem) => void
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  onMove?: (id: string, x: number, y: number) => void
  /** after a drag: z to sit on top of the furniture it was dropped on (undefined = on the floor) */
  onDrop?: (id: string, z: number | undefined) => void
  memoryIds?: Set<string>
  paused?: boolean
  night?: boolean
  weather?: string
  guest?: { look: Avatar; x: number; y: number; name: string }
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ x: 50, y: 82 })
  const [walking, setWalking] = useState(false)
  const [facing, setFacing] = useState(1)
  const keys = useRef(new Set<string>())
  const target = useRef<{ x: number; y: number } | null>(null)
  const posRef = useRef(pos); posRef.current = pos
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null)
  const pressedItem = useRef(false) // a press that started on an item is never a 'click on the floor'

  const interactive = items.filter((it) => isoDef(it.type).act)
  const near = mode === 'play' ? interactive.map((it) => ({ it, d: Math.hypot(anchor(it).x - pos.x, (anchor(it).y - pos.y) * 1.4) })).filter((o) => o.d < 17).sort((a, b) => a.d - b.d)[0]?.it : undefined
  const nearRef = useRef(near); nearRef.current = near

  // walking loop
  useEffect(() => {
    if (mode !== 'play') return
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,textarea,select,[role="dialog"]') || paused) return
      const k = e.key.toLowerCase()
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { keys.current.add(k); target.current = null; e.preventDefault() }
      if ((k === 'e' || k === 'enter') && nearRef.current) { e.preventDefault(); onInteract?.(nearRef.current) }
    }
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase())
    window.addEventListener('keydown', down); window.addEventListener('keyup', up)
    let raf = 0, last = performance.now()
    const tick = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000); last = t
      let vx = 0, vy = 0
      const K = keys.current
      if (!paused) {
        if (K.has('arrowleft') || K.has('a')) vx -= 1
        if (K.has('arrowright') || K.has('d')) vx += 1
        if (K.has('arrowup') || K.has('w')) vy -= 1
        if (K.has('arrowdown') || K.has('s')) vy += 1
        if (target.current) {
          const dx = target.current.x - posRef.current.x, dy = target.current.y - posRef.current.y
          const dist = Math.hypot(dx, dy)
          if (dist < 0.8) target.current = null
          else { vx = dx / dist; vy = dy / dist }
        }
      }
      if (vx || vy) {
        const len = Math.hypot(vx, vy); const sp = 22
        const nx = posRef.current.x + (vx / len) * sp * dt, ny = posRef.current.y + (vy / len) * sp * 0.8 * dt
        if (inPoly(nx, ny, FLOOR)) setPos({ x: nx, y: ny })
        else if (inPoly(nx, posRef.current.y, FLOOR)) setPos({ x: nx, y: posRef.current.y })
        else if (inPoly(posRef.current.x, ny, FLOOR)) setPos({ x: posRef.current.x, y: ny })
        else target.current = null
        if (vx) setFacing(vx > 0 ? 1 : -1)
        setWalking(true)
      } else setWalking(false)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [mode, paused, onInteract])

  const toPct = (e: { clientX: number; clientY: number }) => {
    const r = ref.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }
  }

  const onFloorClick = (e: React.MouseEvent) => {
    if (mode === 'build') { if (pressedItem.current) { pressedItem.current = false; return } if (!(e.target as HTMLElement).closest('.iso-sprite')) onSelect?.(null); return }
    if (mode !== 'play') return
    const p = toPct(e)
    if (inPoly(p.x, p.y, FLOOR)) target.current = p
  }

  const sorted = [...items].sort((a, b) => depthOf(a) - depthOf(b))
  const charScale = 0.82 + 0.3 * ((pos.y - 52) / 43)
  const charW = 14.5 * charScale
  const charDepth = pos.y + 0.2

  return (
    <div ref={ref} className={`iso-room ${mode}`} style={{ aspectRatio: `${ASPECT}` }} onClick={onFloorClick}
      onPointerMove={(e) => {
        if (!drag.current) return
        const p = toPct(e)
        const nx = Math.max(2, Math.min(98, p.x - drag.current.dx)), ny = Math.max(4, Math.min(99, p.y - drag.current.dy))
        const moving = items.find((i) => i.id === drag.current!.id)
        // a rug's centre has to stay on the floor
        if (moving && isoDef(moving.type).flatFloor && !inPoly(nx, ny - (moving.w * ROOM_W) / ROOM_H * 0.18, FLOOR)) return
        onMove?.(drag.current.id, nx, ny)
      }}
      onPointerUp={() => {
        const d = drag.current; drag.current = null
        if (!d || !onDrop || !ref.current) return
        const it = items.find((i) => i.id === d.id); if (!it) return
        if (SURFACES.has(it.type) || isoDef(it.type).layer === 'wall' || isoDef(it.type).flatFloor) return
        // the dropped thing's feet: is it inside a bed / desk / shelf drawing? then it sits on top
        const r = ref.current.getBoundingClientRect()
        const fx = r.left + (it.x / 100) * r.width, fy = r.top + (it.y / 100) * r.height - 2
        const hosts = items.filter((h) => h.id !== it.id && SURFACES.has(h.type)).map((h) => ({ h, el: ref.current!.querySelector<HTMLElement>(`[data-id="${h.id}"]`) }))
          .filter(({ el }) => { if (!el) return false; const img = el.querySelector('img'); return !!img && opaqueAt(img, fx, fy) })
          .sort((a, b) => depthOf(b.h) - depthOf(a.h))
        onDrop(it.id, hosts[0] ? depthOf(hosts[0].h) + 0.3 : undefined)
      }}>
      <img className="iso-shell" src={SHELL} alt="" draggable={false} />
      {sorted.map((it) => {
        const def = isoDef(it.type)
        const isNear = near?.id === it.id
        return (
          <IsoSprite key={it.id} it={it} weather={weather}
            className={`${def.act && mode === 'play' ? 'act' : ''} ${isNear ? 'near' : ''} ${selectedId === it.id ? 'selected' : ''} ${mode}`}
            style={{ zIndex: Math.round(depthOf(it) * 10) }}
            onClick={(e) => { e.stopPropagation(); if (mode === 'play' && def.act) onInteract?.(it); if (mode === 'build') onSelect?.(it.id) }}
            onPointerDown={mode === 'build' ? (e) => {
              e.stopPropagation(); pressedItem.current = true; onSelect?.(it.id)
              const p = toPct(e); drag.current = { id: it.id, dx: p.x - it.x, dy: p.y - it.y }
              ;(e.currentTarget.parentElement as HTMLElement).setPointerCapture?.(e.pointerId)
            } : undefined} />
        )
      })}
      {memoryIds && mode !== 'build' && items.filter((it) => memoryIds.has(it.id)).map((it) => (
        <span key={'m' + it.id} className="iso-memory" style={{ left: `${it.x + it.w * 0.3}%`, top: `${it.y - 6}%`, zIndex: 9000 }} aria-hidden>✦</span>
      ))}
      {mode === 'play' && avatar && (
        <div className="iso-char" style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${charW}%`, zIndex: Math.round(charDepth * 10), transform: `translate(-50%, -100%) scaleX(${facing})` }}>
          <AvatarArt avatar={avatar} chapter={chapter} walking={walking} fill />
        </div>
      )}
      {guest && (
        <div className="iso-char" style={{ left: `${guest.x}%`, top: `${guest.y}%`, width: `${14.5 * (0.82 + 0.3 * ((guest.y - 52) / 43))}%`, zIndex: Math.round(guest.y * 10) + 1, transform: 'translate(-50%, -100%) scaleX(-1)' }}>
          <AvatarArt avatar={guest.look} fill />
        </div>
      )}
      <img className="iso-light" src={LIGHT.src} alt="" style={{ left: `${LIGHT.x}%`, top: `${LIGHT.y}%`, width: `${LIGHT.w}%`, opacity: night ? 0.5 : weather === 'sunny' || weather === 'sunset' ? 0.85 : 0, transition: 'opacity 1s' }} />
      {mode === 'play' && near && (
        <button className="iso-prompt" style={{ left: `${anchor(near).x}%`, top: `${Math.min(anchor(near).y, pos.y) - 30}%` }} onClick={(e) => { e.stopPropagation(); onInteract?.(near) }}>
          <kbd>E</kbd>{near.label ?? isoDef(near.type).name}
        </button>
      )}
    </div>
  )
}
