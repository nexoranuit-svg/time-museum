/** Tiny procedural sound design (WebAudio). No audio files are downloaded. */
export class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private amb: { nodes: AudioNode[]; gain: GainNode } | null = null;
  muted = false;

  private unlocked = false;
  private wanted: 'past' | 'future' | 'tunnel' | null = null;

  private ensure() {
    if (this.ctx) return this.ctx;
    if (!this.unlocked) return null;
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    return this.ctx;
  }

  unlock() {
    const first = !this.unlocked;
    this.unlocked = true;
    const c = this.ensure();
    if (c && c.state === 'suspended') c.resume();
    if (first && this.wanted) this.ambience(this.wanted);
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.5, this.ctx.currentTime, 0.2);
  }

  ambience(world: 'past' | 'future' | 'tunnel') {
    this.wanted = world;
    const c = this.ensure();
    if (!c || !this.master) return;
    const now = c.currentTime;
    if (this.amb) {
      const old = this.amb;
      old.gain.gain.setTargetAtTime(0, now, 0.6);
      setTimeout(() => old.nodes.forEach((n) => { try { (n as OscillatorNode).stop?.(); } catch { /* noop */ } n.disconnect(); }), 3000);
    }
    const gain = c.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(world === 'tunnel' ? 0.0 : 0.11, now, 1.2);
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = world === 'past' ? 700 : 1800;
    filter.connect(gain);
    gain.connect(this.master);
    const freqs = world === 'past' ? [65.4, 98, 130.8, 196] : [110, 164.8, 220, 329.6, 493.9];
    const nodes: AudioNode[] = [filter, gain];
    freqs.forEach((f, i) => {
      const o = c.createOscillator();
      o.type = world === 'past' ? 'sine' : i % 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      o.detune.value = (i - 2) * 4;
      const g = c.createGain();
      g.gain.value = 0.25 / (i + 1);
      const lfo = c.createOscillator();
      lfo.frequency.value = 0.05 + i * 0.03;
      const lg = c.createGain();
      lg.gain.value = 0.08 / (i + 1);
      lfo.connect(lg).connect(g.gain);
      o.connect(g).connect(filter);
      o.start(); lfo.start();
      nodes.push(o, g, lfo, lg);
    });
    this.amb = { nodes, gain };
  }

  /** rising whoosh used for the portal and the time tunnel */
  sweep(duration: number, up = true) {
    const c = this.ensure();
    if (!c || !this.master) return;
    const now = c.currentTime;
    const len = Math.floor(c.sampleRate * duration);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 6;
    bp.frequency.setValueAtTime(up ? 200 : 3000, now);
    bp.frequency.exponentialRampToValueAtTime(up ? 3200 : 180, now + duration);
    const g = c.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.5, now + duration * 0.7);
    g.gain.linearRampToValueAtTime(0, now + duration);
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(up ? 55 : 220, now);
    o.frequency.exponentialRampToValueAtTime(up ? 440 : 55, now + duration);
    const og = c.createGain();
    og.gain.setValueAtTime(0, now);
    og.gain.linearRampToValueAtTime(0.06, now + duration * 0.8);
    og.gain.linearRampToValueAtTime(0, now + duration);
    src.connect(bp).connect(g).connect(this.master);
    o.connect(og).connect(this.master);
    src.start(now); src.stop(now + duration);
    o.start(now); o.stop(now + duration);
  }

  chime(high = false) {
    const c = this.ensure();
    if (!c || !this.master) return;
    const now = c.currentTime;
    [1, 1.5, 2].forEach((m, i) => {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.value = (high ? 880 : 523.25) * m;
      const g = c.createGain();
      g.gain.setValueAtTime(0, now + i * 0.05);
      g.gain.linearRampToValueAtTime(0.08 / (i + 1), now + i * 0.05 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 1.4);
      o.connect(g).connect(this.master!);
      o.start(now + i * 0.05);
      o.stop(now + 1.6);
    });
  }

  boom() {
    const c = this.ensure();
    if (!c || !this.master) return;
    const now = c.currentTime;
    const o = c.createOscillator();
    o.frequency.setValueAtTime(90, now);
    o.frequency.exponentialRampToValueAtTime(30, now + 1.5);
    const g = c.createGain();
    g.gain.setValueAtTime(0.5, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    o.connect(g).connect(this.master);
    o.start(now);
    o.stop(now + 2);
  }
}
