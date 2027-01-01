'use strict';
/* act4-bones.js
   "So that they can go and kill the owl that ate them. And so these guys work together, different species,
   no skin, just bones, and they have to work and figure out a way to kill an apex predator."
   Chapter one's rules, turned around: now you are the thing that rustles. */

const TRAP = v3(3.7, 0, 5.4), STUMP = v3(8.2, 0, 3.4), TIP = v3(4.1, 8.8, 5.4), HAUL = v3(8.3, 0, 14.2);
const DIGS = [v3(-3.1, 0, 1.9), v3(-.5, 0, 3.7), v3(2.5, 0, 2.3)], CRATE = v3(CAMP.x - 2, 0, CAMP.z + 4.6), CASE = v3(CAMP.x + 3.4, 0, CAMP.z + 5.2);
const hex = n => '#' + n.toString(16).padStart(6, '0'), BIG = 1.4;

Acts.bones = {
  start(d) {
    const s = this; M.enter({ size: 66, h: .84, w: .07, moon: [.3, .22, -.93] }); boneGlow(.2); document.body.classList.add('high'); s.scene = M.scene; s.camera = s.camera || new THREE.PerspectiveCamera(50, 1, .1, 800); s.camera.fov = 50; s.camera.up.set(0, 1, 0); if (!portraits.mouse) makePortraits();
    s.owl = makeOwl(); s.owl.g.scale.setScalar(1.25); s.scene.add(s.owl.g); s.op = v3(0, 12, -6); s.oa = 0; s.ost = 'circle'; s.ot = 0; s.sus = 0; s.grace = 7; s.hits = s.fails = 0; s.aim = v3(); s.oyaw = 0;
    s.crew = KINDS.map((k, i) => { const q = makeSkeleton(k); q.root.scale.setScalar(SPEC[k].world * BIG); ignite(q, 1); s.scene.add(q.root); return Object.assign(q, { i, x: -3 + (i - 1.5) * 1.3, z: 33 + (i & 1) * 1.2, yaw: Math.PI, v: 0, dodge: 0, cool: 0, air: 0, sunk: 0, down: false, carry: null }); });
    s.li = 3; s.trail = []; s.plan = { twine: 0, net: 0, dig: 0, line: 0 }; s.dug = [0, 0, 0]; s.stage = 'build'; s.hold = 0; s.mode = 'film'; s.look = v3(); s.cam = v3(); s.cut = true; s.clock = 0; s.props(); if (d.plan) { s.stage = 'bait'; s.plan = { twine: 2, net: 2, dig: 3, line: 1 }; s.dug = [1, 1, 1]; s.net.visible = s.rope.visible = true; s.crew.forEach((c, i) => { c.x = 7 + i; c.z = 9 + i; }); s.li = 2; }
    A.field(.7); A.heat = 0; G.run(s.intro(d));
  },
  stop() { const s = this; kill(s.owl.g); s.crew.forEach(c => kill(c.root)); for (const k of ['box', 'net', 'rope', 'holes', 'coil', 'bundle']) kill(s[k]); if (s.visitor) { kill(s.visitor.g); s.visitor = null; } M.mark(0, 0, 1, 0); M.shade(0, 0, 1, 0); },
  props() {
    const s = this, m = mat({ rim: .5 }), b = s.box = group(), L = [], put = (g, p, y = 0) => { g.translate(p.x, gy(p.x, p.z) + y, p.z); L.push(g); };
    put(at(box(0x7a5230, 2, 1.25, 1.3), 0, .62, 0), CRATE); for (const x of [-.8, 0, .8]) put(at(box(0x4f341d, .14, 1.3, 1.36), x, .62, 0), CRATE); put(at(box(0xe7b04a, .3, .3, .1), 0, .95, .68), CRATE);
    put(at(box(0x3d5a52, 1.5, 1, 1), 0, .5, 0), CASE); put(at(box(0x243a35, 1.56, .12, 1.06), 0, 1, 0), CASE); put(at(ball(0x050807, 1, 1), 0, .22, .49, 0, 0, 0, .2, .22, .06), CASE); put(at(cyl(0xe9dcb8, .02, .02, .5), .5, 1.2, 0), CASE);
    put(at(cyl(0x6b5646, .85, 1.05, 1.3, 11), 0, .55, 0), STUMP); put(at(cyl(0xc9a878, .8, .8, .05, 11), 0, 1.22, 0), STUMP); b.add(mesh(merge(L), m)); s.scene.add(b);
    s.holes = group(); s.scene.add(s.holes); DIGS.forEach(p => { const g = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; g.push(at(ball(pick([0x5b4630, 0x6e563a, 0x453523]), rand(.16, .34), 0), Math.cos(a) * rand(.65, .9), .06, Math.sin(a) * rand(.65, .9))); } g.push(at(cyl(0x0c0a08, .6, .6, .04, 12), 0, .05, 0)); const h = mesh(merge(g), m); h.position.set(p.x, gy(p.x, p.z), p.z); h.scale.setScalar(.001); s.holes.add(h); });
    // net: flat in the trap, later thrown over the owl
    const N = 9, v = []; for (let i = 0; i <= N; i++) { for (let j = 0; j < N; j++) { v.push([i, j], [i, j + 1], [j, i], [j + 1, i]); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v.length * 3), 3)); s.netV = v.map(([i, j]) => [(i / N - .5) * 2, (j / N - .5) * 2]); s.net = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xf0dfae })); s.net.frustumCulled = false; s.net.visible = false; s.scene.add(s.net); s.drape(0, 0);
    s.rope = mesh(new THREE.BufferGeometry(), m); s.rope.frustumCulled = false; s.rope.visible = false; s.scene.add(s.rope); s.string(TIP, v3(TIP.x + .6, .1, TIP.z + 2), 0);
    s.coil = mesh(merge([0, 1, 2].map(i => at(ringGeo(0xf0dfae, .2, .05, TAU, 12), 0, i * .07, 0, Math.PI / 2))), m); s.bundle = mesh(merge([at(ball(0xe3cf98, 1, 1), 0, 0, 0, 0, 0, 0, .34, .24, .46), ...[-.25, 0, .25].map(z => at(ringGeo(0x8c6a3a, .3, .035, TAU, 10), 0, 0, z, 0, 0, 0, 1.1, .85, 1))]), m);
  },
  drape(k, wob) { const p = this.net.geometry.attributes.position, y0 = gy(TRAP.x, TRAP.z) + .08; this.netV.forEach(([x, z], i) => { const r = Math.hypot(x, z), h = k * Math.max(0, 1.5 - r * 1.25) * (1 + wob * .16 * Math.sin(G.t * 27 + x * 5)); p.setXYZ(i, TRAP.x + x * lerp(2, 1.75, k), y0 + h, TRAP.z + z * lerp(2, 1.75, k)); }); p.needsUpdate = true; },
  string(a, b, sag) { const q = v3().addVectors(a, b).multiplyScalar(.5); q.y -= sag; const g = tube(0xf0dfae, [a, v3().lerpVectors(a, q, .5).setY(lerp(a.y, q.y, .5) - sag * .25), q, v3().lerpVectors(q, b, .5).setY(lerp(q.y, b.y, .5) - sag * .25), b], .045, .045, 18, 5); this.rope.geometry.dispose(); this.rope.geometry = g; },

  get lead() { return this.crew[this.li]; },
  *intro(d) {
    const s = this; if (!d.skip) yield* UI.card('Part four', 'The bones', 'Different species. No skin, just bones. Somewhere above the long grass, the owl that ate them is listening.', 4.6);
    s.place(0); A.play('bones'); UI.fade(0); s.mode = 'play'; s.hud(); s.help(); if (d.plan) { s.bait(); return; } yield .8; UI.cap('Stay in the long grass. When you move, she hears you. When you stop, she loses you.', 6); yield 6.5; UI.cap('Her dead tree is straight ahead.', 3.5);
  },
  help() { UI.keys([['W|A|S|D', 'move'], ['Shift', 'creep'], ['Space', 'dodge'], ['E', 'hold to work'], ['1–4|Q', 'change animal']]); In.pads({ A: 'Dodge', B: 'Work', C: 'Creep' }); },
  hud() {
    const s = this, p = s.plan, Lk = s.lead.kind, li = (who, ok, t) => `<li style="--c:${hex(SPEC[who].fire)}" class="${ok ? 'ok' : ''} ${who === Lk && !ok ? 'me' : ''}">${t}</li>`;
    const list = s.stage === 'build' ? li('mouse', p.twine === 2, p.twine === 1 ? 'Mouse: bring the twine to the tree' : 'Mouse: steal twine from the field case') + li('raccoon', p.net === 2, p.net === 1 ? 'Raccoon: drag the net to the tree' : 'Raccoon: open the crate, take the net') + li('gopher', p.dig === 3, `Gopher: dig out the roots (${p.dig} of 3)`) + li('rabbit', p.line, 'Rabbit: leap up and tie the line' + (p.twine < 2 ? ' (needs twine)' : '')) : s.stage === 'bait' ? li('rabbit', false, 'Rabbit: stand on the net and make a racket') + li('rabbit', false, 'Leap clear before she lands') : '';
    UI.hud(`<div><h3>The plan</h3><ul class="plan">${list}</ul></div><div><h3 id="eyet">She is circling</h3><svg id="eye" viewBox="0 0 76 44"><path id="eo" fill="#f4ead0"/><circle id="ei" cx="38" cy="22" r="12" fill="#ffd257"/><circle id="ep" cx="38" cy="22" r="6" fill="#0b0807"/><path id="el" fill="none" stroke="#f4ead0" stroke-width="3"/></svg></div><div id="crew">${s.crew.map((c, i) => `<button data-i="${i}" aria-label="Play as the ${c.kind}" class="${i === s.li ? 'me' : ''} ${c.down ? 'down' : ''}" style="--c:${hex(c.S.fire)}"><img alt="" src="${portraits[c.kind]}"><span>${c.kind}</span></button>`).join('')}</div>`);
    for (const b of document.querySelectorAll('#crew button')) b.onclick = () => { s.swap(+b.dataset.i); b.blur(); }; s.eye();
  },
  eye() {
    const e = $('#eo'), s = this; if (!e) return; const k = s.ost === 'circle' ? s.sus : 1, h = 1 + k * 21, d = `M2 22Q38 ${22 - h * 1.25} 74 22Q38 ${22 + h * 1.25} 2 22Z`; e.setAttribute('d', d); $('#el').setAttribute('d', d); const r = Math.min(13, h * .62); $('#ei').setAttribute('r', r); $('#ep').setAttribute('r', r * lerp(.3, .62, k)); $('#ei').setAttribute('fill', k > .7 ? '#ff5d5d' : '#ffd257');
    const t = s.ost === 'mark' || s.ost === 'dive' ? 'She is coming!' : k > .7 ? 'She hears you' : k > .3 ? 'She is listening' : 'She is circling'; if ($('#eyet').textContent !== t) $('#eyet').textContent = t;
  },
  swap(i, quiet) { const s = this, c = s.crew[i]; if (i === s.li || !c || s.mode !== 'play') return; if (c.down) { UI.toast(`The ${c.kind} is in pieces`, true, 1); return; } s.li = i; s.hold = 0; s.trail = []; A.rattle(4, .6); if (!quiet) UI.toast(Cap1(c.kind), false, .7); s.hud(); },

  /* ---------- what can be done here, and by whom ---------- */
  spots() {
    const s = this, L = [], p = s.plan; for (const c of s.crew) if (c.down) L.push({ id: 'fix' + c.i, pos: v3(c.x, 0, c.z), who: null, label: `Put the ${c.kind} back together`, short: `${Cap1(c.kind)}, in pieces`, t: 1.15, c, loud: .1, color: c.S.fire, near: 2.6 });
    if (s.stage === 'build') {
      if (!p.twine) L.push({ id: 'twine', pos: CASE, who: 'mouse', label: 'Squeeze in and take the twine', short: 'Twine', t: 1.3, loud: .16 }); if (!p.net) L.push({ id: 'net', pos: CRATE, who: 'raccoon', label: 'Work the latch', short: 'Net', t: 1.7, loud: .2 });
      DIGS.forEach((q, i) => { if (!s.dug[i]) L.push({ id: 'dig' + i, pos: q, who: 'gopher', label: 'Dig out this root', short: 'Root', t: 2, loud: .27, n: i }); }); if (!p.line && p.twine === 2) L.push({ id: 'line', pos: STUMP, who: 'rabbit', label: 'Leap up and tie the line', short: 'Branch', t: .5, loud: .2 });
    } else if (s.stage === 'bait') L.push({ id: 'bait', pos: TRAP, who: 'rabbit', label: 'Make a racket', short: 'Bait', t: .45, loud: .9, again: true });
    return L;
  },
  work(dt) {
    const s = this, c = s.lead, L = s.spots(); let best = null, bd = 99; for (const q of L) { const d = Math.hypot(q.pos.x - c.x, q.pos.z - c.z); q.d = d; if (d < (q.near || 2.2) && d < bd) { bd = d; best = q; } } if (best && s.cur !== best.id) { s.cur = best.id; s.hold = 0; } if (!best) s.cur = null; c.busy = false;
    const seen = new Set(); let qi = 0; for (const q of L) { const col = hex(q.color || SPEC[q.who].fire), on = q === best, can = !q.who || q.who === c.kind; let h; const touch = document.body.classList.contains('touchy'); if (on) h = can ? `<span style="color:${col}">${q.label}</span><small>${touch ? 'hold Work' : 'hold E'}</small>${s.hold > 0 ? `<span class="bar"><i style="width:${(s.hold / q.t * 100).toFixed(0)}%"></i></span>` : ''}` : `<span style="color:${col}">A job for the ${q.who}</span><small>${touch ? 'tap Work to change' : 'press E to change'}</small>`; else h = `<span style="color:${col}">${q.short}</span><small>${q.who || 'help them'}</small>`; seen.add(q.id); Tags.set(q.id, v3(q.pos.x, gy(q.pos.x, q.pos.z) + (on ? 2.3 : 1.9) + Math.sin(G.t * 2.5 + q.pos.x) * .1, q.pos.z), h, on ? 1 : .85, ++qi); } for (const k of [...Tags.list.keys()]) if (!seen.has(k)) Tags.drop(k);
    if (best && best.who && best.who !== c.kind) { if (In.hit.B) { const i = s.crew.findIndex(q => q.kind === best.who); s.swap(i); } return 0; }
    if (best && In.held.B && !c.dodge) { c.busy = true; s.hold += dt; if (best.id.startsWith('dig')) { if (Math.random() < .5) M.bits.burst(v3(c.x, gy(c.x, c.z) + .2, c.z), 2, { color: [0x5b4630, 0x8a6c48], up: 4, speed: 2.5, size: .13 }); if (Math.random() < .2) A.noise({ f: rand(500, 1100), d: .08, v: .25 }); s.holes.children[best.n].scale.setScalar(Math.max(.001, s.hold / best.t)); } else if (best.c) { pullTogether(best.c, clamp(s.hold / best.t)); if (Math.random() < .2) A.clack(rand(.8, 1.5), .5); } else if (Math.random() < .14) A.clack(rand(.5, .8), .6); if (s.hold >= best.t) { s.hold = 0; s.did(best); } return best.loud; }
    if (s.hold > 0 && best) { s.hold = Math.max(0, s.hold - dt); if (best.c && best.c.bits) pullTogether(best.c, clamp(s.hold / best.t) * .98); } return 0;
  },
  did(q) {
    const s = this, p = s.plan, c = s.lead;
    if (q.c) { G.save.rebuilt++; q.c.down = false; A.magic(67); A.rattle(8); UI.toast(`Up you get, ${q.c.kind}`, false, 1.1); if (!s.toldFix) { s.toldFix = true; UI.cap('You cannot kill what is already dead. Nobody gets left in the grass.', 4.5); } }
    else if (q.id === 'twine') { p.twine = 1; s.give(c, 'twine', s.coil); UI.toast('Twine!'); A.right(); } else if (q.id === 'net') { p.net = 1; s.give(c, 'net', s.bundle); UI.toast('The net!'); A.right(); A.creak(); }
    else if (q.id.startsWith('dig')) { s.dug[q.n] = 1; p.dig++; s.holes.children[q.n].scale.setScalar(1); A.crack(); UI.toast(p.dig === 3 ? 'The tree creaks' : `Root ${p.dig} of 3`); if (p.dig === 3) { G.run((function* () { yield* tween(1.2, k => M.tree.rotation.z = -.025 * k); })()); A.creak(); } }
    else if (q.id === 'line') { G.run(s.leapUp(c)); } else if (q.id === 'bait') { s.sus += .42; A.thud(.9); A.rattle(7); M.ring(c.x, c.z, 1, 10, 12); s.grace = 0; }
    s.hud(); s.check();
  },
  give(c, what, m) { c.carry = what; m.position.set(0, c.S.h + .32, -.05); m.scale.setScalar(1 / (c.S.world * BIG) * (what === 'net' ? 1.15 : 1)); c.body.add(m); },
  *leapUp(c) {
    const s = this; s.mode = 'hold'; Tags.clear(); const a = v3(c.x, gy(c.x, c.z), c.z), b = v3(STUMP.x, 1.25, STUMP.z), d = TIP.clone().add(v3(-.4, .12, -.4)); c.yaw = Math.atan2(b.x - a.x, b.z - a.z); c.free = true; const hop = function* (f, t, h, dur) { A.swish(.8); c.yaw = Math.atan2(t.x - f.x, t.z - f.z); yield* tween(dur, k => { c.root.position.lerpVectors(f, t, k); c.root.position.y += Math.sin(k * Math.PI) * h; c.root.rotation.y = c.yaw; animateSkeleton(c, 1, 0); }, t => t); A.clack(1, .8); };
    s.focus = v3(6, 4.6, 5); yield* hop(a, b, 1, .4); yield .25; yield* hop(b, d, 2.6, .8); A.rattle(6); yield .5; s.rope.visible = true; s.plan.line = 1; A.right(); UI.toast('The line is tied'); s.hud(); yield .7; const e = v3(TIP.x + 2, gy(TIP.x + 2, TIP.z + 3), TIP.z + 3); yield* hop(d, e, 1, .7); A.thud(.5); c.x = e.x; c.z = e.z; c.free = false; s.focus = null; s.mode = 'play'; s.trail = []; s.check();
  },
  check() { const s = this, p = s.plan; if (s.stage === 'build' && p.twine === 2 && p.net === 2 && p.dig === 3 && p.line) { s.stage = 'bait'; s.bait(); } },
  bait() { const s = this; s.hud(); A.heat = .5; A.right(); UI.toast('The trap is set', false, 2); G.run((function* () { yield 2; UI.cap('Somebody has to be bait. Rabbit: stand on the net and make a racket. When she locks on, leap.', 7); })()); const i = s.crew.findIndex(c => c.kind === 'rabbit'); if (!s.crew[i].down) s.swap(i, true); },

  /* ---------- moving the crew ---------- */
  place(dt) { for (const c of this.crew) { if (c.free) continue; if (c.down) { c.root.position.set(c.x, gy(c.x, c.z), c.z); if (c.bits && !this.holdOn(c)) fallApart(c, dt); continue; } c.root.position.set(c.x, gy(c.x, c.z) + c.air - c.sunk, c.z); c.root.rotation.y = c.yaw; } },
  holdOn(c) { return this.cur === 'fix' + c.i && this.hold > 0; },
  control(dt) {
    const s = this, c = s.lead; for (let i = 1; i < 5; i++) if (In.hit['D' + i]) s.swap(i - 1); if (In.hit.N) for (let n = 1; n < 4; n++) { const i = (s.li + n) % 4; if (!s.crew[i].down) { s.swap(i); break; } } const q = s.lead; if (q !== c) return;
    const creep = In.held.C, len = Math.hypot(In.x, In.y), loud = s.work(dt), S = c.S; let sp = c.busy ? 0 : len * S.speed * (creep ? .42 : 1) * (c.carry === 'net' ? .8 : 1); c.cool -= dt;
    if (In.hit.A && !c.dodge && c.cool <= 0 && !c.busy) { c.dodge = S === SPEC.gopher ? .95 : .55; c.dmax = c.dodge; c.cool = 1.05; if (len > .2) c.yaw = Math.atan2(In.x, -In.y); c.kind === 'gopher' ? A.noise({ f: 700, d: .3, v: .4 }) : A.swish(.7); M.bits.burst(v3(c.x, gy(c.x, c.z) + .2, c.z), 8, { color: c.kind === 'gopher' ? [0x5b4630, 0x8a6c48] : [0x5fa286, 0xa8dcc0], up: 3, speed: 3 }); s.sus = Math.min(1.1, s.sus + .07); }
    c.air = c.sunk = 0; if (c.dodge > 0) { c.dodge = Math.max(0, c.dodge - dt); const k = 1 - c.dodge / c.dmax; if (c.kind === 'gopher') { c.sunk = Math.sin(k * Math.PI) * 1.6; sp = 2; } else { sp = { mouse: 13, rabbit: 12.5, raccoon: 9.5 }[c.kind]; c.air = Math.sin(k * Math.PI) * { mouse: .25, rabbit: 2.1, raccoon: .5 }[c.kind]; } c.root.rotation.x = c.kind === 'raccoon' ? k * TAU : 0; if (!c.dodge) { c.root.rotation.x = 0; A.clack(.8, .6); } } else if (len > .15 && !c.busy) c.yaw += angDiff(c.yaw, Math.atan2(In.x, -In.y)) * Math.min(1, dt * 11);
    c.v = damp(c.v, sp, c.dodge ? 30 : 10, dt); s.walk(c, Math.sin(c.yaw) * c.v * dt, Math.cos(c.yaw) * c.v * dt); animateSkeleton(c, clamp(c.v / S.speed), dt, { dig: c.busy && c.kind === 'gopher' });
    const last = s.trail[s.trail.length - 1]; if (!last || Math.hypot(last[0] - c.x, last[1] - c.z) > .3) { s.trail.push([c.x, c.z]); if (s.trail.length > 40) s.trail.shift(); }
    // noise
    const open = M.openness(c.x, c.z), mv = clamp(c.v / S.speed); let n = loud || 0; if (mv > .1) n += (creep ? .03 : .15) * S.loud * (c.carry === 'net' ? 1.25 : 1) * (1 + open * .25) + open * .05; else n += open > .5 ? .035 : 0; s.noise = n; if (s.ost === 'circle') { s.grace -= dt; s.sus = clamp(s.sus + (n > 0 ? n * (s.grace > 0 ? .4 : 1) : -.42) * dt + (mv <= .1 && open < .5 && !loud ? -.05 * dt : 0), 0, 1.2); }
    A.grass(mv * (1 - open) * (creep ? .25 : .7)); s.rt = (s.rt || 0) - dt * (mv + (loud ? .8 : 0)); if (s.rt < 0) { s.rt = .5; M.ring(c.x, c.z, clamp(n * 1.5, .06, .5), 5, 2 + n * 9); if (mv > .3) A.clack(rand(.9, 1.4), .12); }
    if (c.carry && Math.hypot(c.x - TRAP.x, c.z - TRAP.z) < 2.9) { const m = c.carry === 'net' ? s.bundle : s.coil; m.parent.remove(m); s.plan[c.carry] = 2; UI.toast(c.carry === 'net' ? 'The net is laid' : 'Twine delivered. Now the rabbit', false, 1.5); if (c.carry === 'net') s.net.visible = true; c.carry = null; A.right(); s.hud(); s.check(); }
  },
  walk(c, dx, dz) { let x = c.x + dx, z = c.z + dz; for (const [o, r] of [[v3(), 1.5], [CRATE, 1.25], [CASE, 1.05], [STUMP, 1.2], [v3(CAMP.x + .5, 0, CAMP.z - 1.8), 3.1], [v3(CAMP.x + 4.4, 0, CAMP.z + .6), 1.5]]) { const a = x - o.x, b = z - o.z, d = Math.hypot(a, b); if (d < r && d > .01) { x = o.x + a / d * r; z = o.z + b / d * r; } } const R = Math.hypot(x, z); if (R > 44) { x *= 44 / R; z *= 44 / R; } c.x = x; c.z = z; },
  follow(dt) {
    const s = this; let n = 1; for (const c of s.crew) {
      if (c === s.lead || c.down || c.free) continue; c.air = c.sunk = 0; c.root.rotation.x = 0; const k = s.trail.length - 1 - Math.round(n * 2.6), t = s.trail[Math.max(0, k)] || [s.lead.x, s.lead.z], side = (n & 1 ? 1 : -1) * .55, dx = t[0] + side - c.x, dz = t[1] + n * .35 - c.z, d = Math.hypot(dx, dz), near = Math.hypot(c.x - s.lead.x, c.z - s.lead.z) < 1.1 + n * .2; n++;
      const sp = d > .7 && !(near && s.lead.v < .5) ? clamp(d * 2.3, 1.5, Math.max(6, s.lead.v * 1.3)) : 0; c.v = damp(c.v, sp, 9, dt); if (c.v > .3) { c.yaw += angDiff(c.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 9); const k2 = Math.min(1, c.v * dt / (d || 1)); s.walk(c, dx * k2, dz * k2); } animateSkeleton(c, clamp(c.v / c.S.speed), dt);
    }
  },

  /* ---------- the owl ---------- */
  hunter(dt) {
    const s = this, o = s.owl, L = s.lead, p = s.op; s.ot += dt; let pose = { rate: 7, flap: .55 }, yaw = s.oyaw, tilt = 0; const was = p.clone(), pan = () => clamp((p.x - L.x) / 14, -.9, .9);
    if (s.ost === 'circle') {
      s.oa += dt * lerp(.36, .62, s.sus); const cx = lerp(L.x, 0, .25), cz = lerp(L.z, 0, .25) - 7, R = lerp(13, 9, clamp(s.sus)); p.lerp(v3(cx + Math.cos(s.oa) * R, 9.6 + Math.sin(s.oa * 2.3) * .9 - s.sus * 1.6, cz + Math.sin(s.oa) * R * .8), 1 - Math.exp(-dt * 1.6)); pose.flap = Math.sin(G.t * .8) > 0 ? .7 : .1; pose.onFlap = () => A.flap(.3, pan()); tilt = -.25;
      if ((s.ht = (s.ht || 5) - dt) < 0) { s.ht = rand(9, 16); A.hoot(.55, pan()); } if (s.sus >= 1) { s.ost = 'mark'; s.ot = 0; s.aim.set(L.x, 0, L.z); A.screech(pan()); s.telT = s.stage === 'bait' ? 1.35 + Math.min(3, s.fails) * .15 : 1.3; if (!s.toldDodge) { s.toldDodge = true; UI.cap('Get out of the ring!', 2); } }
    } else if (s.ost === 'mark') {
      const lock = s.telT - .38 - (s.stage === 'bait' ? Math.min(3, s.fails) * .1 : 0), k = s.ot / s.telT; if (s.ot < lock) s.aim.lerp(v3(L.x + Math.sin(L.yaw) * L.v * .25, 0, L.z + Math.cos(L.yaw) * L.v * .25), 1 - Math.exp(-dt * 9)); else if (!s.locked) { s.locked = true; if (s.stage === 'bait') UI.toast('Leap!', true, .7); }
      p.lerp(v3(s.aim.x - 2, 10.5, s.aim.z - 8), 1 - Math.exp(-dt * 3)); M.mark(s.aim.x, s.aim.z, lerp(4, 1.9, k), .35 + k * .9, 0xff5d5d); M.shade(s.aim.x, s.aim.z, 2.6, k * .55); pose = { rate: 14, flap: 1, onFlap: () => A.flap(.7, pan()) }; if (s.ot >= s.telT) { s.ost = 'dive'; s.ot = 0; s.from = p.clone(); A.air(1); A.swish(1); }
    } else if (s.ost === 'dive') {
      const k = clamp(s.ot / .48); p.lerpVectors(s.from, v3(s.aim.x, gy(s.aim.x, s.aim.z) + .75, s.aim.z), k * k); pose = { flap: 0, tuck: .9, pitch: .6, grab: true }; M.mark(s.aim.x, s.aim.z, 1.9, 1.2, 0xff5d5d); M.shade(s.aim.x, s.aim.z, 2.6, .55 + k * .3); if (k >= 1) s.land();
    } else if (s.ost === 'climb') { const k = clamp(s.ot / 1.9); p.y += dt * (3 + k * 5); p.x += Math.sin(s.oyaw) * dt * 6; p.z += Math.cos(s.oyaw) * dt * 6; pose = { rate: 13, flap: 1, pitch: -.3, onFlap: () => A.flap(.8, pan()) }; M.mark(0, 0, 1, 0); M.shade(0, 0, 1, 0); if (k >= 1) { s.ost = 'circle'; s.grace = 3.5; s.oa = Math.atan2(p.z - s.lead.z + 7, p.x - s.lead.x); } }
    const d = p.clone().sub(was); if (d.x * d.x + d.z * d.z > 1e-5 && s.ost !== 'climb') yaw = Math.atan2(d.x, d.z); s.oyaw += angDiff(s.oyaw, yaw) * Math.min(1, dt * 7); o.g.position.copy(p); o.g.rotation.set(0, s.oyaw, 0); o.g.rotateZ(tilt); o.yaw = damp(o.yaw, clamp(angDiff(s.oyaw, Math.atan2(L.x - p.x, L.z - p.z)), -1.4, 1.4), 5, dt); o.pose(dt, pose); A.heat = Math.max(s.stage === 'bait' ? .5 : .1, s.ost === 'circle' ? s.sus * .8 : 1);
  },
  land() {
    const s = this, L = s.lead, safe = c => c.dodge > 0 || c.free || c.down, d = c => Math.hypot(c.x - s.aim.x, c.z - s.aim.z); s.locked = false; A.thud(1); A.air(0); G.shake = .8; M.bits.burst(v3(s.aim.x, gy(s.aim.x, s.aim.z) + .4, s.aim.z), 22, { color: [0x5fa286, 0xa8dcc0, 0x8a6c48], up: 5, speed: 5 }); M.ring(s.aim.x, s.aim.z, .9, 12, 9); s.sus = 0;
    let hit = !safe(L) && d(L) < (s.stage === 'bait' ? 1.95 - Math.min(3, s.fails) * .3 : 1.95) ? L : s.stage === 'bait' ? null : s.crew.find(c => c !== L && !safe(c) && d(c) < 1.1); const onNet = Math.hypot(s.aim.x - TRAP.x, s.aim.z - TRAP.z) < 2.3;
    if (!hit && s.stage === 'bait' && onNet) { G.run(s.caught()); return; } s.ost = 'climb'; s.ot = 0;
    if (!hit) { UI.toast(pick(['Missed', 'Nothing but grass', 'Too slow']), false, .9); M.bits.burst(s.op, 6, { color: [0xa17a4c, 0xe8d3a8], size: .3, long: 2, g: 1.5, drag: 2, life: 2.4 }); return; }
    s.hits++; if (s.stage === 'bait' && ++s.fails === 2) UI.cap('When the ring turns solid and you see “Leap!”, dodge straight away.', 5); scatter(hit, v3(Math.sin(s.oyaw), 0, Math.cos(s.oyaw))); A.rattle(22, 1.2); A.slam(); M.bits.burst(v3(hit.x, .6, hit.z), 18, { color: [0xf3e7cb, hit.S.fire], up: 6, speed: 5, size: .12 }); UI.toast(`The ${hit.kind} is in pieces`, true, 1.5); const up = s.crew.filter(c => !c.down);
    if (!up.length) { G.run(s.wipe()); return; } if (hit === L) { up.sort((a, b) => d(a) - d(b)); s.li = s.crew.indexOf(up[0]); s.trail = []; s.hold = 0; } s.hud();
  },
  *wipe() { const s = this; s.mode = 'hold'; Tags.clear(); yield 1.2; A.cackle(); UI.cap('The witch sighs, and puts all of you back together.', 3.4); yield .9; for (const c of s.crew) { A.magic(60 + c.i * 3); yield* tween(.5, k => pullTogether(c, k)); } s.ost = 'circle'; s.sus = 0; s.grace = 6; s.mode = 'play'; s.hud(); },

  /* ---------- all together now ---------- */
  *caught() {
    const s = this, o = s.owl, c0 = s.camera; s.ost = 'net'; s.stage = 'pull'; s.mode = 'hold'; Tags.clear(); UI.hud(''); UI.keys(); In.pads(null); UI.cap(''); UI.cine(true); M.mark(0, 0, 1, 0); M.shade(0, 0, 1, 0); A.screech(); A.heat = .9; UI.toast('Got her', false, 1.6); s.pull = 0; s.thrash = 1; s.netK = 0;
    for (const c of s.crew) { if (c.bits) pullTogether(c, 1); c.down = false; c.dodge = c.air = c.sunk = 0; c.root.rotation.x = 0; } const from = s.crew.map(c => [c.x, c.z]), dir = v3(HAUL.x - TIP.x, 0, HAUL.z - TIP.z).normalize(), post = [0, 1, 2, 3].map(i => v3(HAUL.x + dir.x * i * 1.15, 0, HAUL.z + dir.z * i * 1.15));
    const p0 = c0.position.clone(), l0 = s.look.clone(), a = G.w / G.h, p1 = a < 1 ? v3(7.5, 6.5, 33) : v3(7, 4.9, 30), l1 = v3(5.6, a < 1 ? 2.5 : 3.3, 5); s.film = true; s.tilt = 0; s.fall = 0;
    s.hands = 0; s.post = post; s.dirY = Math.atan2(-dir.x, -dir.z); G.run((function* () { yield* tween(1.5, k => s.crew.forEach((c, i) => { const w = post[i].clone().add(i ? v3(2.1, 0, .3) : v3()); c.x = lerp(from[i][0], w.x, k); c.z = lerp(from[i][1], w.z, k); c.yaw = k < .95 ? Math.atan2(w.x - from[i][0], w.z - from[i][1]) : s.dirY; c.v = k < .95 ? 5 : 0; })); })());
    yield* tween(1.7, k => { s.netK = clamp(k * 3); c0.position.lerpVectors(p0, p1, k); s.look.lerpVectors(l0, l1, k); c0.lookAt(s.look); c0.fov = lerp(50, a < 1 ? 46 : 37, k); c0.updateProjectionMatrix(); }); s.hands = 1; UI.cine(false); yield .3; UI.cap('The mouse pulls on the line. Nothing moves.', 3); In.pads({ A: 'Pull' }, false); UI.keys([['Space', 'pull when the rings meet']]); yield 1.3;
    const say = ['', 'The gopher takes hold.', 'The rabbit takes hold.', 'The raccoon takes hold. All together.']; let good = 0;
    Heave.start({ label: 'Pull', left: true, period: 1.45, onHit: q => {
      if (!q) { s.pull = Math.max(0, s.pull - .06); s.thrash = 1.6; A.screech(.1); UI.toast('She tears at the net', true, .9); return; } good++; A.thud(.7); A.rattle(5 + s.hands * 2); A.creak(); G.shake = .35 + s.hands * .08; s.yank = 1; if (s.hands < 4) { s.hands++; UI.cap(say[s.hands - 1], 2.6); s.pull += .05; } else { s.pull += q === 2 ? .2 : .145; A.crack(); if (s.pull < 1) UI.toast(pick(['Heave', 'Again', 'Together']), false, .7); } Heave.period = Math.max(1, 1.45 - good * .05); if (s.pull >= .99) Heave.stop();
    } });
    yield () => !Heave.on; yield* s.timber();
  },
  *timber() { // her own tree
    const s = this; In.pads(null); UI.keys(); UI.cine(true); A.style = null; A.crack(); yield .35; A.crack(); A.creak(); UI.toast(''); $('#toast').classList.remove('on'); const axis = v3(TRAP.z, 0, -TRAP.x).normalize(); s.rope.visible = false; s.thrash = 2; const a0 = s.tilt;
    yield* tween(1.45, k => { s.fall = k; s.tilt = lerp(a0, 1.49, k); }, t => t * t * t); A.slam(); A.crack(); A.thud(1.6); G.shake = 1.7; s.owl.g.visible = false; s.net.visible = false; s.dead = true; const p = v3(TRAP.x, 1, TRAP.z);
    M.bits.burst(p, 130, { color: [0x6b4a30, 0xa17a4c, 0xe8d3a8, 0xfff3d6, 0x2e1d15], up: 11, speed: 8, size: .42, long: 2.3, g: 1.5, drag: 1.5, life: 7, spread: 1.4 }); M.bits.burst(p, 50, { color: [0x5b4630, 0x5fa286], up: 7, speed: 9, size: .22, life: 1.6 }); M.ring(p.x, p.z, 1, 16, 26); A.field(0); yield 3.4; A.field(.6);
    yield* s.ending();
  },
  *ending() {
    const s = this, c0 = s.camera; G.run((function* () { yield* tween(9, k => M.dawn(k), t => t * t * (3 - 2 * t)); })()); A.play('dawn');
    // they sit along her fallen tree, and look at the morning
    const dir = v3(TRAP.x, 0, TRAP.z).normalize(), seats = [5.2, 6.7, 8.5, 10.6].map(r => v3(dir.x * r, 0, dir.z * r)); s.sit = 0; const from = s.crew.map(c => [c.x, c.z]); G.run((function* () { yield* tween(2.6, k => s.crew.forEach((c, i) => { const j = [1, 0, 2, 3][i]; c.x = lerp(from[i][0], seats[j].x, k); c.z = lerp(from[i][1], seats[j].z, k); c.yaw = k < .97 ? Math.atan2(seats[j].x - from[i][0], seats[j].z - from[i][1]) : -.5 + j * .16; c.v = k < .97 ? 4 : 0; c.air = smooth(.7, 1, k) * lerp(1.2, .6, j / 3) + Math.sin(smooth(.7, 1, k) * Math.PI) * .9; })); })());
    const p0 = c0.position.clone(), l0 = s.look.clone(), p1 = v3(-.5, 3.1, 19), l1 = v3(6, 2.3, 6), a = G.w / G.h; if (a < 1) p1.add(v3(-1, 1.5, 6)); yield* tween(3.6, k => { c0.position.lerpVectors(p0, p1, k); s.look.lerpVectors(l0, l1, k); c0.lookAt(s.look); c0.fov = lerp(a < 1 ? 46 : 37, 50, k); c0.updateProjectionMatrix(); });
    // every time, a scientist comes out
    const v = s.visitor = makeScientist(0), P = v3(CAMP.x - 2, 0, CAMP.z + 3), stopAt = v3(12.6, 0, 3.2); s.scene.add(v.g); v.yaw = 0; const go = function* (t, sp, back) { while (true) { const d = v3(t.x - P.x, 0, t.z - P.z), L = d.length(); if (L < .2) break; d.normalize(); P.addScaledVector(d, Math.min(L, sp * G.dt)); v.g.rotation.y = Math.atan2(d.x, d.z) + (back ? Math.PI : 0); v.g.position.set(P.x, gy(P.x, P.z), P.z); v.animate((back ? -1 : 1) * sp / 6, G.dt); if (Math.sin(v.ph) * (v.ls || 1) < 0) A.step(); v.ls = Math.sin(v.ph); yield 0; } };
    yield* go(stopAt, 4.4); v.animate(0, 0); s.stare = true; yield .9; A.clack(1.2, .7); A.clack(.9, .6, .25); yield 1.5; yield* go(v3(CAMP.x, 0, CAMP.z + 1), 2.6, true); v.g.visible = false; s.stare = false; yield .8;
    UI.cap('A story about hope, I think.', 3.4); yield 4; UI.cap('No, I’m kidding.', 2.2); yield 2.8; UI.cap('');
    const g = G.save, t = Math.round(s.clock), c = $('#card'), lines = [g.eaten ? `${g.eaten} critters eaten. ${g.pellets} pellets, ${g.clean} of them clean.` : '', g.mistakes ? `${g.mistakes} objection${g.mistakes > 1 ? 's' : ''} from Reviewer 2.` : '', g.rebuilt ? `${g.rebuilt} comrade${g.rebuilt > 1 ? 's' : ''} put back together.` : 'Nobody was ever knocked apart.', `One apex predator, in ${t / 60 | 0} min ${t % 60} s.`].filter(Boolean);
    c.className = 'end'; c.innerHTML = '<small>Or you could make a case for it being</small><h2>The collective power of the working class</h2><p></p><button id="again"></button>'; const demo = Demo.on; c.querySelector('p').textContent = demo ? 'That was the demo. It can be your turn now.' : lines.join('\n'); c.hidden = false; $('#again').textContent = demo ? 'Play it yourself' : 'Back to the start'; $('#again').onclick = () => { Demo.stop(); if (demo) G.newSave(); G.fadeTo(demo ? 'owl' : 'title'); }; s.mode = 'end';
  },

  update(dt) {
    const s = this, L = s.lead, c = s.camera; if (s.mode === 'play') s.clock += dt; if (s.mode === 'play') s.control(dt); else A.grass(0);
    if (s.stage !== 'pull') { s.follow(dt); if (s.mode === 'play' || s.ost !== 'circle') s.hunter(dt); else if (s.mode === 'film') s.hunter(dt * .5); s.eye(); }
    s.place(dt); for (const q of s.crew) { const r = .75 + q.S.world * .8; if (!q.free) M.push(q.x, q.z + .25, q.down ? 1.5 : r, .97); }
    if (s.stage === 'pull') {
      const o = s.owl; s.thrash = damp(s.thrash, .5, 1.2, dt); s.yank = damp(s.yank || 0, 0, 5, dt); if (!s.dead) { o.g.position.set(TRAP.x, gy(TRAP.x, TRAP.z) + .55 + Math.abs(Math.sin(G.t * 9)) * .2 * s.thrash, TRAP.z); o.g.rotation.set(Math.sin(G.t * 13) * .14 * s.thrash, .7 + Math.sin(G.t * 5) * .22 * s.thrash, Math.sin(G.t * 11) * .22 * s.thrash); o.pose(dt, { up: .35, fold: .3, flap: .9 * s.thrash, rate: 22, pitch: 0 }); o.yaw = Math.sin(G.t * 7) * .7 * s.thrash; if (Math.random() < .07 * s.thrash) { A.flap(.4); M.bits.burst(o.g.position, 2, { color: [0xa17a4c, 0xe8d3a8], size: .26, long: 2, g: 1.5, drag: 2, life: 2, up: 4 }); } s.drape(s.netK, s.thrash); }
      if (!s.fall) s.tilt = damp(s.tilt, s.pull * .2, 5, dt) + s.yank * .006; const ax = v3(TRAP.z, 0, -TRAP.x).normalize(); M.tree.quaternion.setFromAxisAngle(ax, s.tilt); M.tree.position.y = -Math.sin(s.tilt) * .35;
      if (s.hands && !s.dead) s.crew.forEach((q, i) => { const on = i < s.hands, w = s.post[i]; if (on) { q.x = damp(q.x, w.x + Math.sin(-s.dirY) * 0 + (w.x - TIP.x) * .03 * (s.pull + s.yank * .5), 7, dt); q.z = damp(q.z, w.z + (w.z - TIP.z) * .03 * (s.pull + s.yank * .5), 7, dt); } q.yaw += angDiff(q.yaw, s.dirY) * Math.min(1, dt * 8); q.v = on ? .8 + s.yank * 5 : 0; q.root.rotation.x = on ? -.16 - s.yank * .22 : 0; });
      if (s.rope.visible) { const tip = TIP.clone().applyQuaternion(M.tree.quaternion), q = s.crew[Math.max(0, s.hands - 1)]; s.string(tip, v3(q.x, gy(q.x, q.z) + .42, q.z), s.hands ? .5 * (1 - s.yank) : 2); }
      if (s.dead) s.crew.forEach(q => q.root.rotation.x = 0); for (const q of s.crew) animateSkeleton(q, clamp(q.v / 5), dt, { talk: s.stare });
    } else if (s.rope.visible) { if ((s.rk = (s.rk || 0) - dt) < 0) { s.rk = .1; s.string(TIP, v3(TIP.x + 1.1, gy(TIP.x, TIP.z) + .1, TIP.z + 2.6), .2 + Math.sin(G.t * 1.4) * .15); } }
    if (!s.film) { // fixed view north, toward the tree and the moon
      const a = G.w / G.h, k = a < 1 ? 1.25 : 1, f = s.focus || v3(L.x, 0, L.z), h = gy(f.x, f.z), p = s.focus ? v3(f.x - 1, f.y + 1.2, f.z + 13) : v3(f.x, h + 5.7 * k, f.z + 10.4 * k), l = s.focus ? f : v3(f.x, h + 1.75, f.z - 5); if (s.cut) { s.cut = false; c.position.copy(p); s.look.copy(l); } const e = 1 - Math.exp(-dt * (s.focus ? 2.6 : 4.5)); c.position.lerp(p, e); s.look.lerp(l, e); c.lookAt(s.look);
    }
    M.update(dt, s.look.x, s.look.z - (s.film ? 6 : 11), c);
  }
};
