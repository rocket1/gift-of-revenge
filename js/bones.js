'use strict';
/* bones.js: one parametric skeleton, four species. The same bones are sorted in the lab,
   woken by the witch, and played in the field. Forward is +z, up is +y, feet at y=0. */

const KINDS = ['mouse', 'gopher', 'rabbit', 'raccoon'];
const PARTS = ['skull', 'spine', 'ribs', 'fore', 'hind', 'tail'];
const SPEC = {
  mouse: { len: 1, h: .36, arch: .1, sk: [.5, .28, .26], tail: 1.25, tn: 15, r: .028, toe: .12, lab: 1.02, world: .62, fire: 0xffe070, weight: 1, speed: 5.4, loud: .55 },
  gopher: { len: 1.05, h: .36, arch: .1, sk: [.54, .38, .34], tail: .42, tn: 6, r: .046, toe: .16, claw: 1, lab: 1.22, world: .76, fire: 0xff9a4d, weight: 2, speed: 4.3, loud: .9 },
  rabbit: { len: 1.12, h: .6, arch: .27, sk: [.52, .29, .36], tail: .17, tn: 4, r: .038, toe: .36, lab: 1.42, world: .98, fire: 0xff86b8, weight: 2, speed: 6.6, loud: 1.05 },
  raccoon: { len: 1.32, h: .66, arch: .15, sk: [.6, .46, .4], tail: 1.05, tn: 10, r: .05, toe: .2, lab: 1.62, world: 1.12, fire: 0x86e6ff, weight: 3, speed: 4.6, loud: 1.3 }
};
const PARTNAME = { skull: 'skull', spine: 'spine', ribs: 'ribcage', fore: 'humerus', hind: 'femur', tail: 'tailbone' };
const partName = (kind, part) => kind === 'rabbit' && part === 'hind' ? 'toe' : PARTNAME[part];
const BONE = 0xf3e7cb, BONE2 = 0xd9c69c, DARK = 0x140d0c;

let _bm = null, _dm = null, _gm = null;
const boneMat = () => _bm || (_bm = mat({ rim: .3, rimColor: 0xe8f0dc, emissive: BONE, emissiveIntensity: 0 }));
const boneGlow = k => { boneMat().emissiveIntensity = k; }; // bones carry a little of their own light in the dark field
const darkMat = () => _dm || (_dm = new THREE.MeshBasicMaterial({ color: DARK }));
const ghostMat = () => _gm || (_gm = new THREE.MeshBasicMaterial({ color: 0xf3e7cb, transparent: true, opacity: .13, depthWrite: false }));

function makeSkull(S, kind) {
  const [l, w, h] = S.sk, g = group(), b = [], d = [];
  b.push(at(ball(BONE, 1, 2), 0, h * .08, l * .3, 0, 0, 0, w * .48, h * .45, l * .35), at(ball(BONE, 1, 1), 0, h * .1, l * .52, 0, 0, 0, w * .36, h * .32, l * .26));
  b.push(at(cyl(BONE, w * .2, w * .42, l * .54, 8), 0, -h * .02, l * .7, Math.PI / 2 + .12, 0, 0, 1, 1, h / w * .8), at(ball(BONE2, 1, 1), 0, -h * .08, l * .95, 0, 0, 0, w * .19, h * .17, l * .07), at(box(BONE2, w * .05, h * .16, l * .3), 0, h * .5, l * .16, .25));
  for (const s of [-1, 1]) {
    b.push(at(ringGeo(BONE, w * .33, S.r * .55, Math.PI, 8), s * w * .3, -h * .06, l * .5, Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 1, .62, 1));
    d.push(at(ball(0, 1, 1), s * w * .33, h * .14, l * .54, 0, s * .35, 0, w * .17, h * .21, l * .125));
  }
  d.push(at(ball(0, 1, 0), 0, 0, l * 1.0, 0, 0, 0, w * .11, h * .09, l * .035));
  if (kind === 'raccoon') for (const s of [-1, 1]) b.push(at(cone(0xfff6df, .028, .13, 5), s * w * .13, -h * .3, l * .9, Math.PI, 0, 0));
  else for (const s of [-1, 1]) b.push(at(box(0xffe3a0, w * .1, h * (kind === 'gopher' ? .42 : .32), .03), s * w * .07, -h * .36, l * .96, -.18));
  const jaw = group(), j = []; jaw.position.set(0, -h * .2, l * .3);
  for (const s of [-1, 1]) { j.push(bone(BONE, [s * w * .3, 0, 0], [s * w * .08, -h * .2, l * .6], S.r * .8)); j.push(at(box(BONE, .025, h * .3, l * .12), s * w * .3, h * .05, 0)); }
  j.push(at(box(0xffe3a0, w * .1, h * .16, .025), 0, -h * .07, l * .58, .3));
  jaw.add(mesh(merge(j), boneMat()));
  const fire = group(); fire.visible = false;
  const eg = []; for (const s of [-1, 1]) eg.push(at(ball(0, 1, 1), s * w * .37, h * .13, l * .545, 0, 0, 0, w * .1));
  fire.add(mesh(merge(eg), glowMat(S.fire)));
  for (const s of [-1, 1]) { const f = glow(S.fire, w * 1.1, .55); f.position.set(s * w * .42, h * .14, l * .56); fire.add(f); }
  // ears don't fossilise, so the witch gives them ears of fire
  if (kind !== 'gopher') {
    const L = { rabbit: .72, mouse: .24, raccoon: .2 }[kind], W = { rabbit: .09, mouse: .15, raccoon: .11 }[kind], em = new THREE.MeshBasicMaterial({ color: S.fire, transparent: true, opacity: .62, depthWrite: false, fog: false });
    fire.ears = [];
    for (const s of [-1, 1]) { const e = mesh(at(ball(0, 1, 1), 0, L * .5, 0, 0, 0, 0, W, L * .55, .03), em); e.position.set(s * w * .3, h * .5, l * .18); e.rotation.set(-.35, 0, -s * .28); fire.add(e); fire.ears.push(e); }
  }
  g.add(mesh(merge(b), boneMat()), mesh(merge(d), darkMat()), jaw, fire);
  return { g, jaw, fire };
}

function makeSkeleton(kind) {
  const S = SPEC[kind], root = group(), body = group(), parts = {}, { len, h, r } = S; root.add(body);
  const add = (name, g) => { g.name = name; parts[name] = g; body.add(g); return g; };
  // spine: hips to shoulders with an arch, then up the neck
  const P = [[0, h, -len * .42], [0, h + S.arch * .75, -len * .2], [0, h + S.arch, len * .04], [0, h + S.arch * .35, len * .3], [0, h + .1 + S.arch * .4, len * .46], [0, h + .2 + S.arch * .5, len * .55]].map(p => v3(...p));
  const curve = new THREE.CatmullRomCurve3(P), sp = [], N = 15, c = v3(), tn = v3();
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1); curve.getPointAt(t, c); curve.getTangentAt(t, tn); const a = Math.atan2(-tn.y, tn.z), k = r * (i < 3 ? 1.7 : 1.45);
    sp.push(at(box(i & 1 ? BONE : BONE2, k * 1.7, k * 1.5, len * .055), c.x, c.y, c.z, a));
    if (i < N - 2) sp.push(at(cone(BONE, k * .5, k * 2.4, 4), c.x, c.y + k * 1.5, c.z, a - .5));
  }
  add('spine', group(mesh(merge(sp), boneMat())));
  const sk = makeSkull(S, kind); sk.g.position.copy(P[5]).add(v3(0, .02, -.02)); sk.g.rotation.x = .16; add('skull', sk.g);
  const rb = [];
  for (let i = 0; i < 7; i++) {
    const z = lerp(len * .31, -len * .1, i / 6), k = 1 - Math.abs(i - 3.2) * .07, R = (h * .36 + S.sk[1] * .18) * k;
    curve.getPointAt(clamp((z + len * .42) / len), c);
    rb.push(at(ringGeo(BONE, R, r * .42, 5.1, 13), 0, c.y - R * .96, z, .16, 0, -.98, .8, 1, 1));
  }
  add('ribs', group(mesh(merge(rb), boneMat())));
  const legs = [];
  const leg = (front, s) => {
    const H = h * .96, z = front ? len * .3 : -len * .4, up = group(), lo = group(), w = S.sk[1] * (front ? .42 : .46);
    up.position.set(s * w, H, z); up.rotation.order = 'YXZ';
    const kz = front ? -.11 * (1 + h) : .2 * (.6 + h), fz = front ? .03 : -.13 * (.6 + h), R = r * (front ? .85 : 1.05);
    const u = [bone(BONE, [0, 0, 0], [0, -H * .47, kz], R)];
    u.push(front ? at(ball(BONE, 1, 1), -s * w * .3, H * .1, -.02, .4, 0, 0, r * .7, h * .24, h * .17) : at(ball(BONE, 1, 1), -s * w * .45, H * .05, .02, .9, 0, 0, r * .8, h * .18, h * .3));
    up.add(mesh(merge(u), boneMat()));
    lo.position.set(0, -H * .47, kz);
    const fy = -H * .5, l = [bone(BONE, [0, 0, 0], [0, fy, fz - kz], R * .8)], n = 4, T = S.toe * (front ? .75 : 1.25);
    for (let i = 0; i < n; i++) { const a = (i - 1.5) * .26; l.push(bone(BONE, [Math.sin(a) * .03, fy, fz - kz], [Math.sin(a) * T, fy - .01, fz - kz + Math.cos(a) * T], R * .42)); if (S.claw && front) l.push(at(cone(0xffe3a0, .022, .17, 4), Math.sin(a) * (T + .07), fy - .01, fz - kz + Math.cos(a) * (T + .07), Math.PI / 2, 0, -a)); }
    lo.add(mesh(merge(l), boneMat())); up.add(lo); legs.push({ up, lo, front, s }); return up;
  };
  add('fore', group(leg(true, -1), leg(true, 1)));
  add('hind', group(leg(false, -1), leg(false, 1)));
  const tl = [], tg = group(), L = S.tail; tg.position.set(0, h, -len * .44);
  for (let i = 0; i < S.tn; i++) { const t = i / S.tn, k = r * lerp(1.25, .45, t); tl.push(at(box(i & 1 ? BONE : BONE2, k * 1.5, k * 1.5, L / S.tn * .78), 0, -Math.sin(t * 2.2) * L * .22 + (kind === 'raccoon' ? t * t * .5 : t * t * .1), -t * L - .03)); }
  tg.add(mesh(merge(tl), boneMat())); add('tail', tg);
  return { root, body, parts, legs, jaw: sk.jaw, fire: sk.fire, kind, S, ph: rand(TAU), burn: 0, blend: 0 };
}

/* gait: v is how fast it is moving, 0..1 */
function animateSkeleton(k, v, dt, o = {}) {
  const S = k.S, t = G.t; k.blend = damp(k.blend, v, 10, dt);
  const hop = k.kind === 'rabbit', b = k.blend; k.ph += dt * (hop ? 8.5 : 15) * (.25 + b);
  for (const l of k.legs) {
    const off = hop ? (l.front ? 0 : 2.5) : (l.front === (l.s > 0) ? 0 : Math.PI), s = Math.sin(k.ph + off);
    l.up.rotation.x = s * (hop ? .95 : .75) * b - (o.dig && l.front ? .9 + Math.sin(t * 34 + l.s) * .7 : 0);
    l.lo.rotation.x = Math.max(0, Math.cos(k.ph + off)) * .9 * b + (l.front ? 0 : -.05);
  }
  k.body.position.y = (hop ? Math.max(0, Math.sin(k.ph)) * .32 : Math.abs(Math.sin(k.ph)) * .05) * b + Math.sin(t * 2.4 + k.ph * .01) * .006;
  k.body.rotation.x = hop ? Math.cos(k.ph) * .22 * b : 0;
  k.parts.skull.rotation.x = .16 + Math.sin(t * 1.7 + S.len * 9) * .05 - (o.look || 0); k.parts.skull.rotation.y = Math.sin(t * .9 + S.h * 20) * .22 * (1 - b);
  k.parts.tail.rotation.y = Math.sin(t * 3 + S.len * 5) * .25 + Math.sin(k.ph) * .2 * b;
  k.jaw.rotation.x = o.talk ? Math.abs(Math.sin(t * 19)) * .45 : .04 + Math.max(0, Math.sin(t * .8 + S.h * 9) - .93) * 4;
  const f = k.fire; if (f.visible) { const z = k.burn * (1 + Math.sin(t * 23 + S.len) * .08); f.children.forEach(c => { if (c.isSprite) c.scale.setScalar(S.sk[1] * 1.15 * z + .001); }); if (f.ears) f.ears.forEach((e, i) => { e.scale.set(k.burn, k.burn * (1 + Math.sin(t * 13 + i) * .09), 1); e.rotation.x = -.35 - b * .8 + Math.sin(t * 7 + i) * .06; }); }
}
const ignite = (k, v = 1) => { k.fire.visible = v > 0; k.burn = v; };

/* a single loose part, recentred so it can be picked up and turned over */
function loosePart(kind, part) {
  const k = makeSkeleton(kind), p = k.parts[part]; k.root.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(p), c = bb.getCenter(v3()), size = bb.getSize(v3());
  for (const n of PARTS) if (n !== part) kill(k.parts[n]);
  const w = group(k.root); k.root.position.copy(c).negate(); w.scale.setScalar(SPEC[kind].lab);
  return { w, kind, part, c, size: Math.max(size.x, size.y, size.z) * SPEC[kind].lab };
}

/* falling apart and being put back together */
function scatter(k, dir) {
  k.down = true; k.bits = PARTS.map(n => {
    const p = k.parts[n]; return { p, home: p.position.clone(), rot: p.rotation.clone(), v: v3(rand(-2.4, 2.4) + dir.x * 2, rand(3, 6), rand(-2.4, 2.4) + dir.z * 2), w: v3(rand(-9, 9), rand(-9, 9), rand(-9, 9)) };
  });
  ignite(k, .25);
}
function fallApart(k, dt) {
  const s = k.S.world;
  for (const b of k.bits) {
    if (b.still) continue; b.v.y -= 15 * dt; b.p.position.addScaledVector(b.v, dt / s); b.p.rotation.x += b.w.x * dt; b.p.rotation.y += b.w.y * dt; b.p.rotation.z += b.w.z * dt;
    const floor = b.p.name === 'ribs' || b.p.name === 'spine' ? -k.S.h * .8 : b.p.name === 'skull' ? .12 : .1;
    if (b.p.position.y < floor) { b.p.position.y = floor; if (Math.abs(b.v.y) > 2) { b.v.y *= -.35; b.v.x *= .5; b.v.z *= .5; b.w.multiplyScalar(.4); A.clack(rand(.7, 1.4), .6); } else b.still = true; }
  }
}
function pullTogether(k, t) { // t 0..1
  for (const b of k.bits) { b.from = b.from || { p: b.p.position.clone(), q: b.p.quaternion.clone() }; b.p.position.lerpVectors(b.from.p, b.home, ease(t)); b.p.quaternion.slerpQuaternions(b.from.q, _q.setFromEuler(b.rot), ease(t)); }
  if (t >= 1) { for (const b of k.bits) { b.p.position.copy(b.home); b.p.rotation.copy(b.rot); } k.bits = null; k.down = false; ignite(k, 1); }
}

/* skull portraits for the crew buttons, rendered once */
const portraits = {};
function makePortraits() {
  const N = 128, rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 10), buf = new Uint8Array(N * N * 4);
  sc.add(new THREE.HemisphereLight(0xfff4dc, 0x37524f, 2.6)); const d = new THREE.DirectionalLight(0xffffff, 2.4); d.position.set(2, 3, 3); sc.add(d);
  const old = G.r.toneMapping; G.r.toneMapping = THREE.NoToneMapping; G.r.setClearColor(0, 0);
  for (const kind of KINDS) {
    const S = SPEC[kind], k = makeSkull(S, kind); k.fire.visible = true; k.g.rotation.y = -.95; k.g.rotation.x = .1; sc.add(k.g);
    const big = Math.max(S.sk[0], S.sk[2] * 1.2) + (kind === 'rabbit' ? .2 : .04); const cy = kind === 'rabbit' ? .11 : .02; cam.position.set(S.sk[0] * -.35, cy, big * 2.1); cam.lookAt(S.sk[0] * -.35, cy, 0);
    G.r.setRenderTarget(rt); G.r.clear(); G.r.render(sc, cam); G.r.readRenderTargetPixels(rt, 0, 0, N, N, buf); kill(k.g);
    const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let i = 0; i < N; i++) { const a = (y * N + i) * 4, b = ((N - 1 - y) * N + i) * 4; for (let j = 0; j < 3; j++) im.data[b + j] = 255 * Math.pow(buf[a + j] / 255, 1 / 2.2); im.data[b + 3] = Math.max(buf[a + 3], Math.max(buf[a], buf[a + 1], buf[a + 2])); }
    x.putImageData(im, 0, 0); portraits[kind] = c.toDataURL();
  }
  G.r.setRenderTarget(null); G.r.toneMapping = old; rt.dispose();
}
