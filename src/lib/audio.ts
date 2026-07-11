// ===== Web Audio синтез звуков =====

let actx: AudioContext | null = null
let masterGain: GainNode | null = null
const MASTER_VOL = 0.85

function ensureMaster(): void {
  if (!actx) return
  if (!masterGain) {
    masterGain = actx.createGain()
    masterGain.gain.value = MASTER_VOL
    masterGain.connect(actx.destination)
  }
}

/** Создать/возобновить AudioContext (должен вызываться по user gesture) */
export function initAudio(): void {
  if (!actx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (Ctor) actx = new Ctor()
  }
  ensureMaster()
  if (actx && actx.state === 'suspended') actx.resume()
}

/** Простой тон с опциональным частотным свипом */
export function tone(freq: number, durMs: number, type: OscillatorType = 'sine', vol = 0.15, sweepTo?: number): void {
  if (!actx || !masterGain) return
  const osc = actx.createOscillator()
  const g = actx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, actx.currentTime)
  if (sweepTo !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(1, sweepTo), actx.currentTime + durMs / 1000)
  g.gain.setValueAtTime(vol, actx.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0008, actx.currentTime + durMs / 1000)
  osc.connect(g).connect(masterGain)
  osc.start()
  osc.stop(actx.currentTime + durMs / 1000 + 0.02)
}

/** Вспышка шума через биквадратический фильтр */
export function noiseBurst(durMs: number, vol: number, freq: number, type: BiquadFilterType): void {
  if (!actx || !masterGain) return
  const len = Math.floor(actx.sampleRate * durMs / 1000)
  const buf = actx.createBuffer(1, len, actx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  const src = actx.createBufferSource()
  src.buffer = buf
  const filter = actx.createBiquadFilter()
  filter.type = type
  filter.frequency.value = freq
  const g = actx.createGain()
  g.gain.setValueAtTime(vol, actx.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + durMs / 1000)
  src.connect(filter).connect(g).connect(masterGain)
  src.start()
}

// === Игровые звуки ===

export function playTick(m: number): void {
  tone(380 + m * 90, 45, 'square', 0.10)
}

export function playSpark(): void {
  tone(900, 90, 'sawtooth', 0.14, 1600)
  noiseBurst(70, 0.08, 3000, 'highpass')
}

export function playShort(): void {
  tone(120, 600, 'sawtooth', 0.20, 28)
  tone(180, 500, 'square', 0.10, 40)
  noiseBurst(700, 0.18, 1400, 'lowpass')
  noiseBurst(200, 0.12, 3200, 'bandpass')
}

export function playWin(): void {
  tone(880, 120, 'sine', 0.14)
  setTimeout(() => tone(1320, 160, 'sine', 0.12), 110)
}

export function playLose(): void {
  tone(300, 320, 'sawtooth', 0.18, 90)
}

export type SfxKind = 'tick' | 'spark' | 'short' | 'cd' | 'win' | 'lose'

export function sfx(kind: SfxKind, data?: { n?: number; m?: number }): void {
  initAudio()
  switch (kind) {
    case 'tick': if (data?.m !== undefined) playTick(data.m); break
    case 'spark': playSpark(); break
    case 'short': playShort(); break
    case 'cd':
      if (data?.n && data.n > 0) playTick(1.5)
      else playSpark()
      break
    case 'win': playWin(); break
    case 'lose': playLose(); break
  }
}
