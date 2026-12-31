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

// the wall pictures, 6 by 5: chapters, then websites
const CW = 341,
  CH = 394;
async function pictures() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1970;
  const g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, 2048, 1970);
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
// the circle. discs: the nine angel numbers, 111 to 999. rim: each one again in binary, beside its disc. around the moon: the lesson from Fullmetal Alchemist,
// and in the points of the star, clockwise: Saturn, the Moon, Gemini, the Sun, Mercury and the Black Moon
function circle() {
  const n = 2048,
    c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, n, n);
  g.translate(n / 2, n / 2);
  g.scale(n / 2, n / 2);
  const ring = (r, w) => L(g, ci(0, 0, r), w);
  ring(0.985, 0.012);
  ring(0.955, 0.005);
  ring(0.822, 0.005);
  ring(0.8, 0.012);
  ring(0.775, 0.004);
  ring(0.575, 0.012);
  ring(0.548, 0.004);
  const txt = (s, r, size, font) => {
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    [...s].forEach((q, i) => {
      g.save();
      g.rotate((i / s.length) * TAU);
      g.translate(0, -r);
      g.scale(size / 100, size / 100);
      g.font = "100px " + font;
      g.fillText(q, 0, 4);
      g.restore();
    });
  };
  const at1 = (q, a, r, sz) => {
    g.save();
    g.rotate(a);
    g.translate(0, -r);
    g.scale(sz / 100, sz / 100);
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "100px VT323,monospace";
    g.fillText(q, 0, 4);
    g.restore();
  };
  for (let i = 0; i < 9; i++) {
    [...((i + 1) * 111).toString(2).padStart(10, "0")].forEach((q, j) =>
      at1(q, ((i + (j - 4.5) / 11.2) / 9) * TAU, 0.888, 0.118),
    );
    const a = ((i + 0.5) / 9) * TAU;
    F(g, hx(0.017, Math.sin(a) * 0.888, -Math.cos(a) * 0.888));
    g.save();
    g.rotate((i / 9) * TAU);
    g.translate(0, -0.675);
    L(g, ci(0, 0, 0.089), 0.008);
    g.restore();
    at1(String((i + 1) * 111), (i / 9) * TAU, 0.675, 0.112);
    g.save();
    g.rotate(((i + 0.5) / 9) * TAU);
    const f = i / 9;
    F(g, ci(0, -0.675, 0.05));
    F(g, ci((f * 4 - 2) * 0.05, -0.675, 0.052), "#000");
    L(g, ci(0, -0.675, 0.05), 0.006);
    g.restore();
  }
  for (let k = 0; k < 2; k++) {
    let p = "";
    for (let i = 0; i < 3; i++) {
      const a = (i / 3 + k / 6) * TAU;
      p += (i ? "L" : "M") + Math.sin(a) * 0.54 + "," + -Math.cos(a) * 0.54;
    }
    L(g, p + "Z", 0.013);
  }
  L(g, hx(0.312), 0.008);
  txt("ONE IS ALL · ALL IS ONE · ", 0.218, 0.086, "VT323,monospace");
  // [line, solid]: Saturn, Moon, Gemini, Sun, Mercury, Black Moon (her crescent is filled in)
  const SG = [
    ["M-.35,-.95V.5M-.72,-.6H.02M-.35,-.02Q0,-.45 .38,-.2Q.72,.12 .36,.5Q.12,.8 .3,.93Q.48,1 .62,.8"],
    ["M-.4,-.88A.9,.9 0 1 1 -.4,.88A1.02,1.02 0 0 0 -.4,-.88Z"],
    ["M-.7,-.92Q0,-.5 .7,-.92M-.7,.92Q0,.5 .7,.92M-.3,-.7V.7M.3,-.7V.7"],
    [ci(0, 0, 0.8) + ci(0, 0, 0.1)],
    [ci(0, -0.2, 0.38) + "M0,.18V.95M-.3,.6H.3M-.4,-.95Q0,-.35 .4,-.95"],
    ["M0,.3V1M-.32,.68H.32", "M-.3,-1A.66,.66 0 1 1 -.3,.26A.78,.78 0 0 0 -.3,-1Z"],
  ];
  SG.forEach(([p, q], i) => {
    const a = ((i + 0.5) / 6) * TAU;
    g.save();
    g.rotate(a);
    g.translate(0, -0.436);
    g.scale(0.078, 0.078);
    L(g, p, 0.17);
    if (q) F(g, q);
    g.restore();
  });
  g.save();
  g.clip(new Path2D(ci(0, 0, 0.165)));
  F(g, ci(0, 0, 0.165));
  F(g, ci(0.075, -0.035, 0.145), "#000");
  g.restore();
  L(g, ci(0, 0, 0.163), 0.004);
  F(g, hx(0.045, 0.07, -0.03));
  // red channel: the line. green channel: its glow
  const s = document.createElement("canvas");
  s.width = s.height = 128;
  const h = s.getContext("2d");
  h.imageSmoothingQuality = "high";
  h.drawImage(c, 0, 0, 128, 128);
  const o = document.createElement("canvas");
  o.width = o.height = n;
  const q = o.getContext("2d");
  q.imageSmoothingQuality = "high";
  q.drawImage(s, 0, 0, n, n);
  q.globalCompositeOperation = "multiply";
  q.fillStyle = "#0f0";
  q.fillRect(0, 0, n, n);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "multiply";
  g.fillStyle = "#f00";
  g.fillRect(0, 0, n, n);
  g.globalCompositeOperation = "lighter";
  g.drawImage(o, 0, 0);
  return c;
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
  tex(A, 4, circle(), { mip: true });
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
