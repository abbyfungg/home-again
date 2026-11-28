import { useSvgId, INK } from './kit'
import type { Weather } from '../types'

export const SKY: Record<Weather, [string, string]> = {
  sunny: ['#4DBDF0', '#CFF1FF'],
  cloudy: ['#9DC0D6', '#E3EEF2'],
  rainy: ['#7FA2BC', '#C3D6E0'],
  snowy: ['#A9D2EE', '#F2FAFF'],
  sunset: ['#C9A0F0', '#FFC487'],
  night: ['#2C3B78', '#5A6AA8'],
}

/** A little outdoor view used through windows, the balcony and the "look outside" view. */
export function SkyScene({ weather, regionId, w, h, city }: { weather: Weather; regionId: string; w: number; h: number; city?: boolean }) {
  const id = useSvgId('sky')
  const [top, bottom] = SKY[weather]
  const dark = weather === 'night'
  const ground = h * 0.78
  const lit = dark || weather === 'sunset'
  const bldg = dark ? '#3C4660' : weather === 'sunset' ? '#B78A8F' : '#B9C2C0'
  const bldg2 = dark ? '#4A5571' : weather === 'sunset' ? '#C99C95' : '#CDD3CC'
  const win = lit ? '#FFE07A' : '#E5ECEC'
  const skyline = regionId === 'harbour' || city ? 'towers' : regionId === 'lanes' ? 'lanes' : regionId === 'valley' ? 'hills' : 'houses'
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id})`} />
      {weather === 'sunny' && <circle cx={w * 0.75} cy={h * 0.22} r={h * 0.1} fill="#F7DC8A" className="pulse" />}
      {weather === 'sunset' && <circle cx={w * 0.3} cy={h * 0.6} r={h * 0.16} fill="#F4B77E" />}
      {dark && (
        <g>
          <circle cx={w * 0.72} cy={h * 0.2} r={h * 0.08} fill="#FFF6E3" />
          <circle cx={w * 0.75} cy={h * 0.18} r={h * 0.07} fill={top} />
          {[0.1, 0.25, 0.4, 0.55, 0.88, 0.62].map((x, i) => <circle key={x} cx={w * x} cy={h * (0.1 + (i % 3) * 0.09)} r={1.4} fill="#FFF6E3" className="twinkle" style={{ animationDelay: `${i * 0.4}s` }} />)}
        </g>
      )}
      {(weather === 'cloudy' || weather === 'rainy' || weather === 'sunny' || weather === 'snowy') && (
        <g className="drift" fill={weather === 'rainy' ? '#9AA9AE' : '#FBF7F0'} opacity={0.9}>
          <ellipse cx={w * 0.3} cy={h * 0.2} rx={w * 0.14} ry={h * 0.06} />
          <ellipse cx={w * 0.38} cy={h * 0.16} rx={w * 0.09} ry={h * 0.06} />
          {weather !== 'sunny' && <ellipse cx={w * 0.7} cy={h * 0.3} rx={w * 0.16} ry={h * 0.06} />}
        </g>
      )}
      {skyline === 'towers' && (
        <g>
          {[[0.02, 0.38, 0.16], [0.2, 0.22, 0.14], [0.36, 0.44, 0.12], [0.5, 0.3, 0.16], [0.68, 0.18, 0.14], [0.84, 0.36, 0.16]].map(([x, t, bw], i) => (
            <g key={i}>
              <rect x={w * x} y={h * t} width={w * bw} height={ground - h * t + 2} fill={i % 2 ? bldg : bldg2} stroke={INK} strokeWidth={0.6} />
              {Array.from({ length: 8 }).map((_, r) => Array.from({ length: 3 }).map((__, c) => (
                <rect key={r + '-' + c} x={w * x + 3 + c * ((w * bw - 6) / 3)} y={h * t + 4 + r * 9} width={(w * bw - 12) / 3} height={4} fill={(r * 3 + c + i) % 4 === 0 ? win : dark ? '#2D3548' : '#9AA6A6'} opacity={0.9} />
              )))}
            </g>
          ))}
        </g>
      )}
      {skyline === 'lanes' && (
        <g>
          {[0, 0.26, 0.52, 0.78].map((x, i) => (
            <g key={x}>
              <rect x={w * x} y={h * 0.5} width={w * 0.24} height={ground - h * 0.5 + 2} fill={i % 2 ? '#C99C8A' : '#B98A78'} stroke={INK} strokeWidth={0.6} />
              <path d={`M${w * x - 4} ${h * 0.5} l ${w * 0.12 + 4} ${-h * 0.1} l ${w * 0.12 + 4} ${h * 0.1}z`} fill="#6E6460" />
              <rect x={w * x + w * 0.08} y={h * 0.58} width={w * 0.08} height={h * 0.08} fill={win} />
            </g>
          ))}
          <g fill="#4FB36F">{[0.12, 0.5, 0.86].map((x) => <circle key={x} cx={w * x} cy={h * 0.5} r={h * 0.09} />)}</g>
        </g>
      )}
      {skyline === 'houses' && (
        <g>
          {[0.04, 0.36, 0.68].map((x, i) => (
            <g key={x}>
              <rect x={w * x} y={h * 0.56} width={w * 0.24} height={ground - h * 0.56 + 2} fill={['#FFAFAE', '#8FD18A', '#6CC6EB'][i]} stroke={INK} strokeWidth={0.6} />
              <path d={`M${w * x - 4} ${h * 0.56} l ${w * 0.12 + 4} ${-h * 0.14} l ${w * 0.12 + 4} ${h * 0.14}z`} fill={weather === 'snowy' ? '#FBF7F0' : '#F5875F'} stroke={INK} strokeWidth={0.6} />
              <rect x={w * x + w * 0.08} y={h * 0.62} width={w * 0.08} height={h * 0.07} fill={win} />
            </g>
          ))}
          <g fill={weather === 'snowy' ? '#E8EEEA' : '#4FB36F'}>{[0.3, 0.62, 0.97].map((x) => <path key={x} d={`M${w * x} ${h * 0.4} l ${w * 0.05} ${h * 0.36} l ${-w * 0.1} 0z`} />)}</g>
        </g>
      )}
      {skyline === 'hills' && (
        <g>
          <path d={`M0 ${h * 0.5} q ${w * 0.25} ${-h * 0.2} ${w * 0.5} 0 q ${w * 0.25} ${-h * 0.16} ${w * 0.5} ${h * 0.02} L ${w} ${ground} L 0 ${ground}z`} fill={dark ? '#3E4B4A' : '#6FCB7A'} />
          <path d={`M0 ${h * 0.62} q ${w * 0.3} ${-h * 0.1} ${w} ${h * 0.02} L ${w} ${ground} L 0 ${ground}z`} fill={dark ? '#4D5B56' : '#8FD18A'} />
          <g>
            <rect x={w * 0.56} y={h * 0.6} width={w * 0.18} height={h * 0.12} fill="#F2CFA5" stroke={INK} strokeWidth={0.6} />
            <path d={`M${w * 0.53} ${h * 0.61} l ${w * 0.12} ${-h * 0.09} l ${w * 0.12} ${h * 0.09}z`} fill="#6B4F3A" />
          </g>
        </g>
      )}
      <rect y={ground} width={w} height={h - ground} fill={weather === 'snowy' ? '#F4F4F0' : dark ? '#3A4741' : '#8FD18A'} />
      {weather === 'rainy' && (
        <g className="rain" style={{ ['--h' as string]: h + 'px' }} stroke="#E6EEF0" strokeWidth={1} opacity={0.8}>
          {Array.from({ length: 22 }).map((_, i) => <line key={i} x1={(i * 37) % w} y1={((i * 53) % h) - h} x2={((i * 37) % w) - 3} y2={((i * 53) % h) - h + 9} />)}
          {Array.from({ length: 22 }).map((_, i) => <line key={'b' + i} x1={(i * 37) % w} y1={(i * 53) % h} x2={((i * 37) % w) - 3} y2={((i * 53) % h) + 9} />)}
        </g>
      )}
      {weather === 'snowy' && (
        <g className="snow" style={{ ['--h' as string]: h + 'px' }} fill="#FFFFFF">
          {Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={(i * 41) % w} cy={((i * 29) % h) - h} r={1.8} />)}
          {Array.from({ length: 18 }).map((_, i) => <circle key={'b' + i} cx={(i * 41) % w} cy={(i * 29) % h} r={1.8} />)}
        </g>
      )}
    </g>
  )
}
