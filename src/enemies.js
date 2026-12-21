// The kinds of enemy, what they carry and how they look. Their behaviour is in ai.js.
import * as THREE from 'three';
import { A } from './assets.js';
import { lit } from './world.js';
export const KINDS = {
  gun: { name: 'Gunman', hp: 100 },
  rusher: { name: 'Machete man', hp: 85, gun: 'da', yield: -.04 },          // runs at you with a da
  shield: { name: 'Shield bearer', hp: 100, gun: 's9', shield: 240, yield: -.05 }, // bullets from the front hit the shield: go for the legs, the side, or use a flashbang
  sniper: { name: 'Marksman', hp: 80, gun: 'sn', far: 70 },                 // waits high up; the red beam shows where he is aiming
  heavy: { name: 'Heavy gunner', hp: 230, gun: 'lmg', vest: true, yield: -.2, slow: .62 }, // armour, helmet and long bursts
  bomber: { name: 'Bomber', hp: 90, gun: 's9', nades: 6 },                  // keeps his distance and throws cocktail after cocktail
  lookout: { name: 'Lookout', hp: 70, gun: 's9', yield: .25 },              // whistles and wakes up everyone within earshot
  boss: { name: 'Boss', hp: 170, gun: 'mp', vest: true, yield: -.12 },
};
export const BOSSES = [['Kana Jobbar', 'কানা জব্বার'], ['Tiger Mokles', 'টাইগার মোখলেস'], ['Pistol Babu', 'পিস্তল বাবু'], ['Kala Manik', 'কালা মানিক']];
const M = {}, mat = (k, c, r = .8, m = 0, o = {}) => M[k] ||= lit(new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMap: A.env, envMapIntensity: .6, ...o })), G = {}, geo = (k, f) => G[k] ||= Object.assign(f(), { userData: { shared: true } });
// Cloth wrapped round a head or neck: a slightly wavy ring.
const wrap = (k, r, t, sx, sz) => geo(k, () => { const g = new THREE.TorusGeometry(r, t, 9, 34).rotateX(Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setXYZ(i, p.getX(i) * sx, p.getY(i) * (1.5 + .3 * Math.sin(a * 3)) + .006 * Math.sin(a * 5), p.getZ(i) * sz); } g.computeVertexNormals(); return g; });
const check = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#a32018'; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(240,225,200,.55)'; for (let i = 0; i < 64; i += 16) { x.fillRect(i, 0, 5, 64); x.fillRect(0, i, 64, 5); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 2); t.colorSpace = THREE.SRGBColorSpace; return t; };
// Adds the clothes and gear that make a kind recognisable. The rig places each piece on a bone.
export function dressUp(h, kind) {
  const add = (bone, g, m, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.castShadow = true; h.attach(bone, o); return o; }, H = h.D.rp[h.D.B.Head], S = h.D.rp[h.D.B.Spine2], N = h.D.rp[h.D.B.Neck], gam = () => mat('gamcha', 0xffffff, .95, 0, { map: check() });
  if (kind === 'rusher') { add('Head', wrap('band', .094, .012, .9, 1.06), gam(), 0, H.y + .15, H.z - .012, .14); }
  if (kind === 'sniper') { add('Head', wrap('hood', .092, .022, .95, 1.1), mat('olive', 0x3c4030, .95), 0, H.y + .165, H.z - .008, .1); add('Neck', wrap('scarf', .078, .03, 1.1, 1.05), mat('olive', 0x3c4030, .95), 0, N.y + .035, N.z - .01, .2); }
  if (kind === 'boss') { add('Neck', wrap('scarf', .078, .03, 1.1, 1.05), gam(), 0, N.y + .02, N.z - .012, .22); const gold = mat('gold', 0xd9a43a, .25, 1, { envMapIntensity: 1 }); add('Spine2', geo('chain', () => new THREE.TorusGeometry(.1, .0045, 6, 40)), gold, 0, S.y + .06, S.z - .135, -.35); for (const s of [-1, 1]) add('Head', geo('lens', () => new THREE.SphereGeometry(.021, 12, 8).scale(1.1, .85, .35)), mat('lens', 0x080808, .1, .4, { envMapIntensity: 1.2 }), s * .031, H.y + .104, H.z - .096); add('Head', geo('bridge', () => new THREE.BoxGeometry(.13, .004, .006)), mat('dark', 0x101010, .5), 0, H.y + .112, H.z - .094); }
  if (kind === 'lookout') { add('Head', geo('cap', () => new THREE.SphereGeometry(.12, 22, 10, 0, 6.3, 0, 1.45).scale(.92, .98, 1.08)), mat('cap', 0x1f3d63, .9), 0, H.y + .125, H.z - .004, .06); add('Head', geo('peak', () => new THREE.CylinderGeometry(.075, .075, .007, 20, 1, false, Math.PI / 2, Math.PI)), mat('cap', 0x1f3d63, .9), 0, H.y + .143, H.z - .1, .16, Math.PI / 2 * 0); }
  if (kind === 'heavy') { const st = mat('steel', 0x59605c, .55, .5, { envMapIntensity: .9 }); add('Head', geo('helm', () => new THREE.SphereGeometry(.134, 26, 14, 0, 6.3, 0, 1.72).scale(.93, 1.02, 1.1)), st, 0, H.y + .122, H.z - .004, .04); const pl = (w, hh, d) => geo('pl' + w, () => { const g = new THREE.BoxGeometry(w, hh, d, 6, 6, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + (p.getX(i) ** 2) * 1.6); g.computeVertexNormals(); return g; }); add('Spine2', pl(.36, .4, .035), st, 0, S.y - .02, S.z - .16, -.08); add('Spine2', pl(.34, .4, .034), st, 0, S.y - .02, S.z + .15, .05, Math.PI); for (const s of ['L', 'R']) { const u = h.D.rp[h.D.B[s + ' UpperArm']]; add(s + ' UpperArm', geo('pad', () => new THREE.SphereGeometry(.085, 14, 8, 0, 6.3, 0, 1.7).scale(1, .8, 1.1)), st, u.x + (s === 'L' ? -.02 : .02), u.y + .015, u.z, 0, 0, s === 'L' ? .5 : -.5); } }
  if (kind === 'bomber') { const cl = mat('bag', 0x5d4a2c, .95); add('Spine2', geo('bag', () => new THREE.BoxGeometry(.3, .36, .15, 3, 3, 3)), cl, 0, S.y - .06, S.z + .19, .05); for (let i = 0; i < 5; i++) { const t = i / 4 - .5; add('Spine2', geo('bott', () => new THREE.CylinderGeometry(.017, .02, .085, 10)), i % 2 ? mat('red', 0x8c2417, .4) : mat('green', 0x244a2c, .25), t * .26, S.y - .06 - t * .16, S.z - .142, .1, 0, .5); } add('Neck', wrap('scarf', .078, .03, 1.1, 1.05), gam(), 0, N.y + .03, N.z - .01, .2); }
}
// A home-made shield of corrugated tin with a viewing slot, carried in front.
export function makeShield() {
  const g = new THREE.Group(), tin = mat('tin', 0xa3aaa4, .5, .45, { envMapIntensity: .6, side: THREE.DoubleSide }), s = geo('tin', () => { const p = new THREE.PlaneGeometry(.62, 1.18, 48, 4), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setZ(i, x * x * 1.1 + .006 * Math.sin(x * 95)); } p.computeVertexNormals(); return p.rotateY(Math.PI); }); const m = new THREE.Mesh(s, tin); m.castShadow = true; g.add(m);
  for (const y of [-.57, .57]) { const b = new THREE.Mesh(geo('rim', () => new THREE.BoxGeometry(.62, .035, .02)), mat('steel', 0x3a3f42, .5, .55)); b.position.set(0, y, .04); g.add(b); } const w = new THREE.Mesh(geo('slot', () => new THREE.PlaneGeometry(.24, .07).rotateY(Math.PI)), mat('dark', 0x101010, .3)); w.position.set(0, .42, -.012); g.add(w); return g;
}
// The da: a heavy curved blade with a wooden grip, long edge forward.
export function bladeParts() {
  const sh = new THREE.Shape(); sh.moveTo(-.012, 0); sh.lineTo(-.016, .12); sh.quadraticCurveTo(-.05, .3, -.03, .43); sh.quadraticCurveTo(.03, .42, .035, .32); sh.quadraticCurveTo(.016, .16, .014, 0); const b = geo('blade', () => new THREE.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: true, bevelSize: .0025, bevelThickness: .0022, bevelSegments: 1, curveSegments: 14 }).rotateY(-Math.PI / 2).rotateX(-Math.PI / 2 + .1)), g = geo('grip', () => new THREE.CylinderGeometry(.015, .018, .14, 12).rotateX(Math.PI / 2));
  const B = new THREE.Mesh(b, mat('edge', 0xaab0b2, .3, .9, { envMapIntensity: 1 })), K = new THREE.Mesh(g, mat('wood', 0x4a2c18, .7)); B.position.set(.002, 0, -.05); K.position.set(0, 0, .02); B.castShadow = K.castShadow = true; return [B, K];
}
