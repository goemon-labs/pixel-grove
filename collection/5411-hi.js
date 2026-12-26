window.pixelBatch("5411-hi",[
function(){
const rotary_evaporator_hi = (() => {
  // ロータリーエバポレーター　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [], post = [], cache = {};
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function col(c) {
    if (typeof c === "number") return c;
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255); }
    return p;
  }
  // 暗→明の色から11段階の階調を作る。tex は質感、gloss は照り返しの強さ
  function M(list, tex, gloss) {
    const src = list.map(col), r = new Uint32Array(11);
    for (let i = 0; i < 11; i++) {
      const f = i / 10 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    return { r, tex, gloss: gloss || 0 };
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
  // 質感
  const grain = (x, y) => Math.sin(y * 2.9 + vn(x * 0.13, y * 0.6) * 8) * 0.075 + (vn(x * 0.9, y * 3.5) - 0.5) * 0.08;
  const grainV = (x, y) => grain(y, x);
  const weave = (x, y, X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.04 : -0.04) + (h2(X, Y) - 0.5) * 0.06;
  const stone = (x, y, X, Y) => { const n = h2(X, Y); return (vn(x * 0.55, y * 0.55) - 0.5) * 0.17 + (n > 0.92 ? -0.1 : n > 0.85 ? 0.07 : 0); };
  const brush = (x, y) => (vn(x * 0.12, y * 3.2) - 0.5) * 0.13;
  const brushV = (x, y) => (vn(x * 3.2, y * 0.12) - 0.5) * 0.13;
  const skin = (x, y, X, Y) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.06 + (h2(X, Y) - 0.5) * 0.025;
  const paper = (x, y, X, Y) => (vn(X * 0.55, Y * 0.18) - 0.5) * 0.08 + (h2(X, Y) - 0.5) * 0.06;
  const food = (x, y, X, Y) => { const n = h2(X, Y); return (vn(X * 0.32, Y * 0.32) - 0.5) * 0.2 + (n > 0.93 ? 0.14 : n < 0.06 ? -0.14 : 0); };

  function set(X, Y, c) {
    T[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function paint(m, v, x, y, X, Y) {
    if (!m.r) return col(m);
    if (m.tex) v += m.tex(x, y, X, Y);
    const k = Math.floor(v * 10 + B4[(Y & 3) * 4 + (X & 3)] / 16 * 0.8 + 0.1);
    return m.r[k < 0 ? 0 : k > 10 ? 10 : k];
  }
  // 設計座標(0〜68)で範囲を走査する
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) set(X, Y, col(c));
      }
    }
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;
  function round(m, nx, ny, nz, x, y, X, Y) {
    const l = lit(nx, ny, nz);
    let v = 0.2 + 0.72 * l;
    if (m.gloss && l > 0) v += m.gloss * Math.pow(l, 12);
    if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
    return paint(m, v, x, y, X, Y);
  }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 面取りした平面。(nx,ny)は縁の外向き
  function face(m, base, nx, ny, k, x, y, X, Y) {
    let v = base;
    if (k > 0) {
      const ax = nx * k * 0.92, ay = ny * k * 0.92;
      v += (lit(ax, ay, Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay))) - 0.7) * 0.62;
    }
    return paint(m, v, x, y, X, Y);
  }
  // 角丸の箱。x,y,w,h は16bit版と同じ指定
  function box(x0, y0, w, h, m, r = 1.2, bev = 1.7, base = 0.62) {
    const cx = x0 + w / 2 - 0.5, cy = y0 + h / 2 - 0.5, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const sx = x - cx, sy = y - cy, qx = Math.abs(sx) - hw + r, qy = Math.abs(sy) - hh + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), o = Math.hypot(ox, oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o * Math.sign(sx); ny = oy / o * Math.sign(sy); }
      else if (qx > qy) nx = Math.sign(sx);
      else ny = Math.sign(sy);
      return face(m, base - sx / w * 0.12 - sy / h * 0.16, nx, ny, 1 + sd / bev, x, y, X, Y);
    });
  }
  function poly(p, m, bev = 1.3, base = 0.62) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    shape(ax, ay, bx, by, (x, y, X, Y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1)));
        const qx = xi + dx * t - x, qy = yi + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 1;
      return face(m, base - ((x - ax) / (bx - ax || 1) - 0.5) * 0.13 - ((y - ay) / (by - ay || 1) - 0.5) * 0.18, ex / d, ey / d, bev ? 1 - d / bev : 0, x, y, X, Y);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m) {
    const cx = x0 + w / 2 - 0.5;
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const nx = (x - cx) / (w / 2);
      return Math.abs(nx) > 1 || y < y0 - 0.5 || y > y0 + h - 0.5 ? 0 : round(m, nx, 0.05, Math.sqrt(1 - nx * nx), x, y, X, Y);
    });
  }
  const P = v => Math.round((v + 0.5) * Z - 0.5);
  // 画素単位の線(wは太さ)
  function ln(x0, y0, x1, y1, c, w = 1) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    const k = col(c), o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n) - o, Y = Math.round(Y0 + (Y1 - Y0) * i / n) - o;
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (X + a >= 0 && X + a < S && Y + b >= 0 && Y + b < S) set(X + a, Y + b, k);
      }
    }
  }
  function path(pts, c, w = 1) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  function ink(c) { return pack(18 + ((c & 255) * 0.2 | 0), 9 + (((c >> 8) & 255) * 0.16 | 0), 28 + (((c >> 16) & 255) * 0.2 | 0)); }
  // 独立した輪郭線を持つ部品として重ねる
  function part(fn) {
    const base = T, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const layer = T = pool.pop() || new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1), xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; continue; }
        const n = (y < S - 1 && layer[i + S]) || (x < S - 1 && layer[i + 1]) || (x > 0 && layer[i - 1]) || (y > 0 && layer[i - S]);
        if (n) base[i] = ink(n);
      }
    }
    for (let y = ya; y <= yb; y++) layer.fill(0, y * S + xa, y * S + xb + 1);
    pool.push(layer);
    T = base;
    if (bx1 >= 0) { bx0 = Math.min(o0, xa); by0 = Math.min(o1, ya); bx1 = Math.max(o2, xb); by1 = Math.max(o3, yb); }
    else { bx0 = o0; by0 = o1; bx1 = o2; by1 = o3; }
  }
  // 動かない絵は最初に一度だけ描いて保存する
  function sprite(fn) {
    const base = T, o = [bx0, by0, bx1, by1];
    const buf = T = new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const L = { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
    L.d = new Uint32Array(L.w * L.h);
    for (let j = 0; j < L.h; j++) L.d.set(buf.subarray((L.y + j) * S + L.x, (L.y + j) * S + L.x + L.w), j * L.w);
    T = base; [bx0, by0, bx1, by1] = o;
    return L;
  }
  function draw(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      const Y = oy + j;
      if (Y < 0 || Y >= S) continue;
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i], X = ox + i;
        if (c && X >= 0 && X < S) set(X, Y, c);
      }
    }
  }
  // 画素を逆写像して貼る(回転・伸縮用)。map(x,y)は元の設計座標を返す
  function warp(L, x0, y0, x1, y1, map) {
    shape(x0, y0, x1, y1, (x, y) => {
      const q = map(x, y), i = P(q[0]) - L.x, j = P(q[1]) - L.y;
      return i >= 0 && j >= 0 && i < L.w && j < L.h ? L.d[j * L.w + i] : 0;
    });
  }
  // 輪郭を付けない光・湯気・しぶき(nは画素の大きさ)
  function dot(x, y, c, n = 2) {
    const X = P(x) - (n >> 1), Y = P(y) - (n >> 1), k = col(c);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) post.push(X + a, Y + b, k);
  }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    const X = P(x), Y = P(y), a = col(c), b = col(core), len = Math.round(r * 2.5);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? a : b);
    for (let k = 2; k <= len; k++) {
      const q = k > len * 0.55 ? a : b;
      post.push(X - k, Y, q, X + k, Y, q, X, Y - k, q, X, Y + k, q);
    }
  }
  function flush() {
    data.set(fb);
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const glass = M(["#8cc4e0", "#b4def4", "#d4f0fc", "#ecfaff", "#ffffff"], null, 0.5);
  const rim = M(["#3c6c94", "#5a8cb4", "#7ab0d4", "#b8e0f4", "#eafaff"], null, 0.3);
  const steel = M(["#232c48", "#4a5474", "#7c8aaa", "#b8c6de", "#eef4ff"], brushV, 0.35);
  const slate = M(["#232c48", "#46567a", "#6c80a6", "#a8bcd8", "#dce8fa"], brush, 0.2);
  const bathM = M(["#2c3654", "#46567a", "#8fa0bc", "#d8e4f4", "#ffffff"], brush, 0.3);
  const oil = M(["#8a4808", "#b86010", "#d87818", "#ffac30", "#ffd870"], null, 0.3);
  const stand = sprite(() => {
    part(() => {
      cyl(33, 20, 4, 40, steel);
      box(24, 58, 22, 4, slate, 1.4, 1.4);
      box(32, 40, 6, 4, slate, 0.8, 1);
    });
    part(() => {
      seg(19, 39, 34, 23, 3, 3, rim);
      seg(19, 39, 34, 23, 1.9, 1.9, glass);
      ln(20, 37.2, 31.6, 25.6, "#ffffff");
      for (const q of [0.45, 0.78]) { const x = 19 + 15 * q, y = 39 - 16 * q; seg(x - 2.2, y - 2.2, x + 2.2, y + 2.2, 0.8, 0.8, slate); }
    });
  });
  const motor = sprite(() => {
    part(() => {
      box(29, 17, 13, 10, slate, 2, 2);
      box(31, 20, 4, 3, "#1c2438", 0.4, 0);
      for (let k = 0; k < 3; k++) ln(37, 20 + k * 2, 40, 20 + k * 2, "#46567a");
      ln(31.4, 20.6, 34, 20.6, "#58e878", 2); ln(31.4, 22, 33, 22, "#2a9a4c");
    });
  });
  const column = sprite(() => {
    part(() => {
      seg(40, 21, 47, 21, 2.4, 2.4, rim);
      ell(43, 21, 1, 2.8, steel);
      box(45, 6, 15, 33, M(["#4a84ac", "#7ab0d4", "#b8e0f4", "#d8f2fc", "#eafaff", "#ffffff"], null, 0), 4.5, 4);
      box(47.5, 3.8, 10, 3, rim, 1, 1.2);
    });
  });
  function scene(f, t, ph) {
    draw(stand);
    part(() => {
      ell(17, 42, 11, 11, rim);
      ell(17, 42, 9.6, 9.6, glass);
      shape(7, 40, 27, 53, (x, y, X, Y) => {
        const d = (x - 17) ** 2 + (y - 42) ** 2, s = 42 + (x - 17) * 0.1 + Math.sin(ph * 3 + x * 0.5);
        if (d > 90 || y < s) return 0;
        if (y < s + 0.6) return "#ffe490";
        return paint(oil, 0.75 - (y - 42) * 0.055 - (x - 17) * 0.018 - (d > 70 ? 0.14 : 0), x, y, X, Y);
      });
      for (let k = 0; k < 3; k++) {
        const a = ph * 4 + k * TAU / 3, c = Math.cos(a);
        if (Math.sin(a) > 0) ln(17 + c * 8, 45, 17 + c * 6, 49, "#ffe490", 2);
      }
      ell(13, 37, 2, 3, "#ffffff");
      ell(11.6, 41.6, 0.8, 1, "#ffffff");
    });
    part(() => {
      box(5, 47, 26, 13, bathM, 2, 2);
      box(6, 48, 23.4, 3, M(["#1c70b8", "#2e8cd0", "#4aa8e8", "#8cd0f8"], null), 0.5, 0.6);
      for (let x = 6; x < 29; x++) if ((x + Math.floor(f / 3)) % 6 < 2) { ln(x, 48, x + 0.6, 48, "#c4ecff"); ln(x + 1.4, 49.4, x + 2, 49.4, "#8cd0f8"); }
      box(8, 54, 10, 3.6, "#1c2a48", 0.6, 0);
      ln(9.4, 55.4, 12.4, 55.4, "#ff6a3a", 2); ln(14, 55.4, 16, 55.4, "#7a2c1c", 2);
      ell(24, 55.4, 2.4, 2.4, M(["#8a5408", "#d89420", "#ffcb3d", "#fff6c0"], null, 0.3));
      ln(24, 55.4, 24 + Math.cos(2.3) * 2, 55.4 - Math.sin(2.3) * 2, "#6e4408");
    });
    draw(motor);
    draw(column);
    part(() => {
      for (let y = 10; y < 35.5; y += 0.42) {
        const a = y * 0.9 - ph * 4, x = 52 + Math.sin(a) * 4.5, front = Math.cos(a) > 0;
        ln(x, y, x + 1, y, front ? "#2a78c4" : "#6cb0e4", front ? 3 : 2);
        if (front) ln(x, y - 0.4, x + 0.6, y - 0.4, "#8cd0f8");
      }
      ln(48, 8, 48, 17, "#ffffff", 3); ln(48, 20, 48, 23, "#ffffff", 3);
      ln(57.6, 10, 57.6, 34, "#d8f2fc");
    });
    part(() => {
      seg(52, 39, 52, 45, 1.8, 1.8, glass);
      ell(52, 52, 9, 9, rim);
      ell(52, 52, 7.8, 7.8, glass);
      const lv = 56 - Math.sin(ph);
      shape(44, lv - 0.5, 60, 60, (x, y, X, Y) => {
        const d = (x - 52) ** 2 + (y - 52) ** 2;
        if (d > 58 || y < lv) return 0;
        return y < lv + 0.6 ? "#c4ecff" : paint(oil2, 0.7 - (y - lv) * 0.09 - (x - 52) * 0.025, x, y, X, Y);
      });
      ell(49, 48, 1.6, 2.4, "#ffffff");
      box(49.4, 41.4, 5.2, 2.2, steel, 0.5, 0.7);
    });
    for (let k = 0; k < 3; k++) {
      const q = (t * 3 + k / 3) % 1;
      const x = 19 + q * 15, y = 39 - q * 16;
      dot(x, y, "#ffffff", 3); dot(x + 0.8, y + 0.4, "#8ab8d8"); dot(x - 0.2, y - 0.9, "#8ab8d8");
    }
    const d = (f % 16) / 16, y = 40 + d * d * 15;
    dot(52, y, "#1c6cc4", 3); dot(52, y - 0.9, "#6cc0ff"); dot(52.6, y - 0.2, "#c4ecff", 1); dot(52, y - 1.6, "#6cc0ff", 1);
  }
  const oil2 = M(["#14508c", "#1c70b8", "#4aa8e8", "#8cd0f8", "#c4ecff"], null);

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return rotary_evaporator_hi;
},
function(){
const gel_electrophoresis_hi = (() => {
  // 電気泳動のゲル槽　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [], post = [], cache = {};
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function col(c) {
    if (typeof c === "number") return c;
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255); }
    return p;
  }
  // 暗→明の色から11段階の階調を作る。tex は質感、gloss は照り返しの強さ
  function M(list, tex, gloss) {
    const src = list.map(col), r = new Uint32Array(11);
    for (let i = 0; i < 11; i++) {
      const f = i / 10 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    return { r, tex, gloss: gloss || 0 };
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
  // 質感
  const grain = (x, y) => Math.sin(y * 2.9 + vn(x * 0.13, y * 0.6) * 8) * 0.075 + (vn(x * 0.9, y * 3.5) - 0.5) * 0.08;
  const grainV = (x, y) => grain(y, x);
  const weave = (x, y, X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.04 : -0.04) + (h2(X, Y) - 0.5) * 0.06;
  const stone = (x, y, X, Y) => { const n = h2(X, Y); return (vn(x * 0.55, y * 0.55) - 0.5) * 0.17 + (n > 0.92 ? -0.1 : n > 0.85 ? 0.07 : 0); };
  const brush = (x, y) => (vn(x * 0.12, y * 3.2) - 0.5) * 0.13;
  const brushV = (x, y) => (vn(x * 3.2, y * 0.12) - 0.5) * 0.13;
  const skin = (x, y, X, Y) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.06 + (h2(X, Y) - 0.5) * 0.025;
  const paper = (x, y, X, Y) => (vn(X * 0.55, Y * 0.18) - 0.5) * 0.08 + (h2(X, Y) - 0.5) * 0.06;
  const food = (x, y, X, Y) => { const n = h2(X, Y); return (vn(X * 0.32, Y * 0.32) - 0.5) * 0.2 + (n > 0.93 ? 0.14 : n < 0.06 ? -0.14 : 0); };

  function set(X, Y, c) {
    T[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function paint(m, v, x, y, X, Y) {
    if (!m.r) return col(m);
    if (m.tex) v += m.tex(x, y, X, Y);
    const k = Math.floor(v * 10 + B4[(Y & 3) * 4 + (X & 3)] / 16 * 0.8 + 0.1);
    return m.r[k < 0 ? 0 : k > 10 ? 10 : k];
  }
  // 設計座標(0〜68)で範囲を走査する
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) set(X, Y, col(c));
      }
    }
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;
  function round(m, nx, ny, nz, x, y, X, Y) {
    const l = lit(nx, ny, nz);
    let v = 0.2 + 0.72 * l;
    if (m.gloss && l > 0) v += m.gloss * Math.pow(l, 12);
    if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
    return paint(m, v, x, y, X, Y);
  }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 面取りした平面。(nx,ny)は縁の外向き
  function face(m, base, nx, ny, k, x, y, X, Y) {
    let v = base;
    if (k > 0) {
      const ax = nx * k * 0.92, ay = ny * k * 0.92;
      v += (lit(ax, ay, Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay))) - 0.7) * 0.62;
    }
    return paint(m, v, x, y, X, Y);
  }
  // 角丸の箱。x,y,w,h は16bit版と同じ指定
  function box(x0, y0, w, h, m, r = 1.2, bev = 1.7, base = 0.62) {
    const cx = x0 + w / 2 - 0.5, cy = y0 + h / 2 - 0.5, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const sx = x - cx, sy = y - cy, qx = Math.abs(sx) - hw + r, qy = Math.abs(sy) - hh + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), o = Math.hypot(ox, oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o * Math.sign(sx); ny = oy / o * Math.sign(sy); }
      else if (qx > qy) nx = Math.sign(sx);
      else ny = Math.sign(sy);
      return face(m, base - sx / w * 0.12 - sy / h * 0.16, nx, ny, 1 + sd / bev, x, y, X, Y);
    });
  }
  function poly(p, m, bev = 1.3, base = 0.62) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    shape(ax, ay, bx, by, (x, y, X, Y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1)));
        const qx = xi + dx * t - x, qy = yi + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 1;
      return face(m, base - ((x - ax) / (bx - ax || 1) - 0.5) * 0.13 - ((y - ay) / (by - ay || 1) - 0.5) * 0.18, ex / d, ey / d, bev ? 1 - d / bev : 0, x, y, X, Y);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m) {
    const cx = x0 + w / 2 - 0.5;
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const nx = (x - cx) / (w / 2);
      return Math.abs(nx) > 1 || y < y0 - 0.5 || y > y0 + h - 0.5 ? 0 : round(m, nx, 0.05, Math.sqrt(1 - nx * nx), x, y, X, Y);
    });
  }
  const P = v => Math.round((v + 0.5) * Z - 0.5);
  // 画素単位の線(wは太さ)
  function ln(x0, y0, x1, y1, c, w = 1) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    const k = col(c), o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n) - o, Y = Math.round(Y0 + (Y1 - Y0) * i / n) - o;
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (X + a >= 0 && X + a < S && Y + b >= 0 && Y + b < S) set(X + a, Y + b, k);
      }
    }
  }
  function path(pts, c, w = 1) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  function ink(c) { return pack(18 + ((c & 255) * 0.2 | 0), 9 + (((c >> 8) & 255) * 0.16 | 0), 28 + (((c >> 16) & 255) * 0.2 | 0)); }
  // 独立した輪郭線を持つ部品として重ねる
  function part(fn) {
    const base = T, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const layer = T = pool.pop() || new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1), xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; continue; }
        const n = (y < S - 1 && layer[i + S]) || (x < S - 1 && layer[i + 1]) || (x > 0 && layer[i - 1]) || (y > 0 && layer[i - S]);
        if (n) base[i] = ink(n);
      }
    }
    for (let y = ya; y <= yb; y++) layer.fill(0, y * S + xa, y * S + xb + 1);
    pool.push(layer);
    T = base;
    if (bx1 >= 0) { bx0 = Math.min(o0, xa); by0 = Math.min(o1, ya); bx1 = Math.max(o2, xb); by1 = Math.max(o3, yb); }
    else { bx0 = o0; by0 = o1; bx1 = o2; by1 = o3; }
  }
  // 動かない絵は最初に一度だけ描いて保存する
  function sprite(fn) {
    const base = T, o = [bx0, by0, bx1, by1];
    const buf = T = new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const L = { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
    L.d = new Uint32Array(L.w * L.h);
    for (let j = 0; j < L.h; j++) L.d.set(buf.subarray((L.y + j) * S + L.x, (L.y + j) * S + L.x + L.w), j * L.w);
    T = base; [bx0, by0, bx1, by1] = o;
    return L;
  }
  function draw(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      const Y = oy + j;
      if (Y < 0 || Y >= S) continue;
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i], X = ox + i;
        if (c && X >= 0 && X < S) set(X, Y, c);
      }
    }
  }
  // 画素を逆写像して貼る(回転・伸縮用)。map(x,y)は元の設計座標を返す
  function warp(L, x0, y0, x1, y1, map) {
    shape(x0, y0, x1, y1, (x, y) => {
      const q = map(x, y), i = P(q[0]) - L.x, j = P(q[1]) - L.y;
      return i >= 0 && j >= 0 && i < L.w && j < L.h ? L.d[j * L.w + i] : 0;
    });
  }
  // 輪郭を付けない光・湯気・しぶき(nは画素の大きさ)
  function dot(x, y, c, n = 2) {
    const X = P(x) - (n >> 1), Y = P(y) - (n >> 1), k = col(c);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) post.push(X + a, Y + b, k);
  }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    const X = P(x), Y = P(y), a = col(c), b = col(core), len = Math.round(r * 2.5);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? a : b);
    for (let k = 2; k <= len; k++) {
      const q = k > len * 0.55 ? a : b;
      post.push(X - k, Y, q, X + k, Y, q, X, Y - k, q, X, Y + k, q);
    }
  }
  function flush() {
    data.set(fb);
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const shell = M(["#6480a8", "#8fa8cc", "#c4d8ec", "#e4f0fc", "#ffffff"], null, 0.3);
  const buffer = M(["#1c5c98", "#2a7cc0", "#4ab0e8", "#80ccf4", "#c4ecff"], (x, y) => (vn(x * 0.35, y * 0.9) - 0.5) * 0.14);
  const gel = M(["#6cb4d8", "#94d0ec", "#bce8f8", "#dcf6fc", "#f4feff"], stone);
  const blackM = M(["#10101c", "#1c1c2c", "#3a3a54", "#7c7c9c", "#c0c0d8"], null, 0.35);
  const redM = M(["#4c0610", "#8a0c1c", "#d8202c", "#ff7a70", "#ffd0c8"], null, 0.35);
  const tank = sprite(() => {
    part(() => {
      poly([[13, 16], [55, 16], [61, 52], [7, 52]], shell, 2.4, 0.66);
      poly([[7, 52], [61, 52], [59, 60], [9, 60]], M(["#46628c", "#6480a8", "#8fa8cc", "#c4d8ec"], brush), 2);
      ln(11, 54, 56, 54, "#dcecfc");
      for (const x of [14, 54]) ell(x, 57, 1.1, 1.1, shell);
      ln(28, 57, 40, 57, "#46628c", 2);
      poly([[15, 18], [53, 18], [58, 50], [10, 50]], buffer, 1.6, 0.56);
      ln(14, 19, 53, 19, "#2a7cc0", 3);
    });
    part(() => {
      poly([[18, 22], [50, 22], [54, 47], [14, 47]], gel, 1.2, 0.68);
      poly([[14, 47], [54, 47], [54, 49.4], [14, 49.4]], M(["#3c84ac", "#6cb4d8", "#a4d8f0"]), 0.6);
      ln(19, 22, 49, 22, "#eefcff", 2);
    });
  });
  const lids = sprite(() => {
    part(() => {
      box(8, 10, 9, 8, blackM, 2.2, 2.2); box(51, 10, 9, 8, redM, 2.2, 2.2);
      ln(10.6, 14, 14, 14, "#c0c0d8"); ln(53.6, 14, 57, 14, "#ffd0c8"); ln(55.3, 12.4, 55.3, 15.8, "#ffd0c8");
    });
    part(() => {
      for (const s of [[[12, 9], [14, 6], [19, 4.8], [24, 5], [28, 10]], [[55, 9], [53, 6], [48, 4.8], [43, 5], [39, 10]]]) {
        const m = s[0][0] < 34 ? blackM : redM;
        for (let i = 1; i < s.length; i++) seg(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], 1.2, 1.2, m);
      }
    });
    part(() => {
      box(25, 8, 7, 6, blackM, 1.4, 1.5); box(36, 8, 7, 6, redM, 1.4, 1.5);
      ell(28, 9, 1.1, 1.1, shell); ell(39, 9, 1.1, 1.1, shell);
    });
  });
  function scene(f, t, ph) {
    draw(tank);
    const cols = [["#a0204c", "#f0407c", "#ffd8ec"], ["#54249c", "#8a4ae0", "#e4d0ff"], ["#146434", "#2a9a54", "#c8f4d8"], ["#a04808", "#f07818", "#ffe4c4"], ["#163c90", "#2a5ad8", "#ccdcff"]];
    for (let k = 0; k < 5; k++) {
      const u = k - 2, xat = y => 34 + u * (6 + (y - 22) / 25 * 1.6);
      box(xat(24) - 2.4, 23.6, 5, 2.4, "#2c4a70", 0.5, 0);
      ln(xat(24) - 2, 26.2, xat(24) + 2, 26.2, "#eefcff");
      const phase = [0, 0.37, 0.16, 0.55, 0.28][k];
      for (let j = 0; j < 3; j++) {
        const q = (t + phase + j / 3) % 1, y = 27 + q * 18, x = xat(y);
        const w = q > 0.9 || q < 0.05 ? 1.5 : 2.4;
        ln(x - w, y + 0.2, x + w, y + 0.2, cols[k][0], 4);
        ln(x - w, y, x + w, y, cols[k][1], 3);
        if (w > 2) ln(x - 1.4, y - 0.4, x + 0.2, y - 0.4, cols[k][2]);
        for (let n = -2; n <= 2; n++) dot(x + n, y - 1.2 - (n & 1) * 0.3, cols[k][1], 1);
      }
    }
    for (let k = 0; k < 3; k++) {
      const x = 11 + ((k * 17 + f) % 48);
      if (x < 54) { dot(x, 48 + (k % 2), "#e8fcff"); dot(x + 1, 48 + (k % 2), "#e8fcff", 1); }
    }
    draw(lids);
    if (f % 12 < 6) path([[34.4, 8.6], [33, 11], [34.6, 11], [33, 14]], "#ffe466", 2);
    if (f % 12 < 6) { dot(34.6, 8.2, "#ffcb3d"); dot(32.8, 14.4, "#ffcb3d"); }
    for (let k = 0; k < 4; k++) {
      const q = (t * 2 + k / 4) % 1;
      for (const b of [[9 + k % 2 * 2 + k, 46 - q * 18], [59 - k % 2 * 2 - k, 46 - q * 14]]) { dot(b[0], b[1], "#d8f4ff", 3); dot(b[0] - 0.3, b[1] - 0.3, "#ffffff", 1); }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return gel_electrophoresis_hi;
},
function(){
const polarizer_rainbow_hi = (() => {
  // 偏光板の虹模様　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [], post = [], cache = {};
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function col(c) {
    if (typeof c === "number") return c;
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255); }
    return p;
  }
  // 暗→明の色から11段階の階調を作る。tex は質感、gloss は照り返しの強さ
  function M(list, tex, gloss) {
    const src = list.map(col), r = new Uint32Array(11);
    for (let i = 0; i < 11; i++) {
      const f = i / 10 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    return { r, tex, gloss: gloss || 0 };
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
  // 質感
  const grain = (x, y) => Math.sin(y * 2.9 + vn(x * 0.13, y * 0.6) * 8) * 0.075 + (vn(x * 0.9, y * 3.5) - 0.5) * 0.08;
  const grainV = (x, y) => grain(y, x);
  const weave = (x, y, X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.04 : -0.04) + (h2(X, Y) - 0.5) * 0.06;
  const stone = (x, y, X, Y) => { const n = h2(X, Y); return (vn(x * 0.55, y * 0.55) - 0.5) * 0.17 + (n > 0.92 ? -0.1 : n > 0.85 ? 0.07 : 0); };
  const brush = (x, y) => (vn(x * 0.12, y * 3.2) - 0.5) * 0.13;
  const brushV = (x, y) => (vn(x * 3.2, y * 0.12) - 0.5) * 0.13;
  const skin = (x, y, X, Y) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.06 + (h2(X, Y) - 0.5) * 0.025;
  const paper = (x, y, X, Y) => (vn(X * 0.55, Y * 0.18) - 0.5) * 0.08 + (h2(X, Y) - 0.5) * 0.06;
  const food = (x, y, X, Y) => { const n = h2(X, Y); return (vn(X * 0.32, Y * 0.32) - 0.5) * 0.2 + (n > 0.93 ? 0.14 : n < 0.06 ? -0.14 : 0); };

  function set(X, Y, c) {
    T[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function paint(m, v, x, y, X, Y) {
    if (!m.r) return col(m);
    if (m.tex) v += m.tex(x, y, X, Y);
    const k = Math.floor(v * 10 + B4[(Y & 3) * 4 + (X & 3)] / 16 * 0.8 + 0.1);
    return m.r[k < 0 ? 0 : k > 10 ? 10 : k];
  }
  // 設計座標(0〜68)で範囲を走査する
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) set(X, Y, col(c));
      }
    }
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;
  function round(m, nx, ny, nz, x, y, X, Y) {
    const l = lit(nx, ny, nz);
    let v = 0.2 + 0.72 * l;
    if (m.gloss && l > 0) v += m.gloss * Math.pow(l, 12);
    if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
    return paint(m, v, x, y, X, Y);
  }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 面取りした平面。(nx,ny)は縁の外向き
  function face(m, base, nx, ny, k, x, y, X, Y) {
    let v = base;
    if (k > 0) {
      const ax = nx * k * 0.92, ay = ny * k * 0.92;
      v += (lit(ax, ay, Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay))) - 0.7) * 0.62;
    }
    return paint(m, v, x, y, X, Y);
  }
  // 角丸の箱。x,y,w,h は16bit版と同じ指定
  function box(x0, y0, w, h, m, r = 1.2, bev = 1.7, base = 0.62) {
    const cx = x0 + w / 2 - 0.5, cy = y0 + h / 2 - 0.5, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const sx = x - cx, sy = y - cy, qx = Math.abs(sx) - hw + r, qy = Math.abs(sy) - hh + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), o = Math.hypot(ox, oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o * Math.sign(sx); ny = oy / o * Math.sign(sy); }
      else if (qx > qy) nx = Math.sign(sx);
      else ny = Math.sign(sy);
      return face(m, base - sx / w * 0.12 - sy / h * 0.16, nx, ny, 1 + sd / bev, x, y, X, Y);
    });
  }
  function poly(p, m, bev = 1.3, base = 0.62) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    shape(ax, ay, bx, by, (x, y, X, Y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1)));
        const qx = xi + dx * t - x, qy = yi + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 1;
      return face(m, base - ((x - ax) / (bx - ax || 1) - 0.5) * 0.13 - ((y - ay) / (by - ay || 1) - 0.5) * 0.18, ex / d, ey / d, bev ? 1 - d / bev : 0, x, y, X, Y);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m) {
    const cx = x0 + w / 2 - 0.5;
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const nx = (x - cx) / (w / 2);
      return Math.abs(nx) > 1 || y < y0 - 0.5 || y > y0 + h - 0.5 ? 0 : round(m, nx, 0.05, Math.sqrt(1 - nx * nx), x, y, X, Y);
    });
  }
  const P = v => Math.round((v + 0.5) * Z - 0.5);
  // 画素単位の線(wは太さ)
  function ln(x0, y0, x1, y1, c, w = 1) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    const k = col(c), o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n) - o, Y = Math.round(Y0 + (Y1 - Y0) * i / n) - o;
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (X + a >= 0 && X + a < S && Y + b >= 0 && Y + b < S) set(X + a, Y + b, k);
      }
    }
  }
  function path(pts, c, w = 1) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  function ink(c) { return pack(18 + ((c & 255) * 0.2 | 0), 9 + (((c >> 8) & 255) * 0.16 | 0), 28 + (((c >> 16) & 255) * 0.2 | 0)); }
  // 独立した輪郭線を持つ部品として重ねる
  function part(fn) {
    const base = T, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const layer = T = pool.pop() || new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1), xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; continue; }
        const n = (y < S - 1 && layer[i + S]) || (x < S - 1 && layer[i + 1]) || (x > 0 && layer[i - 1]) || (y > 0 && layer[i - S]);
        if (n) base[i] = ink(n);
      }
    }
    for (let y = ya; y <= yb; y++) layer.fill(0, y * S + xa, y * S + xb + 1);
    pool.push(layer);
    T = base;
    if (bx1 >= 0) { bx0 = Math.min(o0, xa); by0 = Math.min(o1, ya); bx1 = Math.max(o2, xb); by1 = Math.max(o3, yb); }
    else { bx0 = o0; by0 = o1; bx1 = o2; by1 = o3; }
  }
  // 動かない絵は最初に一度だけ描いて保存する
  function sprite(fn) {
    const base = T, o = [bx0, by0, bx1, by1];
    const buf = T = new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const L = { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
    L.d = new Uint32Array(L.w * L.h);
    for (let j = 0; j < L.h; j++) L.d.set(buf.subarray((L.y + j) * S + L.x, (L.y + j) * S + L.x + L.w), j * L.w);
    T = base; [bx0, by0, bx1, by1] = o;
    return L;
  }
  function draw(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      const Y = oy + j;
      if (Y < 0 || Y >= S) continue;
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i], X = ox + i;
        if (c && X >= 0 && X < S) set(X, Y, c);
      }
    }
  }
  // 画素を逆写像して貼る(回転・伸縮用)。map(x,y)は元の設計座標を返す
  function warp(L, x0, y0, x1, y1, map) {
    shape(x0, y0, x1, y1, (x, y) => {
      const q = map(x, y), i = P(q[0]) - L.x, j = P(q[1]) - L.y;
      return i >= 0 && j >= 0 && i < L.w && j < L.h ? L.d[j * L.w + i] : 0;
    });
  }
  // 輪郭を付けない光・湯気・しぶき(nは画素の大きさ)
  function dot(x, y, c, n = 2) {
    const X = P(x) - (n >> 1), Y = P(y) - (n >> 1), k = col(c);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) post.push(X + a, Y + b, k);
  }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    const X = P(x), Y = P(y), a = col(c), b = col(core), len = Math.round(r * 2.5);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? a : b);
    for (let k = 2; k <= len; k++) {
      const q = k > len * 0.55 ? a : b;
      post.push(X - k, Y, q, X + k, Y, q, X, Y - k, q, X, Y + k, q);
    }
  }
  function flush() {
    data.set(fb);
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const plate = M(["#2c3450", "#4a5470", "#6c7694", "#8c96b0", "#c4cce0", "#eef4ff"], brush, 0.2);
  const under = sprite(() => {
    part(() => {
      box(11, 11, 46, 46, plate, 4, 2.6);
      for (let k = 0; k < 12; k++) { ln(14 + k * 3.8, 13, 13, 14 + k * 3.8, "#9ca6c0"); }
      for (let k = 0; k < 10; k++) ln(55, 16 + k * 4, 16 + k * 4, 55, "#7a84a0");
    });
  });
  const hues = ["#f0384c", "#ff8c20", "#ffe030", "#40d058", "#28c0e8", "#3864e8", "#a048e0", "#f060b0"].map(col);
  const hi = ["#ff98a0", "#ffc884", "#fff8a0", "#a8f4b0", "#a0ecff", "#9cb4ff", "#d8a8ff", "#ffb8dc"].map(col);
  const dim = ["#8a1c38", "#94501c", "#8c7a1c", "#1c7440", "#186c8c", "#203a8c", "#5c2484", "#8c2c68"].map(col);
  const ruler = [[7, 45], [52, 11], [61, 23], [16, 57]];
  const band = sprite(() => part(() => poly(ruler, "#ffffff", 0)));
  const phase = new Float32Array(band.w * band.h).fill(-1), edgeV = new Float32Array(band.w * band.h);
  for (let j = 0; j < band.h; j++) for (let i = 0; i < band.w; i++) {
    const x = (band.x + i + 0.5) / Z - 0.5, y = (band.y + j + 0.5) / Z - 0.5;
    if (band.d[j * band.w + i] !== col("#ffffff")) continue;
    const u = (x - 34) * 0.8 - (y - 34) * 0.6, v = (x - 34) * 0.6 + (y - 34) * 0.8;
    phase[j * band.w + i] = u / 4.2 + Math.sin(v * 0.22) * 1.3 + (v * v) * 0.015 + 800;
    edgeV[j * band.w + i] = v;
  }
  const marks = sprite(() => {
    ln(8, 45, 52, 12, "#ffffff", 2);
    ln(16.4, 55.4, 60, 23, "#3c2c50");
    for (let k = 1; k < 32; k++) {
      const x = 16 + k * 1.4, y = 56 - k * 1.06, n = k % 8 === 0 ? 4 : k % 4 === 0 ? 3 : 1.6;
      ln(x, y, x - 0.6 * n, y - 0.8 * n, "#251728");
    }
  });
  function scene(f, t, ph) {
    draw(under);
    const a = (f / 48) * Math.PI / 2, dark = (1 - Math.cos(4 * a)) / 2;
    const rot = (x, y) => [34 + (x - 34) * Math.cos(a) - (y - 34) * Math.sin(a), 34 + (x - 34) * Math.sin(a) + (y - 34) * Math.cos(a)];
    for (let j = 0; j < band.h; j++) for (let i = 0; i < band.w; i++) {
      const k = j * band.w + i, c = band.d[k], X = band.x + i, Y = band.y + j;
      if (!c) continue;
      if (phase[k] < 0) { set(X, Y, c); continue; }
      const s = phase[k] + t * 8, n = Math.floor(s), u = s - n, m = B4[(Y & 3) * 4 + (X & 3)] / 16;
      const h = (u > 0.82 && m < (u - 0.82) * 5.5 ? n + 1 : n) % 8;
      set(X, Y, edgeV[k] < -5 || (u > 0.32 && u < 0.5 && m < 0.5) ? hi[h] : hues[h]);
    }
    draw(marks);
    const p = [[16, 16], [52, 16], [52, 52], [16, 52]].map(q => rot(q[0], q[1]));
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), c = Math.cos(a), sn = Math.sin(a);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, X, Y) => {
      const u = (x - 34) * c + (y - 34) * sn, v = -(x - 34) * sn + (y - 34) * c;
      if (Math.abs(u) > 18 || Math.abs(v) > 18) return 0;
      const i = hues.indexOf(T[Y * S + X]), j = i >= 0 ? i : hi.indexOf(T[Y * S + X]);
      const m = B4[(Y & 3) * 4 + (X & 3)] / 16;
      const cover = dark * 0.82 + 0.06;
      const streak = Math.abs(u + v * 0.6 + 8) < 1.4 || Math.abs(u + v * 0.6 + 12) < 0.5;
      if (streak && m < 0.6) return j >= 0 ? hi[j] : "#c4cce0";
      if (m >= cover) return 0;
      return j >= 0 ? dim[j] : dark > 0.5 ? "#2c3450" : "#66708c";
    });
    for (let i = 0; i < 4; i++) {
      const u = p[i], v = p[(i + 1) % 4];
      ln(u[0], u[1], v[0], v[1], "#1c2038", 3);
      ln(u[0], u[1], v[0], v[1], i === 0 || i === 3 ? "#8c96b0" : "#4a5470");
    }
    const m = rot(34, 17), n = rot(34, 21);
    ln(m[0], m[1], n[0], n[1], "#ffffff", 3);
    const g1 = rot(19, 26), g2 = rot(26, 19);
    ln(g1[0], g1[1], g2[0], g2[1], "#eef4ff", 2);
    if (f % 24 < 5) sparkle(52, 14, [1, 2, 3, 2, 1][f % 24]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return polarizer_rainbow_hi;
},
function(){
const spot_the_difference_hi = (() => {
  // 間違い探しの二枚絵　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [], post = [], cache = {};
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function col(c) {
    if (typeof c === "number") return c;
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255); }
    return p;
  }
  // 暗→明の色から11段階の階調を作る。tex は質感、gloss は照り返しの強さ
  function M(list, tex, gloss) {
    const src = list.map(col), r = new Uint32Array(11);
    for (let i = 0; i < 11; i++) {
      const f = i / 10 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    return { r, tex, gloss: gloss || 0 };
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
  // 質感
  const grain = (x, y) => Math.sin(y * 2.9 + vn(x * 0.13, y * 0.6) * 8) * 0.075 + (vn(x * 0.9, y * 3.5) - 0.5) * 0.08;
  const grainV = (x, y) => grain(y, x);
  const weave = (x, y, X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.04 : -0.04) + (h2(X, Y) - 0.5) * 0.06;
  const stone = (x, y, X, Y) => { const n = h2(X, Y); return (vn(x * 0.55, y * 0.55) - 0.5) * 0.17 + (n > 0.92 ? -0.1 : n > 0.85 ? 0.07 : 0); };
  const brush = (x, y) => (vn(x * 0.12, y * 3.2) - 0.5) * 0.13;
  const brushV = (x, y) => (vn(x * 3.2, y * 0.12) - 0.5) * 0.13;
  const skin = (x, y, X, Y) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.06 + (h2(X, Y) - 0.5) * 0.025;
  const paper = (x, y, X, Y) => (vn(X * 0.55, Y * 0.18) - 0.5) * 0.08 + (h2(X, Y) - 0.5) * 0.06;
  const food = (x, y, X, Y) => { const n = h2(X, Y); return (vn(X * 0.32, Y * 0.32) - 0.5) * 0.2 + (n > 0.93 ? 0.14 : n < 0.06 ? -0.14 : 0); };

  function set(X, Y, c) {
    T[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function paint(m, v, x, y, X, Y) {
    if (!m.r) return col(m);
    if (m.tex) v += m.tex(x, y, X, Y);
    const k = Math.floor(v * 10 + B4[(Y & 3) * 4 + (X & 3)] / 16 * 0.8 + 0.1);
    return m.r[k < 0 ? 0 : k > 10 ? 10 : k];
  }
  // 設計座標(0〜68)で範囲を走査する
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) set(X, Y, col(c));
      }
    }
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;
  function round(m, nx, ny, nz, x, y, X, Y) {
    const l = lit(nx, ny, nz);
    let v = 0.2 + 0.72 * l;
    if (m.gloss && l > 0) v += m.gloss * Math.pow(l, 12);
    if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
    return paint(m, v, x, y, X, Y);
  }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 面取りした平面。(nx,ny)は縁の外向き
  function face(m, base, nx, ny, k, x, y, X, Y) {
    let v = base;
    if (k > 0) {
      const ax = nx * k * 0.92, ay = ny * k * 0.92;
      v += (lit(ax, ay, Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay))) - 0.7) * 0.62;
    }
    return paint(m, v, x, y, X, Y);
  }
  // 角丸の箱。x,y,w,h は16bit版と同じ指定
  function box(x0, y0, w, h, m, r = 1.2, bev = 1.7, base = 0.62) {
    const cx = x0 + w / 2 - 0.5, cy = y0 + h / 2 - 0.5, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const sx = x - cx, sy = y - cy, qx = Math.abs(sx) - hw + r, qy = Math.abs(sy) - hh + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), o = Math.hypot(ox, oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o * Math.sign(sx); ny = oy / o * Math.sign(sy); }
      else if (qx > qy) nx = Math.sign(sx);
      else ny = Math.sign(sy);
      return face(m, base - sx / w * 0.12 - sy / h * 0.16, nx, ny, 1 + sd / bev, x, y, X, Y);
    });
  }
  function poly(p, m, bev = 1.3, base = 0.62) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    shape(ax, ay, bx, by, (x, y, X, Y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1)));
        const qx = xi + dx * t - x, qy = yi + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 1;
      return face(m, base - ((x - ax) / (bx - ax || 1) - 0.5) * 0.13 - ((y - ay) / (by - ay || 1) - 0.5) * 0.18, ex / d, ey / d, bev ? 1 - d / bev : 0, x, y, X, Y);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m) {
    const cx = x0 + w / 2 - 0.5;
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const nx = (x - cx) / (w / 2);
      return Math.abs(nx) > 1 || y < y0 - 0.5 || y > y0 + h - 0.5 ? 0 : round(m, nx, 0.05, Math.sqrt(1 - nx * nx), x, y, X, Y);
    });
  }
  const P = v => Math.round((v + 0.5) * Z - 0.5);
  // 画素単位の線(wは太さ)
  function ln(x0, y0, x1, y1, c, w = 1) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    const k = col(c), o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n) - o, Y = Math.round(Y0 + (Y1 - Y0) * i / n) - o;
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (X + a >= 0 && X + a < S && Y + b >= 0 && Y + b < S) set(X + a, Y + b, k);
      }
    }
  }
  function path(pts, c, w = 1) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  function ink(c) { return pack(18 + ((c & 255) * 0.2 | 0), 9 + (((c >> 8) & 255) * 0.16 | 0), 28 + (((c >> 16) & 255) * 0.2 | 0)); }
  // 独立した輪郭線を持つ部品として重ねる
  function part(fn) {
    const base = T, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const layer = T = pool.pop() || new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1), xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; continue; }
        const n = (y < S - 1 && layer[i + S]) || (x < S - 1 && layer[i + 1]) || (x > 0 && layer[i - 1]) || (y > 0 && layer[i - S]);
        if (n) base[i] = ink(n);
      }
    }
    for (let y = ya; y <= yb; y++) layer.fill(0, y * S + xa, y * S + xb + 1);
    pool.push(layer);
    T = base;
    if (bx1 >= 0) { bx0 = Math.min(o0, xa); by0 = Math.min(o1, ya); bx1 = Math.max(o2, xb); by1 = Math.max(o3, yb); }
    else { bx0 = o0; by0 = o1; bx1 = o2; by1 = o3; }
  }
  // 動かない絵は最初に一度だけ描いて保存する
  function sprite(fn) {
    const base = T, o = [bx0, by0, bx1, by1];
    const buf = T = new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const L = { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
    L.d = new Uint32Array(L.w * L.h);
    for (let j = 0; j < L.h; j++) L.d.set(buf.subarray((L.y + j) * S + L.x, (L.y + j) * S + L.x + L.w), j * L.w);
    T = base; [bx0, by0, bx1, by1] = o;
    return L;
  }
  function draw(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      const Y = oy + j;
      if (Y < 0 || Y >= S) continue;
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i], X = ox + i;
        if (c && X >= 0 && X < S) set(X, Y, c);
      }
    }
  }
  // 画素を逆写像して貼る(回転・伸縮用)。map(x,y)は元の設計座標を返す
  function warp(L, x0, y0, x1, y1, map) {
    shape(x0, y0, x1, y1, (x, y) => {
      const q = map(x, y), i = P(q[0]) - L.x, j = P(q[1]) - L.y;
      return i >= 0 && j >= 0 && i < L.w && j < L.h ? L.d[j * L.w + i] : 0;
    });
  }
  // 輪郭を付けない光・湯気・しぶき(nは画素の大きさ)
  function dot(x, y, c, n = 2) {
    const X = P(x) - (n >> 1), Y = P(y) - (n >> 1), k = col(c);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) post.push(X + a, Y + b, k);
  }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    const X = P(x), Y = P(y), a = col(c), b = col(core), len = Math.round(r * 2.5);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? a : b);
    for (let k = 2; k <= len; k++) {
      const q = k > len * 0.55 ? a : b;
      post.push(X - k, Y, q, X + k, Y, q, X, Y - k, q, X, Y + k, q);
    }
  }
  function flush() {
    data.set(fb);
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const frameW = M(["#8a6830", "#c8a060", "#f4e4c0", "#fffcee", "#ffffff"], paper);
  const frameF = M(["#c8a030", "#f0cc40", "#fff09a", "#fffcd8", "#ffffff"], paper);
  const sky = M(["#4ca8e8", "#6cc0f4", "#8cd4fc", "#b8e8ff", "#e0f6ff"], null);
  const grass = M(["#2c7428", "#3c9a34", "#6cc444", "#94dc60", "#c8f48c"], stone);
  const wall = M(["#b08860", "#e0b888", "#ffe4b8", "#fff4dc"], (x, y) => (Math.floor(y * 0.8) !== Math.floor(y * 0.8 - 0.34) ? -0.12 : 0));
  const roof = M(["#7a1420", "#a8202c", "#e0383c", "#ff8070", "#ffc0b0"], (x, y) => ((y + 100) % 2 < 0.45 ? -0.16 : (x + Math.floor(y / 2) * 1.2 + 100) % 2.4 < 0.4 ? -0.12 : 0));
  const tree = M(["#0e4020", "#1e6a34", "#2f8a3c", "#48ac44", "#80d058", "#c8f488"], food);
  const trunk = M(["#4c240c", "#8a4a24", "#b87038"], grainV);
  const sun = M(["#c87808", "#ffa820", "#ffcb3d", "#ffe878", "#fff6c0"], null);
  const cloud = M(["#a8c8e8", "#d8ecfc", "#ffffff"], null);
  function card(top, second, frameM) {
    part(() => box(6, top, 56, 27, frameM, 2, 2));
    const y = top + 3;
    box(9, y, 50, 21, "#2c6090", 0, 0);
    shape(9, y, 58, y + 20, (px, py, X, Y) => (px > 58.2 || py > y + 20.2 ? 0 : paint(sky, 0.34 + (py - y) * 0.028, px, py, X, Y)));
    shape(9, y + 13, 58, y + 20, (px, py, X, Y) => {
      const edge = y + 14.6 + Math.sin(px * 0.22 + (second ? 0 : 0)) * 0.8;
      return py < edge || px > 58.2 || py > y + 20.2 ? 0 : paint(grass, 0.72 - (py - edge) * 0.07, px, py, X, Y);
    });
    for (let k = 0; k < 14; k++) { const gx = 10 + k * 3.5, gy = y + 17 + h2(k, 3) * 2.4; ln(gx, gy, gx + 0.5, gy - 1, "#3c9a34"); }
    if (!second) {
      ell(52, y + 6, 3.6, 3.6, sun);
      for (let k = 0; k < 8; k++) { const q = k * TAU / 8; ln(52 + Math.cos(q) * 4.4, y + 6 + Math.sin(q) * 4.4, 52 + Math.cos(q) * 5.4, y + 6 + Math.sin(q) * 5.4, "#ffcb3d", 2); }
    } else {
      ell(51, y + 6, 4, 2.6, cloud); ell(54, y + 5, 2.6, 2.6, cloud); ell(48, y + 7, 2.4, 1.8, cloud);
    }
    part(() => {
      box(27, y + 2, 3, 7, M(["#5c2c14", "#a85c30", "#d08850"], stone), 0, 0.6);
      box(15, y + 9, 17, 10, wall, 0, 0);
      box(29, y + 9, 3, 10, M(["#8c6844", "#c89c70", "#e0b888"]), 0, 0);
      poly([[12, y + 10], [23, y + 1], [35, y + 10]], roof, 1.2, 0.66);
      ln(14, y + 8, 22, y + 2, "#ffc0b0");
      box(18, y + 12, 4, 7, trunk, 0.8, 0.8);
      ell(21, y + 15.4, 0.6, 0.6, "#ffcb3d");
      box(25, y + 11, 5, 4, M(["#1c5cac", "#3a8ae0", "#8cd0ff"]), 0.3, 0.8);
      ln(27, y + 11, 27, y + 14, "#ffffff"); ln(25, y + 12.6, 29, y + 12.6, "#ffffff");
    });
    part(() => {
      box(38, y + 12, 3, 7, trunk, 0.4, 0.8);
      ell(39, y + 9, 6.5, 6.5, tree);
      for (let k = 0; k < 9; k++) { const q = k * TAU / 9; ell(39 + Math.cos(q) * 5.4, y + 9 + Math.sin(q) * 5.4, 1.8, 1.8, tree); }
    });
  }
  const plain = sprite(() => { card(5, false, frameW); card(35, true, frameW); });
  const bright = sprite(() => { card(5, false, frameF); card(35, true, frameF); });
  function scene(f, t, ph) {
    draw(f >= 30 && f < 42 && (f - 30) % 6 < 3 ? bright : plain);
    const circle = (cx, cy, r, q) => {
      const n = Math.round(110 * Math.min(1, Math.max(0, q)));
      for (let k = 0; k < n; k++) {
        const a = -Math.PI / 2 + k * TAU / 110;
        dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "#f0142c", 3);
        dot(cx + Math.cos(a) * (r - 0.8), cy + Math.sin(a) * (r - 0.8), "#c80c20", 2);
      }
      for (let k = 0; k < n; k += 2) {
        const a = -Math.PI / 2 + k * TAU / 110;
        dot(cx + Math.cos(a) * (r + 0.8), cy + Math.sin(a) * (r + 0.8), "#3c1420", 1);
        dot(cx + Math.cos(a) * (r + 0.1), cy + Math.sin(a) * (r + 0.1) - 0.3, "#ff8890", 1);
      }
    };
    const fade = f >= 45 ? 0 : 1;
    circle(52, 14, 6, (f - 4) / 10 * fade);
    circle(51, 44, 6, (f - 16) / 10 * fade);
    if (f >= 30 && f < 42) {
      const s = [2, 3, 4, 3, 2, 1][(f - 30) % 6];
      sparkle(12, 9, s); sparkle(56, 27, s); sparkle(12, 39, s); sparkle(56, 57, s);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return spot_the_difference_hi;
},
function(){
const bread_eating_race_hi = (() => {
  // パン食い競走　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [], post = [], cache = {};
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function col(c) {
    if (typeof c === "number") return c;
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255); }
    return p;
  }
  // 暗→明の色から11段階の階調を作る。tex は質感、gloss は照り返しの強さ
  function M(list, tex, gloss) {
    const src = list.map(col), r = new Uint32Array(11);
    for (let i = 0; i < 11; i++) {
      const f = i / 10 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    return { r, tex, gloss: gloss || 0 };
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
  // 質感
  const grain = (x, y) => Math.sin(y * 2.9 + vn(x * 0.13, y * 0.6) * 8) * 0.075 + (vn(x * 0.9, y * 3.5) - 0.5) * 0.08;
  const grainV = (x, y) => grain(y, x);
  const weave = (x, y, X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.04 : -0.04) + (h2(X, Y) - 0.5) * 0.06;
  const stone = (x, y, X, Y) => { const n = h2(X, Y); return (vn(x * 0.55, y * 0.55) - 0.5) * 0.17 + (n > 0.92 ? -0.1 : n > 0.85 ? 0.07 : 0); };
  const brush = (x, y) => (vn(x * 0.12, y * 3.2) - 0.5) * 0.13;
  const brushV = (x, y) => (vn(x * 3.2, y * 0.12) - 0.5) * 0.13;
  const skin = (x, y, X, Y) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.06 + (h2(X, Y) - 0.5) * 0.025;
  const paper = (x, y, X, Y) => (vn(X * 0.55, Y * 0.18) - 0.5) * 0.08 + (h2(X, Y) - 0.5) * 0.06;
  const food = (x, y, X, Y) => { const n = h2(X, Y); return (vn(X * 0.32, Y * 0.32) - 0.5) * 0.2 + (n > 0.93 ? 0.14 : n < 0.06 ? -0.14 : 0); };

  function set(X, Y, c) {
    T[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function paint(m, v, x, y, X, Y) {
    if (!m.r) return col(m);
    if (m.tex) v += m.tex(x, y, X, Y);
    const k = Math.floor(v * 10 + B4[(Y & 3) * 4 + (X & 3)] / 16 * 0.8 + 0.1);
    return m.r[k < 0 ? 0 : k > 10 ? 10 : k];
  }
  // 設計座標(0〜68)で範囲を走査する
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) set(X, Y, col(c));
      }
    }
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;
  function round(m, nx, ny, nz, x, y, X, Y) {
    const l = lit(nx, ny, nz);
    let v = 0.2 + 0.72 * l;
    if (m.gloss && l > 0) v += m.gloss * Math.pow(l, 12);
    if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
    return paint(m, v, x, y, X, Y);
  }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 面取りした平面。(nx,ny)は縁の外向き
  function face(m, base, nx, ny, k, x, y, X, Y) {
    let v = base;
    if (k > 0) {
      const ax = nx * k * 0.92, ay = ny * k * 0.92;
      v += (lit(ax, ay, Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay))) - 0.7) * 0.62;
    }
    return paint(m, v, x, y, X, Y);
  }
  // 角丸の箱。x,y,w,h は16bit版と同じ指定
  function box(x0, y0, w, h, m, r = 1.2, bev = 1.7, base = 0.62) {
    const cx = x0 + w / 2 - 0.5, cy = y0 + h / 2 - 0.5, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const sx = x - cx, sy = y - cy, qx = Math.abs(sx) - hw + r, qy = Math.abs(sy) - hh + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), o = Math.hypot(ox, oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o * Math.sign(sx); ny = oy / o * Math.sign(sy); }
      else if (qx > qy) nx = Math.sign(sx);
      else ny = Math.sign(sy);
      return face(m, base - sx / w * 0.12 - sy / h * 0.16, nx, ny, 1 + sd / bev, x, y, X, Y);
    });
  }
  function poly(p, m, bev = 1.3, base = 0.62) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    shape(ax, ay, bx, by, (x, y, X, Y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1)));
        const qx = xi + dx * t - x, qy = yi + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 1;
      return face(m, base - ((x - ax) / (bx - ax || 1) - 0.5) * 0.13 - ((y - ay) / (by - ay || 1) - 0.5) * 0.18, ex / d, ey / d, bev ? 1 - d / bev : 0, x, y, X, Y);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m) {
    const cx = x0 + w / 2 - 0.5;
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const nx = (x - cx) / (w / 2);
      return Math.abs(nx) > 1 || y < y0 - 0.5 || y > y0 + h - 0.5 ? 0 : round(m, nx, 0.05, Math.sqrt(1 - nx * nx), x, y, X, Y);
    });
  }
  const P = v => Math.round((v + 0.5) * Z - 0.5);
  // 画素単位の線(wは太さ)
  function ln(x0, y0, x1, y1, c, w = 1) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    const k = col(c), o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n) - o, Y = Math.round(Y0 + (Y1 - Y0) * i / n) - o;
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (X + a >= 0 && X + a < S && Y + b >= 0 && Y + b < S) set(X + a, Y + b, k);
      }
    }
  }
  function path(pts, c, w = 1) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  function ink(c) { return pack(18 + ((c & 255) * 0.2 | 0), 9 + (((c >> 8) & 255) * 0.16 | 0), 28 + (((c >> 16) & 255) * 0.2 | 0)); }
  // 独立した輪郭線を持つ部品として重ねる
  function part(fn) {
    const base = T, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const layer = T = pool.pop() || new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1), xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; continue; }
        const n = (y < S - 1 && layer[i + S]) || (x < S - 1 && layer[i + 1]) || (x > 0 && layer[i - 1]) || (y > 0 && layer[i - S]);
        if (n) base[i] = ink(n);
      }
    }
    for (let y = ya; y <= yb; y++) layer.fill(0, y * S + xa, y * S + xb + 1);
    pool.push(layer);
    T = base;
    if (bx1 >= 0) { bx0 = Math.min(o0, xa); by0 = Math.min(o1, ya); bx1 = Math.max(o2, xb); by1 = Math.max(o3, yb); }
    else { bx0 = o0; by0 = o1; bx1 = o2; by1 = o3; }
  }
  // 動かない絵は最初に一度だけ描いて保存する
  function sprite(fn) {
    const base = T, o = [bx0, by0, bx1, by1];
    const buf = T = new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const L = { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
    L.d = new Uint32Array(L.w * L.h);
    for (let j = 0; j < L.h; j++) L.d.set(buf.subarray((L.y + j) * S + L.x, (L.y + j) * S + L.x + L.w), j * L.w);
    T = base; [bx0, by0, bx1, by1] = o;
    return L;
  }
  function draw(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      const Y = oy + j;
      if (Y < 0 || Y >= S) continue;
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i], X = ox + i;
        if (c && X >= 0 && X < S) set(X, Y, c);
      }
    }
  }
  // 画素を逆写像して貼る(回転・伸縮用)。map(x,y)は元の設計座標を返す
  function warp(L, x0, y0, x1, y1, map) {
    shape(x0, y0, x1, y1, (x, y) => {
      const q = map(x, y), i = P(q[0]) - L.x, j = P(q[1]) - L.y;
      return i >= 0 && j >= 0 && i < L.w && j < L.h ? L.d[j * L.w + i] : 0;
    });
  }
  // 輪郭を付けない光・湯気・しぶき(nは画素の大きさ)
  function dot(x, y, c, n = 2) {
    const X = P(x) - (n >> 1), Y = P(y) - (n >> 1), k = col(c);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) post.push(X + a, Y + b, k);
  }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    const X = P(x), Y = P(y), a = col(c), b = col(core), len = Math.round(r * 2.5);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? a : b);
    for (let k = 2; k <= len; k++) {
      const q = k > len * 0.55 ? a : b;
      post.push(X - k, Y, q, X + k, Y, q, X, Y - k, q, X, Y + k, q);
    }
  }
  function flush() {
    data.set(fb);
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = M(["#5c2c10", "#8a4a24", "#b8703c", "#e0a060", "#ffd094"], grainV, 0.2);
  const dirt = M(["#6c4018", "#a86c34", "#d89c58", "#f0c080", "#ffe0b0"], stone);
  const flesh = M(["#9a5440", "#c8785a", "#e89c78", "#f8bc94", "#ffd8b8", "#ffeeda"], skin);
  const redS = M(["#6e0f1e", "#a3162a", "#e0383c", "#ff7a62", "#ffc0b0"], null, 0.3);
  const shirt = M(["#8490b8", "#b8c4e0", "#f0f4ff", "#ffffff"], weave);
  const shorts = M(["#14285c", "#1c3c8c", "#2a5ac8", "#5c8ce8"], weave);
  const hairM = M(["#1c100c", "#4a2c24", "#6e4434", "#9c6c50"], (x, y) => (vn(x * 2.2, y * 0.5) - 0.5) * 0.2, 0.2);
  const bunM = M(["#4c2008", "#8a4214", "#b86420", "#dc8c30", "#f4b04c", "#ffd484", "#fff0c0"], (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.09, 0.35);
  const posts = sprite(() => {
    part(() => {
      box(8, 57, 52, 4, dirt, 1.2, 1.4);
      for (let k = 0; k < 20; k++) ell(10 + h2(k, 1) * 47, 58 + h2(k, 2) * 2, 0.6, 0.4, "#a86c34");
      ln(14, 59, 54, 59, "#fff0d8");
    });
    part(() => {
      cyl(8, 7, 4, 51, wood); cyl(56, 7, 4, 51, wood);
      for (const x of [7.6, 55.6]) { box(x, 11, 5, 2, M(["#8a6430", "#d8b478", "#fff0c8"]), 0.5, 0.6); box(x, 55, 5, 2.4, wood, 0.6, 0.8); }
      ell(10, 6, 2.6, 2.6, redS); ell(58, 6, 2.6, 2.6, redS);
    });
  });
  const bun = sprite(() => part(() => {
    ell(34, 34, 7, 6, bunM);
    for (const s of [[33, 32], [35, 31], [35, 33], [33.4, 34], [36.6, 32]]) { ell(s[0], s[1], 0.45, 0.6, "#2c1408"); }
    path([[29.6, 32], [31, 30], [33, 29]], "#fff0c0", 2);
    path([[29, 36.4], [32, 38], [36, 38], [39, 36]], "#f4b04c");
  }));
  function scene(f, t, ph) {
    draw(posts);
    const jump = f >= 10 && f < 34 ? Math.sin((f - 10) / 24 * Math.PI) : 0;
    const hit = f >= 22 ? f - 22 : f + 26;
    const sw = Math.sin(hit * TAU / 24) * 5 * Math.max(0, 1 - hit / 44);
    const bounce = Math.sin(hit * TAU / 8) * 2.6 * Math.max(0, 1 - hit / 26);
    const ry = x => 9 + Math.sin((x - 11) / 46 * Math.PI) * (5 + bounce);
    for (let x = 11; x < 56; x += 1) {
      ln(x, ry(x) + 0.4, x + 1, ry(x + 1) + 0.4, "#8a6434", 3);
      ln(x, ry(x), x + 1, ry(x + 1), "#e8d4a0", 2);
      if (x % 2) ln(x, ry(x), x + 0.4, ry(x) + 0.4, "#fff8e0");
    }
    const b1x = 35 + sw, b1y = 24 + bounce, b2x = 50 - sw * 0.6, b2y = 25 - bounce * 0.6;
    ln(34, ry(34) + 1, b1x, b1y - 6, "#c8a868", 2);
    ln(50, ry(50) + 1, b2x, b2y - 6, "#c8a868", 2);
    draw(bun, b2x - 34, b2y - 34);
    draw(bun, b1x - 34, b1y - 34);
    const dy = -jump * 11, x = 26, y = 41 + dy, air = jump > 0.05;
    part(() => {
      const shoe = (sx, sy, a, b) => { ell(sx, sy, a, b, redS); ln(sx - a * 0.7, sy + b * 0.6, sx + a * 0.7, sy + b * 0.6, "#ffffff"); };
      if (air) {
        seg(x - 2, y + 9, x - 8, y + 12, 2.2, 2, flesh); seg(x + 2, y + 9, x + 5, y + 15, 2.2, 2, flesh);
        shoe(x - 10, y + 13, 3, 2.2); shoe(x + 6, y + 16, 2.4, 3);
      } else {
        seg(x - 3, y + 10, x - 4, y + 15, 2.2, 2, flesh); seg(x + 3, y + 10, x + 4, y + 15, 2.2, 2, flesh);
        shoe(x - 5, y + 15.5, 3.4, 1.8); shoe(x + 5, y + 15.5, 3.4, 1.8);
      }
    });
    part(() => {
      seg(x - 4, y + 3, x - 11, y + (air ? -1 : 8), 2, 2, flesh);
      box(x - 5, y + 1, 11, 9, shirt, 2, 2);
      box(x - 4.4, y + 7.6, 9.8, 4, shorts, 1, 1);
      ln(x + 0.5, y + 9.4, x + 0.5, y + 11.4, "#14285c");
      box(x - 2.4, y + 3, 5.6, 3.4, redS, 0.4, 0.6);
      ln(x + 0.4, y + 3.6, x + 0.4, y + 5.6, "#ffffff", 2);
      seg(x + 4, y + 3, x + 10, y + (air ? 4 : 8), 2, 2, flesh);
    });
    part(() => {
      ell(x + 1, y - 7, 9, 8.5, flesh);
      poly([[x - 9, y - 6], [x - 8, y - 13], [x - 4, y - 16], [x, y - 17], [x + 7, y - 15], [x + 10, y - 11], [x + 3, y - 12], [x - 3, y - 10], [x - 5, y - 2]], hairM, 1.8);
      box(x - 7.4, y - 11.4, 17, 2.2, redS, 0.4, 0.6);
      seg(x - 8, y - 10.4, x - 11.4, y - (air ? 13 : 8.4), 0.9, 0.5, redS);
      seg(x - 8, y - 10, x - 11, y - (air ? 9 : 6), 0.9, 0.5, redS);
      for (const e of [x + 2.6, x + 7.6]) { ell(e, y - 6.8, 1, 1.7, "#2a141c"); ell(e - 0.3, y - 7.4, 0.4, 0.5, "#ffffff"); }
      ell(x + 0.4, y - 3.4, 1.8, 1.1, "#ff8888");
      if (air || f >= 34) { ell(x + 6, y - 2, 2.2, 2.2, "#8a1c2c"); ell(x + 6, y - 1, 1.4, 0.8, "#ff7080"); }
      else path([[x + 4, y - 2.2], [x + 5.6, y - 1.6], [x + 7.2, y - 2.2]], "#8a3a30", 2);
    });
    if (!air && f < 10) { dot(x - 14, 55 - (f % 3), "#c8a070", 3); dot(x - 12, 56, "#c8a070"); dot(x - 16, 54 - (f % 3), "#e8c8a0"); }
    if (f >= 20 && f < 28) sparkle(b1x - 7, b1y + 5, [2, 3, 4, 3, 3, 2, 1, 1][f - 20]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bread_eating_race_hi;
},
function(){
const catan_like_tiles_hi = (() => {
  // 六角タイルの開拓盤　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [], post = [], cache = {};
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function col(c) {
    if (typeof c === "number") return c;
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255); }
    return p;
  }
  // 暗→明の色から11段階の階調を作る。tex は質感、gloss は照り返しの強さ
  function M(list, tex, gloss) {
    const src = list.map(col), r = new Uint32Array(11);
    for (let i = 0; i < 11; i++) {
      const f = i / 10 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    return { r, tex, gloss: gloss || 0 };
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
  // 質感
  const grain = (x, y) => Math.sin(y * 2.9 + vn(x * 0.13, y * 0.6) * 8) * 0.075 + (vn(x * 0.9, y * 3.5) - 0.5) * 0.08;
  const grainV = (x, y) => grain(y, x);
  const weave = (x, y, X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.04 : -0.04) + (h2(X, Y) - 0.5) * 0.06;
  const stone = (x, y, X, Y) => { const n = h2(X, Y); return (vn(x * 0.55, y * 0.55) - 0.5) * 0.17 + (n > 0.92 ? -0.1 : n > 0.85 ? 0.07 : 0); };
  const brush = (x, y) => (vn(x * 0.12, y * 3.2) - 0.5) * 0.13;
  const brushV = (x, y) => (vn(x * 3.2, y * 0.12) - 0.5) * 0.13;
  const skin = (x, y, X, Y) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.06 + (h2(X, Y) - 0.5) * 0.025;
  const paper = (x, y, X, Y) => (vn(X * 0.55, Y * 0.18) - 0.5) * 0.08 + (h2(X, Y) - 0.5) * 0.06;
  const food = (x, y, X, Y) => { const n = h2(X, Y); return (vn(X * 0.32, Y * 0.32) - 0.5) * 0.2 + (n > 0.93 ? 0.14 : n < 0.06 ? -0.14 : 0); };

  function set(X, Y, c) {
    T[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function paint(m, v, x, y, X, Y) {
    if (!m.r) return col(m);
    if (m.tex) v += m.tex(x, y, X, Y);
    const k = Math.floor(v * 10 + B4[(Y & 3) * 4 + (X & 3)] / 16 * 0.8 + 0.1);
    return m.r[k < 0 ? 0 : k > 10 ? 10 : k];
  }
  // 設計座標(0〜68)で範囲を走査する
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) set(X, Y, col(c));
      }
    }
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;
  function round(m, nx, ny, nz, x, y, X, Y) {
    const l = lit(nx, ny, nz);
    let v = 0.2 + 0.72 * l;
    if (m.gloss && l > 0) v += m.gloss * Math.pow(l, 12);
    if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
    return paint(m, v, x, y, X, Y);
  }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 面取りした平面。(nx,ny)は縁の外向き
  function face(m, base, nx, ny, k, x, y, X, Y) {
    let v = base;
    if (k > 0) {
      const ax = nx * k * 0.92, ay = ny * k * 0.92;
      v += (lit(ax, ay, Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay))) - 0.7) * 0.62;
    }
    return paint(m, v, x, y, X, Y);
  }
  // 角丸の箱。x,y,w,h は16bit版と同じ指定
  function box(x0, y0, w, h, m, r = 1.2, bev = 1.7, base = 0.62) {
    const cx = x0 + w / 2 - 0.5, cy = y0 + h / 2 - 0.5, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const sx = x - cx, sy = y - cy, qx = Math.abs(sx) - hw + r, qy = Math.abs(sy) - hh + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), o = Math.hypot(ox, oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o * Math.sign(sx); ny = oy / o * Math.sign(sy); }
      else if (qx > qy) nx = Math.sign(sx);
      else ny = Math.sign(sy);
      return face(m, base - sx / w * 0.12 - sy / h * 0.16, nx, ny, 1 + sd / bev, x, y, X, Y);
    });
  }
  function poly(p, m, bev = 1.3, base = 0.62) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    shape(ax, ay, bx, by, (x, y, X, Y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1)));
        const qx = xi + dx * t - x, qy = yi + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 1;
      return face(m, base - ((x - ax) / (bx - ax || 1) - 0.5) * 0.13 - ((y - ay) / (by - ay || 1) - 0.5) * 0.18, ex / d, ey / d, bev ? 1 - d / bev : 0, x, y, X, Y);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m) {
    const cx = x0 + w / 2 - 0.5;
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const nx = (x - cx) / (w / 2);
      return Math.abs(nx) > 1 || y < y0 - 0.5 || y > y0 + h - 0.5 ? 0 : round(m, nx, 0.05, Math.sqrt(1 - nx * nx), x, y, X, Y);
    });
  }
  const P = v => Math.round((v + 0.5) * Z - 0.5);
  // 画素単位の線(wは太さ)
  function ln(x0, y0, x1, y1, c, w = 1) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    const k = col(c), o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n) - o, Y = Math.round(Y0 + (Y1 - Y0) * i / n) - o;
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (X + a >= 0 && X + a < S && Y + b >= 0 && Y + b < S) set(X + a, Y + b, k);
      }
    }
  }
  function path(pts, c, w = 1) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  function ink(c) { return pack(18 + ((c & 255) * 0.2 | 0), 9 + (((c >> 8) & 255) * 0.16 | 0), 28 + (((c >> 16) & 255) * 0.2 | 0)); }
  // 独立した輪郭線を持つ部品として重ねる
  function part(fn) {
    const base = T, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const layer = T = pool.pop() || new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1), xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; continue; }
        const n = (y < S - 1 && layer[i + S]) || (x < S - 1 && layer[i + 1]) || (x > 0 && layer[i - 1]) || (y > 0 && layer[i - S]);
        if (n) base[i] = ink(n);
      }
    }
    for (let y = ya; y <= yb; y++) layer.fill(0, y * S + xa, y * S + xb + 1);
    pool.push(layer);
    T = base;
    if (bx1 >= 0) { bx0 = Math.min(o0, xa); by0 = Math.min(o1, ya); bx1 = Math.max(o2, xb); by1 = Math.max(o3, yb); }
    else { bx0 = o0; by0 = o1; bx1 = o2; by1 = o3; }
  }
  // 動かない絵は最初に一度だけ描いて保存する
  function sprite(fn) {
    const base = T, o = [bx0, by0, bx1, by1];
    const buf = T = new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const L = { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
    L.d = new Uint32Array(L.w * L.h);
    for (let j = 0; j < L.h; j++) L.d.set(buf.subarray((L.y + j) * S + L.x, (L.y + j) * S + L.x + L.w), j * L.w);
    T = base; [bx0, by0, bx1, by1] = o;
    return L;
  }
  function draw(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      const Y = oy + j;
      if (Y < 0 || Y >= S) continue;
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i], X = ox + i;
        if (c && X >= 0 && X < S) set(X, Y, c);
      }
    }
  }
  // 画素を逆写像して貼る(回転・伸縮用)。map(x,y)は元の設計座標を返す
  function warp(L, x0, y0, x1, y1, map) {
    shape(x0, y0, x1, y1, (x, y) => {
      const q = map(x, y), i = P(q[0]) - L.x, j = P(q[1]) - L.y;
      return i >= 0 && j >= 0 && i < L.w && j < L.h ? L.d[j * L.w + i] : 0;
    });
  }
  // 輪郭を付けない光・湯気・しぶき(nは画素の大きさ)
  function dot(x, y, c, n = 2) {
    const X = P(x) - (n >> 1), Y = P(y) - (n >> 1), k = col(c);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) post.push(X + a, Y + b, k);
  }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    const X = P(x), Y = P(y), a = col(c), b = col(core), len = Math.round(r * 2.5);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? a : b);
    for (let k = 2; k <= len; k++) {
      const q = k > len * 0.55 ? a : b;
      post.push(X - k, Y, q, X + k, Y, q, X, Y - k, q, X, Y + k, q);
    }
  }
  function flush() {
    data.set(fb);
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const woodM = M(["#4c2c10", "#8a5a2c", "#b07c40", "#d8a868"], grain);
  const sand = M(["#9c7c48", "#c4a46c", "#e8d0a0", "#fcecc4", "#fffae4"], stone);
  const glow = M(["#e8b820", "#ffe030", "#fff09a", "#fffcd8"], null);
  const forest = M(["#14522c", "#247436", "#3c9a44", "#64b854"], food);
  const wheat = M(["#a86c10", "#c88a14", "#f0c434", "#ffdc58", "#fff0a0"], stone);
  const rock = M(["#585c74", "#787e94", "#9aa0b4", "#bcc2d4"], stone);
  const pine = M(["#062814", "#0e3c20", "#14522c", "#247436", "#6cc85c"], food);
  const peak = M(["#2c3048", "#44485c", "#5c6078", "#8086a0", "#b0b6cc"], stone);
  const snow = M(["#a8b8e0", "#dce6fc", "#ffffff"], null);
  const r = 11, q = 0.84;
  const centers = [[25, 14], [43, 14], [16, 30], [34, 30], [52, 30], [25, 46], [43, 46]];
  const kinds = [0, 1, 2, 0, 1, 1, 2];
  const hex = (cx, cy, rr) => [0, 1, 2, 3, 4, 5].map(k => {
    const a = k * TAU / 6 - Math.PI / 2;
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * q];
  });
  function tile(i, on) {
    const cx = centers[i][0], cy = centers[i][1], k = kinds[i];
    part(() => {
      poly(hex(cx, cy, r), on ? glow : sand, 1.2);
      poly(hex(cx, cy, r - 2), k === 0 ? forest : k === 1 ? wheat : rock, 1, 0.56);
      if (k === 0) {
        for (const p of [[-4, -1], [4, -2], [0, 3]]) {
          const x = cx + p[0], y = cy + p[1];
          box(x - 0.2, y + 1.6, 1.4, 2.6, woodM, 0.2, 0.4);
          for (const tier of [[y - 5, y - 1, 2.6], [y - 3.2, y + 0.8, 3.4], [y - 1.4, y + 2.6, 4.2]]) {
            poly([[x - tier[2], tier[1]], [x, tier[0]], [x + tier[2], tier[1]]], pine, 1, 0.54);
          }
          ln(x - 0.6, y - 3.4, x - 2, y - 0.4, "#6cc85c");
        }
      } else if (k === 1) {
        for (let n = -6; n <= 6; n += 2.4) {
          const h = 5.6 - Math.abs(n) * 0.28;
          ln(cx + n, cy - h + 1, cx + n, cy + h, "#b87c10");
          for (let m = -h; m <= h - 1.6; m += 1.8) {
            ln(cx + n - 0.9, cy + m, cx + n - 0.2, cy + m + 0.8, "#fff0a0", 2);
            ln(cx + n + 0.9, cy + m, cx + n + 0.2, cy + m + 0.8, "#ffd040", 2);
          }
        }
      } else {
        poly([[cx - 8, cy + 5], [cx - 2, cy - 7], [cx + 4, cy + 5]], peak, 1.6, 0.56);
        poly([[cx - 1, cy + 5], [cx + 4, cy - 3], [cx + 9, cy + 5]], peak, 1.4, 0.7);
        poly([[cx - 4.6, cy - 1.8], [cx - 2, cy - 7], [cx + 0.6, cy - 1.8], [cx - 0.8, cy - 2.8], [cx - 2, cy - 1], [cx - 3.2, cy - 3]], snow, 0.6, 0.7);
        poly([[cx + 2.4, cy - 0.4], [cx + 4, cy - 3], [cx + 5.8, cy - 0.2], [cx + 4.4, cy - 1], [cx + 3.6, cy + 0.2]], snow, 0.4, 0.7);
        path([[cx - 2, cy - 4], [cx - 3, cy + 1], [cx - 2.4, cy + 4]], "#44485c");
      }
    });
  }
  const slab = sprite(() => part(() => { for (const c of centers) poly(hex(c[0], c[1] + 3, r), woodM, 1.4, 0.5); }));
  const tiles = centers.map((c, i) => sprite(() => tile(i, false)));
  const tilesOn = centers.map((c, i) => sprite(() => tile(i, true)));
  const house = (x, y, list, roofList) => sprite(() => part(() => {
    box(x - 3, y, 7, 5, M(list, grain), 0.4, 1);
    poly([[x - 5, y + 1], [x, y - 5], [x + 5, y + 1]], M(roofList, (px, py) => ((py + 100) % 1.6 < 0.45 ? -0.13 : 0)), 1);
    ln(x - 3.6, y, x, y - 4, "#ffffff");
    box(x - 1, y + 2, 2.4, 3.2, "#2c1c30", 0.4, 0);
    ell(x - 2, y + 2.4, 0.7, 0.7, "#fff6c0");
  }));
  const houses = [
    [1, house(25, 29, ["#8a1c28", "#c42c34", "#f0504c", "#ff8c80"], ["#5c0818", "#a3162a", "#d83040"])],
    [2, house(43, 30, ["#1c4c9c", "#2c6cc4", "#4a90e8", "#90c4ff"], ["#0c1c60", "#1c3c9a", "#3458c0"])],
    [6, house(34, 46, ["#a8b4cc", "#e0e8f8", "#ffffff"], ["#6c7ca8", "#98a8cc", "#d0dcf0"])]
  ];
  function scene(f, t, ph) {
    draw(slab);
    const order = [3, 0, 4, 5, 1, 6, 2], lit2 = order[Math.floor(f / 48 * 7) % 7];
    centers.forEach((c, i) => {
      draw(i === lit2 && f % 6 < 5 ? tilesOn[i] : tiles[i]);
      if (i === lit2) {
        const p = hex(c[0], c[1], r - 0.3);
        for (let k = 0; k < 6; k++) {
          const a = p[k], b = p[(k + 1) % 6];
          for (let n = 0; n < 16; n++) dot(a[0] + (b[0] - a[0]) * n / 16, a[1] + (b[1] - a[1]) * n / 16, (f % 6 < 3) !== (n % 4 < 2) ? "#ffffff" : "#ffe030", 2);
        }
      }
    });
    for (const h of houses) draw(h[1]);
    const rolling = f < 14;
    const dx = rolling ? Math.sin(f / 14 * Math.PI) * -3 : 0;
    const dy = rolling ? -Math.abs(Math.sin(f / 14 * Math.PI * 2)) * 5 : 0;
    const n = rolling ? (Math.floor(f / 2) % 6) + 1 : 5;
    part(() => {
      const x = 49 + dx, y = 48 + dy;
      box(x, y, 12, 12, M(["#a89c80", "#c4b89c", "#fff8e8", "#ffffff"], null, 0.3), 2.4, 2.4, 0.68);
      const pips = [[], [[5.5, 5.5]], [[2.5, 2.5], [8.5, 8.5]], [[2.5, 2.5], [5.5, 5.5], [8.5, 8.5]], [[2.5, 2.5], [8.5, 2.5], [2.5, 8.5], [8.5, 8.5]], [[2.5, 2.5], [8.5, 2.5], [5.5, 5.5], [2.5, 8.5], [8.5, 8.5]], [[2.5, 2.5], [8.5, 2.5], [2.5, 5.5], [8.5, 5.5], [2.5, 8.5], [8.5, 8.5]]][n];
      for (const p of pips) {
        ell(x + p[0] - 0.5, y + p[1] - 0.5, 1.15, 1.15, "#7a0818");
        ell(x + p[0] - 0.3, y + p[1] - 0.3, 0.7, 0.7, "#e01c34");
      }
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return catan_like_tiles_hi;
},
function(){
const thread_window_game_hi = (() => {
  // ゴム跳び遊び　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [], post = [], cache = {};
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function col(c) {
    if (typeof c === "number") return c;
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255); }
    return p;
  }
  // 暗→明の色から11段階の階調を作る。tex は質感、gloss は照り返しの強さ
  function M(list, tex, gloss) {
    const src = list.map(col), r = new Uint32Array(11);
    for (let i = 0; i < 11; i++) {
      const f = i / 10 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    return { r, tex, gloss: gloss || 0 };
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
  // 質感
  const grain = (x, y) => Math.sin(y * 2.9 + vn(x * 0.13, y * 0.6) * 8) * 0.075 + (vn(x * 0.9, y * 3.5) - 0.5) * 0.08;
  const grainV = (x, y) => grain(y, x);
  const weave = (x, y, X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.04 : -0.04) + (h2(X, Y) - 0.5) * 0.06;
  const stone = (x, y, X, Y) => { const n = h2(X, Y); return (vn(x * 0.55, y * 0.55) - 0.5) * 0.17 + (n > 0.92 ? -0.1 : n > 0.85 ? 0.07 : 0); };
  const brush = (x, y) => (vn(x * 0.12, y * 3.2) - 0.5) * 0.13;
  const brushV = (x, y) => (vn(x * 3.2, y * 0.12) - 0.5) * 0.13;
  const skin = (x, y, X, Y) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.06 + (h2(X, Y) - 0.5) * 0.025;
  const paper = (x, y, X, Y) => (vn(X * 0.55, Y * 0.18) - 0.5) * 0.08 + (h2(X, Y) - 0.5) * 0.06;
  const food = (x, y, X, Y) => { const n = h2(X, Y); return (vn(X * 0.32, Y * 0.32) - 0.5) * 0.2 + (n > 0.93 ? 0.14 : n < 0.06 ? -0.14 : 0); };

  function set(X, Y, c) {
    T[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function paint(m, v, x, y, X, Y) {
    if (!m.r) return col(m);
    if (m.tex) v += m.tex(x, y, X, Y);
    const k = Math.floor(v * 10 + B4[(Y & 3) * 4 + (X & 3)] / 16 * 0.8 + 0.1);
    return m.r[k < 0 ? 0 : k > 10 ? 10 : k];
  }
  // 設計座標(0〜68)で範囲を走査する
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) set(X, Y, col(c));
      }
    }
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;
  function round(m, nx, ny, nz, x, y, X, Y) {
    const l = lit(nx, ny, nz);
    let v = 0.2 + 0.72 * l;
    if (m.gloss && l > 0) v += m.gloss * Math.pow(l, 12);
    if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
    return paint(m, v, x, y, X, Y);
  }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 面取りした平面。(nx,ny)は縁の外向き
  function face(m, base, nx, ny, k, x, y, X, Y) {
    let v = base;
    if (k > 0) {
      const ax = nx * k * 0.92, ay = ny * k * 0.92;
      v += (lit(ax, ay, Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay))) - 0.7) * 0.62;
    }
    return paint(m, v, x, y, X, Y);
  }
  // 角丸の箱。x,y,w,h は16bit版と同じ指定
  function box(x0, y0, w, h, m, r = 1.2, bev = 1.7, base = 0.62) {
    const cx = x0 + w / 2 - 0.5, cy = y0 + h / 2 - 0.5, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const sx = x - cx, sy = y - cy, qx = Math.abs(sx) - hw + r, qy = Math.abs(sy) - hh + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), o = Math.hypot(ox, oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o * Math.sign(sx); ny = oy / o * Math.sign(sy); }
      else if (qx > qy) nx = Math.sign(sx);
      else ny = Math.sign(sy);
      return face(m, base - sx / w * 0.12 - sy / h * 0.16, nx, ny, 1 + sd / bev, x, y, X, Y);
    });
  }
  function poly(p, m, bev = 1.3, base = 0.62) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    shape(ax, ay, bx, by, (x, y, X, Y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1)));
        const qx = xi + dx * t - x, qy = yi + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 1;
      return face(m, base - ((x - ax) / (bx - ax || 1) - 0.5) * 0.13 - ((y - ay) / (by - ay || 1) - 0.5) * 0.18, ex / d, ey / d, bev ? 1 - d / bev : 0, x, y, X, Y);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m) {
    const cx = x0 + w / 2 - 0.5;
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const nx = (x - cx) / (w / 2);
      return Math.abs(nx) > 1 || y < y0 - 0.5 || y > y0 + h - 0.5 ? 0 : round(m, nx, 0.05, Math.sqrt(1 - nx * nx), x, y, X, Y);
    });
  }
  const P = v => Math.round((v + 0.5) * Z - 0.5);
  // 画素単位の線(wは太さ)
  function ln(x0, y0, x1, y1, c, w = 1) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    const k = col(c), o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n) - o, Y = Math.round(Y0 + (Y1 - Y0) * i / n) - o;
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (X + a >= 0 && X + a < S && Y + b >= 0 && Y + b < S) set(X + a, Y + b, k);
      }
    }
  }
  function path(pts, c, w = 1) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  function ink(c) { return pack(18 + ((c & 255) * 0.2 | 0), 9 + (((c >> 8) & 255) * 0.16 | 0), 28 + (((c >> 16) & 255) * 0.2 | 0)); }
  // 独立した輪郭線を持つ部品として重ねる
  function part(fn) {
    const base = T, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const layer = T = pool.pop() || new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1), xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; continue; }
        const n = (y < S - 1 && layer[i + S]) || (x < S - 1 && layer[i + 1]) || (x > 0 && layer[i - 1]) || (y > 0 && layer[i - S]);
        if (n) base[i] = ink(n);
      }
    }
    for (let y = ya; y <= yb; y++) layer.fill(0, y * S + xa, y * S + xb + 1);
    pool.push(layer);
    T = base;
    if (bx1 >= 0) { bx0 = Math.min(o0, xa); by0 = Math.min(o1, ya); bx1 = Math.max(o2, xb); by1 = Math.max(o3, yb); }
    else { bx0 = o0; by0 = o1; bx1 = o2; by1 = o3; }
  }
  // 動かない絵は最初に一度だけ描いて保存する
  function sprite(fn) {
    const base = T, o = [bx0, by0, bx1, by1];
    const buf = T = new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const L = { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
    L.d = new Uint32Array(L.w * L.h);
    for (let j = 0; j < L.h; j++) L.d.set(buf.subarray((L.y + j) * S + L.x, (L.y + j) * S + L.x + L.w), j * L.w);
    T = base; [bx0, by0, bx1, by1] = o;
    return L;
  }
  function draw(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      const Y = oy + j;
      if (Y < 0 || Y >= S) continue;
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i], X = ox + i;
        if (c && X >= 0 && X < S) set(X, Y, c);
      }
    }
  }
  // 画素を逆写像して貼る(回転・伸縮用)。map(x,y)は元の設計座標を返す
  function warp(L, x0, y0, x1, y1, map) {
    shape(x0, y0, x1, y1, (x, y) => {
      const q = map(x, y), i = P(q[0]) - L.x, j = P(q[1]) - L.y;
      return i >= 0 && j >= 0 && i < L.w && j < L.h ? L.d[j * L.w + i] : 0;
    });
  }
  // 輪郭を付けない光・湯気・しぶき(nは画素の大きさ)
  function dot(x, y, c, n = 2) {
    const X = P(x) - (n >> 1), Y = P(y) - (n >> 1), k = col(c);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) post.push(X + a, Y + b, k);
  }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    const X = P(x), Y = P(y), a = col(c), b = col(core), len = Math.round(r * 2.5);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? a : b);
    for (let k = 2; k <= len; k++) {
      const q = k > len * 0.55 ? a : b;
      post.push(X - k, Y, q, X + k, Y, q, X, Y - k, q, X, Y + k, q);
    }
  }
  function flush() {
    data.set(fb);
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const flesh = M(["#9a5440", "#d88a68", "#f4ac84", "#ffc8a0", "#ffe0c0", "#fff2e0"], skin);
  const dirt = M(["#6c4018", "#a86c34", "#d89c58", "#f0c080", "#ffe0b0"], stone);
  const cloth = list => M(list, weave);
  const hairA = M(["#1c100c", "#4a2c24", "#6e4434", "#a87858"], brushV, 0.2);
  const hairB = M(["#3c1c10", "#6e3820", "#94502c", "#d08c58"], brushV, 0.2);
  const hairC = M(["#100c1c", "#241c30", "#40344c", "#7c6c94"], brushV, 0.2);
  const ground = sprite(() => part(() => {
    box(6, 57, 56, 5, dirt, 1.4, 1.6);
    for (let k = 0; k < 24; k++) ell(8 + h2(k, 1) * 51, 58 + h2(k, 2) * 3, 0.7, 0.45, "#a86c34");
    ln(12, 60, 56, 60, "#f0c080");
  }));
  const kid = (x, y, shirtC, pantsC, hairM, face, girl) => sprite(() => {
    part(() => {
      seg(x - 3, y + 9, x - 3, y + 17, 2, 1.8, flesh);
      seg(x + 3, y + 9, x + 3, y + 17, 2, 1.8, flesh);
      for (const sx of [x - 3, x + 3]) box(sx - 1.6, y + 15, 4, 2, M(["#a8b0cc", "#e8ecfc", "#ffffff"], weave), 0.4, 0.5);
      ell(x - 3.5, y + 18, 3, 1.8, pantsC); ell(x + 3.5, y + 18, 3, 1.8, pantsC);
    });
    part(() => {
      seg(x - 4, y + 2, x - 7.4, y + 8, 1.4, 1.2, flesh);
      seg(x + 4, y + 2, x + 7.4, y + 8, 1.4, 1.2, flesh);
      poly([[x - 4, y], [x + 4, y], [x + 6, y + 12], [x - 6, y + 12]], shirtC, 1.8);
      box(x - 5, y + 9, 11, 3.4, pantsC, 0.6, 1);
      path([[x - 3, y + 2], [x - 4, y + 7]], "#ffffff");
      path([[x - 2.4, y + 0.4], [x, y + 2.4], [x + 2.4, y + 0.4]], "#ffffff", 2);
    });
    part(() => {
      if (girl) { ell(x - 8, y - 6, 3, 4, hairM); ell(x + 8, y - 6, 3, 4, hairM); ell(x - 7.4, y - 9, 1.1, 1.1, "#ffd420"); ell(x + 7.4, y - 9, 1.1, 1.1, "#ffd420"); }
      ell(x, y - 7, 8, 7.5, flesh);
      poly([[x - 8, y - 7], [x - 7, y - 12], [x - 3.4, y - 14.2], [x, y - 15], [x + 4, y - 14], [x + 7, y - 12], [x + 8, y - 7], [x + 4, y - 11], [x + 1, y - 9.6], [x - 2, y - 10.4], [x - 6, y - 9]], hairM, 1.6);
      for (const e of [x - 3 + face, x + 3 + face]) {
        ell(e, y - 6, 0.9, 1.5, "#2a141c"); ell(e - 0.3, y - 6.6, 0.35, 0.45, "#ffffff");
        ln(e - 1, y - 8.4, e + 1, y - 8.6, "#6e3c2c");
      }
      path([[x - 1.2 + face, y - 2.4], [x + face, y - 1.6], [x + 1.2 + face, y - 2.4]], "#a3342c", 2);
      ell(x - 5.4 + face, y - 3, 1.3, 0.8, "#ff8888"); ell(x + 5.4 + face, y - 3, 1.3, 0.8, "#ff8888");
    });
  });
  const left = kid(15, 37, cloth(["#1c6420", "#2c8430", "#48ac44", "#7cd068"]), cloth(["#101c40", "#2c4478", "#4868a8"]), hairA, 1, false);
  const right = kid(51, 37, cloth(["#b86c10", "#d88818", "#f0a020", "#ffc858"]), cloth(["#5c0818", "#a3162a", "#d03848"]), hairB, -1, true);
  const mid2 = kid(34, 34, cloth(["#a82c60", "#d0407c", "#f0609a", "#ff94bc"]), cloth(["#1c4478", "#3a7cc4", "#6ca8e8"]), hairC, 0, true);
  function scene(f, t, ph) {
    const jump = Math.abs(Math.sin(ph * 2));
    const dy = -jump * 9, cross = Math.floor(f / 12) % 2;
    draw(ground);
    const mid = 34, footY = 53 + dy;
    const band = (yo, c, hi2, k) => {
      const pts = [[15, 52 + yo], [mid - 8 - k, footY + yo - (cross ? 4 : -1)], [mid + 8 + k, footY + yo + (cross ? 2 : -2)], [51, 52 + yo]];
      path(pts, "#3c0c34", 4);
      path(pts, c, 3);
      path(pts.map(p => [p[0], p[1] - 0.3]), hi2);
    };
    band(-4, "#c040a8", "#ff90e0", cross * 3);
    draw(left); draw(right); draw(mid2, 0, dy);
    part(() => {
      const k = cross * 4;
      const pts = [[13, 54], [mid - 6 + k, footY + 2 - (cross ? 6 : 0)], [mid + 6 - k, footY + 2], [53, 54]];
      const gum = M(["#b88400", "#e8b010", "#ffd420", "#fff07c"], null, 0.3);
      for (let i = 0; i < 3; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0.9, 0.9, gum);
    });
    if (jump > 0.8) {
      for (const x of [27, 34, 41]) { ln(x, footY + 3.4, x, footY + 6, "#4a90e8", 2); dot(x, footY + 6.8, "#a8d0ff"); }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return thread_window_game_hi;
},
function(){
const meat_slicer_hi = (() => {
  // 電動ハムスライサー　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [], post = [], cache = {};
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function col(c) {
    if (typeof c === "number") return c;
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255); }
    return p;
  }
  // 暗→明の色から11段階の階調を作る。tex は質感、gloss は照り返しの強さ
  function M(list, tex, gloss) {
    const src = list.map(col), r = new Uint32Array(11);
    for (let i = 0; i < 11; i++) {
      const f = i / 10 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    return { r, tex, gloss: gloss || 0 };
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
  // 質感
  const grain = (x, y) => Math.sin(y * 2.9 + vn(x * 0.13, y * 0.6) * 8) * 0.075 + (vn(x * 0.9, y * 3.5) - 0.5) * 0.08;
  const grainV = (x, y) => grain(y, x);
  const weave = (x, y, X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.04 : -0.04) + (h2(X, Y) - 0.5) * 0.06;
  const stone = (x, y, X, Y) => { const n = h2(X, Y); return (vn(x * 0.55, y * 0.55) - 0.5) * 0.17 + (n > 0.92 ? -0.1 : n > 0.85 ? 0.07 : 0); };
  const brush = (x, y) => (vn(x * 0.12, y * 3.2) - 0.5) * 0.13;
  const brushV = (x, y) => (vn(x * 3.2, y * 0.12) - 0.5) * 0.13;
  const skin = (x, y, X, Y) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.06 + (h2(X, Y) - 0.5) * 0.025;
  const paper = (x, y, X, Y) => (vn(X * 0.55, Y * 0.18) - 0.5) * 0.08 + (h2(X, Y) - 0.5) * 0.06;
  const food = (x, y, X, Y) => { const n = h2(X, Y); return (vn(X * 0.32, Y * 0.32) - 0.5) * 0.2 + (n > 0.93 ? 0.14 : n < 0.06 ? -0.14 : 0); };

  function set(X, Y, c) {
    T[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function paint(m, v, x, y, X, Y) {
    if (!m.r) return col(m);
    if (m.tex) v += m.tex(x, y, X, Y);
    const k = Math.floor(v * 10 + B4[(Y & 3) * 4 + (X & 3)] / 16 * 0.8 + 0.1);
    return m.r[k < 0 ? 0 : k > 10 ? 10 : k];
  }
  // 設計座標(0〜68)で範囲を走査する
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) set(X, Y, col(c));
      }
    }
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;
  function round(m, nx, ny, nz, x, y, X, Y) {
    const l = lit(nx, ny, nz);
    let v = 0.2 + 0.72 * l;
    if (m.gloss && l > 0) v += m.gloss * Math.pow(l, 12);
    if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
    return paint(m, v, x, y, X, Y);
  }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 面取りした平面。(nx,ny)は縁の外向き
  function face(m, base, nx, ny, k, x, y, X, Y) {
    let v = base;
    if (k > 0) {
      const ax = nx * k * 0.92, ay = ny * k * 0.92;
      v += (lit(ax, ay, Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay))) - 0.7) * 0.62;
    }
    return paint(m, v, x, y, X, Y);
  }
  // 角丸の箱。x,y,w,h は16bit版と同じ指定
  function box(x0, y0, w, h, m, r = 1.2, bev = 1.7, base = 0.62) {
    const cx = x0 + w / 2 - 0.5, cy = y0 + h / 2 - 0.5, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const sx = x - cx, sy = y - cy, qx = Math.abs(sx) - hw + r, qy = Math.abs(sy) - hh + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), o = Math.hypot(ox, oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o * Math.sign(sx); ny = oy / o * Math.sign(sy); }
      else if (qx > qy) nx = Math.sign(sx);
      else ny = Math.sign(sy);
      return face(m, base - sx / w * 0.12 - sy / h * 0.16, nx, ny, 1 + sd / bev, x, y, X, Y);
    });
  }
  function poly(p, m, bev = 1.3, base = 0.62) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    shape(ax, ay, bx, by, (x, y, X, Y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1)));
        const qx = xi + dx * t - x, qy = yi + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 1;
      return face(m, base - ((x - ax) / (bx - ax || 1) - 0.5) * 0.13 - ((y - ay) / (by - ay || 1) - 0.5) * 0.18, ex / d, ey / d, bev ? 1 - d / bev : 0, x, y, X, Y);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m) {
    const cx = x0 + w / 2 - 0.5;
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const nx = (x - cx) / (w / 2);
      return Math.abs(nx) > 1 || y < y0 - 0.5 || y > y0 + h - 0.5 ? 0 : round(m, nx, 0.05, Math.sqrt(1 - nx * nx), x, y, X, Y);
    });
  }
  const P = v => Math.round((v + 0.5) * Z - 0.5);
  // 画素単位の線(wは太さ)
  function ln(x0, y0, x1, y1, c, w = 1) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    const k = col(c), o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n) - o, Y = Math.round(Y0 + (Y1 - Y0) * i / n) - o;
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (X + a >= 0 && X + a < S && Y + b >= 0 && Y + b < S) set(X + a, Y + b, k);
      }
    }
  }
  function path(pts, c, w = 1) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  function ink(c) { return pack(18 + ((c & 255) * 0.2 | 0), 9 + (((c >> 8) & 255) * 0.16 | 0), 28 + (((c >> 16) & 255) * 0.2 | 0)); }
  // 独立した輪郭線を持つ部品として重ねる
  function part(fn) {
    const base = T, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const layer = T = pool.pop() || new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1), xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; continue; }
        const n = (y < S - 1 && layer[i + S]) || (x < S - 1 && layer[i + 1]) || (x > 0 && layer[i - 1]) || (y > 0 && layer[i - S]);
        if (n) base[i] = ink(n);
      }
    }
    for (let y = ya; y <= yb; y++) layer.fill(0, y * S + xa, y * S + xb + 1);
    pool.push(layer);
    T = base;
    if (bx1 >= 0) { bx0 = Math.min(o0, xa); by0 = Math.min(o1, ya); bx1 = Math.max(o2, xb); by1 = Math.max(o3, yb); }
    else { bx0 = o0; by0 = o1; bx1 = o2; by1 = o3; }
  }
  // 動かない絵は最初に一度だけ描いて保存する
  function sprite(fn) {
    const base = T, o = [bx0, by0, bx1, by1];
    const buf = T = new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const L = { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
    L.d = new Uint32Array(L.w * L.h);
    for (let j = 0; j < L.h; j++) L.d.set(buf.subarray((L.y + j) * S + L.x, (L.y + j) * S + L.x + L.w), j * L.w);
    T = base; [bx0, by0, bx1, by1] = o;
    return L;
  }
  function draw(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      const Y = oy + j;
      if (Y < 0 || Y >= S) continue;
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i], X = ox + i;
        if (c && X >= 0 && X < S) set(X, Y, c);
      }
    }
  }
  // 画素を逆写像して貼る(回転・伸縮用)。map(x,y)は元の設計座標を返す
  function warp(L, x0, y0, x1, y1, map) {
    shape(x0, y0, x1, y1, (x, y) => {
      const q = map(x, y), i = P(q[0]) - L.x, j = P(q[1]) - L.y;
      return i >= 0 && j >= 0 && i < L.w && j < L.h ? L.d[j * L.w + i] : 0;
    });
  }
  // 輪郭を付けない光・湯気・しぶき(nは画素の大きさ)
  function dot(x, y, c, n = 2) {
    const X = P(x) - (n >> 1), Y = P(y) - (n >> 1), k = col(c);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) post.push(X + a, Y + b, k);
  }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    const X = P(x), Y = P(y), a = col(c), b = col(core), len = Math.round(r * 2.5);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? a : b);
    for (let k = 2; k <= len; k++) {
      const q = k > len * 0.55 ? a : b;
      post.push(X - k, Y, q, X + k, Y, q, X, Y - k, q, X, Y + k, q);
    }
  }
  function flush() {
    data.set(fb);
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const steel = M(["#232c48", "#4a5474", "#7c8aaa", "#b8c6de", "#eef4ff", "#ffffff"], null, 0.45);
  const body = M(["#46506c", "#5c6a86", "#a8b6d0", "#d0dcf0", "#ffffff"], brush, 0.3);
  const tray = M(["#3c4664", "#4a5474", "#8fa0bc", "#d8e4f4", "#ffffff"], brush, 0.3);
  const blackM = M(["#10101c", "#1c1c2c", "#3a3a54", "#7c7c9c"], null, 0.3);
  const hamM = M(["#6c2030", "#a83848", "#e8707c", "#ffa4a4", "#ffd0c8"], food);
  const slab = M(["#b84c60", "#d86474", "#f07884", "#ffb0b0", "#ffd8d0"], food, 0.15);
  const base = sprite(() => {
    part(() => {
      box(12, 58, 6, 4, blackM, 0.6, 0.8); box(45, 58, 6, 4, blackM, 0.6, 0.8);
      box(9, 47, 45, 12, body, 3, 3);
      ell(17, 53, 3.4, 3.4, steel);
      ell(17, 53, 2.4, 2.4, M(["#5c0410", "#8a0c1c", "#d8202c", "#ff7a70", "#ffd0c8"], null, 0.5));
      box(24, 51.6, 16, 2.6, "#7888ac", 1, 0);
      ln(25, 52.2, 39, 52.2, "#3c4664");
      for (let x = 43; x < 51; x += 2) ln(x, 51, x, 55, "#7c8aaa");
      ln(12, 49, 40, 49, "#ffffff");
    });
    part(() => {
      ell(22, 30, 17, 17, steel);
      ell(22, 30, 15.4, 15.4, M(["#8a98b8", "#b8c6de", "#eef4ff"]));
      ell(22, 30, 13.4, 13.4, "#5c6a86");
      ell(22, 30, 13, 13, M(["#5c6a86", "#7c8aaa", "#a8b6d0", "#d4dff0", "#ffffff"], (x, y) => Math.sin(Math.hypot(x - 22, y - 30) * 5) * 0.04, 0.3));
      ell(22, 30, 5.4, 5.4, "#4a5474");
      ell(22, 30, 4.8, 4.8, steel);
      ell(22, 30, 1.2, 1.2, "#251728");
      for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.5; ell(22 + Math.cos(a) * 2.8, 30 + Math.sin(a) * 2.8, 0.6, 0.6, "#3c4664"); }
    });
  });
  const plate = sprite(() => part(() => {
    ell(44, 56, 17, 5, M(["#6c7c9c", "#8fa0bc", "#c8d4ec", "#f4f8ff", "#ffffff"], null, 0.3));
    ell(44, 55.6, 13.4, 3.6, M(["#a8b8d8", "#dce6f8", "#f4f8ff"]));
  }));
  const slice = (x, y, s) => part(() => {
    ell(x, y, 9, 4 * s, M(["#a83848", "#d05868", "#f07884", "#ff9ca0"]));
    ell(x, y, 7.6, 3 * s, slab);
    path([[x - 5, y], [x - 3, y - 1], [x - 1, y - 0.8]], "#fff0ec", 2);
    path([[x, y + 1 * s], [x + 2.4, y + 0.2], [x + 5, y]], "#fff0ec", 2);
    ell(x + 2, y - 1.4 * s, 1.1, 0.7 * s, "#ffe4e0");
  });
  const carriage = sprite(() => {
    part(() => {
      box(32, 38, 20, 6, tray, 1.2, 1.5);
      box(46, 24, 6, 15, tray, 2, 2);
      box(40, 44, 6, 3, M(["#232c48", "#4a5474", "#7c8aaa"]), 0.4, 0.8);
      for (let k = 0; k < 4; k++) ln(35 + k * 3.4, 40, 37 + k * 3.4, 42.6, "#6c7c9c");
    });
    part(() => {
      box(32, 23, 15, 15, hamM, 4.4, 3);
      path([[36, 26], [39, 27.4], [43, 27]], "#fff0e4", 2); path([[35, 31], [37.6, 31.4], [40, 33]], "#fff0e4", 2);
      path([[41, 34], [43, 34], [45, 33]], "#fff0e4", 2); path([[38, 35.6], [39.4, 36]], "#fff0e4");
      box(33.6, 23, 12, 2.4, M(["#d8a890", "#ffe0c8", "#fff4e8"], food), 1, 0.8);
    });
    part(() => {
      box(48, 18, 8, 7, blackM, 2.2, 2);
      ell(52, 21, 1.6, 1.6, tray);
    });
  });
  function scene(f, t, ph) {
    draw(base);
    for (let k = 0; k < 3; k++) {
      const a = ph * 6 + k * TAU / 3;
      for (let rr = 6.4; rr <= 11.8; rr += 0.4) dot(22 + Math.cos(a + rr * 0.04) * rr, 30 + Math.sin(a + rr * 0.04) * rr, "#ffffff", rr > 8 && rr < 10.6 ? 2 : 1);
    }
    const u = (f % 24) / 24;
    draw(carriage, (1 - Math.cos(u * TAU)) / 2 * 6, 0);
    draw(plate);
    slice(45, 56, 1);
    slice(43, 53, 1);
    const q = Math.min(1, u / 0.75);
    if (u < 0.75) slice(36 + q * 9 + Math.sin(q * TAU) * 3, 40 + q * q * 10, 0.45 + Math.abs(Math.cos(q * Math.PI * 1.5)) * 0.8);
    else slice(45, 50, 1);
    if (f % 24 >= 8 && f % 24 < 14) sparkle(33, 19, [1, 2, 3, 3, 2, 1][f % 24 - 8]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return meat_slicer_hi;
},
function(){
const companion_robot_home_hi = (() => {
  // 家庭の会話ロボット　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [], post = [], cache = {};
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function col(c) {
    if (typeof c === "number") return c;
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255); }
    return p;
  }
  // 暗→明の色から11段階の階調を作る。tex は質感、gloss は照り返しの強さ
  function M(list, tex, gloss) {
    const src = list.map(col), r = new Uint32Array(11);
    for (let i = 0; i < 11; i++) {
      const f = i / 10 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    return { r, tex, gloss: gloss || 0 };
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
  // 質感
  const grain = (x, y) => Math.sin(y * 2.9 + vn(x * 0.13, y * 0.6) * 8) * 0.075 + (vn(x * 0.9, y * 3.5) - 0.5) * 0.08;
  const grainV = (x, y) => grain(y, x);
  const weave = (x, y, X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.04 : -0.04) + (h2(X, Y) - 0.5) * 0.06;
  const stone = (x, y, X, Y) => { const n = h2(X, Y); return (vn(x * 0.55, y * 0.55) - 0.5) * 0.17 + (n > 0.92 ? -0.1 : n > 0.85 ? 0.07 : 0); };
  const brush = (x, y) => (vn(x * 0.12, y * 3.2) - 0.5) * 0.13;
  const brushV = (x, y) => (vn(x * 3.2, y * 0.12) - 0.5) * 0.13;
  const skin = (x, y, X, Y) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.06 + (h2(X, Y) - 0.5) * 0.025;
  const paper = (x, y, X, Y) => (vn(X * 0.55, Y * 0.18) - 0.5) * 0.08 + (h2(X, Y) - 0.5) * 0.06;
  const food = (x, y, X, Y) => { const n = h2(X, Y); return (vn(X * 0.32, Y * 0.32) - 0.5) * 0.2 + (n > 0.93 ? 0.14 : n < 0.06 ? -0.14 : 0); };

  function set(X, Y, c) {
    T[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function paint(m, v, x, y, X, Y) {
    if (!m.r) return col(m);
    if (m.tex) v += m.tex(x, y, X, Y);
    const k = Math.floor(v * 10 + B4[(Y & 3) * 4 + (X & 3)] / 16 * 0.8 + 0.1);
    return m.r[k < 0 ? 0 : k > 10 ? 10 : k];
  }
  // 設計座標(0〜68)で範囲を走査する
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) set(X, Y, col(c));
      }
    }
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;
  function round(m, nx, ny, nz, x, y, X, Y) {
    const l = lit(nx, ny, nz);
    let v = 0.2 + 0.72 * l;
    if (m.gloss && l > 0) v += m.gloss * Math.pow(l, 12);
    if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
    return paint(m, v, x, y, X, Y);
  }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 面取りした平面。(nx,ny)は縁の外向き
  function face(m, base, nx, ny, k, x, y, X, Y) {
    let v = base;
    if (k > 0) {
      const ax = nx * k * 0.92, ay = ny * k * 0.92;
      v += (lit(ax, ay, Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay))) - 0.7) * 0.62;
    }
    return paint(m, v, x, y, X, Y);
  }
  // 角丸の箱。x,y,w,h は16bit版と同じ指定
  function box(x0, y0, w, h, m, r = 1.2, bev = 1.7, base = 0.62) {
    const cx = x0 + w / 2 - 0.5, cy = y0 + h / 2 - 0.5, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const sx = x - cx, sy = y - cy, qx = Math.abs(sx) - hw + r, qy = Math.abs(sy) - hh + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), o = Math.hypot(ox, oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o * Math.sign(sx); ny = oy / o * Math.sign(sy); }
      else if (qx > qy) nx = Math.sign(sx);
      else ny = Math.sign(sy);
      return face(m, base - sx / w * 0.12 - sy / h * 0.16, nx, ny, 1 + sd / bev, x, y, X, Y);
    });
  }
  function poly(p, m, bev = 1.3, base = 0.62) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    shape(ax, ay, bx, by, (x, y, X, Y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1)));
        const qx = xi + dx * t - x, qy = yi + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 1;
      return face(m, base - ((x - ax) / (bx - ax || 1) - 0.5) * 0.13 - ((y - ay) / (by - ay || 1) - 0.5) * 0.18, ex / d, ey / d, bev ? 1 - d / bev : 0, x, y, X, Y);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m) {
    const cx = x0 + w / 2 - 0.5;
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const nx = (x - cx) / (w / 2);
      return Math.abs(nx) > 1 || y < y0 - 0.5 || y > y0 + h - 0.5 ? 0 : round(m, nx, 0.05, Math.sqrt(1 - nx * nx), x, y, X, Y);
    });
  }
  const P = v => Math.round((v + 0.5) * Z - 0.5);
  // 画素単位の線(wは太さ)
  function ln(x0, y0, x1, y1, c, w = 1) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    const k = col(c), o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n) - o, Y = Math.round(Y0 + (Y1 - Y0) * i / n) - o;
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (X + a >= 0 && X + a < S && Y + b >= 0 && Y + b < S) set(X + a, Y + b, k);
      }
    }
  }
  function path(pts, c, w = 1) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  function ink(c) { return pack(18 + ((c & 255) * 0.2 | 0), 9 + (((c >> 8) & 255) * 0.16 | 0), 28 + (((c >> 16) & 255) * 0.2 | 0)); }
  // 独立した輪郭線を持つ部品として重ねる
  function part(fn) {
    const base = T, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const layer = T = pool.pop() || new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1), xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; continue; }
        const n = (y < S - 1 && layer[i + S]) || (x < S - 1 && layer[i + 1]) || (x > 0 && layer[i - 1]) || (y > 0 && layer[i - S]);
        if (n) base[i] = ink(n);
      }
    }
    for (let y = ya; y <= yb; y++) layer.fill(0, y * S + xa, y * S + xb + 1);
    pool.push(layer);
    T = base;
    if (bx1 >= 0) { bx0 = Math.min(o0, xa); by0 = Math.min(o1, ya); bx1 = Math.max(o2, xb); by1 = Math.max(o3, yb); }
    else { bx0 = o0; by0 = o1; bx1 = o2; by1 = o3; }
  }
  // 動かない絵は最初に一度だけ描いて保存する
  function sprite(fn) {
    const base = T, o = [bx0, by0, bx1, by1];
    const buf = T = new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const L = { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
    L.d = new Uint32Array(L.w * L.h);
    for (let j = 0; j < L.h; j++) L.d.set(buf.subarray((L.y + j) * S + L.x, (L.y + j) * S + L.x + L.w), j * L.w);
    T = base; [bx0, by0, bx1, by1] = o;
    return L;
  }
  function draw(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      const Y = oy + j;
      if (Y < 0 || Y >= S) continue;
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i], X = ox + i;
        if (c && X >= 0 && X < S) set(X, Y, c);
      }
    }
  }
  // 画素を逆写像して貼る(回転・伸縮用)。map(x,y)は元の設計座標を返す
  function warp(L, x0, y0, x1, y1, map) {
    shape(x0, y0, x1, y1, (x, y) => {
      const q = map(x, y), i = P(q[0]) - L.x, j = P(q[1]) - L.y;
      return i >= 0 && j >= 0 && i < L.w && j < L.h ? L.d[j * L.w + i] : 0;
    });
  }
  // 輪郭を付けない光・湯気・しぶき(nは画素の大きさ)
  function dot(x, y, c, n = 2) {
    const X = P(x) - (n >> 1), Y = P(y) - (n >> 1), k = col(c);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) post.push(X + a, Y + b, k);
  }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    const X = P(x), Y = P(y), a = col(c), b = col(core), len = Math.round(r * 2.5);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? a : b);
    for (let k = 2; k <= len; k++) {
      const q = k > len * 0.55 ? a : b;
      post.push(X - k, Y, q, X + k, Y, q, X, Y - k, q, X, Y + k, q);
    }
  }
  function flush() {
    data.set(fb);
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = M(["#6c7ca4", "#8c9cc0", "#b8c8e4", "#e4ecfc", "#ffffff"], null, 0.35);
  const bezel = M(["#232c48", "#46567a", "#8090b4"], null, 0.3);
  const ringM = M(["#1c6cc0", "#1c94e8", "#40d0ff", "#b4f4ff", "#ffffff"], null);
  const scr = M(["#0a1028", "#141c3c", "#222c58"], (x, y, X, Y) => (Y % 3 === 0 ? -0.14 : 0));
  const eyeM = M(["#1c94e8", "#30d8ff", "#60f0ff", "#a0f8ff", "#ffffff"], null);
  const shell = sprite(() => part(() => {
    shape(13, 14, 55, 59, (x, y, X, Y) => {
      const ry = y < 40 ? 25 : 18.6, nx = (x - 34) / (20 - (y < 40 ? (40 - y) * 0.09 : 0)), ny = (y - 40) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(white, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
    for (let a = 0.35; a < Math.PI - 0.35; a += 0.02) {
      const x = 34 + Math.cos(a) * 17.6, y = 42 + Math.sin(a) * 3.4;
      ln(x, y + 2, x, y + 2, "#98a8cc"); ln(x, y + 2.6, x, y + 2.6, "#ffffff");
    }
  }));
  const face2 = sprite(() => {
    const screen = (rx, ry, m, base2) => shape(34 - rx, 31 - ry, 34 + rx, 31 + ry, (x, y, X, Y) => {
      const nx = (x - 34) / rx, ny = (y - 31) / ry;
      return nx * nx * nx * nx + ny * ny * ny * ny <= 1 ? paint(m, base2 - (nx + ny) * 0.14, x, y, X, Y) : 0;
    });
    screen(16, 12, bezel, 0.5);
    screen(14.6, 10.6, scr, 0.45);
    path([[21.6, 27], [22.6, 24.4], [25, 22.6], [28, 21.8]], "#5c70a8", 2);
  });
  const stand = sprite(() => part(() => {
    ell(34, 59, 14, 2.6, M(["#2c3654", "#4a5474", "#7c8aaa", "#b8c6de"], brush, 0.2));
  }));
  function scene(f, t, ph) {
    const tilt = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : 0;
    const lean = tilt * 0.22, bob = Math.sin(ph * 2);
    const co = Math.cos(lean), si = Math.sin(lean);
    const R = (x, y) => [34 + (x - 34) * co - (y - 40) * si, 40 + bob + (x - 34) * si + (y - 40) * co];
    const inv = (x, y) => { const dx = x - 34, dy = y - 40 - bob; return [34 + dx * co + dy * si, 40 - dx * si + dy * co]; };
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    part(() => {
      shape(14, 1, 54, 20, (x, y, X, Y) => {
        const p = inv(x, y), nx = (p[0] - 34) / 15, ny = (p[1] - 10) / 4.6, d = nx * nx + ny * ny;
        if (d > 1 || d < 0.42) return 0;
        const s = Math.sin((Math.sqrt(d) - 0.65) / 0.35 * Math.PI);
        return paint(ringM, (ny < 0 ? 0.5 : 0.18) + pulse * 0.24 + s * 0.3, x, y, X, Y);
      });
    });
    if (pulse > 0.6) for (const p of [[14, 8], [54, 8], [16, 4], [52, 4]]) { dot(p[0], p[1], "#6ce0ff", 3); dot(p[0], p[1], "#d8f8ff", 1); }
    draw(stand);
    part(() => warp(shell, 6, 10, 62, 62, inv));
    warp(face2, 12, 12, 56, 52, inv);
    const blink = (f >= 20 && f < 23) || (f >= 42 && f < 44);
    for (const s of [-1, 1]) {
      const e = R(34 + s * 6.5, 30);
      if (blink) { const a = R(34 + s * 6.5 - 3, 30), b = R(34 + s * 6.5 + 3, 30); ln(a[0], a[1], b[0], b[1], "#60f0ff", 3); }
      else { ell(e[0], e[1], 3, 4.4, eyeM); ell(e[0], e[1] - 1, 1.8, 2.2, "#c4fcff"); ell(e[0] - 0.9, e[1] - 2, 0.8, 1, "#ffffff"); ell(e[0] + 0.9, e[1] + 2, 0.5, 0.5, "#ffffff"); }
      const c = R(34 + s * 11, 36.6);
      ell(c[0], c[1], 1.9, 1.1, "#ff6a9a");
    }
    path([R(31.8, 37), R(32.8, 38.2), R(34, 38.6), R(35.2, 38.2), R(36.2, 37)], "#60f0ff", 2);
    const core = R(34, 51);
    ell(core[0], core[1], 3.6, 3.6, "#8c9cc0");
    ell(core[0], core[1], 2.8, 2.8, M(["#1c6cc0", "#1c94e8", "#40d0ff", "#c4f8ff"], null, 0.5));
    const wave = tilt * 9;
    for (const h of [[12, 46 + bob], [56, 46 + bob - wave]]) part(() => {
      ell(h[0], h[1], 5.6, 5.6, white);
      path([[h[0] - 2.4, h[1] + 3], [h[0], h[1] + 3.8], [h[0] + 2.4, h[1] + 3]], "#98a8cc");
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return companion_robot_home_hi;
},
function(){
const nail_dryer_hi = (() => {
  // ネイル硬化ライト　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [], post = [], cache = {};
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function col(c) {
    if (typeof c === "number") return c;
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = pack(n >> 16, (n >> 8) & 255, n & 255); }
    return p;
  }
  // 暗→明の色から11段階の階調を作る。tex は質感、gloss は照り返しの強さ
  function M(list, tex, gloss) {
    const src = list.map(col), r = new Uint32Array(11);
    for (let i = 0; i < 11; i++) {
      const f = i / 10 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    return { r, tex, gloss: gloss || 0 };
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
  // 質感
  const grain = (x, y) => Math.sin(y * 2.9 + vn(x * 0.13, y * 0.6) * 8) * 0.075 + (vn(x * 0.9, y * 3.5) - 0.5) * 0.08;
  const grainV = (x, y) => grain(y, x);
  const weave = (x, y, X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.04 : -0.04) + (h2(X, Y) - 0.5) * 0.06;
  const stone = (x, y, X, Y) => { const n = h2(X, Y); return (vn(x * 0.55, y * 0.55) - 0.5) * 0.17 + (n > 0.92 ? -0.1 : n > 0.85 ? 0.07 : 0); };
  const brush = (x, y) => (vn(x * 0.12, y * 3.2) - 0.5) * 0.13;
  const brushV = (x, y) => (vn(x * 3.2, y * 0.12) - 0.5) * 0.13;
  const skin = (x, y, X, Y) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.06 + (h2(X, Y) - 0.5) * 0.025;
  const paper = (x, y, X, Y) => (vn(X * 0.55, Y * 0.18) - 0.5) * 0.08 + (h2(X, Y) - 0.5) * 0.06;
  const food = (x, y, X, Y) => { const n = h2(X, Y); return (vn(X * 0.32, Y * 0.32) - 0.5) * 0.2 + (n > 0.93 ? 0.14 : n < 0.06 ? -0.14 : 0); };

  function set(X, Y, c) {
    T[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function paint(m, v, x, y, X, Y) {
    if (!m.r) return col(m);
    if (m.tex) v += m.tex(x, y, X, Y);
    const k = Math.floor(v * 10 + B4[(Y & 3) * 4 + (X & 3)] / 16 * 0.8 + 0.1);
    return m.r[k < 0 ? 0 : k > 10 ? 10 : k];
  }
  // 設計座標(0〜68)で範囲を走査する
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) set(X, Y, col(c));
      }
    }
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;
  function round(m, nx, ny, nz, x, y, X, Y) {
    const l = lit(nx, ny, nz);
    let v = 0.2 + 0.72 * l;
    if (m.gloss && l > 0) v += m.gloss * Math.pow(l, 12);
    if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
    return paint(m, v, x, y, X, Y);
  }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : round(m, nx, ny, Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  // 面取りした平面。(nx,ny)は縁の外向き
  function face(m, base, nx, ny, k, x, y, X, Y) {
    let v = base;
    if (k > 0) {
      const ax = nx * k * 0.92, ay = ny * k * 0.92;
      v += (lit(ax, ay, Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay))) - 0.7) * 0.62;
    }
    return paint(m, v, x, y, X, Y);
  }
  // 角丸の箱。x,y,w,h は16bit版と同じ指定
  function box(x0, y0, w, h, m, r = 1.2, bev = 1.7, base = 0.62) {
    const cx = x0 + w / 2 - 0.5, cy = y0 + h / 2 - 0.5, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const sx = x - cx, sy = y - cy, qx = Math.abs(sx) - hw + r, qy = Math.abs(sy) - hh + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), o = Math.hypot(ox, oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o * Math.sign(sx); ny = oy / o * Math.sign(sy); }
      else if (qx > qy) nx = Math.sign(sx);
      else ny = Math.sign(sy);
      return face(m, base - sx / w * 0.12 - sy / h * 0.16, nx, ny, 1 + sd / bev, x, y, X, Y);
    });
  }
  function poly(p, m, bev = 1.3, base = 0.62) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    shape(ax, ay, bx, by, (x, y, X, Y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1)));
        const qx = xi + dx * t - x, qy = yi + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 1;
      return face(m, base - ((x - ax) / (bx - ax || 1) - 0.5) * 0.13 - ((y - ay) / (by - ay || 1) - 0.5) * 0.18, ex / d, ey / d, bev ? 1 - d / bev : 0, x, y, X, Y);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m) {
    const cx = x0 + w / 2 - 0.5;
    shape(x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5, (x, y, X, Y) => {
      const nx = (x - cx) / (w / 2);
      return Math.abs(nx) > 1 || y < y0 - 0.5 || y > y0 + h - 0.5 ? 0 : round(m, nx, 0.05, Math.sqrt(1 - nx * nx), x, y, X, Y);
    });
  }
  const P = v => Math.round((v + 0.5) * Z - 0.5);
  // 画素単位の線(wは太さ)
  function ln(x0, y0, x1, y1, c, w = 1) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    const k = col(c), o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n) - o, Y = Math.round(Y0 + (Y1 - Y0) * i / n) - o;
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (X + a >= 0 && X + a < S && Y + b >= 0 && Y + b < S) set(X + a, Y + b, k);
      }
    }
  }
  function path(pts, c, w = 1) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  function ink(c) { return pack(18 + ((c & 255) * 0.2 | 0), 9 + (((c >> 8) & 255) * 0.16 | 0), 28 + (((c >> 16) & 255) * 0.2 | 0)); }
  // 独立した輪郭線を持つ部品として重ねる
  function part(fn) {
    const base = T, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const layer = T = pool.pop() || new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1), xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; continue; }
        const n = (y < S - 1 && layer[i + S]) || (x < S - 1 && layer[i + 1]) || (x > 0 && layer[i - 1]) || (y > 0 && layer[i - S]);
        if (n) base[i] = ink(n);
      }
    }
    for (let y = ya; y <= yb; y++) layer.fill(0, y * S + xa, y * S + xb + 1);
    pool.push(layer);
    T = base;
    if (bx1 >= 0) { bx0 = Math.min(o0, xa); by0 = Math.min(o1, ya); bx1 = Math.max(o2, xb); by1 = Math.max(o3, yb); }
    else { bx0 = o0; by0 = o1; bx1 = o2; by1 = o3; }
  }
  // 動かない絵は最初に一度だけ描いて保存する
  function sprite(fn) {
    const base = T, o = [bx0, by0, bx1, by1];
    const buf = T = new Uint32Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const L = { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
    L.d = new Uint32Array(L.w * L.h);
    for (let j = 0; j < L.h; j++) L.d.set(buf.subarray((L.y + j) * S + L.x, (L.y + j) * S + L.x + L.w), j * L.w);
    T = base; [bx0, by0, bx1, by1] = o;
    return L;
  }
  function draw(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      const Y = oy + j;
      if (Y < 0 || Y >= S) continue;
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i], X = ox + i;
        if (c && X >= 0 && X < S) set(X, Y, c);
      }
    }
  }
  // 画素を逆写像して貼る(回転・伸縮用)。map(x,y)は元の設計座標を返す
  function warp(L, x0, y0, x1, y1, map) {
    shape(x0, y0, x1, y1, (x, y) => {
      const q = map(x, y), i = P(q[0]) - L.x, j = P(q[1]) - L.y;
      return i >= 0 && j >= 0 && i < L.w && j < L.h ? L.d[j * L.w + i] : 0;
    });
  }
  // 輪郭を付けない光・湯気・しぶき(nは画素の大きさ)
  function dot(x, y, c, n = 2) {
    const X = P(x) - (n >> 1), Y = P(y) - (n >> 1), k = col(c);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) post.push(X + a, Y + b, k);
  }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    const X = P(x), Y = P(y), a = col(c), b = col(core), len = Math.round(r * 2.5);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? a : b);
    for (let k = 2; k <= len; k++) {
      const q = k > len * 0.55 ? a : b;
      post.push(X - k, Y, q, X + k, Y, q, X, Y - k, q, X, Y + k, q);
    }
  }
  function flush() {
    data.set(fb);
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = M(["#7c8cb0", "#98a8c8", "#c8d4ec", "#eef2fc", "#ffffff"], null, 0.35);
  const inner = M(["#240c40", "#3a1460", "#4a1c78", "#5c24a0"], null);
  const mid1 = M(["#4c1c8c", "#6a28a8", "#8438c8"], null);
  const uvA = M(["#6428a8", "#7a32c0", "#9848e0", "#b060f0"], null);
  const uvB = M(["#7430c0", "#8c3cd8", "#a850f0", "#c474ff"], null);
  const uvC = M(["#8c3cd8", "#a454ec", "#c474ff", "#e0a8ff", "#f4dcff"], null);
  const flesh = M(["#9a5440", "#c8785a", "#e89c78", "#f8bc94", "#ffd8b8", "#ffeeda"], skin);
  const nailOff = M(["#a83468", "#e8609c", "#ff94bc", "#ffc4da"], null, 0.3);
  const nailOn = M(["#7a0838", "#b80c4c", "#f0206c", "#ff6ca0", "#ffd0e0"], null, 0.7);
  const domeAt = (rx, ry, cy, m, lift) => shape(34 - rx, cy - ry, 34 + rx, 53, (x, y, X, Y) => {
    const nx = (x - 34) / rx, ny = Math.min(0, y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1 || y > 53) return 0;
    const l = -0.5 * nx - 0.6 * ny + 0.5 * Math.sqrt(1 - d);
    return paint(m, lift === undefined ? 0.2 + l * 0.72 + (d > 0.84 && ny < 0 && nx > 0.3 ? 0.14 : 0) : lift + (1 - d) * 0.34, x, y, X, Y);
  });
  const shell = sprite(() => {
    part(() => box(7, 50, 55, 10, white, 3, 3));
    part(() => {
      domeAt(27, 29, 37, white);
      for (const s of [-1, 1]) ln(34 + s * 26, 46, 34 + s * 26, 50, "#98a8c8");
    });
    part(() => domeAt(21, 21, 39, inner, 0.2));
  });
  function scene(f, t, ph) {
    const pulse = 0.5 + 0.5 * Math.sin(ph * 3);
    draw(shell);
    domeAt(19, 19, 39, mid1, 0.3);
    domeAt(15, 14, 41, pulse > 0.33 ? uvB : uvA, 0.34);
    domeAt(10, 8, 43, uvC, 0.2 + pulse * 0.34);
    for (const p of [[21, 29], [27, 23], [34, 21], [41, 23], [47, 29]]) {
      ell(p[0], p[1] + 0.4, 1.8, 1.3, "#c890ff");
      ell(p[0], p[1] + 0.3, 1.2, 0.9, "#f0d0ff");
      ell(p[0] - 0.2, p[1], 0.6, 0.5, "#ffffff");
      if (pulse > 0.4) { dot(p[0], p[1] + 3, "#d8a0ff"); dot(p[0], p[1] + 5, "#b878f0"); dot(p[0], p[1] + 6.4, "#a864e8", 1); }
    }
    ell(11, 55, 3, 3, "#7c8cb0");
    ell(11, 55, 2.4, 2.4, M(["#0c5cb0", "#1c94e8", "#40d0ff", "#b4f4ff"], null, 0.5));
    box(51.6, 53.6, 8, 3.4, "#3a2458", 0.6, 0);
    for (let k = 0; k <= Math.floor(t * 5); k++) ln(53 + k * 1.2, 54.8, 53.4 + k * 1.2, 54.8, "#60f0a0", 3);
    path([[12, 20], [13, 16.4], [16, 13]], "#ffffff", 3);
    const inY = Math.max(0, f < 8 ? 1 - f / 8 : f >= 42 ? (f - 42) / 6 : 0) * 6;
    const fingers = [[24, 38, 2.6], [30, 33, 2.8], [37, 32, 2.8], [44, 36, 2.6]];
    part(() => {
      ell(34, 51 + inY * 0.5, 13, 7, flesh);
      box(27, 52 + inY, 15, 9 - inY, flesh, 2, 2);
    });
    for (const p of fingers) part(() => {
      const bx = 34 + (p[0] - 34) * 0.7;
      seg(bx, 50 + inY * 0.5, p[0], p[1] + inY, 3.2, p[2], flesh);
      const jx = (bx + p[0]) / 2, jy = (50 + inY * 0.5 + p[1] + inY) / 2;
      path([[jx - 1.6, jy], [jx, jy + 0.6], [jx + 1.6, jy]], "#c8785a");
    });
    part(() => { seg(44, 53 + inY * 0.5, 52, 45 + inY, 3.6, 2.8, flesh); });
    const nails = fingers.concat([[52, 45, 2.6]]);
    const done = f >= 24;
    for (const p of nails) {
      ell(p[0], p[1] + inY + 0.2, 2.1, 2.9, "#c8785a");
      ell(p[0], p[1] + inY, 1.8, 2.6, done ? nailOn : nailOff);
      ln(p[0] - 0.9, p[1] - 1.4 + inY, p[0] - 0.9, p[1] + inY, done ? "#ffffff" : "#ffd0e4", done ? 2 : 1);
    }
    nails.forEach((p, i) => {
      const s = f - 24 - i * 3;
      if (s >= 0 && s < 6) sparkle(p[0] - 1, p[1] - 1 + inY, [1, 2, 3, 3, 2, 1][s]);
    });
    part(() => { box(22, 58, 25, 4, white, 1, 1.2); ln(25, 59.4, 43, 59.4, "#c8d4ec"); });
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return nail_dryer_hi;
}
]);
