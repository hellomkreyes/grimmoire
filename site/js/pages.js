// ---------- little machines inside each era ----------
const SAY = [
  "A candle, a photograph and a glass of water. Look for as long as you like. Nobody thought to write down what any of it means, so finding out has rather fallen to you.",
  "She says to start with your own family, and she is quite right. Write down what they tell you first. Google will still be there when you get back.",
  "A charming stranger offers to activate your ancestors for $400. You thank them kindly, hold on to your purse and back away slowly.",
];
$$("#s1 .btn").forEach(
  (b, i) =>
    (b.onclick = () => {
      $("#out").textContent = SAY[i];
    }),
);
$$(".dlg button").forEach(
  (b, i) =>
    (b.onclick = () => {
      $("#mo").textContent = ["Bold. Ask it something only Lola would know.", "Probably. Say hi anyway."][i];
    }),
);
const CHX =
  '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M17 1v8M13 4h8M17 9l8 8v15H9V17zM9 21l-7 4v7h7M25 21l7 4v7h-7" fill="none" stroke="#4d1ea6" stroke-width="3"/><path d="M14 32v-8h6v8z" fill="#4d1ea6"/></svg>';
[
  ["Santo Domingo, Cusco", "Beneath it, the Inca temple of the Sun."],
  ["Los Remedios, Cholula", "A great pyramid that had been passing for a hill."],
  ["San Antonio, Izamal", "Ppap Hol Chac, a pyramid of the Maya."],
  ["Tlatelolco, Mexico City", "Stones from the Mexica temple next door."],
  ["The Mosque-Cathedral, Córdoba", "The Great Mosque of the Umayyads."],
  ["Santa Ana, Manila", "71 graves, from the 11th to the 14th century."],
].forEach(([a, z]) => {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("aria-pressed", "false");
  b.innerHTML = CHX + "<span></span>";
  b.lastChild.textContent = a;
  b.onclick = () => {
    const o = b.getAttribute("aria-pressed") != "true";
    b.setAttribute("aria-pressed", o);
    b.lastChild.textContent = o ? z : a;
    const n = $$("#mines [aria-pressed=true]").length;
    $("#dug").textContent =
      n == 6 ? "All six, and beautifully done. Somebody was always there first." : n + " of 6 uncovered. Do go on.";
  };
  $("#mines").append(b);
});
const RG = [
  ["Bakunawa", "“Return Our Moon!”"],
  ["Hecate", "The Torch Brought to the Grieving Mother"],
  ["Medusa", "The Birth of Pegasus and Chrysaor"],
  ["Persephone", "The Pomegranate Seed"],
  ["Loki", "Sigyn's Bowl"],
  ["Anubis", "The Weighing of the Heart"],
  ["Sophia", "The Transfiguration of Pistis Sophia"],
  ["The Morrígan", "The Crows on the Pillar-Stone"],
  ["Isis", "The Kite's Wings Breathe Life into Osiris"],
  ["Mary Magdalene", "First Witness of the Risen Lord"],
  ["Ma Kali", "The Drinking of Raktabija's Blood"],
];
let ri = 0;
const ring = (d) => {
  let n = d ? ri + d : Math.floor(Math.random() * RG.length);
  if (!d && n == ri) n++;
  ri = (n + RG.length) % RG.length;
  $("#who").textContent = RG[ri][0];
  $("#mys").textContent = RG[ri][1];
};
ring(11);
$$(".ring .btn").forEach((b) => (b.onclick = () => ring(+b.dataset.r)));
$("#s3 table").setAttribute("aria-live", "polite");
[
  ["he said it himself", 4, 11, 0],
  ["source: one newspaper column, 2008", 14, 14, -9],
  ["RECEIPTS RECEIPTS RECEIPTS", 24, 10, -4],
  ["part five has swords", 34, 12, -7],
  ["wait it has SWORDS??", 44, 12, -6.4],
  ["said, not shown", 54, 15, -3],
  ["no teacher is named btw", 64, 13, -11],
  ["wwwwwwww", 74, 9, -6],
  ["the lore goes so hard", 84, 16, -13],
  ["who invited the ethnomusicologist (thank you)", 91, 17, -15],
].forEach(([t, y, d, o]) => {
  const e = document.createElement("span");
  e.textContent = t;
  e.style.cssText = `top:${y}%;--t:${d}s;--d:${o}s`;
  e.setAttribute("aria-hidden", "true");
  $("#vid").append(e);
});
$("#vb").onclick = (e) => {
  const p = $("#vid").classList.toggle("stop");
  e.target.setAttribute("aria-pressed", p);
  e.target.textContent = p ? "Play comments" : "Pause comments";
};
// an anime cut-in: just the eyes, original drawing
{
  const eye = `<path d="M-128 10Q-70-88 34-84Q118-76 132-6Q96 70 8 78Q-74 74-128 10Z" fill="#fbf4ff"/><clipPath id="ec"><path d="M-128 10Q-70-88 34-84Q118-76 132-6Q96 70 8 78Q-74 74-128 10Z"/></clipPath><g clip-path="url(#ec)"><ellipse cx="8" cy="-4" rx="70" ry="88" fill="#2b0b5e"/><ellipse cx="8" cy="18" rx="60" ry="66" fill="#8f4dff"/><ellipse cx="8" cy="44" rx="46" ry="40" fill="#ff8fd8"/><path d="M8-46L46-24V20L8 42L-30 20V-24Z" fill="#160530"/><path d="M8-30L32-16V12L8 26L-16 12V-16Z" fill="none" stroke="#e9d4ff" stroke-width="5"/><ellipse cx="-22" cy="-42" rx="19" ry="23" fill="#fff"/><circle cx="42" cy="40" r="10" fill="#fff"/><path d="M-140-20Q-60-110 40-100Q120-90 140-20V-60H-140Z" fill="#160530" opacity=".55"/></g><path d="M-150 18Q-86-98 34-98Q128-92 150-22L132-2Q112-66 32-72Q-66-72-128 12L-162 34Z" fill="#12041f"/><path d="M-128-2L-168-14L-122-22L-156-46L-102-46Z" fill="#12041f"/><path d="M-80 58Q0 98 96 48" fill="none" stroke="#12041f" stroke-width="6" stroke-linecap="round"/><path d="M-132-92Q-40-160 116-122" fill="none" stroke="#3c1468" stroke-width="15" stroke-linecap="round"/>`;
  let sp = "";
  for (let i = 0; i < 34; i++) {
    const y = (i * 53) % 500,
      x = (i * 197) % 700;
    sp += `<path d="M${x - 300} ${y}h${220 + ((i * 71) % 400)}" stroke="${i % 3 ? "#6b2fd0" : "#ff6ac6"}" stroke-width="${2 + (i % 4)}"/>`;
  }
  $("#eyes").innerHTML =
    `<rect width="800" height="500" fill="#2a0f57"/>${sp}<path d="M0 96L800 60V436L0 470Z" fill="#d9a68e"/><path d="M0 96L800 60V436L0 470Z" fill="#6d2bd0" opacity=".16"/><g transform="translate(212 280)">${eye}</g><g transform="translate(588 266) scale(-1 1)">${eye.replaceAll('ec"', 'ed"').replaceAll("#ec", "#ed")}</g><path d="M400 330l-9 38 15 4" fill="none" stroke="#6d3550" stroke-width="5" stroke-linecap="round"/><path d="M0 40L800 0V74Q700 86 640 178Q628 100 560 94Q470 96 402 214Q386 112 300 112Q190 116 128 226Q130 140 0 140Z" fill="#1c0833"/><path d="M60 118Q170 74 300 88M470 84Q600 58 730 60" fill="none" stroke="#7a3fe0" stroke-width="7" stroke-linecap="round"/>`;
}

// consent, the mundane, discernment, the clairs, first moves
{
  const R = [
      "<b>A weird vibe from 2014</b> would like to affect you.",
      "<b>Mercury, in retrograde,</b> would like to affect you.",
      "<b>A chain email from 2003</b> would like to affect you. Forward it to 10 people or else.",
      "<b>An ex, spiritually,</b> would like to affect you.",
      "<b>A stranger’s opinion</b> would like to live in your head.",
    ],
    S = [
      "Denied, and very nicely done. It will have to see itself home.",
      "DENIED. I believe the windows rattled. What marvellous projection.",
      "Allowed. You’re the admin here, so you may change your mind whenever you please.",
    ];
  let n = 0,
    w = 0;
  $$(".rq .btn").forEach(
    (b, i) =>
      (b.onclick = () => {
        clearTimeout(w);
        $("#cq").textContent = S[i];
        w = setTimeout(() => {
          n = (n + 1) % R.length;
          $("#cq").innerHTML = R[n];
        }, 2600);
      }),
  );
  const M = [
    "That one happens every day, bless it. Perfectly mundane.",
    "A brave guess, but I’m afraid that is just Tuesday.",
    "Mundane, and a touch annoying, as the mundane so often is.",
    "Still quite ordinary. Take your time and look again.",
  ];
  let k = 0;
  $$("#ml button").forEach(
    (b) =>
      (b.onclick = () => {
        const o = "odd" in b.dataset;
        b.className = o ? "ok" : "no";
        $("#mr").textContent = o
          ? "There it is! You caught it because you knew the rest by heart. Now go and see whether somebody set the timer on that kettle."
          : M[k++ % 4];
      }),
  );
  const C = $$("#cg button");
  C.forEach((b) => (b.onclick = () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") != "true")));
  $("#cv").onclick = () => {
    const p = C.map((b, i) => (b.getAttribute("aria-pressed") == "true" ? i : -1)).filter((i) => i >= 0);
    $("#cr").textContent = !p.length
      ? "None at all? Then tonight they are simply moths, and that is a perfectly respectable answer."
      : p.length == 9
        ? "All nine of them? Off to bed with you, and ask me again in the morning."
        : p.length == 1 && p[0] == 4
          ? "The one wearing her glasses. Tell me, what did your gut say before your brain came downstairs?"
          : p.includes(4)
            ? "One of those is certainly wearing her glasses. Have another look at the rest."
            : "Perhaps. Does it always call at this hour? If so, you may only have met the mundane.";
  };
  const I = $$("#cs input");
  I.forEach(
    (b) =>
      (b.onchange = () => {
        const p = I.filter((x) => x.checked);
        $("#co").textContent =
          p.length +
          " of 8 detected. " +
          (!p.length
            ? "Have you tried turning yourself off and on again?"
            : p.length == 8
              ? "You must be tired. Go touch some grass, barefoot."
              : p.length == 1
                ? "Practise with " + p[0].value.toLowerCase() + " first, since the two of you already get along."
                : "Practise with the one you trust the most, and let the others catch up in their own time.");
      }),
  );
  const q = $$("#ql input"),
    say = () => {
      const c = q.filter((x) => x.checked).length;
      $("#qr").textContent = !c
        ? "Begin with whichever one tempts you. There is no order, and nobody is holding a stopwatch."
        : c == 6
          ? "All six! Lola is telling everyone at church about you."
          : c + " of 6 done, and done well. This page remembers you, so wander back whenever you like.";
    };
  let sv = [];
  try {
    sv = JSON.parse(localStorage.getItem("grimmoire-quests") || "[]");
  } catch (e) {}
  q.forEach((b, i) => {
    b.checked = !!sv[i];
    b.onchange = () => {
      say();
      try {
        localStorage.setItem("grimmoire-quests", JSON.stringify(q.map((x) => x.checked)));
      } catch (e) {}
    };
  });
  say();
}
