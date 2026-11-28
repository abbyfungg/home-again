import {
  AppWindow, Armchair, BedDouble, BookHeart, BookOpen, BrickWall, Camera, CloudSun, CookingPot, DoorOpen, Droplet, Droplets,
  Eye, FerrisWheel, Flame, FolderHeart, Globe, Grid2x2, Heart, HeartHandshake, Hourglass, House, IceCreamCone, IdCard, Image,
  KeyRound, Library, Lightbulb, Lock, Mail, Map as MapIcon, MessageCircle, Mic, Moon, NotebookPen, Package, Palette, PartyPopper,
  Pencil, Plane, Sofa, Amphora, Sprout, Scissors, ToyBrick, Radio, Settings, Hammer, Truck, Search, Shirt, Snowflake, Sparkle, Sparkles, Sunset, Tag, Trees, Tv, Users, X, type LucideIcon,
} from 'lucide-react'

/**
 * One icon family for every UI control (ui-ux-pro-max: "no emoji as icons").
 * Call sites keep their emoji as a short, readable key; this renders the matching Lucide icon.
 * Unknown keys fall back to the original character so nothing ever disappears.
 */
const MAP: Record<string, LucideIcon> = {
  '🏡': House, '🚪': DoorOpen, '📦': Package, '🌳': Trees, '🗺': MapIcon, '🌍': Globe, '👥': Users, '🔒': Lock, '🔑': KeyRound,
  '📷': Camera, '🎙': Mic, '🎈': PartyPopper, '🧸': ToyBrick, '🤗': HeartHandshake, '📒': BookHeart, '🧱': BrickWall, '🪵': Grid2x2,
  '👕': Shirt, '💛': Heart, '💡': Lightbulb, '🛌': BedDouble, '😴': Moon, '🌦': CloudSun, '🪟': AppWindow, '🔍': Search, '🏷': Tag,
  '🖼': Image, '📚': Library, '💧': Droplet, '💦': Droplets, '📺': Tv, '🔥': Flame, '🍳': CookingPot, '📖': BookOpen,
  '📔': NotebookPen, '🗂': FolderHeart, '📻': Radio, '👀': Eye, '✏️': Pencil, '🎨': Palette, '💬': MessageCircle, '🌅': Sunset,
  '✨': Sparkles, '✦': Sparkle, '✕': X, '🍦': IceCreamCone, '⛄': Snowflake, '🛝': FerrisWheel, '🪑': Armchair, '⏳': Hourglass,
  '💌': Mail, '🪪': IdCard, '🚚': Truck, '✈️': Plane, '⚙️': Settings, '🔨': Hammer, '🛏': BedDouble, '🛋': Sofa, '🏺': Amphora, '🪴': Sprout, '🧵': Scissors,
}

const strip = (e: string) => e.replace(/️/g, '')

export function hasIcon(e?: string) { return !!e && !!(MAP[e] ?? MAP[strip(e)]) }

export function Ico({ e, size = 18, className, style }: { e?: string; size?: number; className?: string; style?: React.CSSProperties }) {
  if (!e) return null
  const C = MAP[e] ?? MAP[strip(e)] ?? MAP[e + '️']
  if (!C) return <span aria-hidden className={className} style={style}>{e}</span>
  return <C size={size} strokeWidth={2.4} aria-hidden className={`ico ${className ?? ''}`} style={{ flex: 'none', ...style }} />
}
