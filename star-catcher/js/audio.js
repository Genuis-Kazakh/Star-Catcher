/* ===== audio.js — дыбыстар =====
   Дыбыс файлдары жоқ! Web Audio API арқылы дыбысты кодпен "синтездейміз". */

const AudioManager = {
  ctx: null, music: null, sfx: null, timer: null, step: 0,

  // Браузер дыбысты тек пайдаланушы басқаннан кейін рұқсат етеді
  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.music = this.ctx.createGain();
    this.sfx = this.ctx.createGain();
    this.music.connect(this.ctx.destination);
    this.sfx.connect(this.ctx.destination);
    this.applyVolumes();
  },
  resume() { if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); },
  applyVolumes() {
    if (!this.ctx) return;
    const s = SaveSystem.data.settings;
    this.music.gain.value = s.musicVolume * 0.3;
    this.sfx.gain.value = s.sfxVolume * 0.6;
  },

  // Бір нота ойнату: жиілік, ұзақтық, толқын түрі
  tone(freq, dur, o = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + (o.delay || 0);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = o.type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, t + dur);
    g.gain.setValueAtTime(o.vol || 0.8, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.dest || this.sfx);
    osc.start(t); osc.stop(t + dur + 0.05);
  },

  catchStar(combo, gold) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const n = scale[(combo - 1) % scale.length] * (gold ? 2 : 1);
    this.tone(n, 0.2, { type: "triangle" });
    this.tone(n * 2, 0.14, { vol: 0.35, delay: 0.04 });
  },
  powerUp() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, { type: "square", vol: 0.3, delay: i * 0.07 })); },
  meteor()  { this.tone(160, 0.45, { type: "sawtooth", slideTo: 40, vol: 0.9 }); },
  jump()    { this.tone(300, 0.14, { type: "square", slideTo: 620, vol: 0.2 }); },
  miss()    { this.tone(220, 0.15, { type: "sine", slideTo: 150, vol: 0.25 }); },
  gameOver(){ [784, 659, 523, 392].forEach((f, i) => this.tone(f, 0.3, { type: "triangle", delay: i * 0.18 })); },

  // Фондық музыка: баяу, ғарыштық аккорд тізбегі
  startMusic() {
    if (!this.ctx || this.timer) return;
    const bass = [110, 130.8, 98, 123.5];
    this.step = 0;
    this.timer = setInterval(() => {
      const n = bass[Math.floor(this.step / 2) % bass.length];
      this.tone(n * 2, 1.0, { dest: this.music, vol: 0.5 });
      if (this.step % 2 === 0) this.tone(n * 6, 0.5, { dest: this.music, type: "triangle", vol: 0.12 });
      this.step++;
    }, 520);
  },
  stopMusic() { clearInterval(this.timer); this.timer = null; },
};
