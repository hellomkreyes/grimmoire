/* The sound. Everything is made live by the browser; there are no audio files.

   The shared hum is 136.1 Hz: one Earth year, raised 32 octaves until we can hear it.
   Venus's year raised the same way is 221.2 Hz, and the two stand almost exactly 8 to 13.

   Each figure has a piece:
     once    notes that follow the painting, played one time
     from    when the repeating part begins, in seconds
     len     length of one round
     round   n => notes for round n
     hold    sounds that never stop while the figure is up
   A note is [when, pitch, loudness, length, left-right, kind]. */

const Sound = (() => {
  const EARTH = 136.1, VENUS = 221.23, PHI = (1 + Math.sqrt(5)) / 2;
  const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3];                       // five pure notes that never quarrel
  const step = n => EARTH * 2 * SCALE[((n % 5) + 5) % 5] * 2 ** Math.floor(n / 5);
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const sway = i => Math.sin(i * 2.4) * .7;                              // spread notes left and right
  const dice = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };

  // the 78 lines of Metatron's Cube as strings: the longer the line, the lower the note
  const metaLines = (() => {
    const c = [[0, 0]], out = [];
    for (const r of [1, 2]) for (let i = 0; i < 6; i++) c.push([r * Math.cos(i * Math.PI / 3), r * Math.sin(i * Math.PI / 3)]);
    c.forEach((a, i) => c.forEach((b, j) => { if (j > i) out.push(Math.hypot(a[0] - b[0], a[1] - b[1])); }));
    const sizes = [...new Set(out.map(v => v.toFixed(3)))].sort((a, b) => a - b);
    return out.sort((a, b) => a - b).map(v => step(9 - sizes.indexOf(v.toFixed(3))));
  })();
  const flowerNote = i => i === 0 ? step(0) : i < 7 ? step(1 + i) : step(5 + (i * 3) % 8);

  const PIECES = {
    // a point, a circle, six more, twelve more
    '': { once: [[.3, step(5), .13, 6, 0], [4, step(0), .13, 6, 0], ...range(6, i => [5.6 + i * .8, step(1 + i), .09, 4, sway(i)]), ...range(12, i => [10.5 + i * .45, step(6 + i % 7), .05, 3.5, sway(i)])],
      from: 19, len: 9, round: n => range(5, i => [i * 1.8, flowerNote(Math.floor(dice(n * 9 + i) * 19)), .06, 4, sway(n + i)]) },

    // one note, then its fifth
    circle: { from: .5, len: 20, round: () => [[0, EARTH * 2, .11, 13, 0, 'hum'], [10, EARTH * 3, .055, 10, 0, 'hum']] },

    // three notes handing round the knot
    triquetra: { from: 1, len: 12, round: n => [0, 2, 3].map((s, i) => [i * 4, step(s + (n % 2 ? 5 : 0)), .09, 6, [-.6, 0, .6][(i + n) % 3]]) },

    // seven you can see, and a soft eighth
    egg: { from: 1.2, len: 14, round: () => range(8, i => [i * 1.5, step(i), i < 7 ? .08 : .035, 4, sway(i)]) },

    // thirteen plucks, the middle first
    fruit: { from: 1, len: 14, round: () => range(13, i => [i * .8, step(i), .06, 2.4, sway(i), 'pluck']) },

    // five solids, fewest faces first
    solids: { from: 1, len: 20, round: () => range(5, i => [i * 4, step(i), .08, 7, sway(i)]) },

    // thirteen beats of Venus against eight of Earth. They part and meet again every round.
    rose: { from: .5, len: 20, round: () => [
      ...range(8, i => [i * 20 / 8, EARTH * 2, i ? .075 : .13, 3, -.45]),
      ...range(13, i => [i * 20 / 13, VENUS * 2, i ? .06 : .11, 2.4, .45]),
      ...range(5, i => [(i + .5) * 20 / 5, step(7 + i), .03, 5, 0]) ] },

    // one held note on each side, and a third where they overlap
    vesica: { from: .5, len: 20, round: () => [
      [0, EARTH * 2, .1, 12.6, -.8, 'hum'], [6.6, EARTH * 3, .085, 12.6, .8, 'hum'], [8.2, EARTH * 5, .04, 8, 0, 'hum'], [8.2, EARTH * 4, .07, 7, 0]] },

    // seven notes, one as each circle closes
    seed: { once: range(7, i => [2.2 + i * .667, step(i), .11, 5, sway(i)]),
      from: 11, len: 12, round: n => range(7, i => [i * 1.5, step(n % 2 ? 6 - i : i), .075, 4, sway(i)]) },

    // nineteen bells, opening from the heart outward: one, six, twelve
    flower: { from: 1.6, len: 15, round: n => range(19, i => [(i ? i < 7 ? 1.2 + i * .55 : 5 + (i - 7) * .6 : 0), flowerNote((i + n * (i ? 1 : 0)) % 19), i ? .06 : .12, 4.5, sway(i)]) },

    metatron: { from: 1.2, len: 23.4, round: n => metaLines.map((f, i) => [i * .3, metaLines[n % 2 ? 77 - i : i], .06 * (.6 + .4 * dice(i + n)), 1.6, sway(i), 'pluck']) },

    // four corners climbing on one side while four descend on the other, at slightly different speeds
    merkaba: { from: .8, len: 19.2, round: () => [
      ...range(16, i => [i * 1.2, step([0, 2, 4, 6][i % 4]), .075, 2.8, -.6]),
      ...range(12, i => [i * 1.6, step([9, 7, 5, 3][i % 4]), .05, 3.2, .6])] },

    // four rising, five falling, and the single point
    yantra: { from: .5, len: 18, round: () => [
      ...[0, 2, 3, 5].map((s, i) => [i * 1.5, step(s), .085, 6, -.5 + i * .16]),
      ...[9, 7, 5, 4, 2].map((s, i) => [6.4 + i * 1.5, step(s), .065, 6, .5 - i * .12]),
      [14.4, EARTH * 2, .13, 8, 0], [14.4, EARTH * 4, .05, 8, 0]] },

    // a tone that rises for ever: six octaves slide up together, the top fading out as the bottom fades in
    torus: { from: 3, len: 12, round: n => range(3, i => [i * 4, step(5 + Math.floor(dice(n * 3 + i) * 5)), .035, 5, sway(i)]), rise: [[1, .05], [1.5, .03]], octave: 26 },

    // each note the golden ratio above the last, each wait the golden ratio longer
    spiral: { from: .6, len: 16, round: () => { let t = 0; const up = range(6, i => { const e = [t, EARTH * PHI ** i, .12 * .8 ** i, 5, sway(i)]; t += .28 * PHI ** i; return e; });
      return [...up, ...up.slice(0, 5).map(([, f, v], i) => [9.6 + [0, 2, 3.2, 4, 4.5][i], up[4 - i][1], up[4 - i][2] * .7, 4, -sway(i)])]; } },

    // two swirls closing in, faster and faster, on one quiet note
    vortex: { from: .6, len: 20, wind: .05, round: () => { const at = i => 10 * (1 - .82 ** i) / (1 - .82 ** 15);
      return [...range(15, i => [at(i), step(13 - (i * 8 / 14 | 0)), .05, 1.8, Math.sin(i * 1.1) * .8]), ...range(15, i => [at(i) + .12, step(i * 5 / 14 | 0), .06, 1.8, -Math.sin(i * 1.1) * .8]), [10.9, step(5), .14, 7, 0]]; } },

    // one chord, every voice sharing the same root and breathing at its own pace
    sphere: { from: 4, len: 20, round: n => [[0, step(5 + n % 5), .05, 7, -.4], [9, step(7 + n % 3), .04, 7, .4]], chord: [2, 3, 4, 5, 6, 8, 10] },
  };

  function build(ctx) {
    const out = ctx.createGain(), room = ctx.createConvolver(), wet = ctx.createGain(), squash = ctx.createDynamicsCompressor();
    const len = ctx.sampleRate * 3.2 | 0, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let low = 0; for (let i = 0; i < len; i++) { const k = i / len; low += (Math.random() * 2 - 1 - low) * (.55 - .45 * k); d[i] = low * (1 - k) ** 2.6 * Math.min(1, i / 600); } }
    room.buffer = ir; wet.gain.value = .55;
    const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 3200; soft.Q.value = .5;   // takes the glare off the top
    squash.threshold.value = -16; squash.ratio.value = 4; squash.attack.value = .01; squash.release.value = .3;
    out.connect(soft); soft.connect(squash); soft.connect(room); room.connect(wet); wet.connect(squash); squash.connect(ctx.destination);
    const music = ctx.createGain(); music.connect(out);              // hum and pieces; tapped tones go round it

    const osc = (f, type, to, t) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); return o; };
    const wave = (param, base, depth, rate, t) => { param.value = base; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(param); o.start(t); return o; };

    // the hum under everything, breathing at the same pace as the picture (one breath in 10 seconds)
    const now = ctx.currentTime, hum = ctx.createGain(); hum.connect(music);
    hum.gain.setValueAtTime(0, now); hum.gain.linearRampToValueAtTime(1, now + 5);
    [[.5, .05], [1, .06], [1.0015, .04], [1.5, .022], [2, .02], [3.004, .008]].forEach(([k, v], i) => {
      const g = ctx.createGain(); g.connect(hum); osc(EARTH * k, 'sine', g, now); wave(g.gain, v, v * .45, .1 + i * .006, now); });

    function note(bus, t, f, vol, dur, pan, kind) {
      const g = ctx.createGain(), p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(bus);
      const rise = kind === 'hum' ? dur * .45 : kind === 'pluck' ? .012 : .07;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + rise);
      if (kind === 'hum') g.gain.linearRampToValueAtTime(0, t + dur); else g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      const parts = kind === 'pluck' ? [[1, 1, 'triangle'], [2, .25, 'sine']] : kind === 'hum' ? [[1, 1, 'sine'], [1.0015, .6, 'sine'], [2, .2, 'sine']] : [[1, 1, 'sine'], [2.001, .22, 'sine'], [3, .05, 'sine']];
      parts.forEach(([k, v, type], i) => { const q = ctx.createGain(); q.gain.setValueAtTime(v, t); if (i && kind !== 'hum') q.gain.exponentialRampToValueAtTime(v * .02, t + dur * .5); q.connect(g); const o = osc(f * k, type, q, t); o.stop(t + dur + .05); if (!i) o.onended = () => p.disconnect(); });
    }

    let cur = null, tap = null;
    return {
      level(v, slow = .25) { music.gain.cancelScheduledValues(ctx.currentTime); music.gain.setTargetAtTime(v, ctx.currentTime, slow); },
      hush() { if (!tap) return; const t = tap; tap = null; t.gain.setTargetAtTime(0, ctx.currentTime, .06); setTimeout(() => t.disconnect(), 600); },
      taste(score) { this.hush(); tap = ctx.createGain(); tap.gain.value = 1.5; tap.connect(out); for (const e of score) note(tap, ctx.currentTime + .05 + e[0], ...e.slice(1)); },
      play(id) {
        const t = ctx.currentTime;
        if (cur) { const old = cur; old.bus.gain.cancelScheduledValues(t); old.bus.gain.setTargetAtTime(0, t, .5); for (const o of old.held) o.stop(t + 4); setTimeout(() => old.bus.disconnect(), 4500); }
        const p = PIECES[id], bus = ctx.createGain(), held = []; bus.connect(music);
        cur = { p, bus, held, t0: t + .1, next: [...(p.once || [])], n: 0, slides: [] };
        for (const k of p.chord || []) { const g = ctx.createGain(), i = k * 1.7; g.connect(bus); held.push(osc(EARTH * k, 'sine', g, t), osc(EARTH * k * 1.002, 'sine', g, t), wave(g.gain, .075 / k, .05 / k, .05 + dice(i) * .07, t)); }
        if (p.chord) { bus.gain.setValueAtTime(0, t); bus.gain.linearRampToValueAtTime(1, t + 4); }
        if (p.wind) {
          const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = b.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          s.buffer = b; s.loop = true; f.type = 'bandpass'; f.Q.value = 3; s.connect(f); f.connect(g); g.connect(bus); s.start(t);
          held.push(s, wave(f.frequency, 620, 380, 1 / 10, t), wave(g.gain, p.wind, p.wind * .6, 1 / 20, t));
        }
        if (p.rise) for (const [k, v] of p.rise) for (let i = 0; i < 6; i++) { const g = ctx.createGain(); g.gain.value = 0; g.connect(bus); const o = osc(EARTH / 2 * k, 'sine', g, t); held.push(o); cur.slides.push({ o, g, k, v, i, at: 0 }); }
      },
      // lay down everything due before `until` (context time)
      fill(until) {
        if (!cur) return; const { p, bus, t0 } = cur;
        while (t0 + p.from + cur.n * p.len < until) { const a = p.from + cur.n * p.len; for (const e of p.round(cur.n)) cur.next.push([a + e[0], ...e.slice(1)]); cur.n++; }
        cur.next = cur.next.filter(e => { if (t0 + e[0] >= until) return true; if (t0 + e[0] > ctx.currentTime - .15) note(bus, Math.max(t0 + e[0], ctx.currentTime), ...e.slice(1)); return false; });
        for (const s of cur.slides) while (t0 + s.at < until) {
          const x = (s.i + s.at / p.octave) % 6, t = Math.max(t0 + s.at, ctx.currentTime), f = EARTH / 2 * s.k * 2 ** x, v = s.v * Math.sin(Math.PI * x / 6) ** 2 * Math.min(1, s.at / 3) / (1 + x * .35);
          if (x < .1 / p.octave || !s.at) s.o.frequency.setValueAtTime(f, t); else s.o.frequency.linearRampToValueAtTime(f, t);
          s.g.gain.linearRampToValueAtTime(v, t); s.at += .1;
        }
      },
    };
  }

  /* ---- live playing ---- */
  let ctx = null, desk = null, timer = 0, hush = null, on = false, now = '';
  // a silent clip on a loop: with it, iPhones play page sound even when the ringer switch is off
  const silence = () => { const n = 8000, b = new DataView(new ArrayBuffer(44 + n)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
    s(0, 'RIFF'); b.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); s(36, 'data'); b.setUint32(40, n, true);
    for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); };
  const start = () => { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    if (!ctx) { ctx = new AudioContext(); hush = new Audio(silence()); hush.loop = true; desk = build(ctx); } };
  let rest = 0;                                                       // ends a tapped tone: sleep again, or bring the music back
  const after = () => { clearTimeout(rest); if (!ctx) return; desk.hush(); if (on) desk.level(1, .8); else rest = setTimeout(() => { if (!on) { hush.pause(); ctx.suspend(); } }, 700); };
  const wake = (even) => { if (!(on || even) || document.hidden) return; hush.play().catch(() => {}); if (ctx.state !== 'running') ctx.resume().catch(() => {}); };

  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { hush.pause(); ctx.suspend(); } else wake(); });
  for (const e of ['pointerup', 'keydown']) addEventListener(e, () => { if (on && ctx.state !== 'running') wake(); });

  return {
    build, PIECES,
    get on() { return on; },
    available: !!self.AudioContext,
    // must first be called from a tap
    set(yes) {
      on = yes && this.available;
      clearTimeout(rest);
      if (!on) { if (ctx) { hush.pause(); ctx.suspend(); clearInterval(timer); } return; }
      start(); desk.level(1); wake(); clearInterval(timer); timer = setInterval(() => desk.fill(ctx.currentTime + 1.3), 120);
      desk.play(now);
    },
    play(id) { now = id; if (on) desk.play(id); },
    // play a few notes by themselves, whether or not the music is on; the music steps back while they sound
    taste(score) {
      start(); clearTimeout(rest); desk.level(on ? .12 : 0, .05); wake(true);
      const secs = Math.max(...score.map(e => e[0] + e[3])); desk.taste(score); rest = setTimeout(after, secs * 1000 + 300); return secs;
    },
    hush: after,
  };
})();
