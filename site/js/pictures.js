// ---------- WebGL ----------
const ctx = (cv, o) => {
  const gl = cv.getContext("webgl", o);
  if (!gl) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  return { gl, cv };
};
const prog = (G, src) => {
  const gl = G.gl,
    mk = (t, s) => {
      const h = gl.createShader(t);
      gl.shaderSource(h, s);
      gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h));
      return h;
    },
    p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, VS));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, src));
  gl.bindAttribLocation(p, 0, "a");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(p);
  const u = new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(p, n))) });
  for (const [n, i] of [
    ["gx", 0],
    ["tx", 1],
    ["ma", 2],
    ["at", 3],
    ["ci", 4],
    ["sl", 5],
    ["tm", 6],
  ])
    gl.uniform1i(u[n], i);
  return { p, u };
};
const tex = (G, unit, src, o = {}) => {
  const gl = G.gl,
    t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  if (src instanceof Uint8Array)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, o.w, o.h, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, src);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  const f = o.near ? gl.NEAREST : gl.LINEAR;
  if (o.mip) {
    gl.generateMipmap(gl.TEXTURE_2D);
    const x = gl.getExtension("EXT_texture_filter_anisotropic");
    x && gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : f);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
  for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
  return t;
};
const A = ctx($("#rain"), { alpha: false, antialias: false }),
  B = A && ctx($("#hex"), { alpha: true, premultipliedAlpha: true, antialias: false });
const PR = B ? { room: prog(A, FS.room), back: prog(A, FS.back), rain: prog(A, FS.rain), hex: prog(B, FS.hex) } : {},
  ok = !!(PR.room && PR.back && PR.rain && PR.hex);
const codes = new Uint8Array(4096);
for (let i = 0; i < 4096; i++) codes[i] = BOOK.charCodeAt(i % BOOK.length);
function atlas() {
  const c = document.createElement("canvas");
  c.width = 16 * 32;
  c.height = 6 * 48;
  const g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#fff";
  g.font = "46px VT323,ui-monospace,Menlo,monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let i = 0; i < 95; i++) g.fillText(String.fromCharCode(32 + i), (i % 16) * 32 + 16, ((i / 16) | 0) * 48 + 25);
  return c;
}
const MORE = [
  (g) => {
    F(g, ci(0, -0.1, 0.62));
    F(g, ci(0.2, -0.24, 0.52), "#000");
    L(g, "M-.9,.5C-.6,.1 -.4,.95 0,.62C.4,.3 .5,.9 .86,.42", 0.13);
    F(g, "M.74,.5L.98,.2L.92,.52Z");
    F(g, ci(0.86, 0.36, 0.03), "#000");
  },
  (g) => {
    const B = [
      [-0.66, 0.5, 1.3, 0.26, "#fff"],
      [-0.52, 0.22, 1.14, 0.26, "#aaa"],
      [-0.7, -0.06, 1.22, 0.26, "#ddd"],
    ];
    for (const [x, y, w, h, c] of B) {
      F(g, `M${x},${y}h${w}v${h}h${-w}Z`, c);
      F(g, `M${x + w - 0.16},${y + 0.05}h.1v${h - 0.1}h-.1Z`, "#000");
    }
    F(g, "M-.08,-.12C.2,-.3 .1,-.5 0,-.74C-.12,-.5 -.3,-.32 -.08,-.12Z");
  },
  (g) => {
    for (const [r, c] of [
      [-0.42, "#888"],
      [0.42, "#bbb"],
      [0, "#fff"],
    ]) {
      g.save();
      g.translate(0, 0.62);
      g.rotate(r);
      F(g, "M-.36,-1.36H.36V-.2H-.36Z", "#000");
      F(g, "M-.32,-1.32H.32V-.24H-.32Z", c);
      if (!r) {
        F(g, hx(0.21, 0, -0.78), "#000");
        F(g, hx(0.1, 0, -0.78));
      }
      g.restore();
    }
  },
  (g) => {
    for (const [x, y, s] of [
      [-0.56, 0.3, 0.8],
      [0.56, 0.3, 0.8],
      [0, 0.42, 1.05],
    ]) {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      F(g, "M-.44,.2Q0,.02 .44,.2Q0,.4 -.44,.2Z", "#000");
      L(g, "M-.44,.2Q0,.02 .44,.2Q0,.4 -.44,.2Z", 0.05);
      F(g, "M-.25,.16Q-.12,-.3 .02,-.86Q.16,-.7 .3,-.72Q.14,-.5 .25,.16Q0,.28 -.25,.16Z");
      g.restore();
    }
  },
  (g) => {
    for (const [x, y, k, c] of [
      [-0.56, 0.12, 0.78, "#999"],
      [0.56, 0.12, 0.78, "#999"],
      [0, 0, 1.05, "#fff"],
    ]) {
      g.save();
      g.translate(x, y);
      g.scale(k, k);
      L(g, hx(0.36, 0, -0.42), 0.05, c);
      F(g, "M-.46,.86Q-.5,.02 0,-.06Q.5,.02 .46,.86Z", "#000");
      F(g, "M-.4,.82Q-.44,.06 0,0Q.44,.06 .4,.82Z", c);
      F(g, "M0,-.72Q.23,-.7 .2,-.36Q.14,-.12 0,-.1Q-.14,-.12 -.2,-.36Q-.23,-.7 0,-.72Z", c);
      g.restore();
    }
  },
  (g) => {
    F(g, "M-.62,-.86H.6V.72H-.62Z", "#777");
    F(g, "M-.46,-.86H.6V.72H-.46Z");
    F(g, ci(0.06, -0.1, 0.36), "#000");
    F(g, ci(0.2, -0.18, 0.29));
    L(g, "M-.34,-.74H.48V.6H-.34Z", 0.03, "#000");
    F(g, "M.5,-.2H.8V.04H.5Z", "#000");
    F(g, "M.54,-.16H.76V0H.54Z");
    F(g, "M-.62,.76H.6V.84H-.62Z", "#aaa");
  },
  (g) => {
    F(g, "M0,-.9L.68,-.66V-.06Q.62,.52 0,.86Q-.62,.52 -.68,-.06V-.66Z", "#999");
    F(g, "M0,-.78L.57,-.58V-.06Q.52,.43 0,.73Q-.52,.43 -.57,-.06V-.58Z");
    F(g, hx(0.21, 0, -0.16), "#000");
    F(g, "M-.1,-.06H.1L.17,.34H-.17Z", "#000");
  },
  (g) => {
    F(g, "M-.6,-.2H.4V.44Q.4,.68 .16,.68H-.36Q-.6,.68 -.6,.44Z");
    L(g, "M.4,-.06H.6Q.74,-.06 .74,.1V.18Q.74,.36 .56,.36H.4", 0.1);
    L(
      g,
      "M-.36,-.34Q-.24,-.48 -.36,-.62T-.36,-.88M-.1,-.34Q.02,-.48 -.1,-.62T-.1,-.88M.16,-.34Q.28,-.48 .16,-.62T.16,-.88",
      0.06,
      "#bbb",
    );
    L(g, "M-.8,.82H.62", 0.07);
  },
  (g) => {
    F(g, "M0,-.34Q-.5,-.5 -.98,-.02Q-.86,.36 -.04,.2ZM0,-.34Q.5,-.5 .98,-.02Q.86,.36 .04,.2Z");
    F(g, "M-.04,.12Q-.62,.2 -.48,.68Q-.2,.8 0,.3ZM.04,.12Q.62,.2 .48,.68Q.2,.8 0,.3Z", "#bbb");
    for (const x of [-0.55, 0.55]) {
      F(g, hx(0.15, x, -0.06), "#000");
      F(g, hx(0.07, x, -0.06));
    }
    F(g, "M0,-.5Q.26,-.4 .19,.22L0,.74L-.19,.22Q-.26,-.4 0,-.5Z", "#000");
    F(g, "M0,-.44Q.2,-.34 .14,.2L0,.64L-.14,.2Q-.2,-.34 0,-.44Z");
    L(
      g,
      "M-.05,-.46Q-.12,-.74 -.42,-.82M.05,-.46Q.12,-.74 .42,-.82M-.18,-.66L-.28,-.56M-.3,-.76L-.4,-.64M.18,-.66L.28,-.56M.3,-.76L.4,-.64",
      0.05,
    );
  },
  (g) => {
    F(g, hx(0.34));
    F(g, hx(0.2), "#000");
    F(g, hx(0.1));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU,
        s = Math.sin(a),
        c = -Math.cos(a);
      L(g, `M${s * 0.42},${c * 0.42}L${s * 0.66},${c * 0.66}`, 0.05, "#ccc");
      F(g, hx(0.125, s * 0.8, c * 0.8));
    }
  },
  (g) => {
    F(g, "M-.2,-.92H.2L.12,.28H-.12Z");
    F(g, hx(0.19, 0, 0.62));
    L(g, "M-.62,.9H-.36M.36,.9H.62M-.72,-.3L-.5,-.2M.72,-.3L.5,-.2M-.62,-.8L-.42,-.62M.62,-.8L.42,-.62", 0.055, "#aaa");
  },
];
// pictures the digits light up as (white on black, unit space -1..1)
const F = (g, p, c = "#fff") => {
    g.fillStyle = c;
    g.fill(new Path2D(p));
  },
  L = (g, p, w = 0.03, c = "#fff") => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = "round";
    g.stroke(new Path2D(p));
  },
  hx = (r, x = 0, y = 0) => {
    let s = "";
    for (let i = 0; i < 6; i++)
      s +=
        (i ? "L" : "M") +
        (x + Math.sin((i * TAU) / 6) * r).toFixed(3) +
        "," +
        (y - Math.cos((i * TAU) / 6) * r).toFixed(3);
    return s + "Z";
  },
  ci = (x, y, r) => `M${x - r},${y}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`;
const book = (g) => {
  F(g, "M0,.34Q-.36,.12 -.82,.24L-.72,-.2Q-.34,-.3 0,-.1Z", "#c8c8c8");
  F(g, "M0,.34Q.36,.12 .82,.24L.72,-.2Q.34,-.3 0,-.1Z", "#fff");
  L(g, "M0,-.1V.34M-.86,.3Q-.36,.2 0,.42Q.36,.2 .86,.3", 0.035);
  for (let i = 0; i < 4; i++) {
    L(
      g,
      `M-.62,${-0.1 + i * 0.085}Q-.32,${-0.17 + i * 0.085} -.1,${-0.02 + i * 0.085}M.62,${-0.1 + i * 0.085}Q.32,${-0.17 + i * 0.085} .1,${-0.02 + i * 0.085}`,
      0.03,
      "#000",
    );
  }
};
const PIC = [
  (g) => {
    L(g, hx(0.96), 0.03, "#999");
    L(g, hx(0.84), 0.012, "#777");
    book(g);
    F(g, hx(0.17, 0, -0.52));
    F(g, hx(0.1, 0, -0.52), "#000");
    for (const [x, y, r] of [
      [-0.34, -0.44, 0.05],
      [0.36, -0.5, 0.06],
      [-0.2, -0.74, 0.035],
      [0.22, -0.76, 0.04],
      [-0.5, -0.6, 0.03],
      [0.52, -0.7, 0.03],
    ])
      F(g, hx(r, x, y), "#ddd");
  },
  (g) => {
    for (const [x, h] of [
      [-0.5, 0.62],
      [0, 0.9],
      [0.5, 0.5],
    ]) {
      F(g, `M${x - 0.13},.8V${0.8 - h}H${x + 0.13}V.8Z`, "#aaa");
      F(
        g,
        `M${x},${0.36 - h}C${x + 0.16},${0.58 - h} ${x + 0.12},${0.74 - h} ${x},${0.74 - h}C${x - 0.12},${0.74 - h} ${x - 0.16},${0.58 - h} ${x},${0.36 - h}Z`,
      );
    }
    L(g, "M-.86,.86H.86", 0.07);
  },
  (g) => {
    for (let i = 0; i < 4; i++)
      F(g, `M${-0.92 + i * 0.17},${0.9 - i * 0.2}l.05,-.17H${0.87 - i * 0.17}l.05,.17Z`, i % 2 ? "#777" : "#bbb");
    F(g, "M-.3,.1V-.36L0,-.66L.3,-.36V.1Z");
    L(g, "M0,-.66V-.95M-.1,-.84H.1", 0.05);
    F(g, "M-.08,.1V-.1Q0,-.24 .08,-.1V.1Z", "#000");
  },
  (g) => {
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * TAU,
        r = i % 6 ? 0.035 : 0.062;
      F(g, ci(Math.sin(a) * 0.62, -0.24 - Math.cos(a) * 0.62, r), i % 6 ? "#ccc" : "#fff");
    }
    for (let i = 0; i < 3; i++) F(g, ci(0, 0.47 + i * 0.09, 0.034));
    L(g, "M0,.7V.98M-.1,.8H.1", 0.05);
  },
  (g) => {
    F(g, "M-.7,-.5H.7V.36H-.16L-.44,.7V.36H-.7Z");
    for (const x of [-0.34, 0, 0.34]) F(g, hx(0.09, x, -0.06), "#000");
  },
  (g) => {
    F(g, "M-.95,0Q0,-.86 .95,0Q0,.86 -.95,0Z", "#999");
    F(g, ci(0, 0, 0.4));
    F(g, hx(0.26), "#000");
    F(g, hx(0.13));
    L(g, "M0,-.62V-.94M-.42,-.52L-.6,-.8M.42,-.52L.6,-.8", 0.05);
  },
  (g) => {
    F(g, "M0,-.86C.66,-.86 .78,-.2 .52,.16L.42,.3V.66Q0,.8 -.42,.66V.3L-.52,.16C-.78,-.2 -.66,-.86 0,-.86Z");
    F(g, hx(0.2, -0.27, -0.06), "#000");
    F(g, hx(0.2, 0.27, -0.06), "#000");
    F(g, "M0,.14L.09,.32H-.09Z", "#000");
    L(g, "M-.2,.5V.74M0,.5V.78M.2,.5V.74", 0.035, "#000");
  },
  (g) => {
    F(g, "M-.95,.5Q0,.16 .95,.5Q0,.86 -.95,.5Z", "#bbb");
    F(g, "M-.46,.42Q-.2,-.3 .1,-.9Q.24,-.6 .52,-.52Q.28,-.44 .32,-.16L.5,.42Q0,.62 -.46,.42Z");
    L(g, "M-.44,.36Q0,.54 .47,.36", 0.1, "#000");
    L(g, hx(0.1, 0.02, 0.42), 0.035);
  },
];
PIC.length = 7;
PIC.push(...MORE);
// 18: How to Build Your Own Magic Circle
PIC.push((g) => {
  L(g, ci(0, 0, 0.9), 0.06);
  for (let i = 0; i < 6; i++) L(g, ci(Math.sin((i * TAU) / 6) * 0.4, -Math.cos((i * TAU) / 6) * 0.4, 0.4), 0.035);
  F(g, ci(0, 0, 0.14));
});
// 19: A Letter to My Reader
PIC.push((g) => {
  L(g, "M-.8,-.5H.8V.5H-.8Z", 0.08);
  L(g, "M-.8,-.5L0,.12L.8,-.5", 0.08);
});
// 20: Susstack vs Ingenuity
PIC.push((g) => {
  L(g, "M-.3,-.1V-.4C-.3,-.8 .3,-.8 .3,-.4V-.1", 0.09);
  F(g, "M-.5,-.1H.5V.65H-.5Z");
  F(g, ci(0, 0.22, 0.1), "#000");
});
// 21: Universe Release Notes, a download from above
PIC.push((g) => {
  F(g, "M-.16,-.85H.16V-.05H.45L0,.45L-.45,-.05H-.16Z");
  L(g, "M-.75,.35V.75H.75V.35", 0.1);
});
function mask(i) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, 512, 512);
  g.translate(256, 256);
  g.scale(246, 246);
  PIC[i](g);
  return c;
}

// the wall pictures, 6 by 6: chapters, then websites
const CW = 341,
  CH = 394;
async function pictures() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 2364;
  const g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, 2048, 2364);
  const cell = (i) => [((i % 6) * 2048) / 6, ((i / 6) | 0) * CH];
  for (let i = 1; i <= NCH; i++) {
    const [x, y] = cell(i - 1);
    g.save();
    g.beginPath();
    g.rect(x, y, CW, CH);
    g.clip();
    g.translate(x + CW / 2, y + CH * 0.33);
    g.scale(CW * 0.31, CW * 0.31);
    PIC[i](g);
    g.restore();
  }
  await Promise.all(
    SITES.map(async ([k], i) => {
      const m = new Image();
      m.src = ART[k];
      await m.decode();
      const [x, y] = cell(NCH + i);
      g.drawImage(m, x, y, 2048 / 6, CH);
    }),
  );
  return c;
}
// the circle, painted outside in. rim: "for ghouls gorls gays & theys. inspire + teach" in 8-bit ASCII, two rings.
// then the eight moon phases, the witch's knot, the angel numbers, the Seed of Life, six zodiac signs,
// and a sampaguita with Jupiter in its heart.
// two pictures come out. ci: red is the line, green its glow, blue says "gold". when: the moment each stroke is painted
function circle() {
  const n = 2048,
    U = 604; // units from the middle to the edge
  const canvas = (fill) => {
    const c = document.createElement("canvas");
    c.width = c.height = n;
    const g = c.getContext("2d");
    g.fillStyle = fill;
    g.fillRect(0, 0, n, n);
    return [c, g];
  };
  const [c, g] = canvas("#000"),
    [au, y] = canvas("#000"),
    [tm, w] = canvas("#fff");
  const base = new DOMMatrix().translate(n / 2, n / 2).scale(n / 2 / U);
  const END = 12.4; // the schedule below is in beats, out of this many
  const times = []; // [draw(extra), start], applied to the "when" picture latest first, so the earliest stroke wins
  const grey = (t) => {
    const v = Math.max(0, Math.min(255, Math.round((t / END) * 255)));
    return `rgb(${v},${v},${v})`;
  };
  const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
  // one shape: d, how it is transformed, line width, fill, gold or not, when it starts and how long it takes
  const put = (d, m, { lw = 0, fill, line = "#fff", gold, t = 0, dur = 0.5 }) => {
    const M = base.multiply(m),
      P = new Path2D(d);
    for (const [x, on] of [
      [g, true],
      [y, gold],
    ]) {
      x.setTransform(M);
      if (fill) {
        x.fillStyle = on || fill === "#000" ? fill : "#000";
        x.fill(P);
      }
      if (lw) {
        x.strokeStyle = on || line === "#000" ? line : "#000";
        x.lineWidth = lw;
        x.lineCap = x.lineJoin = "round";
        x.stroke(P);
      }
    }
    const runs = d.split(/(?=M)/).map((s) => {
      probe.setAttribute("d", s);
      const len = probe.getTotalLength(),
        k = Math.max(2, Math.ceil(len / 9));
      return Array.from({ length: k + 1 }, (_, i) => probe.getPointAtLength((len * i) / k));
    });
    const steps = runs.reduce((a, r) => a + r.length - 1, 0);
    times.push([
      t,
      (extra) => {
        w.setTransform(M);
        w.lineCap = "round";
        w.lineWidth = lw + extra;
        if (fill && fill !== "#000") {
          w.fillStyle = grey(t + dur);
          w.fill(P);
        }
        let i = steps;
        for (const r of runs.slice().reverse())
          for (let j = r.length - 1; j > 0; j--) {
            w.strokeStyle = grey(t + (dur * --i) / steps);
            w.beginPath();
            w.moveTo(r[j - 1].x, r[j - 1].y);
            w.lineTo(r[j].x, r[j].y);
            w.stroke();
          }
      },
    ]);
  };
  const I = new DOMMatrix();
  const circ = (x, y, r) => `M${x},${y - r}A${r},${r} 0 1 1 ${x},${y + r}A${r},${r} 0 1 1 ${x},${y - r}Z`;
  const at = (r, deg) => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)];
  const word = (s, m, size, t, dur) => {
    const M = base.multiply(m);
    g.setTransform(M);
    g.fillStyle = "#fff";
    g.font = size + "px VT323,monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(s, 0, size * 0.04);
    times.push([
      t,
      (extra) => {
        w.setTransform(M);
        w.fillStyle = grey(t + dur);
        w.fillRect(-(size * s.length + extra) / 4, -(size + extra) / 2, (size * s.length + extra) / 2, size + extra);
      },
    ]);
  };

  // the rim
  const SAY = "for ghouls gorls gays & theys. inspire + teach",
    half = Math.ceil(SAY.length / 2);
  [SAY.slice(0, half), SAY.slice(half)].forEach((part, k) => {
    const bits = [...part].map((q) => q.charCodeAt(0).toString(2).padStart(8, "0")).join(" ") + "  ";
    [...bits].forEach((q, i) => {
      if (q !== " ")
        word(q, I.rotate((i / bits.length) * 360).translate(0, -[570, 528][k]), 34, 0.3 + k * 0.5 + (2 * i) / bits.length, 0.1);
    });
  });
  put(circ(0, 0, 594), I, { lw: 4, t: 0, dur: 1.8 });
  put(circ(0, 0, 504), I, { lw: 4, t: 0.4, dur: 1.8 });

  // the witch's knot: a binding ring and four loops, each a double cord
  const cord = (d, m, t, dur) => {
    put(d, m, { lw: 22, line: "#000", t, dur });
    put(d, m, { lw: 12, gold: true, t, dur });
    put(d, m, { lw: 4, line: "#000", t, dur });
  };
  cord(circ(0, 0, 408), I, 2.4, 1.6);
  [0, 90, 180, 270].forEach((a, i) =>
    cord("M0,0C150,-150 120,-380 0,-492C-120,-380 -150,-150 0,0Z", I.rotate(a), 3.4 + i * 0.35, 1.2),
  );

  // eight moons, new at the top right and waxing clockwise
  for (let i = 0; i < 8; i++) {
    const [x, yy] = at(474, i * 45 + 22.5),
      r = 23,
      t = 4.9 + i * 0.13;
    put(circ(x, yy, r), I, { lw: 3, fill: "#000", t });
    if (!i) continue;
    const k = i / 8,
      wax = k <= 0.5,
      q = wax ? k * 2 : (1 - k) * 2,
      e = Math.max(0.01, r * Math.abs(1 - 2 * q)),
      side = wax ? 1 : 0,
      sw = q > 0.5 ? 1 : 0;
    put(`M${x},${yy - r}A${r},${r} 0 0 ${side} ${x},${yy + r}A${e},${r} 0 0 ${sw === side ? 1 : 0} ${x},${yy - r}Z`, I, {
      fill: "#fff",
      gold: true,
      t,
    });
  }
  // nine angel numbers, threaded on the knot
  for (let i = 0; i < 9; i++) {
    const m = I.rotate(i * 40).translate(0, -408),
      t = 5.5 + i * 0.12;
    put(circ(0, 0, 39), m, { lw: 4, fill: "#000", t });
    word(String((i + 1) * 111), m, 40, t, 0.5);
  }

  // the Seed of Life and the six signs, a touch larger than life
  const S = I.scale(1.11),
    R = 150;
  put(circ(0, 0, R * 2.1), S, { lw: 3, t: 6.4, dur: 1 });
  put(circ(0, 0, R * 2), S, { lw: 3, t: 6.6, dur: 1 });
  for (let i = 0; i < 6; i++) put(circ(...at(R, i * 60), R), S, { lw: 3, t: 6.8 + i * 0.18, dur: 0.9 });
  // Taurus, Gemini, Cancer, Virgo, Libra, Capricorn, clockwise from the top
  [
    "M-.75,-.95C-.65,-.4 -.3,-.28 0,-.28C.3,-.28 .65,-.4 .75,-.95M-.55,.32a.55,.6 0 1 0 1.1,0a.55,.6 0 1 0 -1.1,0",
    "M-.75,-.9Q0,-.5 .75,-.9M-.75,.9Q0,.5 .75,.9M-.32,-.7V.7M.32,-.7V.7",
    "M-.8,-.28a.28,.28 0 1 0 .56,0a.28,.28 0 1 0 -.56,0M-.8,-.28C-.6,-.95 .35,-.98 .85,-.55M.24,.28a.28,.28 0 1 0 .56,0a.28,.28 0 1 0 -.56,0M.8,.28C.6,.95 -.35,.98 -.85,.55",
    "M-.95,-.55Q-.6,-.9 -.6,-.4V.6M-.6,-.4Q-.4,-.9 -.15,-.4V.6M-.15,-.4Q.05,-.9 .3,-.45V.35Q.35,.85 .8,.95M.3,-.1C.6,-.55 .95,-.35 .9,0C.82,.5 .45,.75 .05,.95",
    "M-.9,.75H.9M-.9,.3H-.35C-.75,-.1 -.6,-.85 0,-.85C.6,-.85 .75,-.1 .35,.3H.9",
    "M-.95,-.65Q-.6,-.9 -.45,-.35V.5M-.45,-.35C-.25,-.95 .3,-.9 .3,-.35V.35C.35,-.1 .95,0 .9,.38C.85,.8 .4,.75 .3,.35Q.25,.8 -.15,.95",
  ].forEach((d, i) => {
    const [x, yy] = at(R * 1.5, i * 60),
      t = 8.1 + i * 0.2;
    put(circ(x, yy, 40), S, { lw: 4, fill: "#000", t, dur: 0.4 });
    put(d, S.translate(x, yy).scale(24), { lw: 0.17, gold: true, t: t + 0.2, dur: 0.6 });
  });

  // the sampaguita, layer by layer
  put(circ(0, 0, 150), S, { lw: 5, fill: "#000", gold: true, t: 9.2, dur: 0.7 });
  const petals = (num, off, d, t) => {
    for (let i = 0; i < num; i++)
      put(d, S.rotate((i * 360) / num + off), { lw: 5, line: "#000", fill: "#ddd", t: t + i * 0.07, dur: 0.5 });
  };
  petals(8, 0, "M0,0C-40,-30 -52,-108 0,-136C52,-108 40,-30 0,0Z", 9.5);
  petals(8, 22.5, "M0,0C-30,-22 -38,-78 0,-98C38,-78 30,-22 0,0Z", 10.2);
  petals(5, 0, "M0,0C-18,-14 -22,-46 0,-56C22,-46 18,-14 0,0Z", 10.8);
  put(circ(0, 0, 36), S, { fill: "#fff", gold: true, t: 11.2, dur: 0.2 });
  put("M-.6,-.5C-.4,-1 .25,-.95 .2,-.45C.15,-.05 -.3,.2 -.7,.35H.75M.4,-.8V.9", S.scale(25), {
    lw: 0.2,
    line: "#000",
    t: 11.5,
    dur: 0.8,
  });

  times.sort((a, b) => b[0] - a[0]);
  for (const extra of [30, 5]) for (const [, draw] of times) draw(extra);

  // red channel: the line. green channel: its glow. blue channel: gold
  const small = document.createElement("canvas");
  small.width = small.height = 128;
  const h = small.getContext("2d");
  h.imageSmoothingQuality = "high";
  h.drawImage(c, 0, 0, 128, 128);
  const tint = (src, colour) => {
    const [o, q] = canvas("#000");
    q.imageSmoothingQuality = "high";
    q.drawImage(src, 0, 0, n, n);
    q.globalCompositeOperation = "multiply";
    q.fillStyle = colour;
    q.fillRect(0, 0, n, n);
    return o;
  };
  const glow = tint(small, "#0f0"),
    gilt = tint(au, "#00f");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "multiply";
  g.fillStyle = "#f00";
  g.fillRect(0, 0, n, n);
  g.globalCompositeOperation = "lighter";
  g.drawImage(glow, 0, 0);
  g.drawImage(gilt, 0, 0);
  return [c, tm];
}
let masks = [],
  W = 0,
  H = 0,
  D = 1,
  Q = 1;
async function assets() {
  if (!ok) return;
  for (const G of [A, B]) {
    tex(G, 0, atlas());
    tex(G, 1, codes, { w: 64, h: 64, near: true });
  }
  const [ring, when] = circle();
  tex(A, 4, ring, { mip: true });
  tex(A, 6, when);
  tex(A, 5, slots, { w: N * 2, h: 1, near: true });
  masks = PIC.map((_, i) => tex(A, 2, mask(i)));
  kick();
}
function size() {
  const w = innerWidth,
    h = $("#rain").clientHeight;
  if (!w || (w === W && h === H)) return;
  W = w;
  H = h;
  D = Math.min(W > 820 ? 1.5 : 2, devicePixelRatio || 1) * Q;
  if (ok)
    for (const G of [A, B]) {
      G.cv.width = W * D;
      G.cv.height = H * D;
      G.gl.viewport(0, 0, W * D, H * D);
    }
  kick();
}
