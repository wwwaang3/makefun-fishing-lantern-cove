// Offline Web Audio synthesizer for cast whooshes, water splashes, bite chimes, reel clicks, and catch bells.

export class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.lastReelClickAt = 0;
    this.lastCreakAt = 0;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.ctx = new AudioCtx();
      return this.ctx;
    } catch {
      return null;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled && this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    } else if (this.enabled) {
      this.ensureContext();
    }
    return this.enabled;
  }

  playTone(freq, endFreq, duration, type = 'sine', gainVal = 0.12) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoiseBurst(duration, lowpassHz, gainVal) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpassHz;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  playCast() {
    this.playNoiseBurst(0.24, 1400, 0.09);
    this.playTone(260, 520, 0.18, 'triangle', 0.06);
  }

  playSplash(heavy = false) {
    this.playNoiseBurst(heavy ? 0.36 : 0.22, heavy ? 850 : 1200, heavy ? 0.14 : 0.09);
    this.playTone(heavy ? 180 : 320, 95, 0.16, 'sine', 0.08);
  }

  playBiteAlert() {
    this.playSplash(false);
    this.playTone(587.33, 880, 0.16, 'triangle', 0.11);
  }

  playHookSet() {
    this.playTone(340, 680, 0.14, 'triangle', 0.12);
    this.playNoiseBurst(0.18, 1600, 0.09);
  }

  playReelTick(tension) {
    const now = performance.now();
    if (now - this.lastReelClickAt < 72) return;
    this.lastReelClickAt = now;
    const pitch = 420 + tension * 340;
    this.playTone(pitch, pitch * 0.85, 0.035, 'square', 0.025);
  }

  playLineCreak(tension) {
    const now = performance.now();
    if (now - this.lastCreakAt < 260) return;
    this.lastCreakAt = now;
    this.playTone(210 + tension * 160, 195 + tension * 180, 0.14, 'sawtooth', 0.028);
  }

  playCatchLanded() {
    this.playSplash(true);
    setTimeout(() => this.playTone(523.25, 523.25, 0.16, 'triangle', 0.1), 40);
    setTimeout(() => this.playTone(659.25, 659.25, 0.18, 'triangle', 0.1), 150);
    setTimeout(() => this.playTone(783.99, 783.99, 0.28, 'triangle', 0.11), 260);
  }

  playLineSnap() {
    this.playNoiseBurst(0.16, 2200, 0.13);
    this.playTone(620, 110, 0.24, 'sawtooth', 0.09);
  }

  playCoin() {
    this.playTone(987.77, 1318.5, 0.14, 'sine', 0.09);
  }
}
