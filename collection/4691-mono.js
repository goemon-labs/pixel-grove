window.pixelBatch("4691-mono",[
function(){
const go_kart_ride_mono = (() => {
  // 遊園地ゴーカート　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const s = f % 4 < 2 ? 0 : 0.5;
  ell(34, 58.5, 27.5, 3, 0.35, 0);
  // 旗（無地の三段）
  seg(14, 44 + s, 11.5, 9 + s, 0.9, 0.9, W);
  const wv = x => 1.8 * Math.sin((x - 12) * 0.55 - a * 4) * Math.min(1, (x - 12) / 6);
  shape(12, 6, 31, 25, (x, y) => x >= 12 && x < 30 && y >= 9 + s + wv(x) && y < 21 + s + wv(x), (x, y, i, j) => {
    const v = y - 9 - s - wv(x);
    const shade = Math.cos((x - 12) * 0.55 - a * 4) > 0.3 ? 0.22 : 0;
    if (v < 4) return 0.2 - shade * 0.5;
    if (v < 8) return 1 - shade;
    return 0.6 - shade;
  });
  // 座席と運転手
  poly([[19.5, 28 + s], [27, 26.5 + s], [30, 45 + s], [20, 45 + s]], 0.1);
  path([[21.5, 30 + s], [22.4, 43 + s]], W, 2);
  poly([[25, 33 + s], [35, 33 + s], [39, 44 + s], [25, 44 + s]], 0.42);
  ell(32, 27.4 + s, 7.6, 7.4, 0.9);
  poly([[23, 29 + s], [23.4, 23 + s], [27, 19 + s], [32, 17.6 + s], [37, 19 + s], [40.4, 23.6 + s], [33, 24 + s], [30.6, 27 + s], [30, 32.6 + s], [25.6, 32 + s]], sh(31, 24 + s, 10, 9, 0.25, 0.85));
  path([[25.4, 24 + s], [29, 20.6 + s], [34, 19.6 + s]], W, 3);
  ell(35.6, 26.8 + s, 0.9, 1.3, B, 0);
  path([[34.2, 24.8 + s], [37, 24.8 + s]], B, 2);
  path([[34.6, 31.2 + s], [36, 31.8 + s], [37.6, 30.8 + s]], B, 2);
  dot(33.2, 29.6 + s, 0.4, 3);
  // ハンドル
  seg(47, 43 + s, 43, 35 + s, 1.3, 1.3, 0.75);
  seg(40, 32.6 + s, 45.4, 38.4 + s, 1.9, 1.9, B, 1);
  seg(31, 36 + s, 37, 39 + s, 2.4, 2, 0.8);
  ell(41, 37 + s, 2.6, 2.6, W);
  // 赤い車体
  const body = [[13, 40 + s], [22, 40 + s], [25, 46 + s], [38, 46 + s], [44, 41 + s], [55, 42 + s], [63, 49 + s], [60, 53.5 + s], [14, 53.5 + s]];
  poly(body, (x, y) => (y < 45 ? 0.5 : y < 50 ? 0.34 : 0.14));
  path([[45, 42.4 + s], [54.6, 43.4 + s], [61, 48.6 + s]], W, 2);
  path([[14.4, 41.4 + s], [21, 41.4 + s]], W, 2);
  rect(30, 48.6 + s, 14, 2.4, W, 1);
  ell(52, 47 + s, 2.8, 2.8, W, 1);
  dot(52, 47 + s, B, 3);
  rect(60, 46.6 + s, 2.2, 3, W, 1);
  rect(8, 46.6 + s, 7, 4.2, (x, y) => (y < 48 ? 1 : 0.4));
  ell(9.4, 48.8 + s, 1, 1.2, B, 0);
  const wheel = (x, y, r) => {
    ell(x, y, r, r, B, 1);
    path(arc(x, y, r - 1, r - 1, 3.2, 5.2, 12), W, 1);
    for (let k = 0; k < 12; k++) {
      const t = f / 48 * TAU * 8 / 4 + k * TAU / 12;
      line(x + (r - 2) * Math.cos(t), y + (r - 2) * Math.sin(t), x + (r - 0.8) * Math.cos(t + 0.14), y + (r - 0.8) * Math.sin(t + 0.14), 0.7, 1);
    }
    ell(x, y, r * 0.5, r * 0.5, W, 0);
    for (let k = 0; k < 3; k++) {
      const t = f / 48 * TAU * 8 + k * TAU / 3;
      line(x, y, x + r * 0.46 * Math.cos(t), y + r * 0.46 * Math.sin(t), B, 2);
    }
    ell(x, y, 1.3, 1.3, B, 0);
    dot(x, y, W, 1);
  };
  wheel(20, 50, 9.2);
  wheel(51, 51, 7.8);
  for (let k = 0; k < 3; k++) {
    const p = (f / 16 + k / 3) % 1;
    const x = 8.6 - p * 1.2, y = 43 - p * 15, r = 1.4 + p * 1.8;
    ell(x, y, r, r, (u, v, i, j) => (p > 0.6 ? 0.55 : v < y ? 1 : 0.75), 2);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return go_kart_ride_mono;
},
function(){
const bidet_toilet_seat_mono = (() => {
  // 温水洗浄便座　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  let o = 1;
  if (f >= 30 && f < 36) o = 1 - (f - 30) / 6;
  else if (f >= 36 && f < 40) o = 0;
  else if (f >= 40) o = (f - 40) / 8;
  ell(34, 60, 22, 2.6, 0.35, 0);
  rect(6.5, 28, 13.5, 28, cy(6.5, 13.5, 0.5, 1.15));
  line(8, 32, 18.5, 32, B, 2);
  rect(10, 29, 5, 1.6, 0.4, 1);
  poly([[24, 46], [44, 46], [39, 54], [42, 60.5], [20, 60.5], [22, 52]], cy(20, 24, 0.45, 1.1));
  poly([[16, 37], [57, 37], [55, 44], [47, 50], [30, 52], [18, 46]], (x, y) => 1.05 - Math.max(0, y - 40) * 0.045 - Math.max(0, x - 40) * 0.012);
  path([[19, 40], [24, 45.6], [31, 48.6]], W, 2);
  seg(19, 36, 55.5, 36, 2.6, 2.6, (x, y) => (y < 36.4 ? 1 : 0.6));
  if (o > 0.6) {
    for (let x = 24; x <= 51; x += 2.6) {
      const h = (x + f / 3) % 5.2 < 2.6 ? 1.8 : 1;
      seg(x, 32.4, x, 32.4 - h, 0.55, 0.55, W, 1);
    }
    for (let k = 0; k < 4; k++) {
      const p = (f / 24 + k / 4) % 1;
      const x = 27 + k * 6.6, y = 30 - p * 8;
      path([[x, y], [x + 0.8, y - 1], [x, y - 2], [x + 0.8, y - 3]], B, 4);
      path([[x, y], [x + 0.8, y - 1], [x, y - 2], [x + 0.8, y - 3]], W, 2);
    }
  }
  const t = -o * 1.72, hx = 20, hy = 33;
  seg(hx, hy, hx + 24 * Math.cos(t), hy + 24 * Math.sin(t), 2.6, 4.2, (x, y) => 0.96);
  seg(hx + 4 * Math.cos(t), hy + 4 * Math.sin(t), hx + 21 * Math.cos(t), hy + 21 * Math.sin(t), 1, 2, 0.6, 1);
  ell(hx, hy, 1.6, 1.6, B, 1);
  if (o >= 1) {
    const p = [];
    for (let i = 0; i <= 38; i++) {
      const u = i / 40;
      p.push([26 + 26 * u, 33.6 - 56 * u * (1 - u) * 0.95]);
    }
    tube(p, 1.1, 0.8, W, 2);
    for (let i = 0; i < p.length; i++) if ((i + 96 - f * 2) % 8 < 3) dot(p[i][0], p[i][1], B, 1);
    for (let k = 0; k < 4; k++) ell(50 + k * 2.6, 32 - ((f + k * 3) % 6), 0.6, 0.8, W, 1);
  }
  rect(41, 39, 22, 9.4, (x, y) => (y < 40 ? 1 : 0.9));
  rect(42.8, 40.8, 6.4, 4.4, B, 0);
  rect(44, 42, 4, 1.8, f % 12 < 6 ? W : 0.5, 0);
  ell(52.4, 42.4, 1.4, 1.4, 0.3, 1);
  ell(56.2, 42.4, 1.4, 1.4, 0.65, 1);
  ell(60, 42.4, 1.4, 1.4, B, 1);
  for (let x = 51; x < 61; x += 2.6) rect(x, 45.6, 1.6, 1.2, B, 0);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bidet_toilet_seat_mono;
},
function(){
const soy_milk_mono = (() => {
  // できたて豆乳　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const milk = (x0, w) => cy(x0, w, 0.62, 1.05);
  // 瓶
  poly([[11, 25], [14, 21.5], [16, 19], [16, 12], [27, 12], [27, 19], [29, 21.5], [32, 25], [32, 56.5], [11, 56.5]], cy(11, 21, 0.35, 1));
  rect(13, 27, 17, 27.5, milk(13, 17), 1);
  rect(18.4, 18, 6.2, 10, milk(18, 7), 0);
  line(14.6, 30, 14.6, 52, W, 3);
  line(28.6, 32, 28.6, 50, 0.35, 2);
  rect(15, 7, 13, 5.4, (x, y) => ((x + 30) % 2.6 < 1 ? 0 : cy(15, 13, 0.2, 0.85)(x)));
  line(15.6, 8, 27.4, 8, W, 1);
  rect(13, 37, 17, 11, (x, y) => (y < 38.4 || y > 46.6 ? 0.05 : 0.45), 1);
  ell(21.5, 42.4, 4.4, 3.8, W, 1);
  ell(21.5, 42.6, 2, 2.4, 0.8, 1);
  line(21.5, 40.6, 21.5, 44.6, B, 1);
  // 椀
  poly([[30, 40], [63, 40], [60, 49], [53, 55], [40, 55], [33, 49]], cy(30, 33, 0.35, 1.1));
  rect(40, 54, 14, 4, cy(40, 14, 0.2, 0.8));
  path([[33.4, 45.6], [39, 46.6], [54, 46.6], [59.6, 45.6]], B, 2);
  for (let x = 36.6; x < 57; x += 4.6) path([[x, 50.6], [x + 1.4, 48.8], [x + 2.8, 50.6], [x + 1.4, 52.2], [x, 50.6]], B, 1);
  ell(46.5, 40, 16.6, 6, W);
  ell(46.5, 40.5, 14.2, 4.5, (x, y) => 0.93 - Math.max(0, 40 - y) * 0.08, 1);
  for (let k = 0; k < 3; k++) {
    const p = [];
    for (let x = 0; x <= 11 - k * 2; x += 1) p.push([40 + k * 3 + x, 38.4 + k * 2 + Math.sin(x * 0.8 + a * 2 + k * 2) * 0.8]);
    path(p, 0.45, 1);
  }
  // 湯気
  for (let k = 0; k < 3; k++) {
    for (let j = 0; j < 14; j++) {
      const y = 31 - j - k % 2 * 2;
      const x = 39 + k * 8 + 2 * Math.sin(j * 0.5 - a * 2 + k * 2);
      if ((j + 48 - f + k * 5) % 16 < 10) ell(x, y, 0.8, 0.8, W, 2);
    }
  }
  // さや豆と丸い豆
  const pod = (x0, y0, x1, y1) => {
    const dx = x1 - x0, dy = y1 - y0;
    const P = u => [x0 + dx * u, y0 + dy * u + Math.sin(u * Math.PI) * 1.4];
    const top = [], low = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, p = P(u), r = Math.sin(u * Math.PI) * (3 + 0.5 * Math.abs(Math.sin(u * Math.PI * 3)));
      top.push([p[0], p[1] - r]);
      low.unshift([p[0], p[1] + r * 0.85]);
    }
    poly(top.concat(low), 0.45);
    for (const u of [0.22, 0.5, 0.78]) {
      const p = P(u);
      ell(p[0], p[1], 2.1, 2, sh(p[0], p[1], 2.1, 2, 0.45, 1.2), 0);
      dot(p[0] - 0.7, p[1] - 0.7, W, 2);
    }
    path([P(0), [x0 - 1.6, y0 - 1.6]], B, 3);
  };
  pod(8.5, 53.6, 24, 58.6);
  pod(19, 49.6, 34, 52.4);
  for (const [x, y] of [[34, 59.4], [40, 60], [57, 58.4]]) {
    ell(x, y, 3.2, 2.8, sh(x, y, 3.2, 2.8, 0.4, 1.15));
    dot(x - 1, y - 1, W, 2);
    line(x + 0.4, y - 1.4, x + 1.6, y, B, 1);
  }
  if (f % 24 < 9) spark(31, 9, 3.4);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return soy_milk_mono;
},
function(){
const tapestry_wall_mono = (() => {
  // 織りのタペストリー　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  path([[13, 11], [34, 5.6], [55, 11]], B, 4);
  path([[13, 11], [34, 5.6], [55, 11]], 0.7, 2);
  ell(34, 6.4, 1.8, 1.8, W);
  const deer = [
    "c.c........", "c.c.c......", ".ccc.......", "..cc.......", ".cccc......",
    "cKcc.......", ".cccc......", "...ccc.....", "...cccccccc", "...ccccccccc",
    "...cccccccc.", "....cc...cc.", "....c.c..c.c", "....c.c..c.c", "...cc....cc."
  ];
  const col = (u, v) => {
    if (u < 3 || u > 41 || v < 3 || v > 36) return (u + v) % 4 < 2 ? 0 : 0.3;
    if (u < 4 || u > 40 || v < 4 || v > 35) return 1;
    if (u < 7 || u > 37 || v < 7 || v > 32) return Math.abs((u % 4) - 2) + Math.abs((v % 4) - 2) < 1.8 ? 1 : 0.05;
    const tu = u - 29.5, tv = v - 17;
    if (tu * tu / 46 + tv * tv / 80 <= 1) {
      const leaf = (Math.floor(u / 2.4) + Math.floor(v / 2.4)) % 2;
      return tu * tu / 46 + tv * tv / 80 > 0.72 ? 0 : leaf ? 0.9 : 0.1;
    }
    if (tu >= -1.2 && tu <= 1.2 && v > 23 && v < 32) return (v % 2 < 1) ? 0 : 1;
    if (v >= 30.6) return (u % 4 < 2) ? 1 : 0.1;
    const r = deer[Math.floor(v - 14.5)];
    const c = r && u >= 9 ? r[Math.floor(u - 9)] : undefined;
    if (c === "c") return 1;
    if (c === "K") return 0;
    return v % 6 < 1 ? 0.6 : 0.24;
  };
  const wave = v => Math.sin(v * 0.2 - a) * (v / 39) * 2.6;
  shape(8, 13, 60, 54, (x, y) => y >= 14 && y < 53.5 && x - wave(y - 14) >= 12 && x - wave(y - 14) < 56.5, (x, y) => {
    const v = y - 14, c = col(x - wave(v) - 12, v);
    const slope = Math.cos(v * 0.2 - a) * (v / 39);
    if (c > 0 && c < 0.7) return c + slope * 0.16;
    return slope < -0.45 && c === 1 ? 0.78 : c;
  });
  for (let i = 0; i < 8; i++) {
    const x = 13 + i * 6 + wave(39), s = 1.6 * Math.sin(a * 2 - i * 0.7);
    seg(x + 1, 53.6, x + 1 + s, 56, 0.6, 0.6, W, 2);
    poly([[x + s, 57], [x + 2.4 + s, 57], [x + 3.6 + s * 1.5, 62], [x - 1.4 + s * 1.5, 62]], (u, v, p) => (p % 3 === 0 ? 0.1 : 0.9), 2);
    ell(x + 1.2 + s, 56.6, 1.6, 1.4, W);
  }
  rect(9, 10.6, 50, 4.2, (x, y) => (y < 11.8 ? 1 : y < 13.4 ? 0.55 + (Math.sin(x * 1.3) > 0.8 ? -0.3 : 0) : 0.2));
  for (const x of [8, 60]) {
    ell(x, 12.7, 3.2, 3.6, sh(x, 12.7, 3.2, 3.6, 0.15, 1.1));
    dot(x - 1, 11.4, W, 2);
  }
  for (const x of [18, 30, 38, 50]) {
    rect(x, 9.6, 3, 7.4, 0.15);
    line(x + 0.9, 10.4, x + 0.9, 16.2, W, 1);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tapestry_wall_mono;
},
function(){
const hockey_goalie_mask_mono = (() => {
  // アイスホッケー守護者の面　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const hit = f >= 16 && f < 22;
  const cx = 30 - (hit ? 1 : 0), cyy = 35;
  poly([[cx - 22, cyy - 6], [cx - 19, cyy - 19], [cx - 9, cyy - 26.4], [cx + 9, cyy - 26.4], [cx + 19, cyy - 19], [cx + 22, cyy - 6], [cx + 19, cyy + 12], [cx + 9, cyy + 24], [cx, cyy + 28], [cx - 9, cyy + 24], [cx - 19, cyy + 12]], sh(cx, cyy, 24, 29, 0.4, 1.3));
  for (const s of [-1, 1]) {
    poly([[cx + s * 3, cyy - 25], [cx + s * 12.6, cyy - 23], [cx + s * 9, cyy - 17.6], [cx + s * 16.6, cyy - 17], [cx + s * 4.6, cyy - 6.6], [cx + s * 8, cyy - 14], [cx + s * 1.6, cyy - 14]], s < 0 ? 0.14 : 0.04, 2);
    poly([[cx + s * 20.4, cyy - 4], [cx + s * 16, cyy + 4.6], [cx + s * 19, cyy + 6], [cx + s * 8.6, cyy + 18.6], [cx + s * 12, cyy + 9.6], [cx + s * 8.6, cyy + 8], [cx + s * 16, cyy - 3]], s < 0 ? 0.14 : 0.04, 2);
    path([[cx + s * 4, cyy - 24], [cx + s * 10.6, cyy - 22.4]], W, 1);
  }
  for (const [x, y] of [[-18, -11], [18, -11], [-5, 22.6], [5, 22.6], [0, -21]]) { ell(cx + x, cyy + y, 1.2, 1.2, B, 0); dot(cx + x - 0.4, cyy + y - 0.4, W, 1); }
  ell(cx, cyy + 3, 13.4, 13, 0.04);
  const blink = f % 48 >= 40 && f % 48 < 42;
  for (const s of [-5.6, 5.6]) {
    if (blink) line(cx + s - 2, cyy, cx + s + 2, cyy, W, 2);
    else { ell(cx + s, cyy, 2.4, 2, W, 0); ell(cx + s, cyy + 0.2, 1.1, 1.5, B, 0); dot(cx + s - 0.4, cyy - 0.6, W, 1); }
    path([[cx + s - 2.6, cyy - 4 - (s < 0 ? 0.6 : -0.6)], [cx + s + 2.6, cyy - 4 + (s < 0 ? 0.6 : -0.6)]], 0.75, 2);
  }
  const bar = (x0, y0, x1, y1) => { seg(x0, y0, x1, y1, 0.95, 0.95, W, 2); };
  for (const x of [-9, 0, 9]) bar(cx + x, cyy - 8, cx + x * 0.85, cyy + 15);
  for (const [y, w] of [[-8, 11], [3.6, 13], [10, 11]]) bar(cx - w, cyy + y, cx + w, cyy + y);
  tube(arc(cx, cyy + 3, 13.6, 13.2, 0, TAU, 40), 1.4, 1.4, (x, y) => (y < cyy + 3 ? 1 : 0.8), 2);
  let px, py;
  if (f < 16) { px = 56 - f * 0.45; py = 10 + f * 1.45; }
  else { const u = (f - 16) / 32; px = 49 + 8 * Math.sin(u * Math.PI); py = 33 + 21 * Math.sin(u * Math.PI) - 23 * u; }
  if (f < 16) for (let k = -1; k <= 1; k++) {
    const x = px + 2.6 + k * 3, y = py - 5 - k;
    if (y > 8) seg(x, y, clamp(x + 3, 0, 62), Math.max(5, y - 6), 0.6, 0.3, W, 2);
  }
  ell(px, py + 2, 6.2, 3.7, B, 1);
  ell(px, py, 6.2, 3.7, 0.16, 1);
  path(arc(px, py, 5, 2.8, 3.3, 5.6, 8), W, 1);
  path(arc(px, py + 1.2, 6, 3.6, 0.3, 2.8, 10), W, 1);
  if (hit) {
    const r = 4 + (f - 16);
    spark(48, 32, 6);
    for (let j = 0; j < 8; j++) {
      const t = j * TAU / 8 + 0.4;
      seg(48 + r * Math.cos(t), 32 + r * Math.sin(t), 48 + (r + 2.4) * Math.cos(t), 32 + (r + 2.4) * Math.sin(t), 0.7, 0.3, W, 2);
    }
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return hockey_goalie_mask_mono;
},
function(){
const gashadokuro_mono = (() => {
  // がしゃどくろ　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const lean = 1.5 * Math.sin(a);
  const chat = f % 24 < 12 ? (f % 4 < 2 ? 4 : 1) : 2;
  const bone = (x0, y0, x1, y1) => (x, y) => 0.95 - clamp((x - (x0 + x1) / 2) * 0.05 + (y - (y0 + y1) / 2) * 0.03, 0, 0.45);
  const limb = (x0, y0, x1, y1, r0, r1, h) => seg(x0, y0, x1, y1, r0, r1, bone(x0, y0, x1, y1), h);
  for (let y = 40; y < 61; y += 4) ell(34, y, 3.5, 2.3, sh(34, y, 3.5, 2.3, 0.45, 1.15));
  for (let i = 0; i < 3; i++) {
    const y = 44 + i * 6, w = 14 - i * 2.5;
    for (const s of [-1, 1]) tube([[34 + s * 2.6, y], [34 + s * w * 0.75, y - 1], [34 + s * w, y + 3]], 1.7, 1.2, i ? 0.8 : 0.95, 2);
  }
  const reach = 1.5 + 1.5 * Math.sin(a * 2);
  for (const s of [-1, 1]) {
    const hx = 34 + s * 20.5, hy = 45 + lean;
    limb(34 + s * 8, 42, 34 + s * 22, 33 + lean, 2.5, 2);
    limb(34 + s * 22, 33 + lean, hx, hy, 2.1, 1.9);
    ell(34 + s * 22, 33 + lean, 3, 3, sh(34 + s * 22, 33 + lean, 3, 3, 0.4, 1.2));
    ell(hx, hy + 1, 4.2, 3.4, 0.9);
    for (let k = 0; k < 4; k++) {
      const x0 = hx + (k - 1.5) * 2.6, y0 = hy + 3;
      const x1 = x0 + (k - 1.5) * 1.5, y1 = y0 + 3.6 + reach * 0.6;
      limb(x0, y0, x1, y1, 1.2, 1.1);
      limb(x1, y1, x1 - s * 1.5, y1 + 3 + reach * 0.6, 1.1, 0.4);
    }
  }
  const jy = 35 + lean + chat;
  poly([[23, jy - 3], [26, jy - 1], [42, jy - 1], [45, jy - 3], [42, jy + 6], [37, jy + 8], [31, jy + 8], [26, jy + 6]], sh(34, jy, 13, 10, 0.4, 1.15));
  rect(27, jy - 1.4, 14.6, 3.2, W, 1);
  for (let x = 29.4; x < 41; x += 2.4) line(x, jy - 1.4, x, jy + 1.8, B, 1);
  if (chat > 1) rect(26.5, 34 + lean, 15.4, chat - 1, B, 0);
  const y = 20 + lean;
  const skull = sh(34, y, 18, 16, 0.4, 1.3);
  poly([[20, y + 5], [48, y + 5], [43, y + 14.4], [25, y + 14.4]], skull);
  ell(34, y, 17.2, 14.2, skull, 0);
  path(arc(34, y, 17.6, 14.6, 2.5, 6.9, 30), B, 2);
  rect(27, y + 11, 14.6, 3.2, W, 1);
  for (let x = 29.4; x < 41; x += 2.4) line(x, y + 11, x, y + 14, B, 1);
  path([[34, y - 13.6], [36.4, y - 10], [34.6, y - 8], [36, y - 5]], B, 2);
  path([[36.4, y - 10], [39, y - 9.4]], B, 1);
  const fl = Math.floor(f / 3) % 2;
  for (const s of [-1, 1]) {
    ell(34 + s * 7, y + 2, 5.6, 5, B, 1);
    ell(34 + s * 6.5, y + 3, 2.4 + fl * 0.5, 2.4, W, 0);
    ell(34 + s * 6.5, y + 3, 1, 1, 0.45, 0);
    line(34 + s * 2, y - 3.4, 34 + s * 11, y - 5, 0.4, 2);
  }
  poly([[34, y + 5], [31.4, y + 9.6], [33, y + 9.6], [34, y + 8], [35, y + 9.6], [36.6, y + 9.6]], B, 1);
  for (let i = 0; i < 4; i++) {
    const x = [10, 57, 9.6, 57.6][i], yy = [18, 16, 30, 29][i] + 2 * Math.sin(a * 2 + i * 1.6);
    const w = Math.sin(a * 4 + i);
    const flame = [[x - 3.2, yy + 1], [x - 2, yy - 3], [x + w, yy - 9], [x + 1.4, yy - 4.4], [x + 3, yy - 5.6], [x + 3.4, yy + 1]];
    poly(flame, (u, v, p, q) => ((p + q) % 2 ? 1 : 0.35), 2);
    ell(x, yy + 1, 3.4, 3.2, (u, v) => 1 - Math.hypot(u - x, v - yy - 1) * 0.1);
    ell(x, yy + 1.2, 1.3, 1.5, B, 0);
    dot(x, yy + 0.8, W, 1);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return gashadokuro_mono;
},
function(){
const monpe_mono = (() => {
  // もんぺ　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const puff = Math.sin(a * 2), sw = 1.4 * Math.sin(a);
  const half = y => y < 17 ? 16 : 16 + 8 * Math.sin((y - 17) / 37 * Math.PI * 0.78);
  const bend = y => sw * Math.max(0, (y - 30) / 24);
  const leg = (s, x, y) => {
    if (y < 14 || y > 55) return null;
    const t = Math.max(0, (y - 30) / 24);
    const d = (x - 34 - bend(y)) * s;
    const outer = y < 40 ? half(y) + puff * t * 2 : (half(40) + puff * 1.5) - Math.pow((y - 40) / 15, 2) * 12;
    const inner = y < 31 ? -0.5 : Math.min(7, (y - 31) * 0.55);
    return d < inner || d > outer ? null : (d - inner) / (outer - inner + 0.1);
  };
  for (const s of [-1, 1]) {
    shape(5, 14, 63, 55, (x, y) => leg(s, x, y) !== null, (x, y) => {
      const n = leg(s, x, y) || 0;
      // 紺地に白い十字絣
      const u = x - bend(y), r = Math.floor((y - 18.5) / 5), c = Math.floor((u - 9 - (r & 1) * 3.5) / 7);
      const du = u - 9 - (r & 1) * 3.5 - c * 7 - 3.5, dv = y - 18.5 - r * 5 - 2.5;
      if (n > 0.08 && n < 0.92 && ((Math.abs(du) < 1.5 && Math.abs(dv) < 0.45) || (Math.abs(dv) < 1.5 && Math.abs(du) < 0.45))) return 1;
      let v = 0.08 + 0.26 * Math.sin(n * Math.PI) - (s > 0 ? 0.06 : 0);
      if (y > 45 && (u + 40) % 5 < 0.8) v = 0;
      if (y < 23 && (x + 40) % 5 < 0.8) v = 0;
      return v;
    });
    const p = [];
    for (let y = 33; y <= 50; y += 2) p.push([34 + bend(y) + s * (half(Math.min(y, 40)) - 2.4 - Math.max(0, y - 40) * 0.5 + puff), y]);
    path(p, W, 1);
  }
  path([[34, 18], [34, 31]], 0.7, 1);
  for (const s of [-1, 1]) {
    const cx = 34 + sw + s * 13;
    rect(cx - 6, 53, 12.6, 7, cy(cx - 6, 12.6, 0.05, 0.55));
    line(cx - 5.4, 54, cx + 5.8, 54, W, 1);
    for (let x = cx - 4; x < cx + 6; x += 2.4) line(x, 55.4, x, 59, 0.75, 1);
  }
  rect(17, 9, 35, 8.4, cy(17, 35, 0.15, 0.7));
  line(18, 10.4, 51, 10.4, W, 1);
  for (let x = 19; x < 51; x += 2.4) line(x, 15.4, x + 1.2, 15.4, W, 1);
  const t = 1.6 * Math.sin(a * 2 - 1);
  tube([[33, 14], [30 + t * 0.4, 22], [29 + t, 30]], 1.2, 1.8, W, 2);
  tube([[36, 14], [39 + t * 0.4, 21], [40 + t, 28]], 1.2, 1.8, W, 2);
  for (const [x, s] of [[29, -1], [40, 1]]) {
    ell(x, 12, 5, 3.2, sh(x, 12, 5, 3.2, 0.55, 1.2));
    ell(x + s * 0.4, 12, 2.4, 1.1, B, 0);
  }
  ell(34.5, 13, 2.8, 2.8, W);
  path([[33.4, 11.6], [35.6, 14.4]], B, 1);
  if (f % 24 < 9) spark(9, 20, 3.4);
  if ((f + 12) % 24 < 9) spark(60, 13, 3.4);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return monpe_mono;
},
function(){
const harpy_eagle_mono = (() => {
  // オウギワシ　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const flap = Math.sin(a * 2);
  for (const s of [-1, 1]) {
    const X = v => 34 + s * v;
    const ty = 27 - flap * 15;
    const tipx = 28 - Math.abs(flap) * 2;
    poly([[X(7), 31], [X(17), 26 - flap * 8], [X(tipx), ty], [X(tipx - 1), ty + 9], [X(tipx - 5), ty + 8], [X(tipx - 5), ty + 16], [X(tipx - 10), ty + 14], [X(tipx - 12), ty + 21 + flap * 4], [X(9), 45]], (x, y) => 0.1 + clamp((34 - y) * 0.008, 0, 0.2) + (s < 0 ? 0.08 : 0));
    path([[X(9), 32], [X(17), 27.6 - flap * 8], [X(tipx - 1.6), ty + 1.8]], W, 2);
    path([[X(10), 36], [X(17), 33 - flap * 5], [X(tipx - 4), ty + 5]], 0.65, 2);
    for (let k = 0; k < 4; k++) {
      const u = k / 4;
      line(X(11 + k * 3.2), 40 - u * (40 - ty - 12), X(14 + k * 3.6), 43 - u * (43 - ty - 8), 0.7, 1);
    }
  }
  poly([[27, 45], [41, 45], [43, 61.5], [34, 60], [25, 61.5]], 0.12);
  path([[27.4, 52], [40.6, 52]], 0.8, 4);
  path([[26.4, 57], [41.6, 57]], 0.8, 4);
  ell(34, 39, 12, 13, sh(34, 39, 12, 13, 0.55, 1.25));
  shape(22, 28, 46, 40, (x, y) => {
    const nx = (x - 34) / 12, ny = (y - 39) / 13;
    return nx * nx + ny * ny <= 1 && y >= 28 && y <= 36.6 + 2 * nx * nx + 0.6 * Math.abs(Math.sin(x * 1.3));
  }, (x, y) => 0.14 - (x - 34) * 0.01, 1);
  for (const [x, y] of [[29, 42], [34, 44], [39, 42], [31, 46.6], [37, 46.6]]) path([[x - 1.2, y - 0.8], [x, y + 0.6], [x + 1.2, y - 0.8]], 0.3, 1);
  seg(9, 55, 59, 53, 2.8, 2.8, (x, y) => (Math.sin(x * 1.1 + y * 2.4) > 0.55 ? 0.1 : y < 53.4 ? 0.85 : 0.45));
  for (const s of [-1, 1]) {
    const x = 34 + s * 7;
    seg(x, 47, x, 53, 3, 2.8, 0.92);
    for (let y = 48.4; y < 52; y += 1.6) line(x - 2, y, x + 2, y + 0.3, B, 1);
    for (const d of [-3.2, 0, 3.2]) {
      seg(x, 52, x + d, 55.6, 1.5, 1.3, W, 2);
      seg(x + d, 56, x + d * 1.14, 59, 0.9, 0.2, B, 1);
    }
  }
  // 冠羽
  const open = 0.75 + 0.25 * Math.sin(a * 2 + 1);
  for (const i of [0, 6, 1, 5, 2, 4, 3]) {
    const t = -Math.PI / 2 + (i - 3) * 0.36 * open;
    const len = 15.6 - Math.abs(i - 3) * 0.3 + (Math.abs(i - 3) === 2 ? 2 : 0);
    const ex = 34 + len * Math.cos(t), ey = 22 + len * Math.sin(t);
    seg(34 + 6 * Math.cos(t), 21 + 5 * Math.sin(t), ex, ey, 2.5, 1.2, i % 2 ? 0.14 : 0.78, 2);
    line(34 + 9 * Math.cos(t), 22 + 9 * Math.sin(t), ex, ey, i % 2 ? W : B, 1);
  }
  ell(34, 23, 11.2, 10.2, sh(34, 23, 11.2, 10.2, 0.4, 0.9));
  ell(34, 24, 8.4, 7.4, sh(34, 24, 9, 8, 0.8, 1.3), 0);
  const blink = f >= 36 && f < 39;
  for (const s of [-1, 1]) {
    const x = 34 + s * 4.4;
    if (blink) line(x - 1.8, 22.4, x + 1.8, 22.4, B, 3);
    else { ell(x, 22.2, 2.5, 2.3, B, 0); ell(x, 22.2, 1.6, 1.5, 0.75, 0); ell(x, 22.3, 0.95, 1.1, B, 0); dot(x - 0.4, 21.6, W, 2); }
    seg(34 + s * 8.4, 17.8, 34 + s * 2.6, 20, 0.7, 0.9, B, 1);
  }
  poly([[30, 24], [38, 24], [37.2, 29], [34, 34.4], [33, 30], [30.8, 28]], 0.1, 2);
  rect(31.6, 24, 4.8, 2.2, 0.8, 1);
  path([[35.6, 27], [35.4, 29.4], [34.2, 32]], W, 2);
  dot(32.6, 27, W, 1);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return harpy_eagle_mono;
},
function(){
const samgyetang_mono = (() => {
  // サムゲタン　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  ell(34, 57, 28.5, 6, (x, y) => 0.55 + (Math.sin(x * 0.8 + y * 3) > 0.7 ? -0.35 : 0));
  poly([[7, 37], [61, 37], [58, 49], [50, 57], [40, 59.4], [28, 59.4], [18, 57], [10, 49]], (x, y, i, j) => {
    const v = 0.34 - (x - 14) * 0.008 - Math.max(0, y - 46) * 0.012;
    return (i * 7 + j * 5) % 31 === 0 ? 0.8 : Math.max(0.03, v);
  });
  path([[11.6, 44], [13.6, 49.6], [18, 54]], W, 2);
  for (const x of [8.6, 59.4]) ell(x, 39, 3.6, 3, sh(x, 39, 3.6, 3, 0, 0.6));
  ell(34, 36, 28, 12, 0.16);
  path(arc(34, 35.4, 26, 10.4, 3.3, 6.1, 26), W, 2);
  path(arc(34, 36, 26, 10.4, 0.4, 2.7, 20), 0.6, 1);
  ell(34, 37, 24, 9, (x, y) => 0.8 + 0.1 * Math.sin(x * 0.9 + y * 1.7 + a * 2));
  const bob = f % 12 < 6 ? 0 : 0.6;
  const skin = sh(32, 32 + bob, 18, 11, 0.4, 1.15);
  seg(40, 36 + bob, 50, 30.4 + bob, 4.4, 2, skin);
  seg(41, 30.6 + bob, 49, 37 + bob, 3.8, 2, skin);
  ell(51, 29.6 + bob, 2, 2, W);
  ell(50, 37.8 + bob, 2, 2, W);
  ell(33, 33 + bob, 15, 9, skin);
  ell(23.6, 33 + bob, 6.6, 6, sh(23.6, 33 + bob, 6.6, 6, 0.4, 1.1), 1);
  seg(22, 37 + bob, 33, 40.4 + bob, 2.8, 2.2, sh(28, 38 + bob, 7, 4, 0.5, 1.2));
  path([[27, 28 + bob], [32, 26.6 + bob], [37, 27.4 + bob]], W, 2);
  path([[30, 31 + bob], [35, 33.4 + bob], [40, 32.6 + bob]], 0.35, 1);
  // 汁の手前
  const wave = x => 42 + Math.sin(x * 0.7 + a * 3);
  shape(13, 39, 56, 46, (x, y) => {
    const n = (x - 34) / 23;
    return Math.abs(n) <= 1 && y >= wave(x) && y <= 37 + 9 * Math.sqrt(1 - n * n) - 0.6;
  }, (x, y) => (y < wave(x) + 0.9 ? 1 : 0.78), 0);
  const date = (x, y) => {
    ell(x, y, 3.2, 2.6, sh(x, y, 3.2, 2.6, 0, 0.45), 2);
    dot(x - 1.1, y - 0.9, W, 2);
    line(x + 0.2, y - 1.6, x + 1.4, y + 1, 0.6, 1);
  };
  date(16, 37); date(44, 43 - bob); date(28, 43);
  seg(48, 40, 56, 36, 1.9, 1.1, W);
  path([[52, 38.6], [54.6, 40]], B, 2);
  path([[53.6, 36.6], [56.4, 33.4]], B, 2);
  for (const [x, y] of [[19, 42], [37, 41], [38, 44], [19, 31.6]]) { ell(x + 1.4, y + 0.8, 1.7, 1.1, 0.35, 1); dot(x + 1.4, y + 0.8, W, 1); }
  for (let i = 0; i < 6; i++) {
    const p = (f / 12 + i * 0.31) % 1;
    const x = [14, 22, 36, 52, 46, 33][i], y = [40, 43, 44.4, 41, 44.4, 42.4][i];
    if (p < 0.65) { const r = 1 + p * 1.6; ell(x, y, r, r * 0.8, W, 1); dot(x + r * 0.3, y + r * 0.2, 0.3, 2); }
    else for (const [u, v] of [[-2, -1], [2, -1], [0, -2.8]]) ell(x + u, y + v, 0.5, 0.5, W, 1);
  }
  for (let k = 0; k < 4; k++) {
    for (let j = 0; j < 17; j++) {
      const y = 23 - j;
      const x = 17 + k * 11 + 2.4 * Math.sin(j * 0.45 - a * 2 + k * 2.2);
      if (y > 6 && (j + 48 - f + k * 7) % 24 < 14) ell(x, y, 0.85, 0.85, W, 2);
    }
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return samgyetang_mono;
},
function(){
const beignet_mono = (() => {
  // 粉砂糖のベニエ　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  ell(34, 52, 28, 10, sh(34, 52, 28, 10, 0.4, 1.15));
  ell(34, 51, 23.5, 7, (x, y) => 0.95 - Math.max(0, y - 51) * 0.05, 1);
  const puff = (cx, cyy, w, h, tilt) => {
    const d = (x, y) => Math.pow(Math.abs((x - cx) / w), 3.4) + Math.pow(Math.abs((y - cyy - (x - cx) * tilt) / h), 2.8);
    shape(cx - w - 1, cyy - h - 3, cx + w + 1, cyy + h + 3, (x, y) => d(x, y) <= 1, (x, y, i, j) => {
      const nx = (x - cx) / w, ny = (y - cyy - (x - cx) * tilt) / h;
      const lim = -0.12 + 0.2 * Math.sin(x * 0.9) + 0.14 * Math.sin(x * 2.1);
      // 上面は粉砂糖
      if (d(x, y) < 0.9 && ny < lim) return (i * 7 + j * 13) % 61 === 0 ? 0 : 1;
      if (ny < lim + 0.12 && d(x, y) < 0.9) return 0.12;
      let v = 0.48 - nx * 0.2 - ny * 0.16;
      if (d(x, y) > 0.72 && ny > 0) v -= 0.18;
      return v;
    });
    for (let i = 0; i < 14; i++) {
      const x = cx - w + 3 + (i * 7) % (2 * w - 5), y = cyy + 1 + (i * 3) % (h - 2);
      dot(x, y, W, i % 3 ? 1 : 2);
    }
  };
  puff(21, 45, 15, 9, 0.08);
  puff(47, 45, 15, 9, -0.1);
  puff(34, 33, 16, 10, 0.04);
  const sh2 = 2 * Math.sin(a * 4);
  seg(45 + sh2, 10.4, 59 + sh2, 7.6, 1.5, 1.9, (x, y) => 0.25);
  ell(34 + sh2, 11, 11.2, 6.6, sh(34 + sh2, 11, 11.2, 6.6, 0.4, 1.15));
  for (let y = 11.6; y < 16.6; y += 1.5)
    for (let x = 25; x < 44; x += 1.5)
      if (Math.pow((x - 34) / 9, 2) + Math.pow((y - 11.6) / 4.6, 2) < 1) dot(x + sh2 + (y % 3 < 1.5 ? 0.7 : 0), y, B, 1);
  ell(34 + sh2, 9, 10.4, 2.6, W);
  path(arc(34 + sh2, 9.2, 6, 1, 0, Math.PI, 8), 0.5, 1);
  for (let i = 0; i < 22; i++) {
    const p = (f / 24 + (i * 0.618) % 1) % 1;
    const x = 34 + ((i * 37) % 23 - 11) * (0.7 + p * 0.8) + Math.sin(p * 9 + i);
    const y = 19.5 + p * p * 8 + p * 12;
    ell(x, y, 0.55, i % 3 ? 0.55 : 1, W, 1);
  }
  for (const [x, y] of [[9, 53], [13, 56], [55, 56], [59, 52], [34, 57]]) ell(x, y, 1.1, 0.8, W, 1);
  if (f % 16 < 7) spark(10, 31, 3);
  if ((f + 8) % 16 < 7) spark(58.5, 28, 3);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return beignet_mono;
}
]);
