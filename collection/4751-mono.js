window.pixelBatch("4751-mono",[
function(){
const mechanical_coin_bank_mono = (() => {
  // からくり貯金箱　1bit 12fps 48コマ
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
    const u = (t + 0.5) % 1;
    const open = ease(u, 0.12, 0.28) - ease(u, 0.68, 0.78);
    const reach = ease(u, 0.28, 0.42) - ease(u, 0.48, 0.66);
    const taken = u >= 0.47;
    // 箱の天板と正面（黒漆＋金の帯）
    part(() => {
      poly([[13, 30], [55, 30], [60, 38], [8, 38]], lin(30, 38, 0.55, 0.25));
      line(14, 31, 54, 31, 1, 2);
      for (let x = 17; x < 54; x += 6) line(x, 33, x - 2, 37, 0.1, 1);
    });
    part(() => {
      rect(8, 38, 53, 23, (x, y, px, py) => {
        const c = cyl(8, 61, 0.02, 0.34)(x);
        return abs(sin(x * 0.55 + sin(y * 0.3) * 1.6)) < 0.14 ? c + 0.22 : c;
      });
      for (const y of [38.5, 58]) {
        rect(8, y - 0.5, 53, 3, (x) => cyl(8, 61, 0.45, 1.2)(x));
        line(8, y + 2.6, 60, y + 2.6, 0, 1);
        for (let x = 12; x < 60; x += 5) dot(x, y + 0.6, 0, 1);
      }
      for (const x of [11, 57]) for (const y of [45, 53]) { ell(x, y, 2, 2, 1); dot(x, y, 0, 1.4); }
    });
    // 正面の猫の紋章
    part(() => {
      poly([[26.5, 49], [26.5, 40.5], [32.5, 45]], 1);
      poly([[42.5, 49], [42.5, 40.5], [36.5, 45]], 1);
      poly([[28, 44], [28, 42.5], [30, 44]], 0.4); poly([[41, 44], [41, 42.5], [39, 44]], 0.4);
      ell(34.5, 50, 8.5, 7.5, sph(34.5, 50, 8.5, 7.5, 0.55, 1.3));
    }, 2.5);
    const blink = u > 0.8 && u < 0.85;
    for (const x of [31.5, 37.5]) {
      if (blink) line(x - 1.5, 49, x + 1.5, 49, 0, 2);
      else { ell(x, 48, 1.3, 1.8, 0); dot(x - 0.4, 47.2, 1, 1); }
    }
    poly([[33.3, 50.6], [35.7, 50.6], [34.5, 52]], 0);
    curve([[32, 53.4], [33.5, 53], [34.5, 52], [35.5, 53], [37, 53.4]], 0, 1);
    for (const d of [-1, 1]) { line(34.5 + d * 4, 51.5, 34.5 + d * 9.5, 50.5, 0, 1); line(34.5 + d * 4, 52.5, 34.5 + d * 9, 54, 0, 1); }
    // 開いた口
    if (open > 0.05) rect(34, 32, 20, 4, 0);
    const px = 44 - reach * 24, py = 33 - reach * 2;
    const coin = (x, y) => part(() => {
      ell(x, y, 6.2, 4.7, sph(x, y, 6.2, 4.7, 0.45, 1.3));
      ell(x, y, 3.8, 2.7, 0); ell(x, y, 3, 2, 0.85);
      line(x - 1.4, y, x + 1.4, y, 0, 2);
    });
    if (!taken) coin(20, 29);
    if (open > 0.3) {
      part(() => {
        seg(48, 34, px + 3, py - 3, 4.5, 4, (x, y) => 0.95 - clamp((y - py + 4) * 0.09, 0, 0.45));
        for (let k = 0; k < 3; k++) line(px + 8 + k * 4, py - 6 + k, px + 7 + k * 4, py - 2 + k, 0, 2);
        ell(px, py - 2, 7, 5.5, sph(px, py - 2, 7, 5.5, 0.6, 1.3));
      });
      for (const k of [-3, 0, 3]) line(px + k - 1, py + 0.5, px + k - 1, py + 3, 0, 2);
      ell(px + 1, py - 3, 2, 1.5, 0.3); dot(px - 3, py - 4, 0.2, 2); dot(px - 1, py - 6, 0.2, 2); dot(px + 2, py - 6, 0.2, 2);
    }
    if (!taken && open > 0.3 && u > 0.36) coin(20, 31);
    if (taken && u < 0.66) coin(px - 4, py + 2);
    // 蓋
    const lift = open * 17;
    part(() => {
      const hx = 56, hy = 34, ex = 35 + open * 6, ey = 34 - lift;
      poly([[ex, ey - 5], [hx, hy - 6], [hx + 2, hy + 1], [ex, ey + 3]], lin(ey - 5, hy + 1, 0.4, 0.05));
      line(ex, ey - 4, hx, hy - 5, 1, 2);
      line(ex, ey + 1.4, hx, hy - 1, 0.85, 3);
    });
    if (u >= 0.82) {
      const d = ease(u, 0.82, 0.94);
      const hop = u > 0.94 ? sin(ease(u, 0.94, 1) * Math.PI) * 3 : 0;
      coin(20, 12 + d * 17 - hop);
    }
    if (u > 0.93 || u < 0.08) sparkle(15, 22, u > 0.96 ? 3 : 2);
    if (u > 0.44 && u < 0.56) sparkle(px - 8, py - 7, 2);
    sparkle(55, 44, t < 0.15 ? 2 : 0);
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
return mechanical_coin_bank_mono;
},
function(){
const bookmobile_mono = (() => {
  // 移動図書館バス　1bit 12fps 48コマ
  const N = 48;
  const OX = 0.5, OY = 0, K = 2.25;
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
    const open = ease(u, 0.1, 0.32) - ease(u, 0.82, 0.96);
    const by = sin(t * TAU * 2) > 0.6 ? 1 : 0;
    // 車体
    part(() => {
      poly([[9, 20 + by], [51, 20 + by], [56, 24 + by], [59, 34 + by], [62, 37 + by], [62, 52 + by], [6, 52 + by], [6, 23 + by]], lin(20, 52, 0.98, 0.6));
      line(9, 23.5 + by, 51, 23.5 + by, 0, 1);
      rect(6, 45 + by, 57, 4, 1); line(6, 45 + by, 62, 45 + by, 0, 2); line(6, 48.6 + by, 62, 48.6 + by, 0, 2);
      rect(6, 49.5 + by, 57, 3, 0.2);
    });
    // 運転席の窓と灯り
    part(() => {
      poly([[49, 25 + by], [54, 25 + by], [58, 35 + by], [49, 35 + by]], lin(25, 35, 0.1, 0.45));
      line(50, 33 + by, 53, 27 + by, 1, 3); line(52.5, 33.5 + by, 55, 29 + by, 1, 1);
    });
    ell(60, 43 + by, 2, 2, 0); ell(60, 43 + by, 1.2, 1.2, 1);
    rect(6, 40 + by, 2.5, 4, 0.1);
    line(52, 37 + by, 52, 45 + by, 0, 1); line(53.5, 39 + by, 55.5, 39 + by, 0, 3);
    // 本棚
    part(() => {
      rect(12, 25 + by, 33, 20, 0.45);
      rect(13.5, 26.5 + by, 30.5, 17, 0);
      const tones = [1, 0.55, 0.85, 0.3, 1, 0.7, 0.45, 0.92];
      for (let row = 0; row < 2; row++) {
        let x = 14, k = row * 5;
        while (x < 42.5) {
          const w = 2.4 + (k % 3 === 0 ? 1 : 0), h = 7 - (k * 3) % 3;
          const y = 34 + row * 10 - h + by;
          const ww = min(w, 43.5 - x), v = tones[k % tones.length];
          rect(x, y, ww - 0.55, h, v);
          line(x, y + 1.4, x + ww - 1.6, y + 1.4, v > 0.6 ? 0 : 1, 1);
          if (k % 2) line(x, y + h - 2.6, x + ww - 1.6, y + h - 2.6, v > 0.6 ? 0 : 1, 1);
          x += w + (k % 4 === 3 ? 1.6 : 0); k++;
        }
        rect(13.5, 34 + row * 10 + by, 30.5, 1.6, 0.9);
      }
    });
    // 跳ね上がる扉
    part(() => {
      const top = 25 + by, len = 20;
      if (open < 0.5) {
        const h = max(3, len * (1 - open * 1.8));
        rect(12, top, 33, h, lin(top, top + h, 1, 0.7));
        line(14, top + 2, 42, top + 2, 0.2, 1);
        rect(15, top + h - 4, 27, 1, 0); rect(25, top + h - 2.6, 7, 1.4, 0.15);
      } else {
        const k = (open - 0.5) * 2;
        const y = top - 3 - k * 8;
        poly([[12, top], [45, top], [48, y], [9, y]], lin(y, top, 1, 0.55));
        line(11, y + 1.5, 46, y + 1.5, 0, 1);
        for (let i = 1; i < 4; i++) line(9 + i * 9.75, y + 1.5, 12 + i * 8.25, top - 1, 0.25, 1);
      }
    });
    if (open > 0.8) {
      line(13, 25 + by, 11, 16, 0, 3); line(44, 25 + by, 46, 16, 0, 3);
    }
    // 飛び出す本
    const j = clamp((u - 0.38) / 0.42, 0, 1);
    if (j > 0 && j < 1) {
      const x = 30 - sin(j * Math.PI) * 4 - j * 6, y = 36 - sin(j * Math.PI) * 22;
      const a = sin(j * Math.PI * 2) * 0.5;
      const c = cos(a), s = sin(a);
      const P = (dx, dy) => [x + dx * c - dy * s, y + dx * s + dy * c];
      part(() => {
        poly([P(-5.5, -7.5), P(5.5, -7.5), P(5.5, 6.5), P(-5.5, 6.5)], 0.2);
        poly([P(-3, -5.5), P(4, -5.5), P(4, 4), P(-3, 4)], 0.55);
        poly([P(-2, -3.5), P(3, -3.5), P(3, -0.5), P(-2, -0.5)], 1);
        poly([P(-4, 4.2), P(5.5, 4.2), P(5.5, 6.5), P(-4, 6.5)], 1);
      }, 2.5);
      sparkle(x + 9, y - 6, j > 0.3 && j < 0.7 ? 2 : 0);
    }
    // 車輪
    for (const x of [17, 50]) {
      part(() => {
        ell(x, 53, 7.2, 7.2, sph(x, 53, 7.2, 7.2, 0, 0.3));
        ell(x, 53, 4, 4, 0); ell(x, 53, 3.2, 3.2, sph(x, 53, 3.2, 3.2, 0.55, 1.3));
        const a = t * TAU * 2;
        for (let k = 0; k < 4; k++) dot(x + cos(a + k * TAU / 4) * 2, 53 + sin(a + k * TAU / 4) * 2, 0, 1.2);
      }, 2.5);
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
return bookmobile_mono;
},
function(){
const great_wall_tower_mono = (() => {
  // 長城の望楼　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = 0.5, K = 2.25;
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
    // 尾根
    part(() => {
      poly([[5, 61], [5, 55], [14, 50], [22, 52], [30, 47], [42, 46], [50, 40], [57, 34], [62, 33], [62, 45], [56, 55], [50, 61]], lin(36, 61, 0.55, 0.12));
      for (const [x, y] of [[9, 57], [18, 55], [26, 58], [44, 56], [52, 50], [57, 44], [35, 59]]) {
        part(() => ell(x, y, 3.8, 2.7, sph(x, y, 3.8, 2.7, 0.05, 0.85)), 1);
      }
    });
    const stone = base1 => (x, y) => {
      const row = floor(y / 3.2), col = (x + (row % 2) * 3) % 6;
      if (y - row * 3.2 < 0.5 || col < 0.5) return 0.1;
      return base1 + (y - row * 3.2 < 1.2 ? 0.25 : 0) - (hash(x, row) < 0.2 ? 0.18 : 0);
    };
    const wall = pts => {
      part(() => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const [x0, y0, h0] = pts[i], [x1, y1, h1] = pts[i + 1];
          poly([[x0, y0], [x1 + 0.6, y1], [x1 + 0.6, y1 + h1], [x0, y0 + h0]], stone(0.72));
          line(x0, y0, x1, y1, 1, 2); line(x0, y0 + 2, x1, y1 + 2, 0, 2);
          const n = floor(abs(x1 - x0) / 5);
          for (let k = 0; k <= n; k++) {
            const x = rnd(x0 + k * 5), y = rnd(y0 + (y1 - y0) * (k * 5) / (x1 - x0));
            part(() => { rect(x, y - 3, 3, 3.4, 0.82); rect(x, y - 3, 3, 1, 1); rect(x + 2, y - 2, 1, 2, 0.3); }, 1.5);
          }
        }
      });
    };
    wall([[41, 39, 9], [48, 40, 9], [60, 28, 7]]);
    wall([[5, 47, 7], [13, 43, 9], [19, 46, 10], [27, 40, 10]]);
    // 望楼
    part(() => {
      rect(22, 25, 23, 25, (x, y) => stone(x > 37.5 ? 0.42 : 0.85)(x, y));
      line(38, 25, 38, 49, 0, 2);
    }, 2.5);
    for (const x of [26, 33]) part(() => { rect(x, 31, 4, 6, 0); ell(x + 1.5, 31, 2, 1.6, 0); rect(x - 0.5, 37, 5, 1, 1); });
    rect(41, 31, 2, 6, 0);
    part(() => {
      rect(29, 41, 5, 9, 0.18); ell(31, 41, 2.5, 2, 0.18);
      line(30, 41, 30, 49, 0.7, 1); line(32.4, 41, 32.4, 49, 0.7, 1);
    });
    part(() => {
      rect(20, 21, 27, 4, cyl(20, 47, 0.35, 1.2));
      line(20, 24.4, 46, 24.4, 0, 2);
      for (let x = 20; x <= 43; x += 6) part(() => { rect(x, 16, 4, 5, x > 36 ? 0.55 : 0.92); rect(x, 16, 4, 1, 1); rect(x + 3, 17, 1, 4, 0.3); }, 1.5);
    }, 2.5);
    // 烽火と煙
    for (let k = 3; k >= 0; k--) {
      const q = (t * 2 + k / 4) % 1;
      const x = 33 + sin(q * 4 + k) * 2 + q * 11, y = 15 - q * 7;
      part(() => ell(x, y, 2.6 + q * 2.6, 2.1 + q * 2.1, sph(x, y, 2.6 + q * 2.6, 2.1 + q * 2.1, 0.45, 1.3)), 1.5);
    }
    const fl = sin(t * TAU * 6) > 0 ? 1 : 0;
    part(() => {
      poly([[28.5, 18], [30, 11.5 - fl], [32, 15], [34, 9.5 + fl], [36, 15], [38, 12.5 - fl], [38.5, 18]], lin(10, 18, 0.55, 1.1));
      poly([[31, 18], [32.5, 15], [34, 13.5 + fl], [35.5, 16], [36, 18]], 1);
    }, 2.5);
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
return great_wall_tower_mono;
},
function(){
const dahlia_bloom_mono = (() => {
  // ダリア　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = 1, K = 2.25;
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
    const cx = 34, cy = 33;
    for (const d of [-1, 1]) {
      part(() => {
        poly([[cx + d * 8, 50], [cx + d * 18, 45], [cx + d * 29, 56], [cx + d * 17, 62], [cx + d * 9, 58]], d < 0 ? 0.3 : 0.18);
        line(cx + d * 10, 52, cx + d * 27, 56, 1, 2);
        for (let k = 0; k < 3; k++) {
          const x = cx + d * (14 + k * 4), y = 53 + k * 0.9;
          line(x, y, x + d * 2.5, y - 4, 1, 1); line(x, y, x + d * 1.5, y + 3.5, 1, 1);
        }
      });
    }
    const shine = -20 + ((t + 0.35) % 1) * 120;
    const gloss = v => (x, y) => {
      const s = x + y - shine;
      return s >= 0 && s < 3.5 ? v + 0.55 : v;
    };
    const rings = [
      [18, 27, 4.6, 0.3, 0], [15, 22, 4.4, 0.52, 0.5], [13, 17, 3.9, 0.3, 0],
      [10, 12.5, 3.4, 0.5, 0.5], [7, 8, 2.8, 0.22, 0]
    ];
    rings.forEach(([n, len, w, tone, off], r) => {
      const wave = max(0, sin(t * TAU - (4 - r) * 0.2 * Math.PI + Math.PI * 0.7));
      const L = len + wave * 2;
      for (let k = 0; k < n; k++) {
        const a = (k + off) / n * TAU + r * 0.1;
        const ux = cos(a), uy = sin(a), nx = -uy, ny = ux;
        const lit = -ux * 0.5 - uy * 0.7;
        const P = (l, s) => [cx + ux * l + nx * s, cy + uy * l + ny * s];
        part(() => {
          poly([P(L * 0.25, -w * 0.5), P(L * 0.72, -w), P(L, 0), P(L * 0.72, w), P(L * 0.25, w * 0.5)], (x, y) => {
            const along = (x - cx) * ux + (y - cy) * uy;
            const side = (x - cx) * nx + (y - cy) * ny;
            const v = tone + lit * 0.28 + clamp((along / L - 0.55) * 1.3, -0.25, 0.55) - (side > 0 ? 0.12 : -0.08);
            return gloss(v)(x, y);
          });
          const p0 = P(L * 0.45, 0), p1 = P(L * 0.86, 0);
          line(p0[0], p0[1], p1[0], p1[1], 1, 1);
        }, 1.6);
      }
    });
    part(() => ell(cx, cy, 4.4, 4.4, sph(cx, cy, 4.4, 4.4, 0.1, 1.05)), 2);
    for (const [x, y] of [[33, 33], [36, 32], [34, 36], [32, 31], [35, 34.5]]) dot(x, y, 1, 1.5);
    sparkle(19, 18, max(0, sin(t * TAU) * 3));
    sparkle(50, 46, max(0, -sin(t * TAU) * 3));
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
return dahlia_bloom_mono;
},
function(){
const fondant_chocolat_mono = (() => {
  // フォンダンショコラ　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = -1, K = 2.25;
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
    const u = (t + 0.55) % 1;
    const dip = ease(u, 0.02, 0.3) - ease(u, 0.62, 0.9);
    const flow = ease(u, 0.2, 0.55) - ease(u, 0.86, 0.99);
    // 皿
    part(() => {
      ell(33, 52, 28.5, 9.5, sph(33, 52, 28.5, 9.5, 0.55, 1.25));
      ell(33, 51, 22.5, 6.5, 0.15); ell(33, 51.6, 22.5, 6, lin(46, 58, 0.72, 1));
    });
    // 焼き菓子
    part(() => {
      poly([[18, 29], [46, 29], [50, 50], [45, 53], [32, 55], [19, 53], [14, 50]], (x, y) => cyl(14, 50, 0.02, 0.42)(x) + (hash(x * 2, y * 2) > 0.9 ? 0.3 : 0));
      for (let x = 19; x <= 45; x += 6) line(x, 33, x - 1 + (x > 32 ? 2 : 0), 51, 0, 2);
    }, 2.5);
    part(() => {
      ell(32, 29, 15.3, 6.6, sph(32, 29, 15.3, 6.6, 0.12, 0.6));
      for (const [x, y] of [[22, 29], [27, 26], [36, 25], [41, 30], [30, 33], [24, 32], [38, 33], [33, 27], [44, 28], [20, 27], [40, 27], [26, 30]]) dot(x, y, 1, 1.3);
    });
    // 切り口とあふれるチョコ
    part(() => {
      poly([[35, 35], [42, 32], [49, 36], [47, 47], [40, 49]], 0.06);
      poly([[37, 37], [43, 35], [47, 38], [45, 45], [40, 46]], lin(35, 46, 0.2, 0.45));
    }, 1.5, 2);
    part(() => {
      const w = 3 + flow * 3;
      seg(42, 40, 43 + flow, 49 + flow * 3, 2.5, 2 + flow * 1.5, 0.05);
      ell(44 + flow * 3, 52 + flow * 1.5, w + 2 + flow * 4, 2.5 + flow * 1.5, 0.05);
      curve([[41, 41], [41.5 + flow * 0.5, 45], [41.5 + flow, 49 + flow * 2]], 1, 2);
      curve([[40 + flow, 52 + flow], [43 + flow * 2, 51 + flow * 0.5]], 1, 2);
    }, 1.5);
    const q = (u * 3) % 1;
    if (flow > 0.3) { dot(44, 40 + q * 8, 1, 1.4); }
    // 赤い実と葉
    part(() => { poly([[28, 23], [19.5, 18.5], [21, 25.5]], 0.6); line(21.5, 20.5, 27, 23, 0, 1); });
    part(() => {
      part(() => ell(30, 22, 5.2, 5.2, sph(30, 22, 5.2, 5.2, 0.02, 0.85)), 1.5);
      part(() => ell(35.5, 24, 3.6, 3.6, sph(35.5, 24, 3.6, 3.6, 0.02, 0.8)), 1.5);
      dot(28, 20, 1, 2); dot(34, 22.8, 1, 1.4);
    });
    // さじ
    const sx = 52 - dip * 7, sy = 29 + dip * 7;
    part(() => {
      seg(sx + 2, sy - 2, sx + 9, sy - 17, 1.3, 2.4, (x, y) => (x - sx - 2) * 0.9 + (y - sy + 2) * 0.42 > 0.3 ? 0.55 : 1);
      ell(sx, sy + 1, 4.7, 5.7, sph(sx, sy + 1, 4.7, 5.7, 0.55, 1.3));
      ell(sx - 0.5, sy + 1.5, 2.8, 3.8, lin(sy - 2, sy + 5, 0.3, 0.9));
    }, 2.5);
    if (flow > 0.6) { part(() => ell(sx - 1, sy + 3, 2.7, 2.1, 0.08)); dot(sx - 2, sy + 2.4, 1, 1); }
    // 湯気と輝き
    for (let k = 0; k < 2; k++) {
      const p = (t * 2 + k / 2) % 1;
      const x = 39 + k * 6, y = 25 - p * 13;
      if (flow > 0.2) for (let j = 0; j < 5; j++) bead(x + sin(j + p * 6) * 1.4, y - j * 1.1, p > 0.6 ? 0.8 : 1.4);
    }
    sparkle(20, 34, max(0, sin(t * TAU * 2) * 2));
    sparkle(27, 16, max(0, -sin(t * TAU) * 3));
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
return fondant_chocolat_mono;
},
function(){
const naga_mono = (() => {
  // 蛇神ナーガ　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = 0.5, K = 2.25;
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
    const sway = sin(t * TAU) * 2.2;
    // うろこ模様の蛇体
    const skin = v0 => (x, y) => {
      const row = floor(y / 2.6), ax = (x + (row % 2) * 1.6) % 3.2 - 1.6, ay = y - row * 2.6;
      const e = ax * ax / 3 + (ay - 0.4) * (ay - 0.4) / 4;
      return e > 0.75 && ay > 1.3 ? 0.08 : v0;
    };
    // とぐろ
    part(() => { seg(48, 55, 60, 50, 4, 2, skin(0.7)); seg(60, 50, 59, 43, 2, 0.8, skin(0.7)); });
    const coil = (cx, cy, rx, ry) => part(() => {
      ell(cx, cy, rx, ry, (x, y) => skin(sph(cx, cy, rx, ry, 0.22, 1.1)(x, y))(x, y));
      line(cx - rx + 3, cy + 1, cx + rx - 3, cy + 1, 0, 1);
      for (let x = cx - rx + 4; x < cx + rx - 3; x += 4) {
        const n = (x - cx) / rx, h = ry * sqrt(max(0, 1 - n * n));
        line(x, cy + 1.4, x + 1.5, cy + h - 0.6, 0, 1);
        line(x + 1, cy + 1.6, x + 2.3, cy + h - 1.4, 1, 2);
      }
    }, 2.5);
    coil(33, 55, 25, 7);
    coil(34, 47, 19, 6);
    part(() => seg(34, 46, 34 + sway, 30, 6, 6, skin(0.6)), 2.5);
    const hx = 34 + sway, hy = 25;
    // 扇形の頭巾
    part(() => {
      poly([[hx - 7, hy + 17], [hx - 25, hy + 3], [hx - 25, hy - 6], [hx - 18, hy - 14], [hx - 8, hy - 18], [hx + 8, hy - 18], [hx + 18, hy - 14], [hx + 25, hy - 6], [hx + 25, hy + 3], [hx + 7, hy + 17]], lin(hy - 18, hy + 17, 0.12, 0.42));
      for (const [dx, dy] of [[-22, -3], [-17, -11], [-9, -15], [9, -15], [17, -11], [22, -3]]) line(hx, hy + 10, hx + dx, hy + dy, 0.8, 2);
    }, 2.5);
    // 左右六つの小さな頭
    const heads = [[-22, 0], [22, 0], [-17, -10], [17, -10], [-8, -15], [8, -15]];
    heads.forEach(([dx, dy], i) => {
      const bob = sin(t * TAU + i * 1.3) * 0.9;
      const x = hx + dx, y = hy + dy + bob;
      part(() => {
        ell(x, y, 4.8, 5.1, sph(x, y, 4.8, 5.1, 0.55, 1.2));
        ell(x, y + 3, 2.7, 2.4, 1);
      }, 2.5);
      for (const d of [-1.9, 1.9]) { ell(x + d, y - 0.6, 1.1, 1.2, 0); dot(x + d - 0.3, y - 1, 1, 0.6); }
      dot(x, y - 3.4, 0, 1.6);
      dot(x - 0.8, y + 2.6, 0, 0.8); dot(x + 0.8, y + 2.6, 0, 0.8);
      if ((t * 2 + i / 6) % 1 < 0.15) curve([[x - 1.3, y + 7.3], [x, y + 5.6], [x + 1.3, y + 7.3]], 0, 2);
    });
    // 腹の板
    part(() => {
      for (let k = 0; k < 6; k++) {
        const y = hy + 8 + k * 3.4, x = hx - sway * k / 6;
        part(() => ell(x, y, 5.2 - k * 0.25, 2.1, lin(y - 2, y + 2, 1, 0.6)), 1.4);
      }
    });
    // 中央の頭
    part(() => {
      ell(hx, hy, 9.2, 9.2, sph(hx, hy, 9.2, 9.2, 0.5, 1.2));
      ell(hx, hy + 5, 6.5, 4.5, 1);
    }, 2.8);
    const blink = t > 0.7 && t < 0.75;
    for (const d of [-1, 1]) {
      const ex = hx + d * 4;
      if (blink) line(ex - 1.6, hy, ex + 1.6, hy, 0, 2);
      else { ell(ex, hy, 2.2, 1.9, 0); ell(ex, hy, 1.5, 1.3, 1); rect(ex - 0.1, hy - 1.2, 0.8, 3, 0); }
      line(ex - d * 2.2, hy - 1.8, ex + d * 2.6, hy - 3.8, 0, 2);
      dot(hx + d * 1.6, hy + 4, 0, 1.3);
    }
    curve([[hx - 3.4, hy + 6.4], [hx - 1.5, hy + 7.4], [hx + 1.5, hy + 7.4], [hx + 3.4, hy + 6.4]], 0, 2);
    for (const d of [-1.8, 1.8]) poly([[hx + d - 0.8, hy + 7.4], [hx + d + 0.8, hy + 7.4], [hx + d, hy + 9.6]], 1);
    if (t % 0.5 < 0.2) curve([[hx - 1.6, hy + 13], [hx, hy + 11], [hx, hy + 8]], 0, 2), line(hx, hy + 11, hx + 1.6, hy + 13, 0, 2);
    // 冠と宝石
    part(() => {
      poly([[hx - 7, hy - 6], [hx - 6, hy - 12], [hx - 3, hy - 9], [hx, hy - 15], [hx + 3, hy - 9], [hx + 6, hy - 12], [hx + 7, hy - 6]], lin(hy - 15, hy - 6, 1, 0.7));
      line(hx - 6.4, hy - 6.8, hx + 6.4, hy - 6.8, 0, 1);
      ell(hx, hy - 8.6, 2.1, 2.3, 0); dot(hx - 0.7, hy - 9.3, 1, 1.2);
    }, 2.5);
    sparkle(hx + 1, hy - 15, max(0, sin(t * TAU * 2) * 3));
    sparkle(12, 45, max(0, sin(t * TAU + 3) * 2));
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
return naga_mono;
},
function(){
const bathrobe_mono = (() => {
  // ふわふわバスローブ　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = 2.5, K = 2.25;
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
    const sw = sin(t * TAU) * 1.6;
    // タオル地：まばらな輪の粒
    const cloth = (x0, x1) => {
      const c = cyl(x0, x1, 0.66, 1.15);
      return (x, y, px, py) => hash(px >> 1, py >> 1) > 0.87 ? 0.25 : c(x);
    };
    // 袖
    for (const d of [-1, 1]) {
      const x = v => 34 + d * v * 0.9;
      part(() => {
        poly([[x(10), 17], [x(18), 21], [x(26) + sw * 0.5, 41], [x(27) + sw * 0.5, 46], [x(18) + sw * 0.5, 49], [x(12), 32]], cloth(d < 0 ? 7 : 46, d < 0 ? 22 : 61));
        curve([[x(16), 23], [x(20), 34], [x(23) + sw * 0.4, 41]], 0.15, 1);
      }, 2.5);
      part(() => poly([[x(17) + sw * 0.5, 43], [x(27) + sw * 0.5, 40], [x(28) + sw * 0.5, 46], [x(18) + sw * 0.5, 50]], cloth(d < 0 ? 6 : 50, d < 0 ? 18 : 62)));
    }
    // 身頃と裾
    part(() => {
      poly([[23, 15], [45, 15], [49, 20], [47, 37], [51 + sw, 57], [43 + sw, 59], [34 + sw, 57], [25 + sw, 59], [17 + sw, 57], [21, 37], [19, 20]], cloth(16, 52));
      line(30, 44, 27 + sw, 56, 0.15, 2); line(40, 44, 44 + sw, 55, 0.15, 2); line(36, 42, 36 + sw, 57, 0, 1);
      line(19 + sw, 54, 49 + sw, 54, 0.2, 1);
    }, 2.5);
    // 胸元
    part(() => {
      poly([[27, 14], [41, 14], [34, 33]], lin(14, 33, 0.45, 0.15));
    });
    // 襟
    part(() => {
      poly([[22, 16], [28, 12], [31, 22], [39, 33], [36, 38], [27, 28]], cloth(22, 38));
      line(27, 15, 34.5, 30, 0, 1);
    }, 2.5);
    part(() => {
      poly([[46, 16], [40, 12], [37, 22], [27, 35], [31, 39], [42, 28]], cloth(27, 47));
      line(41, 15, 33.5, 30, 0, 1);
    }, 2.5);
    // ポケット
    part(() => { rect(39, 47, 9, 7.5, 0.9); line(39.5, 49, 47, 49, 0, 1); line(46.4, 50, 46.4, 53.5, 0.2, 2); });
    // 腰紐
    const belt = lin(36, 42, 0.5, 0.12);
    part(() => { rect(21, 36, 27, 6, belt); line(22, 39, 47, 39, 1, 1); });
    const k = sin(t * TAU - 1) * 2.5;
    part(() => { seg(27, 40, 24 + k, 55, 2.3, 2.7, 0.3); line(26.4, 42, 23.4 + k, 54, 1, 1); line(23 + k, 56, 23 + k, 59, 0, 2); line(25.4 + k, 56, 25.4 + k, 59, 0, 2); });
    part(() => { seg(29, 40, 31 + k * 0.7, 51, 2.3, 2.5, 0.3); line(29.4, 42, 30.6 + k * 0.6, 49, 1, 1); });
    part(() => { ell(23, 37, 4.7, 3.1, sph(23, 37, 4.7, 3.1, 0.05, 0.8)); });
    part(() => { ell(33, 37, 4.7, 3.1, sph(33, 37, 4.7, 3.1, 0.05, 0.8)); });
    part(() => { ell(28, 39, 3.2, 3.7, sph(28, 39, 3.2, 3.7, 0.1, 0.95)); });
    // 湯気
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      const x = [13, 55, 50][i] + sin(q * 6 + i) * 2, y = [22, 23, 14][i] - q * 9;
      if (q < 0.85) part(() => { ell(x, y, 2.7 - q, 2.3 - q * 0.8, 1); ell(x + 1.5, y - 2.5, 1.6 - q, 1.6 - q, 1); }, 1.6);
    }
    sparkle(45, 24, max(0, sin(t * TAU) * 2));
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
return bathrobe_mono;
},
function(){
const horned_lizard_mono = (() => {
  // ツノトカゲ　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = -0.5, K = 2.25;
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
    const u = (t + 0.1) % 1;
    const bury = ease(u, 0.3, 0.55) - ease(u, 0.8, 0.97);
    const wig = bury > 0.02 && u < 0.62 ? sin(t * TAU * 8) * 1.4 : 0;
    const oy = bury * 6, ox = wig;
    // 砂粒状のうろこ
    const skin = v => (x, y) => {
      const n = hash((x - ox) * 1.6, (y - oy) * 1.6);
      return n > 0.9 ? v - 0.45 : n < 0.08 ? v + 0.35 : v;
    };
    const P = (x, y) => [x + ox, y + oy];
    const shape = (pts, c) => poly(pts.map(p => P(p[0], p[1])), c);
    // 尾
    part(() => { shape([[5, 45], [16, 35], [22, 42], [14, 45]], skin(0.6)); line(8 + ox, 44 + oy, 18 + ox, 39 + oy, 0, 1); });
    // 奥の脚
    for (const x of [21, 41]) part(() => { seg(x + ox, 43 + oy, x - 5 + ox, 50 + oy, 3, 2, skin(0.35)); });
    // 棘
    for (const [x, y] of [[14, 32], [20, 27], [27, 24], [34, 24], [40, 27]]) {
      part(() => { shape([[x - 3, y + 6], [x - 1, y - 3.5], [x + 4, y + 4]], 0.95); shape([[x - 1, y - 3], [x + 4, y + 4], [x + 0.5, y + 5]], 0.4); });
    }
    // 胴
    part(() => {
      ell(28 + ox, 38 + oy, 18, 12, (x, y) => skin(sph(28 + ox, 38 + oy, 18, 12, 0.3, 1.0)(x, y))(x, y));
      for (const [x, y] of [[19, 34], [28, 32], [36, 34], [23, 39], [32, 39], [17, 41]]) {
        ell(x + ox, y + oy, 2.8, 2.1, 0.08); ell(x + ox - 0.3, y + oy - 0.4, 1.8, 1.2, 0.3);
        dot(x - 1 + ox, y - 2.3 + oy, 1, 1.5);
      }
      for (let x = 13; x <= 43; x += 4) part(() => shape([[x - 2, 45], [x + 2, 45], [x, 49.5]], 1), 1.4);
    }, 2.5);
    // 頭の角
    const horn = (a, b, c) => part(() => {
      shape([a, b, c], 0.92);
      shape([b, c, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]], 0.45);
      line(b[0] + ox, b[1] + oy, (a[0] + c[0]) / 2 + ox, (a[1] + c[1]) / 2 + oy, 1, 1);
    }, 2.5);
    horn([41, 29], [33, 17], [47, 27]);
    horn([47, 27], [44, 13], [53, 28]);
    horn([53, 28], [57, 17], [56, 31]);
    // 頭
    part(() => {
      shape([[39, 30], [46, 26], [55, 29], [63, 38], [61, 42], [53, 46], [42, 45], [37, 38]], (x, y) => skin(lin(26 + oy, 46 + oy, 1, 0.45)(x, y))(x, y));
      curve([P(48, 42.5), P(55, 41.5), P(61.5, 40)], 0, 2);
      dot(60 + ox, 37 + oy, 0, 1.6);
    }, 2.5);
    horn([40, 43], [34, 49], [46, 45]);
    const blink = (u > 0.62 && u < 0.68) || (u > 0.72 && u < 0.76);
    part(() => { ell(50 + ox, 34 + oy, 4.2, 4.2, blink ? 0.6 : 1); }, 2.5);
    if (blink) line(47 + ox, 35 + oy, 53 + ox, 35 + oy, 0, 2);
    else { ell(51 + ox, 34 + oy, 2, 2.9, 0); dot(50.3 + ox, 32.8 + oy, 1, 1.5); }
    // 手前の脚
    for (const x of [23, 45]) {
      part(() => {
        seg(x + ox, 44 + oy, x + 4 + ox, 52 + oy, 3.6, 2.6, skin(0.78));
        for (const d of [-1, 2, 5]) line(x + 4 + ox, 52 + oy, x + 3 + d + ox, 55.5 + oy, 0.9, 3);
      }, 2.5);
    }
    // 砂
    const h = 53 - bury * 8;
    part(() => {
      poly([[5, 60], [7, 56], [14, h + 1], [22, h + 3], [30, h - 1], [40, h + 2], [48, h], [56, 54 - bury * 3], [62, 58], [61, 61], [6, 61]], (x, y, px, py) => hash(px >> 1, py >> 1) > 0.86 ? 0.1 : lin(h, 61, 0.92, 0.45)(x, y));
      for (let i = 0; i < 26; i++) dot(9 + (i * 17) % 50, 55 + (i * 7) % 6, i % 3 ? 0 : 1, 1.3);
    });
    if (wig !== 0) for (let i = 0; i < 6; i++) {
      const q = (t * 8 + i / 6) % 1;
      bead(11 + i * 9 + sin(i) * 3, h - 2 - sin(q * Math.PI) * 6, 1.5);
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
return horned_lizard_mono;
},
function(){
const turkish_delight_mono = (() => {
  // ロクム菓子　1bit 12fps 48コマ
  const N = 48;
  const OX = 1.5, OY = 2.5, K = 2.25;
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
    // 銀の小皿
    part(() => {
      ell(34, 50, 29, 11, lin(40, 61, 0.7, 0.2));
      ell(34, 48, 27, 9.5, sph(34, 48, 27, 9.5, 0.55, 1.3));
      ell(34, 48, 21, 6.5, 0.2); ell(34, 48.8, 20.5, 5.8, lin(43, 55, 0.3, 0.8));
    });
    for (let a = 0; a < 16; a++) dot(34 + cos(a / 16 * TAU) * 24, 48 + sin(a / 16 * TAU) * 8, a % 2 ? 1 : 0, 1.6);
    // 3種の菓子：白／中間網／濃い網
    const pink = [0.45, 0.8, 1], green = [0.2, 0.45, 0.75], gold = [0.65, 0.98, 1];
    const cubes = [[13, 34, pink, 0], [41, 34, gold, 1], [27, 37, green, 2], [20, 23, gold, 3], [35, 23, pink, 4], [28, 12, green, 5]];
    for (let i = 0; i < 6; i++) {
      const [x, y0, c, k] = cubes[i];
      const q = (t * 2 - k / 6 + 2) % 1;
      const hop = q < 0.25 ? sin(q * 4 * Math.PI) * 2.5 : 0;
      const y = y0 - hop;
      part(() => {
        poly([[x, y + 5], [x + 5, y], [x + 16, y], [x + 11, y + 5]], c[2]);
        poly([[x, y + 5], [x + 11, y + 5], [x + 11, y + 15], [x, y + 15]], c[1]);
        poly([[x + 11, y + 5], [x + 16, y], [x + 16, y + 10], [x + 11, y + 15]], c[0]);
        // 透ける光
        rect(x + 2, y + 8, 5, 4, q < 0.5 ? c[2] : c[1] + 0.12);
        line(x, y + 5, x + 11, y + 5, 0, 1); line(x + 11, y + 5, x + 11, y + 15, 0, 1); line(x + 11, y + 5, x + 16, y, 0, 1);
        line(x + 1, y + 6, x + 1, y + 13, 1, 2);
        line(x + 1, y + 4.2, x + 10, y + 4.2, 1, 2);
        // 粉砂糖
        for (const [dx, dy] of [[5, 2], [8, 3], [12, 1], [9, 1], [3, 4], [8, 9], [4, 13], [13, 7], [14, 4], [2, 7], [9, 12]]) {
          const X = x + (dx + k * 3) % 15, Y = y + (dy + k) % 14;
          dot(X + 0.4, Y + 0.4, 0, 1); dot(X, Y, 1, 1.3);
        }
      }, 2.5);
      if (q > 0.05 && q < 0.3) sparkle(x + 3, y + 8, q > 0.12 && q < 0.22 ? 3 : 2);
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
return turkish_delight_mono;
},
function(){
const tobi_worker_mono = (() => {
  // 鳶職人　1bit 12fps 48コマ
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
    const step = sin(t * TAU * 2);
    const bob = abs(cos(t * TAU * 2)) * -1.4;
    const tilt = sin(t * TAU) * 4;
    // 鋼の梁
    part(() => {
      rect(5, 55, 58, 3, 0.55); line(5, 55.2, 62, 55.2, 1, 2);
      rect(7, 58, 54, 3, 0.12);
      rect(5, 61, 58, 2.5, 0.4); line(5, 61, 62, 61, 1, 1);
      for (let x = 10; x < 60; x += 8) { ell(x + 1, 59.4, 1.1, 1.1, 0.9); dot(x, 56.6, 0, 1.3); }
    });
    // 脚（膨らんだ作業ズボン）
    const leg = (hipx, footx, lift, tone) => {
      part(() => {
        const ky = 45 - lift, kx = (hipx + footx) / 2 + (footx - 34) * 0.35;
        seg(hipx, 37 + bob, kx, ky, 4.5, 6.5, tone);
        seg(kx, ky, footx, 50 - lift, 6, 2.5, tone);
        line(hipx, 39 + bob, kx, ky + 2, tone + 0.45, 1);
        line(kx, ky + 2, footx, 49 - lift, tone + 0.45, 1);
      }, 2.5);
      part(() => { rect(footx - 3, 49 - lift, 6, 5, 0.3); rect(footx - 3, 49 - lift, 6, 1, 1); rect(footx - 3, 52 - lift, 9, 3, 0); line(footx - 2, 52.6 - lift, footx + 2.5, 52.6 - lift, 1, 1); });
    };
    leg(31, 25 + step * 3, max(0, step) * 4, 0.18);
    leg(38, 43 - step * 3, max(0, -step) * 4, 0.28);
    // 胴
    part(() => {
      poly([[27, 24 + bob], [41, 24 + bob], [42, 37 + bob], [27, 37 + bob]], cyl(27, 42, 0.05, 0.55));
      poly([[31, 24 + bob], [37, 24 + bob], [34, 30 + bob]], 1);
      line(34, 30 + bob, 34, 36 + bob, 1, 1);
    }, 2.5);
    // 腕
    for (const d of [-1, 1]) {
      const hy = 29 + d * tilt + bob;
      part(() => {
        seg(34 + d * 6, 27 + bob, 34 + d * 16, 29 + bob + d * tilt * 0.5, 3.8, 3.2, 0.3);
        line(34 + d * 7, 25.5 + bob, 34 + d * 16, 27.5 + bob + d * tilt * 0.5, 0.95, 1);
        seg(34 + d * 16, 29 + bob + d * tilt * 0.5, 34 + d * 23, hy - 2, 3, 2.5, 0.92);
      }, 2.5);
      part(() => ell(34 + d * 25, hy - 3, 3.4, 3.4, sph(34 + d * 25, hy - 3, 3.4, 3.4, 0.6, 1.3)));
    }
    // 腰道具
    part(() => { rect(26, 35 + bob, 17, 4, 0.2); line(26, 35.3 + bob, 43, 35.3 + bob, 1, 1); rect(32, 35 + bob, 4, 4, 1); rect(33.3, 36.3 + bob, 1.4, 1.6, 0); });
    const sw = sin(t * TAU * 2 - 1) * 2;
    part(() => { poly([[25, 38 + bob], [31, 38 + bob], [30 + sw, 46 + bob], [24 + sw, 45 + bob]], 0.45); line(25, 40 + bob, 30, 40 + bob, 1, 2); });
    part(() => { seg(27, 38 + bob, 26 + sw, 35 + bob, 1, 1, 0.85); });
    part(() => { seg(41, 39 + bob, 43 + sw, 46 + bob, 1.6, 1.6, 0.8); rect(41 + sw, 45 + bob, 5, 3, 0.55); });
    // 頭
    part(() => ell(34, 16 + bob, 10, 9.5, sph(34, 16 + bob, 10, 9.5, 0.72, 1.3)), 2.5);
    part(() => {
      poly([[24, 14 + bob], [25, 8 + bob], [31, 5 + bob], [39, 6 + bob], [44, 11 + bob], [44, 14 + bob]], lin(5 + bob, 14 + bob, 0.4, 0.05));
      rect(24, 13 + bob, 3, 6, 0.1); rect(42, 13 + bob, 3, 5, 0.1);
      curve([[27, 9 + bob], [31, 6.8 + bob], [37, 7 + bob]], 1, 1);
    });
    part(() => { rect(23, 11 + bob, 23, 4, cyl(23, 46, 0.6, 1.3)); });
    const tail = sin(t * TAU * 3) * 2;
    part(() => {
      poly([[45, 12 + bob], [54, 9 + bob + tail], [55, 13 + bob + tail], [46, 15 + bob]], 1);
      poly([[45, 14 + bob], [52, 16 + bob + tail], [50, 19 + bob + tail], [45, 16 + bob]], 0.75);
    });
    const blink = t > 0.6 && t < 0.65;
    for (const x of [29, 37]) {
      if (blink) line(x - 0.3, 19 + bob, x + 1.8, 19 + bob, 0, 2);
      else { ell(x + 0.6, 18.6 + bob, 1.2, 2, 0); dot(x + 0.2, 17.6 + bob, 1, 0.8); }
      line(x - 1.2, 15.8 + bob, x + 2.4, 16.2 + bob, 0, 2);
    }
    for (const x of [27.5, 40.5]) { line(x, 21.6 + bob, x - 0.6, 22.6 + bob, 0, 1); line(x + 1.2, 21.6 + bob, x + 0.6, 22.6 + bob, 0, 1); }
    curve([[32, 22.6 + bob], [34, 23.6 + bob], [36, 22.6 + bob]], 0, 2);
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
return tobi_worker_mono;
}
]);
