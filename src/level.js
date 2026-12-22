// Meghna Jute Mill No. 4 and its compound - level data, collision, raycasts, navigation, light grid.
// Heights: every storey is SH tall (ceiling at H, then a slab). Positions carry y, the height of the feet.
import { H, SH, LV, DOOR_W, DOOR_H, ST } from './mapkit.js';
import { MAPS } from './maps/index.js';
export { H, SH, LV, DOOR_W, DOOR_H };
// The map in play. useMap() swaps all of these at once; everything that imports them sees the new values.
export let MAP, YARD, BUILDINGS, BLOCKS, STAIRS, ROOMS, ENTRIES, WALLS, LAMPS;
export function useMap(id) { MAP = MAPS[id] || MAPS.mill; ({ YARD, BUILDINGS, BLOCKS, STAIRS, ROOMS, ENTRIES, WALLS, LAMPS } = MAP); for (const r of ROOMS) r.f ??= 0; for (const w of WALLS) { w.fl ??= 0; w.o ??= []; } return MAP; }
export { MAPS };
const T0 = .12;
// Solid volumes, n storeys tall. A hollow one has no floor between its storeys.
const hollowTo = b => b.hollow === true ? b.n : b.hollow || 0; // storeys up to which a block has no floors
const wellAt = (x, z) => { for (const s of STAIRS) if (x > s.x0 && x < s.x1 && z > s.h0 && z < s.h1) return s; return null; };
// Which part of a well: 1 = flight A or the half landing, 2 = flight B.
const wellPart = (s, x, z) => { const d = (s.q - z) * s.end; return d >= s.run ? { k: 1, h: SH / 2 } : x < s.mx ? { k: 1, h: d / s.run * SH / 2 } : { k: 2, h: SH - d / s.run * SH / 2 }; };
export const layerOf = (y = 0) => Math.max(0, Math.min(LV - 1, Math.floor((y + .15) / SH)));
// Takes the rectangles in "cut" out of a rectangle.
export function carve(r, cut) { let out = [r]; for (const c of cut) out = out.flatMap(q => { if (c.x0 >= q.x1 || c.x1 <= q.x0 || c.z0 >= q.z1 || c.z1 <= q.z0) return [q]; const o = [], a = Math.max(q.x0, c.x0), b = Math.min(q.x1, c.x1); if (q.x0 < a) o.push({ ...q, x1: a }); if (q.x1 > b) o.push({ ...q, x0: b }); if (q.z0 < c.z0) o.push({ ...q, x0: a, x1: b, z1: c.z0 }); if (q.z1 > c.z1) o.push({ ...q, x0: a, x1: b, z0: c.z1 }); return o; }); return out; }
// axis H = wall runs along x at fixed z; V = runs along z at fixed x.
export class Level {
  constructor(rand = Math.random) {
    this.rand = rand; this.boxes = []; this.doors = []; this.windows = []; this.wallPieces = []; this.openings = []; this.props = []; this.deco = [];
    this.smokes = []; this.power = true;
    this.build(); this.bin(); this.buildNav(); this.initLight();
  }
  box(x0, y0, z0, x1, y1, z1, mat, pen, extra) {
    const b = Object.assign({ x0, y0, z0, x1, y1, z1, mat, pen }, extra); this.boxes.push(b); return b;
  }
  build() {
    const T = .12; this.base = 0;
    for (const w of WALLS) { const Y0 = w.fl * SH;
      const ops = [...w.d.map(p => ({ p, k: 'd', hw: DOOR_W / 2 })), ...w.w.map(p => ({ p, k: 'w', hw: .7 })), ...w.o.map(p => ({ p, k: 'o', hw: 1.05 }))].sort((a, b) => a.p - b.p);
      const seg = (s, e, y0, y1) => {
        if (e - s < .01) return;
        const mat = w.out ? 'brick' : 'plaster', pen = w.out ? 90 : 45;
        y0 += Y0; y1 += Y0; const b = w.a === 'H' ? this.box(s, y0, w.f - T, e, y1, w.f + T, mat, pen) : this.box(w.f - T, y0, s, w.f + T, y1, e, mat, pen);
        this.wallPieces.push({ b, a: w.a, out: w.out || 0, f: w.fl });
      };
      let c = w.a === 'H' ? w.s : w.s + T; const end = w.a === 'H' ? w.e : w.e - T;
      for (const o of ops) {
        seg(c, o.p - o.hw, 0, H); c = o.p + o.hw;
        const x = w.a === 'H' ? o.p : w.f, z = w.a === 'H' ? w.f : o.p;
        if (o.k === 'o') { seg(o.p - o.hw, o.p + o.hw, 2.4, H); this.openings.push({ x, z, f: w.fl, h: 1.15, a: w.a }); } else if (o.k === 'd') {
          seg(o.p - o.hw, o.p + o.hw, DOOR_H, H);
          this.doors.push({ id: this.doors.length, x, z, y: Y0, f: w.fl, axis: w.a, ext: !!w.out, angle: 0, target: 0, sgn: 1, locked: false, wire: null, destroyed: false, hp: 100, charge: null });
        } else {
          seg(o.p - o.hw, o.p + o.hw, 0, 1); seg(o.p - o.hw, o.p + o.hw, DOOR_H, H);
          const g = w.a === 'H' ? this.box(o.p - .7, Y0 + 1, w.f - .02, o.p + .7, Y0 + DOOR_H, w.f + .02, 'glass', 1) : this.box(w.f - .02, Y0 + 1, o.p - .7, w.f + .02, Y0 + DOOR_H, o.p + .7, 'glass', 1);
          this.windows.push({ x, z, y: Y0, f: w.fl, axis: w.a, ext: !!w.out, out: w.out || 0, box: g });
        }
      }
      seg(c, end, 0, H);
    }
    this.storeys(); MAP.furnish.call(this); this.lakeEdges(); if (MAP.power) this.placeBreaker(MAP.power); this.radio = MAP.radio ? { y: 0, ...MAP.radio } : this.placeRadio(MAP.siege.room);
    const Y = YARD, F = MAP.fences || 'wnse', X1 = MAP.wallTo || Y.x1; // compound wall
    for (const [k, b] of [['n', [Y.x0, Y.z0, X1, Y.z0 + .4]], ['s', [Y.x0, Y.z1 - .4, X1, Y.z1]], ['w', [Y.x0, Y.z0, Y.x0 + .4, Y.z1]], ['e', [Y.x1 - .4, Y.z0, Y.x1, Y.z1]]]) if (F.includes(k)) this.wallPieces.push({ b: this.box(b[0], 0, b[1], b[2], 2.8, b[3], 'brick', 90), a: 'Y', out: 0 });
  }
  // Lakes stop people, not bullets: each one is filled with thin invisible strips, except where a bridge crosses.
  lakeEdges() {
    const B = MAP.bridges || [];
    for (const L of MAP.lakes || []) { const z0 = Math.min(...L.map(p => p[1])), z1 = Math.max(...L.map(p => p[1]));
      for (let z = z0; z < z1; z += .5) { const zc = z + .25, xs = []; for (let i = 0; i < L.length; i++) { const [ax, az] = L[i], [bx, bz] = L[(i + 1) % L.length]; if ((az <= zc) !== (bz <= zc)) xs.push(ax + (zc - az) / (bz - az) * (bx - ax)); } xs.sort((p, q) => p - q);
        for (let i = 0; i + 1 < xs.length; i += 2) { let runs = [[xs[i] + .15, xs[i + 1] - .15]]; for (const b of B) if (zc > b[1] && zc < b[3]) runs = runs.flatMap(([p, q]) => q <= b[0] || p >= b[2] ? [[p, q]] : [[p, b[0]], [b[2], q]].filter(([u, v]) => v - u > .05)); for (const [p, q] of runs) if (q > p) this.box(p, -1.4, z, q, 1.1, z + .5, 'metal', 1, { rail: true, prop: true }); } } }
  }
  // A small table for the police radio, against any free wall of the room.
  placeRadio(id) {
    const q = ROOMS.find(r => r.id === id), y = q.f * SH, W = 1.3, D = .7; for (let need = 1; need >= .4; need -= .3) for (const side of 'nswe') { const v = side === 'w' || side === 'e', lo = v ? q.z0 : q.x0, hi = v ? q.z1 : q.x1; for (let p = lo + 1; p < hi - 1; p += .25) { const d = D / 2 + .16, x = v ? (side === 'w' ? q.x0 + d : q.x1 - d) : p, z = v ? p : side === 'n' ? q.z0 + d : q.z1 - d, nx = side === 'w' ? 1 : side === 'e' ? -1 : 0, nz = side === 'n' ? 1 : side === 's' ? -1 : 0, hx = (v ? D : W) / 2, hz = (v ? W : D) / 2, g = { x0: x - hx + Math.min(0, nx * need), x1: x + hx + Math.max(0, nx * need), z0: z - hz + Math.min(0, nz * need), z1: z + hz + Math.max(0, nz * need) }; if (this.boxes.some(b => b.prop && b.y0 < y + 2 && b.y1 > y && b.x0 < g.x1 && b.x1 > g.x0 && b.z0 < g.z1 && b.z1 > g.z0) || this.doors.some(o => o.f === q.f && Math.hypot(o.x - x, o.z - z) < 1.5)) continue; this.base = y; this.prop('table', x, z, v ? D : W, .8, v ? W : D, 'wood', 12); this.base = 0; return { x: x + nx * .95, y, z: z + nz * .95, px: x, py: .93, pz: z }; } }
    return { x: (q.x0 + q.x1) / 2, y, z: (q.z0 + q.z1) / 2, px: (q.x0 + q.x1) / 2, py: .13, pz: (q.z0 + q.z1) / 2 + .8 };
  }
  // Default positions for the squad when defending: beside the radio, and outside the room's doors.
  guardPosts() { const q = this.roomAt(this.radio.x, this.radio.z, this.radio.y), o = this.roomPoints(q, 2); for (const d of this.doors) if (d.f === q.f && !d.ext) for (const s of [-1, 1]) { const x = d.x + (d.axis === 'V' ? s * 1.3 : 0), z = d.z + (d.axis === 'H' ? s * 1.3 : 0), r = this.roomAt(x, z, d.y); if (r && r !== q && this.roomAt(d.x - (d.axis === 'V' ? s * 1.3 : 0), d.z - (d.axis === 'H' ? s * 1.3 : 0), d.y) === q) o.splice(1, 0, this.cpos(this.nearest(x, z, d.y))); } while (o.length < 4) o.push(this.cpos(this.nearest(this.radio.x, this.radio.z, this.radio.y))); return o; }
  // The mains switch of maps that do not place their own, on a free stretch of the given wall.
  placeBreaker({ room, side }) {
    const q = ROOMS.find(r => r.id === room), v = side === 'w' || side === 'e', c = { w: q.x0 + .3, e: q.x1 - .3, n: q.z0 + .3, s: q.z1 - .3 }[side], lo = v ? q.z0 : q.x0, hi = v ? q.z1 : q.x1, y = q.f * SH; let best = null;
    for (let p = lo + .8; p < hi - .8; p += .25) { const x = v ? c : p, z = v ? p : c, g = { x0: x - (v ? .15 : .75), x1: x + (v ? 1 : .75), z0: z - (v ? .75 : .15), z1: z + (v ? .75 : 1) }; if (side === 'e') { g.x0 = x - 1; g.x1 = x + .15; } if (side === 's') { g.z0 = z - 1; g.z1 = z + .15; } const bad = this.boxes.some(b => (b.prop || b.mat === 'glass') && b.y0 < y + 2 && b.y1 > y && b.x0 < g.x1 && b.x1 > g.x0 && b.z0 < g.z1 && b.z1 > g.z0) || this.doors.some(d => d.f === q.f && Math.hypot(d.x - x, d.z - z) < 1.3); if (!bad) { best = { x, z }; break; } }
    best ||= { x: v ? c : (lo + hi) / 2, z: v ? (lo + hi) / 2 : c }; this.breaker = { ...best, y, side }; this.gen = { x: (q.x0 + q.x1) / 2, y, z: (q.z0 + q.z1) / 2 }; const g = this.base; this.base = y; this.prop('panel', best.x, best.z, v ? .3 : .9, 2, v ? .9 : .3, 'metal', 20); this.base = g; this.props[this.props.length - 1].side = side;
  }
  // Floors, roofs, staircases and roof parapets.
  storeys() {
    this.slabs = []; const holes = f => STAIRS.filter(s => s.fl.includes(f - 1)).map(s => ({ x0: s.x0 + ST, x1: s.x1 - ST, z0: s.h0 + (s.end > 0 ? ST : 0), z1: s.h1 - (s.end > 0 ? 0 : ST) }));
    for (const b of BLOCKS) for (let f = 1; f <= b.n; f++) {
      if (f < hollowTo(b) || b.cap && f < b.n) continue; const top = f === b.n;
      for (const r of carve(b, top && !b.deck ? [] : holes(f))) { this.slabs.push({ x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1, f, top, b }); this.box(r.x0 - (r.x0 === b.x0 ? T0 : 0), f * SH - .2, r.z0 - (r.z0 === b.z0 ? T0 : 0), r.x1 + (r.x1 === b.x1 ? T0 : 0), f * SH, r.z1 + (r.z1 === b.z1 ? T0 : 0), 'concrete', 240, { slab: true, step: true }); }
    }
for (const [x0, z0, x1, z1, f] of MAP.beams || this.rings()) { this.box(x0, f * SH - .2, z0, x1, f * SH, z1, 'concrete', 240); this.slabs.push({ x0, z0, x1, z1, f, band: true }); } // ring beams where a tall hall has no floor to close the gap between wall panels
    const N = 10; this.steps = []; this.rails = [];
    for (const s of STAIRS) for (const f of s.fl) {
      const y = f * SH, d = s.run / N, rise = SH / 2 / N, xs = [[s.x0 + ST, s.mx - .1], [s.mx + .1, s.x1 - ST]], put = (x0, z0, x1, z1, top) => { this.steps.push(this.box(x0, f ? top - .24 : 0, Math.min(z0, z1), x1, top, Math.max(z0, z1), 'concrete', 240, { step: true })); };
      for (let i = 0; i < N; i++) { put(xs[0][0], s.q - s.end * d * i, xs[0][1], s.q - s.end * d * (i + 1), y + rise * (i + 1)); put(xs[1][0], s.q - s.end * d * i, xs[1][1], s.q - s.end * d * (i + 1), y + SH - rise * i); }
      const l = s.q - s.end * s.run; put(s.x0 + ST, l, s.x1 - ST, s.end > 0 ? s.z0 + ST : s.z1 - ST, y + SH / 2);
      const rail = (x0, y0, z0, x1, y1, z1) => this.box(x0, y0, Math.min(z0, z1), x1, y1, Math.max(z0, z1), 'metal', 1, { rail: true, prop: true });
      rail(s.mx - .1, y + .05, s.q, s.mx + .1, y + SH + 1, l); this.rails.push({ s, f }); if (f + 1 === s.top) rail(s.x0 + ST, y + SH, s.q - s.end * .1, s.mx + .1, y + SH + 1, s.q);
    }
for (const w of MAP.PARAPETS || []) { const y = w.fl * SH, b = w.a === 'H' ? this.box(w.s, y, w.f - T0, w.e, y + 1.05, w.f + T0, 'brick', 90) : this.box(w.f - T0, y, w.s, w.f + T0, y + 1.05, w.e, 'brick', 90); this.wallPieces.push({ b, a: 'P', out: 0, f: w.fl }); }
  }
  rings() { const o = []; for (const w of WALLS) if (w.out) for (const b of BLOCKS) { const t = hollowTo(b); if (t < 2 || w.fl >= t - 1 && w.fl) continue; const H_ = w.a === 'H', on = H_ ? (w.f === b.z0 || w.f === b.z1) && w.s < b.x1 && w.e > b.x0 : (w.f === b.x0 || w.f === b.x1) && w.s < b.z1 && w.e > b.z0; if (on) { const s = Math.max(w.s, H_ ? b.x0 : b.z0) - T0, e = Math.min(w.e, H_ ? b.x1 : b.z1) + T0; o.push(H_ ? [s, w.f - T0, e, w.f + T0, w.fl + 1] : [w.f - T0, s, w.f + T0, e, w.fl + 1]); } } return o; }
  prop(type, x, z, w, h, d, mat, pen) {
    const y = this.base; this.props.push({ type, x, y, z, w, h, d });
    this.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, mat, pen, { prop: true });
  }
  // A scanned model standing on the floor. The collision box comes from its real size.
  model(name, x, z, ry = 0, o = {}) {
    const [w, h, d, mat, pen] = SIZES[name], k = o.k || 1, c = Math.abs(Math.cos(ry)), q = Math.abs(Math.sin(ry)), W = (w * c + d * q) * k, D = (w * q + d * c) * k; const y = this.base; this.deco.push({ name, x, y, z, ry, k });
    if (h * k > .32 && !o.soft) this.box(x - W / 2 * .94, y, z - D / 2 * .94, x + W / 2 * .94, y + h * k, z + D / 2 * .94, o.mat || mat || 'wood', o.pen || pen || 14, { prop: true });
  }
  put(name, x, y, z, ry = 0, k = 1) { this.deco.push({ name, x, y: y + this.base, z, ry, k }); } // no collision: things on tables, walls and ceilings
  roomAt(x, z, y = 0) { const f = layerOf(y); for (const r of ROOMS) if (r.f === f && x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) return r; return null; }
  // Boxes sorted into 6 m squares, so collision and sight checks only look at what is nearby.
  bin() { const C = 6, W = this.bw = Math.ceil((YARD.x1 - YARD.x0) / C); this.bins = Array.from({ length: W * Math.ceil((YARD.z1 - YARD.z0) / C) }, () => []); this.boxes.forEach(b => { b.mk = 0; for (let j = Math.max(0, Math.floor((b.z0 - YARD.z0 - .6) / C)); j <= (b.z1 - YARD.z0 + .6) / C; j++) for (let i = Math.max(0, Math.floor((b.x0 - YARD.x0 - .6) / C)); i <= (b.x1 - YARD.x0 + .6) / C; i++) if (i < W) this.bins[j * W + i]?.push(b); }); this.mark = 0; }
  binAt(x, z) { return this.bins[Math.floor((z - YARD.z0) / 6) * this.bw + Math.floor((x - YARD.x0) / 6)] || this.boxes; }
  inside(x, z, y = 0) { for (const b of BLOCKS) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y < b.n * SH - .05) return true; return false; }
  ceilAt(x, z, f) { let t = 1e9; for (const b of BLOCKS) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.n > f) t = Math.min(t, hollowTo(b) > f ? hollowTo(b) : f + 1); return t * SH - .2; }
  isFloor(x, z, f) { if (!f) return true; if (wellAt(x, z)?.fl.includes(f - 1)) return false; for (const b of BLOCKS) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && (f < b.n && f >= hollowTo(b) || f === b.n && b.deck)) return true; return false; }
  // Height of the ground under someone whose feet are near y: a floor, a stair flight or a landing.
  floorAt(x, z, y = 0) { let best = 0; const s = wellAt(x, z), p = s && wellPart(s, x, z); if (s) for (const f of s.fl) { const h = f * SH + p.h; if (h <= y + .55 && h > best) best = h; } for (let f = 1; f < LV; f++) if (f * SH <= y + .55 && f * SH > best && this.isFloor(x, z, f)) best = f * SH; return best; }
  layer(x, z, y = 0) { const s = wellAt(x, z); return s && wellPart(s, x, z).k === 2 ? Math.max(0, Math.min(LV - 1, Math.ceil((y - .05) / SH) - 1)) : layerOf(y); }
  doorBox(d) {
    if (d.destroyed || d.angle > .6) return null;
    const l = d.angle > .12 ? DOOR_W * .62 : DOOR_W, h = DOOR_W / 2, o = { y0: d.y, y1: d.y + DOOR_H, mat: 'wood', pen: 9, door: d };
    return d.axis === 'H' ? { x0: d.x - h, x1: d.x - h + l, z0: d.z - .04, z1: d.z + .04, ...o } : { x0: d.x - .04, x1: d.x + .04, z0: d.z - h, z1: d.z - h + l, ...o };
  }
  refreshDoors() { this._db = this.doors.map(d => this.doorBox(d)).filter(Boolean); }
  static slab(b, ox, oy, oz, dx, dy, dz, max) {
    let t0 = 0, t1 = max, ax = -1;
    const f = (o, d, lo, hi, a) => {
      if (Math.abs(d) < 1e-9) return o >= lo && o <= hi;
      let u = (lo - o) / d, v = (hi - o) / d; if (u > v) { const t = u; u = v; v = t; }
      if (u > t0) { t0 = u; ax = a; } if (v < t1) t1 = v; return t0 <= t1;
    };
    if (!f(ox, dx, b.x0, b.x1, 0) || !f(oz, dz, b.z0, b.z1, 2) || !f(oy, dy, b.y0, b.y1, 1)) return null;
    return { t: t0, t1, ax };
  }
  ray(o, d, max, glass = true) {
    let best = null, bt = max;
    const test = b => {
      if (b.gone || b.rail || (!glass && b.mat === 'glass')) return;
      const h = Level.slab(b, o.x, o.y, o.z, d.x, d.y, d.z, 1e4);
      if (h && h.ax >= 0 && h.t < bt) { bt = h.t; best = { t: h.t, t1: h.t1, ax: h.ax, box: b }; }
    };
    for (const b of this.boxes) test(b);
    for (const b of this._db) test(b);
    if (d.y < 0 && -o.y / d.y < bt) { bt = -o.y / d.y; best = { t: bt, t1: bt, ax: 1, box: { mat: this.inside(o.x + d.x * bt, o.z + d.z * bt) ? 'concrete' : 'mud', pen: 999 } }; }
    return best;
  }
  los(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz); if (l < .01) return true;
    for (const s of this.smokes) {
      const t = Math.max(0, Math.min(1, ((s.x - a.x) * dx + (s.z - a.z) * dz) / (dx * dx + dz * dz + 1e-6)));
      if (Math.abs(a.y + dy * t - (s.y || 0) - 1) < 1.7 && Math.hypot(a.x + dx * t - s.x, a.z + dz * t - s.z) < s.r * .85) return false;
    }
    const X = dx / l, Yy = dy / l, Z = dz / l, ax = Math.min(a.x, b.x), bx = Math.max(a.x, b.x), az = Math.min(a.z, b.z), bz = Math.max(a.z, b.z);
    const ly = Math.min(a.y, b.y), hy = Math.max(a.y, b.y), m = ++this.mark, W = this.bw, i0 = Math.max(0, Math.floor((ax - YARD.x0) / 6)), i1 = Math.min(W - 1, Math.floor((bx - YARD.x0) / 6)), j0 = Math.max(0, Math.floor((az - YARD.z0) / 6)), j1 = Math.floor((bz - YARD.z0) / 6);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = this.bins[j * W + i]; if (q) for (const c of q) { if (c.mk === m) continue; c.mk = m; if (c.x0 <= bx && c.x1 >= ax && c.z0 <= bz && c.z1 >= az && c.y0 <= hy && c.y1 >= ly && !c.gone && !c.rail && c.mat !== 'glass' && Level.slab(c, a.x, a.y, a.z, X, Yy, Z, l)) return false; } }
    for (const c of this._db) if (Level.slab(c, a.x, a.y, a.z, X, Yy, Z, l)) return false;
    return true;
  }
  occlusion(a, b) { // number of walls between, for audio
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), f = layerOf(a.y), h = f * SH + 1.5; let n = Math.abs(f - layerOf(b.y)) * 1.5; if (l < .1) return n;
    const t = c => { if (!c.gone && c.y1 > h + .2 && c.y0 < h && !c.prop && Level.slab(c, a.x, h, a.z, dx / l, 0, dz / l, l)) n++; };
    this.boxes.forEach(t); this._db.forEach(t); return n;
  }
  collide(p, r) { // push a circle out of all solid boxes at its height
    const Y = p.y || 0, f = b => {
      if (b.gone || b.y0 > Y + 1.5 || b.y1 <= Y + (b.step ? .5 : .04)) return;
      const cx = Math.max(b.x0, Math.min(b.x1, p.x)), cz = Math.max(b.z0, Math.min(b.z1, p.z)), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) return;
      if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (r - d) / d; p.x += dx * k; p.z += dz * k; return; }
      const l = p.x - b.x0, R = b.x1 - p.x, u = p.z - b.z0, D = b.z1 - p.z, m = Math.min(l, R, u, D);
      if (m === l) p.x = b.x0 - r; else if (m === R) p.x = b.x1 + r; else if (m === u) p.z = b.z0 - r; else p.z = b.z1 + r;
    };
    for (let i = 0; i < 2; i++) { this.binAt(p.x, p.z).forEach(f); this._db.forEach(f); }
  }
  // ---------- navigation: 0.5 m grid A* ----------
  buildNav() {
    this.refreshDoors();
    const C = this.cs = .5; this.nw = Math.round((YARD.x1 - YARD.x0) / C); this.nh = Math.round((YARD.z1 - YARD.z0) / C);
    const M = this.np = this.nw * this.nh, N = M * LV; this.kind = new Uint8Array(M); this.cy = new Float32Array(N); this.walk = new Uint8Array(N); this.gc = new Float32Array(N); this.par = new Int32Array(N); this.stamp = new Int32Array(N); this.done = new Int32Array(N); this.run = 0;
    for (let f = 0; f < LV; f++) for (let j = 0; j < this.nh; j++) for (let i = 0; i < this.nw; i++) {
      const x = YARD.x0 + (i + .5) * C, z = YARD.z0 + (j + .5) * C, w = wellAt(x, z), n = f * M + j * this.nw + i; let ok = 1, y = f * SH; if (w) { const q = wellPart(w, x, z); this.kind[j * this.nw + i] = q.k; if (!w.fl.includes(f)) continue; y += q.h; } else if (f && !this.isFloor(x, z, f)) continue; this.cy[n] = y;
      for (const b of this.binAt(x, z)) {
        if (b.y0 > y + 1.5 || b.y1 <= y + (b.step ? .5 : .04)) continue;
        const dx = x - Math.max(b.x0, Math.min(b.x1, x)), dz = z - Math.max(b.z0, Math.min(b.z1, z));
        if (dx * dx + dz * dz < .09) { ok = 0; break; }
      }
      this.walk[n] = ok;
    }
    this.reach();
  }
  // Pockets that furniture has closed off are not walkable, so nobody is ever placed in one.
  reach() {
    const M = this.np, W = this.nw, seen = new Uint8Array(this.walk.length), e = ENTRIES[0], q = [this.nearest(e.x, e.z)]; seen[q[0]] = 1;
    while (q.length) { const c = q.pop(), p = c % M, kc = this.kind[p]; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = p % W + di; if (i < 0 || i >= W) continue; const t = p + di + dj * W; if (t < 0 || t >= M) continue; let n = c + di + dj * W; const kn = this.kind[t]; if (kc === 2 && !kn) n += M; else if (!kc && kn === 2) n -= M; if (n < 0 || n >= seen.length || seen[n] || !this.walk[n]) continue; seen[n] = 1; q.push(n); } }
    this.lost = 0; for (let n = 0; n < seen.length; n++) if (this.walk[n] && !seen[n]) { this.walk[n] = 0; this.lost++; }
  }
  plane(x, z) { const i = Math.floor((x - YARD.x0) / this.cs), j = Math.floor((z - YARD.z0) / this.cs); return i < 0 || j < 0 || i >= this.nw || j >= this.nh ? -1 : j * this.nw + i; }
  cell(x, z, y = 0) { const c = this.plane(x, z); return c < 0 ? -1 : c + this.layer(x, z, y) * this.np; }
  cpos(c) { const p = c % this.np; return { x: YARD.x0 + (p % this.nw + .5) * this.cs, y: this.cy[c], z: YARD.z0 + (Math.floor(p / this.nw) + .5) * this.cs }; }
  nearest(x, z, y = 0) {
    const c = this.cell(x, z, y); if (c >= 0 && this.walk[c]) return c;
    let b = -1, bd = 1e9; const rm = this.roomAt(x, z, y), f = this.layer(x, z, y);
    for (let r = 1; r < 9 && bd > 50; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      const px = x + di * this.cs, pz = z + dj * this.cs, q = this.plane(px, pz), k = q < 0 ? -1 : q + f * this.np; if (k < 0 || !this.walk[k]) continue;
      const g = this.cpos(k), d = di * di + dj * dj + (this.roomAt(g.x, g.z, g.y) === rm ? 0 : 500); if (d < bd) { bd = d; b = k; }
    }
    return b;
  }
  free(x, z, y = 0) { const c = this.cell(x, z, y); return c >= 0 && !!this.walk[c]; }
  // Straight walk between two cells of the same storey, never cutting across a stairwell edge.
  clearLine(a, b) { const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(l / .15), f = a.f * this.np; let k = this.kind[this.plane(a.x, a.z)]; for (let i = 1; i <= n; i++) { const c = this.plane(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n), q = this.kind[c]; if (!this.walk[c + f] || q !== k && q + k === 2 && q * k === 0) return false; k = q; } return true; }
  path(A, B) {
    const M = this.np, s = this.nearest(A.x, A.z, A.y), g = this.nearest(B.x, B.z, B.y); if (s < 0 || g < 0) return null; if (s === g) return [this.cpos(g)];
    const run = ++this.run, W = this.nw, gp = g % M, gx = gp % W, gz = (gp / W) | 0, heap = [], hf = [];
    const push = (c, f) => { let i = heap.length; heap.push(c); hf.push(f); while (i) { const p = (i - 1) >> 1; if (hf[p] <= f) break; heap[i] = heap[p]; hf[i] = hf[p]; i = p; } heap[i] = c; hf[i] = f; };
    const pop = () => {
      const t = heap[0], c = heap.pop(), f = hf.pop(), n = heap.length;
      if (n) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= n) break; if (k + 1 < n && hf[k + 1] < hf[k]) k++; if (hf[k] >= f) break; heap[i] = heap[k]; hf[i] = hf[k]; i = k; } heap[i] = c; hf[i] = f; }
      return t;
    };
    const h = c => { c %= M; const dx = Math.abs(c % W - gx), dz = Math.abs(((c / W) | 0) - gz); return Math.max(dx, dz) + .414 * Math.min(dx, dz); };
    this.gc[s] = 0; this.stamp[s] = run; this.par[s] = -1; push(s, h(s)); let found = false;
    while (heap.length) {
      const c = pop(); if (c === g) { found = true; break; } if (this.done[c] === run) continue; this.done[c] = run; const p = c % M, kc = this.kind[p];
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const i = p % W + di; if (i < 0 || i >= W) continue;
        const q = p + di + dj * W; if (q < 0 || q >= M) continue; let n = c + di + dj * W; const kn = this.kind[q];
        if (kn !== kc) { if (di && dj) continue; if (kc === 2 && !kn) n += M; else if (!kc && kn === 2) n -= M; } // the top of flight B belongs to the next storey
        if (n < 0 || n >= this.walk.length || !this.walk[n]) continue;
        if (di && dj && (!this.walk[c + di] || !this.walk[c + dj * W])) continue;
        const ng = this.gc[c] + (di && dj ? 1.414 : 1);
        if (this.stamp[n] !== run || ng < this.gc[n]) { this.stamp[n] = run; this.gc[n] = ng; this.par[n] = c; push(n, ng + h(n)); }
      }
    }
    if (!found) return null;
    const pts = []; for (let c = g; c >= 0; c = this.par[c]) { const q = this.cpos(c); q.f = (c / M) | 0; pts.push(q); } pts.reverse();
    const out = []; let i = 0;
    while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 24); while (j > i + 1 && (pts[i].f !== pts[j].f || !this.clearLine(pts[i], pts[j]))) j--; out.push(pts[j]); i = j; }
    return out;
  }
  doorBetween(a, b) { // nearest closed door crossing the segment
    let best = null, bd = 1e9; const near = d => { const q = Math.hypot(d.x - a.x, d.z - a.z); if (q < bd) { bd = q; best = d; } };
    for (const d of this.doors) {
      if (d.destroyed || d.angle > .6 || Math.abs(d.y - (a.y || 0)) > 1.6) continue; const h = DOOR_W / 2 + .1;
      if (d.axis === 'H') { if ((a.z - d.z) * (b.z - d.z) > 0) continue; const t = (d.z - a.z) / (b.z - a.z || 1e-6); if (Math.abs(a.x + (b.x - a.x) * t - d.x) < h) near(d); }
      else { if ((a.x - d.x) * (b.x - d.x) > 0) continue; const t = (d.x - a.x) / (b.x - a.x || 1e-6); if (Math.abs(a.z + (b.z - a.z) * t - d.z) < h) near(d); }
    }
    return best;
  }
  roomPoints(r, n) {
    const m = 1.1, c = [[r.x0 + m, r.z0 + m], [r.x1 - m, r.z1 - m], [r.x1 - m, r.z0 + m], [r.x0 + m, r.z1 - m], [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2]];
    const o = []; for (let i = 0; i < n; i++) { const [x, z] = c[i % 5], k = this.nearest(x, z, r.f * SH); if (k >= 0) o.push(this.cpos(k)); } return o;
  }
  randomPoint(r) {
    const y = (r.f || 0) * SH;
    for (let i = 0; i < 60; i++) { const x = r.x0 + .7 + this.rand() * (r.x1 - r.x0 - 1.4), z = r.z0 + .7 + this.rand() * (r.z1 - r.z0 - 1.4); if (this.free(x, z, y) && (!r.id || this.roomAt(x, z, y) === r)) return { x, y, z }; }
    return this.cpos(this.nearest((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, y));
  }
  // ---------- light grid: one layer per storey, baked per lamp with 2D shadows, resummed on power/door change ----------
  initLight() {
    const S = this.ls = .25; this.lw = Math.round((YARD.x1 - YARD.x0) / S); this.lh = Math.round((YARD.z1 - YARD.z0) / S);
    const M = this.lp = this.lw * this.lh, N = M * LV, W = this.lw; this.lightData = new Uint8Array(N * 4); this.lum = new Float32Array(N); this.sum = new Float32Array(N * 5); this.dirData = new Uint8Array(N * 4); this.ao = new Float32Array(N).fill(1); this.in8 = new Uint8Array(N);
    const cl = (v, m) => Math.max(0, Math.min(m, Math.round(v))), rect = (b, p) => ({ i0: cl((b.x0 - p - YARD.x0) / S, W - 1), i1: cl((b.x1 + p - YARD.x0) / S, W - 1), j0: cl((b.z0 - p - YARD.z0) / S, this.lh - 1), j1: cl((b.z1 + p - YARD.z0) / S, this.lh - 1) });
    this.regs = [[{ i0: 0, j0: 0, i1: W - 1, j1: this.lh - 1 }], ...[1, 2].map(f => { const o = BUILDINGS.filter(b => BLOCKS.some(k => k.b === b.id && k.n >= f)).map(b => rect(b, 3)); return o; })]; // the only places anything stands that high
    this.sources = LAMPS.map(l => ({ ...l, y: l.hy || l.f * SH + (l.yard ? 4.6 : 2.7) }));
    LAMPS.forEach((l, i) => { if (l.yard) this.sources.push({ ...l, y: 4.6, f: 1, i: l.i * .8, link: i }); if (l.bay) this.sources.push({ ...l, y: l.hy, f: 0, i: l.i * .55, link: i }); });
    for (const w of this.windows) if (w.ext) this.sources.push({ x: w.x - (w.axis === 'V' ? w.out * .45 : 0), z: w.z - (w.axis === 'H' ? w.out * .45 : 0), y: w.y + 1.7, f: w.f, r: 5, i: .16, c: [.45, .65, 1], powered: false });
    for (let n = 0; n < N; n++) { const p = n * 4; this.lightData[p + 3] = 255; this.dirData[p] = this.dirData[p + 1] = 128; for (let k = 0; k < 3; k++) this.lightData[p + k] = Math.sqrt(.066 * [.6, .85, 1.25][k] / 2.5) * 255; }
    for (let f = 0; f < LV; f++) for (const R of this.regs[f]) for (let j = R.j0; j <= R.j1; j++) for (let i = R.i0; i <= R.i1; i++) {
      const x = YARD.x0 + (i + .5) * S, z = YARD.z0 + (j + .5) * S, y = f * SH, n = f * M + j * W + i; let m = 1; this.in8[n] = this.inside(x, z, y) ? 1 : 0;
      for (const b of this.binAt(x, z)) { if (b.slab || b.rail || b.step || b.y0 > y + .3 || b.y1 < y + .1) continue; const d = Math.hypot(x - Math.max(b.x0, Math.min(b.x1, x)), z - Math.max(b.z0, Math.min(b.z1, z))); if (d < m) m = d; }
      this.ao[n] = .38 + .62 * Math.min(1, m / .8);
    }
    this.sources.forEach(s => this.bakeLamp(s)); this.sumLight();
  }
  bakeLamp(s) {
    const S = this.ls, cl = (v, m) => Math.max(0, Math.min(m, v)), Y = s.f * SH + (s.yard && s.f ? 1.2 : 1.6);
    const i0 = cl(Math.floor((s.x - s.r - YARD.x0) / S), this.lw - 1), i1 = cl(Math.ceil((s.x + s.r - YARD.x0) / S), this.lw - 1), j0 = cl(Math.floor((s.z - s.r - YARD.z0) / S), this.lh - 1), j1 = cl(Math.ceil((s.z + s.r - YARD.z0) / S), this.lh - 1);
    s.i0 = i0; s.j0 = j0; s.w = i1 - i0 + 1; s.h = j1 - j0 + 1; const buf = s.buf = new Float32Array(s.w * s.h);
    const near = [...this.boxes, ...this._db].filter(b => !b.gone && !b.rail && !b.step && b.mat !== 'glass' && b.y0 < Y && b.y1 > Y && b.x0 < s.x + s.r && b.x1 > s.x - s.r && b.z0 < s.z + s.r && b.z1 > s.z - s.r);
    let last = null; const blocks = (c, ox, oz, dx, dz) => { let t0 = 0, t1 = 1; if (dx > 1e-9 || dx < -1e-9) { const u = (c.x0 - ox) / dx, v = (c.x1 - ox) / dx; if (u < v) { t0 = u > 0 ? u : 0; t1 = v < 1 ? v : 1; } else { t0 = v > 0 ? v : 0; t1 = u < 1 ? u : 1; } if (t0 > t1) return false; } else if (ox < c.x0 || ox > c.x1) return false; if (dz > 1e-9 || dz < -1e-9) { const u = (c.z0 - oz) / dz, v = (c.z1 - oz) / dz, a = u < v ? u : v, b = u < v ? v : u; if (a > t0) t0 = a; if (b < t1) t1 = b; return t0 <= t1; } return oz >= c.z0 && oz <= c.z1; };
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const x = YARD.x0 + (i + i0 + .5) * S, z = YARD.z0 + (j + j0 + .5) * S, dd = Math.hypot(x - s.x, z - s.z); if (dd > s.r) continue;
      let v = 0;
      for (const [a, b] of [[-.16, -.1], [.14, -.14], [.1, .15], [-.12, .14]]) {
        const ox = s.x + a, oz = s.z + b, dx = x - ox, dz = z - oz; let hit = false;
        if (last && blocks(last, ox, oz, dx, dz)) continue; // the box that shaded the previous cell usually shades this one too
        for (const c of near) if (blocks(c, ox, oz, dx, dz)) { last = c; hit = true; break; }
        if (!hit) v += .25;
      }
      const f = 1 - dd / s.r; buf[j * s.w + i] = v * s.i * f * f * (6 / (4 + dd * dd * .35));
    }
  }
  rebakeNear(x, z, y = 0) { this.refreshDoors(); for (const s of this.sources) if (s.f === layerOf(y) && Math.hypot(s.x - x, s.z - z) < s.r) this.bakeLamp(s); this.sumLight(); }
  // Adds up the lamps. "area" limits the work to a rectangle of cells on one storey, so a door swinging costs almost nothing.
  sumLight(level = this.power ? 1 : 0, area = null) { if (area) this.sumArea(level, area, area.f || 0); else for (let f = 0; f < LV; f++) for (const R of this.regs[f]) this.sumArea(level, R, f); }
  sumArea(level, A, f) {
    const W = this.lw, a = this.sum, S = this.ls, O = f * this.lp;
    for (let j = A.j0; j <= A.j1; j++) for (let i = A.i0; i <= A.i1; i++) { const n = O + j * W + i, o = n * 5, q = this.in8[n] ? .019 : .066; a[o] = q * .6; a[o + 1] = q * .85; a[o + 2] = q * 1.25; a[o + 3] = a[o + 4] = 0; }
    for (const s of this.sources) {
      if (s.f !== f) continue; const k = s.dead || s.link != null && this.sources[s.link].dead ? 0 : s.powered ? level : 1; if (k <= 0) continue; const i0 = Math.max(A.i0, s.i0), i1 = Math.min(A.i1, s.i0 + s.w - 1), j0 = Math.max(A.j0, s.j0), j1 = Math.min(A.j1, s.j0 + s.h - 1), r = s.c[0], g = s.c[1], b = s.c[2];
      for (let j = j0; j <= j1; j++) { const dz = s.z - (YARD.z0 + (j + .5) * S); for (let i = i0; i <= i1; i++) { const v = s.buf[(j - s.j0) * s.w + i - s.i0] * k; if (!v) continue; const o = (O + j * W + i) * 5; a[o] += v * r; a[o + 1] += v * g; a[o + 2] += v * b; a[o + 3] += v * (s.x - (YARD.x0 + (i + .5) * S)); a[o + 4] += v * dz; } }
    }
    const L8 = this.lightData, D8 = this.dirData, R = Math.sqrt;
    for (let j = A.j0; j <= A.j1; j++) for (let i = A.i0; i <= A.i1; i++) {
      const n = O + j * W + i, o = n * 5, p = n * 4, l = (a[o] + a[o + 1] + a[o + 2]) / 3; for (let k = 0; k < 3; k++) L8[p + k] = Math.min(255, R(a[o + k] / 2.5) * 255);
      L8[p + 3] = this.ao[n] * 255; this.lum[n] = l; const d = l * 14 + .001; D8[p] = 128 + Math.max(-1, Math.min(1, a[o + 3] / d)) * 127; D8[p + 1] = 128 + Math.max(-1, Math.min(1, a[o + 4] / d)) * 127; D8[p + 2] = Math.min(1, Math.max(0, (l - .03) * 12)) * 255; D8[p + 3] = 255;
    }
    this.lightDirty = true;
  }
  lightAt(x, z, y = 0) { const i = Math.floor((x - YARD.x0) / this.ls), j = Math.floor((z - YARD.z0) / this.ls); return i < 0 || j < 0 || i >= this.lw || j >= this.lh ? 0 : this.lum[layerOf(y) * this.lp + j * this.lw + i]; }
}

// Model footprints in metres (width, height, depth, material, stopping power), generated by tools/props.py.
export const SIZES = {'Barrel_01': [0.56, 0.88, 0.56, 'metal', 25], 'Barrel_02': [0.49, 0.88, 0.49, 'metal', 25], 'SchoolChair_01': [0.57, 1.01, 0.68, 'wood', 14], 'Sofa_01': [1.57, 0.8, 0.66, 'sack', 10], 'Television_01': [0.6, 0.46, 0.47, 'wood', 14], 'WetFloorSign_01': [0.3, 0.63, 0.36, 'wood', 14], 'WoodenTable_02': [0.57, 0.79, 0.57, 'wood', 14], 'WoodenTable_03': [1.33, 0.83, 0.57, 'wood', 14], 'barrel_03': [0.63, 0.93, 0.64, 'metal', 25], 'binder_notebook': [0.58, 0.03, 0.2, 'wood', 14], 'bolt_cutters_01': [0.15, 0.8, 0.04, 'wood', 14], 'book_encyclopedia_set_01': [0.55, 0.24, 0.16, 'wood', 14], 'brass_pot_01': [0.3, 0.29, 0.3, 'wood', 14], 'cardboard_box_01': [0.39, 0.34, 0.52, 'sack', 10], 'ceiling_fan': [1.46, 0.52, 1.46, 'wood', 14], 'cement_bag': [0.46, 0.18, 0.7, 'sack', 10], 'classic_laptop': [0.41, 0.34, 0.3, 'wood', 14], 'clipboard': [0.23, 0.04, 0.34, 'wood', 14], 'concrete_road_barrier': [1.54, 0.83, 0.64, 'wood', 14], 'covered_car': [1.79, 1.41, 4.38, 'metal', 25], 'drawer_cabinet': [1.14, 1.88, 0.49, 'metal', 25], 'electric_stove': [0.5, 0.86, 0.65, 'metal', 25], 'exterior_aircon_unit': [1.8, 0.93, 0.38, 'wood', 14], 'fire_alarm': [0.1, 0.14, 0.03, 'wood', 14], 'folding_wooden_stool': [0.53, 0.44, 0.55, 'wood', 14], 'hand_truck': [0.59, 1.4, 0.69, 'metal', 25], 'hanging_industrial_lamp': [0.56, 1.35, 0.57, 'metal', 25], 'hanging_picture_frame_01': [0.59, 0.84, 0.02, 'wood', 14], 'industrial_storage_cart': [1.61, 1.38, 1.11, 'metal', 25], 'korean_fire_extinguisher_01': [0.28, 0.66, 0.37, 'wood', 14], 'medical_box': [0.52, 0.1, 0.35, 'wood', 14], 'medical_tape': [0.05, 0.03, 0.05, 'wood', 14], 'metal_jerrycan': [0.35, 0.46, 0.17, 'metal', 25], 'metal_office_desk': [2.0, 0.79, 0.95, 'metal', 25], 'metal_tool_chest': [0.69, 0.65, 0.41, 'metal', 25], 'metal_toolbox': [0.4, 0.31, 0.27, 'metal', 25], 'metal_trash_can': [1.78, 0.91, 0.56, 'metal', 25], 'mounted_fluorescent_lights': [0.91, 0.04, 0.64, 'wood', 14], 'old_tyre': [0.6, 0.6, 0.17, 'sack', 10], 'painted_wooden_cabinet': [1.2, 1.18, 0.62, 'wood', 14], 'painted_wooden_chair_01': [0.43, 0.96, 0.54, 'wood', 14], 'painted_wooden_shelves': [0.51, 1.12, 0.37, 'wood', 14], 'plastic_crate_01': [0.3, 0.26, 0.41, 'wood', 14], 'plastic_jerrycan': [0.27, 0.32, 0.34, 'metal', 25], 'plastic_monobloc_chair_01': [0.64, 0.88, 0.63, 'wood', 14], 'pliers': [0.05, 0.18, 0.02, 'wood', 14], 'portable_generator': [0.82, 0.58, 0.56, 'metal', 25], 'power_box_01': [0.46, 0.5, 0.4, 'metal', 25], 'propane_tank': [0.34, 0.55, 0.34, 'metal', 25], 'security_camera_01': [0.17, 0.29, 0.55, 'wood', 14], 'steel_frame_shelves_01': [1.1, 2.14, 0.5, 'metal', 25], 'steel_frame_shelves_03': [2.35, 2.31, 0.72, 'metal', 25], 'street_lamp_01': [0.7, 3.87, 0.38, 'metal', 25], 'tool_cart': [1.28, 0.96, 0.75, 'metal', 25], 'trashbag': [0.53, 0.57, 0.46, 'sack', 10], 'utility_box_01': [0.52, 1.12, 0.43, 'metal', 25], 'vintage_day_bed': [1.97, 1.13, 0.86, 'sack', 10], 'vintage_microwave': [0.59, 0.29, 0.41, 'wood', 14], 'vintage_telephone_wall_clock': [0.34, 0.5, 0.19, 'wood', 14], 'wall_clock': [0.32, 0.32, 0.05, 'wood', 14], 'wheelchair_01': [0.82, 1.1, 1.09, 'wood', 14], 'wooden_broom': [0.49, 1.45, 0.11, 'wood', 14], 'wooden_bucket_01': [0.37, 0.55, 0.34, 'wood', 14], 'wooden_crate_01': [0.82, 0.35, 0.41, 'wood', 14], 'wooden_crate_02': [0.53, 0.46, 1.17, 'wood', 14], 'wooden_ladder': [0.96, 1.34, 0.5, 'wood', 14], 'wooden_military_crate': [1.24, 0.46, 0.52, 'wood', 14], 'wooden_picnic_table': [2.24, 0.75, 3.02, 'wood', 14], 'worn_metal_rack': [0.92, 1.9, 0.6, 'metal', 25], 'boombox': [0.72, 0.47, 0.19, 'wood', 14], 'can_rusted': [0.12, 0.15, 0.12, 'metal', 25], 'cigarette_pack': [0.06, 0.1, 0.03, 'wood', 14], 'compost_bags': [1.83, 0.71, 0.93, 'sack', 10], 'dry_branches_medium_01': [1.06, 0.34, 1.3, 'wood', 14], 'fern_02': [1.97, 0.43, 1.72, 'wood', 14], 'industrial_wall_lamp': [0.27, 0.43, 0.14, 'metal', 25], 'jug_01': [0.28, 0.21, 0.17, 'wood', 14], 'lifebuoy': [0.78, 0.84, 0.16, 'wood', 14], 'metal_jug': [0.2, 0.29, 0.19, 'metal', 25], 'metal_stool_01': [0.35, 0.88, 0.35, 'metal', 25], 'modular_industrial_pipes_01': [1.42, 1.96, 0.31, 'wood', 14], 'moon_rock_02': [0.25, 0.2, 0.25, 'wood', 14], 'oil_tin': [0.12, 0.2, 0.15, 'wood', 14], 'painted_wooden_bench': [1.16, 0.89, 0.5, 'wood', 14], 'painted_wooden_stool': [0.38, 0.58, 0.41, 'wood', 14], 'planter_pot_clay': [0.27, 0.22, 0.26, 'wood', 14], 'plastic_bottle_gallon': [0.17, 0.27, 0.13, 'wood', 14], 'plastic_crate_02': [0.51, 0.25, 0.41, 'wood', 14], 'pot_enamel_01': [0.26, 0.18, 0.18, 'wood', 14], 'potted_plant_04': [0.17, 0.27, 0.19, 'wood', 14], 'rubber_boots': [0.89, 0.37, 0.27, 'wood', 14], 'russian_food_cans_01': [0.14, 0.09, 0.05, 'metal', 25], 'rusted_wheel_rim_01': [0.4, 0.16, 0.4, 'metal', 25], 'shrub_sorrel_01': [0.35, 0.06, 0.15, 'wood', 14], 'small_lpg_tank': [0.41, 0.64, 0.41, 'metal', 25], 'vintage_electric_kettle': [0.32, 0.31, 0.25, 'metal', 25], 'water_manhole_cover': [0.69, 0.07, 0.69, 'metal', 25], 'wicker_basket_02': [0.35, 0.2, 0.25, 'wood', 14], 'wooden_bookshelf_worn': [1.37, 2.06, 0.58, 'wood', 14], 'wooden_bucket_02': [0.61, 0.35, 0.62, 'wood', 14]};
