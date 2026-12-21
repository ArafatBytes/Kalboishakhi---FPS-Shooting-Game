// M.V. Rupali-7, a three-deck river launch tied up at a ghat, with its terminal building on the quay.
import { plan, Y } from '../mapkit.js';
import { furnishRooms } from '../furnish.js';
const deck2 = (f, p, vip) => { // the passenger decks repeat: cross hall, corridor with cabins on both sides, cross hall at the main stairs
  const z = vip ? [[16.5, 24], [24, 31.5]] : [[16.5, 21.5], [21.5, 26.5], [26.5, 31.5]], n = vip ? 'VIP Cabin ' : 'Cabin ', b = vip ? 'ভিআইপি কেবিন ' : 'কেবিন ', D = '০১২৩৪৫৬৭৮৯', bn = i => D[i];
  return { rooms: [[`fore${f}`, 'Fore hall', 'সামনের হল', 'hall', 34, 14, 48, 16.5, f], [`cor${f}`, 'Cabin corridor', 'করিডোর', 'hall', 39.9, 16.5, 42.1, 31.5, f], [`mid${f}`, 'Stair hall', 'সিঁড়ি হল', 'hall', 34, 31.5, 48, 34, f], ...z.flatMap(([a, c], i) => [[`${p}w${i}`, n + (i * 2 + 1), b + bn(i * 2 + 1), vip ? 'lounge' : 'cabin', 34, a, 39.9, c, f], [`${p}e${i}`, n + (i * 2 + 2), b + bn(i * 2 + 2), 'cabin', 42.1, a, 48, c, f]]), [`wc${f}`, 'Washroom', 'শৌচাগার', 'toilet', 34, 34, 39.4, 40, f], [`pass${f}`, 'Pantry passage', 'প্যান্ট্রি', 'hall', 42.6, 34, 48, 40, f]],
    doors: [[`sf${f}`, `fore${f}`, .5, 'o'], [`sm${f}`, `mid${f}`, .5, 'o'], [`fore${f}`, `cor${f}`, .5], [`cor${f}`, `mid${f}`, .5], [`mid${f}`, `wc${f}`, .5], [`mid${f}`, `pass${f}`, .5], ...z.flatMap((_, i) => [[`${p}w${i}`, `cor${f}`, .5], [`${p}e${i}`, `cor${f}`, .5]])] };
};
const A = deck2(1, 'c'), B = deck2(2, 'v', true);
const P = plan({
  stairs: [{ id: 'sf', name: 'Fore stairs', x0: 44.8, z0: 8, x1: 48, z1: 14, end: 1, fl: [0, 1] }, { id: 'sm', name: 'Main stairs', x0: 39.4, z0: 34, x1: 42.6, z1: 40, end: -1, fl: [0, 1] }, { id: 'st', name: 'Terminal stairs', x0: 16.8, z0: 26, x1: 20, z1: 32, end: -1, fl: [0, 1] }],
  rooms: [
    ['bow', 'Cargo bow', 'মালের ডেক', 'store', 34, 4, 44.8, 14], ['rope', 'Rope locker', 'দড়ির ঘর', 'store', 44.8, 4, 48, 8], ['lower', 'Lower deck', 'নিচের ডেক', 'deckhall', 34, 14, 48, 34], ['galley', 'Galley', 'রান্নাঘর', 'kitchen', 34, 34, 39.4, 40], ['tea', 'Tea stall', 'চায়ের দোকান', 'shop', 42.6, 34, 48, 40], ['engine', 'Engine room', 'ইঞ্জিন রুম', 'engine', 34, 40, 48, 54], ['crew', 'Crew quarters', 'সারেং কক্ষ', 'bunk', 34, 54, 48, 60],
    ['salon', 'First-class salon', 'প্রথম শ্রেণি', 'lounge', 34, 4, 44.8, 14, 1], ...A.rooms, ['dining', 'Dining saloon', 'খাবার ঘর', 'mess', 34, 40, 48, 54, 1], ['stern', 'Stern deck', 'পেছনের ডেক', 'deck', 34, 54, 48, 60, 1],
    ['bridge', 'Wheelhouse', 'সুকানির ঘর', 'control', 34, 4, 44.8, 14, 2], ...B.rooms, ['owner', "Owner's suite", 'মালিকের কক্ষ', 'lounge', 34, 40, 48, 50, 2], ['aft', 'Aft deck', 'উপরের ডেক', 'deck', 34, 50, 48, 54, 2],
    ['wait', 'Waiting hall', 'যাত্রী বিশ্রামাগার', 'wait', 2, 14, 20, 26], ['ticket', 'Ticket office', 'টিকিট ঘর', 'office', 2, 26, 9, 32], ['stall', 'Snack stall', 'খাবার দোকান', 'shop', 9, 26, 16.8, 32], ['cargo', 'Cargo shed', 'মালগুদাম', 'store', 2, 32, 20, 44],
    ['thall', 'Terminal hall', 'টার্মিনাল হল', 'hall', 2, 23.5, 20, 26, 1], ['port', 'Port office', 'বন্দর কার্যালয়', 'office', 2, 14, 11, 23.5, 1], ['radio', 'Signal room', 'সংকেত কক্ষ', 'control', 11, 14, 20, 23.5, 1], ['rest', 'Rest room', 'বিশ্রাম কক্ষ', 'bunk', 2, 26, 9, 32, 1], ['twc', 'Toilets', 'শৌচাগার', 'toilet', 9, 26, 16.8, 32, 1], ['customs', 'Customs store', 'কাস্টমস গুদাম', 'store', 2, 32, 20, 44, 1], ['troof', 'Terminal roof', 'ছাদ', 'deck', 2, 14, 20, 44, 2],
  ],
  doors: [['bow', 'rope', .5], ['bow', 'lower', .5], ['sf0', 'lower', .5, 'o'], ['sm0', 'lower', .5, 'o'], ['lower', 'galley', .5], ['lower', 'tea', .5], ['galley', 'engine', .5], ['tea', 'engine', .5], ['engine', 'crew', .5], ...A.doors, ['salon', 'fore1', .4], ['pass1', 'dining', .5], ['wc1', 'dining', .4], ['dining', 'stern', .5], ...B.doors, ['bridge', 'fore2', .4], ['pass2', 'owner', .5], ['owner', 'aft', .5],
    ['wait', 'ticket', .5], ['wait', 'stall', .5], ['st0', 'wait', .5, 'o'], ['ticket', 'cargo', .5], ['stall', 'cargo', .5], ['st1', 'thall', .5, 'o'], ['port', 'thall', .5], ['radio', 'thall', .5], ['port', 'radio', .4], ['rest', 'thall', .5], ['twc', 'thall', .5], ['rest', 'customs', .5]],
  out: [['lower', 'w', .361], ['engine', 'w', .458], ['wait', 'w', .5], ['wait', 'e', .5], ['cargo', 'w', .6], ['cargo', 'e', .3], ['wait', 'n', .5], ['st2', 'n', .5]],
  lamps: [Y(24.5, 8), Y(24.5, 22), Y(24.5, 36), Y(24.5, 50), Y(-2, 12), Y(-2, 40), Y(10, 52), Y(30.9, 32, .35)],
});
const YARD = { x0: -8, z0: -6, x1: 60, z1: 66 }, W = -1.4;
export const launch = {
  id: 'launch', name: 'M.V. Rupali-7', bn: 'রূপালী-৭ লঞ্চ', note: 'A three-deck river launch at a rainy ghat: tight cabins, an engine room, and only two gangways.', sheet: 'M.V. Rupali-7 at Badamtoli ghat', YARD, ...P, water: true, fences: 'wns', wallTo: 27.6,
  BUILDINGS: [{ id: 'ship', name: 'Launch', x0: 34, z0: 4, x1: 48, z1: 60, wall: 'hull', fac: 'hull', floor: 'plank', ceil: 'ceilm' }, { id: 'term', name: 'Terminal', x0: 2, z0: 14, x1: 20, z1: 44, wall: 'paint', fac: 'exta' }],
  BLOCKS: [{ x0: 34, z0: 4, x1: 48, z1: 50, n: 3, b: 'ship' }, { x0: 34, z0: 50, x1: 48, z1: 54, n: 2, b: 'ship', deck: true }, { x0: 34, z0: 54, x1: 48, z1: 60, n: 1, b: 'ship', deck: true }, { x0: 2, z0: 14, x1: 20, z1: 44, n: 2, b: 'term', deck: true }, { x0: 16.8, z0: 26, x1: 20, z1: 32, n: 3, b: 'term', cap: true }],
  ENTRIES: [{ id: 'gang1', name: 'Fore gangway', x: 25.5, z: 21.5, yaw: -Math.PI / 2 }, { id: 'gang2', name: 'Aft gangway', x: 25.5, z: 46.5, yaw: -Math.PI / 2 }, { id: 'tw', name: 'Terminal front door', x: -3, z: 20, yaw: -Math.PI / 2 }, { id: 'tn', name: 'Terminal north door', x: 11, z: 9.5, yaw: Math.PI }, { id: 'tc', name: 'Cargo shed door', x: -3, z: 39, yaw: -Math.PI / 2 }],
  ground: 'asphalt', patches: [[27, -6, 28, 66, 'concrete', .02]], menu: { x: 21.5, y: 2.1, z: 4, yaw: -2.35, pitch: .09 }, power: { room: 'engine', side: 'w' }, tune: { x: 45, y: 2, z: 37 }, siege: { room: 'radio' },
  signs: [['এম ভি রূপালী-৭', 33.86, 9.3, 26, -Math.PI / 2, 9, 1.1, { res: 4 }], ['ঢাকা — চাঁদপুর — বরিশাল', 33.86, 5.6, 26, -Math.PI / 2, 7, .7, { res: 3, bg: '#e9e4d2', fg: '#1c4a63' }], ['বাদামতলী লঞ্চ ঘাট', 1.86, 6.3, 20, -Math.PI / 2, 6.4, .9, { res: 3 }], ['লঞ্চ ঘাট', 20.14, 5.6, 20, Math.PI / 2, 4, .8, { res: 2 }], ['টিকিট', 7.2, 2.5, 25.86, Math.PI, 1.6, .4, { bg: '#1d5a48', fg: '#f0e7c8' }], ['লাইফ জ্যাকেট পরুন', 41, 2.6, 14.14, 0, 2.6, .45, { bg: '#b3261a', fg: '#f4ead0', res: 2 }]],
  furnish() {
    furnishRooms(this); const M = this.model.bind(this), pr = this.prop.bind(this), rail = (x0, z0, x1, z1, y1 = 1.1) => this.box(x0, W, z0, x1, y1, z1, 'metal', 1, { rail: true, prop: true });
    // the river: an invisible edge stops people, not bullets
    for (const [x0, z0, x1, z1] of [[28, -6, 34, 20], [28, 23, 34, 45], [28, 48, 34, 66], [34, -6, 48, 3.8], [34, 60.2, 48, 66], [48.2, -6, 60, 66]]) rail(x0, z0, x1, z1);
    for (const z of [20, 23, 45, 48]) pr('gangrail', 31, z, 6, 1, .06, 'metal', 1); for (let z = -4; z < 64; z += 4) if (Math.abs(z - 21.5) > 2 && Math.abs(z - 46.5) > 2) pr('bollard', 27.5, z, .34, .5, .34, 'metal', 60);
    M('covered_car', 9, 4, .1, { mat: 'metal', pen: 40 }); pr('truck', -4.6, 50, 2.4, 2.4, 5.6, 'metal', 45); pr('rickshaw', 22.5, 12, 1.2, 1.7, 2.3, 'metal', 8); pr('rickshaw', 22.8, 30.5, 1.2, 1.7, 2.3, 'metal', 8); pr('stall2', 6, 52, 2.6, 2.2, 1.6, 'wood', 12); pr('stall2', 14, 54, 2.6, 2.2, 1.6, 'wood', 12); pr('stall2', 20, 6, 2.6, 2.2, 1.6, 'wood', 12);
    for (const [x, z] of [[23.6, 26], [24.4, 41], [22.8, 53], [-4, 8]]) { pr('bales', x, z, 2.2, 1.5, 1.4, 'sack', 70); M('Barrel_01', x, z + 1.6, 0); M('wooden_crate_01', x + .1, z - 1.5, .2); } for (const [x, z, a] of [[25, 15.5, 0], [25, 34, .1], [23, 60, 1.4]]) M('concrete_road_barrier', x, z, a, { mat: 'brick', pen: 90 }); for (const [x, z] of [[-6, 24], [-6, 34]]) M('street_lamp_01', x, z, 0, { soft: true });
  },
  decor(B) { // hull below the deck line, funnel, mast and lifebuoys
    B.box('hullred', 41, -.75, 32, 14.4, 1.4, 56.4, 0, .4); B.box('hullred', 41, -.6, 3, 9, 1.1, 2.4, 0, .4); B.cyl('blue', 41, 12.2, 45, .7, 3, 'y', 22, .62); B.cyl('red', 41, 12.9, 45, .72, .5, 'y', 22, .7); B.cyl('dark', 41, 13, 8, .07, 5, 'y', 8); B.box('dark', 41, 14.4, 8, 3.2, .06, .06); for (const y of [2.6, 6.2]) for (const z of [17.33, 24, 30.67]) { B.cyl('red', 33.84, y - .75, z, .36, .07, 'x', 22); B.cyl('white', 33.82, y - .75, z, .2, .09, 'x', 18); }
    for (const z of [21.5, 46.5]) { B.box('plank', 31, -.06, z, 6.2, .12, 3, 0, .7); for (let x = 28.5; x < 34; x += .5) B.box('dark', x, .015, z, .05, .03, 2.9); } B.box('concrete', 27.9, -.8, 30, .3, 1.7, 72, 0, .4); for (const z of [6, 20, 44, 58]) B.cyl('dark', 33.6, -.3, z, .32, 1, 'x', 14);
  },
};
