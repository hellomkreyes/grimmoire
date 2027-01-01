// One candle that can melt into any sign. Every shape is a list of numbers, so two signs can be blended.
import * as T from './lib/three.module.min.js';

// h height, r radius, sink pool depth, d six drip lengths, dw drip width, cu curtain, sl slump to one side, pu puddle, ho hollow, be bend,
// wl wick length, wc cap, wu curl, wb bend, ws fork, on lit, fh flame size, fl lean, fs split, fk sway, fj jump, tw twist, sp sparks, sm smoke, soot, nb neighbour, es escapee, gl glass
export const BASE = { h: 1.15, r: .24, sink: .035, brim: 0, d: [.12, .26, .08, .18, .1, .14], dw: 1, cu: 0, sl: 0, pu: .22, ho: 0, be: 0, wl: .12, wc: 0, wu: 0, wb: 0, ws: 0, on: 1, fh: 1, fl: 0, fs: 0, fk: 0, fj: 0, tw: 0, sp: 0, sm: 0, soot: 0, nb: 0, es: 0, gl: 0, col: [.80, .70, .52], tint: [1, .62, .18], ta: 0 };
export const shape = p => ({ ...BASE, ...p });
export const blend = (a, b, t) => { const o = {}; for (const k in BASE) o[k] = Array.isArray(BASE[k]) ? BASE[k].map((_, i) => a[k][i] + (b[k][i] - a[k][i]) * t) : a[k] + (b[k] - a[k]) * t; return o; };

const NA = 88, NO = 74, NI = 20, TAU = Math.PI * 2, { sin, cos, exp, min, max, abs, PI } = Math;
const ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const diff = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const DA = [.75, 1.55, 2.35, 4.1, 5.3, 3.2], SIDE = .55, FRONT = 1.45; // angles, where PI/2 faces the viewer
const spine = (s, t) => s.be * (.30 * t * t * t - .17 * sin(t * PI));
const tilt = (s, t) => s.be ? Math.atan(s.be * (.9 * t * t - .17 * PI * cos(t * PI)) / s.h) * ss(0, .3, t) : 0; // the rings turn with the bend

function body(s, pos, pool) {
  let n = 0; const at = (q, a, R, y, w) => { const k = tilt(s, q), u = cos(a) * R; put(spine(s, q) + u * cos(k), max(0, y - u * sin(k)), sin(a) * R, w); };
  const put = (x, y, z, w) => { pos[n * 3] = x; pos[n * 3 + 1] = y; pos[n * 3 + 2] = z; pool[n++] = w; };
  const poolY = s.h - s.sink, thin = s.h < .2 ? s.h / .2 : 1;
  for (let j = 0; j < NO + NI; j++) for (let i = 0; i < NA; i++) {
    const a = i / NA * TAU, ds = diff(a, SIDE), df = diff(a, FRONT);
    const slump = s.sl * .27 * exp(-ds * ds / .9), notch = s.ho * .60 * ss(.62, .34, abs(df) + .06 * sin(a * 9)) , rag = s.ho * .05 * sin(a * 5 + 1) + .008 * sin(a * 3 + .6) + .006 * sin(a * 7);
    const top = max(.02, s.h * (1 - slump - notch) + rag * thin), rim = s.r * (1 + .012 * sin(a * 3 + 1) + .008 * sin(a * 5));
    if (j < NO) {
      let t = j / (NO - 1); t = t < .5 ? t : .5 + (t - .5) * (1 + .0); const y = t * top, q = y / s.h; let R = rim * (1 - .03 * q);
      for (let k = 0; k < 6; k++) { const L = s.d[k]; if (L < .02) continue;
        const e = 1 - L, x = diff(a, DA[k] + .05 * sin(q * 9 + k)) / ((.115 + .02 * (k % 3)) * s.dw); if (x > 2.4 || x < -2.4 || q < e - .1) continue;
        const on = ss(e - .035, e + .012, q), bulb = exp(-(((q - e - .028) / .034) ** 2));
        R += s.r * (.115 * on + .10 * bulb) * exp(-x * x) * s.dw * thin; }
      if (s.sl > 0) { const x = ds / .34, x2 = diff(a, SIDE + .62) / .15; R += s.sl * s.r * (.30 * exp(-x * x) * ss(.04, .14, q) + .16 * exp(-x2 * x2) * ss(.36, .42, q)) * (1 + .1 * sin(q * 20)); }
      if (s.cu > 0) { const e = .035 + .035 * sin(a * 3 + 1) + .025 * sin(a * 7), fold = .5 + .5 * sin(a * 9 + 1.3 * sin(q * 5)); R += s.cu * s.r * ss(e - .02, e + .05, q) * (.30 + .24 * fold * (1 - q * .55) + .20 * (1 - q)) * ss(1.03, .9, q); }
      R += s.pu * .17 * exp(-y / (.022 + .03 * s.pu)) * (1 + .28 * sin(a * 3 + 2) + .16 * sin(a * 5));
      R -= rim * .06 * ss(.965, 1, t);
      at(q, a, R, y, 0);
    } else {
      const k = (j - NO + 1) / NI, wall = .28; let R, y;
      const deep = s.ho > .01 ? .66 : .84;
      if (k <= wall) { const u = k / wall; R = rim * (.94 - (.94 - deep) * ss(0, .7, u)); y = top + (min(top, poolY) - top) * ss(.12, 1, u) + .008 * sin(u * PI) * thin; }
      else { const u = (k - wall) / (1 - wall); R = rim * deep * (1 - u); y = min(top, poolY) * (1 - ss(0, .25, u)) + poolY * ss(0, .25, u) - .004 * (1 - u); if (s.brim) y += .012 * s.brim * (1 - (1 - u) ** 4); }
      const q = min(1, y / s.h); at(q, a, R, y, k > wall * .75 ? 1 : k / wall);
    }
  }
}
const INDEX = (() => { const ix = []; for (let j = 0; j < NO + NI - 1; j++) for (let i = 0; i < NA; i++) { const a = j * NA + i, b = j * NA + (i + 1) % NA; ix.push(a, a + NA, b, b, a + NA, b + NA); } return ix; })();

// ---------- the wick
const WR = 7, WN = 16;
function wickPath(s, side) {
  const P = [], L = s.wl + .05; let x = 0, y = -.05, dir = 0;
  for (let i = 0; i <= WN; i++) { const t = i / WN; P.push([x, y]); dir = s.wb * .75 * ss(.2, .7, t) + s.wu * 4.1 * ss(.35, 1, t) + side * s.ws * .62 * ss(.42, .55, t); const st = L / WN; x += sin(dir) * st; y += cos(dir) * st; }
  return P;
}
function tube(P, r, pos, o) {
  for (let i = 0; i <= WN; i++) { const a = P[max(0, i - 1)], b = P[min(WN, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, rr = i === WN ? r * .5 : r;
    for (let k = 0; k < WR; k++) { const g = k / WR * TAU, u = cos(g) * rr, v = sin(g) * rr, q = (o + i * WR + k) * 3; pos[q] = P[i][0] + nx * u; pos[q + 1] = P[i][1] + ny * u; pos[q + 2] = v; } }
}
const WIX = (() => { const ix = []; for (const o of [0, (WN + 1) * WR]) for (let i = 0; i < WN; i++) for (let k = 0; k < WR; k++) { const a = o + i * WR + k, b = o + i * WR + (k + 1) % WR; ix.push(a, a + WR, b, b, a + WR, b + WR); } return ix; })();

// ---------- shaders
const NOISE = `float h1(float n){return fract(sin(n)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f)*2.-1.;}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const VERT = 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FLAME = NOISE + `
varying vec2 vP;uniform float t,on,H,lean,split,sway,jump,twist,ta;uniform vec3 tint;
vec4 fl(vec2 p,float h,float ln,float sd){
  float y=p.y/h; if(y<-.12||y>1.25) return vec4(0.);
  float yy=clamp(y,0.,1.);
  p.x-=ln*h*pow(yy,1.35)+ (n1(t*1.7+sd+yy*1.6)*.05+n1(t*4.1+sd*2.-yy*2.4)*.022)*h*yy;
  p.x-=twist*sin(yy*11.-t*7.)*.055*h*yy;
  float yb=(y+.10)/1.10; float w=h*.205*pow(max(yb,0.),.52)*pow(max(1.-yb,0.),.80)*1.75;
  float d=abs(p.x)/max(w,.0005);
  float edge=smoothstep(1.03,.70,d)*smoothstep(1.,.97,y);
  float body=smoothstep(1.,.96,y)*smoothstep(.16,.42,y)*smoothstep(1.02,.25,d);
  float core=smoothstep(.22,.50,y)*smoothstep(.80,.0,d)*smoothstep(1.02,.55,y);
  d=y>.985?9.:d; float blue=smoothstep(.34,.02,y)*smoothstep(1.05,.55,d)*(.35+.65*smoothstep(.2,.95,d));
  float dark=exp(-pow((y-.15)/.10,2.))*smoothstep(.75,.0,d);
  vec3 hot=mix(vec3(1.,.93,.66),tint*1.25+.22,ta), mid=mix(vec3(1.,.66,.16),tint,ta), rim=mix(vec3(1.,.33,.04),tint*.75,ta), bl=mix(vec3(.10,.24,1.),tint*.8+vec3(0.,0.,.15),ta*.6);
  vec3 c=mix(rim,mid,smoothstep(.0,.55,body)); c=mix(c,hot,core);
  c=mix(c,vec3(.62,.24,.07),dark*.55*(1.-ta*.7));
  float a=max(body*.97,edge*.30*smoothstep(1.1,.7,y));
  vec3 veil=bl*exp(-pow((d-.96)/.13,2.))*.35*smoothstep(1.,.3,y);
  a=max(a,blue*.62); c=mix(c,bl*1.15,clamp(blue*1.35-body*.7,0.,1.));
  return vec4(c*a+veil,a);
}
void main(){ if(on<.01) discard;
  float j=1.+n1(t*2.3)*.035+jump*(n1(t*8.)*.22+n1(t*17.)*.13);
  float ln=lean+sway*sin(t*2.6)*.42+sway*n1(t*3.)*.2;
  float h=.56*H*j*on;
  vec4 a=fl(vP-vec2(split*.075,0.),h,ln+split*.30,0.);
  if(split>.01){ vec4 b=fl(vP+vec2(split*.075,0.),h*.86,ln-split*.32,9.); a=a+b*(1.-a.a); }
  if(a.a+a.r+a.b<.004) discard; gl_FragColor=vec4(a.rgb,a.a*.96);
}`;
const HALO = NOISE + `
varying vec2 vP;uniform float t,on,H,spark,ta,day;uniform vec3 tint;
void main(){ float r=length(vP*vec2(1.,.9)); vec3 c=mix(vec3(1.,.50,.16),tint,ta);
  float g=(exp(-r*r*9.)*.34+exp(-r*2.6)*.20)*smoothstep(1.5,.7,r)*on*mix(1.,.45,day)*(.75+.25*H)*(1.+n1(t*2.3)*.06);
  g+=(h2(gl_FragCoord.xy)-.5)/255.;
  float s=0.; if(spark>.01) for(int i=0;i<9;i++){ float f=float(i),k=fract(t*(.55+.11*f)+h1(f*3.1)),e=floor(t*(.55+.11*f)+h1(f*3.1)),an=(h1(e*1.7+f)-.5)*2.9;
    vec2 q=vec2(sin(an),cos(an))*(.1+k*.62*(.6+h1(f+e)*.6))-vec2(0.,k*k*.35); s+=smoothstep(.017*(1.-k*.5),.004,length(vP-q))*(1.-k*k); }
  s=min(s*spark,1.); gl_FragColor=vec4(c*g+mix(vec3(1.,.75,.35),vec3(.92,.36,.03),day)*s,s); }`;
const SMOKE = NOISE + `
varying vec2 vP;uniform float t,sm,soot;
void main(){ float y=vP.y; if(y<0.||sm<.01) discard;
  float a=0.; for(int i=0;i<2;i++){ float f=float(i); float c=(n1(y*2.2-t*.9+f*7.)*.10+n1(y*5.-t*1.7+f*3.)*.035+(f-.5)*.05)*smoothstep(0.,.7,y);
    float w=mix(.010,.085,smoothstep(0.,1.5,y))*(1.+soot*.9); float d=(vP.x-c)/w; a+=exp(-d*d)*mix(.62,.28,f)*(.62+.5*n2(vec2(vP.x*9.,y*4.-t*2.))); }
  a*=smoothstep(1.55,.45,y)*smoothstep(0.,.05,y)*sm;
  vec3 c=mix(vec3(.70,.78,.74),vec3(.022,.018,.022),soot); gl_FragColor=vec4(c,clamp(a*mix(.75,1.35,soot),0.,.92)); }`;
const mk = (f, u, add) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), transparent: true, depthWrite: false, toneMapped: false,
  ...(add === 1 ? { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, depthTest: false } : add === 2 ? { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor } : {}) });
const plane = (w, y0, y1) => { const g = new T.PlaneGeometry(w, y1 - y0); g.translate(0, (y0 + y1) / 2, 0); return g; };
const G = { flame: plane(1.5, -.12, 1.4), halo: new T.PlaneGeometry(3, 3), smoke: plane(1, 0, 1.6), ball: new T.SphereGeometry(1, 20, 14) };
const CHAR = new T.MeshStandardMaterial({ color: '#0a0605', roughness: .95 });

function waxMaterial() {
  const u = { uF: { value: new T.Vector3() }, uL: { value: 1 }, uH: { value: 1 }, uW: { value: new T.Color(1, .5, .18) } };
  const m = new T.MeshPhysicalMaterial({ roughness: .46, clearcoat: .35, clearcoatRoughness: .3 }); m.userData.u = u;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float pool;varying float vPool;varying vec3 vO;varying vec3 vF;uniform vec3 uF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPool=pool;vO=position;vF=(modelViewMatrix*vec4(uF,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPool;varying vec3 vO;varying vec3 vF;uniform vec3 uF,uW;uniform float uL,uH;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.08,smoothstep(.6,1.,vPool));')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 Lv=vF+vViewPosition; float dd=length(vO-uF), wrap=pow(max(dot(normalize(normal),normalize(Lv))*.6+.4,0.),1.5);
        float thru=exp(-max(uF.y-vO.y,0.)*2.7); float edge=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.);
        vec3 wax=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33))),.12)+.012;
        totalEmissiveRadiance+=uL*uW*(wax*(thru*1.55+thru*edge*.55+vPool*1.25*exp(-dd*1.6))+wax*wrap*.55/(.25+dd*dd*5.)+vec3(.9)*pow(max(dot(normalize(normal),normalize(normalize(Lv)+normalize(vViewPosition))),0.),46.)*.55/(.4+dd*dd*2.4));
        diffuseColor.rgb*=mix(.35,1.,smoothstep(0.,.16,vO.y)); totalEmissiveRadiance*=mix(.45,1.,smoothstep(0.,.14,vO.y));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 g=vec2(sin(vO.y*61.+sin(vO.x*37.)*2.)+.5*sin(vO.y*143.+vO.z*70.),sin(atan(vO.z,vO.x)*23.+vO.y*17.)+.5*sin(vO.x*151.+vO.y*43.)); normal=normalize(normal+vec3(g.y,g.x,0.)*.009*(1.-vPool)); }`); };
  return m;
}

export class Candle {
  constructor() {
    const g = this.group = new T.Group(); this.spin = new T.Group(); g.add(this.spin);
    const n = NA * (NO + NI); this.geo = new T.BufferGeometry(); this.geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); this.geo.setAttribute('pool', new T.BufferAttribute(new Float32Array(n), 1)); this.geo.setIndex(INDEX);
    this.mat = waxMaterial(); this.mesh = new T.Mesh(this.geo, this.mat); this.mesh.frustumCulled = false; this.spin.add(this.mesh);
    this.wg = new T.BufferGeometry(); this.wg.setAttribute('position', new T.BufferAttribute(new Float32Array((WN + 1) * WR * 6), 3)); this.wg.setIndex(WIX);
    this.wick = new T.Group(); this.wm = new T.Mesh(this.wg, CHAR); this.wm.frustumCulled = false; this.wick.add(this.wm); this.caps = [[-.028, .004, .034], [.03, .006, .036], [0, .03, .038], [.004, -.004, .03]].map(([x, y, r]) => { const c = new T.Mesh(G.ball, CHAR); c.userData = { x, y, r }; this.wick.add(c); return c; }); g.add(this.wick);
    const U = { t: 0, on: 1, H: 1, lean: 0, split: 0, sway: 0, jump: 0, twist: 0, ta: 0, tint: new T.Vector3(1, .6, .2), day: 0, spark: 0, sm: 0, soot: 0 };
    this.flame = new T.Mesh(G.flame, mk(FLAME, U, 2)); this.halo = new T.Mesh(G.halo, mk(HALO, U, 1)); this.smoke = new T.Mesh(G.smoke, mk(SMOKE, U)); this.halo.renderOrder = 3; this.smoke.renderOrder = 4; this.flame.renderOrder = 5; this.flame.position.z = this.smoke.position.z = .02; g.add(this.halo, this.smoke, this.flame);
    this.blob = new T.Mesh(G.ball, this.mat2 = new T.MeshPhysicalMaterial({ roughness: .4, clearcoat: .4 })); this.blob.position.set(.5, .0, .26); this.blob2 = new T.Mesh(G.ball, this.mat2); this.blob2.position.set(.63, -.005, .32); g.add(this.blob, this.blob2);
    this.glass = new T.Mesh(new T.LatheGeometry([[0, .012], [.2, .012], [.225, .03], [.235, .1], [.25, .6], [.262, .605], [.268, .59], [.252, .1], [.24, .02], [.2, 0], [0, 0]].map(a => new T.Vector2(...a)), 48), new T.MeshPhysicalMaterial({ color: '#cfe8d8', roughness: .04, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false, envMapIntensity: 5 })); g.add(this.glass);
    this.dim = 1; this.pulse = 0; this.gust = 0; this.lit = 1;
  }
  // a second, smaller candle for the merged pool, built only when it is needed
  neighbour() { if (this.nb) return this.nb; const g = new T.BufferGeometry(), n = NA * (NO + NI), p = new Float32Array(n * 3), w = new Float32Array(n); body(shape({ h: .5, r: .19, pu: .95, d: [.5, .3, .6, .2, .1, .2] }), p, w); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('pool', new T.BufferAttribute(w, 1)); g.setIndex(INDEX); g.computeVertexNormals();
    this.nm = waxMaterial(); this.nm.color.setRGB(.82, .36, .46); this.nm.userData.u.uL.value = .5; this.nm.userData.u.uF.value.set(-.33, .75, 0); this.nb = new T.Mesh(g, this.nm); this.nb.position.set(.31, 0, .06); this.spin.add(this.nb); return this.nb; }
  set(s) {
    this.s = s; const p = this.geo.attributes.position, w = this.geo.attributes.pool; body(s, p.array, w.array); p.needsUpdate = w.needsUpdate = true; this.geo.computeVertexNormals();
    this.mat.color.setRGB(...s.col); this.mat2.color.setRGB(...s.col);
    const wp = this.wg.attributes.position, A = wickPath(s, 1), B = wickPath(s, -1); tube(A, .0145, wp.array, 0); tube(B, .0145, wp.array, (WN + 1) * WR); wp.needsUpdate = true; this.wg.computeVertexNormals();
    const top = s.h - s.sink + .012 * s.brim, off = spine(s, 1), end = A[WN]; this.wick.position.set(off, top, 0); this.wick.rotation.z = -tilt(s, 1) * .35;
    for (const c of this.caps) { const { x, y, r } = c.userData; c.visible = s.wc > .03; c.scale.setScalar(r * s.wc + .0001); c.position.set(end[0] + x * s.wc, end[1] + y * s.wc, r * .3); }
    const hi = Math.max(...A.map(q => q[1])), k = A.findIndex(q => q[1] === hi); this.tip = { x: off + (s.ws > .5 ? 0 : A[k][0]), y: top + max(.0, hi - .055) };
    this.flame.position.x = this.tip.x; this.flame.position.y = this.tip.y;
    this.mat.userData.u.uF.value.set(this.tip.x, this.tip.y + .16 * s.fh, 0); this.mat.userData.u.uH.value = s.h;
    this.blob.visible = this.blob2.visible = s.es > .02; this.blob.scale.set(.115 * s.es, .045 * s.es, .085 * s.es); this.blob2.scale.set(.05 * s.es, .024 * s.es, .045 * s.es); this.mat2.emissive.setRGB(...s.col).multiplyScalar(.22);
    this.glass.visible = s.gl > .02; this.glass.material.opacity = .5 * s.gl;
    if (s.nb > .02 || this.nb) { const q = this.neighbour(); q.visible = s.nb > .02; q.scale.setScalar(max(.001, s.nb)); this.spin.position.x = -.13 * s.nb; }
    this.shift = -.13 * s.nb;
  }
  tick(t, day, dt) {
    const s = this.s, f = this.flame.material.uniforms, h = this.halo.material.uniforms, m = this.smoke.material.uniforms, H = s.fh * (1 + this.pulse * .55) * (1 - (1 - this.dim) * .45);
    const lean = s.fl + this.gust; f.t.value = h.t.value = m.t.value = t; f.on.value = s.on; f.H.value = H; f.lean.value = lean; f.split.value = s.fs; f.sway.value = s.fk; f.jump.value = s.fj; f.twist.value = s.tw; f.ta.value = h.ta.value = s.ta; f.tint.value.set(...s.tint); h.tint.value.set(...s.tint);
    this.lit = s.on * (.45 + .55 * min(1.3, H)) * this.dim * (1 + (Math.sin(t * 9.1) * .02 + Math.sin(t * 5.3 + 1) * .03 + Math.sin(t * 2.1) * .02) * (1 + s.fj * 6 + s.fk * 2));
    h.on.value = this.lit; h.H.value = H; h.spark.value = s.sp; h.day.value = day; m.sm.value = s.sm; m.soot.value = s.soot; this.mat.userData.u.uL.value = this.lit * (1 - .35 * day); if (this.nm) this.nm.userData.u.uL.value = this.lit * .6 * (1 - .35 * day);
    if (s.ta) this.mat.userData.u.uW.value.setRGB(1 + (s.tint[0] - 1) * s.ta, .5 + (s.tint[1] - .5) * s.ta, .18 + (s.tint[2] - .18) * s.ta); else this.mat.userData.u.uW.value.setRGB(1, .5, .18);
    const x = this.tip.x + (this.shift || 0); this.wick.position.x = spine(s, 1) + (this.shift || 0); this.flame.position.x = x; this.flame.visible = s.on > .01; this.halo.position.set(x + lean * .12, this.tip.y + .2 * H, .01); this.smoke.visible = s.sm > .01;
    this.smoke.position.x = x + (s.on > .5 ? lean * .5 * H : 0); this.smoke.position.y = this.tip.y + (s.on > .5 ? .47 * H : .045);
  }
}
