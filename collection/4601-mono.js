window.pixelBatch("4601-mono",[
function(){
const ratatouille_mono = (() => {
  // ラタトゥイユ 1bit 12fps
  const N = 48, VX = 34, VY = 34.5, K = 2.12;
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

  function slice(x, y, rx, ry, skin, flesh, seed) {
    part(() => {
      ell(x, y, rx, ry, skin);
      ell(x, y - 0.3, rx - 1.6, ry - 1.3, flesh);
      dot(x - 1.2, y - 0.8, seed, 1); dot(x + 1.2, y, seed, 1); dot(x - 0.2, y + 1.1, seed, 1);
    }, 1.6);
  }
  function scene(f, ph) {
    part(() => { box(3, 35, 10, 7, [0.1, 0.75], 2); box(55, 35, 10, 7, [0.05, 0.6], 2); });
    part(() => area(7.5, 36, 60.5, 61.5, (x, y) => {
      const nx = (x - 34) / 26.5;
      const bottom = 36 + 25 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(nx), 4)));
      if (Math.abs(nx) > 1 || y > bottom) return null;
      if (nx > -0.74 && nx < -0.6 && y > 46 && y < 56) return 2;
      if (nx > -0.52 && nx < -0.46 && y > 49 && y < 55) return 2;
      return clamp(0.34 - 0.36 * nx - (y - 48) / 55, 0.05, 0.75);
    }));
    part(() => ell(34, 36, 28, 14, [0.25, 0.95]));
    ell(34, 36, 24.8, 11.8, 0);
    ell(34, 37, 23.5, 10.5, 0.3);
    ell(34, 37, 18, 8, 0.45);
    // 皮の明度, 身の明度, 種
    const veg = [[0.35, 0.9, 0], [2, 0.85, 0], [0.0, 0.55, 2], [0.2, 0.68, 2]];
    const list = [];
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.15;
      list.push([34 + 18.5 * Math.cos(a), 36.5 + 7.5 * Math.sin(a), 5.4, 4.2, k % 4]);
    }
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 + 0.6;
      list.push([34 + 8.5 * Math.cos(a), 36 + 3.6 * Math.sin(a), 5.2, 4, (k + 2) % 4]);
    }
    list.sort((p, q) => p[1] - q[1]);
    for (const s of list) slice(s[0], s[1], s[2], s[3], veg[s[4]][0], veg[s[4]][1], veg[s[4]][2]);
    slice(34, 35.5, 4.4, 3.4, 0.15, 0.7, 2);
    part(() => { seg(32, 34, 36, 32, 1.6, 0.8, [0.2, 0.8]); seg(34, 33, 37, 35, 1.4, 0.6, [0.2, 0.8]); }, 1.5);
    [[18, 41, 0], [46, 44, 17], [52, 34, 31], [27, 46, 9], [40, 29, 39]].forEach(b => {
      const t = (f + b[2]) % 24;
      if (t < 8) glint(b[0], b[1], 1.2);
      else if (t < 17) part(() => { ell(b[0], b[1] - 1, 2.4, 2.1, 2); ell(b[0] + 0.4, b[1] - 0.7, 1.2, 1, 0.35); });
      else if (t < 20) [[-3, -2], [3, -2], [0, -4]].forEach(d => glint(b[0] + d[0], b[1] + d[1], 1));
    });
    // 湯気
    [21, 34, 47].forEach((x, k) => {
      const off = (f + k * 16) % 48;
      const pts = [];
      for (let j = 0; j < 13; j++) {
        const y = 24 - j - off / 8;
        pts.push([x + 2.4 * Math.sin(j * 0.55 - ph * 3 + k * 2), y]);
      }
      part(() => path(pts.slice(1, 12), 2, 2), 1.5);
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
return ratatouille_mono;
},
function(){
const gibbon_mono = (() => {
  // テナガザル 1bit 12fps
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

  function scene(f, ph) {
    const a = 0.5 * Math.sin(ph * 2);
    const grip = [34, 10];
    const sh = [grip[0] + Math.sin(a) * 15, grip[1] + Math.cos(a) * 15];
    const half = f < 24 ? 0 : 1;
    const u = (f % 24) / 24;
    const side = half ? -1 : 1;
    const fur = (x, y, X, Y) => (rnd(X >> 1, Y) > 0.84 ? 0.55 : 0.08);
    const pale = [0.65, 1.2];
    const at = (x, y, k) => rot(sh[0] + x, sh[1] + y, sh[0], sh[1], -a * (k === undefined ? 0.8 : k));
    part(() => {
      chain([[5, 11], [18, 9], [34, 10], [50, 8], [63, 10]], 3.2, 2.6, (x, y) => (Math.sin(x * 0.9 + y * 2.4) > 0.6 ? 0.2 : 0.65));
      seg(12, 10, 9, 6, 1.4, 0.8, 0.6);
      seg(53, 9, 57, 5, 1.4, 0.8, 0.6);
    });
    [[8, 6], [13, 14], [56, 5], [59, 13]].forEach((l, k) => {
      const w = Math.sin(ph * 2 + k);
      part(() => { ell(l[0] + w, l[1], 4.2, 2.6, [0.4, 1.05]); line(l[0] + w - 3, l[1], l[0] + w + 3, l[1], 0, 1); }, 1.6);
    });
    // 脚
    [[at(-4, 18), -1], [at(4, 18), 1]].forEach(v => {
      const s = v[1], h = v[0];
      const knee = [h[0] + s * 9 - a * 5, h[1] + 4];
      const foot = [h[0] + s * 4 - a * 9, h[1] + 12];
      part(() => chain([h, knee, foot], 3.8, 2.6, fur));
      part(() => ell(foot[0] + s, foot[1] + 1, 3.6, 2.4, pale));
    });
    part(() => {
      const top = at(0, 4), low = at(0, 16), belly = at(0, 13);
      seg(top[0], top[1], low[0], low[1], 7.5, 7, fur);
      ell(belly[0], belly[1], 4.4, 6.2, (x, y, X, Y) => (rnd(X, Y >> 1) > 0.6 ? 0.55 : 0.3));
    });
    const swing = Math.sin(u * Math.PI);
    const free = [grip[0] + side * swing * 26 - side * 2, grip[1] + swing * 25];
    const fsh = at(side * 5, 4);
    const elbow = [(fsh[0] + free[0]) / 2 + side * (4 + swing * 2), (fsh[1] + free[1]) / 2 + 2 * swing];
    part(() => chain([fsh, elbow, free], 3.4, 2.4, fur));
    part(() => { ell(free[0], free[1], 3.2, 2.8, pale); seg(free[0], free[1], free[0] + side * 3, free[1] + 2 * swing - 1, 1.3, 0.8, pale); });
    const gsh = at(-side * 5, 4);
    const mid = [(gsh[0] + grip[0]) / 2 - side * 5, (gsh[1] + grip[1]) / 2];
    part(() => chain([gsh, mid, [grip[0] - side * 2, grip[1]]], 3.4, 2.5, fur));
    part(() => box(grip[0] - side * 2 - 3, grip[1] - 4, 7, 7, pale, 2));
    line(grip[0] - side * 2 - 1, grip[1] - 3, grip[0] - side * 2 - 1, grip[1], 0, 1);
    line(grip[0] - side * 2 + 1, grip[1] - 3, grip[0] - side * 2 + 1, grip[1], 0, 1);
    // 頭（白い縁の黒い顔）
    const h = at(0, 0, 0.3);
    const hx = h[0], hy = h[1] + 1;
    part(() => ell(hx, hy, 10, 9.5, fur));
    part(() => ell(hx, hy + 1, 7.8, 7.4, 2), 1);
    ell(hx, hy + 2, 5.8, 5.4, 0);
    ell(hx - 2.5, hy + 0.5, 2.7, 2.5, 0);
    ell(hx + 2.5, hy + 0.5, 2.7, 2.5, 0);
    const blink = f === 20 || f === 21;
    [-2.5, 2.5].forEach(d => {
      if (blink) { line(hx + d - 1, hy + 1, hx + d + 1, hy + 1, 2, 1); return; }
      ell(hx + d, hy + 1, 1.5, 1.8, 2);
      dot(hx + d + 0.2, hy + 1.3, 0, 1.3);
    });
    part(() => ell(hx, hy + 4.7, 3.5, 2.5, [0.55, 0.95]), 1);
    dot(hx - 1, hy + 4, 0, 0.8); dot(hx + 1, hy + 4, 0, 0.8);
    line(hx - 1.5, hy + 5.8, hx + 1.5, hy + 5.8, 0, 1);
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
return gibbon_mono;
},
function(){
const garuda_mono = (() => {
  // 神鳥ガルーダ 1bit 12fps
  const N = 48, VX = 36, VY = 35.5, K = 1.98;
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
    const flap = Math.sin(ph * 2);
    const bob = -1.5 * flap;
    [-1, 1].forEach(s => {
      const sx = 36 + s * 7, sy = 33 + bob;
      for (let k = 7; k >= 0; k--) {
        const ang = -0.9 + k * (0.24 - flap * 0.02) - flap * 0.62;
        const len = 25.5 - k * 1.5;
        const ex = sx + s * Math.cos(ang) * len, ey = sy + Math.sin(ang) * len;
        part(() => seg(sx + s * 3, sy, ex, ey, 3.6, 1.6, k % 2 ? [0.15, 0.6] : [0.45, 0.95]), 1.5);
        line(sx + s * 5, sy, ex - s, ey, k % 2 ? 2 : 0, 1);
        dot(ex, ey, 2, 1.6);
      }
      part(() => seg(sx, sy, sx + s * 12 * Math.cos(-0.7 - flap * 0.6), sy + 12 * Math.sin(-0.7 - flap * 0.6), 4.5, 2.5, [0.6, 1.15]));
      for (let k = 0; k < 3; k++) part(() => ell(sx + s * (4 + k * 3), sy + 2 - k * (2 + flap), 2.6, 3, [0.55, 1.1]), 1.5);
    });
    const y = bob;
    [-7, 0, 7].forEach((d, k) => {
      const w = Math.sin(ph * 2 + k) * 1.5;
      const tx = 36 + d + w, ty = 65 + y - Math.abs(d) * 0.3;
      part(() => seg(36 + d * 0.4, 50 + y, tx, ty, 2.5, 3.2, k === 1 ? [0.5, 1] : [0.15, 0.6]));
      line(36 + d * 0.4, 52 + y, tx, ty, 0, 1);
    });
    [-1, 1].forEach(s => {
      part(() => seg(36 + s * 4, 48 + y, 36 + s * 8, 57 + y, 3.8, 2.2, [0.1, 0.6]));
      part(() => {
        seg(36 + s * 8, 57 + y, 36 + s * 9, 60 + y, 1.6, 1.4, 0.9);
        [-3, 0, 3].forEach(t => seg(36 + s * 9, 60 + y, 36 + s * 9 + t, 63 + y, 1.1, 0.7, 0.9));
      }, 1.5);
    });
    part(() => poly([[27, 30 + y], [45, 30 + y], [41, 46 + y], [31, 46 + y]], [0.55, 1.05]));
    line(36, 36 + y, 36, 43 + y, 0, 1);
    arc(32, 33 + y, 4, 3, 0.4, 2.7, 0, 1); arc(40, 33 + y, 4, 3, 0.4, 2.7, 0, 1);
    part(() => poly([[29, 44 + y], [43, 44 + y], [46, 52 + y], [39, 50 + y], [36, 56 + y], [33, 50 + y], [26, 52 + y]], (x) => (Math.sin(x * 1.7) > 0.3 ? 0.55 : 0.2)));
    part(() => { box(29, 44 + y, 15, 4, 0.9, 0); for (let x = 30; x < 43; x += 3) dot(x, 45.5 + y, 0, 1.2); });
    [-1, 1].forEach(s => {
      part(() => chain([[36 + s * 9, 32 + y], [36 + s * 13, 40 + y], [36 + s * 6, 40 + y - flap]], 2.8, 2, [0.55, 1]));
      part(() => box(36 + s * 12 - 2, 36 + y, 5, 3, 2, 0), 1.5);
    });
    part(() => { arc(36, 28 + y, 8.2, 7.5, 0.2, 2.94, 2, 3); ell(36, 37 + y, 2.8, 2.8, 2); }, 1.5);
    dot(36, 37 + y, 0, 2);
    part(() => ell(36, 22 + y, 9, 9, [0.1, 0.55]));
    part(() => ell(36, 25 + y, 6.8, 5.8, [0.75, 1.3]), 1.5);
    [-3.2, 3.2].forEach(d => { ell(36 + d, 21.5 + y, 1.6, 2, 0); dot(36 + d - 0.3, 20.8 + y, 2, 0.8); });
    line(29, 17 + y, 34.5, 20 + y, 0, 3); line(43, 17 + y, 37.5, 20 + y, 0, 3);
    part(() => poly([[32, 23 + y], [40, 23 + y], [39, 28 + y], [36, 33 + y], [33, 28 + y]], [0.35, 0.95]));
    path([[34, 27.5 + y], [36, 29 + y], [38, 27.5 + y]], 0, 1);
    dot(34.2, 25 + y, 0, 1); dot(37.8, 25 + y, 0, 1);
    part(() => {
      poly([[27, 17 + y], [27, 9 + y], [31, 13 + y], [36, 5 + y], [41, 13 + y], [45, 9 + y], [45, 17 + y]], [0.6, 1.2]);
      box(27, 14 + y, 19, 3, 0.85, 0);
    });
    ell(36, 11.5 + y, 1.7, 2.2, 0); dot(31, 15.5 + y, 0, 1.3); dot(41, 15.5 + y, 0, 1.3); dot(36, 15.5 + y, 0, 1.3);
    for (let k = 0; k < 9; k++) {
      const t = (f * 2 + k * 11) % 48;
      const sd = k % 2 ? 1 : -1;
      const x = 36 + sd * (13 + (k * 7) % 19) + 2 * Math.sin(ph * 2 + k);
      const yy = 66 - t * 0.7 - (k % 3) * 4;
      if (t < 30 && t > 8 && t < 22) spark(x, yy, 3);
      else glint(x, yy, 1);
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
return garuda_mono;
},
function(){
const peking_opera_mono = (() => {
  // 京劇の武将役 1bit 12fps
  const N = 48, VX = 36, VY = 35, K = 2.02;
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
    const sw = Math.sin(ph * 2);
    const tilt = 1.5 * Math.sin(ph);
    [[-1, 23, 8], [1, 23, 8], [-1, 28, 24], [1, 28, 24]].forEach((q, k) => {
      const s = q[0];
      const tx = 36 + s * q[1] * 0.92, ty = q[2] + (k > 1 ? 2 : 0);
      part(() => line(36 + s * 7, 40, tx, ty, 2, 2), 1.5);
      const w = Math.sin(ph * 3 + k * 1.7) * 2.2;
      const pts = [[tx, ty], [tx + s * 6, ty + 4 + w], [tx + s * 4, ty + 9 + w], [tx - s * 2, ty + 18], [tx - s * 8, ty + 11]];
      const pat = k % 3 === 0 ? 0.25 : k % 3 === 1 ? ((x, y, X, Y) => ((Y & 3) < 2 ? 0.95 : 0.15)) : 0.55;
      part(() => poly(pts, pat));
      path(pts.concat([pts[0]]), 2, 2);
      part(() => ell(tx, ty - 1, 1.7, 1.7, 2), 1.5);
    });
    [-1, 1].forEach(s => {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        pts.push([36 + tilt + s * (4 + t * 23), 17 - Math.sin(t * 2.3) * 13 + t * t * 6 + sw * t * t * 4 * (s > 0 ? 1 : -1)]);
      }
      part(() => chain(pts, 2.3, 0.9, 1.3), 1.6);
      for (let k = 1; k < 8; k++) line(pts[k][0] - 0.6 * s, pts[k][1] - 1.6, pts[k][0] + 0.6 * s, pts[k][1] + 1.6, 0, k % 2 ? 1 : 2);
    });
    [-1, 1].forEach(s => {
      part(() => box(36 + s * 8 - 5, 58, 11, 7, 0.12, 1.5));
      line(36 + s * 8 - 4, 63, 36 + s * 8 + 4, 63, 2, 2);
    });
    part(() => poly([[25, 37], [47, 37], [52, 60], [20, 60]], [0.1, 0.55]));
    for (let x = 24; x <= 48; x += 6) arc(x, 57, 2.2, 2.2, Math.PI, TAU, 2, 1);
    part(() => poly([[31, 46], [41, 46], [44, 61], [28, 61]], [0.55, 0.95]));
    line(36, 48, 36, 60, 0, 2);
    [52, 56].forEach(yy => { dot(33, yy, 0, 1.6); dot(39, yy, 0, 1.6); });
    line(21, 59, 27, 59, 2, 2); line(45, 59, 51, 59, 2, 2);
    part(() => box(25, 45, 22, 4, 2, 0));
    for (let x = 28; x < 46; x += 4) dot(x, 46.5, 0, 1.3);
    part(() => ell(36, 46.5, 2.8, 2.6, [0.2, 1]));
    part(() => chain([[27, 39], [19, 45], [25, 49]], 4.6, 3.4, [0.15, 0.7]));
    part(() => ell(26, 49, 2.6, 2.4, 0.9));
    const arm = sw * 2;
    part(() => chain([[45, 39], [53, 42], [57, 33 - arm]], 4.6, 3.6, [0.15, 0.7]));
    part(() => ell(57, 34 - arm, 4, 2.6, 2), 1.5);
    part(() => ell(57, 30 - arm, 2.6, 3, [0.55, 1.05]), 1.5);
    [-1, 1].forEach(s => {
      part(() => ell(36 + s * 11, 38, 6, 4, [0.55, 1.2]));
      arc(36 + s * 11, 38, 3.8, 2.4, 0, TAU, 0, 1); dot(36 + s * 11, 38, 0, 1.5);
    });
    const cx = 36 + tilt;
    part(() => ell(cx, 27, 10, 11, 2));
    // 隈取り
    poly([[cx - 9, 22.5], [cx - 1, 25], [cx - 3, 30], [cx - 8.5, 29]], 0);
    poly([[cx + 9, 22.5], [cx + 1, 25], [cx + 3, 30], [cx + 8.5, 29]], 0);
    poly([[cx - 1.3, 18], [cx + 1.3, 18], [cx + 0.7, 30], [cx - 0.7, 30]], 0.3);
    line(cx - 8, 20.5, cx - 2, 23, 0, 2); line(cx + 8, 20.5, cx + 2, 23, 0, 2);
    path([[cx - 8.5, 31], [cx - 6.5, 34], [cx - 4, 35.5]], 0.35, 3);
    path([[cx + 8.5, 31], [cx + 6.5, 34], [cx + 4, 35.5]], 0.35, 3);
    [-4.3, 4.3].forEach(d => { ell(cx + d, 26.6, 2.3, 1.4, 2); dot(cx + d * 0.85, 26.6, 0, 1.3); });
    line(cx - 1.3, 31, cx + 1.3, 31, 0, 1);
    poly([[cx - 4, 34], [cx, 33], [cx + 4, 34], [cx, 36]], 0);
    part(() => {
      poly([[cx - 12, 19], [cx - 11, 12], [cx - 5, 14], [cx, 7], [cx + 5, 14], [cx + 11, 12], [cx + 12, 19]], [0.5, 1.2]);
      box(cx - 11, 16, 23, 4, 0.9, 0);
    });
    [-7, 0, 7].forEach(d => { dot(cx + d, 18, 0, 2.4); dot(cx + d - 0.3, 17.7, 2, 0.6); });
    part(() => ell(cx, 10, 2.8, 2.8, [0.15, 1]));
    [-1, 1].forEach(s => {
      part(() => ell(cx + s * 9, 13 - Math.abs(sw), 2.4, 2.4, [0.6, 1.2]), 1.5);
      part(() => ell(cx + s * 12, 21 + sw * s * 0.6, 2, 2, [0.2, 0.9]), 1.5);
      part(() => line(cx + s * 12, 23, cx + s * 12 + sw, 29, 0.6, 2), 1.2);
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
return peking_opera_mono;
},
function(){
const mobius_strip_mono = (() => {
  // メビウスの帯 1bit 12fps
  const N = 60, VX = 34, VY = 35, K = 2.2;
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

  const zb = new Float32Array(NN), U = 100, V = 4;
  const grid = [];
  for (let i = 0; i <= U * (V + 1); i++) grid.push([0, 0, 0]);
  function scene(f, ph) {
    zb.fill(-999);
    const R = 20, W = 10, ct = Math.cos(1.02), st = Math.sin(1.02);
    const wob = 0.12 * Math.sin(ph), wc = Math.cos(wob), ws = Math.sin(wob);
    function point(u, v) {
      const rr = R + v * Math.cos(u / 2);
      const x = rr * Math.cos(u - 0.15), y = rr * Math.sin(u - 0.15), z = v * Math.sin(u / 2) * 1.35;
      const Y = y * ct - z * st, Z = y * st + z * ct;
      return [34 + x * wc - Y * ws, 35 + x * ws + Y * wc, Z];
    }
    for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) grid[i * (V + 1) + j] = point(i / U * TAU, -W + j / V * 2 * W);
    // 三角形を奥行き付きで塗る
    function tri(a, b, c, u0, v0, u1, v1, u2, v2, lit, blue) {
      const ax = OX + a[0] * K, ay = OY + a[1] * K, bx = OX + b[0] * K, by = OY + b[1] * K, cx = OX + c[0] * K, cy = OY + c[1] * K;
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(den) < 1e-6) return;
      const xa = Math.floor(Math.min(ax, bx, cx)), xb = Math.ceil(Math.max(ax, bx, cx));
      const ya = Math.floor(Math.min(ay, by, cy)), yb = Math.ceil(Math.max(ay, by, cy));
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const p = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / den;
          const q = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / den;
          const r = 1 - p - q;
          if (p < -0.02 || q < -0.02 || r < -0.02) continue;
          const k = Y * D + X, z = p * a[2] + q * b[2] + r * c[2];
          if (z <= zb[k]) continue;
          zb[k] = z;
          const u = p * u0 + q * u1 + r * u2, v = p * v0 + q * v1 + r * v2, av = Math.abs(v);
          // 表は明るい網、裏は濃い網＋斜線で塗り分ける
          let col = blue ? clamp(lit * 0.55 + 0.05, 0.08, 0.5) : clamp(lit * 0.5 + 0.55, 0.55, 1);
          if (av > W - 1.2) col = 2;
          else if (av > W - 2.3) col = 0;
          else if (av < 0.7 && Math.floor(u / TAU * 40) % 2 === 0) col = blue ? 2 : 0;
          main[k] = col;
        }
      }
    }
    for (let i = 0; i < U; i++) {
      const um = (i + 0.5) / U * TAU, blue = Math.cos(um) > -0.05;
      for (let j = 0; j < V; j++) {
        const a = grid[i * (V + 1) + j], b = grid[(i + 1) * (V + 1) + j], c = grid[(i + 1) * (V + 1) + j + 1], d = grid[i * (V + 1) + j + 1];
        const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
        let nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0];
        const len = Math.hypot(nx, ny, nz) || 1, s = nz < 0 ? -1 : 1;
        const lit = (-0.45 * nx - 0.5 * ny + 0.55 * nz) * s / len;
        const u0 = i / U * TAU, u1 = (i + 1) / U * TAU, v0 = -W + j / V * 2 * W, v1 = -W + (j + 1) / V * 2 * W;
        tri(a, b, c, u0, v0, u1, v0, u1, v1, lit, blue);
        tri(a, c, d, u0, v0, u1, v1, u0, v1, lit, blue);
      }
    }
    const edges = [];
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const k = y * D + x;
        if (main[k] < 0) continue;
        const z = zb[k] + 4.5;
        if (zb[k - 1] > z || zb[k + 1] > z || zb[k - D] > z || zb[k + D] > z ||
          main[k - 1] < 0 || main[k + 1] < 0 || main[k - D] < 0 || main[k + D] < 0) edges.push(k);
      }
    }
    for (const k of edges) { main[k] = 0; main[k - 1] = 0; main[k - D] = 0; }
    // 帯の上を巡る光の玉
    for (let t = 5; t >= 0; t--) {
      const u = ((f - t * 1.3 + N) % N) / N * TAU * 2;
      const p = point(u, 0), q = point(u + 0.01, 0), w = point(u, 0.3);
      const ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
      const bx = w[0] - p[0], by = w[1] - p[1], bz = w[2] - p[2];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const len = Math.hypot(nx, ny, nz) || 1;
      const x = p[0] + nx / len * 2.5, y = p[1] + ny / len * 2.5;
      if (t > 0) glint(x, y, t < 3 ? 2 : 1);
      else { glint(x, y, 4.5); spark(x, y, 9); }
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
return mobius_strip_mono;
},
function(){
const throat_spray_mono = (() => {
  // のど用スプレー 1bit 12fps
  const N = 48, VX = 33, VY = 35, K = 2.04;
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
    const d = t < 3 ? t : t < 11 ? 3 : t < 14 ? 13 - t : 0;
    part(() => box(33, 34, 26, 29, (x, y) => {
      if (x < 36) return 0.2;
      if (x < 39) return 0.9;
      return clamp(0.68 - (x - 39) / 34 - (y - 34) / 120, 0.14, 0.7);
    }, 4));
    part(() => box(39, 28, 14, 7, [0.15, 0.85], 1));
    box(36, 39, 3, 19, 2, 1);
    part(() => box(40, 43, 17, 14, 2, 1));
    box(46, 45, 5, 10, 0, 0); box(43, 48, 11, 4, 0, 0);
    part(() => box(37, 24, 18, 6, [0.45, 1.1], 1));
    for (let x = 39; x < 54; x += 3) line(x, 25.5, x, 28.5, 0, 1);
    part(() => box(42, 17 + d, 9, 8 - d, [0.3, 0.9], 0));
    part(() => chain([[44, 20 + d], [34, 17 + d], [24, 19 + d], [18, 23 + d]], 2.6, 1.9, [0.4, 1.2]));
    part(() => ell(18, 24 + d, 2.8, 2.8, [0.1, 0.8]));
    part(() => box(40, 15 + d, 14, 5, [0.55, 1.2], 2));
    // 親指と手
    part(() => chain([[62, 8 + d], [56, 9 + d], [47, 12 + d]], 4.8, 3.4, [0.55, 1.05]));
    part(() => ell(45.5, 11 + d, 2.4, 1.8, 2), 1);
    line(55, 6 + d, 56.5, 11 + d, 0, 1);
    // 霧
    if (t >= 2 && t < 20) {
      const age = t - 2;
      for (let k = 0; k < 40; k++) {
        const spread = ((k * 37) % 40) / 40 - 0.5;
        const sp = 0.7 + ((k * 13) % 10) / 14;
        const dist = 3 + age * sp * 1.5 - (k % 5) * 1.3;
        if (dist < 2 || dist > 19 - (age > 12 ? (age - 12) * 2 : 0)) continue;
        const ang = 2.15 + spread * 1.35;
        glint(17 + Math.cos(ang) * dist, 26 + d + Math.sin(ang) * dist * 1.35, dist > 8 && k % 3 === 0 ? 1.8 : 1);
      }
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
return throat_spray_mono;
},
function(){
const painted_nails_mono = (() => {
  // ネイルした指先 1bit 12fps
  const N = 48, VX = 35, VY = 35.5, K = 2.08;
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
    const skin = [0.55, 1.1];
    part(() => poly([[20, 49], [50, 46], [48, 64], [23, 64]], skin));
    part(() => box(21, 58, 30, 7, (x, y) => ((x + y) % 5 < 1.4 ? 0.9 : 0.3), 2));
    line(22, 58.5, 49, 58.5, 2, 2);
    part(() => ell(33, 46, 17, 11, skin), 1.6);
    const lift = k => {
      const t = (f - k * 8 + N) % N;
      return t < 12 ? 3 * Math.sin(t / 12 * Math.PI) : 0;
    };
    const fingers = [[18, 21, 21, 44, 4.6], [28, 12, 29, 42, 5], [39, 9, 38, 42, 5], [49, 15, 45, 44, 4.8]];
    const tl = lift(4);
    part(() => seg(44, 54, 58, 39 - tl, 6, 4.4, skin));
    const nails = [];
    fingers.forEach((q, k) => {
      const up = lift(k);
      part(() => seg(q[0], q[1] - up + 3, q[2], q[3], q[4], q[4] + 0.6, skin));
      const mx = (q[0] + q[2]) / 2, my = (q[1] + q[3]) / 2 - up / 2;
      path([[mx - 3, my + 0.5], [mx, my + 1.3], [mx + 2.5, my + 0.5]], 0, 1);
      nails.push([q[0], q[1] - up + 3, 3.4, 6.2, k]);
    });
    nails.push([57.5, 40 - tl, 3, 4.6, 4]);
    nails.forEach(q => {
      const x = q[0], y = q[1], rx = q[2], ry = q[3], k = q[4];
      const shine = ((f * 2 - k * 7 + 96) % 48) - 6;
      part(() => ell(x, y, rx, ry, (i, j) => {
        const u = i - x - (-3 + shine * 0.5 - (j - y) * 0.4);
        if (u > -0.8 && u < 0.8) return 2;
        const nx = (i - x) / rx;
        if (j < y - ry + 3.5 + nx * nx * 2) return 0.85;
        return clamp(0.3 - nx * 0.18, 0.12, 0.5);
      }), 1.8);
      path([[x - rx + 0.6, y - ry + 4], [x, y - ry + 3.2], [x + rx - 0.6, y - ry + 4]], 0, 1);
      const gy = y + ry - 3;
      part(() => poly([[x, gy - 1.9], [x + 1.7, gy], [x, gy + 1.9], [x - 1.7, gy]], 2), 1);
      dot(x, gy, 0, 0.7);
    });
    [[9, 14, 0], [59, 10, 16], [8, 36, 32]].forEach(s => {
      const t = (f + s[2]) % 24;
      if (t < 12) spark(s[0], s[1], t < 3 || t > 8 ? 3 : 7);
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
return painted_nails_mono;
},
function(){
const bamboo_leaf_boat_mono = (() => {
  // 笹舟 1bit 12fps
  const N = 48, VX = 34.5, VY = 39, K = 2.06;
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
    const bob = 2 * Math.sin(ph * 2);
    const tilt = 0.07 * Math.sin(ph * 2 + 1.3);
    // 水面（横縞の網）
    // 水面は横に走る波の縞（外周の主線は付けない）
    ell(34, 45, 30, 17, (x, y) => {
      const wave = Math.sin(y * 1.55 + Math.sin(x * 0.3 + ph * 2) * 1.5);
      if (wave > 0.55 && Math.sin(x * 0.33 + y * 2.1 - ph * 2) > -0.35) return 2;
      return wave < -0.7 ? 0.12 : 0.4;
    });
    [0, 1].forEach(k => {
      const t = ((f + k * 24) % 48) / 48;
      arc(34, 45, 18 + t * 10, 8 + t * 7, 0.3, 2.84, 2, t < 0.6 ? 2 : 1);
    });
    ell(34, 48 + bob / 2, 24, 5, 0.1);
    const P = (x, y) => rot(x, y + bob, 34, 38, tilt);
    const poli = pts => pts.map(p => P(p[0], p[1]));
    part(() => chain(poli([[52, 38], [59, 29], [65, 17]]), 3.4, 0.6, [0.4, 0.95]));
    part(() => chain(poli([[13, 40], [7, 38], [3, 33]]), 2, 0.8, [0.3, 0.85]));
    part(() => poly(poli([[12, 36], [22, 31], [46, 31], [56, 36], [46, 40], [22, 40]]), 0.25));
    path(poli([[19, 33], [34, 32], [49, 33]]), 2, 1);
    path(poli([[18, 36], [34, 37], [50, 36]]), 0, 2);
    part(() => poly(poli([[8, 37], [20, 39], [34, 40], [48, 39], [60, 35], [54, 45], [44, 50], [32, 51], [19, 49], [11, 44]]), [0.5, 1.1]));
    path(poli([[10, 39], [21, 41], [34, 42], [48, 41], [58, 37]]), 2, 2);
    path(poli([[10, 40.2], [21, 42.2], [34, 43.2], [48, 42.2], [57, 38.5]]), 0, 1);
    path(poli([[12, 43], [22, 46], [34, 47], [46, 45], [55, 40]]), 0, 1);
    path(poli([[18, 48], [32, 49], [43, 48]]), 0, 1);
    [[[9, 38], [12, 27], [21, 24], [24, 31], [21, 42], [12, 42]], [[58, 38], [55, 26], [46, 23], [43, 31], [46, 42], [55, 42]]].forEach((q, k) => {
      part(() => poly(poli(q), [0.6, 1.15]));
      const X = x => (k ? 67 - x : x);
      path(poli([[X(13), 39], [X(15), 30], [X(20), 26]]), 0, 1);
      path(poli([[X(17), 39], [X(19), 32]]), 0, 2);
      path(poli([[X(21), 37], [X(22), 33]]), 0, 2);
    });
    for (let x = 12; x <= 56; x += 3) {
      const y = 50 + bob * 0.6 + Math.sin(x * 0.7 + ph * 4) * 0.8 - Math.pow((x - 34) / 11, 2);
      if ((x + f) % 6 < 3) glint(x, y, 1);
    }
    if (f % 24 < 12) spark(52, 56, f % 24 < 4 || f % 24 > 8 ? 3 : 6);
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
return bamboo_leaf_boat_mono;
},
function(){
const ice_maker_machine_mono = (() => {
  // 卓上製氷機 1bit 12fps
  const N = 48, VX = 34.5, VY = 35, K = 2.14;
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

  function bullet(x, y) {
    part(() => {
      box(x - 3, y, 7, 7, 2, 0);
      ell(x, y + 6, 3.4, 3.4, 2);
    }, 1.6);
    line(x + 1.5, y + 1, x + 1.5, y + 6, 0.55, 2);
  }
  function scene(f, ph) {
    part(() => { box(14, 61, 8, 4, 0.1, 0); box(47, 61, 8, 4, 0.1, 0); });
    part(() => box(8, 8, 53, 54, (x, y) => clamp(0.92 - (x - 8) / 80 - (y - 8) / 150 - (x > 56 ? 0.25 : 0), 0.2, 1), 4));
    part(() => box(8, 5, 53, 9, [0.6, 1.2], 3));
    line(16, 8, 52, 8, 0, 2);
    part(() => box(13, 16, 43, 31, 0, 2));
    box(15, 18, 39, 27, 0.14, 1);
    part(() => box(18, 19, 33, 4, [0.5, 1.1], 0), 1.4);
    [23, 34, 45].forEach((x, k) => {
      box(x - 1, 23, 3, 3, 0.8, 0);
      const tt = (f + k * 16) % 48;
      if (tt < 26) {
        const h = Math.min(9, 2 + Math.floor(tt / 3));
        part(() => { box(x - 3, 24, 7, Math.max(1, h - 3), 2, 0); ell(x, 24 + h - 3, 3.4, 3.2, 2); }, 1.4);
      } else if (tt < 34) {
        const d = tt - 26;
        bullet(x + (k - 1) * d * 0.3, 24 + Math.min(10, d * d * 0.35 + d));
      }
    });
    [[21, 37], [29, 39], [38, 38], [46, 36], [25, 33], [42, 33]].forEach((q, k) => {
      const j = (f + k * 8) % 48 < 3 ? -1 : 0;
      const a = [0.7, -0.5, 0.3, -0.8, 1.2, -1.1][k];
      part(() => seg(q[0] - Math.sin(a) * 2.6, q[1] + j - Math.cos(a) * 2.6 + 1, q[0] + Math.sin(a) * 2.6, q[1] + j + Math.cos(a) * 2.6 + 1, 2.8, 2.8, [0.65, 1.4]), 1.6);
    });
    for (let x = 17; x <= 52; x += 5) line(x, 40, x, 44, 2, 1);
    line(16, 39.5, 52, 39.5, 2, 2); line(16, 44, 52, 44, 2, 2);
    const sh = (f * 2) % 96;
    for (let y = 19; y < 38; y += 0.5) {
      const x = 20 + sh - (y - 19) / 2;
      if (x > 16 && x < 52 && y < 28) dot(x, y, 2, 0.6);
    }
    part(() => box(13, 50, 43, 9, 0.12, 2));
    [19, 25, 31].forEach((x, k) => {
      const on = Math.floor(f / 8) % 3 === k;
      ell(x, 54, 2.3, 2.3, 2);
      if (!on) dot(x, 54, 0, 3);
    });
    box(39, 52, 13, 5, 2, 0);
    for (let k = 0; k <= Math.min(4, Math.floor(f / 10)); k++) box(40 + k * 2.4, 53, 2, 3, 0, 0);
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
return ice_maker_machine_mono;
},
function(){
const box_stairs_mono = (() => {
  // 箱階段 1bit 12fps
  const N = 48, VX = 33.5, VY = 34.5, K = 2.2;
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
    const cols = [[5, 46], [19, 34], [33, 22], [47, 8]];
    const floor = 58;
    // 黒光りする木肌
    const wood = (x, y, X, Y) => {
      const gr = Math.sin(y * 1.7 + Math.sin(x * 0.45) * 2);
      return gr > 0.86 ? 0.5 : 0.12;
    };
    cols.forEach(q => {
      const x = q[0], top = q[1];
      part(() => box(x, top, 15, floor - top + 1, wood, 0));
      line(x + 13, top + 4, x + 13, floor - 2, 0.55, 1);
      part(() => box(x, top - 1, 15, 4, [0.55, 1.1], 0));
      line(x + 1, top, x + 7, top, 2, 2);
    });
    part(() => box(4, 59, 59, 4, 0.2, 0));
    line(5, 59.5, 61, 59.5, 0.8, 1);
    const cells = [[0, 49, 9], [1, 38, 9], [1, 49, 9], [2, 26, 10], [2, 38, 20], [3, 13, 11], [3, 26, 11], [3, 39, 19]];
    const order = [0, 2, 1, 4, 3, 7, 6, 5];
    const face = [0.3, 0.6];
    cells.forEach((c, k) => {
      const x = cols[c[0]][0] + 2, y = c[1], h = c[2] - 1;
      const t = (f - order.indexOf(k) * 6 + N) % N;
      const open = t < 4 ? t : t < 8 ? 4 : t < 12 ? 11 - t : 0;
      if (h > 14) {
        part(() => box(x, y, 11, h, face, 0), 1.6);
        if (open > 0) {
          box(x, y, 11, h, 0, 0);
          line(x + 1, y + 8, x + 9, y + 8, 2, 1);
          ell(x + 7, y + 5.8, 2, 2, [0.4, 1.2]);
          ell(x + 6, y + 14, 3, 3, 2);
          part(() => poly([[x, y], [x + 11 - open * 2, y + open], [x + 11 - open * 2, y + h + open * 0.6], [x, y + h]], [0.35, 0.75]), 1.6);
        }
        line(x + 2, y + 2, x + 2, y + h - 3, 0.85, 1);
        part(() => ell(x + 8 - open * 2, y + h / 2, 1.6, 2.4, 2), 1);
      } else {
        if (open > 0) {
          box(x, y, 11, h, 0, 0);
          part(() => poly([[x, y + 1], [x + 11, y + 1], [x + 10, y + open + 2], [x - 1, y + open + 2]], 0.8), 1.4);
          box(x + 1, y + 2, 8, Math.max(1, open - 1), 0, 0);
          if (open > 2) { ell(x + 3, y + open, 2, 1.4, 2); ell(x + 7.5, y + open, 1.4, 1.2, 0.7); }
        }
        const off = open ? 2 : 0;
        part(() => box(x - (open ? 1 : 0), y + open + off, 11 + (open ? 1 : 0), h - (open ? 1 : 0), face, 0), 1.6);
        const yy = y + open + off + Math.floor(h / 2);
        line(x + 1, y + open + off + 0.6, x + 9, y + open + off + 0.6, 0.85, 1);
        part(() => box(x + 3, yy - 1, 5, 3, 2, 1), 1);
        dot(x + 5, yy + 0.3, 0, 1.2);
      }
    });
    [5, 19, 33, 47].forEach(x => { dot(x + 1.5, 57.5, 2, 1); dot(x + 12.5, 57.5, 2, 1); });
    const t = f % 24;
    if (t < 10) spark(58, 10, t < 3 || t > 6 ? 3 : 6);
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
return box_stairs_mono;
}
]);
