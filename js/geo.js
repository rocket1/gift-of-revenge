'use strict';
/* geo.js: small modelling kit. Everything in the game is built from these. */

function paint(g, color) {
  if (g.index) g = g.toNonIndexed();
  const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
function at(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return g.applyMatrix4(_m.compose(v3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), v3(sx, sy, sz)));
}
function merge(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) {
    const a = new Float32Array(n * 3); let o = 0;
    for (const g of list) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
    out.setAttribute(k, new THREE.BufferAttribute(a, 3));
  }
  return out;
}
const ball = (c, r = 1, d = 1) => paint(new THREE.IcosahedronGeometry(r, d), c);
const box = (c, x, y, z) => paint(new THREE.BoxGeometry(x, y, z), c);
const cyl = (c, r0, r1, h, n = 8) => paint(new THREE.CylinderGeometry(r0, r1, h, n), c);
const cone = (c, r, h, n = 7) => paint(new THREE.ConeGeometry(r, h, n), c);
const ringGeo = (c, R, r, arc = TAU, n = 14) => paint(new THREE.TorusGeometry(R, r, 5, n, arc), c);

/* tapering tube along a curve: branches, tails, twine, hat tips */
function tube(c, pts, r0, r1 = r0, segs = 10, rad = 6) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : v3(...p)));
  const g = new THREE.TubeGeometry(curve, segs, 1, rad, false), p = g.attributes.position, mid = v3();
  for (let i = 0; i <= segs; i++) {
    curve.getPointAt(i / segs, mid); const r = lerp(r0, r1, i / segs);
    for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; p.setXYZ(k, mid.x + (p.getX(k) - mid.x) * r, mid.y + (p.getY(k) - mid.y) * r, mid.z + (p.getZ(k) - mid.z) * r); }
  }
  g.computeVertexNormals(); return paint(g, c);
}
/* one long bone with knobbly ends, from a to b */
function bone(c, a, b, r) {
  a = a.isVector3 ? a : v3(...a); b = b.isVector3 ? b : v3(...b);
  const L = a.distanceTo(b), P = [[0, 0], [1.5, .01], [1.75, .06], [1.15, .15], [.8, .3], [.75, .5], [.8, .7], [1.15, .85], [1.75, .94], [1.5, .99], [0, 1]];
  const g = new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x * r, y * L)), 7);
  g.applyQuaternion(_q.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z);
  return paint(g, c);
}

/* matte surface with a moonlit edge, so things read as silhouettes at night */
function mat(o = {}) {
  const { rim = .55, rimColor = 0xa9e6d8, flat = true, vc = true, ...rest } = o;
  const m = new THREE.MeshLambertMaterial({ vertexColors: vc, flatShading: flat, ...rest });
  m.userData.rim = { value: new THREE.Color(rimColor).multiplyScalar(rim) };
  m.onBeforeCompile = s => {
    s.uniforms.uRim = m.userData.rim;
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 uRim;\nvoid main() {')
      .replace('#include <opaque_fragment>', `float rf=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);
        outgoingLight+=uRim*rf*(.3+.7*clamp(normal.y*.5+.5,0.,1.));\n#include <opaque_fragment>`);
  };
  return m;
}
const glowMat = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
const mesh = (g, m) => new THREE.Mesh(g, m);
const group = (...kids) => { const g = new THREE.Group(); if (kids.length) g.add(...kids); return g; };

/* soft round glow */
let _glowTex = null;
function glowTex() {
  if (_glowTex) return _glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return _glowTex = new THREE.CanvasTexture(c);
}
function glow(color, size = 1, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(size); return s;
}
function textPlane(w, h, draw, px = 128) {
  const c = document.createElement('canvas'); c.width = w * px; c.height = h * px; const x = c.getContext('2d'); draw(x, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t }));
}
/* remove from the scene and free its buffers */
function kill(o) {
  if (!o) return; if (o.parent) o.parent.remove(o);
  o.traverse(n => { if (n.geometry && !n.isSprite) n.geometry.dispose(); });
}

/* puffs, feathers, sparks, dirt: one pool of little quads */
class Bits {
  constructor(scene, n = 260) {
    this.n = n; this.i = 0; this.p = Array.from({ length: n }, () => ({ life: 0 }));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, .28, 1, .12, -.28, 1, .12]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n);
    this.m.frustumCulled = false; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.o = new THREE.Object3D(); this.c = new THREE.Color();
    for (let i = 0; i < n; i++) { this.o.scale.setScalar(0); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); this.m.setColorAt(i, this.c); }
    scene.add(this.m);
  }
  burst(pos, count, o = {}) {
    const { color = [0xf4ead0], speed = 3, up = 2, size = .15, life = 1, g = 6, drag = 1, spread = .3, long = 1 } = o;
    for (let k = 0; k < count; k++) {
      const q = this.p[this.i]; const a = rand(TAU), s = rand(.3, 1) * speed;
      Object.assign(q, { x: pos.x + rand(-spread, spread), y: pos.y + rand(-spread, spread), z: pos.z + rand(-spread, spread), vx: Math.cos(a) * s, vy: rand(.2, 1) * up, vz: Math.sin(a) * s, rx: rand(TAU), ry: rand(TAU), w: rand(-6, 6), size: size * rand(.6, 1.3), long, life: life * rand(.6, 1.2), g, drag });
      q.max = q.life; this.m.setColorAt(this.i, this.c.set(pick(color))); this.m.instanceColor.needsUpdate = true; this.i = (this.i + 1) % this.n;
    }
  }
  update(dt) {
    let live = false;
    for (let i = 0; i < this.n; i++) {
      const q = this.p[i]; if (q.life <= 0 && !q.was) continue; live = true;
      q.life -= dt; q.was = q.life > 0; const d = Math.exp(-q.drag * dt); q.vx *= d; q.vz *= d; q.vy = q.vy * d - q.g * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rx += q.w * dt; q.ry += q.w * .7 * dt;
      const s = q.life > 0 ? q.size * Math.min(1, q.life / q.max * 2.5) : 0, o = this.o;
      o.position.set(q.x, q.y, q.z); o.rotation.set(q.rx, q.ry, 0); o.scale.set(s, s * q.long, s); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix);
    }
    if (live) this.m.instanceMatrix.needsUpdate = true;
  }
}
