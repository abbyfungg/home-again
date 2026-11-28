import { memo, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPE } from 'react'
import type { Avatar, Design, FurnitureItem, Home, LifeChapter, SurfaceStyle, Weather } from '../types'
import { furnitureDef, WALL_BOTTOM, type FurnitureDef } from '../data/furniture'
import { ART } from '../art/FurnitureArt'
import { TextureDef, shade, INK } from '../art/kit'
import { patternById } from '../data/patterns'
import { AvatarArt, CHAPTER_SCALE } from '../art/AvatarArt'
import { useGame } from '../state/store'
import { furnitureArt, art } from '../art/overrides'

export const depthScale = (y: number, layer: string) => (layer === 'wall' ? 1 : 0.78 + 0.22 * Math.max(0, (y - WALL_BOTTOM) / (100 - WALL_BOTTOM)))

const INTERACTIVE_LABEL: Record<string, string> = {
  bed: 'Bed', desk: 'Desk', radio: 'Radio', window: 'Window', teddy: 'Teddy', photo: 'Photo', bookshelf: 'Shelf', lamp: 'Light',
  plant: 'Plant', wardrobe: 'Wardrobe', door: 'Door', tv: 'TV', fireplace: 'Fireplace', poster: 'Poster', guestbook: 'Guestbook', balcony: 'Balcony', kitchen: 'Kitchen', generic: '',
}

/* ---------------- one piece of furniture ---------------- */

export const Sprite = memo(function Sprite({ item, def, design, weather, regionId, selected, hasMemory, near, mode, onDown, onClick }: {
  item: FurnitureItem; def: FurnitureDef; design?: Design; weather: Weather; regionId: string; selected?: boolean; hasMemory?: boolean; near?: boolean
  mode: 'play' | 'build' | 'view'; onDown?: (e: RPE, item: FurnitureItem) => void; onClick?: (item: FurnitureItem) => void
}) {
  const ds = depthScale(item.y, def.layer)
  const width = def.w * item.scale * ds
  const color = item.color ?? def.color
  const pid = `tx-${item.id}`
  const textured = !!item.textureId || !!def.defaultTexture
  const tex = item.textureId ?? def.defaultTexture
  const fabric = def.texture ? `url(#${pid})` : color
  const z = def.layer === 'wall' ? 10 + (item.z ?? 0) : def.layer === 'rug' ? 50 + (item.z ?? 0) : Math.round(item.y * 10) + (item.z ?? 0) * 150
  const custom = furnitureArt(item.type)
  const fn = ART[item.type]
  const on = item.on ?? (item.type === 'fairylights' || (def.interact === 'lamp' ? weather === 'night' || weather === 'sunset' || weather === 'rainy' : item.type === 'fireplace'))
  const imageUrl = item.type === 'poster' && design ? design.dataUrl : undefined
  const patSize = def.texture && item.textureId && !item.textureId.startsWith('p:') ? (item.type === 'window' ? 24 : 40) : item.type === 'rug' ? 22 : item.type === 'window' ? 14 : 18
  return (
    <div
      className={`sprite ${mode} ${selected ? 'selected' : ''} ${near ? 'near' : ''} ${def.interact !== 'generic' ? 'interactive' : ''}`}
      style={{
        left: `${item.x}%`,
        bottom: `${100 - item.y}%`,
        width: `${width}%`,
        zIndex: z,
        transform: `translateX(-50%) rotate(${item.rotation}deg) scaleX(${item.flip ? -1 : 1})`,
      }}
      onPointerDown={onDown ? (e) => onDown(e, item) : undefined}
      onClick={onClick ? (e) => { e.stopPropagation(); onClick(item) } : undefined}
      title={mode !== 'build' ? (item.label ? `${item.label} (${def.name})` : def.name) : undefined}
      data-type={item.type}
      role={mode === 'play' && def.interact !== 'generic' ? 'button' : undefined}
      aria-label={item.label ?? def.name}
    >
      {custom ? (
        <img src={custom} alt={def.name} draggable={false} style={{ width: '100%', display: 'block' }} />
      ) : (
        <svg viewBox={`0 0 100 ${def.h}`} width="100%" style={{ display: 'block', overflow: 'visible' }}>
          {def.texture && (
            <defs>
              <TextureDef id={pid} textureId={tex} design={design} size={patSize} fallback={shade(color, 0.4)} />
            </defs>
          )}
          {fn?.({ color, fabric, on, weather, regionId, textured: textured && !!def.texture, imageUrl })}
        </svg>
      )}
      {hasMemory && mode !== 'build' && <span className="memory-dot" aria-hidden>✦</span>}
      {item.label && near && mode === 'play' && <span className="name-tag">{item.label}</span>}
    </div>
  )
})

/* ---------------- walls & floor ---------------- */

function Surface({ id, style, designs, size, fallback }: { id: string; style: SurfaceStyle; designs: Design[]; size: number; fallback: string }) {
  if (style.kind === 'design') {
    const d = designs.find((x) => x.id === style.designId)
    return <TextureDef id={id} design={d} size={size} fallback={fallback} />
  }
  return <TextureDef id={id} textureId={'p:' + style.id} size={size} fallback={fallback} />
}

export const Shell = memo(function Shell({ home, designs, idp }: { home: Home; designs: Design[]; idp: string }) {
  const backdrop = art('room', 'room')
  if (backdrop) return <img src={backdrop} className="room-shell" alt="" />
  const floorPreset = home.floor.kind === 'preset' ? patternById(home.floor.id) : undefined
  const planks = floorPreset?.motif === 'planks'
  const a = 110, h0 = 369, W = 1000, H = 625
  return (
    <svg className="room-shell" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <Surface id={`${idp}wall`} style={home.wallpaper} designs={designs} size={64} fallback="#FFF6E3" />
        <Surface id={`${idp}floor`} style={home.floor} designs={designs} size={70} fallback="#F0C48E" />
        <linearGradient id={`${idp}fshade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={INK} stopOpacity="0.14" />
          <stop offset="0.5" stopColor={INK} stopOpacity="0.02" />
          <stop offset="1" stopColor="#FFF6E5" stopOpacity="0.08" />
        </linearGradient>
        <radialGradient id={`${idp}vig`} cx="0.5" cy="0.45" r="0.7">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor={INK} stopOpacity="0.06" />
        </radialGradient>
      </defs>
      {/* back wall */}
      <rect x={a} y={0} width={W - a * 2} height={h0} fill={`url(#${idp}wall)`} />
      {/* side walls */}
      <polygon points={`0,0 ${a},0 ${a},${h0} 0,${H}`} fill={`url(#${idp}wall)`} />
      <polygon points={`0,0 ${a},0 ${a},${h0} 0,${H}`} fill={INK} opacity={0.1} />
      <polygon points={`${W},0 ${W - a},0 ${W - a},${h0} ${W},${H}`} fill={`url(#${idp}wall)`} />
      <polygon points={`${W},0 ${W - a},0 ${W - a},${h0} ${W},${H}`} fill={INK} opacity={0.06} />
      {/* wainscot: warm wood panelling on the lower walls */}
      <g>
        <rect x={a} y={h0 * 0.64} width={W - a * 2} height={h0 * 0.36} fill="#E9B98A" />
        {Array.from({ length: 16 }).map((_, i) => <line key={i} x1={a + (i + 0.5) * ((W - 2 * a) / 16)} y1={h0 * 0.64 + 8} x2={a + (i + 0.5) * ((W - 2 * a) / 16)} y2={h0 - 12} stroke="#D49E6C" strokeWidth={3} />)}
        <polygon points={`${a},${h0 * 0.64} ${a},${h0} 0,${H} 0,${H * 0.64}`} fill="#D9A877" />
        <polygon points={`${W - a},${h0 * 0.64} ${W - a},${h0} ${W},${H} ${W},${H * 0.64}`} fill="#E0AF80" />
        <rect x={a} y={h0 * 0.64 - 6} width={W - 2 * a} height={10} rx={3} fill="#F7D3A6" stroke={INK} strokeWidth={1.6} />
        <line x1={a} y1={h0 * 0.64} x2={0} y2={H * 0.64} stroke="#F7D3A6" strokeWidth={8} />
        <line x1={W - a} y1={h0 * 0.64} x2={W} y2={H * 0.64} stroke="#F7D3A6" strokeWidth={8} />
      </g>
      {/* floor */}
      {planks ? (
        <g>
          <polygon points={`${a},${h0} ${W - a},${h0} ${W},${H} 0,${H}`} fill={floorPreset!.base} />
          {Array.from({ length: 15 }).map((_, i) => {
            const t = i / 14
            return <line key={i} x1={a + t * (W - 2 * a)} y1={h0} x2={t * W} y2={H} stroke={floorPreset!.ink} strokeWidth={2} />
          })}
          {[0.06, 0.15, 0.27, 0.42, 0.6, 0.8].map((t, i) => {
            const y = h0 + t * (H - h0)
            const x0 = a * (1 - t)
            return Array.from({ length: 14 }).map((_, j) => {
              if ((i + j) % 3 !== 0) return null
              const s = (W - 2 * x0) / 14
              return <line key={i + '-' + j} x1={x0 + j * s} y1={y} x2={x0 + (j + 1) * s} y2={y} stroke={floorPreset!.ink} strokeWidth={1.6} />
            })
          })}
        </g>
      ) : (
        <polygon points={`${a},${h0} ${W - a},${h0} ${W},${H} 0,${H}`} fill={`url(#${idp}floor)`} />
      )}
      <polygon points={`${a},${h0} ${W - a},${h0} ${W},${H} 0,${H}`} fill={`url(#${idp}fshade)`} />
      {/* trims */}
      <rect x={a} y={h0 - 12} width={W - 2 * a} height={12} fill="#F7D3A6" stroke={INK} strokeWidth={2} />
      <line x1={a} y1={0} x2={a} y2={h0} stroke={INK} strokeWidth={2.4} />
      <line x1={W - a} y1={0} x2={W - a} y2={h0} stroke={INK} strokeWidth={2.4} />
      <line x1={a} y1={h0} x2={0} y2={H} stroke={INK} strokeWidth={2.4} />
      <line x1={W - a} y1={h0} x2={W} y2={H} stroke={INK} strokeWidth={2.4} />
      <rect x={0} y={0} width={W} height={22} fill="#C98F5E" stroke={INK} strokeWidth={2} />
      <rect x={0} y={18} width={W} height={6} fill="#A8744A" />
      {[0.18, 0.5, 0.82].map((t) => <rect key={t} x={W * t - 14} y={0} width={28} height={30} rx={4} fill="#B98050" stroke={INK} strokeWidth={2} />)}

      <rect width={W} height={H} fill={`url(#${idp}vig)`} />
    </svg>
  )
})

/* ---------------- lighting ---------------- */

const TINT: Record<Weather, string> = {
  sunny: 'rgba(255, 222, 160, 0.10)',
  cloudy: 'rgba(160, 175, 190, 0.12)',
  rainy: 'rgba(110, 140, 175, 0.2)',
  snowy: 'rgba(190, 215, 240, 0.12)',
  sunset: 'rgba(255, 150, 100, 0.22)',
  night: 'rgba(40, 50, 110, 0.48)',
}

function Lighting({ items, weather }: { items: FurnitureItem[]; weather: Weather }) {
  const glows = items.filter((i) => {
    const d = furnitureDef(i.type)
    const on = i.on ?? (i.type === 'fairylights' || (d.interact === 'lamp' ? weather === 'night' || weather === 'sunset' || weather === 'rainy' : i.type === 'fireplace'))
    return (d.interact === 'lamp' || i.type === 'fireplace' || i.type === 'tv') && on
  })
  const windows = items.filter((i) => i.type === 'window' || i.type === 'balcony')
  return (
    <>
      <div className="light-tint" style={{ background: TINT[weather] }} />
      {(weather === 'sunny' || weather === 'sunset') && windows.map((w) => (
        <div key={w.id} className="sunbeam" style={{ left: `${w.x}%`, background: weather === 'sunset' ? 'rgba(255,190,120,0.22)' : 'rgba(255,245,200,0.28)' }} />
      ))}
      {glows.map((g) => {
        const d = furnitureDef(g.type)
        const ds = depthScale(g.y, d.layer)
        const hh = ((d.w * d.h) / 100) * 1.6 * ds * g.scale
        const top = g.y - hh * (g.type === 'floorlamp' ? 0.85 : 0.6)
        const strength = weather === 'night' ? 0.55 : weather === 'sunset' || weather === 'rainy' ? 0.35 : 0.18
        return <div key={g.id} className="lamp-glow" style={{ left: `${g.x}%`, top: `${top}%`, opacity: strength, width: `${g.type === 'fairylights' ? 34 : 26}%` }} />
      })}
    </>
  )
}

/* ---------------- the room ---------------- */

export type RoomProps = {
  home: Home
  weather: Weather
  mode: 'play' | 'build' | 'view'
  avatar?: Avatar
  chapter?: LifeChapter
  holding?: string
  memoryObjectIds?: Set<string>
  onInteract?: (item: FurnitureItem) => void
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  onMove?: (id: string, x: number, y: number) => void
  guest?: { look: Avatar; name: string; line: string }
  className?: string
  paused?: boolean
}

const clampItem = (def: FurnitureDef, x: number, y: number) => ({
  x: Math.min(98, Math.max(2, x)),
  y: def.layer === 'wall' ? Math.min(WALL_BOTTOM, Math.max(10, y)) : Math.min(99.5, Math.max(WALL_BOTTOM + 1, y)),
})

export function Room({ home, weather, mode, avatar, chapter = 'young-adult', holding, memoryObjectIds, onInteract, selectedId, onSelect, onMove, guest, className, paused }: RoomProps) {
  const designs = useGame((s) => s.designs)
  const stage = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; ox: number; oy: number } | null>(null)
  const [pos, setPos] = useState({ x: 50, y: 90 })
  const [facing, setFacing] = useState(1)
  const [walking, setWalking] = useState(false)
  const target = useRef<{ x: number; y: number; item?: FurnitureItem } | null>(null)
  const keys = useRef(new Set<string>())
  const posRef = useRef(pos)
  posRef.current = pos
  const idp = useMemo(() => 'r' + home.id.replace(/[^a-z0-9]/gi, '') + mode, [home.id, mode])
  const designMap = useMemo(() => new Map(designs.map((d) => [d.id, d])), [designs])

  const items = home.furniture
  const playable = mode !== 'build' && !!avatar

  /* nearest interactive object */
  const near = useMemo(() => {
    if (!playable) return null
    let best: FurnitureItem | null = null
    let bestD = Infinity
    for (const i of items) {
      const d = furnitureDef(i.type)
      if (d.interact === 'generic' && !memoryObjectIds?.has(i.id)) continue
      const dy = d.layer === 'wall' ? Math.max(0, pos.y - 66) : Math.abs(pos.y - i.y)
      const dist = Math.abs(pos.x - i.x) + dy * 0.6
      const thresh = 5 + (d.w * i.scale) / 2
      if (dist < thresh && dist < bestD) { best = i; bestD = dist }
    }
    return best
  }, [pos, items, playable, memoryObjectIds])

  const nearRef = useRef(near)
  nearRef.current = near
  const interactRef = useRef(onInteract)
  interactRef.current = onInteract

  /* keyboard + movement loop */
  useEffect(() => {
    if (!playable) return
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]')) return
      const k = e.key.toLowerCase()
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(k)) {
        keys.current.add(k)
        target.current = null
        e.preventDefault()
      }
      if ((k === 'e' || k === 'enter' || k === ' ') && nearRef.current && !paused) {
        e.preventDefault()
        interactRef.current?.(nearRef.current)
      }
    }
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase())
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const k = keys.current
      let vx = 0, vy = 0
      if (!paused) {
        if (k.has('arrowleft') || k.has('a')) vx -= 1
        if (k.has('arrowright') || k.has('d')) vx += 1
        if (k.has('arrowup') || k.has('w')) vy -= 1
        if (k.has('arrowdown') || k.has('s')) vy += 1
      }
      const p = posRef.current
      if (!vx && !vy && target.current) {
        const dx = target.current.x - p.x, dy = target.current.y - p.y
        const d = Math.hypot(dx, dy * 1.4)
        if (d < 1.2) {
          const it = target.current.item
          target.current = null
          if (it) interactRef.current?.(it)
        } else { vx = dx / d; vy = (dy * 1.4) / d }
      }
      if (vx || vy) {
        const n = Math.hypot(vx, vy) || 1
        const nx = Math.min(94, Math.max(6, p.x + (vx / n) * 26 * dt))
        const ny = Math.min(98, Math.max(WALL_BOTTOM + 4, p.y + (vy / n) * 20 * dt))
        setPos({ x: nx, y: ny })
        if (vx) setFacing(vx > 0 ? 1 : -1)
        setWalking(true)
      } else setWalking(false)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [playable, paused])

  const toPct = useCallback((e: { clientX: number; clientY: number }) => {
    const r = stage.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }
  }, [])

  /* build-mode dragging */
  const onDown = useCallback((e: RPE, item: FurnitureItem) => {
    if (mode !== 'build') return
    e.stopPropagation()
    e.preventDefault()
    onSelect?.(item.id)
    const p = toPct(e)
    setDrag({ id: item.id, x: item.x, y: item.y, ox: p.x - item.x, oy: p.y - item.y })
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }, [mode, onSelect, toPct])

  const onStageMove = (e: RPE) => {
    if (!drag) return
    const p = toPct(e)
    const def = furnitureDef(items.find((i) => i.id === drag.id)!.type)
    const c = clampItem(def, p.x - drag.ox, p.y - drag.oy)
    setDrag({ ...drag, ...c })
  }
  const onStageUp = () => {
    if (drag) {
      onMove?.(drag.id, Math.round(drag.x * 10) / 10, Math.round(drag.y * 10) / 10)
      setDrag(null)
    }
  }

  const onStageClick = (e: React.MouseEvent) => {
    if (mode === 'build') { if (!drag && !(e.target as Element).closest('.sprite')) onSelect?.(null); return }
    if (!playable) return
    const p = toPct(e)
    if (p.y > WALL_BOTTOM) target.current = { x: p.x, y: Math.min(98, p.y) }
  }

  const onItemClick = useCallback((item: FurnitureItem) => {
    if (mode === 'build') return
    if (!playable) { onInteract?.(item); return }
    const def = furnitureDef(item.type)
    const ty = def.layer === 'wall' ? WALL_BOTTOM + 6 : Math.min(98, item.y + 3)
    const tx = item.x + (posRef.current.x < item.x ? -1 : 1) * Math.min(6, (def.w * item.scale) / 3)
    // walk over, then interact on arrival (or immediately if already close)
    if (Math.abs(posRef.current.x - item.x) < 12 && Math.abs(posRef.current.y - ty) < 12) onInteract?.(item)
    else target.current = { x: tx, y: ty, item }
  }, [mode, playable, onInteract])

  const charScale = CHAPTER_SCALE[chapter] * depthScale(pos.y, 'floor')
  const nearDef = near ? furnitureDef(near.type) : null

  return (
    <div
      ref={stage}
      className={`room-stage ${mode} ${className ?? ''} weather-${weather}`}
      onPointerMove={onStageMove}
      onPointerUp={onStageUp}
      onPointerLeave={onStageUp}
      onClick={onStageClick}
    >
      <Shell home={home} designs={designs} idp={idp} />
      <div className="sprites wobble-layer">
        {items.map((it) => {
          const live = drag && drag.id === it.id ? { ...it, x: drag.x, y: drag.y } : it
          const def = furnitureDef(it.type)
          const design = it.textureId ? designMap.get(it.textureId) : undefined
          return (
            <Sprite
              key={it.id}
              item={live}
              def={def}
              design={design}
              weather={weather}
              regionId={home.regionId}
              selected={selectedId === it.id}
              hasMemory={memoryObjectIds?.has(it.id)}
              near={near?.id === it.id}
              mode={mode}
              onDown={mode === 'build' ? onDown : undefined}
              onClick={mode !== 'build' ? onItemClick : undefined}
            />
          )
        })}
        {guest && (
          <div className="character npc" style={{ left: '64%', bottom: `${100 - 82}%`, width: `${6 * depthScale(82, 'floor')}%`, zIndex: 820 }}>
            <AvatarArt avatar={guest.look} size={100} />
            {guest.line && <div className="speech">{guest.line}</div>}
          </div>
        )}
        {playable && (
          <div
            className="character"
            style={{ left: `${pos.x}%`, bottom: `${100 - pos.y}%`, width: `${6.2 * charScale}%`, zIndex: Math.round(pos.y * 10) + 5, transform: `translateX(-50%) scaleX(${facing})` }}
          >
            {art('characters', 'player') ? <img src={art('characters', 'player')} alt="you" style={{ width: '100%' }} /> : <AvatarArt avatar={avatar!} chapter={chapter} walking={walking} holding={holding} design={avatar!.outfitDesignId ? designMap.get(avatar!.outfitDesignId) : undefined} size={100} />}
          </div>
        )}
      </div>
      <Lighting items={items} weather={weather} />
      {near && nearDef && !paused && (
        <button
          className="prompt"
          style={{ left: `${near.x}%`, bottom: `${Math.min(92, 100 - near.y + (nearDef.layer === 'wall' ? 4 : ((nearDef.w * nearDef.h) / 100) * 1.6 * near.scale + 2))}%` }}
          onClick={(e) => { e.stopPropagation(); onInteract?.(near) }}
        >
          <kbd>E</kbd> {near.label ?? (INTERACTIVE_LABEL[nearDef.interact] || nearDef.name)}
        </button>
      )}
    </div>
  )
}
