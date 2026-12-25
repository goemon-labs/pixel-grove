window.pixelBatch("4441-mono",[
function(){
const autoclave_mono = (() => {
  // 高圧蒸気滅菌器　1bit 12fps 48コマ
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
    const press = f < 30 ? f / 30 : f < 40 ? 1 : 1 - (f - 40) / 8;
    const venting = f >= 24 && f < 46;
    const shake = f >= 30 && f < 40 ? f % 2 : 0;
    // 脚
    part(() => { R(14, 61, 6, 5, 0.18); R(48, 61, 6, 5, 0.18); });
    // 本体
    part(() => {
      R(10, 31, 48, 29, cyl(0.25, 1.1, 10, 58));
      E(34, 59, 23.5, 4.5, cyl(0.2, 1, 10, 58));
    });
    R(10, 55, 48, 2, cyl(0, 0.45, 10, 58));
    for (let x = 15; x < 56; x += 8) E(x, 59, 0.9, 0.9, 0);
    // 蓋
    part(() => { E(34, 31, 27, 7, cyl(0.2, 0.85, 7, 61)); });
    part(() => {
      E(34, 27, 25, 7, vg(1.1, 0.6, 20, 34));
      E(34, 25, 17, 4, vg(0.75, 1.1, 21, 29));
    });
    for (const x of [11, 56]) part(() => {
      R(x - 2, 29, 5, 9, cyl(0.1, 0.8, x - 2, x + 3));
      E(x, 29, 3, 2.5, [0.2, 0.9]);
    });
    // ハンドル
    part(() => { R(31, 16, 6, 9, cyl(0.3, 1.1, 31, 37)); });
    part(() => {
      each(20, 8, 48, 22, (x, y) => {
        const q = ((x - 34) / 14) * ((x - 34) / 14) + ((y - 15) / 6) * ((y - 15) / 6);
        return q <= 1 && q > 0.45 ? (y < 13 ? 0.45 : 0.12) : null;
      });
      line([[22, 15], [46, 15]], 1, 0.18);
      line([[34, 10], [34, 20]], 1, 0.18);
    });
    part(() => { E(34, 15, 3.5, 3, [0.4, 1.2]); });
    line([[24, 11.5], [30, 9.8]], 0.4, 1);
    // 蒸気弁
    part(() => { R(50, 18 + shake, 5, 8, cyl(0.2, 0.95, 50, 55)); });
    part(() => { E(52, 17 + shake, 4, 2.5, [0.3, 1]); });
    // 圧力計
    part(() => { E(33, 45, 11, 11, [0.1, 0.9]); });
    part(() => { E(33, 45, 8.5, 8.5, 1); });
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI * (0.75 + k * 0.1875);
      line([[33 + Math.cos(a) * 6.6, 45 + Math.sin(a) * 6.6], [33 + Math.cos(a) * 7.4, 45 + Math.sin(a) * 7.4]], k > 5 ? 0.6 : 0.3, 0);
    }
    const na = Math.PI * (0.78 + press * 1.3);
    L(33, 45, 33 + Math.cos(na) * 6.5, 45 + Math.sin(na) * 6.5, 1, 0.45, 0);
    E(33, 45, 1.6, 1.6, 0);
    R(31, 50, 5, 1, 0.4);
    // ランプ
    part(() => { E(50, 47, 2.8, 2.8, venting ? [0, 0.4] : [0.6, 1.3]); });
    // 噴き出す蒸気
    if (venting) {
      for (let k = 0; k < 3; k++) {
        const s = ((f - 24 + k * 4) % 12) / 12;
        const x = 54 + s * 8 + (k % 2), y = 14 - s * 8, r = 2.2 + s * 2.6;
        part(() => {
          E(x, y, r, r * 0.85, [0.7, 1.2]);
          E(x - r * 0.6, y + r * 0.4, r * 0.6, r * 0.55, [0.7, 1.2]);
        });
      }
    } else {
      const s = (f % 12) / 12;
      part(() => { E(55 + s * 2, 13 - s * 4, 1.5 + s, 1.5 + s * 0.6, [0.7, 1.2]); });
    }
    if (f % 24 < 8) spark(16, 38, 2);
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
return autoclave_mono;
},
function(){
const cooling_gel_sheet_mono = (() => {
  // 冷却ジェルシート　1bit 12fps 48コマ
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
    // 熱が引いて、また上がる循環
    const cool = f < 30 ? Math.min(1, f / 24) : f < 40 ? 1 : 1 - (f - 40) / 8;
    const calm = cool > 0.6;
    const y = Math.round(Math.sin(ph * 2) * 0.8);
    // 肩と寝間着
    part(() => {
      P([[11, 67], [14, 60], [23, 55], [49, 55], [58, 60], [61, 67]], vg(0.75, 0.25, 55, 67));
      for (let x = 16; x < 58; x += 9) R(x, 63.5, 2, 2, 1);
      P([[27, 57], [36, 64], [45, 57], [40, 56], [32, 56]], 1);
    });
    // 髪と耳と顔
    part(() => { E(36, 31 + y, 28, 26, [0.02, 0.5]); });
    part(() => { E(13, 39 + y, 4.5, 6, [0.6, 1.05]); });
    part(() => { E(59, 39 + y, 4.5, 6, [0.6, 1.05]); });
    part(() => {
      const heat = cool < 0.3 ? 0.2 : cool < 0.7 ? 0.08 : 0;
      E(36, 36 + y, 22, 23, (x, v) => {
        const q = ((x - 32) / 24) * ((x - 32) / 24) + ((v - 31 - y) / 25) * ((v - 31 - y) / 25);
        return (q < 0.55 ? 1.02 : q < 1 ? 0.84 : 0.66) - heat;
      });
    });
    // 前髪
    part(() => {
      P([[13, 34 + y], [13, 20 + y], [21, 10 + y], [36, 6 + y], [51, 10 + y], [59, 20 + y], [59, 34 + y], [54, 23 + y], [50, 18 + y], [44, 20 + y], [39, 16 + y], [32, 20 + y], [24, 17 + y], [19, 24 + y]], vg(0.6, 0.2, 6 + y, 30 + y));
      line([[21, 14 + y], [30, 9.5 + y]], 0.6, 1);
      line([[40, 9.5 + y], [47, 12 + y]], 0.6, 1);
    });
    // 冷却ジェルシート
    part(() => {
      P([[21, 21 + y], [24, 19 + y], [48, 19 + y], [51, 21 + y], [51, 29 + y], [48, 31 + y], [24, 31 + y], [21, 29 + y]], (x, v) => {
        const s = (x + v - Math.floor(f * 1.5) + 144) % 36;
        if (s < 3) return 1;
        return v < 23 + y ? 1 : v > 28 + y ? 0.45 : 0.75;
      });
      line([[23, 28.5 + y], [49, 28.5 + y]], 0.35, 0);
    });
    // 目と眉
    for (const ex of [26, 46]) {
      const dir = ex < 36 ? 1 : -1;
      if (calm) {
        line([[ex - 4, 40 + y], [ex - 2, 38 + y], [ex + 2, 38 + y], [ex + 4, 40 + y]], 0.7, 0);
        line([[ex - 4, 34 + y], [ex + 3, 34 + y]], 0.6, 0);
      } else {
        line([[ex - 3 * dir, 36 + y], [ex + 2 * dir, 39 + y], [ex - 3 * dir, 41.5 + y]], 0.75, 0);
        line([[ex - 4 * dir, 35 + y], [ex + 4 * dir, 32.5 + y]], 0.6, 0);
      }
    }
    // 赤い頬：熱いほど濃く大きい
    for (const ex of [21, 51]) {
      const rx = 6 - cool * 2, ry = 3.8 - cool * 1.4;
      E(ex, 45 + y, rx, ry, cool < 0.35 ? 0.3 : cool < 0.7 ? 0.55 : 0.72);
      if (cool < 0.7) for (let k = -1; k <= 1; k++) line([[ex + k * 2.8 + 1, 43.5 + y], [ex + k * 2.8 - 1, 46.5 + y]], 0.3, 0);
    }
    // 口
    if (calm) line([[32, 49 + y], [34, 51 + y], [38, 51 + y], [40, 49 + y]], 0.7, 0);
    else { E(36, 51 + y, 3.5, 3, 0); E(36, 52.2 + y, 2, 1.3, 0.6); }
    line([[35.5, 44.5 + y], [36.5, 45 + y]], 0.5, 0.2);
    // 汗
    if (cool < 0.5) part(() => {
      const d = (f % 16) * 0.3;
      E(55, 34 + d, 2.3, 2.6, [0.6, 1.2]);
      P([[53, 33 + d], [55, 28 + d], [57, 33 + d]], 1);
    });
    // 冷気の結晶
    const flake = (x, v, r) => {
      const arms = [0, 1, 2].map(k => {
        const t = Math.PI / 2 + k * Math.PI / 3, dx = Math.cos(t) * r, dy = Math.sin(t) * r;
        return [[x - dx, v - dy], [x + dx, v + dy]];
      });
      for (const q of arms) line(q, 0.95, 0);
      for (const q of arms) line(q, 0.4, 1);
      for (const q of arms) for (const e of q) E(e[0], e[1], 0.9, 0.9, 0);
      for (const q of arms) for (const e of q) E(e[0], e[1], 0.45, 0.45, 1);
    };
    flake(9, 14 + Math.round(Math.sin(ph) * 2), 5);
    flake(62, 12 + Math.round(Math.sin(ph + 2) * 2), 4);
    flake(63, 52 + Math.round(Math.sin(ph + 4) * 2), 4);
    flake(8, 55 + Math.round(Math.sin(ph + 1) * 2), 3.5);
    if (calm) { spark(29, 22 + y, f % 12 < 6 ? 2 : 3); spark(45, 27 + y, 2); }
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
return cooling_gel_sheet_mono;
},
function(){
const squirrel_tail_mono = (() => {
  // ふさふさリスの尾　1bit 12fps 48コマ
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
    const puff = 1 + 0.07 * Math.sin(ph * 2);
    const sw = Math.sin(ph) * 2.2;
    // 渦を巻く尾の中心線
    const spine = [[30, 57, 5], [42, 58, 8], [51, 52, 11], [54, 41, 12.5], [52, 29, 13], [44, 19, 12], [33, 16, 11], [24, 20, 9.5], [21, 27, 7.5], [25, 32, 5.5], [31, 31, 3.5]];
    const pts = spine.map((q, k) => {
      const m = Math.min(1, k / 6);
      return [q[0] + sw * m, q[1] + Math.cos(ph) * m * 0.8, q[2] * (k > 1 ? puff : 1) * 0.94];
    });
    part(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        L(a[0], a[1], b[0], b[1], a[2], b[2], 0.45);
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
        const nx = dy / len, ny = -dx / len, tx = dx / len, ty = dy / len;
        const s = i % 2 ? 1 : -1;
        for (const side of [1, -1]) {
          const bx = b[0] + nx * side * (b[2] - 2), by = b[1] + ny * side * (b[2] - 2);
          if (i > 1 && i < 9) P([[bx - tx * 4, by - ty * 4], [b[0] + nx * side * (b[2] + 2.6) + tx * (3 + s), b[1] + ny * side * (b[2] + 2.6) + ty * (3 + s)], [bx + tx * 3, by + ty * 3]], 0.45);
        }
      }
      // 縞模様と毛並み
      clip(() => {
        const off = k => {
          const res = [];
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1], b = pts[i];
            const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
            res.push([(a[0] + b[0]) / 2 + dy / len * (a[2] + b[2]) / 2 * k, (a[1] + b[1]) / 2 - dx / len * (a[2] + b[2]) / 2 * k]);
          }
          return res;
        };
        line(off(-0.75), 1.6, 1);
        line(off(-0.42), 1.8, 0.15);
        line(off(0.02), 2.3, 0.8);
        line(off(0.48), 1.8, 0.15);
        line(off(0.85), 1.4, 0.7);
        for (let k = 0; k < 40; k++) {
          const q = pts[2 + (k % 8)];
          const a = k * 2.4, d = q[2] * (0.25 + (k % 5) * 0.16);
          const x = q[0] + Math.cos(a) * d, y = q[1] + Math.sin(a) * d;
          line([[x, y], [x + 2, y - 1]], 0.35, k % 3 ? 1 : 0);
        }
      });
    });
    // 体
    part(() => { E(24, 51, 10.5, 11, [0.3, 0.9]); });
    part(() => { E(20, 53, 5.5, 8, [0.75, 1.2]); });
    part(() => {
      P([[18, 36], [18, 27], [23, 33]], 0.45);
      P([[28, 34], [31, 27], [31, 38]], 0.45);
      E(21, 41, 11, 9, [0.4, 1.05]);
      E(15, 44, 6, 4.5, 1);
    });
    P([[19.3, 33], [19.5, 29.5], [21.3, 32.5]], 1);
    P([[29, 34], [30.2, 30], [30.2, 35]], 1);
    if (f >= 36 && f < 39) line([[17, 40], [21, 40]], 0.6, 0);
    else { E(19, 39.5, 2.5, 3, 0); R(17.5, 37.5, 1.8, 1.8, 1); }
    E(10, 43, 1.8, 1.5, 0);
    for (let k = 0; k < 3; k++) line([[17 + k * 1.5, 44.5], [16 + k * 1.5, 46]], 0.25, 0);
    line([[10, 46], [12, 47], [14, 46.5]], 0.35, 0);
    part(() => { E(15, 53, 4, 2.5, [0.45, 0.9]); });
    part(() => { E(18, 62, 6, 2.8, [0.35, 1]); });
    part(() => { E(30, 61, 5.5, 3, [0.35, 1]); });
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 10) spark([62, 11, 40][k], [14, 16, 5][k], s > 2 && s < 7 ? 2 : 1);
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
return squirrel_tail_mono;
},
function(){
const braided_hair_mono = (() => {
  // 三つ編み　1bit 12fps 48コマ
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
    const sw = Math.sin(ph) * 4;
    // 肩と服（後ろ姿）
    part(() => {
      P([[7, 66], [9, 54], [15, 47], [27, 43], [45, 43], [57, 47], [63, 54], [65, 66]], x => (x < 16 ? 1.05 : x < 44 ? 0.86 : x < 57 ? 0.68 : 0.45));
      line([[16, 49], [20, 66]], 0.45, 0);
      line([[56, 49], [53, 66]], 0.45, 0);
    });
    part(() => { R(29, 34, 14, 10, cyl(0.6, 1.1, 29, 43)); });
    part(() => { P([[24, 43], [36, 49], [48, 43], [45, 40], [36, 44], [27, 40]], 1); });
    part(() => { E(17, 27, 3.5, 4.5, [0.6, 1.1]); });
    part(() => { E(55, 27, 3.5, 4.5, [0.6, 1.1]); });
    // 頭の髪と光の輪
    part(() => {
      E(36, 23, 19, 18, [0, 0.4]);
      for (const [sx, sy] of [[21, 17], [27, 11], [45, 11], [51, 17], [19, 26], [53, 26]]) {
        line([[sx, sy], [(sx + 36) / 2, (sy + 38) / 2 - 1], [36, 37]], 0.35, 0);
      }
      const shift = Math.sin(ph) * 3;
      each(21, 12, 51, 27, (x, y) => {
        const v = y - (15 + ((x - 36 - shift) * (x - 36 - shift)) / 26);
        if (v < -0.3 || v > 2.2 + Math.sin(x * 2.1) * 0.8) return null;
        return Math.abs(x - 33 - shift) < 8 ? 1 : 0.7;
      });
    });
    // 三つ編み
    const node = k => {
      const u = k / 6;
      return [36 + u * 8 + sw * u * u, 34 + k * 4.4];
    };
    for (let k = 0; k < 6; k++) {
      const [x, y] = node(k);
      const s = k % 2 ? 1 : -1;
      const w = 10 - k * 0.7;
      const shine = (Math.floor(f / 4) % 8) === k;
      const x0 = x + s * w * 0.72, y0 = y - 2.2, x1 = x - s * w * 0.3, y1 = y + 3.6;
      const mx = (x0 + x1) / 2 + s * 0.6, my = (y0 + y1) / 2 - 0.6;
      part(() => {
        L(x0, y0, mx, my, w * 0.3, w * 0.52, k % 2 ? 0.46 : 0.62);
        L(mx, my, x1, y1, w * 0.52, w * 0.16, k % 2 ? 0.46 : 0.62);
        for (const o of [-1.5, 1.4]) line([[x0, y0 + o * 0.4], [mx + o * 0.3, my + o], [x1, y1]], 0.3, 0);
        line([[x0, y0 - 0.6], [mx, my - 0.6], [(mx + x1) / 2, (my + y1) / 2 - 0.3]], shine ? 1 : 0.5, 1);
      });
    }
    // 赤いリボンと毛先
    const [ex, ey] = node(6);
    part(() => {
      P([[ex - 2, ey], [ex + 3, ey], [ex + 7 + sw * 0.4, ey + 6], [ex + 2 + sw * 0.3, ey + 5], [ex + sw * 0.3, ey + 7], [ex - 4 + sw * 0.3, ey + 5]], 0.4);
      line([[ex, ey + 2], [ex + sw * 0.3, ey + 6]], 0.3, 1);
    });
    const bow = [
      [[ex, ey], [ex - 10, ey - 4.5], [ex - 9, ey + 3.5]],
      [[ex, ey], [ex + 10, ey - 4.5], [ex + 10, ey + 3.5]],
      [[ex - 1, ey], [ex - 7, ey + 6], [ex - 3, ey + 7], [ex + 1, ey + 2]]
    ];
    // 白い縁取りで濃いリボンを浮かせる
    part(() => { for (const q of bow) { P(q, 1); for (let i = 0; i < q.length; i++) line([q[i], q[(i + 1) % q.length]], 0.9, 1); } });
    for (const q of bow) part(() => { P(q, 0.14); });
    part(() => { E(ex, ey, 2.8, 2.8, [0, 0.6]); });
    line([[ex - 8, ey - 2], [ex - 4, ey - 1]], 0.5, 1);
    line([[ex + 4, ey - 1], [ex + 8, ey - 2]], 0.5, 1);
    R(ex - 1.5, ey - 1.5, 1.5, 1.5, 1);
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 10) spark([24, 52, 11][k], [13, 12, 34][k], s > 2 && s < 7 ? 3 : 2);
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
return braided_hair_mono;
},
function(){
const spinning_dizzy_eyes_mono = (() => {
  // ぐるぐる回る目　1bit 12fps 48コマ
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
    const wob = Math.round(Math.sin(ph * 2) * 1.2);
    const stars = [];
    for (let k = 0; k < 4; k++) {
      const a = ph + k * TAU / 4;
      stars.push([36 + Math.cos(a) * 24, 13 + Math.sin(a) * 6, Math.sin(a)]);
    }
    const star = ([x, y, z]) => {
      const r = z > 0 ? 5.8 : 4.3;
      const pts = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5;
        const d = k % 2 ? r * 0.5 : r;
        pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
      }
      part(() => { P(pts, (px, py) => (px + py < x + y - 1 ? 1.1 : px + py < x + y + 2 ? 0.85 : 0.55)); });
    };
    stars.filter(s => s[2] <= 0).forEach(star);
    // 顔の上半分
    part(() => {
      E(36 + wob, 50, 30, 30, (x, y) => {
        if (y > 62) return null;
        const q = Math.hypot(x - 30 - wob, y - 42);
        return q < 17 ? 1 : q < 29 ? 0.86 : 0.68;
      });
      R(7 + wob, 61, 59, 3, 0.6);
    });
    // 髪
    part(() => {
      E(36 + wob, 50, 30.5, 30.5, (x, y) => {
        const edge = 32 + Math.abs(((x - wob + 3) % 12) - 6) * 1.1;
        if (y > edge + (Math.abs(x - 36 - wob) > 24 ? 12 : 0)) return null;
        return x + y < 58 + wob ? 0.72 : x + y < 76 ? 0.5 : x + y < 90 ? 0.32 : 0.14;
      });
      line([[18 + wob, 27], [27 + wob, 23]], 0.7, 1);
    });
    // 渦巻きの目
    for (const side of [0, 1]) {
      const cx = (side ? 49 : 23) + wob, cy = 48;
      part(() => { E(cx, cy, 11.5, 11.5, [0.82, 1.3]); });
      const dir = side ? -1 : 1;
      let prev = null;
      for (let k = 0; k <= 60; k++) {
        const th = k / 60 * TAU * 2.4;
        const a = dir * (th + ph * 3);
        const r = 0.5 + k / 60 * 8.6;
        const q = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
        if (prev) line([prev, q], 0.8, 0);
        prev = q;
      }
      line([[cx - 8, cy - 15 + (side ? 2 : 0)], [cx + 8, cy - 15 + (side ? 0 : 2)]], 0.9, 0);
    }
    // 青ざめ線とほっぺ
    for (const x of [30, 33, 36, 39, 42]) { R(x + wob - 0.5, 33 + (x % 2), 2, 6, 1); R(x + wob, 33.5 + (x % 2), 1, 5, 0); }
    for (const x of [12, 60]) for (let k = -1; k <= 1; k++) line([[x + wob + k * 2 + 0.6, 57], [x + wob + k * 2 - 0.6, 59.5]], 0.3, 0);
    // 汗
    const d = ((f % 24) / 24) * 8;
    part(() => {
      E(62, 33 + d, 3.5, 4, [0.55, 1.2]);
      P([[59, 32 + d], [62, 25 + d], [65, 32 + d]], 0.9);
    });
    R(60.5, 31.5 + d, 1, 2.5, 1);
    stars.filter(s => s[2] > 0).forEach(star);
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
return spinning_dizzy_eyes_mono;
},
function(){
const lemon_battery_mono = (() => {
  // レモン電池　1bit 12fps 48コマ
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
    const glow = (Math.floor(f / 6) % 2) === 0;
    const xs = [15, 36, 57];
    const wires = [
      [[11, 40], [8, 32], [13, 20], [24, 17], [32, 17]],
      [[19, 40], [21, 31], [27, 29], [32, 33], [32, 40]],
      [[40, 40], [42, 31], [48, 29], [53, 33], [53, 40]],
      [[61, 40], [64, 32], [59, 20], [48, 17], [40, 17]]
    ];
    // 机の板
    part(() => {
      R(5, 60, 62, 6, vg(0.55, 0.15, 60, 66));
      R(5, 60, 62, 1.2, 0.95);
      line([[10, 63], [27, 63]], 0.3, 0);
      line([[41, 64], [60, 64]], 0.3, 0);
    });
    // レモン
    for (const x of xs) {
      part(() => {
        E(x, 52, 9.5, 8.5, [0.45, 1.15]);
        E(x - 9, 52, 2, 2.2, 0.8);
        E(x + 9, 52, 2, 2.2, 0.55);
        for (const [ox, oy] of [[-4, 1], [1, 3], [3, -2], [-1, -4], [5, 3], [-6, 4]]) E(x + ox, 52 + oy, 0.5, 0.5, 0.15);
        R(x - 4.5, 46.5, 2.5, 1.5, 1);
      });
    }
    // 銅板（濃）と亜鉛板（淡）
    for (const x of xs) {
      part(() => { R(x - 6, 39, 4, 11, cyl(0.15, 0.6, x - 6, x - 2)); });
      part(() => { R(x + 2, 39, 4, 11, cyl(0.6, 1.2, x + 2, x + 6)); });
      R(x - 7, 50, 6, 1, 0); R(x + 1, 50, 6, 1, 0);
    }
    wires.forEach((w, i) => {
      part(() => { line(w, 1, i % 2 ? 0.1 : 0.8); });
    });
    // 流れる電気の粒
    [wires[3], wires[2], wires[1], wires[0]].forEach((w, i) => {
      const lens = [];
      let total = 0;
      for (let k = 1; k < w.length; k++) { lens.push(Math.hypot(w[k][0] - w[k - 1][0], w[k][1] - w[k - 1][1])); total += lens[k - 1]; }
      for (let j = 0; j < 2; j++) {
        let s = (1 - (((f / 24) + j * 0.5 + i * 0.13) % 1)) * total;
        let k = 0;
        while (k < lens.length - 1 && s > lens[k]) { s -= lens[k]; k++; }
        const u = s / lens[k];
        spark(w[k][0] + (w[k + 1][0] - w[k][0]) * u, w[k][1] + (w[k + 1][1] - w[k][1]) * u, 1);
      }
    });
    // 灯
    part(() => {
      R(31, 19, 11, 4, cyl(0.3, 1.1, 31, 42));
      R(33, 23, 2, 4, 0.5); R(38, 23, 2, 4, 0.5);
    });
    part(() => {
      const t = glow ? [0.7, 1.25] : [0.05, 0.6];
      E(36.5, 13, 6, 6, t);
      R(31, 13, 12, 6, cyl(t[0], t[1], 31, 43));
      R(30, 18, 14, 2, glow ? 0.75 : 0.2);
    });
    R(34, 10, 2, 3, 1);
    if (glow) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [-0.8, -0.7], [0.8, -0.7], [0, -1]]) {
        line([[36.5 + dx * 9, 14 + dy * 8], [36.5 + dx * 12, 14 + dy * 10.8]], 0.6, 0);
      }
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
return lemon_battery_mono;
},
function(){
const periscope_mono = (() => {
  // 潜望鏡　1bit 12fps 48コマ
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
    const cloud = Math.round(Math.sin(ph) * 3);
    // 紙筒
    part(() => {
      R(27, 8, 19, 56, cyl(0.25, 0.95, 27, 46));
      R(12, 8, 18, 19, vg(1.05, 0.35, 8, 27));
      R(43, 45, 18, 19, vg(1.05, 0.35, 45, 64));
      P([[27, 8], [46, 8], [46, 12], [27, 26]], vg(1.05, 0.35, 8, 27));
    });
    // 折り目のテープ
    for (const y of [28, 42]) { R(27, y - 0.5, 19, 3, 0); R(27, y, 19, 2, cyl(0.6, 1.2, 27, 46)); }
    // 切り口
    part(() => {
      R(31, 13, 11, 46, 0.08);
      R(16, 13, 16, 9, 0.08);
      R(41, 50, 16, 9, 0.08);
    });
    // 二枚の鏡
    const glass = (x, y) => (((x + y + (f >> 2)) % 7) < 2 ? 1 : 0.7);
    part(() => { L(43, 11, 30, 24, 1.8, 1.8, glass); });
    part(() => { L(43, 48, 30, 61, 1.8, 1.8, glass); });
    // 光の道
    const path = [[15, 17], [36, 17], [36, 54], [56, 54]];
    line(path, 0.5, 1);
    const lens = [21, 37, 20];
    for (let j = 0; j < 4; j++) {
      let s = ((f / 48 + j / 4) % 1) * 78;
      let k = 0;
      while (k < 2 && s > lens[k]) { s -= lens[k]; k++; }
      const u = Math.min(1, s / lens[k]);
      spark(path[k][0] + (path[k + 1][0] - path[k][0]) * u, path[k][1] + (path[k + 1][1] - path[k][1]) * u, 2);
    }
    // 景色が映る窓
    const view = (cx, cy) => {
      part(() => { E(cx, cy, 8.2, 11.7, [0.25, 1]); });
      part(() => {
        E(cx, cy, 6, 9.5, (x, y) => {
          const ridge = cy + 1 + Math.abs(x - cx + 1) * 0.9;
          const hill = cy + 5 - (x - cx) * 0.3;
          if (y > hill) return y > hill + 1.6 ? 0.25 : 0;
          if (y >= ridge - 2) return y < ridge - 0.5 ? 1 : 0.3;
          return y < cy - 4 ? 0.5 : 0.72;
        });
        E(cx + 2, cy - 5, 2, 2, 1);
        clip(() => { E(cx - 2 + cloud * 0.6, cy - 2.5, 3.2, 1.5, 1); });
      });
    };
    view(11, 17);
    view(61, 54);
    if (f % 24 < 8) spark(39, 12, 3);
    if ((f + 12) % 24 < 8) spark(34, 58, 3);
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
return periscope_mono;
},
function(){
const chromosome_mono = (() => {
  // 染色体　1bit 12fps 48コマ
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
    const rock = Math.sin(ph) * 0.22;
    const cx = 27, cy = 37;
    const rot = (x, y) => [cx + x * Math.cos(rock) - y * Math.sin(rock), cy + x * Math.sin(rock) + y * Math.cos(rock)];
    // 二重らせん
    const helix = k => {
      const u = k / 40;
      const x = 57 - Math.max(0, u - 0.7) * 56;
      const y = 7 + Math.min(u, 0.85) * 63 - Math.max(0, u - 0.85) * 40;
      const amp = 7 * (1 - Math.max(0, u - 0.65) * 2.6);
      const a = u * TAU * 2.4 - ph * 2;
      return [[x + Math.sin(a) * amp, y], [x - Math.sin(a) * amp, y], Math.cos(a)];
    };
    const strand = front => {
      for (let k = 1; k <= 40; k++) {
        const p = helix(k - 1), q = helix(k);
        for (const i of [0, 1]) {
          if (((i === 0) === (q[2] > 0)) === front) L(p[i][0], p[i][1], q[i][0], q[i][1], front ? 1.6 : 1.2, front ? 1.6 : 1.2, i ? (front ? 0.55 : 0.3) : (front ? 1 : 0.7));
        }
      }
    };
    part(() => { strand(false); });
    for (let k = 2; k < 36; k += 3) {
      const h = helix(k);
      const mx = (h[0][0] + h[1][0]) / 2;
      if (Math.abs(h[0][0] - h[1][0]) > 4) {
        part(() => {
          L(h[0][0], h[0][1], mx, h[0][1], 0.6, 0.6, k % 2 ? 1 : 0.6);
          L(mx, h[0][1], h[1][0], h[1][1], 0.6, 0.6, k % 2 ? 0.3 : 0.8);
        });
      }
    }
    part(() => { strand(true); });
    // X字の染色体（縞つき）
    const arm = (ex, ey) => {
      part(() => {
        const a = rot(ex * 0.14, ey * 0.08), m = rot(ex * 0.6, ey * 0.55), b = rot(ex, ey);
        L(a[0], a[1], m[0], m[1], 3.6, 6.2, 0.42);
        L(m[0], m[1], b[0], b[1], 6.2, 5.6, 0.42);
        L(a[0] + 1.5, a[1], m[0] + 2, m[1], 1.5, 3, 0.2);
        L(m[0] + 2, m[1], b[0] + 2, b[1], 3, 2.5, 0.2);
        L(m[0] - 2, m[1] - 1, b[0] - 2, b[1] - 1, 2, 2, 0.75);
        const s = (ex < 0 ? 1 : -1) * (ey < 0 ? -1 : 1);
        clip(() => {
          for (const u of [0.55, 0.85]) line([rot(ex * u - 4.5, ey * u - 4.5 * s), rot(ex * u + 4.5, ey * u + 4.5 * s)], 0.9, 0);
        });
        const h = rot(ex * 0.95 - 2, ey * 0.95 - 2);
        E(h[0], h[1], 2, 1.6, 1);
      });
    };
    arm(-15, -22);
    arm(14, -22);
    arm(-15, 22);
    arm(14, 22);
    part(() => { E(cx, cy, 4.5, 3.5, [0.15, 0.9]); });
    // 巻き付く糸
    const tip = rot(10, 12);
    part(() => {
      const w = Math.sin(ph * 2) * 2;
      line([helix(40)[0], [tip[0] + 6, tip[1] + 6 + w], [tip[0] - 2, tip[1] + 3], [tip[0] - 4, tip[1] - 2 - w * 0.5]], 0.9, 1);
    });
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 10) spark([9, 42, 9][k], [34, 8, 56][k], s > 2 && s < 7 ? 2 : 1);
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
return chromosome_mono;
},
function(){
const mineral_specimen_case_mono = (() => {
  // 鉱物標本箱　1bit 12fps 48コマ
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
    const act = Math.floor(f * 9 / 48);
    const u = (f * 9 % 48) / 48;
    // ガラス蓋
    part(() => { P([[9, 23], [13, 6], [59, 6], [63, 23]], vg(0.75, 0.2, 6, 23)); });
    part(() => {
      P([[13, 21], [16, 9], [56, 9], [59, 21]], (x, y) => {
        const s = (x + y - f + 96) % 48;
        return s < 4 ? 1 : s < 6 || (s > 10 && s < 12) ? 0.9 : y < 14 ? 0.75 : 0.5;
      });
    });
    for (const x of [22, 48]) part(() => { R(x, 22, 4, 3, 0.85); });
    // 木箱
    part(() => {
      R(6, 25, 60, 36, vg(0.62, 0.35, 25, 60));
      R(6, 61, 60, 5, 0.22);
      R(6, 61, 60, 1, 0.85);
      R(7, 25, 58, 1.2, 1);
    });
    part(() => { R(32, 61.5, 8, 4, 0.95); });
    R(35, 63, 2, 3, 0);
    // 仕切り
    for (let k = 0; k < 9; k++) {
      const x = 9 + (k % 3) * 19, y = 28 + Math.floor(k / 3) * 11;
      part(() => {
        R(x, y, 16, 9, 0.1);
        R(x + 1, y + 1.5, 14, 7, 0.9);
      });
    }
    // 色（濃さ）と形の違う小石
    const stones = [[0.45, 0], [0.12, 1], [0.5, 2], [0.75, 3], [0.3, 1], [0.95, 0], [0.04, 2], [1.05, 3], [0.4, 2]];
    for (let k = 0; k < 9; k++) {
      const [t, form] = stones[k];
      const x = 17 + (k % 3) * 19;
      const rise = k === act ? Math.round(Math.sin(u * Math.PI) * 4) : 0;
      const y = 33 + Math.floor(k / 3) * 11 - rise;
      if (rise > 1) R(x - 3, 36 + Math.floor(k / 3) * 11 - 1, 7, 1, 0.2);
      part(() => {
        if (form === 0) {
          E(x, y, 5.5, 3.8, [t - 0.35, t + 0.45]);
        } else if (form === 1) {
          P([[x - 6, y + 3], [x - 4, y - 2], [x - 2, y + 1], [x, y - 5], [x + 2, y], [x + 5, y - 3], [x + 6, y + 3]], t);
          P([[x - 2, y + 3], [x, y - 5], [x, y + 3]], t + 0.4);
          P([[x - 5, y + 3], [x - 4, y - 2], [x - 4, y + 3]], t + 0.4);
          P([[x + 3, y + 3], [x + 5, y - 3], [x + 6, y + 3]], t - 0.1);
        } else if (form === 2) {
          P([[x - 5, y - 1], [x - 2, y - 4], [x + 3, y - 3], [x + 6, y + 1], [x + 2, y + 4], [x - 4, y + 3]], t);
          P([[x - 5, y - 1], [x - 2, y - 4], [x + 3, y - 3], [x, y]], t + 0.4);
          P([[x, y], [x + 6, y + 1], [x + 2, y + 4]], t - 0.2);
        } else {
          P([[x - 4, y - 4], [x + 3, y - 4], [x + 5, y - 2], [x + 5, y + 3], [x - 4, y + 3]], t - 0.15);
          R(x - 4, y - 4, 7, 3, t + 0.3);
          R(x + 3, y - 2, 2.5, 5.5, t - 0.5);
        }
      });
      R(x - 2.5, y - 2, 1.5, 1.5, 1);
      if (k === act) {
        spark(x - 3, y - 3, u > 0.2 && u < 0.8 ? 3 : 2);
        if (u > 0.3 && u < 0.7) spark(x + 6, y + 1, 1);
      }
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
return mineral_specimen_case_mono;
},
function(){
const dirndl_dress_mono = (() => {
  // ディアンドル　1bit 12fps 48コマ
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
    const sw = Math.sin(ph) * 3.5, fl = Math.cos(ph * 2);
    // 首元
    part(() => { E(36, 13, 8, 4, 0.8); E(36, 13, 5.5, 2.4, 0.15); });
    // 膨らみ袖と袖口
    for (const side of [-1, 1]) {
      const x = 36 + side * 17;
      part(() => {
        E(x, 20, 9.5, 8.5, [0.65, 1.2]);
        line([[x - 2, 14], [x - 3, 22]], 0.35, 0);
        line([[x + 3, 15], [x + 4, 23]], 0.35, 0);
        line([[x + 0.5, 23], [x + 0.5, 27]], 0.35, 0);
      });
      part(() => { R(x - 4 + side, 27, 9, 3, 0.3); });
      part(() => { E(x + side, 31, 5, 2.2, [0.65, 1.2]); });
    }
    // 白い上衣
    part(() => {
      P([[23, 14], [30, 12], [36, 20], [42, 12], [49, 14], [48, 26], [24, 26]], vg(1.1, 0.75, 12, 26));
      line([[30, 13], [36, 20], [42, 13]], 0.6, 0.2);
    });
    // 緑の胴着と編み上げ紐
    part(() => {
      P([[23, 14], [27, 13], [30, 21], [36, 24], [42, 21], [45, 13], [49, 14], [46, 28], [45, 36], [27, 36], [26, 28]], x => (x < 29 ? 0.6 : x < 39 ? 0.42 : x < 45 ? 0.27 : 0.14));
      line([[30, 22], [36, 25], [42, 22]], 0.45, 1);
    });
    R(33, 25, 7, 11, 0.08);
    for (let k = 0; k < 3; k++) {
      const y = 25 + k * 3;
      line([[33, y], [39, y + 3]], 0.4, 1);
      line([[39, y], [33, y + 3]], 0.4, 1);
      E(32, y, 0.9, 0.9, 1); E(40, y, 0.9, 0.9, 1);
    }
    // 赤いスカート
    const hem = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      hem.push([9 + u * 54 + sw, 61 + Math.sin(u * Math.PI) * 3 + Math.sin(u * TAU * 3 + ph * 2) * 1.6]);
    }
    part(() => {
      P([[27, 35], [45, 35], [53, 44], ...hem.slice().reverse(), [19, 44]], (x, y) => {
        const spread = 9 + (y - 35) * 0.8;
        const q = (x - 36 - sw * (y - 35) / 28) / spread;
        const w = Math.sin(q * 12 + Math.sin(ph) * 0.8);
        return 0.4 + (w > 0.55 ? 0.22 : w < -0.55 ? -0.22 : 0) + (q < -0.6 ? 0.18 : q > 0.6 ? -0.18 : 0);
      });
      const band = hem.map(p => [p[0], p[1] - 4]);
      line(band, 1.3, 0);
      line(band, 0.55, 1);
    });
    // 白い前掛け
    part(() => {
      P([[28, 37], [44, 37], [50 + sw * 0.8, 54 + fl], [46 + sw * 0.8, 57], [41 + sw * 0.8, 55], [36 + sw * 0.8, 58], [31 + sw * 0.8, 55], [26 + sw * 0.8, 57], [22 + sw * 0.8, 54 - fl]], x => (x < 32 ? 1.1 : x < 42 ? 0.95 : 0.8));
      line([[33, 40], [30 + sw * 0.6, 54]], 0.35, 0.3);
      line([[40, 40], [43 + sw * 0.6, 54]], 0.35, 0.2);
      for (let x = 27; x <= 46; x += 4) E(x + sw * 0.7, 52, 0.8, 0.8, 0);
    });
    // 腰紐とリボン
    part(() => { R(26, 35, 21, 3, 0.85); });
    part(() => { line([[42, 37], [43 + sw * 0.4, 47]], 1, 1); });
    part(() => { line([[43, 37], [47 + sw * 0.5, 45]], 1, 0.85); });
    part(() => { E(39, 36, 2.6, 2, [0.6, 1.2]); });
    part(() => { E(46, 36, 2.6, 2, [0.6, 1.2]); });
    part(() => { E(42.5, 36, 1.8, 2, 1); });
    // 首飾り
    line([[32, 16], [36, 19.5], [40, 16]], 0.3, 0);
    E(36, 20.5, 2.1, 2.1, 0);
    E(36, 20.5, 1.1, 1.1, 1);
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 10) spark([10, 62, 15][k], [42, 40, 9][k], s > 2 && s < 7 ? 2 : 1);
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
return dirndl_dress_mono;
}
]);
