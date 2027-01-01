'use strict';
/* core.js: maths, renderer, input, scripted sequences, on-screen text, the heave ring */

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const linear = t => t;
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = list => list[Math.random() * list.length | 0];
const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [list[i], list[j]] = [list[j], list[i]]; } return list; };
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- game state and loop ---------- */
const Acts = {};
const G = window.G = {
  t: 0, dt: 0, act: null, name: '', scripts: [], paused: false, manual: false,
  save: { clean: 0, eaten: 0, pellets: 0, mistakes: 0, rebuilt: 0 },
  ms: 16, pr: Math.min(devicePixelRatio || 1, 1.5), shake: 0
};

G.boot = () => {
  const r = G.r = new THREE.WebGLRenderer({ canvas: $('#view'), antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.25;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.setPixelRatio(G.pr);
  addEventListener('resize', G.size);
  G.size();
};
G.size = () => {
  G.w = innerWidth || 1; G.h = innerHeight || 1;
  G.r.setSize(G.w, G.h, false);
  const c = G.act && G.act.camera;
  if (c) { c.aspect = G.w / G.h; c.updateProjectionMatrix(); }
  if (G.act && G.act.resize) G.act.resize();
};

/* Sequences are generators. Yield a number to wait that many seconds,
   or a function to wait until it returns true. */
G.run = gen => { const s = { g: gen, w: 0, done: false }; G.scripts.push(s); return s; };
G.clearScripts = () => { for (const s of G.scripts) s.done = true; G.scripts = []; };
function runScripts(dt) {
  for (const s of [...G.scripts]) {
    if (s.done) continue;
    if (typeof s.w === 'number') { s.w -= dt; if (s.w > 0) continue; }
    else if (!s.w()) continue;
    const r = s.g.next();
    if (r.done) s.done = true; else s.w = r.value ?? 0;
  }
  G.scripts = G.scripts.filter(s => !s.done);
}
function* tween(d, f, e = ease) {
  let t = 0;
  while (t < d) { t += G.dt; f(e(clamp(t / d))); yield 0; }
}

G.step = dt => {
  if (G.paused || !G.act) { In.clear(); return; }
  G.dt = dt; G.t += dt;
  if (Demo.on) Demo.drive(dt);
  In.poll();
  const act = G.act;
  runScripts(dt);
  if (G.act !== act) { In.clear(); return; } // a sequence just changed chapter
  Heave.update(dt);
  G.act.update(dt);
  G.shake = Math.max(0, G.shake - dt * 1.8);
  In.clear();
};
G.render = () => {
  const a = G.act; if (!a) return;
  const c = a.camera, s = calm ? 0 : G.shake * G.shake * .35;
  const ox = rand(-s, s), oy = rand(-s, s);
  c.position.x += ox; c.position.y += oy;
  G.r.render(a.scene, c);
  c.position.x -= ox; c.position.y -= oy;
};
let lastFrame = 0, slow = 0;
G.frame = now => {
  requestAnimationFrame(G.frame);
  const raw = now - lastFrame; lastFrame = now;
  if (G.manual) return;
  G.step(Math.min(.05, raw / 1000));
  G.render();
  // drop resolution a little at a time on machines that can't keep up
  if (raw < 200) G.ms = lerp(G.ms, raw, .04);
  if (G.ms > 25 && ++slow > 90 && G.pr > .7) {
    slow = 0; G.ms = 18; G.pr *= .84; G.r.setPixelRatio(G.pr); G.size();
    if (G.pr < 1 && window.M && M.grass) M.grass.geometry.instanceCount = Math.max(24000, M.grass.geometry.instanceCount * .75 | 0);
  }
};

G.go = (name, data = {}) => {
  G.clearScripts();
  if (G.act && G.act.stop) G.act.stop();
  if (name === 'title') Demo.stop();
  Heave.stop(); UI.reset(); A.reset(); G.shake = 0;
  document.body.className = ['touchy', 'demo'].filter(c => document.body.classList.contains(c)).join(' ');
  G.name = name; G.act = Acts[name];
  G.act.start(data);
  G.size();
};
G.fadeTo = (name, data, d = .9) => G.run((function* () {
  UI.fade(1); yield d; G.go(name, data);
})());
G.newSave = () => { G.save = { clean: 0, eaten: 0, pellets: 0, mistakes: 0, rebuilt: 0 }; };
G.pause = on => {
  if (G.name === 'title' || on === G.paused) return;
  G.paused = on; const m = $('#menu');
  if (on) { m.showModal(); A.hold(true); } else { if (m.open) m.close(); A.hold(false); }
};

/* ---------- input: keyboard, mouse and touch feed the same actions ----------
   A = main action, B = use, C = creep/slow, N = next character */
const KEYMAP = { Space: 'A', Enter: 'A', KeyE: 'B', KeyF: 'B', ShiftLeft: 'C', ShiftRight: 'C', Tab: 'N', KeyQ: 'N', KeyV: 'V' };
const In = {
  held: {}, hit: {}, keys: {}, x: 0, y: 0, px: 0, py: 0, mouse: false, sx: 0, sy: 0, down: false,
  press(k) { if (!In.held[k]) In.hit[k] = true; In.held[k] = true; },
  release(k) { In.held[k] = false; },
  poll() {
    const k = In.keys, kx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), ky = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
    In.x = clamp(kx + In.sx, -1, 1); In.y = clamp(ky + In.sy, -1, 1);
    const l = Math.hypot(In.x, In.y); if (l > 1) { In.x /= l; In.y /= l; }
  },
  clear() { In.hit = {}; },
  init() {
    const view = $('#view');
    addEventListener('keydown', e => {
      if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (!e.repeat) G.pause(!G.paused); return; }
      if (e.code === 'KeyM') { A.toggle(); return; }
      if (G.name === 'title' || G.paused) return;
      if (Demo.on) { // any ordinary key hands over control; shortcuts and focused buttons don't
        const onButton = e.target.closest && e.target.closest('button') && /^(Space|Enter)$/.test(e.code);
        if (onButton || e.code === 'Tab' || e.metaKey || e.ctrlKey || e.altKey || /^(Meta|Control|Alt)/.test(e.code)) return;
        e.preventDefault(); A.init(); Demo.takeOver(); return;
      }
      if (e.target.closest && e.target.closest('button') && (e.code === 'Space' || e.code === 'Enter') && !$('#skip').hidden) return;
      if (KEYMAP[e.code] || /^Arrow|^Digit/.test(e.code)) e.preventDefault();
      if (e.repeat) return;
      A.init();
      In.keys[e.code] = true;
      if (KEYMAP[e.code]) In.press(KEYMAP[e.code]);
      if (/^Digit[1-4]$/.test(e.code)) In.hit['D' + e.code[5]] = true;
    });
    addEventListener('keyup', e => { In.keys[e.code] = false; if (KEYMAP[e.code]) In.release(KEYMAP[e.code]); });
    addEventListener('blur', () => { In.keys = {}; In.held = {}; In.down = false; });
    const point = e => {
      In.px = e.clientX / G.w * 2 - 1; In.py = 1 - e.clientY / G.h * 2;
      if (e.pointerType === 'mouse') In.mouse = true;
    };
    view.addEventListener('pointerdown', e => {
      A.init();
      if (e.pointerType !== 'mouse') In.touchOn();
      if (Demo.on) { Demo.takeOver(); point(e); return; }
      point(e);
      try { view.setPointerCapture(e.pointerId); } catch (x) { /* synthetic event */ }
      In.down = true; In.hit.click = true; In.press('P');
      if (e.pointerType === 'mouse') In.press('A');
    });
    view.addEventListener('pointermove', e => { if (!Demo.on) point(e); });
    for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, e => {
      if (Demo.on) return;
      In.down = false; In.hit.up = true; In.release('P'); if (e.pointerType === 'mouse') In.release('A');
    });
    addEventListener('contextmenu', e => e.preventDefault());
    // virtual stick
    const st = $('#stick'), knob = st.firstElementChild; let id = null, ox = 0, oy = 0;
    st.addEventListener('pointerdown', e => {
      id = e.pointerId; st.setPointerCapture(id); ox = e.clientX; oy = e.clientY;
      knob.style.left = ox + 'px'; knob.style.top = oy + 'px'; knob.style.bottom = 'auto';
    });
    st.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      let x = (e.clientX - ox) / 52, y = (oy - e.clientY) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
      In.sx = x; In.sy = y; knob.style.setProperty('--x', 50 + x * 42 + '%'); knob.style.setProperty('--y', 50 - y * 42 + '%');
    });
    for (const n of ['pointerup', 'pointercancel']) st.addEventListener(n, e => {
      if (e.pointerId !== id) return; id = null; In.sx = In.sy = 0;
      knob.style.setProperty('--x', '50%'); knob.style.setProperty('--y', '50%');
    });
    if (matchMedia('(pointer:coarse)').matches) In.touchOn();
  },
  touchOn() { document.body.classList.add('touchy'); },
  // pads: {A:'Dive', B:'Perch'}; null hides all touch controls
  pads(p, stick = true) {
    $('#touch').hidden = !p || !document.body.classList.contains('touchy');
    $('#stick').hidden = !stick;
    const box = $('#pads'); box.textContent = '';
    for (const k of ['N', 'C', 'B', 'A']) if (p && p[k]) {
      const b = document.createElement('button'); b.textContent = p[k]; b.dataset.k = k;
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); In.press(k); });
      for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => In.release(k));
      box.append(b);
    }
  }
};

/* ---------- on-screen text ---------- */
const UI = {
  capT: 0,
  cap(text, hold = 0) {
    const c = $('#cap'); clearTimeout(UI.capT);
    if (!text) { c.classList.remove('on'); return; }
    c.textContent = text; c.classList.add('on');
    if (hold) UI.capT = setTimeout(() => c.classList.remove('on'), hold * 1000);
  },
  toast(text, bad = false, hold = 1.5) {
    const c = $('#toast'); clearTimeout(UI.toastT);
    c.textContent = text; c.classList.toggle('bad', bad); c.classList.add('on');
    UI.toastT = setTimeout(() => c.classList.remove('on'), hold * 1000);
  },
  keys(list) { // [['Space','Dive'],...]
    $('#keys').innerHTML = (list || []).map(([k, d]) => `<span>${k.split('|').map(x => `<kbd>${x}</kbd>`).join('')}${d}</span>`).join('');
  },
  hud(html) { $('#hud').innerHTML = html || ''; },
  fade(k, flash) { const f = $('#fade'); f.classList.toggle('flash', !!flash); f.classList.toggle('off', !k); },
  cine(on) { document.body.classList.toggle('cine', on); },
  skip(f) { const b = $('#skip'); b.hidden = !f; b.onclick = f ? () => { b.hidden = true; f(); } : null; },
  *card(small, big, text, hold = 3) {
    const c = $('#card'); c.className = ''; c.innerHTML = '<small></small><h2></h2><p></p>';
    c.children[0].textContent = small; c.children[1].textContent = big; c.children[2].textContent = text || '';
    c.hidden = false; UI.fade(1);
    let t = 0; yield () => (t += G.dt) > hold || (t > .5 && (In.hit.A || In.hit.click));
    c.hidden = true;
  },
  reset() {
    UI.cap(''); UI.hud(''); UI.keys(); UI.skip(null); UI.cine(false); In.pads(null); Tags.clear();
    $('#toast').classList.remove('on'); $('#card').hidden = true; $('#ears').textContent = ''; $('#keys').style.opacity = 1;
  }
};

/* labels pinned to points in the 3D world */
const Tags = {
  list: new Map(), tmp: null,
  set(id, pos, html, alpha = 1, edge = false) { // edge: slide along the screen border when out of view
    let t = Tags.list.get(id);
    if (!t) { t = { el: document.createElement('div'), html: '' }; t.el.innerHTML = '<span></span>'; $('#tags').append(t.el); Tags.list.set(id, t); }
    if (t.html !== html) { t.html = html; t.el.firstChild.innerHTML = html; }
    const p = Tags.tmp = (Tags.tmp || v3()).copy(pos).project(G.act.camera);
    if (edge) { if (p.z > 1) { p.x = -p.x; p.y = -1; p.z = 0; } const m = document.body.classList.contains('touchy') ? .6 : .88, x = clamp(p.x, -m, m), y = clamp(p.y, -.5, .7); if (Math.abs(p.x) > m + .12 || Math.abs(p.y) > .95) { p.x = x; p.y = clamp(y + .36 - edge * .12, -.5, .7); } }
    const off = p.z > 1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.1;
    t.el.style.opacity = off ? 0 : alpha;
    if (!off) t.el.style.transform = `translate(${((p.x + 1) / 2 * G.w).toFixed(1)}px,${((1 - p.y) / 2 * G.h).toFixed(1)}px)`;
  },
  drop(id) { const t = Tags.list.get(id); if (t) { t.el.remove(); Tags.list.delete(id); } },
  clear() { for (const k of [...Tags.list.keys()]) Tags.drop(k); }
};

/* The heave: a ring closes on a target; press when they meet.
   The owl uses it to bring up a pellet. The skeletons use it to bring down the owl. */
const Heave = {
  on: false, p: 0, cool: 0,
  start(o) { Object.assign(Heave, { on: true, p: 0, cool: .25, period: 1.5, label: 'Heave', left: false }, o); $('#ring').className = o.left ? 'left' : ''; $('#ring').hidden = false; $('#ring b').textContent = Heave.label; },
  stop() { Heave.on = false; $('#ring').hidden = true; },
  scale() { return lerp(2.4, .42, Heave.p); },
  update(dt) {
    if (!Heave.on) return;
    const r = $('#ring');
    if (Heave.cool > 0) { Heave.cool -= dt; if (Heave.cool <= 0) { r.className = Heave.left ? 'left' : ''; Heave.p = 0; } return; }
    Heave.p += dt / Heave.period; if (Heave.p > 1) Heave.p = 0;
    r.children[2].style.transform = `scale(${Heave.scale().toFixed(3)})`;
    if (In.hit.A || In.hit.click) {
      const off = Math.abs(Heave.scale() - 1), q = off < .12 ? 2 : off < .32 ? 1 : 0;
      r.className = (q ? 'good' : 'miss') + (Heave.left ? ' left' : ''); Heave.cool = q ? .42 : .6; Heave.onHit(q);
    }
  }
};
