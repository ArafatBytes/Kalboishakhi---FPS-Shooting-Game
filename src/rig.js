// Characters: skinned avatars driven by motion capture, inverse kinematics and a ragdoll.
// All pose maths happens in character space: x right, y up, -z forward, metres.
import * as THREE from 'three';
import { A } from './assets.js';
import { U, INS } from './world.js';
import { YARD, layerOf } from './level.js';
import { GUNS } from './guns.js';
import { bladeParts } from './enemies.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------------------------------------------------------------- materials
// Lighting: the baked room light as soft fill, plus the two strongest lamps at the character's position as real directional lights.
export const SKY = { rain: true }; // the menu's rain switch: dry clothes when off
export const newLight = () => ({ uKd: { value: [V(0, 1, 0), V(0, 1, 0)] }, uKc: { value: [V(), V()] }, uWet: { value: 0 }, uFill: { value: 1 } });
const PACKED = `{ float gls=texture2D(normalMap,vNormalMapUv).b; roughnessFactor=mix(uRo.x,uRo.y,gls); }`;

export function heroMat(o, light, { packed = false, skin = 0, ro = [.92, .42] } = {}) {
  const m = new THREE.MeshStandardMaterial({ envMap: A.env, envMapIntensity: .5, ...o }); m.userData.hero = true;
  const own = { uRo: { value: new THREE.Vector2(...ro) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, light, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP; uniform sampler2D uLM; uniform vec4 uR; uniform float uFlash,uNV,uWet,uFill,uT; uniform vec3 uKd[2],uKc[2]; uniform vec2 uRo;
vec4 lm(vec2 p){ vec2 u=(p-uR.xy)/uR.zw; u.y=(u.y+clamp(floor((vWP.y+.15)/3.6),0.,2.))/3.; vec4 t=texture2D(uLM,u); t.rgb*=t.rgb*2.5; return t; }
${INS}
float hh(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float hn(vec2 p){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q); return mix(mix(hh(i),hh(i+vec2(1,0)),q.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),q.x),q.y); }`);
    if (packed) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + PACKED).replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace(/mapN\.xy \*= normalScale;/g, 'mapN.xy*=normalScale; mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));'));
    if (packed) f = f.replace('#include <lights_physical_fragment>', `{ vec2 q=vNormalMapUv*${skin ? '210.' : '340.'}; float fw=max(length(dFdx(q)),length(dFdy(q))),k=smoothstep(1.1,.25,fw); if(k>0.){ float hgt=${skin ? '(hn(q)*.6+hn(q*2.3+7.)*.4)' : '(sin(q.x*3.1416)*sin(q.y*3.1416)*.32+hn(q*.45)*.5)'}; vec2 dh=vec2(dFdx(hgt),dFdy(hgt)); vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gd=sign(dt)*(dh.x*r1+dh.y*r2); normal=normalize(abs(dt)*normal-gd*k*${skin ? '.00042' : '.00055'}); diffuseColor.rgb*=1.+(hgt-.5)*${skin ? '.10' : '.16'}*k; }
 if(uWet>.01){ float b=smoothstep(.72,.8,hn(vNormalMapUv*vec2(150.,90.)+vec2(0.,uT*.6))); roughnessFactor=mix(roughnessFactor,.12,b*uWet*.8); } }\n#include <lights_physical_fragment>`);
    f = f.replace('#include <lights_physical_fragment>', 'roughnessFactor*=mix(1.,.62,uWet); diffuseColor.rgb*=mix(1.,.8,uWet);\n#include <lights_physical_fragment>')
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
{ IncidentLight kl; kl.visible=true; vec3 wN=inverseTransformDirection(normal,viewMatrix);
  for(int i=0;i<2;i++){ kl.direction=normalize((viewMatrix*vec4(uKd[i],0.)).xyz); float sh=smoothstep(-.35,.55,uKd[i].y+wN.y*.35+.25); kl.color=uKc[i]*3.14159*sh;
    RE_Direct(kl,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
    ${skin ? `float nl=dot(normal,kl.direction); reflectedLight.directDiffuse+=diffuseColor.rgb*uKc[i]*vec3(.16,.06,.035)*smoothstep(-.45,.1,nl)*(1.-smoothstep(.1,.6,nl));` : ''} } }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ vec3 wN=inverseTransformDirection(normal,viewMatrix); vec2 p=vWP.xz+wN.xz*.35; vec3 c=lm(p).rgb; float up=max(wN.y,0.),dn=max(-wN.y,0.);
  bool outd=!ins(vWP,.05);
  if(outd) c+=vec3(.5,.62,.85)*uFlash*(.35+.65*up);
  c+=vec3(.42)*uNV*(.55+.45*up);
  float g=smoothstep(-.1,1.1,vWP.y-3.6*clamp(floor((vWP.y+.15)/3.6),0.,2.)); vec3 fill=c*(.62+.4*up-.14*dn)*mix(.62,1.,g)*uFill;
  float rim=pow(1.-saturate(dot(normal,geometryViewDir)),3.); fill+=c*rim*.26;
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*fill; }`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `hero${packed}${skin}`; return m;
}

// Finds the lamps that really reach a point, using the baked visibility of each lamp.
export function lightHere(L, x, y, z, light, brown = 1) {
  let a = null, b = null; const F = layerOf(y - 1.3), S = L.ls, i = Math.floor((x - YARD.x0) / S), j = Math.floor((z - YARD.z0) / S);
  for (const s of L.sources) {
    if (s.f !== F) continue; const u = i - s.i0, v = j - s.j0; if (u < 0 || v < 0 || u >= s.w || v >= s.h) continue; const k = s.dead ? 0 : s.buf[v * s.w + u] * (s.powered ? (L.power ? brown : 0) : 1); if (k < .004) continue;
    if (!a || k > a.k) { b = a; a = { k, s }; } else if (!b || k > b.k) b = { k, s };
  }
  let tot = 0; [a, b].forEach((q, n) => {
    const d = light.uKd.value[n], c = light.uKc.value[n]; if (!q) { c.multiplyScalar(.6); return; }
    d.lerp(_a.set(q.s.x - x, Math.max(.2, q.s.y - y), q.s.z - z).normalize(), .5).normalize(); c.lerp(_a.set(q.s.c[0], q.s.c[1], q.s.c[2]).multiplyScalar(q.k * 1.12), .5); tot += q.k;
  });
  const inside = L.inside(x, z, y - 1.3); light.uWet.value += ((inside || !SKY.rain ? 0 : 1) - light.uWet.value) * .08; return clamp(.05 + tot * .75, .05, .95);
}
const _a = V(), _b = V(), _c = V(), _d = V(), _q = Q(), _r = Q();

// ---------------------------------------------------------------- weapons
export const GUN_FIT = {
  kr7: { muzzle: [0, .045, -.58], sight: .122, fore: [0, .012, -.232], grip: [0, -.048, .02], optic: -.05, eject: [.018, .046, -.08], len: .58 },
  mp: { muzzle: [0, .045, -.41], sight: .122, fore: [0, .0, -.236], grip: [0, -.048, .02], optic: -.055, eject: [.02, .05, -.075], len: .42 },
  dhol: { muzzle: [0, .053, -.625], sight: .0785, fore: [0, .002, -.275], grip: [0, -.04, .045], eject: [.02, .047, -.07], len: .63 },
  s9: { muzzle: [0, .05, -.108], sight: .0655, fore: [-.014, -.058, -.004], grip: [0, -.034, .012], eject: [.012, .05, -.02], len: .12, pistol: true },
};
export function makeGun(k, first = false, light = newLight()) {
  if (k === 'da') { const g = new THREE.Group(), [b, w] = bladeParts(); g.add(b, w); g.userData = { k: 'da', blade: true, parts: {}, light, mats: [b.material], muzzle: V(0, 0, -.4), sight: .06, fore: V(0, 0, .03), grip: V(0, 0, .02), eject: V(), pistol: true, kick: 0 }; return g; } k = GUNS[k]?.mesh || k;
  const { head, geo } = A.mesh[k], g = new THREE.Group(), T = A.tex, parts = {}, f = GUN_FIT[k];
  const m = heroMat({ map: T[k + '_c'], normalMap: T[k + '_n'], roughnessMap: T[k + '_o'], metalnessMap: T[k + '_o'], roughness: 1, metalness: 1, envMapIntensity: 1 }, light);
  for (const [n, [st, c]] of Object.entries(head.parts)) {
    if (n.startsWith('l_') === first) continue; const q = new THREE.BufferGeometry(); for (const a in geo.attributes) q.setAttribute(a, geo.attributes[a]); q.setIndex(geo.index); q.setDrawRange(st, c); q.boundingSphere = new THREE.Sphere(V(0, 0, -.15), .6); q.userData.shared = true;
    const o = new THREE.Mesh(q, m); o.castShadow = !first; if (!first) o.layers.enable(1); o.receiveShadow = true; g.add(o); parts[n.replace('l_', '')] = o;
  }
  if (f.optic != null) {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(.0325, .029), new THREE.MeshBasicMaterial({ color: 0x3a7f8a, transparent: true, opacity: .09, depthWrite: false })); gl.position.set(0, f.sight, f.optic - .024); g.add(gl);
    if (first) { const d = new THREE.Mesh(new THREE.CircleGeometry(.0009, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, .1, .04), depthTest: false, transparent: true })); d.position.set(0, f.sight, f.optic - .02); d.renderOrder = 5; g.add(d); g.userData.dot = d; }
  }
  if (k === 'dhol' && parts.mag) parts.mag.visible = false;
  g.userData = { ...g.userData, k, parts, light, mats: [m], muzzle: V(...f.muzzle), sight: f.sight, fore: V(...f.fore), grip: V(...f.grip), eject: V(...f.eject), pistol: !!f.pistol, kick: 0 }; return g;
}
// Cycles the action: bolt, slide or pump.
export function gunAction(g, dt) {
  const u = g.userData, p = u.parts; u.t = (u.t ?? 9) + dt; if (!p.bolt) return 0;
  if (u.k === 'dhol') { const t = u.t - .22, z = t > 0 && t < .42 ? Math.sin(t / .42 * Math.PI) * .085 : 0; p.bolt.position.z = z; return z; }
  const L = u.k === 's9' ? .034 : .045, D = u.k === 's9' ? .085 : .06; p.bolt.position.z = u.empty ? L * .9 : u.t < D ? Math.sin(u.t / D * Math.PI) * L : 0; if (p.trigger) p.trigger.position.z = u.t < .09 ? .003 : 0; return 0;
}

// ---------------------------------------------------------------- skeleton data shared by every copy of an avatar
export const SKINS = { blue: ['cop1', 'cop2', 'cop3'], red: ['red1', 'red2', 'red3', 'red4', 'red5', 'red6', 'red8'], civ: ['civ1', 'civ2', 'civ3', 'civ4'] };
const DEF = {};
// Rounds a model off: every triangle becomes four, and the new points are lifted onto the curve the normals describe (Phong tessellation),
// so heads, shoulders and hands lose their corners up close. Bone weights and face shapes are carried over.
function smooth(g) {
  const P = g.attributes.position, N = g.attributes.normal, I = g.index.array, n = P.count, key = i => Math.round(P.getX(i) * 2e4) + '_' + Math.round(P.getY(i) * 2e4) + '_' + Math.round(P.getZ(i) * 2e4), W = new Map(), wn = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const k = key(i); let a = W.get(k); if (!a) W.set(k, a = [0, 0, 0, []]); a[0] += N.getX(i); a[1] += N.getY(i); a[2] += N.getZ(i); a[3].push(i); } for (const a of W.values()) { const l = Math.hypot(a[0], a[1], a[2]) || 1; for (const i of a[3]) wn.set([a[0] / l, a[1] / l, a[2] / l], i * 3); } // one shared normal per point, so seams stay closed
  const E = new Map(), A = [], B = []; const mid = (a, b) => { const k = a < b ? a * n + b : b * n + a; let m = E.get(k); if (m == null) { m = n + A.length; E.set(k, m); A.push(a); B.push(b); } return m; }, J = new Uint32Array(I.length * 4);
  for (let t = 0, o = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2], x = mid(a, b), y = mid(b, c), z = mid(c, a); J.set([a, x, z, x, b, y, z, y, c, x, y, z], o); o += 12; }
  const T = n + A.length, q = new THREE.BufferGeometry(), blend = (at, C, f) => { const s = at.itemSize, a = new C(T * s); a.set(at.array); for (let i = 0; i < A.length; i++) for (let c = 0; c < s; c++) a[(n + i) * s + c] = f(at.array[A[i] * s + c], at.array[B[i] * s + c]); return a; };
  const pos = blend(P, Float32Array, (a, b) => (a + b) / 2); for (let i = 0; i < A.length; i++) { const a = A[i], b = B[i], o = (n + i) * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2]; let sx = 0, sy = 0, sz = 0; for (const v of [a, b]) { const d = (x - P.getX(v)) * wn[v * 3] + (y - P.getY(v)) * wn[v * 3 + 1] + (z - P.getZ(v)) * wn[v * 3 + 2]; sx -= d * wn[v * 3] / 2; sy -= d * wn[v * 3 + 1] / 2; sz -= d * wn[v * 3 + 2] / 2; } const k = Math.min(.8, .006 / (Math.hypot(sx, sy, sz) + 1e-6)); pos[o] += sx * k; pos[o + 1] += sy * k; pos[o + 2] += sz * k; }
  q.setAttribute('position', new THREE.BufferAttribute(pos, 3)); q.setAttribute('normal', new THREE.BufferAttribute(blend(N, Int8Array, (a, b) => Math.round((a + b) / 2)), 4, true)); q.setAttribute('uv', new THREE.BufferAttribute(blend(g.attributes.uv, Float32Array, (a, b) => (a + b) / 2), 2));
  const si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, ni = new Uint8Array(T * 4), nw = new Uint8Array(T * 4); ni.set(si); nw.set(sw); for (let i = 0; i < A.length; i++) { const m = new Map(); for (const v of [A[i], B[i]]) for (let c = 0; c < 4; c++) { const w = sw[v * 4 + c]; if (w) m.set(si[v * 4 + c], (m.get(si[v * 4 + c]) || 0) + w); } const l = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((a, b) => a + b[1], 0); let left = 255; l.forEach(([b, w], c) => { const u = c === l.length - 1 ? left : Math.round(w / s * 255); ni[(n + i) * 4 + c] = b; nw[(n + i) * 4 + c] = u; left -= u; }); }
  q.setAttribute('skinIndex', new THREE.BufferAttribute(ni, 4)); q.setAttribute('skinWeight', new THREE.BufferAttribute(nw, 4, true)); q.setIndex(new THREE.BufferAttribute(J, 1));
  if (g.morphAttributes.position) { q.morphTargetsRelative = true; q.morphAttributes.position = g.morphAttributes.position.map(m => new THREE.BufferAttribute(blend(m, Float32Array, (a, b) => (a + b) / 2), 3)); } q.userData.shared = true; return q;
}
function basis(F, P) { const f = F.clone().normalize(), p = P.clone().addScaledVector(f, -P.dot(f)).normalize(), r = _c.crossVectors(f, p); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f, p, r)); }
function def(k) {
  if (DEF[k]) return DEF[k]; const { head, geo } = A.mesh[k], B = {}, n = head.bones.length, D = DEF[k] = { B, geo, face: head.face?.names || [], groups: head.groups, par: [], rq: [], rp: [], lq: [], lp: [], inv: [], n };
  head.bones.forEach((b, i) => { const m = new THREE.Matrix4().fromArray(b.m), p = V(), q = Q(); m.decompose(p, q, _a); B[b.n] = i; D.par.push(b.p); D.rq.push(q); D.rp.push(p); D.inv.push(m.clone().invert()); if (b.p < 0) { D.lq.push(q.clone()); D.lp.push(p.clone()); } else { const iq = D.rq[b.p].clone().invert(); D.lq.push(iq.clone().multiply(q)); D.lp.push(p.clone().sub(D.rp[b.p]).applyQuaternion(iq)); } });
  D.limb = {};
  for (const s of 'LR') {
    for (const [t, a, b, c] of [['arm', 'UpperArm', 'Forearm', 'Hand'], ['leg', 'Thigh', 'Calf', 'Foot']]) {
      const i = B[`${s} ${a}`], j = B[`${s} ${b}`], q = B[`${s} ${c}`], d1 = D.rp[j].clone().sub(D.rp[i]), d2 = D.rp[q].clone().sub(D.rp[j]), nn = V().crossVectors(d1, d2); if (t === 'leg') nn.set(1, 0, 0); nn.normalize();
      D.limb[s + t] = { i, j, q, l1: d1.length(), l2: d2.length(), ia: basis(d1, nn).invert().multiply(D.rq[i]), ib: basis(d2, nn).invert().multiply(D.rq[j]), leg: t === 'leg' };
    }
    const h = B[s + ' Hand'], F = D.rp[B[s + ' Finger2']].clone().sub(D.rp[h]).normalize(), ac = D.rp[B[s + ' Finger1']].clone().sub(D.rp[B[s + ' Finger4']]), P = V().crossVectors(F, ac).normalize(); if (P.dot(V(s === 'L' ? 1 : -1, -1, 0)) < 0) P.negate();
    const ax = V().crossVectors(F, P).normalize(); D.limb[s + 'hand'] = { i: h, inv: basis(F, P).invert().multiply(D.rq[h]) }; D.limb[s + 'fing'] = [];
    for (let f = 0; f < 5; f++) for (const [jn, e] of ['', '1', '2'].entries()) { const i = B[`${s} Finger${f}${e}`]; D.limb[s + 'fing'].push({ i, f, j: jn, ax: ax.clone().applyQuaternion(D.rq[i].clone().invert()), tw: F.clone().applyQuaternion(D.rq[i].clone().invert()) }); }
  }
  D.eye = V(0, .1, -.088); return D;
}
let BT, BG; const blobTex = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.35, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
const CL = {};
function clip(k) { // motion data, loop-aligned so that phase 0 is the left foot furthest forward
  if (CL[k]) return CL[k]; const c = A.clips[k], n = c.q.length, D = def('cop1'), ix = c.bones.map(b => D.B[b]), loop = ['walk', 'run', 'fwalk', 'frun'].includes(k), N = loop ? n - 1 : n, q = c.q.map(r => ix.map((_, i) => new THREE.Quaternion(r[i * 4], r[i * 4 + 1], r[i * 4 + 2], r[i * 4 + 3]).normalize())), tz = c.p[n - 1][2] - c.p[0][2], mx = c.p.reduce((a, p) => a + p[0], 0) / n;
  const p = c.p.map((v, i) => V(v[0] - mx, v[1], v[2] - c.p[0][2] - tz * i / (n - 1))), out = CL[k] = { q, p, N, ix, fps: c.fps, travel: -tz, off: 0 };
  if (loop) { const r = new Rig('cop1', null, true); let best = 9; for (let i = 0; i < N; i++) { r.sample(out, i / N, 1); r.fk(); const z = r.wp[D.B['L Foot']].z - r.wp[D.B['R Foot']].z; if (z < best) { best = z; out.off = i / N; } } } return out;
}

const ID_ = new THREE.Quaternion(), _p1 = new THREE.Quaternion();
const HANDSETS = { trigger: [[.35, .3, .2], [.35, .55, .35], [.95, 1.15, .7], [1.05, 1.15, .7], [1.1, 1.1, .7]], wrap: [[.15, .25, .2], [.6, .75, .45], [.68, .8, .5], [.74, .8, .5], [.8, .8, .5]], cup: [[.2, .3, .2], [.8, 1, .55], [.85, 1, .55], [.9, 1, .55], [.95, 1, .55]], open: [[.05, .05, .05], [.08, .1, .1], [.1, .12, .1], [.14, .14, .1], [.18, .16, .1]], loose: [[.2, .2, .1], [.35, .4, .25], [.42, .45, .3], [.5, .5, .3], [.55, .55, .3]] };

// ---------------------------------------------------------------- rig
export class Rig {
  constructor(k, gun, bare = false) {
    const D = this.D = def(k); this.k = k; this.wq = D.rq.map(q => q.clone()); this.wp = D.rp.map(p => p.clone()); this.lq = D.lq.map(q => q.clone()); this.root = new THREE.Group(); this.pel = D.rp[0].clone(); this.f = 0;
    Object.assign(this, { recoil: 0, fall: 0, fallDir: 1, cr: 0, kn: 0, up: 0, ph: Math.random(), t: Math.random() * 5, hy: 0, sp: 0, stun: 0, head: { rotation: { y: 0 } }, light: newLight(), fv: V(), fa: V(), ez: 0, gl: 0, av: V(), ac: V(), py: null, dip: 0, ground: [0, 0], idl: { k: 'idle', t: Math.random() * 4, n: 5, b: null, w: 0 } }); if (bare) return;
    this.bones = D.par.map(() => new THREE.Bone()); D.par.forEach((p, i) => { this.bones[i].position.copy(D.lp[i]); this.bones[i].quaternion.copy(D.lq[i]); if (p >= 0) this.bones[p].add(this.bones[i]); });
    this.mats = []; const T = A.tex, cop = k.startsWith('cop'), geo = this.geometry(D), ms = D.groups.map(([g]) => {
      const c = T[`${k}_${g}_c`], n = T[`${k}_${g}_n`], hair = g === 'opacity' && !cop, o = { map: c, normalMap: n || null };
      if (hair) Object.assign(o, { alphaTest: .42, side: THREE.DoubleSide, roughness: .62 }); if (g === 'opacity' && cop) Object.assign(o, { transparent: true, depthWrite: false, roughness: .08, envMapIntensity: 1.2 });
      const m = heroMat(o, this.light, { packed: !!n, skin: g === 'head' && k !== 'cop1' ? 1 : 0, ro: g === 'head' ? [.78, .42] : g === 'helmet' || g === 'pistol' ? [.7, .28] : [.95, .45] }); m.userData.env = o.envMapIntensity || (g === 'head' ? .35 : .6); this.mats.push(m); return m;
    });
    const me = this.mesh = new THREE.SkinnedMesh(geo, ms); me.add(this.bones[0]); me.bind(new THREE.Skeleton(this.bones, D.inv), new THREE.Matrix4()); me.castShadow = me.receiveShadow = true; me.boundingSphere = new THREE.Sphere(V(0, .9, 0), 1.9); me.layers.enable(1); this.root.add(me);
    BT ||= blobTex(); this.blob = new THREE.Mesh(BG ||= Object.assign(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), { userData: { shared: true } }), new THREE.MeshBasicMaterial({ map: BT, transparent: true, depthWrite: false, opacity: .6, polygonOffset: true, polygonOffsetFactor: -2 })); this.blob.position.y = .009; this.blob.renderOrder = 1; this.root.add(this.blob);
    if (gun) this.setGun(gun);
  }
  // Two versions of every body: a rounded one with a living face for people nearby, a light one for the rest.
  geometry(D) { if (!D.gg) { D.fine = smooth(D.geo); D.fine.clearGroups(); D.groups.forEach(([, s, c], i) => D.fine.addGroup(s * 4, c * 4, i)); const f = D.far = new THREE.BufferGeometry(); for (const a in D.geo.attributes) f.setAttribute(a, D.geo.attributes[a]); f.setIndex(D.geo.index); D.groups.forEach(([, s, c], i) => f.addGroup(s, c, i)); f.userData.shared = true; D.gg = 1; } return D.fine; }
  detail(d, quality = 1) { if (!this.D.far) return; this.dist = d; const g = d < (quality ? this.mesh.geometry === this.D.fine ? 15 : 13 : 5) ? this.D.fine : this.D.far; if (this.mesh.geometry !== g) this.mesh.geometry = g; }
  // Says something: env gives the loudness of the recording, 30 values a second.
  speak(sec, env, chat) { if (sec > 0) this.say = { t: 0, n: sec, env, chat }; }
  flinch(x, z, part, k) { const q = _r.copy(this.root.quaternion).invert(); _a.set(x, 0, z).applyQuaternion(q); const h = part === 'head' ? 1.5 : part === 'legs' ? .5 : 1; this.fv.x += _a.z * 5.5 * k * h; this.fv.z -= _a.x * 5.5 * k * h; this.fv.y += (Math.random() < .5 ? -1 : 1) * 3.4 * k; this.wince = .5; if (part === 'legs') this.dip = .16 * k; }
  face(s, dt) {
    const o = this.mesh?.morphTargetInfluences, N = this.D.face; if (!o || !N.length) return; const w = this.fw ||= { t: Math.random() * 4, gz: 0, gt: 0, m: {} }, dead = s.mood === 'dead', a = this.say; let v = 0, sh = 0; if (a) { a.t += dt; if (a.t > a.n) this.say = null; else { const e = a.env?.(); v = e ? e[Math.min(e.length - 1, a.t * 30 | 0)] || 0 : .5 + .5 * Math.sin(a.t * 21); sh = Math.sin(a.t * 13 + a.n * 7) * .5 + .5; } }
    w.t -= dt; if (w.t < -.16) w.t = 1.4 + Math.random() * 4; const bl = dead ? .75 : w.t < 0 ? Math.sin(-w.t / .16 * Math.PI) : 0; w.gt -= dt; if (w.gt < 0) { w.gt = .5 + Math.random() * 2.4; w.gz = Math.random() < .55 ? 0 : (Math.random() - .5) * 1.3; } this.wince = Math.max(0, (this.wince || 0) - dt); const pain = Math.min(1, this.wince * 3), ang = s.mood === 'angry' ? 1 : 0, fear = s.mood === 'fear' ? 1 : 0;
    const T = { aa: v * (.35 + .5 * sh) + (dead ? .25 : 0), oh: v * (1 - sh) * .75, ee: v * sh * .45, pp: a && v < .12 ? .7 : 0, jaw: v * v * (ang || fear ? .5 : .18), blink: Math.max(bl, pain * .8), brow: Math.max(ang * .85, pain), worry: fear * .9, wide: fear * .7 * (1 - bl), snarl: Math.max(ang * v * .8, pain * .9), left: Math.max(0, w.gz) * (ang ? .2 : 1), right: Math.max(0, -w.gz) * (ang ? .2 : 1) };
    const k = 1 - Math.exp(-dt * 26); N.forEach((n, i) => { const q = T[n] || 0; o[i] += (q - o[i]) * (n === 'blink' ? 1 : n === 'brow' || n === 'worry' ? k * .3 : k); });
  }
  setGun(k) { if (this.gun) this.root.remove(this.gun); this.gunK = k; this.gun = makeGun(k, false, this.light); this.gun.userData.mats[0].userData.env = 1; this.mats = [...this.mats.filter(m => m !== this.gm), this.gm = this.gun.userData.mats[0]]; this.root.add(this.gun); }
  // Fixes a mesh, positioned as if the body stood in its rest pose, to a bone.
  attach(bone, o) { const i = this.D.B[bone]; o.updateMatrix(); o.applyMatrix4(this.D.inv[i]); o.layers.enable(1); this.bones[i].add(o); }
  dispose() { for (const m of this.mats) m.dispose(); this.blob?.material.dispose(); this.mesh?.skeleton.dispose(); }
  lit(L, brown) { const p = this.root.position, e = lightHere(L, p.x, p.y + 1.35, p.z, this.light, brown); for (const m of this.mats) m.envMapIntensity += (m.userData.env * e - m.envMapIntensity) * .4; }
  fk(from = 0) { const { par, lp, n } = this.D; for (let i = from; i < n; i++) { const p = par[i]; if (p < 0) { this.wq[i].copy(this.lq[i]); this.wp[i].copy(this.pel); } else { this.wq[i].multiplyQuaternions(this.wq[p], this.lq[i]); this.wp[i].copy(lp[i]).applyQuaternion(this.wq[p]).add(this.wp[p]); } } }
  world(i, q) { const p = this.D.par[i]; if (p < 0) this.lq[i].copy(q); else this.lq[i].copy(_r.copy(this.wq[p]).invert()).multiply(q); this.fk(i); } // set a bone's character-space rotation
  sample(c, ph, w) { const x = ((ph + c.off) % 1 + 1) % 1 * c.N, i = Math.floor(x), t = x - i, a = c.q[i % c.q.length], b = c.q[(i + 1) % c.q.length]; c.ix.forEach((n, k) => { _q.slerpQuaternions(a[k], b[k], t); if (w >= 1) this.lq[n].copy(_q); else this.lq[n].slerp(_q, w); }); _a.lerpVectors(c.p[i % c.p.length], c.p[(i + 1) % c.p.length], t); if (w >= 1) this.pel.copy(_a); else this.pel.lerp(_a, w); }
  reach(key, target, pole) { // two-bone IK with a stable hinge axis
    const l = this.D.limb[key], a = this.wp[l.i], d = _a.subVectors(target, a); let L = d.length(); const m = (l.l1 + l.l2) * .998; if (L > m) L = m; L = Math.max(L, Math.abs(l.l1 - l.l2) + .02); d.normalize();
    const c = clamp((l.l1 * l.l1 + L * L - l.l2 * l.l2) / (2 * l.l1 * L), -1, 1), h = l.l1 * Math.sqrt(1 - c * c), p = _b.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(), K = V().copy(a).addScaledVector(d, l.l1 * c).addScaledVector(p, h), T = V().copy(a).addScaledVector(d, L);
    const d1 = K.clone().sub(a), d2 = T.clone().sub(K), n = V().crossVectors(d1, d2); if (l.leg) n.crossVectors(d, p).negate(); if (l.leg ? false : n.lengthSq() < 1e-7) n.crossVectors(p, d).negate(); n.normalize(); if (l.leg && n.x < 0) n.negate();
    this.world(l.i, basis(d1, n).multiply(l.ia)); this.world(l.j, basis(d2, n).multiply(l.ib)); return T;
  }
  hand(s, F, P, set) {
    const l = this.D.limb[s + 'hand'], q = basis(F, P).multiply(l.inv), fa = this.D.limb[s + 'arm'].j, w = this.wq[fa]; // share the wrist twist with the forearm
    const ax = _d.subVectors(this.wp[l.i], this.wp[fa]).normalize(), rel = q.clone().multiply(_r.multiplyQuaternions(w, this.D.lq[l.i]).invert()), tw = 2 * Math.atan2(_a.set(rel.x, rel.y, rel.z).dot(ax), rel.w); this.world(fa, _q.setFromAxisAngle(ax, wrap(tw) * .55).multiply(w).clone()); this.world(l.i, q); this.fingers(s, set);
  }
  fingers(s, set) { const c = HANDSETS[set]; for (const f of this.D.limb[s + 'fing']) { this.lq[f.i].copy(this.D.lq[f.i]).multiply(_q.setFromAxisAngle(f.ax, c[f.f][f.j])); } this.fk(this.D.limb[s + 'hand'].i); }
  // Puts both hands on a weapon whose transform is given in character space.
  hold(pos, rot, u, off = null, offR = null) {
    const at = (v) => v.clone().applyQuaternion(rot).add(pos), dir = (x, y, z) => V(x, y, z).normalize().applyQuaternion(rot);
    const F = u.pistol ? dir(-.06, -.12, -1) : dir(-.1, -.3, -1), P = dir(-1, .02, .1), g = at(u.grip).addScaledVector(F, -.074).addScaledVector(P, -.03); if (offR) { const w = offR.w; g.lerp(offR.p, w); F.lerp(offR.F, w); P.lerp(offR.P, w); } this.reach('Rarm', g, V(.55, -1, .3)); this.hand('R', F, P, offR && offR.w > .5 ? offR.set || 'loose' : 'trigger');
    if (off && off.w >= 1) { this.reach('Larm', off.p, V(-.6, -1, .1)); this.hand('L', off.F, off.P, off.set || 'loose'); return; }
    const f = u.fore.clone(); if (u.k === 'dhol') f.z += u.parts.bolt.position.z; const F2 = u.pistol ? dir(.42, -.2, -.85) : dir(.62, .12, -.72), P2 = u.pistol ? dir(1, .1, .3) : dir(-.12, 1, .06), g2 = at(f).addScaledVector(F2, u.pistol ? -.075 : -.07).addScaledVector(P2, u.pistol ? -.036 : -.03);
    if (off) { g2.lerp(off.p, off.w); F2.lerp(off.F, off.w); P2.lerp(off.P, off.w); } this.reach('Larm', g2, V(-.5, -1, .15)); this.hand('L', F2, P2, off && off.w > .5 && off.set ? off.set : u.pistol ? 'cup' : 'wrap');
  }
  // s: { speed, dir (movement angle relative to facing), crouch, pitch, mode: 'gun'|'low'|'walk'|'hands'|'cuffed'|'cower', aim, dead, rel, lean }
  play(k, n = .8, p = null) { this.ax = { k, n, t: 0, p }; }
  // Left-hand and leg overlays for the current action, seen from outside.
  overlay(dt) {
    const a = this.ax; if (!a) return null; a.t += dt; const t = a.t / a.n; if (t >= 1) { this.ax = null; return null; } const e = ss(0, .28, t) * (1 - ss(.72, 1, t)), sh = this.wp[this.D.B.Spine2].y, loc = a.p ? V(a.p.x, a.p.y, a.p.z).sub(this.root.position).applyQuaternion(_r.copy(this.root.quaternion).invert()) : null, o = { t, e, k: a.k };
    if (a.k === 'kick') { const q = ss(0, .3, t), h = ss(.34, .46, t), b = ss(.6, .95, t); o.foot = V(.1, lerp(.1, .72, q) + h * .18, lerp(.1, -.22, q) - h * .62).lerp(V(.13, .1, .14), b); o.fw = ss(0, .12, t) * (1 - ss(.88, 1, t)); o.lean = -.3 * q * (1 - b); return o; }
    if (['door', 'lever', 'optic', 'shut'].includes(a.k)) { const p = loc || V(-.1, 1.05, -.6); if (p.length() > 2.4) p.set(-.1, 1.05, -.6); o.off = { w: e, p: p.add(V(0, 0, .06)), F: V(.2, -.05, -1), P: V(.35, -.9, .1), set: 'loose' }; return o; }
    if (a.k === 'nade') { const w = t < .5 ? ss(0, .3, t) : 1 - ss(.7, 1, t), th = ss(.42, .6, t); o.off = { w, p: V(lerp(-.32, -.12, th), sh + lerp(.42, .28, th), lerp(.16, -.52, th)), F: V(.1, lerp(1, .1, th), -.6), P: V(.5, 0, -1), set: th > .5 ? 'open' : 'wrap' }; return o; }
    if (['follow', 'move', 'hold', 'breach', 'go', 'stop', 'nvg'].includes(a.k)) { const u = Math.sin(t * 22) * .03, m = { follow: [V(-.3, sh + .3 + u, -.3), V(.4, .9, .3), V(.4, .2, .9), 'open'], hold: [V(-.32, sh + .36, -.12), V(0, 1, 0), V(0, 0, -1), 'wrap'], stop: [V(-.12, sh + .1, -.52), V(0, 1, -.1), V(0, .1, -1), 'open'], nvg: [V(-.02, sh + .5, -.2), V(.4, .7, -.3), V(.2, .2, 1), 'loose'] }[a.k] || [V(-.16, sh + .16, -.52), V(.1, .12 + u, -1), V(.5, -.8, 0), 'open']; o.off = { w: e, p: m[0], F: m[1], P: m[2], set: m[3] }; return o; }
    const low = ['cuff', 'free', 'bomb', 'wire'].includes(a.k), p = loc && loc.length() < 2.2 ? loc : V(0, low ? .62 : 1.05, -.5), j = Math.sin(a.t * 13) * .012, j2 = Math.cos(a.t * 9) * .012; p.z = Math.min(p.z, -.28); p.z = Math.max(p.z, -.62); p.x = clamp(p.x, -.2, .2); p.y = clamp(p.y, low ? .45 : .7, 1.35);
    o.work = e; o.low = low; o.off = { w: e, p: p.clone().add(V(-.07 + j, j2, .08)), F: V(.35, -.15, -1), P: V(.7, -.5, 0), set: 'loose' }; o.offR = { w: e, p: p.clone().add(V(.08 - j2, .01 + j, .08)), F: V(-.35, -.15, -1), P: V(-.7, -.5, 0), set: 'loose' }; return o;
  }
  pose(s, dt) {
    if (s.dead) { if ((this.dist ?? 0) < 16) this.face(s, dt); return this.ragdoll(s, dt); }
    const D = this.D, B = D.B, L = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k)), kneel = ['hands', 'cuffed', 'cower'].includes(s.mode), armed = this.gun && !kneel, ov = this.overlay(dt); this.t += dt; this.recoil *= Math.exp(-dt * 13); this.last = s;
    this.cr = L(this.cr, (s.crouch || ov && ov.low) && !kneel ? 1 : 0, 7); this.kn = L(this.kn, kneel ? 1 : 0, 6); this.sp = L(this.sp, s.speed, 9); const mv = clamp(this.sp / .85, 0, 1), run = ss(2.5, 4.2, this.sp); this.up = L(this.up, s.mode !== 'gun' || ov && ov.work ? 0 : s.block > .15 ? Math.max(0, .5 - s.block * .6) : s.aim ? 1 : run > .5 ? .22 : .5, s.aim ? 11 : 6); this.stun = L(this.stun, s.stun ? 1 : 0, 8);
    // legs: motion capture, turned towards the direction of travel
    const back = Math.abs(s.dir || 0) > 1.9, W = clip(this.k === 'civ1' ? 'fwalk' : 'walk'), Rn = clip(this.k === 'civ1' ? 'frun' : 'run'), stride = lerp(W.travel, Rn.travel, run) * (1 - this.cr * .22) * (1 + Math.max(0, this.sp - 3) * .14); this.ph = (this.ph + dt * this.sp / stride * (back ? -1 : 1) + 1) % 1; this.hy += wrap((mv > .1 ? clamp(back ? wrap((s.dir || 0) - Math.PI) : s.dir || 0, -1.15, 1.15) : 0) - this.hy) * (1 - Math.exp(-dt * 8));
    // standing: shifting weight, looking about, scratching, talking with the hands. One recorded movement fades into the next
    const it = this.idl; it.t += dt; if (it.t > it.n || this.say?.chat && !/talk/.test(it.k) && it.w <= 0) { const o = this.say?.chat ? ['talk1', 'talk3', 'talk4'] : s.mood === 'calm' ? ['rest1', 'rest2', 'look1', 'look2', 'wait1', 'dust', 'scratch', 'leg', 'listen1', 'idle'] : ['idle', 'rest1']; const has = o.filter(q => A.clips[q] && q !== it.k), q = has[Math.random() * has.length | 0] || 'idle'; it.b = it.k; it.bt = it.t; it.w = 1; it.k = q; it.t = 0; it.n = Math.min(clip(q).q.length / clip(q).fps - .7, 9 + Math.random() * 6); }
    { const I = clip(it.k); this.sample(I, Math.min(.999, it.t * I.fps / I.N), 1); if (it.w > 0) { it.w -= dt / .6; it.bt += dt; const J = clip(it.b), x = Math.max(0, it.w); this.sample(J, Math.min(.999, it.bt * J.fps / J.N), x * x * (3 - 2 * x)); } } if (mv > .01) { this.sample(W, this.ph, mv); if (run > .01) this.sample(Rn, this.ph, run); }
    // how far the recorded body is from standing to attention: this life is later added on top of the aiming pose
    this.fk(); const mo = {}; for (const n of ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head']) mo[n] = this.wq[B[n]].clone().multiply(D.rq[B[n]].clone().invert());
    // turning on the spot: the feet stay planted until the body has turned too far, then step round one after the other
    const wy = this.root.rotation.y; if (this.py == null || mv > .3 || kneel) { this.py = wy; this.stp = 0; } let tw = wrap(this.py - wy); if (!this.stp && Math.abs(tw) > (armed ? .62 : .85)) { this.stp = 1; this.sf = this.py; } if (this.stp > 0) { this.stp -= dt / .42; const q = ss(1, 0, this.stp); this.py = this.sf + wrap(wy - this.sf) * q; tw = wrap(this.py - wy); if (this.stp <= 0) this.stp = 0; } tw *= 1 - mv; const tq = E(0, tw, 0);
    // weight: leaning into a start, back into a stop, and into a turn
    { const c = Math.cos(wy), q = Math.sin(wy), f = -((s.vx || 0) * q + (s.vz || 0) * c), sd = (s.vx || 0) * c - (s.vz || 0) * q, k = 1 - Math.exp(-dt * 7), i = 1 / Math.max(dt, .008); this.ac.x += (clamp((sd - this.av.x) * i, -14, 14) - this.ac.x) * k; this.ac.z += (clamp((f - this.av.z) * i, -14, 14) - this.ac.z) * k; this.av.set(sd, 0, f); }
    // being hit: a spring in the spine
    for (let i = 0, h = dt / 2; i < 2; i++) { this.fv.addScaledVector(this.fa, -170 * h).multiplyScalar(Math.exp(-13 * h)); this.fa.addScaledVector(this.fv, h); } this.dip *= Math.exp(-dt * 5);
    const yq = E(0, this.hy, 0); this.lq[0].premultiply(yq); this.pel.applyQuaternion(yq); this.fk(); const easy = armed && s.easy && !(s.block > .5) && !(ov && ov.off) && !this.gun.userData.blade; this.ez = L(this.ez, easy ? 1 : 0, easy ? 3.5 : 9); const EZ = ss(0, 1, this.ez), own = armed && EZ > .01 ? ['L', 'R'].map(q => { const l = D.limb[q + 'hand'], b = this.wq[l.i].clone().multiply(l.inv.clone().invert()); return { p: this.wp[l.i].clone(), F: V(1, 0, 0).applyQuaternion(b), P: V(0, 1, 0).applyQuaternion(b), f: D.limb[q + 'fing'].map(z => this.lq[z.i].clone()) }; }) : null;
    const ft = ['L', 'R'].map((q, i) => { const n = B[q + ' Foot'], sg = i ? 1 : -1, p = this.wp[n].clone(), r = this.wq[n].clone(), still = 1 - mv; if (armed || this.cr > .05) { const st = V(sg * (.13 + this.cr * .05), D.rp[n].y, (i ? .14 : -.15) * (1 + this.cr * .5)); st.lerp(p, EZ * (1 - this.cr)); const sr = E(0, i ? -.45 : -.05, 0).multiply(D.rq[n]).slerp(r, EZ * (1 - this.cr)); st.applyQuaternion(tq); sr.premultiply(tq); if (this.stp > 0) { const u = clamp((1 - this.stp) * 2 - i * .8, 0, 1); st.y += Math.sin(u * Math.PI) * .075; } p.lerp(st, still); r.slerp(sr, still); } p.y += this.cr * .01; if (this.kn > .01) { p.lerp(V(sg * .12, .15, .37), this.kn); r.slerp(E(-1.25, 0, 0).multiply(D.rq[n]), this.kn); } if (s.level && (this.dist ?? 9) < 22 && this.kn < .1) { const g = this.root.position, w = _a.copy(p).applyQuaternion(this.root.quaternion).add(g), h = clamp(s.level.floorAt(w.x, w.z, g.y + .2) - g.y, -.32, .32); this.ground[i] += (h - this.ground[i]) * (1 - Math.exp(-dt * 16)); p.y += this.ground[i]; } return { p, r, n, sg }; }); const sink = Math.min(0, this.ground[0], this.ground[1]);
    if (ov && ov.foot) { const f = ft[1]; f.p.lerp(ov.foot, ov.fw); f.r.slerp(E(1.15, 0, 0).multiply(D.rq[f.n]), ov.fw * ss(.1, .4, ov.t)); }
    const breathe = Math.sin(this.t * 1.9) * .004; this.pel.y -= this.cr * .3 + run * .02 - breathe - sink * .85 + this.dip + Math.min(.05, this.fa.length() * .09) + (this.stp > 0 ? .012 : 0); if (this.kn > .01) this.pel.y = lerp(this.pel.y, .475 - (s.mode === 'cower' ? .04 : 0), this.kn); this.pel.z += this.cr * .07 - this.kn * .0; this.pel.x += (s.lean || 0) * .12;
    // torso
    const lean = .07 + this.cr * .3 + run * .16 * (armed ? 1 : .4) + this.kn * (s.mode === 'cower' ? .62 : .02) + this.stun * .35 + (ov && ov.lean || 0) + clamp(this.ac.z * .014, -.14, .16) + this.fa.x * .55, ty = armed ? -(this.gun.userData.pistol ? .12 : .5) * (.35 + .65 * this.up) : 0, pt = (s.pitch || 0) * clamp(this.up * 1.4 - .3, 0, 1), sway = Math.sin(this.ph * 6.283), roll = -(s.lean || 0) * .32 - clamp(this.ac.x * .011, -.1, .1) + this.fa.z * .55, wob = Math.sin(this.t * 7) * .12 * this.stun;
    this.fk(); if (armed || kneel || this.cr > .05) { const w = armed || kneel ? 1 : this.cr, set = (n, x, y, z) => { const i = B[n], live = _p1.copy(ID_).slerp(mo[n], armed ? lerp(.55 - .3 * this.up, 1, EZ) : .35), q = E(x * (1 - EZ * .8), y * (1 - EZ), z).multiply(live).multiply(D.rq[i]); if (w < 1) q.slerp(this.wq[i].clone(), 1 - w); this.world(i, q); }; set('Pelvis', -lean * .35, this.hy * .55 + ty * .3 + sway * .05 * mv + tw * .65, roll * .2 + sway * .02 * mv); for (const [n, a, b, y] of [['Spine', .45, 0, .35], ['Spine1', .8, .2, .6], ['Spine2', 1, .5, .9], ['Neck', .85, .6, 1]]) set(n, -lean * a + pt * b, this.hy * (n === 'Spine' ? .3 : 0) + tw * (n === 'Spine' ? .35 : 0) + this.fa.y * .5 + ty * y - sway * .045 * mv + wob * .4, roll * y + wob); }
    for (const f of ft) { const kn = V(f.sg * (.16 + this.cr * .24), -.05 - this.kn * .8, -1).applyQuaternion(yq).applyQuaternion(tq); if (this.kn > .5) kn.set(f.sg * .15, -.75, -1); this.reach((f.sg < 0 ? 'L' : 'R') + 'leg', f.p, kn); this.world(f.n, f.r); }
    // head follows the aim
    const hi = B.Head, look = kneel && s.mode === 'cower' ? -.75 : kneel && s.mode === 'cuffed' ? -.3 : 0; if (armed || kneel) this.world(hi, E((s.pitch || 0) * .85 + look - .04 - this.stun * .4, (this.head.rotation.y || 0) * .6 + (armed ? -.05 * this.up : 0), roll * .4 + (armed ? -.13 * this.up * (this.gun.userData.pistol ? .2 : 1) : 0)).multiply(_p1.copy(ID_).slerp(mo.Head, armed ? lerp(.45 - .4 * this.up, .9, EZ) : .4)).multiply(D.rq[hi]));
    // arms
    if (this.gun) this.gun.visible = !!armed;
    if (armed) {
      const u = this.gun.userData; gunAction(this.gun, dt); const eye = D.eye.clone().applyQuaternion(this.wq[hi].clone().multiply(D.rq[hi].clone().invert())).add(this.wp[hi]), aimQ = E(s.pitch || 0, 0, 0), k = this.up, sh = this.wp[B.Spine2], far = u.pistol ? -.5 : -.335;
      const pa = V(.026, -u.sight - .004, far + this.recoil * .035).applyQuaternion(aimQ).add(eye), pl = V(.1, u.pistol ? -.12 : -.1, u.pistol ? -.3 : -.27).add(sh), ql = E(-.78, u.pistol ? .2 : .62, u.pistol ? 0 : .22), t = k * k * (3 - 2 * k); pl.y += sway * .012 * mv; if (run > .3) pl.x += sway * .02; const pos = pl.lerp(pa, t), rot = ql.slerp(aimQ.multiply(E(this.recoil * .05, 0, 0)), t), rl = s.rel > 0 ? Math.sin(clamp(s.rel, 0, 1) * Math.PI) : 0;
      if (u.blade) { const a = ov && ov.k === 'slash' ? ov.t : -1, up_ = a < 0 ? .55 * k : a < .35 ? .55 + .45 * ss(0, .35, a) : 1 - ss(.35, .55, a) * 1.25 + ss(.75, 1, a) * .8; pos.set(lerp(.24, .2, up_) - (a > .35 ? ss(.35, .55, a) * (1 - ss(.75, 1, a)) * .3 : 0), sh.y + lerp(-.24, .34, clamp(up_, 0, 1)) + sway * .02 * mv, sh.z + lerp(-.36, -.12, clamp(up_, 0, 1)) - (a > .35 ? .3 * ss(.35, .5, a) * (1 - ss(.75, 1, a)) : 0)); rot.copy(E(lerp(-.35, 1.35, clamp(up_, -.2, 1)), .1, .1)); }
      { const d = clamp(-wrap(wy - (this.wy ?? wy)) / Math.max(dt, .008) * .03, -.17, .17); this.wy = wy; this.gl += (d - this.gl) * (1 - Math.exp(-dt * 9)); rot.multiply(E(-Math.abs(this.gl) * .3, this.gl, this.gl * .7)); pos.x -= this.gl * .16; pos.y += Math.sin(this.t * 1.9) * .0025 + this.fa.x * .05; }
      if (s.block > .05 && !u.blade) { const q = Math.min(1, s.block); rot.multiply(E(-.5 * q * k, .5 * q, 0)); pos.z += .1 * q; pos.y -= .06 * q; }
      if (own) { // off guard: the weapon hangs from the right hand and the left is free
        const h = own[1], q = E(u.pistol ? -1.35 : -1.12, .16, -.1), F = V(-.1, -.3, -1).normalize().applyQuaternion(q), Pp = V(-1, .02, .1).normalize().applyQuaternion(q), hp = h.p.clone(); hp.x = Math.max(hp.x, .24); hp.y = Math.max(hp.y, .8); const g = u.grip.clone().applyQuaternion(q), at = hp.addScaledVector(F, .074).addScaledVector(Pp, .03).sub(g); pos.lerp(at, EZ); rot.slerp(q, EZ); }
      if (rl) { rot.multiply(E(.3 * rl, .15 * rl, .35 * rl)); pos.y -= .07 * rl; } this.gun.position.copy(pos); this.gun.quaternion.copy(rot); this.hold(pos, rot, u, ov && ov.off ? ov.off : own ? { w: Math.min(1, EZ * 1.02), p: own[0].p, F: own[0].F, P: own[0].P, set: 'loose' } : rl ? { w: ss(0, .6, rl) * .98, p: V(-.17, this.pel.y + .12, -.16), F: V(.25, -.8, -.5), P: V(.7, .1, .6) } : u.blade ? { w: 1, p: V(-.27 - sway * .03, sh.y - .3 + run * .1, sh.z - .2 - sway * .14 * mv), F: V(.15, .1 + run * .5, -1), P: V(1, 0, .1), set: 'wrap' } : s.shield ? { w: 1, p: V(-.1, this.pel.y + (this.cr > .5 ? .25 : .16), sh.z - .3), F: V(.3, .2, -1), P: V(0, -.2, -1), set: 'wrap' } : null, ov && ov.offR);
    } else if (kneel) {
      const c = this.wp[B.Spine2], y = c.y; if (s.mode === 'hands') for (const [q, g] of [['L', -1], ['R', 1]]) { this.reach(q + 'arm', V(g * .24, y + .42 + Math.sin(this.t * 3 + g) * .008, c.z - .08), V(g * 1, -.5, .1)); this.hand(q, V(g * -.12, 1, .05), V(0, .05, -1), 'open'); }
      if (s.mode === 'cuffed') for (const [q, g] of [['L', -1], ['R', 1]]) { this.reach(q + 'arm', V(g * .055, this.pel.y + .16, c.z + .2), V(g * 1, .1, 1)); this.hand(q, V(-g * .35, -1, .15), V(0, .1, 1), 'loose'); }
      if (s.mode === 'cower') { const h = this.wp[hi]; for (const [q, g] of [['L', -1], ['R', 1]]) { this.reach(q + 'arm', V(g * .105, h.y + .1 + Math.sin(this.t * 11 + g) * .003, h.z - .015), V(g * .9, -.6, -.7)); this.hand(q, V(-g * .5, .75, .5), V(-g * .8, -.25, .1), 'loose'); } }
    } else for (const q of 'LR') this.fingers(q, 'loose');
    if ((this.dist ?? 0) < 16) this.face(s, dt); this.apply();
  }
  apply() { if (this.blob) { const d = this.rag, k = this.light.uKd.value[0]; _a.set(-k.x, 0, -k.z).multiplyScalar(d ? .05 : .32).applyQuaternion(_r.copy(this.root.quaternion).invert()); this.blob.position.set(this.pel.x + _a.x, .009, this.pel.z + _a.z); this.blob.scale.setScalar(d ? 1.9 : 1.15 + this.cr * .25); } const b = this.bones; b[0].position.copy(this.pel); for (let i = 0; i < b.length; i++) b[i].quaternion.copy(this.lq[i]); }
  // ---------------------------------------------------------------- ragdoll: verlet points solved against the level
  push(x, z, f = 1, y = 0) { this.imp = { x: x * f, y: y * f, z: z * f }; }
  startRag(s) {
    const D = this.D, B = D.B, inv = this.root.quaternion, N = ['Pelvis', 'Spine2', 'Neck', 'Head', 'L UpperArm', 'L Forearm', 'L Hand', 'R UpperArm', 'R Forearm', 'R Hand', 'L Thigh', 'L Calf', 'L Foot', 'R Thigh', 'R Calf', 'R Foot', 'L Toe0', 'R Toe0'], R = [.12, .14, .08, .1, .07, .05, .045, .07, .05, .045, .1, .07, .055, .1, .07, .055, .03, .03], im = this.imp || { x: 0, y: 0, z: 0 };
    const p = N.map((n, i) => { const w = this.wp[B[n]].clone(); if (n === 'Head') w.add(V(0, .1, -.02).applyQuaternion(this.wq[B[n]].clone().multiply(D.rq[B[n]].clone().invert()))); w.applyQuaternion(inv).add(this.root.position); const k = [1.1, 2.1, 2.2, 2.4, 1.8, 1.2, 1, 1.8, 1.2, 1, .9, .35, .1, .9, .35, .1, 0, 0][i], v = V((s.vx || 0) + im.x * k, im.y * k, (s.vz || 0) + im.z * k); return { p: w, o: w.clone().addScaledVector(v, -1 / 60), r: R[i] }; });
    const ix = Object.fromEntries(N.map((n, i) => [n, i])), C = [], c = (a, b, k = 1, min = 0) => { const d = p[ix[a]].p.distanceTo(p[ix[b]].p); C.push([ix[a], ix[b], min ? min : d, k, !!min]); };
    for (const [a, b] of [['Pelvis', 'Spine2'], ['Spine2', 'Neck'], ['Neck', 'Head'], ['Pelvis', 'Neck'], ['Pelvis', 'L Thigh'], ['Pelvis', 'R Thigh'], ['L Thigh', 'R Thigh'], ['L UpperArm', 'R UpperArm'], ['Neck', 'L UpperArm'], ['Neck', 'R UpperArm'], ['Spine2', 'L UpperArm'], ['Spine2', 'R UpperArm'], ['L UpperArm', 'R Thigh'], ['R UpperArm', 'L Thigh'], ['L UpperArm', 'L Thigh'], ['R UpperArm', 'R Thigh'], ['Spine2', 'Head']]) c(a, b, a === 'Spine2' && b === 'Head' || /UpperArm/.test(a) && /Thigh/.test(b) ? .35 : 1);
    for (const q of 'LR') { for (const [a, b] of [['UpperArm', 'Forearm'], ['Forearm', 'Hand'], ['Thigh', 'Calf'], ['Calf', 'Foot'], ['Foot', 'Toe0']]) c(`${q} ${a}`, `${q} ${b}`); c(`${q} Calf`, `${q} Toe0`, .4); c(`${q} Thigh`, `${q} Foot`, 1, .42); c(`${q} UpperArm`, `${q} Hand`, 1, .24); c(`${q} Hand`, 'Spine2', 1, .2); c(`${q} Calf`, 'Spine2', 1, .45); } c('L Calf', 'R Calf', 1, .14); c('L Foot', 'R Foot', 1, .12);
    this.rag = { p, C, ix, t: 0, n: { Larm: V(), Rarm: V(), Lleg: V(), Rleg: V() } }; const up = _q.copy(inv); for (const k in this.rag.n) this.rag.n[k].copy(V(k.endsWith('leg') ? 1 : 0, 0, 0)).applyQuaternion(up);
    if (this.gun && this.gun.visible) { const g = this.gun; this.gv = { v: V((s.vx || 0) + (Math.random() - .5) * 1.4 + im.x * .4, .9, (s.vz || 0) + (Math.random() - .5) * 1.4 + im.z * .4).applyQuaternion(inv.clone().invert()), q: E(0, Math.random() * 6, Math.PI / 2 * (Math.random() < .5 ? 1 : -1)), t: 0 }; void g; }
  }
  ragdoll(s, dt) {
    if (!this.rag) this.startRag(s); const g = this.rag, D = this.D, B = D.B, L = s.level; g.t += dt; g.acc = Math.min(.1, (g.acc || 0) + dt);
    while (g.acc >= 1 / 60) {
      g.acc -= 1 / 60; let mvd = 0; for (const q of g.p) { q.g = L ? L.floorAt(q.p.x, q.p.z, q.p.y) : 0; const low = q.p.y < q.g + q.r + .012, dm = low ? .8 : .992, vx = (q.p.x - q.o.x) * dm, vy = (q.p.y - q.o.y) * .992, vz = (q.p.z - q.o.z) * dm; q.o.copy(q.p); q.p.x += vx; q.p.y += vy - 9.8 / 3600; q.p.z += vz; mvd += Math.abs(vx) + Math.abs(vz) + Math.abs(vy); }
      for (let it = 0; it < 7; it++) { for (const [a, b, l, k, min] of g.C) { const p = g.p[a].p, q = g.p[b].p; _a.subVectors(q, p); const d = _a.length() || 1e-4; if (min && d >= l) continue; _a.multiplyScalar((d - l) / d * .5 * k); p.add(_a); q.sub(_a); } for (const q of g.p) if (q.p.y < q.g + q.r) q.p.y = q.g + q.r; }
      if (L) for (const i of [0, 3, 1, 12, 15, 6, 9, 11, 14]) { const q = g.p[i]; if (q.p.y > q.g + 1.4) continue; L.collide(q.p, q.r + .02); } g.still = mvd < .02 ? (g.still || 0) + 1 : 0;
    }
    // points back to bones
    const iq = this.root.quaternion.clone().invert(), P = n => g.p[g.ix[n]].p.clone().sub(this.root.position).applyQuaternion(iq), pel = P('Pelvis'), nk = P('Neck'), lt = P('L Thigh'), rt = P('R Thigh'), la = P('L UpperArm'), ra = P('R UpperArm'); this.pel.copy(pel);
    const fr = (up, rt2) => { const y = up.clone().normalize(), x = rt2.clone().addScaledVector(y, -rt2.dot(y)).normalize(), z = V().crossVectors(x, y); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
    const qp = fr(nk.clone().sub(pel), rt.sub(lt)), qc = fr(nk.sub(P('Spine2')).lerp(P('Neck').sub(pel), .5), ra.sub(la)); this.world(0, qp.clone().multiply(D.rq[0])); for (const [n, t] of [['Spine', .2], ['Spine1', .5], ['Spine2', .9], ['Neck', 1]]) this.world(B[n], qp.clone().slerp(qc, t).multiply(D.rq[B[n]]));
    const hd = P('Head').sub(this.wp[B.Head]), hq = fr(hd.addScaledVector(V(0, 0, 0), 0), V(1, 0, 0).applyQuaternion(qc)); this.world(B.Head, qc.clone().slerp(hq, .75).multiply(D.rq[B.Head]));
    for (const q of 'LR') for (const [t, a, b, c] of [['arm', 'UpperArm', 'Forearm', 'Hand'], ['leg', 'Thigh', 'Calf', 'Foot']]) {
      const l = D.limb[q + t], x = P(`${q} ${a}`), y = P(`${q} ${b}`), z = P(`${q} ${c}`), d1 = y.clone().sub(x), d2 = z.clone().sub(y), n = V().crossVectors(d1, d2), h = g.n[q + t], hl = h.clone().applyQuaternion(iq); if (t === 'leg') n.negate(); if (n.length() > .012) { n.normalize(); if (t === 'leg' && n.dot(V(1, 0, 0).applyQuaternion(qp)) < 0) n.negate(); hl.lerp(n, .3).normalize(); h.copy(hl).applyQuaternion(this.root.quaternion); } if (hl.lengthSq() < .1) hl.set(1, 0, 0);
      this.world(l.i, basis(d1, hl).multiply(l.ia)); this.world(l.j, basis(d2, hl).multiply(l.ib)); if (t === 'leg') { const f = B[`${q} Foot`], td = P(`${q} Toe0`).sub(z), r0 = D.rp[B[`${q} Toe0`]].clone().sub(D.rp[f]); this.world(f, basis(td, hl).multiply(basis(r0, V(1, 0, 0)).invert()).multiply(D.rq[f])); } else { this.lq[D.limb[q + 'hand'].i].slerp(D.lq[D.limb[q + 'hand'].i], Math.min(1, dt * 5)); this.fingers(q, 'loose'); }
    }
    if (this.gv && this.gv.t < 2) { const w = this.gv, o = this.gun; w.t += dt; w.v.y -= 9.8 * dt; o.position.addScaledVector(w.v, dt); if (o.position.y < .03) { o.position.y = .03; w.v.y *= -.2; w.v.x *= .6; w.v.z *= .6; } o.quaternion.slerp(w.q, 1 - Math.exp(-dt * 7)); }
    this.apply(); this.fall = g.t > 5 || g.still > 25 && g.t > 1.2 ? 1 : Math.min(.99, g.t / 5);
  }
}

// ---------------------------------------------------------------- first-person arms: the gloved arms of the second officer
export class Arms extends Rig {
  constructor() { super('cop2', null); this.mesh.frustumCulled = false; this.mesh.castShadow = false; this.root.position.set(0, -1.74, -.16); }
  geometry(D) {
    if (D.arms) return D.arms; const g = new THREE.BufferGeometry(), s = D.geo.attributes.skinIndex, w = D.geo.attributes.skinWeight, ok = new Set(Object.entries(D.B).filter(([n]) => /UpperArm|Forearm|Hand|Finger/.test(n)).map(x => x[1])), I = D.geo.index, out = []; for (const a in D.geo.attributes) g.setAttribute(a, D.geo.attributes[a]);
    const arm = v => { let k = 0; for (let j = 0; j < 4; j++) if (ok.has(s.getComponent(v, j))) k += w.getComponent(v, j); return k > .6; }; D.groups.forEach(([, st, c], i) => { const a = out.length; if (i === 0) for (let t = st; t < st + c; t += 3) { const q = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; if (q.every(arm)) out.push(...q); } if (i === 0) g.addGroup(a, out.length - a, i); }); g.setIndex(out); g.userData.shared = true; return D.arms = g;
  }
  grip(gun, off, offR) { this.D.lq.forEach((q, i) => this.lq[i].copy(q)); this.pel.copy(this.D.rp[0]); this.fk(); this.hold(gun.position.clone().sub(this.root.position), gun.quaternion, gun.userData, off && { ...off, p: off.p.clone().sub(this.root.position) }, offR && { ...offR, p: offR.p.clone().sub(this.root.position) }); this.apply(); }
}

// The player's own right leg, only shown while kicking.
export class Leg extends Rig {
  constructor() { super('cop2', null); this.mesh.frustumCulled = false; this.mesh.castShadow = false; this.root.visible = false; }
  geometry(D) {
    if (D.leg) return D.leg; const g = new THREE.BufferGeometry(), s = D.geo.attributes.skinIndex, w = D.geo.attributes.skinWeight, ok = new Set(['R Thigh', 'R Calf', 'R Foot', 'R Toe0'].map(n => D.B[n])), I = D.geo.index, out = []; for (const a in D.geo.attributes) g.setAttribute(a, D.geo.attributes[a]); const leg = v => { let k = 0; for (let j = 0; j < 4; j++) if (ok.has(s.getComponent(v, j))) k += w.getComponent(v, j); return k > .55; };
    D.groups.forEach(([, st, c], i) => { const a = out.length; if (i !== 0 && D.groups[i][0] !== 'equipment') return; for (let t = st; t < st + c; t += 3) { const q = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; if (q.every(leg)) out.push(...q); } if (out.length > a) g.addGroup(a, out.length - a, i); }); g.setIndex(out); g.userData.shared = true; return D.leg = g;
  }
  kick(t) { const D = this.D; D.lq.forEach((q, i) => this.lq[i].copy(q)); this.pel.copy(D.rp[0]); this.fk(); const q = ss(0, .32, t), h = ss(.36, .47, t), b = ss(.62, 1, t), f = V(.02, lerp(.1, 1.04, q) + h * .2, lerp(.15, -.3, q) - h * .6).lerp(V(.13, .05, .2), b); this.reach('Rleg', f, V(.12, .5, -1)); this.world(D.B['R Foot'], E(lerp(.2, 1.25, q) * (1 - b), 0, 0).multiply(D.rq[D.B['R Foot']])); this.apply(); }
}
