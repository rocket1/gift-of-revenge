'use strict';
/* lab.js: a university laboratory. "No, I imagine they go back to, like, a university."
   Bench top is y=0, floor is y=-3.3. Used in daylight by the scientist and at night by the witch. */

const DOOR = v3(-7.4, -3.3, -6.9), WINDOW = v3(3.6, 3.2, -6.95);
const Lab = {
  ready: false,
  init() {
    if (Lab.ready) return; Lab.ready = true;
    const s = Lab.scene = new THREE.Scene(); s.background = new THREE.Color(0x0a1414);
    const m = mat({ rim: .1 }), W = [], F = -3.3, wood = 0x5b2e1c, dark = 0x3a1c12, q = (c, x, y, z, X, Y, Z, r = 0) => W.push(at(box(c, X, Y, Z), x, y, z, 0, r));
    // floor boards and back wall, with holes for the door and the arched window
    for (let i = 0; i < 16; i++) q(i % 2 ? 0x3d2417 : 0x46291a, -15 + i * 2, F - .1, 1, 1.96, .2, 18);
    const wall = 0x2f5a50, wz = -7.2; q(wall, -11.4, 2, wz, 5.4, 11, .5); q(wall, -2.35, 2, wz, 7.3, 11, .5); q(wall, -7.4, 5.4, wz, 2.8, 4.4, .5); q(wall, 9.8, 2, wz, 8, 11, .5); q(wall, 3.55, -1.6, wz, 4.6, 4, .5); q(wall, 3.55, 7, wz, 4.6, 1.2, .5);
    q(wall, -13.9, 2, 0, .4, 11, 16); q(wall, 13.9, 2, 0, .4, 11, 16);
    q(dark, 2, F + .9, wz + .3, 15.6, 1.8, .14); q(wood, 2, F + 1.85, wz + .34, 15.6, .16, .2); q(dark, -11.3, F + .9, wz + .3, 5.2, 1.8, .14);
    for (const x of [-6.05, -8.75]) q(wood, x, -.1, wz + .2, .26, 6.6, .5); q(wood, -7.4, 3.25, wz + .2, 3, .26, .5);
    for (const x of [1.25, 5.85]) q(wood, x, 3.3, wz + .24, .26, 6.2, .5); q(wood, 3.55, .3, wz + .3, 5, .24, .8); q(wood, 3.55, 6.35, wz + .24, 4.8, .26, .5);
    // bench
    q(0x1c2322, 0, -.14, .6, 15.4, .28, 7.4); q(wood, 0, -.5, .6, 15, .5, 7.1); for (const x of [-6.8, 0, 6.8]) q(dark, x, -2, .6, 1.1, 2.7, 6.6);
    // shelves of jars and bound theses
    for (let j = 0; j < 3; j++) { const y = 1.4 + j * 1.75; q(wood, 9.9, y, -6.5, 6.4, .14, 1); let x = 6.9; while (x < 12.9) { if (Math.random() < .68) { const h = rand(.85, 1.4), w = rand(.16, .34); q(pick([0x7d2b2b, 0x24544e, 0xb98a3c, 0x3b2a4a, 0xd8c79a, 0x1f3a4a]), x + w / 2, y + .07 + h / 2, -6.5, w - .02, h, .7); x += w; } else { W.push(at(cyl(0x9fc4b2, .26, .26, .75, 10), x + .32, y + .45, -6.4), at(cyl(0x3a2415, .22, .22, .14, 8), x + .32, y + .88, -6.4), at(ball(0xe7d9b0, .15, 1), x + .32, y + .35, -6.25)); x += .7; } } }
    s.add(mesh(merge(W), m)); s.children[0].receiveShadow = true;
    // chalkboard
    const cb = textPlane(4.6, 2.9, (x, w, h) => {
      x.fillStyle = '#1d3a33'; x.fillRect(0, 0, w, h); x.strokeStyle = x.fillStyle = '#e9e6d0'; x.lineWidth = 4; x.lineCap = 'round'; const f = k => `italic ${k}px "IM Fell DW Pica",Georgia,serif`;
      x.beginPath(); x.ellipse(120, 205, 62, 92, 0, 0, TAU); x.moveTo(74, 130); x.lineTo(62, 84); x.lineTo(104, 116); x.moveTo(166, 130); x.lineTo(178, 84); x.lineTo(136, 116); x.stroke(); for (const k of [-1, 1]) { x.beginPath(); x.arc(120 + k * 26, 158, 19, 0, TAU); x.stroke(); x.beginPath(); x.arc(120 + k * 26, 158, 6, 0, TAU); x.fill(); }
      x.beginPath(); x.moveTo(120, 205); x.bezierCurveTo(92, 240, 148, 250, 126, 284); x.stroke(); x.beginPath(); x.ellipse(228, 262, 30, 15, .2, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(150, 285); x.lineTo(190, 272); x.stroke(); x.font = f(25); x.fillText('pellet', 196, 306);
      x.font = f(40); x.fillText('What goes in', 282, 70); x.fillText('comes back up', 282, 112); x.font = f(25); x.fillText('20 pellets, 4 species', 284, 168); x.fillText('24 bones (see me after)', 284, 202); x.font = f(21); x.fillText('thesis due: last spring', 284, 262); x.strokeRect(6, 6, w - 12, h - 12);
    }); cb.position.set(-2.4, 3.2, -6.9); s.add(cb);
    // window: sky behind leaded panes, and two casements that can blow open
    Lab.sky = new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float k,t; void main(){ vec3 day=mix(vec3(.98,.74,.42),vec3(.42,.62,.66),u.y), ni=mix(vec3(.05,.17,.18),vec3(.006,.03,.045),u.y); float m=length((u-vec2(.46,.66))*vec2(1.,1.25)); ni+=vec3(1.,.95,.78)*(1.-smoothstep(.145,.15,m))+vec3(.2,.3,.25)*exp(-m*5.); float h=.16+.05*sin(u.x*9.)+.03*sin(u.x*31.); vec3 c=mix(day,ni,k); c*=mix(1.,.22,1.-smoothstep(h-.01,h+.01,u.y)); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' });
    const sky = mesh(new THREE.PlaneGeometry(7.6, 8), Lab.sky); sky.position.set(3.55, 3.4, -8.4); s.add(sky);
    Lab.sash = [-1, 1].map(k => { const g = group(), L = []; for (let i = 0; i < 3; i++) L.push(at(box(0x241812, .07, 5.8, .09), k * (-.1 - i * .98), 0, 0)); for (let j = 0; j < 6; j++) L.push(at(box(0x241812, 2.1, .07, .09), k * -1.08, -2.9 + j * 1.16, 0)); g.add(mesh(merge(L), m)); g.position.set(3.55 + k * 2.16, 3.32, -7); s.add(g); return g; });
    // door
    const d = Lab.door = group(), D = [at(box(0x6b3420, 2.5, 6.3, .18), 1.25, 3.15, 0)]; for (const y of [1.5, 4.5]) for (const x of [.7, 1.8]) D.push(at(box(0x4c2315, .8, y > 2 ? 2.3 : 2, .24), x, y, 0)); D.push(at(ball(0xe7b04a, .12, 1), 2.25, 3, .18), at(ball(0xe7b04a, .12, 1), 2.25, 3, -.18)); d.add(mesh(merge(D), m)); d.position.set(-8.65, -3.3, -7.05); s.add(d);
    const hall = mesh(new THREE.PlaneGeometry(12, 9), glowMat(0xffffff, { color: 0xa8dccb })); hall.position.set(-8.6, 0, -12.2); s.add(hall); Lab.hall = hall; hall.visible = false;
    // desk lamp, microscope, papers
    const P = [at(cyl(0xc79a3e, .5, .58, .14, 16), 0, .07, 0), at(cyl(0xc79a3e, .07, .07, 2.3, 8), 0, 1.2, 0), at(cyl(0x2f8a5c, .36, .85, .62, 18), 0, 2.45, .2, .25)]; const lamp = group(mesh(merge(P), m)); lamp.position.set(-6.6, 0, -.6); s.add(lamp); Lab.bulb = glow(0xffe3a0, 2.6, .8); Lab.bulb.position.set(-6.6, 2.1, -.2); s.add(Lab.bulb);
    const X = [at(box(0x2c3433, .9, .16, 1.1), 0, .08, 0), at(box(0x2c3433, .26, 1.5, .3), 0, .85, -.36), at(cyl(0xc79a3e, .15, .15, 1.1, 10), 0, 1.45, .1, .42), at(cyl(0x141a19, .18, .15, .3, 10), 0, 2, -.16, .42), at(box(0x2c3433, .7, .08, .7), 0, .62, .15)]; for (let i = 0; i < 9; i++) X.push(at(box(i % 3 ? 0xf2e8cf : 0xe2d4b0, 1.5, .05, 1.1), 1.9, .03 + i * .05, -.2, 0, rand(-.16, .16))); const mi = mesh(merge(X), m); mi.position.set(5.1, 0, 2.5); mi.scale.setScalar(.8); mi.castShadow = true; s.add(mi); Lab.scope = mi;
    // lights
    Lab.amb = new THREE.HemisphereLight(0xffe2b8, 0x2a3a34, 1.3); s.add(Lab.amb);
    const key = Lab.key = new THREE.SpotLight(0xffe0ac, 330, 30, .78, .6, 1.7); key.position.set(-5.2, 9.5, 7.5); key.target.position.set(.4, 0, .4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 5; s.add(key, key.target);
    const mo = Lab.moon = new THREE.SpotLight(0xbfeee0, 0, 34, .55, .5, 1.3); mo.position.set(6.5, 10.5, -13); mo.target.position.set(-.6, -.5, 1.5); s.add(mo, mo.target);
    Lab.doorLight = new THREE.PointLight(0xd4f0e2, 0, 15, 1.4); Lab.doorLight.position.set(-7.4, .6, -7.9); s.add(Lab.doorLight);
    Lab.fireLight = new THREE.PointLight(0xff5d5d, 0, 13, 1.5); s.add(Lab.fireLight);
    Lab.bits = new Bits(s, 260);
  },
  /* k: 0 day .. 1 night */
  night(k) {
    Lab.sky.uniforms.k.value = k; Lab.amb.intensity = lerp(1.3, .5, k); Lab.amb.color.set(0xffe2b8).lerp(new THREE.Color(0x6fb0b8), k); Lab.key.intensity = lerp(330, 0, smooth(0, .6, k)); Lab.bulb.material.opacity = .8 * (1 - smooth(0, .5, k)); Lab.moon.intensity = lerp(0, 420, k);
  },
  enter() { Lab.init(); Lab.door.rotation.y = 0; Lab.sash.forEach(s => s.rotation.y = 0); Lab.hall.visible = false; Lab.doorLight.intensity = Lab.fireLight.intensity = 0; Lab.night(0); },
  /* the four specimen mounts; two rows on narrow screens */
  mounts(narrow) {
    return narrow ? { mouse: [-2.6, 2.7, -2.9], gopher: [2.1, 2.7, -2.9], rabbit: [-2.7, 0, -1.3], raccoon: [2.0, 0, -1.3] } : { mouse: [-5.15, 0, -1.7], gopher: [-2.2, 0, -1.9], rabbit: [1.0, 0, -1.9], raccoon: [5, 0, -1.7] };
  },
  makeStand(kind) {
    const S = SPEC[kind], L = S.lab, g = group(), len = (S.len + S.sk[0] + Math.min(S.tail, .7)) * L * .5; g.add(mesh(merge([at(box(0x6b3a20, len * 2, .16, 1.15), 0, .08, 0), at(box(0x8a4c2b, len * 1.92, .1, 1), 0, .2, 0), at(box(0xe7c66a, .9, .05, .03), 0, .1, .59)]), mat({ rim: .15 })), mesh(merge([at(cyl(0xc79a3e, .025, .025, S.h * L + .3, 6), S.len * L * .22, .25 + S.h * L * .5, 0), at(cyl(0xc79a3e, .025, .025, S.h * L + .3, 6), -S.len * L * .3, .25 + S.h * L * .5, 0)]), mat({ rim: .3 })));
    g.children.forEach(c => { c.castShadow = c.receiveShadow = true; }); return { g, kind, half: len, off: (Math.min(S.tail, .7) - S.sk[0]) * L * .25 };
  }
};
