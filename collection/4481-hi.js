window.pixelBatch("4481-hi",[
function(){
const ball_pit_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // ボールプール（60コマ）
  const tub = ramp("1c5880 2f86b8 5fc3e8 98e4fa e6fcff");
  const inner = ramp("123450 1d4f74 2a6c94 3c8cb4");
  const balls = [
    ramp("4a0a1c 99142c e32f3c ff6a5c ffd0c4 ffffff"),
    ramp("7a4a08 c28a10 ffcc32 ffe970 fffad0 ffffff"),
    ramp("0c3c28 19783c 32b852 70e070 e0ffd0 ffffff"),
    ramp("101c60 1b3f9c 2f70e0 5aa6ff d0eaff ffffff"),
  ];
  const sprites = balls.map((r) => bake(() => {
    ell(36, 36, 3.9, 3.9, (u, v, x, y) => {
      if ((u + 0.42) ** 2 + (v + 0.46) ** 2 < 0.045) return WHITE;
      const rim = u * 0.6 + v * 0.8 > 0.62 && u * u + v * v > 0.55 ? 0.18 : 0;
      return pick(r, light(u * 0.94, v * 0.94) * 0.86 + 0.02 + rim, x, y, 0.05);
    });
  }));
  const putBall = (c, x, y) => stamp(sprites[c], Math.round((x - 36) * Z), Math.round((y - 36) * Z));
  const back = bake(() => {
    ell(36, 39, 30.3, 14.3, (u, v, x, y) => pick(tub, 0.64 - u * 0.2 - v * 0.14 + (v < -0.82 ? 0.22 : 0), x, y));
    ell(36, 39, 25.4, 10.9, (u, v, x, y) => pick(inner, 0.4 + v * 0.42, x, y), C("#1c5880"));
  });
  const wall = bake(() => {
    shape(5.6, 38, 66.4, 65, (x, y) => {
      const q = ((x - 36) / 30.3) ** 2;
      if (q > 1) return false;
      const h = Math.sqrt(1 - q);
      return y >= 39 + 11.5 * h && y <= 50 + 14.5 * h;
    }, (lx, ly, x, y) => {
      const u = (lx - 36) / 30.3, h = Math.sqrt(Math.max(0, 1 - u * u));
      const k = (ly - 39 - 11.5 * h) / (11 + 3 * h);
      const stripe = k < 0.14 ? 0.24 : k > 0.86 ? -0.2 : 0;
      return pick(tub, 0.52 - u * 0.34 + (u > 0.86 ? 0.14 : 0) + stripe - k * 0.08, x, y);
    });
    for (let x = 12; x <= 60; x += 8) {
      const h = Math.sqrt(1 - ((x - 36) / 30.3) ** 2), y = 45 + 13 * h;
      poly([x, y - 2.8, x + 0.8, y - 0.8, x + 2.8, y, x + 0.8, y + 0.8, x, y + 2.8, x - 0.8, y + 0.8, x - 2.8, y, x - 0.8, y - 0.8], WHITE, C("#2f86b8"));
    }
  });
  const pile = [];
  let n = 0;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 9; col++) {
      const x = 14 + col * 5.6 + (row % 2) * 2.8, y = 32 + row * 4;
      if (((x - 36) / 24) ** 2 + ((y - 40) / 11) ** 2 > 1) continue;
      n++;
      pile.push([x, y, (n * 3 + row) % 4, n * 2.1]);
    }
  }
  return animate((t) => {
    stamp(back);
    for (const [x, y, c, ph] of pile) putBall(c, x, y + 1.4 * Math.sin((TAU * t) / 15 + ph));
    stamp(wall);
    outline();
    for (let i = 0; i < 9; i++) {
      const p = ((t + i * 7) % 30) / 30, spread = (i - 4) * 5.4;
      const x = 36 + spread * (0.45 + p * 0.55), y = 40 - Math.sin(p * Math.PI) * (20 + hash(i, 5) * 9);
      if (p > 0.06 && p < 0.94) putBall(i % 4, x, y);
      if (p > 0.1 && p < 0.34) { line(x - 1, y + 5, x - 1, y + 7.4, C("#5fc3e8")); line(x + 1.4, y + 4.6, x + 1.4, y + 6, C("#5fc3e8")); }
    }
  });
})();
return ball_pit_hi;
},
function(){
const floating_balloons_sky_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 気球舞う朝空（60コマ）
  const sky = ramp("8cc4f8 a8d6fe c8e6fc e2ecfa fbdfe8 ffc9d6 ffdcc4", 28);
  const hillFar = ramp("4c9460 70bc5a 9ad26a c8f08a", 14);
  const hillNear = ramp("1c6040 2f8a48 3fa04c 62bc54 9ce468", 16);
  const wicker = ramp("4a2410 7a3f1c b86c30 e09a4c ffd08a");
  const card = cardMask(6);
  const back = bake(() => {
    rr(6, 6, 60, 60, 6, (u, v, x, y) => pick(sky, (v + 1) / 2, x, y, 0.09));
    CLIP = card;
    for (let x = 6; x < 66; x += 0.44) {
      const h1 = 50 - 5 * Math.sin((x - 2) / 9);
      for (let y = h1; y < 66; y += 0.44) {
        const d = y - h1, px = PX(x), py = PX(y);
        set(px, py, pick(hillFar, d < 0.6 ? 0.96 : 0.66 - d * 0.035 + (noise(x * 0.9, y * 1.8) - 0.5) * 0.3 + 0.12 * Math.cos((x - 2) / 9), px, py));
      }
    }
    for (let y = 44; y < 66; y += 0.44) for (let x = 6; x < 66; x += 0.44) {
      const h2 = 57 - 4 * Math.sin((x + 17) / 7), d = y - h2, px = PX(x), py = PX(y);
      if (d >= 0) set(px, py, pick(hillNear, d < 0.6 ? 0.98 : 0.62 - d * 0.03 + (noise(x * 1.6, y * 2.4) - 0.5) * 0.34 + 0.14 * Math.cos((x + 17) / 7), px, py));
      else if (d > -0.5 && h2 < 50 - 5 * Math.sin((x - 2) / 9)) set(px, py, C("#2f8a48"));
    }
    for (const [x, y] of [[14, 55], [20, 61], [50, 62], [58, 54], [41, 63.6]]) {
      cap(x, y + 1, x, y + 4, 0.5, 0.5, C("#5a3a24"), 0);
      ell(x, y, 2.6, 3.2, (u, v, px, py) => pick(hillNear, light(u, v) * 0.66 + (fbm(px * 0.4, py * 0.4) - 0.5) * 0.4, px, py), C("#154030"));
    }
    // 花
    for (let i = 0; i < 26; i++) dot(8 + hash(i, 1) * 56, 59 + hash(i, 2) * 6, C(["#ffffff", "#ffe86a", "#ff9cc0"][i % 3]), 2, 1);
    CLIP = null;
  });
  const cloud = bake(() => {
    const puffs = [[20, 20, 3], [25, 19, 4.4], [30, 20, 3.2], [23, 21, 3]];
    for (const [x, y, r] of puffs) ell(x, y, r, r * 0.86, (u, v, px, py, lx, ly) => (ly > 21.6 ? 0 : pick(sky, 0.2, px, py)), 0);
    for (const [x, y, r] of puffs) ell(x, y, r, r * 0.86, (u, v, px, py, lx, ly) => (ly > 21.6 ? 0 : ly > 20.6 ? C("#e4dcf4") : v > 0.1 && u > -0.2 ? C("#f4f0fc") : WHITE), 0);
  });
  function balloon(x, y, r, a, b) {
    return bake(() => {
      const half = (j) => (j <= y ? Math.sqrt(Math.max(0, r * r - (j - y) ** 2)) : r * Math.max(0.28, Math.sqrt(Math.max(0, 1 - ((j - y) / (r * 1.62)) ** 2))));
      const by = y + r * 1.4 + 2.6;
      line(x - r * 0.26, by - 3.4, x - r * 0.34, by, C("#6a3a24"));
      line(x + r * 0.26, by - 3.4, x + r * 0.34, by, C("#6a3a24"));
      line(x, by - 3, x, by, C("#6a3a24"));
      shape(x - r, y - r, x + r, y + r * 1.4, (i, j) => j >= y - r && j <= y + r * 1.4 && Math.abs(i - x) <= half(j), (i, j, px, py) => {
        const w = half(j) || 1, u = clamp((i - x) / w, -1, 1), g = (Math.asin(u) / Math.PI + 0.5) * 5, band = Math.floor(g);
        const v = clamp((j - y) / r, -1, 1);
        const lv = light(u * 0.9, v * 0.6) * 0.9 + 0.06 - (g - band < 0.1 ? 0.14 : 0) - (j > y + r * 1.25 ? 0.14 : 0);
        return pick(band % 2 ? b : a, lv, px, py);
      });
      rr(x - r * 0.3, y + r * 1.34, r * 0.6 + 1, 1.2, 0.4, C("#6a3a24"));
      const bw = Math.max(4.4, r * 0.62);
      rr(x - bw / 2 + 0.5, by, bw, bw * 0.74, 1, (u, v, px, py) => pick(wicker, 0.6 - u * 0.26 - v * 0.1 + ((px >> 1) + (py >> 1)) % 2 * 0.18 - 0.1, px, py));
      rr(x - bw / 2 + 0.2, by - 0.4, bw + 0.6, 1.1, 0.4, C("#e09a4c"));
    });
  }
  const balloons = [
    [balloon(53, 17, 6, ramp("8a5a08 c28a10 ffcc32 ffe870 fffbd0"), ramp("8880a8 b8b0c8 e8e4f8 f8f6ff ffffff")), 2, 3],
    [balloon(17, 33, 5, ramp("0c4028 19783c 38c070 90eeb0 e0ffe8"), ramp("8a5a08 c28a10 ffd84a fff090 fffbe0")), 4, 3],
    [balloon(31, 22, 11, ramp("4a0a20 99142c ee3f4c ff8a7c ffd8cc"), ramp("9a7040 d8a860 ffe8b0 fff8e0 ffffff")), 0, 4],
    [balloon(52, 41, 4, ramp("24125c 4a2a9c 7c54e0 b498ff e8dcff"), ramp("1c5880 2f86b8 6fd0ee b0ecff f0fcff")), 3.6, 2],
  ];
  return animate((t) => {
    stamp(back);
    CLIP = card;
    for (const [bx, by] of [[10, 17], [44, 34], [30, 9]]) {
      const x = (bx + t) % 60;
      for (const wrap of [0, -60]) stamp(cloud, Math.round((6 + x + wrap - 25) * Z), Math.round((by - 20) * Z));
    }
    for (const [L, ph, amp] of balloons) stamp(L, 0, Math.round(amp * Math.sin((TAU * t) / 60 + ph) * Z));
    CLIP = null;
    outline();
  });
})();
return floating_balloons_sky_hi;
},
function(){
const rainy_window_city_crossing_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 雨の交差点夜景（60コマ）
  const night = ramp("10102c 161535 1c1c42 242552 343066 4a3c78", 18);
  const road = ramp("0c0e22 141830 1c2240 2a3258", 14);
  const card = cardMask(4);
  const towers = [[6, 14, 11, "#2e3363"], [17, 21, 9, "#232750"], [26, 10, 13, "#323a70"], [39, 18, 10, "#262b58"], [49, 12, 17, "#30366a"]];
  const back = bake(() => {
    rr(6, 6, 60, 60, 4, (u, v, x, y) => pick(night, clamp((v + 1) * 1.6), x, y, 0.12));
    CLIP = card;
    towers.forEach(([x, y, w, c], k) => {
      const wall = C(c), lit = C("#5a62a0");
      rr(x, y, w, 41 - y, 0, (u, v, px, py) => (u < -1 + 2.4 / w ? C("#454c88") : mix(wall, C("#3c2c60"), clamp(v * 0.8 - 0.1) + (B4[(py & 3) * 4 + (px & 3)] / 16 - 0.5) * 0.08)), C("#141430"));
      line(x, y, x + w - 1, y, lit);
      for (let j = y + 3; j < 36; j += 4) for (let i = x + 2; i < x + w - 2; i += 3.6) {
        const v = hash(i * 7 + j, k + 3);
        const col = v > 0.62 ? "#ffd66a" : v > 0.45 ? "#74e0ff" : "#171a3a";
        rr(i, j, 2.2, 2.4, 0, C(col), 0);
        if (v > 0.45) { dot(i - 0.4, j - 0.4, C(v > 0.62 ? "#fff4c0" : "#d8f8ff"), 2, 2); line(i - 0.5, j + 0.8, i + 1.5, j + 0.8, wall); }
      }
    });
    line(32, 6.4, 32, 10, C("#5a62a0"));
    rr(6, 40, 60, 26, 0, (u, v, x, y) => pick(road, 0.2 + (v + 1) * 0.3 + (noise(x * 0.12, y * 0.8) - 0.5) * 0.5, x, y), 0);
    line(6, 40, 65, 40, C("#7a82b8"), 2);
    // 横断歩道
    for (let i = 0; i < 6; i += 2) {
      const y = 46 + i * 3.4, w = 7 + i;
      for (let x = 12; x < 62; x += 14) {
        const cx = x + (x - 36) * i * 0.09;
        poly([cx - w / 2 + 1, y, cx + w / 2 + 0.4, y, cx + w / 2 - 1, y + 2.2, cx - w / 2 - 0.4, y + 2.2], (u, v, px, py) => (v < -0.4 ? C("#d4dcf4") : hash(px >> 1, py) > 0.82 ? C("#6a749c") : C("#9aa4cc")), 0);
      }
    }
    // 信号の柱
    rr(8, 14, 2.6, 27, 1, C("#4a4e70"));
    line(8.2, 23, 8.2, 39, C("#8a90b8"));
    rr(6.4, 11.6, 7, 11, 1.4, C("#14121f"), C("#5a5e84"));
    CLIP = null;
  });
  const person = (u, coat) => bake(() => {
    const c = ramp(u), k = ramp(coat);
    for (const d of [-1, 1]) cap(36 + d * 1.7, 48, 36 + d * 2, 51.4, 1, 1, C("#141226"), INK);
    rr(32.6, 38, 7.4, 11, 3, (a, b, x, y) => pick(k, 0.5 - a * 0.36 - b * 0.16 + (a < -0.55 ? 0.3 : 0), x, y));
    line(36, 41, 36, 48, k[3]);
    ell(36, 36, 2.8, 2.8, ball(ramp("14101f 2a2038 4a3a5c 8a78a0"), 0.04));
    line(39.2, 40, 39.2, 32, C("#c8cee8"), 2);
    ell(39.4, 40.4, 1.2, 1.2, C("#f0b490"));
    // 傘
    const scallop = (x) => 33.2 + 1.2 * Math.abs(Math.sin(((x - 28.6) / 4.2) * Math.PI));
    shape(28.4, 25.6, 45.6, 34.6, (x, y) => ((x - 37) / 8.6) ** 2 + ((y - 33.2) / 7.4) ** 2 <= 1 && y <= scallop(x), (lx, ly, x, y) => {
      const a = Math.atan2(ly - 25.8, lx - 37), seg = Math.floor(a * 3.4);
      const v = light((lx - 37) / 9, (ly - 33.2) / 8) * 0.8 + (seg % 2 ? 0.12 : -0.02) + 0.04;
      return pick(c, v, x, y);
    });
    line(37, 24, 37, 26, C("#c8cee8"), 2);
    dot(32.4, 28.4, WHITE, 3, 2);
  });
  const p1 = person("4a0a20 99142c e32f4c ff6a7c ffc2ce", "1c2048 303860 454a78 7c82b4 c0c8f0");
  const p2 = person("0c2458 1b4f9c 2f88e0 5abcff d0f0ff", "181c36 2a3050 3c4068 6c74a8 b0b8e8");
  return animate((t) => {
    stamp(back);
    CLIP = card;
    const blink = Math.floor(t / 15) % 2;
    rr(28, 24, 9.4, 5.4, 1, C("#e8366a"), C("#5a1436"));
    rr(29.2, 25.2, 7, 3, 0.4, C(blink ? "#ffd0e0" : "#ff7aa0"), 0);
    for (let i = 0; i < 3; i++) rr(30 + i * 2.1, 26, 1.2, 1.4, 0, C("#c02858"), 0);
    rr(52, 20, 5.4, 11.4, 1, C("#2a8ae8"), C("#0c3c70"));
    rr(53.2, 21.2, 3, 9, 0.4, C(blink ? "#8ff0ff" : "#d8fbff"), 0);
    for (let i = 0; i < 3; i++) rr(54, 22 + i * 3, 1.4, 1.6, 0, C("#2a8ae8"), 0);
    const red = t < 30;
    ell(9.9, 14.8, 2, 2, C(red ? "#ff3f50" : "#5a2030"), C("#08060e"));
    ell(9.9, 19.6, 2, 2, C(red ? "#1e4a54" : "#40f0d0"), C("#08060e"));
    dot(9, red ? 13.8 : 18.6, WHITE, 2);
    // 路面の反射
    for (const [lx, c] of [[11, "#ff4a5a"], [22, "#ffc84a"], [32, "#ff5a94"], [44, "#46d8ff"], [54, "#3a9cff"], [61, "#ff4a5a"]]) {
      const col = C(c), soft = mix(col, C("#1c2240"), 0.45), far = C("#56407c");
      for (let k = 0, y = 41; y < 65; k++, y += 0.44) {
        const py = PX(y);
        if ((py + lx) % 5 < 2) continue;
        const wob = Math.sin(y * 0.9 + (TAU * t) / 12 + lx) * 1.1 + (hash(py, lx) - 0.5);
        const w = Math.round((2 + Math.sin(y * 2.3 + lx)) * 1.5), px = PX(lx + wob) - (w >> 1);
        for (let i = 0; i < w; i++) set(px + i, py, y < 48 ? (i && i < w - 1 ? col : soft) : y < 56 ? soft : far);
      }
    }
    const sway = Math.floor(t / 6) % 2, m = 3 * Math.sin((TAU * t) / 60);
    stamp(p1, Math.round((20 + m - 36) * Z), Math.round((45 - sway - 36) * Z));
    stamp(p2, Math.round((46 - m - 36) * Z), Math.round((46 + sway - 36) * Z));
    // 波紋
    for (let i = 0; i < 5; i++) {
      const p = (t + i * 6) % 15, x = [13, 34, 58, 27, 49][i], y = [60, 56, 57, 63.4, 63][i], r = 1 + p * 0.4;
      if (p < 12) for (let a = 0; a < 80; a++) dot(x + Math.cos((a / 80) * TAU) * r, y + Math.sin((a / 80) * TAU) * r * 0.4, C(p < 6 ? "#b8d8fc" : "#6a86c0"));
    }
    // 雨
    for (let i = 0; i < 52; i++) {
      const y = 6 + ((hash(i, 1) * 60 + t * 4) % 60);
      const x = 6 + ((hash(i, 2) * 60 - (y - 6) * 0.3 + 60) % 60);
      line(x, y, x - 0.7, y + 2.2, C(i % 3 ? "#7f9ad0" : "#566ca4"));
      dot(x - 0.75, y + 2.4, C("#cfe4ff"));
    }
    CLIP = null;
    outline();
  });
})();
return rainy_window_city_crossing_hi;
},
function(){
const moon_pampas_field_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 名月とすすき野（60コマ）
  const sky = ramp("10123a 141640 1d2158 293070 3a4288 565698 7a6ca4", 26);
  const moonR = ramp("e88c18 f0a828 ffc838 ffd646 ffec7a fffbd0 ffffee", 24);
  const hill = ramp("141a40 1c2250 252a5e 343a78 5a64a8", 14);
  const card = cardMask(6);
  const mx = 39, my = 24;
  const back = bake(() => {
    rr(6, 6, 60, 60, 6, (u, v, x, y) => {
      const d = Math.hypot((x + 0.5) / Z - 0.5 - mx, (y + 0.5) / Z - 0.5 - my);
      return pick(sky, (v + 1) * 0.42 + Math.max(0, 1 - (d - 14) / 8) * 0.4, x, y, 0.09);
    });
    CLIP = card;
    ell(mx, my, 14.6, 14.6, (u, v, x, y) => {
      const d = u * u + v * v;
      let k = 0.76 - u * 0.2 - v * 0.26 + (fbm(x * 0.14 + 3, y * 0.14) - 0.5) * 0.24;
      if (d > 0.82 && u * 0.6 + v * 0.8 > 0.2) k -= 0.24;
      return pick(moonR, k, x, y);
    }, C("#b07860"));
    for (const [x, y, rx, ry] of [[34, 19, 3.3, 2.3], [44.4, 27, 4.4, 3.3], [37, 31.4, 2.3, 1.8], [46, 17.6, 2.2, 1.7], [31.6, 26, 1.4, 1.2], [40, 13.6, 1.2, 0.9]]) {
      ell(x, y, rx, ry, (u, v, px, py) => pick(moonR, (u * 0.6 + v * 0.8 > 0.3 ? 0.52 : 0.34) + (noise(px * 0.3, py * 0.3) - 0.5) * 0.16, px, py), 0);
    }
    CLIP = null;
  });
  const land = bake(() => {
    CLIP = card;
    const ridge = (x) => 45 - 9 * Math.max(0, 1 - Math.abs(x - 17) / 20) - 7 * Math.max(0, 1 - Math.abs(x - 54) / 18) + (noise(x * 0.7, 3) - 0.5) * 1.4;
    shape(6, 30, 66, 66, (x, y) => x >= 5.5 && x <= 65.5 && y >= ridge(x) && y <= 65.5, (lx, ly, x, y) => {
      const d = ly - ridge(lx);
      let v = d < 0.6 ? 0.95 : 0.55 - d * 0.02 + (fbm(x * 0.16, y * 0.1) - 0.5) * 0.3;
      if (ly > 52) v = 0.14 + (noise(x * 0.5, y * 0.2) - 0.5) * 0.34;
      return pick(hill, v, x, y);
    }, 0);
    CLIP = null;
  });
  const cloud = bake(() => {
    for (const [ox, oy, rx, ry] of [[0, 0, 9, 2.8], [7, -2, 7, 3], [-8, 2, 7, 2], [16, 1, 5, 2]]) {
      ell(30 + ox, 29 + oy, rx, ry, (u, v, x, y) => pick(sky, v < -0.55 ? 1 : v < 0 ? 0.88 : v < 0.55 ? 0.72 : 0.56, x, y, 0.16), 0);
    }
  });
  const stalks = [];
  for (let i = 0; i < 15; i++) stalks.push([8 + i * 4 + hash(i, 4) * 3 - 1, 13 + hash(i, 8) * 11 + (i < 4 || i > 10 ? 4 : 0)]);
  return animate((t) => {
    stamp(back);
    CLIP = card;
    for (let i = 0; i < 18; i++) {
      const x = 8 + hash(i, 11) * 56, y = 8 + hash(i, 12) * 28;
      if (Math.hypot(x - mx, y - my) < 17) continue;
      const on = (t + i * 5) % 20 < 10;
      dot(x, y, on ? WHITE : C("#8c92d0"), 2);
      if (on && i % 4 === 0) spark(x, y, C("#a8b0f0"), 3);
    }
    const cx = (t + 14) % 60;
    for (const wrap of [-60, 0, 60]) stamp(cloud, Math.round((6 + cx + wrap - 30) * Z));
    stamp(land);
    stalks.forEach(([bx, h], i) => {
      const sw = 3 * Math.sin((TAU * t) / 30 - i * 0.55);
      let px = bx, py = 66;
      const stem = C(i % 2 ? "#8a8a70" : "#b0a878");
      for (let k = 1; k <= 10; k++) {
        const q = k / 10, x = bx + sw * q * q, y = 66 - h * q;
        line(px, py, x, y, stem, k < 5 ? 2 : 1);
        px = x; py = y;
      }
      // 細い葉
      if (i % 2 === 0) {
        line(bx, 64, bx - 2.4 + sw * 0.2, 58.6, C("#70806a"));
        line(bx - 2.4 + sw * 0.2, 58.6, bx - 4.4 + sw * 0.3, 57.4, C("#56665c"));
      }
      // 銀の穂（細い毛を重ねる）
      for (let k = 0; k <= 8; k++) {
        const x = px + k * 0.55 + sw * k * 0.06, y = py - 3 + k * k * 0.1;
        if (k) line(px + (k - 1) * 0.55 + sw * (k - 1) * 0.06, py - 3 + (k - 1) * (k - 1) * 0.1, x, y, C("#dcdcf0"), 2);
        const len = 1.2 + 1.3 * Math.sin((k / 8) * Math.PI);
        line(x, y, x + len, y + len * 0.9, C("#9c9cc0"));
        line(x, y, x + len * 0.5 + 0.6, y - len * 0.5, C("#ffffff"));
        line(x, y, x - 0.2, y + len, C("#c4c4e0"));
      }
    });
    for (let i = 0; i < 40; i++) {
      const x = 7 + i * 1.5, sw = Math.sin((TAU * t) / 30 - i * 0.22);
      line(x, 66, x + sw * 0.8 + hash(i, 2) - 0.5, 60.5 + hash(i, 6) * 4, C(i % 3 ? "#2c3a50" : "#44586a"));
    }
    CLIP = null;
    outline();
  });
})();
return moon_pampas_field_hi;
},
function(){
const speed_arrow_floor_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 加速の矢印床（60コマ）
  const metal = ramp("14121f 2e2c42 47455f 66648a 9c9ac0 dcdcf4");
  const dark = ramp("100e1a 1c1a2a 292739 35334a 47455f");
  const arrows = [
    [ramp("1c4018 24501c 3c7a22 569c2a 86c43c b0e468"), C("#251728")],
    [ramp("24501c 3f8a1a 7ccc22 aaf040 e0ff90 f8ffd0"), C("#251728")],
    [ramp("4c9410 7fd81c c8ff3a eaff8a fbffd8 ffffff"), C("#3a6c14")],
  ];
  const floor = bake(() => {
    poly([7, 57, 65, 57, 65, 65, 7, 65], (u, v, x, y) => pick(dark, (v < -0.65 ? 0.98 : 0.5 - v * 0.36) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.2, x, y));
    poly([19, 8, 53, 8, 65, 57, 7, 57], (u, v, x, y) => pick(metal, 0.42 - u * 0.14 - v * 0.05 + (noise(x * 0.07, y * 0.8) - 0.5) * 0.16 + (Math.abs(u + v * 0.8 + 0.5) < 0.12 ? 0.14 : 0), x, y));
    poly([22, 11, 50, 11, 61, 54, 11, 54], (u, v, x, y) => {
      // 滑り止めの刻み
      const a = (x + y) % 12, b = (x - y + 660) % 12, cell = ((Math.floor((x + y) / 12) + Math.floor((x - y + 660) / 12)) & 1);
      const groove = cell ? a === 5 && b > 2 && b < 9 : b === 5 && a > 2 && a < 9;
      const under = cell ? a === 6 && b > 2 && b < 9 : b === 6 && a > 2 && a < 9;
      return pick(dark, (groove ? 0.96 : under ? 0.06 : 0.5) - v * 0.14 + (hash(x, y) - 0.5) * 0.08, x, y, 0.03);
    }, C("#0c0a14"));
    for (const [x, y] of [[20.6, 10.6], [51.4, 10.6], [11, 53], [61, 53]]) {
      ell(x, y, 1.5, 1.3, ball(metal, 0.24), C("#14121f"));
      line(x - 0.6, y + 0.3, x + 0.6, y - 0.3, C("#47455f"));
    }
    line(19.6, 8.4, 52.4, 8.4, C("#b8b6dc"));
    line(7.6, 57.6, 64.4, 57.6, C("#8c8ab0"));
  });
  return animate((t) => {
    stamp(floor);
    const phase = Math.floor(t / 5) % 4;
    [[43, 13], [30, 11], [17, 9]].forEach(([y, w], i) => {
      const lv = phase === i ? 2 : (phase + 3) % 4 === i ? 1 : 0;
      const [r, edge] = arrows[lv], hh = 10 - i;
      const pts = [36, y - hh, 36 + w + 2.4, y + 1, 36 + w - 2, y + 6, 36, y - 2.2, 36 - w + 2, y + 6, 36 - w - 2.4, y + 1];
      if (lv === 2) {
        // 発光のにじみ
        const halo = C("#3f8a1a");
        shape(36 - w - 5, y - hh - 3, 36 + w + 5, y + 9, (px, py) => !inPoly(pts, px, py) && (inPoly(pts, px - 1.6, py) || inPoly(pts, px + 1.6, py) || inPoly(pts, px, py - 1.6) || inPoly(pts, px, py + 1.6)), (lx, ly, x, py) => ((x + py) % 2 ? halo : 0), 0);
      }
      poly(pts, (u, v, x, py, lx, ly) => {
        const d = Math.abs(lx - 36), top = y - hh + d * ((hh + 1) / (w + 2.4)), k = ly - top;
        return pick(r, k < 1 ? 0.88 : k < 2.2 ? 0.66 : k > 6.6 ? 0.22 : 0.46 - u * 0.08 + (x % 4 === 0 ? -0.06 : 0), x, py);
      }, edge);
    });
    for (let k = 0; k < 5; k++) {
      const x = 11 + k * 12, on = (Math.floor(t / 5) - k + 60) % 4 === 0;
      rr(x, 60, 7, 2.6, 0.8, (u, v, px, py) => pick(arrows[on ? 2 : 0][0], 0.6 - v * 0.3, px, py), C("#0c0a14"));
    }
    outline();
    for (let i = 0; i < 8; i++) {
      const p = ((t + i * 10) % 20) / 20, s = i % 2 ? 1 : -1;
      const x = 36 + s * (13 + hash(i, 4) * 9), y = 52 - p * 38;
      line(x, y, x, y + 2, C(p < 0.5 ? "#c8ff3a" : "#7ccc22"), 2);
      line(x, y + 2.4, x, y + 4.4, C("#3c7a22"));
    }
  });
})();
return speed_arrow_floor_hi;
},
function(){
const karst_pinnacles_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 石灰岩の尖塔群（60コマ）
  const soil = ramp("2a1c2c 3a2c38 6c5250 8c6c60 b09080");
  const green = ramp("0e3428 1f6438 3c9444 62bc50 a8e470 dcff9c");
  const rock = ramp("34364e 5c6080 787c98 989cb4 ccd0da e8eae8 fffffa");
  const spikes = [[23, 44, 6, 26], [46, 43, 6, 30], [35, 45, 8, 39], [14, 50, 5, 20], [57, 50, 5, 23], [27, 54, 6, 24], [47, 55, 7, 21], [37, 58, 5, 16], [18, 57, 4, 11], [56, 58, 4, 10]];
  const ground = bake(() => {
    ell(36, 53, 30.3, 12.3, (u, v, x, y) => pick(soil, 0.56 - u * 0.3 + (fbm(x * 0.14, y * 0.4) - 0.5) * 0.5 + (Math.floor(y / 5) % 2 ? 0.07 : -0.04), x, y));
    ell(36, 49, 30.3, 11.3, (u, v, x, y) => pick(green, 0.52 - u * 0.14 + (fbm(x * 0.24, y * 0.4) - 0.5) * 0.6, x, y));
    for (let i = 0; i < 130; i++) {
      const x = 36 + (hash(i, 1) - 0.5) * 54, y = 49 + (hash(i, 2) - 0.5) * 18;
      if (((x - 36) / 29) ** 2 + ((y - 49) / 10) ** 2 < 1) { dot(x, y, green[i % 2 ? 6 : 16], 2, 1); dot(x, y - 0.4, green[i % 2 ? 10 : 18]); }
    }
  });
  const parts = spikes.map(([x, y, w, h], i) => {
    const tip = y - h;
    const pts = [x - w, y, x - w * 0.75, y - h * 0.34, x - w * 0.42, y - h * 0.46, x - w * 0.36, y - h * 0.72, x, tip,
      x + w * 0.3, y - h * 0.66, x + w * 0.5, y - h * 0.58, x + w * 0.66, y - h * 0.26, x + w, y, x + w * 0.2, y + 2];
    const body = bake(() => {
      poly(pts, (u, v, px, py, lx, ly) => {
        const ridge = x + w * 0.2 * clamp((ly - tip) / h) + (noise(i, ly * 0.45) - 0.5) * 1.8;
        const lit = lx < ridge;
        const flute = noise(lx * 1.5 + i * 7, ly * 0.16) - 0.5;
        let k = (lit ? 0.76 : 0.38) + flute * 0.5 - v * 0.08 + (fbm(px * 0.2, py * 0.2) - 0.5) * 0.22;
        if (lit && ridge - lx < 0.8) k += 0.18;
        if (noise(px * 0.06 + i, py * 0.34) > 0.78) k -= 0.14;
        return pick(rock, k, px, py);
      });
      line(x, tip + 2, x + w * 0.2, y - h * 0.4, rock[5]);
      line(x + w * 0.2, y - h * 0.4, x + w * 0.05, y - 2, rock[4]);
      line(x - w * 0.5, y - h * 0.25, x - w * 0.4, y - 3, rock[5]);
      line(x + w * 0.5, y - h * 0.5, x + w * 0.56, y - h * 0.14, rock[3]);
      // 岩の割れ目の草
      if (h > 20) ell(x + w * 0.4, y - h * 0.3, 1.4, 0.9, ball(green, 0.05, 0.5), 0);
    });
    const shrubs = bake(() => {
      for (let k = -1; k <= 1; k++) ell(x + k * w * 0.7, y + 1 + (k ? 0 : 1), 2.8, 2.2, ball(green, 0.02, 0.7), C("#1d4830"));
    });
    return { body, shrubs };
  });
  return animate((t) => {
    stamp(ground);
    const step = Math.floor(t / 4) % 15;
    spikes.forEach(([x, y, w, h], i) => {
      const tip = y - h;
      stamp(parts[i].body);
      if (step === i) {
        line(x - 0.6, tip + 1, x - w * 0.3, y - h * 0.68, WHITE, 3);
        line(x - w * 0.36, y - h * 0.7, x - w * 0.42, y - h * 0.46, WHITE, 2);
        line(x - w * 0.42, y - h * 0.46, x - w * 0.8, y - h * 0.2, C("#fff8c0"), 3);
        spark(x, tip + 1, C("#fff0a0"), 5);
      }
      stamp(parts[i].shrubs);
    });
    // 流れる雲の影
    const sx = -22 + t * 2, shade = C("#1c2054");
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (!data[i]) continue;
      const d = (x + y * 0.4) / Z - sx + Math.sin(y * 0.09) * 1.5;
      if (d > 0 && d < 17 && ((d > 2 && d < 15) || (x + y) % 2)) data[i] = mix(data[i], shade, 0.36);
    }
    outline();
  });
})();
return karst_pinnacles_hi;
},
function(){
const bouncy_mushroom_pad_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 跳ねるキノコ足場（60コマ）
  const green = ramp("0e3428 1f6438 3c9444 62bc50 a8e470 dcff9c");
  const stem = ramp("7a5a68 b89a9c dcc0b4 f0dcc8 fff0de ffffff");
  const gill = ramp("4c3064 7a5a90 a484b8 c8a8d0 e4cce8 fff0ff");
  const capR = ramp("1c1058 35248c 4a38b0 5a48d0 8674f4 a89cff d0c8ff f0ecff");
  const spotR = ramp("8c84c8 c4c0ec e4e4ff f4f4ff ffffff");
  const base0 = bake(() => {
    ell(36, 62, 20.4, 4.4, ball(green, -0.02, 0.6));
    for (let i = 0; i < 46; i++) {
      const x = 18 + hash(i, 1) * 36, y = 60 + hash(i, 2) * 4.6;
      line(x, y, x + (hash(i, 3) - 0.5) * 1.6, y - 1.8, green[i % 2 ? 16 : 8]);
    }
  });
  return animate((t) => {
    const q = (t % 30) / 30;
    const sq = q < 0.3 ? Math.sin((q / 0.3) * Math.PI) : -0.45 * Math.sin(((q - 0.3) / 0.7) * TAU) * (1 - (q - 0.3) / 0.7);
    const top = sq * 8, base = 39 + top, rx = 28 + sq * 3, ry = 21 - sq * 6;
    stamp(base0);
    // 柄
    const mid = 53 + top * 0.4;
    poly([28, base, 44, base, 46 + sq * 3, mid, 48 + sq, 63, 24 - sq, 63, 26 - sq * 3, mid], (u, v, x, y, lx, ly) => {
      const fiber = noise(lx * 1.9 - u * 3, ly * 0.2) - 0.5;
      return pick(stem, 0.7 - u * u * 0.22 - u * 0.24 + fiber * 0.22 - (ly < base + 8 ? (base + 8 - ly) * 0.05 : 0), x, y);
    });
    // ひだ
    ell(36, base, rx - 3, 6.2, (u, v, x, y) => {
      const a = Math.atan2(v + 0.7, u);
      return pick(gill, 0.5 + 0.3 * Math.sin(a * 46) - u * 0.14 + v * 0.1, x, y);
    });
    // 傘
    const under = (u) => base + 2.2 * Math.sqrt(Math.max(0, 1 - u * u));
    const over = (u) => base - ry * Math.pow(Math.max(0, 1 - u * u), 0.55);
    const inCap = (x, y) => { const u = (x - 36) / rx; return Math.abs(u) <= 1 && y <= under(u) && y >= over(u); };
    shape(36 - rx, base - ry, 36 + rx, base + 3, inCap, (lx, ly, x, y) => {
      const u = (lx - 36) / rx, v = clamp((ly - base) / ry, -1, 0);
      let k = light(u * 0.92, v * 0.9) * 0.82 + (fbm(lx * 0.55, (ly - base) * (21 / ry) * 0.55) - 0.5) * 0.18;
      if (ly > under(u) - 1.6) k += 0.2;
      else if (ly > under(u) - 3) k -= 0.14;
      const hl = ((u + 0.46) / 0.24) ** 2 + ((v + 0.68) / 0.13) ** 2;
      if (hl < 1) k += 0.3 * (1 - hl);
      return pick(capR, k, x, y);
    });
    const spots = [[-14, 0.52, 4.5, 3], [2, 0.76, 6, 3.4], [17, 0.46, 4.2, 3.1], [-4, 0.3, 3.1, 2.1], [-23, 0.18, 2.6, 2.1], [10, 0.14, 3.3, 2.1], [24, 0.14, 2.1, 1.7], [-13, 0.1, 2.1, 1.5], [-9, 0.82, 1.4, 1], [13, 0.72, 1.3, 1]];
    for (const [dx, h, a, b] of spots) {
      const cx = 36 + dx, cy = base - ry * h, by = b * (1 - sq * 0.2);
      shape(cx - a, cy - by, cx + a, cy + by, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / by) ** 2 <= 1 && inCap(x, y), (lx, ly, x, y) => {
        const u = (lx - cx) / a, v = (ly - cy) / by;
        return pick(spotR, 0.76 - u * 0.2 - v * 0.3 - (dx > 8 ? 0.14 : 0), x, y);
      }, C("#3c2c9c"));
    }
    // 顔
    const fy = base + 10;
    for (const x of [31.5, 40.5]) {
      if (sq > 0.55) { line(x - 1.4, fy, x + 1, fy + 1.4, INK, 2); line(x + 1, fy + 1.4, x - 1.4, fy + 2.8, INK, 2); }
      else { ell(x, fy + 1.4, 1.2, 2.2, INK, 0); dot(x - 0.7, fy, WHITE, 2); }
    }
    for (const x of [28.6, 43.4]) ell(x, base + 15.4, 2, 1.3, (u, v, px, py) => ((px + py) % 2 || u * u + v * v < 0.4 ? C("#ff9c9c") : 0), 0);
    ell(36, base + 15.6, 1.8, 1.3, C("#8a3044"), C("#5a1c2c"));
    outline();
    for (let i = 0; i < 9; i++) {
      const p = ((t + i * 13) % 30) / 30;
      const x = 36 + (i - 4) * 6.6 + Math.sin(p * TAU + i) * 2;
      const y = 30 - p * 20 + hash(i, 7) * 7 - Math.max(0, 1 - Math.abs(i - 4) / 3) * 5;
      if (p < 0.8) spark(x, Math.max(7, y), C(i % 2 ? "#5ce8d8" : "#c89cff"), p > 0.2 && p < 0.5 ? 6 : 3);
    }
  });
})();
return bouncy_mushroom_pad_hi;
},
function(){
const business_card_holder_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 名刺入れ（60コマ）
  const navy = ramp("0c1038 141a4a 26347c 3c50a8 5a70c4 8294e0 c0ccfc");
  const lining = ramp("181c4c 20265c 3a4a8c 4a5ca0 6478bc a0b0e8");
  const paper = ramp("8c90b4 b0b4d0 dfe2f2 f4f4fa ffffff");
  const gold = ramp("5c3808 8a5a10 e0a828 ffd858 fff8c0 ffffff");
  // 革のしぼ
  const leather = (bias) => (u, v, x, y) => pick(navy, 0.46 - u * 0.14 - v * 0.12 + bias + (noise(x * 0.55, y * 0.55) - 0.5) * 0.2 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1, x, y, 0.05);
  const card = (tone) => (u, v, x, y) => pick(paper, tone - u * 0.07 - v * 0.05 + (noise(x * 0.3, y * 0.9) - 0.5) * 0.06, x, y, 0.04);
  function stitches(pts, c) {
    for (let k = 0; k + 3 < pts.length; k += 2) {
      const [x0, y0, x1, y1] = pts.slice(k, k + 4), n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 2.6);
      for (let i = 0; i < n; i++) {
        const a = i / n, b = (i + 0.55) / n;
        line(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a + 0.45, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b + 0.45, navy[0]);
        line(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b, c);
      }
    }
  }
  const back = bake(() => {
    rr(11, 34, 50, 30, 4, leather(-0.08));
    poly([16, 31, 52, 28, 54, 46, 18, 48], card(0.56));
    line(16.6, 31.4, 51.6, 28.4, WHITE);
    poly([19, 34, 56, 33, 56, 50, 19, 50], card(0.74));
    line(19.4, 34.2, 55.6, 33.2, WHITE);
  });
  const slide = bake(() => {
    rr(18, 36, 36, 22, 1.2, card(0.88));
    line(19, 36.2, 52.4, 36.2, WHITE);
    line(20, 38.4, 51, 38.4, paper[11]);
    line(52.4, 37, 52.4, 56, paper[7]);
  });
  const front = bake(() => {
    rr(11, 46, 50, 19, 4, leather(0.04));
    line(12.6, 46.2, 58.6, 46.2, navy[17], 2);
    stitches([13.6, 49, 57.4, 49], navy[16]);
    stitches([13.6, 61.6, 57.4, 61.6], navy[16]);
    stitches([13.4, 50.6, 13.4, 60.4], navy[16]);
    stitches([57.6, 50.6, 57.6, 60.4], navy[16]);
    // 指かけの切り欠き
    shape(28.6, 45.6, 43.4, 50, (x, y) => ((x - 36) / 7.4) ** 2 + ((y - 45.6) / 4) ** 2 <= 1 && y >= 45.6, card(0.6), navy[2]);
    ell(48, 56, 3.3, 3.3, ball(gold, 0.04));
    ell(48, 56, 1.6, 1.6, (u, v, x, y) => pick(gold, 0.46 + u * 0.2 + v * 0.24, x, y), gold[3]);
  });
  return animate((t) => {
    const u = (t + 24) % 60, ease = (a) => { const k = clamp(a); return k * k * (3 - 2 * k); };
    const open = u < 50 ? ease(u / 10) : 1 - ease((u - 50) / 9);
    const rise = u < 30 ? ease((u - 12) / 10) : 1 - ease((u - 40) / 8);
    const fy = 53 - open * 34;
    if (fy < 36) {
      poly([13, 37, 59, 37, 56, fy, 16, fy], (a, b, x, y) => pick(lining, 0.56 - a * 0.16 - b * 0.1 + ((x + y * 2) % 5 === 0 ? 0.1 : 0), x, y));
      line(16.6, fy + 0.4, 55.4, fy + 0.4, navy[16], 2);
      if (37 - fy > 8) stitches([17.4, fy + 2.4, 54.6, fy + 2.4], lining[19]);
    }
    stamp(back);
    const cy = 36 - rise * 17;
    stamp(slide, 0, -Math.round(rise * 17 * Z));
    stamp(front);
    if (fy >= 36) {
      poly([12, 35, 60, 35, 60, 37, 52, fy, 20, fy, 12, 37], leather(0.14));
      line(20.6, fy - 0.6, 51.4, fy - 0.6, navy[17]);
      if (fy > 44) stitches([14.6, 37, 21.4, fy - 2.4, 50.6, fy - 2.4, 57.4, 37], navy[16]);
      rr(32.6, fy - 3.6, 7.4, 2.8, 1, (a, b, x, y) => pick(gold, 0.62 - a * 0.2 - b * 0.3, x, y));
    }
    outline();
    if (rise > 0.95 && u % 10 < 6) { spark(56.4, cy - 1, gold[14], 6); spark(15, cy + 3, gold[14], 3); }
  });
})();
return business_card_holder_hi;
},
function(){
const awl_tool_stationery_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 千枚通し（60コマ）
  const paper = ramp("847c9c a8a0b8 d0ccd8 e8e4ee f8f6fa ffffff");
  const cream = ramp("a89ca8 c8c0cc ece6dc f8f4ea fffef8");
  const silver = ramp("333a58 68718f a9b4cc e8eefc ffffff");
  const gold = ramp("5c3808 8a5a10 e0a828 ffd858 fff8c0");
  const wood = ramp("3c140c 6a2e18 a8522a d8823c ffa858 ffd9a0 fff0d0");
  const red = ramp("4a0614 6a0c1c 99142c e32f3c ff6a5c ffd0c4");
  const stack = bake(() => {
    for (let i = 3; i >= 0; i--) {
      const y = 48 + i * 3, r = i ? paper : cream;
      poly([6, y + 3, 34, y + 9, 55, y + 2, 55, y + 4.4, 34, y + 11.4, 6, y + 5.4], (u, v, px, py, lx) => pick(r, (lx < 34 ? 0.5 : 0.3) + (py % 3 === 0 ? -0.14 : 0.06), px, py, 0.03));
      poly([6, y + 3, 27, y - 3, 55, y + 2, 34, y + 9], (u, v, px, py) => pick(r, (i ? 0.66 : 0.8) - u * 0.12 - v * 0.08 + (fbm(px * 0.3, py * 0.3) - 0.5) * 0.12, px, py, 0.04));
      line(6.4, y + 3, 27, y - 2.6, WHITE);
    }
  });
  // 針・口金・木の握り（下端の高さ 53 を基準に描く）
  const hx = 30, hy = 53;
  const awl = bake(() => {
    poly([hx, hy + 1, hx + 1, hy - 4, hx + 4, hy - 15.4, hx + 8, hy - 14, hx + 3, hy - 3], (u, v, x, y, lx, ly) => {
      const s = (lx - hx) - (hy - ly) * 0.38;
      return pick(silver, s < 0.4 ? 0.98 : s < 1.6 ? 0.68 : 0.32, x, y, 0.03);
    });
    line(hx + 0.8, hy - 2, hx + 5, hy - 14, WHITE);
    cap(hx + 5.2, hy - 13, hx + 7.2, hy - 18, 3.3, 3.9, (u, v, x, y, t) => pick(gold, light(u, v) + (Math.floor(t * 7) % 2 ? -0.16 : 0.06), x, y));
    const ax = hx + 11, ay = hy - 24;
    const grain = (u, v, x, y, lx, ly) => {
      const along = (lx - hx) * 0.45 - (ly - hy) * 0.9, side = (lx - hx) * 0.9 + (ly - hy) * 0.45;
      const g = Math.sin(side * 2.1 + fbm(along * 0.12, side * 0.4) * 8);
      return pick(wood, light(u * 0.94, v * 0.94) * 0.8 + 0.06 + (g > 0.55 ? -0.14 : g < -0.8 ? 0.06 : 0), x, y);
    };
    cap(hx + 7, hy - 18, ax, ay, 3.5, 5.4, (u, v, x, y, t, s) => grain(u, v, x, y, (x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5));
    ell(ax + 1.2, ay - 2.2, 8.3, 8.3, grain);
    cap(ax - 4, ay - 4, ax - 1, ay - 8, 1.1, 0.7, wood[18], 0);
    dot(ax - 3.6, ay - 5.4, WHITE, 3, 2);
  });
  const sheath = bake(() => {
    cap(48.6, 58.4, 63, 49.2, 5.4, 4.2, (u, v, x, y) => pick(red, light(u, v) * 0.9 + 0.04, x, y));
    for (let k = 0; k < 4; k++) line(52 + k * 1.9, 52 - k * 1.2, 55.4 + k * 1.9, 58.2 - k * 1.2, red[5]);
    ell(48.6, 58.6, 3.4, 4.6, (u, v, x, y) => pick(red, 0.2 + (u * u + v * v > 0.45 ? 0.4 : -0.1) - u * 0.1, x, y));
    line(53, 52.6, 61, 47.6, red[17], 2);
  });
  return animate((t) => {
    stamp(stack);
    const u = t % 30;
    const down = u < 5 ? u / 5 : u < 12 ? 1 : u < 17 ? 1 - (u - 12) / 5 : 0;
    const dy = down * 9 - 9;
    if (u >= 12 || u < 2) {
      ell(hx, hy, 3.2, 2, (a, b, x, y) => pick(paper, a * a + b * b < 0.45 ? 0.02 : 0.3 + b * 0.5, x, y), paper[17]);
      ell(hx, hy - 0.2, 1.4, 0.9, INK, 0);
      if (u >= 14 && u < 26) spark(hx + 1, hy - 1, C("#ffd040"), u < 21 ? 7 : 4);
    }
    stamp(awl, 0, Math.round(dy * Z));
    stamp(sheath);
    outline();
    if (u >= 5 && u < 9) for (const [a, b] of [[-7, -3], [6, -2], [-6, 3]]) line(hx + a, hy + b, hx + a * 1.45, hy + b * 1.45, C("#f0a020"), 2);
  });
})();
return awl_tool_stationery_hi;
},
function(){
const charango_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // チャランゴ（60コマ）
  const wood = ramp("4a1e0c 7a3a16 c06c28 e89a40 ffb858 ffd488");
  const top = ramp("9a5c24 c8883c f0bc6a ffd894 fff0c8 fffae8");
  const neck = ramp("240e08 3a1c14 6a3420 8a4a2c b87048");
  const silver = ramp("4c5470 8890a8 c4cce0 ffffff");
  const bands = ["e82c54", "ffcc30", "24b0a0", "7a48d0", "f47a24"].map((h) => { const c = C("#" + h); return [mix(c, INK, 0.35), c, mix(c, WHITE, 0.45)]; });
  const ang = 0.7, ca = Math.cos(ang), sa = Math.sin(ang);
  const at = (u, v) => [34 + u * sa + v * ca, 39 - u * ca + v * sa];
  const local = (x, y) => [(x - 34) * sa - (y - 39) * ca, (x - 34) * ca + (y - 39) * sa];
  // 楽器の向きに沿った座標で図形を描く
  const part = (test, paint, edge) => shape(2, 4, 70, 70, (x, y) => test(...local(x, y)), (lx, ly, x, y) => paint(...local(lx, ly), x, y), edge);
  const oval = (cu, ru, rv, u, v) => ((u - cu) / ru) ** 2 + (v / rv) ** 2 <= 1;
  const body = bake(() => {
    part((u, v) => oval(-17, 13, 14, u, v) || oval(-4, 9, 10, u, v), (u, v, x, y) => {
      const g = Math.sin(v * 1.5 + fbm(u * 0.12, v * 0.3) * 7);
      return pick(wood, 0.62 - v * 0.022 + (u + 17) * 0.006 + (g > 0.6 ? -0.13 : 0), x, y);
    });
    part((u, v) => oval(-17, 10.6, 11.6, u, v) || oval(-5, 7.2, 7.6, u, v), (u, v, x, y) => {
      const g = Math.sin(v * 4.4 + noise(u * 0.1, v * 1.2) * 2.4);
      const d = Math.hypot(u + 17, v + 2) / 15;
      return pick(top, 0.74 - d * 0.3 - v * 0.012 + (g > 0.7 ? -0.14 : 0), x, y, 0.05);
    }, wood[3]);
    // 響き孔の飾り輪
    part((u, v) => oval(-9, 5.8, 5.8, u, v), (u, v, x, y) => {
      const r = Math.hypot(u + 9, v), a = Math.floor((Math.atan2(v, u + 9) / TAU) * 24 + 24);
      return r > 5 ? C("#1f8a8a") : r > 4.2 ? C(a % 2 ? "#e84a6a" : "#ffd040") : C("#7a1c38");
    }, wood[2]);
    part((u, v) => oval(-9, 3.7, 3.7, u, v), (u, v) => (u + 9 > 1.4 ? C("#4a2418") : C("#1c0c14")), C("#fff0c8"));
    part((u, v) => u >= -6 && u <= 24 && Math.abs(v) <= 3.7, (u, v, x, y) => pick(neck, 0.46 - v * 0.08 + (noise(u * 0.15, v * 2) - 0.5) * 0.36, x, y));
    for (let u = 0; u < 23; u += 3.6) {
      line(...at(u, -3.2), ...at(u, 3.2), C("#d8c8b0"), 2);
      line(...at(u - 0.7, -3.2), ...at(u - 0.7, 3.2), neck[2]);
    }
    for (const u of [5.2, 12.4]) ell(...at(u, 0), 0.9, 0.9, C("#fff8e0"), neck[4]);
    part((u, v) => u >= 23 && u <= 33.4 && Math.abs(v) <= 3.6 + (u - 23) * 0.22, (u, v, x, y) => pick(wood, 0.6 - v * 0.05 + (Math.sin(v * 2.4 + noise(u * 0.2, v) * 5) > 0.6 ? -0.12 : 0), x, y));
    for (const u of [25, 28, 31]) for (const d of [-1, 1]) {
      const p = at(u, d * (5.7 + (u - 23) * 0.22));
      line(...at(u, d * 3.6), ...p, silver[8], 2);
      ell(p[0], p[1], 1.9, 1.9, ball(silver, 0.1));
      ell(...at(u, d * 2), 0.7, 0.7, silver[19], neck[1]);
    }
    part((u, v) => u >= -22.4 && u <= -19 && Math.abs(v) <= 6.2, (u, v, x, y) => pick(neck, 0.5 - v * 0.05 + (u > -20 ? 0.2 : 0), x, y));
  });
  return animate((t) => {
    stamp(body);
    const amp = [1.5, 1.1, 0.6, 0.3][Math.floor((t % 20) / 5)];
    for (let k = -2; k <= 2; k++) {
      const wave = (u) => (u < 4 ? Math.sin(((u + 20) / 24) * Math.PI) * amp * Math.sin((TAU * t) / 4 + k) : 0);
      const col = C(k % 2 ? "#c09878" : "#fff8e0");
      let prev = at(-20, k * 1.35);
      for (let u = -18; u <= 24; u += 2) {
        const p = at(u, k * 1.35 + wave(u));
        line(prev[0], prev[1], p[0], p[1], col);
        prev = p;
      }
    }
    // 刺繍の帯
    const h = at(30, 6), sway = (q) => h[0] + 1 + Math.sin(q * 5 - (TAU * t) / 20) * 2.6 * q;
    shape(h[0] - 5, h[1], h[0] + 7, h[1] + 27, (x, y) => y >= h[1] && y <= h[1] + 26.6 && Math.abs(x - sway((y - h[1]) / 26)) <= 2.5, (lx, ly, x, y) => {
      const k = ly - h[1], d = lx - sway(k / 26), b = bands[Math.floor(k / 3.2) % 5];
      const stitch = Math.abs(d) + Math.abs((k % 3.2) - 1.6) < 1.3;
      if (k > 23.4) return Math.floor((d + 4) / 0.9) % 2 ? b[1] : b[0];
      return stitch ? C("#fff8e0") : Math.abs(d) > 1.7 ? b[0] : d < -0.6 || (x + y) % 2 === 0 ? b[2] : b[1];
    });
    ell(h[0] + 0.6, h[1], 1.6, 1.6, ball(silver, 0.1));
    outline();
    if (t % 20 < 10) for (const [u, v] of [[-10, 17], [-2, 15], [-18, 18]]) {
      const d = v + (t % 20) * 0.3;
      line(...at(u, d), ...at(u + 4, d), C("#f0a020"), 2);
    }
  });
})();
return charango_hi;
}
]);
