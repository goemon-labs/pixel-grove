window.pixelBatch("4761-mono",[
function(){
const cartesian_diver_mono = (() => {
  // 浮沈子　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = 1.5, K = 2.25;
  // ---- 1bit toolkit（黒白のみ・4x4/8x8 ディザ・太い主線） ----
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const NN = S * S;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round, abs = Math.abs;
  const max = Math.max, min = Math.min, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;

  // 0=透明 1=黒 2=白
  const base = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  const HX = px => (px - OX) / K, HY = py => (py - OY) / K;
  const DX = x => OX + x * K, DY = y => OY + y * K;

  // paint: 数値(明るさ 0黒..1白) または (x, y, px, py) => 明るさ | null
  function plot(px, py, paint) {
    if (px < 0 || py < 0 || px >= S || py >= S) return;
    const v = typeof paint === "function" ? paint(HX(px), HY(py), px, py) : paint;
    if (v === null || v === undefined) return;
    g[py * S + px] = v > TH[(py & 7) * 8 + (px & 7)] ? 2 : 1;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
    if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function span(py, xa, xb, paint) {
    const a = max(0, ceil(DX(xa))), b = min(S - 1, floor(DX(xb)));
    for (let px = a; px <= b; px++) plot(px, py, paint);
  }
  function rect(x, y, w, h, paint) {
    const a = max(0, rnd(DX(x - 0.5))), b = min(S, rnd(DX(x + w - 0.5)));
    const c = max(0, rnd(DY(y - 0.5))), d = min(S, rnd(DY(y + h - 0.5)));
    for (let py = c; py < d; py++) for (let px = a; px < b; px++) plot(px, py, paint);
  }
  function ell(cx, cy, rx, ry, paint) {
    if (rx <= 0 || ry <= 0) return;
    const a = max(0, ceil(DY(cy - ry))), b = min(S - 1, floor(DY(cy + ry)));
    for (let py = a; py <= b; py++) {
      const n = (HY(py) - cy) / ry, w = rx * sqrt(max(0, 1 - n * n));
      span(py, cx - w, cx + w, paint);
    }
  }
  function poly(p, paint) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const a = max(0, ceil(DY(lo))), b = min(S - 1, floor(DY(hi)));
    for (let py = a; py <= b; py++) {
      const y = HY(py) + 0.001, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], paint);
    }
  }
  // 太さのある線（半径は 68 座標系）
  function seg(x0, y0, x1, y1, r0, r1, paint) {
    const R = max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = max(0, ceil(DX(min(x0, x1) - R))), b = min(S - 1, floor(DX(max(x0, x1) + R)));
    const c = max(0, ceil(DY(min(y0, y1) - R))), d = min(S - 1, floor(DY(max(y0, y1) + R)));
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = HX(px), y = HY(py);
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const ex = x - x0 - t * ddx, ey = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) plot(px, py, paint);
    }
  }
  // 彫り線。w は実ピクセル幅
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const X0 = DX(x0), Y0 = DY(y0), X1 = DX(x1), Y1 = DY(y1);
    const n = ceil(max(abs(X1 - X0), abs(Y1 - Y0))) || 1;
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = rnd(X0 + (X1 - X0) * k / n - o), y = rnd(Y0 + (Y1 - Y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, v);
    }
  }
  function curve(pts, v, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], v, w);
  }
  // 丸い点（半径は実ピクセル）
  function dot(x, y, v, r) {
    r = r || 1.5;
    const X = rnd(DX(x)), Y = rnd(DY(y)), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) plot(X + i, Y + j, v);
  }
  // 明るさ関数
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = clamp((x - x0) / (x1 - x0), 0, 1);
      const k = u < 0.3 ? 0.55 + u * 1.5 : 1 - (u - 0.3) * 1.43;
      return lo + (hi - lo) * clamp(k, 0, 1);
    };
  }
  function lin(y0, y1, top, bot) {
    return (x, y) => top + (bot - top) * clamp((y - y0) / (y1 - y0 || 1), 0, 1);
  }
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 部品を別レイヤーに描き、黒の主線（太さ ow px）を付けて重ねる。ew は主線の色
  function part(fn, ow, ec) {
    const under = g, layer = pool[depth++];
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    layer.fill(0); g = layer; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = under; depth--;
    const r = ow === undefined ? 2 : ow, col = ec || 1;
    const n = ceil(r), rr = r * r + 0.5;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (r <= 0) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
        if (j * j + k * k > rr) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!layer[q] && under[q]) under[q] = col;
      }
    }
    bx0 = min(sx0, bx0); by0 = min(sy0, by0); bx1 = max(sx1, bx1); by1 = max(sy1, by1);
  }
  // 最前面の光（黒ふちの白い星）
  function sparkle(x, y, r) {
    if (r >= 1) post.push([0, rnd(DX(x)), rnd(DY(y)), rnd(r * 2.2)]);
  }
  // 最前面の小粒（黒ふちの白丸）。r は実ピクセル
  function bead(x, y, r) { post.push([1, rnd(DX(x)), rnd(DY(y)), r || 2]); }
  function put(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) base[Y * S + X] = v; }
  function flush() {
    // 外周の主線
    const out = pool[0];
    out.set(base);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!base[i]) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && base[i - 1] && base[i + 1] && base[i - S] && base[i + S]) continue;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
        if (j * j + k * k > 5) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!base[q]) out[q] = 1;
      }
    }
    base.set(out);
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const pts = [[0, 0]];
        for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
        if (r > 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
        for (const [a, b] of pts) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) put(X + a + k, Y + b + j, 1);
        for (const [a, b] of pts) put(X + a, Y + b, 2);
      } else {
        const n = ceil(r) + 1;
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = sqrt(i * i + j * j);
          if (d <= r + 1.2) put(X + i, Y + j, d <= r ? 2 : 1);
        }
      }
    }
    for (let i = 0; i < NN; i++) px32[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const u = (t + 0.05) % 1;
    const sq = ease(u, 0.1, 0.25) - ease(u, 0.58, 0.72);
    const sink = ease(u, 0.2, 0.52) - ease(u, 0.66, 0.96);
    const w = y => y > 24 && y < 58 ? sq * 3.5 * sin((y - 24) / 34 * Math.PI) : 0;
    // ボトルの片側の輪郭
    const half = y => {
      const neck = y < 22 ? 7 - (y - 14) * 0.875 : 0;
      const round = y > 58 ? (y - 58) * (y - 58) * 0.3 : 0;
      return 14 - w(y) - neck - round;
    };
    part(() => {
      const pts = [];
      for (let y = 14; y <= 62; y += 1) pts.push([34 + half(y), y]);
      for (let y = 62; y >= 14; y -= 1) pts.push([34 - half(y), y]);
      poly(pts, (x, y) => {
        const h = half(y), v = (x - 34 + h) / (2 * h);
        if (v < 0.07 || v > 0.93) return 0.1;
        if (y < 19.5) return 0.97;
        if (y < 21) return 0.3;
        return v < 0.3 ? 0.88 : v < 0.72 ? (y > 46 ? 0.58 : 0.74) : 0.45;
      });
      for (let y = 26; y < 55; y += 1) { line(23 + w(y), y, 23 + w(y), y + 1, 1, 3); if (y < 40) dot(25.4 + w(y), y, 1, 0.8); }
      curve([[25, 59], [34, 60.5], [43, 59]], 1, 2);
    }, 2.5);
    part(() => { rect(27, 6, 15, 8, cyl(27, 42, 0.05, 0.7)); for (let x = 29; x < 41; x += 3) line(x, 8, x, 12.5, 0, 2); line(27, 6.3, 41, 6.3, 1, 2); });
    part(() => rect(26, 13, 17, 3, cyl(26, 43, 0.5, 1.3)));
    // 浮沈子
    const y = 27 + sink * 24 + sin(t * TAU * 3) * (1 - sq);
    const x = 34 + sin(t * TAU * 2);
    part(() => {
      ell(x, y - 2, 6.2, 6.2, sph(x, y - 2, 6.2, 6.2, 0, 0.65));
      seg(x - 3, y + 4, x - 5, y + 9, 1.8, 1.8, 0.12);
      seg(x + 3, y + 4, x + 5, y + 9, 1.8, 1.8, 0.12);
      rect(x - 4, y + 2, 9, 5, cyl(x - 4, x + 5, 0.02, 0.5));
      seg(x - 4, y + 3, x - 8, y + 1 - sink * 2, 1.4, 1.4, 0.2);
      seg(x + 4, y + 3, x + 8, y + 1 - sink * 2, 1.4, 1.4, 0.12);
    }, 2.5, 1);
    part(() => { ell(x, y - 2, 4, 3.5, 1); }, 1.5);
    for (const d of [-1.5, 1.7]) { ell(x + d, y - 2, 0.9, 1.3, 0); }
    // 泡
    for (let i = 0; i < 6; i++) {
      const q = (t * 2 + i / 6) % 1;
      const bx = 27 + (i * 7) % 16 + sin(q * 9 + i), by = 57 - q * 36;
      bead(bx, by, i % 2 ? 1 : 2);
    }
    // 押す指
    for (const d of [-1, 1]) {
      const tip = 34 + d * (20 - sq * 7);
      part(() => {
        seg(tip, 41, tip + d * 5, 43, 3.6, 4, sph(tip + d * 2, 41, 8, 5, 0.65, 1.3));
        seg(tip + d * 3, 48, tip + d * 5, 49, 3, 3.2, 0.72);
      }, 2.5);
      part(() => ell(tip - d * 0.5, 40.5, 2, 1.8, 1), 1.4);
    }
    if (sq > 0.3 && sq < 0.99) for (const d of [-1, 1]) { line(34 + d * 22, 31, 34 + d * 26, 27, 0, 3); line(34 + d * 23, 52, 34 + d * 27, 56, 0, 3); }
    sparkle(25, 29, max(0, sin(t * TAU) * 3));
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base; depth = 0;
    const f = ((floor(frame) % N) + N) % N;
    scene(f / N);
    flush();
    return canvas;
  };
})();
return cartesian_diver_mono;
},
function(){
const neck_collar_mono = (() => {
  // 頸椎カラー　1bit 12fps 48コマ
  const N = 48;
  const OX = 0, OY = 4, K = 2.25;
  // ---- 1bit toolkit（黒白のみ・4x4/8x8 ディザ・太い主線） ----
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const NN = S * S;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round, abs = Math.abs;
  const max = Math.max, min = Math.min, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;

  // 0=透明 1=黒 2=白
  const base = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  const HX = px => (px - OX) / K, HY = py => (py - OY) / K;
  const DX = x => OX + x * K, DY = y => OY + y * K;

  // paint: 数値(明るさ 0黒..1白) または (x, y, px, py) => 明るさ | null
  function plot(px, py, paint) {
    if (px < 0 || py < 0 || px >= S || py >= S) return;
    const v = typeof paint === "function" ? paint(HX(px), HY(py), px, py) : paint;
    if (v === null || v === undefined) return;
    g[py * S + px] = v > TH[(py & 7) * 8 + (px & 7)] ? 2 : 1;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
    if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function span(py, xa, xb, paint) {
    const a = max(0, ceil(DX(xa))), b = min(S - 1, floor(DX(xb)));
    for (let px = a; px <= b; px++) plot(px, py, paint);
  }
  function rect(x, y, w, h, paint) {
    const a = max(0, rnd(DX(x - 0.5))), b = min(S, rnd(DX(x + w - 0.5)));
    const c = max(0, rnd(DY(y - 0.5))), d = min(S, rnd(DY(y + h - 0.5)));
    for (let py = c; py < d; py++) for (let px = a; px < b; px++) plot(px, py, paint);
  }
  function ell(cx, cy, rx, ry, paint) {
    if (rx <= 0 || ry <= 0) return;
    const a = max(0, ceil(DY(cy - ry))), b = min(S - 1, floor(DY(cy + ry)));
    for (let py = a; py <= b; py++) {
      const n = (HY(py) - cy) / ry, w = rx * sqrt(max(0, 1 - n * n));
      span(py, cx - w, cx + w, paint);
    }
  }
  function poly(p, paint) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const a = max(0, ceil(DY(lo))), b = min(S - 1, floor(DY(hi)));
    for (let py = a; py <= b; py++) {
      const y = HY(py) + 0.001, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], paint);
    }
  }
  // 太さのある線（半径は 68 座標系）
  function seg(x0, y0, x1, y1, r0, r1, paint) {
    const R = max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = max(0, ceil(DX(min(x0, x1) - R))), b = min(S - 1, floor(DX(max(x0, x1) + R)));
    const c = max(0, ceil(DY(min(y0, y1) - R))), d = min(S - 1, floor(DY(max(y0, y1) + R)));
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = HX(px), y = HY(py);
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const ex = x - x0 - t * ddx, ey = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) plot(px, py, paint);
    }
  }
  // 彫り線。w は実ピクセル幅
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const X0 = DX(x0), Y0 = DY(y0), X1 = DX(x1), Y1 = DY(y1);
    const n = ceil(max(abs(X1 - X0), abs(Y1 - Y0))) || 1;
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = rnd(X0 + (X1 - X0) * k / n - o), y = rnd(Y0 + (Y1 - Y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, v);
    }
  }
  function curve(pts, v, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], v, w);
  }
  // 丸い点（半径は実ピクセル）
  function dot(x, y, v, r) {
    r = r || 1.5;
    const X = rnd(DX(x)), Y = rnd(DY(y)), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) plot(X + i, Y + j, v);
  }
  // 明るさ関数
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = clamp((x - x0) / (x1 - x0), 0, 1);
      const k = u < 0.3 ? 0.55 + u * 1.5 : 1 - (u - 0.3) * 1.43;
      return lo + (hi - lo) * clamp(k, 0, 1);
    };
  }
  function lin(y0, y1, top, bot) {
    return (x, y) => top + (bot - top) * clamp((y - y0) / (y1 - y0 || 1), 0, 1);
  }
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 部品を別レイヤーに描き、黒の主線（太さ ow px）を付けて重ねる。ew は主線の色
  function part(fn, ow, ec) {
    const under = g, layer = pool[depth++];
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    layer.fill(0); g = layer; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = under; depth--;
    const r = ow === undefined ? 2 : ow, col = ec || 1;
    const n = ceil(r), rr = r * r + 0.5;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (r <= 0) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
        if (j * j + k * k > rr) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!layer[q] && under[q]) under[q] = col;
      }
    }
    bx0 = min(sx0, bx0); by0 = min(sy0, by0); bx1 = max(sx1, bx1); by1 = max(sy1, by1);
  }
  // 最前面の光（黒ふちの白い星）
  function sparkle(x, y, r) {
    if (r >= 1) post.push([0, rnd(DX(x)), rnd(DY(y)), rnd(r * 2.2)]);
  }
  // 最前面の小粒（黒ふちの白丸）。r は実ピクセル
  function bead(x, y, r) { post.push([1, rnd(DX(x)), rnd(DY(y)), r || 2]); }
  function put(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) base[Y * S + X] = v; }
  function flush() {
    // 外周の主線
    const out = pool[0];
    out.set(base);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!base[i]) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && base[i - 1] && base[i + 1] && base[i - S] && base[i + S]) continue;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
        if (j * j + k * k > 5) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!base[q]) out[q] = 1;
      }
    }
    base.set(out);
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const pts = [[0, 0]];
        for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
        if (r > 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
        for (const [a, b] of pts) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) put(X + a + k, Y + b + j, 1);
        for (const [a, b] of pts) put(X + a, Y + b, 2);
      } else {
        const n = ceil(r) + 1;
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = sqrt(i * i + j * j);
          if (d <= r + 1.2) put(X + i, Y + j, d <= r ? 2 : 1);
        }
      }
    }
    for (let i = 0; i < NN; i++) px32[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const u = (t + 0.6) % 1;
    const close = ease(u, 0.12, 0.45) - ease(u, 0.86, 0.99);
    const ok = u > 0.47 && u < 0.86;
    const bob = sin(t * TAU);
    // 後ろ側の内面（中央は首を通す穴）
    part(() => {
      const hole = (x, y) => ((x - 34) / 17) ** 2 + ((y - 27 - bob) / 6.5) ** 2 <= 1;
      ell(34, 26 + bob, 25, 11, (x, y) => hole(x, y) ? null : hole(x, y - 3) ? 0.2 : hole(x, y - 4) || hole(x, y + 2) ? 1 : x < 30 ? 0.88 : x < 46 ? 0.7 : 0.45);
    }, 2.5);
    // 前面のクッション
    part(() => {
      const mid = x => abs(x - 34) < 9 ? cos((x - 34) / 9 * Math.PI / 2) : 0;
      const top = x => 26 + bob + 11 * sqrt(max(0, 1 - ((x - 34) / 25) ** 2)) - 1 - 5 * mid(x);
      const bot = x => top(x) + 16 + 5 * mid(x);
      const pts = [];
      for (let x = 9; x <= 59; x += 1) pts.push([x, top(x)]);
      for (let x = 59; x >= 9; x -= 1) pts.push([x, bot(x)]);
      poly(pts, (x, y) => {
        const v = (x - 9) / 50;
        if (y - top(x) < 2) return 1;
        if (bot(x) - y < 3) return 0.35;
        return v < 0.12 ? 0.75 : v < 0.35 ? 1 : v < 0.72 ? 0.88 : v < 0.9 ? 0.65 : 0.45;
      });
      for (let x = 12; x < 58; x += 2.5) { dot(x, top(x) + 4, 0, 1); dot(x, top(x) + 13, 0, 1); }
    }, 2.5);
    // 通気穴
    for (const x of [17, 23]) part(() => { ell(x, 43 + bob, 2.1, 2.9, 0.05); ell(x, 44 + bob, 1.2, 1.5, 0.4); }, 1.6);
    // 面ファスナー土台
    part(() => {
      rect(37, 38 + bob, 14, 10, (x, y, px, py) => ((px >> 1) + (py >> 1)) % 2 ? 0.1 : 0.75);
    });
    // 帯
    const ex = 62 - close * 24, lift = (1 - close) * 9;
    part(() => {
      poly([[58, 35 + bob], [ex, 39 + bob - lift], [ex, 49 + bob - lift], [58, 46 + bob]], lin(36 + bob - lift, 48 + bob, 0.55, 0.15));
      line(ex + 3, 41 + bob - lift, 56, 38 + bob, 1, 1);
      line(ex + 3, 47 + bob - lift, 56, 44 + bob, 0, 2);
    }, 2.5);
    part(() => { rect(ex - 2, 39 + bob - lift, 6, 11, 0.3); line(ex - 2, 39.3 + bob - lift, ex + 3, 39.3 + bob - lift, 1, 2); for (let y = 41; y < 49; y += 2) { dot(ex - 0.3, y + bob - lift, 1, 1.2); dot(ex + 2, y + bob - lift, 1, 1.2); } });
    // 確認の光
    if (ok) {
      const s = ease(u, 0.47, 0.56);
      part(() => ell(34, 11, 8 * s, 8 * s, sph(34, 11, 8, 8, 0, 0.45)), 2.5);
      if (s > 0.8) curve([[30, 11.5], [33, 14.5], [39, 8.5]], 1, 4);
      const r = 10 + ((u * 6) % 1) * 3;
      for (let a = 0; a < 8; a++) bead(34 + cos(a / 8 * TAU) * r * 1.2, 11 + sin(a / 8 * TAU) * r * 0.8, 1.6);
      sparkle(ex + 2, 37, u < 0.6 ? 3 : 0);
    } else {
      part(() => ell(34, 11, 4.2, 4.2, sph(34, 11, 4.2, 4.2, 0.35, 1.15)), 2.5);
    }
    sparkle(12, 36, max(0, sin(t * TAU * 2) * 2));
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base; depth = 0;
    const f = ((floor(frame) % N) + N) % N;
    scene(f / N);
    flush();
    return canvas;
  };
})();
return neck_collar_mono;
},
function(){
const bronchial_tree_mono = (() => {
  // 気管支の樹　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = 7, K = 2.25;
  // ---- 1bit toolkit（黒白のみ・4x4/8x8 ディザ・太い主線） ----
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const NN = S * S;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round, abs = Math.abs;
  const max = Math.max, min = Math.min, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;

  // 0=透明 1=黒 2=白
  const base = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  const HX = px => (px - OX) / K, HY = py => (py - OY) / K;
  const DX = x => OX + x * K, DY = y => OY + y * K;

  // paint: 数値(明るさ 0黒..1白) または (x, y, px, py) => 明るさ | null
  function plot(px, py, paint) {
    if (px < 0 || py < 0 || px >= S || py >= S) return;
    const v = typeof paint === "function" ? paint(HX(px), HY(py), px, py) : paint;
    if (v === null || v === undefined) return;
    g[py * S + px] = v > TH[(py & 7) * 8 + (px & 7)] ? 2 : 1;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
    if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function span(py, xa, xb, paint) {
    const a = max(0, ceil(DX(xa))), b = min(S - 1, floor(DX(xb)));
    for (let px = a; px <= b; px++) plot(px, py, paint);
  }
  function rect(x, y, w, h, paint) {
    const a = max(0, rnd(DX(x - 0.5))), b = min(S, rnd(DX(x + w - 0.5)));
    const c = max(0, rnd(DY(y - 0.5))), d = min(S, rnd(DY(y + h - 0.5)));
    for (let py = c; py < d; py++) for (let px = a; px < b; px++) plot(px, py, paint);
  }
  function ell(cx, cy, rx, ry, paint) {
    if (rx <= 0 || ry <= 0) return;
    const a = max(0, ceil(DY(cy - ry))), b = min(S - 1, floor(DY(cy + ry)));
    for (let py = a; py <= b; py++) {
      const n = (HY(py) - cy) / ry, w = rx * sqrt(max(0, 1 - n * n));
      span(py, cx - w, cx + w, paint);
    }
  }
  function poly(p, paint) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const a = max(0, ceil(DY(lo))), b = min(S - 1, floor(DY(hi)));
    for (let py = a; py <= b; py++) {
      const y = HY(py) + 0.001, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], paint);
    }
  }
  // 太さのある線（半径は 68 座標系）
  function seg(x0, y0, x1, y1, r0, r1, paint) {
    const R = max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = max(0, ceil(DX(min(x0, x1) - R))), b = min(S - 1, floor(DX(max(x0, x1) + R)));
    const c = max(0, ceil(DY(min(y0, y1) - R))), d = min(S - 1, floor(DY(max(y0, y1) + R)));
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = HX(px), y = HY(py);
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const ex = x - x0 - t * ddx, ey = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) plot(px, py, paint);
    }
  }
  // 彫り線。w は実ピクセル幅
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const X0 = DX(x0), Y0 = DY(y0), X1 = DX(x1), Y1 = DY(y1);
    const n = ceil(max(abs(X1 - X0), abs(Y1 - Y0))) || 1;
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = rnd(X0 + (X1 - X0) * k / n - o), y = rnd(Y0 + (Y1 - Y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, v);
    }
  }
  function curve(pts, v, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], v, w);
  }
  // 丸い点（半径は実ピクセル）
  function dot(x, y, v, r) {
    r = r || 1.5;
    const X = rnd(DX(x)), Y = rnd(DY(y)), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) plot(X + i, Y + j, v);
  }
  // 明るさ関数
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = clamp((x - x0) / (x1 - x0), 0, 1);
      const k = u < 0.3 ? 0.55 + u * 1.5 : 1 - (u - 0.3) * 1.43;
      return lo + (hi - lo) * clamp(k, 0, 1);
    };
  }
  function lin(y0, y1, top, bot) {
    return (x, y) => top + (bot - top) * clamp((y - y0) / (y1 - y0 || 1), 0, 1);
  }
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 部品を別レイヤーに描き、黒の主線（太さ ow px）を付けて重ねる。ew は主線の色
  function part(fn, ow, ec) {
    const under = g, layer = pool[depth++];
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    layer.fill(0); g = layer; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = under; depth--;
    const r = ow === undefined ? 2 : ow, col = ec || 1;
    const n = ceil(r), rr = r * r + 0.5;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (r <= 0) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
        if (j * j + k * k > rr) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!layer[q] && under[q]) under[q] = col;
      }
    }
    bx0 = min(sx0, bx0); by0 = min(sy0, by0); bx1 = max(sx1, bx1); by1 = max(sy1, by1);
  }
  // 最前面の光（黒ふちの白い星）
  function sparkle(x, y, r) {
    if (r >= 1) post.push([0, rnd(DX(x)), rnd(DY(y)), rnd(r * 2.2)]);
  }
  // 最前面の小粒（黒ふちの白丸）。r は実ピクセル
  function bead(x, y, r) { post.push([1, rnd(DX(x)), rnd(DY(y)), r || 2]); }
  function put(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) base[Y * S + X] = v; }
  function flush() {
    // 外周の主線
    const out = pool[0];
    out.set(base);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!base[i]) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && base[i - 1] && base[i + 1] && base[i - S] && base[i + S]) continue;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
        if (j * j + k * k > 5) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!base[q]) out[q] = 1;
      }
    }
    base.set(out);
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const pts = [[0, 0]];
        for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
        if (r > 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
        for (const [a, b] of pts) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) put(X + a + k, Y + b + j, 1);
        for (const [a, b] of pts) put(X + a, Y + b, 2);
      } else {
        const n = ceil(r) + 1;
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = sqrt(i * i + j * j);
          if (d <= r + 1.2) put(X + i, Y + j, d <= r ? 2 : 1);
        }
      }
    }
    for (let i = 0; i < NN; i++) px32[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const tips = [], paths = [];
    const breathe = sin(t * TAU) * 0.6;
    const br = [];
    const grow = (x, y, a, len, w, depth, trail) => {
      const x1 = x + sin(a) * len, y1 = y + cos(a) * len;
      br.push([x, y, x1, y1, w]);
      const tr = trail.concat([[x1, y1]]);
      if (depth === 0) { tips.push([x1, y1]); paths.push(tr); return; }
      const s = depth === 3 ? 0.66 : depth === 2 ? 0.52 : 0.44;
      grow(x1, y1, a * 0.55 - s + breathe * 0.04, len * 0.86, w * 0.68, depth - 1, tr);
      grow(x1, y1, a * 0.55 + s - breathe * 0.04, len * 0.86, w * 0.68, depth - 1, tr);
    };
    for (const d of [-1, 1]) grow(34, 24, d * 0.85, 9.4 + breathe * 0.3, 4, 3, [[34, 6], [34, 24]]);
    // 枝（黒ふち＋白い管）
    part(() => {
      for (const [x0, y0, x1, y1, w] of br) seg(x0, y0, x1, y1, w, max(1.1, w * 0.75), 0.82);
      for (const [x0, y0, x1, y1, w] of br) if (w > 1.8) line(x0 + w * 0.45, y0, x1 + w * 0.35, y1, 0.3, 2);
    }, 2.5);
    // 気管と軟骨の輪
    part(() => {
      rect(29, 5, 11, 19, cyl(29, 40, 0.2, 0.75));
      poly([[29, 23], [40, 23], [37, 29], [34.5, 27], [31, 29]], 0.75);
      for (let y = 7; y < 23; y += 4) { rect(29, y, 11, 2, cyl(29, 40, 0.75, 1.35)); line(29, y + 1.7, 39.6, y + 1.7, 0, 1); }
    }, 2.5);
    // 枝先の肺胞
    for (const [x, y] of tips) {
      const r = 2.7 + breathe * 0.4;
      part(() => { ell(x, y, r, r, sph(x, y, r, r, 0.15, 1.2)); }, 1.6);
      dot(x - 1, y - 1, 1, 1.3);
    }
    // 空気の粒
    for (let i = 0; i < paths.length; i++) {
      if (i % 2 && i % 3) continue;
      const p = paths[i];
      const q = ((t * 2 + i * 0.137) % 1) * (p.length - 1);
      const s = floor(q), f = q - s;
      bead(p[s][0] + (p[s + 1][0] - p[s][0]) * f, p[s][1] + (p[s + 1][1] - p[s][1]) * f, 2);
    }
    for (let i = 0; i < 3; i++) {
      const q = (t * 3 + i / 3) % 1;
      bead(34 + (i - 1) * 3, 0.5 + q * 6, 1.4);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base; depth = 0;
    const f = ((floor(frame) % N) + N) % N;
    scene(f / N);
    flush();
    return canvas;
  };
})();
return bronchial_tree_mono;
},
function(){
const mud_dumpling_mono = (() => {
  // ぴかぴか泥団子　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = 2, K = 2.25;
  // ---- 1bit toolkit（黒白のみ・4x4/8x8 ディザ・太い主線） ----
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const NN = S * S;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round, abs = Math.abs;
  const max = Math.max, min = Math.min, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;

  // 0=透明 1=黒 2=白
  const base = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  const HX = px => (px - OX) / K, HY = py => (py - OY) / K;
  const DX = x => OX + x * K, DY = y => OY + y * K;

  // paint: 数値(明るさ 0黒..1白) または (x, y, px, py) => 明るさ | null
  function plot(px, py, paint) {
    if (px < 0 || py < 0 || px >= S || py >= S) return;
    const v = typeof paint === "function" ? paint(HX(px), HY(py), px, py) : paint;
    if (v === null || v === undefined) return;
    g[py * S + px] = v > TH[(py & 7) * 8 + (px & 7)] ? 2 : 1;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
    if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function span(py, xa, xb, paint) {
    const a = max(0, ceil(DX(xa))), b = min(S - 1, floor(DX(xb)));
    for (let px = a; px <= b; px++) plot(px, py, paint);
  }
  function rect(x, y, w, h, paint) {
    const a = max(0, rnd(DX(x - 0.5))), b = min(S, rnd(DX(x + w - 0.5)));
    const c = max(0, rnd(DY(y - 0.5))), d = min(S, rnd(DY(y + h - 0.5)));
    for (let py = c; py < d; py++) for (let px = a; px < b; px++) plot(px, py, paint);
  }
  function ell(cx, cy, rx, ry, paint) {
    if (rx <= 0 || ry <= 0) return;
    const a = max(0, ceil(DY(cy - ry))), b = min(S - 1, floor(DY(cy + ry)));
    for (let py = a; py <= b; py++) {
      const n = (HY(py) - cy) / ry, w = rx * sqrt(max(0, 1 - n * n));
      span(py, cx - w, cx + w, paint);
    }
  }
  function poly(p, paint) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const a = max(0, ceil(DY(lo))), b = min(S - 1, floor(DY(hi)));
    for (let py = a; py <= b; py++) {
      const y = HY(py) + 0.001, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], paint);
    }
  }
  // 太さのある線（半径は 68 座標系）
  function seg(x0, y0, x1, y1, r0, r1, paint) {
    const R = max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = max(0, ceil(DX(min(x0, x1) - R))), b = min(S - 1, floor(DX(max(x0, x1) + R)));
    const c = max(0, ceil(DY(min(y0, y1) - R))), d = min(S - 1, floor(DY(max(y0, y1) + R)));
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = HX(px), y = HY(py);
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const ex = x - x0 - t * ddx, ey = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) plot(px, py, paint);
    }
  }
  // 彫り線。w は実ピクセル幅
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const X0 = DX(x0), Y0 = DY(y0), X1 = DX(x1), Y1 = DY(y1);
    const n = ceil(max(abs(X1 - X0), abs(Y1 - Y0))) || 1;
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = rnd(X0 + (X1 - X0) * k / n - o), y = rnd(Y0 + (Y1 - Y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, v);
    }
  }
  function curve(pts, v, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], v, w);
  }
  // 丸い点（半径は実ピクセル）
  function dot(x, y, v, r) {
    r = r || 1.5;
    const X = rnd(DX(x)), Y = rnd(DY(y)), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) plot(X + i, Y + j, v);
  }
  // 明るさ関数
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = clamp((x - x0) / (x1 - x0), 0, 1);
      const k = u < 0.3 ? 0.55 + u * 1.5 : 1 - (u - 0.3) * 1.43;
      return lo + (hi - lo) * clamp(k, 0, 1);
    };
  }
  function lin(y0, y1, top, bot) {
    return (x, y) => top + (bot - top) * clamp((y - y0) / (y1 - y0 || 1), 0, 1);
  }
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 部品を別レイヤーに描き、黒の主線（太さ ow px）を付けて重ねる。ew は主線の色
  function part(fn, ow, ec) {
    const under = g, layer = pool[depth++];
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    layer.fill(0); g = layer; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = under; depth--;
    const r = ow === undefined ? 2 : ow, col = ec || 1;
    const n = ceil(r), rr = r * r + 0.5;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (r <= 0) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
        if (j * j + k * k > rr) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!layer[q] && under[q]) under[q] = col;
      }
    }
    bx0 = min(sx0, bx0); by0 = min(sy0, by0); bx1 = max(sx1, bx1); by1 = max(sy1, by1);
  }
  // 最前面の光（黒ふちの白い星）
  function sparkle(x, y, r) {
    if (r >= 1) post.push([0, rnd(DX(x)), rnd(DY(y)), rnd(r * 2.2)]);
  }
  // 最前面の小粒（黒ふちの白丸）。r は実ピクセル
  function bead(x, y, r) { post.push([1, rnd(DX(x)), rnd(DY(y)), r || 2]); }
  function put(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) base[Y * S + X] = v; }
  function flush() {
    // 外周の主線
    const out = pool[0];
    out.set(base);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!base[i]) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && base[i - 1] && base[i + 1] && base[i - S] && base[i + S]) continue;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
        if (j * j + k * k > 5) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!base[q]) out[q] = 1;
      }
    }
    base.set(out);
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const pts = [[0, 0]];
        for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
        if (r > 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
        for (const [a, b] of pts) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) put(X + a + k, Y + b + j, 1);
        for (const [a, b] of pts) put(X + a, Y + b, 2);
      } else {
        const n = ceil(r) + 1;
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = sqrt(i * i + j * j);
          if (d <= r + 1.2) put(X + i, Y + j, d <= r ? 2 : 1);
        }
      }
    }
    for (let i = 0; i < NN; i++) px32[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const bob = sin(t * TAU);
    // 葉
    part(() => {
      poly([[5, 52], [12, 45], [24, 42], [42, 43], [54, 46], [63, 43], [59, 52], [50, 59], [34, 62], [18, 60]], lin(43, 62, 0.82, 0.3));
      curve([[8, 52], [34, 55], [60, 46]], 1, 3);
      curve([[8, 53.5], [34, 56.6], [60, 47.5]], 0, 1);
      for (const [x, y, x2, y2] of [[18, 53, 12, 58], [18, 53, 14, 47], [28, 54, 24, 61], [42, 55, 46, 59.5], [50, 50, 56, 52], [42, 54, 46, 45]]) line(x, y, x2, y2, 0.05, 2);
    }, 2.5);
    part(() => ell(34, 52, 18, 4, 0.08), 0);
    // 泥団子
    part(() => {
      const cx = 34, cy = 31 + bob;
      ell(cx, cy, 22, 22, (x, y, px, py) => {
        const nx = (x - cx) / 22, ny = (y - cy) / 22;
        const d = nx * nx + ny * ny;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - d));
        if (d > 0.84 && ny > 0.4) return 0.35;
        const k = clamp((v + 0.05) * 0.62, 0, 0.6);
        return hash(px >> 1, py >> 1) > 0.95 ? k * 0.4 : k;
      });
      // 回る照り返し
      const a = -2.3 + sin(t * TAU) * 0.55;
      const hx = cx + cos(a) * 12, hy = cy + sin(a) * 12;
      ell(hx, hy, 6, 5, sph(hx, hy, 6, 5, 0.55, 1.15));
      ell(hx - 1, hy - 1, 3.5, 3, 1);
      dot(hx + 6.6, hy - 1, 1, 1.8); dot(hx + 5.5, hy + 4.5, 1, 1.2);
      for (let k = -9; k <= 9; k++) {
        const b = 0.9 + k * 0.06 + sin(t * TAU) * 0.15;
        dot(cx + cos(b) * 18.5, cy + sin(b) * 18.5, 1, abs(k) < 4 ? 1.8 : 0.8);
      }
    }, 2.8);
    sparkle(12, 15, max(0, sin(t * TAU * 2) * 4));
    sparkle(57, 20 + bob, max(0, sin(t * TAU * 2 + 2.5) * 3));
    sparkle(53, 8, max(0, sin(t * TAU * 2 + 4.5) * 2));
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base; depth = 0;
    const f = ((floor(frame) % N) + N) % N;
    scene(f / N);
    flush();
    return canvas;
  };
})();
return mud_dumpling_mono;
},
function(){
const steam_cleaner_mono = (() => {
  // スチームクリーナー　1bit 12fps 48コマ
  const N = 48;
  const OX = 2, OY = 2, K = 2.25;
  // ---- 1bit toolkit（黒白のみ・4x4/8x8 ディザ・太い主線） ----
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const NN = S * S;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round, abs = Math.abs;
  const max = Math.max, min = Math.min, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;

  // 0=透明 1=黒 2=白
  const base = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  const HX = px => (px - OX) / K, HY = py => (py - OY) / K;
  const DX = x => OX + x * K, DY = y => OY + y * K;

  // paint: 数値(明るさ 0黒..1白) または (x, y, px, py) => 明るさ | null
  function plot(px, py, paint) {
    if (px < 0 || py < 0 || px >= S || py >= S) return;
    const v = typeof paint === "function" ? paint(HX(px), HY(py), px, py) : paint;
    if (v === null || v === undefined) return;
    g[py * S + px] = v > TH[(py & 7) * 8 + (px & 7)] ? 2 : 1;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
    if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function span(py, xa, xb, paint) {
    const a = max(0, ceil(DX(xa))), b = min(S - 1, floor(DX(xb)));
    for (let px = a; px <= b; px++) plot(px, py, paint);
  }
  function rect(x, y, w, h, paint) {
    const a = max(0, rnd(DX(x - 0.5))), b = min(S, rnd(DX(x + w - 0.5)));
    const c = max(0, rnd(DY(y - 0.5))), d = min(S, rnd(DY(y + h - 0.5)));
    for (let py = c; py < d; py++) for (let px = a; px < b; px++) plot(px, py, paint);
  }
  function ell(cx, cy, rx, ry, paint) {
    if (rx <= 0 || ry <= 0) return;
    const a = max(0, ceil(DY(cy - ry))), b = min(S - 1, floor(DY(cy + ry)));
    for (let py = a; py <= b; py++) {
      const n = (HY(py) - cy) / ry, w = rx * sqrt(max(0, 1 - n * n));
      span(py, cx - w, cx + w, paint);
    }
  }
  function poly(p, paint) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const a = max(0, ceil(DY(lo))), b = min(S - 1, floor(DY(hi)));
    for (let py = a; py <= b; py++) {
      const y = HY(py) + 0.001, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], paint);
    }
  }
  // 太さのある線（半径は 68 座標系）
  function seg(x0, y0, x1, y1, r0, r1, paint) {
    const R = max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = max(0, ceil(DX(min(x0, x1) - R))), b = min(S - 1, floor(DX(max(x0, x1) + R)));
    const c = max(0, ceil(DY(min(y0, y1) - R))), d = min(S - 1, floor(DY(max(y0, y1) + R)));
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = HX(px), y = HY(py);
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const ex = x - x0 - t * ddx, ey = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) plot(px, py, paint);
    }
  }
  // 彫り線。w は実ピクセル幅
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const X0 = DX(x0), Y0 = DY(y0), X1 = DX(x1), Y1 = DY(y1);
    const n = ceil(max(abs(X1 - X0), abs(Y1 - Y0))) || 1;
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = rnd(X0 + (X1 - X0) * k / n - o), y = rnd(Y0 + (Y1 - Y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, v);
    }
  }
  function curve(pts, v, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], v, w);
  }
  // 丸い点（半径は実ピクセル）
  function dot(x, y, v, r) {
    r = r || 1.5;
    const X = rnd(DX(x)), Y = rnd(DY(y)), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) plot(X + i, Y + j, v);
  }
  // 明るさ関数
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = clamp((x - x0) / (x1 - x0), 0, 1);
      const k = u < 0.3 ? 0.55 + u * 1.5 : 1 - (u - 0.3) * 1.43;
      return lo + (hi - lo) * clamp(k, 0, 1);
    };
  }
  function lin(y0, y1, top, bot) {
    return (x, y) => top + (bot - top) * clamp((y - y0) / (y1 - y0 || 1), 0, 1);
  }
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 部品を別レイヤーに描き、黒の主線（太さ ow px）を付けて重ねる。ew は主線の色
  function part(fn, ow, ec) {
    const under = g, layer = pool[depth++];
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    layer.fill(0); g = layer; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = under; depth--;
    const r = ow === undefined ? 2 : ow, col = ec || 1;
    const n = ceil(r), rr = r * r + 0.5;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (r <= 0) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
        if (j * j + k * k > rr) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!layer[q] && under[q]) under[q] = col;
      }
    }
    bx0 = min(sx0, bx0); by0 = min(sy0, by0); bx1 = max(sx1, bx1); by1 = max(sy1, by1);
  }
  // 最前面の光（黒ふちの白い星）
  function sparkle(x, y, r) {
    if (r >= 1) post.push([0, rnd(DX(x)), rnd(DY(y)), rnd(r * 2.2)]);
  }
  // 最前面の小粒（黒ふちの白丸）。r は実ピクセル
  function bead(x, y, r) { post.push([1, rnd(DX(x)), rnd(DY(y)), r || 2]); }
  function put(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) base[Y * S + X] = v; }
  function flush() {
    // 外周の主線
    const out = pool[0];
    out.set(base);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!base[i]) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && base[i - 1] && base[i + 1] && base[i - S] && base[i + S]) continue;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
        if (j * j + k * k > 5) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!base[q]) out[q] = 1;
      }
    }
    base.set(out);
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const pts = [[0, 0]];
        for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
        if (r > 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
        for (const [a, b] of pts) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) put(X + a + k, Y + b + j, 1);
        for (const [a, b] of pts) put(X + a, Y + b, 2);
      } else {
        const n = ceil(r) + 1;
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = sqrt(i * i + j * j);
          if (d <= r + 1.2) put(X + i, Y + j, d <= r ? 2 : 1);
        }
      }
    }
    for (let i = 0; i < NN; i++) px32[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const push = sin(t * TAU) * 2;
    // ホース（蛇腹）
    part(() => {
      const pts = [[20, 27], [21, 16], [29, 9], [39, 11], [44, 19], [48 + push, 31]];
      for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.5, 2.5, 0.7);
      for (let i = 0; i + 1 < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const L = sqrt((x1 - x0) ** 2 + (y1 - y0) ** 2), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
        for (let d = 1; d < L; d += 2.4) {
          const x = x0 + (x1 - x0) * d / L, y = y0 + (y1 - y0) * d / L;
          line(x - nx * 2.2, y - ny * 2.2, x + nx * 2.2, y + ny * 2.2, 0, 1);
        }
      }
    }, 2.5);
    // 丸い水槽の本体
    part(() => {
      ell(20, 40, 15.2, 15.2, sph(20, 40, 15.2, 15.2, 0.15, 1.05));
      for (let x = 6; x <= 34; x += 0.4) {
        const y = 44 + 3 * sqrt(max(0, 1 - ((x - 20) / 15) ** 2));
        rect(x, y, 1, 2.4, x < 28 ? 1 : 0.7); dot(x, y - 0.3, 0, 1); dot(x, y + 2.3, 0, 1);
      }
      ell(13.5, 33, 2.6, 4, 1); dot(17.5, 29, 1, 1.3);
    }, 2.8);
    part(() => { rect(14, 23, 12, 5, cyl(14, 26, 0.2, 0.9)); rect(16, 21, 8, 3, 0.2); line(16, 21.3, 24, 21.3, 1, 1); }, 2.5);
    part(() => ell(23, 38, 4.6, 4.6, sph(23, 38, 4.6, 4.6, 0.75, 1.3)), 2.5);
    for (let k = 0; k < 8; k++) dot(23 + cos(k / 8 * TAU) * 3.4, 38 + sin(k / 8 * TAU) * 3.4, 0, 0.8);
    line(23, 38, 23 + cos(t * TAU) * 2.8, 38 + sin(t * TAU) * 2.8, 0, 2); dot(23, 38, 0, 1.8);
    for (const x of [11, 30]) part(() => { ell(x, 55, 5.6, 5.6, sph(x, 55, 5.6, 5.6, 0, 0.3)); ell(x, 55, 2.2, 2.2, 0.95); dot(x, 55, 0, 1.2); }, 2.5);
    // 柄と噴射ブラシ
    part(() => { seg(47 + push, 30, 50 + push, 45, 3, 3, (x, y) => x - 47 - push - (y - 30) * 0.2 < 0 ? 0.75 : 0.35); rect(46 + push, 34, 3, 4, 0); }, 2.5);
    part(() => {
      poly([[46 + push, 43], [54 + push, 43], [59 + push, 51], [42 + push, 51]], lin(43, 51, 1, 0.45));
      rect(42 + push, 51, 18, 3, 0.15); line(42 + push, 51.3, 59 + push, 51.3, 1, 1);
    }, 2.5);
    for (let x = 43; x <= 58; x += 3) part(() => { rect(x + push, 54, 2, 4, 0.85); rect(x + push, 57, 2, 1, 0); }, 1.6);
    // 蒸気
    for (let i = 0; i < 6; i++) {
      const q = (t * 3 + i / 6) % 1, d = i % 2 ? 1 : -1;
      const x = clamp(51 + push + d * (5 + q * 9) * (i % 2 ? 0.55 : 1.2), 7, 58), y = min(57 - q * (6 + (i % 3) * 7), 57);
      const rx = 2 + q * 2.6, ry = 2 + q * 2.2;
      part(() => ell(x, y, rx, ry, sph(x, y, rx, ry, 0.72, 1.4)), 1.6);
    }
    // 浮く汚れ
    for (let i = 0; i < 5; i++) {
      const q = (t * 2 + i / 5) % 1;
      const x = 38 + i * 5 + sin(q * 7 + i) * 2, y = 58 - q * 24;
      if (q < 0.8 && i !== 2) part(() => { ell(x + 0.5, y + 0.5, 1.2, 1.2, 0); }, 1.5, 2);
    }
    sparkle(56, 24, max(0, sin(t * TAU * 2) * 3));
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base; depth = 0;
    const f = ((floor(frame) % N) + N) % N;
    scene(f / N);
    flush();
    return canvas;
  };
})();
return steam_cleaner_mono;
},
function(){
const akashiso_juice_mono = (() => {
  // 赤じそジュース　1bit 12fps 48コマ
  const N = 48;
  const OX = 1, OY = 2, K = 2.25;
  // ---- 1bit toolkit（黒白のみ・4x4/8x8 ディザ・太い主線） ----
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const NN = S * S;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round, abs = Math.abs;
  const max = Math.max, min = Math.min, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;

  // 0=透明 1=黒 2=白
  const base = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  const HX = px => (px - OX) / K, HY = py => (py - OY) / K;
  const DX = x => OX + x * K, DY = y => OY + y * K;

  // paint: 数値(明るさ 0黒..1白) または (x, y, px, py) => 明るさ | null
  function plot(px, py, paint) {
    if (px < 0 || py < 0 || px >= S || py >= S) return;
    const v = typeof paint === "function" ? paint(HX(px), HY(py), px, py) : paint;
    if (v === null || v === undefined) return;
    g[py * S + px] = v > TH[(py & 7) * 8 + (px & 7)] ? 2 : 1;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
    if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function span(py, xa, xb, paint) {
    const a = max(0, ceil(DX(xa))), b = min(S - 1, floor(DX(xb)));
    for (let px = a; px <= b; px++) plot(px, py, paint);
  }
  function rect(x, y, w, h, paint) {
    const a = max(0, rnd(DX(x - 0.5))), b = min(S, rnd(DX(x + w - 0.5)));
    const c = max(0, rnd(DY(y - 0.5))), d = min(S, rnd(DY(y + h - 0.5)));
    for (let py = c; py < d; py++) for (let px = a; px < b; px++) plot(px, py, paint);
  }
  function ell(cx, cy, rx, ry, paint) {
    if (rx <= 0 || ry <= 0) return;
    const a = max(0, ceil(DY(cy - ry))), b = min(S - 1, floor(DY(cy + ry)));
    for (let py = a; py <= b; py++) {
      const n = (HY(py) - cy) / ry, w = rx * sqrt(max(0, 1 - n * n));
      span(py, cx - w, cx + w, paint);
    }
  }
  function poly(p, paint) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const a = max(0, ceil(DY(lo))), b = min(S - 1, floor(DY(hi)));
    for (let py = a; py <= b; py++) {
      const y = HY(py) + 0.001, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], paint);
    }
  }
  // 太さのある線（半径は 68 座標系）
  function seg(x0, y0, x1, y1, r0, r1, paint) {
    const R = max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = max(0, ceil(DX(min(x0, x1) - R))), b = min(S - 1, floor(DX(max(x0, x1) + R)));
    const c = max(0, ceil(DY(min(y0, y1) - R))), d = min(S - 1, floor(DY(max(y0, y1) + R)));
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = HX(px), y = HY(py);
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const ex = x - x0 - t * ddx, ey = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) plot(px, py, paint);
    }
  }
  // 彫り線。w は実ピクセル幅
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const X0 = DX(x0), Y0 = DY(y0), X1 = DX(x1), Y1 = DY(y1);
    const n = ceil(max(abs(X1 - X0), abs(Y1 - Y0))) || 1;
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = rnd(X0 + (X1 - X0) * k / n - o), y = rnd(Y0 + (Y1 - Y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, v);
    }
  }
  function curve(pts, v, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], v, w);
  }
  // 丸い点（半径は実ピクセル）
  function dot(x, y, v, r) {
    r = r || 1.5;
    const X = rnd(DX(x)), Y = rnd(DY(y)), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) plot(X + i, Y + j, v);
  }
  // 明るさ関数
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = clamp((x - x0) / (x1 - x0), 0, 1);
      const k = u < 0.3 ? 0.55 + u * 1.5 : 1 - (u - 0.3) * 1.43;
      return lo + (hi - lo) * clamp(k, 0, 1);
    };
  }
  function lin(y0, y1, top, bot) {
    return (x, y) => top + (bot - top) * clamp((y - y0) / (y1 - y0 || 1), 0, 1);
  }
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 部品を別レイヤーに描き、黒の主線（太さ ow px）を付けて重ねる。ew は主線の色
  function part(fn, ow, ec) {
    const under = g, layer = pool[depth++];
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    layer.fill(0); g = layer; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = under; depth--;
    const r = ow === undefined ? 2 : ow, col = ec || 1;
    const n = ceil(r), rr = r * r + 0.5;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (r <= 0) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
        if (j * j + k * k > rr) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!layer[q] && under[q]) under[q] = col;
      }
    }
    bx0 = min(sx0, bx0); by0 = min(sy0, by0); bx1 = max(sx1, bx1); by1 = max(sy1, by1);
  }
  // 最前面の光（黒ふちの白い星）
  function sparkle(x, y, r) {
    if (r >= 1) post.push([0, rnd(DX(x)), rnd(DY(y)), rnd(r * 2.2)]);
  }
  // 最前面の小粒（黒ふちの白丸）。r は実ピクセル
  function bead(x, y, r) { post.push([1, rnd(DX(x)), rnd(DY(y)), r || 2]); }
  function put(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) base[Y * S + X] = v; }
  function flush() {
    // 外周の主線
    const out = pool[0];
    out.set(base);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!base[i]) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && base[i - 1] && base[i + 1] && base[i - S] && base[i + S]) continue;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
        if (j * j + k * k > 5) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!base[q]) out[q] = 1;
      }
    }
    base.set(out);
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const pts = [[0, 0]];
        for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
        if (r > 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
        for (const [a, b] of pts) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) put(X + a + k, Y + b + j, 1);
        for (const [a, b] of pts) put(X + a, Y + b, 2);
      } else {
        const n = ceil(r) + 1;
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = sqrt(i * i + j * j);
          if (d <= r + 1.2) put(X + i, Y + j, d <= r ? 2 : 1);
        }
      }
    }
    for (let i = 0; i < NN; i++) px32[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const roll = sin(t * TAU);
    const half = y => 17 - (y - 15) * 0.1;
    // ガラスと赤紫の液
    part(() => {
      poly([[32 - half(15), 15], [32 + half(15), 15], [32 + half(59), 59], [32 - half(59), 59]], (x, y) => {
        const h = half(y), v = (x - 32 + h) / (h * 2);
        const surf = 22 + sin(x * 0.4 + t * TAU) * 0.8;
        if (v < 0.05 || v > 0.95) return 1;
        if (y < surf) return v < 0.3 ? 1 : 0.9;
        if (y > 55) return v < 0.15 ? 0.9 : v > 0.8 ? 0.55 : 0.82;
        return v < 0.1 ? 0.55 : v < 0.28 ? 0.45 : v < 0.68 ? (y > 44 ? 0.2 : 0.34) : v < 0.9 ? 0.2 : 0.08;
      });
      const pts = [];
      for (let x = 16; x <= 48; x += 2) pts.push([x, 22 + sin(x * 0.4 + t * TAU) * 0.8]);
      curve(pts, 1, 4);
      curve(pts.map(p => [p[0], p[1] + 1.8]), 0, 1);
      line(16, 55.5, 48, 55.5, 0, 1);
    }, 2.8);
    // 氷
    const ice = (cx, cy, r, a) => {
      const p = [0, 1, 2, 3].map(k => [cx + cos(a + k * TAU / 4) * r, cy + sin(a + k * TAU / 4) * r]);
      part(() => {
        poly(p, 0.72);
        poly([p[0], p[1], [cx, cy]], 0.5); poly([p[2], p[3], [cx, cy]], 1);
        line(p[2][0], p[2][1], p[3][0], p[3][1], 1, 2);
        line(cx, cy, p[1][0], p[1][1], 1, 1);
        dot(cx - 2, cy - 2, 1, 1.8); dot(cx - 0.6, cy - 2.4, 1, 1.2);
      }, 2);
    };
    ice(25, 29 + roll, 8, 0.5 + roll * 0.35);
    ice(40, 33 - roll, 8, 1.1 + roll * 0.3);
    ice(30, 43 + cos(t * TAU), 7, 0.2 - roll * 0.3);
    // つやと泡
    line(19.5, 26, 19.5, 40, 1, 3); line(20.5, 41, 20.5, 52, 1, 2);
    for (let i = 0; i < 5; i++) {
      const q = (t * 2 + i / 5) % 1;
      const x = 22 + (i * 9) % 22 + sin(q * 8), y = 53 - q * 27;
      dot(x, y, 1, 2.2); dot(x, y, 0, 0.6);
    }
    // ストロー
    part(() => { seg(36, 24, 27, 6, 1.7, 1.7, 0.98); for (let k = 2; k < 17; k += 4) line(35 - k * 0.5, 24.5 - k, 37.2 - k * 0.5, 23.2 - k, 0, 3); }, 2.5);
    // 縁のしそ葉
    const sw = sin(t * TAU);
    part(() => {
      const pts = [[43, 18], [42, 13], [45, 13], [45, 9], [49, 10], [52, 6], [54, 9], [60, 7 + sw], [59, 11], [63, 13 + sw], [59, 15], [61, 19], [56, 18], [55, 22], [51, 20], [48, 22], [47, 19]];
      poly(pts, lin(6, 22, 0.28, 0.06));
      line(44, 18, 58, 10 + sw, 1, 2);
      for (const [a, b, c, d] of [[48, 16, 48, 11], [52, 14, 53, 10], [50, 16, 55, 18], [54, 13, 59, 14]]) line(a, b, c, d, 1, 1);
    }, 2.8);
    // 水滴
    for (let i = 0; i < 4; i++) {
      const q = (t * (i % 2 + 1) + i * 0.27) % 1;
      const x = [18, 44, 23, 39][i], y = 27 + i * 3 + q * q * 20;
      bead(x, y + 1.6, 2.2); bead(x, y, 1);
    }
    sparkle(43, 27, max(0, sin(t * TAU * 2) * 3));
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base; depth = 0;
    const f = ((floor(frame) % N) + N) % N;
    scene(f / N);
    flush();
    return canvas;
  };
})();
return akashiso_juice_mono;
},
function(){
const heraldic_banner_mono = (() => {
  // 獅子紋章の吊り旗　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = 6, K = 2.25;
  // ---- 1bit toolkit（黒白のみ・4x4/8x8 ディザ・太い主線） ----
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const NN = S * S;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round, abs = Math.abs;
  const max = Math.max, min = Math.min, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;

  // 0=透明 1=黒 2=白
  const base = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  const HX = px => (px - OX) / K, HY = py => (py - OY) / K;
  const DX = x => OX + x * K, DY = y => OY + y * K;

  // paint: 数値(明るさ 0黒..1白) または (x, y, px, py) => 明るさ | null
  function plot(px, py, paint) {
    if (px < 0 || py < 0 || px >= S || py >= S) return;
    const v = typeof paint === "function" ? paint(HX(px), HY(py), px, py) : paint;
    if (v === null || v === undefined) return;
    g[py * S + px] = v > TH[(py & 7) * 8 + (px & 7)] ? 2 : 1;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
    if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function span(py, xa, xb, paint) {
    const a = max(0, ceil(DX(xa))), b = min(S - 1, floor(DX(xb)));
    for (let px = a; px <= b; px++) plot(px, py, paint);
  }
  function rect(x, y, w, h, paint) {
    const a = max(0, rnd(DX(x - 0.5))), b = min(S, rnd(DX(x + w - 0.5)));
    const c = max(0, rnd(DY(y - 0.5))), d = min(S, rnd(DY(y + h - 0.5)));
    for (let py = c; py < d; py++) for (let px = a; px < b; px++) plot(px, py, paint);
  }
  function ell(cx, cy, rx, ry, paint) {
    if (rx <= 0 || ry <= 0) return;
    const a = max(0, ceil(DY(cy - ry))), b = min(S - 1, floor(DY(cy + ry)));
    for (let py = a; py <= b; py++) {
      const n = (HY(py) - cy) / ry, w = rx * sqrt(max(0, 1 - n * n));
      span(py, cx - w, cx + w, paint);
    }
  }
  function poly(p, paint) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const a = max(0, ceil(DY(lo))), b = min(S - 1, floor(DY(hi)));
    for (let py = a; py <= b; py++) {
      const y = HY(py) + 0.001, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], paint);
    }
  }
  // 太さのある線（半径は 68 座標系）
  function seg(x0, y0, x1, y1, r0, r1, paint) {
    const R = max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = max(0, ceil(DX(min(x0, x1) - R))), b = min(S - 1, floor(DX(max(x0, x1) + R)));
    const c = max(0, ceil(DY(min(y0, y1) - R))), d = min(S - 1, floor(DY(max(y0, y1) + R)));
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = HX(px), y = HY(py);
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const ex = x - x0 - t * ddx, ey = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) plot(px, py, paint);
    }
  }
  // 彫り線。w は実ピクセル幅
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const X0 = DX(x0), Y0 = DY(y0), X1 = DX(x1), Y1 = DY(y1);
    const n = ceil(max(abs(X1 - X0), abs(Y1 - Y0))) || 1;
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = rnd(X0 + (X1 - X0) * k / n - o), y = rnd(Y0 + (Y1 - Y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, v);
    }
  }
  function curve(pts, v, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], v, w);
  }
  // 丸い点（半径は実ピクセル）
  function dot(x, y, v, r) {
    r = r || 1.5;
    const X = rnd(DX(x)), Y = rnd(DY(y)), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) plot(X + i, Y + j, v);
  }
  // 明るさ関数
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = clamp((x - x0) / (x1 - x0), 0, 1);
      const k = u < 0.3 ? 0.55 + u * 1.5 : 1 - (u - 0.3) * 1.43;
      return lo + (hi - lo) * clamp(k, 0, 1);
    };
  }
  function lin(y0, y1, top, bot) {
    return (x, y) => top + (bot - top) * clamp((y - y0) / (y1 - y0 || 1), 0, 1);
  }
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 部品を別レイヤーに描き、黒の主線（太さ ow px）を付けて重ねる。ew は主線の色
  function part(fn, ow, ec) {
    const under = g, layer = pool[depth++];
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    layer.fill(0); g = layer; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = under; depth--;
    const r = ow === undefined ? 2 : ow, col = ec || 1;
    const n = ceil(r), rr = r * r + 0.5;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (r <= 0) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
        if (j * j + k * k > rr) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!layer[q] && under[q]) under[q] = col;
      }
    }
    bx0 = min(sx0, bx0); by0 = min(sy0, by0); bx1 = max(sx1, bx1); by1 = max(sy1, by1);
  }
  // 最前面の光（黒ふちの白い星）
  function sparkle(x, y, r) {
    if (r >= 1) post.push([0, rnd(DX(x)), rnd(DY(y)), rnd(r * 2.2)]);
  }
  // 最前面の小粒（黒ふちの白丸）。r は実ピクセル
  function bead(x, y, r) { post.push([1, rnd(DX(x)), rnd(DY(y)), r || 2]); }
  function put(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) base[Y * S + X] = v; }
  function flush() {
    // 外周の主線
    const out = pool[0];
    out.set(base);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!base[i]) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && base[i - 1] && base[i + 1] && base[i - S] && base[i + S]) continue;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
        if (j * j + k * k > 5) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!base[q]) out[q] = 1;
      }
    }
    base.set(out);
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const pts = [[0, 0]];
        for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
        if (r > 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
        for (const [a, b] of pts) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) put(X + a + k, Y + b + j, 1);
        for (const [a, b] of pts) put(X + a, Y + b, 2);
      } else {
        const n = ceil(r) + 1;
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = sqrt(i * i + j * j);
          if (d <= r + 1.2) put(X + i, Y + j, d <= r ? 2 : 1);
        }
      }
    }
    for (let i = 0; i < NN; i++) px32[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const wave = y => sin(y * 0.16 - t * TAU) * 2.2 * clamp((y - 14) / 30, 0, 1);
    const fold = y => sin(y * 0.16 - t * TAU + 1.2);
    // 吊り紐
    part(() => { line(17, 11, 34, 4, 1, 3); line(34, 4, 51, 11, 1, 3); }, 2);
    part(() => ell(34, 4.5, 2.6, 2.6, sph(34, 4.5, 2.6, 2.6, 0.4, 1.3)));
    // 先割れの布
    const cloth = (inL, inR, bottom, paint) => {
      const L = [], R = [];
      for (let y = 13; y <= bottom; y += 1) {
        const notch = y > 48 ? (y - 48) * 1.35 : 0;
        L.push([inL + wave(y), y]); R.push([inR + wave(y), y]);
      }
      const ny = 48;
      const pts = L.concat([[34 - (bottom - ny) * 1.35 + wave(bottom), bottom], [34 + wave(ny), ny], [34 + (bottom - ny) * 1.35 + wave(bottom), bottom]], R.reverse());
      poly(pts, paint);
    };
    part(() => {
      cloth(14.6, 53.4, 59.5, 0.92);
      cloth(17.8, 50.2, 57, (x, y) => {
        const s = fold(y), u = x - wave(y);
        return clamp((s > 0.6 ? 0.34 : s > -0.4 ? 0.22 : 0.08) + (u < 25 ? 0.1 : u > 43 ? -0.07 : 0), 0, 1);
      });
      for (let y = 14; y < 50; y += 1) { dot(20 + wave(y), y, 0.9, 1); dot(48 + wave(y), y, 0.9, 1); }
      for (let y = 16; y < 50; y += 4) { dot(16.2 + wave(y), y, 0, 1.3); dot(51.8 + wave(y), y, 0, 1.3); }
    }, 2.5);
    // 金獅子（後ろ足で立つ）
    const rows = [
      "..........ooo.........",
      "........ooppoo........",
      "...oo..oppppKpo.......",
      "...ooo.oppppppppo.....",
      "....oo.oopppppooo.....",
      "......oopppppo........",
      "..oo..opppppppooooo...",
      ".ooo...oppppppppppoo..",
      ".oo....opppppoooooop..",
      ".oo.....oppppo........",
      ".oo....opppppppo......",
      ".oo...ppppppppppo.....",
      "..oo.opppppooooppoo...",
      "...ooopppppo....ooop..",
      ".....opppppo..........",
      ".....oppoppoo.........",
      "....oppo..oppo........",
      "....opo....oppo.......",
      "...oppoo....oppoo.....",
      "...popop.....popop...."
    ];
    const shine = -10 + ((t + 0.4) % 1) * 90;
    part(() => {
      const at = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < 22 ? rows[j][i] : ".";
      rows.forEach((row, j) => {
        const y = 22 + j;
        for (let i = 0; i < row.length; i++) {
          const c = row[i];
          if (c === ".") continue;
          const v = i + j - shine + 14;
          const tone = c === "K" ? 0 : v >= 0 && v < 5 ? 1.2 : c === "o" ? 0.72 : 1;
          const x = 23 + i + wave(y);
          rect(x, y, 1, 1, tone);
          // 斜めの段を滑らかにつなぐ
          if (at(i + 1, j + 1) !== "." && at(i + 1, j) === ".") rect(x + 0.5, y + 0.5, 1, 1, tone);
          if (at(i - 1, j + 1) !== "." && at(i - 1, j) === ".") rect(x - 0.5, y + 0.5, 1, 1, tone);
        }
      });
    }, 2);
    // 飾り棒
    part(() => { rect(12, 10, 45, 4, lin(10, 14, 1.15, 0.2)); }, 2.5);
    for (const x of [11, 57]) part(() => { ell(x, 11.5, 3.6, 3.6, sph(x, 11.5, 3.6, 3.6, 0.2, 1.3)); }, 2.5);
    sparkle(10, 9, max(0, sin(t * TAU * 2) * 3));
    sparkle(45, 24, max(0, -sin(t * TAU * 2) * 3));
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base; depth = 0;
    const f = ((floor(frame) % N) + N) % N;
    scene(f / N);
    flush();
    return canvas;
  };
})();
return heraldic_banner_mono;
},
function(){
const book_cover_leather_mono = (() => {
  // 革のブックカバー　1bit 12fps 48コマ
  const N = 48;
  const OX = -1, OY = 0.5, K = 2.25;
  // ---- 1bit toolkit（黒白のみ・4x4/8x8 ディザ・太い主線） ----
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const NN = S * S;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round, abs = Math.abs;
  const max = Math.max, min = Math.min, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;

  // 0=透明 1=黒 2=白
  const base = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  const HX = px => (px - OX) / K, HY = py => (py - OY) / K;
  const DX = x => OX + x * K, DY = y => OY + y * K;

  // paint: 数値(明るさ 0黒..1白) または (x, y, px, py) => 明るさ | null
  function plot(px, py, paint) {
    if (px < 0 || py < 0 || px >= S || py >= S) return;
    const v = typeof paint === "function" ? paint(HX(px), HY(py), px, py) : paint;
    if (v === null || v === undefined) return;
    g[py * S + px] = v > TH[(py & 7) * 8 + (px & 7)] ? 2 : 1;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
    if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function span(py, xa, xb, paint) {
    const a = max(0, ceil(DX(xa))), b = min(S - 1, floor(DX(xb)));
    for (let px = a; px <= b; px++) plot(px, py, paint);
  }
  function rect(x, y, w, h, paint) {
    const a = max(0, rnd(DX(x - 0.5))), b = min(S, rnd(DX(x + w - 0.5)));
    const c = max(0, rnd(DY(y - 0.5))), d = min(S, rnd(DY(y + h - 0.5)));
    for (let py = c; py < d; py++) for (let px = a; px < b; px++) plot(px, py, paint);
  }
  function ell(cx, cy, rx, ry, paint) {
    if (rx <= 0 || ry <= 0) return;
    const a = max(0, ceil(DY(cy - ry))), b = min(S - 1, floor(DY(cy + ry)));
    for (let py = a; py <= b; py++) {
      const n = (HY(py) - cy) / ry, w = rx * sqrt(max(0, 1 - n * n));
      span(py, cx - w, cx + w, paint);
    }
  }
  function poly(p, paint) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const a = max(0, ceil(DY(lo))), b = min(S - 1, floor(DY(hi)));
    for (let py = a; py <= b; py++) {
      const y = HY(py) + 0.001, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], paint);
    }
  }
  // 太さのある線（半径は 68 座標系）
  function seg(x0, y0, x1, y1, r0, r1, paint) {
    const R = max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = max(0, ceil(DX(min(x0, x1) - R))), b = min(S - 1, floor(DX(max(x0, x1) + R)));
    const c = max(0, ceil(DY(min(y0, y1) - R))), d = min(S - 1, floor(DY(max(y0, y1) + R)));
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = HX(px), y = HY(py);
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const ex = x - x0 - t * ddx, ey = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) plot(px, py, paint);
    }
  }
  // 彫り線。w は実ピクセル幅
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const X0 = DX(x0), Y0 = DY(y0), X1 = DX(x1), Y1 = DY(y1);
    const n = ceil(max(abs(X1 - X0), abs(Y1 - Y0))) || 1;
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = rnd(X0 + (X1 - X0) * k / n - o), y = rnd(Y0 + (Y1 - Y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, v);
    }
  }
  function curve(pts, v, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], v, w);
  }
  // 丸い点（半径は実ピクセル）
  function dot(x, y, v, r) {
    r = r || 1.5;
    const X = rnd(DX(x)), Y = rnd(DY(y)), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) plot(X + i, Y + j, v);
  }
  // 明るさ関数
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = clamp((x - x0) / (x1 - x0), 0, 1);
      const k = u < 0.3 ? 0.55 + u * 1.5 : 1 - (u - 0.3) * 1.43;
      return lo + (hi - lo) * clamp(k, 0, 1);
    };
  }
  function lin(y0, y1, top, bot) {
    return (x, y) => top + (bot - top) * clamp((y - y0) / (y1 - y0 || 1), 0, 1);
  }
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 部品を別レイヤーに描き、黒の主線（太さ ow px）を付けて重ねる。ew は主線の色
  function part(fn, ow, ec) {
    const under = g, layer = pool[depth++];
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    layer.fill(0); g = layer; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = under; depth--;
    const r = ow === undefined ? 2 : ow, col = ec || 1;
    const n = ceil(r), rr = r * r + 0.5;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (r <= 0) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
        if (j * j + k * k > rr) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!layer[q] && under[q]) under[q] = col;
      }
    }
    bx0 = min(sx0, bx0); by0 = min(sy0, by0); bx1 = max(sx1, bx1); by1 = max(sy1, by1);
  }
  // 最前面の光（黒ふちの白い星）
  function sparkle(x, y, r) {
    if (r >= 1) post.push([0, rnd(DX(x)), rnd(DY(y)), rnd(r * 2.2)]);
  }
  // 最前面の小粒（黒ふちの白丸）。r は実ピクセル
  function bead(x, y, r) { post.push([1, rnd(DX(x)), rnd(DY(y)), r || 2]); }
  function put(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) base[Y * S + X] = v; }
  function flush() {
    // 外周の主線
    const out = pool[0];
    out.set(base);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!base[i]) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && base[i - 1] && base[i + 1] && base[i - S] && base[i + S]) continue;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
        if (j * j + k * k > 5) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!base[q]) out[q] = 1;
      }
    }
    base.set(out);
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const pts = [[0, 0]];
        for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
        if (r > 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
        for (const [a, b] of pts) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) put(X + a + k, Y + b + j, 1);
        for (const [a, b] of pts) put(X + a, Y + b, 2);
      } else {
        const n = ceil(r) + 1;
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = sqrt(i * i + j * j);
          if (d <= r + 1.2) put(X + i, Y + j, d <= r ? 2 : 1);
        }
      }
    }
    for (let i = 0; i < NN; i++) px32[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const u = (t + 0.02) % 1;
    const open = ease(u, 0.2, 0.4) - ease(u, 0.78, 0.97);
    // 革のしぼ
    const leather = v => (x, y, px, py) => {
      const n = hash((px + (py >> 2)) >> 1, py >> 1);
      return n > 0.88 ? v + 0.4 : n < 0.15 ? v - 0.15 : v;
    };
    // 裏表紙と頁の束
    part(() => { poly([[17, 9], [55, 9], [58, 12], [58, 61], [17, 61]], leather(0.1)); }, 2.5);
    part(() => {
      rect(19, 12, 36, 46, 1);
      for (let y = 15; y < 56; y += 3) line(23, y, 49, y, 0.25, 1);
      rect(52, 12, 3, 46, 0.9); for (let y = 13; y < 58; y += 2) line(52, y, 54.5, y, 0, 1);
      rect(19, 56, 36, 2, 0.75); line(19, 57, 55, 57, 0, 1);
      rect(19, 12, 3, 46, 0.6);
    });
    // ぱらぱらめくれる頁
    if (open > 0.7) {
      for (let k = 0; k < 3; k++) {
        const q = (u * 6 + k / 3) % 1;
        if (u < 0.4 || u > 0.76) continue;
        const a = q * Math.PI;
        const ex = 20 + cos(a) * (cos(a) > 0 ? 33 : 15), lift = sin(a) * 8;
        if (ex > 10) part(() => {
          poly([[20, 12], [ex, 12 - lift], [ex, 58 - lift], [20, 58]], q < 0.5 ? 1 : 0.85);
          for (let y = 17; y < 52; y += 5) line(22, y, 20 + (ex - 20) * 0.8, y - lift * 0.8, 0.15, 1);
        }, 2);
      }
    }
    // しおり紐
    const sw = sin(t * TAU) * 1.6;
    part(() => {
      seg(43, 12, 44, 56, 1.5, 1.5, 0.55);
      seg(44, 56, 44 + sw, 61, 1.5, 1.5, 0.55);
    });
    // 表紙
    const c = cos(open * Math.PI * 0.82);
    const ex = 19 + c * (c > 0 ? 37 : 15);
    const sk = sin(open * Math.PI * 0.82) * 5;
    const x = v => 19 + (ex - 19) * v;
    const y = (v, yy) => yy - sk * v;
    part(() => {
      if (c > 0.05) {
        const base1 = leather(0.22), base2 = leather(0.36), base3 = leather(0.1);
        poly([[16, 8], [ex, 8 - sk], [ex + 1, 60 - sk], [16, 60]], (lx, ly, px, py) => (lx > ex - 4 ? base3 : lx < 24 ? base2 : base1)(lx, ly, px, py));
        for (let v = 0.16; v <= 0.92; v += 0.05) { dot(x(v), y(v, 11), 1, 1); dot(x(v), y(v, 57), 1, 1); }
        // 型押しの葉
        const P = (v, yy) => [x(v), y(v, yy)];
        const leaf = [P(0.52, 18), P(0.72, 24), P(0.8, 33), P(0.7, 42), P(0.52, 47), P(0.34, 42), P(0.24, 33), P(0.32, 24)];
        part(() => {
          poly(leaf, 0.55);
          poly([P(0.52, 21), P(0.52, 45), P(0.36, 40), P(0.28, 33), P(0.35, 26)], 0.85);
          const L = (a, b, d, e, col, w) => line(x(a), y(a, b), x(d), y(d, e), col, w);
          L(0.52, 19, 0.52, 46, 0, 2); L(0.57, 22, 0.57, 43, 1, 1);
          for (const yy of [26, 32, 38]) { L(0.52, yy + 4, 0.34, yy - 1, 0, 1); L(0.52, yy + 4, 0.71, yy - 1, 0, 1); }
        }, 2);
        line(x(0.52), y(0.52, 46), x(0.52), y(0.52, 52), 1, 2);
      } else {
        poly([[19, 8], [ex, 8 - sk], [ex, 60 - sk], [19, 60]], 0.55);
        poly([[18, 11], [ex + 2, 11 - sk], [ex + 2, 57 - sk], [18, 57]], 0.92);
      }
    }, 2.8);
    part(() => {
      rect(13, 8, 6, 53, (lx, ly, px, py) => leather(cyl(13, 19, 0.02, 0.45)(lx))(lx, ly, px, py));
      for (const yy of [16, 50]) { rect(13, yy, 6, 2.4, cyl(13, 19, 0.45, 1.3)); }
    }, 2.5);
    if (open < 0.05) sparkle(48, 14, max(0, sin(u * TAU * 3) * 3));
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base; depth = 0;
    const f = ((floor(frame) % N) + N) % N;
    scene(f / N);
    flush();
    return canvas;
  };
})();
return book_cover_leather_mono;
},
function(){
const equestrian_jump_mono = (() => {
  // 馬術の障害バー　1bit 12fps 48コマ
  const N = 48;
  const OX = 3, OY = 2, K = 2.2;
  // ---- 1bit toolkit（黒白のみ・4x4/8x8 ディザ・太い主線） ----
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const NN = S * S;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round, abs = Math.abs;
  const max = Math.max, min = Math.min, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;

  // 0=透明 1=黒 2=白
  const base = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  const HX = px => (px - OX) / K, HY = py => (py - OY) / K;
  const DX = x => OX + x * K, DY = y => OY + y * K;

  // paint: 数値(明るさ 0黒..1白) または (x, y, px, py) => 明るさ | null
  function plot(px, py, paint) {
    if (px < 0 || py < 0 || px >= S || py >= S) return;
    const v = typeof paint === "function" ? paint(HX(px), HY(py), px, py) : paint;
    if (v === null || v === undefined) return;
    g[py * S + px] = v > TH[(py & 7) * 8 + (px & 7)] ? 2 : 1;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
    if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function span(py, xa, xb, paint) {
    const a = max(0, ceil(DX(xa))), b = min(S - 1, floor(DX(xb)));
    for (let px = a; px <= b; px++) plot(px, py, paint);
  }
  function rect(x, y, w, h, paint) {
    const a = max(0, rnd(DX(x - 0.5))), b = min(S, rnd(DX(x + w - 0.5)));
    const c = max(0, rnd(DY(y - 0.5))), d = min(S, rnd(DY(y + h - 0.5)));
    for (let py = c; py < d; py++) for (let px = a; px < b; px++) plot(px, py, paint);
  }
  function ell(cx, cy, rx, ry, paint) {
    if (rx <= 0 || ry <= 0) return;
    const a = max(0, ceil(DY(cy - ry))), b = min(S - 1, floor(DY(cy + ry)));
    for (let py = a; py <= b; py++) {
      const n = (HY(py) - cy) / ry, w = rx * sqrt(max(0, 1 - n * n));
      span(py, cx - w, cx + w, paint);
    }
  }
  function poly(p, paint) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const a = max(0, ceil(DY(lo))), b = min(S - 1, floor(DY(hi)));
    for (let py = a; py <= b; py++) {
      const y = HY(py) + 0.001, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], paint);
    }
  }
  // 太さのある線（半径は 68 座標系）
  function seg(x0, y0, x1, y1, r0, r1, paint) {
    const R = max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = max(0, ceil(DX(min(x0, x1) - R))), b = min(S - 1, floor(DX(max(x0, x1) + R)));
    const c = max(0, ceil(DY(min(y0, y1) - R))), d = min(S - 1, floor(DY(max(y0, y1) + R)));
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = HX(px), y = HY(py);
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const ex = x - x0 - t * ddx, ey = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) plot(px, py, paint);
    }
  }
  // 彫り線。w は実ピクセル幅
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const X0 = DX(x0), Y0 = DY(y0), X1 = DX(x1), Y1 = DY(y1);
    const n = ceil(max(abs(X1 - X0), abs(Y1 - Y0))) || 1;
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = rnd(X0 + (X1 - X0) * k / n - o), y = rnd(Y0 + (Y1 - Y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, v);
    }
  }
  function curve(pts, v, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], v, w);
  }
  // 丸い点（半径は実ピクセル）
  function dot(x, y, v, r) {
    r = r || 1.5;
    const X = rnd(DX(x)), Y = rnd(DY(y)), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) plot(X + i, Y + j, v);
  }
  // 明るさ関数
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = clamp((x - x0) / (x1 - x0), 0, 1);
      const k = u < 0.3 ? 0.55 + u * 1.5 : 1 - (u - 0.3) * 1.43;
      return lo + (hi - lo) * clamp(k, 0, 1);
    };
  }
  function lin(y0, y1, top, bot) {
    return (x, y) => top + (bot - top) * clamp((y - y0) / (y1 - y0 || 1), 0, 1);
  }
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 部品を別レイヤーに描き、黒の主線（太さ ow px）を付けて重ねる。ew は主線の色
  function part(fn, ow, ec) {
    const under = g, layer = pool[depth++];
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    layer.fill(0); g = layer; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = under; depth--;
    const r = ow === undefined ? 2 : ow, col = ec || 1;
    const n = ceil(r), rr = r * r + 0.5;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (r <= 0) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
        if (j * j + k * k > rr) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!layer[q] && under[q]) under[q] = col;
      }
    }
    bx0 = min(sx0, bx0); by0 = min(sy0, by0); bx1 = max(sx1, bx1); by1 = max(sy1, by1);
  }
  // 最前面の光（黒ふちの白い星）
  function sparkle(x, y, r) {
    if (r >= 1) post.push([0, rnd(DX(x)), rnd(DY(y)), rnd(r * 2.2)]);
  }
  // 最前面の小粒（黒ふちの白丸）。r は実ピクセル
  function bead(x, y, r) { post.push([1, rnd(DX(x)), rnd(DY(y)), r || 2]); }
  function put(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) base[Y * S + X] = v; }
  function flush() {
    // 外周の主線
    const out = pool[0];
    out.set(base);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!base[i]) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && base[i - 1] && base[i + 1] && base[i - S] && base[i + S]) continue;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
        if (j * j + k * k > 5) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!base[q]) out[q] = 1;
      }
    }
    base.set(out);
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const pts = [[0, 0]];
        for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
        if (r > 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
        for (const [a, b] of pts) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) put(X + a + k, Y + b + j, 1);
        for (const [a, b] of pts) put(X + a, Y + b, 2);
      } else {
        const n = ceil(r) + 1;
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = sqrt(i * i + j * j);
          if (d <= r + 1.2) put(X + i, Y + j, d <= r ? 2 : 1);
        }
      }
    }
    for (let i = 0; i < NN; i++) px32[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const u = (t + 0.5) % 1;
    const k = ease(u, 0.04, 0.96);
    const air = sin(clamp((u - 0.12) / 0.76, 0, 1) * Math.PI);
    const hx = 29 + k * 8, hy = 34 - air * 9;
    const tilt = clamp((0.5 - u) * 1.2, -0.3, 0.3) * (air > 0.05 ? 1 : 0);
    const c = cos(tilt), s = -sin(tilt);
    const P = (dx, dy) => [hx + (dx * c - dy * s) * 0.9, hy + (dx * s + dy * c) * 0.9];
    const S2 = (a, b, r0, r1, col) => { const p = P(a[0], a[1]), q = P(b[0], b[1]); seg(p[0], p[1], q[0], q[1], r0, r1, col); };
    // 支柱と横木
    for (const x of [10, 54]) {
      part(() => { rect(x, 37, 4, 22, cyl(x, x + 4, 0.5, 1.3)); rect(x - 2, 59, 8, 3, 0.3); });
      part(() => ell(x + 2, 36, 3.1, 3.1, sph(x + 2, 36, 3.1, 3.1, 0.05, 0.9)));
    }
    for (const y of [45, 53]) part(() => {
      for (let x = 14; x < 54; x++) {
        const red = floor((x - 13) / 6) % 2 === 0;
        rect(x, y, 1, 3, red ? 0.1 : 1);
      }
      line(14, y, 53, y, 1, 1);
    });
    for (const x of [12, 56]) part(() => {
      for (const [dx, dy, tone] of [[-3, 0, 0.85], [2, 1, 1], [0, -3, 0.35]]) part(() => { ell(x + dx, 58 + dy, 2.7, 2.7, tone); dot(x + dx, 58 + dy, tone > 0.6 ? 0 : 1, 1.4); }, 1.4);
    }, 2);
    const fold = air;
    const legs = (tone, off, ow) => part(() => {
      const front = [9 + off, 4], fk = [13 + off + fold * 3, 11 - fold * 4], ff = [13 + off - fold * 3, 19 - fold * 9];
      S2(front, fk, 2.8, 1.8, tone); S2(fk, ff, 1.7, 1.3, tone); S2([(fk[0] + ff[0] * 2) / 3, (fk[1] + ff[1] * 2) / 3], ff, 1.4, 1.5, 1);
      S2(ff, [ff[0] + 1, ff[1] + 2], 1.8, 2, 0);
      const back = [-10 + off, 3], bk = [-15 + off - fold * 2, 10 - fold * 3], bf = [-13 + off - fold * 8, 19 - fold * 8];
      S2(back, bk, 3.4, 2, tone); S2(bk, bf, 1.8, 1.3, tone); S2([(bk[0] + bf[0] * 2) / 3, (bk[1] + bf[1] * 2) / 3], bf, 1.4, 1.5, 1);
      S2(bf, [bf[0] + 1, bf[1] + 2], 1.8, 2, 0);
    }, ow);
    legs(0.18, 3, 2);
    // 尾
    const flow = sin(t * TAU * 3) * 2;
    part(() => {
      S2([-13, -3], [-20, -3 + flow * 0.5], 2.5, 3.5, 0.08); S2([-20, -3 + flow * 0.5], [-23, 4 + flow], 3.5, 1, 0.08);
      const a = P(-14, -4), b = P(-20, -4 + flow * 0.5), d = P(-23, 3 + flow);
      curve([a, b, d], 0.95, 1);
    }, 2);
    // 胴・首・頭（栗毛＝中間の網）
    const coat = (x, y) => clamp(0.4 - (y - hy + 2) * 0.028, 0.2, 0.62);
    part(() => {
      const b = P(-2, 1);
      ell(b[0], b[1], 14, 7.5, coat);
      S2([7, -1], [13, -10], 5.5, 3.5, coat);
      const rump = P(-10, 0); ell(rump[0], rump[1], 7, 7, coat);
    }, 2.8);
    part(() => {
      S2([13, -12], [20, -6], 4, 2.6, coat);
      S2([19, -7], [21, -5], 2.5, 2.2, 0.2);
      poly([P(12, -15), P(11, -19.5), P(15.5, -15)], 0.5);
    }, 2.8);
    curve([P(15.5, -13), P(18, -10), P(20.5, -7)], 1, 3);
    const eye = P(14, -10.5); dot(eye[0], eye[1], 1, 2.8); dot(eye[0], eye[1], 0, 1.6);
    const bl = P(17, -10); line(bl[0], bl[1], bl[0] + 3, bl[1] - 1, 1, 2);
    part(() => { S2([5, -5], [11, -14], 2.6, 2, 0.06); S2([6, -4], [1, -6 + flow], 2.2, 0.8, 0.06); curve([P(5, -6.5), P(10, -15)], 0.95, 1); }, 2);
    // 鞍
    part(() => {
      poly([P(-6, -7), P(4, -7), P(3, 1), P(-5, 1)], 1);
      poly([P(-5, -9), P(3, -9), P(2, -5), P(-4, -5)], 0.1);
      const a = P(-5, -1), b = P(2, -1); line(a[0], a[1], b[0], b[1], 0, 2);
      curve([P(-4, -9), P(2, -9)], 1, 1);
    }, 2);
    legs(0.5, -1, 2.5);
    if (u > 0.88) for (let i = 0; i < 4; i++) part(() => ell(44 + i * 3, 59 - (i % 2) * 2, 2.1, 1.9, 1), 1.8);
    sparkle(10, 28, max(0, sin(t * TAU * 2) * 2));
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base; depth = 0;
    const f = ((floor(frame) % N) + N) % N;
    scene(f / N);
    flush();
    return canvas;
  };
})();
return equestrian_jump_mono;
},
function(){
const urushi_barrel_mono = (() => {
  // 漆の桶と刷毛　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = 3, K = 2.25;
  // ---- 1bit toolkit（黒白のみ・4x4/8x8 ディザ・太い主線） ----
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const NN = S * S;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round, abs = Math.abs;
  const max = Math.max, min = Math.min, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;

  // 0=透明 1=黒 2=白
  const base = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  const HX = px => (px - OX) / K, HY = py => (py - OY) / K;
  const DX = x => OX + x * K, DY = y => OY + y * K;

  // paint: 数値(明るさ 0黒..1白) または (x, y, px, py) => 明るさ | null
  function plot(px, py, paint) {
    if (px < 0 || py < 0 || px >= S || py >= S) return;
    const v = typeof paint === "function" ? paint(HX(px), HY(py), px, py) : paint;
    if (v === null || v === undefined) return;
    g[py * S + px] = v > TH[(py & 7) * 8 + (px & 7)] ? 2 : 1;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
    if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function span(py, xa, xb, paint) {
    const a = max(0, ceil(DX(xa))), b = min(S - 1, floor(DX(xb)));
    for (let px = a; px <= b; px++) plot(px, py, paint);
  }
  function rect(x, y, w, h, paint) {
    const a = max(0, rnd(DX(x - 0.5))), b = min(S, rnd(DX(x + w - 0.5)));
    const c = max(0, rnd(DY(y - 0.5))), d = min(S, rnd(DY(y + h - 0.5)));
    for (let py = c; py < d; py++) for (let px = a; px < b; px++) plot(px, py, paint);
  }
  function ell(cx, cy, rx, ry, paint) {
    if (rx <= 0 || ry <= 0) return;
    const a = max(0, ceil(DY(cy - ry))), b = min(S - 1, floor(DY(cy + ry)));
    for (let py = a; py <= b; py++) {
      const n = (HY(py) - cy) / ry, w = rx * sqrt(max(0, 1 - n * n));
      span(py, cx - w, cx + w, paint);
    }
  }
  function poly(p, paint) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const a = max(0, ceil(DY(lo))), b = min(S - 1, floor(DY(hi)));
    for (let py = a; py <= b; py++) {
      const y = HY(py) + 0.001, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], paint);
    }
  }
  // 太さのある線（半径は 68 座標系）
  function seg(x0, y0, x1, y1, r0, r1, paint) {
    const R = max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = max(0, ceil(DX(min(x0, x1) - R))), b = min(S - 1, floor(DX(max(x0, x1) + R)));
    const c = max(0, ceil(DY(min(y0, y1) - R))), d = min(S - 1, floor(DY(max(y0, y1) + R)));
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = HX(px), y = HY(py);
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const ex = x - x0 - t * ddx, ey = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) plot(px, py, paint);
    }
  }
  // 彫り線。w は実ピクセル幅
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const X0 = DX(x0), Y0 = DY(y0), X1 = DX(x1), Y1 = DY(y1);
    const n = ceil(max(abs(X1 - X0), abs(Y1 - Y0))) || 1;
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = rnd(X0 + (X1 - X0) * k / n - o), y = rnd(Y0 + (Y1 - Y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, v);
    }
  }
  function curve(pts, v, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], v, w);
  }
  // 丸い点（半径は実ピクセル）
  function dot(x, y, v, r) {
    r = r || 1.5;
    const X = rnd(DX(x)), Y = rnd(DY(y)), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) plot(X + i, Y + j, v);
  }
  // 明るさ関数
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = clamp((x - x0) / (x1 - x0), 0, 1);
      const k = u < 0.3 ? 0.55 + u * 1.5 : 1 - (u - 0.3) * 1.43;
      return lo + (hi - lo) * clamp(k, 0, 1);
    };
  }
  function lin(y0, y1, top, bot) {
    return (x, y) => top + (bot - top) * clamp((y - y0) / (y1 - y0 || 1), 0, 1);
  }
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 部品を別レイヤーに描き、黒の主線（太さ ow px）を付けて重ねる。ew は主線の色
  function part(fn, ow, ec) {
    const under = g, layer = pool[depth++];
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    layer.fill(0); g = layer; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = under; depth--;
    const r = ow === undefined ? 2 : ow, col = ec || 1;
    const n = ceil(r), rr = r * r + 0.5;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (r <= 0) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
        if (j * j + k * k > rr) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!layer[q] && under[q]) under[q] = col;
      }
    }
    bx0 = min(sx0, bx0); by0 = min(sy0, by0); bx1 = max(sx1, bx1); by1 = max(sy1, by1);
  }
  // 最前面の光（黒ふちの白い星）
  function sparkle(x, y, r) {
    if (r >= 1) post.push([0, rnd(DX(x)), rnd(DY(y)), rnd(r * 2.2)]);
  }
  // 最前面の小粒（黒ふちの白丸）。r は実ピクセル
  function bead(x, y, r) { post.push([1, rnd(DX(x)), rnd(DY(y)), r || 2]); }
  function put(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) base[Y * S + X] = v; }
  function flush() {
    // 外周の主線
    const out = pool[0];
    out.set(base);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!base[i]) continue;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && base[i - 1] && base[i + 1] && base[i - S] && base[i + S]) continue;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
        if (j * j + k * k > 5) continue;
        const X = x + k, Y = y + j;
        if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
        const q = Y * S + X;
        if (!base[q]) out[q] = 1;
      }
    }
    base.set(out);
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const pts = [[0, 0]];
        for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
        if (r > 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
        for (const [a, b] of pts) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) put(X + a + k, Y + b + j, 1);
        for (const [a, b] of pts) put(X + a, Y + b, 2);
      } else {
        const n = ceil(r) + 1;
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = sqrt(i * i + j * j);
          if (d <= r + 1.2) put(X + i, Y + j, d <= r ? 2 : 1);
        }
      }
    }
    for (let i = 0; i < NN; i++) px32[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    // 木の桶
    const tub = (cx, top, rx, h, lac) => {
      part(() => {
        const bot = x => top + h + 4 * sqrt(max(0, 1 - ((x - cx) / rx) ** 2));
        const pts = [[cx - rx, top]];
        for (let x = cx - rx; x <= cx + rx; x += 1) pts.push([x, bot(x)]);
        pts.push([cx + rx, top]);
        const sh = cyl(cx - rx, cx + rx, 0.3, 1.02);
        poly(pts, (x, y) => {
          const n = sin(y * 0.7 + sin(x * 0.5) * 2);
          return sh(x) - (n > 0.9 ? 0.28 : 0);
        });
        for (let x = cx - rx + 7; x < cx + rx; x += 7) line(x, top + 3, x, bot(x), 0.05, 1);
        for (const dy of [5, h - 4]) for (let x = cx - rx; x <= cx + rx; x += 0.4) {
          const y = top + dy + 4 * sqrt(max(0, 1 - ((x - cx) / rx) ** 2));
          rect(x, y, 1, 2, x < cx - 4 ? 0.7 : x < cx + 6 ? 0.35 : 0.1); dot(x, y - 0.3, 0, 1); dot(x, y + 1.9, 0, 1);
        }
      }, 2.5);
      part(() => {
        ell(cx, top, rx + 1, 6, 0.92);
        ell(cx, top, rx - 1.5, 4.7, 0);
        ell(cx, top, rx - 2.4, 4, lac[0]);
        ell(cx - rx * 0.35, top - 1, rx * 0.32, 1.5, lac[1]);
        const q = (t * 2 + (cx > 30 ? 0.5 : 0)) % 1;
        for (let a = 0; a < 30; a++) dot(cx + cos(a / 30 * TAU) * q * (rx - 3), top + sin(a / 30 * TAU) * q * 3.5, a % 3 ? lac[1] : lac[0], 1);
        dot(cx - rx * 0.45, top - 1, 1, 2);
      }, 2);
    };
    // 和紙の蓋
    part(() => {
      ell(47, 23, 13, 10, sph(47, 23, 13, 10, 0.8, 1.25));
      for (const [x, y] of [[41, 21], [49, 17], [53, 24], [45, 28], [51, 29], [39, 26], [43, 17], [56, 20], [49, 26]]) line(x, y, x + 1.6, y - 0.6, 0.2, 1);
      line(35, 23, 59, 23, 0.1, 2); line(47, 14, 47, 32, 0.1, 2);
    }, 2.5);
    tub(44, 39, 16, 17, [0.4, 0.8]);
    tub(22, 33, 16, 20, [0.04, 0.45]);
    // 刷毛
    const lift = sin(t * TAU) * 2.5;
    part(() => { seg(28, 16 + lift, 37, 8 + lift, 2.5, 2.5, 0.75); line(29, 14 + lift, 36, 7.4 + lift, 1, 1); }, 2.5);
    part(() => {
      poly([[20, 16 + lift], [27, 10 + lift], [33, 17 + lift], [26, 23 + lift]], 0.8);
      line(22, 16 + lift, 27, 22 + lift, 1, 2); line(25, 13 + lift, 31, 19 + lift, 0, 2);
    }, 2.5);
    part(() => {
      poly([[20, 17 + lift], [26, 23 + lift], [21, 28 + lift], [15, 22 + lift]], 0.05);
      line(20, 19 + lift, 17, 23 + lift, 0.95, 1); line(23, 22 + lift, 20, 25 + lift, 0.95, 1); line(21.5, 20.5 + lift, 18.5, 24.5 + lift, 0.95, 1);
    }, 2.5);
    // 糸を引く漆
    const q = (t * 2) % 1;
    const len = 4 + ease(q, 0, 0.7) * 6;
    part(() => {
      seg(18, 26 + lift, 17, 26 + lift + len * 0.6, 1.2, 0.7, 0);
      seg(17, 26 + lift + len * 0.6, 17, 33, 0.7, 1, 0);
      ell(17, min(31, 26 + lift + len), 2, 2.4, 0);
    }, 1.6, 2);
    dot(16.3, min(30, 25 + lift + len), 1, 1);
    // 縁から垂れる朱
    const d = sin(t * TAU) * 2;
    part(() => { seg(52, 43, 52, 51 + d, 1.8, 1.3, 0.4); ell(52, 52 + d, 2.3, 2.7, sph(52, 52 + d, 2.3, 2.7, 0.15, 0.7)); dot(51, 50.6 + d, 1, 1.5); }, 2);
    sparkle(9, 33, max(0, sin(t * TAU * 2) * 3));
    sparkle(48, 39, max(0, -sin(t * TAU * 2) * 2));
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base; depth = 0;
    const f = ((floor(frame) % N) + N) % N;
    scene(f / N);
    flush();
    return canvas;
  };
})();
return urushi_barrel_mono;
}
]);
