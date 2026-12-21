// Level checks without a browser: paths, stairs, collision, sight lines, light.
import { Level, ROOMS, ENTRIES, STAIRS, SH, MAPS, useMap } from '../src/level.js';
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(MAPS); let bad = 0; const seen = new Set(); let MAPID = ''; const fail = (...a) => { bad++; const k = MAPID + a.slice(0, 3).join(); if (!seen.has(k)) { seen.add(k); console.log('FAIL', MAPID, ...a); } };
for (MAPID of ids) { useMap(MAPID);
const t0 = performance.now(), L = new Level();
console.log(MAPID + ': build ms', (performance.now() - t0) | 0, 'rooms', ROOMS.length, 'doors', L.doors.length, 'boxes', L.boxes.length, 'windows', L.windows.length, 'closed-off cells', L.lost);
for (const d of L.doors) for (const w of L.windows) if (d.f === w.f && d.axis === w.axis && Math.hypot(d.x - w.x, d.z - w.z) < 1.35) fail('window overlaps door', d.f, d.x, d.z);
const E = ENTRIES.map(e => ({ ...e, y: 0 }));
for (const e of E) if (!L.path(E[0], e)) fail('entries not connected', e.id); // so one entry stands for all of them below
for (const r of ROOMS) for (const p of L.roomPoints(r, 5)) {
  if (!L.path(E[0], p)) fail('no path', r.id, p); if (!r.stair && L.roomAt(p.x, p.z, p.y)?.f !== r.f) fail('point on wrong floor', r.id, p);
}
for (const d of L.doors) for (const s of [-1, 1]) { const x = d.x + (d.axis === 'V' ? s * .7 : 0), z = d.z + (d.axis === 'H' ? s * .7 : 0); if (!L.free(x, z, d.y)) fail('door blocked', d.f, d.x + ',' + d.z, s); }
for (let k = 0; k < 6; k++) { const Q = new Level(); for (const r of ROOMS) for (let i = 0; i < 8; i++) { const p = Q.randomPoint(r); if (!Q.path(E[0], p)) fail('unreachable spawn', r.id, p.x, p.z); if (!r.stair && Q.roomAt(p.x, p.z, p.y) !== r) fail('spawn outside room', r.id, p); } }
for (const d of L.doors) d.destroyed = true; L.refreshDoors();
// Walk every staircase up and down like a body would: collision plus floor height, no teleporting, no falling through.
for (const s of STAIRS) for (const dir of [1, -1]) {
  const mid = (s.x0 + s.x1) / 2, z = s.end > 0 ? s.z1 + .8 : s.z0 - .8, a = { x: mid, z, y: 0 }, b = { x: mid, z, y: s.top * SH }, [from, to] = dir > 0 ? [a, b] : [b, a], P = L.path(from, to); if (!P) { fail('no stair path', s.id, dir); continue; }
  const p = { ...from }; let t = 0, jump = 0; while (P.length && t < 60) { const n = P[0], d = Math.hypot(n.x - p.x, n.z - p.z); if (d < .25) { P.shift(); continue; } p.x += (n.x - p.x) / d * .03; p.z += (n.z - p.z) / d * .03; L.collide(p, .24); const y = L.floorAt(p.x, p.z, p.y); jump = Math.max(jump, Math.abs(y - p.y)); p.y = y; t += .02; }
  if (P.length || Math.abs(p.y - to.y) > .1) fail('stuck on stairs', s.id, dir, p, P[0]); if (jump > .2) fail('height jump', s.id, dir, jump);
}
if (!L.breaker || !L.path(E[0], L.breaker)) fail('no way to the mains switch');
if (MAPID === 'mill') {
if (L.los({ x: 4, y: 1.5, z: 3 }, { x: 4, y: SH + 1.5, z: 3 })) fail('sees through a floor'); if (!L.los({ x: 19, y: SH + 1.5, z: 13.5 }, { x: 19, y: 3, z: 17 })) fail('gallery cannot overlook the loom hall');
for (const d of L.doors) d.destroyed = false; L.refreshDoors(); const g = L.ray({ x: 20, y: SH + 1.5, z: 4 }, { x: 0, y: -1, z: 0 }, 20); if (Math.abs(g.t - 1.5) > .01) fail('bullet through floor', g.t);
const t1 = performance.now(); L.sumLight(); console.log('resum ms', (performance.now() - t1).toFixed(1));
const at = () => [[4.5, 5], [4, 5], [62, 37]].map(([x, z], f) => L.lightAt(x, z, f * SH)), on = at(); L.power = false; L.sumLight(); const off = at(); console.log('light', on.map(v => v.toFixed(2)), '->', off.map(v => v.toFixed(3))); if (!on.every((v, i) => v > .3 && off[i] < .05)) fail('light');
if (L.los({ x: 4, y: 1.5, z: 5 }, { x: 12, y: 1.5, z: 5 })) fail('sees through wall');
}
}
console.log(bad ? 'FAILED ' + bad : 'PASS core'); process.exit(bad ? 1 : 0);
