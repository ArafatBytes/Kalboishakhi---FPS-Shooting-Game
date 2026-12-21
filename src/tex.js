// Procedural tiling textures (albedo + normal map) - no external image files.
import * as THREE from 'three';
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x, y, p, s) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const m = v => ((v % p) + p) % p, a = hash(m(xi), m(yi), s), b = hash(m(xi + 1), m(yi), s), c = hash(m(xi), m(yi + 1), s), d = hash(m(xi + 1), m(yi + 1), s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const fbm = (u, v, p, s, o = 4) => { let a = .5, r = 0, t = 0; for (let i = 0; i < o; i++) { r += a * noise(u * p, v * p, p, s + i); t += a; a *= .5; p *= 2; } return r / t; };
const mix = (a, b, t) => a + (b - a) * t, cl = x => Math.max(0, Math.min(1, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
function make(n, fn, bump) {
  const cv = () => { const c = document.createElement('canvas'); c.width = c.height = n; return c; }, col = cv(), nor = cv();
  const c = col.getContext('2d'), m = nor.getContext('2d'), ci = c.createImageData(n, n), ni = m.createImageData(n, n), h = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = fn(x / n, 1 - y / n), i = y * n + x; h[i] = r[3]; for (let k = 0; k < 3; k++) ci.data[i * 4 + k] = r[k] * 255; ci.data[i * 4 + 3] = 255; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4, dx = (h[y * n + (x + n - 1) % n] - h[y * n + (x + 1) % n]) * bump, dy = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) * bump, l = Math.hypot(dx, dy, 1);
    ni.data[i] = (dx / l * .5 + .5) * 255; ni.data[i + 1] = (dy / l * .5 + .5) * 255; ni.data[i + 2] = (1 / l * .5 + .5) * 255; ni.data[i + 3] = 255;
  }
  c.putImageData(ci, 0, 0); m.putImageData(ni, 0, 0);
  const T = (k, srgb) => { const t = new THREE.CanvasTexture(k); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { map: T(col, true), normalMap: T(nor, false) };
}
export function textures() {
  return {
    plaster: make(512, (u, v) => { // one tile = full wall height, painted dado below
      const y = v * 3.4, n = fbm(u, v, 6, 1), f = fbm(u, v, 40, 3, 3), damp = ss(.5, .75, fbm(u, v, 4, 9)) * ss(1.6, 0, y) + ss(.6, .8, fbm(u, v, 9, 5)) * ss(2.4, 3.4, y);
      const chip = ss(.66, .7, fbm(u, v, 10, 21)) * ss(2.2, .4, y); let c = y < 1.25 ? [.17, .36, .34] : [.71, .67, .55]; if (Math.abs(y - 1.27) < .03) c = [.4, .14, .09];
      c = mixc(c, [.24, .22, .16], cl(damp * .65)); c = mixc(c, [.55, .4, .32], chip); const k = .78 + n * .3 + f * .1; return [c[0] * k, c[1] * k, c[2] * k, n * .5 + f * .25 - chip * .5];
    }, 3),
    brick: make(512, (u, v) => {
      const R = 16, C = 8, r = Math.floor(v * R), uu = u * C + (r % 2) * .5, bx = Math.floor(uu) % C, fx = uu % 1, fy = v * R % 1, e = Math.min(fx * 2, (1 - fx) * 2, fy, 1 - fy), m = ss(.05, .13, e), n = fbm(u, v, 24, 7, 3);
      let c = mixc([.43, .19, .12], [.6, .3, .18], hash(bx, r, 4)); c = mixc([.36, .34, .3], c, m); c = mixc(c, [.13, .15, .1], ss(.45, .7, fbm(u, v, 5, 8)) * .5); const k = .7 + n * .5; return [c[0] * k, c[1] * k, c[2] * k, m * .7 + n * .3];
    }, 4),
    concrete: make(512, (u, v) => {
      const n = fbm(u, v, 5, 11, 5), f = fbm(u, v, 60, 12, 2), cr = Math.abs(fbm(u, v, 4, 31, 5) - .5) < .0016 && fbm(u, v, 3, 37, 2) > .5 ? 1 : 0, j = Math.min(u, 1 - u, v, 1 - v) < .006 ? 1 : 0, oil = ss(.6, .72, fbm(u, v, 4, 17));
      const k = (.32 + n * .2 + f * .06) * (1 - cr * .5 - j * .45); return [...mixc([k * 1.03, k, k * .92], [.08, .075, .065], oil * .6), n * .4 + f * .2 - cr * .6 - j * .8];
    }, 2),
    roof: make(256, (u, v) => { const w = Math.sin(u * Math.PI * 24) * .5 + .5, k = .38 + w * .12; return [...mixc([k, k * 1.03, k * 1.05], [.29, .2, .14], ss(.42, .78, fbm(u, v, 5, 41, 6)) * .7), w]; }, 8),
    wood: make(512, (u, v) => { const P = 6, p = Math.floor(u * P), e = Math.min(u * P % 1, 1 - u * P % 1), g = noise(u * 64, v * 4, 64, 50) * .6 + fbm(u, v, 16, 51 + p) * .4, k = .55 + .5 * g + hash(p, 1, 2) * .15, s = .4 + .6 * ss(.02, .06, e); return [.5 * k * s, .33 * k * s, .19 * k * s, g * .4 + s]; }, 3),
    metal: make(256, (u, v) => { const n = fbm(u, v, 6, 61), r = ss(.56, .74, fbm(u, v, 7, 66, 5)) * .8, k = .8 + n * .3 + noise(u * 8, v * 64, 64, 62) * .1; return [...mixc([.62 * k, .64 * k, .62 * k], [.42, .22, .11], r), n * .2 + r * .5]; }, 3),
    sack: make(256, (u, v) => { const w = Math.sin(u * Math.PI * 96) * Math.sin(v * Math.PI * 96) * .5 + .5, n = fbm(u, v, 5, 71), k = .55 + w * .3 + n * .35; return [.56 * k, .47 * k, .33 * k, w * .8 + n * .3]; }, 3),
    mud: make(512, (u, v) => { const n = fbm(u, v, 5, 81, 5), w = ss(.42, .36, n); let c = mixc([.2, .15, .1], [.12, .14, .08], ss(.5, .62, fbm(u, v, 7, 84))); c = mixc(c, [.05, .055, .06], w * .8); const k = .6 + n * .8; return [c[0] * k, c[1] * k, c[2] * k, w > .5 ? .3 : n]; }, 5),
    cloth: make(128, (u, v) => { const w = Math.sin(u * Math.PI * 64) * Math.sin(v * Math.PI * 64), n = fbm(u, v, 6, 91), k = .78 + w * .1 + n * .22; return [k, k, k, w * .5 + n]; }, 1.5),
  };
}
export function canvasTex(n, draw) { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export const radial = stops => canvasTex(128, (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); stops.forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, n, n); });
