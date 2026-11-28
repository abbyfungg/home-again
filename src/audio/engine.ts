/**
 * HOME AGAIN sound engine.
 * Every ambient sound and every tune is synthesised live with the Web Audio API,
 * so the prototype ships with zero copyrighted audio. Real recordings can be dropped
 * into public/assets/audio and played through playUrl().
 */

let ctx: AudioContext | null = null
let master: GainNode
let noiseBuf: AudioBuffer
let masterVolume = 0.7

export function ensure(): AudioContext {
  if (!ctx) {
    ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    master = ctx.createGain()
    master.gain.value = masterVolume
    master.connect(ctx.destination)
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function setMasterVolume(v: number) {
  masterVolume = v
  if (ctx) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05)
}

export type Handle = { stop: () => void; setGain: (v: number) => void }

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
const rand = (a: number, b: number) => a + Math.random() * (b - a)

function noise(out: AudioNode, opts: { type?: BiquadFilterType; freq?: number; q?: number; gain?: number }) {
  const c = ensure()
  const src = c.createBufferSource()
  src.buffer = noiseBuf
  src.loop = true
  const f = c.createBiquadFilter()
  f.type = opts.type ?? 'lowpass'
  f.frequency.value = opts.freq ?? 1000
  f.Q.value = opts.q ?? 0.7
  const g = c.createGain()
  g.gain.value = opts.gain ?? 0.1
  src.connect(f).connect(g).connect(out)
  src.start()
  return { src, f, g }
}

function blip(out: AudioNode, t: number, freq: number, dur: number, gain: number, type: OscillatorType = 'sine', freqEnd?: number) {
  const c = ensure()
  const o = c.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + dur + 0.05)
}

function burst(out: AudioNode, t: number, dur: number, gain: number, freq = 2000, type: BiquadFilterType = 'highpass') {
  const c = ensure()
  const src = c.createBufferSource()
  src.buffer = noiseBuf
  const f = c.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  const g = c.createGain()
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(out)
  src.start(t, Math.random() * 1.5)
  src.stop(t + dur + 0.02)
}

/* ---------------- ambient generators ---------------- */

type Gen = (out: GainNode) => () => void

function every(min: number, max: number, fn: () => void) {
  let id: number
  const loop = () => {
    fn()
    id = window.setTimeout(loop, rand(min, max))
  }
  id = window.setTimeout(loop, rand(min, max))
  return () => window.clearTimeout(id)
}

const GENS: Record<string, Gen> = {
  rain: (out) => {
    const c = ensure()
    const a = noise(out, { type: 'lowpass', freq: 1400, gain: 0.22 })
    const b = noise(out, { type: 'bandpass', freq: 5000, q: 0.5, gain: 0.05 })
    const stop = every(30, 160, () => blip(out, c.currentTime, rand(1800, 4200), 0.04, 0.025, 'sine', rand(900, 1500)))
    return () => { stop(); a.src.stop(); b.src.stop() }
  },
  kitchen: (out) => {
    const c = ensure()
    const sizzle = noise(out, { type: 'bandpass', freq: 3200, q: 0.6, gain: 0.05 })
    const fan = noise(out, { type: 'lowpass', freq: 220, gain: 0.08 })
    const s1 = every(200, 600, () => sizzle.g.gain.setTargetAtTime(rand(0.02, 0.09), c.currentTime, 0.1))
    const s2 = every(900, 2600, () => {
      const t = c.currentTime
      blip(out, t, rand(1700, 2600), 0.5, 0.04, 'triangle')
      if (Math.random() > 0.5) blip(out, t + 0.12, rand(1900, 2800), 0.4, 0.03, 'triangle')
    })
    const s3 = every(1500, 3500, () => burst(out, c.currentTime, 0.08, 0.06, 1200, 'bandpass'))
    return () => { s1(); s2(); s3(); sizzle.src.stop(); fan.src.stop() }
  },
  birds: (out) => {
    const c = ensure()
    const wind = noise(out, { type: 'lowpass', freq: 500, gain: 0.04 })
    const stop = every(400, 2200, () => {
      const t = c.currentTime
      const base = rand(2400, 3600)
      const n = Math.floor(rand(2, 6))
      for (let i = 0; i < n; i++) blip(out, t + i * rand(0.08, 0.14), base * rand(0.95, 1.1), 0.07, 0.05, 'sine', base * rand(1.2, 1.5))
    })
    const stop2 = every(2500, 6000, () => {
      const t = c.currentTime
      blip(out, t, 1400, 0.25, 0.03, 'sine', 1100)
      blip(out, t + 0.3, 1100, 0.35, 0.03, 'sine', 900)
    })
    return () => { stop(); stop2(); wind.src.stop() }
  },
  street: (out) => {
    const c = ensure()
    const traffic = noise(out, { type: 'lowpass', freq: 320, gain: 0.12 })
    const voices = noise(out, { type: 'bandpass', freq: 700, q: 3, gain: 0.02 })
    const s1 = every(150, 350, () => voices.g.gain.setTargetAtTime(Math.random() > 0.6 ? rand(0.02, 0.05) : 0.003, c.currentTime, 0.05))
    const s2 = every(4000, 9000, () => {
      const t = c.currentTime
      blip(out, t, 2100, 0.6, 0.04); blip(out, t, 2650, 0.5, 0.03)
      blip(out, t + 0.18, 2100, 0.6, 0.04); blip(out, t + 0.18, 2650, 0.5, 0.03)
    })
    const s3 = every(3000, 7000, () => {
      const t = c.currentTime
      traffic.f.frequency.setTargetAtTime(900, t, 0.6)
      traffic.g.gain.setTargetAtTime(0.2, t, 0.6)
      traffic.f.frequency.setTargetAtTime(320, t + 1.6, 0.6)
      traffic.g.gain.setTargetAtTime(0.12, t + 1.6, 0.6)
    })
    return () => { s1(); s2(); s3(); traffic.src.stop(); voices.src.stop() }
  },
  tv: (out) => {
    const c = ensure()
    const muffle = c.createBiquadFilter()
    muffle.type = 'lowpass'
    muffle.frequency.value = 900
    muffle.connect(out)
    const talk = noise(muffle, { type: 'bandpass', freq: 600, q: 4, gain: 0.05 })
    const s1 = every(90, 220, () => {
      talk.g.gain.setTargetAtTime(Math.random() > 0.3 ? rand(0.03, 0.09) : 0.004, c.currentTime, 0.03)
      talk.f.frequency.setTargetAtTime(rand(400, 900), c.currentTime, 0.05)
    })
    const s2 = every(5000, 11000, () => {
      const t = c.currentTime
      for (let i = 0; i < 8; i++) burst(muffle, t + i * 0.12, 0.1, 0.05, 800, 'bandpass')
    })
    const s3 = every(3000, 6000, () => {
      const t = c.currentTime
      ;[60, 64, 67, 72].forEach((m, i) => blip(muffle, t + i * 0.18, mtof(m), 0.3, 0.025, 'square'))
    })
    return () => { s1(); s2(); s3(); talk.src.stop(); muffle.disconnect() }
  },
  fire: (out) => {
    const c = ensure()
    const roar = noise(out, { type: 'lowpass', freq: 420, gain: 0.16 })
    const s1 = every(25, 180, () => burst(out, c.currentTime, rand(0.005, 0.03), rand(0.05, 0.25), rand(1500, 4000)))
    const s2 = every(300, 900, () => roar.g.gain.setTargetAtTime(rand(0.1, 0.2), c.currentTime, 0.2))
    return () => { s1(); s2(); roar.src.stop() }
  },
  night: (out) => {
    const c = ensure()
    const wind = noise(out, { type: 'lowpass', freq: 300, gain: 0.04 })
    const s1 = every(500, 1200, () => {
      const t = c.currentTime
      const f = rand(4200, 4800)
      for (let i = 0; i < 3; i++) blip(out, t + i * 0.05, f, 0.03, 0.02)
    })
    const s2 = every(3000, 7000, () => {
      const t = c.currentTime
      blip(out, t, 420, 0.18, 0.03, 'sine', 300)
      blip(out, t + 0.25, 420, 0.18, 0.03, 'sine', 300)
    })
    return () => { s1(); s2(); wind.src.stop() }
  },
  static: (out) => {
    const n = noise(out, { type: 'bandpass', freq: 2500, q: 0.4, gain: 0.12 })
    return () => n.src.stop()
  },
}

/* ---------------- original tunes ---------------- */

type Song = {
  bpm: number
  beatsPerBar: number
  chords: number[][] // midi notes per bar
  melody: [number | null, number][] // [midi | rest, beats]
  voice: 'keys' | 'musicbox' | 'pluck' | 'chime'
  drums?: boolean
  bed?: string
}

const SONGS: Record<string, Song> = {
  'lofi-sunday': {
    bpm: 78, beatsPerBar: 4, voice: 'keys', drums: true,
    chords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]],
    melody: [[72, 1], [69, 0.5], [67, 1.5], [null, 1], [71, 1], [67, 1], [64, 2], [69, 1.5], [67, 0.5], [65, 1], [64, 1], [67, 2], [null, 2]],
  },
  'lofi-rain': {
    bpm: 68, beatsPerBar: 4, voice: 'keys', drums: true, bed: 'rain',
    chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 60], [55, 59, 62, 64]],
    melody: [[76, 1.5], [74, 0.5], [72, 2], [69, 1], [72, 1], [74, 2], [72, 1.5], [71, 0.5], [69, 2], [67, 1], [69, 3]],
  },
  'walk-home': {
    bpm: 104, beatsPerBar: 4, voice: 'pluck', drums: true,
    chords: [[48, 55, 64], [53, 57, 65], [50, 57, 65], [55, 59, 67]],
    melody: [[67, 0.5], [69, 0.5], [72, 1], [72, 0.5], [74, 0.5], [76, 1], [77, 0.5], [76, 0.5], [74, 1], [72, 1], [69, 1], [67, 0.5], [69, 0.5], [71, 1], [74, 1], [72, 2], [null, 2]],
  },
  lullaby: {
    bpm: 76, beatsPerBar: 3, voice: 'musicbox',
    chords: [[48, 55, 64], [53, 60, 65], [55, 62, 67], [48, 55, 64]],
    melody: [[76, 1], [79, 1], [77, 1], [76, 2], [72, 1], [74, 1], [76, 1], [74, 1], [72, 3]],
  },
  musicbox: {
    bpm: 84, beatsPerBar: 3, voice: 'musicbox',
    chords: [[45, 52, 60], [50, 57, 65], [52, 59, 64], [45, 52, 57]],
    melody: [[81, 1], [76, 1], [79, 1], [77, 1.5], [76, 0.5], [74, 1], [76, 1], [72, 1], [74, 1], [69, 3]],
  },
  icecream: {
    bpm: 132, beatsPerBar: 4, voice: 'chime',
    chords: [[48, 55, 64], [53, 57, 65], [48, 55, 64], [55, 59, 67]],
    melody: [[79, 0.5], [76, 0.5], [79, 0.5], [84, 0.5], [83, 0.5], [79, 0.5], [76, 1], [77, 0.5], [81, 0.5], [79, 0.5], [77, 0.5], [76, 1], [74, 1], [72, 0.5], [74, 0.5], [76, 0.5], [79, 0.5], [77, 0.5], [74, 0.5], [76, 1], [74, 0.5], [71, 0.5], [72, 2], [null, 1]],
  },
}

function note(out: AudioNode, voice: Song['voice'], t: number, m: number, dur: number, gain: number) {
  const c = ensure()
  const f = mtof(m)
  const g = c.createGain()
  g.connect(out)
  const oscs: OscillatorNode[] = []
  const mk = (type: OscillatorType, freq: number, det = 0) => {
    const o = c.createOscillator()
    o.type = type
    o.frequency.value = freq
    o.detune.value = det
    o.connect(g)
    oscs.push(o)
  }
  if (voice === 'keys') {
    mk('sine', f); mk('triangle', f, 6)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(gain, t + 0.03)
    g.gain.setTargetAtTime(gain * 0.5, t + 0.05, 0.3)
    g.gain.setTargetAtTime(0.0001, t + dur, 0.25)
  } else if (voice === 'musicbox' || voice === 'chime') {
    mk('sine', f); mk('sine', f * 2, 3)
    if (voice === 'chime') mk('triangle', f)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain, t + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.5, dur * 1.6))
  } else {
    mk('triangle', f); mk('square', f, 4)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain * 0.6, t + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
  }
  oscs.forEach((o) => { o.start(t); o.stop(t + dur + 2) })
}

function playSong(id: string, out: GainNode): () => void {
  const song = SONGS[id]
  const c = ensure()
  const beat = 60 / song.bpm
  const bar = beat * song.beatsPerBar
  const loopLen = bar * song.chords.length
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = song.voice === 'keys' ? 2200 : 6000
  lp.connect(out)
  let stopped = false
  let timer: number
  let bedStop: (() => void) | undefined
  if (song.bed) {
    const bedGain = c.createGain()
    bedGain.gain.value = 0.35
    bedGain.connect(out)
    const s = GENS[song.bed](bedGain)
    bedStop = () => { s(); bedGain.disconnect() }
  }
  const schedule = (start: number) => {
    if (stopped) return
    song.chords.forEach((ch, i) => {
      const t = start + i * bar
      if (song.voice === 'musicbox' || song.voice === 'chime') {
        for (let b = 0; b < song.beatsPerBar; b++) note(lp, song.voice, t + b * beat, ch[b % ch.length] + 12, beat, 0.05)
      } else if (song.voice === 'pluck') {
        for (let b = 0; b < song.beatsPerBar; b++) note(lp, 'pluck', t + b * beat, ch[b % ch.length], beat, 0.06)
      } else {
        ch.forEach((m) => note(lp, 'keys', t, m, bar * 0.95, 0.045))
      }
      if (song.drums) {
        for (let b = 0; b < song.beatsPerBar; b++) {
          const bt = t + b * beat
          if (b % 2 === 0) blip(out, bt, 120, 0.25, 0.25, 'sine', 45)
          else burst(out, bt, 0.12, 0.08, 1800, 'bandpass')
          burst(out, bt + beat / 2, 0.03, 0.025, 7000)
          if (id === 'walk-home') burst(out, bt, 0.03, 0.02, 7000)
        }
      }
    })
    let mt = start
    for (const [m, beats] of song.melody) {
      if (m !== null) note(lp, song.voice, mt, m, beats * beat, song.voice === 'keys' ? 0.07 : 0.08)
      mt += beats * beat
    }
    const next = start + loopLen
    timer = window.setTimeout(() => schedule(next), (next - c.currentTime - 0.3) * 1000)
  }
  schedule(c.currentTime + 0.08)
  return () => { stopped = true; window.clearTimeout(timer); bedStop?.(); window.setTimeout(() => lp.disconnect(), 600) }
}

/* ---------------- public API ---------------- */

export const SOURCES = { ambient: Object.keys(GENS), songs: Object.keys(SONGS) }

export function play(sourceId: string, gain = 1): Handle {
  const c = ensure()
  const out = c.createGain()
  out.gain.value = 0.0001
  out.connect(master)
  out.gain.setTargetAtTime(gain, c.currentTime, 0.3)
  const stopGen = SONGS[sourceId] ? playSong(sourceId, out) : (GENS[sourceId] ?? GENS.static)(out)
  let done = false
  return {
    stop: () => {
      if (done) return
      done = true
      out.gain.setTargetAtTime(0.0001, c.currentTime, 0.15)
      window.setTimeout(() => { stopGen(); out.disconnect() }, 700)
    },
    setGain: (v: number) => out.gain.setTargetAtTime(Math.max(0.0001, v), c.currentTime, 0.2),
  }
}

export function speak(text: string, onEnd?: () => void): Handle {
  const synth = window.speechSynthesis
  if (!synth) {
    onEnd?.()
    return { stop: () => {}, setGain: () => {} }
  }
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.rate = 0.92
  u.pitch = 1.05
  u.volume = masterVolume
  const voices = synth.getVoices()
  const pick = voices.find((v) => /Samantha|Karen|Moira|Serena|Google UK English Female|Daniel/i.test(v.name)) ?? voices.find((v) => v.lang.startsWith('en'))
  if (pick) u.voice = pick
  u.onend = () => onEnd?.()
  synth.speak(u)
  return { stop: () => synth.cancel(), setGain: (v) => { u.volume = v } }
}

export function playUrl(url: string, onEnd?: () => void): Handle {
  const a = new Audio(url)
  a.volume = masterVolume
  a.onended = () => onEnd?.()
  void a.play().catch(() => onEnd?.())
  return { stop: () => { a.pause(); a.src = '' }, setGain: (v) => { a.volume = Math.min(1, v * masterVolume) } }
}

let sfxOn = true
export const setSfx = (on: boolean) => { sfxOn = on }

export function sfx(name: 'click' | 'pop' | 'sparkle' | 'page' | 'door' | 'chime' | 'splash' | 'zzz' | 'tune' | 'place' | 'error') {
  if (!sfxOn) return
  const c = ensure()
  const t = c.currentTime
  const out = master
  switch (name) {
    case 'click': blip(out, t, 900, 0.06, 0.05, 'triangle'); break
    case 'pop': blip(out, t, 500, 0.12, 0.08, 'sine', 900); break
    case 'place': blip(out, t, 220, 0.14, 0.12, 'sine', 140); burst(out, t, 0.05, 0.05, 900, 'lowpass'); break
    case 'sparkle': [84, 88, 91, 96].forEach((m, i) => blip(out, t + i * 0.06, mtof(m), 0.4, 0.04)); break
    case 'chime': [72, 76, 79].forEach((m, i) => blip(out, t + i * 0.12, mtof(m), 0.8, 0.06)); break
    case 'page': burst(out, t, 0.25, 0.06, 3000, 'bandpass'); break
    case 'door': blip(out, t, 180, 0.3, 0.12, 'triangle', 90); burst(out, t + 0.25, 0.1, 0.1, 400, 'lowpass'); break
    case 'splash': burst(out, t, 0.4, 0.15, 1500, 'bandpass'); blip(out, t, 600, 0.2, 0.05, 'sine', 1200); break
    case 'zzz': [67, 64, 60].forEach((m, i) => blip(out, t + i * 0.3, mtof(m), 0.8, 0.04)); break
    case 'tune': [79, 76, 79, 84].forEach((m, i) => blip(out, t + i * 0.15, mtof(m), 0.5, 0.05)); break
    case 'error': blip(out, t, 300, 0.2, 0.06, 'triangle', 200); break
  }
}

/* ---------------- microphone recording ---------------- */

export async function startRecording(): Promise<{ stop: () => Promise<string> }> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const rec = new MediaRecorder(stream)
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => chunks.push(e.data)
  rec.start()
  return {
    stop: () =>
      new Promise((resolve) => {
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop())
          const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' })
          const r = new FileReader()
          r.onload = () => resolve(r.result as string)
          r.readAsDataURL(blob)
        }
        rec.stop()
      }),
  }
}
