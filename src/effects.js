// Per-frame room effects: character shadows cast by the nearest ceiling lamps, and dust drifting in the light.
import * as THREE from 'three';
import { U } from './world.js';
import { layerOf } from './level.js';

const SIZE = 1024, V = new THREE.Vector3();
export class RoomEffects {
  constructor(G) {
    this.G = G; this.depth = new THREE.MeshDepthMaterial(); this.depth.colorWrite = false;
    this.maps = [0, 1].map(i => {
      const t = new THREE.WebGLRenderTarget(SIZE, SIZE, { depthTexture: new THREE.DepthTexture(SIZE, SIZE, THREE.UnsignedIntType) }); t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter;
      const c = new THREE.PerspectiveCamera(138, 1, .25, 9); c.layers.set(1); U['uS' + i].value = t.depthTexture; return { t, c, lamp: null, k: 0 };
    });
    const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < p.length; i++) p[i] = Math.random();
    this.dg = new THREE.BufferGeometry(); this.dg.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.dg.userData.shared = true;
    this.dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: U.uT, c: { value: new THREE.Vector3() }, f: { value: 0 }, uLM: U.uLM, uR: U.uR, k: { value: 1 } }, vertexShader: `uniform float t,k,f; uniform vec3 c; uniform sampler2D uLM; uniform vec4 uR; varying vec3 l; void main(){ vec3 q=position*vec3(9.,3.2,9.)+vec3(sin(t*.13+position.y*30.),sin(t*.1+position.x*40.)*.5,cos(t*.11+position.z*30.))*.5; q.xz=mod(q.xz-c.xz+4.5,9.)-4.5+c.xz; vec2 u=(q.xz-uR.xy)/uR.zw; u.y=(u.y+f)/3.; l=texture2D(uLM,u).rgb; l*=l; q.y+=f*3.6; vec4 v=viewMatrix*vec4(q,1.); gl_PointSize=clamp(5./-v.z,1.,4.)*k; l*=smoothstep(.25,1.,-v.z); gl_Position=projectionMatrix*v; }`, fragmentShader: 'varying vec3 l; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(l*.5*smoothstep(.5,.1,d),1.); }' });
    this.reset(G.scene);
  }
  reset(scene) { this.dust = new THREE.Points(this.dg, this.dm); this.dust.frustumCulled = false; scene.add(this.dust); for (const m of this.maps || []) m.lamp = null; }
  update(p, cam) {
    const G = this.G, L = G.level, S = L.sources, F = layerOf(cam.position.y - .7), inside = L.inside(cam.position.x, cam.position.z, cam.position.y); this.dm.uniforms.f.value = F; this.dust.visible = inside && G.quality > 0; this.dm.uniforms.c.value.copy(cam.position);
    const P = U.uSP.value, want = G.quality > 1 ? 2 : G.quality ? 1 : 0; if (!want || !p) { P[0].w = P[1].w = 0; return; }
    // shadows follow the lamps nearest to what the player is looking at, fading over when the choice changes
    V.set(0, 0, -2.5).applyQuaternion(cam.quaternion).add(cam.position); const best = G.world.lamps.map((_, i) => i).filter(i => S[i].f === F && !S[i].bay && !S[i].wall && !S[i].yard && !S[i].dead).sort((a, b) => Math.hypot(S[a].x - V.x, S[a].z - V.z) - Math.hypot(S[b].x - V.x, S[b].z - V.z)).slice(0, want);
    const r = G.r, sc = G.scene, on = L.power ? G.brown : 0; let ready = false;
    this.maps.forEach((m, i) => {
      if (i >= want) { P[i].w = 0; return; } if (m.lamp != null && S[m.lamp].f !== F) { m.lamp = null; m.k = 0; } const keep = m.lamp != null && best.includes(m.lamp) && !S[m.lamp].dead; m.k += ((keep ? 1 : 0) - m.k) * .16; if (!keep && m.k < .04) { m.lamp = best.find(b => !this.maps.some(q => q.lamp === b)) ?? null; }
      if (m.lamp == null) { P[i].w = 0; return; } const l = S[m.lamp]; if (Math.hypot(l.x - cam.position.x, l.z - cam.position.z) > 16) { P[i].w = 0; return; }
      if (!ready) { ready = true; sc.updateMatrixWorld(); } m.c.position.set(l.x, l.y - .08, l.z); m.c.up.set(0, 0, -1); m.c.lookAt(l.x, l.y - 2.7, l.z); m.c.updateMatrixWorld(); m.c.matrixWorldInverse.copy(m.c.matrixWorld).invert(); const o = sc.overrideMaterial, t = r.getRenderTarget(), a = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; sc.overrideMaterial = this.depth; const fog = sc.fog; sc.fog = null; r.setRenderTarget(m.t); r.clear(); r.render(sc, m.c); sc.overrideMaterial = o; sc.fog = fog; r.shadowMap.autoUpdate = a; r.setRenderTarget(t);
      U.uSM.value[i].multiplyMatrices(m.c.projectionMatrix, m.c.matrixWorldInverse); P[i].set(l.x, l.y - .08, l.z, .82 * m.k * on);
    });
  }
}
