class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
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
    } catch {
      // Ignore audio unlock issues in restricted environments.
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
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
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore transient Web Audio errors.
    }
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

  playBump() {
    this.playTone(150, 75, 0.08, 'triangle', 0.09, 0);
  }

  playTipOver() {
    this.playTone(260, 90, 0.18, 'sawtooth', 0.1, 0);
    this.playTone(180, 70, 0.2, 'triangle', 0.08, 0.06);
  }

  playRoundEnd() {
    this.playTone(523, 523, 0.12, 'triangle', 0.13, 0);
    this.playTone(659, 659, 0.12, 'triangle', 0.13, 0.11);
    this.playTone(784, 1046, 0.25, 'triangle', 0.15, 0.22);
  }

  playPurr() {
    if (this.muted || !this.ctx) return;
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
        mainGain.gain.linearRampToValueAtTime(0.08, t0 + 0.18);
        mainGain.gain.linearRampToValueAtTime(0.02, t0 + 0.58);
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
}

export const audio = new ArcadeAudio();
