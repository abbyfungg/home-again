import { motion } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import { X, Play, Pause, Square, SkipBack, SkipForward, Mic, Upload, BookmarkPlus } from 'lucide-react'
import { closeOverlay, useGame, setState, toast } from '../state/store'
import { addMemory } from '../state/actions'
import { HOME_SOUNDS, MIXTAPE_BASE, COMMUNITY_RADIO, SAMPLE_DIARY_TRACKS, MY_MEMORIES_SAMPLE, communityHomeById } from '../data/community'
import type { RadioStation, RadioTrack } from '../types'
import { playTrack, stopTrack, pauseTrack, resumeTrack, usePlayer } from '../audio/players'
import { play, sfx, startRecording } from '../audio/engine'

const uploaded: RadioTrack[] = []

export function useStations(homeId?: string): RadioStation[] {
  const memories = useGame((s) => s.memories)
  const [, bump] = useState(0)
  void bump
  return useMemo(() => {
    const visiting = homeId ? communityHomeById(homeId) : undefined
    if (visiting) return [visiting.station, COMMUNITY_RADIO]
    const recordings: RadioTrack[] = memories.filter((m) => m.type === 'audio').map((m) => ({ id: 'mem-' + m.id, title: m.title, type: m.assetUrl?.startsWith('data:audio') ? 'recording' : 'speech', source: m.assetUrl?.startsWith('data:audio') ? m.assetUrl : `${m.title}. ${m.description}` }))
    const diaries: RadioTrack[] = memories.filter((m) => m.type === 'diary').map((m) => ({ id: 'diary-' + m.id, title: `Dear diary: ${m.title}`, type: 'speech', source: `${m.title}. ${m.createdAt}. ${m.description}` }))
    return [
      { id: 'my-memories', name: 'My Memories', freq: 89.1, blurb: 'Your own voice recordings', tracks: [...recordings, ...MY_MEMORIES_SAMPLE] },
      { id: 'diary-fm', name: 'Diary FM', freq: 91.5, blurb: 'Your diary entries, read aloud', tracks: [...diaries, ...SAMPLE_DIARY_TRACKS] },
      HOME_SOUNDS,
      { ...MIXTAPE_BASE, tracks: [...MIXTAPE_BASE.tracks, ...uploaded] },
      COMMUNITY_RADIO,
    ]
  }, [memories, homeId])
}

const MIN = 87.5, MAX = 108

export function Radio({ homeId }: { homeId?: string }) {
  const stations = useStations(homeId)
  const player = usePlayer()
  const saved = useGame((s) => s.radio)
  const volume = useGame((s) => s.settings.volume)
  const initial = stations.find((s) => s.id === (player.stationId ?? saved.stationId)) ?? stations[0]
  const [freq, setFreq] = useState(initial.freq)
  const [trackIdx, setTrackIdx] = useState(0)
  const [rec, setRec] = useState<{ stop: () => Promise<string> } | null>(null)
  const staticH = useRef<ReturnType<typeof play> | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const station = stations.reduce((a, b) => (Math.abs(b.freq - freq) < Math.abs(a.freq - freq) ? b : a))
  const tuned = Math.abs(station.freq - freq) < 0.35
  const tracks = station.tracks
  const track = player.track && player.stationId === station.id ? player.track : tracks[Math.min(trackIdx, tracks.length - 1)]
  const isPlaying = player.playing && player.stationId === station.id

  const start = (st: RadioStation, idx: number) => {
    const t = st.tracks[idx]
    if (!t) return
    setTrackIdx(idx)
    setState((s) => ({ ...s, radio: { stationId: st.id, trackIndex: idx } }))
    const auto = t.type === 'speech' || t.type === 'recording' || t.type === 'file'
    playTrack(t, st.id, homeId ?? null, auto ? () => start(st, (idx + 1) % st.tracks.length) : undefined)
  }

  const tuneTo = (f: number, snap = false) => {
    const clamped = Math.min(MAX, Math.max(MIN, f))
    const near = stations.reduce((a, b) => (Math.abs(b.freq - clamped) < Math.abs(a.freq - clamped) ? b : a))
    const final = snap ? near.freq : clamped
    setFreq(final)
    if (Math.abs(near.freq - final) >= 0.35) {
      if (!staticH.current) staticH.current = play('static', 0.25)
    } else {
      staticH.current?.stop(); staticH.current = null
      if (near.id !== player.stationId || !player.playing) start(near, 0)
    }
  }

  // knob drag
  const knob = useRef<{ x: number; f: number } | null>(null)
  const onKnobDown = (e: React.PointerEvent) => { (e.target as Element).setPointerCapture(e.pointerId); knob.current = { x: e.clientX, f: freq } }
  const onKnobMove = (e: React.PointerEvent) => { if (knob.current) tuneTo(knob.current.f + (e.clientX - knob.current.x) / 18) }
  const onKnobUp = () => { if (knob.current) { knob.current = null; tuneTo(freq, true) } }

  const pct = (f: number) => ((f - MIN) / (MAX - MIN)) * 100

  const record = async () => {
    if (rec) {
      const url = await rec.stop()
      setRec(null)
      addMemory({ title: `Voice note · ${new Date().toLocaleDateString()}`, description: 'A little recording for future me.', type: 'audio', assetUrl: url, visibility: 'private' })
      toast('Recording saved to My Memories & your journal', '🎙')
      return
    }
    try { stopTrack(); setRec(await startRecording()); sfx('click') } catch { toast('Microphone not available in this browser', '🎙') }
  }
  const saveToJournal = () => {
    if (!track) return
    addMemory({ title: `On the radio: ${track.title}`, description: `Heard on ${station.name} (${station.freq} FM).`, type: 'audio', assetUrl: 'track:' + track.id, visibility: 'private' })
    toast('Saved to your journal', '📒')
  }

  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeOverlay}>
      <motion.div initial={{ y: 60, scale: 0.9 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: 'spring', damping: 18 }} onClick={(e) => e.stopPropagation()} style={{ marginTop: 40 }} role="dialog" aria-modal aria-label="Radio">
        <div className="radio-body">
          <div className="radio-handle" />
          <button className="modal-close" onClick={closeOverlay} aria-label="Close radio"><X size={20} /></button>
          <div style={{ display: 'flex', gap: 20, alignItems: 'stretch' }}>
            <div className={`speaker ${isPlaying ? 'playing' : ''}`} aria-hidden />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', color: '#fff' }}>
                <h2 style={{ fontSize: '1.5rem', textShadow: '0 2px 0 rgba(0,0,0,0.15)' }}>{homeId ? communityHomeById(homeId)?.name + ' radio' : 'Home Radio'}</h2>
                <span style={{ fontFamily: 'var(--display)', fontSize: 22 }}>{freq.toFixed(1)} FM</span>
              </div>
              <div className="dial-window" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); tuneTo(MIN + ((e.clientX - r.left) / r.width) * (MAX - MIN), true) }} role="slider" aria-label="Tuning dial" aria-valuemin={MIN} aria-valuemax={MAX} aria-valuenow={freq} tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'ArrowRight') { const n = stations.find((s) => s.freq > freq + 0.1); if (n) tuneTo(n.freq, true) } if (e.key === 'ArrowLeft') { const p = [...stations].reverse().find((s) => s.freq < freq - 0.1); if (p) tuneTo(p.freq, true) } }}>
                {Array.from({ length: 41 }).map((_, i) => <div key={i} style={{ position: 'absolute', left: `${(i / 40) * 100}%`, bottom: 0, width: 1.5, height: i % 5 === 0 ? 14 : 7, background: '#6B4F3A' }} />)}
                {stations.map((s) => (
                  <div key={s.id} style={{ position: 'absolute', left: `${pct(s.freq)}%`, top: 6, transform: 'translateX(-50%)', fontSize: 10, fontWeight: 800, whiteSpace: 'nowrap', color: s.id === station.id && tuned ? '#F5875F' : '#6B4F3A' }}>
                    {s.name}
                  </div>
                ))}
                <div className="dial-needle" style={{ left: `${pct(freq)}%` }} />
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {stations.map((s) => <button key={s.id} className={`btn sm ${s.id === station.id && tuned ? 'active' : ''}`} onClick={() => tuneTo(s.freq, true)}>{s.name}</button>)}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 18, marginTop: 18, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="cassette">
              <div style={{ position: 'absolute', top: 10, left: 14, right: 14, height: 34, background: '#FFE3A8', borderRadius: 6, padding: '2px 8px', overflow: 'hidden' }}>
                <div className="hand" style={{ fontSize: 17, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tuned ? track?.title ?? '—' : '~ static ~'}</div>
              </div>
              <div style={{ position: 'absolute', bottom: 16, left: 0, right: 0, display: 'flex', justifyContent: 'space-around' }}>
                <div className={`reel ${isPlaying ? 'spinning' : ''}`} /><div className={`reel ${isPlaying ? 'spinning' : ''}`} />
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 220, background: '#FFFBF0', borderRadius: 20, padding: 12, boxShadow: 'inset 0 3px 8px rgba(107,79,58,0.15)' }}>
              <div className="label">{station.name} · {station.blurb}</div>
              <div className="scroll-y" style={{ maxHeight: 112, marginTop: 6 }}>
                {tracks.map((t, i) => (
                  <button key={t.id} onClick={() => start(station, i)} style={{ display: 'flex', width: '100%', gap: 8, padding: '4px 6px', borderRadius: 10, border: 'none', background: track?.id === t.id ? '#FFF1C2' : 'transparent', textAlign: 'left', fontSize: 14, fontWeight: track?.id === t.id ? 800 : 600 }}>
                    <span>{t.type === 'speech' ? '🗣' : t.type === 'recording' ? '🎙' : t.type === 'ambient' ? '🌧' : '🎵'}</span>
                    <span style={{ flex: 1 }}>{t.title}</span>
                    {track?.id === t.id && isPlaying && <span className="twinkle">♪</span>}
                  </button>
                ))}
              </div>
              {player.track?.type === 'speech' && isPlaying && <div style={{ fontSize: 12, marginTop: 6, opacity: 0.8 }}>Caption: “{player.track.source.slice(0, 120)}…”</div>}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 16, flexWrap: 'wrap' }}>
            <button className="btn icon" aria-label="Previous track" onClick={() => start(station, (tracks.findIndex((t) => t.id === track?.id) - 1 + tracks.length) % tracks.length)}><SkipBack size={20} /></button>
            <button className="btn icon primary" aria-label={isPlaying ? 'Pause' : 'Play'} style={{ width: 56, height: 56, borderRadius: '50%' }} onClick={() => (isPlaying ? pauseTrack() : player.track && player.stationId === station.id ? resumeTrack() : start(station, Math.max(0, tracks.findIndex((t) => t.id === track?.id))))}>{isPlaying ? <Pause size={24} /> : <Play size={24} />}</button>
            <button className="btn icon" aria-label="Stop" onClick={() => stopTrack()}><Square size={18} /></button>
            <button className="btn icon" aria-label="Next track" onClick={() => start(station, (tracks.findIndex((t) => t.id === track?.id) + 1) % tracks.length)}><SkipForward size={20} /></button>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fff', fontWeight: 800 }}>Vol
              <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setState((s) => ({ ...s, settings: { ...s.settings, volume: +e.target.value } }))} aria-label="Volume" />
            </label>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
              <div className="knob" style={{ transform: `rotate(${(freq - MIN) * 14}deg)` }} onPointerDown={onKnobDown} onPointerMove={onKnobMove} onPointerUp={onKnobUp} title="Drag to tune" aria-hidden />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
            {!homeId && <button className={`btn sm ${rec ? 'primary' : 'rose'}`} onClick={record}><Mic size={15} /> {rec ? 'Stop & save recording' : 'Record a voice memory'}</button>}
            {!homeId && station.id === 'mixtape' && (
              <>
                <button className="btn sm" onClick={() => fileRef.current?.click()}><Upload size={15} /> Add music I own</button>
                <input ref={fileRef} type="file" accept="audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) { uploaded.push({ id: 'up-' + Date.now(), title: f.name.replace(/\.[^.]+$/, ''), type: 'file', source: URL.createObjectURL(f), credit: 'your music' }); toast('Added to My Mixtape for this session', '🎵'); setTrackIdx(tracks.length) } }} />
              </>
            )}
            <button className="btn sm butter" onClick={saveToJournal}><BookmarkPlus size={15} /> Save to journal</button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
