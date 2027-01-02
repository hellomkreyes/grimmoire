/* The figures.
   A figure is a list of groups of threads. Each group has
     n      how many threads
     segs   straight pieces per thread
     w, a   stroke width (css px) and brightness
     wob    how loosely the thread drifts
     at     seconds before the first thread is painted
     span   seconds between the first and last thread starting
     dur    seconds to paint one thread
     f      (i, u, t, o) => writes x, y, z, hue to o for thread i, position u (0..1), time t
   Coordinates: the figure fills a radius of about 1, y points up. Hue 0..1 walks the palette. */

const FIGURES = (() => {
  const { sin, cos, sqrt, abs, PI, pow, exp, log, acos } = Math;
  const TAU = PI * 2, UP = PI / 2;
  const PHI = (1 + sqrt(5)) / 2;
  const set = (o, x, y, z, h) => { o[0] = x; o[1] = y; o[2] = z; o[3] = h; };
  const spin = (o, a) => { const c = cos(a), s = sin(a), x = o[0]; o[0] = x * c - o[1] * s; o[1] = x * s + o[1] * c; };
  const yaw = (o, a) => { const c = cos(a), s = sin(a), x = o[0]; o[0] = x * c + o[2] * s; o[2] = o[2] * c - x * s; };
  const pitch = (o, a) => { const c = cos(a), s = sin(a), y = o[1]; o[1] = y * c - o[2] * s; o[2] = y * s + o[2] * c; };
  const ringOf = (k, r, off = 0) => Array.from({ length: k }, (_, i) => [r * cos(off + i * TAU / k), r * sin(off + i * TAU / k)]);

  /* ---- reusable groups ---- */

  // circles at the given centres, each with fainter echoes that breathe in and out of it
  const circles = (centres, r, opt = {}, turn = 0) => ({
    n: centres.length, segs: 96, w: 1.5, a: 1, wob: 1, at: .2, span: 3, dur: 1.6, ...opt,
    f(i, u, t, o) {
      const c = centres[i], a = UP + u * TAU;
      set(o, c[0] + r * cos(a), c[1] + r * sin(a), 0, i / centres.length * .6 + u * .25);
      spin(o, t * turn);
    },
  });
  const echoes = (centres, r, k, depth, opt = {}, turn = 0) => ({
    n: centres.length * k, segs: 64, w: .8, a: .2, wob: 3, at: 2, span: 3, dur: 2, ...opt,
    f(i, u, t, o) {
      const c = centres[i % centres.length], e = (i / centres.length | 0) + 1, a = -u * TAU;
      const q = r * (1 - depth * e / k * (1 + .5 * sin(t * .5 + e * .5)));
      set(o, c[0] + q * cos(a), c[1] + q * sin(a), .1 * sin(t * .4 + e), .3 + e / k * .7);
      spin(o, t * turn);
    },
  });
  // almond petals woven from threads: each runs from a centre to its neighbour r away
  const petals = (centres, k, r, threads, opt = {}, turn = 0, off = UP) => ({
    n: centres.length * k * threads, segs: 18, w: .9, a: .34, wob: 1, at: 2.4, span: 3.4, dur: 1, ...opt,
    f(i, u, t, o) {
      const s = threads > 1 ? (i % threads) / (threads - 1) * 2 - 1 : 1, p = i / threads | 0;
      const c = centres[p / k | 0], a = off + (p % k) * TAU / k;
      const bulge = (sqrt(1 - (u - .5) * (u - .5)) - sqrt(.75)) * s * (1 + .08 * sin(t * .7 + s * 3));
      const x = u * r, y = bulge * r;
      set(o, c[0] + x * cos(a) - y * sin(a), c[1] + x * sin(a) + y * cos(a), 0, .15 + abs(s) * .45 + u * .4);
      spin(o, t * turn);
    },
  });
  const beads = (pts, w, opt = {}, turn = 0) => ({
    n: pts.length, segs: 1, w, a: .9, wob: 0, at: 2.5, span: 2.5, dur: .1, ...opt,
    f(i, u, t, o) { const p = pts[i]; set(o, p[0], p[1], p[2] || 0, .1); spin(o, t * turn); },
  });
  // loose strands that drift round every figure
  const aura = {
    n: 20, segs: 110, w: 1, a: .1, wob: 5, at: 3, span: 5, dur: 3,
    f(i, u, t, o) {
      const a = u * TAU, k = i / 20, d = i & 1 ? 1 : -1;
      const r = 1.04 + k * .2 + .035 * sin(a * 3 + t * .5 * d + i) + .025 * sin(a * 5 - t * .37 + i * 2.4);
      set(o, r * cos(a + t * .05 * d), r * sin(a + t * .05 * d), .2 * sin(a * 2 + i), k + u * .3);
    },
  };

  /* ---- Vesica Piscis: nested circles on one axis ---- */
  const vR = .63, vesica = [
    { n: 2, segs: 120, w: 2, a: 1.1, wob: .6, at: .2, span: 1.2, dur: 2.4,
      f(i, u, t, o) { const s = i ? -1 : 1, a = s * (UP + u * TAU); set(o, vR * cos(a), s * vR / 2 + vR * sin(a), 0, .1 + u * .3); } },
    { n: 16, segs: 80, w: 1.1, a: .55, wob: 1, at: 1.5, span: 3, dur: 1.6,
      f(i, u, t, o) { const s = i & 1 ? -1 : 1, r = vR * (((i >> 1) + t * .12) % 8) / 8, a = UP + u * TAU;
        set(o, r * cos(a), s * (r - vR / 2 + r * sin(a)), 0, 1 - r / vR * .8); } },
    { n: 90, segs: 56, w: .7, a: .13, wob: 1, at: 2, span: 4, dur: 1.6,
      f(i, u, t, o) { const s = i & 1 ? -1 : 1, r = vR * (((i >> 1) + t * .3) % 45) / 45, a = s * (u * TAU + t * .05);
        set(o, r * cos(a), s * (r - vR / 2 + r * sin(a)), .15 * sin(r * 9 - t * .5), r / vR); } },
    { n: 11, segs: 1, w: 1, a: .9, wob: 0, at: 3, span: 2, dur: .1, size: i => 11 - i * .8,
      f(i, u, t, o) { set(o, 0, (1 - i / 5) * vR / 2, 0, .05); } },
    aura,
  ];

  /* ---- Seed of Life ---- */
  const seedC = [[0, 0], ...ringOf(6, .5, UP)], origin = [[0, 0]];
  const seed = [
    circles(seedC, .5, { w: 1.8, span: 4, dur: 2 }, .05),
    echoes(seedC, .5, 9, .2, {}, .05),
    petals(origin, 6, .5, 17, { a: .3 }, .05),
    petals(origin, 6, .96, 11, { a: .16, at: 4 }, -.035),
    petals(origin, 6, .27, 13, { a: .3, at: 4.6, span: 2 }, -.09),
    beads(ringOf(6, .5, UP), 13, {}, .05), beads(origin, 34),
    aura,
  ];

  /* ---- Flower of Life: nineteen circles in a honeycomb ---- */
  const U = 1 / 3, flowerC = [];
  for (let q = -2; q <= 2; q++) for (let s = -2; s <= 2; s++)
    if (abs(q + s) <= 2) flowerC.push([U * sqrt(3) / 2 * s, U * (q + s / 2)]);
  flowerC.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  const flower = [
    circles(flowerC, U, { w: 1.4, span: 5, dur: 1.5, segs: 72 }, .04),
    echoes(flowerC, U, 4, .18, { segs: 48 }, .04),
    petals(flowerC.slice(0, 7), 6, U, 7, { a: .36, at: 4, span: 3 }, .04),
    { n: 2, segs: 140, w: 1.8, a: .9, wob: .6, at: 5, span: .6, dur: 2.4,
      f(i, u, t, o) { const a = UP + u * TAU, r = 1.01 + i * .045; set(o, r * cos(a), r * sin(a), 0, .2 + u * .5); } },
    beads(flowerC, 11, { at: 4 }, .04), beads(origin, 30),
    aura,
  ];

  /* ---- The Circle: where the family tree starts ---- */
  const circle = [
    circles(origin, .66, { w: 2.4, a: 1.2, at: .8, dur: 3.4, segs: 150 }),
    echoes(origin, .66, 12, .8, { segs: 72 }),
    { n: 40, segs: 90, w: .7, a: .11, wob: 2, at: 3, span: 4, dur: 2,
      f(i, u, t, o) { const a = u * TAU + i, r = .69 + (i % 10) * .022 * (1 + .4 * sin(t * .628 + i)); set(o, r * cos(a), r * sin(a), 0, i / 40); } },
    beads(origin, 40, { at: .3 }),
    aura,
  ];

  /* ---- Triquetra: three circles, each through the others' hearts ---- */
  const qR = .58, qC = ringOf(3, qR / sqrt(3), UP);
  const triquetra = [
    // the knot itself: the half of each circle that faces the middle
    { n: 9, segs: 90, w: 1.8, a: .85, wob: .4, at: 2, span: 2.4, dur: 2,
      f(i, u, t, o) { const k = i % 3, c = qC[k], r = qR + ((i / 3 | 0) - 1) * .018, a = PI + k * TAU / 3 + u * PI;
        set(o, c[0] + r * cos(a), c[1] + r * sin(a), 0, .05 + u * .35 + k * .15); spin(o, t * .04); } },
    circles(qC, qR, { w: .9, a: .35 }, .04),
    echoes(qC, qR, 5, .22, { segs: 48 }, .04),
    beads(qC, 14, {}, .04), beads(origin, 26),
    aura,
  ];

  /* ---- Egg of Life: seven circles that only touch ---- */
  const eggC = [[0, 0], ...ringOf(6, .62, UP)];
  const egg = [
    circles(eggC, .31, { w: 1.8, span: 4, dur: 1.6, segs: 80 }, .05),
    echoes(eggC, .31, 6, .75, { segs: 40, a: .24 }, .05),
    beads(eggC, 14, {}, .05), beads(origin, 30),
    aura,
  ];

  /* ---- Metatron's Cube: thirteen touching circles, every centre joined ---- */
  const mC = [[0, 0], ...ringOf(6, .4, UP), ...ringOf(6, .8, UP)], pairs = [];
  mC.forEach((a, i) => mC.forEach((b, j) => { if (j > i) pairs.push([a, b, Math.hypot(a[0] - b[0], a[1] - b[1])]); }));
  pairs.sort((a, b) => a[2] - b[2]);
  const metatron = [
    circles(mC, .2, { w: 1.7, span: 2.6, dur: 1.2, segs: 56 }, .045),
    echoes(mC, .2, 6, .7, { segs: 36, a: .24 }, .045),
    { n: pairs.length, segs: 20, w: 1.2, a: .5, wob: .5, at: 2.6, span: 4, dur: .9,
      f(i, u, t, o) { const [a, b, d] = pairs[i]; set(o, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0, .1 + d * .5); spin(o, t * .045); } },
    { n: 96, segs: 12, w: .7, a: .15, wob: 2, at: 4.5, span: 3, dur: 1,
      f(i, u, t, o) { const s = i % 16 / 16, k = i >> 4, a = UP + k * TAU / 6, b = a + TAU / 3, r = .8, p = (s + t * .02) % 1;
        const x0 = r * cos(a) * (1 - p), y0 = r * sin(a) * (1 - p), x1 = r * cos(b) * p, y1 = r * sin(b) * p;
        set(o, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, .1 * sin(t * .4 + k), .5 + s * .5); spin(o, -t * .045); } },
    beads(mC, 18, {}, .045), beads(origin, 32),
    aura,
  ];

  /* ---- Fruit of Life: Metatron's thirteen circles, before anyone joins them ---- */
  const fruit = [
    circles(mC, .2, { w: 1.8, span: 4, dur: 1.4, segs: 56 }, .045),
    echoes(mC, .2, 7, .8, { segs: 36, a: .26 }, .045),
    beads(mC, 16, {}, .045), beads(origin, 32),
    aura,
  ];

  /* ---- The five Platonic solids, each turning in its own seat ---- */
  const cyc = pts => pts.flatMap(([a, b, c]) => [[a, b, c], [b, c, a], [c, a, b]]);
  const pm = (a, b) => [[a, b], [a, -b], [-a, b], [-a, -b]];
  const cube = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z])));
  const shapes = [
    [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
    cube,
    cyc([[1, 0, 0], [-1, 0, 0]]),
    [...cube, ...cyc(pm(1 / PHI, PHI).map(([a, b]) => [0, a, b]))],
    cyc(pm(1, PHI).map(([a, b]) => [0, a, b])),
  ].map(v => v.map(p => p.map(x => x / Math.hypot(...v[0]))));
  const seats = ringOf(5, .68, UP), solidR = .3;
  const solidEdges = shapes.flatMap((v, k) => {
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const short = Math.min(...v.slice(1).map(p => d(v[0], p)));
    return v.flatMap((a, i) => v.slice(i + 1).filter(b => d(a, b) < short * 1.01).map(b => [k, a, b]));
  });
  const seat = (o, k, p, t, h) => {
    set(o, p[0] * solidR, p[1] * solidR, p[2] * solidR, h); yaw(o, t * .24 + k); pitch(o, .42);
    o[0] += seats[k][0]; o[1] += seats[k][1];
  };
  const solids = [
    { n: solidEdges.length, segs: 10, w: 1.6, a: .95, wob: .25, at: .2, span: 5, dur: .9,
      f(i, u, t, o) { const [k, a, b] = solidEdges[i]; seat(o, k, a.map((v, j) => v + (b[j] - v) * u), t, k / 5 + u * .15); } },
    { n: 15, segs: 60, w: .8, a: .2, wob: 2, at: 3, span: 2, dur: 1.6,
      f(i, u, t, o) { const k = i % 5, a = u * TAU, r = solidR * (1.04 + (i / 5 | 0) * .07); set(o, seats[k][0] + r * cos(a), seats[k][1] + r * sin(a), 0, k / 5); } },
    circles(origin, .3, { w: .9, a: .3, at: 4 }),
    beads(origin, 30),
    aura,
  ];
  solids.forEach((g, i) => { if (!i) g.whole = true; });

  /* ---- Merkaba: two tetrahedra turning against each other ---- */
  const tet = [[0, 1, 0], ...[0, 1, 2].map(i => [.943 * sin(i * TAU / 3), -1 / 3, .943 * cos(i * TAU / 3)])];
  const edges = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1]];
  const faces = [[0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 2, 3], [1, 0, 2], [2, 0, 3], [3, 0, 1]];
  const lerp3 = (o, a, b, u, s, h) => set(o, s * (a[0] + (b[0] - a[0]) * u), s * (a[1] + (b[1] - a[1]) * u), s * (a[2] + (b[2] - a[2]) * u), h);
  const merkaba = [
    { n: 12, segs: 28, w: 2.2, a: 1.2, wob: .6, at: .2, span: 3.4, dur: 1.4,
      f(i, u, t, o) { const s = i < 6 ? 1 : -1, e = edges[i % 6]; lerp3(o, tet[e[0]], tet[e[1]], u, s, (s > 0 ? .05 : .6) + u * .3); yaw(o, .35 + s * t * .22); pitch(o, .3); } },
    { n: 14 * 16, segs: 8, w: .9, a: .36, wob: 1.5, at: 2.6, span: 4, dur: 1,
      f(i, u, t, o) { const s = i < 112 ? 1 : -1, k = i % 112, f = faces[k >> 4], p = (k % 16 + .5) / 16, A = tet[f[0]], B = tet[f[1]], C = tet[f[2]];
        const a = A.map((v, j) => v + (B[j] - v) * p), b = A.map((v, j) => v + (C[j] - v) * p);
        lerp3(o, a, b, u, s, (s > 0 ? .1 : .6) + p * .35); yaw(o, .35 + s * t * .22); pitch(o, .3); } },
    { n: 3, segs: 120, w: 1, a: .3, wob: 2, at: 5, span: 1, dur: 2,
      f(i, u, t, o) { const a = u * TAU; set(o, cos(a), 0, sin(a), i / 3 + u * .3); pitch(o, .25 + i * .9); yaw(o, t * .12 * (i - 1.3)); } },
    { n: 8, segs: 1, w: 20, a: .9, wob: 0, at: 1, span: 3, dur: .1,
      f(i, u, t, o) { const s = i < 4 ? 1 : -1, p = tet[i % 4]; set(o, s * p[0], s * p[1], s * p[2], s > 0 ? .1 : .65); yaw(o, .35 + s * t * .22); pitch(o, .3); } },
    beads(origin, 40), aura,
  ];

  /* ---- Sri Yantra: nine triangles whose crossings truly meet.
     Heights and half-widths of the nine bases, solved from the traditional proportions. ---- */
  const yY = [.73251, .47403, .27405, .17532, .06217, -.09086, -.25295, -.48076, -.7556];
  const yW = [.59197, .66943, .96172, .31885, .26386, .3619, .96748, .69428, .53467];
  const tip = [5, 8, -1, 7, 6, 1, 1, 0, 2].map((k, i) => i === 2 ? -1 : i === 6 ? 1 : yY[k]);
  const order = [6, 2, 7, 1, 8, 0, 5, 3, 4];
  const S = .64;
  const triangle = (o, j, u, k) => {
    const y = yY[j], w = yW[j], a = tip[j], P = [[-w, y], [w, y], [0, a], [-w, y]], m = Math.min(2, u * 3 | 0), v = u * 3 - m;
    const cy = (2 * y + a) / 3, px = P[m][0] + (P[m + 1][0] - P[m][0]) * v, py = P[m][1] + (P[m + 1][1] - P[m][1]) * v;
    set(o, px * k * S, (cy + (py - cy) * k) * S, 0, 0);
  };
  const lotus = (k, r0, r1, layers, opt, turn) => ({
    n: k * layers, segs: 30, w: 1, a: .5, wob: 1, at: 4, span: 2.5, dur: 1, ...opt,
    f(i, u, t, o) { const l = (i % layers) / layers, p = i / layers | 0, v = u * 2 - 1;
      const a = UP + p * TAU / k + PI / k * v * (1 - l * .5), r = r0 + (r1 - r0) * (1 - l * .55) * sqrt(Math.max(0, 1 - abs(v))) * (1 + .06 * sin(t * .8 + p));
      set(o, r * cos(a), r * sin(a), 0, .4 + l * .6); spin(o, t * turn); },
  });
  const sway = (o, t) => spin(o, .035 * sin(t * .4));
  const yantra = [
    { n: 9, segs: 96, w: 1.9, a: 1.1, wob: .3, at: .2, span: 4, dur: 1.6,
      f(i, u, t, o) { const j = order[i]; triangle(o, j, u, 1); o[3] = j < 5 ? .05 + u * .2 : .35 + u * .2; sway(o, t); } },
    { n: 54, segs: 48, w: .8, a: .15, wob: 1, at: 3, span: 3, dur: 1.4,
      f(i, u, t, o) { const j = i % 9, e = (i / 9 | 0) + 1; triangle(o, j, u, 1 - e * .045 * (1 + .6 * sin(t * .6 + e * .4))); o[2] = -.04 * e; o[3] = .4 + e * .09; sway(o, t); } },
    lotus(8, .66, .83, 5, {}, .04), lotus(16, .83, 1, 4, { at: 5 }, -.03),
    { n: 4, segs: 130, w: 1.3, a: .7, wob: .5, at: 3.6, span: 1.6, dur: 2,
      f(i, u, t, o) { const r = [S, .66, .83, 1.02][i], a = UP - u * TAU; set(o, r * cos(a), r * sin(a), 0, .3 + u * .4); } },
    beads([[0, .008]], 22, { at: 5, a: 1.2 }), aura,
  ];

  /* ---- Torus: threads that roll up through the middle and down the outside ---- */
  const torus = [
    { n: 84, segs: 72, w: 1, a: .3, wob: .6, at: .2, span: 4.5, dur: 2.4,
      f(i, u, t, o) { const ph = u * TAU + t * .22, th = i / 84 * TAU + u * TAU / 3, r = .67 + .31 * cos(ph);
        set(o, r * cos(th + t * .06), .31 * sin(ph), r * sin(th + t * .06), .5 + .5 * sin(ph + .6)); pitch(o, .98 + .14 * sin(t * .17)); } },
    { n: 84, segs: 72, w: .8, a: .14, wob: 1, at: 2.5, span: 4, dur: 2.4,
      f(i, u, t, o) { const ph = -u * TAU + t * .22, th = i / 84 * TAU + u * TAU / 3, r = .67 + .31 * cos(ph);
        set(o, r * cos(th + t * .06), .31 * sin(ph), r * sin(th + t * .06), .5 + .5 * cos(ph)); pitch(o, .98 + .14 * sin(t * .17)); } },
    { n: 40, segs: 1, w: 8, a: .8, wob: 0, at: 4, span: 3, dur: .1,
      f(i, u, t, o) { const ph = (i * .7549 % 1) * TAU + t * .22, th = (i * .5698 % 1) * TAU + t * .06, r = .67 + .31 * cos(ph);
        set(o, r * cos(th), .31 * sin(ph), r * sin(th), .1); pitch(o, .98 + .14 * sin(t * .17)); } },
    aura,
  ];

  /* ---- Rose of Venus: 13 Venus years in 8 Earth years ---- */
  const V = .7233;
  const rosePath = (o, a, k) => set(o, k * (V * cos(13 * a) - cos(8 * a)) / (1 + V), k * (V * sin(13 * a) - sin(8 * a)) / (1 + V), 0, 0);
  const rose = [
    { n: 1, segs: 900, w: 2.4, a: 1.2, wob: .3, at: .3, span: 0, dur: 9,
      f(i, u, t, o) { rosePath(o, u * TAU, 1); o[3] = .1 + .9 * (1 - Math.hypot(o[0], o[1])); spin(o, UP + t * .05); } },
    { n: 5, segs: 420, w: .8, a: .22, wob: 3, at: 1.2, span: 2, dur: 8,
      f(i, u, t, o) { rosePath(o, u * TAU, 1 + .03 * (i - 2) * (1 + .5 * sin(t * .5 + i))); o[2] = .08 * (i - 2); o[3] = .3 + i * .15; spin(o, UP + t * .05); } },
    { n: 260, segs: 5, w: .8, a: .24, wob: .8, at: 1, span: 8, dur: .5,
      f(i, u, t, o) { const a = i / 260 * TAU, x0 = cos(8 * a), y0 = sin(8 * a), x1 = V * cos(13 * a), y1 = V * sin(13 * a);
        const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; set(o, x, y, -.1, .25 + Math.hypot(x, y) * .75); spin(o, UP - t * .035); } },
    { n: 1, segs: 1, w: 26, a: 1.1, wob: 0, at: 9, span: 0, dur: .1,
      f(i, u, t, o) { rosePath(o, t * .03, 1); o[3] = .02; spin(o, UP + t * .05); } },
    beads(origin, 26), aura,
  ];

  /* ---- Spiral: every quarter turn is wider by the golden ratio ---- */
  const grow = log(PHI) / (PI / 2), sweep = log(60) / grow;
  const arms = (n, dir, turn, opt) => ({
    n, segs: 150, w: 1, a: .34, wob: 1, at: 1.5, span: 3, dur: 3.5, ...opt,
    f(i, u, t, o) { const r = exp((u - 1) * sweep * grow), a = dir * (u * sweep) + i / n * TAU - t * turn * dir;
      set(o, r * cos(a), r * sin(a), .12 * (1 - r), u * .75 + i / n * .25); },
  });
  const spiral = [
    arms(1, 1, .12, { w: 3, a: 1.3, at: .2, span: 0, dur: 5, segs: 320, wob: .3 }),
    arms(34, 1, .12, {}), arms(21, -1, .07, { a: .2, at: 3 }),
    { n: 1, segs: 140, w: 1.4, a: .7, wob: .5, at: 5, span: 0, dur: 2.4, f(i, u, t, o) { const a = UP + u * TAU; set(o, cos(a), sin(a), 0, .6 + u * .4); } },
    beads(origin, 36, { at: .2 }), aura,
  ];

  /* ---- Vortex: two funnels meeting in the middle of a ball of winding currents ---- */
  const lean = (o, t) => { pitch(o, .3 + .08 * sin(t * .3)); spin(o, .08 * sin(t * .23)); };
  const funnel = (n, turns, opt) => ({
    n, segs: 330, w: 1.3, a: .5, wob: 1.2, at: .2, span: 1.6, dur: 5, ...opt,
    f(i, u, t, o) { const y = .88 - u * 1.76, r = .012 + .4 * pow(abs(y) / .88, 1.7) * (1 + .07 * sin(i * 2 + y * 9 + t * .6)), a = u * turns * TAU + i * TAU / n + t * .5;
      set(o, r * cos(a), y, r * sin(a), u); lean(o, t); },
  });
  const vortex = [
    funnel(2, 15, { w: 1.7, a: .7 }), funnel(4, 11, { w: .8, a: .24, at: 2, wob: 4 }),
    { n: 7, segs: 110, w: 2, a: .75, wob: .8, at: 1.6, span: 3, dur: 2.6,
      f(i, u, t, o) { const la = (u - .5) * (PI - .86), a = la * 1.5 + i * TAU / 7 + t * .16; set(o, .97 * cos(la) * cos(a), .97 * sin(la), .97 * cos(la) * sin(a), 1 - u); lean(o, t); } },
    { n: 56, segs: 50, w: .7, a: .13, wob: 2, at: 3, span: 3, dur: 2,
      f(i, u, t, o) { const la = (u - .5) * (PI - .86), a = la * 1.5 + i * TAU / 56 + t * .16; set(o, .95 * cos(la) * cos(a), .95 * sin(la), .95 * cos(la) * sin(a), 1 - u); lean(o, t); } },
    beads(origin, 40), aura,
  ];

  /* ---- Sphere: great circles, all sharing one centre ---- */
  const poles = Array.from({ length: 44 }, (_, i) => [acos(1 - (i + .5) / 22), i * TAU / PHI]);
  const roll = (o, t) => { yaw(o, t * .13); pitch(o, .4 + .15 * sin(t * .21)); };
  const sphere = [
    { n: 22, segs: 90, w: 1.2, a: .42, wob: .4, at: .2, span: 5, dur: 2,
      f(i, u, t, o) { const [b, c] = poles[i], a = u * TAU; set(o, cos(a), sin(a), 0, .5 + .5 * sin(a + i)); yaw(o, b); spin(o, c); roll(o, t); } },
    { n: 60, segs: 44, w: .7, a: .14, wob: 2, at: 3, span: 3, dur: 2,
      f(i, u, t, o) { const [b, c] = poles[i % 44], a = u * TAU, r = .92 - (i % 5) * .15; set(o, r * cos(a), r * sin(a), 0, 1 - r * .6); yaw(o, b + 1); spin(o, c); roll(o, -t * .8); } },
    { n: 44, segs: 1, w: 12, a: .7, wob: 0, at: 3, span: 3, dur: .1,
      f(i, u, t, o) { const [b, c] = poles[i]; set(o, sin(b) * cos(c), cos(b), sin(b) * sin(c), .1); roll(o, t); } },
    { n: 1, segs: 150, w: 1.5, a: .8, wob: .4, at: 4, span: 0, dur: 2.4, f(i, u, t, o) { const a = UP + u * TAU; set(o, cos(a), sin(a), 0, .2 + u * .5); } },
    beads(origin, 52), aura,
  ];

  /* ---- Opening: a point, a circle, then the whole flower. Not in the menu. ---- */
  const opening = [
    beads(origin, 30, { at: .3, a: 1.2 }),
    circles([[0, 0]], U, { w: 2, at: 1.4, dur: 2.6, segs: 120 }, .04),
    circles(flowerC.slice(1, 7), U, { w: 1.6, at: 4, span: 4, dur: 1.6, segs: 72 }, .04),
    petals(origin, 6, U, 9, { a: .4, at: 7.5, span: 2 }, .04),
    circles(flowerC.slice(7), U, { w: 1.3, at: 9, span: 5, dur: 1.5, segs: 72 }, .04),
    echoes(flowerC, U, 4, .18, { segs: 48, at: 11, span: 4 }, .04),
    { n: 2, segs: 140, w: 1.8, a: .9, wob: .6, at: 15, span: .6, dur: 3,
      f(i, u, t, o) { const a = UP + u * TAU, r = 1.01 + i * .045; set(o, r * cos(a), r * sin(a), 0, .2 + u * .5); } },
    aura,
  ];

  // pal: four light colours the hue walks through. wash: two pigments for the painted ground.
  const list = [
    { id: 'circle', name: 'The Circle', groups: circle, pal: ['#fffaf0', '#ffe6b8', '#9fe0ff', '#a892ff'], wash: ['#1d2a66', '#0d4a52'],
      look: 'One bright circle around a single point of light, with fainter rings rippling inside and outside it.',
      text: 'Everything in this family begins with one point and one turn of the compass. A circle has no corners and no favourite side, which is why so many traditions use it to mean the whole. Keep the compass at this width. You will need it again. The Lion King, you may recall, opens by singing about it.' },
    { id: 'vesica', name: 'Vesica Piscis', groups: vesica, pal: ['#fffaf0', '#ffe1b0', '#9fe8d0', '#7f8cff'], wash: ['#173a52', '#3b2a5e'],
      look: 'Two overlapping circles, one above the other, filled with nested rings and a column of bright beads.',
      text: 'The old geometers began like this: one circle, then a second whose edge rests on the heart of the first. The almond of light they share is the vesica, and from it a compass and a straight edge will give you a perfect triangle. A great deal follows from two things agreeing to overlap. You may even carry it in your wallet, since the Mastercard mark is two circles doing exactly this.' },
    { id: 'triquetra', glyph: [0], name: 'Triquetra', groups: triquetra, pal: ['#fff6e0', '#ffc2a0', '#ff8ad0', '#8aa8ff'], wash: ['#4a1a62', '#15435e'],
      look: 'A three-pointed knot of looping bands, drawn inside three faint overlapping circles.',
      text: 'Add a third circle so that each passes through the hearts of the other two, and a three-cornered knot appears. Older drawings call the three circles the tripod of life. The knot has served the Christian Trinity, Celtic carvers, modern witches, and three sisters in a certain television attic.' },
    { id: 'seed', name: 'Seed of Life', groups: seed, pal: ['#fff6d8', '#ffd98a', '#ff9be0', '#8fa0ff'], wash: ['#3a1a78', '#0f5c6a'],
      look: 'Seven equal circles, one in the middle and six around it, with a six-petalled flower woven at the centre.',
      text: 'Keep the compass at one width and walk it round the circle. It fits six times exactly, and with the first circle that makes seven, which is why so many people see the seven days of creation in it. The flower in the middle was never drawn. It simply arrives when the circles do. Seven circles, much like seven Dragon Balls, though no dragon has turned up yet.' },
    { id: 'egg', name: 'Egg of Life', groups: egg, pal: ['#fffbea', '#ffd7a8', '#ffa6c8', '#86d8ff'], wash: ['#5a2348', '#143f6a'],
      look: 'Seven equal circles that touch without overlapping, six of them around one in the middle.',
      text: 'Now let the circles touch without overlapping. Picture them as balls stacked in a cube: there are eight, and the eighth is hiding politely behind the middle one. People compare it to an embryo at its eight cell stage, which is a lovely likeness, though nature packs hers a little more snugly. A true Easter egg, and no Konami code required.' },
    { id: 'flower', name: 'Flower of Life', groups: flower, pal: ['#fff3c4', '#ffcf5e', '#7df0b4', '#4fb4ff'], wash: ['#0e5a48', '#3a2270'],
      look: 'Nineteen overlapping circles in a honeycomb, ringed by a double circle.',
      text: 'Let the seed go on growing and you reach nineteen circles in a honeycomb, each passing through the hearts of its neighbours. The pattern is marked on the granite of the Osireion at Abydos, in Egypt, and has wandered through a great many cultures since. Its name is modern, and its patience is very old indeed. Coldplay gave it pride of place on the cover of A Head Full of Dreams.' },
    { id: 'fruit', name: 'Fruit of Life', groups: fruit, pal: ['#fff8dc', '#ffd58a', '#ff9e8a', '#8fd0ff'], wash: ['#6a2a1c', '#173a66'],
      look: 'Thirteen circles that touch, reaching out in six directions from the one in the middle.',
      text: 'Let the flower grow two rings wider, then keep only thirteen circles that sit politely side by side. This is the fruit. It looks modest, like a handful of marbles, but every centre is waiting to be joined to every other. You can see where this is going. Fruits Basket readers will note that thirteen is also the Sohma zodiac, once you let the cat in.' },
    { id: 'metatron', glyph: [0, 2], name: 'Metatron’s Cube', groups: metatron, pal: ['#fff8dc', '#ffe08a', '#7fd0ff', '#9a7bff'], wash: ['#173f86', '#12604f'],
      look: 'Thirteen circles in a six-pointed arrangement, with a straight line joining every pair of centres.',
      text: 'Take thirteen circles from the flower, set them so they touch, and join every centre to every other. That is seventy-eight lines, and do feel free to count. Look long enough and you will find a cube inside it, then a star, then the shadows of other solids. It is named for an angel said to keep the heavenly records. Alan Rickman played him in Dogma, magnificently unimpressed.' },
    { id: 'solids', name: 'Five Solids', groups: solids, pal: ['#fff4cc', '#ffcb6b', '#6ff0c0', '#8f9cff'], wash: ['#3c3010', '#152f66'],
      look: 'Five turning wire shapes arranged in a ring: a tetrahedron, a cube, an octahedron, a dodecahedron and an icosahedron.',
      text: 'There are only five shapes whose faces, edges and corners are all alike: the tetrahedron, cube, octahedron, dodecahedron and icosahedron. Plato gave them fire, earth, air, the cosmos and water. People like to find all five inside Metatron’s Cube. Three sit there honestly. The last two need a generous squint. If you play Dungeons and Dragons you already own all five: the d4, d6, d8, d12 and d20.' },
    { id: 'merkaba', name: 'Merkaba', groups: merkaba, pal: ['#ffe9c0', '#ff9d5c', '#62f0d0', '#6a8dff'], wash: ['#5c2414', '#0c5560'],
      look: 'Two glowing tetrahedra, one pointing up and one down, passing through each other as they turn in opposite directions.',
      text: 'Two pyramids, one reaching up and one reaching down, turning through each other without ever quarrelling. The word is Hebrew for chariot, after the one in Ezekiel’s vision, and modern mystics picture it as a body of light that carries you. Geometers say star tetrahedron, and they are also correct. Think of it as the Magic School Bus of the spirit.' },
    { id: 'rose', name: 'Rose of Venus', groups: rose, pal: ['#fff0cf', '#ffb27a', '#ff5fa8', '#8a6bff'], wash: ['#5a1450', '#0d5a50'],
      look: 'A five-petalled rose of looping gold line over a pink veil of fine threads.',
      text: 'Watch Venus from Earth for eight years and, if you are patient, it draws you a flower. Venus laps the Sun thirteen times while we manage eight, and the near passes fall in five places, so the path closes into five petals. Astronomers call that a near-resonance. Lovers, quite sensibly, call it a rose. Sailor Venus, guardian of love and beauty, would surely approve.' },
    { id: 'yantra', glyph: [0, 4], name: 'Sri Yantra', groups: yantra, pal: ['#ffedc2', '#ff8f6b', '#ff4f8b', '#59d8b8'], wash: ['#6a1630', '#0f5a42'],
      look: 'Nine interlocking triangles around a single bright point, held in two rings of lotus petals.',
      text: 'Nine triangles, four rising and five descending, lace together around a single point called the bindu. It belongs to the living Hindu tradition of Sri Vidya, where it is honoured as the goddess herself and used for meditation. It is fiendishly hard to draw well, since every crossing must meet. Rest your gaze on the centre and let the rest come to you.' },
    { id: 'torus', name: 'Torus', groups: torus, pal: ['#fff2cc', '#ffb45e', '#5fe6b0', '#5a7dff'], wash: ['#0e5650', '#542a10'],
      look: 'A ring of fine threads, like a woven doughnut, rolling up through its own middle.',
      text: 'A ring that is forever turning itself inside out: up through the middle, over the top, down the outside and home again. You have met it as a smoke ring, and very nearly as the field around a magnet. In energy work it is the picture of a self that gives and receives in the same breath. Homer Simpson once proposed a doughnut shaped universe, and Stephen Hawking said he might have to steal the idea.' },
    { id: 'spiral', glyph: [0, 3], name: 'Spiral', groups: spiral, pal: ['#fff5d2', '#ffc46b', '#57e0a0', '#3f8dff'], wash: ['#0d5b3c', '#33206a'],
      look: 'A bright golden spiral with dozens of finer arms winding both ways around it.',
      text: 'Each quarter turn carries this curve out by the golden ratio, about 1.618, so it grows enormously and never changes shape. The finer arms are counted the way a sunflower counts its seeds, thirty-four one way and twenty-one the other. Healing tends to go like this too: round to the same place, only further out. Junji Ito readers, breathe. This Uzumaki is a friendly one.' },
    { id: 'vortex', glyph: [0, 2], name: 'Vortex', groups: vortex, pal: ['#ffffff', '#ffd27a', '#ff8a3c', '#7fb0ff'], wash: ['#7a3208', '#23356e'],
      look: 'Two spinning funnels that meet at a bright point, inside a ball of winding currents.',
      text: 'Two funnels meet at a single still point while everything else is swept around them. Water does this over a drain, and air does it over a prairie with rather less tact. When feelings run high it can help to remember the shape: the storm is real, and so is the quiet place in the middle of it. Dorothy could tell you all about it.' },
    { id: 'sphere', name: 'Sphere', groups: sphere, pal: ['#fffbe8', '#ffe28a', '#8ff0d8', '#b07dff'], wash: ['#4a3a0c', '#173f66'],
      look: 'A turning globe made of great circles, with points of light on its surface and a glow at its heart.',
      text: 'Every point on a sphere stands the same distance from its heart, and no place on it is first or last. Each ring here is a great circle, the widest a sphere can wear, and all of them share one centre. A bubble finds this shape without being taught. It is simply what holding everything evenly looks like. Tom Hanks made a best friend out of one in Cast Away, and we understand completely.' },
  ];
  // the family tree, in order, with what you do to grow each one into the next
  list.tree = [['circle', 'Add a second circle.'], ['vesica', 'Add a third.'], ['triquetra', 'Keep walking the circle round.'], ['seed', 'Let the circles only touch.'],
    ['egg', 'Overlap them again, and keep going.'], ['flower', 'Grow wider, then keep thirteen.'], ['fruit', 'Join every centre.'], ['metatron', 'Look for the solids inside.'],
    ['solids', 'Cross two of the pyramids.'], ['merkaba', 'And back to one circle.']];
  list.opening = { id: '', name: 'Sacred Geometry', groups: opening, pal: ['#fff6dc', '#ffd58a', '#8ff0c8', '#a58bff'], wash: ['#2c1a66', '#0d5a4c'] };
  return list;
})();
