window.pixelBatch("4431-mono",[
function(){
const cave_temple_mono = (() => {
  // 石窟寺院　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const fl = [0, 1, 2, 1, 0, 2, 1, 2][Math.floor(f / 2) % 8];
    // 岩壁
    part(() => {
      P([[5, 65], [6, 44], [10, 30], [8, 24], [17, 15], [23, 8], [34, 9], [42, 5], [52, 11], [57, 10], [65, 24], [62, 31], [67, 46], [66, 65]], (x, y) => {
        const n = Math.sin(x * 0.31 + y * 0.13) + Math.sin(y * 0.55 - x * 0.09);
        if (Math.abs(((y + Math.sin(x * 0.2) * 2) % 11) - 0.5) < 0.5) return 0.08;
        return 0.42 + (x < 24 ? 0.2 : x > 54 ? -0.18 : 0) + (n > 1.1 ? 0.22 : n < -1.1 ? -0.2 : 0);
      });
      line([[13, 22], [18, 28], [15, 34]], 0.5, 0);
      line([[57, 17], [54, 23], [60, 29]], 0.5, 0);
      line([[17, 15], [23, 9], [34, 10]], 0.6, 1);
    });
    // 彫り込まれた正面
    part(() => {
      R(15, 28, 43, 36, 0.3);
      P([[13, 31], [36, 17], [60, 31]], 0.85);
    });
    part(() => { P([[20, 30], [36, 20], [53, 30]], 0.55); });
    part(() => {
      R(13, 30, 47, 4, 0.95);
      for (let x = 16; x < 58; x += 5) R(x, 31.5, 2, 2, 0.1);
    });
    // 丸窓
    part(() => { E(36.5, 25.5, 4.6, 4.6, 0.95); });
    E(36.5, 25.5, 3.4, 3.4, 0);
    E(36.5, 25.5, 2.6, 2.6, fl === 2 ? 1 : 0.72);
    R(36, 23, 1, 6, 0); R(34, 25, 6, 1, 0);
    // 入口と灯
    part(() => {
      E(36, 46, 9, 9, 0);
      R(27, 46, 19, 18, 0);
    });
    clip(() => {
      E(36, 58, 8 + fl * 0.5, 12 + fl, (x, y) => {
        const q = Math.hypot((x - 36) / (8 + fl * 0.5), (y - 58) / (12 + fl));
        return q > 1 || y < 37 ? null : clamp(0.95 - q * 0.9);
      });
    });
    part(() => {
      P([[33, 63], [36, 52 - fl], [39, 58], [40, 63]], 1);
      P([[35, 63], [36, 58 - fl], [38, 63]], 0.5);
      R(32, 63, 9, 2, 0.2);
    });
    // 柱（縦溝つき）
    for (const x of [17, 23, 46, 52]) {
      part(() => { R(x, 36, 4, 26, cyl(0.3, 1.1, x - 0.5, x + 3.5)); });
      line([[x + 1.7, 38], [x + 1.7, 60]], 0.3, 0);
      part(() => {
        R(x - 1, 34, 6, 3, cyl(0.55, 1.1, x - 1, x + 5));
        R(x - 1, 61, 6, 3, cyl(0.45, 1, x - 1, x + 5));
      });
    }
    // 階段
    part(() => {
      R(12, 64, 49, 2.5, 0.8);
      R(12, 64, 49, 1, 1);
    });
    // こぼれる砂
    for (const [sx, sy, len, off] of [[10, 34, 28, 0], [63, 40, 22, 20]]) {
      line([[sx - 2, sy], [sx + 2, sy]], 0.6, 0);
      for (let k = 0; k < 9; k++) {
        const s = (f + off + k * 2) % 48;
        if (s < 24) grain(sx + ((k * 3) % 3) - 1, sy + 1 + s * len / 24, k % 2 ? 2 : 1);
      }
      part(() => { E(sx, sy + len + 2, 3.2, 1.8, [0.6, 1.1]); });
    }
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cave_temple_mono;
},
function(){
const rear_cart_rickshaw_mono = (() => {
  // リヤカー　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const hop = k => -Math.round(Math.abs(Math.sin(ph * 4 + k * 1.3)) * 2.2);
    const spin = ph / 4 * 3;
    const wheel = (x, y, r, near) => {
      part(() => {
        each(x - r, y - r, x + r, y + r, (px, py) => {
          const d = Math.hypot(px - x, py - y);
          if (d > r) return null;
          if (d > r - 3.2) return d > r - 1.6 ? 0.04 : (px + py < x + y ? 0.45 : 0.18);
          if (d > r - 4.6) return near ? 0.95 : 0.6;
          return null;
        });
        for (let k = 0; k < 8; k++) {
          const a = spin + k * TAU / 8;
          L(x, y, x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4), 0.6, 0.6, near ? 0.9 : 0.55);
        }
        E(x, y, 3, 3, [0.35, 1.15]);
        E(x, y, 0.8, 0.8, 0);
        E(x + Math.cos(spin) * (r - 2.2), y + Math.sin(spin) * (r - 2.2), 0.8, 0.8, 1);
      });
    };
    wheel(34, 49, 11.5, false);
    // 野菜
    const daikon = (x, y, a, k) => {
      const dy = hop(k);
      for (const [ox, oy, t] of [[-7, -5, 0.45], [-8, 0, 0.25], [-4, -8, 0.6]]) {
        part(() => { L(x, y + dy, x + ox, y + oy + dy, 1.2, 2.8, t); });
        line([[x, y + dy], [x + ox, y + oy + dy]], 0.3, 1);
      }
      part(() => {
        const ex = x + Math.cos(a) * 17, ey = y + Math.sin(a) * 17;
        L(x, y + dy, ex, ey + dy, 4.2, 1.8, vg(1.15, 0.6, y - 3 + dy, y + 5 + dy));
        for (const u of [6, 10, 13]) line([[x + u, y + dy - 1], [x + u + 0.5, y + dy + 1]], 0.3, 0.2);
        E(x, y + dy, 3, 3, 0.75);
      });
    };
    daikon(17, 23, 0.12, 0);
    part(() => {
      const d = hop(2);
      E(42, 27 + d, 9, 8, [0.35, 1.05]);
      line([[36, 25 + d], [42, 30 + d], [47, 23 + d]], 0.4, 0);
      line([[42, 30 + d], [42, 35 + d]], 0.4, 0);
      line([[37, 22 + d], [41, 21 + d]], 0.4, 0);
      line([[46, 31 + d], [49, 28 + d]], 0.4, 0);
    });
    daikon(22, 31, 0.02, 1);
    const d3 = hop(3);
    part(() => { E(33, 34 + d3, 4, 3.5, [0.05, 0.8]); });
    part(() => { E(28.5, 36 + d3, 3.5, 3, [0.05, 0.7]); });
    line([[33, 31 + d3], [34, 29 + d3]], 0.7, 0);
    R(32, 32 + d3, 1.5, 1.5, 1);
    // 緑の荷台
    part(() => {
      P([[8, 36], [51, 36], [49, 49], [10, 49]], vg(0.6, 0.2, 36, 49));
      R(7, 36, 46, 3, 0.85);
      R(7, 36, 46, 1, 1);
      R(7, 39, 46, 0.8, 0);
      for (const x of [17, 27, 37]) { R(x, 40, 1, 9, 0); R(x + 1, 40, 1, 9, 0.9); }
      for (const x of [11.5, 46.5]) for (const y of [42, 46]) { E(x, y, 1.2, 1.2, 0); E(x, y, 0.5, 0.5, 1); }
    });
    // 引き手の枠
    part(() => {
      line([[48, 46], [55, 45], [65, 40]], 1.7, 0.85);
      line([[48, 45.3], [55, 44.3], [65, 39.3]], 0.4, 1);
      line([[49, 39], [58, 40], [63, 40]], 1.4, 0.55);
    });
    part(() => { E(65, 40, 3, 3, [0.15, 0.8]); });
    part(() => { L(50, 48, 52, 63, 1.3, 1.3, 0.5); R(49, 63, 7, 2.5, 0.25); });
    wheel(24, 51, 14, true);
    // 路面の揺れ
    for (let k = 0; k < 3; k++) {
      const s = (f * 2 + k * 8) % 24;
      if (s < 12) grain(10 - s * 0.5, 63.5 - k, 2);
    }
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rear_cart_rickshaw_mono;
},
function(){
const ice_cream_van_mono = (() => {
  // アイス移動販売車　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const b = Math.round(Math.abs(Math.sin(ph * 3)) * 1.5);
    const sw = Math.sin(ph * 2) * 2.4;
    // 屋根のソフトクリーム
    part(() => {
      P([[24, 24 - b], [38, 24 - b], [33, 36 - b], [29, 36 - b]], (x, y) => (((x + y) % 3.5) < 0.6 || ((x - y + 72) % 3.5) < 0.6 ? 0.1 : x < 30 ? 0.8 : 0.55));
    });
    part(() => { E(31 + sw * 0.25, 22 - b, 10, 4.5, [0.65, 1.15]); });
    part(() => { E(31 + sw * 0.55, 17 - b, 8, 4, [0.65, 1.15]); });
    part(() => { E(31 + sw * 0.8, 12.5 - b, 6, 3.5, [0.65, 1.15]); });
    part(() => {
      P([[28 + sw * 0.8, 10 - b], [31 + sw * 0.9, 7 - b], [34 + sw * 1.4, 4 - b], [34 + sw, 8 - b], [35 + sw * 0.8, 10 - b]], 1);
    });
    [[25, 21], [34, 23], [28, 17], [36, 17], [31, 12]].forEach(([x, y], i) => {
      line([[x + sw * 0.5, y - b], [x + sw * 0.5 + 1.5, y - b + (i % 2 ? 0.8 : -0.8)]], 0.5, 0);
    });
    // 車体
    part(() => {
      P([[7, 37], [10, 32], [16, 30], [48, 30], [55, 33], [59, 41], [65, 45], [66, 58], [6, 58]].map(q => [q[0], q[1] - b]), (x, y) => {
        const yy = y + b;
        if (yy < 33) return 1;
        if (yy < 47) return x < 40 ? 0.95 : 0.85;
        return yy < 48.5 ? 0.9 : yy < 54 ? 0.45 : 0.25;
      });
      for (let x = 8; x < 66; x += 6) E(x, 46.5 - b, 3, 2.5, 0.95);
    });
    // 運転席の窓
    part(() => {
      P([[47, 34 - b], [52, 34 - b], [57, 43 - b], [47, 43 - b]], vg(0.75, 0.25, 34 - b, 43 - b));
    });
    line([[49, 41 - b], [53, 36 - b]], 0.6, 1);
    // 販売窓と日よけ
    part(() => {
      R(15, 36 - b, 25, 10, 0.9);
      R(16, 37 - b, 23, 8, 0.08);
    });
    [[21, 1], [29, 0.7], [36, 0.45]].forEach(([x, t]) => {
      part(() => { E(x, 43 - b, 2.8, 2.5, t); });
      R(x - 1.5, 45 - b, 3, 1, 0.8);
    });
    part(() => {
      for (let k = 0; k < 7; k++) {
        const x = 13 + k * 4, t = k % 2 ? 1 : 0.2;
        R(x, 33 - b, 4, 4, t);
        E(x + 1.5, 37 - b, 2, 2, t);
      }
    });
    part(() => { R(14, 46.5 - b, 27, 2, 0.6); });
    // ライトとバンパー
    part(() => { E(62, 49 - b, 2.7, 2.7, [0.6, 1.2]); });
    part(() => { R(7, 49 - b, 3, 4, 0.15); });
    part(() => { R(5, 56 - b, 5, 3, 0.75); R(61, 56 - b, 6, 3, 0.75); });
    // 車輪
    for (const x of [18, 52]) {
      part(() => {
        E(x, 58, 7.5, 7.5, [0, 0.4]);
        E(x, 58, 3.8, 3.8, [0.45, 1.15]);
      });
      const a = ph * 3;
      E(x + Math.cos(a) * 2, 58 + Math.sin(a) * 2, 0.8, 0.8, 0);
      E(x - Math.cos(a) * 2, 58 - Math.sin(a) * 2, 0.8, 0.8, 0);
      E(x + Math.cos(a) * 5.7, 58 + Math.sin(a) * 5.7, 0.8, 0.8, 1);
    }
    if (f % 24 < 8) spark(58, 17, f % 24 < 4 ? 2 : 3);
    if ((f + 12) % 24 < 8) spark(11, 20, 2);
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ice_cream_van_mono;
},
function(){
const threshing_comb_mono = (() => {
  // 千歯こき　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const dx = Math.round(pull * 9) - 3, dy = Math.round(pull * 5) - 2;
    // 奥の脚
    part(() => {
      L(22, 46, 17, 63, 2.5, 2.5, 0.2);
      L(52, 46, 58, 63, 2.5, 2.5, 0.2);
    });
    // 稲束
    const bx = 38 + dx, by = 24 + dy;
    for (const [ox, oy] of [[-25, 0], [-24, 6], [-23, 12], [-19, 17], [-13, 20], [-25, 0]]) {
      line([[bx, by], [bx + ox * 0.5, by + oy * 0.3 - 1], [bx + ox, by + oy]], 1.1, 0);
      line([[bx, by], [bx + ox * 0.5, by + oy * 0.3 - 1], [bx + ox, by + oy]], 0.4, 0.9);
    }
    for (const [ox, oy] of [[-25, 0], [-24, 6], [-23, 12], [-19, 17], [-13, 20]]) {
      for (let j = 0; j < 4; j++) {
        part(() => { E(bx + ox * (1 - j * 0.11) + (j % 2), by + oy * (1 - j * 0.14) - (j % 2), 2.2, 1.7, [0.6, 1.15]); });
      }
    }
    part(() => {
      for (let k = -2; k <= 2; k++) L(bx - 2, by + k * 1.2, bx + 22 - dx, by - 15 + k * 2.4 - dy, 1.3, 1.3, k % 2 ? 0.6 : 0.95);
      for (let k = -2; k < 2; k++) line([[bx - 2, by + k * 1.2 + 0.6], [bx + 22 - dx, by - 15 + k * 2.4 - dy + 1.2]], 0.3, 0.1);
    });
    part(() => { L(bx + 4, by - 7, bx + 9, by + 1, 1.8, 1.8, 0.3); });
    // 鉄の歯
    for (let k = 0; k < 9; k++) {
      const x = 19 + k * 4;
      part(() => { P([[x - 1, 45], [x - 1, 30], [x + 0.5, 25], [x + 2, 30], [x + 2, 45]], px => (px <= x ? 1 : px <= x + 1 ? 0.65 : 0.25)); });
    }
    // 木の台
    part(() => {
      R(14, 42, 45, 7, vg(0.75, 0.3, 42, 49));
      R(14, 42, 45, 1.2, 1);
      line([[18, 46], [30, 46]], 0.35, 0);
      line([[38, 44.5], [52, 44.5]], 0.35, 0);
      for (const x of [17.5, 55.5]) { E(x, 45.5, 1.3, 1.3, 0); E(x, 45.5, 0.6, 0.6, 1); }
    });
    part(() => {
      L(24, 49, 15, 65, 2.6, 2.6, 0.45);
      L(49, 49, 59, 65, 2.6, 2.6, 0.45);
      R(18, 56, 37, 3, 0.65);
    });
    // 落ちた籾の山
    part(() => {
      P([[24, 66], [30, 62], [36, 60], [42, 63], [49, 66]], vg(1, 0.6, 60, 66));
      for (const [x, y] of [[33, 63], [39, 64], [36, 62], [29, 65], [44, 65], [36, 65]]) line([[x, y], [x + 1, y - 0.6]], 0.35, 0);
    });
    // 落ちる粒
    for (let k = 0; k < 8; k++) {
      const s = (f + k * 3) % 24;
      if (s < 18) grain(20 + (k * 11) % 23 - s * 0.2, 49 + s * 0.8 + s * s * 0.012, 2);
    }
    if (pull > 0.85) spark(27, 26, 2);
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return threshing_comb_mono;
},
function(){
const egg_slicer_mono = (() => {
  // ゆで卵スライサー　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    let lift, open;
    const ease = k => k * k * (3 - 2 * k);
    if (f < 10) { lift = 1 - ease(f / 10); open = 0; }
    else if (f < 16) { lift = 0; open = 0; }
    else if (f < 28) { lift = ease((f - 16) / 12); open = ease((f - 16) / 12); }
    else if (f < 36) { lift = 1; open = 1; }
    else { lift = 1; open = 1 - ease((f - 36) / 11); }
    // 受け台
    part(() => {
      E(36, 56, 30, 9.5, cyl(0.25, 0.85, 6, 66));
      R(6, 50, 61, 6, cyl(0.25, 0.85, 6, 66));
    });
    part(() => { E(36, 50, 30, 9.5, vg(0.75, 1.1, 41, 59)); });
    E(36, 50, 23.5, 6.4, 0);
    E(36, 50, 22.6, 5.6, 0.6);
    E(36, 51.5, 21.5, 4.2, 0.82);
    for (let x = 20; x <= 52; x += 5) R(x, 46, 1, 9, 0.2);
    // 蝶番
    part(() => { R(5, 41, 6, 10, cyl(0.3, 1.1, 5, 10)); });
    R(5, 44, 6, 0.8, 0); R(5, 48, 6, 0.8, 0);
    const egg = (x, y, rx, ry) => E(x, y, rx, ry, [0.65, 1.2]);
    if (open < 0.08) {
      part(() => { egg(36, 42, 17, 12); });
      if (f >= 10 && f < 18) {
        for (let x = 24; x <= 48; x += 6) {
          const h = 12 * Math.sqrt(1 - ((x - 36) / 17) * ((x - 36) / 17));
          line([[x, 42 - h + 1], [x - 1, 42 + h - 1]], 0.4, 0.25);
        }
      }
    } else {
      for (let k = 4; k >= 0; k--) {
        const x = 36 + (k - 2) * (5 + open * 6.2);
        const tall = k === 0 || k === 4 ? 8 : k === 2 ? 12 : 11;
        const y = 43 + open * 2 + (12 - tall) * 0.4;
        const lean = open * (k - 2) * 1.2;
        part(() => {
          E(x + lean, y, 3.6 + open * 2.4, tall, [0.7, 1.15]);
          E(x + lean + 0.5, y, 3 + open * 1.9, tall - 2, 1);
          if (k > 0 && k < 4) {
            E(x + lean + 0.5, y + 0.5, 1.6 + open * 1.5, 6, 0);
            E(x + lean + 0.5, y + 0.5, 1 + open * 1.4, 5.3, [0.25, 0.85]);
          }
        });
      }
    }
    // 鋼線の枠
    const rise = lift * 25;
    const a0 = [9, 45], a1 = [62, 45 - rise], b0 = [13, 36], b1 = [66, 36 - rise];
    const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    for (let k = 1; k <= 7; k++) {
      const u = 0.14 + k * 0.105;
      line([mix(a0, a1, u), mix(b0, b1, u)], 0.45, 0);
    }
    part(() => {
      line([b0, b1], 1.3, 0.6);
      line([b1, a1], 1.6, 0.8);
      line([a0, a1], 1.7, 0.8);
      line([[a0[0], a0[1] - 1], [a1[0], a1[1] - 1]], 0.4, 1);
      line([a0, b0], 1.5, 0.6);
    });
    part(() => { E(a1[0], a1[1], 2.6, 2.6, [0.25, 1.15]); });
    const g = mix(a0, a1, 0.3 + ((f * 2) % 24) / 48);
    if (f < 8 || (f > 27 && f < 36)) spark(g[0], g[1] - 1, 2);
    if (f >= 10 && f < 16) { spark(20, 25, 2); spark(52, 24, f < 13 ? 3 : 2); }
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return egg_slicer_mono;
},
function(){
const cobbler_shoe_last_mono = (() => {
  // 靴の木型と金槌　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const c = f % 16;
    const ang = c < 8 ? -0.95 * Math.sin(c / 8 * Math.PI * 0.5) : c < 11 ? -0.95 : -0.95 * (1 - (c - 10) / 6);
    const hit = c === 0 || c === 1;
    const y = hit ? 1 : 0;
    // 鉄の台
    part(() => {
      R(26, 46 + y, 9, 14, cyl(0.1, 0.8, 26, 35));
      E(30, 46 + y, 9, 3.5, [0.15, 0.85]);
    });
    part(() => {
      P([[12, 66], [16, 60], [27, 57], [34, 57], [46, 60], [50, 66], [43, 66], [38, 62], [24, 62], [19, 66]], vg(0.55, 0.1, 57, 66));
      line([[17, 60], [27, 58], [34, 58]], 0.5, 1);
    });
    // 木型の首（木目）
    part(() => {
      P([[35, 42 + y], [48, 41 + y], [47, 54 + y], [37, 54 + y]], cyl(0.45, 1, 35, 48));
      line([[39, 45 + y], [40, 53 + y]], 0.3, 0.1);
      line([[44, 46 + y], [43.5, 52 + y]], 0.3, 0.1);
    });
    // 甲革
    part(() => {
      P([[7, 32 + y], [55, 32 + y], [55, 40 + y], [51, 46 + y], [39, 47 + y], [31, 42 + y], [20, 45 + y], [11, 44 + y], [7, 39 + y]], vg(0.65, 0.2, 32 + y, 47 + y));
      E(14, 39 + y, 6, 4.5, [0.25, 1]);
      line([[20, 35 + y], [23, 43 + y]], 0.5, 0);
      line([[43, 35 + y], [42, 46 + y]], 0.5, 0);
      for (let x = 25; x <= 39; x += 4) {
        line([[x, 36.5 + y], [x + 3, 42 + y]], 0.9, 0);
        line([[x, 36.5 + y], [x + 3, 42 + y]], 0.4, 1);
        E(x, 40 + y, 0.8, 0.8, 1);
      }
    });
    // 靴底とかかと
    part(() => { P([[5, 31 + y], [8, 27 + y], [16, 26 + y], [27, 29 + y], [40, 28 + y], [58, 28 + y], [57, 33 + y], [40, 33 + y], [27, 34 + y], [10, 34 + y]], vg(1.1, 0.65, 26 + y, 34 + y)); });
    part(() => {
      R(43, 24 + y, 15, 5, 0.35);
      R(43, 24 + y, 15, 1.2, 0.9);
      for (let x = 45.5; x < 57; x += 3) { E(x, 26.8 + y, 1, 1, 0); E(x, 26.5 + y, 0.6, 0.6, 1); }
    });
    for (const [x, v] of [[9, 31], [14, 29], [20, 30], [26, 31], [32, 31], [38, 30]]) E(x, v + y, 0.9, 0.9, 0);
    // 金槌
    const px = 61, py = 18;
    const rot = (x, v) => [px + (x - px) * Math.cos(ang) - (v - py) * Math.sin(ang), py + (x - px) * Math.sin(ang) + (v - py) * Math.cos(ang)];
    part(() => {
      const h = rot(40, 18);
      L(px + 2, py, h[0], h[1], 2.4, 1.8, 0.7);
      line([[px + 1, py - 1], [h[0], h[1] - 1]], 0.4, 1);
      line([[px + 1, py + 1], [h[0], h[1] + 1]], 0.4, 0.2);
    });
    part(() => {
      P([rot(36, 9), rot(44, 9), rot(44, 16), rot(43, 22), rot(37, 22), rot(36, 16)], 0.35);
      P([rot(36, 9), rot(39, 9), rot(39, 21), rot(37, 21)], 0.85);
      line([rot(37, 23), rot(43, 23)], 1, 0.6);
      line([rot(37, 10), rot(43, 10)], 0.5, 1);
    });
    if (hit) {
      spark(33, 22, c === 0 ? 3 : 2);
      spark(48, 21, 2);
      line([[29, 16], [32, 19]], 0.6, 0);
      line([[50, 15], [47, 18]], 0.6, 0);
    }
    const k = Math.floor(f / 16);
    if (c > 3 && c < 11) spark([14, 32, 50][k], [28, 30, 25][k], c > 5 && c < 9 ? 3 : 2);
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cobbler_shoe_last_mono;
},
function(){
const glowing_moss_mono = (() => {
  // ヒカリゴケ　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU, sh = Math.sin(ph);
    const lv = k => Math.sin(ph * (1 + k % 2) + k * 2.399);
    // 岩穴
    part(() => {
      P([[5, 64], [6, 40], [10, 24], [18, 13], [29, 7], [43, 6], [55, 13], [63, 25], [66, 43], [66, 64]], (x, y) => {
        const n = Math.sin(x * 0.37 - y * 0.21) + Math.sin(y * 0.47 + x * 0.13 + sh * 0.5);
        return (x + y < 58 ? 0.58 : x + y > 92 ? 0.2 : 0.38) + (n > 0.9 ? 0.25 : n < -1 ? -0.2 : 0);
      });
      for (const pts of [[[9, 33], [14, 28], [12, 22]], [[26, 10], [31, 15], [39, 12]], [[53, 16], [52, 22], [60, 27]], [[63, 48], [60, 52]]]) line(pts, 0.4, 0);
    });
    part(() => {
      P([[13, 60], [14, 40], [19, 27], [28, 19], [40, 17], [50, 23], [57, 34], [59, 48], [58, 60]], (x, y) => {
        const q = Math.hypot((x - 36) / (19 + sh), (y - 56) / (21 + sh));
        return q < 0.55 ? 0.3 : q < 0.82 ? 0.16 : q < 1 ? 0.07 : 0;
      });
    });
    part(() => {
      P([[24, 18], [28, 19], [29, 29 + sh], [27, 27]], 0.5);
      P([[43, 18], [48, 22], [45, 33 - sh]], 0.35);
    });
    // 土の地面
    part(() => { P([[5, 65], [7, 55], [18, 51], [28, 55], [40, 49], [52, 54], [62, 51], [66, 57], [66, 66], [5, 66]], vg(0.4, 0.12, 50, 66)); });
    // 粒状の苔の塊
    const clumps = [[14, 53, 8, 4.5], [29, 57, 10, 5], [43, 51, 10, 5.5], [57, 55, 8, 4.5], [20, 62, 9, 3.5], [49, 62, 11, 3.5], [11, 30, 3.5, 6], [60, 38, 3, 6]];
    clumps.forEach(([x, y, rx, ry], k) => {
      part(() => {
        E(x, y, rx, ry, lv(k) > 0.3 ? [0.4, 0.95] : [0.3, 0.75]);
        for (let j = 0; j < 9; j++) {
          const a = j * 2.4 + k, d = Math.sqrt((j + 0.5) / 9) * 0.82;
          const gx = x + Math.cos(a) * rx * d, gy = y + Math.sin(a) * ry * d;
          const v = lv(j + k * 3);
          E(gx + 0.4, gy + 0.5, 1.5, 1.3, 0);
          E(gx, gy, 1.4, 1.2, v > 0.55 ? 1 : v > -0.2 ? 0.85 : 0.5);
        }
      });
    });
    part(() => { E(36, 63, 3, 2, [0.3, 1]); });
    part(() => { E(9, 61, 2.5, 2, [0.3, 1]); });
    // 漂う光の粒
    for (let k = 0; k < 9; k++) {
      const s = (f + k * 16 + k * 5) % 48;
      const x = 18 + (k * 17) % 37 + Math.sin(ph + k) * 2;
      const y = 48 - (k * 7) % 20 - s * 0.18;
      if (s < 26) {
        if (s > 7 && s < 18) spark(x, y, 2);
        else grain(x, y, 2);
      }
    }
    for (let k = 0; k < 3; k++) if (lv(k * 5) > 0.7) spark([29, 43, 57][k], [54, 47, 52][k], 2);
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return glowing_moss_mono;
},
function(){
const titan_arum_mono = (() => {
  // ショクダイオオコンニャク　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const o = (1 - Math.cos(ph)) * 1.8;
    // 地面と葉柄
    part(() => { E(36, 63, 21, 3.5, [0.15, 0.75]); });
    part(() => {
      R(31, 49, 11, 15, cyl(0.25, 0.9, 31, 42));
      for (const [x, y] of [[33, 54], [38, 57], [35, 61], [39, 52]]) E(x, y, 1.2, 0.9, 1);
    });
    // 苞の内側（濃いひだ）
    part(() => {
      P([[36, 55], [19, 46], [8 - o, 30 + o], [14 - o, 31], [15 - o, 25], [22, 29], [25, 24 - o * 0.5], [30, 29], [36, 25 - o * 0.5], [42, 29], [47, 24 - o * 0.5], [50, 29], [57 + o, 25], [58 + o, 31], [64 + o, 30 + o], [53, 46]], (x, y) => {
        const w = Math.sin(Math.atan2(y - 60, x - 36) * 22);
        return w > 0.4 ? 0.5 : w > -0.3 ? 0.24 : 0.02;
      });
      line([[9 - o, 30 + o], [15 - o, 26], [22, 30], [25, 25], [30, 30], [36, 26], [42, 30], [47, 25], [50, 30], [57 + o, 26], [63 + o, 30 + o]], 0.7, 0.9);
    });
    // 中央の太い棒
    part(() => {
      L(36, 44, 37, 9, 5.8, 2.2, (x, y) => {
        const c = x - 36 - (44 - y) / 35;
        if ((((y + c * 0.5) % 7) + 7) % 7 < 0.7) return 0.15;
        return c < -2 ? 1.1 : c < 1 ? 0.9 : c < 3 ? 0.65 : 0.35;
      });
      E(36, 43, 7, 3, [0.35, 1]);
    });
    // 苞の手前側
    part(() => {
      P([[8 - o, 30 + o], [15, 39], [24, 42], [30, 39], [36, 43], [43, 39], [49, 42], [57, 39], [64 + o, 30 + o], [61, 41], [52, 53], [43, 57], [29, 57], [20, 53], [11, 41]], (x, y) => {
        const rib = Math.sin(Math.atan2(y - 66, x - 36) * 26) > 0.82;
        if (rib) return 0.1;
        return x < 25 ? 1 : x < 43 ? 0.82 : x < 54 ? 0.58 : 0.34;
      });
      const lip = [[9 - o, 31 + o], [15, 39], [24, 42], [30, 39], [36, 43], [43, 39], [49, 42], [57, 39], [63 + o, 31 + o]];
      line(lip, 1.6, 0);
      line(lip, 0.6, 0.3);
      line([[10 - o, 29.5 + o], [15, 37], [24, 40], [30, 37], [36, 41], [43, 37], [49, 40], [57, 37], [62 + o, 29.5 + o]], 0.4, 1);
    });
    // 立ちのぼる熱気
    for (let k = 0; k < 4; k++) {
      const s = ((f + k * 12) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      const x = 36.5 + side * (8 + (k > 1 ? 6 : 0)), y = 24 - s * 16;
      if (s < 0.85) {
        const pts = [];
        for (let j = 0; j < 7; j++) pts.push([x + Math.sin((j + f * 0.5) * 0.9) * 1.6, y + j]);
        part(() => { line(pts, 0.7, 1); });
      }
    }
    if (f % 24 < 8) spark(33, 14, 2);
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return titan_arum_mono;
},
function(){
const dental_drill_mono = (() => {
  // 歯科用ドリル　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const jit = f % 2;
    const h = Math.round(Math.sin(ph * 4) * 0.8);
    // コード
    part(() => {
      const pts = [[56, 45], [61, 52], [59, 60], [50, 64], [39, 61], [31, 55], [22, 55], [13, 60], [7, 58]];
      line(pts, 2.4, 0.22);
      line(pts.map(q => [q[0] - 0.4, q[1] - 0.9]), 0.5, 0.95);
    });
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 16) % 48) / 48;
      const i = Math.floor(s * 4), u = s * 4 - i;
      const pts = [[13, 59], [22, 54], [31, 54], [39, 60], [50, 63]];
      const a = pts[i], b = pts[i + 1];
      E(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 1.3, 1.3, 1);
    }
    // 持ち手
    part(() => { L(58, 47 + h, 52, 42 + h, 4.5, 5, 0.4); });
    part(() => {
      L(52, 42 + h, 32, 24 + h, 6, 5, (x, y) => {
        const d = (y - h) - (x - 32) * 0.9 - 24;
        return d < -3 ? 1.1 : d < 0 ? 0.9 : d < 3 ? 0.6 : 0.3;
      });
      for (let k = 0; k < 4; k++) line([[46 - k * 3, 36 - k * 2.7 + h], [41 - k * 3, 43 - k * 2.7 + h]], 0.45, 0);
    });
    part(() => {
      L(32, 24 + h, 20, 19 + h, 4.5, 3.8, vg(1.1, 0.3, 16 + h, 27 + h));
      line([[30, 21 + h], [21, 17 + h]], 0.6, 1);
    });
    part(() => {
      E(17, 20 + h, 7, 7, [0.2, 1.2]);
      E(14.5, 17.5 + h, 2, 1.5, 1);
    });
    part(() => { R(14, 27 + h, 7, 4, cyl(0.3, 1.1, 14, 21)); });
    // 回転刃
    part(() => { R(16, 31 + h, 3, 6, cyl(0.3, 1.1, 16, 19)); });
    part(() => { E(17, 41 + h, 4, 5, (x, y) => ((((x + y + f * 2) % 4) + 4) % 4 < 1.8 ? 1 : (x < 17 ? 0.6 : 0.15))); });
    line([[10, 39 + jit * 3], [11, 37 + jit * 3]], 0.5, 0);
    line([[24, 37 + (1 - jit) * 3], [23, 35 + (1 - jit) * 3]], 0.5, 0);
    // 水の霧としぶき
    for (let k = 0; k < 14; k++) {
      const s = ((f + k * 5) % 16) / 16;
      const a = 0.25 + (k / 13) * 2.65, r = 6 + s * 9;
      grain(17 + Math.cos(a) * r, 42 + Math.sin(a) * r * 0.8 + s * s * 5, k % 3 === 0 && s < 0.7 ? 3 : 2, s < 0.6);
    }
    if (f % 12 < 6) spark(17, 48, f % 6 < 3 ? 3 : 2);
    if (f % 24 < 8) spark(42, 25, 3);
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dental_drill_mono;
},
function(){
const trial_lens_frame_mono = (() => {
  // 検眼用メガネ枠　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const stage = Math.floor(f / 16), u = (f % 16) / 16;
    const tint = [0.55, 0.9, 0.28];
    const by = Math.round(Math.sin(ph) * 1.5);
    // つる
    part(() => {
      line([[7, 33 + by], [6, 21 + by], [10, 13 + by], [17, 11 + by]], 1.7, 0.2);
      line([[65, 33 + by], [66, 21 + by], [62, 13 + by], [55, 11 + by]], 1.7, 0.2);
      line([[5.5, 22 + by], [9.5, 13.5 + by], [16, 10.5 + by]], 0.4, 1);
      line([[65.5, 22 + by], [61.5, 13.5 + by], [56, 10.5 + by]], 0.4, 1);
    });
    // 鼻当てと上の橋
    part(() => {
      line([[22, 23 + by], [36, 19 + by], [50, 23 + by]], 1.8, 0.6);
      line([[22, 22 + by], [36, 18 + by], [50, 22 + by]], 0.5, 1);
      line([[32, 39 + by], [36, 34 + by], [40, 39 + by]], 1.4, 0.25);
    });
    part(() => { E(33, 43 + by, 2, 3, [0.4, 1.15]); E(39, 43 + by, 2, 3, [0.4, 1.15]); });
    part(() => { R(34, 16 + by, 5, 6, cyl(0.3, 1.1, 34, 39)); });
    part(() => { E(36, 14 + by, 4, 2.5, [0.15, 0.85]); });
    for (const side of [0, 1]) {
      const cx = side ? 51 : 21, cy = 39 + by, dir = side ? -1 : 1;
      part(() => {
        E(cx, cy, 15, 15, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          const lit = (x - cx) + (y - cy) < -6;
          if (d > 13) return lit ? 0.45 : 0.1;
          if (d > 11.5) return lit ? 0.3 : 0.05;
          return lit ? 1 : 0.8;
        });
        for (let k = 0; k < 24; k++) {
          const a = k * Math.PI / 12;
          line([[cx + Math.cos(a) * (k % 3 ? 10.4 : 9.6), cy + Math.sin(a) * (k % 3 ? 10.4 : 9.6)], [cx + Math.cos(a) * 11, cy + Math.sin(a) * 11]], 0.3, 0);
        }
      });
      const t = tint[(stage + side) % 3];
      part(() => {
        E(cx, cy, 8.8, 8.8, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          if (d > 7.6) return 0.05;
          const a = ((Math.atan2(y - cy, x - cx) - ph * dir * 2) % TAU + TAU) % TAU;
          if (d > 3.5 && d < 6.4 && a < 1.3) return 1;
          if (d > 4.5 && a > 3.1 && a < 3.9) return t + 0.35;
          return t - ((x - cx) + (y - cy)) * 0.028;
        });
      });
      // レンズの取っ手
      const a = ph * dir - Math.PI / 2;
      part(() => { E(cx + Math.cos(a) * 9.8, cy + Math.sin(a) * 9.8, 2.3, 2.3, [0.5, 1.2]); });
      // ねじ
      const ox = side ? cx + 14 : cx - 14;
      part(() => {
        E(ox, cy, 3, 4, [0.3, 1.15]);
        R(ox - 2, cy + ((f >> 2) % 3) - 1, 5, 1, 0);
      });
      part(() => { E(cx, cy + 15, 3.5, 3, [0.35, 1.2]); });
      line([[cx - 1, cy + 15], [cx + 1, cy + 15]], 0.4, 0);
    }
    if (u < 0.4) {
      spark(16, 34 + by, u < 0.2 ? 3 : 2);
      spark(46, 34 + by, u < 0.2 ? 2 : 3);
    }
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return trial_lens_frame_mono;
}
]);
