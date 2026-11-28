import { AnimatePresence, motion } from 'framer-motion'
import { Home as HomeIcon, Hammer, Map as MapIcon, BookHeart, UserRound, X, Bell, Settings, CloudSun, Sun, Cloud, CloudRain, Snowflake, Sunset, Moon, Radio as RadioIcon, Hourglass } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { go, openOverlay, useGame, useUI, closeOverlay } from '../state/store'
import { readNotices, setWeather } from '../state/actions'
import { sfx } from '../audio/engine'
import type { Weather } from '../types'
import { chapterById, regionById } from '../data/world'
import { Ico } from './Icon'

export function Nav() {
  const screen = useUI((u) => u.screen.name)
  const overlay = useUI((u) => u.overlay?.name)
  const items = [
    { id: 'home', label: 'Home', color: '#F5875F', icon: <HomeIcon />, on: () => go({ name: 'home' }) },
    { id: 'build', label: 'Build', color: '#FFB238', icon: <Hammer />, on: () => go({ name: 'build' }) },
    { id: 'map', label: 'Explore', color: '#3FBFA0', icon: <MapIcon />, on: () => go({ name: 'map' }) },
    { id: 'journal', label: 'Journal', color: '#FF8FA3', icon: <BookHeart />, on: () => openOverlay({ name: 'journal' }) },
    { id: 'radio', label: 'Radio', color: '#B08CF0', icon: <RadioIcon />, on: () => openOverlay({ name: 'radio' }) },
    { id: 'chapters', label: 'Life', color: '#52B6E8', icon: <Hourglass />, on: () => go({ name: 'chapters' }) },
    { id: 'profile', label: 'Profile', color: '#7CC56B', icon: <UserRound />, on: () => go({ name: 'profile' }) },
  ]
  return (
    <nav className="nav" aria-label="Main navigation">
      {items.map((i) => {
        const on = overlay ? overlay === i.id : screen === i.id || (i.id === 'map' && (screen === 'visit' || screen === 'neighbourhood'))
        return (
          <button key={i.id} className={on ? 'on' : ''} onClick={() => { sfx('click'); i.on() }} aria-current={on ? 'page' : undefined}>
            <span className="app" style={{ background: i.color }} aria-hidden>{i.icon}</span>
            <span>{i.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

export const WEATHERS: { id: Weather; label: string; icon: ReactNode }[] = [
  { id: 'sunny', label: 'Sunny', icon: <Sun size={18} /> },
  { id: 'cloudy', label: 'Cloudy', icon: <Cloud size={18} /> },
  { id: 'rainy', label: 'Rainy', icon: <CloudRain size={18} /> },
  { id: 'snowy', label: 'Snowy', icon: <Snowflake size={18} /> },
  { id: 'sunset', label: 'Sunset', icon: <Sunset size={18} /> },
  { id: 'night', label: 'Night', icon: <Moon size={18} /> },
]

export function WeatherPicker({ compact }: { compact?: boolean }) {
  const weather = useGame((s) => s.weather)
  const [open, setOpen] = useState(false)
  const cur = WEATHERS.find((w) => w.id === weather)!
  return (
    <div style={{ position: 'relative' }}>
      <button className="btn sm" onClick={() => setOpen(!open)} aria-label={`Weather: ${cur.label}`}>
        {cur.icon} {!compact && cur.label}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="card" style={{ position: 'absolute', right: 0, top: '115%', padding: 8, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, zIndex: 80, width: 260 }}>
            {WEATHERS.map((w) => (
              <button key={w.id} className={`btn sm ${w.id === weather ? 'active' : ''}`} onClick={() => { setWeather(w.id); sfx('pop'); setOpen(false) }}>
                {w.icon} {w.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Notifications() {
  const notices = useGame((s) => s.notices)
  const [open, setOpen] = useState(false)
  const unread = notices.filter((n) => !n.read).length
  return (
    <div style={{ position: 'relative' }}>
      <button className="btn icon sm" aria-label={`Notifications (${unread} unread)`} onClick={() => { setOpen(!open); if (!open) window.setTimeout(readNotices, 1500) }} style={{ position: 'relative' }}>
        <Bell size={18} />
        {unread > 0 && <span className="notif-dot" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card scroll-y" style={{ position: 'absolute', right: 0, top: '115%', width: 320, maxHeight: 360, padding: 10, zIndex: 80 }}>
            <div className="label" style={{ marginBottom: 6 }}>Little things happening</div>
            {notices.length === 0 && <p className="hand" style={{ fontSize: 20 }}>All quiet in the neighbourhood…</p>}
            {notices.map((n) => (
              <div key={n.id} style={{ display: 'flex', gap: 8, padding: '8px 4px', borderTop: '1px dashed rgba(85,72,63,0.3)', alignItems: 'flex-start' }}>
                <span style={{ fontSize: 20 }} aria-hidden>{n.icon ?? '✉️'}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: n.read ? 600 : 800, fontSize: 14 }}>{n.text}</div>
                  {n.action === 'go-outside' && <button className="btn sm butter" style={{ marginTop: 6 }} onClick={() => { setOpen(false); go({ name: 'neighbourhood' }) }}>Go outside →</button>}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function TopBar({ title, subtitle, icon, right, left }: { title: string; subtitle?: string; icon?: string; right?: ReactNode; left?: ReactNode }) {
  return (
    <div className="hud-top">
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        {left}
        <div className="home-badge">
          <div className="icon" aria-hidden><Ico e={icon ?? '🏡'} size={22} /></div>
          <div>
            <h1>{title}</h1>
            {subtitle && <small>{subtitle}</small>}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{right}</div>
    </div>
  )
}

export function HomeHUDRight() {
  return (
    <>
      <WeatherPicker />
      <Notifications />
      <button className="btn icon sm" aria-label="Settings" onClick={() => go({ name: 'profile' })}><Settings size={18} /></button>
    </>
  )
}

export function chapterLine(chapter: string, regionId: string) {
  const ch = chapterById(chapter as never)
  return `${ch.icon} ${ch.name} · ${regionById(regionId).name}`
}

export function Toast() {
  const t = useUI((u) => u.toast)
  return (
    <AnimatePresence>
      {t && (
        <motion.div key={t.id} className="toast" initial={{ opacity: 0, y: -20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: -20, x: '-50%' }} role="status">
          {t.icon && <span style={{ fontSize: 22 }} aria-hidden>{t.icon}</span>}
          {t.text}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Modal({ children, onClose, width = 680, label }: { children: ReactNode; onClose?: () => void; width?: number; label?: string }) {
  const close = onClose ?? closeOverlay
  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} role="dialog" aria-label={label} aria-modal>
      <motion.div className="modal card" style={{ maxWidth: `min(${width}px, 96vw)` }} initial={{ scale: 0.92, y: 20, rotate: -1 }} animate={{ scale: 1, y: 0, rotate: 0 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ type: 'spring', damping: 20, stiffness: 260 }} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={close} aria-label="Close"><X size={20} /></button>
        {children}
      </motion.div>
    </motion.div>
  )
}

export function Doodle({ kind, style }: { kind: 'star' | 'heart' | 'swirl' | 'sparkle'; style?: React.CSSProperties }) {
  const p = { fill: 'none', stroke: '#6B4F3A', strokeWidth: 2, strokeLinecap: 'round' as const }
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" style={{ position: 'absolute', pointerEvents: 'none', ...style }} aria-hidden>
      {kind === 'star' && <path d="M17 3 l4 9 l10 1 l-8 6 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -6 l10 -1z" {...p} fill="#FFD35A" />}
      {kind === 'heart' && <path d="M17 29 C 2 18 6 6 17 12 C 28 6 32 18 17 29z" {...p} fill="#FFAFAE" />}
      {kind === 'swirl' && <path d="M6 20 q 4 -14 14 -10 q 8 4 2 10 q -5 4 -7 -1" {...p} />}
      {kind === 'sparkle' && <path d="M17 4 v8 M17 22 v8 M4 17 h8 M22 17 h8" {...p} />}
    </svg>
  )
}

export { CloudSun }
