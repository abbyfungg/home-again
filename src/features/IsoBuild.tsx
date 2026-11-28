import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { IsoRoom, depthOf } from '../game/IsoRoom'
import { bucketFill } from '../game/paint'
import { go, toast, useGame } from '../state/store'
import { ISO_CATS, ISO_DEFS, isoDef, sampleRoom, type Cat } from '../data/iso'
import type { IsoItem } from '../types'
import { updateHome } from '../state/actions'
import { sfx } from '../audio/engine'
import { Ico } from '../components/Icon'
import { readImage } from './IsoHome'
import { FlipHorizontal2, Redo2, RotateCcw, Trash2, Undo2, ArrowUpToLine, Palette, Eraser, ImagePlus } from 'lucide-react'

/** Crayon box used for colouring in the team's line drawings and accents. */
export const CRAYONS = ['#F7B7C3', '#F5B58E', '#FFE08A', '#A8D8B9', '#A9CBEF', '#C9B3EE', '#D9B39A', '#8C6A55', '#FFFFFF', '#7C8DB5', '#E36C6C', '#6FB58A']

export function IsoBuild() {
  const player = useGame((s) => s.player)
  const home = useGame((s) => (s.player ? s.homes[s.player.currentHomeId] : undefined))
  const weather = useGame((s) => s.weather)
  const [draft, setDraft] = useState<IsoItem[]>(() => home?.iso ?? sampleRoom())
  const [past, setPast] = useState<IsoItem[][]>([])
  const [future, setFuture] = useState<IsoItem[][]>([])
  const [sel, setSel] = useState<string | null>(null)
  const [cat, setCat] = useState<Cat>('furniture')
  const [colouring, setColouring] = useState(false)
  const [crayon, setCrayon] = useState(CRAYONS[0])
  const fileRef = useRef<HTMLInputElement>(null)
  const posterFor = useRef<string | null>(null)
  /** Posters hold the player's own picture: open the file picker for this one. */
  const pickPicture = (id: string) => { posterFor.current = id; fileRef.current?.click() }

  const commit = (next: IsoItem[]) => { setPast((p) => [...p.slice(-40), draft]); setFuture([]); setDraft(next) }
  const patch = (id: string, p: Partial<IsoItem>, record = true) => { const next = draft.map((i) => (i.id === id ? { ...i, ...p } : i)); record ? commit(next) : setDraft(next) }
  const undo = () => { const last = past[past.length - 1]; if (!last) return; setFuture((f) => [draft, ...f]); setPast((p) => p.slice(0, -1)); setDraft(last) }
  const redo = () => { const nx = future[0]; if (!nx) return; setPast((p) => [...p, draft]); setFuture((f) => f.slice(1)); setDraft(nx) }
  const remove = (id: string) => { commit(draft.filter((i) => i.id !== id)); setSel(null); setColouring(false); sfx('pop') }
  const add = (type: string) => {
    const d = isoDef(type)
    const it: IsoItem = { id: `iso-${type}-${Date.now().toString(36)}`, type, x: d.layer === 'wall' ? 72 + Math.random() * 8 : 44 + Math.random() * 10, y: d.layer === 'wall' ? 46 : 84, w: d.w }
    commit([...draft, it]); setSel(it.id); sfx('pop')
    if (d.act === 'poster') pickPicture(it.id)
  }
  const save = () => { if (home) updateHome(home.id, { iso: draft }); sfx('sparkle'); toast('Room saved', '🏡'); go({ name: 'home' }) }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,textarea')) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo() }
      if (sel && !colouring && (e.key === 'Delete' || e.key === 'Backspace')) remove(sel)
      if (sel && e.key.toLowerCase() === 'f') patch(sel, { flip: !draft.find((i) => i.id === sel)?.flip })
      if (e.key === 'Escape') { colouring ? setColouring(false) : setSel(null) }
    }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })

  if (!player || !home) return null
  const selected = draft.find((i) => i.id === sel)
  const sd = selected ? isoDef(selected.type) : null
  const depths = draft.map(depthOf)

  const paintAt = async (e: React.MouseEvent<HTMLImageElement>) => {
    if (!selected || !sd) return
    const r = e.currentTarget.getBoundingClientRect()
    const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height
    const url = await bucketFill(selected.paint ?? sd.src, fx, fy, crayon)
    if (url !== (selected.paint ?? sd.src)) { patch(selected.id, { paint: url }); sfx('pop') }
  }

  return (
    <div className="build-page">
      <header className="build-head">
        <h1>Build mode</h1>
        <button className="btn sm" onClick={undo} disabled={!past.length}><Undo2 size={15} /> Undo</button>
        <button className="btn sm" onClick={redo} disabled={!future.length}><Redo2 size={15} /> Redo</button>
        <button className="btn sm" onClick={() => { commit(sampleRoom()); setSel(null) }}><RotateCcw size={15} /> Reset to sample room</button>
        <button className="btn sm ghost" onClick={() => go({ name: 'home' })}>Cancel</button>
      </header>

      <main className="build-room">
        <IsoRoom items={draft} mode="build" weather={weather} selectedId={sel} onSelect={(id) => { setSel(id); setColouring(false) }}
          onMove={(id, x, y) => patch(id, { x, y }, false)}
          onDrop={(id, z) => { const it = draft.find((i) => i.id === id); if (it && it.z !== z) patch(id, { z }); if (z !== undefined && it?.z !== z) sfx('pop') }} />
        {selected && sd && (
          <div className="item-toolbar paper-card">
            <span className="tb-name">{sd.name}</span>
            <label className="tb-size">Size <input type="range" min={sd.w * 0.4} max={sd.w * 2} step={0.1} value={selected.w} onChange={(e) => patch(selected.id, { w: +e.target.value }, false)} /></label>
            {sd.accent && CRAYONS.slice(0, 6).map((c) => <button key={c} className={`dot ${selected.tint === c ? 'on' : ''}`} style={{ background: c }} onClick={() => patch(selected.id, { tint: c })} aria-label={`Colour ${c}`} />)}
            {sd.tint && <button className="btn sm" onClick={() => setColouring(true)}><Palette size={15} /> Colour it in</button>}
            {sd.act === 'poster' && <button className="btn sm" onClick={() => pickPicture(selected.id)}><ImagePlus size={15} /> {selected.imageUrl ? 'Change picture' : 'Add a picture'}</button>}
            {sd.act === 'poster' && selected.imageUrl && <button className="btn sm ghost" onClick={() => patch(selected.id, { imageUrl: undefined })}>Remove picture</button>}
            <button className="btn sm" onClick={() => patch(selected.id, { flip: !selected.flip })}><FlipHorizontal2 size={15} /> Flip</button>
            <button className="btn sm" onClick={() => patch(selected.id, { z: Math.max(...depths) + 1 })}><ArrowUpToLine size={15} /> Front</button>
            <button className="btn sm icon" onClick={() => remove(selected.id)} aria-label="Remove"><Trash2 size={15} /></button>
          </div>
        )}
      </main>

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0]; e.target.value = ''
        const id = posterFor.current; posterFor.current = null
        if (!f || !id) return
        if (!f.type.startsWith('image/')) { toast('Please choose a picture file (JPG, PNG, GIF or WebP).', '⚠️'); return }
        try { const url = await readImage(f); patch(id, { imageUrl: url }); sfx('sparkle'); toast('Pinned it up!', '📌') } catch { toast('That picture could not be opened.', '⚠️') }
      }} />

      <aside className="build-side paper-card">
        <h2>Add the team's drawings</h2>
        <div className="side-tabs">
          {ISO_CATS.map((c) => <button key={c.id} className={`chip-tab ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}><Ico e={c.icon} size={13} /> {c.name}</button>)}
        </div>
        <div className="side-grid">
          {ISO_DEFS.filter((d) => d.cat === cat).map((d) => (
            <button key={d.type} className="side-item" onClick={() => add(d.type)} title={`Add ${d.name}`}>
              <img src={d.src} alt="" /><span>{d.name}</span>
            </button>
          ))}
        </div>
        <p className="side-note">Click to add, then drag it around · line drawings can be coloured in</p>
        <button className="btn primary save-btn" onClick={save}>Save &amp; go home →</button>
      </aside>

      <AnimatePresence>
        {colouring && selected && sd && (
          <motion.div className="card-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setColouring(false)}>
            <motion.div className="paper-card colour-page" role="dialog" aria-label={`Colour in ${sd.name}`} onClick={(e) => e.stopPropagation()} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <h3>Colour in: {sd.name}</h3>
              <p className="hand" style={{ margin: '0 0 8px', fontSize: 19 }}>pick a crayon, then click any part of the drawing</p>
              <div className="colour-canvas"><img src={selected.paint ?? sd.src} alt="" onClick={paintAt} draggable={false} /></div>
              <div className="crayons">
                {CRAYONS.map((c) => <button key={c} className={`crayon ${crayon === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setCrayon(c)} aria-label={`Crayon ${c}`} />)}
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', marginTop: 12 }}>
                <button className="btn sm" onClick={() => patch(selected.id, { paint: undefined })}><Eraser size={15} /> Start again</button>
                <button className="btn sm primary" onClick={() => setColouring(false)}>Done</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
