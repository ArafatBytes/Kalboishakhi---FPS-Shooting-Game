// Loads the packed models, motion clips and textures (dist/assets.js, built from assets/ by `npm run assets`).
import * as THREE from 'three';

export const A = { mesh: {}, clips: null, tex: {}, env: null };
const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };

function readMesh(buf) {
  const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  let o = 4 + n; const take = (T, c) => { const a = new T(buf, o, c); o += a.byteLength; return a; }, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(take(Float32Array, head.n * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(take(Int8Array, head.n * 4), 4, true));
  { const q = g.attributes.normal.array; let z = 0; for (let i = 0; i < q.length; i += 4) if (!q[i] && !q[i + 1] && !q[i + 2]) { q[i + 1] = 127; z++; } head.fixed = z; } // simplified models can contain empty normals
  g.setAttribute('uv', new THREE.BufferAttribute(take(Float32Array, head.n * 2), 2));
  if (head.bones) {
    g.setAttribute('skinIndex', new THREE.BufferAttribute(take(Uint8Array, head.n * 4), 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(take(Uint8Array, head.n * 4), 4, true));
  }
  g.setIndex(new THREE.BufferAttribute(take(head.bones ? Uint16Array : Uint32Array, head.i), 1));
  if (head.face) { // blinking, speech and expressions: offsets for the few hundred vertices that move
    const { names, n } = head.face, at = take(Uint16Array, n), d = take(Int16Array, names.length * n * 3); g.morphTargetsRelative = true;
    g.morphAttributes.position = names.map((_, k) => { const a = new Float32Array(head.n * 3); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) a[at[i] * 3 + c] = d[(k * n + i) * 3 + c] * 1e-5; return new THREE.BufferAttribute(a, 3); });
  }
  g.userData.shared = true;
  return { head, geo: g };
}

async function readTexture(name, buf, small) {
  const url = URL.createObjectURL(new Blob([buf], { type: name.endsWith('webp') ? 'image/webp' : 'image/jpeg' })), im = new Image();
  im.src = url; await im.decode(); let src = im;
  if (small && im.width > 512) { src = document.createElement('canvas'); src.width = im.width / 2; src.height = im.height / 2; src.getContext('2d').drawImage(im, 0, 0, src.width, src.height); }
  URL.revokeObjectURL(url);
  const t = new THREE.Texture(src); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true;
  if (/_c\./.test(name)) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// A dim industrial interior, only ever seen as a reflection on metal, visors and wet cloth.
function environment(r) {
  const s = new THREE.Scene(), add = (w, h, d, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  add(20, 8, 20, 0, 2, 0, [.5, .55, .6], .16); add(20, .1, 20, 0, -2, 0, [.5, .42, .34], .1);
  for (const [x, z] of [[-4, -3], [4, -4], [0, 5], [-6, 5]]) add(1.6, .15, .7, x, 5.4, z, [1, .82, .58], 16);
  add(.1, 2, 3, -9.5, 2.4, 0, [.5, .7, 1], 3.2); add(3, 2, .1, 3, 2.4, 9.5, [.5, .7, 1], 2.4); add(1.2, 5, 1.2, 7, 0, 3, [.1, .1, .1], .3); add(3, 2, 3, -5, -1, -6, [.4, .32, .2], .2);
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, .035).texture; p.dispose(); return t;
}

export async function loadAssets(renderer, small, progress = () => {}) {
  const P = window.KB_ASSETS; if (!P) throw new Error('assets.js is missing. Keep it in the same folder as this page');
  const names = Object.keys(P); let done = 0, last = performance.now(); // pause only now and then: background tabs make every pause cost a second
  const work = names.map(name => async () => {
    const buf = bytes(P[name]); delete P[name];
    if (name === 'clips.json') A.clips = JSON.parse(new TextDecoder().decode(buf));
    else if (name.endsWith('.bin')) A.mesh[name.slice(0, -4)] = readMesh(buf);
    else { const t = await readTexture(name, buf, small); renderer.initTexture(t); A.tex[name.replace(/\.\w+$/, '')] = t; }
    progress(++done / names.length);
  });
  await Promise.all(Array.from({ length: 6 }, async () => { while (work.length) { await work.shift()(); if (performance.now() - last > 120) { last = performance.now(); await new Promise(r => setTimeout(r)); } } }));
  A.env = environment(renderer);
}
