window.pixelBatch("5291-16bit",[
function(){
const grape_stomper_16bit = (() => {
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

  const WD = ["#4a200e", "#7a3a16", "#a8581f", "#d08438", "#f4b262"];
  const SKIN = ["#a85a3c", "#d88a62", "#f6b78a", "#ffdab4"];
  const GRP = ["#2a0e44", "#481a6a", "#6c2c90", "#9a48b8", "#d084e0"];
  const HAIR = ["#4a1c10", "#7a3416", "#b05a22", "#dc8a34"];
  const DRESS = ["#7a1a24", "#b02c30", "#dc4a3c", "#f87a5a"];
  const JUICE = ["#6c1a70", "#9c2c90", "#d050b0"];
  function scene(f) {
    const ph = f * TAU / 24;
    const s = Math.sin(ph);
    const l = Math.round(Math.max(0, s) * 7), r = Math.round(Math.max(0, -s) * 7);
    const bob = Math.abs(s) > 0.6 ? -1 : 0;
    part(() => {
      ell(35, 50, 27, 6, WD);
      ell(35, 50, 24, 4.4, "#4a1a3a");
    });
    // 脚
    for (const [x, lift, d] of [[29, l, -1], [42, r, 1]]) {
      part(() => {
        seg(x + d, 33 + bob, x + d * (2 + lift * 0.6), 43 - lift * 0.5, 3.8, 3.2, SKIN);
        seg(x + d * (2 + lift * 0.6), 43 - lift * 0.5, x, 52 - lift, 3, 2.4, SKIN);
        ell(x + d * 2, 52 - lift, 4.2, 2.4, SKIN);
      });
      if (lift > 1) for (let i = 0; i < 3; i++) px(x + d * 2 - 2 + i * 2, 52 - lift + 1, "#9c2c90");
    }
    // 葡萄
    const grape = (x, y) => part(() => { ell(x, y, 3.1, 3, GRP); px(x - 1, y - 1, "#f0c0ff"); }, "#1c0830");
    for (let i = 0; i < 9; i++) grape(15 + i * 5 + (i % 2), 51 + (i % 2));
    for (let i = 0; i < 8; i++) grape(18 + i * 5, 54 + (i % 2));
    // 胴
    part(() => {
      poly([[29, 20 + bob], [42, 20 + bob], [43, 30 + bob], [28, 30 + bob]], ["#c9c4d8", "#eeeaf0", "#ffffff"]);
      poly([[30, 26 + bob], [41, 26 + bob], [42, 31 + bob], [29, 31 + bob]], ["#2a3a2a", "#3f6a3a", "#5a9048"]);
      poly([[28, 29 + bob], [43, 29 + bob], [51, 35 + bob], [46, 34 + bob], [41, 37 + bob], [35.5, 33 + bob], [30, 37 + bob], [25, 34 + bob], [20, 35 + bob]], DRESS);
      line(30, 32 + bob, 24, 36 + bob, "#7a1a24"); line(41, 32 + bob, 47, 36 + bob, "#7a1a24");
      line(35, 32 + bob, 35, 35 + bob, "#7a1a24");
    });
    // 腕：裾をつまむ
    for (const d of [-1, 1]) {
      const sx = 35.5 + d * 7;
      part(() => {
        ell(sx, 22 + bob, 3.6, 3.6, ["#c9c4d8", "#eeeaf0", "#ffffff"]);
        seg(sx + d, 23 + bob, sx + d * 8, 28 + bob, 2.4, 2, SKIN);
        seg(sx + d * 8, 28 + bob, sx + d * 6, 35 + bob - (d < 0 ? l : r) * 0.3, 2, 1.8, SKIN);
      });
    }
    const hy = 13 + bob;
    part(() => {
      ell(35.5, hy, 10, 9.6, HAIR);
      curve([43, hy + 1], [53, hy + 4 + s * 2], [50 + s, hy + 14], 3.6, 1.2, HAIR);
    });
    part(() => ell(35.5, hy + 2, 7.6, 7, SKIN));
    part(() => {
      scan(25, hy - 10, 47, hy - 2, (x, y) => {
        const dx = (x - 35.5) / 10, dy = (y - hy) / 9.6;
        return dx * dx + dy * dy <= 1 && y <= hy - 3 - (Math.abs(x - 36) > 5 ? -2 : 0) ? tone(["#d8d4e8", "#ffffff"], 0.9 - (x - 25) / 30) : null;
      });
      line(28, hy - 5, 43, hy - 5, "#dc4a3c");
    });
    for (const ex of [31, 38]) {
      if (f % 48 > 20 && f % 48 < 32) { px(ex, hy + 3, K); px(ex + 1, hy + 2, K); px(ex + 2, hy + 3, K); }
      else { rect(ex, hy + 1, 2, 3, K); px(ex, hy + 1, "#ffffff"); }
    }
    px(29, hy + 5, "#ff7a72"); px(30, hy + 5, "#ff7a72"); px(41, hy + 5, "#ff7a72"); px(42, hy + 5, "#ff7a72");
    rect(34, hy + 6, 4, 1, "#8a2a2a"); rect(35, hy + 7, 2, 1, "#e0605a");
    // 桶の胴
    part(() => {
      scan(6, 46, 64, 70, (x, y) => {
        const u = (x - 35) / 27, e = Math.sqrt(Math.max(0, 1 - u * u));
        const top = 50 + 5.6 * e, bot = 60 + 7 * e;
        if (Math.abs(u) > 1 || y < top || y > bot) return null;
        const v = 0.92 - Math.abs(u + 0.4) * 0.66;
        if ((y - top > 2 && y - top < 5) || (bot - y > 1.5 && bot - y < 4.5)) return tone(["#2a3048", "#545f80", "#8893b6", "#daeaff"], v);
        return (x + 3) % 8 === 0 ? "#4a200e" : tone(WD, v);
      });
      scan(8, 49, 62, 58, (x, y) => {
        const u = (x - 35) / 27, e = Math.sqrt(Math.max(0, 1 - u * u));
        return Math.abs(u) <= 1 && y >= 50 + 4.4 * e && y <= 50 + 6 * e ? (x < 35 ? "#f4b262" : "#d08438") : null;
      });
    });
    // 栓と流れ
    part(() => { rect(49, 60, 5, 4, WD); rect(51, 57, 2, 3, WD); });
    part(() => {
      curve([54, 62], [60, 61], [62, 67], 1.4, 1.6, (x, y) => (y * 2 - f * 2 + 960) % 8 < 3 ? JUICE[2] : JUICE[1]);
      ell(61, 67, 6, 1.6, JUICE[1]);
    }, "#3a0a44");
    spark(59 + (f % 6 < 3 ? 0 : 1), 66, 0, JUICE[2]);
    // はね
    for (const [x, t] of [[29, (f + 24 - 12) % 24], [42, f % 24]]) {
      if (t < 8) {
        for (let i = 0; i < 6; i++) {
          const d = (i - 2.5) * (1 + t * 0.55), y = 49 - t * (2.4 - Math.abs(i - 2.5) * 0.4) + t * t * 0.22;
          glint(x + d * 1.3, y, JUICE[i % 3]); glint(x + d * 1.3 + 1, y, JUICE[(i + 1) % 3]); glint(x + d * 1.3, y + 1, JUICE[0]);
        }
      }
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
return grape_stomper_16bit;
},
function(){
const background_blur_16bit = (() => {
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

  const UI = ["#3a3f66", "#565d8c", "#8890bc", "#c4cae8"];
  const SKIN = ["#a85a3c", "#d88a62", "#f6b78a", "#ffdab4"];
  const HAIR = ["#2a1a2e", "#46283c", "#6a3c4a", "#946058"];
  const SWE = ["#1c4a7a", "#2a70a8", "#46a0d0", "#84d0ee"];
  const BOOKS = ["#d02432", "#2f8c50", "#ffb030", "#3a6ac0", "#8a4ab0", "#ff7a5a", "#f4eede", "#1e8a8a"];
  function shelf(x, y) {
    for (const top of [9, 24, 39]) {
      if (y >= top + 13 && y < top + 15) return y === top + 13 ? "#e0a05a" : "#8a4a1e";
    }
    const row = y < 24 ? 0 : y < 39 ? 1 : 2;
    const base = [22, 37, 52][row];
    const bx = x + row * 2, id = Math.floor(bx / 4), m = bx % 4;
    const h = 8 + ((id * 5 + row * 3) % 5);
    if ((id + row * 2) % 7 === 3) {
      // 植木鉢
      const dx = m + (id % 2 ? 0 : 1) - 2;
      if (y > base - 5) return dx < 0 ? "#e08848" : "#a8502a";
      if (y > base - 10 && (x + y) % 3) return (x * 2 + y) % 5 < 2 ? "#86c656" : "#37743a";
      return "#5a3420";
    }
    if (y < base - h) return "#5a3420";
    if (m === 0) return "#3a2014";
    if (y === base - h + 2 || y === base - 3) return "#fff0a0";
    return BOOKS[(id * 3 + row * 5) % BOOKS.length];
  }
  function scene(f) {
    const q = (f + 8) % 48;
    const on = q < 24;
    const wipe = on ? Math.min(1, (q + 1) / 6) : Math.max(0, 1 - (q - 23) / 6);
    const wx = 7 + Math.round(wipe * 58);
    part(() => {
      scan(4, 5, 67, 66, (x, y) => {
        const cx = clamp(x, 10, 61), cy = clamp(y, 11, 60);
        return Math.hypot(x - cx, y - cy) <= 6.2 ? (y < 10 ? "#c4cae8" : y > 55 ? "#3a3f66" : "#565d8c") : null;
      });
    });
    const edgeX = on ? wx : 65 - Math.round((1 - wipe) * 58);
    scan(7, 8, 64, 52, (x, y) => {
      const blurred = on ? x < edgeX : (q >= 29 ? false : x >= edgeX);
      if (!blurred) return shelf(x, y);
      const bx = Math.floor((x - 7) / 5) * 5 + 9, by = Math.floor((y - 8) / 5) * 5 + 10;
      return shelf(bx, Math.min(by, 52));
    });
    if (q < 6 || (q >= 24 && q < 29)) line(edgeX, 9, edgeX, 51, "#ffffff");
    const br = Math.round(Math.sin(f * TAU / 24) * 0.6);
    part(() => {
      poly([[17, 52], [19, 45], [26, 39 + br], [33, 37 + br], [42, 37 + br], [50, 40 + br], [55, 46], [56, 52]], SWE);
      seg(36, 33 + br, 36, 38 + br, 3.6, 3.6, SKIN);
      line(32, 38 + br, 37, 42 + br, "#1c4a7a"); line(37, 42 + br, 42, 38 + br, "#1c4a7a");
    });
    part(() => ell(36, 23 + br, 12.4, 12.4, HAIR));
    part(() => ell(36, 27 + br, 9, 9.4, SKIN));
    part(() => {
      poly([[26, 24 + br], [27, 16 + br], [36, 13 + br], [46, 17 + br], [47, 26 + br], [43, 22 + br], [40, 18 + br], [36, 22 + br], [30, 23 + br], [28, 28 + br]], HAIR);
    });
    const blink = q > 38 && q < 41;
    for (const ex of [31, 39]) {
      if (blink) rect(ex, 28 + br, 3, 1, K);
      else { rect(ex, 26 + br, 2, 4, K); px(ex, 26 + br, "#ffffff"); }
    }
    rect(29, 31 + br, 2, 1, "#ff7a72"); rect(42, 31 + br, 2, 1, "#ff7a72");
    line(34, 33 + br, 35, 34 + br, "#8a2a2a"); line(35, 34 + br, 37, 34 + br, "#8a2a2a"); line(37, 34 + br, 38, 33 + br, "#8a2a2a");
    rect(7, 53, 58, 1, "#251728");
    // 切替スイッチ
    const k = wipe;
    part(() => {
      seg(31, 59, 43, 59, 4, 4, on ? "#3ab86a" : "#8890bc");
      line(30, 56, 44, 56, on ? "#8ee8a8" : "#c4cae8");
    });
    part(() => ell(31 + k * 12, 59, 3.4, 3.4, ["#8890bc", "#c4cae8", "#eef0ff", "#ffffff"]));
    // ぼかしアイコン
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) rect(14 + i * 3, 55 + j * 3, 2, 2, (i + j) % 2 ? "#c4cae8" : on ? "#8ee8a8" : "#8890bc");
    ell(54, 59, 3.4, 3.4, "#251728"); ell(54, 59, 2.2, 2.2, q % 16 < 8 ? "#ff6a58" : "#c4303a");
    if (q >= 5 && q < 10) spark(45, 55, q < 8 ? 2 : 1, "#ffffff", "#8ee8a8");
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
return background_blur_16bit;
},
function(){
const marmot_16bit = (() => {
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

  const FUR = ["#3f1c14", "#6a3418", "#98521f", "#c4782c", "#eaa64a"];
  const BEL = ["#a8662c", "#d0944a", "#eebc72", "#ffdfa4"];
  const ROCK = ["#46465e", "#63657e", "#868aa0", "#abb0c0", "#d4d8e0"];
  function scene(f) {
    const q = f % 24;
    const call = q < 16;
    const openAmt = call ? [3, 4, 5, 5, 4.5, 5, 5, 4.5, 5, 5, 4.5, 4, 3.5, 3, 2.5, 2][q] : [1, 0.5, 0.5, 0.5, 0.5, 1, 1.5, 2][q - 16];
    const lean = call ? 1 : 0;
    part(() => {
      poly([[5, 66], [9, 56], [17, 51], [30, 50], [42, 52], [50, 58], [55, 66]], (x, y) => {
        const crack = Math.abs((x - 16) - (y - 52) * 0.6) < 0.8 || Math.abs((x - 42) + (y - 54) * 0.5) < 0.8 && y > 55;
        return crack ? ROCK[0] : y < 54 ? ROCK[4] : x < 22 ? ROCK[3] : x > 40 ? ROCK[1] : ROCK[2];
      });
    });
    for (const [x, y] of [[9, 56], [46, 55], [51, 61]]) {
      part(() => { for (let i = -1; i <= 1; i++) line(x, y, x + i * 3, y - 4 - (i ? 0 : 1) + Math.round(Math.sin(f * TAU / 24 + x) * 0.5), "#56a046"); }, "#1c4a2a");
    }
    part(() => { curve([20, 48], [10, 52], [9, 44 + Math.round(Math.sin(f * TAU / 24))], 4, 2.6, ["#2e140e", "#4a2414", "#6a3418", "#98521f"]); });
    part(() => {
      ell(27, 41, 13, 13, FUR);
      ell(29, 33, 10.5, 12, FUR);
      ell(31, 41, 7.6, 10, BEL);
    });
    for (const [x, d] of [[21, -1], [34, 1]]) part(() => { ell(x, 52, 5.4, 2.8, FUR); px(x + d, 53, "#251728"); px(x + d + 2, 53, "#251728"); });
    const hx = 31 + lean, hy = 21 - lean * 2;
    part(() => { ell(hx - 9, hy - 6, 3, 3.4, FUR); ell(hx + 2, hy - 9, 3, 3.4, FUR); });
    px(hx - 9, hy - 6, "#3f1c14"); px(hx + 2, hy - 9, "#3f1c14");
    part(() => {
      ell(hx - 1, hy, 11, 9.6, FUR);
      ell(hx + 6, hy + 1, 6, 4.6, BEL);
    });
    // 口
    part(() => {
      poly([[hx + 4, hy + 2], [hx + 13, hy - 1 - openAmt * 0.4], [hx + 12, hy + 3 + openAmt], [hx + 6, hy + 4 + openAmt]], "#5a0c1c");
      if (openAmt > 2) ell(hx + 9, hy + 2 + openAmt, 2.6, 1.6, "#ff7a72");
    });
    if (openAmt > 1.5) { rect(hx + 10, Math.round(hy - openAmt * 0.2), 2, 2, "#fffaf2"); px(hx + 9, Math.round(hy + 2 + openAmt), "#fffaf2"); }
    part(() => ell(hx + 11, hy - 3 - (openAmt > 3 ? 1 : 0), 2.4, 1.8, "#2e140e"));
    if (call && q > 2) { line(hx - 1, hy - 3, hx + 1, hy - 4, K); line(hx + 1, hy - 4, hx + 3, hy - 2, K); }
    else { rect(hx, hy - 4, 3, 3, K); px(hx, hy - 4, "#ffffff"); }
    px(hx - 1, hy + 2, "#e8705a"); px(hx, hy + 2, "#e8705a");
    for (const d of [0, 3]) line(hx + 3, hy + 2 + d, hx - 1, hy + 3 + d * 1.3, "#ffdfa4");
    part(() => {
      seg(22, 33, 19, 41, 3.4, 2.2, FUR);
      seg(36, 33, 39, 40 - lean, 3.4, 2.2, FUR);
    });
    // 鳴き声の輪
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24);
      const r = 5 + t * 0.62;
      const col = t < 8 ? "#3a6ac0" : t < 16 ? "#5a9ae0" : "#8fc4ee";
      for (let a = -0.85; a <= 0.6; a += 0.04) {
        const x = hx + 12 + Math.cos(a) * r, y = hy + 1 + Math.sin(a) * r;
        if (x < 67) { glint(x, y, col); glint(x - 1, y, col); }
      }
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
return marmot_16bit;
},
function(){
const pink_river_dolphin_16bit = (() => {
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

  const PINK = ["#8e3a68", "#c05884", "#e87ea0", "#ffa8ba", "#ffd2d8"];
  const WAT = ["#14406e", "#1c6098", "#2c8cc0", "#58bce0", "#b0ecf8"];
  function scene(f) {
    const ph = f * TAU / N;
    const mid = -1.57 + Math.sin(ph) * 0.24;
    const CX = 35, CY = 51, R = 26;
    const P = (t, off) => {
      const a = mid - 0.8 + t * 1.6, rr = R + (off || 0);
      return [CX + Math.cos(a) * rr * 1.02, CY + Math.sin(a) * rr * 0.94 + Math.cos(ph) * 1.2];
    };
    // 尾びれ
    part(() => {
      const b = P(0.04);
      const a = mid - 0.8;
      const tx = Math.sin(a), ty = -Math.cos(a), nx = Math.cos(a), ny = Math.sin(a);
      const Q = (u, v) => [b[0] + (tx * u + nx * v) * 0.7, b[1] + (ty * u + ny * v) * 0.7];
      poly([Q(-1, 0), Q(5, 10), Q(10, 11), Q(7, 4), Q(5, 0), Q(8, -5), Q(10, -10), Q(4, -9)], ["#8e3a68", "#c05884", "#e87ea0", "#ffa8ba"]);
    });
    part(() => { const a = P(0.56, -4), b = P(0.45, -14); curve(a, P(0.5, -10), b, 3.6, 1, PINK); }, "#5a2048");
    part(() => {
      const width = [1.8, 2.8, 4.2, 5.6, 6.8, 7.8, 8.2, 8, 7.2, 6.6];
      const pts = [];
      for (let i = 0; i <= 36; i++) {
        const t = i / 36 * 0.8;
        const w = i / 36 * 9, j = Math.min(8, Math.floor(w));
        pts.push([t, width[j] + (width[j + 1] - width[j]) * (w - j)]);
      }
      const outer = pts.map(p => P(p[0], p[1])), inner = pts.slice().reverse().map(p => P(p[0], -p[1]));
      poly(outer.concat(inner), (x, y) => {
        const rr = Math.hypot((x - CX) / 1.02, (y - CY - Math.cos(ph) * 1.2) / 0.94) - R;
        return rr > 5.4 ? PINK[2] : rr > 2 ? PINK[4] === undefined ? PINK[3] : PINK[3] : rr > -2 ? PINK[3] : rr > -5 ? PINK[4] : "#ffe8e8";
      });
      const h = P(0.8);
      ell(h[0], h[1], 7.4, 7.2, ["#c05884", "#e87ea0", "#ffa8ba", "#ffd2d8"]);
      const m = P(0.82, 2.6);
      ell(m[0], m[1], 5, 4.6, ["#e87ea0", "#ffa8ba", "#ffd2d8"]);
      const d = P(0.42, 8);
      poly([P(0.33, 6), P(0.38, 11), P(0.53, 7.6)], PINK);
    }, "#5a2048");
    const h0 = P(0.8, 0), t0 = P(0.76, 0);
    const th = Math.atan2(h0[1] - t0[1], h0[0] - t0[0]) - 0.22;
    const B = (u, v) => [h0[0] + Math.cos(th) * u - Math.sin(th) * v, h0[1] + Math.sin(th) * u + Math.cos(th) * v];
    part(() => curve(B(4, 2), B(10, 2.4), B(15, 3.4), 2.8, 1.2, PINK), "#5a2048");
    const m0 = B(6, 2.6), m1 = B(15, 3.4);
    line(m0[0], m0[1], m1[0], m1[1], "#8e3a68");
    const e = P(0.85, 1);
    rect(Math.round(e[0]) - 1, Math.round(e[1]) - 1, 3, 3, K); px(e[0] - 1, e[1] - 1, "#ffffff");
    const ck = P(0.78, -2); px(ck[0], ck[1], "#ff5a78"); px(ck[0] + 1, ck[1], "#ff5a78");
    part(() => { curve(P(0.62, -4), P(0.56, -11), P(0.48, -13), 3, 1, ["#c05884", "#e87ea0", "#ffa8ba"]); }, "#5a2048");
    // 水面
    part(() => {
      scan(4, 50, 67, 67, (x, y) => {
        const top = 54 + Math.sin(x * 0.34 + ph * 2) * 1.7;
        const dx = (x - 35.5) / 31.5, bot = 56 + 11 * Math.sqrt(Math.max(0, 1 - dx * dx));
        if (Math.abs(dx) > 1 || y < top || y > bot) return null;
        if (y < top + 1.5) return WAT[4];
        if (y < top + 3.5) return WAT[3];
        if ((x + y * 3 + f) % 16 < 4 && y % 3 === 0) return WAT[4];
        return y < 61 ? WAT[2] : y < 64 ? WAT[1] : WAT[0];
      });
    }, "#0c2a50");
    for (const [sx, o] of [[14, 0], [57, 12]]) {
      const t = (f + o) % 24;
      for (let i = 0; i < 7; i++) {
        const d = (i - 3) * (0.8 + t * 0.14), y = 54 - Math.sin(t / 24 * Math.PI) * (10 - Math.abs(i - 3) * 1.8);
        if (t > 1 && t < 22) { glint(sx + d, y, i % 2 ? WAT[4] : WAT[3]); glint(sx + d, y + 1, WAT[3]); glint(sx + d + 1, y, WAT[2]); }
      }
    }
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 10) % 24) / 24;
      const x = 14 + i * 11, y = 64 - t * 7;
      glint(x, y, "#ffffff"); glint(x + 1, y, WAT[4]); glint(x, y + 1, WAT[4]);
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
return pink_river_dolphin_16bit;
},
function(){
const turaco_16bit = (() => {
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

  const GRN = ["#0e4a3a", "#177048", "#2a9c52", "#56c45a", "#a4e872"];
  const RED = ["#7a0a26", "#b0142c", "#e02c34", "#ff5a46", "#ff9470"];
  const BLU = ["#141e50", "#22387a", "#2e5aa8", "#4a88cc"];
  const WD = ["#3a1c14", "#5e3220", "#885030", "#b07444"];
  function scene(f) {
    const q = f % 48;
    const spread = q < 20 ? Math.min(1, q / 4, (20 - q) / 4) : 0;
    const flap = Math.sin(q * TAU / 10) * spread;
    const hopT = q >= 24 && q < 34 ? (q - 24) / 10 : q >= 36 && q < 46 ? (q - 36) / 10 : -1;
    const hop = hopT >= 0 ? Math.round(Math.sin(hopT * Math.PI) * 6) : 0;
    const dx = q >= 24 && q < 34 ? Math.round(hopT * 4) : q >= 34 && q < 36 ? 4 : q >= 36 && q < 46 ? 4 - Math.round(hopT * 4) : 0;
    part(() => {
      curve([8, 57], [32, 51], [64, 56], 3.4, 2.6, WD);
      seg(52, 54, 61, 64, 1.8, 1, WD);
    });
    for (const [x, y, a] of [[12, 62, 0.6], [61, 64, -0.5], [63, 49, -0.8]]) part(() => { ell(x, y, 4.6, 2.4, GRN, a); line(x - 3, y - a * 2, x + 3, y + a * 2, "#0e4a3a"); }, "#0a2a24");
    const x = 32 + dx, y = -hop;
    part(() => {
      seg(x - 6, 44 + y, x - 21, 55 + y * 0.5, 4.4, 3, BLU);
      seg(x - 5, 43 + y, x - 20, 51 + y * 0.5, 3, 2.4, GRN);
    });
    const wing = (sx, sy, dir, shade) => {
      for (let i = 0; i < 6; i++) {
        const a = -1.45 + i * 0.27 - flap * 0.35;
        const len = (21 - Math.abs(i - 2) * 1.5) * (0.5 + 0.5 * spread);
        const ex = sx + Math.cos(a) * len * dir, ey = sy + Math.sin(a) * len;
        part(() => {
          seg(sx, sy, ex, ey, 2.4, 2.8, RED);
          seg(ex, ey, ex + Math.cos(a) * 3 * dir, ey + Math.sin(a) * 3, 2.6, 1, BLU);
        }, "#3a0420");
      }
      part(() => curve([sx, sy], [sx + dir * 5, sy - 8], [sx + dir * 9, sy - 9 - flap * 3], 4, 2.6, shade), "#0a2a24");
    };
    if (spread > 0) wing(x + 2, 34 + y, 1, ["#0e4a3a", "#177048", "#2a9c52"]);
    for (const lx of [x - 3, x + 5]) {
      part(() => {
        seg(lx, 45 + y, lx + 1, 52 + y, 1.4, 1.2, "#545f80");
        seg(lx - 2, 53 + y, lx + 4, 53 + y, 1.2, 1.2, "#545f80");
      });
    }
    part(() => {
      ell(x, 39 + y, 12.5, 9.6, GRN, -0.45);
      seg(x + 5, 36 + y, x + 10, 27 + y, 7, 5.4, GRN);
    });
    const hx = x + 11, hy = 24 + y;
    part(() => {
      const w = Math.round(Math.sin(f * TAU / 12) * 0.7);
      poly([[hx - 7, hy - 2], [hx - 8 + w, hy - 11], [hx - 3 + w, hy - 15], [hx + 3, hy - 14], [hx + 6, hy - 6], [hx + 1, hy - 5]], GRN);
      for (const [a, b] of [[[-8, -11], [-3, -15]], [[-3, -15], [3, -14]]]) line(hx + a[0] + w, hy + a[1], hx + b[0] + w * (b[0] < 0 ? 1 : 0), hy + b[1], "#ffffff");
      line(hx - 8 + w, hy - 10, hx - 7, hy - 4, "#ffffff");
      line(hx - 3, hy - 10, hx - 2, hy - 7, "#e02c34");
    });
    part(() => ell(hx, hy, 7.4, 7, GRN));
    part(() => poly([[hx + 5, hy - 2], [hx + 10, hy - 1], [hx + 13, hy + 2], [hx + 11, hy + 4], [hx + 6, hy + 3]], ["#a3162a", "#e02c34", "#ff8e17", "#ffcb3d"]));
    line(hx + 7, hy + 2, hx + 11, hy + 2, "#7a0a26");
    ell(hx + 1, hy - 1, 3.4, 3, "#e02c34");
    rect(hx, hy - 2, 3, 3, K); px(hx, hy - 2, "#ffffff");
    line(hx - 3, hy - 4, hx + 4, hy - 4, "#ffffff");
    line(hx - 4, hy + 1, hx + 3, hy + 2, K);
    line(hx - 4, hy + 2, hx + 3, hy + 3, "#ffffff");
    if (spread > 0) wing(x - 3, 36 + y, -1, GRN);
    else {
      part(() => {
        ell(x - 4, 40 + y, 11, 6, ["#0e4a3a", "#177048", "#2a9c52", "#56c45a"], -0.5);
        curve([x - 8, 43 + y], [x - 13, 47 + y], [x - 18, 50 + y], 3, 1.4, BLU);
      }, "#0a2a24");
      line(x - 8, 42 + y, x, 38 + y, "#e02c34"); line(x - 7, 43 + y, x, 40 + y, "#a3162a");
    }
    if (q >= 4 && q < 14) spark(x - 22, 17 + y, q % 4 < 2 ? 1 : 2, "#ffffff", "#ff9470");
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
return turaco_16bit;
},
function(){
const alligator_turtle_16bit = (() => {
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

  const SH = ["#1e1410", "#38261a", "#584028", "#7c5e38", "#a68850"];
  const SKIN = ["#2e2a1c", "#4a4228", "#6c6038", "#94864e", "#beb072"];
  const WORM = ["#a3244a", "#e04a6a", "#ff8a9a", "#ffc4c8"];
  function claws(x, y) { for (let i = 0; i < 3; i++) { px(x - 4 + i * 3, y + 2, "#f4e8c0"); px(x - 5 + i * 3, y + 3, "#f4e8c0"); } }
  function scene(f) {
    const ph = f * TAU / N;
    const br = Math.round(Math.sin(ph) * 0.8);
    const gape = 1.5 + Math.sin(ph) * 1.5;
    part(() => { curve([54, 48], [68, 48], [68, 62 + Math.round(Math.sin(ph))], 5, 1.2, SKIN); });
    for (let i = 0; i < 4; i++) part(() => poly([[58 + i * 2.6, 47 + i * 3], [63 + i * 2, 45 + i * 3.4], [62 + i * 2, 50 + i * 3]], SKIN));
    part(() => { seg(34, 50, 30, 59, 4.6, 3.6, ["#1e1a10", "#2e2a1c", "#4a4228", "#6c6038"]); });
    part(() => { seg(52, 50, 58, 60, 5, 3.6, ["#1e1a10", "#2e2a1c", "#4a4228", "#6c6038"]); });
    // 甲羅
    part(() => {
      ell(43, 44 + br, 22, 17, (x, y) => {
        if (y > 49 + br) return null;
        const nx = (x - 43) / 22, ny = (y - 44 - br) / 17;
        return tone(SH, 0.62 - 0.4 * nx - 0.45 * ny);
      });
    });
    for (const [x0, y0, dx, h, n] of [[28, 36, 8.4, 7, 4], [27, 43, 8.8, 6, 5], [34, 30, 7.6, 7, 3]]) {
      for (let i = 0; i < n; i++) {
        const x = x0 + i * dx, y = y0 + br + Math.round(Math.pow((i - (n - 1) / 2), 2) * 1.2);
        part(() => {
          poly([[x - 4, y + 2], [x + 1, y - h + 1], [x + 5, y + 2]], ["#38261a", "#584028", "#7c5e38", "#a68850", "#d0b470"]);
          line(x + 1, y - h + 2, x + 2, y + 1, "#38261a");
        }, "#160e0a");
      }
    }
    part(() => {
      scan(20, 46, 66, 55, (x, y) => {
        const u = (x - 43) / 22.5, top = 49 + br - Math.abs(u) * 2;
        if (Math.abs(u) > 1 || y < top - 1 || y > top + 4 - Math.abs(u) * 2) return null;
        return (x % 7 < 1) ? "#38261a" : y < top + 1 ? "#a68850" : "#7c5e38";
      });
    });
    part(() => { seg(27, 50, 19, 60, 5.4, 4, SKIN); ell(18, 61, 6, 3.2, SKIN); });
    part(() => { seg(47, 51, 47, 61, 5.6, 4.2, SKIN); ell(46, 62, 6.4, 3.2, SKIN); });
    claws(17, 61); claws(45, 62);
    // 口の中
    part(() => poly([[7, 32], [24, 30], [28, 42], [23, 52 + gape], [8, 51 + gape]], ["#5a1a26", "#8a3440", "#b45458"]));
    // 上あご
    part(() => {
      seg(28, 42 + br, 22, 27, 7, 8, SKIN);
      ell(19, 27, 11, 8, SKIN);
      poly([[9, 25], [15, 22], [21, 32], [8, 34], [6, 39], [4, 31]], SKIN);
    });
    // 下あご
    part(() => {
      poly([[8, 51 + gape], [13, 50 + gape], [23, 49 + gape], [28, 40], [32, 48], [24, 56 + gape], [11, 56 + gape], [6, 53 + gape], [5, 46 + gape]], ["#6c6038", "#94864e", "#beb072", "#dccc90"]);
    });
    // 疑似餌
    const w = Math.sin(f * TAU / 8), w2 = Math.cos(f * TAU / 12);
    part(() => {
      curve([19, 49 + gape], [15 + w * 3, 43], [11 + w2 * 2, 41 + w], 1.6, 1.1, WORM);
      curve([15, 45 + gape * 0.5], [18, 40 + w2], [22 + w * 2, 42 - w2], 1.3, 0.9, WORM);
    }, "#4a0a20");
    if (f % 12 < 6) spark(11 + Math.round(w2 * 2), 37, f % 12 < 3 ? 1 : 0, "#ffe0e8");
    for (const x of [11, 15]) { px(x, 33, "#f4e8c0"); px(x, 34, "#f4e8c0"); px(x + 1, 50 + gape, "#f4e8c0"); px(x + 1, 49 + gape, "#f4e8c0"); }
    // 目と鼻
    ell(20, 25, 3.6, 3.4, "#beb072"); ell(20, 25, 2.4, 2.4, "#ffcb3d");
    if (f > 36 && f < 40) line(18, 25, 22, 25, K);
    else { rect(19, 24, 2, 3, K); px(19, 24, "#ffffff"); }
    line(16, 20, 24, 21, "#2e2a1c");
    px(7, 28, K); px(10, 26, K);
    for (const [x, y] of [[25, 27], [27, 32], [23, 21], [15, 28], [28, 38]]) { px(x, y, "#beb072"); px(x + 1, y + 1, "#4a4228"); }
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N;
      const x = 7 + i * 2 + Math.sin(q * TAU * 2) * 1.5, y = 20 - q * 13;
      glint(x, y - 1, "#5a9ae0"); glint(x - 1, y, "#5a9ae0"); glint(x + 1, y, "#8fc4ee"); glint(x, y + 1, "#8fc4ee");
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
return alligator_turtle_16bit;
},
function(){
const koshari_16bit = (() => {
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

  const BOWL = ["#14406e", "#1c6098", "#2c8cc0", "#58bce0", "#b0ecf8"];
  const RICE = ["#c9a86c", "#ead49c", "#fff0c8", "#fffaf0"];
  const RED = ["#7a0a0e", "#b01c14", "#e03a1c", "#ff6a30", "#ffa060"];
  const ON = ["#6a2a08", "#9a4a0c", "#cc7414", "#f4a428"];
  const CUP = ["#8893b6", "#c4d4ea", "#eef6ff", "#ffffff"];
  function scene(f) {
    const ph = f * TAU / N;
    const amt = Math.min(1, (f + 24) % 48 / 30);
    part(() => ell(36, 44, 28, 8, ["#2c8cc0", "#58bce0", "#b0ecf8"]));
    part(() => {
      ell(36, 39, 24, 14, (x, y) => y < 44 ? tone(RICE, 0.9 - (x - 12) / 70) : null);
      ell(36, 43, 25, 5, RICE);
      for (let i = 0; i < 110; i++) {
        const a = i * 2.399, r = Math.sqrt((i + 0.5) / 110);
        const x = Math.round(36 + Math.cos(a) * 22 * r), y = Math.round(40 + Math.sin(a) * 9 * r - (1 - r) * 5);
        if (i % 5 === 0) { rect(x - 1, y, 3, 2, "#7a4a24"); px(x - 1, y, "#b07a40"); }
        else if (i % 7 === 3) { line(x - 1, y + 1, x + 1, y - 1, "#f4c04c"); px(x + 1, y, "#c48420"); line(x, y - 1, x + 1, y - 1, "#ffe08a"); }
        else if (i % 9 === 4) { px(x, y, "#e8c070"); px(x + 1, y, "#fff0c8"); px(x, y + 1, "#c9a86c"); }
        else px(x, y, i % 2 ? "#ffffff" : "#c9a86c");
      }
    }, "#6a4a24");
    // ソース
    const spread = 7 + amt * 12;
    part(() => {
      ell(36, 33, spread, 3.6 + amt * 3, RED);
      for (const [dx, l] of [[-0.85, 10], [-0.35, 7], [0.4, 11], [0.85, 8]]) {
        const x = 36 + dx * spread;
        seg(x, 35, x + dx * 2, 35 + l * amt, 1.7, 1.4, RED);
      }
    }, "#5a080a");
    px(36 - spread * 0.5, 33, "#ffa060"); px(37 - spread * 0.5, 32, "#ffd0a0");
    // 揚げ玉葱
    for (let i = 0; i < 6; i++) {
      const x = 27 + (i * 11) % 19, y = 28 + (i * 5) % 7, a = i * 1.9;
      part(() => curve([x - Math.cos(a) * 3, y - Math.sin(a) * 1.6], [x, y - 3], [x + Math.cos(a) * 3, y + Math.sin(a) * 1.6], 1, 0.7, ON), "#4a1c04");
    }
    // 器
    part(() => {
      scan(7, 42, 65, 66, (x, y) => {
        const u = (x - 36) / 27, e = Math.sqrt(Math.max(0, 1 - u * u));
        const top = 43 + 6.4 * e, bot = 43 + 22 * Math.pow(e, 0.7);
        if (Math.abs(u) > 1 || y < top || y > bot) return null;
        const v = 0.9 - Math.abs(u + 0.4) * 0.62 - (y - top) / 90;
        if (y < top + 2) return tone(["#c4d4ea", "#eef6ff", "#ffffff"], v);
        const zig = Math.abs((x % 8) - 4);
        if (Math.abs(y - top - 8 + zig * 0.8) < 1.4) return tone(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], v);
        return tone(BOWL, v);
      });
    });
    part(() => rect(26, 64, 21, 4, BOWL));
    // 片口とソースの糸
    if (amt < 1) {
      part(() => curve([43, 17], [37, 18], [36 + Math.sin(f * TAU / 12) * 0.6, 33], 1.8, 2.4, (x, y) => (y * 2 - f * 3 + 960) % 9 < 2 ? "#ff6a30" : x < 37 ? "#e03a1c" : "#b01c14"), "#5a080a");
    } else {
      const d = (f + 24) % 48 - 30;
      if (d < 9) part(() => ell(42 - d * 0.5, 19 + d * d * 0.2, 1.6, 2.4, RED), "#5a080a");
    }
    const tilt = amt < 1 ? 0 : Math.min(3, ((f + 24) % 48 - 30) / 3);
    part(() => {
      curve([58, 8 - tilt], [68, 6], [62, 19 - tilt], 1.8, 1.8, CUP);
      poly([[40, 15 + tilt], [46, 9], [60, 5 - tilt], [64, 18 - tilt], [50, 23 - tilt * 0.6], [46, 18]], CUP);
      ell(53, 9 - tilt * 0.5, 8, 2.8, RED, -0.28);
      line(49, 19, 61, 15 - tilt, "#2c8cc0"); line(49, 20, 61, 16 - tilt, "#2c8cc0");
    }, "#353a58");
    for (let i = 0; i < 2; i++) {
      const q = ((f + i * 24) % N) / N;
      const x = 14 + i * 7, y = 34 - q * 18;
      for (let k = 0; k < 6; k++) glint(x + Math.sin(k * 0.9 + ph * 2 + i) * 1.6, y - k, k % 2 ? "#ffffff" : "#b8c4e0");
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
return koshari_16bit;
},
function(){
const pani_puri_16bit = (() => {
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

  const CR = ["#8a4a0c", "#bc7414", "#e2a028", "#fac84a", "#ffe894"];
  const POT = ["#c48420", "#e8b440", "#ffd86a", "#fff0a8"];
  const PEA = ["#8a5a24", "#b88440", "#dcae68", "#f8d89a"];
  const WAT = ["#1e6a24", "#3a9a30", "#66c43c", "#a8e450", "#e4fc96"];
  const CUP = ["#8893b6", "#c4d4ea", "#eef6ff"];
  const PLATE = ["#8893b6", "#c4d4ea", "#eef6ff", "#ffffff"];
  function scene(f) {
    const q = (f + 24) % N;
    const lv = q < 34 ? q / 34 : 1;
    const pour = q < 34;
    const puff = q >= 34 && q < 40 ? 1 : 0;
    const cx = 32, cy = 43;
    part(() => ell(34, 61, 27, 6, PLATE), "#353a58");
    ell(34, 61, 20, 3.6, "#c4d4ea");
    part(() => ell(cx, cy, 22 + puff * 0.6, 19 + puff * 0.6, CR));
    for (let i = 0; i < 46; i++) {
      const a = i * 2.399, r = 0.45 + 0.5 * Math.sqrt((i + 0.5) / 46);
      const x = cx + Math.cos(a) * 20 * r, y = cy + Math.sin(a) * 17 * r;
      if (y < cy - 6 && Math.abs(x - cx) < 16) continue;
      px(x, y, i % 3 ? "#bc7414" : "#fff4b8"); if (i % 4 === 0) px(x + 1, y, "#8a4a0c");
    }
    // 穴の縁と中身
    const oy = 32;
    part(() => {
      ell(cx, oy, 15, 8.4, (x, y) => tone(CR, 0.85 - (x - cx + 15) / 50 + (y > oy + 4 ? 0.15 : 0)));
    });
    part(() => ell(cx, oy, 12.4, 6.4, "#5a2c08"), "#8a4a0c");
    const inHole = (x, y) => (x - cx) * (x - cx) / 154 + (y - oy) * (y - oy) / 41 < 1;
    for (const [x, y, r] of [[25, 33, 4], [33, 30, 4.4], [39, 34, 3.6], [31, 35, 3.4]]) part(() => ell(x, y, r, r * 0.75, POT), "#8a4a0c");
    for (const [x, y] of [[29, 30], [38, 30], [24, 30], [36, 34]]) part(() => { ell(x, y, 2.2, 2, PEA); px(x, y - 2, "#fff0d0"); }, "#5a3410");
    px(27, 33, "#d02432"); px(34, 33, "#3a9a30"); px(33, 28, "#d02432"); px(40, 33, "#3a9a30");
    if (lv > 0.05) {
      const wy = oy + 7 - lv * 8;
      scan(cx - 13, oy - 8, cx + 13, oy + 8, (x, y) => {
        if (!inHole(x, y) || y < wy) return null;
        if (y < wy + 1) return WAT[4];
        const float = (x * 7 + y * 11) % 29 === 0;
        if (float) return "#1e6a24";
        return (x + y) % 2 === 0 && y < wy + 5 ? null : y < wy + 4 ? WAT[2] : WAT[1];
      });
      if (lv > 0.7) { const r = 3 + Math.sin(f * TAU / 12) * 1.5; for (let a = 0; a < TAU; a += 0.3) if (Math.sin(a * 3) > 0) px(cx - 4 + Math.cos(a) * r * 1.6, wy + 3 + Math.sin(a) * r * 0.6, WAT[4]); }
    }
    part(() => {
      scan(cx - 16, oy, cx + 16, oy + 10, (x, y) => {
        const u = (x - cx) / 15, v = (y - oy) / 8.4;
        const d = u * u + v * v, di = (x - cx) * (x - cx) / 154 + (y - oy) * (y - oy) / 41;
        return d <= 1 && di >= 1 ? (y > oy + 6 ? "#ffe894" : "#fac84a") : null;
      });
    }, "#8a4a0c");
    ell(18, 40, 2.4, 4.6, "#ffe894", 0.6); px(17, 37, "#ffffff"); px(18, 36, "#ffffff"); px(17, 38, "#ffffff");
    // ソースの器と流れ
    const t = pour ? 0 : Math.min(4, (q - 34) * 1.5) - Math.max(0, q - 44) * 1.5;
    if (pour) part(() => curve([43, 16], [35, 17], [33 + Math.sin(f * TAU / 12) * 0.7, 31], 1.5, 2.2, (x, y) => (y * 2 - f * 3 + 960) % 9 < 3 ? WAT[4] : WAT[2]), "#1e5a20");
    else if (q < 39) part(() => ell(40 - (q - 34), 18 + (q - 34) * (q - 34) * 0.6, 1.5, 2.2, WAT), "#1e5a20");
    part(() => {
      curve([55, 10 - t], [66, 6 - t], [60, 19 - t], 1.6, 1.6, CUP);
      poly([[41, 14], [47, 8 - t * 0.5], [58, 6 - t], [61, 19 - t], [51, 22 - t * 0.5], [46, 18]], CUP);
      ell(52, 8 - t * 0.7, 7, 2.6, WAT, -0.2 - t * 0.04);
    }, "#353a58");
    if (pour && lv > 0.1) for (let i = 0; i < 3; i++) {
      const a = (f * 2 + i * 7) % 12;
      if (a < 6) glint(33 + (i - 1) * (3 + a * 0.6), 27 - a * 0.7, WAT[3]);
    }
    if (q >= 33 && q < 45) spark(21, 27, [1, 2, 3, 3, 4, 3, 3, 2, 2, 1, 1, 0][q - 33], "#ffffff", "#ffe894");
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
return pani_puri_16bit;
},
function(){
const chitose_ame_16bit = (() => {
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

  const BAG = ["#8e0c24", "#bc1830", "#e42c3c", "#ff5a52", "#ff9078"];
  const PAPER = ["#d8c8d0", "#f4eae4", "#fffdf6"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const PINK = ["#a3162a", "#e0304a", "#ff6a78", "#ffa8ac", "#ffd8d8"];
  const WHITE = ["#b0b4d0", "#dcdeee", "#f8f6fa", "#ffffff"];
  function scene(f) {
    const ph = f * TAU / N;
    const sw = Math.sin(ph) * 0.11;
    const R = (x, y) => [37 + x * Math.cos(sw) - y * Math.sin(sw), 70 + x * Math.sin(sw) + y * Math.cos(sw)];
    const L = (x, y) => { const dx = x - 37, dy = y - 70; return [dx * Math.cos(sw) + dy * Math.sin(sw), dy * Math.cos(sw) - dx * Math.sin(sw)]; };
    // 飴
    [[-9, -0.2, PINK, 0], [2, 0.02, WHITE, 8], [10, 0.2, PINK, 16], [-3, -0.07, WHITE, 24], [6, 0.11, PINK, 32]].forEach(c => {
      const t = (f + 48 - c[3]) % 48;
      const pop = t < 14 ? Math.sin(t / 14 * Math.PI) * 6 : 0;
      const h = 56 + pop;
      const a = R(c[0], -28), b = R(c[0] + c[1] * (h - 28), -h);
      part(() => {
        seg(a[0], a[1], b[0], b[1], 3.1, 3.1, c[2]);
        for (let k = 0.62; k < 0.95; k += 0.14) {
          const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
          line(x - 2, y + 1, x + 2, y - 1, c[2] === PINK ? "#ffd8d8" : "#ff8a94");
        }
      }, "#4a1430");
      if (pop > 5) spark(Math.round(b[0]) + 5, Math.round(b[1]) + 1, 1, "#ffcb3d");
    });
    // 袋
    part(() => {
      poly([R(-15, -43), R(15, -43), R(14, -2), R(-14, -2)], (x, y) => {
        const [u, v] = L(x, y);
        if (v < -39) return v < -41 ? GOLD[3] : GOLD[2];
        if (v > -5) return GOLD[1];
        if (Math.abs(u) > 13) return u < 0 ? BAG[3] : BAG[0];
        if (((Math.floor(u + 40) % 8) === 0 && (Math.floor(v + 60) % 8) < 2)) return "#ffcb3d";
        return tone(BAG, 0.62 - u / 40);
      });
    });
    // 鶴
    const P = (x, y) => R(x, y);
    part(() => {
      poly([P(-3, -31), P(-12, -37), P(-9, -30), P(-12, -29), P(-6, -25), P(0, -25)], PAPER);
      poly([P(0, -28), P(4, -37), P(11, -39), P(8, -34), P(9, -31), P(4, -26)], PAPER);
      const c = P(0, -26); ell(c[0], c[1], 5.6, 3.6, PAPER, sw - 0.2);
      const a = P(-3, -26), b = P(-7, -33), h = P(-4, -35);
      curve(a, b, h, 1.6, 1.3, PAPER);
      const h2 = P(-4, -35); ell(h2[0], h2[1], 2, 1.8, PAPER);
      const t = P(4, -24), t2 = P(11, -22);
      seg(t[0], t[1], t2[0], t2[1], 2, 0.6, "#353050");
    }, "#6a0a1c");
    const cr = P(-4, -37); px(cr[0], cr[1], "#e42c3c"); px(cr[0] + 1, cr[1], "#e42c3c");
    const ey = P(-4, -35); px(ey[0], ey[1], K);
    const bk = P(-7, -34), bk2 = P(-10, -33); line(bk[0], bk[1], bk2[0], bk2[1], "#ffcb3d");
    // 亀
    part(() => {
      for (const [x, y] of [[-6, -14], [5, -14], [-6, -8], [5, -8]]) { const p = P(x, y); ell(p[0], p[1], 2.4, 1.8, ["#3a8a48", "#6ac060", "#a4e080"]); }
      const hd = P(-9, -13); ell(hd[0], hd[1], 3, 2.6, ["#3a8a48", "#6ac060", "#a4e080"]);
      const c = P(0, -11); ell(c[0], c[1], 7.6, 6, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], sw);
    }, "#3f1c10");
    part(() => { const c = P(0, -11); ell(c[0], c[1], 5.6, 4.4, ["#1e5e40", "#2f8c50", "#56b85a"], sw); }, "#1c4a2a");
    for (const [a, b] of [[[-2, -13], [2, -13]], [[2, -13], [3, -11]], [[3, -11], [2, -9]], [[2, -9], [-2, -9]], [[-2, -9], [-3, -11]], [[-3, -11], [-2, -13]], [[3, -11], [5, -11]], [[-3, -11], [-5, -11]]]) {
      const p = P(a[0], a[1]), r = P(b[0], b[1]);
      line(p[0], p[1], r[0], r[1], "#cdf080");
    }
    const te = P(-10, -14); px(te[0], te[1], K);
    // 手提げ紐
    part(() => { curve(P(-11, -42), P(-20, -36), P(-19, -26), 1, 1, GOLD); const p = P(-19, -23); ell(p[0], p[1], 2.4, 3.2, BAG); }, "#4a1a10");
    const s = (f % 24);
    if (s < 6) { const p = P(9, -20); spark(Math.round(p[0]), Math.round(p[1]), [0, 1, 2, 2, 1, 0][s], "#fff09a", "#ffcb3d"); }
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
return chitose_ame_16bit;
},
function(){
const trdelnik_16bit = (() => {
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
  const PALE = ["#b87424", "#dc9c38", "#f4c254", "#ffdf80", "#fff4b8"];
  const DARK = ["#5a2408", "#8a3c0c", "#b85a14", "#de8424", "#f8b04a"];
  const COAL = ["#1e141c", "#38262c", "#54383a"];
  const mix = (a, b, t) => {
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    let r = 0;
    for (const s of [16, 8, 0]) r |= Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t) << s;
    return "#" + (r | 0x1000000).toString(16).slice(1);
  };
  function scene(f) {
    const ph = f * TAU / N;
    const bake = 0.5 - 0.5 * Math.cos(ph + 2);
    const C = PALE.map((c, i) => mix(c, DARK[i], bake));
    // 炭火台
    part(() => {
      poly([[9, 55], [63, 55], [59, 67], [13, 67]], ["#333a54", "#545f80", "#7f8cac"]);
      rect(8, 53, 57, 4, ["#545f80", "#8893b6", "#c4d4ea"]);
      for (let x = 19; x < 55; x += 8) rect(x, 60, 4, 3, "#1e141c");
    });
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 5.6, y = 51 - (i % 3);
      part(() => {
        ell(x, y, 4, 3, COAL);
        const hot = Math.sin(f * TAU / 16 + i * 2.1);
        px(x, y, hot > 0 ? "#ffb030" : "#e0481c"); px(x - 1, y, "#e0481c"); px(x + 1, y + 1, hot > 0.5 ? "#fff09a" : "#c12d18");
        if (hot > 0) px(x, y - 1, "#ff8e17");
      }, "#140a10");
    }
    for (let i = 0; i < 6; i++) {
      const x = 17 + i * 8, h = 4 + Math.sin(f * TAU / 8 + i * 1.7) * 2.4;
      part(() => {
        poly([[x - 2.6, 49], [x + Math.sin(ph * 4 + i), 49 - h - 2], [x + 2.6, 49]], "#ff7a1c");
        poly([[x - 1.2, 49], [x, 49 - h * 0.6], [x + 1.4, 49]], "#ffd84a");
      }, "#b01c14");
    }
    // 軸と支え
    for (const x of [11, 61]) part(() => { rect(x - 2, 28, 4, 26, ["#333a54", "#545f80", "#8893b6", "#daeaff"]); });
    part(() => { seg(9, 28, 63, 28, 2.6, 2.6, WD); });
    part(() => {
      seg(9, 28, 7, 28, 3.4, 3.4, WD);
      seg(63, 28, 65, 28, 3.4, 3.4, WD);
    });
    const hx = 66, a = f * TAU / 24;
    part(() => { seg(hx, 28, hx - 1, 28 + Math.sin(a) * 7, 1.2, 1.2, ["#545f80", "#8893b6", "#c4d4ea"]); ell(hx - 1, 28 + Math.sin(a) * 8, 2, 2.4, WD); });
    // 生地の筒
    const phase = f * 12 / 24;
    part(() => {
      scan(14, 13, 58, 43, (x, y) => {
        const s = (x + (y - 28) * 0.5 - phase + 480) % 12;
        const bulge = s < 6 ? Math.sin(s / 6 * Math.PI) : Math.sin((s - 6) / 6 * Math.PI);
        const h = 11.5 + bulge * 1.6;
        const dy = (y - 28) / h;
        if (Math.abs(dy) > 1 || x < 15 || x > 57) return null;
        if ((x === 15 || x === 57) && Math.abs(dy) > 0.8) return null;
        const m = (x - (y - 28) * 0.55 - phase + 480) % 12;
        if (m < 1.3) return C[0];
        const v = 0.78 - dy * 0.42 - Math.abs(dy) * 0.18 + (m < 3.5 ? 0.16 : m > 9.5 ? -0.16 : 0);
        return tone(C, v);
      });
    }, "#4a1c06");
    // シナモン砂糖
    for (let i = 0; i < 64; i++) {
      const x = 17 + ((i * 17 + phase) % 40), y = 18 + (i * 11) % 21;
      px(x, y, i % 4 === 0 ? "#8a3c0c" : i % 4 === 1 ? "#ffffff" : i % 4 === 2 ? "#fff4b8" : "#7a2c08");
    }
    part(() => { ell(57, 28, 3.4, 11.6, C); ell(57, 28, 1.8, 5, WD); });
    for (let i = 0; i < 5; i++) {
      const q = ((f + i * 10) % 24) / 24;
      glint(16 + i * 10 + Math.sin(q * TAU) * 2, 42 - q * 3, "#ffffff");
      glint(18 + i * 9, 40 + q * 8, "#fff4b8");
    }
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N, x = 22 + i * 13, y = 13 - q * 6;
      for (let k = 0; k < 6; k++) glint(x + Math.sin(k * 0.9 + ph * 3 + i) * 1.7, y - k + 1, k % 2 ? "#ffffff" : "#b8c4e0");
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
return trdelnik_16bit;
}
]);
