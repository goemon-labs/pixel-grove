window.pixelBatch("5191-16bit",[
function(){
const gerenuk_16bit = (() => {
  // 首長ガゼルのジェレヌク
  const PAL = {
    K: "#251728", a: "#5e2a18", b: "#8e4222", c: "#b95e2c", d: "#da8640", e: "#eeae68",
    w: "#fff6e4", x: "#e6d2b0", h: "#4a3430", i: "#76564a", l: "#1e5a32", m: "#35883a",
    n: "#63b444", o: "#9ed85c", p: "#5c3a26", q: "#85573a", r: "#ad7c50", z: "#f0a090"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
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
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const chew = Math.floor(f / 4) % 2;
    const reach = Math.round(Math.sin(ph));
    // 木の幹と枝
    part(() => {
      seg(58, 58, 57, 30, 3.6, 3, "pqr");
      seg(57, 30, 56, 14, 3, 2, "pqr");
      seg(57, 26, 49, 17, 2, 1.2, "pqr");
    });
    const leaf = (x, y, r, k) => {
      const dx = Math.round(Math.sin(ph * 2 + k) * 0.7);
      part(() => ell(x + dx, y, r, r * 0.8, "lmno"));
      line(x + dx - 2, y + 1, x + dx + 2, y - 2, "l");
    };
    leaf(57, 10, 4.6, 0); leaf(50, 9, 4.4, 1); leaf(56, 16, 4.6, 2); leaf(46, 13, 4, 3); leaf(58, 24, 3.6, 4); leaf(51, 20, 3.4, 5);
    // 奥の脚
    part(() => {
      path([[25, 40], [31, 49], [27, 54], [29, 59]], 3, 1.5, "abb");
    });
    put(29, 59, "h"); put(30, 60, "h"); put(29, 60, "h");
    // しっぽ
    const tail = Math.round(Math.sin(ph * 3) * 2);
    part(() => path([[19, 38], [13, 41], [11 + tail, 47]], 2.2, 1, "bcd"));
    put(11 + tail, 47, "h"); put(11 + tail, 48, "h");
    // 手前の後ろ脚
    part(() => {
      path([[21, 41], [24, 49], [18, 54], [20, 59]], 4, 1.6, "bcde");
    });
    part(() => poly([[18, 58], [22, 58], [24, 61], [18, 61]], "hi"));
    // 胴
    part(() => {
      seg(22, 41, 32, 30, 8, 6.4, "abcde");
    });
    seg(27, 42, 34, 34, 2.6, 2, "xw");
    path([[18, 38], [23, 33], [31, 25]], 2.2, 2, "ab");
    // 首
    const hx = 39 + reach, hy = 13;
    part(() => path(bez([31, 30], [39, 25], [hx - 1, hy + 2], 8), 4.6, 2.8, "bcde"));
    path(bez([34, 31], [41, 25], [hx + 1, hy + 4], 8), 1, 0.7, "x");
    // 前脚（幹にかける）
    part(() => {
      path([[33, 33], [43, 36], [44, 45]], 2.6, 1.4, "abc");
      path([[34, 30], [46, 31], [53, 28]], 2.6, 1.4, "bcde");
    });
    part(() => {
      ell(44, 46, 1.6, 2, "h");
      ell(54, 28, 2, 1.8, "h");
    });
    // 耳と角
    const ear = [0, 0, 1, 2, 1, 0, 0, 0][Math.floor(f / 3) % 8];
    part(() => {
      path([[hx - 1, hy - 3], [hx - 4, hy - 7], [hx - 3, hy - 10]], 1.3, 0.7, "hi");
    });
    part(() => {
      seg(hx - 3, hy - 2, hx - 10, hy - 6 + ear * 2, 2.8, 1, "bcde");
    });
    line(hx - 4, hy - 2, hx - 8, hy - 5 + ear * 2, "z");
    // 頭
    part(() => {
      ell(hx, hy, 5, 4.6, "cde");
      seg(hx + 1, hy, hx + 8, hy + 2 + chew * 0.5, 3.6, 2, "cde");
    });
    ell(hx + 1, hy - 1, 2.8, 2.4, "w");
    rect(hx + 1, hy - 2, 2, 3, "K");
    put(hx + 1, hy - 2, "w");
    ell(hx + 7, hy + 3 + chew, 2, 1.2, "w");
    put(hx + 9, hy + 1, "h");
    // くわえた葉
    part(() => ell(hx + 10, hy + 4 + chew, 2.6, 1.8, "mno"));
    // 落ち葉
    const p = f / N;
    const fx = 49 + Math.sin(p * 10) * 3, fy = 28 + p * 28;
    glint(fx, fy, "n"); glint(fx + 1, fy, "o"); glint(fx - 1, fy + 1, "m");
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gerenuk_16bit;
},
function(){
const red_eyed_frog_16bit = (() => {
  // アカメアマガエル
  const PAL = {
    K: "#251728", a: "#0f4a30", b: "#1d7a34", c: "#36ac34", d: "#6cd83c", e: "#b4f25c",
    f: "#134028", g: "#1f6036", h: "#2e8440", i: "#4aa850", o: "#c8540e", p: "#f88a18",
    q: "#ffc040", r: "#8e0a10", s: "#d81c1c", t: "#ff5a3c", u: "#1c4cc0", v: "#3c86f0",
    w: "#ffffff", x: "#f4f0c8", y: "#d0d498", z: "#ffe86a"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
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
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 葉と茎
    part(() => seg(7, 62, 20, 50, 2.4, 2, "fgh"));
    part(() => poly([[14, 55], [10, 40], [16, 24], [30, 13], [46, 9], [62, 6], [60, 24], [54, 42], [42, 54], [28, 58]], "ghhi"));
    path([[16, 53], [34, 34], [59, 9]], 1.2, 0.6, "i");
    for (const [x, y, dx, dy] of [[24, 45, -11, -5], [24, 45, 5, 10], [36, 32, -8, -12], [36, 32, 14, 3], [48, 20, -5, -8], [48, 20, 9, 3]]) {
      line(x, y, x + dx, y + dy, "g");
    }
    const breathe = (Math.sin(ph * 3) + 1) / 2;
    // 後ろ脚
    for (const s of [-1, 1]) {
      part(() => {
        seg(34 + s * 11, 43, 34 + s * 22, 39, 5.4, 4.2, "bcd");
        seg(34 + s * 22, 40, 34 + s * 16, 52, 3.8, 2.8, "bcd");
      });
      part(() => {
        seg(34 + s * 17, 45, 34 + s * 12, 48, 2.2, 2.2, "uv");
      });
      for (const [dx, dy] of [[24, 56], [19, 59], [13, 58]]) {
        part(() => {
          seg(34 + s * 16, 52, 34 + s * dx, dy, 1.5, 1.3, "opq");
          ell(34 + s * dx, dy, 2.2, 2, "opq");
        });
      }
    }
    // 胴
    part(() => ell(34, 40, 14, 13, "abcde"));
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        seg(34 + s * 13, 36 + k * 5, 34 + s * 8, 38 + k * 5, 1.4, 1, "u");
        put(34 + s * 12, 36 + k * 5, "z");
      }
    }
    // 白い腹
    part(() => ell(34, 45, 8.4, 7.6, "yxxw"));
    // 頭
    part(() => ell(34, 29, 18, 11, "bcde"));
    // のど
    const th = 3.4 + breathe * 3.2;
    part(() => ell(34, 37 + th * 0.4, 6 + breathe * 3, th, "yxxw"));
    // 口
    path([[19, 31], [25, 35], [34, 36], [43, 35], [49, 31]], 0.6, 0.6, "a");
    put(31, 27, "a"); put(37, 27, "a");
    // 目
    const d = f % 24;
    const lid = d === 18 || d === 22 ? 0.5 : d >= 19 && d <= 21 ? 1 : 0;
    for (const s of [-1, 1]) {
      const ex = 34 + s * 13, ey = 21;
      part(() => ell(ex, ey, 8.6, 8.4, "bcde"));
      part(() => ell(ex, ey, 6.4, 6.4, "rsst"));
      const lx = Math.round(Math.sin(ph) * 1);
      rect(ex + lx - 1, ey - 4, 2, 9, "K");
      put(ex + lx, ey - 5, "K"); put(ex + lx, ey + 5, "K");
      rect(ex - 4, ey - 3, 2, 2, "w");
      put(ex + 3, ey + 3, "t");
      if (lid) {
        const edge = ey - 7 + lid * 14;
        area(ex - 7, ey - 7, ex + 7, Math.min(edge, ey + 7), (x, y) => {
          const nx = x - ex, ny = y - ey;
          if (nx * nx + ny * ny > 44) return null;
          return y > edge - 1 ? "a" : nx + ny < -3 ? "e" : "d";
        });
        if (lid === 1) line(ex - 5, ey + 2, ex + 5, ey + 2, "a");
      }
    }
    // 前脚と指
    for (const s of [-1, 1]) {
      part(() => seg(34 + s * 13, 36, 34 + s * 10, 50, 3.6, 2.8, "bcd"));
      for (const [dx, dy] of [[15, 53], [10, 57], [5, 54]]) {
        part(() => {
          seg(34 + s * 10, 50, 34 + s * dx, dy, 1.5, 1.2, "opq");
          ell(34 + s * dx, dy, 2.1, 1.9, "opq");
        });
      }
    }
    // 露
    part(() => ell(52, 20 + Math.round(Math.sin(ph)), 2, 2.4, "vww"));
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return red_eyed_frog_16bit;
},
function(){
const pistol_shrimp_16bit = (() => {
  // テッポウエビ
  const PAL = {
    K: "#251728", a: "#6c1616", b: "#a82c1c", c: "#dc4e28", d: "#f8824a", e: "#ffb884",
    x: "#f8ead4", y: "#dcc0a0", u: "#2a7ac8", v: "#62bcf0", w: "#ffffff", z: "#c4ecff",
    s: "#c8a060", t: "#e8cc8c"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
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
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const phase = f % 24;
    const open = phase < 12 ? Math.min(1, phase / 8) : 0;
    const snap = phase >= 12 ? (phase - 12) / 12 : -1;
    const bob = Math.round(Math.sin(ph * 2));
    // 砂地
    part(() => ell(25, 59, 20, 4, "st"));
    // 触角
    path(bez([30, 33 + bob], [30, 6], [8, 9 + Math.sin(ph) * 3], 14), 0.8, 0.5, "c");
    path(bez([32, 33 + bob], [44, 12], [56, 10 - Math.sin(ph) * 3], 14), 0.8, 0.5, "b");
    // 脚
    for (let k = 0; k < 5; k++) {
      const x = 14 + k * 5, w = Math.round(Math.sin(ph * 4 + k * 1.3));
      part(() => path([[x + 2, 45 + bob], [x - 1 + w, 52 + bob], [x + 1 + w, 57]], 1.5, 0.9, "cd"));
    }
    // 尾扇
    for (const [ex, ey] of [[8, 51], [9, 56], [15, 58]]) {
      part(() => seg(13, 48 + bob, ex, ey, 2, 3.6, "bcde"));
      line(12, 49 + bob, ex, ey, "x");
    }
    // 腹の節
    const segs = [[14, 46, 5.6], [17, 41, 6.6], [22, 37, 7.6], [28, 37, 8.6]];
    for (const [x, y, r] of segs) {
      part(() => ell(x, y + bob, r, r * 0.95, "abcde"));
    }
    for (const [x, y, r] of segs) {
      const gx = x, gy = y + bob;
      path(bez([gx - 2, gy - r + 1], [gx + 2, gy], [gx - 1, gy + r - 1], 6), 1, 1, "x");
    }
    // 頭胸部
    part(() => {
      ell(33, 39 + bob, 9, 8, "abcde");
      poly([[36, 32 + bob], [47, 33 + bob], [40, 38 + bob]], "cd");
    });
    path(bez([29, 34 + bob], [34, 39], [31, 46 + bob], 6), 1, 1, "x");
    // 目
    part(() => ell(40, 33 + bob, 3, 3, "K"));
    put(39, 32 + bob, "w");
    // 小さいはさみ
    part(() => {
      path([[33, 44 + bob], [36, 53], [42, 54]], 2, 1.6, "bcd");
      seg(42, 54, 49, 52, 2.4, 0.8, "cde");
      seg(42, 55, 48, 57, 1.8, 0.7, "bcd");
    });
    // 大きいはさみ
    part(() => path([[35, 43 + bob], [37, 48], [40, 46]], 3, 3, "bcd"));
    const gap = open * 6;
    part(() => {
      seg(43, 47, 56, 49 + gap * 0.2, 4.4, 1.2, "abcd");
    });
    part(() => {
      seg(42, 43, 51, 40 - gap * 0.6, 6.4, 5, "bcde");
      seg(51, 40 - gap * 0.6, 58, 45 - gap * 1.5, 4.4, 1.2, "bcde");
    });
    line(44, 39 - gap * 0.3, 52, 37 - gap * 0.6, "x");
    for (const [x, y] of [[43, 44], [48, 41], [53, 41]]) put(x, y - gap * 0.4, "a");
    // 衝撃の泡
    if (snap >= 0) {
      const cx = 57, cy = 46;
      if (snap < 0.25) sparkle(58, 47, 4, "v", "w");
      const r = 4 + snap * 14;
      for (let k = -8; k <= 8; k++) {
        const a = -0.55 + k * 0.13;
        const x = cx - 4 + Math.cos(a) * r, y = cy - 6 + Math.sin(a) * r;
        if (x < 62 && snap < 0.75) { glint(x, y, "v"); if (snap < 0.45) glint(x - 1, y, "z"); }
      }
      for (const [dx, dy, br] of [[2, -13, 3], [3, -5, 2.4], [-5, -19, 2.2], [4, -23, 1.8]]) {
        const br2 = br * (1 - snap * 0.5);
        part(() => ell(cx + dx * snap, cy + dy * snap - 2, br2, br2, "vzw"));
      }
    } else {
      for (const [x, y, k] of [[55, 22, 0], [50, 14, 0.5]]) {
        const p = (f / 24 + k) % 1;
        part(() => ell(x + Math.sin(p * 7), y + 8 - p * 8, 1.8, 1.8, "vzw"));
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pistol_shrimp_16bit;
},
function(){
const lantern_bug_16bit = (() => {
  // 長鼻のビワハゴロモ
  const PAL = {
    K: "#251728", a: "#3a241c", b: "#5e3c28", c: "#86593a", d: "#ae8050", r: "#8e0e1c",
    s: "#d02428", t: "#ff6246", g: "#125c4a", h: "#1e8a64", i: "#3cba74", j: "#90e488",
    o: "#d87a0c", p: "#ffb41c", q: "#ffe650", w: "#ffffff", x: "#f4e8c8", u: "#2c56b8",
    v: "#5c94ee", m: "#4a7a30", n: "#76a840"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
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
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const open = Math.max(0, Math.min(1, 0.5 - Math.cos(ph) * 0.85));
    // 幹
    part(() => rect(23, 6, 22, 56, "aabcd"));
    for (const [x, y, l] of [[26, 8, 12], [31, 45, 14], [40, 12, 9], [37, 52, 8], [27, 30, 10], [42, 36, 13]]) {
      line(x, y, x + 1, y + l / 2, "a");
      line(x + 1, y + l / 2, x, y + l, "a");
      line(x + 1, y + 1, x + 1, y + l / 2 - 1, "d");
    }
    part(() => ell(24, 52, 3, 4, "mn"));
    part(() => ell(43, 9, 3, 3, "mn"));
    // 脚
    for (const s of [-1, 1]) {
      part(() => {
        path([[34 + s * 4, 30], [34 + s * 12, 24], [34 + s * 15, 27]], 1.2, 1, "ab");
        path([[34 + s * 4, 36], [34 + s * 13, 36], [34 + s * 15, 41]], 1.2, 1, "ab");
        path([[34 + s * 4, 41], [34 + s * 11, 49], [34 + s * 12, 55]], 1.2, 1, "ab");
      });
    }
    // 腹
    part(() => ell(34, 44, 5.4, 12, "opq"));
    for (let y = 38; y < 54; y += 4) line(31, y, 37, y, "K");
    // 翅（角度で開閉）
    const wing = (s, ang, len, wid, fn) => {
      const rx = 34 + s * 3, ry = 30;
      const ux = s * Math.sin(ang), uy = Math.cos(ang);
      const vx = s * Math.cos(ang), vy = -Math.sin(ang);
      const pt = (a, b) => [rx + ux * a * len + vx * b * wid, ry + uy * a * len + vy * b * wid];
      part(() => poly([pt(0, -0.15), pt(0.3, 0.75), pt(0.75, 1), pt(1, 0.45), pt(0.95, -0.35), pt(0.55, -0.65), pt(0.2, -0.45)], (x, y) => {
        const a = ((x - rx) * ux + (y - ry) * uy) / len, b = ((x - rx) * vx + (y - ry) * vy) / wid;
        return fn(a, b, x, y);
      }));
      return pt;
    };
    for (const s of [-1, 1]) {
      if (open > 0.08) {
        const pt = wing(s, 0.12 + open * 0.95, 25, 10 * (0.4 + open * 0.6), a => a > 0.82 ? "a" : a > 0.68 ? "u" : a > 0.3 ? "p" : "q");
        if (open > 0.35) {
          const e = pt(0.55, 0.15), k = open;
          part(() => ell(e[0], e[1], 5 * k, 5 * k, "a"));
          ell(e[0], e[1], 3.8 * k, 3.8 * k, "q");
          ell(e[0], e[1], 2.2 * k, 2.2 * k, "u");
          ell(e[0], e[1], 1.1, 1.1, "K");
          put(e[0] - 1, e[1] - 1, "w");
        }
      }
      wing(s, 0.04 + open * 1.9, 24 + open * 2, 8, (a, b, x, y) => {
        const cell = (x * 2 + y * 3) % 11 === 0;
        const spot = [[0.3, 0.2], [0.55, -0.1], [0.62, 0.55], [0.82, 0.15]].some(([sa, sb]) => (a - sa) * (a - sa) * 36 + (b - sb) * (b - sb) * 5 < 0.42);
        if (spot) return b > 0.3 ? "q" : "x";
        if (a > 0.86) return "o";
        return cell ? "j" : b > 0.45 ? "i" : b > -0.1 ? "h" : "g";
      });
    }
    // 胸と頭
    part(() => ell(34, 32, 6, 6.6, "ghij"));
    part(() => ell(34, 24, 5.4, 4.6, "opq"));
    for (const s of [-1, 1]) {
      part(() => ell(34 + s * 5.5, 24, 2.8, 2.8, "aab"));
      put(34 + s * 6 - 1, 23, "w");
      part(() => path([[34 + s * 4, 27], [34 + s * 8, 28]], 1.2, 1, "st"));
    }
    line(34, 28, 34, 36, "g");
    // 長い鼻
    const nod = Math.sin(ph * 2) * 1.5;
    part(() => path(bez([34, 21], [31, 10], [43 + nod, 6], 10), 3.2, 1.6, "rsst"));
    put(43 + nod, 6, "q"); put(42 + nod, 6, "w");
    for (let k = 0; k < 4; k++) put(33 + (k > 1 ? k - 1 : 0), 18 - k * 2.6, "x");
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lantern_bug_16bit;
},
function(){
const bun_cha_16bit = (() => {
  // 炭火焼き肉のブンチャー
  const PAL = {
    K: "#251728", a: "#20406c", b: "#3a68a4", c: "#6498d0", d: "#b8d8f4", w: "#ffffff",
    x: "#e8e4d8", y: "#c4bcae", s: "#a8601c", t: "#d68a28", u: "#f2b84c", m: "#4a1e14",
    n: "#7e3418", o: "#b4551e", p: "#e2863a", g: "#1c6030", h: "#38983c", i: "#76cc4c",
    r: "#d82c24", q: "#ff8a30", j: "#8a5426", k: "#c4853c", l: "#ecbc6c"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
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
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 麺と香草の皿
    part(() => ell(19, 53, 14, 8.6, "cdw"));
    part(() => ell(18, 50, 12.4, 6.4, "cd"));
    // 香草の山
    for (const [x, y, rx, ry] of [[10, 42, 5, 4], [16, 37, 4.6, 5], [23, 41, 5, 4], [13, 47, 5, 3.6], [8, 48, 3.6, 3]]) {
      part(() => ell(x, y, rx, ry, "ghi"));
      line(x - 2, y + 2, x + 2, y - 2, "g");
    }
    // 米麺の山
    part(() => ell(20, 49, 10, 6.4, "yxww"));
    for (let k = 0; k < 4; k++) {
      path(bez([12, 46 + k * 2.6], [20, 41 + k * 3.4], [28, 48 + k * 2], 8), 0.6, 0.6, "y");
    }
    // 甘酢だれの鉢
    part(() => {
      area(27, 40, 61, 62, (x, y) => {
        const nx = (x - 45) / 16, ny = (y - 42) / 19;
        if (y < 42 || nx * nx + ny * ny > 1) return null;
        if (y === 49 || y === 52) return "d";
        if (y === 50 || y === 51) return (x + y) % 4 < 2 ? "a" : "d";
        return x < 36 ? "c" : x > 53 ? "a" : "b";
      });
    });
    part(() => rect(37, 60, 17, 3, "abc"));
    part(() => ell(45, 42, 16, 6.4, "cdww"));
    ell(45, 42.5, 13.6, 4.6, "s");
    ell(45, 43.5, 12, 3.4, "t");
    ell(40, 42, 4, 1.4, "u");
    // 焼き肉
    for (const [x, y, rx] of [[50, 40, 5], [40, 44, 4.4], [54, 44, 4], [47, 45, 4.4]]) {
      part(() => ell(x, y, rx, 3.2, "mnop"));
      line(x - 2, y - 1, x, y + 1, "m");
      line(x + 1, y - 2, x + 3, y, "m");
    }
    rect(36, 41, 2, 2, "q"); rect(57, 42, 2, 1, "r"); put(46, 39, "i"); put(47, 40, "h");
    // 箸で麺を運ぶ
    const c = (1 - Math.cos(ph)) / 2;
    const dip = Math.max(0, (c - 0.6) / 0.4);
    const tx = 17 + c * 27, ty = 34 - Math.sin(c * Math.PI) * 13 + dip * 4;
    const bottom = c < 0.3 ? 47 : Math.min(43, ty + 17);
    for (let k = -2; k <= 2; k++) {
      part(() => path(bez([tx + k, ty], [tx + k * 2.6 + Math.sin(ph * 3 + k) * 2, (ty + bottom) / 2], [tx + k * 1.7, bottom - Math.abs(k)], 8), 1, 0.9, "xw"));
    }
    part(() => ell(tx, ty, 4, 2.6, "yxww"));
    part(() => {
      seg(tx - 2, ty + 1, tx + 14, ty - 14, 1, 1.5, "jkl");
      seg(tx + 2, ty + 2, tx + 17, ty - 10, 1, 1.5, "jkl");
    });
    // 湯気
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k * 0.5) % 1;
      const x = 55 + k * 5 - 2, y = 34 - p * 14;
      for (let j = 0; j < 7; j++) {
        const sx = x + Math.sin((j + p * 12) * 0.9) * 1.6, sy = y - j;
        if (p < 0.85 && sy > 4) { glint(sx, sy, "c"); glint(sx + 1, sy, "d"); }
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bun_cha_16bit;
},
function(){
const feijoada_16bit = (() => {
  // 黒豆煮込みフェイジョアーダ
  const PAL = {
    K: "#251728", a: "#4a1e16", b: "#7a3420", c: "#a85030", d: "#d07444", e: "#eea066",
    m: "#150a10", n: "#2e161c", o: "#4c2a30", p: "#7c5058", r: "#8a1e18", s: "#c23a26",
    t: "#e8684a", u: "#ffc0a0", x: "#c8d0e4", y: "#f0f2fa", w: "#ffffff", g: "#c85c0c",
    h: "#ff9418", i: "#ffc43c", j: "#ffea98", k: "#2a6a34", l: "#58b040"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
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
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 取っ手
    for (const s of [-1, 1]) {
      part(() => path([[30 + s * 21, 34], [30 + s * 24, 35], [30 + s * 24, 40], [30 + s * 20, 42]], 2.4, 2.4, "abcd"));
    }
    // 素焼き鍋
    part(() => {
      area(6, 34, 54, 58, (x, y) => {
        const nx = (x - 30) / 23, ny = (y - 34) / 23;
        if (y < 34 || nx * nx + ny * ny > 1) return null;
        const v = 0.6 - nx * 0.45 - ny * 0.35;
        return "abcde"[Math.max(0, Math.min(4, Math.floor(v * 5)))];
      });
    });
    path([[10, 45], [18, 48], [30, 49], [42, 48], [50, 45]], 0.6, 0.6, "a");
    for (let x = 14; x <= 46; x += 8) { put(x, 51, "e"); put(x + 1, 52, "e"); put(x + 2, 51, "e"); }
    part(() => ell(30, 34, 23, 9, "bcde"));
    ell(30, 34.5, 19.5, 6.8, "n");
    // 黒豆
    for (let i = 0; i < 26; i++) {
      const x = 14 + (i * 13) % 33, y = 31 + (i * 5) % 9;
      if ((x - 30) * (x - 30) / 340 + (y - 34.5) * (y - 34.5) / 36 > 1) continue;
      ell(x, y, 2.4, 1.8, "mnop");
    }
    // 腸詰め
    for (const [x, y] of [[20, 33], [34, 37], [40, 31], [27, 29]]) {
      part(() => ell(x, y, 4.2, 3, "rsst"));
      ell(x, y - 0.5, 2.6, 1.7, "t");
      put(x - 1, y - 1, "u"); put(x + 1, y, "r");
    }
    // ぐつぐつの泡
    for (const [x, y, k] of [[27, 36, 0], [44, 35, 9], [15, 35, 17], [33, 31, 5]]) {
      const p = (f + k) % 24;
      if (p < 12) {
        const r = 1 + p * 0.2;
        part(() => ell(x, y - p * 0.1, r, r, "nopp"));
        put(x - 1, y - 1 - Math.floor(p * 0.1), "y");
      } else if (p < 15) {
        const r = 2 + (p - 12) * 1.5;
        for (let a = 0; a < 6; a++) glint(x + Math.cos(a * TAU / 6) * r, y - 2 + Math.sin(a * TAU / 6) * r * 0.7, "e");
      }
    }
    // 輪切りの橙
    const orange = (x, y, r) => {
      part(() => ell(x, y, r, r, "g"));
      ell(x, y, r - 1.2, r - 1.2, "j");
      ell(x, y, r - 2.2, r - 2.2, "hi");
      for (let a = 0; a < 6; a++) line(x, y, x + Math.cos(a * TAU / 6 + 0.3) * (r - 2), y + Math.sin(a * TAU / 6 + 0.3) * (r - 2), "j");
    };
    orange(46, 28, 7.6);
    orange(53, 34, 5.8);
    // 白飯の小皿
    part(() => poly([[39, 52], [60, 52], [57, 61], [43, 61]], "abcd"));
    part(() => {
      ell(49.5, 51, 9, 6, "xyww");
      ell(46, 52, 5, 3.6, "xyw");
      ell(54, 52, 4.6, 3.6, "xyy");
    });
    for (const [x, y] of [[47, 49], [52, 47], [55, 50], [50, 52], [44, 52]]) { put(x, y, "x"); put(x + 1, y - 1, "w"); }
    part(() => ell(53, 46, 3, 1.6, "kll"));
    // 湯気
    for (let k = 0; k < 3; k++) {
      const p = (f / 24 + k / 3) % 1;
      const x = 14 + k * 9, y = 26 - p * 14;
      for (let j = 0; j < 8; j++) {
        const sx = x + Math.sin((j + p * 14) * 0.8 + k) * 2, sy = y - j;
        if (p < 0.85 && sy > 3) { glint(sx, sy, "x"); glint(sx + 1, sy, "y"); }
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return feijoada_16bit;
},
function(){
const alfajor_16bit = (() => {
  // アルファホール
  const PAL = {
    K: "#251728", a: "#8a5220", b: "#bc7c34", c: "#e2a954", d: "#f8d284", e: "#fff0c0",
    m: "#5a2408", n: "#8e4210", o: "#c26a1a", p: "#ee9a34", q: "#ffc870", w: "#ffffff",
    x: "#e8e0f0", s: "#3a68a4", t: "#6498d0", u: "#b8d8f4"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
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
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph)) / 2;
    const disc = (x, y, rx, ry) => {
      part(() => {
        ell(x, y + 4, rx, ry, "abbc");
        rect(x - rx, y, rx * 2 + 1, 4, "bbc");
      });
      part(() => ell(x, y, rx, ry, "bcdde"));
      for (let k = 0; k < 14; k++) {
        const px = Math.round(x + Math.cos(k * 2.4) * rx * (0.25 + (k % 4) * 0.19));
        const py = Math.round(y + Math.sin(k * 2.4) * ry * (0.25 + (k % 4) * 0.19));
        put(px, py, k % 2 ? "b" : "e");
      }
    };
    const sugar = (x, y, rx, ry) => {
      for (let k = 0; k < 34; k++) {
        const r = Math.sqrt((k + 0.5) / 34) * 0.82, a = k * 2.39996;
        const px = Math.round(x + Math.cos(a) * rx * r), py = Math.round(y + Math.sin(a) * ry * r);
        put(px, py, k % 3 ? "w" : "x");
        if (k % 4 === 0) put(px + 1, py, "w");
      }
    };
    const caramel = (x, y, rx, ry, drip) => {
      part(() => {
        ell(x, y + 3.4, rx + 1, ry, "mnop");
        rect(x - rx - 1, y, rx * 2 + 3, 3, "nop");
        ell(x, y, rx + 1, ry, "nopp");
        if (drip) seg(x - rx * 0.5, y + ry, x - rx * 0.5, y + ry + 5 + pull * 2, 2.4, 2, "nop");
      });
      line(x - rx + 2, y + ry + 1, x - 2, y + ry + 2, "q");
    };
    // 皿
    part(() => ell(34, 54, 27, 9, "stuu"));
    ell(34, 53, 23, 6.4, "u");
    // 割れた方（奥・右上）
    const gap = 1 + pull * 7;
    const lx = 33 - gap * 0.6, rx = 45 + gap * 0.6;
    // 割った半円。cy は上の生地の中心
    const half = (cx, cy, side) => {
      const layer = (dy, rx, ry, th, fn) => part(() => {
        area(cx - rx, cy + dy - ry, cx + rx, cy + dy + ry + th, (x, y) => {
          const t = (x - cx) * side;
          const nx = (x - cx) / rx;
          if (t < Math.round(Math.sin((y - cy) * 1.9) * 1.2) || nx * nx > 1) return null;
          const h = ry * Math.sqrt(1 - nx * nx), v = y - cy - dy;
          if (v < -h || v > h + th) return null;
          return fn(x, y, v, h);
        });
      });
      const cookie = (x, y, v, h) => v > h - 1 ? (v > h + 1 ? "b" : "c") : v < -h + 2 ? "e" : "d";
      layer(9, 13, 4.4, 3, cookie);
      layer(5, 13.5, 4, 2, (x, y, v, h) => v > h ? "n" : v < -h + 2 ? "q" : "p");
      layer(0, 13, 5.4, 3, cookie);
      sugar(cx + side * 6, cy - 0.5, 6.5, 4);
    };
    half(lx - 1, 20, -1);
    half(rx - 1, 20, 1);
    // 伸びるキャラメル
    for (const [dy, sag, r] of [[25, 3, 1.3], [28, 5, 1]]) {
      const a = lx - 1, b = rx - 1;
      part(() => path(bez([a, dy], [(a + b) / 2, dy + sag * (1.4 - pull)], [b, dy], 10), r, r, "opq"));
    }
    // かけら
    for (let k = 0; k < 4; k++) {
      const p = (f / 24 + k / 4) % 1;
      const x = 42 + k * 2.4 - 2 + Math.sin(k * 2 + p * 3) * 2, y = 33 + p * 16;
      glint(x, y, "c"); if (k % 2) glint(x + 1, y, "b");
    }
    // 丸ごとの一個（手前・左下）
    disc(24, 49, 15, 6.6);
    caramel(24, 41, 14, 6, true);
    disc(24, 36, 15, 7);
    sugar(24, 36, 14, 6);
    // 粉糖のきらめき
    if (f % 16 < 6) sparkle(12, 27, f % 16 < 3 ? 2 : 1, "x", "w");
    if ((f + 8) % 16 < 6) sparkle(53, 45, (f + 8) % 16 < 3 ? 2 : 1, "x", "w");
    for (let k = 0; k < 7; k++) {
      const p = (f / 48 + k / 7) % 1;
      const x = 10 + (k * 11) % 28, y = 12 + p * 18;
      glint(x, y, "x");
    }
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return alfajor_16bit;
},
function(){
const shingen_mochi_16bit = (() => {
  // きな粉の信玄風もち
  const PAL = {
    K: "#251728", a: "#2e1420", b: "#4a2430", c: "#6e3a3c", d: "#a0604c", m: "#a87428",
    n: "#cc9838", o: "#e8bc58", p: "#fada88", q: "#fff0bc", r: "#7a1a20", s: "#b02c30",
    t: "#e05848", g: "#6c8ab0", h: "#a8c8e4", i: "#e0f2fc", w: "#ffffff", j: "#c89458",
    k: "#f0cc90", l: "#3a8a44"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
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
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 四角い器
    part(() => poly([[7, 41], [24, 33], [52, 36], [52, 40], [37, 47], [7, 46]], "rs"));
    part(() => poly([[10, 42], [25, 35], [49, 38], [36, 45]], "rr"));
    // きな粉餅
    const cube = (x, y, s) => {
      part(() => {
        poly([[x - s, y - 3], [x + s - 2, y - 1], [x + s - 2, y + s], [x - s, y + s - 2]], "no");
        poly([[x + s - 2, y - 1], [x + s + 2, y - 4], [x + s + 2, y + s - 3], [x + s - 2, y + s]], "mn");
        poly([[x - s, y - 3], [x - s + 5, y - 6], [x + s + 2, y - 4], [x + s - 2, y - 1]], "pq");
      });
      for (let k = 0; k < 9; k++) {
        const px = x - s + 1 + (k * 5) % (s * 2 - 3), py = y - 1 + (k * 3) % s;
        put(px, py, k % 2 ? "p" : "m");
      }
    };
    cube(31, 34, 7);
    cube(18, 40, 7);
    cube(36, 42, 7);
    // 器の手前
    part(() => poly([[7, 44], [37, 49], [37, 61], [10, 56]], "rsst"));
    part(() => poly([[37, 49], [52, 40], [50, 52], [37, 61]], "rrs"));
    line(8, 45, 36, 50, "t");
    line(38, 49, 51, 41, "s");
    for (const [x, y] of [[17, 52], [27, 54]]) {
      for (let a = 0; a < 5; a++) ell(x + Math.cos(a * TAU / 5 - 1.57) * 2.4, y + Math.sin(a * TAU / 5 - 1.57) * 2.4, 1.4, 1.4, "p");
      put(x, y, "o");
    }
    // こぼれたきな粉
    for (let k = 0; k < 18; k++) {
      const x = 10 + (k * 17) % 44, y = 59 + (k * 3) % 3;
      put(x, y, k % 3 ? "o" : "n");
    }
    // 黒蜜の瓶（傾き）
    const tilt = Math.sin(ph) * 0.1;
    const mouth = [35, 21];
    const ang = 0.62 - tilt;
    const R = (d, w) => [mouth[0] + Math.cos(-ang) * d - Math.sin(-ang) * w, mouth[1] + Math.sin(-ang) * d + Math.cos(-ang) * w];
    part(() => poly([R(4, -3.6), R(8, -7), R(20, -7), R(23, -4), R(23, 4), R(20, 7), R(8, 7), R(4, 3.6)], "ghhi"));
    part(() => poly([R(6, -1), R(10, -5), R(20, -5), R(21, 3), R(18, 5), R(8, 5), R(6, 3)], "abc"));
    part(() => poly([R(0, -3.4), R(6, -3.4), R(6, 3.4), R(0, 3.4)], "hi"));
    part(() => seg(R(0, -4)[0], R(0, -4)[1], R(0, 4)[0], R(0, 4)[1], 1.4, 1.4, "hiw"));
    part(() => poly([R(11, -4.4), R(18, -4.4), R(18, 4.4), R(11, 4.4)], "jk"));
    const lf = R(14.5, 0);
    ell(lf[0], lf[1], 2.6, 2.6, "s");
    put(lf[0], lf[1], "q");
    const hl = R(9, -5.4), hl2 = R(19, -5.4);
    line(hl[0], hl[1], hl2[0], hl2[1], "w");
    // とろりと流れる黒蜜
    const sx = R(0, 3)[0], sy = R(0, 3)[1];
    const wob = Math.sin(ph * 4) * 1.2;
    part(() => path(bez([sx, sy], [30 + wob, 25], [31 - wob * 0.5, 30], 10), 1.6, 1.1, "abcd"));
    // 渦
    const n = 24 + Math.floor((1 - Math.cos(ph)) / 2 * 14);
    const sp = [];
    for (let i = 0; i <= n; i++) {
      const a = i * 0.34 + 0.2, r = 1 + i * 0.2;
      sp.push([31 + Math.cos(a) * r, 30.5 + Math.sin(a) * r * 0.5]);
    }
    for (let i = 0; i < sp.length - 1; i++) {
      line(sp[i][0], sp[i][1] + 1, sp[i + 1][0], sp[i + 1][1] + 1, "b");
      line(sp[i][0], sp[i][1], sp[i + 1][0], sp[i + 1][1], i % 6 < 2 ? "d" : "c");
    }
    ell(31, 30.5, 2.6, 1.8, "bc");
    put(30, 30, "w");
    for (const [x, y, len] of [[26, 33, 5], [37, 31, 4]]) {
      const l = len + Math.round(Math.sin(ph + x));
      line(x, y, x, y + l, "b");
      ell(x, y + l + 1, 1.2, 1.4, "bc");
    }
    const glide = Math.floor(f / 2) % (sp.length - 1);
    put(sp[glide][0], sp[glide][1], "w");
    put(sx + 1, sy + 3 + (f % 12) * 0.6, "d");
    // 爪楊枝
    part(() => seg(17, 40, 9, 22, 1, 1.2, "jk"));
    part(() => ell(9, 22, 2, 2, "lk"));
    if (f % 24 < 6) sparkle(27, 29, f % 24 < 3 ? 2 : 1, "q", "w");
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shingen_mochi_16bit;
},
function(){
const couscous_plate_16bit = (() => {
  // 野菜のクスクス
  const PAL = {
    K: "#251728", a: "#9a6410", b: "#c88a18", c: "#eab428", d: "#fcd848", e: "#fff09a",
    m: "#1c4a7a", n: "#2e72ae", o: "#62a4d6", p: "#d6ecfa", w: "#ffffff", r: "#a83a08",
    s: "#e06010", t: "#ff8c24", u: "#ffb860", g: "#1e5c2c", h: "#3a9038", i: "#80c850",
    j: "#8a5428", k: "#c48a44", l: "#f0c078"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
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
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 皿
    part(() => ell(34, 50, 27.5, 11.4, "mnoo"));
    ell(34, 49, 23.2, 8, "p");
    for (let k = 0; k < 16; k++) {
      const a = k * TAU / 16;
      put(34 + Math.cos(a) * 25.2, 50 + Math.sin(a) * 9.8, "w");
    }
    // 粒の山
    part(() => {
      area(11, 24, 57, 57, (x, y) => {
        const nx = (x - 34) / 22;
        const topY = 26 + nx * nx * 22 + Math.round(Math.sin(x * 1.3));
        const botY = 50 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 6;
        if (Math.abs(nx) > 1 || y < topY || y > botY) return null;
        const v = 0.62 - nx * 0.3 - (y - 30) * 0.012;
        const noise = (x * 7 + y * 11 + x * y) % 5;
        let k = Math.floor(v * 5) + (noise === 0 ? 1 : noise === 1 ? -1 : 0);
        return "abcde"[Math.max(0, Math.min(4, k))];
      });
    });
    // かぼちゃ
    part(() => poly([[13, 40], [19, 31], [28, 33], [30, 44], [18, 47]], "rstt"));
    part(() => path([[13, 40], [19, 31], [28, 33]], 1.8, 1.8, "gh"));
    line(19, 36, 23, 44, "u"); line(25, 37, 27, 42, "u");
    // 人参
    part(() => seg(30, 34, 54, 46, 5.4, 2.4, "rstu"));
    for (const k of [0.2, 0.45, 0.7]) {
      const x = 30 + 24 * k, y = 34 + 12 * k;
      line(x + 1, y - 3, x - 1, y + 1, "r");
    }
    part(() => ell(29, 34, 3, 3.4, "ghi"));
    // ズッキーニ
    part(() => ell(44, 49, 6, 4.6, "gh"));
    ell(44, 49, 4, 3, "e");
    put(43, 48, "i"); put(45, 50, "i"); put(46, 48, "i");
    // ひよこ豆
    for (const [x, y] of [[24, 48], [31, 51], [37, 45], [54, 52], [15, 51], [39, 53], [49, 40]]) {
      part(() => ell(x, y, 3.2, 2.9, "jkl"));
      put(x - 1, y - 1, "e"); put(x + 1, y, "j");
    }
    // 香草
    for (const [x, y] of [[27, 28], [38, 30], [33, 42]]) {
      part(() => {
        ell(x, y, 2.6, 1.6, "ghi");
        ell(x + 2, y - 2, 1.6, 1.8, "hi");
      });
    }
    // お玉と汁
    const sway = Math.round(Math.sin(ph) * 3);
    const lx = 44 + sway, ly = 14 + Math.round(Math.cos(ph));
    part(() => seg(lx + 4, ly - 1, 57, 6, 1.6, 1.8, "jkl"));
    const flow = Math.sin(ph * 4) * 1;
    part(() => path(bez([lx - 7, ly + 1], [lx - 13 + flow, ly + 6], [lx - 11, 30], 10), 1.8, 1.3, "stu"));
    part(() => ell(lx, ly + 1, 8, 5.4, "jjkl"));
    ell(lx - 1, ly - 0.6, 6, 2.4, "st");
    put(lx - 3, ly - 1, "u"); put(lx - 2, ly - 1, "w");
    // しぶき
    for (let k = 0; k < 6; k++) {
      const p = (f / 12 + k / 6) % 1;
      const s = k % 2 ? 1 : -1;
      glint(lx - 11 + s * p * (4 + k % 3 * 2), 29 - Math.sin(p * Math.PI) * 4 + p * 3, p < 0.5 ? "t" : "s");
    }
    // 粒のつや
    const gl = [[22, 36], [42, 33], [33, 38], [18, 49], [49, 46], [36, 27]];
    gl.forEach(([x, y], k) => {
      const p = (f + k * 8) % 24;
      if (p < 6) sparkle(x, y, p === 2 || p === 3 ? 2 : 1, "e", "w");
    });
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return couscous_plate_16bit;
},
function(){
const holter_monitor_16bit = (() => {
  // ホルター心電計
  const PAL = {
    K: "#251728", a: "#4a5070", b: "#737c9c", c: "#a6aec8", d: "#d4daea", e: "#f4f6fc",
    w: "#ffffff", m: "#0c2a24", n: "#165040", g: "#20c060", h: "#8cffb0", r: "#d8303a",
    s: "#ff7a70", y: "#f0b414", z: "#ffe468", u: "#2c6ad8", v: "#72b4ff", k: "#2a2c44",
    l: "#484c70"
  };
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const bg = new Array(S * S).fill("");
  const top = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c, buf) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) (buf || g)[y * S + x] = c;
  }
  // 背面（輪郭なし）と前面（輪郭なし）の画素
  function back(x, y, c) { put(x, y, c, bg); }
  function glint(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // c は色1文字、暗→明の色列、または関数
  function tone(c, v, x, y) {
    if (typeof c === "function") return c(x, y);
    const n = c.length;
    return n === 1 ? c : c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, -0.4 * nx - 0.5 * ny + 0.65 * Math.sqrt(1 - d) + 0.05, x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(c, 1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px, py) =>
      tone(c, 1 - (px - x) / w * 0.55 - (py - y) / h * 0.45, px, py));
  }
  // 太さが変化する丸棒（色列なら立体的に陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, 0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, buf) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, buf);
  }
  // 手前の部品：下の絵と重なる境目に輪郭線を入れる
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && ((i % S > 0 && layer[i - 1]) || (i % S < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = "K";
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
        c = c || bg[i];
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const beat = f % 16;
    const on = beat < 4;
    // 腰のベルト
    part(() => rect(7, 50, 55, 7, "kkl"));
    for (let x = 10; x < 60; x += 4) { put(x, 53, "a"); put(x + 1, 53, "a"); }
    // 導線と電極
    const leads = [
      { e: [11, 30], c: [8, 47], o: [23, 37], col: "rs" },
      { e: [16, 15], c: [27, 27], o: [28, 34], col: "yz" },
      { e: [34, 10], c: [27, 20], o: [34, 34], col: "gh" },
      { e: [52, 15], c: [40, 27], o: [40, 34], col: "uv" },
      { e: [57, 30], c: [60, 47], o: [45, 37], col: "kl" }
    ];
    leads.forEach((l, i) => {
      const sw = Math.sin(f * TAU / 24 + i * 1.3) * 1.5;
      const p = bez(l.o, [l.c[0] + sw, l.c[1]], [l.e[0], l.e[1] + 3], 14);
      part(() => path(p, 1.3, 1.3, l.col));
      const at = p[Math.min(14, Math.floor(beat * 1.2))];
      if (beat < 12) { put(at[0], at[1], "w"); put(at[0] + 1, at[1], "w"); }
    });
    leads.forEach((l, i) => {
      const [x, y] = l.e;
      part(() => ell(x, y, 6, 6, "bcdee"));
      part(() => ell(x, y, 3.2, 3.2, l.col));
      put(x - 1, y - 1, "w");
      part(() => ell(x, y + 4.4, 1.6, 1.8, "ab"));
    });
    // 記録器
    part(() => {
      poly([[19, 34], [21, 32], [47, 32], [49, 34], [49, 59], [47, 61], [21, 61], [19, 59]], "bcdde");
    });
    for (const x of [23, 28, 34, 40, 45]) part(() => rect(x - 1, 31, 3, 3, "ab"));
    part(() => rect(22, 37, 24, 15, "k"));
    rect(23, 38, 22, 13, "m");
    for (let x = 26; x < 45; x += 5) rect(x, 38, 1, 13, "n");
    rect(23, 44, 22, 1, "n");
    // 心電図の波形
    const wave = [0, 0, 0, -1, -2, -1, 0, 0, 2, -6, 4, 0, 0, -2, -2, -1];
    let prev = null;
    for (let x = 23; x < 45; x++) {
      const y = 45 + wave[(x + f) % 16];
      if (prev !== null) line(x - 1, prev, x, y, "g");
      put(x, y, x > 41 ? "h" : "g");
      prev = y;
    }
    // ボタンと緑の灯
    part(() => ell(26, 56, 3, 3, "abc"));
    part(() => rect(31, 54, 7, 4, "bcd"));
    part(() => ell(43, 56, 3.4, 3.4, on ? "ghh" : "mnn"));
    if (on) {
      put(42, 55, "w");
      const r = beat < 2 ? 5 : 6;
      for (let a = 0; a < 8; a++) glint(43 + Math.cos(a * TAU / 8) * r, 56 + Math.sin(a * TAU / 8) * r, beat < 2 ? "h" : "g");
    }
    line(21, 35, 21, 57, "w");
  }

  return function(frame = 0) {
    g.fill("");
    bg.fill("");
    top.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return holter_monitor_16bit;
}
]);
