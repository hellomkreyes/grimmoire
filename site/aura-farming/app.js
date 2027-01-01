import * as THREE from './lib/three.module.min.js';
import MESH from './meshes.js';
import { COVER, HOME, LESSONS, LAYERS, CHAKRAS, SECRET } from './content.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const ORDER = ['aura', 'chakras', 'namaskar', 'eye', 'downloads'];
const store = { get() { try { return JSON.parse(localStorage.getItem('rays-answered')) || []; } catch { return []; } }, set(v) { try { localStorage.setItem('rays-answered', JSON.stringify(v)); } catch {} } };
const state = { view: 'home', got: new Set(store.get()), peeled: 0, palms: 0, signs: new Set(), done: new Set(), lamps: new Set() };
const isOpen = k => ORDER.slice(0, k === 'secret' ? ORDER.length : Math.max(0, ORDER.indexOf(k))).every(x => state.got.has(x));
const PHONE = matchMedia('(max-width:859px) and (orientation:portrait),(max-width:520px)'); // same query as style.css
const dur = s => calm ? 0 : s;

/* ---------- sound: off until asked ---------- */
let ac, loud = false;
function chime(freqs = [528, 792]) {
  if (!loud) return;
  freqs.forEach((f, i) => {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .18;
    o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + 2.4);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 2.5);
  });
}
$('#snd').onclick = e => {
  loud = !loud; e.target.textContent = loud ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', loud);
  if (loud) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); chime(); }
};

/* ---------- the 3D scene ---------- */
const S = { aura: 0, hands: 0, rose: 0, rain: 0, lit: 0, fig: 1, handsOn: 0, yaw: 0, cover: 0, lotus: 0, burst: 0 };
const NIGHT = new THREE.Color('#12042b'), DUSK = new THREE.Color('#4a2390');
const RAYS = Object.fromEntries(ORDER.map((k, i) => [i, state.got.has(k) ? 1 : 0]));
const cam = { x: 0, y: .82, z: 5.4, ty: .8 };
let gl = null;
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
function geom(m) {
  const g = new THREE.BufferGeometry(), p = Float32Array.from(new Int16Array(bytes(m.p)), v => v / 10000);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(m.n)), 3, true));
  g.setAttribute('fade', new THREE.BufferAttribute(new Uint8Array(bytes(m.f)), 1, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(m.i)), 1));
  return g;
}
const VERT = `attribute float fade;uniform float grow;varying vec3 vN,vV,vP;varying float vF;
void main(){vec3 p=position+normal*grow;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vF=fade;vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`;
const skin = (low, high, rimCol) => new THREE.ShaderMaterial({
  transparent: true, uniforms: { grow: { value: 0 }, low: { value: new THREE.Color(low) }, high: { value: new THREE.Color(high) }, rimCol: { value: new THREE.Color(rimCol) }, alpha: { value: 1 }, lit: { value: 0 }, time: { value: 0 } }, vertexShader: VERT,
  fragmentShader: `uniform vec3 low,high,rimCol;uniform float alpha,lit,time;varying vec3 vN,vV,vP;varying float vF;
void main(){vec3 n=normalize(vN);float rim=pow(1.-abs(dot(n,vV)),2.2);float key=max(dot(n,normalize(vec3(-.5,.8,.6))),0.);
vec3 c=mix(low,high,smoothstep(-.6,1.7,vP.y))*(.3+.7*key);c+=rimCol*rim*(1.1+lit);c+=high*lit*(.18+.08*sin(vP.y*14.-time*2.4));
gl_FragColor=vec4(c,alpha*vF);
#include <colorspace_fragment>
}` });
const glow = (color) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { grow: { value: 0 }, col: { value: new THREE.Color(color) }, alpha: { value: 0 } }, vertexShader: VERT,
  fragmentShader: `uniform vec3 col;uniform float alpha;varying vec3 vN,vV;varying float vF;
void main(){float d=abs(dot(normalize(vN),vV));float rim=pow(1.-d,3.)*smoothstep(0.,.25,d);gl_FragColor=vec4(col*(rim*1.15+.012),1.)*alpha;
#include <colorspace_fragment>
}` });
function dotTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#fff'); g.addColorStop(.3, '#fffa'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
function lotusTex(n, col) { // a lotus with its traditional number of petals
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128);
  const g = x.createRadialGradient(0, 0, 20, 0, 0, 126); g.addColorStop(0, col + 'cc'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(-128, -128, 256, 256);
  const w = n === 2 ? 34 : Math.min(38, 250 / n), long = 108;
  for (let i = 0; i < n; i++) { x.save(); x.rotate((i + (n === 2 ? .5 : 0)) / n * Math.PI * 2); x.beginPath(); x.moveTo(0, -36); x.bezierCurveTo(-w, -58, -w * .8, -88, 0, -long); x.bezierCurveTo(w * .8, -88, w, -58, 0, -36); x.fillStyle = col; x.fill(); x.lineWidth = n > 20 ? 1.5 : 4; x.strokeStyle = '#fff'; x.stroke(); x.restore(); }
  x.beginPath(); x.arc(0, 0, 36, 0, 7); x.fillStyle = col; x.fill(); x.lineWidth = 6; x.strokeStyle = '#fff'; x.stroke(); x.beginPath(); x.arc(0, 0, 13, 0, 7); x.fillStyle = '#fff'; x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function rayTex(k, col) { // one fifth of a sunburst
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), g = x.createRadialGradient(0, 0, 30, 0, 0, 256);
  g.addColorStop(0, col); g.addColorStop(.45, col + '77'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.translate(256, 256);
  for (let i = 0; i < 8; i++) { const a = (i * 5 + k) / 40 * Math.PI * 2, h = .022 + .022 * ((i * 7 + k * 3) % 4) / 3; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 256, a - h, a + h); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function build() {
  const canvas = $('#c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .1, 50), spin = new THREE.Group(); scene.add(spin);
  const dot = dotTex();
  const figG = geom(MESH.figure), figMat = skin('#3a1470', '#9a6cf0', '#ffb8ee');
  const figure = new THREE.Mesh(figG, figMat); spin.add(figure);
  // aura: two layers hug the body, five are nested eggs
  const egg = new THREE.SphereGeometry(1, 48, 32); egg.setAttribute('fade', new THREE.BufferAttribute(new Float32Array(egg.attributes.position.count).fill(1), 1));
  const shells = LAYERS.map(([, , col], i) => {
    const m = new THREE.Mesh(i < 2 ? figG : egg, glow(col)); const s = i < 2 ? [1, 1, 1] : [.68 + i * .095, .88 + i * .085, .42 + i * .085];
    m.scale.set(...s); m.position.y = i < 2 ? 0 : .78; if (i < 2) m.material.uniforms.grow.value = .045 + i * .065; m.userData = { s, a: 0 }; spin.add(m); return m;
  });
  // hands
  const hands = new THREE.Group(); hands.position.y = .8; hands.visible = false; scene.add(hands);
  const [ha, hb] = [MESH.handA, MESH.handB].map(m => { const g = geom(m); g.computeBoundingBox(); const h = new THREE.Mesh(g, skin('#b0247c', '#ffd2b8', '#fff1c9')); h.userData.side = Math.sign(g.boundingBox.max.x + g.boundingBox.min.x) || 1; hands.add(h); return h; });
  const points = (n, color, size) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, color, size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.userData.seed = Array.from({ length: n }, () => [Math.random(), Math.random(), Math.random()]); return p; };
  const put = (p, fn) => { const a = p.geometry.attributes.position; p.userData.seed.forEach((s, i) => a.setXYZ(i, ...fn(s, i))); a.needsUpdate = true; };
  const stars = points(220, '#b99cff', .045); scene.add(stars); put(stars, ([a, b, c]) => [(a - .5) * 9, b * 6 - 2, -1.5 - c * 4]);
  const thread = points(110, '#fff3a6', .13); hands.add(thread);
  const rain = points(160, '#9be8d0', .1); spin.add(rain);
  const chakras = CHAKRAS.map(r => r[6]).map((c, i) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: lotusTex(CHAKRAS[i][4], c), transparent: true, depthTest: false, depthWrite: false, opacity: 0 })); sp.renderOrder = 5; sp.userData.k = .17;
    const [y, z] = [[.2, .24], [.38, .2], [.56, .17], [.82, .2], [1.09, .1], [1.43, .22], [1.76, .06]][i]; sp.position.set(0, y, z); sp.scale.setScalar(.17); spin.add(sp); return sp;
  });
  // the rose
  const rose = new THREE.Group(); rose.position.set(0, 1.44, .33); spin.add(rose);
  const petals = [];
  [[3, .055, .06], [4, .075, .3], [5, .1, .65], [5, .125, 1.05], [6, .145, 1.4]].forEach(([n, len, open], ring) => {
    const g = new THREE.PlaneGeometry(1, 1, 10, 10), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + .5; const w = Math.sin(Math.PI * (v * .66 + .05)); p.setXYZ(i, u * w * len * .72, v * len * (1 - .22 * u * u), (u * u * .5 + v * v * .42) * len); }
    g.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color().setHSL(.93, .85, .38 + ring * .09), emissive: new THREE.Color().setHSL(.9, .8, .12), side: THREE.DoubleSide, transparent: true });
    for (let k = 0; k < n; k++) { const hold = new THREE.Group(); hold.rotation.z = k / n * Math.PI * 2 + ring * .5; const m = new THREE.Mesh(g, mat); m.userData.open = open; m.position.z = -ring * .006; hold.add(m); rose.add(hold); petals.push(m); }
  });
  scene.add(new THREE.HemisphereLight('#fff0fa', '#3a1060', 2.6));

  const fans = ['#ffd27a', '#7ff0b8', '#ffb38a', '#ff8fd8', '#8fd6ff'].map((c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ map: rayTex(k, c), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(0, .85, -1); m.renderOrder = -1; scene.add(m); return m; });
  // The canvas may run under the words, so the figure is framed in the clear part: from the header down to the first line.
  const frame = { top: 0, h: 1, toTop: 0, toH: 1, w: 1, all: 1 };
  const size = () => {
    const box = $('#stage').getBoundingClientRect(), float = PHONE.matches && state.view !== 'cover'; if (!box.height) return;
    if (frame.w !== box.width || frame.all !== box.height) { frame.w = box.width; frame.all = box.height; renderer.setSize(box.width, box.height, false); }
    const top = float ? $('header').offsetHeight : 0, floor = float ? box.bottom - $('#sheet').getBoundingClientRect().top : 0;
    frame.toTop = top; frame.toH = Math.max(120, box.height - top - floor - (float ? 22 : 0)); $('#stage').style.setProperty('--floor', floor + 'px');
    if (frame.h === 1 || !float) { frame.top = frame.toTop; frame.h = frame.toH; }
  };
  const watch = new ResizeObserver(size); watch.observe($('#stage')); watch.observe($('#sheet')); size();
  let last = 0, t = 0;
  renderer.setAnimationLoop(now => {
    const dt = Math.min((now - last) / 1000, .05); last = now; if (!calm) t += dt;
    for (const [k, to] of [['top', 'toTop'], ['h', 'toH']]) frame[k] += (frame[to] - frame[k]) * (calm ? 1 : .12);
    camera.aspect = frame.w / frame.h; camera.setViewOffset(frame.w, frame.h, 0, -frame.top, frame.w, frame.all);
    const narrow = Math.max(1, .95 / camera.aspect);
    const wide = camera.aspect > 1 ? S.cover : 0; // step back on wide covers so the title clears the head
    const tall = camera.aspect < 1 ? S.cover * .15 : 0; // and drop the figure under a three-line title on phones
    camera.position.set(cam.x, cam.y + wide * .2 + tall, cam.z * narrow + wide * 2.4); camera.lookAt(cam.x, cam.ty + wide * .22 + tall, 0);
    spin.rotation.y = S.yaw + (calm ? 0 : Math.sin(t * .25) * .12 * (1 - S.rose));
    spin.position.y = S.cover * (.06 + (calm ? 0 : Math.sin(t * .9) * .05)); // on the cover the figure floats
    figMat.uniforms.low.value.set('#3a1470').lerp(NIGHT, S.cover); figMat.uniforms.high.value.set('#9a6cf0').lerp(DUSK, S.cover);
    figure.visible = S.fig > .01; figMat.uniforms.alpha.value = S.fig; figMat.uniforms.lit.value = S.lit; figMat.uniforms.time.value = t; figMat.depthWrite = S.fig > .9;
    const top = LAYERS.length - 1 - state.peeled;
    shells.forEach((m, i) => {
      const here = state.view === 'aura' ? (i <= top ? (i === top ? .85 : .2) : 0) : state.view === 'secret' ? .38 : .34;
      m.userData.a += ((here * S.aura) - m.userData.a) * (calm ? 1 : .09);
      const a = m.userData.a, gone = state.view === 'aura' && i > top ? 1 - Math.min(a * 2, 1) : 0, k = 1 + (calm ? 0 : Math.sin(t * 1.3 - i * .6) * .008 + gone * .18);
      m.material.uniforms.alpha.value = a * (i < 2 ? .8 : 1); m.visible = a > .005; m.scale.set(m.userData.s[0] * k, m.userData.s[1] * (i < 2 ? 1 : k), m.userData.s[2] * k);
    });
    hands.visible = S.handsOn > .01;
    for (const h of [ha, hb]) { h.position.x = h.userData.side * (1 - S.hands) * .62; h.rotation.y = h.userData.side * (1 - S.hands) * .35; h.material.uniforms.alpha.value = S.handsOn; h.material.uniforms.lit.value = S.hands > .98 ? .5 : 0; h.material.uniforms.time.value = t; }
    thread.material.opacity = S.handsOn * Math.max(0, S.hands - .25);
    put(thread, ([a, b, c], i) => { const u = (a + t * (.15 + c * .2)) % 1, ang = u * 12 + b * 6.28; return S.hands > .98 ? [Math.cos(ang) * (.25 + u * .7), Math.sin(ang) * (.25 + u * .7), .3] : [(u - .5) * 1.5 * (1 - S.hands), Math.sin(ang) * .12 + (b - .5) * .5, .15]; });
    rain.material.opacity = Math.min(1, S.rain * 1.4);
    put(rain, ([a, b, c], i) => { if (i > 160 * S.rain) return [0, -50, 0]; const u = (b + t * (.12 + c * .2)) % 1, r = (1 - u) * .7 * a + .02, ang = c * 6.28 + u * 5; return [Math.cos(ang) * r, 3 - u * 1.35, Math.sin(ang) * r]; });
    chakras.forEach((c, i) => {
      const teach = state.view === 'chakras', on = teach ? (state.lamps.has(i) ? 1 : .28) * S.lotus : S.lit, want = teach ? (i === lamp ? .44 : .18) : .17;
      c.material.opacity = on; c.userData.k += (want - c.userData.k) * (calm ? 1 : .12); c.scale.setScalar(c.userData.k * (calm ? 1 : 1 + .04 * Math.sin(t * 2 - i))); c.renderOrder = i === lamp ? 6 : 5;
    });
    fans.forEach((m, k) => { m.material.opacity = Math.min(1, Math.max(S.cover * .8, RAYS[k] * (.34 + S.burst * .66))) * (state.view === 'eye' ? .5 : 1); m.visible = m.material.opacity > .005; m.scale.setScalar(1 + S.burst * .5); m.rotation.z = t * .02; });
    rose.visible = S.rose > .005; rose.scale.setScalar(.3 + S.rose * .5); rose.rotation.z = calm ? 0 : S.rose * 1.2;
    petals.forEach(m => { m.rotation.x = -(.08 + m.userData.open * S.rose); });
    stars.rotation.z = Math.sin(t * .05) * .06;
    renderer.render(scene, camera);
  });
  return true;
}
try { gl = build(); } catch (e) { console.error(e); $('#cap').textContent = 'The 3D figure cannot be drawn on this device, but every lesson still works.'; }

const VIEWS = {
  cover: { y: .8, z: 4.3, ty: .78, aura: .5, fig: 1, cover: 1 },
  home: { y: .9, z: 5, ty: .82, aura: .35, fig: 1 }, aura: { y: .95, z: 6.6, ty: .8, aura: 1, fig: 1 },
  chakras: { y: .98, z: 4.7, ty: .86, aura: 0, fig: 1, lotus: 1 },
  namaskar: { y: .82, z: 4.6, ty: .8, aura: 0, fig: 0, handsOn: 1 }, eye: { y: 1.43, z: 1.75, ty: 1.4, aura: 0, fig: 1 },
  downloads: { y: 1.35, z: 5.2, ty: 1.15, aura: 0, fig: 1 }, secret: { y: .95, z: 6.6, ty: .8, aura: .8, fig: 1, lit: 1 }
};
function pose(v) {
  const p = VIEWS[v];
  gsap.to(cam, { y: p.y, z: p.z, ty: p.ty, duration: dur(1.4), ease: 'power2.inOut' });
  gsap.to(S, { aura: p.aura, fig: p.fig, handsOn: p.handsOn || 0, lit: p.lit || 0, cover: p.cover || 0, lotus: p.lotus || 0, rose: v === 'eye' && state.done.has('eye') ? 1 : 0, rain: v === 'downloads' ? state.signs.size / LESSONS.downloads.signs.length : 0, yaw: 0, duration: dur(1), overwrite: 'auto' });
}
/* drag to turn the figure, tap to peel */
let down = null;
$('#stage').addEventListener('pointerdown', e => { if (e.target.closest('button') || state.view === 'cover') return; down = { x: e.clientX, yaw: S.yaw, moved: 0 }; $('#stage').setPointerCapture(e.pointerId); });
$('#stage').addEventListener('pointermove', e => {
  if (!down) return; const dx = e.clientX - down.x; down.moved = Math.max(down.moved, Math.abs(dx));
  if (state.view === 'namaskar') { down.last ??= down.x; setPalms(state.palms + Math.abs(e.clientX - down.last) / $('#stage').clientWidth * 130); down.last = e.clientX; }
  else S.yaw = down.yaw + dx * .01;
});
addEventListener('pointerup', () => { if (down && down.moved < 6) { if (state.view === 'aura') peel(state.peeled + 1); if (state.view === 'chakras') $('#climb').click(); } down = null; });
addEventListener('pointercancel', () => down = null);

/* ---------- the pages ---------- */
const ICONS = {
  aura: 'M50 8A42 42 0 1 1 49.9 8M50 24A26 26 0 1 1 49.9 24M50 39A11 11 0 1 1 49.9 39',
  chakras: 'M50 6C62 24 62 38 50 50C38 38 38 24 50 6M50 94C38 76 38 62 50 50C62 62 62 76 50 94M6 50C24 38 38 38 50 50C38 62 24 62 6 50M94 50C76 62 62 62 50 50C62 38 76 38 94 50',
  namaskar: 'M50 10C44 35 30 55 24 90M50 10C56 35 70 55 76 90M50 10L50 90',
  eye: 'M8 50Q50 6 92 50Q50 94 8 50M50 36A14 14 0 1 1 49.9 36',
  downloads: 'M50 8L62 40L94 40L68 60L78 92L50 72L22 92L32 60L6 40L38 40Z'
};
const heading = t => `<h2 id="h" tabindex="-1">${t}</h2>`;
const nav = $('nav');
const LOCK = 'M22 46H78V90H22ZM34 46V30a16 18 0 0 1 32 0V46';
function drawNav() {
  nav.innerHTML = ORDER.map(k => {
    const got = state.got.has(k), ok = isOpen(k), name = LESSONS[k].nav;
    return `<button type="button" data-v="${k}" class="${got ? 'got' : ''}" aria-label="${name}${got ? ', answered' : ok ? '' : ', locked'}" ${ok ? '' : 'aria-disabled="true"'} ${state.view === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${ok ? ICONS[k] : LOCK}"/></svg><span>${name}</span></button>`;
  }).join('');
  nav.querySelectorAll('button').forEach(b => b.onclick = () => {
    if (isOpen(b.dataset.v)) return go(b.dataset.v);
    $('#cap').textContent = `Locked. Answer the question in ${LESSONS[ORDER.find(k => !state.got.has(k))].nav} first.`;
  });
  $('#door').hidden = state.got.size < ORDER.length || state.view === 'secret';
}
document.querySelectorAll('h1').forEach(h => h.textContent = COVER.title); $('#cover p').textContent = COVER.sub; $('#enter').textContent = COVER.open;
$('#enter').onclick = () => { document.body.classList.add('opened'); go('home'); };
$('#door').onclick = () => go('secret');
/* on a phone each page is a few short beats, shown one at a time; on wide screens they all show */
function showBeat(n, focus) {
  const beats = [...document.querySelectorAll('.beat')], steps = $('#steps'); if (!beats.length) return;
  state.beat = n = Math.max(0, Math.min(beats.length - 1, n)); const one = PHONE.matches && beats.length > 1;
  beats.forEach((b, i) => b.hidden = one && i !== n);
  steps.hidden = !one || (n === beats.length - 1 && !!$('#next button')); if (!one) return;
  steps.innerHTML = `<button type="button" id="prev" ${n ? '' : 'style="visibility:hidden"'}>Back</button><span class="dots" aria-hidden="true">${beats.map((_, i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</span><button type="button" class="main" id="on" ${n < beats.length - 1 ? '' : 'style="visibility:hidden"'}>${beats[n + 1]?.dataset.name || ''}</button>`;
  $('#prev').onclick = () => showBeat(n - 1, true); $('#on').onclick = () => showBeat(n + 1, true);
  $('#sheet').scrollTop = 0; if (focus) { beats[n].tabIndex = -1; beats[n].focus({ preventScroll: true }); }
}
PHONE.addEventListener('change', () => showBeat(state.beat || 0));
const beat = (html, name = '', id = '') => `<section class="beat" data-name="${name}" ${id && `id="${id}"`}>${html}</section>`, STEPS = '<div class="row" id="steps" hidden></div>';
function go(v, focus = true, at = 0) {
  const closed = v === 'cover'; document.body.classList.toggle('cover', closed);
  if (closed) { state.view = v; pose(v); return; }
  if (v !== 'home' && !isOpen(v)) v = ORDER.find(k => !state.got.has(k));
  clearInterval(breathing); $('#stage').classList.remove('shut');
  state.view = v; $('#cap').textContent = '';
  if (location.hash.slice(1) !== v && !(v === 'home' && !location.hash)) history.replaceState(null, '', '#' + v);
  const body = $('#body');
  if (v === 'home') {
    body.innerHTML = beat(heading(HOME.title) + HOME.html) + beat(HOME.more + `<div class="row"><button type="button" class="main" id="start">${state.got.size === ORDER.length ? 'Open the hidden door' : HOME.go}</button></div>`, 'Go on') + STEPS;
    $('#start').onclick = () => go(state.got.size === ORDER.length ? 'secret' : ORDER.find(k => !state.got.has(k)));
    if (state.got.size && state.got.size < ORDER.length) $('#start').textContent = 'Carry on where you were';
  } else if (v === 'secret') {
    body.innerHTML = beat(heading(SECRET.title) + SECRET.html + `<div class="row"><a class="btn main" href="${SECRET.href}" target="_blank" rel="noopener">${SECRET.link}</a><button type="button" id="again">Close the book and start again</button></div>`) + STEPS;
    $('#again').onclick = () => { state.got.clear(); store.set([]); state.done.clear(); state.signs.clear(); state.lamps.clear(); lamp = -1; ORDER.forEach((_, i) => RAYS[i] = 0); state.peeled = 0; state.palms = S.hands = 0; go('home'); };
  } else {
    const L = LESSONS[v];
    body.innerHTML = beat(heading(L.title) + L.html + (L.note ? `<p class="fine">${L.note}</p>` : '')) + beat(`${L.before || ''}<div id="play"></div>${L.after || ''}<p id="said" aria-live="polite" class="card" hidden></p>`, 'Try it') + (L.caution ? beat(`<p class="card" style="--c:#ffd27a">${L.caution}</p>`, 'One sensible word') : '') + beat('', 'The question', 'quiz') + STEPS;
    PLAY[v](L); if (state.done.has(v)) finish(v); drawQuiz(v);
  }
  $('#sheet').scrollTop = 0; showBeat(at); drawNav(); pose(v);
  if (focus) $('#h').focus({ preventScroll: true });
}
function finish(v) {
  const first = !state.done.has(v); state.done.add(v);
  if (state.view !== v) return;
  const said = $('#said'); said.hidden = false; said.textContent = LESSONS[v].done; said.parentNode.classList.add('done');
  if (first) chime();
}
/* one question ends each chapter; the right answer opens the next */
function drawQuiz(v) {
  const { ask, a } = LESSONS[v].q, box = $('#quiz'), won = state.got.has(v), turn = ORDER.indexOf(v) % a.length;
  const order = a.map((_, i) => (i + 1 + turn) % a.length);
  box.innerHTML = `<fieldset class="quiz"><legend>${ask}</legend>${order.map(i => `<button type="button" data-a="${i}">${a[i][0]}</button>`).join('')}</fieldset><p id="reply" class="card" aria-live="polite" hidden></p><div class="row" id="next"></div>`;
  const reply = $('#reply'), tell = i => { reply.hidden = false; reply.textContent = a[i][1]; reply.style.setProperty('--c', i ? '#ffd27a' : '#9be8d0'); };
  const settle = () => {
    box.classList.add('won');
    box.querySelectorAll('[data-a]').forEach(b => { b.disabled = true; if (b.dataset.a === '0') b.classList.add('right'); }); tell(0);
    const n = ORDER.find(k => !state.got.has(k));
    $('#next').innerHTML = `<button type="button" class="main">${n ? 'Next chapter: ' + LESSONS[n].nav : 'Open the hidden door'}</button>`;
    $('#next button').onclick = () => go(n || 'secret'); if ($('#steps').innerHTML) showBeat(state.beat);
  };
  if (won) return settle();
  box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    if (b.dataset.a !== '0') { b.classList.add('wrong'); tell(+b.dataset.a); reply.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }); return; }
    state.got.add(v); store.set([...state.got]); settle(); drawNav(); shine(ORDER.indexOf(v)); chime([528, 660, 792, 1056]);
    $('#cap').textContent = state.got.size === ORDER.length ? 'All five answered. A door has appeared.' : `Chapter ${ORDER.indexOf(v) + 1} of ${ORDER.length} answered. Brighter already.`;
    $('#next button').focus({ preventScroll: true }); $('#next').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
  });
}
/* each right answer adds its own fan of rays behind the figure, for good */
function shine(i) {
  gsap.to(RAYS, { [i]: 1, duration: dur(1.2), ease: 'power2.out' });
  if (!calm) gsap.fromTo(S, { burst: 1 }, { burst: 0, duration: 2.6, ease: 'power2.out' });
}
let lamp = -1;
function light(i) {
  if (state.view !== 'chakras') return;
  lamp = i; state.lamps.add(i);
  const [name, sans, place, petals, , line, col] = CHAKRAS[i], c = $('#lamp');
  c.style.setProperty('--c', col); c.innerHTML = `<p class="k">${name}, or ${sans}</p><p>It sits at ${place} and has ${petals}. ${line}</p>`.replace('at just', 'just').replace('at between', 'between');
  $('#cap').textContent = `${i + 1} of 7: ${name}`;
  document.querySelectorAll('.lotus button').forEach((b, k) => { b.classList.toggle('lit', state.lamps.has(k)); b.setAttribute('aria-current', k === i); });
  chime([[396, 417, 528, 639, 741, 852, 963][i]]);
  const left = CHAKRAS.findIndex((_, k) => !state.lamps.has(k)); $('#climb').textContent = left < 0 ? 'Climb again' : `Light the ${CHAKRAS[left][0].toLowerCase()}`;
  if (state.lamps.size === 7) finish('chakras');
}
function peel(n) {
  if (state.view !== 'aura') return;
  state.peeled = Math.max(0, Math.min(LAYERS.length, n));
  const r = $('#peel'); if (r) r.value = state.peeled;
  const i = LAYERS.length - 1 - state.peeled, c = $('#layer');
  if (i >= 0) { c.style.setProperty('--c', LAYERS[i][2]); c.innerHTML = `<p class="k">Layer ${i + 1}: ${LAYERS[i][0]}</p><p>${LAYERS[i][1]}</p>`; }
  else { c.style.removeProperty('--c'); c.innerHTML = `<p class="k">You</p><p>Just you, the one all that wrapping is for.</p>`; }
  $('#cap').textContent = i >= 0 ? `Layer ${i + 1} of 7: ${LAYERS[i][0]}` : 'All seven peeled';
  r.setAttribute('aria-valuetext', i >= 0 ? `Outermost layer showing: ${LAYERS[i][0]}` : 'All layers peeled');
  if (state.peeled === LAYERS.length) finish('aura');
}
function setPalms(v) {
  if (state.view !== 'namaskar') return;
  state.palms = Math.max(0, Math.min(100, v)); if (state.palms > 95) state.palms = 100;
  const r = $('#palms'); if (r) r.value = state.palms;
  gsap.to(S, { hands: state.palms / 100, duration: dur(.35), overwrite: 'auto' });
  if (state.palms === 100) { $('#cap').textContent = 'Palms joined.'; finish('namaskar'); } else $('#cap').textContent = '';
}
let breathing;
const PLAY = {
  aura() {
    $('#play').innerHTML = `<label for="peel">Peel the layers</label><input id="peel" type="range" min="0" max="7" step="1"><div class="row"><button type="button" id="more">Peel one</button><button type="button" id="less">Put one back</button></div><div class="card" id="layer" aria-live="polite"></div><p class="fine">You can also tap the figure to peel, or drag it to turn it.</p>`;
    $('#peel').oninput = e => peel(+e.target.value); $('#more').onclick = () => peel(state.peeled + 1); $('#less').onclick = () => peel(state.peeled - 1); peel(state.peeled);
  },
  chakras(L) {
    $('#play').innerHTML = `<div class="row"><button type="button" class="main" id="climb">Light the root</button></div><div class="card" id="lamp" aria-live="polite" ><p>Seven lanterns, waiting to be lit.</p></div><ol class="lotus">${CHAKRAS.map((c, i) => `<li><button type="button" data-k="${i}" style="--c:${c[6]}"><i></i><b>${c[0]}</b></button></li>`).join('')}</ol>`;
    document.querySelectorAll('.lotus button').forEach(b => b.onclick = () => light(+b.dataset.k));
    $('#climb').onclick = () => { if (state.lamps.size === 7) { state.lamps.clear(); } light(CHAKRAS.findIndex((_, k) => !state.lamps.has(k))); };
    if (lamp >= 0) light(lamp);
  },
  namaskar() {
    $('#play').innerHTML = `<label for="palms">Bring your palms together</label><input id="palms" type="range" min="0" max="100" step="5" value="${state.palms}"><div class="row"><button type="button" id="join">Join the palms</button><button type="button" id="part">Part them</button></div><p class="fine">Or swipe sideways across the hands.</p>`;
    $('#palms').oninput = e => setPalms(+e.target.value);
    $('#join').onclick = () => { setPalms(100); gsap.to(S, { hands: 1, duration: dur(2.4), overwrite: 'auto' }); };
    $('#part').onclick = () => setPalms(0); S.hands = state.palms / 100;
  },
  eye() {
    $('#play').innerHTML = `<div class="row"><button type="button" class="main" id="shut">Close my eyes</button><button type="button" id="open" hidden>My eyes are open</button></div><p class="fine">With sound on, a chime tells you when the three breaths are done.</p>`;
    const shut = $('#shut'), open = $('#open');
    const bloom = () => { clearInterval(breathing); $('#stage').classList.remove('shut'); open.hidden = true; shut.disabled = false; shut.textContent = 'Picture it again'; $('#cap').textContent = ''; gsap.to(S, { rose: 1, duration: dur(3.5), ease: 'power2.out', overwrite: 'auto' }); finish('eye'); };
    shut.onclick = () => {
      gsap.to(S, { rose: 0, duration: dur(.4), overwrite: 'auto' }); $('#stage').classList.add('shut'); shut.disabled = true; open.hidden = false;
      let n = 1; const say = () => $('#cap').textContent = `Breath ${n} of 3. In, and out.`; say(); clearInterval(breathing);
      breathing = setInterval(() => { if (++n > 3) { clearInterval(breathing); chime([852, 639]); $('#cap').textContent = 'When you are ready, open your eyes.'; } else say(); }, 5000);
    };
    open.onclick = bloom;
  },
  downloads(L) {
    const total = L.signs.length;
    $('#play').innerHTML = `<div class="signs">${L.signs.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="${state.signs.has(i)}">${s}</button>`).join('')}</div><label for="bar">Download progress: <span id="n"></span></label><progress id="bar" max="${total}"></progress>`;
    const upd = () => { $('#bar').value = state.signs.size; $('#n').textContent = `${state.signs.size} of ${total}`; gsap.to(S, { rain: state.signs.size / total, duration: dur(.6), overwrite: 'auto' }); };
    $('#play').querySelectorAll('.signs button').forEach(b => b.onclick = () => { const i = +b.dataset.i; state.signs.has(i) ? state.signs.delete(i) : state.signs.add(i); b.setAttribute('aria-pressed', state.signs.has(i)); upd(); finish('downloads'); });
    upd();
  }
};
addEventListener('hashchange', () => { const v = location.hash.slice(1); if ((VIEWS[v]) && v !== state.view) go(v); });
const saved = window.claude?.hot;
saved?.snapshot?.(() => ({ view: state.view, beat: state.beat, peeled: state.peeled, palms: state.palms, signs: [...state.signs], done: [...state.done], lamps: [...state.lamps] }));
const start = (d = {}) => { Object.assign(state, { peeled: d.peeled || 0, palms: d.palms || 0, signs: new Set(d.signs), done: new Set(d.done), lamps: new Set(d.lamps) }); const v = d.view || location.hash.slice(1); go(VIEWS[v] ? v : 'cover', false, d.beat); if (state.view === 'cover') gsap.globalTimeline.getChildren().forEach(t => t.progress(1)); };
saved?.ready ? saved.ready(start) : start(saved?.data ?? {});
