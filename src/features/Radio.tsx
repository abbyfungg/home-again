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

  const title = homeId ? `${communityHomeById(homeId)?.owner.name}'s radio` : 'Home radio'
  return (
    <motion.div className="page-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal aria-label="Radio">
      <div className="page-inner">
        <header className="page-head">
          <div><h1>{title}</h1><p>Your memories, read aloud. Home sounds. Mixtapes. Other people's homes.</p></div>
          <button className="btn icon" onClick={closeOverlay} aria-label="Close radio"><X size={18} /></button>
        </header>
        <div className="radio-page">
          <div>
            <div className="radio-set">
              <div className="radio-antenna" style={{ rotate: isPlaying ? '-2deg' : '0deg' }} aria-hidden />
              <div className="radio-brand hand">home again</div>
              <div className={`radio-grille ${isPlaying ? 'playing' : ''}`} aria-hidden>{Array.from({ length: 37 }).map((_, i) => <i key={i} />)}</div>
              <div className="radio-right">
                <div className="radio-display" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); tuneTo(MIN + ((e.clientX - r.left) / r.width) * (MAX - MIN), true) }}
                  role="slider" aria-label="Tuning dial" aria-valuemin={MIN} aria-valuemax={MAX} aria-valuenow={freq} tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'ArrowRight') { const n = stations.find((s) => s.freq > freq + 0.1); if (n) tuneTo(n.freq, true) } if (e.key === 'ArrowLeft') { const q = [...stations].reverse().find((s) => s.freq < freq - 0.1); if (q) tuneTo(q.freq, true) } }}>
                  <div className="ticks">{Array.from({ length: 31 }).map((_, i) => <i key={i} style={{ height: i % 5 === 0 ? 12 : 7 }} />)}</div>
                  <div className="needle" style={{ left: `${pct(freq)}%` }} />
                  <div className="readout"><b>{freq.toFixed(1)} FM</b><span>{tuned ? station.name.toUpperCase() : '~ static ~'}</span></div>
                </div>
                <div className="radio-knobs">
                  <div><div className="r-knob" style={{ transform: `rotate(${(freq - MIN) * 14}deg)` }} onPointerDown={onKnobDown} onPointerMove={onKnobMove} onPointerUp={onKnobUp} title="Drag to tune" /><span>tune</span></div>
                  <label><input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setState((st) => ({ ...st, settings: { ...st.settings, volume: +e.target.value } }))} aria-label="Volume" className="sr-only" />
                    <div className="r-knob" style={{ transform: `rotate(${volume * 270 - 135}deg)` }} onClick={() => setState((st) => ({ ...st, settings: { ...st.settings, volume: st.settings.volume >= 1 ? 0.2 : Math.round((st.settings.volume + 0.2) * 10) / 10 } }))} /><span>volume</span></label>
                </div>
              </div>
            </div>
            <div className="radio-controls">
              <button className="btn icon" aria-label="Previous track" onClick={() => start(station, (tracks.findIndex((t) => t.id === track?.id) - 1 + tracks.length) % tracks.length)}><SkipBack size={16} /></button>
              <button className="btn primary" aria-label={isPlaying ? 'Pause' : 'Play'} onClick={() => (isPlaying ? pauseTrack() : player.track && player.stationId === station.id ? resumeTrack() : start(station, Math.max(0, tracks.findIndex((t) => t.id === track?.id))))}>{isPlaying ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Play</>}</button>
              <button className="btn icon" aria-label="Stop" onClick={() => stopTrack()}><Square size={14} /></button>
              <button className="btn icon" aria-label="Next track" onClick={() => start(station, (tracks.findIndex((t) => t.id === track?.id) + 1) % tracks.length)}><SkipForward size={16} /></button>
              {!homeId && <button className={`btn sm ${rec ? 'primary' : ''}`} onClick={record}><Mic size={14} /> {rec ? 'Stop & save recording' : 'Record a voice memory'}</button>}
              <button className="btn sm" onClick={saveToJournal}><BookmarkPlus size={14} /> Save to journal</button>
              {!homeId && station.id === 'mixtape' && (<>
                <button className="btn sm" onClick={() => fileRef.current?.click()}><Upload size={14} /> Add music I own</button>
                <input ref={fileRef} type="file" accept="audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) { uploaded.push({ id: 'up-' + Date.now(), title: f.name.replace(/\.[^.]+$/, ''), type: 'file', source: URL.createObjectURL(f), credit: 'your music' }); toast('Added to My Mixtape for this session', '🎵'); setTrackIdx(tracks.length) } }} />
              </>)}
            </div>
            <div className="now-playing paper-card">
              <div className="label">Now playing</div>
              <div>{tuned ? track?.title ?? '—' : 'Static between stations…'}</div>
              {player.track?.type === 'speech' && isPlaying && <div style={{ fontSize: 12, marginTop: 4, opacity: 0.75 }}>“{player.track.source.slice(0, 120)}…”</div>}
              <div className="np-tracks">{tracks.map((t, i) => <button key={t.id} className={track?.id === t.id ? 'on' : ''} onClick={() => start(station, i)}>{t.title}</button>)}</div>
            </div>
          </div>
          <aside className="paper-card stations">
            <h2>Stations</h2>
            {stations.map((st) => (
              <button key={st.id} className={`station ${st.id === station.id && tuned ? 'on' : ''}`} onClick={() => tuneTo(st.freq, true)}>
                <b>{st.freq.toFixed(1)}</b><span><span className="st-name">{st.name}</span><span className="st-blurb">{st.blurb}</span></span>
                {st.id === station.id && tuned && isPlaying && <em>♪ on air</em>}
              </button>
            ))}
          </aside>
        </div>
      </div>
    </motion.div>
  )
}
