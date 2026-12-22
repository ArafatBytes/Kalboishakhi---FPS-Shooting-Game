// Everything that happens to the picture after the scene is drawn: reflections in wet and polished floors, light hanging in the
// rain and dust, eyes that get used to the dark, and the film look. The scene's alpha channel carries "how mirror-like is this floor"
// (1 = not at all, 0 = a mirror), written by lit() in world.js.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { U, INS } from './world.js';

const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', M4 = () => ({ value: new THREE.Matrix4() }), V3 = () => ({ value: new THREE.Vector3() }), T = () => ({ value: null });
const COMMON = `varying vec2 v; uniform sampler2D tC,tD; uniform mat4 P,iP,cW,cV; uniform vec2 px; uniform float uT;
vec3 vpos(vec2 u){ vec4 q=iP*vec4(vec3(u,textureLod(tD,u,0.).r)*2.-1.,1.); return q.xyz/q.w; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q); return mix(mix(h2(i),h2(i+vec2(1,0)),q.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),q.x),q.y); }`;
const mat = (f, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
const target = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });

export class AirPass extends Pass {
  constructor(G) {
    super(); this.G = G; this.cam = G.cam; this.q = new FullScreenQuad(); this.seen = new WeakSet();
    const S = this.shared = { tC: T(), tD: T(), P: M4(), iP: M4(), cW: M4(), cV: M4(), px: { value: new THREE.Vector2() }, uT: U.uT };
    this.a = target(); this.b = target(); this.lum = target({ generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.lum.setSize(64, 64); this.eye = [target(), target()]; this.eye.forEach(e => e.setSize(1, 1));
    this.ssr = mat(`${COMMON}
void main(){ gl_FragColor=vec4(0.); float rf=1.-textureLod(tC,v,0.).a; if(rf<.04||rf>1.01) return; vec3 p=vpos(v); if(p.z<-60.) return; vec3 w=(cW*vec4(p,1.)).xyz;
 float r=mix(.05,.012,rf); vec3 n=normalize(vec3((vn(w.xz*3.+uT*.6)-.5)*r+(vn(w.xz*21.)-.5)*r,1.,(vn(w.zx*3.3-uT*.5)-.5)*r+(vn(w.zx*19.)-.5)*r));
 vec3 N=normalize((cV*vec4(n,0.)).xyz),V=normalize(p),R=reflect(V,N); float t=.05,s=.05,j=ign(gl_FragCoord.xy); t+=s*j; vec2 hit=vec2(-1.);
 for(int i=0;i<34;i++){ vec3 q=p+R*t; if(q.z>-.05) break; vec4 c=P*vec4(q,1.); vec2 u=c.xy/c.w*.5+.5; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) break; float z=vpos(u).z,d=z-q.z;
  if(d>0.&&d<.22+s*1.7&&z<-.95){ float a=t-s,b=t; for(int k=0;k<5;k++){ float m=(a+b)*.5; q=p+R*m; c=P*vec4(q,1.); u=c.xy/c.w*.5+.5; if(vpos(u).z>q.z) b=m; else a=m; } hit=u; break; }
  s*=1.145; t+=s; }
 if(hit.x<0.) return; vec2 e=smoothstep(vec2(0.),vec2(.09),hit)*smoothstep(vec2(0.),vec2(.09),1.-hit); float f=.03+.97*pow(1.-clamp(dot(-V,N),0.,1.),4.2),k=clamp(f*1.25,0.,1.)*rf*e.x*e.y*smoothstep(60.,30.,-p.z);
 vec3 c=min(textureLod(tC,hit,0.).rgb,vec3(6.)); if(!(dot(c,c)<1e4)) return; gl_FragColor=vec4(c*k,k); }`, S);
    // light in the air: walks along the view ray through the baked light grid, plus the torch beam and the muzzle flash
    const L = this.airU = { ...S, uLM: U.uLM, uR: U.uR, uBk: U.uBk, uBh: U.uBh, uFlash: U.uFlash, on: { value: 1 }, tP: V3(), tN: V3(), tI: { value: 0 }, mP: V3(), mI: { value: 0 } };
    this.air = mat(`${COMMON} uniform sampler2D uLM; uniform vec4 uR; uniform float uFlash,on,tI,mI; uniform vec3 tP,tN,mP; ${INS}
void main(){ vec3 w=(cW*vec4(vpos(v),1.)).xyz,o=cameraPosition,d=w-o; float l=length(d); d/=l; float L=min(l,30.),ds=L/14.,t=ds*ign(gl_FragCoord.xy); vec3 a=vec3(0.);
 for(int i=0;i<14;i++){ vec3 p=o+d*t; bool n=ins(p,0.); float f=clamp(floor((p.y+.15)/3.6),0.,2.),y=p.y-f*3.6; vec2 u=(p.xz-uR.xy)/uR.zw; vec3 c=vec3(0.); if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){ u.y=(clamp(u.y,.002,.998)+f)/3.; c=textureLod(uLM,u,0.).rgb; c*=c*2.5; }
  float m=vn(p.xz*.5+vec2(uT*.2,p.y*.7)); float dn=n?.0022+.003*m:(.0018+.0042*m)*exp(-max(p.y-3.5,0.)*.45); if(!n) c=c*exp(-max(p.y-5.,0.)*.5)+vec3(.006,.008,.011)+vec3(.5,.62,.85)*uFlash*.5; else c*=mix(.75,1.25,smoothstep(.5,2.8,y));
  if(tI>0.){ vec3 q=p-tP; float r=length(q); c+=vec3(1.,.93,.8)*tI*smoothstep(.915,.985,dot(q/r,tN))/(1.+r*r*.55); } if(mI>0.){ vec3 q=p-mP; c+=vec3(1.,.62,.3)*mI/(1.+dot(q,q)*2.5); }
  a+=c*dn*exp(-t*.03); t+=ds; }
 gl_FragColor=vec4(a*ds*on,1.); }`, L);
    this.mixM = mat(`${COMMON} uniform sampler2D tS,tV; uniform float on; void main(){ vec4 c=texture2D(tC,v); float rf=1.-c.a,z=vpos(v).z; vec4 s=vec4(0.); vec3 a=vec3(0.); float ws=0.,wa=0.; float ph=ign(gl_FragCoord.xy)*6.283; float R=mix(5.,1.2,clamp(rf*1.1,0.,1.))*clamp(6./-z,.35,1.6);
 for(int i=0;i<9;i++){ float k=float(i),q=ph+k*2.39996,r=sqrt((k+.3)/9.); vec2 o=vec2(cos(q),sin(q))*r; vec2 u=v+o*px*7.; float w=1./(.02+abs(vpos(u).z-z)/(1.-z*.08)); a+=textureLod(tV,u,0.).rgb*w; wa+=w; if(rf>.04){ s+=textureLod(tS,v+o*vec2(1.,2.2)*px*R*2.,0.); ws+=1.; } }
 if(ws>0.) s/=ws; vec3 q=c.rgb*(1.-s.a)+s.rgb+a/wa*smoothstep(.45,3.2,-z); gl_FragColor=vec4(q,1.); }`, { ...S, tS: T(), tV: T(), on: { value: 1 } });
    this.lumM = mat('varying vec2 v; uniform sampler2D tC; void main(){ float l=0.; for(int i=0;i<4;i++){ vec2 o=(vec2(float(i&1),float(i>>1))-.5)*.008; vec2 u=mix(v,vec2(.5),.18)+o; l+=log(clamp(dot(textureLod(tC,u,0.).rgb,vec3(.3,.59,.11)),.002,4.)); } gl_FragColor=vec4(l*.25); }', { tC: T() });
    this.eyeM = mat('uniform sampler2D tC,tE; uniform float k; void main(){ float a=exp(textureLod(tC,vec2(.5),6.).r),e=texture2D(tE,vec2(.5)).r; if(!(e>0.)) e=.08; gl_FragColor=vec4(clamp(mix(e,a,k),.004,2.)); }', { tC: T(), tE: T(), k: { value: 1 } }); this.last = 0;
  }
  setSize(w, h) { this.a.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.b.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.shared.px.value.set(1 / w, 1 / h); }
  // Glass, glows and smoke must leave the floor's mirror value alone.
  keep(scene) {
    const one = m => { if (this.seen.has(m)) return; this.seen.add(m); if (!m.transparent) return; const add = m.blending === THREE.AdditiveBlending; if (!add && m.blending !== THREE.NormalBlending) return; m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = add ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; m.needsUpdate = true; };
    scene.traverse(o => { const m = o.material; if (m) Array.isArray(m) ? m.forEach(one) : one(m); });
  }
  pass(r, m, t) { this.q.material = m; r.setRenderTarget(t); this.q.render(r); }
  render(r, write, read) {
    const S = this.shared, c = this.cam, G = this.G, q = G.quality; S.tC.value = read.texture; S.tD.value = read.depthTexture; S.P.value.copy(c.projectionMatrix); S.iP.value.copy(c.projectionMatrixInverse); S.cW.value.copy(c.matrixWorld); S.cV.value.copy(c.matrixWorldInverse);
    if (G.ao.enabled) for (const m of [G.ao.gtaoMaterial, G.ao.pdMaterial]) m.uniforms.tDepth.value = read.depthTexture;
    const A = this.airU; A.tI.value = G.torch.intensity > 0 ? 1.5 : 0; if (A.tI.value) { G.torch.getWorldPosition(A.tP.value); G.torch.target.getWorldPosition(A.tN.value).sub(A.tP.value).normalize(); } A.mI.value = Math.min(6, G.mz.intensity * .12); A.mP.value.copy(G.mz.position);
    this.pass(r, this.ssr, this.a); this.pass(r, this.air, this.b); const M = this.mixM.uniforms; M.tS.value = this.a.texture; M.tV.value = this.b.texture; this.pass(r, this.mixM, write); void q;
    this.lumM.uniforms.tC.value = write.texture; this.pass(r, this.lumM, this.lum); const n = performance.now(), dt = Math.min(1, (n - this.last) / 1000); this.last = n; const E = this.eyeM.uniforms; E.tC.value = this.lum.texture; E.tE.value = this.eye[0].texture; E.k.value = this.snap ? 1 : 1 - Math.exp(-dt * 1.7); this.pass(r, this.eyeM, this.eye[1]); this.eye.reverse(); G.post.uniforms.tEye.value = this.eye[0].texture;
  }
  dispose() { this.a.dispose(); this.b.dispose(); this.q.dispose(); }
}

export const FINAL = { uniforms: { tDiffuse: T(), tEye: T(), px: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, ad: { value: 1 }, t: { value: 0 }, nv: { value: 0 }, white: { value: 0 }, hurt: { value: 0 }, cam: { value: 0 }, dark: { value: 0 }, asp: { value: 1 }, wet: { value: 0 } }, vertexShader: VS, fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse,tEye; uniform float t,nv,white,hurt,cam,asp,dark,ad,wet; uniform vec2 px;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2))+t*7.)*43758.5); } float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
vec3 film(vec3 c){ c=vec3(dot(c,vec3(.59719,.35458,.04823)),dot(c,vec3(.076,.90834,.01566)),dot(c,vec3(.0284,.13383,.83777))); c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081); return clamp(vec3(dot(c,vec3(1.60475,-.53108,-.07367)),dot(c,vec3(-.10208,1.10813,-.00605)),dot(c,vec3(-.00327,-.07276,1.07602))),0.,1.); }
vec2 drops(vec2 u){ vec2 o=vec2(0.); for(int i=0;i<2;i++){ vec2 g=u*vec2(asp,1.)*(7.+float(i)*6.); g.y+=float(i)*3.; vec2 c=floor(g),q=fract(g)-.5; float s=h1(c+float(i)*17.),l=fract(t*.16*(.6+s)+s*7.); if(s>.62){ vec2 p=vec2(h1(c+3.),h1(c+7.))*.5-.25; p.y-=l*l*.25; vec2 d=(q-p)*vec2(1.,.82); float r=.07+.11*h1(c+11.),e=length(d); o+=d/r*smoothstep(r,r*.55,e)*smoothstep(1.,.6,l)*.011; } } return o; }
void main(){ vec2 q=(v-.5)*vec2(asp,1.); float r=length(q); vec2 u=v; if(cam>.5) u=.5+(v-.5)*(.72+.75*r*r); if(wet>.01) u-=drops(v)*wet*smoothstep(.35,.8,r);
 vec3 c=texture2D(tDiffuse,u).rgb; vec3 n=texture2D(tDiffuse,u+vec2(px.x,0.)).rgb+texture2D(tDiffuse,u-vec2(px.x,0.)).rgb+texture2D(tDiffuse,u+vec2(0.,px.y)).rgb+texture2D(tDiffuse,u-vec2(0.,px.y)).rgb; vec3 s=n*.25; c=max(c+(c-s)*.38/(1.+4.*abs(c-s)/(c+s+.02)),0.);
 { vec2 o=(v-.5)*(.0011*r+.012*hurt); c.r=mix(c.r,texture2D(tDiffuse,u+o).r,.85); c.b=mix(c.b,texture2D(tDiffuse,u-o).b,.85); }
 if(nv>.5||cam>.5){ c*=1.75; float l=dot(c,vec3(.3,.55,.15)); l=l*5./(1.+l*3.6); c=mix(vec3(.3,.85,.78),vec3(.85,1.,.95),l)*l*.8; c+=(h(floor(v*vec2(asp,1.)*420.))-.5)*.022; c*=cam>.5?smoothstep(.52,.44,r):smoothstep(.86,.5,r); }
 else { float e=max(texture2D(tEye,vec2(.5)).r,.004); c*=2.75*mix(1.,clamp(pow(.07/e,.42),.62,1.55),ad); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l)*vec3(.9,.98,1.1),c,.6+.36*smoothstep(0.,.12,l)); }
 c=film(c); c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.16); float g=h(gl_FragCoord.xy)+h(gl_FragCoord.xy+17.)-1.; c+=g*.017*(1.-.6*dot(c,vec3(.333))); c*=1.-.3*smoothstep(.4,1.1,r);
 c=mix(c,vec3(.32,.02,.01),hurt*smoothstep(.25,.95,r)*.75); c*=1.-dark; c=mix(c,vec3(1.),clamp(white,0.,1.)); gl_FragColor=vec4(c,1.); }` };
