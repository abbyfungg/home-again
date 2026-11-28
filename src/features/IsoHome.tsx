import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { IsoRoom } from '../game/IsoRoom'
import { go, openOverlay, toast, useGame, useUI, getState } from '../state/store'
import { isoDef, sampleRoom, windowFor, type IsoAction } from '../data/iso'
import type { IsoItem, Weather } from '../types'
import { setIceCream, setWeather, updateHome } from '../state/actions'
import { Notifications } from '../components/ui'
import { sfx } from '../audio/engine'
import { setAmbience } from '../audio/players'
import { Ico } from '../components/Icon'
import { AMBIENT_FOR, triggerIceCream } from './HomeScreen'
import { chapterById, regionById } from '../data/world'
import { Hammer, Settings, Shirt } from 'lucide-react'

type Act = { icon: string; label: string; run: () => void }

/** Resize an uploaded picture so it fits comfortably in localStorage. */
export function readImage(file: File, max = 520): Promise<string> {
  return new Promise((res, rej) => {
    const fr = new FileReader()
    fr.onload = () => {
      const img = new Image()
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height))
        const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
        res(c.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = rej; img.src = fr.result as string
    }
    fr.onerror = rej; fr.readAsDataURL(file)
  })
}

export function IsoHome() {
  const player = useGame((s) => s.player)
  const homes = useGame((s) => s.homes)
  const weather = useGame((s) => s.weather)
  const memories = useGame((s) => s.memories)
  const iceCream = useGame((s) => s.iceCream)
  const overlay = useUI((u) => u.overlay)
  const home = player ? homes[player.currentHomeId] : undefined
  const [active, setActive] = useState<IsoItem | null>(null)
  const [sleeping, setSleeping] = useState(false)
  const [moved, setMoved] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const posterFor = useRef<string | null>(null)

  useEffect(() => {
    if (!home) return
    if (!home.iso) { updateHome(home.id, { iso: sampleRoom() }); return }
    // rooms saved before the door / wardrobe / radio existed get them added once
    if (!home.iso.some((i) => i.type === 'door')) {
      const extra = sampleRoom().filter((i) => ['door', 'wardrobe', 'radio', 'rug'].includes(i.type) && !home.iso!.some((j) => j.type === i.type))
      updateHome(home.id, { iso: [...home.iso, ...extra] })
    }
  }, [home])
  useEffect(() => { setAmbience(AMBIENT_FOR[weather], 0.25); return () => setAmbience(null) }, [weather])
  useEffect(() => {
    if (iceCream !== 'idle') return
    const t = window.setTimeout(() => triggerIceCream(), 45000)
    const key = (e: KeyboardEvent) => { if (e.key.toLowerCase() === 'i' && !(e.target as HTMLElement)?.closest?.('input,textarea')) triggerIceCream() }
    window.addEventListener('keydown', key)
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', key) }
  }, [iceCream])
  useEffect(() => {
    const k = () => setMoved(true)
    window.addEventListener('keydown', k, { once: true }); window.addEventListener('pointerdown', k, { once: true })
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('pointerdown', k) }
  }, [])

  const memoryIds = useMemo(() => new Set(memories.filter((m) => m.homeId === home?.id && m.objectId).map((m) => m.objectId!)), [memories, home?.id])
  if (!player || !home || !home.iso) return <div className="iso-stage" />
  const items = home.iso
  const patch = (id: string, p: Partial<IsoItem>) => updateHome(home.id, { iso: items.map((i) => (i.id === id ? { ...i, ...p } : i)) })

  const sleep = () => {
    setActive(null); setSleeping(true); sfx('zzz')
    window.setTimeout(() => {
      const next: Weather = weather === 'night' ? 'sunny' : 'night'
      setWeather(next)
      if (next === 'sunny' && getState().iceCream !== 'idle') setIceCream('idle')
      window.setTimeout(() => { setSleeping(false); toast(next === 'sunny' ? 'Good morning! Sun on the floorboards.' : 'Goodnight. The moon is in the window.', next === 'sunny' ? '☀️' : '🌙') }, 900)
    }, 1600)
  }

  const actionsFor = (it: IsoItem): Act[] => {
    const def = isoDef(it.type)
    const attach = (type: 'object' | 'diary' | 'photo' | 'audio' = 'object') => openOverlay({ name: 'journal', compose: { objectId: it.id, homeId: home.id, type } })
    const map: Record<IsoAction, Act[]> = {
      sleep: [{ icon: '😴', label: weather === 'night' ? 'Sleep until morning' : 'Have a nap until night', run: sleep }],
      door: [{ icon: '🌳', label: 'Go outside to the street', run: () => go({ name: 'neighbourhood' }) }, { icon: '🗺', label: 'Visit a friend (world map)', run: () => go({ name: 'map' }) }],
      window: [{ icon: '🌦', label: 'Change the weather', run: () => openOverlay({ name: 'outside' }) }],
      books: [{ icon: '📖', label: 'Read my memory book', run: () => openOverlay({ name: 'journal' }) }],
      water: [{ icon: '💧', label: 'Water the plant', run: () => { sfx('splash'); toast('Glug glug. A new leaf is uncurling.', '🌱') } }],
      diary: [{ icon: '📔', label: 'Write in my diary', run: () => attach('diary') }, { icon: '🗺', label: 'Visit friends online', run: () => go({ name: 'map' }) }],
      sit: [{ icon: '🪑', label: 'Spin in the chair', run: () => { sfx('pop'); toast('Wheee… exactly three spins.', '🌀') } }],
      radio: [{ icon: '📻', label: 'Put on some music', run: () => openOverlay({ name: 'radio' }) }],
      photo: [{ icon: '📷', label: 'Save a photo memory', run: () => attach('photo') }],
      hug: [{ icon: '🤗', label: `Hug ${it.label ?? def.name.toLowerCase()}`, run: () => { sfx('sparkle'); toast('Still smells like home.', '💛') } }],
      poster: [{ icon: '🖼', label: it.imageUrl ? 'Change the picture' : 'Put up a picture', run: () => { posterFor.current = it.id; fileRef.current?.click() } }],
      phone: [{ icon: '💬', label: 'Check messages', run: () => openOverlay({ name: 'guestbook', homeId: home.id }) }, { icon: '🗺', label: 'Visit a friend', run: () => go({ name: 'map' }) }],
      memories: [{ icon: '📒', label: 'Look at my memories', run: () => openOverlay({ name: 'journal' }) }],
      wardrobe: [{ icon: '👕', label: 'Change clothes', run: () => openOverlay({ name: 'avatar' }) }],
      play: [{ icon: '🎈', label: 'Play for a bit', run: () => { sfx('pop'); toast('Ten more minutes. Okay, twenty.', '🎮') } }],
      snack: [{ icon: '🍳', label: 'Have a snack', run: () => { sfx('pop'); toast('Crunchy. Exactly like you remember.', '🍪') } }],
    }
    return [...(def.act ? map[def.act] : []), { icon: '✦', label: 'Keep a memory here', run: () => attach() }]
  }

  const linked = active ? memories.filter((m) => m.objectId === active.id) : []
  const ch = chapterById(player.lifeChapter)
  const clock = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase()
  return (
    <div className="iso-stage" onClick={() => setActive(null)}>
      <IsoRoom items={items} mode="play" avatar={player.avatar} chapter={player.lifeChapter} memoryIds={memoryIds} weather={weather}
        paused={!!overlay || !!active || sleeping} night={weather === 'night'}
        onInteract={(it) => { sfx('pop'); setActive(it) }} />
      {weather === 'night' && <div className="night-page" />}

      <div className="iso-label">
        <h1>{home.name}</h1>
        <div className="sub">{regionById(home.regionId).name} · {ch.name} · {clock}</div>
      </div>
      <div className="iso-hud-right">
        <button className="btn sm" onClick={() => openOverlay({ name: 'avatar' })}><Shirt size={16} /> Wardrobe</button>
        <button className="btn sm primary" onClick={() => go({ name: 'build' })}><Hammer size={16} /> Build mode</button>
        <Notifications />
        <button className="btn icon sm" aria-label="Profile and settings" onClick={() => go({ name: 'profile' })}><Settings size={18} /></button>
      </div>
      <div className="key-hints" aria-hidden>
        <div><b>WASD / arrows</b> · walk</div>
        <div><b>E</b> · use what glows</div>
        <div><b>I</b> · ice cream truck</div>
      </div>
      {iceCream === 'here' && <button className="status-note" onClick={() => go({ name: 'neighbourhood' })}><Ico e="🍦" size={16} /> You can hear the ice cream truck down the street…</button>}

      <AnimatePresence>
        {active && (
          <motion.div key="scrim" className="card-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActive(null)}>
            <motion.aside className="paper-card object-card" role="dialog" aria-label={isoDef(active.type).name} onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={{ type: 'spring', damping: 26, stiffness: 320 }}>
              <button className="card-x" onClick={() => setActive(null)} aria-label="Close"><Ico e="✕" size={14} /></button>
              <div className="object-pic"><img src={active.paint ?? (active.type === 'window' ? windowFor(weather) : isoDef(active.type).src)} alt="" /></div>
              <div className="object-title"><h3>{active.label ?? isoDef(active.type).name}</h3>{linked.length > 0 && <span className="chip">✦ {linked.length} {linked.length === 1 ? 'memory' : 'memories'}</span>}</div>
              <p className="object-blurb">{isoDef(active.type).blurb}</p>
              {linked[0] && <button className="memory-quote" onClick={() => openOverlay({ name: 'journal', memoryId: linked[0].id })}>“{linked[0].title}. {linked[0].description.slice(0, 60)}{linked[0].description.length > 60 ? '…' : ''}”</button>}
              <div className="object-actions">
                {actionsFor(active).map((a) => (
                  <button key={a.label} className={`btn ${a.icon === '✦' ? 'primary' : ''}`} onClick={() => { a.run(); if (!a.label.startsWith('Put up') && !a.label.startsWith('Change the picture')) setActive(null) }}>
                    <Ico e={a.icon} size={16} /> {a.label}
                  </button>
                ))}
                {linked.length > 0 && <button className="btn" onClick={() => openOverlay({ name: 'journal', memoryId: linked[0].id })}><Ico e="📖" size={16} /> Read its memories</button>}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0]; e.target.value = ''
        if (!f || !posterFor.current) return
        try { const url = await readImage(f); patch(posterFor.current, { imageUrl: url }); sfx('sparkle'); toast('Pinned it up!', '📌'); setActive(null) } catch { toast('That picture could not be opened.', '⚠️') }
      }} />

      <AnimatePresence>{sleeping && <motion.div className="sleep-fade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><span className="hand">z z z…</span></motion.div>}</AnimatePresence>
    </div>
  )
}
