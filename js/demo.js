'use strict';
/* demo.js: the game plays itself. The autopilot only touches the same inputs a person has
   (stick, buttons, pointer), so everything it does is something you can do.
   Any key, click or tap hands over control on the spot. */

const Demo = {
  on: false,
  begin(chapter = 'owl') { Demo.on = true; Demo.fresh(); document.body.classList.add('demo'); G.newSave(); G.fadeTo(chapter); },
  fresh() { Object.assign(Demo, { act: null, t: 0, wait: 0, x: 0, y: -.2, over: 0, missed: false, skipped: false, slipped: false, hush: false, react: 0, stuck: 0, side: 0, swapT: 0, px: 0, pz: 0 }); },
  letGo() { In.keys = {}; In.sx = In.sy = 0; In.down = false; for (const k of ['A', 'B', 'C']) In.release(k); },
  stop() { if (!Demo.on) return; Demo.on = false; document.body.classList.remove('demo'); Demo.letGo(); In.hit = {}; $('#democur').hidden = true; for (const k of document.querySelectorAll('#keys .hit')) k.classList.remove('hit'); },
  takeOver() { const end = G.act.mode === 'end'; Demo.stop(); if (!end) UI.toast('You have control', false, 1.6); },

  drive(dt) { // once per step, before the chapter reads its input
    if (Demo.act !== G.act) { Demo.fresh(); Demo.act = G.act; Demo.letGo(); In.px = In.py = 0; }
    Demo.t += dt; Demo.wait -= dt; Demo.swapT -= dt; Demo.want = {}; In.sx = In.sy = 0; const fn = Demo[G.name]; if (fn) fn(G.act, dt);
    for (const k of ['A', 'B', 'C']) Demo.want[k] ? In.press(k) : In.release(k);
    const cur = $('#democur'), show = G.name === 'witch' && G.act.mode === 'gift'; cur.hidden = !show; if (show) cur.style.transform = `translate(${(In.px + 1) / 2 * G.w}px,${(1 - In.py) / 2 * G.h}px) scale(${Demo.wait > 2.1 ? .7 : 1})`;
    // light up the keys it is using
    const use = { A: In.sx < -.3, D: In.sx > .3, W: In.sy > .3, S: In.sy < -.3, Space: In.held.A, E: In.held.B, Shift: In.held.C, Drag: In.down, Click: G.name === 'witch' && Demo.wait > 2.1, '1–4': Demo.swapT > 0 };
    for (const k of document.querySelectorAll('#keys kbd')) k.classList.toggle('hit', !!use[k.textContent]);
  },
  glide(x, y, dt, speed = 2.1) { // move the pointer like a hand; true once it has settled
    const dx = x - In.px, dy = y - In.py, d = Math.hypot(dx, dy), s = Math.min(d, Math.min(speed, .25 + d * 7) * dt); if (d > .0001) { In.px += dx / d * s; In.py += dy / d * s; } Demo.over = d < .02 ? Demo.over + dt : 0; return Demo.over > .1;
  },
  ndc(v) { return v.clone().project(G.act.camera); },
  heave(early) { // one honest mistake the first time, then good timing
    if (!Heave.on || Heave.cool > 0) return; const z = Heave.scale(); if (!Demo.missed && early) { if (z < 1.6) { Demo.missed = true; Demo.want.A = true; } } else if (Math.abs(z - 1) < .1) Demo.want.A = true;
  },

  owl(a) {
    const o = a.o; if (a.mode === 'perch') { Demo.heave(true); return; } if (a.mode !== 'hunt') return;
    if (!Demo.skipped && a.cast >= 2 && a.team.got === a.cast && !a.team.q.length) { Demo.skipped = true; G.run(a.skipAhead()); }
    let tx = PERCH.x, tz = PERCH.z, dive = false; const h = o.y - gy(o.x, o.z);
    if (a.weight < 6) {
      let b = null, best = 1e9; for (const c of a.prey) { if (c.state === 'dig') continue; const d = Math.hypot(c.x - o.x, c.z - o.z), s = d + Math.abs(angDiff(o.yaw, Math.atan2(c.x - o.x, c.z - o.z))) * 14 - (c === Demo.prey ? 6 : 0); if (s < best) { best = s; b = c; } }
      if (!b) return; Demo.prey = b; tx = b.x; tz = b.z; const T = Math.max(0, h - .6) / 12 + .12, mx = o.x + Math.sin(o.yaw) * o.sp * T * 1.08, mz = o.z + Math.cos(o.yaw) * o.sp * T * 1.08;
      dive = Demo.t > 3 && (Math.hypot(b.x - mx, b.z - mz) < 2.3 || (Demo.dived && h > .8 && Math.hypot(b.x - o.x, b.z - o.z) < 9));
    }
    Demo.dived = dive; if (dive) Demo.want.A = true; const d = angDiff(o.yaw, Math.atan2(tx - o.x, tz - o.z)); In.sx = Math.abs(d) < .04 ? 0 : clamp(-d * 1.7, -1, 1);
  },

  scientist(a, dt) {
    const was = In.down, press = on => { if (on && !was) In.hit.click = true; In.down = on; }; if (a.mode !== 'work') { press(false); return; }
    if (!Demo.skipped && a.done === 6 && a.opened === 3 && !a.loose.length) { Demo.skipped = true; Demo.wait = 3; press(false); G.run(a.skipAhead()); }
    if (Demo.wait > 0) { press(false); return; }
    if (a.drag) { // carry it home; once, to the wrong home
      const k = a.drag.kind, slip = !Demo.slipped && a.done === 2, q = Demo.ndc(a.stands[slip ? (k === 'rabbit' ? 'gopher' : 'rabbit') : k].g.position.clone().add(v3(0, .8, 0))); press(true); if (Demo.glide(q.x, q.y, dt)) { if (slip) Demo.slipped = true; press(false); Demo.over = 0; Demo.wait = slip ? 1.3 : .4; } return;
    }
    if (a.pellet && a.tufts.length) { // worry at the pellet
      const c = a.pellet.position; if (c.y > .7) { press(false); return; } Demo.rub = (Demo.rub || 0) + dt; const r = Demo.rub, stray = r > 5 && a.tufts[0], q = Demo.ndc(stray ? stray.getWorldPosition(v3()) : v3(c.x + Math.cos(r * 6.1) * 1.05, c.y + .1, c.z + Math.sin(r * 4.3) * .5)); if (was || Math.hypot(q.x - In.px, q.y - In.py) < .12) press(true); Demo.glide(q.x, q.y, dt, 3.4); return;
    }
    Demo.rub = 0; const b = a.loose.find(q => q.state === 'loose'); if (!b) { press(false); return; } const q = Demo.ndc(b.w.position); press(false); if (Demo.glide(q.x, q.y, dt)) { press(true); Demo.over = 0; }
  },

  witch(a, dt) {
    if (a.mode !== 'gift' || Demo.wait > 0) return; const k = KINDS.find(k => !a.sk[k].waking); if (!k) return; const g = a.stands[k].g.position, q = Demo.ndc(v3(g.x, .8, g.z)); if (Demo.glide(q.x, q.y, dt, 1.3)) { In.hit.click = true; Demo.over = 0; Demo.wait = 2.4; }
  },

  bones(a, dt) {
    if (a.mode === 'end') { if ((Demo.endT = (Demo.endT || 0) + dt) > 12) { Demo.endT = -99; G.fadeTo('title'); } return; } Demo.endT = 0;
    if (a.stage === 'pull') { Demo.heave(a.hands > 3); return; } if (a.mode !== 'play' || Demo.t < 3.5) return;
    const L = a.lead, D = Demo, S = a.spots(), go = (dx, dz) => { const l = Math.hypot(dx, dz) || 1; In.sx = dx / l; In.sy = -dz / l; };
    if (a.ost === 'mark' || a.ost === 'dive') { // she is coming
      if (a.stage === 'bait' && L.kind === 'rabbit' && !S.some(q => q.c)) { if (a.ost === 'dive') { go(.2, 1); if (!L.dodge) D.want.A = true; } return; }
      D.react -= dt; if (D.react < 0) { go(L.x - a.aim.x || .1, L.z - a.aim.z || .1); if ((a.ost === 'dive' || a.locked) && !L.dodge) D.want.A = true; } return;
    }
    D.react = rand(.3, .6); let q = S.find(q => q.c); const car = a.crew.find(c => c.carry && !c.down); let goal; const pickCrew = i => { if (a.li !== i && !a.crew[i].down) { In.hit['D' + (i + 1)] = true; D.swapT = .35; } };
    if (q) goal = q.pos; else if (car) { goal = TRAP; pickCrew(car.i); } else { for (const id of ['twine', 'net', 'dig0', 'dig1', 'dig2', 'line', 'bait']) if ((q = S.find(s => s.id === id))) break; if (!q) return; goal = q.pos; pickCrew(KINDS.indexOf(q.who)); }
    const dx = goal.x - L.x, dz = goal.z - L.z, d = Math.hypot(dx, dz), grass = M.openness(L.x, L.z) < .5; if (grass && a.sus > .62) D.hush = true; if (a.sus < .25 || !grass) D.hush = false; if (D.hush) return;
    if (d < (car && goal === TRAP ? 1.5 : 1.45)) { if (!car || q) D.want.B = true; return; }
    // walk, creeping when she is listening, and step round anything in the way
    if (grass && a.sus > .42) D.want.C = true; D.stuck = Math.hypot(L.x - D.px, L.z - D.pz) < dt * .8 ? D.stuck + dt : Math.max(0, D.stuck - dt); D.px = L.x; D.pz = L.z; if (D.stuck > .7) { D.stuck = 0; D.side = .7; D.turn = -(D.turn || 1); } D.side -= dt; D.side > 0 ? go(-dz * D.turn + dx * .2, dx * D.turn + dz * .2) : go(dx, dz);
  }
};
