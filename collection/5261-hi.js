window.pixelBatch("5261-hi",[
function(){
const croquet_set_hi = (() => {
  // 芝生のクロッケー　12fps・48コマ
  const Z = 2.27, CY = 34;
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

  const LAWN = M("103820 23753a 2f9440 4cbc4a 74cf4e c4f07a", "grass");
  const SOIL = M("24100c 4a2318 733828 9c5230", "stone");
  const WOOD = M("4a2318 733828 9c5230 c47a3e e6a65c ffd08a", "wood");
  const WOODV = M("4a2318 733828 9c5230 c47a3e e6a65c", "woodv");
  const RED = M("4a0814 8c1224 d02432 ec3d3c ff7a62 ffc0b0", "gloss");
  const BLUE = M("101c48 1c2f6b 2a50a8 3b7ddd 63aef5 b4e0ff", "gloss");
  const WIRE = M("4c4a66 8a8ea8 b9c0d4 e8ecf6 ffffff", "metal");
  const GRIP = M("0c0e20 16182e 2c3050 444a78 7078a8", "rope");
  const G = hex("#ffcb3d"), G4 = hex("#c4f07a"), G1 = hex("#23753a");
  const lawn = part(() => {
    poly([[5, 57.6], [63, 57.6], [58, 62.4], [9, 62.4]], SOIL, 0.5, 0.2, 0.8);
    poly([[4.6, 49], [10, 45], [59, 45], [63.4, 49], [63.4, 58], [61, 59.6], [7, 59.6], [4.6, 58]], LAWN, 0.56, 0.22, 1.4);
    area(6, 46, 62, 58, (u, w, x, y) => (Math.floor((u + w * 0.6) / 7) % 2 && T[y * size + x] ? sh(LAWN, 0.72, u, w, x, y) : 0));
    for (let i = 0; i < 34; i++) {
      const x = 7 + (i * 19) % 54, y = 47 + (i * 7) % 11;
      line(x, y, x - 0.7, y - 1.6, G4, 1); line(x, y, x + 0.9, y - 1.3, G1, 1);
    }
    for (const [x, y] of [[20, 57], [57, 47.5], [30, 47]]) {
      for (let k = 0; k < 4; k++) dot(x + Math.cos(k * TAU / 4) * 0.9, y + Math.sin(k * TAU / 4) * 0.9, WHITE, 2);
      dot(x, y, G, 2);
    }
  });
  const gateBack = part(() => { cap(33, 48.4, 33, 35, 1.2, 1.2, WIRE, -0.12); cap(33, 35, 36, 30, 1.2, 1.2, WIRE); cap(36, 30, 41, 29, 1.2, 1.2, WIRE); });
  const gateFront = part(() => { cap(41, 29, 46, 32, 1.35, 1.35, WIRE, 0.05); cap(46, 32, 48, 38, 1.35, 1.35, WIRE, 0.05); cap(48, 38, 48, 56.6, 1.35, 1.35, WIRE, 0.05); line(47.5, 38, 47.5, 55, WHITE, 1); });
  const balls = [RED, BLUE].map(m => part(() => { ell(34, 50, 5.1, 5.1, m); ell(32.2, 48, 1.3, 1.1, m, 0.42); }));
  const mallet = part(() => {
    cap(13, 9, 13, 46, 1.7, 1.7, WOODV);
    cap(13, 9, 13, 17, 2.4, 2.4, GRIP);
    ell(13, 8.6, 2.6, 2, WOOD);
    box(7, 44, 14, 9.2, 2.2, WOOD, 0.66, 0.3, 2);
    box(8.8, 44, 2.2, 9.2, 0.3, RED, 0.6, 0.3, 0.8);
    box(16.8, 44, 2.2, 9.2, 0.3, RED, 0.5, 0.3, 0.8);
  });

  function scene(f) {
    blit(lawn);
    let a;
    if (f < 10) a = 0.25 * Math.sin(f / 10 * Math.PI / 2);
    else if (f < 13) a = 0.25 - (f - 9) / 3 * 0.45;
    else if (f < 24) a = -0.2;
    else if (f < 36) a = -0.2 * (36 - f) / 12;
    else a = 0;
    let b1 = 27, b2 = 54;
    if (f >= 12 && f < 28) b1 = 27 + (f - 12) / 16 * 14;
    else if (f >= 28 && f < 40) { b1 = 41; b2 = 54 + Math.sin((f - 28) / 12 * Math.PI / 2) * 4; }
    else if (f >= 40) { const u = (f - 40) / 8; b1 = 41 - 14 * u; b2 = 58 - 4 * u; }
    blit(gateBack);
    [[b1, b1 - 27, 0, "#8c1224"], [b2, b2 - 54, 1, "#1c2f6b"]].forEach(([x, dist, i, dark]) => {
      blit(balls[i], x - 34);
      const r = dist / 4;
      dot(x + Math.cos(r - 1) * 2.5, 50 + Math.sin(r - 1) * 2.5, WHITE, 2);
      line(x - Math.cos(r) * 3.6, 50 - Math.sin(r) * 3.6, x - Math.cos(r + 0.5) * 3.6, 50 - Math.sin(r + 0.5) * 3.6, hex(dark), 2);
    });
    blit(gateFront);
    warp(mallet, a, 13, 9);
    if (f >= 12 && f < 16) spark(21, 45, 3, G);
    if (f >= 28 && f < 32) spark(47, 43, 3, G);
    if (f >= 14 && f < 28) for (let i = 0; i < 6; i += 0.4) dot(b1 - 6.4 - i, 52, i < 3 ? WHITE : G4, i < 2 ? 2 : 1);
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return croquet_set_hi;
},
function(){
const artistic_swim_hi = (() => {
  // 水面の脚技演技　12fps・48コマ
  const Z = 2.27, CY = 34;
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

  const SKIN = M("6a3428 a75b45 d98a62 f4b184 ffd2a8 ffe8cc fff6ea", "gloss");
  const SUIT = M("3c0830 6a1858 a82478 e04498 ff86c0 ffc4e0", "gloss");
  const SEA = M("12245a 1c3c86 2a62b8 3b86dc 63aef5 b4e0ff e4f6ff", "none");
  const GOLD = hex("#ffd456"), FOAM = hex("#e4f6ff"), B4 = hex("#b4e0ff"), B3 = hex("#63aef5"), G = hex("#ffcb3d");
  const leg = (cx, hipY, o, tw, s) => memo(["g", cx, hipY, o, tw].join() + s, () => {
    const open = o / 12, spread = 0.5 + open * 7 * (0.55 + 0.45 * tw / 6);
    const kx = cx + s * (2 + spread * 0.5), ky = hipY - 17 + open * 4;
    const fx = cx + s * (1.8 + spread), fy = hipY - 34 + open * 11;
    cap(cx + s * 2, hipY, kx, ky, 4.4, 2.8, SKIN);
    cap(kx, ky, fx, fy, 3, 1.6, SKIN);
    cap(fx, fy, fx + s * open * 3, fy - 6 + open * 2, 1.8, 0.8, SKIN);
  });
  const hips = [22, 46].map(cx => part(() => {
    ell(cx, 49, 7.2, 6.2, SUIT);
    dot(cx - 2, 46, WHITE, 3); dot(cx + 1, 47, GOLD, 2); dot(cx - 1, 49, GOLD, 2); dot(cx + 3, 48.6, WHITE, 2);
  }));
  const waters = Array.from({ length: 16 }, (_, k) => () => memo("w" + k, () => {
    const ph = k * TAU / 16;
    const shape = [[4.8, 50], [11, 47], [22, 48], [34, 47], [46, 48], [57, 47], [63.2, 50], [61, 57], [52, 62.4], [16, 62.4], [7, 57]];
    poly(shape, SEA, 0.5, 0, 0);
    area(4, 46, 64, 63, (u, w, x, y) => {
      if (!T[y * size + x]) return 0;
      const v = w + Math.sin(u * 0.4 + ph) * 1.4;
      const base = v < 49 ? 0.86 : v < 49.8 ? 0.72 : v < 53 ? 0.58 : v < 58 ? 0.4 : 0.22;
      const glint = Math.sin(u * 1.1 - ph + Math.sin(w * 0.8) * 2) > 0.86 && Math.sin(w * 2.1) > 0.5;
      return sh(SEA, base + (glint ? 0.22 : 0), u, w, x, y);
    });
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const open = 0.5 - 0.5 * Math.cos(ph * 2 + 1.6);
    const sink = Math.round(4 - 4 * Math.cos(ph));
    const tw = Math.round(Math.abs(Math.cos(ph * 2)) * 6);
    const o = Math.round(open * 12);
    [22, 46].forEach((cx, i) => {
      blit(leg(cx, 47, o, tw, -1), 0, sink);
      blit(leg(cx, 47, o, tw, 1), 0, sink);
      blit(hips[i], 0, sink);
    });
    blit(waters[Math.round(ph * 3 / TAU * 16) % 16]());
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48, rx = 9 + t * 18, ry = 2 + t * 6;
      for (let i = 0; i < 200; i++) {
        const a = i * TAU / 200;
        if (i % 40 < 12) continue;
        dot(34 + Math.cos(a) * (rx + 2), 53 + Math.sin(a) * ry, t < 0.55 ? FOAM : B4, t < 0.3 ? 2 : 1);
      }
    }
    for (let k = 0; k < 10; k++) {
      const t = ((f * 2 + k * 6) % 24) / 24, s = k % 2 ? 1 : -1;
      dot(34 + s * (8 + t * (8 + k)), 47 - Math.sin(t * Math.PI) * (6 + k % 3 * 3), k % 3 ? B4 : WHITE, k % 3 ? 2 : 3);
    }
    if (open > 0.9) { spark(9, 18, 2.2, G); spark(59, 18, 2.2, G); }
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return artistic_swim_hi;
},
function(){
const garnet_crystals_hi = (() => {
  // 柘榴石の結晶　12fps・48コマ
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

  const GA = M("24040e 3c0616 6e0a22 a0102e cc2440 ff5c6c ffb4b8 fff0f0", "none");
  const RK = M("201e30 33304a 4e4c66 6c6c86 9094a8 b8bccc dce0ea", "stone");
  const PINK = hex("#ffb4b8"), R1 = hex("#ff8a98"), R2 = hex("#ff5c6c"), R3 = hex("#a0102e"), EDGE = hex("#ffd0d4"), DEEP = hex("#3c0616");
  const rock = part(() => {
    poly([[5, 50], [11, 37], [22, 33], [34, 38], [48, 31], [58, 38], [63, 50], [57, 60], [42, 62], [18, 61], [8, 58]], RK, 0.52, 0.3, 2);
    poly([[5, 50], [11, 37], [22, 33], [20, 46]], RK, 0.8, 0.3, 1);
    poly([[22, 33], [34, 38], [20, 46]], RK, 0.64, 0.2, 1);
    poly([[48, 31], [58, 38], [46, 45], [34, 38]], RK, 0.62, 0.3, 1);
    poly([[58, 38], [63, 50], [57, 60], [50, 50]], RK, 0.3, 0.2, 1);
    poly([[8, 58], [20, 52], [42, 55], [57, 60], [42, 62], [18, 61]], RK, 0.34, 0.2, 1);
    line(24, 52, 31, 58, hex("#33304a"), 1); line(50, 50, 47, 57, hex("#33304a"), 1); line(11, 44, 15, 52, hex("#33304a"), 1);
    for (let i = 0; i < 16; i++) dot(9 + (i * 23) % 50, 41 + (i * 13) % 19, i % 3 ? hex("#b8bccc") : PINK, i % 3 ? 1 : 2);
  });
  const gems = [[20, 30, 10], [45, 23, 13], [33, 45, 11], [52, 46, 7], [13, 47, 6]].map(([cx, cy, r], i) => {
    const out = [], inn = [];
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 - Math.PI / 2 + (i % 2 ? 0.18 : -0.12);
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.05]);
      inn.push([cx + Math.cos(a + 0.35) * r * 0.55, cy + Math.sin(a + 0.35) * r * 0.55]);
    }
    const tone = [0.6, 0.46, 0.24, 0.16, 0.4, 0.76];
    const make = lit => () => memo("g" + i + lit, () => {
      poly(out, GA, 0.4, 0.2, 0);
      for (let k = 0; k < 6; k++) {
        const n = (k + 1) % 6;
        poly([out[k], out[n], inn[n], inn[k]], GA, tone[k] + (lit === k + 1 ? 0.32 : 0), 0.28, 0);
        line(out[k][0], out[k][1], inn[k][0], inn[k][1], k === 5 || k === 0 ? R1 : DEEP, 1);
      }
      poly(inn, GA, lit ? 0.68 : 0.54, 0.46, 0.8);
      for (let k = 0; k < 6; k++) {
        const n = (k + 1) % 6;
        line(inn[k][0], inn[k][1], inn[n][0], inn[n][1], k > 3 || k === 0 ? EDGE : R3, 1);
        if (k > 3 || k === 0) line(out[k][0] * 0.92 + cx * 0.08, out[k][1] * 0.92 + cy * 0.08, out[n][0] * 0.92 + cx * 0.08, out[n][1] * 0.92 + cy * 0.08, R2, 1);
      }
      line(cx - r * 0.36, cy - r * 0.12, cx - r * 0.1, cy - r * 0.38, PINK, 2);
      dot(cx - r * 0.3, cy - r * 0.25, WHITE, 3);
      dot(cx + r * 0.2, cy + r * 0.25, R2, 2);
    });
    return { cx, cy, r, make };
  });
  const order = [1, 0, 2, 3, 4];

  function scene(f) {
    blit(rock);
    const now = Math.floor(f / 9.6);
    gems.forEach((g, i) => {
      const on = order[now] === i;
      blit(g.make(on ? Math.floor(f / 2) % 6 + 1 : 0)());
      if (on) {
        const u = f - Math.ceil(now * 9.6);
        spark(g.cx - g.r * 0.3, g.cy - g.r * 0.4, u < 2 ? 2 : u < 6 ? 4 : 1.3, PINK);
      }
    });
    const t = (f % 24) / 24;
    spark(6 + t * 54, 16 - Math.sin(t * Math.PI) * 9, 1.6, R1);
    for (let k = 1; k < 16; k++) {
      const u = t - k * 0.01;
      dot(6 + u * 54, 16 - Math.sin(u * Math.PI) * 9, k < 8 ? R2 : R3, k < 6 ? 2 : 1);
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
return garnet_crystals_hi;
},
function(){
const velvet_bolt_hi = (() => {
  // 深紅のベルベット巻き　12fps・48コマ
  const Z = 2.29, CY = 34;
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

  const VL = M("1c0418 2e0828 52103e 7c1850 a82462 d44a80 f48cb0 ffc4da", "pile");
  const CREAM = M("7c5c40 a9805f d4ae86 f0d4ac fff0d4", "paper");
  const CORE = M("24100c 4a2318 733828");
  const HL = hex("#f48cb0"), HL2 = hex("#ffc4da");
  const ax = 14, ay = 20, bx = 50, by = 34, R = 13;
  const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
  const corner = (t, v) => [ax + ux * t - uy * v, ay + uy * t + ux * v];
  const layers = Array.from({ length: 16 }, (_, k) => () => memo("v" + k, () => {
    const sheen = k * 76 / 16 - 14;
    const glow = s => { const d = Math.abs(s - sheen); return d < 7 ? (1 - d / 7) * 0.3 : 0; };
    const fold = (u, w, x, y) => {
      const a = Math.sin((u - (w - 30) * 0.12) * 0.62);
      return sh(VL, 0.4 + a * 0.22 - Math.max(0, w - 52) / 80 + glow(u + (w - 40) * 0.3), u, w, x, y);
    };
    part2(() => {
      poly([[9, 27], [40, 40], [42, 55], [46.5, 60], [37, 58], [30, 62.4], [23, 58], [15, 61.4], [7.6, 56], [10, 42]], VL, 0.4, 0, 0);
      area(7, 26, 47, 63, (u, w, x, y) => (T[y * size + x] ? fold(u, w, x, y) : 0));
      const hem = [[8.4, 55.6], [15, 60.6], [23, 57], [30, 61.6], [37, 57], [45, 59]];
      for (let i = 1; i < hem.length; i++) line(hem[i - 1][0], hem[i - 1][1], hem[i][0], hem[i][1], HL, 1);
    });
    part2(() => {
      const pts = [corner(0, -R), corner(L, -R), corner(L, R), corner(0, R)];
      const roll = (u, w, x, y) => {
        const t = (u - ax) * ux + (w - ay) * uy, v = (-(u - ax) * uy + (w - ay) * ux) / R;
        const n = cl(v, -1, 1);
        const s = 0.3 + 0.36 * Math.sqrt(1 - n * n) - n * 0.22 + Math.exp(-(n + 0.52) * (n + 0.52) / 0.03) * 0.22 + (n < -0.88 ? 0.14 : 0);
        return sh(VL, s + glow(t * 1.3 + v * 4) - (Math.abs(t - L * 0.34) < 0.3 ? 0.14 : 0), u, w, x, y);
      };
      poly(pts, VL, 0.5, 0, 0);
      area(5, 5, 60, 50, (u, w, x, y) => (T[y * size + x] ? roll(u, w, x, y) : 0));
      area(5, 5, 24, 36, (u, w, x, y) => {
        const a = ((u - ax) * ux + (w - ay) * uy) / 6, c = (-(u - ax) * uy + (w - ay) * ux) / (R - 0.4);
        return a * a + c * c < 1 ? roll(u, w, x, y) : 0;
      });
    });
    part2(() => {
      const ring = (rx, ry, m, v) => area(bx - R - 2, by - R - 2, bx + R + 2, by + R + 2, (u, w, x, y) => {
        const a = ((u - bx) * ux + (w - by) * uy) / rx, c = (-(u - bx) * uy + (w - by) * ux) / ry;
        return a * a + c * c < 1 ? sh(m, v - c * 0.16 - a * 0.08, u, w, x, y) : 0;
      });
      ring(7, R, VL, 0.56); ring(6.2, R - 1.2, VL, 0.72); ring(5.6, R - 2, VL, 0.22); ring(4.8, R - 3.8, VL, 0.56);
      ring(3.8, R - 5.8, VL, 0.2); ring(3, 5, CREAM, 0.66); ring(1.8, 3, CORE, 0.3);
    });
    part2(() => {
      poly([[9, 27], [16.4, 30], [17.4, 45], [13, 52.4], [8.8, 46]], VL, 0.5, 0, 0);
      area(8, 26, 19, 53, (u, w, x, y) => (T[y * size + x] ? sh(VL, (u < 11.4 ? 0.76 : u < 14 ? 0.6 : 0.28) - (w - 27) / 140 + glow(u + (w - 40) * 0.3), u, w, x, y) : 0));
      line(9.6, 28, 9.4, 45, HL2, 1);
    });
  }));
  function part2(fn) { const s = part(fn), prev = T; blit(s); T = prev; }

  function scene(f) {
    const k = Math.floor(f / 3);
    blit(layers[k]());
    const sheen = (f / N) * 76 - 14;
    const q = corner(Math.max(2, Math.min(L - 3, sheen / 1.3 + 4)), -8);
    if (sheen > 0 && sheen < 46) spark(q[0], q[1], f % 6 < 3 ? 3 : 2, HL);
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return velvet_bolt_hi;
},
function(){
const plastic_pellets_hi = (() => {
  // 樹脂の成形ペレット　12fps・48コマ
  const Z = 2.3, CY = 34;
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

  const COL = [["4a0814 a3162a ec3d3c ff9a8a ffd8d0"], ["101c48 2a50a8 4a94ee b4e0ff e8f8ff"], ["103820 23753a 4cbc4a c4f07a ecffc8"],
    ["8a5412 cf8d1e ffcb3d fff6b0 fffde8"], ["300850 661a90 a45cd8 e0b4ff f8ecff"], ["6a7490 a9b4cc e4eaf8 ffffff"]].map(c => M(c[0]));
  const GRAY = M("2c2a40 3c3a52 5e5e7c 8a8ea8 b9c0d4 e8ecf6 ffffff", "metal");
  const DARK = M("100e1c 221e34 3c3a52 5e5e7c");
  const BED = M("3c1c38 5a3050 7c4a70 9c6488");
  const G3 = hex("#fff09a");
  const pellet = (x, y, k, a) => {
    const m = COL[k % 6], c = Math.cos(a) * 0.9, s = Math.sin(a) * 0.9;
    cap(x - c, y - s, x + c, y + s, 1.15, 1.15, m, 0.06);
    dot(x - 0.4, y - 0.6, m.r[m.r.length - 1], 1);
  };
  const pellets = Array.from({ length: 36 }, (_, i) => part(() => { pellet(34, 34, i % 6, Math.floor(i / 6) * Math.PI / 6 - 0.2); }));
  const funnel = part(() => {
    poly([[10.8, 8], [57.2, 8], [41.4, 23], [41.4, 29.4], [26.6, 29.4], [26.6, 23]], GRAY, 0.5, 0, 0);
    area(10, 7, 58, 30, (u, w, x, y) => {
      if (!T[y * size + x]) return 0;
      const half = w < 23 ? 23.2 - (w - 8) * 1.05 : 7.4;
      const n = cl((u - 34) / half, -1, 1);
      return sh(GRAY, 0.6 - n * 0.32 + Math.exp(-(n + 0.55) * (n + 0.55) / 0.02) * 0.3 - (w > 23 ? 0.06 : 0), u, w, x, y);
    });
    ell(34, 8, 23.2, 4.2, GRAY, 0.12);
    ell(34, 8.2, 20.4, 2.8, DARK);
    box(27, 23, 15, 2.8, 1, GRAY, 0.74, 0.2, 0.8);
    for (const x of [24, 44]) { ell(x, 15, 1.2, 1.2, GRAY, -0.12); dot(x - 0.4, 14.6, WHITE, 1); }
    for (const x of [29, 39]) dot(x, 27.4, hex("#2c2a40"), 2);
  });
  const mouth = part(() => {
    for (let i = 0; i < 30; i++) pellet(17 + (i * 11) % 33, 6.6 + (i * 3) % 4, i * 5 + 1, i * 1.3);
  }, true);
  const piles = [0, 1, 2, 3, 4].map(grow => () => memo("h" + grow, () => {
    const peak = 40 - grow;
    poly([[4.8, 62.4], [8, 57], [20, 50], [29, peak + 1], [34, peak - 1], [40, peak + 2], [49, 51], [60, 57], [63.2, 62.4]], BED, 0.5, 0.3, 1.4);
    let i = 0;
    for (let y = peak; y <= 61; y += 1.9) {
      for (let x = 6; x <= 62; x += 2.7) {
        const X = x + (i % 3) * 0.5 + (Math.round(y) % 2 ? 1.3 : 0), Y = y + h2(i, 7) * 0.8;
        i++;
        const px_ = Math.round(OX + X * Z), py_ = Math.round(OY + Y * Z);
        if (px_ < 4 || px_ > size - 5 || !T[(py_ + 2) * size + px_] || !T[py_ * size + px_ - 3] || !T[py_ * size + px_ + 3]) continue;
        blit(pellets[Math.floor(h2(i, 3) * 36)], X - 34, Y - 34);
      }
    }
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const grow = Math.round(2 + 2 * Math.sin(ph)), peak = 40 - grow;
    blit(funnel);
    blit(mouth, 0, Math.floor(f / 4) % 2 ? -0.5 : 0);
    blit(piles[grow]());
    for (let i = 0; i < 16; i++) {
      const t = ((f * 3 + i * 9) % 48) / 48;
      const y = 29.5 + t * t * (peak - 28.5);
      const x = 32 + ((i * 7) % 9) - 4 + ((i % 3) - 1) * t * 3;
      if (y < peak) blit(pellets[(i * 7 + Math.floor(f / 4) * 6) % 36], x + 1 - 34, y - 34);
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f * 2 + i * 12) % 24) / 24, s = i % 2 ? 1 : -1;
      blit(pellets[i * 7], 35 + s * (5 + t * 14) - 34, peak - Math.sin(t * Math.PI) * 6 + t * 8 - 34);
    }
    const spots = [[18, 53], [46, 50], [32, 45], [55, 57]];
    const sp = spots[Math.floor(f / 12) % 4];
    if (f % 12 < 6) spark(sp[0], sp[1], f % 12 === 3 ? 3 : 2, G3);
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plastic_pellets_hi;
},
function(){
const body_pillow_hi = (() => {
  // 猫形の抱き枕　12fps・48コマ
  const Z = 2.26, CY = 33;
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

  const FUR = M("2e2c48 4c4a66 6e6e8c 9498b0 bcc2d4 e0e4f0 f8faff", "fur");
  const BELLY = M("8a8ea8 bcc2d4 e0e4f0 f8faff", "fur");
  const PINK = M("a8446c e0708c ff9cb4 ffc8d8");
  const NOSE = M("7c2440 b83c60 e0587c ff8aa4");
  const K = hex("#251728"), F0 = hex("#4c4a66"), F1 = hex("#6e6e8c"), H = hex("#ff5c8a"), HH = hex("#ffc0d4");
  const A = [21, 23], B = [50, 48];
  const bodies = q => memo("b" + q, () => {
    const squeeze = q / 10, puff = Math.max(0, squeeze);
    const disc = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, d = (u - 0.55) / 0.17;
      const r = 11.5 - squeeze * 5 * Math.exp(-d * d) + puff * 1.2 * (Math.exp(-(u - 0.2) * (u - 0.2) / 0.02) + Math.exp(-(u - 0.92) * (u - 0.92) / 0.02));
      disc.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, r]);
    }
    const ax = B[0] - A[0], ay = B[1] - A[1], len = Math.hypot(ax, ay), nx = -ay / len, ny = ax / len;
    area(6, 8, 66, 62, (u, w, x, y) => {
      let best = -1, c = null;
      for (const p of disc) {
        const dx = u - p[0], dy = w - p[1], k = 1 - (dx * dx + dy * dy) / (p[2] * p[2]);
        if (k > 0 && p[2] * Math.sqrt(k) > best) { best = p[2] * Math.sqrt(k); c = p; }
      }
      if (!c) return 0;
      const across = cl(((u - c[0]) * nx + (w - c[1]) * ny) / c[2], -1, 1);
      const sx = across * nx, sy = across * ny;
      return sh(FUR, lit(sx, sy, Math.sqrt(1 - across * across)) - 0.02, u, w, x, y);
    });
    const belly = (x0, y0, x1, y1, r0, r1) => area(20, 28, 52, 58, (u, w, x, y) => {
      const t = cl(((u - x0) * (x1 - x0) + (w - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
      const d = Math.hypot(u - x0 - t * (x1 - x0), w - y0 - t * (y1 - y0)), r = r0 + (r1 - r0) * t;
      return d < r && T[y * size + x] ? sh(BELLY, 0.82 - d / r * 0.3, u, w, x, y) : 0;
    });
    belly(27, 36, 34, 43, 3, 3.4);
    belly(34, 43, 45, 51, 3.4, 3);
    for (let k = 0; k < 4; k++) {
      const x = 33 + k * 5, y = 29 + k * 4.3, s = k === 2 ? squeeze * 2.5 : 0;
      cap(x + 7 - s, y - 4 + s, x + 2, y + 1, 1.3, 0.8, FUR, -0.22);
    }
    for (let i = 0; i < 9; i++) dot(27 + i * 2.8, 37.5 + i * 2.45, F1, 1);
    if (puff > 0.3) { line(33, 40, 37, 36, F1, 1); line(38, 46, 43, 40, F1, 1); }
  });
  const tails = [-2, -1, 0, 1, 2].map(wag => part(() => {
    cap(51, 50, 58, 45, 4, 3.4, FUR);
    cap(58, 45, 58 + wag, 34, 3.4, 3, FUR);
    for (const y of [36, 40]) line(55.4 + wag * (45 - y) / 11, y, 60.6 + wag * (45 - y) / 11, y + 0.8, F0, 2);
  }));
  const feet = part(() => {
    ell(22, 43, 4.6, 4.1, FUR, 0.06); ell(42, 56, 5.1, 4.1, FUR, 0.06);
    for (const [x, y] of [[20.4, 44], [23.4, 45], [40.4, 57], [43.6, 58]]) line(x, y, x + 0.3, y + 1.8, F0, 1);
  });
  const heads = [0, 1].map(hug => part(() => {
    poly([[7, 16], [7.8, 3.6], [18.4, 10]], FUR, 0.66, 0.3, 1.4);
    poly([[23.6, 9], [35.4, 5.6], [34.4, 19]], FUR, 0.54, 0.3, 1.4);
    ell(21, 21, 15.6, 13.6, FUR, 0.02);
    poly([[10, 12.4], [10, 7], [15.4, 10.2]], PINK, 0.6, 0.4, 0);
    poly([[27, 10.2], [32.4, 8.6], [32.2, 15]], PINK, 0.55, 0.4, 0);
    ell(21, 27, 7.8, 5.7, BELLY, 0.08);
    for (let k = -1; k <= 1; k++) cap(21 + k * 4.2, 8.6, 21 + k * 3.4, 13 - (k ? 1 : 0), 1.1, 0.5, FUR, -0.24);
    for (const x of [13, 28]) {
      if (hug) { line(x - 2, 19, x + 1, 21, K, 2); line(x + 1, 21, x - 2, 23, K, 2); }
      else { line(x - 3, 21, x - 1, 23, K, 2); line(x - 1, 23, x + 1, 23, K, 2); line(x + 1, 23, x + 3, 21, K, 2); }
    }
    ell(21, 24.8, 1.9, 1.4, NOSE);
    dot(20.4, 24.3, hex("#ffd0dc"), 2);
    line(21, 26, 21, 27, K, 1);
    line(21, 27, 19, 29, K, 1); line(19, 29, 17, 28, K, 1); line(21, 27, 23, 29, K, 1); line(23, 29, 25, 28, K, 1);
    ell(11, 27, 2.7, 1.7, PINK); ell(31, 27, 2.7, 1.7, PINK);
    for (const s of [-1, 1]) {
      line(21 + s * 12, 25, 21 + s * 17.4, 23.6, WHITE, 1);
      line(21 + s * 12, 28, 21 + s * 17.4, 30.2, WHITE, 1);
      for (const [a, b] of [[5, 26], [6, 28.4], [4, 28.6]]) dot(21 + s * a, b, F1, 1);
    }
  }));
  const heart = part(() => {
    const m = M("a01850 d83c70 ff5c8a ff9cb8 ffd0dc");
    ell(32.9, 32.8, 1.6, 1.6, m, 0.08); ell(35.1, 32.8, 1.6, 1.6, m);
    poly([[31.4, 33.4], [36.6, 33.4], [34, 36.4]], m, 0.55, 0.3, 0);
    dot(32.6, 32.4, WHITE, 2);
  });

  function scene(f) {
    const t = (f + 30) % 48;
    const squeeze = t < 20 ? 0 : t < 28 ? (t - 20) / 8 : t < 36 ? 1 : t < 42 ? 1 - (t - 36) / 6 * 1.2 : -0.2 * (48 - t) / 6;
    const puff = Math.max(0, squeeze);
    blit(tails[Math.round(Math.sin(f * TAU / N * 2) * 2) + 2]);
    blit(bodies(Math.round(squeeze * 10)));
    blit(feet);
    blit(heads[puff > 0.5 ? 1 : 0]);
    if (puff > 0.5) {
      const up = (t - 28) * 0.4;
      blit(heart, 47 - 34, 17 - up - 34);
      blit(heart, 56 - 34, 26 - up * 0.6 - 34);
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
return body_pillow_hi;
},
function(){
const toothpick_holder_hi = (() => {
  // 小鳥の爪楊枝入れ　12fps・48コマ
  const Z = 2.28, CY = 33.5;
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

  const WOOD = M("24100c 4a2318 733828 9c5230 c47a3e e6a65c ffd090", "woodv");
  const WOODH = M("2c1410 4a2318 733828 9c5230 c47a3e e6a65c ffd090", "wood");
  const PICK = M("8a5c28 c8964c e8c074 ffe4a8 fff6dc");
  const BD = M("0e3048 1c5a78 2a86a8 3cb4c8 70dcdc c0f8f0 ecfffc", "gloss");
  const CREAM = M("a9805f d4ae86 f0d4ac fff0d4 fffaf0", "paper");
  const BEAK = M("8a5412 cf8d1e ffcb3d fff09a");
  const EYE = M("120a1c 251728 463050");
  const BLUSH = M("e06a70 ff9a8a ffc4b8");
  const HOLE = M("140a06 2c140e 4a2318");
  const G0 = hex("#8a5412"), G = hex("#ffcb3d"), G3 = hex("#fff09a"), W0 = hex("#4a2318"), W4 = hex("#e6a65c");
  const rim = part(() => { ell(46, 38, 12.6, 4, WOODH, 0.1); ell(46, 38, 10.8, 2.8, HOLE); });
  const picks = [[39, 24, 42, 38.6], [44, 19, 45, 39], [50, 22, 48, 39], [56, 27, 52, 38.4], [47, 26, 50, 39.4]].map(p => part(() => {
    cap(p[0], p[1], p[2], p[3], 0.75, 1.05, PICK, 0.06);
    dot(p[0] + (p[2] - p[0]) * 0.12, p[1] + (p[3] - p[1]) * 0.12, hex("#c8964c"), 2);
  }));
  const cup = part(() => {
    poly([[33.4, 38], [39, 40.8], [46, 41.4], [53, 40.8], [58.6, 38], [57, 59], [52, 62.4], [40, 62.4], [35, 59]], WOOD, 0.6, 0, 0);
    area(32, 36, 60, 63, (u, w, x, y) => {
      if (!T[y * size + x]) return 0;
      const n = cl((u - 46) / 12.6, -1, 1);
      return sh(WOOD, 0.56 - n * 0.3 + Math.exp(-(n + 0.45) * (n + 0.45) / 0.03) * 0.2 - (w > 59 ? 0.12 : 0), u, w, x, y);
    });
    for (let x = 33.8; x <= 58; x += 0.4) {
      const d = (x - 46) / 12.5, y = 38.2 + 3 * Math.sqrt(Math.max(0, 1 - d * d));
      dot(x, y, W4, 2);
      dot(x, y + 5, W0, 2); dot(x, y + 6.2, G, 2); dot(x, y + 7.4, W0, 2);
      if (y + 17 < 61) { dot(x, y + 16.6, W0, 2); dot(x, y + 17.6, W4, 1); }
    }
    for (let k = 0; k < 3; k++) {
      const x = 39 + k * 7;
      for (let j = 0; j < 5; j++) {
        const a = j * TAU / 5 - Math.PI / 2;
        dot(x + Math.cos(a) * 1.5, 53 + Math.sin(a) * 1.5, G3, 3);
      }
      dot(x, 53, G0, 2);
    }
  });
  const perch = part(() => {
    box(4, 50, 30, 6, 2.2, WOODH, 0.66, 0.3, 1.8);
    box(9, 56, 5, 6.2, 0.8, WOOD, 0.4, 0.3, 1);
  });
  const feet = part(() => {
    cap(19, 43, 18, 49.4, 0.9, 0.9, BEAK); cap(25, 43, 26, 49.4, 0.9, 0.9, BEAK);
    for (const x of [18, 26]) for (const s of [-2.6, 0.4, 2.6]) cap(x, 49.2, x + s, 49.9, 0.7, 0.5, BEAK);
  });
  const tail = part(() => {
    poly([[13, 34], [2.8, 23.6], [5, 35.4], [13, 43]], BD, 0.44, 0.36, 1.2);
    line(4.6, 26, 12.6, 37, BD.r[15], 1); line(5.4, 31, 11.6, 39.6, BD.r[4], 1);
  });
  const bird = part(() => {
    blit(part(() => {
      ell(21, 36, 11.2, 10.2, BD);
      ell(27, 25, 9.2, 8.7, BD, 0.02);
      area(20, 31, 33, 46, (u, w, x, y) => {
        const a = (u - 26) / 6, b = (w - 38.4) / 7;
        const c = (u - 21) / 11.2, d = (w - 36) / 10.2;
        return a * a + b * b < 1 && c * c + d * d < 0.96 ? sh(CREAM, 0.84 - a * 0.14 - b * 0.22, u, w, x, y) : 0;
      });
    }));
    blit(part(() => {
      ell(17, 36, 7.2, 5.2, BD, -0.04);
      line(13, 37, 21.6, 39.4, BD.r[3], 1); line(12.4, 35, 21.6, 36.8, BD.r[3], 1); line(14, 33.4, 21, 34.4, BD.r[18], 1);
    }));
    ell(30, 23, 2.4, 2.8, EYE); dot(29.2, 22, WHITE, 3); dot(30.8, 24.2, hex("#70dcdc"), 1);
    ell(28, 29, 2.4, 1.6, BLUSH);
    cap(25.4, 17.4, 22, 12.8, 0.9, 0.5, BD); cap(27, 17, 27.4, 12.6, 0.9, 0.5, BD, 0.1);
    blit(part(() => {
      poly([[35, 22.8], [43.4, 27], [35, 30.4]], BEAK, 0.68, 0.45, 0.9);
      line(35.6, 26.8, 41.6, 27, G0, 1);
    }));
  }, true);
  const held = part(() => { cap(36, 33, 46, 20, 0.8, 1.1, PICK, 0.08); dot(44.8, 21.6, hex("#c8964c"), 2); });

  function scene(f) {
    let bow = 0, lift = 0;
    const smooth = u => u * u * (3 - 2 * u);
    const t = (f + 28) % 48;
    if (t < 8) bow = 0;
    else if (t < 16) bow = smooth((t - 8) / 8);
    else if (t < 24) { bow = 1 - smooth((t - 16) / 8); lift = 1; }
    else if (t < 36) { lift = 1; bow = -0.25; }
    else if (t < 44) { bow = smooth((t - 36) / 8) * 1.25 - 0.25; lift = 1; }
    else bow = 1 - smooth((t - 44) / 4);
    blit(rim);
    picks.forEach((s, i) => { if (!(i === 0 && lift)) blit(s); });
    blit(cup);
    blit(perch);
    blit(feet);
    const a = bow * 0.75;
    warp(tail, a, 22, 44);
    warp(bird, a, 22, 44);
    if (lift) warp(held, a, 22, 44);
    if (t >= 26 && t < 36) spark(56, 12, t % 4 < 2 ? 3 : 2, G);
    if (t >= 28 && t < 34) spark(8, 14, 2, hex("#63aef5"));
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return toothpick_holder_hi;
},
function(){
const rewind_clock_fx_hi = (() => {
  // 時の巻き戻し　12fps・48コマ
  const Z = 2.21, CY = 34;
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

  const GOLD = M("3c2008 6a3c0c b4761a e8ac2c ffd456 fff6b0 fffde8", "metal");
  const FACE = M("6aa8d8 a4d4f4 cdeeff e4f8ff f8feff", "gloss");
  const HANDB = M("101c48 1c2f6b 2a50a8 3b7ddd", "gloss");
  const HANDV = M("1c1038 3a2468 58409c 7c60c4", "gloss");
  const B = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"].map(hex);
  const SAND = [hex("#8a5412"), hex("#cf8d1e"), hex("#ffcb3d"), hex("#fff09a")];
  const cx = 34, cy = 34;
  const dial = part(() => {
    box(31, 5, 7, 6, 1.6, GOLD, 0.64, 0.3, 1.4);
    for (let x = 32; x < 37.5; x += 1.4) line(x, 6, x, 8.6, hex("#8a5412"), 1);
    ell(cx, cy, 24.2, 24.2, GOLD);
    ell(cx, cy, 22, 22, GOLD, 0.18);
    ell(cx, cy, 20.8, 20.8, GOLD, -0.28);
    ell(cx, cy, 19.8, 19.8, FACE, -0.06);
    ell(cx - 1, cy - 1, 16.6, 16.6, FACE, 0.1);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.39;
      ell(cx + Math.cos(a) * 22.2, cy + Math.sin(a) * 22.2, 1, 1, GOLD, 0.3);
    }
    for (let k = 0; k < 60; k++) if (k % 5) {
      const a = k * TAU / 60;
      dot(cx + Math.cos(a) * 18.2, cy + Math.sin(a) * 18.2, B[2], 1);
    }
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12, big = k % 3 === 0;
      const r = big ? 14.6 : 16.4;
      cap(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * 18, cy + Math.sin(a) * 18, big ? 1 : 0.6, big ? 1 : 0.6, HANDB);
    }
  });
  const minute = part(() => { cap(cx, cy, cx + 16, cy, 1.5, 0.6, HANDB, 0.06); ell(cx - 0.5, cy, 1.5, 1.5, HANDB); cap(cx - 4, cy, cx, cy, 1, 1, HANDB); });
  const hour = part(() => { cap(cx, cy, cx + 11, cy, 2, 0.8, HANDV, 0.06); ell(cx + 7.4, cy, 2.2, 2.2, HANDV); ell(cx + 7.4, cy, 0.9, 0.9, FACE); });
  const hub = part(() => { ell(cx, cy, 3.1, 3.1, GOLD); ell(cx, cy, 1.2, 1.2, GOLD, -0.3); dot(cx - 1.2, cy - 1.2, WHITE, 2); });

  function scene(f) {
    const ph = f * TAU / N;
    blit(dial);
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 60; i++) {
        const a = k * TAU / 3 - ph * 2 + i * 0.033, r = 4 + i * 0.22;
        dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, i < 22 ? B[4] : hex("#8fcaf6"), i > 12 && i < 46 ? 2 : 1);
      }
    }
    for (let k = 3; k >= 1; k--) {
      const a = -Math.PI / 2 - ph * 4 + k * 0.22;
      line(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, cx + Math.cos(a) * 15.4, cy + Math.sin(a) * 15.4, k === 1 ? B[2] : B[3], k === 3 ? 1 : 2);
    }
    warp(minute, -Math.PI / 2 - ph * 4, cx, cy);
    warp(hour, Math.PI - 0.5 - ph, cx, cy);
    blit(hub);
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 16) % 48) / 48, r = 31 - t * 6;
      const n = 420;
      for (let i = 0; i < n; i++) {
        const seg = (i % 140) / 140;
        if (seg < 0.44) continue;
        const a = i * TAU / n - ph + k;
        const c = t < 0.35 ? B[1] : t < 0.7 ? B[2] : B[3];
        dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, c, seg > 0.66 ? 2 : 1);
        if (seg > 0.8) dot(cx + Math.cos(a) * (r - 0.9), cy + Math.sin(a) * (r - 0.9), seg > 0.92 ? B[4] : c, 2);
      }
    }
    for (let i = 0; i < 20; i++) {
      const t = ((f + i * 11) % 24) / 24, s = i % 2 ? 1 : -1;
      const x = cx + s * (20 + (i * 5) % 11) + Math.sin(t * TAU + i) * 1.5;
      const y = 62 - t * 54 - (i % 4);
      dot(x, y, SAND[i % 3 ? 2 : 1], 2);
      dot(x, y + 0.9, SAND[1], 2);
      dot(x, y + 2, SAND[0], 1);
      if (i % 4 === 0) dot(x + 0.9, y, SAND[3], 2);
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
return rewind_clock_fx_hi;
},
function(){
const ofuda_storm_hi = (() => {
  // 舞い飛ぶ護符の嵐　12fps・48コマ
  const Z = 2.28, CY = 34;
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

  const PAPER = M("b4a48c dcd4c4 f4efe4 fffdf4 ffffff", "paper");
  const HOTP = M("d88a70 ffb4a0 ffdcc4 fff0d4 fffaf0", "paper");
  const ORB = M("3c1060 661a90 a45cd8 e0b4ff ffffff");
  const FIRE = M("8c1208 d02418 ff3a28 ff7a40 ffb040");
  const Y = M("e06a18 ffcb3d fff09a ffffff");
  const cx = 34, cy = 34;
  const talismans = [false, true].map(red => part(() => {
    const m = red ? HOTP : PAPER;
    box(30, 26, 9, 17, 0.5, m, 0.74, 0.22, 1);
    line(37.6, 27, 37.6, 42, m.r[5], 2);
    const c = hex(red ? "#ff2a1e" : "#c8242c"), d = hex(red ? "#a3100c" : "#8c1620");
    line(32, 28, 36, 28, c, 2); line(34, 28, 34, 39.6, c, 2);
    line(32, 31, 36, 31, c, 1); line(32, 31, 32, 33, c, 1); line(36, 31, 36, 32, c, 1);
    line(36, 33, 32, 36, c, 2);
    line(32, 38, 36, 38, c, 1); line(32.4, 39.4, 35.6, 39.4, d, 1);
    dot(32, 40.6, d, 2); dot(36, 40.6, d, 2); dot(34, 28, d, 2);
    for (const x of [31, 37]) line(x, 27, x, 29, d, 1);
  }));
  const calm = part(() => { ell(cx, cy, 3.2, 3.2, ORB); dot(cx - 1, cy - 1, WHITE, 2); });
  const blaze = Array.from({ length: 6 }, (_, i) => () => memo("z" + i, () => {
    const r = 3 + i * 0.35, p = [];
    for (let k = 0; k < 20; k++) {
      const a = k * TAU / 20 + i * 0.3, q = k % 2 ? r * 0.9 : r * 1.45;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    poly(p, FIRE, 0.6, 0.2, 0);
    ell(cx, cy, r, r, FIRE, 0.12);
    ell(cx, cy, r * 0.65, r * 0.65, Y, 0.05);
    ell(cx, cy, r * 0.3, r * 0.3, Y, 0.5);
  }));

  function scene(f) {
    const ph = f * TAU / N;
    let aim = 0, red = 0, rad = 21;
    if (f >= 24 && f < 30) aim = (f - 24) / 6;
    else if (f >= 30 && f < 36) { aim = 1; red = 1; rad = 21 - (f - 29) * 0.7; }
    else if (f >= 36 && f < 40) { aim = 1; red = 1; rad = 17 + (f - 35) * 1.6; }
    else if (f >= 40) { const u = (48 - f) / 8; aim = u; rad = 21 + 2.4 * u; }
    const sw = (red ? ["#ffcb3d", "#ff5a48", "#c8242c"] : ["#e0b4ff", "#9c6cd0", "#661a90"]).map(hex);
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < 60; i++) {
        const a = k * TAU / 4 + ph * 2 + i * 0.035, r = 4.5 + i * 0.17;
        dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, sw[i < 22 ? 0 : i < 46 ? 1 : 2], i > 10 && i < 44 ? 2 : 1);
      }
    }
    for (let k = 0; k < 7; k++) {
      const a = k * TAU / 7 + ph;
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      const swirl = a + 0.5 + 0.3 * Math.sin(ph * 3 + k * 2);
      let d = a + Math.PI / 2 - swirl;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      warp(talismans[red], swirl + d * aim, 34, 34, x - 34, y - 34);
    }
    if (red) {
      blit(blaze[f % 6]());
      for (let k = 0; k < 7; k++) {
        const a = k * TAU / 7 + ph + TAU / 14;
        for (let r = 8; r < 17; r += 0.4) dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, hex(r < 11 ? "#ffcb3d" : r < 14 ? "#ff7a40" : "#ff5a48"), r < 13 ? 2 : 1);
      }
    } else blit(calm);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 - ph * 2;
      if ((f + i * 3) % 12 < 6) spark(cx + Math.cos(a) * 29.4, cy + Math.sin(a) * 29.4, 1.2, hex(red ? "#ff5a48" : "#ffcb3d"));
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
return ofuda_storm_hi;
},
function(){
const car_carrier_hi = (() => {
  // 車を積むキャリアカー　12fps・48コマ
  const Z = 2.3, CY = 34.5;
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

  const STEEL = M("2a2842 4a4864 74788e a8aec2 e0e4f0 ffffff", "metal");
  const CAB = M("101c48 1c2f6b 2a50a8 3b7ddd 63aef5 b4e0ff", "gloss");
  const GLASS = M("2a50a8 63aef5 b4e0ff e4f8ff ffffff", "gloss");
  const TIRE = M("0c0a12 16121e 2c2840 46405c 6a6484");
  const HUB = M("5e5e7c 8a8ea8 b9c0d4 e8ecf6 ffffff");
  const CARS = ["6a3c0c 8a5412 cf8d1e ffcb3d fff09a fffbe0", "103820 174a2c 23753a 3aa845 74cf4e c4f07a",
    "4a0814 6e0f1e a3162a ec3d3c ff7a62 ffc0b0", "300850 661a90 8a3cc0 a45cd8 e0b4ff f4e0ff"].map(c => M(c, "gloss"));
  const GR1 = hex("#5e5e7c"), GR3 = hex("#b9c0d4"), B1 = hex("#2a50a8"), K = hex("#251728");
  const cars = CARS.map((c, i) => part(() => {
    const x = 10, y = 20;
    poly([[x + 3.8, y - 0.4], [x + 13.2, y - 0.4], [x + 16, y + 3.8], [x + 18.4, y + 5], [x + 18.4, y + 9.2], [x - 0.4, y + 9.2], [x - 0.4, y + 4.8], [x + 2, y + 3.6]], c, 0.6, 0.45, 1.6);
    poly([[x + 4.2, y + 1.2], [x + 8.2, y + 1.2], [x + 8.2, y + 4.4], [x + 2.8, y + 4.4]], GLASS, 0.6, 0.6, 0);
    poly([[x + 9.6, y + 1.2], [x + 12.8, y + 1.2], [x + 14.8, y + 4.4], [x + 9.6, y + 4.4]], GLASS, 0.34, 0.6, 0);
    line(x + 4.4, y + 3.4, x + 6, y + 1.6, WHITE, 1); line(x + 10.2, y + 3.4, x + 11.6, y + 1.6, WHITE, 1);
    line(x + 0.4, y + 6.2, x + 17.6, y + 6.2, c.r[18], 1);
    line(x + 9, y + 1, x + 9, y + 8.4, c.r[2], 1);
    line(x + 10, y + 5.6, x + 11.6, y + 5.6, K, 1);
    ell(x + 17.4, y + 6, 0.9, 1, HUB, 0.3); dot(x + 17.4, y + 6, hex("#fff09a"), 2);
    line(x, y + 5.4, x, y + 6.8, hex("#ff5a48"), 2);
    for (const wx of [x + 4, x + 14]) { ell(wx, y + 9, 2.6, 2.6, TIRE); ell(wx, y + 9, 1.2, 1.2, HUB); }
  }));
  const posts = part(() => {
    for (const x of [5, 25, 45]) cap(x, 26, x, 47, 1.1, 1.1, STEEL);
    cap(25, 30, 35, 46, 0.7, 0.7, STEEL, -0.1);
  });
  const deckTop = part(() => {
    box(3, 29, 44, 3.2, 0.4, STEEL, 0.7, 0.2, 1);
    for (let x = 5; x < 46; x += 4) dot(x, 30.2, K, 2);
  });
  const deckLow = part(() => {
    box(3, 47, 46, 5.2, 1, STEEL, 0.52, 0.3, 1.4);
    for (let x = 6; x < 46; x += 5) { box(x, 49, 2.2, 1.4, 0.3, TIRE, 0.4, 0, 0); }
    line(4, 47.6, 47, 47.6, WHITE, 1);
    box(4, 51, 3, 2, 0.3, CARS[2], 0.6, 0, 0.6);
  });
  const cab = part(() => {
    poly([[47.6, 25.6], [58.4, 25.6], [63.4, 36], [63.4, 53.4], [46.6, 53.4], [46.6, 26.8]], CAB, 0.62, 0.34, 2);
    poly([[49.6, 29.6], [57.4, 29.6], [60.6, 37.4], [49.6, 37.4]], GLASS, 0.56, 0.7, 0.8);
    line(51, 36, 55.6, 30.6, WHITE, 2); line(54.4, 36, 56.6, 33.4, WHITE, 1);
    line(48, 40, 62.6, 40, WHITE, 2);
    line(52, 39, 52, 49.6, B1, 1); line(60.4, 39, 60.4, 49.6, B1, 1);
    box(53.6, 42.6, 3.4, 1.4, 0.5, STEEL, 0.7, 0, 0.5);
    box(61, 45, 2.2, 3, 0.6, CARS[0], 0.84, 0.2, 0.6);
    box(58, 50, 6, 3.2, 0.8, STEEL, 0.66, 0.3, 1);
    for (let y = 43; y < 49; y += 1.6) line(47.6, y, 50, y, hex("#1c2f6b"), 1);
    box(50, 23.6, 6, 2, 0.8, CARS[0], 0.7, 0.2, 0.8);
  });
  const stack = part(() => { cap(46, 25, 46, 45, 1.25, 1.25, STEEL); ell(46, 24.6, 1.6, 0.9, TIRE); });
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
    const j = k => Math.floor((f + k * 5) / 4) % 2 ? -0.6 : 0;
    blit(posts);
    blit(cars[0], -4, 16 + j(0));
    blit(cars[1], 16, 16 + j(1));
    blit(deckTop);
    blit(cars[2], -5, -3 + j(2));
    blit(cars[3], 16, -3 + j(3));
    blit(deckLow);
    blit(cab);
    blit(stack);
    for (const x of [11, 22, 39, 55]) blit(wheels[f % 4], x - 34, 55 - 34);
    for (let k = 0; k < 6; k++) {
      const x = 62 - ((f * 3 + k * 12) % 60);
      line(x, 62.4, x + 3, 62.4, GR3, 1); line(x + 0.6, 63.2, x + 2.4, 63.2, GR1, 1);
    }
    if (f % 24 < 8) spark(52, 31, f % 24 < 4 ? 2 : 1.2, hex("#b4e0ff"));
  }

  return function(frame = 0) {
    fb.fill(0);
    T = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return car_carrier_hi;
}
]);
