'use strict';
/* act3-witch.js
   "It's nighttime in the laboratory, and a witch comes into the lab and swings the door open and swishes in
   with her many layers of wonderful cloaks and skirts and hats, and she looks at these articulated skeletons
   and says, I'm going to give you the gift of revenge." */

const WAKE = { mouse: 'It swallowed me whole.', gopher: 'I was underground. I thought I was safe.', rabbit: 'I ran. I ran so fast.', raccoon: 'I was only a kit.' };
Acts.witch = {
  start(d) {
    const s = this; Lab.enter(); s.scene = Lab.scene; s.camera = s.camera || new THREE.PerspectiveCamera(44, 1, .1, 80); s.sk = {}; s.stands = {}; s.awake = 0; s.mode = 'film'; s.look = v3(0, 1, -2); s.base = v3(1.5, 2.6, 9.4); s.sciGo = null; s.sciAt = s.talking = false; s.sway = 1; s.narrow = G.w / G.h < 1.05; boneGlow(.1);
    const P = { mouse: [-5.7, 0, 1.2], gopher: [-2.95, 0, 1.3], rabbit: [2.55, 0, 1.3], raccoon: [5.75, 0, .2] };
    if (s.narrow) Object.assign(P, { mouse: [-2.5, 0, 3.1], gopher: [-3.1, 0, .6], rabbit: [2.9, 0, .5], raccoon: [2.1, 0, 2.9] });
    for (const k of KINDS) { const st = Lab.makeStand(k), q = makeSkeleton(k); q.root.scale.setScalar(SPEC[k].lab); q.root.rotation.y = -Math.PI / 2; q.root.position.set(P[k][0] + st.off, .28, P[k][2]); st.g.position.set(...P[k]); s.scene.add(st.g, q.root); q.mix = 0; s.sk[k] = q; s.stands[k] = st; q.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
    s.witch = makeWitch(); s.w = s.witch.g; s.w.visible = false; s.scene.add(s.w); s.wp = v3(-7.4, -3.3, -11); s.ws = 0; s.sci = makeScientist(0); s.sci.g.position.set(-2.5, -3.3, -4.6); s.scene.add(s.sci.g);
    Lab.scope.visible = false; G.run(s.film(d.skip));
  },
  stop() { const s = this; for (const k of KINDS) { kill(s.sk[k].root); kill(s.stands[k].g); } kill(s.w); kill(s.sci.g); Lab.scope.visible = true; },
  shot(p, l, fov = 44) { const c = this.camera; this.base = v3(...p); this.look = v3(...l); const a = G.w / G.h; c.fov = a < 1 ? Math.min(78, fov * 1.45) : fov; c.updateProjectionMatrix(); c.position.copy(this.base); c.lookAt(this.look); },
  *move(p, l, d) { const s = this, a = s.base.clone(), b = v3(...p), e = s.look.clone(), f = v3(...l); yield* tween(d, k => { s.base.lerpVectors(a, b, k); s.look.lerpVectors(e, f, k); }); },
  *say(t, hold) { A.talk('witch', t); UI.cap(t); this.talking = true; yield hold * .65; this.talking = false; yield hold * .35; UI.cap(''); yield .25; },

  *film(skip) {
    const s = this, w = s.witch; UI.cine(true); s.shot([1.5, 2.6, 9.4], [-2.2, .9, -2.5], 46); UI.skip(() => { G.clearScripts(); UI.cap(''); G.run(s.gift(true)); });
    if (skip) { UI.fade(0); } else { yield .3; UI.fade(0); }
    // the scientist goes home
    s.sciGo = v3(-7.4, 0, -6); UI.cap('The scientist goes home.', 2.6); yield () => s.sciAt; A.creak(); yield* tween(.7, k => Lab.door.rotation.y = -1.5 * k); s.sciGo = v3(-7.4, 0, -11); yield .8; A.click(); let n0 = 0; yield* tween(.25, k => Lab.night(n0 = k * .55)); yield .3; yield* tween(.6, k => Lab.door.rotation.y = -1.5 * (1 - k)); A.slam(); s.sci.g.visible = false; yield* tween(1.8, k => Lab.night(lerp(.55, 1, k)));
    for (let i = 0; i < 4; i++) { A.tock(i & 1); yield .55; } UI.cap('Night, in the laboratory.', 2.2); for (let i = 0; i < 3; i++) { A.tock(i & 1); yield .55; }
    // the door
    s.shot([-4.5, .55, -2.3], [-7.45, .05, -7.4], 62); A.play('witch'); yield .9; Lab.hall.visible = true; s.w.visible = true; s.wp.set(-7.4, -3.3, -9.3); w.yaw = 0; A.creak(); yield* tween(.5, k => Lab.door.rotation.y = -.16 * k); yield .4; A.slam(); G.shake = 1; A.swish(1.3);
    yield* tween(.28, k => { Lab.door.rotation.y = lerp(-.16, -2, k); Lab.doorLight.intensity = 44 * k; }, easeOut); Lab.bits.burst(v3(-7.4, -1, -6.4), 46, { color: [0x8a5a2a, 0xb5482f, 0xd9a441, 0x3c5a3c], up: 5, speed: 8, size: .24, life: 2.6, g: 2.6, drag: 1.4, spread: 1.6 }); yield 1.5;
    // swishing in
    s.shot([3.6, -.2, -4.4], [-7.2, .1, -6.9], 46); A.swish(1.2); G.run((function* () { yield .7; A.swish(1); yield .8; A.swish(.9); })()); G.run(s.move([8.6, .1, -4.5], [-1.5, .15, -5.7], 2.6));
    yield* tween(3, k => { const a = k * Math.PI; s.wp.set(lerp(-7.4, -.6, k), -3.3, lerp(-9.3, -5.3, smooth(0, .5, k))); w.yaw = k * TAU * 2 + smooth(.4, 1, k) * 1.3; s.ws = Math.sin(a); }, t => t * t * (3 - 2 * t)); w.yaw = 1.3; w.last = 1.3; G.run((function* () { yield* tween(1.2, k => { Lab.door.rotation.y = lerp(-2, -.5, k); Lab.doorLight.intensity = lerp(44, 14, k); }); })()); yield .5;
    yield .5; s.wp.set(0, -2.9, -3.9); w.yaw = w.last = 0; yield* s.talk();
  },
  *talk() {
    const s = this, w = s.witch; s.shot([-.9, 1.5, 5.6], [.05, 1.15, -2.4], 42); w.look = -.6; yield .5; w.look = .6; yield 1; w.look = 0; yield* s.say('Oh, look at you. All your little bones in the right order.', 3.6);
    s.shot([1.1, 1.5, 3.2], [0, 1.3, -3], 38); yield* s.say('Swallowed. Coughed up. Labelled.', 3); yield* s.gift();
  },
  *gift(cut) { // the line the game is named for
    const s = this, w = s.witch; UI.skip(null); if (cut) { UI.fade(1); yield .4; s.w.visible = true; s.wp.set(0, -2.9, -3.9); w.yaw = w.last = 0; s.ws = 0; s.sci.g.visible = false; Lab.night(1); Lab.hall.visible = true; Lab.door.rotation.y = -.5; Lab.doorLight.intensity = 14; if (A.style !== 'witch') A.play('witch'); UI.cine(true); UI.fade(0); }
    s.shot([0, .8, 6.2], [0, 1.3, -3], 44); G.run(s.move([0, 1, 4.9], [0, 2, -3], 4.5)); G.run((function* () { yield* tween(2.4, k => s.wp.y = lerp(-2.9, -1.15, k)); })()); A.magic(50); yield* tween(1.2, k => { w.reach = k; w.power = k; Lab.fireLight.intensity = 24 * k; }); A.talk('witch', 'I am going to give you the gift of revenge'); s.talking = true; UI.cap('');
    const c = $('#card'); c.className = ''; c.innerHTML = '<small style="font:italic 400 30px var(--head);color:var(--bone)">I am going to give you</small><h2>the gift of revenge.</h2><p></p>'; c.hidden = false; c.style.placeContent = 'end center'; c.style.paddingBottom = '13vh'; yield 1.9; s.talking = false; yield 1.5; c.hidden = true; c.style.placeContent = ''; c.style.paddingBottom = '';
    UI.cine(false); const D = s.narrow ? 14.5 : Math.max(10.9, 7.6 / (Math.tan(22 * Math.PI / 180) * G.w / G.h) + .6); // all four in frame, whatever the window
    yield* s.move([0, s.narrow ? 8.4 : 2.7, D], [.1, s.narrow ? .2 : 1.25, 0], 1.5); s.mode = 'gift'; In.hit = {}; UI.keys([['Click', 'a skeleton to wake it']]); UI.cap('Give it to them. Touch each one.');
    yield () => s.awake === 4; s.mode = 'film'; yield 2.2; UI.cap(''); UI.keys(); yield* s.leave();
  },
  wake(k) {
    const s = this, q = s.sk[k], p = q.root.position.clone().add(v3(0, .7, 0)); q.waking = true; A.magic([62, 65, 69, 74][s.awake]); G.shake = .35; const from = v3(s.awake & 1 ? 1.2 : -1.2, 1.3, -2.2); s.awake++;
    G.run((function* () {
      yield* tween(.45, t => { const e = from.clone().lerp(p, t); e.y += Math.sin(t * Math.PI) * 1.4; Lab.bits.burst(e, 3, { color: [0xff5d5d, 0xffb0a0, SPEC[k].fire], up: .6, speed: .6, size: .14, life: .6, g: -1 }); Lab.fireLight.position.copy(e).add(v3(0, 1, 1)); }, linear);
      Lab.bits.burst(p, 34, { color: [0xff5d5d, SPEC[k].fire, 0xfff0d0], up: 5, speed: 4, size: .13, g: 3 }); A.rattle(16); let j = 0; yield* tween(.9, t => { ignite(q, t); q.mix = t; q.root.rotation.z = Math.sin(j += .9) * .09 * (1 - t); q.root.position.y = .28 + Math.sin(t * Math.PI) * .5; }); q.awake = true; q.talkT = 1.6; A.talk(k, WAKE[k]); UI.cap(WAKE[k], 2.6);
    })());
  },
  *leave() {
    const s = this, w = s.witch; UI.cine(true); w.look = 0; yield* s.say('Then go and thank her properly.', 2.6); A.cackle(); G.run(s.move([-4.2, 2.3, 8.4], [2.6, 1.6, -5], 2.2)); w.power = 1.3; yield 1; A.slam(); A.swish(1.4); G.shake = .9; G.run((function* () { yield* tween(.3, k => { Lab.sash[0].rotation.y = -1.9 * k; Lab.sash[1].rotation.y = 1.9 * k; }, easeOut); })()); Lab.bits.burst(v3(3.5, 2, -6), 30, { color: [0x8a5a2a, 0xd9a441, 0xa8dcc0], up: 3, speed: 7, size: .2, life: 2, g: 2 }); yield .7;
    w.yaw = 0; let i = 0; for (const k of ['rabbit', 'mouse', 'raccoon', 'gopher']) { const q = s.sk[k], a = q.root.position.clone(), b = v3(3.1 + i * .3, .6, -7.2), yaw = q.root.rotation.y; i++; q.run = 1; G.run((function* () { A.rattle(7); yield* tween(.3, t => q.root.rotation.y = lerp(yaw, -Math.PI + .3, t)); yield* tween(1, t => { q.root.position.lerpVectors(a, b, t); q.root.position.y += Math.sin(t * Math.PI) * 2.6; q.root.rotation.x = -.5 + t; }, t => t); A.swish(.7); q.root.visible = false; })()); yield .42; }
    yield 1.3; A.cackle(); w.look = .5; G.run((function* () { yield* tween(1.6, k => w.yaw = k * TAU, ease); })()); yield 1.7; G.fadeTo('bones');
  },
  resize() { const c = this.camera; c.updateProjectionMatrix(); },
  update(dt) {
    const s = this, c = s.camera, w = s.witch; w.update(dt, s.ws); s.w.position.copy(s.wp); w.head.rotation.x = s.talking ? Math.sin(G.t * 11) * .05 - .02 : .06;
    c.position.copy(s.base).add(v3(Math.sin(G.t * .5) * .05, Math.sin(G.t * .7) * .035, 0)); c.lookAt(s.look);
    const q = s.sci, p = q.g.position; if (s.sciGo) { const d = v3(s.sciGo.x - p.x, 0, s.sciGo.z - p.z), L = d.length(); s.sciAt = L < .4; if (L > .1) { d.normalize(); p.addScaledVector(d, Math.min(L, dt * 3.4)); q.g.rotation.y = damp(q.g.rotation.y, Math.atan2(d.x, d.z), 7, dt); q.animate(.75, dt); if (Math.sin(q.ph) * (s.ls || 1) < 0) A.step(); s.ls = Math.sin(q.ph); } else q.animate(0, dt); }
    for (const k of KINDS) { const e = s.sk[k]; if (e.awake) { e.talkT -= dt; animateSkeleton(e, e.run ? 1 : 0, dt, { talk: e.talkT > 0 }); } if (s.mode === 'gift') Tags.set(k, v3(s.stands[k].g.position.x, -.1, s.stands[k].g.position.z + .7), `<span style="display:inline-block;transform:translateY(34px);opacity:${e.waking ? .55 : 1}">${Cap1(k)}<small>${e.waking ? 'awake' : 'dead'}</small></span>`); }
    if (s.mode === 'gift') {
      let pickK = null, bd = s.narrow ? 90 : 130; const m = [(In.px + 1) / 2 * G.w, (1 - In.py) / 2 * G.h]; for (const k of KINDS) { const e = s.sk[k]; if (e.waking) continue; const g = s.stands[k].g.position, a = v3(g.x, .8, g.z).project(c), d = Math.hypot((a.x + 1) / 2 * G.w - m[0], (1 - a.y) / 2 * G.h - m[1]); if (d < bd) { bd = d; pickK = k; } s.stands[k].g.scale.setScalar(1); }
      if (pickK) s.stands[pickK].g.scale.setScalar(1.04); let key = [1, 2, 3, 4].find(i => In.hit['D' + i]); const byKey = key && KINDS[key - 1], any = In.hit.A && !In.hit.click && KINDS.find(k => !s.sk[k].waking); const k = byKey && !s.sk[byKey].waking ? byKey : In.hit.click ? pickK : any; if (k) s.wake(k);
      w.look = clamp(In.px, -1, 1) * .7;
    } else if (Tags.list.size) Tags.clear();
    Lab.fireLight.intensity = damp(Lab.fireLight.intensity, s.w.visible ? 6 + w.power * 20 : 0, 4, dt); if (s.mode !== 'gift' || !s.awake) Lab.fireLight.position.set(s.wp.x, .9, s.wp.z + 2.6); Lab.bits.update(dt);
  }
};
