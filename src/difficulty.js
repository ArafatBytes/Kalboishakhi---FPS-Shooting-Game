// Four difficulty levels. Everything the enemy AI does differently is listed here, so it can be tuned in one place.
//  n        hostiles in the compound            react    seconds before the first shot
//  err      aim error (radians)                 see/hear how quickly they notice, how far they hear
//  yield    added chance to surrender           fake     share of surrenders that are a trick
//  vest     share wearing body armour           support  metres over which an alarm brings help
//  flank    chance that helpers circle round    cover    chance to break contact between bursts
//  blind    chance to fire at the last position nade     chance to throw a cocktail bomb at a hidden target
//  smart    chance to hold an angle on a noise instead of walking into it
//  panic    chance to run when wounded          stair    how many wait at the top of a staircase
//  wires, locked  traps and locked doors        bomb, prep, waves, radio  mission timers and siege size
//  mix      special enemies among them (see enemies.js)   burn, hunt  seconds between burned evidence and hunter groups
//  hit      damage the players take             squad    health of the AI officers
export const LEVELS = [
  { id: 'easy', name: 'Easy', bn: 'সহজ', note: 'Few, nervous men. They aim badly, act alone and often give up.', n: 10, mix: { lookout: 1, rusher: 2 }, burn: 120, hunt: 60, react: .85, err: .062, see: .6, hear: .65, yield: .22, fake: 0, vest: 0, support: 0, flank: 0, cover: .1, blind: 0, nade: 0, smart: .1, panic: .45, stair: 0, wires: 3, locked: .12, bomb: 900, prep: 60, waves: 3, radio: 15, hit: .6, squad: 140, guns: ['s9', 's9', 'mp', 'dhol'] },
  { id: 'normal', name: 'Normal', bn: 'স্বাভাবিক', note: 'They call nearby friends, take cover and search for you.', n: 16, mix: { lookout: 1, rusher: 2, shield: 1, sniper: 1, bomber: 1 }, burn: 90, hunt: 48, react: .45, err: .037, see: 1, hear: 1, yield: .02, fake: .1, vest: .1, support: 9, flank: .25, cover: .4, blind: .2, nade: 0, smart: .3, panic: .2, stair: 1, wires: 6, locked: .22, bomb: 720, prep: 45, waves: 3, radio: 10, hit: 1, squad: 100, guns: ['s9', 'mp', 'kr7', 'dhol'] },
  { id: 'hard', name: 'Hard', bn: 'কঠিন', note: 'They work as a team: flank, fire through doors, throw cocktails and wait on the stairs.', n: 20, mix: { lookout: 2, rusher: 3, shield: 2, sniper: 2, bomber: 1, heavy: 1 }, burn: 70, hunt: 38, react: .3, err: .026, see: 1.3, hear: 1.25, yield: -.06, fake: .2, vest: .35, support: 18, flank: .5, cover: .7, blind: .55, nade: .3, smart: .55, panic: .08, stair: 2, wires: 9, locked: .28, bomb: 600, prep: 35, waves: 4, radio: 8, hit: 1.15, squad: 100, guns: ['mp', 'kr7', 'kr7', 'dhol'] },
  { id: 'nightmare', name: 'Nightmare', bn: 'দুঃস্বপ্ন', note: 'Armoured and disciplined. They hear everything, hit hard and almost never give up.', n: 24, mix: { lookout: 2, rusher: 4, shield: 3, sniper: 3, bomber: 2, heavy: 2 }, burn: 55, hunt: 30, react: .18, err: .017, see: 1.7, hear: 1.6, yield: -.11, fake: .35, vest: .65, support: 32, flank: .75, cover: .9, blind: .8, nade: .55, smart: .75, panic: 0, stair: 4, wires: 12, locked: .35, bomb: 480, prep: 25, waves: 5, radio: 6, hit: 1.35, squad: 90, guns: ['mp', 'kr7', 'kr7', 'kr7', 'dhol'] },
];
export const levelOf = i => LEVELS[Math.max(0, Math.min(3, i | 0))];
