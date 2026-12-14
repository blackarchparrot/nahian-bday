class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private fanSource: AudioBufferSourceNode | null = null;
  private humOsc: OscillatorNode | null = null;
  private muted = false;
  private unlocked = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.unlocked = true;
        if (this.ctx && this.ctx.state === 'suspended') {
          void this.ctx.resume();
        }
      };
      window.addEventListener('pointerdown', unlock, {once: true, passive: true});
      window.addEventListener('keydown', unlock, {once: true, passive: true});
    }
  }

  /** Explicit unlock call for click/keydown power-on triggers */
  unlockFromGesture() {
    this.unlocked = true;
    const ctx = this.getContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined' || !this.unlocked) return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-10, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(12, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.15, this.ctx.currentTime);

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime);

        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private getOutputNode(ctx: AudioContext): AudioNode {
    return this.masterGain ?? ctx.destination;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.03);
    }
    if (muted) {
      this.stopBootAmbience();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  playTone(
    freq: number,
    duration = 0.08,
    type: OscillatorType = 'sine',
    volume = 0.08,
    endFreq?: number,
    delaySec = 0,
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const startAt = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startAt);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startAt + duration);
      }

      // Micro-attack + full punchy decay
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(volume, startAt + Math.min(0.01, duration * 0.22));
      gain.gain.exponentialRampToValueAtTime(0.0008, startAt + duration);

      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(startAt);
      osc.stop(startAt + duration + 0.02);
    } catch {
      // Graceful fallback if audio blocked
    }
  }

  /** Deep workstation power-on sweep */
  playBootPower() {
    this.playTone(55, 1.1, 'sawtooth', 0.14);
    this.playTone(110, 0.42, 'sine', 0.11, 140, 0.22);
    this.playTone(220, 0.34, 'sine', 0.075, 260, 0.55);
  }

  /** Classic crisp UEFI BIOS POST beep */
  playBiosBeep() {
    this.playTone(1200, 0.095, 'square', 0.095);
  }

  /** Dual-tone hardware initialization confirmation */
  playHardwareOk() {
    this.playTone(850, 0.06, 'sine', 0.075);
    this.playTone(1250, 0.085, 'sine', 0.075, undefined, 0.085);
  }

  /** Sharp mechanical keystroke click for typed shell commands */
  playKeyClick() {
    const freq = 380 + Math.floor(Math.random() * 440);
    this.playTone(freq, 0.018, 'square', 0.042);
  }

  /** Subtle progress bar micro-tick */
  playProgressTick(progress = 0) {
    this.playTone(650 + progress * 3, 0.015, 'sine', 0.025);
  }

  /** Filtered noise burst simulating NVMe/disk drive seek */
  playDiskActivity() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const duration = 0.75;
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.25;
      }

      const source = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      source.buffer = buffer;
      filter.type = 'lowpass';
      filter.frequency.value = 540;
      gain.gain.value = 0.38;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      source.start();
    } catch {
      // Safe fallback
    }
  }

  /** Ambient cooling fan airflow + 50Hz chassis hum during boot */
  startBootAmbience() {
    const ctx = this.getContext();
    if (!ctx) return;
    this.stopBootAmbience();
    try {
      const length = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const fan = ctx.createBufferSource();
      const fanFilter = ctx.createBiquadFilter();
      const fanGain = ctx.createGain();
      fan.buffer = buffer;
      fan.loop = true;
      fanFilter.type = 'lowpass';
      fanFilter.frequency.value = 210;
      fanGain.gain.value = 0.095;

      fan.connect(fanFilter);
      fanFilter.connect(fanGain);
      fanGain.connect(this.getOutputNode(ctx));
      fan.start();
      this.fanSource = fan;

      const hum = ctx.createOscillator();
      const humGain = ctx.createGain();
      hum.type = 'sine';
      hum.frequency.value = 50;
      humGain.gain.value = 0.035;
      hum.connect(humGain);
      humGain.connect(this.getOutputNode(ctx));
      hum.start();
      this.humOsc = hum;
    } catch {
      // Safe fallback
    }
  }

  stopBootAmbience() {
    if (this.fanSource) {
      try {
        this.fanSource.stop();
      } catch {
        // Ignore already stopped
      }
      this.fanSource = null;
    }
    if (this.humOsc) {
      try {
        this.humOsc.stop();
      } catch {
        // Ignore already stopped
      }
      this.humOsc = null;
    }
  }

  playTerminalTick(step = 0) {
    const freq = 780 + (step % 5) * 90;
    this.playTone(freq, 0.022, 'square', 0.032);
  }

  playWarningInterrupt() {
    this.playTone(360, 0.14, 'sawtooth', 0.09, 250);
    this.playTone(270, 0.18, 'sawtooth', 0.085, 175, 0.11);
  }

  playReadyFanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.34, 'sine', 0.11, undefined, idx * 0.14);
    });
  }

  /** Crisp modern tactile UI tap */
  playButtonTap() {
    this.playTone(760, 0.04, 'triangle', 0.085, 1080);
    this.playTone(1520, 0.028, 'sine', 0.035, 1720, 0.01);
  }

  /** Warm marimba-like tap for Life Report / Personality cards */
  playMeterTap() {
    this.playTone(523.25, 0.09, 'sine', 0.095, 659.25);
    this.playTone(1046.5, 0.08, 'triangle', 0.045, 1318.5, 0.035);
  }

  /** Shimmering crystalline arpeggio when revealing a Fun Roast answer */
  playSparkleReveal() {
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.15, 'triangle', 0.08, freq * 1.015, idx * 0.042);
    });
    this.playTone(1760, 0.24, 'sine', 0.05, 2175.53, 0.21);
  }

  /** Live futuristic shimmer chime for the Hologram chamber */
  playHologramPulse() {
    this.playTone(392, 0.2, 'sine', 0.085, 587.33);
    this.playTone(783.99, 0.24, 'triangle', 0.055, 1174.66, 0.05);
  }

  /** Playful triple-chime for Secret Friend Alerts */
  playPopupNotice() {
    this.playTone(587.33, 0.1, 'triangle', 0.095, 659.25);
    this.playTone(783.99, 0.12, 'triangle', 0.09, 880, 0.075);
    this.playTone(659.25, 0.16, 'sine', 0.08, 783.99, 0.16);
  }

  /** Lush warm chord when entering the main celebration workspace */
  playEnterDashboard() {
    const chord = [523.25, 659.25, 783.99, 987.77];
    chord.forEach((freq, idx) => {
      this.playTone(freq, 0.28, 'sine', 0.085, freq, idx * 0.045);
    });
    this.playTone(1318.51, 0.34, 'triangle', 0.06, 1318.51, 0.18);
  }

  playBootTick() {
    this.playTone(540, 0.045, 'triangle', 0.06);
  }

  playSuccess() {
    this.playTone(523.25, 0.1, 'sine', 0.095);
    this.playTone(659.25, 0.12, 'sine', 0.095, undefined, 0.075);
    this.playTone(783.99, 0.18, 'sine', 0.095, undefined, 0.15);
  }

  playError() {
    this.playTone(240, 0.14, 'sawtooth', 0.09, 210);
    this.playTone(175, 0.18, 'sawtooth', 0.08, 140, 0.09);
  }

  playAchievement() {
    this.playTone(587.33, 0.1, 'triangle', 0.095);
    this.playTone(880, 0.18, 'triangle', 0.1, undefined, 0.08);
  }

  playCelebration() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, 'triangle', 0.11, n * 1.01, idx * 0.08);
    });
    this.playTone(1567.98, 0.36, 'sine', 0.075, 1567.98, 0.38);
  }

  playShutdown() {
    this.stopBootAmbience();
    this.playTone(440, 0.18, 'sine', 0.09, 415);
    this.playTone(329.63, 0.22, 'sine', 0.08, 311, 0.14);
    this.playTone(220, 0.36, 'sine', 0.075, 216, 0.29);
  }
}

export const soundEngine = new SoundEngine();
