window.pixelBatch("3191-hi",[
function(){
const kyudo_bow_hi = (() => {
  // 弓道の和弓　12fps・60コマ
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
  const bow = layer();
  const LQ = pal("#05040a #0e0c1c #1c1a34 #2e2c52 #48467a #8a88c8");
  const P = [[108, 16], [34, 40], [34, 112], [94, 148]];
  const bz = (u) => { const v = 1 - u; const f = (i) => v * v * v * P[0][i] + 3 * v * v * u * P[1][i] + 3 * v * u * u * P[2][i] + u * u * u * P[3][i]; return [f(0), f(1)]; };
  const N = 90;
  const pts = []; for (let k = 0; k <= N; k++) pts.push(bz(k / N));
  for (let k = 0; k < N; k++) {
    const u = k / N, r = 3.6 + 1.6 * Math.sin(Math.PI * u);
    const grip = u > 0.55 && u < 0.69;
    cap(bow, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], grip ? 6 : r, (t, s, x, y) => {
      if (grip) {
        const wrap = ((k * 2 + (s > 0 ? 1 : 0)) % 4) < 1;
        return pick(BONE, clamp(1.1 - Math.abs(s - 0.35) * 0.6 - (wrap ? 0.3 : 0), 0, 0.999), x, y, 0.3);
      }
      return pick(LQ, clamp(0.3 + 0.62 * Math.exp(-(((s + 0.45) / 0.3) ** 2)) - (s > 0.4 ? 0.1 : 0) + (u < 0.07 || u > 0.93 ? 0.08 : 0), 0, 0.999), x, y, 0.3);
    });
  }
  for (const u of [0.54, 0.70]) { const a = bz(u - 0.012), b = bz(u + 0.012); cap(bow, a[0], a[1], b[0], b[1], 5.6, (t, s, x, y) => pick(GOLD, clamp(0.9 - Math.abs(s - 0.2) * 0.7, 0, 0.999), x, y)); }
  ell(bow, P[0][0], P[0][1], 3.4, 3.4, sph(GOLD)); ell(bow, P[3][0], P[3][1], 3.4, 3.4, sph(GOLD));
  outline(bow, INK, 0.8);
  const T = P[0], U = P[3];
  const disp = (t) => {
    if (t < 3) return 0;
    if (t < 14) return 13 * sm((t - 3) / 11);
    if (t < 50) return 13 * Math.exp(-(t - 14) / 7) * Math.cos((t - 14) * 1.5);
    return 0;
  };
  return run((t, o) => {
    over(o, bow);
    const d = disp(t);
    let px = T[0], py = T[1];
    for (let k = 1; k <= 20; k++) {
      const u = k / 20;
      const x = T[0] + (U[0] - T[0]) * u + d * Math.sin(Math.PI * u), y = T[1] + (U[1] - T[1]) * u;
      cap(o, px, py, x, y, 1.2, (tt, s, X, Y) => (Math.abs(s) < 0.4 ? BONE[5] : BONE[2]));
      px = x; py = y;
    }
  });
})();
return kyudo_bow_hi;
},
function(){
const line_marker_hi = (() => {
  // ライン引き　12fps・60コマ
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
  const cart = layer(), wheelL = layer(), chute = layer();
  const BK = pal("#08070f #14122a #24223e #3a3860 #5a5888 #8a88b8");
  const GY = 139, WR = 18, W1 = [38, 121], W2 = [104, 121];
  // 軸と押し手
  cap(cart, W1[0], W1[1], W2[0], W2[1], 2.4, (t, s, x, y) => pick(SIL, 0.6 - s * 0.3, x, y));
  cap(cart, 50, 84, 20, 30, 2.6, (t, s, x, y) => pick(SIL, clamp(0.9 - Math.abs(s - 0.2) * 0.8, 0, 0.999), x, y));
  cap(cart, 52, 96, 36, 80, 2, (t, s, x, y) => pick(SIL, 0.5 - s * 0.2, x, y));
  cap(cart, 24, 36, 12, 22, 4.2, (t, s, x, y) => pick(BK, clamp(0.8 - Math.abs(s + 0.3) * 0.9, 0, 0.999), x, y));
  // 粉入れ箱
  rbox(cart, 48, 62, 118, 110, 7, (u, v, x, y) => {
    let k = 0.62 - u * 0.2 - v * 0.2 + (u < 0.04 ? 0.22 : 0) + (v < 0.04 ? 0.15 : 0);
    if (v > 0.6 && v < 0.66) k -= 0.25; if (v >= 0.66 && v < 0.72) k += 0.15;
    return pick(BLU, clamp(k, 0, 0.999), x, y, 0.3);
  });
  rbox(cart, 44, 54, 122, 68, 5, (u, v, x, y) => pick(BLU, clamp(0.95 - v * 0.55 - u * 0.15, 0, 0.999), x, y));
  rbox(cart, 76, 56, 90, 66, 2, (u, v, x, y) => pick(SIL, clamp(0.9 - v * 0.4, 0, 0.999), x, y));
  for (let i = 0; i < 3; i++) ell(cart, 58 + i * 20, 86, 2, 2, () => BLU[5]);
  rect(cart, 110, 76, 3, 22, BLU[1]);
  // 出口
  poly(cart, [[72, 110], [96, 110], [90, 126], [78, 126]], (x, y, u, v) => pick(SIL, clamp(0.7 - u * 0.5, 0, 0.999), x, y));
  rect(cart, 78, 126, 12, 2, BK[1]);
  rect(cart, 80, 127, 8, 1, WHITE);
  outline(cart, INK, 0.8);
  // 車輪
  ell(wheelL, 100, 100, WR, WR, (nx, ny, x, y, d) => {
    if (d > 0.62) return pick(BK, clamp(0.55 - nx * 0.15 - ny * 0.2 + (d > 0.95 ? -0.3 : 0), 0, 0.999), x, y);
    if (d > 0.52) return SIL[2];
    return pick(SIL, clamp(0.85 - nx * 0.3 - ny * 0.35, 0, 0.999), x, y);
  });
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; cap(wheelL, 100, 100, 100 + 11 * Math.cos(a), 100 + 11 * Math.sin(a), 1.4, () => SIL[1]); }
  ell(wheelL, 100, 100, 4, 4, sph(SIL)); ell(wheelL, 100, 100, 1.5, 1.5, () => BK[1]);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ell(wheelL, 100 + 16 * Math.cos(a), 100 + 16 * Math.sin(a), 0.8, 0.8, () => BK[4]); }
  outline(wheelL, INK, 0.85);
  const dxAt = (t) => 16 * (sm((t - 6) / 18) - sm((t - 40) / 16));
  return run((t, o) => {
    const dx = Math.round(dxAt(t));
    const ox = 82 + 0 + dx;
    // 粉の筋（地面に）
    const mv = t >= 6 && t < 30;
    const fade = t < 32 ? 0 : sm((t - 32) / 12);
    if (dx > 0 || fade < 1) {
      const xe = 82 + (t < 40 ? dx : 16), xs = xe - (t < 32 ? dx : 16);
      for (let x = xs; x < xe; x++) {
        if (t >= 32 && bay(x, 139) < fade) continue;
        o[(GY - 1) * S + x] = hex("#ffffff"); o[GY * S + x] = hex("#dfe8f6"); o[(GY - 2) * S + x] = hex("#f4f8ff");
        if (hash(x, 7) > 0.4 && !(t >= 32 && bay(x, 136) < fade)) o[(GY - 3) * S + x] = hex("#ffffff");
      }
    }
    if (mv) {
      for (let y = 129; y < GY - 1; y++) { o[y * S + ox - 1] = WHITE; o[y * S + ox] = WHITE; }
      for (let k = 0; k < 14; k++) {
        const px = ox - 7 + Math.floor(hash(k, t) * 15), py = 130 + Math.floor(hash(t, k + 9) * 9);
        o[py * S + px] = k & 1 ? WHITE : hex("#dfe8f6");
      }
    }
    over(o, cart, dx, 0);
    rot(o, wheelL, 100, 100, dx / WR, W1[0] - 100 + dx, W1[1] - 100);
    rot(o, wheelL, 100, 100, dx / WR, W2[0] - 100 + dx, W2[1] - 100);
  });
})();
return line_marker_hi;
},
function(){
const gym_mat_hi = (() => {
  // 体操マット　12fps・60コマ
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
  const CV = pal("#8a7a58 #b4a47c #d4c49c #eadcb8 #f8eed0 #fffaea");
  const T0 = [22, 66], T3 = [78, 86], T2 = [142, 58], T1 = [86, 38], H = 24;
  const AX = 64, AY = -28, BX = 56, BY = 20, DET = AX * BY - AY * BX;
  const uv = (x, y) => { const px = x + 0.5 - T0[0], py = y + 0.5 - T0[1]; return [(px * BY - py * BX) / DET, (AX * py - AY * px) / DET]; };
  // 側面
  poly(base, [T0, T3, [T3[0], T3[1] + H], [T0[0], T0[1] + H]], (x, y, u, v) => {
    let k = 0.62 - v * 0.14 + (hash(x >> 1, y >> 1) - 0.5) * 0.1 + (((x >> 1) + y) & 1 ? 0.04 : 0);
    if (v > 0.9) k -= 0.2; if (u < 0.03) k += 0.12;
    return pick(CV, clamp(k, 0, 0.999), x, y, 0.25);
  });
  poly(base, [T3, T2, [T2[0], T2[1] + H], [T3[0], T3[1] + H]], (x, y, u, v) => {
    let k = 0.4 - v * 0.14 + (hash(x >> 1, y >> 1) - 0.5) * 0.1 + (((x >> 1) + y) & 1 ? 0.04 : 0);
    if (v > 0.9) k -= 0.14; if (u > 0.97) k -= 0.1;
    return pick(CV, clamp(k, 0, 0.999), x, y, 0.25);
  });
  // 上面
  poly(base, [T0, T1, T2, T3], (x, y) => {
    const [u, v] = uv(x, y);
    let k = 0.86 - (1 - u) * 0.05 - v * 0.08 + (hash(x >> 1, y >> 1) - 0.5) * 0.08 + ((x + (y >> 1)) & 1 ? 0.04 : -0.02);
    const e = Math.min(u, 1 - u, v, 1 - v);
    if (e < 0.028) k = 0.3;
    else if (e > 0.06 && e < 0.085 && ((Math.floor(u * 22) + Math.floor(v * 22)) & 1)) k -= 0.28;
    for (const [bu, bv] of [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7], [0.5, 0.5]]) { const dd = Math.hypot((u - bu) * 64, (v - bv) * 60); if (dd < 2.2) k -= 0.3; }
    return pick(CV, clamp(k, 0, 0.999), x, y, 0.25);
  });
  // 持ち手（緑）
  rbox(base, 30, 80, 60, 100, 6, (u, v, x, y) => pick(GRN, clamp(0.9 - v * 0.55 - u * 0.15, 0, 0.999), x, y));
  rbox(base, 38, 86, 52, 94, 3, () => GRN[0]);
  rect(base, 33, 81, 24, 1, GRN[5]);
  outline(base, INK, 0.75);
  return run((t, o) => {
    const dip = sm(pls(t, 8, 18, 26, 40));
    rot(o, base, 82, 114, 0, 0, 0, 1 + 0.03 * dip, 1 - 0.13 * dip);
    if (dip > 0) {
      const yc = 114 + (60 - 114) * (1 - 0.13 * dip);
      retouch(o, 52, yc - 16, 112, yc + 16, (x, y, c) => {
        const d = Math.sqrt(((x - 82) / 28) ** 2 + ((y - yc) / 11) ** 2);
        if (d >= 1) return 0;
        return mix(c, CV[0], dip * Math.pow(1 - d, 0.7) * 0.7);
      });
    }
  });
})();
return gym_mat_hi;
},
function(){
const ball_cart_hi = (() => {
  // ボールかご　12fps・60コマ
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
  const back = layer(), balls = [], net = layer(), front = layer();
  const BCR = pal("#9a9ab4 #c4c4d8 #e4e4f0 #f8f8fc #ffffff");
  const YEL = pal("#a87a10 #e0a820 #ffd23a #ffeb80"), BL = pal("#1a3c9a #2c5cd0 #4c84f0 #8cb8ff");
  const BK = pal("#08070f #14122a #24223e #3a3860 #5a5888 #8a88b8");
  const ball = (L, cx, cy, r) => {
    ell(L, cx, cy, r + 1, r + 1, () => INK);
    ell(L, cx, cy, r, r, (nx, ny, x, y, d) => {
      const lit = clamp((-0.5 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.2) / 1.1, 0, 0.999);
      const k1 = nx * 0.7 - ny * 0.7 + 0.18 * ny * ny, k2 = nx * 0.7 + ny * 0.7;
      if (Math.abs(k1) < 0.17) return pick(YEL, lit, x, y, 0.3);
      if (Math.abs(k1 - 0.62) < 0.13 || Math.abs(k1 + 0.62) < 0.13) return pick(BL, lit, x, y, 0.3);
      if (Math.abs(k2) < 0.03) return pick(BCR, lit * 0.6, x, y);
      return pick(BCR, lit, x, y, 0.3);
    });
  };
  // 内部
  rbox(back, 26, 66, 138, 110, 4, (u, v, x, y) => pick(BLU, 0.08 + v * 0.1, x, y));
  const lower = [[42, 94, 13], [68, 97, 13], [96, 95, 13], [122, 97, 13]];
  for (const [x, y, r] of lower) ball(back, x, y, r);
  const upper = [[52, 66, 16], [82, 62, 16], [112, 66, 16]];
  // 網
  for (let y = 70; y < 108; y += 6) rect(net, 28, y, 108, 1, BLU[4]);
  for (let x = 30; x < 136; x += 6) rect(net, x, 68, 1, 40, BLU[3]);
  for (let y = 70; y < 108; y += 6) rect(net, 28, y + 1, 108, 1, BLU[2]);
  // 枠
  rbox(front, 22, 58, 142, 68, 4, (u, v, x, y) => pick(SIL, clamp(0.95 - v * 0.7 - (u > 0.97 ? 0.2 : 0), 0, 0.999), x, y));
  rbox(front, 22, 106, 142, 114, 3, (u, v, x, y) => pick(SIL, clamp(0.85 - v * 0.6, 0, 0.999), x, y));
  for (const x of [22, 136]) rbox(front, x, 58, x + 6, 114, 2, (u, v, X, Y) => pick(SIL, clamp(0.95 - u * 0.6, 0, 0.999), X, Y));
  // 脚
  const leg = (a, b, c, d) => cap(front, a, b, c, d, 2.4, (t, s, x, y) => pick(SIL, clamp(0.9 - Math.abs(s - 0.2) * 0.8, 0, 0.999), x, y));
  leg(28, 114, 22, 134); leg(136, 114, 142, 134); leg(28, 118, 136, 130); leg(136, 118, 28, 130);
  cap(front, 24, 128, 140, 128, 2.2, (t, s, x, y) => pick(SIL, 0.6 - s * 0.3, x, y));
  for (const x of [22, 142]) { rect(front, x - 1, 132, 3, 4, SIL[2]); ell(front, x, 139, 4.5, 4.5, sph(BK)); ell(front, x, 139, 1.8, 1.8, () => SIL[4]); }
  outline(front, INK, 0.8);
  const hop = (t, a) => (t >= a && t < a + 16 ? 3.2 * Math.sin(Math.PI * (t - a) / 16) : 0);
  const ub = upper.map(([x, y, r]) => { const L = layer(); ball(L, x, y, r); return L; });
  const nCache = new Uint32Array(S * S);
  return run((t, o) => {
    over(o, back);
    for (let i = 0; i < 3; i++) over(o, ub[i], 0, -Math.round(hop(t, 6 + i * 12)));
    const bulge = sm(pls(t, 14, 22, 28, 38));
    for (let y = 68; y < 108; y++) {
      const f = 1 + 0.03 * bulge * Math.sin(Math.PI * (y - 68) / 40);
      for (let x = 24; x < 140; x++) {
        const sx = Math.floor(82 + (x + 0.5 - 82) / f);
        const c = net[y * S + sx];
        if (c) o[y * S + x] = c;
      }
    }
    over(o, front);
  });
})();
return ball_cart_hi;
},
function(){
const starter_pistol_hi = (() => {
  // 競技用ピストル　12fps・60コマ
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
  const gun = layer(), trig = layer();
  const BK = pal("#08070f #14122a #24223e #3a3860 #5a5888 #8a88b8");
  const OR = pal("#8a3a08 #d06a10 #ff9a2a #ffc860");
  const metal = (v, x, y, k = 0) => pick(SIL, clamp(0.98 - v * 0.75 + k, 0, 0.999), x, y, 0.3);
  // 握り
  poly(gun, [[24, 84], [54, 84], [44, 124], [14, 124]], (x, y, u, v) => pick(BK, clamp(0.5 - u * 0.4 + (((x + y) & 3) === 0 ? 0.12 : 0), 0, 0.999), x, y, 0.2));
  // フレーム
  poly(gun, [[22, 80], [88, 80], [82, 92], [26, 92]], (x, y, u, v) => metal(v, x, y, -0.1));
  // スライド
  rbox(gun, 20, 56, 118, 82, 5, (u, v, x, y) => {
    let k = 0.98 - v * 0.7 + (v < 0.08 ? 0.12 : 0);
    if (u < 0.2 && (x % 3) === 0) k -= 0.28;
    return pick(SIL, clamp(k, 0, 0.999), x, y, 0.3);
  });
  rect(gun, 24, 60, 80, 1, WHITE);
  // 銃口（オレンジ）
  rbox(gun, 108, 58, 120, 80, 3, (u, v, x, y) => pick(OR, clamp(1 - v * 0.8 - u * 0.2, 0, 0.999), x, y));
  ell(gun, 120, 69, 3, 9, (nx, ny, x, y, d) => (d > 0.45 ? OR[1] : BK[0]));
  rect(gun, 104, 52, 5, 5, SIL[2]); rect(gun, 105, 52, 2, 5, SIL[4]);
  poly(gun, [[16, 60], [24, 56], [24, 66], [18, 66]], () => BK[2]);
  // トリガーガード
  ell(gun, 62, 100, 12, 9, (nx, ny, x, y, d) => (d > 0.48 && ny > -0.3 ? metal(ny * 0.5 + 0.3, x, y, -0.05) : 0));
  outline(gun, INK, 0.8);
  cap(trig, 60, 90, 62, 102, 2.2, (t, s, x, y) => pick(SIL, 0.5 - s * 0.3, x, y));
  outline(trig, INK, 0.8);
  const PXc = 70, PYc = 86, ANG = -0.5, OFX = 6, OFY = 4;
  const KS = 0.88;
  const M = rotPt(PXc, PYc, PXc + (120 - PXc) * KS, PYc + (69 - PYc) * KS, ANG); M[0] += OFX; M[1] += OFY;
  const WS = pal("#8a9cc0 #b8c8e4 #e0eaf8 #ffffff");
  const puff = (o, cx, cy, r, fade) => {
    ell(o, cx, cy, r + 1, r + 1, (nx, ny, x, y) => (bay(x, y) < 1 - fade ? hex("#7a8cb0") : 0));
    ell(o, cx, cy, r, r, (nx, ny, x, y, d) => (bay(x, y) < 1 - fade ? pick(WS, clamp((-0.5 * nx - 0.6 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.1, 0, 0.999), x, y, 0.3) : 0));
  };
  return run((t, o) => {
    const pull = sm(pls(t, 3, 8, 14, 22));
    rot(o, gun, PXc, PYc, ANG, OFX, OFY, KS, KS);
    rot(o, trig, 60, 90, ANG, OFX, OFY, KS, KS);
    // 引き金は少し後ろへ
    if (t >= 8 && t < 54) {
      const p = (t - 8) / 40;
      const fade = clamp((t - 34) / 18, 0, 1);
      const r1 = 3 + 10 * sm(Math.min(1, (t - 8) / 14));
      const cx = M[0] + 8 * p, cy = M[1] - 36 * Math.min(1, p * 1.2);
      puff(o, cx, cy, r1, fade);
      if (t > 12) { const q = (t - 12) / 40; puff(o, M[0] + 2 + 3 * q, M[1] - 16 * Math.min(1, q * 1.3), 2 + 4 * sm(Math.min(1, (t - 12) / 12)), clamp((t - 30) / 18, 0, 1)); }
    }
    if (t >= 8 && t < 11) star(o, M[0] + 2, M[1], 4 - (t - 8), hex("#fff6c0"), hex("#ffb030"));
  });
})();
return starter_pistol_hi;
},
function(){
const tamaire_basket_hi = (() => {
  // 玉入れのかご　12fps・60コマ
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
  const NET = hex("#f4f6ff"), NETD = hex("#aab2d0");
  const CX = 82, RY = 52, RX = 36, RYV = 10, BY = 98;
  // 支柱と台
  ell(base, 82, 144, 29, 5, (nx, ny, x, y) => pick(SIL, clamp(0.6 - ny * 0.3 - nx * 0.2, 0, 0.999), x, y));
  cap(base, 82, 70, 82, 142, 3.8, (t, s, x, y) => pick(BONE, clamp(1.15 - Math.abs(s - 0.3) * 0.7, 0, 0.999), x, y));
  rbox(base, 76, 132, 88, 142, 2, (u, v, x, y) => pick(SIL, clamp(0.9 - u * 0.6, 0, 0.999), x, y));
  outline(base, INK, 0.8);
  const BAL = pal("#5a0c1c #a01830 #d42c44 #f25a5e #ff9a90");
  const ballAt = (o, x, y, r) => { if (r < 0.8) return; ell(o, x, y, r + 1, r + 1, () => INK); ell(o, x, y, r, r, sph(BAL)); };
  const ring = (o, front) => {
    paint(o, CX - RX - 1, RY - RYV - 1, CX + RX + 2, RY + RYV + 2, (x, y) => {
      const px = x + 0.5 - CX, py = y + 0.5 - RY;
      const d1 = (px / (RX + 1)) ** 2 + (py / (RYV + 1)) ** 2, d2 = (px / (RX - 5)) ** 2 + (py / (RYV - 3)) ** 2;
      if (d1 > 1 || d2 < 1) return 0;
      if (front ? py < 0 : py >= 0) return 0;
      const k = 0.95 - d1 * 0.55 - (front ? 0 : 0.2) - px * 0.004;
      return d1 > 0.9 ? RED[1] : pick(RED, clamp(k + (py < 0 ? 0.0 : -0.1) + (px < -20 && py > 5 ? 0.15 : 0), 0, 0.999), x, y, 0.3);
    });
  };
  const strand = (o, x0, y0, x1, y1) => { line(o, x0 + 1, y0, x1 + 1, y1, NETD); line(o, x0, y0, x1, y1, NET); };
  const K = 18;
  const drawNet = (o, bx, by, front) => {
    for (let k = 0; k < K; k++) {
      const a = (k + 0.5) / K * Math.PI * 2, sx = CX + (RX - 2.5) * Math.cos(a), sy = RY + (RYV - 1.5) * Math.sin(a);
      if ((Math.sin(a) >= 0) !== front) continue;
      strand(o, sx, sy, bx, by);
    }
    for (const l of [0.28, 0.5, 0.72]) {
      const cx = CX + (bx - CX) * l, cy = RY + (by - RY) * l, rx = (RX - 2.5) * (1 - l) + 4 * l, ry = (RYV - 1.5) * (1 - l) + 1.2 * l;
      let px = null;
      for (let s = 0; s <= 40; s++) {
        const a = s / 40 * Math.PI * 2, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
        if ((Math.sin(a) >= 0) === front && px) { line(o, px[0] + 1, px[1], x + 1, y, NETD); line(o, px[0], px[1], x, y, NET); }
        px = [x, y];
      }
    }
  };
  return run((t, o) => {
    o.set(base);
    const e = t - 32;
    const sw = t >= 32 ? 5 * Math.exp(-e / 8) * Math.sin(e * 0.9) : 0;
    const im = pls(t, 30, 34, 38, 48);
    const bx = CX + sw, by = BY + 4 * im;
    // 内側
    ell(o, CX, RY, RX - 4, RYV - 2, (nx, ny, x, y) => hex(ny < 0 ? "#1a1c34" : "#262a48"));
    poly(o, [[CX - RX + 5, RY + 1], [CX + RX - 5, RY + 1], [bx + 4, by], [bx - 4, by]], (x, y, u, v) => hex(v < 0.5 ? "#2a2e50" : "#3a4068"));
    drawNet(o, bx, by, false);
    // 玉
    let bxp = 0, byp = 0, br = 0;
    if (t < 8) { bxp = 22; byp = 122; br = 7; }
    else if (t < 30) { const s = sm((t - 8) / 22) * 0.4 + ((t - 8) / 22) * 0.6; bxp = 22 + 60 * s; byp = 122 - 72 * s - 66 * 4 * s * (1 - s); br = 7; }
    else if (t < 38) { const q = (t - 30) / 8; bxp = CX + sw * 0.5; byp = RY - 2 + (BY - 12 + 4 * im - (RY - 2)) * q * q; br = 7; }
    else if (t < 50) { bxp = bx; byp = BY - 12 + 4 * im; br = 7; }
    else if (t < 56) { bxp = bx; byp = BY - 12; br = 7 * (1 - (t - 50) / 6); }
    if (t >= 54) { ballAt(o, 22, 122, 7 * (t - 54) / 6); }
    else ballAt(o, bxp, byp, br);
    drawNet(o, bx, by, true);
    ring(o, true);
    // 玉が奥側の縁より手前を通るとき
    ring(o, false);
    ring(o, true);
  });
})();
return tamaire_basket_hi;
},
function(){
const cheering_megaphone_hi = (() => {
  // 応援メガホン　12fps・60コマ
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
  const BK = pal("#08070f #14122a #24223e #3a3860 #5a5888 #8a88b8");
  const mk = (R, dk) => {
    const L = layer();
    for (let y = 6; y <= 122; y++) {
      const r = 17 - 11 * ((y - 6) / 116);
      for (let x = Math.floor(82 - r); x <= Math.ceil(82 + r); x++) {
        const u = (x + 0.5 - (82 - r)) / (2 * r);
        if (u < 0 || u > 1) continue;
        let k = cyl(u) * 0.86 + 0.1;
        if (y >= 24 && y < 31) { L[y * S + x] = pick(WHITE_RAMP, clamp(k * 1.05, 0, 0.999), x, y, 0.3); continue; }
        if (y >= 36 && y < 38) { L[y * S + x] = pick(WHITE_RAMP, clamp(k * 1.05, 0, 0.999), x, y, 0.3); continue; }
        if (y > 96 && y < 99) k -= 0.2;
        L[y * S + x] = pick(R, clamp(k, 0, 0.999), x, y, 0.3);
      }
    }
    ell(L, 82, 6, 17, 5.5, (nx, ny, x, y, d) => (d > 0.72 ? pick(R, clamp(0.95 - nx * 0.3 + (ny > 0 ? -0.1 : 0.1), 0, 0.999), x, y) : hex(dk)));
    ell(L, 82, 7, 12, 3, (nx, ny, x, y, d) => (ny > 0.2 ? hex("#000000") === 0 ? 0 : 0 : 0));
    rbox(L, 74, 116, 90, 130, 3, (u, v, x, y) => pick(BK, clamp(0.85 - Math.abs(u - 0.3) * 1.3, 0, 0.999), x, y));
    rect(L, 74, 119, 16, 2, SIL[4]);
    outline(L, INK, 0.8);
    return L;
  };
  var WHITE_RAMP = pal("#8a96b8 #b4bcd4 #dce2f0 #f6f8ff #ffffff");
  const red = mk(RED, "#2a0a14"), blu = mk(BLU, "#0a1430");
  return run((t, o) => {
    const p = Math.max(0, 1 - Math.abs(t - 15) / 6, 1 - Math.abs(t - 45) / 6);
    const e = sm(p);
    rot(o, red, 82, 122, -0.36 + 0.2 * e, 0, 10);
    rot(o, blu, 82, 122, 0.36 - 0.2 * e, 0, 10);
    const pos = 60 + (t % 30) * 5;
    retouch(o, 20, 8, 144, 148, (x, y, c) => {
      if ((c & 255) < 120 && ((c >> 16) & 255) < 120) return 0;
      const d = Math.abs((x - y * 0.5) - pos + 60);
      return d < 2 && t % 30 < 22 ? mix(c, WHITE, 0.6) : 0;
    });
    if (e > 0.6) star(o, 82, 34, e > 0.9 ? 5 : 3, WHITE, hex("#ffe27a"));
  });
})();
return cheering_megaphone_hi;
},
function(){
const euphonium_horn_hi = (() => {
  // ユーフォニアム　12fps・60コマ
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
  const base = layer(), pist = [];
  const gold = (k, x, y) => pick(GOLD, clamp(k, 0, 0.999), x, y, 0.3);
  const CX = 80, CY = 102;
  // 外側の巻き管
  paint(base, CX - 34, CY - 34, CX + 35, CY + 35, (x, y) => {
    const dx = x + 0.5 - CX, dy = y + 0.5 - CY, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 33 || d < 19) return 0;
    const t = (d - 19) / 14, a = Math.atan2(dy, dx);
    return gold(0.95 - Math.abs(t - 0.35) * 1.15 - 0.16 * Math.cos(a - 2.4) * 0.8 + (t < 0.05 || t > 0.95 ? -0.12 : 0) - 0.05, x, y);
  });
  // 内側の巻き管
  paint(base, CX - 16, CY - 16, CX + 17, CY + 17, (x, y) => {
    const dx = x + 0.5 - CX, dy = y + 0.5 - CY, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 15 || d < 6) return 0;
    const t = (d - 6) / 9, a = Math.atan2(dy, dx);
    return gold(0.9 - Math.abs(t - 0.35) * 1.2 - 0.12 * Math.cos(a - 2.4), x, y);
  });
  ell(base, CX, CY, 6, 6, () => hex("#241418"));
  // ベルへの管
  cap(base, 106, 56, 106, 82, 7.2, (t, s, x, y) => gold(0.98 - Math.abs(s - 0.2) * 0.95, x, y), 8);
  // ベル
  const rb = (y) => 7.5 + 19 * Math.pow((62 - y) / 42, 2.2);
  for (let y = 20; y <= 62; y++) {
    const r = rb(y);
    for (let x = Math.floor(106 - r); x <= Math.ceil(106 + r); x++) {
      const u = (x + 0.5 - (106 - r)) / (2 * r);
      if (u < 0 || u > 1) continue;
      let k = clamp(1.02 - Math.abs(u - 0.28) * 1.3, 0, 0.999);
      if (Math.abs(u - 0.28) < 0.04) k = 0.999;
      if (y > 29 && y < 32) k -= 0.25; if (y >= 32 && y < 34) k += 0.1;
      base[y * S + x] = gold(k, x, y);
    }
  }
  ell(base, 106, 20, 27, 7.5, (nx, ny, x, y, d) => (d > 0.8 ? gold(0.98 - (ny > 0 ? 0.25 : 0) - nx * 0.15, x, y) : pick(pal("#1c0c06 #3c1e0a #6a3a12 #94601e"), clamp(0.5 + ny * 0.3 - d * 0.5 + (nx < 0 ? 0 : -0.15), 0, 0.999), x, y)));
  // 管と弁の箱
  cap(base, 40, 62, 31, 40, 3.2, (t, s, x, y) => gold(0.95 - Math.abs(s - 0.2) * 0.9, x, y));
  ell(base, 30, 36, 5, 4, sph(SIL));
  rbox(base, 34, 62, 72, 92, 5, (u, v, x, y) => gold(0.98 - u * 0.65 + (v < 0.06 ? 0.1 : 0) - (v > 0.9 ? 0.2 : 0), x, y));
  for (const cx of [44, 54, 64]) { rbox(base, cx - 5, 90, cx + 5, 98, 3, (u, v, x, y) => gold(0.9 - u * 0.5, x, y)); rect(base, cx - 4, 66, 8, 1, GOLD[5]); rect(base, cx - 5, 76, 10, 1, GOLD[1]); }
  outline(base, INK, 0.8);
  for (let i = 0; i < 3; i++) {
    const cx = 44 + i * 10, L = layer();
    rbox(L, cx - 2, 44, cx + 3, 66, 1, (u, v, x, y) => pick(SIL, clamp(1 - u * 0.8, 0, 0.999), x, y));
    rbox(L, cx - 5, 36, cx + 6, 45, 3, (u, v, x, y) => pick(SIL, clamp(0.98 - u * 0.55 - v * 0.2 + (v < 0.12 ? 0.1 : 0), 0, 0.999), x, y));
    rect(L, cx - 4, 44, 9, 2, GOLD[2]);
    ell(L, cx, 36, 3, 2, () => SIL[5]);
    outline(L, INK, 0.8);
    pist.push(L);
  }
  return run((t, o) => {
    o.set(base);
    for (let i = 0; i < 3; i++) {
      const a = 8 + i * 12;
      over(o, pist[i], 0, Math.round(7 * sm(pls(t, a, a + 3, a + 8, a + 11))));
    }
    if (t >= 36 && t <= 56) {
      const pos = 70 + (t - 36) * 4.2;
      retouch(o, 78, 12, 138, 74, (x, y, c) => {
        if ((c & 255) < 150) return 0;
        const d = Math.abs(x * 0.8 + y * 0.6 - pos);
        return d < 4 ? mix(c, WHITE, 0.85 * (1 - d / 5)) : 0;
      });
      if (t > 42 && t < 50) star(o, 118, 28, t > 44 && t < 48 ? 4 : 2, WHITE, hex("#fff0a0"));
    }
  });
})();
return euphonium_horn_hi;
},
function(){
const shogi_clock_hi = (() => {
  // 対局時計　12fps・60コマ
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
  const base = layer(), faces = layer();
  const WN = pal("#1a0c06 #2e170a #482410 #66361a #86502a #a86c3c");
  const CR = pal("#9a9078 #c8bea4 #e8e0c8 #f8f2e0 #ffffff");
  const wood = (k, x, y) => pick(WN, clamp(k + (noise(x * 0.05, y * 0.5) - 0.5) * 0.3 + (noise(x * 0.2, y * 0.9) - 0.5) * 0.1, 0, 0.999), x, y, 0.3);
  const CXL = 56, CXR = 108, CY = 102, CR_ = 21;
  rbox(base, 16, 64, 148, 130, 9, (u, v, x, y) => wood(0.62 - v * 0.3 + (u < 0.02 ? 0.15 : 0), x, y));
  rbox(base, 16, 62, 148, 78, 6, (u, v, x, y) => wood(0.8 - v * 0.2, x, y));
  rect(base, 20, 63, 124, 1, WN[5]);
  rbox(base, 20, 118, 144, 126, 3, (u, v, x, y) => wood(0.42 - v * 0.2, x, y));
  for (const cx of [CXL, CXR]) {
    rbox(base, cx - 15, 60, cx + 15, 72, 4, () => WN[0]);
    ell(faces, cx, CY, 28, 28, (nx, ny, x, y, d) => pick(WN, clamp(0.3 - ny * 0.15, 0, 0.999), x, y));
    ell(faces, cx, CY, 25, 25, (nx, ny, x, y, d) => pick(GOLD, clamp(0.88 - nx * 0.4 - ny * 0.5 + (d > 0.9 ? -0.2 : 0), 0, 0.999), x, y));
    ell(faces, cx, CY, 21, 21, (nx, ny, x, y, d) => pick(CR, clamp(0.85 - (d > 0.8 ? 0.35 * (-nx * 0.5 - ny * 0.6 + 1) * 0.5 : 0) - (nx * 0.1 + ny * 0.1), 0, 0.999), x, y, 0.25));
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; const r = k % 3 === 0 ? 17 : 17.5; ell(faces, cx + r * Math.sin(a), CY - r * Math.cos(a), k % 3 === 0 ? 1.7 : 1, k % 3 === 0 ? 1.7 : 1, () => WN[0]); }
  }
  outline(base, INK, 0.7); outline(faces, INK, 0.8);
  const hand = (o, cx, a, len, w, col) => cap(o, cx - 3 * Math.sin(a), CY + 3 * Math.cos(a), cx + len * Math.sin(a), CY - len * Math.cos(a), w, () => col, w * 0.6);
  const ink2 = hex("#241830");
  const dome = (o, cx, cy) => {
    cap(o, cx, cy + 4, cx, 66, 9, (t, s, x, y) => pick(RED, clamp(0.85 - Math.abs(s) * 0.6 - 0.1, 0, 0.999), x, y));
    ell(o, cx, cy, 11.5, 9, (nx, ny, x, y, d) => pick(RED, clamp((-0.45 * nx - 0.6 * ny + 0.75 * Math.sqrt(1 - d) + 0.25) / 1.1, 0, 0.999), x, y, 0.3));
    ell(o, cx - 4, cy - 4, 3, 2, () => RED[6]);
  };
  return run((t, o) => {
    o.set(base);
    over(o, faces);
    // 右が押されて左が上がる
    const pr = sm(pls(t, 8, 12, 40, 48));
    dome(o, CXL, 51 + Math.round(7 * (1 - pr)) * 0 + Math.round(7 * pr * 0) - Math.round(0));
    // 左：押される前は沈み、右が押されると上がる
    // （ここで描き直し）
    o.set(base); over(o, faces);
    const yl = 58 - Math.round(7 * pr), yr = 51 + Math.round(7 * pr);
    ell(o, CXL, 65, 15, 3, () => WN[0]); ell(o, CXR, 65, 15, 3, () => WN[0]);
    dome(o, CXL, yl); dome(o, CXR, yr);
    // 針
    const adv = 0.45 * sm(pls(t, 12, 20, 38, 56));
    hand(o, CXL, 5.2, 15, 1.1, ink2); hand(o, CXL, 3.0, 10, 1.5, ink2);
    hand(o, CXR, 1.0, 15, 1.1, ink2); hand(o, CXR, -2.1 + adv, 10, 1.5, ink2);
    ell(o, CXL, CY, 2.6, 2.6, sph(GOLD)); ell(o, CXR, CY, 2.6, 2.6, sph(GOLD));
    // ガラスの光
    if (t >= 12 && t < 18) star(o, CXR + 8, CY - 12, 3 - ((t - 12) >> 1), WHITE, hex("#bfe8ff"));
  });
})();
return shogi_clock_hi;
},
function(){
const championship_flag_hi = (() => {
  // 優勝旗　12fps・60コマ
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
  const cl = layer(), top = layer();
  const X0 = 32, X1 = 132, Y0 = 38, HC = 76, HT = 92;
  const CRN = pal("#3a0a18 #6e1226 #a3182e #cc2238 #e63a4a #ff6a68");
  const GD = (k, x, y) => pick(GOLD, clamp(k, 0, 0.999), x, y, 0.3);
  // 布
  paint(cl, X0, Y0, X1, Y0 + HC, (x, y) => {
    const u = x - X0, v = y - Y0, e = Math.min(u, X1 - 1 - x, v, Y0 + HC - 1 - y);
    if (e < 3) return GD(0.8 - (e === 0 ? 0.3 : 0) + (v < 3 ? 0.15 : 0) + ((x + y) % 4 === 0 ? 0.06 : 0), x, y);
    if (e === 4 || e === 5) return e === 4 ? GOLD[1] : GOLD[3];
    const w = ((x + y * 2) & 3) === 0 ? 0.05 : 0;
    const dx = x + 0.5 - 82, dy = y + 0.5 - (Y0 + 38), d = Math.sqrt(dx * dx + dy * dy);
    if (d < 21.5 && d > 18.5) return GD(0.9 - (dy > 0 ? 0.25 : 0) - dx * 0.01, x, y);
    if (d <= 18.5) {
      // 星は後で重ねる
      return pick(CRN, clamp(0.35 + hash(x >> 1, y >> 1) * 0.08, 0, 0.999), x, y, 0.2);
    }
    if (d > 21.5 && d < 25) { const a = Math.atan2(dy, dx); if (((Math.floor((a + Math.PI) * 6) & 1) === 0) && d < 24) return GD(0.7, x, y); }
    return pick(CRN, clamp(0.58 - (x - 82) * 0.002 + w + (hash(x, y) - 0.5) * 0.08, 0, 0.999), x, y, 0.25);
  });
  const sp = [];
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 5 : 12.5; sp.push([82 + r * Math.cos(a), Y0 + 39 + r * Math.sin(a)]); }
  poly(cl, sp, (x, y) => GD(0.98 - (y - Y0 - 30) * 0.02 - (x - 82) * 0.012, x, y));
  // 房飾り
  rect(cl, X0, Y0 + HC - 1, X1 - X0, 4, GOLD[2]); rect(cl, X0, Y0 + HC - 1, X1 - X0, 1, GOLD[5]); rect(cl, X0, Y0 + HC + 2, X1 - X0, 1, GOLD[1]);
  for (let x = X0 + 1; x < X1; x += 3) {
    const len = 10 + (x % 2) * 1;
    for (let y = Y0 + HC + 3; y < Y0 + HC + 3 + len; y++) cl[y * S + x] = pick(GOLD, 0.55 + ((x + y) & 1) * 0.25 + (y < Y0 + HC + 6 ? 0.1 : 0), x, y);
    cl[(Y0 + HC + 3 + len) * S + x] = GOLD[5];
  }
  // 竿と飾り
  rbox(top, 22, 29, 142, 37, 3, (u, v, x, y) => GD(0.98 - v * 0.7 - (u > 0.97 ? 0.15 : 0), x, y));
  ell(top, 22, 33, 5.5, 5.5, sph(GOLD)); ell(top, 142, 33, 5.5, 5.5, sph(GOLD));
  cap(top, 82, 22, 82, 30, 2.8, (t, s, x, y) => GD(0.95 - Math.abs(s) * 0.5, x, y));
  ell(top, 82, 22, 5, 5, sph(GOLD));
  poly(top, [[82, 6], [88, 18], [82, 24], [76, 18]], (x, y) => GD(0.98 - Math.abs(x - 80) * 0.11 - (y - 6) * 0.012, x, y));
  for (const tx of [40, 62, 82, 102, 124]) rbox(top, tx - 3, 35, tx + 3, 45, 2, (u, v, x, y) => GD(0.95 - u * 0.5, x, y));
  outline(top, INK, 0.8);
  const AMP = 5;
  return run((t, o) => {
    const ph = (x) => ((x - X0) / 100 * 1.3 - t / 60) * Math.PI * 2;
    for (let x = X0; x < X1; x++) {
      const p = ph(x), d = AMP * Math.sin(p), s = Math.cos(p);
      for (let y = Y0 - 1; y < Y0 + HT + 8; y++) {
        const r = (y + 0.5 - Y0) / (1 + d / HT);
        const ri = Math.floor(r);
        if (ri < 0 || ri >= HT) continue;
        const c = cl[(Y0 + ri) * S + x];
        if (!c) continue;
        const f = 0.25 + 0.75 * Math.min(1, ri / HC);
        o[y * S + x] = s > 0.15 ? mix(c, hex("#ffe0d0"), 0.3 * s * f) : s < -0.15 ? mix(c, hex("#16030a"), -0.38 * s * f) : c;
      }
    }
    over(o, top);
    // 房飾りのきらめき
    for (let k = 0; k < 3; k++) {
      const a = 6 + k * 20, tt = t - a;
      if (tt >= 0 && tt < 6) {
        const x = 46 + k * 34, d = AMP * Math.sin(ph(x));
        star(o, x, Y0 + (HC + 8) * (1 + d / HT) + 2, tt < 3 ? 3 : 1, WHITE, hex("#ffe27a"));
      }
    }
  });
})();
return championship_flag_hi;
}
]);
