'use strict';
/* act2-scientist.js
   "They dissect the owl pellets and they're like, ooh, a mouse skull, ooh, a raccoon femur, ooh, a rabbit toe,
   or what have you, and you have to sort the bones." */

const LATIN = { mouse: 'Peromyscus', gopher: 'Thomomys', rabbit: 'Sylvilagus', raccoon: 'Procyon' };
const Cap1 = s => s[0].toUpperCase() + s.slice(1);

Acts.scientist = {
  start(d) {
    const s = this; Lab.enter(); s.scene = Lab.scene; s.camera = s.camera || new THREE.PerspectiveCamera(40, 1, .1, 80); s.camera.fov = 40; document.body.classList.add('lab');
    s.stands = {}; s.loose = []; s.fuzz = []; s.pellet = null; s.drag = null; s.done = 0; s.opened = 0; s.miss = 0; s.hints = Math.min(9, 2 + Math.floor((G.save.clean || 0) / 3)); s.hintT = 0; s.mode = 'wait'; G.save.mistakes = 0; s.last = [0, 0];
    for (const k of KINDS) {
      const st = Lab.makeStand(k); st.sk = makeSkeleton(k); st.ghost = makeSkeleton(k); st.have = 0; const L = SPEC[k].lab;
      for (const q of [st.sk, st.ghost]) { q.root.scale.setScalar(L); q.root.rotation.y = -Math.PI / 2; q.root.position.set(st.off, .28, 0); st.g.add(q.root); }
      st.ghost.root.traverse(o => { if (o.isMesh) { o.material = ghostMat(); } }); st.ghost.fire.visible = false; st.sk.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); for (const p of PARTS) st.sk.parts[p].visible = false;
      s.scene.add(st.g); s.stands[k] = st;
    }
    // tray, blotter and tweezers
    const T = [at(box(0xc9d3cf, 4.4, .1, 2.9), 0, .05, 2.45), at(box(0xf3ead2, 4.05, .05, 2.55), 0, .11, 2.45)]; for (const x of [-2.2, 2.2]) T.push(at(box(0x9fb0aa, .1, .26, 2.9), x, .12, 2.45)); for (const z of [1, 3.9]) T.push(at(box(0x9fb0aa, 4.5, .26, .1), 0, .12, z)); s.tray = mesh(merge(T), mat({ rim: .1 })); s.tray.receiveShadow = true; s.scene.add(s.tray);
    const W = []; for (const k of [-1, 1]) W.push(tube(0xdfe8e4, [[k * .02, 0, 0], [k * .1, .5, .12], [k * .09, 1.3, .42], [0, 2, .75]], .025, .06, 8, 5)); s.tool = mesh(merge(W), mat({ rim: .4 })); s.scene.add(s.tool); s.tool.visible = false;
    // eight pellets of three bones each
    const deck = []; for (const k of KINDS) for (const p of PARTS) deck.push([k, p]); shuffle(deck); const i = deck.findIndex(([k, p]) => k === 'mouse' && p === 'skull'); [deck[0], deck[i]] = [deck[i], deck[0]]; s.deck = deck;
    boneGlow(.06); s.resize(); A.reset(); G.run(s.intro(d.skip));
  },
  stop() { const s = this; for (const k of KINDS) kill(s.stands[k].g); s.loose.forEach(b => kill(b.w)); s.fuzz.forEach(f => kill(f)); kill(s.pellet); kill(s.tray); kill(s.tool); if (s.shelf) s.scene.remove(s.shelf); document.body.classList.remove('lab'); },
  resize() {
    const s = this, c = s.camera; if (!s.stands || !s.stands.mouse) return; const a = G.w / G.h, narrow = s.narrow = a < 1.05, P = Lab.mounts(narrow); for (const k of KINDS) s.stands[k].g.position.set(...P[k]);
    const need = (narrow ? 4.7 : 8.3) / (Math.tan(c.fov * Math.PI / 360) * a), D = Math.max(narrow ? 12 : 10.6, need); s.eye = narrow ? v3(0, D * .7, D * .72) : v3(0, D * .52, D * .88); s.aim = v3(0, narrow ? 1.9 : .85, narrow ? -.2 : .15); if (!s.shelf && narrow) { s.shelf = mesh(box(0x6b3a20, 11, .2, 2), mat({ rim: .1 })); s.shelf.position.set(0, 2.58, -2.9); } if (s.shelf) { narrow ? s.scene.add(s.shelf) : s.scene.remove(s.shelf); }
    Lab.scope.visible = !narrow; c.position.copy(s.eye); c.lookAt(s.aim);
  },
  *intro(skip) {
    const s = this; if (!skip) yield* UI.card('Part two', 'The scientist', 'Back at the university, the pellets are opened. It is very high academic, important, PhD-level work.', 4.4); A.play('study'); s.mode = 'work'; s.hud(); UI.fade(0); UI.keys([['Drag', 'to tease the pellet apart, then to sort the bones'], ['H', 'hint']]); s.next(); yield 1; UI.cap('Scrub the pellet to tease the hair away.', 5);
  },
  hud() { const s = this; UI.hud(`<div><h3>Bones sorted</h3><div class="n">${s.done}<small> of 24</small></div></div><div><h3>Pellet</h3><div class="n">${Math.min(8, s.opened)}<small> of 8</small></div></div><div style="pointer-events:auto"><h3>Hints</h3><button id="hint" style="background:#06191b99;margin-top:5px">Use one (${s.hints} left)</button></div>`); const b = $('#hint'); b.onclick = () => s.hint(); b.disabled = !s.hints; },
  hint() { const s = this; if (!s.hints || s.hintT > 0 || !s.loose.some(b => b.state === 'loose' || b.state === 'drag')) return; s.hints--; s.hintT = 4; s.hintB = s.drag || s.loose.find(b => b.state === 'loose'); A.note(); s.hud(); },

  next() { // put a fresh pellet in the tray
    const s = this, n = s.opened++, g = s.pellet = group(); s.hud(); const C = [0x5a4e43, 0x473d35, 0x6f6254, 0x7d7060, 0x3b322b]; s.tufts = [];
    for (let i = 0; i < 46; i++) { const u = i / 45 * 2 - 1, a = i * 2.4, r = Math.sqrt(1 - u * u * .86), t = mesh(at(ball(pick(C), 1, 1), 0, 0, 0, rand(3), rand(3), 0, rand(.2, .3), rand(.13, .2), rand(.26, .4)), mat({ rim: .25 })); t.position.set(u * .98, Math.sin(a) * r * .4, Math.cos(a) * r * .46); t.castShadow = true; g.add(t); s.tufts.push(t); }
    s.hidden = s.deck.slice(n * 3, n * 3 + 3).map(([k, p]) => { const b = loosePart(k, p); b.w.rotation.set(rand(-.5, .5), rand(TAU), rand(-.4, .4)); b.w.scale.multiplyScalar(.62); b.w.position.set(rand(-.5, .5), .02, rand(-.1, .1)); g.add(b.w); return b; });
    g.position.set(0, .58, 2.45); s.scene.add(g); G.run((function* () { yield* tween(.5, k => { g.position.y = lerp(4, .58, k * k); g.rotation.y = (1 - k) * 2; }, linear); A.thud(.4); })());
  },
  ray(depthY = 0) { const s = this; s.rc = s.rc || new THREE.Raycaster(); s.rc.setFromCamera({ x: In.px, y: In.py }, s.camera); const pl = s.pl = s.pl || new THREE.Plane(); pl.setFromNormalAndCoplanarPoint(s.camera.getWorldDirection(v3()).negate(), v3(0, .9 + depthY, 1.6)); return s.rc.ray.intersectPlane(pl, v3()) || v3(); },
  px(p) { const q = p.clone().project(this.camera); return [(q.x + 1) / 2 * G.w, (1 - q.y) / 2 * G.h]; },

  scrub() {
    const s = this, m = [(In.px + 1) / 2 * G.w, (1 - In.py) / 2 * G.h], d = Math.hypot(m[0] - s.last[0], m[1] - s.last[1]); s.last = m; if (!s.pellet || !In.down || s.drag || d < 2) return; const R = clamp(G.h * .05, 26, 60); let hit = 0; const w = v3();
    for (const t of [...s.tufts]) { if (hit > 2) break; t.getWorldPosition(w); const q = s.px(w); if (Math.hypot(q[0] - m[0], q[1] - m[1]) < R && Math.random() < .75) { hit++; s.tufts.splice(s.tufts.indexOf(t), 1); s.scene.attach(t); t.v = v3(rand(-2, 2), rand(2, 4.5), rand(0, 2.6)); t.life = 1; s.fuzz.push(t); } }
    if (hit) { A.pluckFur(); const left = s.tufts.length / 46, want = left < .72 ? left < .44 ? left < .17 ? 0 : 1 : 2 : 3; while (s.hidden.length > want) s.reveal(s.hidden.pop()); if (!s.hidden.length) { for (const t of s.tufts) { s.scene.attach(t); t.v = v3(rand(-3, 3), rand(1, 3), rand(0, 3)); t.life = .8; s.fuzz.push(t); } kill(s.pellet); s.pellet = null; s.tufts = []; } }
  },
  reveal(b) {
    const s = this; s.scene.attach(b.w); b.state = 'fly'; const n = s.loose.filter(q => q.state !== 'done').length, slot = [[-3, 2.1], [3, 2.1], [-3.1, 3.5], [3.1, 3.5], [0, 3.6]][n % 5], a = b.w.position.clone(), q0 = b.w.quaternion.clone(), s0 = b.w.scale.x, S = SPEC[b.kind].lab, e = v3(slot[0] * (s.narrow ? .9 : 1.12), .5, slot[1]), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(.1, .5), -Math.PI / 2 + rand(-.3, .3), rand(-.5, .5)));
    b.home = e; b.w.traverse(o => { if (o.isMesh) o.castShadow = true; }); s.loose.push(b); UI.toast(`Ooh! A ${PARTNAME[b.part]}…`); A.clack(rand(.8, 1.3)); A.note();
    if (!s.toldSort && s.loose.length === 1) { s.toldSort = true; UI.cap('Drag each bone to the animal it came from.', 6); }
    G.run((function* () { yield* tween(.55, k => { if (b.state !== 'fly') return; b.w.position.lerpVectors(a, e, k); b.w.position.y += Math.sin(k * Math.PI) * 1.3; b.w.quaternion.slerpQuaternions(q0, q1, k); b.w.scale.setScalar(lerp(s0, S, k)); }); if (b.state === 'fly') b.state = 'loose'; b.w.scale.setScalar(S); A.clack(rand(.8, 1.3), .7); })());
  },
  standAt() { // which mount is the pointer over?
    const s = this, m = [(In.px + 1) / 2 * G.w, (1 - In.py) / 2 * G.h]; let best = null, bd = 1e9;
    for (const k of KINDS) { const st = s.stands[k], c = st.g.position, a = s.px(v3(c.x - st.half, c.y, c.z + .5)), b = s.px(v3(c.x + st.half, c.y + 1.9, c.z)); const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, dx = Math.abs(m[0] - cx), dy = Math.abs(m[1] - cy); if (dx < (b[0] - a[0]) / 2 + 16 && dy < (a[1] - b[1]) / 2 + 34 && dx < bd) { bd = dx; best = st; } } return best;
  },
  pickup() {
    const s = this, m = [(In.px + 1) / 2 * G.w, (1 - In.py) / 2 * G.h]; let best = null, bd = 1e9; const unit = G.h / (2 * Math.tan(s.camera.fov * Math.PI / 360) * s.eye.length());
    for (const b of s.loose) if (b.state === 'loose') { const q = s.px(b.w.position), d = Math.hypot(q[0] - m[0], q[1] - m[1]); if (d < Math.max(36, b.size * unit * .55) && d < bd) { bd = d; best = b; } } if (best) { s.drag = best; best.state = 'drag'; best.q0 = best.w.quaternion.clone(); A.clack(1.3, .5); UI.cap(''); } return best;
  },
  place(st, b) {
    const s = this; if (st.kind !== b.kind) { s.miss++; G.save.mistakes++; A.wrong(); b.state = 'fly'; s.back(b); G.shake = .25; UI.toast(pick([`Reviewer 2: that is not a ${st.kind}`, `Reviewer 2: has the author met a ${st.kind}?`, `Not ${st.kind}. Look at the size of it`, `Reviewer 2 has concerns`]), true, 1.7); return; }
    b.state = 'done'; s.done++; st.have++; s.hud(); UI.toast(`Ooh! A ${b.kind} ${partName(b.kind, b.part)}!`, false, 1.4); const a = b.w.position.clone(), q0 = b.w.quaternion.clone(), e = st.sk.root.localToWorld(b.c.clone()), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0));
    if (s.hintB === b) s.hintT = 0;
    G.run((function* () {
      yield* tween(.32, k => { b.w.position.lerpVectors(a, e, k); b.w.quaternion.slerpQuaternions(q0, q1, k); }); kill(b.w); s.loose.splice(s.loose.indexOf(b), 1); st.sk.parts[b.part].visible = true; st.ghost.parts[b.part].visible = false; A.clack(1, 1); A.clack(1.5, .6, .06);
      if (st.have === 6) { A.right(); A.rattle(12); Lab.bits.burst(st.g.position.clone().add(v3(0, 1, 0)), 22, { color: [0xf4ead0, 0xe7c66a], up: 4, speed: 2.5, size: .09 }); yield .5; UI.toast(`One ${b.kind}, fully articulated`, false, 2); }
      if (s.done === 24) { yield 1.6; G.run(s.finish()); } else if (!s.pellet && !s.loose.length && s.opened < 8) s.next();
    })());
  },
  *skipAhead() { // demo mode: pellets three to six, already done
    const s = this; UI.cap('Four pellets and a great deal of coffee later.', 3.4); UI.fade(1); yield .9; kill(s.pellet); s.hidden = []; s.tufts = []; for (const [k, p] of s.deck.slice(6, 18)) { const st = s.stands[k]; st.sk.parts[p].visible = true; st.ghost.parts[p].visible = false; st.have++; s.done++; } s.opened = 6; s.next(); yield .6; UI.fade(0);
  },
  back(b) { const a = b.w.position.clone(); G.run((function* () { yield* tween(.4, k => { b.w.position.lerpVectors(a, b.home, k); b.w.position.y += Math.sin(k * Math.PI) * .8; }); b.state = 'loose'; A.clack(.8, .6); })()); },
  *finish() {
    const s = this; s.mode = 'end'; UI.keys(); const m = s.miss, g = m === 0 ? 'Passed, with distinction. Reviewer 2 is speechless.' : m < 4 ? 'Passed, with minor revisions.' : m < 9 ? 'Passed, with major revisions.' : 'Passed. The committee would like to forget this.'; UI.cap(`Four complete skeletons. ${g}`, 4.5); A.right(); yield 4.6; G.go('witch');
  },
  update(dt) {
    const s = this, c = s.camera; c.position.set(s.eye.x + In.px * .22, s.eye.y + In.py * .1, s.eye.z); c.lookAt(s.aim);
    if (s.mode === 'work') {
      if (In.keys.KeyH) { In.keys.KeyH = false; s.hint(); }
      if (In.hit.click) { s.last = [(In.px + 1) / 2 * G.w, (1 - In.py) / 2 * G.h]; s.pickup(); } s.scrub(); let over = s.drag ? s.standAt() : null;
      if (s.drag) { const b = s.drag, p = s.ray(over ? .25 : 0); b.w.position.lerp(p, 1 - Math.exp(-dt * 22)); b.w.quaternion.slerp(_q.setFromEuler(_e.set(.15, -Math.PI / 2, 0)), 1 - Math.exp(-dt * 8)); if (!In.down) { s.drag = null; if (over) s.place(over, b); else { b.state = 'fly'; s.back(b); } } }
      s.hintT -= dt; for (const k of KINDS) { const st = s.stands[k], hot = over === st, tip = s.hintT > 0 && s.hintB && s.hintB.kind === k; st.g.scale.setScalar(damp(st.g.scale.x, hot ? 1.045 : 1, 14, dt)); Tags.set(k, st.g.position.clone().add(v3(0, -.05, .95)), `<span style="display:inline-block;transform:translateY(${G.h < 560 ? 30 : 40}px);${tip ? 'color:#ff8a7a' : ''}">${Cap1(k)} <span style="opacity:.75;font-weight:500">${st.have}/6</span><small>${tip ? 'this one' : LATIN[k]}</small></span>`, 1); if (tip) Lab.bits.burst(st.g.position.clone().add(v3(rand(-1, 1), .5, 0)), 1, { color: [0xff8a7a], up: 2, speed: .4, size: .07, g: 0 }); }
      const t = s.tool; t.visible = Demo.on || !document.body.classList.contains('touchy'); const p = s.ray(.05); t.position.lerp(p, .6); t.rotation.set(.5 + (In.down ? .12 : 0), 0, -.35); t.scale.set(In.down ? .6 : 1, 1, 1);
    } else Tags.clear();
    for (const f of [...s.fuzz]) { f.life -= dt; f.v.y -= 7 * dt; f.position.addScaledVector(f.v, dt); f.rotation.x += dt * 6; f.scale.setScalar(Math.max(.01, Math.min(1, f.life * 1.6))); if (f.life <= 0) { kill(f); s.fuzz.splice(s.fuzz.indexOf(f), 1); } }
    for (const k of KINDS) { const q = s.stands[k]; if (q.have === 6) q.sk.parts.skull.rotation.x = .16; } Lab.sky.uniforms.t.value = G.t; Lab.bits.update(dt);
  }
};
