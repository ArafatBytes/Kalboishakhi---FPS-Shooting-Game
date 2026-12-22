// Islamic University of Technology, Board Bazar, Gazipur: the "red heaven". A night slice of the campus, laid out from public
// descriptions and photos, not from survey drawings: red-brick academic and admin buildings, Masjid-e-Zainab beside the lake,
// a residence hall, the cafeteria, and the five-pillar main gate on the highway side. North is -z.
import { plan, Y } from '../mapkit.js';
import { furnishRooms } from '../furnish.js';
const S = Math.PI / 2;
// rooms on both sides of a corridor, repeated per floor: [id, name, Bangla, type, x0, x1]
const row = (f, z0, z1, list) => list.map(([id, name, bn, type, x0, x1]) => [id, name, bn, type, x0, z0, x1, z1, f]);
const AB = [ // academic building, x 16..64, z 6..24: north row z 6..14, corridor 14..16.5, south row 16.5..24
  { n: [['dept', 'CSE department office', 'সিএসই বিভাগ', 'office', 16, 24], ['r101', 'Classroom 101', 'কক্ষ ১০১', 'class', 24, 34], ['r102', 'Classroom 102', 'কক্ষ ১০২', 'class', 34, 44], ['cse', 'Computer lab', 'কম্পিউটার ল্যাব', 'lab', 44, 56], ['wc0', 'Toilets', 'শৌচাগার', 'toilet', 56, 64]],
    s: [['lobby', 'Entrance lobby', 'প্রবেশ লবি', 'hall', 19.2, 27], ['eee', 'Electrical lab', 'ইলেকট্রিক্যাল ল্যাব', 'lab', 27, 40], ['r103', 'Classroom 103', 'কক্ষ ১০৩', 'class', 40, 52], ['sem', 'Seminar room', 'সেমিনার কক্ষ', 'meeting', 52, 60.8]] },
  { n: [['fac', 'Faculty rooms', 'শিক্ষক কক্ষ', 'office', 16, 24], ['r201', 'Classroom 201', 'কক্ষ ২০১', 'class', 24, 34], ['r202', 'Classroom 202', 'কক্ষ ২০২', 'class', 34, 44], ['draw', 'Drawing hall', 'ড্রয়িং হল', 'class', 44, 56], ['wc1', 'Toilets', 'শৌচাগার', 'toilet', 56, 64]],
    s: [['lib', 'Seminar library', 'সেমিনার লাইব্রেরি', 'library', 19.2, 30], ['r203', 'Classroom 203', 'কক্ষ ২০৩', 'class', 30, 42], ['cl2', 'Networking lab', 'নেটওয়ার্কিং ল্যাব', 'lab', 42, 52], ['hod', 'Head of department', 'বিভাগীয় প্রধান', 'office', 52, 60.8]] },
  { n: [['r301', 'Classroom 301', 'কক্ষ ৩০১', 'class', 16, 26], ['r302', 'Classroom 302', 'কক্ষ ৩০২', 'class', 26, 36], ['gal', 'Gallery classroom', 'গ্যালারি কক্ষ', 'class', 36, 50], ['srv', 'Server room', 'সার্ভার কক্ষ', 'control', 50, 56], ['wc2', 'Toilets', 'শৌচাগার', 'toilet', 56, 64]],
    s: [['exam', 'Exam control office', 'পরীক্ষা নিয়ন্ত্রণ', 'office', 19.2, 30], ['r303', 'Classroom 303', 'কক্ষ ৩০৩', 'class', 30, 42], ['thes', 'Thesis lab', 'থিসিস ল্যাব', 'lab', 42, 52], ['cr', 'Students’ common room', 'কমন রুম', 'lounge', 52, 60.8]] },
];
const HB = [ // residence hall, x 36..62, z 62..77: north row 62..68.5, corridor 68.5..71, south row 71..77
  { n: [['prov', 'Provost office', 'প্রভোস্ট অফিস', 'office', 36, 42], ['tv', 'TV room', 'টিভি রুম', 'lounge', 42, 50], ['dine', 'Hall dining', 'হলের ডাইনিং', 'mess', 50, 62]],
    s: [['h101', 'Room 101', 'কক্ষ ১০১', 'bunk', 39.2, 44], ['h102', 'Room 102', 'কক্ষ ১০২', 'bunk', 44, 49], ['h103', 'Room 103', 'কক্ষ ১০৩', 'bunk', 49, 54], ['hw0', 'Washroom', 'গোসলখানা', 'toilet', 54, 58], ['h104', 'Room 104', 'কক্ষ ১০৪', 'bunk', 58, 62]] },
  { n: [['h201', 'Room 201', 'কক্ষ ২০১', 'bunk', 36, 41], ['h202', 'Room 202', 'কক্ষ ২০২', 'bunk', 41, 46], ['h203', 'Room 203', 'কক্ষ ২০৩', 'bunk', 46, 51], ['h204', 'Room 204', 'কক্ষ ২০৪', 'bunk', 51, 56], ['h205', 'Room 205', 'কক্ষ ২০৫', 'bunk', 56, 62]],
    s: [['h206', 'Room 206', 'কক্ষ ২০৬', 'bunk', 39.2, 44], ['h207', 'Room 207', 'কক্ষ ২০৭', 'bunk', 44, 49], ['hw1', 'Washroom', 'গোসলখানা', 'toilet', 49, 54], ['h208', 'Room 208', 'কক্ষ ২০৮', 'bunk', 54, 58], ['h209', 'Room 209', 'কক্ষ ২০৯', 'bunk', 58, 62]] },
  { n: [['h301', 'Room 301', 'কক্ষ ৩০১', 'bunk', 36, 41], ['h302', 'Room 302', 'কক্ষ ৩০২', 'bunk', 41, 46], ['h303', 'Room 303', 'কক্ষ ৩০৩', 'bunk', 46, 51], ['h304', 'Room 304', 'কক্ষ ৩০৪', 'bunk', 51, 56], ['study', 'Study room', 'পড়ার ঘর', 'library', 56, 62]],
    s: [['h306', 'Room 306', 'কক্ষ ৩০৬', 'bunk', 39.2, 44], ['h307', 'Room 307', 'কক্ষ ৩০৭', 'bunk', 44, 49], ['hw2', 'Washroom', 'গোসলখানা', 'toilet', 49, 54], ['h308', 'Room 308', 'কক্ষ ৩০৮', 'bunk', 54, 58], ['h309', 'Room 309', 'কক্ষ ৩০৯', 'bunk', 58, 62]] },
];
const wing = (B, nz, cz, sz, cx, cid, cn) => B.flatMap((q, f) => [...row(f, ...nz, q.n), ...row(f, ...sz, q.s), [cid + f, cn, 'করিডোর', 'hall', cx[0], cz[0], cx[1], cz[1], f]]);
const near = (B, f, cid) => [...B[f].n, ...B[f].s].map(r => [r[0], cid + f, .5]);
const P = plan({
  stairs: [{ id: 'sa', name: 'West stairs', x0: 16, z0: 16.5, x1: 19.2, z1: 24, end: -1, fl: [0, 1] }, { id: 'sb', name: 'East stairs', x0: 60.8, z0: 16.5, x1: 64, z1: 24, end: -1, fl: [0, 1] },
    { id: 'sc', name: 'Admin stairs', x0: 30.8, z0: 56, x1: 34, z1: 62, end: 1, fl: [0] }, { id: 'sh', name: 'Hall stairs', x0: 36, z0: 71, x1: 39.2, z1: 77, end: -1, fl: [0, 1] }],
  rooms: [
    ...wing(AB, [6, 14], [14, 16.5], [16.5, 24], [16, 64], 'ac', 'Academic corridor'),
    ...wing(HB, [62, 68.5], [68.5, 71], [71, 77], [36, 62], 'hc', 'Hall corridor'),
    // administrative building, x 14..34, z 56..72
    ['rec', 'Reception', 'অভ্যর্থনা', 'wait', 14, 56, 22, 62], ['acc', 'Accounts', 'হিসাব শাখা', 'office', 22, 56, 30.8, 62], ['ad0', 'Admin corridor', 'করিডোর', 'hall', 14, 62, 34, 64.5], ['reg', 'Registrar', 'রেজিস্ট্রার', 'office', 14, 64.5, 24, 72], ['pwr', 'Generator room', 'জেনারেটর কক্ষ', 'engine', 24, 64.5, 29, 72], ['sec', 'Security control', 'নিরাপত্তা নিয়ন্ত্রণ', 'control', 29, 64.5, 34, 72],
    ['vc', "Vice-Chancellor's office", 'উপাচার্যের কার্যালয়', 'lounge', 14, 56, 22, 62, 1], ['pa', 'VC secretariat', 'উপাচার্য সচিবালয়', 'office', 22, 56, 30.8, 62, 1], ['ad1', 'Admin corridor', 'করিডোর', 'hall', 14, 62, 34, 64.5, 1], ['brd', 'Board room', 'বোর্ড রুম', 'meeting', 14, 64.5, 26, 72, 1], ['com', 'Communications room', 'যোগাযোগ কক্ষ', 'control', 26, 64.5, 34, 72, 1],
    // Masjid-e-Zainab: a tall prayer hall, the ablution hall and the imam's room
    ['pray', 'Prayer hall', 'নামাজের হল', 'prayer', 70, 26, 86, 44], ['pv', 'void', '', 'void', 70, 26, 86, 44, 1], ['wudu', 'Ablution hall', 'অজুখানা', 'toilet', 66, 26, 70, 36], ['imam', "Imam's room", 'ইমামের কক্ষ', 'office', 66, 36, 70, 44],
    // cafeteria and the gate house
    ['cafe', 'Cafeteria', 'ক্যাফেটেরিয়া', 'mess', 38, 34, 50, 46], ['ckit', 'Cafeteria kitchen', 'রান্নাঘর', 'kitchen', 50, 34, 56, 41], ['cst', 'Cafeteria store', 'ভাঁড়ার', 'store', 50, 41, 56, 46], ['gate', 'Gate house', 'গেট হাউস', 'control', 3, 36, 7.8, 41],
  ],
  doors: [['sa0', 'ac0', .5, 'o'], ['sb0', 'ac0', .5, 'o'], ['sa1', 'ac1', .5, 'o'], ['sb1', 'ac1', .5, 'o'], ['sa2', 'ac2', .5, 'o'], ['sb2', 'ac2', .5, 'o'], ...[0, 1, 2].flatMap(f => near(AB, f, 'ac')), ['lobby', 'eee', .5], ['cse', 'r102', .5],
    ['sh0', 'hc0', .5, 'o'], ['sh1', 'hc1', .5, 'o'], ['sh2', 'hc2', .5, 'o'], ...[0, 1, 2].flatMap(f => near(HB, f, 'hc')), ['tv', 'dine', .5],
    ['sc0', 'ad0', .5, 'o'], ['sc1', 'ad1', .5, 'o'], ['rec', 'ad0', .5], ['acc', 'ad0', .5], ['reg', 'ad0', .5], ['pwr', 'ad0', .5], ['sec', 'ad0', .5], ['rec', 'acc', .5], ['vc', 'ad1', .5], ['pa', 'ad1', .5], ['vc', 'pa', .5], ['brd', 'ad1', .5], ['com', 'ad1', .5], ['brd', 'com', .5],
    ['wudu', 'pray', .5], ['imam', 'pray', .5], ['wudu', 'imam', .5], ['cafe', 'ckit', .5], ['ckit', 'cst', .5]],
  out: [['ac0', 'w', .5], ['ac0', 'e', .5], ['lobby', 's', .5], ['r103', 's', .5], ['dept', 'n', .5], ['cse', 'n', .7],
    ['hc0', 'w', .5], ['hc0', 'e', .5], ['dine', 'n', .5], ['h104', 's', .5], ['prov', 'n', .5],
    ['rec', 'n', .5], ['ad0', 'w', .5], ['ad0', 'e', .5], ['reg', 's', .5],
    ['pray', 'e', .5], ['pray', 's', .3], ['pray', 'n', .5], ['wudu', 'w', .5], ['imam', 'w', .5],
    ['cafe', 'w', .5], ['cafe', 's', .5], ['cafe', 'n', .3], ['ckit', 'e', .5], ['gate', 'e', .5]],
  lamps: [ // campus lights along the roads and walks
    ...[10, 22, 34, 46, 58].map(x => Y(x, 46, .55)), ...[12, 30, 50].map(x => Y(x, 54.5, .45)), Y(10, 14, .45), Y(10, 30, .5), ...[22, 40, 58].map(x => Y(x, 27, .5)), Y(68, 30, .45), Y(66, 48, .5), Y(88, 46, .5), Y(64, 72, .45), Y(48, 80.5, .45), Y(34, 77, .4), Y(80, 18, .35), Y(96, 24, .4),
    { ...Y(70.5, 24.6, .5), c: [.62, 1, .72] }, { ...Y(78, 46.2, .55), c: [.62, 1, .72] }], // the mosque's green lights
});
// The lake: more than one rectangle, so its edge is not a plain box.
const PONDS = [[70, 52, 100, 84], [64, 62, 70, 80], [76, 49, 96, 52], [70, 84, 92, 86]];
// trees: rain trees and mahogany over the lawns, kept off roads, walks, buildings and the lake
const TREES = (() => {
  let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, out = [], no = [[14, 4, 66, 26], [36, 32, 58, 48], [12, 54, 36, 74], [34, 60, 64, 79], [64, 24, 88, 50], [2, 34, 14, 43], [8, 4, 13, 47], [0, 45, 68, 54], [62, 46, 70, 60], [68, 2, 102, 24], [16, 24, 64, 31], [30, 52, 62, 58], ...PONDS.map(([a, b, c, d]) => [a - 1, b - 1, c + 1, d + 1])];
  const ok = (x, z, r) => x > 2 + r && x < 102 - r && z > 2 + r && z < 86 - r && !no.some(([a, b, c, d]) => x > a - r && x < c + r && z > b - r && z < d + r) && !out.some(t => Math.hypot(t[0] - x, t[1] - z) < 4.2 + (t[2] + r) * .3);
  for (const [x, z] of [[16, 44.6], [28, 44.6], [5, 60], [8, 77], [3, 20], [66, 5], [40, 55.4], [52, 55.4]]) out.push([x, z, 1, 0]); // the avenue in from the gate
  for (let i = 0; i < 900 && out.length < 58; i++) { const x = 2 + R() * 100, z = 2 + R() * 84, k = R() < .55 ? 0 : R() < .6 ? 1 : 2, r = [2.2, 1.6, 1.2][k]; if (ok(x, z, r)) out.push([+x.toFixed(1), +z.toFixed(1), +(.8 + R() * .45).toFixed(2), k]); }
  return out;
})();
export const iut = {
  id: 'iut', name: 'IUT campus, Gazipur', bn: 'আইইউটি ক্যাম্পাস, গাজীপুর', note: 'The red-brick campus at Board Bazar: an academic block, the admin building, Masjid-e-Zainab by the lake and a residence hall, all under old trees.', sheet: 'Islamic University of Technology, Board Bazar',
  YARD: { x0: 0, z0: 0, x1: 104, z1: 88 }, ...P, ponds: PONDS, trees: TREES,
  BUILDINGS: [{ id: 'ab', name: 'Academic building', x0: 16, z0: 6, x1: 64, z1: 24, wall: 'office', fac: 'redb', ceil: 'ceilw', floor: 'tile', piers: 4 }, { id: 'adm', name: 'Administrative building', x0: 14, z0: 56, x1: 34, z1: 72, wall: 'office', fac: 'redb', ceil: 'ceilw', piers: 4 },
    { id: 'msq', name: 'Masjid-e-Zainab', x0: 66, z0: 26, x1: 86, z1: 44, wall: 'office', fac: 'redb', floor: 'marble', ceil: 'ceilw', piers: 4 }, { id: 'caf', name: 'Cafeteria', x0: 38, z0: 34, x1: 56, z1: 46, wall: 'paint', fac: 'redb' },
    { id: 'hall', name: 'Residence hall', x0: 36, z0: 62, x1: 62, z1: 77, wall: 'beige', fac: 'redb', ceil: 'ceilw', piers: 5 }, { id: 'gh', name: 'Gate house', x0: 3, z0: 36, x1: 7.8, z1: 41, wall: 'paint', fac: 'redb' }],
  BLOCKS: [{ x0: 16, z0: 6, x1: 64, z1: 24, n: 3, b: 'ab' }, { x0: 14, z0: 56, x1: 34, z1: 72, n: 2, b: 'adm' }, { x0: 70, z0: 26, x1: 86, z1: 44, n: 2, b: 'msq', hollow: true }, { x0: 66, z0: 26, x1: 70, z1: 44, n: 1, b: 'msq' }, { x0: 38, z0: 34, x1: 56, z1: 46, n: 1, b: 'caf' }, { x0: 36, z0: 62, x1: 62, z1: 77, n: 3, b: 'hall' }, { x0: 3, z0: 36, x1: 7.8, z1: 41, n: 1, b: 'gh' }],
  ENTRIES: [{ id: 'gate', name: 'Main gate', x: 4, z: 50, yaw: -S }, { id: 'north', name: 'North gate', x: 40, z: 2.5, yaw: Math.PI }, { id: 'field', name: 'Playing field', x: 100, z: 12, yaw: S }, { id: 'lake', name: 'Lakeside path', x: 100.5, z: 44, yaw: S }, { id: 'back', name: 'Behind the hall', x: 30, z: 85, yaw: 0 }, { id: 'admin', name: 'Admin back road', x: 3.5, z: 66, yaw: -S }],
  ground: 'lawn', menu: { x: 5, y: 2.2, z: 57.5, yaw: -1.05, pitch: .06 }, power: { room: 'pwr', side: 's' }, tune: { x: 44, y: 1.6, z: 40 }, siege: { room: 'com' },
  patches: [[0, 47, 66, 53, 'asphalt'], [8, 2, 13, 47, 'asphalt'], [13, 2, 104, 4.4, 'asphalt'], [16, 24, 64, 30, 'pave'], [56, 30, 66, 46, 'pave'], [30, 53, 64, 58, 'pave'], [64, 44, 70, 50, 'pave'], [12, 72, 36, 75, 'pave'], [34, 46, 38, 47, 'pave'], [70, 44, 88, 48.5, 'pave'], [86, 26, 102, 48.5, 'pave']],
  signs: [['ইসলামিক ইউনিভার্সিটি অব টেকনোলজি', 2.42, 6.3, 50, S, 8.6, .7, { res: 4, bg: '#efe6cf', fg: '#7d1e12' }], ['ISLAMIC UNIVERSITY OF TECHNOLOGY · OIC', 2.42, 5.72, 50, S, 8.6, .36, { res: 4, bg: '#efe6cf', fg: '#7d1e12', plain: true }],
    ['একাডেমিক ভবন', 22, 3.05, 24.16, 0, 3.2, .5, { res: 2, bg: '#e8dfc6', fg: '#6d1d12' }], ['প্রশাসনিক ভবন', 20, 3.05, 55.84, Math.PI, 3.2, .5, { res: 2, bg: '#e8dfc6', fg: '#6d1d12' }], ['মসজিদ-ই-জয়নব', 76, 5.6, 44.16, 0, 3.3, .6, { res: 3, bg: '#0f3b2a', fg: '#e9dcae' }],
    ['ক্যাফেটেরিয়া', 44, 2.95, 46.14, 0, 3.2, .5, { res: 2, bg: '#e8dfc6', fg: '#6d1d12' }], ['দক্ষিণ ছাত্রাবাস', 54.2, 3.05, 61.84, Math.PI, 4, .55, { res: 2, bg: '#e8dfc6', fg: '#6d1d12' }], ['জুতা খুলে প্রবেশ করুন', 65.86, 2.4, 31, -S, 2.6, .4, { res: 2, bg: '#0f3b2a', fg: '#e9dcae' }],
    ['ধূমপান নিষেধ', 27, 2.6, 16.36, Math.PI, 1.6, .36, { res: 2, bg: '#b3261a', fg: '#f4ead0' }], ['নিরাপত্তা চৌকি', 7.94, 2.75, 38.5, S, 2.4, .42, { res: 2 }]],
  furnish() {
    furnishRooms(this); const M = this.model.bind(this), pr = this.prop.bind(this);
    // the lake stops people, not bullets
    for (const [x0, z0, x1, z1] of PONDS) this.box(x0, -1.4, z0, x1, 1.1, z1, 'metal', 1, { rail: true, prop: true });
    for (const [x, z, k, t] of TREES) { const r = [.34, .26, .2][t] * k; this.box(x - r, 0, z - r, x + r, 4, z + r, 'wood', 200, { prop: true, tree: true }); }
    // the five pillars at the main gate stand in the gateway itself
    this.box(66.3, 0, 22.5, 68.9, 24, 25.1, 'brick', 300, { prop: true }); // minaret
    for (let i = 0; i < 5; i++) this.box(1.6, 0, 44.2 + i * 2.9 - .45, 2.5, 7.2, 44.2 + i * 2.9 + .45, 'brick', 200, { prop: true });
    for (const [x, z] of [[20, 27.4], [30, 27.4], [50, 27.4], [60, 27.4], [60, 55.6], [44, 55.6], [74, 46.4], [90, 46.4], [34, 49.6 - 4]]) pr('bench', x, z, 2.2, .48, .55, 'wood', 10);
    for (const [x, z, a] of [[22, 50.5, 1.57], [58, 51, 1.5], [9.5, 16, 0], [72, 47, 3.1]]) M('covered_car', x, z, a, { mat: 'metal', pen: 40 }); pr('rickshaw', 6.4, 55, 1.2, 1.7, 2.3, 'metal', 8); pr('rickshaw', 7.8, 40.5, 1.2, 1.7, 2.3, 'metal', 8); pr('stall2', 32, 40, 2.6, 2.2, 1.6, 'wood', 12);
    for (const [x, z, a] of [[7.5, 45, 0], [7.5, 55, 0], [63, 50, 1.57]]) M('concrete_road_barrier', x, z, a, { mat: 'brick', pen: 90 }); for (const [x, z] of [[13.6, 47.6], [35.4, 47.5], [57.5, 47.6], [14, 26], [65.6, 26], [33.4, 57.5], [63.6, 57.4], [86.6, 48]]) M('street_lamp_01', x, z, 0, { soft: true });
    for (const [x, z] of [[36.6, 33.4], [56.5, 41], [65.2, 78.5], [13.5, 72.6], [64.6, 5]]) { M('metal_trash_can', x, z, 0); M('trashbag', x + .8, z + .2, 1, { soft: true }); } for (const [x, z] of [[66.5, 55], [60, 82], [101, 30]]) M('painted_wooden_bench', x, z, 1.57);
    // red-brick piers along the fronts, clear of doors and windows
    this.piers = []; for (const b of iut.BUILDINGS) if (b.piers) { const n = iut.BLOCKS.filter(k => k.b === b.id).reduce((m, k) => Math.max(m, k.n), 0), h = n * 3.6 + .9;
      for (const [a, c, lo, hi, o] of [['H', b.z0, b.x0, b.x1, -1], ['H', b.z1, b.x0, b.x1, 1], ['V', b.x0, b.z0, b.z1, -1], ['V', b.x1, b.z0, b.z1, 1]]) {
        if (b.id === 'msq' && a === 'V' && o < 0) continue; const k = Math.max(2, Math.round((hi - lo) / b.piers));
        for (let i = 0; i <= k; i++) { const p = lo + (hi - lo) * i / k, x = a === 'H' ? p : c + o * .3, z = a === 'H' ? c + o * .3 : p, w = a === 'H' ? .62 : .5, d = a === 'H' ? .5 : .62;
          if ([...this.doors, ...this.windows].some(q => q.axis === a && Math.abs((a === 'H' ? q.z : q.x) - c) < .2 && Math.abs((a === 'H' ? q.x : q.z) - p) < (q.ext && this.doors.includes(q) ? 1.35 : 1.1))) continue;
          this.piers.push({ x, z, w, h, d }); this.box(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, 'brick', 200, { prop: true }); } } }
    // goalposts on the playing field
    for (const x of [72, 98]) { for (const s of [-1, 1]) this.box(x - .06, 0, 14 + s * 3.66 - .06, x + .06, 2.44, 14 + s * 3.66 + .06, 'metal', 30, { prop: true }); }
  },
  decor(B, r, L) {
    // the five pillars and the arch beam of the main gate
    for (let i = 0; i < 5; i++) { const z = 44.2 + i * 2.9; B.box('redb', 2.05, 3.6, z, .9, 7.2, .9, 0, .5); B.box('concrete', 2.05, 7.28, z, 1.1, .16, 1.1); B.box('concrete', 2.05, .08, z, 1.1, .16, 1.1); }
    B.box('concrete', 2.05, 6.05, 50, .7, 1.4, 12.6, 0, .5);
    // red-brick piers and concrete sunshades give the buildings their deep, shadowed fronts
    for (const q of L.piers) B.box('redb', q.x, q.h / 2, q.z, q.w, q.h, q.d, 0, .5);
    for (const b of this.BUILDINGS) if (b.piers) { const n = this.BLOCKS.filter(k => k.b === b.id).reduce((m, k) => Math.max(m, k.n), 0);
      for (const [a, c, lo, hi, o] of [['H', b.z0, b.x0, b.x1, -1], ['H', b.z1, b.x0, b.x1, 1], ['V', b.x0, b.z0, b.z1, -1], ['V', b.x1, b.z0, b.z1, 1]]) {
        if (b.id === 'msq' && a === 'V' && o < 0) continue;
        for (let f = 1; f <= n; f++) { const y = f * 3.6 - .32; B.box('concrete', a === 'H' ? (lo + hi) / 2 : c + o * .5, y, a === 'H' ? c + o * .5 : (lo + hi) / 2, a === 'H' ? hi - lo + .6 : .9, .14, a === 'H' ? .9 : hi - lo + .6, 0, .5); }
        const ly = n * 3.6 + .9; B.box('redb', a === 'H' ? (lo + hi) / 2 : c + o * .05, ly - .45, a === 'H' ? c + o * .05 : (lo + hi) / 2, a === 'H' ? hi - lo + .3 : .32, .9, a === 'H' ? .32 : hi - lo + .3, 0, .5); B.box('concrete', a === 'H' ? (lo + hi) / 2 : c, ly + .03, a === 'H' ? c : (lo + hi) / 2, a === 'H' ? hi - lo + .5 : .5, .07, a === 'H' ? .5 : hi - lo + .5);
      } }
    // Masjid-e-Zainab: a shallow dome on a drum, crescent finial, and the minaret at the north-west corner
    const dx = 78, dz = 35, top = 7.2; B.cyl('redb', dx, top + .7, dz, 4.6, 1.4, 'y', 40, 4.6, .5); B.cyl('concrete', dx, top + 1.45, dz, 4.8, .12, 'y', 40);
    for (let i = 0; i < 9; i++) { const a0 = i / 9 * Math.PI / 2, a1 = (i + 1) / 9 * Math.PI / 2, y = top + 1.5 + Math.sin(a0) * 3.2, rr = Math.cos(a0) * 4.5, r1 = Math.cos(a1) * 4.5; B.cyl('white', dx, y + (Math.sin(a1) - Math.sin(a0)) * 1.6, dz, rr, (Math.sin(a1) - Math.sin(a0)) * 3.2, 'y', 40, r1); }
    B.cyl('chrome', dx, top + 5.1, dz, .05, 1.1, 'y', 8); B.cyl('yellow', dx, top + 5.75, dz, .16, .06, 'x', 14);
    const mx = 67.6, mz = 23.8; /* collision in furnish */ B.box('redb', mx, 9, mz, 2.6, 18, 2.6, 0, .5); for (const y of [6, 12]) B.box('concrete', mx, y, mz, 2.9, .18, 2.9); B.box('concrete', mx, 18.1, mz, 3.6, .25, 3.6); for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) B.box('redb', mx + u * 1.7, 18.7, mz + v * 1.7, u ? .16 : 3.4, .95, v ? .16 : 3.4, 0, .5);
    B.box('white', mx, 20.6, mz, 2, 3, 2); B.box('concrete', mx, 22.2, mz, 2.3, .2, 2.3); B.cyl('white', mx, 23.3, mz, 1.05, 2, 'y', 4, .05); B.cyl('yellow', mx, 24.6, mz, .14, .05, 'x', 14); for (let y = 2.4; y < 17; y += 3.3) for (const [u, v] of [[0, 1.31], [1.31, 0]]) B.box('dark', mx + u, y, mz + v, u ? .03 : .3, 1.3, v ? .03 : .3);
    // mihrab niche and minbar on the west (qibla) wall of the prayer hall
    B.box('marble', 70.22, 1.9, 35, .3, 3.8, 2.6, 0, .5); B.box('dark', 70.36, 1.25, 35, .1, 2.5, 1.5); B.cyl('dark', 70.36, 2.5, 35, .75, .1, 'x', 20); B.box('carpet2', 70.38, 3.45, 35, .02, .5, 2.2); for (let i = 0; i < 6; i++) B.box('wood', 71.2 + i * .28, .17 + i * .17, 32.6, .28, .34 + i * .34, .9, 0, .6);
    // prayer rows on the carpet
    for (let z = 27.5; z < 43; z += 1.25) B.box('carpet', 78.4, .006, z, 15.4, .012, 1.2, 0, 1.2); for (let z = 27.5; z < 43; z += 1.25) B.box('carpet2', 78.4, .013, z + .58, 15.4, .004, .035);
    // ghat steps from the mosque down into the lake
    for (let i = 0; i < 6; i++) B.box('concrete', 84, -.08 - i * .1, 49.3 + i * .45, 8, .16, .5, 0, .5);
    // playing field lines and goals
    for (const [x, z, w, d] of [[85, 6.2, 30, .1], [85, 21.8, 30, .1], [70.2, 14, .1, 15.6], [99.8, 14, .1, 15.6], [85, 14, .1, 15.6]]) B.box('white', x, -.036, z, w, .01, d); for (const x of [72, 98]) { for (const s of [-1, 1]) B.box('white', x, 1.22, 14 + s * 3.66, .12, 2.44, .12); B.box('white', x, 2.44, 14, .12, .12, 7.44); }
    // kerbs along the roads, and lamp posts' bases
    for (const [x, z, w, d] of [[33, 46.9, 66, .18], [33, 53.1, 66, .18], [12.9, 25, .18, 44], [7.9, 25, .18, 44]]) B.box('concrete', x, -.02, z, w, .16, d, 0, .5);
    void r; void L;
  },
};
