import { Level, ROOMS, ENTRIES } from '../src/level.js';
const t0 = performance.now(), L = new Level(); let bad = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a); };
console.log('build ms', (performance.now() - t0) | 0, 'doors', L.doors.length, 'boxes', L.boxes.length);
for (const e of ENTRIES) for (const r of ROOMS) for (const p of L.roomPoints(r, 5)) {
  if (!L.path(e.x, e.z, p.x, p.z)) fail('no path', e.id, r.id, p);
  if (L.roomAt(p.x, p.z) !== r) fail('point outside room', r.id, p);
}
for (const d of L.doors) for (const s of [-1, 1]) { const x = d.x + (d.axis === 'V' ? s * .7 : 0), z = d.z + (d.axis === 'H' ? s * .7 : 0); if (!L.free(x, z)) fail('door blocked', d.x, d.z, s); }
const t1 = performance.now(); L.rebakeNear(16, 14); console.log('rebake ms', (performance.now() - t1) | 0);
const on = L.lightAt(4.5, 5.5); L.power = false; L.sumLight(); const off = L.lightAt(4.5, 5.5); console.log('light', on.toFixed(2), '->', off.toFixed(3)); if (!(on > .5 && off < .05)) fail('light');
if (L.los({ x: 4, y: 1.5, z: 5 }, { x: 12, y: 1.5, z: 5 })) fail('sees through wall');
console.log(bad ? 'FAILED ' + bad : 'PASS core'); process.exit(bad ? 1 : 0);
