// The glasshouse. Two still pictures per room come from Blender: the room by its own light, and the room lit only by candles.
// They are added together here, so the walls, brass and leaves flicker with the real flames.
import * as T from './lib/three.module.min.js';
const E = 9.2;
export const ROOMS = {
  altar: { dist: 10, eye: 2.9, mid: 1.5, spots: [[0, .03]], scale: 1.55, max: [1, 1, 1] },
  shelf: { dist: 14, eye: 4.7, mid: 1.9, scale: 1, spots: [[-1.2, 2.58], [0, 2.58], [1.2, 2.58], [-1.2, .03], [0, .03], [1.2, .03]] },
};
const FRAG = `varying vec2 vUv;uniform sampler2D amb,lit,m0,m1;uniform vec2 size,org;uniform float k,mid,six,fade,sA,sL,ex;uniform float L[6];uniform vec3 warm;
vec2 mir(vec2 u){return 1.-abs(mod(u,2.)-1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){ vec2 px=vec2(vUv.x*size.x,(1.-vUv.y)*size.y); vec2 u=vec2((px.x-org.x)/k/E_+.5,((org.y-px.y)/k-mid)/E_+.5); vec2 q=mir(u);
  vec3 a=pow(texture2D(amb,q).rgb,vec3(2.2))*sA, l=pow(texture2D(lit,q).rgb,vec3(2.2))*sL; float s=L[0];
  if(six>.5){ vec3 x=texture2D(m0,q).rgb,y=texture2D(m1,q).rgb; s=x.r*L[0]+x.g*L[1]+x.b*L[2]+y.r*L[3]+y.g*L[4]+y.b*L[5]; }
  vec3 c=a+l*s*warm; vec2 o=max(abs(u-.5)-.5,0.); c*=smoothstep(.75,.05,length(o))*fade;
  vec2 v=vUv-.5; c*=1.-dot(v,v)*.55;
  gl_FragColor=vec4(c*ex,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)*.016;
}`.replaceAll('E_', E.toFixed(1));
export class Room {
  constructor(gl) {
    const u = { amb: null, lit: null, m0: null, m1: null, size: new T.Vector2(), org: new T.Vector2(), k: 100, mid: 1.5, six: 0, fade: 0, sA: 1, sL: 1, ex: 1, L: [0, 0, 0, 0, 0, 0], warm: new T.Vector3(1, 1, 1) };
    this.u = Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }]));
    this.mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.u, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: FRAG, depthTest: false, depthWrite: false }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; this.cam = new T.PerspectiveCamera(40, 1, 4, 24); this.tex = {}; this.gl = gl;
  }
  load(f) { return this.tex[f] ||= new Promise((ok, no) => new T.TextureLoader().load(`room/${f}.jpg`, t => { t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; this.gl.initTexture(t); ok(t); }, undefined, no)); }
  async use(name, day, scales) {
    const [a, l, m0, m1] = await Promise.all([this.load(`${name}-${day ? 'day' : 'night'}`), this.load(`${name}-L`), ...(name === 'shelf' ? [this.load('shelf-m0'), this.load('shelf-m1')] : [])]);
    return () => { const u = this.u; this.name = name; u.amb.value = a; u.lit.value = l; u.m0.value = m0 || l; u.m1.value = m1 || l; u.six.value = name === 'shelf' ? 1 : 0; u.mid.value = ROOMS[name].mid; u.sA.value = scales[`${name}-${day ? 'day' : 'night'}`]; u.sL.value = scales[`${name}-L`]; };
  }
  // k is pixels per unit where the candles stand; (ox, oy) is where the middle of the altar top lands on the page
  view(W, H, k, ox, oy) {
    const r = ROOMS[this.name], c = this.cam, u = this.u; this.v = { k, ox, oy }; u.size.value.set(W, H); u.org.value.set(ox, oy); u.k.value = k;
    c.position.set(0, r.eye, r.dist); c.fov = 2 * Math.atan(H / k / 2 / r.dist) * 180 / Math.PI; c.aspect = W / H; c.setViewOffset(W, H, W / 2 - ox, H / 2 - (oy - r.eye * k), W, H); c.updateProjectionMatrix();
  }
}
