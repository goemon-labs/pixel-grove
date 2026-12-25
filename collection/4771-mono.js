window.pixelBatch("4771-mono",[
function(){
const ear_pick_mono = (() => {
  // 梵天の耳かき　1bit 12fps 48コマ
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
    const a = t * TAU;
    const puff = sin(a * 2) * 1.3;
    const sway = sin(a) * 1.5;
    // 竹の柄（飴色＝中間の網＋艶）
    part(() => {
      seg(16, 54, 42, 27, 2.9, 2.9, (x, y) => (x - 16) * 0.72 + (y - 54) * 0.7 < -0.4 ? 0.85 : 0.42);
      seg(16, 54, 12, 56, 3, 2.4, 0.5);
      line(16, 52.6, 41, 26.6, 1, 2);
    }, 2.5);
    part(() => { ell(10, 55, 5.1, 5.6, sph(10, 55, 5.1, 5.6, 0.25, 1.1)); ell(9, 54, 2.6, 3.1, 0.15); ell(9.4, 54.6, 1.8, 2.2, 0.55); }, 2.5);
    dot(7, 52, 1, 1.6);
    for (const k of [0.3, 0.55]) {
      const x = 16 + 26 * k, y = 54 - 27 * k;
      part(() => seg(x - 2, y - 2, x + 2, y + 2, 1.2, 1.2, 0.2), 1.5);
    }
    // 結び紐と飾り
    part(() => { seg(30, 40, 36, 34, 3.3, 3.3, 0.18); for (let k = 0; k < 3; k++) line(29 + k * 2.6, 38 - k * 2.6, 33 + k * 2.6, 42 - k * 2.6, 1, 1); }, 2.5);
    part(() => { line(33, 40, 36 + sway, 48, 0.1, 3); }, 1.5);
    part(() => { ell(37 + sway, 51, 4.1, 4.1, sph(37 + sway, 51, 4.1, 4.1, 0.4, 1.3)); line(33.5 + sway, 51, 40.5 + sway, 51, 0, 2); dot(37 + sway, 54, 0, 1.6); }, 2.2);
    part(() => { for (const d of [-2, 0, 2]) line(37 + sway + d * 0.5, 55.5, 37 + sway * 1.5 + d, 62, d ? 0.9 : 0.4, 2); }, 1.6);
    // 梵天
    const cx = 45, cy = 22;
    part(() => {
      const fluff = (ox, oy, r) => (x, y, px, py) => {
        const v = sph(cx, cy, 16, 16, 0.55, 1.35)(x, y);
        return hash(px >> 1, py >> 1) > 0.93 ? v - 0.5 : v;
      };
      for (let i = 0; i < 14; i++) {
        const b = i / 14 * TAU + a / 14 * 3;
        const r = 10.5 + (i % 2) * 1.5 + puff;
        ell(cx + cos(b) * r, cy + sin(b) * r, 3.7, 3.7, fluff());
      }
      ell(cx, cy, 12 + puff, 12 + puff, fluff());
    }, 2.5);
    // くるくる回る毛の流れ
    for (let i = 0; i < 7; i++) {
      const b = a + i / 7 * TAU;
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const r = 3 + k * 1.5 + (i % 2), th = b + k * 0.22;
        pts.push([cx + cos(th) * r, cy + sin(th) * r]);
      }
      curve(pts.slice(0, 5), i % 2 ? 0 : 0.35, 1);
    }
    ell(cx - 4, cy - 5, 3.5, 3, 1);
    sparkle(16, 16, max(0, sin(a * 2) * 3));
    sparkle(55, 45, max(0, -sin(a * 2) * 3));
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
return ear_pick_mono;
},
function(){
const trajectory_aim_mono = (() => {
  // 投てきの放物線予測　1bit 12fps 48コマ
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
    const pulse = sin(t * TAU * 2);
    // 着地点の輪
    const rx = 13 + pulse * 1.6, ry = 6 + pulse * 0.8;
    part(() => {
      const cx = 46, cy = 52;
      rect(cx - rx - 1, cy - ry - 1, rx * 2 + 3, ry * 2 + 3, (x, y) => {
        const d = sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2);
        if (d <= 1.02 && d > 0.7) return y < cy - 1 ? 0.55 : y > cy + 2 ? 0.12 : 0.3;
        if (d <= 0.36) return y < cy ? 0.4 : 0.15;
        return null;
      });
    }, 2.5);
    for (const [dx, ax] of [[-1, 1], [1, -1]]) {
      const x = 46 + dx * (rx + 1), y = 52;
      part(() => poly([[x, y - 3.5], [x + ax * 4.5, y + 0.5], [x, y + 4.5]], 1), 2.5);
    }
    // 点線の弧
    const arc = q => [21 + 26 * q, (1 - q) * (1 - q) * 25 + 2 * q * (1 - q) * -10 + q * q * 52];
    for (let i = 0; i < 8; i++) {
      const q = (i + (t * 4) % 1) / 8.6 + 0.05;
      if (q > 0.93) continue;
      const [x, y] = arc(q);
      part(() => ell(x, y, 2.3, 2.3, 1), 2.2);
    }
    // 袖と手元の玉
    part(() => { seg(9, 57, 15, 47, 4.6, 4.1, 0.25); line(9, 50, 17, 55, 1, 3); line(8, 53.5, 14, 58, 0, 1); }, 2.5);
    part(() => ell(19, 33, 8.2, 8.2, sph(19, 33, 8.2, 8.2, 0.05, 1.05)), 2.8);
    curve([[11.5, 35], [15, 37], [20, 36], [24, 32.5], [27, 29]], 0, 2);
    curve([[13, 38], [18, 39.5], [23, 37], [26, 33]], 1, 1);
    ell(16, 29, 2.2, 1.8, 1);
    // 玉を下から包む手のひらと指
    part(() => ell(18, 43, 8.2, 5.2, sph(18, 43, 8.2, 5.2, 0.6, 1.3)), 2.5);
    part(() => seg(12, 43, 9, 37, 2.7, 2, 0.9), 2.2);
    for (const [x, y] of [[29, 34], [29, 38], [27, 42]]) part(() => { seg(22, y + 4, x - 1, y + 1, 2.2, 1.9, 0.82); seg(x - 1, y + 1, x - 2, y - 2, 1.8, 1.5, 1); }, 2.2);
    sparkle(54, 30, max(0, sin(t * TAU * 2 + 1) * 3));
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
return trajectory_aim_mono;
},
function(){
const spoonbill_mono = (() => {
  // ヘラサギ　1bit 12fps 48コマ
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
    const sw = sin(t * TAU);
    const bob = abs(sw) * 1.4;
    // 浅瀬
    part(() => {
      ell(34, 56, 27, 6.5, (x, y, px, py) => floor(py / 3) % 2 && hash(px >> 2, py) > 0.55 ? 0.95 : 0.45);
      ell(33, 57, 20, 3.5, 0.3);
    }, 2.5);
    // 水の輪
    const bx = 48 + sw * 5;
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 + k / 2) % 1;
      for (let a = 0; a < 70; a++) {
        const x = bx + 3 + cos(a / 70 * TAU) * (3 + q * 11), y = 56 + sin(a / 70 * TAU) * (1.5 + q * 3.5);
        if (x > 6 && x < 61 && (q < 0.6 || a % 4 < 2)) { dot(x, y + 0.7, 0, 1); dot(x, y, 1, 1.1); }
      }
    }
    // 脚
    for (const x of [20, 28]) part(() => {
      seg(x + 1, 38, x - 2, 47, 1.3, 1.1, 0.05); seg(x - 2, 47, x + 1, 55, 1.1, 1.1, 0.05);
      seg(x - 2, 56, x + 5, 56, 0.6, 0.6, 0.05);
    }, 1.5, 2);
    // 首（付け根は胴に隠れる）
    const hx = 43 + sw * 1.5, hy = 20 + bob * 2;
    part(() => {
      seg(32, 31, 40, 19 + bob, 5, 3.5, 0.98);
      seg(40, 19 + bob, hx, hy, 3.5, 4.5, 0.98);
      curve([[36.5, 29], [42, 21 + bob]], 0.45, 2);
    }, 2.5);
    // 尾と胴
    part(() => { poly([[6, 41], [13, 30], [22, 36], [10, 43]], lin(30, 43, 1, 0.55)); line(9, 40, 18, 34, 0.1, 1); }, 2.5);
    part(() => ell(24, 32 + bob * 0.5, 16, 11, sph(24, 32 + bob * 0.5, 16, 11, 0.6, 1.35)), 2.5);
    part(() => {
      const b = bob * 0.6;
      poly([[15, 29 + b], [20, 25.5 + b], [27, 25.5 + b], [32, 28.5 + b], [31, 32.5 + b], [25, 36 + b], [17, 38 + b], [7, 40 + b], [13, 35 + b]], lin(25, 40, 1.15, 0.6));
      curve([[17, 30 + b], [22, 28.5 + b], [28, 29.5 + b]], 0.1, 1);
      curve([[14, 37.5 + b], [21, 33.5 + b], [29, 32 + b]], 0.1, 1);
      curve([[18, 37 + b], [23, 35.5 + b], [27, 33 + b]], 0.1, 1);
      curve([[11, 39 + b], [17, 35 + b], [21, 32 + b]], 0.1, 1);
    }, 1.8);
    // 冠羽
    part(() => { seg(hx - 3, hy - 3, hx - 12, hy - 8 + sw, 2, 0.6, 1); seg(hx - 4, hy - 1, hx - 12, hy - 2, 1.5, 0.6, 1); }, 2);
    part(() => ell(hx, hy, 6.6, 6.1, sph(hx, hy, 6.6, 6.1, 0.72, 1.4)), 2.5);
    // へら状のくちばし
    const tx = bx + 4, ty = 46 + bob;
    part(() => {
      seg(hx + 5, hy + 1, hx + (tx - hx) * 0.55 + 5, hy + (ty - hy) * 0.4, 2.8, 1.8, 0.05);
      seg(hx + (tx - hx) * 0.55 + 5, hy + (ty - hy) * 0.4, tx, ty, 1.8, 1.6, 0.05);
      ell(tx, ty + 3, 4.5, 5.1, 0.05);
      curve([[hx + 6, hy], [hx + (tx - hx) * 0.55 + 5.4, hy + (ty - hy) * 0.4], [tx + 0.5, ty]], 0.9, 1);
      curve([[tx - 2.5, ty + 3], [tx - 1.6, ty + 0.6], [tx + 0.6, ty]], 1, 2);
    }, 2.5);
    ell(tx + 0.8, ty + 5.6, 1.3, 1, 0.9);
    ell(hx - 0.6, hy - 0.8, 1.7, 1.8, 0); dot(hx - 1.2, hy - 1.6, 1, 1);
    line(hx + 1, hy, hx + 4, hy + 0.3, 0, 2);
    line(hx - 3.5, hy + 2.2, hx - 2.5, hy + 2.2, 0.2, 2);
    for (const d of [-1, 1]) { bead(bx + d * 6.5, 53 - abs(sw) * 2, 1.6); bead(bx + d * 8.5, 50.5, 1); }
    sparkle(10, 53, max(0, sin(t * TAU * 2) * 2));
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
return spoonbill_mono;
},
function(){
const sleipnir_mono = (() => {
  // 八本脚の神馬スレイプニル　1bit 12fps 48コマ
  const N = 48;
  const OX = 4.2, OY = 4, K = 2.2;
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
    const ph = t * TAU * 2;
    const bob = sin(ph) * 1.5;
    // 足元の風
    const wind = (cx, cy, r, a0) => {
      const pts = [];
      for (let k = 0; k < 12; k++) {
        const a = a0 + k * 0.2, rr = r * (1 - k / 30);
        pts.push([cx + cos(a) * rr, cy + sin(a) * rr * 0.5]);
      }
      part(() => { curve(pts.slice(0, 7), 1, 2); curve(pts.slice(6), 1, 1); }, 1.5);
    };
    // 八本の脚
    const leg = (rootx, i, tone, dir) => part(() => {
      const p = ph - i * 0.8;
      const swing = sin(p) * 2.5, lift = max(0, cos(p)) * 5;
      const kx = rootx + dir * 2 + swing * 0.5, ky = 45 + bob - lift * 0.4;
      const fx = rootx + dir * 2.5 + swing - (dir > 0 ? lift * 0.4 : 0), fy = 55 - lift;
      seg(rootx, 36 + bob, kx, ky, 2.6, 1.5, tone);
      seg(kx, ky, fx, fy, 1.3, 1.1, tone);
      rect(fx - 1, fy + 1, 4, 3, 0); line(fx - 0.5, fy + 1.3, fx + 2, fy + 1.3, 1, 1);
    }, 1.8);
    // 奥の四本
    [17, 26, 36, 45].forEach((x, i) => leg(x, i * 2 + 1, 0.16, i % 2 ? 1 : -1));
    // 尾
    const fl = sin(ph) * 2;
    part(() => {
      seg(15, 30 + bob, 8, 31 + bob + fl, 4, 4.5, 0.95);
      seg(8, 31 + bob + fl, 7, 42 - fl, 4.5, 1, 0.95);
      curve([[14, 29 + bob], [8, 30 + bob + fl], [6, 36 + bob]], 0.2, 1);
      curve([[13, 32 + bob], [9, 34 + bob + fl], [8, 40 - fl]], 0.2, 1);
    }, 2.5);
    // 胴と首（灰銀）
    const coat = (x, y) => clamp(0.62 - (y - 30 - bob) * 0.038 - (x - 30) * 0.004, 0.3, 0.92);
    part(() => {
      ell(28, 31 + bob, 15, 7.5, coat);
      ell(18, 30 + bob, 8, 7.5, coat);
      ell(38, 30 + bob, 8, 8, coat);
      seg(40, 27 + bob, 47, 17 + bob, 6, 4.2, coat);
      curve([[13, 28 + bob], [16, 24.5 + bob], [21, 24.5 + bob]], 1, 2);
      curve([[34, 26 + bob], [37, 31 + bob], [35, 36 + bob]], 0.05, 1);
      curve([[20, 27 + bob], [24, 32 + bob], [22, 36 + bob]], 0.05, 1);
    }, 2.5);
    // 手前の四本
    [12, 21, 31, 40].forEach((x, i) => leg(x, i * 2, 0.68, i % 2 ? 1 : -1));
    // 頭
    part(() => {
      seg(47, 16 + bob, 56, 25 + bob, 5, 3, coat);
      seg(47, 15 + bob, 55, 23 + bob, 3.4, 2.4, 0.78);
      seg(55, 24 + bob, 57, 26 + bob, 3, 2.6, 0.3);
      poly([[45, 13 + bob], [45, 4.5 + bob], [50.5, 12 + bob]], 0.6);
      line(46, 7.5 + bob, 47.4, 11.5 + bob, 1, 2);
    }, 2.5);
    ell(51, 18 + bob, 1.6, 1.8, 0); dot(50.5, 17.3 + bob, 1, 0.9);
    dot(56.6, 26 + bob, 0, 1.6);
    line(48, 14.8 + bob, 53, 16.6 + bob, 0, 2);
    // たてがみ
    part(() => {
      for (let i = 0; i < 5; i++) {
        const x = 44 - i * 3, y = 11 + bob + i * 3.6;
        const w = sin(ph - i * 1.1) * 2;
        part(() => {
          seg(x + 1, y + 1, x - 5, y - 1 + w, 2.4, 1.6, 1);
          seg(x - 5, y - 1 + w, x - 11, y + 1 + w, 1.6, 0.5, 1);
          curve([[x, y + 1.5], [x - 5, y - 0.3 + w], [x - 9, y + 1 + w]], 0.4, 1);
        }, 1.8);
      }
      seg(47, 11 + bob, 53, 15 + bob, 2, 0.7, 1);
    }, 2);
    wind(16, 57, 10, ph);
    wind(43, 58, 12, ph + 2.5);
    wind(31, 59, 7, -ph);
    for (let i = 0; i < 3; i++) {
      const q = (t * 3 + i / 3) % 1;
      const x = 20 - q * 12, y = 13 + i * 6;
      part(() => curve([[x, y + 1], [x + 2, y], [x + 4, y - 0.2], [x + 6, y + 0.4]], 1, 1), 1.5);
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
return sleipnir_mono;
},
function(){
const riders_jacket_mono = (() => {
  // ライダースジャケット　1bit 12fps 48コマ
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
    const flap = max(0, sin(t * TAU)) * 2.5;
    // 黒革：ほぼ黒に斜めの艶
    const hide = v => (x, y) => {
      const g1 = sin((x * 0.9 + y * 0.35) * 0.5);
      return g1 > 0.86 ? v + 0.25 : v;
    };
    // 袖
    for (const d of [-1, 1]) {
      const x = v => 34 + d * v * 0.93;
      part(() => {
        poly([[x(11), 14], [x(20), 17], [x(26), 31], [x(29), 52], [x(21), 55], [x(17), 38], [x(14), 30]], hide(d < 0 ? 0.18 : 0.08));
        curve([[x(19), 20], [x(24), 33], [x(26), 48]], d < 0 ? 1 : 0.8, d < 0 ? 2 : 1);
        curve([[x(19), 36], [x(24), 34]], 0.9, 1);
        curve([[x(20), 39], [x(23), 39.5]], 0.9, 1);
      }, 2.5);
      part(() => { poly([[x(21), 50], [x(29), 47], [x(30), 53], [x(22), 56]], 0.12); line(x(22), 52.5, x(29), 50, 1, 1); }, 2, 2);
      for (let k = 0; k < 3; k++) dot(x(23 + k * 2), 54 - k * 0.6, 1, 1.4);
    }
    // 身頃
    part(() => {
      poly([[22, 13], [46, 13], [50, 20], [46, 36], [48, 57], [20, 57], [22, 36], [18, 20]], (x, y) => hide(x < 24 ? 0.25 : x > 43 ? 0.04 : 0.1)(x, y));
      curve([[23, 20], [25, 34]], 1, 2); curve([[24, 40], [23, 52]], 0.9, 1); curve([[44, 40], [45, 52]], 0.9, 1);
      curve([[30, 28], [27, 44]], 0.8, 1);
    }, 2.5);
    // 裾の帯
    part(() => { rect(19, 53, 31, 7, cyl(19, 50, 0.02, 0.4)); line(19, 55, 49, 55, 1, 1); line(19, 58.5, 49, 58.5, 0.8, 1); }, 2, 2);
    part(() => { rect(29, 54, 7, 5, 0.95); rect(31, 55.6, 3, 2, 0); }, 2);
    // 中の服
    part(() => poly([[29, 12], [40, 12], [36, 27]], lin(12, 27, 0.9, 0.6)), 2);
    // 襟と折り返し（白の縁取りで形を出す）
    const lapel = (pts, edge) => part(() => {
      poly(pts, lin(11, 34, 0.45, 0.18));
      curve(pts.concat([pts[0]]), 1, 1);
      curve(edge, 0, 2);
    }, 2.5);
    lapel([[28, 11], [22, 13 - flap * 0.3], [16 - flap, 20 - flap], [23, 23], [20, 27], [34, 34], [31, 22]], [[28, 15], [20 - flap * 0.6, 20 - flap * 0.7]]);
    lapel([[40, 11], [46, 13 - flap * 0.3], [52 + flap, 20 - flap], [45, 23], [48, 27], [34, 34], [37, 22]], [[40, 15], [48 + flap * 0.6, 20 - flap * 0.7]]);
    // 斜めの銀ファスナー
    part(() => {
      seg(39, 30, 29, 52, 1.7, 1.7, 0.6);
      for (let k = 0; k <= 10; k++) {
        const x = 39 - k, y = 30 + k * 2.2;
        line(x - 1.2, y - 0.5, x + 1.2, y + 0.5, k % 2 ? 1 : 0, 2);
      }
    }, 2, 1);
    part(() => { rect(37, 29, 4, 3, 1); seg(40, 32, 42, 37, 1.2, 1.5, 0.9); }, 2);
    part(() => { seg(23, 43, 29, 40, 1.2, 1.2, 0.85); dot(25, 42, 0, 1); dot(27, 41, 0, 1); }, 2, 1);
    part(() => { seg(39, 47, 45, 46, 1.2, 1.2, 0.85); dot(41, 46.7, 0, 1); dot(43, 46.3, 0, 1); }, 2, 1);
    // 鋲
    const studs = [[19 - flap, 20 - flap], [23, 26], [21, 16], [47, 16], [49 + flap, 20 - flap], [45, 26]];
    for (const [x, y] of studs) part(() => { ell(x + 0.5, y + 0.5, 1.4, 1.4, 1); dot(x + 1, y + 1, 0, 0.8); }, 1.6);
    for (const [x, y] of [[17, 18], [22, 15], [46, 15], [51, 18]]) dot(x, y, 1, 1.3);
    // 金具が順に光る
    const spots = [[19 - flap, 20 - flap], [47, 16], [39, 30], [45, 26], [33, 43], [32, 55], [23, 26]];
    const q = (t * spots.length) % 1, i = floor(t * spots.length);
    sparkle(spots[i][0], spots[i][1], q < 0.2 ? 2 : q < 0.65 ? 4 : 2);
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
return riders_jacket_mono;
},
function(){
const kakinoha_sushi_mono = (() => {
  // 柿の葉寿司 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const grain = v => (x, y) => (Math.sin(y * 2.6 + Math.sin(x * 0.35) * 2.2) > 0.86 ? v - 0.45 : v);
    // 木箱の奥と底
    part(() => poly([[11, 15], [59, 15], [64, 45], [6, 45]], grain(0.72)), 3);
    part(() => poly([[14, 19], [56, 19], [60, 45], [10, 45]], (x, y) => (y < 22 ? 0.06 : 0.22)));
    line(12, 16.5, 58, 16.5, 1, 2);
    function parcel(x, y, w, h, autumn) {
      const ink = autumn ? 0 : 1;
      part(() => rr(x, y, w, h, 2.2, (px, py) => {
        const u = (px - x) / w, v = (py - y) / h;
        return autumn ? 0.92 - (u + v) * 0.24 : 0.46 - (u + v) * 0.2;
      }), 3);
      // 葉脈と、重ねた葉の折り目
      line(x + 2, y + h - 2.6, x + w - 2.4, y + 2, ink, 2);
      for (let k = 4; k < w - 3; k += 3.6) {
        const vx = x + k, vy = y + h - 2.6 - (k - 2) * (h - 4.6) / (w - 4.4);
        line(vx, vy, vx - 0.4, vy - 2.6, ink);
        line(vx, vy, vx + 2.6, vy + 0.6, ink);
      }
      line(x + 0.6, y + h * 0.42, x + w * 0.4, y + 0.6, 0, 2);
    }
    parcel(14, 20, 13, 13, false);
    parcel(29, 20, 13, 13, true);
    parcel(44, 20, 12, 13, false);
    parcel(11, 34, 14, 14, true);
    parcel(45, 34, 14, 14, true);
    const open = ease(6, 16, f) - ease(34, 44, f);
    parcel(27, 34, 16, 14, false);
    if (open > 0.05) {
      // 中の鯖寿司
      part(() => rr(28.6, 35.6, 12.8, 11, 3, (x, y) => (rnd(x * 2.2, y * 2.2) > 0.86 ? 0.45 : 1)));
      part(() => poly([[28, 40], [32, 35.6], [42, 35.6], [41.4, 41], [35, 43.4], [29, 44]], (x, y) => clamp(1.08 - (y - 35) / 11, 0.3, 1)));
      part(() => poly([[30, 39], [33, 35.8], [42, 35.8], [41, 38], [35, 39.2]], 0.22), 1);
      for (const s of [[33, 36, 34.4, 38.6], [36.2, 36, 37.6, 38.4], [39.2, 36, 40.4, 37.8]]) line(s[0], s[1], s[2], s[3], 0, 2);
      line(31, 41.6, 40, 39.6, 1, 2);
      line(32.4, 43, 38, 41.6, 0);
    }
    // 開く葉ぶた
    const tip = 47 - open * 26, inner = open > 0.55;
    const flap = [[27, 34], [43, 34], [43 + open * 3, tip - open * 2], [35, tip + 1], [27 - open * 3, tip - open * 2]];
    part(() => {
      if (Math.abs(tip - 34) < 2) rect(27, 33.4, 16, 2.4, 0.4);
      else poly(flap, (x, y) => (inner ? 0.82 : 0.42) - (x - 27) / 70);
    }, 3);
    const vein = inner ? 0 : 1;
    line(35, 34, 35, tip, vein, 2);
    if (Math.abs(tip - 34) > 4) for (let k = 1; k < 4; k++) {
      const yy = 34 + (tip - 34) * k / 4, d = tip > 34 ? 2.6 : -2.6;
      line(35, yy, 30.6, yy + d, vein);
      line(35, yy, 39.4, yy + d, vein);
    }
    // 手前の板
    part(() => poly([[6, 48], [64, 48], [61, 61], [9, 61]], (x, y) => grain(0.86 - (y - 48) / 34)(x, y)), 3);
    part(() => rect(6, 46.6, 58.6, 3, 1));
    for (const x of [15, 27, 41, 53]) line(x, 54, x + 7, 54, 0, 2);
    line(20, 57.6, 34, 57.6, 0); line(44, 58.4, 52, 58.4, 0);
    for (const x of [12, 59]) for (const y of [53, 57]) { ell(x, y, 1.1, 1.1, 0); dot(Math.round(x * K), Math.round(y * K), 1); }
    if (open > 0.95) spark(44.5, 37, f % 8 < 4 ? 5 : 3);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return kakinoha_sushi_mono;
},
function(){
const butterfly_chair_mono = (() => {
  // バタフライチェア 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f % 24;
    const sag = Math.round(Math.sin(t * Math.PI / 6) * 4 * Math.exp(-t / 9));
    const tip = Math.round(sag * 0.4);
    // 奥の脚
    part(() => { path([[14, 15 + tip], [46, 62]], 1.3, 1.3, 0.2); path([[56, 15 + tip], [24, 62]], 1.3, 1.3, 0.2); });
    line(14, 15 + tip, 46, 62, 1); line(56, 15 + tip, 24, 62, 1);
    // 帆布（くぼみほど濃い網点）
    const cloth = [[10, 10 + tip], [17, 9 + tip], [27, 20 + sag], [35, 23 + sag], [43, 20 + sag], [53, 9 + tip], [60, 10 + tip],
      [59, 24], [61, 40 + tip], [57, 46 + tip], [46, 50 + sag], [35, 52 + sag], [24, 50 + sag], [13, 46 + tip], [9, 40 + tip], [11, 24]];
    part(() => poly(cloth, (x, y) => {
      const nx = (x - 35) / 19, ny = (y - 38 - sag) / 11, d = nx * nx + ny * ny;
      let v = 1.02 - (x - 10) / 260 - (y - 10) / 210;
      if (d < 1) v = Math.min(v, 0.5 + d * 0.42 - ny * 0.14);
      return v;
    }), 3);
    lines([[15, 13 + tip], [21, 25], [24, 36 + sag]], 0, 2);
    lines([[55, 13 + tip], [49, 25], [46, 36 + sag]], 0, 2);
    lines([[17, 13 + tip], [23, 25], [26, 35 + sag]], 1);
    lines([[53, 13 + tip], [47, 25], [44, 35 + sag]], 1);
    lines([[11, 40 + tip], [22, 46 + sag], [35, 48 + sag], [48, 46 + sag], [59, 40 + tip]], 0, 2);
    lines([[12, 39 + tip], [22, 44.6 + sag], [35, 46.6 + sag], [48, 44.6 + sag], [58, 39 + tip]], 1, 2);
    for (let x = 17; x < 54; x += 3.6) {
      const y = 42.4 + sag + 2.6 * Math.sin((x - 13) / 44 * Math.PI);
      line(x, y, x + 1.6, y + 0.2, 0);
    }
    // 革の先端ポケット
    for (const p of [[13, 11 + tip], [57, 11 + tip], [12, 42 + tip], [58, 42 + tip]]) {
      part(() => ball(p[0], p[1], 3.6, 3.1, 0.02, 0.5));
      ell(p[0] - 1.2, p[1] - 1, 0.8, 0.6, 1);
    }
    // 手前の脚
    for (const l of [[12, 45 + tip, 50, 63], [58, 45 + tip, 20, 63]]) {
      part(() => seg(l[0], l[1], l[2], l[3], 1.7, 1.7, 0.08));
      line(l[0] - 0.2, l[1] - 0.6, l[2] - 0.2, l[3] - 0.6, 1);
    }
    for (const x of [20, 50]) part(() => ell(x, 63, 2.8, 1.9, 0));
    part(() => ball(35, 55, 2.6, 2.6, 0.2, 1));
    if (t > 3 && t < 9) {
      part(() => { seg(4.6, 32, 4.6, 37, 0.7, 0.7, 1); seg(65.4, 32, 65.4, 37, 0.7, 0.7, 1); }, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return butterfly_chair_mono;
},
function(){
const platform_door_mono = (() => {
  // 駅のホームドア 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const open = ease(6, 18, f) - ease(32, 44, f);
    const moving = f >= 4 && f < 46;
    // ホームの床と点字ブロックの線
    part(() => poly([[7, 48], [63, 48], [64, 62], [6, 62]], (x, y) => 0.42 + (y - 48) / 34), 3);
    for (let x = 12; x < 62; x += 9) line(35 + (x - 35) * 0.9, 49, x, 54, 0);
    part(() => rect(7, 54, 56.6, 5, 1));
    for (let x = 9; x < 62; x += 3.6) { rect(x, 55.2, 1.4, 1, 0); rect(x, 57.2, 1.4, 1, 0); }
    // 開口の奥の線路
    part(() => rect(19, 30, 33, 18, 0));
    for (let x = 20; x < 51; x += 6) rect(x, 40.6, 2.6, 6.6, 0.4);
    line(19, 41.4, 52, 41.4, 1, 2); line(19, 45.2, 52, 45.2, 1, 2);
    // 引き戸
    const d = open * 14;
    function door(x, w, inner) {
      if (w < 1.5) return;
      part(() => rect(x, 27, w, 23, (px) => 1 - (px - x) / 60));
      part(() => rect(x, 27, w, 4, 0.2), 1);
      line(x, 28, x + w, 28, 1);
      if (w > 6) {
        part(() => rect(x + 2, 33, w - 4, 9, (px, py) => 0.78 - (py - 33) / 26), 1);
        line(x + 3, 40.4, x + Math.min(w - 3, 8), 35, 1, 3);
      }
      rect(x, 45, w, 2.6, 0.25);
      rect(inner, 27, 1.8, 23, 0);
    }
    door(19, 16 - d, 19 + 14.2 - d);
    door(35 + d, 17 - d, 35 + d);
    // 戸袋と表示灯
    for (const x of [7, 49]) {
      part(() => rr(x, 23, 14.6, 29, 2, (px, py) => 1.04 - (px - x) / 48 - (py - 23) / 150), 3);
      part(() => rect(x, 23.6, 14.6, 5.4, 0.22), 1);
      line(x + 1.4, 24.6, x + 13, 24.6, 1, 2);
      part(() => rect(x + 2.4, 33, 9.8, 10, 0.8), 1);
      for (let k = 35.4; k < 42; k += 2.4) line(x + 4, k, x + 10.6, k, 0, 2);
      rect(x, 46.4, 14.6, 2.8, 0.25);
      const lit = moving && Math.floor(f / 3) % 2 === 0, full = open > 0.98;
      part(() => rr(x + 3.8, 16.6, 7, 6.6, 2, full || lit ? 1 : 0.2), 2);
      if (full) { ell(x + 7.3, 19.6, 1.7, 1.7, 0); dot(Math.round((x + 6.8) * K), Math.round(19 * K), 1); }
      else if (lit) ell(x + 6, 18.6, 1.1, 0.9, 0.6);
      else ell(x + 6, 18.6, 1.1, 0.9, 1);
      if (lit || full) part(() => {
        seg(x + 7.3, 11.6, x + 7.3, 13.6, 0.55, 0.55, 1);
        seg(x + 1.6, 14, x + 2.8, 15.2, 0.55, 0.55, 1);
        seg(x + 13, 14, x + 11.8, 15.2, 0.55, 0.55, 1);
      }, 1);
    }
    if (open > 0.3) {
      const a = f % 8 < 4 ? 1 : 0;
      for (const s of [[28 - a, -1], [42 + a, 1]]) {
        part(() => path([[s[0], 16.6], [s[0] + s[1] * 3, 19.8], [s[0], 23]], 0.9, 0.9, 1), 2);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return platform_door_mono;
},
function(){
const underwater_city_mono = (() => {
  // 海底都市の夜景 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    // 藍の海と光の筋
    const beams = [[18, 4], [40, 6], [54, 3]].map(b => [b[0] + Math.sin(ph + b[0]) * 1.5, b[1]]);
    part(() => rr(6, 6, 58, 58, 6, (x, y) => {
      let v = 0.02 + Math.max(0, 40 - y) / 110;
      if (y < 34) for (const b of beams) {
        const u = x - b[0] + (y - 8) * 0.35;
        if (u >= 0 && u < b[1]) v += 0.22 * (1 - (y - 6) / 32);
      }
      return v;
    }), 3);
    // 遠くの塔
    for (const t of [[11, 30, 3], [34, 17, 4], [58, 27, 3]]) {
      rect(t[0] - 2.4, t[1], t[2] + 1.6, 52 - t[1], 0);
      ell(t[0] - 0.8, t[1], 3, 3, 0);
      line(t[0] - 3.2, t[1] + 1, t[0] - 3.2, 46, 0.45);
      line(t[0] - 3.2, t[1], t[0] - 0.8, t[1] - 2.8, 0.5);
      for (let y = t[1] + 2; y < 44; y += 4) rect(t[0] - 1.2, y, 1.4, 1.4, (y + Math.floor(f / 12)) % 3 ? 0.55 : 1);
    }
    // 海底
    const bed = [[6, 52], [14, 49], [24, 53], [38, 50], [52, 54], [63.6, 50], [63, 61], [59, 63.6], [11, 63.6], [6, 61]];
    poly(bed, (x, y) => (rnd(x * 1.6, y * 1.6) > 0.82 ? 0.55 : 0.2 - (y - 50) / 90));
    lines(bed.slice(0, 6), 0.7, 2);
    // 連絡管
    for (const p of [[18, 46, 34, 42], [40, 43, 53, 48]]) {
      part(() => seg(p[0], p[1], p[2], p[3], 2.3, 2.3, (x, y) => {
        const d = y - (p[1] + (p[3] - p[1]) * (x - p[0]) / (p[2] - p[0]));
        return d < -0.7 ? 1 : d < 0.9 ? 0.5 : 0.18;
      }));
      for (let k = 0.15; k < 1; k += 0.2) ell(p[0] + (p[2] - p[0]) * k, p[1] + (p[3] - p[1]) * k, 0.7, 0.7, 1);
    }
    function dome(cx, cy, r, seed) {
      part(() => region(cx - r, cy - r, cx + r, cy, (x, y) => {
        const d = Math.hypot(x - cx, y - cy) / r;
        if (d > 1) return null;
        if (d > 0.9) return 1;
        if (d > 0.82) return 0.45;
        if (Math.abs(((x - cx) % 6 + 9) % 6 - 3) < 0.28) return 0.4;
        return 0.06 + (cy - y) / r * 0.12;
      }), 3);
      for (let i = 0; i < r * 1.5; i++) {
        const hx = cx - r + 3 + (i * 7 + seed) % (2 * r - 5);
        const hy = cy - 2 - (i * 5 + seed * 3) % (r - 3);
        if ((hx - cx) * (hx - cx) + (hy - cy) * (hy - cy) > (r - 3) * (r - 3)) continue;
        const lit = (i + Math.floor(f / 8) + seed) % 7 !== 0;
        rect(hx - 0.3, hy - 0.3, 1.9, 1.9, 0);
        rect(hx, hy, 1.4, 1.4, lit ? 1 : 0.3);
      }
      for (let k = 0; k < r * 1.6; k++) {
        const a = Math.PI * (1.1 + k / r * 0.2);
        ell(cx + Math.cos(a) * (r - 2.4), cy + Math.sin(a) * (r - 2.4), 0.55, 0.55, 1);
      }
      part(() => rr(cx - r - 1, cy, 2 * r + 2.4, 3.8, 1, 0.7), 2);
      for (let x = cx - r + 1; x < cx + r; x += 3) rect(x, cy + 1.4, 1.2, 1.4, 0);
      line(cx - r, cy + 0.6, cx + r, cy + 0.6, 1);
    }
    dome(17, 49, 9, 2);
    dome(52, 51, 10, 5);
    dome(36, 48, 14, 1);
    // 海藻
    for (const w of [[9, 12, 0], [26, 8, 2], [61, 10, 4]]) {
      const p = [];
      for (let k = 0; k <= w[1]; k += 2) p.push([w[0] + Math.sin(k * 0.6 - ph * 2 + w[2]) * 1.4, 61 - k]);
      part(() => path(p, 1, 0.5, 0.75), 2);
    }
    // 魚影
    function fish(x, y, dir) {
      if (x < 10 || x > 60) return;
      part(() => {
        ell(x, y, 3, 1.7, 1);
        poly([[x - dir * 2, y], [x - dir * 4.6, y - 1.8], [x - dir * 4.6, y + 1.8]], 1);
      }, 2);
      rect(x + dir * 1.3, y - 0.6, 0.9, 0.9, 0);
      line(x - dir * 0.6, y - 1, x - dir * 0.6, y + 1, 0.5);
    }
    fish(Math.round(f * 1.5) - 2, 18 + Math.sin(ph * 2), 1);
    fish(Math.round(f * 1.5) - 9, 23 + Math.sin(ph * 2 + 1), 1);
    fish(72 - Math.round(((f + 20) % 48) * 1.5), 11, -1);
    // 泡
    for (const b of [[13, 0, 2], [29, 17, 1], [44, 30, 1], [57, 9, 2], [23, 36, 1]]) {
      const t = (f + b[1]) % 48;
      const y = 52 - t, x = b[0] + Math.sin(t * 0.4);
      if (y < 9) continue;
      const r = b[2] > 1 ? 1.6 : 1;
      part(() => ell(x, y, r, r, 1), 1);
      if (b[2] > 1) ell(x + 0.3, y + 0.3, 0.8, 0.8, 0.1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return underwater_city_mono;
},
function(){
const stalagmite_field_mono = (() => {
  // 石筍の群れ 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const stone = (x, y) => (rnd(x * 1.3, y * 1.3) > 0.8 ? 0.55 : rnd(x * 0.6, y * 0.6) > 0.75 ? 0.06 : 0.26);
    // 天井の岩と鍾乳石
    part(() => poly([[22, 5], [50, 5], [46, 9.4], [42, 8], [39, 11], [32, 10.4], [28, 9]], stone), 3);
    for (const s of [[36, 9, 16.4, 2.7, 0.4], [27, 8, 11.6, 1.7, 0.4], [45, 8, 10.6, 1.5, 0.4]]) {
      part(() => seg(s[0], s[1], s[0], s[2], s[3], s[4], x => 0.95 - clamp((x - s[0] + 1) / 3, 0, 1) * 0.5));
    }
    // 床
    part(() => ell(35, 56, 29, 8, stone), 3);
    ell(33, 54, 23, 5, (x, y) => (rnd(x * 1.5, y * 1.5) > 0.82 ? 0.2 : 0.48));
    function column(x, base, top, w) {
      const h = base - top;
      const half = y => {
        const t = clamp((y - top) / h, 0, 1), m = ((y - top) % 6 + 6) % 6;
        return 1.3 + (w - 1.3) * Math.pow(t, 1.3) + (m > 4 && y < base ? 0.8 * Math.sin((m - 4) / 2 * Math.PI) : 0);
      };
      part(() => {
        region(x - w - 1.4, top, x + w + 1.4, base, (px, y) => {
          const hw = half(y), u = (px - x) / (hw + 0.3), t = (y - top) / h;
          if (Math.abs(u) > 1) return null;
          if (((y - top) % 6 + 6) % 6 < 0.55 && t > 0.15 && u > -0.55) return 0.2;
          return 1.2 - Math.abs(u + 0.42) * 0.82 - t * 0.14;
        });
        ell(x, top + 1, 1.8, 1.8, 1);
        ell(x, base, w + 2, 2.6, (px, y) => 0.95 - (px - x + w) / (w * 3.4) - (y - base) / 8);
      }, 3);
      line(x - 0.4, top + 1.6, x - w * 0.45, base - 3, 1, 2);
    }
    column(17, 52, 30, 5);
    column(53, 52, 26, 5);
    column(36, 54, 29, 7);
    column(26, 57, 45, 3.5);
    column(48, 58, 43, 4);
    column(10, 57, 49, 2.5);
    column(61, 56, 47, 2.5);
    for (const p of [[18, 61], [38, 60], [57, 60], [31, 62]]) part(() => ball(p[0], p[1], 2.8, 1.8, 0.1, 0.8));
    // 滴と波紋
    const t = f % 24;
    if (t < 7) {
      part(() => ell(36, 17.4 + t * 0.2, 0.8 + t * 0.15, 0.8 + t * 0.2, 1));
    } else if (t < 13) {
      const y = 18 + (t - 6) * (t - 6) * 0.25 + (t - 6) * 0.3;
      part(() => seg(36, y - 2.6, 36, y, 0.4, 1.4, 1));
    } else {
      const r = (t - 12) * 0.9 + 1;
      if (t < 21) part(() => {
        for (let a = 0; a < 40; a++) {
          if (t > 18 && a % 4 > 1) continue;
          ell(36 + Math.cos(a / 40 * 6.283) * r, 29.4 + Math.sin(a / 40 * 6.283) * r * 0.4, 0.55, 0.55, 1);
        }
      }, 1);
      if (t < 17) part(() => {
        ell(36 - r * 0.7, 28 - (t - 12), 0.8, 0.8, 1);
        ell(36 + r * 0.7, 28 - (t - 12), 0.8, 0.8, 1);
        ell(36, 25.6 - (t - 12), 0.9, 1.1, 1);
      }, 1);
    }
    if (f % 16 < 8) spark(53, 20, 4); else spark(14, 23, 4);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stalagmite_field_mono;
}
]);
