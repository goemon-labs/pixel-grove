window.pixelBatch("5651-16bit",[
function(){
const muscle_fiber_16bit = (() => {
  // 筋繊維の束
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }

  const SC = 1, VX = 0, VY = 0;
  function scene(f) {
    const s = 0.5 - 0.5 * Math.cos(f * TAU / N);
    const k = s * s * (3 - 2 * s);
    const half = 21 - 6 * k, R = 12 + 5.5 * k, L = 34 - half, Rx = 34 + half - 4;
    xf(-0.55, 34, 34);
    part(() => {
      seg(L - 11, 34, L + 5, 34, 1, 5, (lx, ly) => ly < 33 ? "v" : ly < 36 ? "U" : "T");
      seg(L - 9, 34, L + 4, 33, 0.5, 0.5, "U", "v");
    });
    const hh = lx => {
      const u = (lx - 34) / (half + 1);
      return R * (0.45 + 0.55 * Math.sqrt(Math.max(0, 1 - u * u)));
    };
    part(() => {
      const gap = 5.4 - 1.8 * k;
      shape(L, 34 - R, Rx, 34 + R, (lx, ly) => {
        const h = hh(lx), q = (ly - 34) / h;
        if (Math.abs(q) > 1) return null;
        const band = q * 3.2 + 10.5;
        const groove = band - Math.floor(band) < 0.2;
        const stripe = ((lx - L + Math.abs(q) * 3 + 30) % gap) < 1.3;
        let lv = q < -0.62 ? 3 : q < -0.2 ? 4 : q < 0.25 ? 3 : q < 0.66 ? 2 : 1;
        if (groove) lv -= 3;
        else if (stripe) lv -= 1;
        return "abcde"[lv < 0 ? 0 : lv];
      });
    });
    const h = hh(Rx) + 0.5;
    part(() => {
      ell(Rx, 34, 6.5, h, "a");
    });
    const spots = [[-2.2, -0.62, 0], [2, -0.45, 1], [-2.8, -0.02, 0], [2.6, 0.18, 4], [-2.2, 0.6, 0], [1.6, 0.66, 2], [0, -0.14, 3]];
    for (const p of spots) {
      const x = Rx + p[0], y = 34 + p[1] * h, r = h * 0.24;
      part(() => {
        if (p[2]) seg(x, y, x + p[2] + 1, y, r, r, (lx, ly) => ly < y ? "d" : "b");
        ell(x + p[2] + 1, y, 2.4, r + 0.2, "cde");
        dot(x + p[2] + 1, y, "U");
      }, "a");
    }
    xf(0, 0, 0);
    if (k > 0.75) {
      for (const p of [[13, 18], [20, 12], [49, 55], [55, 49]]) {
        const dx = p[0] < 34 ? -1 : 1, dy = p[1] < 34 ? -1 : 1;
        for (let i = 0; i < 4; i++) glint(p[0] + dx * i, p[1] + dy * i, i < 2 ? "o" : "p");
      }
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const o = i * 4, p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return muscle_fiber_16bit;
},
function(){
const pickup_sticks_16bit = (() => {
  // 棒崩し
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(34 + (x - 34) * SC + VX), Y = Math.round(34 + (y - 34) * SC + VY);
    post.push([X, Y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      post.push([X - k, Y, col], [X + k, Y, col], [X, Y - k, col], [X, Y + k, col]);
    }
  }

  const SC = 1, VX = 0, VY = 0;
  function scene(f) {
    const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    const pull = f < 36 ? ease((f - 8) / 22) : 1 - ease((f - 36) / 11);
    const off = pull * 10;
    const wob = f >= 14 && f < 36 ? Math.round(Math.sin(f * 1.9) * (1 - (f - 14) / 22)) : 0;
    const stick = (ax, ay, bx, by, ramp) => part(() => {
      const x0 = 34 + (ax - 34) * 0.91, x1 = 34 + (bx - 34) * 0.91;
      const y0 = ay, y1 = by;
      seg(x0, y0, x1, y1, 1.6, 1.6, ramp[1]);
      seg(x0, y0 - 1, x1, y1 - 1, 0.6, 0.6, ramp[2]);
      seg(x0, y0, x0 + (x1 - x0) * 0.1, y0 + (y1 - y0) * 0.1, 1.6, 1.6, ramp[0]);
      seg(x1, y1, x1 - (x1 - x0) * 0.1, y1 - (y1 - y0) * 0.1, 1.6, 1.6, ramp[0]);
    });
    stick(6, 53, 55, 45, "ghi");
    stick(11, 35, 50, 62, "HIJ");
    stick(6 + wob, 45, 54 + wob, 60, "nop");
    stick(19, 61, 46, 31 + wob, "bde");
    stick(9, 61, 58, 52, "QRU");
    stick(14, 43 - wob, 61, 49, "XYZ");
    stick(8, 57, 39, 34, "nop");
    stick(33, 62, 60, 39 - wob, "ghi");
    stick(5, 48, 36, 62, "bde");
    const tx = 40 + off * 0.65, ty = 31 - off * 0.65;
    stick(tx - 27, ty + 27, tx + 3, ty - 3, "STU");
    part(() => {
      seg(tx + 5, ty - 12, tx + 4, ty - 4, 3.4, 2.2, "u");
      seg(tx + 6, ty - 12, tx + 5, ty - 5, 1.2, 1, "v", "u");
    });
    part(() => {
      seg(tx + 10, ty - 13, tx + 3, ty - 14, 4.5, 4.2, "u");
      seg(tx + 12, ty - 6, tx + 3, ty + 2, 3.2, 2.1, "u");
      seg(tx + 13, ty - 10, tx + 11, ty - 6, 4.5, 4, "u");
      ell(tx + 10, ty - 10, 4, 4, "tuv");
      seg(tx + 11, ty - 5, tx + 4, ty + 1.5, 0.7, 0.7, "t", "uv");
    });
    part(() => {
      seg(tx + 11, ty - 13, tx + 14, ty - 15, 4.2, 4.2, (lx, ly) => ly < ty - 15 ? "h" : "g");
    });
    if (f >= 24 && f < 34) {
      sparkle(12, 24, f < 29 ? 2 : 1, "o", "p");
      sparkle(57, 34, f < 29 ? 1 : 2, "o", "p");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const o = i * 4, p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pickup_sticks_16bit;
},
function(){
const papasan_chair_16bit = (() => {
  // 籐のお椀椅子
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 楕円の輪
  function ring(cx, cy, rx, ry, w, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }

  const SC = 1, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const sink = Math.round(1.8 - 1.8 * Math.cos(ph * 2));
    const weave = (lx, ly) => {
      const a = (Math.floor(lx + ly) % 4 + 4) % 4, b = (Math.floor(lx - ly) % 4 + 4) % 4;
      return a === 0 ? "E" : b === 0 ? "B" : "D";
    };
    part(() => {
      ell(34, 58, 18, 6, "BCDE");
      ell(34, 57, 13, 3, "A");
    });
    part(() => {
      poly([[20, 43], [48, 43], [42, 51], [48, 58], [20, 58], [26, 51]], "A");
      for (const p of [[21, 43, 46, 58], [47, 43, 22, 58], [28, 44, 40, 58], [40, 44, 28, 58]]) {
        seg(p[0], p[1], p[2], p[3], 1.4, 1.4, "D");
        seg(p[0], p[1], p[2], p[3], 0.5, 0.5, "E");
      }
      seg(24, 51, 44, 51, 2, 2, weave);
    });
    part(() => {
      ell(34, 30, 27.5, 21.5, "ABCD");
      ring(34, 30, 26.5, 20.5, 3, weave);
      ring(34, 30, 27.5, 21.5, 1.4, (lx, ly) => ly < 26 ? "E" : "C");
    });
    part(() => {
      const cy = 27 + sink, ry = 17 - sink * 0.4;
      ell(34, cy, 23.5, ry, "LMMNNO");
      ring(34, cy, 20.5, ry - 3, 1.1, (lx, ly) => ly < cy ? "M" : "L", "LMNO");
      for (let i = 0; i < 6; i++) {
        const a = ph / 6 * 2 + i * TAU / 6;
        const x = 34 + Math.cos(a) * 13, y = cy + Math.sin(a) * (ry * 0.5);
        seg(34 + Math.cos(a) * 3, cy + Math.sin(a) * 2, x, y, 0.6, 0.6, "M", "NO");
        ell(x, y, 2, 1.5, "L");
        dot(x - 1, y - 1, "O");
      }
      ell(34, cy, 3.2, 2.4, "L");
      ell(33.5, cy - 0.5, 1.8, 1.2, "N");
      seg(17, cy - 6, 25, cy - 11, 1.2, 0.8, "O", "MN");
    });
    if (sink >= 3) {
      for (let i = 0; i < 3; i++) {
        glint(5 + i, 16 + i, "v"); glint(63 - i, 16 + i, "v");
      }
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const o = i * 4, p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return papasan_chair_16bit;
},
function(){
const sujeonggwa_16bit = (() => {
  // 水正果
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 楕円の輪
  function ring(cx, cy, rx, ry, w, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(34 + (x - 34) * SC + VX), Y = Math.round(34 + (y - 34) * SC + VY);
    post.push([X, Y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      post.push([X - k, Y, col], [X + k, Y, col], [X, Y - k, col], [X, Y + k, col]);
    }
  }

  const SC = 1, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.round(Math.sin(ph * 2));
    part(() => {
      ell(34, 57, 13, 5, "LMNO");
    });
    part(() => {
      shape(5, 28, 63, 58, (lx, ly) => {
        const nx = (lx - 34) / 29, ny = (ly - 28) / 29;
        if (nx * nx + ny * ny > 1) return null;
        const v = 0.62 - nx * 0.55 - ny * 0.45;
        return v > 0.85 ? "O" : v > 0.42 ? "N" : v > 0.12 ? "M" : "L";
      });
      seg(11, 36, 17, 49, 1.3, 0.8, "O", "MN");
      for (const x of [22, 34, 46]) {
        ell(x, 45, 3.5, 2, "M", "NO");
        dot(x, 45, "O");
        dot(x - 5, 44, "L"); dot(x + 5, 44, "L");
      }
    });
    part(() => {
      ell(34, 28, 29, 13, "O");
      ring(34, 28, 29, 13, 2, (lx, ly) => ly < 28 ? "N" : "O");
      ell(34, 29, 25, 10, "M");
      ell(34, 30, 24, 9, "B");
      ell(34, 31, 22, 7.5, "C", "B");
      for (let i = 0; i < 2; i++) {
        const t = ((f + i * 24) % N) / N;
        ring(34, 31, 7 + t * 16, 3 + t * 6, 1, t < 0.6 ? "D" : "C", "BCD");
      }
      seg(17, 27, 24, 24, 0.7, 0.7, "E", "BCD");
    });
    part(() => {
      ell(29, 28 + bob, 10, 6.5, "XXYZ");
      for (let i = 0; i < 5; i++) {
        const a = -1.57 + i * TAU / 5;
        seg(29, 27 + bob, 29 + Math.cos(a) * 4.5, 27 + bob + Math.sin(a) * 2.8, 1.2, 0.4, "B");
      }
      dot(29, 27 + bob, "A");
      for (const p of [[22, 27], [24, 31], [34, 31], [36, 26]]) dot(p[0], p[1] + bob, "v");
    });
    const nuts = [[47, 28, 0], [43, 34, 16], [50, 33, 32], [18, 33, 8]];
    for (const n of nuts) {
      const x = n[0] + Math.round(Math.cos(ph + n[2]) * 1.5), y = n[1] + Math.round(Math.sin(ph + n[2]));
      part(() => {
        ell(x, y, 2.6, 1.6, "Euvv");
      }, "A");
    }
    part(() => {
      seg(44, 27 - bob, 55, 21 - bob, 2, 2, (lx, ly) => ly < 24 - bob ? "D" : "B");
      ell(55, 21 - bob, 1.6, 1.8, "A");
    });
    if (f % 24 < 8) sparkle(12, 27, f % 24 < 4 ? 2 : 1, "v", "W");
    if ((f + 12) % 24 < 8) sparkle(52, 47, 1, "O", "W");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const o = i * 4, p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sujeonggwa_16bit;
},
function(){
const toy_camera_16bit = (() => {
  // トイカメラ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = lx < x + r ? x + r - lx : lx > x1 - r ? lx - x1 + r : 0;
      const dy = ly < y + r ? y + r - ly : ly > y1 - r ? ly - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + 0.8) return null;
      return typeof c === "function" ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(34 + (x - 34) * SC + VX), Y = Math.round(34 + (y - 34) * SC + VY);
    post.push([X, Y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      post.push([X - k, Y, col], [X + k, Y, col], [X, Y - k, col], [X, Y + k, col]);
    }
  }

  const SC = 1, VX = 0, VY = 0;
  function scene(f) {
    const press = f >= 6 && f < 13;
    const out = f < 13 ? 0 : f < 27 ? (f - 13) / 14 : f < 40 ? 1 : 1 - (f - 39) / 9;
    const h = Math.round(out * 22);
    const star = (cx, cy, r, c) => {
      const p = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * 0.45 : r;
        p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
      }
      poly(p, c);
    };
    if (h > 0) {
      const y = 37 + h - 22;
      part(() => {
        rrect(19, y, 30, 25, 1, "v");
        rect(22, y + 3, 24, 17, (lx, ly) => ly < y + 9 ? "f" : ly < y + 15 ? "g" : "h");
        star(34, y + 13, 8, "o");
        star(33, y + 12, 4, "p");
        dot(25, y + 7, "p"); dot(43, y + 16, "p"); dot(42, y + 6, "W");
        rect(20, y + 23, 28, 1, "4");
      });
    }
    part(() => {
      rrect(43, press ? 7 : 4, 14, 10, 3, (lx, ly) => ly < (press ? 10 : 7) ? "e" : lx > 52 ? "b" : "d");
    });
    part(() => {
      rrect(9, 7, 17, 9, 3, (lx, ly) => ly < 10 ? "i" : "h");
    });
    part(() => {
      rrect(5, 12, 58, 32, 9, (lx, ly) => ly < 15 ? "p" : ly > 40 || lx > 59 ? "n" : "o");
    });
    part(() => {
      rrect(5, 35, 58, 9, 4, (lx, ly) => ly < 37 ? "i" : ly > 41 ? "g" : "h");
      rect(19, 41, 30, 1, "K");
    });
    part(() => {
      ell(31, 29, 14, 14, "fghi");
    });
    part(() => {
      ell(31, 29, 9.5, 9.5, "1234");
      ell(31, 29, 6.5, 6.5, "f");
      ell(31, 29, 4.5, 4.5, "fgh");
      ell(28.5, 26.5, 1.8, 1.8, "W");
      dot(34, 32, "i");
    });
    const lit = f >= 9 && f < 16;
    part(() => {
      rrect(48, 17, 11, 9, 2, lit ? "W" : (lx, ly) => (lx + ly) % 3 < 1 ? "5" : "4");
    });
    ell(10.5, 20, 2.6, 2.6, "bde");
    ell(10, 28, 1.6, 1.6, "v");
    if (lit) {
      const r = f < 11 ? 5 : f < 14 ? 8 : 4;
      sparkle(53, 21, r, "p", "W");
      for (let i = 2; i < r - 1; i++) {
        glint(53 - i, 21 - i, "W"); glint(53 + i, 21 - i, "W"); glint(53 - i, 21 + i, "W"); glint(53 + i, 21 + i, "W");
      }
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const o = i * 4, p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toy_camera_16bit;
},
function(){
const motocross_jump_16bit = (() => {
  // モトクロスの大跳躍
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 楕円の輪
  function ring(cx, cy, rx, ry, w, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }

  const SC = 0.89, VX = 0, VY = 1.2;
  function scene(f) {
    const ph = f * TAU / N;
    const lift = Math.round(Math.sin(ph) * 3);
    part(() => {
      shape(5, 46, 63, 64, (lx, ly) => {
        const top = 63 - 17 * Math.exp(-Math.pow((lx - 47) / 17, 2));
        if (ly < top) return null;
        if (ly < top + 2) return "D";
        return ((lx * 7 + ly * 5) % 17) < 2 ? "A" : ly > top + 9 ? "B" : "C";
      });
    });
    for (let i = 0; i < 9; i++) {
      const t = ((f * 2 + i * 11) % N) / N;
      const x = 19 - t * 13 + (i % 3), y = 40 + lift - Math.sin(t * 3.14) * (9 + i % 4 * 3) + t * 14;
      const r = t < 0.4 ? 1.8 : t < 0.75 ? 1.3 : 0.7;
      ell(x, y, r, r, i % 3 ? "C" : "B");
    }
    xf(-0.2 + 0.1 * Math.sin(ph), 35, 32, 1, lift - 1);
    const wheel = (cx, cy) => {
      part(() => {
        ell(cx, cy, 9.5, 9.5, "K");
        ring(cx, cy, 8.8, 8.8, 1.4, "1");
        ell(cx, cy, 6, 6, "4");
        ell(cx, cy, 4.8, 4.8, "1");
        for (let i = 0; i < 3; i++) {
          const a = f * TAU / 24 + i * TAU / 6;
          seg(cx - Math.cos(a) * 5, cy - Math.sin(a) * 5, cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, 0.5, 0.5, "3");
        }
        ell(cx, cy, 2, 2, "345");
        for (let i = 0; i < 8; i++) {
          const a = f * TAU / 24 + i * TAU / 8;
          dot(cx + Math.cos(a) * 9.4, cy + Math.sin(a) * 9.4, "2");
        }
      });
    };
    wheel(17, 41);
    wheel(52, 41);
    part(() => {
      seg(17, 41, 31, 39, 1.6, 1.6, "3");
      seg(16, 36, 29, 37, 1.6, 2, "4");
    });
    part(() => {
      seg(52, 41, 45, 26, 1.8, 1.8, "4");
      seg(45, 27, 43, 22, 1, 1, "3");
      seg(40, 21, 46, 22, 1.2, 1.2, "1");
    });
    part(() => {
      ell(33, 39, 8, 6, "1234");
      ell(34, 39, 3, 3, "45");
    });
    part(() => {
      poly([[8, 28], [22, 29], [34, 30], [44, 27], [49, 33], [41, 40], [34, 35], [22, 34], [10, 31]], (lx, ly) => ly < 30 ? "e" : ly < 33 ? "d" : ly < 36 ? "c" : "b");
      poly([[20, 32], [32, 33], [29, 37], [22, 36]], "v");
    });
    part(() => {
      poly([[46, 27], [55, 28], [63, 33], [61, 35], [53, 32], [45, 32]], (lx, ly) => ly < 30 ? "e" : "c");
    });
    part(() => {
      seg(27, 27, 38, 30, 3.6, 3.2, "g");
      seg(38, 30, 37, 39, 3, 2.6, "g");
      seg(27, 26, 36, 28, 1, 1, "h", "g");
    });
    part(() => {
      seg(37, 37, 38, 41, 2.6, 2.6, "2");
      seg(38, 42, 42, 42, 2, 1.6, "1");
    });
    part(() => {
      seg(28, 26, 34, 16, 4.8, 5.8, "h");
      poly([[29, 14], [39, 16], [37, 25], [30, 24]], (lx, ly) => ly < 17 ? "v" : lx < 33 ? "v" : "4");
      seg(32, 19, 36, 21, 0.8, 0.8, "d");
    });
    part(() => {
      seg(33, 17, 37, 23, 2.6, 2.2, "g");
      seg(37, 23, 43, 21, 2.2, 1.8, "h");
      ell(43, 21, 2.3, 2.3, "123");
    });
    part(() => {
      ell(36, 9, 7.5, 7, "nnoop");
      poly([[39, 3], [48, 6], [46, 8], [40, 7]], "d");
      poly([[38, 7], [44, 8], [43, 12], [38, 12]], "1");
      seg(39, 8, 42, 9, 0.6, 0.6, "i", "1");
      poly([[40, 12], [46, 13], [43, 16], [39, 15]], "o");
      seg(30, 7, 37, 3, 1, 1, "d", "nop");
    });
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const o = i * 4, p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return motocross_jump_16bit;
},
function(){
const lomo_saltado_16bit = (() => {
  // ロモサルタード
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = lx < x + r ? x + r - lx : lx > x1 - r ? lx - x1 + r : 0;
      const dy = ly < y + r ? y + r - ly : ly > y1 - r ? ly - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + 0.8) return null;
      return typeof c === "function" ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }

  const SC = 0.89, VX = -0.5, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const toss = Math.abs(Math.sin(ph));
    const tilt = -0.07 * Math.sin(ph * 2);
    for (let i = 0; i < 7; i++) {
      const x = 8 + i * 7.5, t = f * TAU / 16 + i * 2.3;
      const hgt = 11 + 3 * Math.sin(t) + (i % 2) * 2;
      part(() => {
        poly([[x - 4.5, 62], [x - 3, 54], [x + Math.sin(t) * 2, 63 - hgt - 2], [x + 3, 54], [x + 4.5, 62]], "c");
        poly([[x - 3, 63], [x - 1.5, 57], [x + Math.sin(t) * 1.5, 66 - hgt], [x + 2, 57], [x + 3, 63]], "Y");
        ell(x, 60.5, 2, 3, "o");
      }, "a");
    }
    const flame = (x, y, r) => {
      part(() => {
        poly([[x - r, y], [x, y - r * 2.6], [x + r, y]], "Y");
        ell(x, y, r, r, "Y");
        ell(x, y + 0.5, r * 0.5, r * 0.7, "o");
      }, "a");
    };
    flame(6, 40 - toss * 3, 3);
    flame(56, 33 + toss * 2, 2.5);
    xf(tilt, 32, 45);
    part(() => {
      seg(52, 41, 63, 35, 2.4, 2.4, (lx, ly) => lx < 57 ? "3" : ly < 37 ? "C" : "B");
    });
    part(() => {
      shape(8, 41, 56, 58, (lx, ly) => {
        const nx = (lx - 32) / 24, ny = (ly - 41) / 16;
        if (nx * nx + ny * ny > 1) return null;
        const v = 0.55 - nx * 0.6 - ny * 0.5;
        return v > 0.8 ? "3" : v > 0.35 ? "2" : "1";
      });
      seg(13, 46, 20, 53, 0.8, 0.8, "4", "123");
    });
    part(() => {
      ell(32, 41, 24, 7, "3");
      ell(32, 41.5, 22, 5.5, "1");
      seg(12, 39, 22, 36, 0.7, 0.7, "5", "3");
    });
    xf(0, 0, 0);
    const beef = (x, y, a) => part(() => {
      xf(a, x, y);
      rrect(x - 4, y - 3, 9, 7, 2, (lx, ly) => ly < y - 1 ? "C" : ly < y + 2 ? "B" : "A");
      dot(x - 2, y - 2, "D"); dot(x + 1, y, "A");
      xf(0, 0, 0);
    });
    const onion = (x, y, a) => part(() => {
      xf(a, x, y);
      shape(x - 6, y - 6, x + 6, y + 2, (lx, ly) => {
        const d = Math.hypot(lx - x, ly - y);
        if (d > 6 || d < 2.4 || ly > y + 1) return null;
        return d > 4.8 ? "Q" : d > 3.6 ? "U" : "R";
      });
      xf(0, 0, 0);
    });
    const tomato = (x, y, a) => part(() => {
      xf(a, x, y);
      shape(x - 6, y - 1, x + 6, y + 6, (lx, ly) => {
        const d = Math.hypot(lx - x, ly - y);
        if (d > 6 || ly < y) return null;
        return d > 4.6 ? "c" : d > 2 ? "e" : "x";
      });
      dot(x - 2, y + 2, "p"); dot(x + 2, y + 2, "p");
      xf(0, 0, 0);
    });
    const fry = (x, y, a) => part(() => {
      const dx = Math.cos(a) * 5.5, dy = Math.sin(a) * 5.5;
      seg(x - dx, y - dy, x + dx, y + dy, 1.6, 1.6, "o");
      seg(x - dx, y - dy - 1, x + dx, y + dy - 1, 0.5, 0.5, "p", "o");
    });
    const up = k => Math.abs(Math.sin(ph + k));
    beef(21, 38 - up(0) * 22, ph * 2);
    onion(33, 37 - up(0.5) * 27, ph + 0.4);
    tomato(44, 36 - up(1) * 21, -ph * 2 + 0.5);
    fry(15, 39 - up(1.4) * 12, ph + 1);
    fry(37, 39 - up(2) * 24, -ph + 0.3);
    beef(46, 39 - up(2.3) * 10, -ph + 1);
    fry(29, 40 - up(2.8) * 14, ph * 2 + 2);
    onion(22, 42 - up(2.4) * 6, -0.5);
    tomato(33, 39 - up(2.6) * 8, ph + 2);
    beef(41, 41 - up(0.9) * 4, 0.3);
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 10) % 24) / 24;
      glint(9 + i * 12, 30 - t * 22 - (i % 2) * 3, t < 0.5 ? "p" : "Z");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const o = i * 4, p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lomo_saltado_16bit;
},
function(){
const roadrunner_16bit = (() => {
  // ミチバシリ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }

  const SC = 0.9, VX = 2, VY = 1;
  function scene(f) {
    const stop = f >= 32 && f < 45;
    const sk = stop ? Math.min(1, (f - 32) / 3, (45 - f) / 3) : 0;
    const run = f * TAU / 8;
    const bob = stop ? 0 : Math.round(Math.abs(Math.sin(run)));
    const speck = (lx, ly, base, alt) => ((Math.floor(lx) * 3 + Math.floor(ly) * 5) % 11) < 3 ? alt : base;
    const leg = (hx, a, c) => part(() => {
      let fx, fy, kx, ky;
      const r = {x: hx + Math.cos(a) * 9, y: 55 + Math.min(0, Math.sin(a)) * 7 + Math.max(0, Math.sin(a)) * 1};
      fx = r.x * (1 - sk) + (hx + 5) * sk; fy = r.y * (1 - sk) + 56 * sk;
      kx = (hx + fx) / 2 - 4; ky = (42 + fy) / 2;
      seg(hx, 40, kx, ky, 2, 1.3, c);
      seg(kx, ky, fx, fy, 1.2, 1, c);
      seg(fx, fy, fx + 4, fy + 1, 0.9, 0.8, c);
      seg(fx, fy, fx - 3, fy + 1, 0.9, 0.7, c);
    });
    leg(28, run + Math.PI, "2");
    xf(0, 0, 0, 0, bob);
    const ta = -0.5 - sk * 0.85 + (stop ? 0 : Math.sin(run) * 0.04);
    const tx = 24 - Math.cos(ta) * 23, ty = 35 + Math.sin(ta) * 25;
    part(() => {
      seg(26, 36, tx, ty, 4, 2.4, (lx, ly, x, y, t) => t > 0.9 ? "v" : (Math.floor(t * 11) % 3 === 0 ? "u" : "A"));
      seg(24, 39, tx + 4, ty + 5, 2.5, 1.2, "B");
      seg(24, 34, tx + 1, ty - 1, 0.7, 0.7, "C", "Au");
    });
    xf(0, 0, 0);
    leg(34, run, "3");
    xf(0, 0, 0, 0, bob);
    part(() => {
      seg(38, 33, 46, 22, 6, 4.5, (lx, ly) => speck(lx, ly, lx > 43 ? "v" : "u", "B"));
    });
    part(() => {
      ell(32, 36, 14, 9.5, "stuv");
      shape(18, 26, 46, 36, (lx, ly) => speck(lx, ly, "B", "E"), "stuv");
      shape(18, 36, 46, 39, (lx, ly) => speck(lx, ly, "u", "C"), "stu");
    });
    part(() => {
      poly([[22, 32], [35, 30], [41, 35], [33, 41], [18, 41], [24, 37]], (lx, ly) => speck(lx, ly, ly < 36 ? "B" : "A", "v"));
      seg(24, 37, 34, 36, 0.6, 0.6, "A");
    });
    part(() => {
      for (let i = 0; i < 4; i++) {
        const w = stop ? 0 : Math.sin(run + i) * 0.8;
        seg(47 - i, 17, 46 - i * 3.6 + w, 7 + i * 1.6 - sk * 2, 2.2, 0.8, i % 2 ? "B" : "A");
      }
    });
    part(() => {
      ell(48, 20, 7, 6, "stuv");
      shape(40, 14, 56, 18, (lx, ly) => speck(lx, ly, "B", "A"), "stuv");
    });
    part(() => {
      poly([[53, 18], [64, 22], [63, 24], [53, 23]], (lx, ly) => ly < 21 ? "4" : "2");
    });
    part(() => {
      seg(47, 22, 42, 21, 1.4, 1, "i");
      seg(43, 21, 40, 20, 1, 0.8, "Y");
      ell(50, 19, 2.6, 2.6, "o");
      ell(50.5, 19, 1.5, 1.7, "K");
      dot(50, 18, "W");
    });
    xf(0, 0, 0);
    if (!stop) {
      for (let i = 0; i < 4; i++) {
        const t = ((f + i * 2) % 8) / 8;
        const y = 45 + i * 4;
        for (let k = 0; k < 6 - i % 2 * 2; k++) glint(16 - t * 9 + k, y, "4");
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const t = (f - 32) / 13;
        const r = 2.6 - t * 1.8;
        ell(42 + i * 5 + t * 4, 59 - t * (3 + i % 2 * 4), r, r, "tuv");
      }
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const o = i * 4, p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return roadrunner_16bit;
},
function(){
const tearoff_calendar_16bit = (() => {
  // 日めくり暦
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = lx < x + r ? x + r - lx : lx > x1 - r ? lx - x1 + r : 0;
      const dy = ly < y + r ? y + r - ly : ly > y1 - r ? ly - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + 0.8) return null;
      return typeof c === "function" ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 楕円の輪
  function ring(cx, cy, rx, ry, w, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(34 + (x - 34) * SC + VX), Y = Math.round(34 + (y - 34) * SC + VY);
    post.push([X, Y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      post.push([X - k, Y, col], [X + k, Y, col], [X, Y - k, col], [X, Y + k, col]);
    }
  }

  const SC = 0.91, VX = 0, VY = -0.5;
  function scene(f) {
    part(() => {
      rrect(13, 7, 42, 56, 3, (lx, ly) => lx < 16 ? "d" : lx > 51 || ly > 60 ? "b" : "c");
      rect(16, 10, 36, 1, "o");
    });
    part(() => {
      ring(34, 7, 6, 4.5, 2, "o");
    });
    part(() => {
      rect(17, 23, 34, 36, (lx, ly) => (ly % 2 < 1 ? "4" : "v"));
      rect(49, 23, 2, 36, "4");
    });
    const mark = (ox, oy, kind, sx) => {
      const c = kind ? "h" : "d", lc = kind ? "i" : "e";
      if (kind) {
        ell(34 + ox, 36 + oy, 8 * sx, 8, c);
        ell(37 + ox, 33 + oy, 6.5 * sx, 6.5, "W");
      } else {
        ell(34 + ox, 37 + oy, 7.5 * sx, 7.5, c);
        ell(32 + ox, 35 + oy, 2.5 * sx, 2.5, lc);
      }
      for (let i = -2; i <= 2; i++) rect(33 + ox + i * 5 * sx, 47 + oy, 3, 3, i === 2 ? "d" : "3");
    };
    const t = f < 8 ? 0 : (f - 8) / 40;
    part(() => {
      rect(16, 22, 36, 31, "v");
      mark(0, 0, 1, 1);
    });
    const tearing = f >= 4 && f < 12;
    if (f < 40) {
      part(() => {
        let ox = 0, oy = 0, a = 0, w = 1;
        if (f >= 12) {
          const u = (f - 12) / 28;
          ox = Math.sin(u * 9) * 8 + u * 3; oy = u * 9; a = Math.sin(u * 9 + 1) * 0.35 * Math.min(1, u * 4);
          w = 1 - 0.18 * Math.abs(Math.sin(u * 7));
        } else if (tearing) {
          a = (f - 4) * 0.025; oy = (f - 4) * 0.3;
        }
        const cx = 34 + ox, cy = 38 + oy;
        xf(a, cx, cy);
        const lf = cx - 18 * w, rt = cx + 18 * w;
        const top = cy - 16;
        shape(lf, top - 2, rt, cy + 16, (lx, ly) => {
          const jag = f >= 7 ? ((Math.floor(lx) % 4 + 4) % 4 < 2 ? 1 : -1) : 0;
          if (ly < top + jag) return null;
          return lx > rt - 3 ? "5" : ly > cy + 13 ? "5" : "W";
        });
        mark(ox, oy + 1, 0, w);
        xf(0, 0, 0);
      });
    } else {
      part(() => {
        const h = Math.round((f - 39) / 8 * 31);
        rect(16, 22, 36, h, (lx, ly) => ly > 22 + h - 3 ? "5" : "W");
        if (h > 26) mark(0, 0, 0, 1);
      });
    }
    part(() => {
      rrect(14, 14, 40, 10, 2, (lx, ly) => ly < 17 ? "5" : ly > 20 ? "3" : "4");
      for (let x = 20; x <= 48; x += 7) {
        rect(x, 17, 3, 3, "2");
        dot(x, 17, "1");
      }
    });
    if (f >= 7 && f < 15) {
      sparkle(10, 26, f < 11 ? 2 : 1, "o", "p");
      sparkle(58, 24, f < 11 ? 1 : 2, "o", "p");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const o = i * 4, p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tearoff_calendar_16bit;
},
function(){
const hypno_spiral_16bit = (() => {
  // 催眠うずまき
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 楕円の輪
  function ring(cx, cy, rx, ry, w, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(34 + (x - 34) * SC + VX), Y = Math.round(34 + (y - 34) * SC + VY);
    post.push([X, Y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      post.push([X - k, Y, col], [X + k, Y, col], [X, Y - k, col], [X, Y + k, col]);
    }
  }

  const SC = 0.91, VX = 0, VY = 0;
  function scene(f) {
    const ph = f / N;
    shape(5, 5, 63, 63, (lx, ly) => {
      const dx = lx - 34, dy = ly - 34, r = Math.hypot(dx, dy);
      if (r > 27) return null;
      let v = Math.atan2(dy, dx) / Math.PI + Math.sqrt(r) * 0.82 + ph * 4;
      v = ((v % 2) + 2) % 2;
      const arm = v < 1 ? 0 : 1, u = v - arm;
      const lit = u < 0.18 ? 0 : u < 0.55 ? 2 : u < 0.8 ? 1 : 0;
      const depth = r < 7 ? -1 : 0;
      const k = Math.max(0, lit + depth);
      return arm ? ["S", "T", "U"][k] : ["P", "Q", "R"][k];
    });
    part(() => {
      ell(34, 34, 2.6, 2.6, "Pvv");
    }, "P");
    ring(34, 34, 27, 27, 1.6, (lx, ly) => lx + ly < 60 ? "R" : "P");
    for (let i = 0; i < 4; i++) {
      const a = ph * TAU + i * TAU / 4 + 0.3;
      const rr = 27;
      const x = 34 + Math.cos(a) * rr, y = 34 + Math.sin(a) * rr;
      part(() => {
        const p = [];
        for (let k = 0; k < 10; k++) {
          const q = -Math.PI / 2 + k * Math.PI / 5 + ph * TAU * 2, d = k & 1 ? 2.2 : 4.8;
          p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
        }
        poly(p, "o");
        ell(x, y, 1.4, 1.4, "p");
      });
    }
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const a = i * TAU / 6 + ph * TAU * 2 + t * 2, rr = 24 - t * 20;
      if (t < 0.85) sparkle(34 + Math.cos(a) * rr, 34 + Math.sin(a) * rr, t < 0.35 ? 1 : 0, "p", "W");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const o = i * 4, p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hypno_spiral_16bit;
}
]);
