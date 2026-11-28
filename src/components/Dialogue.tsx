import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useGame } from '../state/store'
import { Ico } from './Icon'

/**
 * Cozy life-sim dialogue: a wide cream speech box at the bottom of the screen,
 * a tilted name tag, typewriter text, a bouncing ▼ when the line is finished,
 * and an optional choice bubble with a highlighter stripe and a pointing glove.
 */
export function DialogueBox({ name, color = '#F5A33B', text, choices, onNext, listenKeys = true, placement = 'bottom' }: {
  name: string
  color?: string
  text: string
  choices?: { label: ReactNode; onPick: () => void }[]
  onNext?: () => void
  listenKeys?: boolean
  placement?: 'top' | 'bottom'
}) {
  const reduced = useGame((s) => s.settings.reducedMotion)
  const [shown, setShown] = useState(reduced ? text.length : 0)
  const done = shown >= text.length
  const [hi, setHi] = useState(0)
  const doneRef = useRef(done)
  doneRef.current = done

  useEffect(() => {
    if (reduced || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setShown(text.length); return }
    setShown(0)
    const t = window.setInterval(() => setShown((n) => { if (n >= text.length) { window.clearInterval(t); return n } return n + 1 }), 24)
    return () => window.clearInterval(t)
  }, [text, reduced])

  const advance = () => {
    if (!doneRef.current) { setShown(text.length); return }
    if (!choices?.length) onNext?.()
  }

  useEffect(() => {
    if (!listenKeys) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t?.closest?.('input, textarea, select, [role="dialog"]')) return
      if (choices?.length && doneRef.current) {
        if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => (h + 1) % choices.length) }
        if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => (h - 1 + choices.length) % choices.length) }
        if (e.key === 'Enter') { e.preventDefault(); choices[hi]?.onPick() }
        return
      }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <motion.div className={`dialogue-wrap ${placement}`} initial={{ opacity: 0, y: placement === 'top' ? -20 : 30, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 20, x: '-50%' }} transition={{ type: 'spring', damping: 22, stiffness: 300 }}>
      {choices && done && (
        <motion.div className="choice-bubble" role="menu" aria-label={`Reply to ${name}`} initial={{ opacity: 0, scale: 0.85, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}>
          {choices.map((c, i) => (
            <button key={i} role="menuitem" className={i === hi ? 'on' : ''} onMouseEnter={() => setHi(i)} onFocus={() => setHi(i)} onClick={(e) => { e.stopPropagation(); c.onPick() }}>
              <span className="glove" aria-hidden />{c.label}
            </button>
          ))}
        </motion.div>
      )}
      <div className="dialogue" role="status" aria-live="polite" onClick={advance}>
        <span className="name-tag-pill" style={{ background: color, color: readableOn(color) }}>{name}</span>
        <p aria-hidden>{text.slice(0, shown)}<span className="ghost">{text.slice(shown)}</span></p>
        <span className="sr-only">{name} says: {text}</span>
        {done && !choices?.length && <span className="next-caret" aria-hidden>▼</span>}
      </div>
    </motion.div>
  )
}

/** Controller-style hints in the bottom-right corner: round key cap + action. */
export function ButtonHints({ hints, z }: { hints: { k: string; label: string }[]; z?: number }) {
  return (
    <div className="button-hints" aria-hidden style={z ? { zIndex: z } : undefined}>
      {hints.map((h) => <span key={h.k + h.label} className="hint"><kbd>{h.k}</kbd>{h.label}</span>)}
    </div>
  )
}

/** Big friendly clock + date pill (bottom-left of the home screen). */
export function ClockHUD() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 15000); return () => window.clearInterval(t) }, [])
  const h = now.getHours(), m = now.getMinutes()
  const time = `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`
  const day = now.toLocaleDateString(undefined, { weekday: 'short' })
  const date = now.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })
  return (
    <div className="clock-hud" aria-label={`${time} ${h < 12 ? 'AM' : 'PM'}, ${day} ${date}`} role="timer">
      <div className="clock-time" aria-hidden>{time}<small>{h < 12 ? 'AM' : 'PM'}</small></div>
      <div className="clock-date" aria-hidden><span>{day}.</span> {date}</div>
    </div>
  )
}

export function TabStrip<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; name: string; icon: string }[]; value: T; onChange: (id: T) => void; label: string }) {
  return (
    <div className="ac-tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={t.id === value} aria-label={t.name} title={t.name} className={t.id === value ? 'on' : ''} onClick={() => onChange(t.id)}>
          {t.id === value && <span className="tab-label">{t.name}</span>}
          <Ico e={t.icon} size={20} />
        </button>
      ))}
    </div>
  )
}

/** Ink or white text, whichever reads better on a given background colour. */
export function readableOn(hex: string) {
  const m = hex.replace('#', '').match(/.{2}/g)
  if (!m) return 'var(--ink)'
  const [r, g, b] = m.map((x) => { const c = parseInt(x, 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return L > 0.18 ? '#5A3F2C' : '#FFFFFF'
}
