// First-person actions: what the player's own hands (and boot) do. Each entry maps progress t (0..1) to hand targets
// in camera space. `at` is the moment the action takes effect.
import * as THREE from 'three';
import { A } from './assets.js';
import { propMesh } from './world.js';
import { Leg } from './rig.js';
import { DOOR_W } from './level.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, S = Math.sin, C = Math.cos;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, env = (t, a = .25, b = .75) => ss(0, a, t) * (1 - ss(b, 1, t));
const L = (w, p, F, P, set = 'loose') => ({ w, p, F: F.normalize(), P: P.normalize(), set });
const REST = { L: V(-.2, -.55, -.2), R: V(.2, -.55, -.2) };
// Keeps a target where an arm can really reach it.
const near = (p, d = .6) => { const l = p.length(); if (l > d) p.multiplyScalar(d / l); p.z = Math.min(p.z, -.2); p.x = clamp(p.x, -.38, .3); p.y = clamp(p.y, -.36, .12); return p; };
const both = (w, l, r) => ({ L: L(w, REST.L.clone().lerp(l, w), V(.42, .12, -1), V(.75, -.45, .1)), R: L(w, REST.R.clone().lerp(r, w), V(-.42, .12, -1), V(-.75, -.45, .1)), drop: w });

export const ACTS = {
  open: { n: .62, at: .3, f: (t, g) => ({ L: L(env(t, .28, .72), near(g.handle(), .66).add(V(-.01, -.01, .055)), V(.3, .05, -1), V(.3, -.92, .1)), drop: env(t) * .5, cam: [-.16 * env(t, .3, .6), -.05 * env(t, .3, .6), S(t * Math.PI) * .012], lever: t > .2 && t < .6 ? -.6 : 0 }) },
  crack: { n: .8, at: .42, f: (t, g) => ({ L: L(env(t, .35, .75), near(g.handle(), .66).add(V(-.01, -.01, .055)), V(.3, .05, -1), V(.3, -.92, .1)), drop: env(t) * .5, cam: [-.15 * env(t), -.05 * env(t), .025 * env(t)], lever: t > .3 && t < .7 ? -.45 : 0 }) },
  shut: { n: .55, at: .25, f: (t, g) => ({ L: L(env(t, .25, .65), near(g.handle(), .66).add(V(-.02, 0, .05)), V(.2, .15, -1), V(.4, -.2, -.9), 'open'), drop: env(t) * .45, cam: [-.1 * env(t), 0, 0] }) },
  tried: { n: .7, at: .3, f: (t, g) => ({ L: L(env(t, .28, .75), near(g.handle(), .66).add(V(-.01, -.01 + S(t * 60) * .004 * env(t), .055)), V(.3, .05, -1), V(.3, -.92, .1)), drop: env(t) * .5, cam: [-.16 * env(t), -.05 * env(t), 0], lever: S(t * 45) * .25 * env(t) }) },
  kick: { n: .78, at: .43, f: t => ({ leg: t, drop: .95 * env(t, .24, .72), cam: [-.13 * env(t, .3, .72) - .05 * ss(.4, .47, t) * (1 - ss(.5, .75, t)), .03 * env(t, .25, .7), -.055 * env(t, .25, .7)], fov: -4 * ss(.38, .45, t) * (1 - ss(.5, .9, t)) }) },
  lever: { n: .75, at: .45, f: (t, g) => { const p = near(g.point(V(0, 0, 0)), .64); p.y += lerp(.09, -.09, ss(.35, .55, t)); return { L: L(env(t, .3, .72), p.add(V(0, 0, .06)), V(.1, .1, -1), V(.5, -.85, .1), 'wrap'), dip: env(t) * .06 }; } },
  nade: { n: .95, at: .56, f: t => { const u = ss(0, .3, t), th = ss(.44, .58, t), w = env(t, .22, .82); return { L: L(w, V(lerp(-.16, -.05, th) - .1 * u * (1 - th), lerp(-.2, .02, u) + .05 * th, lerp(-.42, -.62, th)), V(.15, lerp(.9, .15, th), -.7), V(.75, 0, -.5), th > .6 ? 'open' : 'wrap'), item: t < .56 ? 'nade' : null, drop: .35 * w, cam: [.02 * u * (1 - th) - .03 * th * (1 - ss(.65, 1, t)), 0, .03 * u * (1 - th)] }; } },
  nvg: { n: .5, at: .5, f: t => ({ L: L(env(t, .35, .65), V(-.07, .1, -.24), V(.3, .8, -.3), V(.2, 0, 1)), dip: .04 * env(t), dark: env(t, .42, .58) }) },
  tap: { n: .3, at: .5, f: t => ({ dip: -.008 * env(t), roll: .05 * env(t) }) },
  mag: { n: 1.5, at: .4, f: t => ({ tilt: env(t, .22, .8), magpull: env(t, .35, .62) }) },
  optic: { n: .55, at: .75, f: (t, g) => ({ L: L(env(t, .35, 1.4), near(g.point(V(0, .35, 0)), .6), V(.2, -.5, -1), V(.6, -.5, .1)), item: 'cam', drop: .5 * ss(0, .5, t), sink: .55 * ss(.15, 1, t), cam: [-.25 * ss(.1, 1, t), 0, 0] }) },
  follow: { n: .95, at: 0, f: t => { const w = env(t, .22, .75), q = S(t * 17); return { L: L(w, V(-.2, .02 + q * .035, -.42 + q * .05), V(.35, .9, .25 + q * .4), V(.5, .1, .85), 'open'), dip: .03 * w }; } },
  hold: { n: .9, at: 0, f: t => { const w = env(t, .22, .75); return { L: L(w, V(-.2, .03, -.42), V(.1, 1, -.15), V(.2, 0, -1), 'wrap'), dip: .03 * w }; } },
  move: { n: .85, at: 0, f: t => { const w = env(t, .22, .72); return { L: L(w, V(-.13, -.06, lerp(-.36, -.56, ss(.2, .4, t))), V(.1, .06, -1), V(.75, -.6, 0), 'open'), dip: .03 * w }; } },
  breach: { n: .8, at: 0, f: t => { const w = env(t, .22, .75), c = ss(.35, .5, t); return { L: L(w, V(-.17, lerp(.05, -.1, c), lerp(-.38, -.54, c)), V(.1, lerp(.8, .05, c), -1), V(1, 0, 0), 'open'), dip: .03 * w }; } },
  go: { n: .8, at: 0, f: t => ACTS.move.f(t) },
  stop: { n: 1, at: 0, f: t => { const w = env(t, .2, .75); return { L: L(w, V(-.14, -.03, -.5 - .03 * S(t * 12)), V(.1, 1, -.05), V(0, .05, -1), 'open'), dip: .03 * w }; } },
  // held actions: t is progress of the hold, T is seconds
  pick: { hold: 1, f: (t, g, T) => { const w = ss(0, .35, T), p = near(g.lock(), .52); return { ...both(w, p.clone().add(V(-.055, -.035 + S(T * 2.1) * .003, .075)), p.clone().add(V(.05 + S(T * 11) * .004, -.02 + S(T * 17) * .004 * (S(T * 1.7) > -.3), .085))), item: 'picks', cam: [-.3 * w, -.12 * w, .035 * w], sink: .12 * w }; } },
  charge: { hold: 1, f: (t, g, T) => { const w = ss(0, .3, T), p = near(g.point(V(0, .15, 0)), .56), pr = S(clamp(t * 1.4 - .3, 0, 1) * Math.PI); return { ...both(w, p.clone().add(V(-.1, .1 - pr * .02, .07)), p.clone().add(V(.08, -.07, .07 - pr * .02))), item: 'strip', cam: [-.08 * w, 0, 0] }; } },
  wire: { hold: 1, f: (t, g, T) => { const w = ss(0, .35, T), p = near(g.point(V(0, -.45, 0)), .56); return { ...both(w, p.clone().add(V(-.12 + S(T * 6) * .015, .01, .07)), p.clone().add(V(.12 - S(T * 6) * .015, .01, .07))), sink: .5 * w, cam: [-.2 * w, 0, 0] }; } },
  cut: { hold: 1, f: (t, g, T) => { const w = ss(0, .35, T), p = near(g.point(V(.25, -.5, 0)), .56), sn = t > .82 ? 1 : .35 + S(T * 5) * .1; return { ...both(w, p.clone().add(V(-.09, .02, .06)), p.clone().add(V(.06, .0, .1))), item: 'pliers', snip: sn, sink: .5 * w, cam: [-.22 * w, 0, 0] }; } },
  cuff: { hold: 1, f: (t, g, T) => { const w = ss(0, .3, T), p = near(g.point(V(0, -.1, 0)), .54), tg = ss(.5, .85, t); return { ...both(w, p.clone().add(V(-.07 - tg * .04, .02, .06)), p.clone().add(V(.07 + tg * .07, .02 + tg * .04, .06 + tg * .05))), item: 'zip', sink: .16 * w, cam: [-.1 * w, 0, 0] }; } },
  free: { hold: 1, f: (t, g, T) => { const w = ss(0, .3, T), p = near(g.point(V(0, -.1, 0)), .54); return { ...both(w, p.clone().add(V(-.08, .02, .06)), p.clone().add(V(.06 + S(T * 14) * .016, .02, .09 + C(T * 14) * .02))), item: 'pliers', snip: .5 + S(T * 14) * .4, sink: .3 * w, cam: [-.12 * w, 0, 0] }; } },
  bomb: { hold: 1, f: (t, g, T) => { const w = ss(0, .5, T), p = near(g.point(V(0, .05, 0)), .52), k = (t * 4) % 1; return { ...both(w, p.clone().add(V(-.09, .03 + S(T * 1.3) * .006, .06)), p.clone().add(V(.05 + (t * 4 | 0) * .012, .02 - ss(.4, .7, k) * .012, .09))), item: 'pliers', snip: k > .7 ? 1 : .3, sink: .75 * w, cam: [-.32 * w, 0, 0] }; } },
  med: { hold: 1, f: (t, g, T) => { const w = ss(0, .4, T), a = T * 5.2; return { L: L(w, V(-.02, -.17, -.33), V(.9, .28, -.35), V(.1, -.9, -.3), 'wrap'), R: L(w, V(-.05 + C(a) * .055 + t * .05, -.16 + S(a) * .075, -.29), V(-.6, .2, -.8), V(-.4, -.9, .2)), drop: w, item: 'roll', cam: [-.12 * w, .03 * w, 0] }; } },
};

const metal = (c, r = .35, m = 1) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMap: A.env, envMapIntensity: .7 }), cyl = (r, h, m, r2 = r) => new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 14), m);
function items() { // small things held in the hands
  const I = {}, g = k => (I[k] = new THREE.Group()), st = metal(0x9aa0a4), dk = metal(0x23282a, .55, .6);
  { const o = g('nade'); o.add(cyl(.021, .105, dk)); const c = cyl(.016, .022, st); c.position.y = .062; const l = new THREE.Mesh(new THREE.BoxGeometry(.01, .07, .012), st); l.position.set(.021, .035, 0); const r = new THREE.Mesh(new THREE.TorusGeometry(.012, .0014, 6, 16), st); r.position.set(-.025, .062, 0); o.add(c, l, r); }
  { const o = g('picks'); const a = cyl(.0011, .085, st); a.rotation.x = Math.PI / 2; a.position.set(.012, 0, -.05); const b = cyl(.0013, .075, st); b.rotation.set(Math.PI / 2, 0, .35); b.position.set(-.012, -.008, -.045); o.add(a, b); }
  { const o = g('strip'); const m = metal(0xb8862b, .6, 0); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.052, .068, .03), m); b.position.y = (i - 1.5) * .076; o.add(b); } const w = cyl(.0025, .34, metal(0x7d1c14, .5, 0)); w.position.set(.03, 0, .016); const led = new THREE.Mesh(new THREE.SphereGeometry(.005, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, .4, .2) })); led.position.set(0, .12, .018); o.add(w, led); }
  { const o = g('zip'); const m = metal(0xe6e4da, .5, 0); for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.036, .0024, 6, 26), m); t.scale.y = .8; t.position.x = s * .036; o.add(t); } const e = new THREE.Mesh(new THREE.BoxGeometry(.075, .0045, .0012), m); e.position.set(.1, .012, .012); e.rotation.z = .3; o.add(e); }
  { const o = g('roll'); const m = propMesh('medical_tape') || cyl(.026, .04, metal(0xe9e6dc, .95, 0)); m.traverse(q => { q.castShadow = false; }); o.add(m); }
  { const o = g('cam'); const m = cyl(.0035, .3, dk); m.position.y = -.1; o.add(m); const b = new THREE.Mesh(new THREE.BoxGeometry(.05, .07, .02), dk); b.position.y = .06; o.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(.04, .05), new THREE.MeshBasicMaterial({ color: 0x4fae9c })); s.position.set(0, .06, .0105); o.add(s); }
  { const o = g('pliers'); const m = propMesh('pliers'); if (m) { m.geometry.computeBoundingBox(); const z = m.geometry.boundingBox.getSize(V()), k = .17 / Math.max(z.x, z.y, z.z); m.scale.setScalar(k); if (z.x > z.z) m.rotation.y = Math.PI / 2; o.add(m); } else for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.008, .008, .15), st); b.rotation.y = s * .08; b.position.x = s * .006; o.add(b); } }
  return I;
}

export const actions = {
  // Starts an action. While hands are busy one more can wait its turn.
  startAct(k, o = {}) {
    const p = this.player, d = ACTS[k]; if (!p.alive || !d) return false; if (this.an && !this.an.hold) { if (this.an.t < .82 && !['follow', 'hold', 'move', 'breach', 'go', 'stop', 'tap', 'mag'].includes(this.an.k)) { this.anQ = [k, o]; return false; } this.fireAct(); }
    this.an = { k, t: 0, T: 0, n: d.n, d: o.d || null, pt: o.pt || null, fn: o.fn || null, hold: !!d.hold }; const q = o.d ? { x: o.d.x, y: o.d.y + 1.02, z: o.d.z } : o.pt || null; this.act('anim', k, q, d.hold ? this.hold.n : d.n); return true;
  },
  fireAct() { const a = this.an; if (a && a.fn && !a.hit) { a.hit = true; a.fn(); } },
  busyHands() { const a = this.an; return !!a && a.t < .9 && !['tap', 'follow', 'hold', 'move', 'breach', 'go', 'stop'].includes(a.k); },
  toCam(w) { const p = this.player, e = p.eye(), q = this.camOff || [0, 0]; return V(w.x - e.x, w.y - e.y + (this.sunk || 0), w.z - e.z).applyAxisAngle(V(0, 1, 0), -p.yaw - q[1]).applyAxisAngle(V(1, 0, 0), -p.pitch - q[0]); },
  // Where the door handle on our side is right now, including the swing of the leaf.
  handleAt(d, up = 1.02) { const v = this.world.doorViews[d.id], s = d.axis === 'H' ? (this.player.pos.z > d.z ? 1 : -1) : this.player.pos.x > d.x ? 1 : -1, l = V(DOOR_W - .17, up, d.axis === 'H' ? s * .075 : s * .075); v.leaf.updateWorldMatrix(true, false); return v.leaf.localToWorld(l); },
  actTick(dt) {
    const a = this.an; this.pose1 = null; if (!a) this.camOff = [0, 0], this.sunk = 0; if (!a) { this.showItem(null); if (this.anQ) { const [k, o] = this.anQ; this.anQ = null; this.startAct(k, o); } return; } const d = ACTS[a.k]; a.T += dt;
    if (a.hold) { if (!this.hold) { a.out = (a.out || 0) + dt / .22; if (a.out >= 1) { this.an = null; return; } } else a.t = this.hold.t / this.hold.n; } else { a.t += dt / a.n; if (a.t >= d.at) this.fireAct(); if (a.t >= 1) { this.an = null; return; } }
    const G = this, base = a.d ? { x: a.d.x, y: a.d.y + 1.15, z: a.d.z } : a.pt, q = d.f(Math.min(1, a.t), { handle: () => a.d ? G.toCam(G.handleAt(a.d)) : V(-.1, -.2, -.5), lock: () => a.d ? G.toCam(G.handleAt(a.d, .93)) : V(0, -.2, -.5), point: v => base ? G.toCam({ x: base.x + v.x, y: base.y + v.y, z: base.z + v.z }) : V(0, -.2, -.5) }, a.T);
    if (a.out) for (const h of ['L', 'R']) if (q[h]) q[h].w *= 1 - a.out; if (a.out && q.drop) q.drop *= 1 - a.out; if (a.d && q.lever != null) this.world.doorViews[a.d.id].turn = q.lever; this.pose1 = q; this.camOff = q.cam || [0, 0]; this.sunk = q.sink || 0; this.showItem(a.out ? null : q.item, q, a); if (this.leg) { this.leg.root.visible = q.leg != null; }
    if (q.leg != null) { this.leg ||= new Leg(); if (this.leg.root.parent !== this.cam) this.cam.add(this.leg.root); const p = this.player, r = this.leg.root; r.visible = true; r.rotation.set(-p.pitch, 0, 0); r.position.set(-.02, -p.eyeH, -.12).applyAxisAngle(V(1, 0, 0), -p.pitch); this.leg.kick(q.leg); for (const u of ['uKd', 'uKc']) this.arms.light[u].value.forEach((v, i) => this.leg.light[u].value[i].copy(v)); for (const m of this.leg.mats) m.envMapIntensity = this.arms.mats[0].envMapIntensity; }
  },
  showItem(k, q, a) {
    this.itm ||= items(); if (this.itK !== k) { if (this.itK) this.cam.remove(this.itm[this.itK]); this.itK = k; if (k) this.cam.add(this.itm[k]); } if (!k) return; const o = this.itm[k], h = k === 'nade' || k === 'cam' ? q.L : q.R || q.L, m = q.L && q.R ? q.L.p.clone().add(q.R.p).multiplyScalar(.5) : h.p.clone(); o.visible = h.w > .25;
    const pal = h.p.clone().addScaledVector(h.F, .085).addScaledVector(h.P, .035); o.rotation.set(0, 0, 0);
    if (k === 'nade') { o.position.copy(pal); o.rotation.set(.2, 0, .15); } else if (k === 'cam') o.position.copy(pal).add(V(0, .04, -.02)); else if (k === 'pliers') { o.position.copy(pal).add(V(-.02, .005, -.05)); o.rotation.set(.1, .5, q.snip * .15); } else if (k === 'roll') { o.position.copy(pal); o.rotation.set(0, a.T * 5, 1.2); } else if (k === 'strip') { o.position.copy(m).add(V(0, .01, -.055)); } else if (k === 'zip') o.position.copy(m).add(V(0, .01, -.05)); else o.position.copy(m).add(V(0, .02, -.03));
  },
};
