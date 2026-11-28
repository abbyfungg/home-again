import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Undo2, Redo2, RotateCcw, RotateCw, FlipHorizontal, Trash2, Copy, ArrowUp, ArrowDown, Save, X, RefreshCcw } from 'lucide-react'
import { Room } from '../game/Room'
import { go, openOverlay, toast, useGame, useUI, uid } from '../state/store'
import { updateHome, achieve } from '../state/actions'
import { CATEGORIES, FURNITURE, furnitureDef, type Category } from '../data/furniture'
import { FABRIC_PRESETS, WALL_PRESETS, FLOOR_PRESETS, SWATCHES } from '../data/patterns'
import { ART } from '../art/FurnitureArt'
import { PresetSwatch, shade } from '../art/kit'
import { templateById } from '../data/world'
import type { FurnitureItem, Home, SurfaceStyle } from '../types'
import { sfx } from '../audio/engine'
import { furnitureArt } from '../art/overrides'
import { Ico } from '../components/Icon'
import { TabStrip } from '../components/Dialogue'

type Draft = Pick<Home, 'furniture' | 'wallpaper' | 'floor'>

export function ItemThumb({ type, size = 56 }: { type: string; size?: number }) {
  const d = furnitureDef(type)
  const custom = furnitureArt(type)
  if (custom) return <img src={custom} alt="" style={{ width: size, height: size, objectFit: 'contain' }} />
  return (
    <svg viewBox={`-6 -6 112 ${d.h + 12}`} width={size} height={size} preserveAspectRatio="xMidYMid meet" style={{ filter: 'url(#clay)' }}>
      <defs><pattern id={`th-${type}`} patternUnits="userSpaceOnUse" width="16" height="16"><rect width="16" height="16" fill={shade(d.color, 0.45)} /><circle cx="8" cy="8" r="3" fill={d.color} /></pattern></defs>
      {ART[type]?.({ color: d.color, fabric: `url(#th-${type})`, on: true, weather: 'sunny', regionId: 'maple', textured: true })}
    </svg>
  )
}

export function BuildScreen() {
  const player = useGame((s) => s.player)
  const homes = useGame((s) => s.homes)
  const designs = useGame((s) => s.designs)
  const weather = useGame((s) => s.weather)
  const overlay = useUI((u) => u.overlay)
  const home = player ? homes[player.currentHomeId] : undefined
  const [draft, setDraft] = useState<Draft | null>(home ? { furniture: home.furniture, wallpaper: home.wallpaper, floor: home.floor } : null)
  const [past, setPast] = useState<Draft[]>([])
  const [future, setFuture] = useState<Draft[]>([])
  const [dirty, setDirty] = useState(false)
  const [sel, setSel] = useState<string | null>(null)
  const [tab, setTab] = useState<Category | 'walls' | 'floors'>('bedroom')

  // pick up changes made by the drawing editor while building
  useEffect(() => { if (home && !dirty) setDraft({ furniture: home.furniture, wallpaper: home.wallpaper, floor: home.floor }) }, [home, dirty])

  const commit = (next: Draft) => { if (draft) setPast((p) => [...p.slice(-40), draft]); setFuture([]); setDraft(next); setDirty(true) }
  const patchItem = (id: string, patch: Partial<FurnitureItem>) => draft && commit({ ...draft, furniture: draft.furniture.map((f) => (f.id === id ? { ...f, ...patch } : f)) })
  const undo = () => { const p = past[past.length - 1]; if (!p || !draft) return; setFuture((f) => [draft, ...f]); setPast(past.slice(0, -1)); setDraft(p); setDirty(true); sfx('click') }
  const redo = () => { const n = future[0]; if (!n || !draft) return; setPast((p) => [...p, draft]); setFuture(future.slice(1)); setDraft(n); setDirty(true); sfx('click') }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,textarea') || overlay) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo() }
      if (!sel || !draft) return
      const it = draft.furniture.find((f) => f.id === sel)
      if (!it) return
      if (e.key === 'Delete' || e.key === 'Backspace') { commit({ ...draft, furniture: draft.furniture.filter((f) => f.id !== sel) }); setSel(null) }
      if (e.key.toLowerCase() === 'r') patchItem(sel, { rotation: it.rotation + (e.shiftKey ? -15 : 15) })
      if (e.key.toLowerCase() === 'f') patchItem(sel, { flip: !it.flip })
      const step = e.shiftKey ? 5 : 1
      if (e.key === 'ArrowLeft') patchItem(sel, { x: Math.max(2, it.x - step) })
      if (e.key === 'ArrowRight') patchItem(sel, { x: Math.min(98, it.x + step) })
      if (e.key === 'ArrowUp') patchItem(sel, { y: it.y - step })
      if (e.key === 'ArrowDown') patchItem(sel, { y: Math.min(99.5, it.y + step) })
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const liveHome = useMemo(() => (home && draft ? { ...home, ...draft } : home), [home, draft])
  if (!home || !draft || !liveHome) return null
  const selected = draft.furniture.find((f) => f.id === sel)
  const selDef = selected ? furnitureDef(selected.type) : null

  const add = (type: string) => {
    const d = furnitureDef(type)
    const item: FurnitureItem = { id: `${type}-${uid('i')}`, type, x: 50 + (Math.random() * 16 - 8), y: d.layer === 'wall' ? 40 : 86, rotation: 0, scale: 1 }
    commit({ ...draft, furniture: [...draft.furniture, item] })
    setSel(item.id)
    sfx('place')
  }
  const save = (leave = true) => {
    updateHome(home.id, draft)
    setDirty(false)
    achieve('built')
    sfx('chime')
    if (leave) { toast('Home saved! Everything is just where you left it.', '🏡'); go({ name: 'home' }) }
  }
  const cancel = () => { if (!dirty || confirm('Leave without saving your changes?')) go({ name: 'home' }) }
  const reset = () => {
    if (!confirm('Reset this room to its original template layout?')) return
    const t = templateById(home.templateId)
    commit({ furniture: t.build(), wallpaper: t.wallpaper, floor: t.floor })
    setSel(null)
  }
  const drawFor = (kind: 'bedsheet' | 'rug' | 'curtains' | 'poster' | 'artwork' | 'wallpaper' | 'floor', itemId?: string) => {
    save(false)
    openOverlay({ name: 'draw', target: itemId ? { kind: kind as 'bedsheet', itemId, homeId: home.id } : { kind: kind as 'wallpaper', homeId: home.id } })
  }
  const setSurface = (which: 'wallpaper' | 'floor', s: SurfaceStyle) => { commit({ ...draft, [which]: s }); sfx('pop') }

  const catalogue = tab === 'walls' || tab === 'floors' ? [] : FURNITURE.filter((f) => f.categories.includes(tab) && f.type !== 'guestbook')
  const myDesigns = designs

  return (
    <div className="screen">
      <div className="hud-top">
        <div className="home-badge"><div className="icon"><Ico e="🔨" /></div><div><h1>Build & decorate</h1><small>{home.name} · drag things around · R rotate · F flip · Del remove</small></div></div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn icon sm" onClick={undo} disabled={!past.length} aria-label="Undo" title="Undo"><Undo2 size={18} /></button>
          <button className="btn icon sm" onClick={redo} disabled={!future.length} aria-label="Redo" title="Redo"><Redo2 size={18} /></button>
          <button className="btn sm" onClick={reset} title="Reset to template"><RefreshCcw size={15} /> Reset</button>
          <button className="btn sm" onClick={cancel}><X size={15} /> Cancel</button>
          <button className="btn sm primary" onClick={() => save()}><Save size={15} /> Save home</button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '76px 12px 200px', minHeight: 0 }}>
        <Room home={liveHome} weather={weather} mode="build" selectedId={sel} onSelect={setSel} onMove={(id, x, y) => { patchItem(id, { x, y }); sfx('place') }} />
      </div>

      {/* properties */}
      <AnimatePresence>
        {selected && selDef && (
          <motion.aside className="popover" style={{ right: 14, top: 84, width: 270, maxHeight: 'calc(100vh - 300px)', overflowY: 'auto' }} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <ItemThumb type={selected.type} size={48} />
              <div><div className="label">Selected</div><h3 style={{ fontSize: 18 }}>{selected.label ?? selDef.name}</h3></div>
            </div>
            <div className="label" style={{ marginTop: 10 }}>Move & rotate</div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 4 }}>
              <button className="btn icon sm" onClick={() => patchItem(selected.id, { rotation: selected.rotation - 15 })} aria-label="Rotate left"><RotateCcw size={16} /></button>
              <button className="btn icon sm" onClick={() => patchItem(selected.id, { rotation: selected.rotation + 15 })} aria-label="Rotate right"><RotateCw size={16} /></button>
              <button className="btn icon sm" onClick={() => patchItem(selected.id, { flip: !selected.flip })} aria-label="Flip"><FlipHorizontal size={16} /></button>
              <button className="btn icon sm" onClick={() => patchItem(selected.id, { z: (selected.z ?? 0) + 1 })} aria-label="Bring forward" title="Bring forward"><ArrowUp size={16} /></button>
              <button className="btn icon sm" onClick={() => patchItem(selected.id, { z: (selected.z ?? 0) - 1 })} aria-label="Send back" title="Send back"><ArrowDown size={16} /></button>
              <button className="btn icon sm" onClick={() => { const c = { ...selected, id: `${selected.type}-${uid('i')}`, x: Math.min(96, selected.x + 4) }; commit({ ...draft, furniture: [...draft.furniture, c] }); setSel(c.id) }} aria-label="Duplicate"><Copy size={16} /></button>
              <button className="btn icon sm rose" onClick={() => { commit({ ...draft, furniture: draft.furniture.filter((f) => f.id !== selected.id) }); setSel(null); sfx('pop') }} aria-label="Remove"><Trash2 size={16} /></button>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 13, fontWeight: 700 }}>Size
              <input type="range" min={0.5} max={1.8} step={0.05} value={selected.scale} onChange={(e) => setDraft({ ...draft, furniture: draft.furniture.map((f) => (f.id === selected.id ? { ...f, scale: +e.target.value } : f)) })} onPointerUp={() => { setPast((p) => [...p, draft]); setDirty(true) }} style={{ flex: 1 }} aria-label="Size" />
            </label>
            {selDef.colorable && (
              <>
                <div className="label" style={{ marginTop: 8 }}>Colour</div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 4 }}>
                  {SWATCHES.slice(0, 14).map((c) => <button key={c} className={`swatch ${(selected.color ?? selDef.color) === c ? 'on' : ''}`} style={{ background: c, width: 24, height: 24 }} onClick={() => patchItem(selected.id, { color: c })} aria-label={`Colour ${c}`} />)}
                </div>
              </>
            )}
            {selDef.texture && (
              <>
                <div className="label" style={{ marginTop: 10 }}>Fabric & pattern</div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 4 }}>
                  {FABRIC_PRESETS.slice(0, 14).map((p) => <button key={p.id} onClick={() => patchItem(selected.id, { textureId: 'p:' + p.id })} title={p.name} style={{ padding: 0, borderRadius: 8, overflow: 'hidden', border: selected.textureId === 'p:' + p.id ? '3px solid var(--primary)' : '3px solid #fff' }}><PresetSwatch presetId={p.id} size={26} /></button>)}
                  {myDesigns.map((d) => <button key={d.id} onClick={() => patchItem(selected.id, { textureId: d.id })} title={d.name} style={{ width: 32, height: 32, borderRadius: 8, border: selected.textureId === d.id ? '3px solid var(--primary)' : '3px solid #fff', background: `url(${d.dataUrl}) center/cover` }} />)}
                </div>
                <button className="btn sm butter" style={{ marginTop: 8, width: '100%' }} onClick={() => drawFor(selDef.texture === 'bedsheet' ? 'bedsheet' : selDef.texture === 'rug' ? 'rug' : selDef.texture === 'curtains' ? 'curtains' : selDef.texture === 'poster' ? 'poster' : 'artwork', selected.id)}><Ico e="✏️" /> Draw my own</button>
              </>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* catalogue tray */}
      <div className="card" style={{ position: 'fixed', left: 12, right: 12, bottom: 12, height: 178, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8, zIndex: 40 }}>
        <div style={{ display: 'flex', gap: 5, overflowX: 'auto', paddingBottom: 2 }}>
          <TabStrip label="Catalogue" value={tab} onChange={setTab}
            tabs={[...CATEGORIES.map((c) => ({ id: c.id as Category | 'walls' | 'floors', name: c.name, icon: c.icon })), { id: 'walls', name: 'Wallpaper', icon: '🧱' }, { id: 'floors', name: 'Flooring', icon: '🪵' }]} />
        </div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', flex: 1, alignItems: 'center', paddingBottom: 4 }}>
          {catalogue.map((f) => (
            <button key={f.type} onClick={() => add(f.type)} className="btn" style={{ flexDirection: 'column', borderRadius: 22, padding: '6px 8px', minWidth: 92, gap: 2, height: 112 }} title={f.blurb}>
              <ItemThumb type={f.type} size={62} />
              <span style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{f.name}</span>
            </button>
          ))}
          {(tab === 'walls' || tab === 'floors') && (
            <>
              <button className="btn butter" style={{ height: 96, flexDirection: 'column', minWidth: 110 }} onClick={() => drawFor(tab === 'walls' ? 'wallpaper' : 'floor')}><Ico e="✏️" /><span style={{ fontSize: 13 }}>Draw my own</span></button>
              {myDesigns.map((d) => <button key={d.id} onClick={() => setSurface(tab === 'walls' ? 'wallpaper' : 'floor', { kind: 'design', designId: d.id })} title={d.name} style={{ width: 84, height: 84, flex: 'none', borderRadius: 18, border: '3px solid #fff', boxShadow: '0 4px 0 #EBD7B5', background: `url(${d.dataUrl}) center/50%` }} />)}
              {(tab === 'walls' ? WALL_PRESETS : FLOOR_PRESETS).map((p) => {
                const cur = tab === 'walls' ? draft.wallpaper : draft.floor
                const on = cur.kind === 'preset' && cur.id === p.id
                return (
                  <button key={p.id} onClick={() => setSurface(tab === 'walls' ? 'wallpaper' : 'floor', { kind: 'preset', id: p.id })} style={{ flex: 'none', padding: 0, borderRadius: 18, overflow: 'hidden', border: on ? '4px solid var(--primary)' : '3px solid #fff', boxShadow: '0 4px 0 #EBD7B5', position: 'relative' }} title={p.name}>
                    <PresetSwatch presetId={p.id} size={84} />
                    <span style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(255,251,240,.9)', fontSize: 11, fontWeight: 700 }}>{p.name}</span>
                  </button>
                )
              })}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
