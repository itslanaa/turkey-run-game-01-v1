// Gobble Dash — all sound is synthesised here with WebAudio, no audio files.
// One job: gobbles, alarms, thuds and jingles, from oscillators only.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
  }
  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
  tone(freq, dur, type, vol, slideTo) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  }
  gobble() {
    // A turkey gobble: three fast falling blips.
    this.tone(420, 0.09, 'sawtooth', 0.09, 180);
    setTimeout(() => this.tone(380, 0.09, 'sawtooth', 0.09, 160), 90);
    setTimeout(() => this.tone(340, 0.14, 'sawtooth', 0.1, 140), 180);
  }
  pickup() {
    this.tone(660, 0.08, 'triangle', 0.12, 990);
  }
  jump() {
    this.tone(300, 0.12, 'sine', 0.08, 620);
  }
  alarm() {
    // Farmer spotted you: two sharp warnings.
    this.tone(520, 0.12, 'square', 0.07, 520);
    setTimeout(() => this.tone(520, 0.12, 'square', 0.07, 520), 150);
  }
  hit() {
    this.tone(160, 0.25, 'sawtooth', 0.14, 60);
  }
  caught() {
    this.tone(220, 0.5, 'sawtooth', 0.12, 55);
    setTimeout(() => this.tone(180, 0.6, 'sawtooth', 0.1, 50), 300);
  }
  escaped() {
    // Escape jingle: rising notes.
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.18, 'triangle', 0.12), i * 140));
  }
  tick(dt) {
    // A quiet kitchen/farmyard pluck while playing, every ~1.4 s.
    this.musicTimer += dt;
    if (this.musicTimer > 1.4) {
      this.musicTimer = 0;
      const scale = [392, 440, 523, 587];
      const n = scale[Math.floor(Math.random() * scale.length)];
      this.tone(n, 0.16, 'triangle', 0.035);
    }
  }
}
