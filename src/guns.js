// Original fictional firearms and the human model used for every character.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Builder, lit } from './world.js';

export const GUNS = {
  kr7: { name: 'KR-7 carbine', auto: true, rpm: 720, dmg: 40, pen: 30, mag: 30, mags: 4, kick: .011, spread: .022, reload: 2.4, snd: 'rifle', ads: .2 },
  mp: { name: 'Tuntuni SMG', auto: true, rpm: 900, dmg: 27, pen: 14, mag: 32, mags: 5, kick: .007, spread: .024, reload: 2.1, snd: 'smg', ads: .15 },
  dhol: { name: 'Dhol-12 shotgun', auto: false, rpm: 75, dmg: 15, pellets: 9, pen: 10, mag: 7, mags: 3, kick: .045, spread: .035, reload: 3.2, snd: 'shotgun', ads: .22 },
  s9: { name: 'S9 sidearm', auto: false, rpm: 380, dmg: 28, pen: 12, mag: 15, mags: 3, kick: .016, spread: .02, reload: 1.6, snd: 'pistol', ads: .12 },
};
let gm;
export function gunMats() {
  return gm ||= { black: lit(new THREE.MeshStandardMaterial({ color: 0x3a4044, roughness: .4, metalness: .55 })), poly: lit(new THREE.MeshStandardMaterial({ color: 0x4a504e, roughness: .75 })), tan: lit(new THREE.MeshStandardMaterial({ color: 0x6b5f45, roughness: .8 })), wood: lit(new THREE.MeshStandardMaterial({ color: 0x5d3920, roughness: .6 })), glove: lit(new THREE.MeshStandardMaterial({ color: 0x39403c, roughness: .95 })), sleeve: lit(new THREE.MeshStandardMaterial({ color: 0x2c3f42, roughness: .95 })), teal: lit(new THREE.MeshStandardMaterial({ color: 0x1f7f7a, roughness: .6 })) };
}
// barrel along -z, origin at the pistol grip
export function makeGun(k, first = false) {
  const g = new THREE.Group(), B = new Builder(), b = B.box.bind(B), c = B.cyl.bind(B); let muzzle = -.5, sight = .085, fore = [0, .0, -.3];
  if (k === 'kr7') {
    b('black', 0, .045, -.06, .045, .07, .26); b('poly', 0, .03, -.29, .05, .06, .22); b('black', 0, .068, -.18, .03, .012, .42); c('black', 0, .035, -.49, .011, .24, 'z', 12); c('black', 0, .035, -.6, .018, .07, 'z', 12);
    b('poly', 0, -.045, .02, .034, .11, .045, 0, 1, -.35); b('tan', 0, -.085, -.1, .026, .17, .06, 0, 1, .14); if (!first) { b('black', 0, .04, .13, .03, .03, .14); b('poly', 0, .015, .24, .04, .11, .12); } b('teal', .0235, .045, -.02, .002, .02, .09); muzzle = -.64; fore = [0, -.005, -.3];
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b('black', s * .026, .035, -.37 + i * .035, .004, .03, .016);
  } else if (k === 'mp') {
    b('black', 0, .04, -.05, .042, .065, .26); b('poly', 0, .03, -.24, .044, .05, .14); c('black', 0, .035, -.36, .012, .12, 'z', 12); b('poly', 0, -.045, .02, .032, .11, .042, 0, 1, -.3); b('black', 0, -.1, -.13, .022, .2, .034); b('black', .016, .04, .16, .008, .02, .22); b('black', -.016, .04, .16, .008, .02, .22); if (!first) b('poly', 0, .01, .27, .04, .1, .02); b('black', 0, .07, -.1, .028, .01, .3); muzzle = -.42; fore = [0, -.005, -.24];
  } else if (k === 'dhol') {
    b('black', 0, .04, -.05, .046, .07, .24); c('black', 0, .055, -.4, .014, .5, 'z', 12); c('black', 0, .025, -.36, .013, .4, 'z', 12); c('wood', 0, .025, -.32, .026, .17, 'z', 14); b('wood', 0, .005, first ? .09 : .17, .038, .075, first ? .08 : .24, 0, 1, -.12); b('wood', 0, -.035, .04, .034, .08, .06, 0, 1, -.5); muzzle = -.65; sight = .078; fore = [0, .0, -.32]; b('black', 0, .072, -.62, .006, .012, .006);
  } else { b('black', 0, .045, -.06, .028, .036, .19); b('poly', 0, .018, -.05, .026, .02, .17); b('poly', 0, -.035, .015, .027, .095, .042, 0, 1, -.22); b('black', 0, .067, -.145, .004, .008, .006); for (const s of [-1, 1]) b('black', s * .008, .067, .025, .006, .008, .006); b('teal', .0145, .045, -.02, .002, .008, .05); muzzle = -.17; sight = .071; fore = [-.012, -.04, .015]; }
  if (k === 'kr7' || k === 'mp') { // open reflex sight
    sight = .122; for (const s of [-1, 1]) b('black', s * .021, .12, -.1, .003, .046, .022); b('black', 0, .144, -.1, .045, .004, .022); b('black', 0, .092, -.1, .045, .01, .05); b('black', 0, .082, -.1, .02, .014, .04);
    if (first) { const d = new THREE.Mesh(new THREE.CircleGeometry(.0009, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, .7, .2) })); d.position.set(0, .122, -.1); g.add(d); }
  }
  c('poly', .03, .03, k === 's9' ? -.09 : -.32, .012, .07, 'z', 10); B.flush(g, gunMats()); g.traverse(o => { if (o.isMesh) { o.receiveShadow = !first; o.castShadow = !first; } });
  g.userData = { muzzle: new THREE.Vector3(0, .037, muzzle), sight, fore: new THREE.Vector3(...fore), grip: new THREE.Vector3(0, -.05, .03) }; return g;
}
export function limb(m, a, b) { m.position.addVectors(a, b).multiplyScalar(.5); const d = _d.subVectors(b, a), l = d.length() || 1e-4; m.quaternion.setFromUnitVectors(_up, d.divideScalar(l)); m.scale.y = l; }
const _d = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const seg = (r0, r1) => { const g = new THREE.CapsuleGeometry(1, 1, 4, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + 1.5) / 3, r = r0 + (r1 - r0) * t, y = p.getY(i), c = Math.sign(y) * Math.max(0, Math.abs(y) - .5); p.setXYZ(i, p.getX(i) * r, (y - c) + c * r / .42, p.getZ(i) * r); } g.computeVertexNormals(); return g; };
const G = {}; const geo = (k, f) => G[k] ||= f();
const cm = {}; const mat = (T, c, r = .92) => cm[c] ||= lit(new THREE.MeshStandardMaterial({ map: T.cloth.map, normalMap: T.cloth.normalMap, color: c, roughness: r }));
export const STYLES = {
  blue: { shirt: 0x35505a, pants: 0x25383c, vest: 0x1b2527, boots: 0x15191a, helmet: 0x2b3f42, skin: 0x7a5540, armor: true },
  red: [{ shirt: 0x8c4a2c, pants: 0x3c3f4a, scarf: 0x8a3a30, skin: 0x7c4f33 }, { shirt: 0x5b5f3a, pants: 0x4a3a2c, scarf: 0xc08a2c, skin: 0x8f6242, vest: 0x3c3a2a }, { shirt: 0x6e6a62, pants: 0x2f3a48, scarf: 0x3f584a, skin: 0x6e452c }, { shirt: 0x39424e, pants: 0x4d4538, scarf: 0x9a5a24, skin: 0x85573a, vest: 0x2c2c2c }],
  civ: [{ shirt: 0xc9bf9e, pants: 0x4c6076, skin: 0x8a5a3c, hair: true }, { shirt: 0xb0618a, pants: 0x5d3f78, skin: 0x9a6a48, hair: true, bun: true }, { shirt: 0x7fa0a8, pants: 0x5a4a38, skin: 0x744a30, hair: true }],
};
export class Human {
  constructor(st, T, gun) {
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body); const add = (g, c, p = this.body) => { const m = new THREE.Mesh(g, mat(T, c)); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
    const box = (w, h, d, r = .04) => geo('b' + [w, h, d], () => new RoundedBoxGeometry(w, h, d, 3, r));
    this.hips = add(box(.32, .2, .2, .07), st.pants); this.torso = new THREE.Group(); this.body.add(this.torso);
    const ch = add(geo('chest', () => { const g = new THREE.CapsuleGeometry(.155, .26, 6, 16); g.scale(1.2, 1, .78); return g; }), st.shirt, this.torso); ch.position.y = .28;
    if (st.vest) { const v = add(box(.41, .4, .29, .07), st.vest, this.torso); v.position.y = .27; for (const x of [-.12, 0, .12]) add(box(.1, .13, .06, .02), st.vest, this.torso).position.set(x, .15, -.16); }
    if (st.armor) { const p = add(box(.3, .3, .13, .04), st.boots, this.torso); p.position.set(0, .3, .19); const s = add(box(.2, .06, .02, .008), 0x3fb5a8, this.torso); s.position.set(0, .38, .262); add(box(.05, .12, .04, .01), st.boots, this.torso).position.set(-.13, .42, -.14); }
    this.head = new THREE.Group(); this.torso.add(this.head); this.head.position.y = .58;
    const hd = add(geo('head', () => { const g = new THREE.SphereGeometry(.105, 18, 14); g.scale(.9, 1.17, 1.02); return g; }), st.skin, this.head); hd.position.y = .05; add(geo('neck', () => new THREE.CylinderGeometry(.052, .06, .13, 10)), st.skin, this.head).position.y = -.08;
    add(box(.024, .04, .03, .01), st.skin, this.head).position.set(0, .035, -.108); for (const s of [-1, 1]) add(box(.022, .012, .012, .004), 0x120c08, this.head).position.set(s * .037, .068, -.097);
    if (st.helmet) { const h = add(geo('helm', () => { const g = new THREE.SphereGeometry(.137, 20, 12, 0, 6.29, 0, 1.75); g.scale(.95, 1.02, 1.07); return g; }), st.helmet, this.head); h.position.set(0, .07, .008); add(box(.05, .045, .045, .01), st.boots, this.head).position.set(0, .15, -.135); for (const s of [-1, 1]) add(box(.03, .09, .07, .014), st.boots, this.head).position.set(s * .115, .03, .01); add(box(.14, .075, .1, .03), st.boots, this.head).position.set(0, -.02, -.055); }
    if (st.scarf) { const s = add(geo('scarf', () => { const g = new THREE.SphereGeometry(.12, 16, 10, 0, 6.29, 1.5, 1.2); g.scale(.96, 1.15, 1.06); return g; }), st.scarf, this.head); s.position.y = .05; const n = add(geo('wrap', () => { const g = new THREE.TorusGeometry(.085, .035, 8, 18); g.rotateX(1.57); return g; }), st.scarf, this.head); n.position.y = -.09; }
    if (st.scarf || st.hair) { const h = add(geo('hair', () => { const g = new THREE.SphereGeometry(.112, 16, 10, 0, 6.29, 0, 1.45); g.scale(.95, 1.1, 1.05); return g; }), 0x14100e, this.head); h.position.set(0, .068, .012); h.rotation.x = .28; if (st.bun) add(geo('bun', () => new THREE.SphereGeometry(.055, 10, 8)), 0x14100e, this.head).position.set(0, .07, .13); }
    const U = geo('ua', () => seg(.05, .062)), F = geo('fa', () => seg(.036, .048)), Th = geo('th', () => seg(.066, .088)), Sh = geo('sh', () => seg(.047, .064));
    this.arms = [-1, 1].map(s => ({ s, u: add(U, st.shirt), f: add(F, st.shirt), h: add(box(.07, .09, .08, .025), st.armor ? st.boots : st.skin) })); this.legs = [-1, 1].map(s => ({ s, u: add(Th, st.pants), f: add(Sh, st.pants), h: add(box(.09, .09, .25, .03), st.boots || 0x2a1d14), k: st.armor ? add(box(.1, .13, .05, .02), st.vest) : null }));
    if (gun) { this.gun = makeGun(gun); this.body.add(this.gun); } this.phase = Math.random() * 6; this.cr = 0; this.fall = 0; this.up = 0; this.recoil = 0; this.fallDir = 1;
  }
  ik(up, lo, a, t, l1, l2, pole) { const d = V().subVectors(t, a); let L = d.length(); const m = (l1 + l2) * .995; if (L > m) { d.multiplyScalar(m / L); L = m; } const n = d.clone().normalize(), c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), h = l1 * Math.sqrt(Math.max(0, 1 - c * c)), p = pole.clone().addScaledVector(n, -pole.dot(n)).normalize(), k = a.clone().addScaledVector(n, l1 * c).addScaledVector(p, h), e = a.clone().add(d); limb(up, k, a); limb(lo, e, k); return { k, e }; }
  // s: {speed, crouch, pitch, mode:'gun'|'low'|'hands'|'cuffed'|'cower', dead}
  pose(s, dt) {
    const L = (a, b, k) => a + (b - a) * Math.min(1, dt * k), kneel = s.mode === 'hands' || s.mode === 'cuffed' || s.mode === 'cower'; this.cr = L(this.cr, kneel ? 1 : s.crouch ? .62 : 0, 8); this.up = L(this.up, s.mode === 'gun' ? 1 : 0, 9); this.recoil *= Math.exp(-dt * 14); this.phase += dt * s.speed * 3.3; const mv = Math.min(1, s.speed / 1.4), ph = this.phase, hy = .93 - this.cr * .42 + Math.abs(Math.sin(ph)) * .025 * mv;
    this.hips.position.set(0, hy, 0); this.torso.position.set(0, hy + .04, 0); const lean = .1 + this.cr * .12 + mv * .06 + (s.mode === 'cower' ? .55 : 0); this.torso.rotation.set(-lean, Math.sin(ph) * .06 * mv, 0); this.head.rotation.set(lean + (s.mode === 'cower' ? -.75 : s.pitch * .5), 0, 0);
    for (const g of this.legs) { const q = ph + (g.s > 0 ? Math.PI : 0), st = .3 * mv, hip = V(g.s * .09, hy - .03, 0), foot = kneel ? V(g.s * .12, .07, .36) : V(g.s * .11, .075 + Math.max(0, Math.cos(q)) * .11 * mv, -Math.sin(q) * st + (g.s < 0 ? -.1 : .12) * (1 - mv) * (1 + this.cr)); const r = this.ik(g.u, g.f, hip, foot, .43, .43, V(g.s * .1, 0, -1)); g.h.position.set(r.e.x, r.e.y - .03, r.e.z - .05); g.h.rotation.x = kneel ? 1.2 : 0; if (g.k) g.k.position.set(r.k.x, r.k.y, r.k.z - .05); }
    const sh = hy + .47, zf = -lean * .42; let L0, R0;
    if (this.gun && !kneel) { const p = s.pitch * this.up - (1 - this.up) * .75, e = new THREE.Euler(p, (1 - this.up) * .5, 0); this.gun.position.set(.1 - .04 * this.up, sh - .16 + .17 * this.up + s.pitch * .12, zf - .27 + this.recoil * .06); this.gun.rotation.copy(e); this.gun.visible = !s.noGun; const at = o => o.clone().applyEuler(e).add(this.gun.position); R0 = at(this.gun.userData.grip); L0 = at(this.gun.userData.fore); }
    else if (s.mode === 'hands') { L0 = V(-.2, sh + .42, zf - .06); R0 = V(.2, sh + .42, zf - .06); } else if (s.mode === 'cuffed') { L0 = V(-.05, hy + .1, .2); R0 = V(.05, hy + .1, .2); } else if (s.mode === 'cower') { L0 = V(-.1, sh - .02, zf - .28); R0 = V(.1, sh - .02, zf - .28); } else { L0 = V(-.24, hy - .02, -Math.sin(ph) * .2 * mv); R0 = V(.24, hy - .02, Math.sin(ph) * .2 * mv); }
    if (this.gun && kneel) this.gun.visible = false;
    for (const a of this.arms) { const r = this.ik(a.u, a.f, V(a.s * .2, sh, zf), a.s < 0 ? L0 : R0, .29, .27, V(a.s * .8, -1, .3)); a.h.position.copy(r.e); a.h.quaternion.copy(a.f.quaternion); }
    if (s.dead) { this.fall = Math.min(1, this.fall + dt * 2.3); const f = this.fall * this.fall * (3 - 2 * this.fall); this.body.rotation.x = f * 1.5 * this.fallDir; this.body.rotation.z = f * .25; this.body.position.y = f * .13; for (const a of this.arms) { const e = V(a.s * (.25 + f * .28), sh - .3 + f * .35, zf + .02 * a.s); this.ik(a.u, a.f, V(a.s * .2, sh, zf), e, .29, .27, V(a.s, -.5, 0)); a.h.position.copy(e); } if (this.gun) { this.gun.position.set(.45, .9, 0); this.gun.rotation.set(-1.4, 0, 1.4); } }
  }
}
