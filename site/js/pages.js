// ---------- little machines inside each era ----------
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
  const WIN = [
    "There it is! You caught it because you knew the rest by heart. Now go and see whether somebody set the timer on that kettle.",
    "Yes! Say hi, politely, and ask what she needs. Then check nobody borrowed your neighbour’s perfume.",
    "Yes! That is a very committed butterfly. Give it a nod, then go write it down before you forget.",
  ];
  let k = 0;
  $$(".ml").forEach((list, i) =>
    list.querySelectorAll("button").forEach(
      (b) =>
        (b.onclick = () => {
          const o = "odd" in b.dataset;
          b.className = o ? "ok" : "no";
          $$(".mr")[i].textContent = o ? WIN[i] : M[k++ % 4];
        }),
    ),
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
        ? "Begin with whatever one tempts you. There is no order, and no one is timing you. You are allowed to move at your own pace."
        : c == 7
          ? "All seven! Lola is telling everyone at church about you."
          : c + " of 7 done, and done well. This page remembers you, so wander back whenever you like.";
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
