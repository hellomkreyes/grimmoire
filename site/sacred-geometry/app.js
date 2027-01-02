/* Page: choosing a figure, pausing, and letting a finger turn the figure and stir the smoke. */
{
  const $ = id => document.getElementById(id);
  const canvas = $('light'), stage = $('stage'), intro = $('intro'), pauseBtns = document.querySelectorAll('.pause'), list = $('figures'), grid = $('grid'), sheet = $('sheet');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const DONE = 99;                       // paint time by which every stroke is dry

  let light = Light(canvas), fig = FIGURES.opening, next = null, opening = true, size = '', moving = !calm.matches;
  let t = 20, T = 0, last = 0, raf = 0, quality = 1, slow = 0;
  const tilt = [0, 0], stir = [0, 0], stirAt = [0, 0];
  let mid = [0, 0], scale = 1, px = 1;

  // blend 1 puts the figure in place at once; less lets it glide there
  function measure(blend = 1) {
    const r = (opening ? $('sky') : stage).getBoundingClientRect(), W = innerWidth, H = innerHeight;
    px = Math.min(devicePixelRatio || 1, 2) * quality;
    light.resize(Math.round(W * px), Math.round(H * px));
    if (size !== W + 'x' + H + '@' + px) { size = W + 'x' + H + '@' + px; blend = 1; }
    const to = [(r.left + r.width / 2) * px, (H - r.top - r.height / 2) * px], s = Math.min(r.width * .455, r.height * .45) * px;
    mid = mid.map((v, i) => v + (to[i] - v) * blend); scale += (s - scale) * blend;
  }
  const frame = (dt, show = true) => light.draw({ t, T, dt, mid, scale, px, tilt, stir, stirAt, tick: Math.floor(t * 12) % 97, show });

  // paused: paint the finished figure once, with its smoke already hanging in the air
  function settle() {
    if (!light) return;
    measure(); T = DONE;
    for (let i = 0; i < 40; i++) { t += .04; frame(.04, i === 39); }
  }
  function loop(now) {
    const gap = (now - last) / 1000, dt = Math.min(gap, .05); last = now; t += dt; T += dt;
    measure(1 - Math.exp(-dt * 3)); frame(dt);
    const ease = Math.exp(-dt * 1.3);
    for (const v of [tilt, stir]) { v[0] *= ease; v[1] *= ease; }
    // A struggling phone gets a softer picture, not a stuttering one.
    // Low Power Mode holds iPhones at 30 frames a second (.033), which is not struggling.
    slow = gap > .042 && gap < .5 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 30 && quality > .5) { quality *= .8; slow = 0; }
    raf = requestAnimationFrame(loop);
  }
  function setMoving(on) {
    moving = on; cancelAnimationFrame(raf);
    for (const b of pauseBtns) { b.lastElementChild.textContent = on ? 'Pause motion' : 'Play motion'; b.classList.toggle('paused', !on); }
    $('again').hidden = !on;
    if (!light) return;
    if (on) { last = performance.now(); raf = requestAnimationFrame(loop); } else settle();
  }
  function choose(f, scroll) {
    fig = f;
    kin(f);
    $('name').textContent = f.name; $('text').textContent = f.text;
    stage.setAttribute('aria-label', `${f.name}. ${f.look}`);
    for (const b of list.querySelectorAll('button')) {
      const on = b.dataset.id === f.id; b.setAttribute('aria-pressed', on);
      if (on && scroll) { const box = list, r = b.parentNode; box.scrollTo({ left: r.offsetLeft - box.clientWidth / 2 + r.offsetWidth / 2, behavior: moving ? 'smooth' : 'auto' }); }
    }
    for (const b of grid.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.id === f.id);
    $('mini').replaceChildren(glyph(f));
    try { history.replaceState(null, '', '#' + f.id); } catch {}
    show();
  }
  // where this shape sits in the family tree, and the button that grows it into the next
  const tree = FIGURES.tree, byId = id => FIGURES.find(f => f.id === id);
  function kin(f) {
    // the Rose of Venus, where the page opens, is the doorway to the tree
    const i = tree.findIndex(([id]) => id === f.id), door = f.id === 'rose'; $('kin').hidden = i < 0 && !door;
    if (i < 0 && !door) return;
    const last = i === tree.length - 1, to = byId(tree[(i + 1) % tree.length][0]);
    $('step').textContent = door ? 'A family of shapes grows from one circle.' : `Family tree, ${i + 1} of ${tree.length}. ${tree[i][1]}`;
    $('grow').firstElementChild.textContent = `${door || last ? 'Start' + (last ? ' again' : '') : 'Grow'}: ${to.name}`;
    $('grow').onclick = () => choose(to, true);
  }
  function show() { Sound.play(fig.id); if (light) { light.figure(fig); T = 0; if (!moving) settle(); } else plain(); }

  function setOpening(on) {
    opening = on; intro.hidden = !on;
    for (const el of document.querySelectorAll('header, main, nav')) { el.inert = on; el.classList.toggle('away', on); }
    scrollTo(0, 0);
    if (on) { next = fig; fig = FIGURES.opening; show(); $('begin').focus({ preventScroll: true }); }
    else { choose(next, true); $('name').focus({ preventScroll: true }); }
  }

  // a small line drawing of a figure, made from its own threads
  function glyph(f) {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), o = [0, 0, 0, 0]; let d = '';
    for (const k of f.glyph || [0]) {
      const g = f.groups[k], skip = Math.max(1, Math.round(g.n / 24)), segs = Math.min(g.segs, 260);
      for (let i = 0; i < g.n; i += g.n === 78 || g.whole ? 1 : skip) for (let j = 0; j <= segs; j++) {
        g.f(i, j / segs, 0, o); d += (j ? 'L' : 'M') + (o[0] * 46).toFixed(1) + ' ' + (-o[1] * 46).toFixed(1);
      }
    }
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
    svg.setAttribute('viewBox', '-50 -50 100 100'); svg.setAttribute('aria-hidden', 'true'); svg.style.color = f.pal[1];
    svg.append(p); return svg;
  }

  for (const f of FIGURES) for (const box of [list, grid]) {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.dataset.id = f.id;
    if (box === grid) b.append(glyph(f));
    b.append(f.name);
    b.onclick = () => { if (sheet.open) sheet.close(); choose(f, true); };
    li.append(b); box.append(li);
  }
  // music notes: a few words, and tones to tap
  const notes = $('notes');
  function tones(box, set) {
    box.replaceChildren(...(Sound.available ? set : []).map(([label, score]) => {
      const b = document.createElement('button'); b.type = 'button';
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>'; b.append(label);
      b.onclick = () => {
        const secs = Sound.taste(score);
        for (const x of notes.querySelectorAll('.playing')) { x.classList.remove('playing'); clearTimeout(x.timer); }
        b.classList.add('playing'); b.timer = setTimeout(() => b.classList.remove('playing'), secs * 1000);
      };
      return b;
    }));
  }
  const heal = NOTES.healing; $('healing').firstElementChild.textContent = heal.title; $('healing-text').textContent = heal.text; tones($('healing-tones'), heal.tones);
  const h = NOTES.hum; $('hum').firstElementChild.textContent = h.title; tones($('hum-tones'), h.tones);
  $('hum-text').textContent = h.text;
  $('about').onclick = () => {
    const n = NOTES[fig.id]; $('notes-shape').textContent = fig.name; $('heard').textContent = n.heard; $('drawn').textContent = n.drawn;
    tones($('tones'), n.tones); for (const d of notes.querySelectorAll('details')) d.open = false; notes.showModal(); notes.scrollTop = 0;
  };
  $('notes-close').onclick = () => notes.close();
  notes.onclick = e => { if (e.target === notes) notes.close(); };
  notes.addEventListener('close', () => Sound.hush());

  const step = n => choose(FIGURES[(FIGURES.indexOf(fig) + n + FIGURES.length) % FIGURES.length], true);
  $('prev').onclick = () => step(-1);
  $('next').onclick = () => step(1);
  $('all').onclick = () => { sheet.showModal(); grid.querySelector('[aria-pressed="true"]').focus(); };
  $('close').onclick = () => sheet.close();
  sheet.onclick = e => { if (e.target === sheet) sheet.close(); };      // a tap outside the sheet
  for (const b of pauseBtns) b.onclick = () => setMoving(!moving);
  function setSound(yes) { Sound.set(yes); $('sound').setAttribute('aria-pressed', Sound.on); }
  $('sound').onclick = () => setSound(!Sound.on);
  $('begin').onclick = () => { setOpening(false); setSound(true); };
  $('quiet').onclick = () => { setOpening(false); setSound(false); };
  if (!Sound.available) { $('sound').hidden = $('quiet').hidden = true; $('begin').textContent = 'Begin'; }
  $('home').onclick = () => setOpening(true);
  $('again').onclick = () => { T = 0; Sound.play(fig.id); };
  // the shared hum under every shape: play the last tone in the hum notes, lit while it sounds
  const humBtn = $('hum-btn');
  if (!Sound.available) humBtn.hidden = true;
  humBtn.onclick = () => {
    const secs = Sound.taste(NOTES.hum.tones.at(-1)[1]);
    humBtn.setAttribute('aria-pressed', 'true'); clearTimeout(humBtn.timer);
    humBtn.timer = setTimeout(() => humBtn.setAttribute('aria-pressed', 'false'), secs * 1000);
  };
  calm.addEventListener('change', e => setMoving(!e.matches));
  const fromHash = () => FIGURES.find(f => '#' + f.id === location.hash);
  addEventListener('hashchange', () => { const f = fromHash(); if (!f) return; if (opening) next = f; else if (f !== fig) choose(f, true); });
  new ResizeObserver(() => { if (!light) plain(); else if (!moving && fig) settle(); }).observe(document.body);
  addEventListener('scroll', () => { if (light && !moving) settle(); }, { passive: true });

  let held = null;
  stage.addEventListener('pointerdown', e => { held = [e.clientX, e.clientY]; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => {
    if (!held || !moving) return;
    const dx = e.clientX - held[0], dy = e.clientY - held[1], lim = v => Math.max(-1, Math.min(1, v));
    held = [e.clientX, e.clientY];
    tilt[0] = lim(tilt[0] + dx * .006); tilt[1] = lim(tilt[1] + dy * .006);
    stir[0] = lim(stir[0] + dx * .03); stir[1] = lim(stir[1] - dy * .03);
    stirAt[0] = (e.clientX * px - mid[0]) / scale; stirAt[1] = ((innerHeight - e.clientY) * px - mid[1]) / scale;
  });
  for (const k of ['pointerup', 'pointercancel']) stage.addEventListener(k, () => { held = null; });

  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); });
  canvas.addEventListener('webglcontextrestored', () => { light = Light(canvas); light.figure(fig); setMoving(moving); });

  // no WebGL2: the same threads as a still line drawing
  function plain() {
    if (!fig) return;
    const c = canvas.getContext('2d'), r = (opening ? $('sky') : stage).getBoundingClientRect(), o = [0, 0, 0, 0];
    canvas.width = innerWidth; canvas.height = innerHeight;
    const k = Math.min(r.width, r.height) * .45, x = r.left + r.width / 2, y = r.top + r.height / 2;
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const g of fig.groups) for (let i = 0; i < g.n; i++) {
      c.beginPath();
      for (let j = 0; j <= g.segs; j++) { g.f(i, j / g.segs, 20, o); c.lineTo(x + o[0] * k, y - o[1] * k); }
      c.strokeStyle = fig.pal[Math.max(0, Math.min(3, Math.round(o[3] * 3)))]; c.globalAlpha = Math.min(1, g.a);
      c.lineWidth = g.size ? g.size(i) : g.w; c.stroke();
    }
    for (const b of [...pauseBtns, $('again'), $('hum-btn')]) b.hidden = true;
  }

  // a link to one shape still opens with the intro, then goes to that shape
  next = fromHash() || byId('rose');
  for (const el of document.querySelectorAll('header, main, nav')) { el.inert = true; el.classList.add('away'); }
  show(); setMoving(moving);
}
