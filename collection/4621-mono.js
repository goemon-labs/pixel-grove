window.pixelBatch("4621-mono",[
function(){
const tamahagane_mono = (() => {
  // 玉鋼 1bit 12fps
  const N = 48, VX = 34.5, VY = 33.5, K = 2.24;
  // 1bit 描画部品（明度 0=黒 … 1=白 をベイヤー網点で表現、2=ベタ白）
  const D = 156, TAU = Math.PI * 2, NN = D * D;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const OX = 78 - VX * K, OY = 78 - VY * K;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(NN), layer = new Float32Array(NN).fill(-1);
  let g = main, lx0 = D, ly0 = D, lx1 = -1, ly1 = -1;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function put(X, Y, v) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    g[Y * D + X] = v;
    if (g === layer) {
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X;
      if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(OX + x0 * K)), xb = Math.min(D - 1, Math.ceil(OX + x1 * K));
    const ya = Math.max(0, Math.floor(OY + y0 * K)), yb = Math.min(D - 1, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X - OX) / K, y, X, Y);
        if (v !== null) put(X, Y, v);
      }
    }
  }
  // t: 数値 / [暗, 明] の立体陰影 / 関数
  function ell(cx, cy, rx, ry, t) {
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (sh) return t[0] + (t[1] - t[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.5) / 1.5, 0, 1);
      return fn ? t(x, y, X, Y) : t;
    });
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const sh = Array.isArray(t), fn = typeof t === "function";
    const ya = Math.max(0, Math.floor(OY + b * K)), yb = Math.min(D - 1, Math.ceil(OY + d * K));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push(OX + ((xj - xi) * (y - yi) / (yj - yi) + xi) * K);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k]); X <= Math.floor(xs[k + 1]); X++) {
          const x = (X - OX) / K;
          let v = t;
          if (sh) v = t[0] + (t[1] - t[0]) * clamp(1.05 - 0.6 * (x - a) / (c - a + 1) - 0.6 * (y - b) / (d - b + 1), 0, 1);
          else if (fn) v = t(x, y, X, Y);
          if (v !== null) put(X, Y, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / len;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const nx = x - x0 - u * dx, ny = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (nx * nx + ny * ny > r * r) return null;
      if (sh) return t[0] + (t[1] - t[0]) * clamp(0.55 - 0.45 * nx / r - 0.6 * ny / r, 0, 1);
      return fn ? t(x, y, X, Y) : t;
    });
  }
  function chain(pts, r0, r1, t) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t);
  }
  function box(x, y, w, h, t, round) {
    const a = x - 0.5, b = y - 0.5, c = x + w - 0.5, d = y + h - 0.5, r = round || 0;
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(a, b, c, d, (i, j, X, Y) => {
      if (i < a || i > c || j < b || j > d) return null;
      if (r) {
        const ex = i < a + r ? a + r - i : i > c - r ? i - c + r : 0;
        const ey = j < b + r ? b + r - j : j > d - r ? j - d + r : 0;
        if (ex * ex + ey * ey > r * r) return null;
      }
      if (sh) return t[0] + (t[1] - t[0]) * clamp(1.05 - 0.75 * (i - a) / w - 0.4 * (j - b) / h, 0, 1);
      return fn ? t(i, j, X, Y) : t;
    });
  }
  // 端末ピクセル幅 w の線
  function line(x0, y0, x1, y1, t, w) {
    w = w || 2;
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) put(X + u, Y + v, t);
    }
  }
  function path(pts, t, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    path(pts, t, w);
  }
  // 端末半径 r の点
  function dot(x, y, t, r) {
    const cx = Math.round(OX + x * K), cy = Math.round(OY + y * K), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(cx + i, cy + j, t);
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 重なる部品の境目に黒い主線を入れて描く
  function part(fn, ow) {
    ow = ow === undefined ? 2 : ow;
    g = layer; lx0 = ly0 = D; lx1 = ly1 = -1;
    fn();
    g = main;
    const n = Math.ceil(ow), rr = ow * ow + 0.5;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * D + x;
        if (layer[i] < 0) continue;
        if (x > 0 && x < D - 1 && y > 0 && y < D - 1 && layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - D] >= 0 && layer[i + D] >= 0) continue;
        for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v > rr || X < 0 || Y < 0 || X >= D || Y >= D) continue;
          if (layer[Y * D + X] < 0) main[Y * D + X] = 0;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * D + x;
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 最後に重ねる光の粒（白芯＋黒縁）
  function glint(x, y, r) { post.push([0, x, y, r]); }
  // 十字のきらめき（腕の長さ r ピクセル）
  function spark(x, y, r) { post.push([1, x, y, r]); }
  function flush() {
    const edge = [];
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        if (main[i] < 0 && (main[i - 1] > 0 || main[i + 1] > 0 || main[i - D] > 0 || main[i + D] > 0)) edge.push(i);
      }
    }
    for (const i of edge) main[i] = 0;
    for (const q of post) {
      const r = q[3];
      if (q[0] === 0) { dot(q[1], q[2], 0, r + 1.5); dot(q[1], q[2], 2, r); continue; }
      const X = Math.round(OX + q[1] * K), Y = Math.round(OY + q[2] * K);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
      for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
      if (r > 2) { put(X - 1, Y - 1, 2); put(X + 1, Y + 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); }
    }
    for (let y = 0; y < D; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < D; x++) {
        const i = y * D + x, v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[row + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OUTLINE = [[7, 45], [8, 33], [15, 28], [17, 17], [27, 18], [33, 9], [42, 15], [51, 13], [55, 24], [62, 31], [58, 40], [61, 49], [51, 58], [38, 56], [27, 61], [16, 55]];
  const FACETS = [
    [[[17, 17], [27, 18], [30, 30], [15, 28]], [0.55, 0.85]],
    [[[27, 18], [33, 9], [42, 15], [40, 28], [30, 30]], [0.8, 1.15]],
    [[[42, 15], [51, 13], [55, 24], [40, 28]], [0.45, 0.75]],
    [[[55, 24], [62, 31], [58, 40], [46, 37], [40, 28]], [0.2, 0.45]],
    [[[8, 33], [15, 28], [30, 30], [24, 42], [7, 45]], [0.4, 0.75]],
    [[[30, 30], [40, 28], [46, 37], [38, 45], [24, 42]], [0.6, 0.95]],
    [[[7, 45], [24, 42], [27, 61], [16, 55]], [0.12, 0.35]],
    [[[24, 42], [38, 45], [38, 56], [27, 61]], [0.2, 0.55]],
    [[[46, 37], [58, 40], [61, 49], [51, 58], [44, 48]], [0.05, 0.3]]
  ];
  const CRACKS = [[[15, 29], [22, 31], [27, 36], [24, 42], [29, 46], [27, 54]], [[24, 42], [16, 45], [10, 44]], [[40, 28], [44, 33], [46, 37], [53, 38], [57, 40]], [[30, 30], [34, 27], [40, 28]]];
  function scene(f, ph) {
    const heat = 0.5 + 0.5 * Math.sin(ph * 2);
    part(() => poly(OUTLINE, 0.2));
    FACETS.forEach(q => part(() => poly(q[0], q[1]), 1.5));
    // 焼け色は斜めの細縞と点で表す
    const band = (cx, cy, rx, ry, mode) => area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const d = Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2);
      if (d > 1 || X < 0 || Y < 0 || X >= D || Y >= D || main[Y * D + X] <= 0) return null;
      if (mode === 0) return (X + Y) % 5 < 2 ? 0 : null;
      return (X % 4 < 2 && Y % 4 < 2) ? (mode === 1 ? 0 : 2) : null;
    });
    band(22, 24, 8, 6, 0);
    band(48, 20, 8, 6, 1);
    band(15, 41, 7, 7, 2);
    band(52, 33, 7, 5, 2);
    part(() => poly([[38, 45], [46, 37], [44, 48], [51, 58], [38, 56]], (x, y, X, Y) => (rnd(X >> 1, Y >> 1) > 0.6 ? 0.9 : 0.5)), 2.2);
    CRACKS.forEach((c, i) => {
      for (let k = 0; k < c.length - 1; k++) {
        const hot = heat + 0.25 * Math.sin(ph * 4 + k + i);
        line(c[k][0], c[k][1], c[k + 1][0], c[k + 1][1], 0, hot > 0.6 ? 6 : 4);
        line(c[k][0], c[k][1], c[k + 1][0], c[k + 1][1], hot > 0.35 ? 2 : 0.5, hot > 0.6 ? 2 : 1);
      }
    });
    for (let k = 0; k < 34; k++) {
      const x = 10 + (k * 31) % 48, y = 14 + (k * 17) % 42;
      const X = Math.round(OX + x * K), Y = Math.round(OY + y * K);
      if (main[Y * D + X] > 0) { dot(x, y, 0, 0.8); dot(x, y - 0.8, 2, 0.5); }
    }
    [[31, 16, 0], [19, 22, 16], [52, 45, 32]].forEach(q => {
      const t = (f + q[2]) % 48;
      if (t < 12) spark(q[0], q[1], t < 3 || t > 8 ? 3 : 7);
    });
    if (heat > 0.6) for (let k = 0; k < 5; k++) {
      const t = (f + k * 9) % 24;
      glint(13 + k * 10 + Math.sin(t * 0.5), 12 - t / 3 + (k % 2) * 3, t < 12 ? 1.4 : 0.8);
    }
  }

  return function(frame = 0) {
    main.fill(-1);
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tamahagane_mono;
},
function(){
const glass_shatter_mono = (() => {
  // ガラス割れの衝撃 1bit 12fps
  const N = 48, VX = 34, VY = 34, K = 2.08;
  // 1bit 描画部品（明度 0=黒 … 1=白 をベイヤー網点で表現、2=ベタ白）
  const D = 156, TAU = Math.PI * 2, NN = D * D;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const OX = 78 - VX * K, OY = 78 - VY * K;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(NN), layer = new Float32Array(NN).fill(-1);
  let g = main, lx0 = D, ly0 = D, lx1 = -1, ly1 = -1;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function put(X, Y, v) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    g[Y * D + X] = v;
    if (g === layer) {
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X;
      if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(OX + x0 * K)), xb = Math.min(D - 1, Math.ceil(OX + x1 * K));
    const ya = Math.max(0, Math.floor(OY + y0 * K)), yb = Math.min(D - 1, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X - OX) / K, y, X, Y);
        if (v !== null) put(X, Y, v);
      }
    }
  }
  // t: 数値 / [暗, 明] の立体陰影 / 関数
  function ell(cx, cy, rx, ry, t) {
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (sh) return t[0] + (t[1] - t[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.5) / 1.5, 0, 1);
      return fn ? t(x, y, X, Y) : t;
    });
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const sh = Array.isArray(t), fn = typeof t === "function";
    const ya = Math.max(0, Math.floor(OY + b * K)), yb = Math.min(D - 1, Math.ceil(OY + d * K));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push(OX + ((xj - xi) * (y - yi) / (yj - yi) + xi) * K);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k]); X <= Math.floor(xs[k + 1]); X++) {
          const x = (X - OX) / K;
          let v = t;
          if (sh) v = t[0] + (t[1] - t[0]) * clamp(1.05 - 0.6 * (x - a) / (c - a + 1) - 0.6 * (y - b) / (d - b + 1), 0, 1);
          else if (fn) v = t(x, y, X, Y);
          if (v !== null) put(X, Y, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / len;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const nx = x - x0 - u * dx, ny = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (nx * nx + ny * ny > r * r) return null;
      if (sh) return t[0] + (t[1] - t[0]) * clamp(0.55 - 0.45 * nx / r - 0.6 * ny / r, 0, 1);
      return fn ? t(x, y, X, Y) : t;
    });
  }
  function chain(pts, r0, r1, t) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t);
  }
  function box(x, y, w, h, t, round) {
    const a = x - 0.5, b = y - 0.5, c = x + w - 0.5, d = y + h - 0.5, r = round || 0;
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(a, b, c, d, (i, j, X, Y) => {
      if (i < a || i > c || j < b || j > d) return null;
      if (r) {
        const ex = i < a + r ? a + r - i : i > c - r ? i - c + r : 0;
        const ey = j < b + r ? b + r - j : j > d - r ? j - d + r : 0;
        if (ex * ex + ey * ey > r * r) return null;
      }
      if (sh) return t[0] + (t[1] - t[0]) * clamp(1.05 - 0.75 * (i - a) / w - 0.4 * (j - b) / h, 0, 1);
      return fn ? t(i, j, X, Y) : t;
    });
  }
  // 端末ピクセル幅 w の線
  function line(x0, y0, x1, y1, t, w) {
    w = w || 2;
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) put(X + u, Y + v, t);
    }
  }
  function path(pts, t, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    path(pts, t, w);
  }
  // 端末半径 r の点
  function dot(x, y, t, r) {
    const cx = Math.round(OX + x * K), cy = Math.round(OY + y * K), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(cx + i, cy + j, t);
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 重なる部品の境目に黒い主線を入れて描く
  function part(fn, ow) {
    ow = ow === undefined ? 2 : ow;
    g = layer; lx0 = ly0 = D; lx1 = ly1 = -1;
    fn();
    g = main;
    const n = Math.ceil(ow), rr = ow * ow + 0.5;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * D + x;
        if (layer[i] < 0) continue;
        if (x > 0 && x < D - 1 && y > 0 && y < D - 1 && layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - D] >= 0 && layer[i + D] >= 0) continue;
        for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v > rr || X < 0 || Y < 0 || X >= D || Y >= D) continue;
          if (layer[Y * D + X] < 0) main[Y * D + X] = 0;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * D + x;
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 最後に重ねる光の粒（白芯＋黒縁）
  function glint(x, y, r) { post.push([0, x, y, r]); }
  // 十字のきらめき（腕の長さ r ピクセル）
  function spark(x, y, r) { post.push([1, x, y, r]); }
  function flush() {
    const edge = [];
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        if (main[i] < 0 && (main[i - 1] > 0 || main[i + 1] > 0 || main[i - D] > 0 || main[i + D] > 0)) edge.push(i);
      }
    }
    for (const i of edge) main[i] = 0;
    for (const q of post) {
      const r = q[3];
      if (q[0] === 0) { dot(q[1], q[2], 0, r + 1.5); dot(q[1], q[2], 2, r); continue; }
      const X = Math.round(OX + q[1] * K), Y = Math.round(OY + q[2] * K);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
      for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
      if (r > 2) { put(X - 1, Y - 1, 2); put(X + 1, Y + 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); }
    }
    for (let y = 0; y < D; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < D; x++) {
        const i = y * D + x, v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[row + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const ANG = [0, 0.55, 1.35, 1.95, 2.7, 3.45, 4.0, 4.85, 5.45, TAU];
  const RAD = [28, 25, 29, 24, 28, 26, 29, 25, 27, 28];
  function scene(f, ph) {
    const t = f / N;
    let d = 0;
    if (t > 0.1 && t <= 0.5) d = 1 - Math.pow(1 - (t - 0.1) / 0.4, 3);
    else if (t > 0.5 && t <= 0.65) d = 1;
    else if (t > 0.65 && t < 0.95) d = (1 + Math.cos((t - 0.65) / 0.3 * Math.PI)) / 2;
    const cx = 34, cy = 34;
    const P = (k, r) => [cx + Math.cos(ANG[k]) * r, cy + Math.sin(ANG[k]) * r];
    for (let k = 0; k < 9; k++) {
      const mid = (ANG[k] + ANG[k + 1]) / 2;
      const m0 = 11 + (k * 5) % 6, m1 = 11 + ((k + 1) % 9 * 5) % 6;
      const pieces = [
        [[[cx, cy], P(k, m0), P(k + 1, m1)], m0 * 0.6, 1],
        [[P(k, m0), P(k, RAD[k]), [cx + Math.cos(mid) * (RAD[k] + 2), cy + Math.sin(mid) * (RAD[k] + 2)], P(k + 1, RAD[(k + 1) % 9]), P(k + 1, m1)], 20, -1]
      ];
      pieces.forEach((q, j) => {
        const dist = d * (j ? 4 + (k % 3) : 6 + (k % 2) * 3);
        const gx = cx + Math.cos(mid) * q[1], gy = cy + Math.sin(mid) * q[1];
        const spin = d * q[2] * (0.35 + (k % 3) * 0.2);
        const s = 1 - d * (j ? 0.3 : 0.15);
        const pts = q[0].map(p => {
          const r = rot(gx + (p[0] - gx) * s, gy + (p[1] - gy) * s, gx, gy, spin);
          return [r[0] + Math.cos(mid) * dist, r[1] + Math.sin(mid) * dist];
        });
        const tone = [0.68, 0.5, 0.82][(k + j) % 3];
        part(() => poly(pts, tone), d > 0.05 ? 2 : 1.2);
        const a = pts[0], b = pts[1], c = pts[2];
        const mx = (a[0] + b[0] + c[0]) / 3, my = (a[1] + b[1] + c[1]) / 3;
        if ((k + j + Math.floor(f / 3)) % 4 === 0) { line(mx - 2.4, my + 2.4, mx + 2.4, my - 2.4, 2, 3); line(mx - 0.5, my + 3.5, mx + 1.5, my + 1.5, 2, 2); }
        else line(mx - 1.2, my + 1.2, mx + 1.2, my - 1.2, 2, 2);
      });
    }
    // 放射状の白いひび
    for (let k = 0; k < 9; k++) {
      const r = RAD[k] * (1 - d * 0.75);
      const mid = P(k, r * 0.55);
      const x = mid[0] + Math.sin(ANG[k]) * 2, y = mid[1] - Math.cos(ANG[k]) * 2;
      part(() => path([[cx, cy], [x, y], P(k, r)], 2, 2), 1.3);
    }
    part(() => ell(cx, cy, 3.4, 3.4, 2));
    spark(cx, cy, d < 0.3 ? 15 : f % 24 < 12 ? 9 : 7);
    if (d > 0.3) for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.3, r = 6 + d * (8 + (k * 7) % 17);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if ((k + f) % 5 === 0) spark(x, y, 3);
      else glint(x, y, 1);
    }
  }

  return function(frame = 0) {
    main.fill(-1);
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return glass_shatter_mono;
},
function(){
const vintage_classic_car_mono = (() => {
  // 丸目のクラシックカー 1bit 12fps
  const N = 48, VX = 33.5, VY = 37, K = 2.1;
  // 1bit 描画部品（明度 0=黒 … 1=白 をベイヤー網点で表現、2=ベタ白）
  const D = 156, TAU = Math.PI * 2, NN = D * D;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const OX = 78 - VX * K, OY = 78 - VY * K;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(NN), layer = new Float32Array(NN).fill(-1);
  let g = main, lx0 = D, ly0 = D, lx1 = -1, ly1 = -1;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function put(X, Y, v) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    g[Y * D + X] = v;
    if (g === layer) {
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X;
      if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(OX + x0 * K)), xb = Math.min(D - 1, Math.ceil(OX + x1 * K));
    const ya = Math.max(0, Math.floor(OY + y0 * K)), yb = Math.min(D - 1, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X - OX) / K, y, X, Y);
        if (v !== null) put(X, Y, v);
      }
    }
  }
  // t: 数値 / [暗, 明] の立体陰影 / 関数
  function ell(cx, cy, rx, ry, t) {
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (sh) return t[0] + (t[1] - t[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.5) / 1.5, 0, 1);
      return fn ? t(x, y, X, Y) : t;
    });
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const sh = Array.isArray(t), fn = typeof t === "function";
    const ya = Math.max(0, Math.floor(OY + b * K)), yb = Math.min(D - 1, Math.ceil(OY + d * K));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push(OX + ((xj - xi) * (y - yi) / (yj - yi) + xi) * K);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k]); X <= Math.floor(xs[k + 1]); X++) {
          const x = (X - OX) / K;
          let v = t;
          if (sh) v = t[0] + (t[1] - t[0]) * clamp(1.05 - 0.6 * (x - a) / (c - a + 1) - 0.6 * (y - b) / (d - b + 1), 0, 1);
          else if (fn) v = t(x, y, X, Y);
          if (v !== null) put(X, Y, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / len;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const nx = x - x0 - u * dx, ny = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (nx * nx + ny * ny > r * r) return null;
      if (sh) return t[0] + (t[1] - t[0]) * clamp(0.55 - 0.45 * nx / r - 0.6 * ny / r, 0, 1);
      return fn ? t(x, y, X, Y) : t;
    });
  }
  function chain(pts, r0, r1, t) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t);
  }
  function box(x, y, w, h, t, round) {
    const a = x - 0.5, b = y - 0.5, c = x + w - 0.5, d = y + h - 0.5, r = round || 0;
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(a, b, c, d, (i, j, X, Y) => {
      if (i < a || i > c || j < b || j > d) return null;
      if (r) {
        const ex = i < a + r ? a + r - i : i > c - r ? i - c + r : 0;
        const ey = j < b + r ? b + r - j : j > d - r ? j - d + r : 0;
        if (ex * ex + ey * ey > r * r) return null;
      }
      if (sh) return t[0] + (t[1] - t[0]) * clamp(1.05 - 0.75 * (i - a) / w - 0.4 * (j - b) / h, 0, 1);
      return fn ? t(i, j, X, Y) : t;
    });
  }
  // 端末ピクセル幅 w の線
  function line(x0, y0, x1, y1, t, w) {
    w = w || 2;
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) put(X + u, Y + v, t);
    }
  }
  function path(pts, t, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    path(pts, t, w);
  }
  // 端末半径 r の点
  function dot(x, y, t, r) {
    const cx = Math.round(OX + x * K), cy = Math.round(OY + y * K), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(cx + i, cy + j, t);
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 重なる部品の境目に黒い主線を入れて描く
  function part(fn, ow) {
    ow = ow === undefined ? 2 : ow;
    g = layer; lx0 = ly0 = D; lx1 = ly1 = -1;
    fn();
    g = main;
    const n = Math.ceil(ow), rr = ow * ow + 0.5;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * D + x;
        if (layer[i] < 0) continue;
        if (x > 0 && x < D - 1 && y > 0 && y < D - 1 && layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - D] >= 0 && layer[i + D] >= 0) continue;
        for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v > rr || X < 0 || Y < 0 || X >= D || Y >= D) continue;
          if (layer[Y * D + X] < 0) main[Y * D + X] = 0;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * D + x;
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 最後に重ねる光の粒（白芯＋黒縁）
  function glint(x, y, r) { post.push([0, x, y, r]); }
  // 十字のきらめき（腕の長さ r ピクセル）
  function spark(x, y, r) { post.push([1, x, y, r]); }
  function flush() {
    const edge = [];
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        if (main[i] < 0 && (main[i - 1] > 0 || main[i + 1] > 0 || main[i - D] > 0 || main[i + D] > 0)) edge.push(i);
      }
    }
    for (const i of edge) main[i] = 0;
    for (const q of post) {
      const r = q[3];
      if (q[0] === 0) { dot(q[1], q[2], 0, r + 1.5); dot(q[1], q[2], 2, r); continue; }
      const X = Math.round(OX + q[1] * K), Y = Math.round(OY + q[2] * K);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
      for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
      if (r > 2) { put(X - 1, Y - 1, 2); put(X + 1, Y + 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); }
    }
    for (let y = 0; y < D; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < D; x++) {
        const i = y * D + x, v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[row + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function wheel(x, y, spin) {
    part(() => ell(x, y, 9.5, 9.5, 0.08));
    part(() => ell(x, y, 6.2, 6.2, 2), 1);
    ell(x, y, 4.8, 4.8, 0.15);
    for (let k = 0; k < 6; k++) {
      const a = spin + k * TAU / 6;
      line(x, y, x + Math.cos(a) * 4.6, y + Math.sin(a) * 4.6, 2, 2);
    }
    part(() => ell(x, y, 2, 2, 2), 1);
    dot(x, y, 0, 0.8);
  }
  function scene(f, ph) {
    const j = f % 4 < 2 ? 0 : 0.5;
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      const x = 61 + t * 0.2, y = 51 - t * 0.55, r = 1.4 + t / 9;
      if (t < 20) part(() => ell(x, y, r, r, [0.75, 1.3]), 1.6);
      else glint(x, y, 1);
    }
    part(() => poly([[33, 17 + j], [37, 13 + j], [56, 13 + j], [61, 18 + j], [62, 36 + j], [52, 36 + j], [50, 20 + j], [34, 20 + j]], [0.35, 0.75]));
    [42, 49].forEach(x => line(x, 14 + j, x + 1, 19 + j, 0, 2));
    line(55, 16 + j, 60, 33 + j, 0, 2);
    part(() => { box(31, 19 + j, 3, 15, [0.5, 1.2], 0); box(46, 19 + j, 2, 15, 0.8, 0); }, 1.5);
    line(36, 30 + j, 41, 21 + j, 0, 1); line(40, 31 + j, 44, 24 + j, 0, 1);
    part(() => box(48, 27 + j, 8, 9, 0.5, 3));
    // 深緑の車体
    const body = (x, y) => clamp(0.42 - (y - 31) / 50 - (x - 12) / 260, 0.1, 0.45);
    part(() => poly([[11, 34 + j], [16, 31 + j], [32, 30 + j], [34, 33 + j], [62, 33 + j], [65, 38 + j], [64, 47 + j], [14, 47 + j]], body));
    part(() => box(12, 31 + j, 21, 14, body, 4));
    line(17, 32.5 + j, 30, 32 + j, 2, 2);
    for (let x = 20; x < 30; x += 3) line(x, 35 + j, x, 40 + j, 0, 2);
    line(34, 36 + j, 63, 36 + j, 2, 2);
    part(() => box(35, 39 + j, 15, 8, body, 1), 1.5);
    line(36, 39.5 + j, 48, 39.5 + j, 0.7, 1);
    box(45, 41 + j, 3, 2, 2, 0);
    part(() => box(8, 31 + j, 6, 16, 2, 2));
    for (let y = 34; y < 45; y += 2) line(9, y + j, 12.5, y + j, 0, 2);
    part(() => ell(11, 29 + j, 1.9, 1.9, 2), 1.4);
    wheel(19, 53, -ph * 4);
    wheel(53, 53, -ph * 4);
    [19, 53].forEach(x => {
      part(() => area(x - 14, 38, x + 14, 55, (i, k) => {
        const q = Math.hypot(i - x, k - 53 - j);
        if (k > 52 + j || q > 13.8 || q < 10) return null;
        if (q > 12.1 && q < 13 && i < x + 4) return 2;
        return clamp(0.35 - (i - x) / 50 - (k - 43) / 30, 0.08, 0.6);
      }));
    });
    part(() => box(29, 50 + j, 15, 4, (x, y) => (y < 51 + j ? 2 : 0.1), 0));
    part(() => seg(10, 39 + j, 13, 39 + j, 1.5, 1.5, 0.6), 1.4);
    part(() => ell(9, 37 + j, 4.6, 4.6, [0.3, 0.9]));
    ell(8.5, 37 + j, 2.8, 2.8, 2);
    if (f % 24 < 12) { glint(3, 37 + j, 1); glint(3, 33 + j, 1); glint(3, 41 + j, 1); }
    const t = f % 48;
    if (t < 9) spark(16 + t * 4, 34 + j, t < 3 || t > 5 ? 3 : 5);
  }

  return function(frame = 0) {
    main.fill(-1);
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return vintage_classic_car_mono;
},
function(){
const evolution_button_mono = (() => {
  // 進化の光ボタン 1bit 12fps
  const N = 48, VX = 34, VY = 34, K = 2.02;
  // 1bit 描画部品（明度 0=黒 … 1=白 をベイヤー網点で表現、2=ベタ白）
  const D = 156, TAU = Math.PI * 2, NN = D * D;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const OX = 78 - VX * K, OY = 78 - VY * K;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(NN), layer = new Float32Array(NN).fill(-1);
  let g = main, lx0 = D, ly0 = D, lx1 = -1, ly1 = -1;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function put(X, Y, v) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    g[Y * D + X] = v;
    if (g === layer) {
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X;
      if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(OX + x0 * K)), xb = Math.min(D - 1, Math.ceil(OX + x1 * K));
    const ya = Math.max(0, Math.floor(OY + y0 * K)), yb = Math.min(D - 1, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X - OX) / K, y, X, Y);
        if (v !== null) put(X, Y, v);
      }
    }
  }
  // t: 数値 / [暗, 明] の立体陰影 / 関数
  function ell(cx, cy, rx, ry, t) {
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (sh) return t[0] + (t[1] - t[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.5) / 1.5, 0, 1);
      return fn ? t(x, y, X, Y) : t;
    });
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const sh = Array.isArray(t), fn = typeof t === "function";
    const ya = Math.max(0, Math.floor(OY + b * K)), yb = Math.min(D - 1, Math.ceil(OY + d * K));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push(OX + ((xj - xi) * (y - yi) / (yj - yi) + xi) * K);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k]); X <= Math.floor(xs[k + 1]); X++) {
          const x = (X - OX) / K;
          let v = t;
          if (sh) v = t[0] + (t[1] - t[0]) * clamp(1.05 - 0.6 * (x - a) / (c - a + 1) - 0.6 * (y - b) / (d - b + 1), 0, 1);
          else if (fn) v = t(x, y, X, Y);
          if (v !== null) put(X, Y, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / len;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const nx = x - x0 - u * dx, ny = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (nx * nx + ny * ny > r * r) return null;
      if (sh) return t[0] + (t[1] - t[0]) * clamp(0.55 - 0.45 * nx / r - 0.6 * ny / r, 0, 1);
      return fn ? t(x, y, X, Y) : t;
    });
  }
  function chain(pts, r0, r1, t) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t);
  }
  function box(x, y, w, h, t, round) {
    const a = x - 0.5, b = y - 0.5, c = x + w - 0.5, d = y + h - 0.5, r = round || 0;
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(a, b, c, d, (i, j, X, Y) => {
      if (i < a || i > c || j < b || j > d) return null;
      if (r) {
        const ex = i < a + r ? a + r - i : i > c - r ? i - c + r : 0;
        const ey = j < b + r ? b + r - j : j > d - r ? j - d + r : 0;
        if (ex * ex + ey * ey > r * r) return null;
      }
      if (sh) return t[0] + (t[1] - t[0]) * clamp(1.05 - 0.75 * (i - a) / w - 0.4 * (j - b) / h, 0, 1);
      return fn ? t(i, j, X, Y) : t;
    });
  }
  // 端末ピクセル幅 w の線
  function line(x0, y0, x1, y1, t, w) {
    w = w || 2;
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) put(X + u, Y + v, t);
    }
  }
  function path(pts, t, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    path(pts, t, w);
  }
  // 端末半径 r の点
  function dot(x, y, t, r) {
    const cx = Math.round(OX + x * K), cy = Math.round(OY + y * K), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(cx + i, cy + j, t);
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 重なる部品の境目に黒い主線を入れて描く
  function part(fn, ow) {
    ow = ow === undefined ? 2 : ow;
    g = layer; lx0 = ly0 = D; lx1 = ly1 = -1;
    fn();
    g = main;
    const n = Math.ceil(ow), rr = ow * ow + 0.5;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * D + x;
        if (layer[i] < 0) continue;
        if (x > 0 && x < D - 1 && y > 0 && y < D - 1 && layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - D] >= 0 && layer[i + D] >= 0) continue;
        for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v > rr || X < 0 || Y < 0 || X >= D || Y >= D) continue;
          if (layer[Y * D + X] < 0) main[Y * D + X] = 0;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * D + x;
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 最後に重ねる光の粒（白芯＋黒縁）
  function glint(x, y, r) { post.push([0, x, y, r]); }
  // 十字のきらめき（腕の長さ r ピクセル）
  function spark(x, y, r) { post.push([1, x, y, r]); }
  function flush() {
    const edge = [];
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        if (main[i] < 0 && (main[i - 1] > 0 || main[i + 1] > 0 || main[i - D] > 0 || main[i + D] > 0)) edge.push(i);
      }
    }
    for (const i of edge) main[i] = 0;
    for (const q of post) {
      const r = q[3];
      if (q[0] === 0) { dot(q[1], q[2], 0, r + 1.5); dot(q[1], q[2], 2, r); continue; }
      const X = Math.round(OX + q[1] * K), Y = Math.round(OY + q[2] * K);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
      for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
      if (r > 2) { put(X - 1, Y - 1, 2); put(X + 1, Y + 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); }
    }
    for (let y = 0; y < D; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < D; x++) {
        const i = y * D + x, v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[row + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const pulse = Math.sin(ph * 4);
    const cx = 34, cy = 34;
    const R = 27 + (pulse > 0.5 ? 1 : 0);
    // 虹は明度の段で回る光の輪にする
    const bands = [0.1, 0.45, 0.8, 2, 0.65, 0.3, 0.1, 0.55, 0.9];
    part(() => area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const q = Math.hypot(x - cx, y - cy);
      if (q > R) return null;
      const a = (Math.atan2(y - cy, x - cx) / TAU + 2 - f / N * 2) % 1;
      return bands[Math.floor(a * 9) % 9];
    }));
    part(() => ell(cx, cy, 22.5, 22.5, [0.45, 1.2]));
    part(() => ell(cx, cy, 19, 19, 0.1), 1.6);
    for (let arm = 0; arm < 3; arm++) {
      const pts = [];
      for (let i = 0; i < 60; i += 4) {
        const q = 3 + i * 0.27, a = arm * TAU / 3 + i * 0.075 - ph * 2;
        pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
      }
      path(pts, 0.6, 3);
      path(pts.slice(0, 9), 2, 1);
    }
    if (pulse > 0) ell(cx, cy, 5 + pulse * 4, 5 + pulse * 4, 0.82);
    const lift = f % 12;
    [0, 1, 2].forEach(k => {
      const y = 19 + k * 9 - (lift < 6 ? lift / 2 : 0) + 2;
      const w = 7 + k * 2;
      const lit = Math.floor(f / 4) % 3 === 2 - k;
      part(() => poly([[cx, y], [cx + w + 1, y + 7], [cx + w - 2, y + 10], [cx, y + 5], [cx - w + 2, y + 10], [cx - w - 1, y + 7]], lit ? 2 : 0.82), 2.4);
    });
    arc(cx, cy, 17, 17, 3.5, 4.3, 2, 2);
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 5) % 16) / 16;
      const a = k * TAU / 8 + 0.4, q = 28 + t * 7;
      const x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q;
      if (x > 2 && x < 65 && y > 2 && y < 65) { if (t < 0.5) spark(x, y, 4); else glint(x, y, 1); }
    }
  }

  return function(frame = 0) {
    main.fill(-1);
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return evolution_button_mono;
},
function(){
const white_mausoleum_mono = (() => {
  // 白亜のドーム霊廟 1bit 12fps
  const N = 48, VX = 36, VY = 34.5, K = 1.98;
  // 1bit 描画部品（明度 0=黒 … 1=白 をベイヤー網点で表現、2=ベタ白）
  const D = 156, TAU = Math.PI * 2, NN = D * D;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const OX = 78 - VX * K, OY = 78 - VY * K;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(NN), layer = new Float32Array(NN).fill(-1);
  let g = main, lx0 = D, ly0 = D, lx1 = -1, ly1 = -1;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function put(X, Y, v) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    g[Y * D + X] = v;
    if (g === layer) {
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X;
      if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(OX + x0 * K)), xb = Math.min(D - 1, Math.ceil(OX + x1 * K));
    const ya = Math.max(0, Math.floor(OY + y0 * K)), yb = Math.min(D - 1, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X - OX) / K, y, X, Y);
        if (v !== null) put(X, Y, v);
      }
    }
  }
  // t: 数値 / [暗, 明] の立体陰影 / 関数
  function ell(cx, cy, rx, ry, t) {
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (sh) return t[0] + (t[1] - t[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.5) / 1.5, 0, 1);
      return fn ? t(x, y, X, Y) : t;
    });
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const sh = Array.isArray(t), fn = typeof t === "function";
    const ya = Math.max(0, Math.floor(OY + b * K)), yb = Math.min(D - 1, Math.ceil(OY + d * K));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push(OX + ((xj - xi) * (y - yi) / (yj - yi) + xi) * K);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k]); X <= Math.floor(xs[k + 1]); X++) {
          const x = (X - OX) / K;
          let v = t;
          if (sh) v = t[0] + (t[1] - t[0]) * clamp(1.05 - 0.6 * (x - a) / (c - a + 1) - 0.6 * (y - b) / (d - b + 1), 0, 1);
          else if (fn) v = t(x, y, X, Y);
          if (v !== null) put(X, Y, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / len;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const nx = x - x0 - u * dx, ny = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (nx * nx + ny * ny > r * r) return null;
      if (sh) return t[0] + (t[1] - t[0]) * clamp(0.55 - 0.45 * nx / r - 0.6 * ny / r, 0, 1);
      return fn ? t(x, y, X, Y) : t;
    });
  }
  function chain(pts, r0, r1, t) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t);
  }
  function box(x, y, w, h, t, round) {
    const a = x - 0.5, b = y - 0.5, c = x + w - 0.5, d = y + h - 0.5, r = round || 0;
    const sh = Array.isArray(t), fn = typeof t === "function";
    area(a, b, c, d, (i, j, X, Y) => {
      if (i < a || i > c || j < b || j > d) return null;
      if (r) {
        const ex = i < a + r ? a + r - i : i > c - r ? i - c + r : 0;
        const ey = j < b + r ? b + r - j : j > d - r ? j - d + r : 0;
        if (ex * ex + ey * ey > r * r) return null;
      }
      if (sh) return t[0] + (t[1] - t[0]) * clamp(1.05 - 0.75 * (i - a) / w - 0.4 * (j - b) / h, 0, 1);
      return fn ? t(i, j, X, Y) : t;
    });
  }
  // 端末ピクセル幅 w の線
  function line(x0, y0, x1, y1, t, w) {
    w = w || 2;
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) put(X + u, Y + v, t);
    }
  }
  function path(pts, t, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    path(pts, t, w);
  }
  // 端末半径 r の点
  function dot(x, y, t, r) {
    const cx = Math.round(OX + x * K), cy = Math.round(OY + y * K), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(cx + i, cy + j, t);
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 重なる部品の境目に黒い主線を入れて描く
  function part(fn, ow) {
    ow = ow === undefined ? 2 : ow;
    g = layer; lx0 = ly0 = D; lx1 = ly1 = -1;
    fn();
    g = main;
    const n = Math.ceil(ow), rr = ow * ow + 0.5;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * D + x;
        if (layer[i] < 0) continue;
        if (x > 0 && x < D - 1 && y > 0 && y < D - 1 && layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - D] >= 0 && layer[i + D] >= 0) continue;
        for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v > rr || X < 0 || Y < 0 || X >= D || Y >= D) continue;
          if (layer[Y * D + X] < 0) main[Y * D + X] = 0;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * D + x;
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 最後に重ねる光の粒（白芯＋黒縁）
  function glint(x, y, r) { post.push([0, x, y, r]); }
  // 十字のきらめき（腕の長さ r ピクセル）
  function spark(x, y, r) { post.push([1, x, y, r]); }
  function flush() {
    const edge = [];
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        if (main[i] < 0 && (main[i - 1] > 0 || main[i + 1] > 0 || main[i - D] > 0 || main[i + D] > 0)) edge.push(i);
      }
    }
    for (const i of edge) main[i] = 0;
    for (const q of post) {
      const r = q[3];
      if (q[0] === 0) { dot(q[1], q[2], 0, r + 1.5); dot(q[1], q[2], 2, r); continue; }
      const X = Math.round(OX + q[1] * K), Y = Math.round(OY + q[2] * K);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
      for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
      if (r > 2) { put(X - 1, Y - 1, 2); put(X + 1, Y + 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); }
    }
    for (let y = 0; y < D; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < D; x++) {
        const i = y * D + x, v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[row + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const DOME = [0.5, 1, 1.5, 3, 5.5, 8, 10, 11.5, 12.5, 13, 13, 12.5, 11.5, 10, 8.5, 8];
  function domeHalf(y) {
    const i = clamp(Math.floor(y - 5), 0, 14), u = clamp(y - 5 - i, 0, 1);
    return DOME[i] + (DOME[i + 1] - DOME[i]) * u;
  }
  const src = new Float32Array(NN);
  function scene(f, ph) {
    const marble = [0.7, 1.35];
    function tower(x, top) {
      part(() => box(x - 2, top + 6, 5, 40 - top - 6, (i) => (i < x - 0.5 ? 2 : i < x + 1 ? 0.92 : 0.6), 0), 1.6);
      [top + 16, top + 26].forEach(y => { if (y < 36) part(() => box(x - 3, y, 7, 2, 0.8, 0), 1.3); });
      part(() => box(x - 3, top + 5, 7, 2, 0.8, 0), 1.3);
      part(() => ell(x, top + 3, 2.7, 3.1, marble), 1.6);
      line(x, top - 2, x, top, 0, 2);
    }
    tower(15, 16); tower(57, 16);
    part(() => area(22, 5, 50, 21, (x, y) => {
      if (y < 5 || y > 20.5) return null;
      const h = domeHalf(y);
      if (Math.abs(x - 36) > h) return null;
      const n = (x - 36) / h;
      return clamp(1.12 - Math.max(0, n + 0.2) * 0.8 - Math.max(0, y - 17) * 0.08, 0.3, 2);
    }));
    part(() => box(28, 20, 17, 5, 0.9, 0), 1.5);
    part(() => { line(36, 1.5, 36, 5, 0, 2); ell(36, 3, 1.4, 1.4, 0.6); }, 1);
    [[23, 21], [49, 21]].forEach(q => {
      part(() => ell(q[0], q[1], 4, 4.4, marble), 1.6);
      part(() => box(q[0] - 3, q[1] + 2, 7, 3, 0.8, 0), 1.3);
      line(q[0], q[1] - 7, q[0], q[1] - 5, 0, 2);
    });
    part(() => box(20, 24, 33, 16, (x) => (x > 44 ? 0.72 : 0.95), 0));
    part(() => box(28, 23, 17, 17, 2, 0), 1.6);
    const arch = (x, y, w, h) => {
      part(() => { ell(x, y + w, w, w, 0.6); box(x - w, y + w, w * 2 + 1, h - w, 0.6, 0); }, 1.3);
      ell(x, y + w + 1, w - 1, w - 1, 0.1);
      box(x - w + 1, y + w + 1, w * 2 - 1, h - w - 1, 0.1, 0);
    };
    arch(36, 26, 5, 14);
    dot(36, 34.5, 2, 1.2);
    [24, 48].forEach(x => { arch(x, 26, 2, 6); arch(x, 33, 2, 6); });
    line(29, 24.6, 43, 24.6, 0, 1);
    tower(7, 11); tower(65, 11);
    part(() => box(4, 40, 65, 5, [0.65, 1.2], 0));
    for (let x = 8; x < 66; x += 6) box(x, 42, 2, 2, 0.15, 0);
    // 水路の映り込み
    src.set(main);
    part(() => box(4, 46, 65, 22, 0.3, 2), 2);
    area(4.5, 46.8, 67.5, 66.5, (x, y, X, Y) => {
      if (main[Y * D + X] !== main[Y * D + X - 1] && main[Y * D + X - 1] < 0) return null;
      if (x < 5.5 || x > 66.5) return null;
      const sy = 45 - (y - 46) * 2 + (y > 62 ? 3 : 0);
      const off = Math.sin(y * 0.85 + ph * 3) * (0.5 + (y - 46) / 14);
      const SX = Math.round(OX + (x + off) * K), SY = Math.round(OY + sy * K);
      const v = SX >= 0 && SY >= 0 && SX < D && SY < D ? src[SY * D + SX] : -1;
      if (((Y + Math.floor(f / 4)) % 6) === 0) return 0.25;
      if (v < 0) return y > 61 ? 0.14 : 0.25;
      return clamp(Math.min(v, 1) * 0.72, 0.05, 0.75);
    });
    [[10, 50], [55, 54], [24, 59], [47, 64], [62, 61]].forEach((q, k) => {
      const x = q[0] + 2.5 * Math.sin(ph * 2 + k);
      line(x - 2, q[1], x + 2, q[1], 2, 2);
    });
    [[20, 8], [53, 6]].forEach((q, k) => {
      const t = (f + k * 24) % 48;
      if (t < 12) spark(q[0], q[1], t < 3 || t > 8 ? 3 : 6);
    });
  }

  return function(frame = 0) {
    main.fill(-1);
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return white_mausoleum_mono;
},
function(){
const peony_botan_mono = (() => {
  const K = 2.28, OX = 0.5, OY = 1.5;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const open = 0.5 - 0.5 * Math.cos(ph), cx = 33, cy = 31;
    function leaf(x, y, a, len) {
      part(() => {
        const c = Math.cos(a), s = Math.sin(a), pt = (u, v) => [x + c * u - s * v, y + s * u + c * v];
        poly([pt(0, 0), pt(len * 0.25, -6), pt(len * 0.4, -4), pt(len * 0.55, -8), pt(len * 0.68, -4), pt(len, 0),
          pt(len * 0.68, 4), pt(len * 0.55, 8), pt(len * 0.4, 4), pt(len * 0.25, 6)],
          (lx, ly) => (lx - x) * -s + (ly - y) * c < 0 ? 0.55 : 0.2);
        ln(x, y, pt(len * 0.88, 0)[0], pt(len * 0.88, 0)[1], 2, 1);
        for (const f of [0.3, 0.5, 0.68]) for (const v of [-4.5, 4.5]) {
          const p = pt(len * f, 0), q = pt(len * (f + 0.16), v);
          ln(p[0], p[1], q[0], q[1], 1.4, v < 0 ? 0 : 1);
        }
      });
    }
    still('leaves', () => { leaf(28, 46, 2.55, 24); leaf(40, 46, 0.6, 24); leaf(34, 46, 1.6, 16); });
    function petal(a, len, wid, lo, hi) {
      part(() => {
        const c = Math.cos(a), s = Math.sin(a);
        const pts = [[cx - s * 3, cy + c * 2.6]];
        [-1, -0.75, -0.45, -0.15, 0.15, 0.45, 0.75, 1].forEach((v, i) => {
          const u = len * (1 - 0.24 * v * v) - (i % 2 ? 1.8 : 0);
          pts.push([cx + c * u - s * wid * v, cy + (s * u + c * wid * v) * 0.86]);
        });
        pts.push([cx + s * 3, cy - c * 2.6]);
        poly(pts, (lx, ly) => {
          const d = Math.hypot(lx - cx, (ly - cy) / 0.86) / len;
          return Math.min(1, lo + (hi - lo) * Math.max(0, d - 0.3) * 1.7);
        });
        for (const v of [-0.4, 0, 0.4]) {
          const u0 = len * 0.42, u1 = len * (v ? 0.68 : 0.76);
          ln(cx + c * u0 - s * wid * v * 0.5, cy + (s * u0 + c * wid * v * 0.5) * 0.86,
            cx + c * u1 - s * wid * v, cy + (s * u1 + c * wid * v) * 0.86, 1.2, 0);
        }
      });
    }
    const o = open * 2;
    for (let i = 0; i < 7; i++) petal(i * TAU / 7 - 1.57, 23 + o, 12.5, 0.45, 1);
    for (let i = 0; i < 6; i++) petal(i * TAU / 6 - 1.1, 15.5 + o, 9.5, 0.3, 1);
    for (let i = 0; i < 5; i++) petal(i * TAU / 5 - 1.57, 9 + o * 0.8, 6.5, 0.15, 0.95);
    part(() => { ell(cx, cy, 5.8 + open, 4.8 + open * 0.6, 0); });
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + 0.3, r = 3.6 + open * 1.5;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8;
      ln(cx, cy, x, y, 1.3, 1);
      part(() => { ell(x, y, 1.2, 1.2, 1); });
    }
    part(() => { ell(cx, cy - 0.3, 1.8, 1.6, 0.6, 1); });
    const near = Math.max(0, Math.sin(ph));
    const bx = 55 - near * 8, by = 11 + near * 6 + Math.sin(ph * 4);
    const w = t % 6 < 3 ? 1 : 0.55;
    part(() => {
      for (const s of [-1, 1]) {
        ell(bx + s * 4.3 * w, by - 2, 4.3 * w, 3.8, 0);
        ell(bx + s * 3 * w, by + 2.8, 3 * w, 2.8, 0);
        ell(bx + s * 4.8 * w, by - 2.6, 1.3 * w, 1.1, 1);
        ell(bx + s * 3 * w, by + 3, 0.9 * w, 0.8, 0.5);
      }
      ln(bx, by - 3, bx, by + 4, 3, 0);
    });
    ln(bx - 0.5, by - 3.5, bx - 2, by - 6.5, 1.5, 0); ln(bx + 0.5, by - 3.5, bx + 2, by - 6.5, 1.5, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return peony_botan_mono;
},
function(){
const katar_dagger_mono = (() => {
  const K = 2.3, OX = -0.2, OY = -0.2;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const thrust = t < 8 ? t / 8 : t < 16 ? 1 : t < 26 ? 1 - (t - 16) / 10 : t < 30 ? -0.4 : t < 40 ? -0.4 + (t - 30) * 0.04 : 0;
    const d = thrust * 2;
    xf(Math.PI / 4, 34, 34, d, -d);
    part(() => {
      for (const x of [23, 43]) {
        rect(x, 36, 3, 25, x < 34 ? 1 : 0.6);
        ln(x + 2, 37, x + 2, 58, 2, 0.3);
        for (let y = 40; y < 60; y += 6) { rect(x, y, 3, 2, 0); ln(x, y + 0.5, x + 2, y + 0.5, 1.2, 1); }
        ell(x + 1, 60, 2.8, 2.8, 0.15, 1);
      }
    });
    part(() => {
      for (const y of [46, 54]) {
        rect(26, y, 17, 4, 0.2);
        ln(26, y + 0.3, 42, y + 0.3, 2, 1);
        for (let x = 27; x < 42; x += 2.6) ln(x, y, x + 2, y + 3, 1.6, 0);
        rect(26, y, 2, 4, 1); rect(41, y, 2, 4, 0.55);
      }
    });
    part(() => {
      poly([[34, 3], [38, 10], [42, 20], [46, 33], [22, 33], [26, 20], [30, 10]], lx => lx < 34 ? 1 : 0.7);
      ln(34, 5, 41.5, 30, 1.4, 0.2); ln(34, 5, 26.5, 30, 1.4, 0.5);
      ln(34, 3, 34, 30, 2.4, 0); ln(33, 7, 33, 28, 1.6, 1);
      poly([[34, 9], [34, 28], [29, 29]], 0.8);
      poly([[35, 10], [39, 29], [35, 28]], 0.4);
      curve([34, 30], [27, 24], [31.5, 16], 0.8, 0.6, 0);
      curve([34, 30], [41, 24], [36.5, 16], 0.8, 0.6, 0);
      part(() => { ell(34, 22, 2.4, 3.4, 0.15, 1); });
      ell(30.5, 16, 1.2, 1.2, 0); ell(37.5, 16, 1.2, 1.2, 0);
    });
    part(() => {
      poly([[21, 32], [47, 32], [46, 39], [22, 39]], (lx, ly) => ly < 33.5 ? 1 : ly < 37 ? 0.65 : 0.25);
      for (const x of [26, 30, 38, 42]) { ell(x, 35.5, 1.5, 1.5, 0); ell(x - 0.3, 35.2, 0.7, 0.7, 1); }
      part(() => { ell(34, 35.5, 3.2, 3.2, 0, 1); });
    });
    xf();
    const sx = 34 + 31 * 0.707 + d, sy = 34 - 31 * 0.707 - d;
    if (t >= 7 && t < 17) spark(sx - 1, sy + 2, t < 9 || t > 14 ? 5 : 10);
    if (t >= 6 && t < 12) {
      part(() => {
        ln(sx - 17, sy + 3, sx - 10, sy - 1, 3, 1);
        ln(sx - 1, sy + 20, sx + 2, sy + 13, 3, 1);
      });
    }
    if (t >= 30 && t < 36) spark(30 + d, 30 - d, 4);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return katar_dagger_mono;
},
function(){
const tomi_winnower_mono = (() => {
  const K = 2.3, OX = -2, OY = 0;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const wood = (base, step) => (lx, ly) => Math.sin(lx * 1.9 + Math.sin(ly * 0.35) * 2) > 0.86 ? base - step : base;
    part(() => {
      for (const x of [13, 29, 44]) part(() => { rect(x, 44, 4, 17, 0.4); ln(x + 0.3, 45, x + 0.3, 59, 2, 1); ln(x + 2.7, 45, x + 2.7, 59, 2, 0); });
      part(() => { rect(15, 55, 31, 3.5, 0.35); ln(15, 55.2, 45, 55.2, 2, 1); });
    });
    part(() => {
      rect(20, 26, 30, 22, wood(0.75, 0.6));
      for (let x = 26; x < 50; x += 6) ln(x, 27, x, 47, 2, 0);
      rect(20, 26, 30, 2.4, 1); rect(20, 45, 30, 3, 0.25);
      part(() => { rect(45, 30, 5, 13, 0); ln(46, 42, 49, 42, 2, 1); });
      for (const [x, y] of [[23, 30], [23, 43], [41, 30], [41, 43]]) ell(x, y, 0.8, 0.8, 0);
    });
    part(() => {
      poly([[19, 6], [49, 6], [42, 25], [30, 25]], (lx, ly) => lx < 27 + (ly - 6) * 0.3 ? 1 : lx > 43 - (ly - 6) * 0.3 ? 0.3 : wood(0.7, 0.55)(lx, ly));
      part(() => { rect(19, 6, 31, 3.4, 1); });
      part(() => { rect(21.5, 7, 26, 2, 0); });
      for (let i = 0; i < 17; i++) ell(23 + i * 1.45, 8 + (i % 2) * 0.7, 0.8, 0.6, 1);
      ln(27.5, 10, 32.5, 24, 2, 0); ln(41, 10, 39, 24, 2, 0);
    });
    part(() => {
      ell(20, 36, 15.5, 15.5, 0.3, 1);
      part(() => { ell(20, 36, 12, 12, 0.2, 0.75); });
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.39;
        ln(20, 36, 20 + Math.cos(a) * 11.5, 36 + Math.sin(a) * 11.5, 2.4, 0);
        ell(20 + Math.cos(a) * 13.7, 36 + Math.sin(a) * 13.7, 0.7, 0.7, 0);
      }
      part(() => { ell(20, 36, 4.2, 4.2, 0.2, 1); });
    });
    const a = ph * 2 - 1.2, hx = 20 + Math.cos(a) * 8, hy = 36 + Math.sin(a) * 8;
    part(() => { seg(20, 36, hx, hy, 1.6, 1.6, 1); ln(20, 36, hx, hy, 1.4, 0.4); });
    part(() => { ell(hx, hy, 3.1, 3.1, 0, 0.9); });
    part(() => { ell(20, 36, 1.7, 1.7, 1); });
    part(() => { poly([[32, 47], [40, 47], [39, 52], [34, 53]], (lx, ly) => ly < 49 ? 0.8 : 0.35); });
    part(() => {
      ell(37, 60, 8.5, 3.8, 0.55, 1);
      for (let i = 0; i < 10; i++) ln(31 + i * 1.3, 59 + (i % 3), 31.6 + i * 1.3, 59.6 + (i % 3), 1.4, 0);
    });
    for (let i = 0; i < 5; i++) {
      const u = (t + i * 2) % 12 / 12;
      grain(36 + (i % 3) - 1 + u * 1.5, 53 + u * 5, 1);
    }
    for (let i = 0; i < 14; i++) {
      const u = ((t * 2 + i * 7) % 48) / 48;
      const x = 52 + u * 11, y = 31 + (i * 5) % 11 + Math.sin(u * 6 + i) * 2 - u * 8 + u * u * 14;
      fx.push(() => {
        const px = X(x), py = Y(y), s = i % 2 ? 1 : -1;
        for (let k = -2; k <= 2; k++) for (let j = -1; j <= 1; j++) mark(px + k, py + j + (k * s >> 1), Math.abs(k) < 2 && !j ? 2 : 1);
      });
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tomi_winnower_mono;
},
function(){
const seat_selection_map_mono = (() => {
  const K = 2.3, OX = -0.2, OY = 1;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    part(() => {
      rect(9, 5, 50, 56, 1); rect(7, 7, 54, 52, 1);
      part(() => { rect(7, 57, 54, 3, 0.45); });
    });
    for (let x = 13; x <= 55; x += 0.5) {
      const k = (x - 34) / 21, y = 9 + k * k * 6;
      seg(x, y, x, y + 3, 0.5, 0.5, 0);
    }
    for (let x = 16; x <= 53; x += 3) { const k = (x - 34) / 21; ell(x, 10.5 + k * k * 6, 0.6, 0.6, 1); }
    const sel = t < 24 ? [3, 1] : [1, 2], u = t % 24;
    const pos = (c, r) => [10 + c * 8 + (c > 2 ? 3 : 0), 18 + r * 9 + (c === 0 || c === 5 ? -2 : 0)];
    function seat(x, y, taken) {
      part(() => {
        rect(x + 0.5, y, 5, 2, 0); rect(x, y + 1, 6, 6, 0);
        if (taken) {
          rect(x + 0.8, y + 1.2, 4.4, 4.2, 0.25);
          ln(x + 1.2, y + 1.6, x + 4.4, y + 4.6, 2, 1); ln(x + 4.4, y + 1.6, x + 1.2, y + 4.6, 2, 1);
        } else {
          rect(x + 0.8, y + 1, 4.4, 4.2, 1);
          ln(x + 1.2, y + 4.2, x + 4.2, y + 4.2, 1.6, 0.5);
        }
      });
    }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const [x, y] = pos(c, r);
      const taken = (c * 7 + r * 5) % 11 === 0 || (c === 4 && r === 3);
      seat(x, y, taken && !(c === sel[0] && r === sel[1]));
    }
    const [sx, sy] = pos(sel[0], sel[1]);
    if (u >= 9) {
      const hop = u < 17 ? Math.sin((u - 9) / 8 * Math.PI) * 4 : 0;
      part(() => {
        rect(sx - 0.8, sy - hop - 1.8, 8.6, 10, 1);
        part(() => { rect(sx, sy - hop - 1, 7, 8.4, 0); });
        ln(sx + 1.2, sy - hop + 3, sx + 2.8, sy - hop + 5, 3.4, 1);
        ln(sx + 2.8, sy - hop + 5, sx + 5.4, sy - hop + 0.6, 3.4, 1);
      });
      if (u < 15) for (const [dx, dy] of [[-3, -4], [10, -3], [-4, 6], [4, -7]]) spark(sx + dx, sy + dy, 4);
    }
    const press = u < 6 ? (6 - u) / 2 : u < 14 ? 0 : Math.min(3, u - 13);
    const fx0 = sx + 4.5 + press, fy = sy + 5.5 + press;
    part(() => {
      seg(fx0, fy, fx0 + 3, fy + 6, 2.3, 2.7, 1);
      ell(fx0 + 6, fy + 9, 5.8, 5.2, 0.7, 1);
      part(() => { seg(fx0 + 1.5, fy + 8, fx0 + 3, fy + 10, 1.7, 1.7, 0.85); });
      ln(fx0 + 5, fy + 5, fx0 + 6.5, fy + 8, 2, 0); ln(fx0 + 8, fy + 6, fx0 + 9.2, fy + 9, 2, 0);
      ln(fx0 - 0.5, fy, fx0 + 1, fy - 0.8, 1.4, 0);
      part(() => { seg(fx0 + 8, fy + 12, fx0 + 10, fy + 15, 3.4, 3.4, 0.35); });
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return seat_selection_map_mono;
},
function(){
const jijimi_mono = (() => {
  const K = 2.25, OX = 1.5, OY = 0;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const lift = (0.5 - 0.5 * Math.cos(ph + 2)) * 13, cx = 33, cy = 41;
    still('plate', () => part(() => {
      ell(cx, cy + 4, 28, 19, 0.45, 0.95);
      part(() => { ell(cx, cy + 3, 25, 17, 0.95, 1); });
    }));
    const A0 = -1.3, A1 = -0.3;
    const ang = (lx, ly) => Math.atan2((ly - cy) / 17, (lx - cx) / 24);
    function cake(dy, inSlice) {
      const keep = (lx, ly) => { const a = ang(lx, ly); return (a > A0 && a < A1) === inSlice; };
      const rad = (lx, ly) => Math.hypot((lx - cx) / 24, (ly - cy + dy) / 16.5);
      part(() => {
        shape(cx - 26, cy - 20 - dy, cx + 26, cy + 22 - dy, (lx, ly, px, py) => {
          const wob = 1 + 0.035 * Math.sin(ang(lx, ly + dy) * 11);
          const r = rad(lx, ly);
          if (r <= wob && keep(lx, ly + dy)) {
            if (r > 0.86) return (lx - cx + (ly - cy + dy) * 2) < 0 ? 0.65 : 0.4;
            if (r > 0.82) return 0.15;
            const n = Math.sin(lx * 0.9) * Math.sin(ly * 1.1 + lx * 0.3);
            return n > 0.7 ? 0.65 : n < -0.4 ? 1 : lx - cx + ly - cy + dy < 4 ? 0.95 : 0.84;
          }
          for (let k = 1; k <= 3; k++) if (rad(lx, ly - k) <= wob && keep(lx, ly - k + dy)) return k < 2 ? 0 : 0.2;
          return null;
        });
        const nira = (x, y, x2, y2) => {
          if (!keep((x + x2) / 2, (y + y2) / 2)) return;
          seg(x, y - dy, x2, y2 - dy, 1.4, 1.1, 0);
          ln(x, y - dy - 0.3, x2, y2 - dy - 0.3, 1, 1);
        };
        nira(14, 37, 23, 33); nira(17, 47, 25, 51); nira(36, 49, 45, 46); nira(27, 28, 31, 36);
        nira(45, 40, 52, 44); nira(38, 28, 45, 31); nira(41, 34, 47, 29); nira(22, 44, 30, 43);
        for (const [x, y, a] of [[19, 41, -0.5], [34, 53, 0.3], [47, 37, 0.9], [39, 33, -0.2]]) if (keep(x, y)) {
          const c = Math.cos(a) * 2.6, s = Math.sin(a) * 2.6;
          part(() => { seg(x - c, y - s - dy, x + c, y + s - dy, 1.5, 0.7, 0.15); });
          ln(x - c * 0.6, y - s * 0.6 - dy - 0.5, x, y - dy - 0.5, 1.2, 1);
        }
        for (const [x, y, f] of [[24, 40, 1], [37, 45, -1], [42, 33, 1]]) if (keep(x, y)) {
          part(() => {
            curve([x - 4 * f, y - dy + 2], [x - 3 * f, y - dy - 6], [x + 3 * f, y - dy - 2], 1, 2.2, 0.9);
            curve([x + 3 * f, y - dy - 2], [x + 5.5 * f, y - dy + 1], [x + 2 * f, y - dy + 3], 2.2, 1.2, 0.9);
            poly([[x - 3.6 * f, y - dy + 1], [x - 6.5 * f, y - dy + 2.5], [x - 4.5 * f, y - dy + 4.5]], 0.45);
          });
          for (const [a, b, c, d] of [[-2.6, -3.4, -1, -1.2], [0.2, -5, 0.6, -1.6], [3, -3.6, 1.6, -1], [5.2, -0.6, 2.6, 0.2]]) ln(x + a * f, y - dy + b, x + c * f, y - dy + d, 1.4, 0);
        }
        for (const a of [A1, 0.55, 1.5, 2.45, 3.45, A0]) {
          if (!inSlice) ln(cx, cy - dy, cx + Math.cos(a) * 22.5, cy + Math.sin(a) * 15.4 - dy, 2.2, 0);
        }
      });
    }
    still('cake', () => cake(0, false));
    cake(lift, true);
    if (lift > 5) {
      for (let k = 0; k < 3; k++) {
        const x = 47 + k * 4.5, y = 22 - lift + (t + k * 3) % 8 + k * 2;
        part(() => { curve([x, y + 2], [x - 2, y], [x, y - 3], 0.7, 0.5, 1); });
      }
    }
    if (t % 24 < 8) spark(15, 34, t % 24 < 4 ? 3 : 5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jijimi_mono;
}
]);
