window.pixelBatch("4681-mono",[
function(){
const magnet_tiles_mono = (() => {
  // 磁石タイルの城　1bit 12fps 48コマ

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
  // 赤=斜線、青=点描、黄=白地
  const R = (x, y, i, j) => ((i + j) % 4 < 2 ? 0.05 : 0.75);
  const Bl = 0.3, Y = 0.88;
  const sq = (x, y, c) => {
    rect(x, y, 14, 14, W, 2);
    rect(x + 1.8, y + 1.8, 10.4, 10.4, c, 1);
    path([[x + 3, y + 7.5], [x + 7.5, y + 3]], W, 3);
    path([[x + 3.4, y + 10], [x + 5, y + 8.4]], W, 2);
    for (const [u, v] of [[6, 0.2], [6, 12], [0.2, 6], [12, 6]]) rect(x + u, y + v, 1.8, 1.8, B, 0);
  };
  const tri = (x, y, h, c) => {
    poly([[x - 0.3, y + h], [x + 7, y - 0.8], [x + 14.3, y + h]], W, 2);
    poly([[x + 2.6, y + h - 1.5], [x + 7, y + 2.6], [x + 11.4, y + h - 1.5]], c, 1);
    path([[x + 4.4, y + h - 3], [x + 6.6, y + 5]], W, 2);
    rect(x + 6.1, y + h - 1.6, 1.8, 1.6, B, 0);
  };
  sq(13, 46, Bl); sq(27, 46, Y); sq(41, 46, Bl);
  poly([[31, 60], [31, 53], [34, 50.5], [37, 53], [37, 60]], B, 1);
  dot(35.5, 56, W, 2);
  const pieces = [
    [13, 32, "s", R], [41, 32, "s", R], [27, 32, "s", Bl],
    [13, 19, "t", Y], [41, 19, "t", Y], [27, 18, "s", R], [27, 5, "t", Bl]
  ];
  pieces.forEach(([x, y, k, c], i) => {
    let oy = 0, ox = 0, show = true, snap = false;
    if (f >= 20) {
      const off = 20 + (6 - i), on = 29 + i * 2.5;
      if (f >= off && f < on - 3) show = false;
      else if (f >= on - 3 && f < on) { oy = -(on - f) * 1.6; ox = x < 27 ? -1 : x > 27 ? 1 : 0; }
      else if (f >= on && f < on + 2) snap = true;
    }
    if (!show) return;
    const yy = Math.max(4.4, y + oy);
    if (k === "s") sq(x + ox, yy, c); else tri(x + ox, yy, 13, c);
    if (snap) spark(x + (i % 2 ? 13 : 1), y + 11, 3.4);
  });
  if (f < 20) {
    if (f % 10 < 6) spark(11, 15 + (f >= 10 ? 8 : 0), 3.2);
    if ((f + 5) % 10 < 6) spark(56, 13 + (f >= 10 ? 4 : 0), 3.2);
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
return magnet_tiles_mono;
},
function(){
const tarai_bune_mono = (() => {
  // たらい舟　1bit 12fps 48コマ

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
  const rock = 1.6 * Math.sin(a), bob = Math.sin(a * 2);
  ell(34, 51, 29, 11, (x, y) => 0.16 + (y - 40) / 90);
  for (let k = 0; k < 2; k++) {
    const p = (f / 24 + k * 0.5) % 1, rx = 22 + p * 6, ry = 8 + p * 2.5;
    for (let t = 0; t < TAU; t += 0.03)
      if (Math.sin(t * 5 + k) > -0.2) dot(34 + rx * Math.cos(t), 50 + ry * Math.sin(t), W, p < 0.5 ? 2 : 1);
  }
  const cx = 34 + rock, cyy = 37 + bob;
  ell(cx, cyy, 22, 9, 0.8);
  ell(cx, cyy + 1, 19, 7, (x, y) => (Math.abs((x - cx + 40) % 5) < 0.6 ? 0 : 0.3), 1);
  ell(cx, cyy + 2, 17, 5, 0.18, 0);
  // 漕ぎ手
  const hx = cx - 3 + 1.5 * Math.sin(a * 2 - 0.5);
  poly([[cx - 12, cyy + 4], [hx - 5.5, cyy - 11.5], [hx + 5.5, cyy - 11.5], [cx + 6, cyy + 4]], (x, y, i, j) => ((i % 6 === 0 && j % 6 < 3) || ((j + 3) % 6 === 0 && i % 6 > 2) ? 1 : 0.1), 2);
  path([[hx - 4.5, cyy - 11], [hx + 1, cyy - 4]], W, 3);
  path([[hx + 4.5, cyy - 11], [hx - 1, cyy - 4]], W, 3);
  rect(hx - 8, cyy - 2.5, 13, 3, 0.75, 1);
  ell(hx, cyy - 18, 8, 7.5, sh(hx, cyy - 18, 8, 7.5, 0.65, 1.1));
  poly([[hx - 9, cyy - 18], [hx - 7, cyy - 24.5], [hx, cyy - 27], [hx + 7, cyy - 24.5], [hx + 9, cyy - 18], [hx + 5, cyy - 21.4], [hx - 5, cyy - 21.4]], W);
  line(hx - 6.5, cyy - 23, hx + 6.5, cyy - 23, B, 3);
  for (let k = -5; k <= 5; k += 2.5) dot(hx + k, cyy - 23, W, 1);
  for (const s of [-3, 3]) {
    ell(hx + s, cyy - 17.6, 1.2, 1.6, B, 0);
    dot(hx + s - 0.3, cyy - 18.3, W, 1);
    line(hx + s * 1.9 - 0.8, cyy - 14.6, hx + s * 1.9 + 0.8, cyy - 15.4, B);
  }
  line(hx - 0.8, cyy - 13.8, hx + 0.8, cyy - 13.8, B, 2);
  // 桶の胴
  const body = (x, y) => {
    const n = (x - cx) / 22;
    if (Math.abs(n) > 1) return false;
    const s = Math.sqrt(1 - n * n), n2 = (x - cx) / (22 - Math.max(0, y - cyy - 6) * 0.35);
    return y >= cyy + 8.6 * s && Math.abs(n2) <= 1 && y <= cyy + 12 + 9 * Math.sqrt(1 - n2 * n2);
  };
  shape(cx - 22, cyy, cx + 22, cyy + 21.5, body, (x, y) => {
    const n = clamp((x - cx) / (22 - Math.max(0, y - cyy - 6) * 0.35), -1, 1);
    const ang = Math.asin(n) + 0.35 * Math.sin(a);
    const t = (ang * 4.6 + 20) % 1;
    const v = Math.sqrt(1 - n * n) * 0.65 - n * 0.3 + 0.25;
    if (t < 0.13) return 0;
    return t < 0.25 ? v + 0.25 : v;
  });
  for (const o of [11.5, 17]) {
    const p = [];
    for (let n = -0.93; n <= 0.94; n += 0.093) {
      const s = Math.sqrt(1 - n * n);
      p.push([cx + n * 22 * (o > 12 ? 0.92 : 1), cyy + o + (o > 12 ? 2.5 : 1) * s - (o > 12 ? 2 : 0)]);
    }
    path(p, B, 4);
    path(p.map(q => [q[0], q[1] - 0.3]), 0.7, 2);
  }
  path(arc(cx, cyy, 21, 8.3, 0.1, Math.PI - 0.1, 20), W, 2);
  // 櫂
  const sx = Math.sin(a * 2), ox = cx + 15 + 5 * sx, oy = cyy + 16 + 2 * Math.cos(a * 2);
  seg(hx + 2, cyy - 9, ox, oy, 1.3, 1.3, 0.85);
  seg(ox - (ox - hx - 2) * 0.2, oy - (oy - cyy + 9) * 0.2, ox + 2, oy + 2, 2.2, 3.2, (x, y) => 0.9 - (y - oy + 4) * 0.07);
  seg(hx + 2, cyy - 9, hx + 5.5, cyy - 7, 2.4, 1.9, 0.15);
  ell(hx + 6.2, cyy - 6, 2.7, 2.5, sh(hx + 6, cyy - 6, 3, 3, 0.7, 1.1));
  for (let i = 0; i < 5; i++) ell(ox - 4 + i * 2.2, oy + 2.5 - Math.abs(Math.sin(a * 2 + i)) * 3, 0.6, 0.6, W, 1);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tarai_bune_mono;
},
function(){
const cave_dwelling_rock_mono = (() => {
  // 奇岩の洞窟住居　1bit 12fps 48コマ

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
  const cone = (cx, top, base, w, tw) => {
    const half = y => tw + (w - tw) * Math.pow(clamp((y - top) / (base - top), 0, 1), 1.3) + 0.6 * Math.sin(y * 0.8);
    shape(cx - w - 1, top, cx + w + 1, base, (x, y) => y >= top && y <= base && Math.abs(x - cx) <= half(y), (x, y, i, j) => {
      const n = (x - cx) / half(y);
      let v = 1.02 - Math.max(0, n + 0.25) * 0.72;
      if ((y + 1.6 * Math.sin(x * 0.35) + 90) % 7 < 0.5) v -= 0.4;
      if ((i * 7 + j * 3) % 29 === 0) v -= 0.5;
      return v;
    });
  };
  const cap = (cx, y, rx, ry) => {
    poly([[cx - rx, y], [cx - rx * 0.3, y - ry], [cx + 1, y - ry - 1], [cx + rx, y - 1], [cx + rx - 2, y + 2], [cx - rx + 2, y + 2]], (x, v) => 0.34 - (x - cx) / rx * 0.2);
    path([[cx - rx * 0.55, y - 1], [cx - rx * 0.15, y - ry + 1.5]], W, 2);
  };
  cone(50, 24, 58, 12, 3); cap(50, 24, 6, 7);
  cone(15, 34, 58, 10, 3); cap(15, 34, 6, 6);
  cone(31, 15, 59, 17, 5); cap(31, 16, 9, 9);
  const opening = (x, y, w, h, i) => {
    const l = (f + i * 11) % 48;
    const c = l < 30 ? W : l < 36 ? 0.55 : 0.85;
    poly([[x - 0.8, y + h + 0.6], [x - 0.8, y + 1.4], [x + w / 2, y - 1.2], [x + w + 0.8, y + 1.4], [x + w + 0.8, y + h + 0.6]], B, 1);
    poly([[x + 0.6, y + h - 0.6], [x + 0.6, y + 1.8], [x + w / 2, y + 0.3], [x + w - 0.6, y + 1.8], [x + w - 0.6, y + h - 0.6]], c, 0);
    line(x + w / 2, y + 0.6, x + w / 2, y + h - 0.6, B, 1);
    line(x + 0.6, y + h * 0.55, x + w - 0.6, y + h * 0.55, B, 1);
    rect(x - 1.2, y + h + 0.4, w + 2.4, 1.2, W, 1);
  };
  opening(28, 22, 7, 8, 0);
  opening(21, 34, 6, 7, 1);
  opening(36, 35, 6, 7, 2);
  opening(47.5, 34, 5, 6, 3);
  opening(12.5, 43, 5, 6, 4);
  poly([[26.5, 59], [26.5, 49], [28, 45.6], [31.5, 44], [35, 45.6], [36.8, 49], [36.8, 59]], (x, y) => ((x + 30) % 2.8 < 0.5 ? 0 : 0.32), 2);
  ell(34.8, 53, 1, 1, W, 1);
  ell(34, 58.5, 27, 3.2, (x, y, i, j) => ((i * 3 + j * 7) % 11 < 2 ? 0.2 : 0.7));
  for (const [x, y] of [[8, 57], [44, 58.5], [58, 57]])
    for (const s of [-1.6, 0, 1.6]) seg(x, y, x + s, y - 2.6 + Math.abs(s) * 0.4, 0.6, 0.2, B, 1);
  const bird = (x, y, up) => {
    poly([[x - 5.5, y - 1], [x - 2, y - 1], [x - 2, y + 1.4], [x - 5.5, y + 1]], 0.5, 1);
    ell(x, y, 3.4, 2.3, W);
    ell(x + 3, y - 1.6, 1.8, 1.8, W, 1);
    poly([[x - 2.2, y - 0.4], [x - 1.4, y + (up ? -6.5 : 5.5)], [x + 2.2, y - 0.4]], up ? W : 0.75, 2);
    dot(x + 3.3, y - 2, B, 2);
    path([[x + 4.6, y - 1.6], [x + 6, y - 1]], B, 2);
  };
  bird(14 + 3 * Math.sin(a), 14 + 3 * Math.cos(a), f % 12 < 6);
  bird(52 - 3 * Math.sin(a), 12 + 2 * Math.sin(a * 2), (f + 6) % 12 < 6);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return cave_dwelling_rock_mono;
},
function(){
const dragon_blood_tree_mono = (() => {
  // 竜血樹　1bit 12fps 48コマ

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
  const sw = Math.sin(a);
  const bark = (x, y) => 0.72 - (x - 30) * 0.018 - (Math.sin(y * 1.9 + x * 0.3) > 0.8 ? 0.4 : 0);
  ell(34, 59, 20, 3.4, (x, y, i, j) => ((i * 5 + j * 9) % 13 < 2 ? 0.15 : 0.65));
  poly([[24, 60.5], [29, 53], [28, 40], [40, 40], [39, 53], [45, 60.5]], bark);
  for (const [mx, my] of [[24, 34], [30, 31], [38, 31], [44, 34]]) {
    seg(34 + (mx - 34) * 0.3, 43, mx, my, 3.4, 2.4, bark);
    const ex = mx < 34 ? (mx < 27 ? 13 : 26) : (mx > 41 ? 55 : 42);
    for (const [d, y] of [[-5, 25], [5, 24], [0, 22]]) seg(mx, my, ex + d + sw, y, 2, 1.2, bark);
  }
  path([[31, 56], [32.6, 47], [31.4, 41]], B, 2);
  // 傘状の樹冠
  const top = x => { const n = (x - 33.5 - sw) / 28.5; return 24.5 - 18 * Math.pow(Math.max(0, 1 - n * n), 0.55) + 0.9 * Math.abs(Math.sin((x - sw) * 0.95)); };
  const bot = x => { const n = (x - 33.5 - sw) / 28.5; return 25 - 2.6 * (1 - n * n) + 2 * Math.abs(Math.sin((x - sw) * 0.62)); };
  shape(5, 5, 62, 30, (x, y) => Math.abs(x - 33.5 - sw) <= 28.5 && y >= top(x) && y <= bot(x), (x, y) => {
    const d = (y - top(x)) / (bot(x) - top(x) + 1);
    return 0.72 - d * 0.62 - (x - 33.5) / 28 * 0.18;
  });
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 11; i++) {
      const j = (row * 7 + i * 5) % 9;
      const x = 9 + i * 5 + (row % 2) * 2.5 + (j % 3 - 1) * 0.8 + sw, y = 10 + row * 3.8 + (j % 4) * 0.6;
      if (y < top(x) + 1.8 || y > bot(x) - 2.4) continue;
      for (const s of [-1.8, -0.6, 0.6, 1.8]) line(x, y + 2, x + s, y - 0.6 + Math.abs(s) * 0.4, row < 2 ? W : 0.85, 1);
      path([[x - 1.6, y + 2.6], [x, y + 3.2], [x + 1.6, y + 2.6]], B, 2);
    }
  // 傷と樹液
  poly([[31.6, 44.6], [35.4, 43.6], [36.6, 49.4], [33, 50.6]], B, 1);
  poly([[32.6, 45.8], [34.8, 45.2], [35.4, 48.6], [33.6, 49.2]], 0.55, 0);
  dot(33.4, 46.4, W, 2);
  const p = f % 24;
  if (p < 8) seg(34.4, 50, 34.4, 50.6 + p / 3, 1, 1.2, B, 2);
  else if (p < 20) {
    const y = 51.5 + (p - 8) * (p - 8) / 18;
    poly([[34.4, y - 2.6], [36, y], [34.4, y + 1.4], [32.8, y]], 0.3, 2);
    ell(34.4, y + 0.2, 1.4, 1.3, 0.3, 0);
    dot(34, y - 0.2, W, 2);
  }
  ell(35, 59.4, p >= 18 ? 6 : 4.4, 1.2, B, 1);
  line(32.5, 59, 35, 59, W);
  if (p >= 19 && p < 23) { ell(28, 57, 0.9, 0.9, B, 1); ell(42, 57, 0.9, 0.9, B, 1); }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return dragon_blood_tree_mono;
},
function(){
const electric_eel_mono = (() => {
  // デンキウナギ　1bit 12fps 48コマ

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
  const at = u => [13 + 45 * u, 30 + (5 + 11 * u) * Math.sin(u * TAU * 1.15 - a + 0.5)];
  const rad = u => u < 0.55 ? 7.6 - u * 2 : Math.max(1.4, 6.5 - (u - 0.55) * 12);
  const pts = [], fin = [], belly = [];
  const n = 22;
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = at(u), r = rad(u);
    pts.push(p);
    if (i >= 3) fin.push([p[0], p[1] + r * 0.8 + 0.5 + Math.sin(i * 1.6 - a * 3) * 0.6]);
    if (i <= 13) belly.push([p[0], p[1] + r * 0.58]);
  }
  tube(fin, 3.4, 1, (x, y, i) => (i % 4 === 0 ? 0 : 0.6), 2);
  // 胴は太さが途中で変わるので前後二本に分ける
  const skin = (x, y, i, j) => ((i * 3 + j * 5) % 17 === 0 ? 0.7 : 0.16);
  tube(pts.slice(12), rad(12 / n), rad(1), skin, 2);
  tube(pts.slice(0, 13), rad(0), rad(12 / n), skin, 2);
  path(pts.slice(2, 20).map((p, i) => [p[0], p[1] - rad((i + 2) / n) * 0.62]), W, 2);
  tube(belly, 2.6, 0.8, 0.82, 1);
  for (let i = 10; i < 34; i += 3) {
    const p = at(i / 40);
    path([[p[0], p[1] - 2], [p[0] + 1, p[1]], [p[0], p[1] + 1.6]], 0.55, 1);
  }
  // 頭
  const h = at(0);
  ell(h[0], h[1], 8.6, 7.2, sh(h[0], h[1], 8.6, 7.2, 0, 0.5));
  shape(h[0] - 9, h[1], h[0] + 7, h[1] + 8, (x, y) => {
    const u = (x - h[0] + 1) / 6.6, v = (y - h[1] - 3.6) / 3;
    return u * u + v * v <= 1;
  }, 0.85, 1);
  ell(h[0] + 7, h[1] + 5, 3.2, 1.8, 0.45, 2);
  ell(h[0] - 1.6, h[1] - 1.6, 2.6, 2.6, W, 2);
  ell(h[0] - 2.2, h[1] - 1.4, 1.5, 1.6, B, 0);
  dot(h[0] - 2.6, h[1] - 2.2, W, 2);
  path([[h[0] - 8.2, h[1] + 1.4], [h[0] - 5, h[1] + 2.6], [h[0] - 1, h[1] + 2.2]], B, 3);
  // 電気の火花
  const step = Math.floor(f / 3);
  for (let k = 0; k < 5; k++) {
    const u = ((k * 0.21 + step * 0.13) % 1) * 0.9 + 0.08, p = at(u);
    const s = (k + step) % 2 ? -1 : 1;
    const x = p[0], y = p[1] + s * (rad(u) + 3);
    const bolt = [[x, y], [x + 3, y + s * 2], [x + 0.4, y + s * 3.6], [x + 3, y + s * 6.4]]
      .map(q => [clamp(q[0], 5, 62), clamp(q[1], 5, 62)]);
    tube(bolt, 1, 0.3, W, 2);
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
return electric_eel_mono;
},
function(){
const wiener_schnitzel_mono = (() => {
  // ウィーン風カツレツ　1bit 12fps 48コマ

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
  ell(34, 44, 26, 18.5, sh(34, 44, 26, 18.5, 0.55, 1.2));
  ell(34, 44, 21, 14.5, (x, y) => 0.97 - Math.max(0, (y - 44) / 14) * 0.3, 1);
  const w = Math.floor(f / 6) % 2;
  const edge = (x, y) => {
    const nx = (x - 33.5) / 26.8, ny = (y - 39) / 14.5, t = Math.atan2(ny, nx);
    return Math.sqrt(nx * nx + ny * ny) / (1 + 0.06 * Math.sin(t * 9 + a * 2) + 0.035 * Math.sin(t * 17 - a));
  };
  shape(5, 22, 63, 56, (x, y) => edge(x, y) <= 0.985, (x, y, i, j) => {
    const nx = (x - 33.5) / 26.8, ny = (y - 39) / 14.5;
    let v = 0.62 - nx * 0.18 - ny * 0.22 + 0.22 * Math.sin(x * 0.75 + y * 0.35) * Math.sin(y * 1.0 - x * 0.22 + w * 0.6);
    if (edge(x, y) > 0.85) v -= 0.2;
    return v;
  });
  // さくさくの衣
  for (let i = 0; i < 46; i++) {
    const x = 11 + (i * 17) % 47, y = 28 + (i * 11) % 24;
    if (edge(x, y) > 0.85) continue;
    path([[x - 0.8, y + 0.2], [x, y - 0.6], [x + 0.9, y]], W, 2);
    line(x - 0.4, y + 1, x + 1.2, y + 0.9, B, 1);
  }
  // 輪切りレモン
  ell(23, 41.5, 9, 6.5, 0.4);
  ell(23, 40, 9, 6.5, W, 2);
  ell(23, 40, 7, 4.9, 0.85, 1);
  for (let k = 0; k < 6; k++) line(23, 40, 23 + 6.6 * Math.cos(k * TAU / 6 + 0.3), 40 + 4.6 * Math.sin(k * TAU / 6 + 0.3), W, 2);
  ell(23, 40, 1.2, 0.9, W, 0);
  for (const [x, y] of [[36, 47], [41, 45], [33, 34], [45, 40]]) {
    ell(x, y, 1.6, 0.9, B, 1);
    ell(x + 1.2, y - 0.9, 1, 0.8, B, 1);
    dot(x, y - 0.2, W, 1);
  }
  // しぼる半切りレモン
  const sq = f % 24 < 8 ? 1 : 0;
  const uv = (x, y) => [(x - 47) * 0.94 + (y - 15) * 0.34, -(x - 47) * 0.34 + (y - 15) * 0.94];
  shape(34, 2, 62, 26, (x, y) => {
    const [u, v] = uv(x, y), nx = u / (11 + sq * 0.5), ny = v / (10 - sq);
    if (v <= 0) return nx * nx + ny * ny <= 1 || (Math.abs(u) > 10 && Math.abs(u) < 13 && v > -2);
    return nx * nx + (v / 5.5) * (v / 5.5) <= 1;
  }, (x, y, i, j) => {
    const [u, v] = uv(x, y), nx = u / (11 + sq * 0.5), ny = v / (10 - sq);
    if (v <= 0) return sh(0, 0, 1, 1, 0.3, 1)(nx, ny) - ((i * 3 + j * 5) % 11 === 0 ? 0.3 : 0);
    const e = nx * nx + (v / 5.5) * (v / 5.5);
    if (v < 0.8) return 0;
    if (e > 0.76) return 0.35;
    if (e > 0.5) return 1;
    return (Math.abs(u) + 2) % 3.4 < 0.7 ? 1 : 0.6;
  });
  for (let k = 0; k < 3; k++) {
    const p = (f / 24 + k / 3) % 1;
    const x = 42 - p * 4, y = 23 + p * p * 14;
    poly([[x, y - 2.4], [x + 1.4, y], [x, y + 1.4], [x - 1.4, y]], W, 2);
    ell(x, y + 0.2, 1.2, 1.1, W, 0);
  }
  if (f % 16 < 7) spark(56, 29, 3);
  if ((f + 8) % 16 < 7) spark(10, 27, 3);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return wiener_schnitzel_mono;
},
function(){
const juggler_street_mono = (() => {
  // 大道芸のジャグラー　1bit 12fps 48コマ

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
  const bob = Math.sin(a * 3);
  const fills = [(x, y, i, j) => ((i + j) % 4 < 2 ? 0 : 1), 0.12, 0.62];
  const clubs = back => fills.forEach((c, i) => {
    const t = (f / 48 + i / 3 + 0.08) % 1;
    if ((t >= 0.75) !== back) return;
    const u = back ? (t - 0.75) * 4 : t / 0.75;
    const x = back ? 54 - 40 * u : 14 + 40 * u;
    const y = back ? 37 + 8 * Math.sin(u * Math.PI) : 37 - 25 * Math.sin(u * Math.PI);
    const r = t * TAU * 3 - 0.8, ux = Math.cos(r), uy = Math.sin(r);
    seg(x - ux * 6, y - uy * 6, x, y, 0.9, 1.3, W);
    seg(x - ux, y - uy, x + ux * 5, y + uy * 5, 2, 3.1, c);
    seg(x + ux * 2 - uy * 2, y + uy * 2 + ux * 2, x + ux * 2 + uy * 2, y + uy * 2 - ux * 2, 0.6, 0.6, W, 0);
    ell(x - ux * 6, y - uy * 6, 1.5, 1.5, W, 1);
  });
  ell(34, 60, 18, 2.4, 0.35, 0);
  clubs(true);
  for (const s of [-1, 1]) seg(34 + s * 4, 48, 34 + s * 7, 57, 3.6, 3, (x, y, i) => (i % 5 === 0 ? 0.55 : 0.2));
  for (const s of [-1, 1]) {
    ell(34 + s * 9, 58.4, 5, 2.7, 0.08);
    line(34 + s * 9 - 2, 57, 34 + s * 9 + 1, 56.8, W, 2);
  }
  poly([[25, 36.5 + bob], [43, 36.5 + bob], [42, 50], [26, 50]], W);
  for (const s of [-1, 1]) {
    const p = [[34 + s * 1, 43 + bob], [34 + s * 4.6, 36.8 + bob], [34 + s * 9, 37 + bob], [34 + s * 8.2, 49.5], [34 + s * 1, 49.5]];
    poly(p, (x, y) => ((x + 40) % 3.4 < 1.7 ? 0.04 : s < 0 ? 0.95 : 0.7), 2);
    dot(34 + s * 1.6, 44.5, W, 2);
  }
  rect(27, 48, 14.6, 2.2, B, 0);
  rect(32.6, 47.8, 3, 2.6, W, 1);
  // 頭
  ell(34, 29 + bob, 8.6, 8, sh(34, 29 + bob, 8.6, 8, 0.6, 1.15));
  poly([[27.5, 23 + bob], [29, 16.5 + bob], [39, 16.5 + bob], [40.5, 23 + bob]], cy(27.5, 13, 0, 0.6));
  rect(28.6, 20.4 + bob, 11.4, 2.2, W, 1);
  ell(34, 23.4 + bob, 10.4, 2.4, 0.2);
  line(26, 22.6 + bob, 33, 21.8 + bob, W, 1);
  for (const s of [-3.2, 3.2]) {
    ell(34 + s, 28.4 + bob, 1.2, 1.7, B, 0);
    dot(34 + s - 0.3, 27.6 + bob, W, 1);
    line(34 + s * 1.8 - 0.6, 31.6 + bob, 34 + s * 1.8 + 0.6, 31.2 + bob, B, 1);
  }
  ell(34, 31 + bob, 1.5, 1.1, 0.7, 1);
  path([[31.6, 33.2 + bob], [34, 34.6 + bob], [36.4, 33.2 + bob]], B, 2);
  for (const s of [-1, 1]) {
    const hy = 42 + 2.5 * Math.sin(a * 3 + (s > 0 ? Math.PI : 0));
    tube([[34 + s * 8, 39 + bob], [34 + s * 13, 45], [34 + s * 18, hy]], 2.8, 2, W, 2);
    line(34 + s * 16, hy + 2.4, 34 + s * 17, hy - 2.2, B, 3);
    ell(34 + s * 19.4, hy, 2.9, 2.9, 0.9, 2);
    line(34 + s * 19, hy - 1, 34 + s * 21.6, hy - 1, B, 1);
  }
  clubs(false);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return juggler_street_mono;
},
function(){
const moon_phase_model_mono = (() => {
  // 月の満ち欠け模型　1bit 12fps 48コマ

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
  const brass = cy(32, 5, 0.3, 1);
  ell(34, 57, 19.5, 5.5, 0.2);
  ell(34, 55, 19.5, 5.2, (x, y) => 0.55 + (Math.sin(x * 0.6 + y * 4) > 0.7 ? -0.3 : 0) - (x - 34) * 0.01);
  path(arc(34, 55, 17.5, 4, 3.5, 5.9, 14), W, 2);
  rect(31.5, 33, 5, 23, brass);
  ell(34, 36, 24.5, 14, (x, y) => 0.1 + Math.max(0, 1 - Math.hypot(x - 34, (y - 33) * 1.7) / 22) * 0.45);
  path(arc(34, 35.5, 21, 11.8, 0, TAU, 56), W, 1);
  for (let k = 0; k < 24; k++) dot(34 + 22.8 * Math.cos(k * TAU / 24), 35.8 + 13 * Math.sin(k * TAU / 24), W, 1);
  const balls = [];
  for (let i = 0; i < 8; i++) {
    const t = a + i * TAU / 8 + Math.PI / 2;
    balls.push({ t, x: 34 + 24 * Math.cos(t), y: 29 + 18 * Math.sin(t) });
  }
  balls.sort((p, q) => p.y - q.y);
  const ball = b => {
    seg(34, 37, b.x, b.y + 7, 0.5, 0.5, W, 1);
    seg(b.x, b.y + 4, b.x, b.y + 8, 1, 1.5, 0.75, 2);
    const r = 4.7 + Math.sin(b.t) * 0.4;
    ell(b.x, b.y, r, r, (x, y, i, j) => {
      const nx = (x - b.x) / r, ny = (y - b.y) / r;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const l = -nx * Math.cos(b.t) - nz * Math.sin(b.t);
      if (l > 0.02) return (i * 5 + j * 7) % 19 === 0 && l < 0.6 ? 0.3 : 1;
      return 0.08 - nx * 0.05 - ny * 0.08;
    }, 2);
    path(arc(b.x, b.y, r - 0.8, r - 0.8, 3.5, 4.5, 5), W, 1);
  };
  balls.filter(b => b.y < 30).forEach(ball);
  const glow = Math.floor(f / 4) % 2;
  for (let k = 0; k < 8; k++) {
    const t = k * TAU / 8 + 0.39;
    seg(34 + 8.4 * Math.cos(t), 29 + 8.4 * Math.sin(t), 34 + (10.4 + glow * 1.4) * Math.cos(t), 29 + (10.4 + glow * 1.4) * Math.sin(t), 0.6, 0.4, W, 2);
  }
  ell(34, 29, 6.6, 6.6, W);
  path(arc(34, 29, 4.6, 4.6, 0.1, 1.7, 8), 0.5, 3);
  path([[31.5, 31], [33, 28], [34, 31], [35, 28], [36.5, 31]], B, 1);
  rect(30.8, 34.8, 6.6, 3.2, (x, y) => (y < 36 ? 1 : 0.35), 2);
  balls.filter(b => b.y >= 30).forEach(ball);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return moon_phase_model_mono;
},
function(){
const blood_collection_tubes_mono = (() => {
  // 採血管スタンド　1bit 12fps 48コマ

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
  const caps = [0.12, 0.92, 0.5, 0.12];
  const vial = (cx, cyy, ang, cap, slosh, k) => {
    const ux = Math.sin(ang), uy = -Math.cos(ang);
    const P = s => [cx + ux * s, cyy + uy * s];
    const t = P(12), b = P(-15), l = P(-1 + slosh);
    seg(b[0], b[1], t[0], t[1], 3.7, 3.7, W);
    seg(b[0], b[1], l[0], l[1], 2.7, 2.7, (x, y) => (x < cx - 0.6 + (y - cyy) * -Math.tan(ang) ? 0.35 : 0.08), 0);
    const m0 = P(3), m1 = P(8);
    seg(m0[0], m0[1], m1[0], m1[1], 3, 3, W, 1);
    for (const s of [4, 5.6, 7.2]) {
      const q = P(s);
      line(q[0] - 2 * Math.cos(ang), q[1] - 2 * Math.sin(ang), q[0] + (s > 5 && s < 6 ? 2 : 1) * Math.cos(ang), q[1] + (s > 5 && s < 6 ? 2 : 1) * Math.sin(ang), B, 1);
    }
    const h0 = P(13.4), h1 = P(17.6);
    seg(h0[0], h0[1], h1[0], h1[1], 4.4, 4.4, k === 2 ? (x, y, i, j) => ((i + j) % 4 < 2 ? 0 : 1) : (x, y) => cap + (x < h0[0] - 1.5 ? 0.25 : 0), 2);
    for (const d of [-1.6, 0.6, 2.6]) line(h0[0] + d * Math.cos(ang), h0[1] + d * Math.sin(ang), h1[0] + d * Math.cos(ang), h1[1] + d * Math.sin(ang), cap > 0.5 ? B : W, 1);
    const g0 = P(-12), g1 = P(1);
    line(g0[0] - 2 * Math.cos(ang), g0[1], g1[0] - 2 * Math.cos(ang), g1[1], W, 2);
  };
  rect(7, 36, 54, 6, 0.7);
  for (const x of [8, 57]) rect(x, 38, 4, 20, cy(x, 4, 0.25, 0.9));
  let lift = 0, ang = 0;
  if (f >= 6 && f < 14) lift = (f - 6) / 8;
  else if (f >= 14 && f < 38) { lift = 1; ang = 0.7 * Math.sin((f - 14) / 24 * TAU * 2); }
  else if (f >= 38 && f < 46) lift = 1 - (f - 38) / 8;
  const xs = [16, 28, 40, 52];
  for (const i of [0, 2, 3]) vial(xs[i], 36, 0, caps[i], 0, i);
  vial(xs[1] + ang * 2, 36 - lift * 12, ang, caps[1], Math.sin(a * 6) * lift, 1);
  rect(6, 45, 56, 8, (x, y) => (y < 47 ? 1 : 0.92));
  for (let i = 0; i < 4; i++) ell(xs[i], 46.8, 4.8, 1.3, B, 0);
  rect(9, 49.8, 50, 1.4, (x, y, i, j) => ((i + j) % 4 < 2 ? 0 : 1), 0);
  rect(6, 55.5, 56, 5.5, (x, y) => (y < 57 ? 0.95 : 0.55));
  if (f >= 16 && f < 36 && f % 8 < 5) { spark(10, 14, 3.4); spark(47, 8.5, 2.6); }
  else if (f % 24 < 8) spark(59, 27, 3.2);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return blood_collection_tubes_mono;
},
function(){
const cochlea_inner_ear_mono = (() => {
  // 内耳のうずまき管　1bit 12fps 48コマ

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
  const skin = (x, y) => 0.86 - (y - 12) * 0.008;
  const ring = (cx, cyy, rx, ry, rot) => {
    const p = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28 * TAU, u = rx * Math.cos(t), v = ry * Math.sin(t);
      p.push([cx + u * Math.cos(rot) - v * Math.sin(rot), cyy + u * Math.sin(rot) + v * Math.cos(rot)]);
    }
    tube(p, 2.4, 2.4, sh(cx, cyy, rx + 3, ry + 3, 0.45, 1.1), 2);
    path(p, 0.55, 1);
  };
  ring(19, 17, 7, 10, -0.2);
  ring(14, 29, 8.5, 6, 0.1);
  ring(29, 20, 9, 6, 0.6);
  ell(24, 32, 8, 8, sh(24, 32, 8, 8, 0.35, 1.1));
  seg(24, 34, 36, 42, 5.5, 5.5, skin);
  const C = [41, 40];
  const sp = u => {
    const r = 17 - 15 * u, t = Math.PI * 0.95 + u * TAU * 2.35;
    return [C[0] + r * Math.cos(t) + u * 0.5, C[1] + r * Math.sin(t) * 0.93];
  };
  ell(C[0] + 1, C[1] + 1, 20, 19, sh(C[0] + 1, C[1] + 1, 20, 19, 0.3, 1.05));
  const spiral = [];
  for (let i = 0; i <= 80; i++) spiral.push(sp(i / 80));
  path(spiral, 1, 6);
  const groove = [];
  for (let i = 0; i <= 160; i++) {
    const u = i / 160, r = 17 - 15 * u - 3.9 * (1 - u * 0.6), t = Math.PI * 0.95 + u * TAU * 2.35;
    if (r > 0.5) groove.push([C[0] + r * Math.cos(t), C[1] + r * Math.sin(t) * 0.93]);
  }
  path(groove, B, 3);
  for (let i = 4; i < 70; i += 3) {
    const u = i / 80, p = sp(u), q = sp(u + 0.004);
    const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, w = 2.4 * (1 - u * 0.6);
    line(p[0] - dy / d * w * 0.4, p[1] + dx / d * w * 0.4, p[0] - dy / d * w, p[1] + dx / d * w, 0.4, 1);
  }
  // 奥へ伝わる音の粒
  for (let k = 0; k < 3; k++) {
    const u = (f / 48 + k / 3) % 1;
    for (let j = 3; j >= 1; j--) {
      const q = u - j * 0.025;
      if (q >= 0) { const p = sp(q); ell(p[0], p[1], 1.5 - j * 0.25, 1.5 - j * 0.25, B, 0); }
    }
    const p = sp(u);
    ell(p[0], p[1], 2.2, 2.2, B, 0);
    spark(p[0], p[1], 3.8);
  }
  // 入ってくる音
  for (let k = 0; k < 3; k++) {
    const on = Math.floor(f / 4) % 3 === k, x = 7 + k * 4.4;
    tube([[x, 46 - k], [x + 2.2, 49.6 - k], [x + 2.2, 53 - k], [x, 56.6 - k]], on ? 1.2 : 0.55, on ? 1.2 : 0.55, on ? W : 0.5, 2);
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
return cochlea_inner_ear_mono;
}
]);
