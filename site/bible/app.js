import { BOOKS, SETS } from './books.js';
import { seal } from './seals.js';
const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-aspect-ratio: 21/20)');

// ---------- pages ----------
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', ''];
const ORN = `<svg class="orn" viewBox="0 0 200 14" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 7C20 1 34 13 52 7S78 3 86 7M198 7C180 1 166 13 148 7S122 3 114 7M4 7C24 11 34 1 50 6M196 7C176 11 166 1 150 6" filter="url(#ink)"/><path d="M100 0l4 7-4 7-4-7z" fill="currentColor" stroke="none"/></svg>`;
// a painted initial: gilt letter on a lapis panel with white vines
const cap = (c) => `<svg class="cap" viewBox="0 0 60 60" aria-hidden="true"><g filter="url(#ink)"><path d="M1 1H59V59H1z" fill="#2a160b"/><path d="M4 4H56V56H4z" fill="#0f3f72"/><g fill="none" stroke="#e2c79a" stroke-width="1.3"><path d="M8 52C2 34 18 34 14 22S6 14 12 8M52 8C58 26 42 26 46 38S54 46 48 52M12 52C24 58 22 46 32 52S46 56 52 50M8 10C20 2 22 14 32 8S46 4 52 12"/><path d="M14 22q6-2 8 3M46 38q-6 2-8-3M12 38q-5 1-5-5M48 22q5-1 5 5"/></g></g><text x="30" y="45" text-anchor="middle" font-family="Uncial" font-size="44" fill="#f0c765" stroke="#2a160b" stroke-width="1.6" paint-order="stroke">${c}</text></svg><span class="sr">${c}</span>`;
const bookName = (b) => b.name.replace(/^The /, 'the ');
function verses(b, s) {
  const set = SETS[s];
  return `<ol class="verses">${b.sets[s].map(([t, text, tag], i) => `<li><h3><span class="num">${s + 1}:${i + 1}</span>${t}</h3><p>${text}</p><span class="meta">${set.slots[i]} · ${set.fruit[i]} · ${tag}</span></li>`).join('')}</ol>`;
}
const PREFACE = `<p>${cap('I')}n the beginning were many beginnings. So M.K. and Claude took them apart to see how they were made. They sent research agents into the libraries and the fandom shelves, gathered the stories of saints and goddesses and the heroes of the comics, and strung each life upon the same twenty beads.</p>
<p>The beads are the mysteries of the rosary: <b>Joyful</b>, what was announced; <b>Luminous</b>, what was revealed; <b>Sorrowful</b>, what was borne; <b>Glorious</b>, what was raised up. A verse sits where its story plays that part, not where it falls in time.</p>
<p>This is a creative meditation, not approved prayer. It does not claim that any tradition borrowed from another. Each verse wears a tag saying where it comes from, and what is doubtful says so.</p>`;
const HOW = `<h2>How to read the beads</h2>${ORN}<p>Each figure is a Book. Its four chapters are the four sets, so <span class="num">3:5</span> is the fifth Sorrowful verse.</p><p>Under each verse stand three things: the rosary mystery it answers to, the fruit to ponder, and where the story comes from.</p><p>Turn the page with the arrows, or press the edge of a page. Scroll a page if its words run long. The <b>Easy view</b> holds the whole book on one plain page.</p>${ORN}<p><i>Here beginneth the reverse engineering.</i></p>`;
const COLOPHON = `<div class="mid"><h2>Here endeth the first draft</h2>${ORN}<p>The stories were retold in short from M.K.’s research notes, <i>Beads, Saints and Goddesses</i>. Full source links are not yet printed here.</p><p>Go in peace, and check your citations.</p></div>`;
const CANON = BOOKS.filter((b) => !b.extra), EXTRA = BOOKS.filter((b) => b.extra);
const row = (id, name, note) => `<li><button type="button" data-go="${id}"><b>${name}</b><i>${note}</i></button></li>`;
const contents = () => `<h2>The Table of Books</h2>${ORN}<ul class="books">${CANON.map((b, i) => row(b.id, b.name, ROMAN[i])).join('')}${row('apocrypha', 'The Apocrypha', 'fandom')}</ul>`;
const HIDDEN = `<h2>The Hidden Books</h2>${ORN}<div class="big"><p>${cap('A')}pocrypha means hidden things. These come from manga, anime and comics, and nobody claims they happened. Yet the old shapes are here too: the call, the cost, the return.</p></div><ul class="books">${EXTRA.map((b) => row(b.id, b.name, b.from)).join('')}</ul>`;

const pages = [
  { id: 'frontispiece', label: 'Frontispiece', html: `<div class="mid">${seal('rosary', 'The Reverse Engineered Bible')}<p><i>In the beginning was the Word.<br>Then came the footnotes.</i></p></div>` },
  { id: 'preface', label: 'Preface', html: `<h2>Preface</h2>${ORN}<div class="big">${PREFACE}</div>` },
  { id: 'contents', label: 'Contents', html: contents() },
  { id: 'how', label: 'How to read', html: `<div class="big">${HOW}</div>` }
];
for (const b of BOOKS) {
  if (b === EXTRA[0]) pages.push({ id: 'apocrypha', label: 'The Apocrypha', html: `<div class="mid">${seal('apocrypha', 'The Apocrypha')}<h2>The Apocrypha</h2><p><i>Not in the canon. Very much in the headcanon.</i></p></div>` }, { id: 'hidden-books', label: 'The hidden books', html: HIDDEN });
  pages.push({ id: b.id, label: b.book, html: `<div class="mid">${seal(b.id, b.name)}<h2>${b.book}</h2><p><i>${b.epithet}</i></p></div>` });
  pages.push({ id: b.id + '-about', label: `About ${bookName(b)}`, html: `<h2>${b.name}</h2>${ORN}<div class="big"><p>${cap(b.about[0])}${b.about.slice(1)}</p></div><ul class="books chapters">${SETS.map((set, s) => `<li><button type="button" data-go="${b.id}-${s + 1}"><span class="num">${s + 1}</span><b>${set.name}</b><i>${b.sets[s][0][0]}</i></button></li>`).join('')}</ul>` });
  SETS.forEach((set, s) => pages.push({ id: `${b.id}-${s + 1}`, label: `${b.name}, ${set.name}`, html: `<p class="run">${b.name}</p><h2>${set.name} Mysteries</h2>${verses(b, s)}` }));
}
pages.push({ id: 'colophon', label: 'Colophon', html: COLOPHON }, { id: 'end', label: 'The end', html: `<div class="mid">${seal('rosary', 'Amen')}</div>` });

// ---------- the book ----------
const world = $('#world'), book = $('#book'), scene = $('#open'), cover = $('#cover'), easy = $('#easy'), pager = $('#pager');
let at = 0, open = false, busy = false;
const span = () => (narrow.matches ? 1 : 2);
function page(i, side, live = true) {
  const d = document.createElement('div'), p = pages[i]; d.className = `pg ${side}`;
  if (p) d.innerHTML = `<div class="scroll" ${live ? `tabindex="0" role="region" aria-label="${p.label}"` : ''}>${p.html}</div>`;
  return d;
}
const lay = (l, r) => book.replaceChildren(...(span() === 1 ? [page(r, 'r')] : [page(l, 'l'), page(r, 'r')]));
const more = (e) => e.parentNode.classList.toggle('more', e.scrollHeight - e.clientHeight - e.scrollTop > 6);
const draw = () => { if (span() === 1) lay(null, at); else lay(at, at + 1); book.querySelectorAll('.scroll').forEach(more); };
book.addEventListener('scroll', (e) => more(e.target), true);
function status() {
  const n = span();
  $('#prev').setAttribute('aria-label', at === 0 ? 'Close the book' : 'Previous page');
  $('#next').disabled = at + n >= pages.length;
  $('#count').textContent = `${at + n} / ${pages.length}`;
  $('#live').textContent = pages.slice(at, at + n).map((p) => p.label).join(' and ');
  history.replaceState(null, '', '#' + pages[at].id);
}
// One leaf made of ten hinged strips. t = 0 lies on the right, t = 1 lies on the left.
function makeLeaf(front, back) {
  const N = 10, box = scene.getBoundingClientRect(), leaf = document.createElement('div'); leaf.className = 'leaf'; book.append(leaf);
  const r = { x: leaf.offsetLeft, y: leaf.offsetTop, w: leaf.offsetWidth, h: leaf.offsetHeight }, w = r.w / N, strips = []; let host = leaf;
  const url = `url("${$('#table').currentSrc}")`, one = span() === 1;
  for (let i = 0; i < N; i++) {
    const s = document.createElement('div'); s.className = 'strip'; s.style.cssText = `left:${i ? w : 0}px;width:${w}px`;
    const face = (cls, src, side, x) => {
      const f = document.createElement('div'); f.className = 'face ' + cls;
      const v = document.createElement('div'); v.className = 'vel'; const bx = side === 'r' ? r.x : r.x - r.w;
      v.style.cssText = `--bw:${box.width}px;--bh:${box.height}px;background-image:${url};background-position:${-(bx + x)}px ${-r.y}px`;
      f.append(v); if (src) { const p = src.cloneNode(true); p.style.cssText = `left:${-x}px;width:${r.w}px`; f.append(p); }
      const sh = document.createElement('div'); sh.className = 'shade'; f.append(sh); s.append(f); return sh;
    };
    const a = face('ft', front, 'r', i * w), b = face('bk', back, one ? 'r' : 'l', (N - 1 - i) * w);
    strips.push({ s, a, b }); host.append(s); host = s;
  }
  return { leaf, pose(t) {
    const e = t * t * (3 - 2 * t), arc = Math.sin(Math.PI * t) ** 2, sum0 = -180 * e - 34 * arc; let sum = sum0;
    strips.forEach(({ s, a, b }, i) => {
      const d = i ? (68 * arc) / (N - 1) : sum0; if (i) sum += d;
      s.style.transform = `rotateY(${d}deg)`; const up = Math.sin((-sum * Math.PI) / 180);
      a.style.opacity = Math.max(0, up * .42); b.style.opacity = Math.max(0, up * .26);
    });
  } };
}
function go(to) {
  const n = span(); to = Math.max(0, Math.min(pages.length - 1, to)); to -= to % n;
  if (to === at || busy) return;
  const from = at, fwd = to > from, lo = Math.min(from, to), hi = Math.max(from, to); at = to;
  if (still.matches) { draw(); status(); return; }
  busy = true;
  if (n === 1) lay(null, hi); else lay(lo, hi + 1);
  const { leaf, pose } = n === 1 ? makeLeaf(page(lo, 'r', false), null) : makeLeaf(page(lo + 1, 'r', false), page(hi, 'l', false));
  leaf.setAttribute('aria-hidden', 'true'); pose(fwd ? 0 : 1);
  const t0 = performance.now(), ms = 950;
  const done = () => { if (!busy) return; busy = false; draw(); status(); };
  const tick = (now) => { const k = Math.min(1, Math.max(0, (now - t0) / ms)); pose(fwd ? k : 1 - k); if (k < 1) requestAnimationFrame(tick); else done(); };
  requestAnimationFrame(tick); setTimeout(done, ms + 700);
}
function openBook(to = 0) {
  open = true; cover.hidden = true; scene.hidden = false; pager.hidden = false; at = to - (to % span()); draw(); status();
}
function closeBook() {
  open = false; scene.hidden = true; pager.hidden = true; cover.hidden = false; cover.classList.remove('into'); history.replaceState(null, '', location.pathname); cover.focus(); wake();
}
const find = (id) => pages.findIndex((p) => p.id === id);
function jump(id) { const i = find(id); if (i < 0) return; if (!open) openBook(i); else go(i); }
const focusPage = () => setTimeout(() => book.querySelector('.scroll')?.focus({ preventScroll: true }), still.matches ? 0 : 1050);

// The crystal wakes and its light runs round the ring; press the cover and the light takes you in.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const wake = async () => { cover.classList.remove('awake'); await wait(still.matches ? 0 : 700); cover.classList.add('awake'); };
wake();
cover.onclick = async () => {
  if (busy) return;
  if (!still.matches) {
    busy = true; cover.style.transformOrigin = getComputedStyle(cover).getPropertyValue('--c');
    cover.classList.add('awake', 'into'); await wait(1200); busy = false;
  }
  openBook(0); focusPage();
};
$('#prev').onclick = () => (at === 0 ? closeBook() : go(at - span()));
$('#next').onclick = () => go(at + span());
$('#toc').onclick = () => { jump('contents'); focusPage(); };
$('#calm').onclick = (e) => { const on = document.body.classList.toggle('still'); e.currentTarget.setAttribute('aria-pressed', on); };
book.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]'); if (b) { jump(b.dataset.go); focusPage(); return; }
  if (String(getSelection())) return;
  const r = scene.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, m = narrow.matches; // press a page edge to turn it
  if (x > (m ? .84 : .80)) go(at + span()); else if (x < (m ? .16 : .20) && at) go(at - span());
});

// ---------- easy view ----------
easy.innerHTML = `<button type="button" id="easyBack">Back to the book</button><h1>The Reverse Engineered Bible</h1><h2>Preface</h2>${PREFACE}<nav aria-label="Books"><ul>${BOOKS.map((b) => `<li><a href="#easy-${b.id}">${b.book}</a></li>`).join('')}</ul></nav>${BOOKS.map((b) => `<section id="easy-${b.id}"><h2>${b.book}</h2><p><i>${b.epithet}</i></p><p>${b.about}</p>${SETS.map((set, s) => `<h3>The ${set.name} Mysteries</h3>${verses(b, s).replaceAll('<h3>', '<h4>').replaceAll('</h3>', '</h4>')}`).join('')}</section>`).join('')}`;
function setEasy(on) {
  easy.hidden = !on; world.hidden = on; scrollTo(0, 0);
  if (on) { history.replaceState(null, '', '#easy'); easy.focus(); }
  else if (open) status(); else history.replaceState(null, '', location.pathname);
}
$('#easyBtn').onclick = () => setEasy(true);
$('#easyBack').onclick = () => { setEasy(false); $('#easyBtn').focus(); };
easy.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#easy-"]'); if (a) { e.preventDefault(); document.getElementById(a.hash.slice(1)).scrollIntoView(); } });

// ---------- keys (with one old secret) ----------
const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let typed = [];
addEventListener('keydown', (e) => {
  typed = [...typed, e.key].slice(-10);
  if (typed.join() === code.join()) { setEasy(false); setTimeout(() => jump('blacklady'), 1100); return; }
  if (!open || !easy.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowRight') go(at + span());
  if (e.key === 'ArrowLeft') go(at - span());
});
narrow.addEventListener('change', () => { if (open) { busy = false; at -= at % span(); draw(); status(); } });
function route() { const h = location.hash.slice(1); if (h === 'easy') setEasy(true); else if (find(h) >= 0) { setEasy(false); jump(h); } }
addEventListener('hashchange', route);
route();
