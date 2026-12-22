window.pixelBatch("3181-hi",[
function(){
const analog_ammeter_hi = (() => {
  // 電流計　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const base = layer();
  const BLK = pal("#0a0912 #17162a #26253c #3a3856 #55537a #7a789e");
  const CRM = pal("#b8b098 #d8d2bc #eee8d4 #fff8e8 #ffffff");
  const PX = 82, PY = 98;
  // 台座
  poly(base, [[16, 114], [148, 114], [140, 142], [24, 142]], (x, y, u, v) => pick(BLK, clamp(0.55 - v * 0.35 - Math.abs(u - 0.3) * 0.15, 0, 0.999), x, y));
  rect(base, 16, 114, 132, 2, BLK[4]);
  // 筐体
  rbox(base, 20, 18, 144, 122, 12, (u, v, x, y) => pick(BLK, clamp(0.5 - v * 0.3 - u * 0.12 + (u < 0.03 || v < 0.025 ? 0.28 : 0), 0, 0.999), x, y, 0.3));
  rbox(base, 28, 26, 136, 110, 8, () => BLK[0]);
  rbox(base, 30, 28, 134, 108, 7, (u, v, x, y) => pick(CRM, clamp(0.75 + v * 0.05 - u * 0.1, 0, 0.999), x, y, 0.2));
  // 目盛り
  const ang0 = -56 * Math.PI / 180, ang1 = 56 * Math.PI / 180;
  retouch(base, 30, 28, 134, 108, (x, y, c) => {
    const dx = x + 0.5 - PX, dy = y + 0.5 - PY, r = Math.sqrt(dx * dx + dy * dy);
    const a = Math.atan2(dx, -dy);
    if (dy > 0 || a < ang0 - 0.06 || a > ang1 + 0.06) return 0;
    if (r < 60 && r > 36) {
      const deg = (a - ang0) * 180 / Math.PI;
      const m = ((deg % 5) + 5) % 5;
      const major = Math.abs(((deg + 2.5) % 28) - 2.5) < 1.6 || deg < 1.6 || deg > 110.4;
      if (m < 0.9 && r > (major ? 42 : 47) && r < 54) return BLK[1];
      if (r > 53.2 && r < 55 && a < ang1 + 0.02 && a > ang0 - 0.02) return a > 0.62 ? RED[2] : BLK[1];
      if (a > 0.62 && r > 55 && r < 58.5) return RED[3];
      return CRM[3];
    }
    return 0;
  });
  // ガラスの反射
  retouch(base, 30, 28, 134, 108, (x, y, c) => {
    const d = x + y * 0.6 - 80;
    return d > 0 && d < 9 && y < 90 && (c & 255) > 150 ? mix(c, WHITE, 0.8) : 0;
  });
  // 端子
  const term = (cx, R) => {
    ell(base, cx, 129, 9, 9, sph(SIL));
    ell(base, cx, 129, 6.4, 6.4, sph(R));
    ell(base, cx, 129, 2.6, 2.6, sph(SIL));
  };
  term(56, RED); term(108, pal("#0a0912 #1c1a2c #34324c #5a5878 #8a88a8"));
  outline(base, INK);
  const keys = [[0, -54], [6, -54], [16, 34], [22, 20], [26, 27], [30, 24], [38, 24], [54, -54], [60, -54]];
  const angAt = (t) => { for (let i = 0; i < keys.length - 1; i++) if (t <= keys[i + 1][0]) return keys[i][1] + (keys[i + 1][1] - keys[i][1]) * sm((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])); return -54; };
  return run((t, o) => {
    o.set(base);
    const a = angAt(t) * Math.PI / 180, sa = Math.sin(a), ca = Math.cos(a);
    const tx = PX + 52 * sa, ty = PY - 52 * ca, bx = PX - 9 * sa, by = PY + 9 * ca;
    cap(o, bx + 2, by + 2, tx + 2, ty + 2, 1, () => CRM[0], 0.6);
    cap(o, bx, by, tx, ty, 1.3, (tt, s, x, y) => (s > 0 ? RED[1] : RED[3]), 0.7);
    ell(o, PX, PY, 5.5, 5.5, sph(BLK)); ell(o, PX - 1, PY - 1, 1.5, 1.5, () => BLK[5]);
  });
})();
return analog_ammeter_hi;
},
function(){
const school_globe_hi = (() => {
  // 学習用地球儀　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const R = 40, GX = 84, GY = 66, TILT = 0.42;
  const base = layer();
  const OC = pal("#0c2a66 #164a9e #2270d0 #3a98ec #70c0ff #b8e4ff");
  const LAND = pal("#1c4a22 #2e7a30 #4ca444 #7ccc5c #b4ec84");
  const SAND = pal("#7a4a1c #a8742c #d0a048 #ecd078");
  const CLD = pal("#8a9cc0 #b8c8e4 #e0eaf8 #ffffff");
  const TW = 256, TH = 128;
  const land = new Float32Array(TW * TH), cld = new Float32Array(TW * TH);
  for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
    const a = i / TW * Math.PI * 2, lv = (j / TH - 0.5) * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    land[j * TW + i] = noise(2.2 * ca + 3 + lv * 0.2, 2.2 * sa + lv * 2.4 + 5) * 0.7 + noise(5 * ca + 9, 5 * sa + lv * 5.2) * 0.3;
    cld[j * TW + i] = noise(3 * ca + 30, 3 * sa + lv * 5 + 11) * 0.6 + noise(7 * ca + 50, 7 * sa + lv * 9) * 0.4;
  }
  const pix = [];
  const ph = TILT, cph = Math.cos(ph), sph_ = Math.sin(ph);
  for (let y = GY - R; y <= GY + R; y++) for (let x = GX - R; x <= GX + R; x++) {
    const nx = (x + 0.5 - GX) / R, ny = (y + 0.5 - GY) / R, d = nx * nx + ny * ny;
    if (d > 1) continue;
    const nz = Math.sqrt(1 - d);
    const lat = clamp(nx * sph_ - ny * cph, -1, 1), ex = nx * cph + ny * sph_;
    const lon = Math.atan2(ex, nz);
    const li = Math.floor((lon / (Math.PI * 2) + 0.5) * TW) & (TW - 1);
    const lj = clamp(Math.floor((Math.asin(lat) / Math.PI + 0.5) * TH), 0, TH - 1);
    const lit = clamp((-0.5 * nx - 0.6 * ny + 0.65 * nz + 0.25) / 1.15, 0, 1);
    pix.push({ i: y * S + x, li, lj, lit, d, lat, x, y });
  }
  const gold = (t, s, x, y) => pick(GOLD, clamp(0.85 - Math.abs(s - 0.3) * 0.9, 0, 0.999), x, y);
  const back = layer();
  // 台座
  ell(back, 84, 136, 32, 8, (nx, ny, x, y) => pick(WOOD, clamp(0.72 - ny * 0.3 - nx * 0.25 + 0.08 * Math.sin((nx * nx + ny * ny) * 14), 0, 0.999), x, y));
  ell(back, 84, 132, 20, 5, (nx, ny, x, y) => pick(WOOD, clamp(0.85 - nx * 0.3 - ny * 0.2, 0, 0.999), x, y));
  rbox(back, 76, 118, 90, 134, 3, (u, v, x, y) => pick(GOLD, clamp(0.9 - u * 0.8, 0, 0.999), x, y));
  // 金属の弧
  const N = 40, pts = [];
  for (let k = 0; k <= N; k++) { const a = Math.PI * k / N; const dx = -Math.cos(a), dy = Math.sin(a); const e = [Math.cos(ph), Math.sin(ph)], up = [Math.sin(ph), -Math.cos(ph)]; pts.push([GX + 49 * (up[0] * dy * 0 + (dx * e[0] * -1 + 0)) , 0]); }
  // 弧は地軸の左側を半円で回る
  pts.length = 0;
  for (let k = 0; k <= N; k++) {
    const a = Math.PI * k / N;
    const ux = Math.sin(ph), uy = -Math.cos(ph), ex2 = -Math.cos(ph), ey2 = -Math.sin(ph);
    pts.push([GX + 49 * (ux * Math.cos(a) + ex2 * Math.sin(a)), GY + 49 * (uy * Math.cos(a) + ey2 * Math.sin(a))]);
  }
  for (let k = 0; k < N; k++) cap(back, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 2.5, gold);
  const bot = pts[N];
  cap(back, bot[0], bot[1], 82, 122, 3, gold);
  ell(back, 82, 123, 6, 3, (nx, ny, x, y) => pick(GOLD, 0.7 - ny * 0.3, x, y));
  const top = pts[0];
  outline(back, INK);
  const frontL = layer();
  // 地軸の突起（地球の前）
  const ux = Math.sin(ph), uy = -Math.cos(ph);
  cap(frontL, GX + ux * 38, GY + uy * 38, GX + ux * 50, GY + uy * 50, 2.4, gold);
  cap(frontL, GX - ux * 38, GY - uy * 38, GX - ux * 50, GY - uy * 50, 2.4, gold);
  ell(frontL, GX + ux * 50, GY + uy * 50, 3.5, 3.5, sph(GOLD));
  outline(frontL, INK);
  const ring = layer();
  ell(ring, GX, GY, R + 1, R + 1, () => hex("#0c2050"));
  return run((t, o) => {
    o.set(back);
    over(o, ring);
    const sh = Math.round(t / 60 * TW);
    for (let k = 0; k < pix.length; k++) {
      const p = pix[k];
      const li = (p.li - sh + TW * 2) & (TW - 1);
      const ci = (p.li - sh * 2 + TW * 3) & (TW - 1);
      const lv = land[p.lj * TW + li], cv = cld[p.lj * TW + ci];
      let c;
      const lit = p.lit;
      if (Math.abs(p.lat) > 0.88 || (Math.abs(p.lat) > 0.8 && lv > 0.5)) c = pick(CLD, 0.35 + lit * 0.65, p.x, p.y, 0.3);
      else if (lv > 0.55) c = Math.abs(p.lat) < 0.32 && lv > 0.62 ? pick(SAND, lit, p.x, p.y, 0.3) : pick(LAND, 0.1 + lit * 0.9 + (lv - 0.55) * 0.3, p.x, p.y, 0.3);
      else c = pick(OC, 0.12 + lit * 0.88 + (lit > 0.88 && lv < 0.45 ? 0.1 : 0), p.x, p.y, 0.3);
      if (cv > 0.66 && Math.abs(p.lat) < 0.86) c = pick(CLD, 0.25 + lit * 0.75, p.x, p.y, 0.3);
      if (p.d > 0.86) c = mix(c, hex("#0c2050"), (p.d - 0.86) * 3.2);
      o[p.i] = c;
    }
    over(o, frontL);
  });
})();
return school_globe_hi;
},
function(){
const pocket_loupe_hi = (() => {
  // 観察用ルーペ　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const base = layer(), lens = layer();
  const BK = pal("#08070f #14122a #24223e #3a3860 #5a5888 #8a88b8");
  const GL = pal("#7ab4dc #a4d4f0 #cceaf8 #e8f6fc #ffffff");
  const CX = 82, CY = 100, HX = 60;
  // ケース
  cap(base, 82, 24, 82, 74, 9.5, (t, s, x, y) => pick(BK, clamp(0.7 - Math.abs(s + 0.3) * 0.9 + 0.05, 0, 0.999), x, y), 10.5);
  ell(base, 82, 100, 34, 34, (nx, ny, x, y) => pick(BK, clamp(0.62 - nx * 0.25 - ny * 0.3 + 0.2 * Math.sqrt(1 - nx * nx - ny * ny), 0, 0.999), x, y));
  ell(base, 82, 100, 29.5, 29.5, (nx, ny, x, y, d) => pick(BK, clamp(0.08 + d * 0.06 - ny * 0.05, 0, 0.999), x, y));
  ell(base, 82, 28, 3.2, 3.2, sph(SIL));
  ell(base, HX, 100, 3, 3, sph(SIL)); ell(base, HX, 100, 1, 1, () => SIL[1]);
  rect(base, 74, 36, 2, 26, BK[4]);
  outline(base, INK);
  // レンズ
  const glassSet = new Set(GL);
  ell(lens, CX, CY, 28, 28, (nx, ny, x, y, d) => (d > 0.74 ? pick(SIL, clamp(0.9 - nx * 0.45 - ny * 0.5 + (d > 0.94 ? -0.25 : 0), 0, 0.999), x, y) : pick(GL, clamp(0.5 - nx * 0.18 - ny * 0.2 + 0.3 * (1 - d), 0, 0.999), x, y, 0.3)));
  ell(lens, CX, CY, 20, 20, (nx, ny, x, y, d) => (d > 0.9 ? SIL[1] : 0));
  for (let k = 0; k < 8; k++) { const a = k * 0.78; ell(lens, CX + 24.4 * Math.cos(a), CY + 24.4 * Math.sin(a), 1.3, 1.3, () => SIL[1]); }
  line(lens, CX - 14, CY - 10, CX - 7, CY - 17, WHITE); line(lens, CX - 15, CY - 8, CX - 12, CY - 12, GL[3]);
  outline(lens, INK, 0.8);
  return run((t, o) => {
    o.set(base);
    const th = Math.PI * sm(pls(t, 6, 24, 34, 52));
    const cs = Math.cos(th);
    const sx = Math.max(Math.abs(cs), 0.14);
    const cx = HX + (CX - HX) * cs;
    rot(o, lens, CX, CY, 0, Math.round(cx - CX), 0, sx, 1);
    // 光が横切る
    const gl = pls(t, 28, 32, 36, 48) > 0 || t < 6 && false;
    if (t >= 30 && t <= 50) {
      const pos = cx - 26 + (t - 30) * 2.7;
      retouch(o, cx - 28 * sx - 1, CY - 28, cx + 28 * sx + 1, CY + 28, (x, y, c) => {
        if (!glassSet.has(c)) return 0;
        const d = Math.abs((x - pos) + (y - CY) * 0.4);
        return d < 3.5 ? WHITE : 0;
      });
    }
  });
})();
return pocket_loupe_hi;
},
function(){
const paint_bucket_hi = (() => {
  // 筆洗いバケツ　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const base = layer(), handle = layer();
  const WAT = pal("#2a7ab8 #4fa8dc #8cd4f4 #c4eeff #ffffff");
  const watSet = new Set(WAT);
  // 内側
  rbox(base, 22, 54, 142, 90, 8, (u, v, x, y) => pick(BLU, clamp(0.78 - v * 0.2, 0, 0.999), x, y));
  rbox(base, 27, 58, 137, 86, 6, (u, v, x, y) => BLU[0]);
  const tank = (x0, x1) => rbox(base, x0, 61, x1, 84, 4, (u, v, x, y) => {
    const w = pick(WAT, clamp(0.3 + v * 0.55 + (hash(x >> 1, y >> 1) > 0.93 ? 0.2 : 0) + 0.08 * Math.sin(x * 0.5 + y * 0.9), 0, 0.999), x, y, 0.3);
    return w;
  });
  tank(31, 79); tank(85, 133);
  rbox(base, 78, 58, 86, 88, 2, (u, v, x, y) => pick(BLU, clamp(0.9 - u * 0.5, 0, 0.999), x, y));
  // 前面
  rbox(base, 22, 80, 142, 140, 6, (u, v, x, y) => {
    let k = 0.62 - u * 0.12 + (u > 0.95 ? -0.2 : 0) + (u < 0.04 ? 0.25 : 0) - v * 0.15;
    if (v > 0.38 && v < 0.43) k -= 0.28; if (v >= 0.43 && v < 0.47) k += 0.22;
    if (v > 0.78 && v < 0.82) k -= 0.25; if (v >= 0.82 && v < 0.86) k += 0.2;
    if (Math.abs(u - 0.5) < 0.012) k -= 0.2;
    return pick(BLU, clamp(k, 0, 0.999), x, y, 0.35);
  });
  rbox(base, 22, 80, 142, 86, 4, (u, v, x, y) => pick(BLU, clamp(0.85 - v * 0.4, 0, 0.999), x, y));
  ell(base, 28, 72, 3.5, 3.5, sph(SIL)); ell(base, 136, 72, 3.5, 3.5, sph(SIL));
  rect(base, 98, 108, 18, 8, BLU[4]); rect(base, 98, 108, 18, 1, BLU[5]);
  outline(base, INK);
  // 持ち手
  const HP = [];
  for (let k = 0; k <= 40; k++) { const a = Math.PI * k / 40; HP.push([82 - 54 * Math.cos(a), 72 - 46 * Math.sin(a), k]); }
  for (let k = 0; k < 40; k++) {
    const mid = k >= 13 && k < 27;
    cap(handle, HP[k][0], HP[k][1], HP[k + 1][0], HP[k + 1][1], mid ? 4.3 : 2.2, (t, s, x, y) => (mid ? pick(BONE, clamp(0.98 - Math.abs(s - 0.3) * 0.75, 0, 0.999), x, y) : pick(SIL, clamp(0.9 - Math.abs(s - 0.2) * 0.8, 0, 0.999), x, y)));
  }
  outline(handle, INK);
  return run((t, o) => {
    o.set(base);
    // 波紋
    for (let k = 0; k < 2; k++) {
      const p = ((t / 60) * 1.0 + k * 0.5) % 1;
      const rx = 3 + 20 * p, ry = rx * 0.38;
      retouch(o, 86, 62, 132, 84, (x, y, c) => {
        if (!watSet.has(c)) return 0;
        const d = Math.sqrt(((x + 0.5 - 109) / rx) ** 2 + ((y + 0.5 - 73) / ry) ** 2);
        return Math.abs(d - 1) < 0.14 / (0.4 + p) && bay(x, y) < 1 - p * 0.9 ? WAT[4] : 0;
      });
    }
    retouch(o, 31, 61, 79, 84, (x, y, c) => (watSet.has(c) && hash(x + t * 3, y) > 0.995 ? WAT[4] : 0));
    if (t >= 24 && t < 34) star(o, 48, 70, t < 28 || t > 31 ? 1 : 2, WAT[4], WAT[3]);
    rot(o, handle, 82, 72, 0.05 * sn(t, 2), 0, 0);
  });
})();
return paint_bucket_hi;
},
function(){
const plaster_bust_hi = (() => {
  // 石膏像　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const base = layer();
  const PL = pal("#5e5a78 #8c88a4 #b4b0c8 #d6d4e4 #ece9f4 #fafaff #ffffff");
  const sh = (u, v, x, y, k = 0.9) => pick(PL, clamp(k - u * 0.5 - v * 0.08, 0, 0.999), x, y, 0.3);
  // 台座
  rbox(base, 42, 118, 122, 146, 3, (u, v, x, y) => pick(PL, clamp((v < 0.22 ? 1 : 0.82) - u * 0.4 - (v > 0.9 ? 0.15 : 0) + (u < 0.02 ? 0.12 : 0), 0, 0.999), x, y, 0.3));
  rect(base, 42, 118, 80, 1, PL[6]);
  rect(base, 46, 128, 72, 1, PL[2]);
  // 肩と胸
  poly(base, [[40, 120], [42, 108], [52, 98], [68, 92], [96, 92], [112, 98], [122, 108], [124, 120]], (x, y, u, v) => {
    let k = 0.92 - u * 0.55 + (1 - v) * 0.06;
    const f = (x - 54) * 0.6 + (y - 94);
    if (Math.abs(f - 18) < 1.5) k -= 0.28;
    if (Math.abs(f - 19.8) < 1.2) k += 0.12;
    if (Math.abs((x - 100) * 0.5 - (y - 100)) < 1) k -= 0.2;
    return pick(PL, clamp(k, 0, 0.999), x, y, 0.3);
  });
  // 首
  rbox(base, 72, 76, 94, 100, 6, (u, v, x, y) => pick(PL, clamp(0.85 - u * 0.65 - (v < 0.2 ? 0.2 : 0), 0, 0.999), x, y, 0.3));
  line(base, 76, 84, 82, 98, PL[2]); line(base, 90, 84, 86, 98, PL[1]);
  // 髪のかたまり
  ell(base, 83, 40, 25, 21, sph(PL));
  const curl = (cx, cy, r) => {
    ell(base, cx, cy, r, r, (nx, ny, x, y, d) => {
      let k = clamp((-0.55 * nx - 0.6 * ny + 0.55 * Math.sqrt(1 - d) + 0.3) / 1.1, 0, 0.999);
      const sp = Math.sqrt((nx - 0.1) ** 2 + (ny - 0.15) ** 2);
      if (sp > 0.28 && sp < 0.42 && nx < 0.3) k -= 0.28;
      if (d > 0.82) k -= 0.15;
      return pick(PL, k, x, y, 0.2);
    });
  };
  for (let a = 3.05; a < 6.45; a += 0.32) curl(83 + 24 * Math.cos(a), 44 + 24 * Math.sin(a), 7.2);
  for (let a = 3.3; a < 6.2; a += 0.4) curl(83 + 15 * Math.cos(a), 38 + 15 * Math.sin(a), 6.5);
  for (const [cx, cy] of [[70, 44], [96, 44], [62, 54], [104, 54]]) curl(cx, cy, 6.2);
  // 顔
  ell(base, 84, 58, 18, 22, (nx, ny, x, y, d) => pick(PL, clamp((-0.5 * nx - 0.45 * ny + 0.55 * Math.sqrt(1 - d) + 0.42) / 1.0, 0, 0.999), x, y, 0.3));
  ell(base, 84, 72, 10, 7, (nx, ny, x, y, d) => pick(PL, clamp(0.78 - nx * 0.3 - ny * 0.15, 0, 0.999), x, y, 0.3));
  // 前髪
  for (const [cx, cy, r] of [[70, 42, 6], [78, 38, 6.4], [88, 37, 6.4], [97, 41, 6], [65, 50, 5.4], [102, 49, 5.4]]) curl(cx, cy, r);
  // 顔立ち
  const shd = (x, y, c) => { if (x >= 0 && y >= 0) base[Math.round(y) * S + Math.round(x)] = c; };
  ell(base, 61, 58, 3, 6, sph(PL));
  for (const ex of [-8.5, 9]) {
    ell(base, 84 + ex, 56, 5.6, 3.6, (nx, ny, x, y, d) => (ny < -0.2 ? PL[0] : PL[1]));
    ell(base, 84 + ex, 56.6, 3.6, 2.2, (nx, ny, x, y, d) => (d > 0.5 ? PL[3] : PL[5]));
    ell(base, 84 + ex + 0.6, 56.8, 1.4, 1.4, () => PL[2]);
  }
  for (let i = -14; i <= 14; i++) { const bx = 84 + i, by = 52.6 - Math.abs(i) * 0.12 + (i < 0 ? 0 : 0.5); if (Math.abs(i) > 3) shd(bx, by, PL[1]); }
  cap(base, 83, 56, 84.5, 66, 1.8, (t, s, x, y) => (s < 0 ? PL[6] : PL[2]), 2.6);
  ell(base, 84.5, 67, 4.2, 1.8, (nx, ny) => (ny > 0 ? PL[2] : PL[1]));
  rect(base, 79, 72, 11, 1, PL[1]); rect(base, 80, 73, 9, 1, PL[3]); rect(base, 81, 71, 7, 1, PL[2]);
  rect(base, 80, 78, 7, 1, PL[3]);
  outline(base, INK, 0.62);
  const warm = hex("#fff4d8");
  return run((t, o) => {
    o.set(base);
    const pos = -30 + t * 3.6;
    retouch(o, 38, 20, 126, 146, (x, y, c) => {
      const d = Math.abs(x * 0.85 + y * 0.5 - pos);
      return d < 12 ? mix(c, warm, 0.5 * (1 - d / 12)) : 0;
    });
  });
})();
return plaster_bust_hi;
},
function(){
const wooden_mannequin_hi = (() => {
  // デッサン人形　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const WD = pal("#6e4220 #96602c #bc8444 #d8a460 #eec486 #fcdca8");
  const JT = pal("#3e200c #5e3414 #84501e #a8702c #c8964a");
  const wd = (k, x, y) => pick(WD, clamp(k + (noise(x * 0.4, y * 0.07) - 0.5) * 0.32 + (hash(x, y) > 0.96 ? -0.08 : 0), 0, 0.999), x, y, 0.3);
  const limb = (t, s, x, y) => wd(0.95 - Math.abs(s - 0.3) * 0.8, x, y);
  const jt = (L, x, y, r) => ell(L, x, y, r, r, (nx, ny, X, Y, d) => pick(JT, clamp((-0.5 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.25) / 1.1, 0, 0.999), X, Y, 0.3));
  const wsph = (L, x, y, rx, ry) => ell(L, x, y, rx, ry, (nx, ny, X, Y, d) => wd((-0.5 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.25) / 1.1, X, Y));
  const mx = (x) => 164 - x;
  const base = layer(), up = layer(), fore = layer();
  // 台座
  ell(base, 82, 141, 32, 6.5, (nx, ny, x, y) => wd(0.7 - ny * 0.3 - nx * 0.2, x, y));
  ell(base, 82, 139, 26, 4, (nx, ny, x, y) => wd(0.9 - ny * 0.3 - nx * 0.25, x, y));
  // 脚
  for (const f of [(x) => x, mx]) {
    cap(base, f(72), 90, f(70), 110, 6, limb, 5);
    cap(base, f(70), 113, f(69), 133, 4.6, limb, 3.6);
    jt(base, f(70), 112, 5.4); jt(base, f(69), 135, 3.8);
    rbox(base, f === mx ? mx(60) - 18 + 18 - 0 : 60, 134, f === mx ? 104 : 78, 142, 3, (u, v, x, y) => wd(0.9 - v * 0.4 - u * 0.2, x, y));
    jt(base, f(72), 88, 5.6);
  }
  // 胴
  wsph(base, 82, 82, 14, 8);
  jt(base, 82, 72, 7.5);
  ell(base, 82, 56, 18, 15, (nx, ny, x, y, d) => wd((-0.45 * nx - 0.4 * ny + 0.6 * Math.sqrt(1 - d) + 0.3) / 1.05 + (ny > 0.7 ? -0.1 : 0), x, y));
  cap(base, 82, 40, 82, 46, 3.6, limb);
  jt(base, 82, 39, 4);
  wsph(base, 82, 27, 9.5, 11.5);
  rect(base, 76, 28, 3, 1, JT[3]);
  // 左腕
  cap(base, 63, 50, 59, 68, 4.4, limb, 3.8); jt(base, 59, 70, 4.4);
  cap(base, 59, 71, 57, 90, 3.6, limb, 3.1);
  wsph(base, 57, 95, 3.6, 5.2); wsph(base, 53, 95, 1.8, 3);
  jt(base, 63, 49, 6.2); jt(base, 101, 49, 6.2);
  outline(base, INK, 0.7);
  // 右腕（上腕と前腕）
  cap(up, 101, 50, 105, 68, 4.4, limb, 3.8); jt(up, 105, 70, 4.4); jt(up, 101, 49, 6.2);
  cap(fore, 105, 71, 107, 90, 3.6, limb, 3.1);
  wsph(fore, 107, 95, 3.6, 5.2); wsph(fore, 111, 95, 1.8, 3);
  outline(up, INK, 0.7); outline(fore, INK, 0.7);
  return run((t, o) => {
    o.set(base);
    const a = -1.9 * sm(pls(t, 6, 22, 38, 54));
    const a2 = -1.1 * sm(pls(t, 12, 26, 36, 50)) + 0.16 * sn(t, 4) * pls(t, 26, 28, 34, 36);
    rot(o, up, 101, 50, a, 0, 0);
    const E = rotPt(101, 50, 105, 70, a);
    rot(o, fore, 105, 70, a + a2, E[0] - 105, E[1] - 70);
  });
})();
return wooden_mannequin_hi;
},
function(){
const glockenspiel_hi = (() => {
  // 鉄琴　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const base = layer();
  const FRM = pal("#2a1208 #4a2410 #6e3a1a #92542a #b87438");
  const MH = pal("#0c0b14 #1e1c30 #34324e #5a587a #8a88a8");
  const N = 10, PITCH = 10.4, BW = 8.6, X0 = 34, BOT = 112;
  const barX = (i) => X0 + i * PITCH, barTop = (i) => BOT - (68 - i * 4.8);
  // 木枠
  poly(base, [[24, 32], [144, 82], [144, 130], [24, 130]], (x, y, u, v) => {
    const g = noise(x * 0.07, y * 0.55) * 0.3;
    return pick(FRM, clamp(0.55 - v * 0.18 + g - (x > 140 ? 0.1 : 0), 0, 0.999), x, y, 0.3);
  });
  poly(base, [[24, 32], [144, 82], [144, 88], [24, 38]], (x, y) => FRM[4]);
  rbox(base, 24, 118, 144, 132, 3, (u, v, x, y) => pick(FRM, clamp(0.78 - v * 0.55 + (noise(x * 0.06, y * 0.6) - 0.5) * 0.2, 0, 0.999), x, y, 0.3));
  poly(base, [[30, 44], [138, 88], [138, 118], [30, 118]], (x, y, u, v) => FRM[0]);
  const bars = [];
  for (let i = 0; i < N; i++) {
    const x = barX(i), tp = barTop(i);
    rbox(base, x, tp, x + BW, BOT, 2, (u, v, X, Y) => pick(SIL, clamp(cyl(u) * 0.85 + 0.12 - (v < 0.04 ? -0.15 : 0) - (Y > BOT - 3 ? 0.18 : 0), 0, 0.999), X, Y, 0.3));
    rect(base, Math.round(x + BW / 2 - 1), tp + 4, 2, 2, SIL[0]);
    rect(base, Math.round(x + BW / 2 - 1), BOT - 7, 2, 2, SIL[0]);
    rect(base, Math.round(x + 1), tp + 2, 1, BOT - tp - 5, SIL[6]);
    bars.push([Math.round(x), tp, Math.round(x + BW), BOT]);
  }
  outline(base, INK);
  // マレット
  const mal = [{ g: [100, 16], bar: 3, hit: 8 }, { g: [134, 34], bar: 7, hit: 23 }];
  for (const m of mal) {
    const bx = barX(m.bar) + BW / 2, by = barTop(m.bar) - 6;
    m.L = Math.hypot(bx - m.g[0], by - m.g[1]);
    m.a0 = Math.atan2(by - m.g[1], bx - m.g[0]);
  }
  const stickC = (t, s, x, y) => pick(WOOD, clamp(0.95 - Math.abs(s - 0.2) * 0.9, 0, 0.999), x, y);
  const hitD = (t, h) => { let d = ((t - h) % 30 + 30) % 30; return d; };
  return run((t, o) => {
    o.set(base);
    for (const m of mal) {
      const d = hitD(t, m.hit);
      const dd = d > 15 ? 30 - d : d;
      const f = sm(dd / 9);
      const a = m.a0 + 0.5 * f;
      const hx = m.g[0] + m.L * Math.cos(a), hy = m.g[1] + m.L * Math.sin(a);
      // 叩かれた音板の光
      if (d < 7) {
        const k = 1 - d / 7, bb2 = bars[m.bar];
        retouch(o, bb2[0], bb2[1], bb2[2], bb2[3], (x, y, c) => mix(c, WHITE, 0.8 * k));
        if (d < 4) star(o, (bb2[0] + bb2[2]) / 2, bb2[1] - 3, 3 - d, WHITE, hex("#bfe8ff"));
      }
      const ex = m.g[0] + (m.g[0] - hx) / m.L * 9, ey = m.g[1] + (m.g[1] - hy) / m.L * 9;
      cap(o, ex + 1, ey + 1, hx, hy + 1, 1.8, () => INK);
      cap(o, ex, ey, hx, hy, 1.7, stickC);
      ell(o, hx, hy, 6.4, 6.4, () => INK);
      ell(o, hx, hy, 5.4, 5.4, (nx, ny, x, y, dd2) => pick(MH, clamp((-0.5 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - dd2) + 0.15) / 1.1, 0, 0.999), x, y));
      rect(o, Math.round(hx - 2), Math.round(hy - 3), 2, 1, MH[4]);
    }
  });
})();
return glockenspiel_hi;
},
function(){
const school_handbell_hi = (() => {
  // ハンドベル　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const bell = layer();
  const BK = pal("#08070f #14122a #24223e #3a3860 #5a5888 #8a88b8");
  const PX = 82, PY = 22;
  const rad = (y) => {
    if (y < 62) return 0;
    const u = (y - 62) / 66;
    return 9 + 29 * Math.pow(u, 2.3) + (y > 120 ? (y - 120) * 0.5 : 0);
  };
  // 持ち手
  cap(bell, 82, 22, 82, 64, 5.8, (t, s, x, y) => pick(BK, clamp(0.78 - Math.abs(s + 0.3) * 0.95, 0, 0.999), x, y), 6.6);
  for (let y = 30; y < 58; y += 5) rect(bell, 77, y, 10, 1, BK[1]);
  ell(bell, 82, 17, 6, 4, (nx, ny, x, y) => pick(BK, clamp(0.5 - ny * 0.3 - nx * 0.2, 0, 0.999), x, y));
  ell(bell, 82, 17, 2.6, 1.8, () => hex("#c88a4a"));
  // 鐘本体
  for (let y = 62; y <= 130; y++) {
    const r = rad(y);
    for (let x = Math.floor(82 - r); x <= Math.ceil(82 + r); x++) {
      const u = (x + 0.5 - (82 - r)) / (2 * r);
      if (u < 0 || u > 1) continue;
      let k = clamp(1.0 - Math.abs(u - 0.3) * 1.35, 0, 0.999);
      const v = (y - 62) / 68;
      if (u > 0.78 && u < 0.88) k = Math.min(0.999, k + 0.18);
      if (Math.abs(u - 0.3) < 0.04 && v > 0.1 && v < 0.85) k = 0.999;
      if (y > 98 && y < 101) k -= 0.28; if (y >= 101 && y < 103) k += 0.12;
      if (y > 112 && y < 114) k -= 0.28; if (y >= 114 && y < 116) k += 0.12;
      if (y > 122) k -= 0.1;
      bell[y * S + x] = pick(GOLD, clamp(k, 0, 0.999), x, y, 0.3);
    }
  }
  rbox(bell, 72, 58, 92, 66, 3, (u, v, x, y) => pick(GOLD, clamp(0.95 - Math.abs(u - 0.3) * 1.2, 0, 0.999), x, y));
  ell(bell, 82, 129, 38.5, 6.5, (nx, ny, x, y, d) => (ny > 0.0 && d > 0.75 ? pick(GOLD, 0.3 + (1 - ny) * 0.3 + (nx < 0 ? 0.1 : 0), x, y) : pick(GOLD, d < 0.5 ? 0.02 : 0.15, x, y)));
  ell(bell, 82, 132, 6, 5, sph(GOLD));
  outline(bell, INK);
  return run((t, o) => {
    const a = 0.2 * sn(t, 2);
    rot(o, bell, PX, PY, a, 0, 0);
    // 縁の音の輝き（振れが端に来たとき）
    const k = Math.abs(sn(t, 2));
    if (k > 0.88) {
      const sg = a > 0 ? 1 : -1;
      const P = rotPt(PX, PY, 82 - sg * 38, 128, a);
      star(o, P[0] - sg * 5, P[1] - 4, k > 0.97 ? 4 : 2, WHITE, hex("#fff0a0"));
    }
  });
})();
return school_handbell_hi;
},
function(){
const sewing_kit_hi = (() => {
  // 裁縫セット　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const lid = layer(), base = layer(), front = layer();
  const LB = pal("#3a6ea8 #5a96cc #7cb8e8 #a4d4f8 #cce8ff #ecf8ff");
  const IN = pal("#0c1a34 #172c52 #234274");
  const LN = pal("#e8b4c4 #f6ccd8 #fce0e8 #fff4f4");
  // 蓋（内側が見える）
  rbox(lid, 24, 12, 140, 74, 9, (u, v, x, y) => pick(LB, clamp(0.78 - v * 0.2 - u * 0.1 + (v < 0.04 ? 0.15 : 0), 0, 0.999), x, y, 0.3));
  rbox(lid, 30, 18, 134, 70, 6, (u, v, x, y) => {
    let k = 0.55 + v * 0.12;
    const q = ((x + y) % 8 + 8) % 8, q2 = ((x - y) % 8 + 8) % 8;
    if (q === 0 || q2 === 0) k -= 0.16;
    const edge = Math.min(x - 32, 133 - x, y - 20, 69 - y);
    if (edge === 0 && (x + y) % 4 < 2) k = 0.15;
    return pick(LN, clamp(k, 0, 0.999), x, y, 0.2);
  });
  rect(lid, 34, 40, 96, 5, hex("#fafafa")); rect(lid, 34, 44, 96, 1, hex("#c8c8d8")); rect(lid, 34, 40, 96, 1, WHITE);
  for (let i = 0; i < 6; i++) { rect(lid, 42 + i * 14, 26, 1, 20, i & 1 ? SIL[4] : GOLD[5]); ell(lid, 42 + i * 14, 27, 1.5, 1.5, () => (i & 1 ? hex("#e03c50") : hex("#3a78e0"))); }
  outline(lid, INK);
  // 中身
  rbox(base, 28, 62, 136, 96, 4, (u, v, x, y) => pick(IN, clamp(0.2 + v * 0.7, 0, 0.999), x, y, 0.2));
  const spool = (x0, c) => {
    rbox(base, x0, 55, x0 + 20, 61, 2, (u, v, x, y) => pick(WOOD, clamp(0.95 - u * 0.5, 0, 0.999), x, y));
    rbox(base, x0, 86, x0 + 20, 92, 2, (u, v, x, y) => pick(WOOD, clamp(0.7 - u * 0.5, 0, 0.999), x, y));
    rbox(base, x0 + 2, 60, x0 + 18, 87, 1, (u, v, x, y) => pick(c, clamp(1 - Math.abs(u - 0.33) * 1.3 - (((y + (x >> 1)) % 4 === 0) ? 0.22 : 0), 0, 0.999), x, y, 0.2));
  };
  spool(38, RED); spool(62, GOLD);
  spool(110, pal("#0e5a54 #1a8a7c #34b8a0 #78e0c8 #c0f8e8"));
  // 針山
  ell(base, 92, 76, 13, 11, (nx, ny, x, y, d) => { let k = (-0.5 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.1; if (Math.abs(nx) < 0.06 || Math.abs(nx - 0.55) < 0.05 || Math.abs(nx + 0.55) < 0.05) k -= 0.2; return pick(RED, clamp(k, 0, 0.999), x, y, 0.3); });
  poly(base, [[86, 66], [92, 62], [98, 66], [92, 69]], () => GRN[3]);
  for (const [px, py, c] of [[84, 70, "#ffd23a"], [100, 68, "#ffffff"], [97, 77, "#4a8af0"], [86, 80, "#ff8fb5"]]) { line(base, px, py, px - 3, py - 7, SIL[4]); ell(base, px - 3.5, py - 8, 2, 2, () => hex(c)); }
  outline(base, INK);
  // 前面
  rbox(front, 22, 90, 142, 140, 7, (u, v, x, y) => pick(LB, clamp(0.82 - v * 0.38 - u * 0.15 + (v < 0.06 ? 0.2 : 0) + (u < 0.02 ? 0.15 : 0), 0, 0.999), x, y, 0.3));
  rect(front, 24, 92, 116, 1, LB[5]);
  rect(front, 24, 112, 116, 1, LB[1]); rect(front, 24, 113, 116, 1, LB[4]);
  rbox(front, 74, 94, 90, 118, 3, (u, v, x, y) => pick(GOLD, clamp(0.95 - u * 0.5 - v * 0.2, 0, 0.999), x, y));
  ell(front, 82, 106, 2.5, 2.5, () => GOLD[1]);
  rbox(front, 30, 96, 42, 102, 2, (u, v, x, y) => SIL[3]); rbox(front, 122, 96, 134, 102, 2, (u, v, x, y) => SIL[3]);
  outline(front, INK);
  return run((t, o) => {
    const op = t < 6 ? 0 : t < 18 ? sm((t - 6) / 12) : t < 30 ? 1 : t < 35 ? 1 - sm((t - 30) / 5) : 0;
    const bounce = t >= 35 && t < 42 ? 0.04 * Math.sin((t - 35) / 7 * Math.PI) : 0;
    rot(o, lid, 82, 74, 0, 0, 0, 1, 0.78 + 0.22 * op + bounce);
    over(o, base, 0, -Math.round(op * 2));
    over(o, front);
  });
})();
return sewing_kit_hi;
},
function(){
const kendo_men_hi = (() => {
  // 剣道の面　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const NV = pal("#0a1030 #14204e #1f3a82 #2e56b8 #4a7ae0 #82a8f8");
  const wingL = layer(), wingR = layer(), base = layer();
  const stitch = (x, y, k) => ((y % 5 === 0) && ((x + (y / 5 | 0) * 2) % 4 < 2)) ? k - 0.22 : k;
  const wing = (L, f) => {
    poly(L, [[f(46), 48], [f(66), 56], [f(60), 82], [f(54), 112], [f(40), 116], [f(26), 108], [f(30), 70]], (x, y, u, v) => {
      const uu = f(0) === 0 ? u : 1 - u;
      let k = 0.62 - (1 - v) * 0.0 - Math.abs(uu - 0.5) * 0.2 + (uu < 0.15 ? -0.1 : 0);
      k = stitch(x, y, k);
      if (y > 111 || (x < 30 && f(0) === 0) || (x > 134 && f(0) !== 0)) k = 0.15;
      return pick(NV, clamp(k, 0, 0.999), x, y, 0.3);
    });
    cap(L, f(30), 70, f(26), 108, 1.4, () => RED[3]);
    cap(L, f(26), 108, f(40), 116, 1.4, () => RED[2]);
  };
  wing(wingL, (x) => x); wing(wingR, (x) => 164 - x);
  outline(wingL, INK, 0.8); outline(wingR, INK, 0.8);
  // 垂れ（のど）
  rbox(base, 56, 114, 108, 140, 6, (u, v, x, y) => pick(NV, clamp(stitch(x, y, 0.55 - v * 0.2 - Math.abs(u - 0.4) * 0.2), 0, 0.999), x, y, 0.3));
  rect(base, 58, 134, 48, 2, RED[2]); rect(base, 58, 134, 48, 1, RED[3]);
  // 面ぶとん（頭）
  ell(base, 82, 46, 40, 28, (nx, ny, x, y, d) => pick(NV, clamp(stitch(x, y, (-0.4 * nx - 0.55 * ny + 0.6 * Math.sqrt(1 - d) + 0.3) / 1.05), 0, 0.999), x, y, 0.3));
  // 額の赤帯
  rbox(base, 48, 62, 116, 71, 4, (u, v, x, y) => pick(RED, clamp(1.05 - v * 0.8 - u * 0.2, 0, 0.999), x, y));
  // 面金
  const CX = 82, CY = 92;
  ell(base, CX, CY, 29, 31, (nx, ny, x, y, d) => (d > 0.8 ? pick(SIL, clamp(0.85 - nx * 0.3 - ny * 0.45, 0, 0.999), x, y) : hex("#0a0e20")));
  const cage = (x, y) => {
    const nx = (x + 0.5 - CX) / 29, ny = (y + 0.5 - CY) / 31;
    return nx * nx + ny * ny <= 0.84;
  };
  paint(base, 52, 62, 113, 124, (x, y) => {
    if (!cage(x, y)) return 0;
    const hz = (y - 66) % 5 === 0, vt = ((x - CX + 40) % 6) === 0;
    if (hz || vt) return pick(SIL, clamp(0.7 - (x - CX) * 0.01 - (y - CY) * 0.012 + (hz && vt ? 0.2 : 0), 0, 0.999), x, y, 0.3);
    return (x + y) % 7 === 0 ? hex("#14183a") : 0;
  });
  // あご
  ell(base, 82, 125, 16, 8, (nx, ny, x, y, d) => pick(RED, clamp(0.8 - ny * 0.35 - nx * 0.2, 0, 0.999), x, y));
  outline(base, INK, 0.8);
  return run((t, o) => {
    rot(o, wingL, 52, 52, 0.045 * sn(t, 3), 0, 0);
    rot(o, wingR, 112, 52, -0.045 * sn(t, 3, 0.1), 0, 0);
    over(o, base);
    const pos = 70 + t * 2.3;
    retouch(o, 52, 62, 113, 124, (x, y, c) => {
      if ((c & 255) < 140) return 0;
      const d = Math.abs(x * 0.8 + y * 0.6 - pos);
      return d < 4 ? WHITE : 0;
    });
  });
})();
return kendo_men_hi;
}
]);
