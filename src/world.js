// Turns level data into merged, lit meshes. All geometry is generated here.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { textures, radial, canvasTex } from './tex.js';
import { H, BW, BD, DOOR_W, DOOR_H, YARD, LAMPS } from './level.js';

export const U = { uLM: { value: null }, uR: { value: new THREE.Vector4(YARD.x0, YARD.z0, YARD.x1 - YARD.x0, YARD.z1 - YARD.z0) }, uFlash: { value: 0 }, uNV: { value: 0 } };
// Adds the baked light grid to any MeshStandardMaterial.
export function lit(mat) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP; uniform sampler2D uLM; uniform vec4 uR; uniform float uFlash,uNV;
vec4 lm(vec2 p){ vec4 t=texture2D(uLM,(p-uR.xy)/uR.zw); t.rgb*=t.rgb*2.5; return t; }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ vec3 wN=inverseTransformDirection(normal,viewMatrix); vec2 p=vWP.xz+wN.xz*.3; vec4 L=lm(p); vec3 c=L.rgb;
  float a=dot(c,vec3(.333)), b=dot(lm(p+wN.xz*.7).rgb,vec3(.333));
  float side=clamp(.8+.7*(b-a)/(a+.02),.45,1.35);
  float up=max(wN.y,0.), dn=max(-wN.y,0.), sd=1.-up-dn;
  float k=up*1.05+dn*.38+max(sd,0.)*side*(.62+.4*smoothstep(0.,2.3,vWP.y));
  float ao=mix(L.a,1.,smoothstep(0.,1.1,vWP.y)*(1.-dn)); ao=mix(ao,1.,step(.25,abs(vWP.y-1.7))*0.);
  bool outd=vWP.x<-.05||vWP.z<-.05||vWP.x>${BW}.05||vWP.z>${BD}.05||vWP.y>${H + .02};
  if(vWP.y>${H + .02}) c=vec3(.03,.043,.062);
  if(outd) c+=vec3(.5,.62,.85)*uFlash*(.35+.65*up);
  c+=vec3(.42)*uNV*(.55+.45*up);
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*c*k*ao; }`);
  };
  mat.customProgramCacheKey = () => 'lit'; return mat;
}

export class Builder {
  constructor() { this.g = {}; }
  add(mat, geo, m, uv = .5) { // world-space planar UVs
    if (geo.index) geo = geo.toNonIndexed(); if (m) geo.applyMatrix4(m);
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
  const T = textures(), S = (t, o = {}) => lit(new THREE.MeshStandardMaterial({ ...t, roughness: .9, metalness: 0, ...o }));
  const tint = c => S(T.cloth, { color: c });
  return { T, plaster: S(T.plaster), brick: S(T.brick), concrete: S(T.concrete, { roughness: .62 }), roof: S(T.roof, { roughness: .6, metalness: .3 }), wood: S(T.wood, { roughness: .7 }),
    metal: S(T.metal, { roughness: .5, metalness: .45 }), loom: S(T.metal, { color: 0x77897c, roughness: .5, metalness: .3 }), dark: S(T.metal, { color: 0x3a3d3e, roughness: .55, metalness: .5 }), red: S(T.metal, { color: 0xb0462e, roughness: .55, metalness: .2 }), blue: S(T.metal, { color: 0x3d6f8c, roughness: .5, metalness: .25 }), yellow: S(T.metal, { color: 0xd09a2c, roughness: .55, metalness: .2 }),
    sack: S(T.sack, { roughness: 1 }), mud: S(T.mud, { roughness: .42 }), paper: tint(0xcfc4a4), sheet: tint(0x7d8f9a), cloth: tint(0x7a4f3c), dyeR: S({}, { color: 0x7a1626, roughness: .15 }), dyeB: S({}, { color: 0x123a72, roughness: .15 }), door: S(T.wood, { color: 0x7fa39b, roughness: .65 }) };
}

function prop(B, p, r) {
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
    case 'generator': b('yellow', 0, .85, 0, w, 1.2, d); b('dark', 0, .13, 0, w + .1, .26, d + .06); for (let i = 0; i < 9; i++) b('dark', -1.1 + i * .16, .9, d / 2 + .01, .06, .8, .03); b('dark', .8, 1, d / 2 + .02, .7, .5, .05); for (let i = 0; i < 3; i++) B.cyl('metal', x + .6 + i * .2, 1.1, z + d / 2 + .06, .06, .03, 'z', 12); B.cyl('dark', x - .9, 2.4, z, .09, 1.9, 'y', 12); B.cyl('dark', x - .9, 1.55, z - .1, .18, .5, 'y', 14); break;
    case 'breaker': b('metal', 0, 1.3, 0, .24, 1.3, .8); b('red', -.13, 1.3, 0, .03, .3, .1); b('dark', -.13, 1.7, 0, .02, .16, .55); for (const s of [-.25, 0, .25]) B.cyl('dark', x, 2.65, z + s, .03, 1.4, 'y', 8); break;
    case 'barrels': { const n = w > 2 ? 3 : 2; for (let i = 0; i < n; i++) { const cx = x - w / 2 + (i + .5) * w / n, m = ['red', 'blue', 'dark'][(i + (x | 0)) % 3]; B.cyl(m, cx, .48, z, .33, .94, 'y', 20); for (const y of [.05, .33, .64, .93]) B.cyl(m, cx, y, z, .345, .03, 'y', 20); } break; }
    case 'vat': { const m = x > 40 ? 'dyeB' : 'dyeR'; B.cyl('metal', x, h / 2, z, w / 2, h, 'y', 28); B.cyl('dark', x, h - .03, z, w / 2 + .05, .08, 'y', 28); B.cyl(m, x, h + .015, z, w / 2 - .08, .02, 'y', 28); B.cyl('metal', x + .5, 2.2, z, .05, 2.2, 'y', 10); break; }
    case 'cart': b('dark', 0, .45, 0, w, .08, d); b('sack', 0, .62, .1, w - .2, .28, d - .5, .05, .9); for (const s of [-1, 1]) for (const t of [-1, 1]) B.cyl('dark', x + s * (w / 2 - .08), .2, z + t * (d / 2 - .3), .2, .08, 'x', 16); b('metal', 0, .9, -d / 2 + .05, w, .05, .05); break;
    case 'truck': b('wood', 0, 1.15, -.9, w, .12, 3.7); for (const s of [-1, 1]) b('yellow', s * (w / 2 - .04), 1.6, -.9, .08, .8, 3.7); b('yellow', 0, 1.6, -2.72, w, .8, .08); b('sack', 0, 1.75, -.9, w - .3, .9, 3.3, .02, .8); b('blue', 0, 1.35, 1.9, w - .05, 1.7, 1.6); b('dark', 0, 1.8, 2.72, w - .4, .7, .03); b('red', 0, 2.3, 1.9, w + .02, .16, 1.7); b('dark', 0, .6, 0, 1, .2, d); for (const s of [-1, 1]) for (const t of [-1.9, -.9, 1.8]) B.cyl('dark', x + s * (w / 2 - .18), .5, z + t, .5, .3, 'x', 20); break;
  }
}

export function buildWorld(scene, L, M) {
  const root = new THREE.Group(); scene.add(root); const B = new Builder(), r = L.rand;
  // walls: brick outside, plaster inside
  for (const { b, a, out } of L.wallPieces) {
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, cz = (b.z0 + b.z1) / 2, w = b.x1 - b.x0, h = b.y1 - b.y0, d = b.z1 - b.z0;
    if (!out) B.box(b.mat, cx, cy, cz, w, h, d, 0, b.mat === 'plaster' ? 1 / H : .55);
    else if (a === 'H') { B.box('brick', cx, cy, cz + out * .06, w, h, .12, 0, .55); B.box('plaster', cx, cy, cz - out * .06, w, h, .12, 0, 1 / H); }
    else { B.box('brick', cx + out * .06, cy, cz, .12, h, d, 0, .55); B.box('plaster', cx - out * .06, cy, cz, .12, h, d, 0, 1 / H); }
  }
  B.box('concrete', BW / 2, -.05, BD / 2, BW + .24, .1, BD + .24, 0, .25); B.box('roof', BW / 2, H + .05, BD / 2, BW + 1.2, .1, BD + 1.2, 0, .4);
  B.box('mud', (YARD.x0 + YARD.x1) / 2, -.1, (YARD.z0 + YARD.z1) / 2, YARD.x1 - YARD.x0, .1, YARD.z1 - YARD.z0, 0, .14);
  for (let x = 2; x < BW; x += 4) B.box('dark', x, H - .1, BD / 2, .12, .2, BD - .3); // beams
  for (const d of L.doors) { const v = d.axis === 'V', y = DOOR_H; for (const s of [-1, 1]) B.box('wood', d.x + (v ? 0 : s * (DOOR_W / 2 - .02)), y / 2, d.z + (v ? s * (DOOR_W / 2 - .02) : 0), v ? .3 : .06, y, v ? .06 : .3); B.box('wood', d.x, y, d.z, v ? .3 : DOOR_W, .06, v ? DOOR_W : .3); if (d.ext) { B.box('concrete', d.x + (v ? (d.x < 1 ? -.6 : .6) : 0), .0, d.z + (v ? 0 : d.z < 1 ? -.6 : .6), v ? 1.1 : 1.8, .06, v ? 1.8 : 1.1); B.box('roof', d.x + (v ? (d.x < 1 ? -.5 : .5) : 0), 2.45, d.z + (v ? 0 : d.z < 1 ? -.5 : .5), v ? 1 : 2, .05, v ? 2 : 1); } }
  for (const w of L.windows) { const v = w.axis === 'V', f = (o, y, l, h) => B.box('wood', w.x + (v ? 0 : o), y, w.z + (v ? o : 0), v ? .28 : l, h, v ? l : .28); f(0, 1, 1.46, .05); f(0, DOOR_H, 1.46, .05); f(-.7, 1.55, .05, 1.1); f(.7, 1.55, .05, 1.1); for (const o of [-.35, 0, .35]) B.cyl('dark', w.x + (v ? w.out * .05 : o), 1.55, w.z + (v ? o : w.out * .05), .012, 1.1, 'y', 6); }
  for (const p of L.props) prop(B, p, r);
  // painted bay stripes, pipes and wall clutter give rooms an identity
  for (const x of [14, 19, 25, 30.4]) B.box('yellow', x, .004, 22, .09, .008, 15);
  for (const [x0, x1, z] of [[.3, 43.7, 11.3], [12.3, 31.7, 14.3]]) for (const y of [2.75, 2.95]) B.cyl('metal', (x0 + x1) / 2, y, z, .045, x1 - x0, 'x', 8);
  for (const [x, z, w, d] of [[2, .17, .9, .03], [23, 10.83, 1.2, .03], [6.5, 14.17, 1, .03]]) { B.box('wood', x, 1.8, z, w, .7, d); B.box('paper', x - .2, 1.85, z + (z < 5 || z > 14 ? .02 : -.02), .22, .3, .02, 0, .5); B.box('paper', x + .15, 1.75, z + (z < 5 || z > 14 ? .02 : -.02), .25, .2, .02); }
  for (let i = 0; i < 40; i++) { const x = 1 + r() * 42, z = 1 + r() * 28; if (L.free(x, z)) B.box(r() < .5 ? 'paper' : 'sack', x, .006, z, .15 + r() * .15, .006, .12 + r() * .1, r() * 6); }
  B.flush(root, M);
  // lamps
  const bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.8, 2.2) }), off = new THREE.MeshBasicMaterial({ color: 0x141414 }), glowT = radial([[0, '#ffe9c8'], [.08, '#b99a70'], [.2, '#6b5538'], [.4, '#33281a'], [.7, '#100c08'], [1, '#000']]);
  const lamps = LAMPS.map(l => {
    const g = new THREE.Group(), y = l.yard ? 4.6 : 2.7; g.position.set(l.x, y, l.z); const s = new THREE.Mesh(new THREE.CylinderGeometry(.05, .26, .2, 16, 1, true), M.dark); s.material.side = THREE.DoubleSide; s.position.y = .06; g.add(s);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(l.yard ? .07 : .01, l.yard ? .09 : .01, l.yard ? y : H - y, 8), M.dark); c.position.y = l.yard ? -y / 2 + .1 : (H - y) / 2 + .1; if (l.yard) c.position.x = -.5; g.add(c); if (l.yard) { const a = new THREE.Mesh(new THREE.BoxGeometry(.6, .05, .05), M.dark); a.position.set(-.25, .14, 0); g.add(a); }
    const b = new THREE.Mesh(new THREE.SphereGeometry(.065, 12, 10), bulb); g.add(b); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(...l.c), opacity: .4 * l.i })); sp.scale.setScalar(l.yard ? 3.2 : 1.7); g.add(sp); root.add(g); return { g, b, sp };
  });
  // glass
  const gm = new THREE.MeshStandardMaterial({ color: 0x9db8c4, transparent: true, opacity: .13, roughness: .08, metalness: .1, depthWrite: false });
  for (const w of L.windows) { const b = w.box, m = new THREE.Mesh(new THREE.BoxGeometry(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0), gm); m.position.set(w.x, 1.55, w.z); root.add(m); b.mesh = m; }
  // doors
  const doorViews = L.doors.map(d => {
    const g = new THREE.Group(), leaf = new THREE.Group(), DB = new Builder(), v = d.axis === 'V', h = DOOR_W / 2, m = d.ext ? 'dark' : 'door'; g.position.set(d.x - (v ? 0 : h), 0, d.z - (v ? h : 0)); g.rotation.y = v ? -Math.PI / 2 : 0;
    DB.box(m, h, 1.04, 0, DOOR_W - .04, 2.05, .045, 0, .8); for (const s of [-1, 1]) { for (const y of [.55, 1.5]) DB.box(m, h, y, s * .026, .8, .7, .012, 0, .8); DB.box('metal', DOOR_W - .13, 1, s * .035, .05, .2, .03); DB.cyl('metal', DOOR_W - .17, 1, s * .075, .013, .13, 'x', 8); }
    DB.flush(leaf, M); g.add(leaf);
    const wire = new THREE.Group(), wm = new THREE.MeshBasicMaterial({ color: 0xd8c9a0 }), ln = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, DOOR_W, 6), wm); ln.rotation.z = Math.PI / 2; ln.position.set(h, .42, 0); wire.add(ln); const can = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .15, 12), M.red); can.position.set(.06, .42, .02); wire.add(can); wire.visible = false; g.add(wire);
    const ch = new THREE.Group(), bm = new THREE.Mesh(new THREE.BoxGeometry(.07, 1.1, .035), M.yellow), led = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, .5, .2) })); led.position.set(0, .3, .03); ch.add(bm, led); ch.position.set(h, 1.15, .05); ch.visible = false; leaf.add(ch);
    root.add(g); return { g, leaf, wire, ch };
  });
  // light grid texture
  const lt = new THREE.DataTexture(L.lightData, L.lw, L.lh, THREE.RGBAFormat); lt.magFilter = lt.minFilter = THREE.LinearFilter; lt.needsUpdate = true; U.uLM.value = lt;
  return {
    root, doorViews, lamps,
    sync(brown = 1) {
      if (L.lightDirty) { lt.needsUpdate = true; L.lightDirty = false; const on = L.power && brown > .3; for (const l of lamps) { l.b.material = on ? bulb : off; l.sp.visible = on; } }
      L.doors.forEach((d, i) => { const q = doorViews[i]; q.leaf.visible = !d.destroyed; q.leaf.rotation.y = d.angle * d.sgn; q.wire.visible = !!d.wire && !d.destroyed; q.ch.visible = !!d.charge; q.ch.position.z = (d.charge || 1) * .045; });
    },
  };
}

// weather: rain streaks that never render inside the building, plus sky
export function makeRain(scene) {
  const n = 3800, p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random() * 40, y = Math.random() * 14, z = Math.random() * 40; for (let k = 0; k < 2; k++) { p.set([x, y, z], i * 6 + k * 3); e[i * 2 + k] = k; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, f: U.uFlash }, vertexShader: `attribute float e; uniform float t; uniform vec3 c; varying float a; varying vec3 w; void main(){ vec3 q=position; q.y-=t*15.; q.x+=t*3.5; q=mod(q-c+vec3(20.,7.,20.),vec3(40.,14.,40.))-vec3(20.,7.,20.)+c; q+=vec3(-.12,.5,0.)*e; w=q; a=.35+.65*e; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`, fragmentShader: `uniform float f; varying float a; varying vec3 w; void main(){ if((w.x>-.6&&w.x<${BW}.6&&w.z>-.6&&w.z<${BD}.6&&w.y<3.5)||w.y<0.) discard; gl_FragColor=vec4(vec3(.5,.62,.75)*(.13+f*.6)*a,1.); }` });
  const r = new THREE.LineSegments(g, m); r.frustumCulled = false; scene.add(r);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: m.uniforms.t, f: U.uFlash }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 d; uniform float t,f; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);} void main(){ vec3 v=normalize(d); vec2 u=v.xz/(abs(v.y)+.18)*1.6+t*.03; float c=n(u)*.5+n(u*2.3)*.3+n(u*5.)*.2; vec3 s=mix(vec3(.012,.018,.028),vec3(.05,.062,.075),c)+vec3(.05,.032,.015)*exp(-abs(v.y)*9.); gl_FragColor=vec4(s+vec3(.55,.65,.9)*f*c*c*1.6,1.); }` })); sky.frustumCulled = false; scene.add(sky);
  // palm silhouettes and chimney beyond the wall
  const B = new Builder(), dm = { s: new THREE.MeshBasicMaterial({ color: 0x05080a, side: THREE.DoubleSide }) };
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28, R = 48 + (i * 7 % 13), x = 22 + Math.cos(a) * R, z = 15 + Math.sin(a) * R, h = 7 + i * 5 % 6; B.box('s', x, h / 2, z, .3, h, .3, 0, .5, 0, .08); for (let k = 0; k < 7; k++) B.box('s', x + Math.cos(k * .9) * 1.4 - h * .04, h - .5, z + Math.sin(k * .9) * 1.4, 3.2, .06, .5, -k * .9, .5, 0, -.5); }
  B.cyl('s', 64, 14, -8, 1.8, 28, 'y', 14, 1.2); B.flush(scene, dm);
  return { rain: r, sky, u: m.uniforms };
}
export { radial, canvasTex };
