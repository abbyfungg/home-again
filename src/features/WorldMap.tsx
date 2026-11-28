import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus, LocateFixed, X } from 'lucide-react'
import { go, useGame, openOverlay } from '../state/store'
import { REGIONS, regionById } from '../data/world'
import { COMMUNITY_HOMES, type CommunityHome } from '../data/community'
import { TopBar } from '../components/ui'
import { Room } from '../game/Room'
import { AvatarArt } from '../art/AvatarArt'
import { S, S1 } from '../art/kit'
import { sfx } from '../audio/engine'
import { Ico } from '../components/Icon'

const MW = 1600, MH = 1000

function Tree({ x, y, s = 1, snow, c = '#63BF6E' }: { x: number; y: number; s?: number; snow?: boolean; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="0" width="6" height="12" fill="#B47E55" {...S1} />
      <path d="M0 -30 l 16 30 l -32 0z" fill={snow ? '#EAF6FF' : c} {...S1} />
      {snow && <path d="M0 -30 l 8 15 l -16 0z" fill="#fff" />}
    </g>
  )
}
function House({ x, y, c, roof = '#F5875F', s = 1 }: { x: number; y: number; c: string; roof?: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-14" y="-16" width="28" height="18" fill={c} {...S1} />
      <path d="M-18 -16 l 18 -14 l 18 14z" fill={roof} {...S1} />
      <rect x="-4" y="-8" width="8" height="10" fill="#B47E55" />
    </g>
  )
}

function MapArt() {
  return (
    <g>
      {/* sea */}
      <rect width={MW} height={MH} fill="#7FD3F2" />
      <g opacity={0.5} stroke="#fff" strokeWidth={3} fill="none">{Array.from({ length: 18 }).map((_, i) => <path key={i} d={`M${(i * 211) % MW} ${(i * 137) % MH} q 12 -8 24 0 t 24 0`} />)}</g>
      {/* main island */}
      <path d="M120 180 q 160 -120 420 -90 q 200 -60 420 10 q 220 -30 300 80 q 120 60 100 230 q 40 160 -60 260 q 20 140 -160 200 q -220 80 -440 30 q -220 60 -400 -40 q -180 -40 -200 -240 q -100 -180 20 -440z" fill="#F7E2A8" {...S} />
      <path d="M150 200 q 150 -100 400 -80 q 200 -50 400 10 q 200 -20 280 80 q 100 60 80 220 q 30 150 -60 240 q 10 120 -160 180 q -210 70 -420 20 q -210 50 -380 -40 q -160 -40 -180 -220 q -90 -170 40 -410z" fill="#9BDB86" />
      {/* region tints */}
      <ellipse cx="340" cy="320" rx="260" ry="210" fill="#EEF8FF" opacity={0.85} />
      <ellipse cx="860" cy="270" rx="230" ry="160" fill="#F3DDFA" opacity={0.6} />
      <ellipse cx="770" cy="660" rx="280" ry="180" fill="#C8EBC0" opacity={0.9} />
      {/* harbour city peninsula */}
      <path d="M1130 220 q 120 -20 170 60 q 50 90 -20 170 q -80 60 -160 10 q -60 -110 10 -240z" fill="#CDEFFB" {...S1} />
      {/* rice paddies */}
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={600 + (i % 4) * 70} y={600 + Math.floor(i / 4) * 50} width="62" height="42" rx="6" fill={i % 2 ? '#B9E39C' : '#A6DD8A'} stroke="#7DBA6A" strokeWidth={2} />)}
      {/* river */}
      <path d="M620 110 q -40 140 40 230 q 90 90 30 200 q -50 90 40 160 q 80 70 60 230" fill="none" stroke="#7FD3F2" strokeWidth={26} strokeLinecap="round" />
      <path d="M620 110 q -40 140 40 230 q 90 90 30 200 q -50 90 40 160 q 80 70 60 230" fill="none" stroke="#B8EBFA" strokeWidth={8} strokeLinecap="round" strokeDasharray="20 30" />
      {/* mountains */}
      {[[200, 200], [270, 170], [360, 210]].map(([x, y], i) => <g key={i}><path d={`M${x - 60} ${y + 40} l 60 -90 l 60 90z`} fill="#B9C9D8" {...S1} /><path d={`M${x - 22} ${y - 17} l 22 -33 l 22 33 q -11 8 -22 0 q -11 8 -22 0z`} fill="#fff" /></g>)}
      {[[960, 560], [1010, 590]].map(([x, y], i) => <path key={i} d={`M${x - 50} ${y + 30} q 50 -90 100 0z`} fill="#7FC97A" {...S1} />)}
      {/* roads */}
      <path d="M320 380 q 200 -40 300 -60 q 140 -40 260 -30 q 160 10 280 -40 M690 420 q 40 120 80 220 M450 420 q 120 180 300 230" fill="none" stroke="#F7E7C6" strokeWidth={14} strokeLinecap="round" />
      <path d="M320 380 q 200 -40 300 -60 q 140 -40 260 -30 q 160 10 280 -40 M690 420 q 40 120 80 220 M450 420 q 120 180 300 230" fill="none" stroke="#E2C99A" strokeWidth={2} strokeDasharray="8 10" />
      {/* bridges */}
      <rect x="640" y="300" width="50" height="16" rx="4" fill="#E0A86A" {...S1} transform="rotate(-10 665 308)" />
      {/* trees & houses */}
      {[[250, 380], [300, 430], [420, 280], [470, 380], [180, 300], [520, 460]].map(([x, y], i) => <Tree key={i} x={x} y={y} snow />)}
      {[[280, 350, '#FFAFAE'], [380, 330, '#A6E1F5'], [430, 430, '#FFD35A']].map(([x, y, c], i) => <House key={i} x={x as number} y={y as number} c={c as string} roof="#fff" />)}
      {[[800, 240, '#D9A8F0'], [860, 300, '#FFAFAE'], [930, 250, '#FFE3A8'], [990, 300, '#FFAFAE']].map(([x, y, c], i) => <House key={i} x={x as number} y={y as number} c={c as string} roof="#8A7E8A" />)}
      {[[780, 210], [900, 200], [960, 340], [840, 350]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="16" fill="#7FC97A" {...S1} />)}
      {Array.from({ length: 9 }).map((_, i) => <g key={i}><rect x={1150 + (i % 3) * 38} y={250 + Math.floor(i / 3) * 45 - (i % 2) * 30} width="30" height={70 + (i % 2) * 30} fill={['#A6E1F5', '#FFAFAE', '#FFE3A8'][i % 3]} {...S1} />{[0, 1, 2].map((r) => <rect key={r} x={1156 + (i % 3) * 38} y={262 + Math.floor(i / 3) * 45 - (i % 2) * 30 + r * 16} width="18" height="6" fill="#fff" />)}</g>)}
      {[[700, 560], [880, 620], [560, 700], [940, 700], [640, 780]].map(([x, y], i) => <Tree key={i} x={x} y={y} c={i % 2 ? '#4FB36F' : '#63BF6E'} />)}
      {/* boats */}
      <g className="drift"><path d="M1380 520 l 50 0 l -10 14 l -30 0z" fill="#F5875F" {...S1} /><path d="M1400 520 l 0 -34 l 22 30z" fill="#fff" {...S1} /></g>
      {/* compass */}
      <g transform="translate(1480 860)"><circle r="46" fill="#FFFBF0" {...S} /><path d="M0 -38 l 10 38 l -10 38 l -10 -38z" fill="#F5875F" {...S1} /><text y="-50" textAnchor="middle" fontFamily="Fredoka" fontWeight="600" fontSize="22" fill="#6B4F3A">N</text></g>
    </g>
  )
}

export function WorldMap() {
  const player = useGame((s) => s.player)
  const homes = useGame((s) => s.homes)
  const guestbooks = useGame((s) => s.guestbooks)
  const visited = useGame((s) => s.visited)
  const vp = useRef<HTMLDivElement>(null)
  const [t, setT] = useState({ x: 0, y: 0, k: 1 })
  const drag = useRef<{ x: number; y: number; tx: number; ty: number; moved: boolean } | null>(null)
  const [sel, setSel] = useState<CommunityHome | 'mine' | null>(null)

  const fit = () => {
    const b = vp.current!.getBoundingClientRect()
    const r = { width: b.width || window.innerWidth, height: b.height || window.innerHeight }
    const k = Math.max(0.3, Math.min(r.width / MW, r.height / MH) * 1.05)
    setT({ k, x: (r.width - MW * k) / 2, y: (r.height - MH * k) / 2 + 20 })
  }
  useEffect(() => { fit(); const t = window.setTimeout(fit, 450); return () => window.clearTimeout(t) }, [])

  const zoomAt = (cx: number, cy: number, f: number) => setT((p) => {
    const k = Math.min(4, Math.max(0.3, p.k * f))
    return { k, x: cx - ((cx - p.x) * k) / p.k, y: cy - ((cy - p.y) * k) / p.k }
  })
  const focus = (x: number, y: number, k = 1.6) => {
    const r = vp.current!.getBoundingClientRect()
    setT({ k, x: r.width / 2 - x * k - 160, y: r.height / 2 - y * k })
  }

  const myRegion = player ? regionById(player.regionId) : null
  const myHome = player ? homes[player.currentHomeId] : null
  const myPos = myRegion ? { x: myRegion.x - 40, y: myRegion.y + 70 } : null

  return (
    <div className="screen">
      <TopBar title="The World" subtitle="Find homes, visit friends, leave a note" icon="🗺" right={
        <div style={{ display: 'flex', gap: 6 }}>
          {player ? <button className="btn sm primary" onClick={() => go({ name: 'home' })}><Ico e="🏡" /> Return home</button> : <button className="btn sm primary" onClick={() => go({ name: 'onboarding' })}><Ico e="✨" /> Create my home</button>}
        </div>
      } />
      <div ref={vp} className="map-viewport"
        onWheel={(e) => { const r = vp.current!.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.12 : 0.89) }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, tx: t.x, ty: t.y, moved: false } }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true; setT((p) => ({ ...p, x: d.tx + dx, y: d.ty + dy })) }}
        onPointerUp={() => { window.setTimeout(() => { drag.current = null }, 0) }}
        onPointerLeave={() => { drag.current = null }}
      >
        <svg width={MW} height={MH} style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${t.k})`, transformOrigin: '0 0', transition: drag.current ? 'none' : 'transform 0.45s cubic-bezier(.2,.8,.2,1)', display: 'block' }}>
          <MapArt />
          {/* region labels */}
          {REGIONS.map((r) => (
            <g key={r.id} className="map-pin" onClick={() => { if (!drag.current?.moved) { focus(r.x, r.y); sfx('pop') } }}>
              <rect x={r.x - 110} y={r.y - 150} width="220" height="52" rx="26" fill="#FFFBF0" stroke="#fff" strokeWidth={4} />
              <text x={r.x} y={r.y - 125} textAnchor="middle" fontFamily="Fredoka" fontWeight="600" fontSize="22" fill="#6B4F3A">{r.emoji} {r.name}</text>
              <text x={r.x} y={r.y - 106} textAnchor="middle" fontFamily="Nunito Sans" fontSize="12" fill="#6B4F3A" opacity={0.7}>{r.inspired}</text>
            </g>
          ))}
          {/* community homes */}
          {COMMUNITY_HOMES.map((h) => (
            <g key={h.id} className="map-pin" onClick={() => { if (!drag.current?.moved) { setSel(h); focus(h.mapPos.x, h.mapPos.y, Math.max(t.k, 1.3)); sfx('pop') } }} role="button" aria-label={`Preview ${h.name}`}>
              <ellipse cx={h.mapPos.x} cy={h.mapPos.y + 4} rx="18" ry="6" fill="#6B4F3A" opacity={0.2} />
              <path d={`M${h.mapPos.x} ${h.mapPos.y} q -26 -30 -26 -48 a 26 26 0 1 1 52 0 q 0 18 -26 48z`} fill={regionById(h.regionId).color} stroke="#fff" strokeWidth={4} />
              <circle cx={h.mapPos.x} cy={h.mapPos.y - 48} r="17" fill="#FFFBF0" />
              <text x={h.mapPos.x} y={h.mapPos.y - 41} textAnchor="middle" fontSize="20">{visited.includes(h.id) ? '💌' : '🏠'}</text>
              <text x={h.mapPos.x} y={h.mapPos.y + 24} textAnchor="middle" fontFamily="Fredoka" fontWeight="600" fontSize="15" fill="#6B4F3A" stroke="#FFFBF0" strokeWidth={4} paintOrder="stroke">{h.ownerName}'s</text>
            </g>
          ))}
          {/* my home */}
          {myPos && myHome && (
            <g className="map-pin" onClick={() => { if (!drag.current?.moved) { setSel('mine'); sfx('pop') } }}>
              <path d={`M${myPos.x} ${myPos.y} q -30 -34 -30 -54 a 30 30 0 1 1 60 0 q 0 20 -30 54z`} fill="#3FBFA0" stroke="#fff" strokeWidth={5} />
              <text x={myPos.x} y={myPos.y - 46} textAnchor="middle" fontSize="26">⭐</text>
              <text x={myPos.x} y={myPos.y + 26} textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="17" fill="#2A9A80" stroke="#FFFBF0" strokeWidth={4} paintOrder="stroke">You live here</text>
            </g>
          )}
        </svg>
      </div>

      <div style={{ position: 'fixed', left: 16, bottom: 110, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 30 }}>
        <button className="btn icon" onClick={() => { const r = vp.current!.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 1.25) }} aria-label="Zoom in"><Plus size={20} /></button>
        <button className="btn icon" onClick={() => { const r = vp.current!.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 0.8) }} aria-label="Zoom out"><Minus size={20} /></button>
        <button className="btn icon" onClick={fit} aria-label="Show whole map"><LocateFixed size={20} /></button>
      </div>
      <div className="card" style={{ position: 'fixed', left: 70, bottom: 110, padding: '8px 12px', zIndex: 30, fontSize: 13, maxWidth: 260 }}>
        <b>Drag</b> to explore · <b>scroll</b> to zoom · tap a <b>pin</b> to peek inside
      </div>

      <AnimatePresence>
        {sel && (
          <motion.aside className="popover" key={typeof sel === 'string' ? sel : sel.id} style={{ right: 16, top: 84, width: 360, maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}>
            <button className="modal-close" style={{ top: -12, right: -12, width: 34, height: 34 }} onClick={() => setSel(null)} aria-label="Close"><X size={16} /></button>
            {sel === 'mine' && myHome && player ? (
              <>
                <div className="label">Your home · {regionById(myHome.regionId).name}</div>
                <h3 style={{ fontSize: 22 }}>{myHome.name}</h3>
                <div style={{ marginTop: 8, pointerEvents: 'none' }}><Room home={myHome} weather="sunny" mode="view" className="mini" /></div>
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  <button className="btn sm primary" onClick={() => go({ name: 'home' })}><Ico e="🏡" /> Go home</button>
                  <button className="btn sm sage" onClick={() => go({ name: 'neighbourhood' })}><Ico e="🌳" /> My neighbourhood</button>
                </div>
              </>
            ) : sel !== 'mine' && (
              <>
                <div className="label">{regionById(sel.regionId).emoji} {regionById(sel.regionId).name}</div>
                <h3 style={{ fontSize: 22 }}>{sel.name}</h3>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 6 }}>
                  <div style={{ width: 52, height: 64, background: '#DDF3D5', borderRadius: 16, display: 'grid', placeItems: 'end center', overflow: 'hidden' }}><AvatarArt avatar={sel.owner.look} size={40} /></div>
                  <div style={{ fontSize: 13 }}><b>{sel.owner.name}</b> <span style={{ opacity: 0.6 }}>{sel.owner.handle}</span><br />{sel.owner.bio}</div>
                </div>
                <div style={{ marginTop: 10, pointerEvents: 'none' }}><Room home={sel} weather={sel.weather} mode="view" className="mini" /></div>
                <p className="hand" style={{ fontSize: 19, lineHeight: 1.15, margin: '8px 0' }}>{sel.description}</p>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  <span className="chip"><Ico e="📖" /> {sel.guestbook.length + (guestbooks[sel.id]?.length ?? 0)} guestbook notes</span>
                  <span className="chip"><Ico e="✦" /> {sel.publicMemories.length} public memories</span>
                  {Object.entries(sel.reactions).slice(0, 2).map(([r, n]) => <span key={r} className="chip">{r} {n}</span>)}
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
                  <button className="btn primary" onClick={() => { sfx('door'); go({ name: 'visit', homeId: sel.id }) }}><Ico e="🚪" /> Visit {sel.ownerName}'s home</button>
                  <button className="btn sm" onClick={() => openOverlay({ name: 'guestbook', homeId: sel.id })}>Guestbook</button>
                </div>
              </>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}
