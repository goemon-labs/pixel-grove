window.pixelBatch("4491-hi",[
function(){
const guiro_hi = (() => {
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

  // ギロ（60コマ）
  const wood = ramp("4a1c04 7a3608 a85010 c46a14 ee9a28 ffc04c ffdc80 fff2c0");
  const stick = ramp("6a4c28 8a7048 c4a870 e8d09c fff0c8 ffffff");
  const red = ramp("4a0a1c 99142c e32f3c ff6a5c ffd0c4");
  const white = ramp("a89880 c8b8a0 fff8e8 ffffff");
  // 飴色の木目
  const amber = (bias) => (u, v, x, y, lx, ly) => {
    const g = Math.sin(ly * 1.25 + fbm(lx * 0.09, ly * 0.2) * 9);
    return pick(wood, light(u * 0.86, v * 0.9) * 0.74 + 0.12 + bias + (g > 0.62 ? -0.11 : g < -0.85 ? 0.07 : 0) + (hash(x, y) > 0.985 ? -0.16 : 0), x, y);
  };
  const fish = bake(() => {
    poly([50, 42, 64.4, 29, 61, 43, 65.4, 57, 50, 48], amber(-0.06));
    for (const [x, y] of [[62.4, 32.6], [60.4, 37.6], [60.2, 43], [61, 48.6], [63, 53]]) line(52, 45, x - 1, y, wood[5]);
    poly([22, 36, 27, 29, 33, 26, 42.4, 35], amber(0));
    for (const x of [28, 32, 36]) line(x, 36, 32.6 + (x - 32) * 0.4, 28, wood[5]);
    poly([28, 54, 34, 63.4, 40.4, 55], amber(-0.12));
    for (const x of [32, 36]) line(x, 55, 34 + (x - 34) * 0.2, 61, wood[5]);
    ell(31, 45, 25.3, 13.3, amber(0));
    // 刻み溝
    const h = (x) => Math.sqrt(Math.max(0, 1 - ((x - 31) / 25.3) ** 2));
    for (let x = 23.6; x < 48; x += 2.8) {
      const y = 45 - 13.3 * h(x) + 0.8;
      cap(x, y, x, y + 10.2, 0.65, 0.65, wood[3], 0);
      line(x + 1, y + 0.4, x + 1, y + 9.6, wood[17]);
      line(x - 0.5, y + 1, x - 0.5, y + 9.4, wood[0]);
    }
    // うろこ
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
      const cx = 26 + i * 4.4 + r * 2.2, cy = 51.6 + r * 2.8;
      for (let a = 0.3; a < 2.9; a += 0.25) dot(cx + Math.cos(a) * 1.9, cy + Math.sin(a) * 1.6 - 1, wood[4]);
    }
    ell(15, 41, 4.8, 4.8, ball(white, 0.14));
    ell(15.4, 41.2, 2.2, 2.8, INK, 0);
    dot(14, 39.2, WHITE, 3, 2);
    cap(7.4, 48.2, 14.4, 50.2, 1, 0.6, wood[0], 0);
    ell(18.6, 48.6, 2.1, 1.3, (u, v, x, y) => ((x + y) % 2 || u * u + v * v < 0.4 ? C("#ff8a68") : 0), 0);
    line(20.4, 37, 21.6, 41, wood[4], 2); line(21.6, 41, 21.8, 48, wood[4], 2); line(21.8, 48, 21, 52, wood[4], 2);
    line(21, 57.6, 40, 56.4, wood[5], 2);
  });
  const rod = bake(() => {
    cap(33, 34, 50, 10, 1.6, 1.8, (u, v, x, y, t) => pick(stick, light(u, v) * 0.86 + (noise(t * 40, x * 0.05) - 0.5) * 0.16 + 0.08, x, y));
    cap(45, 17, 50, 10, 2.5, 2.6, (u, v, x, y, t) => pick(red, light(u, v) + (Math.floor(t * 6) % 2 ? -0.1 : 0.04), x, y));
    dot(48.8, 9, WHITE, 2);
  });
  return animate((t) => {
    stamp(fish);
    const sx = 36 + 11 * Math.sin((TAU * t) / 20);
    stamp(rod, Math.round((sx - 36) * Z));
    outline();
    if (Math.abs(Math.cos((TAU * t) / 20)) > 0.3) {
      const j = t % 2, c = C("#f08a10");
      for (const [a, b, d, e] of [[-8, 30, -12, 27], [-7, 24, -10, 19], [-3, 21, -4, 16]]) line(sx + a - j, b - j, sx + d - j, e - j, c, 2);
      line(sx + 4, 32, sx + 8, 31 - j, c, 2);
      spark(sx - 3, 34.4, C("#ffd040"), 3 + j * 2);
    }
  });
})();
return guiro_hi;
},
function(){
const tin_whistle_hi = (() => {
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

  // ティンホイッスル（60コマ）
  const silver = ramp("333a5c 616a8c 8890b0 a4aecc dfe6f6 ffffff");
  const green = ramp("063820 10643c 1fa05c 4cd484 8cf0b4 e4fff0");
  const note = ramp("0a3c24 10643c 27b868 60e494 d0ffe0");
  const skin = ramp("8a4a3c c07858 f4b48c ffd4b0 fff0e0");
  const at = (u) => [12 + u * 0.64, 61 - u * 0.768];
  // 金属の筒（細い明るい筋で光沢を出す）
  const metal = (r) => (u, v, x, y, t, s) => {
    const k = s > -0.62 && s < -0.3 ? 0.99 : s < -0.62 ? 0.62 : s < 0.1 ? 0.72 : s < 0.45 ? 0.46 : s < 0.74 ? 0.22 : 0.52;
    return pick(r, k + (noise(t * 3, s * 7) - 0.5) * 0.12, x, y, 0.08);
  };
  const flip = (r) => (u, v, x, y, t, s) => metal(r)(u, v, x, y, t, -s);
  const whistle = bake(() => {
    cap(...at(0), ...at(54), 4.2, 4.2, flip(silver));
    cap(...at(-0.4), ...at(1.6), 4.7, 4.7, flip(silver));
    cap(...at(45), ...at(46), 4.5, 4.5, flip(silver));
    cap(...at(52), ...at(64), 4.9, 4.7, flip(green));
    cap(...at(63), ...at(68), 3.4, 2.6, flip(green));
    cap(...at(51.6), ...at(52.8), 5.1, 5.1, flip(silver));
    const n = at(56);
    poly([n[0] - 2.6, n[1] - 0.4, n[0] + 0.2, n[1] - 2.8, n[0] + 1.6, n[1] - 0.8, n[0] - 1, n[1] + 1.4], C("#04200f"), green[14]);
    for (let i = 0; i < 6; i++) {
      const p = at(40 - i * 6);
      ell(p[0], p[1], 1.8, 1.8, (u, v) => (v < -0.3 ? C("#05030a") : C("#1c1428")), silver[18]);
    }
  });
  return animate((t) => {
    stamp(whistle);
    const closed = (Math.floor(t / 5) + 3) % 12, count = closed <= 6 ? closed : 12 - closed;
    for (let i = 0; i < count; i++) {
      const p = at(40 - i * 6);
      cap(p[0] + 6.4, p[1] + 4.6, p[0] + 1, p[1] + 0.6, 2.2, 2.6, (u, v, x, y) => pick(skin, light(u, v) * 0.86 + 0.14, x, y));
      ell(p[0] + 1.3, p[1] + 0.8, 1.3, 1.1, (u, v, x, y) => pick(skin, 0.86 - v * 0.14, x, y), 0);
    }
    outline();
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 20) % 60) / 60;
      const x = [54, 59, 49][i] + Math.sin(p * TAU * 2 + i) * 2, y = 62 - p * 34;
      cap(x + 3, y, x + 3, y - 9.4, 0.6, 0.6, note[5], note[0]);
      cap(x + 3.2, y - 9.2, x + 6.8, y - 6.4, 1.2, 0.8, note[11], note[0]);
      cap(x + 6.8, y - 6.4, x + 6.2, y - 3.8, 0.8, 0.4, note[9], note[0]);
      ell(x, y, 3.3, 2.5, ball(note, 0.06), note[0]);
      dot(x - 1.6, y - 1.2, WHITE, 2);
    }
  });
})();
return tin_whistle_hi;
},
function(){
const handheld_dictionary_hi = (() => {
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

  // 電子辞書（60コマ）
  const navy = ramp("0c1038 141a4a 27357c 3e52aa 5a6ec4 8a9ce8 c8d4ff");
  const deck = ramp("141a40 1c2250 39427c 4c569c 7a84c8");
  const screen = ramp("5a8a90 98ccbc c4ecd8 d8f8e8 f0fff8");
  const silver = ramp("2a2c48 5c6488 8890b8 c0c8e8 ffffff");
  const gold = ramp("5c4008 8a6a20 e0b038 ffe070 fff8c0");
  const shell = (bias) => (u, v, x, y) => pick(navy, 0.46 - u * 0.16 - v * 0.14 + bias + (noise(x * 0.06 + y * 0.2, y * 0.04) - 0.5) * 0.08, x, y);
  const base = bake(() => {
    poly([10, 40, 62, 40, 66, 59, 6, 59], shell(0));
    rr(6, 58, 61, 7, 2, shell(-0.18));
    line(7, 58.2, 65, 58.2, navy[16], 2);
    poly([14, 42.6, 58, 42.6, 61, 57, 11, 57], (u, v, x, y) => pick(deck, 0.5 - u * 0.12 - v * 0.14 + (hash(x, y) - 0.5) * 0.08, x, y), navy[2]);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9 - (r === 2 ? 2 : 0); c++) {
      const x = 16 - r + c * 4.6 + (r === 2 ? 4 : 0), y = 45 + r * 4;
      rr(x, y, 3.6, 2.9, 0.7, (u, v) => (v > 0.3 ? C("#8a90b8") : v < -0.45 ? WHITE : C("#e4e8f8")), C("#141a40"));
      dot(x + 0.8, y + 0.4, C("#4c569c"), 2, 1);
    }
    rr(29, 61, 14, 1.8, 0.8, C("#0c1038"), 0);
  });
  const lid = (h) => {
    const y0 = 40 - h;
    rr(10, y0, 53, h + 1, 3, shell(0.08));
    line(12.4, y0, 60, y0, navy[18]);
    if (h > 8) {
      rr(14, y0 + 3, 45, h - 6, 1, (u, v, x, y) => pick(screen, 0.72 - v * 0.14 + (u + v < -1.1 ? 0.18 : 0) + (y % 3 === 0 ? -0.06 : 0), x, y, 0.03), navy[1]);
    }
  };
  const hinge = bake(() => {
    rr(12, 39, 49, 3.2, 1.4, (u, v, x, y) => pick(silver, 0.62 - v * 0.4 + (Math.abs(u) > 0.72 ? 0.1 : 0), x, y));
    for (const x of [19, 52]) line(x, 39, x, 41.6, silver[3], 2);
  });
  const widths = [28, 20, 32, 16, 25, 30, 12];
  return animate((t) => {
    const u = (t + 24) % 60;
    const open = u < 4 ? 0 : clamp((u - 4) / 10);
    stamp(base);
    if (open > 0.4) {
      const hot = (u > 18) ? Math.floor(u / 3) % 13 : -1;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 9 - (r === 2 ? 2 : 0); c++) {
        if ((c * 3 + r * 7) % 13 !== hot) continue;
        const x = 16 - r + c * 4.6 + (r === 2 ? 4 : 0), y = 45 + r * 4;
        rr(x, y + 0.4, 3.6, 2.6, 0.7, (a, b, px, py) => pick(gold, 0.82 - b * 0.18, px, py), gold[3]);
      }
    }
    if (open === 0) {
      poly([10, 39, 62, 39, 66, 57, 6, 57], shell(0.1));
      line(10.6, 39.2, 61.4, 39.2, navy[18], 2);
      line(7.4, 56.6, 64.6, 56.6, navy[3], 2);
      rr(30, 46, 12, 3.4, 1.2, (a, b, x, y) => pick(gold, 0.62 - a * 0.22 - b * 0.3, x, y));
    } else {
      lid(open * 31);
      if (open === 1) {
        const shown = u < 14 ? 0 : Math.min(6, Math.floor((u - 12) / 2));
        const scroll = u > 26 ? Math.floor((u - 26) / 4) : 0;
        rr(14.4, 12, 44.2, 4.4, 0.4, C("#2c6c74"), 0);
        rr(17, 13.2, 14, 1.8, 0.6, C("#e8fff4"), 0);
        ell(54, 14.1, 1.1, 1.1, C("#ffd850"), 0);
        for (let i = 0; i < shown; i++) {
          const k = (i + scroll) % 7, y = 18.8 + i * 3;
          rr(17, y, 4, 2, 0.5, C("#e86c3c"), 0);
          dot(17.6, y - 0.2, C("#ffb890"), 3, 1);
          // 文字のかわりの細かい線のかたまり
          let x = 23;
          for (let n = 0; x < 23 + widths[k]; n++) {
            const w = Math.min(2 + hash(k, n) * 4, 23 + widths[k] - x);
            rr(x, y, w, 1.5, 0, C("#1e4854"), 0);
            x += w + 0.9;
          }
          line(23, y + 1.9, 23 + widths[k], y + 1.9, C("#98ccbc"));
        }
        line(57, 17.4, 57, 34, C("#8cbcb0"), 2);
        rr(56.2, 17 + ((scroll * 2) % 14), 2.6, 4, 1, C("#2c6c74"), 0);
      }
      stamp(hinge);
    }
    outline();
    if (u >= 12 && u < 20) { spark(8, 14, C("#60e0ff"), 7); spark(66, 24, C("#60e0ff"), 4); }
  });
})();
return handheld_dictionary_hi;
},
function(){
const film_projector_hi = (() => {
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

  // 映写機（60コマ）
  const black = ramp("0c0a12 141019 2c283e 35314a 514c6e 7a749c 9a94bc d0ccec");
  const metal = ramp("333a58 5c6482 99a3c0 d0d8ec ffffff");
  const lens = ramp("1c3c68 3a70a8 5cacd8 8cd8f8 d8f8ff ffffff");
  const film = ramp("24120c 4a2c20 6c4430");
  // ちぢれ塗装
  const paint = (bias) => (u, v, x, y) => pick(black, 0.42 - u * 0.14 - v * 0.2 + bias + (hash(x, y) - 0.5) * 0.12, x, y, 0.04);
  const stand = bake(() => {
    poly([18, 53, 24, 53, 19, 65, 12, 65], paint(-0.05));
    poly([34, 53, 40, 53, 46, 65, 39, 65], paint(-0.05));
    line(19, 55, 14, 63.6, black[5]);
    line(39, 55, 44, 63.6, black[4]);
    cap(18, 24, 25, 38, 2, 2.2, (u, v, x, y) => pick(black, light(u, v) * 0.8, x, y));
    cap(39, 22, 34, 38, 2, 2.2, (u, v, x, y) => pick(black, light(u, v) * 0.8, x, y));
  });
  const body = bake(() => {
    rr(10, 34, 35, 21, 4, paint(0));
    line(13, 34.2, 41, 34.2, black[6]);
    rr(14, 39, 16, 11, 2, paint(0.14), black[1]);
    for (let y = 41; y < 49; y += 2.4) { rr(16, y, 12, 1.1, 0.4, black[0], 0); line(16.2, y + 1.2, 27.4, y + 1.2, black[5]); }
    for (const [x, y] of [[12, 36.4], [42, 36.4], [12, 52], [42, 52]]) ell(x, y, 0.9, 0.9, ball(metal, 0.2), black[1]);
    ell(37, 45, 4.3, 4.3, ball(metal, 0));
    ell(37, 45, 2.8, 2.8, (u, v, x, y) => pick(metal, 0.5 + u * 0.2 + v * 0.3, x, y), metal[4]);
    rr(45, 39, 7, 12, 1, (u, v, x, y) => pick(metal, 0.66 - v * 0.42 + (Math.abs(v + 0.5) < 0.13 ? 0.3 : 0), x, y));
    rr(51, 37, 6, 16, 2, (u, v, x, y) => pick(black, 0.46 - v * 0.34 + (Math.abs(v + 0.55) < 0.12 ? 0.3 : 0) + (Math.floor(y / 2) % 3 === 0 && u < 0.2 ? -0.14 : 0), x, y));
    ell(56.4, 45, 2.9, 6.8, ball(lens, 0.02));
    cap(55.6, 41, 55.4, 43.6, 0.7, 0.7, WHITE, 0);
  });
  function reel(cx, cy, r, dir, t) {
    ell(cx, cy, r, r, ball(metal, -0.04));
    ell(cx, cy, r - 1.2, r - 1.2, (u, v, x, y) => pick(metal, 0.4 + u * 0.18 + v * 0.26, x, y), metal[1]);
    ell(cx, cy, r - 2.4, r - 2.4, (u, v, x, y) => pick(film, 0.5 - u * 0.2 - v * 0.3 + (Math.floor(Math.hypot(u, v) * 9) % 2 ? 0.2 : -0.1), x, y, 0.04), metal[1]);
    for (let k = 0; k < 3; k++) {
      const a = (dir * TAU * t) / 30 + (k * TAU) / 3, b = a + TAU / 6;
      cap(cx, cy, cx + Math.cos(b) * (r - 1.6), cy + Math.sin(b) * (r - 1.6), 1.1, 0.9, (u, v, x, y) => pick(metal, light(u, v) + 0.1, x, y), metal[0]);
      ell(cx + Math.cos(a) * r * 0.48, cy + Math.sin(a) * r * 0.48, r * 0.22, r * 0.22, (u, v) => (v > 0.45 ? black[3] : black[0]), metal[2]);
    }
    ell(cx, cy, 2.7, 2.7, ball(metal, 0.04), metal[0]);
    dot(cx - 0.4, cy - 0.4, black[1], 2);
  }
  return animate((t) => {
    stamp(stand);
    reel(16, 19, 11.2, 1, t);
    reel(40, 18, 10.2, 1, t);
    // リール間のフィルム
    line(18, 29.6, 28, 34, film[1], 2);
    line(45.6, 26, 43, 34, film[1], 2);
    stamp(body);
    const a = (TAU * t) / 15;
    cap(37, 45, 37 + Math.cos(a) * 3.3, 45 + Math.sin(a) * 3.3, 0.6, 0.6, INK, 0);
    const on = t % 10 < 5;
    rr(31.6, 36.6, 3.6, 2.4, 0.8, C(on ? "#ff5a4a" : "#8a2430"), black[0]);
    if (on) dot(32, 36.8, C("#ffd0c4"), 2);
    outline();
    // 扇形の光
    const flick = [0, 1, 0, 2, 1, 0][t % 6];
    for (let x = PX(59.4); x <= PX(66.6); x++) {
      const lx = (x + 0.5) / Z - 0.5, half = 5 + (lx - 59) * (1.3 + flick * 0.12);
      for (let y = PX(45 - half); y <= PX(45 + half); y++) {
        const d = Math.abs((y + 0.5) / Z - 0.5 - 45) / half;
        const k = B4[(y & 3) * 4 + (x & 3)] / 16, fade = (lx - 59) / 9;
        if (d < 0.3 && (flick !== 2 || (x + y) % 2 === 0)) set(x, y, k < fade * 0.7 ? C("#fff6b0") : WHITE);
        else if (d < 0.66) { if (k < 0.66 - fade * 0.3 || (x + y + t) % 5 === 0) set(x, y, C(d < 0.48 ? "#fff6b0" : "#ffe680")); }
        else if (d <= 1 && k < 0.34 - fade * 0.1 + (t % 2) * 0.04) set(x, y, C("#f0c850"));
      }
    }
  });
})();
return film_projector_hi;
},
function(){
const meteoric_iron_hi = (() => {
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

  // 隕鉄（60コマ）
  const rock = ramp("0e0a14 181220 362c3c 54475a 6e6074 8a7c90 b4a8b8");
  const steel = ramp("3c425c 565e7c 6a7290 8a94b0 aab4cc c8d0e4 e8eefc ffffff");
  const outlinePts = [8, 45, 10, 29, 19, 16, 33, 9, 45, 13, 57, 17, 65, 32, 63, 49, 53, 61, 37, 65, 20, 60];
  const facePts = [27, 24, 45, 20, 58, 31, 57, 47, 46, 56, 29, 52, 22, 38];
  // 岩肌の面（中心と辺で作る多面体）
  const lump = bake(() => {
    poly(outlinePts, (u, v, x, y, lx, ly) => {
      let best = 9, cx = 0, cy = 0;
      for (let i = 0; i < 26; i++) {
        const px = 10 + hash(i, 21) * 54, py = 11 + hash(i, 22) * 52, d = (lx - px) ** 2 + (ly - py) ** 2;
        if (d < best * best) { best = Math.sqrt(d); cx = px; cy = py; }
      }
      const facet = (hash(Math.floor(cx * 7), Math.floor(cy * 7)) - 0.5) * 0.18;
      const k = light(u * 0.9, v * 0.9) * 0.66 + facet + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.26 + (hash(x, y) > 0.97 ? 0.2 : 0);
      return pick(rock, k, x, y, 0.05);
    });
    for (const [x, y, r] of [[18, 25, 3.3], [30, 15, 2.7], [14.4, 40, 2.7], [22, 52, 3.2], [44, 17, 2.3], [60, 30, 2.2], [34, 60, 2.3], [15, 32.6, 1.6], [50, 59, 1.6], [61, 44, 1.5], [25, 20, 1.2], [42, 62, 1.1]]) {
      ell(x, y, r, r * 0.8, (u, v, px, py) => pick(rock, v < -0.25 || u < -0.5 ? 0.04 : v > 0.45 ? 0.52 : 0.2, px, py), rock[2]);
      for (let a = 0.35; a < 2.8; a += 0.14) dot(x + Math.cos(a) * (r + 0.5), y + Math.sin(a) * (r * 0.8 + 0.5), rock[6]);
    }
    // 切断面のふち
    poly([27, 23, 45.6, 19, 59.2, 30.6, 58.2, 47.6, 46.6, 57.2, 28.4, 53.2, 20.8, 38], rock[1], rock[5]);
  });
  // ウィドマンシュテッテン模様（3方向の板状結晶）
  const bandsAt = (lx, ly) => {
    const axes = [[0.94, 0.34, 0], [-0.17, 0.985, 1], [-0.77, 0.64, 2]];
    const cell = Math.floor(noise(lx * 0.17 + 3, ly * 0.17) * 6);
    let val = 0.46 + (noise(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
    for (const [ax, ay, k] of axes) {
      const p = lx * ax + ly * ay, q = lx * ay - ly * ax;
      const period = 4.2 + k * 0.9, w = (((p % period) + period) % period);
      if (noise(q * 0.14 + k * 11, Math.floor(p / period) * 3.7) < 0.46) continue;
      if (w < 1.1) val = 0.72 + ((cell + k) % 3) * 0.08;
      else if (w < 1.55) val = 0.18;
    }
    return val;
  };
  const face = bake(() => {
    poly(facePts, (u, v, x, y, lx, ly) => pick(steel, bandsAt(lx, ly) - u * 0.1 - v * 0.1, x, y, 0.04), steel[0]);
  });
  const lit = bake(() => {
    poly(facePts, (u, v, x, y, lx, ly) => pick(steel, 0.6 + bandsAt(lx, ly) * 0.56, x, y, 0.04), 0);
  });
  const bevel = bake(() => {
    for (let i = 0; i < facePts.length; i += 2) {
      const j = (i + 2) % facePts.length, my = (facePts[i + 1] + facePts[j + 1]) / 2, mx = (facePts[i] + facePts[j]) / 2;
      line(facePts[i], facePts[i + 1], facePts[j], facePts[j + 1], my < 30 || mx < 26 ? steel[19] : steel[4]);
    }
  });
  return animate((t) => {
    stamp(lump);
    stamp(face);
    const sweep = -20 + (t % 30) * 3.2;
    for (let k = 0; k < lit.n; k++) {
      const i = lit.i[k], x = i % size, y = (i / size) | 0;
      const d = x / Z - (y / Z) * 0.5 - sweep + 8;
      if (d >= 0 && d < 9 && ((d > 1 && d < 7.6) || (x + y) % 2)) data[i] = d > 3 && d < 5.6 ? mix(lit.c[k], WHITE, 0.5) : lit.c[k];
    }
    stamp(bevel);
    // 下側のほんのりした熱
    const heat = 0.5 + 0.5 * Math.sin((TAU * t) / 30);
    const glow = [C("#a84428"), C("#e87030"), C("#ffb040")], g = heat * 1.99;
    const hot = mix(glow[g | 0], glow[(g | 0) + 1], g % 1), dim = C("#7a3428");
    const reach = Math.round(2 + heat * 2);
    for (let x = 1; x < size - 1; x++) {
      for (let y = size - 2; y > size * 0.5; y--) {
        if (!data[y * size + x]) continue;
        for (let k = 0; k < reach + 4; k++) {
          const i = (y - k) * size + x;
          if (data[i] === rock[5] || !data[i]) continue;
          if (k < reach) data[i] = mix(data[i], hot, 1 - k / (reach + 1));
          else if ((x + y - k) % 2) data[i] = mix(data[i], dim, 0.6);
        }
        break;
      }
    }
    outline();
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 15) % 30) / 30;
      const x = [9, 63, 56, 15][i] + Math.sin(p * TAU) * 1.5, y = [23, 24, 12, 13][i] - p * 7;
      if (p < 0.75) { line(x, y, x + 1, y - 2, C(p < 0.4 ? "#ff8a30" : "#c85830"), 2); dot(x, y - 0.3, C(p < 0.4 ? "#ffe0a0" : "#ff8a30")); }
    }
    if (t % 30 > 8 && t % 30 < 22) spark(48, 27, C("#a8c8ff"), 7);
  });
})();
return meteoric_iron_hi;
},
function(){
const indigo_dye_ball_hi = (() => {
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

  // 藍玉（60コマ）
  const bowl = ramp("2c160e 4a2a20 8a5434 b87c48 dca064 f0bc7c ffe0b0");
  const liquid = ramp("060a30 0c1450 18287c 24389c 3854b8 5874d0 a0b8f4");
  const indigo = ramp("060a28 0c1244 1c2c74 263890 3048a4 4c68c0 7c9cec");
  const dyedR = ramp("101850 1c2c80 2c48b0 4868d4 6c8cec a8c0ff");
  const rawR = ramp("8a7c84 c8bcb4 e4dccc f4ecdc ffffff");
  const vat = bake(() => {
    poly([27, 49, 63, 49, 61, 56, 58, 61, 52, 64.4, 39, 64.4, 32, 61, 29, 56], (u, v, x, y) => pick(bowl, 0.52 - u * 0.36 + (u > 0.82 ? 0.12 : 0) + (fbm(x * 0.05, y * 0.6) - 0.5) * 0.2, x, y));
    line(30, 56.6, 60, 56.6, bowl[2], 2);
    line(30.4, 57.8, 59.6, 57.8, bowl[14]);
    ell(45, 49, 18.3, 7.3, (u, v, x, y) => pick(bowl, 0.7 - u * 0.2 - v * 0.14, x, y));
    ell(45, 49, 15.3, 5.3, (u, v, x, y) => pick(liquid, 0.36 + v * 0.24 - u * 0.08 + (fbm(x * 0.08, y * 0.24) - 0.5) * 0.3, x, y), bowl[1]);
  });
  const bar = bake(() => {
    rr(29, 12.6, 36, 5.2, 2.2, (u, v, x, y) => pick(bowl, 0.6 - v * 0.34 + (noise(x * 0.06, y * 0.8) - 0.5) * 0.24, x, y));
    ell(63.6, 15.2, 1.2, 2.2, (u, v, x, y) => pick(bowl, 0.66 + Math.sin(Math.hypot(u, v) * 9) * 0.14, x, y), bowl[2]);
    for (let o = -2; o <= 2; o++) {
      rr(43.8 + o * 3, 12, 2.4, 6.4, 0.8, (u, v, x, y) => pick(rawR, 0.66 - u * 0.24 - v * 0.14, x, y), bowl[1]);
    }
  });
  const balls = bake(() => {
    [[17, 40, 8], [25, 53, 9], [13, 55, 7]].forEach(([x, y, rad], i) => {
      const edge = (a) => rad + Math.sin(a * 5 + i * 2) * 0.9 + Math.sin(a * 3 + i) * 0.6;
      shape(x - rad - 2, y - rad - 2, x + rad + 2, y + rad + 2, (px, py) => Math.hypot(px - x, py - y) <= edge(Math.atan2(py - y, px - x)), (lx, ly, px, py) => {
        const u = (lx - x) / (rad + 1), v = (ly - y) / (rad + 1);
        const bump = fbm(lx * 0.55 + i * 9, ly * 0.55), lift = fbm((lx - 0.7) * 0.55 + i * 9, (ly - 0.7) * 0.55);
        const rim = Math.hypot(lx - x, ly - y) > edge(Math.atan2(ly - y, lx - x)) - 0.9 && u + v < 0.2 ? 0.42 : 0;
        return pick(indigo, rim + light(u, v) * 0.72 + (bump - lift) * 1.7 + (hash(px, py) > 0.975 ? 0.22 : 0), px, py, 0.05);
      });
      for (let k = 0; k < 9; k++) {
        const a = hash(i, k) * TAU, d = hash(k, i + 30) * (rad - 2), bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d;
        line(bx, by, bx + 1.2, by + 0.3, indigo[0], 2);
        line(bx, by + 0.9, bx + 1.2, by + 1.1, indigo[14]);
      }
    });
  });
  return animate((t) => {
    stamp(vat);
    const r = (t % 20) / 20;
    for (const k of [r, (r + 0.5) % 1]) {
      const c = liquid[k < 0.5 ? 19 : 13];
      for (let a = 0; a < 150; a++) {
        const x = 45 + Math.cos((a / 150) * TAU) * (6 + k * 8), y = 49 + Math.sin((a / 150) * TAU) * (1.6 + k * 3);
        dot(x, y, c);
      }
    }
    const level = t < 45 ? 46 - t * 0.62 : 18 + (t - 45) * 1.9;
    const sway = Math.sin((TAU * t) / 30);
    [-2, -1, 0, 1, 2].forEach((o, i) => {
      const cxAt = (y) => { const q = clamp((y - 15) / 34); return 45 + o * (3 + 3.2 * Math.sin(Math.PI * q * 0.9)) + sway * q * (1 - q) * 5; };
      shape(36, 15, 56, 49.6, (x, y) => y >= 15 && y <= 49.4 && Math.abs(x - cxAt(y)) <= 1.55, (lx, ly, x, y) => {
        const d = (lx - cxAt(ly)) / 1.55;
        const twist = (((ly * 1.1 + d * 1.4 + i) % 2.6) + 2.6) % 2.6;
        const shade = 0.7 - d * 0.3 + (twist < 0.6 ? -0.34 : twist > 1.4 && twist < 2 ? 0.18 : 0);
        const dyed = ly >= level + Math.sin(lx * 1.7) * 1.2;
        const near = !dyed && ly >= level - 5 && (x + y) % 2 && ly >= level - 5 + B4[(y & 3) * 4 + (x & 3)] * 0.2;
        return near ? dyedR[18] : pick(dyed ? dyedR : rawR, shade, x, y, 0.04);
      }, C("#4a3050"));
    });
    stamp(bar);
    stamp(balls);
    outline();
    const p = (t % 15) / 15;
    if (p < 0.8) { cap(37, 40 + p * 10, 37, 41.8 + p * 10, 0.4, 1, (u, v, x, y) => pick(dyedR, 0.6 - u * 0.4, x, y), indigo[1]); }
    if (t % 20 < 7) spark(52, 48.4, liquid[19], 4);
  });
})();
return indigo_dye_ball_hi;
},
function(){
const day_night_cycle_dial_hi = (() => {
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

  // 昼夜サイクル時計（60コマ）
  const gold = ramp("4a2a04 8a5408 c07c10 e09c18 ffcc38 ffe878 fff6b0 fffef0");
  const day = ramp("1c70c0 2c88d8 4ab0f0 56b8f4 8cd0f8 a8dcf4 ffe0b0 ffc888");
  const night = ramp("0c1038 141848 1c2058 242a6c 342c7c 4c3c90 7a58a8");
  const red = ramp("4a0a1c 99142c e32f3c ff6a5c ffd0c4");
  const sunR = ramp("c05010 e86818 ffa820 ffe048 fff8a0 ffffe0");
  const moonR = ramp("8c7c48 b0a060 d8c878 f8ec9c fffcd0 ffffff");
  const cx = 36, cy = 39;
  const frame = bake(() => {
    ell(cx, cy, 27.4, 27.4, (u, v, x, y) => {
      const r = Math.hypot(u, v), bevel = (r - 0.91) / 0.09;
      const k = 0.55 + (-u * 0.45 - v * 0.55) * (bevel > 0 ? 0.55 : -0.3) - Math.abs(bevel) * 0.12 + 0.1;
      return pick(gold, k + (noise(Math.atan2(v, u) * 22, r * 3) - 0.5) * 0.16, x, y);
    });
    ell(cx, cy, 22.8, 22.8, gold[6], gold[1]);
    for (let k = 0; k < 12; k++) {
      const a = (k * TAU) / 12, x = cx + Math.cos(a) * 25, y = cy + Math.sin(a) * 25;
      if (k % 3 === 0) ell(x, y, 1.4, 1.4, ball(gold, 0.3), gold[0]);
      else ell(x, y, 0.8, 0.8, gold[1], 0);
    }
  });
  const stars = [[0.9, 16], [2.3, 17], [1.1, 6], [2.0, 5], [0.45, 11], [2.7, 10], [1.55, 19], [0.25, 18.6], [2.9, 18]];
  const pointer = bake(() => {
    poly([29, 7, 43, 7, 36, 21.6], (u, v, x, y) => pick(red, (u < 0 ? 0.7 : 0.38) - v * 0.14, x, y));
    line(31, 8, 35.8, 19, red[18]);
    ell(36, 9, 3.3, 3.3, ball(gold, 0.04));
  });
  const hub = bake(() => {
    ell(cx, cy, 3.3, 3.3, ball(gold, 0));
    ell(cx, cy, 1.3, 1.3, ball(red, 0.05), gold[1]);
  });
  return animate((t) => {
    stamp(frame);
    const rot = (TAU * t) / 60, nx = -Math.sin(rot), ny = Math.cos(rot);
    shape(cx - 22.2, cy - 22.2, cx + 22.2, cy + 22.2, (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= 492, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, d = Math.sqrt(dx * dx + dy * dy), side = dx * nx + dy * ny, along = dx * ny - dy * nx;
      if (Math.abs(side) < 0.7) return gold[side < 0 ? 17 : 14];
      const rim = d > 19 ? -0.18 : 0;
      if (side < 0) return pick(day, clamp(-side < 9 ? 1 - (-side - 1) / 12 : 0.36 + (noise(along * 0.16, side * 0.5) - 0.5) * 0.2) + rim, x, y, 0.1);
      return pick(night, clamp(1 - side / 9, 0.3, 1) + rim + (fbm(along * 0.2, side * 0.2) - 0.5) * 0.3, x, y, 0.1);
    }, 0);
    const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    const sun = at(rot - Math.PI / 2, 12);
    for (let k = 0; k < 12; k++) {
      const a = (k * TAU) / 12 + rot, len = k % 2 ? 8.4 : 9.6;
      line(sun[0] + Math.cos(a) * 7, sun[1] + Math.sin(a) * 7, sun[0] + Math.cos(a) * len, sun[1] + Math.sin(a) * len, C("#fff070"), k % 2 ? 1 : 2);
    }
    ell(sun[0], sun[1], 5.9, 5.9, ball(sunR, 0.1), sunR[0]);
    const moon = at(rot + Math.PI / 2, 12);
    shape(moon[0] - 6.5, moon[1] - 6.5, moon[0] + 6.5, moon[1] + 6.5,
      (x, y) => (x - moon[0]) ** 2 + (y - moon[1]) ** 2 <= 42 && (x - moon[0] - 3) ** 2 + (y - moon[1] + 2) ** 2 > 28,
      (lx, ly, x, y) => pick(moonR, 0.72 - (lx - moon[0]) * 0.04 - (ly - moon[1]) * 0.05 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.4, x, y), night[0]);
    stars.forEach(([a, r], i) => {
      const p = at(rot + a, r);
      dot(p[0], p[1], WHITE, 2);
      if ((t + i * 5) % 12 < 6) spark(p[0] + 0.2, p[1] + 0.2, C("#a8b0f0"), i % 3 === 0 ? 4 : 2);
    });
    // 昼側の雲
    for (const [a, r] of [[-2.6, 16], [-0.55, 15]]) {
      const p = at(rot + a, r);
      for (const [ox, oy, rad] of [[-2, 0.5, 2], [0.4, -0.4, 2.6], [2.8, 0.6, 1.8]]) ell(p[0] + ox, p[1] + oy, rad, rad * 0.72, (u, v) => (v > 0.3 ? C("#d8ecfc") : WHITE), 0);
    }
    stamp(hub);
    // 金縁を走る光
    for (let a = 0; a < 0.5; a += 0.03) {
      const p = at(rot * 1 + 3.4 + a, 26.4);
      dot(p[0], p[1], Math.abs(a - 0.25) < 0.1 ? WHITE : gold[17], 2);
    }
    stamp(pointer);
    outline();
  });
})();
return day_night_cycle_dial_hi;
},
function(){
const spatial_rift_hi = (() => {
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

  // 空間の裂け目（60コマ）
  const voidR = ramp("06041a 0e0a2c 160e44 28185c 3c2478 5434a0", 18);
  const teal = C("#12305c");
  const shard = ramp("2a0c5c 4a1c90 8c48e0 c890ff f4e0ff");
  const pts = [[36, 7.2, 0], [39, 16, 0.55], [37, 21, 0.45], [42, 30, 1], [38, 37, 0.8], [41, 46, 0.85], [36, 55, 0.4], [37, 64.8, 0]];
  const left = [[33, 14, 0.4], [35, 22, 0.75], [30, 31, 0.9], [34, 38, 0.8], [31, 47, 0.75], [35, 55, 0.4]];
  // 揺らぎ模様は最初に一度だけ計算して使い回す
  const field = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) field[i] = noise((i & 63) * 0.34, (i >> 6) * 0.34);
  const cloud = (x, y) => field[((y & 63) << 6) | (x & 63)];
  return animate((t) => {
    const pulse = 0.5 - 0.5 * Math.cos((TAU * t) / 30), w = 7 + pulse * 9;
    const edgePts = (k) => {
      const p = [];
      for (const [x, y, q] of pts) p.push(x + q * (w + k) - 0.5, y);
      for (let i = left.length - 1; i >= 0; i--) p.push(left[i][0] - left[i][2] * (w + k) + 0.5, left[i][1]);
      return p;
    };
    // 紫の光る縁（外から内へ）
    poly(edgePts(6), (u, v, x, y) => (cloud(x >> 1, (y - t * 3) >> 1) > 0.55 ? C("#8c3ce0") : C("#6a2cb8")), C("#2c1060"));
    poly(edgePts(3.8), (u, v, x, y) => (cloud((x >> 1) + 21, (y + t * 2) >> 1) > 0.6 ? C("#d48cff") : C("#b45cff")), C("#8c3ce0"));
    poly(edgePts(1.2), C("#f4c8ff"), C("#e090ff"));
    const core = edgePts(-1.5);
    const drift = (TAU * t) / 60, dx = Math.round(Math.cos(drift) * 3), dy = Math.round(Math.sin(drift) * 3);
    poly(core, (u, v, x, y, lx, ly) => {
      const s = Math.sin(lx * 0.21 + ly * 0.13 + drift) + Math.sin(ly * 0.19 - lx * 0.08);
      const neb = cloud((x >> 2) + dx, (y >> 2) + dy) - 0.5;
      if (s < -1.3) return (x + y) % 3 ? teal : voidR[3];
      return pick(voidR, 0.22 + s * 0.2 + neb * 0.9, x, y, 0.12);
    }, WHITE);
    // 星
    for (let i = 0; i < 46; i++) {
      const x = 24 + hash(i, 1) * 24, y = 11 + hash(i, 2) * 48;
      if (!inPoly(core, x - 1, y) || !inPoly(core, x + 1.4, y)) continue;
      const on = (t + i * 7) % 20 < 10;
      dot(x, y, on ? WHITE : C("#8c9ce8"), i % 3 ? 1 : 2);
      if (i % 7 === 0 && on) spark(x, y, C("#a8d8ff"), 4);
    }
    outline();
    // 浮かぶ破片
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? 1 : -1, p = ((t + i * 3) % 30) / 30;
      const x = 36 + s * (12 + pulse * 7 + hash(i, 4) * 6 + p * 4), y = 10 + hash(i, 5) * 50 - p * 3;
      const r = 1.5 + hash(i, 6) * 2;
      poly([x - r, y, x + 1, y - r, x + r, y + 1, x - 1, y + r], (u, v, px, py) => pick(shard, (u + v < -0.2 ? 0.8 : u - v > 0.1 ? 0.3 : 0.56), px, py));
      line(x - r * 0.5, y, x + 0.8, y - r * 0.6, shard[19]);
    }
    // 稲光
    if (t % 10 < 5) {
      const k = Math.floor(t / 5);
      for (const s of [-1, 1]) {
        let x = 36 + s * (w + 5), y = 16 + hash(k + s + 3, 8) * 36;
        for (let i = 0; i < 4; i++) {
          const nx = x + s * 2.8, ny = y + (i % 2 ? -4 : 3.2) + (hash(k + i, s + 5) - 0.5) * 2;
          line(x, y + 0.7, nx, ny + 0.7, C("#a050f0"), 2);
          line(x, y, nx, ny, i < 3 ? WHITE : C("#c890ff"), i < 2 ? 2 : 1);
          if (i === 1) line(nx, ny, nx + s * 1.6, ny + 3.6, C("#c890ff"));
          x = nx; y = ny;
        }
      }
    }
  });
})();
return spatial_rift_hi;
},
function(){
const hagoromo_robe_hi = (() => {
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

  // 天女の羽衣（60コマ）
  const pastel = ["ffb4d4", "ffe0a0", "b4f4cc", "b0dcff", "d0bcff"].map((h) => C("#" + h));
  const shadeC = C("#6a4a9c"), edgeC = C("#6a4a8c");
  const base = [[8, 57], [17, 60], [20, 48], [13, 32], [22, 17], [36, 12], [50, 17], [59, 32], [52, 48], [55, 58], [64, 54]];
  const quad = new Array(8);
  return animate((t) => {
    const ph = (TAU * t) / 30;
    const pos = (q) => {
      const n = base.length - 1, i = Math.min(n - 1, Math.floor(q * n)), f = q * n - i;
      const p0 = base[Math.max(0, i - 1)], p1 = base[i], p2 = base[i + 1], p3 = base[Math.min(n, i + 2)];
      const cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
      const end = Math.pow(Math.abs(q - 0.5) * 2, 1.6);
      return [cr(p0[0], p1[0], p2[0], p3[0]) + Math.sin(q * 13 - ph) * end * 1.6,
        cr(p0[1], p1[1], p2[1], p3[1]) + Math.sin(q * 9 - ph + 1) * (0.8 + end * 1.6)];
    };
    const STEPS = 72, pts = [];
    for (let k = 0; k <= STEPS; k++) {
      const q = k / STEPS, a = pos(q), b = pos(Math.min(1, q + 0.004)), c = pos(Math.max(0, q - 0.004));
      const len = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1;
      const tw = Math.cos(q * 14 - ph);
      const half = (1.4 + 3.7 * Math.sin(Math.PI * (0.08 + q * 0.84))) * (0.4 + 0.6 * Math.abs(tw));
      pts.push({ q, x: a[0], y: a[1], nx: -(b[1] - c[1]) / len, ny: (b[0] - c[0]) / len, half, tw });
    }
    // 帯を短い四角に分けて塗る
    for (let k = 0; k < STEPS; k++) {
      const a = pts[k], b = pts[k + 1];
      quad[0] = a.x + a.nx * a.half; quad[1] = a.y + a.ny * a.half;
      quad[2] = b.x + b.nx * b.half + (b.x - a.x) * 0.3; quad[3] = b.y + b.ny * b.half + (b.y - a.y) * 0.3;
      quad[4] = b.x - b.nx * b.half + (b.x - a.x) * 0.3; quad[5] = b.y - b.ny * b.half + (b.y - a.y) * 0.3;
      quad[6] = a.x - a.nx * a.half; quad[7] = a.y - a.ny * a.half;
      const xs = [quad[0], quad[2], quad[4], quad[6]], ys = [quad[1], quad[3], quad[5], quad[7]];
      const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1;
      shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(quad, x + 0.011, y + 0.017), (lx, ly, x, y) => {
        const s = clamp(((lx - a.x) * dx + (ly - a.y) * dy) / L2);
        const q = a.q + s / STEPS, half = a.half + (b.half - a.half) * s, tw = a.tw + (b.tw - a.tw) * s;
        const o = clamp(((lx - a.x) * a.nx + (ly - a.y) * a.ny) / half, -1, 1), v = (o + 1) / 2;
        const hue = ((((q * 3 + v * 0.8 - t / 30) % 1) + 1) % 1) * 5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.5;
        const i = (Math.floor(hue) + 5) % 5, f = hue - Math.floor(hue);
        const col = f > 0.66 ? mix(pastel[i], pastel[(i + 1) % 5], (f - 0.66) * 2.2) : pastel[i];
        const side = tw < 0 ? v : 1 - v;
        const sheen = Math.abs(side - 0.3 - 0.12 * Math.sin(q * 30 - ph));
        if (side < 0.2) return mix(col, shadeC, 0.3);
        if (tw > 0.86 || sheen < 0.09) return mix(col, WHITE, 0.72);
        if (side > 0.86) return mix(col, WHITE, 0.5);
        // 薄布の織り目
        if (Math.abs(o - 0.34 * Math.sin(q * 9 + 1)) < 0.09) return mix(col, shadeC, 0.14);
        return (x + y * 2) % 5 === 0 ? mix(col, WHITE, 0.24) : col;
      }, 0);
    }
    outline(edgeC);
    for (let i = 0; i < 14; i++) {
      const p = ((t + i * 6) % 30) / 30;
      const x = [28, 45, 37, 14, 61, 33, 41, 24, 50, 18, 55, 31, 46, 9][i] + Math.sin(p * TAU + i) * 1.5;
      const y = [26, 29, 45, 58, 20, 55, 62, 38, 57, 8, 8, 30, 38, 24][i] + p * 6;
      if (p < 0.7) spark(x, Math.min(66, y), C(["#ffd860", "#ff9cc8", "#70d0ff"][i % 3]), i > 9 ? (p > 0.2 && p < 0.45 ? 3 : 2) : p > 0.2 && p < 0.45 ? 6 : 3);
    }
  });
})();
return hagoromo_robe_hi;
},
function(){
const tea_canister_chazutsu_hi = (() => {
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

  // 茶筒（60コマ）
  const bark = ramp("2c0c0c 4c1c18 6c2a1e 8a3424 b04c30 cc6c44 e88c60 ffc090");
  const metal = ramp("333a58 68718f 8890ac b0bad2 e4eaf8 ffffff");
  const gold = ramp("4c3408 8a6418 b08828 e0b038 ffe478 fff8d0");
  const bamboo = ramp("5c3814 8a5c24 d0a050 f0cc7c fff0c0 fffae8");
  const leaf = ramp("0e2c14 1c4c20 2c6c28 4a9434 70b848 a8e070");
  const low = (x) => 3 * Math.sqrt(Math.max(0, 1 - ((x - 26) / 17) ** 2));
  const can = bake(() => {
    shape(9, 30, 43, 65, (x, y) => x >= 9 && x <= 43 && y >= 30 && y <= 59 + low(x) * 1.67, (lx, ly, x, y) => {
      const u = (lx - 26) / 17;
      const ang = Math.asin(clamp(u, -1, 1));
      let k = light(u * 0.96, -0.1) * 0.74 + 0.06 + (fbm(ang * 9, ly * 0.14) - 0.5) * 0.24;
      // 樺の横筋（皮目）
      const row = Math.floor((ly - low(lx)) * 1.35), seg = noise(ang * 5.5 + row * 7.3, row * 1.9);
      if (seg > 0.73) k += 0.3; else if (seg < 0.2) k -= 0.2;
      if (u > -0.56 && u < -0.34) k += 0.12;
      return pick(bark, k, x, y, 0.05);
    });
    for (const y of [33, 60]) for (let x = 9; x <= 43; x += 0.44) {
      const yy = y + low(x), q = (x - 9) / 34;
      const k = q < 0.1 ? 0.4 : q < 0.24 ? 0.86 : q < 0.34 ? 1 : q < 0.5 ? 0.8 : q < 0.76 ? 0.56 : 0.26;
      for (let j = 0; j < 4; j++) set(PX(x), PX(yy) + j, pick(gold, j === 0 ? k + 0.18 : j === 3 ? k - 0.4 : k, PX(x), j));
    }
    ell(26, 30, 17.3, 5.3, (u, v, x, y) => pick(metal, 0.62 - u * 0.34 - v * 0.1, x, y));
    ell(26, 30, 14.2, 3.8, C("#2c2438"), metal[4]);
    for (let i = 0; i < 90; i++) {
      const a = hash(i, 31) * TAU, d = Math.sqrt(hash(i, 32)), x = 26 + Math.cos(a) * d * 12.4, y = 30.4 + Math.sin(a) * d * 2.6;
      line(x, y, x + 1.2, y + (hash(i, 33) - 0.5), leaf[i % 3 === 0 ? 15 : i % 3 === 1 ? 9 : 5], i % 2 ? 2 : 1);
    }
  });
  const lidAt = 10;
  const lidSide = bake(() => {
    shape(12, lidAt, 40, lidAt + 7.5, (x, y) => {
      const h = Math.sqrt(Math.max(0, 1 - ((x - 26) / 14.3) ** 2));
      return Math.abs(x - 26) <= 14.3 && y >= lidAt && y <= lidAt + 4 + 3 * h;
    }, (lx, ly, x, y) => {
      const u = (lx - 26) / 14.3;
      return pick(metal, light(u * 0.96, -0.1) * 0.9 + (u > -0.6 && u < -0.38 ? 0.18 : 0) + (noise(x * 0.04, y * 0.9) - 0.5) * 0.14, x, y);
    });
  });
  const lidTop = bake(() => {
    ell(26, lidAt + 1, 14.3, 3.7, (u, v, x, y) => pick(metal, 0.74 - u * 0.2 - v * 0.14 + (noise(Math.hypot(u, v) * 14, 2) - 0.5) * 0.22, x, y));
    ell(26.2, lidAt - 0.4, 4.6, 1.6, (u, v, x, y) => pick(gold, 0.42 - u * 0.2, x, y));
    rr(22.4, lidAt - 3.2, 8.4, 3, 1.4, (u, v, x, y) => pick(gold, 0.66 - u * 0.3 - v * 0.24, x, y));
    dot(23.6, lidAt - 2.8, WHITE, 3, 1);
  });
  const scoop = bake(() => {
    poly([58, 36, 63, 35, 60, 55, 54, 55], (u, v, x, y, lx, ly) => {
      const mid = 61 - (ly - 35) * 0.25 - 0.6;
      return pick(bamboo, (lx < mid ? 0.72 : 0.44) + (noise(lx * 2.4 + ly * 0.5, ly * 0.1) - 0.5) * 0.3, x, y);
    });
    line(58, 44, 62, 44, bamboo[4], 2);
    line(58.2, 45, 61.8, 45, bamboo[17]);
    ell(54, 58, 10.3, 7.3, ball(bamboo, 0.02));
    ell(54, 56, 7.8, 4.3, (u, v, x, y) => pick(leaf, 0.2 + v * 0.14, x, y), bamboo[2]);
    for (let i = 0; i < 70; i++) {
      const a = hash(i, 41) * TAU, d = Math.sqrt(hash(i, 42)), x = 53.6 + Math.cos(a) * d * 6, y = 55 + Math.sin(a) * d * 3 - (1 - d) * 1.4;
      line(x, y, x + 1.8, y - 0.9 + hash(i, 43), leaf[[3, 11, 15, 19][i % 4]], i % 3 ? 1 : 2);
    }
  });
  return animate((t) => {
    stamp(can);
    const u = (t + 6) % 60, ease = (a) => { const k = clamp(a); return k * k * (3 - 2 * k); };
    const down = u < 40 ? ease((u - 14) / 20) : 1 - ease((u - 46) / 12);
    const ly = 10 + down * 19, oy = Math.round((ly - lidAt) * Z);
    if (down < 0.95) stamp(lidSide, 0, oy);
    stamp(lidTop, 0, oy);
    stamp(scoop);
    outline();
    if (down > 0.98) { line(5, 28, 8.4, 29, C("#f0a020"), 2); line(44.6, 27, 48, 25, C("#f0a020"), 2); line(5.6, 33, 8, 32.6, C("#f0a020"), 2); }
    else if (u % 12 < 6) spark(47, ly + 1, gold[16], 6);
  });
})();
return tea_canister_chazutsu_hi;
}
]);
