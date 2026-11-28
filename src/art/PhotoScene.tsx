import { S, S1, flower, star, heart } from './kit'
import { ART } from './FurnitureArt'

/** Hand-drawn "photographs" used for sample memories. 160 x 120. */
export const SCENES = ['beach', 'birthday', 'snowday', 'kitchen', 'teddy', 'icecream', 'balcony', 'graduation', 'garden', 'rainwindow', 'fireflies', 'desk', 'family', 'fireplace', 'kite', 'sunset'] as const
export type SceneId = (typeof SCENES)[number]

export function PhotoScene({ scene, flavour }: { scene: string; flavour?: string }) {
  const sky = (c1: string, c2: string) => (
    <>
      <defs><linearGradient id={`ps-${scene}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
      <rect width="160" height="120" fill={`url(#ps-${scene})`} />
    </>
  )
  const kid = (x: number, y: number, c: string, hair = '#6B4F3A', s = 1) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-9 30 q 9 -6 18 0 l 2 20 l -22 0z" fill={c} {...S1} />
      <circle cx="0" cy="18" r="11" fill="#F6D9C3" {...S1} />
      <path d="M-11 18 q 0 -14 11 -13 q 11 -1 11 13 q -5 -6 -11 -5 q -6 0 -11 5z" fill={hair} {...S1} />
      <circle cx="-4" cy="20" r="1.3" fill="#6B4F3A" /><circle cx="4" cy="20" r="1.3" fill="#6B4F3A" />
      <path d="M-3 24 q 3 2 6 0" fill="none" {...S1} />
    </g>
  )
  let body
  switch (scene) {
    case 'beach':
      body = <>{sky('#9CC3D3', '#E7F0EA')}<circle cx="128" cy="26" r="12" fill="#F7DC8A" /><rect y="62" width="160" height="22" fill="#6CC6EB" /><path d="M0 70 q 20 -4 40 0 t 40 0 t 40 0 t 40 0" fill="none" stroke="#FFF6E3" strokeWidth="2" /><rect y="84" width="160" height="36" fill="#FFE3A8" /><path d="M96 98 l 10 -18 l 10 18z M100 98 l 0 -6 M112 98 l 0 -6" fill="#FFD35A" {...S1} />{kid(54, 66, '#FFAFAE')}{kid(76, 70, '#8FD18A', '#9C6B4E', 0.8)}</>
      break
    case 'birthday':
      body = <>{sky('#F3DDFA', '#FFF6E3')}{[20, 50, 110, 140].map((x, i) => <g key={x}><line x1={x} y1={40} x2={x} y2={70} {...S1} /><ellipse cx={x} cy={32} rx={9} ry={11} fill={['#FFAFAE', '#6CC6EB', '#FFD35A', '#8FD18A'][i]} {...S1} /></g>)}<rect x="52" y="72" width="56" height="30" rx="4" fill="#FFF6E3" {...S} /><rect x="52" y="72" width="56" height="10" fill="#FFAFAE" {...S1} />{[64, 80, 96].map((x) => <g key={x}><rect x={x - 2} y="58" width="4" height="14" fill="#6CC6EB" {...S1} /><path d={`M${x} 50 q 4 4 0 8 q -4 -4 0 -8z`} fill="#FFD35A" className="flicker" /></g>)}<rect y="102" width="160" height="18" fill="#F2CFA5" /></>
      break
    case 'snowday':
      body = <>{sky('#B9C9D4', '#EEF0EE')}<rect y="78" width="160" height="42" fill="#FBF7F0" /><path d="M30 80 q 0 -30 30 -30 q 30 0 30 30z" fill="#FFFFFF" {...S} /><path d="M50 80 q 0 -12 10 -12 q 10 0 10 12z" fill="#6CC6EB" {...S1} /><circle cx="120" cy="88" r="12" fill="#FFF" {...S1} /><circle cx="120" cy="66" r="9" fill="#FFF" {...S1} /><path d="M120 66 l 8 2 l -8 2z" fill="#F5875F" />{kid(98, 70, '#F5875F', '#9C6B4E', 0.8)}{Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={(i * 47) % 160} cy={(i * 23) % 70} r="2" fill="#fff" />)}</>
      break
    case 'kitchen':
      body = <>{sky('#FFF6E3', '#FFEFD2')}<rect x="0" y="0" width="160" height="70" fill="#DDF3D5" /><rect y="70" width="160" height="50" fill="#8FD18A" {...S1} /><rect x="0" y="66" width="160" height="6" fill="#FFF6E3" {...S1} /><path d="M60 66 l 0 -14 l 40 0 l 0 14z" fill="#6CC6EB" {...S1} /><path className="steam" d="M70 48 q -4 -8 2 -16 M84 48 q 4 -8 -2 -16" fill="none" {...S1} />{kid(126, 30, '#FFAFAE', '#CFC7BE', 1)}<rect x="10" y="20" width="30" height="24" fill="#A6E1F5" {...S1} /></>
      break
    case 'teddy':
      body = <>{sky('#F3DDFA', '#FFF6E3')}<rect y="86" width="160" height="34" fill="#F2CFA5" /><svg x="48" y="14" width="64" height="72" viewBox="0 0 100 110">{ART.teddy({ color: '#E0A86A', fabric: '', on: false, weather: 'sunny', regionId: '' })}</svg><path d={heart(130, 30, 8)} fill="#FFAFAE" {...S1} /><path d={star(28, 28, 7)} fill="#FFD35A" {...S1} /></>
      break
    case 'icecream':
      body = <>{sky('#9CC3D3', '#E7F0EA')}<rect y="86" width="160" height="34" fill="#BDB3A6" /><rect x="10" y="40" width="90" height="46" rx="8" fill="#FFF6E3" {...S} /><rect x="10" y="40" width="90" height="10" rx="4" fill="#FFAFAE" {...S1} /><rect x="64" y="54" width="28" height="18" fill="#A6E1F5" {...S1} /><circle cx="30" cy="88" r="7" fill="#6B4F3A" /><circle cx="80" cy="88" r="7" fill="#6B4F3A" /><g transform="translate(126 54)"><path d="M-8 6 l 8 26 l 8 -26z" fill="#F0C48E" {...S1} /><circle cx="0" cy="0" r="11" fill={flavour ?? '#FFAFAE'} {...S1} /><circle cx="-3" cy="-10" r="3" fill="#F5875F" {...S1} /></g></>
      break
    case 'balcony':
      body = <>{sky('#D9A8F0', '#F2C98F')}{[0, 30, 64, 100, 130].map((x, i) => <rect key={x} x={x} y={20 + (i % 3) * 14} width="28" height="80" fill={i % 2 ? '#B78A8F' : '#C99C95'} {...S1} />)}<rect y="86" width="160" height="34" fill="#B47E55" /><g {...S1}><line x1="0" y1="86" x2="160" y2="86" />{Array.from({ length: 11 }).map((_, i) => <line key={i} x1={i * 16} y1={86} x2={i * 16} y2={120} />)}</g>{[20, 60, 110].map((x) => <g key={x}><path d={`M${x - 12} 86 l 24 0 l -4 -14 l -16 0z`} fill="#F5875F" {...S1} /><circle cx={x} cy={64} r={12} fill="#4FB36F" {...S1} /></g>)}</>
      break
    case 'graduation':
      body = <>{sky('#A6E1F5', '#FFF6E3')}<rect y="90" width="160" height="30" fill="#8FD18A" />{kid(60, 46, '#6B4F3A', '#2F2A26', 1.1)}<path d="M46 56 l 14 -8 l 14 8 l -14 6z" fill="#6B4F3A" />{kid(104, 52, '#FFAFAE', '#9C6B4E', 1)}<rect x="94" y="80" width="22" height="16" fill="#F2CFA5" {...S1} /></>
      break
    case 'garden':
      body = <>{sky('#C8EBC0', '#FFF6E3')}<rect y="80" width="160" height="40" fill="#4FB36F" />{[10, 40, 70, 100, 130].map((x, i) => <g key={x}><line x1={x + 10} y1="80" x2={x + 10} y2={40 + (i % 2) * 10} stroke="#6B4F3A" strokeWidth="2" />{flower(x + 10, 36 + (i % 2) * 10, 7, ['#FFAFAE', '#FFD35A', '#D9A8F0', '#FFF6E3', '#F5875F'][i])}</g>)}<path d="M0 30 q 40 -20 80 0 t 80 0 l 0 -30 l -160 0z" fill="#8FD18A" opacity={0.6} /></>
      break
    case 'rainwindow':
      body = <>{sky('#7F95A0', '#B9C3C4')}<rect x="20" y="10" width="120" height="80" fill="none" stroke="#FFF6E3" strokeWidth="6" /><line x1="80" y1="10" x2="80" y2="90" stroke="#FFF6E3" strokeWidth="4" />{Array.from({ length: 20 }).map((_, i) => <line key={i} x1={(i * 31) % 160} y1={(i * 19) % 100} x2={((i * 31) % 160) - 3} y2={((i * 19) % 100) + 10} stroke="#E6EEF0" strokeWidth="1.5" />)}<rect y="90" width="160" height="30" fill="#6B4F3A" /><rect x="60" y="94" width="40" height="22" rx="4" fill="#6B4F3A" {...S1} stroke="#FFF6E3" /><circle cx="80" cy="76" r="6" fill="#FFD35A" opacity={0.8} /></>
      break
    case 'fireflies':
      body = <>{sky('#2F3A52', '#55607A')}<path d="M0 80 q 40 -10 80 0 t 80 0 l 0 40 l -160 0z" fill="#3E4B4A" /><rect y="92" width="160" height="28" fill="#3A5560" opacity={0.8} />{Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={(i * 43) % 160} cy={40 + ((i * 29) % 56)} r="2.2" fill="#FFE07A" className="twinkle" style={{ animationDelay: `${(i % 6) * 0.3}s` }} />)}{kid(40, 54, '#6CC6EB', '#CFC7BE', 0.9)}{kid(60, 60, '#FFAFAE', '#6B4F3A', 0.7)}</>
      break
    case 'desk':
      body = <>{sky('#FFF6E3', '#FFEFD2')}<rect y="70" width="160" height="50" fill="#E0A86A" {...S1} /><rect x="30" y="54" width="60" height="40" fill="#FFFDF8" {...S1} transform="rotate(-6 60 74)" />{[62, 70, 78].map((y) => <line key={y} x1="36" y1={y} x2="82" y2={y - 4} stroke="#6CC6EB" strokeWidth="1.4" />)}<rect x="100" y="56" width="5" height="26" fill="#FFD35A" {...S1} transform="rotate(20 102 70)" /><path d="M120 70 l 0 -30 l 24 -8" fill="none" stroke="#6B4F3A" strokeWidth="3" /><path d="M136 28 l 16 -4 l 4 12 l -16 4z" fill="#6CC6EB" {...S1} /><ellipse cx="140" cy="60" rx="30" ry="20" fill="#FFE3A3" opacity={0.3} /></>
      break
    case 'family':
      body = <>{sky('#F2C98F', '#FFF6E3')}<path d="M40 70 l 40 -34 l 40 34z" fill="#F5875F" {...S} /><rect x="48" y="70" width="64" height="40" fill="#FFF6E3" {...S} /><rect x="74" y="84" width="14" height="26" fill="#4FB36F" {...S1} /><rect x="54" y="78" width="14" height="12" fill="#FFD35A" {...S1} /><rect x="94" y="78" width="14" height="12" fill="#FFD35A" {...S1} /><rect y="108" width="160" height="12" fill="#8FD18A" /><path className="steam" d="M100 44 q -4 -8 2 -14" fill="none" {...S1} /><rect x="96" y="44" width="8" height="12" fill="#B47E55" {...S1} /></>
      break
    case 'fireplace':
      body = <>{sky('#6B4F3A', '#7A5640')}<svg x="30" y="20" width="100" height="88" viewBox="0 0 100 88">{ART.fireplace({ color: '#F5875F', fabric: '', on: true, weather: 'night', regionId: '' })}</svg><rect y="104" width="160" height="16" fill="#B47E55" /></>
      break
    case 'kite':
      body = <>{sky('#9CC3D3', '#E7F0EA')}<rect y="90" width="160" height="30" fill="#8FD18A" /><g transform="translate(96 14) scale(0.4)">{ART.kite({ color: '#D9A8F0', fabric: '', on: false, weather: 'sunny', regionId: '' })}</g><path d="M116 76 q -30 10 -50 0" fill="none" {...S1} />{kid(60, 56, '#FFD35A', '#6B4F3A', 0.9)}</>
      break
    default:
      body = <>{sky('#D9A8F0', '#F2C98F')}<circle cx="80" cy="80" r="22" fill="#F4B77E" /><rect y="80" width="160" height="40" fill="#6CC6EB" /><path d="M0 92 q 40 -6 80 0 t 80 0" fill="none" stroke="#FFF6E3" strokeWidth="2" /></>
  }
  return (
    <svg viewBox="0 0 160 120" width="100%" style={{ display: 'block' }} preserveAspectRatio="xMidYMid slice">
      <g filter="url(#wobble)">{body}</g>
    </svg>
  )
}

/** Renders whatever media a memory has. */
export function MemoryMedia({ url, flavour }: { url?: string; flavour?: string }) {
  if (!url) return <PhotoScene scene="sunset" />
  if (url.startsWith('scene:')) return <PhotoScene scene={url.slice(6)} flavour={flavour} />
  if (url.startsWith('data:image')) return <img src={url} alt="" style={{ width: '100%', display: 'block', aspectRatio: '4/3', objectFit: 'cover' }} />
  return <PhotoScene scene="sunset" />
}
