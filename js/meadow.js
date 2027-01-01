'use strict';
/* meadow.js: the field at night. Shared by the title, the owl's chapter and the skeletons' chapter.
   The grass is one instanced draw: it bends for the wind and for anything moving through it. */

const gy = (x, z) => smooth(6, 30, Math.hypot(x, z)) * (.8 * Math.sin(x * .055 + 1.3) * Math.cos(z * .047) + .35 * Math.sin(x * .13 + z * .11));
const MOON = new THREE.Vector3(-.36, .40, -.84).normalize();
const PERCH = v3(3.2, 8.95, 4.4), CAMP = v3(18, 0, -5);
const PUSH = 16, RINGS = 12, CLEAR = 4;

const FIELD_GLSL = `
uniform float uT; uniform vec4 uPush[${PUSH}]; uniform vec4 uRing[${RINGS}]; uniform vec4 uMark; uniform vec3 uMarkC; uniform vec4 uClear[${CLEAR}]; uniform vec3 uFogC; uniform float uFogD; uniform vec4 uShade;
float gyF(vec2 p){ return smoothstep(6.,30.,length(p))*(.8*sin(p.x*.055+1.3)*cos(p.y*.047)+.35*sin(p.x*.13+p.y*.11)); }
float gust(vec2 p){ float a=sin(p.x*.17+p.y*.09-uT*1.25)+sin(p.x*.07-p.y*.21-uT*.8+1.7)+.6*sin(p.x*.41+p.y*.33-uT*2.1); return a/2.6; }
float openness(vec2 p){ float k=0.; for(int i=0;i<${CLEAR};i++) k=max(k,1.-smoothstep(uClear[i].z*.72,uClear[i].z,length(p-uClear[i].xy))); return k; }
vec3 marks(vec2 p){ vec3 c=vec3(0.);
  for(int i=0;i<${RINGS};i++){ float d=abs(length(p-uRing[i].xy)-uRing[i].z); c+=vec3(.95,.9,.72)*uRing[i].w*(1.-smoothstep(0.,.55,d)); }
  float m=length(p-uMark.xy); c+=uMarkC*uMark.w*((1.-smoothstep(0.,.32,abs(m-uMark.z)))+.22*(1.-smoothstep(uMark.z*.5,uMark.z,m))); return c; }
float shade(vec2 p){ return 1.-uShade.w*(1.-smoothstep(uShade.z*.45,uShade.z,length(p-uShade.xy))); }
`;

const M = window.M = {
  ready: false, pushN: 0, rings: [], size: 70,
  init() {
    if (M.ready) return; M.ready = true;
    const s = M.scene = new THREE.Scene(); M.fog = new THREE.Color(0x15393c); s.fog = new THREE.FogExp2(M.fog, .0135);
    const v4s = n => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 1, 0));
    const U = M.U = { uT: { value: 0 }, uC: { value: new THREE.Vector2() }, uS: { value: 70 }, uH: { value: 1 }, uW: { value: .08 }, uPush: { value: v4s(PUSH) }, uRing: { value: v4s(RINGS) }, uMark: { value: new THREE.Vector4(0, 0, 1, 0) }, uMarkC: { value: new THREE.Color(0xf4ead0) }, uClear: { value: [new THREE.Vector4(1, 2, 7.5, 0), new THREE.Vector4(CAMP.x, CAMP.z, 7, 0), new THREE.Vector4(0, 0, .1, 0), new THREE.Vector4(0, 0, .1, 0)] }, uFogC: { value: M.fog }, uFogD: { value: .0135 }, uShade: { value: new THREE.Vector4(0, 0, 1, 0) },
      cBase: { value: new THREE.Color(0x0b2b27) }, cTip: { value: new THREE.Color(0x3f8570) }, cLit: { value: new THREE.Color(0xa8dcc0) }, cDry: { value: new THREE.Color(0xa8b078) } };
    s.add(new THREE.HemisphereLight(0x86b0aa, 0x1c2a22, 1.5));
    const sun = M.moonLight = new THREE.DirectionalLight(0xcdeee2, 2.1); sun.position.copy(MOON).multiplyScalar(50); s.add(sun);
    const front = new THREE.DirectionalLight(0xe6dcc4, 1.15); front.position.set(.5, .6, 1); s.add(front);
    M.sky(); M.ground(); M.makeGrass(84000); M.trees(); M.makeTree(); M.makeCamp();
    M.bits = new Bits(s, 340);
    // fireflies and mist
    const n = 70, fp = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rand(TAU), r = rand(6, 46); fp[i * 3] = Math.cos(a) * r; fp[i * 3 + 1] = rand(.5, 2.6); fp[i * 3 + 2] = Math.sin(a) * r; }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
    M.flies = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xffe79a, size: .22, map: glowTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); M.fliesHome = fp.slice(); s.add(M.flies);
    M.mist = []; for (let i = 0; i < 12; i++) { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0x8fc9c0, opacity: .05, transparent: true, depthWrite: false, fog: false })); const a = i / 12 * TAU, r = rand(20, 48); p.position.set(Math.cos(a) * r, rand(1, 2.5), Math.sin(a) * r); p.scale.set(rand(26, 44), rand(4, 7), 1); s.add(p); M.mist.push(p); }
  },
  enter(o = {}) {
    M.init(); M.size = o.size || 70; M.U.uS.value = M.size; M.U.uH.value = o.h || 1; M.U.uW.value = o.w || .084; M.rings.length = 0; M.U.uMark.value.w = 0; M.U.uShade.value.w = 0;
    MOON.set(...(o.moon || [-.36, .40, -.84])).normalize(); M.moonLight.position.copy(MOON).multiplyScalar(50);
    M.tree.rotation.set(0, 0, 0); M.tree.quaternion.identity(); M.tree.position.set(0, 0, 0); M.tree.visible = true; M.dawn(o.dawn || 0);
  },
  sky() {
    const m = M.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uMoon: { value: MOON }, uT: M.U.uT, uDawn: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }',
      fragmentShader: `varying vec3 d; uniform vec3 uMoon; uniform float uT,uDawn;
        float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        float fbm(vec2 p){ return n(p)*.5+n(p*2.1+3.)*.28+n(p*4.3+7.)*.15+n(p*8.7)*.07; }
        void main(){ vec3 v=normalize(d); float y=clamp(v.y,0.,1.);
          vec3 lo=mix(vec3(.030,.125,.135),vec3(.86,.42,.26),uDawn), mi=mix(vec3(.010,.055,.072),vec3(.30,.33,.38),uDawn), hi=mix(vec3(.002,.014,.024),vec3(.05,.13,.21),uDawn);
          vec3 c=mix(lo,mi,smoothstep(0.,.28,y)); c=mix(c,hi,smoothstep(.2,.85,y));
          vec2 sp=vec2(atan(v.x,-v.z)*38.,v.y*46.); vec2 ce=floor(sp), fr=fract(sp)-.5; float r=h(ce);
          float st=step(.93,r)*smoothstep(.16,0.,length(fr-vec2(h(ce+3.)-.5,h(ce+5.)-.5)*.6))*(.55+.45*sin(uT*2.+r*900.)); c+=st*vec3(.85,.95,.88)*smoothstep(.04,.3,y)*(1.-uDawn);
          float cs=dot(v,normalize(uMoon)), a=acos(clamp(cs,-1.,1.)), R=.118;
          c+=vec3(.20,.34,.30)*exp(-a*5.5)*.9*(1.-uDawn*.7); c+=vec3(.7,.75,.6)*exp(-a*17.)*.22;
          float cl=fbm(v.xz/(v.y+.22)*vec2(1.1,2.3)+vec2(uT*.008,3.)); cl=smoothstep(.48,.8,cl)*smoothstep(.02,.16,y)*(1.-smoothstep(.45,.75,y));
          vec3 U=normalize(cross(uMoon,vec3(0,1,0))), W=cross(U,uMoon); vec2 q=vec2(dot(v,U),dot(v,W))/sin(R);
          float cr=fbm(q*1.9+4.); float disc=1.-smoothstep(R-.0022,R,a); vec3 mc=mix(vec3(1.,.95,.79),vec3(.70,.69,.58),smoothstep(.42,.66,cr))*(.86+.14*sqrt(max(0.,1.-dot(q,q)))); 
          c=mix(c,mc*mix(1.,.8,uDawn),disc*(1.-uDawn*.55)); c=mix(c,mix(vec3(.05,.12,.13)+vec3(.5,.55,.45)*exp(-a*5.),vec3(1.,.62,.42),uDawn),cl*.55);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }` });
    M.dome = mesh(new THREE.SphereGeometry(380, 40, 24), m); M.dome.frustumCulled = false; M.dome.renderOrder = -1; M.scene.add(M.dome);
  },
  ground() {
    const g = new THREE.PlaneGeometry(340, 340, 120, 120); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getX(i), p.getZ(i)) - .02);
    M.scene.add(mesh(g, new THREE.ShaderMaterial({ uniforms: M.U, vertexShader: 'varying vec3 w; varying float f; void main(){ w=position; vec4 m=modelViewMatrix*vec4(position,1.); f=-m.z; gl_Position=projectionMatrix*m; }',
      fragmentShader: FIELD_GLSL + `varying vec3 w; varying float f; uniform vec3 cBase,cTip,cLit,cDry;
        float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q); return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y); }
        void main(){ vec2 p=w.xz; float g=gust(p)*.5+.5; float t=n(p*3.1)*.5+n(p*9.)*.35+n(p*.35)*.5; vec3 c=mix(cBase,cTip,.24+.44*t*(.5+.5*g)); c=mix(c,cLit,.06+.10*g*g);
          float o=openness(p); c=mix(c,mix(cDry*.34,cDry*.62,t),o*.85);
          float s=1.; for(int i=0;i<${PUSH};i++) s*=1.-.6*uPush[i].w*o*(1.-smoothstep(.1,uPush[i].z*.7,length(p-uPush[i].xy)));
          c*=s*shade(p); c+=marks(p)*.8; c=mix(c,uFogC,1.-exp(-f*f*uFogD*uFogD)); gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })));
  },
  makeGrass(n) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -.86, .36, 0, .86, .36, 0, -.6, .7, 0, .6, .7, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6]);
    const a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute('aI', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    M.grass = mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: M.U,
      vertexShader: FIELD_GLSL + `attribute vec4 aI; uniform vec2 uC; uniform float uS,uH,uW; uniform vec3 cBase,cTip,cLit,cDry; varying vec3 vC;
        void main(){ vec2 p=(aI.xy-.5)*uS; p=uC+mod(p-uC+uS*.5,uS)-uS*.5; float k=position.y;
          float edge=1.-smoothstep(.40,.5,length(p-uC)/uS), o=openness(p);
          float H=(.62+.75*aI.z)*uH*edge*mix(1.,.13,o); float ang=aI.w*6.283, g=gust(p);
          vec2 lean=vec2(cos(ang*3.),sin(ang*5.))*.28+vec2(.42,.2)*(g*.55+.25)+.06*vec2(sin(uT*3.+aI.z*40.),cos(uT*2.6+aI.w*30.));
          float fl=0.; for(int i=0;i<${PUSH};i++){ vec2 d=p-uPush[i].xy; float l=length(d), f=(1.-smoothstep(uPush[i].z*.25,uPush[i].z,l))*uPush[i].w; lean+=d/(l+.05)*f*1.5; fl=max(fl,f); }
          H*=1.-.5*fl; float w=uW*(.8+.5*aI.z); vec2 side=vec2(cos(ang),sin(ang));
          vec2 xz=p+side*position.x*w+lean*k*k*H*.85; float y=gyF(p)+k*H*(1.-.22*min(1.5,dot(lean,lean)));
          vec4 mv=viewMatrix*vec4(xz.x,y,xz.y,1.); gl_Position=projectionMatrix*mv;
          float lit=smoothstep(.1,1.,g*.5+.5); vec3 c=mix(cBase,cTip,k*(.55+.5*aI.z)); c=mix(c,cLit,k*k*(.10+.34*lit)*(.5+.7*aI.w)); c=mix(c,cDry,step(.9,aI.w)*k*.5); c=mix(c,cDry*.5,o*.6);
          vec3 gc=mix(cBase,cTip,.44+.2*g); gc=mix(gc,cLit,.08+.06*g); c*=(.55+.45*k); c=mix(gc,c,smoothstep(.49,.27,length(p-uC)/uS)); c*=shade(p); c+=marks(p)*(.15+.85*k); float f=-mv.z; vC=mix(c,uFogC,1.-exp(-f*f*uFogD*uFogD)); }`,
      fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    M.grass.frustumCulled = false; M.scene.add(M.grass);
  },
  trees() {
    const L = []; for (let i = 0; i < 190; i++) { const a = i / 190 * TAU + rand(.03), r = rand(82, 118), h = rand(9, 21), x = Math.cos(a) * r, z = Math.sin(a) * r; for (let j = 0; j < 3; j++) L.push(at(cone(0x0a2424, h * (.25 - j * .055), h * .52, 6), x, h * (.28 + j * .25), z, rand(.05), rand(3), rand(.05))); }
    M.scene.add(mesh(merge(L), mat({ rim: .12 })));
    const H = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; H.push(at(ball(0x0c2a2c, 1, 2), Math.cos(a) * 165, -6, Math.sin(a) * 165, 0, rand(3), 0, rand(40, 62), rand(16, 30), rand(30, 46))); }
    M.scene.add(mesh(merge(H), mat({ rim: 0, flat: false })));
  },
  makeTree() { // the owl's dead tree
    const B = 0x4d4137, t = M.tree = group(), L = [tube(B, [[0, -.5, 0], [.15, 2.4, .1], [-.2, 5, .25], [.1, 7.6, .1], [-.35, 10.4, -.3], [-.9, 13.2, -.7]], 1.05, .16, 16, 9)];
    const br = (p, r0, r1 = .04) => L.push(tube(0x5a4c40, p, r0, r1, 10, 6));
    br([[0, 7.2, .1], [1.1, 7.9, 1.5], [2.3, 8.45, 3.2], [3.3, 8.5, 4.5], [4.5, 8.3, 5.9]], .36, .07); br([[1.5, 8.1, 2.1], [2.4, 9.3, 1.6], [2.7, 10.6, 1.2]], .13, .02);
    br([[-.1, 5.6, .2], [-1.7, 6.8, .5], [-3.1, 8.8, .2], [-3.6, 10.9, -.4]], .33); br([[-2.2, 7.4, .4], [-3.7, 7.7, 1.2], [-5, 8.6, 1.5]], .15, .03);
    br([[.1, 8.9, 0], [1.2, 10.4, -.9], [2, 12.1, -1.2]], .24); br([[1.2, 10.4, -.9], [2.5, 10.9, -1.8], [3.4, 12, -2]], .12, .02); br([[-.4, 10.8, -.3], [-1.9, 12, .3], [-2.5, 13.8, .5]], .18, .02); br([[0, 4.3, .2], [1, 4.7, -.8], [1.6, 5.9, -1.4]], .2, .05);
    for (const [x, z, r] of [[-2.7, 1.5, .36], [2.2, 2.2, .38], [-.4, 3.1, .34], [2.4, -1.4, .3], [-2, -1.9, .3]]) L.push(tube(B, [[0, .95, 0], [x * .35, .62, z * .35], [x * .72, .2, z * .72], [x * 1.08, -.25, z * 1.08]], r * 1.25, r * .4, 8, 6));
    t.add(mesh(merge(L), mat({ rim: .6, flat: true }))); M.scene.add(t);
  },
  makeCamp() { // the scientists' camp
    const c = M.camp = group(), L = []; c.position.set(CAMP.x, gy(CAMP.x, CAMP.z), CAMP.z); const q = (x, y, z, X, Y, Z, col) => L.push(at(box(col, X, Y, Z), x, y, z));
    const tent = new THREE.BufferGeometry(), a = [-2.6, 0, 2.4], b = [2.6, 0, 2.4], ap = [0, 4.9, 2.1], d = [-2.6, 0, -2.4], e = [2.6, 0, -2.4], f = [0, 4.9, -2.1], a2 = [-.75, 0, 2.5], b2 = [.75, 0, 2.5];
    const T = [...a, ...a2, ...ap, ...b2, ...b, ...ap, ...a, ...ap, ...d, ...ap, ...f, ...d, ...b, ...e, ...ap, ...ap, ...e, ...f, ...d, ...f, ...e]; tent.setAttribute('position', new THREE.BufferAttribute(new Float32Array(T), 3)); tent.computeVertexNormals();
    const tm = mesh(paint(tent, 0xc7a25c), mat({ side: THREE.DoubleSide, rim: .4, emissive: 0x5a3208, emissiveIntensity: .7 })); tm.position.set(.5, 0, -1.8); c.add(tm);
    const inside = mesh(new THREE.PlaneGeometry(1.7, 3.4), glowMat(0xffb95e)); inside.position.set(.5, 1.5, .25); c.add(inside);
    q(4.4, 1.55, .6, 2.6, .12, 1.3, 0x7a5a38); for (const x of [-1, 1]) for (const z of [-1, 1]) q(4.4 + x * 1.15, .75, .6 + z * .5, .12, 1.5, .12, 0x5b4128);
    q(4, 1.85, .6, .7, .5, .5, 0xf0e8d2); q(5, 1.7, .5, .5, .12, .7, 0x8c2f2c); q(-4.4, .03, 3, .16, 3.9, .16, 0x5b4128); q(-4.4, 2.4, 3.06, 2.3, 1, .1, 0xe9dcb8);
    c.add(mesh(merge(L), mat({ rim: .45 })));
    const sign = textPlane(2.2, .92, (x, w, h) => { x.fillStyle = '#ecdfbb'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a2016'; x.font = `italic ${h * .32}px "IM Fell DW Pica",Georgia,serif`; x.textAlign = 'center'; x.fillText('University', w / 2, h * .42); x.fillText('pellet survey', w / 2, h * .8); }); sign.position.set(-4.4, 2.4, 3.13); c.add(sign);
    const lan = group(mesh(merge([at(cyl(0x2c2018, .2, .24, .12), 0, .06, 0), at(cyl(0x2c2018, .2, .14, .14), 0, .68, 0)]), mat()), at2(mesh(cyl(0, .15, .15, .46), glowMat(0xffd88a)), 0, .36, 0)); lan.position.set(4.9, 1.62, .9); c.add(lan);
    const gl = glow(0xffb457, 4.2, .75); gl.position.set(4.9, 2.1, 1); c.add(gl); const gl2 = glow(0xff9a3d, 8, .28); gl2.position.set(.5, 2, 1); c.add(gl2);
    const pl = new THREE.PointLight(0xffb060, 46, 17, 1.7); pl.position.set(3.4, 3, 3); c.add(pl); M.scene.add(c);
  },
  dawn(k) { M.skyM.uniforms.uDawn.value = k; M.fog.set(0x15393c).lerp(new THREE.Color(0xa06a58), k * .8); M.scene.fog.color.copy(M.fog); M.moonLight.color.set(0xcdeee2).lerp(new THREE.Color(0xffc79a), k); },
  push(x, z, r, w = 1) { if (M.pushN < PUSH) M.U.uPush.value[M.pushN++].set(x, z, r, w); },
  ring(x, z, a = .6, v = 5, max = 4.5) { if (M.rings.length >= RINGS) M.rings.shift(); M.rings.push({ x, z, r: .2, a, a0: a, v, max }); },
  mark(x, z, r, a, c) { M.U.uMark.value.set(x, z, r, a); if (c) M.U.uMarkC.value.set(c); },
  shade(x, z, r, a) { M.U.uShade.value.set(x, z, r, a); },
  openness(x, z) { let k = 0; for (const c of M.U.uClear.value) k = Math.max(k, 1 - smooth(c.z * .72, c.z, Math.hypot(x - c.x, z - c.y))); return k; },
  update(dt, x, z, cam) {
    const U = M.U; U.uT.value = G.t; U.uC.value.set(x, z); for (let i = M.pushN; i < PUSH; i++) U.uPush.value[i].w = 0; M.pushN = 0;
    for (const r of M.rings) { r.r += r.v * dt; r.a = r.a0 * (1 - r.r / r.max); } M.rings = M.rings.filter(r => r.a > 0);
    U.uRing.value.forEach((u, i) => { const r = M.rings[i]; r ? u.set(r.x, r.z, r.r, r.a) : u.w = 0; });
    M.dome.position.copy(cam.position); M.bits.update(dt);
    const p = M.flies.geometry.attributes.position, h = M.fliesHome; for (let i = 0; i < p.count; i++) p.setXYZ(i, h[i * 3] + Math.sin(G.t * .5 + i) * 1.6, h[i * 3 + 1] + Math.sin(G.t * .8 + i * 2) * .5, h[i * 3 + 2] + Math.cos(G.t * .4 + i * 3) * 1.6); p.needsUpdate = true;
    M.flies.material.opacity = .65 + Math.sin(G.t * 1.7) * .3; M.mist.forEach((m, i) => { m.position.x += dt * (.3 + i % 3 * .15); if (m.position.x > 56) m.position.x = -56; });
  }
};
