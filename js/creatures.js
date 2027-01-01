'use strict';
/* creatures.js: the living: owl, critters, scientist, witch */

/* ---------- owl ---------- */
function feather(c1, c2, len, w) { // barred flight feather lying along -z
  const g = [], n = 6;
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n, W = t => w * Math.sqrt(Math.max(.05, 1 - Math.pow(t, 5))) * (.72 + .28 * Math.min(1, t * 3));
    const q = new THREE.BufferGeometry(), wa = W(a), wb = i === n - 1 ? w * .2 : W(b);
    q.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-wa, 0, -a * len, wb, 0, -b * len, wa, 0, -a * len, -wa, 0, -a * len, -wb, 0, -b * len, wb, 0, -b * len]), 3));
    q.computeVertexNormals(); g.push(paint(q, i & 1 ? c2 : c1));
  }
  return merge(g);
}
function makeOwl() {
  const C = { back: 0x8f5c34, dark: 0x3b2318, pale: 0xf0d6a2, mid: 0xc58d4e, white: 0xfff3d6 };
  const fm = mat({ rim: .42, rimColor: 0xdcecdc, emissive: 0x2a1a0e }), wm = mat({ rim: .2, rimColor: 0xdcecdc, side: THREE.DoubleSide, emissive: 0x2a1a0e });
  const g = group(), body = group(); g.add(body);
  const b = [at(ball(C.back, 1, 2), 0, .03, .02, 0, 0, 0, .42, .4, .74), at(ball(C.mid, 1, 2), 0, -.07, .08, 0, 0, 0, .39, .36, .66), at(ball(C.white, 1, 1), 0, -.17, .5, 0, 0, 0, .25, .2, .2)];
  for (let i = 0; i < 26; i++) { const a = rand(-1, 1), z = rand(-.45, .55), R = Math.sqrt(Math.max(0, 1 - Math.pow((z - .08) / .68, 2))); b.push(at(cone(C.dark, .045, .12, 3), Math.sin(a) * .39 * R, -.07 - Math.cos(a) * .36 * R, z, -Math.PI / 2, 0, 0, 1, 1, .4)); }
  for (let i = 0; i < 34; i++) { const a = rand(-1.25, 1.25), z = rand(-.55, .5), R = Math.sqrt(Math.max(0, 1 - Math.pow((z - .02) / .76, 2))); b.push(at(cone(i % 3 ? C.dark : C.pale, .05, .17, 3), Math.sin(a) * .41 * R, .035 + Math.cos(a) * .39 * R, z, -Math.PI / 2, 0, 0, 1, 1, .35)); }
  body.add(mesh(merge(b), fm));
  const tg = []; for (let i = -3; i <= 3; i++) tg.push(at(feather(C.mid, C.dark, .78, .1), 0, .02 - Math.abs(i) * .01, 0, 0, i * .13, 0));
  const tail = group(mesh(merge(tg), wm)); tail.position.set(0, .02, -.6); body.add(tail);
  // head
  const head = group(), h = [at(ball(C.back, 1, 2), 0, .03, -.03, 0, 0, 0, .43, .39, .38)];
  for (const s of [-1, 1]) {
    h.push(at(cyl(C.dark, .25, .25, .05, 14), s * .17, .01, .29, Math.PI / 2, 0, -s * .2, 1, 1, 1.05), at(cyl(C.pale, .215, .225, .07, 14), s * .17, .01, .3, Math.PI / 2, 0, -s * .2));
    h.push(at(cone(C.dark, .09, .42, 4), s * .27, .43, .04, -.15, 0, -s * .42), at(cone(C.mid, .05, .26, 4), s * .26, .39, .085, -.15, 0, -s * .42));
    h.push(at(box(C.white, .2, .045, .05), s * .13, .17, .355, 0, 0, s * .5));
  }
  h.push(at(cone(0x2a2420, .06, .2, 5), 0, -.07, .4, Math.PI - .35), at(ball(C.white, 1, 1), 0, -.2, .27, 0, 0, 0, .15, .08, .08));
  head.add(mesh(merge(h), fm));
  const em = glowMat(0xffd257), lids = [];
  for (const s of [-1, 1]) {
    const e = group(mesh(at(new THREE.SphereGeometry(.105, 14, 10), 0, 0, 0, 0, 0, 0, 1, 1, .5), em), mesh(at(new THREE.SphereGeometry(.058, 12, 8), 0, 0, .035, 0, 0, 0, 1, 1, .5), new THREE.MeshBasicMaterial({ color: 0x0b0807 })), mesh(at(new THREE.SphereGeometry(.016, 6, 5), .03, .03, .062), glowMat(0xffffff)));
    e.position.set(s * .165, .03, .335); head.add(e);
    const lid = mesh(at(box(C.back, .25, .2, .03), 0, .1, 0), fm); lid.position.set(s * .165, .1, .385); head.add(lid); lids.push(lid);
  }
  head.position.set(0, .13, .72); body.add(head);
  // wings, built on the +x side and mirrored
  const wing = side => {
    const root = group(), inn = group(), out = group(), a = [], o = [];
    a.push(at(ball(C.back, 1, 1), .5, .01, -.12, 0, 0, 0, .58, .055, .25)); o.push(at(ball(C.back, 1, 1), .4, .01, -.08, 0, -.1, 0, .5, .045, .17));
    for (let i = 0; i < 7; i++) a.push(at(feather(C.mid, C.dark, .74 - i * .012, .1), .12 + i * .14, -.012 - i * .002, -.12, 0, -.03 * i, 0));
    for (let i = 0; i < 9; i++) o.push(at(feather(C.mid, C.dark, .78 + Math.sin(i / 8 * 2.3) * .32, .088), .05 + i * .083, -.016 - i * .003, -.07, 0, -.08 - i * .155, 0));
    inn.add(mesh(merge(a), wm)); out.add(mesh(merge(o), wm)); out.position.set(.98, 0, 0); inn.add(out); root.add(inn);
    root.position.set(side * .26, .14, .3); root.scale.x = side; body.add(root); return { root, inn, out };
  };
  const L = wing(-1), R = wing(1), feet = group();
  for (const s of [-1, 1]) { const f = [cyl(C.pale, .075, .06, .24, 6)]; for (let i = -1; i <= 1; i++) f.push(at(cone(0x1c1512, .025, .2, 4), i * .06, -.15, .08, Math.PI / 2 + .5, 0, -i * .3)); const m = mesh(merge(f), fm); m.position.set(s * .17, -.32, -.1); feet.add(m); }
  body.add(feet);
  const o = { g, body, head, tail, L, R, feet, lids, up: 0, fold: 0, ph: 0, flap: 1, lid: 0, yaw: 0, nod: 0 };
  /* up: 0 flying .. 1 perched upright; fold: wings; flap: beat size */
  o.pose = (dt, t = {}) => {
    o.up = damp(o.up, t.up ?? 0, 6, dt); o.fold = damp(o.fold, t.fold ?? 0, 7, dt); o.flap = damp(o.flap, t.flap ?? 1, 6, dt); o.tuck = damp(o.tuck || 0, t.tuck ?? 0, 7, dt);
    const was = Math.sin(o.ph); o.ph += dt * (t.rate ?? 9); if (o.flap > .35 && was > 0 && Math.sin(o.ph) <= 0 && t.onFlap) t.onFlap();
    o.body.rotation.x = -1.12 * o.up + (t.pitch || 0) * (1 - o.up); o.head.rotation.x = 1.12 * o.up - (t.pitch || 0) * .7 * (1 - o.up) + o.nod; o.head.rotation.y = o.yaw;
    const k = (1 - o.fold), f = o.flap * k;
    for (const w of [o.L, o.R]) {
      w.inn.rotation.z = (Math.sin(o.ph) * .62 + .1) * f + .16 * (1 - o.flap) * k - o.fold * .25; w.out.rotation.z = Math.sin(o.ph - 1) * .6 * f - .06 * k;
      w.inn.rotation.y = o.fold * 1.32 + o.tuck * .62; w.out.rotation.y = o.fold * .22 + o.tuck * .5; w.inn.scale.setScalar(1 - o.fold * .3);
    }
    o.tail.rotation.x = -.1 * (1 - o.up) + .25 * o.up; o.feet.rotation.x = t.grab ? -.9 : 1.12 * o.up; o.feet.position.y = t.grab ? -.05 : 0;
    o.lid = damp(o.lid, t.lid ?? (Math.sin(G.t * .9) > .985 ? 1 : 0), 20, dt); for (const l of o.lids) { l.scale.y = .25 + o.lid * 1.1; l.position.y = .17 - o.lid * .1; }
  };
  return o;
}

/* ---------- critters, with skin on ---------- */
function makeCritter(kind) {
  const C = { mouse: [0x8d6c4f, 0xcfae86], gopher: [0x7a4f2c, 0xb98a58], rabbit: [0x8c7a62, 0xe0d3b8], raccoon: [0x666a68, 0xcfd2c8] }[kind], S = SPEC[kind], s = S.world;
  const g = group(), body = group(), b = [], { len, h } = S, w = S.sk[1] * .95; g.add(body);
  b.push(at(ball(C[0], 1, 2), 0, h * 1.02, -len * .12, 0, 0, 0, w * .98, h * .62 + .06, len * .5), at(ball(C[1], 1, 1), 0, h * .78, 0, 0, 0, 0, w * .78, h * .45, len * .42));
  const hz = len * .5, hy = h * 1.25, [sl, sw, sh] = S.sk;
  b.push(at(ball(C[0], 1, 2), 0, hy, hz, .15, 0, 0, sw * .72, sh * .72, sl * .56), at(cone(C[1], sw * .36, sl * .5, 7), 0, hy - .05, hz + sl * .5, Math.PI / 2), at(ball(0x1b1210, .028, 0), 0, hy - .05, hz + sl * .76));
  const e = { mouse: [.16, .17, .05], gopher: [.06, .07, .04], rabbit: [.085, .4, .04], raccoon: [.11, .13, .05] }[kind];
  for (const q of [-1, 1]) { b.push(at(ball(C[0], 1, 1), q * sw * .5, hy + sh * .6 + e[1] * .6, hz - .08, -.3, 0, -q * .25, e[0], e[1], e[2]), at(ball(C[1], 1, 1), q * sw * .5, hy + sh * .6 + e[1] * .6, hz - .055, -.3, 0, -q * .25, e[0] * .6, e[1] * .75, e[2])); b.push(at(ball(0x0c0807, .04, 1), q * sw * .5, hy + sh * .2, hz + sl * .3)); }
  if (kind === 'raccoon') for (const q of [-1, 1]) b.push(at(ball(0x1d1a19, 1, 1), q * sw * .36, hy + sh * .12, hz + sl * .28, 0, 0, q * .3, .13, .075, .11));
  if (kind === 'gopher') for (const q of [-1, 1]) b.push(at(box(0xffeebc, .05, .13, .03), q * .03, hy - .17, hz + sl * .68));
  const fur = mat({ rim: .32, rimColor: 0xe4ecd8, emissive: C[0], emissiveIntensity: .28 }); body.add(mesh(merge(b), fur));
  const tail = group(), T = [];
  if (kind === 'rabbit') T.push(at(ball(0xfff6e4, .13, 1), 0, 0, -.05));
  else if (kind === 'raccoon') for (let i = 0; i < 6; i++) T.push(at(cyl(i & 1 ? 0x1d1a19 : 0xa3a69f, .11, .11, .15, 7), 0, i * .025, -i * .15, Math.PI / 2));
  else T.push(tube(C[1], [[0, 0, 0], [0, .05, -S.tail * .4], [0, .02, -S.tail * .8]], .035, .012, 7, 5));
  tail.add(mesh(merge(T), fur)); tail.position.set(0, h, -len * .58); body.add(tail);
  const legs = []; for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const l = mesh(at(ball(C[0], 1, 0), 0, -h * .4, .03, 0, 0, 0, w * .2, h * .5, w * .28), fur); l.position.set(x * w * .62, h * .8, z > 0 ? len * .28 : -len * .36); legs.push(l); body.add(l); }
  g.scale.setScalar(s * 1.08);
  const c = { g, kind, S, ph: rand(TAU) };
  c.animate = (v, dt) => { const hop = kind === 'rabbit'; c.ph += dt * (hop ? 11 : 22) * (.2 + v); legs.forEach((l, i) => l.rotation.x = Math.sin(c.ph + (hop ? (i < 2 ? 0 : 2.4) : (i === 0 || i === 3 ? 0 : Math.PI))) * .9 * v); body.position.y = hop ? Math.max(0, Math.sin(c.ph)) * .4 * v : Math.abs(Math.sin(c.ph)) * .06 * v; body.rotation.x = hop ? Math.cos(c.ph) * .25 * v : 0; tail.rotation.y = Math.sin(c.ph * .5) * .3; };
  return c;
}

/* ---------- scientist ---------- */
function makeScientist(i = 0) {
  const coat = 0xf0e8d2, hair = [0xb0502a, 0x2a2320, 0xd9c08a][i % 3], skin = [0xe0aa82, 0x8a5638, 0xf0c8a4][i % 3];
  const g = group(), m = mat({ rim: .5 }), legs = [], arms = [];
  for (const s of [-1, 1]) { const l = group(mesh(merge([at(cyl(0x33413f, .2, .17, 1.9, 7), 0, -.95, 0), at(cyl(0xd99a2b, .22, .24, .7, 7), 0, -1.75, 0), at(box(0xd99a2b, .36, .22, .68), 0, -2.05, .13)]), m)); l.position.set(s * .27, 2.15, 0); g.add(l); legs.push(l); }
  const top = group(); g.add(top);
  const t = [at(cyl(coat, .46, .74, 2.3, 9), 0, 2.75, 0, 0, 0, 0, 1, 1, .74), at(box(0x8c2f2c, .2, .8, .08), 0, 3.5, .34, -.06), at(box(0xd6ccb0, .05, 1.9, .05), 0, 2.5, .52, -.12), at(box(0x3e8a86, .3, .34, .06), .28, 3.3, .36), at(cyl(skin, .15, .17, .3, 7), 0, 4, 0)];
  top.add(mesh(merge(t), m));
  const head = group(), h = [at(ball(skin, 1, 2), 0, .1, 0, 0, 0, 0, .4, .47, .42), at(ball(hair, 1, 1), 0, .24, -.1, 0, 0, 0, .47, .44, .43), at(ball(hair, .22, 1), 0, .68, -.2), at(cone(skin, .07, .2, 5), 0, .05, .44, Math.PI / 2)];
  for (const s of [-1, 1]) h.push(at(ringGeo(0x1a1412, .13, .025), s * .16, .14, .42), at(ball(0x1a1412, .03, 0), s * .16, .13, .405));
  h.push(at(ringGeo(0x1a1412, .44, .035, TAU, 20), 0, .33, 0, Math.PI / 2), at(cyl(0x222222, .11, .11, .12, 9), 0, .36, .44, Math.PI / 2));
  head.add(mesh(merge(h), m)); const lamp = glow(0xfff0b8, 1.1, .9); lamp.position.set(0, .36, .56); head.add(lamp, at2(mesh(ball(0, .08, 1), glowMat(0xfff7d8)), 0, .36, .5)); head.position.y = 4.35; top.add(head);
  for (const s of [-1, 1]) { const a = group(mesh(merge([at(cyl(coat, .17, .2, 1.5, 7), 0, -.72, 0), at(ball(0x7fb8c9, .16, 1), 0, -1.55, 0)]), m)); a.position.set(s * .56, 3.75, 0); top.add(a); arms.push(a); }
  const tongs = mesh(merge([at(box(0xc8d2cf, .04, 1, .04), -.05, -2, .15, -.3, 0, .05), at(box(0xc8d2cf, .04, 1, .04), .05, -2, .15, -.3, 0, -.05)]), m); arms[1].add(tongs);
  arms[0].add(mesh(merge([at(box(0x5b3a22, .8, .6, .32), 0, -1.95, 0), at(ringGeo(0x3a2415, .14, .03, Math.PI), 0, -1.66, 0)]), m));
  const s = { g, legs, arms, head, lamp, top, ph: 0 };
  s.animate = (v, dt, stoop = 0) => { s.ph += dt * 8.5 * v; const a = Math.sin(s.ph) * .75 * Math.min(1, v); legs[0].rotation.x = a; legs[1].rotation.x = -a; arms[0].rotation.x = -a * .5; arms[1].rotation.x = a * .6 - stoop * 1.15; top.rotation.x = .06 * v + stoop * .75; top.position.set(0, Math.abs(Math.cos(s.ph)) * .07 * v - stoop * .25, stoop * 1); };
  return s;
}
const at2 = (o, x, y, z) => { o.position.set(x, y, z); return o; };

/* ---------- witch: many layers of wonderful cloaks and skirts and hats ---------- */
class Layer { // one cloth cone whose hem lags behind, ripples and flares
  constructor(c, o) {
    Object.assign(this, o); const N = this.N = 44, R = this.R = 7, p = new Float32Array((N + 1) * (R + 1) * 3), idx = [];
    for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(idx);
    const col = new Float32Array(p.length), A0 = new THREE.Color(c), B0 = new THREE.Color(o.trim || c);
    for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const k = j === R || (o.stripe && j % 2) ? B0 : A0, q = (j * (N + 1) + i) * 3, d = .55 + .45 * Math.cos(i / N * TAU * o.folds) ** 2; col[q] = k.r * d; col[q + 1] = k.g * d; col[q + 2] = k.b * d; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.m = mesh(g, mat({ side: THREE.DoubleSide, rim: .22, rimColor: 0xffc0b0 })); this.m.frustumCulled = false; this.lag = 0; this.update(0, 0, 0);
  }
  update(t, spin, sway) {
    const { N, R, folds, open = 0 } = this, p = this.m.geometry.attributes.position;
    for (let j = 0; j <= R; j++) {
      const v = j / R, e = Math.pow(v, .75), fl = Math.min(1.1, Math.abs(spin) * .13) * v * v, r0 = lerp(this.r0, this.r1, e) * (1 + fl), y = lerp(this.y0, this.y1, v) + fl * .85;
      for (let i = 0; i <= N; i++) {
        const u = i / N, a = open / 2 + u * (TAU - open) + this.lag * v * v, w = Math.sin(a * folds + t * 1.7 + this.y1 * 5) * .055 * v * (1 + fl) + Math.sin(a * 2 - t * 2.1 + this.r1 * 3) * .05 * v, r = r0 * (1 + w);
        p.setXYZ(j * (N + 1) + i, Math.sin(a) * r, y + Math.sin(a * folds + t * 2) * .05 * v, Math.cos(a) * r - sway * v * v * .7);
      }
    }
    p.needsUpdate = true;
  }
}
function makeWitch() {
  const g = group(), m = mat({ rim: .25, rimColor: 0xffc0b0 }), layers = [];
  const L = (c, o) => { const l = new Layer(c, { folds: 9, ...o }); layers.push(l); g.add(l.m); };
  L(0xf0e2c4, { r0: .3, r1: 1.32, y0: 2.5, y1: .05, folds: 16, trim: 0xffffff });
  L(0x1d5a57, { r0: .34, r1: 1.5, y0: 2.55, y1: .22, folds: 11, trim: 0xe7b04a });
  L(0xa62b3e, { r0: .38, r1: 1.52, y0: 2.6, y1: .55, folds: 13, trim: 0x3a0f1e, stripe: 1 });
  L(0xd98a2c, { r0: .4, r1: 1.48, y0: 2.64, y1: .95, folds: 9, trim: 0x7b2a1e });
  L(0x4b1942, { r0: .42, r1: 1.42, y0: 2.68, y1: 1.32, folds: 12, trim: 0xff5d5d });
  L(0x163f45, { r0: .44, r1: 1.95, y0: 3.85, y1: .12, folds: 7, trim: 0x86b7a0, open: 1.5 });
  L(0x7c1c38, { r0: .42, r1: 1.62, y0: 3.92, y1: .95, folds: 8, trim: 0xe7b04a, open: 1.1 });
  L(0x2a0d26, { r0: .36, r1: 1.28, y0: 4, y1: 2.25, folds: 10, trim: 0xff5d5d, open: .7 });
  g.add(mesh(merge([at(cyl(0x2a0d26, .38, .4, 1.5, 9), 0, 3.15, 0, 0, 0, 0, 1, 1, .8), at(cyl(0xd9c79c, .13, .16, .35, 7), 0, 4.08, .02), at(ringGeo(0xe7b04a, .44, .06, TAU, 18), 0, 2.62, 0, Math.PI / 2)]), m));
  const head = group(), h = [at(ball(0xe2d2a6, 1, 2), 0, .12, .02, 0, 0, 0, .36, .46, .39), at(tube(0xe2d2a6, [[0, .12, .34], [0, .09, .62], [0, -.05, .84]], .1, .03, 6, 6)), at(ball(0xa62b3e, 1, 1), 0, -.14, .36, 0, 0, 0, .13, .035, .04), at(cone(0xe2d2a6, .11, .24, 6), 0, -.34, .24, Math.PI - .5), at(ball(0x8c2f2c, .035, 0), .07, .06, .66)];
  for (let i = 0; i < 26; i++) { const a = lerp(.75, TAU - .75, i / 25), r = .34; h.push(tube(i % 4 ? 0x9fb3a6 : 0xe8efe0, [[Math.sin(a) * r, .38, Math.cos(a) * r], [Math.sin(a) * (r + .26 + rand(.16)), .05 + rand(.1), Math.cos(a) * (r + .24)], [Math.sin(a) * (r + .2 + rand(.35)), -.6 - rand(.55), Math.cos(a) * (r + .2)]], .055, .012, 6, 4)); }
  // hats, plural
  const hat = (y, R, c, trim, H, lean) => { h.push(at(cyl(c, R * .62, R, .07, 20), 0, y, 0, lean * .2, 0, lean * .16), at(cyl(trim, R * .44, R * .46, .13, 14), 0, y + .09, 0), tube(c, [[0, y, 0], [lean * .1, y + H * .5, -.05], [lean * .5, y + H * .85, -.15], [lean * 1.05, y + H, -.1]], R * .44, .03, 10, 10)); };
  hat(.42, 1.12, 0x2a0d26, 0xff5d5d, 1.05, .5); hat(.86, .78, 0x1d5a57, 0xe7b04a, .95, -.45); hat(1.28, .52, 0xa62b3e, 0xf0e2c4, .95, .55);
  head.add(mesh(merge(h), m));
  for (const s of [-1, 1]) { head.add(at2(mesh(ball(0, .05, 1), glowMat(0xff8a7a)), s * .14, .17, .36)); const e = glow(0xff5d5d, .42, .7); e.position.set(s * .14, .17, .42); head.add(e); }
  head.position.y = 4.3; g.add(head);
  const arms = [], fires = [];
  for (const s of [-1, 1]) {
    const a = group(), q = [at(cyl(0x2a0d26, .13, .16, .8, 7), 0, -.4, 0), at(cyl(0x7c1c38, .15, .42, .75, 9), 0, -.85, 0), at(cyl(0xe7b04a, .42, .43, .06, 9), 0, -1.22, 0), at(cyl(0x0e050c, .385, .385, .03, 9), 0, -1.245, 0), at(cyl(0xe2d2a6, .07, .07, .6, 6), 0, -1.35, 0)];
    for (let i = 0; i < 5; i++) { const b = (i - 2) * .32; q.push(bone(0xe2d2a6, [b * .12, -1.6, 0], [Math.sin(b) * .32, -1.6 - Math.cos(b) * .34, .06], .018)); }
    a.add(mesh(merge(q), m)); const f = glow(0xff5d5d, 1.5, 0); f.position.y = -1.95; a.add(f); fires.push(f); a.position.set(s * .44, 3.8, 0); a.rotation.z = s * .25; g.add(a); arms.push(a);
  }
  const w = { g, head, arms, fires, layers, yaw: 0, last: 0, spin: 0, reach: 0, power: 0 };
  w.update = (dt, speed = 0) => {
    const t = G.t, d = dt ? angDiff(w.last, w.yaw) / dt : 0; w.last = w.yaw; w.spin = damp(w.spin, d, 7, dt || .016); g.rotation.y = w.yaw;
    layers.forEach((l, i) => { l.lag = damp(l.lag, clamp(-w.spin * .2, -1.5, 1.5), 3 + i * .5, dt); l.update(t + i * 1.3, w.spin, speed * .6); });
    w.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z = s * (.22 + w.reach * .35 + Math.min(1.1, Math.abs(w.spin) * .13)); a.rotation.x = -w.reach * 1.55 + Math.sin(t * 2.2 + i * 2) * .07; w.fires[i].material.opacity = w.power * (.75 + Math.sin(t * 31 + i) * .2); w.fires[i].scale.setScalar(.5 + w.power * (1.5 + Math.sin(t * 17 + i * 2) * .2)); });
    head.rotation.z = Math.sin(t * 1.3) * .05; head.rotation.y = damp(head.rotation.y, w.look || 0, 4, dt || .016);
  };
  w.update(0); return w;
}
