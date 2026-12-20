// Synthesised engine, wind, ring chime and landing thump — no audio
// files, everything from oscillators and filtered noise.
export class SkyAudio {
  constructor() { this.ctx = null; }

  start() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineGain = this.ctx.createGain(); this.engineGain.gain.value = 0.0;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 520;
    this.engineOsc.connect(filter).connect(this.engineGain).connect(this.ctx.destination);
    this.engineOsc.start();
  }

  setEngine(throttle, speed) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.engineOsc.frequency.setTargetAtTime(58 + throttle * 96 + speed * 0.35, t, 0.08);
    this.engineGain.gain.setTargetAtTime(0.015 + throttle * 0.05, t, 0.1);
  }

  chime(centred) {
    if (!this.ctx) return;
    const notes = centred ? [880, 1318, 1760] : [880, 1174];
    notes.forEach((freq, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      const t = this.ctx.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g).connect(this.ctx.destination);
      o.start(t); o.stop(t + 0.55);
    });
  }

  thump(hard) {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(hard ? 70 : 110, this.ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(38, this.ctx.currentTime + 0.35);
    g.gain.setValueAtTime(hard ? 0.4 : 0.2, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
    o.connect(g).connect(this.ctx.destination);
    o.start(); o.stop(this.ctx.currentTime + 0.45);
  }
}
