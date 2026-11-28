export type LifeChapter = 'childhood' | 'teenage' | 'young-adult' | 'later-life'
export type Privacy = 'private' | 'friends' | 'public'
export type Weather = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'sunset' | 'night'

export type MemoryType = 'photo' | 'audio' | 'diary' | 'video' | 'event' | 'object' | 'milestone'

export type Memory = {
  id: string
  title: string
  description: string
  type: MemoryType
  /** data: URL, "scene:<id>" for an illustrated photo, or "track:<id>" for a radio track */
  assetUrl?: string
  createdAt: string
  homeId?: string
  objectId?: string
  visibility: Privacy
  tag?: string
}

export type SurfaceStyle = { kind: 'preset'; id: string } | { kind: 'design'; designId: string }

export type FurnitureItem = {
  id: string
  type: string
  /** centre x, % of stage width */
  x: number
  /** bottom y (feet), % of stage height */
  y: number
  rotation: number
  flip?: boolean
  scale: number
  color?: string
  /** a preset pattern id ("p:stars") or a custom design id */
  textureId?: string
  label?: string
  on?: boolean
  /** manual layer nudge */
  z?: number
}

export type Home = {
  id: string
  name: string
  ownerId: string
  ownerName: string
  templateId: string
  regionId: string
  lifeChapter: LifeChapter
  furniture: FurnitureItem[]
  wallpaper: SurfaceStyle
  floor: SurfaceStyle
  visibility: Privacy
  description?: string
  createdAt: string
  iso?: IsoItem[]
}

export type Avatar = {
  skin: string
  hair: string
  hairStyle: 'short' | 'bob' | 'long' | 'buns' | 'curly'
  outfit: string
  outfitDesignId?: string
  accessory: 'none' | 'glasses' | 'bow' | 'cap' | 'scarf'
  /** Hand-drawn character (team sketches). Older saves fall back to sensible defaults. */
  body?: 'f' | 'm'
  cut?: HairCut
  eyes?: string
  top?: string
  bottom?: string
  style?: 'sweater' | 'tee'
}
export type IsoItem = { id: string; type: string; x: number; y: number; w: number; z?: number; flip?: boolean; tint?: string; paint?: string; label?: string; imageUrl?: string }
/** Something the player made in the creation studio. It becomes a 3D cut-out in rooms. */
export type Creation = { id: string; name: string; dataUrl: string; layer: 'floor' | 'wall' | 'surface'; w: number; from?: string; createdAt: string }
export type HairCut = 'ponytail' | 'long' | 'curly' | 'spiky' | 'part'

export type Player = {
  id: string
  displayName: string
  avatar: Avatar
  currentHomeId: string
  homeIds: string[]
  lifeChapter: LifeChapter
  regionId: string
  createdAt: string
}

export type DesignKind = 'bedsheet' | 'wallpaper' | 'floor' | 'rug' | 'curtains' | 'poster' | 'clothing' | 'artwork'

export type Design = {
  id: string
  name: string
  kind: DesignKind
  dataUrl: string
  createdAt: string
}

export type TimeCapsule = {
  id: string
  title: string
  note: string
  chapter: LifeChapter
  sealedAt: string
  home: Home
  avatar: Avatar
}

export type GuestEntry = {
  id: string
  author: string
  message: string
  createdAt: string
  sticker?: string
}

export type RadioTrack = {
  id: string
  title: string
  type: 'synth' | 'ambient' | 'speech' | 'recording' | 'file'
  /** synth / ambient generator id, or text for speech, or a data URL */
  source: string
  credit?: string
}

export type RadioStation = {
  id: string
  name: string
  freq: number
  blurb: string
  tracks: RadioTrack[]
}

export type Notice = {
  id: string
  text: string
  icon?: string
  action?: 'go-outside' | 'open-journal' | 'open-map'
  createdAt: string
  read?: boolean
}

export type Settings = {
  volume: number
  ambient: boolean
  sfx: boolean
  reducedMotion: boolean
  captions: boolean
}

export type IceCreamState = 'idle' | 'coming' | 'here' | 'gone'

export type GameState = {
  version: number
  player: Player | null
  homes: Record<string, Home>
  designs: Design[]
  memories: Memory[]
  capsules: TimeCapsule[]
  guestbooks: Record<string, GuestEntry[]>
  reactions: Record<string, string[]>
  visited: string[]
  settings: Settings
  weather: Weather
  iceCream: IceCreamState
  iceCreamFlavour?: string
  notices: Notice[]
  radio: { stationId: string; trackIndex: number }
  achievements: string[]
  creations: Creation[]
  xp: number
  tasksDone: Record<string, string>
}
