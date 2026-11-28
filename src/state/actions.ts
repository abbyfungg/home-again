import { getState, setState, uid, toast } from './store'
import type { Avatar, Design, FurnitureItem, GuestEntry, Home, LifeChapter, Memory, Privacy, Weather, Notice } from '../types'
import { templateById } from '../data/world'
import { starterMemories } from '../data/community'
import { sfx } from '../audio/engine'

export function createPlayer(opts: { displayName: string; avatar: Avatar; templateId: string; homeName: string; regionId: string; chapter: LifeChapter }) {
  const playerId = uid('player')
  const home = buildHome({ ...opts, ownerId: playerId, ownerName: opts.displayName })
  const find = (t: string) => home.furniture.find((f) => f.type === t)
  const teddy = find('teddy')
  const memories = starterMemories(home.id, home.name, { teddy: teddy?.id, teddyName: teddy?.label, photo: find('photo')?.id, desk: find('desk')?.id })

  // A sealed childhood capsule so there is always an old home to revisit.
  const capsules: import('../types').TimeCapsule[] = []
  if (opts.templateId !== 'childhood-bedroom') {
    const old = buildHome({ templateId: 'childhood-bedroom', homeName: 'My childhood bedroom', regionId: opts.regionId, chapter: 'childhood', ownerId: playerId, ownerName: opts.displayName })
    capsules.push({ id: uid('cap'), title: 'My childhood bedroom', note: 'Glow stars on the ceiling. Mr. Buttons on guard duty.', chapter: 'childhood' as LifeChapter, sealedAt: '2009-06-30', home: old, avatar: opts.avatar })
  }

  setState((s) => ({
    ...s,
    player: { id: playerId, displayName: opts.displayName, avatar: opts.avatar, currentHomeId: home.id, homeIds: [home.id], lifeChapter: opts.chapter, regionId: opts.regionId, createdAt: new Date().toISOString() },
    homes: { ...s.homes, [home.id]: home },
    memories: [...memories, ...s.memories],
    capsules: [...capsules, ...s.capsules],
    notices: [{ id: uid('n'), text: `Welcome home to ${home.name}. Click things — everything has a story.`, icon: '🏡', createdAt: new Date().toISOString() }],
  }))
  return home
}

export function buildHome(o: { templateId: string; homeName: string; regionId: string; chapter: LifeChapter; ownerId: string; ownerName: string }): Home {
  const t = templateById(o.templateId)
  return {
    id: uid('home'),
    name: o.homeName,
    ownerId: o.ownerId,
    ownerName: o.ownerName,
    templateId: t.id,
    regionId: o.regionId,
    lifeChapter: o.chapter,
    furniture: t.build(),
    wallpaper: t.wallpaper,
    floor: t.floor,
    visibility: 'private',
    description: t.blurb,
    createdAt: new Date().toISOString(),
  }
}

export const currentHome = (): Home | undefined => {
  const s = getState()
  return s.player ? s.homes[s.player.currentHomeId] : undefined
}

export function updateHome(homeId: string, patch: Partial<Home>) {
  setState((s) => ({ ...s, homes: { ...s.homes, [homeId]: { ...s.homes[homeId], ...patch } } }))
}

export function updateItem(homeId: string, itemId: string, patch: Partial<FurnitureItem>) {
  setState((s) => {
    const h = s.homes[homeId]
    if (!h) return s
    return { ...s, homes: { ...s.homes, [homeId]: { ...h, furniture: h.furniture.map((f) => (f.id === itemId ? { ...f, ...patch } : f)) } } }
  })
}

export function addMemory(m: Omit<Memory, 'id' | 'createdAt'> & { createdAt?: string }) {
  const memory: Memory = { id: uid('mem'), createdAt: new Date().toISOString().slice(0, 10), ...m }
  setState((s) => ({ ...s, memories: [memory, ...s.memories] }))
  sfx('sparkle')
  return memory
}
export function updateMemory(id: string, patch: Partial<Memory>) {
  setState((s) => ({ ...s, memories: s.memories.map((m) => (m.id === id ? { ...m, ...patch } : m)) }))
}
export function deleteMemory(id: string) {
  setState((s) => ({ ...s, memories: s.memories.filter((m) => m.id !== id) }))
}
export const setPrivacy = (id: string, visibility: Privacy) => updateMemory(id, { visibility })

export function saveDesign(d: Omit<Design, 'id' | 'createdAt'>, replaceId?: string): Design {
  const design: Design = { ...d, id: replaceId ?? uid('design'), createdAt: new Date().toISOString() }
  setState((s) => ({ ...s, designs: [design, ...s.designs.filter((x) => x.id !== design.id)] }))
  return design
}

export function setWeather(w: Weather) {
  setState((s) => ({ ...s, weather: w }))
}

export function setChapter(ch: LifeChapter) {
  setState((s) => (s.player ? { ...s, player: { ...s.player, lifeChapter: ch } } : s))
}

export function updateAvatar(patch: Partial<Avatar>) {
  setState((s) => (s.player ? { ...s, player: { ...s.player, avatar: { ...s.player.avatar, ...patch } } } : s))
}

export function sealCapsule(title: string, note: string) {
  const s = getState()
  const home = currentHome()
  if (!home || !s.player) return
  const snapshot: Home = JSON.parse(JSON.stringify(home))
  setState((st) => ({
    ...st,
    capsules: [{ id: uid('cap'), title, note, chapter: st.player!.lifeChapter, sealedAt: new Date().toISOString().slice(0, 10), home: snapshot, avatar: st.player!.avatar }, ...st.capsules],
  }))
  addMemory({ title: `Sealed a time capsule: ${title}`, description: note || 'A snapshot of home, exactly as it is today.', type: 'milestone', assetUrl: 'scene:family', homeId: home.id, visibility: 'private' })
  sfx('chime')
}

/** Move to a new home for a new chapter. The old home stays saved forever. */
export function moveToNewHome(templateId: string, name: string, chapter: LifeChapter) {
  const s = getState()
  if (!s.player) return
  const old = currentHome()
  if (old) sealCapsule(old.name, `Packed up and moved on. ${old.name} will always be here.`)
  const home = buildHome({ templateId, homeName: name, regionId: s.player.regionId, chapter, ownerId: s.player.id, ownerName: s.player.displayName })
  setState((st) => ({
    ...st,
    homes: { ...st.homes, [home.id]: home },
    player: { ...st.player!, currentHomeId: home.id, homeIds: [...st.player!.homeIds, home.id], lifeChapter: chapter },
  }))
  addMemory({ title: `Moved into ${name}`, description: 'New keys, new creaks, new view.', type: 'milestone', assetUrl: 'scene:family', homeId: home.id, visibility: 'private' })
  return home
}

export function switchHome(homeId: string) {
  setState((s) => (s.player ? { ...s, player: { ...s.player, currentHomeId: homeId, lifeChapter: s.homes[homeId]?.lifeChapter ?? s.player.lifeChapter } } : s))
}

export function restoreCapsule(capId: string) {
  const s = getState()
  const cap = s.capsules.find((c) => c.id === capId)
  if (!cap || !s.player) return
  const home: Home = { ...JSON.parse(JSON.stringify(cap.home)), id: uid('home'), name: cap.home.name + ' (restored)' }
  setState((st) => ({ ...st, homes: { ...st.homes, [home.id]: home }, player: { ...st.player!, homeIds: [...st.player!.homeIds, home.id] } }))
  toast(`${home.name} added to your saved homes`, '📦')
  return home
}

export function addGuestEntry(homeId: string, message: string, sticker?: string) {
  const s = getState()
  const entry: GuestEntry = { id: uid('g'), author: s.player?.displayName ?? 'A visitor', message, sticker, createdAt: new Date().toISOString().slice(0, 10) }
  setState((st) => ({ ...st, guestbooks: { ...st.guestbooks, [homeId]: [entry, ...(st.guestbooks[homeId] ?? [])] } }))
  sfx('sparkle')
}

export function toggleReaction(homeId: string, r: string) {
  setState((s) => {
    const mine = s.reactions[homeId] ?? []
    return { ...s, reactions: { ...s.reactions, [homeId]: mine.includes(r) ? mine.filter((x) => x !== r) : [...mine, r] } }
  })
  sfx('pop')
}

export function markVisited(homeId: string) {
  setState((s) => (s.visited.includes(homeId) ? s : { ...s, visited: [...s.visited, homeId] }))
}

export function notify(text: string, icon?: string, action?: Notice['action']) {
  setState((s) => ({ ...s, notices: [{ id: uid('n'), text, icon, action, createdAt: new Date().toISOString() }, ...s.notices].slice(0, 20) }))
}
export function readNotices() {
  setState((s) => ({ ...s, notices: s.notices.map((n) => ({ ...n, read: true })) }))
}

export function setIceCream(v: ReturnType<typeof getState>['iceCream'], flavour?: string) {
  setState((s) => ({ ...s, iceCream: v, iceCreamFlavour: flavour ?? s.iceCreamFlavour }))
}

export function achieve(id: string) {
  setState((s) => (s.achievements.includes(id) ? s : { ...s, achievements: [...s.achievements, id] }))
}
