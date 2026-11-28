import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { go, useGame, useUI, toast } from '../state/store'
import { NEIGHBOURS, FLAVOURS, regionById } from '../data/world'
import { AvatarArt, DEFAULT_AVATAR } from '../art/AvatarArt'
import { SKY } from '../art/SkyScene'
import { S, S1, flower, shade } from '../art/kit'
import { addMemory, setIceCream, achieve } from '../state/actions'
import { HomeHUDRight, TopBar, Modal } from '../components/ui'
import { play, sfx, type Handle } from '../audio/engine'
import { setAmbience } from '../audio/players'
import { AMBIENT_FOR } from './HomeScreen'
import type { Weather } from '../types'
import { Ico } from '../components/Icon'
import { DialogueBox } from '../components/Dialogue'

const WW = 3200, WH = 600, GROUND = 470
const HOUSE_COLORS = ['#FFAFAE', '#A6E1F5', '#FFE07A', '#C8EBC0', '#F3DDFA', '#FFD9C2']

type Spot = { id: string; x: number; label: string; em: string }

function StreetArt({ weather, myColor, regionId, truckX, truckHere }: { weather: Weather; myColor: string; regionId: string; truckX: number; truckHere: boolean }) {
  const [top, bottom] = SKY[weather]
  const dark = weather === 'night'
  const snow = weather === 'snowy'
  const grass = snow ? '#F4FAFF' : dark ? '#4E7A5A' : '#8FD18A'
  const winLit = dark || weather === 'sunset' || weather === 'rainy'
  const towers = regionId === 'harbour'
  return (
    <svg viewBox={`0 0 ${WW} ${WH}`} width="100%" height="100%" preserveAspectRatio="none" style={{ display: 'block' }}>
      <defs><linearGradient id="nb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient></defs>
      <rect width={WW} height={WH} fill="url(#nb-sky)" />
      {weather === 'sunny' && <circle cx="2600" cy="90" r="50" fill="#FFE07A" />}
      {weather === 'sunset' && <circle cx="1600" cy="330" r="90" fill="#FFB47A" />}
      {dark && <><circle cx="2500" cy="90" r="36" fill="#FFF6E3" />{Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={(i * 263) % WW} cy={(i * 47) % 220} r="2" fill="#fff" className="twinkle" style={{ animationDelay: `${i % 5}s` }} />)}</>}
      {/* far hills / skyline */}
      {towers ? Array.from({ length: 26 }).map((_, i) => <rect key={i} x={i * 125} y={150 + ((i * 53) % 90)} width={110} height={300} fill={dark ? '#46538A' : '#BFD6E6'} />)
        : <path d={`M0 330 ${Array.from({ length: 17 }).map((_, i) => `Q ${i * 200 + 100} ${230 + (i % 3) * 30} ${i * 200 + 200} 320`).join(' ')} L ${WW} ${WH} L 0 ${WH}z`} fill={snow ? '#E6F2FA' : dark ? '#3D5E53' : '#B9E39C'} />}
      <g className="drift" fill="#fff" opacity={weather === 'night' ? 0.2 : 0.9}>{[300, 1100, 1900, 2700].map((x) => <g key={x}><ellipse cx={x} cy="110" rx="80" ry="26" /><ellipse cx={x + 50} cy="94" rx="50" ry="26" /></g>)}</g>
      {/* lawn */}
      <rect y="330" width={WW} height="150" fill={grass} />
      {/* houses */}
      {[200, 700, 1150, 1950, 2450, 2900].map((x, i) => {
        const c = i === 0 ? myColor : HOUSE_COLORS[i % HOUSE_COLORS.length]
        const w = i === 0 ? 300 : 240
        return (
          <g key={x}>
            <rect x={x - w / 2} y={GROUND - 210} width={w} height="210" rx="8" fill={c} {...S} />
            <path d={`M${x - w / 2 - 24} ${GROUND - 205} L ${x} ${GROUND - 330} L ${x + w / 2 + 24} ${GROUND - 205}z`} fill={snow ? '#FFFFFF' : shade(c, -0.35)} {...S} />
            <rect x={x - 32} y={GROUND - 110} width="64" height="110" rx="8" fill={i === 0 ? '#3FBFA0' : '#B47E55'} {...S} />
            <circle cx={x + 20} cy={GROUND - 55} r="5" fill="#FFD35A" />
            {[-1, 1].map((s) => <g key={s}><rect x={x + s * (w / 2 - 60) - 28} y={GROUND - 175} width="56" height="50" rx="6" fill={winLit ? '#FFE07A' : '#DDF4FF'} {...S1} /><line x1={x + s * (w / 2 - 60)} y1={GROUND - 175} x2={x + s * (w / 2 - 60)} y2={GROUND - 125} {...S1} /></g>)}
            {i === 0 && <g><rect x={x - 70} y={GROUND - 250} width="140" height="34" rx="17" fill="#FFFBF0" {...S1} /><text x={x} y={GROUND - 227} textAnchor="middle" fontFamily="Fredoka" fontWeight="600" fontSize="20" fill="#6B4F3A">⭐ my home</text></g>}
            {[x - w / 2 - 20, x + w / 2 + 20].map((fx, k) => <g key={k}>{flower(fx, GROUND - 10, 9, ['#FFAFAE', '#FFD35A', '#D9A8F0'][(i + k) % 3])}</g>)}
          </g>
        )
      })}
      {/* trees */}
      {[470, 930, 1700, 2200, 2700, 3120].map((x, i) => (
        <g key={x} className="sway" style={{ transformOrigin: `${x}px ${GROUND}px` }}>
          <rect x={x - 10} y={GROUND - 120} width="20" height="120" fill="#B47E55" {...S1} />
          <circle cx={x} cy={GROUND - 160} r="70" fill={snow ? '#EAF6FF' : i % 2 ? '#63BF6E' : '#7CC56B'} {...S} />
          {!snow && <><circle cx={x - 30} cy={GROUND - 170} r="7" fill="#FFAFAE" /><circle cx={x + 26} cy={GROUND - 140} r="7" fill="#FFAFAE" /></>}
        </g>
      ))}
      {/* playground */}
      <g>
        <path d="M1460 470 L 1500 300 L 1540 470 M 1660 470 L 1620 300 L 1580 470 M 1500 300 L 1620 300" fill="none" stroke="#F5875F" strokeWidth="10" strokeLinecap="round" />
        <g className="sway" style={{ transformOrigin: '1560px 300px' }}><line x1="1545" y1="300" x2="1545" y2="410" {...S1} /><line x1="1575" y1="300" x2="1575" y2="410" {...S1} /><rect x="1535" y="408" width="50" height="10" rx="4" fill="#FFD35A" {...S1} /></g>
        <rect x="1340" y="420" width="90" height="16" rx="6" fill="#E0A86A" {...S1} /><rect x="1350" y="436" width="8" height="34" fill="#B47E55" /><rect x="1412" y="436" width="8" height="34" fill="#B47E55" />
      </g>
      {/* pavement + road */}
      <rect y={GROUND} width={WW} height="40" fill={snow ? '#FFFFFF' : '#F3E3C7'} />
      {Array.from({ length: 64 }).map((_, i) => <line key={i} x1={i * 50} y1={GROUND} x2={i * 50} y2={GROUND + 40} stroke="#E2C99A" strokeWidth="2" />)}
      <rect y={GROUND + 40} width={WW} height={WH - GROUND - 40} fill={dark ? '#5A6170' : '#9AA3AE'} />
      {Array.from({ length: 32 }).map((_, i) => <rect key={i} x={i * 100 + 20} y={GROUND + 82} width="50" height="8" rx="4" fill="#fff" opacity={0.8} />)}
      {weather === 'rainy' && <ellipse cx="1050" cy={GROUND + 22} rx="70" ry="10" fill="#A6E1F5" opacity={0.85} />}
      {snow && <g><circle cx="2330" cy={GROUND - 30} r="30" fill="#fff" {...S1} /><circle cx="2330" cy={GROUND - 80} r="22" fill="#fff" {...S1} /><path d="M2330 -80 l 14 4 l -14 4z" transform={`translate(0 ${GROUND})`} fill="#F5875F" /></g>}
      {dark && Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={1300 + (i * 97) % 700} cy={260 + (i * 61) % 180} r="4" fill="#FFF3A0" style={{ animation: `firefly ${3 + (i % 3)}s ease-in-out ${i * 0.2}s infinite` }} />)}
      {/* signpost */}
      <g><rect x="3050" y="330" width="12" height="140" fill="#B47E55" {...S1} /><rect x="2990" y="330" width="130" height="40" rx="10" fill="#FFFBF0" {...S1} /><text x="3055" y="357" textAnchor="middle" fontFamily="Fredoka" fontWeight="600" fontSize="18" fill="#6B4F3A">World map →</text></g>
      {/* ice cream truck */}
      {truckHere && (
        <g style={{ transform: `translateX(${truckX - 2050}px)`, transition: 'transform 3s ease-out' }}>
          <g transform="translate(2050 0)">
            <rect x="-150" y={GROUND - 120} width="300" height="140" rx="22" fill="#FFF6E3" {...S} />
            <rect x="-150" y={GROUND - 120} width="300" height="34" rx="16" fill="#FFAFAE" {...S1} />
            {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${-150 + i * 30} ${GROUND - 86} q 15 14 30 0`} fill="#FFAFAE" {...S1} />)}
            <rect x="-120" y={GROUND - 70} width="150" height="50" rx="8" fill="#A6E1F5" {...S1} />
            <rect x="60" y={GROUND - 74} width="70" height="54" rx="8" fill="#DDF4FF" {...S1} />
            <circle cx="-90" cy={GROUND + 22} r="24" fill="#6B4F3A" /><circle cx="-90" cy={GROUND + 22} r="10" fill="#E6D7C3" />
            <circle cx="90" cy={GROUND + 22} r="24" fill="#6B4F3A" /><circle cx="90" cy={GROUND + 22} r="10" fill="#E6D7C3" />
            <rect x="-4" y={GROUND - 150} width="8" height="32" rx="3" fill="#B9A08A" {...S1} />
            <g transform={`translate(0 ${GROUND - 186}) scale(0.8)`}>
              <path d="M-16 0 l 16 46 l 16 -46z" fill="#F0C48E" {...S} />
              <circle cx="-8" cy="-6" r="16" fill="#FFAFAE" {...S1} /><circle cx="10" cy="-8" r="16" fill="#C8EBC0" {...S1} /><circle cx="0" cy="-24" r="15" fill="#FFE07A" {...S1} />
            </g>
            <text x="-45" y={GROUND - 97} textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="20" fill="#fff">SCOOPS ♪</text>
          </g>
        </g>
      )}
    </svg>
  )
}

export function Neighbourhood() {
  const player = useGame((s) => s.player)
  const weather = useGame((s) => s.weather)
  const iceCream = useGame((s) => s.iceCream)
  const ambientOn = useGame((s) => s.settings.ambient)
  const overlay = useUI((u) => u.overlay)
  const vp = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 1000, h: 600 })
  const [px, setPx] = useState(260)
  const [facing, setFacing] = useState(1)
  const [walking, setWalking] = useState(false)
  const [talk, setTalk] = useState<{ id: string; line: string } | null>(null)
  const [shop, setShop] = useState(false)
  const [moment, setMoment] = useState<{ flavour: typeof FLAVOURS[number]; bites: number } | null>(null)
  const [sunset, setSunset] = useState(false)
  const keys = useRef(new Set<string>())
  const target = useRef<number | null>(null)
  const pxRef = useRef(px)
  pxRef.current = px
  const truckH = useRef<Handle | null>(null)
  const truckX = 2050
  const truckHere = iceCream === 'here'
  const flavour = useGame((s) => s.iceCreamFlavour)

  const spots: Spot[] = [
    { id: 'home', x: 200, label: 'Go inside', em: '🏡' },
    ...NEIGHBOURS.map((n, i) => ({ id: n.id, x: [820, 1280, 2560][i], label: `Talk to ${n.name}`, em: '💬' })),
    { id: 'swing', x: 1560, label: 'Play on the swing', em: '🛝' },
    { id: 'bench', x: 1385, label: weather === 'sunset' ? 'Watch the sunset' : 'Sit on the bench', em: '🪑' },
    ...(weather === 'rainy' ? [{ id: 'puddle', x: 1050, label: 'Jump in the puddle!', em: '💦' }] : []),
    ...(weather === 'night' ? [{ id: 'fireflies', x: 1650, label: 'Catch fireflies', em: '✨' }] : []),
    ...(weather === 'snowy' ? [{ id: 'snowman', x: 2330, label: 'Add a scarf to the snowman', em: '⛄' }] : []),
    ...(truckHere ? [{ id: 'truck', x: truckX, label: 'Buy an ice cream', em: '🍦' }] : []),
    { id: 'map', x: 3055, label: 'Go to the world map', em: '🗺' },
  ]
  const near = spots.reduce<Spot | null>((b, s) => (Math.abs(s.x - px) < 90 && (!b || Math.abs(s.x - px) < Math.abs(b.x - px)) ? s : b), null)
  const nearRef = useRef(near)
  useEffect(() => { if (talk && near?.id !== talk.id) setTalk(null) }, [near?.id]) // walking away ends the chat
  nearRef.current = near

  useEffect(() => {
    const r = () => { const b = vp.current?.getBoundingClientRect(); setSize({ w: b?.width || window.innerWidth, h: b?.height || window.innerHeight }) }
    r(); const t = window.setTimeout(r, 450); window.addEventListener('resize', r); return () => { window.clearTimeout(t); window.removeEventListener('resize', r) }
  }, [])
  useEffect(() => { setAmbience(ambientOn ? (weather === 'snowy' ? null : AMBIENT_FOR[weather] === 'street' ? 'birds' : AMBIENT_FOR[weather]) : null, 0.3); return () => setAmbience(null) }, [weather, ambientOn])

  // the truck's tune gets louder as you approach
  useEffect(() => {
    if (!truckHere) { truckH.current?.stop(); truckH.current = null; return }
    truckH.current = play('icecream', 0.1)
    return () => { truckH.current?.stop(); truckH.current = null }
  }, [truckHere])
  useEffect(() => { truckH.current?.setGain(Math.max(0.05, 0.7 - Math.abs(px - truckX) / 2600)) }, [px])

  const interact = (s: Spot) => {
    sfx('pop')
    const n = NEIGHBOURS.find((x) => x.id === s.id)
    if (n) { const i = (talk?.id === n.id ? n.lines.indexOf(talk.line) + 1 : 0) % n.lines.length; setTalk({ id: n.id, line: n.lines[i] }); return }
    if (s.id === 'home') { sfx('door'); go({ name: player ? 'home' : 'onboarding' }); return }
    if (s.id === 'map') { go({ name: 'map' }); return }
    if (s.id === 'truck') { setShop(true); return }
    if (s.id === 'swing') { toast('Wheee! Higher, higher!', '🛝'); return }
    if (s.id === 'puddle') { sfx('splash'); toast('SPLASH! Totally worth the wet socks.', '💦'); return }
    if (s.id === 'fireflies') { sfx('sparkle'); addMemory({ title: 'Firefly evening', description: 'Cupped one in my hands for a second, then let it go.', type: 'event', assetUrl: 'scene:fireflies', homeId: player?.currentHomeId, visibility: 'private' }); toast('Saved “Firefly evening” to your journal', '✨'); return }
    if (s.id === 'snowman') { toast('He looks much warmer now.', '⛄'); return }
    if (s.id === 'bench') { if (weather === 'sunset') setSunset(true); else toast('You sit for a while and watch the neighbourhood go by.', '🪑') }
  }

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,textarea') || overlay || shop || moment) return
      const k = e.key.toLowerCase()
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)) { keys.current.add(k); target.current = null; e.preventDefault() }
      if ((k === 'e' || k === 'enter' || k === ' ') && nearRef.current) { e.preventDefault(); interact(nearRef.current) }
    }
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase())
    window.addEventListener('keydown', down); window.addEventListener('keyup', up)
    let raf = 0, last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now
      let v = 0
      if (keys.current.has('arrowleft') || keys.current.has('a')) v -= 1
      if (keys.current.has('arrowright') || keys.current.has('d')) v += 1
      if (!v && target.current !== null) { const d = target.current - pxRef.current; if (Math.abs(d) < 8) target.current = null; else v = Math.sign(d) }
      if (v) { setPx((p) => Math.min(WW - 60, Math.max(60, p + v * 420 * dt))); setFacing(v); setWalking(true) } else setWalking(false)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  })

  const scale = Math.min(size.h / WH, size.w / 1150)
  const worldW = WW * scale
  const roadPad = Math.max(0, Math.min(90, size.h - WH * scale))
  const cam = Math.min(Math.max(0, px * scale - size.w / 2), Math.max(0, worldW - size.w))
  const toScreen = (x: number) => x * scale
  const npcX = [820, 1280, 2560]
  const myColor = player ? ['#FFAFAE', '#A6E1F5', '#FFE07A', '#C8EBC0'][player.regionId.length % 4] : '#FFAFAE'

  const buy = (f: typeof FLAVOURS[number]) => {
    setShop(false)
    sfx('chime')
    setMoment({ flavour: f, bites: 0 })
  }
  // you actually get to eat it: a bite every second, Kai too
  useEffect(() => {
    if (!moment || moment.bites >= 3) return
    const t = window.setTimeout(() => { sfx('pop'); setMoment((m) => (m ? { ...m, bites: m.bites + 1 } : m)) }, moment.bites === 0 ? 1100 : 1000)
    return () => window.clearTimeout(t)
  }, [moment])
  const endMoment = () => { if (moment) setIceCream('gone', moment.flavour.color); setMoment(null) }
  const saveMoment = () => {
    if (!moment) return
    addMemory({ title: `${moment.flavour.name} from the ice cream truck`, description: `The tune came down the street and everyone ran outside. I got ${moment.flavour.name.toLowerCase()}. Kai got sprinkles on his nose.`, type: 'event', assetUrl: 'scene:icecream', tag: moment.flavour.color, homeId: player?.currentHomeId, visibility: 'private' })
    achieve('ice-cream')
    endMoment()
    toast('Moment saved to your journal ✦', '🍦')
  }

  return (
    <div className="screen">
      <TopBar title={player ? `${regionById(player.regionId).name} street` : 'The neighbourhood'} subtitle="Outside · ← → to walk · E to interact" icon="🌳" right={<HomeHUDRight />} />
      <div ref={vp} className="street" style={{ background: `linear-gradient(${SKY[weather][0]} 0 calc(100% - ${roadPad + 2}px), ${weather === 'night' ? '#5A6170' : '#9AA3AE'} calc(100% - ${roadPad + 2}px))` }} onClick={(e) => { const r = vp.current!.getBoundingClientRect(); target.current = (e.clientX - r.left + cam) / scale }}>
        <div className="street-world" style={{ width: worldW, height: WH * scale, top: 'auto', bottom: roadPad, transform: `translateX(${-cam}px)` }}>
          <StreetArt weather={weather} myColor={myColor} regionId={player?.regionId ?? 'maple'} truckX={truckX} truckHere={truckHere} />
          {NEIGHBOURS.map((n, i) => (
            <div key={n.id} style={{ position: 'absolute', left: toScreen(npcX[i]), top: toScreen(GROUND + 22), transform: 'translate(-50%, -100%)', width: 70 * scale }}>
              <AvatarArt avatar={n.look} size={70 * scale} />
            </div>
          ))}
          {moment && (
            <div style={{ position: 'absolute', left: toScreen(px + 90), top: toScreen(GROUND + 22), transform: 'translate(-50%, -100%)', width: 70 * scale }}>
              <AvatarArt avatar={NEIGHBOURS[1].look} size={70 * scale} holding="#FFAFAE" eating={Math.max(0, moment.bites - 1)} />
            </div>
          )}
          <div style={{ position: 'absolute', left: toScreen(px), top: toScreen(GROUND + 26), transform: `translate(-50%, -100%) scaleX(${facing})`, width: 80 * scale, zIndex: 5 }}>
            <AvatarArt avatar={player?.avatar ?? DEFAULT_AVATAR} chapter={player?.lifeChapter} walking={walking} holding={moment ? moment.flavour.color : undefined} eating={moment?.bites ?? 0} size={80 * scale} />
            {moment && moment.bites > 0 && moment.bites < 4 && <span key={moment.bites} className="nom hand">nom!</span>}
          </div>
          {near && !shop && !moment && (
            <button className="prompt" style={{ left: toScreen(near.x), top: toScreen(GROUND - 150), bottom: 'auto' }} onClick={(e) => { e.stopPropagation(); interact(near) }}><kbd>E</kbd> <Ico e={near.em} size={17} /> {near.label}</button>
          )}
        </div>
        {weather === 'rainy' && <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'repeating-linear-gradient(100deg, transparent 0 18px, rgba(255,255,255,0.35) 18px 19px)', backgroundSize: '200px 200px', animation: 'rain-move 0.5s linear infinite' }} />}
      </div>

      {truckHere && px < 1700 && <div className="card" style={{ position: 'fixed', right: 16, top: 84, padding: '8px 14px', zIndex: 30 }}>♪ The ice cream truck is parked further down the street → </div>}

      <AnimatePresence>
        {shop && (
          <Modal onClose={() => setShop(false)} label="Ice cream truck" width={560}>
            <div style={{ padding: 20, textAlign: 'center', background: 'linear-gradient(#FFE3E0, #FFFBF0)', borderRadius: 28 }}>
              <div className="hand" style={{ fontSize: 24 }}>“What can I get you, sweetheart?”</div>
              <h2><Ico e="🍦" /> Scoops on Wheels</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 14 }}>
                {FLAVOURS.map((f) => (
                  <motion.button key={f.id} whileHover={{ y: -6, rotate: -2 }} className="card" style={{ padding: 10 }} onClick={() => buy(f)}>
                    <svg viewBox="0 0 60 80" width="60" height="80"><path d="M18 34 l 12 40 l 12 -40z" fill="#F0C48E" {...S} /><circle cx="30" cy="28" r="16" fill={f.color} {...S} /><circle cx="26" cy="12" r="4" fill="#F5875F" {...S1} /></svg>
                    <div style={{ fontFamily: 'var(--display)', fontWeight: 600 }}>{f.name}</div>
                  </motion.button>
                ))}
              </div>
            </div>
          </Modal>
        )}
        {moment && (
          moment.bites >= 3 && <DialogueBox key="kai" name="Kai" color={NEIGHBOURS[1].look.outfit} placement="top"
            text={`That was the best ${moment.flavour.name.toLowerCase()} ever. Same time tomorrow?`}
            choices={[
              { label: <><Ico e="✦" size={16} /> Save this moment</>, onPick: saveMoment },
              { label: 'Just enjoy it', onPick: endMoment },
            ]} />
        )}
        {talk && !moment && (() => {
          const n = NEIGHBOURS.find((x) => x.id === talk.id)!
          const i = n.lines.indexOf(talk.line)
          return <DialogueBox key={'talk-' + n.id} name={n.name} color={n.look.outfit} text={talk.line} listenKeys placement="top"
            onNext={() => setTalk(i + 1 < n.lines.length ? { id: n.id, line: n.lines[i + 1] } : null)} />
        })()}
        {sunset && (
          <Modal onClose={() => setSunset(false)} label="Sunset" width={520}>
            <div style={{ padding: 20, textAlign: 'center' }}>
              <div style={{ height: 160, borderRadius: 24, background: 'linear-gradient(#C9A0F0, #FFC487)', display: 'grid', placeItems: 'end center', overflow: 'hidden' }}><div style={{ width: 140, height: 70, borderRadius: '140px 140px 0 0', background: '#FFB47A' }} /></div>
              <p className="hand" style={{ fontSize: 24 }}>The sky turns the colour of peach ice cream. Somewhere, someone is calling everyone in for dinner.</p>
              <button className="btn primary" onClick={() => { addMemory({ title: 'Watching the sunset', description: 'Sat on the bench until the streetlights flickered on.', type: 'event', assetUrl: 'scene:sunset', homeId: player?.currentHomeId, visibility: 'private' }); setSunset(false); toast('Saved to your journal', '🌅') }}><Ico e="✦" /> Keep this sunset</button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  )
}

export const _x = shade
