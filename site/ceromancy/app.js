import * as T from './lib/three.module.min.js';
import { SIGNS, LESSONS, COLOURS, T as W_ } from './content.js';
import { Candle, shape, blend } from './candle.js';
import { Room, ROOMS } from './room.js';

const $ = id => document.getElementById(id), root = document.documentElement, body = document.body, card = $('card');
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids.filter(k => k != null)); return e; };
const store = (() => { try { return JSON.parse(localStorage.getItem('ceromancy') || '{}'); } catch { return {}; } })();
const save = o => { Object.assign(store, o); try { localStorage.setItem('ceromancy', JSON.stringify(store)); } catch {} };
let still = store.still ?? matchMedia('(prefers-reduced-motion: reduce)').matches, day = !!store.day, green = false;

// ---------- sound: small waves made here
const wave = (len, f) => { const r = 22050, n = len * r | 0, b = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, r, true); b.setUint32(28, r * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, f(i / r))) * 32000, true); return new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); };
const bell = (t, f, s = 0) => t < s ? 0 : Math.exp(-(t - s) * 3.4) * Math.min(1, (t - s) * 200) * (Math.sin(6.283 * f * (t - s)) + .25 * Math.sin(6.283 * f * 2.76 * (t - s)) * Math.exp(-(t - s) * 7));
let SND; const ping = k => { if (!store.sound) return; SND ||= { melt: wave(.5, t => .16 * (Math.random() * 2 - 1) * Math.sin(Math.PI * t / .5) ** 2), yes: wave(1.8, t => .2 * (bell(t, 392) + bell(t, 494, .1) + bell(t, 587, .2))), no: wave(.35, t => .4 * Math.sin(6.283 * (150 - 120 * t) * t) * Math.exp(-t * 13)) }; const a = SND[k]; a.currentTime = 0; a.play().catch(() => {}); };

// ---------- the 3D stage
let gl, scene, room, candles = [], scales = {}, at = 'altar', envs = {};
try { gl = new T.WebGLRenderer({ canvas: $('stage'), antialias: true, powerPreference: 'low-power' }); gl.toneMapping = T.ACESFilmicToneMapping; scene = new T.Scene(); room = new Room(gl); scene.add(room.mesh); } catch { gl = null; body.classList.add('nogl'); body.classList.remove('wait'); }
const key = new T.DirectionalLight(), fill = new T.DirectionalLight(); key.position.set(-4, 5, -2.5); fill.position.set(4, 2, 5);
function env() { const c = el('canvas', { width: 256, height: 128 }), g = c.getContext('2d'), v = g.createLinearGradient(0, 0, 0, 128);
  (day ? [[0, '#9cc4c4'], [.45, '#e8f0d2'], [.6, '#8fae7c'], [1, '#2c4434']] : [[0, '#0a1f24'], [.44, '#5d6a34'], [.55, '#22301a'], [1, '#050a07']]).forEach(a => v.addColorStop(...a)); g.fillStyle = v; g.fillRect(0, 0, 256, 128);
  g.fillStyle = day ? '#ffffff' : '#8fd0b4'; g.fillRect(20, 26, 26, 30); g.fillRect(52, 26, 12, 30); if (!day) { g.fillStyle = '#ffb45a'; g.fillRect(150, 58, 5, 9); g.fillRect(176, 60, 4, 7); g.fillRect(205, 57, 5, 9); }
  const t = new T.CanvasTexture(c); t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.SRGBColorSpace; const p = new T.PMREMGenerator(gl), e = p.fromEquirectangular(t).texture; p.dispose(); return e; }
function light() { if (!gl) return; scene.environment = envs[day] ||= env(); scene.environmentIntensity = day ? .62 : .42; key.color.set(day ? '#fff2d6' : '#7fd6bd'); key.intensity = day ? 1.75 : .85; fill.color.set(day ? '#dff0e6' : '#9ab06a'); fill.intensity = day ? .8 : .16; gl.toneMappingExposure = 1.05; }
// slow lights drifting in the glasshouse
const motes = gl && (() => { const n = 46, a = new Float32Array(n * 3), b = new Float32Array(n * 2), R = i => Math.abs(Math.sin(i * 127.1 + 3) * 43758.5) % 1; for (let i = 0; i < n; i++) { a.set([(R(i) - .5) * 8, R(i + 99) * 5.4 - .3, R(i + 200) * 5 - 3.6], i * 3); b.set([R(i + 300), R(i + 400)], i * 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('s', new T.BufferAttribute(b, 2));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 }, day: { value: 0 } }, vertexShader: 'attribute vec2 s;uniform float t,k;varying float a;void main(){vec3 p=position;p.x+=sin(t*.13+s.x*40.)*.5;p.y=mod(p.y+t*(.03+.05*s.y)+.3,5.4)-.3;p.z+=sin(t*.1+s.y*30.)*.3;a=(.35+.65*pow(.5+.5*sin(t*(.5+s.x)+s.y*40.),2.))*smoothstep(-.3,.3,p.y)*smoothstep(5.1,4.4,p.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=k*(.018+.075*s.x*s.x);}', fragmentShader: 'varying float a;uniform float day;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(1.,.72,.34),vec3(1.,.98,.86),day)*smoothstep(1.,.2,d)*a*mix(.42,.16,day),1.);}' })); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return m; })();
const mixing = c => c.to && c.mt < 1;
function melt(c, p, fast) { p = shape(p); if (green) Object.assign(p, { tint: [.12, .9, .32], ta: .95 }); if (!c.s || still || fast) { c.set(p); c.to = null; c.mt = 1; } else { c.from = c.s; c.to = p; c.mt = 0; } wake(); }
function count(n) { while (candles.length < n) { const c = new Candle(); scene.add(c.group); candles.push(c); } candles.forEach((c, i) => c.group.visible = i < n); }

// what part of the candle to look at: [width, height, middle height]; the middle can follow the wick
const FOCUS = { full: [2.5, 3.5, 1.5], wide: [3.2, 3.9, 1.65], flame: [2.0, 2.3, 'tip', .15], close: [1.5, 1.65, 'tip', .36], wick: [1.2, 1.35, 'tip', .10], wax: [2.2, 3.1, 1.25], shelf: [3.75, 5.0, 2.12] };
let focus = 'wide', cur = null, size = {};
function free() { const r = card.getBoundingClientRect(), W = innerWidth, H = innerHeight, top = 58, side = r.left > W * .3; return side ? { x: 0, y: top, w: r.left, h: H - top - 14 } : { x: 0, y: top, w: W, h: Math.max(150, r.top - top - 8) }; }
let box = null; const refit = () => { box = free(); wake(); };
function frame(dt) {
  const f = FOCUS[at === 'shelf' ? 'shelf' : focus], c = candles[0], s = ROOMS[at].scale, b = box ||= free();
  const z = f[2] === 'tip' ? .03 + (c.s.h + c.s.wl * .6 + f[3] - (c.s.ho ? .3 : 0)) * s : f[2], kk = Math.min(b.w / f[0], b.h / f[1]);
  const want = { k: kk, x: b.x + b.w / 2, y: b.y + b.h / 2 + z * kk }, e = !cur || still || cur.at !== at ? 1 : 1 - Math.exp(-dt * 3.6);
  cur ||= { ...want }; let moving = 0; for (const n of ['k', 'x', 'y']) { const d = want[n] - cur[n]; cur[n] += d * e; if (Math.abs(d) > .3) moving = 1; } cur.at = at;
  room.view(innerWidth, innerHeight, cur.k, cur.x, cur.y); hits(); marks(); return moving;
}
function resize() { if (!gl) return; gl.setPixelRatio(Math.min(2, devicePixelRatio) * res); gl.setSize(innerWidth, innerHeight, false); cur = null; refit(); }

let beat = 0, raf = 0, last = 0, clock = 4, res = 1, slow = 0, spinV = 0, spin = 0, ready = false;
const wake = () => { if (!raf && gl && ready && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
function tick(now) {
  raf = 0; const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now; beat++; if (!still) clock += dt;
  let busy = !still;
  for (const [i, c] of candles.entries()) { if (!c.group.visible) continue;
    if (mixing(c)) { c.mt = Math.min(1, c.mt + dt / .95); const t = c.mt; if (t === 1 || i % 3 === beat % 3 || at === 'altar') c.set(blend(c.from, c.to, t * t * (3 - 2 * t))); busy = true; } // on the shelf, two candles reshape per frame
    c.dim += ((c.dimTo ?? 1) - c.dim) * (still ? 1 : 1 - Math.exp(-dt * 5)); c.pulse *= still ? 0 : Math.exp(-dt * 1.5); c.gust *= still ? 0 : Math.exp(-dt * 2.6);
    c.tick(clock + i * 7.3, day ? 1 : 0, dt); room.u.L.value[i] = at === 'altar' ? .2 + .8 * c.lit : c.lit; }
  motes.material.uniforms.t.value = clock; motes.material.uniforms.k.value = (cur?.k || 100) * gl.getPixelRatio(); motes.material.uniforms.day.value = day ? 1 : 0;
  for (let i = candles.filter(c => c.group.visible).length; i < 6; i++) room.u.L.value[i] = 0;
  spin += spinV * dt; spinV *= Math.exp(-dt * 3); if (Math.abs(spinV) > .01) busy = true; candles[0].spin.rotation.y = at === 'altar' ? spin : 0;
  const t0 = candles[0].s; room.u.warm.value.set(1 + (t0.tint[0] - 1) * t0.ta, 1 + (t0.tint[1] * 1.7 - 1) * t0.ta, 1 + (t0.tint[2] * 4.5 - 1) * t0.ta);
  if (frame(dt)) busy = true; const u = room.u.fade; if (u.value < 1) { u.value = still ? 1 : Math.min(1, u.value + dt * 2.4); busy = true; }
  gl.render(scene, room.cam);
  // keep it smooth: lower the resolution before anything else
  if (raw > .034 && raw < .3) slow++; else slow = Math.max(0, slow - .5); if (slow > 40 && res > .55) { res -= .15; slow = 0; gl.setPixelRatio(Math.min(2, devicePixelRatio) * res); gl.setSize(innerWidth, innerHeight, false); }
  if (busy) wake();
}
let going = 0;
async function enter(name) { if (!gl) return; const me = ++going, set = await room.use(name, day, scales).catch(() => null); if (me !== going || !set) return;
  if (at !== name || !ready) { at = name; cur = null; room.u.fade.value = .0; } set(); const r = ROOMS[name]; count(name === 'shelf' ? 6 : 1); candles.forEach((c, i) => { if (r.spots[i]) { c.group.position.set(r.spots[i][0], r.spots[i][1], 0); c.group.scale.setScalar(r.scale); } }); return true; }

// ---------- drag to turn it, wave to blow on it
let drag = null; const grab = $('grab');
addEventListener('pointermove', e => { if (still || !gl || !ready) return; const vx = Math.max(-40, Math.min(40, e.movementX || 0)); candles.forEach(c => { if (!c.group.visible || !cur) return; const x = cur.x + c.group.position.x * cur.k, y = cur.y - (c.group.position.y + (c.tip.y + .2) * c.group.scale.x) * cur.k, d = Math.hypot(e.clientX - x, e.clientY - y) / cur.k; if (d < 1.1) c.gust = Math.max(-1.1, Math.min(1.1, c.gust + vx * .010 * (1.1 - d))); });
  if (drag != null) { spin += (e.clientX - drag) * .011; spinV = (e.clientX - drag) * .25; drag = e.clientX; } wake(); }, { passive: true });
grab.addEventListener('pointerdown', e => { if (at === 'altar') drag = e.clientX; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { drag = null; });
const turn = () => { if (still) { spin += .8; } else spinV = 2.6; wake(); };

// ---------- the card
let routeNow = '';
const btn = (text, on, main) => el('button', { type: 'button', className: 'btn' + (main ? ' main' : ''), textContent: text, onclick: on });
const read = s => [s.dull, s.folk].map(textContent => el('p', { textContent }));  // the everyday cause, then the folk reading
function show(parts, foot, dots, quiet) { card.replaceChildren(...(dots ? [dots] : []), el('div', { className: 'body' }, ...parts), el('div', { className: 'go' }, ...foot)); body.classList.toggle('quiz', routeNow === 'quiz'); body.dataset.at = routeNow || 'home'; if (!quiet) card.focus({ preventScroll: true }); requestAnimationFrame(() => { const b = card.querySelector('.body'); if (b.scrollHeight > b.clientHeight + 2) b.tabIndex = 0; refit(); }); }
const dotsFor = (n, f) => { const d = el('div', { className: 'dots' }); d.setAttribute('aria-hidden', 'true'); for (let i = 0; i < n; i++) d.append(el('i', { className: f(i) })); return d; };
const go = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
const doneCount = () => (store.done || []).length;

function home(quiet) {
  focus = 'wide'; if (candles[0]) { if (quiet && !still) { candles[0].set(shape({ on: 0 })); setTimeout(() => routeNow === '' && melt(candles[0], {}), 700); } else melt(candles[0], {}); } const n = store.at, more = n && doneCount() < LESSONS.length;
  show([el('h1', { textContent: W_.title }), el('p', { textContent: W_.sub })], [btn(more ? W_.resume : W_.start, () => go(more ? n : 'lesson-1'), 1), btn(W_.lessons, () => go('lessons')), btn(W_.quiz, () => go('quiz'))], null, quiet);
}
function menu() { focus = 'full'; candles[0] && melt(candles[0], {});
  show([el('h2', { textContent: W_.lessons }), el('div', { className: 'less' }, ...LESSONS.map((l, i) => el('button', { type: 'button', onclick: () => go('lesson-' + (i + 1)) }, l.n, el('span', { textContent: (store.done || []).includes(i) ? 'Done' : l.steps.length === 1 ? 'Try it' : l.steps.length + ' steps' }))))], [btn(W_.quiz, () => go('quiz'), 1)]); }
function lesson(i, j) {
  const L = LESSONS[i], st = L.steps[j], sg = SIGNS[st.sign]; focus = st.zoom || (sg ? { Flame: 'flame', Wick: 'wick', Wax: 'wax' }[sg.g] : L.zoom) || 'full';
  save({ at: `lesson-${i + 1}-${j + 1}` }); if (candles[0]) { melt(candles[0], sg ? sg.p : st.p || {}); ping('melt'); }
  const next = () => { if (j + 1 < L.steps.length) return go(`lesson-${i + 1}-${j + 2}`); save({ done: [...new Set([...(store.done || []), i])] }); go(i + 1 < LESSONS.length ? `lesson-${i + 2}` : 'quiz'); };
  const back = () => j ? go(`lesson-${i + 1}-${j}`) : go(i ? `lesson-${i}-${LESSONS[i - 1].steps.length}` : 'lessons');
  const parts = [el('p', { className: 'where', textContent: L.steps.length > 1 ? `${L.n}, ${j + 1} of ${L.steps.length}` : L.n }), el('h2', { textContent: sg ? sg.n : st.t })];
  if (sg) parts.push(...read(sg)); else if (st.list) parts.push(el('ul', {}, ...st.list.map(textContent => el('li', { textContent })))); else if (st.colours) parts.push(...colours()); else parts.push(...st.b.map(textContent => el('p', { textContent })));
  const end = j + 1 === L.steps.length; keys = { ArrowRight: next, ArrowLeft: back };
  show(parts, [btn('Back', back), ...(L.n === 'The wax' && gl ? [btn('Turn it', turn)] : []), btn(!end ? 'Next' : i + 1 < LESSONS.length ? `Next: ${LESSONS[i + 1].n}` : W_.quiz, next, 1)], dotsFor(L.steps.length, k => k <= j ? 'on' : ''));
  $('marks').hidden = !(st.marks && gl);
}
function colours() { const say = el('p', {}), wrap = el('div', { className: 'sw' }); say.setAttribute('role', 'status');
  const pick = k => { const [n, tint, ta, text] = COLOURS[k]; [...wrap.children].forEach((b, i) => b.setAttribute('aria-pressed', i === k)); say.textContent = text; candles[0] && melt(candles[0], { tint, ta, fh: 1.15 }); };
  COLOURS.forEach(([n, c], k) => { const i = el('i'); i.style.background = `rgb(${c.map(v => Math.round(255 * v ** .5))})`; wrap.append(el('button', { type: 'button', onclick: () => { pick(k); requestAnimationFrame(refit); } }, i, n)); }); pick(0);
  return [el('p', { textContent: 'Tap a colour to try it on. Odd ones are usually dye, minerals or a neighbour’s wax.' }), wrap, say]; }
const _m = $('marks').children;
function marks() { if ($('marks').hidden || !cur) return; const c = candles[0], s = ROOMS.altar.scale, x = cur.x, y = z => cur.y - (.03 + (c.tip.y + z) * s) * cur.k, w = cur.k * s; const put = (e, cls, dx, z) => { e.className = cls; const line = Math.max(14, w * .10); e.style.setProperty('--w', line + 'px'); const bw = e.offsetWidth; e.style.top = y(z) - 13 + 'px'; e.style.left = Math.max(6, Math.min(innerWidth - bw - 6, cls === 'r' ? x + dx * w + line : x - dx * w - line - bw)) + 'px'; }; put(_m[0], 'r', .10, .34); put(_m[1], 'r', .13, .06); put(_m[2], 'l', .03, .10); }

// ---------- the quiz
const POOL = Object.keys(SIGNS).filter(k => SIGNS[k].says), ROUNDS = 10; let Q = null, keys = {};
const mixUp = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clash = (a, b) => SIGNS[a].near.includes(b) || SIGNS[b].near.includes(a);
export function deal(ans) { const set = [ans]; for (const k of mixUp(POOL)) { if (set.length === 6) break; if (k !== ans && !clash(k, ans)) set.push(k); } return mixUp(set); }
function quiz(list) { Q = { list: list || mixUp(POOL).slice(0, ROUNDS), i: 0, first: [] }; round(); }
function round() {
  const ans = Q.list[Q.i]; Q.ans = ans; Q.set = deal(ans); Q.tries = 0; Q.open = true; $('shelf').hidden = false;
  Q.set.forEach((k, i) => { const c = candles[i]; if (!c) return; c.dimTo = 1; c.pulse = 0; melt(c, bigWick(SIGNS[k].p), !c.s || Q.i === 0); });
  $('shelf').replaceChildren(...Q.set.map((k, i) => { const b = el('button', { type: 'button', onclick: () => pick(i) }); b.setAttribute('aria-label', `Candle ${i + 1}: ${SIGNS[k].look}`); return b; })); if (Q.i) ping('melt'); ask();
}
const bigWick = p => p.wc || p.wu ? { ...p, wl: p.wl * 1.25 } : p;
const score = () => dotsFor(Q.list.length, i => i < Q.first.length ? Q.first[i] ? 'on' : 'miss' : '');
function ask(note) { const s = SIGNS[Q.ans]; show([el('h2', { textContent: `${W_.says}:` }), el('p', { className: 'says', textContent: `“${s.says}”` }), el('p', { textContent: note || W_.ask })], [], score(), !!note); if (note) $('live').textContent = note; }
const tag = (i, cls) => { const b = $('shelf').children[i]; if (b && !b.firstChild) b.append(el('b', { textContent: SIGNS[Q.set[i]].n })); if (cls) b?.classList.add(cls); };
function pick(i) {
  if (!Q.open) return; const k = Q.set[i], right = k === Q.ans; tag(i);
  if (!right) { Q.tries++; ping('no'); if (candles[i]) candles[i].dimTo = .25; wake(); if (Q.tries < 2) return ask(`Not that one. Its sign is “${SIGNS[k].n.toLowerCase()}”, so have another look.`); }
  Q.open = false; Q.first.push(right && !Q.tries); const a = Q.set.indexOf(Q.ans), s = SIGNS[Q.ans]; tag(a, 'yes'); candles.forEach((c, n) => { c.dimTo = n === a ? 1 : .3; }); if (candles[a]) candles[a].pulse = 1; if (right) ping('yes'); wake();
  $('shelf').querySelectorAll('button').forEach(b => b.setAttribute('aria-disabled', 'true')); const last = Q.i + 1 === Q.list.length;
  show([el('h2', { className: 'big', textContent: right ? `Yes! ${s.n}.` : `This one was talking: ${s.n.toLowerCase()}.` }), ...read(s)], [btn(last ? 'See how you did' : 'Next candle', () => { if (last) return result(); Q.i++; round(); }, 1)], score());
}
function result() {
  const n = Q.first.filter(Boolean).length, miss = Q.list.filter((_, i) => !Q.first[i]), all = !miss.length; $('shelf').hidden = true; candles.forEach(c => { c.dimTo = 1; c.pulse = all ? 1 : 0; }); if (all) ping('yes'); if (Q.list.length === ROUNDS) save({ best: Math.max(store.best || 0, n) }); wake();
  show([el('h2', { className: 'big', textContent: all ? 'You read every single one.' : `You read ${n} of ${Q.list.length} on the first try.` }), el('p', { textContent: all ? 'Now go and light a real one, and don’t forget to trim the wick.' : `These ones fooled you: ${miss.map(k => SIGNS[k].n.toLowerCase()).join(', ')}. Want another look at them?` })], [...(all ? [] : [btn('Practise those', () => quiz(miss), 1)]), btn('New quiz', () => quiz(), all), btn(W_.lessons, () => go('lessons'))], score());
}
function hits() { if (at !== 'shelf' || $('shelf').hidden || !cur) return; [...$('shelf').children].forEach((b, i) => { const [x, z] = ROOMS.shelf.spots[i], k = cur.k; b.style.cssText = `left:${cur.x + (x - .59) * k}px;top:${cur.y - (z + 2.02) * k}px;width:${1.18 * k}px;height:${2.12 * k}px`; }); }

// ---------- all signs
function list() { const groups = {}; for (const [k, s] of Object.entries(SIGNS)) (groups[s.g] ||= []).push([k, s]);
  $('list').replaceChildren(...Object.entries(groups).flatMap(([g, a]) => [el('h3', { textContent: `The ${g.toLowerCase()}` }), el('div', { className: 'g' }, ...a.map(([k, s]) => el('button', { type: 'button', onclick: () => { $('signs').close(); LESSONS.forEach((l, i) => l.steps.forEach((t, j) => { if (t.sign === k) go(`lesson-${i + 1}-${j + 1}`); })); } }, el('strong', { textContent: s.n }), el('span', { textContent: s.dull }), el('span', { textContent: s.folk }))))]), el('p', { className: 'about', textContent: W_.about })); }
$('signsB').onclick = () => { list(); $('signs').showModal(); $('signs').scrollTop = 0; }; $('shut').onclick = () => $('signs').close(); $('signs').onclick = e => { if (e.target === $('signs')) $('signs').close(); };

// ---------- settings
const menuOpen = o => { $('set').hidden = !o; $('setB').setAttribute('aria-expanded', o); };
$('setB').onclick = () => menuOpen($('set').hidden); addEventListener('pointerdown', e => { if (!e.target.closest('#set,#setB')) menuOpen(false); });
const paint = () => { root.classList.toggle('day', day); $('dayB').setAttribute('aria-pressed', day); $('moveB').setAttribute('aria-pressed', !still); $('soundB').setAttribute('aria-pressed', !!store.sound); };
$('dayB').onclick = async () => { day = !day; save({ day }); paint(); if (!gl) return; await enter(at); light(); wake(); };
$('moveB').onclick = () => { still = !still; save({ still }); paint(); wake(); };
$('soundB').onclick = () => { save({ sound: !store.sound }); paint(); ping('yes'); };

// ---------- the secret: the Konami code, or seven taps on the name
function hex() { green = !green; $('live').textContent = green ? 'Every flame turns witch green.' : 'The flames turn gold again.'; candles.forEach(c => { if (!c.group.visible) return; const { tint, ta, ...p } = c.to || c.s; melt(c, p); c.pulse = 1.4; }); ping('yes'); }
const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let ci = 0, taps = [];
addEventListener('keydown', e => { ci = e.key === CODE[ci] ? ci + 1 : e.key === CODE[0] ? 1 : 0; if (ci === CODE.length) { ci = 0; hex(); } if (e.key === 'Escape') menuOpen(false); if ($('signs').open || e.altKey || e.metaKey || e.ctrlKey) return; keys[e.key]?.(); });
const tapped = () => { const n = Date.now(); taps = [...taps.filter(t => n - t < 3500), n]; if (taps.length >= 7) { taps = []; hex(); } };
$('home').onclick = () => { tapped(); go(''); }; card.addEventListener('click', e => { if (e.target.closest('h1')) tapped(); });

// ---------- where we are
async function route(first) {
  const h = location.hash.slice(1); keys = {}; menuOpen(false); $('marks').hidden = true; const m = h.match(/^lesson-(\d+)(?:-(\d+))?$/); routeNow = h === 'quiz' ? 'quiz' : m ? 'lesson' : h === 'lessons' ? 'lessons' : '';
  if (h !== 'quiz') { $('shelf').hidden = true; candles.forEach(c => { c.dimTo = 1; }); }
  const words = () => { if (h === 'quiz') return quiz(); if (m && LESSONS[m[1] - 1]) return lesson(m[1] - 1, Math.min(LESSONS[m[1] - 1].steps.length, m[2] || 1) - 1); if (h === 'lessons') return menu(); home(first === true); };
  if (gl) { const name = h === 'quiz' ? 'shelf' : 'altar'; if (!ready || at !== name) { if (!ready) { routeNow === '' && show([el('h1', { textContent: W_.title }), el('p', { textContent: W_.sub })], [], null, true); } if (!await enter(name)) { if (ready) return; } } }
  words();
}
addEventListener('hashchange', () => route()); addEventListener('resize', resize); document.addEventListener('visibilitychange', wake);
paint();
if (gl) { scene.add(key, fill); light(); scales = await fetch('room/scales.json').then(r => r.json()); gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.setSize(innerWidth, innerHeight, false); }
await route(true); if (gl) { ready = true; body.classList.remove('wait'); wake(); }
document.fonts?.ready.then(refit);
// the other room loads quietly once this one is up
if (gl) setTimeout(() => ['shelf', 'altar'].forEach(n => room.use(n, day, scales).catch(() => {})), 1200);
