window.pixelBatch("5281-16bit",[
function(){
const lamassu_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const STONE = ["#54506a", "#77738a", "#9c98a6", "#c2bcba", "#e6dfd0"];
  const FAR = ["#3f3b55", "#54506a", "#6c687e", "#858094"];
  const FEA = ["#5a6488", "#7f8cac", "#a6b4cc", "#ccd8e6", "#f0f4f8"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const HAIR = ["#2e2438", "#453049", "#66506a"];
  function leg(x, top, ramp, fwd) {
    part(() => {
      seg(x, top, x + fwd, 58, 3.6, 2.6, ramp);
      seg(x + fwd, 58, x + fwd - 1, 65, 2.6, 2.4, ramp);
      rect(x + fwd - 4, 65, 7, 4, ["#3a3048", "#5a5068", "#8a809a"]);
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    const open = 0.5 - 0.5 * Math.cos(ph + 2.2);
    const wing = (bx, by, spread, ramp, scale) => {
      for (let i = 0; i < 7; i++) {
        const k = i / 6;
        const a = -0.12 - k * (0.45 + 0.85 * spread) - (1 - spread) * 0.08;
        const len = (20 + 14 * k) * (0.72 + 0.28 * spread) * scale;
        const mx = bx + Math.cos(a) * len * 0.55, my = by + Math.sin(a) * len * 0.55 - 3;
        const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len - 1;
        part(() => {
          curve([bx, by], [mx, my], [ex, ey], 3.4, 1.4, ramp);
          line(bx + (mx - bx) * 0.7, by + (my - by) * 0.7, ex - 1, ey, ramp[1]);
        }, "#353a58");
      }
      part(() => ell(bx + 4, by - 3, 7, 5, ramp, -0.6), "#353a58");
    };
    wing(36, 35, open, FAR, 0.92);
    part(() => curve([60, 42], [70, 42], [66, 58 + Math.round(Math.sin(ph))], 1.6, 1.2, STONE));
    part(() => ell(66 + Math.round(Math.sin(ph)), 60, 2.8, 4.5, HAIR));
    leg(33, 50, FAR, 2);
    leg(53, 50, FAR, -1);
    part(() => {
      ell(44, 46, 19, 11, STONE);
      ell(57, 45, 8.5, 9.5, STONE);
      poly([[22, 34], [34, 34], [38, 50], [28, 56], [22, 50]], STONE);
      for (let i = 0; i < 4; i++) curve([44 + i * 3.5, 50], [46 + i * 3.5, 53], [45 + i * 3.5, 55], 0.5, 0.5, "#77738a");
    });
    leg(28, 51, STONE, -2);
    leg(58, 49, STONE, 1);
    part(() => ell(56, 49, 5, 7, STONE, -0.4));
    wing(38, 39, open, FEA, 1);
    part(() => {
      ell(25, 27, 9, 10, HAIR);
      for (let i = 0; i < 4; i++) ell(31, 27 + i * 4, 3.2, 2.6, HAIR);
    });
    part(() => ell(20, 26, 7.5, 8, ["#77738a", "#9c98a6", "#c2bcba", "#e6dfd0", "#fff6e4"]), "#353050");
    part(() => {
      poly([[11, 29], [16, 31], [24, 31], [29, 27], [29, 42], [25, 49], [21, 45], [17, 50], [12, 43]], HAIR);
      for (let r = 34; r < 47; r += 3) for (let c = 13; c < 28; c += 3) { px(c + (r % 2), r, "#8a7090"); px(c + 1 + (r % 2), r + 1, "#8a7090"); }
    });
    part(() => {
      seg(14, 32, 19, 30, 0.9, 1.4, HAIR); seg(19, 30, 25, 32, 1.4, 0.9, HAIR);
    });
    const blink = f % 48 > 30 && f % 48 < 34;
    for (const ex of [15, 22]) {
      line(ex - 1, 22, ex + 2, 22, K);
      if (blink) line(ex, 25, ex + 2, 25, K);
      else { rect(ex, 24, 3, 2, "#ffffff"); rect(ex + 1, 24, 1, 2, K); }
    }
    line(19, 24, 19, 28, "#9c98a6"); line(17, 28, 19, 28, "#77738a");
    line(17, 34, 20, 34, "#a3485a");
    part(() => {
      rect(13, 9, 15, 8, GOLD);
      for (const x of [13, 18, 23]) poly([[x, 10], [x + 2.5, 5], [x + 5, 10]], GOLD);
      rect(12, 16, 17, 3, GOLD);
      for (let x = 14; x < 28; x += 4) px(x, 17, "#d02432");
      line(14, 13, 26, 13, "#8a5412");
    }, "#4a2a10");
    px(20, 11, "#4ac0e0");
    const tw = f % 16;
    if (tw < 6) spark([14, 26, 20][Math.floor(f / 16)], [10, 9, 6][Math.floor(f / 16)], [1, 2, 3, 2, 1, 1][tw], "#ffffff", "#ffe466");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lamassu_16bit;
},
function(){
const peryton_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const FUR = ["#4a2418", "#76391e", "#a3562a", "#cc7e3c", "#eeac62"];
  const GRN = ["#12403a", "#1d6248", "#2f8c50", "#56b85a", "#a0e06c"];
  const HORN = ["#8a6a48", "#c4a276", "#eed6a4", "#fff4d4"];
  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.round(1.8 * Math.sin(ph));
    const flap = Math.sin(ph * 2 + 0.6);
    const wx = Math.round(1.8 * Math.sin(ph * 2)), squash = bob * 0.5;
    // 人の形の影
    const sh = "#4a4670", sd = "#635f8a";
    part(() => {
      ell(14 + wx, 65, 4.5 - squash * 0.3, 3, sh);
      poly([[19, 63], [34 + wx, 62], [36, 66], [20, 67]], sh);
      seg(24, 63, 31 + wx * 2, 60, 1, 1, sh);
      seg(34, 63, 48 - wx, 61, 1.6, 1, sh);
      seg(35, 66, 49 + wx, 67, 1.6, 1, sh);
      line(22, 65, 32 + wx, 64, sd);
    }, "#2e2a4a");
    const wing = (sx, sy, dir, ramp) => {
      const tipx = sx + dir * 20, tipy = sy - 5 - flap * 15;
      for (let i = 0; i < 6; i++) {
        const k = i / 5;
        const ex = tipx - dir * k * 17, ey = tipy + k * (12 + flap * 6) + (1 - flap) * 2;
        part(() => curve([sx, sy], [sx + dir * 9, sy - 9 - flap * 8], [ex, ey], 3.4, 1.3, ramp), "#0c2c28");
      }
      part(() => curve([sx, sy], [sx + dir * 9, sy - 9 - flap * 8], [sx + dir * 15, sy - 5 - flap * 11], 3.6, 2, ["#1d6248", "#2f8c50", "#56b85a", "#c8f08a"]), "#0c2c28");
    };
    const y = bob;
    wing(43, 32 + y, 1, ["#0c2c28", "#12403a", "#1d6248", "#2f8c50"]);
    for (let i = 0; i < 4; i++) {
      part(() => curve([49, 39 + y], [58, 39 + y + i * 3], [63 - i * 2, 37 + y + i * 6 + Math.round(Math.sin(ph + i))], 3, 1.4, GRN), "#0c2c28");
    }
    for (const [x, k] of [[45, 1], [34, 0]]) {
      part(() => {
        seg(x, 43 + y, x + 3 - k * 6, 50 + y, 2.6, 1.6, FUR);
        seg(x + 3 - k * 6, 50 + y, x - 1 - k * 2, 56 + y, 1.4, 1.2, FUR);
        seg(x - 1 - k * 2, 57 + y, x - 2 - k * 2, 58 + y, 1.6, 1.8, "#2e1a20");
      });
    }
    part(() => {
      ell(40, 39 + y, 13, 8.5, FUR, -0.12);
      ell(38, 43 + y, 8, 3.6, ["#a3765a", "#cfa880", "#eed6ae"]);
      seg(32, 37 + y, 23, 27 + y, 5.4, 3.8, FUR);
    });
    part(() => {
      ell(21, 24 + y, 6.5, 6, FUR);
      seg(19, 26 + y, 11, 30 + y, 4.2, 2.6, FUR);
      ell(12, 31 + y, 3, 2.2, ["#a3765a", "#cfa880", "#eed6ae"]);
    });
    part(() => ell(10, 29 + y, 1.6, 1.4, "#2e1a20"));
    part(() => ell(28, 20 + y, 5, 2.4, FUR, -0.6));
    px(27, 20 + y, "#ee9a8a"); px(28, 20 + y, "#ee9a8a");
    px(19, 23 + y, K); px(20, 23 + y, K); px(19, 24 + y, K); px(20, 24 + y, K); px(19, 23 + y, "#ffe466");
    part(() => {
      curve([22, 19 + y], [20, 8 + y], [12, 7 + y], 1.7, 0.8, HORN);
      seg(19, 13 + y, 12, 14 + y, 1, 0.5, HORN);
      seg(18, 9 + y, 18, 4 + y, 1, 0.5, HORN);
      curve([25, 19 + y], [29, 8 + y], [38, 6 + y], 1.7, 0.8, HORN);
      seg(28, 12 + y, 36, 14 + y, 1, 0.5, HORN);
      seg(31, 8 + y, 30, 4 + y, 1, 0.5, HORN);
    }, "#4a2a18");
    wing(39, 35 + y, 1, GRN);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return peryton_16bit;
},
function(){
const akaname_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = ["#2c4a46", "#44685a", "#668c6c", "#8db080", "#b8d29a"];
  const WD = ["#5a2c14", "#8a4a1e", "#b56c2c", "#da9444", "#f6c06a"];
  const MOP = ["#1a1224", "#2e2038", "#4a3454", "#6a5074"];
  const TNG = ["#7a0c22", "#b51a30", "#e03038", "#ff5a54", "#ff9a86"];
  function scene(f) {
    const ph = f * TAU / N;
    const lick = 0.5 - 0.5 * Math.cos(f * TAU / 24);
    const br = Math.round(Math.sin(ph * 2) * 0.8);
    part(() => {
      ell(31, 48, 24, 7, WD);
      ell(31, 48, 21, 5, (x, y) => y < 47 ? "#3f1c12" : "#5a2c14");
    });
    part(() => {
      ell(24, 43 + br, 11, 10, SKIN);
      poly([[15, 42], [34, 42], [31, 51], [17, 51]], ["#4a2a40", "#6e4258", "#8e5a6c"]);
    });
    part(() => {
      scan(6, 48, 56, 66, (x, y) => {
        const u = (x - 31) / 24, e = Math.sqrt(Math.max(0, 1 - u * u));
        const top = 48 + 6.5 * e, bot = 59 + 6 * e;
        if (Math.abs(u) > 1 || y < top || y > bot) return null;
        const hoop = (y - top > 2 && y - top < 5) || (bot - y > 1.5 && bot - y < 4.5);
        const v = 1 - Math.abs(u + 0.4) * 0.72;
        if (hoop) return tone(["#3a3048", "#6a5a50", "#a8905a", "#e0c47a"], v);
        return (x + 3) % 7 === 0 ? "#5a2c14" : tone(WD, v);
      });
    });
    // 脚と手
    for (const d of [-1, 1]) {
      part(() => {
        seg(24 + d * 7, 46 + br, 24 + d * 13, 40, 4, 3.4, SKIN);
        seg(24 + d * 13, 40, 24 + d * 10, 52, 3, 2, SKIN);
        for (let k = -1; k <= 1; k++) seg(24 + d * 10, 52, 24 + d * 10 + k * 3, 56, 1.1, 0.7, SKIN);
      });
    }
    const hy = 27 + br + Math.round(lick * 2), hx = 30 + Math.round(lick * 2);
    part(() => {
      const locks = [[-12, 4, -20, 16], [-13, -1, -23, 4], [-10, -8, -19, -10], [-4, -11, -8, -19], [3, -11, 6, -20], [9, -8, 17, -14], [11, -2, 21, -2], [-9, 8, -13, 20]];
      locks.forEach((l, i) => {
        const w = Math.sin(ph * 2 + i * 1.3) * 1.2;
        curve([hx, hy - 3], [hx + l[0], hy + l[1]], [hx + l[2] + w, hy + l[3]], 4.5, 0.7, MOP);
      });
      ell(hx - 1, hy - 3, 12, 10, MOP);
    });
    part(() => ell(hx + 2, hy + 1, 10, 9, SKIN));
    part(() => {
      for (const [dx, tip] of [[-6, 3], [-1, 6], [4, 2], [8, 5]]) poly([[hx + dx - 2, hy - 9], [hx + dx + 4, hy - 8], [hx + dx + tip - 3, hy - 2]], MOP);
    });
    for (const ex of [hx - 1, hx + 8]) {
      ell(ex, hy, 3.2, 3.2, K);
      ell(ex, hy, 2.3, 2.3, "#ffe466");
      rect(ex, hy, 2, 2, K);
      px(ex - 1, hy - 1, "#ffffff");
    }
    px(hx + 4, hy + 3, "#2c4a46"); px(hx + 6, hy + 3, "#2c4a46");
    part(() => ell(hx + 4, hy + 6, 5.5, 2.6, "#4a0a1a"));
    px(hx + 1, hy + 4, "#fffaf2"); px(hx + 7, hy + 4, "#fffaf2"); px(hx + 1, hy + 5, "#fffaf2");
    const tx = 55 + Math.round(lick * 6), ty = 55 - Math.round(lick * 19);
    part(() => {
      curve([hx + 4, hy + 7], [hx + 11, hy + 23], [46, 46 - lick * 2], 3, 3.8, TNG);
      curve([46, 46 - lick * 2], [56 + lick * 3, 46 - lick * 6], [tx, ty], 3.8, 2.6, TNG);
      curve([hx + 5, hy + 9], [hx + 12, hy + 21], [46, 45 - lick * 2], 0.5, 0.5, "#8a1028");
    }, "#4a0616");
    if (lick > 0.85) for (const [dx, dy] of [[3, -4], [5, 1], [-2, -6]]) spark(tx + dx, ty + dy, 1, "#cfefff");
    const dq = (f % 24) / 24;
    spark(52, 44 + Math.round(dq * 16), dq < 0.5 ? 1 : 0, "#bfe6ff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return akaname_16bit;
},
function(){
const ratatoskr_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const BARK = ["#2e1a16", "#4a2c1e", "#6e452a", "#92643a", "#b88c52"];
  const RF = ["#5a1a1c", "#8e2c22", "#c04a2a", "#e4763c", "#ffae66"];
  const SIL = ["#676c90", "#949ab8", "#c2c8da", "#eef0f8"];
  const LF = ["#123c34", "#1e5e40", "#358a48", "#62b450", "#a8da68"];
  function scene(f) {
    const ph = f * TAU / N;
    const y = 37 - Math.round(7 * Math.cos(ph));
    const v = Math.sin(ph);
    const atEnd = Math.abs(v) < 0.38;
    const dir = (f < 24) ? 1 : -1;
    part(() => {
      poly([[17, 6], [39, 6], [37, 24], [39, 44], [38, 54], [46, 62], [34, 60], [28, 62], [22, 60], [10, 62], [18, 54], [19, 40], [17, 24]], (x, yy) => {
        const u = (x - 28) / 11;
        const groove = (x * 3 + Math.round(Math.sin(yy * 0.3 + x) * 2)) % 11;
        return tone(BARK, 0.78 - Math.abs(u + 0.35) * 0.45 - (groove < 2 ? 0.28 : 0) + (groove === 4 ? 0.12 : 0));
      });
      ell(24, 34, 2.4, 3.6, "#2e1a16");
      ell(24, 34, 1, 2, "#140a10");
    });
    part(() => { curve([19, 17], [12, 14], [8, 17], 2.6, 1.4, BARK); });
    const clump = (cx, cy, i) => {
      const s = Math.round(Math.sin(ph + i) * 0.8);
      part(() => ell(cx + s, cy, 7.5, 5.5, LF), "#0c2a24");
      for (let k = 0; k < 7; k++) px(cx + s + Math.cos(k * 2.4) * (2 + k * 0.6), cy + Math.sin(k * 2.4) * (1 + k * 0.45), k % 2 ? LF[4] : LF[1]);
    };
    clump(11, 17, 1); clump(16, 9, 2); clump(27, 8, 3); clump(40, 9, 4); clump(50, 12, 5);
    // 栗鼠：d=+1 で頭が下、-1 で頭が上
    const d = dir, sx = 40;
    const Y = o => y + o * d;
    part(() => {
      const w = Math.sin(ph * 4) * 1.5;
      curve([sx + 4, Y(-7)], [sx + 22 + w, Y(-7)], [sx + 18, Y(-18)], 4, 7, RF);
      curve([sx + 18, Y(-18)], [sx + 14 + w, Y(-23)], [sx + 9 + w, Y(-18)], 5.5, 2.4, RF);
      curve([sx + 8, Y(-8)], [sx + 18 + w, Y(-11)], [sx + 16, Y(-17)], 1.2, 1.2, SIL);
    }, "#3a0e14");
    const step = atEnd ? 0 : (f % 6 < 3 ? 2 : -1);
    part(() => {
      seg(sx + 2, Y(-5), sx - 7, Y(-9 - step), 2.6, 1.6, RF);
      seg(sx + 2, Y(5), sx - 7, Y(9 + step), 2.4, 1.5, RF);
    }, "#3a0e14");
    part(() => {
      ell(sx + 2, Y(0), 6.6, 10, RF);
      ell(sx - 1, Y(1), 3.4, 7.5, SIL);
    }, "#3a0e14");
    part(() => {
      ell(sx + 5, Y(-5), 4.6, 5.4, RF);
      seg(sx - 7, Y(-9 - step), sx - 9, Y(-9 - step), 1.3, 1.3, SIL);
      seg(sx - 7, Y(9 + step), sx - 9, Y(9 + step), 1.3, 1.3, SIL);
    }, "#3a0e14");
    part(() => {
      ell(sx + 3, Y(11), 7, 6.4, RF);
      ell(sx - 1, Y(13), 4, 3.6, SIL);
      poly([[sx + 6, Y(8)], [sx + 14, Y(5)], [sx + 9, Y(12)]], RF);
      poly([[sx + 8, Y(12)], [sx + 15, Y(13)], [sx + 8, Y(16)]], RF);
    }, "#3a0e14");
    part(() => poly([[sx - 1, Y(15)], [sx - 1, Y(21)], [sx + 3, Y(16)]], ["#c4a276", "#eed6a4", "#fff4d4"]), "#4a2a18");
    rect(sx, Math.round(Y(10)) - 1, 3, 3, K); px(sx, Math.round(Y(10)) - 1, "#ffffff");
    px(sx - 5, Y(12), "#3a0e14"); px(sx - 5, Y(13), "#3a0e14");
    const talk = atEnd && f % 6 < 3;
    if (talk) { line(sx - 4, Y(15), sx - 1, Y(15), "#5a1020"); px(sx - 3, Y(14), "#ff9a8a"); }
    else line(sx - 4, Y(14), sx - 2, Y(15), "#8a4a4a");
    if (atEnd) {
      const k = f % 6 < 3 ? 0 : 1;
      for (const [dx, dy] of [[-10, 14], [-11, 17], [-9, 11]]) { glint(sx + dx - k, Y(dy), "#ffd45a"); glint(sx + dx - 1 - k, Y(dy), "#ffd45a"); }
    }
    for (let i = 0; i < 2; i++) {
      const q = ((f + i * 24) % N) / N;
      part(() => ell(11 + i * 46 + Math.sin(q * TAU) * 3, 23 + q * 36, 2, 1.2, LF, q * 8), "#0c2a24");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ratatoskr_16bit;
},
function(){
const hand_brace_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const WD = ["#4a200e", "#7a3a16", "#ac5c22", "#d8883a", "#f8ba66"];
  const IRON = ["#333a54", "#545f80", "#7f8cac", "#b4c2da", "#e8f2ff"];
  const CHIP = ["#b0702c", "#d99c48", "#f4c872", "#fff0b4"];
  function scene(f) {
    const a = f * TAU / 24;
    const off = Math.cos(a) * 18, front = Math.sin(a);
    const cx = 30;
    // 木材
    part(() => {
      poly([[10, 57], [16, 53], [58, 53], [52, 57]], ["#c07a34", "#e4a652", "#f8c878"]);
      poly([[10, 57], [52, 57], [52, 67], [10, 67]], (x, y) => y % 4 === 1 && (x + y * 3) % 13 < 9 ? "#8a4a1c" : x < 12 ? "#d8923e" : "#b56c2c");
      poly([[52, 57], [58, 53], [58, 63], [52, 67]], ["#6a3414", "#8a4a1c"]);
      ell(cx, 55, 3.4, 1.4, "#4a200e");
    });
    // 錐
    part(() => {
      seg(cx, 41, cx, 53, 2.4, 2.4, (x, y) => {
        const s = (y * 2 + (x - cx) * 2 - f * 2 + 4800) % 8;
        return s < 2 ? "#e8f2ff" : s < 4 ? "#b4c2da" : s < 6 ? "#7f8cac" : "#333a54";
      });
      poly([[cx - 2, 53], [cx + 3, 53], [cx, 57]], "#545f80");
    });
    const bend = () => {
      const x = cx + off, r = front > 0 ? 2.5 : 2;
      const ramp = front > 0 ? IRON : ["#2a3048", "#333a54", "#545f80", "#7f8cac"];
      part(() => {
        seg(cx, 15, cx, 18, r, r, ramp);
        seg(cx, 18, x, 22, r, r, ramp);
        seg(x, 22, x, 34, r, r, ramp);
        seg(x, 34, cx, 37, r, r, ramp);
      });
      part(() => {
        const w = front > 0 ? 4.4 : 3.6;
        ell(x, 28, w, 6.6, front > 0 ? WD : ["#3a180c", "#4a200e", "#7a3a16", "#ac5c22"]);
        line(x - w + 1, 25, x + w - 1, 25, "#4a200e");
        line(x - w + 1, 31, x + w - 1, 31, "#4a200e");
      });
    };
    if (front <= 0) bend();
    part(() => {
      seg(cx, 37, cx, 39, 3, 3, IRON);
      poly([[cx - 4, 38], [cx + 4, 38], [cx + 3, 44], [cx - 3, 44]], IRON);
      line(cx - 3, 41, cx + 3, 41, "#333a54");
    });
    if (front > 0) bend();
    part(() => {
      seg(cx, 13, cx, 16, 2.6, 2.6, IRON);
      ell(cx, 9, 11, 5.4, WD);
      rect(cx - 6, 12, 13, 2, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
    });
    line(cx - 6, 7, cx - 2, 6, "#ffd89a");
    // らせんの木屑
    const curl = (x, y, r, rot) => part(() => {
      let px0 = x, py0 = y;
      for (let i = 1; i <= 18; i++) {
        const t = i / 18, ang = rot + t * TAU * 1.7, rr = r * (1 - t * 0.7);
        const x1 = x + Math.cos(ang) * rr - r, y1 = y + Math.sin(ang) * rr;
        if (i > 1) seg(px0, py0, x1, y1, 1, 1, CHIP[i % 3 + 1]);
        px0 = x1; py0 = y1;
      }
    }, "#6a3414");
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N, side = i % 2 ? 1 : -1;
      const x = cx + side * (5 + q * 17) + 3, y = 52 - Math.sin(q * Math.PI) * 11 + q * 9;
      curl(x, Math.min(y, 61), 3.6, a * side + i);
    }
    curl(54, 60, 3.4, 1);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hand_brace_16bit;
},
function(){
const leather_punch_set_16bit = (() => {
  const S = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const HIDE = ["#6a2c10", "#984818", "#c06c24", "#df9438", "#f5bc5c"];
  const WD = ["#5a3014", "#8a5220", "#bc7e36", "#e2a854", "#fbd488"];
  const IRON = ["#333a54", "#545f80", "#7f8cac", "#b4c2da", "#e8f2ff"];
  const HOLE = [13, 27, 41];
  function diamond(x, y) {
    px(x, y - 2, "#3a1408"); rect(x - 1, y - 1, 3, 1, "#3a1408"); rect(x - 1, y, 3, 1, "#2a0c04"); px(x, y + 1, "#2a0c04");
    px(x, y + 2, "#ffd488"); px(x - 1, y + 1, "#f5bc5c"); px(x + 1, y + 1, "#f5bc5c");
  }
  function scene(f) {
    const q = (f + 24) % N, step = Math.floor(q / 16), k = q % 16;
    const hit = k >= 6 && k < 9;
    part(() => {
      poly([[10, 42], [58, 40], [65, 58], [8, 62]], (x, y) => {
        const n = (x * 13 + y * 7) % 31;
        return tone(HIDE, 0.82 - (x - 8) / 57 * 0.28 - (y - 40) / 22 * 0.2 + (n === 0 ? -0.25 : n === 5 ? 0.2 : 0));
      });
      poly([[8, 62], [65, 58], [64, 62], [9, 66]], "#76381a");
    });
    for (let x = 13; x < 57; x += 4) { px(x, 44 - Math.round((x - 10) / 24), "#fbe0a0"); px(x + 1, 44 - Math.round((x - 10) / 24), "#fbe0a0"); }
    for (let n = 0; n < 3; n++) {
      if (n < step || (n === step && k >= 7)) for (let i = 0; i < 4; i++) diamond(HOLE[n] + i * 4, 54 - (n * 0.6 | 0));
    }
    const moveX = k >= 12 && step < 2 ? Math.round((HOLE[step + 1] - HOLE[step]) * (k - 11) / 4) : 0;
    const x0 = HOLE[step] + moveX;
    const lift = k < 7 ? 5 : k < 12 ? 0 : 5;
    const top = 52 - lift + (hit ? 1 : 0);
    part(() => {
      for (let i = 0; i < 4; i++) poly([[x0 + i * 4 - 1.4, top - 9], [x0 + i * 4 + 1.4, top - 9], [x0 + i * 4, top]], IRON);
      rect(x0 - 2, top - 13, 17, 5, IRON);
    });
    part(() => {
      rect(x0 + 2, top - 26, 9, 14, IRON);
      rect(x0 + 1, top - 28, 11, 3, IRON);
      for (let y = top - 23; y < top - 15; y += 3) rect(x0 + 2, y, 9, 1, "#545f80");
    });
    const raise = [8, 9, 10, 10, 9, 7, 0, 0, 0, 2, 4, 5, 6, 7, 7, 8][k];
    const headX = x0 + 7 + Math.round(raise * 0.7), headY = top - 33 - raise * 0.55;
    const hy = Math.max(8, headY);
    part(() => curve([headX + 3, hy + 1], [headX + 14, hy + 2], [62, hy + 12 + raise * 0.3], 2, 2.8, WD));
    part(() => {
      const a = -raise * 0.035, ca = Math.cos(a), sa = Math.sin(a);
      const R = (u, v) => [headX + u * ca - v * sa, hy + u * sa + v * ca];
      poly([R(-7, -4), R(7, -4), R(7, 4), R(-7, 4)], WD);
      ell(R(-7, 0)[0], R(-7, 0)[1], 2.6, 4.2, WD, a);
      ell(R(7, 0)[0], R(7, 0)[1], 2.6, 4.2, ["#3f1c0a", "#5a3014", "#8a5220"], a);
      const l = R(-2, -3), m = R(-2, 3);
      line(l[0], l[1], m[0], m[1], "#8a5220");
    });
    if (k >= 6 && k < 10) {
      const r = k - 5;
      for (const [dx, dy] of [[-4 - r, -2 - r], [17 + r, -1 - r], [-3 - r, 2]]) spark(x0 + dx, top - 6 + dy, k < 8 ? 2 : 1, "#fff6c0", "#ffc040");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return leather_punch_set_16bit;
},
function(){
const hangiri_sushi_tub_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const WD = ["#6a3414", "#97521e", "#c47e30", "#e6a94e", "#fbd482"];
  const RICE = ["#c3c6dc", "#dfe1ee", "#f4f2ee", "#fffdf6", "#ffffff"];
  const CU = ["#6a2a18", "#a8502a", "#e08848", "#ffc080"];
  function scene(f) {
    const ph = f * TAU / N;
    const cut = Math.sin(ph * 2);
    part(() => {
      scan(4, 36, 62, 68, (x, y) => {
        const u = (x - 33) / 28, e = Math.sqrt(Math.max(0, 1 - u * u));
        const top = 45, bot = 54 + 11 * e;
        if (Math.abs(u) > 1 || y < top || y > bot) return null;
        const v = 0.92 - Math.abs(u + 0.4) * 0.66;
        if (bot - y < 5 && bot - y > 2) return tone(CU, v);
        if (y - 45 - 11 * e > 1 && y - 45 - 11 * e < 4) return tone(CU, v);
        return (x + 2) % 8 === 0 ? "#6a3414" : tone(WD, v);
      });
      ell(33, 45, 28, 12, (x, y) => y < 45 ? "#fbd482" : "#e6a94e");
      ell(33, 45, 25, 9.6, (x, y) => y < 40 ? "#6a3414" : "#97521e");
    });
    const hx = 30 + Math.round(cut * 12);
    part(() => {
      ell(33, 47, 22, 7.4, RICE);
      ell(27 - Math.round(cut * 2), 43, 13, 7, RICE);
      ell(43, 45, 9, 5, RICE);
      for (let i = 0; i < 70; i++) {
        const a = i * 2.399, r = Math.sqrt((i + 0.5) / 70);
        const x = 33 + Math.cos(a) * 20 * r, y = 45 + Math.sin(a) * 7 * r - (1 - r) * 3;
        px(x, y, i % 3 === 0 ? "#c3c6dc" : "#ffffff");
        if (i % 5 === 0) px(x + 1, y, "#dfe1ee");
      }
    }, "#8a86a8");
    part(() => {
      seg(hx + 3, 39, hx + 17, 29, 2.4, 2, WD);
      seg(hx + 17, 29, hx + 20, 27, 2.6, 2.6, WD);
    });
    part(() => {
      ell(hx, 43, 8.4, 5.4, WD, -0.55);
      line(hx - 3, 43, hx + 3, 40, "#fbd482");
    });
    part(() => { ell(hx - 6, 47, 6, 2.4, RICE); }, "#8a86a8");
    // うちわ
    const tilt = Math.sin(ph * 4) * 0.34;
    const ox = 58, oy = 34;
    const R = (u, v) => [ox + u * Math.cos(-0.6 + tilt) + v * Math.sin(0.6 - tilt), oy + u * Math.sin(-0.6 + tilt) + v * Math.cos(-0.6 + tilt)];
    part(() => seg(R(0, 1)[0], R(0, 1)[1], R(0, -11)[0], R(0, -11)[1], 1.6, 1.6, WD));
    part(() => {
      const c = R(0, -19);
      ell(c[0], c[1], 11, 9.4, ["#a3162a", "#d02432", "#ec3d3c", "#ff6a58"], -0.6 + tilt);
      ell(c[0], c[1], 8.2, 6.8, ["#c9c4d8", "#eeeaf0", "#fffaf2"], -0.6 + tilt);
      for (let i = -2; i <= 2; i++) { const a = R(0, -11), b = R(i * 3.6, -25 + Math.abs(i)); line(a[0], a[1], b[0], b[1], "#c47e30"); }
      const d = R(0, -20);
      ell(d[0], d[1], 3, 3, "#ec3d3c");
    });
    // 風と湯気
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N;
      const bx = 38 - i * 7 - q * 14, by = 33 - q * 17 + i * 2;
      const len = 3 + Math.round(Math.sin(q * Math.PI) * 5);
      for (let k = 0; k <= len; k++) {
        const x = bx + k, y = by + Math.sin(k * 0.8 + ph * 4) * 1.4 + k * 0.35;
        if (x < 3) continue;
        glint(x, y, "#ffffff"); glint(x, y + 1, "#b8c4e0");
      }
    }
    const w = (f % 12);
    for (const [x, y] of [[49, 22], [52, 29]]) for (let k = 0; k < 4; k++) glint(x - w * 0.6 - k, y + k * 0.2, "#8fc4ee");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hangiri_sushi_tub_16bit;
},
function(){
const stonemason_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = ["#8a4a30", "#c07850", "#e8a878", "#ffd0a0"];
  const INDIGO = ["#1c2450", "#2c3a78", "#40569e", "#6a84c4"];
  const ST = ["#5e6078", "#83869c", "#a8abbc", "#ced0d8", "#f0f0f0"];
  const IRON = ["#333a54", "#545f80", "#7f8cac", "#c4d4ea"];
  const WD = ["#4a200e", "#7a3a16", "#ac5c22", "#d8883a", "#f8ba66"];
  const CLOTH = ["#aab8d8", "#dfe6f4", "#ffffff"];
  function scene(f) {
    const k = f % 16, stage = Math.floor(f / 16);
    const hit = k >= 8 && k < 11;
    const bob = hit ? 1 : 0;
    // 脚
    part(() => {
      seg(16, 50, 29, 55, 4.6, 4, INDIGO); seg(29, 55, 28, 63, 3.6, 3, INDIGO);
      seg(12, 52, 10, 63, 4.6, 3.6, INDIGO);
      ell(30, 65, 5, 2.6, ["#2e1a20", "#4a2c30", "#6e4a40"]);
      ell(11, 65, 5, 2.6, ["#2e1a20", "#4a2c30", "#6e4a40"]);
    });
    // 角石
    part(() => {
      poly([[37, 46], [44, 40], [66, 40], [59, 46]], ["#a8abbc", "#ced0d8", "#f0f0f0"]);
      poly([[37, 46], [59, 46], [59, 67], [37, 67]], (x, y) => {
        const n = (x * 11 + y * 17) % 23;
        const rough = x > 41 + stage * 7;
        return tone(ST, 0.66 - (y - 46) / 60 + (rough ? (n < 5 ? -0.3 : n > 18 ? 0.25 : 0) : 0.08));
      });
      poly([[59, 46], [66, 40], [66, 61], [59, 67]], (x, y) => (x * 5 + y * 3) % 13 < 3 ? "#54566c" : "#70738a");
      for (let x = 41 + stage * 7; x < 57; x += 5) { px(x, 45, "#83869c"); rect(x + 1, 44, 2, 2, "#ced0d8"); }
    });
    // 胴体
    part(() => {
      poly([[11, 34 + bob], [24, 30 + bob], [30, 36 + bob], [26, 54], [10, 55]], INDIGO);
      line(17, 34 + bob, 24, 43 + bob, "#dfe6f4"); line(18, 34 + bob, 25, 43 + bob, "#dfe6f4");
      rect(11, 49, 16, 3, "#8a5a2a");
    });
    // 頭
    const hx = 25, hy = 22 + bob;
    part(() => ell(hx, hy, 9, 9.4, SKIN));
    part(() => {
      scan(hx - 11, hy - 11, hx + 11, hy - 3, (x, y) => {
        const dx = (x - hx) / 9.8, dy = (y - hy) / 10.4;
        return dx * dx + dy * dy <= 1 && y <= hy - 4 ? (y >= hy - 5 ? "#dfe6f4" : tone(CLOTH, 0.9 - (x - hx + 9) / 26)) : null;
      });
      poly([[hx - 8, hy - 6], [hx - 15, hy - 9], [hx - 13, hy - 4]], CLOTH);
      poly([[hx - 8, hy - 5], [hx - 14, hy], [hx - 9, hy]], CLOTH);
      for (let x = hx - 8; x < hx + 9; x += 4) px(x, hy - 6, "#40569e");
    });
    part(() => { ell(hx - 7, hy + 1, 2.2, 3, SKIN); });
    line(hx + 1, hy - 2, hx + 4, hy - 1, K); line(hx + 6, hy - 1, hx + 8, hy - 2, K);
    rect(hx + 2, hy, 2, hit ? 1 : 3, K); rect(hx + 6, hy, 2, hit ? 1 : 3, K);
    px(hx + 9, hy + 2, "#c07850"); px(hx + 9, hy + 3, "#c07850");
    rect(hx + 3, hy + 6, 4, 1, "#7a2a22");
    px(hx - 1, hy + 4, "#ff8a78"); px(hx, hy + 4, "#ff8a78");
    for (let i = 0; i < 14; i++) px(hx + (i * 5) % 9, hy + 7 + (i % 2), "#c07850");
    // のみ
    const cx = 48 + stage * 4;
    part(() => {
      seg(cx - 6, 32 + bob, cx, 43 + bob, 1.8, 1.8, IRON);
      seg(cx, 43 + bob, cx + 1, 45 + bob, 1.6, 0.6, "#c4d4ea");
    });
    // 左腕(のみを持つ)
    part(() => {
      seg(24, 37 + bob, 34, 43 + bob, 4, 3, INDIGO);
      seg(34, 43 + bob, cx - 4, 37 + bob, 2.8, 2.6, SKIN);
    });
    part(() => ell(cx - 3, 37 + bob, 3, 3, SKIN));
    // 右腕と槌
    const up = [6, 8, 10, 11, 11, 10, 8, 4, 0, 0, 1, 2, 3, 4, 5, 5][k];
    const tx = cx - 7, ty = 29 + bob;
    const hxm = tx + 1 + up * 0.25, hym = ty - up * 1.3;
    const hand = [cx - 14 - up * 0.1, ty + 3 - up * 0.9];
    part(() => seg(hand[0], hand[1], hxm, hym, 1.5, 1.5, WD));
    part(() => {
      const a = up * 0.07;
      ell(hxm, hym, 4.2, 6, IRON, a);
      line(hxm - 3, hym + 2, hxm + 3, hym - 1, "#545f80");
    });
    part(() => {
      seg(17, 37 + bob, hand[0] - 7, hand[1] + 7, 4, 3, INDIGO);
      seg(hand[0] - 7, hand[1] + 7, hand[0], hand[1], 2.8, 2.6, SKIN);
    });
    part(() => ell(hand[0], hand[1], 3, 3, SKIN));
    if (k >= 8 && k < 14) {
      const r = k - 7, ox = cx + 1, oy = 44;
      if (k < 11) spark(ox, oy, 4 - (k - 8), "#ffffff", "#ffc040");
      for (let i = 0; i < 6; i++) {
        const a = -0.2 - i * 0.55, d = r * (1.2 + i % 3 * 0.5);
        const x = ox + Math.cos(a) * d * 1.3, y = oy + Math.sin(a) * d + r * r * 0.18;
        glint(x, y, i % 2 ? "#ffe466" : "#ced0d8"); glint(x + 1, y, i % 2 ? "#ff8e17" : "#83869c");
      }
    }
    for (const [x, y] of [[34, 67], [63, 66], [66, 67]]) part(() => ell(x, y, 2, 1.3, ST));
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stonemason_16bit;
},
function(){
const salt_farmer_16bit = (() => {
  const S = 75;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const SAND = ["#8a5e3a", "#b0824e", "#d0a468", "#ecc888"];
  const SALT = ["#b0c0e0", "#d6e2f4", "#f4f8ff", "#ffffff"];
  const SKIN = ["#8a4a30", "#c07850", "#e8a878", "#ffd0a0"];
  const SHIRT = ["#123c4a", "#1e6070", "#2e8a94", "#5ab8b4"];
  const HAT = ["#7a5420", "#ac7c2c", "#d8a844", "#f4cf6a", "#ffe99a"];
  const WD = ["#4a200e", "#7a3a16", "#ac5c22", "#d8883a", "#f8ba66"];
  function scene(f) {
    const ph = f * TAU / N;
    const pull = 0.5 - 0.5 * Math.cos(ph * 2);
    const grow = (f % N) / N;
    part(() => {
      poly([[8, 52], [64, 52], [69, 67], [3, 67]], (x, y) => tone(SAND, 0.86 - (y - 52) / 30 - ((x * 7 + y * 13) % 19 < 3 ? 0.25 : 0)));
    });
    for (let r = 0; r < 3; r++) {
      const y = 55 + r * 4;
      for (let x = 9 - r; x < 45; x++) {
        if ((x + r * 3) % 11 === 10) continue;
        px(x, y, SALT[2]); px(x, y + 1, SALT[0]); if (x % 3 === 0) px(x, y - 1, SALT[3]);
      }
    }
    const hm = 18 + Math.sin(ph) * 1.5;
    part(() => {
      poly([[44, 63], [50, 55], [55, 63 - hm], [58, 63 - hm], [62, 55], [67, 63]], (x, y) => tone(SALT, 0.95 - (x - 44) / 30 - ((x * 5 + y * 3) % 11 < 2 ? 0.2 : 0)));
      ell(55.5, 63, 11.5, 2.6, (x, y) => y > 62 ? SALT[x < 55 ? 1 : 0] : null);
    }, "#56648c");
    const hx = 25 + Math.round(pull * -2), bob = Math.round(pull * 2);
    part(() => {
      seg(hx - 3, 43, hx - 10, 60, 4, 3, ["#1c2450", "#2c3a78", "#40569e"]);
      seg(hx + 3, 43, hx + 7, 60, 4, 3, ["#1c2450", "#2c3a78", "#40569e"]);
      ell(hx - 9, 62, 4.4, 2.2, SKIN); ell(hx + 9, 62, 4.4, 2.2, SKIN);
    });
    part(() => {
      poly([[hx - 8, 27 + bob], [hx + 6, 27 + bob], [hx + 8, 45], [hx - 8, 45]], SHIRT);
      rect(hx - 8, 42, 17, 3, "#e8c070");
      line(hx - 2, 28 + bob, hx + 3, 36 + bob, "#dfe6f4");
    });
    const hy = 21 + bob;
    part(() => ell(hx + 1, hy, 8, 8.4, SKIN));
    rect(hx + 2, hy + 1, 2, 2, K); rect(hx + 6, hy + 1, 2, 2, K);
    px(hx, hy + 4, "#ff8a78"); px(hx + 1, hy + 4, "#ff8a78");
    line(hx + 3, hy + 5, hx + 6, hy + 5, "#7a2a22");
    part(() => {
      poly([[hx - 17, hy - 3], [hx - 6, hy - 10], [hx + 1, hy - 13], [hx + 8, hy - 10], [hx + 19, hy - 3], [hx + 10, hy - 4], [hx + 1, hy - 3], [hx - 8, hy - 4]], (x, y) => {
        const s = (x - hx - 1) / (y - hy + 14.5);
        return tone(HAT, 0.82 - (x - hx + 17) / 80 - (Math.abs(Math.round(s * 1.6)) % 2 ? 0.2 : 0));
      });
      line(hx - 15, hy - 3, hx + 17, hy - 3, "#7a5420");
    }, "#3a2408");
    const tip = 30 + Math.round((1 - pull) * 13), ry = 58;
    const grip = [hx + 9 + Math.round((1 - pull) * 3), 40 + bob];
    part(() => seg(grip[0] - 8, grip[1] - 7, tip, ry - 3, 1.5, 1.5, WD));
    part(() => {
      rect(tip - 5, ry - 4, 11, 4, WD);
      for (let i = -4; i <= 4; i += 4) rect(tip + i - 1, ry, 2, 4, WD);
    });
    part(() => { ell(tip - 6, ry + 4, 4 + pull * 2, 2.4, SALT); }, "#56648c");
    part(() => {
      seg(hx - 6, 33 + bob, grip[0] - 7, grip[1] + 3, 3, 2.6, SHIRT);
      seg(grip[0] - 7, grip[1] + 3, grip[0] - 3, grip[1] - 3, 2.6, 2.4, SKIN);
      seg(hx + 4, 34 + bob, grip[0] + 2, grip[1] + 1, 2.8, 2.2, SKIN);
    });
    part(() => { ell(grip[0] - 3, grip[1] - 3, 2.6, 2.6, SKIN); ell(grip[0] + 2, grip[1] + 2, 2.6, 2.6, SKIN); });
    const fall = (f % 12) / 12;
    for (let i = 0; i < 3; i++) glint(55 + i * 2 - 1, 42 + ((f + i * 4) % 12) * 0.8, "#ffffff");
    [[52, 55], [60, 58], [56, 51], [18, 55], [32, 63]].forEach((p, i) => {
      const t = (f + i * 9) % 24;
      if (t < 6) spark(p[0], p[1], [1, 2, 2, 1, 1, 0][t], "#ffffff", "#9fe0ff");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return salt_farmer_16bit;
},
function(){
const kamishibai_man_16bit = (() => {
  const S = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const N = 48, TAU = Math.PI * 2, K = "#251728";
  let T = g;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tone = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // 楕円：配列なら球の陰影、a は傾き
  function ell(cx, cy, rx, ry, col, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const nx = dx / R, ny = dy / R;
      return tone(col, 0.08 - 0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  // 多角形：配列なら左上が明るい面の陰影
  function poly(p, col) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    scan(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  // 矩形：配列なら縦向き円柱の陰影
  function rect(x0, y0, w, h, col) {
    scan(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w - 1 || y > y0 + h - 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      return tone(col, 1 - Math.abs((x - x0) / (w - 1 || 1) - 0.3) * 1.35);
    });
  }
  // 太さが変わる線：配列なら管の陰影
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 2次曲線の帯
  function curve(a, b, c, r0, r1, col) {
    let p = a;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * t, col);
      p = q;
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol) {
    const prev = T;
    layer.fill("");
    T = layer;
    fn();
    T = prev;
    const o = ol || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) T[i] = layer[i];
        else if (T[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) T[i] = o;
      }
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const WD = ["#4a200e", "#7a3a16", "#ac5c22", "#d8883a", "#f8ba66"];
  const COAT = ["#2c2a20", "#4a4a30", "#6c7044", "#96985c"];
  const CAP = ["#4a2a1a", "#70442a", "#98643a", "#c08c54"];
  const SKIN = ["#8a4a30", "#c07850", "#e8a878", "#ffd0a0"];
  const METAL = ["#333a54", "#545f80", "#8893b6", "#daeaff"];
  function wheel(cx, cy, r, rot) {
    part(() => {
      scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        return d <= r && d >= r - 2.6 ? (d > r - 1.4 ? "#3a3048" : "#8893b6") : null;
      });
      for (let i = 0; i < 6; i++) { const a = rot + i * TAU / 6; line(cx, cy, cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), "#8893b6"); }
      ell(cx, cy, 2, 2, METAL);
    });
  }
  function picture(n, x, y) {
    // 絵札 30x20：n で絵柄を切替
    const u = x, v = y;
    if (n === 0) {
      if ((u - 21) * (u - 21) + (v - 6) * (v - 6) < 14) return "#ffdf3a";
      if (v > 19 - Math.max(0, 11 - Math.abs(u - 10)) ) return v < 13 && Math.abs(u - 10) < 3 ? "#ffffff" : "#2f8c50";
      if (v > 15) return "#62b450";
      return "#7accf4";
    }
    if (n === 1) {
      const d = (u - 15) * (u - 15) / 64 + (v - 11) * (v - 11) / 49;
      if (d < 1) {
        if ((Math.abs(u - 12) < 2 || Math.abs(u - 18) < 2) && Math.abs(v - 9) < 2) return "#251728";
        if (v > 12 && v < 16 && Math.abs(u - 15) < 4) return "#fffaf2";
        return "#e83a34";
      }
      if ((u === 9 || u === 10 || u === 20 || u === 21) && v > 1 && v < 6) return "#ffdf3a";
      return (u + v) % 8 < 4 ? "#3a2a70" : "#4c3a8e";
    }
    if ((u - 15) * (u - 15) + (v - 12) * (v - 12) < 34) return v < 12 ? "#ff8ab0" : "#fff0cc";
    if (Math.abs(u - 15) < 2 && v < 7) return "#2f8c50";
    if (v > 16) return "#5a9ae0";
    return Math.floor(Math.atan2(v - 12, u - 15) * 4) % 2 ? "#ffb030" : "#ffe070";
  }
  function scene(f) {
    const ph = f * TAU / N;
    const n = Math.floor(f / 16), k = f % 16;
    const pull = k < 8 ? 0 : (k - 7) / 8;
    wheel(48, 58, 11, ph);
    part(() => {
      seg(48, 58, 40, 45, 1.3, 1.3, METAL); seg(48, 58, 30, 61, 1.3, 1.3, METAL);
      seg(30, 61, 40, 45, 1.3, 1.3, METAL); seg(36, 45, 62, 45, 1.6, 1.6, METAL);
    });
    part(() => { rect(36, 41, 30, 4, WD); });
    // 木枠
    const fx = 33, fy = 16;
    part(() => {
      rect(fx, fy, 36, 26, (x, y) => tone(WD, 0.72 - (y - fy) / 70 - ((x * 3 + y) % 17 === 0 ? 0.25 : 0)));
      poly([[fx - 1, fy], [fx + 6, fy - 6], [fx + 30, fy - 6], [fx + 36, fy]], ["#7a1a1a", "#a3242a", "#d0383a", "#ec5c4c"]);
    });
    const next = (n + 1) % 3;
    rect(fx + 3, fy + 3, 30, 20, (x, y) => picture(next, x - fx - 3, y - fy - 3));
    line(fx + 2, fy + 2, fx + 33, fy + 2, "#3f1c12"); line(fx + 2, fy + 23, fx + 33, fy + 23, "#f8ba66");
    const sx = Math.round(pull * pull * 24);
    const cardX = fx + 3 - sx;
    part(() => {
      rect(cardX, fy + 3, 30, 20, (x, y) => picture(n, x - cardX, y - fy - 3));
    }, "#fff0cc");
    // 語り手
    const hy = 24 + (k < 3 ? 1 : 0);
    part(() => {
      seg(13, 49, 11, 66, 3.6, 3, ["#2a2038", "#40304e", "#5a4868"]);
      seg(20, 49, 23, 66, 3.6, 3, ["#2a2038", "#40304e", "#5a4868"]);
      ell(12, 68, 4.4, 2.2, "#3a2028"); ell(25, 68, 4.4, 2.2, "#3a2028");
    });
    part(() => {
      poly([[10, 33], [23, 33], [26, 52], [8, 52]], COAT);
      poly([[14, 33], [20, 33], [17, 40]], "#fffaf2");
      poly([[16, 34], [18, 34], [19, 40], [17, 42], [15, 40]], "#c12d28");
      px(17, 45, "#ffcb3d"); px(17, 49, "#ffcb3d");
    });
    part(() => ell(17, hy, 8.4, 8.8, SKIN));
    part(() => {
      ell(16, hy - 6, 10, 5, CAP);
      poly([[19, hy - 6], [31, hy - 4], [28, hy - 2], [20, hy - 3]], CAP);
      line(12, hy - 10, 16, hy - 3, "#70442a");
    });
    part(() => ell(9, hy + 1, 2, 3, "#3a2028"));
    rect(18, hy, 2, 2, K); rect(23, hy, 2, 2, K);
    part(() => ell(21, hy + 5, 2.4, k % 4 < 2 ? 2 : 1, "#7a1a20"));
    px(15, hy + 3, "#ff8a78"); px(16, hy + 3, "#ff8a78");
    // 拍子木
    const gap = [6, 7, 5, 0, 0, 2, 4, 6, 7, 7, 7, 7, 7, 7, 7, 7][k];
    const cy = 42;
    part(() => {
      seg(11, 36, 9, 45, 3, 2.6, COAT); seg(9, 45, 17 - gap, cy + 2, 2.6, 2.2, COAT);
      seg(22, 36, 27, 45, 3, 2.6, COAT); seg(27, 45, 21 + gap, cy + 2, 2.6, 2.2, COAT);
    });
    for (const s of [-1, 1]) {
      const x = 19 + s * (2 + gap);
      part(() => rect(x - 1, cy - 8, 3, 12, WD));
      part(() => ell(x, cy + 2, 2.6, 2.6, SKIN));
    }
    if (k >= 3 && k < 7) {
      for (const [dx, dy] of [[-6, -11], [0, -13], [6, -11]]) spark(19 + dx, cy + dy, k < 5 ? 1 : 0, "#ffe466");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    T = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kamishibai_man_16bit;
}
]);
