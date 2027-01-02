// Synthesised sound: no audio files. A small step sequencer plays looping chiptune songs.
let ctx = null, master = null, mGain = null, sGain = null, noiseBuf = null;
let song = null, songName = null, step = 0, nextT = 0, timer = null, wanted = null;

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function freq(n) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) return 0;
  const s = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12;
  return 440 * Math.pow(2, (s - 69) / 12);
}
function parse(str) {
  const ev = new Map(); let pos = 0;
  for (const tok of str.replace(/\|/g, ' ').trim().split(/\s+/)) {
    const [n, l] = tok.split(':'); const len = l ? +l : 1;
    if (n !== '-') ev.set(pos, { n, len });
    pos += len;
  }
  return { ev, len: pos };
}
const S = (bpm, tr) => ({ bpm, tr: tr.map(t => Object.assign({}, t, parse(t.n))) });
const SONGS = {
  title: S(84, [
    { w: 'triangle', v: .16, n: 'E5:2 G5:2 C6:4 B5:2 G5:2 E5:4 | D5:2 F5:2 A5:4 G5:2 E5:2 C5:4' },
    { w: 'square', v: .035, n: 'C4 E4 G4 E4 C4 E4 G4 E4 A3 C4 E4 C4 A3 C4 E4 C4 F3 A3 C4 A3 F3 A3 C4 A3 G3 B3 D4 B3 G3 B3 D4 B3' },
    { w: 'triangle', v: .2, n: 'C3:8 A2:8 F2:8 G2:8' },
  ]),
  night: S(76, [
    { w: 'triangle', v: .15, n: 'A4:3 C5 E5:4 D5:3 C5 B4:4 A4:3 B4 C5:4 E4:8' },
    { w: 'square', v: .028, n: 'A3 E4 A3 E4 A3 E4 A3 E4 G3 D4 G3 D4 G3 D4 G3 D4 F3 C4 F3 C4 F3 C4 F3 C4 E3 B3 E3 B3 E3 B3 E3 B3' },
    { w: 'triangle', v: .2, n: 'A2:8 G2:8 F2:8 E2:8' },
  ]),
  woods: S(124, [
    { w: 'square', v: .05, n: 'D5 - F5 D5 A5 - G5 F5 E5 - G5 E5 C5 - E5 - D5 - F5 D5 A5 - C6 A5 G5 F5 E5 C5 D5:2 -:2' },
    { w: 'triangle', v: .2, n: 'D3 - D3 A2 D3 - F3 - C3 - C3 G2 C3 - E3 - D3 - D3 A2 D3 - F3 - G2 - A2 - D3:2 A2:2' },
    { w: 'drum', v: .12, n: 'k h s h k k s h' },
  ]),
  battle: S(150, [
    { w: 'square', v: .055, n: 'E5 E5 - G5 - A5 B5 - A5 G5 - E5 - D5 E5 - E5 E5 - G5 - A5 B5 - D6 B5 - A5 G5 A5 B5 -' },
    { w: 'sawtooth', v: .05, n: 'E2 E3 E2 E3 E2 E3 G2 G3 A2 A3 A2 A3 B2 B3 A2 G2' },
    { w: 'drum', v: .14, n: 'k h s h k k s k' },
  ]),
  boss: S(138, [
    { w: 'sawtooth', v: .05, n: 'C5:2 Eb5 Gb5:2 F5 Eb5:2 C5:2 Eb5 Gb5:2 Ab5 Gb5:2 | C5:2 Eb5 Gb5:2 F5 Eb5:2 B4:2 D5 F5:2 Ab5 G5:2' },
    { w: 'square', v: .06, n: 'C2 C2 C3 C2 C2 C3 C2 Bb1 Ab1 Ab1 Ab2 Ab1 G1 G1 G2 B1' },
    { w: 'drum', v: .15, n: 'k k s h k h s s' },
  ]),
  day: S(112, [
    { w: 'square', v: .05, n: 'B4 D5 G5:2 F#5 D5 B4:2 C5 E5 A5:2 G5 E5 C5:2 B4 D5 G5:2 B5 G5 D5:2 E5 D5 C5 A4 G4:4' },
    { w: 'triangle', v: .2, n: 'G2:2 D3:2 G2:2 D3:2 C3:2 G3:2 C3:2 G3:2 G2:2 D3:2 G2:2 D3:2 D3:2 A2:2 G2:4' },
    { w: 'drum', v: .1, n: 'k h h h s h h h' },
  ]),
};

function tone(f, d, { type = 'square', v = .12, t = 0, f2 = 0, out = sGain } = {}) {
  if (!ctx || !f) return;
  const t0 = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + d + 0.02);
}
function noise(d, { v = .12, t = 0, hp = 800, out = sGain } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + t, s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
  g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  s.connect(f); f.connect(g); g.connect(out); s.start(t0); s.stop(t0 + d + 0.02);
}
const SFX = {
  move: () => tone(660, .04, { v: .05 }),
  ok: () => { tone(660, .06, { v: .08 }); tone(990, .09, { v: .08, t: .05 }); },
  cancel: () => tone(330, .09, { v: .08, f2: 220 }),
  buzz: () => tone(110, .15, { type: 'sawtooth', v: .08 }),
  text: () => tone(520 + Math.random() * 60, .025, { v: .03 }),
  hit: () => { noise(.12, { v: .2, hp: 400 }); tone(180, .1, { v: .12, f2: 70 }); },
  crit: () => { noise(.18, { v: .25, hp: 300 }); tone(880, .08, { v: .1 }); tone(1320, .14, { v: .1, t: .06 }); },
  hurt: () => { noise(.16, { v: .2, hp: 200 }); tone(140, .18, { type: 'sawtooth', v: .1, f2: 60 }); },
  miss: () => tone(500, .12, { type: 'triangle', v: .08, f2: 900 }),
  heal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .14, { type: 'triangle', v: .12, t: i * .07 })),
  tune: () => { for (let i = 0; i < 6; i++) tone(400 + i * 140, .08, { type: 'sine', v: .1, t: i * .04 }); },
  spark: () => { for (let i = 0; i < 5; i++) noise(.04, { v: .15, hp: 3000, t: i * .05 }); tone(1500, .2, { v: .05, f2: 300 }); },
  fizz: () => { noise(.4, { v: .12, hp: 5000 }); tone(300, .3, { type: 'sine', v: .1, f2: 1200 }); },
  die: () => { tone(400, .3, { v: .1, f2: 50 }); noise(.3, { v: .1, hp: 1000 }); },
  door: () => { tone(200, .08, { type: 'triangle', v: .12 }); tone(150, .12, { type: 'triangle', v: .12, t: .08 }); },
  chest: () => [392, 523, 659, 784].forEach((f, i) => tone(f, .1, { v: .08, t: i * .06 })),
  save: () => [784, 988, 1175].forEach((f, i) => tone(f, .18, { type: 'triangle', v: .12, t: i * .1 })),
  ring: () => { for (let i = 0; i < 10; i++) { tone(1400, .04, { v: .07, t: i * .05 }); tone(1750, .04, { v: .07, t: i * .05 + .025 }); } },
  encounter: () => { for (let i = 0; i < 8; i++) tone(200 + i * 110, .06, { type: 'sawtooth', v: .08, t: i * .04 }); },
  flee: () => { for (let i = 0; i < 5; i++) tone(900 - i * 120, .05, { v: .07, t: i * .05 }); },
  level: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .12, { v: .09, t: i * .08 })),
  win: () => { [659, 659, 659, 880, 784, 880, 1047].forEach((f, i) => tone(f, i === 6 ? .5 : .11, { v: .09, t: [0, .12, .24, .36, .52, .68, .84][i] })); [262, 330, 392].forEach(f => tone(f, .6, { type: 'triangle', v: .1, t: .84 })); },
  guard: () => { tone(300, .06, { type: 'triangle', v: .14 }); tone(450, .12, { type: 'triangle', v: .14, t: .05 }); },
  beat: () => { tone(1320, .05, { v: .1 }); tone(1760, .1, { v: .1, t: .04 }); },
  static: () => noise(.5, { v: .1, hp: 2000 }),
  hum: () => { tone(220, 1.2, { type: 'sine', v: .2 }); tone(330, 1.2, { type: 'sine', v: .12, t: .1 }); tone(440, 1.1, { type: 'sine', v: .08, t: .2 }); },
  encore: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { tone(f, .2, { v: .08, t: i * .05 }); tone(f * 1.5, .2, { type: 'triangle', v: .08, t: i * .05 }); }),
};

function sched() {
  if (!ctx || !song) return;
  const spb = 60 / song.bpm / 2;
  if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.05;
  while (nextT < ctx.currentTime + 0.25) {
    for (const tr of song.tr) {
      const e = tr.ev.get(step % tr.len); if (!e) continue;
      const t = nextT - ctx.currentTime;
      if (tr.w === 'drum') {
        if (e.n === 'k') tone(120, .1, { type: 'sine', v: tr.v * 1.6, t, f2: 45, out: mGain });
        else if (e.n === 's') noise(.09, { v: tr.v, t, hp: 1500, out: mGain });
        else noise(.03, { v: tr.v * .5, t, hp: 7000, out: mGain });
      } else tone(freq(e.n), e.len * spb * .92, { type: tr.w, v: tr.v, t, out: mGain });
    }
    step++; nextT += spb;
  }
}

export const audio = {
  muted: false,
  unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = this.muted ? 0 : 0.9;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
      master.connect(lp); lp.connect(ctx.destination);
      mGain = ctx.createGain(); mGain.gain.value = 0.8; mGain.connect(master);
      sGain = ctx.createGain(); sGain.gain.value = 1; sGain.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      timer = setInterval(sched, 60);
      if (wanted) { const w = wanted; songName = null; this.music(w); }
    } catch (e) { ctx = null; }
  },
  sfx(n) { if (ctx && SFX[n]) try { SFX[n](); } catch (e) { /* ignore */ } },
  music(n) {
    wanted = n;
    if (n === songName) return;
    songName = n; song = n ? SONGS[n] : null; step = 0; nextT = 0;
  },
  toggleMute() { this.muted = !this.muted; if (master) master.gain.value = this.muted ? 0 : 0.9; return this.muted; },
};
