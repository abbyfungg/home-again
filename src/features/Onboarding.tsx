import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { TEMPLATES, REGIONS, CHAPTERS } from '../data/world'
import { Room } from '../game/Room'
import { AvatarArt, SKINS, HAIRS, OUTFITS, EYES, DEFAULT_AVATAR, HAIR_CUTS, OUTFIT_STYLES, resolveAvatar } from '../art/AvatarArt'
import type { Avatar, Home, LifeChapter } from '../types'
import { createPlayer } from '../state/actions'
import { go, useGame } from '../state/store'
import { sfx } from '../audio/engine'
import { Ico } from '../components/Icon'
import { IsoRoom } from '../game/IsoRoom'
import { sampleRoom } from '../data/iso'
import { checkName, LIMITS } from '../data/names'

const SAMPLE = sampleRoom()

const STEPS = ['Your home', 'Name & place', 'You', 'Life chapter']

export function TemplatePreview({ templateId, weather = 'sunny' }: { templateId: string; weather?: 'sunny' | 'sunset' | 'night' }) {
  const t = TEMPLATES.find((x) => x.id === templateId)!
  const home = useMemo<Home>(() => ({ id: 'preview-' + t.id, name: t.name, ownerId: '', ownerName: '', templateId: t.id, regionId: 'maple', lifeChapter: t.chapter, furniture: t.build(), wallpaper: t.wallpaper, floor: t.floor, visibility: 'private', createdAt: '' }), [t])
  return <div style={{ pointerEvents: 'none' }}><Room home={home} weather={weather} mode="view" className="mini" /></div>
}

export function AvatarEditor({ avatar, onChange }: { avatar: Avatar; onChange: (a: Avatar) => void }) {
  const r = resolveAvatar(avatar)
  const set = (p: Partial<Avatar>) => onChange({ ...avatar, body: r.body, cut: r.cut, style: r.style, eyes: r.eyes, top: r.top, bottom: r.bottom, ...p })
  const row = (label: string, children: React.ReactNode) => (
    <div style={{ marginBottom: 12 }}>
      <div className="label" style={{ marginBottom: 6 }}>{label}</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{children}</div>
    </div>
  )
  const sw = (list: string[], cur: string, key: keyof Avatar, label: string) => list.map((c) => (
    <button key={c} className={`swatch ${cur === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ [key]: c, ...(key === 'top' ? { outfit: c, outfitDesignId: undefined } : {}) } as Partial<Avatar>)} aria-label={`${label} ${c}`} />
  ))
  return (
    <div>
      {row('Body', (['f', 'm'] as const).map((b) => <button key={b} className={`btn sm ${r.body === b ? 'active' : ''}`} onClick={() => set({ body: b, hairStyle: b === 'm' ? 'short' : 'bob' })}>{b === 'f' ? 'Body A' : 'Body B'}</button>))}
      {row('Hair', HAIR_CUTS.map((h) => <button key={h.id} className={`btn sm ${r.cut === h.id ? 'active' : ''}`} onClick={() => set({ cut: h.id })}>{h.name}</button>))}
      {row('Hair colour', sw(HAIRS, r.hair, 'hair', 'Hair'))}
      {row('Skin', sw(SKINS, r.skin, 'skin', 'Skin'))}
      {row('Eyes', sw(EYES, r.eyes, 'eyes', 'Eyes'))}
      {row('Outfit', OUTFIT_STYLES.map((o) => <button key={o.id} className={`btn sm ${r.style === o.id ? 'active' : ''}`} onClick={() => set({ style: o.id })}>{o.name}</button>))}
      {row('Top', sw(OUTFITS, r.top, 'top', 'Top'))}
      {row('Bottoms', sw(['#7C8DB5', '#5B6E9A', '#D8C3A5', '#3E3A44', '#F7B7C3', '#A8D8B9', '#FFFFFF'], r.bottom, 'bottom', 'Bottoms'))}
      {row('Little extra', (['none', 'glasses'] as const).map((a) => <button key={a} className={`btn sm ${avatar.accessory === a ? 'active' : ''}`} onClick={() => set({ accessory: a })}>{a}</button>))}
    </div>
  )
}

export function Onboarding() {
  const existing = useGame((s) => s.player)
  const [step, setStep] = useState(0)
  const [templateId, setTemplate] = useState('childhood-bedroom')
  const [homeName, setHomeName] = useState('')
  const [regionId, setRegion] = useState(existing?.regionId ?? 'harbour')
  const [avatar, setAvatar] = useState<Avatar>(existing?.avatar ?? DEFAULT_AVATAR)
  const [name, setName] = useState(existing?.displayName ?? '')
  const tpl = TEMPLATES.find((t) => t.id === templateId)!
  const [chapter, setChapter] = useState<LifeChapter>(tpl.chapter)
  const [entering, setEntering] = useState(false)

  const [warn, setWarn] = useState<string | null>(null)
  const problem = step === 1 ? checkName(homeName, 'home') : step === 2 ? checkName(name, 'player') : null
  const next = () => {
    if (problem) { setWarn(problem); sfx('pop'); return }
    setWarn(null); sfx('page'); setStep((s) => Math.min(3, s + 1))
  }
  const back = () => { sfx('page'); setStep((s) => Math.max(0, s - 1)) }
  const enter = () => {
    const bad = checkName(homeName, 'home') ? 1 : checkName(name, 'player') ? 2 : 0
    if (bad) { setStep(bad); setWarn(checkName(bad === 1 ? homeName : name, bad === 1 ? 'home' : 'player')); return }
    setEntering(true)
    sfx('door')
    window.setTimeout(() => {
      createPlayer({ displayName: name.trim(), avatar, templateId, homeName: homeName.trim(), regionId, chapter })
      go({ name: 'home' })
    }, 1400)
  }

  return (
    <div className="screen" style={{ alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div className="card" style={{ width: 'min(1040px, 96vw)', height: 'min(720px, 94vh)', display: 'flex', flexDirection: 'column', padding: '1.2rem 1.5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div className="hand" style={{ fontSize: 22 }}>let's build your home</div>
            <h2 style={{ fontSize: '1.9rem' }}>{['Which home do you remember?', 'What do you call it?', 'Who lives here?', 'Which chapter of life?'][step]}</h2>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {STEPS.map((s, i) => (
              <span key={s} className="chip" style={{ background: i === step ? '#FFD35A' : i < step ? '#8FD18A' : undefined, opacity: i > step ? 0.6 : 1 }}>{i + 1}. {s}</span>
            ))}
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0, marginTop: 14, position: 'relative' }}>
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }} style={{ height: '100%' }} className="scroll-y">
              {step === 0 && (
                <div className="onb-room">
                  <div className="onb-room-art"><IsoRoom items={SAMPLE} mode="view" /></div>
                  <div>
                    <h3 style={{ fontSize: '1.4rem' }}>A bedroom you remember</h3>
                    <p className="hand" style={{ fontSize: 22, lineHeight: 1.15 }}>The lilac sheets, the cat pillow, the moon in the window, homework at the corner desk.</p>
                    <p style={{ fontSize: 14, lineHeight: 1.5 }}>This is our sample room. Once you move in you can walk around, keep memories inside things, rearrange it, and fill it with the little things you grew up with.</p>
                  </div>
                </div>
              )}
              {step === 1 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 20 }}>
                  <div>
                    <div className="label">Home name</div>
                    <input aria-label="Home name" className="field" autoFocus value={homeName} onChange={(e) => { setHomeName(e.target.value); setWarn(null) }} placeholder={`My ${tpl.name.toLowerCase()}`} style={{ fontSize: 22, fontFamily: 'var(--display)', marginTop: 6 }} maxLength={LIMITS.home.max} aria-invalid={!!warn && step === 1} />
                    <div className="label" style={{ marginTop: 4, opacity: 0.7 }}>{homeName.trim().length}/{LIMITS.home.max} · required</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      {['The Blue Door', 'Room with the Glow Stars', 'Nana’s Place', 'Flat 14B', 'The Little Yellow House', 'Home, Sweet Home'].map((s) => <button key={s} className="btn sm" onClick={() => setHomeName(s)}>{s}</button>)}
                    </div>
                    <div style={{ marginTop: 18 }} className="onb-room-art small"><IsoRoom items={SAMPLE} mode="view" /></div>
                  </div>
                  <div>
                    <div className="label">Where in the world? <span style={{ textTransform: 'none', letterSpacing: 0 }}>(fictional regions — never a real address)</span></div>
                    <div style={{ display: 'grid', gap: 10, marginTop: 6 }}>
                      {REGIONS.map((r) => (
                        <button key={r.id} onClick={() => { setRegion(r.id); sfx('pop') }} className="card" style={{ padding: '10px 14px', textAlign: 'left', display: 'flex', gap: 12, alignItems: 'center', background: regionId === r.id ? '#FBEBC0' : undefined, outline: regionId === r.id ? '3px solid #F5875F' : undefined }}>
                          <span style={{ fontSize: 30, width: 50, height: 50, borderRadius: 14, background: r.color, display: 'grid', placeItems: 'center', border: '2px solid #6B4F3A' }}>{r.emoji}</span>
                          <span>
                            <b style={{ fontFamily: 'var(--display)', fontSize: 18 }}>{r.name}</b> <span style={{ fontSize: 12, opacity: 0.7 }}>{r.inspired}</span>
                            <div style={{ fontSize: 13, opacity: 0.85 }}>{r.blurb}</div>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {step === 2 && (
                <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 24, alignItems: 'start' }}>
                  <div className="card" style={{ padding: 18, background: '#DDF3D5', display: 'grid', placeItems: 'center' }}>
                    <AvatarArt avatar={avatar} chapter={chapter} size={150} />
                    <div className="hand" style={{ fontSize: 26, marginTop: 6 }}>{name || 'that’s you!'}</div>
                  </div>
                  <div>
                    <div className="label">Your name</div>
                    <input aria-label="Your name" className="field" value={name} onChange={(e) => { setName(e.target.value); setWarn(null) }} placeholder="What did everyone call you?" style={{ margin: '6px 0 14px' }} maxLength={LIMITS.player.max} aria-invalid={!!warn && step === 2} />
                    <AvatarEditor avatar={avatar} onChange={setAvatar} />
                  </div>
                </div>
              )}
              {step === 3 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
                  {CHAPTERS.map((c) => (
                    <button key={c.id} onClick={() => { setChapter(c.id); sfx('pop') }} className="card" style={{ padding: 14, textAlign: 'center', background: chapter === c.id ? '#FBEBC0' : undefined, outline: chapter === c.id ? '3px solid #F5875F' : undefined }}>
                      <div style={{ height: 150, display: 'grid', placeItems: 'end center', background: c.color + '55', borderRadius: 16, border: '2px solid #6B4F3A' }}>
                        <AvatarArt avatar={avatar} chapter={c.id} size={c.id === 'childhood' ? 70 : 84} />
                      </div>
                      <h3 style={{ marginTop: 8 }}>{c.icon} {c.name}</h3>
                      <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.6 }}>{c.ages}</div>
                      <div style={{ fontSize: 13, marginTop: 4 }}>{c.blurb}</div>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
          <button className="btn" onClick={step === 0 ? () => go({ name: 'welcome' }) : back}>← {step === 0 ? 'Back' : 'Previous'}</button>
          {step < 3 ? <button className="btn primary" onClick={next} aria-disabled={!!problem}>Next →</button> : <button className="btn primary lg" onClick={enter}><Ico e="🚪" /> Open the door</button>}
        </div>

        <AnimatePresence>
          {warn && (
            <motion.div role="alertdialog" aria-live="assertive" className="paper-card onb-warn" initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}>
              <div style={{ fontSize: 34 }}>✋</div>
              <div><h3 style={{ margin: 0 }}>Wait a moment!</h3><p style={{ margin: '4px 0 0' }}>{warn}</p></div>
              <button className="btn sm primary" onClick={() => setWarn(null)}>OK</button>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {entering && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'absolute', inset: 0, background: '#FFE07A', display: 'grid', placeItems: 'center', zIndex: 10 }}>
              <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1.6 }} transition={{ duration: 1.4 }} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 80 }}>🚪</div>
                <div className="hand" style={{ fontSize: 34 }}>welcome home…</div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
