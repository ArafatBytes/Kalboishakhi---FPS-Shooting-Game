// Islamic University of Technology, Board Bazar, Gazipur: the "red heaven". The middle of the campus at real scale, laid out
// from OpenStreetMap (building outlines, lakes and roads, rotated 4.3 degrees so the campus grid lines up) and styled from photos:
// red brick everywhere, tall pointed arches cut deep into plain walls, arched railings along the lakes, round windows, palms
// along brick-paved roads. The academic building's south wing, the administrative building, the medical centre, the cafeteria and
// library, the auditorium and Masjid-e-Zainab with its minaret and the Five Fundamentals Gate standing in the lake.
// The residence halls, the rest of the academic complex and the playing field lie beyond the wall. North is -z.
import { plan, Y } from '../mapkit.js';
import { furnishRooms } from '../furnish.js';
import { archWall, arcadeBoxes, bays } from '../arches.js';
const S = Math.PI / 2;
const row = (f, z0, z1, list) => list.map(([id, name, bn, type, x0, x1]) => [id, name, bn, type, x0, z0, x1, z1, f]);
// academic building, south wing: x 52..136, rooms z 1.5..8, corridor 8..10.5 behind the arcade
const XA = [55.2, 64.9, 74.6, 84.3, 94, 103.7, 113.4, 123.1, 132.8];
const AB = [
  [['eml', 'Electrical machines lab', 'ইলেকট্রিক্যাল মেশিন ল্যাব', 'lab'], ['cse1', 'Computer lab 1', 'কম্পিউটার ল্যাব ১', 'lab'], ['r101', 'Classroom 101', 'কক্ষ ১০১', 'class'], ['r102', 'Classroom 102', 'কক্ষ ১০২', 'class'], ['dept', 'Department office', 'বিভাগীয় অফিস', 'office'], ['r103', 'Classroom 103', 'কক্ষ ১০৩', 'class'], ['ele', 'Electronics lab', 'ইলেকট্রনিক্স ল্যাব', 'lab'], ['wc0', 'Toilets', 'শৌচাগার', 'toilet']],
  [['r201', 'Classroom 201', 'কক্ষ ২০১', 'class'], ['r202', 'Classroom 202', 'কক্ষ ২০২', 'class'], ['fac', 'Faculty rooms', 'শিক্ষক কক্ষ', 'office'], ['slib', 'Seminar library', 'সেমিনার লাইব্রেরি', 'library'], ['r203', 'Classroom 203', 'কক্ষ ২০৩', 'class'], ['net', 'Networking lab', 'নেটওয়ার্কিং ল্যাব', 'lab'], ['hod', 'Head of department', 'বিভাগীয় প্রধান', 'office'], ['wc1', 'Toilets', 'শৌচাগার', 'toilet']],
  [['gal', 'Gallery classroom', 'গ্যালারি কক্ষ', 'class'], ['r301', 'Classroom 301', 'কক্ষ ৩০১', 'class'], ['thes', 'Thesis lab', 'থিসিস ল্যাব', 'lab'], ['srv', 'Server room', 'সার্ভার কক্ষ', 'control'], ['exam', 'Exam control office', 'পরীক্ষা নিয়ন্ত্রণ', 'office'], ['r302', 'Classroom 302', 'কক্ষ ৩০২', 'class'], ['cr', 'Students’ common room', 'কমন রুম', 'lounge'], ['wc2', 'Toilets', 'শৌচাগার', 'toilet']],
];
const UP = ['lof', 'jrn', 'lwc', 'read', 'elib'];
const P = plan({
  stairs: [{ id: 'sa', name: 'Academic stairs', x0: 52, z0: 1.5, x1: 55.2, z1: 8, end: 1, fl: [0, 1] }, { id: 'sb', name: 'Academic east stairs', x0: 132.8, z0: 1.5, x1: 136, z1: 8, end: 1, fl: [0, 1] },
    { id: 'sd', name: 'Admin stairs', x0: 48, z0: 31, x1: 51.2, z1: 38, end: 1, fl: [0] }, { id: 'sl', name: 'Library stairs', x0: 104, z0: 37, x1: 107.2, z1: 44, end: 1, fl: [0] }, { id: 'su', name: 'Auditorium stairs', x0: 44, z0: 66, x1: 47.2, z1: 73, end: -1, fl: [0] }],
  rooms: [
    ...AB.flatMap((fl, f) => [...fl.map(([id, name, bn, type], i) => [id, name, bn, type, XA[i], 1.5, XA[i + 1], 8, f]), ['ac' + f, 'Academic corridor', 'করিডোর', 'hall', 52, 8, 136, 10.5, f]]),
    // medical centre
    ['mwait', 'Medical centre waiting', 'চিকিৎসা কেন্দ্র', 'wait', 12, 22, 22, 40], ['doc', "Doctor's room", 'ডাক্তারের কক্ষ', 'office', 22, 22, 32, 31], ['disp', 'Dispensary', 'ঔষধ বিতরণ', 'store', 32, 22, 42, 31], ['ward', 'Sick bay', 'রোগী কক্ষ', 'ward', 22, 31, 42, 40],
    // administrative building
    ...row(0, 31, 38, [['rec', 'Reception', 'অভ্যর্থনা', 'wait', 51.2, 60], ['reg', 'Registrar', 'রেজিস্ট্রার', 'office', 60, 70], ['acc', 'Accounts', 'হিসাব শাখা', 'office', 70, 80], ['adex', 'Controller of examinations', 'পরীক্ষা নিয়ন্ত্রক', 'office', 80, 94]]),
    ['ad0', 'Admin corridor', 'করিডোর', 'hall', 48, 38, 94, 40.5],
    ...row(0, 40.5, 45, [['pwr', 'Generator room', 'জেনারেটর কক্ষ', 'engine', 48, 54], ['sec', 'Security control', 'নিরাপত্তা নিয়ন্ত্রণ', 'control', 54, 62], ['it', 'IT centre', 'আইটি সেন্টার', 'control', 62, 72], ['recs', 'Records', 'নথি কক্ষ', 'store', 72, 82], ['wca', 'Toilets', 'শৌচাগার', 'toilet', 82, 94]]),
    ...row(1, 31, 38, [['vc', "Vice-Chancellor's office", 'উপাচার্যের কার্যালয়', 'lounge', 51.2, 62], ['pa', 'VC secretariat', 'উপাচার্য সচিবালয়', 'office', 62, 70], ['pvc', "Pro-VC's office", 'উপ-উপাচার্য', 'office', 70, 80], ['brd', 'Board room', 'বোর্ড রুম', 'meeting', 80, 94]]),
    ['ad1', 'Admin corridor', 'করিডোর', 'hall', 48, 38, 94, 40.5, 1],
    ...row(1, 40.5, 45, [['com', 'Communications room', 'যোগাযোগ কক্ষ', 'control', 48, 58], ['dsw', 'Students’ welfare', 'ছাত্রকল্যাণ', 'office', 58, 68], ['conf', 'Conference room', 'সম্মেলন কক্ষ', 'meeting', 68, 82], ['wcb', 'Toilets', 'শৌচাগার', 'toilet', 82, 94]]),
    // cafeteria (ground floor) and central library (first floor)
    ['csto', 'Cafeteria store', 'ভাঁড়ার', 'store', 104, 31, 107.2, 37], ...row(0, 31, 44, [['kit', 'Cafeteria kitchen', 'রান্নাঘর', 'kitchen', 107.2, 120], ['snack', 'Snack counter', 'নাস্তার কাউন্টার', 'shop', 120, 132], ['cwc', 'Toilets', 'শৌচাগার', 'toilet', 132, 144]]),
    ['cc0', 'Cafeteria corridor', 'করিডোর', 'hall', 104, 44, 144, 46.5], ['cafe', 'Cafeteria', 'ক্যাফেটেরিয়া', 'mess', 104, 46.5, 132, 72], ['shop', 'Book shop', 'বইয়ের দোকান', 'shop', 132, 46.5, 144, 58], ['copy', 'Photocopy shop', 'ফটোকপি', 'office', 132, 58, 144, 72],
    ['lst', 'Book store', 'বই গুদাম', 'store', 104, 31, 107.2, 37, 1], ...row(1, 31, 44, [['lof', 'Librarian', 'গ্রন্থাগারিক', 'office', 107.2, 120], ['jrn', 'Journals', 'জার্নাল কক্ষ', 'library', 120, 132], ['lwc', 'Toilets', 'শৌচাগার', 'toilet', 132, 144]]),
    ['cc1', 'Library corridor', 'করিডোর', 'hall', 104, 44, 144, 46.5, 1], ['read', 'Central library reading hall', 'কেন্দ্রীয় লাইব্রেরি', 'library', 104, 46.5, 132, 72, 1], ['elib', 'E-library', 'ই-লাইব্রেরি', 'lab', 132, 46.5, 144, 58, 1], ['stack', 'Book stacks', 'বইয়ের তাক', 'library', 132, 58, 144, 72, 1],
    // auditorium: a foyer with a gallery above, the hall itself two storeys tall
    ['foy', 'Auditorium foyer', 'অডিটোরিয়াম লবি', 'hall', 14, 58, 52, 66], ['aud', 'Auditorium', 'অডিটোরিয়াম', 'wait', 14, 66, 44, 97], ['av', 'void', '', 'void', 14, 66, 44, 97, 1], ['proj', 'Control room', 'নিয়ন্ত্রণ কক্ষ', 'control', 47.2, 66, 52, 73], ['grn', 'Green room', 'গ্রিন রুম', 'lounge', 44, 73, 52, 85], ['astor', 'Stage store', 'মঞ্চের গুদাম', 'store', 44, 85, 52, 97],
    ['gal1', 'Foyer gallery', 'গ্যালারি', 'hall', 14, 58, 52, 66, 1], ['snd', 'Sound room', 'সাউন্ড রুম', 'control', 47.2, 66, 52, 73, 1], ['reh', 'Rehearsal room', 'মহড়া কক্ষ', 'meeting', 44, 73, 52, 97, 1],
    // Masjid-e-Zainab
    ['pray', 'Prayer hall', 'নামাজের হল', 'prayer', 70, 85, 90, 111], ['pv', 'void', '', 'void', 70, 85, 90, 111, 1], ['wudu', 'Ablution hall', 'অজুখানা', 'toilet', 90, 85, 96, 95], ['imam', "Imam's room", 'ইমামের কক্ষ', 'office', 90, 95, 96, 103], ['mlib', 'Mosque library', 'মসজিদ পাঠাগার', 'library', 90, 103, 96, 111],
  ],
  doors: [['sa0', 'ac0', .5, 'o'], ['sb0', 'ac0', .5, 'o'], ['sa1', 'ac1', .5, 'o'], ['sb1', 'ac1', .5, 'o'], ['sa2', 'ac2', .5, 'o'], ['sb2', 'ac2', .5, 'o'], ...AB.flatMap((fl, f) => fl.map(([id]) => [id, 'ac' + f, .5])), ['eml', 'cse1', .5],
    ['mwait', 'doc', .5], ['mwait', 'ward', .5], ['doc', 'disp', .5], ['disp', 'ward', .5],
    ['sd0', 'ad0', .5, 'o'], ['sd1', 'ad1', .5, 'o'], ...['rec', 'reg', 'acc', 'adex', 'pwr', 'sec', 'it', 'recs', 'wca'].map(r => [r, 'ad0', .5]), ['rec', 'reg', .5], ...['vc', 'pa', 'pvc', 'brd', 'com', 'dsw', 'conf', 'wcb'].map(r => [r, 'ad1', .5]), ['vc', 'pa', .5], ['brd', 'pvc', .5],
    ['sl0', 'cc0', .5, 'o'], ['sl1', 'cc1', .5, 'o'], ['csto', 'kit', .5], ['lst', 'lof', .5], ...['kit', 'snack', 'cwc', 'cafe', 'shop', ...UP].map(r => [r, UP.includes(r) ? 'cc1' : 'cc0', .5]), ['cafe', 'copy', .5], ['shop', 'copy', .5], ['read', 'stack', .5], ['elib', 'stack', .5],
    ['su0', 'foy', .5, 'o'], ['su1', 'gal1', .5, 'o'], ['foy', 'aud', .25], ['foy', 'aud', .75], ['foy', 'proj', .5], ['aud', 'grn', .5], ['grn', 'astor', .5], ['aud', 'astor', .5], ['gal1', 'snd', .5], ['snd', 'reh', .5],
    ['wudu', 'pray', .5], ['imam', 'pray', .5], ['mlib', 'pray', .5], ['wudu', 'imam', .5]],
  out: [['ac0', 'w', .5], ['ac0', 'e', .5], ['ac0', 's', .2], ['ac0', 's', .5], ['ac0', 's', .8], ['mwait', 'n', .5], ['mwait', 'w', .5], ['ward', 's', .5], ['disp', 'e', .5],
    ['rec', 'n', .5], ['adex', 'n', .5], ['ad0', 'w', .5], ['ad0', 'e', .5], ['recs', 's', .5], ['cc0', 'w', .5], ['cc0', 'e', .5], ['cafe', 'w', .5], ['cafe', 's', .3], ['cafe', 's', .8], ['copy', 'e', .5],
    ['foy', 'n', .3], ['foy', 'n', .7], ['foy', 'w', .5], ['aud', 'w', .7], ['grn', 'e', .5], ['astor', 'e', .5], ['pray', 'n', .5], ['pray', 's', .5], ['pray', 'w', .7], ['wudu', 'e', .5], ['mlib', 'e', .5]],
  lamps: [...[20, 44, 68, 92, 116, 140, 162].map(x => Y(x, 19.6, .5)), ...[30, 54, 78, 102, 126].map(z => Y(10.6, z, .45)), ...[30, 54, 78, 102, 126].map(z => Y(166.4, z, .45)), ...[24, 52, 100, 128, 156].map(x => Y(x, 138.6, .45)),
    { ...Y(100, 80.5, .55), c: [1, .92, .8] }, { ...Y(100, 114, .5), c: [1, .92, .8] }, { ...Y(64, 82, .5), c: [1, .92, .8] }, Y(57, 52, .45), Y(98, 50, .45), Y(150, 40, .4), Y(136, 106, .4), Y(30, 49, .4), Y(86.6, 113.6, .35)],
});
// Lakes from OpenStreetMap (rotated and moved into game coordinates).
const LAKES = [[[14.1, 102], [24.6, 102.3], [41.1, 102.7], [60, 103.1], [59.2, 137.2], [13.3, 136]], [[151.5, 55.3], [159.7, 55.2], [159.8, 133.9], [155.3, 133.3], [122.6, 97.1], [125.2, 77.5], [151.5, 77.4]], [[67.5, 114.8], [121.6, 114.4], [140, 136.3], [66.3, 136.8]]];
const BRIDGE = [81, 112.5, 85, 139]; // the bridge from the mosque through the Five Fundamentals Gate to the south road
const inLake = (x, z, m = 0) => LAKES.some(L => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const [ax, az] = L[i], [bx, bz] = L[j]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } if (c) return true; if (!m) return false; return L.some((p, i) => { const [ax, az] = p, [bx, bz] = L[(i + 1) % L.length], l2 = (bx - ax) ** 2 + (bz - az) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l2)); return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) < m; }); });
// facades of deep pointed arches standing in front of the walls: [x0, z0, x1, z1, height, arch width, springing]
const SCREENS = [[52, 12.3, 136, 12.3, 11.4, 3, 7.2], [48, 29.3, 94, 29.3, 7.6, 2.6, 3.8], [102.3, 31, 102.3, 72, 7.6, 2.8, 4.3], [14, 56.3, 52, 56.3, 7.6, 3.4, 4.2], [97.9, 86, 97.9, 110, 7.4, 3.2, 4]];
const screenOpenings = ([x0, z0, x1, z1, , w, s]) => bays(Math.hypot(x1 - x0, z1 - z0), w, s, 'door', { r: w * .86, pier: .95 });
const BUILT = [[50, 0, 138, 13], [10, 20, 44, 42], [46, 28, 96, 47], [100, 29, 146, 74], [12, 54, 54, 99], [66, 81, 101, 113], [72, 122, 89, 129]];
const TREES = (() => {
  let s = 17; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, out = [], road = [[3, 12.5, 175, 19.5], [3, 12.5, 10, 147], [3, 139, 175, 147], [167, 12.5, 175, 147], ...BUILT, [BRIDGE[0] - 1, BRIDGE[1], BRIDGE[2] + 1, BRIDGE[3]], [160, 96, 165, 104]];
  const ok = (x, z, r) => x > 2 + r && x < 176 - r && z > 2 + r && z < 148 - r && !road.some(([a, b, c, d]) => x > a - r && x < c + r && z > b - r && z < d + r) && !inLake(x, z, r + .8) && !out.some(t => Math.hypot(t[0] - x, t[1] - z) < (t[3] === 3 ? 3.2 : 4.5) + r * .4);
  // royal palms line the roads, as in every photo of the campus
  for (let x = 14; x < 166; x += 8.5) { if (ok(x, 21, .4)) out.push([x, 21, 1, 3]); if (ok(x, 137.6, .4)) out.push([x, 137.6, 1, 3]); }
  for (let z = 26; z < 136; z += 8.5) { if (ok(11.5, z, .4)) out.push([11.5, z, 1, 3]); if (ok(165.6, z, .4)) out.push([165.6, z, 1, 3]); }
  for (const [x, z] of [[62, 80], [104.5, 80], [104.5, 112], [100, 26], [46, 26], [150, 50], [150, 22]]) if (ok(x, z, .4)) out.push([x, z, 1, 3]);
  for (let i = 0; i < 2000 && out.length < 120; i++) { const x = 4 + R() * 170, z = 4 + R() * 142, k = R() < .5 ? 0 : R() < .55 ? 1 : 2, r = [2.2, 1.6, 1.2][k]; if (ok(x, z, r)) out.push([+x.toFixed(1), +z.toFixed(1), +(.8 + R() * .45).toFixed(2), k]); }
  return out;
})();
const dark = 'dark', brick = 'redb';
export const iut = {
  id: 'iut', name: 'IUT campus, Gazipur', bn: 'আইইউটি ক্যাম্পাস, গাজীপুর', note: 'The red-brick campus at Board Bazar, at real scale: deep pointed arches, Masjid-e-Zainab and its minaret in the lakes, the Five Fundamentals Gate, palm-lined brick roads.', sheet: 'Islamic University of Technology, Board Bazar',
  YARD: { x0: 0, z0: 0, x1: 178, z1: 150 }, ...P, lakes: LAKES, bridges: [BRIDGE], trees: TREES,
  BUILDINGS: [{ id: 'ab', name: 'Academic building', x0: 52, z0: 1.5, x1: 136, z1: 10.5, wall: 'office', fac: brick, ceil: 'ceilw', floor: 'tile' }, { id: 'med', name: 'Medical centre', x0: 12, z0: 22, x1: 42, z1: 40, wall: 'office', fac: brick, ceil: 'ceilw' },
    { id: 'adm', name: 'Administrative building', x0: 48, z0: 31, x1: 94, z1: 45, wall: 'office', fac: brick, ceil: 'ceilw', floor: 'marble' }, { id: 'cl', name: 'Cafeteria and library', x0: 104, z0: 31, x1: 144, z1: 72, wall: 'office', fac: brick, ceil: 'ceilw' },
    { id: 'aud', name: 'Auditorium', x0: 14, z0: 58, x1: 52, z1: 97, wall: 'office', fac: brick, ceil: 'ceilw', floor: 'wood' }, { id: 'msq', name: 'Masjid-e-Zainab', x0: 70, z0: 85, x1: 96, z1: 111, wall: 'office', fac: brick, floor: 'marble', ceil: 'ceilw' }],
  BLOCKS: [{ x0: 52, z0: 1.5, x1: 136, z1: 10.5, n: 3, b: 'ab' }, { x0: 12, z0: 22, x1: 42, z1: 40, n: 1, b: 'med' }, { x0: 48, z0: 31, x1: 94, z1: 45, n: 2, b: 'adm' }, { x0: 104, z0: 31, x1: 144, z1: 72, n: 2, b: 'cl' },
    { x0: 14, z0: 58, x1: 52, z1: 66, n: 2, b: 'aud' }, { x0: 44, z0: 66, x1: 52, z1: 97, n: 2, b: 'aud' }, { x0: 14, z0: 66, x1: 44, z1: 97, n: 2, b: 'aud', hollow: true }, { x0: 70, z0: 85, x1: 90, z1: 111, n: 2, b: 'msq', hollow: true }, { x0: 90, z0: 85, x1: 96, z1: 111, n: 1, b: 'msq' }],
  ENTRIES: [{ id: 'gate', name: 'Main gate, highway side', x: 175.4, z: 100, yaw: S }, { id: 'acad', name: 'Academic road', x: 30, z: 16, yaw: -S }, { id: 'west', name: 'West road', x: 2.6, z: 80, yaw: -S }, { id: 'south', name: 'South road', x: 60, z: 147.6, yaw: 0 }, { id: 'lake', name: 'Lakeside walk', x: 150, z: 147.6, yaw: 0 }, { id: 'field', name: 'Playing field side', x: 175.4, z: 30, yaw: S }],
  ground: 'lawn', menu: { x: 58, y: 2.3, z: 143, yaw: -.95, pitch: .1 }, power: { room: 'pwr', side: 's' }, tune: { x: 120, y: 1.6, z: 50 }, siege: { room: 'com' },
  patches: [[4, 13.5, 174, 18.5, 'pave'], [4, 13.5, 9, 145.5, 'pave'], [4, 140, 174, 145.5, 'pave'], [168, 13.5, 173, 145.5, 'pave'], [52, 11, 136, 13.5, 'pave'], [46, 27, 96, 31, 'pave'], [96, 18.5, 102, 80, 'pave'], [100, 29, 104, 74, 'pave'], [12, 46, 56, 58, 'pave'],
    [56, 45, 66, 85, 'pave'], [62, 78, 106, 85, 'pave'], [96, 85, 106, 114, 'pave'], [62, 85, 70, 113, 'pave'], [62, 111, 106, 114, 'pave'], [24, 18.5, 28, 22, 'pave'], [120, 18.5, 124, 31, 'pave'], [144, 30, 150, 74, 'pave'], [52, 58, 56, 98, 'pave'], [12, 97, 62, 101, 'pave']],
  signs: [['ইসলামিক ইউনিভার্সিটি অব টেকনোলজি', 160.96, 2.15, 100, -S, 7.4, .6, { res: 4, bg: '#7d2a1c', fg: '#f2e6c8' }], ['ISLAMIC UNIVERSITY OF TECHNOLOGY (IUT) · OIC', 160.96, 1.6, 100, -S, 7.4, .34, { res: 4, bg: '#7d2a1c', fg: '#f2e6c8', plain: true }],
    ['একাডেমিক ভবন', 94, 10.2, 12.64, 0, 5, .7, { res: 3, bg: '#7d2a1c', fg: '#f2e6c8' }], ['প্রশাসনিক ভবন', 71, 6.9, 28.96, Math.PI, 4.4, .6, { res: 3, bg: '#7d2a1c', fg: '#f2e6c8' }], ['ক্যাফেটেরিয়া ও কেন্দ্রীয় লাইব্রেরি', 101.96, 6.9, 51.5, -S, 6, .6, { res: 3, bg: '#7d2a1c', fg: '#f2e6c8' }],
    ['অডিটোরিয়াম', 33, 7.15, 55.96, Math.PI, 3.6, .6, { res: 3, bg: '#7d2a1c', fg: '#f2e6c8' }], ['মসজিদ-ই-জয়নব', 98.24, 6.95, 98, S, 4.4, .6, { res: 3, bg: '#0f3b2a', fg: '#e9dcae' }], ['চিকিৎসা কেন্দ্র', 27, 3.3, 21.86, Math.PI, 3.2, .5, { res: 2, bg: '#e8dfc6', fg: '#6d1d12' }],
    ['জুতা খুলে প্রবেশ করুন', 96.14, 2.4, 90, S, 2.6, .4, { res: 2, bg: '#0f3b2a', fg: '#e9dcae' }], ['ধূমপান নিষেধ', 94, 2.6, 10.36, Math.PI, 1.6, .36, { res: 2, bg: '#b3261a', fg: '#f4ead0' }]],
  furnish() {
    furnishRooms(this); const M = this.model.bind(this), pr = this.prop.bind(this), box = (x0, y0, z0, x1, y1, z1) => this.box(x0, y0, z0, x1, y1, z1, 'brick', 200, { prop: true });
    for (const [x, z, k, t] of TREES) { const r = [.34, .26, .2, .2][t] * k; box(x - r, 0, z - r, x + r, 4, z + r); }
    for (const q of SCREENS) arcadeBoxes(0, q[0], q[1], q[2], q[3], q[4], .6, screenOpenings(q), box);
    // the gate: a brick block with one tall pointed arch over the bridge; the minaret; the name wall at the main entrance
    arcadeBoxes(0, 79, 125.7, 87, 125.7, 13, 3.4, [{ u: 4, w: 3.2, s: 8.9, k: 'door' }], box); box(98.2, 0, 81.2, 100.8, 22, 83.8); box(161, 0, 96, 163.2, 2.8, 104);
    for (const [x, z, a] of [[24, 49, 0], [44, 49, 0], [60, 120.5, 1], [109, 77, 0], [123, 77, 0], [30, 100, 0]]) pr('bench', x, z, a ? .55 : 2.2, .48, a ? 2.2 : .55, 'wood', 10);
    for (const [x, z, a] of [[70, 16, 1.57], [78, 16, 1.57], [146, 16.2, 1.57], [170.5, 60, 0], [6.5, 110, 0], [150, 142.8, 1.57]]) M('covered_car', x, z, a, { mat: 'metal', pen: 40 }); for (const [x, z] of [[171, 112], [171, 116], [6.4, 60]]) pr('rickshaw', x, z, 1.2, 1.7, 2.3, 'metal', 8); pr('stall2', 148, 24, 2.6, 2.2, 1.6, 'wood', 12);
    for (const [x, z] of [[36.5, 20.6], [98, 76], [148, 76], [64, 46.5], [9.8, 50], [166, 120]]) { M('metal_trash_can', x, z, 0); M('trashbag', x + .8, z + .2, 1, { soft: true }); }
  },
  decor(B) {
    for (const q of SCREENS) { const [x0, z0, x1, z1, h] = q; archWall(B, brick, x0, z0, x1, z1, 0, h, .6, screenOpenings(q)); B.box('concrete', (x0 + x1) / 2, h + .04, (z0 + z1) / 2, Math.abs(x1 - x0) + .7, .08, Math.abs(z1 - z0) + .7); }
    // the roof between each arcade and its building, at the top of the arches
    for (const [x0, x1, z0, z1, y] of [[52, 136, 10.5, 12.6, 11.3], [48, 94, 29, 31, 7.5], [102, 104, 31, 72, 7.5], [14, 52, 56, 58, 7.5], [96, 98.2, 86, 110, 7.3]]) B.box('concrete', (x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, .25, z1 - z0, 0, .5);
    // round portholes along the auditorium and the library, and rounded corners on the auditorium
    for (let z = 70; z < 95; z += 4.2) { B.cyl(dark, 13.87, 5.4, z, .55, .06, 'x', 20); B.cyl(dark, 52.13, 5.4, z, .55, .06, 'x', 20); } for (let x = 108; x < 142; x += 4.4) B.cyl(dark, x, 6.2, 72.13, .5, .06, 'z', 20);
    for (const [x, z] of [[14, 97], [52, 97]]) B.cyl(brick, x, 3.6, z, 1.1, 7.2, 'y', 20, 1.1, 1);
    // Masjid-e-Zainab: the bowl-shaped cut with its stepped brick grille, on the north wall
    for (let i = 0; i < 7; i++) { const w = 9 - i * 1.25, y = 6.6 - i * .55; B.box(dark, 80, y, 84.86, w, .55, .12); for (let k = 0; k < Math.floor(w / .55); k++) if ((k + i) % 2) B.box(brick, 80 - w / 2 + .27 + k * .55, y, 84.8, .26, .26, .14); }
    // the minaret: a round brick shaft with a square open lantern and a flat cap
    const mx = 99.5, mz = 82.5; B.cyl(brick, mx, 9.5, mz, 1.25, 19, 'y', 28, 1.25, 1); B.box('concrete', mx, 19.1, mz, 3.4, .25, 3.4);
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(brick, mx + u * 1.45, 21.1, mz + v * 1.45, .5, 3.8, .5, 0, 1); for (const y of [19.6, 22.6]) for (const [u, v] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) B.box(brick, mx + u * 1.45, y, mz + v * 1.45, u ? .5 : 3.4, .5, v ? .5 : 3.4, 0, 1);
    B.box('concrete', mx, 23.1, mz, 4, .3, 4); B.cyl('white', mx, 22.4, mz, .5, .1, 'y', 14);
    // mihrab on the qibla (west) wall, the minbar, and the carpet rows
    B.box('marble', 70.22, 2, 98, .3, 4, 2.8, 0, .5); B.box(dark, 70.36, 1.3, 98, .1, 2.6, 1.6); B.cyl(dark, 70.36, 2.6, 98, .8, .1, 'x', 20); for (let i = 0; i < 6; i++) B.box('wood', 71.2 + i * .28, .17 + i * .17, 95, .28, .34 + i * .34, .9, 0, .6);
    for (let x = 71.6; x < 89.5; x += 1.25) { B.box('carpet', x, .006, 98, 1.2, .012, 25.4, 0, 1.2); B.box('carpet2', x - .58, .013, 98, .035, .004, 25.4); }
    // the bridge over the south lake: deck, arched sides above the water, arched railings
    const [bx0, , bx1] = BRIDGE; B.box('pave', (bx0 + bx1) / 2, -.06, 125.75, bx1 - bx0, .12, 23.5, 0, .8);
    for (const x of [bx0, bx1]) { archWall(B, brick, x, 114, x, 137.4, -1.35, 1.32, .3, bays(23.4, 2, .2, 'round', { b: .2, pier: .9 })); archWall(B, brick, x, 114, x, 137.4, .05, .9, .24, bays(23.4, .62, .52, 'round', { b: .12, pier: .5 }).filter(o => Math.abs(o.u - 11.7) > 2.2)); B.box('concrete', x, .99, 125.7, .34, .07, 23.4); }
    // the Five Fundamentals Gate: a tall brick block with a pointed arch over the bridge, and five fins standing in the lake
    archWall(B, brick, 79, 125.7, 87, 125.7, -.9, 13.9, 3.4, [{ u: 4, w: 3.2, s: 8.9, k: 'door', r: 2.8 }]); B.box('concrete', 83, 13.04, 125.7, 8.1, .1, 3.5);
    for (let i = 0; i < 5; i++) B.box(brick, 73.8 + i * 1.2, 6.1, 125.7, .48, 14, 3.4, 0, 1);
    // the diagonal walk between the lakes
    { const ax = 123.5, az = 105, bx = 150, bz = 137, l = Math.hypot(bx - ax, bz - az); B.box('pave', (ax + bx) / 2, -.04, (az + bz) / 2, 5, .1, l, Math.atan2(bx - ax, bz - az), .8); }
    // the name wall at the main entrance
    B.box(brick, 162.1, 1.4, 100, 2.2, 2.8, 8, 0, 1); B.box('concrete', 162.1, 2.84, 100, 2.4, .1, 8.2);
    // kerbs along the brick roads
    for (const [x, z, w, d] of [[89, 18.6, 170, .2], [9.1, 79, .2, 127], [167.9, 79, .2, 127], [89, 139.9, 158, .2]]) B.box('concrete', x, .02, z, w, .2, d, 0, .5);
    // beyond the wall: the rest of the academic complex to the north, the residence halls to the west, the playing field to the east
    const block = (x0, z0, x1, z1, h, [a, c, lo, hi], rows, hall) => { B.box(brick, (x0 + x1) / 2, h / 2, (z0 + z1) / 2, x1 - x0, h, z1 - z0, 0, 1); B.box('concrete', (x0 + x1) / 2, h + .05, (z0 + z1) / 2, x1 - x0 + .3, .1, z1 - z0 + .3);
      const n = Math.floor((hi - lo) / 3.4); for (let f = 0; f < rows; f++) for (let i = 0; i < n; i++) { const u = lo + (i + .5) * (hi - lo) / n, y = 1.4 + f * 3.4; if (hall && i % 5 === 2) continue; const round = hall && (i + f) % 3 === 0, H_ = a === 'H';
        if (round) B.cyl(dark, H_ ? u : c, y + .7, H_ ? c : u, .55, .1, H_ ? 'z' : 'x', 16); else { B.box(dark, H_ ? u : c, y + .55, H_ ? c : u, H_ ? 1.3 : .1, 1.9, H_ ? .1 : 1.3); B.cyl(dark, H_ ? u : c, y + 1.5, H_ ? c : u, .65, .1, H_ ? 'z' : 'x', 3); } }
      if (hall) for (let u = lo + 8; u < hi - 4; u += 17) B.cyl(brick, a === 'H' ? u : c, h / 2 + .3, a === 'H' ? c : u, 2.2, h + .6, 'y', 18, 2.2, 1); };
    block(10, -34, 176, -6, 11.6, ['H', -5.94, 10, 176], 3, false); block(-30, 8, -8, 60, 14.2, ['V', -7.94, 8, 60], 4, true); block(-30, 70, -8, 140, 14.2, ['V', -7.94, 70, 140], 4, true); block(-24, -40, 6, -6, 14.2, ['H', -5.94, -24, 6], 4, true);
    B.box('lawn', 225, -.06, 100, 90, .1, 120, 0, .3); block(186, 6, 226, 30, 7.4, ['V', 185.94, 6, 30], 2, false);
  },
};
