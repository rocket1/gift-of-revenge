'use strict';
/* main.js: title scene and start-up */

const CHAPTERS = [['owl', 'The owl'], ['scientist', 'The scientist'], ['witch', 'The witch'], ['bones', 'The bones']];
Acts.title = {
  start() {
    const s = this; M.enter({ size: 60, moon: [.2, .27, -.94] }); s.scene = M.scene; s.camera = s.camera || new THREE.PerspectiveCamera(42, 1, .1, 800); s.camera.fov = 42; s.owl = makeOwl(); s.owl.up = s.owl.fold = 1; s.owl.flap = 0; s.owl.g.position.copy(PERCH); s.owl.g.rotation.y = -.16; boneGlow(0); s.scene.add(s.owl.g); document.body.classList.add('title'); A.field(.8); A.play('night'); UI.fade(0); s.ht = 4;
  },
  stop() { kill(this.owl.g); document.body.classList.remove('title'); },
  update(dt) {
    const s = this, c = s.camera, o = s.owl, a = G.w / G.h, wide = a > 1.05; o.yaw = damp(o.yaw, clamp(In.px * 1.1 - .25 + Math.sin(G.t * .5) * .15, -1.3, 1.3), 3, dt); o.nod = damp(o.nod, -In.py * .18 + .05, 3, dt); o.pose(dt, { up: 1, fold: 1, flap: 0 });
    // stand below the branch so the moon sits behind her
    const D = wide ? 7.4 : 11, b = PERCH.clone().addScaledVector(MOON, -D), r = v3().crossVectors(MOON, v3(0, 1, 0)).normalize(); c.position.copy(b).addScaledVector(r, -In.px * .15); c.up.set(0, 1, 0); c.lookAt(PERCH.clone().add(v3(0, .35, 0)).addScaledVector(r, wide ? -D * .2 * Math.min(1.5, a / 1.3) : 0).add(v3(0, wide ? -.3 : -2.3, 0))); if ((s.ht -= dt) < 0) { s.ht = rand(14, 22); A.hoot(.6, .3); } M.update(dt, 0, -6, c);
  }
};

{
  const names = (box, close) => { box.innerHTML = CHAPTERS.map(([k, n]) => `<button data-act="${k}">${n}</button>`).join(''); box.onclick = e => { const k = e.target.dataset.act; if (!k) return; A.init(); if (close) G.pause(false); G.fadeTo(k); }; };
  const start = d => {
    if (d && d.save) Object.assign(G.save, d.save);
    const want = (d && d.act) || location.hash.slice(1); G.go(CHAPTERS.some(([k]) => k === want) ? want : 'title', (d && d.data) || {});
    const b = $('#begin'); b.disabled = false; b.textContent = 'Begin'; $('#demo').hidden = false; if (d && d.demo && G.name !== 'title') { Demo.on = true; Demo.fresh(); document.body.classList.add('demo'); } requestAnimationFrame(G.frame);
  };
  try {
    if (!window.THREE) throw new Error('3D library did not load');
    G.boot(); In.init(); names($('#chapters')); names($('#menuchapters'), true);
    $('#begin').onclick = () => { A.init(); G.newSave(); G.fadeTo('owl'); };
    $('#demo').onclick = () => { A.init(); Demo.begin(); };
    $('#demoexit').onclick = () => { Demo.stop(); G.fadeTo('title'); };
    $('#sound').onclick = e => { A.init(); A.toggle(); e.currentTarget.blur(); }; $('#pause').onclick = () => G.pause(true);
    $('#menu').addEventListener('close', () => { if (G.paused) G.pause(false); });
    $('#menu').addEventListener('click', e => { const k = e.target.dataset.do; if (!k) return; const n = G.name; G.pause(false); if (k === 'restart') G.fadeTo(n); if (k === 'title') G.fadeTo('title'); });
    addEventListener('hashchange', () => { const k = location.hash.slice(1); if (CHAPTERS.some(c => c[0] === k)) G.fadeTo(k); });
    // a new version reloads the page: pick up at the same chapter
    const hot = window.claude && window.claude.hot;
    if (hot && hot.snapshot) hot.snapshot(() => ({ act: G.name, save: G.save, demo: Demo.on, data: G.name === 'owl' ? { skip: 1, cast: G.act.cast, clean: G.save.clean, eaten: G.save.eaten } : {} }));
    hot && hot.ready ? hot.ready(start) : start((hot && hot.data) || {});
  } catch (e) { console.error(e); const b = $('#begin'); b.textContent = 'This needs WebGL, which is not available here'; }
}
