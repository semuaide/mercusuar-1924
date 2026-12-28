export class StormAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private oceanGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private beamGain: GainNode | null = null;
  private beamOsc: OscillatorNode | null = null;
  private radioGain: GainNode | null = null;
  private genTimer = 0;
  private muted = false;
  private started = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.06);
    }
    return this.muted;
  }

  public unlock(): void {
    if (this.started) {
      if (this.ctx && this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.72;
      this.master.connect(this.ctx.destination);
      this.setupAmbience();
      this.started = true;
    } catch {
      // ignore audio init errors
    }
  }

  private createNoiseBuffer(seconds: number, brown: boolean): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.04 * white) / 1.04;
        data[i] = last * 3.1;
      } else {
        data[i] = white * 0.55;
      }
    }
    return buf;
  }

  private setupAmbience(): void {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;

    // 1. Ocean surf & gale roar (brown noise + slow LFO filter)
    const oceanSrc = ctx.createBufferSource();
    oceanSrc.buffer = this.createNoiseBuffer(4, true);
    oceanSrc.loop = true;
    const oceanFilter = ctx.createBiquadFilter();
    oceanFilter.type = "lowpass";
    oceanFilter.frequency.value = 340;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain).connect(oceanFilter.frequency);
    lfo.start();
    this.oceanGain = ctx.createGain();
    this.oceanGain.gain.value = 0.24;
    oceanSrc.connect(oceanFilter).connect(this.oceanGain).connect(this.master);
    oceanSrc.start();

    // 2. Rain patter (bandpass white noise)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.createNoiseBuffer(3, false);
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 2600;
    rainFilter.Q.value = 0.65;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0.065;
    rainSrc.connect(rainFilter).connect(this.rainGain).connect(this.master);
    rainSrc.start();

    // 3. Fresnel beam hum (warm harmonic drone)
    this.beamOsc = ctx.createOscillator();
    this.beamOsc.type = "triangle";
    this.beamOsc.frequency.value = 98;
    const beamFilter = ctx.createBiquadFilter();
    beamFilter.type = "lowpass";
    beamFilter.frequency.value = 260;
    this.beamGain = ctx.createGain();
    this.beamGain.gain.value = 0.02;
    this.beamOsc.connect(beamFilter).connect(this.beamGain).connect(this.master);
    this.beamOsc.start();

    // 4. Radio static bed (normally silent, rises when signal arrives)
    const radioSrc = ctx.createBufferSource();
    radioSrc.buffer = this.createNoiseBuffer(2, false);
    radioSrc.loop = true;
    const radioFilter = ctx.createBiquadFilter();
    radioFilter.type = "bandpass";
    radioFilter.frequency.value = 1850;
    radioFilter.Q.value = 2.4;
    this.radioGain = ctx.createGain();
    this.radioGain.gain.value = 0;
    radioSrc.connect(radioFilter).connect(this.radioGain).connect(this.master);
    radioSrc.start();
  }

  public updateLoop(dt: number, stormIntensity: number, fuelNorm: number, lockingShadow: boolean, radioActive: boolean, running: boolean): void {
    if (!this.ctx || !this.master || !this.started) return;
    const now = this.ctx.currentTime;
    if (this.oceanGain) {
      this.oceanGain.gain.setTargetAtTime(running ? 0.22 + stormIntensity * 0.14 : 0.15, now, 0.25);
    }
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(running ? 0.055 + stormIntensity * 0.05 : 0.035, now, 0.25);
    }
    if (this.beamGain && this.beamOsc) {
      const targetGain = running ? (fuelNorm > 0.05 ? (lockingShadow ? 0.095 : 0.028) : 0.004) : 0.01;
      const targetFreq = lockingShadow ? 156 : 96 + fuelNorm * 14;
      this.beamGain.gain.setTargetAtTime(targetGain, now, 0.08);
      this.beamOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
    }
    if (this.radioGain) {
      this.radioGain.gain.setTargetAtTime(running && radioActive ? 0.055 : 0, now, 0.12);
    }

    // Diesel generator rhythmic chug
    if (running && fuelNorm > 0.02) {
      const interval = fuelNorm < 0.3 ? 0.42 + Math.random() * 0.18 : 0.28;
      this.genTimer += dt;
      if (this.genTimer >= interval) {
        this.genTimer = 0;
        this.playGenChug(fuelNorm);
      }
    }
  }

  private playGenChug(fuelNorm: number): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sawtooth";
    const baseFreq = fuelNorm < 0.3 ? 42 : 54;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.09);
    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.value = fuelNorm < 0.3 ? 130 : 170;
    g.gain.setValueAtTime(fuelNorm < 0.3 ? 0.045 : 0.022, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    osc.connect(flt).connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playFoghorn(): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    for (const freq of [65.4, 98.0, 130.8]) {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.96, now + 1.9);
      const flt = this.ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.value = 310;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.07, now + 0.32);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 2.0);
      osc.connect(flt).connect(g).connect(this.master);
      osc.start(now);
      osc.stop(now + 2.05);
    }
  }

  public playThunder(): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(2.4, true);
    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(620, now);
    flt.frequency.exponentialRampToValueAtTime(95, now + 2.1);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
    src.connect(flt).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 2.25);
  }

  public playBanish(): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.28);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  public playHullHit(): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.45);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.38, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  public playPump(): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);
    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.value = 500;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(flt).connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playRadioTune(): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.001, now + i * 0.07);
      g.gain.linearRampToValueAtTime(0.09, now + i * 0.07 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.28);
      osc.connect(g).connect(this.master!);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.3);
    });
  }

  public playDawnBell(): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    [0, 0.45].forEach((delay) => {
      for (const freq of [587.3, 1174.6, 1760]) {
        const osc = this.ctx!.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;
        const g = this.ctx!.createGain();
        g.gain.setValueAtTime(0.11 / (freq / 587), now + delay);
        g.gain.exponentialRampToValueAtTime(0.0008, now + delay + 1.5);
        osc.connect(g).connect(this.master!);
        osc.start(now + delay);
        osc.stop(now + delay + 1.55);
      }
    });
  }
}
