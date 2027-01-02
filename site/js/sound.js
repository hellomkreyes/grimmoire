// ---------- sound: everything is made here, no files ----------
let AC = null,
  out = null,
  sound = false;
function bus(c) {
  const m = c.createDynamicsCompressor(),
    g = c.createGain(),
    v = c.createConvolver(),
    w = c.createGain(),
    n = (c.sampleRate * 2.4) | 0,
    b = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) {
    const d = b.getChannelData(k);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6);
  }
  v.buffer = b;
  w.gain.value = 0.5;
  g.gain.value = 0.8;
  g.connect(m);
  g.connect(v);
  v.connect(w);
  w.connect(m);
  m.connect(c.destination);
  return g;
}
const hiss = (c) => {
  const n = c.sampleRate * 2,
    b = c.createBuffer(1, n, c.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource();
  s.buffer = b;
  s.loop = true;
  return s;
};
const env = (c, o, t, a, pk, r) => {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(pk, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + r);
  g.connect(o);
  return g;
};
const noise = (c, o, t, a, pk, r, type, f0, f1, q) => {
  const s = hiss(c),
    f = c.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + a + r);
  s.connect(f);
  f.connect(env(c, o, t, a, pk, r));
  s.start(t, Math.random());
  s.stop(t + a + r + 0.05);
};
const tone = (c, o, t, a, pk, r, f0, f1 = f0, type = "sine") => {
  const s = c.createOscillator();
  s.type = type;
  s.frequency.setValueAtTime(f0, t);
  if (f1 != f0) s.frequency.exponentialRampToValueAtTime(f1, t + a + r);
  s.connect(env(c, o, t, a, pk, r));
  s.start(t);
  s.stop(t + a + r + 0.05);
};
// two hands meeting
const clap = (c, o, t) => {
  for (const [d, p] of [
    [0, 0.5],
    [0.011, 0.6],
    [0.024, 1],
  ])
    noise(c, o, t + d, 0.001, p, d ? 0.13 : 0.02, "bandpass", 1500, 900, 1.1);
  tone(c, o, t + 0.02, 0.002, 0.35, 0.12, 190, 90);
};
// sparkles: little glass notes, scattered, all of them octaves of the tune
const spark = (c, o, t, len) => {
  const G = [EYE * 2, THROAT * 2, R * 12, R * 20, EYE * 4, R * 24];
  for (let x = 0; x < len; x += 0.05 + Math.random() * 0.09) {
    const f = G[(Math.random() * G.length) | 0];
    tone(c, o, t + x, 0.004, (0.035 + Math.random() * 0.05) * (1 - (x / len) * 0.6), 0.35 + Math.random() * 0.4, f);
  }
  noise(c, o, t, 0.05, 0.02, len, "highpass", 6000, 9000, 0.7);
};
// the two notes everything hangs on: solfeggio 741 Hz (throat) and 852 Hz (third eye).
// 852 is the 8th harmonic of 106.5 Hz and 741 is a hair under the 7th, so the whole tune is built on 106.5 and rings in tune with both
const R = 106.5,
  THROAT = 741,
  EYE = 852,
  TUNE = [R * 2, R * 3, THROAT / 2, EYE / 2, R * 6, THROAT, EYE, THROAT, EYE];
const bell = (c, o, x, f, v, r) => {
  tone(c, o, x, 0.012, v, r, f);
  tone(c, o, x, 0.004, v * 0.22, r * 0.35, f * 2);
  tone(c, o, x, 0.003, v * 0.1, r * 0.16, f * 2.756);
};
function ritual(c, o, t) {
  clap(c, o, t);
  // one note after another while the circle is painted
  TUNE.forEach((f, i) => {
    const x = t + 0.18 + i * 0.31;
    bell(c, o, x, f, 0.27 / Math.sqrt(1 + i * 0.45), 1.7);
  });
  // the two notes, held from the first disc until the floor lands
  for (const d of [-0.6, 0.6]) {
    tone(c, o, t + 1.2, 1.3, 0.055, 4.6, THROAT + d);
    tone(c, o, t + 1.5, 1.3, 0.05, 4.8, EYE + d);
  }
  tone(c, o, t + 0.2, 1.6, 0.13, 4.2, R);
  tone(c, o, t + 0.2, 1.6, 0.09, 4.2, R * 2);
  noise(c, o, t + 0.1, 2.1, 0.03, 0.3, "bandpass", 500, 5200, 3);
  for (const [f, v] of [
    [R, 0.17],
    [R * 2, 0.13],
    [R * 3, 0.1],
    [EYE / 2, 0.09],
    [R * 6, 0.05],
    [THROAT, 0.1],
    [EYE, 0.1],
  ])
    tone(c, o, t + 2.35, 0.02, v, 2.8, f);
  tone(c, o, t + 2.35, 0.01, 0.65, 1.5, R, 37);
  spark(c, o, t + 2.3, 2.4);
  noise(c, o, t + 2.9, 0.9, 0.28, 1.5, "bandpass", 1700, 130, 0.9);
  tone(c, o, t + 2.9, 0.5, 0.2, 2.2, R * 2, R / 2);
  // falling away: throat, eye, and the answer an octave below
  bell(c, o, t + 3.7, THROAT, 0.13, 1.8);
  bell(c, o, t + 4.2, EYE, 0.13, 2);
  bell(c, o, t + 4.95, THROAT / 2, 0.13, 1.8);
  bell(c, o, t + 5.4, EYE / 2, 0.13, 2);
  tone(c, o, t + 5.95, 0.012, 0.72, 1.5, 74, R / 2);
  tone(c, o, t + 5.95, 0.01, 0.2, 0.5, 148, 92);
  noise(c, o, t + 5.95, 0.004, 0.14, 0.35, "lowpass", 420, 120, 0.6);
  bell(c, o, t + 6.0, THROAT, 0.1, 2.6);
  bell(c, o, t + 6.25, EYE, 0.11, 3);
}
function jolt(c, o, t) {
  clap(c, o, t);
  spark(c, o, t + 0.08, 1.5);
  for (const [f, v] of [
    [R, 0.2],
    [R * 3, 0.12],
    [EYE / 2, 0.1],
    [THROAT, 0.1],
    [EYE, 0.08],
  ])
    tone(c, o, t + 0.1, 0.015, v, 1.8, f);
  tone(c, o, t + 0.08, 0.01, 0.2, 0.9, R, 46);
}
// iPhones mute web sound with the silent switch, like a ringtone. a silent looping audio element started by the same tap counts as music instead
let hum = null,
  qt = 0;
const wake = () => {
  if (navigator.audioSession)
    try {
      navigator.audioSession.type = "playback";
    } catch (e) {}
  if (!hum) {
    const n = 8000,
      v = new DataView(new ArrayBuffer(44 + n)),
      w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt()));
    w(0, "RIFF");
    v.setUint32(4, 36 + n, true);
    w(8, "WAVEfmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true);
    v.setUint32(28, 8000, true);
    v.setUint16(32, 1, true);
    v.setUint16(34, 8, true);
    w(36, "data");
    v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
    hum = new Audio(URL.createObjectURL(new Blob([v], { type: "audio/wav" })));
    hum.loop = true;
    hum.setAttribute("playsinline", "");
  }
  clearTimeout(qt);
  hum.play().catch(() => {});
  qt = setTimeout(() => hum.pause(), 11000);
};
function play(f) {
  if (!sound) return;
  try {
    wake();
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    AC.resume && AC.resume();
    hush(0.02);
    out = bus(AC);
    f(AC, out, AC.currentTime + 0.03);
  } catch (e) {}
}
function hush(s = 0.35) {
  if (!out) return;
  const o = out;
  out = null;
  try {
    o.gain.cancelScheduledValues(AC.currentTime);
    o.gain.setTargetAtTime(0, AC.currentTime, s / 3);
    setTimeout(() => o.disconnect(), s * 1000 + 300);
  } catch (e) {}
}
function setSound(v) {
  sound = v;
  const b = $("#snd");
  b.setAttribute("aria-pressed", v);
  b.textContent = "Sound: " + (v ? "on" : "off");
  if (!v) hush(0.1);
}
