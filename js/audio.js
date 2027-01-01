'use strict';
/* audio.js: every sound is synthesised. She said "you hear everything", so a lot is in here. */

const A = {
  ctx: null, muted: false, style: null, next: 0, slot: 0,

  init() {
    if (A.ctx) { if (A.ctx.state === 'suspended' && !G.paused) A.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = A.ctx = new C();
    const out = A.out = c.createGain(), comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4; out.gain.value = A.muted ? 0 : .9;
    const lim = A.lim = c.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .12;
    out.connect(comp); comp.connect(lim); lim.connect(c.destination);
    const bus = v => { const g = c.createGain(); g.gain.value = v; g.connect(out); return g; };
    A.sfx = bus(1); A.mus = bus(.5); A.amb = bus(.8);
    // reverb from decaying noise
    const len = c.sampleRate * 2.4, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    A.rev = c.createConvolver(); A.rev.buffer = ir; const rg = bus(.5); A.rev.connect(rg);
    const nb = A.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // loops whose level the game drives: wind in the field, grass against a body, air over wings
    A.wind = A.loop('lowpass', 420, .6, A.amb); A.grassG = A.loop('bandpass', 3600, .7, A.sfx); A.airG = A.loop('bandpass', 750, .5, A.sfx);
    setInterval(A.tick, 60);
    document.addEventListener('visibilitychange', () => document.hidden ? c.suspend() : G.paused || c.resume());
  },
  ok() { return A.ctx && A.ctx.state === 'running' && !G.manual; },
  loop(type, f, q, bus) {
    const c = A.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = A.nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0;
    s.connect(b); b.connect(g); g.connect(bus); s.start(); return g;
  },
  level(g, v, t = .08) { if (A.ok()) g.gain.setTargetAtTime(v, A.ctx.currentTime, t); },
  grass(v) { A.level(A.grassG, v * .22); },
  air(v) { A.level(A.airG, v * .3); },
  field(v) { A.level(A.wind, v * .5, .8); A.fieldOn = v > 0; },
  hold(on) { if (A.ctx) on ? A.ctx.suspend() : A.ctx.resume(); },
  toggle() {
    A.muted = !A.muted; $('#sound').setAttribute('aria-pressed', String(!A.muted));
    if (A.ctx) A.out.gain.setTargetAtTime(A.muted ? 0 : .9, A.ctx.currentTime, .05);
  },
  reset() { A.style = null; if (A.ok()) { A.grass(0); A.air(0); A.field(0); } },

  /* two building blocks */
  wire(node, o, t, d) {
    const c = A.ctx, g = c.createGain(), a = o.a ?? .005, v = o.v ?? .2;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    node.connect(g); let end = g;
    if (o.pan) { const p = c.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); end = p; }
    end.connect(o.bus || A.sfx);
    if (o.rev) { const s = c.createGain(); s.gain.value = o.rev; end.connect(s); s.connect(A.rev); }
  },
  tone(o) {
    if (!A.ok()) return; const c = A.ctx, t = o.at ?? c.currentTime + (o.t || 0), d = o.d ?? .3, s = c.createOscillator();
    s.type = o.type || 'sine'; s.frequency.setValueAtTime(o.f, t);
    if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + d * (o.bend ?? 1));
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vr || 6; lg.gain.value = o.vib; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + d + .1); }
    let n = s;
    if (o.lp) { const b = c.createBiquadFilter(); b.type = o.ft || 'lowpass'; b.frequency.value = o.lp; b.Q.value = o.q || .8; s.connect(b); n = b; }
    A.wire(n, o, t, d); s.start(t); s.stop(t + d + .05);
  },
  noise(o) {
    if (!A.ok()) return; const c = A.ctx, t = o.at ?? c.currentTime + (o.t || 0), d = o.d ?? .2, s = c.createBufferSource(), b = c.createBiquadFilter();
    s.buffer = A.nb; s.loop = true; b.type = o.type || 'bandpass'; b.frequency.setValueAtTime(o.f || 2000, t); b.Q.value = o.q ?? 1;
    if (o.f2) b.frequency.exponentialRampToValueAtTime(o.f2, t + d);
    s.connect(b); A.wire(b, o, t, d); s.start(t, rand(1.5)); s.stop(t + d + .05);
  },

  /* ---------- the night ---------- */
  rustle(v = 1, pan = 0) { for (let i = 0; i < 3; i++) A.noise({ f: rand(2600, 5400), q: .9, d: rand(.06, .16), v: .11 * v, t: i * rand(.03, .07), pan, a: .02 }); },
  breath(k = 1, out = false) { A.noise({ f: out ? 900 : 1500, f2: out ? 600 : 2100, q: 1.6, d: .17, a: .06, v: .13 * k }); },
  hoot(v = 1, pan = 0) {
    [[0, .3, 1], [.42, .16, .8], [.66, .6, 1.1], [1.5, .4, .95], [2.1, .45, .9]].forEach(([t, d, k]) => {
      A.tone({ f: 268 * (.97 + k * .03), f2: 252, d: d + .12, a: .06, v: .3 * v * k, t, pan, rev: .9 });
      A.tone({ f: 536, f2: 504, d, a: .07, v: .04 * v * k, t, pan, rev: .9 });
    });
  },
  flap(v = 1, pan = 0) { A.noise({ type: 'lowpass', f: 620, f2: 150, d: .26, a: .07, v: .55 * v, pan }); A.noise({ f: 1900, q: .6, d: .12, a: .05, v: .06 * v, pan }); },
  screech(pan = 0) {
    A.tone({ type: 'sawtooth', f: 900, f2: 2100, bend: .3, d: .75, v: .14, lp: 2600, ft: 'bandpass', q: 1.4, vib: 130, vr: 46, pan, rev: .8 });
    A.noise({ f: 3000, f2: 1700, q: 2, d: .7, v: .22, pan, rev: .6 });
  },
  squeak(kind, pan = 0) { const f = { mouse: 2700, gopher: 1500, rabbit: 1900, raccoon: 760 }[kind] || 2000; A.tone({ type: 'triangle', f, f2: f * 1.5, d: .09, v: .13, pan }); A.tone({ type: 'triangle', f: f * 1.3, f2: f * .8, d: .13, v: .12, t: .09, pan }); },
  crunch() { for (let i = 0; i < 6; i++) A.noise({ f: rand(700, 2600), q: 3, d: .05, v: .34, t: i * .045 + rand(.02) }); A.tone({ f: 190, f2: 70, d: .22, v: .4, t: .3 }); A.tone({ f: 120, f2: 230, d: .13, v: .25, t: .5 }); },
  hork(k) {
    A.tone({ type: 'sawtooth', f: 105, f2: k ? 62 : 84, d: k ? .55 : .3, v: .3, lp: 620, q: 5, vib: 24, vr: 23 });
    A.noise({ f: 480, f2: 1300, q: 2.5, d: k ? .45 : .2, a: .1, v: .3 });
    if (k) { A.noise({ type: 'lowpass', f: 900, f2: 200, d: .16, v: .6, t: .42 }); A.noise({ type: 'lowpass', f: 380, d: .1, v: .6, t: .95 }); }
  },
  thud(v = 1) { A.tone({ f: 120, f2: 38, d: .35, v: .75 * v }); A.noise({ type: 'lowpass', f: 500, f2: 90, d: .25, v: .5 * v }); },
  step() { A.noise({ type: 'lowpass', f: 420, d: .07, v: .11 }); },
  note() { [0, .1].forEach((t, i) => A.tone({ type: 'triangle', f: i ? 1318 : 988, d: .25, v: .1, t, rev: .3 })); },

  /* ---------- bones and lab ---------- */
  clack(f = 1, v = 1, t = 0) { A.tone({ f: 1250 * f, d: .07, v: .26 * v, t }); A.tone({ f: 2870 * f, d: .035, v: .12 * v, t }); A.noise({ f: 2600 * f, q: 5, d: .03, v: .2 * v, t }); },
  rattle(n = 9, v = 1) { let t = 0; for (let i = 0; i < n; i++) { A.clack(rand(.6, 1.5), v * rand(.4, .9), t); t += rand(.025, .085); } },
  pluckFur() { A.noise({ f: rand(1400, 2600), q: 1.4, d: .07, v: .14, a: .015 }); },
  wrong() { A.tone({ type: 'square', f: 196, f2: 150, d: .26, v: .1, lp: 900 }); },
  right() { [1, 1.25, 1.5].forEach((k, i) => A.tone({ type: 'triangle', f: 587 * k, d: .4, v: .11, t: i * .07, rev: .5 })); },
  click() { A.noise({ f: 3200, q: 4, d: .03, v: .5 }); A.tone({ f: 420, d: .04, v: .2 }); },
  creak() { A.tone({ type: 'sawtooth', f: 62, f2: 148, d: 1.3, a: .2, v: .2, lp: 1100, ft: 'bandpass', q: 7, vib: 15, vr: 8, rev: .7 }); },
  slam() { A.thud(1); A.noise({ type: 'lowpass', f: 1800, f2: 120, d: .5, v: .6, rev: .8 }); },
  tock(k) { A.tone({ f: k ? 1750 : 1400, d: .03, v: .1, rev: .5 }); },
  swish(v = 1) { A.noise({ f: 500, f2: 2600, q: .8, d: .5, a: .18, v: .34 * v }); A.noise({ f: 2200, f2: 500, q: .8, d: .55, a: .2, v: .24 * v, t: .25 }); },
  magic(root = 62) { [0, 3, 7, 10, 14, 15, 19].forEach((n, i) => A.tone({ type: 'triangle', f: mtof(root + 12 + n), d: 1.1, v: .09, t: i * .06, rev: 1, vib: 6 })); A.noise({ f: 900, f2: 6000, q: 1, d: 1.1, a: .3, v: .15, rev: .7 }); A.tone({ type: 'sawtooth', f: 55, f2: 110, d: 1.2, a: .3, v: .16, lp: 400 }); },
  cackle() {
    for (let i = 0; i < 9; i++) {
      const f = 430 * Math.pow(.955, i) * (i % 2 ? 1 : 1.07), t = i * .135 + (i > 4 ? .05 : 0);
      A.tone({ type: 'sawtooth', f: f * 1.15, f2: f * .84, d: .13, v: .2, lp: 1250, ft: 'bandpass', q: 2.2, t, rev: .7, vib: 9, vr: 30 }); A.noise({ f: 1800, q: 1, d: .08, v: .07, t, rev: .4 });
    }
  },
  crack() { for (let i = 0; i < 8; i++) A.noise({ type: 'lowpass', f: rand(900, 3200), f2: 200, d: rand(.05, .15), v: rand(.3, .8), t: rand(.5) * i / 6, rev: .4 }); },
  talk(who, text) { // a mumble under each line of dialogue
    const o = { witch: [165, 'sawtooth', 1050], mouse: [1250, 'triangle', 5000], gopher: [620, 'triangle', 4000], rabbit: [880, 'triangle', 4500], raccoon: [330, 'triangle', 3000] }[who] || [300, 'sine', 2000];
    const n = Math.min(16, text.length / 3 | 0); let t = 0;
    for (let i = 0; i < n; i++) { const f = o[0] * rand(.82, 1.32); A.tone({ type: o[1], f, f2: f * rand(.75, 1.2), d: .1, v: who === 'witch' ? .15 : .08, lp: o[2], ft: who === 'witch' ? 'bandpass' : 'lowpass', q: 1.8, t, rev: .4 }); if (who !== 'witch') A.clack(rand(.8, 1.4), .3, t); t += rand(.07, .13); }
  },

  /* ---------- music: one set of changes, four arrangements ----------
     Round the circle of fifths in D minor. The owl gets it slow, the scientist gets it fussy,
     the skeletons get it swung on a xylophone made of themselves. */
  play(style) { A.style = style; A.slot = 0; if (A.ctx) A.next = A.ctx.currentTime + .15; },
  tick() {
    if (!A.ok()) return; const c = A.ctx;
    if (A.fieldOn && Math.random() < .09) { const p = rand(-.9, .9), f = rand(4100, 4700); for (let i = 0; i < 3; i++) A.tone({ f, d: .045, v: .012, t: i * .065, pan: p, bus: A.amb }); }
    if (!A.style) return;
    const S = STYLES[A.style]; if (A.next < c.currentTime) A.next = c.currentTime + .05;
    while (A.next < c.currentTime + .22) {
      const beat = 60 / S.bpm, i = A.slot % 64, bar = i >> 3, s = i & 7;
      S.play(bar, s, A.next, beat, A.slot >> 6);
      A.next += s & 1 ? beat * (1 - S.swing) : beat * S.swing; A.slot++;
    }
  }
};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

const CHANGES = [[43, [0, 3, 7, 10]], [48, [0, 4, 7, 10]], [41, [0, 4, 7, 11]], [46, [0, 4, 7, 11]], [40, [0, 3, 6, 10]], [45, [0, 4, 7, 10]], [38, [0, 3, 7, 9]], [38, [0, 3, 7, 9]]];
const TUNE = [
  [0, 74, 0, 70, 69, 0, 70, 74], [76, 0, 0, 70, 0, 67, 0, 0], [0, 72, 0, 69, 67, 0, 69, 72], [74, 0, 0, 69, 0, 65, 0, 0],
  [0, 70, 0, 67, 64, 0, 67, 70], [73, 0, 76, 0, 79, 0, 77, 76], [77, 0, 74, 0, 69, 0, 74, 0], [0, 0, 0, 0, 76, 0, 73, 0]];
const Play = {
  xylo(m, at, v = 1) { const f = mtof(m), b = { bus: A.mus, at, rev: .25 }; A.tone({ ...b, f, d: .3, v: .34 * v, a: .002 }); A.tone({ ...b, f: f * 3, d: .09, v: .12 * v, a: .001 }); A.tone({ ...b, f: f * 6.1, d: .03, v: .07 * v, a: .001 }); },
  bass(m, at, v = 1, d = .38) { A.tone({ bus: A.mus, at, type: 'triangle', f: mtof(m), d, v: .5 * v, lp: 620 }); A.noise({ bus: A.mus, at, f: 900, q: 2, d: .02, v: .07 * v }); },
  harpsi(m, at, v = 1) { const f = mtof(m), b = { bus: A.mus, at, rev: .2 }; A.tone({ ...b, type: 'sawtooth', f, d: .5, v: .1 * v, lp: 2400, ft: 'bandpass', q: .6, a: .002 }); A.tone({ ...b, type: 'square', f: f * 2, d: .22, v: .025 * v, a: .002 }); },
  bell(m, at, v = 1, d = 2.2) { const f = mtof(m), b = { bus: A.mus, at, rev: .9 }; A.tone({ ...b, f, d, v: .15 * v }); A.tone({ ...b, f: f * 2.76, d: d * .35, v: .035 * v }); },
  pad(ms, at, d, v = 1) { for (const m of ms) for (const k of [.997, 1.004]) A.tone({ bus: A.mus, at, type: 'sawtooth', f: mtof(m) * k, d, a: d * .42, v: .035 * v, lp: 560, rev: .6 }); },
  tick(at, v = 1, f = 7000) { A.noise({ bus: A.mus, at, type: 'highpass', f, d: .05, v: .07 * v }); }
};
const STYLES = {
  night: { bpm: 58, swing: .5, play(b, s, t, beat, lap) {
    const [r, c] = CHANGES[b];
    if (s === 0) { Play.pad(c.map(n => r + 12 + n), t, beat * 4.3, 1); Play.bass(r, t, .55, 1.4); }
    const n = TUNE[b][s]; if (n && (s + b + lap) % 3 !== 1) Play.bell(n + 12, t, .6);
  } },
  study: { bpm: 104, swing: .5, play(b, s, t, beat, lap) {
    const [r, c] = CHANGES[b], up = [0, 1, 2, 3, 2, 1, 2, 3], dn = [3, 2, 1, 0, 1, 2, 1, 2];
    Play.harpsi(r + 24 + c[(lap & 1 ? dn : up)[s]], t, s & 1 ? .6 : .85); Play.harpsi(r + 36 + c[(s + 2) & 3], t + beat / 4, .4);
    if (!(s & 3)) Play.bass(s ? r + 7 : r, t, .6);
    const n = TUNE[b][s]; if (n && lap & 1) Play.harpsi(n + 12, t, .9);
  } },
  witch: { bpm: 66, swing: .5, play(b, s, t, beat) {
    const r = [38, 37, 41, 40, 38, 44, 43, 37][b];
    if (s === 0) { Play.pad([r, r + 12, r + 15, r + 18, r + 21], t, beat * 4.4, 1.7); Play.bass(r, t, .8, 2); }
    if (s % 3 === 1) Play.bell(r + 36 + [0, 3, 6, 9][(s + b) & 3], t, .4, 1.2);
  } },
  bones: { bpm: 148, swing: .64, play(b, s, t, beat, lap) {
    const [r, c] = CHANGES[b], hot = A.heat || 0, n = TUNE[b][s];
    if (!(s & 1)) Play.bass([r, r + c[1], r + c[2], r + (b & 1 ? 1 : 11)][s >> 1], t, .85);
    if (n && (lap % 3 !== 2 || b > 5)) { Play.xylo(n + (lap % 4 === 1 ? 12 : 0), t, .9); if (hot > .5) Play.xylo(n - 12, t, .6); }
    else if (lap % 3 === 2 && Math.random() < .55) Play.xylo(r + 24 + pick(c) + (s & 2 ? 12 : 0), t, .6);
    if (s === 2 || s === 6) A.noise({ bus: A.mus, at: t, f: 2400, q: 6, d: .04, v: .24 });
    if (s === 2 || s === 6 || s === 3 || s === 7) Play.tick(t, s & 1 ? .5 : 1);
    if (hot > .3 && (s === 3 || s === 7)) for (const k of c.slice(1)) Play.xylo(r + 24 + k, t, .3);
    if (hot > .6 && (s === 0 || s === 5)) A.tone({ bus: A.mus, at: t, f: 95, f2: 45, d: .16, v: .55 });
  } },
  dawn: { bpm: 72, swing: .58, play(b, s, t, beat) {
    const M = [[41, [0, 4, 7, 11]], [46, [0, 4, 7, 11]], [43, [0, 3, 7, 10]], [48, [0, 4, 7, 10]]][b & 3];
    if (s === 0) { Play.pad(M[1].map(n => M[0] + 12 + n), t, beat * 4.3, .9); Play.bass(M[0], t, .6, 1.2); }
    const n = [[0, 72, 0, 77, 76, 0, 72, 0], [74, 0, 0, 69, 0, 0, 0, 0], [0, 70, 0, 74, 72, 0, 70, 0], [67, 0, 0, 72, 0, 0, 0, 0]][b & 3][s]; if (n) Play.xylo(n, t, .6);
  } }
};
