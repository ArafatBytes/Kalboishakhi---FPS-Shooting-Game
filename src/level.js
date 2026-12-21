// Meghna Jute Mill No. 4 and its compound - level data, collision, raycasts, navigation, light grid.
// Heights: every storey is SH tall (ceiling at H, then a slab). Positions carry y, the height of the feet.
export const H = 3.4, SH = 3.6, LV = 3, DOOR_W = 1.2, DOOR_H = 2.1;
export const YARD = { x0: -20, z0: -18, x1: 96, z1: 62 };
export const BUILDINGS = [
  { id: 'mill', name: 'Mill', x0: 0, z0: 0, x1: 44, z1: 30 },
  { id: 'godown', name: 'Godown', x0: 58, z0: 0, x1: 86, z1: 24 },
  { id: 'quarters', name: "Workers' quarters", x0: 58, z0: 34, x1: 86, z1: 48 },
  { id: 'admin', name: 'Admin block', x0: 4, z0: 42, x1: 36, z1: 54 },
];
// Solid volumes, n storeys tall. A hollow one has no floor between its storeys.
export const BLOCKS = [
  { x0: 0, z0: 0, x1: 44, z1: 14, n: 2, b: 'mill' }, { x0: 0, z0: 14, x1: 12, z1: 30, n: 1, b: 'mill' }, { x0: 12, z0: 14, x1: 32, z1: 30, n: 2, b: 'mill', hollow: true }, { x0: 32, z0: 14, x1: 44, z1: 30, n: 1, b: 'mill' },
  { x0: 58, z0: 0, x1: 86, z1: 24, n: 1, b: 'godown' }, { x0: 58, z0: 34, x1: 86, z1: 48, n: 3, b: 'quarters' }, { x0: 4, z0: 42, x1: 36, z1: 54, n: 2, b: 'admin', deck: true }, { x0: 32.6, z0: 48, x1: 36, z1: 54, n: 3, b: 'admin' },
];
// Dog-leg staircases. "end" is the side with the arrival strip; flight A climbs on the low-x side, flight B returns on the other.
const ST = .12, STRIP = 1.42, LAND = 1.37;
export const STAIRS = [
  { id: 'sw', name: 'West stairs', x0: 5.9, z0: 5.3, x1: 9, z1: 11, end: 1, fl: [0] }, { id: 'se', name: 'East stairs', x0: 32.9, z0: 5.3, x1: 36, z1: 11, end: 1, fl: [0] },
  { id: 'sq', name: 'Quarters stairs', x0: 82.8, z0: 34, x1: 86, z1: 40, end: 1, fl: [0, 1] }, { id: 'sd', name: 'Admin stairs', x0: 32.6, z0: 48, x1: 36, z1: 54, end: -1, fl: [0, 1] },
].map(s => { const up = s.end > 0, L = s.z1 - s.z0; return { ...s, top: Math.max(...s.fl) + 1, mx: (s.x0 + s.x1) / 2, h0: up ? s.z0 : s.z0 + STRIP, h1: up ? s.z1 - STRIP : s.z1, run: L - STRIP - LAND, q: up ? s.z1 - STRIP : s.z0 + STRIP }; });
const wellAt = (x, z) => { for (const s of STAIRS) if (x > s.x0 && x < s.x1 && z > s.h0 && z < s.h1) return s; return null; };
// Which part of a well: 1 = flight A or the half landing, 2 = flight B.
const wellPart = (s, x, z) => { const d = (s.q - z) * s.end; return d >= s.run ? { k: 1, h: SH / 2 } : x < s.mx ? { k: 1, h: d / s.run * SH / 2 } : { k: 2, h: SH - d / s.run * SH / 2 }; };
export const layerOf = (y = 0) => Math.max(0, Math.min(LV - 1, Math.floor((y + .15) / SH)));
// Takes the rectangles in "cut" out of a rectangle.
export function carve(r, cut) { let out = [r]; for (const c of cut) out = out.flatMap(q => { if (c.x0 >= q.x1 || c.x1 <= q.x0 || c.z0 >= q.z1 || c.z1 <= q.z0) return [q]; const o = [], a = Math.max(q.x0, c.x0), b = Math.min(q.x1, c.x1); if (q.x0 < a) o.push({ ...q, x1: a }); if (q.x1 > b) o.push({ ...q, x0: b }); if (q.z0 < c.z0) o.push({ ...q, x0: a, x1: b, z1: c.z0 }); if (q.z1 > c.z1) o.push({ ...q, x0: a, x1: b, z0: c.z1 }); return o; }); return out; }
const F = (f, a) => a.map(([id, name, x0, z0, x1, z1, o]) => ({ id, name, x0, z0, x1, z1, f, ...o }));
export const ROOMS = [
  ...STAIRS.flatMap(s => Array.from({ length: s.top + 1 }, (_, f) => ({ id: s.id + f, name: s.name, x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1, f, hall: true, stair: s }))),
  { id: 'office', name: "Manager's Office", x0: 0, z0: 0, x1: 9, z1: 11 },
  { id: 'records', name: 'Records', x0: 9, z0: 0, x1: 16, z1: 11 },
  { id: 'canteen', name: 'Canteen', x0: 16, z0: 0, x1: 27, z1: 11 },
  { id: 'dorm', name: 'Dormitory', x0: 27, z0: 0, x1: 36, z1: 11 },
  { id: 'gen', name: 'Generator', x0: 36, z0: 0, x1: 44, z1: 11 },
  { id: 'corr', name: 'Corridor', x0: 0, z0: 11, x1: 44, z1: 14, hall: true },
  { id: 'guard', name: 'Guard Room', x0: 0, z0: 14, x1: 12, z1: 20 },
  { id: 'loading', name: 'Loading Bay', x0: 0, z0: 20, x1: 12, z1: 30 },
  { id: 'loom', name: 'Loom Hall', x0: 12, z0: 14, x1: 32, z1: 30 },
  { id: 'dye', name: 'Dye Room', x0: 32, z0: 14, x1: 44, z1: 22 },
  { id: 'bale', name: 'Bale Store', x0: 32, z0: 22, x1: 44, z1: 30 },
  { id: 'godown', name: 'Godown', x0: 58, z0: 0, x1: 76, z1: 24 },
  { id: 'packing', name: 'Packing', x0: 76, z0: 0, x1: 86, z1: 10 },
  { id: 'weigh', name: 'Weigh Office', x0: 76, z0: 10, x1: 86, z1: 17 },
  { id: 'tools', name: 'Tool Store', x0: 76, z0: 17, x1: 86, z1: 24 },
  { id: 'qhall', name: 'Quarters Hall', x0: 58, z0: 40, x1: 86, z1: 42.5, hall: true },
  { id: 'bunka', name: 'Bunk Room A', x0: 58, z0: 34, x1: 67, z1: 40 },
  { id: 'bunkb', name: 'Bunk Room B', x0: 67, z0: 34, x1: 76, z1: 40 },
  { id: 'wash', name: 'Washroom', x0: 76, z0: 34, x1: 82.8, z1: 40, wet: true },
  { id: 'mess', name: 'Mess', x0: 58, z0: 42.5, x1: 70, z1: 48 },
  { id: 'common', name: 'Common Room', x0: 70, z0: 42.5, x1: 79, z1: 48 },
  { id: 'care', name: 'Caretaker', x0: 79, z0: 42.5, x1: 86, z1: 48 },
  { id: 'recep', name: 'Reception', x0: 4, z0: 42, x1: 14, z1: 54 },
  { id: 'clinic', name: 'Clinic', x0: 14, z0: 42, x1: 24, z1: 48, wet: true },
  { id: 'accounts', name: 'Accounts', x0: 24, z0: 42, x1: 36, z1: 48 },
  { id: 'meeting', name: 'Meeting Room', x0: 14, z0: 48, x1: 25, z1: 54 },
  { id: 'switch', name: 'Switch Room', x0: 25, z0: 48, x1: 32.6, z1: 54 },
  ...F(1, [['corr1', 'Upper corridor', 0, 11, 44, 14, { hall: true }], ['director', "Director's Office", 0, 0, 9, 11], ['archive', 'Archive', 9, 0, 16, 11], ['drawing', 'Drawing Office', 16, 0, 27, 11], ['flat', 'Staff Flat', 27, 0, 36, 11], ['tank', 'Pump Room', 36, 0, 44, 11],
    ['qhall1', 'First-floor hall', 58, 40, 86, 42.5, { hall: true }], ['fam1', 'Family Room 1', 58, 34, 67, 40], ['fam2', 'Family Room 2', 67, 34, 76, 40], ['bath1', 'Bathroom', 76, 34, 82.8, 40, { wet: true }], ['school', 'Night School', 58, 42.5, 70, 48], ['union', 'Union Office', 70, 42.5, 79, 48], ['linen', 'Linen Store', 79, 42.5, 86, 48],
    ['conf', 'Conference Hall', 4, 42, 18, 54], ['ledger', 'Ledger Office', 18, 42, 27, 48], ['lobby', 'Upper Lobby', 27, 42, 36, 48, { hall: true }], ['comp', 'Computer Room', 18, 48, 32.6, 54]]),
  ...F(2, [['qhall2', 'Second-floor hall', 58, 40, 86, 42.5, { hall: true }], ['bunkc', 'Bunk Room C', 58, 34, 67, 40], ['bunkd', 'Bunk Room D', 67, 34, 76, 40], ['bath2', 'Upper Bathroom', 76, 34, 82.8, 40, { wet: true }], ['club', 'Carrom Club', 58, 42.5, 70, 48], ['loft', 'Drying Loft', 70, 42.5, 79, 48], ['den', 'Hideout', 79, 42.5, 86, 48], ['roof', 'Rooftop', 4, 42, 36, 54, { open: true, hall: true }]]),
];
for (const r of ROOMS) r.f ??= 0;
export const ENTRIES = [
  { id: 'west', name: 'West loading door', x: -6, z: 25, yaw: -Math.PI / 2 },
  { id: 'south', name: 'South loom door', x: 22, z: 37, yaw: 0 },
  { id: 'east', name: 'East bale door', x: 50, z: 26, yaw: Math.PI / 2 },
  { id: 'north', name: 'Canteen back door', x: 21, z: -7, yaw: Math.PI },
  { id: 'corr', name: 'Corridor west end', x: -6, z: 12.5, yaw: -Math.PI / 2 },
  { id: 'godown', name: 'Godown west door', x: 53.5, z: 8, yaw: -Math.PI / 2 },
  { id: 'back', name: 'Godown rear door', x: 91, z: 13.5, yaw: Math.PI / 2 },
  { id: 'quarters', name: 'Quarters hall door', x: 53.5, z: 41.2, yaw: -Math.PI / 2 },
  { id: 'admin', name: 'Admin front door', x: 9, z: 38, yaw: Math.PI },
];
// axis H = wall runs along x at fixed z; V = runs along z at fixed x.
const WALLS = [
  { a: 'H', f: 0, s: 0, e: 44, out: -1, d: [21], w: [4, 12.5, 25, 31, 34, 40] },
  { a: 'H', f: 30, s: 0, e: 44, out: 1, d: [22], w: [4, 8, 15, 18.5, 26, 29, 38] },
  { a: 'V', f: 0, s: 0, e: 30, out: -1, d: [12.5, 25], w: [5, 17, 28] },
  { a: 'V', f: 44, s: 0, e: 30, out: 1, d: [26], w: [5, 12.5, 18] },
  { a: 'H', f: 11, s: 0, e: 44, d: [5, 12, 22, 32, 40], w: [18.5, 25], o: [7.45, 34.45] },
  { a: 'H', f: 14, s: 0, e: 44, d: [4, 16, 28, 40], w: [20, 24] },
  { a: 'V', f: 9, s: 0, e: 11, d: [4], w: [] },
  { a: 'V', f: 16, s: 0, e: 11, d: [], w: [] },
  { a: 'V', f: 27, s: 0, e: 11, d: [5], w: [] },
  { a: 'V', f: 36, s: 0, e: 11, d: [3], w: [] },
  { a: 'V', f: 12, s: 14, e: 30, d: [25], w: [17] },
  { a: 'V', f: 32, s: 14, e: 30, d: [18, 27], w: [] },
  { a: 'H', f: 20, s: 0, e: 12, d: [6], w: [] },
  { a: 'H', f: 22, s: 32, e: 44, d: [38], w: [] },
  ...[0, 1].flatMap(fl => [{ a: 'V', f: 5.9, s: 5.3, e: 11 }, { a: 'H', f: 5.3, s: 5.9, e: 9 }, { a: 'V', f: 32.9, s: 5.3, e: 11 }, { a: 'H', f: 5.3, s: 32.9, e: 36 }].map(w => ({ ...w, fl, d: [], w: [] }))),
  // godown
  { a: 'H', f: 0, s: 58, e: 86, out: -1, d: [66], w: [61.5, 71, 80] }, { a: 'H', f: 24, s: 58, e: 86, out: 1, d: [64], w: [70, 82.5] },
  { a: 'V', f: 58, s: 0, e: 24, out: -1, d: [8, 18.5], w: [13] }, { a: 'V', f: 86, s: 0, e: 24, out: 1, d: [13.5], w: [5, 20.5] },
  { a: 'V', f: 76, s: 0, e: 24, d: [5, 20.5], w: [13.5] }, { a: 'H', f: 10, s: 76, e: 86, d: [82], w: [] }, { a: 'H', f: 17, s: 76, e: 86, d: [79], w: [] },
  // quarters
  { a: 'H', f: 34, s: 58, e: 86, out: -1, d: [], w: [62.5, 71.5, 79] }, { a: 'H', f: 48, s: 58, e: 86, out: 1, d: [65], w: [61, 74.5, 82.5] },
  { a: 'V', f: 58, s: 34, e: 48, out: -1, d: [41.25], w: [37] }, { a: 'V', f: 86, s: 34, e: 48, out: 1, d: [41.25], w: [] },
  { a: 'H', f: 40, s: 58, e: 86, d: [62, 71, 80], w: [], o: [84.4] }, { a: 'H', f: 42.5, s: 58, e: 86, d: [63, 75, 82], w: [] },
  { a: 'V', f: 67, s: 34, e: 40, d: [], w: [] }, { a: 'V', f: 76, s: 34, e: 40, d: [], w: [] }, { a: 'V', f: 70, s: 42.5, e: 48, d: [45.5], w: [] }, { a: 'V', f: 79, s: 42.5, e: 48, d: [], w: [] },
  // admin block
  { a: 'H', f: 42, s: 4, e: 36, out: -1, d: [9], w: [5.8, 12, 19, 27, 33] }, { a: 'H', f: 54, s: 4, e: 36, out: 1, d: [19], w: [9, 29] },
  { a: 'V', f: 4, s: 42, e: 54, out: -1, d: [48], w: [45, 51] }, { a: 'V', f: 36, s: 42, e: 54, out: 1, d: [45], w: [] },
  { a: 'V', f: 14, s: 42, e: 54, d: [45, 51], w: [] }, { a: 'H', f: 48, s: 14, e: 36, d: [20, 30], w: [], o: [34.3] }, { a: 'V', f: 32.6, s: 48, e: 54, d: [], w: [] }, { a: 'V', f: 82.8, s: 34, e: 40, d: [], w: [] }, { a: 'V', f: 24, s: 42, e: 48, d: [45], w: [] }, { a: 'V', f: 25, s: 48, e: 54, d: [51], w: [] },
  // ---- upper storeys: fl is the floor number
  ...[
    { a: 'H', f: 0, s: 0, e: 44, out: -1, w: [4, 12.5, 19, 24, 30, 40] }, { a: 'V', f: 0, s: 0, e: 14, out: -1, w: [4, 12.5] }, { a: 'V', f: 44, s: 0, e: 14, out: 1, w: [5, 12.5] },
    { a: 'H', f: 14, s: 0, e: 44, out: 1, w: [4, 8.5, 15, 19, 23, 27, 30, 36, 41] }, { a: 'H', f: 11, s: 0, e: 44, d: [3.5, 12, 20, 30, 40], w: [24], o: [7.45, 34.45] },
    { a: 'V', f: 9, s: 0, e: 11, d: [3.5] }, { a: 'V', f: 16, s: 0, e: 11, d: [8] }, { a: 'V', f: 27, s: 0, e: 11, d: [3] }, { a: 'V', f: 36, s: 0, e: 11, d: [3] },
    { a: 'V', f: 12, s: 14, e: 30, out: -1, w: [18, 22, 26] }, { a: 'V', f: 32, s: 14, e: 30, out: 1, w: [18, 22, 26] }, { a: 'H', f: 30, s: 12, e: 32, out: 1, w: [15, 19, 23, 27, 30] },
    { a: 'H', f: 42, s: 4, e: 36, out: -1, w: [7, 11, 15, 22.5, 31] }, { a: 'H', f: 54, s: 4, e: 36, out: 1, w: [7, 11, 15, 21, 25, 29] }, { a: 'V', f: 4, s: 42, e: 54, out: -1, w: [45, 48, 51] }, { a: 'V', f: 36, s: 42, e: 54, out: 1, w: [45] },
    { a: 'V', f: 18, s: 42, e: 54, d: [45, 51] }, { a: 'H', f: 48, s: 18, e: 36, d: [22, 30], o: [34.3] }, { a: 'V', f: 27, s: 42, e: 48, d: [45] }, { a: 'V', f: 32.6, s: 48, e: 54 },
  ].map(w => ({ d: [], w: [], ...w, fl: 1 })),
  ...[1, 2].flatMap(fl => [
    { a: 'H', f: 34, s: 58, e: 86, out: -1, w: [60, 64.5, 69, 73.5, 79] }, { a: 'H', f: 48, s: 58, e: 86, out: 1, w: [61, 66, 72.5, 76.5, 82.5] }, { a: 'V', f: 58, s: 34, e: 48, out: -1, w: [37, 41.25, 45] }, { a: 'V', f: 86, s: 34, e: 48, out: 1, w: [41.25, 45.2] },
    { a: 'H', f: 40, s: 58, e: 86, d: fl > 1 ? [64, 69, 80] : [62, 72, 80], o: [84.4] }, { a: 'H', f: 42.5, s: 58, e: 86, d: fl > 1 ? [66, 74, 81] : [63, 75, 82] }, { a: 'V', f: 67, s: 34, e: 40, d: fl > 1 ? [37] : [] }, { a: 'V', f: 76, s: 34, e: 40 }, { a: 'V', f: 82.8, s: 34, e: 40 }, { a: 'V', f: 70, s: 42.5, e: 48, d: fl > 1 ? [] : [45.5] }, { a: 'V', f: 79, s: 42.5, e: 48, d: fl > 1 ? [45.5] : [] },
  ].map(w => ({ d: [], w: [], ...w, fl }))),
  { a: 'V', f: 32.6, s: 48, e: 54, out: -1, d: [], w: [], fl: 2 }, { a: 'H', f: 48, s: 32.6, e: 36, out: -1, d: [34.3], w: [], fl: 2 }, { a: 'V', f: 36, s: 48, e: 54, out: 1, d: [], w: [51], fl: 2 }, { a: 'H', f: 54, s: 32.6, e: 36, out: 1, d: [], w: [], fl: 2 },
];
for (const w of WALLS) { w.fl ??= 0; w.o ??= []; }
const T0 = .12, L = (x, z, r = 8, i = 1, c = [1, .84, .6]) => ({ x, z, r, i, c, f: 0, powered: true }), U = (f, x, z, r, i, c) => ({ ...L(x, z, r, i, c), f });
const Y = (x, z, i = .5) => ({ ...L(x, z, 13, i, [1, .6, .28]), yard: true });
export const LAMPS = [
  L(3.4, 5, 8, 1), L(12.5, 5, 7, .7), L(19, 4, 8, .9), L(24, 7.5, 8, .9), L(30, 5.5, 8, .65, [1, .6, .35]),
  L(40, 5, 7, .8, [.75, .95, 1]), L(3, 12.5, 7, .55), L(14, 12.5, 7, .55), L(24, 12.5, 7, .55), L(36, 12.5, 7, .55),
  L(6, 17, 7, .9), L(6, 25.5, 9, .9), L(16, 18, 9, .85), L(28, 18, 9, .85), L(16, 26.5, 9, .85), L(28, 26.5, 9, .3),
  L(38, 18, 8, .8, [.6, 1, .8]), L(38, 26, 8, .6), Y(-7, 22), Y(15, 36.5), Y(51, 23), Y(17, -7, .4),
  L(63, 5, 9, .9), L(71, 5, 9, .75), L(63, 12, 9, .85), L(71, 12, 9, .9), L(63, 19.5, 9, .7), L(71, 19.5, 9, .9), L(81, 5, 8, .95), L(81, 13.5, 7, .85, [.85, 1, .95]), L(81, 20.5, 7, .7),
  L(62, 41.25, 7, .6), L(72, 41.25, 7, .55), L(82, 41.25, 7, .6), L(62.5, 37, 7, .65, [1, .66, .38]), L(71.5, 37, 7, .6, [1, .66, .38]), L(79.4, 37, 7, .95, [.78, .95, 1]), L(64, 45.2, 8, .9), L(74.5, 45.2, 7, .8), L(82.5, 45.2, 6, .75, [1, .7, .42]),
  L(9, 45, 7, .85), L(9, 51, 7, .8), L(19, 45, 7, 1, [.82, .96, 1]), L(30, 45, 8, .85), L(19.5, 51, 7, .85), L(29, 51, 7, .7, [.7, .9, 1]),
  Y(49, 41, .55), Y(90, 10, .5), Y(90, 41, .5), Y(71, 29, .55), Y(40, 50, .5), Y(-6, 47, .45), Y(20, 58, .45),
  // stairwells, then the upper floors
  ...STAIRS.flatMap(s => Array.from({ length: s.top + 1 }, (_, f) => U(f, s.mx, s.end > 0 ? s.z1 - .8 : s.z0 + .8, 5.5, .62, [1, .78, .5]))),
  ...STAIRS.flatMap(s => s.fl.map(f => ({ ...U(f, s.mx, s.end > 0 ? s.z0 + .32 : s.z1 - .32, 5, .6, [1, .74, .46]), hy: f * SH + 4.1, wall: true }))),
  U(1, 3.2, 5, 8, 1, [1, .8, .55]), U(1, 12.5, 5.5, 7, .6), U(1, 19, 5.5, 8, .95, [.92, .97, 1]), U(1, 24.4, 5.5, 8, .9, [.92, .97, 1]), U(1, 30, 5.5, 8, .7, [1, .66, .4]), U(1, 38.6, 8, 8, .8, [.75, .95, 1]), U(1, 41.8, 2.6, 6, .55, [.75, .95, 1]), U(1, 6, 12.5, 7, .55), U(1, 17, 12.5, 7, .5), U(1, 28, 12.5, 7, .5), U(1, 40, 12.5, 7, .55),
  ...[[17, 18], [27, 18], [17, 26], [27, 26]].map(([x, z]) => ({ ...U(1, x, z, 11, .75, [1, .88, .66]), hy: 6.1, bay: true })),
  U(1, 62.5, 37, 7, .7, [1, .7, .42]), U(1, 71.5, 37, 7, .65, [1, .7, .42]), U(1, 79.4, 37, 7, .8, [.78, .95, 1]), U(1, 62, 41.25, 7, .5), U(1, 74, 41.25, 7, .5), U(1, 64, 45.2, 8, .95, [.92, .97, 1]), U(1, 74.5, 45.2, 7, .8), U(1, 82.5, 45.2, 6, .6),
  U(1, 8, 48, 9, .9), U(1, 14, 48, 9, .9), U(1, 22.5, 45, 7, .85), U(1, 31.5, 45, 7, .7), U(1, 22, 51, 7, .75, [.7, .9, 1]), U(1, 29, 51, 7, .7, [.7, .9, 1]),
  U(2, 62.5, 37, 7, .55, [1, .6, .34]), U(2, 71.5, 37, 7, .6, [1, .6, .34]), U(2, 79.4, 37, 7, .7, [.78, .95, 1]), U(2, 62, 41.25, 7, .45), U(2, 74, 41.25, 7, .45), U(2, 64, 45.2, 8, .9, [1, .8, .5]), U(2, 74.5, 45.2, 7, .5), U(2, 82.5, 45.2, 6, .7, [1, .5, .3]),
];

export class Level {
  constructor(rand = Math.random) {
    this.rand = rand; this.boxes = []; this.doors = []; this.windows = []; this.wallPieces = []; this.props = []; this.deco = [];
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
        if (o.k === 'o') seg(o.p - o.hw, o.p + o.hw, 2.4, H); else if (o.k === 'd') {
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
    this.storeys(); this.furnish();
    const Y = YARD; // compound wall
    for (const b of [[Y.x0, Y.z0, Y.x1, Y.z0 + .4], [Y.x0, Y.z1 - .4, Y.x1, Y.z1], [Y.x0, Y.z0, Y.x0 + .4, Y.z1], [Y.x1 - .4, Y.z0, Y.x1, Y.z1]])
      this.wallPieces.push({ b: this.box(b[0], 0, b[1], b[2], 2.8, b[3], 'brick', 90), a: 'Y', out: 0 });
  }
  // Floors, roofs, staircases and roof parapets.
  storeys() {
    this.slabs = []; const holes = f => STAIRS.filter(s => s.fl.includes(f - 1)).map(s => ({ x0: s.x0 + ST, x1: s.x1 - ST, z0: s.h0 + (s.end > 0 ? ST : 0), z1: s.h1 - (s.end > 0 ? 0 : ST) }));
    for (const b of BLOCKS) for (let f = 1; f <= b.n; f++) {
      if (b.hollow && f < b.n || b.b === 'admin' && b.n === 3 && f < 3) continue; const top = f === b.n;
      for (const r of carve(b, top && !b.deck ? [] : holes(f))) { this.slabs.push({ x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1, f, top, b }); this.box(r.x0 - (r.x0 === b.x0 ? T0 : 0), f * SH - .2, r.z0 - (r.z0 === b.z0 ? T0 : 0), r.x1 + (r.x1 === b.x1 ? T0 : 0), f * SH, r.z1 + (r.z1 === b.z1 ? T0 : 0), 'concrete', 240, { slab: true, step: true }); }
    }
    this.box(12 - T0, SH - .2, 30 - T0, 32 + T0, SH, 30 + T0, 'concrete', 240); this.slabs.push({ x0: 12 - T0, z0: 30 - T0, x1: 32 + T0, z1: 30 + T0, f: 1, band: true }); // ring beam across the loom hall
    const N = 10; this.steps = []; this.rails = [];
    for (const s of STAIRS) for (const f of s.fl) {
      const y = f * SH, d = s.run / N, rise = SH / 2 / N, xs = [[s.x0 + ST, s.mx - .1], [s.mx + .1, s.x1 - ST]], put = (x0, z0, x1, z1, top) => { this.steps.push(this.box(x0, f ? top - .24 : 0, Math.min(z0, z1), x1, top, Math.max(z0, z1), 'concrete', 240, { step: true })); };
      for (let i = 0; i < N; i++) { put(xs[0][0], s.q - s.end * d * i, xs[0][1], s.q - s.end * d * (i + 1), y + rise * (i + 1)); put(xs[1][0], s.q - s.end * d * i, xs[1][1], s.q - s.end * d * (i + 1), y + SH - rise * i); }
      const l = s.q - s.end * s.run; put(s.x0 + ST, l, s.x1 - ST, s.end > 0 ? s.z0 + ST : s.z1 - ST, y + SH / 2);
      const rail = (x0, y0, z0, x1, y1, z1) => this.box(x0, y0, Math.min(z0, z1), x1, y1, Math.max(z0, z1), 'metal', 1, { rail: true, prop: true });
      rail(s.mx - .1, y + .05, s.q, s.mx + .1, y + SH + 1, l); this.rails.push({ s, f }); if (f + 1 === s.top) rail(s.x0 + ST, y + SH, s.q - s.end * .1, s.mx + .1, y + SH + 1, s.q);
    }
    const R = 2 * SH; for (const [x0, z0, x1, z1] of [[4 - T0, 42 - T0, 36 + T0, 42 + T0], [4 - T0, 54 - T0, 32.6, 54 + T0], [4 - T0, 42, 4 + T0, 54], [36 - T0, 42, 36 + T0, 48]]) this.wallPieces.push({ b: this.box(x0, R, z0, x1, R + 1.05, z1, 'brick', 90), a: 'P', out: 0, f: 2 });
  }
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
    P('desk', 3.2, 4.2, 2.2, .8, 1, 'wood', 14); P('shelf', 2, 10.5, 2.4, 2.1, .5, 'wood', 14); P('sofa', 6.4, 1, 2.2, .8, .9, 'sack', 12);
    for (const z of [2.2, 5.6, 8.2]) P('shelf', 13.6, z, 3, 2.1, .55, 'wood', 16);
    for (const [x, z] of [[18.8, 3], [18.8, 8], [23.8, 3], [24, 7.4]]) P('table', x, z, 2, .8, 1, 'wood', 12);
    P('counter', 16.7, 5.4, .8, 1.05, 2.4, 'wood', 20);
    for (const [x, z] of [[32.2, 6.7], [28.2, 9.5], [30, 9.5]]) P('bed', x, z, 1, .55, 2, 'sack', 12);
    P('locker', 30, .5, 2, 1.9, .5, 'metal', 14);
    P('generator', 40, 5.2, 2.8, 1.6, 1.4, 'metal', 70); P('barrels', 37.2, 10, 1.5, 1, .8, 'metal', 25); P('breaker', 43.7, 8, .3, 2, .9, 'metal', 20);
    for (const [x, z] of [[34.6, 16], [37.6, 16.6], [41.6, 19.6]]) P('vat', x, z, 1.8, 1.15, 1.8, 'metal', 50); P('barrels', 34, 21.2, 2.2, 1, .8, 'metal', 25);
    P('crate', 9, 13.4, .9, .9, .8, 'wood', 20); P('barrels', 20, 11.6, 1.5, 1, .8, 'metal', 25); P('locker', 37.6, 13.6, 1.6, 1.9, .5, 'metal', 14);
    P('truck', -8.5, 31, 2.4, 2.4, 5.6, 'metal', 45); P('truck', 52, 15, 2.4, 2.4, 5.6, 'metal', 45); P('barrels', 48, 29.2, 1.5, 1, .8, 'metal', 25);
    bales(-4.5, 19.5, 2.2, 1.5, 1.4); bales(26.5, 34.5, 3.2, 1.5, 1.4); bales(15.6, -3.5, 2.2, 1.5, 1.4); crate(17.5, 34, 1.4); crate(24.8, -4, 1.4);
    this.dress();
    this.breaker = { x: 43.4, z: 8 }; this.gen = { x: 40, z: 5.2 };
  }
  // Everything that makes the rooms look lived in.
  dress() {
    const M = this.model.bind(this), P = this.put.bind(this), pr = this.prop.bind(this), PI = Math.PI, r = this.rand, bales = (x, z, w, h, d) => pr('bales', x, z, w, h, d, 'sack', 70), locker = (x, z, w = 2) => pr('locker', x, z, w, 1.9, .5, 'metal', 14);
    const desk = (x, z, ry, k = 0) => { M('metal_office_desk', x, z, ry); const h = SIZES.metal_office_desk[1], s = Math.sin(ry), c = Math.cos(ry); if (k !== 1) P('classic_laptop', x, h, z, ry + PI + .1); P('binder_notebook', x + c * .5, h, z - s * .5, ry + .4); P('clipboard', x - c * .5, h, z + s * .5, ry - .3); M('SchoolChair_01', x + s * -.8, z - c * .8, ry + .2, { soft: true }); };
    const table = (x, z, n = 4) => { M('WoodenTable_03', x, z, 0); const q = SIZES.WoodenTable_03; for (let i = 0; i < n; i++) { const a = i % 2 ? 1 : -1, o = i < 2 ? -.4 : .4; M('plastic_monobloc_chair_01', x + o * q[0] * .6, z + a * (q[2] / 2 + .32), a > 0 ? PI + r() * .4 : r() * .4, { soft: true }); } P('brass_pot_01', x + .2, q[1], z, 1); };
    const boxes = (x, z, n = 3) => { const q = SIZES.cardboard_box_01; for (let i = 0; i < n; i++) P('cardboard_box_01', x + (i % 2) * q[0] * .9, i > 1 ? q[1] : 0, z + r() * .1, r() * .3); this.box(x - q[0] / 2, this.base, z - q[2] / 2, x + q[0] * 1.35, this.base + q[1] * (n > 2 ? 2 : 1), z + q[2] / 2, 'sack', 8, { prop: true }); };
    const bed = (x, z) => pr('bed', x, z, 1, .55, 2, 'sack', 12), sink = (x, z) => pr('sink', x, z, 1.8, .85, .5, 'metal', 20);
    // mill: offices, canteen, dormitory, machine rooms
    P('classic_laptop', 2.7, .8, 4.1, PI); P('vintage_telephone_wall_clock', 4.5, 1.9, .16, 0); P('ceiling_fan', 3.4, 2.95 - SIZES.ceiling_fan[1] / 2, 5.5, 0); M('drawer_cabinet', .55, 7.4, PI / 2); P('hanging_picture_frame_01', 1.2, 1.7, .15, 0); M('metal_trash_can', 1.5, 3.2, 0); M('SchoolChair_01', 3.2, 3.2, 0, { soft: true });
    M('drawer_cabinet', 9.6, 1.4, PI / 2); M('drawer_cabinet', 9.6, 7.5, PI / 2); boxes(10, 9.7); M('wooden_ladder', 15.7, 9.6, PI / 2, { soft: true });
    for (const [x, z] of [[18.8, 3], [18.8, 8], [23.8, 3], [24, 7.4]]) for (const a of [-1, 1]) M('plastic_monobloc_chair_01', x + a * .45, z + a * .95, a > 0 ? PI : 0, { soft: true }); M('electric_stove', 17.1, 1, 0); P('vintage_microwave', 16.7, 1.07, 6.2, PI / 2); M('trashbag', 26.4, 10.3, 0, { soft: true }); P('Television_01', 26.5, 1.9, 1.2, -PI / 2, .8); P('ceiling_fan', 21.5, 2.95 - SIZES.ceiling_fan[1] / 2, 5.5, 0); P('wall_clock', 20.4, 2.2, 10.84, PI);
    M('painted_wooden_cabinet', 27.6, 7.2, PI / 2); M('vintage_day_bed', 32, 2.6, PI / 2, { mat: 'sack' }); P('metal_jerrycan', 38.4, 0, 3.6, .4); M('utility_box_01', 43.6, 5.2, -PI / 2); M('metal_tool_chest', 38, .7, 0); P('metal_toolbox', 41.8, 0, 8.7, 1);
    M('hand_truck', 11.2, 27.4, 1.2, { soft: true }); M('metal_tool_chest', 31.4, 15.2, -PI / 2); M('tool_cart', 19.2, 22.4, .3); M('industrial_storage_cart', 25.2, 26, 1.4); M('Barrel_01', 12.8, 28.9, 0); M('Barrel_02', 13.7, 29.3, 1); M('metal_trash_can', 31.3, 21.6, 0); M('worn_metal_rack', 43.4, 15.6, PI / 2); M('plastic_crate_01', 33, 14.9, .2); M('wooden_military_crate', 39.6, 25.8, .1);
    M('drawer_cabinet', 11.4, 15.2, -PI / 2); P('vintage_telephone_wall_clock', 9.5, 1.9, 19.84, PI); P('clipboard', 8.4, .82, 16.1, .5); M('SchoolChair_01', 8.6, 15.1, 0, { soft: true });
    // corridor and safety kit
    for (const [x, z, a] of [[9.7, 11.2, 0], [30, 13.8, PI], [59, 40.25, 0], [79, 42.3, PI], [60, 14.8, PI / 2], [13.8, 47, -PI / 2]]) P('korean_fire_extinguisher_01', x, .55, z, a); for (const [x, z, a] of [[10.2, 11.14, 0], [30.6, 13.86, PI], [13.86, 47.6, -PI / 2]]) P('fire_alarm', x, 1.5, z, a); M('WetFloorSign_01', 27, 12.6, .6, { soft: true }); M('wooden_picnic_table', 16.8, 52.6 + 4.6, 0);
    // godown: long aisles between stacked bales and racking
    for (const z of [3.2, 10.6]) { bales(62.2, z, 3.2, 2.9, 1.5); bales(67.6, z + .1, 3.2, 2.2, 1.5); bales(72.6, z, 2.2, 2.9, 1.5); } bales(62, 15.4, 2.2, 1.5, 1.5); bales(68, 15.6, 3.2, 2.9, 1.5); bales(73.4, 15.4, 2.2, 2.2, 1.5); bales(69.2, 21.6, 3.2, 1.5, 1.5);
    M('steel_frame_shelves_01', 75.4, 2, PI / 2); M('steel_frame_shelves_01', 75.4, 9, PI / 2); M('wooden_crate_01', 59.6, 5.6, .1); M('wooden_crate_02', 61.6, 23.4, 1.5); M('wooden_crate_01', 61.6, 22.9, .1, { soft: true }); M('hand_truck', 65.4, 7, .7, { soft: true }); M('wooden_ladder', 58.4, 15.6, PI / 2, { soft: true }); M('industrial_storage_cart', 65, 12.9, .2); M('cement_bag', 73.6, 22.8, 0, { soft: true }); M('Barrel_01', 75.2, 17.4, 0); M('Barrel_02', 75.1, 18.4, 0); boxes(72.4, 7);
    table(79.5, 3.2, 2); M('steel_frame_shelves_03', 85.4, 2.4, -PI / 2); boxes(84, 8.8); boxes(77.4, 8.9, 2); M('metal_stool' in SIZES ? 'metal_stool' : 'folding_wooden_stool', 81.6, 5.6, 0, { soft: true }); M('WoodenTable_02', 83, 5.6, PI / 2); P('plastic_crate_01', 83, SIZES.WoodenTable_02[1], 5.4, .2);
    desk(79.5, 12.2, PI); desk(83.6, 15.2, 0, 1); M('drawer_cabinet', 85.4, 11, -PI / 2); P('wall_clock', 81.5, 2.1, 10.17, 0); P('security_camera_01', 76.4, 2.7, 16.6, PI * .75);
    M('worn_metal_rack', 85.4, 22.4, PI / 2); M('worn_metal_rack', 81.6, 23.5, 0); M('metal_tool_chest', 77, 18, PI / 2); M('tool_cart', 83.2, 19.4, .4); M('propane_tank', 77, 23.4, 0); M('propane_tank', 77.7, 23.4, 1); M('old_tyre', 84.9, 18, 0, { soft: true }); P('bolt_cutters_01', 77, SIZES.metal_tool_chest[1], 18, .4);
    // quarters
    for (const x of [58.8, 61.2, 65.9]) { bed(x, 35.2); } bed(66, 38.6); locker(63.6, 34.45, 1.6); for (const x of [67.9, 70, 74.9]) bed(x, 35.2); bed(75, 38.6); locker(72.5, 34.45, 1.6); M('painted_wooden_cabinet', 58.55, 38.4, PI / 2); P('brass_pot_01', 68, 0, 38.9, 0); M('wooden_bucket_01', 63.2, 36.8, 0, { soft: true });
    sink(77.25, 34.5); pr('stall', 81.1, 35.2, 3, 2, 1.9, 'wood', 10); M('wooden_bucket_01', 77, 39.3, 0, { soft: true }); M('wooden_broom', 82.4, 39.5, 0, { soft: true });
    table(61, 45.3); table(66.4, 46.2); M('electric_stove', 69.3, 43.1, 0); M('worn_metal_rack', 58.5, 43.6, PI / 2); P('ceiling_fan', 64.6, 2.95 - SIZES.ceiling_fan[1] / 2, 45.4, 0); M('trashbag', 58.7, 47.4, 0, { soft: true });
    M('Sofa_01', 74.6, 47.3, PI); M('Television_01', 73.2, 43.1, 0, { soft: true }); M('WoodenTable_02', 74.6, 45.6, 0); M('painted_wooden_shelves', 78.7, 46.2, -PI / 2, { soft: true }); M('plastic_monobloc_chair_01', 71, 47, 2.4, { soft: true });
    bed(85.3, 46.7); desk(80.4, 47.1, PI, 1); M('painted_wooden_cabinet', 85.4, 43.6, -PI / 2); boxes(79.5, 43.2, 2);
    // admin block
    pr('counter', 11.6, 47.6, .8, 1.05, 3.2, 'wood', 20); P('classic_laptop', 11.6, 1.07, 47, -PI / 2); for (const z of [44, 45.1, 46.2]) M('SchoolChair_01', 4.75, z - .3, PI / 2, { soft: true }); M('Sofa_01', 5.2, 52.6, PI / 2); M('drawer_cabinet', 13.4, 49, -PI / 2); P('wall_clock', 9, 2.2, 53.84, PI); P('ceiling_fan', 9, 2.95 - SIZES.ceiling_fan[1] / 2, 48, 0); M('metal_trash_can', 12.6, 43, 0); P('security_camera_01', 4.5, 2.7, 42.5, PI / 4);
    bed(15, 43.4); bed(17.4, 43.4); M('wheelchair_01', 22.6, 46.8, 2.4); M('painted_wooden_cabinet', 23.4, 43, -PI / 2); sink(20.8, 42.5); M('worn_metal_rack', 14.6, 47.5, 0); P('medical_box', 23.4, SIZES.painted_wooden_cabinet[1], 43, 0);
    desk(26.6, 43.6, PI); desk(30, 43.8, PI, 1); desk(33.6, 46.2, 0); M('drawer_cabinet', 24.6, 47.2, PI / 2); M('drawer_cabinet', 28, 47.5, PI); M('steel_frame_shelves_03', 35.4, 42.9, -PI / 2, { soft: true }); P('ceiling_fan', 30, 2.95 - SIZES.ceiling_fan[1] / 2, 45, 0); P('book_encyclopedia_set_01', 30.6, SIZES.metal_office_desk[1], 43.8, 0);
    table(18, 51.4); table(20.8, 51.4); P('wall_clock', 24.84, 2.2, 49.4, -PI / 2); M('Sofa_01', 23.6, 53.2, PI); boxes(14.8, 53.2, 2);
    M('power_box_01', 32.2, 49.6, -PI / 2); M('utility_box_01', 32.1, 51.2, -PI / 2); M('portable_generator', 29.6, 52.4, .1); pr('locker', 26.4, 53.5, 2, 1.9, .5, 'metal', 14); M('metal_tool_chest', 27.6, 48.6, 0); P('metal_jerrycan', 29.4, 0, 53.2, 1);
    // yards: vehicles, barriers, dumped stock
    this.upper({ M, P, pr, desk, table, boxes, bed, sink, locker, bales }); M('covered_car', 40.5, 45.5, .05, { mat: 'metal', pen: 40 }); M('covered_car', 48.5, 56, 1.4, { mat: 'metal', pen: 40 }); pr('truck', 92, 26, 2.4, 2.4, 5.6, 'metal', 45); pr('truck', 53, -9, 2.4, 2.4, 5.6, 'metal', 45);
    for (const [x, z, a] of [[47.5, 32, 0], [50, 32.4, .15], [-10, 38, 1.4], [70, 30.5, 0], [74, 53, .1], [90, 5, 1.5]]) M('concrete_road_barrier', x, z, a, { mat: 'brick', pen: 90 }); for (const [x, z] of [[47, 8], [89.5, 20], [2, 57], [57, 52], [-3, 33.5]]) { M('Barrel_01', x, z, 0); M('Barrel_02', x + .8, z + .3, 1); M('old_tyre', x - .9, z + .5, 0, { soft: true }); }
    for (const [x, z] of [[56.9, 2.2], [37.3, 52], [87, 45], [-1, 7]]) { M('trashbag', x, z, r() * 6, { soft: true }); M('trashbag', x + .5, z + .5, r() * 6, { soft: true }); } for (const [x, z, a] of [[56.8, 15, -PI / 2], [87.2, 36.2, PI / 2], [37.2, 47.5, PI / 2], [45.2, 8.4, PI / 2]]) P('exterior_aircon_unit', x, 0, z, a); bales(90.5, 32, 2.2, 1.5, 1.4); bales(66, 57, 3.2, 2.2, 1.4); M('wooden_crate_01', 44.8, 36.4, .4); M('wooden_crate_02', 46.4, 37, .1); M('wooden_picnic_table', 80, 53.5, .1);
    for (const [x, z] of [[49, 34], [93, 44], [-16, 20], [40, -12], [70, -8], [2, 40]]) M('street_lamp_01', x, z, 0, { soft: true });
  }
  // Furniture for the first and second floors.
  upper({ M, P, pr, desk, table, boxes, bed, sink, locker, bales }) {
    const PI = Math.PI, fan = (x, z) => P('ceiling_fan', x, 2.95 - SIZES.ceiling_fan[1] / 2, z, 0), cab = (x, z, a) => M('drawer_cabinet', x, z, a), shelf = (x, z, w = 3, d = .55) => pr('shelf', x, z, w, 2.1, d, 'wood', 16), chair = (x, z, a = 0) => M('plastic_monobloc_chair_01', x, z, a, { soft: true }), school = (x, z, a = 0) => M('SchoolChair_01', x, z, a, { soft: true }), crate = (x, z, s) => pr('crate', x, z, s, s, s, 'wood', 22);
    this.base = SH;
    // mill, first floor
    desk(2.6, 2.6, PI); M('Sofa_01', .9, 7.6, PI / 2); M('WoodenTable_02', 2.1, 7.6, 0); M('Sofa_01', 7.6, 1, 0); M('painted_wooden_cabinet', .6, 5, PI / 2); fan(3.4, 5); P('hanging_picture_frame_01', 4.4, 1.7, .15, 0); P('wall_clock', 5.77, 2.2, 7.6, -PI / 2);
    for (const z of [1.2, 6]) shelf(12.6, z); cab(9.6, 6.6, PI / 2); cab(9.6, 9, PI / 2); boxes(14.9, 10, 3); boxes(10, 1.2, 2); M('wooden_ladder', 15.6, 5.4, PI / 2, { soft: true });
    for (const [x, z] of [[18.4, 2.6], [18.4, 5], [22, 2.6], [22, 5], [25, 7.8]]) { pr('table', x, z, 1.9, .95, 1, 'wood', 12); school(x, z + .85, PI); } P('classic_laptop', 22, .95, 2.6, PI); P('clipboard', 18.2, .97, 5, .4); P('book_encyclopedia_set_01', 25.2, .95, 7.7, 0); cab(16.6, 1, PI / 2); fan(20, 7); fan(24.4, 4); M('metal_trash_can', 26.4, 10.4, 0);
    M('vintage_day_bed', 28.8, 8.4, 0, { mat: 'sack' }); bed(35.2, 1.4); M('Television_01', 31.2, .7, 0, { soft: true }); M('Sofa_01', 31.2, 4.6, PI); M('WoodenTable_02', 31.2, 2.9, 0); M('electric_stove', 27.7, .7, 0); M('painted_wooden_shelves', 32.6, 7.8, -PI / 2, { soft: true }); P('brass_pot_01', 28.3, 0, 1, 0);
    pr('tank', 39.4, 5, 2.4, 2.3, 2.4, 'metal', 60); pr('barrels', 42.6, 9.8, 1.5, 1, .8, 'metal', 25); M('metal_tool_chest', 37, 8, PI / 2); M('worn_metal_rack', 43.4, 7, PI / 2); M('utility_box_01', 43.6, 2, -PI / 2); P('metal_toolbox', 37.4, 0, 9.8, 1);
    for (const [x, z, a] of [[13.6, 13.75, PI], [31.4, 13.75, PI]]) P('korean_fire_extinguisher_01', x, .55, z, a); locker(1.4, 13.6, 2); boxes(43, 11.7, 3); chair(10.3, 13.4, 2.6);
    // quarters, first floor
    bed(58.8, 35.3); bed(61.2, 35.3); M('painted_wooden_cabinet', 66.5, 35, -PI / 2); M('Television_01', 58.6, 38.3, PI / 2, { soft: true }); chair(60, 38.6, .6); table(64.6, 37.2, 3); fan(62.5, 37);
    bed(67.8, 35.3); bed(70.2, 35.3); M('painted_wooden_cabinet', 75.4, 35, -PI / 2); M('WoodenTable_02', 74.8, 38.6, 0); P('brass_pot_01', 74.8, SIZES.WoodenTable_02[1], 38.6, 0); chair(73.9, 38.2, 1); fan(71.5, 37); M('electric_stove', 67.7, 39.2, PI);
    for (const f of [SH, 2 * SH]) { this.base = f; sink(77.25, 34.5); pr('stall', 81.1, 35.2, 3, 2, 1.9, 'wood', 10); M('wooden_bucket_01', 76.7, 39.2, 0, { soft: true }); P('korean_fire_extinguisher_01', 78.4, .55, 42.3, PI); } this.base = SH;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { M('WoodenTable_02', 60.6 + i * 2.4, 44.6 + j * 1.7, 0); school(60.6 + i * 2.4, 45.3 + j * 1.7, PI); } pr('board', 58.4, 45.2, .12, 1.9, 2.4, 'wood', 6); fan(64, 45.2); cab(69.4, 43, -PI / 2);
    desk(74.6, 46.6, PI); M('Sofa_01', 71, 43.4, 0); cab(78.5, 43.4, -PI / 2); boxes(77.4, 47.4, 3); chair(73.4, 45, 0); fan(74.5, 44.8); pr('table', 77.2, 45.3, 1.4, .8, .9, 'wood', 12);
    shelf(80.4, 47.5, 2.4, .5); shelf(83.8, 47.5, 2.4, .5); locker(84.9, 42.95, 1.6); bales(85, 45.4, 1.1, 1.5, 1.4);
    // admin, first floor
    for (const x of [8.2, 10.9, 13.6]) pr('table', x, 48, 2.7, .78, 1.5, 'wood', 14); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) school(7.6 + i * 1.6, 48 + s * 1.25, s > 0 ? PI : 0); pr('board', 4.4, 46.4, .12, 1.9, 1.5, 'wood', 6); M('Sofa_01', 14.6, 43, 0); cab(17.4, 53.2, -PI / 2); fan(8, 48); fan(14, 48); P('wall_clock', 17.84, 2.2, 48, -PI / 2); M('painted_wooden_cabinet', 5, 53.3, PI);
    desk(20, 43.6, PI); desk(23.6, 43.6, PI, 1); cab(18.6, 47.2, PI / 2); cab(25.4, 47.4, PI); shelf(24.8, 42.5, 2, .4); fan(22.5, 45.6); M('Sofa_01', 28.6, 43, 0); M('Sofa_01', 33, 43, 0); M('WoodenTable_02', 31, 43.2, 0); M('metal_trash_can', 35.3, 47.3, 0);
    for (const x of [19.4, 22.4, 25.4, 28.4]) desk(x, 52.8, 0); for (const x of [25, 27.6]) desk(x, 49.2, PI); locker(31.6, 53.5, 1.4); fan(24, 51);
    this.base = 2 * SH;
    for (const x of [58.8, 61.2, 66.2]) bed(x, 35.3); bed(58.8, 38.8); locker(63.6, 34.45, 1.6); M('wooden_bucket_01', 65.8, 38.7, 0, { soft: true }); for (const x of [67.8, 70.2, 72.6]) bed(x, 35.3); bed(75.3, 38.8); locker(74.6, 34.45, 1.6); boxes(71.6, 39.2, 2);
    for (const [x, z] of [[62, 45.2], [65.4, 46.2]]) { pr('carrom', x, z, .9, .8, .9, 'wood', 10); for (const [a, b, q] of [[0, .85, PI], [0, -.85, 0], [.85, 0, -PI / 2], [-.85, 0, PI / 2]]) chair(x + a, z + b, q); } M('Television_01', 58.7, 43.2, PI / 4, { soft: true }); M('Sofa_01', 69.4, 43.8, -PI / 2); fan(64, 45.2); boxes(59, 47.3, 3);
    for (const z of [44.2, 45.6, 47]) pr('line', 74.4, z, 5, 1.9, .06, 'sack', 1); M('wooden_bucket_01', 71, 43.2, 0, { soft: true }); bales(78.2, 47.2, 1.1, .75, 1.1);
    bed(85.2, 46.7); table(82.6, 45.4, 3); M('wooden_military_crate', 80.2, 47.3, .1); crate(85.2, 43.4, 1); P('metal_jerrycan', 83.6, 0, 47.4, 1);
    // rooftop
    pr('tank', 8, 51, 2.4, 2.1, 2.4, 'metal', 60); pr('tank', 11.2, 51, 2.4, 2.1, 2.4, 'metal', 60); for (const z of [44, 45.5]) pr('line', 20, z, 7, 1.9, .06, 'sack', 1); for (const x of [26, 27.6, 29.2]) P('exterior_aircon_unit', x, 0, 52.9, PI); crate(6, 44, 1.2); boxes(14.4, 53.2, 2); chair(17.6, 47.6, 2); chair(18.8, 48.2, -1.4); M('Barrel_01', 35.1, 43.2, 0); bales(24.4, 49.8, 2.2, .75, 1.1); M('wooden_picnic_table', 13.6, 46.2, .2);
    this.base = 0;
  }
  roomAt(x, z, y = 0) { const f = layerOf(y); for (const r of ROOMS) if (r.f === f && x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) return r; return null; }
  // Boxes sorted into 6 m squares, so collision and sight checks only look at what is nearby.
  bin() { const C = 6, W = this.bw = Math.ceil((YARD.x1 - YARD.x0) / C); this.bins = Array.from({ length: W * Math.ceil((YARD.z1 - YARD.z0) / C) }, () => []); this.boxes.forEach(b => { b.mk = 0; for (let j = Math.max(0, Math.floor((b.z0 - YARD.z0 - .6) / C)); j <= (b.z1 - YARD.z0 + .6) / C; j++) for (let i = Math.max(0, Math.floor((b.x0 - YARD.x0 - .6) / C)); i <= (b.x1 - YARD.x0 + .6) / C; i++) if (i < W) this.bins[j * W + i]?.push(b); }); this.mark = 0; }
  binAt(x, z) { return this.bins[Math.floor((z - YARD.z0) / 6) * this.bw + Math.floor((x - YARD.x0) / 6)] || this.boxes; }
  inside(x, z, y = 0) { for (const b of BLOCKS) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y < b.n * SH - .05) return true; return false; }
  ceilAt(x, z, f) { let t = 1e9; for (const b of BLOCKS) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.n > f) t = Math.min(t, b.hollow ? b.n : f + 1); return t * SH - .2; }
  isFloor(x, z, f) { if (!f) return true; if (wellAt(x, z)?.fl.includes(f - 1)) return false; for (const b of BLOCKS) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && (f < b.n && !b.hollow || f === b.n && b.deck)) return true; return false; }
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
    this.regs = [[{ i0: 0, j0: 0, i1: W - 1, j1: this.lh - 1 }], [0, 2, 3].map(i => rect(BUILDINGS[i], 3)), [2, 3].map(i => rect(BUILDINGS[i], 3))]; // the only places anything stands that high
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
export const SIZES = {'Barrel_01': [0.56, 0.88, 0.56, 'metal', 25], 'Barrel_02': [0.49, 0.88, 0.49, 'metal', 25], 'SchoolChair_01': [0.57, 1.01, 0.68, 'wood', 14], 'Sofa_01': [1.57, 0.8, 0.66, 'sack', 10], 'Television_01': [0.6, 0.46, 0.47, 'wood', 14], 'WetFloorSign_01': [0.3, 0.63, 0.36, 'wood', 14], 'WoodenTable_02': [0.57, 0.79, 0.57, 'wood', 14], 'WoodenTable_03': [1.33, 0.83, 0.57, 'wood', 14], 'barrel_03': [0.63, 0.93, 0.64, 'metal', 25], 'binder_notebook': [0.58, 0.03, 0.2, 'wood', 14], 'bolt_cutters_01': [0.15, 0.8, 0.04, 'wood', 14], 'book_encyclopedia_set_01': [0.55, 0.24, 0.16, 'wood', 14], 'brass_pot_01': [0.3, 0.29, 0.3, 'wood', 14], 'cardboard_box_01': [0.39, 0.34, 0.52, 'sack', 10], 'ceiling_fan': [1.46, 0.52, 1.46, 'wood', 14], 'cement_bag': [0.46, 0.18, 0.7, 'sack', 10], 'classic_laptop': [0.41, 0.34, 0.3, 'wood', 14], 'clipboard': [0.23, 0.04, 0.34, 'wood', 14], 'concrete_road_barrier': [1.54, 0.83, 0.64, 'wood', 14], 'covered_car': [1.79, 1.41, 4.38, 'metal', 25], 'drawer_cabinet': [1.14, 1.88, 0.49, 'metal', 25], 'electric_stove': [0.5, 0.86, 0.65, 'metal', 25], 'exterior_aircon_unit': [1.8, 0.93, 0.38, 'wood', 14], 'fire_alarm': [0.1, 0.14, 0.03, 'wood', 14], 'folding_wooden_stool': [0.53, 0.44, 0.55, 'wood', 14], 'hand_truck': [0.59, 1.4, 0.69, 'metal', 25], 'hanging_industrial_lamp': [0.56, 1.35, 0.57, 'metal', 25], 'hanging_picture_frame_01': [0.59, 0.84, 0.02, 'wood', 14], 'industrial_storage_cart': [1.61, 1.38, 1.11, 'metal', 25], 'korean_fire_extinguisher_01': [0.28, 0.66, 0.37, 'wood', 14], 'medical_box': [0.52, 0.1, 0.35, 'wood', 14], 'medical_tape': [0.05, 0.03, 0.05, 'wood', 14], 'metal_jerrycan': [0.35, 0.46, 0.17, 'metal', 25], 'metal_office_desk': [2.0, 0.79, 0.95, 'metal', 25], 'metal_tool_chest': [0.69, 0.65, 0.41, 'metal', 25], 'metal_toolbox': [0.4, 0.31, 0.27, 'metal', 25], 'metal_trash_can': [1.78, 0.91, 0.56, 'metal', 25], 'mounted_fluorescent_lights': [0.91, 0.04, 0.64, 'wood', 14], 'old_tyre': [0.6, 0.6, 0.17, 'sack', 10], 'painted_wooden_cabinet': [1.2, 1.18, 0.62, 'wood', 14], 'painted_wooden_chair_01': [0.43, 0.96, 0.54, 'wood', 14], 'painted_wooden_shelves': [0.51, 1.12, 0.37, 'wood', 14], 'plastic_crate_01': [0.3, 0.26, 0.41, 'wood', 14], 'plastic_jerrycan': [0.27, 0.32, 0.34, 'metal', 25], 'plastic_monobloc_chair_01': [0.64, 0.88, 0.63, 'wood', 14], 'pliers': [0.05, 0.18, 0.02, 'wood', 14], 'portable_generator': [0.82, 0.58, 0.56, 'metal', 25], 'power_box_01': [0.46, 0.5, 0.4, 'metal', 25], 'propane_tank': [0.34, 0.55, 0.34, 'metal', 25], 'security_camera_01': [0.17, 0.29, 0.55, 'wood', 14], 'steel_frame_shelves_01': [1.1, 2.14, 0.5, 'metal', 25], 'steel_frame_shelves_03': [2.35, 2.31, 0.72, 'metal', 25], 'street_lamp_01': [0.7, 3.87, 0.38, 'metal', 25], 'tool_cart': [1.28, 0.96, 0.75, 'metal', 25], 'trashbag': [0.53, 0.57, 0.46, 'sack', 10], 'utility_box_01': [0.52, 1.12, 0.43, 'metal', 25], 'vintage_day_bed': [1.97, 1.13, 0.86, 'sack', 10], 'vintage_microwave': [0.59, 0.29, 0.41, 'wood', 14], 'vintage_telephone_wall_clock': [0.34, 0.5, 0.19, 'wood', 14], 'wall_clock': [0.32, 0.32, 0.05, 'wood', 14], 'wheelchair_01': [0.82, 1.1, 1.09, 'wood', 14], 'wooden_broom': [0.49, 1.45, 0.11, 'wood', 14], 'wooden_bucket_01': [0.37, 0.55, 0.34, 'wood', 14], 'wooden_crate_01': [0.82, 0.35, 0.41, 'wood', 14], 'wooden_crate_02': [0.53, 0.46, 1.17, 'wood', 14], 'wooden_ladder': [0.96, 1.34, 0.5, 'wood', 14], 'wooden_military_crate': [1.24, 0.46, 0.52, 'wood', 14], 'wooden_picnic_table': [2.24, 0.75, 3.02, 'wood', 14], 'worn_metal_rack': [0.92, 1.9, 0.6, 'metal', 25]};
