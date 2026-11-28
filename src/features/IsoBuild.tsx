import { useEffect, useState } from 'react'
import { IsoRoom, depthOf } from '../game/IsoRoom'
import { go, toast, useGame } from '../state/store'
import { ISO_CATS, ISO_DEFS, isoDef, sampleRoom, type Cat } from '../data/iso'
import type { IsoItem } from '../types'
import { updateHome } from '../state/actions'
import { sfx } from '../audio/engine'
import { TabStrip } from '../components/Dialogue'
import { FlipHorizontal2, Redo2, RotateCcw, Trash2, Undo2, ArrowUpToLine, ArrowDownToLine } from 'lucide-react'

const TINTS = ['', '#F7D6DF', '#E4D6F6', '#D6E8F6', '#D9EFD3', '#FFF0BF', '#FBDCC8', '#E8DCCF', '#CFC6E8', '#BFD8C8']

export function IsoBuild() {
  const player = useGame((s) => s.player)
  const home = useGame((s) => (s.player ? s.homes[s.player.currentHomeId] : undefined))
  const [draft, setDraft] = useState<IsoItem[]>(() => home?.iso ?? sampleRoom())
  const [past, setPast] = useState<IsoItem[][]>([])
  const [future, setFuture] = useState<IsoItem[][]>([])
  const [sel, setSel] = useState<string | null>(null)
  const [cat, setCat] = useState<Cat>('furniture')

  const commit = (next: IsoItem[]) => { setPast((p) => [...p.slice(-40), draft]); setFuture([]); setDraft(next) }
  const patch = (id: string, p: Partial<IsoItem>, record = true) => { const next = draft.map((i) => (i.id === id ? { ...i, ...p } : i)); record ? commit(next) : setDraft(next) }
  const undo = () => { const last = past[past.length - 1]; if (!last) return; setFuture((f) => [draft, ...f]); setPast((p) => p.slice(0, -1)); setDraft(last) }
  const redo = () => { const nx = future[0]; if (!nx) return; setPast((p) => [...p, draft]); setFuture((f) => f.slice(1)); setDraft(nx) }
  const remove = (id: string) => { commit(draft.filter((i) => i.id !== id)); setSel(null); sfx('pop') }
  const add = (type: string) => {
    const d = isoDef(type)
    const it: IsoItem = { id: `iso-${type}-${Date.now().toString(36)}`, type, x: d.layer === 'wall' ? 30 + Math.random() * 10 : 46 + Math.random() * 8, y: d.layer === 'wall' ? 40 : 82, w: d.w, tint: d.tint ? TINTS[1 + Math.floor(Math.random() * (TINTS.length - 1))] : undefined }
    commit([...draft, it]); setSel(it.id); sfx('pop')
  }
  const save = () => { if (home) updateHome(home.id, { iso: draft }); sfx('sparkle'); toast('Room saved', '🏡'); go({ name: 'home' }) }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,textarea')) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo() }
      if (sel && (e.key === 'Delete' || e.key === 'Backspace')) remove(sel)
      if (sel && e.key.toLowerCase() === 'f') patch(sel, { flip: !draft.find((i) => i.id === sel)?.flip })
      if (e.key === 'Escape') setSel(null)
    }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })

  if (!player || !home) return null
  const selected = draft.find((i) => i.id === sel)
  const sd = selected ? isoDef(selected.type) : null
  const depths = draft.map(depthOf)

  return (
    <div className="iso-stage build-stage">
      <div className="build-top">
        <div className="iso-label static"><div className="hand">rearranging</div><h1>{home.name}</h1></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn icon sm" onClick={undo} disabled={!past.length} aria-label="Undo"><Undo2 size={18} /></button>
          <button className="btn icon sm" onClick={redo} disabled={!future.length} aria-label="Redo"><Redo2 size={18} /></button>
          <button className="btn sm" onClick={() => { commit(sampleRoom()); setSel(null) }}><RotateCcw size={16} /> Sample room</button>
          <button className="btn sm" onClick={() => go({ name: 'home' })}>Cancel</button>
          <button className="btn sm primary" onClick={save}>Save room</button>
        </div>
      </div>

      <div className="build-middle">
        <IsoRoom items={draft} mode="build" selectedId={sel} onSelect={setSel}
          onMove={(id, x, y) => patch(id, { x, y }, false)} />
        {selected && sd && (
          <aside className="paper-card build-panel">
            <img className="iso-card-pic" src={sd.src} alt="" />
            <h3>{sd.name}</h3>
            <div className="label">Size</div>
            <input type="range" min={sd.w * 0.4} max={sd.w * 2} step={0.1} value={selected.w} onChange={(e) => patch(selected.id, { w: +e.target.value }, false)} aria-label="Size" />
            {sd.tint && (<>
              <div className="label" style={{ marginTop: 8 }}>Colour it in</div>
              <div className="tint-row">
                {TINTS.map((t) => <button key={t || 'none'} className={`tint ${(selected.tint ?? '') === t ? 'on' : ''}`} style={{ background: t || '#fff' }} onClick={() => patch(selected.id, { tint: t || undefined })} aria-label={t ? `Colour ${t}` : 'No colour'}>{!t && '∅'}</button>)}
                <label className="tint pick" aria-label="Pick any colour"><input type="color" value={selected.tint || '#ffffff'} onChange={(e) => patch(selected.id, { tint: e.target.value }, false)} />+</label>
              </div>
            </>)}
            <div className="panel-row">
              <button className="btn sm" onClick={() => patch(selected.id, { flip: !selected.flip })}><FlipHorizontal2 size={16} /> Flip</button>
              <button className="btn sm" onClick={() => patch(selected.id, { z: Math.max(...depths) + 1 })}><ArrowUpToLine size={16} /> Front</button>
              <button className="btn sm" onClick={() => patch(selected.id, { z: Math.min(...depths) - 1 })}><ArrowDownToLine size={16} /> Back</button>
              <button className="btn sm danger" onClick={() => remove(selected.id)}><Trash2 size={16} /> Remove</button>
            </div>
            <p className="hand" style={{ margin: '8px 0 0', fontSize: 17 }}>drag it around the room · F flips · Delete removes</p>
          </aside>
        )}
      </div>

      <div className="build-tray paper-card">
        <TabStrip label="Catalogue" value={cat} onChange={setCat} tabs={ISO_CATS} />
        <div className="tray-items">
          {ISO_DEFS.filter((d) => d.cat === cat).map((d) => (
            <button key={d.type} className="tray-item" onClick={() => add(d.type)} title={`Add ${d.name}`}>
              <img src={d.src} alt="" /><span>{d.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
