import { useSyncExternalStore } from 'react'
import { play, speak, playUrl, type Handle } from './engine'
import type { RadioTrack } from '../types'

/* ---------------- background ambience ---------------- */

let amb: { id: string; h: Handle } | null = null
export function setAmbience(id: string | null, gain = 0.35) {
  if (amb?.id === id) { amb.h.setGain(gain); return }
  amb?.h.stop()
  amb = null
  if (id) amb = { id, h: play(id, gain) }
}
export function duckAmbience(on: boolean) {
  amb?.h.setGain(on ? 0.08 : 0.35)
}

/* ---------------- radio / track player ---------------- */

type PlayerState = { track: RadioTrack | null; stationId: string | null; playing: boolean; homeId: string | null; progress: number }
let ps: PlayerState = { track: null, stationId: null, playing: false, homeId: null, progress: 0 }
const subs = new Set<() => void>()
const emit = () => subs.forEach((s) => s())
const setPS = (p: Partial<PlayerState>) => { ps = { ...ps, ...p }; emit() }
let handle: Handle | null = null
let onFinished: (() => void) | null = null
let progTimer: number | undefined

export function playTrack(track: RadioTrack, stationId: string, homeId: string | null, next?: () => void) {
  stopTrack(false)
  onFinished = next ?? null
  const done = () => { if (ps.track?.id === track.id) { onFinished ? onFinished() : stopTrack() } }
  if (track.type === 'speech') handle = speak(track.source, done)
  else if (track.type === 'recording' || track.type === 'file') handle = playUrl(track.source, done)
  else handle = play(track.source, 0.9)
  duckAmbience(true)
  setPS({ track, stationId, playing: true, homeId, progress: 0 })
  window.clearInterval(progTimer)
  progTimer = window.setInterval(() => setPS({ progress: (ps.progress + 1) % 1000 }), 1000)
}

export function stopTrack(emitIt = true) {
  handle?.stop()
  handle = null
  window.clearInterval(progTimer)
  duckAmbience(false)
  if (emitIt) setPS({ playing: false, progress: 0 })
}

export function pauseTrack() {
  // synth/ambient streams can't be paused mid-note: stopping and resuming restarts the loop gently
  handle?.stop()
  handle = null
  window.clearInterval(progTimer)
  duckAmbience(false)
  setPS({ playing: false })
}

export function resumeTrack() {
  if (ps.track && ps.stationId) playTrack(ps.track, ps.stationId, ps.homeId, onFinished ?? undefined)
}

export function setTrackGain(v: number) { handle?.setGain(v) }

export function usePlayer() {
  return useSyncExternalStore((l) => { subs.add(l); return () => subs.delete(l) }, () => ps)
}
export const getPlayer = () => ps
