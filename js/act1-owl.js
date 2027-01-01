'use strict';
/* act1-owl.js
   "It starts with the critter running through tall grass in the moonlight. You hear the blades of
   grass moving and the breathing of this animal... then you hear an owl, and the camera goes up, and
   you see the owl, and you hear the wings flapping... then all of a sudden you're the owl." */

const PELLETS = 20, FULL = 8;

/* scientists: one runs out for every pellet; word gets around the department */
class FieldTeam {
  constructor(scene) { this.scene = scene; this.q = []; this.team = []; this.got = 0; this.hire(); }
  hire() { const i = this.team.length, s = makeScientist(i); s.home = v3(CAMP.x + .5 - i * 1.3, 0, CAMP.z + .6 + i * .6); s.p = s.home.clone(); s.yaw = -1.2; s.t = 0; s.stoop = 0; this.scene.add(s.g); this.team.push(s); }
  update(dt) {
    for (const s of this.team) {
      if (!s.job) { const k = this.q.findIndex(p => p.still && !p.by); if (k >= 0) { s.job = this.q[k]; s.job.by = s; s.g.visible = true; } }
      const goal = s.job ? v3(s.job.m.position.x, 0, s.job.m.position.z) : s.home, d = v3(goal.x - s.p.x, 0, goal.z - s.p.z), L = d.length(), stop = s.job ? 1.3 : .3; let v = 0;
      if (L > stop && !s.t) { v = s.job ? 8.4 : 5; d.normalize(); s.p.addScaledVector(d, v * dt); s.yaw += angDiff(s.yaw, Math.atan2(d.x, d.z)) * Math.min(1, dt * 9); if (Math.sin(s.ph) * (s.lastS || 0) < 0) A.step(); s.lastS = Math.sin(s.ph); }
      else if (s.job) { s.t += dt; if (s.t > .42 && !s.took) { s.took = true; kill(s.job.m); this.got++; A.note(); } if (s.t > .75) { this.q.splice(this.q.indexOf(s.job), 1); s.job = null; s.t = 0; s.took = false; } }
      s.stoop = damp(s.stoop, s.t > 0 ? 1 : 0, 12, dt); s.g.position.set(s.p.x, gy(s.p.x, s.p.z), s.p.z); s.g.rotation.y = s.yaw; s.animate(v ? 1.25 : 0, dt, s.stoop); M.push(s.p.x, s.p.z, 1.4, .8);
      s.g.visible = s.job || L > .4;
    }
  }
}
const pelletGeo = (() => { let g; return () => { if (!g) { const L = [at(ball(0x4a4038, 1, 2), 0, 0, 0, 0, 0, 0, .2, .2, .36)]; for (let i = 0; i < 16; i++) { const a = rand(TAU), z = rand(-.28, .28); L.push(at(ball(pick([0x5b4f44, 0x3a322c, 0x6d6154]), .09, 0), Math.cos(a) * .15, Math.sin(a) * .15, z)); } for (let i = 0; i < 4; i++) { const a = rand(TAU); L.push(bone(BONE, [Math.cos(a) * .1, Math.sin(a) * .1, rand(-.2, .1)], [Math.cos(a) * .3, Math.sin(a) * .26, rand(-.2, .3)], .018)); } g = merge(L); } return g.clone(); }; })();

Acts.owl = {
  start(d) {
    const s = this; M.enter({ size: 92, h: 1 }); s.scene = M.scene; s.camera = s.camera || new THREE.PerspectiveCamera(60, 1, .08, 800); s.camera.fov = 60; s.camera.up.set(0, 1, 0);
    s.owl = makeOwl(); s.scene.add(s.owl.g); s.owl.g.visible = false; s.prey = []; s.meal = null; s.fx = v3(0, 0, 10); s.look = v3(); s.eyes = false; s.pellets = []; s.ended = false;
    s.cast = d.cast || 0; s.weight = 0; s.time = 0; G.save.clean = d.clean || 0; G.save.eaten = d.eaten || 0; G.save.pellets = s.cast;
    s.o = { x: -6, y: 9, z: 26, yaw: Math.PI, sp: 11, vy: 0, bank: 0, pitch: 0, dive: false, grab: 0 };
    s.team = new FieldTeam(s.scene); s.team.got = s.cast; A.field(1); s.mode = 'wait'; M.U.uS.value = d.skip ? 92 : 46; M.U.uW.value = d.skip ? .088 : .05;
    G.run(d.skip ? s.toHunt(true) : s.prologue());
  },
  stop() { const s = this; kill(s.owl.g); s.prey.forEach(c => kill(c.g)); s.pellets.forEach(p => kill(p.m)); s.team.team.forEach(t => kill(t.g)); if (s.meal) kill(s.meal.g); if (s.runner) { kill(s.runner.g); s.runner = null; } M.mark(0, 0, 1, 0); },

  *prologue() {
    const s = this, c = s.camera; s.mode = 'film'; UI.cine(true); UI.fade(1);
    const m = s.runner = makeCritter('mouse'), p = v3(30, 0, 53), dir = v3(-.45, 0, -.89).normalize(); m.g.scale.multiplyScalar(1.5); s.scene.add(m.g); let v = 0, breathT = 0, fast = 1, side = .5, h = .62, back = 2.5;
    UI.skip(() => { G.clearScripts(); G.run(s.toHunt()); });
    const look = v3(), eye = v3(); let panic = 1;
    const frame = (dt) => { // camera down in the blades with it
      p.addScaledVector(dir, v * dt); const sway = Math.sin(G.t * 2.3) * .5 * Math.min(1, v); const x = p.x + dir.z * sway, z = p.z - dir.x * sway; m.g.position.set(x, gy(x, z), z); m.g.rotation.y = Math.atan2(dir.x, dir.z) + Math.cos(G.t * 2.3) * .25 * Math.min(1, v); m.animate(Math.min(1, v / 5), dt);
      M.push(x, z, 1, .9); M.push(x - dir.x * 1.2, z - dir.z * 1.2, .9, .8); M.push(x - dir.x * 2.3, z - dir.z * 2.3, .9, .75); M.push(x + dir.x * .9, z + dir.z * .9, .7, .6);
      breathT -= dt; if (breathT < 0) { s.in = !s.in; A.breath(.75 * panic, s.in); breathT = .2 / fast; }
      s.fx.set(x, 0, z);
    };
    const chase = () => { eye.set(p.x - dir.x * back - dir.z * side, gy(p.x, p.z) + h + Math.abs(Math.sin(G.t * 9)) * .04 * v / 6, p.z - dir.z * back + dir.x * side); look.set(p.x + dir.x * 1.6, gy(p.x, p.z) + .42, p.z + dir.z * 1.6); c.position.copy(eye); c.lookAt(look); M.push(eye.x, eye.z, .8, .9); };
    s.film = dt => { frame(dt); chase(); }; v = 6.2; A.grass(.8); yield .1; UI.fade(0); A.play('night');
    yield 1; UI.cap('A critter runs through tall grass in the moonlight.', 4);
    let a = 0; s.film = dt => { a += dt; side = lerp(.5, -1.5, smooth(0, 4.6, a)); back = lerp(2.5, 1.9, smooth(0, 5, a)); v = 6.2 + Math.sin(a * 3) * .9; frame(dt); chase(); };
    yield 4.8; s.film = dt => { v = damp(v, 0, 5, dt); frame(dt); chase(); }; A.grass(.15); yield .8; A.grass(0); fast = .75; yield 1.3;
    A.hoot(.8, -.4); fast = 1.7; panic = 1.5; yield 2.1;
    // the camera goes up, and there is the owl
    const o = s.owl; o.g.visible = true; const q0 = c.quaternion.clone(), q1 = q0.clone(), tmp = new THREE.PerspectiveCamera(), eye0 = c.position.clone(); let w = 0; const sky = t => v3(eye0.x, eye0.y, eye0.z).addScaledVector(MOON, 30).add(v3(lerp(-11, 5, t), lerp(-3.6, 1.2, t), 0));
    const fly = (pos, yaw, dt, scale = 1) => { o.g.position.copy(pos); o.g.rotation.y = yaw; o.g.scale.setScalar(scale); o.pose(dt, { rate: 8, flap: 1, onFlap: () => A.flap(.9, clamp((pos.x - c.position.x) / 12, -.8, .8)) }); };
    tmp.position.copy(eye0); s.film = dt => { v = 0; frame(dt); w += dt; const op = sky(w / 4.6); fly(op, Math.PI * .42, dt, 1.5); tmp.lookAt(v3().copy(eye0).addScaledVector(MOON, 30).lerp(op, .35)); q1.copy(tmp.quaternion); c.quaternion.slerpQuaternions(q0, q1, ease(clamp(w / 1.9))); c.position.copy(eye0); M.push(eye0.x, eye0.z, 1.3, 1); };
    yield 3.1; A.hoot(1, .1); yield 1.3;
    // ...then all of a sudden you're in the owl
    const from = sky(w / 4.6), cp = c.position.clone(), cq = c.quaternion.clone(); let z = 0; A.swish(1.1); A.air(.9);
    s.film = dt => { frame(dt); z += dt; const k = clamp(z / 1.25), op = from.clone().add(v3(z * 2.5, z * .4, 0)); fly(op, lerp(Math.PI * .42, 0, smooth(0, .8, k)), dt, 1.5); c.position.lerpVectors(cp, op, k * k * k); tmp.position.copy(c.position); tmp.lookAt(op); c.quaternion.slerpQuaternions(cq, tmp.quaternion, smooth(0, .3, k)); c.fov = lerp(60, 84, k * k); c.updateProjectionMatrix(); };
    yield 1.1; UI.fade(1, true); yield .25; G.run(s.toHunt());
  },

  *toHunt(instant) {
    const s = this; UI.skip(null); UI.cap(''); s.film = null; if (s.runner) { kill(s.runner.g); s.runner = null; } A.grass(0); UI.fade(1, !instant);
    const o = s.owl; o.g.visible = true; o.g.scale.setScalar(1); s.camera.fov = 62; s.camera.updateProjectionMatrix(); s.mode = 'hunt'; s.cut = true; M.U.uS.value = 92; M.U.uW.value = .088; UI.cine(false); if (A.style !== 'night') A.play('night');
    while (s.prey.length < 13) s.spawn(true); s.hud(); s.help();
    yield .2; UI.fade(0); UI.toast('You are the owl.', false, 2.4); yield 2.8; UI.cap('Listen for them in the grass. Fly over, then dive.', 5);
  },
  help() { UI.keys([['A|D', 'or mouse to steer'], ['Space|Click', 'hold to dive'], ['S', 'slow down'], ['V', 'owl eyes']]); In.pads({ A: 'Dive', C: 'Slow' }); },
  hud() {
    const s = this, need = s.weight < 2;
    UI.hud(`<div><h3>Pellets collected</h3><div class="n">${s.cast}<small> of ${PELLETS}</small></div></div><div><h3>In your stomach</h3><div class="pips">${Array.from({ length: FULL }, (_, i) => `<i class="${i < s.weight ? s.weight >= FULL ? 'hot' : 'on' : ''}"></i>`).join('')}</div><p class="sub">${need ? 'Eat something' : s.weight >= FULL ? 'Full. Go to your dead tree' : 'Ready to cough up at your dead tree'}</p></div>`);
  },

  /* ---------- critters ---------- */
  spawn(any) {
    const s = this, count = k => s.prey.filter(c => c.kind === k).length, want = { mouse: 5, rabbit: 3, gopher: 3, raccoon: 2 }, kind = KINDS.find(k => count(k) < want[k]) || 'mouse', c = makeCritter(kind); let x, z, n = 0;
    do { const a = any ? rand(TAU) : Math.atan2(Math.sin(s.o.yaw), Math.cos(s.o.yaw)) + rand(-1.3, 1.3), r = any ? rand(12, 46) : rand(24, 44); x = (any ? 0 : s.o.x) + Math.sin(a) * r; z = (any ? 4 : s.o.z) + Math.cos(a) * r; } while ((Math.hypot(x, z) > 54 || Math.hypot(x, z) < 11 || Math.hypot(x - CAMP.x, z - CAMP.z) < 9) && ++n < 30);
    if (n >= 30) { const a = rand(TAU); x = Math.sin(a) * 30; z = Math.cos(a) * 30; }
    Object.assign(c, { x, z, yaw: rand(TAU), v: 0, goal: 0, t: rand(2), ring: rand(1), state: 'eat', fear: 0 }); s.scene.add(c.g); s.prey.push(c); return c;
  },
  critters(dt) {
    const s = this, o = s.o, low = o.y - gy(o.x, o.z); let near = 9, nc = null;
    for (const c of s.prey) {
      const dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz); c.t -= dt;
      if (c.state === 'eat') {
        if (c.t <= 0) { c.goal = c.goal ? 0 : rand(1.3, 2.6) * (c.kind === 'rabbit' ? 1.4 : 1); c.t = c.goal ? rand(.8, 2.2) : rand(.6, 2); c.yaw += rand(-1.5, 1.5); if (Math.hypot(c.x, c.z) > 50) c.yaw = Math.atan2(-c.x, -c.z); }
        if (low < 5.5 && d < 9) { c.fear += dt * (o.dive ? 1.5 : 1.1); if (c.fear > { mouse: .5, gopher: .75, rabbit: .42, raccoon: .9 }[c.kind]) { c.state = 'flee'; c.t = rand(1.6, 2.8); A.squeak(c.kind, s.pan(c)); M.ring(c.x, c.z, .9, 9, 5); } } else c.fear = Math.max(0, c.fear - dt * .5);
      } else if (c.state === 'flee') {
        const away = Math.atan2(dx, dz) + Math.sin(G.t * (c.kind === 'rabbit' ? 7 : 4) + c.ph) * .85; c.yaw += angDiff(c.yaw, away) * Math.min(1, dt * 6); c.goal = { mouse: 5.4, gopher: 3.6, rabbit: 7.6, raccoon: 3.8 }[c.kind];
        if (c.kind === 'gopher' && c.t < .7) { c.state = 'dig'; c.t = .8; M.bits.burst(v3(c.x, gy(c.x, c.z), c.z), 14, { color: [0x5b4630, 0x8a6c48], up: 4, speed: 2 }); }
        else if (c.t <= 0) { c.state = 'eat'; c.fear = 0; c.t = 1; c.goal = 0; }
      } else if (c.state === 'dig') { c.goal = 0; c.sink = (c.sink || 0) + dt * 1.6; if (c.t <= 0) { c.gone = true; } }
      c.v = damp(c.v, c.goal, 7, dt); c.x += Math.sin(c.yaw) * c.v * dt; c.z += Math.cos(c.yaw) * c.v * dt; const R = Math.hypot(c.x, c.z); if (R > 58) { c.x *= 58 / R; c.z *= 58 / R; }
      c.g.position.set(c.x, gy(c.x, c.z) - (c.sink || 0), c.z); c.g.rotation.y = c.yaw; c.animate(Math.min(1, c.v / 4), dt); c.d = d;
      c.ring -= dt * (.4 + c.v * .32); if (c.ring < 0 && c.v > .4) { c.ring = .9; M.ring(c.x, c.z, clamp(1.05 - d / 70, .28, .9), 4, c.kind === 'raccoon' ? 4.6 : 3.2); if (d < 34) A.rustle(clamp(1.1 - d / 34) * (.5 + c.v * .1), s.pan(c)); }
    }
    [...s.prey].sort((a, b) => a.d - b.d).slice(0, 9).forEach(c => M.push(c.x, c.z, .55 + c.S.world * .75, .95));
    for (const c of s.prey.filter(c => c.gone)) { kill(c.g); s.prey.splice(s.prey.indexOf(c), 1); } while (s.prey.length < 13) s.spawn();
    return nc;
  },
  pan(c) { return clamp(Math.sin(angDiff(Math.atan2(c.x - this.o.x, c.z - this.o.z), this.o.yaw)) * .9, -1, 1); },

  /* ---------- flight ---------- */
  hunt(dt) {
    const s = this, o = s.o; s.time += dt; let st = In.x; if (!st && In.mouse && !document.body.classList.contains('touchy')) { const a = Math.abs(In.px); st = Math.sign(In.px) * smooth(.05, .8, a); }
    const heavy = s.weight / FULL, ground = gy(o.x, o.z), was = o.dive, slow = In.held.C || In.y < -.3; o.dive = !!In.held.A; if (o.dive && !was) A.swish(.6);
    const R = Math.hypot(o.x, o.z); if (R > 54) st = clamp(-angDiff(o.yaw, Math.atan2(-o.x, -o.z)) * 1.6, -1, 1) * smooth(54, 62, R) + st * (1 - smooth(54, 62, R));
    o.bank = damp(o.bank, st, 5, dt); o.yaw -= o.bank * lerp(2, 1.3, heavy) * dt;
    o.sp = damp(o.sp, o.dive ? 15 : slow ? 6.2 : lerp(11, 9, heavy), 3, dt);
    const cruise = ground + lerp(8.6, 6.8, heavy); o.vy = damp(o.vy, o.dive ? -12.5 : clamp((cruise - o.y) * 1.9, -5, lerp(8, 5, heavy)), o.dive ? 6 : 3.2, dt);
    o.y = Math.max(ground + .5, o.y + o.vy * dt); const h = o.y - ground; o.x += Math.sin(o.yaw) * o.sp * dt; o.z += Math.cos(o.yaw) * o.sp * dt;
    // where a dive would land, and a little help getting there
    const T = Math.max(0, h - .6) / 12 + .12, mx = o.x + Math.sin(o.yaw) * o.sp * T * 1.08, mz = o.z + Math.cos(o.yaw) * o.sp * T * 1.08; let best = null, bd = 3.4;
    for (const c of s.prey) { if (c.state === 'dig') continue; const d = Math.hypot(c.x - mx, c.z - mz); if (d < bd) { bd = d; best = c; } }
    if (o.dive && best) { const k = Math.min(1, dt * 3.4); o.x += (best.x - mx) * k; o.z += (best.z - mz) * k; }
    M.mark(mx, mz, 1.7, h > .9 ? .6 : .1, best && bd < 2.3 ? 0xff5d5d : 0xf4ead0);
    if (h < 1.9 && o.dive && !s.meal) { let hit = null, hd = 2; for (const c of s.prey) { const d = Math.hypot(c.x - o.x, c.z - o.z); if (d < hd && c.state !== 'dig') { hd = d; hit = c; } } if (hit) s.eat(hit); }
    if (h < .75 && o.dive) { A.grass(.8); if (Math.random() < .3) M.bits.burst(v3(o.x, ground + .5, o.z), 2, { color: [0x5fa286, 0xa8dcc0], up: 2.5 }); } else A.grass(0);
    A.air(clamp((o.sp - 7) / 9) * (o.dive ? 1 : .35)); M.push(o.x, o.z, 2.2, clamp(1.6 - h * .55)); M.shade(o.x + 1, o.z + h * .55, 1.5 + h * .1, clamp(.75 - h * .05, .25, .7));
    // bring it up: your tree
    const td = Math.hypot(o.x - PERCH.x, o.z - PERCH.z); if (s.weight >= 2 && td < (s.weight >= FULL ? 12 : 7.5) && !o.dive && h > 3.5) { G.run(s.perch()); return; }
    if (In.hit.V) { s.eyes = !s.eyes; UI.toast(s.eyes ? 'Owl eyes' : 'From behind', false, .9); }
    s.fly(dt, h, slow); s.follow(dt, h); s.ears();
  },
  fly(dt, h, slow) {
    const s = this, o = s.o, w = s.owl; w.g.position.set(o.x, o.y, o.z); w.g.rotation.set(0, o.yaw, 0); w.g.rotateZ(o.bank * .62); o.pitch = damp(o.pitch, clamp(-o.vy * .06, -.45, .75), 6, dt); o.grab = Math.max(0, o.grab - dt);
    const beat = o.dive ? 0 : clamp(.25 + o.vy * .14 + s.weight * .05 + (slow ? .35 : 0) + (Math.sin(G.t * .7) > .2 ? .35 : 0), .12, 1); w.yaw = damp(w.yaw, -o.bank * .4, 5, dt);
    w.pose(dt, { rate: 6.5 + beat * 4, flap: beat, tuck: o.dive ? .9 : 0, pitch: o.pitch, grab: o.dive || s.meal, onFlap: () => A.flap(.35 + beat * .4) });
    w.head.visible = !s.eyes || s.mode !== 'hunt'; w.body.children[0].visible = w.head.visible;
  },
  follow(dt, h) {
    const s = this, o = s.o, c = s.camera, f = v3(Math.sin(o.yaw), 0, Math.cos(o.yaw)); let p, l;
    if (s.eyes) { p = v3(o.x, o.y + .5, o.z).addScaledVector(f, .35); l = v3(o.x, o.y - 1.5 + o.vy * .25, o.z).addScaledVector(f, 7); }
    else { p = v3(o.x, o.y + lerp(1.9, 3.7, clamp(h / 8)), o.z).addScaledVector(f, -6); l = v3(o.x, o.y - clamp(h * .5, .2, 4), o.z).addScaledVector(f, 7); }
    const g = gy(p.x, p.z) + 1.3; if (p.y < g) p.y = g; const k = 1 - Math.exp(-dt * (s.eyes ? 20 : 7)); if (s.cut) { s.cut = false; c.position.copy(p); s.look.copy(l); } c.position.lerp(p, k); s.look.lerp(l, 1 - Math.exp(-dt * (s.eyes ? 20 : 10))); c.up.set(0, 1, 0); c.lookAt(s.look); c.rotateZ(-o.bank * .09); const fov = lerp(60, 74, clamp((o.sp - 9) / 7)); if (Math.abs(c.fov - fov) > .05) { c.fov = damp(c.fov, fov, 4, dt); c.updateProjectionMatrix(); }
    s.fx.set(o.x + f.x * 24, 0, o.z + f.z * 24);
  },
  ears() { // what you can hear but not see: ticks at the edge of view
    const s = this, box = $('#ears'); while (box.children.length < 4) box.append(document.createElement('i')); const L = s.prey.filter(c => c.v > .5 && c.d < 32 && Math.abs(angDiff(s.o.yaw, Math.atan2(c.x - s.o.x, c.z - s.o.z))) > .75).sort((a, b) => a.d - b.d);
    [...box.children].forEach((e, i) => { const c = L[i]; if (!c) { e.style.opacity = 0; return; } const a = -angDiff(s.o.yaw, Math.atan2(c.x - s.o.x, c.z - s.o.z)); e.style.opacity = clamp(.95 - c.d / 36) * (.55 + .45 * Math.sin(G.t * 9 + i)); e.style.left = 50 + Math.sin(a) * 41 + '%'; e.style.top = 52 - Math.cos(a) * 38 + '%'; e.style.transform = `rotate(${a}rad)`; });
  },
  eat(c) {
    const s = this; s.prey.splice(s.prey.indexOf(c), 1); s.meal = c; c.eatT = 0; s.weight = Math.min(FULL, s.weight + c.S.weight); G.save.eaten++; s.o.grab = .5; G.shake = .5; A.thud(.5); A.squeak(c.kind); A.crunch();
    M.bits.burst(v3(c.x, gy(c.x, c.z) + .5, c.z), 16, { color: [0xcfae86, 0x8d6c4f, 0xf4ead0], up: 4, speed: 3, g: 4, size: .12 }); UI.toast(c.kind[0].toUpperCase() + c.kind.slice(1)); s.hud();
    if (s.weight >= 2 && !s.toldTree) { s.toldTree = true; UI.cap('Bones sit heavy. Take them to your dead tree and bring them up.', 5.5); }
    else if (s.weight >= FULL) UI.cap('You are full, and flying low. Go to your dead tree.', 4);
  },

  /* ---------- "it's quite an arduous task, to emit all that hair and bone" ---------- */
  *perch() {
    const s = this, o = s.o, w = s.owl, c = s.camera; s.mode = 'perch'; M.mark(0, 0, 1, 0); M.shade(0, 0, 1, 0); $('#ears').textContent = ''; A.air(0); A.grass(0); UI.cap(''); w.head.visible = w.body.children[0].visible = true;
    const a = v3(o.x, o.y, o.z), y0 = o.yaw, y1 = -.2, b = PERCH.clone(), cp = c.position.clone(), cl = s.look.clone(), eye = b.clone().add(v3(-1.5, .35, 5.3)), aim = b.clone().add(v3(.45, -.25, 0)); A.flap(1); let up = 0;
    s.film = dt => w.pose(dt, { up, fold: up, flap: 1 - up, rate: 11, onFlap: () => A.flap(.8) });
    yield* tween(1.05, k => { w.g.position.lerpVectors(a, b, k); w.g.position.y += Math.sin(k * Math.PI) * .9; w.g.rotation.set(0, y0 + angDiff(y0, y1) * k, o.bank * .6 * (1 - k)); up = smooth(.6, 1, k); c.position.lerpVectors(cp, eye, k); s.look.lerpVectors(cl, aim, k); c.lookAt(s.look); });
    UI.keys([['Space', 'press when the rings meet']]); In.pads({ A: 'Heave' }, false); let n = 0, strain = 0, busy = false; s.hud(); if (!s.toldHeave) { s.toldHeave = true; UI.cap('This is the hard part. Press when the rings meet.', 5); }
    s.film = dt => { strain = Math.max(0, strain - dt * 1.8); w.nod = Math.sin(G.t * 26) * .05 * strain + strain * .55 + Math.sin(G.t * 2.1) * .03; w.body.scale.set(1 + strain * .1, 1 + strain * .12, 1 - strain * .05); w.yaw = damp(w.yaw, Math.sin(G.t * .6) * .25 * (1 - strain), 6, dt); w.pose(dt, { up: 1, fold: 1 - strain * .22, flap: 0, lid: strain > .3 ? 1 : undefined }); };
    Heave.start({
      label: 'Heave', period: 1.5, onHit: q => {
        strain = 1; A.hork(q); if (!q) { UI.toast(pick(['Hrrk', 'Not yet', 'It went back down']), true, .8); return; }
        if (q === 2) G.save.clean++; n++; s.weight = Math.max(0, s.weight - 2); s.cast++; G.save.pellets = s.cast; Heave.period = Math.max(.92, 1.5 - n * .14); UI.toast(q === 2 ? 'Clean. Every bone intact' : pick(['Hwwwk', 'Bleeaugh', 'Hup']), false, .9); G.shake = .4;
        const p = { m: mesh(pelletGeo(), mat({ rim: .5 })), v: v3(rand(-.4, .6), 1.5, rand(1, 2.2)), still: false }; p.m.position.copy(b).add(v3(-.1, .4, .5)); s.scene.add(p.m); s.pellets.push(p); M.bits.burst(p.m.position, 5, { color: [0x8d7c68, 0xf4ead0], up: 1, speed: 1, size: .07 });
        s.hud(); if (s.cast >= PELLETS || s.weight < 2) Heave.stop();
        if (s.cast === 7 || s.cast === 14) s.team.hire();
      }
    });
    yield () => !Heave.on; if (n && !s.toldSci) { s.toldSci = true; UI.cap('Every time, a scientist comes out and takes it away.', 4.5); } In.pads(null);
    yield 1.25; w.body.scale.setScalar(1); w.nod = 0;
    if (s.cast >= PELLETS) { yield* s.finish(); return; }
    // off again
    s.hud(); Object.assign(o, { x: b.x, y: b.y, z: b.z, yaw: .62, sp: 7, vy: 1, bank: 0, pitch: 0, dive: false }); s.film = null; s.mode = 'hunt'; s.help(); if (s.cast >= 7 && s.cast < 10) UI.cap('Word is getting around the department.', 4); A.flap(1);
  },
  *skipAhead() { // demo mode: pass over the middle of the night
    const s = this; UI.cap('Many mice later.', 3.2); UI.fade(1); yield .9; s.cast = s.team.got = PELLETS - 3; G.save.pellets = s.cast; while (s.team.team.length < 3) s.team.hire(); s.hud(); yield .5; UI.fade(0);
  },
  *finish() { // once they have had twenty...
    const s = this, c = s.camera; s.ended = true; UI.keys(); UI.cine(true); yield () => s.team.got >= PELLETS; UI.cap('Twenty. That is enough for a dissertation.', 4);
    const p0 = c.position.clone(), l0 = s.look.clone(), p1 = v3(9.5, 3.4, 11), l1 = v3(13, 2.6, -3); yield* tween(2.6, k => { c.position.lerpVectors(p0, p1, k); s.look.lerpVectors(l0, l1, k); c.lookAt(s.look); }); yield 1.4; A.hoot(.8, -.5); yield 1.6; G.fadeTo('scientist');
  },

  update(dt) {
    const s = this; if (s.mode === 'hunt') s.hunt(dt); else if (s.film) s.film(dt); if (s.mode !== 'film' && s.mode !== 'wait') s.critters(dt); s.team.update(dt);
    if (s.meal) { const c = s.meal, w = s.owl; c.eatT += dt; const k = clamp(c.eatT / .55), p = v3(0, lerp(-.5, .1, k), lerp(.1, 1.1, k)); w.body.localToWorld(p); c.g.position.copy(p); c.g.rotation.x += dt * 9; c.g.scale.setScalar(c.S.world * 1.08 * (1 - k * k * .96)); if (k >= 1) { kill(c.g); s.meal = null; } }
    for (const p of s.pellets) { if (p.still) continue; p.v.y -= 15 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += dt * 5; p.m.rotation.z += dt * 3; const g = gy(p.m.position.x, p.m.position.z) + .2; if (p.m.position.y < g) { p.m.position.y = g; if (p.v.y < -3) { p.v.y *= -.25; p.v.x *= .4; p.v.z *= .4; A.thud(.45); M.ring(p.m.position.x, p.m.position.z, .7, 6, 4); } else { p.still = true; s.team.q.push(p); } } }
    M.update(dt, s.fx.x, s.fx.z, s.camera);
  }
};
