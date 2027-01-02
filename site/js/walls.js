const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  root = document.documentElement,
  body = document.body,
  scr = $$(".scr"),
  TAU = Math.PI * 2;
// the picture in each website's window
const ART = {
  readme: "img/readme.jpg",
  moons: "img/moons.jpg",
  mactan: "img/mactan.jpg",
  tala: "img/tala.jpg",
  wheel: "img/wheel.jpg",
  babaylan: "img/babaylan.jpg",
  calendar: "img/calendar.jpg",
  ceromancy: "img/ceromancy.jpg",
  almanac: "img/almanac.jpg",
  feeling: "img/feeling.jpg",
  bible: "img/bible.jpg",
  drafts: "img/drafts.jpg",
  salt: "img/salt.jpg",
  aura: "img/aura.jpg",
  geometry: "img/geometry.jpg",
};
// ---------- the walls: fourteen hexagons around, two rows high ----------
// lower row: chapters you read here (their picture is drawn in digits). upper row: websites (a window in colour) (chapters can sit there too, as [chapter, column] in HIGH)
// chapter numbers are the sN sections in index.html. 12, "What Is a Grimoire?", is the one in front of you
const N = 14,
  LOW = [12, 13, 14, 15, 16, 17, 1, 2, 3, 5, 6, 7, 8, 10],
  HIGH = [],
  NCH = 18;
// open sites first (OPEN counts them), then the ones made of static. [picture, name, address, column]
const SITES = [
    ["readme", "The Tech Witch's README", "https://chibimuere.com/readme/", 13],
    ["moons", "Seven Moons", "https://chibimuere.com/seven-moons/", 0],
    ["mactan", "The Tide at Mactan", "https://chibimuere.com/mactan/", 1],
    ["tala", "The Tala tree", "https://claude.ai/artifact/LwiQeG6k9RYcH8KHM9EPPt", 11],
    ["ceromancy", "Ceromancy", "https://grim.chibimuere.com/ceromancy/", 12],
    ["almanac", "The Long Night Almanac", "https://grim.chibimuere.com/almanac/", 2],
    ["calendar", "Calendar Without Rulers", "https://chibimuere.com/calendar/", 3],
    ["feeling", "What Feeling Consumes You", "https://chibimuere.com/exhale/", 5],
    ["babaylan", "Rediscovering the Babaylan", "https://chibimuere.com/babaylan/", 10],
    ["bible", "The Reverse Engineered Bible", "https://grim.chibimuere.com/bible/", 8],
    ["drafts", "Save to Drafts", "https://claude.ai/artifact/MEXfpK2yH3fjGJfuCDFv5B", 7],
    ["salt", "Salt Séance", "https://grim.chibimuere.com/salt-beat/", 4],
    ["aura", "Aura Farming 101", "https://grim.chibimuere.com/aura-farming/", 9],
    ["geometry", "Sacred Geometry", "https://grim.chibimuere.com/sacred-geometry/", 6],
  ],
  OPEN = SITES.filter((s) => s[2]).length;
const HW = TAU / N,
  Y0 = -0.21,
  Y1 = Y0 + HW * 0.8660254,
  FLOOR = -0.55,
  TOP = 0.72;
const slots = new Uint8Array(N * 2),
  items = [];
const at = (col, row) => {
  const a = (col + (row ? 0.5 : 0)) * HW;
  return { a, y: row ? Y1 : Y0, p: [Math.sin(a), row ? Y1 : Y0, -Math.cos(a)] };
};
const label = (tag, n, st) => {
  const e = document.createElement(tag);
  e.className = "w";
  e.innerHTML = '<span class="lb"><b></b><span class="st"></span></span>';
  e.querySelector("b").textContent = n;
  e.querySelector(".st").textContent = st;
  if (tag == "button") e.type = "button";
  e.draggable = false;
  return e;
};
const menuRow = (ul, e) => {
  const li = document.createElement("li");
  li.append(e);
  $(ul).append(li);
};
[...LOW.map((c, i) => [c, i, 0]), ...HIGH.map(([c, i]) => [c, i, 1])].forEach(([c, col, row]) => {
  slots[col + row * N] = c;
  const n = $("#s" + c).dataset.n,
    e = label("button", n, "Read chapter"),
    it = { e, ch: c, slot: col + row * N, ...at(col, row) };
  e.onclick = () => openCh(c, e);
  items.push(it);
  const m = document.createElement("button");
  m.type = "button";
  m.textContent = n;
  m.onclick = () => {
    menu(false);
    look(it.a, -0.1);
    openCh(c, e);
  };
  menuRow("#m1", m);
});
// both rows of walls are full, so this chapter is opened from Contents
const extra = document.createElement("button");
extra.type = "button";
extra.textContent = $("#s18").dataset.n;
extra.onclick = () => {
  menu(false);
  openCh(18, $("#mb"));
};
menuRow("#m1", extra);
SITES.forEach(([k, n, u, col], i) => {
  slots[N + col] = NCH + 1 + i;
  const e = label(u ? "a" : "div", n, u ? "Visit site" : "Not open yet"),
    it = { e, site: k, slot: N + col, ...at(col, 1) };
  if (u) {
    e.href = u;
    e.addEventListener("click", () => flood(e));
  }
  items.push(it);
  const m = document.createElement(u ? "a" : "div");
  m.textContent = n;
  if (u) m.href = u;
  else {
    m.className = "no";
    const s = document.createElement("small");
    s.textContent = "Not open yet";
    m.append(s);
  }
  menuRow("#m2", m);
});
const sky = label("button", "", "");
sky.id = "sky";
sky.setAttribute("aria-label", "The one hexagon at the very top");
sky.onclick = () => climb();
items.sort((a, b) => a.a - b.a);
items.push({ e: sky, sky: 1, a: null, slot: -1, p: [0, TOP + 1, 0] });
items.forEach((it) => {
  const li = document.createElement("li");
  li.append(it.e);
  $("#hexes").append(li);
  it.e.onmouseenter = () => {
    hov = it.slot;
    kick();
  };
  it.e.onmouseleave = () => {
    hov = -2;
    kick();
  };
  it.e.addEventListener("focus", () => {
    if (it.e.matches(":focus-visible")) {
      hov = it.slot;
      it.sky ? look(yaw, 1.5) : look(it.a, it.y > 0 ? 0.12 : -0.16);
    }
  });
  it.e.addEventListener("blur", () => (hov = -2));
});
let hov = -2;
