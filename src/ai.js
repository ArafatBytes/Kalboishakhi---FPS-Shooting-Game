// Officers, hostiles and workers. Same body, different brains.
import { GUNS } from './guns.js';
import { Rig, SKINS } from './rig.js';
import { castVoice } from './lines.js';
import { KINDS, dressUp, makeShield } from './enemies.js';
import { ROOMS } from './level.js';
import * as THREE from 'three';
import { apart, steer, blocked } from './crowd.js';
// Distance on the ground. A height difference of more than one body adds a lot, so nobody interacts through a floor.
const R = Math.random, dist = (a, b) => { const d = Math.hypot(a.x - b.x, a.z - b.z), y = Math.abs((a.y || 0) - (b.y || 0)); return y > 1.6 ? d + (y - 1.6) * 2.5 : d; }, pick = a => a[(R() * a.length) | 0], wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const yawTo = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z));
let ID = 1, BEAM, BEAMM;
const A_SKIN = new Set(Object.values(SKINS).flat());
export class Actor {
  constructor(G, team, x, z, o = {}) {
    Object.assign(this, { G, team, id: ID++, pos: { x, y: o.y || 0, z }, yaw: o.yaw ?? R() * 6, pitch: 0, hp: 100, alive: true, speed: 0, crouch: false, stun: 0, target: null, aware: new Map(), lastSeen: null, seeT: 0, tick: R() * .1, path: null, dest: null, state: 'guard', order: null, name: o.name || '', surrendered: false, cuffed: false, fake: false, burst: 0, cool: 0, react: 0, doorT: 0, wait: R() * 4, home: { x, y: o.y || 0, z }, stuck: 0, stepD: 0, strafe: 0, element: o.element, slot: o.slot ?? 0, look: null });
    this.kind = o.kind || 'gun'; const K = this.K = KINDS[this.kind], sk = SKINS[team]; if (K.gun && !o.gun) o = { ...o, gun: K.gun };
    this.gunK = o.gun || (team === 'red' ? pick(G.D.guns) : 'kr7'); this.gun = team === 'civ' ? null : GUNS[this.gunK]; this.ammo = this.gun ? this.gun.mag : 0; this.reloadT = 0; this.vest = team === 'red' && R() < G.D.vest; this.vo = o.vo || castVoice(team, this.id, o.name); this.nades = team === 'red' && R() < G.D.nade ? 1 : 0; this.talkT = 1 + R() * 3; if (team === 'blue') this.hp = G.D.squad; this.vx = this.vz = 0;
    this.h = new Rig(o.skin && A_SKIN.has(o.skin) ? o.skin : team === 'red' ? sk[(R() * sk.length) | 0] : sk[(o.slot ?? 0) % sk.length], this.gun ? this.gunK : null); G.scene.add(this.h.root); if (team === 'red') { this.hp = K.hp; if (K.vest) this.vest = true; if (K.nades) this.nades = K.nades; this.armor = K.shield || 0; dressUp(this.h, this.kind); if (K.shield) { this.sh = makeShield(); this.h.root.add(this.sh); } if (this.kind === 'sniper') { this.beam = new THREE.Mesh(BEAM ||= Object.assign(new THREE.CylinderGeometry(.0035, .0035, 1, 5).rotateX(Math.PI / 2).translate(0, 0, -.5), { userData: { shared: true } }), BEAMM ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, .08, .05), transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); this.beam.visible = false; this.beam.position.set(.03, 1.5, -.4); this.h.root.add(this.beam); } } this.view(0);
  }
  get eyeY() { return this.surrendered || this.team === 'civ' && this.state === 'cower' ? 1.15 : this.crouch ? 1.27 : 1.58; }
  eye() { return { x: this.pos.x, y: this.pos.y + this.eyeY, z: this.pos.z }; }
  // Says a line, unless this one spoke a moment ago.
  talk(k, gap = 2.5, hostile = this.team === 'red') { if (this.G.time < (this.quiet || 0)) return; this.quiet = this.G.time + gap; this.G.say(this, k, hostile); }
  threat() { return this.alive && !this.surrendered && this.team !== 'civ'; }
  goTo(p, sp = 1.8) { if (this.dest && dist(this.dest, p) < .5 && this.path) { this.mspeed = sp; return; } this.dest = { x: p.x, y: p.y || 0, z: p.z }; this.mspeed = sp *= this.K.slow || 1; this.path = this.G.level.path(this.pos, this.dest); this.stuck = 0; }
  stop() { this.dest = null; this.path = null; }
  arrived() { return !this.path || !this.path.length; }
  perceive() {
    const G = this.G, L = G.level; let best = null, bd = 1e9; if (this.stun > 0) { this.visible = null; return; }
    for (const o of G.everyone()) {
      if (o.team === this.team || !o.threat()) continue; const d = dist(this.pos, o.pos); if (d > (this.K.far || 45)) continue;
      const off = Math.abs(wrap(yawTo(this.pos, o.pos) - this.yaw)); let a = this.aware.get(o.id) || 0, seen = false;
      if (off < 1.05 || d < 1.3) { const e = this.eye(); seen = L.los(e, o.eye()) || L.los(e, { x: o.pos.x, y: o.pos.y + .9, z: o.pos.z }); }
      if (seen) { const li = L.lightAt(o.pos.x, o.pos.z, o.pos.y) * G.brown + (o.torch ? .5 : 0) + G.flashNow * .6 + (this.team === 'blue' ? .45 : 0) + (o.justFired > 0 ? 1 : 0); a += .1 * (.35 + li * 4) * (1.25 - d / 45) * (off < .5 ? 1.4 : .8) * (o.speed > 1.2 ? 1.35 : 1) * (o.crouch ? .7 : 1) * (this.state === 'guard' ? 1 : 1.8) * (this.team === 'red' ? G.D.see : 1) * 1.6 + (d < 2 ? .3 : 0); if (a >= 1) { a = 1.4; this.lastSeen = { ...o.pos }; this.seeT = G.time; if (d < bd) { bd = d; best = o; } } } else a = Math.max(0, a - .025);
      this.aware.set(o.id, a);
    }
    if (best && !this.visible) { this.react = (this.team === 'blue' ? .28 : this.kind === 'sniper' ? .55 + G.D.react * 1.8 : G.D.react) + R() * .25 + (this.state === 'guard' ? .25 : 0); if (this.team === 'red') this.alarm(best); else if (R() < .75) this.talk({ sniper: 'see_sniper', shield: 'see_shield', rusher: 'see_rusher', heavy: 'see_heavy', bomber: 'see_bomber' }[best.kind] || (best.pos.y > this.pos.y + 1.6 ? 'contact_up' : best.pos.y < this.pos.y - 1.6 ? 'contact_down' : 'contact'), 4); }
    this.visible = best; if (best) this.target = best;
  }
  alarm(t) {
    const G = this.G, D = G.D; if (this.state !== 'combat') { this.talk({ lookout: 'h_whistle', rusher: 'h_charge', shield: 'h_shield', boss: 'b_taunt' }[this.kind] || 'h_spot', 2); G.noise(this.pos, 11 * D.hear, 'blue'); if (this.kind === 'lookout') { G.snd('whistle', { ...this.pos, y: this.pos.y + 1.5 }, 1.6); G.noise(this.pos, 34, 'blue'); this.flee(); } }
    this.state = 'combat'; this.plan = null; this.lastSeen = { ...t.pos }; this.blindT = null;
    // Friends in reach are told where the police are. How many come, and from which side, depends on the difficulty.
    const reachOut = this.kind === 'lookout' ? 26 : this.kind === 'boss' ? 30 : D.support; if (reachOut && G.time > (G.netT || 0)) { G.netT = G.time + 2.5; const near = G.actors.filter(a => a !== this && a.team === 'red' && a.threat() && !a.visible && a.stun <= 0 && a.state !== 'assault' && dist(a.pos, this.pos) < reachOut && !a.post).sort((a, b) => dist(a.pos, this.pos) - dist(b.pos, this.pos)).slice(0, 2 + (reachOut / 8 | 0)); let said = false; for (const a of near) { a.state = 'combat'; a.lastSeen = { ...t.pos }; a.seeT = G.time - 1.5; a.cov = null; a.support(t.pos); if (a.plan === 'flank' && !said) { said = true; G.later(1.3, () => this.alive && this.talk('h_flank', 3)); } } }
  }
  // Move to help: circle round to another side of the target, or come straight on.
  support(p) {
    const G = this.G, L = G.level, D = G.D; this.planT = 9 + R() * 6; if (R() < D.flank) { const from = yawTo(p, this.pos); for (let i = 0; i < 14; i++) { const a = from + (R() < .5 ? 1 : -1) * (1.2 + R() * 1.7), r = 3.5 + R() * 4.5, q = { x: p.x - Math.sin(a) * r, y: p.y, z: p.z - Math.cos(a) * r }; if (!L.free(q.x, q.z, q.y) || !L.los({ ...q, y: q.y + 1.4 }, { ...p, y: p.y + 1.2 })) continue; this.goTo(q, 3.9); if (this.path && this.path.length) { this.plan = 'flank'; return; } } }
    if (R() < .55 + D.flank * .3) { this.plan = 'push'; this.goTo(p, 3.1); } else this.plan = 'camp';
  }
  heed(p, t = 2.5) { this.heedAt = { x: p.x, z: p.z }; this.heedT = t; }
  hear(p) {
    if (!this.alive || this.surrendered || this.team !== 'red' || this.state === 'combat' || this.state === 'assault' || this.stun > 0) return; const D = this.G.D, y = this.G.level.floorAt(p.x, p.z, p.y || 0); if (this.state === 'guard' && R() < .6) this.talk('h_hear', 5);
    this.state = 'investigate'; this.heard = { x: p.x + (R() - .5) * 2, y, z: p.z + (R() - .5) * 2 }; this.wait = .5 + R(); this.lookAt = p; this.stop(); this.angle = R() < D.smart ? 6 + R() * 8 : 0; // disciplined men wait with their gun on the noise
  }
  tryYield(b) { // hostiles may give up when shouted at, stunned or outnumbered
    if (this.team !== 'red' || !this.threat()) return false; const G = this.G; const c = .14 + (this.stun > 0 ? .4 : 0) + (this.visible ? -.1 : .22) + G.routed() * .4 + (this.hp < 60 ? .15 : 0) + G.D.yield + (this.K.yield || 0) + (this.kind === 'boss' && this.hp < 90 ? .3 : 0) + (b || 0);
    if (R() > c) return false; this.surrendered = true; this.fake = this.kind !== 'boss' && R() < G.D.fake; this.fakeT = 7 + R() * 8; this.cov = null; this.stop(); this.target = this.visible = null; this.quiet = 0; this.talk(this.kind === 'boss' ? 'b_yield' : 'h_yield', 3); if (this.sh) this.dropShield(); return true;
  }
  hurt(dmg, by, part) {
    if (!this.alive) return; const G = this.G; if (by) { const d = dist(by.pos, this.pos) || 1; this.h.flinch((this.pos.x - by.pos.x) / d, (this.pos.z - by.pos.z) / d, part, Math.min(1.6, dmg / 32)); } dmg *= part === 'body' && (this.team === 'blue' || this.vest) ? .6 : 1; if (this.kind === 'heavy' && part === 'head') dmg *= .45;
    if (this.kind === 'boss' && G.mode === 'capture' && this.hp <= dmg && part !== 'head' && !this.spared) { this.spared = true; this.hp = 14; this.surrendered = true; this.fake = false; this.cov = null; this.stop(); this.target = this.visible = null; this.quiet = 0; this.talk('b_yield', 3); return; } this.hp -= dmg; if (this.hp > 0) this.team === 'civ' ? this.talk('c_scream', 1, false) : this.talk(this.team === 'red' ? 'h_hurt' : 'hurt', 1.6); else G.snd('grunt', { ...this.pos, y: this.pos.y + 1.4 }, .6, .9 + R() * .3);
    if (this.hp <= 0) { this.alive = false; this.stop(); if (this.sh) this.dropShield(); const s = Math.cos(yawTo(this.pos, by ? by.pos : this.pos) - this.yaw); void s; if (by) { const d = dist(by.pos, this.pos) || 1, f = part === 'legs' && dmg > 60 ? 3.2 : Math.min(2.6, .9 + dmg / 60); this.h.push((this.pos.x - by.pos.x) / d, (this.pos.z - by.pos.z) / d, f, .25); } G.onDeath(this, by); }
    else if (this.team === 'blue') { if (by && by.team === 'red' && !this.visible) this.heed(by.pos, 4); } else if (this.team === 'red' && !this.surrendered) { if (by && !this.visible) { this.lastSeen = { ...by.pos }; this.state = 'combat'; this.yaw = yawTo(this.pos, by.pos) + (R() - .5) * (1.2 - G.D.smart); } if (this.hp < 45 && this.tryYield(.15)) return; if (R() < G.D.panic && !['rusher', 'heavy', 'sniper', 'boss'].includes(this.kind)) { this.cov = null; this.plan = 'retreat'; this.planT = 8; this.flee(); } }
  }
  turn(y, dt, rate = 6) { const d = wrap(y - this.yaw); this.yaw += Math.sign(d) * Math.min(Math.abs(d), rate * dt); return Math.abs(d); }
  shoot(dt) {
    const G = this.G, t = this.visible; if (this.reloadT > 0) { this.reloadT -= dt; if (this.reloadT <= 0) this.ammo = this.gun.mag; return; }
    if (!t || !t.threat()) { this.visible = null; return; } const off = this.turn(yawTo(this.pos, t.pos), dt, 7), e = this.eye(), d = dist(this.pos, t.pos), ty = t.pos.y + t.eyeY - .32; this.pitch = Math.atan2(ty - e.y, d); this.react -= dt; this.cool -= dt; if (this.react > 0 || off > .12 || this.cool > 0) return;
    for (const o of G.everyone()) if (o !== this && o.alive && o.team === this.team) { const od = dist(this.pos, o.pos); if (od < d && od > .1 && Math.abs(wrap(yawTo(this.pos, o.pos) - this.yaw)) < Math.atan(.45 / od)) { this.cool = .15; this.strafe = R() < .5 ? -1 : 1; return; } }
    if (this.burst <= 0) this.burst = this.kind === 'heavy' ? 9 + (R() * 10 | 0) : this.gun.auto ? 2 + (R() * 4 | 0) : 1; const err = (this.team === 'blue' ? .022 : G.D.err * ({ sniper: .3, heavy: 1.25 }[this.kind] || 1)) * (1 + Math.max(0, .5 - this.react * -1)) * (1 + (G.brown < .5 && this.team === 'red' ? .8 : 0)) * (this.speed > .5 ? 1.5 : 1), g = () => (R() + R() + R() - 1.5) * err * 1.4;
    const y = this.yaw + g(), p = this.pitch + g(); G.fire(this, e, { x: -Math.sin(y) * Math.cos(p), y: Math.sin(p), z: -Math.cos(y) * Math.cos(p) }, this.gunK); this.burst--; this.ammo--; this.cool = this.burst > 0 ? 60 / this.gun.rpm : .25 + R() * .45 + (this.gun.auto ? 0 : .2) + (this.kind === 'sniper' ? 1.3 + R() * .8 : 0); if (this.ammo <= 0) { this.reloadT = this.gun.reload + .4; G.audio.play('mag', this.pos, .5); this.talk(this.team === 'blue' ? 'reload' : 'h_reload', 3); }
    if (this.team === 'red' && this.burst <= 0) { if (R() < .16) this.talk(this.kind === 'boss' ? 'b_taunt' : 'h_taunt', 5); if (!['sniper', 'heavy', 'shield'].includes(this.kind) && R() < G.D.cover * (this.ammo <= 0 ? 1 : .45)) this.takeCover(t); }
  }
  // Step out of the line of fire, wait, then lean back out.
  takeCover(t) {
    const G = this.G, L = G.level, e = t.eye(); let b = null, bd = 6; for (let i = 0; i < 16; i++) { const a = R() * 6.28, r = .8 + R() * 3.4, q = { x: this.pos.x + Math.cos(a) * r, y: this.pos.y, z: this.pos.z + Math.sin(a) * r }; if (r > bd || !L.free(q.x, q.z, q.y) || L.los(e, { ...q, y: q.y + 1.35 })) continue; const p = L.path(this.pos, q); if (!p || p.length > 3) continue; b = q; bd = r; }
    if (!b) { this.strafe = R() < .5 ? -1 : 1; return; } this.cov = { back: { ...this.pos }, at: { ...t.pos }, t: .5 + R() * 1.3 + (this.ammo <= 0 ? this.gun.reload : 0) }; this.goTo(b, 4.6);
  }
  flee() { const G = this.G, L = G.level, rm = ROOMS.filter(r => !r.hall && r.f === L.layer(this.pos.x, this.pos.z, this.pos.y)).sort((a, b) => dist(this.pos, mid(a)) - dist(this.pos, mid(b))).slice(1, 4); if (rm.length) this.goTo(L.randomPoint(pick(rm)), 4.8); this.talk('h_retreat', 4); }
  // Fire at where the target was last seen, through the door or thin wall if need be.
  blind(dt) {
    const G = this.G, p = this.lastSeen, e = this.eye(); this.blindT -= dt; this.cool -= dt; if (this.reloadT > 0 || this.ammo <= 1 || this.turn(yawTo(this.pos, p), dt, 5) > .1 || this.cool > 0) return; for (const o of G.actors) if (o !== this && o.alive && o.team !== 'blue') { const od = dist(this.pos, o.pos); if (od > .1 && od < 18 && Math.abs(wrap(yawTo(this.pos, o.pos) - this.yaw)) < Math.atan(.6 / od)) { this.blindT = 0; return; } }
    const y = this.yaw + (R() - .5) * .12, q = Math.atan2(p.y + 1.15 - e.y, Math.hypot(p.x - e.x, p.z - e.z)) + (R() - .5) * .08; G.fire(this, e, { x: -Math.sin(y) * Math.cos(q), y: Math.sin(q), z: -Math.cos(y) * Math.cos(q) }, this.gunK); this.ammo--; this.cool = this.gun.auto ? (R() < .3 ? .4 : 60 / this.gun.rpm) : .5;
  }
  dropShield() { const o = this.sh; if (!o) return; this.sh = null; this.armor = 0; this.h.root.remove(o); o.position.set(this.pos.x - Math.sin(this.yaw) * .5, this.pos.y + .04, this.pos.z - Math.cos(this.yaw) * .5); o.rotation.set(-Math.PI / 2, 0, this.yaw); this.G.scene.add(o); }
  // Machete men run straight at whoever they can see, or last saw.
  rush(dt) {
    const G = this.G, t = this.visible, p = t ? t.pos : this.lastSeen, d = dist(this.pos, p); this.cool -= dt; this.crouch = false;
    if (this.swing > 0) { this.swing -= dt; if (t) this.turn(yawTo(this.pos, p), dt, 9); if (this.swing <= 0 && t && dist(this.pos, t.pos) < 1.75 && t.threat()) { G.snd('slash', { ...t.pos, y: t.pos.y + 1.2 }, 1); if (t.isPlayer) G.hurtPlayer(this.gun.dmg, this, t); else t.hurt(this.gun.dmg, this, 'body'); } return; }
    if (t && d < 1.45) { this.stop(); this.turn(yawTo(this.pos, p), dt, 9); if (this.cool <= 0) { this.cool = 1; this.swing = .3; G.showAnim(this, 'slash', null, .75); G.snd('whoosh', { ...this.pos, y: this.pos.y + 1.4 }, .8); if (R() < .5) this.talk('h_charge', 3); } return; }
    this.rp = (this.rp || 0) - dt; if (this.rp <= 0 || this.arrived()) { this.rp = .35; this.dest = null; this.goTo(p, 5.2); }
  }
  // A home-made cocktail bomb, thrown at a target that is hiding.
  lob() {
    const G = this.G, L = G.level, p = this.lastSeen, d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z), e = this.eye(); if (d < 5 || d > 13 || Math.abs(p.y - this.pos.y) > 1.6 || !L.los(e, { ...p, y: p.y + 1.3 }) || G.actors.some(a => a !== this && a.alive && a.team !== 'blue' && dist(a.pos, p) < 4.5)) return false;
    this.nades--; this.talk('h_nade', 3); G.showAnim(this, 'nade', null, .8); const y = yawTo(this.pos, p), k = d / 14; // it bounces and rolls the rest of the way
    G.later(.42, () => { if (this.alive) G.throwNade('cocktail', { x: e.x, y: e.y + .2, z: e.z }, { x: -Math.sin(y) * k, y: 0, z: -Math.cos(y) * k }); }); return true;
  }
  move(dt) {
    const G = this.G, L = G.level; let sp = 0, goal = null; const from = { ...this.pos };
    if (this.path && this.path.length && this.stun <= 0) {
      const n = goal = this.path[0], d = dist(this.pos, n), door = L.doorBetween(this.pos, n);
      if (door && dist(this.pos, door) < 1.05) { this.doorT += dt; this.turn(yawTo(this.pos, door), dt); const need = door.wire && this.team === 'blue' ? 2.2 : door.locked && this.team === 'blue' ? .9 : .35; if (this.doorT > need && this.da == null) { this.da = .32; G.showAnim(this, door.locked && this.team === 'blue' ? 'kick' : 'door', { x: door.x, y: door.y + 1.02, z: door.z }, .75); } if (this.da != null && (this.da -= dt) <= 0) { this.da = null; if (door.wire && this.team === 'blue') { door.wire = null; this.talk('wirecut', 2); } if (this.team === 'red' && door.wire && door.wire.team === 'red') { const w = door.wire; door.wire = null; G.openDoor(door, this); door.wire = null; void w; } else if (door.locked && this.team === 'blue') G.kickDoor(door, this); else G.openDoor(door, this); this.doorT = 0; } }
      else {
        if (door) this.doorT = 0; this.da = null; if (d < .28) this.path.shift(); else { sp = this.mspeed * (this.visible && !this.gun?.melee ? .45 : 1); const k = Math.min(d, sp * dt), [ux, uz] = this.squeeze > 0 ? [(n.x - this.pos.x) / d, (n.z - this.pos.z) / d] : steer(this, (n.x - this.pos.x) / d, (n.z - this.pos.z) / d, G.everyone()); this.pos.x += ux * k; this.pos.z += uz * k; if (!this.visible || this.gun?.melee) this.turn(this.look != null && d < 1 && this.path.length === 1 ? this.look : yawTo(this.pos, n), dt, 7); }
      }
    } else if (this.strafe && this.visible && this.stun <= 0) { const s = this.strafe * 1.1 * dt; this.pos.x += Math.cos(this.yaw) * s; this.pos.z -= Math.sin(this.yaw) * s; if (R() < dt * 1.5) this.strafe = 0; }
    const bump = apart(this, G.everyone(), this.surrendered || this.team === 'civ' && this.state === 'cower' ? .12 : .6); this.squeeze = Math.max(0, (this.squeeze || 0) - dt);
    L.collide(this.pos, .24); this.pos.y = L.floorAt(this.pos.x, this.pos.z, this.pos.y); const mv = dist(from, this.pos); this.speed += (mv / Math.max(dt, .001) - this.speed) * Math.min(1, dt * 10);
    if (sp > .1 && (goal ? dist(from, goal) - dist(this.pos, goal) : mv) < sp * dt * .45) // sidestepping on the spot is not progress
      { this.stuck += dt; if (this.stuck > .4) this.squeeze = 1.2; if (this.stuck > .8) { this.stuck = 0; if (this.path && this.path.length) { const a = R() * 6.28; this.pos.x += Math.cos(a) * .12; this.pos.z += Math.sin(a) * .12; this.path = L.path(this.pos, this.dest); } } } else this.stuck = Math.max(0, this.stuck - dt);
    this.steps(mv);
  }
  steps(mv) {
    const G = this.G, L = G.level; this.stepD += mv; if (this.stepD > .85) { this.stepD = 0; if (this.speed > .8) G.audio.play(L.inside(this.pos.x, this.pos.z, this.pos.y) || this.pos.y > 1 ? 'step' + (R() * 3 | 0) : 'mud', { ...this.pos, y: this.pos.y + .1 }, this.speed > 3.2 ? .6 : .28, 1, G.occ(this.pos)); if (G.host && this.team === 'red' && this.speed > 3.2) G.noise(this.pos, 7, 'blue'); }
  }
  idleLook(dt) { this.wait -= dt; if (this.wait < 0) { this.wait = 2 + R() * 4; this.gaze = this.yaw + (R() - .5) * 2.4; } if (this.gaze != null) this.turn(this.gaze, dt, 1.6); this.pitch *= 1 - dt * 3; }
  red(dt) {
    const G = this.G, L = G.level, D = G.D;
    if (this.surrendered) { if (this.fake && !this.cuffed) { this.fakeT -= dt; if (this.fakeT < 0 && !G.covered(this)) { this.surrendered = false; this.fake = false; this.state = 'combat'; this.quiet = 0; this.talk('h_fake', 3); } } return; }
    if (this.gun.melee && (this.visible || this.state === 'combat' && this.lastSeen && G.time - this.seeT < 7 && !this.plan)) { if (this.visible) this.state = G.mode === 'siege' && this.state === 'assault' ? 'assault' : 'combat'; this.rush(dt); return; }
    if (this.kind === 'sniper' && !this.visible) { if (this.reloadT > 0) { this.reloadT -= dt; if (this.reloadT <= 0) this.ammo = this.gun.mag; } if (this.state === 'combat' && G.time - this.seeT < 10) this.turn(yawTo(this.pos, this.lastSeen), dt, 3); else { this.state = 'guard'; this.turn((this.post || 0) + Math.sin(G.time * .3 + this.id) * .7, dt, 1); } return; }
    if (this.kind === 'bomber' && this.lastSeen && this.nades > 0 && this.state === 'combat' && G.time > (this.lobT || 0)) { this.lobT = G.time + 3.4; if (this.lob()) { this.stop(); return; } if (dist(this.pos, this.lastSeen) > 11.5) { this.goTo(this.lastSeen, 3.4); this.near = 1.5; } if (this.visible && dist(this.pos, this.visible.pos) < 5) { this.plan = 'retreat'; this.planT = 4; this.flee(); } }
    if (this.near > 0) { this.near -= dt; if (dist(this.pos, this.lastSeen) > 11) return; this.near = 0; this.stop(); }
    if (this.cov) { // breaking contact, then peeking back
      const c = this.cov; this.crouch = false; if (this.reloadT > 0) { this.reloadT -= dt; if (this.reloadT <= 0) this.ammo = this.gun.mag; }
      if (c.out) { if (this.visible || this.arrived()) this.cov = null; else return; } else { if (this.arrived()) { this.turn(yawTo(this.pos, c.at), dt, 6); this.crouch = true; c.t -= dt; } if (c.t <= 0 || this.visible && this.arrived() && this.reloadT <= 0) { this.crouch = false; c.out = true; if (this.visible) this.cov = null; else this.goTo(c.back, 2.4); } if (this.cov) return; }
    }
    if (this.visible) { if (this.state !== 'combat' && this.state !== 'assault') this.state = 'combat'; if (this.state === 'combat' && this.plan !== 'retreat') this.stop(); this.crouch = this.plan === 'camp'; this.shoot(dt); return; }
    this.crouch = false; if (this.reloadT > 0) { this.reloadT -= dt; if (this.reloadT <= 0) this.ammo = this.gun.mag; }
    if (this.state === 'combat') {
      const lost = G.time - this.seeT; this.pitch = 0;
      if (this.lastSeen && !this.path) { this.turn(yawTo(this.pos, this.lastSeen), dt); if (this.blindT == null && lost > .4 && !this.gun.melee) this.blindT = lost < 4 && dist(this.pos, this.lastSeen) < 16 && R() < (this.kind === 'heavy' ? .9 : D.blind) ? .7 + R() * 1.1 : 0; if (this.blindT > 0) { this.blind(dt); return; } }
      if (this.nades > 0 && this.lastSeen && lost > 1 && lost < 8 && G.time > (this.lobT || 0)) { this.lobT = G.time + .8; if (this.lob()) { this.stop(); return; } }
      if (lost > 2 && !this.plan) { const r = R(), push = .22 + D.flank * .35; this.plan = r < .55 - D.flank * .15 ? 'camp' : r < .55 - D.flank * .15 + push ? 'push' : 'retreat'; this.planT = 7 + R() * 8; if (R() < .4) this.talk('h_lost', 6); if (this.plan === 'push' && this.lastSeen) { if (R() < D.flank) this.support(this.lastSeen); else this.goTo(this.lastSeen, 2.7 + D.flank); } if (this.plan === 'retreat') this.flee(); }
      if (this.plan) { this.crouch = this.plan === 'camp'; this.planT -= dt; if (this.arrived() && this.plan !== 'camp') this.idleLook(dt); if (this.planT < 0) { this.plan = null; this.seeT = G.time; if (R() < .4) this.state = G.mode === 'siege' ? 'assault' : 'alert'; } }
    } else if (this.state === 'investigate') { this.wait -= dt; if (this.wait > 0) this.turn(yawTo(this.pos, this.lookAt), dt, 4); else if (this.angle > 0) { this.angle -= dt; this.crouch = true; this.turn(yawTo(this.pos, this.lookAt) + Math.sin(G.time * .7 + this.id) * .12, dt, 3); if (this.angle <= 0) this.crouch = false; } else if (!this.path) { this.goTo(this.heard, 1.5); if (!this.path) this.state = 'alert'; } else if (this.arrived()) { this.state = 'alert'; this.stop(); this.wait = 3; } }
    else if (this.state === 'assault') { if (dist(this.pos, G.radio) < 1.7) { this.stop(); this.turn(yawTo(this.pos, G.radio), dt); G.sabotage(dt, this); } else if (this.arrived()) { this.path = null; this.goTo(G.radio, 2.4 + D.flank * .8); if (R() < .3) this.talk('h_rush', 6); } }
    else { this.idleLook(dt); if (this.post) this.turn(this.post + Math.sin(G.time * .5 + this.id) * .3, dt, 2); if (this.patrol && this.arrived()) { this.pt = (this.pt || 5) - dt; if (this.pt < 0) { this.pt = 6 + R() * 10; this.goTo(L.randomPoint(pick(this.beat ||= ROOMS.filter(r => !r.open).sort((a, b) => dist(this.home, mid(a)) - dist(this.home, mid(b))).slice(0, 9))), 1.15); } } }
  }
  blue(dt) {
    const G = this.G, L = G.level, o = this.order || { k: 'hold' }; if (this.visible) { if (this.visible.surrendered) this.visible = null; else { this.shoutT = (this.shoutT || 0) - dt; if (this.shoutT < 0 && !this.visible.visible) { this.shoutT = 3; G.shout(this, true); } this.shoot(dt); if (o.k !== 'clear' && o.k !== 'follow') this.path = null; return; } }
    this.pitch *= 1 - dt * 4; if (this.heedT > 0) { this.heedT -= dt; if (this.arrived()) { this.turn(yawTo(this.pos, this.heedAt), dt, 6); return; } } const job = !(o.k === 'stack' || o.k === 'breach') && G.jobFor(this);
    if (job) { if (dist(this.pos, job.pos) > 1.15) this.goTo(job.pos, 2.8); else { this.stop(); this.turn(yawTo(this.pos, job.pos), dt); if (!this.jobT) G.showAnim(this, job.team === 'civ' ? 'free' : 'cuff', { x: job.pos.x, y: job.pos.y + .95, z: job.pos.z }, 1.7); this.jobT = (this.jobT || 0) + dt; if (this.jobT > 1.6) { this.jobT = 0; if (job.team === 'civ') G.freeHostage(job, this); else G.cuff(job, this); } } return; }
    if (o.k === 'follow') { const w = o.who && o.who.alive ? o.who : G.players.find(q => q.alive) || G.player, p = G.trailPoint(1.5 * (this.slot + 1), w); if (dist(this.pos, p) > 1.1) this.goTo(p, dist(this.pos, p) > 4 ? 5.6 : dist(this.pos, p) > 2 ? 3.6 : 2.6); else { this.stop(); this.turn(w.yaw + [0, .9, -.9, 2.6][this.slot % 4], dt, 3); } this.crouch = w.crouch; }
    else if (o.p) { this.crouch = false; if (dist(this.pos, o.p) > .45 && !(o.done)) { this.look = o.yaw ?? null; this.goTo(o.p, o.sp || 2.9); if (this.arrived()) o.done = true; } else { o.done = true; this.stop(); if (o.yaw != null) this.turn(o.yaw + Math.sin(G.time * .5 + this.id) * .35, dt, 4); else this.idleLook(dt); } }
    else if (o.face != null) this.turn(o.face + Math.sin(G.time * .6 + this.id) * .45, dt, 3);
    else this.idleLook(dt); void L;
  }
  civ(dt) { if (this.state === 'cower') { this.talkT -= dt; if (this.talkT < 0) { this.talkT = 9 + R() * 14; this.talk(this.vo === 'f2' ? 'w_cower' : 'c_cower', 4, false); } }
    if (this.state === 'escort') { const G = this.G, w = G.players.filter(q => q.alive).sort((a, b) => dist(a.pos, this.pos) - dist(b.pos, this.pos))[0]; if (!w) return; const d = dist(this.pos, w.pos), p = G.trailPoint(1.7, w); if (d > 2.1) this.goTo(p, d > 7 ? 5.4 : d > 3.5 ? 4 : 2.6); else { this.stop(); this.turn(yawTo(this.pos, w.pos), dt, 4); } this.duckT = (this.duckT || 0) - dt; if (this.duckT < 0) { this.duckT = .25; this.duck = G.actors.some(a => a.team === 'red' && a.alive && !a.surrendered && a.visible && dist(a.pos, this.pos) < 24); } this.crouch = w.crouch || this.duck; this.talkT -= dt; if (this.talkT < 0) { this.talkT = 14 + R() * 16; this.talk('w_follow', 4, false); } return; } if (this.state === 'evac') { if (this.arrived() && dist(this.pos, this.G.exit) > 2) this.goTo(this.G.exit, 3.9); if (dist(this.pos, this.G.exit) < 2.5 && !this.safe) { this.safe = true; this.G.onSafe(this); } } }
  view(dt) {
    const g = this.h.root, G = this.G, k = Math.min(1, dt * 9); if (dt > 0) { const o = this.lp || this.pos; if (Math.hypot(this.pos.x - o.x, this.pos.z - o.z) < 1) { this.vx += ((this.pos.x - o.x) / dt - this.vx) * k; this.vz += ((this.pos.z - o.z) / dt - this.vz) * k; } this.lp = { ...this.pos }; }
    g.position.set(this.pos.x, this.pos.y, this.pos.z); g.rotation.y = this.yaw; if (G.unseen(this)) { this.lag = (this.lag || 0) + dt; if (this.lag < .12) return; dt = this.lag; } this.lag = 0;
    const m = this.cuffed ? 'cuffed' : this.surrendered ? 'hands' : this.team === 'civ' ? (this.state === 'cower' ? 'cower' : 'walk') : this.visible || this.state !== 'guard' || this.team === 'blue' ? 'gun' : 'low';
    this.h.pose({ speed: this.alive ? this.speed : 0, dir: wrap(Math.atan2(-this.vx, -this.vz) - this.yaw), vx: this.vx, vz: this.vz, crouch: this.crouch, pitch: this.stun > 0 ? -.5 : this.pitch, mode: m, aim: !!this.visible || this.justFired > 0 || this.team === 'red' && this.state === 'combat' && this.speed < 1.8, stun: this.stun > 0, rel: this.reloadT > 0 && this.gun ? 1 - this.reloadT / (this.gun.reload + .4) : 0, dead: !this.alive, level: G.level, shield: !!this.sh, block: this.block || 0, easy: m === 'low' && !this.crouch && !this.sh && !['sniper', 'heavy', 'rusher'].includes(this.kind), mood: !this.alive ? 'dead' : this.surrendered || this.team === 'civ' && this.state !== 'escort' || this.plan === 'retreat' ? 'fear' : this.visible || this.state === 'combat' ? 'angry' : 'calm' }, dt);
    if (this.sh) { const c = this.h.cr, st = this.stun > 0 ? 1 : 0; this.sh.position.set(-.05 - st * .3, 1.02 - c * .34 - st * .25, -.5 + st * .15); this.sh.rotation.set(-.06 - st * .5, -.06, st * .4); if (this.armor <= 0) this.dropShield(); }
    if (this.beam) { const on = this.beam.visible = this.alive && !this.surrendered && !!this.visible && this.stun <= 0; if (on) { const e = this.eye(), f = { x: -Math.sin(this.yaw) * Math.cos(this.pitch), y: Math.sin(this.pitch), z: -Math.cos(this.yaw) * Math.cos(this.pitch) }, q = G.level.ray(e, f, 70); this.beam.rotation.x = this.pitch; this.beam.scale.z = q ? q.t : 70; } }
    this.lt = (this.lt ?? 0) - dt; if (this.lt <= 0) { this.lt = .1 + R() * .04; this.h.lit(G.level, G.brown); const c = G.cam.position; this.h.detail(Math.hypot(c.x - this.pos.x, c.y - this.pos.y - 1, c.z - this.pos.z), G.quality); this.block = Math.max(blocked(this, G.everyone(), 1.2, this.visible), this.visible || this.gun?.melee ? 0 : ((q => q ? Math.max(0, Math.min(1, (.95 - q.t) / .3)) : 0)(G.level.ray({ x: this.pos.x, y: this.pos.y + 1.3, z: this.pos.z }, { x: -Math.sin(this.yaw), y: 0, z: -Math.cos(this.yaw) }, 1, false)))); }
  }
  update(dt) {
    if (!this.alive) { if (this.h.fall < 1 && !this.gone) this.view(dt); return; } this.justFired = Math.max(0, (this.justFired || 0) - dt); this.stun = Math.max(0, this.stun - dt); this.tick -= dt; if (this.tick < 0) { this.tick = .1; if (!this.surrendered && this.team !== 'civ') this.perceive(); }
    if (this.visible && !this.visible.threat()) this.visible = null; if (this.stun <= 0) this[this.team](dt); if (this.alive) { this.move(dt); this.view(dt); }
  }
}
const mid = r => ({ x: (r.x0 + r.x1) / 2, y: r.f * 3.6, z: (r.z0 + r.z1) / 2 });
export { dist, wrap };
