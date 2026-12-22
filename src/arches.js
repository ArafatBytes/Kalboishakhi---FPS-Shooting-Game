// Brick walls with arches cut through them: the pointed (lancet) arcades, arched railings and round windows of the IUT campus.
// A wall runs from (x0, z0) to (x1, z1) at height y0, is h tall and d thick. Its face is a flat shape with the openings cut out,
// extruded through the thickness, so the reveals show real depth.
import * as THREE from 'three';

// Pointed arch from a to b springing at s; r >= half the width (r = width gives the classic equilateral arch).
function pointed(p, a, b, s, r) {
  const w = b - a; r = Math.max(r, w / 2 + .001); const t = Math.acos((w / 2 - r) / r);
  p.absarc(a + r, s, r, Math.PI, t, true); p.absarc(b - r, s, r, Math.PI - t, 0, true);
}
// openings: [{ u, w, s, r, k }] u = centre along the wall, w = width, s = springing height, k: 'door' (open to the ground),
// 'pointed' (window with a pointed head from y = b), 'round' (round-headed window from b), 'circle' (porthole of radius w/2 at height s)
export function archWall(B, mat, x0, z0, x1, z1, y0, h, d, openings, uv = 1) {
  const L = Math.hypot(x1 - x0, z1 - z0); if (L < .05) return; const doors = openings.filter(o => o.k === 'door').sort((p, q) => p.u - q.u), sh = new THREE.Shape();
  sh.moveTo(0, 0); for (const o of doors) { const a = o.u - o.w / 2, b = o.u + o.w / 2; sh.lineTo(a, 0); sh.lineTo(a, o.s); pointed(sh, a, b, o.s, o.r ?? o.w * .85); sh.lineTo(b, 0); } sh.lineTo(L, 0); sh.lineTo(L, h); sh.lineTo(0, h); sh.lineTo(0, 0);
  for (const o of openings) {
    if (o.k === 'door') continue; const p = new THREE.Path(), a = o.u - o.w / 2, b = o.u + o.w / 2;
    if (o.k === 'circle') { p.absarc(o.u, o.s, o.w / 2, 0, Math.PI * 2, false); }
    else { p.moveTo(a, o.b); p.lineTo(b, o.b); p.lineTo(b, o.s); if (o.k === 'round') p.absarc(o.u, o.s, o.w / 2, 0, Math.PI, false); else { p.lineTo(b, o.s); const r = o.r ?? o.w * .85, t = Math.acos((o.w / 2 - r) / r); p.absarc(b - r, o.s, r, 0, Math.PI - t, false); p.absarc(a + r, o.s, r, t, Math.PI, false); } p.lineTo(a, o.b); }
    sh.holes.push(p);
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 7 }); g.translate(0, 0, -d / 2);
  const m = new THREE.Matrix4().makeRotationY(Math.atan2(-(z1 - z0), x1 - x0)); m.setPosition(x0, y0, z0); B.add(mat, g, m, uv);
}
// Evenly spaced openings along a wall of length L: n bays of width w.
export const bays = (L, w, s, k = 'door', o = {}) => { const n = Math.max(1, Math.floor((L - .6) / (w + (o.pier ?? .9)))), step = L / n; return Array.from({ length: n }, (_, i) => ({ u: step * (i + .5), w, s, k, ...o })); };
// The solid parts of an arcade, as collision boxes: the piers between door openings, full height.
export function arcadeBoxes(L0, x0, z0, x1, z1, h, d, openings, add) {
  const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, cuts = openings.filter(o => o.k === 'door').map(o => [o.u - o.w / 2, o.u + o.w / 2]).sort((p, q) => p[0] - q[0]); let t = 0;
  const seg = (a, b, y0, y1) => { if (b - a < .05) return; const ax = x0 + ux * a, az = z0 + uz * a, bx = x0 + ux * b, bz = z0 + uz * b; add(Math.min(ax, bx) - d / 2 * Math.abs(uz), y0, Math.min(az, bz) - d / 2 * Math.abs(ux), Math.max(ax, bx) + d / 2 * Math.abs(uz), y1, Math.max(az, bz) + d / 2 * Math.abs(ux)); };
  for (const [a, b] of cuts) { seg(t, a, 0, h); const o = openings.find(q => q.k === 'door' && Math.abs(q.u - (a + b) / 2) < .01); seg(a, b, o.s + o.w * .6, h); t = b; } seg(t, L, 0, h); void L0;
}
