window.pixelBatch("4611-mono",[
function(){
const pina_colada_mono = (() => {
  // ピニャコラーダ 1bit 12fps
  const N = 48, VX = 34, VY = 34, K = 2.1;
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

  const HK = [[20, 14], [25, 13], [30, 9.5], [34, 9], [39, 12], [44, 11], [49, 5]];
  function half(y) {
    for (let i = 0; i < HK.length - 1; i++) {
      if (y <= HK[i + 1][0]) {
        const t = (y - HK[i][0]) / (HK[i + 1][0] - HK[i][0]);
        return HK[i][1] + (HK[i + 1][1] - HK[i][1]) * (1 - Math.cos(t * Math.PI)) / 2;
      }
    }
    return 5;
  }
  function scene(f, ph) {
    part(() => ell(31, 60, 14, 3.6, [0.3, 1.2]));
    part(() => box(29, 50, 5, 10, (x) => (x < 30.5 ? 2 : 0.35), 0));
    part(() => ell(31, 51, 4, 2.4, [0.3, 1]));
    part(() => seg(33, 30, 36, 5, 1.8, 1.8, (x, y) => ((y + x * 0.5) % 5 < 2 ? 2 : 0.1)));
    part(() => area(16, 20, 46, 49, (x, y) => {
      const h = half(y);
      if (y < 20 || y > 49 || Math.abs(x - 31) > h) return null;
      const n = (x - 31) / h;
      if (y < 23) return 2;
      if (n < -0.62 && n > -0.82 && y % 17 < 13) return 2;
      if (y < 27 + Math.sin(x * 0.8 + ph * 2)) return 2;
      return clamp(0.8 - n * 0.35 - (y - 27) / 110, 0.4, 0.95);
    }));
    for (let x = 19; x <= 43; x++) dot(x, 27.5 + Math.sin(x * 0.8 + ph * 2), 0, 0.6);
    [[36, 42, 0], [27, 45, 13], [33, 36, 25], [39, 38, 37]].forEach(b => {
      const t = (f + b[2]) % 48;
      const x = b[0] + Math.sin(t * 0.4), y = b[1] - t / 4;
      dot(x, y, 0, 2.2); dot(x, y, 2, 1.2);
    });
    part(() => ell(31, 20, 14.5, 2.4, 2), 1.5);
    ell(31, 20.2, 12, 1.4, 0.75);
    // パイン
    part(() => poly([[7, 9], [25, 19], [15, 30]], 0.4));
    part(() => poly([[9, 11], [25, 19], [15, 27]], 0.92), 1);
    [[13, 16], [16, 20], [19, 19], [14, 22], [12, 13]].forEach(q => dot(q[0], q[1], 0, 1));
    part(() => { seg(8, 9, 6, 4, 1.6, 0.6, 0.5); seg(8, 9, 12, 4, 1.6, 0.6, 0.5); seg(8, 9, 4, 10, 1.4, 0.6, 0.5); }, 1.5);
    part(() => ell(25, 17, 4.2, 4.2, [0.0, 0.55]));
    dot(23.6, 15.6, 2, 1.6);
    path([[26, 13], [28, 9], [31, 8]], 0, 2);
    part(() => seg(42, 22, 51, 17, 0.8, 0.8, 0.85), 1.4);
    const cx = 51, cy = 16;
    part(() => area(38, 6, 64, 20, (x, y) => {
      const nx = (x - cx) / 13, ny = (y - cy) / 10;
      if (ny > 0 && y > cy + 1 + Math.abs(Math.sin((x - cx) * 0.75 + ph * 3))) return null;
      if (nx * nx + ny * ny > 1) return null;
      const lon = Math.asin(clamp(nx / Math.sqrt(Math.max(0.05, 1 - ny * ny)), -1, 1));
      const s = ((Math.floor((lon + ph * 2) / (Math.PI / 4)) % 3) + 3) % 3;
      return [2, 0.5, 0.08][s];
    }));
    part(() => ell(cx, 5.8, 1.6, 1.6, 0.8), 1.4);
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
return pina_colada_mono;
},
function(){
const pedestrian_overpass_mono = (() => {
  // 歩道橋 1bit 12fps
  const N = 48, VX = 33.5, VY = 33, K = 2.08;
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

  function car(x, y, dir, t) {
    if (x < 8 || x > 59) return;
    part(() => { box(x - 7, y, 15, 6, t, 2); box(x - 4, y - 4, 9, 5, t, 2); });
    box(x - 2, y - 3, 5, 3, t > 0.5 ? 0.1 : 2, 0);
    part(() => { ell(x - 4, y + 6, 2.3, 2.3, 0.05); ell(x + 4, y + 6, 2.3, 2.3, 0.05); }, 1.4);
    dot(x - 4, y + 6, 2, 1); dot(x + 4, y + 6, 2, 1);
    dot(x + dir * 6.5, y + 2, t > 0.5 ? 0 : 2, 1.4);
  }
  function scene(f, ph) {
    part(() => box(4, 52, 60, 11, 0.16, 2));
    for (let x = 7; x < 61; x++) if ((x + f) % 12 < 6) box(x, 57, 1, 1, 2, 0);
    line(5, 53, 62, 53, 0.7, 1);
    part(() => { box(21, 30, 5, 29, (x) => (x < 22.5 ? 0.9 : 0.45), 0); box(42, 30, 5, 29, (x) => (x < 43.5 ? 0.9 : 0.45), 0); });
    part(() => { box(19, 58, 9, 4, [0.5, 1.1], 0); box(40, 58, 9, 4, [0.5, 1.1], 0); });
    [-1, 1].forEach(s => {
      const X = x => (s < 0 ? x : 67 - x);
      part(() => poly([[X(17), 24], [X(17), 32], [X(9), 60], [X(3), 60], [X(3), 54]], 0.45));
      for (let k = 0; k < 8; k++) {
        const x = 15 - k * 1.55, y = 29 + k * 3.8;
        line(X(x - 2), y, X(x + 1), y, 2, 2);
        line(X(x - 2), y + 1.3, X(x + 1), y + 1.3, 0, 2);
      }
      part(() => {
        line(X(4), 45, X(16), 14, 2, 3);
        for (let k = 0; k <= 4; k++) {
          const x = 4 + k * 3, y = 45 - k * 7.75;
          line(X(x), y, X(x), y + 10, 2, 2);
        }
      }, 1.4);
    });
    const a = 70 - ((f * 2) % 96), b = -4 + ((f * 2 + 40) % 96);
    [[a, 46, -1, 0.3], [b, 51, 1, 0.92]].forEach(q => {
      car(q[0], q[1], q[2], q[3]);
      for (let k = 0; k < 20; k++) {
        const x = q[0] - q[2] * (9 + k);
        if (x > 4 && x < 63) {
          if (k < 14) { dot(x, q[1] + 2, 2, k < 6 ? 1.6 : 0.8); }
          if (k % 3 === 0) dot(x, q[1] + 4.5, 2, 0.8);
        }
      }
    });
    part(() => box(15, 24, 38, 8, [0.45, 1], 0));
    line(16, 27, 51, 27, 2, 2);
    for (let x = 19; x < 51; x += 6) { dot(x, 29.5, 0, 1.3); }
    part(() => {
      box(15, 14, 38, 3, 0.9, 0);
      for (let x = 17; x <= 51; x += 4) box(x, 16, 2, 8, 0.7, 0);
    }, 1.6);
    part(() => box(28, 18, 12, 6, 0.12, 1));
    line(30, 21, 37, 21, 2, 2); line(36, 19.5, 37.5, 21, 2, 2); line(36, 22.5, 37.5, 21, 2, 2);
    [15, 52].forEach(x => {
      part(() => box(x, 8, 2, 7, 0.55, 0), 1.5);
      part(() => ell(x + 0.5, 7, 2.8, 2.8, 2));
      if (f % 24 < 12) { glint(x - 4, 7, 1); glint(x + 5, 7, 1); glint(x + 0.5, 2, 1); }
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
return pedestrian_overpass_mono;
},
function(){
const hawaiian_lei_mono = (() => {
  // 花のレイ 1bit 12fps
  const N = 48, VX = 34, VY = 34.5, K = 2.04;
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

  function flower(x, y, r, spin, yellow) {
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = spin + k * TAU / 5;
        ell(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.55, r * 0.55, yellow ? [0.35, 0.85] : [0.85, 1.4]);
      }
    }, 1.8);
    for (let k = 0; k < 5; k++) {
      const a = spin + k * TAU / 5 + TAU / 10;
      line(x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5, x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, 0, 1);
    }
    ell(x, y, r * 0.36, r * 0.36, 0);
    ell(x, y, r * 0.22, r * 0.22, yellow ? 2 : 0.6);
  }
  function scene(f, ph) {
    const sway = Math.sin(ph);
    const items = [];
    for (let k = 0; k < 13; k++) {
      const a = k * TAU / 13 - Math.PI / 2;
      const low = (1 + Math.sin(a)) / 2;
      items.push([34 + Math.cos(a) * 22 + sway * 2.4 * low, 33 + Math.sin(a) * 23 + Math.sin(ph * 2 + k) * 0.6, a, k, low]);
    }
    items.forEach(q => {
      const a = q[2] + TAU / 26;
      const x = 34 + Math.cos(a) * 22 + sway * 2.4 * (1 + Math.sin(a)) / 2;
      const y = 33 + Math.sin(a) * 23;
      [-1, 1].forEach(s => {
        const ex = x + Math.cos(a) * s * 7 - Math.sin(a) * 2, ey = y + Math.sin(a) * s * 7 + Math.cos(a) * 2;
        part(() => seg(x, y, ex, ey, 3, 1, [0.1, 0.5]), 1.6);
        line(x, y, ex, ey, 0.85, 1);
      });
    });
    items.sort((p, q) => p[1] - q[1]);
    items.forEach(q => flower(q[0], q[1], 6.2 + q[4] * 1.2, q[2] + q[3] + sway * 0.25, q[3] % 2 === 1));
    [[24, 30, 0], [42, 26, 17], [34, 38, 32]].forEach(q => {
      const t = (f + q[2]) % 48;
      const x = q[0] + 4 * Math.sin(t * 0.25), y = q[1] + t * 0.55;
      if (y > 50) return;
      part(() => ell(x, y, t % 12 < 6 ? 2.5 : 1.5, t % 12 < 6 ? 1.5 : 2.5, 2), 1.8);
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
return hawaiian_lei_mono;
},
function(){
const learning_clock_mono = (() => {
  // 学習用の時計模型 1bit 12fps
  const N = 48, VX = 34.5, VY = 34.5, K = 2.14;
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
    const day = f < 24;
    part(() => { seg(18, 55, 11, 62, 3, 3, [0.1, 0.8]); seg(46, 55, 53, 62, 3, 3, [0.1, 0.8]); });
    const ka = ph * 4;
    part(() => box(55, 29, 6, 9, 0.7, 0));
    part(() => ell(60, 33, 3.6, 8, [0.15, 0.75]));
    for (let k = 0; k < 6; k++) {
      const a = ka + k * TAU / 6;
      if (Math.cos(a) > 0) line(58, 33 + Math.sin(a) * 6, 62.5, 33 + Math.sin(a) * 6, 0, 2);
    }
    part(() => ell(32, 33, 27, 27, [0.55, 1.15]));
    part(() => ell(32, 33, 22.5, 22.5, 2), 2);
    // 外周の帯：昼は明るい点描、夜は濃い網
    ell(32, 33, 20.5, 20.5, day ? 0.82 : 0.18);
    ell(32, 33, 14, 14, 2);
    arc(32, 33, 14, 14, 0, TAU, 0, 1);
    if (day) {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + ph;
        line(32 + Math.cos(a) * 4.8, 41 + Math.sin(a) * 4.8, 32 + Math.cos(a) * 6.4, 41 + Math.sin(a) * 6.4, 0, 2);
      }
      ell(32, 41, 3.8, 3.8, 0);
      ell(32, 41, 2.4, 2.4, 2);
    } else {
      ell(32, 41, 6, 6, 0);
      ell(32, 41, 4.4, 4.4, 2);
      ell(34, 39.5, 3.6, 3.6, 0);
      [[25, 40], [39, 38], [38, 45], [27, 46]].forEach((q, k) => { if ((f + k * 3) % 8 < 4) dot(q[0], q[1], 0, 1.2); });
    }
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12;
      const x = 32 + Math.sin(a) * 17.2, y = 33 - Math.cos(a) * 17.2;
      if (k % 3 === 0) { dot(x, y, 0, 3); dot(x, y, 2, 0.8); }
      else dot(x, y, 0, 1.7);
    }
    const ha = ph + 5.3, ma = ph * 2 + 1.1;
    part(() => seg(32, 33, 32 + Math.sin(ha) * 10, 33 - Math.cos(ha) * 10, 2.5, 1.5, 0.08), 1.6);
    part(() => seg(32, 33, 32 + Math.sin(ma) * 16, 33 - Math.cos(ma) * 16, 2, 1, 0.45), 1.6);
    part(() => ell(32, 33, 3, 3, [0.5, 1.3]));
    dot(32, 33, 0, 1);
    arc(32, 33, 25, 25, 3.5, 4.4, 2, 3);
    [[10, 15], [51, 53]].forEach((q, k) => {
      const t = (f + k * 12) % 24;
      if (t < 9) spark(q[0], q[1], t < 3 || t > 5 ? 3 : 6);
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
return learning_clock_mono;
},
function(){
const moon_earthrise_mono = (() => {
  // 月面から昇る地球 1bit 12fps
  const N = 48, VX = 35.5, VY = 35.5, K = 2.14;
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
    const inFrame = (x, y) => x >= 4 && x <= 67 && y >= 4 && y <= 67 &&
      Math.min(x - 4, 67 - x) + Math.min(y - 4, 67 - y) >= 4;
    part(() => area(4, 4, 67, 67, (x, y) => (inFrame(x, y) ? (y < 38 ? 0 : y < 48 ? 0.04 : 0.1) : null)));
    for (let k = 0; k < 42; k++) {
      const x = 7 + (k * 37 + 11) % 58, y = 7 + (k * 23 + 7) % 42;
      if ((f + k * 7) % 24 < 5) continue;
      dot(x, y, 2, k % 7 === 0 ? 1.2 : 0.5);
      const t = (f + k * 7) % 24;
      if (k % 9 === 0 && t > 10 && t < 18) { line(x - 1.6, y, x + 1.6, y, 2, 1); line(x, y - 1.6, x, y + 1.6, 2, 1); }
    }
    const cx = 39, cy = 31, R = 18;
    area(cx - R - 2, cy - R - 2, cx + R + 2, cy + R + 2, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d > R + 1.6) return null;
      if (d > R) return x + y < cx + cy + 4 ? 0.8 : 0.3;
      const nx = (x - cx) / R, ny = (y - cy) / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const lit = -0.5 * nx - 0.45 * ny + 0.72 * nz;
      const lon = Math.atan2(nx, nz), lat = Math.asin(clamp(ny, -1, 1));
      const land = Math.sin(lon * 3.1 + 1) * Math.sin(lat * 4.2 + lon) + 0.5 * Math.sin(lon * 6 + lat * 7);
      const q = lon + ph;
      const cloud = Math.sin(q * 2 + lat * 7) + Math.sin(q * 5 - lat * 11) * 0.6 + Math.sin(q * 3 + lat * 3) * 0.3;
      if (cloud > 0.95) return lit > 0.1 ? 2 : 0.45;
      if (land > 0.45) return clamp(0.05 + lit * 0.25, 0, 0.28);
      return clamp(0.1 + lit * 0.75, 0.06, 0.8);
    });
    const top = x => 50 + 3 * Math.sin(x * 0.11 + 0.6) + 1.3 * Math.sin(x * 0.37);
    area(4, 40, 67, 67, (x, y, X, Y) => {
      if (!inFrame(x, y) || y < top(x)) return null;
      const d = y - top(x);
      if (d < 1.4) return 2;
      if (rnd(X >> 1, Y >> 1) > 0.93) return 0.2;
      return d < 8 ? 0.78 : 0.55;
    });
    [[15, 58, 6, 2.6], [47, 61, 9, 3.4], [33, 55, 3, 1.4], [60, 55, 3.5, 1.6], [28, 64, 3, 1.4]].forEach(q => {
      ell(q[0], q[1] + 0.8, q[2] + 0.6, q[3] + 0.6, 2);
      ell(q[0], q[1], q[2], q[3], 0);
      ell(q[0] + 0.5, q[1] + 0.9, q[2] - 1.2, q[3] - 0.9, 0.32);
    });
    [[10, 52], [56, 62], [40, 58], [22, 62]].forEach(q => { dot(q[0], q[1] + 0.8, 0, 1.8); dot(q[0], q[1], 2, 1.2); });
    const t = f % 48;
    if (t < 10) for (let k = 0; k < 7; k++) dot(14 + t * 2 - k * 1.2, 8 + t - k * 0.6, 2, k === 0 ? 2 : k < 3 ? 1.1 : 0.5);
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
return moon_earthrise_mono;
},
function(){
const diving_board_mono = (() => {
  // 飛び込み台 1bit 12fps
  const N = 48, VX = 35, VY = 33, K = 1.96;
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

  function diver(cx, cy, a, tuck, up) {
    const P = (x, y) => rot(cx + x * 1.2, cy + y * 1.2, cx, cy, a);
    const hd = P(0.6, -7.5), sh = P(0, -3.5), hip = P(0, 2);
    const knee = P(tuck * 5, 6 - tuck * 4), foot = P(tuck * 1, 10 - tuck * 5);
    const elb = P(up ? -3 : -2 + tuck * 5, up ? -8 : tuck);
    const hand = P(up ? -2 : -1 + tuck * 6, up ? -12.5 : 4);
    part(() => chain([hip, knee, foot], 3, 1.8, [0.65, 1.15]));
    part(() => seg(sh[0], sh[1], hip[0], hip[1], 4.2, 3.4, [0.02, 0.45]));
    line(sh[0], sh[1], hip[0], hip[1], 2, 1);
    part(() => ell(hd[0], hd[1], 4.4, 4.4, [0.65, 1.2]));
    const cap = P(0.2, -9.6);
    part(() => ell(cap[0], cap[1], 4, 2.6, [0.1, 0.6]), 1.4);
    const eye = P(2.4, -7);
    dot(eye[0], eye[1], 0, 1.4);
    part(() => chain([sh, elb, hand], 2.1, 1.5, [0.65, 1.15]), 1.6);
  }
  function scene(f, ph) {
    part(() => box(4, 56, 63, 10, 0.36, 3));
    for (let x = 6; x < 65; x += 0.5) {
      dot(x, 57 + Math.sin(x * 0.5 + ph * 3), 2, 0.8);
      if ((x + Math.floor(f / 3)) % 11 < 4) dot(x, 61, 2, 0.5);
      if ((x + 5 - Math.floor(f / 4) + 48) % 13 < 3) dot(x, 63.5, 0, 0.8);
    }
    part(() => { box(6, 32, 4, 25, 2, 0); box(17, 32, 4, 25, 2, 0); });
    for (let y = 37; y < 56; y += 6) { line(10, y, 16.5, y, 2, 2); line(10, y + 1.3, 16.5, y + 1.3, 0, 2); }
    line(9, 33, 9, 56, 0.5, 2); line(20, 33, 20, 56, 0.5, 2);
    part(() => box(4, 29, 23, 5, [0.55, 1.2], 1));
    part(() => { box(5, 20, 2, 10, 2, 0); box(14, 20, 2, 10, 2, 0); box(4, 19, 14, 2, 0.6, 0); }, 1.5);
    let bend = 0;
    if (f < 12) bend = [0, 1, 2, 3, 1, -1, -2, 0, 2, 4, 2, -1][f];
    else if (f < 20) bend = 2 * Math.cos((f - 12) * 1.6) * (20 - f) / 8;
    part(() => chain([[18, 28], [31, 28 + bend * 0.4], [45, 28 + bend]], 1.8, 1.6, 0.78));
    if (f < 12) {
      diver(39, 15 + Math.max(0, bend), 0, bend > 1 ? 0.3 : 0, f >= 7);
    } else if (f < 32) {
      const t = (f - 12) / 20;
      const x = 39 + 15 * Math.min(1, t * 2.2), y = 15 - 24 * t + 64 * t * t;
      const tuck = t > 0.18 && t < 0.72 ? 1 : t > 0.1 && t < 0.82 ? 0.5 : 0;
      diver(x, Math.max(15, y), t * Math.PI * 3, tuck, true);
    } else if (f >= 40) {
      const rise = Math.min(6, f - 39);
      part(() => ell(56, 60 - rise, 4.4, 4.4, [0.65, 1.2]));
      part(() => ell(56, 57.5 - rise, 4, 2.6, [0.1, 0.6]), 1.4);
      dot(54, 60.5 - rise, 0, 1.2); dot(58, 60.5 - rise, 0, 1.2);
      line(50, 61, 62, 61, 2, 2);
    }
    if (f >= 31 && f < 44) {
      const t = f - 31;
      if (t < 6) part(() => ell(56, 56, 7 - t * 0.5, 5 - t * 0.7, 2), 1.5);
      for (let k = 0; k < 16; k++) {
        const vx = (k - 7.5) * 0.14, vy = -2.8 + (k * 5 % 7) * 0.24;
        const x = 56 + vx * t * 0.8, y = 55 + vy * t + 0.24 * t * t;
        if (y < 57 && x < 65) glint(x, y, k % 2 ? 1.6 : 1);
      }
      arc(56, 58, 4 + t * 0.4, 1 + t * 0.25, 0, TAU, 2, 2);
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
return diving_board_mono;
},
function(){
const monolith_rock_mono = (() => {
  // 赤い一枚岩 1bit 12fps
  const N = 48, VX = 36, VY = 37, K = 2.1;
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

  const PROF = [[7, 54], [9, 43], [13, 33], [19, 27], [26, 25], [33, 22], [41, 23], [48, 21], [55, 26], [60, 33], [63, 43], [65, 54]];
  function topAt(x) {
    for (let i = 0; i < PROF.length - 1; i++) {
      if (x <= PROF[i + 1][0]) return PROF[i][1] + (PROF[i + 1][1] - PROF[i][1]) * (x - PROF[i][0]) / (PROF[i + 1][0] - PROF[i][0]);
    }
    return 54;
  }
  function scene(f, ph) {
    const sun = Math.cos(ph);
    [[16, 14, 0], [52, 9, 3]].forEach(c => {
      const x = c[0] + 3 * Math.sin(ph + c[2]);
      part(() => { ell(x, c[1], 6, 3.4, [0.85, 1.4]); ell(x + 5, c[1] + 1, 4.6, 2.6, [0.85, 1.4]); ell(x - 5, c[1] + 1.4, 4, 2.2, [0.85, 1.4]); });
    });
    part(() => ell(36, 57, 30.5, 9, (x, y, X, Y) => (rnd(X >> 1, Y) > 0.9 ? 0.35 : 0.85)));
    part(() => area(7, 18, 65, 55, (x, y) => {
      const top = topAt(x);
      if (x < 7 || x > 65 || y < top || y > 54) return null;
      const nx = (x - 36) / 30, d = (y - top) / (55 - top);
      const groove = Math.sin(x * 0.85 + Math.sin(y * 0.13) * 2.2 + Math.sin(x * 0.23) * 3);
      let v = 0.5 + nx * sun * 0.6 - d * 0.3 + (1 - d) * 0.14;
      if (y - top < 1.8) return 2;
      if (groove > 0.82) v -= 0.3;
      else if (groove < -0.85) v += 0.16;
      return clamp(v, 0.1, 0.9);
    }), 2.5);
    [[16, 41, 4], [30, 34, 3], [49, 38, 5], [39, 46, 3]].forEach(q => {
      arc(q[0], q[1], q[2], 2.4, 3.3, 6.1, 0, 2);
      arc(q[0], q[1] - 1.2, q[2], 2.4, 3.6, 5.8, sun * (q[0] - 36) > 0 ? 2 : 0.6, 1);
    });
    ell(36 - sun * 7, 55.5, 20, 2.2, 0.15);
    [[9, 58], [17, 61], [28, 58], [39, 62], [50, 59], [60, 60], [33, 63]].forEach((q, k) => {
      const w = Math.sin(ph * 3 + k * 1.3);
      [[-3, -3.4, -1.2], [0, -5.6, 0], [3, -3.4, 1.2]].forEach(b => path([[q[0] + b[2], q[1]], [q[0] + b[2] * 1.7 + w * 0.4, q[1] + b[1] * 0.6], [q[0] + b[0] + w, q[1] + b[1]]], 0, 1));
    });
    [[21, 57], [45, 56], [55, 63]].forEach(q => { dot(q[0], q[1] + 0.6, 0, 1.6); dot(q[0], q[1], 2, 1); });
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
return monolith_rock_mono;
},
function(){
const jaw_harp_mono = (() => {
  // 口琴 1bit 12fps
  const N = 48, VX = 34, VY = 37, K = 2.04;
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
    const t = f % 24;
    const amp = t < 2 ? 5 : 5 * Math.max(0.3, 1 - t / 24);
    const vib = amp * (f % 2 ? 1 : -1) * (f % 4 < 2 ? 1 : 0.6);
    part(() => {
      chain([[24, 29], [34, 32], [56, 33]], 3, 2.4, [0.25, 1.05]);
      chain([[24, 47], [34, 44], [56, 43]], 3, 2.4, [0.2, 0.95]);
      area(3, 20, 31, 56, (x, y) => {
        const nx = (x - 17) / 14, ny = (y - 38) / 17, q = Math.sqrt(nx * nx + ny * ny);
        if (q > 1 || q < 0.56 || (x > 25 && Math.abs(y - 38) < 7)) return null;
        const tube = (q - 0.78) / 0.22, a = Math.atan2(ny, nx);
        return clamp(0.58 + 0.42 * Math.cos(a + 2.2) - tube * tube * 0.3 + (tube < -0.1 && tube > -0.55 ? 0.3 : 0), 0.08, 1.1);
      });
    });
    arc(17, 38, 11.2, 13.6, 3.4, 4.5, 2, 2);
    line(30, 30, 53, 32, 2, 1);
    part(() => chain([[9, 38], [28, 38], [42, 38 + vib * 0.4], [56, 38 + vib], [61, 34 + vib], [61, 23 + vib]], 1.7, 1.3, 2));
    part(() => ell(61, 22 + vib, 3.1, 3.1, [0.2, 1.1]));
    part(() => ell(9, 38, 2.8, 2.8, [0.2, 1.1]));
    if (amp > 2.5) for (let x = 40; x < 56; x += 2) dot(x, 38 - vib * (x - 28) / 28, 2, 0.8);
    [0, 1, 2].forEach(k => {
      const d = ((f + k * 8) % 24) / 24;
      const r = 7 + d * 12;
      [[-1.95, -1.15], [1.15, 1.95]].forEach(a => {
        part(() => arc(37, a[0] < 0 ? 28 : 48, r * 1.35, r, a[0], a[1], d < 0.6 ? 2 : 0.6, d < 0.4 ? 3 : d < 0.75 ? 2 : 1), 1.4);
      });
    });
    if (t < 12) spark(54, 12, t < 4 ? 6 : 3);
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
return jaw_harp_mono;
},
function(){
const baby_crib_mobile_mono = (() => {
  // ベビーメリー 1bit 12fps
  const N = 48, VX = 35, VY = 35, K = 2.05;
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

  function star(x, y) {
    const p = [];
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 - Math.PI / 2, r = k % 2 ? 3.9 : 8.2;
      p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    part(() => poly(p, [0.75, 1.2]));
    dot(x - 2, y, 0, 1.3); dot(x + 2, y, 0, 1.3);
    path([[x - 1.2, y + 2], [x, y + 2.8], [x + 1.2, y + 2]], 0, 1);
  }
  function elephant(x, y) {
    const gray = [0.2, 0.7];
    part(() => ell(x + 1, y + 1, 7, 5.5, gray));
    part(() => { box(x - 3, y + 4, 3, 5, 0.35, 0); box(x + 4, y + 4, 3, 5, 0.35, 0); }, 1.5);
    part(() => ell(x - 4, y - 1, 4.8, 4.8, gray), 1.5);
    part(() => chain([[x - 7, y], [x - 9, y + 4], [x - 7, y + 7]], 1.8, 1.1, 0.55), 1.5);
    part(() => ell(x - 1, y - 1, 2.8, 3.8, 0.92), 1.5);
    dot(x - 6, y - 1.5, 0, 1.6); dot(x - 6.2, y - 1.8, 2, 0.5);
  }
  function cloud(x, y) {
    part(() => { ell(x - 4, y + 2, 4.6, 4, 2); ell(x + 4, y + 2, 4.6, 4, 2); ell(x, y - 1, 5.4, 5, 2); box(x - 4, y + 2, 9, 4, 2, 0); });
    dot(x - 2.8, y + 1, 0, 1.3); dot(x + 2.2, y + 1, 0, 1.3);
    path([[x - 1.2, y + 3], [x, y + 3.8], [x + 1, y + 3]], 0, 1);
    dot(x - 5, y + 3.4, 0.6, 1.8); dot(x + 4.4, y + 3.4, 0.6, 1.8);
  }
  function moon(x, y) {
    part(() => area(x - 7, y - 7, x + 7, y + 7, (i, j) =>
      (Math.hypot(i - x, j - y) <= 7 && Math.hypot(i - x - 4, j - y + 2) > 5.5 ? clamp(0.65 - (i - x) / 14 - (j - y) / 14, 0.3, 1) : null)));
    path([[x - 5, y - 0.5], [x - 3.8, y + 0.5], [x - 2.6, y - 0.5]], 0, 1);
    dot(x - 2, y + 3.5, 0, 1);
  }
  function scene(f, ph) {
    part(() => chain([[7, 62], [6, 30], [9, 14], [19, 6], [34, 7]], 2.6, 2.2, [0.25, 0.85]));
    part(() => box(3, 59, 12, 6, [0.2, 0.8], 1));
    part(() => box(33, 7, 3, 9, 0.7, 0), 1.5);
    const items = [star, elephant, cloud, moon].map((fn, k) => {
      const a = ph + k * TAU / 4;
      return { fn, x: 36 + Math.cos(a) * 20, y: 38 + Math.sin(a) * 6 + (k % 2) * 4, z: Math.sin(a), hx: 36 + Math.cos(a) * 16, hy: 19 + Math.sin(a) * 4 };
    });
    items.sort((a, b) => a.z - b.z);
    const hub = () => {
      part(() => ell(34, 19, 17, 5, [0.45, 1.05]));
      ell(34, 17.5, 13, 2.4, 2);
      for (let k = 0; k < 8; k++) {
        const a = ph + k * TAU / 8;
        if (Math.sin(a) > -0.1) { dot(34 + Math.cos(a) * 14.5, 20.5 + Math.sin(a) * 3, 0, 2.4); if (k % 2) dot(34 + Math.cos(a) * 14.5, 20.5 + Math.sin(a) * 3, 2, 1); }
      }
      part(() => ell(34, 15, 3, 3, [0.2, 1.2]), 1.5);
    };
    let drawn = false;
    items.forEach(it => {
      if (!drawn && it.z >= 0) { hub(); drawn = true; }
      part(() => line(it.hx, it.hy + (it.z >= 0 ? 4 : 0), it.x, it.y - 6, 2, 1), 1);
      it.fn(it.x, it.y);
    });
    if (!drawn) hub();
    [[18, 0], [46, 16], [32, 32]].forEach(q => {
      const t = (f + q[1]) % 48;
      const x = q[0] + 3 * Math.sin(t * 0.3), y = 49 + t / 4;
      if (t > 44) return;
      part(() => {
        ell(x, y + 3, 2.1, 1.7, 0);
        line(x + 1.8, y + 3, x + 1.8, y - 2.5, 0, 2);
        line(x + 1.8, y - 2.5, x + 4.2, y - 0.5, 0, 2);
      }, 1.5);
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
return baby_crib_mobile_mono;
},
function(){
const metal_detector_mono = (() => {
  // 金属探知機 1bit 12fps
  const N = 48, VX = 34, VY = 35, K = 2.04;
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
    const s = Math.sin(ph);
    const hx = 31 + s * 16;
    const hit = Math.abs(hx - 31) < 9;
    part(() => box(3, 56, 62, 10, (x, y, X, Y) => (rnd(X >> 1, Y >> 1) > 0.85 ? 0.7 : 0.25), 4));
    part(() => box(3, 52, 62, 6, (x, y, X) => ((X + (Math.floor(y * 2) & 3)) % 5 < 2 ? 0.35 : 0.85), 2));
    for (let x = 6; x < 62; x += 5) { line(x, 52, x - 1, 49.5, 0, 2); line(x + 1, 52, x + 2.2, 50, 0, 2); }
    ell(31, 61, 8, 4.4, 0);
    part(() => ell(31, 61, 5.5, 3.4, [0.55, 1.3]));
    line(29, 61.5, 33, 61.5, 0, 1);
    if (hit) {
      for (let k = 0; k < 3; k++) {
        const d = ((f * 2 + k * 8) % 24) / 24;
        part(() => arc(31, 54, 12 + d * 18, 2 + d * 5, 0, TAU, 2, d < 0.5 ? 2 : 1), 1.3);
      }
    }
    const gx = 46 + s * 5, gy = 14;
    part(() => chain([[gx, gy], [hx, 45]], 1.8, 1.8, [0.5, 1.2]));
    path([[gx - 2.6, gy + 3], [(gx + hx) / 2 - 3.4, 29], [hx - 2.6, 43]], 0, 2);
    part(() => seg(gx + (hx - gx) * 0.42, gy + 31 * 0.42, gx + (hx - gx) * 0.58, gy + 31 * 0.58, 2.7, 2.7, 0.12), 1.4);
    part(() => chain([[gx, gy], [gx + 1, 8], [gx + 8, 6], [gx + 12, 8]], 2.6, 2.6, 0.2));
    part(() => box(gx + 7, 9, 10, 5, [0.3, 0.9], 2));
    part(() => box(hx - 2, 42, 5, 5, 0.25, 0));
    part(() => ell(hx, 48, 13, 4.4, [0.2, 0.9]));
    ell(hx, 47.5, 10, 2.6, 0);
    ell(hx, 47.5, 8, 1.6, 0.75);
    arc(hx, 48, 12.4, 3.5, 3.5, 5.3, 2, 2);
    const bx = gx - 7;
    part(() => box(bx, 12, 16, 14, [0.6, 1.2], 2));
    box(bx + 2, 14, 12, 7, 0, 0);
    const level = hit ? 5 - Math.floor(Math.abs(hx - 31) / 3) : 1 + (f % 8 < 4 ? 1 : 0);
    for (let k = 0; k < level; k++) box(bx + 3 + k * 2, 19 - k, 1, 1 + k, 2, 0);
    const on = hit && f % 4 < 2;
    dot(bx + 4.5, 23, 0, 1.5);
    dot(bx + 10.5, 23, 0, 2.6); if (on) dot(bx + 10.5, 23, 2, 1.4);
    if (on) {
      spark(bx - 2, 11, 5);
      part(() => { line(bx - 5, 17, bx - 2.5, 17, 2, 2); line(bx - 4.5, 22, bx - 2, 21, 2, 2); }, 1.2);
      spark(31, 60, 4);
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
return metal_detector_mono;
}
]);
