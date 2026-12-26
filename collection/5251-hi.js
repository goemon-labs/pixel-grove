window.pixelBatch("5251-hi",[
function(){
const dala_horse_hi = (() => {
  // 赤い木彫りの馬飾り　12fps・48コマ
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

  const RED = M("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffb09a", "wood");
  const REDD = M("2c0410 520a18 7c1020 a3162a c4202c", "wood");
  const CREAM = M("8a6248 c49a76 eccca4 fff0d4 fffdf6", "cloth");
  const BLUE = M("14224f 2a50a8 3b7ddd 63aef5 b4e0ff", "paper");
  const GREEN = M("103820 23753a 3aa845 74cf4e c4f07a", "paper");
  const WHT = M("8a8ea8 c8cee0 f4f6ff ffffff");
  const GOLD = M("6a3c0c b4761a e8ac2c ffd456 fff6b0", "metal");
  const K = M("150c18 251728 4a3450");
  const K0 = hex("#251728"), Y1 = hex("#ffd456"), Y2 = hex("#fff09a"), CG = hex("#fff0d4"), BL = hex("#63aef5"), GR = hex("#74cf4e");
  const back = part(() => {
    poly([[20, 40], [28, 40], [27, 57.5], [21, 57.5]], REDD, 0.55, 0.3, 1.6);
    poly([[42, 40], [50, 40], [49, 57.5], [43, 57.5]], REDD, 0.55, 0.3, 1.6);
  });
  const body = part(() => {
    ell(30, 37, 20, 11.8, RED, 0.04);
    poly([[10, 34], [20, 34], [20.5, 44], [16, 62.5], [9, 62.5], [11, 46]], RED, 0.6, 0.3, 2);
    poly([[36, 36], [50, 34], [52.5, 46], [50, 62.5], [43, 62.5], [41, 46]], RED, 0.58, 0.34, 2);
    poly([[10, 37], [13, 31], [18, 28.5], [24, 28], [18, 40]], RED, 0.66, 0.2, 1.6);
    for (const [x, y] of [[13, 36], [12, 56], [46, 56], [48, 41]]) {
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6;
        ell(x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, 0.9, 0.9, k % 2 ? GREEN : WHT, 0.15);
      }
      ell(x, y, 0.9, 0.9, GOLD, 0.2);
    }
    for (const [x, w] of [[9.5, 6.8], [43.2, 6.8]]) {
      box(x, 58.6, w, 1.8, 0.5, GOLD);
      line(x, 61, x + w - 1, 61, hex("#6e0f1e"), 1);
    }
  });
  const head = part(() => {
    poly([[34, 32], [37, 20], [41, 13], [45, 9.5], [52, 10], [57, 14], [62.5, 20], [62.5, 24.5], [59, 28], [55, 26], [51, 22], [51.5, 30], [52.5, 35], [50, 41], [40, 41]], RED, 0.66, 0.34, 2.6);
    poly([[42.5, 12], [43.8, 4], [49.5, 11]], RED, 0.68, 0.3, 1);
    line(44.5, 7, 46.5, 10.5, hex("#6e0f1e"), 2);
    const mane = [BLUE, WHT, GREEN];
    for (let i = 0; i < 6; i++) {
      const x = 42 - i * 1.6, y = 12 + i * 3.6;
      cap(x, y, x + 3.8, y + 1.7, 1.5, 1, mane[i % 3], 0.08);
    }
    cap(54, 15, 58.4, 25.4, 0.9, 0.9, GOLD);
    cap(54, 16, 45.5, 29, 0.7, 0.7, GOLD);
    ell(58.3, 25, 1.4, 1.4, GOLD, 0.2);
    ell(51, 16.5, 2.8, 2.8, WHT, 0.12);
    ell(51.5, 16.7, 1.5, 1.7, K);
    dot(51, 16, WHITE, 2);
    ell(60, 23.5, 0.7, 1, K);
    line(57, 27, 61.5, 25.5, hex("#6e0f1e"), 1);
    for (const [x, y] of [[44, 24], [46.5, 27], [45, 33]]) { dot(x, y, WHITE, 2); dot(x + 1, y + 1, BL, 2); dot(x - 1, y + 1, GR, 2); }
  });
  const saddle = part(() => {
    poly([[19.6, 26.6], [40.4, 26.6], [39.5, 40], [35, 43.6], [30, 40.6], [25, 43.6], [20.5, 40]], CREAM, 0.72, 0.3, 1.4);
    box(19.6, 26.6, 21.8, 3.6, 1, BLUE);
    for (let x = 21.5; x < 40; x += 2.6) ell(x, 28, 0.7, 0.7, WHT, 0.2);
    for (let x = 21; x < 40; x += 1.6) dot(x, 30.6, Y1, 1);
    for (const [a, b] of [[[21, 39.4], [25, 42.4]], [[25, 42.4], [30, 39.4]], [[30, 39.4], [35, 42.4]], [[35, 42.4], [38.8, 39.4]]]) line(a[0], a[1], b[0], b[1], hex("#d02432"), 1);
  });
  const flowers = [[30, 35, RED], [23, 34, BLUE], [37, 34, GREEN]].map(([x, y, m]) => [false, true].map(on => part(() => {
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - Math.PI / 2;
      ell(x + Math.cos(a) * 2, y + Math.sin(a) * 2, 1.55, 1.55, m, on ? 0.34 : 0);
    }
    ell(x, y, 1.3, 1.3, on ? WHT : GOLD, on ? 0.2 : 0);
    dot(x, y, on ? Y1 : K0, on ? 2 : 1);
  })));
  const leaves = part(() => {
    cap(25.5, 39.5, 28.5, 37.8, 1.2, 0.3, GREEN);
    cap(34.5, 39.5, 31.5, 37.8, 1.2, 0.3, GREEN);
  });

  function scene(f) {
    const tilt = 0.07 * Math.sin(f * TAU / N), k = Math.floor(f / 8) % 3;
    blit(back);
    blit(body);
    warp(head, tilt, 44, 36);
    blit(saddle);
    blit(leaves);
    flowers.forEach((s, i) => blit(s[i === k ? 1 : 0]));
    const spot = [[30, 31], [23, 30], [37, 30]][k];
    if (f % 8 < 5) spark(spot[0] + 1.5, spot[1], f % 8 === 2 ? 3 : 2, Y2);
    dot(33, 44, CG, 1); dot(27, 46, CG, 1);
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dala_horse_hi;
},
function(){
const dogu_figure_hi = (() => {
  // 遮光器の土偶　12fps・48コマ
  const Z = 2.22, CY = 34;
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

  const CLAY = M("2e130f 5a2c22 8a4a30 b46c42 d4915a eeb97c ffdcaa", "clay");
  const CLAYD = M("231010 4c241c 743c28 9c5c38 bc7c4c", "clay");
  const GOLD = M("8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const C0 = hex("#4a2018"), C3 = hex("#d4915a"), C4 = hex("#f4c890"), HL = hex("#ffe8b8"), K = hex("#251728");
  const legs = part(() => {
    ell(25, 52, 7.6, 9.2, CLAY); ell(43, 52, 7.6, 9.2, CLAY);
    ell(24, 60.3, 5.8, 3, CLAY); ell(44, 60.3, 5.8, 3, CLAY);
    for (const x of [20.5, 23, 41, 43.5, 46]) line(x, 60, x, 62.5, C0, 1);
  });
  const arms = part(() => {
    ell(14, 38, 5.6, 8.2, CLAY); ell(54, 38, 5.6, 8.2, CLAY);
    ell(12, 45.2, 3.7, 3.1, CLAY); ell(56, 45.2, 3.7, 3.1, CLAY);
    for (let k = -1; k <= 1; k++) { line(12 + k * 1.6, 46, 12 + k * 1.6, 48, C0, 1); line(56 + k * 1.6, 46, 56 + k * 1.6, 48, C0, 1); }
  });
  const torso = part(() => {
    poly([[18, 31], [50, 31], [43.5, 42], [42.5, 45], [48.5, 52.5], [19.5, 52.5], [25.5, 45], [24.5, 42]], CLAY, 0.6, 0.38, 3);
    ell(29, 36, 4, 3.6, CLAY, 0.02); ell(39, 36, 4, 3.6, CLAY, 0.02);
  });
  const shoulders = part(() => { ell(19, 33, 7.8, 5.7, CLAY, 0.03); ell(49, 33, 7.8, 5.7, CLAY, -0.03); });
  const crown = part(() => {
    ell(34, 8, 5.7, 4.7, CLAY);
    ell(27, 11, 3.7, 3.7, CLAY); ell(41, 11, 3.7, 3.7, CLAY);
    box(24.5, 10, 20, 5.4, 1.4, CLAY);
    for (let x = 26; x <= 43; x += 2.4) ell(x, 12, 0.9, 0.9, CLAY, 0.18);
    line(25, 14, 43, 14, C0, 1);
    for (const [x, y] of [[34, 6.5], [32.6, 8], [35.4, 8], [34, 9.5]]) ell(x, y, 0.9, 0.9, CLAYD, -0.2);
    for (const x of [27, 41]) { dot(x, 9.6, C0, 2); dot(x, 8, C4, 1); }
  });
  const head = part(() => { ell(34, 22, 17.3, 11.3, CLAY); });
  const goggles = part(() => {
    ell(25.5, 22, 8.2, 7.2, CLAY, 0.14); ell(42.5, 22, 8.2, 7.2, CLAY, 0.08);
  });
  const eyes = [0, 1, 2].map(glow => part(() => {
    const slit = hex(["#c0741c", "#ffc23a", "#fff6b0"][glow]);
    for (const x of [25.5, 42.5]) {
      ell(x, 22, 6.2, 5.2, CLAYD, -0.12);
      ell(x, 21.8, 5.2, 4.1, CLAY, 0.04);
      line(x - 5.6, 22.1, x + 5.6, 22.1, K, 2);
      line(x - 4.6, 23.2, x + 4.6, 23.2, slit, 2);
      line(x - 4.4, 20.9, x + 4.4, 20.9, glow === 2 ? hex("#ffcb3d") : C0, 1);
      for (let a = 0; a < 9; a++) dot(x - 6 + a * 1.5, 22 + Math.sin(a / 8 * Math.PI) * 5.8, C0, 1);
    }
  }));
  const face = part(() => {
    ell(34, 26.6, 2, 1.3, CLAY, 0.2);
    ell(34, 29.8, 2.2, 1.5, CLAYD, -0.3);
    dot(34, 29.9, K, 2);
  });
  const rows = [
    [[29, 35], [31, 36], [33, 37], [35, 37], [37, 36], [39, 35]],
    [[34, 40], [34, 42], [34, 44], [31, 40], [37, 40]],
    [[25, 48], [28, 47], [31, 47], [34, 47], [37, 47], [40, 47], [43, 48]],
    [[16, 32], [19, 30], [22, 32], [19, 35], [49, 30], [46, 32], [52, 32], [49, 35], [22, 52], [25, 54], [46, 52], [43, 54]]
  ];
  const cords = [0, 1, 2, 3].map(wave => part(() => {
    rows.forEach((r, k) => {
      for (const [x, y] of r) {
        const on = k === wave;
        dot(x - 0.4, y - 0.3, on ? HL : C0, 2);
        dot(x + 0.4, y + 0.3, on ? HL : C0, 2);
        dot(x, y + 1.3, on ? C4 : C3, 2);
      }
    });
  }, true));

  function scene(f) {
    const ph = f * TAU / N;
    const glow = Math.sin(ph * 2) > 0.3 ? 2 : Math.sin(ph * 2) > -0.4 ? 1 : 0;
    const bob = Math.sin(ph) > 0.5 ? -0.8 : 0;
    for (const s of [legs, arms, torso, shoulders, crown, head, goggles, eyes[glow], face, cords[Math.floor(f / 6) % 4]]) blit(s, 0, bob);
    if (glow === 2) {
      spark(21, 23 + bob, 2.2, hex("#ffcb3d"));
      spark(47, 23 + bob, 2.2, hex("#ffcb3d"));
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
return dogu_figure_hi;
},
function(){
const harmonium_hi = (() => {
  // 手漕ぎふいごのハルモニウム　12fps・48コマ
  const Z = 2.24, CY = 33;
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

  const WOOD = M("24100c 4a2318 733828 9c5230 c47a3e e6a65c ffd090", "wood");
  const WOODD = M("1c0c0a 3a1a12 562818 733828 8e482c", "wood");
  const IVORY = M("8a7458 c4ac8c eadcbc fff4dc fffdf4", "gloss");
  const EBON = M("0c0810 201828 3c3048 6a5c7c", "gloss");
  const CLOTH = M("2a0c14 5c1f2c 862e3a a8434a d0686a", "cloth");
  const GOLD = M("6a3c0c b4761a e8ac2c ffd456 fff6b0", "metal");
  const SKIN = M("6a3428 a75b45 d98a62 f4b184 ffd2a8 ffe8cc");
  const BLUE = M("101c48 1c2f6b 2a50a8 3b7ddd 63aef5", "cloth");
  const G1 = hex("#ffcb3d"), G2 = hex("#63aef5"), DK = hex("#251728"), SH = hex("#a75b45");
  const bodyBox = part(() => {
    box(7, 28, 54, 29.5, 2.2, WOOD, 0.58, 0.3, 1.8);
    box(9, 43.6, 50, 1.4, 0.3, GOLD);
    box(13, 46, 42, 8.4, 2, WOODD, 0.36, 0.2, 1.4);
    for (let x = 17; x < 52; x += 7) {
      ell(x, 49.6, 2.2, 2.2, GOLD, -0.08);
      ell(x, 49.6, 1, 1, WOODD, -0.2);
      dot(x, 52.2, G1, 2);
      dot(x + 3.5, 48, G1, 2); dot(x + 3.5, 52, hex("#8a5412"), 2);
    }
    for (const [x, y] of [[9.3, 30], [57.7, 30], [9.3, 55], [57.7, 55]]) ell(x, y, 1.1, 1.1, GOLD, 0.1);
  });
  const feet = part(() => { box(9, 57.6, 8, 4.8, 1, WOODD); box(51, 57.6, 8, 4.8, 1, WOODD); });
  const keys = [];
  for (let k = 0; k < 8; k++) {
    keys.push([0, 1].map(press => part(() => {
      box(11, 31, 46, 11.2, 0.6, IVORY, 0.76, 0.14, 0.9);
      for (let i = 0; i < 9; i++) {
        const x = 10.5 + i * 5.1;
        if (i === k && press) {
          box(x + 0.5, 31, 5, 2.4, 0, WOODD, 0.2, 0, 0);
          box(x + 0.5, 33, 5, 9.2, 0.6, IVORY, 0.52, 0.1, 0.6);
        } else if (i < 9) box(x + 0.7, 40.2, 4.4, 1.8, 0.4, IVORY, 0.6, 0.1, 0.4);
        if (i) line(x + 0.3, 31, x + 0.3, 41.6, hex("#8a7458"), 1);
      }
      for (let i = 0; i < 8; i++) {
        if (i === 2 || i === 6) continue;
        box(14.1 + i * 5.1, 31, 3.2, 6.6, 0.6, EBON, 0.3, 0.3, 0.8);
        line(15.1 + i * 5.1, 31.5, 15.1 + i * 5.1, 35, hex("#8a7ca0"), 1);
      }
    })));
  }
  const bellows = open => memo("b" + open, () => {
    const top = 22 - open;
    for (let i = 0; i < 5; i++) {
      const a = i / 5, b = (i + 1) / 5, e = 27 + (top + 2 - 27);
      poly([[10, 27 + 2 * a], [56, e + (29 - e) * a], [56, e + (29 - e) * b], [10, 27 + 2 * b]], CLOTH, i % 2 ? 0.34 : 0.66, 0.16, 0);
    }
    line(55, top + 3, 55, 28, hex("#d0686a"), 1);
  });
  const lid = open => memo("l" + open, () => {
    const top = 22 - open;
    cap(10, 26, 57, top, 2.3, 2.3, WOOD);
    cap(12, 25.6, 55, top - 0.4, 0.5, 0.5, GOLD);
    ell(10.5, 26.2, 1.3, 1.3, GOLD);
  });
  const pump = part(() => {
    cap(52, 23, 58, 22, 2.6, 2.6, SKIN);
    cap(58, 22, 62, 22, 3.2, 3.2, BLUE);
    ell(50, 24, 4.7, 3.3, SKIN);
    cap(47, 24, 45, 27, 1.4, 1.1, SKIN);
    line(46.5, 23, 50, 22.4, SH, 1); line(46.8, 24.8, 50, 24.4, SH, 1);
    line(57.8, 19.4, 57.8, 24.6, G1, 1);
  });
  const hand = part(() => {
    cap(26, 45, 29, 54, 3.5, 3.7, SKIN);
    cap(29, 54, 31, 60, 4.2, 4.2, BLUE);
    ell(26, 43.2, 5.2, 3.8, SKIN);
    for (let k = -1; k <= 2; k++) {
      cap(23 + k * 2.6, 42, 22 + k * 2.6, 37 + (k === -1 ? 0 : 1), 1.25, 1.05, SKIN, 0.04);
      dot(22 + k * 2.6, 37 + (k === -1 ? 0 : 1), hex("#ffe8cc"), 2);
    }
    line(25.5, 53, 32.5, 51.6, G1, 1);
  });
  const note = [G1, G2].map(c => part(() => {
    ell(11, 16.4, 1.7, 1.3, M(c === G1 ? "cf8d1e ffcb3d fff09a" : "2a50a8 63aef5 b4e0ff"));
    line(12.4, 16, 12.4, 11.5, c, 2);
    line(12.4, 11.5, 14.6, 13.6, c, 2);
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const open = Math.round(5 + 4 * Math.sin(ph * 2));
    const key = [0, 1, 2, 4, 3, 5, 4, 2][Math.floor(f / 6) % 8];
    const press = f % 6 < 4 ? 1 : 0;
    blit(bellows(open));
    blit(lid(open));
    blit(bodyBox);
    blit(feet);
    blit(keys[press ? key + 2 : 0][press]);
    const top = 22 - open;
    blit(pump, 0, 26 - (25 - top) * (44 / 47) - 25);
    blit(hand, key * 5, press);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      blit(note[k], k * 9 + Math.sin(t * TAU) * 2, 1 - t * 8);
    }
    dot(33, 57.5, DK, 1);
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return harmonium_hi;
},
function(){
const ney_flute_hi = (() => {
  // 葦笛ネイ　12fps・48コマ
  const Z = 2.24, CY = 34;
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

  const REED = M("32200e 6a4520 9a6c30 c89848 e8c270 fbe6a4 fffbd8", "woodv");
  const NODE = M("2c1a08 4c3014 6a4520 9a6c30 c89848");
  const HOLE = M("0c0808 1c1210 3a2414");
  const MOUTH = M("120c18 241a2e 4a3a50 7a6478 b8a4b4", "gloss");
  const GLOW = M("cf8d1e ffcb3d fff09a fffbe0");
  const BREATH = hex("#c4dcf4"), G = hex("#ffcb3d");
  const at = t => [46 - 32 * t, 14 + 41 * t];
  const flute = part(() => {
    const a = at(0), b = at(1);
    cap(a[0], a[1], b[0], b[1], 4.4, 5.1, REED);
    for (let k = -2; k <= 2; k += 2) {
      line(a[0] + k * 0.7, a[1] + k * 0.55 + 3, b[0] + k * 0.75 + 0.8, b[1] + k * 0.55 - 2, k === -2 ? hex("#fbe6a4") : hex("#9a6c30"), 1);
    }
    for (const t of [0.4, 0.54, 0.69, 0.84]) {
      const q = at(t);
      ell(q[0] + 0.4, q[1] + 0.4, 1.9, 1.9, REED, -0.22);
      ell(q[0] + 0.6, q[1] + 0.6, 1.4, 1.4, HOLE);
      dot(q[0] + 1.1, q[1] + 2, hex("#fbe6a4"), 2);
    }
  });
  const mouth = part(() => {
    const a = at(-0.05), b = at(0.045);
    cap(a[0], a[1], b[0], b[1], 4.5, 4.9, MOUTH);
    ell(a[0] + 0.6, a[1] - 0.8, 2.6, 1.7, HOLE);
  });
  const nodes = [0.17, 0.32, 0.47, 0.62, 0.77, 0.92].map(t => [NODE, GLOW].map((m, on) => part(() => {
    const q = at(t), r = 4.7 + t * 0.6, nx = r * 0.79, ny = r * 0.62;
    cap(q[0] - nx, q[1] - ny, q[0] + nx, q[1] + ny, 1.2, 1.2, m, on ? 0.2 : 0);
    line(q[0] - nx + 0.8, q[1] - ny + 1.8, q[0] + nx - 1.2, q[1] + ny + 0.8, on ? G : hex("#fbe6a4"), 1);
  })));

  function scene(f) {
    const ph = f * TAU / N, bob = Math.sin(ph);
    blit(flute, 0, bob);
    blit(mouth, 0, bob);
    const on = Math.floor(f / 8) % 6;
    nodes.forEach((s, i) => blit(s[i === on ? 1 : 0], 0, bob));
    const q = at([0.17, 0.32, 0.47, 0.62, 0.77, 0.92][on]);
    spark(q[0] - 4, q[1] - 2 + bob, f % 8 > 2 && f % 8 < 6 ? 2.8 : 1.3, G);
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 16) % 48) / 48;
      const x = 62 - t * 10, y = 4 + k * 4 + t * (8 - k * 3) + bob;
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        dot(x + u * 4.4, y - u * 2 + Math.sin(u * 4 + ph * 2) * 0.5, u < 0.4 ? WHITE : BREATH, u > 0.15 && u < 0.6 ? 2 : 1);
      }
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const col = hex(["#63aef5", "#c98cf0", "#74cf4e"][k]), hi = hex(["#b4e0ff", "#ecd0ff", "#c4f07a"][k]);
      const n = 24 + Math.round(t * 36);
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) - 0.5;
        const x = 22 + t * 30 + u * 8 + Math.sin(u * TAU * 1.5 + ph * 2) * 2;
        const y = 56 - t * 14 + u * 10 + k;
        dot(x, y, col, Math.abs(u) < 0.32 ? 2 : 1);
        if (Math.abs(u) < 0.2) dot(x - 0.3, y - 0.3, hi, 1);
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
return ney_flute_hi;
},
function(){
const autoharp_hi = (() => {
  // 和音ボタンのオートハープ　12fps・48コマ
  const Z = 2.28, CY = 34.5;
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

  const TOP = M("5a2a14 8a4a24 b87034 d89848 eebc68 ffdc94", "woodv");
  const RIM = M("2a1208 4a2318 733828 9c5230 c47a3e", "wood");
  const PIN = M("3c3a52 8a8ea8 dce4f2 ffffff", "metal");
  const BRIDGE = M("140c18 2a1c2c 4a3848 7c6478", "gloss");
  const BAR = M("180e20 2c1c34 4c385a 6e5880 a08cb4", "gloss");
  const BARD = M("100818 1c1024 34203c 50385a", "gloss");
  const BTN = M("8a6248 d4ae86 fff0d4 fffaf0");
  const BTNON = M("b4761a ffcb3d fff09a ffffff");
  const GOLD = M("6a3c0c b4761a e8ac2c ffd456 fff6b0", "metal");
  const HOLE = M("140a0e 2a141a 4a2c30");
  const SKIN = M("6a3428 a75b45 d98a62 f4b184 ffd2a8 ffe8cc");
  const PICKM = M("6e0f1e d02432 ff5a48 ff9a8a");
  const BLUE = M("101c48 1c2f6b 2a50a8 3b7ddd 63aef5", "cloth");
  const bodyS = part(() => {
    const shape = [[8.5, 7.5], [37.5, 7.5], [61.5, 54], [61.5, 61.5], [6.5, 61.5], [6.5, 7.5]];
    poly(shape, RIM, 0.6, 0.3, 1.6);
    poly([[9.5, 10], [36.3, 10], [59.2, 54.4], [59.2, 59], [9.5, 59]], TOP, 0.62, 0.28, 1);
    line(10.5, 11, 10.5, 58, hex("#ffdc94"), 1);
    box(10, 11, 5.2, 47, 0.8, RIM, 0.56, 0.2, 1);
    for (let y = 14; y < 57; y += 4) ell(12.6, y, 1.4, 1.4, PIN);
    cap(38, 12, 57, 52, 2.1, 2.1, BRIDGE);
    for (let t = 0.05; t < 1; t += 0.1) dot(38 + 19 * t, 12 + 40 * t, hex("#dce4f2"), 2);
    ell(43, 49, 6.4, 6.4, GOLD);
    ell(43, 49, 5, 5, HOLE);
    for (let a = 0; a < 16; a++) dot(43 + Math.cos(a * TAU / 16) * 7.6, 49 + Math.sin(a * TAU / 16) * 7.6, a % 2 ? hex("#733828") : hex("#fff0d4"), 2);
  });
  const barS = [];
  for (let k = 0; k < 4; k++) {
    barS.push([0, 1].map(d => part(() => {
      const x = 17 + k * 5, lo = 12 + d * 2, hi = 49 + d * 2;
      box(x, lo, 4.2, hi - lo, 1.2, d ? BARD : BAR, d ? 0.5 : 0.62, 0.3, 1.2);
      for (let j = 0; j < 4; j++) ell(x + 1.6, lo + 4.6 + j * 9, 1.5, 1.9, d && j === 1 ? BTNON : BTN, 0.05);
    })));
  }
  const pickS = part(() => {
    poly([[39.5, 30], [46.5, 26.5], [46.5, 34]], PICKM, 0.66, 0.3, 1);
    cap(51, 32, 58, 34, 3.1, 3.1, SKIN);
    cap(58, 34, 62, 35, 3.5, 3.5, BLUE);
    ell(49, 31, 4.8, 4, SKIN);
    cap(46.5, 29, 43, 30, 1.6, 1.2, SKIN);
    line(46.5, 32.5, 50, 33, hex("#a75b45"), 1);
    line(47, 34, 50, 34.6, hex("#a75b45"), 1);
  });
  const RAIN = ["#ff5a5a", "#ff9c32", "#ffe04a", "#6ede5a", "#4ad8e8", "#5a8cff", "#c06cf0"].map(hex);
  const STR = hex("#e8ecf6"), STRD = hex("#733828");

  function scene(f) {
    const step = f % 24;
    const bar = Math.floor(f / 24) % 2 ? 3 : 1;
    const down = step < 18 ? 1 : 0;
    const pickY = step < 14 ? 12 + step * 3 : 51 - (step - 14) * 3.9;
    blit(bodyS);
    for (let i = 0; i < 10; i++) {
      const y = 14 + i * 4, x1 = 37 + (y - 10) * 0.48;
      const passed = step < 14 ? pickY - y : 24;
      const ring = passed >= 0 && step < 22 && passed < 34;
      const col = ring ? RAIN[(i + Math.floor(f / 2)) % 7] : STR;
      const n = Math.ceil((x1 - 15) * Z);
      for (let j = 0; j <= n; j++) {
        const u = j / n, x = 15 + (x1 - 15) * u;
        const w = ring ? Math.sin(u * Math.PI) * Math.sin(x * 0.9 + f * 2.4) * 0.8 : 0;
        dot(x, y + w, col, 1);
        dot(x, y + w + 0.45, ring ? col : STRD, 1);
      }
    }
    for (let k = 0; k < 4; k++) blit(barS[k][k === bar && down ? 1 : 0]);
    blit(pickS, 0, pickY - 31);
    if (step < 14) spark(38, pickY, step % 3 === 0 ? 3 : 2, RAIN[step % 7]);
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return autoharp_hi;
},
function(){
const toy_doctor_kit_hi = (() => {
  // お医者さんごっこセット　12fps・48コマ
  const Z = 2.24, CY = 33;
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

  const WH = M("5e6888 a9b4cc dce4f2 f4f8ff ffffff", "gloss");
  const LINING = M("2a5a8c 4a86bc 8fc4ee c4e4fc", "cloth");
  const RED = M("4a0814 8c1224 d02432 ec3d3c ff7a62 ffc0b0", "gloss");
  const BLUE = M("101c48 1c2f6b 2a50a8 3b7ddd 63aef5 b4e0ff", "gloss");
  const GREEN = M("103820 23753a 3aa845 74cf4e c4f07a", "gloss");
  const PINK = M("7c2c50 c05a80 ff9cc0 ffc4da ffeef6", "gloss");
  const GOLD = M("6a3c0c b4761a e8ac2c ffd456 fff6b0", "metal");
  const GRAY = M("3c3a52 5e5e7c 8a8ea8 b9c0d4 e8ecf6", "metal");
  const G = hex("#ffcb3d"), B = hex("#63aef5");
  const lid = y => memo("l" + y, () => {
    poly([[14, y], [54, y], [59.5, 37.5], [8.5, 37.5]], WH, 0.72, 0.24, 2);
    poly([[16, y + 3], [52, y + 3], [55, 35], [13, 35]], LINING, 0.52, 0.22, 1);
    for (let x = 18; x <= 50; x += 4) dot(x, y + 4.6, hex("#dce4f2"), 2);
    box(27, y - 3, 14, 4.4, 1.6, RED);
  });
  const steth = part(() => {
    const Y = 30;
    const p = [[13, -2], [14, 7], [17, 10.2], [20, 11], [23.5, 9.5], [26, 6], [26, -2]];
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], Y + p[i - 1][1], p[i][0], Y + p[i][1], 1.8, 1.8, BLUE);
    cap(20, Y + 11, 29, Y + 14, 1.8, 1.8, BLUE);
    ell(13, Y - 3, 2.8, 2.8, RED); ell(26, Y - 3, 2.8, 2.8, RED);
    ell(30, Y + 13, 5.8, 5.8, GOLD);
    ell(30, Y + 13, 3.8, 3.8, GOLD, -0.22);
    ell(30, Y + 13, 3, 3, GRAY, 0.1);
    dot(29, Y + 12, WHITE, 2);
  });
  const syringe = part(() => {
    const y = 30;
    cap(46, y - 6, 46, y - 2, 1.6, 1.6, GREEN);
    box(42, y - 8, 9, 3.4, 1.2, GREEN);
    box(42, y - 2, 9, 15, 2.6, PINK);
    box(40, y - 2.4, 13, 3.4, 1, GOLD);
    box(44, y + 13, 5, 4, 1, GOLD);
    cap(46, y + 17, 46, y + 21, 1, 0.7, GRAY);
    for (let k = 0; k < 4; k++) line(43.2, y + 3 + k * 2.8, 45.6, y + 3 + k * 2.8, WHITE, 2);
    line(48.6, y + 2, 48.6, y + 11, hex("#ffeef6"), 2);
  });
  const chest = part(() => {
    box(8, 37, 52, 23.4, 4, WH, 0.68, 0.28, 2.4);
    line(10, 41.4, 57, 41.4, hex("#8a8ea8"), 2);
    line(10, 56.4, 57, 56.4, hex("#c4ccdf"), 1);
    for (let x = 11; x < 57; x += 3) dot(x, 39.4, hex("#a9b4cc"), 1);
  });
  const heart = part(() => {
    ell(30.5, 48.6, 4.6, 4.4, RED); ell(37.5, 48.6, 4.6, 4.4, RED);
    poly([[26, 49.6], [30, 50], [34, 49], [38, 50], [42, 49.6], [34, 57.4]], RED, 0.56, 0.3, 0);
    ell(29.3, 47.3, 1.5, 1.2, RED, 0.45);
  });
  const clasps = part(() => { for (const x of [12.5, 51.5]) { box(x, 36.5, 4.4, 7.4, 1, GOLD); ell(x + 1.7, 40.6, 1, 1, GOLD, -0.3); } });
  const shut = part(() => { box(8, 30, 52, 8.4, 3, WH, 0.72, 0.26, 2); line(11, 35.4, 56, 35.4, hex("#a9b4cc"), 1); });
  const handle = part(() => {
    box(25, 24, 18, 4.4, 2, RED); box(25, 26, 3.4, 5.4, 0.4, RED); box(39.6, 26, 3.4, 5.4, 0.4, RED);
    line(28, 25, 40, 25, hex("#ffc0b0"), 1);
  });

  function scene(f) {
    const t = (f + 14) % 48;
    const open = t < 6 ? t / 6 : t < 38 ? 1 : t < 44 ? (44 - t) / 6 : 0;
    const hop = open >= 1 ? Math.abs(Math.sin((t - 6) * Math.PI / 16)) : 0;
    const rise = open * 18 + hop * 5;
    if (open > 0.02) blit(lid(Math.round(34 - open * 22)));
    if (open > 0.3) {
      blit(steth, 0, 46 - rise - 30);
      const y2 = 44 - open * 16 - Math.abs(Math.sin((t + 2) * Math.PI / 16)) * 6 * (open >= 1 ? 1 : 0);
      warp(syringe, 0.6, 46, 36, 0, y2 - 30);
    }
    blit(chest);
    blit(heart);
    blit(clasps);
    if (open <= 0.02) { blit(shut); blit(handle); }
    if (open >= 1 && t % 8 < 4) {
      spark(7, 17 + (t % 16 < 8 ? 0 : 4), 2.2, G);
      spark(61, 24 - (t % 16 < 8 ? 0 : 5), 2.2, B);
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
return toy_doctor_kit_hi;
},
function(){
const pond_yacht_hi = (() => {
  // 池に浮かべる帆走玩具　12fps・48コマ
  const Z = 2.27, CY = 33;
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

  const WATER = M("12245a 1c3c86 2a62b8 3b86dc 63aef5 a0d8ff", "gloss");
  const MAST = M("4a2318 733828 9c5230 c47a3e e6a65c", "woodv");
  const SAIL = M("8894b4 c2cce4 e4ebf8 f8fbff ffffff", "cloth");
  const RED = M("4a0814 6e0f1e a3162a d02432 ec3d3c ff7a62", "gloss");
  const DECK = M("5c2c18 9c5230 c47a3e e6a65c ffd090", "wood");
  const GOLD = M("8a5412 cf8d1e ffcb3d fff09a");
  const B4 = hex("#b4e0ff"), B3 = hex("#63aef5"), B2 = hex("#2a50a8"), ST = hex("#c2cce4");
  const pond = part(() => {
    ell(34, 54, 29.5, 8.8, WATER, -0.04);
    ell(34, 52.4, 25, 5.2, WATER, 0.1);
  });
  const boat = part(() => {
    cap(35, 7.5, 35, 45, 1.3, 1.6, MAST);
  });
  const sails = part(() => {
    poly([[37, 9], [40.5, 16], [50.5, 27], [56.5, 38.4], [37, 40.4]], SAIL, 0.7, 0.55, 1.2);
    for (const [a, b, c, d] of [[37.5, 21, 46.5, 23.4], [37.5, 31, 52.4, 33.2]]) { line(a, b, c, d, ST, 1); }
    for (let y = 12; y < 39; y += 2) dot(38.2, y, ST, 1);
    box(41, 26, 5.2, 5, 0.6, RED); box(42.4, 24.6, 2.6, 7.8, 0.6, RED);
    dot(43, 27.4, hex("#ff9a8a"), 2);
    poly([[33, 12.5], [33.4, 39.4], [13.4, 39.4], [21, 33], [27, 25]], SAIL, 0.62, 0.5, 1.2);
    line(32.6, 14, 20, 38.6, ST, 1);
    line(19, 36, 32, 36, hex("#d02432"), 2);
  });
  const hull = part(() => {
    poly([[10.5, 41], [59.5, 41], [52, 52.4], [46, 55.4], [23, 55.4], [16.6, 50]], RED, 0.62, 0.42, 1.8);
    poly([[10.5, 41], [59.5, 41], [57.6, 44.2], [12.6, 44.2]], DECK, 0.7, 0.3, 0.8);
    line(14, 45, 57, 45, hex("#3a0814"), 2);
    line(16, 47.4, 54.6, 47.4, WHITE, 2);
    line(19, 46, 28, 46, hex("#ff9a8a"), 1);
    for (let x = 20; x < 52; x += 6) line(x, 50, x + 3.4, 50, hex("#8c1224"), 1);
    ell(53.4, 48.6, 1.4, 1.4, GOLD, 0.2);
  });
  const flags = [-1, 0, 1].map(w => part(() => { poly([[36, 3.6], [42, 5.2 + w * 0.5], [47.4, 6 + w], [36, 10.2]], RED, 0.68, 0.3, 0.8); }));
  const ring = part(() => {
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16, b = (i + 1) * TAU / 16;
      cap(8 + Math.cos(a) * 2.8, 59 + Math.sin(a) * 2.4, 8 + Math.cos(b) * 2.8, 59 + Math.sin(b) * 2.4, 0.8, 0.8, GOLD);
    }
  });

  function scene(f) {
    const ph = f * TAU / N;
    const tilt = 0.09 * Math.sin(ph * 2), bob = 1.4 * Math.sin(ph * 2 + 1), dx = 2 * Math.sin(ph);
    blit(pond);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48, rx = 17 + t * 11, ry = 3.5 + t * 4;
      for (let i = 0; i < 180; i++) {
        const a = i * TAU / 180;
        if (i % 30 < 8) continue;
        dot(34 + dx + Math.cos(a) * rx, 53 + Math.sin(a) * ry, t < 0.6 ? B4 : B3, t < 0.3 ? 2 : 1);
      }
    }
    warp(boat, tilt, 34, 50, dx, bob);
    warp(sails, tilt, 34, 50, dx, bob);
    warp(flags[Math.round(Math.sin(ph * 4)) + 1], tilt, 34, 50, dx, bob);
    warp(hull, tilt, 34, 50, dx, bob);
    const bx = 13 + dx, by = 45 + bob;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      dot(bx - (bx - 8) * t, by + (59 - by) * t + Math.sin(t * Math.PI) * 4, i % 4 < 2 ? hex("#fff0d4") : hex("#b48c64"), 2);
    }
    blit(ring);
    for (let x = 21; x <= 51; x += 0.4) {
      const y = 55.4 + bob + Math.sin(x * 0.55 - ph * 4);
      dot(x + dx, y, B4, 2);
      dot(x + dx, y + 0.9, B2, 2);
    }
    for (let k = 0; k < 3; k++) {
      if ((f + k * 5) % 12 < 6) { dot(55 + dx + k * 2, 52 - k * 2 + bob, WHITE, 3); dot(54 + dx + k * 2, 53 - k * 2 + bob, B4, 2); }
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
return pond_yacht_hi;
},
function(){
const bouncy_hopper_hi = (() => {
  // ぴょんぴょん乗用バルーン馬　12fps・48コマ
  const Z = 2.19, CY = 32;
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

  const BL = M("0e1a50 162a78 2450b8 3078e0 52a4f6 a8dcff e8f8ff", "gloss");
  const DK = M("0a1240 162a78 2450b8 3078e0 52a4f6", "gloss");
  const GOLD = M("6a3c0c b4761a e8ac2c ffd456 fff6b0", "gloss");
  const RED = M("4a0814 a3162a d02432 ec3d3c ff7a62 ffc0b0", "gloss");
  const PINK = M("c04a7c ff8ab0 ffc0d8");
  const EYE = M("120a1c 251728 463050");
  const K = hex("#251728"), GY = hex("#b9c0d4"), Y1 = hex("#ffd456"), DUST = hex("#e8ecf6");
  const hop = [0, 1].map(air => part(() => {
    part2(() => { cap(46, 22, 55, 13, 3, 2.4, DK); ell(56, 12, 3.5, 3.5, GOLD); });
    part2(() => { cap(22, 50, 20, 58, 4.6, 4.6, DK); cap(42, 50, 45, 58, 4.6, 4.6, DK); });
    part2(() => { cap(13, 40, 8, 33, 3.4, 2.1, BL); cap(8, 33, 9, 27, 2.1, 1.1, BL); });
    part2(() => {
      cap(38, 41, 44, 27, 8, 7, BL);
      ell(28, 44, 18.2, 14.2, BL);
      for (let a = 0.5; a < 2.6; a += 0.14) dot(28 + Math.cos(a) * 14.6, 44 + Math.sin(a) * 11, hex("#8cccfc"), 1);
    });
    part2(() => { cap(16, 52, 12, 58, 5.1, 5.1, BL); cap(36, 53, 37, 58, 5.1, 5.1, BL); });
    part2(() => { for (let k = 0; k < 4; k++) ell(36 - k * 1.2, 20 + k * 5, 4.1, 3.5, RED); });
    part2(() => { ell(44, 24, 9.2, 9.2, BL); cap(46, 25, 56, 33, 7.1, 5.6, BL); });
    part2(() => { cap(41, 18, 32, 9, 3.3, 2.7, BL); ell(31, 9, 3.9, 3.9, GOLD); });
    if (!air) { line(44, 24, 46, 22, K, 2); line(46, 22, 48, 24, K, 2); }
    else { ell(46, 23, 2.7, 3.3, EYE); dot(45.4, 21.8, WHITE, 3); dot(46.8, 24.4, hex("#a8dcff"), 2); }
    ell(45, 30, 2.8, 1.7, PINK);
    ell(56, 33, 4.8, 4.2, BL, 0.24);
    dot(57, 32, K, 2); dot(59, 32.4, K, 2);
    line(53, 36, 56, 37.2, K, 1);
    part2(() => { ell(27, 36, 9.2, 4.6, RED); });
    line(19.6, 37, 34.4, 37, Y1, 2);
    for (let x = 21; x < 34; x += 2.6) dot(x, 38.6, hex("#8c1224"), 1);
    ell(18, 43, 2.6, 4.2, BL, 0.34);
    dot(17, 40.4, WHITE, 3); dot(18.6, 40, WHITE, 2);
  }));
  function part2(fn) { blit(part(fn)); }

  function scene(f) {
    const t = ((f + 13) % 24) / 24;
    let h = 0, sx = 1, sy = 1;
    if (t < 0.14) { sx = 1.12; sy = 0.82; }
    else if (t < 0.24) { sx = 1.05; sy = 0.93; }
    else {
      const u = (t - 0.24) / 0.76;
      h = 7 * Math.sin(u * Math.PI);
      if (u < 0.2 || u > 0.85) { sx = 0.95; sy = 1.04; }
    }
    warp(hop[h < 0.5 ? 0 : 1], 0, 33, 62.5, 0, -h, sx, sy);
    if (h < 0.5 && t < 0.24) {
      const d = t * 16;
      for (const [x, y] of [[6, 61], [4, 58], [8, 57]]) spark(x - d * 0.4 + 2, y, 1.2, GY);
      for (const [x, y] of [[58, 61], [61, 57], [59, 53]]) spark(x + d * 0.3, y, 1.2, GY);
    }
    if (h > 5) {
      for (let k = 0; k < 4; k++) line(15 + k * 11, 62.4, 19 + k * 11, 62.4, k % 2 ? GY : DUST, 2);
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
return bouncy_hopper_hi;
},
function(){
const paper_popper_hi = (() => {
  // 紙でっぽう　12fps・48コマ
  const Z = 2.24, CY = 32;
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

  const PB = M("14224f 1c2f6b 2a50a8 3b7ddd 63aef5 b4e0ff", "paper");
  const PI = M("8a5c10 c8901c ffcb3d ffe680 fff8cc", "paper");
  const SKIN = M("6a3428 a75b45 d98a62 f4b184 ffd2a8 ffe8cc");
  const SLEEVE = M("3a0814 6e0f1e a3162a d02432 ec3d3c", "cloth");
  const BURST = M("a03c0c e06a18 ff9c32 ffc060", "paper");
  const HOT = M("cf8d1e ffcb3d fff09a ffffff");
  const SK = hex("#a75b45"), G = hex("#ffcb3d"), OR = hex("#ff9c32"), RD = hex("#ec3d3c"), GR = hex("#b9c0d4");
  const paper = pop => memo("p" + pop, () => {
    if (pop > 0) {
      const L = 14 + pop * 14;
      part2(() => {
        poly([[47, 18], [32, 18 + L * 0.9], [26, 20 + L], [31, 14 + L * 0.7], [20, 14 + L * 0.75], [26, 6 + L * 0.5]], PI, 0.7, 0.3, 0);
        poly([[47, 18], [31, 14 + L * 0.7], [20, 14 + L * 0.75], [26, 6 + L * 0.5]], PI, 0.48, 0.2, 0.8);
        poly([[47, 18], [32, 18 + L * 0.9], [26, 20 + L], [31, 14 + L * 0.7]], PI, 0.86, 0.2, 0.8);
      });
      line(46, 19, 31, 14 + L * 0.7, hex("#c8901c"), 2);
      line(45, 19, 24, 9 + L * 0.6, hex("#fff8cc"), 1);
    }
    part2(() => {
      poly([[50.4, 15.8], [7.6, 24], [23.6, 41.4]], PB, 0.5, 0.2, 0);
      poly([[50.4, 15.8], [7.6, 24], [23, 30]], PB, 0.66, 0.3, 1.2);
      poly([[50.4, 15.8], [23, 30], [23.6, 41.4]], PB, 0.36, 0.24, 1);
    });
    line(48, 16.6, 11, 24, hex("#b4e0ff"), 2);
    line(48, 17.6, 24, 30.4, hex("#1c2f6b"), 2);
    if (pop === 0) { line(16, 30, 44, 20, hex("#ffe680"), 2); line(17.4, 31.2, 43, 21.4, hex("#c8901c"), 1); }
    for (const [x, y] of [[17, 25.4], [30, 22], [21, 33], [36, 21]]) dot(x, y, hex("#b4e0ff"), 2);
    part2(() => {
      cap(54, 12, 59, 8, 3.5, 3.5, SKIN);
      ell(52, 14, 5.6, 5.1, SKIN);
      cap(52, 14, 47, 19, 2.3, 1.8, SKIN);
    });
    part2(() => { cap(58, 9, 60, 7, 4.1, 4.1, SLEEVE); line(55.6, 6.4, 60.6, 11.4, hex("#ffcb3d"), 1); });
    line(50, 12, 55, 17, SK, 1);
    line(49, 15.4, 52.4, 18.4, SK, 1);
  });
  function part2(fn) { blit(part(fn)); }
  const bursts = [[1, 3], [2, 3], [3, 3], [3, 2.1]].map(([g, b]) => part(() => {
    const k = g / 3 * b / 3, p = [];
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + 0.2, r = (i % 2 ? 5.2 : 11.6) * k;
      p.push([16 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
    }
    poly(p, BURST, 0.66, 0.34, 1);
    ell(16, 50, 5.4 * g / 3, 5.4 * g / 3, HOT, -0.05);
    ell(16, 50, 2.8 * g / 3, 2.8 * g / 3, HOT, 0.4);
  }));

  function scene(f) {
    const t = (f + 24) % 48;
    let ang, pop = 0;
    if (t < 12) ang = -0.9 - 0.15 * Math.sin(t / 12 * Math.PI);
    else if (t < 18) ang = -0.9 + (t - 11) / 7 * 1.15;
    else if (t < 38) { ang = 0.12; pop = t < 20 ? (t - 17) / 3 : 1; }
    else ang = 0.12 - (t - 37) / 11 * 1.02;
    warp(paper(pop), ang, 50, 16);
    if (t >= 14 && t < 19) {
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 60; i++) {
          const a = -2.2 - i * 0.015 - (18 - t) * 0.03;
          dot(50 + Math.cos(a + k * 0.05) * (30 + k * 5), 16 - Math.sin(a) * (20 + k * 5), k === 1 ? WHITE : GR, i > 15 && i < 45 ? 2 : 1);
        }
      }
    }
    if (t >= 18 && t < 34) {
      blit(bursts[t < 20 ? t - 18 : t < 26 ? 2 : 3]);
      const d = (t - 18) * 0.5;
      spark(36 + d, 56, 2.2, G);
      spark(8, 34 - d * 0.6, 2.2, OR);
      spark(50 + d * 0.8, 44 + d * 0.3, 1.3, RD);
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
return paper_popper_hi;
},
function(){
const windsurfing_hi = (() => {
  // ウインドサーフィン　12fps・48コマ
  const Z = 2.22, CY = 33;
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

  const SEA = M("12245a 1c3c86 2a62b8 3b86dc 63aef5 b4e0ff", "gloss");
  const SR = M("8c1224 d02432 ff6a52 ff9a80", "cloth");
  const SY = M("b4761a ffbf2f ffe466 fff6b0", "cloth");
  const SW = M("8894b4 c2cce4 eef2fc ffffff", "cloth");
  const ST = M("14606c 28a8b0 63e0d0 b4f8ec", "cloth");
  const SB = M("1c2f6b 2a50a8 3b7ddd 63aef5", "cloth");
  const GRAY = M("3c3a52 5e5e7c 8a8ea8 b9c0d4 e8ecf6", "metal");
  const BOOM = M("0c0812 1a1020 3c3a52 8a8ea8", "metal");
  const SKIN = M("6a3428 a75b45 d98a62 f4b184 ffd2a8 ffe8cc");
  const WET = M("0c0e20 16182e 2c3050 444a78 7078a8", "gloss");
  const VEST = M("6c2804 a84a10 e06a18 ff9c32 ffcf6a", "cloth");
  const HAIR = M("24100c 4a2318 733828 9c5230 c47a3e", "fur");
  const BOARD = M("8a94b0 c4ccdf e8ecf6 ffffff", "gloss");
  const BRED = M("4a0814 6e0f1e a3162a d02432 ec3d3c", "gloss");
  const K = hex("#251728"), B4 = hex("#b4e0ff");
  const seas = [];
  for (let k = 0; k < 8; k++) {
    seas.push(() => memo("s" + k, () => {
      const ph = k * TAU / 8;
      poly([[5, 55], [14, 52], [58, 53], [63.4, 57], [56, 62.4], [12, 62.4]], SEA, 0.5, 0.12, 0);
      for (let x = 6; x < 63; x += 0.4) {
        const w = Math.sin(x * 0.45 - ph) * 1.4;
        for (const [y, c] of [[55.4, "#b4e0ff"], [58.8, "#3b86dc"]]) {
          const Y = y - w;
          if (Y > 53.6 && Y < 61.6 && x > 8 + (Y - 55) && x < 61 - (Y - 55)) { dot(x, Y, hex(c), 2); dot(x, Y + 0.9, hex(y < 57 ? "#3b86dc" : "#1c3c86"), 2); }
        }
      }
    }));
  }
  const sail = part(() => {
    const out = [[35, 4.6], [45, 9], [55, 20], [60.4, 34], [56, 44.2], [37, 47.4]];
    const band = [SR, SY, SW, ST, SB];
    const cuts = [-20, 18, 28, 38, 46, 90];
    poly(out, SB, 0.6, 0.3, 1);
    for (let i = 0; i < 4; i++) {
      const lo = cuts[i], hi = cuts[i + 1];
      area(34, 3, 62, 49, (u, w, x, y) => {
        const s = w + (u - 36) * 0.35;
        if (s < lo || s >= hi || !T[y * size + x]) return 0;
        const bulge = Math.sin(cl((u - 36) / 23, 0, 1) * Math.PI);
        return sh(band[i], 0.42 + bulge * 0.34 - (s - lo) / 60 + (u > 37 && u < 38.6 ? -0.2 : 0), u, w, x, y);
      });
    }
    for (const s of [18, 28, 38, 46]) line(37, s - 0.35, 57, s - 7.4, hex("#44406c"), 1);
    line(37, 17, 53.4, 18, K, 2);
    line(38, 37, 58, 33, K, 2);
    line(36, 6, 45.4, 10, WHITE, 1);
    cap(34, 4, 38, 52, 1.2, 1.5, GRAY);
  });
  const legBack = part(() => { cap(27, 52, 20, 45, 2.6, 3, SKIN); cap(20, 45, 18, 38, 3, 3.6, WET); });
  const surfer = part(() => {
    cap(31, 51, 24, 44, 2.8, 3.2, SKIN);
    cap(24, 44, 19, 38, 3.4, 4, WET);
    cap(19, 37, 15, 25, 4.7, 4.7, WET);
    ell(17, 31, 4.6, 5.6, VEST);
    line(13.6, 30, 20.4, 28.6, hex("#6c2804"), 1);
    line(14.6, 33.4, 21, 32, hex("#6c2804"), 1);
    line(22.4, 42, 26, 46, hex("#63e0d0"), 1);
  });
  const head = part(() => {
    ell(15, 17, 6.1, 6.1, SKIN);
    ell(14, 14.6, 6.4, 4.7, HAIR);
    ell(10.6, 17, 2.6, 3.4, HAIR, -0.1);
    dot(18, 18, K, 2); dot(18, 18.8, K, 2);
    line(18, 21.2, 20, 20.6, hex("#a75b45"), 1);
    dot(16, 20.4, hex("#e87868"), 2);
  });
  const boom = part(() => { cap(24, 30, 57.6, 31, 1.3, 1.3, BOOM); });
  const arm = part(() => {
    cap(17, 25, 23, 31, 2.5, 2.1, SKIN);
    cap(23, 31, 33, 30, 2, 1.8, SKIN);
    ell(34, 30.2, 2.2, 2.4, SKIN);
    line(34, 29.4, 36, 29.6, hex("#a75b45"), 1);
  });
  const board = part(() => {
    poly([[9, 50.8], [20, 49.6], [52, 49.6], [63.4, 48], [59, 53], [50, 56.4], [14, 56.4]], BOARD, 0.72, 0.22, 1);
    poly([[10.4, 52.8], [59.6, 52.4], [50, 56.4], [14, 56.4]], BRED, 0.62, 0.3, 1);
    line(16, 51, 44, 51, hex("#3b7ddd"), 2);
  });

  function scene(f) {
    const ph = f * TAU / N;
    const lean = 0.08 * Math.sin(ph * 2), bob = Math.sin(ph * 2 + 1.2);
    blit(seas[f % 8]());
    for (const s of [sail, legBack, surfer, head, boom, arm, board]) warp(s, lean, 36, 52, 0, bob);
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 16) % 48) / 48, n = 4 + t * 8;
      for (let i = 0; i < n; i += 0.4) dot(20 - t * 14 + i, 57 + k * 2, i < n / 2 ? WHITE : B4, 2);
    }
    for (let k = 0; k < 9; k++) {
      const t = ((f * 3 + k * 8) % 24) / 24;
      dot(56.5 + t * 7 - k % 6, 52 - Math.sin(t * Math.PI) * (5 + k % 3 * 2), k % 2 ? WHITE : B4, k % 3 ? 2 : 3);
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
return windsurfing_hi;
}
]);
