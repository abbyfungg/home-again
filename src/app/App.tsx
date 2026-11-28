import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useEffect } from 'react'
import { closeOverlay, getUI, useGame, useUI } from '../state/store'
import { GlobalDefs } from '../art/kit'
import { Nav, Toast } from '../components/ui'
import { Welcome } from '../features/Welcome'
import { Onboarding } from '../features/Onboarding'
import { IsoHome } from '../features/IsoHome'
import { Overlays } from './Overlays'
import { Screens } from './Screens'
import { ensure, setMasterVolume, setSfx } from '../audio/engine'

export function App() {
  const screen = useUI((u) => u.screen)
  const transition = useUI((u) => u.transition)
  const settings = useGame((s) => s.settings)
  const hasPlayer = useGame((s) => !!s.player)

  useEffect(() => setMasterVolume(settings.volume), [settings.volume])
  useEffect(() => setSfx(settings.sfx), [settings.sfx])
  useEffect(() => {
    const unlock = () => ensure()
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
  }, [])

  // Dialog keyboard support: focus moves into the dialog, Tab stays inside, Escape closes, focus returns to the opener.
  const overlayName = useUI((u) => u.overlay?.name)
  useEffect(() => {
    if (!overlayName) return
    const opener = document.activeElement as HTMLElement | null
    const t = window.setTimeout(() => {
      const d = document.querySelector<HTMLElement>('[role="dialog"]')
      if (d && !d.contains(document.activeElement)) (d.querySelector<HTMLElement>(FOCUSABLE) ?? d).focus()
    }, 60)
    return () => { window.clearTimeout(t); if (opener?.isConnected) opener.focus() }
  }, [overlayName])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const ov = getUI().overlay
      if (!ov) return
      const target = e.target as HTMLElement | null
      if (e.key === 'Escape') {
        if (target?.matches?.('input, textarea, select')) { target.blur(); return }
        if (ov.name === 'draw') return // unsaved drawing: close only via its own buttons
        e.preventDefault(); closeOverlay()
      } else if (e.key === 'Tab') {
        const d = document.querySelector<HTMLElement>('[role="dialog"]')
        if (!d) return
        const els = [...d.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
        if (!els.length) return
        const first = els[0], last = els[els.length - 1]
        if (!d.contains(document.activeElement)) { e.preventDefault(); first.focus() }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const showNav = hasPlayer && !['welcome', 'onboarding', 'build'].includes(screen.name)

  return (
    <MotionConfig reducedMotion={settings.reducedMotion ? 'always' : 'user'}>
    <div className={settings.reducedMotion ? 'reduced-motion' : ''}>
      <GlobalDefs />
      <div className="app-bg" />
      <AnimatePresence mode="wait">
        <motion.div key={screen.name + transition} initial={{ opacity: 0, scale: 1.01 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.99 }} transition={{ duration: settings.reducedMotion ? 0 : 0.35 }}>
          {screen.name === 'welcome' && <Welcome />}
          {screen.name === 'onboarding' && <Onboarding />}
          {screen.name === 'home' && <IsoHome />}
          <Screens screen={screen} />
        </motion.div>
      </AnimatePresence>
      {showNav && <Nav />}
      <Overlays />
      <Toast />
      <div className="paper-grain" />
    </div>
    </MotionConfig>
  )
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
