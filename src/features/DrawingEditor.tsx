import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Pencil, Eraser, PaintBucket, Undo2, Redo2, Trash2, Brush, Sparkles, X } from 'lucide-react'
import { closeOverlay, getState, toast, useGame, type DrawTarget } from '../state/store'
import { saveDesign, updateHome, updateItem, updateAvatar, achieve } from '../state/actions'
import { SWATCHES } from '../data/patterns'
import { ART } from '../art/FurnitureArt'
import { TextureDef, star, heart } from '../art/kit'
import { AvatarArt } from '../art/AvatarArt'
import type { Design, DesignKind } from '../types'
import { sfx } from '../audio/engine'
import { Ico } from '../components/Icon'

type Tool = 'pencil' | 'brush' | 'eraser' | 'fill' | 'stamp'
type Stamp = 'star' | 'heart' | 'flower' | 'dot' | 'cloud' | 'moon' | 'leaf'
const STAMPS: { id: Stamp; em: string }[] = [
  { id: 'star', em: '⭐' }, { id: 'heart', em: '❤️' }, { id: 'flower', em: '🌼' }, { id: 'dot', em: '⚪' }, { id: 'cloud', em: '☁️' }, { id: 'moon', em: '🌙' }, { id: 'leaf', em: '🍃' },
]

const KIND_LABEL: Record<DesignKind, string> = {
  bedsheet: 'Bedsheet', wallpaper: 'Wallpaper', floor: 'Flooring', rug: 'Rug', curtains: 'Curtains', poster: 'Poster', clothing: 'T-shirt', artwork: 'Fabric',
}

function drawStamp(ctx: CanvasRenderingContext2D, s: Stamp, x: number, y: number, r: number, color: string) {
  ctx.save()
  ctx.fillStyle = color
  ctx.strokeStyle = '#6B4F3A'
  ctx.lineWidth = Math.max(2, r / 8)
  ctx.lineJoin = 'round'
  const fillStroke = (p: Path2D) => { ctx.fill(p); ctx.stroke(p) }
  if (s === 'star') fillStroke(new Path2D(star(x, y, r)))
  else if (s === 'heart') fillStroke(new Path2D(heart(x, y, r)))
  else if (s === 'dot') { ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, Math.PI * 2); ctx.fill() }
  else if (s === 'flower') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    }
    ctx.fillStyle = '#FFD35A'; ctx.beginPath(); ctx.arc(x, y, r * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
  } else if (s === 'cloud') {
    const p = new Path2D()
    p.arc(x - r * 0.5, y, r * 0.45, 0, Math.PI * 2); p.arc(x, y - r * 0.25, r * 0.55, 0, Math.PI * 2); p.arc(x + r * 0.5, y, r * 0.42, 0, Math.PI * 2)
    ctx.fill(p)
  } else if (s === 'moon') {
    ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0.4 * Math.PI, 1.6 * Math.PI, false); ctx.arc(x + r * 0.35, y - r * 0.05, r * 0.55, 1.5 * Math.PI, 0.5 * Math.PI, true); ctx.closePath(); ctx.fill(); ctx.stroke()
  } else if (s === 'leaf') {
    ctx.beginPath(); ctx.moveTo(x - r * 0.7, y + r * 0.5); ctx.quadraticCurveTo(x - r * 0.6, y - r * 0.7, x + r * 0.7, y - r * 0.6); ctx.quadraticCurveTo(x + r * 0.6, y + r * 0.6, x - r * 0.7, y + r * 0.5); ctx.fill(); ctx.stroke()
  }
  ctx.restore()
}

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function floodFill(ctx: CanvasRenderingContext2D, sx: number, sy: number, color: string) {
  const { width: w, height: h } = ctx.canvas
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  const i0 = (sy * w + sx) * 4
  const [tr, tg, tb, ta] = [d[i0], d[i0 + 1], d[i0 + 2], d[i0 + 3]]
  const [r, g, b] = hexToRgb(color)
  if (tr === r && tg === g && tb === b && ta === 255) return
  const match = (i: number) => Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) + Math.abs(d[i + 3] - ta) < 60
  const stack = [sx, sy]
  const seen = new Uint8Array(w * h)
  while (stack.length) {
    const y = stack.pop()!, x = stack.pop()!
    if (x < 0 || y < 0 || x >= w || y >= h) continue
    const p = y * w + x
    if (seen[p]) continue
    seen[p] = 1
    const i = p * 4
    if (!match(i)) continue
    d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255
    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1)
  }
  ctx.putImageData(img, 0, 0)
}

function starter(ctx: CanvasRenderingContext2D, kind: 'stripes' | 'gingham' | 'dots' | 'blank', base: string, ink: string) {
  const { width: w, height: h } = ctx.canvas
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = ink
  if (kind === 'stripes') for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 22, h)
  if (kind === 'gingham') {
    ctx.globalAlpha = 0.45
    for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 32, h)
    for (let y = 0; y < h; y += 64) ctx.fillRect(0, y, w, 32)
    ctx.globalAlpha = 1
  }
  if (kind === 'dots') for (let y = 32; y < h; y += 64) for (let x = (y / 64) % 2 ? 0 : 32; x < w + 32; x += 64) { ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill() }
}

function Preview({ kind, url }: { kind: DesignKind; url: string }) {
  const player = useGame((s) => s.player)
  const d: Design = { id: 'preview', name: '', kind, dataUrl: url, createdAt: '' }
  const tile = <defs><TextureDef id="draw-prev" design={url ? d : undefined} size={kind === 'wallpaper' || kind === 'floor' ? 40 : 40} fallback="#FFF" /></defs>
  if (kind === 'clothing' && player) return <div style={{ display: 'grid', placeItems: 'center', background: '#DDF3D5', borderRadius: 14, border: '2px solid #6B4F3A', padding: 10 }}><AvatarArt avatar={{ ...player.avatar }} chapter={player.lifeChapter} design={url ? d : undefined} size={110} /></div>
  if (kind === 'poster') return <svg viewBox="0 0 100 135" width="60%" style={{ display: 'block', margin: '0 auto' }}>{ART.poster({ color: '#FFF6E3', fabric: '', on: false, weather: 'sunny', regionId: '', imageUrl: url || undefined })}</svg>
  if (kind === 'wallpaper' || kind === 'floor') return (
    <svg viewBox="0 0 200 130" width="100%" style={{ display: 'block', borderRadius: 12, border: '2px solid #6B4F3A' }}>
      {tile}
      <rect width="200" height={kind === 'wallpaper' ? 90 : 130} fill={kind === 'wallpaper' ? 'url(#draw-prev)' : '#FFF6E3'} />
      <polygon points="0,90 200,90 200,130 0,130" fill={kind === 'floor' ? 'url(#draw-prev)' : '#F0C48E'} />
      <rect y="84" width="200" height="6" fill="#FFFBF0" stroke="#6B4F3A" />
    </svg>
  )
  const type = kind === 'curtains' ? 'window' : kind === 'rug' ? 'rug' : kind === 'artwork' ? 'armchair' : 'bed'
  const h = { window: 95, rug: 34, armchair: 88, bed: 62 }[type]
  return (
    <svg viewBox={`0 0 100 ${h}`} width="100%" style={{ display: 'block', overflow: 'visible' }}>
      {tile}
      {ART[type]({ color: '#E0A86A', fabric: 'url(#draw-prev)', on: false, weather: 'sunny', regionId: 'harbour', textured: true })}
    </svg>
  )
}

export function DrawingEditor({ target }: { target: DrawTarget }) {
  const kind: DesignKind = target.kind
  const isPoster = kind === 'poster'
  const W = isPoster ? 384 : 512, H = 512
  const canvas = useRef<HTMLCanvasElement>(null)
  const [tool, setTool] = useState<Tool>('pencil')
  const [stamp, setStamp] = useState<Stamp>('star')
  const [color, setColor] = useState('#F5875F')
  const [size, setSize] = useState(10)
  const [name, setName] = useState(`My ${KIND_LABEL[kind].toLowerCase()}`)
  const [preview, setPreview] = useState('')
  const history = useRef<ImageData[]>([])
  const future = useRef<ImageData[]>([])
  const [, force] = useState(0)
  const drawing = useRef<{ x: number; y: number } | null>(null)
  const designs = useGame((s) => s.designs)

  const ctx = () => canvas.current!.getContext('2d', { willReadFrequently: true })!
  const snapshot = useCallback(() => {
    history.current.push(ctx().getImageData(0, 0, W, H))
    if (history.current.length > 40) history.current.shift()
    future.current = []
    force((n) => n + 1)
  }, [W])
  const refreshPreview = useCallback(() => setPreview(canvas.current!.toDataURL('image/png')), [])

  useEffect(() => {
    const c = ctx()
    starter(c, 'blank', isPoster ? '#FFFBF0' : '#FFE3E0', '#FFAFAE')
    if (!isPoster && kind !== 'clothing') {
      // a gentle starting doodle so preview isn't empty
      c.fillStyle = '#FFE3E0'
    }
    snapshot()
    refreshPreview()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pos = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
  }

  const down = (e: React.PointerEvent) => {
    e.preventDefault()
    canvas.current!.setPointerCapture(e.pointerId)
    const p = pos(e)
    const c = ctx()
    if (tool === 'fill') { floodFill(c, Math.floor(p.x), Math.floor(p.y), color); snapshot(); refreshPreview(); sfx('pop'); return }
    if (tool === 'stamp') { drawStamp(c, stamp, p.x, p.y, size * 2.4, color); snapshot(); refreshPreview(); sfx('pop'); return }
    drawing.current = p
    c.beginPath()
    c.arc(p.x, p.y, (tool === 'brush' ? size * 1.6 : size) / 2, 0, Math.PI * 2)
    c.fillStyle = tool === 'eraser' ? (isPoster ? '#FFFBF0' : '#FFFFFF') : color
    if (tool === 'eraser') c.globalCompositeOperation = 'source-over'
    c.fill()
  }
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return
    const p = pos(e)
    const c = ctx()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.strokeStyle = tool === 'eraser' ? (isPoster ? '#FFFBF0' : '#FFFFFF') : color
    c.lineWidth = tool === 'brush' ? size * 1.6 : tool === 'eraser' ? size * 2 : size
    c.globalAlpha = tool === 'brush' ? 0.55 : 1
    c.beginPath()
    c.moveTo(drawing.current.x, drawing.current.y)
    const mx = (drawing.current.x + p.x) / 2, my = (drawing.current.y + p.y) / 2
    c.quadraticCurveTo(drawing.current.x, drawing.current.y, mx, my)
    c.lineTo(p.x, p.y)
    c.stroke()
    c.globalAlpha = 1
    drawing.current = p
  }
  const up = () => {
    if (!drawing.current) return
    drawing.current = null
    snapshot()
    refreshPreview()
  }

  const undo = () => {
    if (history.current.length < 2) return
    future.current.push(history.current.pop()!)
    ctx().putImageData(history.current[history.current.length - 1], 0, 0)
    refreshPreview(); force((n) => n + 1)
  }
  const redo = () => {
    const f = future.current.pop()
    if (!f) return
    history.current.push(f)
    ctx().putImageData(f, 0, 0)
    refreshPreview(); force((n) => n + 1)
  }
  const clear = () => { starter(ctx(), 'blank', isPoster ? '#FFFBF0' : '#FFFFFF', color); snapshot(); refreshPreview() }
  const startWith = (k: 'stripes' | 'gingham' | 'dots') => { starter(ctx(), k, '#FFF6E3', color); snapshot(); refreshPreview(); sfx('page') }
  const load = (d: Design) => {
    const img = new Image()
    img.onload = () => { ctx().drawImage(img, 0, 0, W, H); snapshot(); refreshPreview() }
    img.src = d.dataUrl
    setName(d.name)
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo() }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const save = () => {
    // downscale for storage
    const out = document.createElement('canvas')
    out.width = isPoster ? 300 : 256
    out.height = isPoster ? 400 : 256
    out.getContext('2d')!.drawImage(canvas.current!, 0, 0, out.width, out.height)
    const dataUrl = out.toDataURL('image/jpeg', 0.86)
    const d = saveDesign({ name: name.trim() || 'Untitled', kind, dataUrl })
    if ('itemId' in target) updateItem(target.homeId, target.itemId, { textureId: d.id })
    else if (target.kind === 'wallpaper') updateHome(target.homeId, { wallpaper: { kind: 'design', designId: d.id } })
    else if (target.kind === 'floor') updateHome(target.homeId, { floor: { kind: 'design', designId: d.id } })
    else if (target.kind === 'clothing') updateAvatar({ outfitDesignId: d.id })
    achieve('first-design')
    sfx('sparkle')
    toast(`“${d.name}” is now part of your home!`, '🎨')
    closeOverlay()
  }

  const tools: { id: Tool; icon: React.ReactNode; label: string }[] = [
    { id: 'pencil', icon: <Pencil size={18} />, label: 'Pencil' },
    { id: 'brush', icon: <Brush size={18} />, label: 'Soft brush' },
    { id: 'eraser', icon: <Eraser size={18} />, label: 'Eraser' },
    { id: 'fill', icon: <PaintBucket size={18} />, label: 'Fill' },
    { id: 'stamp', icon: <Sparkles size={18} />, label: 'Stamps' },
  ]

  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="card" initial={{ y: 30, scale: 0.96 }} animate={{ y: 0, scale: 1 }} style={{ width: 'min(1080px, 97vw)', maxHeight: '96vh', overflow: 'auto', padding: '1rem 1.2rem', position: 'relative', background: '#FFFBF0' }} role="dialog" aria-modal aria-label="Drawing editor">
        <button className="modal-close" onClick={closeOverlay} aria-label="Close"><X size={20} /></button>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: '1.7rem' }}><Ico e="🎨" /> Draw your own {KIND_LABEL[kind].toLowerCase()}</h2>
          <span className="hand" style={{ fontSize: 22 }}>flowers, stars, stripes, your initials… anything!</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '64px minmax(0, 1fr) 280px', gap: 16, marginTop: 12, alignItems: 'start' }}>
          {/* tools */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {tools.map((t) => (
              <button key={t.id} className={`btn icon ${tool === t.id ? 'active' : ''}`} onClick={() => setTool(t.id)} title={t.label} aria-label={t.label} aria-pressed={tool === t.id} style={{ width: 52, height: 48 }}>{t.icon}</button>
            ))}
            <div style={{ height: 6 }} />
            <button className="btn icon" onClick={undo} disabled={history.current.length < 2} title="Undo (⌘Z)" aria-label="Undo" style={{ width: 52 }}><Undo2 size={18} /></button>
            <button className="btn icon" onClick={redo} disabled={!future.current.length} title="Redo (⇧⌘Z)" aria-label="Redo" style={{ width: 52 }}><Redo2 size={18} /></button>
            <button className="btn icon" onClick={clear} title="Clear" aria-label="Clear canvas" style={{ width: 52 }}><Trash2 size={18} /></button>
          </div>
          {/* canvas */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <canvas
              ref={canvas}
              width={W}
              height={H}
              className="draw-canvas"
              style={{ width: isPoster ? 'min(330px, 60vh * 0.75)' : 'min(440px, 60vh)', aspectRatio: `${W} / ${H}` }}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerLeave={up}
              aria-label="Drawing canvas"
            />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
              {SWATCHES.map((c) => <button key={c} className={`swatch ${color === c ? 'on' : ''}`} style={{ background: c, width: 26, height: 26 }} onClick={() => setColor(c)} aria-label={`Colour ${c}`} />)}
              <label className="swatch" style={{ background: 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)', width: 26, height: 26, position: 'relative', overflow: 'hidden' }} title="Pick any colour">
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} style={{ opacity: 0, position: 'absolute', inset: 0, cursor: 'pointer' }} aria-label="Custom colour" />
              </label>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
              <span className="label">Size</span>
              <input type="range" min={2} max={40} value={size} onChange={(e) => setSize(+e.target.value)} aria-label="Brush size" />
              <span style={{ width: size, height: size, maxWidth: 40, maxHeight: 40, borderRadius: '50%', background: color, border: '2px solid #6B4F3A', display: 'inline-block' }} />
            </div>
            {tool === 'stamp' && (
              <div style={{ display: 'flex', gap: 6 }}>
                {STAMPS.map((s) => <button key={s.id} className={`btn sm ${stamp === s.id ? 'active' : ''}`} onClick={() => setStamp(s.id)} aria-label={`${s.id} stamp`}>{s.em}</button>)}
              </div>
            )}
            {!isPoster && (
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span className="label">Start from</span>
                <button className="btn sm" onClick={() => startWith('stripes')}>Stripes</button>
                <button className="btn sm" onClick={() => startWith('gingham')}>Gingham</button>
                <button className="btn sm" onClick={() => startWith('dots')}>Polka dots</button>
              </div>
            )}
          </div>
          {/* preview + save */}
          <div className="card" style={{ padding: 12, background: '#FFF6E3', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="label">Live preview</div>
            <div style={{ background: '#FFF1DC', borderRadius: 14, padding: 14, border: '2px dashed rgba(85,72,63,.35)' }}>{preview && <Preview kind={kind} url={preview} />}</div>
            <div className="label">Name your design</div>
            <input aria-label="Design name" className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} />
            <button className="btn primary" onClick={save}><Ico e="✨" /> Save & use it</button>
            <button className="btn ghost sm" onClick={closeOverlay}>Cancel</button>
            {designs.length > 0 && (
              <>
                <div className="label">My designs (click to edit)</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {designs.slice(0, 12).map((d) => <button key={d.id} onClick={() => load(d)} title={d.name} style={{ width: 40, height: 40, borderRadius: 10, border: '2px solid #6B4F3A', background: `url(${d.dataUrl}) center/cover`, padding: 0 }} />)}
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export const _unused = getState
