// ---------- standing in it ----------
const mq = matchMedia("(prefers-reduced-motion: reduce)"),
  REST = -0.1;
let calm = mq.matches,
  scene = "room",
  ch = 0,
  yaw = 0,
  pitch = REST,
  vy = 0,
  vp = 0,
  aim = null,
  E = [0, 0, 0],
  T = 0,
  last = 0,
  still = false,
  green = 0,
  greenT = 0,
  raf = 0,
  intro = -1,
  gate = 0,
  zp = 0,
  cam = null,
  up = 0,
  fl = 0,
  ox = 0.5,
  oy = 0.46,
  warm = 0,
  reading = false,
  lx = -999,
  ly = -999,
  tx = -999,
  ty = -999,
  held = 0,
  slow = 0,
  nf = 0;
const smooth = (a, b, x) => {
    x = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  },
  mix = (a, b, x) => a + (b - a) * x,
  quiet = () => calm || still || !ok;
const foc = () => H / 2 / Math.tan(((W > H ? 66 : 70) * Math.PI) / 360);
function look(a, p) {
  if (a == null) return;
  let d = (a - yaw) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  vy = vp = 0;
  if (quiet()) {
    yaw += d;
    pitch = p;
    aim = null;
  } else aim = [yaw + d, p];
  kick();
}
function flood(e, then, w = 0) {
  menu(false);
  if (quiet()) {
    then && then();
    kick();
    return;
  }
  const r = e && e.getBoundingClientRect();
  ox = r ? Math.max(0, Math.min(1, (r.left + r.width / 2) / W)) : 0.5;
  oy = r ? Math.max(0, Math.min(1, (r.top + r.height / 2) / H)) : 0.46;
  warm = w;
  fl = performance.now();
  then && setTimeout(then, 480);
  kick();
}
function setUI() {
  const c = scene == "ch";
  $("#stage").hidden = !c;
  body.classList.toggle("incha", c);
  $("#room").hidden = c;
  $("#hexes").hidden = scene == "back";
  $("#backroom").hidden = scene != "back";
  for (const n of $$("#menu button,#menu a")) n.tabIndex = 0;
  kick();
}
let from = null;
function openCh(i, e) {
  from = e;
  flood(e, () => {
    ch = i;
    scene = "ch";
    scr.forEach((s, k) => s.classList.toggle("on", s.id == "s" + i));
    setUI();
    const h = $("#s" + i).querySelector("h2");
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  });
}
function closeCh() {
  flood($("#back"), () => {
    scene = "room";
    setUI();
    from && from.focus({ preventScroll: true });
  });
}
$("#back").onclick = closeCh;
const opens = (b, d, h, x, n, to) => {
  const D = $(d);
  $(b).onclick = (e) =>
    flood(e.target, () => {
      reading = true;
      D.showModal();
      D.scrollTop = 0;
      $(h).focus();
    });
  $(x).onclick = () => D.close();
  D.addEventListener("close", () => {
    reading = false;
    kick();
  });
  $(n).onclick = () => {
    D.close();
    const it = items.find((i) => i.ch == to);
    look(it.a, REST);
    openCh(to, it.e);
  };
};
opens("#db", "#def", "#wh", "#dc", "#dn", 17);
opens("#hb", "#how", "#hh", "#hc", "#hn", 13);
$("#dq").onclick = closeCh;
$$(".quit").forEach((b) => (b.onclick = closeCh));
// q also shuts a full chapter that is open over the top
$$("dialog.rd").forEach((d) => d.addEventListener("keydown", (e) => e.key == "q" && d.close()));
// the secret at the top of the dome
function climb() {
  look(yaw, 1.5707);
  const go = () =>
    flood(
      sky,
      () => {
        scene = "back";
        up = 0;
        yaw = 0;
        pitch = -0.02;
        aim = null;
        vy = vp = 0;
        setUI();
        $("#b200").focus({ preventScroll: true });
      },
      1,
    );
  if (quiet()) go();
  else {
    up = performance.now();
    setTimeout(go, 900);
  }
}
$("#b200").onclick = () =>
  flood($("#b200"), () => {
    scene = "room";
    yaw = 0;
    pitch = REST;
    setUI();
    $("#mb").focus();
  });
$("#w200-x").onclick = () => $("#b200").click();
// the 404 door: a page that cannot be found, with a way back or a way further in
const notFound = $("#nf"),
  behind = [$("#bar"), $("#backroom"), $("#tl"), $("#tr"), $("#hint")];
function openNF() {
  notFound.hidden = false;
  for (const e of behind) e.inert = true;
  $("#nf-lobby").focus({ preventScroll: true });
  kick();
}
function closeNF() {
  notFound.hidden = true;
  for (const e of behind) e.inert = false;
  if (location.search.includes("lost")) history.replaceState(null, "", location.pathname);
  kick();
}
$("#b404").onclick = openNF;
$("#nf-ex").onclick = () => {
  closeNF();
  $("#b404").focus({ preventScroll: true });
};
$("#nf-x").onclick = () => $("#nf-ex").click();
$("#nf-lobby").onclick = () => {
  closeNF();
  $("#b200").click();
};
notFound.addEventListener("keydown", (e) => {
  if (e.key == "Escape") $("#nf-ex").click();
  if (e.key != "Tab") return;
  // two buttons: Tab and Shift+Tab both move to the other one, so focus never leaves the modal
  e.preventDefault();
  ($("#nf-lobby") == document.activeElement ? $("#nf-ex") : $("#nf-lobby")).focus();
});
// a real missing page (404.html sends you here): the back room opens with the modal already up
function lost() {
  intro = -1;
  gate = 0;
  $("#gate").hidden = true;
  $("#skip").hidden = true;
  body.classList.remove("intro");
  scene = "back";
  yaw = 0;
  pitch = -0.02;
  aim = null;
  vy = vp = 0;
  setUI();
  openNF();
}

// the opening
const IN = 7.8;
function start() {
  if (scene != "room") {
    scene = "room";
    setUI();
  }
  menu(false);
  if (quiet()) {
    finish();
    if (ok) play(jolt);
    return;
  }
  intro = 0;
  yaw = 0;
  aim = null;
  body.classList.add("intro");
  $("#skip").hidden = false;
  $("#gate").hidden = true;
  gate = 0;
  $("#big").className = "";
  play(ritual);
  kick();
}
// it appears dark, and waits. browsers only allow sound after a touch, so the touch is what lights it
function wait() {
  if (quiet()) {
    finish();
    return;
  }
  intro = 0;
  gate = performance.now();
  yaw = 0;
  body.classList.add("intro");
  $("#skip").hidden = true;
  $("#gate").hidden = false;
  kick();
}
const light = (v) => {
  setSound(v);
  const f = $("#gate").contains(document.activeElement);
  start();
  if (f) $("#skip").focus({ preventScroll: true });
};
$("#g1").onclick = () => light(true);
$("#g0").onclick = () => light(false);
$("#rain").addEventListener("click", () => {
  if (gate) light(true);
});
$("#snd").onclick = () => {
  setSound(!sound);
  if (sound) play(jolt);
};
function finish() {
  const f = document.activeElement == $("#skip") || $("#gate").contains(document.activeElement);
  intro = -1;
  gate = 0;
  $("#gate").hidden = true;
  yaw = 0;
  pitch = REST;
  body.classList.remove("intro");
  $("#skip").hidden = true;
  $("#big").className = $("#big").className == "on" ? "off" : "";
  if (f) $("#mb").focus();
  kick();
}
$("#skip").onclick = () => {
  hush();
  finish();
};
$("#again").onclick = start;
function put(e, p, k, wd, R, U, Fw, f, vis) {
  const v = [p[0] - E[0], p[1] - E[1], p[2] - E[2]],
    z = v[0] * Fw[0] + v[1] * Fw[1] + v[2] * Fw[2],
    on = z > 0.2;
  const x = W / 2 + (f * (v[0] * R[0] + v[1] * R[1] + v[2] * R[2])) / z,
    y = H / 2 - (f * (v[0] * U[0] + v[1] * U[1] + v[2] * U[2])) / z,
    s = k ? (k * f) / z / wd : 1;
  e.style.transform = on
    ? `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`
    : "translate(-9999px,0)";
}
// lays a label flat on its piece of wall, so it leans and shrinks with the hexagon it belongs to
function lay(e, { a, p }, R, U, Fw, f) {
  const k = HW / 300,
    dot = (m, v) => m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    at = [p[0] - E[0], p[1] - E[1], p[2] - E[2]],
    right = [Math.cos(a) * k, 0, Math.sin(a) * k],
    down = [0, -k, 0],
    z = dot(Fw, at);
  // past the edge of sight a projection folds over itself, so those wait off stage
  if (z < 0.3) return void (e.style.transform = "translate(-9999px,0)");
  const col = (v) => {
    const w = dot(Fw, v) / z;
    return [(f * dot(R, v)) / z + (W / 2) * w, (-f * dot(U, v)) / z + (H / 2) * w, 0, w];
  };
  e.style.transform = `matrix3d(${[...col(right), ...col(down), 0, 0, 1, 0, ...col(at)].map((n) => n.toFixed(7)).join()})`;
}
function frame(now) {
  raf = 0;
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  // if the phone struggles, draw fewer pixels
  if (now - last < 200 && !quiet()) {
    slow = slow * 0.95 + (now - last) * 0.05;
    if (++nf > 70 && slow > 30 && Q > 0.5) {
      Q *= 0.8;
      nf = 0;
      W = 0;
      size();
    }
  }
  last = now;
  if (!quiet() && !reading) T += dt;
  if (aim) {
    const e = 1 - Math.exp(-dt * 5);
    yaw += (aim[0] - yaw) * e;
    pitch += (aim[1] - pitch) * e;
    if (Math.abs(aim[0] - yaw) + Math.abs(aim[1] - pitch) < 0.002) aim = null;
  } else if (!drag) {
    yaw += vy * dt;
    pitch += vp * dt;
    const q = Math.exp(-dt * 3.4);
    vy *= q;
    vp *= q;
    if (Math.abs(vy) + Math.abs(vp) < 0.004) vy = vp = 0;
  }
  const lim = scene == "back" ? 0.7 : 1.5707;
  pitch = Math.max(-1.25, Math.min(lim, pitch));
  if (scene == "back") pitch = Math.max(-0.6, pitch);
  let f = foc(),
    rv = 1,
    lit = 1,
    fla = 0,
    ya = yaw,
    pi = pitch;
  const sw = quiet() ? 0 : 1;
  E = [Math.sin(T * 0.23) * 0.025 * sw, Math.sin(T * 0.41) * 0.012 * sw, Math.cos(T * 0.19) * 0.025 * sw];
  let gho = 0,
    zap = 0;
  if (intro >= 0) {
    if (!gate) intro += dt;
    else gho = smooth(0, 1500, now - gate) * (0.86 + 0.14 * Math.sin(T * 1.6));
    if (!gate) gho = 0.86 * (1 - smooth(3, 3.6, intro));
    const t = intro,
      h0 = (f * 0.94) / (0.46 * Math.min(W, H)) + FLOOR;
    lit = gate ? 0 : Math.max(0, Math.min(1, (t - 0.1) / 3)) * 0.999 + 0.001;
    if (t >= 3.1) lit = 1;
    fla = smooth(2.9, 3.4, t) * (1 - smooth(3.6, 5.8, t));
    const back = smooth(3.5, 5.0, t),
      tilt = smooth(4.7, 7.1, t);
    E = [0, mix(mix(h0, h0 + 0.5 + h0 * 0.35, back), 0, smooth(4.6, 6.7, t)), 0];
    pi = mix(-1.5707, REST, tilt);
    rv = smooth(5.1, 7.7, t);
    ya = 0;
    const b = $("#big");
    if (t > 2.95 && t < 4.6 && b.className != "on") b.className = "on";
    if (t > 4.6 && b.className == "on") b.className = "off";
    if (t >= IN) finish();
  }
  if (intro >= 0 && !gate) zap = smooth(2.85, 3.2, intro) * (1 - smooth(4.8, 6.2, intro));
  if (zp) {
    const z = (now - zp) / 1000;
    zap = Math.max(zap, smooth(0.05, 0.2, z) * (1 - smooth(1.3, 2.3, z)));
    fla = Math.max(fla, 0.55 * smooth(0.05, 0.2, z) * (1 - smooth(0.3, 1.5, z)));
    if (z > 2.4) zp = 0;
  }
  if (up) {
    const k = smooth(250, 1150, now - up);
    E[1] += k * 1.35;
  }
  const cy = Math.cos(ya),
    sy = Math.sin(ya),
    cp = Math.cos(pi),
    sp = Math.sin(pi),
    R = [cy, 0, sy],
    U = [-sy * sp, cp, cy * sp],
    Fw = [sy * cp, sp, -cy * cp];
  cam = { R, U, Fw, f };
  const ft = (now - fl) / 1000;
  let c = 0;
  if (fl) {
    c = Math.max(0, ft < 0.48 ? ft / 0.48 : Math.min(1, (1.35 - ft) / 0.75));
    if (ft >= 1.35) {
      fl = 0;
      c = 0;
    }
  }
  root.style.setProperty("--g", (quiet() ? 0 : Math.min(1, c * 1.4)).toFixed(3));
  green += Math.max(-0.7 * dt, Math.min(0.7 * dt, greenT - green));
  if (quiet()) green = greenT;
  if (scene == "room")
    for (const it of items) {
      if (it.sky) put(it.e, it.p, HW * 0.8, 300, R, U, Fw, f);
      else lay(it.e, it, R, U, Fw, f);
    }
  else if (scene == "back") {
    put($("#b404"), [-0.56, 0.6, -2.55], 0, 1, R, U, Fw, f);
    put($("#win200"), [1.6, -0.5, -2.55], 0, 1, R, U, Fw, f);
  }
  if (ok) {
    const base = (G, p) => {
      const gl = G.gl,
        u = p.u;
      gl.useProgram(p.p);
      gl.uniform2f(u.W, W, H);
      gl.uniform1f(u.D, D);
      gl.uniform1f(u.T, T);
      gl.uniform1f(u.flip, green);
    };
    const g = A.gl;
    if (scene == "ch") {
      if (now > held) tx = ty = -999;
      if (tx < -900) lx = -999;
      else if (lx < -900) {
        lx = tx;
        ly = ty;
      } else {
        const e = 1 - Math.exp(-dt * 9);
        lx += (tx - lx) * e;
        ly += (ty - ly) * e;
      }
      const p = PR.rain;
      base(A, p);
      g.uniform1f(p.u.sp, ch + (quiet() ? 0 : Math.min(1, fl ? ft / 1.35 : 1) * 0.4));
      g.uniform3f(p.u.P, lx, ly, ch % 2 ? W * 0.25 : W * 0.76);
      g.uniform1f(p.u.show, W > 820 ? 1 : 0.8);
      g.activeTexture(g.TEXTURE2);
      g.bindTexture(g.TEXTURE_2D, masks[ch] || null);
    } else {
      const p = PR[scene];
      base(A, p);
      g.uniform3fv(p.u.E, scene == "back" ? [E[0] * 2, E[1] * 2, E[2] * 2] : E);
      g.uniform3fv(p.u.ax, R);
      g.uniform3fv(p.u.ay, U);
      g.uniform3fv(p.u.az, Fw);
      g.uniform1f(p.u.foc, f);
      if (scene == "room") {
        g.uniform1f(p.u.rv, rv);
        g.uniform1f(p.u.lit, lit);
        g.uniform1f(p.u.fla, fla);
        g.uniform1f(p.u.hov, hov);
        g.uniform1f(p.u.gho, gho);
        g.uniform1f(p.u.zap, zap);
      }
    }
    g.drawArrays(g.TRIANGLES, 0, 3);
    const h = PR.hex;
    base(B, h);
    B.gl.uniform1f(h.u.c, c);
    B.gl.uniform1f(h.u.seed, ch + 3);
    B.gl.uniform1f(h.u.warm, warm);
    B.gl.uniform2f(h.u.O, ox, oy);
    B.gl.drawArrays(B.gl.TRIANGLES, 0, 3);
  }
  if (!document.hidden && ((!quiet() && !reading) || fl || aim || vy || vp || drag || zp || intro >= 0)) kick();
}
function kick() {
  raf || (raf = requestAnimationFrame(frame));
}
// a focused hexagon turns to you; the browser must not scroll the room to it as well
$("#room").addEventListener("scroll", (e) => {
  e.target.scrollTop = e.target.scrollLeft = 0;
});
// drag, wheel, keys, arrows
let drag = null,
  moved = false;
const rm = $("#room");
rm.addEventListener("pointerdown", (e) => {
  if (e.button || e.target.closest(".turn") || !ok) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: e.timeStamp };
  moved = false;
  aim = null;
  vy = vp = 0;
  kick();
});
addEventListener("pointermove", (e) => {
  tx = e.clientX;
  ty = e.clientY;
  held = performance.now() + 2600;
  if (!drag || e.pointerId != drag.id) return;
  if (!moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 7) {
    moved = true;
    rm.classList.add("drag");
    $("#hint").hidden = true;
  }
  if (!moved) return;
  const k = 1 / foc(),
    dx = (e.clientX - drag.x) * k,
    dy = (e.clientY - drag.y) * k,
    dt = Math.max(0.004, (e.timeStamp - drag.t) / 1000);
  yaw -= dx;
  pitch += dy;
  vy = vy * 0.6 - (dx / dt) * 0.4;
  vp = vp * 0.6 + (dy / dt) * 0.4;
  drag.x = e.clientX;
  drag.y = e.clientY;
  drag.t = e.timeStamp;
  kick();
});
const drop = (e) => {
  if (!drag || e.pointerId != drag.id) return;
  if (e.timeStamp - drag.t > 90 || calm) vy = vp = 0;
  vy = Math.max(-3, Math.min(3, vy));
  vp = Math.max(-3, Math.min(3, vp));
  drag = null;
  rm.classList.remove("drag");
  kick();
};
addEventListener("pointerup", drop);
addEventListener("pointercancel", drop);
rm.addEventListener(
  "click",
  (e) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  },
  true,
);
rm.addEventListener("click", (e) => {
  // hands on the circle
  if (scene != "room" || intro >= 0 || !cam || e.target.closest(".w,.turn")) return;
  const x = (e.clientX - W / 2) / cam.f,
    y = (H / 2 - e.clientY) / cam.f,
    d = [0, 1, 2].map((i) => cam.Fw[i] + cam.R[i] * x + cam.U[i] * y);
  if (d[1] > -0.01) return;
  const k = (FLOOR - E[1]) / d[1];
  if (Math.hypot(E[0] + d[0] * k, E[2] + d[2] * k) > 0.94) return;
  play(jolt);
  if (!quiet()) {
    zp = performance.now();
    kick();
  }
});
rm.addEventListener("dragstart", (e) => e.preventDefault());
rm.addEventListener(
  "wheel",
  (e) => {
    if (!ok || e.ctrlKey) return;
    e.preventDefault();
    aim = null;
    yaw += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.0014;
    $("#hint").hidden = true;
    kick();
  },
  { passive: false },
);
const turn = (n) => {
  $("#hint").hidden = true;
  look((Math.round((aim ? aim[0] : yaw) / HW) + n) * HW, aim ? aim[1] : pitch);
};
$("#tl").onclick = () => turn(-1);
$("#tr").onclick = () => turn(1);
addEventListener("keydown", (e) => {
  if ($("dialog[open]")) return;
  if (e.key == "q" && scene == "ch") {
    closeCh();
    return;
  }
  if (e.key == "Escape") {
    if (!$("#menu").hidden) {
      menu(false);
      $("#mb").focus();
    } else if (scene == "ch") closeCh();
    else if (scene == "back") $("#b200").click();
    else if (intro >= 0) {
      hush();
      finish();
    }
    return;
  }
  if (scene == "ch" || intro >= 0 || !$("#menu").hidden || !ok) return;
  const p = aim ? aim[1] : pitch,
    a = aim ? aim[0] : yaw;
  if (e.key == "ArrowLeft") turn(-1);
  else if (e.key == "ArrowRight") turn(1);
  else if (e.key == "ArrowUp") look(a, Math.min(1.5707, p + 0.42));
  else if (e.key == "ArrowDown") look(a, Math.max(-1.25, p - 0.42));
  else return;
  e.preventDefault();
});
addEventListener("resize", size);
mq.addEventListener("change", () => {
  calm = mq.matches;
  if (calm && intro >= 0) finish();
  kick();
});
document.addEventListener("visibilitychange", kick);
const menu = (o) => {
  $("#menu").hidden = !o;
  $("#mb").setAttribute("aria-expanded", o);
};
$("#mb").onclick = () => menu($("#menu").hidden);
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#menu,#mb")) menu(false);
});
$("#pb").onclick = () => {
  still = !still;
  root.classList.toggle("still", still);
  $("#pb").setAttribute("aria-pressed", still);
  $("#pb").textContent = still ? "Play" : "Pause";
  if (still) hush();
  kick();
};
// the other secret: Konami, or tap the title seven times, and it goes green
const wick = () => {
    greenT = greenT ? 0 : 1;
    kick();
  },
  KK = "ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a".split(",");
let ki = 0,
  tp = 0,
  tt = 0;
addEventListener("keydown", (e) => {
  ki = e.key.toLowerCase() == KK[ki].toLowerCase() ? ki + 1 : e.key == KK[0] ? 1 : 0;
  if (ki == KK.length) {
    ki = 0;
    wick();
  }
});
$("#t").addEventListener("click", () => {
  const n = performance.now();
  tp = n - tt < 900 ? tp + 1 : 1;
  tt = n;
  if (tp == 7) {
    tp = 0;
    wick();
  }
});
if (!ok) {
  root.classList.add("nogl");
  finish();
} else {
  size();
  (async () => {
    await Promise.race([
      document.fonts ? document.fonts.load("46px VT323").then(() => document.fonts.load('46px "Jacquard 24"')) : 0,
      new Promise((r) => setTimeout(r, 2500)),
    ]).catch(() => {});
    await assets();
    const pic = pictures().then((c) => {
      tex(A, 3, c);
      kick();
    });
    await Promise.race([pic, new Promise((r) => setTimeout(r, 2500))]);
    if (location.search.includes("lost")) lost();
    else wait();
  })();
  A.cv.addEventListener("webglcontextrestored", () => location.reload());
}
