// Blood: droplets thrown out of a wound, spatter on the wall or floor behind, drops where they land, drip trails from the
// wounded, and pools that spread slowly under bodies once they lie still. Everything is lit by the same baked room light as
// the walls, so blood is dark in the dark and glistens under a lamp.
import * as THREE from 'three';
import { canvasTex } from './tex.js';
import { lit } from './world.js';

let seed = 9; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Painted on a canvas: soft-edged, uneven, with satellite drops and a darker rim where it dries.
const TEXC = {};
function splatTex(kind) {
  return TEXC[kind] ||= canvasTex(512, (c, n) => {
    c.clearRect(0, 0, n, n); const blob = (x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.72, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); };
    const m = n / 2;
    if (kind === 'pool') { for (let i = 0; i < 26; i++) { const a = R() * 6.3, d = R() * n * .2; blob(m + Math.cos(a) * d, m + Math.sin(a) * d * .8, n * (.1 + R() * .14), 1); } }
    else if (kind === 'drops') { for (let i = 0; i < 18; i++) { const a = R() * 6.3, d = Math.sqrt(R()) * n * .4; blob(m + Math.cos(a) * d, m + Math.sin(a) * d, n * (.008 + R() * .03), 1); } }
    else { // spatter: a core, spikes thrown outward, satellite drops, and on walls a few runs dripping down
      for (let i = 0; i < 9; i++) blob(m + (R() - .5) * n * .12, m + (R() - .5) * n * .12, n * (.05 + R() * .07), 1);
      for (let i = 0; i < 34; i++) { const a = R() * 6.3, l = n * (.12 + R() * .28); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineCap = 'round'; c.lineWidth = n * (.004 + R() * .014); c.beginPath(); c.moveTo(m, m); c.lineTo(m + Math.cos(a) * l, m + Math.sin(a) * l); c.stroke(); blob(m + Math.cos(a) * l, m + Math.sin(a) * l, n * (.006 + R() * .016), 1); }
      for (let i = 0; i < 60; i++) { const a = R() * 6.3, d = n * (.08 + Math.pow(R(), .7) * .4); blob(m + Math.cos(a) * d, m + Math.sin(a) * d, n * (.003 + R() * .01), 1); }
      if (kind === 'wall') for (let i = 0; i < 5; i++) { const x = m + (R() - .5) * n * .22, l = n * (.12 + R() * .3), w = n * (.006 + R() * .008); c.fillStyle = 'rgba(255,255,255,.95)'; c.fillRect(x - w / 2, m, w, l); blob(x, m + l, w * 1.4, 1); }
    }
    // a darker, drier rim: keep the colour channel lower near the edge, the alpha channel full
    const im = c.getImageData(0, 0, n, n), d = im.data; for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; d[i] = d[i + 1] = d[i + 2] = Math.round(255 * (.55 + .45 * a)); d[i + 3] = a > .08 ? Math.min(255, a * 300) : 0; } c.putImageData(im, 0, 0);
  });
}
export class Blood {
  constructor(scene, G) {
    this.G = G; const mk = (kind, n, size) => { const t = splatTex(kind); t.colorSpace = THREE.SRGBColorSpace; const m = lit(new THREE.MeshStandardMaterial({ map: t, color: 0x560908, roughness: .2, metalness: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, envMapIntensity: .9 })), q = new THREE.InstancedMesh(new THREE.PlaneGeometry(size, size), m, n); q.count = 0; q.frustumCulled = false; q.renderOrder = 2; scene.add(q); return { q, n, i: 0, used: 0 }; };
    this.wall = mk('wall', 140, 1); this.floor = mk('floor', 140, 1); this.drops = mk('drops', 260, 1); this.pools = mk('pool', 48, 1); this.growing = [];
    // flying droplets: points that fall under gravity and leave a mark where they land
    const N = this.N = 420, g = new THREE.BufferGeometry(); this.pos = new Float32Array(N * 3); this.lum = new Float32Array(N); this.v = new Float32Array(N * 3); this.life = new Float32Array(N); this.k = 0;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('lum', new THREE.BufferAttribute(this.lum, 1));
    this.pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: { value: 900 } }, vertexShader: 'attribute float lum; uniform float px; varying float l; void main(){ l=lum; vec4 v=modelViewMatrix*vec4(position,1.); gl_PointSize=clamp(px*.012/-v.z,1.,9.)*step(.001,lum); gl_Position=projectionMatrix*v; }', fragmentShader: 'varying float l; void main(){ vec2 q=gl_PointCoord-.5; float a=smoothstep(.5,.25,length(q)); if(a<.02) discard; gl_FragColor=vec4(vec3(.32,.012,.01)*l,a*.95); }' }));
    this.pts.frustumCulled = false; scene.add(this.pts);
  }
  light(p) { const L = this.G.level; return Math.min(1.4, .08 + L.lightAt(p.x, p.z, p.y) * 1.1 + (this.G.player?.torch ? .25 : 0)); }
  put(set, x, y, z, nx, ny, nz, s, spin = R() * 6.3) {
    const o = new THREE.Object3D(); o.position.set(x + nx * .006, y + ny * .006, z + nz * .006); o.lookAt(o.position.x + nx, o.position.y + ny, o.position.z + nz); o.rotateZ(spin); o.scale.set(s, s, s); o.updateMatrix();
    const i = set.i++ % set.n; set.q.setMatrixAt(i, o.matrix); set.q.count = Math.min(set.n, Math.max(set.q.count, i + 1)); set.q.instanceMatrix.needsUpdate = true; return i;
  }
  // A bullet wound at p, the bullet travelling along d. part: head, body or legs. k scales everything (shotgun pellets are small).
  hit(p, d, part = 'body', k = 1) {
    const G = this.G, L = G.level, big = (part === 'head' ? 1.6 : part === 'legs' ? .7 : 1) * k, n = Math.round((10 + R() * 10) * big);
    for (let i = 0; i < n; i++) { const back = i < n * .2, sp = back ? .8 + R() * 1.2 : 1.6 + R() * 3.4, j = this.k++ % this.N; this.pos.set([p.x, p.y, p.z], j * 3); this.v.set([(back ? -d.x : d.x) * sp + (R() - .5) * 1.6, (back ? -d.y : d.y) * sp + R() * 1.4 - .2, (back ? -d.z : d.z) * sp + (R() - .5) * 1.6], j * 3); this.life[j] = 2.2; this.lum[j] = this.light(p); }
    G.puffL(p, Math.round(2 * big), 0x2a0404, .07 * big, .3, .5, { x: d.x * .9, y: .1, z: d.z * .9 }); // the fine mist
    // spatter on whatever is behind, if it is close enough to catch it
    const h = L.ray({ x: p.x + d.x * .25, y: p.y, z: p.z + d.z * .25 }, d, 3.2);
    if (h && h.box.mat !== 'glass') { const t = h.t + .25, q = { x: p.x + d.x * t, y: p.y + d.y * t, z: p.z + d.z * t }, nx = h.ax === 0 ? -Math.sign(d.x) : 0, ny = h.ax === 1 ? -Math.sign(d.y) : 0, nz = h.ax === 2 ? -Math.sign(d.z) : 0, s = (.28 + t * .18 + R() * .2) * big; this.put(ny ? this.floor : this.wall, q.x, q.y, q.z, nx, ny, nz, s, ny ? undefined : (R() - .5) * .5); }
    // and a few drops straight down below the wound
    const fy = L.floorAt(p.x, p.z, p.y); this.put(this.drops, p.x + (R() - .5) * .3, fy, p.z + (R() - .5) * .3, 0, 1, 0, (.35 + R() * .3) * big);
  }
  // A drip from someone walking around wounded.
  drip(pos) { const fy = this.G.level.floorAt(pos.x, pos.z, pos.y + .5); this.put(this.drops, pos.x + (R() - .5) * .25, fy, pos.z + (R() - .5) * .25, 0, 1, 0, .2 + R() * .2); }
  // A pool spreading out from under a body.
  pool(p, size = 1) { const fy = this.G.level.floorAt(p.x, p.z, p.y + .3), i = this.put(this.pools, p.x, fy - .002, p.z, 0, 1, 0, .05); this.growing.push({ i, x: p.x, y: fy - .002, z: p.z, s: .05, to: (1.4 + R() * .6) * size, a: R() * 6.3 }); }
  update(dt, cam) {
    const L = this.G.level; this.pts.material.uniforms.px.value = this.G.r?.domElement.height || 900; void cam;
    for (let j = 0; j < this.N; j++) { if (this.life[j] <= 0) continue; this.life[j] -= dt; const o = j * 3; this.v[o + 1] -= 9.8 * dt; for (let a = 0; a < 3; a++) this.v[o + a] *= 1 - dt * .8;
      const vx = this.v[o] * dt, vy = this.v[o + 1] * dt, vz = this.v[o + 2] * dt, l = Math.hypot(vx, vy, vz) || 1e-5, from = { x: this.pos[o], y: this.pos[o + 1], z: this.pos[o + 2] }, h = L.ray(from, { x: vx / l, y: vy / l, z: vz / l }, l);
      if (h && h.box.mat !== 'glass') { const x = from.x + vx / l * h.t, y = from.y + vy / l * h.t, z = from.z + vz / l * h.t, n = [0, 0, 0]; n[h.ax] = -Math.sign([vx, vy, vz][h.ax]); if (R() < .7) this.put(n[1] ? this.drops : this.drops, x, y, z, n[0], n[1], n[2], .12 + R() * .14); this.life[j] = 0; this.lum[j] = 0; continue; }
      this.pos[o] += vx; this.pos[o + 1] += vy; this.pos[o + 2] += vz; const x = this.pos[o], y = this.pos[o + 1], z = this.pos[o + 2], fy = L.floorAt(x, z, y + .3);
      if (y <= fy + .01 || this.life[j] <= 0) { if (y <= fy + .25 && R() < .75) this.put(this.drops, x, fy, z, 0, 1, 0, .14 + R() * .16); this.life[j] = 0; this.lum[j] = 0; } }
    this.pts.geometry.attributes.position.needsUpdate = this.pts.geometry.attributes.lum.needsUpdate = true;
    if (this.growing.length) { const o = new THREE.Object3D(); for (const g of this.growing) { g.s += (g.to - g.s) * dt * .16 + dt * .02; o.position.set(g.x, g.y, g.z); o.rotation.set(-Math.PI / 2, 0, g.a); o.scale.setScalar(g.s); o.updateMatrix(); this.pools.q.setMatrixAt(g.i, o.matrix); } this.pools.q.instanceMatrix.needsUpdate = true; this.growing = this.growing.filter(g => g.to - g.s > .01); }
  }
  clear() { for (const s of [this.wall, this.floor, this.drops, this.pools]) { s.q.count = 0; s.i = 0; } this.growing = []; this.life.fill(0); this.lum.fill(0); }
}
