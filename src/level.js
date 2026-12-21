// Meghna Jute Mill No. 4 - level data, collision, raycasts, navigation, light grid.
export const H = 3.4, BW = 44, BD = 30, DOOR_W = 1.2, DOOR_H = 2.1;
export const YARD = { x0: -14, z0: -14, x1: 58, z1: 44 };
export const ROOMS = [
  { id: 'office', name: "Manager's Office", x0: 0, z0: 0, x1: 9, z1: 11 },
  { id: 'records', name: 'Records', x0: 9, z0: 0, x1: 16, z1: 11 },
  { id: 'canteen', name: 'Canteen', x0: 16, z0: 0, x1: 27, z1: 11 },
  { id: 'dorm', name: 'Dormitory', x0: 27, z0: 0, x1: 36, z1: 11 },
  { id: 'gen', name: 'Generator', x0: 36, z0: 0, x1: 44, z1: 11 },
  { id: 'corr', name: 'Corridor', x0: 0, z0: 11, x1: 44, z1: 14 },
  { id: 'guard', name: 'Guard Room', x0: 0, z0: 14, x1: 12, z1: 20 },
  { id: 'loading', name: 'Loading Bay', x0: 0, z0: 20, x1: 12, z1: 30 },
  { id: 'loom', name: 'Loom Hall', x0: 12, z0: 14, x1: 32, z1: 30 },
  { id: 'dye', name: 'Dye Room', x0: 32, z0: 14, x1: 44, z1: 22 },
  { id: 'bale', name: 'Bale Store', x0: 32, z0: 22, x1: 44, z1: 30 },
];
export const ENTRIES = [
  { id: 'west', name: 'West loading door', x: -6, z: 25, yaw: -Math.PI / 2 },
  { id: 'south', name: 'South loom door', x: 22, z: 37, yaw: 0 },
  { id: 'east', name: 'East bale door', x: 50, z: 26, yaw: Math.PI / 2 },
  { id: 'north', name: 'Canteen back door', x: 21, z: -7, yaw: Math.PI },
  { id: 'corr', name: 'Corridor west end', x: -6, z: 12.5, yaw: -Math.PI / 2 },
];
// axis H = wall runs along x at fixed z; V = runs along z at fixed x.
const WALLS = [
  { a: 'H', f: 0, s: 0, e: 44, out: -1, d: [21], w: [4, 12.5, 25, 31, 34, 40] },
  { a: 'H', f: 30, s: 0, e: 44, out: 1, d: [22], w: [4, 8, 15, 18.5, 26, 29, 38] },
  { a: 'V', f: 0, s: 0, e: 30, out: -1, d: [12.5, 25], w: [5, 17, 28] },
  { a: 'V', f: 44, s: 0, e: 30, out: 1, d: [26], w: [5, 12.5, 18] },
  { a: 'H', f: 11, s: 0, e: 44, d: [5, 12, 22, 32, 40], w: [18.5, 25] },
  { a: 'H', f: 14, s: 0, e: 44, d: [4, 16, 28, 40], w: [20, 24] },
  { a: 'V', f: 9, s: 0, e: 11, d: [4], w: [] },
  { a: 'V', f: 16, s: 0, e: 11, d: [], w: [] },
  { a: 'V', f: 27, s: 0, e: 11, d: [5], w: [] },
  { a: 'V', f: 36, s: 0, e: 11, d: [3], w: [] },
  { a: 'V', f: 12, s: 14, e: 30, d: [25], w: [17] },
  { a: 'V', f: 32, s: 14, e: 30, d: [18, 27], w: [] },
  { a: 'H', f: 20, s: 0, e: 12, d: [6], w: [] },
  { a: 'H', f: 22, s: 32, e: 44, d: [38], w: [] },
];
const L = (x, z, r = 8, i = 1, c = [1, .84, .6]) => ({ x, z, r, i, c, powered: true });
const Y = (x, z, i = .5) => ({ ...L(x, z, 13, i, [1, .6, .28]), yard: true });
export const LAMPS = [
  L(4.5, 5.5, 8, 1), L(12.5, 5, 7, .7), L(19, 4, 8, .9), L(24, 7.5, 8, .9), L(31.5, 5.5, 8, .65, [1, .6, .35]),
  L(40, 5, 7, .8, [.75, .95, 1]), L(3, 12.5, 7, .55), L(14, 12.5, 7, .55), L(24, 12.5, 7, .55), L(36, 12.5, 7, .55),
  L(6, 17, 7, .9), L(6, 25.5, 9, .9), L(16, 18, 9, .85), L(28, 18, 9, .85), L(16, 26.5, 9, .85), L(28, 26.5, 9, .3),
  L(38, 18, 8, .8, [.6, 1, .8]), L(38, 26, 8, .6), Y(-7, 22), Y(15, 37), Y(51, 23), Y(17, -7, .4),
];

export class Level {
  constructor(rand = Math.random) {
    this.rand = rand; this.boxes = []; this.doors = []; this.windows = []; this.wallPieces = []; this.props = [];
    this.smokes = []; this.power = true;
    this.build(); this.buildNav(); this.initLight();
  }
  box(x0, y0, z0, x1, y1, z1, mat, pen, extra) {
    const b = Object.assign({ x0, y0, z0, x1, y1, z1, mat, pen }, extra); this.boxes.push(b); return b;
  }
  build() {
    const T = .12;
    for (const w of WALLS) {
      const ops = [...w.d.map(p => ({ p, k: 'd', hw: DOOR_W / 2 })), ...w.w.map(p => ({ p, k: 'w', hw: .7 }))].sort((a, b) => a.p - b.p);
      const seg = (s, e, y0, y1) => {
        if (e - s < .01) return;
        const mat = w.out ? 'brick' : 'plaster', pen = w.out ? 90 : 45;
        const b = w.a === 'H' ? this.box(s, y0, w.f - T, e, y1, w.f + T, mat, pen) : this.box(w.f - T, y0, s, w.f + T, y1, e, mat, pen);
        this.wallPieces.push({ b, a: w.a, out: w.out || 0 });
      };
      let c = w.a === 'H' ? w.s : w.s + T; const end = w.a === 'H' ? w.e : w.e - T;
      for (const o of ops) {
        seg(c, o.p - o.hw, 0, H); c = o.p + o.hw;
        const x = w.a === 'H' ? o.p : w.f, z = w.a === 'H' ? w.f : o.p;
        if (o.k === 'd') {
          seg(o.p - o.hw, o.p + o.hw, DOOR_H, H);
          this.doors.push({ id: this.doors.length, x, z, axis: w.a, ext: !!w.out, angle: 0, target: 0, sgn: 1, locked: false, wire: null, destroyed: false, hp: 100, charge: null });
        } else {
          seg(o.p - o.hw, o.p + o.hw, 0, 1); seg(o.p - o.hw, o.p + o.hw, DOOR_H, H);
          const g = w.a === 'H' ? this.box(o.p - .7, 1, w.f - .02, o.p + .7, DOOR_H, w.f + .02, 'glass', 1) : this.box(w.f - .02, 1, o.p - .7, w.f + .02, DOOR_H, o.p + .7, 'glass', 1);
          this.windows.push({ x, z, axis: w.a, ext: !!w.out, out: w.out || 0, box: g });
        }
      }
      seg(c, end, 0, H);
    }
    this.furnish();
    const Y = YARD; // compound wall
    for (const b of [[Y.x0, Y.z0, Y.x1, Y.z0 + .4], [Y.x0, Y.z1 - .4, Y.x1, Y.z1], [Y.x0, Y.z0, Y.x0 + .4, Y.z1], [Y.x1 - .4, Y.z0, Y.x1, Y.z1]])
      this.wallPieces.push({ b: this.box(b[0], 0, b[1], b[2], 2.8, b[3], 'brick', 90), a: 'Y', out: 0 });
  }
  prop(type, x, z, w, h, d, mat, pen) {
    this.props.push({ type, x, z, w, h, d });
    this.box(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, mat, pen, { prop: true });
  }
  furnish() {
    const P = this.prop.bind(this), r = this.rand;
    const bales = (x, z, w, h, d) => P('bales', x, z, w, h, d, 'sack', 70), crate = (x, z, s) => P('crate', x, z, s, s, s, 'wood', 22);
    for (const lx of [16, 22, 28]) for (const lz of [17.8, 20.9, 24, 27.1]) {
      if (lx === 22 && lz === 27.1) continue;
      if (r() < .16) bales(lx, lz, 2.2, 1.5, 1.2); else P('loom', lx, lz, 3, 1.45, 1.3, 'metal', 40);
    }
    bales(34, 24.2, 2.2, 2.2, 1.6); bales(41.8, 23.6, 3.2, 2.2, 1.6); bales(36.2, 28.6, 3.2, 1.5, 1.4); bales(40.4, 28.6, 2.2, 1.5, 1.4); bales(37.4, 25.4, 1.8, 1.5, 1.3);
    bales(2.4, 21.4, 3.2, 1.5, 1.4); bales(9.6, 28.6, 3.2, 1.5, 1.4); crate(5, 23.6, 1.2); crate(9.4, 22, 1.4); crate(3, 28.4, 1.2); P('cart', 7, 26.6, 1.2, .8, 1.8, 'metal', 14);
    P('desk', 8.6, 16, 1.8, .8, .8, 'wood', 14); P('locker', 1, 19.4, 1.6, 1.9, .5, 'metal', 14); P('locker', 10.8, 19.4, 1.6, 1.9, .5, 'metal', 14); P('table', 3.4, 17.2, 1.4, .8, 1, 'wood', 12);
    P('desk', 3.2, 4.2, 2.2, .8, 1, 'wood', 14); P('shelf', 8.5, 8, .5, 2.1, 2.4, 'wood', 14); P('shelf', 2, 10.5, 2.4, 2.1, .5, 'wood', 14); P('sofa', 6.4, 1, 2.2, .8, .9, 'sack', 12);
    for (const z of [2.2, 5.6, 8.2]) P('shelf', 13.6, z, 3, 2.1, .55, 'wood', 16);
    for (const [x, z] of [[18.8, 3], [18.8, 8], [23.8, 3], [24, 7.4]]) P('table', x, z, 2, .8, 1, 'wood', 12);
    P('counter', 16.7, 5.4, .8, 1.05, 2.4, 'wood', 20);
    for (const [x, z] of [[34.9, 6], [34.9, 9.2], [28.2, 9.5], [30, 9.5]]) P('bed', x, z, 1, .55, 2, 'sack', 12);
    P('locker', 30, .5, 2, 1.9, .5, 'metal', 14);
    P('generator', 40, 5.2, 2.8, 1.6, 1.4, 'metal', 70); P('barrels', 37.2, 10, 1.5, 1, .8, 'metal', 25); P('breaker', 43.7, 8, .3, 2, .9, 'metal', 20);
    for (const [x, z] of [[34.6, 16], [37.6, 16.6], [41.6, 19.6]]) P('vat', x, z, 1.8, 1.15, 1.8, 'metal', 50); P('barrels', 34, 21.2, 2.2, 1, .8, 'metal', 25);
    P('crate', 9, 13.4, .9, .9, .8, 'wood', 20); P('barrels', 20, 11.6, 1.5, 1, .8, 'metal', 25); P('locker', 34.5, 13.6, 1.6, 1.9, .5, 'metal', 14);
    P('truck', -8.5, 31, 2.4, 2.4, 5.6, 'metal', 45); P('truck', 52, 15, 2.4, 2.4, 5.6, 'metal', 45); P('barrels', 48, 29.2, 1.5, 1, .8, 'metal', 25);
    bales(-4.5, 19.5, 2.2, 1.5, 1.4); bales(26.5, 34.5, 3.2, 1.5, 1.4); bales(15.6, -3.5, 2.2, 1.5, 1.4); crate(17.5, 34, 1.4); crate(24.8, -4, 1.4);
    this.breaker = { x: 43.4, z: 8 }; this.gen = { x: 40, z: 5.2 };
  }
  roomAt(x, z) { for (const r of ROOMS) if (x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) return r; return null; }
  inside(x, z) { return x > 0 && x < BW && z > 0 && z < BD; }
  doorBox(d) {
    if (d.destroyed || d.angle > .6) return null;
    const l = d.angle > .12 ? DOOR_W * .62 : DOOR_W, h = DOOR_W / 2, o = { y0: 0, y1: DOOR_H, mat: 'wood', pen: 9, door: d };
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
      if (b.gone || (!glass && b.mat === 'glass')) return;
      const h = Level.slab(b, o.x, o.y, o.z, d.x, d.y, d.z, 1e4);
      if (h && h.ax >= 0 && h.t < bt) { bt = h.t; best = { t: h.t, t1: h.t1, ax: h.ax, box: b }; }
    };
    for (const b of this.boxes) test(b);
    for (const b of this._db) test(b);
    if (d.y < 0 && -o.y / d.y < bt) { bt = -o.y / d.y; best = { t: bt, t1: bt, ax: 1, box: { mat: this.inside(o.x + d.x * bt, o.z + d.z * bt) ? 'concrete' : 'mud', pen: 999 } }; }
    if (d.y > 0 && this.inside(o.x, o.z) && (H - o.y) / d.y < bt) { bt = (H - o.y) / d.y; best = { t: bt, t1: bt, ax: 1, box: { mat: 'metal', pen: 999 } }; }
    return best;
  }
  los(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz); if (l < .01) return true;
    for (const s of this.smokes) {
      const t = Math.max(0, Math.min(1, ((s.x - a.x) * dx + (s.z - a.z) * dz) / (dx * dx + dz * dz + 1e-6)));
      if (Math.hypot(a.x + dx * t - s.x, a.z + dz * t - s.z) < s.r * .85) return false;
    }
    const X = dx / l, Yy = dy / l, Z = dz / l, ax = Math.min(a.x, b.x), bx = Math.max(a.x, b.x), az = Math.min(a.z, b.z), bz = Math.max(a.z, b.z);
    for (const c of this.boxes) if (c.x0 <= bx && c.x1 >= ax && c.z0 <= bz && c.z1 >= az && !c.gone && c.mat !== 'glass' && Level.slab(c, a.x, a.y, a.z, X, Yy, Z, l)) return false;
    for (const c of this._db) if (Level.slab(c, a.x, a.y, a.z, X, Yy, Z, l)) return false;
    return true;
  }
  occlusion(a, b) { // number of walls between, for audio
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); if (l < .1) return 0; let n = 0;
    const t = c => { if (!c.gone && c.y1 > 1.7 && c.y0 < 1.5 && !c.prop && Level.slab(c, a.x, 1.5, a.z, dx / l, 0, dz / l, l)) n++; };
    this.boxes.forEach(t); this._db.forEach(t); return n;
  }
  collide(p, r) { // push a circle out of all solid boxes
    const f = b => {
      if (b.gone || b.y0 > 1.5) return;
      const cx = Math.max(b.x0, Math.min(b.x1, p.x)), cz = Math.max(b.z0, Math.min(b.z1, p.z)), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) return;
      if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (r - d) / d; p.x += dx * k; p.z += dz * k; return; }
      const l = p.x - b.x0, R = b.x1 - p.x, u = p.z - b.z0, D = b.z1 - p.z, m = Math.min(l, R, u, D);
      if (m === l) p.x = b.x0 - r; else if (m === R) p.x = b.x1 + r; else if (m === u) p.z = b.z0 - r; else p.z = b.z1 + r;
    };
    for (let i = 0; i < 2; i++) { this.boxes.forEach(f); this._db.forEach(f); }
  }
  // ---------- navigation: 0.5 m grid A* ----------
  buildNav() {
    this.refreshDoors();
    const C = this.cs = .5; this.nw = Math.round((YARD.x1 - YARD.x0) / C); this.nh = Math.round((YARD.z1 - YARD.z0) / C);
    const N = this.nw * this.nh; this.walk = new Uint8Array(N); this.gc = new Float32Array(N); this.par = new Int32Array(N); this.stamp = new Int32Array(N); this.done = new Int32Array(N); this.run = 0;
    for (let j = 0; j < this.nh; j++) for (let i = 0; i < this.nw; i++) {
      const x = YARD.x0 + (i + .5) * C, z = YARD.z0 + (j + .5) * C; let ok = 1;
      for (const b of this.boxes) {
        if (b.y0 > 1.5) continue;
        const dx = x - Math.max(b.x0, Math.min(b.x1, x)), dz = z - Math.max(b.z0, Math.min(b.z1, z));
        if (dx * dx + dz * dz < .09) { ok = 0; break; }
      }
      this.walk[j * this.nw + i] = ok;
    }
  }
  cell(x, z) { const i = Math.floor((x - YARD.x0) / this.cs), j = Math.floor((z - YARD.z0) / this.cs); return i < 0 || j < 0 || i >= this.nw || j >= this.nh ? -1 : j * this.nw + i; }
  cpos(c) { return { x: YARD.x0 + (c % this.nw + .5) * this.cs, z: YARD.z0 + (Math.floor(c / this.nw) + .5) * this.cs }; }
  nearest(x, z) {
    const c = this.cell(x, z); if (c >= 0 && this.walk[c]) return c;
    let b = -1, bd = 1e9; const rm = this.roomAt(x, z);
    for (let r = 1; r < 9 && bd > 50; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      const px = x + di * this.cs, pz = z + dj * this.cs, k = this.cell(px, pz); if (k < 0 || !this.walk[k]) continue;
      const q = this.cpos(k), d = di * di + dj * dj + (this.roomAt(q.x, q.z) === rm ? 0 : 500); if (d < bd) { bd = d; b = k; }
    }
    return b;
  }
  free(x, z) { const c = this.cell(x, z); return c >= 0 && !!this.walk[c]; }
  clearLine(a, b) { const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(l / .15); for (let i = 1; i < n; i++) if (!this.free(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; }
  path(ax, az, bx, bz) {
    const s = this.nearest(ax, az), g = this.nearest(bx, bz); if (s < 0 || g < 0) return null; if (s === g) return [this.cpos(g)];
    const run = ++this.run, W = this.nw, gx = g % W, gz = (g / W) | 0, heap = [], hf = [];
    const push = (c, f) => { let i = heap.length; heap.push(c); hf.push(f); while (i) { const p = (i - 1) >> 1; if (hf[p] <= f) break; heap[i] = heap[p]; hf[i] = hf[p]; i = p; } heap[i] = c; hf[i] = f; };
    const pop = () => {
      const t = heap[0], c = heap.pop(), f = hf.pop(), n = heap.length;
      if (n) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= n) break; if (k + 1 < n && hf[k + 1] < hf[k]) k++; if (hf[k] >= f) break; heap[i] = heap[k]; hf[i] = hf[k]; i = k; } heap[i] = c; hf[i] = f; }
      return t;
    };
    const h = c => { const dx = Math.abs(c % W - gx), dz = Math.abs(((c / W) | 0) - gz); return Math.max(dx, dz) + .414 * Math.min(dx, dz); };
    this.gc[s] = 0; this.stamp[s] = run; this.par[s] = -1; push(s, h(s)); let found = false;
    while (heap.length) {
      const c = pop(); if (c === g) { found = true; break; } if (this.done[c] === run) continue; this.done[c] = run;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const i = c % W + di; if (i < 0 || i >= W) continue;
        const n = c + di + dj * W; if (n < 0 || n >= this.walk.length || !this.walk[n]) continue;
        if (di && dj && (!this.walk[c + di] || !this.walk[c + dj * W])) continue;
        const ng = this.gc[c] + (di && dj ? 1.414 : 1);
        if (this.stamp[n] !== run || ng < this.gc[n]) { this.stamp[n] = run; this.gc[n] = ng; this.par[n] = c; push(n, ng + h(n)); }
      }
    }
    if (!found) return null;
    const pts = []; for (let c = g; c >= 0; c = this.par[c]) pts.push(this.cpos(c)); pts.reverse();
    const out = []; let i = 0;
    while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 24); while (j > i + 1 && !this.clearLine(pts[i], pts[j])) j--; out.push(pts[j]); i = j; }
    return out;
  }
  doorBetween(a, b) { // nearest closed door crossing the segment
    let best = null, bd = 1e9; const near = d => { const q = Math.hypot(d.x - a.x, d.z - a.z); if (q < bd) { bd = q; best = d; } };
    for (const d of this.doors) {
      if (d.destroyed || d.angle > .6) continue; const h = DOOR_W / 2 + .1;
      if (d.axis === 'H') { if ((a.z - d.z) * (b.z - d.z) > 0) continue; const t = (d.z - a.z) / (b.z - a.z || 1e-6); if (Math.abs(a.x + (b.x - a.x) * t - d.x) < h) near(d); }
      else { if ((a.x - d.x) * (b.x - d.x) > 0) continue; const t = (d.x - a.x) / (b.x - a.x || 1e-6); if (Math.abs(a.z + (b.z - a.z) * t - d.z) < h) near(d); }
    }
    return best;
  }
  roomPoints(r, n) {
    const m = 1.1, c = [[r.x0 + m, r.z0 + m], [r.x1 - m, r.z1 - m], [r.x1 - m, r.z0 + m], [r.x0 + m, r.z1 - m], [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2]];
    const o = []; for (let i = 0; i < n; i++) { const [x, z] = c[i % 5], k = this.nearest(x, z); if (k >= 0) o.push(this.cpos(k)); } return o;
  }
  randomPoint(r) {
    for (let i = 0; i < 60; i++) { const x = r.x0 + .7 + this.rand() * (r.x1 - r.x0 - 1.4), z = r.z0 + .7 + this.rand() * (r.z1 - r.z0 - 1.4); if (this.free(x, z)) return { x, z }; }
    return this.cpos(this.nearest((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2));
  }
  // ---------- light grid: baked per lamp with 2D shadows, resummed on power/door change ----------
  initLight() {
    const S = this.ls = .25; this.lw = Math.round((YARD.x1 - YARD.x0) / S); this.lh = Math.round((YARD.z1 - YARD.z0) / S);
    const N = this.lw * this.lh; this.lightData = new Uint8Array(N * 4); this.lum = new Float32Array(N); this.ao = new Float32Array(N);
    this.sources = LAMPS.map(l => ({ ...l }));
    for (const w of this.windows) if (w.ext) this.sources.push({ x: w.x - (w.axis === 'V' ? w.out * .45 : 0), z: w.z - (w.axis === 'H' ? w.out * .45 : 0), r: 5, i: .16, c: [.45, .65, 1], powered: false });
    for (let j = 0; j < this.lh; j++) for (let i = 0; i < this.lw; i++) {
      const x = YARD.x0 + (i + .5) * S, z = YARD.z0 + (j + .5) * S; let m = 1;
      for (const b of this.boxes) {
        if (b.y0 > .3 || b.x0 > x + 1 || b.x1 < x - 1 || b.z0 > z + 1 || b.z1 < z - 1) continue;
        m = Math.min(m, Math.hypot(x - Math.max(b.x0, Math.min(b.x1, x)), z - Math.max(b.z0, Math.min(b.z1, z))));
      }
      this.ao[j * this.lw + i] = .38 + .62 * Math.min(1, m / .8);
    }
    this.sources.forEach(s => this.bakeLamp(s)); this.sumLight();
  }
  bakeLamp(s) {
    const S = this.ls, cl = (v, m) => Math.max(0, Math.min(m, v));
    const i0 = cl(Math.floor((s.x - s.r - YARD.x0) / S), this.lw - 1), i1 = cl(Math.ceil((s.x + s.r - YARD.x0) / S), this.lw - 1), j0 = cl(Math.floor((s.z - s.r - YARD.z0) / S), this.lh - 1), j1 = cl(Math.ceil((s.z + s.r - YARD.z0) / S), this.lh - 1);
    s.i0 = i0; s.j0 = j0; s.w = i1 - i0 + 1; s.h = j1 - j0 + 1; const buf = s.buf = new Float32Array(s.w * s.h);
    const near = [...this.boxes, ...this._db].filter(b => !b.gone && b.mat !== 'glass' && b.y0 < 1.6 && b.y1 > 1.6 && b.x0 < s.x + s.r && b.x1 > s.x - s.r && b.z0 < s.z + s.r && b.z1 > s.z - s.r);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const x = YARD.x0 + (i + i0 + .5) * S, z = YARD.z0 + (j + j0 + .5) * S, dd = Math.hypot(x - s.x, z - s.z); if (dd > s.r) continue;
      let v = 0;
      for (const [a, b] of [[-.16, -.1], [.14, -.14], [.1, .15], [-.12, .14]]) {
        const ox = s.x + a, oz = s.z + b, dx = x - ox, dz = z - oz, l = Math.hypot(dx, dz) || 1e-3; let hit = false;
        for (const c of near) if (Level.slab(c, ox, 1.6, oz, dx / l, 0, dz / l, l)) { hit = true; break; }
        if (!hit) v += .25;
      }
      const f = 1 - dd / s.r; buf[j * s.w + i] = v * s.i * f * f * (6 / (4 + dd * dd * .35));
    }
  }
  rebakeNear(x, z) { this.refreshDoors(); for (const s of this.sources) if (Math.hypot(s.x - x, s.z - z) < s.r) this.bakeLamp(s); this.sumLight(); }
  sumLight(level = this.power ? 1 : 0) {
    const N = this.lw * this.lh, a = new Float32Array(N * 3), S = this.ls;
    for (let j = 0; j < this.lh; j++) for (let i = 0; i < this.lw; i++) {
      const o = (j * this.lw + i) * 3, q = this.inside(YARD.x0 + (i + .5) * S, YARD.z0 + (j + .5) * S) ? .011 : .05;
      a[o] = q * .6; a[o + 1] = q * .85; a[o + 2] = q * 1.25;
    }
    for (const s of this.sources) {
      const k = s.powered ? level : 1; if (k <= 0) continue;
      for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const v = s.buf[j * s.w + i] * k; if (!v) continue; const o = ((j + s.j0) * this.lw + i + s.i0) * 3; a[o] += v * s.c[0]; a[o + 1] += v * s.c[1]; a[o + 2] += v * s.c[2]; }
    }
    for (let i = 0; i < N; i++) {
      const o = i * 3, p = i * 4; for (let k = 0; k < 3; k++) this.lightData[p + k] = Math.min(255, Math.sqrt(a[o + k] / 2.5) * 255);
      this.lightData[p + 3] = this.ao[i] * 255; this.lum[i] = (a[o] + a[o + 1] + a[o + 2]) / 3;
    }
    this.lightDirty = true;
  }
  lightAt(x, z) { const i = Math.floor((x - YARD.x0) / this.ls), j = Math.floor((z - YARD.z0) / this.ls); return i < 0 || j < 0 || i >= this.lw || j >= this.lh ? 0 : this.lum[j * this.lw + i]; }
}
