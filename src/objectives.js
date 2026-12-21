// What each mission type asks for: setting it up, checking it every frame, and what the HUD says. Host decides; clients are told.
import * as THREE from 'three';
import { MAP, ROOMS, ENTRIES, STAIRS, SH, useMap } from './level.js';
import { MODES, OPS } from './missions.js';
import { BOSSES } from './enemies.js';
import { propMesh, canvasTex } from './world.js';
import { Actor, dist, yawTo } from './ai.js';
const R = Math.random, pick = a => a[(R() * a.length) | 0];
const ITEMS = [['Account ledger', 'binder_notebook', 1], ['Laptop', 'classic_laptop', 1], ['Bag of cash', null, 1], ['Pistol case', 'wooden_military_crate', .42]];

export const objectives = {
  // Switches the whole game to another place.
  setPlace(id) { if (this.mapId === id) return; this.mapId = id; const m = useMap(id); this.rooms = ROOMS; this.entry = ENTRIES[0]; this.blueEntry = ENTRIES[1]; this.route = []; this.posts = []; this.sheetF = 0; if (this.scene) { this.live = false; this.fresh(); } this.audio.place(m.tune); },
  setOp(id) { const o = OPS.find(q => q.id === id) || null; this.op = o; if (!o) return; this.setPlace(o.map); this.mode = o.mode; this.entry = ENTRIES.find(e => e.id === o.entry) || ENTRIES[0]; this.blueEntry = ENTRIES.find(e => e.id === o.blue) || ENTRIES[1]; this.route = []; this.posts = []; },
  // Shares out the special enemies the difficulty calls for, then fills up with gunmen.
  roster(n) { const o = []; for (const k in this.D.mix) for (let i = 0; i < this.D.mix[k]; i++) o.push(k); o.length = Math.min(o.length, Math.floor(n * .7)); while (o.length < n) o.push('gun'); return o; },
  spawnReds(n, sh) {
    const L = this.level, D = this.D, tops = STAIRS.flatMap(q => Array.from({ length: q.top }, (_, f) => [q, f + 1])).sort(() => R() - .5), kinds = this.roster(n), high = ROOMS.filter(q => q.open || q.f && q.hall && !q.stair).sort((a, b) => (b.open ? 1 : 0) - (a.open ? 1 : 0) + (R() - .5)); let t = 0, h = 0, r = 0;
    for (const kind of kinds) {
      let p, post = null, a; if (kind === 'sniper' && high.length) { p = L.randomPoint(high[h++ % high.length]); post = yawTo(p, this.entry) || .001; } else if (kind === 'gun' && t < D.stair && tops[t]) { const [q, f] = tops[t++]; p = L.cpos(L.nearest(q.mx, q.end > 0 ? q.z1 - .7 : q.z0 + .7, f * SH)); post = q.end > 0 ? .001 : Math.PI; } else p = L.randomPoint(r < sh.length ? sh[r++] : pick(ROOMS.filter(q => q.hall && !q.stair)));
      a = new Actor(this, 'red', p.x, p.z, { y: p.y, kind }); if (post) a.post = post; a.patrol = !post && ['gun', 'rusher', 'heavy'].includes(kind) && this.actors.length % 3 === 0; this.actors.push(a);
    }
  },
  setupObjective(sh) {
    const L = this.level, D = this.D, m = this.mode, deep = [...sh].sort((a, b) => Math.hypot(b.x0 - this.entry.x, b.z0 - this.entry.z) + b.f * 9 - Math.hypot(a.x0 - this.entry.x, a.z0 - this.entry.z) - a.f * 9), civ = (n, p, o = {}) => { const a = new Actor(this, 'civ', p.x, p.z, { y: p.y, name: n, ...o }); a.state = 'cower'; this.actors.push(a); return a; };
    if (m === 'extract') for (let i = 0; i < 3; i++) civ(['Rahima', 'Jamal', 'Kobir'][i], L.randomPoint(sh[i * 3 % sh.length]), { slot: i });
    if (m === 'defuse' || m === 'bombs') { const ps = sh.slice(3, m === 'bombs' ? 6 : 4).map(r => L.randomPoint(r)); this.bombQ = ps.slice(1); this.bomb = { pos: ps[0], left: D.bomb * (m === 'bombs' ? 1.35 : 1), cut: 0, done: false, beep: 1 }; this.bomb.m = this.makeBomb(ps[0]); }
    if (m === 'capture') { const q = deep[(R() * 3) | 0], p = L.randomPoint(q), n = pick(BOSSES), a = new Actor(this, 'red', p.x, p.z, { y: p.y, kind: 'boss', name: n[0], vo: 'b1' }); this.boss = a; this.actors.push(a); for (let i = 0; i < 2; i++) { const g = L.randomPoint(q); this.actors.push(new Actor(this, 'red', g.x, g.z, { y: g.y, kind: i ? 'gun' : D.id === 'easy' ? 'gun' : 'heavy' })); } }
    if (m === 'evidence') { this.items = sh.slice(2, 6).map((r, i) => ({ i, pos: L.randomPoint(r), got: false, burnt: false })); this.items.forEach(q => this.makeItem(q)); this.burnT = D.burn; }
    if (m === 'escort') { this.wit = civ('Shahana', L.randomPoint(deep[(R() * 4) | 0]), { vo: 'f2', skin: 'civ1' }); this.huntT = 0; }
  },
  makeItem(q) {
    const [, model, k] = ITEMS[q.i], g = new THREE.Group(), t = propMesh('plastic_crate_01'); let y = 0; if (t && q.i !== 3) { t.geometry.computeBoundingBox(); const s = t.geometry.boundingBox.getSize(new THREE.Vector3()); t.scale.setScalar(.55 / Math.max(s.x, s.z)); y = s.y * .55 / Math.max(s.x, s.z); g.add(t); }
    const o = model && propMesh(model); if (o) { o.scale.setScalar(k); o.position.y = y; g.add(o); } else { const b = new THREE.Mesh(new THREE.SphereGeometry(.19, 18, 12).scale(1.15, .85, .8), this.M.sack); b.position.y = y + .15; const n = new THREE.Mesh(new THREE.CylinderGeometry(.035, .06, .1, 12), this.M.sack); n.position.y = y + .33; g.add(b, n); }
    // an evidence tag, so it can be told from the clutter
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(.12, .16), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: 0xb8a24a, map: canvasTex(64, (c, n) => { c.fillStyle = '#ffd84a'; c.fillRect(0, 0, n, n); c.fillStyle = '#1a1405'; c.font = '700 44px sans-serif'; c.textAlign = 'center'; c.fillText(q.i + 1, n / 2, 48); }) })); tag.position.set(.2, y + .2, .1); tag.rotation.set(-.15, .4, 0); g.add(tag); g.position.set(q.pos.x, q.pos.y || 0, q.pos.z); g.rotation.y = R() * 6; this.scene.add(g); q.m = g;
  },
  takeItem(i, by) { const q = this.items?.[i]; if (!q || q.got || q.burnt) return; this.ev('item', [i, 1]); this.itemL(i, 1); this.say(by, 'o_item'); const n = this.items.filter(q => q.got).length; this.later(1.8, () => this.cmd(n >= 3 ? 'q_exit' : 'q_item')); },
  itemL(i, got) { const q = this.items?.[i]; if (!q || q.got || q.burnt) return; if (got) q.got = true; else { q.burnt = true; this.sndL('burn', { ...q.pos, y: (q.pos.y || 0) + .4 }, 1.6, 1); this.puffL({ ...q.pos, y: (q.pos.y || 0) + .4 }, 14, 0xffa040, .12, 1.4, 2.4); this.puffL({ ...q.pos, y: (q.pos.y || 0) + .7 }, 10, 0x50504c, .6, 3, .5); } if (q.m) q.m.visible = false; },
  nextBomb() { const p = this.bombQ?.shift(); if (!p) return false; this.ev('bomb', [p]); this.bombL(p); this.later(1.2, () => this.cmd('q_nextbomb')); return true; },
  bombL(p) { const left = this.bomb?.left ?? this.D.bomb; if (this.led) this.led.material.color.set(0x1a6a3a), this.led.visible = true; this.bomb = { pos: p, left, done: false, beep: 1 }; this.bomb.m = this.makeBomb(p); this.bombN = (this.bombN || 0) + 1; },
  // Hunters who know where the witness is.
  hunters() { const w = this.wit, n = 2 + this.diff + Math.max(0, Math.ceil((this.players.length - 3) / 2)), e = pick([...ENTRIES].sort((a, b) => Math.hypot(b.x - this.exit.x, b.z - this.exit.z) - Math.hypot(a.x - this.exit.x, a.z - this.exit.z)).slice(0, 3)), ks = this.roster(8).sort(() => R() - .5); for (let i = 0; i < n; i++) { const p = this.level.cpos(this.level.nearest(e.x + (R() - .5) * 3, e.z + (R() - .5) * 3)), a = new Actor(this, 'red', p.x, p.z, { y: p.y, yaw: e.yaw, kind: ks[i] === 'sniper' ? 'gun' : ks[i] }); a.state = 'combat'; a.lastSeen = { ...w.pos }; a.seeT = this.time; a.hunt = true; this.actors.push(a); } this.stats.hostiles += n; this.cmd('q_hunters'); },
  modeRules(dt, reds, live) {
    const m = this.mode, D = this.D, home = p => dist(p.pos, this.exit) < 4.5;
    if (m === 'extract' && this.stats.safe === 3) this.finish(true, 'All three hostages are out.');
    if (m === 'sweep' && reds.length && reds.every(a => !a.alive || a.cuffed)) this.finish(true, 'The whole place is under control.');
    if (m === 'capture' && this.boss) { if (this.boss.cuffed) { this.cmd('q_gotboss'); this.finish(true, `${this.boss.name} is in custody.`); } }
    if (m === 'evidence' && this.items) {
      const got = this.items.filter(q => q.got).length, left = this.items.filter(q => !q.got && !q.burnt); if (!this.hot && reds.some(a => a.state === 'combat')) { this.hot = true; this.big('They know you are here. They will burn the evidence.', 3); }
      if (this.hot && live.length > 2 && left.length) { this.burnT -= dt; if (this.burnT <= 0) { this.burnT = D.burn; const q = left.filter(q => !this.players.some(p => dist(p.pos, q.pos) < 7)); if (q.length) { const b = pick(q); this.ev('item', [b.i, 0]); this.itemL(b.i, 0); this.cmd('q_burn'); } } }
      if (got + this.items.filter(q => !q.got && !q.burnt).length < 3) this.finish(false, 'Too much of the evidence has burned.'); else if (got >= 3 && this.players.some(p => p.alive && home(p))) this.finish(true, `${got} of 4 pieces of evidence secured.`);
    }
    if (m === 'escort' && this.wit) { const w = this.wit; if (w.state === 'escort') { this.huntT -= dt; if (this.huntT <= 0 && live.length < 16) { this.huntT = D.hunt; this.hunters(); } if (home(w)) { w.safe = true; this.finish(true, 'The witness is safe.'); } } }
  },
  objText() {
    const m = this.mode, li = (d, t) => `<div class="${d ? 'done' : ''}">${t}</div>`, civ = this.actors.filter(a => a.team === 'civ');
    if (m === 'extract') return '<b>Get the hostages out</b>' + civ.map(a => li(a.safe, `${a.name}: ${a.safe ? 'safe' : a.state === 'evac' ? 'on the way out' : 'missing'}`)).join('');
    if (m === 'defuse') return '<b>Find and defuse the bomb</b><div>Listen for the beep</div>'; if (m === 'bombs') return `<b>Three bombs, one clock</b><div>Cut: ${Math.min(3, (this.bombN || 0) + (this.bomb?.done ? 1 : 0))} of 3. Listen for the beep</div>`;
    if (m === 'siege') return `<b>Protect the radio</b><div>${this.radioRoom || ''}. Wave ${this.waveN} of ${this.D.waves}</div>` + (this.sab > 0 ? `<div style="color:var(--sig)">Radio damage ${Math.round(this.sab / this.D.radio * 100)}%</div>` : '');
    if (m === 'capture') { const b = this.actors.find(a => a.kind === 'boss'); return `<b>Take ${b?.name || 'the boss'} alive</b><div>Red scarf and dark glasses. Flash, shout, or shoot low</div>`; }
    if (m === 'evidence' && this.items) { const g = this.items.filter(q => q.got).length; return `<b>${g >= 3 ? 'Get back to your entry point' : 'Collect three pieces of evidence'}</b>` + this.items.map(q => `<div class="${q.got ? 'done' : ''}" ${q.burnt ? 'style="color:var(--sig);text-decoration:line-through"' : ''}>${ITEMS[q.i][0]}: ${q.got ? 'secured' : q.burnt ? 'burned' : 'missing'}</div>`).join(''); }
    if (m === 'escort') { const w = civ[0]; return w && w.state === 'escort' ? '<b>Bring Shahana to your entry point</b><div>She follows you. Hunters are coming</div>' : '<b>Find Shahana</b><div>She is held somewhere inside</div>'; }
    return `<b>${MODES[m].name}</b><div>Every armed man must be arrested or stopped</div>`;
  },
};
