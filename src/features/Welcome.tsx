import { motion } from 'framer-motion'
import { useState } from 'react'
import { go, useGame } from '../state/store'
import { sfx, ensure } from '../audio/engine'

/**
 * The title screen is the team's crayon drawing. Clouds drift, birds flap,
 * the sun turns, and you knock on the door to go inside.
 * Sprite positions are % of the original 2048 × 1423 drawing.
 */
const C = '/art/crayon/'
const SPRITES = [
  { id: 'sun', l: 7.13, t: 8.22, w: 22.17, cls: 'cr-sun' },
  { id: 'cloud1', l: 46.44, t: 9.77, w: 18.21, cls: 'cr-cloud a' },
  { id: 'cloud2', l: 25.34, t: 27.76, w: 18.6, cls: 'cr-cloud b' },
  { id: 'cloud3', l: 68.95, t: 13.84, w: 26.07, cls: 'cr-cloud c' },
  { id: 'bird1', l: 34.6, t: 6.68, w: 6.79, cls: 'cr-bird a' },
  { id: 'bird2', l: 4.3, t: 36.47, w: 4.98, cls: 'cr-bird b' },
  { id: 'bird3', l: 58.6, t: 29.8, w: 7.13, cls: 'cr-bird c' },
]
const WINDOWS = [{ l: 41.06, t: 73.5, w: 6.45, h: 9.77 }, { l: 54.64, t: 70.9, w: 6.8, h: 11.3 }]
const DOOR = { l: 48.93, t: 84.82, w: 8.2, h: 15.18 }

export function Welcome() {
  const hasPlayer = useGame((s) => !!s.player)
  const [phase, setPhase] = useState<'idle' | 'knock' | 'open' | 'in'>('idle')

  const enter = (to: () => void) => {
    if (phase !== 'idle') return
    ensure()
    setPhase('knock'); sfx('click'); window.setTimeout(() => sfx('click'), 220)
    window.setTimeout(() => { setPhase('open'); sfx('door') }, 650)
    window.setTimeout(() => setPhase('in'), 1250)
    window.setTimeout(to, 2050)
  }
  const knock = () => enter(() => go({ name: hasPlayer ? 'home' : 'onboarding' }))

  return (
    <div className="crayon-screen" onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') knock() }}>
      <motion.div className="crayon-art"
        animate={phase === 'in' ? { scale: 5.5, opacity: 0.0 } : { scale: 1, opacity: 1 }}
        transition={{ duration: phase === 'in' ? 0.85 : 0.4, ease: [0.55, 0, 0.75, 0.3] }}
        style={{ transformOrigin: `${DOOR.l + DOOR.w / 2}% ${DOOR.t + DOOR.h * 0.55}%` }}>
        <img className="cr-base" src={C + 'base.jpg'} alt="A crayon drawing of an orange house with a red roof, a sun, clouds and flowers, and the words home again!" draggable={false} />
        {SPRITES.map((s) => (
          <img key={s.id} src={`${C}${s.id}.jpg`} alt="" aria-hidden draggable={false} className={`cr-sprite ${s.cls}`} style={{ left: `${s.l}%`, top: `${s.t}%`, width: `${s.w}%` }} />
        ))}
        {WINDOWS.map((w, i) => <div key={i} className={`cr-window ${phase !== 'idle' ? 'lit' : ''}`} style={{ left: `${w.l}%`, top: `${w.t}%`, width: `${w.w}%`, height: `${w.h}%`, transitionDelay: `${i * 0.12}s` }} />)}
        <div className="cr-door-light" style={{ left: `${DOOR.l}%`, top: `${DOOR.t}%`, width: `${DOOR.w}%`, height: `${DOOR.h}%`, opacity: phase === 'open' || phase === 'in' ? 1 : 0 }} />
        <button className={`cr-door ${phase}`} style={{ left: `${DOOR.l}%`, top: `${DOOR.t}%`, width: `${DOOR.w}%`, height: `${DOOR.h}%` }} onClick={knock}
          aria-label={hasPlayer ? 'Knock on the door to go home' : 'Knock on the door to make your home'}>
          <img src={C + 'door.jpg'} alt="" draggable={false} />
        </button>
        {phase === 'idle' && (
          <div className="cr-knock hand" style={{ left: `${DOOR.l + DOOR.w + 1.5}%`, top: `${DOOR.t - 2}%` }} aria-hidden>
            <svg viewBox="0 0 90 60" className="cr-arrow"><path d="M86 6 C 60 4, 30 14, 10 46 M10 46 l 3 -16 M10 46 l 15 -6" fill="none" stroke="#3E6FD8" strokeWidth="3.5" strokeLinecap="round" /></svg>
            knock knock!
          </div>
        )}
      </motion.div>
      {phase === 'idle' && (
        <nav className="cr-links hand" aria-label="Other ways in">
          {hasPlayer && <button onClick={() => enter(() => go({ name: 'onboarding' }))}>draw a new home</button>}
          <button onClick={() => { ensure(); go({ name: 'map' }) }}>peek at the neighbourhood →</button>
        </nav>
      )}
    </div>
  )
}
