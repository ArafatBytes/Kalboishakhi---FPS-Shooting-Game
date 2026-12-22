// People take up room. Nobody walks through anybody: bodies push apart at the shoulders, walkers steer round whoever is in the way,
// and in a doorway they turn sideways and squeeze past instead of getting stuck.
const near = (a, b) => Math.abs(a.y - b.y) < 1.4;
export const BODY = .74, SQUEEZE = .46;
// How much room two people need. A kneeling prisoner or a cowering worker takes up less.
const room = (a, b) => a.squeeze > 0 || b.squeeze > 0 ? SQUEEZE : a.surrendered || b.surrendered || a.state === 'cower' || b.state === 'cower' ? .62 : BODY;
// Pushes one person out of all the others. share: how much of the overlap this person gives way (the rest is the other's job).
export function apart(me, all, share = .6, most = .09) {
  let sx = 0, sz = 0, hit = null; for (const o of all) {
    if (o === me || !o.alive || !near(o.pos, me.pos)) continue; let dx = me.pos.x - o.pos.x, dz = me.pos.z - o.pos.z, q = Math.hypot(dx, dz); const r = room(me, o); if (q >= r) continue;
    if (q < .01) { const a = (me.id || 0) * 2.4; dx = Math.cos(a); dz = Math.sin(a); q = 1; hit = o; sx += dx * .05; sz += dz * .05; continue; }
    const k = (r - q) * share / q; sx += dx * k; sz += dz * k; hit = o;
  }
  const l = Math.hypot(sx, sz); if (l > most) { sx *= most / l; sz *= most / l; } me.pos.x += sx; me.pos.z += sz; return hit;
}
// Bends a walking direction round people ahead. Returns [dx, dz], still of length 1. Two who meet both keep to their left, as traffic does here.
export function steer(me, dx, dz, all) {
  let ax = 0, az = 0; for (const o of all) {
    if (o === me || !o.alive || !near(o.pos, me.pos)) continue; const x = o.pos.x - me.pos.x, z = o.pos.z - me.pos.z, f = x * dx + z * dz; if (f < .05 || f > 1.9) continue; const s = x * dz - z * dx; // s > 0: he is on my left
    if (Math.abs(s) > .8) continue; const w = (1 - f / 1.9) * (1 - Math.abs(s) / .8) * 1.5, moving = (o.speed || 0) > .4, side = Math.abs(s) < .16 && moving ? -1 : s > 0 ? 1 : -1; ax += -dz * side * w * 1; az += dx * side * w * 1;
  }
  if (!ax && !az) return [dx, dz]; const x = dx + ax, z = dz + az, l = Math.hypot(x, z) || 1; return [x / l, z / l];
}
// Is somebody, or a wall, right in front of the muzzle? Then the weapon comes down instead of going through him.
export function blocked(me, all, reach = 1.15, skip = null) {
  const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw); let b = 0; for (const o of all) { if (o === me || o === skip || !o.alive || !near(o.pos, me.pos)) continue; const x = o.pos.x - me.pos.x, z = o.pos.z - me.pos.z, f = x * fx + z * fz, s = Math.abs(x * fz - z * fx); if (f > .1 && f < reach && s < .42) b = Math.max(b, Math.min(1, (reach - f) / .35)); } return b;
}
