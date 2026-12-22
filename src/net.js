// LAN co-op. The host's browser runs the whole simulation; everyone else moves their own officer locally,
// sends actions to the host and draws the snapshots it sends back. The server only relays messages.
import { Actor, wrap } from './ai.js';
import { Rig } from './rig.js';
import { GUNS } from './guns.js';
import { blocked } from './crowd.js';

export const clean = s => String(s ?? '').replace(/[<>&"'`\\]/g, '').trim().slice(0, 16) || 'Officer';
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000, STATES = ['guard', 'combat', 'investigate', 'alert', 'assault', 'cower', 'evac', 'escort'], ORDERS = ['', 'follow', 'hold', 'move', 'stack', 'clear', 'breach'];

// An AI character on a client: shown and interpolated, never simulated.
export class Puppet extends Actor {
  constructor(G, r) { super(G, { b: 'blue', r: 'red', c: 'civ' }[r[1]], r[4], r[5], { y: r[17], kind: r[18], skin: r[2], gun: r[3] || undefined, yaw: r[6], name: clean(r[11]), slot: r[13], element: r[14] }); this.id = r[0]; this.t = null; this.read(r); this.pos = { x: r[4], y: r[17], z: r[5] }; this.yaw = r[6]; }
  read(r) {
    const f = r[8], was = this.alive; this.t = { x: r[4], y: r[17], z: r[5], yaw: r[6], pitch: r[7] }; this.alive = !!(f & 1); this.crouch = !!(f & 2); this.surrendered = !!(f & 4); this.cuffed = !!(f & 8); this.visible = f & 16 ? true : null; this.stun = f & 32 ? .3 : 0; this.gone = !!(f & 64); this.armor = f & 256 ? 1 : 0; this.reloadT = f & 128 ? this.gun.reload * .5 : 0; this.hp = r[9]; this.state = STATES[r[10]] || 'guard'; this.order = { k: ORDERS[r[12]] }; if (this.gone) { this.safe = true; this.h.root.visible = false; }
    if (was && !this.alive && !this.gone) this.h.push(r[15] || 0, r[16] || 0, 1, .4);
  }
  update(dt) {
    if (this.gone) return; if (!this.alive) { if (this.h.fall < 1) this.view(dt); return; } this.justFired = Math.max(0, (this.justFired || 0) - dt);
    const k = 1 - Math.exp(-dt * 13), o = { ...this.pos }, dx = this.t.x - o.x, dz = this.t.z - o.z; if (Math.hypot(dx, dz) > 4) this.pos = { x: this.t.x, y: this.t.y, z: this.t.z }; else { this.pos.y += (this.t.y - o.y) * k; this.pos.x += dx * k; this.pos.z += dz * k; } this.yaw += wrap(this.t.yaw - this.yaw) * k; this.pitch += (this.t.pitch - this.pitch) * k;
    const mv = Math.hypot(this.pos.x - o.x, this.pos.z - o.z); this.speed += (Math.min(6, mv / Math.max(dt, .001)) - this.speed) * Math.min(1, dt * 10); this.steps(mv); this.view(dt);
  }
}
const row = a => [a.id, a.team[0], a.h.k, a.gunK && a.gun ? a.gunK : 0, r2(a.pos.x), r2(a.pos.z), r2(a.yaw), r2(a.pitch), (a.alive ? 1 : 0) | (a.crouch ? 2 : 0) | (a.surrendered ? 4 : 0) | (a.cuffed ? 8 : 0) | (a.visible ? 16 : 0) | (a.stun > 0 ? 32 : 0) | (a.gone ? 64 : 0) | (a.reloadT > 0 ? 128 : 0) | (a.armor > 0 ? 256 : 0), Math.round(a.hp), STATES.indexOf(a.state), a.name, ORDERS.indexOf(a.order?.k || ''), a.slot, a.element || '', r2(a.h.imp?.x || 0), r2(a.h.imp?.z || 0), r2(a.pos.y), a.kind];

export class Net {
  constructor(G) { this.G = G; this.q = []; this.t = 0; this.players = []; this.id = 0; this.host = false; this.roster = []; }
  connect(url, name, ok, fail) {
    let up = false; const w = this.ws = new WebSocket(url); const to = setTimeout(() => { if (!up) w.close(); }, 6000);
    w.onopen = () => w.send(JSON.stringify({ t: 'join', name: clean(name), gun: this.G.gunPick }));
    w.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'hi') { up = true; clearTimeout(to); this.id = m.id; this.host = m.host; this.addrs = m.addrs || []; this.busy = m.busy; ok(); } else if (m.t === 'no') { clearTimeout(to); this.dead = true; fail(m.why); w.close(); } else this.recv(m); };
    w.onclose = () => { clearTimeout(to); if (this.dead) return; this.dead = true; up ? this.G.netLost(this.why || 'The connection to the host was lost.') : fail('No game found at that address. Check that the host has started "Play on LAN" and that you are on the same Wi-Fi or cable network.'); };
  }
  raw(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  send(k, d) { this.raw({ t: 'd', k, d }); }             // host: to everyone. client: to the host.
  to(id, k, d) { this.raw({ t: 'd', to: id, k, d }); }
  leave() { this.dead = true; this.timer?.terminate(); try { this.ws.close(); } catch { /* already closed */ } }
  setGun(k) { this.raw({ t: 'gun', gun: k }); }
  recv(m) {
    const G = this.G;
    if (m.t === 'players') { const gone = this.players.filter(p => !m.list.some(q => q.id === p.id)); this.players = m.list.map(p => ({ id: p.id, name: clean(p.name), gun: GUNS[p.gun] ? p.gun : 'kr7', host: p.host })); for (const p of gone) G.playerLeft(p.id); G.lobbyUI(); return; }
    if (m.t === 'bye') { this.why = m.why; return; } if (m.t !== 'd') return; const d = m.d;
    if (this.host) { const p = G.live && G.players.find(q => q.id === m.from); if (!p) return; if (m.k === 'me') this.readMe(p, d); else if (m.k === 'act') { if (p.alive) G.do(p, ...d); } return; }
    if (m.k === 'plan') { G.mode = d.mode; G.plan_ = d.map; G.opId = d.op; G.diff = Math.max(0, Math.min(3, d.skill | 0)); this.status = d.status; G.lobbyUI(); return; }
    if (m.k === 'start') { G.joinMission(d); return; } if (!G.live) return;
    if (m.k === 'snap') this.readSnap(d); if (m.k === 'end') G.netEnd(d); if (m.k === 'hurt') G.hurtFx(d); if (m.k === 'take') G.takeover(d); if (m.k === 'dead') G.spectate(); if (m.k === 'big') G.bigL(...d);
  }
  readMe(p, d) { if (d[0] !== p.ep) return; const [, x, z, yaw, pitch, eyeH, lean, f, gun, rel, y] = d; if (![x, y, z, yaw, pitch, eyeH, lean].every(Number.isFinite) || !GUNS[gun]) return; p.t = { x, y, z, yaw, pitch, eyeH, lean }; p.crouch = !!(f & 1); p.torch = !!(f & 2); p.aim = !!(f & 4); p.nv = !!(f & 8); p.rel = rel; this.gun(p, gun); }
  gun(p, k) { if (p.gunK !== k) { p.gunK = k; p.h.setGun(k); } }
  tick(dt) {
    const G = this.G; this.t += dt; if (!G.live || !G.player) return;
    if (this.host) { if (this.t < .05) return; this.t = 0; this.send('snap', this.snap()); this.q = []; } else { if (this.t < .033) return; this.t = 0; const p = G.player; if (p.alive) this.send('me', [p.ep, r3(p.pos.x), r3(p.pos.z), r3(p.yaw), r3(p.pitch), r2(p.eyeH), r2(p.lean), (p.crouch ? 1 : 0) | (p.torch ? 2 : 0) | (p.ads > .3 || p.justFired > 0 ? 4 : 0) | (p.nv ? 8 : 0), p.slots[p.wi].k, p.rel > 0 ? r2(p.rel / p.slots[p.wi].g.reload) : 0, r3(p.pos.y)]); }
  }
  snap() {
    const G = this.G, L = G.level, b = G.bomb; return {
      T: r2(G.time), a: G.actors.map(row), e: this.q,
      p: G.players.map(p => [p.id, r2(p.pos.x), r2(p.pos.z), r2(p.yaw), r2(p.pitch), r2(p.eyeH), r2(p.lean), (p.alive ? 1 : 0) | (p.crouch ? 2 : 0) | (p.torch ? 4 : 0) | (p.local ? p.ads > .3 || p.justFired > 0 : p.aim) * 8, Math.round(p.hp), r2(p.bleed), p.local ? p.slots[p.wi].k : p.gunK, p.local ? (p.rel > 0 ? r2(p.rel / p.slots[p.wi].g.reload) : 0) : p.rel || 0, p.ep, r2(p.pos.y)]),
      d: L.doors.map(d => [r2(d.target), d.sgn, (d.locked ? 1 : 0) | (d.destroyed ? 2 : 0) | (d.fast ? 4 : 0) | (d.tried ? 8 : 0) | (d.wire ? (d.wire.team === 'red' ? 16 : 32) : 0), d.charge || 0]),
      m: [L.power ? 1 : 0, G.go ? 1 : 0, G.waveN, r2(G.sab), r2(G.prep), b ? r2(b.left) : 0, b && b.done ? 1 : 0, G.stats.safe, G.items ? G.items.reduce((a, q) => a | (q.got ? 1 : q.burnt ? 16 : 0) << q.i, 0) : 0],
    };
  }
  readSnap(s) {
    const G = this.G, L = G.level; if (Math.abs(G.time - s.T) > .4) G.time = s.T; const have = new Map(G.actors.map(a => [a.id, a])), keep = new Set();
    for (const r of s.a) { keep.add(r[0]); const a = have.get(r[0]); if (a) a.read(r); else G.actors.push(new Puppet(G, r)); }
    G.actors = G.actors.filter(a => { if (keep.has(a.id)) return true; G.drop(a); return false; });
    for (const r of s.p) {
      const p = G.players.find(q => q.id === r[0]); if (!p) continue; p.hp = r[8]; p.bleed = r[9]; const al = !!(r[7] & 1); if (p.local) { if (!al && p.alive && r[12] === p.ep) G.spectate(); continue; }
      p.t = { x: r[1], y: r[13], z: r[2], yaw: r[3], pitch: r[4], eyeH: r[5], lean: r[6] }; p.crouch = !!(r[7] & 2); p.torch = !!(r[7] & 4); p.aim = !!(r[7] & 8); p.alive = al; p.h.root.visible = al; p.rel = r[11]; if (r[12] !== p.ep) { p.ep = r[12]; p.pos = { x: r[1], y: r[13], z: r[2] }; } if (GUNS[r[10]]) this.gun(p, r[10]);
    }
    s.d.forEach((r, i) => { const d = L.doors[i], f = r[2]; d.target = r[0]; if (d.angle < .05 || d.angle !== d.target) d.sgn = r[1]; d.locked = !!(f & 1); d.fast = !!(f & 4); d.tried = !!(f & 8); d.wire = f & 48 ? { team: f & 16 ? 'red' : 'blue' } : null; d.charge = r[3] || null; if (f & 2 && !d.destroyed) { d.destroyed = true; G.doorChanged(d); } });
    const m = s.m; if (L.power !== !!m[0]) { L.power = !!m[0]; L.sumLight(L.power ? G.brown : 0); } G.go = !!m[1]; G.waveN = m[2]; G.sab = m[3]; G.prep = m[4]; if (G.bomb) { G.bomb.left = m[5]; if (m[6] && !G.bomb.done) { G.bomb.done = true; G.led.material.color.set(0x1a6a3a); } } G.stats.safe = m[7]; if (G.items) for (const q of G.items) { if (m[8] >> q.i & 1) G.itemL(q.i, 1); else if (m[8] >> q.i & 16) G.itemL(q.i, 0); }
    for (const [k, a, skip] of s.e) if (skip !== this.id) G.fx[k]?.apply(G, a);
  }
  // Browsers stop drawing hidden tabs. If the host switches away, a worker keeps the game running for everyone else.
  keepAlive() { if (this.timer) return; const w = this.timer = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'], { type: 'text/javascript' }))); let last = performance.now(); w.onmessage = () => { const n = performance.now(), dt = Math.min(.1, (n - last) / 1000); last = n; if (document.hidden && this.host && this.G.live) this.G.tick(dt); }; }
}

// Everything Game needs to show other human officers.
export const mates = {
  makeMate(p, i) { p.h = new Rig(['cop2', 'cop1', 'cop3'][i % 3], p.gunK); p.h.root.position.set(p.pos.x, p.pos.y, p.pos.z); this.scene.add(p.h.root); p.t = { ...p.pos, yaw: p.yaw, pitch: 0, eyeH: p.eyeH, lean: 0 }; },
  mateTick(p, dt) {
    if (!p.alive) return; const k = 1 - Math.exp(-dt * 15), o = { ...p.pos }, t = p.t; p.pos.x += (t.x - o.x) * k; p.pos.z += (t.z - o.z) * k; p.pos.y += (t.y - o.y) * k; p.yaw += wrap(t.yaw - p.yaw) * k; p.pitch += (t.pitch - p.pitch) * k; p.eyeH += (t.eyeH - p.eyeH) * k; p.lean += (t.lean - p.lean) * k; p.justFired = Math.max(0, p.justFired - dt);
    const vx = (p.pos.x - o.x) / Math.max(dt, .001), vz = (p.pos.z - o.z) / Math.max(dt, .001), mv = Math.hypot(p.pos.x - o.x, p.pos.z - o.z), q = Math.min(1, dt * 9); p.vx += (vx - p.vx) * q; p.vz += (vz - p.vz) * q; p.speed = Math.hypot(p.vx, p.vz); p.stepD += mv;
    if (p.stepD > (p.speed > 4.5 ? 1.53 : 1.16)) { p.stepD = 0; const run = p.speed > 4.5; this.audio.play(this.level.inside(p.pos.x, p.pos.z, p.pos.y) || p.pos.y > 1 ? 'step' + (Math.random() * 3 | 0) : 'mud', { ...p.pos, y: p.pos.y + .1 }, run ? .6 : p.crouch ? .08 : .28, 1, this.occ(p.pos)); if (this.host) this.noise(p.pos, run ? 13 : p.crouch ? 1.5 : 5, 'x'); }
    if (this.host) this.trailTick(p); const h = p.h; h.root.position.set(p.pos.x, p.pos.y, p.pos.z); h.root.rotation.y = p.yaw; h.pose({ speed: p.speed, dir: wrap(Math.atan2(-p.vx, -p.vz) - p.yaw), crouch: p.crouch, pitch: p.pitch, mode: 'gun', aim: p.aim || p.justFired > 0, lean: p.lean, rel: p.rel > 0 ? 1 - p.rel : 0, level: this.level, vx: p.vx, vz: p.vz, block: p.block || 0, mood: p.justFired > 0 ? 'angry' : 'calm' }, dt); p.lt = (p.lt || 0) - dt; if (p.lt < 0) { p.lt = .1; h.lit(this.level, this.brown); const c = this.cam.position; h.detail(Math.hypot(c.x - p.pos.x, c.y - p.pos.y - 1, c.z - p.pos.z), this.quality); p.block = blocked(p, this.everyone(), 1.2); }
  },
};
