// Turns level data into merged, lit meshes. All geometry is generated here.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { textures, radial, canvasTex } from './tex.js';
import { H, SH, LV, DOOR_W, DOOR_H, YARD, LAMPS, BUILDINGS, BLOCKS, STAIRS, ROOMS, SIZES, carve, layerOf } from './level.js';
import { A } from './assets.js';

const I4 = () => new THREE.Matrix4();
export const U = { uLM: { value: null }, uLD: { value: null }, uR: { value: new THREE.Vector4(YARD.x0, YARD.z0, YARD.x1 - YARD.x0, YARD.z1 - YARD.z0) }, uFlash: { value: 0 }, uNV: { value: 0 }, uT: { value: 0 }, uS0: { value: null }, uS1: { value: null }, uSM: { value: [I4(), I4()] }, uSP: { value: [new THREE.Vector4(), new THREE.Vector4()] } };
const f1 = v => (Math.round(v * 100) / 100).toFixed(2);
// GLSL test for "under one of the roofs", generated from the building list.
export const INS = `bool ins(vec3 p,float e){ return ${BLOCKS.map(b => `(p.y<${f1(b.n * SH - .05)}&&p.x>${f1(b.x0)}-e&&p.x<${f1(b.x1)}+e&&p.z>${f1(b.z0)}-e&&p.z<${f1(b.z1)}+e)`).join('||')}; }`;
const GRID = `varying vec3 vWP; uniform sampler2D uLM,uLD,uS0,uS1; uniform vec4 uR; uniform float uFlash,uNV,uT; uniform mat4 uSM[2]; uniform vec4 uSP[2];
float lay(){ return clamp(floor((vWP.y+.15)/3.6),0.,2.); } vec2 luv(vec2 p){ vec2 u=(p-uR.xy)/uR.zw; u.y=(clamp(u.y,.002,.998)+lay())/3.; return u; }
vec4 lm(vec2 p){ vec4 t=texture2D(uLM,luv(p)); t.rgb*=t.rgb*2.5; return t; }
${INS}
float tap(sampler2D m,vec3 q){ float s=0.; for(int i=0;i<8;i++){ float a=float(i)*2.4; vec2 o=vec2(cos(a),sin(a))*(.0012+.0011*float(i)); s+=step(q.z-.0009,textureLod(m,q.xy+o,0.).r); } return s/8.; }
float castS(int i,sampler2D m,vec3 w){ vec4 k=uSP[i]; if(k.w<=0.) return 1.; float d=distance(w.xz,k.xz); if(d>6.5||w.y>k.y-.2||w.y<k.y-3.) return 1.; vec4 q=uSM[i]*vec4(w,1.); if(q.w<=0.) return 1.; vec3 u=q.xyz/q.w*.5+.5; if(u.x<.01||u.y<.01||u.x>.99||u.y>.99) return 1.; return mix(1.,tap(m,u),k.w*(1.-smoothstep(3.5,6.5,d))); }
float hsh(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q); return mix(mix(hsh(i),hsh(i+vec2(1,0)),q.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),q.x),q.y); }`;
// Room lighting for the building and props: the baked grid gives colour and amount, its direction map gives a real light
// direction (so bumps, gloss and shadows respond to the lamp that is actually there).
export function lit(mat, o = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', `#include <project_vertex>
#ifdef USE_INSTANCING
vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
vWP=(modelMatrix*vec4(transformed,1.)).xyz;
#endif`);
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GRID);
    f = f.replace('#include <lights_physical_fragment>', `float pud=0.,ly=vWP.y-lay()*3.6;
${o.dado ? `{ float y=ly+(vn(vWP.xz*3.+vWP.y)-.5)*.02; diffuseColor.rgb=mix(diffuseColor.rgb*vec3(${o.dado}),diffuseColor.rgb,smoothstep(1.24,1.25,y)); diffuseColor.rgb*=mix(1.,.35,smoothstep(.028,.02,abs(ly-1.26))); float g=smoothstep(.55,0.,ly)*vn(vWP.xz*2.+vWP.yy)*.6+smoothstep(2.7,3.4,ly)*vn(vWP.xz*1.3)*.4; diffuseColor.rgb*=1.-g; }` : ''}
${o.puddle ? `if(!ins(vWP,.1)){ float n=vn(vWP.xz*.35)*.55+vn(vWP.xz*1.1)*.3+vn(vWP.xz*3.7)*.15; pud=smoothstep(.55,.61,n); diffuseColor.rgb*=mix(.72,.3,pud); roughnessFactor=mix(roughnessFactor*.62,.04,pud);
 vec2 rp=vec2(0.); for(int i=0;i<2;i++){ vec2 g=vWP.xz*(3.+float(i)*2.3)+float(i)*7.,c=floor(g),q=fract(g)-.5; float t=fract(uT*1.6+hsh(c)); vec2 of=(vec2(hsh(c+3.),hsh(c+9.))-.5)*.5; float d=length(q-of); rp+=normalize(q-of+1e-4)*sin((d-t*.45)*48.)*smoothstep(.09,0.,abs(d-t*.45))*(1.-t)*.22; }
 normal=normalize(mix(normal,(viewMatrix*vec4(normalize(vec3(rp.x,1.,rp.y)),0.)).xyz,pud)); }` : ''}
${o.gloss ? `if(ly<.02){ float n=vn(vWP.xz*.6)*.6+vn(vWP.xz*2.3)*.4; roughnessFactor*=mix(1.,${o.gloss},smoothstep(.42,.68,n)); }` : ''}
#include <lights_physical_fragment>`)
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
vec3 gN=inverseTransformDirection(nonPerturbedNormal,viewMatrix); vec2 lp=vWP.xz+gN.xz*.3; vec4 lc=lm(lp); vec3 ld=texture2D(uLD,luv(lp)).rgb; bool inn=ins(vWP,.05); float shd=1.;
{ vec3 kv=vec3((ld.x*2.-1.)*14.,inn?2.7-ly:4.6-vWP.y,(ld.y*2.-1.)*14.); vec3 kd=normalize(kv); float g=dot(gN,kd); if(uSP[0].w>0.&&gN.y>-.5) shd=castS(0,uS0,vWP+gN*.03)*castS(1,uS1,vWP+gN*.03);
  if(g>0.&&ld.z>.01){ IncidentLight kl; kl.visible=true; kl.direction=(viewMatrix*vec4(kd,0.)).xyz; kl.color=lc.rgb*3.14159*.72*ld.z*shd*min(3.,1./max(.24,g))*smoothstep(0.,.12,g); RE_Direct(kl,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); } }`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
#ifdef USE_ENVMAP
{ float ek=clamp(dot(lc.rgb,vec3(.5)),0.,.9)+.012+(inn?0.:uFlash*1.2+.05); radiance*=ek*mix(1.,shd,.4); iblIrradiance*=0.; }
#endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ vec3 wN=inverseTransformDirection(normal,viewMatrix), c=lc.rgb; 
  float up=max(wN.y,0.), dn=max(-wN.y,0.), sd=1.-up-dn, k=up*1.05+dn*.42+max(sd,0.)*(.62+.4*smoothstep(0.,2.3,ly)); k*=mix(1.,.36,ld.z*(1.-dn*.8))*mix(1.,shd,.45);
  float ao=mix(lc.a,1.,smoothstep(0.,1.1,ly)*(1.-dn));
#ifdef USE_ROUGHNESSMAP
  ao*=mix(1.,texture2D(roughnessMap,vRoughnessMapUv).r,.75);
#endif
  if(!inn) c+=vec3(.5,.62,.85)*uFlash*(.35+.65*up);
  c+=vec3(.42)*uNV*(.55+.45*up);
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*c*k*ao; }`);
    s.fragmentShader = f.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb=dot(gl_FragColor.rgb,vec3(1.))>=0.?min(gl_FragColor.rgb,vec3(40.)):vec3(0.);');
  };
  mat.customProgramCacheKey = () => 'lit' + (o.dado || '') + (o.puddle ? 'p' : '') + (o.gloss || ''); return mat;
}

export class Builder {
  constructor() { this.g = {}; this.oy = 0; }
  add(mat, geo, m, uv = .5) { // world-space planar UVs
    if (geo.index) geo = geo.toNonIndexed(); if (m) geo.applyMatrix4(m); if (this.oy) geo.translate(0, this.oy, 0);
    const p = geo.attributes.position, n = geo.attributes.normal, u = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (ay > ax && ay > az) { u[i * 2] = x * uv; u[i * 2 + 1] = z * uv; } else if (ax > az) { u[i * 2] = z * uv; u[i * 2 + 1] = y * uv; } else { u[i * 2] = x * uv; u[i * 2 + 1] = y * uv; }
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(u, 2)); for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    (this.g[mat] ||= []).push(geo);
  }
  box(mat, cx, cy, cz, w, h, d, ry = 0, uv = .5, rx = 0, rz = 0) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)); m.setPosition(cx, cy, cz); this.add(mat, new THREE.BoxGeometry(w, h, d), m, uv);
  }
  cyl(mat, cx, cy, cz, r, h, ax = 'y', seg = 14, r2 = r, uv = .5) {
    const m = new THREE.Matrix4(); if (ax === 'x') m.makeRotationZ(Math.PI / 2); if (ax === 'z') m.makeRotationX(Math.PI / 2); m.setPosition(cx, cy, cz); this.add(mat, new THREE.CylinderGeometry(r2, r, h, seg), m, uv);
  }
  flush(parent, mats) { for (const k in this.g) { const me = new THREE.Mesh(mergeGeometries(this.g[k]), mats[k]); me.castShadow = me.receiveShadow = true; me.matrixAutoUpdate = false; parent.add(me); } this.g = {}; }
}

export function makeMats() {
  const T = textures(), X = A.tex, S = (t, o = {}, l) => lit(new THREE.MeshStandardMaterial({ ...t, roughness: .9, metalness: 0, envMap: A.env, envMapIntensity: .6, ...o }), l);
  const P = (k, o = {}, l) => S({ map: X[`t_${k}_c`], normalMap: X[`t_${k}_n`], roughnessMap: X[`t_${k}_o`], metalnessMap: X[`t_${k}_o`] }, { roughness: 1, metalness: 1, ...o }, l), tint = c => S(T.cloth, { color: c });
  return { T, plaster: P('plaster', { color: 0xe6dcc0 }, { dado: '.23,.5,.46' }), beige: P('beige', { color: 0xd9d6c6 }, { dado: '.36,.5,.66' }), paint: P('paint', { color: 0xc9d2c0 }, { dado: '.5,.62,.6' }), block: P('block', { color: 0xb9b6ad }), walltile: P('walltile'), brick: P('brick'), extp: P('beige', { color: 0xc9a98a }), exta: P('beige', { color: 0xc2b795 }),
    concrete: P('floor', {}, { gloss: '.42' }), deck: P('floor', { color: 0x9a968c }, { puddle: 1 }), stair: P('floor', { color: 0xb9b2a4 }), cloth2: tint(0x3d6a5a), tile: P('tile', {}, { gloss: '.35' }), lino: P('lino', { color: 0xb3aaa0 }, { gloss: '.5' }), roof: P('roof'), mud: P('mud', {}, { puddle: 1 }), track: P('track', {}, { puddle: 1 }), asphalt: P('asphalt', {}, { puddle: 1 }), wood: P('wood', { color: 0xc9a27c }), plank: P('plank'), ceil: P('plaster', { color: 0xc9c4b4 }),
    metal: P('metal', { color: 0x9da39d }), loom: P('green'), dark: P('metal', { color: 0x4a4c4e }), red: P('metal', { color: 0xc4513a }), blue: P('metal', { color: 0x5f93b0 }), yellow: P('metal', { color: 0xe0a83a }), shutter: P('shutter'),
    sack: S(T.sack, { roughness: 1 }), paper: tint(0xcfc4a4), sheet: tint(0x7d8f9a), cloth: tint(0x7a4f3c), dyeR: S({}, { color: 0x7a1626, roughness: .06, envMapIntensity: 1.2 }), dyeB: S({}, { color: 0x123a72, roughness: .06, envMapIntensity: 1.2 }), door: P('plank', { color: 0x9fb8b0 }), white: S({}, { color: 0xd8dcd8, roughness: .18, envMapIntensity: 1 }), chrome: S({}, { color: 0xb8bcc0, roughness: .22, metalness: 1, envMapIntensity: 1.2 }) };
}
const propMats = {};
function propMat(name, i) { return propMats[name + i] ||= (() => { const X = A.tex, k = `p_${name}_${i}_`; return lit(new THREE.MeshStandardMaterial({ map: X[k + 'c'] || null, normalMap: X[k + 'n'] || null, roughnessMap: X[k + 'o'] || null, metalnessMap: X[k + 'o'] || null, roughness: X[k + 'o'] ? 1 : .7, metalness: X[k + 'o'] ? 1 : 0, envMap: A.env, envMapIntensity: .8, side: THREE.DoubleSide })); })(); }
export function propMesh(name) { const m = A.mesh['p_' + name]; if (!m) return null; const g = m.geo; if (!g.groups.length) m.head.groups.forEach(([, s, c], i) => g.addGroup(s, c, i)); return new THREE.Mesh(g, m.head.groups.map((_, i) => propMat(name, i))); }
// Scanned models stand in for these simple boxes: [model, turn]
const FIT = { crate: 'wooden_crate_02', desk: 'metal_office_desk', table: 'WoodenTable_03', sofa: 'Sofa_01' };

function prop(B, p, r) {
  if (FIT[p.type] || p.type === 'barrels') return;
  const { x, z, w, h, d } = p, b = (m, ox, y, oz, W, Hh, D, ry = 0, uv = .5) => B.box(m, x + ox, y, z + oz, W, Hh, D, ry, uv);
  switch (p.type) {
    case 'loom': {
      for (const s of [-1, 1]) { const e = s * (w / 2 - .07); for (const t of [-1, 0, 1]) b('loom', e, .7, t * (d / 2 - .06), .1, 1.4, t ? .12 : .09); for (const y of [.3, .78, 1.38]) b('loom', e, y, 0, .1, .1, d); b('loom', e, 1.05, -.3, .07, .5, .5); b('dark', s * (w / 2 - .2), .07, 0, .3, .14, d); B.cyl('dark', x + e + s * .06, .52, z - .32, .22, .04, 'x', 16); B.cyl('dark', x + e + s * .06, .95, z + .1, .12, .04, 'x', 14); }
      b('loom', 0, 1.3, -.1, w - .2, .1, .14); b('dark', 0, .25, .3, w - .2, .1, .1); b('dark', 0, .25, -.3, w - .2, .1, .1);
      B.cyl('sack', x, .72, z + .42, .2, w - .35, 'x', 16); B.cyl('dark', x, .95, z - .45, .09, w - .25, 'x', 10); B.cyl('loom', x + w / 2 - .02, .8, z + .1, .34, .06, 'x', 18);
      b('sack', 0, .98, 0, w - .4, .015, .95); for (let i = 0; i < 6; i++) B.cyl('yellow', x - 1.1 + i * .44, 1.12, z - .28, .035, .2, 'y', 8, .02);
      b('wood', 0, 1.06, .12, w - .3, .07, .08); break; }
    case 'bales': {
      const nx = Math.max(1, Math.round(w / 1.05)), nz = Math.max(1, Math.round(d / .75)), ny = Math.max(1, Math.round(h / .72)), W = w / nx, D = d / nz, Hh = h / ny;
      for (let k = 0; k < ny; k++) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const cx = (i + .5) * W - w / 2 + (r() - .5) * .04, cz = (j + .5) * D - d / 2 + (r() - .5) * .04, cy = (k + .5) * Hh, ry = (r() - .5) * .07; b('sack', cx, cy, cz, W - .04, Hh - .03, D - .04, ry, .9); for (const s of [-.27, .27]) b('dark', cx + s * W, cy, cz, .025, Hh - .015, D - .025, ry); } break; }
    case 'crate': { b('wood', 0, h / 2, 0, w - .06, h - .06, d - .06, 0, .7); for (const s of [-1, 1]) for (const y of [.06, h - .06]) { b('wood', 0, y, s * (d / 2 - .02), w, .11, .05, 0, 1); b('wood', s * (w / 2 - .02), y, 0, .05, .11, d, 0, 1); } for (const s of [-1, 1]) for (const t of [-1, 1]) b('wood', s * (w / 2 - .04), h / 2, t * (d / 2 - .02), .1, h, .06, 0, 1.3); break; }
    case 'desk': case 'table': { b('wood', 0, h - .03, 0, w, .06, d, 0, .8); for (const s of [-1, 1]) for (const t of [-1, 1]) b('wood', s * (w / 2 - .07), h / 2 - .03, t * (d / 2 - .07), .07, h - .06, .07); if (p.type === 'desk') { b('wood', w / 2 - .28, .42, 0, .46, .66, d - .12, 0, .8); b('paper', -.3, h + .012, .1, .3, .02, .22, .3); b('paper', -.7, h + .03, -.15, .24, .06, .32, -.1); b('dark', .35, h + .09, -.1, .24, .16, .18, .4); } else { for (const s of [-1, 1]) { b('wood', 0, .44, s * (d / 2 + .02), w, .05, .28, 0, .8); } B.cyl('metal', x - .4, h + .06, z + .1, .035, .12, 'y', 10); B.cyl('blue', x + .3, h + .09, z - .15, .09, .18, 'y', 12, .06); } break; }
    case 'shelf': { const L = w > d; for (const s of [-1, 1]) b('wood', L ? s * (w / 2 - .02) : 0, h / 2, L ? 0 : s * (d / 2 - .02), L ? .05 : w, h, L ? d : .05); b('wood', L ? 0 : (x > 4 ? w / 2 - .01 : 0), h / 2, 0, L ? w : .03, h, L ? .03 : d); for (let k = 0; k < 5; k++) { const y = .05 + k * (h - .08) / 4; b('wood', 0, y, 0, w, .04, d); if (k < 4) for (let q = -.46; q < .44; q += .07) if (r() < .8) { const t = .2 + r() * .16, c = ['paper', 'red', 'blue', 'cloth'][r() * 4 | 0]; b(c, L ? q * w : 0, y + .02 + t / 2, L ? 0 : q * d, L ? w * .058 : w * .7, t, L ? d * .7 : d * .058); } } break; }
    case 'locker': { const n = Math.round(w / .5); for (let i = 0; i < n; i++) { const cx = (i + .5) * w / n - w / 2; b('blue', cx, h / 2, 0, w / n - .02, h, d); for (const t of [-1, 1]) { for (let q = 0; q < 3; q++) b('dark', cx, h - .22 - q * .05, t * (d / 2 + .003), w / n * .5, .015, .01); b('dark', cx + w / n * .32, h / 2, t * (d / 2 + .012), .025, .12, .03); } } break; }
    case 'bed': { b('sheet', 0, .48, .05, w - .06, .14, d - .1); b('paper', 0, .58, -d / 2 + .3, .55, .1, .32); b('cloth', 0, .565, .45, w - .02, .05, .9); for (const s of [-1, 1]) { b('dark', s * (w / 2 - .03), .38, 0, .05, .06, d); for (const t of [-1, 1]) b('dark', s * (w / 2 - .03), .4, t * (d / 2 - .03), .05, .8, .05); } for (const t of [-1, 1]) b('dark', 0, .78, t * (d / 2 - .03), w, .04, .04); break; }
    case 'sofa': b('cloth', 0, .24, 0, w, .42, d, 0, 1); b('cloth', 0, .6, -d / 2 + .12, w, .6, .24, 0, 1); for (const s of [-1, 1]) b('cloth', s * (w / 2 - .1), .4, 0, .2, .5, d, 0, 1); break;
    case 'counter': b('wood', 0, h / 2, 0, w - .1, h, d, 0, .8); b('metal', 0, h, 0, w + .06, .05, d + .06); B.cyl('metal', x, h + .2, z + .6, .24, .36, 'y', 18); B.cyl('dark', x, h + .12, z - .5, .16, .2, 'y', 16); break;
    case 'sink': b('walltile', 0, .4, 0, w, .8, d - .08, 0, 1.6); b('white', 0, .84, 0, w + .04, .07, d); for (const s of [-1, 1]) { b('dark', s * w / 4, .872, .02, .42, .012, .3); B.cyl('chrome', x + s * w / 4, .98, z - d / 2 + .08, .014, .2, 'y', 10); B.cyl('chrome', x + s * w / 4, 1.07, z - d / 2 + .15, .011, .16, 'z', 10); b('chrome', s * w / 4, 1.55, -d / 2 + .02, .46, .6, .015); } break;
    case 'stall': for (const s of [-1, 0, 1]) b('plank', s * (w / 2 - .02), 1, 0, .04, 1.9, d, 0, .7); for (const s of [-.75, .75]) { b('door', s, 1.02, d / 2 - .02, w / 2 - .12, 1.8, .04, 0, .8); b('chrome', s + .5, 1.05, d / 2 + .015, .03, .12, .03); } break;
    case 'generator': b('yellow', 0, .85, 0, w, 1.2, d); b('dark', 0, .13, 0, w + .1, .26, d + .06); for (let i = 0; i < 9; i++) b('dark', -1.1 + i * .16, .9, d / 2 + .01, .06, .8, .03); b('dark', .8, 1, d / 2 + .02, .7, .5, .05); for (let i = 0; i < 3; i++) B.cyl('metal', x + .6 + i * .2, 1.1, z + d / 2 + .06, .06, .03, 'z', 12); B.cyl('dark', x - .9, 2.4, z, .09, 1.9, 'y', 12); B.cyl('dark', x - .9, 1.55, z - .1, .18, .5, 'y', 14); break;
    case 'breaker': b('metal', 0, 1.3, 0, .24, 1.3, .8); b('red', -.13, 1.3, 0, .03, .3, .1); b('dark', -.13, 1.7, 0, .02, .16, .55); for (const s of [-.25, 0, .25]) B.cyl('dark', x, 2.65, z + s, .03, 1.4, 'y', 8); break;
    case 'barrels': { const n = w > 2 ? 3 : 2; for (let i = 0; i < n; i++) { const cx = x - w / 2 + (i + .5) * w / n, m = ['red', 'blue', 'dark'][(i + (x | 0)) % 3]; B.cyl(m, cx, .48, z, .33, .94, 'y', 20); for (const y of [.05, .33, .64, .93]) B.cyl(m, cx, y, z, .345, .03, 'y', 20); } break; }
    case 'vat': { const m = x > 40 ? 'dyeB' : 'dyeR'; B.cyl('metal', x, h / 2, z, w / 2, h, 'y', 28); B.cyl('dark', x, h - .03, z, w / 2 + .05, .08, 'y', 28); B.cyl(m, x, h + .015, z, w / 2 - .08, .02, 'y', 28); B.cyl('metal', x + .5, 2.2, z, .05, 2.2, 'y', 10); break; }
    case 'cart': b('dark', 0, .45, 0, w, .08, d); b('sack', 0, .62, .1, w - .2, .28, d - .5, .05, .9); for (const s of [-1, 1]) for (const t of [-1, 1]) B.cyl('dark', x + s * (w / 2 - .08), .2, z + t * (d / 2 - .3), .2, .08, 'x', 16); b('metal', 0, .9, -d / 2 + .05, w, .05, .05); break;
    case 'tank': B.cyl('dark', x, .1, z, w / 2, .2, 'y', 24); B.cyl('blue', x, h * .52, z, w / 2 - .06, h * .8, 'y', 26); for (const y of [.35, .8, 1.25, 1.7]) B.cyl('blue', x, y, z, w / 2 - .02, .05, 'y', 26); B.cyl('dark', x, h - .1, z, .34, .16, 'y', 18); B.cyl('metal', x + w / 2 + .06, 1, z, .035, 2, 'y', 8); break;
    case 'board': b('dark', 0, 1.35, 0, w > d ? w : .05, 1, w > d ? .05 : d); b('wood', 0, .84, 0, w > d ? w : .1, .05, w > d ? .1 : d); for (const s of [-1, 1]) b('wood', w > d ? s * (w / 2 - .1) : 0, .95, w > d ? 0 : s * (d / 2 - .1), .07, 1.9, .07); for (let i = 0; i < 5; i++) b('paper', w > d ? 0 : .031, 1.65 - i * .14, (r() - .5) * .3, .004, .018, d * (.3 + r() * .35), 0, 1); break;
    case 'carrom': b('wood', 0, h - .04, 0, w, .06, d, 0, 1.2); b('plank', 0, h, 0, w - .12, .012, d - .12, 0, 1.4); for (const s of [-1, 1]) { b('dark', s * (w / 2 - .02), h + .01, 0, .045, .05, d); b('dark', 0, h + .01, s * (d / 2 - .02), w, .05, .045); for (const t of [-1, 1]) { b('dark', s * (w / 2 - .1), h + .008, t * (d / 2 - .1), .055, .004, .055); b('wood', s * .28, (h - .06) / 2, t * .28, .05, h - .08, .05); } } for (let i = 0; i < 13; i++) { const a = i * 2.4, q = .02 + i * .016; B.cyl(i % 2 ? 'dark' : 'paper', x + Math.cos(a) * q, h + .012, z + Math.sin(a) * q, .015, .01, 'y', 12); } break;
    case 'line': { for (const s of [-1, 1]) B.cyl('dark', x + s * w / 2, h / 2, z, .025, h, 'y', 8); B.cyl('paper', x, h - .04, z, .006, w, 'x', 5); let q = -w / 2 + .3; while (q < w / 2 - .7) { const l = .5 + r() * .8, t = .7 + r() * .55; b(['sheet', 'cloth', 'cloth2', 'paper', 'red'][r() * 5 | 0], q + l / 2, h - .05 - t / 2, (r() - .5) * .04, l, t, .015, (r() - .5) * .08, 1); q += l + .1; } break; }
    case 'truck': b('wood', 0, 1.15, -.9, w, .12, 3.7); for (const s of [-1, 1]) b('yellow', s * (w / 2 - .04), 1.6, -.9, .08, .8, 3.7); b('yellow', 0, 1.6, -2.72, w, .8, .08); b('sack', 0, 1.75, -.9, w - .3, .9, 3.3, .02, .8); b('blue', 0, 1.35, 1.9, w - .05, 1.7, 1.6); b('dark', 0, 1.8, 2.72, w - .4, .7, .03); b('red', 0, 2.3, 1.9, w + .02, .16, 1.7); b('dark', 0, .6, 0, 1, .2, d); for (const s of [-1, 1]) for (const t of [-1.9, -.9, 1.8]) B.cyl('dark', x + s * (w / 2 - .18), .5, z + t, .5, .3, 'x', 20); break;
  }
}

// Painted Bangla signs: the mill's name, room names beside doors, floor numbers in the stairwells, slogans in the yard.
const ROOM_BN = { office: 'ম্যানেজারের কক্ষ', records: 'নথি কক্ষ', canteen: 'ক্যান্টিন', dorm: 'শয়ন কক্ষ', gen: 'জেনারেটর', guard: 'প্রহরী কক্ষ', loading: 'মাল খালাস', loom: 'তাঁত ঘর', dye: 'রং ঘর', bale: 'বেল গুদাম', packing: 'প্যাকিং', weigh: 'ওজন ঘর', tools: 'যন্ত্রপাতি', bunka: 'কক্ষ ১', bunkb: 'কক্ষ ২', wash: 'গোসলখানা', mess: 'মেস', common: 'বৈঠকখানা', care: 'তত্ত্বাবধায়ক', clinic: 'চিকিৎসা কেন্দ্র', accounts: 'হিসাব শাখা', meeting: 'সভা কক্ষ', switch: 'বিদ্যুৎ কক্ষ', director: 'পরিচালকের কক্ষ', archive: 'পুরাতন নথি', drawing: 'নকশা শাখা', flat: 'কর্মচারী বাসা', tank: 'পাম্প ঘর', fam1: 'বাসা ১', fam2: 'বাসা ২', bath1: 'গোসলখানা', school: 'নৈশ বিদ্যালয়', union: 'শ্রমিক ইউনিয়ন', linen: 'কাপড় ঘর', conf: 'সম্মেলন কক্ষ', ledger: 'খাতা শাখা', comp: 'কম্পিউটার কক্ষ', bunkc: 'কক্ষ ৩', bunkd: 'কক্ষ ৪', bath2: 'গোসলখানা', club: 'ক্যারম ক্লাব', loft: 'কাপড় শুকানো', den: 'প্রবেশ নিষেধ' };
const signTex = {};
function signs(root, L) {
  const put = (t, x, y, z, ry, w, h, o = {}) => {
    const k = t + w + h + (o.bg || ''), m = signTex[k] ||= lit(new THREE.MeshStandardMaterial({ map: canvasTex(256, (c, n) => { c.canvas.height = Math.round(n * h / w * (o.res || 1)); c.canvas.width = n * (o.res || 1); const W = c.canvas.width, Hh = c.canvas.height; c.fillStyle = o.bg || '#d9cfae'; c.fillRect(0, 0, W, Hh); c.strokeStyle = o.fg || '#7a1d14'; c.lineWidth = Hh * .04; if (!o.plain) c.strokeRect(Hh * .07, Hh * .07, W - Hh * .14, Hh - Hh * .14); c.fillStyle = o.fg || '#7a1d14'; c.textAlign = 'center'; c.textBaseline = 'middle'; const L2 = t.split('|'); L2.forEach((q, i) => { let f = Hh / L2.length * .52; c.font = '700 ' + f + 'px "Nirmala UI","Noto Sans Bengali",Vrinda,sans-serif'; const tw = c.measureText(q).width; if (tw > W * .88) { f *= W * .88 / tw; c.font = '700 ' + f + 'px "Nirmala UI","Noto Sans Bengali",Vrinda,sans-serif'; } c.fillText(q, W / 2, Hh * (i + .5) / L2.length); }); c.globalAlpha = .16; c.fillStyle = '#2a1c10'; for (let i = 0; i < 26; i++) c.fillRect((i * 97) % W, (i * 53) % Hh, 2 + i % 5, 6 + i * 7 % 40); }), roughness: .75, envMap: A.env, envMapIntensity: .3 }));
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.y = ry; q.receiveShadow = true; q.matrixAutoUpdate = false; q.updateMatrix(); root.add(q);
  };
  put('মেঘনা জুট মিলস লিঃ  নং ৪', 22, 6.35, 30.2, 0, 11, 1.1, { res: 4 }); put('মেঘনা জুট মিলস লিঃ  নং ৪', -.2, 5.6, 7, -Math.PI / 2, 6, .8, { res: 3 }); put('শ্রমিক নিবাস', 57.8, 6.7, 44, -Math.PI / 2, 4.4, .75, { res: 3 }); put('প্রশাসনিক ভবন', 12, 6.7, 41.8, Math.PI, 4.6, .75, { res: 3 }); put('গুদাম ঘর', 57.8, 2.75, 13.2, -Math.PI / 2, 2.8, .55, { res: 2 });
  put('ধূমপান নিষেধ', 20, 2.05, 14.13, 0, 1.5, .4, { bg: '#b3261a', fg: '#f4ead0' }); put('নিরাপত্তা সবার আগে', 27.5, 2.4, 29.87, Math.PI, 3, .5, { bg: '#1d5a48', fg: '#f0e7c8', res: 2 }); put('আগুন লাগলে ঘণ্টা বাজান', 26, 2.3, 11.13, 0, 1.8, .36, { bg: '#b3261a', fg: '#f4ead0', res: 2 }); put('দুনিয়ার মজদুর|এক হও', 74.5, SH + 2.1, 47.87, Math.PI, 2.2, .8, { bg: '#a3221a', fg: '#f6e9b8', res: 2 });
  const FL = ['নিচতলা', 'দোতলা', 'তিনতলা', 'ছাদ']; for (const t of STAIRS) for (let f = 0; f <= t.top; f++) { const e = t.end > 0; put('সিঁড়ি · ' + (t.id === 'sd' && f === 2 ? FL[3] : FL[f]), t.mx, f * SH + 2.68, e ? t.z1 + .135 : t.z0 - .135, e ? 0 : Math.PI, 1.5, .4, { bg: '#e6dfc6', fg: '#16414c' }); }
  for (const d of L.doors) { const v = d.axis === 'V', y = d.y + 1.72; for (const e of [-1, 1]) { const a = L.roomAt(d.x + (v ? e * .6 : 0), d.z + (v ? 0 : e * .6), d.y), o = L.roomAt(d.x - (v ? e * .6 : 0), d.z - (v ? 0 : e * .6), d.y), n = a && ROOM_BN[a.id]; if (!n || !(d.ext || o?.hall)) continue; const g = DOOR_W / 2 + .42; put(n, d.x + (v ? -e * .132 : g), y, d.z + (v ? g : -e * .132), v ? (e > 0 ? -Math.PI / 2 : Math.PI / 2) : e > 0 ? Math.PI : 0, .62, .2, { bg: '#e9e1c6', fg: '#1b2f38', plain: true }); } }
}
export function buildWorld(scene, L, M) {
  const root = new THREE.Group(); scene.add(root); const B = new Builder(), r = L.rand;
  // walls: every room gets its own finish, every building its own facade
  const at = (x, z, f) => L.roomAt(x, z, f * SH), inner = q => !q ? null : q.wet ? 'walltile' : { mill: 'plaster', godown: 'block', quarters: 'paint', admin: 'beige' }[BUILDINGS.find(b => q.x0 >= b.x0 && q.x1 <= b.x1 && q.z0 >= b.z0 && q.z1 <= b.z1).id], FAC = { mill: 'brick', godown: 'brick', quarters: 'extp', admin: 'exta' }, cuts = [...new Set(ROOMS.flatMap(q => [q.x0, q.x1]))], cutz = [...new Set(ROOMS.flatMap(q => [q.z0, q.z1]))];
  for (const { b, a, f: fl = 0 } of L.wallPieces) {
    if (a === 'P') { B.box('exta', (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2, b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0, 0, .42); B.box('concrete', (b.x0 + b.x1) / 2, b.y1 + .03, (b.z0 + b.z1) / 2, b.x1 - b.x0 + .1, .07, b.z1 - b.z0 + .1, 0, .5); continue; }
    if (a === 'Y') { B.box('brick', (b.x0 + b.x1) / 2, b.y1 / 2, (b.z0 + b.z1) / 2, b.x1 - b.x0, b.y1, b.z1 - b.z0, 0, .45); B.box('roof', (b.x0 + b.x1) / 2, b.y1 + .03, (b.z0 + b.z1) / 2, b.x1 - b.x0 + .1, .06, b.z1 - b.z0 + .1, 0, .5); continue; }
    const hz = a === 'H', s0 = hz ? b.x0 : b.z0, s1 = hz ? b.x1 : b.z1, f = hz ? (b.z0 + b.z1) / 2 : (b.x0 + b.x1) / 2, cs = [s0, ...(hz ? cuts : cutz).filter(c => c > s0 + .02 && c < s1 - .02).sort((p, q) => p - q), s1], h = b.y1 - b.y0, y = (b.y0 + b.y1) / 2;
    for (let i = 0; i + 1 < cs.length; i++) for (const sd of [-1, 1]) { const m = (cs[i] + cs[i + 1]) / 2, l = cs[i + 1] - cs[i], px = hz ? m : f + sd * .4, pz = hz ? f + sd * .4 : m, q0 = at(px, pz, fl), q = q0 && !q0.open ? q0 : null, bl = BUILDINGS.find(k => (hz ? m : f) > k.x0 - .3 && (hz ? m : f) < k.x1 + .3 && (hz ? f : m) > k.z0 - .3 && (hz ? f : m) < k.z1 + .3), mt = inner(q) || L.inside(px, pz, fl * SH + 1) && 'plaster' || FAC[bl?.id] || 'brick', uv = mt === 'brick' ? .5 : mt === 'walltile' ? .7 : .42; if (hz) B.box(mt, m, y, f + sd * .06, l, h, .12, 0, uv); else B.box(mt, f + sd * .06, y, m, .12, h, l, 0, uv); }
  }
  const wellOf = q => ({ x0: q.x0, x1: q.x1, z0: q.h0, z1: q.h1 }), holes = f => STAIRS.filter(q => q.fl.includes(f)).map(wellOf);
  for (const q of ROOMS) {
    const k = inner(q), y = q.f * SH, mt = q.open ? null : q.wet ? 'tile' : k === 'beige' || ['office', 'care', 'common', 'director', 'flat', 'union'].includes(q.id) ? 'lino' : 'concrete'; const nest = q.stair ? [] : STAIRS.filter(t => t.top >= q.f).map(t => ({ x0: t.x0, x1: t.x1, z0: t.z0, z1: t.z1 }));
    if (mt) for (const c of carve(q, [...nest, ...(q.f ? holes(q.f - 1) : [])])) B.box(mt, (c.x0 + c.x1) / 2, y - (q.f ? .02 : .05), (c.z0 + c.z1) / 2, c.x1 - c.x0, q.f ? .044 : .1, c.z1 - c.z0, 0, q.wet ? .55 : .36);
    if (!q.open && (q.f || k === 'beige' || k === 'paint' || k === 'walltile' || q.stair)) for (const c of carve(q, [...nest, ...holes(q.f)])) B.box('ceil', (c.x0 + c.x1) / 2, y + H - .02, (c.z0 + c.z1) / 2, c.x1 - c.x0, .045, c.z1 - c.z0, 0, .4);
  }
  // slabs, roofs and beams
  for (const c of L.slabs) {
    const x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2, w = c.x1 - c.x0, d = c.z1 - c.z0, y = c.f * SH, deck = c.top && c.b?.deck; B.box('ceil', x, y - .125, z, w, .15, d, 0, .4); if (c.band) { B.box('concrete', x, y - .1, z, w + .3, .22, d + .06, 0, .5); continue; }
    const o = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b2]) => { const ex = a ? (a < 0 ? c.x0 === c.b.x0 : c.x1 === c.b.x1) : b2 < 0 ? c.z0 === c.b.z0 : c.z1 === c.b.z1; return ex && !L.inside(x + a * (w / 2 + .3), z + b2 * (d / 2 + .3), y - 1) ? 1 : 0; });
    if (deck) { B.box('deck', x, y - .02, z, w, .05, d, 0, .3); continue; } const over = c.top ? .6 : .2, W = w + (o[0] + o[1]) * over, D = d + (o[2] + o[3]) * over, X = x + (o[1] - o[0]) * over / 2, Z = z + (o[3] - o[2]) * over / 2;
    if (c.top) { B.box('roof', X, y + .03, Z, W, .09, D, 0, .45); for (const [i, a, b2] of [[0, -1, 0], [1, 1, 0], [2, 0, -1], [3, 0, 1]]) if (o[i]) B.box('dark', X + a * W / 2, y + .03, Z + b2 * D / 2, a ? .06 : W, .15, a ? D : .06); }
    else for (const [i, a, b2] of [[0, -1, 0], [1, 1, 0], [2, 0, -1], [3, 0, 1]]) if (o[i]) B.box('concrete', x + a * (w / 2 + .16), y - .1, z + b2 * (d / 2 + .16), a ? .12 : w + .4, .22, a ? d + .4 : .12, 0, .5); // a painted band marks each floor on the outside
  }
  for (const b of BLOCKS) { const d = b.z1 - b.z0, z = (b.z0 + b.z1) / 2; if (b.b === 'mill' || b.b === 'godown') for (const f of b.hollow ? [b.n] : Array.from({ length: b.n }, (_, i) => i + 1)) { const y = f * SH - .2; for (let q = b.x0 + 2; q < b.x1; q += 4) { const cut = holes(f - 1).some(h => q > h.x0 - .1 && q < h.x1 + .1); if (cut) continue; B.box('dark', q, y - .1, z, .12, .2, d - .3); if (f === b.n) for (let k = b.z0 + 1; k < b.z1 - 1; k += 3) B.box('dark', q + 2, y - .03, k, 4, .05, .07); } } }
  for (const b of BUILDINGS) { const n = Math.max(...BLOCKS.filter(k => k.b === b.id && k.x0 === b.x0 && k.z0 === b.z0).map(k => k.n)), x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; B.box('concrete', x, -.055, z, b.x1 - b.x0 + .24, .1, b.z1 - b.z0 + .24, 0, .3); B.cyl('dark', b.x0 - .16, n * SH / 2, b.z0 + 1, .05, n * SH, 'y', 10); B.cyl('dark', b.x0 + 1, n * SH / 2, b.z0 - .16, .05, n * SH, 'y', 10); }
  // staircases: concrete steps with worn metal nosings, steel handrails and balusters
  for (const c of L.steps) { const w = c.x1 - c.x0, d = c.z1 - c.z0; B.box('stair', (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, (c.z0 + c.z1) / 2, w, c.y1 - c.y0, d, 0, .6); if (d < .5) { const t = STAIRS.find(q => c.x0 > q.x0 && c.x1 < q.x1 && c.z0 > q.z0 - .1 && c.z1 < q.z1 + .1), up = c.x1 < t.mx ? t.end : -t.end; B.box('dark', (c.x0 + c.x1) / 2, c.y1 + .002, up > 0 ? c.z1 - .025 : c.z0 + .025, w - .06, .008, .035); } }
  const bar = (x, y0, z0, y1, z1, r2 = .022, m = 'red') => { const l = Math.hypot(y1 - y0, z1 - z0), g = new THREE.CylinderGeometry(r2, r2, l, 8), q = new THREE.Matrix4().makeRotationX(Math.atan2(z1 - z0, y1 - y0)); q.setPosition(x, (y0 + y1) / 2, (z0 + z1) / 2); B.add(m, g, q); };
  for (const { s: t, f } of L.rails) { const y = f * SH, z0 = t.q, z1 = t.q - t.end * t.run; for (const [x, a, b] of [[t.mx - .1, 0, SH / 2], [t.mx + .1, SH, SH / 2]]) { for (const h of [.9, .5]) bar(x, y + a + h, z0, y + b + h, z1, h > .6 ? .024 : .013, h > .6 ? 'red' : 'dark'); for (let i = 0; i <= 10; i++) { const k = i / 10; B.cyl('dark', x, y + a + (b - a) * k + .45, z0 + (z1 - z0) * k, .011, .9, 'y', 6); } }
    if (f + 1 === t.top) { const yy = y + SH; for (const h of [.95, .5, .1]) B.cyl(h > .9 ? 'red' : 'dark', (t.x0 + t.mx) / 2, yy + h, t.q, h > .9 ? .024 : .014, t.mx - t.x0 - .05, 'x', 8); for (let x = t.x0 + .25; x < t.mx; x += .28) B.cyl('dark', x, yy + .48, t.q, .011, .95, 'y', 6); } }
  B.box('mud', (YARD.x0 + YARD.x1) / 2, -.1, (YARD.z0 + YARD.z1) / 2, YARD.x1 - YARD.x0, .1, YARD.z1 - YARD.z0, 0, .22);
  for (const [x0, z0, x1, z1, m] of [[45, -17.5, 57, 61.5, 'asphalt'], [-19.5, 31, 57, 41, 'asphalt'], [57, 25, 95.5, 33, 'asphalt'], [86.7, 33, 95.5, 61, 'track'], [-19.5, 20, -1, 31, 'track']]) B.box(m, (x0 + x1) / 2, -.095 + (m === 'track' ? .001 : .003), (z0 + z1) / 2, x1 - x0, .1, z1 - z0, 0, .28);
  // conduits, pipes and cable trays under the ceilings
  for (const [x0, x1, z] of [[58.3, 75.7, .3], [58.3, 75.7, 23.7], [58.3, 82.6, 40.3], [4.3, 13.7, 53.7], [25.3, 32.4, 48.3]]) for (const y of [2.8, 2.95, 3.08]) B.cyl(y > 3 ? 'red' : 'metal', (x0 + x1) / 2, y, z, .035, x1 - x0, 'x', 8);
  for (const [z0, z1, x] of [[.3, 23.7, 75.7], [42.3, 53.7, 13.7], [34.3, 39.7, 82.6]]) for (const y of [2.85, 3]) B.cyl('metal', x, y, (z0 + z1) / 2, .04, z1 - z0, 'z', 8);
  for (const d of L.doors) { B.oy = d.y; const v = d.axis === 'V', y = DOOR_H, IN = (x, z) => L.inside(x, z, d.y + 1); for (const s of [-1, 1]) B.box('wood', d.x + (v ? 0 : s * (DOOR_W / 2 - .02)), y / 2, d.z + (v ? s * (DOOR_W / 2 - .02) : 0), v ? .3 : .06, y, v ? .06 : .3); B.box('wood', d.x, y, d.z, v ? .3 : DOOR_W, .06, v ? DOOR_W : .3); if (d.ext) { B.box('concrete', d.x + (v ? (IN(d.x + 1, d.z) ? -.6 : .6) : 0), .0, d.z + (v ? 0 : IN(d.x, d.z + 1) ? -.6 : .6), v ? 1.1 : 1.8, .06, v ? 1.8 : 1.1); B.box('roof', d.x + (v ? (IN(d.x + 1, d.z) ? -.5 : .5) : 0), 2.45, d.z + (v ? 0 : IN(d.x, d.z + 1) ? -.5 : .5), v ? 1 : 2, .05, v ? 2 : 1); } }
  for (const w of L.windows) { B.oy = w.y; const v = w.axis === 'V', f = (o, y, l, h) => B.box('wood', w.x + (v ? 0 : o), y, w.z + (v ? o : 0), v ? .28 : l, h, v ? l : .28); f(0, 1, 1.46, .05); f(0, DOOR_H, 1.46, .05); f(-.7, 1.55, .05, 1.1); f(.7, 1.55, .05, 1.1); for (const o of [-.35, 0, .35]) B.cyl('dark', w.x + (v ? w.out * .05 : o), 1.55, w.z + (v ? o : w.out * .05), .012, 1.1, 'y', 6); }
  for (const p of L.props) { B.oy = p.y; prop(B, p, r); } B.oy = 0;
  // painted bay stripes, pipes and wall clutter give rooms an identity
  for (const x of [14, 19, 25, 30.4]) B.box('yellow', x, .004, 22, .09, .008, 15);
  for (const [x0, x1, z] of [[.3, 43.7, 11.3], [12.3, 31.7, 14.3]]) for (const y of [2.75, 2.95]) B.cyl('metal', (x0 + x1) / 2, y, z, .045, x1 - x0, 'x', 8);
  for (const [x, z, w, d] of [[2, .17, .9, .03], [23, 10.83, 1.2, .03], [6.5, 14.17, 1, .03]]) { B.box('wood', x, 1.8, z, w, .7, d); B.box('paper', x - .2, 1.85, z + (z < 5 || z > 14 ? .02 : -.02), .22, .3, .02, 0, .5); B.box('paper', x + .15, 1.75, z + (z < 5 || z > 14 ? .02 : -.02), .25, .2, .02); }
  for (let i = 0; i < 190; i++) { const q = ROOMS[r() * ROOMS.length | 0], y = q.f * SH; if (q.stair) continue; const x = q.x0 + .5 + r() * (q.x1 - q.x0 - 1), z = q.z0 + .5 + r() * (q.z1 - q.z0 - 1); if (L.free(x, z, y)) B.box(r() < .5 ? 'paper' : 'sack', x, y + .008, z, .15 + r() * .15, .006, .12 + r() * .1, r() * 6); }
  B.flush(root, M);
  // scanned props, drawn as instances
  const far = []; const inst = {}, addI = (n, x, y, z, ry, sx, sy = sx, sz = sx) => { if (A.mesh['p_' + n]) (inst[n + '|' + Math.floor(x / 23) + '|' + Math.floor(z / 21) + '|' + layerOf(y)] ||= []).push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sx, sy, sz))); };
  for (const d of L.deco) addI(d.name, d.x, d.y, d.z, d.ry, d.k);
  for (const p of L.props) { const n = FIT[p.type]; if (n) { const [w, h, d] = SIZES[n], turn = (p.w > p.d) !== (w > d); addI(n, p.x, p.y, p.z, turn ? Math.PI / 2 : p.type === 'desk' && p.z > 10 ? 0 : p.type === 'desk' ? Math.PI : 0, (turn ? p.d : p.w) / w, p.h / h, (turn ? p.w : p.d) / d); } if (p.type === 'barrels') { const k = p.w > 2 ? 3 : 2; for (let i = 0; i < k; i++) addI(i % 2 ? 'Barrel_02' : 'Barrel_01', p.x - p.w / 2 + (i + .5) * p.w / k, p.y, p.z, i * 1.3, .95); } }
  for (const n in inst) { const m = propMesh(n.split('|')[0]), q = new THREE.InstancedMesh(m.geometry, m.material, inst[n].length); inst[n].forEach((t, i) => q.setMatrixAt(i, t)); q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); q.userData.f = +n.split('|')[3]; root.add(q); far.push(q); }
  // lamps
  const bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.8, 2.2) }), off = new THREE.MeshBasicMaterial({ color: 0x141414 }), glowT = radial([[0, '#ffe9c8'], [.08, '#b99a70'], [.2, '#6b5538'], [.4, '#33281a'], [.7, '#100c08'], [1, '#000']]);
  const cone = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: U.uT }, vertexShader: 'varying vec3 p; varying float f; void main(){ p=position; vec4 v=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); f=abs(dot(n,normalize(-v.xyz))); gl_Position=projectionMatrix*v; }', fragmentShader: 'varying vec3 p; varying float f; void main(){ float h=smoothstep(-1.25,1.1,p.y); gl_FragColor=vec4(vec3(1.,.82,.58)*pow(clamp(f,0.,1.),2.2)*h*h*.055,1.); }' }), coneG = new THREE.CylinderGeometry(.2, 1.7, 2.5, 28, 1, true);
  const lamps = LAMPS.map((l, li) => {
    const g = new THREE.Group(), y = L.sources[li].y, up = l.yard ? 0 : l.wall ? .12 : Math.min(4, L.ceilAt(l.x, l.z, l.f) - y); g.position.set(l.x, y, l.z); const s = new THREE.Mesh(new THREE.CylinderGeometry(.05, .26, .2, 16, 1, true), M.dark); s.material.side = THREE.DoubleSide; s.position.y = .06; g.add(s);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(l.yard ? .07 : .01, l.yard ? .09 : .01, l.yard ? y : up, 8), M.dark); c.position.y = l.yard ? -y / 2 + .1 : up / 2 + .1; if (l.bay) { s.scale.setScalar(1.9); s.position.y = .12; } if (l.yard) c.position.x = -.5; g.add(c); if (l.yard) { const a = new THREE.Mesh(new THREE.BoxGeometry(.6, .05, .05), M.dark); a.position.set(-.25, .14, 0); g.add(a); }
    const b = new THREE.Mesh(new THREE.SphereGeometry(.065, 12, 10), bulb); g.add(b); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(...l.c), opacity: .4 * l.i })); sp.scale.setScalar(l.yard ? 3.2 : l.bay ? 2.6 : 1.7); g.add(sp); if (!l.yard && !l.bay && !l.wall) { const q = new THREE.Mesh(coneG, cone); q.position.y = -1.27; sp.add(q); sp.remove(q); g.add(q); g.userData.cone = q; } root.add(g); return { g, b, sp, cone: g.userData.cone };
  });
  // glass
  const gm = new THREE.MeshStandardMaterial({ color: 0x9db8c4, transparent: true, opacity: .13, roughness: .08, metalness: .1, depthWrite: false });
  for (const w of L.windows) { const b = w.box, m = new THREE.Mesh(new THREE.BoxGeometry(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0), gm); m.position.set(w.x, w.y + 1.55, w.z); root.add(m); b.mesh = m; }
  // doors
  const doorViews = L.doors.map(d => {
    const g = new THREE.Group(), leaf = new THREE.Group(), DB = new Builder(), v = d.axis === 'V', h = DOOR_W / 2, m = d.ext ? 'dark' : 'door'; g.position.set(d.x - (v ? 0 : h), d.y, d.z - (v ? h : 0)); g.rotation.y = v ? -Math.PI / 2 : 0;
    DB.box(m, h, 1.04, 0, DOOR_W - .04, 2.05, .045, 0, .8); for (const s of [-1, 1]) { for (const y of [.55, 1.5]) DB.box(m, h, y, s * .026, .8, .7, .012, 0, .8); DB.box('metal', DOOR_W - .13, 1, s * .035, .05, .2, .03); DB.cyl('chrome', DOOR_W - .12, 1.02, s * .045, .02, .05, 'z', 14); }
    DB.flush(leaf, M); const lever = new THREE.Group(); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.0095, .011, .13, 10).rotateZ(Math.PI / 2), M.chrome); l.position.set(-.06, 0, s * .075); lever.add(l); } lever.position.set(DOOR_W - .12, 1.02, 0); leaf.add(lever); g.add(leaf);
    const wire = new THREE.Group(), wm = new THREE.MeshBasicMaterial({ color: 0xd8c9a0 }), ln = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, DOOR_W, 6), wm); ln.rotation.z = Math.PI / 2; ln.position.set(h, .42, 0); wire.add(ln); const can = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .15, 12), M.red); can.position.set(.06, .42, .02); wire.add(can); wire.visible = false; g.add(wire);
    const ch = new THREE.Group(), bm = new THREE.Mesh(new THREE.BoxGeometry(.07, 1.1, .035), M.yellow), led = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, .5, .2) })); led.position.set(0, .3, .03); ch.add(bm, led); ch.position.set(h, 1.15, .05); ch.visible = false; leaf.add(ch);
    root.add(g); return { g, leaf, wire, ch, lever, turn: 0 };
  });
  signs(root, L);
  // light grid texture
  const lt = new THREE.DataTexture(L.lightData, L.lw, L.lh * LV, THREE.RGBAFormat); lt.magFilter = lt.minFilter = THREE.LinearFilter; lt.needsUpdate = true; U.uLM.value = lt;
  const dt = new THREE.DataTexture(L.dirData, L.lw, L.lh * LV, THREE.RGBAFormat); dt.magFilter = dt.minFilter = THREE.LinearFilter; dt.needsUpdate = true; U.uLD.value = dt;
  return {
    root, doorViews, lamps, far,
    sync(brown = 1) {
      if (L.lightDirty) { lt.needsUpdate = dt.needsUpdate = true; L.lightDirty = false; lamps.forEach((l, i) => { const on = L.power && brown > .3 && !L.sources[i].dead; l.b.material = on ? bulb : off; l.sp.visible = on; if (l.cone) l.cone.visible = on; }); }
      L.doors.forEach((d, i) => { const q = doorViews[i]; q.leaf.visible = !d.destroyed; q.turn *= .9; q.lever.rotation.z = q.turn; q.leaf.rotation.y = d.angle * d.sgn; q.wire.visible = !!d.wire && !d.destroyed; q.ch.visible = !!d.charge; q.ch.position.z = (d.charge || 1) * .045; });
    },
  };
}

// weather: rain streaks that never render inside the building, plus sky
export function makeRain(scene) {
  const n = 3800, p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random() * 40, y = Math.random() * 14, z = Math.random() * 40; for (let k = 0; k < 2; k++) { p.set([x, y, z], i * 6 + k * 3); e[i * 2 + k] = k; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, f: U.uFlash }, vertexShader: `attribute float e; uniform float t; uniform vec3 c; varying float a; varying vec3 w; void main(){ vec3 q=position; q.y-=t*15.; q.x+=t*3.5; q=mod(q-c+vec3(20.,7.,20.),vec3(40.,14.,40.))-vec3(20.,7.,20.)+c; q+=vec3(-.12,.5,0.)*e; w=q; a=.35+.65*e; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`, fragmentShader: `uniform float f; varying float a; varying vec3 w; ${INS} void main(){ if(ins(w,.5)||w.y<0.) discard; gl_FragColor=vec4(vec3(.5,.62,.75)*(.13+f*.6)*a,1.); }` });
  const r = new THREE.LineSegments(g, m); r.frustumCulled = false; scene.add(r);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: m.uniforms.t, f: U.uFlash }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 d; uniform float t,f; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);} void main(){ vec3 v=normalize(d); vec2 u=v.xz/(abs(v.y)+.18)*1.6+t*.03; float c=n(u)*.5+n(u*2.3)*.3+n(u*5.)*.2; vec3 s=mix(vec3(.012,.018,.028),vec3(.05,.062,.075),c)+vec3(.05,.032,.015)*exp(-abs(v.y)*9.); gl_FragColor=vec4(s+vec3(.55,.65,.9)*f*c*c*1.6,1.); }` })); sky.frustumCulled = false; scene.add(sky);
  // palm silhouettes and chimney beyond the wall
  const B = new Builder(), dm = { s: new THREE.MeshBasicMaterial({ color: 0x05080a, side: THREE.DoubleSide }) };
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28, R = 1, x = 38 + Math.cos(a) * (72 + i * 7 % 13), z = 22 + Math.sin(a) * (56 + i * 5 % 11), h = 7 + i * 5 % 6; B.box('s', x, h / 2, z, .3, h, .3, 0, .5, 0, .08); for (let k = 0; k < 7; k++) B.box('s', x + Math.cos(k * .9) * 1.4 - h * .04, h - .5, z + Math.sin(k * .9) * 1.4, 3.2, .06, .5, -k * .9, .5, 0, -.5); }
  B.cyl('s', 30, 14, -34, 1.8, 28, 'y', 14, 1.2); B.flush(scene, dm);
  return { rain: r, sky, u: m.uniforms };
}
export { radial, canvasTex };
