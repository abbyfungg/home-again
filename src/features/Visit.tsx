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
      <TopBar title={h.name} subtitle={`${h.owner.name}'s home · ${regionById(h.regionId).emoji} ${regionById(h.regionId).name}`} icon="💌"
        left={<button className="btn sm" onClick={() => go({ name: 'map' })}>← Map</button>}
        right={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {Object.entries(h.reactions).map(([r, n]) => <button key={r} className="btn sm" style={{ background: myReacts.includes(r) ? '#FFD35A' : undefined }} onClick={() => toggleReaction(h.id, r)} aria-label={`React ${r}`} aria-pressed={myReacts.includes(r)}>{r} {n + (myReacts.includes(r) ? 1 : 0)}</button>)}
            <button className="btn sm butter" onClick={() => openOverlay({ name: 'guestbook', homeId: h.id })}><Ico e="📖" /> Guestbook ({h.guestbook.length + extraGB.length})</button>
            <button className="btn sm primary" onClick={() => { sfx('door'); go({ name: player ? 'home' : 'map' }) }}><Ico e="🏡" /> {player ? 'Return home' : 'Leave'}</button>
          </div>
        } />
      <div className="iso-stage visit-stage" onClick={() => setActive(null)}>
        <IsoRoom items={items} mode="play" avatar={player?.avatar ?? DEFAULT_AVATAR} chapter={player?.lifeChapter} memoryIds={memIds}
          onInteract={(it) => { sfx('pop'); setActive(it) }} paused={!!overlay || !!active || greeting}
          guest={{ look: h.owner.look, name: h.owner.name, x: 66, y: 84 }} />
      </div>
      <button className="btn" style={{ position: 'fixed', left: 16, bottom: 104, zIndex: 30 }} onClick={() => setShowMems(!showMems)}><Ico e="✦" /> Shared memories ({h.publicMemories.length})</button>
      <AnimatePresence>
        {showMems && (
          <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} style={{ position: 'fixed', left: 16, bottom: 160, width: 330, padding: 12, zIndex: 31 }}>
            <div className="label">Public memories from {h.owner.name}</div>
            {h.publicMemories.map((m) => (
              <button key={m.id} className="polaroid mem-card" style={{ display: 'flex', gap: 8, width: '100%', marginTop: 8, padding: 6, textAlign: 'left', alignItems: 'center' }} onClick={() => openOverlay({ name: 'journal', memoryId: m.id })}>
                <div style={{ width: 70, flex: 'none' }}><MemoryMedia url={m.assetUrl?.startsWith('track:') ? 'scene:sunset' : m.assetUrl} /></div>
                <div><b style={{ fontSize: 14 }}>{m.title}</b><div className="hand" style={{ fontSize: 16 }}>{m.createdAt} · 🌍 public</div></div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {greeting && !overlay && !active && (
          <DialogueBox key="greet" name={h.owner.name} color={h.owner.look.outfit} placement="top"
            text={`Hi${player ? ' ' + player.displayName : ''}! Welcome to my home. Look around. Things with a sparkle have stories.`}
            choices={[
              { label: 'Look around', onPick: () => setGreeting(false) },
              { label: 'Sign your guestbook', onPick: () => { setGreeting(false); openOverlay({ name: 'guestbook', homeId: h.id }) } },
              { label: `Play ${h.station.name}`, onPick: () => { setGreeting(false); openOverlay({ name: 'radio', homeId: h.id }) } },
            ]} />
        )}
      </AnimatePresence>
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
