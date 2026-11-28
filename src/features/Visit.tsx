import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { IsoRoom } from '../game/IsoRoom'
import { COMMUNITY_ISO, isoDef, sampleRoom } from '../data/iso'
import { go, openOverlay, toast, useGame, useUI } from '../state/store'
import { communityHomeById } from '../data/community'
import { regionById } from '../data/world'
import { markVisited, toggleReaction, achieve } from '../state/actions'
import { DEFAULT_AVATAR, AvatarArt } from '../art/AvatarArt'
import { TopBar } from '../components/ui'
import { MemoryMedia } from '../art/PhotoScene'
import type { IsoItem, Memory } from '../types'
import { setAmbience } from '../audio/players'
import { AMBIENT_FOR } from './HomeScreen'
import { sfx } from '../audio/engine'
import { Ico } from '../components/Icon'
import { DialogueBox } from '../components/Dialogue'

export function VisitScreen({ homeId }: { homeId: string }) {
  const h = communityHomeById(homeId)
  const player = useGame((s) => s.player)
  const myReacts = useGame((s) => s.reactions[homeId]) ?? []
  const extraGB = useGame((s) => s.guestbooks[homeId]) ?? []
  const overlay = useUI((u) => u.overlay)
  const [active, setActive] = useState<IsoItem | null>(null)
  const [greeting, setGreeting] = useState(true)
  const [showMems, setShowMems] = useState(false)

  useEffect(() => { if (h) { markVisited(h.id); achieve('first-visit') } }, [h])
  useEffect(() => { if (!h) return; setAmbience(AMBIENT_FOR[h.weather], 0.25); return () => { setAmbience(null) } }, [h])
  const items = useMemo(() => COMMUNITY_ISO[homeId] ?? sampleRoom(), [homeId])
  // each shared memory lives inside one of the owner's things
  const memMap = useMemo(() => {
    const m = new Map<string, Memory[]>()
    const hosts = items.filter((i) => isoDef(i.type).act)
    h?.publicMemories.forEach((mem, k) => { const host = hosts[k % Math.max(1, hosts.length)]; if (host) m.set(host.id, [...(m.get(host.id) ?? []), mem]) })
    return m
  }, [items, h])
  const memIds = useMemo(() => new Set(memMap.keys()), [memMap])
  if (!h) return null

  const linked = (id: string) => memMap.get(id) ?? []
  const actions = (item: IsoItem) => {
    const d = isoDef(item.type)
    const a: { em: string; label: string; run: () => void }[] = []
    if (d.act === 'radio') a.push({ em: '📻', label: `Listen to ${h.station.name}`, run: () => openOverlay({ name: 'radio', homeId: h.id }) })
    if (d.act === 'phone' || d.act === 'memories' || d.act === 'books') a.push({ em: '📖', label: 'Sign the guestbook', run: () => openOverlay({ name: 'guestbook', homeId: h.id }) })
    if (d.act === 'window') a.push({ em: '👀', label: 'Look outside', run: () => toast(`${regionById(h.regionId).name} looks lovely from here.`, regionById(h.regionId).emoji) })
    if (d.act === 'hug') a.push({ em: '🤗', label: `Say hi to the ${d.name.toLowerCase()}`, run: () => toast('It has clearly been loved a lot.', '🧸') })
    if (d.act === 'sleep') a.push({ em: '🛌', label: 'Admire the bedspread', run: () => toast('So cosy. You resist the urge to flop onto it.', '💤') })
    a.push({ em: '💛', label: 'Leave a compliment', run: () => openOverlay({ name: 'guestbook', homeId: h.id }) })
    return a
  }

  return (
    <div className="screen">
      <div className="iso-stage visit-stage" onClick={() => setActive(null)}>
        <IsoRoom items={items} mode="play" avatar={player?.avatar ?? DEFAULT_AVATAR} chapter={player?.lifeChapter} memoryIds={memIds} weather={h.weather}
          onInteract={(it) => { sfx('pop'); setActive(it) }} paused={!!overlay || !!active || greeting}
          guest={{ look: h.owner.look, name: h.owner.name, x: 66, y: 84 }} />
      </div>
      <AnimatePresence>
        {greeting && !overlay && !active && (
          <motion.div className="visit-greet paper-card" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <span className="name-tag-pill" style={{ background: h.owner.look.outfit }}>{h.owner.name}</span>
            <p>Welcome{player ? `, ${player.displayName}` : ''}! {(h.description ?? 'Come in, make yourself at home').split('.').slice(0, 2).join('.')}.</p>
            <div className="greet-choices">
              <button className="btn sm primary" onClick={() => setGreeting(false)}><Ico e="🏡" size={14} /> Show me around</button>
              <button className="btn sm" onClick={() => { setGreeting(false); openOverlay({ name: 'guestbook', homeId: h.id }) }}><Ico e="✏️" size={14} /> Sign your guestbook</button>
              <button className="btn sm" onClick={() => setGreeting(false)}>Just looking, thanks</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <aside className="visit-panel paper-card">
        <h2>{h.name}</h2>
        <div className="vp-sub"><Ico e="🗺" size={12} /> {regionById(h.regionId).name} · {h.owner.name}</div>
        <p className="vp-desc">{h.description}</p>
        <div className="vp-reacts">
          {Object.entries(h.reactions).map(([r, n]) => <button key={r} className={`chip-tab ${myReacts.includes(r) ? 'on' : ''}`} onClick={() => toggleReaction(h.id, r)} aria-label={`React ${r}`} aria-pressed={myReacts.includes(r)}>{r} {n + (myReacts.includes(r) ? 1 : 0)}</button>)}
        </div>
        <button className="vp-station" onClick={() => openOverlay({ name: 'radio', homeId: h.id })}><Ico e="📻" size={14} /> {h.station.name} · {h.station.freq.toFixed(1)}</button>
        <div className="label" style={{ marginTop: 12 }}>Guestbook</div>
        <div className="vp-guestbook scroll-y">
          {[...extraGB, ...h.guestbook].slice(0, 6).map((g) => <div key={g.id} className="gb-note"><div>“{g.message}” {g.sticker}</div><small>— {g.author}</small></div>)}
        </div>
        <button className="btn sm" style={{ width: '100%', marginTop: 8 }} onClick={() => openOverlay({ name: 'guestbook', homeId: h.id })}><Ico e="✏️" size={14} /> Sign the guestbook</button>
        <button className="btn sm" style={{ width: '100%', marginTop: 8 }} onClick={() => setShowMems(!showMems)}><Ico e="✦" size={14} /> Shared memories ({h.publicMemories.length})</button>
        {showMems && h.publicMemories.map((m) => <button key={m.id} className="link-btn" onClick={() => openOverlay({ name: 'journal', memoryId: m.id })}><Ico e="✦" size={12} /> {m.title}</button>)}
      </aside>
      <div className="visit-bottom">
        <button className="btn sm" onClick={() => go({ name: 'map' })}>← Back to the map</button>
        <button className="btn sm primary" onClick={() => { sfx('door'); go({ name: player ? 'home' : 'map' }) }}><Ico e="🏡" size={14} /> {player ? 'Go home' : 'Leave'}</button>
      </div>
      <AnimatePresence>
        {active && (
          <motion.aside key={active.id} className="paper-card iso-card" onClick={(e) => e.stopPropagation()} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}>
            <button className="card-x" onClick={() => setActive(null)} aria-label="Close"><Ico e="✕" size={16} /></button>
            <img className="iso-card-pic" src={isoDef(active.type).src} alt="" />
            <h3>{h.owner.name}'s {isoDef(active.type).name.toLowerCase()}</h3>
            <p className="hand">{isoDef(active.type).blurb}</p>
            <div className="action-list">
              {actions(active).map((a) => <button key={a.label} onClick={() => { a.run(); setActive(null) }}><span className="em"><Ico e={a.em} size={16} /></span>{a.label}</button>)}
            </div>
            {linked(active.id).length > 0 && (
              <div className="iso-card-mems">
                <div className="label">Shared memories</div>
                {linked(active.id).map((m) => <button key={m.id} className="link-btn" onClick={() => openOverlay({ name: 'journal', memoryId: m.id })}><Ico e="✦" size={14} /> {m.title}</button>)}
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
      {!player && <div className="card" style={{ position: 'fixed', right: 16, bottom: 20, padding: 10, display: 'flex', gap: 8, alignItems: 'center' }}><AvatarArt avatar={DEFAULT_AVATAR} size={28} /> Visiting as a guest · <button className="btn sm primary" onClick={() => go({ name: 'onboarding' })}>Create my home</button></div>}
    </div>
  )
}
