import { motion, AnimatePresence } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import { X, Lock, Users, Globe, Mic, Square, ImagePlus, Trash2, Volume2 } from 'lucide-react'
import { closeOverlay, useGame, toast } from '../state/store'
import { addMemory, deleteMemory, setPrivacy, achieve } from '../state/actions'
import { MemoryMedia, SCENES, PhotoScene } from '../art/PhotoScene'
import { furnitureDef } from '../data/furniture'
import { isoDef } from '../data/iso'
import type { Memory, MemoryType, Privacy } from '../types'
import { startRecording, speak, playUrl, sfx, type Handle } from '../audio/engine'
import { COMMUNITY_HOMES, HOME_SOUNDS, MIXTAPE_BASE } from '../data/community'
import { playTrack } from '../audio/players'
import { Ico } from '../components/Icon'
import { TabStrip } from '../components/Dialogue'

export const PRIVACY: { id: Privacy; label: string; icon: React.ReactNode; color: string }[] = [
  { id: 'private', label: 'Private', icon: <Lock size={14} />, color: '#FFAFAE' },
  { id: 'friends', label: 'Friends', icon: <Users size={14} />, color: '#FFD35A' },
  { id: 'public', label: 'Public', icon: <Globe size={14} />, color: '#8FD18A' },
]
const TYPES: { id: MemoryType | 'all'; label: string; em: string }[] = [
  { id: 'all', label: 'All', em: '📒' }, { id: 'photo', label: 'Photos', em: '📷' }, { id: 'diary', label: 'Diary', em: '✏️' },
  { id: 'audio', label: 'Audio', em: '🎙' }, { id: 'event', label: 'Events', em: '🎈' }, { id: 'object', label: 'Objects', em: '🧸' }, { id: 'milestone', label: 'Milestones', em: '🏡' },
]
const TAPES = ['#FFAFAE', '#FFD35A', '#8FD18A', '#6CC6EB', '#D9A8F0']

function findTrack(id: string) {
  for (const h of COMMUNITY_HOMES) { const t = h.station.tracks.find((x) => x.id === id); if (t) return t }
  return [...HOME_SOUNDS.tracks, ...MIXTAPE_BASE.tracks].find((x) => x.id === id)
}

export function playMemoryAudio(m: Memory): Handle | null {
  if (m.assetUrl?.startsWith('data:audio')) return playUrl(m.assetUrl)
  if (m.assetUrl?.startsWith('track:')) { const t = findTrack(m.assetUrl.slice(6)); if (t) { playTrack(t, 'memory', null); return null } }
  return speak(`${m.title}. ${m.description}`)
}

export function MemoryCard({ m, i, onOpen }: { m: Memory; i: number; onOpen: () => void }) {
  const rot = ((i * 37) % 9) - 4
  const tape = TAPES[i % TAPES.length]
  if (m.type === 'diary') {
    return (
      <button className="note-paper mem-card" style={{ transform: `rotate(${rot}deg)`, textAlign: 'left', width: '100%' }} onClick={onOpen}>
        <span className="tape" style={{ background: tape }} />
        <div style={{ fontWeight: 700 }}>{m.title}</div>
        <div style={{ fontSize: 17, opacity: 0.8, maxHeight: 54, overflow: 'hidden' }}>{m.description}</div>
        <div style={{ fontSize: 15, opacity: 0.6 }}>{m.createdAt} {m.visibility !== 'private' && '· ' + m.visibility}</div>
      </button>
    )
  }
  return (
    <button className="polaroid mem-card" style={{ transform: `rotate(${rot}deg)`, width: '100%', textAlign: 'left' }} onClick={onOpen}>
      <span className="tape" style={{ background: tape }} />
      {m.type === 'audio' ? <Cassette title={m.title} /> : <div style={{ borderRadius: 4, overflow: 'hidden' }}><MemoryMedia url={m.assetUrl} flavour={m.tag} /></div>}
      <div className="hand" style={{ position: 'absolute', bottom: 2, left: 10, right: 10, fontSize: 18, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {m.visibility === 'public' ? '🌍 ' : m.visibility === 'friends' ? '👥 ' : ''}{m.title}
      </div>
    </button>
  )
}

function Cassette({ title }: { title: string }) {
  return (
    <div style={{ aspectRatio: '4/3', background: '#FFE3A8', borderRadius: 6, display: 'grid', placeItems: 'center', position: 'relative' }}>
      <div style={{ width: '80%', background: '#FFF6E3', borderRadius: 8, padding: 6, boxShadow: '0 3px 0 #EBD7B5' }}>
        <div className="hand" style={{ fontSize: 15, textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</div>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 4 }}><div className="reel" style={{ width: 26, height: 26 }} /><div className="reel" style={{ width: 26, height: 26 }} /></div>
      </div>
    </div>
  )
}

function MemoryDetail({ m, readOnly }: { m: Memory; readOnly?: boolean }) {
  const homes = useGame((s) => s.homes)
  const home = m.homeId ? homes[m.homeId] ?? COMMUNITY_HOMES.find((h) => h.id === m.homeId) : undefined
  const iso = home?.iso?.find((f) => f.id === m.objectId)
  const obj = home?.furniture.find((f) => f.id === m.objectId)
  const [h, setH] = useState<Handle | null>(null)
  return (
    <motion.div key={m.id} initial={{ opacity: 0, rotateY: -20 }} animate={{ opacity: 1, rotateY: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="polaroid" style={{ transform: 'rotate(-1.5deg)', maxWidth: 380, margin: '6px auto 0', width: '100%' }}>
        <span className="tape" style={{ background: '#FFD35A' }} />
        {m.type === 'audio' ? <Cassette title={m.title} /> : m.type === 'diary' ? <PhotoScene scene={m.assetUrl?.slice(6) ?? 'desk'} /> : <MemoryMedia url={m.assetUrl} flavour={m.tag} />}
        <div className="hand" style={{ position: 'absolute', bottom: 3, left: 12, fontSize: 19 }}>{m.createdAt}</div>
      </div>
      <h2 style={{ fontSize: '1.6rem' }}>{m.title}</h2>
      <p className="hand" style={{ fontSize: 23, lineHeight: 1.2, margin: 0 }}>{m.description}</p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {home && <span className="chip"><Ico e="🏡" /> {home.name}</span>}
        {(iso || obj) && <span className="chip"><Ico e="✦" /> {iso ? iso.label ?? isoDef(iso.type).name : obj!.label ?? furnitureDef(obj!.type).name}</span>}
        <span className="chip"><Ico e={TYPES.find((t) => t.id === m.type)?.em} size={14} /> {m.type}</span>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn sm sky" onClick={() => { h?.stop(); setH(playMemoryAudio(m)) }}><Volume2 size={16} /> {m.type === 'audio' ? 'Play recording' : 'Read it aloud'}</button>
        {h && <button className="btn sm" onClick={() => { h.stop(); setH(null) }}><Square size={14} /> Stop</button>}
      </div>
      {!readOnly && (
        <div>
          <div className="label" style={{ marginBottom: 6 }}>Who can see this?</div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            {PRIVACY.map((p) => (
              <button key={p.id} className="btn sm" style={{ background: m.visibility === p.id ? p.color : undefined }} onClick={() => { setPrivacy(m.id, p.id); sfx('pop') }} aria-pressed={m.visibility === p.id}>{p.icon} {p.label}</button>
            ))}
            <button className="btn sm ghost" style={{ marginLeft: 'auto' }} onClick={() => { if (confirm('Remove this memory from your journal?')) deleteMemory(m.id) }}><Trash2 size={14} /> Remove</button>
          </div>
        </div>
      )}
    </motion.div>
  )
}

async function fileToDataUrl(f: File): Promise<string> {
  const img = new Image()
  const url = URL.createObjectURL(f)
  await new Promise((r) => { img.onload = r; img.src = url })
  const c = document.createElement('canvas')
  const s = Math.min(1, 520 / Math.max(img.width, img.height))
  c.width = img.width * s; c.height = img.height * s
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  URL.revokeObjectURL(url)
  return c.toDataURL('image/jpeg', 0.8)
}

function Compose({ preset, onDone }: { preset: Partial<Memory>; onDone: (m: Memory) => void }) {
  const player = useGame((s) => s.player)
  const homes = useGame((s) => s.homes)
  const home = player ? homes[player.currentHomeId] : undefined
  const [type, setType] = useState<MemoryType>(preset.type ?? 'photo')
  const [title, setTitle] = useState(preset.title ?? '')
  const [desc, setDesc] = useState(preset.description ?? '')
  const [date, setDate] = useState(preset.createdAt ?? new Date().toISOString().slice(0, 10))
  const [asset, setAsset] = useState<string | undefined>(preset.assetUrl ?? (type === 'diary' ? 'scene:desk' : 'scene:beach'))
  const [objectId, setObjectId] = useState(preset.objectId ?? '')
  const [visibility, setVis] = useState<Privacy>(preset.visibility ?? 'private')
  const [rec, setRec] = useState<{ stop: () => Promise<string> } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const save = () => {
    if (!title.trim()) { toast('Give your memory a little title first', '✏️'); return }
    const m = addMemory({ title: title.trim(), description: desc.trim(), type, assetUrl: asset, createdAt: date, homeId: preset.homeId ?? home?.id, objectId: objectId || undefined, visibility, tag: preset.tag })
    if (objectId) achieve('linked-memory')
    toast(objectId ? 'Memory tucked inside your object ✦' : 'Saved to your journal', '📒')
    onDone(m)
  }
  const record = async () => {
    if (rec) { const url = await rec.stop(); setRec(null); setAsset(url); sfx('chime'); return }
    try { setRec(await startRecording()); sfx('click'); window.setTimeout(() => {}, 30000) } catch { toast('Microphone not available — try a photo or diary instead', '🎙') }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <h2 style={{ fontSize: '1.5rem' }}><Ico e="✨" /> Keep a new memory</h2>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {TYPES.filter((t) => t.id !== 'all').map((t) => <button key={t.id} className={`btn sm ${type === t.id ? 'active' : ''}`} onClick={() => { setType(t.id as MemoryType); if (t.id === 'audio') setAsset(undefined); if (t.id === 'diary') setAsset('scene:desk') }}><Ico e={t.em} size={16} /> {t.label}</button>)}
      </div>
      <input aria-label="Memory title" className="field" placeholder="Title — e.g. The summer we built a treehouse" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} />
      <textarea aria-label="Memory description" className="field hand" placeholder={type === 'diary' ? 'Dear diary…' : 'What do you remember? The smells, the sounds, who was there…'} value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} style={{ fontSize: 22, lineHeight: 1.15, resize: 'vertical' }} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <label className="label">When</label>
        <input type="date" aria-label="Memory date" className="field" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: 170 }} />
        {home && (
          <select className="field" value={objectId} onChange={(e) => setObjectId(e.target.value)} style={{ flex: 1, minWidth: 160 }} aria-label="Attach to object">
            <option value="">Not attached to an object</option>
            {(home.iso ?? []).filter((f) => isoDef(f.type).act).map((f) => <option key={f.id} value={f.id}>✦ {f.label ?? isoDef(f.type).name}</option>)}
          </select>
        )}
      </div>
      {type === 'audio' ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className={`btn ${rec ? 'primary' : 'rose'}`} onClick={record}>{rec ? <><Square size={16} /> Stop recording</> : <><Mic size={16} /> Record your voice</>}</button>
          {asset?.startsWith('data:audio') && <><span className="chip"><Ico e="🎙" /> recorded!</span><button className="btn sm" onClick={() => playUrl(asset)}>▶ Listen</button></>}
          {!asset && !rec && <span className="hand" style={{ fontSize: 18 }}>or leave empty and Diary FM will read it aloud</span>}
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
            <button className="btn sm" onClick={() => fileRef.current?.click()}><ImagePlus size={16} /> Upload photo</button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setAsset(await fileToDataUrl(f)) }} />
            {SCENES.map((s) => (
              <button key={s} onClick={() => setAsset('scene:' + s)} title={s} style={{ width: 54, flex: 'none', padding: 0, border: asset === 'scene:' + s ? '3px solid var(--primary)' : '3px solid #fff', borderRadius: 8, overflow: 'hidden' }}><PhotoScene scene={s} /></button>
            ))}
          </div>
          {asset?.startsWith('data:image') && <img src={asset} alt="your upload" style={{ height: 70, borderRadius: 8, marginTop: 6, border: '3px solid #fff' }} />}
        </div>
      )}
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="label">Privacy</span>
        {PRIVACY.map((p) => <button key={p.id} className="btn sm" style={{ background: visibility === p.id ? p.color : undefined }} onClick={() => setVis(p.id)}>{p.icon} {p.label}</button>)}
        <span style={{ fontSize: 12, opacity: 0.7 }}>Memories are private unless you choose otherwise.</span>
      </div>
      <button className="btn primary" onClick={save}><Ico e="📒" /> Save memory</button>
    </div>
  )
}

export function Journal({ memoryId, compose }: { memoryId?: string; compose?: Partial<Memory> }) {
  const memories = useGame((s) => s.memories)
  const [filter, setFilter] = useState<MemoryType | 'all'>('all')
  const [selected, setSelected] = useState<string | null>(memoryId ?? null)
  const [composing, setComposing] = useState<Partial<Memory> | null>(compose ?? (memoryId ? null : null))
  const list = useMemo(() => memories.filter((m) => filter === 'all' || m.type === filter), [memories, filter])
  const sel = memories.find((m) => m.id === selected) ?? COMMUNITY_HOMES.flatMap((h) => h.publicMemories).find((m) => m.id === selected)
  const isCommunity = !!sel && !memories.some((m) => m.id === sel.id)
  const right = composing ? 'compose' : sel ? 'detail' : 'empty'

  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeOverlay}>
      <motion.div className="scrapbook" initial={{ scale: 0.9, rotateX: 10, y: 30 }} animate={{ scale: 1, rotateX: 0, y: 0 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ type: 'spring', damping: 20 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal aria-label="Memory journal">
        <button className="modal-close" style={{ top: 10, right: 10 }} onClick={closeOverlay} aria-label="Close"><X size={20} /></button>
        <div style={{ width: '50%', padding: '1.4rem 1.6rem', display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <div className="hand" style={{ fontSize: 22 }}>the little things</div>
          <h2 style={{ fontSize: '2rem' }}>My Memory Journal</h2>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', margin: '10px 0' }}>
            <TabStrip label="Filter memories" value={filter} onChange={setFilter} tabs={TYPES.map((t) => ({ id: t.id, name: t.label, icon: t.em }))} />
          </div>
          <button className="btn primary sm" style={{ alignSelf: 'flex-start' }} onClick={() => { setComposing({}); setSelected(null) }}>+ New memory</button>
          <div className="scroll-y" style={{ flex: 1, marginTop: 14, padding: '14px 6px' }}>
            {list.length === 0 && <p className="hand" style={{ fontSize: 24, textAlign: 'center', marginTop: 40 }}>Nothing here yet. Every memory starts small. ✦</p>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 22 }}>
              {list.map((m, i) => <MemoryCard key={m.id} m={m} i={i} onOpen={() => { setSelected(m.id); setComposing(null); sfx('page') }} />)}
            </div>
          </div>
        </div>
        <div className="scroll-y" style={{ width: '50%', padding: '1.6rem 1.8rem', position: 'relative' }}>
          <AnimatePresence mode="wait">
            {right === 'compose' && <motion.div key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Compose preset={composing!} onDone={(m) => { setComposing(null); setSelected(m.id) }} /></motion.div>}
            {right === 'detail' && sel && <MemoryDetail m={sel} readOnly={isCommunity} />}
            {right === 'empty' && (
              <motion.div key="e" style={{ textAlign: 'center', marginTop: '20%' }}>
                <div style={{ fontSize: 60 }}>📒</div>
                <p className="hand" style={{ fontSize: 28 }}>Pick a memory to open it,<br />or keep a new one.</p>
                <p style={{ fontSize: 14, opacity: 0.75 }}>Tip: memories attached to objects sparkle ✦ in your room.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}
