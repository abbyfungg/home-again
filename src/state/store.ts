import { useSyncExternalStore } from 'react'
import type { GameState } from '../types'

const KEY = 'home-again/save/v1'

export const initialState = (): GameState => ({
  version: 1,
  player: null,
  homes: {},
  designs: [],
  memories: [],
  capsules: [],
  guestbooks: {},
  reactions: {},
  visited: [],
  settings: { volume: 0.7, ambient: true, sfx: true, reducedMotion: false, captions: true },
  weather: 'sunny',
  iceCream: 'idle',
  notices: [],
  radio: { stationId: 'home-sounds', trackIndex: 0 },
  achievements: [],
  creations: [],
  xp: 0,
  tasksDone: {},
})

function load(): GameState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw)
    return { ...initialState(), ...parsed, settings: { ...initialState().settings, ...parsed.settings } }
  } catch {
    return initialState()
  }
}

let state: GameState = load()
const listeners = new Set<() => void>()
let saveTimer: number | undefined
export let saveError: string | null = null

function persist() {
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
      saveError = null
    } catch {
      saveError = 'Your browser storage is full — some large drawings or recordings may not be saved.'
      window.dispatchEvent(new CustomEvent('ha-save-error'))
    }
  }, 250)
}

export const getState = () => state

export function setState(fn: (s: GameState) => GameState) {
  state = fn(state)
  persist()
  listeners.forEach((l) => l())
}

export function resetGame() {
  localStorage.removeItem(KEY)
  state = initialState()
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useGame<T>(selector: (s: GameState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state))
}

/* ---------- tiny UI store (not persisted) ---------- */

export type Screen =
  | { name: 'welcome' }
  | { name: 'onboarding' }
  | { name: 'home' }
  | { name: 'build' }
  | { name: 'map'; focus?: string }
  | { name: 'visit'; homeId: string }
  | { name: 'neighbourhood' }
  | { name: 'chapters' }
  | { name: 'profile' }
  | { name: 'capsule'; capsuleId: string }

export type Overlay =
  | { name: 'journal'; memoryId?: string; compose?: Partial<import('../types').Memory> }
  | { name: 'radio'; homeId?: string }
  | { name: 'draw'; target: DrawTarget }
  | { name: 'outside' }
  | { name: 'avatar' }
  | { name: 'guestbook'; homeId: string }
  | null

export type DrawTarget =
  | { kind: 'bedsheet' | 'rug' | 'curtains' | 'poster' | 'artwork'; itemId: string; homeId: string }
  | { kind: 'wallpaper' | 'floor'; homeId: string }
  | { kind: 'clothing' }

export type UIState = {
  screen: Screen
  overlay: Overlay
  toast: { id: number; text: string; icon?: string } | null
  transition: number
}

let ui: UIState = { screen: { name: 'welcome' }, overlay: null, toast: null, transition: 0 }
const uiListeners = new Set<() => void>()

export const getUI = () => ui
export function setUI(patch: Partial<UIState>) {
  ui = { ...ui, ...patch }
  uiListeners.forEach((l) => l())
}
const subscribeUI = (l: () => void) => {
  uiListeners.add(l)
  return () => uiListeners.delete(l)
}
export function useUI<T>(selector: (s: UIState) => T): T {
  return useSyncExternalStore(subscribeUI, () => selector(ui))
}

export const go = (screen: Screen) => setUI({ screen, overlay: null, transition: ui.transition + 1 })
export const openOverlay = (overlay: Overlay) => setUI({ overlay })
export const closeOverlay = () => setUI({ overlay: null })

let toastId = 0
let toastTimer: number | undefined
export function toast(text: string, icon?: string) {
  window.clearTimeout(toastTimer)
  setUI({ toast: { id: ++toastId, text, icon } })
  toastTimer = window.setTimeout(() => setUI({ toast: null }), 3600)
}

export const uid = (p = 'id') => `${p}-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`
