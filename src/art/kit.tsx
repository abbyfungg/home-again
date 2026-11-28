import { useId, type ReactNode } from 'react'
import { patternById, type Motif } from '../data/patterns'
import type { Design } from '../types'

export const INK = '#6B4F3A'

/** Shared hand-drawn stroke style. Non-scaling so every object has the same pencil line weight. */
export const S = {
  stroke: INK,
  strokeWidth: 2,
  vectorEffect: 'non-scaling-stroke' as const,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
}
export const S1 = { ...S, strokeWidth: 1.4 }
export const NS = { stroke: 'none' }

export function shade(hex: string, amt: number): string {
  const h = hex.replace('#', '')
  if (h.length !== 6) return hex
  const n = parseInt(h, 16)
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  if (amt < 0) {
    r = Math.round(r * (1 + amt)); g = Math.round(g * (1 + amt)); b = Math.round(b * (1 + amt))
  } else {
    r = Math.round(r + (255 - r) * amt); g = Math.round(g + (255 - g) * amt); b = Math.round(b + (255 - b) * amt)
  }
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')
}

export const useSvgId = (p = 'u') => p + useId().replace(/[^a-zA-Z0-9]/g, '')

function MotifTile({ motif, base, ink, s }: { motif: Motif; base: string; ink: string; s: number }) {
  const h = s / 2
  switch (motif) {
    case 'plain':
      return <rect width={s} height={s} fill={base} />
    case 'stripes':
      return (<><rect width={s} height={s} fill={base} /><rect width={s * 0.33} height={s} fill={ink} opacity={0.8} /></>)
    case 'gingham':
      return (<><rect width={s} height={s} fill={base} /><rect width={h} height={s} fill={ink} opacity={0.45} /><rect width={s} height={h} fill={ink} opacity={0.45} /></>)
    case 'dots':
      return (<><rect width={s} height={s} fill={base} /><circle cx={h / 2} cy={h / 2} r={s * 0.1} fill={ink} /><circle cx={h * 1.5} cy={h * 1.5} r={s * 0.1} fill={ink} /></>)
    case 'stars':
      return (<><rect width={s} height={s} fill={base} /><path d={star(h * 0.6, h * 0.6, s * 0.16)} fill={ink} /><circle cx={h * 1.5} cy={h * 1.45} r={s * 0.04} fill={ink} /><path d={star(h * 1.55, h * 0.4, s * 0.07)} fill={ink} opacity={0.8} /></>)
    case 'floral':
      return (<><rect width={s} height={s} fill={base} />{flower(h * 0.6, h * 0.6, s * 0.13, ink)}{flower(h * 1.5, h * 1.5, s * 0.1, ink)}<circle cx={h * 1.5} cy={h * 0.5} r={s * 0.03} fill={shade(ink, -0.25)} /></>)
    case 'hearts':
      return (<><rect width={s} height={s} fill={base} /><path d={heart(h * 0.6, h * 0.6, s * 0.15)} fill={ink} /><path d={heart(h * 1.5, h * 1.5, s * 0.1)} fill={ink} opacity={0.7} /></>)
    case 'clouds':
      return (<><rect width={s} height={s} fill={base} /><g fill={ink}><circle cx={s * 0.25} cy={s * 0.3} r={s * 0.09} /><circle cx={s * 0.36} cy={s * 0.26} r={s * 0.11} /><circle cx={s * 0.47} cy={s * 0.31} r={s * 0.08} /><circle cx={s * 0.75} cy={s * 0.78} r={s * 0.07} /><circle cx={s * 0.84} cy={s * 0.75} r={s * 0.09} /></g></>)
    case 'plaid':
      return (<><rect width={s} height={s} fill={base} /><rect y={s * 0.2} width={s} height={s * 0.18} fill={ink} opacity={0.55} /><rect x={s * 0.2} width={s * 0.18} height={s} fill={ink} opacity={0.55} /><rect y={s * 0.7} width={s} height={s * 0.05} fill={shade(base, 0.4)} /><rect x={s * 0.7} width={s * 0.05} height={s} fill={shade(base, 0.4)} /></>)
    case 'waves':
      return (<><rect width={s} height={s} fill={base} /><path d={`M0 ${h} q ${s / 4} ${-s / 5} ${h} 0 t ${h} 0`} stroke={ink} strokeWidth={s * 0.08} fill="none" /></>)
    case 'leaves':
      return (<><rect width={s} height={s} fill={base} /><path d={`M${h * 0.4} ${h * 1.2} q ${h * 0.1} ${-h * 0.9} ${h * 0.8} ${-h * 0.9} q ${-h * 0.1} ${h * 0.8} ${-h * 0.8} ${h * 0.9}z`} fill={ink} opacity={0.8} /><path d={`M${h * 1.2} ${s * 0.95} q ${h * 0.1} ${-h * 0.7} ${h * 0.6} ${-h * 0.7} q 0 ${h * 0.6} ${-h * 0.6} ${h * 0.7}z`} fill={ink} opacity={0.55} /></>)
    case 'checker':
      return (<><rect width={s} height={s} fill={base} /><rect width={h} height={h} fill={ink} /><rect x={h} y={h} width={h} height={h} fill={ink} /></>)
    case 'planks':
      return (<><rect width={s} height={s} fill={base} /><rect y={h - 0.5} width={s} height={1.2} fill={ink} /><rect y={s - 0.6} width={s} height={1.2} fill={ink} /><rect x={s * 0.6} y={0} width={1.2} height={h} fill={ink} /><rect x={s * 0.15} y={h} width={1.2} height={h} fill={ink} /><path d={`M${s * 0.1} ${h * 0.5} q ${s * 0.2} -2 ${s * 0.4} 0`} stroke={shade(base, -0.12)} fill="none" strokeWidth={0.8} /></>)
    case 'tatami':
      return (<><rect width={s} height={s} fill={base} /><rect width={s} height={s * 0.06} fill={shade(ink, -0.3)} />{[0.2, 0.35, 0.5, 0.65, 0.8].map((y) => <rect key={y} y={s * y} width={s} height={0.6} fill={ink} />)}</>)
    case 'terrazzo':
      return (<><rect width={s} height={s} fill={base} /><circle cx={s * 0.2} cy={s * 0.3} r={s * 0.05} fill={ink} /><circle cx={s * 0.7} cy={s * 0.2} r={s * 0.035} fill="#8FD18A" /><circle cx={s * 0.5} cy={s * 0.7} r={s * 0.045} fill="#FFD35A" /><circle cx={s * 0.85} cy={s * 0.8} r={s * 0.03} fill={ink} /><circle cx={s * 0.15} cy={s * 0.85} r={s * 0.03} fill="#6CC6EB" /></>)
    case 'scallop':
      return (<><rect width={s} height={s} fill={base} /><path d={`M0 ${h} a ${h / 2} ${h / 2} 0 0 0 ${h} 0 a ${h / 2} ${h / 2} 0 0 0 ${h} 0`} stroke={ink} strokeWidth={s * 0.07} fill="none" /></>)
  }
}

export function star(cx: number, cy: number, r: number) {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 === 0 ? r : r * 0.45
    d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(2) + ' ' + (cy + Math.sin(a) * rr).toFixed(2)
  }
  return d + 'Z'
}
export function heart(cx: number, cy: number, r: number) {
  return `M${cx} ${cy + r * 0.8} C ${cx - r * 1.4} ${cy - r * 0.2} ${cx - r * 0.6} ${cy - r * 1.2} ${cx} ${cy - r * 0.35} C ${cx + r * 0.6} ${cy - r * 1.2} ${cx + r * 1.4} ${cy - r * 0.2} ${cx} ${cy + r * 0.8}Z`
}
export function flower(cx: number, cy: number, r: number, c: string): ReactNode {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={cx + Math.cos((a * Math.PI) / 180) * r} cy={cy + Math.sin((a * Math.PI) / 180) * r} r={r * 0.7} fill={c} />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.55} fill="#FFD35A" />
    </g>
  )
}

/**
 * Renders an SVG <pattern> for a texture: either a preset ("p:<id>") or a player's own drawing.
 */
export function TextureDef({ id, textureId, design, size, fallback }: { id: string; textureId?: string; design?: Design; size: number; fallback: string }) {
  if (design) {
    return (
      <pattern id={id} patternUnits="userSpaceOnUse" width={size} height={size}>
        <image href={design.dataUrl} width={size} height={size} preserveAspectRatio="none" />
      </pattern>
    )
  }
  const preset = textureId?.startsWith('p:') ? patternById(textureId.slice(2)) : undefined
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" width={size} height={size}>
      {preset ? <MotifTile motif={preset.motif} base={preset.base} ink={preset.ink} s={size} /> : <rect width={size} height={size} fill={fallback} />}
    </pattern>
  )
}

export function PresetSwatch({ presetId, size = 40 }: { presetId: string; size?: number }) {
  const p = patternById(presetId)
  if (!p) return null
  const id = `sw-${presetId}`
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: 'block', borderRadius: 8 }}>
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width={20} height={20}>
          <MotifTile motif={p.motif} base={p.base} ink={p.ink} s={20} />
        </pattern>
      </defs>
      <rect width={40} height={40} fill={`url(#${id})`} />
    </svg>
  )
}

/** Global SVG filters (hand-drawn wobble, soft paper grain). Mounted once. */
export function GlobalDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        <filter id="wobble" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="sketch" x="-4%" y="-8%" width="108%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="clay" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="h" />
          <feDiffuseLighting in="h" surfaceScale="3.2" diffuseConstant="1" lightingColor="#FFFFFF" result="d">
            <feDistantLight azimuth="225" elevation="58" />
          </feDiffuseLighting>
          <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1" k2="0.2" k3="0" k4="0" result="lit" />
          <feSpecularLighting in="h" surfaceScale="3.2" specularConstant="0.5" specularExponent="22" lightingColor="#FFF4DC" result="s">
            <feDistantLight azimuth="225" elevation="52" />
          </feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
          <feComposite in="lit" in2="s2" operator="arithmetic" k1="0" k2="1" k3="0.45" k4="0" />
        </filter>
        <filter id="pencil" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="2" result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.33  0 0 0 0 0.28  0 0 0 0 0.25  0 0 0 0.09 0" result="g2" />
          <feComposite in="g2" in2="SourceGraphic" operator="in" result="g3" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="g3" /></feMerge>
        </filter>
      </defs>
    </svg>
  )
}
