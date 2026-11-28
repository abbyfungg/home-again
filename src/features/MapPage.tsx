import { go, useGame } from '../state/store'
import { COMMUNITY_HOMES } from '../data/community'
import { regionById } from '../data/world'
import { AvatarArt, DEFAULT_AVATAR } from '../art/AvatarArt'
import { Ico } from '../components/Icon'
import { sfx } from '../audio/engine'
import type { Avatar } from '../types'

/** Hand-drawn world map (Figma "The world map"): soft region blobs, friend cards, dashed paths. */
const FRIENDS: Record<string, { x: number; y: number }> = {
  'home-ca': { x: 25, y: 23 }, 'home-dorm': { x: 4.5, y: 34 }, 'home-sh': { x: 66, y: 15 }, 'home-hk': { x: 81, y: 37 }, 'home-jp': { x: 58, y: 60 },
}
const LABELS = [
  { id: 'maple', x: 11, y: 47 }, { id: 'lanes', x: 53, y: 26 }, { id: 'harbour', x: 76, y: 51 }, { id: 'valley', x: 46, y: 85 },
]

function Face({ look }: { look: Avatar }) {
  return <span className="map-face" aria-hidden><span><AvatarArt avatar={look} size={46} /></span></span>
}

export function MapPage() {
  const player = useGame((s) => s.player)
  const home = useGame((s) => (s.player ? s.homes[s.player.currentHomeId] : undefined))
  const visited = useGame((s) => s.visited)
  return (
    <div className="map-page">
      <header className="page-head">
        <div><h1>The world map</h1><p>Fictional places inspired by real ones. Click a friend to visit their home.</p></div>
      </header>
      <div className="map-board">
        <svg className="map-blobs" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden>
          <path d="M60 120 C 120 40, 330 30, 420 90 C 470 140, 440 300, 380 360 C 300 430, 120 440, 70 360 C 20 290, 20 190, 60 120 Z" fill="#FBE3D6" />
          <path d="M500 80 C 600 20, 860 40, 940 130 C 990 200, 960 330, 870 360 C 760 400, 600 380, 540 320 C 480 260, 440 130, 500 80 Z" fill="#E7DBF7" />
          <path d="M420 380 C 470 330, 640 330, 690 390 C 730 450, 640 510, 540 505 C 440 500, 380 440, 420 380 Z" fill="#DDEFD6" />
          <path d="M200 200 C 380 150, 560 160, 640 180 M 640 180 C 600 280, 560 360, 540 420" fill="none" stroke="#5B3A2E" strokeWidth="2" strokeDasharray="8 8" />
          <path d="M270 140 C 470 120, 690 150, 860 210" fill="none" stroke="#5B3A2E" strokeWidth="2" strokeDasharray="8 8" />
          {[[220, 440], [740, 440], [110, 470]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q 12 -10 24 0 q 12 10 24 0`} fill="none" stroke="#5B3A2E" strokeWidth="2" />)}
        </svg>
        {LABELS.map((l) => { const r = regionById(l.id); return (
          <div key={l.id} className="map-label" style={{ left: `${l.x}%`, top: `${l.y}%` }}><b>{r.emoji} {r.name}</b><small>{r.inspired}</small></div>
        ) })}
        {COMMUNITY_HOMES.map((h) => { const p = FRIENDS[h.id]; if (!p) return null; return (
          <button key={h.id} className={`map-friend ${h.id === 'home-hk' ? 'hl' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} onClick={() => { sfx('door'); go({ name: 'visit', homeId: h.id }) }}>
            <Face look={h.owner.look} /><span><b>{h.owner.name}{visited.includes(h.id) ? ' ✓' : ''}</b><small>{h.name}</small></span>
          </button>
        ) })}
        <span className="map-note hand" style={{ left: '83%', top: '30%' }}>click to visit!</span>
        {player && home && (
          <button className="map-friend you" style={{ left: '74%', top: '64%' }} onClick={() => go({ name: 'home' })}>
            <Face look={player.avatar ?? DEFAULT_AVATAR} /><span><b>You</b><small>{home.name}</small></span>
          </button>
        )}
        <button className="btn sm map-street" onClick={() => go({ name: 'neighbourhood' })}><Ico e="🌳" size={14} /> Walk down my street</button>
      </div>
    </div>
  )
}
