// Officers, hostiles and workers. Same body, different brains.
import { GUNS } from './guns.js';
import { Rig, SKINS } from './rig.js';
const R = Math.random, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const yawTo = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z));
let ID = 1;
const A_SKIN = new Set(Object.values(SKINS).flat());
export class Actor {
  constructor(G, team, x, z, o = {}) {
    Object.assign(this, { G, team, id: ID++, pos: { x, z }, yaw: o.yaw ?? R() * 6, pitch: 0, hp: 100, alive: true, speed: 0, crouch: false, stun: 0, target: null, aware: new Map(), lastSeen: null, seeT: 0, tick: R() * .1, path: null, dest: null, state: 'guard', order: null, name: o.name || '', surrendered: false, cuffed: false, fake: false, burst: 0, cool: 0, react: 0, doorT: 0, wait: R() * 4, home: { x, z }, stuck: 0, stepD: 0, strafe: 0, element: o.element, slot: o.slot ?? 0, look: null });
    const sk = SKINS[team];
    this.gunK = o.gun || (team === 'red' ? ['mp', 'kr7', 'dhol', 's9'][(R() * 4) | 0] : 'kr7'); this.gun = team === 'civ' ? null : GUNS[this.gunK]; this.ammo = this.gun ? this.gun.mag : 0; this.reloadT = 0; this.vest = false; this.vx = this.vz = 0;
    this.h = new Rig(o.skin && A_SKIN.has(o.skin) ? o.skin : team === 'red' ? sk[(R() * sk.length) | 0] : sk[(o.slot ?? 0) % sk.length], this.gun ? this.gunK : null); G.scene.add(this.h.root); this.view(0);
  }
  get eyeY() { return this.surrendered || this.team === 'civ' && this.state === 'cower' ? 1.15 : this.crouch ? 1.27 : 1.58; }
  eye() { return { x: this.pos.x, y: this.eyeY, z: this.pos.z }; }
  threat() { return this.alive && !this.surrendered && this.team !== 'civ'; }
  goTo(p, sp = 1.8) { if (this.dest && dist(this.dest, p) < .5 && this.path) { this.mspeed = sp; return; } this.dest = { x: p.x, z: p.z }; this.mspeed = sp; this.path = this.G.level.path(this.pos.x, this.pos.z, p.x, p.z); this.stuck = 0; }
  stop() { this.dest = null; this.path = null; }
  arrived() { return !this.path || !this.path.length; }
  perceive() {
    const G = this.G, L = G.level; let best = null, bd = 1e9; if (this.stun > 0) { this.visible = null; return; }
    for (const o of G.everyone()) {
      if (o.team === this.team || !o.threat()) continue; const d = dist(this.pos, o.pos); if (d > 45) continue;
      const off = Math.abs(wrap(yawTo(this.pos, o.pos) - this.yaw)); let a = this.aware.get(o.id) || 0, seen = false;
      if (off < 1.05 || d < 1.3) { const e = this.eye(); seen = L.los(e, o.eye()) || L.los(e, { x: o.pos.x, y: .9, z: o.pos.z }); }
      if (seen) { const li = L.lightAt(o.pos.x, o.pos.z) * G.brown + (o.torch ? .5 : 0) + G.flashNow * .6 + (this.team === 'blue' ? .45 : 0) + (o.justFired > 0 ? 1 : 0); a += .1 * (.35 + li * 4) * (1.25 - d / 45) * (off < .5 ? 1.4 : .8) * (o.speed > 1.2 ? 1.35 : 1) * (o.crouch ? .7 : 1) * (this.state === 'guard' ? 1 : 1.8) * G.skill * 1.6 + (d < 2 ? .3 : 0); if (a >= 1) { a = 1.4; this.lastSeen = { x: o.pos.x, z: o.pos.z }; this.seeT = G.time; if (d < bd) { bd = d; best = o; } } } else a = Math.max(0, a - .025);
      this.aware.set(o.id, a);
    }
    if (best && !this.visible) { this.react = (this.team === 'blue' ? .28 : .42 / G.skill) + R() * .25 + (this.state === 'guard' ? .25 : 0); if (this.team === 'red') this.alarm(best); else if (R() < .5) G.say(this, ['Contact!', 'Armed suspect!', 'Eyes on one.'][(R() * 3) | 0]); }
    this.visible = best; if (best) this.target = best;
  }
  alarm(t) { const G = this.G; if (this.state !== 'combat') { G.say(this, ['Police!', "They're inside!", 'Over there!'][(R() * 3) | 0], true); G.noise(this.pos, 11, 'blue'); } this.state = 'combat'; this.plan = null; this.lastSeen = { x: t.pos.x, z: t.pos.z }; }
  heed(p, t = 2.5) { this.heedAt = { x: p.x, z: p.z }; this.heedT = t; }
  hear(p) { if (!this.alive || this.surrendered || this.team !== 'red' || this.state === 'combat' || this.state === 'assault' || this.stun > 0) return; this.state = 'investigate'; this.heard = { x: p.x + (R() - .5) * 2, z: p.z + (R() - .5) * 2 }; this.wait = .5 + R(); this.lookAt = p; this.stop(); }
  tryYield(b) { // hostiles may give up when shouted at, stunned or outnumbered
    if (this.team !== 'red' || !this.threat()) return false; const G = this.G; const c = .14 + (this.stun > 0 ? .4 : 0) + (this.visible ? -.1 : .22) + G.routed() * .4 + (this.hp < 60 ? .15 : 0) + (b || 0);
    if (R() > c) return false; this.surrendered = true; this.fake = R() < .1; this.fakeT = 9 + R() * 8; this.stop(); this.target = this.visible = null; G.say(this, ["Don't shoot!", 'I give up!', 'Okay! Okay!'][(R() * 3) | 0], true); return true;
  }
  hurt(dmg, by, part) {
    if (!this.alive) return; const G = this.G; this.hp -= dmg * (part === 'body' && (this.team === 'blue' || this.vest) ? .6 : 1); G.audio.play('grunt', { ...this.pos, y: 1.4 }, .5, .9 + R() * .3, G.occ(this.pos));
    if (this.hp <= 0) { this.alive = false; this.stop(); const s = Math.cos(yawTo(this.pos, by ? by.pos : this.pos) - this.yaw); void s; if (by) { const d = dist(by.pos, this.pos) || 1, f = part === 'legs' && dmg > 60 ? 3.2 : Math.min(2.6, .9 + dmg / 60); this.h.push((this.pos.x - by.pos.x) / d, (this.pos.z - by.pos.z) / d, f, .25); } G.onDeath(this, by); }
    else if (this.team === 'blue') { if (by && by.team === 'red' && !this.visible) this.heed(by.pos, 4); } else if (this.team === 'red' && !this.surrendered) { if (by && !this.visible) { this.lastSeen = { ...by.pos }; this.state = 'combat'; this.yaw = yawTo(this.pos, by.pos) + (R() - .5); } if (this.hp < 45) this.tryYield(.15); }
  }
  turn(y, dt, rate = 6) { const d = wrap(y - this.yaw); this.yaw += Math.sign(d) * Math.min(Math.abs(d), rate * dt); return Math.abs(d); }
  shoot(dt) {
    const G = this.G, t = this.visible; if (this.reloadT > 0) { this.reloadT -= dt; if (this.reloadT <= 0) this.ammo = this.gun.mag; return; }
    if (!t || !t.threat()) { this.visible = null; return; } const off = this.turn(yawTo(this.pos, t.pos), dt, 7), e = this.eye(), d = dist(this.pos, t.pos), ty = t.eyeY - .32; this.pitch = Math.atan2(ty - e.y, d); this.react -= dt; this.cool -= dt; if (this.react > 0 || off > .12 || this.cool > 0) return;
    for (const o of G.everyone()) if (o !== this && o.alive && o.team === this.team) { const od = dist(this.pos, o.pos); if (od < d && od > .1 && Math.abs(wrap(yawTo(this.pos, o.pos) - this.yaw)) < Math.atan(.45 / od)) { this.cool = .15; this.strafe = R() < .5 ? -1 : 1; return; } }
    if (this.burst <= 0) this.burst = this.gun.auto ? 2 + (R() * 4 | 0) : 1; const err = (this.team === 'blue' ? .022 : .036 / G.skill) * (1 + Math.max(0, .5 - this.react * -1)) * (1 + (G.brown < .5 && this.team === 'red' ? .8 : 0)) * (this.speed > .5 ? 1.5 : 1), g = () => (R() + R() + R() - 1.5) * err * 1.4;
    const y = this.yaw + g(), p = this.pitch + g(); G.fire(this, e, { x: -Math.sin(y) * Math.cos(p), y: Math.sin(p), z: -Math.cos(y) * Math.cos(p) }, this.gunK); this.burst--; this.ammo--; this.cool = this.burst > 0 ? 60 / this.gun.rpm : .25 + R() * .45 + (this.gun.auto ? 0 : .2); if (this.ammo <= 0) { this.reloadT = this.gun.reload + .4; G.audio.play('mag', this.pos, .5); if (this.team === 'blue') G.say(this, 'Reloading!'); }
  }
  move(dt) {
    const G = this.G, L = G.level; let sp = 0; const from = { ...this.pos };
    if (this.path && this.path.length && this.stun <= 0) {
      const n = this.path[0], d = dist(this.pos, n), door = L.doorBetween(this.pos, n);
      if (door && dist(this.pos, door) < 1.05) { this.doorT += dt; this.turn(yawTo(this.pos, door), dt); const need = door.wire && this.team === 'blue' ? 2.2 : door.locked && this.team === 'blue' ? .9 : .35; if (this.doorT > need) { if (door.wire && this.team === 'blue') { door.wire = null; G.say(this, 'Wire cut.'); } if (this.team === 'red' && door.wire && door.wire.team === 'red') { const w = door.wire; door.wire = null; G.openDoor(door, this); door.wire = null; void w; } else if (door.locked && this.team === 'blue') G.kickDoor(door, this); else G.openDoor(door, this); this.doorT = 0; } }
      else {
        if (door) this.doorT = 0; if (d < .28) this.path.shift(); else { sp = this.mspeed * (this.visible ? .45 : 1); const k = Math.min(d, sp * dt) / d; this.pos.x += (n.x - this.pos.x) * k; this.pos.z += (n.z - this.pos.z) * k; if (!this.visible) this.turn(this.look != null && d < 1 && this.path.length === 1 ? this.look : yawTo(this.pos, n), dt, 7); }
      }
    } else if (this.strafe && this.visible && this.stun <= 0) { const s = this.strafe * 1.1 * dt; this.pos.x += Math.cos(this.yaw) * s; this.pos.z -= Math.sin(this.yaw) * s; if (R() < dt * 1.5) this.strafe = 0; }
    for (const o of G.everyone()) if (o !== this && o.alive) { const dx = this.pos.x - o.pos.x, dz = this.pos.z - o.pos.z, q = Math.hypot(dx, dz); if (q < .5 && q > .001) { const k = (.5 - q) * .3 / q; this.pos.x += dx * k; this.pos.z += dz * k; } }
    L.collide(this.pos, .24); const mv = dist(from, this.pos); this.speed += (mv / Math.max(dt, .001) - this.speed) * Math.min(1, dt * 10);
    if (sp > .1 && mv < sp * dt * .25) { this.stuck += dt; if (this.stuck > .8) { this.stuck = 0; if (this.path && this.path.length) { const a = R() * 6.28; this.pos.x += Math.cos(a) * .12; this.pos.z += Math.sin(a) * .12; this.path = L.path(this.pos.x, this.pos.z, this.dest.x, this.dest.z); } } } else this.stuck = Math.max(0, this.stuck - dt);
    this.steps(mv);
  }
  steps(mv) {
    const G = this.G, L = G.level; this.stepD += mv; if (this.stepD > .85) { this.stepD = 0; if (this.speed > .8) G.audio.play(L.inside(this.pos.x, this.pos.z) ? 'step' + (R() * 3 | 0) : 'mud', { ...this.pos, y: .1 }, this.speed > 2.4 ? .6 : .28, 1, G.occ(this.pos)); if (G.host && this.team === 'red' && this.speed > 2.4) G.noise(this.pos, 7, 'blue'); }
  }
  idleLook(dt) { this.wait -= dt; if (this.wait < 0) { this.wait = 2 + R() * 4; this.gaze = this.yaw + (R() - .5) * 2.4; } if (this.gaze != null) this.turn(this.gaze, dt, 1.6); this.pitch *= 1 - dt * 3; }
  red(dt) {
    const G = this.G, L = G.level;
    if (this.surrendered) { if (this.fake && !this.cuffed) { this.fakeT -= dt; if (this.fakeT < 0 && !G.covered(this)) { this.surrendered = false; this.fake = false; this.state = 'combat'; } } return; }
    if (this.visible) { if (this.state !== 'combat' && this.state !== 'assault') this.state = 'combat'; if (this.state === 'combat' && this.plan !== 'retreat') this.stop(); this.crouch = this.plan === 'camp'; this.shoot(dt); return; }
    this.crouch = false;
    if (this.state === 'combat') {
      const lost = G.time - this.seeT; if (this.lastSeen && !this.path) this.turn(yawTo(this.pos, this.lastSeen), dt); this.pitch = 0;
      if (lost > 2 && !this.plan) { const r = R(); this.plan = r < .5 ? 'camp' : r < .78 ? 'push' : 'retreat'; this.planT = 7 + R() * 8; if (this.plan === 'push' && this.lastSeen) this.goTo(this.lastSeen, 2.1); if (this.plan === 'retreat') { const rm = G.rooms.filter(r => r.id !== 'corr').sort((a, b) => dist(this.pos, mid(a)) - dist(this.pos, mid(b)))[1]; this.goTo(L.randomPoint(rm), 3.2); } }
      if (this.plan) { this.crouch = this.plan === 'camp'; this.planT -= dt; if (this.arrived() && this.plan !== 'camp') this.idleLook(dt); if (this.planT < 0) { this.plan = null; this.seeT = G.time; if (R() < .4) this.state = G.mode === 'siege' ? 'assault' : 'alert'; } }
    } else if (this.state === 'investigate') { this.wait -= dt; if (this.wait > 0) this.turn(yawTo(this.pos, this.lookAt), dt, 4); else if (!this.path) { this.goTo(this.heard, 1.3); if (!this.path) this.state = 'alert'; } else if (this.arrived()) { this.state = 'alert'; this.stop(); this.wait = 3; } }
    else if (this.state === 'assault') { if (dist(this.pos, G.radio) < 1.7) { this.stop(); this.turn(yawTo(this.pos, G.radio), dt); G.sabotage(dt, this); } else if (this.arrived()) { this.path = null; this.goTo(G.radio, 2.3); } }
    else { this.idleLook(dt); if (this.patrol && this.arrived()) { this.pt = (this.pt || 5) - dt; if (this.pt < 0) { this.pt = 6 + R() * 10; this.goTo(L.randomPoint(G.rooms[(R() * G.rooms.length) | 0]), 1.15); } } }
  }
  blue(dt) {
    const G = this.G, L = G.level, o = this.order || { k: 'hold' }; if (this.visible) { if (this.visible.surrendered) this.visible = null; else { this.shoutT = (this.shoutT || 0) - dt; if (this.shoutT < 0 && !this.visible.visible) { this.shoutT = 3; G.shout(this, true); } this.shoot(dt); if (o.k !== 'clear' && o.k !== 'follow') this.path = null; return; } }
    this.pitch *= 1 - dt * 4; if (this.heedT > 0) { this.heedT -= dt; if (this.arrived()) { this.turn(yawTo(this.pos, this.heedAt), dt, 6); return; } } const job = !(o.k === 'stack' || o.k === 'breach') && G.jobFor(this);
    if (job) { if (dist(this.pos, job.pos) > 1.15) this.goTo(job.pos, 2.2); else { this.stop(); this.turn(yawTo(this.pos, job.pos), dt); this.jobT = (this.jobT || 0) + dt; if (this.jobT > 1.6) { this.jobT = 0; if (job.team === 'civ') G.freeHostage(job, this); else G.cuff(job, this); } } return; }
    if (o.k === 'follow') { const w = o.who && o.who.alive ? o.who : G.players.find(q => q.alive) || G.player, p = G.trailPoint(1.5 * (this.slot + 1), w); if (dist(this.pos, p) > 1.1) this.goTo(p, dist(this.pos, p) > 4 ? 3.6 : 2.2); else { this.stop(); this.turn(w.yaw + [0, .9, -.9, 2.6][this.slot % 4], dt, 3); } this.crouch = w.crouch; }
    else if (o.p) { this.crouch = false; if (dist(this.pos, o.p) > .45 && !(o.done)) { this.look = o.yaw ?? null; this.goTo(o.p, o.sp || 2.2); if (this.arrived()) o.done = true; } else { o.done = true; this.stop(); if (o.yaw != null) this.turn(o.yaw + Math.sin(G.time * .5 + this.id) * .35, dt, 4); else this.idleLook(dt); } }
    else if (o.face != null) this.turn(o.face + Math.sin(G.time * .6 + this.id) * .45, dt, 3);
    else this.idleLook(dt); void L;
  }
  civ(dt) { if (this.state === 'evac') { if (this.arrived() && dist(this.pos, this.G.exit) > 2) this.goTo(this.G.exit, 2.7); if (dist(this.pos, this.G.exit) < 2.5 && !this.safe) { this.safe = true; this.G.onSafe(this); } } }
  view(dt) {
    const g = this.h.root, G = this.G, k = Math.min(1, dt * 9); if (dt > 0) { const o = this.lp || this.pos; if (Math.hypot(this.pos.x - o.x, this.pos.z - o.z) < 1) { this.vx += ((this.pos.x - o.x) / dt - this.vx) * k; this.vz += ((this.pos.z - o.z) / dt - this.vz) * k; } this.lp = { ...this.pos }; }
    g.position.set(this.pos.x, 0, this.pos.z); g.rotation.y = this.yaw; if (G.unseen(this)) { this.lag = (this.lag || 0) + dt; if (this.lag < .12) return; dt = this.lag; } this.lag = 0;
    const m = this.cuffed ? 'cuffed' : this.surrendered ? 'hands' : this.team === 'civ' ? (this.state === 'cower' ? 'cower' : 'walk') : this.visible || this.state !== 'guard' || this.team === 'blue' ? 'gun' : 'low';
    this.h.pose({ speed: this.alive ? this.speed : 0, dir: wrap(Math.atan2(-this.vx, -this.vz) - this.yaw), vx: this.vx, vz: this.vz, crouch: this.crouch, pitch: this.stun > 0 ? -.5 : this.pitch, mode: m, aim: !!this.visible || this.justFired > 0 || this.team === 'red' && this.state === 'combat' && this.speed < 1.8, stun: this.stun > 0, rel: this.reloadT > 0 && this.gun ? 1 - this.reloadT / (this.gun.reload + .4) : 0, dead: !this.alive, level: G.level }, dt);
    this.lt = (this.lt ?? 0) - dt; if (this.lt <= 0) { this.lt = .1 + R() * .04; this.h.lit(G.level, G.brown); }
  }
  update(dt) {
    if (!this.alive) { if (this.h.fall < 1 && !this.gone) this.view(dt); return; } this.justFired = Math.max(0, (this.justFired || 0) - dt); this.stun = Math.max(0, this.stun - dt); this.tick -= dt; if (this.tick < 0) { this.tick = .1; if (!this.surrendered && this.team !== 'civ') this.perceive(); }
    if (this.visible && !this.visible.threat()) this.visible = null; if (this.stun <= 0) this[this.team](dt); if (this.alive) { this.move(dt); this.view(dt); }
  }
}
const mid = r => ({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 });
export { dist, wrap };
