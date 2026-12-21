// Meghna Jute Mill No. 4 and its compound, laid out by hand.
import { SH, stairs, stairRooms, stairLamps, L, U, Y } from '../mapkit.js';
import { SIZES } from '../level.js';
const STAIRS = stairs([
  { id: 'sw', name: 'West stairs', x0: 5.9, z0: 5.3, x1: 9, z1: 11, end: 1, fl: [0] }, { id: 'se', name: 'East stairs', x0: 32.9, z0: 5.3, x1: 36, z1: 11, end: 1, fl: [0] },
  { id: 'sq', name: 'Quarters stairs', x0: 82.8, z0: 34, x1: 86, z1: 40, end: 1, fl: [0, 1] }, { id: 'sd', name: 'Admin stairs', x0: 32.6, z0: 48, x1: 36, z1: 54, end: -1, fl: [0, 1] },
]);
const F = (f, a) => a.map(([id, name, x0, z0, x1, z1, o]) => ({ id, name, x0, z0, x1, z1, f, ...o }));
const YARD = { x0: -20, z0: -18, x1: 96, z1: 62 };
const BUILDINGS = [
  { id: 'mill', name: 'Mill', x0: 0, z0: 0, x1: 44, z1: 30, wall: 'plaster', fac: 'brick', beams: true },
  { id: 'godown', name: 'Godown', x0: 58, z0: 0, x1: 86, z1: 24, wall: 'block', fac: 'brick', beams: true },
  { id: 'quarters', name: "Workers' quarters", x0: 58, z0: 34, x1: 86, z1: 48, wall: 'paint', fac: 'extp' },
  { id: 'admin', name: 'Admin block', x0: 4, z0: 42, x1: 36, z1: 54, wall: 'beige', fac: 'exta' },
];
const BLOCKS = [
  { x0: 0, z0: 0, x1: 44, z1: 14, n: 2, b: 'mill' }, { x0: 0, z0: 14, x1: 12, z1: 30, n: 1, b: 'mill' }, { x0: 12, z0: 14, x1: 32, z1: 30, n: 2, b: 'mill', hollow: true }, { x0: 32, z0: 14, x1: 44, z1: 30, n: 1, b: 'mill' },
  { x0: 58, z0: 0, x1: 86, z1: 24, n: 1, b: 'godown' }, { x0: 58, z0: 34, x1: 86, z1: 48, n: 3, b: 'quarters' }, { x0: 4, z0: 42, x1: 36, z1: 54, n: 2, b: 'admin', deck: true }, { x0: 32.6, z0: 48, x1: 36, z1: 54, n: 3, b: 'admin', cap: true },
];
const ROOMS = [
  ...stairRooms(STAIRS),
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
const BN = { office: 'ম্যানেজারের কক্ষ', records: 'নথি কক্ষ', canteen: 'ক্যান্টিন', dorm: 'শয়ন কক্ষ', gen: 'জেনারেটর', guard: 'প্রহরী কক্ষ', loading: 'মাল খালাস', loom: 'তাঁত ঘর', dye: 'রং ঘর', bale: 'বেল গুদাম', packing: 'প্যাকিং', weigh: 'ওজন ঘর', tools: 'যন্ত্রপাতি', bunka: 'কক্ষ ১', bunkb: 'কক্ষ ২', wash: 'গোসলখানা', mess: 'মেস', common: 'বৈঠকখানা', care: 'তত্ত্বাবধায়ক', clinic: 'চিকিৎসা কেন্দ্র', accounts: 'হিসাব শাখা', meeting: 'সভা কক্ষ', switch: 'বিদ্যুৎ কক্ষ', director: 'পরিচালকের কক্ষ', archive: 'পুরাতন নথি', drawing: 'নকশা শাখা', flat: 'কর্মচারী বাসা', tank: 'পাম্প ঘর', fam1: 'বাসা ১', fam2: 'বাসা ২', bath1: 'গোসলখানা', school: 'নৈশ বিদ্যালয়', union: 'শ্রমিক ইউনিয়ন', linen: 'কাপড় ঘর', conf: 'সম্মেলন কক্ষ', ledger: 'খাতা শাখা', comp: 'কম্পিউটার কক্ষ', bunkc: 'কক্ষ ৩', bunkd: 'কক্ষ ৪', bath2: 'গোসলখানা', club: 'ক্যারম ক্লাব', loft: 'কাপড় শুকানো', den: 'প্রবেশ নিষেধ' }; for (const r of ROOMS) r.bn = BN[r.id];
const ENTRIES = [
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
const LAMPS = [
  L(3.4, 5, 8, 1), L(12.5, 5, 7, .7), L(19, 4, 8, .9), L(24, 7.5, 8, .9), L(30, 5.5, 8, .65, [1, .6, .35]),
  L(40, 5, 7, .8, [.75, .95, 1]), L(3, 12.5, 7, .55), L(14, 12.5, 7, .55), L(24, 12.5, 7, .55), L(36, 12.5, 7, .55),
  L(6, 17, 7, .9), L(6, 25.5, 9, .9), L(16, 18, 9, .85), L(28, 18, 9, .85), L(16, 26.5, 9, .85), L(28, 26.5, 9, .3),
  L(38, 18, 8, .8, [.6, 1, .8]), L(38, 26, 8, .6), Y(-7, 22), Y(15, 36.5), Y(51, 23), Y(17, -7, .4),
  L(63, 5, 9, .9), L(71, 5, 9, .75), L(63, 12, 9, .85), L(71, 12, 9, .9), L(63, 19.5, 9, .7), L(71, 19.5, 9, .9), L(81, 5, 8, .95), L(81, 13.5, 7, .85, [.85, 1, .95]), L(81, 20.5, 7, .7),
  L(62, 41.25, 7, .6), L(72, 41.25, 7, .55), L(82, 41.25, 7, .6), L(62.5, 37, 7, .65, [1, .66, .38]), L(71.5, 37, 7, .6, [1, .66, .38]), L(79.4, 37, 7, .95, [.78, .95, 1]), L(64, 45.2, 8, .9), L(74.5, 45.2, 7, .8), L(82.5, 45.2, 6, .75, [1, .7, .42]),
  L(9, 45, 7, .85), L(9, 51, 7, .8), L(19, 45, 7, 1, [.82, .96, 1]), L(30, 45, 8, .85), L(19.5, 51, 7, .85), L(29, 51, 7, .7, [.7, .9, 1]),
  Y(49, 41, .55), Y(90, 10, .5), Y(90, 41, .5), Y(71, 29, .55), Y(40, 50, .5), Y(-6, 47, .45), Y(20, 58, .45),
  // stairwells, then the upper floors
  ...stairLamps(STAIRS),
  U(1, 3.2, 5, 8, 1, [1, .8, .55]), U(1, 12.5, 5.5, 7, .6), U(1, 19, 5.5, 8, .95, [.92, .97, 1]), U(1, 24.4, 5.5, 8, .9, [.92, .97, 1]), U(1, 30, 5.5, 8, .7, [1, .66, .4]), U(1, 38.6, 8, 8, .8, [.75, .95, 1]), U(1, 41.8, 2.6, 6, .55, [.75, .95, 1]), U(1, 6, 12.5, 7, .55), U(1, 17, 12.5, 7, .5), U(1, 28, 12.5, 7, .5), U(1, 40, 12.5, 7, .55),
  ...[[17, 18], [27, 18], [17, 26], [27, 26]].map(([x, z]) => ({ ...U(1, x, z, 11, .75, [1, .88, .66]), hy: 6.1, bay: true })),
  U(1, 62.5, 37, 7, .7, [1, .7, .42]), U(1, 71.5, 37, 7, .65, [1, .7, .42]), U(1, 79.4, 37, 7, .8, [.78, .95, 1]), U(1, 62, 41.25, 7, .5), U(1, 74, 41.25, 7, .5), U(1, 64, 45.2, 8, .95, [.92, .97, 1]), U(1, 74.5, 45.2, 7, .8), U(1, 82.5, 45.2, 6, .6),
  U(1, 8, 48, 9, .9), U(1, 14, 48, 9, .9), U(1, 22.5, 45, 7, .85), U(1, 31.5, 45, 7, .7), U(1, 22, 51, 7, .75, [.7, .9, 1]), U(1, 29, 51, 7, .7, [.7, .9, 1]),
  U(2, 62.5, 37, 7, .55, [1, .6, .34]), U(2, 71.5, 37, 7, .6, [1, .6, .34]), U(2, 79.4, 37, 7, .7, [.78, .95, 1]), U(2, 62, 41.25, 7, .45), U(2, 74, 41.25, 7, .45), U(2, 64, 45.2, 8, .9, [1, .8, .5]), U(2, 74.5, 45.2, 7, .5), U(2, 82.5, 45.2, 6, .7, [1, .5, .3]),
];
function furnish() {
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
    dress.call(this);
    this.breaker = { x: 43.4, z: 8 }; this.gen = { x: 40, z: 5.2 };
  }

// Everything that makes the rooms look lived in.
function dress() {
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
    upper.call(this, { M, P, pr, desk, table, boxes, bed, sink, locker, bales }); M('covered_car', 40.5, 45.5, .05, { mat: 'metal', pen: 40 }); M('covered_car', 48.5, 56, 1.4, { mat: 'metal', pen: 40 }); pr('truck', 92, 26, 2.4, 2.4, 5.6, 'metal', 45); pr('truck', 53, -9, 2.4, 2.4, 5.6, 'metal', 45);
    for (const [x, z, a] of [[47.5, 32, 0], [50, 32.4, .15], [-10, 38, 1.4], [70, 30.5, 0], [74, 53, .1], [90, 5, 1.5]]) M('concrete_road_barrier', x, z, a, { mat: 'brick', pen: 90 }); for (const [x, z] of [[47, 8], [89.5, 20], [2, 57], [57, 52], [-3, 33.5]]) { M('Barrel_01', x, z, 0); M('Barrel_02', x + .8, z + .3, 1); M('old_tyre', x - .9, z + .5, 0, { soft: true }); }
    for (const [x, z] of [[56.9, 2.2], [37.3, 52], [87, 45], [-1, 7]]) { M('trashbag', x, z, r() * 6, { soft: true }); M('trashbag', x + .5, z + .5, r() * 6, { soft: true }); } for (const [x, z, a] of [[56.8, 15, -PI / 2], [87.2, 36.2, PI / 2], [37.2, 47.5, PI / 2], [45.2, 8.4, PI / 2]]) P('exterior_aircon_unit', x, 0, z, a); bales(90.5, 32, 2.2, 1.5, 1.4); bales(66, 57, 3.2, 2.2, 1.4); M('wooden_crate_01', 44.8, 36.4, .4); M('wooden_crate_02', 46.4, 37, .1); M('wooden_picnic_table', 80, 53.5, .1);
    for (const [x, z] of [[49, 34], [93, 44], [-16, 20], [40, -12], [70, -8], [2, 40]]) M('street_lamp_01', x, z, 0, { soft: true });
  }

  // Furniture for the first and second floors.
function upper({ M, P, pr, desk, table, boxes, bed, sink, locker, bales }) {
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

// Pipes under the ceilings, painted bay stripes and notice boards.
function decor(B) {
  for (const [x0, x1, z] of [[58.3, 75.7, .3], [58.3, 75.7, 23.7], [58.3, 82.6, 40.3], [4.3, 13.7, 53.7], [25.3, 32.4, 48.3]]) for (const y of [2.8, 2.95, 3.08]) B.cyl(y > 3 ? 'red' : 'metal', (x0 + x1) / 2, y, z, .035, x1 - x0, 'x', 8);
  for (const [z0, z1, x] of [[.3, 23.7, 75.7], [42.3, 53.7, 13.7], [34.3, 39.7, 82.6]]) for (const y of [2.85, 3]) B.cyl('metal', x, y, (z0 + z1) / 2, .04, z1 - z0, 'z', 8);
  for (const x of [14, 19, 25, 30.4]) B.box('yellow', x, .004, 22, .09, .008, 15);
  for (const [x0, x1, z] of [[.3, 43.7, 11.3], [12.3, 31.7, 14.3]]) for (const y of [2.75, 2.95]) B.cyl('metal', (x0 + x1) / 2, y, z, .045, x1 - x0, 'x', 8);
  for (const [x, z, w, d] of [[2, .17, .9, .03], [23, 10.83, 1.2, .03], [6.5, 14.17, 1, .03]]) { B.box('wood', x, 1.8, z, w, .7, d); B.box('paper', x - .2, 1.85, z + (z < 5 || z > 14 ? .02 : -.02), .22, .3, .02, 0, .5); B.box('paper', x + .15, 1.75, z + (z < 5 || z > 14 ? .02 : -.02), .25, .2, .02); }
}
export const mill = { id: 'mill', name: 'Meghna Jute Mill', bn: 'মেঘনা জুট মিল', note: 'A working mill, a godown, workers’ quarters and offices around a muddy yard.', sheet: 'Meghna Jute Mill No. 4', YARD, BUILDINGS, BLOCKS, STAIRS, ROOMS, ENTRIES, WALLS, LAMPS, furnish, decor, ground: 'mud', patches: [[45, -17.5, 57, 61.5, 'asphalt'], [-19.5, 31, 57, 41, 'asphalt'], [57, 25, 95.5, 33, 'asphalt'], [86.7, 33, 95.5, 61, 'track'], [-19.5, 20, -1, 31, 'track']], menu: { x: -9.5, y: 1.9, z: 35.5, yaw: -.95, pitch: .05 }, tune: { x: 26.3, y: 1.9, z: 1.2 },
  signs: [['মেঘনা জুট মিলস লিঃ  নং ৪', 22, 6.35, 30.2, 0, 11, 1.1, { res: 4 }], ['মেঘনা জুট মিলস লিঃ  নং ৪', -.2, 5.6, 7, -Math.PI / 2, 6, .8, { res: 3 }], ['শ্রমিক নিবাস', 57.8, 6.7, 44, -Math.PI / 2, 4.4, .75, { res: 3 }], ['প্রশাসনিক ভবন', 12, 6.7, 41.8, Math.PI, 4.6, .75, { res: 3 }], ['গুদাম ঘর', 57.8, 2.75, 13.2, -Math.PI / 2, 2.8, .55, { res: 2 }], ['ধূমপান নিষেধ', 20, 2.05, 14.13, 0, 1.5, .4, { bg: '#b3261a', fg: '#f4ead0' }], ['নিরাপত্তা সবার আগে', 27.5, 2.4, 29.87, Math.PI, 3, .5, { bg: '#1d5a48', fg: '#f0e7c8', res: 2 }], ['আগুন লাগলে ঘণ্টা বাজান', 26, 2.3, 11.13, 0, 1.8, .36, { bg: '#b3261a', fg: '#f4ead0', res: 2 }], ['দুনিয়ার মজদুর|এক হও', 74.5, SH + 2.1, 47.87, Math.PI, 2.2, .8, { bg: '#a3221a', fg: '#f6e9b8', res: 2 }]],
  PARAPETS: [{ a: 'H', f: 42, s: 4, e: 36, fl: 2 }, { a: 'H', f: 54, s: 4, e: 32.6, fl: 2 }, { a: 'V', f: 4, s: 42, e: 54, fl: 2 }, { a: 'V', f: 36, s: 42, e: 48, fl: 2 }], beams: [[11.88, 29.88, 32.12, 30.12, 1]], radio: { x: 3.2, z: 5.3, px: 3.2, py: .93, pz: 4.3 } };
