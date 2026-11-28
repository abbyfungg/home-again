import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Room } from '../game/Room'
import { go, openOverlay, toast, useGame, useUI, getState } from '../state/store'
import { furnitureDef } from '../data/furniture'
import { FABRIC_PRESETS } from '../data/patterns'
import { PresetSwatch } from '../art/kit'
import type { FurnitureItem, Home, Memory, Weather } from '../types'
import { addMemory, notify, setIceCream, setWeather, updateItem, achieve } from '../state/actions'
import { HomeHUDRight, TopBar, chapterLine, WEATHERS } from '../components/ui'
import { sfx, play } from '../audio/engine'
import { setAmbience } from '../audio/players'
import { usePlayer } from '../audio/players'
import { MemoryMedia } from '../art/PhotoScene'
import { chapterById } from '../data/world'
import { Ico } from '../components/Icon'
import { ButtonHints, ClockHUD } from '../components/Dialogue'

export const AMBIENT_FOR: Record<Weather, string | null> = { sunny: 'birds', cloudy: 'street', rainy: 'rain', snowy: 'fire', sunset: 'street', night: 'night' }

const BOOKS = ['The Secret Garden (borrowed, never returned)', 'A sticker album, nearly complete', 'Grandma’s recipe notebook', 'My first diary (with a tiny lock)', 'An atlas with doodled routes', 'Comics from the corner shop']

type Action = { em: string; label: string; run: () => void; keep?: boolean }

export function ObjectCard({ item, home, memories, actions, onClose, extra }: { item: FurnitureItem; home: Home; memories: Memory[]; actions: Action[]; onClose: () => void; extra?: React.ReactNode }) {
  const def = furnitureDef(item.type)
  return (
    <motion.aside
      className="popover"
      style={{ right: 18, top: '50%', width: 320, maxHeight: '76vh', overflowY: 'auto' }}
      initial={{ opacity: 0, x: 40, y: '-50%', rotate: 2 }}
      animate={{ opacity: 1, x: 0, y: '-50%', rotate: 0 }}
      exit={{ opacity: 0, x: 40, y: '-50%' }}
      transition={{ type: 'spring', damping: 22, stiffness: 260 }}
      onClick={(e) => e.stopPropagation()}
      aria-label={`${def.name} interactions`}
    >
      <button className="modal-close" style={{ top: 10, right: 10, width: 34, height: 34 }} onClick={onClose} aria-label="Close"><Ico e="✕" /></button>
      <div className="label">{home.name}</div>
      <h3>{item.label ?? def.name}</h3>
      <p className="hand" style={{ fontSize: 20, margin: '2px 0 0', lineHeight: 1.1 }}>{def.blurb}</p>
      {memories.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <div className="label"><Ico e="✦" /> Memories attached</div>
          {memories.map((m) => (
            <button key={m.id} onClick={() => openOverlay({ name: 'journal', memoryId: m.id })} className="polaroid mem-card" style={{ display: 'block', width: '100%', marginTop: 8, padding: '6px 6px 8px', textAlign: 'left', transform: 'rotate(-1deg)' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{ width: 70, flex: 'none', border: '2px solid #6B4F3A' }}><MemoryMedia url={m.assetUrl?.startsWith('track:') ? 'scene:sunset' : m.assetUrl} /></div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>{m.title}</div>
                  <div className="hand" style={{ fontSize: 16, opacity: 0.75 }}>{m.createdAt}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
      {extra}
      <div className="action-list">
        {actions.map((a) => (
          <button key={a.label} onClick={() => { sfx('click'); a.run(); if (!a.keep) onClose() }}>
            <span className="em"><Ico e={a.em} /></span>{a.label}
          </button>
        ))}
      </div>
    </motion.aside>
  )
}

export function HomeScreen() {
  const player = useGame((s) => s.player)
  const homes = useGame((s) => s.homes)
  const weather = useGame((s) => s.weather)
  const memories = useGame((s) => s.memories)
  const ambientOn = useGame((s) => s.settings.ambient)
  const iceCream = useGame((s) => s.iceCream)
  const flavour = useGame((s) => s.iceCreamFlavour)
  const overlay = useUI((u) => u.overlay)
  const radio = usePlayer()
  const [active, setActive] = useState<FurnitureItem | null>(null)
  const [submenu, setSubmenu] = useState<'bedding' | 'name' | 'weather' | 'books' | 'curtains' | null>(null)
  const [nameDraft, setNameDraft] = useState('')
  const [sleeping, setSleeping] = useState(false)
  const home = player ? homes[player.currentHomeId] : undefined

  useEffect(() => { if (!player) go({ name: 'onboarding' }) }, [player])

  useEffect(() => {
    setAmbience(ambientOn ? AMBIENT_FOR[weather] : null, weather === 'rainy' ? 0.4 : 0.25)
    return () => setAmbience(null)
  }, [weather, ambientOn])

  // Signature event: the ice cream truck drifts into the neighbourhood after a little while.
  useEffect(() => {
    if (iceCream !== 'idle') return
    const t = window.setTimeout(() => triggerIceCream(), 45000)
    const key = (e: KeyboardEvent) => { if (e.key.toLowerCase() === 'i' && !(e.target as HTMLElement)?.closest?.('input,textarea')) triggerIceCream() }
    window.addEventListener('keydown', key)
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', key) }
  }, [iceCream])

  const linked = useMemo(() => {
    const m = new Map<string, Memory[]>()
    for (const mem of memories) if (mem.objectId && mem.homeId === home?.id) m.set(mem.objectId, [...(m.get(mem.objectId) ?? []), mem])
    return m
  }, [memories, home?.id])
  const memoryIds = useMemo(() => new Set(linked.keys()), [linked])

  if (!player || !home) return null

  // make the radio look like it's playing when it is
  const liveHome: Home = radio.playing && !radio.homeId ? { ...home, furniture: home.furniture.map((f) => (f.type === 'radio' ? { ...f, on: true } : f)) } : home

  const close = () => { setActive(null); setSubmenu(null) }
  const open = (item: FurnitureItem) => { sfx('pop'); setActive(item); setSubmenu(null); setNameDraft(item.label ?? '') }

  const toggle = (item: FurnitureItem, sound?: string) => {
    const def = furnitureDef(item.type)
    const cur = item.on ?? (def.interact === 'lamp' ? weather === 'night' || weather === 'sunset' : item.type === 'fireplace')
    updateItem(home.id, item.id, { on: !cur })
    sfx('click')
    if (!cur && sound) { const h = play(sound, 0.5); window.setTimeout(() => h.stop(), 6000) }
  }

  const attach = (item: FurnitureItem) => openOverlay({ name: 'journal', compose: { objectId: item.id, homeId: home.id, type: item.type === 'radio' ? 'audio' : item.type === 'desk' ? 'diary' : 'object' } })
  const draw = (item: FurnitureItem, kind: 'bedsheet' | 'rug' | 'curtains' | 'poster' | 'artwork') => openOverlay({ name: 'draw', target: { kind, itemId: item.id, homeId: home.id } })

  const sleep = () => {
    setSleeping(true)
    sfx('zzz')
    window.setTimeout(() => {
      const next: Weather = weather === 'night' ? 'sunny' : 'night'
      setWeather(next)
      if (next === 'sunny' && getState().iceCream !== 'idle') setIceCream('idle')
      window.setTimeout(() => { setSleeping(false); toast(next === 'sunny' ? 'Good morning! The birds are up.' : 'Goodnight. The lamps are glowing.', next === 'sunny' ? '☀️' : '🌙') }, 900)
    }, 1600)
  }

  const actionsFor = (item: FurnitureItem): Action[] => {
    const def = furnitureDef(item.type)
    const a: Action[] = []
    switch (def.interact) {
      case 'bed':
        a.push({ em: '😴', label: weather === 'night' ? 'Sleep until morning' : 'Take a nap until night', run: sleep })
        a.push({ em: '🛌', label: 'Rest for a moment', run: () => { toast('You lie back and listen to the house breathe…', '☁️'); const h = play('night', 0.4); window.setTimeout(() => h.stop(), 5000) } })
        a.push({ em: '🎨', label: 'Change bedding', run: () => setSubmenu('bedding'), keep: true })
        a.push({ em: '✏️', label: 'Draw my own bedsheet', run: () => draw(item, 'bedsheet') })
        break
      case 'desk':
        a.push({ em: '📔', label: 'Write in my diary', run: () => openOverlay({ name: 'journal', compose: { type: 'diary', objectId: item.id, homeId: home.id } }) })
        a.push({ em: '🗂', label: 'View my memories', run: () => openOverlay({ name: 'journal' }) })
        break
      case 'radio':
        a.push({ em: '📻', label: 'Open the radio', run: () => openOverlay({ name: 'radio' }) })
        break
      case 'window':
      case 'balcony':
        a.push({ em: '👀', label: 'Look outside', run: () => openOverlay({ name: 'outside' }) })
        a.push({ em: '🌦', label: 'Change the weather', run: () => setSubmenu('weather'), keep: true })
        if (def.texture) a.push({ em: '🪟', label: 'Change curtains', run: () => setSubmenu('curtains'), keep: true })
        if (def.texture) a.push({ em: '✏️', label: 'Draw my own curtains', run: () => draw(item, 'curtains') })
        break
      case 'teddy':
        a.push({ em: '🔍', label: `Inspect ${item.label ?? 'teddy'}`, run: () => { const m = linked.get(item.id)?.[0]; if (m) openOverlay({ name: 'journal', memoryId: m.id }); else toast(`${item.label ?? 'Teddy'} looks at you with button eyes. Add a memory?`, '🧸') } })
        a.push({ em: '🏷', label: item.label ? 'Rename' : 'Give it a name', run: () => setSubmenu('name'), keep: true })
        a.push({ em: '🤗', label: 'Give a hug', run: () => { sfx('sparkle'); toast('Still smells like home.', '💛') } })
        break
      case 'photo':
        a.push({ em: '🖼', label: 'Open photograph', run: () => { const m = linked.get(item.id)?.[0]; if (m) openOverlay({ name: 'journal', memoryId: m.id }); else attach(item) } })
        break
      case 'bookshelf':
        a.push({ em: '📚', label: 'Browse books & keepsakes', run: () => setSubmenu('books'), keep: true })
        break
      case 'lamp':
        a.push({ em: '💡', label: 'Switch on / off', run: () => toggle(item) })
        break
      case 'plant':
        a.push({ em: '💧', label: 'Water the plant', run: () => { sfx('splash'); toast('Glug glug. It looks happier already.', '🌱') } })
        break
      case 'wardrobe':
        a.push({ em: '👕', label: 'Change outfit', run: () => openOverlay({ name: 'avatar' }) })
        a.push({ em: '✏️', label: 'Draw a new T-shirt', run: () => openOverlay({ name: 'draw', target: { kind: 'clothing' } }) })
        break
      case 'door':
        a.push({ em: '🌳', label: 'Go outside to the neighbourhood', run: () => { sfx('door'); go({ name: 'neighbourhood' }) } })
        a.push({ em: '🗺', label: 'Explore the world map', run: () => { sfx('door'); go({ name: 'map' }) } })
        break
      case 'tv':
        a.push({ em: '📺', label: 'Switch on / off', run: () => toggle(item, 'tv') })
        break
      case 'fireplace':
        a.push({ em: '🔥', label: 'Light / put out the fire', run: () => toggle(item, 'fire') })
        break
      case 'poster':
        a.push({ em: '✏️', label: 'Draw my own poster', run: () => draw(item, 'poster') })
        break
      case 'kitchen':
        a.push({ em: '🍳', label: 'Cook something cosy', run: () => { const h = play('kitchen', 0.6); window.setTimeout(() => h.stop(), 7000); toast('Something smells amazing…', '🍲') } })
        break
      case 'guestbook':
        a.push({ em: '📖', label: 'Read my guestbook', run: () => openOverlay({ name: 'guestbook', homeId: home.id }) })
        break
    }
    if (['rug', 'armchair', 'sofa', 'beanbag', 'cushion', 'diningtable'].includes(item.type)) a.push({ em: '✏️', label: 'Draw my own fabric', run: () => draw(item, item.type === 'rug' ? 'rug' : 'artwork') })
    a.push({ em: '✦', label: 'Attach a memory', run: () => attach(item) })
    return a
  }

  const extra = active && (
    <>
      {submenu === 'bedding' && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          {FABRIC_PRESETS.map((p) => <button key={p.id} onClick={() => { updateItem(home.id, active.id, { textureId: 'p:' + p.id }); sfx('pop') }} style={{ border: '2px solid #6B4F3A', borderRadius: 10, padding: 0, overflow: 'hidden' }} title={p.name}><PresetSwatch presetId={p.id} size={34} /></button>)}
        </div>
      )}
      {submenu === 'curtains' && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          {FABRIC_PRESETS.map((p) => <button key={p.id} onClick={() => { updateItem(home.id, active.id, { textureId: 'p:' + p.id }); sfx('pop') }} style={{ border: '2px solid #6B4F3A', borderRadius: 10, padding: 0, overflow: 'hidden' }} title={p.name}><PresetSwatch presetId={p.id} size={34} /></button>)}
        </div>
      )}
      {submenu === 'weather' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 10 }}>
          {WEATHERS.map((w) => <button key={w.id} className={`btn sm ${weather === w.id ? 'active' : ''}`} onClick={() => setWeather(w.id)}>{w.icon} {w.label}</button>)}
        </div>
      )}
      {submenu === 'name' && (
        <form style={{ display: 'flex', gap: 6, marginTop: 10 }} onSubmit={(e) => { e.preventDefault(); updateItem(home.id, active.id, { label: nameDraft.trim() || undefined }); setActive({ ...active, label: nameDraft.trim() || undefined }); setSubmenu(null); sfx('sparkle') }}>
          <input aria-label="Teddy name" className="field" autoFocus value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} placeholder="Mr. Buttons" maxLength={24} />
          <button className="btn sm primary">Save</button>
        </form>
      )}
      {submenu === 'books' && (
        <ul className="hand" style={{ fontSize: 19, margin: '10px 0 0', paddingLeft: 18, lineHeight: 1.15 }}>
          {BOOKS.map((b) => <li key={b}>{b}</li>)}
          {memories.filter((m) => m.homeId === home.id).slice(0, 3).map((m) => <li key={m.id}><button className="btn ghost sm" style={{ padding: 0, fontFamily: 'var(--hand)', fontSize: 19 }} onClick={() => openOverlay({ name: 'journal', memoryId: m.id })}><Ico e="✦" /> {m.title}</button></li>)}
        </ul>
      )}
    </>
  )

  const ch = chapterById(player.lifeChapter)
  return (
    <div className="screen">
      <TopBar title={home.name} subtitle={chapterLine(player.lifeChapter, home.regionId)} icon={ch.icon} right={<HomeHUDRight />} />
      <div className="stage-wrap" style={{ paddingTop: 76 }} onClick={close}>
        <Room
          home={liveHome}
          weather={weather}
          mode="play"
          avatar={player.avatar}
          chapter={player.lifeChapter}
          holding={iceCream === 'gone' && flavour ? flavour : undefined}
          memoryObjectIds={memoryIds}
          onInteract={open}
          paused={!!overlay || !!active}
        />
      </div>
      <ClockHUD />
      <ButtonHints hints={[{ k: '← →', label: 'Walk' }, { k: 'E', label: 'Interact' }]} />
      <div className="hand walk-hint" style={{ position: 'fixed', left: 18, bottom: 22, fontSize: 18, opacity: 0.85, maxWidth: 200, lineHeight: 1 }}>
        walk with ← → ↑ ↓ / WASD or click the floor · <b>E</b> to interact
      </div>
      <AnimatePresence>
        {active && <ObjectCard key={active.id} item={active} home={home} memories={linked.get(active.id) ?? []} actions={actionsFor(active)} onClose={close} extra={extra} />}
      </AnimatePresence>
      <AnimatePresence>
        {sleeping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} style={{ position: 'fixed', inset: 0, background: '#2F3A52', zIndex: 200, display: 'grid', placeItems: 'center', color: '#FFF6E3' }}>
            <div className="hand" style={{ fontSize: 60 }}>z z z …</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function triggerIceCream() {
  setIceCream('here')
  achieve('heard-truck')
  notify('♪ A familiar tune drifts in through the window… the ice cream truck is in the neighbourhood!', '🍦', 'go-outside')
  toast('♪ You hear the ice cream truck outside! Use the door or the bell to go out.', '🍦')
  const h = play('icecream', 0.25)
  window.setTimeout(() => h.stop(), 9000)
}

export { addMemory }
