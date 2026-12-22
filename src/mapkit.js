// Building blocks for maps. A map can list its walls by hand (maps/mill.js) or describe rooms and doors and let plan() do the rest.
export const H = 3.4, SH = 3.6, LV = 3, DOOR_W = 1.2, DOOR_H = 2.1, ST = .12;
const STRIP = 1.42, LAND = 1.37;
// Dog-leg staircases. "end" is the side with the arrival strip; flight A climbs on the low-x side, flight B returns on the other.
export const stairs = list => list.map(s => { const up = s.end > 0, L = s.z1 - s.z0; return { ...s, top: Math.max(...s.fl) + 1, mx: (s.x0 + s.x1) / 2, h0: up ? s.z0 : s.z0 + STRIP, h1: up ? s.z1 - STRIP : s.z1, run: L - STRIP - LAND, q: up ? s.z1 - STRIP : s.z0 + STRIP }; });
export const stairRooms = S => S.flatMap(s => Array.from({ length: s.top + 1 }, (_, f) => ({ id: s.id + f, name: s.name, x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1, f, hall: true, stair: s })));
export const L = (x, z, r = 8, i = 1, c = [1, .84, .6]) => ({ x, z, r, i, c, f: 0, powered: true });
export const U = (f, x, z, r, i, c) => ({ ...L(x, z, r, i, c), f }), Y = (x, z, i = .5) => ({ ...L(x, z, 13, i, [1, .6, .28]), yard: true });
export const stairLamps = S => [...S.flatMap(s => Array.from({ length: s.top + 1 }, (_, f) => U(f, s.mx, s.end > 0 ? s.z1 - .8 : s.z0 + .8, 5.5, .62, [1, .78, .5]))), ...S.flatMap(s => s.fl.map(f => ({ ...U(f, s.mx, s.end > 0 ? s.z0 + .32 : s.z1 - .32, 5, .6, [1, .74, .46]), hy: f * SH + 4.1, wall: true })))];

const has = (r, x, z) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1, LIGHT = { office: [.95, .97, 1], ward: [.82, .96, 1], toilet: [.78, .95, 1], vault: [.85, 1, .95], engine: [1, .7, .4], bunk: [1, .68, .4], cabin: [1, .76, .5], shop: [1, .86, .6], control: [.6, .85, 1], class: [.94, .97, 1], lab: [.9, .96, 1], library: [1, .9, .7], prayer: [1, .92, .74] };
/* plan({ stairs, rooms, doors, out, lamps })
   rooms: [id, name, Bangla, type, x0, z0, x1, z1, floor, options]. type 'void' = the open upper part of a double-height hall, 'deck' = open roof.
   doors: [room, room, where along the shared wall 0..1, 'o' for an opening without a door]
   out:   [room, side n|s|e|w, where 0..1]                                              */
export function plan(o) {
  const S = stairs(o.stairs || []), R = [...stairRooms(S), ...o.rooms.map(([id, name, bn, type, x0, z0, x1, z1, f = 0, q]) => ({ id, name, bn, type, x0, z0, x1, z1, f, hall: type === 'hall' || type === 'deck', open: type === 'deck', wet: type === 'toilet', ...q }))], by = id => { const r = R.find(q => q.id === id); if (!r) throw new Error('no room ' + id); return r; };
  const WALLS = [], PARAPETS = [], fl = Math.max(...R.map(r => r.f));
  for (let f = 0; f <= fl; f++) {
    const rs = R.filter(r => r.f === f), at = (x, z) => rs.find(r => has(r, x, z)) || null;
    for (const a of 'HV') {
      const [p0, p1, q0, q1] = a === 'H' ? ['z0', 'z1', 'x0', 'x1'] : ['x0', 'x1', 'z0', 'z1'];
      for (const c of [...new Set(rs.flatMap(r => [r[p0], r[p1]]))]) {
        const cut = [...new Set(rs.filter(r => r[p0] === c || r[p1] === c).flatMap(r => [r[q0], r[q1]]))].sort((x, y) => x - y); let run = null;
        const end = () => { if (run) (run.k === 'P' ? PARAPETS : WALLS).push(run); run = null; };
        for (let i = 0; i + 1 < cut.length; i++) {
          const m = (cut[i] + cut[i + 1]) / 2, A = a === 'H' ? at(m, c - .05) : at(c - .05, m), B = a === 'H' ? at(m, c + .05) : at(c + .05, m); if (A === B) { end(); continue; }
          const soft = r => !r || r.type === 'deck', k = soft(A) && soft(B) ? (A && B ? null : 'P') : A?.type === 'void' && B?.type === 'void' ? null : A?.type === 'void' && !soft(B) || B?.type === 'void' && !soft(A) ? (A?.type === 'void' ? B : A).type === 'hall' ? 'P' : 'W' : 'W', vs = A?.type === 'void' || B?.type === 'void'; if (!k) { end(); continue; }
          const out = k === 'P' ? 0 : soft(A) ? -1 : soft(B) ? 1 : 0; if (run && run.e === cut[i] && run.k === k && run.out === out && run.vs === vs) run.e = cut[i + 1]; else { end(); run = { a, f: c, s: cut[i], e: cut[i + 1], out, d: [], w: [], o: [], fl: f, k, vs }; }
        }
        end();
      }
    }
  }
  const wall = (a, c, p, f) => WALLS.find(w => w.a === a && w.f === c && w.fl === f && p > w.s && p < w.e);
  for (const [i, j, t = .5, k = 'd'] of o.doors) {
    const A = by(i), B = by(j); if (A.f !== B.f) throw new Error(`${i} and ${j} are on different floors`); let a, c, lo, hi;
    if (A.z1 === B.z0 || A.z0 === B.z1) { a = 'H'; c = A.z1 === B.z0 ? A.z1 : A.z0; lo = Math.max(A.x0, B.x0); hi = Math.min(A.x1, B.x1); } if (!(hi - lo > 1.4)) { a = 'V'; c = A.x1 === B.x0 ? A.x1 : A.x0; lo = Math.max(A.z0, B.z0); hi = Math.min(A.z1, B.z1); }
    const g = k === 'o' ? 1.3 : .95; if (hi - lo < g * 2 - .3) throw new Error(`no shared wall between ${i} and ${j}`); const p = +(Math.min(lo, hi - g) + g + Math.max(0, hi - lo - 2 * g) * t).toFixed(2), w = wall(a, c, p, A.f); if (!w) throw new Error(`no wall between ${i} and ${j}`); w[k].push(p);
  }
  for (const [i, s, t = .5] of o.out) { const r = by(i), a = s === 'n' || s === 's' ? 'H' : 'V', c = { n: r.z0, s: r.z1, w: r.x0, e: r.x1 }[s], [lo, hi] = a === 'H' ? [r.x0, r.x1] : [r.z0, r.z1], p = +(lo + 1 + (hi - lo - 2) * t).toFixed(2), w = wall(a, c, p, r.f); if (!w) throw new Error(`${i} has no outside wall on side ${s}`); w.d.push(p); }
  // windows wherever a room meets the outside
  for (const r of R) if (!r.stair && !['deck', 'vault'].includes(r.type) && !r.blind) for (const [a, c, lo, hi] of [['H', r.z0, r.x0, r.x1], ['H', r.z1, r.x0, r.x1], ['V', r.x0, r.z0, r.z1], ['V', r.x1, r.z0, r.z1]]) {
    const n = Math.max(1, Math.round((hi - lo) / 3.6)); for (let i = 0; i < n; i++) { const p = +(lo + (hi - lo) * (i + .5) / n).toFixed(2), w = wall(a, c, p, r.f); if (!w || !w.out && !w.vs || p - lo < 1 || hi - p < 1 || p - w.s < 1 || w.e - p < 1 || [...w.d, ...w.o].some(q => Math.abs(q - p) < 1.5)) continue; w.w.push(p); }
  }
  const LAMPS = [...stairLamps(S)];
  for (const r of R) { if (r.stair || r.type === 'deck' || r.dark) continue; const w = r.x1 - r.x0, d = r.z1 - r.z0, v = r.type === 'void', nx = Math.max(1, Math.round(w / (v ? 9 : 7))), nz = Math.max(1, Math.round(d / (v ? 9 : 7))), c = LIGHT[r.type] || [1, .8, .54]; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = r.x0 + w * (i + .5) / nx, z = r.z0 + d * (j + .5) / nz; LAMPS.push(v ? { ...U(r.f, x, z, 11, .75, c), hy: r.f * SH + 2.5, bay: true } : U(r.f, x, z, Math.max(w / nx, d / nz) < 4 ? 6 : 8, r.lux || (r.type === 'hall' ? .6 : .85), c)); } }
  return { STAIRS: S, ROOMS: R.filter(r => r.type !== 'void'), WALLS, PARAPETS, LAMPS: [...LAMPS, ...(o.lamps || [])] };
}
