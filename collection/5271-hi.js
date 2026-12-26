window.pixelBatch("5271-hi",[
function(){
const articulated_bus_hi = (() => {
  // 蛇腹でつながる連節バス　12fps・48コマ
  const Z = 2.3, CY = 33.5;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const OX = 82 - 34 * Z, OY = 82 - CY * Z;
  let T = fb;

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさへの増減）。u,w は設計座標、x,y は画素
  const TEX = {
    none: () => 0,
    wood: (u, w, x, y) => { const s = Math.sin(w * 2.6 + vn(u * 0.14, w * 0.45) * 7); return (s > 0.82 ? -0.13 : s < -0.88 ? 0.08 : 0) + (vn(u * 0.5, w * 2.4) - 0.5) * 0.1; },
    woodv: (u, w) => { const s = Math.sin(u * 2.6 + vn(w * 0.14, u * 0.45) * 7); return (s > 0.82 ? -0.13 : s < -0.88 ? 0.08 : 0) + (vn(w * 0.5, u * 2.4) - 0.5) * 0.1; },
    cloth: (u, w, x, y) => ((x + y) & 1 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.03 : 0) + (vn(u * 0.5, w * 0.5) - 0.5) * 0.08,
    stone: (u, w, x, y) => { const h = h2(x, y); return (vn(u * 0.45, w * 0.45) - 0.5) * 0.24 + (vn(u * 1.3, w * 1.3) - 0.5) * 0.14 + (h > 0.95 ? -0.16 : h < 0.04 ? 0.14 : 0); },
    clay: (u, w, x, y) => { const h = h2(x, y); return (vn(u * 0.3, w * 0.3) - 0.5) * 0.18 + (h > 0.94 ? -0.14 : h < 0.03 ? 0.1 : 0); },
    metal: (u, w) => { const s = Math.sin((u + w * 0.6) * 0.42); return s > 0.9 ? 0.15 : s < -0.8 ? -0.08 : 0; },
    gloss: (u, w) => (vn(u * 0.18, w * 0.18) - 0.5) * 0.07,
    fur: (u, w, x, y) => (vn(u * 2.2 + w * 0.8, w * 0.7 - u * 0.3) - 0.5) * 0.24 + (h2(x, y) - 0.5) * 0.06,
    paper: (u, w, x, y) => (h2(x, y) - 0.5) * 0.06 + (vn(u * 0.8, w * 0.8) - 0.5) * 0.08,
    grass: (u, w, x, y) => (vn(u * 2.4, w * 0.9) - 0.5) * 0.34 + (h2(x, y) > 0.9 ? 0.14 : 0),
    pile: (u, w, x, y) => (h2(x, y) - 0.5) * 0.13 + (vn(u * 1.4, w * 1.4) - 0.5) * 0.08,
    rope: (u, w) => (Math.sin((u + w) * 5) > 0.4 ? -0.12 : 0.04)
  };
  const ramps = {};
  // 材質。cols は暗→明の色を空白区切りで指定
  function M(cols, tex) {
    let r = ramps[cols];
    if (!r) {
      const src = cols.split(" ").map(c => hex("#" + c)), n = 22;
      r = ramps[cols] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
        r[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
      }
    }
    return { r, t: TEX[tex || "none"] };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, u, w, x, y) {
    const n = m.r.length - 1;
    const k = Math.floor((v + m.t(u, w, x, y)) * n + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.8 + 0.5);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * Z)), xb = Math.min(size - 2, Math.ceil(OX + x1 * Z));
    const ya = Math.max(1, Math.floor(OY + y0 * Z)), yb = Math.min(size - 2, Math.ceil(OY + y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * nz;
    return 0.2 + l * 0.68 + (l > 0.94 ? (l - 0.94) * 3 : 0) + (nx * 0.6 + ny * 0.75 > 0.78 ? 0.09 : 0);
  }
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, w, x, y) => {
      const nx = (u - cx) / rx, ny = (w - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : sh(m, lit(nx, ny, Math.sqrt(1 - d)) + (bias || 0), u, w, x, y);
    });
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, w, x, y) => {
      const t = cl(((u - x0) * dx + (w - y0) * dy) / L2, 0, 1);
      const px = u - x0 - t * dx, py = w - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      return sh(m, lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + (bias || 0), u, w, x, y);
    });
  }
  // 面取りつき多角形。v=基準の明るさ g=全体の傾斜 b=面取り幅
  function poly(p, m, v, g, b) {
    if (v === undefined) v = 0.62;
    if (g === undefined) g = 0.3;
    if (b === undefined) b = 1.2;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999, A = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
      A += q[0] * s[1] - s[0] * q[1];
    }
    const E = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1, k = A > 0 ? 1 : -1;
      return [q[0], q[1], dx, dy, dx * dx + dy * dy || 1, (dy / L) * k, (-dx / L) * k, s[1]];
    });
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false, best = 1e9, nx = 0, ny = 0;
      for (const e of E) {
        if ((e[1] > w) !== (e[7] > w) && u < e[2] * (w - e[1]) / e[3] + e[0]) inside = !inside;
        if (b) {
          const t = cl(((u - e[0]) * e[2] + (w - e[1]) * e[3]) / e[4], 0, 1);
          const d = Math.hypot(u - e[0] - t * e[2], w - e[1] - t * e[3]);
          if (d < best) { best = d; nx = e[5]; ny = e[6]; }
        }
      }
      if (!inside) return 0;
      let s = v - g * (((u - x0) / (x1 - x0 || 1)) * 0.45 + ((w - y0) / (y1 - y0 || 1)) * 0.55 - 0.5);
      if (b && best < b) s += (-0.5 * nx - 0.75 * ny) * 0.34 * (1 - best / b * 0.5);
      return sh(m, s, u, w, x, y);
    });
  }
  // 角丸の板。座標は左上の画素中心と幅・高さ
  function box(X, Y, W, H, rad, m, v, g, b) {
    if (v === undefined) v = 0.62;
    if (g === undefined) g = 0.3;
    if (b === undefined) b = 1.4;
    const x0 = X - 0.5, y0 = Y - 0.5, hw = W / 2, hh = H / 2, cx = x0 + hw, cy = y0 + hh;
    rad = Math.min(rad, hw, hh);
    area(x0, y0, x0 + W, y0 + H, (u, w, x, y) => {
      const ax = Math.abs(u - cx) - (hw - rad), ay = Math.abs(w - cy) - (hh - rad);
      const d = Math.hypot(Math.max(ax, 0), Math.max(ay, 0)) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let s = v - g * (((u - x0) / W) * 0.45 + ((w - y0) / H) * 0.55 - 0.5);
      if (b && d > -b) {
        let nx = ax > ay ? 1 : 0, ny = 1 - nx;
        if (ax > 0 && ay > 0) { const L = Math.hypot(ax, ay); nx = ax / L; ny = ay / L; }
        s += (-0.5 * nx * Math.sign(u - cx) - 0.75 * ny * Math.sign(w - cy)) * 0.36 * (1 + d / b * 0.5);
      }
      return sh(m, s, u, w, x, y);
    });
  }
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) T[y * size + x] = c; }
  function dot(u, w, c, s) {
    s = s || 2;
    const x = Math.round(OX + u * Z - s / 2), y = Math.round(OY + w * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(x + i, y + j, c);
  }
  function line(u0, w0, u1, w1, c, s) {
    s = s || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(u1 - u0), Math.abs(w1 - w0)) * Z));
    for (let k = 0; k <= n; k++) dot(u0 + (u1 - u0) * k / n, w0 + (w1 - w0) * k / n, c, s);
  }
  const WHITE = hex("#ffffff");
  function spark(u, w, r, c) {
    const x = Math.round(OX + u * Z), y = Math.round(OY + w * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) > R * 0.5 ? c : WHITE;
      px(x + k, y, col); px(x, y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : WHITE);
  }
  function ink(c) { return rgb(16 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 24 + ((c >> 16) & 255) * 0.26); }
  // 部品を別紙に描き、色つきの輪郭を足して切り抜く
  function part(fn, noLine) {
    const prev = T, buf = new Uint32Array(size * size);
    T = buf; fn(); T = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < x0) return { x: 0, y: 0, w: 0, h: 0, d: new Uint32Array(0) };
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(size - 1, x1 + 1); y1 = Math.min(size - 1, y1 + 1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x;
        let c = buf[i];
        if (!c && !noLine && x > 0 && y > 0 && x < size - 1 && y < size - 1) {
          const n = buf[i - size] || buf[i + size] || buf[i - 1] || buf[i + 1];
          if (n) c = ink(n);
        }
        d[(y - y0) * w + x - x0] = c;
      }
    }
    return { x: x0, y: y0, w, h, d };
  }
  function blit(s, du, dw) {
    const ox = s.x + Math.round((du || 0) * Z), oy = s.y + Math.round((dw || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = oy + j;
      if (y < 1 || y > size - 2) continue;
      for (let i = 0; i < s.w; i++) {
        const c = s.d[j * s.w + i], x = ox + i;
        if (c && x > 0 && x < size - 1) T[y * size + x] = c;
      }
    }
  }
  // 支点(cu,cw)まわりに拡大縮小・回転してから移動して重ねる
  function warp(s, a, cu, cw, du, dw, sx, sy) {
    if (!s.w) return;
    sx = sx || 1; sy = sy || 1;
    const cx = OX + cu * Z, cy = OY + cw * Z, tx = Math.round((du || 0) * Z), ty = Math.round((dw || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = ((k & 1 ? s.x + s.w : s.x) - cx) * sx, q = ((k & 2 ? s.y + s.h : s.y) - cy) * sy;
      const X = cx + tx + p * ca - q * sa, Y = cy + ty + p * sa + q * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const i = Math.floor(cx + (dx * ca + dy * sa) / sx) - s.x, j = Math.floor(cy + (dy * ca - dx * sa) / sy) - s.y;
        if (i < 0 || j < 0 || i >= s.w || j >= s.h) continue;
        const c = s.d[j * s.w + i];
        if (c) T[y * size + x] = c;
      }
    }
  }
  const cache = {};
  function memo(k, fn) { return cache[k] || (cache[k] = part(fn)); }

  const BL = M("101c48 1c2f6b 2a50a8 3b7ddd 63aef5 b4e0ff", "gloss");
  const TOPW = M("6a7490 8a94b0 b9c0d4 e8ecf6 ffffff", "gloss");
  const GLASS = M("1c3c78 2a50a8 63a8e8 8fd0ff b4e0ff e4f8ff", "gloss");
  const DOOR = M("120e1e 2c2840 46405c", "gloss");
  const FOLD = M("0c0a14 1a1626 2c2840 4a4660 6e6a88 8a8ea8");
  const TIRE = M("0c0a12 16121e 2c2840 46405c 6a6484");
  const HUB = M("5e5e7c 8a8ea8 b9c0d4 e8ecf6 ffffff");
  const EQ = M("3c3a52 5e5e7c 8a8ea8 b9c0d4 e8ecf6", "metal");
  const ROAD = M("2c2a40 3c3a52 5e5e7c 8a8ea8", "stone");
  const AMB = M("a06010 ffcb3d fff09a ffffff");
  const YL = hex("#fff09a"), GY = hex("#b9c0d4");
  const body = (x, y, w, front) => {
    const nose = front ? 4 : 0;
    poly([[x + 2, y - 0.4], [x + w - nose, y - 0.4], [x + w + 0.4, y + 7], [x + w + 0.4, y + 32.4], [x - 0.4, y + 32.4], [x - 0.4, y + 2]], BL, 0.62, 0.36, 1.8);
    area(x - 1, y - 1, x + w + 1, y + 33, (u, v, X, Y) => {
      if (!T[Y * size + X]) return 0;
      const d = v - y, s = 0.66 - (u - x) / w * 0.24;
      if (d < 4.4) return sh(TOPW, s + (d < 1 ? 0.3 : d > 2.4 ? -0.24 : 0.06), u, v, X, Y);
      if (d >= 18 && d < 21) return sh(TOPW, s + (d > 20 ? 0 : 0.34), u, v, X, Y);
      return 0;
    });
    line(x + 0.6, y + 22.6, x + w - 0.6, y + 22.6, hex("#63aef5"), 1);
    line(x + 1, y + 29.8, x + w - 1, y + 29.8, hex("#1c2f6b"), 2);
    const count = front ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const wx = x + 2 + i * 7;
      box(wx - 0.4, y + 6.6, 6.8, 9.8, 1.4, DOOR, 0.5, 0.2, 0.6);
      box(wx, y + 7, 6, 9, 1, GLASS, 0.6, 0.7, 0.8);
      line(wx + 0.6, y + 13.4, wx + 3.2, y + 8.2, WHITE, 2);
      line(wx + 3, y + 14, wx + 4.4, y + 11.4, WHITE, 1);
    }
    if (front) {
      box(x + 17, y + 7, 7, 22.6, 1, DOOR, 0.6, 0.3, 0.8);
      box(x + 17.8, y + 8, 2.4, 14, 0.4, GLASS, 0.6, 0.6, 0);
      box(x + 21, y + 8, 2.4, 14, 0.4, GLASS, 0.5, 0.6, 0);
      box(x + w - 1, y + 8.6, 2, 9, 0.6, GLASS, 0.8, 0.4, 0.4);
      box(x + w - 1.4, y + 24.6, 2.4, 3.4, 0.8, AMB, 0.7, 0.3, 0.6);
      box(x + 4, y + 1, 12, 2.6, 0.4, DOOR, 0.3, 0, 0);
      for (let k = 0; k < 9; k++) if (k % 3 !== 2) dot(x + 5 + k * 1.2, y + 2.2, hex("#ffcb3d"), 2);
    } else {
      box(x - 0.4, y + 23.6, 2.2, 4.6, 0.5, M("8c1224 ec3d3c ff9a8a"), 0.6, 0.4, 0.5);
      for (let k = 0; k < 4; k++) line(x + 3, y + 23.6 + k * 1.5, x + 8, y + 23.6 + k * 1.5, hex("#1c2f6b"), 1);
    }
  };
  const rear = part(() => { body(4, 20, 23, false); box(9, 16, 12, 4.2, 1.2, EQ, 0.66, 0.3, 1.2); for (let x = 11; x < 20; x += 2) line(x, 17, x, 19, hex("#5e5e7c"), 1); });
  const front = part(() => { body(30, 20, 25, true); box(36, 16, 10, 4.2, 1.2, EQ, 0.66, 0.3, 1.2); for (let x = 38; x < 45; x += 2) line(x, 17, x, 19, hex("#5e5e7c"), 1); });
  const road = part(() => { box(4, 59, 60, 4, 0.8, ROAD, 0.56, 0.3, 0.8); line(4, 59, 63, 59, hex("#b9c0d4"), 1); });
  const wheels = [0, 1, 2, 3].map(k => part(() => {
    const spin = k * TAU / 12;
    ell(34, 34, 5.7, 5.7, TIRE);
    ell(34, 34, 3.4, 3.4, HUB, -0.06);
    ell(34, 34, 2.7, 2.7, HUB, -0.3);
    for (let j = 0; j < 3; j++) line(34, 34, 34 + Math.cos(spin + j * TAU / 3) * 2.8, 34 + Math.sin(spin + j * TAU / 3) * 2.8, hex("#e8ecf6"), 2);
    ell(34, 34, 1.1, 1.1, HUB, 0.2);
    for (let j = 0; j < 12; j++) { const a = j * TAU / 12 + spin; dot(34 + Math.cos(a) * 4.9, 34 + Math.sin(a) * 4.9, hex("#6a6484"), 1); }
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const stretch = 2 * Math.sin(ph * 2), bend = 2 * Math.sin(ph * 2 + 1.4);
    const bounce = k => Math.floor((f + k * 6) / 6) % 2 ? -0.6 : 0;
    const rx = 4 - stretch / 2, ry = 19 + bounce(0) + bend;
    const fx = 38 + stretch / 2, fy = 19 + bounce(1);
    const x0 = rx + 23, x1 = fx + 1;
    blit(part(() => {
      area(x0, 16, x1, 55, (u, w, X, Y) => {
        const t = cl((u - x0) / Math.max(1, x1 - x0), 0, 1);
        const y = ry + (fy - ry) * t;
        const fold = t * 9, k = Math.floor(fold) % 2, inset = 1 + Math.abs((fold % 2) - 1) * 2;
        if (w < y + inset || w > y + 30.6 - inset) return 0;
        const d = (w - y - inset) / (30.6 - 2 * inset);
        return sh(FOLD, 0.62 - (fold % 1) * 0.4 + (k ? -0.12 : 0.1) - d * 0.22 + (d < 0.05 ? 0.3 : 0), u, w, X, Y);
      });
    }));
    blit(road);
    blit(rear, rx - 4, ry - 20);
    blit(front, fx - 30, fy - 20);
    for (const [x, y] of [[rx + 7, ry + 32], [fx + 7, fy + 32], [fx + 20, fy + 32]]) blit(wheels[f % 4], x - 34, y - 34);
    for (let x = 4.5; x < 63; x += 0.4) if ((x + f * 2) % 12 < 6) dot(x, 61.4, YL, 2);
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 8) % 24) / 24;
      line(14 - t * 10, 8 + k * 3, 17.4 - t * 10, 8 + k * 3, GY, 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return articulated_bus_hi;
},
function(){
const solar_car_hi = (() => {
  // 太陽電池カー　12fps・48コマ
  const Z = 2.27, CY = 32;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const OX = 82 - 34 * Z, OY = 82 - CY * Z;
  let T = fb;

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさへの増減）。u,w は設計座標、x,y は画素
  const TEX = {
    none: () => 0,
    wood: (u, w, x, y) => { const s = Math.sin(w * 2.6 + vn(u * 0.14, w * 0.45) * 7); return (s > 0.82 ? -0.13 : s < -0.88 ? 0.08 : 0) + (vn(u * 0.5, w * 2.4) - 0.5) * 0.1; },
    woodv: (u, w) => { const s = Math.sin(u * 2.6 + vn(w * 0.14, u * 0.45) * 7); return (s > 0.82 ? -0.13 : s < -0.88 ? 0.08 : 0) + (vn(w * 0.5, u * 2.4) - 0.5) * 0.1; },
    cloth: (u, w, x, y) => ((x + y) & 1 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.03 : 0) + (vn(u * 0.5, w * 0.5) - 0.5) * 0.08,
    stone: (u, w, x, y) => { const h = h2(x, y); return (vn(u * 0.45, w * 0.45) - 0.5) * 0.24 + (vn(u * 1.3, w * 1.3) - 0.5) * 0.14 + (h > 0.95 ? -0.16 : h < 0.04 ? 0.14 : 0); },
    clay: (u, w, x, y) => { const h = h2(x, y); return (vn(u * 0.3, w * 0.3) - 0.5) * 0.18 + (h > 0.94 ? -0.14 : h < 0.03 ? 0.1 : 0); },
    metal: (u, w) => { const s = Math.sin((u + w * 0.6) * 0.42); return s > 0.9 ? 0.15 : s < -0.8 ? -0.08 : 0; },
    gloss: (u, w) => (vn(u * 0.18, w * 0.18) - 0.5) * 0.07,
    fur: (u, w, x, y) => (vn(u * 2.2 + w * 0.8, w * 0.7 - u * 0.3) - 0.5) * 0.24 + (h2(x, y) - 0.5) * 0.06,
    paper: (u, w, x, y) => (h2(x, y) - 0.5) * 0.06 + (vn(u * 0.8, w * 0.8) - 0.5) * 0.08,
    grass: (u, w, x, y) => (vn(u * 2.4, w * 0.9) - 0.5) * 0.34 + (h2(x, y) > 0.9 ? 0.14 : 0),
    pile: (u, w, x, y) => (h2(x, y) - 0.5) * 0.13 + (vn(u * 1.4, w * 1.4) - 0.5) * 0.08,
    rope: (u, w) => (Math.sin((u + w) * 5) > 0.4 ? -0.12 : 0.04)
  };
  const ramps = {};
  // 材質。cols は暗→明の色を空白区切りで指定
  function M(cols, tex) {
    let r = ramps[cols];
    if (!r) {
      const src = cols.split(" ").map(c => hex("#" + c)), n = 22;
      r = ramps[cols] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
        r[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
      }
    }
    return { r, t: TEX[tex || "none"] };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, u, w, x, y) {
    const n = m.r.length - 1;
    const k = Math.floor((v + m.t(u, w, x, y)) * n + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.8 + 0.5);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * Z)), xb = Math.min(size - 2, Math.ceil(OX + x1 * Z));
    const ya = Math.max(1, Math.floor(OY + y0 * Z)), yb = Math.min(size - 2, Math.ceil(OY + y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * nz;
    return 0.2 + l * 0.68 + (l > 0.94 ? (l - 0.94) * 3 : 0) + (nx * 0.6 + ny * 0.75 > 0.78 ? 0.09 : 0);
  }
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, w, x, y) => {
      const nx = (u - cx) / rx, ny = (w - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : sh(m, lit(nx, ny, Math.sqrt(1 - d)) + (bias || 0), u, w, x, y);
    });
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, w, x, y) => {
      const t = cl(((u - x0) * dx + (w - y0) * dy) / L2, 0, 1);
      const px = u - x0 - t * dx, py = w - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      return sh(m, lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + (bias || 0), u, w, x, y);
    });
  }
  // 面取りつき多角形。v=基準の明るさ g=全体の傾斜 b=面取り幅
  function poly(p, m, v, g, b) {
    if (v === undefined) v = 0.62;
    if (g === undefined) g = 0.3;
    if (b === undefined) b = 1.2;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999, A = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
      A += q[0] * s[1] - s[0] * q[1];
    }
    const E = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1, k = A > 0 ? 1 : -1;
      return [q[0], q[1], dx, dy, dx * dx + dy * dy || 1, (dy / L) * k, (-dx / L) * k, s[1]];
    });
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false, best = 1e9, nx = 0, ny = 0;
      for (const e of E) {
        if ((e[1] > w) !== (e[7] > w) && u < e[2] * (w - e[1]) / e[3] + e[0]) inside = !inside;
        if (b) {
          const t = cl(((u - e[0]) * e[2] + (w - e[1]) * e[3]) / e[4], 0, 1);
          const d = Math.hypot(u - e[0] - t * e[2], w - e[1] - t * e[3]);
          if (d < best) { best = d; nx = e[5]; ny = e[6]; }
        }
      }
      if (!inside) return 0;
      let s = v - g * (((u - x0) / (x1 - x0 || 1)) * 0.45 + ((w - y0) / (y1 - y0 || 1)) * 0.55 - 0.5);
      if (b && best < b) s += (-0.5 * nx - 0.75 * ny) * 0.34 * (1 - best / b * 0.5);
      return sh(m, s, u, w, x, y);
    });
  }
  // 角丸の板。座標は左上の画素中心と幅・高さ
  function box(X, Y, W, H, rad, m, v, g, b) {
    if (v === undefined) v = 0.62;
    if (g === undefined) g = 0.3;
    if (b === undefined) b = 1.4;
    const x0 = X - 0.5, y0 = Y - 0.5, hw = W / 2, hh = H / 2, cx = x0 + hw, cy = y0 + hh;
    rad = Math.min(rad, hw, hh);
    area(x0, y0, x0 + W, y0 + H, (u, w, x, y) => {
      const ax = Math.abs(u - cx) - (hw - rad), ay = Math.abs(w - cy) - (hh - rad);
      const d = Math.hypot(Math.max(ax, 0), Math.max(ay, 0)) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let s = v - g * (((u - x0) / W) * 0.45 + ((w - y0) / H) * 0.55 - 0.5);
      if (b && d > -b) {
        let nx = ax > ay ? 1 : 0, ny = 1 - nx;
        if (ax > 0 && ay > 0) { const L = Math.hypot(ax, ay); nx = ax / L; ny = ay / L; }
        s += (-0.5 * nx * Math.sign(u - cx) - 0.75 * ny * Math.sign(w - cy)) * 0.36 * (1 + d / b * 0.5);
      }
      return sh(m, s, u, w, x, y);
    });
  }
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) T[y * size + x] = c; }
  function dot(u, w, c, s) {
    s = s || 2;
    const x = Math.round(OX + u * Z - s / 2), y = Math.round(OY + w * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(x + i, y + j, c);
  }
  function line(u0, w0, u1, w1, c, s) {
    s = s || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(u1 - u0), Math.abs(w1 - w0)) * Z));
    for (let k = 0; k <= n; k++) dot(u0 + (u1 - u0) * k / n, w0 + (w1 - w0) * k / n, c, s);
  }
  const WHITE = hex("#ffffff");
  function spark(u, w, r, c) {
    const x = Math.round(OX + u * Z), y = Math.round(OY + w * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) > R * 0.5 ? c : WHITE;
      px(x + k, y, col); px(x, y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : WHITE);
  }
  function ink(c) { return rgb(16 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 24 + ((c >> 16) & 255) * 0.26); }
  // 部品を別紙に描き、色つきの輪郭を足して切り抜く
  function part(fn, noLine) {
    const prev = T, buf = new Uint32Array(size * size);
    T = buf; fn(); T = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < x0) return { x: 0, y: 0, w: 0, h: 0, d: new Uint32Array(0) };
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(size - 1, x1 + 1); y1 = Math.min(size - 1, y1 + 1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x;
        let c = buf[i];
        if (!c && !noLine && x > 0 && y > 0 && x < size - 1 && y < size - 1) {
          const n = buf[i - size] || buf[i + size] || buf[i - 1] || buf[i + 1];
          if (n) c = ink(n);
        }
        d[(y - y0) * w + x - x0] = c;
      }
    }
    return { x: x0, y: y0, w, h, d };
  }
  function blit(s, du, dw) {
    const ox = s.x + Math.round((du || 0) * Z), oy = s.y + Math.round((dw || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = oy + j;
      if (y < 1 || y > size - 2) continue;
      for (let i = 0; i < s.w; i++) {
        const c = s.d[j * s.w + i], x = ox + i;
        if (c && x > 0 && x < size - 1) T[y * size + x] = c;
      }
    }
  }
  // 支点(cu,cw)まわりに拡大縮小・回転してから移動して重ねる
  function warp(s, a, cu, cw, du, dw, sx, sy) {
    if (!s.w) return;
    sx = sx || 1; sy = sy || 1;
    const cx = OX + cu * Z, cy = OY + cw * Z, tx = Math.round((du || 0) * Z), ty = Math.round((dw || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = ((k & 1 ? s.x + s.w : s.x) - cx) * sx, q = ((k & 2 ? s.y + s.h : s.y) - cy) * sy;
      const X = cx + tx + p * ca - q * sa, Y = cy + ty + p * sa + q * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const i = Math.floor(cx + (dx * ca + dy * sa) / sx) - s.x, j = Math.floor(cy + (dy * ca - dx * sa) / sy) - s.y;
        if (i < 0 || j < 0 || i >= s.w || j >= s.h) continue;
        const c = s.d[j * s.w + i];
        if (c) T[y * size + x] = c;
      }
    }
  }
  const cache = {};
  function memo(k, fn) { return cache[k] || (cache[k] = part(fn)); }

  const GOLD = M("8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const BODY = M("6a7490 9aa2bc c4ccdf e8ecf6 f4f8ff ffffff", "gloss");
  const ORANGE = M("8c3c08 d06a14 ff9c32 ffc070", "gloss");
  const LOW = M("3c3a52 5e5e7c 8a8ea8 b9c0d4", "gloss");
  const CELL = M("0e1640 1c2f6b 2a50a8 3b7ddd 63aef5 b4e0ff e4f8ff", "none");
  const BUBBLE = M("145070 2a86a8 63d0e8 b4f0ff e8fcff ffffff", "gloss");
  const TIRE = M("0c0a12 16121e 2c2840 46405c 6a6484");
  const HUB = M("5e5e7c 8a8ea8 b9c0d4 e8ecf6 ffffff");
  const G = hex("#ffcb3d"), GY1 = hex("#5e5e7c"), B3 = hex("#63aef5"), B4 = hex("#b4e0ff");
  const sun = part(() => { ell(13, 13, 5.6, 5.6, GOLD); ell(11.4, 11.4, 1.6, 1.4, GOLD, 0.45); });
  const wheels = [0, 1, 2, 3].map(k => part(() => {
    const spin = k * TAU / 12;
    ell(34, 34, 6, 6, TIRE);
    ell(34, 34, 3.5, 3.5, HUB, -0.04);
    ell(34, 34, 2.8, 2.8, HUB, -0.3);
    for (let j = 0; j < 3; j++) line(34, 34, 34 + Math.cos(spin + j * TAU / 3) * 2.9, 34 + Math.sin(spin + j * TAU / 3) * 2.9, hex("#e8ecf6"), 2);
    ell(34, 34, 1.2, 1.2, HUB, 0.2);
  }));
  const chassis = part(() => {
    poly([[4, 44], [12, 40.6], [52, 35.6], [61, 38.8], [64.2, 44], [60, 50.4], [50, 52.4], [14, 51.4], [5.6, 48]], BODY, 0.66, 0.34, 2);
    area(3, 44, 66, 53, (u, w, x, y) => {
      if (!T[y * size + x]) return 0;
      if (w >= 45 && w < 47) return sh(ORANGE, 0.7 - (u - 4) / 160, u, w, x, y);
      if (w >= 48.6) return sh(LOW, 0.62 - (w - 48.6) / 7 - (u - 34) / 180, u, w, x, y);
      return 0;
    });
    line(14, 50.2, 48, 50.2, GY1, 1);
    box(55, 42.8, 4.4, 2.4, 0.8, GOLD, 0.8, 0.2, 0.6);
    box(4.6, 45, 3.2, 2.4, 0.6, M("8c1224 ec3d3c ff9a8a"), 0.6, 0.4, 0.5);
  });
  const roof = part(() => {
    poly([[5, 41], [19, 24.8], [33, 20.8], [50, 23.8], [61.4, 37], [62.4, 40], [50, 42.4], [8, 45.4]], BODY, 0.7, 0.3, 1.4);
  });
  const panel = [[9, 40], [20, 27], [33, 23.6], [48, 26], [58.4, 38], [48, 40.4], [10, 42.4]];
  const panels = Array.from({ length: 24 }, (_, k) => () => memo("p" + k, () => {
    const sweep = k / 24 * 90 - 10;
    poly(panel, CELL, 0.4, 0, 0);
    area(8, 22, 60, 44, (u, w, x, y) => {
      if (!T[y * size + x]) return 0;
      const sk = u + (w - 30) * 0.9, g = w + (u - 34) * 0.06;
      const gx = ((sk % 7) + 7) % 7, gy = ((g % 5) + 5) % 5;
      const d = Math.abs(sk - sweep);
      const glow = d < 7 ? (1 - d / 7) * 0.45 : 0;
      if (gx < 0.5 || gy < 0.5) return sh(CELL, 0.68 + glow, u, w, x, y);
      return sh(CELL, 0.34 - (w - 24) / 90 + (gx < 1.4 || gy < 1.4 ? 0.14 : 0) - (gx > 6 ? 0.08 : 0) + glow, u, w, x, y);
    });
  }));
  const dome = part(() => {
    ell(40, 24, 9.2, 7.2, BUBBLE, -0.04);
    box(30.6, 27, 19.6, 2.6, 1, BODY, 0.76, 0.2, 0.8);
    ell(41.4, 24.6, 2.6, 2.8, BUBBLE, -0.34);
    line(34.6, 22.4, 36.6, 19.4, WHITE, 2); dot(34, 24.4, WHITE, 2);
  });

  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.floor(f / 6) % 2 ? -0.7 : 0;
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + ph;
      line(13 + Math.cos(a) * 7.4, 13 + Math.sin(a) * 7.4, 13 + Math.cos(a) * (k % 2 ? 9.2 : 10.4), 13 + Math.sin(a) * (k % 2 ? 9.2 : 10.4), G, 2);
    }
    blit(sun);
    blit(wheels[f % 4], 40 - 34, 51 - 34);
    blit(chassis, 0, bob);
    blit(roof, 0, bob);
    const k = Math.floor((f * 2 % 48) / 2);
    blit(panels[k](), 0, bob);
    blit(dome, 0, bob);
    blit(wheels[f % 4], 18 - 34, 52 - 34);
    blit(wheels[f % 4], 51 - 34, 52 - 34);
    const sweep = k / 24 * 90 - 10;
    if (sweep > 8 && sweep < 56) spark(sweep, 29 + bob, f % 4 < 2 ? 3 : 2, B4);
    for (let j = 0; j < 5; j++) {
      const t = ((f * 3 + j * 10) % 24) / 24;
      const y = [30, 56, 61, 35, 59][j], x = [14, 34, 52, 10, 14][j] - t * 9;
      for (let i = 0; i < 5; i += 0.4) if (y > 55 || x + i < 9) dot(x + i, y, i < 2 ? B3 : B4, i > 1 && i < 4 ? 2 : 1);
    }
    for (let x = 8; x < 60; x += 0.4) if ((x + f * 3) % 16 < 8) dot(x, 60.4, hex("#8a8ea8"), 2);
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return solar_car_hi;
},
function(){
const photo_mode_frame_hi = (() => {
  // 写真撮影モードの枠　12fps・48コマ
  const Z = 2.27, CY = 33.5;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const OX = 82 - 34 * Z, OY = 82 - CY * Z;
  let T = fb;

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさへの増減）。u,w は設計座標、x,y は画素
  const TEX = {
    none: () => 0,
    wood: (u, w, x, y) => { const s = Math.sin(w * 2.6 + vn(u * 0.14, w * 0.45) * 7); return (s > 0.82 ? -0.13 : s < -0.88 ? 0.08 : 0) + (vn(u * 0.5, w * 2.4) - 0.5) * 0.1; },
    woodv: (u, w) => { const s = Math.sin(u * 2.6 + vn(w * 0.14, u * 0.45) * 7); return (s > 0.82 ? -0.13 : s < -0.88 ? 0.08 : 0) + (vn(w * 0.5, u * 2.4) - 0.5) * 0.1; },
    cloth: (u, w, x, y) => ((x + y) & 1 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.03 : 0) + (vn(u * 0.5, w * 0.5) - 0.5) * 0.08,
    stone: (u, w, x, y) => { const h = h2(x, y); return (vn(u * 0.45, w * 0.45) - 0.5) * 0.24 + (vn(u * 1.3, w * 1.3) - 0.5) * 0.14 + (h > 0.95 ? -0.16 : h < 0.04 ? 0.14 : 0); },
    clay: (u, w, x, y) => { const h = h2(x, y); return (vn(u * 0.3, w * 0.3) - 0.5) * 0.18 + (h > 0.94 ? -0.14 : h < 0.03 ? 0.1 : 0); },
    metal: (u, w) => { const s = Math.sin((u + w * 0.6) * 0.42); return s > 0.9 ? 0.15 : s < -0.8 ? -0.08 : 0; },
    gloss: (u, w) => (vn(u * 0.18, w * 0.18) - 0.5) * 0.07,
    fur: (u, w, x, y) => (vn(u * 2.2 + w * 0.8, w * 0.7 - u * 0.3) - 0.5) * 0.24 + (h2(x, y) - 0.5) * 0.06,
    paper: (u, w, x, y) => (h2(x, y) - 0.5) * 0.06 + (vn(u * 0.8, w * 0.8) - 0.5) * 0.08,
    grass: (u, w, x, y) => (vn(u * 2.4, w * 0.9) - 0.5) * 0.34 + (h2(x, y) > 0.9 ? 0.14 : 0),
    pile: (u, w, x, y) => (h2(x, y) - 0.5) * 0.13 + (vn(u * 1.4, w * 1.4) - 0.5) * 0.08,
    rope: (u, w) => (Math.sin((u + w) * 5) > 0.4 ? -0.12 : 0.04)
  };
  const ramps = {};
  // 材質。cols は暗→明の色を空白区切りで指定
  function M(cols, tex) {
    let r = ramps[cols];
    if (!r) {
      const src = cols.split(" ").map(c => hex("#" + c)), n = 22;
      r = ramps[cols] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
        r[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
      }
    }
    return { r, t: TEX[tex || "none"] };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, u, w, x, y) {
    const n = m.r.length - 1;
    const k = Math.floor((v + m.t(u, w, x, y)) * n + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.8 + 0.5);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * Z)), xb = Math.min(size - 2, Math.ceil(OX + x1 * Z));
    const ya = Math.max(1, Math.floor(OY + y0 * Z)), yb = Math.min(size - 2, Math.ceil(OY + y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * nz;
    return 0.2 + l * 0.68 + (l > 0.94 ? (l - 0.94) * 3 : 0) + (nx * 0.6 + ny * 0.75 > 0.78 ? 0.09 : 0);
  }
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, w, x, y) => {
      const nx = (u - cx) / rx, ny = (w - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : sh(m, lit(nx, ny, Math.sqrt(1 - d)) + (bias || 0), u, w, x, y);
    });
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, w, x, y) => {
      const t = cl(((u - x0) * dx + (w - y0) * dy) / L2, 0, 1);
      const px = u - x0 - t * dx, py = w - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      return sh(m, lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + (bias || 0), u, w, x, y);
    });
  }
  // 面取りつき多角形。v=基準の明るさ g=全体の傾斜 b=面取り幅
  function poly(p, m, v, g, b) {
    if (v === undefined) v = 0.62;
    if (g === undefined) g = 0.3;
    if (b === undefined) b = 1.2;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999, A = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
      A += q[0] * s[1] - s[0] * q[1];
    }
    const E = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1, k = A > 0 ? 1 : -1;
      return [q[0], q[1], dx, dy, dx * dx + dy * dy || 1, (dy / L) * k, (-dx / L) * k, s[1]];
    });
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false, best = 1e9, nx = 0, ny = 0;
      for (const e of E) {
        if ((e[1] > w) !== (e[7] > w) && u < e[2] * (w - e[1]) / e[3] + e[0]) inside = !inside;
        if (b) {
          const t = cl(((u - e[0]) * e[2] + (w - e[1]) * e[3]) / e[4], 0, 1);
          const d = Math.hypot(u - e[0] - t * e[2], w - e[1] - t * e[3]);
          if (d < best) { best = d; nx = e[5]; ny = e[6]; }
        }
      }
      if (!inside) return 0;
      let s = v - g * (((u - x0) / (x1 - x0 || 1)) * 0.45 + ((w - y0) / (y1 - y0 || 1)) * 0.55 - 0.5);
      if (b && best < b) s += (-0.5 * nx - 0.75 * ny) * 0.34 * (1 - best / b * 0.5);
      return sh(m, s, u, w, x, y);
    });
  }
  // 角丸の板。座標は左上の画素中心と幅・高さ
  function box(X, Y, W, H, rad, m, v, g, b) {
    if (v === undefined) v = 0.62;
    if (g === undefined) g = 0.3;
    if (b === undefined) b = 1.4;
    const x0 = X - 0.5, y0 = Y - 0.5, hw = W / 2, hh = H / 2, cx = x0 + hw, cy = y0 + hh;
    rad = Math.min(rad, hw, hh);
    area(x0, y0, x0 + W, y0 + H, (u, w, x, y) => {
      const ax = Math.abs(u - cx) - (hw - rad), ay = Math.abs(w - cy) - (hh - rad);
      const d = Math.hypot(Math.max(ax, 0), Math.max(ay, 0)) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let s = v - g * (((u - x0) / W) * 0.45 + ((w - y0) / H) * 0.55 - 0.5);
      if (b && d > -b) {
        let nx = ax > ay ? 1 : 0, ny = 1 - nx;
        if (ax > 0 && ay > 0) { const L = Math.hypot(ax, ay); nx = ax / L; ny = ay / L; }
        s += (-0.5 * nx * Math.sign(u - cx) - 0.75 * ny * Math.sign(w - cy)) * 0.36 * (1 + d / b * 0.5);
      }
      return sh(m, s, u, w, x, y);
    });
  }
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) T[y * size + x] = c; }
  function dot(u, w, c, s) {
    s = s || 2;
    const x = Math.round(OX + u * Z - s / 2), y = Math.round(OY + w * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(x + i, y + j, c);
  }
  function line(u0, w0, u1, w1, c, s) {
    s = s || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(u1 - u0), Math.abs(w1 - w0)) * Z));
    for (let k = 0; k <= n; k++) dot(u0 + (u1 - u0) * k / n, w0 + (w1 - w0) * k / n, c, s);
  }
  const WHITE = hex("#ffffff");
  function spark(u, w, r, c) {
    const x = Math.round(OX + u * Z), y = Math.round(OY + w * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) > R * 0.5 ? c : WHITE;
      px(x + k, y, col); px(x, y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : WHITE);
  }
  function ink(c) { return rgb(16 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 24 + ((c >> 16) & 255) * 0.26); }
  // 部品を別紙に描き、色つきの輪郭を足して切り抜く
  function part(fn, noLine) {
    const prev = T, buf = new Uint32Array(size * size);
    T = buf; fn(); T = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < x0) return { x: 0, y: 0, w: 0, h: 0, d: new Uint32Array(0) };
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(size - 1, x1 + 1); y1 = Math.min(size - 1, y1 + 1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x;
        let c = buf[i];
        if (!c && !noLine && x > 0 && y > 0 && x < size - 1 && y < size - 1) {
          const n = buf[i - size] || buf[i + size] || buf[i - 1] || buf[i + 1];
          if (n) c = ink(n);
        }
        d[(y - y0) * w + x - x0] = c;
      }
    }
    return { x: x0, y: y0, w, h, d };
  }
  function blit(s, du, dw) {
    const ox = s.x + Math.round((du || 0) * Z), oy = s.y + Math.round((dw || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = oy + j;
      if (y < 1 || y > size - 2) continue;
      for (let i = 0; i < s.w; i++) {
        const c = s.d[j * s.w + i], x = ox + i;
        if (c && x > 0 && x < size - 1) T[y * size + x] = c;
      }
    }
  }
  // 支点(cu,cw)まわりに拡大縮小・回転してから移動して重ねる
  function warp(s, a, cu, cw, du, dw, sx, sy) {
    if (!s.w) return;
    sx = sx || 1; sy = sy || 1;
    const cx = OX + cu * Z, cy = OY + cw * Z, tx = Math.round((du || 0) * Z), ty = Math.round((dw || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = ((k & 1 ? s.x + s.w : s.x) - cx) * sx, q = ((k & 2 ? s.y + s.h : s.y) - cy) * sy;
      const X = cx + tx + p * ca - q * sa, Y = cy + ty + p * sa + q * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const i = Math.floor(cx + (dx * ca + dy * sa) / sx) - s.x, j = Math.floor(cy + (dy * ca - dx * sa) / sy) - s.y;
        if (i < 0 || j < 0 || i >= s.w || j >= s.h) continue;
        const c = s.d[j * s.w + i];
        if (c) T[y * size + x] = c;
      }
    }
  }
  const cache = {};
  function memo(k, fn) { return cache[k] || (cache[k] = part(fn)); }

  const WHT = M("5a6890 8fa4d0 c4d0ec f4f8ff ffffff");
  const RING = M("3c3a52 8a8ea8 b9c0d4 f4f8ff ffffff", "metal");
  const BTN = M("4a0814 8c1224 d02432 ec3d3c ff7a62 ffc0b0", "gloss");
  const BTNDN = M("3a0410 6e0f1e a3162a d02432", "gloss");
  const GRN = M("103820 23753a 3aa845 74cf4e c4f07a", "gloss");
  const YEL = M("8a5412 cf8d1e ffcb3d fff09a fffbe0", "gloss");
  const FL = M("ffd456 fff6b0 fffde0 ffffff");
  const GRID = hex("#7c94c4"), GRID2 = hex("#4c5c88"), K = hex("#251728"), F6 = hex("#fff6b0");
  const corner = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => part(() => {
    const x = 34, y = 34;
    const hx = sx > 0 ? x : x - 12, vx = sx > 0 ? x : x - 3, vy = sy > 0 ? y : y - 12, hy = sy > 0 ? y : y - 3;
    const P = [[x - sx * 0.5, y - sy * 0.5], [x + sx * 12.5, y - sy * 0.5], [x + sx * 12.5, y + sy * 3.5], [x + sx * 3.5, y + sy * 3.5], [x + sx * 3.5, y + sy * 12.5], [x - sx * 0.5, y + sy * 12.5]];
    poly(P, WHT, 0.76, 0.34, 1.3);
    dot(x + sx * 1.6, y + sy * 1.6, hex("#8fa4d0"), 3);
  }));
  const focus = (s, lock) => memo("f" + s + lock, () => {
    const m = lock ? GRN : YEL;
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        cap(34 + a * s, 34 + b * s, 34 + a * (s - 3), 34 + b * s, 0.75, 0.75, m, 0.12);
        cap(34 + a * s, 34 + b * s, 34 + a * s, 34 + b * (s - 3), 0.75, 0.75, m, 0.12);
      }
    }
    cap(32.8, 34, 35.2, 34, 0.55, 0.55, m, 0.12); cap(34, 32.8, 34, 35.2, 0.55, 0.55, m, 0.12);
  });
  const rec = [1, 0].map(on => part(() => { ell(14, 14, 2.3, 2.3, on ? BTN : BTNDN); if (on) dot(13.2, 13.2, hex("#ffc0b0"), 2); }));
  const batt = part(() => {
    box(49, 12, 8.4, 5.4, 1, WHT, 0.8, 0.2, 0.7); box(57, 13.4, 1.6, 2.6, 0.4, WHT, 0.6, 0, 0);
    box(50, 13, 6.4, 3.4, 0.3, M("120a1c 251728"), 0.5, 0, 0);
    box(50.2, 13.2, 1.8, 3, 0.2, GRN, 0.7, 0.4, 0); box(52.3, 13.2, 1.8, 3, 0.2, GRN, 0.66, 0.4, 0);
  });
  const shutter = [0, 1].map(press => part(() => {
    const R = press ? 6 : 8;
    ell(34, 54, 9.2, 9.2, RING);
    ell(34, 54, 7.4, 7.4, RING, -0.3);
    ell(34, 54, R - 1.6, R - 1.6, press ? BTNDN : BTN);
    if (!press) { ell(31.6, 51.6, 1.7, 1.2, BTN, 0.5); }
  }));

  function scene(f) {
    let inset = 0, flash = 0, press = 0;
    if (f >= 16 && f < 28) inset = (f - 15) / 12 * 6;
    else if (f >= 28 && f < 36) { inset = 6; flash = f >= 30 ? 36 - f : 0; press = f < 33 ? 1 : 0; }
    else if (f >= 36 && f < 44) inset = (44 - f) / 8 * 6;
    const x0 = 5 + inset, x1 = 62 - inset, y0 = 5 + inset, y1 = 48 - inset * 0.5;
    for (let k = 1; k <= 2; k++) {
      const x = x0 + (x1 - x0) * k / 3, y = y0 + (y1 - y0) * k / 3;
      for (let v = y0 + 2; v <= y1 - 2; v += 0.4) if (v % 4 < 3) { dot(x, v, GRID, 1); dot(x + 0.45, v, GRID2, 1); }
      for (let u = x0 + 2; u <= x1 - 2; u += 0.4) if (u % 4 < 3) { dot(u, y, GRID, 1); dot(u, y + 0.45, GRID2, 1); }
    }
    [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([x, y], i) => blit(corner[i], x - 34, y - 34));
    const lock = inset >= 6 ? 1 : 0;
    const mx = 34, my = (y0 + y1) / 2, s = 8 - Math.round(inset / 3);
    blit(focus(s, lock), 0, my - 34);
    blit(rec[f % 24 < 16 ? 0 : 1], 0, inset * 0.6);
    blit(batt, 0, inset * 0.6);
    blit(shutter[press]);
    if (flash > 0) {
      const r = flash * 3.6 - 1;
      blit(part(() => {
        const p = [];
        for (let i = 0; i < 16; i++) {
          const a = i * TAU / 16, q = i % 2 ? r * 0.45 : r * (i % 4 ? 0.75 : 1);
          p.push([mx + Math.cos(a) * q, my + Math.sin(a) * q]);
        }
        poly(p, FL, 0.3, 0, 0);
        ell(mx, my, r * 0.55, r * 0.55, FL, 0.1);
        ell(mx, my, r * 0.38, r * 0.38, FL, 0.6);
      }, true));
      if (flash > 3) {
        for (let x = x0 + 4; x <= x1 - 4; x += 1.8) for (let y = y0 + 4; y <= y1 - 4; y += 1.8) dot(x, y, (Math.round(x + y) % 3) ? WHITE : F6, 1);
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return photo_mode_frame_hi;
},
function(){
const damage_direction_hi = (() => {
  // 被弾方向の赤い弧　12fps・48コマ
  const Z = 2.33, CY = 34;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const OX = 82 - 34 * Z, OY = 82 - CY * Z;
  let T = fb;

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさへの増減）。u,w は設計座標、x,y は画素
  const TEX = {
    none: () => 0,
    wood: (u, w, x, y) => { const s = Math.sin(w * 2.6 + vn(u * 0.14, w * 0.45) * 7); return (s > 0.82 ? -0.13 : s < -0.88 ? 0.08 : 0) + (vn(u * 0.5, w * 2.4) - 0.5) * 0.1; },
    woodv: (u, w) => { const s = Math.sin(u * 2.6 + vn(w * 0.14, u * 0.45) * 7); return (s > 0.82 ? -0.13 : s < -0.88 ? 0.08 : 0) + (vn(w * 0.5, u * 2.4) - 0.5) * 0.1; },
    cloth: (u, w, x, y) => ((x + y) & 1 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.03 : 0) + (vn(u * 0.5, w * 0.5) - 0.5) * 0.08,
    stone: (u, w, x, y) => { const h = h2(x, y); return (vn(u * 0.45, w * 0.45) - 0.5) * 0.24 + (vn(u * 1.3, w * 1.3) - 0.5) * 0.14 + (h > 0.95 ? -0.16 : h < 0.04 ? 0.14 : 0); },
    clay: (u, w, x, y) => { const h = h2(x, y); return (vn(u * 0.3, w * 0.3) - 0.5) * 0.18 + (h > 0.94 ? -0.14 : h < 0.03 ? 0.1 : 0); },
    metal: (u, w) => { const s = Math.sin((u + w * 0.6) * 0.42); return s > 0.9 ? 0.15 : s < -0.8 ? -0.08 : 0; },
    gloss: (u, w) => (vn(u * 0.18, w * 0.18) - 0.5) * 0.07,
    fur: (u, w, x, y) => (vn(u * 2.2 + w * 0.8, w * 0.7 - u * 0.3) - 0.5) * 0.24 + (h2(x, y) - 0.5) * 0.06,
    paper: (u, w, x, y) => (h2(x, y) - 0.5) * 0.06 + (vn(u * 0.8, w * 0.8) - 0.5) * 0.08,
    grass: (u, w, x, y) => (vn(u * 2.4, w * 0.9) - 0.5) * 0.34 + (h2(x, y) > 0.9 ? 0.14 : 0),
    pile: (u, w, x, y) => (h2(x, y) - 0.5) * 0.13 + (vn(u * 1.4, w * 1.4) - 0.5) * 0.08,
    rope: (u, w) => (Math.sin((u + w) * 5) > 0.4 ? -0.12 : 0.04)
  };
  const ramps = {};
  // 材質。cols は暗→明の色を空白区切りで指定
  function M(cols, tex) {
    let r = ramps[cols];
    if (!r) {
      const src = cols.split(" ").map(c => hex("#" + c)), n = 22;
      r = ramps[cols] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
        r[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
      }
    }
    return { r, t: TEX[tex || "none"] };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, u, w, x, y) {
    const n = m.r.length - 1;
    const k = Math.floor((v + m.t(u, w, x, y)) * n + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.8 + 0.5);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * Z)), xb = Math.min(size - 2, Math.ceil(OX + x1 * Z));
    const ya = Math.max(1, Math.floor(OY + y0 * Z)), yb = Math.min(size - 2, Math.ceil(OY + y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * nz;
    return 0.2 + l * 0.68 + (l > 0.94 ? (l - 0.94) * 3 : 0) + (nx * 0.6 + ny * 0.75 > 0.78 ? 0.09 : 0);
  }
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, w, x, y) => {
      const nx = (u - cx) / rx, ny = (w - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : sh(m, lit(nx, ny, Math.sqrt(1 - d)) + (bias || 0), u, w, x, y);
    });
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, w, x, y) => {
      const t = cl(((u - x0) * dx + (w - y0) * dy) / L2, 0, 1);
      const px = u - x0 - t * dx, py = w - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      return sh(m, lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + (bias || 0), u, w, x, y);
    });
  }
  // 面取りつき多角形。v=基準の明るさ g=全体の傾斜 b=面取り幅
  function poly(p, m, v, g, b) {
    if (v === undefined) v = 0.62;
    if (g === undefined) g = 0.3;
    if (b === undefined) b = 1.2;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999, A = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
      A += q[0] * s[1] - s[0] * q[1];
    }
    const E = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1, k = A > 0 ? 1 : -1;
      return [q[0], q[1], dx, dy, dx * dx + dy * dy || 1, (dy / L) * k, (-dx / L) * k, s[1]];
    });
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false, best = 1e9, nx = 0, ny = 0;
      for (const e of E) {
        if ((e[1] > w) !== (e[7] > w) && u < e[2] * (w - e[1]) / e[3] + e[0]) inside = !inside;
        if (b) {
          const t = cl(((u - e[0]) * e[2] + (w - e[1]) * e[3]) / e[4], 0, 1);
          const d = Math.hypot(u - e[0] - t * e[2], w - e[1] - t * e[3]);
          if (d < best) { best = d; nx = e[5]; ny = e[6]; }
        }
      }
      if (!inside) return 0;
      let s = v - g * (((u - x0) / (x1 - x0 || 1)) * 0.45 + ((w - y0) / (y1 - y0 || 1)) * 0.55 - 0.5);
      if (b && best < b) s += (-0.5 * nx - 0.75 * ny) * 0.34 * (1 - best / b * 0.5);
      return sh(m, s, u, w, x, y);
    });
  }
  // 角丸の板。座標は左上の画素中心と幅・高さ
  function box(X, Y, W, H, rad, m, v, g, b) {
    if (v === undefined) v = 0.62;
    if (g === undefined) g = 0.3;
    if (b === undefined) b = 1.4;
    const x0 = X - 0.5, y0 = Y - 0.5, hw = W / 2, hh = H / 2, cx = x0 + hw, cy = y0 + hh;
    rad = Math.min(rad, hw, hh);
    area(x0, y0, x0 + W, y0 + H, (u, w, x, y) => {
      const ax = Math.abs(u - cx) - (hw - rad), ay = Math.abs(w - cy) - (hh - rad);
      const d = Math.hypot(Math.max(ax, 0), Math.max(ay, 0)) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let s = v - g * (((u - x0) / W) * 0.45 + ((w - y0) / H) * 0.55 - 0.5);
      if (b && d > -b) {
        let nx = ax > ay ? 1 : 0, ny = 1 - nx;
        if (ax > 0 && ay > 0) { const L = Math.hypot(ax, ay); nx = ax / L; ny = ay / L; }
        s += (-0.5 * nx * Math.sign(u - cx) - 0.75 * ny * Math.sign(w - cy)) * 0.36 * (1 + d / b * 0.5);
      }
      return sh(m, s, u, w, x, y);
    });
  }
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) T[y * size + x] = c; }
  function dot(u, w, c, s) {
    s = s || 2;
    const x = Math.round(OX + u * Z - s / 2), y = Math.round(OY + w * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(x + i, y + j, c);
  }
  function line(u0, w0, u1, w1, c, s) {
    s = s || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(u1 - u0), Math.abs(w1 - w0)) * Z));
    for (let k = 0; k <= n; k++) dot(u0 + (u1 - u0) * k / n, w0 + (w1 - w0) * k / n, c, s);
  }
  const WHITE = hex("#ffffff");
  function spark(u, w, r, c) {
    const x = Math.round(OX + u * Z), y = Math.round(OY + w * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) > R * 0.5 ? c : WHITE;
      px(x + k, y, col); px(x, y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : WHITE);
  }
  function ink(c) { return rgb(16 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 24 + ((c >> 16) & 255) * 0.26); }
  // 部品を別紙に描き、色つきの輪郭を足して切り抜く
  function part(fn, noLine) {
    const prev = T, buf = new Uint32Array(size * size);
    T = buf; fn(); T = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < x0) return { x: 0, y: 0, w: 0, h: 0, d: new Uint32Array(0) };
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(size - 1, x1 + 1); y1 = Math.min(size - 1, y1 + 1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x;
        let c = buf[i];
        if (!c && !noLine && x > 0 && y > 0 && x < size - 1 && y < size - 1) {
          const n = buf[i - size] || buf[i + size] || buf[i - 1] || buf[i + 1];
          if (n) c = ink(n);
        }
        d[(y - y0) * w + x - x0] = c;
      }
    }
    return { x: x0, y: y0, w, h, d };
  }
  function blit(s, du, dw) {
    const ox = s.x + Math.round((du || 0) * Z), oy = s.y + Math.round((dw || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = oy + j;
      if (y < 1 || y > size - 2) continue;
      for (let i = 0; i < s.w; i++) {
        const c = s.d[j * s.w + i], x = ox + i;
        if (c && x > 0 && x < size - 1) T[y * size + x] = c;
      }
    }
  }
  // 支点(cu,cw)まわりに拡大縮小・回転してから移動して重ねる
  function warp(s, a, cu, cw, du, dw, sx, sy) {
    if (!s.w) return;
    sx = sx || 1; sy = sy || 1;
    const cx = OX + cu * Z, cy = OY + cw * Z, tx = Math.round((du || 0) * Z), ty = Math.round((dw || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = ((k & 1 ? s.x + s.w : s.x) - cx) * sx, q = ((k & 2 ? s.y + s.h : s.y) - cy) * sy;
      const X = cx + tx + p * ca - q * sa, Y = cy + ty + p * sa + q * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const i = Math.floor(cx + (dx * ca + dy * sa) / sx) - s.x, j = Math.floor(cy + (dy * ca - dx * sa) / sy) - s.y;
        if (i < 0 || j < 0 || i >= s.w || j >= s.h) continue;
        const c = s.d[j * s.w + i];
        if (c) T[y * size + x] = c;
      }
    }
  }
  const cache = {};
  function memo(k, fn) { return cache[k] || (cache[k] = part(fn)); }

  const PALS = ["c42024 ec3d3c ff7a62 ffd0a8", "6e0f1e a3162a e82c34 ff7a62", "4c0a14 6e0f1e b01c2c d8404a", "2c0610 4c0a1a 7c1424 a3162a"].map(c => M(c));
  const DOTM = M("5e6888 8a8ea8 dce4f2 f4f8ff ffffff");
  const HITM = M("6e0f1e a3162a ec3d3c ff7a62 ffffff");
  const W = M("8a8ea8 dce4f2 f4f8ff ffffff");
  const cx = 34, cy = 34;
  const arcShape = (dir, age, pal) => {
    const R = 28 - (age < 3 ? age - 1 : 0) * 0.6 + (age < 3 ? 3 - age : 0) * 0.3;
    const half = 0.82, thick = age < 3 ? 8 : age < 14 ? 7 : 6;
    const outer = Math.min(30.5, R + 2);
    area(2, 2, 66, 66, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy, r = Math.hypot(dx, dy);
      if (r > outer || r < outer - thick - 0.5) return 0;
      let d = Math.atan2(dy, dx) - dir;
      d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
      if (d > half) return 0;
      const th = thick * (1 - Math.pow(d / half, 2));
      if (r < outer - th - 0.3) return 0;
      const k = (outer - r) / Math.max(1, th);
      if (age >= 22 && ((x + y) % 2 || (age >= 26 && x % 2))) return 0;
      const v = k < 0.1 ? 1 : k < 0.24 ? 0.86 : k < 0.66 ? 0.62 - (k - 0.24) * 0.4 : 0.24 - (k - 0.66) * 0.3;
      return sh(pal, v + (0.5 - d / half) * 0.2 + (vn(u * 1.4, w * 1.4) - 0.5) * 0.12, u, w, x, y);
    });
  };
  const arcs = (i, age) => () => memo("a" + i + "_" + age, () => {
    const dir = [0, Math.PI, Math.PI / 2][i];
    arcShape(dir, age, PALS[age < 3 ? 0 : age < 14 ? 1 : age < 22 ? 2 : 3]);
  });
  const faded = (i, age) => () => cache["d" + i + "_" + age] || (cache["d" + i + "_" + age] = part(() => {
    arcShape([0, Math.PI, Math.PI / 2][i], age, PALS[3]);
  }, true));
  const center = [false, true].map(hit => part(() => {
    ell(cx, cy, 4.2, 4.2, hit ? HITM : DOTM);
    ell(cx - 1.2, cy - 1.4, 1.2, 1, hit ? HITM : DOTM, 0.5);
    const g0 = hit ? 9 : 7;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      cap(cx + a * g0, cy + b * g0, cx + a * (g0 + 3.4), cy + b * (g0 + 3.4), 0.85, 0.7, W, 0.08);
    }
  }));

  function scene(f) {
    for (let i = 0; i < 3; i++) {
      const age = (f - i * 16 + N) % N, dir = [0, Math.PI, Math.PI / 2][i];
      if (age >= 30) continue;
      blit((age < 22 ? arcs(i, age) : faded(i, age))());
      if (age < 8) {
        for (let k = -2; k <= 2; k++) {
          const a = dir + k * 0.22, len = 4 - Math.abs(k);
          for (let j = 0; j < len; j += 0.4) {
            const r = 15 - j - age * 0.5;
            dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, hex(age < 3 ? "#ff7a62" : "#d02432"), j < len * 0.6 ? 2 : 1);
          }
        }
      }
    }
    blit(center[f % 16 < 3 ? 1 : 0]);
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return damage_direction_hi;
},
function(){
const department_store_hi = (() => {
  // 百貨店の本館　12fps・48コマ
  const Z = 2.3, CY = 33;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const OX = 82 - 34 * Z, OY = 82 - CY * Z;
  let T = fb;

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさへの増減）。u,w は設計座標、x,y は画素
  const TEX = {
    none: () => 0,
    wood: (u, w, x, y) => { const s = Math.sin(w * 2.6 + vn(u * 0.14, w * 0.45) * 7); return (s > 0.82 ? -0.13 : s < -0.88 ? 0.08 : 0) + (vn(u * 0.5, w * 2.4) - 0.5) * 0.1; },
    woodv: (u, w) => { const s = Math.sin(u * 2.6 + vn(w * 0.14, u * 0.45) * 7); return (s > 0.82 ? -0.13 : s < -0.88 ? 0.08 : 0) + (vn(w * 0.5, u * 2.4) - 0.5) * 0.1; },
    cloth: (u, w, x, y) => ((x + y) & 1 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.03 : 0) + (vn(u * 0.5, w * 0.5) - 0.5) * 0.08,
    stone: (u, w, x, y) => { const h = h2(x, y); return (vn(u * 0.45, w * 0.45) - 0.5) * 0.24 + (vn(u * 1.3, w * 1.3) - 0.5) * 0.14 + (h > 0.95 ? -0.16 : h < 0.04 ? 0.14 : 0); },
    clay: (u, w, x, y) => { const h = h2(x, y); return (vn(u * 0.3, w * 0.3) - 0.5) * 0.18 + (h > 0.94 ? -0.14 : h < 0.03 ? 0.1 : 0); },
    metal: (u, w) => { const s = Math.sin((u + w * 0.6) * 0.42); return s > 0.9 ? 0.15 : s < -0.8 ? -0.08 : 0; },
    gloss: (u, w) => (vn(u * 0.18, w * 0.18) - 0.5) * 0.07,
    fur: (u, w, x, y) => (vn(u * 2.2 + w * 0.8, w * 0.7 - u * 0.3) - 0.5) * 0.24 + (h2(x, y) - 0.5) * 0.06,
    paper: (u, w, x, y) => (h2(x, y) - 0.5) * 0.06 + (vn(u * 0.8, w * 0.8) - 0.5) * 0.08,
    grass: (u, w, x, y) => (vn(u * 2.4, w * 0.9) - 0.5) * 0.34 + (h2(x, y) > 0.9 ? 0.14 : 0),
    pile: (u, w, x, y) => (h2(x, y) - 0.5) * 0.13 + (vn(u * 1.4, w * 1.4) - 0.5) * 0.08,
    rope: (u, w) => (Math.sin((u + w) * 5) > 0.4 ? -0.12 : 0.04)
  };
  const ramps = {};
  // 材質。cols は暗→明の色を空白区切りで指定
  function M(cols, tex) {
    let r = ramps[cols];
    if (!r) {
      const src = cols.split(" ").map(c => hex("#" + c)), n = 22;
      r = ramps[cols] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
        r[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
      }
    }
    return { r, t: TEX[tex || "none"] };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, u, w, x, y) {
    const n = m.r.length - 1;
    const k = Math.floor((v + m.t(u, w, x, y)) * n + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.8 + 0.5);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * Z)), xb = Math.min(size - 2, Math.ceil(OX + x1 * Z));
    const ya = Math.max(1, Math.floor(OY + y0 * Z)), yb = Math.min(size - 2, Math.ceil(OY + y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * nz;
    return 0.2 + l * 0.68 + (l > 0.94 ? (l - 0.94) * 3 : 0) + (nx * 0.6 + ny * 0.75 > 0.78 ? 0.09 : 0);
  }
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, w, x, y) => {
      const nx = (u - cx) / rx, ny = (w - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : sh(m, lit(nx, ny, Math.sqrt(1 - d)) + (bias || 0), u, w, x, y);
    });
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, w, x, y) => {
      const t = cl(((u - x0) * dx + (w - y0) * dy) / L2, 0, 1);
      const px = u - x0 - t * dx, py = w - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      return sh(m, lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + (bias || 0), u, w, x, y);
    });
  }
  // 面取りつき多角形。v=基準の明るさ g=全体の傾斜 b=面取り幅
  function poly(p, m, v, g, b) {
    if (v === undefined) v = 0.62;
    if (g === undefined) g = 0.3;
    if (b === undefined) b = 1.2;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999, A = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
      A += q[0] * s[1] - s[0] * q[1];
    }
    const E = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1, k = A > 0 ? 1 : -1;
      return [q[0], q[1], dx, dy, dx * dx + dy * dy || 1, (dy / L) * k, (-dx / L) * k, s[1]];
    });
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false, best = 1e9, nx = 0, ny = 0;
      for (const e of E) {
        if ((e[1] > w) !== (e[7] > w) && u < e[2] * (w - e[1]) / e[3] + e[0]) inside = !inside;
        if (b) {
          const t = cl(((u - e[0]) * e[2] + (w - e[1]) * e[3]) / e[4], 0, 1);
          const d = Math.hypot(u - e[0] - t * e[2], w - e[1] - t * e[3]);
          if (d < best) { best = d; nx = e[5]; ny = e[6]; }
        }
      }
      if (!inside) return 0;
      let s = v - g * (((u - x0) / (x1 - x0 || 1)) * 0.45 + ((w - y0) / (y1 - y0 || 1)) * 0.55 - 0.5);
      if (b && best < b) s += (-0.5 * nx - 0.75 * ny) * 0.34 * (1 - best / b * 0.5);
      return sh(m, s, u, w, x, y);
    });
  }
  // 角丸の板。座標は左上の画素中心と幅・高さ
  function box(X, Y, W, H, rad, m, v, g, b) {
    if (v === undefined) v = 0.62;
    if (g === undefined) g = 0.3;
    if (b === undefined) b = 1.4;
    const x0 = X - 0.5, y0 = Y - 0.5, hw = W / 2, hh = H / 2, cx = x0 + hw, cy = y0 + hh;
    rad = Math.min(rad, hw, hh);
    area(x0, y0, x0 + W, y0 + H, (u, w, x, y) => {
      const ax = Math.abs(u - cx) - (hw - rad), ay = Math.abs(w - cy) - (hh - rad);
      const d = Math.hypot(Math.max(ax, 0), Math.max(ay, 0)) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let s = v - g * (((u - x0) / W) * 0.45 + ((w - y0) / H) * 0.55 - 0.5);
      if (b && d > -b) {
        let nx = ax > ay ? 1 : 0, ny = 1 - nx;
        if (ax > 0 && ay > 0) { const L = Math.hypot(ax, ay); nx = ax / L; ny = ay / L; }
        s += (-0.5 * nx * Math.sign(u - cx) - 0.75 * ny * Math.sign(w - cy)) * 0.36 * (1 + d / b * 0.5);
      }
      return sh(m, s, u, w, x, y);
    });
  }
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) T[y * size + x] = c; }
  function dot(u, w, c, s) {
    s = s || 2;
    const x = Math.round(OX + u * Z - s / 2), y = Math.round(OY + w * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(x + i, y + j, c);
  }
  function line(u0, w0, u1, w1, c, s) {
    s = s || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(u1 - u0), Math.abs(w1 - w0)) * Z));
    for (let k = 0; k <= n; k++) dot(u0 + (u1 - u0) * k / n, w0 + (w1 - w0) * k / n, c, s);
  }
  const WHITE = hex("#ffffff");
  function spark(u, w, r, c) {
    const x = Math.round(OX + u * Z), y = Math.round(OY + w * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) > R * 0.5 ? c : WHITE;
      px(x + k, y, col); px(x, y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : WHITE);
  }
  function ink(c) { return rgb(16 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 24 + ((c >> 16) & 255) * 0.26); }
  // 部品を別紙に描き、色つきの輪郭を足して切り抜く
  function part(fn, noLine) {
    const prev = T, buf = new Uint32Array(size * size);
    T = buf; fn(); T = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < x0) return { x: 0, y: 0, w: 0, h: 0, d: new Uint32Array(0) };
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(size - 1, x1 + 1); y1 = Math.min(size - 1, y1 + 1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x;
        let c = buf[i];
        if (!c && !noLine && x > 0 && y > 0 && x < size - 1 && y < size - 1) {
          const n = buf[i - size] || buf[i + size] || buf[i - 1] || buf[i + 1];
          if (n) c = ink(n);
        }
        d[(y - y0) * w + x - x0] = c;
      }
    }
    return { x: x0, y: y0, w, h, d };
  }
  function blit(s, du, dw) {
    const ox = s.x + Math.round((du || 0) * Z), oy = s.y + Math.round((dw || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = oy + j;
      if (y < 1 || y > size - 2) continue;
      for (let i = 0; i < s.w; i++) {
        const c = s.d[j * s.w + i], x = ox + i;
        if (c && x > 0 && x < size - 1) T[y * size + x] = c;
      }
    }
  }
  // 支点(cu,cw)まわりに拡大縮小・回転してから移動して重ねる
  function warp(s, a, cu, cw, du, dw, sx, sy) {
    if (!s.w) return;
    sx = sx || 1; sy = sy || 1;
    const cx = OX + cu * Z, cy = OY + cw * Z, tx = Math.round((du || 0) * Z), ty = Math.round((dw || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = ((k & 1 ? s.x + s.w : s.x) - cx) * sx, q = ((k & 2 ? s.y + s.h : s.y) - cy) * sy;
      const X = cx + tx + p * ca - q * sa, Y = cy + ty + p * sa + q * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const i = Math.floor(cx + (dx * ca + dy * sa) / sx) - s.x, j = Math.floor(cy + (dy * ca - dx * sa) / sy) - s.y;
        if (i < 0 || j < 0 || i >= s.w || j >= s.h) continue;
        const c = s.d[j * s.w + i];
        if (c) T[y * size + x] = c;
      }
    }
  }
  const cache = {};
  function memo(k, fn) { return cache[k] || (cache[k] = part(fn)); }

  const ST = M("5c4038 8a6a5c b4947c d8bc9c eed8b8 fff0d4 fffaf0", "stone");
  const ROOF = M("6e5048 a08070 d0b498 f0dcc0 fff4e0", "stone");
  const GOLD = M("6a3c0c b4761a e8ac2c ffd456 fff6b0", "metal");
  const DIAL = M("c4ac8c eadcbc fff4dc fffdf4", "none");
  const LIT = M("b4621c f48a25 ffb83c ffd456 fff6b0 fffde8", "none");
  const DARK = M("14224f 1c2f6b 3b5a94 5c84c0 8fd0ff", "gloss");
  const AWN = M("4a0814 8c1224 d02432 ec3d3c ff7a62 ffb4a0", "cloth");
  const WOOD = M("24100c 4a2318 733828 9c5230 c47a3e", "woodv");
  const DISPLAY = M("b47c30 f4c860 ffe9a8 fff8dc", "none");
  const BASE = M("3c3a52 5e5e7c 8a8ea8 b9c0d4", "stone");
  const FLAG = M("6e0f1e a3162a d02432 ec3d3c ff7a62", "cloth");
  const G = hex("#ffd456"), K = hex("#251728"), S0 = hex("#8a6a5c"), S4 = hex("#fff0d4");
  const stone = (x, y, w, h) => {
    box(x, y, w, h, 0.3, ST, 0.62, 0.3, 1.2);
    let row = 0;
    for (let v = y + 3.4; v < y + h - 1; v += 3.6, row++) {
      line(x + 1, v, x + w - 2, v, S0, 1);
      for (let u = x + 3 + (row % 2) * 3; u < x + w - 2; u += 6) line(u, v, u, Math.min(v + 3.6, y + h - 1), S0, 1);
    }
  };
  const facade = part(() => {
    const wing = x => stone(x, 24, 19, 38);
    part2(() => wing(5));
    part2(() => wing(44));
    part2(() => stone(21, 16, 26, 46));
    part2(() => { poly([[20, 16], [34, 7.6], [48, 16]], ROOF, 0.64, 0.3, 1.4); ell(34, 12.6, 2, 2, GOLD); line(23, 15, 45, 15, S0, 1); });
    for (const [x, y, w] of [[4, 22, 20], [44, 22, 20], [19, 16, 30]]) {
      part2(() => { box(x, y, w, 3, 0.4, ROOF, 0.76, 0.2, 0.9); for (let u = x + 1.4; u < x + w - 1; u += 2.2) dot(u, y + 2.6, S0, 2); });
    }
    for (let x = 6; x < 24; x += 3) { box(x, 24.6, 1.4, 2, 0, ST, 0.34, 0, 0); box(x + 39, 24.6, 1.4, 2, 0, ST, 0.34, 0, 0); }
    for (const x of [21.6, 46.4]) { line(x, 19, x, 50, S4, 2); line(x + (x < 34 ? 0.9 : -0.9), 19, x + (x < 34 ? 0.9 : -0.9), 50, S0, 1); }
    part2(() => {
      ell(34, 24, 6.8, 6.8, GOLD);
      ell(34, 24, 5.4, 5.4, GOLD, -0.3);
      ell(34, 24, 4.8, 4.8, DIAL, 0.14);
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12;
        dot(34 + Math.cos(a) * 3.9, 24 + Math.sin(a) * 3.9, hex(k % 3 ? "#b4947c" : "#3c3a52"), k % 3 ? 1 : 2);
      }
    });
    part2(() => { box(3, 61, 62, 2.2, 0.5, BASE, 0.66, 0.3, 0.7); });
  }, true);
  function part2(fn) { blit(part(fn)); }
  const panes = [[8, 28, 5, 10], [16, 28, 5, 10], [24, 33, 5, 10], [31, 33, 5, 10], [39, 33, 5, 10], [47, 28, 5, 10], [55, 28, 5, 10], [8, 40, 5, 7], [16, 40, 5, 7], [47, 40, 5, 7], [55, 40, 5, 7]]
    .map(([x, y, w, h]) => [false, true].map(on => part(() => {
      part2(() => { box(x - 0.5, y - 0.4, w + 1, h + 1.2, 1.6, ROOF, 0.6, 0.3, 0.8); });
      const m = on ? LIT : DARK;
      box(x, y, w, h, 1.2, m, on ? 0.66 : 0.4, on ? 0.6 : 0.4, 0);
      if (!on) { line(x, y + 3.6, x + 2.4, y + 1, hex("#8fd0ff"), 1); line(x, y + 5.4, x + 3.6, y + 1.4, hex("#5c84c0"), 1); }
      else line(x, y + 0.4, x + w - 1.4, y + 0.4, hex("#fffde8"), 2);
      const fr = hex(on ? "#b4621c" : "#1c2f6b");
      line(x + (w - 1) / 2, y, x + (w - 1) / 2, y + h - 1, fr, 1);
      line(x, y + h * 0.45, x + w - 1, y + h * 0.45, fr, 1);
      line(x - 0.6, y + h, x + w - 0.4, y + h, S4, 2);
    })));
  const flags = [-1, 0, 1].map(wv => part(() => {
    cap(34, 2.6, 34, 10, 0.65, 0.65, BASE, 0.2);
    ell(34, 2.6, 1, 1, GOLD);
    poly([[34.6, 2.8], [41, 3 + wv], [45.4, 4 - wv], [44.2, 8 - wv], [40, 7 + wv], [34.6, 8]], FLAG, 0.64, 0.3, 0.8);
    line(40.4, 4 + wv * 0.7, 39.8, 6.6 + wv * 0.7, hex("#8c1224"), 1);
  }));
  const ground = part(() => {
    const show = (x, m) => {
      part2(() => {
        box(x, 52, 14, 8.4, 0.6, WOOD, 0.6, 0.3, 1);
        box(x + 1, 52.6, 12, 6.4, 0.3, DISPLAY, 0.64, 0.6, 0);
        box(x + 1, 58, 12, 2, 0.2, WOOD, 0.74, 0.2, 0.6);
        cap(x + 4, 54.6, x + 4, 57.4, 0.9, 1.9, m); ell(x + 4, 53.6, 1.2, 1.2, DIAL);
        box(x + 8.6, 55, 3.4, 3.2, 0.6, M("14224f 2a50a8 63aef5 b4e0ff"), 0.6, 0.4, 0.8); ell(x + 10.2, 54.2, 1, 1, GOLD);
        line(x + 1.4, 56.4, x + 4.4, 53.2, WHITE, 1); line(x + 6.6, 52.6, x + 6.6, 58.4, hex("#733828"), 1);
      });
    };
    show(7, AWN);
    show(47, M("103820 23753a 3aa845 74cf4e"));
    part2(() => {
      box(27, 49.4, 14, 12.6, 3, WOOD, 0.5, 0.3, 1.2);
      box(29, 51, 4.2, 10.4, 1, LIT, 0.66, 0.6, 0); box(35, 51, 4.2, 10.4, 1, LIT, 0.6, 0.6, 0);
      line(31, 51.4, 31, 61, hex("#b4621c"), 1); line(37, 51.4, 37, 61, hex("#b4621c"), 1);
      dot(32.6, 56.4, K, 2); dot(35.4, 56.4, K, 2);
    });
    for (const [x, w] of [[5, 18], [45, 18], [24, 20]]) {
      part2(() => {
        poly([[x + 2, 46.6], [x + w - 2, 46.6], [x + w + 0.2, 52], [x - 0.2, 52]], AWN, 0.6, 0.3, 0.8);
        area(x - 1, 46, x + w + 1, 53, (u, v, X, Y) => (T[Y * size + X] && Math.floor((u - x) / 3) % 2 ? sh(AWN, 0.92 - (v - 46.6) / 18, u, v, X, Y) : 0));
        for (let k = 0; k < w - 1; k += 3) ell(x + k + 1, 52, 1.5, 1.3, AWN, Math.floor(k / 3) % 2 ? 0.24 : -0.16);
      });
    }
  }, true);

  function scene(f) {
    const order = Math.floor(f / 4) % 12;
    blit(flags[Math.round(Math.sin(f * TAU / 16)) + 1]);
    blit(facade);
    const m = f * TAU / N - Math.PI / 2;
    line(34, 24, 34 + Math.cos(m) * 3.6, 24 + Math.sin(m) * 3.6, K, 2);
    line(34, 24, 32, 22.8, K, 2);
    dot(34, 24, G, 2);
    panes.forEach((p, i) => blit(p[i <= order && order < 11 ? 1 : 0]));
    blit(ground);
    if (order >= 9 && order < 11) { spark(10, 13, 2.2, G); spark(58, 15, f % 4 < 2 ? 3 : 2, G); }
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return department_store_hi;
},
function(){
const gerbera_hi = (() => {
  // 大輪のガーベラ　12fps・48コマ
  const S = 68;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2, AREA = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(AREA), lay = new Uint32Array(AREA);
  const post = [], cache = {};
  const box = () => ({ x0: size, y0: size, x1: -1, y1: -1 });
  const mbox = box(), lbox = box();
  let T = main, TB = mbox;

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  // 暗部と明部を足して階調を増やした色の段
  function ramp(list, steps) {
    const n = steps || 18, src = [mix(list[0], "#180a2a", 0.34)];
    for (const c of list) src.push(C(c));
    src.push(mix(list[list.length - 1], "#fffdf2", 0.42));
    const r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.85);
  function pick(r, v, X, Y) {
    const m = r.length - 1;
    const i = (v * m + 0.5 + BAYER[((Y & 3) << 2) | (X & 3)]) | 0;
    return r[i < 0 ? 0 : i > m ? m : i];
  }

  // 質感の元になるノイズ（-1〜1）
  const NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
  }
  const spk = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = spk(xi, yi), b = spk(xi + 1, yi), c = spk(xi, yi + 1), d = spk(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX = {
    wood: (u, w) => {
      const s = Math.sin(w * 0.9 + nz(u * 0.045, w * 0.16) * 6);
      return (s > 0.8 ? -0.13 : s < -0.93 ? 0.09 : 0) + nz(u * 0.09, w * 0.8) * 0.06;
    },
    metal: (u, w) => nz(u * 0.035, w * 0.85) * 0.09 + (spk(u | 0, w | 0) > 0.95 ? 0.12 : 0),
    stone: (u, w) => {
      const s = spk(u | 0, w | 0);
      return nz(u * 0.13, w * 0.13) * 0.11 + nz(u * 0.42, w * 0.42) * 0.07 + (s > 0.9 ? 0.11 : s < -0.9 ? -0.13 : 0);
    },
    fur: (u, w) => nz(u * 0.17, w * 0.72) * 0.16,
    cloth: (u, w) => ((u & 3) === 0 ? -0.05 : 0) + ((w & 3) === 0 ? -0.045 : 0) + nz(u * 0.09, w * 0.09) * 0.05,
    soft: (u, w) => nz(u * 0.1, w * 0.1) * 0.06,
    grain: (u, w) => nz(u * 0.5, w * 0.5) * 0.09 + nz(u * 0.11, w * 0.11) * 0.05
  };

  function mark(x0, y0, x1, y1) {
    if (x0 < TB.x0) TB.x0 = x0;
    if (y0 < TB.y0) TB.y0 = y0;
    if (x1 > TB.x1) TB.x1 = x1;
    if (y1 > TB.y1) TB.y1 = y1;
  }
  function scanPx(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(size - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(size - 1, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn(X, Y);
        if (c) T[Y * size + X] = c;
      }
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn(x, y, X, Y)
  function scan(x0, y0, x1, y1, fn) {
    scanPx(x0 * Z, y0 * Z, (x1 + 1) * Z, (y1 + 1) * Z, (X, Y) => {
      const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
      return c ? C(c) : 0;
    });
  }
  const isR = c => c instanceof Uint32Array;
  const NONE = {};
  // 楕円（球の陰影）。o: a=傾き k=明るさ t=質感
  function ell(cx, cy, rx, ry, col, o) {
    o = o || NONE;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), k = o.k || 0, t = o.t;
    const px0 = (cx + 0.5) * Z, py0 = (cy + 0.5) * Z, prx = (rx + 0.25) * Z, pry = (ry + 0.25) * Z, R = Math.max(prx, pry);
    const solid = typeof col === "function" || isR(col) ? 0 : C(col), r = isR(col);
    scanPx(px0 - R, py0 - R, px0 + R, py0 + R, (X, Y) => {
      const dx = X + 0.5 - px0, dy = Y + 0.5 - py0;
      const lu = dx * ca + dy * sa, lw = dy * ca - dx * sa;
      const u = lu / prx, w = lw / pry, d = u * u + w * w;
      if (d > 1) return 0;
      if (solid) return solid;
      if (!r) { const c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y); return c ? C(c) : 0; }
      const nx = u * ca - w * sa, ny = u * sa + w * ca, nzz = Math.sqrt(1 - d);
      const l = -0.5 * nx - 0.6 * ny + 0.62 * nzz;
      let v = 0.14 + 0.7 * (l > 0 ? l : 0) + k;
      if (l > 0.94) v += 0.12;
      if (nx * 0.6 + ny * 0.75 > 0.78) v += 0.11;
      if (t) v += t(lu + 200, lw + 200);
      return pick(col, v, X, Y);
    });
  }
  // 太さが変わる棒（円柱の陰影）。fn 指定時は fn(x, y, 位置0〜1, 左右-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, col, o) {
    o = o || NONE;
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const p0 = (r0 + 0.2) * Z, p1 = (r1 + 0.2) * Z, R = Math.max(p0, p1);
    let nx = -dy / len, ny = dx / len;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    const solid = typeof col === "function" || isR(col) ? 0 : C(col), r = isR(col), k = o.k || 0, t = o.t, u0 = o.u || 0;
    scanPx(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (X, Y) => {
      const qx = X + 0.5 - ax, qy = Y + 0.5 - ay;
      let s = (qx * dx + qy * dy) / L2;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = qx - s * dx, ey = qy - s * dy, rad = p0 + (p1 - p0) * s, d2 = ex * ex + ey * ey;
      if (d2 > rad * rad) return 0;
      if (solid) return solid;
      const side = (ex * nx + ey * ny) / rad;
      if (!r) { const c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, s, side); return c ? C(c) : 0; }
      const h = Math.sqrt(Math.max(0, 1 - d2 / (rad * rad)));
      let v = 0.2 + 0.4 * h + 0.34 * side + k;
      if (side > 0.34 && side < 0.62) v += 0.08;
      if (side < -0.8) v += 0.1;
      if (t) v += t(u0 + s * len + 200, side * rad + 200);
      return pick(col, v, X, Y);
    });
  }
  // 2次曲線の太い帯
  function curve(a, b, c, r0, r1, col, o) {
    o = o || NONE;
    const n = Math.max(5, Math.min(18, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * Z / 6)));
    let p = a, u = 0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const q = [m * m * a[0] + 2 * m * t * b[0] + t * t * c[0], m * m * a[1] + 2 * m * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * t, col, { k: o.k, t: o.t, u: u });
      u += Math.hypot(q[0] - p[0], q[1] - p[1]) * Z;
      p = q;
    }
  }
  // 多角形（縁の面取りつき）。o: k=明るさ t=質感 b=面取り幅(画素) g=傾斜の強さ a=質感の向き
  function poly(pts, col, o) {
    o = o || NONE;
    const n = pts.length, P = [];
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) {
      const x = (q[0] + 0.5) * Z, y = (q[1] + 0.5) * Z;
      P.push([x, y]);
      if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y;
    }
    const E = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sgn = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      E.push([p[0], p[1], dx, dy, dx * dx + dy * dy || 1, -0.5 * (dy / L * sgn) - 0.62 * (-dx / L * sgn)]);
    }
    const r = isR(col), solid = typeof col === "function" || r ? 0 : C(col);
    const k = o.k || 0, t = o.t, bw = o.b === undefined ? 3 : o.b, g = o.g === undefined ? 1 : o.g;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    const xa = Math.max(0, Math.floor(a)), xb = Math.min(size - 1, Math.ceil(e));
    const ya = Math.max(0, Math.floor(b)), yb = Math.min(size - 1, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0; i < n; i++) {
        const m = E[i], y2 = m[1] + m[3];
        if ((m[1] > yc) !== (y2 > yc)) xs.push(m[0] + m[2] * (yc - m[1]) / m[3]);
      }
      xs.sort((p, q) => p - q);
      for (let j = 0; j + 1 < xs.length; j += 2) {
        const from = Math.max(xa, Math.ceil(xs[j] - 0.5)), to = Math.min(xb, Math.floor(xs[j + 1] - 0.5));
        for (let X = from; X <= to; X++) {
          let c = solid;
          if (r) {
            let v = 0.56 + k - g * (0.26 * ((X - a) / (e - a || 1) - 0.5) + 0.34 * ((Y - b) / (f - b || 1) - 0.5));
            if (bw) {
              let best = bw * bw, lit = 0;
              for (let i = 0; i < n; i++) {
                const m = E[i], qx = X + 0.5 - m[0], qy = yc - m[1];
                let s = (qx * m[2] + qy * m[3]) / m[4];
                s = s < 0 ? 0 : s > 1 ? 1 : s;
                const ex = qx - s * m[2], ey = qy - s * m[3], d = ex * ex + ey * ey;
                if (d < best) { best = d; lit = m[5]; }
              }
              if (best < bw * bw) v += lit * 0.3 * (1 - Math.sqrt(best) / bw * 0.6);
            }
            if (t) v += t(X * ca + Y * sa + 300, Y * ca - X * sa + 300);
            c = pick(col, v, X, Y);
          } else if (!solid) {
            c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
            c = c ? C(c) : 0;
          }
          if (c) T[Y * size + X] = c;
        }
      }
    }
  }
  function rect(x, y, w, h, col, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], col, o);
  }
  function block(X, Y, w, h, c) {
    const xa = Math.max(0, X), xb = Math.min(size, X + w), ya = Math.max(0, Y), yb = Math.min(size, Y + h);
    if (xa >= xb || ya >= yb) return;
    mark(xa, ya, xb - 1, yb - 1);
    for (let y = ya; y < yb; y++) T.fill(c, y * size + xa, y * size + xb);
  }
  // 細線。w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w) {
    w = w || 2;
    const c = C(col), ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, bx = (x1 + 0.5) * Z, by = (y1 + 0.5) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), w, w, c);
  }
  // 小さな点。w,h は画素単位
  function dot(x, y, col, w, h) {
    w = w || 2; h = h || w;
    block(Math.round((x + 0.5) * Z - w / 2), Math.round((y + 0.5) * Z - h / 2), w, h, C(col));
  }
  function ink(c) {
    return pack(20 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.18 | 0, 28 + ((c >> 16) & 255) * 0.22 | 0);
  }
  // 画素の集まりを輪郭つきで重ねる。ol: 輪郭色（0なら輪郭なし）
  function composite(src, stride, sx0, sy0, w, h, dx, dy, ol) {
    const oc = ol ? C(ol) : 0;
    const xa = Math.max(0, dx - 1), xb = Math.min(size - 1, dx + w), ya = Math.max(0, dy - 1), yb = Math.min(size - 1, dy + h);
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const ly = Y - dy, row = (sy0 + ly) * stride + sx0;
      for (let X = xa; X <= xb; X++) {
        const lx = X - dx, inx = lx >= 0 && lx < w, iny = ly >= 0 && ly < h;
        const i = Y * size + X;
        const c = inx && iny ? src[row + lx] : 0;
        if (c) { T[i] = c; continue; }
        if (ol === 0 || !T[i]) continue;
        const near = (iny && ((lx > 0 && lx <= w && src[row + lx - 1]) || (lx >= -1 && lx < w - 1 && src[row + lx + 1]))) ||
          (inx && ((ly > 0 && ly <= h && src[row + lx - stride]) || (ly >= -1 && ly < h - 1 && src[row + lx + stride])));
        if (near) T[i] = oc || ink(near);
      }
    }
  }
  function part(fn, ol) {
    const pt = T, pb = TB;
    T = lay; TB = lbox;
    lbox.x0 = lbox.y0 = size; lbox.x1 = lbox.y1 = -1;
    fn();
    T = pt; TB = pb;
    if (lbox.x1 < 0) return;
    const x = lbox.x0, y = lbox.y0, w = lbox.x1 - x + 1, h = lbox.y1 - y + 1;
    composite(lay, size, x, y, w, h, x, y, ol);
    for (let j = y; j < y + h; j++) lay.fill(0, j * size + x, j * size + x + w);
  }
  // 動かない（平行移動だけの）部品は最初に一度だけ描いて使い回す
  function bake(fn) {
    const pt = T, pb = TB, buf = new Uint32Array(AREA), b = box();
    T = buf; TB = b;
    fn();
    T = pt; TB = pb;
    const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(buf.subarray((b.y0 + j) * size + b.x0, (b.y0 + j) * size + b.x0 + w), j * w);
    return { d: d, x: b.x0, y: b.y0, w: w, h: h };
  }
  // dx,dy は設計座標のずれ
  function stamp(s, dx, dy, ol) {
    composite(s.d, s.w, 0, 0, s.w, s.h, s.x + Math.round((dx || 0) * Z), s.y + Math.round((dy || 0) * Z), ol);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    post.push([Math.round((x + 0.5) * Z - w / 2), Math.round((y + 0.5) * Z - w / 2), w, C(c)]);
  }
  function spark(x, y, r, c, c2) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round((r + 0.4) * Z);
    const a = C(c), b = C(c2 || c);
    post.push([X - 1, Y - 1, 3, a]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? b : a;
      for (const [px, py] of [[X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]]) post.push([px, py, 1, col]);
    }
    for (let k = 2; k <= n * 0.4; k++) for (const [px, py] of [[X - k, Y - k], [X + k, Y - k], [X - k, Y + k], [X + k, Y + k]]) post.push([px, py, 1, b]);
  }
  function begin() {
    main.fill(0);
    post.length = 0;
    T = main; TB = mbox;
    mbox.x0 = mbox.y0 = size; mbox.x1 = mbox.y1 = -1;
  }
  function flush() {
    out.fill(0);
    const xa = Math.max(1, mbox.x0 - 1), xb = Math.min(size - 2, mbox.x1 + 1);
    const ya = Math.max(1, mbox.y0 - 1), yb = Math.min(size - 2, mbox.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - size] || main[i - 1] || main[i + 1] || main[i + size];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let y = Math.max(1, q[1]); y < Math.min(size - 1, q[1] + q[2]); y++) {
        for (let x = Math.max(1, q[0]); x < Math.min(size - 1, q[0] + q[2]); x++) out[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const PET = ramp(["#b8430f", "#e4620f", "#fb8415", "#ffa62b", "#ffc85a"], 20);
  const IN = ramp(["#c94f0c", "#f07414", "#ff9a22", "#ffbd45", "#ffdf7a"], 20);
  const GRN = ramp(["#1d4a2c", "#2a6b35", "#3f8f3d", "#66b449", "#9ad65c"], 18);
  const EYE = ramp(["#8a4a10", "#c17a14", "#eeb01e", "#ffd93a", "#fff58a"], 18);
  // 中心から外へ伸びる一枚の花弁（中央の筋と溝つき）
  function petal(cx, cy, a, l, wide, R, bright) {
    const sq = 0.86, ex = Math.cos(a) * l, ey = Math.sin(a) * l * sq;
    const len = Math.hypot(ex, ey) * Z, ca = ex * Z / len, sa = ey * Z / len;
    const ox = (cx + 0.5) * Z, oy = (cy + 0.5) * Z, hw = (wide + 0.15) * Z;
    const lit = (sa * 0.5 - ca * 0.62) > 0 ? 1 : -1;
    scanPx(Math.min(ox, ox + ex * Z) - hw, Math.min(oy, oy + ey * Z) - hw, Math.max(ox, ox + ex * Z) + hw, Math.max(oy, oy + ey * Z) + hw, (X, Y) => {
      const dx = X + 0.5 - ox, dy = Y + 0.5 - oy;
      const u = (dx * ca + dy * sa) / len, w = dy * ca - dx * sa;
      if (u < 0.12 || u > 1) return 0;
      const half = hw * (u < 0.68 ? 0.36 + u * 0.94 : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.68) / 0.32, 2))));
      const s = w / (half || 1);
      if (s < -1 || s > 1 || (u > 0.95 && Math.abs(w) < 0.8)) return 0;
      let v = bright + u * 0.3 + s * lit * 0.2 - s * s * 0.1;
      if (Math.abs(w) < 0.8 && u < 0.82) v -= 0.17;
      else if (Math.abs(Math.abs(s) - 0.52) < 0.13 && u > 0.3 && u < 0.9) v -= 0.08;
      else if (w * lit > 0.8 && w * lit < 2 && u < 0.8) v += 0.12;
      return pick(R, v + nz(u * 9 + a * 7, w * 0.7) * 0.05, X, Y);
    });
  }
  function leafShape(d, ph) {
    const b = [34 + d * 2, 55], tip = [34 + d * 21, 46 + d * 2 + Math.sin(ph + d)];
    part(() => {
      poly([b, [34 + d * 5, 50], [34 + d * 8, 46], [34 + d * 12, 46], [34 + d * 16, 44 + d], tip, [34 + d * 17, 53], [34 + d * 14, 56], [34 + d * 10, 55.5], [34 + d * 6, 58]], GRN, { t: TX.soft, g: 0.9, k: d < 0 ? 0.06 : -0.06 });
      line(b[0], b[1], tip[0] - d * 3, tip[1] + 1, "#2a6b35", 2);
      line(b[0], b[1] - 0.6, tip[0] - d * 4, tip[1] + 0.3, "#8ccc58", 1);
      for (let i = 1; i < 4; i++) {
        const k = i / 4.3, x = b[0] + (tip[0] - b[0]) * k, y = b[1] + (tip[1] - b[1]) * k;
        line(x, y, x + d * 3.5, y - 4 + i * 0.4, "#54a042", 1);
        line(x, y + 0.5, x + d * 4, y + 3 - i * 0.3, "#24602f", 1);
      }
    });
  }
  function scene(f) {
    const ph = f * TAU / N, sway = 1.4 * Math.sin(ph);
    const cx = 34 + sway, cy = 26;
    part(() => {
      curve([33, 60], [37, 47], [cx, cy + 6], 3, 2.4, GRN, { t: TX.fur });
      for (let i = 0; i < 9; i++) {
        const t = 0.1 + i * 0.07, m = 1 - t;
        const x = m * m * 33 + 2 * m * t * 37 + t * t * cx, y = m * m * 60 + 2 * m * t * 47 + t * t * (cy + 6);
        dot(x + (i % 2 ? 3.2 : -3.2), y, "#b4e07c", 1, 1);
      }
    });
    leafShape(-1, ph);
    leafShape(1, ph);
    const ring = (n, len, off, R, ol, wide, lag, bright) => {
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n + off;
        const open = 0.86 + 0.14 * Math.sin(ph - i * TAU / n + lag);
        part(() => petal(cx, cy, a, len * open, wide, R, bright + (i % 2 ? 0.04 : -0.03) - Math.sin(a) * 0.08), ol);
      }
    };
    ring(18, 21.3, 0.1, PET, "#8c2a0c", 2.7, 0, 0.34);
    ring(14, 16.3, 0.32, IN, "#a8380a", 2.35, 1.6, 0.36);
    ring(11, 11.8, 0.05, PET, "#a8380a", 1.85, 3.2, 0.48);
    const r = 6.4 + 1.2 * Math.sin(ph);
    part(() => {
      ell(cx, cy, r, r * 0.9, EYE);
      for (let i = 0; i < 78; i++) {
        const t = Math.sqrt((i + 0.5) / 78), rr = r * 0.93 * t, a = i * 2.39996;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.9;
        const up = Math.cos(a) * 0.5 + Math.sin(a) * 0.6;
        if (t > 0.68) { dot(x, y, up < -0.1 ? "#fff58a" : up < 0.45 ? "#ffd93a" : "#c17a14", 2, 2); dot(x + 0.5, y + 0.5, "#a35f0e", 1, 1); }
        else if (t > 0.32) { dot(x, y, "#a35f0e", 2, 2); dot(x - 0.3, y - 0.3, "#ffd93a", 1, 1); }
      }
      ell(cx, cy, 2.1, 1.8, ramp(["#4a2008", "#7a3d0c", "#a35f0e"], 8));
      dot(cx - 0.8, cy - 0.8, "#eeb01e", 2, 2); dot(cx + 0.7, cy + 0.4, "#c17a14", 1, 1);
    }, "#7a2a08");
    if (f % 24 < 6) spark(cx - 14, cy - 15, f % 24 < 3 ? 1 : 2, "#fff6c0", "#ffd070");
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gerbera_hi;
},
function(){
const bougainvillea_hi = (() => {
  // 白壁のブーゲンビリア　12fps・48コマ
  const S = 70;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2, AREA = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(AREA), lay = new Uint32Array(AREA);
  const post = [], cache = {};
  const box = () => ({ x0: size, y0: size, x1: -1, y1: -1 });
  const mbox = box(), lbox = box();
  let T = main, TB = mbox;

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  // 暗部と明部を足して階調を増やした色の段
  function ramp(list, steps) {
    const n = steps || 18, src = [mix(list[0], "#180a2a", 0.34)];
    for (const c of list) src.push(C(c));
    src.push(mix(list[list.length - 1], "#fffdf2", 0.42));
    const r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.85);
  function pick(r, v, X, Y) {
    const m = r.length - 1;
    const i = (v * m + 0.5 + BAYER[((Y & 3) << 2) | (X & 3)]) | 0;
    return r[i < 0 ? 0 : i > m ? m : i];
  }

  // 質感の元になるノイズ（-1〜1）
  const NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
  }
  const spk = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = spk(xi, yi), b = spk(xi + 1, yi), c = spk(xi, yi + 1), d = spk(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX = {
    wood: (u, w) => {
      const s = Math.sin(w * 0.9 + nz(u * 0.045, w * 0.16) * 6);
      return (s > 0.8 ? -0.13 : s < -0.93 ? 0.09 : 0) + nz(u * 0.09, w * 0.8) * 0.06;
    },
    metal: (u, w) => nz(u * 0.035, w * 0.85) * 0.09 + (spk(u | 0, w | 0) > 0.95 ? 0.12 : 0),
    stone: (u, w) => {
      const s = spk(u | 0, w | 0);
      return nz(u * 0.13, w * 0.13) * 0.11 + nz(u * 0.42, w * 0.42) * 0.07 + (s > 0.9 ? 0.11 : s < -0.9 ? -0.13 : 0);
    },
    fur: (u, w) => nz(u * 0.17, w * 0.72) * 0.16,
    cloth: (u, w) => ((u & 3) === 0 ? -0.05 : 0) + ((w & 3) === 0 ? -0.045 : 0) + nz(u * 0.09, w * 0.09) * 0.05,
    soft: (u, w) => nz(u * 0.1, w * 0.1) * 0.06,
    grain: (u, w) => nz(u * 0.5, w * 0.5) * 0.09 + nz(u * 0.11, w * 0.11) * 0.05
  };

  function mark(x0, y0, x1, y1) {
    if (x0 < TB.x0) TB.x0 = x0;
    if (y0 < TB.y0) TB.y0 = y0;
    if (x1 > TB.x1) TB.x1 = x1;
    if (y1 > TB.y1) TB.y1 = y1;
  }
  function scanPx(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(size - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(size - 1, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn(X, Y);
        if (c) T[Y * size + X] = c;
      }
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn(x, y, X, Y)
  function scan(x0, y0, x1, y1, fn) {
    scanPx(x0 * Z, y0 * Z, (x1 + 1) * Z, (y1 + 1) * Z, (X, Y) => {
      const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
      return c ? C(c) : 0;
    });
  }
  const isR = c => c instanceof Uint32Array;
  const NONE = {};
  // 楕円（球の陰影）。o: a=傾き k=明るさ t=質感
  function ell(cx, cy, rx, ry, col, o) {
    o = o || NONE;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), k = o.k || 0, t = o.t;
    const px0 = (cx + 0.5) * Z, py0 = (cy + 0.5) * Z, prx = (rx + 0.25) * Z, pry = (ry + 0.25) * Z, R = Math.max(prx, pry);
    const solid = typeof col === "function" || isR(col) ? 0 : C(col), r = isR(col);
    scanPx(px0 - R, py0 - R, px0 + R, py0 + R, (X, Y) => {
      const dx = X + 0.5 - px0, dy = Y + 0.5 - py0;
      const lu = dx * ca + dy * sa, lw = dy * ca - dx * sa;
      const u = lu / prx, w = lw / pry, d = u * u + w * w;
      if (d > 1) return 0;
      if (solid) return solid;
      if (!r) { const c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y); return c ? C(c) : 0; }
      const nx = u * ca - w * sa, ny = u * sa + w * ca, nzz = Math.sqrt(1 - d);
      const l = -0.5 * nx - 0.6 * ny + 0.62 * nzz;
      let v = 0.14 + 0.7 * (l > 0 ? l : 0) + k;
      if (l > 0.94) v += 0.12;
      if (nx * 0.6 + ny * 0.75 > 0.78) v += 0.11;
      if (t) v += t(lu + 200, lw + 200);
      return pick(col, v, X, Y);
    });
  }
  // 太さが変わる棒（円柱の陰影）。fn 指定時は fn(x, y, 位置0〜1, 左右-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, col, o) {
    o = o || NONE;
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const p0 = (r0 + 0.2) * Z, p1 = (r1 + 0.2) * Z, R = Math.max(p0, p1);
    let nx = -dy / len, ny = dx / len;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    const solid = typeof col === "function" || isR(col) ? 0 : C(col), r = isR(col), k = o.k || 0, t = o.t, u0 = o.u || 0;
    scanPx(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (X, Y) => {
      const qx = X + 0.5 - ax, qy = Y + 0.5 - ay;
      let s = (qx * dx + qy * dy) / L2;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = qx - s * dx, ey = qy - s * dy, rad = p0 + (p1 - p0) * s, d2 = ex * ex + ey * ey;
      if (d2 > rad * rad) return 0;
      if (solid) return solid;
      const side = (ex * nx + ey * ny) / rad;
      if (!r) { const c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, s, side); return c ? C(c) : 0; }
      const h = Math.sqrt(Math.max(0, 1 - d2 / (rad * rad)));
      let v = 0.2 + 0.4 * h + 0.34 * side + k;
      if (side > 0.34 && side < 0.62) v += 0.08;
      if (side < -0.8) v += 0.1;
      if (t) v += t(u0 + s * len + 200, side * rad + 200);
      return pick(col, v, X, Y);
    });
  }
  // 2次曲線の太い帯
  function curve(a, b, c, r0, r1, col, o) {
    o = o || NONE;
    const n = Math.max(5, Math.min(18, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * Z / 6)));
    let p = a, u = 0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const q = [m * m * a[0] + 2 * m * t * b[0] + t * t * c[0], m * m * a[1] + 2 * m * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * t, col, { k: o.k, t: o.t, u: u });
      u += Math.hypot(q[0] - p[0], q[1] - p[1]) * Z;
      p = q;
    }
  }
  // 多角形（縁の面取りつき）。o: k=明るさ t=質感 b=面取り幅(画素) g=傾斜の強さ a=質感の向き
  function poly(pts, col, o) {
    o = o || NONE;
    const n = pts.length, P = [];
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) {
      const x = (q[0] + 0.5) * Z, y = (q[1] + 0.5) * Z;
      P.push([x, y]);
      if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y;
    }
    const E = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sgn = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      E.push([p[0], p[1], dx, dy, dx * dx + dy * dy || 1, -0.5 * (dy / L * sgn) - 0.62 * (-dx / L * sgn)]);
    }
    const r = isR(col), solid = typeof col === "function" || r ? 0 : C(col);
    const k = o.k || 0, t = o.t, bw = o.b === undefined ? 3 : o.b, g = o.g === undefined ? 1 : o.g;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    const xa = Math.max(0, Math.floor(a)), xb = Math.min(size - 1, Math.ceil(e));
    const ya = Math.max(0, Math.floor(b)), yb = Math.min(size - 1, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0; i < n; i++) {
        const m = E[i], y2 = m[1] + m[3];
        if ((m[1] > yc) !== (y2 > yc)) xs.push(m[0] + m[2] * (yc - m[1]) / m[3]);
      }
      xs.sort((p, q) => p - q);
      for (let j = 0; j + 1 < xs.length; j += 2) {
        const from = Math.max(xa, Math.ceil(xs[j] - 0.5)), to = Math.min(xb, Math.floor(xs[j + 1] - 0.5));
        for (let X = from; X <= to; X++) {
          let c = solid;
          if (r) {
            let v = 0.56 + k - g * (0.26 * ((X - a) / (e - a || 1) - 0.5) + 0.34 * ((Y - b) / (f - b || 1) - 0.5));
            if (bw) {
              let best = bw * bw, lit = 0;
              for (let i = 0; i < n; i++) {
                const m = E[i], qx = X + 0.5 - m[0], qy = yc - m[1];
                let s = (qx * m[2] + qy * m[3]) / m[4];
                s = s < 0 ? 0 : s > 1 ? 1 : s;
                const ex = qx - s * m[2], ey = qy - s * m[3], d = ex * ex + ey * ey;
                if (d < best) { best = d; lit = m[5]; }
              }
              if (best < bw * bw) v += lit * 0.3 * (1 - Math.sqrt(best) / bw * 0.6);
            }
            if (t) v += t(X * ca + Y * sa + 300, Y * ca - X * sa + 300);
            c = pick(col, v, X, Y);
          } else if (!solid) {
            c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
            c = c ? C(c) : 0;
          }
          if (c) T[Y * size + X] = c;
        }
      }
    }
  }
  function rect(x, y, w, h, col, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], col, o);
  }
  function block(X, Y, w, h, c) {
    const xa = Math.max(0, X), xb = Math.min(size, X + w), ya = Math.max(0, Y), yb = Math.min(size, Y + h);
    if (xa >= xb || ya >= yb) return;
    mark(xa, ya, xb - 1, yb - 1);
    for (let y = ya; y < yb; y++) T.fill(c, y * size + xa, y * size + xb);
  }
  // 細線。w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w) {
    w = w || 2;
    const c = C(col), ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, bx = (x1 + 0.5) * Z, by = (y1 + 0.5) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), w, w, c);
  }
  // 小さな点。w,h は画素単位
  function dot(x, y, col, w, h) {
    w = w || 2; h = h || w;
    block(Math.round((x + 0.5) * Z - w / 2), Math.round((y + 0.5) * Z - h / 2), w, h, C(col));
  }
  function ink(c) {
    return pack(20 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.18 | 0, 28 + ((c >> 16) & 255) * 0.22 | 0);
  }
  // 画素の集まりを輪郭つきで重ねる。ol: 輪郭色（0なら輪郭なし）
  function composite(src, stride, sx0, sy0, w, h, dx, dy, ol) {
    const oc = ol ? C(ol) : 0;
    const xa = Math.max(0, dx - 1), xb = Math.min(size - 1, dx + w), ya = Math.max(0, dy - 1), yb = Math.min(size - 1, dy + h);
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const ly = Y - dy, row = (sy0 + ly) * stride + sx0;
      for (let X = xa; X <= xb; X++) {
        const lx = X - dx, inx = lx >= 0 && lx < w, iny = ly >= 0 && ly < h;
        const i = Y * size + X;
        const c = inx && iny ? src[row + lx] : 0;
        if (c) { T[i] = c; continue; }
        if (ol === 0 || !T[i]) continue;
        const near = (iny && ((lx > 0 && lx <= w && src[row + lx - 1]) || (lx >= -1 && lx < w - 1 && src[row + lx + 1]))) ||
          (inx && ((ly > 0 && ly <= h && src[row + lx - stride]) || (ly >= -1 && ly < h - 1 && src[row + lx + stride])));
        if (near) T[i] = oc || ink(near);
      }
    }
  }
  function part(fn, ol) {
    const pt = T, pb = TB;
    T = lay; TB = lbox;
    lbox.x0 = lbox.y0 = size; lbox.x1 = lbox.y1 = -1;
    fn();
    T = pt; TB = pb;
    if (lbox.x1 < 0) return;
    const x = lbox.x0, y = lbox.y0, w = lbox.x1 - x + 1, h = lbox.y1 - y + 1;
    composite(lay, size, x, y, w, h, x, y, ol);
    for (let j = y; j < y + h; j++) lay.fill(0, j * size + x, j * size + x + w);
  }
  // 動かない（平行移動だけの）部品は最初に一度だけ描いて使い回す
  function bake(fn) {
    const pt = T, pb = TB, buf = new Uint32Array(AREA), b = box();
    T = buf; TB = b;
    fn();
    T = pt; TB = pb;
    const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(buf.subarray((b.y0 + j) * size + b.x0, (b.y0 + j) * size + b.x0 + w), j * w);
    return { d: d, x: b.x0, y: b.y0, w: w, h: h };
  }
  // dx,dy は設計座標のずれ
  function stamp(s, dx, dy, ol) {
    composite(s.d, s.w, 0, 0, s.w, s.h, s.x + Math.round((dx || 0) * Z), s.y + Math.round((dy || 0) * Z), ol);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    post.push([Math.round((x + 0.5) * Z - w / 2), Math.round((y + 0.5) * Z - w / 2), w, C(c)]);
  }
  function spark(x, y, r, c, c2) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round((r + 0.4) * Z);
    const a = C(c), b = C(c2 || c);
    post.push([X - 1, Y - 1, 3, a]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? b : a;
      for (const [px, py] of [[X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]]) post.push([px, py, 1, col]);
    }
    for (let k = 2; k <= n * 0.4; k++) for (const [px, py] of [[X - k, Y - k], [X + k, Y - k], [X - k, Y + k], [X + k, Y + k]]) post.push([px, py, 1, b]);
  }
  function begin() {
    main.fill(0);
    post.length = 0;
    T = main; TB = mbox;
    mbox.x0 = mbox.y0 = size; mbox.x1 = mbox.y1 = -1;
  }
  function flush() {
    out.fill(0);
    const xa = Math.max(1, mbox.x0 - 1), xb = Math.min(size - 2, mbox.x1 + 1);
    const ya = Math.max(1, mbox.y0 - 1), yb = Math.min(size - 2, mbox.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - size] || main[i - 1] || main[i + 1] || main[i + size];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let y = Math.max(1, q[1]); y < Math.min(size - 1, q[1] + q[2]); y++) {
        for (let x = Math.max(1, q[0]); x < Math.min(size - 1, q[0] + q[2]); x++) out[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const BR = ramp(["#7a0f5e", "#a8147a", "#d4218f", "#f24aa6", "#ff86c4"], 18);
  const LEAF = ramp(["#1c4a35", "#2c6e42", "#47954a", "#78bd56"], 16);
  const BARK = ramp(["#4a2a22", "#6e4430", "#946040"], 14);
  const POT = ramp(["#8a4a34", "#b9684a", "#dd9066"], 14);
  const GLASS = ramp(["#1a4478", "#2b5f9e", "#4a88c4", "#8fc4ee"], 14);
  const CL = [[18,17],[26,11],[36,12],[46,10],[54,15],[22,23],[33,19],[43,18],[15,28],[23,32],[32,27],[13,39],[21,42],[15,49],[20,54],[52,23]];
  const wall = bake(() => {
    const FRONT = ramp(["#c9cbdc", "#e3e4ee", "#f4f3f6"], 16), SIDE = ramp(["#7c83a6", "#8d93b4", "#a7adca", "#c0c5da"], 16);
    part(() => {
      scan(24, 16, 49, 60, (x, y, X, Y) => {
        if (x < 23.5 || x > 49.5 || y < 15.5 || y > 60.5) return 0;
        let v = 0.73 - (y - 16) / 260 + nz(X * 0.12, Y * 0.12) * 0.07 + nz(X * 0.5, Y * 0.5) * 0.035;
        if (x < 26) v += 0.16;
        if (y > 56) v -= 0.11 + (y - 56) * 0.012;
        const crack = Math.abs(x - 29 - (y - 50) * 0.35 - nz(y * 0.8, 3) * 0.9) < 0.22 && y > 50 && y < 59;
        const chip = spk(X >> 1, Y >> 1) > 0.95;
        return pick(FRONT, crack ? v - 0.2 : chip ? v - 0.09 : v, X, Y);
      });
      poly([[50, 16], [61, 20], [61, 58], [50, 61]], SIDE, { t: TX.stone, g: 0.7, k: -0.04, b: 2 });
      line(49.6, 16, 49.6, 60, "#ffffff", 2);
    });
    part(() => {
      rect(36, 36, 9, 13, GLASS, { g: 1.2 });
      ell(40, 36, 4.4, 4, GLASS);
      line(40, 32.5, 40, 48.5, "#c4e4fa", 2);
      line(36, 42, 44, 42, "#c4e4fa", 2);
      line(37, 38, 39, 34, "#eef8ff", 2);
      line(37, 46, 39, 43, "#8fc4ee", 1);
      line(42, 40, 43, 38, "#cfeaff", 1);
      for (let a = Math.PI; a <= TAU + 0.01; a += 0.07) dot(40 + Math.cos(a) * 4.7, 36 + Math.sin(a) * 4.3, "#e3e4ee", 2, 2);
    }, "#3a4a70");
    part(() => {
      rect(34, 49, 13, 3, POT, { t: TX.grain });
      line(34, 49, 46, 49, "#f0b088", 1);
      for (let x = 35; x < 46; x += 3) dot(x + 0.5, 50.8, "#8a4a34", 2, 2);
    });
  });
  const leaves = [];
  for (let i = 0; i < 18; i++) {
    const x = [22,30,41,50,58,28,38,18,27,37,17,25,11,19,13,23,56,48][i];
    const y = [13,16,7,15,21,18,23,22,37,16,34,47,44,57,32,27,27,21][i];
    leaves.push({ y: y, s: bake(() => part(() => {
      const lx = 34 + (x - 34) * 0.93, ly = 34 + (y - 34) * 0.93, a = i * 1.3, ca = Math.cos(a), sa = Math.sin(a);
      ell(lx, ly, 4, 2.4, LEAF, { a: a, t: TX.soft });
      line(lx - ca * 3.6, ly - sa * 3.6, lx + ca * 3.4, ly + sa * 3.4, "#8cc862", 1);
      for (let k = -1; k <= 1; k++) {
        const mx = lx + ca * k * 1.6, my = ly + sa * k * 1.6;
        line(mx, my, mx + ca * 1 - sa * 1.4, my + sa * 1 + ca * 1.4, "#2c6e42", 1);
        line(mx, my, mx + ca * 1 + sa * 1.4, my + sa * 1 - ca * 1.4, "#3c8448", 1);
      }
    }, "#14332a")) });
  }
  const branches = bake(() => {
    part(() => curve([56, 16], [20, 6], [18, 30], 1.6, 1.2, BARK, { t: TX.wood }));
    part(() => curve([18, 28], [10, 40], [18, 56], 1.2, 0.8, BARK, { t: TX.wood }));
  });
  function bract(x, y, s, rot) {
    part(() => {
      for (let k = 0; k < 3; k++) {
        const a = rot + k * TAU / 3, ca = Math.cos(a), sa = Math.sin(a);
        ell(x + ca * s * 0.75, y + sa * s * 0.75, s, s * 0.72, BR, { a: a, k: k === 1 ? -0.04 : 0.03 });
        line(x, y, x + ca * s * 1.45, y + sa * s * 1.45, "#b81c80", 1);
        for (const d of [-1, 1]) line(x + ca * s * 0.6, y + sa * s * 0.6, x + ca * s * 1.2 - d * sa * s * 0.4, y + sa * s * 1.2 + d * ca * s * 0.4, "#c8288c", 1);
      }
      for (let k = 0; k < 3; k++) {
        const a = rot + k * TAU / 3 + 1;
        line(x, y, x + Math.cos(a) * 1.2, y + Math.sin(a) * 1.2, "#e8a02a", 1);
        dot(x + Math.cos(a) * 1.3, y + Math.sin(a) * 1.3, "#fff3b0", 2, 2);
      }
      dot(x, y, "#ffd45a", 2, 2);
    }, "#520a45");
  }
  function scene(f) {
    const ph = f * TAU / N;
    stamp(wall);
    stamp(branches);
    for (const l of leaves) stamp(l.s, Math.sin(ph + l.y * 0.14) * 1.1, 0, "#14332a");
    CL.forEach((c, i) => {
      const dx = Math.sin(ph + c[1] * 0.14) * 1.6, dy = Math.sin(ph * 2 + i) * 0.5;
      bract(34 + (c[0] - 34) * 0.93 + dx, 34 + (c[1] - 34) * 0.93 + dy, i % 3 === 0 ? 3.6 : 3.1, i * 1.7 + Math.sin(ph + i) * 0.18);
    });
    for (let k = 0; k < 4; k++) {
      const q = ((f + k * 13) % N) / N;
      const x = [30, 24, 48, 16][k] - q * 6 + Math.sin(q * TAU * 2) * 3, y = [28, 36, 24, 46][k] + q * [34, 25, 36, 17][k];
      part(() => {
        const a = q * 9 + k;
        ell(x, y, 2.2, 1.3, BR, { a: a, k: 0.05 });
        line(x - Math.cos(a) * 1.8, y - Math.sin(a) * 1.8, x + Math.cos(a) * 1.8, y + Math.sin(a) * 1.8, "#b81c80", 1);
      }, "#520a45");
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bougainvillea_hi;
},
function(){
const chestnut_burr_hi = (() => {
  // はじける栗のいが　12fps・48コマ
  const S = 68;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2, AREA = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(AREA), lay = new Uint32Array(AREA);
  const post = [], cache = {};
  const box = () => ({ x0: size, y0: size, x1: -1, y1: -1 });
  const mbox = box(), lbox = box();
  let T = main, TB = mbox;

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  // 暗部と明部を足して階調を増やした色の段
  function ramp(list, steps) {
    const n = steps || 18, src = [mix(list[0], "#180a2a", 0.34)];
    for (const c of list) src.push(C(c));
    src.push(mix(list[list.length - 1], "#fffdf2", 0.42));
    const r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.85);
  function pick(r, v, X, Y) {
    const m = r.length - 1;
    const i = (v * m + 0.5 + BAYER[((Y & 3) << 2) | (X & 3)]) | 0;
    return r[i < 0 ? 0 : i > m ? m : i];
  }

  // 質感の元になるノイズ（-1〜1）
  const NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
  }
  const spk = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = spk(xi, yi), b = spk(xi + 1, yi), c = spk(xi, yi + 1), d = spk(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX = {
    wood: (u, w) => {
      const s = Math.sin(w * 0.9 + nz(u * 0.045, w * 0.16) * 6);
      return (s > 0.8 ? -0.13 : s < -0.93 ? 0.09 : 0) + nz(u * 0.09, w * 0.8) * 0.06;
    },
    metal: (u, w) => nz(u * 0.035, w * 0.85) * 0.09 + (spk(u | 0, w | 0) > 0.95 ? 0.12 : 0),
    stone: (u, w) => {
      const s = spk(u | 0, w | 0);
      return nz(u * 0.13, w * 0.13) * 0.11 + nz(u * 0.42, w * 0.42) * 0.07 + (s > 0.9 ? 0.11 : s < -0.9 ? -0.13 : 0);
    },
    fur: (u, w) => nz(u * 0.17, w * 0.72) * 0.16,
    cloth: (u, w) => ((u & 3) === 0 ? -0.05 : 0) + ((w & 3) === 0 ? -0.045 : 0) + nz(u * 0.09, w * 0.09) * 0.05,
    soft: (u, w) => nz(u * 0.1, w * 0.1) * 0.06,
    grain: (u, w) => nz(u * 0.5, w * 0.5) * 0.09 + nz(u * 0.11, w * 0.11) * 0.05
  };

  function mark(x0, y0, x1, y1) {
    if (x0 < TB.x0) TB.x0 = x0;
    if (y0 < TB.y0) TB.y0 = y0;
    if (x1 > TB.x1) TB.x1 = x1;
    if (y1 > TB.y1) TB.y1 = y1;
  }
  function scanPx(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(size - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(size - 1, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn(X, Y);
        if (c) T[Y * size + X] = c;
      }
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn(x, y, X, Y)
  function scan(x0, y0, x1, y1, fn) {
    scanPx(x0 * Z, y0 * Z, (x1 + 1) * Z, (y1 + 1) * Z, (X, Y) => {
      const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
      return c ? C(c) : 0;
    });
  }
  const isR = c => c instanceof Uint32Array;
  const NONE = {};
  // 楕円（球の陰影）。o: a=傾き k=明るさ t=質感
  function ell(cx, cy, rx, ry, col, o) {
    o = o || NONE;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), k = o.k || 0, t = o.t;
    const px0 = (cx + 0.5) * Z, py0 = (cy + 0.5) * Z, prx = (rx + 0.25) * Z, pry = (ry + 0.25) * Z, R = Math.max(prx, pry);
    const solid = typeof col === "function" || isR(col) ? 0 : C(col), r = isR(col);
    scanPx(px0 - R, py0 - R, px0 + R, py0 + R, (X, Y) => {
      const dx = X + 0.5 - px0, dy = Y + 0.5 - py0;
      const lu = dx * ca + dy * sa, lw = dy * ca - dx * sa;
      const u = lu / prx, w = lw / pry, d = u * u + w * w;
      if (d > 1) return 0;
      if (solid) return solid;
      if (!r) { const c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y); return c ? C(c) : 0; }
      const nx = u * ca - w * sa, ny = u * sa + w * ca, nzz = Math.sqrt(1 - d);
      const l = -0.5 * nx - 0.6 * ny + 0.62 * nzz;
      let v = 0.14 + 0.7 * (l > 0 ? l : 0) + k;
      if (l > 0.94) v += 0.12;
      if (nx * 0.6 + ny * 0.75 > 0.78) v += 0.11;
      if (t) v += t(lu + 200, lw + 200);
      return pick(col, v, X, Y);
    });
  }
  // 太さが変わる棒（円柱の陰影）。fn 指定時は fn(x, y, 位置0〜1, 左右-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, col, o) {
    o = o || NONE;
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const p0 = (r0 + 0.2) * Z, p1 = (r1 + 0.2) * Z, R = Math.max(p0, p1);
    let nx = -dy / len, ny = dx / len;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    const solid = typeof col === "function" || isR(col) ? 0 : C(col), r = isR(col), k = o.k || 0, t = o.t, u0 = o.u || 0;
    scanPx(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (X, Y) => {
      const qx = X + 0.5 - ax, qy = Y + 0.5 - ay;
      let s = (qx * dx + qy * dy) / L2;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = qx - s * dx, ey = qy - s * dy, rad = p0 + (p1 - p0) * s, d2 = ex * ex + ey * ey;
      if (d2 > rad * rad) return 0;
      if (solid) return solid;
      const side = (ex * nx + ey * ny) / rad;
      if (!r) { const c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, s, side); return c ? C(c) : 0; }
      const h = Math.sqrt(Math.max(0, 1 - d2 / (rad * rad)));
      let v = 0.2 + 0.4 * h + 0.34 * side + k;
      if (side > 0.34 && side < 0.62) v += 0.08;
      if (side < -0.8) v += 0.1;
      if (t) v += t(u0 + s * len + 200, side * rad + 200);
      return pick(col, v, X, Y);
    });
  }
  // 2次曲線の太い帯
  function curve(a, b, c, r0, r1, col, o) {
    o = o || NONE;
    const n = Math.max(5, Math.min(18, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * Z / 6)));
    let p = a, u = 0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const q = [m * m * a[0] + 2 * m * t * b[0] + t * t * c[0], m * m * a[1] + 2 * m * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * t, col, { k: o.k, t: o.t, u: u });
      u += Math.hypot(q[0] - p[0], q[1] - p[1]) * Z;
      p = q;
    }
  }
  // 多角形（縁の面取りつき）。o: k=明るさ t=質感 b=面取り幅(画素) g=傾斜の強さ a=質感の向き
  function poly(pts, col, o) {
    o = o || NONE;
    const n = pts.length, P = [];
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) {
      const x = (q[0] + 0.5) * Z, y = (q[1] + 0.5) * Z;
      P.push([x, y]);
      if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y;
    }
    const E = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sgn = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      E.push([p[0], p[1], dx, dy, dx * dx + dy * dy || 1, -0.5 * (dy / L * sgn) - 0.62 * (-dx / L * sgn)]);
    }
    const r = isR(col), solid = typeof col === "function" || r ? 0 : C(col);
    const k = o.k || 0, t = o.t, bw = o.b === undefined ? 3 : o.b, g = o.g === undefined ? 1 : o.g;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    const xa = Math.max(0, Math.floor(a)), xb = Math.min(size - 1, Math.ceil(e));
    const ya = Math.max(0, Math.floor(b)), yb = Math.min(size - 1, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0; i < n; i++) {
        const m = E[i], y2 = m[1] + m[3];
        if ((m[1] > yc) !== (y2 > yc)) xs.push(m[0] + m[2] * (yc - m[1]) / m[3]);
      }
      xs.sort((p, q) => p - q);
      for (let j = 0; j + 1 < xs.length; j += 2) {
        const from = Math.max(xa, Math.ceil(xs[j] - 0.5)), to = Math.min(xb, Math.floor(xs[j + 1] - 0.5));
        for (let X = from; X <= to; X++) {
          let c = solid;
          if (r) {
            let v = 0.56 + k - g * (0.26 * ((X - a) / (e - a || 1) - 0.5) + 0.34 * ((Y - b) / (f - b || 1) - 0.5));
            if (bw) {
              let best = bw * bw, lit = 0;
              for (let i = 0; i < n; i++) {
                const m = E[i], qx = X + 0.5 - m[0], qy = yc - m[1];
                let s = (qx * m[2] + qy * m[3]) / m[4];
                s = s < 0 ? 0 : s > 1 ? 1 : s;
                const ex = qx - s * m[2], ey = qy - s * m[3], d = ex * ex + ey * ey;
                if (d < best) { best = d; lit = m[5]; }
              }
              if (best < bw * bw) v += lit * 0.3 * (1 - Math.sqrt(best) / bw * 0.6);
            }
            if (t) v += t(X * ca + Y * sa + 300, Y * ca - X * sa + 300);
            c = pick(col, v, X, Y);
          } else if (!solid) {
            c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
            c = c ? C(c) : 0;
          }
          if (c) T[Y * size + X] = c;
        }
      }
    }
  }
  function rect(x, y, w, h, col, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], col, o);
  }
  function block(X, Y, w, h, c) {
    const xa = Math.max(0, X), xb = Math.min(size, X + w), ya = Math.max(0, Y), yb = Math.min(size, Y + h);
    if (xa >= xb || ya >= yb) return;
    mark(xa, ya, xb - 1, yb - 1);
    for (let y = ya; y < yb; y++) T.fill(c, y * size + xa, y * size + xb);
  }
  // 細線。w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w) {
    w = w || 2;
    const c = C(col), ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, bx = (x1 + 0.5) * Z, by = (y1 + 0.5) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), w, w, c);
  }
  // 小さな点。w,h は画素単位
  function dot(x, y, col, w, h) {
    w = w || 2; h = h || w;
    block(Math.round((x + 0.5) * Z - w / 2), Math.round((y + 0.5) * Z - h / 2), w, h, C(col));
  }
  function ink(c) {
    return pack(20 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.18 | 0, 28 + ((c >> 16) & 255) * 0.22 | 0);
  }
  // 画素の集まりを輪郭つきで重ねる。ol: 輪郭色（0なら輪郭なし）
  function composite(src, stride, sx0, sy0, w, h, dx, dy, ol) {
    const oc = ol ? C(ol) : 0;
    const xa = Math.max(0, dx - 1), xb = Math.min(size - 1, dx + w), ya = Math.max(0, dy - 1), yb = Math.min(size - 1, dy + h);
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const ly = Y - dy, row = (sy0 + ly) * stride + sx0;
      for (let X = xa; X <= xb; X++) {
        const lx = X - dx, inx = lx >= 0 && lx < w, iny = ly >= 0 && ly < h;
        const i = Y * size + X;
        const c = inx && iny ? src[row + lx] : 0;
        if (c) { T[i] = c; continue; }
        if (ol === 0 || !T[i]) continue;
        const near = (iny && ((lx > 0 && lx <= w && src[row + lx - 1]) || (lx >= -1 && lx < w - 1 && src[row + lx + 1]))) ||
          (inx && ((ly > 0 && ly <= h && src[row + lx - stride]) || (ly >= -1 && ly < h - 1 && src[row + lx + stride])));
        if (near) T[i] = oc || ink(near);
      }
    }
  }
  function part(fn, ol) {
    const pt = T, pb = TB;
    T = lay; TB = lbox;
    lbox.x0 = lbox.y0 = size; lbox.x1 = lbox.y1 = -1;
    fn();
    T = pt; TB = pb;
    if (lbox.x1 < 0) return;
    const x = lbox.x0, y = lbox.y0, w = lbox.x1 - x + 1, h = lbox.y1 - y + 1;
    composite(lay, size, x, y, w, h, x, y, ol);
    for (let j = y; j < y + h; j++) lay.fill(0, j * size + x, j * size + x + w);
  }
  // 動かない（平行移動だけの）部品は最初に一度だけ描いて使い回す
  function bake(fn) {
    const pt = T, pb = TB, buf = new Uint32Array(AREA), b = box();
    T = buf; TB = b;
    fn();
    T = pt; TB = pb;
    const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(buf.subarray((b.y0 + j) * size + b.x0, (b.y0 + j) * size + b.x0 + w), j * w);
    return { d: d, x: b.x0, y: b.y0, w: w, h: h };
  }
  // dx,dy は設計座標のずれ
  function stamp(s, dx, dy, ol) {
    composite(s.d, s.w, 0, 0, s.w, s.h, s.x + Math.round((dx || 0) * Z), s.y + Math.round((dy || 0) * Z), ol);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    post.push([Math.round((x + 0.5) * Z - w / 2), Math.round((y + 0.5) * Z - w / 2), w, C(c)]);
  }
  function spark(x, y, r, c, c2) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round((r + 0.4) * Z);
    const a = C(c), b = C(c2 || c);
    post.push([X - 1, Y - 1, 3, a]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? b : a;
      for (const [px, py] of [[X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]]) post.push([px, py, 1, col]);
    }
    for (let k = 2; k <= n * 0.4; k++) for (const [px, py] of [[X - k, Y - k], [X + k, Y - k], [X - k, Y + k], [X + k, Y + k]]) post.push([px, py, 1, b]);
  }
  function begin() {
    main.fill(0);
    post.length = 0;
    T = main; TB = mbox;
    mbox.x0 = mbox.y0 = size; mbox.x1 = mbox.y1 = -1;
  }
  function flush() {
    out.fill(0);
    const xa = Math.max(1, mbox.x0 - 1), xb = Math.min(size - 2, mbox.x1 + 1);
    const ya = Math.max(1, mbox.y0 - 1), yb = Math.min(size - 2, mbox.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - size] || main[i - 1] || main[i + 1] || main[i + size];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let y = Math.max(1, q[1]); y < Math.min(size - 1, q[1] + q[2]); y++) {
        for (let x = Math.max(1, q[0]); x < Math.min(size - 1, q[0] + q[2]); x++) out[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const NUT = ramp(["#3d160e", "#5e2412", "#8a3a18", "#b75a22", "#e28a3c"], 22);
  const BASE = ramp(["#b98a5a", "#dbb47e", "#f2d6a0"], 14);
  const INNER = ramp(["#8a6a3a", "#b99458", "#dfc284", "#f4e2b0"], 16);
  const STEM = ramp(["#3d241a", "#6a4128", "#94603a"], 14);
  const LEAF = ramp(["#24502a", "#37743a", "#55a046", "#86c656"], 16);
  const GR = ["#2f5a22", "#4b7d28", "#74a834", "#a4cc48", "#d4ea72"];
  const BW = ["#4e2a14", "#7a4418", "#a86420", "#cf8c2e", "#f0bc52"];
  const shells = {};
  function shellColors(ripe) {
    const key = Math.round(ripe * 40);
    let s = shells[key];
    if (!s) {
      const col = GR.map((c, i) => mix(c, BW[i], key / 40));
      s = shells[key] = { col: col, R: ramp(col, 18) };
    }
    return s;
  }
  function nut(x, y, rx, ry, a) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a);
      const at = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
      ell(x, y, rx, ry, NUT, { a: a, t: (u, w) => nz(u * 0.55, w * 0.04) * 0.07 });
      const b = at(0, ry * 0.63);
      ell(b[0], b[1], rx * 0.74, ry * 0.34, BASE, { a: a, t: TX.grain });
      for (let i = -3; i <= 3; i++) {
        const p = at(i * rx * 0.18, ry * 0.45 + Math.abs(i) * 0.12), q = at(i * rx * 0.2, ry * 0.8 - Math.abs(i) * 0.2);
        line(p[0], p[1], q[0], q[1], "#c49a68", 1);
      }
      for (let i = 0; i <= 8; i++) {
        const t = -2.75 + i * 0.13, p = at(Math.cos(t) * rx * 0.68, Math.sin(t) * ry * 0.68);
        dot(p[0], p[1], i > 2 && i < 6 ? "#fff0d0" : "#ffc884", 2, 2);
      }
      const s = at(rx * 0.3, -ry * 0.2); dot(s[0], s[1], "#e28a3c", 1, 3);
      const t = at(0, -ry - 0.8); line(t[0], t[1], t[0] + sa, t[1] - ca, "#e8c890", 2);
    }, "#2a0e0a");
  }
  const stem = bake(() => {
    part(() => curve([34, 15], [37, 9], [47, 7], 1.8, 1.4, STEM, { t: TX.wood }));
    part(() => {
      poly([[38, 12], [42, 9.6], [45, 9], [49, 8.6], [54, 10], [57, 11], [58.5, 12.8], [63, 16], [58, 16.5], [54, 18], [50, 16.8], [46, 16]], LEAF, { t: TX.soft, g: 1.1 });
      line(39, 12, 61, 15.6, "#2a5a2c", 2);
      line(40, 11.4, 58, 14, "#9ad86a", 1);
      for (let i = 0; i < 5; i++) {
        const x = 42 + i * 3.6, y = 12.4 + i * 0.64;
        line(x, y, x + 3, y - 3 + i * 0.3, "#6cb850", 1);
        line(x, y + 0.4, x + 3, y + 3.6 - i * 0.3, "#2a5a2c", 1);
      }
    });
  });
  function scene(f) {
    const q = (f + 24) % N;
    const ripe = q < 8 ? 0 : q < 18 ? (q - 8) / 10 : q < 40 ? 1 : 1 - (q - 40) / 8;
    const open = q < 12 ? 0 : q < 20 ? (q - 12) / 8 : q < 40 ? 1 : 1 - (q - 40) / 8;
    const sc = shellColors(ripe), col = sc.col, R = sc.R;
    const cx = 34, cy = 30, sh = Math.round(Math.sin(q * TAU / 8) * (q >= 8 && q < 14 ? 1 : 0));
    stamp(stem);
    const inside = (x, y) => {
      const v = (y - cy - 1) / 17;
      return Math.abs(x - cx - sh) < open * 15 * Math.sqrt(Math.max(0, 1 - v * v * 0.8)) * clamp((y - cy + 15) / 17, 0, 1);
    };
    const spread = open * 2.5;
    const spine = (a, len, front) => {
      const ca = Math.cos(a), sa = Math.sin(a), side = ca < 0 ? -1 : 1;
      const r = front ? 11 : 15.5, x = cx + sh + side * spread + ca * r, y = cy + sa * r;
      const up = ca * 0.5 + sa * 0.6 < 0;
      line(x, y, x + ca * len * 0.62, y + sa * len * 0.62, col[front ? 3 : up ? 2 : 1], 2);
      line(x + ca * len * 0.62, y + sa * len * 0.62, x + ca * (len + 1.2), y + sa * (len + 1.2), col[up ? 4 : 3], 1);
    };
    part(() => {
      for (let i = 0; i < 40; i++) {
        const a = i * TAU / 40 + 0.04;
        spine(a, 5 + (i % 3), false);
        spine(a - 0.06, 3.4 + (i % 2), false);
        spine(a + 0.08, 2.6 + (i % 4) * 0.5, false);
      }
    }, 0);
    if (open > 0) part(() => ell(cx + sh, cy + 1, 14, 15, INNER, { t: TX.fur }), col[0]);
    part(() => {
      for (const side of [-1, 1]) {
        ell(cx + sh + side * spread, cy, 17, 16.5, (x, y, X, Y) => {
          if ((x - cx - sh - side * spread) * side < 0 || inside(x, y)) return 0;
          const nx = (x - cx - sh - side * spread) / 18, ny = (y - cy) / 18;
          const nzz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const v = 0.24 - 0.3 * nx - 0.36 * ny + 0.34 * nzz + nz((X - side * spread * Z) * 0.3, Y * 0.3) * 0.14;
          return pick(R, v, X, Y);
        });
      }
    }, col[0]);
    if (open > 0.05) {
      scan(10, 10, 58, 50, (x, y, X, Y) => {
        if (inside(x, y) || !T[Y * size + X]) return 0;
        if (inside(x - 1, y) || inside(x + 1, y)) return "#fff0c4";
        if (inside(x - 2.2, y) || inside(x + 2.2, y)) return "#d8bc7c";
        return 0;
      });
    }
    for (let i = 0; i < 110; i++) {
      const a = i * 2.399, rr = 15.2 * Math.sqrt((i + 0.5) / 110);
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (inside(x, y) || inside(x + Math.cos(a) * 3, y + Math.sin(a) * 3)) continue;
      const ca = Math.cos(a), sa = Math.sin(a) - 0.15, sx = x + sh + (ca < 0 ? -spread : spread);
      line(sx + ca, y + sa + 1, sx + ca * 2.2, y + sa * 2.2 + 1, col[0], 2);
      line(sx, y, sx + ca * 1.8, y + sa * 1.8, col[2], 2);
      line(sx + ca * 1.8, y + sa * 1.8, sx + ca * 3.6, y + sa * 3.6, col[i % 2 ? 4 : 3], 1);
    }
    if (open > 0.3) {
      nut(cx - 7, cy - 1, 5, 7, 0.35);
      nut(cx + 7, cy - 1, 5, 7, -0.35);
      let dy = 0, tilt = 0;
      if (q >= 24 && q < 34) { const k = (q - 24) / 10; dy = k * k * 24; tilt = k * 0.7; }
      else if (q >= 34 && q < 40) { dy = 24 - [0, 3, 4, 3, 1, 0][q - 34]; tilt = 0.7; }
      if (q < 40) nut(cx + sh + tilt * 6, cy + 6 + dy * 0.88, 5, 6.5, tilt);
    }
    if (q >= 34 && q < 37) for (const d of [-1, 1]) spark(cx + 4 + d * (9 + q - 34), 61, 1, "#f0dca4");
    if (q >= 20 && q < 26) spark(cx - 8, cy - 4, q % 2 + 1, "#fff6d0", "#ffd070");
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chestnut_burr_hi;
},
function(){
const gladius_sword_hi = (() => {
  // 剣闘の短剣グラディウス　12fps・48コマ
  const S = 68;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2, AREA = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(AREA), lay = new Uint32Array(AREA);
  const post = [], cache = {};
  const box = () => ({ x0: size, y0: size, x1: -1, y1: -1 });
  const mbox = box(), lbox = box();
  let T = main, TB = mbox;

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  // 暗部と明部を足して階調を増やした色の段
  function ramp(list, steps) {
    const n = steps || 18, src = [mix(list[0], "#180a2a", 0.34)];
    for (const c of list) src.push(C(c));
    src.push(mix(list[list.length - 1], "#fffdf2", 0.42));
    const r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.85);
  function pick(r, v, X, Y) {
    const m = r.length - 1;
    const i = (v * m + 0.5 + BAYER[((Y & 3) << 2) | (X & 3)]) | 0;
    return r[i < 0 ? 0 : i > m ? m : i];
  }

  // 質感の元になるノイズ（-1〜1）
  const NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
  }
  const spk = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = spk(xi, yi), b = spk(xi + 1, yi), c = spk(xi, yi + 1), d = spk(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX = {
    wood: (u, w) => {
      const s = Math.sin(w * 0.9 + nz(u * 0.045, w * 0.16) * 6);
      return (s > 0.8 ? -0.13 : s < -0.93 ? 0.09 : 0) + nz(u * 0.09, w * 0.8) * 0.06;
    },
    metal: (u, w) => nz(u * 0.035, w * 0.85) * 0.09 + (spk(u | 0, w | 0) > 0.95 ? 0.12 : 0),
    stone: (u, w) => {
      const s = spk(u | 0, w | 0);
      return nz(u * 0.13, w * 0.13) * 0.11 + nz(u * 0.42, w * 0.42) * 0.07 + (s > 0.9 ? 0.11 : s < -0.9 ? -0.13 : 0);
    },
    fur: (u, w) => nz(u * 0.17, w * 0.72) * 0.16,
    cloth: (u, w) => ((u & 3) === 0 ? -0.05 : 0) + ((w & 3) === 0 ? -0.045 : 0) + nz(u * 0.09, w * 0.09) * 0.05,
    soft: (u, w) => nz(u * 0.1, w * 0.1) * 0.06,
    grain: (u, w) => nz(u * 0.5, w * 0.5) * 0.09 + nz(u * 0.11, w * 0.11) * 0.05
  };

  function mark(x0, y0, x1, y1) {
    if (x0 < TB.x0) TB.x0 = x0;
    if (y0 < TB.y0) TB.y0 = y0;
    if (x1 > TB.x1) TB.x1 = x1;
    if (y1 > TB.y1) TB.y1 = y1;
  }
  function scanPx(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(size - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(size - 1, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn(X, Y);
        if (c) T[Y * size + X] = c;
      }
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn(x, y, X, Y)
  function scan(x0, y0, x1, y1, fn) {
    scanPx(x0 * Z, y0 * Z, (x1 + 1) * Z, (y1 + 1) * Z, (X, Y) => {
      const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
      return c ? C(c) : 0;
    });
  }
  const isR = c => c instanceof Uint32Array;
  const NONE = {};
  // 楕円（球の陰影）。o: a=傾き k=明るさ t=質感
  function ell(cx, cy, rx, ry, col, o) {
    o = o || NONE;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), k = o.k || 0, t = o.t;
    const px0 = (cx + 0.5) * Z, py0 = (cy + 0.5) * Z, prx = (rx + 0.25) * Z, pry = (ry + 0.25) * Z, R = Math.max(prx, pry);
    const solid = typeof col === "function" || isR(col) ? 0 : C(col), r = isR(col);
    scanPx(px0 - R, py0 - R, px0 + R, py0 + R, (X, Y) => {
      const dx = X + 0.5 - px0, dy = Y + 0.5 - py0;
      const lu = dx * ca + dy * sa, lw = dy * ca - dx * sa;
      const u = lu / prx, w = lw / pry, d = u * u + w * w;
      if (d > 1) return 0;
      if (solid) return solid;
      if (!r) { const c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y); return c ? C(c) : 0; }
      const nx = u * ca - w * sa, ny = u * sa + w * ca, nzz = Math.sqrt(1 - d);
      const l = -0.5 * nx - 0.6 * ny + 0.62 * nzz;
      let v = 0.14 + 0.7 * (l > 0 ? l : 0) + k;
      if (l > 0.94) v += 0.12;
      if (nx * 0.6 + ny * 0.75 > 0.78) v += 0.11;
      if (t) v += t(lu + 200, lw + 200);
      return pick(col, v, X, Y);
    });
  }
  // 太さが変わる棒（円柱の陰影）。fn 指定時は fn(x, y, 位置0〜1, 左右-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, col, o) {
    o = o || NONE;
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const p0 = (r0 + 0.2) * Z, p1 = (r1 + 0.2) * Z, R = Math.max(p0, p1);
    let nx = -dy / len, ny = dx / len;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    const solid = typeof col === "function" || isR(col) ? 0 : C(col), r = isR(col), k = o.k || 0, t = o.t, u0 = o.u || 0;
    scanPx(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (X, Y) => {
      const qx = X + 0.5 - ax, qy = Y + 0.5 - ay;
      let s = (qx * dx + qy * dy) / L2;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = qx - s * dx, ey = qy - s * dy, rad = p0 + (p1 - p0) * s, d2 = ex * ex + ey * ey;
      if (d2 > rad * rad) return 0;
      if (solid) return solid;
      const side = (ex * nx + ey * ny) / rad;
      if (!r) { const c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, s, side); return c ? C(c) : 0; }
      const h = Math.sqrt(Math.max(0, 1 - d2 / (rad * rad)));
      let v = 0.2 + 0.4 * h + 0.34 * side + k;
      if (side > 0.34 && side < 0.62) v += 0.08;
      if (side < -0.8) v += 0.1;
      if (t) v += t(u0 + s * len + 200, side * rad + 200);
      return pick(col, v, X, Y);
    });
  }
  // 2次曲線の太い帯
  function curve(a, b, c, r0, r1, col, o) {
    o = o || NONE;
    const n = Math.max(5, Math.min(18, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * Z / 6)));
    let p = a, u = 0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const q = [m * m * a[0] + 2 * m * t * b[0] + t * t * c[0], m * m * a[1] + 2 * m * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * t, col, { k: o.k, t: o.t, u: u });
      u += Math.hypot(q[0] - p[0], q[1] - p[1]) * Z;
      p = q;
    }
  }
  // 多角形（縁の面取りつき）。o: k=明るさ t=質感 b=面取り幅(画素) g=傾斜の強さ a=質感の向き
  function poly(pts, col, o) {
    o = o || NONE;
    const n = pts.length, P = [];
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) {
      const x = (q[0] + 0.5) * Z, y = (q[1] + 0.5) * Z;
      P.push([x, y]);
      if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y;
    }
    const E = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sgn = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      E.push([p[0], p[1], dx, dy, dx * dx + dy * dy || 1, -0.5 * (dy / L * sgn) - 0.62 * (-dx / L * sgn)]);
    }
    const r = isR(col), solid = typeof col === "function" || r ? 0 : C(col);
    const k = o.k || 0, t = o.t, bw = o.b === undefined ? 3 : o.b, g = o.g === undefined ? 1 : o.g;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    const xa = Math.max(0, Math.floor(a)), xb = Math.min(size - 1, Math.ceil(e));
    const ya = Math.max(0, Math.floor(b)), yb = Math.min(size - 1, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0; i < n; i++) {
        const m = E[i], y2 = m[1] + m[3];
        if ((m[1] > yc) !== (y2 > yc)) xs.push(m[0] + m[2] * (yc - m[1]) / m[3]);
      }
      xs.sort((p, q) => p - q);
      for (let j = 0; j + 1 < xs.length; j += 2) {
        const from = Math.max(xa, Math.ceil(xs[j] - 0.5)), to = Math.min(xb, Math.floor(xs[j + 1] - 0.5));
        for (let X = from; X <= to; X++) {
          let c = solid;
          if (r) {
            let v = 0.56 + k - g * (0.26 * ((X - a) / (e - a || 1) - 0.5) + 0.34 * ((Y - b) / (f - b || 1) - 0.5));
            if (bw) {
              let best = bw * bw, lit = 0;
              for (let i = 0; i < n; i++) {
                const m = E[i], qx = X + 0.5 - m[0], qy = yc - m[1];
                let s = (qx * m[2] + qy * m[3]) / m[4];
                s = s < 0 ? 0 : s > 1 ? 1 : s;
                const ex = qx - s * m[2], ey = qy - s * m[3], d = ex * ex + ey * ey;
                if (d < best) { best = d; lit = m[5]; }
              }
              if (best < bw * bw) v += lit * 0.3 * (1 - Math.sqrt(best) / bw * 0.6);
            }
            if (t) v += t(X * ca + Y * sa + 300, Y * ca - X * sa + 300);
            c = pick(col, v, X, Y);
          } else if (!solid) {
            c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
            c = c ? C(c) : 0;
          }
          if (c) T[Y * size + X] = c;
        }
      }
    }
  }
  function rect(x, y, w, h, col, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], col, o);
  }
  function block(X, Y, w, h, c) {
    const xa = Math.max(0, X), xb = Math.min(size, X + w), ya = Math.max(0, Y), yb = Math.min(size, Y + h);
    if (xa >= xb || ya >= yb) return;
    mark(xa, ya, xb - 1, yb - 1);
    for (let y = ya; y < yb; y++) T.fill(c, y * size + xa, y * size + xb);
  }
  // 細線。w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w) {
    w = w || 2;
    const c = C(col), ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, bx = (x1 + 0.5) * Z, by = (y1 + 0.5) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), w, w, c);
  }
  // 小さな点。w,h は画素単位
  function dot(x, y, col, w, h) {
    w = w || 2; h = h || w;
    block(Math.round((x + 0.5) * Z - w / 2), Math.round((y + 0.5) * Z - h / 2), w, h, C(col));
  }
  function ink(c) {
    return pack(20 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.18 | 0, 28 + ((c >> 16) & 255) * 0.22 | 0);
  }
  // 画素の集まりを輪郭つきで重ねる。ol: 輪郭色（0なら輪郭なし）
  function composite(src, stride, sx0, sy0, w, h, dx, dy, ol) {
    const oc = ol ? C(ol) : 0;
    const xa = Math.max(0, dx - 1), xb = Math.min(size - 1, dx + w), ya = Math.max(0, dy - 1), yb = Math.min(size - 1, dy + h);
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const ly = Y - dy, row = (sy0 + ly) * stride + sx0;
      for (let X = xa; X <= xb; X++) {
        const lx = X - dx, inx = lx >= 0 && lx < w, iny = ly >= 0 && ly < h;
        const i = Y * size + X;
        const c = inx && iny ? src[row + lx] : 0;
        if (c) { T[i] = c; continue; }
        if (ol === 0 || !T[i]) continue;
        const near = (iny && ((lx > 0 && lx <= w && src[row + lx - 1]) || (lx >= -1 && lx < w - 1 && src[row + lx + 1]))) ||
          (inx && ((ly > 0 && ly <= h && src[row + lx - stride]) || (ly >= -1 && ly < h - 1 && src[row + lx + stride])));
        if (near) T[i] = oc || ink(near);
      }
    }
  }
  function part(fn, ol) {
    const pt = T, pb = TB;
    T = lay; TB = lbox;
    lbox.x0 = lbox.y0 = size; lbox.x1 = lbox.y1 = -1;
    fn();
    T = pt; TB = pb;
    if (lbox.x1 < 0) return;
    const x = lbox.x0, y = lbox.y0, w = lbox.x1 - x + 1, h = lbox.y1 - y + 1;
    composite(lay, size, x, y, w, h, x, y, ol);
    for (let j = y; j < y + h; j++) lay.fill(0, j * size + x, j * size + x + w);
  }
  // 動かない（平行移動だけの）部品は最初に一度だけ描いて使い回す
  function bake(fn) {
    const pt = T, pb = TB, buf = new Uint32Array(AREA), b = box();
    T = buf; TB = b;
    fn();
    T = pt; TB = pb;
    const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(buf.subarray((b.y0 + j) * size + b.x0, (b.y0 + j) * size + b.x0 + w), j * w);
    return { d: d, x: b.x0, y: b.y0, w: w, h: h };
  }
  // dx,dy は設計座標のずれ
  function stamp(s, dx, dy, ol) {
    composite(s.d, s.w, 0, 0, s.w, s.h, s.x + Math.round((dx || 0) * Z), s.y + Math.round((dy || 0) * Z), ol);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    post.push([Math.round((x + 0.5) * Z - w / 2), Math.round((y + 0.5) * Z - w / 2), w, C(c)]);
  }
  function spark(x, y, r, c, c2) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round((r + 0.4) * Z);
    const a = C(c), b = C(c2 || c);
    post.push([X - 1, Y - 1, 3, a]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? b : a;
      for (const [px, py] of [[X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]]) post.push([px, py, 1, col]);
    }
    for (let k = 2; k <= n * 0.4; k++) for (const [px, py] of [[X - k, Y - k], [X + k, Y - k], [X - k, Y + k], [X + k, Y + k]]) post.push([px, py, 1, b]);
  }
  function begin() {
    main.fill(0);
    post.length = 0;
    T = main; TB = mbox;
    mbox.x0 = mbox.y0 = size; mbox.x1 = mbox.y1 = -1;
  }
  function flush() {
    out.fill(0);
    const xa = Math.max(1, mbox.x0 - 1), xb = Math.min(size - 2, mbox.x1 + 1);
    const ya = Math.max(1, mbox.y0 - 1), yb = Math.min(size - 2, mbox.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - size] || main[i - 1] || main[i + 1] || main[i + size];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let y = Math.max(1, q[1]); y < Math.min(size - 1, q[1] + q[2]); y++) {
        for (let x = Math.max(1, q[0]); x < Math.min(size - 1, q[0] + q[2]); x++) out[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = ramp(["#4a5478", "#6d7aa2", "#98a8c8", "#c4d4ea", "#eef6ff"], 22);
  const WOOD = ramp(["#3f1c12", "#6a3018", "#964a22", "#c46c30", "#eb9a4c"], 20);
  const HIDE = ramp(["#4a1a16", "#76281c", "#a43c22", "#cf5a2c"], 18);
  const BRASS = ramp(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], 14);
  const D = Math.SQRT1_2;
  const P = (u, v) => [13 + u * D + v * D, 55 - u * D + v * D];
  function scene(f) {
    const q = (f + 10) % N;
    const sweep = q < 24 ? 20 + q * 2.4 : -99;
    const tight = f % 24 < 5 ? [0, 0.6, 0.8, 0.5, 0.2][f % 24] : 0;
    // 剣身
    part(() => {
      poly([P(23, -5), P(27, -7), P(36, -5.9), P(48, -5.4), P(56, -6), P(68, 0), P(56, 6), P(48, 5.4), P(36, 5.9), P(27, 7), P(23, 5)], (x, y, X, Y) => {
        const u = ((x - 13) - (y - 55)) * D, v = ((x - 13) + (y - 55)) * D;
        const s = u - sweep + v * 0.6;
        if (Math.abs(s) < 1.7) return "#ffffff";
        if (Math.abs(s + 3.4) < 0.9 || Math.abs(s - 2.8) < 0.45) return "#dff6ff";
        const av = Math.abs(v);
        // 刃の幅に合わせて縁の研ぎ面を作る
        const edge = u < 27 ? 5 + (u - 23) * 0.5 : u < 48 ? 7 - (u - 27) * 0.076 : u < 56 ? 5.4 + (u - 48) * 0.075 : (68 - u) * 0.5;
        const grit = nz(u * Z * 0.07, v * Z * 0.9) * 0.07;
        let t;
        if (av < 0.55 && u < 61) t = 0.92;
        else if (edge - av < 0.6) t = v < 0 ? 0.97 : 0.62;
        else if (edge - av < 1.9) t = (v < 0 ? 0.8 : 0.52) + grit;
        else if (v < 0) t = 0.64 + (av - 2.6) * 0.03 + grit;
        else t = 0.3 + av * 0.025 + grit;
        if (av > 1.5 && av < 2.5 && u > 27 && u < 49) t += av < 2 ? -0.2 : 0.14;
        t += Math.sin(u * 0.15 + 1) * 0.04;
        return pick(STEEL, t, X, Y);
      });
      for (let u = 26; u < 30; u += 1.6) { const a = P(u, -2.4), b = P(u, 2.4); line(a[0], a[1], b[0], b[1], "#8a98bc", 1); }
    });
    // 柄の革巻き
    part(() => {
      const r = 3.2 - tight * 0.7, a = P(8, 0), b = P(21, 0);
      seg(a[0], a[1], b[0], b[1], r, r, (x, y, s, side) => {
        const u = 8 + s * 13, wrap = (((u + side * 1.3) % 2.7) + 2.7) % 2.7;
        let v = 0.45 + 0.3 * side + 0.2 * Math.sqrt(Math.max(0, 1 - side * side));
        v += wrap < 0.45 ? (tight > 0.4 ? 0.3 : -0.3) : wrap < 1 ? 0.14 : 0;
        const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z);
        return pick(HIDE, v + nz(X * 0.4, Y * 0.4) * 0.07, X, Y);
      });
      for (let k = 9; k <= 20; k += 1.35) { const c = P(k, -0.2); dot(c[0], c[1], "#e8b070", 1, 1); }
    });
    // 鍔
    part(() => {
      const a = P(22, -8), b = P(22, 8);
      seg(a[0], a[1], b[0], b[1], 3.4, 3.4, WOOD, { t: TX.wood });
      for (const s of [-1, 1]) {
        const c = P(20, s * 8.2), d = P(24.6, s * 8.2);
        seg(c[0], c[1], d[0], d[1], 0.8, 0.8, BRASS);
        const e = P(22, s * 5.4); ell(e[0], e[1], 0.9, 0.9, BRASS);
      }
      const m = P(22, 0);
      ell(m[0], m[1], 2.3, 2.3, BRASS);
      ell(m[0], m[1], 1.1, 1.1, ramp(["#7a0a1c", "#d02432", "#ff6a58"], 8));
      dot(m[0] - 0.4, m[1] - 0.4, "#ffe0d0", 2, 2);
    });
    // 柄頭
    part(() => {
      const c = P(4, 0);
      ell(c[0], c[1], 6.4, 6.4, WOOD, { t: (u, w) => (Math.sin(Math.hypot(u - 212, w - 193) * 0.95 + nz(u * 0.08, w * 0.08) * 3) > 0.7 ? -0.13 : 0) + nz(u * 0.4, w * 0.4) * 0.04 });
      dot(c[0] - 3, c[1] - 3, "#ffd09a", 4, 2); dot(c[0] - 3.8, c[1] - 2, "#ffd09a", 2, 2);
      for (let a = 0.2; a < 1.9; a += 0.11) dot(c[0] + Math.cos(a) * 5.2, c[1] + Math.sin(a) * 5.2, "#c46c30", 2, 1);
      const e = P(-1.5, 0);
      ell(e[0], e[1], 1.9, 1.9, BRASS);
      dot(e[0] - 0.5, e[1] - 0.5, "#fffbe0", 2, 2);
    });
    if (q >= 17 && q < 25) {
      const t = P(65, 0), r = [1, 2, 3, 4, 3, 3, 2, 1][q - 17];
      spark(t[0], t[1], r, "#ffffff", "#9fe0ff");
    }
    if (q >= 30 && q < 36) { const m = P(36, -4); spark(m[0], m[1], 1, "#ffffff"); }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gladius_sword_hi;
},
function(){
const sasumata_hi = (() => {
  // 捕り物のさすまた　12fps・48コマ
  const S = 74;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2, AREA = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(AREA), lay = new Uint32Array(AREA);
  const post = [], cache = {};
  const box = () => ({ x0: size, y0: size, x1: -1, y1: -1 });
  const mbox = box(), lbox = box();
  let T = main, TB = mbox;

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  // 暗部と明部を足して階調を増やした色の段
  function ramp(list, steps) {
    const n = steps || 18, src = [mix(list[0], "#180a2a", 0.34)];
    for (const c of list) src.push(C(c));
    src.push(mix(list[list.length - 1], "#fffdf2", 0.42));
    const r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.85);
  function pick(r, v, X, Y) {
    const m = r.length - 1;
    const i = (v * m + 0.5 + BAYER[((Y & 3) << 2) | (X & 3)]) | 0;
    return r[i < 0 ? 0 : i > m ? m : i];
  }

  // 質感の元になるノイズ（-1〜1）
  const NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
  }
  const spk = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = spk(xi, yi), b = spk(xi + 1, yi), c = spk(xi, yi + 1), d = spk(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX = {
    wood: (u, w) => {
      const s = Math.sin(w * 0.9 + nz(u * 0.045, w * 0.16) * 6);
      return (s > 0.8 ? -0.13 : s < -0.93 ? 0.09 : 0) + nz(u * 0.09, w * 0.8) * 0.06;
    },
    metal: (u, w) => nz(u * 0.035, w * 0.85) * 0.09 + (spk(u | 0, w | 0) > 0.95 ? 0.12 : 0),
    stone: (u, w) => {
      const s = spk(u | 0, w | 0);
      return nz(u * 0.13, w * 0.13) * 0.11 + nz(u * 0.42, w * 0.42) * 0.07 + (s > 0.9 ? 0.11 : s < -0.9 ? -0.13 : 0);
    },
    fur: (u, w) => nz(u * 0.17, w * 0.72) * 0.16,
    cloth: (u, w) => ((u & 3) === 0 ? -0.05 : 0) + ((w & 3) === 0 ? -0.045 : 0) + nz(u * 0.09, w * 0.09) * 0.05,
    soft: (u, w) => nz(u * 0.1, w * 0.1) * 0.06,
    grain: (u, w) => nz(u * 0.5, w * 0.5) * 0.09 + nz(u * 0.11, w * 0.11) * 0.05
  };

  function mark(x0, y0, x1, y1) {
    if (x0 < TB.x0) TB.x0 = x0;
    if (y0 < TB.y0) TB.y0 = y0;
    if (x1 > TB.x1) TB.x1 = x1;
    if (y1 > TB.y1) TB.y1 = y1;
  }
  function scanPx(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(size - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(size - 1, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn(X, Y);
        if (c) T[Y * size + X] = c;
      }
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn(x, y, X, Y)
  function scan(x0, y0, x1, y1, fn) {
    scanPx(x0 * Z, y0 * Z, (x1 + 1) * Z, (y1 + 1) * Z, (X, Y) => {
      const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
      return c ? C(c) : 0;
    });
  }
  const isR = c => c instanceof Uint32Array;
  const NONE = {};
  // 楕円（球の陰影）。o: a=傾き k=明るさ t=質感
  function ell(cx, cy, rx, ry, col, o) {
    o = o || NONE;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), k = o.k || 0, t = o.t;
    const px0 = (cx + 0.5) * Z, py0 = (cy + 0.5) * Z, prx = (rx + 0.25) * Z, pry = (ry + 0.25) * Z, R = Math.max(prx, pry);
    const solid = typeof col === "function" || isR(col) ? 0 : C(col), r = isR(col);
    scanPx(px0 - R, py0 - R, px0 + R, py0 + R, (X, Y) => {
      const dx = X + 0.5 - px0, dy = Y + 0.5 - py0;
      const lu = dx * ca + dy * sa, lw = dy * ca - dx * sa;
      const u = lu / prx, w = lw / pry, d = u * u + w * w;
      if (d > 1) return 0;
      if (solid) return solid;
      if (!r) { const c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y); return c ? C(c) : 0; }
      const nx = u * ca - w * sa, ny = u * sa + w * ca, nzz = Math.sqrt(1 - d);
      const l = -0.5 * nx - 0.6 * ny + 0.62 * nzz;
      let v = 0.14 + 0.7 * (l > 0 ? l : 0) + k;
      if (l > 0.94) v += 0.12;
      if (nx * 0.6 + ny * 0.75 > 0.78) v += 0.11;
      if (t) v += t(lu + 200, lw + 200);
      return pick(col, v, X, Y);
    });
  }
  // 太さが変わる棒（円柱の陰影）。fn 指定時は fn(x, y, 位置0〜1, 左右-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, col, o) {
    o = o || NONE;
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const p0 = (r0 + 0.2) * Z, p1 = (r1 + 0.2) * Z, R = Math.max(p0, p1);
    let nx = -dy / len, ny = dx / len;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    const solid = typeof col === "function" || isR(col) ? 0 : C(col), r = isR(col), k = o.k || 0, t = o.t, u0 = o.u || 0;
    scanPx(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (X, Y) => {
      const qx = X + 0.5 - ax, qy = Y + 0.5 - ay;
      let s = (qx * dx + qy * dy) / L2;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = qx - s * dx, ey = qy - s * dy, rad = p0 + (p1 - p0) * s, d2 = ex * ex + ey * ey;
      if (d2 > rad * rad) return 0;
      if (solid) return solid;
      const side = (ex * nx + ey * ny) / rad;
      if (!r) { const c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, s, side); return c ? C(c) : 0; }
      const h = Math.sqrt(Math.max(0, 1 - d2 / (rad * rad)));
      let v = 0.2 + 0.4 * h + 0.34 * side + k;
      if (side > 0.34 && side < 0.62) v += 0.08;
      if (side < -0.8) v += 0.1;
      if (t) v += t(u0 + s * len + 200, side * rad + 200);
      return pick(col, v, X, Y);
    });
  }
  // 2次曲線の太い帯
  function curve(a, b, c, r0, r1, col, o) {
    o = o || NONE;
    const n = Math.max(5, Math.min(18, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * Z / 6)));
    let p = a, u = 0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const q = [m * m * a[0] + 2 * m * t * b[0] + t * t * c[0], m * m * a[1] + 2 * m * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * t, col, { k: o.k, t: o.t, u: u });
      u += Math.hypot(q[0] - p[0], q[1] - p[1]) * Z;
      p = q;
    }
  }
  // 多角形（縁の面取りつき）。o: k=明るさ t=質感 b=面取り幅(画素) g=傾斜の強さ a=質感の向き
  function poly(pts, col, o) {
    o = o || NONE;
    const n = pts.length, P = [];
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) {
      const x = (q[0] + 0.5) * Z, y = (q[1] + 0.5) * Z;
      P.push([x, y]);
      if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y;
    }
    const E = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sgn = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      E.push([p[0], p[1], dx, dy, dx * dx + dy * dy || 1, -0.5 * (dy / L * sgn) - 0.62 * (-dx / L * sgn)]);
    }
    const r = isR(col), solid = typeof col === "function" || r ? 0 : C(col);
    const k = o.k || 0, t = o.t, bw = o.b === undefined ? 3 : o.b, g = o.g === undefined ? 1 : o.g;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    const xa = Math.max(0, Math.floor(a)), xb = Math.min(size - 1, Math.ceil(e));
    const ya = Math.max(0, Math.floor(b)), yb = Math.min(size - 1, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0; i < n; i++) {
        const m = E[i], y2 = m[1] + m[3];
        if ((m[1] > yc) !== (y2 > yc)) xs.push(m[0] + m[2] * (yc - m[1]) / m[3]);
      }
      xs.sort((p, q) => p - q);
      for (let j = 0; j + 1 < xs.length; j += 2) {
        const from = Math.max(xa, Math.ceil(xs[j] - 0.5)), to = Math.min(xb, Math.floor(xs[j + 1] - 0.5));
        for (let X = from; X <= to; X++) {
          let c = solid;
          if (r) {
            let v = 0.56 + k - g * (0.26 * ((X - a) / (e - a || 1) - 0.5) + 0.34 * ((Y - b) / (f - b || 1) - 0.5));
            if (bw) {
              let best = bw * bw, lit = 0;
              for (let i = 0; i < n; i++) {
                const m = E[i], qx = X + 0.5 - m[0], qy = yc - m[1];
                let s = (qx * m[2] + qy * m[3]) / m[4];
                s = s < 0 ? 0 : s > 1 ? 1 : s;
                const ex = qx - s * m[2], ey = qy - s * m[3], d = ex * ex + ey * ey;
                if (d < best) { best = d; lit = m[5]; }
              }
              if (best < bw * bw) v += lit * 0.3 * (1 - Math.sqrt(best) / bw * 0.6);
            }
            if (t) v += t(X * ca + Y * sa + 300, Y * ca - X * sa + 300);
            c = pick(col, v, X, Y);
          } else if (!solid) {
            c = col((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
            c = c ? C(c) : 0;
          }
          if (c) T[Y * size + X] = c;
        }
      }
    }
  }
  function rect(x, y, w, h, col, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], col, o);
  }
  function block(X, Y, w, h, c) {
    const xa = Math.max(0, X), xb = Math.min(size, X + w), ya = Math.max(0, Y), yb = Math.min(size, Y + h);
    if (xa >= xb || ya >= yb) return;
    mark(xa, ya, xb - 1, yb - 1);
    for (let y = ya; y < yb; y++) T.fill(c, y * size + xa, y * size + xb);
  }
  // 細線。w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w) {
    w = w || 2;
    const c = C(col), ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, bx = (x1 + 0.5) * Z, by = (y1 + 0.5) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), w, w, c);
  }
  // 小さな点。w,h は画素単位
  function dot(x, y, col, w, h) {
    w = w || 2; h = h || w;
    block(Math.round((x + 0.5) * Z - w / 2), Math.round((y + 0.5) * Z - h / 2), w, h, C(col));
  }
  function ink(c) {
    return pack(20 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.18 | 0, 28 + ((c >> 16) & 255) * 0.22 | 0);
  }
  // 画素の集まりを輪郭つきで重ねる。ol: 輪郭色（0なら輪郭なし）
  function composite(src, stride, sx0, sy0, w, h, dx, dy, ol) {
    const oc = ol ? C(ol) : 0;
    const xa = Math.max(0, dx - 1), xb = Math.min(size - 1, dx + w), ya = Math.max(0, dy - 1), yb = Math.min(size - 1, dy + h);
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const ly = Y - dy, row = (sy0 + ly) * stride + sx0;
      for (let X = xa; X <= xb; X++) {
        const lx = X - dx, inx = lx >= 0 && lx < w, iny = ly >= 0 && ly < h;
        const i = Y * size + X;
        const c = inx && iny ? src[row + lx] : 0;
        if (c) { T[i] = c; continue; }
        if (ol === 0 || !T[i]) continue;
        const near = (iny && ((lx > 0 && lx <= w && src[row + lx - 1]) || (lx >= -1 && lx < w - 1 && src[row + lx + 1]))) ||
          (inx && ((ly > 0 && ly <= h && src[row + lx - stride]) || (ly >= -1 && ly < h - 1 && src[row + lx + stride])));
        if (near) T[i] = oc || ink(near);
      }
    }
  }
  function part(fn, ol) {
    const pt = T, pb = TB;
    T = lay; TB = lbox;
    lbox.x0 = lbox.y0 = size; lbox.x1 = lbox.y1 = -1;
    fn();
    T = pt; TB = pb;
    if (lbox.x1 < 0) return;
    const x = lbox.x0, y = lbox.y0, w = lbox.x1 - x + 1, h = lbox.y1 - y + 1;
    composite(lay, size, x, y, w, h, x, y, ol);
    for (let j = y; j < y + h; j++) lay.fill(0, j * size + x, j * size + x + w);
  }
  // 動かない（平行移動だけの）部品は最初に一度だけ描いて使い回す
  function bake(fn) {
    const pt = T, pb = TB, buf = new Uint32Array(AREA), b = box();
    T = buf; TB = b;
    fn();
    T = pt; TB = pb;
    const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(buf.subarray((b.y0 + j) * size + b.x0, (b.y0 + j) * size + b.x0 + w), j * w);
    return { d: d, x: b.x0, y: b.y0, w: w, h: h };
  }
  // dx,dy は設計座標のずれ
  function stamp(s, dx, dy, ol) {
    composite(s.d, s.w, 0, 0, s.w, s.h, s.x + Math.round((dx || 0) * Z), s.y + Math.round((dy || 0) * Z), ol);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    post.push([Math.round((x + 0.5) * Z - w / 2), Math.round((y + 0.5) * Z - w / 2), w, C(c)]);
  }
  function spark(x, y, r, c, c2) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round((r + 0.4) * Z);
    const a = C(c), b = C(c2 || c);
    post.push([X - 1, Y - 1, 3, a]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? b : a;
      for (const [px, py] of [[X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]]) post.push([px, py, 1, col]);
    }
    for (let k = 2; k <= n * 0.4; k++) for (const [px, py] of [[X - k, Y - k], [X + k, Y - k], [X - k, Y + k], [X + k, Y + k]]) post.push([px, py, 1, b]);
  }
  function begin() {
    main.fill(0);
    post.length = 0;
    T = main; TB = mbox;
    mbox.x0 = mbox.y0 = size; mbox.x1 = mbox.y1 = -1;
  }
  function flush() {
    out.fill(0);
    const xa = Math.max(1, mbox.x0 - 1), xb = Math.min(size - 2, mbox.x1 + 1);
    const ya = Math.max(1, mbox.y0 - 1), yb = Math.min(size - 2, mbox.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - size] || main[i - 1] || main[i + 1] || main[i + size];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let y = Math.max(1, q[1]); y < Math.min(size - 1, q[1] + q[2]); y++) {
        for (let x = Math.max(1, q[0]); x < Math.min(size - 1, q[0] + q[2]); x++) out[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const POLE = ramp(["#3f1c12", "#6a3018", "#964a22", "#c46c30", "#eb9a4c"], 20);
  const IRON = ramp(["#333a54", "#545f80", "#7f8cac", "#b4c2da", "#e8f2ff"], 20);
  const TAS = ramp(["#6e0f1e", "#a3162a", "#d82c30", "#ff5a48", "#ff8d69"], 18);
  const BRASS = ramp(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], 14);
  const D = Math.SQRT1_2;
  function scene(f) {
    const q = f % 24;
    const d = [3, 3, 3, 3, 3, 2.5, 2, 1.5, 1, 0.5, 0, -0.5, -1, -1.5, -2, -2.5, -3, -3, -3, -3, -2, 0, 1.5, 2.5][q];
    const P = (u, v) => [14 + (u + d) * D + v * D, 58 - (u + d) * D + v * D];
    const sg = (a, b, r0, r1, c, o) => seg(a[0], a[1], b[0], b[1], r0, r1, c, o);
    part(() => {
      sg(P(-2, 0), P(43, 0), 2.3, 2.3, POLE, { t: TX.wood });
      for (const u of [1, 13, 16, 19]) {
        sg(P(u, -2), P(u + 1, 2), 1, 1, BRASS);
        const a = P(u + 1.4, -2), b = P(u + 2.4, 2); line(a[0], a[1], b[0], b[1], "#3f1c12", 1);
      }
      for (let u = 24; u < 34; u += 2.2) { const a = P(u, -2), b = P(u + 1.6, 2); line(a[0], a[1], b[0], b[1], "#6a3018", 1); }
    });
    part(() => {
      sg(P(-3, 0), P(0.4, 0), 3, 3, IRON, { t: TX.metal });
      const c = P(-1.3, -0.8); dot(c[0], c[1], "#e8f2ff", 3, 3);
    });
    part(() => {
      const pts = [P(61, -11), P(51, -11), P(47, -9.6), P(44.5, -6.5), P(43, 0), P(44.5, 6.5), P(47, 9.6), P(51, 11), P(61, 11)];
      for (let i = 0; i < pts.length - 1; i++) sg(pts[i], pts[i + 1], 2.2, 2.2, IRON, { t: TX.metal });
      sg(P(61, -11), P(65.5, -10), 2.2, 0.4, IRON);
      sg(P(61, 11), P(65.5, 10), 2.2, 0.4, IRON);
      for (const [u, v, du, dv] of [[53, -12, -3, -4], [53, 12, -3, 4], [59, -12, -2, -3], [59, 12, -2, 3]]) {
        sg(P(u, v), P(u + du, v + dv), 1.3, 0.2, IRON, { k: 0.1 });
      }
      sg(P(36, 0), P(44, 0), 3.2, 3.2, IRON, { t: TX.metal });
      for (const u of [37.5, 41.5]) {
        const a = P(u, -3), b = P(u, 3); line(a[0], a[1], b[0], b[1], "#333a54", 2);
        const c = P(u + 1, -3), e = P(u + 1, 3); line(c[0], c[1], e[0], e[1], "#b4c2da", 1);
      }
      for (const [u, v] of [[51, -11], [58, -11], [51, 11], [58, 11], [39.5, -0.5]]) {
        const c = P(u, v);
        dot(c[0], c[1], "#333a54", 3, 3); dot(c[0] - 0.3, c[1] - 0.3, "#e8f2ff", 1, 1);
      }
      const a = P(52, -12.2), b = P(60, -12.2); line(a[0], a[1], b[0], b[1], "#f4faff", 1);
    });
    const fast = q >= 20 || q < 5;
    part(() => {
      for (let i = 0; i < 4; i++) {
        const w = Math.sin(f * TAU / 8 + i * 1.7) * (fast ? 1.4 : 2.4);
        const a = P(38, 1 + i * 0.5), b = P(29 - i, 6 + i * 2 + w), c = P((fast ? 17 : 26) + i * 2, (fast ? 5 : 13) + i * 2 - w);
        curve(a, b, c, 1.7, 0.55, TAS, { k: i % 2 ? 0.06 : -0.05, t: TX.fur });
        curve(a, [b[0] + 1, b[1] - 0.6], [c[0] + 1.6, c[1] - 1], 0.35, 0.1, TAS, { k: 0.3 });
        curve(a, [b[0] - 0.8, b[1] + 0.8], [c[0] - 0.8, c[1] + 1.8], 0.3, 0.1, TAS, { k: -0.12 });
      }
    });
    part(() => {
      const c = P(38, 1); ell(c[0], c[1], 3.2, 3.2, BRASS);
      for (let i = 0; i < 6; i++) dot(c[0] + Math.cos(i * TAU / 6) * 1.9, c[1] + Math.sin(i * TAU / 6) * 1.9, "#8a5412", 2, 2);
      dot(c[0] - 1, c[1] - 1, "#fffbe0", 3, 3);
    });
    if (q < 7) {
      const t = P(q < 4 ? 63 : 56, q < 4 ? -10 : 11), m = P(46, -7);
      spark(t[0], t[1], [2, 3, 3, 2, 2, 1, 1][q], "#ffffff", "#9fe0ff");
      if (q < 4) spark(m[0], m[1], 1, "#ffffff");
    }
    if (q >= 22 || q < 3) {
      for (const [u, v] of [[14, -7], [24, -9], [4, -6]]) {
        const a = P(u, v), b = P(u - 7, v);
        for (let k = 0; k < 14; k++) glint(a[0] + (b[0] - a[0]) * k / 14, a[1] + (b[1] - a[1]) * k / 14, k < 6 ? "#e8f2ff" : "#98a8c8", k < 9 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sasumata_hi;
}
]);
