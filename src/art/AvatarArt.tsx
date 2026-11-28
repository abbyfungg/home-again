import type { CSSProperties } from 'react'
import type { Avatar, Design, HairCut, LifeChapter } from '../types'

/**
 * Characters drawn by the team (line art from the Rekindle sketches), coloured in at runtime.
 * Each part = a line layer (the original strokes) + fill masks that are tinted underneath.
 * Coordinates are in the original sketch pixels of the body base (≈588 × 1084).
 */
export const SKINS = ['#FBE3D2', '#F3CBB0', '#DDA982', '#B9825E', '#8C5B3D', '#FFE9DC']
export const HAIRS = ['#5B3A2E', '#2E2622', '#9A6A4C', '#E8C27A', '#F09A6E', '#B79AE0', '#D8D2CC']
export const OUTFITS = ['#C9B3EE', '#F7B7C3', '#A8D8B9', '#A9CBEF', '#FFE08A', '#F5B58E', '#FFFFFF', '#7C8DB5']
export const EYES = ['#5B3A2E', '#3E6FB0', '#4E8F5A', '#7A5BB5', '#2E2622', '#B07A3A']

export const CHAPTER_SCALE: Record<LifeChapter, number> = { childhood: 0.8, teenage: 0.92, 'young-adult': 1, 'later-life': 1 }

const A = '/art/chars/'
type Part = { line: string; fill?: string; front?: string; back?: string; x: number; y: number; w: number; h: number }

const BASE: Record<'f' | 'm', { w: number; h: number; line: string; fill: string; sclera: string; iris: string }> = {
  f: { w: 588, h: 1084, line: A + 'base-f-line.png', fill: A + 'base-f-fill.png', sclera: A + 'base-f-sclera.png', iris: A + 'base-f-iris.png' },
  m: { w: 589, h: 1107, line: A + 'base-m-line.png', fill: A + 'base-m-fill.png', sclera: A + 'base-m-sclera.png', iris: A + 'base-m-iris.png' },
}

/** Hair placement relative to each body base (tuned by eye against the sketches). */
export const HAIR: Record<HairCut, Part & { name: string }> = {
  ponytail: { name: 'Ponytail', line: A + 'hair-ponytail-line.png', front: A + 'hair-ponytail-fill.png', x: 70, y: -36, w: 595 * 0.98, h: 420 * 0.98 },
  long: { name: 'Long', line: A + 'hair-long-line.png', back: A + 'hair-long-fill.png', front: A + 'hair-long-front.png', x: 56, y: -58, w: 447 * 1.07, h: 674 * 1.07 },
  curly: { name: 'Curly', line: A + 'hair-curly-line.png', back: A + 'hair-curly-fill.png', x: -40, y: -175, w: 558 * 1.2, h: 620 * 1.12 },
  spiky: { name: 'Spiky', line: A + 'hair-spiky-line.png', front: A + 'hair-spiky-fill.png', x: 60, y: -42, w: 457 * 1.03, h: 259 * 1.03 },
  part: { name: 'Middle part', line: A + 'hair-part-line.png', front: A + 'hair-part-fill.png', x: 64, y: -34, w: 445 * 1.03, h: 300 * 1.03 },
}

const OUTFIT: Record<'sweater' | 'tee', { name: string; line: string; top: string; bottom: string; f: Pos; m: Pos }> = {
  sweater: { name: 'Sweater & flares', line: A + 'outfit-sweater-line.png', top: A + 'outfit-sweater-top.png', bottom: A + 'outfit-sweater-bottom.png', f: { x: 86, y: 404, w: 421, h: 611 }, m: { x: 86, y: 416, w: 421, h: 640 } },
  tee: { name: 'Tee & shorts', line: A + 'outfit-tee-line.png', top: A + 'outfit-tee-top.png', bottom: A + 'outfit-tee-bottom.png', f: { x: 102, y: 404, w: 385, h: 560 }, m: { x: 102, y: 420, w: 385, h: 579 } },
}
type Pos = { x: number; y: number; w: number; h: number }
export const OUTFIT_STYLES = Object.entries(OUTFIT).map(([id, o]) => ({ id: id as 'sweater' | 'tee', name: o.name }))
export const HAIR_CUTS = Object.entries(HAIR).map(([id, h]) => ({ id: id as HairCut, name: h.name }))

const CUT_FROM_OLD: Record<Avatar['hairStyle'], HairCut> = { short: 'spiky', bob: 'ponytail', long: 'long', buns: 'ponytail', curly: 'curly' }

/** Fill in defaults for older saves / sample neighbours. */
export function resolveAvatar(a: Avatar) {
  const body = a.body ?? (a.hairStyle === 'short' ? 'm' : 'f')
  return {
    body,
    cut: a.cut ?? CUT_FROM_OLD[a.hairStyle] ?? 'ponytail',
    style: a.style ?? (body === 'm' ? 'tee' : 'sweater'),
    skin: a.skin,
    hair: a.hair,
    eyes: a.eyes ?? '#5B3A2E',
    top: a.top ?? a.outfit,
    bottom: a.bottom ?? '#7C8DB5',
  } as const
}

function Fill({ src, color, pos, base, image, cut }: { src: string; color: string; pos: Pos; base: { w: number; h: number }; image?: string; cut?: number }) {
  const style: CSSProperties = {
    clipPath: cut ? `inset(0 0 ${cut}% 0)` : undefined,
    position: 'absolute', left: `${(pos.x / base.w) * 100}%`, top: `${(pos.y / base.h) * 100}%`, width: `${(pos.w / base.w) * 100}%`, height: `${(pos.h / base.h) * 100}%`,
    background: image ? `url(${image}) center / 40% repeat, ${color}` : color,
    WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
  }
  return <div style={style} />
}
function Line({ src, pos, base, cut }: { src: string; pos: Pos; base: { w: number; h: number }; cut?: number }) {
  return <img src={src} alt="" draggable={false} style={{ clipPath: cut ? `inset(0 0 ${cut}% 0)` : undefined, position: 'absolute', left: `${(pos.x / base.w) * 100}%`, top: `${(pos.y / base.h) * 100}%`, width: `${(pos.w / base.w) * 100}%`, height: `${(pos.h / base.h) * 100}%`, pointerEvents: 'none' }} />
}

/** Hand-drawn character. `size` is the width in px; feet sit at the bottom edge. */
export function AvatarArt({ avatar, chapter = 'young-adult', walking, holding, eating = 0, design, size = 60, fill }: {
  avatar: Avatar; chapter?: LifeChapter; walking?: boolean; holding?: string; eating?: number; design?: Design; size?: number; fill?: boolean
}) {
  const a = resolveAvatar(avatar)
  const base = BASE[a.body]
  const hair = HAIR[a.cut]
  const outfit = OUTFIT[a.style]
  const op = outfit[a.body]
  const hairColor = chapter === 'later-life' ? '#D8D2CC' : a.hair
  const hp: Pos = hair
  // only the hair above the shoulders is drawn in front of the clothes
  const SHOULDER = 392
  const cut = Math.max(0, Math.min(100, ((hp.y + hp.h - SHOULDER) / hp.h) * 100))
  return (
    <div className={walking ? 'walk-bob' : 'idle-bob'} style={fill ? { position: 'relative', width: '100%', aspectRatio: `${base.w} / ${base.h}` } : { position: 'relative', width: size, height: (size * base.h) / base.w }} aria-hidden>
      {hair.back && <Fill src={hair.back} color={hairColor} pos={hp} base={base} />}
      {/* hair below the shoulders sits behind the body and clothes */}
      <Line src={hair.line} pos={hp} base={base} />
      <Fill src={base.fill} color={a.skin} pos={{ x: 0, y: 0, w: base.w, h: base.h }} base={base} />
      <Fill src={base.sclera} color="#FFFFFF" pos={{ x: 0, y: 0, w: base.w, h: base.h }} base={base} />
      <Fill src={base.iris} color={a.eyes} pos={{ x: 0, y: 0, w: base.w, h: base.h }} base={base} />
      <div className="blush" style={{ left: '22%', top: '25.5%' }} /><div className="blush" style={{ left: '66%', top: '25.5%' }} />
      <Line src={base.line} pos={{ x: 0, y: 0, w: base.w, h: base.h }} base={base} />
      <Fill src={outfit.bottom} color={a.bottom} pos={op} base={base} />
      <Fill src={outfit.top} color={a.top} pos={op} base={base} image={design?.dataUrl} />
      <Line src={outfit.line} pos={op} base={base} />
      {hair.front && <Fill src={hair.front} color={hairColor} pos={hp} base={base} cut={cut} />}
      <Line src={hair.line} pos={hp} base={base} cut={cut} />
      {(avatar.accessory === 'glasses' || chapter === 'later-life') && (
        <svg viewBox="0 0 588 1084" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <g fill="none" stroke="#3E2A22" strokeWidth={10}><circle cx="172" cy="222" r="52" /><circle cx="404" cy="222" r="52" /><path d="M224 222 q 64 -22 128 0" /></g>
        </svg>
      )}
      {holding && <Cone color={holding} bites={eating} />}
    </div>
  )
}

/** A little ice cream cone in the right hand; `bites` 0–3 eats the scoop away. */
function Cone({ color, bites }: { color: string; bites: number }) {
  const r = [44, 38, 28, 0][Math.min(3, bites)]
  return (
    <svg viewBox="0 0 120 200" style={{ position: 'absolute', right: '-14%', top: '50%', width: '34%', overflow: 'visible' }}>
      <path d="M38 80 L60 190 L82 80 Z" fill="#F2C98F" stroke="#3E2A22" strokeWidth="5" strokeLinejoin="round" />
      <path d="M46 96 l 26 26 M44 120 l 22 22 M70 92 l -26 30" stroke="#C99A5E" strokeWidth="4" />
      {r > 0 && <circle cx="60" cy={76 + (44 - r) * 0.7} r={r} fill={color} stroke="#3E2A22" strokeWidth="5" />}
      {bites >= 3 && <text x="60" y="70" textAnchor="middle" fontSize="40">✨</text>}
    </svg>
  )
}

/** Other people in the world: same art, different defaults. */
export function NPC({ look, size = 50, flip }: { look: Avatar; size?: number; flip?: boolean }) {
  return (
    <div style={{ transform: flip ? 'scaleX(-1)' : undefined }}>
      <AvatarArt avatar={look} size={size} />
    </div>
  )
}

export const DEFAULT_AVATAR: Avatar = { skin: SKINS[0], hair: HAIRS[0], hairStyle: 'bob', outfit: OUTFITS[0], accessory: 'none', body: 'f', cut: 'ponytail', style: 'sweater', eyes: EYES[0], top: OUTFITS[0], bottom: '#7C8DB5' }

export type { Design }
