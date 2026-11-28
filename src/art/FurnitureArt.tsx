import type { ReactNode } from 'react'
import { S, S1, shade, star, heart, flower, INK } from './kit'
import type { Weather } from '../types'
import { SkyScene } from './SkyScene'

export type ArtProps = {
  color: string
  fabric: string
  on: boolean
  weather: Weather
  regionId: string
  /** true when the item has a texture chosen (preset or drawing) */
  textured?: boolean
  /** a player's drawing used as a full image (posters) */
  imageUrl?: string
}

const shadow = (cx: number, cy: number, rx: number, ry = 3) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#6B4F3A" opacity={0.16} />

/** Each drawing lives in a 100-wide viewBox; height comes from the furniture definition. */
export const ART: Record<string, (p: ArtProps) => ReactNode> = {
  bed: ({ color, fabric }) => (
    <g>
      {shadow(50, 59, 48)}
      <rect x="4" y="6" width="16" height="50" rx="5" fill={color} {...S} />
      <circle cx="12" cy="6" r="5" fill={shade(color, -0.1)} {...S} />
      <rect x="82" y="22" width="14" height="34" rx="4" fill={color} {...S} />
      <circle cx="89" cy="22" r="4" fill={shade(color, -0.1)} {...S} />
      <rect x="14" y="30" width="76" height="16" rx="5" fill="#FFFBF0" {...S} />
      <path d="M22 22 q -2 -8 8 -9 l 16 0 q 9 1 7 9 q -1 6 -8 6 l -16 0 q -7 0 -7 -6z" fill="#FFFDF8" {...S} />
      <path d="M28 18 q 8 3 18 0" fill="none" {...S1} opacity={0.5} />
      <path d="M46 26 q 0 -4 6 -4 l 36 0 q 6 0 6 6 l 0 18 q 0 6 -6 6 l -48 0 q -4 0 -4 -4z" fill={fabric} {...S} />
      <path d="M46 34 q 22 4 48 0" fill="none" {...S1} opacity={0.35} />
      <rect x="10" y="46" width="82" height="7" rx="3" fill={shade(color, -0.15)} {...S} />
      <rect x="12" y="52" width="5" height="6" fill={shade(color, -0.3)} {...S1} />
      <rect x="85" y="52" width="5" height="6" fill={shade(color, -0.3)} {...S1} />
    </g>
  ),
  bunkbed: ({ color, fabric }) => (
    <g>
      {shadow(50, 116, 48)}
      <rect x="6" y="4" width="8" height="112" rx="3" fill={color} {...S} />
      <rect x="86" y="4" width="8" height="112" rx="3" fill={color} {...S} />
      {[30, 88].map((y) => (
        <g key={y}>
          <rect x="10" y={y} width="80" height="10" rx="3" fill={shade(color, -0.12)} {...S} />
          <path d={`M14 ${y} q 0 -10 10 -10 l 8 0 q 6 0 6 6 l 0 4z`} fill="#FFFDF8" {...S} />
          <path d={`M36 ${y} q 0 -12 8 -12 l 38 0 q 6 0 6 6 l 0 6z`} fill={fabric} {...S} />
        </g>
      ))}
      <rect x="10" y="10" width="80" height="5" rx="2" fill={shade(color, 0.15)} {...S1} />
      <g {...S1}>
        <line x1="70" y1="40" x2="70" y2="88" /><line x1="80" y1="40" x2="80" y2="88" />
        {[50, 62, 74].map((y) => <line key={y} x1="70" y1={y} x2="80" y2={y} />)}
      </g>
      <path d={star(24, 56, 4)} fill="#FFD35A" {...S1} />
    </g>
  ),
  nightstand: ({ color }) => (
    <g>
      {shadow(50, 98, 42)}
      <rect x="8" y="20" width="84" height="66" rx="6" fill={color} {...S} />
      <rect x="4" y="14" width="92" height="10" rx="4" fill={shade(color, 0.15)} {...S} />
      <rect x="16" y="32" width="68" height="20" rx="4" fill={shade(color, 0.1)} {...S1} />
      <rect x="16" y="58" width="68" height="20" rx="4" fill={shade(color, 0.1)} {...S1} />
      <circle cx="50" cy="42" r="3" fill={INK} /><circle cx="50" cy="68" r="3" fill={INK} />
      <rect x="14" y="86" width="8" height="12" fill={shade(color, -0.25)} {...S1} />
      <rect x="78" y="86" width="8" height="12" fill={shade(color, -0.25)} {...S1} />
      <rect x="58" y="2" width="14" height="12" rx="2" fill="#A6E1F5" opacity={0.8} {...S1} />
    </g>
  ),
  wardrobe: ({ color }) => (
    <g>
      {shadow(50, 158, 46)}
      <path d="M10 12 q 40 -14 80 0 l 0 6 l -80 0z" fill={shade(color, -0.1)} {...S} />
      <rect x="8" y="18" width="84" height="132" rx="5" fill={color} {...S} />
      <rect x="14" y="24" width="34" height="118" rx="4" fill={shade(color, 0.12)} {...S1} />
      <rect x="52" y="24" width="34" height="118" rx="4" fill={shade(color, 0.12)} {...S1} />
      <path d="M22 40 q 9 -8 18 0 l 0 30 q -9 6 -18 0z" fill={shade(color, 0.3)} {...S1} />
      <path d="M60 40 q 9 -8 18 0 l 0 30 q -9 6 -18 0z" fill={shade(color, 0.3)} {...S1} />
      <circle cx="45" cy="86" r="2.6" fill={INK} /><circle cx="55" cy="86" r="2.6" fill={INK} />
      <rect x="12" y="150" width="8" height="9" fill={shade(color, -0.3)} {...S1} />
      <rect x="80" y="150" width="8" height="9" fill={shade(color, -0.3)} {...S1} />
    </g>
  ),
  dresser: ({ color }) => (
    <g>
      {shadow(50, 76, 46)}
      <rect x="6" y="10" width="88" height="58" rx="5" fill={color} {...S} />
      <rect x="2" y="6" width="96" height="8" rx="3" fill={shade(color, 0.15)} {...S} />
      {[18, 34, 50].map((y) => (
        <g key={y}>
          <rect x="12" y={y} width="76" height="13" rx="3" fill={shade(color, 0.12)} {...S1} />
          <rect x="44" y={y + 5} width="12" height="3" rx="1.5" fill={INK} />
        </g>
      ))}
      <rect x="10" y="68" width="7" height="8" fill={shade(color, -0.3)} {...S1} />
      <rect x="83" y="68" width="7" height="8" fill={shade(color, -0.3)} {...S1} />
    </g>
  ),
  desk: ({ color }) => (
    <g>
      {shadow(50, 61, 47)}
      <rect x="2" y="16" width="96" height="7" rx="3" fill={shade(color, 0.12)} {...S} />
      <rect x="62" y="23" width="32" height="34" rx="3" fill={color} {...S} />
      <rect x="66" y="28" width="24" height="10" rx="2" fill={shade(color, 0.15)} {...S1} />
      <rect x="66" y="42" width="24" height="10" rx="2" fill={shade(color, 0.15)} {...S1} />
      <circle cx="78" cy="33" r="1.8" fill={INK} /><circle cx="78" cy="47" r="1.8" fill={INK} />
      <rect x="6" y="23" width="5" height="37" fill={shade(color, -0.15)} {...S} />
      <rect x="62" y="57" width="32" height="3" fill={shade(color, -0.2)} {...S1} />
      <rect x="20" y="10" width="20" height="6" rx="1" fill="#FFF6E3" {...S1} transform="rotate(-4 30 13)" />
      <rect x="22" y="6" width="16" height="5" rx="1" fill="#FFAFAE" {...S1} transform="rotate(-4 30 9)" />
      <rect x="46" y="9" width="4" height="7" rx="1" fill="#8FD18A" {...S1} />
      <line x1="47" y1="9" x2="45" y2="2" {...S1} /><line x1="49" y1="9" x2="51" y2="3" {...S1} />
    </g>
  ),
  chair: ({ color }) => (
    <g>
      {shadow(50, 148, 40)}
      <rect x="14" y="8" width="72" height="12" rx="5" fill={color} {...S} />
      <rect x="20" y="20" width="8" height="58" fill={shade(color, -0.08)} {...S1} />
      <rect x="46" y="20" width="8" height="58" fill={shade(color, -0.08)} {...S1} />
      <rect x="72" y="20" width="8" height="58" fill={shade(color, -0.08)} {...S1} />
      <rect x="8" y="76" width="84" height="12" rx="5" fill={shade(color, 0.1)} {...S} />
      <rect x="14" y="88" width="8" height="58" fill={shade(color, -0.15)} {...S1} />
      <rect x="78" y="88" width="8" height="58" fill={shade(color, -0.15)} {...S1} />
      <line x1="22" y1="120" x2="78" y2="120" {...S1} />
    </g>
  ),
  bookshelf: ({ color }) => {
    const books = ['#F5875F', '#6CC6EB', '#FFD35A', '#8FD18A', '#D9A8F0', '#FFAFAE', '#4FB36F']
    return (
      <g>
        {shadow(50, 143, 46)}
        <rect x="6" y="4" width="88" height="138" rx="4" fill={color} {...S} />
        <rect x="12" y="10" width="76" height="126" fill={shade(color, -0.25)} {...S1} />
        {[0, 1, 2, 3].map((r) => {
          const y = 10 + r * 32
          return (
            <g key={r}>
              {Array.from({ length: 6 }).map((_, i) => {
                const bh = 18 + ((i * 7 + r * 3) % 9)
                const x = 15 + i * 11 + (r % 2) * 2
                if ((i + r) % 5 === 4) return <circle key={i} cx={x + 4} cy={y + 24} r="5" fill="#FFF6E3" {...S1} />
                return <rect key={i} x={x} y={y + 30 - bh} width="9" height={bh} rx="1" fill={books[(i + r * 2) % books.length]} {...S1} transform={i === 5 ? `rotate(12 ${x} ${y + 30})` : undefined} />
              })}
              <rect x="10" y={y + 30} width="80" height="4" fill={shade(color, 0.1)} {...S1} />
            </g>
          )
        })}
      </g>
    )
  },
  armchair: ({ color, fabric }) => (
    <g>
      {shadow(50, 86, 46)}
      <path d="M16 46 q -2 -38 34 -40 q 36 2 34 40z" fill={fabric} {...S} />
      <rect x="18" y="48" width="64" height="18" rx="6" fill={fabric} {...S} />
      <rect x="4" y="36" width="20" height="40" rx="9" fill={shade(color, 0)} {...S} />
      <rect x="76" y="36" width="20" height="40" rx="9" fill={shade(color, 0)} {...S} />
      <rect x="18" y="64" width="64" height="12" rx="4" fill={shade(color, -0.1)} {...S} />
      <rect x="12" y="76" width="6" height="10" fill={INK} /><rect x="82" y="76" width="6" height="10" fill={INK} />
    </g>
  ),
  sofa: ({ color, fabric }) => (
    <g>
      {shadow(50, 50, 48)}
      <rect x="10" y="4" width="80" height="26" rx="8" fill={shade(color, -0.05)} {...S} />
      <rect x="14" y="10" width="34" height="20" rx="6" fill={fabric} {...S1} />
      <rect x="52" y="10" width="34" height="20" rx="6" fill={fabric} {...S1} />
      <rect x="12" y="28" width="76" height="12" rx="5" fill={shade(color, 0.1)} {...S} />
      <rect x="2" y="16" width="14" height="28" rx="6" fill={color} {...S} />
      <rect x="84" y="16" width="14" height="28" rx="6" fill={color} {...S} />
      <rect x="8" y="44" width="5" height="6" fill={INK} /><rect x="87" y="44" width="5" height="6" fill={INK} />
    </g>
  ),
  coffeetable: ({ color }) => (
    <g>
      {shadow(50, 43, 44)}
      <ellipse cx="50" cy="12" rx="46" ry="9" fill={shade(color, 0.15)} {...S} />
      <path d="M4 12 l 0 6 q 46 16 92 0 l 0 -6" fill={color} {...S} />
      <rect x="14" y="20" width="6" height="22" fill={shade(color, -0.2)} {...S1} />
      <rect x="80" y="20" width="6" height="22" fill={shade(color, -0.2)} {...S1} />
      <rect x="36" y="4" width="18" height="6" rx="1" fill="#FFAFAE" {...S1} />
      <path d="M62 8 l 0 -5 l 10 0 l 0 5 q -5 3 -10 0z" fill="#FFF6E3" {...S1} />
    </g>
  ),
  diningtable: ({ color, fabric }) => (
    <g>
      {shadow(50, 53, 46)}
      <path d="M4 14 l 92 0 l -4 22 q -42 8 -84 0z" fill={fabric} {...S} />
      <rect x="2" y="10" width="96" height="6" rx="3" fill={shade(color, 0.15)} {...S} />
      <rect x="12" y="34" width="6" height="18" fill={color} {...S1} />
      <rect x="82" y="34" width="6" height="18" fill={color} {...S1} />
      <ellipse cx="34" cy="9" rx="10" ry="3" fill="#FFF6E3" {...S1} />
      <path d="M58 9 l 2 -7 l 10 0 l 2 7z" fill="#FFD35A" {...S1} />
      <path className="steam" d="M64 0 q -2 -4 1 -7" fill="none" {...S1} opacity={0.4} />
    </g>
  ),
  floorlamp: ({ color, on }) => (
    <g>
      {on && <ellipse cx="50" cy="40" rx="90" ry="60" fill="#FFE3A3" opacity={0.35} className="glow" />}
      {shadow(50, 268, 30, 4)}
      <path d="M20 46 l 14 -40 l 32 0 l 14 40z" fill={on ? shade(color, 0.35) : color} {...S} />
      <path d="M26 30 q 24 4 48 0" fill="none" {...S1} opacity={0.4} />
      <rect x="47" y="46" width="6" height="212" fill={INK} />
      <ellipse cx="50" cy="262" rx="22" ry="6" fill={shade(color, -0.3)} {...S} />
    </g>
  ),
  desklamp: ({ color, on }) => (
    <g>
      {on && <ellipse cx="62" cy="50" rx="60" ry="40" fill="#FFE3A3" opacity={0.35} className="glow" />}
      {shadow(40, 108, 34, 3)}
      <path d="M40 20 l 30 -14 l 20 26 q -20 14 -36 4z" fill={color} {...S} />
      {on && <ellipse cx="72" cy="34" rx="12" ry="5" fill="#FFF1C9" />}
      <path d="M50 30 l -20 36 l 16 32" fill="none" stroke={INK} strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      <ellipse cx="40" cy="102" rx="28" ry="7" fill={shade(color, -0.2)} {...S} />
    </g>
  ),
  fairylights: ({ color, on }) => (
    <g>
      <path d="M2 4 q 24 22 48 4 q 24 -18 48 6" fill="none" {...S1} />
      {[8, 18, 28, 38, 50, 62, 72, 82, 92].map((x, i) => {
        const y = x < 50 ? 4 + Math.sin((x / 50) * Math.PI) * 14 : 8 + Math.sin(((x - 50) / 50) * Math.PI) * -6 + (x - 50) * 0.12
        return (
          <g key={x} className={on ? 'twinkle' : ''} style={{ animationDelay: `${i * 0.3}s` }}>
            <line x1={x} y1={y} x2={x} y2={y + 3} {...S1} />
            {on && <circle cx={x} cy={y + 6} r="6.5" fill="#FFE9A8" opacity={0.45} />}
            <circle cx={x} cy={y + 6} r="3.2" fill={on ? '#FFFBEA' : shade(color, -0.1)} stroke={on ? '#F5D98A' : '#6B4F3A'} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          </g>
        )
      })}
    </g>
  ),
  lantern: ({ color, on }) => (
    <g>
      <line x1="50" y1="0" x2="50" y2="60" {...S1} />
      {on && <circle cx="50" cy="100" r="50" fill="#FFE3A3" opacity={0.3} className="glow" />}
      <ellipse cx="50" cy="100" rx="40" ry="38" fill={on ? shade(color, 0.3) : color} {...S} />
      {[78, 92, 108, 122].map((y) => <path key={y} d={`M14 ${y} q 36 8 72 0`} fill="none" {...S1} opacity={0.4} />)}
      <rect x="40" y="58" width="20" height="6" rx="2" fill={INK} />
      <rect x="40" y="136" width="20" height="5" rx="2" fill={INK} />
    </g>
  ),
  rug: ({ fabric, color }) => (
    <g>
      <ellipse cx="50" cy="17" rx="49" ry="16" fill={shade(color, -0.1)} {...S} />
      <ellipse cx="50" cy="16" rx="44" ry="13" fill={fabric} {...S1} />
      <ellipse cx="50" cy="16" rx="30" ry="8" fill="none" {...S1} opacity={0.35} strokeDasharray="3 4" />
    </g>
  ),
  clock: ({ color }) => (
    <g>
      <circle cx="50" cy="50" r="44" fill={color} {...S} />
      <circle cx="50" cy="50" r="34" fill="#FFFDF8" {...S1} />
      {[0, 90, 180, 270].map((a) => <circle key={a} cx={50 + Math.cos((a * Math.PI) / 180) * 27} cy={50 + Math.sin((a * Math.PI) / 180) * 27} r="2.5" fill={INK} />)}
      <line x1="50" y1="50" x2="50" y2="30" stroke={INK} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <g className="spin-slow" style={{ transformOrigin: '50px 50px' }}><line x1="50" y1="50" x2="68" y2="50" stroke={INK} strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke" /></g>
      <circle cx="50" cy="50" r="3.5" fill="#F5875F" />
    </g>
  ),
  vase: ({ color }) => (
    <g>
      {shadow(50, 148, 36)}
      <g className="sway" style={{ transformOrigin: '50px 80px' }}>
        <path d="M50 80 q -6 -30 -24 -46" fill="none" stroke="#4FB36F" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <path d="M50 80 q 2 -40 6 -60" fill="none" stroke="#4FB36F" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <path d="M50 80 q 10 -30 26 -40" fill="none" stroke="#4FB36F" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        {flower(26, 32, 7, '#FFAFAE')}{flower(56, 18, 8, '#D9A8F0')}{flower(76, 38, 7, '#FFF6E3')}
      </g>
      <path d="M30 84 q 0 -6 8 -6 l 24 0 q 8 0 8 6 q 14 30 -6 62 l -28 0 q -20 -32 -6 -62z" fill={color} {...S} />
      <path d="M32 106 q 18 6 36 0" fill="none" stroke="#FFF6E3" strokeWidth={3} vectorEffect="non-scaling-stroke" opacity={0.6} />
    </g>
  ),
  teddy: ({ color }) => (
    <g>
      {shadow(50, 108, 40)}
      <circle cx="24" cy="18" r="13" fill={color} {...S} /><circle cx="76" cy="18" r="13" fill={color} {...S} />
      <circle cx="24" cy="18" r="6" fill={shade(color, 0.3)} /><circle cx="76" cy="18" r="6" fill={shade(color, 0.3)} />
      <ellipse cx="50" cy="80" rx="34" ry="28" fill={color} {...S} />
      <ellipse cx="50" cy="84" rx="18" ry="16" fill={shade(color, 0.3)} {...S1} />
      <ellipse cx="18" cy="98" rx="14" ry="10" fill={color} {...S} /><ellipse cx="82" cy="98" rx="14" ry="10" fill={color} {...S} />
      <circle cx="50" cy="38" r="28" fill={color} {...S} />
      <ellipse cx="50" cy="46" rx="12" ry="9" fill={shade(color, 0.35)} {...S1} />
      <circle cx="39" cy="34" r="3" fill={INK} /><circle cx="61" cy="34" r="3" fill={INK} />
      <ellipse cx="50" cy="43" rx="4" ry="3" fill={INK} />
      <path d="M46 50 q 4 3 8 0" fill="none" {...S1} />
      <path d="M38 66 l 12 6 l 12 -6 l -2 10 l -10 -4 l -10 4z" fill="#F5875F" {...S1} />
      <circle cx="31" cy="44" r="4" fill="#FFAFAE" opacity={0.7} /><circle cx="69" cy="44" r="4" fill="#FFAFAE" opacity={0.7} />
    </g>
  ),
  radio: ({ color, on }) => (
    <g>
      {shadow(50, 73, 46)}
      <path d="M26 16 q 24 -22 48 0" fill="none" stroke={INK} strokeWidth={3} vectorEffect="non-scaling-stroke" />
      <rect x="4" y="16" width="92" height="54" rx="10" fill={color} {...S} />
      <circle cx="24" cy="44" r="15" fill={shade(color, -0.3)} {...S} />
      <circle cx="76" cy="44" r="15" fill={shade(color, -0.3)} {...S} />
      {[24, 76].map((cx) => [0, 1, 2].map((r) => <circle key={cx + '' + r} cx={cx} cy={44} r={4 + r * 4} fill="none" stroke="#FFF6E3" strokeWidth={0.8} opacity={0.5} />))}
      <rect x="40" y="26" width="20" height="14" rx="2" fill="#FFF6E3" {...S1} />
      <g className={on ? 'spin' : ''} style={{ transformOrigin: '45px 33px' }}><circle cx="45" cy="33" r="3" fill="none" {...S1} /><line x1="45" y1="30" x2="45" y2="36" {...S1} /></g>
      <g className={on ? 'spin' : ''} style={{ transformOrigin: '55px 33px' }}><circle cx="55" cy="33" r="3" fill="none" {...S1} /><line x1="55" y1="30" x2="55" y2="36" {...S1} /></g>
      <rect x="42" y="48" width="5" height="8" rx="1" fill="#FFD35A" {...S1} /><rect x="53" y="48" width="5" height="8" rx="1" fill="#8FD18A" {...S1} />
      {on && <circle cx="50" cy="62" r="2.5" fill="#FFD35A" className="twinkle" />}
      {on && <g className="notes"><text x="80" y="10" fontSize="14" fill={INK}>♪</text><text x="10" y="8" fontSize="11" fill={INK}>♫</text></g>}
    </g>
  ),
  photo: ({ color }) => (
    <g>
      <rect x="8" y="6" width="84" height="108" rx="4" fill={color} {...S} />
      <rect x="18" y="16" width="64" height="74" fill="#A6E1F5" {...S1} />
      <circle cx="66" cy="32" r="7" fill="#FFD35A" />
      <path d="M18 76 q 20 -24 36 -6 q 12 -12 28 2 l 0 18 l -64 0z" fill="#8FD18A" {...S1} />
      <circle cx="38" cy="66" r="6" fill="#FFAFAE" {...S1} /><circle cx="54" cy="64" r="7" fill="#F2CFA5" {...S1} />
      <rect x="18" y="94" width="64" height="12" fill="#FFFDF8" />
      <path d="M26 100 q 6 -3 10 0 t 10 0" fill="none" {...S1} opacity={0.5} />
    </g>
  ),
  books: () => (
    <g>
      {shadow(50, 68, 44)}
      <rect x="8" y="50" width="84" height="16" rx="3" fill="#6CC6EB" {...S} />
      <rect x="14" y="34" width="72" height="16" rx="3" fill="#FFD35A" {...S} transform="rotate(-3 50 42)" />
      <rect x="10" y="18" width="78" height="16" rx="3" fill="#F5875F" {...S} transform="rotate(2 50 26)" />
      <rect x="20" y="4" width="60" height="14" rx="3" fill="#8FD18A" {...S} transform="rotate(-5 50 11)" />
      <line x1="14" y1="58" x2="86" y2="58" stroke="#FFF6E3" strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </g>
  ),
  blocks: () => (
    <g>
      {shadow(50, 58, 46)}
      <rect x="4" y="28" width="30" height="30" rx="3" fill="#F5875F" {...S} />
      <rect x="36" y="28" width="30" height="30" rx="3" fill="#6CC6EB" {...S} />
      <rect x="20" y="0" width="30" height="28" rx="3" fill="#FFD35A" {...S} transform="rotate(6 35 14)" />
      <path d="M70 58 l 13 -30 l 13 30z" fill="#8FD18A" {...S} />
      <text x="13" y="51" fontSize="18" fontFamily="Fredoka" fontWeight="700" fill="#FFF6E3">A</text>
      <text x="44" y="51" fontSize="18" fontFamily="Fredoka" fontWeight="700" fill="#FFF6E3">B</text>
      <text x="29" y="22" fontSize="16" fontFamily="Fredoka" fontWeight="700" fill={INK} transform="rotate(6 35 14)">C</text>
    </g>
  ),
  schoolbag: ({ color }) => (
    <g>
      {shadow(50, 98, 40)}
      <path d="M34 20 q 0 -14 16 -14 q 16 0 16 14" fill="none" stroke={INK} strokeWidth={3} vectorEffect="non-scaling-stroke" />
      <rect x="12" y="18" width="76" height="78" rx="18" fill={color} {...S} />
      <path d="M12 44 q 38 -22 76 0" fill={shade(color, -0.12)} {...S} />
      <rect x="28" y="60" width="44" height="26" rx="8" fill={shade(color, 0.2)} {...S1} />
      <rect x="46" y="40" width="8" height="12" rx="2" fill="#FFD35A" {...S1} />
      <path d={star(50, 73, 6)} fill="#FFD35A" {...S1} />
    </g>
  ),
  guitar: ({ color }) => (
    <g>
      {shadow(50, 248, 34)}
      <rect x="44" y="6" width="12" height="26" rx="3" fill={shade(color, -0.4)} {...S} />
      <rect x="46" y="30" width="8" height="110" fill={shade(color, -0.3)} {...S1} />
      <path d="M50 120 q -40 0 -38 44 q -14 18 -2 50 q 14 32 40 32 q 26 0 40 -32 q 12 -32 -2 -50 q 2 -44 -38 -44z" fill={color} {...S} />
      <circle cx="50" cy="178" r="13" fill={INK} />
      <rect x="38" y="214" width="24" height="6" rx="2" fill={shade(color, -0.4)} />
      {[46, 49, 52, 55].map((x) => <line key={x} x1={x} y1="20" x2={x} y2="216" stroke="#FFF6E3" strokeWidth={0.6} />)}
    </g>
  ),
  snacks: () => (
    <g>
      {shadow(50, 68, 46)}
      <path d="M6 20 l 6 -8 l 40 0 l 6 8 l -4 46 l -44 0z" fill="#FFD35A" {...S} />
      <ellipse cx="32" cy="42" rx="12" ry="9" fill="#F5875F" {...S1} />
      <text x="25" y="46" fontSize="10" fontFamily="Caveat" fontWeight="700" fill="#FFF6E3">yum!</text>
      <path d="M60 34 l 32 0 l -4 32 l -24 0z" fill="#FFF6E3" {...S} />
      <rect x="58" y="28" width="36" height="7" rx="2" fill="#F5875F" {...S1} />
      <path d="M68 48 q 8 4 16 0" fill="none" {...S1} />
      <path className="steam" d="M76 24 q -3 -6 1 -12" fill="none" {...S1} opacity={0.4} />
    </g>
  ),
  laundry: ({ color }) => (
    <g>
      {shadow(50, 78, 42)}
      <path d="M20 20 q 10 -16 30 -10 q 16 -12 32 4 q 8 4 4 12z" fill="#6CC6EB" {...S} />
      <path d="M34 14 q 6 -10 18 -4 l 6 12z" fill="#FFAFAE" {...S1} />
      <path d="M10 22 l 80 0 l -8 56 l -64 0z" fill={color} {...S} />
      {[32, 46, 60].map((y) => <path key={y} d={`M16 ${y} l 68 0`} {...S1} opacity={0.4} />)}
      {[28, 44, 60, 76].map((x) => <path key={x} d={`M${x} 24 l ${(x - 50) * -0.06} 52`} {...S1} opacity={0.4} />)}
    </g>
  ),
  plant: ({ color }) => (
    <g>
      {shadow(50, 128, 34)}
      <g className="sway" style={{ transformOrigin: '50px 80px' }}>
        {[[-34, 26, -60], [-18, 6, -20], [0, 0, 0], [20, 6, 24], [36, 30, 60], [-8, 30, -40], [14, 30, 40]].map(([dx, top, rot], i) => (
          <ellipse key={i} cx={50 + dx} cy={44 + top * 0.6} rx="10" ry="24" fill={i % 2 ? '#4FB36F' : '#8FD18A'} {...S1} transform={`rotate(${rot} ${50 + dx} ${44 + top * 0.6})`} />
        ))}
      </g>
      <path d="M22 80 l 56 0 l -8 48 l -40 0z" fill={color} {...S} />
      <rect x="18" y="76" width="64" height="10" rx="3" fill={shade(color, 0.15)} {...S} />
    </g>
  ),
  monstera: ({ color }) => (
    <g>
      {shadow(50, 138, 38)}
      <g className="sway" style={{ transformOrigin: '50px 96px' }}>
        {[[24, 40, -30], [70, 30, 25], [50, 18, 0], [30, 70, -50], [74, 66, 50]].map(([x, y, r], i) => (
          <g key={i} transform={`rotate(${r} ${x} ${y})`}>
            <line x1={x} y1={y + 20} x2={50} y2={96} stroke="#4FB36F" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            <path d={`M${x} ${y - 20} q 20 4 20 20 q 0 18 -20 22 q -20 -4 -20 -22 q 0 -16 20 -20z`} fill={i % 2 ? '#4FB36F' : '#63BF6E'} {...S1} />
            <path d={`M${x} ${y - 18} l 0 40 M${x} ${y - 6} l 10 -4 M${x} ${y + 6} l -10 -4`} {...S1} opacity={0.6} />
          </g>
        ))}
      </g>
      <path d="M26 96 l 48 0 l -4 40 l -40 0z" fill={color} {...S} />
      <path d="M28 108 l 44 0" {...S1} opacity={0.4} />
    </g>
  ),
  cactus: ({ color }) => (
    <g>
      {shadow(50, 128, 40)}
      <path d="M34 90 l 0 -58 q 0 -16 16 -16 q 16 0 16 16 l 0 58z" fill="#63BF6E" {...S} />
      <path d="M34 60 l -14 0 q -8 0 -8 -10 l 0 -14 q 0 -6 6 -6 q 6 0 6 6 l 0 12 l 10 0z" fill="#63BF6E" {...S} />
      <path d="M66 50 l 12 0 q 8 0 8 -8 l 0 -10 q 0 -6 -6 -6 q -6 0 -6 6 l 0 8 l -8 0z" fill="#63BF6E" {...S} />
      {flower(50, 14, 5, '#FFAFAE')}
      <path d="M22 88 l 56 0 l -8 40 l -40 0z" fill={color} {...S} />
    </g>
  ),
  hangingplant: ({ color }) => (
    <g>
      <line x1="30" y1="0" x2="50" y2="34" {...S1} /><line x1="70" y1="0" x2="50" y2="34" {...S1} />
      <path d="M24 34 l 52 0 q 0 24 -26 24 q -26 0 -26 -24z" fill={color} {...S} />
      <g className="sway" style={{ transformOrigin: '50px 40px' }}>
        {[20, 34, 50, 66, 80].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 40 q ${i % 2 ? 6 : -6} ${30 + i * 8} 0 ${60 + (i % 3) * 18}`} fill="none" stroke="#4FB36F" strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
            {[0.3, 0.55, 0.8].map((t) => <ellipse key={t} cx={x + (i % 2 ? 3 : -3)} cy={40 + (60 + (i % 3) * 18) * t} rx="5" ry="3.2" fill={i % 2 ? '#8FD18A' : '#4FB36F'} {...S1} />)}
          </g>
        ))}
      </g>
    </g>
  ),
  beanbag: ({ color, fabric }) => (
    <g>
      {shadow(50, 73, 46)}
      <path d="M8 66 q -8 -30 18 -48 q 24 -18 48 0 q 26 18 18 48 q -42 12 -84 0z" fill={fabric} {...S} />
      <path d="M26 30 q 14 16 50 0" fill="none" {...S1} opacity={0.4} />
      <path d="M8 66 q 42 12 84 0" fill="none" stroke={shade(color, -0.3)} strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </g>
  ),
  poster: ({ fabric, color, textured, imageUrl }) => (
    <g>
      <rect x="6" y="6" width="88" height="124" rx="2" fill={color} {...S} />
      {imageUrl ? (
        <image href={imageUrl} x="12" y="12" width="76" height="104" preserveAspectRatio="xMidYMid slice" />
      ) : textured ? (
        <rect x="12" y="12" width="76" height="104" fill={fabric} {...S1} />
      ) : (
        <g>
          <rect x="12" y="12" width="76" height="104" fill="#6CC6EB" {...S1} />
          <circle cx="50" cy="52" r="20" fill="#FFD35A" />
          <path d="M12 96 q 20 -30 38 -10 q 18 -20 38 6 l 0 24 l -76 0z" fill="#4FB36F" />
          <text x="50" y="30" textAnchor="middle" fontSize="11" fontFamily="Fredoka" fontWeight="700" fill="#FFF6E3">SUMMER</text>
        </g>
      )}
      <rect x="12" y="12" width="76" height="104" fill="none" {...S1} />
      <circle cx="50" cy="9" r="3" fill="#F5875F" {...S1} />
    </g>
  ),
  pennant: ({ color }) => (
    <g>
      <line x1="2" y1="6" x2="98" y2="6" {...S1} />
      <path d="M4 6 l 92 0 l -92 44z" fill={color} {...S} />
      <path d="M14 14 l 30 0 M14 22 l 18 0" stroke="#FFF6E3" strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      <path d={star(58, 14, 5)} fill="#FFD35A" {...S1} />
    </g>
  ),
  wallshelf: ({ color }) => (
    <g>
      <rect x="2" y="34" width="96" height="7" rx="2" fill={color} {...S} />
      <path d="M14 41 l 0 8 l 8 -8 M78 41 l 8 8 l 0 -8" fill={shade(color, -0.2)} {...S1} />
      <rect x="8" y="10" width="7" height="24" rx="1" fill="#F5875F" {...S1} /><rect x="16" y="14" width="7" height="20" rx="1" fill="#6CC6EB" {...S1} /><rect x="24" y="8" width="7" height="26" rx="1" fill="#FFD35A" {...S1} />
      <path d="M44 34 l 0 -8 q 0 -10 8 -10 q 8 0 8 10 l 0 8z" fill="#FFD35A" {...S1} />
      <rect x="47" y="10" width="10" height="6" fill="#FFD35A" {...S1} />
      <circle cx="80" cy="24" r="9" fill="#D9A8F0" {...S1} /><circle cx="77" cy="22" r="1.4" fill={INK} /><circle cx="83" cy="22" r="1.4" fill={INK} />
    </g>
  ),
  calendar: ({ color }) => (
    <g>
      <rect x="10" y="10" width="80" height="108" rx="4" fill="#FFFDF8" {...S} />
      <rect x="10" y="10" width="80" height="28" rx="4" fill={color} {...S} />
      <circle cx="30" cy="10" r="4" fill={INK} /><circle cx="70" cy="10" r="4" fill={INK} />
      <text x="50" y="30" textAnchor="middle" fontSize="13" fontFamily="Fredoka" fontWeight="700" fill={INK}>JULY</text>
      {Array.from({ length: 20 }).map((_, i) => <rect key={i} x={18 + (i % 5) * 13} y={46 + Math.floor(i / 5) * 16} width="9" height="9" rx="1.5" fill={i === 13 ? '#F5875F' : '#EADDCC'} />)}
      <circle cx="61.5" cy="90.5" r="9" fill="none" stroke="#F5875F" strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </g>
  ),
  window: ({ color, fabric, weather, regionId }) => (
    <g>
      <rect x="10" y="8" width="80" height="78" rx="4" fill={color} {...S} />
      <svg x="15" y="13" width="70" height="68" viewBox="0 0 140 136" preserveAspectRatio="xMidYMid slice">
        <SkyScene weather={weather} regionId={regionId} w={140} h={136} />
      </svg>
      <rect x="15" y="13" width="70" height="68" fill="none" {...S1} />
      <line x1="50" y1="13" x2="50" y2="81" stroke={color} strokeWidth={4} vectorEffect="non-scaling-stroke" />
      <line x1="15" y1="47" x2="85" y2="47" stroke={color} strokeWidth={4} vectorEffect="non-scaling-stroke" />
      <rect x="4" y="84" width="92" height="8" rx="3" fill={shade(color, -0.1)} {...S} />
      <rect x="0" y="0" width="100" height="6" rx="3" fill={INK} />
      <path d="M2 4 q 12 0 20 0 q -4 40 2 84 q -10 4 -20 0 q -6 -44 -2 -84z" fill={fabric} {...S} />
      <path d="M98 4 q -12 0 -20 0 q 4 40 -2 84 q 10 4 20 0 q 6 -44 2 -84z" fill={fabric} {...S} />
      <path d="M6 52 q 8 4 16 -2 M94 52 q -8 4 -16 -2" fill="none" stroke="#F5875F" strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
    </g>
  ),
  tv: ({ color, on }) => (
    <g>
      {shadow(50, 93, 44)}
      <line x1="40" y1="14" x2="28" y2="0" {...S1} /><line x1="60" y1="14" x2="74" y2="2" {...S1} />
      <rect x="8" y="14" width="84" height="58" rx="10" fill={color} {...S} />
      <rect x="16" y="20" width="56" height="46" rx="10" fill={on ? '#A6E1F5' : '#6B4F3A'} {...S1} className={on ? 'tv-flicker' : ''} />
      {on && <g><circle cx="36" cy="42" r="7" fill="#FFD35A" /><path d="M24 58 q 10 -12 20 0 q 10 -10 22 2" fill="#8FD18A" /></g>}
      {!on && <path d="M22 28 q 6 -4 12 -2" fill="none" stroke="#FFF6E3" strokeWidth={2} opacity={0.4} vectorEffect="non-scaling-stroke" />}
      <circle cx="82" cy="30" r="4" fill={shade(color, -0.3)} {...S1} /><circle cx="82" cy="44" r="4" fill={shade(color, -0.3)} {...S1} />
      <rect x="20" y="72" width="60" height="20" rx="3" fill="#B47E55" {...S} />
    </g>
  ),
  fireplace: ({ color, on }) => (
    <g>
      {on !== false && <ellipse cx="50" cy="64" rx="60" ry="30" fill="#FFC98A" opacity={0.3} className="glow" />}
      <rect x="4" y="4" width="92" height="10" rx="3" fill="#B47E55" {...S} />
      <rect x="8" y="14" width="84" height="72" fill={color} {...S} />
      {[24, 38, 52, 66].map((y, r) => Array.from({ length: 6 }).map((_, i) => <rect key={y + '-' + i} x={8 + i * 14 + (r % 2) * 7} y={y - 10} width="14" height="14" fill="none" {...S1} opacity={0.25} />))}
      <path d="M26 86 l 0 -32 q 0 -18 24 -18 q 24 0 24 18 l 0 32z" fill="#3E342D" {...S} />
      <g className="flicker" style={{ transformOrigin: '50px 84px' }}>
        <path d="M34 84 q -4 -18 8 -28 q 0 10 6 12 q -2 -16 10 -24 q 0 14 8 20 q 6 10 0 20z" fill="#FFD35A" />
        <path d="M42 84 q -2 -10 6 -16 q 2 8 6 8 q 4 4 2 8z" fill="#F5875F" />
      </g>
      <rect x="32" y="80" width="36" height="5" rx="2" fill="#B47E55" {...S1} />
    </g>
  ),
  door: ({ color }) => (
    <g>
      <rect x="4" y="2" width="92" height="202" rx="6" fill={shade(color, -0.25)} {...S} />
      <rect x="10" y="8" width="80" height="196" rx="4" fill={color} {...S} />
      <path d="M22 20 q 28 -12 56 0 l 0 30 l -56 0z" fill="#A6E1F5" {...S1} />
      <line x1="50" y1="14" x2="50" y2="50" {...S1} />
      <rect x="20" y="64" width="60" height="56" rx="4" fill={shade(color, 0.12)} {...S1} />
      <rect x="20" y="132" width="60" height="56" rx="4" fill={shade(color, 0.12)} {...S1} />
      <circle cx="78" cy="122" r="4.5" fill="#FFD35A" {...S1} />
      <path d={heart(50, 92, 7)} fill="#FFAFAE" {...S1} />
    </g>
  ),
  balcony: ({ color, weather, regionId }) => (
    <g>
      <rect x="2" y="2" width="96" height="122" rx="4" fill={color} {...S} />
      <svg x="8" y="8" width="84" height="112" viewBox="0 0 168 224" preserveAspectRatio="xMidYMid slice">
        <SkyScene weather={weather} regionId={regionId} w={168} h={224} city />
      </svg>
      <rect x="8" y="8" width="84" height="112" fill="none" {...S1} />
      <line x1="50" y1="8" x2="50" y2="120" stroke={color} strokeWidth={4} vectorEffect="non-scaling-stroke" />
      <g {...S1}>
        <line x1="8" y1="92" x2="92" y2="92" />
        {[14, 24, 34, 44, 56, 66, 76, 86].map((x) => <line key={x} x1={x} y1="92" x2={x} y2="120" />)}
      </g>
      <path d="M12 92 q 0 -14 10 -14 q 10 0 10 14z" fill="#4FB36F" {...S1} />
      <path d="M62 60 l 26 0 M64 60 l 0 14 l 8 0 l 0 -14 M76 60 l 0 18 l 8 0 l 0 -18" fill="#FFAFAE" {...S1} />
    </g>
  ),
  kitchen: ({ color }) => (
    <g>
      {shadow(50, 68, 48)}
      <rect x="2" y="20" width="96" height="46" rx="3" fill={color} {...S} />
      <rect x="0" y="16" width="100" height="7" rx="2" fill="#FFF6E3" {...S} />
      <rect x="8" y="28" width="26" height="32" rx="3" fill={shade(color, 0.12)} {...S1} />
      <rect x="40" y="28" width="22" height="32" rx="3" fill={shade(color, 0.12)} {...S1} />
      <rect x="68" y="28" width="24" height="32" rx="3" fill="#6B4F3A" {...S1} />
      <rect x="71" y="34" width="18" height="14" rx="2" fill="#FFD35A" opacity={0.5} />
      <ellipse cx="80" cy="16" rx="10" ry="3" fill="#6B4F3A" />
      <path d="M70 14 l 0 -10 l 20 0 l 0 10z" fill="#6CC6EB" {...S1} />
      <path className="steam" d="M76 2 q -3 -6 1 -12 M84 2 q 3 -6 -1 -12" fill="none" {...S1} opacity={0.4} />
      <path d="M20 16 l 4 -10 l 6 0 l 2 10z" fill="#8FD18A" {...S1} />
      <circle cx="50" cy="12" r="4" fill="#FFAFAE" {...S1} />
    </g>
  ),
  fridge: ({ color }) => (
    <g>
      {shadow(50, 188, 44)}
      <rect x="6" y="4" width="88" height="182" rx="12" fill={color} {...S} />
      <line x1="6" y1="64" x2="94" y2="64" {...S} />
      <rect x="80" y="20" width="5" height="30" rx="2" fill={INK} /><rect x="80" y="76" width="5" height="40" rx="2" fill={INK} />
      <rect x="18" y="80" width="30" height="24" fill="#FFFDF8" {...S1} transform="rotate(-6 33 92)" />
      <path d="M22 98 l 6 -10 l 6 8 l 4 -4 l 6 8" fill="none" stroke="#F5875F" strokeWidth={1.4} vectorEffect="non-scaling-stroke" transform="rotate(-6 33 92)" />
      <circle cx="30" cy="28" r="5" fill="#FFD35A" {...S1} /><path d={heart(56, 120, 6)} fill="#FFAFAE" {...S1} /><path d={star(30, 130, 6)} fill="#8FD18A" {...S1} />
    </g>
  ),
  kite: ({ color }) => (
    <g>
      <path d="M50 4 l 40 46 l -40 46 l -40 -46z" fill={color} {...S} />
      <path d="M50 4 l 0 92 M10 50 l 80 0" {...S1} />
      <path d="M50 4 l 40 46 l -40 0z" fill={shade(color, 0.3)} {...S1} />
      <path d="M50 96 q -14 14 0 26 q 14 12 0 24 q -10 8 -4 12" fill="none" {...S1} />
      {[108, 128, 148].map((y) => <path key={y} d={`M44 ${y} l 12 -4 l -2 8z`} fill="#FFD35A" {...S1} />)}
    </g>
  ),
  globe: ({ color }) => (
    <g>
      {shadow(50, 123, 30)}
      <circle cx="50" cy="48" r="36" fill={color} {...S} />
      <path d="M30 30 q 10 -6 16 4 q 4 10 -6 14 q -8 4 -6 14 q -10 -6 -10 -18z M58 56 q 10 -4 16 6 q -2 12 -12 14 q -6 -8 -4 -20z M56 20 q 8 0 12 6 l -8 4z" fill="#8FD18A" {...S1} />
      <path d="M10 48 q 0 -40 40 -42" fill="none" stroke="#FFD35A" strokeWidth={3} vectorEffect="non-scaling-stroke" />
      <path d="M50 84 l 0 22 M30 120 q 20 -18 40 0z" fill="#B47E55" {...S} />
    </g>
  ),
  guestbook: ({ color }) => (
    <g>
      {shadow(50, 118, 36)}
      <path d="M14 24 l 72 0 l -6 18 l -60 0z" fill={color} {...S} />
      <path d="M18 24 q 16 -14 32 -4 q 16 -10 32 4z" fill="#FFFDF8" {...S} />
      <line x1="50" y1="20" x2="50" y2="26" {...S1} />
      <path d="M24 18 l 18 -4 M58 14 l 18 4" {...S1} opacity={0.4} />
      <rect x="44" y="42" width="12" height="66" fill={shade(color, -0.15)} {...S1} />
      <ellipse cx="50" cy="112" rx="24" ry="6" fill={shade(color, -0.25)} {...S} />
      <path d={heart(76, 10, 6)} fill="#FFAFAE" {...S1} className="twinkle" />
    </g>
  ),
  vines: ({ color }) => (
    <g className="sway" style={{ transformOrigin: '50px 0px' }}>
      <path d="M0 3 q 25 10 50 2 q 25 -8 50 2" fill="none" stroke="#5E9E52" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      {[4, 12, 21, 30, 39, 48, 57, 66, 75, 84, 93].map((x, i) => {
        const y = 3 + Math.sin((x / 100) * Math.PI * 2) * 3 + 3
        const drop = i % 3 === 0 ? 20 : i % 3 === 1 ? 10 : 4
        return (
          <g key={x}>
            {drop > 4 && <path d={`M${x} ${y} q ${i % 2 ? 3 : -3} ${drop / 2} 0 ${drop}`} fill="none" stroke="#5E9E52" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />}
            <ellipse cx={x - 2} cy={y + 1} rx="3.4" ry="2.2" fill={i % 2 ? '#7CC56B' : '#5EAF5A'} transform={`rotate(-30 ${x - 2} ${y + 1})`} />
            <ellipse cx={x + 2.5} cy={y + drop * 0.5} rx="3" ry="2" fill="#7CC56B" transform={`rotate(30 ${x + 2.5} ${y + drop * 0.5})`} />
            {i % 2 === 0 && <g><path d={`M${x - 3.2} ${y + drop + 1} q 0 -5 3.2 -5 q 3.2 0 3.2 5 l -1.2 -1 l -1 1.2 l -1 -1.2 l -1 1.2 l -1 -1.2z`} fill={color} stroke="#D97F98" strokeWidth={0.8} vectorEffect="non-scaling-stroke" /><path d={`M${x} ${y + drop - 4} l 0 -2`} stroke="#5E9E52" strokeWidth={1.2} vectorEffect="non-scaling-stroke" /></g>}
          </g>
        )
      })}
    </g>
  ),
  cushion: ({ fabric, color }) => (
    <g>
      {shadow(50, 48, 44)}
      <path d="M8 26 q 0 -18 42 -20 q 42 2 42 20 q 0 18 -42 20 q -42 -2 -42 -20z" fill={fabric} {...S} />
      <circle cx="50" cy="26" r="3" fill={shade(color, -0.3)} />
      <path d="M8 26 l -6 -4 M92 26 l 6 -4 M8 26 l -6 4 M92 26 l 6 4" {...S1} />
    </g>
  ),
}
