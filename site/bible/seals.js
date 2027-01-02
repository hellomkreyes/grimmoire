// Each figure's seal, drawn like a woodcut stamp in a grimoire: name round the rim, twenty beads, one emblem.
const P = (d, a = '') => `<path d="${d}" ${a}/>`;
const f = (n) => n.toFixed(1);
const at = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const spin = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, (360 / n) * i)).join('');
const PALE = 'fill="var(--page)"', BLUE = 'fill="var(--lapis)" stroke="none"', CUT = 'fill="none" stroke="var(--page)" stroke-width="1.3"';
// a fan of cut feathers, mirrored left and right
function wings(y, from, to, n, len, wide = 9, lift = 0) {
  let s = '';
  for (let row = 0; row < 2; row++) for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / (n - 1), l = len * (row ? .58 : 1) * (1 - .32 * (i / (n - 1)) ** 1.5), w = wide * (row ? .9 : 1);
    s += `<g transform="rotate(${f(a)})">${P(`M6 0C${f(l * .3)} ${-w * .75} ${f(l * .8)} ${-w * .7} ${f(l)} 0C${f(l * .8)} ${w * .55} ${f(l * .3)} ${w * .5} 6 0z`, 'stroke="var(--page)" stroke-width="1.4"')}${P(`M12 0H${f(l * .86)}`, CUT)}</g>`;
  }
  return `<g transform="translate(${lift} ${y})">${s}</g><g transform="translate(${-lift} ${y}) scale(-1 1)">${s}</g>`;
}
// a cut crystal, light inside
const gem = (k = 1) => `<g transform="scale(${k})">${P('M0-34L17-17V17L0 34L-17 17V-17z', `${BLUE.replace('stroke="none"', '')} stroke="var(--ink)" stroke-width="3.4"`)}${P('M0-22L8-11V11L0 22L-8 11V-11z', PALE)}${P('M0-34V-22M17-17L8-11M17 17L8 11M0 34V22M-17 17L-8 11M-17-17L-8-11', CUT)}</g>`;
const star = (r, n = 5, q = .42) => 'M' + Array.from({ length: n * 2 }, (_, i) => at(i % 2 ? r * q : r, (Math.PI * i) / n - Math.PI / 2).map(f).join(' ')).join('L') + 'z';
const crescent = (r) => `M${f(-r * .86)} ${f(-r * .5)}A${r} ${r} 0 1 0 ${f(r * .86)} ${f(-r * .5)}A${f(r * .92)} ${f(r * .92)} 0 0 1 ${f(-r * .86)} ${f(-r * .5)}z`;
const flame = (k) => `<g transform="scale(${k})">${P('M0-30C3-16 18-10 13 6C10 16-10 16-13 6C-16-4-6-8-7-18C-3-14-1-20 0-30z', BLUE)}${P('M0-10C2-4 7-2 5 5C3 9-4 9-5 4C-6-1-1-3 0-10z', PALE)}</g>`;

const EMBLEM = {
  archangels: () => wings(0, -88, -48, 5, 62, 9, 2) + wings(2, 48, 86, 5, 60, 9, 2) + wings(0, -34, 26, 6, 66, 9, 8) + gem(.72),
  mary: () => spin(12, (i, a) => `<g transform="rotate(${a}) translate(0 -58)">${P(star(7))}</g>`) + P('M0 38C-50 6-38-34-14-32C-4-31 0-22 0-18C0-22 4-31 14-32C38-34 50 6 0 38z', BLUE) + P('M-25-15C-28 0-16 14-6 22M-17-20C-22-6-12 6-4 13', CUT)
    + `<g transform="rotate(38)">${P('M-3-46H3V34L0 44L-3 34z', 'stroke="var(--page)" stroke-width="1.6"')}${P('M-14-38H14V-32H-14z')}<circle cy="-50" r="5"/></g>` + `<g transform="translate(0 -34)">${flame(.5)}</g>`,
  magdalene: () => spin(18, (i, a) => P(`M0 ${i % 2 ? -48 : -42}V-64`, `transform="rotate(${a})" fill="none" stroke="var(--ink)" stroke-width="${i % 2 ? 1.6 : 3}"`)) + P('M-13-22H13V-15C34-4 32 34 12 42H-12C-32 34-34-4-13-15z') + P('M-18-27H18V-21H-18zM-7-34H7V-28H-7z') + P('M-24 4H24M-25 10H25', CUT) + P('M-20 22q5-7 10 0t10 0 10 0 10 0', CUT) + `<g transform="translate(0 25)">${P('M0-4C5-8 9-2 0 6C-9-2-5-8 0-4z', BLUE)}</g>` + P('M0-36C-10-44 8-48-2-58', 'fill="none" stroke="var(--lapis)" stroke-width="3"'),
  sophia: () => P('M-54-14L0-46L54-14z') + P('M-38-17L0-39L38-17z', PALE) + `<g transform="translate(0 -24) scale(.36)">${gem()}</g>` + Array.from({ length: 7 }, (_, i) => { const x = -45 + i * 15; return P(`M${x - 4.6}-8H${x + 4.6}V34H${x - 4.6}z`) + P(`M${x - 1.5}-6V32M${x + 1.7}-6V32`, CUT); }).join('') + P('M-54-13H54V-8H-54zM-54 34H54V39H-54zM-59 41H59V47H-59z') + spin(9, (i) => P('M0-52V-62', `transform="translate(0 6) rotate(${-48 + i * 12} 0 0)" stroke="var(--lapis)" stroke-width="2.6"`)),
  lilith: () => wings(-4, -58, 32, 9, 66, 9, 5) + `<g transform="translate(0 -4)">${P(crescent(25), 'stroke="var(--page)" stroke-width="2"')}</g>` + `<g transform="translate(0 -14)">${P(star(8, 8, .4), BLUE)}</g>` + spin(5, (i) => `<ellipse cx="0" cy="${30 + i * 8}" rx="${i % 2 ? 1.8 : 4}" ry="5.4" fill="none" stroke="var(--ink)" stroke-width="2.4"/>`),
  uriel: () => spin(20, (i, a) => P(i % 2 ? 'M-5-30L0-60L5-30z' : 'M-6-29C-14-42 6-48-3-65C16-52 2-44 6-29z', `transform="rotate(${a})" ${i % 2 ? '' : BLUE}`)) + `<circle r="31"/><circle r="27" ${PALE}/>` + `<g transform="translate(0 3)">${flame(.78)}</g>`,
  bakunawa: () => { // a serpent coiled about the last moon, jaws open
    let s = `<circle r="25" ${PALE} stroke="var(--ink)" stroke-width="3"/>` + P('M-8-14q9 4 3 12t6 16M6-16q-3 8 6 12M-16 4q6 2 6 9', 'fill="none" stroke="var(--lapis)" stroke-width="2.2"');
    const out = [], inn = [], cut = []; const n = 90;
    for (let i = 0; i <= n; i++) { const t = i / n, a = -.62 + t * 7.6, r = 41 + t * 22 + Math.sin(a * 6) * .8, w = 9.6 * Math.sin(Math.PI * Math.min(1, .5 + t * .5)) ** .8 + .3; out.push(at(r + w * .9, a)); inn.push(at(r - w * .9, a)); if (i % 2 === 0 && w > 2) cut.push(`M${at(r - w * .75, a).map(f)}L${at(r, a + .05).map(f)}L${at(r + w * .75, a).map(f)}`); }
    s += P('M' + [...out, ...inn.reverse()].map((q) => q.map(f).join(' ')).join('L') + 'z', 'stroke="var(--page)" stroke-width="2"') + P(cut.join(''), CUT);
    return s + `<g transform="translate(33 -24) rotate(-118)">${P('M-13 6C-10-14 12-20 32-12L22-6L30-3L18 0L28 10C14 18-8 18-13 6z', 'stroke="var(--page)" stroke-width="1.6"')}<circle cx="6" cy="-7" r="3" ${PALE}/>${P('M18 0q12 4 20 0l6-4M38 0l7 3', 'fill="none" stroke="var(--lapis)" stroke-width="2.4"')}${P('M-6-10L-20-24L-1-14zM-12 0L-30-6L-12 6z')}</g>`;
  },
  hecate: () => [-1, 1].map((k) => `<g transform="translate(${k * 33} 6) rotate(${k * 13})">${P('M-4-18H4L2.4 52H-2.4zM-9-26H9L5-16H-5z')}${P('M-3-10L3-6M-3 2L3 6M-3 14L3 18M-2 26L2 30', CUT)}<g transform="translate(0 -36)">${flame(.72)}</g></g>`).join('') + `<circle cy="-34" r="13" fill="none" stroke="var(--ink)" stroke-width="6"/><circle cy="-51" r="5"/><circle cx="-16" cy="-34" r="4.4"/><circle cx="16" cy="-34" r="4.4"/>` + P('M-4-22H4V54H-4z', 'stroke="var(--page)" stroke-width="1.6"') + P('M4 32H22V40H15V46H22V54H4z', 'stroke="var(--page)" stroke-width="1"'),
  venus: () => { let s = ''; for (let i = -4; i <= 4; i++) { const a = i * 19; s += `<g transform="translate(0 40) rotate(${a})">${P(`M0 0L-12 ${-68 + Math.abs(i) * 4}Q0 ${-88 + Math.abs(i) * 4} 12 ${-68 + Math.abs(i) * 4}z`, 'stroke="var(--page)" stroke-width="2"')}${P(`M0-14V${-66 + Math.abs(i) * 4}`, CUT)}</g>`; } return s + P('M-17 38C-8 30 8 30 17 38L12 50H-12z', 'stroke="var(--page)" stroke-width="2"') + `<g transform="translate(0 40)">${P('M-46-26Q0-46 46-26M-54-42Q0-70 54-42', CUT)}</g><g transform="translate(0 -4)"><circle r="14" ${PALE}/>${P(star(13, 8, .4), BLUE)}</g>`; },
  morrigan: () => wings(-8, -52, 58, 10, 70, 9.5, 5) + P('M-9-14C-9-34 9-34 9-14L11 16L20 46L8 40L0 56L-8 40L-20 46L-11 16z', 'stroke="var(--page)" stroke-width="1.6"') + `<g transform="translate(0 -28)">${P('M-9 2C-11-15 9-18 10-3L27 3L10 7C6 13-6 13-9 2z', 'stroke="var(--page)" stroke-width="1.4"')}<circle cx="3" cy="-3" r="2.8" ${BLUE}/></g>` + P('M-5-6L0 0L5-6M-6 6L0 12L6 6M-6 18L0 24L6 18', CUT),
  blacklady: () => `<g transform="translate(0 4)">${P(crescent(56))}${spin(9, (i) => P('M0 40V50', `transform="rotate(${-60 + i * 15})" fill="none" stroke="var(--page)" stroke-width="1.6"`))}</g>` + P('M-19-40H19V-33H-19zM-19 24H19V31H-19z', 'stroke="var(--page)" stroke-width="1.5"') + P('M-15-33H15C15-14 3-10 3-4.500C3 1 15 5 15 24H-15C-15 5-3 1-3-4.500C-3-10-15-14-15-33z') + P('M-11-24H11C9-14 1-11 0-6C-1-11-9-14-11-24z', BLUE) + P('M-11 22C-8 13-2 11 0 6C2 11 8 13 11 22z', PALE) + `<g transform="translate(-40 -36)">${P(star(8, 4, .3), BLUE)}</g><g transform="translate(40 -36)">${P(star(8, 4, .3), BLUE)}</g>`
};
EMBLEM.saturn = () => `<g transform="rotate(-20)">${P('M-62 0A62 17 0 0 1 62 0A62 17 0 0 1-62 0zM-52 0A52 10.500 0 0 0 52 0A52 10.500 0 0 0-52 0z', 'fill-rule="evenodd" fill="var(--lapis)" stroke="none"')}<path d="M-28-6A28 28 0 0 1 28-6L28 6A46 9 0 0 1-28 6z" stroke="var(--page)" stroke-width="1.6"/>${P('M-25-14Q0-8 25-14M-20-22Q0-17 20-22', CUT)}<path d="M-27 13A46 10 0 0 0 27 13A28 28 0 0 1-27 13z"/></g>`
  + `<g transform="rotate(24)">${P('M-2.500-44H2.500V62L0 67L-2.500 62z', 'stroke="var(--page)" stroke-width="1.6"')}${P('M-2-42C-12-46-14-58-4-66C-4-58 4-54 20-56C16-44 8-40 2-42z', 'stroke="var(--page)" stroke-width="1.4"')}</g>` + [[-44, -40], [46, -30], [-48, 34], [44, 42], [-14, 54]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${P(star(i % 2 ? 6 : 8, 4, .28), BLUE)}</g>`).join('');
EMBLEM.ichigo = () => `<g transform="rotate(-32) translate(0 2)">${P(crescent(58))}</g>` // his name sounds like "strawberry"
  + `<g transform="rotate(30)">${P('M-3.500-20H3.500V58L0 68L-3.500 60z', 'stroke="var(--page)" stroke-width="1.6"')}${P('M-15-26H15V-19H-15zM-3.500-52H3.500V-26H-3.500z', 'stroke="var(--page)" stroke-width="1.4"')}${P('M-3-46L3-41M-3-39L3-34M3-46L-3-41M3-39L-3-34', CUT)}</g>`
  + `<g transform="translate(-3 6)">${P('M0 30C-22 18-28-2-18-12C-10-18-4-14 0-14C4-14 10-18 18-12C28-2 22 18 0 30z', `${BLUE.replace('stroke="none"', '')} stroke="var(--page)" stroke-width="2.4"`)}${[[-12, -3], [0, -5], [12, -3], [-7, 6], [7, 6], [0, 15]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.500" ry="2.600" ${PALE}/>`).join('')}${P('M0-13L-18-17L-9-21L-12-30L-2-23L2-31L6-22L15-27L10-19L18-15z', 'stroke="var(--page)" stroke-width="1.4"')}</g>`;
EMBLEM.bakugo = () => spin(16, (i, a) => `<g transform="rotate(${a})">${i % 2 ? P('M0-34V-46', 'fill="none" stroke="var(--ink)" stroke-width="3"') + `<circle cy="-52" r="2.600" ${BLUE}/>` : P('M-2.500-32L0-62L2.500-32z') + `<circle cy="-66" r="3.200"/>`}</g>`).replaceAll('NaN', '0')
  + P('M' + Array.from({ length: 22 }, (_, i) => at(i % 2 ? 19 : [36, 30, 40, 31][(i / 2) % 4], (Math.PI * i) / 11 - 1.4).map(f).join(' ')).join('L') + 'z', 'stroke="var(--page)" stroke-width="1.6"')
  + P('M' + Array.from({ length: 18 }, (_, i) => at(i % 2 ? 9 : 19, (Math.PI * i) / 9 - 1.2).map(f).join(' ')).join('L') + 'z', BLUE) + `<circle r="5" ${PALE}/>`;
EMBLEM.hohenheim = () => `<circle r="60" fill="none" stroke="var(--ink)" stroke-width="2.4"/><circle r="55" fill="none" stroke="var(--ink)" stroke-width="1"/>` + P('M0-55L47.600 27.500H-47.600z', 'fill="none" stroke="var(--ink)" stroke-width="2"') + P('M-38.900-38.900H38.900V38.900H-38.900z', 'fill="none" stroke="var(--ink)" stroke-width="1.600"')
  + P('M-8-40H8V-34H6V-14C24-8 30 6 27 17C23 31 12 36 0 36C-12 36-23 31-27 17C-30 6-24-8-6-14V-34H-8z', `${PALE} stroke="var(--ink)" stroke-width="4"`) + P('M-7-47H7V-39H-7z') + P('M-23 8C-14 3-8 12 0 8C8 4 14 12 23 8C26 22 14 32 0 32C-14 32-26 22-23 8z', BLUE) + `<g transform="translate(0 13)">${gem(.42)}</g>` + P('M-17 0C-16-4-12-7-9-8', 'fill="none" stroke="var(--ink)" stroke-width="2"')
  + [[0, -66], [57, 33], [-57, 33]].map(([x, y]) => `<circle cx="${x * .9}" cy="${y * .9}" r="6" ${PALE} stroke="var(--ink)" stroke-width="2.4"/><circle cx="${x * .9}" cy="${y * .9}" r="1.800"/>`).join('');
const spade = 'M0-15C5-6 14-2 13 6C12 13 4 13 2 8L5 16H-5L-2 8C-4 13-12 13-13 6C-14-2-5-6 0-15z';
EMBLEM.gambit = () => [-36, -12, 12, 36].map((a, i) => `<g transform="translate(0 44) rotate(${a})">${P('M-19-88Q-19-92-15-92H15Q19-92 19-88V-34Q19-30 15-30H-15Q-19-30-19-34z', `${i % 2 ? 'fill="var(--ink)"' : PALE} stroke="${i % 2 ? 'var(--page)' : 'var(--ink)'}" stroke-width="2.600"`)}<g transform="translate(0 -62) scale(.86)">${i % 2 ? P('M0-17L12 0L0 17L-12 0z', `${PALE}`) + P('M0-10L7 0L0 10L-7 0z', BLUE) : P(spade)}</g></g>`).join('')
  + `<g transform="translate(0 40)">${P(star(24, 12, .5), `${BLUE.replace('stroke="none"', '')} stroke="var(--page)" stroke-width="2"`)}${P(star(12, 8, .5), PALE)}</g>` + [[-58, 14], [58, 14], [-46, 40], [46, 40]].map(([x, y]) => `<g transform="translate(${x} ${y})">${P(star(7, 4, .3), BLUE)}</g>`).join('');
EMBLEM.usagi = () => `<g transform="translate(0 4)">${P(crescent(50), PALE)}</g>` + P(star(20, 9, .5), `${BLUE.replace('stroke="none"', '')} stroke="var(--page)" stroke-width="1.6"`);
EMBLEM.saya = () => P('M0-40C18-14 22 6 0 34C-22 6-18-14 0-40z', `${BLUE} stroke="var(--page)" stroke-width="1.6"`) + P('M-3-62H3V18H-3z', `${PALE} stroke="var(--ink)" stroke-width="1.6"`);
EMBLEM.wanda = () => flame(3.2) + spin(8, (i, a) => P('M0-62V-72', `transform="rotate(${a})" stroke="var(--ink)" stroke-width="2"`));
EMBLEM.claire = () => gem(.9) + spin(12, (i, a) => P('M0-60V-72', `transform="rotate(${a})" stroke="var(--ink)" stroke-width="2"`));
EMBLEM.elric = () => `<circle r="60" fill="none" stroke="var(--ink)" stroke-width="2.4"/><circle r="55" fill="none" stroke="var(--ink)" stroke-width="1"/>` + P('M0-56V56M-56 0H56', 'stroke="var(--ink)" stroke-width="2.4"') + P(star(18, 9, .5), PALE);
EMBLEM.apocrypha = () => spin(13, (i) => P(i % 2 ? 'M0-44V-56' : 'M-2.500-42L0-64L2.500-42z', `transform="translate(0 14) rotate(${-78 + i * 13})" stroke="var(--ink)" stroke-width="${i % 2 ? 2 : 0}"`)) + P('M0 18C-14 6-36 4-54 10V44C-36 38-14 40 0 50C14 40 36 38 54 44V10C36 4 14 6 0 18z', 'stroke="var(--page)" stroke-width="1.6"') + P('M-4 22C-16 12-34 11-48 14V38C-34 34-16 36-4 43zM4 22C16 12 34 11 48 14V38C34 34 16 36 4 43z', PALE) + P('M-42 20Q-24 16-10 23M-42 26Q-24 22-10 29M-42 32Q-24 28-10 35M42 20Q24 16 10 23M42 26Q24 22 10 29M42 32Q24 28 10 35', 'fill="none" stroke="var(--ink)" stroke-width="1.500"') + `<g transform="translate(0 -12)">${gem(.6)}</g>`;
EMBLEM.rosary = () => spin(24, (i, a) => P(i % 2 ? 'M0-38V-50' : 'M-3-36L0-64L3-36z', `transform="rotate(${a})" stroke="var(--ink)" stroke-width="${i % 2 ? 2 : 0}"`)) + gem(.95);

export function seal(id, name) {
  const k = `rim-${id}`, words = `${name} ✦ `.toUpperCase();
  const reps = Math.max(1, Math.round(44 / words.length)), line = words.repeat(reps).trim();
  return `<svg class="seal" viewBox="-110 -110 220 220" fill="var(--ink)" aria-hidden="true" focusable="false">
  <defs><path id="${k}" d="M0 86.500A86.500 86.500 0 1 1 .1 86.500"/></defs>
  <g filter="url(#ink)"><circle r="106" fill="none" stroke="var(--ink)" stroke-width="3.4"/><circle r="101" fill="none" stroke="var(--ink)" stroke-width="1"/><circle r="80" fill="none" stroke="var(--ink)" stroke-width="1.4"/>
  ${spin(20, (i, a) => `<circle cy="-74.500" r="${i % 5 ? 2.5 : 4}" transform="rotate(${a})" ${i % 5 ? '' : BLUE}/>`)}
  <text font-family="Uncial" font-size="13" textLength="532" lengthAdjust="spacing"><textPath href="#${k}">${line}</textPath></text>
  <g transform="scale(.99)">${EMBLEM[id]()}</g></g></svg>`;
}
