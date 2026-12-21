// Weapon statistics. The models live in assets/ and are built by tools/guns.py.
export const GUNS = {
  kr7: { name: 'KR-7 carbine', auto: true, rpm: 720, dmg: 40, pen: 30, mag: 30, mags: 4, kick: .011, spread: .022, reload: 2.4, snd: 'rifle', ads: .2 },
  mp: { name: 'Tuntuni SMG', auto: true, rpm: 900, dmg: 27, pen: 14, mag: 32, mags: 5, kick: .007, spread: .024, reload: 2.1, snd: 'smg', ads: .15 },
  dhol: { name: 'Dhol-12 shotgun', auto: false, rpm: 75, dmg: 15, pellets: 9, pen: 10, mag: 7, mags: 3, kick: .045, spread: .035, reload: 3.2, snd: 'shotgun', ads: .22 },
  // carried by special enemies only
  da: { name: 'Da', melee: true, auto: false, rpm: 60, dmg: 48, pen: 0, mag: 1, mags: 0, kick: 0, spread: 0, reload: .1, snd: 'whoosh', ads: .1 },
  sn: { name: 'Marksman rifle', mesh: 'kr7', auto: false, rpm: 34, dmg: 82, pen: 60, mag: 5, mags: 4, kick: .03, spread: .001, reload: 3.4, snd: 'rifle', ads: .3 },
  lmg: { name: 'Light machine gun', mesh: 'kr7', auto: true, rpm: 620, dmg: 34, pen: 45, mag: 90, mags: 2, kick: .01, spread: .03, reload: 5.5, snd: 'rifle', ads: .3 },
  s9: { name: 'S9 sidearm', auto: false, rpm: 380, dmg: 28, pen: 12, mag: 15, mags: 3, kick: .016, spread: .02, reload: 1.6, snd: 'pistol', ads: .12 },
};
