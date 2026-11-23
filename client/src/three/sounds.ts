/**
 * The board's sounds, made in the browser with Web Audio: short clicks, thuds and ratchets,
 * no audio files. Quiet by default, and only ever played in answer to something the student did.
 * Vibration (where the browser has it) follows the same on/off switch.
 */
export type SoundName =
  | 'slide'
  | 'thud'
  | 'snap'
  | 'double'
  | 'clunk'
  | 'plug'
  | 'tick'
  | 'ratchet'
  | 'clack'
  | 'bump'
  | 'tock'
  | 'creak'
  | 'pop'

const VIBRATE: Partial<Record<SoundName, number | number[]>> = {
  thud: 18,
  snap: 18,
  double: [14, 40, 14],
  clunk: 30,
  plug: 18,
  ratchet: 8,
  clack: 18,
  bump: [12, 30, 12],
}

const VOLUME = 0.22

export class Sounds {
  private ctx: AudioContext | null = null
  private noise: AudioBuffer | null = null
  on = true

  private context(): AudioContext | null {
    if (!this.on) return null
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      try {
        this.ctx = new Ctor()
      } catch {
        return null
      }
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {})
    return this.ctx
  }

  private noiseBuffer(ctx: AudioContext) {
    if (this.noise) return this.noise
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    this.noise = buffer
    return buffer
  }

  /** A short filtered noise burst: clicks, slides, thuds. */
  private burst(ctx: AudioContext, at: number, length: number, freq: number, q: number, gain: number, type: BiquadFilterType = 'bandpass') {
    const src = ctx.createBufferSource()
    src.buffer = this.noiseBuffer(ctx)
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = freq
    filter.Q.value = q
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(0, at)
    amp.gain.linearRampToValueAtTime(gain * VOLUME, at + Math.min(0.004, length / 4))
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length)
    src.connect(filter).connect(amp).connect(ctx.destination)
    src.start(at, Math.random() * 0.3)
    src.stop(at + length + 0.02)
  }

  /** A short pitched knock: the body of thuds and clunks. */
  private knock(ctx: AudioContext, at: number, from: number, to: number, length: number, gain: number) {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(from, at)
    osc.frequency.exponentialRampToValueAtTime(to, at + length)
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(gain * VOLUME, at)
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length)
    osc.connect(amp).connect(ctx.destination)
    osc.start(at)
    osc.stop(at + length + 0.02)
  }

  play(name: SoundName, delay = 0) {
    const ctx = this.context()
    if (!ctx) return
    const t = ctx.currentTime + delay
    switch (name) {
      case 'slide':
        this.burst(ctx, t, 0.22, 1800, 0.7, 0.35)
        break
      case 'thud':
        this.knock(ctx, t, 180, 70, 0.12, 0.9)
        this.burst(ctx, t, 0.05, 900, 1.2, 0.5)
        break
      case 'snap':
        this.burst(ctx, t, 0.03, 3800, 3, 1)
        this.knock(ctx, t, 900, 500, 0.04, 0.4)
        break
      case 'double':
        this.burst(ctx, t, 0.03, 3400, 3, 0.9)
        this.burst(ctx, t + 0.07, 0.03, 4200, 3, 0.9)
        break
      case 'clunk':
        this.knock(ctx, t, 120, 55, 0.18, 1)
        this.burst(ctx, t, 0.08, 600, 1, 0.6)
        break
      case 'plug':
        this.burst(ctx, t, 0.08, 1200, 1.5, 0.4)
        this.burst(ctx, t + 0.09, 0.025, 4000, 4, 1)
        break
      case 'tick':
        this.burst(ctx, t, 0.012, 5000, 6, 0.35)
        break
      case 'ratchet':
        this.burst(ctx, t, 0.02, 2600, 5, 0.8)
        break
      case 'clack':
        this.burst(ctx, t, 0.035, 2200, 2.5, 1)
        this.knock(ctx, t, 400, 200, 0.05, 0.5)
        break
      case 'bump':
        this.knock(ctx, t, 140, 90, 0.1, 0.8)
        this.knock(ctx, t + 0.12, 120, 80, 0.08, 0.5)
        break
      case 'tock':
        this.knock(ctx, t, 300, 160, 0.07, 0.5)
        break
      case 'creak':
        this.burst(ctx, t, 0.25, 500, 8, 0.3)
        break
      case 'pop':
        this.burst(ctx, t, 0.04, 1500, 2, 0.6)
        break
    }
    const pattern = VIBRATE[name]
    if (pattern !== undefined && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern)
      } catch {
        // Some browsers refuse vibration without a recent gesture.
      }
    }
  }

  dispose() {
    void this.ctx?.close().catch(() => {})
    this.ctx = null
  }
}
