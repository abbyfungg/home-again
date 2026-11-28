import { AnimatePresence } from 'framer-motion'
import { lazy, Suspense, useState } from 'react'
import { useUI, useGame, closeOverlay, go } from '../state/store'
import { Journal } from '../features/Journal'
import { Modal, WEATHERS } from '../components/ui'
import { SkyScene } from '../art/SkyScene'
import { setWeather, updateAvatar, addGuestEntry, toggleReaction } from '../state/actions'
import { AvatarEditor } from '../features/Onboarding'
import { AvatarArt } from '../art/AvatarArt'
import { communityHomeById } from '../data/community'
import type { Avatar } from '../types'

const Radio = lazy(() => import('../features/Radio').then((m) => ({ default: m.Radio })))
const DrawingEditor = lazy(() => import('../features/DrawingEditor').then((m) => ({ default: m.DrawingEditor })))
import { sfx } from '../audio/engine'
import { Ico } from '../components/Icon'
import { ButtonHints } from '../components/Dialogue'

function Outside() {
  const weather = useGame((s) => s.weather)
  const player = useGame((s) => s.player)
  const homes = useGame((s) => s.homes)
  const region = player ? homes[player.currentHomeId]?.regionId ?? 'maple' : 'maple'
  return (
    <Modal label="Look outside" width={820}>
      <div style={{ padding: 16 }}>
        <h2 style={{ fontSize: '1.6rem' }}><Ico e="👀" /> Looking out the window</h2>
        <div style={{ borderRadius: 24, overflow: 'hidden', border: '6px solid #fff', marginTop: 10, boxShadow: '0 6px 0 #EBD7B5' }}>
          <svg viewBox="0 0 400 220" width="100%" style={{ display: 'block' }}><SkyScene weather={weather} regionId={region} w={400} h={220} /></svg>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
          {WEATHERS.map((w) => <button key={w.id} className={`btn sm ${w.id === weather ? 'active' : ''}`} onClick={() => { setWeather(w.id); sfx('pop') }}>{w.icon} {w.label}</button>)}
          <button className="btn sm primary" style={{ marginLeft: 'auto' }} onClick={() => go({ name: 'neighbourhood' })}><Ico e="🌳" /> Go outside</button>
        </div>
      </div>
    </Modal>
  )
}

function Wardrobe() {
  const player = useGame((s) => s.player)
  const designs = useGame((s) => s.designs)
  const [a, setA] = useState<Avatar | undefined>(player?.avatar)
  if (!player || !a) return null
  const shirt = a.outfitDesignId ? designs.find((d) => d.id === a.outfitDesignId) : undefined
  return (
    <Modal label="Wardrobe" width={720}>
      <div style={{ padding: 18, display: 'grid', gridTemplateColumns: '200px 1fr', gap: 18 }}>
        <div style={{ display: 'grid', placeItems: 'center', background: '#DDF3D5', borderRadius: 24 }}><AvatarArt avatar={a} chapter={player.lifeChapter} design={shirt} size={130} /></div>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: 10 }}><Ico e="👕" /> Wardrobe</h2>
          <AvatarEditor avatar={a} onChange={setA} />
          {designs.filter((d) => d.kind === 'clothing').length > 0 && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
              {designs.filter((d) => d.kind === 'clothing').map((d) => <button key={d.id} onClick={() => setA({ ...a, outfitDesignId: d.id })} style={{ width: 36, height: 36, borderRadius: 10, border: '3px solid #fff', background: `url(${d.dataUrl}) center/cover` }} title={d.name} />)}
            </div>
          )}
          <button className="btn primary" onClick={() => { updateAvatar(a); sfx('sparkle'); closeOverlay() }}>Looking good! Save</button>
        </div>
      </div>
    </Modal>
  )
}

export const STICKERS = ['💛', '🌸', '✨', '🏡', '🍵', '🌧', '⭐', '🍦']

export function Guestbook({ homeId }: { homeId: string }) {
  const player = useGame((s) => s.player)
  const homes = useGame((s) => s.homes)
  const mine = useGame((s) => s.guestbooks[homeId]) ?? []
  const myReacts = useGame((s) => s.reactions[homeId]) ?? []
  const community = communityHomeById(homeId)
  const home = community ?? homes[homeId]
  const [msg, setMsg] = useState('')
  const [sticker, setSticker] = useState('💛')
  const entries = [...mine, ...(community?.guestbook ?? [])]
  const isOwn = !community
  const reactions = community?.reactions ?? { '❤️': 0, '🏡': 0, '✨': 0 }
  return (
    <Modal label="Guestbook" width={680}>
      <div style={{ padding: 20, background: 'linear-gradient(#FFFBF0, #FFF3D9)', borderRadius: 28 }}>
        <div className="hand" style={{ fontSize: 22 }}>the guestbook of</div>
        <h2 style={{ fontSize: '1.7rem' }}>{home?.name}</h2>
        <div style={{ display: 'flex', gap: 6, margin: '10px 0', flexWrap: 'wrap' }}>
          {Object.entries(reactions).map(([r, n]) => (
            <button key={r} className="btn sm" disabled={isOwn} style={{ background: myReacts.includes(r) ? '#FFD35A' : undefined }} onClick={() => toggleReaction(homeId, r)} aria-pressed={myReacts.includes(r)}>{r} {n + (myReacts.includes(r) ? 1 : 0)}</button>
          ))}
        </div>
        {!isOwn && (
          <form onSubmit={(e) => { e.preventDefault(); if (msg.trim()) { addGuestEntry(homeId, msg.trim(), sticker); setMsg('') } }} style={{ background: '#fff', borderRadius: 20, padding: 12, boxShadow: '0 4px 0 #EBD7B5' }}>
            <textarea aria-label="Guestbook message" className="field hand" rows={2} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={`Leave a note for ${community?.ownerName}… as ${player?.displayName ?? 'a visitor'}`} style={{ fontSize: 22, border: 'none', background: 'transparent' }} maxLength={200} />
            <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
              {STICKERS.map((s) => <button type="button" key={s} className="btn sm" style={{ background: sticker === s ? '#FFD35A' : undefined, padding: '0.2rem 0.5rem' }} onClick={() => setSticker(s)}>{s}</button>)}
              <button className="btn primary sm" style={{ marginLeft: 'auto' }}>Sign guestbook</button>
            </div>
            <div style={{ display: 'flex', gap: 4, marginTop: 8, flexWrap: 'wrap' }}>
              {['Your home feels so cosy!', 'This reminded me of my grandma’s place 🥹', 'Love the colours!', 'Thank you for sharing this ✨'].map((c) => <button type="button" key={c} className="chip" style={{ cursor: 'pointer', border: 'none' }} onClick={() => setMsg(c)}>{c}</button>)}
            </div>
          </form>
        )}
        <div className="scroll-y" style={{ maxHeight: '38vh', marginTop: 12, display: 'grid', gap: 10, padding: 4 }}>
          {entries.length === 0 && <p className="hand" style={{ fontSize: 22 }}>No visitors yet — share your home publicly from your profile to receive notes.</p>}
          {entries.map((g, i) => (
            <div key={g.id} style={{ background: i % 2 ? '#FFF6E3' : '#fff', borderRadius: 18, padding: '10px 14px', transform: `rotate(${(i % 3) - 1}deg)`, boxShadow: '0 3px 0 #EBD7B5' }}>
              <div className="hand" style={{ fontSize: 22, lineHeight: 1.1 }}>{g.sticker} {g.message}</div>
              <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.7, marginTop: 4 }}>— {g.author}, {g.createdAt}</div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}

export function Overlays() {
  const overlay = useUI((u) => u.overlay)
  return (
    <Suspense fallback={null}>
    <AnimatePresence>
      {overlay?.name === 'journal' && <Journal key="journal" memoryId={overlay.memoryId} compose={overlay.compose} />}
      {overlay?.name === 'radio' && <Radio key="radio" homeId={overlay.homeId} />}
      {overlay?.name === 'draw' && <DrawingEditor key="draw" target={overlay.target} />}
      {overlay?.name === 'outside' && <Outside key="outside" />}
      {overlay?.name === 'avatar' && <Wardrobe key="avatar" />}
      {overlay?.name === 'guestbook' && <Guestbook key="gb" homeId={overlay.homeId} />}
    </AnimatePresence>
    {overlay && overlay.name !== 'draw' && <ButtonHints z={120} hints={[{ k: 'Esc', label: 'Close' }, { k: 'Tab', label: 'Move' }]} />}
    </Suspense>
  )
}
