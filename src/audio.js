import { assets } from './assets.js';

class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.masterVolume = 1.0;
    this.lastCatMeowAt = new Map();
    this.meowCooldownMs = 1200;
    this.ambientSource = null;
    this.ambientGain = null;
    this.purrSource = null;
    this._nextDefaultCat = 'p1';
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      if (this.ctx) {
        // Warm up decoding in background without blocking
        assets.getAudioBuffer('cat1_meow', this.ctx);
        assets.getAudioBuffer('cat2_meow', this.ctx);
        assets.getAudioBuffer('cat1_purr', this.ctx);
        assets.getAudioBuffer('cat2_purr', this.ctx);
        assets.getAudioBuffer('purr', this.ctx);
      }
    } catch {
      // Ignore audio unlock issues in restricted environments.
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopAmbience();
      this.stopPurr();
    }
    return this.muted;
  }

  _playBuffer(key, volume = 0.45, loop = false) {
    if (this.muted || !this.ctx) return false;
    const entry = assets.audio.get(key);
    if (!entry || entry.status !== 'ready') return false;

    if (!entry.audioBuffer) {
      // Trigger lazy decode for next call
      assets.getAudioBuffer(key, this.ctx);
      return false;
    }

    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = entry.audioBuffer;
      src.loop = loop;
      gain.gain.setValueAtTime(Math.max(0.0001, volume * this.masterVolume), this.ctx.currentTime);
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
      return { src, gain };
    } catch {
      return false;
    }
  }

  playTone(freqStart, freqEnd, duration, type = 'sine', gainPeak = 0.12, delay = 0) {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak * this.masterVolume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore transient Web Audio errors.
    }
  }

  playMeow(catId, force = false) {
    if (this.muted || !this.ctx) return false;
    const resolvedId = catId === 'p1' || catId === 'p2' ? catId : this._nextDefaultCat;
    if (catId !== 'p1' && catId !== 'p2') {
      this._nextDefaultCat = this._nextDefaultCat === 'p1' ? 'p2' : 'p1';
    }

    const now = performance.now();
    const lastAt = this.lastCatMeowAt.get(resolvedId) || 0;
    if (!force && now - lastAt < this.meowCooldownMs) {
      return false;
    }

    const key = resolvedId === 'p1' ? 'cat1_meow' : 'cat2_meow';
    const played = this._playBuffer(key, 0.42, false);
    if (played) {
      this.lastCatMeowAt.set(resolvedId, now);
      return true;
    }
    return false;
  }

  playClean(isRare = false, combo = 1) {
    const semitoneBoost = Math.min(8, Math.max(0, combo - 1));
    const pitchMult = Math.pow(2, semitoneBoost / 12);
    if (isRare) {
      this.playTone(587 * pitchMult, 880 * pitchMult, 0.11, 'triangle', 0.14, 0);
      this.playTone(880 * pitchMult, 1174 * pitchMult, 0.16, 'triangle', 0.13, 0.07);
    } else {
      this.playTone(440 * pitchMult, 660 * pitchMult, 0.1, 'sine', 0.11, 0);
    }
  }

  playTick(urgent = false) {
    this.playTone(urgent ? 740 : 520, urgent ? 680 : 480, 0.06, 'sine', 0.07, 0);
  }

  playDash() {
    this.playTone(320, 620, 0.12, 'triangle', 0.09, 0);
  }

  playGoldenDrop() {
    this.playTone(660, 880, 0.12, 'triangle', 0.13, 0);
    this.playTone(880, 1320, 0.22, 'triangle', 0.14, 0.09);
  }

  playLaserCatch() {
    this.playTone(784, 1175, 0.11, 'sine', 0.13, 0);
    this.playTone(1175, 1568, 0.16, 'triangle', 0.12, 0.06);
  }

  playBoxClaim() {
    this.playTone(392, 523, 0.1, 'triangle', 0.13, 0);
    this.playTone(523, 784, 0.16, 'triangle', 0.14, 0.07);
  }

  playBallKick() {
    this.playTone(220, 420, 0.08, 'sine', 0.1, 0);
  }

  playTangle() {
    this.playTone(240, 120, 0.14, 'sawtooth', 0.09, 0);
    this.playTone(170, 95, 0.16, 'triangle', 0.08, 0.05);
  }

  playBump(catId) {
    this.playTone(150, 75, 0.08, 'triangle', 0.09, 0);
    this.playMeow(catId, false);
  }

  playTipOver(catId) {
    this.playTone(260, 90, 0.18, 'sawtooth', 0.1, 0);
    this.playTone(180, 70, 0.2, 'triangle', 0.08, 0.06);
    this.playMeow(catId, false);
  }

  playRoundEnd() {
    this.stopAmbience();
    this.playTone(523, 523, 0.12, 'triangle', 0.13, 0);
    this.playTone(659, 659, 0.12, 'triangle', 0.13, 0.11);
    this.playTone(784, 1046, 0.25, 'triangle', 0.15, 0.22);
  }

  playPurr(winnerId) {
    if (this.muted || !this.ctx) return;
    this.stopPurr();
    const key = winnerId === 'p1' ? 'cat1_purr' : winnerId === 'p2' ? 'cat2_purr' : 'purr';
    const started = this._playBuffer(key, 0.5, false);
    if (started && started.src) {
      this.purrSource = started.src;
      started.src.onended = () => {
        if (this.purrSource === started.src) {
          this.purrSource = null;
        }
      };
      return;
    }

    try {
      const now = this.ctx.currentTime + 0.32;
      for (let cycle = 0; cycle < 3; cycle += 1) {
        const t0 = now + cycle * 0.72;
        const osc = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        const mainGain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(54, t0);

        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(24, t0);
        lfoGain.gain.setValueAtTime(0.04, t0);

        mainGain.gain.setValueAtTime(0.0001, t0);
        mainGain.gain.linearRampToValueAtTime(0.08 * this.masterVolume, t0 + 0.18);
        mainGain.gain.linearRampToValueAtTime(0.02 * this.masterVolume, t0 + 0.58);
        mainGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.68);

        lfo.connect(lfoGain);
        lfoGain.connect(mainGain.gain);
        osc.connect(mainGain);
        mainGain.connect(this.ctx.destination);

        lfo.start(t0);
        osc.start(t0);
        lfo.stop(t0 + 0.7);
        osc.stop(t0 + 0.7);
      }
    } catch {
      // Ignore transient Web Audio errors.
    }
  }

  startAmbience(catId = 'p1') {
    if (this.muted || !this.ctx || this.ambientSource) return;
    const key = catId === 'p2' ? 'cat2_purr' : 'cat1_purr';
    const started = this._playBuffer(key, 0.08, true) || this._playBuffer('purr', 0.08, true);
    if (started && started.src) {
      this.ambientSource = started.src;
      this.ambientGain = started.gain;
    }
  }

  stopAmbience() {
    if (!this.ambientSource) return;
    try {
      this.ambientSource.stop();
      this.ambientSource.disconnect();
    } catch {
      // Ignore already-stopped source errors.
    }
    this.ambientSource = null;
    this.ambientGain = null;
  }

  stopPurr() {
    if (!this.purrSource) return;
    try {
      this.purrSource.stop();
      this.purrSource.disconnect();
    } catch {
      // Ignore already-stopped source errors.
    }
    this.purrSource = null;
  }
}

export const audio = new ArcadeAudio();
