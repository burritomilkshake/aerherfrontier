export const AUDIO = {
  ctx: null,
  muted: false,
  engineOsc: null,
  engineGain: null,
  riverGain: null,
  riverFilter: null,
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.engineOsc = this.ctx.createOscillator();
      this.engineGain = this.ctx.createGain();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 60;
      this.engineGain.gain.value = 0.0;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      this.engineOsc.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);
      this.engineOsc.start();

      const bufSize = this.ctx.sampleRate * 2;
      const nBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const nd = nBuf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < bufSize; i++) {
        const w = Math.random() * 2 - 1;
        nd[i] = (last + 0.04 * w) / 1.04;
        last = nd[i];
      }
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = nBuf;
      nSrc.loop = true;
      this.riverFilter = this.ctx.createBiquadFilter();
      this.riverFilter.type = 'bandpass';
      this.riverFilter.frequency.value = 520;
      this.riverFilter.Q.value = 0.7;
      this.riverGain = this.ctx.createGain();
      this.riverGain.gain.value = 0.0;
      nSrc.connect(this.riverFilter);
      this.riverFilter.connect(this.riverGain);
      this.riverGain.connect(this.ctx.destination);
      nSrc.start();
    } catch (e) {}
  },
  setRiverAmbience(intensity) {
    if (!this.ctx || !this.riverGain || !this.riverFilter) return;
    const v = this.muted ? 0 : Math.min(0.085, Math.max(0, intensity * 0.075));
    this.riverGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.25);
    this.riverFilter.frequency.setTargetAtTime(360 + intensity * 640, this.ctx.currentTime, 0.25);
  },
  splash() {
    if (!this.ctx || this.muted) return;
    this.beep(280, 0.09, 'sine', 0.035);
    setTimeout(() => this.beep(190, 0.14, 'triangle', 0.03), 55);
  },
  setEngine(freq, vol) {
    if (!this.ctx || !this.engineGain || !this.engineOsc) return;
    const targetVol = this.muted ? 0 : Math.min(0.06, Math.max(0, vol));
    this.engineOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.08);
    this.engineGain.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.1);
  },
  beep(freq = 600, dur = 0.1, type = 'sine', vol = 0.08) {
    if (!this.ctx || this.muted) return;
    try {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, this.ctx.currentTime);
      g.gain.setValueAtTime(vol, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start();
      o.stop(this.ctx.currentTime + dur);
    } catch (e) {}
  },
  laser() {
    if (!this.ctx || this.muted) return;
    try {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(920, this.ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.12);
      g.gain.setValueAtTime(0.065, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.13);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start();
      o.stop(this.ctx.currentTime + 0.14);
    } catch (e) {}
  },
  explosion() {
    if (!this.ctx || this.muted) return;
    try {
      const dur = 0.28;
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;
      const g = this.ctx.createGain();
      g.gain.value = 0.12;
      src.connect(filter);
      filter.connect(g);
      g.connect(this.ctx.destination);
      src.start();
    } catch (e) {}
  },
  sonarPing() { this.beep(1320, 0.14, 'sine', 0.03); },
  biteAlert() {
    this.beep(880, 0.09, 'square', 0.07);
    setTimeout(() => this.beep(1175, 0.12, 'square', 0.08), 100);
  },
  catchFanfare() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.beep(f, 0.18, 'triangle', 0.08), i * 95));
  }
};
