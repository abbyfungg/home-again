import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { go, useGame, toast, resetGame, setState, getState } from '../state/store'
import { CHAPTERS, TEMPLATES, chapterById, regionById } from '../data/world'
import { setChapter, sealCapsule, moveToNewHome, switchHome, restoreCapsule } from '../state/actions'
import { AvatarArt } from '../art/AvatarArt'
import { IsoRoom } from '../game/IsoRoom'
import { sampleRoom } from '../data/iso'
import { TopBar, HomeHUDRight, Modal } from '../components/ui'
import { communityHomeById } from '../data/community'
import type { LifeChapter } from '../types'
import { sfx } from '../audio/engine'
import { triggerIceCream } from './HomeScreen'
import { AnimatePresence } from 'framer-motion'
import { Ico } from '../components/Icon'

function MiniHome({ home, weather = 'sunny' as const }: { home: import('../types').Home; weather?: 'sunny' | 'sunset' | 'night' }) {
  return <div className="mini-iso" style={{ pointerEvents: 'none' }}><IsoRoom items={home.iso ?? sampleRoom()} mode="view" weather={weather} /></div>
}

export function LifeScreen() {
  const player = useGame((s) => s.player)
  const capsules = useGame((s) => s.capsules)
  const homes = useGame((s) => s.homes)
  const [sealing, setSealing] = useState(false)
  const [moving, setMoving] = useState<LifeChapter | null>(null)
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [tpl, setTpl] = useState('apartment')
  const [newName, setNewName] = useState('')
  if (!player) return null
  const current = homes[player.currentHomeId]
  const idx = CHAPTERS.findIndex((c) => c.id === player.lifeChapter)

  return (
    <div className="screen">
      <TopBar title="My life chapters" subtitle="Grow up without losing home" icon="⏳" right={<HomeHUDRight />} />
      <div className="scroll-y" style={{ flex: 1, padding: '90px 24px 110px' }}>
        {/* timeline */}
        <div style={{ position: 'relative', maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ position: 'absolute', top: 92, left: '6%', right: '6%', height: 10, borderRadius: 10, background: 'linear-gradient(90deg, #FFD35A, #D9A8F0, #8FD18A, #F5875F)', boxShadow: '0 4px 0 #EBD7B5' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, position: 'relative' }}>
            {CHAPTERS.map((c, i) => {
              const on = c.id === player.lifeChapter
              return (
                <motion.div key={c.id} className="card" whileHover={{ y: -4 }} style={{ padding: 14, textAlign: 'center', background: on ? '#FFF1C2' : undefined, outline: on ? '4px solid var(--primary)' : undefined }}>
                  <div style={{ height: 130, display: 'grid', placeItems: 'end center', background: c.color + '66', borderRadius: 22 }}>
                    <AvatarArt avatar={player.avatar} chapter={c.id} size={c.id === 'childhood' ? 62 : 74} />
                  </div>
                  <h3 style={{ marginTop: 8 }}>{c.icon} {c.name}</h3>
                  <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.6 }}>{c.ages}</div>
                  <p style={{ fontSize: 13, margin: '6px 0' }}>{c.blurb}</p>
                  <div style={{ fontSize: 11, opacity: 0.75 }}>Unlocks: {c.unlocks.join(', ')}</div>
                  {on ? <span className="sticker" style={{ marginTop: 8 }}>You are here</span> : (
                    <div style={{ display: 'flex', gap: 4, justifyContent: 'center', marginTop: 8, flexWrap: 'wrap' }}>
                      <button className="btn sm" onClick={() => { setChapter(c.id); sfx('chime'); toast(`Now in ${c.name}. Your avatar grew ${i > idx ? 'up' : 'younger'}!`, c.icon) }}>Switch</button>
                      {i > idx && <button className="btn sm primary" onClick={() => { setMoving(c.id); setTpl(c.id === 'teenage' ? 'childhood-bedroom' : c.id === 'young-adult' ? 'dorm' : 'family-home') }}>Move to a new home</button>}
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* current + capsules */}
        <div style={{ maxWidth: 1100, margin: '28px auto 0', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: 20 }}>
          <div className="card" style={{ padding: 16 }}>
            <div className="label">Living in now</div>
            <h3>{current?.name}</h3>
            {current && <div style={{ marginTop: 8 }}><MiniHome home={current} /></div>}
            <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
              <button className="btn sm primary" onClick={() => setSealing(true)}><Ico e="📦" /> Seal a time capsule</button>
              <button className="btn sm" onClick={() => go({ name: 'home' })}>Go home</button>
            </div>
            {player.homeIds.length > 1 && (
              <>
                <div className="label" style={{ marginTop: 14 }}>All my homes</div>
                {player.homeIds.map((id) => homes[id] && (
                  <div key={id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderTop: '2px dashed #F2E1C4' }}>
                    <span style={{ fontWeight: 700 }}>{chapterById(homes[id].lifeChapter).icon} {homes[id].name}</span>
                    {id === player.currentHomeId ? <span className="chip">current</span> : <button className="btn sm" onClick={() => { switchHome(id); go({ name: 'home' }) }}>Live here</button>}
                  </div>
                ))}
              </>
            )}
          </div>
          <div className="card" style={{ padding: 16, background: 'linear-gradient(#FFFBF0, #FFF1D6)' }}>
            <div className="hand" style={{ fontSize: 22 }}>growing up never means losing a home</div>
            <h2 style={{ fontSize: '1.6rem' }}><Ico e="📦" /> Time Capsules</h2>
            {capsules.length === 0 && <p>No capsules yet. Seal one to keep this home exactly as it is today.</p>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 14, marginTop: 10 }}>
              {capsules.map((c, i) => (
                <motion.div key={c.id} className="polaroid" style={{ transform: `rotate(${(i % 3) - 1}deg)`, paddingBottom: 10 }} whileHover={{ rotate: 0, scale: 1.02 }}>
                  <span className="tape" style={{ background: chapterById(c.chapter).color }} />
                  <MiniHome home={c.home} weather="sunset" />
                  <div style={{ padding: '6px 2px 0' }}>
                    <div style={{ fontWeight: 800 }}>{chapterById(c.chapter).icon} {c.title}</div>
                    <div className="hand" style={{ fontSize: 17, lineHeight: 1.1 }}>{c.note}</div>
                    <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>sealed {c.sealedAt}</div>
                    <button className="btn sm primary" style={{ marginTop: 6, width: '100%' }} onClick={() => { sfx('door'); go({ name: 'capsule', capsuleId: c.id }) }}><Ico e="🚪" /> Revisit</button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {sealing && (
          <Modal onClose={() => setSealing(false)} label="Seal a time capsule" width={520}>
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2><Ico e="📦" /> Seal a time capsule</h2>
              <p style={{ margin: 0 }}>Saves a snapshot of <b>{current?.name}</b> exactly as it is now. You can revisit it any time.</p>
              <input aria-label="Capsule title" className="field" placeholder={`${current?.name}, ${new Date().getFullYear()}`} value={title} onChange={(e) => setTitle(e.target.value)} />
              <textarea aria-label="Note to future you" className="field hand" rows={3} style={{ fontSize: 21 }} placeholder="A note to future you…" value={note} onChange={(e) => setNote(e.target.value)} />
              <button className="btn primary" onClick={() => { sealCapsule(title.trim() || `${current?.name}, ${new Date().getFullYear()}`, note.trim()); setSealing(false); setTitle(''); setNote(''); toast('Time capsule sealed ✦', '📦') }}>Seal it</button>
            </div>
          </Modal>
        )}
        {moving && (
          <Modal onClose={() => setMoving(null)} label="Move to a new home" width={720}>
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2><Ico e="🚚" /> A new chapter: {chapterById(moving).name}</h2>
              <p style={{ margin: 0 }}>Your current home will be sealed in a Time Capsule — nothing is lost.</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {TEMPLATES.filter((t) => t.id !== 'empty').map((t) => <button key={t.id} className={`btn sm ${tpl === t.id ? 'active' : ''}`} onClick={() => setTpl(t.id)}>{t.icon} {t.name}</button>)}
              </div>
              <input aria-label="New home name" className="field" placeholder="Name your new home" value={newName} onChange={(e) => setNewName(e.target.value)} />
              <button className="btn primary" onClick={() => { moveToNewHome(tpl, newName.trim() || TEMPLATES.find((t) => t.id === tpl)!.name, moving); setMoving(null); toast('New keys, new view. Welcome home!', '🔑'); go({ name: 'home' }) }}>Pack the boxes & move</button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  )
}

export function CapsuleScreen({ capsuleId }: { capsuleId: string }) {
  const cap = useGame((s) => s.capsules.find((c) => c.id === capsuleId))
  const memories = useGame((s) => s.memories)
  const ids = useMemo(() => new Set(memories.filter((m) => m.homeId === cap?.home.id && m.objectId).map((m) => m.objectId!)), [memories, cap])
  if (!cap) return null
  return (
    <div className="screen">
      <TopBar title={cap.title} subtitle={`Time Capsule · ${chapterById(cap.chapter).name} · sealed ${cap.sealedAt}`} icon="📦" left={<button className="btn sm" onClick={() => go({ name: 'chapters' })}>← Back</button>}
        right={<button className="btn sm butter" onClick={() => { restoreCapsule(cap.id) }}>Restore as a saved home</button>} />
      <div className="stage-wrap" style={{ paddingTop: 76, position: 'relative' }}>
        <div style={{ position: 'relative', filter: 'sepia(0.18) saturate(1.05)' }}>
          <IsoRoom items={cap.home.iso ?? sampleRoom()} weather="sunset" mode="play" avatar={cap.avatar} chapter={cap.chapter} memoryIds={ids} onInteract={() => toast('A memory from back then… everything is exactly where you left it.', '✨')} />
        </div>
      </div>
      <div className="hand" style={{ position: 'fixed', left: 18, bottom: 22, fontSize: 22, maxWidth: 260 }}>“{cap.note}”</div>
    </div>
  )
}

export function ProfileScreen() {
  const player = useGame((s) => s.player)
  const homes = useGame((s) => s.homes)
  const memories = useGame((s) => s.memories)
  const visited = useGame((s) => s.visited)
  const settings = useGame((s) => s.settings)
  const designs = useGame((s) => s.designs)
  const capsules = useGame((s) => s.capsules)
  if (!player) return null
  const home = homes[player.currentHomeId]
  const set = (patch: Partial<typeof settings>) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }))
  const toggle = (k: 'ambient' | 'sfx' | 'reducedMotion' | 'captions', label: string) => (
    <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', fontWeight: 700 }}>{label}
      <input type="checkbox" checked={settings[k]} onChange={(e) => set({ [k]: e.target.checked })} style={{ width: 20, height: 20, accentColor: 'var(--primary)' }} />
    </label>
  )
  return (
    <div className="screen">
      <TopBar title={player.displayName} subtitle="Profile & settings" icon="🪪" right={<HomeHUDRight />} />
      <div className="scroll-y" style={{ flex: 1, padding: '90px 24px 110px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20 }}>
          <div className="card" style={{ padding: 18, textAlign: 'center', background: 'linear-gradient(#DDF3D5, #FFFBF0)' }}>
            <div style={{ display: 'grid', placeItems: 'center', height: 200 }}><AvatarArt avatar={player.avatar} chapter={player.lifeChapter} size={110} /></div>
            <h2>{player.displayName}</h2>
            <div className="chip" style={{ marginTop: 6 }}>{chapterById(player.lifeChapter).icon} {chapterById(player.lifeChapter).name}</div>
            <div style={{ fontSize: 13, marginTop: 8 }}><Ico e="🏡" /> {home?.name} · {regionById(player.regionId).name}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 14 }}>
              {[['📒', memories.length, 'memories'], ['🏠', player.homeIds.length + capsules.length, 'homes kept'], ['🎨', designs.length, 'designs']].map(([e, n, l]) => (
                <div key={l as string} style={{ background: '#fff', borderRadius: 16, padding: 6, boxShadow: '0 3px 0 #EBD7B5' }}><div style={{ fontSize: 20 }}>{e}</div><b style={{ fontSize: 20 }}>{n}</b><div style={{ fontSize: 11 }}>{l}</div></div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 12, flexWrap: 'wrap' }}>
              <button className="btn sm" onClick={() => go({ name: 'home' })}><Ico e="👕" /> Change outfit at the wardrobe</button>
            </div>
          </div>
          <div style={{ display: 'grid', gap: 18 }}>
            <div className="card" style={{ padding: 16 }}>
              <h3><Ico e="✈️" /> Homes I've visited</h3>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
                {visited.length === 0 && <p className="hand" style={{ fontSize: 22, margin: 0 }}>No stamps yet — open the map and go visiting!</p>}
                {visited.map((id, i) => { const h = communityHomeById(id); if (!h) return null; return (
                  <button key={id} onClick={() => go({ name: 'visit', homeId: id })} style={{ width: 120, height: 120, borderRadius: '50%', border: `4px dashed ${regionById(h.regionId).color}`, background: '#fff', transform: `rotate(${(i % 3) * 6 - 6}deg)`, display: 'grid', placeItems: 'center', padding: 8, fontFamily: 'var(--display)' }}>
                    <span style={{ fontSize: 26 }}>{regionById(h.regionId).emoji}</span><span style={{ fontSize: 12, fontWeight: 600 }}>{h.name}</span><span style={{ fontSize: 10, opacity: 0.6 }}>visited ✓</span>
                  </button>
                ) })}
              </div>
            </div>
            <div className="card" style={{ padding: 16 }}>
              <h3><Ico e="🏡" /> Sharing</h3>
              <p style={{ fontSize: 14, margin: '4px 0 8px' }}>Your home and memories are private unless you choose otherwise. We never show real addresses — only fictional regions.</p>
              {home && (['private', 'friends', 'public'] as const).map((v) => <button key={v} className={`btn sm ${home.visibility === v ? 'active' : ''}`} style={{ marginRight: 6 }} onClick={() => { setState((s) => ({ ...s, homes: { ...s.homes, [home.id]: { ...home, visibility: v } } })); toast(`Home is now ${v}`, v === 'public' ? '🌍' : v === 'friends' ? '👥' : '🔒') }}><Ico e={v === 'private' ? '🔒' : v === 'friends' ? '👥' : '🌍'} size={16} /> {v}</button>)}
            </div>
            <div className="card" style={{ padding: 16 }}>
              <h3><Ico e="⚙️" /> Settings</h3>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', fontWeight: 700 }}>Volume
                <input type="range" min={0} max={1} step={0.05} value={settings.volume} onChange={(e) => set({ volume: +e.target.value })} aria-label="Volume" />
              </label>
              {toggle('ambient', 'Ambient sounds (rain, birds, crickets)')}
              {toggle('sfx', 'Little interaction sounds')}
              {toggle('captions', 'Show captions for spoken radio')}
              {toggle('reducedMotion', 'Reduce motion')}
              <div className="label" style={{ marginTop: 10 }}>Demo controls</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                <button className="btn sm butter" onClick={() => { setState((s) => ({ ...s, iceCream: 'idle' })); window.setTimeout(triggerIceCream, 50) }}><Ico e="🍦" /> Send the ice cream truck now</button>
                <button className="btn sm rose" onClick={() => { if (confirm('Erase everything and start over?')) { resetGame(); go({ name: 'welcome' }) } }}>Start over</button>
              </div>
              <p style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>Everything is saved in this browser. Tip: press <b>I</b> at home to summon the ice cream truck.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const _g = getState
