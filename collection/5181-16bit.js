window.pixelBatch("5181-16bit",[
function(){
const menpo_mask_16bit = (() => {
  // 武者の面頬
  const PAL = {
    K: "#251728", a: "#2c0c16", b: "#50141e", c: "#781e24", d: "#a6322c", e: "#e0684c",
    m: "#23242f", n: "#454859", o: "#747a90", p: "#b2b9cc", w: "#ffffff", x: "#d9dfec",
    y: "#a9b2c8", g: "#c8922c", h: "#ffd45c", t: "#f4e8cc", z: "#14080c"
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
    // 喉垂れ（三段の小札）
    for (let k = 2; k >= 0; k--) {
      const y = 41 + k * 6, hw = 15 + k * 3;
      part(() => {
        poly([[34 - hw, y], [34 + hw, y], [34 + hw + 2, y + 7], [34 - hw - 2, y + 7]], "mnno");
        rect(34 - hw, y, hw * 2 + 1, 2, "bcd");
      });
      for (let x = 34 - hw + 3; x <= 34 + hw - 3; x += 5) {
        put(x, y + 3, "h"); put(x + 1, y + 4, "h"); put(x + 1, y + 3, "g"); put(x, y + 4, "g");
      }
    }
    // 緒
    part(() => {
      path([[15, 22], [9, 30], [10, 40]], 1.5, 1.5, "tg");
      path([[53, 22], [59, 30], [58, 40]], 1.5, 1.5, "tg");
    });
    // 面の本体（鼻から下を覆う）
    part(() => poly([[13, 16], [18, 14], [24, 19], [30, 18], [32, 15], [36, 15], [38, 18], [44, 19], [50, 14], [55, 16], [54, 29], [50, 38], [42, 46], [26, 46], [18, 38], [14, 29]], "abbccd"));
    path([[16, 16], [19, 16], [24, 20], [30, 20]], 0.6, 0.6, "e");
    path([[38, 20], [44, 20], [49, 16], [52, 16]], 0.6, 0.6, "d");
    // 鼻
    part(() => {
      poly([[32, 17], [36, 17], [38, 22], [42, 26], [39, 28], [34, 26], [29, 28], [26, 26], [30, 22]], "bcdde");
    });
    put(30, 26, "z"); put(31, 26, "z"); put(37, 26, "z"); put(38, 26, "z");
    line(33, 18, 33, 23, "e");
    // 頬のしわと鋲
    path(bez([18, 21], [25, 23], [22, 31], 6), 1.1, 0.7, "e");
    path(bez([50, 21], [43, 23], [46, 31], 6), 1.1, 0.7, "d");
    for (const x of [17, 51]) {
      put(x, 25, "h"); put(x + 1, 25, "g"); put(x, 26, "g"); put(x, 24, "w");
    }
    // 口と牙
    part(() => poly([[23, 33], [28, 31], [34, 32], [40, 31], [45, 33], [42, 40], [34, 42], [26, 40]], "z"));
    for (let x = 29; x <= 39; x += 3) {
      rect(x - 1, 33, 2, 2, "t");
      rect(x - 1, 39, 2, 2, "t");
    }
    poly([[25, 33], [29, 33], [27, 39]], "w");
    poly([[39, 33], [43, 33], [41, 39]], "w");
    poly([[28, 41], [31, 41], [29, 36]], "t");
    poly([[37, 41], [40, 41], [39, 36]], "t");
    // 白髭（毛束）
    const q = Math.round(Math.sin(ph * 2));
    for (const s of [-1, 1]) {
      part(() => path(bez([34 + s * 2, 30], [34 + s * 11, 28], [34 + s * 14, 39 + q], 9), 1.9, 0.5, "yxww"));
    }
    part(() => poly([[29, 43], [39, 43], [37, 48], [34, 52], [31, 48]], "yxw"));
    line(33, 45, 33, 49, "y");
    // 鉄の鈍い光
    const gx = -6 + (f % 48) * 2;
    for (let y = 8; y < 60; y++) {
      for (let k = 0; k < 3; k++) {
        const x = gx + k + Math.floor((60 - y) / 3);
        if (x < 0 || x >= S) continue;
        const i = y * S + x;
        if (g[i] === "b" || g[i] === "c") g[i] = "d";
        else if (g[i] === "d" || g[i] === "n") g[i] = k === 1 ? "e" : "d";
        else if (g[i] === "m") g[i] = "n";
      }
    }
    // 白い息
    for (const s of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const p = ((f + (s > 0 ? 6 : 0)) / 24 + k * 0.5) % 1;
        const x = 34 + s * (18 + p * 8), y = 37 - p * 9;
        const r = 0.8 + Math.sin(p * Math.PI) * 2.6;
        if (p < 0.9) part(() => {
          ell(x, y, r, r * 0.8, "yxww");
          ell(x + s * r * 0.8, y - 1, r * 0.6, r * 0.55, "xw");
        });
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
return menpo_mask_16bit;
},
function(){
const talos_giant_16bit = (() => {
  // 青銅の番人タロス
  const PAL = {
    K: "#251728", a: "#4a2814", b: "#7a461e", c: "#ab692a", d: "#d8953e", e: "#f8c870",
    t: "#2e7a68", u: "#54b496", v: "#a2e4c4", m: "#45404e", n: "#6a6474", o: "#938c9a",
    p: "#beb8c2", r: "#c8261a", s: "#ff6a1c", x: "#ffb52e", y: "#fff098", z: "#c9b594",
    w: "#ece0c4"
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
    // 一歩踏み込む
    const u = f / N;
    const lift = u < 0.4 ? Math.round(Math.sin(u / 0.4 * Math.PI) * 5) : 0;
    const shake = u >= 0.4 && u < 0.52 ? (f % 2) : 0;
    const b = shake + (u >= 0.4 ? 0 : -Math.round(lift / 4));
    // 脚
    part(() => {
      seg(28, 44 + b, 23, 52, 5, 4.4, "bccd");
      seg(23, 52, 22, 59, 4.4, 4, "abcd");
      poly([[14, 62], [17, 57], [27, 57], [28, 62]], "bcde");
    });
    part(() => {
      seg(40, 44 + b, 45 + lift * 0.3, 52 - lift, 5, 4.4, "abcc");
      seg(45 + lift * 0.3, 52 - lift, 46, 59 - lift, 4.4, 4, "abc");
      poly([[41, 62 - lift], [42, 57 - lift], [52, 57 - lift], [55, 62 - lift]], "abcd");
    });
    // 胴
    part(() => poly([[19, 28 + b], [49, 28 + b], [46, 39 + b], [43, 44 + b], [25, 44 + b], [22, 39 + b]], "bbccdde"));
    part(() => poly([[25, 43 + b], [43, 43 + b], [45, 48 + b], [34, 50 + b], [23, 48 + b]], "abcd"));
    line(29, 45 + b, 29, 48 + b, "a");
    line(39, 45 + b, 39, 48 + b, "a");
    // 胸の継ぎ目の赤光
    const hot = (Math.sin(ph * 3) + 1) / 2;
    const c1 = hot > 0.66 ? "y" : hot > 0.33 ? "x" : "s";
    const c2 = hot > 0.5 ? "s" : "r";
    const crack = [[34, 30], [32, 34], [35, 37], [33, 40], [34, 43]];
    for (let i = 0; i < 4; i++) {
      const [x0, y0] = crack[i], [x1, y1] = crack[i + 1];
      line(x0 - 1, y0 + b, x1 - 1, y1 + b, c2);
      line(x0 + 1, y0 + b, x1 + 1, y1 + b, c2);
      line(x0, y0 + b, x1, y1 + b, c1);
    }
    line(32, 34 + b, 26, 35 + b, c2);
    line(35, 37 + b, 42, 36 + b, c2);
    if (hot > 0.6) { ell(34, 36 + b, 2.6, 3, "sxy"); }
    // 大岩
    part(() => poly([[14, 16 + b], [17, 9 + b], [27, 6 + b], [40, 7 + b], [51, 10 + b], [55, 17 + b], [47, 23 + b], [30, 24 + b], [20, 22 + b]], "mnnoop"));
    line(27, 7 + b, 31, 13 + b, "m"); line(31, 13 + b, 29, 18 + b, "m"); line(31, 13 + b, 37, 15 + b, "m");
    line(44, 9 + b, 42, 15 + b, "m"); line(42, 15 + b, 47, 19 + b, "m");
    line(21, 11 + b, 27, 8 + b, "p"); line(34, 7 + b, 40, 8 + b, "p");
    // 腕
    for (const s of [-1, 1]) {
      part(() => {
        seg(34 + s * 15, 31 + b, 34 + s * 23, 27 + b, 4.6, 3.8, s < 0 ? "bcde" : "abcd");
        seg(34 + s * 23, 27 + b, 34 + s * 19, 17 + b, 3.6, 3.4, s < 0 ? "bcde" : "abcd");
      });
      part(() => ell(34 + s * 19, 17 + b, 4.4, 4, "cde"));
      part(() => ell(34 + s * 15, 31 + b, 5.6, 5, "abcde"));
    }
    // 頭
    part(() => {
      ell(34, 24 + b, 7, 6.6, "bcde");
      rect(29, 27 + b, 11, 4, "bcd");
    });
    part(() => poly([[32, 14 + b], [36, 14 + b], [37, 21 + b], [31, 21 + b]], "cde"));
    rect(29, 24 + b, 11, 2, "a");
    rect(30, 24 + b, 3, 2, hot > 0.5 ? "y" : "x");
    rect(36, 24 + b, 3, 2, hot > 0.5 ? "y" : "x");
    line(34, 26 + b, 34, 29 + b, "a");
    // 緑青
    const patches = [[20, 30], [44, 31], [27, 41], [41, 42], [19, 56], [24, 49], [46, 54], [12, 28], [55, 27], [30, 21], [50, 58], [38, 30]];
    patches.forEach(([px, py], k) => {
      for (let j = 0; j < 7; j++) {
        const x = px + [0, 1, -1, 0, 1, 2, 0][j], y = py + b + [0, 0, 1, 1, 1, 1, 2][j];
        const i = y * S + x;
        if (g[i] && "abcde".includes(g[i])) g[i] = k % 3 === 0 && j < 2 ? "v" : j > 3 ? "t" : "u";
      }
    });
    // 着地の砂煙
    if (u >= 0.4 && u < 0.62) {
      const p = (u - 0.4) / 0.22;
      for (const [x, s] of [[43, -1], [55, 1]]) {
        const r = 3.4 - p * 2;
        part(() => ell(x + s * p * 5, 61 - p * 4, r, r * 0.8, "zww"));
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
return talos_giant_16bit;
},
function(){
const mokumokuren_16bit = (() => {
  // 目だらけ障子の目目連
  const PAL = {
    K: "#251728", a: "#3e2416", b: "#643c22", c: "#8f5c33", d: "#bd8a52", p: "#c8b898",
    q: "#e2d6b8", r: "#f4ecd6", z: "#1c1024", y: "#3a2448", w: "#ffffff", s: "#dccfe8",
    i: "#d8871c", j: "#ffc83e", k: "#b4303a", l: "#f07a6c", m: "#7a4a68", n: "#a87090"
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
    // 障子の紙
    rect(12, 9, 45, 47, "pqqrr");
    // 枠と桟
    part(() => {
      rect(9, 6, 51, 4, "bcd");
      rect(9, 55, 51, 5, "abc");
      rect(9, 6, 4, 54, "bcd");
      rect(56, 6, 4, 54, "abc");
    });
    for (const x of [27, 42]) part(() => rect(x, 10, 2, 45, "bc"));
    for (const y of [21, 32, 43]) part(() => rect(13, y, 43, 2, "bc"));
    part(() => {
      rect(10, 60, 9, 3, "abb");
      rect(50, 60, 9, 3, "abb");
    });
    // 破れ穴
    part(() => poly([[29, 46], [34, 44], [36, 48], [41, 46], [39, 51], [41, 54], [34, 52], [30, 54], [32, 50]], "z"));
    part(() => poly([[45, 10], [55, 10], [55, 18], [51, 14], [49, 17], [48, 12]], "z"));
    part(() => poly([[13, 45], [18, 47], [15, 50], [19, 54], [13, 54]], "z"));
    poly([[36, 46], [40, 47], [37, 50]], "q");
    // 目： x, y, 半径x, 半径y, まばたき位相, 虹彩色
    const eyes = [
      [20, 15, 6, 4.6, 6, "ij"], [35, 27, 6.4, 5, 22, "kl"], [49, 27, 4.6, 3.8, 34, "ij"],
      [20, 38, 5, 4, 40, "mn"], [49, 49, 6, 4.4, 14, "ij"], [35, 15, 4, 3.2, 30, "mn"],
      [20, 27, 3.4, 2.6, 2, "kl"], [49, 38, 5.4, 4, 44, "kl"], [35, 38, 3.6, 2.8, 18, "ij"], [23, 50, 3.6, 2.8, 26, "mn"]
    ];
    const lx = Math.round(Math.sin(ph) * 1.6), ly = Math.round(Math.sin(ph * 2) * 0.8);
    eyes.forEach(([x, y, rx, ry, at, iris], n) => {
      const d = (f - at + N) % N;
      const open = d === 0 || d === 4 ? 0.55 : d >= 1 && d <= 3 ? 0 : 1;
      const big = 1 + (n % 3 === 1 ? Math.round(Math.sin(ph * 2 + n)) * 0.08 : 0);
      if (open === 0) {
        line(x - rx, y, x - rx / 2, y + 2, "K");
        line(x - rx / 2, y + 2, x + rx / 2, y + 2, "K");
        line(x + rx / 2, y + 2, x + rx, y, "K");
        line(x - 2, y + 3, x - 3, y + 4, "K");
        line(x + 2, y + 3, x + 3, y + 4, "K");
        return;
      }
      const h = ry * open * big;
      part(() => ell(x, y, rx * big, h, "swww"));
      const dx = n % 4 === 3 ? -lx : lx;
      area(x - rx, y - h + 1, x + rx, y + h - 1, (px, py) => {
        const a = (px - x - dx) / (ry * 0.78), c = (py - y - ly * 0.6) / (ry * 0.82);
        const i = py * S + px;
        if (a * a + c * c > 1 || (g[i] !== "w" && g[i] !== "s")) return null;
        return a * a + c * c < 0.28 ? "z" : c > 0.15 ? iris[1] : iris[0];
      });
      if (h > 2) put(x + dx - 1, y - 1, "w");
      line(x - rx * 0.6, y - h - 1, x + rx * 0.6, y - h - 1, "y");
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
return mokumokuren_16bit;
},
function(){
const sashigane_16bit = (() => {
  // 大工の曲尺
  const PAL = {
    K: "#251728", a: "#8a5428", b: "#b5763c", c: "#d99c58", d: "#f0c480", e: "#fbe0a8",
    m: "#5a6278", n: "#8d97ae", o: "#bcc6da", p: "#e6edf8", w: "#ffffff", g: "#46505e",
    r: "#d8383c", s: "#f07a5a", y: "#ffd83a", z: "#e09a14", t: "#2a2a3c", u: "#38b8e8",
    v: "#b4f0ff"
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
    // 木板
    part(() => poly([[7, 9], [62, 9], [62, 55], [7, 55]], "cdde"));
    part(() => rect(7, 55, 56, 6, "abb"));
    for (const [y, k] of [[14, 0], [27, 2], [40, 4], [51, 1]]) {
      for (let x = 9; x < 61; x++) {
        const yy = y + Math.round(Math.sin(x * 0.13 + k) * 2);
        if ((x + k * 3) % 23 > 3) put(x, yy, "c");
      }
    }
    ell(52, 20, 3, 2, "b"); ell(52, 20, 1.4, 0.8, "a");
    // 曲尺
    part(() => poly([[11, 12], [18, 12], [18, 43], [50, 43], [50, 50], [11, 50]], "noop"));
    line(12, 13, 12, 49, "p");
    line(12, 49, 49, 49, "n");
    for (let y = 14; y <= 42; y += 3) line(17, y, (y - 14) % 9 === 0 ? 14 : 16, y, "g");
    for (let x = 21; x <= 48; x += 3) line(x, 44, x, (x - 21) % 9 === 0 ? 47 : 45, "g");
    ell(15, 46, 1.6, 1.6, "m");
    // 鉛筆で直角線を引く
    const draw = Math.min(1, f / 30);
    const L1 = 20, L2 = 27, L = L1 + L2;
    const pos = l => l <= L1 ? [21, 20 + l] : [21 + (l - L1), 40];
    const erase = f >= 41 ? (f - 41) / 7 : 0;
    const n = Math.floor(draw * L);
    const glow = f >= 30 && f < 41 && f % 4 < 3;
    for (let l = Math.floor(erase * L); l <= n; l++) {
      const [x, y] = pos(l);
      if (glow) {
        if (l <= L1) { put(x - 1, y, "v"); put(x + 1, y, "v"); put(x + 2, y, "u"); put(x, y, "u"); }
        else { put(x, y - 1, "v"); put(x, y + 1, "v"); put(x, y - 2, "u"); put(x, y, "u"); }
      } else {
        if (l <= L1) { put(x, y, "t"); put(x + 1, y, "g"); }
        else { put(x, y, "t"); put(x, y - 1, "g"); }
      }
    }
    // 鉛筆
    let tip;
    if (f <= 30) tip = pos(n);
    else {
      const u = (f - 30) / 18, e = u * u * (3 - 2 * u);
      const back2 = pos(L), start = pos(0);
      tip = [back2[0] + (start[0] - back2[0]) * e, back2[1] + (start[1] - back2[1]) * e - Math.sin(u * Math.PI) * 6];
    }
    const [tx, ty] = tip;
    const at = d => [tx + d * 0.707, ty - d * 0.707];
    part(() => {
      const a = at(4), b = at(12), c = at(14.5), e = at(17);
      seg(a[0], a[1], b[0], b[1], 2.8, 2.8, "zyyd");
      seg(b[0], b[1], c[0], c[1], 2.8, 2.8, "no");
      seg(c[0], c[1], e[0], e[1], 2.8, 2.6, "rs");
      poly([[tx, ty], [at(5)[0] - 2, at(5)[1] - 2], [at(5)[0] + 2, at(5)[1] + 2]], "ce");
    });
    const l1 = at(1);
    put(tx, ty, "t"); put(l1[0], l1[1], "t");
    if (glow) {
      sparkle(21, 40, f % 8 < 4 ? 3 : 2, "v", "w");
      sparkle(f < 36 ? 21 : 48, f < 36 ? 20 : 40, 2, "v", "w");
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
return sashigane_16bit;
},
function(){
const sheep_shears_16bit = (() => {
  // 羊毛刈りの握りばさみ
  const PAL = {
    K: "#251728", m: "#3a4054", n: "#646d88", o: "#98a2bc", p: "#cdd6ea", w: "#ffffff",
    a: "#6a3a20", b: "#9a5c30", c: "#c8884a", s: "#b9b0c4", t: "#ded6e2", u: "#f8f2ee"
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
    const phase = f % 24;
    const open = phase < 10 ? 1 : phase < 13 ? [0.6, 0.25, 0][phase - 10] : phase < 17 ? 0 : Math.min(1, (phase - 16) / 7);
    const gap = 1 + open * 8;
    // 羊毛の房
    const tuft = (x, y, r) => part(() => {
      for (const [dx, dy, k] of [[0, 0, 1], [-1, 0.2, 0.75], [1, 0.1, 0.75], [-0.4, -0.7, 0.7], [0.5, -0.6, 0.65], [0.1, 0.6, 0.75]]) {
        ell(x + dx * r, y + dy * r, r * k, r * k * 0.9, "sttuuw");
      }
    });
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const s = k ? 1 : -1;
      const x = 34 + s * (11 + Math.sin(p * Math.PI * 0.5) * 7 + Math.sin(p * 9) * 1.5);
      const y = 16 + p * 39;
      tuft(x, y, p < 0.12 ? 3 + p * 15 : 4.8);
    }
    tuft(34, 58, 4.5);
    tuft(25, 59, 3.4);
    tuft(43, 59, 3.4);
    // U字のばね
    const hx = 3 + open * 3;
    part(() => {
      path([[34 - hx, 37], [34 - hx - 5, 43], [34 - hx - 4, 49], [29, 53], [34, 54], [39, 53], [34 + hx + 4, 49], [34 + hx + 5, 43], [34 + hx, 37]], 2.6, 2.6, "mnop");
    });
    // 刃（交差させて重ねる）
    for (const s of [1, -1]) {
      const bx = 34 - s * hx, tip = 34 + s * gap;
      part(() => {
        seg(bx, 37, 34 - s * 2, 30, 2.6, 2.6, "mnop");
        poly([[34 - s * 5, 32], [34 + s * 3, 30], [tip + s * 3, 18], [tip, 7], [tip - s * 2, 15]], s < 0 ? "noopp" : "nnoop");
      });
      line(tip - s, 11, 34 - s * 3, 29, "w");
      line(tip + s * 2, 17, 34 + s * 2, 28, "n");
    }
    // 持ち手の革巻き
    for (const s of [-1, 1]) {
      part(() => seg(34 + s * (hx + 5), 43, 34 + s * (hx + 4.4), 49, 3.2, 3.2, "abc"));
      for (let k = 0; k < 3; k++) line(34 + s * (hx + 5) - 2, 44 + k * 2, 34 + s * (hx + 5) + 2, 43 + k * 2, "a");
    }
    if (phase >= 12 && phase < 16) {
      sparkle(34, 8, phase === 13 || phase === 14 ? 3 : 2, "p", "w");
      glint(28, 10, "o"); glint(40, 10, "o"); glint(27, 14, "o"); glint(41, 14, "o");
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
return sheep_shears_16bit;
},
function(){
const knitting_needles_16bit = (() => {
  // 編み針と編みかけ
  const PAL = {
    K: "#251728", a: "#6e1020", b: "#a81c30", c: "#dc3440", d: "#ff6a62", e: "#ffa08c",
    h: "#7a4a22", i: "#b47a3a", j: "#e4b266", k: "#fbe2a4", w: "#ffffff"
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
    const rows = 4 + Math.floor(f / 12);
    const click = [0, 1, 2, 1][Math.floor(f / 3) % 4];
    // 編み地
    const x0 = 9, x1 = 40, y0 = 22, y1 = y0 + rows * 5;
    part(() => {
      area(x0, y0, x1, y1 + 2, (x, y) => {
        if (y > y1 + [1, 2, 1, 0][(x - x0) % 4]) return null;
        const u = (x - x0) % 6, v = (y - y0 + (u < 3 ? u : 5 - u)) % 5;
        const shade = x > 34 ? 0 : x < 17 ? 2 : 1;
        if (u === 0) return "a";
        if (v === 0) return "abb"[shade];
        if (v <= 2) return "cde"[shade];
        return "bcd"[shade];
      });
    });
    // 毛糸玉
    part(() => ell(48, 49, 13, 12.5, "abcde"));
    const rot = Math.sin(ph) * 1.5;
    for (let k = -2; k <= 2; k++) {
      const p = bez([37 + k * 2, 42 + k * 4 + rot], [48 + k * 3, 46 + k * 7], [59 + k, 49 + k * 3 - rot], 12);
      for (let i = 0; i < 12; i++) {
        const q = [p[i], p[i + 1]];
        const ix = Math.round(q[0][0]), iy = Math.round(q[0][1]), at = iy * S + ix;
        if (g[at] && g[at] !== "K") line(q[0][0], q[0][1], q[1][0], q[1][1], k < 0 ? "e" : "a");
      }
    }
    line(41, 40, 46, 38, "e");
    // 毛糸玉への糸
    const t = bez([39, 24], [56 + Math.sin(ph * 2) * 3, 24], [52, 38], 14);
    part(() => path(t, 1.2, 1.2, "cd"));
    part(() => path(bez([40, 58], [30, 64], [20, 58 - Math.sin(ph) * 2], 10), 1.2, 1.2, "cd"));
    // 木の針
    const needle = (ax, ay, bx, by) => {
      part(() => {
        seg(ax, ay, bx, by, 2.1, 1.7, "hijk");
        ell(ax, ay, 3.2, 3.2, "hijk");
      });
      put(ax - 1, ay - 1, "w");
    };
    needle(59 - click, 9, 17 - click, 28);
    needle(9 + click, 8, 46 + click, 27);
    // 針にかかった目
    for (let x = 14; x <= 34; x += 4) {
      const y = 22 + Math.round((x - 14) * 0.05);
      part(() => seg(x, y - 1, x + 1, y + 3, 1.6, 1.6, "cde"));
    }
    if (f % 12 < 5) sparkle(37, 16, f % 12 < 2 ? 2 : 1, "k", "w");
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
return knitting_needles_16bit;
},
function(){
const lacquer_artisan_16bit = (() => {
  // 漆塗りの職人
  const PAL = {
    K: "#251728", a: "#141c48", b: "#22306c", c: "#32489a", d: "#4c6ac0", s: "#b86a44",
    t: "#e09a6c", u: "#fac498", v: "#ffe0bc", h: "#2a1a1c", i: "#4c302c", j: "#705048",
    m: "#6a0e18", n: "#a8161e", o: "#e0302a", p: "#ff6e52", w: "#ffffff", x: "#e8e4f0",
    y: "#b8b0cc", g: "#8a5a2c", l: "#c89248", z: "#f2a0a0"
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
    const nod = Math.round(Math.sin(ph) * 0.8);
    // 胴体
    part(() => {
      poly([[20, 32], [48, 32], [54, 44], [55, 57], [13, 57], [14, 44]], "abbccd");
    });
    part(() => poly([[29, 31], [39, 31], [34, 41]], "tu"));
    line(28, 32, 36, 44, "d");
    line(40, 32, 34, 41, "a");
    // あぐら
    part(() => {
      ell(21, 57, 13, 6, "abcd");
      ell(47, 57, 13, 6, "abc");
    });
    // 頭
    part(() => ell(34, 21 + nod, 13, 12, "stuuv"));
    part(() => {
      ell(21, 23 + nod, 2.4, 3, "tu");
      ell(47, 23 + nod, 2.4, 3, "st");
    });
    part(() => {
      area(19, 6, 49, 24 + nod, (x, y) => {
        const nx = (x - 34) / 14, ny = (y - 20 - nod) / 13;
        if (nx * nx + ny * ny > 1) return null;
        if (y > 16 + nod && Math.abs(x - 34) < 11) return null;
        return y < 12 + nod && x < 34 ? "j" : x > 41 ? "h" : "i";
      });
    });
    part(() => {
      poly([[20, 13 + nod], [48, 13 + nod], [48, 17 + nod], [20, 17 + nod]], "yxxw");
    });
    part(() => poly([[46, 14 + nod], [55, 11 + nod], [52, 16 + nod], [56, 20 + nod], [47, 18 + nod]], "yx"));
    // 顔（伏し目で集中）
    line(26, 20 + nod, 30, 19 + nod, "h");
    line(38, 19 + nod, 42, 20 + nod, "h");
    for (const x of [28, 40]) {
      line(x - 2, 23 + nod, x + 2, 23 + nod, "K");
      line(x - 1, 24 + nod, x + 1, 24 + nod, "K");
      put(x - 1, 23 + nod, "w");
    }
    rect(23, 26 + nod, 4, 2, "z");
    rect(42, 26 + nod, 4, 2, "z");
    put(34, 25 + nod, "s");
    line(32, 29 + nod, 36, 29 + nod, "m");
    // 左腕
    part(() => seg(19, 37, 16, 49, 5, 4.4, "abcd"));
    // 椀
    const cx = 29, cy = 44;
    part(() => {
      poly([[cx - 13, cy], [cx + 13, cy], [cx + 10, cy + 6], [cx + 5, cy + 9], [cx - 5, cy + 9], [cx - 10, cy + 6]], "mnop");
      rect(cx - 5, cy + 9, 11, 3, "mn");
    });
    part(() => ell(cx, cy, 14, 5, "mn"));
    ell(cx, cy + 1, 11, 3, "o");
    ell(cx - 3, cy + 1, 5, 1.6, "p");
    for (let k = -1; k <= 1; k++) {
      const x = cx + Math.round(Math.sin(ph * 2 + k * 2.1) * 9);
      line(x, cy + 3, x, cy + 6, "p");
    }
    put(cx - 8, cy + 4, "w"); put(cx - 8, cy + 5, "w");
    // 縁を一周する光
    for (let k = 0; k < 9; k++) {
      const a = ph - k * 0.16;
      glint(cx + Math.cos(a) * 13, cy + Math.sin(a) * 4.4, k < 3 ? "w" : "p");
    }
    sparkle(cx + Math.round(Math.cos(ph) * 13), cy + Math.round(Math.sin(ph) * 4), 2, "p", "w");
    // 左手
    part(() => {
      ell(17, 51, 4.4, 3.8, "stu");
      seg(19, 51, 27, 54, 2.2, 2, "stu");
    });
    // 右腕と刷毛
    const bx = Math.round(36 + Math.sin(ph * 3) * 5), by = Math.round(42 + Math.cos(ph * 3) * 1);
    part(() => seg(49, 37, 56, 46, 5, 4.4, "abc"));
    part(() => seg(56, 46, bx + 11, by - 3, 4, 3, "abcd"));
    part(() => {
      seg(bx + 3, by - 3, bx + 17, by - 13, 1.5, 1.5, "gl");
      poly([[bx - 2, by - 1], [bx + 2, by - 5], [bx + 6, by - 2], [bx + 2, by + 3]], "hij");
    });
    line(bx - 2, by, bx + 1, by + 2, "o");
    line(bx - 1, by - 1, bx + 2, by + 2, "p");
    part(() => ell(bx + 10, by - 6, 4, 3.6, "stuv"));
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
return lacquer_artisan_16bit;
},
function(){
const fire_breather_16bit = (() => {
  // 火吹き芸人
  const PAL = {
    K: "#251728", a: "#3a2070", b: "#5a34a8", c: "#8456d8", d: "#e8d8ff", s: "#b8663e",
    t: "#e0946a", u: "#fbc095", h: "#3a1c14", i: "#6a3420", r: "#c0241c", o: "#f86a14",
    y: "#ffb627", z: "#ffe862", w: "#fffbe0", g: "#7a4a24", j: "#b9783a", m: "#3c3450",
    n: "#635a80", p: "#d0303a"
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
    const t = (f + 14) % N;
    const blow = t < 34 ? Math.min(1, (t + 6) / 16) : Math.max(0.25, 1 - (t - 34) / 9);
    // 松明の腕
    part(() => seg(17, 41, 9, 36, 4, 3.4, "abc"));
    part(() => seg(10, 39, 9, 22, 2, 2, "gj"));
    part(() => rect(6, 21, 8, 4, "mn"));
    const fl = Math.sin(f * TAU / 8);
    part(() => poly([[5, 21], [6, 14], [9 + fl * 2, 6], [11, 13], [14, 11 + fl], [14, 21]], "o"));
    poly([[7, 20], [8, 15], [10 + fl, 11], [12, 17], [12, 20]], "y");
    ell(10, 18, 2, 2.4, "z");
    part(() => ell(10, 34, 3.6, 3.4, "stu"));
    // 脚
    part(() => {
      seg(20, 50, 15, 58, 4.6, 3.6, "mn");
      seg(28, 50, 33, 58, 4.6, 3.6, "mn");
    });
    part(() => {
      ell(13, 60, 5, 2.6, "hi");
      ell(36, 60, 5, 2.6, "hi");
    });
    // 縞の衣装
    part(() => {
      area(13, 34, 36, 52, (x, y) => {
        const lean = (52 - y) * 0.12;
        const l = 16 - lean + (y < 38 ? 38 - y : 0), r = 32 - lean * 0.3 - (y < 38 ? 38 - y : 0) * 0.6;
        if (x < l || x > r) return null;
        const stripe = Math.floor((x + lean) / 4) % 2;
        return stripe ? (x > 27 ? "y" : "d") : (x > 27 ? "a" : "b");
      });
    });
    part(() => rect(15, 49, 18, 4, "rp"));
    rect(22, 49, 4, 4, "z");
    // 頭（上向き）
    part(() => ell(23, 27, 9.5, 9, "stuu"));
    part(() => {
      poly([[13, 28], [13, 21], [18, 17], [27, 17], [31, 20], [23, 21], [19, 24], [17, 32]], "hhi");
      ell(13, 29, 3.4, 4, "hi");
    });
    part(() => ell(19, 29, 2.2, 2.6, "tu"));
    line(23, 23, 27, 22, "K");
    line(24, 24, 26, 24, "K");
    ell(26, 30, 2.4, 1.6, "t");
    // すぼめた口
    part(() => ell(31.5, 24, 2.6, 2.8, "tu"));
    put(33, 24, "K"); put(32, 24, "K");
    // 衣装の腕
    part(() => seg(30, 40, 41, 43, 4, 3.2, "abc"));
    part(() => ell(43, 43, 3.4, 3.2, "stu"));
    // 炎
    const len = blow;
    const blobs = [];
    for (let k = 0; k < 7; k++) {
      const u = k / 6 * len;
      const wob = Math.sin(ph * 4 - k * 1.4) * k * 0.28;
      blobs.push([35 + u * 17 + wob * 0.4, 23 - u * 7 + wob, 1.8 + u * 7 + Math.sin(ph * 6 + k * 2) * 0.5]);
    }
    part(() => blobs.forEach(([x, y, r]) => ell(x, y, r, r * 0.92, "r")));
    blobs.forEach(([x, y, r]) => ell(x - 0.3, y, r * 0.8, r * 0.74, "o"));
    blobs.forEach(([x, y, r]) => ell(x - 1, y, r * 0.56, r * 0.5, "y"));
    blobs.slice(0, 5).forEach(([x, y, r]) => ell(x - 1.6, y, r * 0.34, r * 0.3, "z"));
    blobs.slice(0, 3).forEach(([x, y, r]) => ell(x - 1.2, y, r * 0.3, r * 0.24, "w"));
    // 火の粉
    for (let k = 0; k < 14; k++) {
      const p = ((f / 24) + k / 14) % 1;
      const x = 46 + (k * 7) % 15 + p * 4, y = 20 + (k * 5) % 9 + p * p * 24 - p * 8;
      if (x > 61) continue;
      const c = p < 0.3 ? "z" : p < 0.65 ? "y" : "o";
      glint(x, y, c);
      if (p < 0.5) { glint(x + 1, y, c); glint(x, y - 1, "o"); }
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
return fire_breather_16bit;
},
function(){
const dondurma_seller_16bit = (() => {
  // 伸びるアイスの露店商
  const PAL = {
    K: "#251728", a: "#7a0e1c", b: "#b41c28", c: "#e23a34", d: "#ff7058", s: "#a85c38",
    t: "#d98e62", u: "#f6bc8e", h: "#2a1814", m: "#4a5066", n: "#7c86a2", o: "#b4bdd4",
    p: "#e8eefc", w: "#ffffff", x: "#f6ecd8", y: "#d8c4a4", g: "#c88a1c", z: "#ffd048",
    j: "#c8843c", k: "#e8b060", l: "#2c2a44", q: "#46446a"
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
    const circle = ph * 2;
    const tx = 47 + Math.cos(circle) * 6, ty = 22 + Math.sin(circle) * 5;
    const spin = f >= 24 && f < 40 ? (f - 24) / 16 * TAU : 0;
    // 脚
    part(() => {
      rect(13, 49, 7, 11, "lq");
      rect(23, 49, 7, 11, "lq");
    });
    part(() => {
      ell(14, 61, 5, 2.4, "hs");
      ell(29, 61, 5, 2.4, "hs");
    });
    // 体
    part(() => poly([[12, 32], [31, 32], [33, 50], [10, 50]], "xw"));
    part(() => {
      poly([[11, 32], [18, 32], [19, 49], [9, 49]], "bcd");
      poly([[25, 32], [32, 32], [34, 49], [24, 49]], "abc");
    });
    for (let y = 36; y <= 46; y += 4) {
      put(17, y, "z"); put(17, y + 1, "g"); put(26, y, "z"); put(26, y + 1, "g");
    }
    rect(11, 47, 23, 3, "g");
    // 頭
    const bob = Math.round(Math.sin(ph * 2) * 0.8);
    part(() => ell(21, 23 + bob, 9.5, 9, "stuu"));
    // 房つき帽子
    part(() => poly([[13, 17 + bob], [15, 6 + bob], [27, 6 + bob], [29, 17 + bob]], "abcd"));
    rect(14, 14 + bob, 15, 2, "z");
    const sw = Math.sin(circle) * 2;
    part(() => path([[21, 6 + bob], [13, 7 + bob], [10 + sw, 14 + bob]], 0.8, 0.8, "l"));
    part(() => ell(10 + sw, 17 + bob, 2.4, 3.6, "gz"));
    // 顔
    const wink = f >= 30 && f < 40;
    rect(17, 21 + bob, 2, 3, "K");
    put(17, 21 + bob, "w");
    if (wink) line(24, 22 + bob, 27, 22 + bob, "K");
    else { rect(25, 21 + bob, 2, 3, "K"); put(25, 21 + bob, "w"); }
    put(22, 25 + bob, "s"); put(23, 25 + bob, "s");
    path([[22, 27 + bob], [17, 28 + bob], [14, 25 + bob]], 1.5, 0.8, "h");
    path([[23, 27 + bob], [28, 28 + bob], [31, 25 + bob]], 1.5, 0.8, "h");
    rect(20, 29 + bob, 6, 2, "a");
    rect(21, 29 + bob, 4, 1, "w");
    // 樽
    part(() => poly([[39, 47], [61, 47], [59, 62], [41, 62]], "mnoopo"));
    rect(40, 51, 21, 2, "m");
    rect(41, 57, 19, 2, "m");
    part(() => ell(50, 47, 11.5, 3.6, "no"));
    ell(50, 47, 8, 2.2, "x");
    // 伸びるアイス
    const mx = (tx + 50) / 2 - Math.sin(circle) * 4, my = (ty + 46) / 2 + 2;
    part(() => {
      path(bez([50, 46], [mx, my], [tx, ty + 3], 10), 4.6, 3.4, "yxxw");
      ell(50, 45, 6, 3, "yxw");
    });
    // 長い棒
    const hx = 35, hy = 40 + Math.round(Math.sin(circle));
    part(() => seg(hx - 12, hy + 5, tx, ty, 1.5, 1.5, "nop"));
    // 先端のコーンとアイス
    const co = Math.cos(spin), si = Math.sin(spin);
    const R = (x, y) => [tx + x * co - y * si, ty + x * si + y * co];
    part(() => poly([R(-4.5, -4), R(4.5, -4), R(0, 5)], "jk"));
    const c0 = R(0, -6), c1 = R(2, -9);
    part(() => {
      ell(c0[0], c0[1], 5, 4.2, "yxww");
      ell(c1[0], c1[1], 2.6, 2.4, "xw");
    });
    const l0 = R(-3, -2), l1 = R(2, 0);
    line(l0[0], l0[1], l1[0], l1[1], "g");
    // 腕
    part(() => {
      seg(13, 35, 22, 44, 3.6, 3.2, "xxw");
      seg(29, 35, hx, hy, 3.6, 3, "yxw");
    });
    part(() => {
      ell(24, 45, 3.4, 3.2, "stu");
      ell(hx + 1, hy - 1, 3.4, 3.2, "stu");
    });
    if (f >= 40) sparkle(tx + 8, ty - 9, f % 4 < 2 ? 2 : 1, "z", "w");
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
return dondurma_seller_16bit;
},
function(){
const video_grid_call_16bit = (() => {
  // ビデオ会議の分割画面
  const PAL = {
    K: "#251728", a: "#1c2036", b: "#2c3252", c: "#414a72", d: "#6873a0", p: "#c8d0ea",
    w: "#ffffff", g: "#2ad46a", h: "#b4ffc8", r: "#d8343c", s: "#ff6e66", e: "#b86a44",
    f: "#e8a478", i: "#8a4e30", j: "#bc7a50", k: "#ffd2ac", l: "#f4c048", m: "#7a3a20",
    n: "#2c1c24", o: "#e86a90", q: "#4aa8d8", t: "#2a6a9a", u: "#8ad6b8", v: "#4a9a82",
    x: "#ffd9a0", y: "#e8a868", z: "#c8b4f0", A: "#9078c8"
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
    // 窓枠
    part(() => {
      poly([[8, 7], [60, 7], [62, 9], [62, 59], [60, 61], [8, 61], [6, 59], [6, 9]], "abbc");
    });
    rect(8, 9, 53, 3, "c");
    rect(10, 10, 2, 2, "s"); rect(14, 10, 2, 2, "l"); rect(18, 10, 2, 2, "g");
    const speak = Math.floor(f / 12);
    const tiles = [
      { x: 9, y: 13, back: "zA", skin: "fk", hair: "m", top: "qt" },
      { x: 35, y: 13, back: "xy", skin: "ji", hair: "n", top: "uv" },
      { x: 9, y: 32, back: "uv", skin: "fk", hair: "l", top: "os" },
      { x: 35, y: 32, back: "qt", skin: "xy", hair: "n", top: "zA" }
    ];
    // 話す順は時計回り
    const order = [0, 1, 3, 2];
    tiles.forEach((t, i) => {
      const { x, y } = t;
      const on = order[speak] === i;
      part(() => rect(x, y, 24, 17, t.back[0]));
      rect(x + 1, y + 13, 22, 3, t.back[1]);
      const bob = on && f % 6 < 3 ? 1 : 0;
      const cx = x + 12, cy = y + 8 + bob;
      // 肩
      area(x + 3, y + 12, x + 21, y + 16, (px, py) => {
        const nx = (px - cx) / 9.5, ny = (py - y - 18) / 6;
        return nx * nx + ny * ny <= 1 ? (px < cx + 3 ? t.top[0] : t.top[1]) : null;
      });
      if (i === 2) ell(cx, cy + 1, 7.5, 8, t.hair);
      part(() => ell(cx, cy, 5.5, 6, t.skin[0] === "f" ? "efk" : t.skin[0] === "j" ? "ij" : "yx"));
      if (i === 0) { ell(cx, cy - 4, 6.4, 3.4, "m"); rect(cx - 6, cy - 4, 2, 5, "m"); }
      if (i === 1) { ell(cx, cy - 4, 6.6, 3.8, "n"); ell(cx, cy - 8, 3, 2.4, "n"); }
      if (i === 2) { ell(cx, cy - 4, 6, 2.8, "l"); line(cx - 3, cy - 3, cx + 1, cy - 4, "l"); }
      if (i === 3) { ell(cx, cy - 5, 6, 2.6, "n"); rect(cx + 4, cy - 4, 2, 3, "n"); }
      const blink = (f + i * 13) % 48 < 2;
      for (const s of [-2, 2]) {
        if (blink) put(cx + s, cy, "K");
        else { put(cx + s, cy - 1, "K"); put(cx + s, cy, "K"); }
      }
      if (i === 3) {
        for (const s of [-2, 2]) {
          for (const [dx, dy] of [[-1, -1], [0, -2], [1, -1], [-1, 0], [1, 0], [0, 1]]) put(cx + s + dx, cy + dy, "d");
        }
      }
      if (on && f % 6 < 3) { rect(cx - 1, cy + 2, 3, 3, "n"); put(cx, cy + 4, "r"); }
      else line(cx - 1, cy + 3, cx + 1, cy + 3, "n");
      if (on) {
        for (let k = 0; k < 2; k++) {
          for (let px = x - 1 + k; px <= x + 24 - k; px++) { put(px, y - 1 + k, k ? "h" : "g"); put(px, y + 17 - k, "g"); }
          for (let py = y - 1 + k; py <= y + 17 - k; py++) { put(x - 1 + k, py, k ? "h" : "g"); put(x + 24 - k, py, "g"); }
        }
        // 音量バー
        for (let b = 0; b < 3; b++) {
          const h = 1 + Math.floor((Math.sin(f * 1.7 + b * 2.3) + 1) * 1.8);
          rect(x + 2 + b * 2, y + 15 - h, 1, h, "h");
        }
      }
    });
    // 通話ボタン
    const btn = (cx, c) => part(() => ell(cx, 55, 4.6, 4.6, c));
    btn(22, "cdd");
    btn(34, "cdd");
    btn(47, "rrs");
    rect(21, 52, 3, 5, "w"); line(20, 56, 22, 58, "p"); line(22, 58, 24, 56, "p");
    rect(31, 53, 5, 4, "w"); put(36, 54, "w"); rect(37, 53, 1, 4, "w");
    rect(44, 54, 7, 2, "w"); rect(44, 56, 2, 1, "w"); rect(49, 56, 2, 1, "w");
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
return video_grid_call_16bit;
}
]);
