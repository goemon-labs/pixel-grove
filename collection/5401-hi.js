window.pixelBatch("5401-hi",[
function(){
const rakugan_hi = (() => {
  // 四季の落雁　12fps・48コマ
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

  const lacquer = M(["#1c0810", "#3a1420", "#6e1522", "#8e1e28", "#b42c30", "#e8605a"], grain, 0.2);
  const sugarY = M(["#a87428", "#d9a640", "#f2c95c", "#ffe38a", "#fff3b8", "#fffdea"], stone);
  const sugarO = M(["#8a3418", "#b4502a", "#e8753c", "#ff9a5a", "#ffc08a", "#ffe4c4"], stone);
  const sugarP = M(["#9a3c60", "#d9648a", "#f08aa8", "#ffb4c8", "#ffdce4", "#fff4f7"], stone);
  const sugarG = M(["#3c7450", "#5c9a6e", "#8ccf9a", "#b8e8b4", "#e4fadc", "#fbfff6"], stone);
  const tray = sprite(() => {
    part(() => {
      poly([[9, 12], [58, 12], [63, 54], [4, 54]], M(["#1c0810", "#3a1420", "#6e1522"], grain, 0.3), 2);
      poly([[4, 54], [63, 54], [61, 60], [6, 60]], M(["#2a0a12", "#5a101c", "#8e1e28", "#b42c30"], grain), 1.6, 0.5);
      ln(8, 56, 59, 56, "#c8403c");
      ln(8, 56.6, 59, 56.6, "#8e1e28");
      poly([[11, 15], [56, 15], [59, 51], [8, 51]], M(["#2a0a12", "#5a101c", "#7a1824"], grain), 1.5, 0.5);
      poly([[13, 17], [54, 17], [57, 49], [10, 49]], lacquer, 1.2, 0.66);
      ln(10, 12.6, 57, 12.6, "#e8605a");
      path([[12, 20], [11, 40]], "#e8605a");
      ln(15, 19, 27, 19, "#f08a70");
      ln(15, 20, 21, 20, "#d05048");
    });
  });
  function petalFlower(cx, cy, mat, side, rim, seed) {
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10;
      ell(cx + Math.cos(a) * 6.5, cy + 3 + Math.sin(a) * 5.2, 2.6, 2.4, side);
    }
    ell(cx, cy + 3, 7, 6, side);
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10;
      ell(cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 5.2, 2.6, 2.4, mat);
    }
    ell(cx, cy, 6.2, 5.2, mat);
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 + 0.31;
      ln(cx + Math.cos(a) * 2.6, cy + Math.sin(a) * 2.1, cx + Math.cos(a) * 7.6, cy + Math.sin(a) * 6.2, rim);
      ln(cx + Math.cos(a + 0.12) * 3, cy + Math.sin(a + 0.12) * 2.4, cx + Math.cos(a + 0.1) * 6.4, cy + Math.sin(a + 0.1) * 5.2, "#fffbe0");
    }
    ell(cx, cy, 2.4, 2, M(["#b87418", "#e09a30", "#ffcc50", "#fff0a0"]));
    for (let k = 0; k < 6; k++) ln(cx + Math.cos(k) * 1.3, cy + Math.sin(k), cx + Math.cos(k) * 1.3, cy + Math.sin(k), "#a86414");
  }
  const kiku = sprite(() => part(() => petalFlower(21, 24, sugarY, M(["#8a5c18", "#c99a3c", "#e0b450"], stone), "#d9a640")));
  const momiji = sprite(() => part(() => {
    const cx = 46, cy = 25;
    const p = [[0, -10], [1.3, -6], [3, -6.6], [2.6, -3.6], [8, -7], [7, -3], [9, -2.4], [7.4, -0.8], [11, 1], [7, 2], [7.6, 3.8], [5, 3.4], [7, 8], [3, 6], [1, 6.4], [0, 9.4], [-1, 6.4], [-3, 6], [-7, 8], [-5, 3.4], [-7.6, 3.8], [-7, 2], [-11, 1], [-7.4, -0.8], [-9, -2.4], [-7, -3], [-8, -7], [-2.6, -3.6], [-3, -6.6], [-1.3, -6]];
    poly(p.map(q => [cx + q[0], cy + q[1] * 0.85 + 3]), M(["#6e240e", "#9a3c1c", "#c95a2c"], stone), 1);
    poly(p.map(q => [cx + q[0], cy + q[1] * 0.85]), sugarO, 1.8);
    for (const e of [[0, -7], [-6, -5], [6, -5], [-8, 1], [8, 1], [-5, 6], [5, 6]]) {
      ln(cx, cy + 1.5, cx + e[0], cy + e[1] * 0.85, "#c95a2c");
      ln(cx + 0.5, cy + 1.2, cx + e[0] * 0.8 + 0.5, cy + e[1] * 0.68 + 0.2, "#ffc08a");
      const mx = cx + e[0] * 0.5, my = cy + 1.5 + (e[1] * 0.85 - 1.5) * 0.5;
      ln(mx, my, mx + e[0] * 0.14 + e[1] * 0.14, my + e[1] * 0.14 - e[0] * 0.14, "#d8683a");
      ln(mx, my, mx + e[0] * 0.14 - e[1] * 0.14, my + e[1] * 0.14 + e[0] * 0.14, "#d8683a");
    }
    seg(cx, cy + 4, cx, cy + 8.5, 0.6, 0.6, "#c95a2c");
  }));
  function plum(cx, cy, mat, side, rim) {
    for (const lay of [[3, side], [0, mat]]) {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - Math.PI / 2;
        ell(cx + Math.cos(a) * 5.4, cy + lay[0] + Math.sin(a) * 4.6, 4.4, 3.8, lay[1]);
      }
      ell(cx, cy + lay[0], 5, 4, lay[1]);
    }
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - Math.PI / 2, b = a + Math.PI / 5;
      ln(cx + Math.cos(b) * 2.5, cy + Math.sin(b) * 2.1, cx + Math.cos(b) * 6, cy + Math.sin(b) * 5.2, rim);
      ln(cx, cy, cx + Math.cos(a) * 4.4, cy + Math.sin(a) * 3.7, rim);
      ell(cx + Math.cos(a) * 4.4, cy + Math.sin(a) * 3.7, 0.9, 0.8, "#fff6c0");
      for (const s of [-0.4, 0.4]) ln(cx + Math.cos(a + s) * 6.8, cy + Math.sin(a + s) * 5.8, cx + Math.cos(a + s * 0.4) * 8.2, cy + Math.sin(a + s * 0.4) * 7, "#fff4f4");
    }
    ell(cx, cy, 1.8, 1.6, M(["#c89018", "#ffe066", "#fff8c0"]));
  }
  const ume = sprite(() => part(() => plum(21, 39, sugarP, M(["#7a2848", "#a84468", "#d9648a"], stone), "#e07a9c")));
  const green = sprite(() => plum(45, 39, sugarG, M(["#2c5840", "#4a8460", "#6cae80"], stone), "#7cb88a"));
  function scene(f, t, ph) {
    draw(tray); draw(kiku); draw(momiji); draw(ume);
    const open = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : f < 44 ? 1 - (f - 36) / 8 : 0;
    const gap = open * 3, cx = 45, cy = 39;
    const edge = y => cx - 0.5 + Math.abs((((y * 0.55) % 2) + 2) % 2 - 1) * 1.6 - 0.8 + (vn(y * 1.7, 3) - 0.5) * 0.9;
    for (const s of [-1, 1]) part(() => {
      const ox = s * gap, oy = s > 0 ? open : 0;
      shape(cx - 11 + ox, cy - 10, cx + 11 + ox, cy + 13, (x, y) => {
        const sx = x - ox, sy = y - oy, e = edge(sy), i = P(sx) - green.x, j = P(sy) - green.y;
        if (i < 0 || j < 0 || i >= green.w || j >= green.h) return 0;
        const c = green.d[j * green.w + i];
        if (!c || (s < 0 ? sx > e : sx <= e)) return 0;
        if (gap > 0.6 && Math.abs(sx - e) < 1.3) return vn(sx * 3, sy * 3) > 0.55 ? "#fffbe8" : "#dcefc8";
        return c;
      });
    });
    if (f >= 10 && f < 40) {
      for (let k = 0; k < 18; k++) {
        if (f - 10 < k * 0.6) continue;
        const q = Math.min(1, (f - 10 - k * 0.6) / 10);
        const x = 45 + ((k * 7) % 9) - 4 + (h2(k, 2) - 0.5) * 1.5, y = 42 + q * (6 + (k % 3) * 2.2);
        dot(x, y, k % 3 === 0 ? "#b8e8b4" : k % 2 ? "#e4fadc" : "#ffffff", k % 4 === 0 ? 3 : 2);
      }
    }
    const s = f % 16, spots = [[17, 20], [50, 20], [17, 36]];
    if (s < 6) sparkle(spots[Math.floor(f / 16)][0], spots[Math.floor(f / 16)][1], [1, 2, 3, 2, 1, 1][s]);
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
return rakugan_hi;
},
function(){
const sawachi_platter_hi = (() => {
  // 豪快な皿鉢料理　12fps・48コマ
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

  const indigo = M(["#0c1434", "#14204a", "#1c2e6e", "#2a449a", "#3e62c4", "#6c92e4", "#b4d0ff"], null, 0.3);
  const china = M(["#8494bc", "#b8c4e0", "#dde6f6", "#f4f8ff", "#ffffff"], null, 0.2);
  const leaf = M(["#0c3420", "#1e5a34", "#2f8a44", "#58b858", "#a4e884"], food);
  const fryM = M(["#5c2c08", "#9a5214", "#cc7a1e", "#ee9e30", "#ffc456", "#ffe8a0"], food, 0.1);
  const tataki = M(["#5c0f20", "#9a2434", "#d8404c", "#f86c70", "#ffb0a8"], (x, y, X, Y) => Math.sin((x - y) * 3.1 + vn(x, y) * 3) * 0.08, 0.35);
  const sear = M(["#1c080c", "#3a1014", "#5a1c20", "#8a3c28", "#b4643c"], food);
  const rice = M(["#a8a08c", "#c8c0ac", "#e8e2d0", "#fffdf0", "#ffffff"], (x, y, X, Y) => (vn(x * 1.9, y * 1.9) - 0.5) * 0.3);
  const scallion = M(["#1e5a34", "#48a040", "#8ce060", "#e0ffa8"]);
  const base = sprite(() => {
    part(() => ell(34, 45, 29, 17, M(["#080e28", "#14204a", "#22346c"])));
    part(() => {
      ell(34, 42, 29, 17, indigo);
      ell(34, 42, 24.6, 14, M(["#14204a", "#1c2e6e", "#2a449a"]));
      ell(34, 42.3, 23.8, 13.4, china);
      for (let k = 0; k < 24; k++) {
        const a = k * TAU / 24, x = 34 + Math.cos(a) * 26.8, y = 42 + Math.sin(a) * 15.4;
        ell(x, y, 1.3, 0.8, "#e8f0ff");
        ln(x - 1, y + 0.9, x + 1, y + 0.9, "#8cb0f0");
        const b = a + TAU / 48, u = 34 + Math.cos(b) * 26.8, v = 42 + Math.sin(b) * 15.4;
        ln(u, v - 0.6, u, v + 0.6, "#b4d0ff");
        ln(u - 0.6, v, u + 0.6, v, "#b4d0ff");
      }
    });
    const shiso = (cx, cy) => {
      ell(cx, cy, 8, 6, leaf);
      for (let k = 0; k < 14; k++) {
        const a = k * TAU / 14;
        ell(cx + Math.cos(a) * 7.6, cy + Math.sin(a) * 5.6, 1.3, 1.1, leaf);
      }
      ln(cx - 6, cy + 2, cx + 6, cy - 2, "#8cd870");
      for (let k = -2; k <= 2; k++) {
        ln(cx + k * 2.3, cy - k * 0.77, cx + k * 2.3 + 1, cy - k * 0.77 - 3, "#6cc460");
        ln(cx + k * 2.3, cy - k * 0.77, cx + k * 2.3 + 2.4, cy - k * 0.77 + 2, "#6cc460");
      }
    };
    part(() => shiso(22, 33));
    part(() => shiso(45, 31));
    part(() => {
      ell(33.5, 34, 9.5, 5.5, M(["#9caccc", "#c4d0e8", "#e8eefc", "#ffffff"], (x, y) => Math.sin(x * 4.2 + Math.sin(y * 1.7) * 2) * 0.16));
      for (let k = 0; k < 12; k++) {
        const x = 26 + h2(k, 1) * 14, y = 31 + h2(k, 2) * 5;
        path([[x, y + 1.6], [x + 1.4 + h2(k, 3), y], [x + 3, y + 0.8]], "#ffffff");
      }
    });
    const fry = (x, y, r) => part(() => {
      ell(x, y, r, r - 1, fryM);
      for (let k = 0; k < 22; k++) {
        const a = h2(k, x) * TAU, q = Math.sqrt(h2(k, y)) * (r - 0.6);
        ell(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.85, 0.9, 0.75, fryM);
      }
    });
    fry(30, 25, 6); fry(40, 24, 6); fry(35, 19, 6);
    part(() => {
      seg(28, 21, 21, 13, 2.8, 2, M(["#8a4a10", "#cc7a1e", "#eea030", "#ffd470", "#fff0b0"], food));
      for (let k = 0; k < 6; k++) ln(22 + k, 12 + k * 1.3, 23 + k, 15 + k * 1.3, "#ffd470");
    });
    part(() => {
      poly([[21, 14], [15, 13], [18.4, 10.6], [17, 6], [20, 9], [23, 11]], M(["#8a1c14", "#c02c20", "#e8402c", "#ff7a54", "#ffc0a0"]));
      ln(20, 12, 17, 12, "#ffc0a0"); ln(20, 11, 18, 8, "#ffc0a0");
    });
    part(() => {
      ell(48, 26, 7, 7, M(["#9a3c08", "#c85c10", "#e8781c", "#ffac40"], food));
      ell(48, 26, 5.8, 5.8, "#ffe0a0");
      ell(48, 26, 5, 5, M(["#e07810", "#ffa828", "#ffc850", "#ffe488"], food, 0.2));
      for (let k = 0; k < 8; k++) ln(48, 26, 48 + Math.cos(k * TAU / 8 + 0.2) * 4.8, 26 + Math.sin(k * TAU / 8 + 0.2) * 4.8, "#fff0c0");
      ell(48, 26, 1.1, 1.1, "#fff4d8");
    });
    part(() => {
      ell(52, 34, 4, 4.5, M(["#5c0818", "#8e1426", "#d02434", "#ff5a50", "#ffc0b0"], food, 0.4));
      for (let k = 0; k < 7; k++) { const x = 50 + h2(k, 7) * 4, y = 32 + h2(k, 9) * 5; ln(x, y, x, y, "#ffe466"); }
      for (const a of [-2.6, -1.9, -1.2, -0.5]) seg(52, 30, 52 + Math.cos(a) * 3.4, 30 + Math.sin(a) * 1.8, 1, 0.3, leaf);
    });
    part(() => {
      ell(15, 37, 4.5, 4, M(["#1c4a14", "#3a7a24", "#62aa2c", "#96d444", "#d0f47a"], food, 0.2));
      for (let k = 0; k < 5; k++) ln(15, 37, 15 + Math.cos(k * TAU / 5) * 3, 37 + Math.sin(k * TAU / 5) * 2.6, "#e4ffa8");
    });
    for (let k = 0; k < 5; k++) {
      const x = 16 + k * 5, y = 42 + k * 2.2;
      part(() => {
        poly([[x, y - 2], [x + 5, y - 6], [x + 10, y + 1], [x + 4, y + 7]], sear, 2);
        poly([[x + 1.4, y - 1.6], [x + 5, y - 4.4], [x + 8.6, y + 1], [x + 4, y + 5.2]], tataki, 1.2);
        path([[x + 2.6, y + 0.4], [x + 4.6, y - 1.8], [x + 6.6, y - 1.4]], "#ffc0b8");
        path([[x + 3.4, y + 3], [x + 5.4, y + 0.8], [x + 7.2, y + 1.2]], "#f88c8c");
      });
      part(() => { ell(x + 6, y - 3.4, 1.3, 1, scallion); ell(x + 2.8, y + 1.4, 1, 0.8, scallion); });
    }
    const sushi = (x, y, list, stripe) => part(() => {
      ell(x, y + 2, 5.5, 3.5, rice);
      ell(x, y - 1, 6, 3, M(list, null, 0.4));
      for (let k = -1; k <= 1; k++) path([[x + k * 2.4 - 1.6, y - 0.4], [x + k * 2.4 + 1, y - 2.6]], stripe);
      ln(x - 3.4, y - 2.4, x - 1, y - 3, "#ffffff");
    });
    sushi(44, 40, ["#a83810", "#e85c20", "#ff7a3c", "#ffac70", "#ffe0c8"], "#ffd4a8");
    sushi(53, 44, ["#5c0818", "#8e1426", "#c4243c", "#e84c5c", "#ffa0a4"], "#ff8a90");
    sushi(46, 50, ["#b87810", "#e8a818", "#ffcc30", "#ffe468", "#fff8c0"], "#fff09a");
    part(() => {
      box(45, 48, 3, 6, M(["#0c1c10", "#1c3424", "#3c5c40"], food), 0.6, 0.8);
    });
  });
  function scene(f, t, ph) {
    draw(base);
    for (let k = 0; k < 3; k++) {
      const q = (t * 2 + k / 3) % 1;
      const x = 28 + k * 9, y = 16 - q * 11;
      for (let j = 0; j < 15; j++) {
        if (q > 0.75 && (j >> 1) % 2) continue;
        const sx = x + Math.sin(j * 0.45 + ph * 2 + k) * 1.6;
        dot(sx, y + j * 0.42, j < 3 || j > 11 ? "#c8d4ea" : "#ffffff", j < 2 || q > 0.7 ? 1 : 2);
      }
    }
    const spots = [[21, 41], [48, 23], [44, 38], [33, 17]];
    const s = f % 12;
    if (s < 6) sparkle(spots[Math.floor(f / 12)][0], spots[Math.floor(f / 12)][1], [1, 2, 3, 3, 2, 1][s]);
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
return sawachi_platter_hi;
},
function(){
const traction_frame_hi = (() => {
  // 脚の牽引装置　12fps・48コマ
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

  const steel = M(["#2c3654", "#5c6a86", "#8fa0bc", "#b8c8e0", "#d8e4f4", "#ffffff"], brushV, 0.3);
  const steelH = M(["#2c3654", "#5c6a86", "#8fa0bc", "#b8c8e0", "#d8e4f4", "#ffffff"], brush, 0.3);
  const sheet = M(["#7890b8", "#9ab4d8", "#d4e4f8", "#eef6ff", "#ffffff"], weave);
  const gown = M(["#1c4a60", "#3a7a90", "#58a4b4", "#8ed0d8", "#c4eef0"], weave);
  const gauze = M(["#8c7860", "#b4a084", "#d8c8b0", "#f4e8d0", "#fff6e4", "#ffffff"], weave);
  const flesh = M(["#8a4c34", "#c8825c", "#eaa87c", "#ffcda4", "#ffe6d0"], skin);
  const brass = M(["#4a2c08", "#7a5010", "#c89022", "#eeb838", "#ffd45a", "#fff6c0"], brush, 0.4);
  const frameLayer = sprite(() => {
    part(() => {
      cyl(7, 8, 4, 53, steel); cyl(55, 8, 4, 53, steel);
      box(6, 6, 54, 4, steelH, 1.4, 1.6);
      for (const x of [9, 57]) { ell(x, 8, 1.1, 1.1, steel); ln(x - 0.6, 8, x + 0.6, 8, "#46567a"); }
      for (const x of [7, 55]) { box(x - 1, 60, 6, 2, M(["#14182c", "#2c3654", "#5c6a86"]), 0.8, 0.8); box(x - 0.5, 34, 5, 3, steelH, 0.6, 0.8); }
    });
    part(() => {
      box(8, 46, 44, 8, sheet, 2.4, 2.6);
      for (let k = 0; k < 6; k++) path([[13 + k * 7, 49 + (k % 2)], [16 + k * 7, 52]], "#9ab4d8");
    });
    part(() => {
      box(8, 54, 44, 3, M(["#232c48", "#46567a", "#6c80a6", "#a8bcd8"], brush), 0.8, 1);
      cyl(14, 57, 3, 5, steel); cyl(44, 57, 3, 5, steel);
    });
    part(() => { ell(16, 44, 7, 4, sheet); path([[11, 43], [15, 45], [20, 44]], "#b8c8e8"); });
    part(() => {
      ell(22, 44, 8, 5, gown);
      path([[18, 41], [20, 45], [19, 48]], "#3a7a90"); path([[24, 40], [25, 45], [28, 47]], "#3a7a90");
    });
  });
  function scene(f, t, ph) {
    draw(frameLayer);
    const sw = Math.sin(ph * 2) * 2.4, b = Math.sin(ph * 2 + 1) * 0.8;
    const ky = 32 + b, fy = 28 + b;
    part(() => {
      seg(24, 43, 34, ky, 5, 4.2, gauze);
      seg(34, ky, 46, fy, 4.2, 3.4, gauze);
      for (let k = 0; k < 9; k++) {
        const q = k / 9 + 0.05;
        const x = q < 0.45 ? 24 + 10 * q / 0.45 : 34 + 12 * (q - 0.45) / 0.55;
        const y = q < 0.45 ? 43 + (ky - 43) * q / 0.45 : ky + (fy - ky) * (q - 0.45) / 0.55;
        const w = 4.6 - q * 1.6;
        path([[x - w * 0.62, y - w * 0.72], [x - 0.2, y - 0.4], [x + w * 0.4, y + w * 0.74]], "#b4a084");
        path([[x - w * 0.62 + 0.7, y - w * 0.72], [x + 0.5, y - 0.4], [x + w * 0.4 + 0.7, y + w * 0.6]], "#fffcf2");
      }
    });
    part(() => {
      ell(49, fy - 3, 3.2, 5.5, flesh);
      for (let k = 0; k < 4; k++) ell(50.6 - Math.abs(k - 1) * 0.3, fy - 7.4 + k * 1.7, 1.2, 0.95, flesh);
    });
    part(() => {
      box(36, ky - 4, 6, 9, M(["#102c58", "#24508a", "#3a7cc4", "#74b4ee", "#c4e4ff"], weave), 1.2, 1.5);
      ln(37, ky - 2.6, 40, ky - 2.6, "#c4e4ff"); ln(37, ky + 3, 40, ky + 3, "#c4e4ff");
      ell(39, ky - 3.6, 0.9, 0.9, steel);
    });
    const wx = 54 + sw, wy = 40 - b * 2;
    const rope = (x0, y0, x1, y1) => { ln(x0, y0, x1, y1, "#7a5a30", 2); ln(x0, y0, x1, y1, "#d8b478"); };
    rope(39, ky - 5, 35.2, 14);
    rope(39, 10.2, 51, 10.2);
    rope(49, fy - 9, 47.4, 14);
    rope(54.6, 14, wx, wy - 8);
    for (const px of [39, 51]) part(() => {
      box(px - 0.5, 9.5, 2, 4, steel, 0.5, 0.6);
      ell(px, 14, 4.2, 4.2, M(["#232c48", "#46567a", "#8fa0bc", "#d8e4f4", "#ffffff"], null, 0.4));
      ell(px, 14, 2.6, 2.6, M(["#2c3654", "#5c6a86", "#8fa0bc"]));
      for (let k = 0; k < 3; k++) {
        const a = ph * 3 + k * TAU / 3;
        ln(px, 14, px + Math.cos(a) * 2.4, 14 + Math.sin(a) * 2.4, "#d8e4f4");
      }
      ell(px, 14, 0.9, 0.9, "#251728");
    });
    part(() => {
      box(wx - 0.8, wy - 8, 2.6, 3.4, steel, 0.6, 0.8);
      box(wx - 5, wy - 5, 11, 7, brass, 2, 2);
      ln(wx - 3.6, wy - 2.6, wx + 4.4, wy - 2.6, "#7a5010"); ln(wx - 3.6, wy - 1.8, wx + 4.4, wy - 1.8, "#ffe488");
    });
    part(() => {
      box(wx - 4, wy + 3, 9, 6, brass, 2, 2);
      ln(wx - 2.6, wy + 5, wx + 3.4, wy + 5, "#7a5010"); ln(wx - 2.6, wy + 5.8, wx + 3.4, wy + 5.8, "#ffe488");
    });
    if (f % 24 < 5) sparkle(wx - 2, wy - 3, [1, 2, 2, 1, 1][f % 24]);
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
return traction_frame_hi;
},
function(){
const infrared_lamp_hi = (() => {
  // 赤外線治療灯　12fps・48コマ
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

  const steel = M(["#20283e", "#4a5474", "#7c8aaa", "#b8c6de", "#eef4ff", "#ffffff"], brushV, 0.35);
  const redm = M(["#3c0612", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffd0c0"], null, 0.45);
  const flesh = M(["#8a4838", "#b8684c", "#de9270", "#f8b890", "#ffd8b4", "#ffeedc"], skin);
  const towel = M(["#8090b8", "#a8b8dc", "#d0dcf4", "#e8eefc", "#ffffff"], weave);
  const back = sprite(() => {
    part(() => {
      ell(15, 56, 10, 4.5, steel);
      ell(15, 54.8, 8, 3, M(["#4a5474", "#7c8aaa", "#b8c6de", "#eef4ff"], brush));
      cyl(12, 28, 4, 27, steel);
    });
    part(() => {
      box(11, 40, 6, 5, steel, 1, 1.2);
      ell(16.4, 42.4, 1.6, 1.6, M(["#14182c", "#3a3a54", "#8c8cac"], null, 0.3));
      box(11, 30, 6, 2, steel, 0.5, 0.6);
    });
    part(() => {
      const pts = [[14, 28], [13, 21], [15, 15], [20, 11], [26, 11]];
      for (let i = 0; i < 4; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2, 2, steel);
      for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
        const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k / 4, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k / 4;
        const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], d = Math.hypot(dx, dy);
        ln(x - dy / d * 1.6, y + dx / d * 1.6, x + dy / d * 1.6, y - dx / d * 1.6, "#4a5474");
      }
    });
    part(() => {
      ell(51, 51, 10, 9, flesh);
      box(42, 52, 18, 8, flesh, 2.5, 3, 0.55);
      box(52, 42, 8, 8, flesh, 2, 2.4, 0.55);
      ell(54, 40, 6, 5, flesh);
      path([[44.5, 50.5], [46, 47], [49, 44.6]], "#ffe6d0");
      path([[52, 47], [50, 50], [50.5, 52]], "#de9270");
    });
    part(() => {
      poly([[40, 55], [48, 53], [56, 55], [61, 52], [61, 61], [40, 61]], towel, 2);
      path([[42, 57], [49, 56], [59, 56]], "#a8b8dc");
      path([[43, 59], [52, 59], [59, 58.6]], "#c0ccec");
      ln(41, 60, 60, 60, "#e86868");
    });
    part(() => {
      ell(30, 16, 12, 11, redm);
      path([[22, 17], [25, 24], [30, 26.6]], "#a3162a");
      for (let k = 0; k < 4; k++) ln(21 + k * 1.3, 17 + k * 2, 24 + k * 1.3, 15 + k * 2, "#8a1020");
    });
    part(() => { ell(23, 11, 3.2, 3.2, steel); ell(23, 11, 1.2, 1.2, "#2c3654"); });
  });
  function scene(f, t, ph) {
    draw(back);
    const pulse = f % 12 < 6 ? 1 : 0;
    part(() => {
      const c = Math.cos(0.75), s = Math.sin(0.75);
      shape(22, 9, 52, 40, (x, y, X, Y) => {
        const dx = x - 36, dy = y - 23, u = dx * c + dy * s, v = -dx * s + dy * c;
        const q = Math.sqrt((u * u) / 36 + (v * v) / 144);
        if (q > 1) return 0;
        if (q > 0.86) return paint(steel, 0.62 - (dx + dy) * 0.05, x, y, X, Y);
        const a = Math.atan2(v * 0.5, u);
        if (q > 0.66) return Math.sin(a * 18) > 0.3 ? "#d8481c" : "#9c2010";
        if (q > 0.5) return pulse ? "#ff6a2a" : "#ec4818";
        if (q > 0.34) return pulse ? "#ff9428" : "#ff7a20";
        if (q > 0.2) return pulse ? "#ffd45a" : "#ffac38";
        return "#fff6c0";
      });
      for (const k of [-1, 1]) ln(36 - c * 1.5 * k - s * 7, 23 - s * 1.5 * k + c * 7, 36 - c * 1.5 * k + s * 7, 23 - s * 1.5 * k - c * 7, "#7a1808");
    });
    for (let k = 0; k < 3; k++) {
      const q = (t * 3 + k / 3) % 1;
      const r = 7 + q * 17;
      for (let a = 0.3; a <= 1.25; a += 0.02) {
        const wob = Math.sin(a * 22) * 1.1;
        const x = 36 + Math.cos(a) * (r + wob), y = 23 + Math.sin(a) * (r + wob);
        dot(x, y, q < 0.35 ? "#ff5a1e" : q < 0.7 ? "#ff8a2a" : "#ffb45a", q < 0.7 ? 2 : 1);
        if (q < 0.7) dot(x + Math.cos(a) * 0.8, y + Math.sin(a) * 0.8, "#ffd45a", 1);
      }
    }
    if (f % 24 < 5) sparkle(27, 10, [1, 2, 3, 2, 1][f % 24]);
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
return infrared_lamp_hi;
},
function(){
const medicine_handbook_hi = (() => {
  // お薬手帳と処方袋　12fps・48コマ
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

  const kraft = M(["#8a7450", "#b4a074", "#d4c098", "#e8dcc0", "#fff6e0", "#fffdf4"], paper);
  const cover = M(["#0a3420", "#14522c", "#1e7a48", "#2ea45c", "#5ac47c", "#b0ecc0"], weave);
  const page = M(["#c8b890", "#e0d4b4", "#f4ecd8", "#fffcf0", "#ffffff"], paper);
  const bag = sprite(() => {
    part(() => {
      poly([[33, 10], [57, 8], [60, 42], [36, 44]], kraft, 1.4, 0.66);
      poly([[35.6, 17], [54.6, 15.4], [57, 39], [38.4, 41]], M(["#d4c098", "#f4e8c8", "#fff6e0", "#ffffff"], paper), 0.8, 0.7);
      poly([[33, 10], [57, 8], [57.6, 14], [33.6, 16]], kraft, 1, 0.46);
      for (let x = 34; x < 56; x += 3) ln(x, 10 - (x - 34) / 12, x + 1.4, 9.8 - (x - 34) / 12, "#8a7450");
      seg(42, 27, 49, 20, 4, 4, "#3a2030");
      seg(42, 27, 45.5, 23.5, 3, 3, M(["#8a1c28", "#c42c3c", "#e8444c", "#ff8a84", "#ffd8d0"], null, 0.4));
      seg(45.5, 23.5, 49, 20, 3, 3, M(["#1c4a8a", "#2a6cc0", "#4a9ae0", "#8cc8f8", "#e0f4ff"], null, 0.4));
      ln(41, 26.6, 46.6, 21, "#ffffff");
      ell(52, 30, 5, 5, "#3a2030");
      ell(52, 30, 4.1, 4.1, M(["#a86a10", "#d89020", "#ffc83c", "#ffe470", "#fff8c0"]));
      ln(49.6, 32.4, 54.4, 27.6, "#b87414"); ln(50.2, 32.8, 54.8, 28.2, "#ffe490");
      path([[42, 35], [55, 34]], "#b4a484"); path([[42, 37.6], [51, 36.8]], "#b4a484"); path([[43, 40], [53, 39.2]], "#b4a484");
    });
    part(() => { ell(46, 12.4, 2.2, 2.2, M(["#4a3c28", "#8a7a5c", "#c8b890"])); ell(46, 12.4, 1, 1, "#3a2c20"); });
  });
  const book = sprite(() => {
    part(() => {
      poly([[5, 36], [29, 33], [31, 36], [33, 33], [57, 36], [59, 58], [33, 56], [31, 59], [29, 56], [4, 58]], cover, 1.8);
      ln(5.4, 37, 28, 34.2, "#8ce0a4"); ln(34, 34.2, 56, 37, "#8ce0a4");
    });
    part(() => {
      poly([[8, 37], [29, 35], [31, 38], [31, 55], [29, 53], [7, 55]], page, 1.2, 0.76);
      poly([[31, 38], [33, 35], [54, 37], [56, 55], [33, 53], [31, 55]], page, 1.2, 0.66);
      ln(31, 38, 31, 55, "#b4a478"); ln(30.3, 38, 30.3, 54, "#d8ccA8"); ln(31.8, 38, 31.8, 54, "#c8bc94");
      for (let k = 0; k < 4; k++) {
        ln(35, 40 + k * 4, 52, 41 + k * 4, "#90b8c8");
        ln(35, 42 + k * 4, 45, 42.6 + k * 4, "#c4dce4");
        ln(16, 41 + k * 4, 27, 40.2 + k * 4, "#c4dce4");
        box(9.6, 40 + k * 4, 4, 2, M(["#4a8098", "#90b8c8", "#c8e4ec"]), 0.4, 0.5);
      }
    });
  });
  function scene(f, t, ph) {
    draw(bag); draw(book);
    if (f < 14) {
      const a = (f / 14) * Math.PI;
      const ex = 31 + Math.cos(a) * 23, lift = Math.sin(a) * 9;
      part(() => {
        poly([[31, 37], [(31 + ex) / 2, 36 - lift * 0.8], [ex, 36 - lift], [ex + 2, 54 - lift], [(31 + ex) / 2 + 1, 54 - lift * 0.7], [31, 55]], page, 1.4, Math.cos(a) > 0 ? 0.82 : 0.6);
        for (let k = 0; k < 3; k++) ln(31 + (ex - 31) * 0.25, 42 + k * 4 - lift * 0.3, 31 + (ex - 31) * 0.82, 41 + k * 4 - lift * 0.85, "#90b8c8");
      });
    }
    if (f >= 16) {
      const q = Math.min(1, (f - 16) / 8);
      const x = 22, y = 24 + q * q * 23;
      const squash = f >= 24 && f < 28 ? 1.3 : 1;
      const out = f >= 44 ? (f - 43) * 0.18 : 0;
      part(() => {
        ell(x, y, 6 * squash - out * 4, 6 / squash - out * 4, M(["#b8c0dc", "#eef2ff", "#ffffff"]));
        ell(x, y, 4.8 * squash - out * 4, 4.8 / squash - out * 4, M(["#8a1c4c", "#c83c6c", "#f0609a", "#ff9ac0", "#ffdcea"], null, 0.4));
        if (!out) path([[x - 2.4, y], [x - 0.4, y + 2], [x + 3, y - 2]], "#ffffff", 3);
      });
      if (f >= 27 && f < 40) {
        sparkle(14, 42, f % 6 < 3 ? 3 : 2);
        sparkle(29, 50, f % 6 < 3 ? 1 : 2);
        sparkle(28, 39, f % 4 < 2 ? 2 : 1);
      }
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
return medicine_handbook_hi;
},
function(){
const fundus_camera_hi = (() => {
  // 眼底検査カメラ　12fps・48コマ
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

  const white = M(["#7c8cb0", "#98a8c8", "#c4d0e8", "#e4ecfa", "#ffffff"], null, 0.3);
  const slate = M(["#232c48", "#46567a", "#6c80a6", "#a8bcd8", "#dce8fa"], brush, 0.2);
  const chrome = M(["#2c3654", "#5c6a86", "#8fa0bc", "#c4d4ec", "#ffffff"], brushV, 0.35);
  const dark = M(["#10142a", "#1c2238", "#2c3654", "#4a5878", "#8090b4"], null, 0.25);
  const body = sprite(() => {
    part(() => {
      box(6, 54, 55, 6, slate, 2, 2);
      for (const x of [10, 57]) ell(x, 57, 1.1, 1.1, chrome);
      ln(16, 57, 50, 57, "#46567a");
    });
    part(() => {
      cyl(7, 15, 3, 40, chrome); cyl(19, 15, 3, 40, chrome);
      box(6, 13, 17, 4, dark, 1.4, 1.4);
      for (const x of [8, 20]) { box(x - 1.5, 50, 4, 4, dark, 0.8, 1); }
    });
    part(() => {
      poly([[8, 40], [11, 44], [18, 44], [21, 40], [21, 46], [18, 48], [11, 48], [8, 46]], M(["#1c5c74", "#2e88a0", "#58b4c8", "#8cdcec", "#d0f8ff"], weave), 1.4);
      ln(11, 45, 17, 45, "#b4ecf4");
    });
    part(() => {
      box(35, 46, 17, 10, white, 2.4, 2.4);
      ell(44, 51, 2.4, 2.4, chrome); ell(44, 51, 1, 1, "#46567a");
      ln(37, 48.6, 40, 48.6, "#98a8c8");
    });
    part(() => {
      box(29, 27, 32, 20, white, 6, 4);
      ln(34, 40, 56, 40, "#98a8c8"); ln(34, 40.6, 56, 40.6, "#ffffff");
      ln(34, 42.4, 56, 42.4, "#b8c6e0");
      for (let k = 0; k < 4; k++) ln(34 + k * 2, 44, 34 + k * 2, 45.2, "#8c9cc0", 2);
      ell(55, 34, 3, 3, chrome);
    });
    part(() => {
      box(22, 30, 9, 12, dark, 2, 2);
      for (let k = 0; k < 3; k++) { ln(24 + k * 2, 31, 24 + k * 2, 41, "#1c2238"); ln(24.5 + k * 2, 31, 24.5 + k * 2, 41, "#6c7ca4"); }
      box(19, 32, 4, 8, dark, 1, 1.2);
    });
    part(() => {
      cyl(44, 25, 7, 4, chrome);
      ell(47, 17, 12, 12, M(["#5c6c94", "#7888ac", "#b4c2dc", "#dce8fc", "#ffffff"], null, 0.35));
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.78; ell(47 + Math.cos(a) * 11, 17 + Math.sin(a) * 11, 0.7, 0.7, "#46567a"); }
    });
    part(() => {
      ell(47, 16, 10, 10, "#4a0c08");
      ell(47, 16, 9, 9, M(["#7a1c10", "#b4381a", "#dc581e", "#f47a24", "#ff9c32", "#ffc060"], (x, y) => (vn(x * 1.3, y * 1.3) - 0.5) * 0.14));
      ell(51, 16, 2.6, 2.8, M(["#f0a830", "#ffd060", "#ffe08a", "#fff6c8"]));
      const v = "#a3201a";
      const tree = [[51, 16, 48, 11], [48, 11, 43, 9], [48, 11, 45, 13], [51, 16, 48, 21], [48, 21, 42, 23], [48, 21, 45, 19], [51, 16, 55, 12], [51, 16, 55, 21]];
      for (const s of tree) path([[s[0], s[1]], [(s[0] + s[2]) / 2 + 0.6, (s[1] + s[3]) / 2 - 0.4], [s[2], s[3]]], v, 2);
      for (const s of [[43, 9, 40, 12], [42, 23, 40, 20], [45, 13, 41, 14], [45, 19, 42, 17], [48, 11, 49, 8], [48, 21, 49, 24], [43, 9, 42, 7.6], [55, 12, 53, 9], [55, 21, 52, 23]]) ln(s[0], s[1], s[2], s[3], v);
      ell(43, 16, 1.8, 1.8, "#a3300f"); ell(43, 16, 0.8, 0.8, "#7a1c10");
      path([[40, 11.5], [42.5, 8.6], [46, 7.6]], "#ffd8a8");
    });
  });
  function scene(f, t, ph) {
    draw(body);
    ell(55, 34, 2.1, 2.1, f % 16 < 8 ? M(["#1c7438", "#30c058", "#58e878", "#d8ffd8"]) : M(["#0c3c1c", "#1c7438", "#2a9a4c", "#80d898"]));
    const lamp = 0.5 + 0.5 * Math.sin(ph * 3);
    box(19, 34, 2, 4, lamp > 0.5 ? M(["#58e878", "#a0ffb0", "#f0fff0"]) : M(["#1c7438", "#3cc864", "#80e8a0"]), 0.6, 0.8);
    if (lamp > 0.3) for (let k = 0; k < 6; k++) dot(18 - k * 0.4, 36, "#58e878", 2);
    if (lamp > 0.6) for (let k = 0; k < 5; k++) { dot(17 - k * 0.8, 34.5 - k * 0.55, "#58e878"); dot(17 - k * 0.8, 37.5 + k * 0.55, "#58e878"); dot(13.5 - k * 0.2, 36, "#a0ffb0", 1); }
    const scan = 7 + (f % 24) + (f % 24) / 24;
    if (scan <= 25) for (let x = 38; x <= 56; x += 0.83) {
      if ((x - 47) ** 2 + (scan - 16) ** 2 <= 80) dot(x, scan, "#ffd470", 1);
    }
    if (f % 24 < 5) sparkle(41, 10, [1, 2, 3, 2, 1][f % 24]);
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
return fundus_camera_hi;
},
function(){
const gallbladder_hi = (() => {
  // 胆のう　12fps・48コマ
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

  const gut = M(["#8a3c38", "#b85c50", "#e8907c", "#ffb8a0", "#ffdcc8"], skin, 0.3);
  const bile = M(["#2c5420", "#43762c", "#5c9a3c", "#88c058", "#b4dc78", "#e4ffb8"], null, 0.25);
  const liver = M(["#3c0c18", "#6e1e28", "#923030", "#b4443c", "#d8685a", "#f4a08c"], (x, y, X, Y) => (vn(x * 0.9, y * 0.9) - 0.5) * 0.09 + (h2(X, Y) - 0.5) * 0.05, 0.3);
  const sac = M(["#06241a", "#0e3a24", "#1c5c34", "#2e7e40", "#48a44c", "#7cc860", "#d8ffb0"], skin, 0.5);
  const duct = [[27, 24], [28, 34], [23, 44], [20, 54]];
  const back = sprite(() => {
    part(() => {
      seg(10, 55, 18, 57, 4, 4, gut); seg(18, 57, 28, 54, 4, 4, gut);
      for (let k = 0; k < 6; k++) path([[11 + k * 3, 52 + (k > 2 ? 1 : 0)], [11.8 + k * 3, 55], [11 + k * 3, 58.6]], "#c87064");
      ln(10, 52.6, 16, 54.2, "#ffdcc8", 2);
    });
    part(() => {
      for (let i = 0; i < 3; i++) seg(duct[i][0], duct[i][1], duct[i + 1][0], duct[i + 1][1], 2.4, 2.4, bile);
      seg(40, 30, 34, 36, 2, 2, bile);
      seg(34, 36, 27, 35, 2, 2, bile);
      for (let i = 0; i < 3; i++) ln(duct[i][0] - 1, duct[i][1], duct[i + 1][0] - 1, duct[i + 1][1], "#d0ec98");
    });
    part(() => {
      poly([[5, 18], [6.6, 13], [9, 10], [14, 7.4], [20, 6], [28, 6], [36, 7], [44, 8], [51, 10], [56, 13], [59, 17], [58, 23], [50, 26], [45, 29], [40, 31], [30, 30], [25, 32], [20, 34], [14, 33], [10, 31], [6, 27], [5, 25]], liver, 7, 0.6);
      path([[9, 15], [11, 12.4], [15, 10], [20, 8.6]], "#f4a08c", 2);
      ln(22, 8.6, 27, 8.6, "#f4a08c"); ln(8, 18, 8.6, 17, "#f4a08c");
      path([[33, 8], [31.4, 14], [30, 20], [30.2, 25], [31, 29]], "#4c101c", 2);
      path([[34, 8], [32.4, 14], [31, 20], [31.2, 25], [32, 29]], "#c85450");
      path([[14, 20], [20, 19], [25, 22]], "#923030"); path([[38, 17], [44, 20], [52, 19]], "#6e1e28"); path([[18, 28], [23, 26], [28, 27]], "#6e1e28");
    });
  });
  function scene(f, t, ph) {
    draw(back);
    const sq = f >= 12 && f < 32 ? Math.sin((f - 12) / 20 * Math.PI) : 0;
    const rx = 11 - sq * 2.6, ry = 13.5 - sq * 2.2, cx = 44, top = 27;
    part(() => {
      seg(40, 29, cx, top + 8, 2.4, 3.4 - sq, sac);
      ell(cx + 2, top + 11 + (13.5 - ry) * 0.3, rx * 0.7, ry * 0.7, sac);
      ell(cx + 4, top + 26 - ry, rx, ry, sac);
      seg(41, 30, cx + 2, top + 12, 2.2, rx * 0.45, sac);
      ell(cx + 4 - rx * 0.46, top + 23.6 - ry, 1.7, 3.6 - sq, M(["#7cc860", "#b8ec90", "#e4ffc8"]));
      ell(cx + 4 - rx * 0.34, top + 30.4 - ry, 0.9, 0.9, "#e4ffc8");
      for (let k = 0; k < 3; k++) {
        const u = -0.25 + k * 0.33;
        path([[cx + 4 + rx * u, top + 26 - ry * 1.62], [cx + 5 + rx * (u + 0.34), top + 26 - ry * 1.1], [cx + 5 + rx * (u + 0.4), top + 26 - ry * 0.55]], "#1c5c34");
      }
    });
    if (sq > 0.5) {
      for (const s of [-1, 1]) {
        const x = cx + 4 + s * (rx + 4);
        for (let k = -1; k <= 1; k++) for (let j = 0; j < 5; j++) dot(x + s * (Math.abs(k) + j * 0.4), 40 + k * 5 + k * j * 0.2, j < 3 ? "#2e7e40" : "#7cc860");
      }
    }
    if (f >= 16 && f < 40) {
      const q = (f - 16) / 24;
      const pts = [[40, 30], [34, 36], [28, 35], [23, 44], [20, 54]];
      const s = q * 4, i = Math.min(3, Math.floor(s)), u = s - i;
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u;
      part(() => { ell(x, y, 2.6, 2.6, M(["#3c8c18", "#60b828", "#8ce040", "#c8ff70", "#f0ffc0"], null, 0.5)); ell(x - 1, y - 1, 0.7, 0.7, "#ffffff"); });
    }
    if (f >= 40) sparkle(20, 54, [2, 3, 3, 2, 2, 1, 1, 1][f - 40], "#8ce040", "#f0ffc0");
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
return gallbladder_hi;
},
function(){
const ear_ossicles_hi = (() => {
  // 鼓膜と耳小骨　12fps・48コマ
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

  const bone = M(["#8a6440", "#a8825a", "#d4b484", "#f0d8a8", "#fff2d0", "#fffdf0"], stone, 0.25);
  const wall = M(["#6a2c40", "#8a3c4c", "#b45a68", "#d87c88", "#e8a0a8"], stone);
  const coil = M(["#5c2040", "#8a3a5c", "#b4547a", "#d8749a", "#f4a0ba", "#ffd4e0"], null, 0.25);
  const drum = M(["#a84858", "#d8707c", "#ee949a", "#ffb4b0", "#ffd4c8", "#fff0e8"], skin, 0.2);
  const back = sprite(() => {
    part(() => {
      poly([[52, 20], [56, 21], [60, 24], [61, 58], [52, 58], [50, 50], [54, 42]], wall, 2.4);
      path([[53, 22], [59, 25]], "#f0a8b0", 2);
      for (let k = 0; k < 16; k++) ell(54 + h2(k, 1) * 5, 25 + h2(k, 2) * 30, 0.6, 0.6, "#8a3c4c");
    });
    part(() => {
      ell(53, 50, 8, 8, coil);
      const spiral = [];
      for (let k = 0; k < 80; k++) { const a = k * 0.17, r = 6.6 - k * 0.077; spiral.push([53 + Math.cos(a) * r, 50 + Math.sin(a) * r]); }
      path(spiral.map(p => [p[0] + 0.5, p[1] + 0.6]), "#8a3a5c", 2);
      path(spiral, "#ffd4e0", 2);
    });
  });
  function scene(f, t, ph) {
    draw(back);
    const wave = lag => Math.sin(ph * 4 - lag) * 1.6;
    const m = wave(0), a = wave(0.6), b = wave(1.3), c = wave(2.0);
    part(() => {
      ell(19, 36, 8, 22, M(["#4c1420", "#6a2434", "#8a3a48", "#b45a64"], skin));
      ell(19 + m * 0.5, 36, 6, 19.5, drum);
      for (let k = 0; k < 10; k++) {
        const q = k * TAU / 10 + 0.2;
        ln(19 + m, 36, 19 + m * 0.5 + Math.cos(q) * 5, 36 + Math.sin(q) * 17, "#e8848c");
      }
      path([[16 + m * 0.5, 23], [14.6 + m * 0.5, 28], [14.4 + m * 0.5, 34]], "#ffe8e0", 2);
      ln(19 + m, 36, 22 + m, 50, "#c85c68", 2); ln(19 + m, 36, 23 + m, 24, "#c85c68", 2);
    });
    part(() => {
      seg(20 + m, 39, 26 + a, 25, 1.8, 2.4, bone);
      ell(28 + a, 19, 6, 6.5, bone);
      seg(27 + a, 25, 31 + a, 30, 1.8, 1.2, bone);
      path([[25 + a, 17], [28 + a, 15.4], [31 + a, 17]], "#a8825a");
      ln(22 + m, 37, 26 + a, 28, "#fffdf0");
    });
    part(() => {
      ell(38 + b, 21, 6.5, 6, bone);
      seg(42 + b, 19, 52 + b, 14, 3, 1.2, bone);
      seg(39 + b, 24, 41 + b, 40, 3, 1.8, bone);
      seg(38.2 + b, 25, 39.8 + b, 39, 0.8, 0.6, M(["#f0d8a8", "#fffdf0", "#ffffff"]));
      ell(40 + b, 42, 2.2, 2.2, bone);
      path([[33.4 + b, 19], [32.6 + b, 22], [33.6 + b, 25]], "#a8825a", 2);
    });
    part(() => {
      const x = 40 + c;
      seg(x + 1, 46, x + 9, 43, 1.6, 1.6, bone);
      seg(x + 1, 46, x + 9, 54, 1.6, 1.6, bone);
      seg(x + 9, 43, x + 10, 54, 2, 2, bone);
      ell(x + 1, 46, 2.6, 2.6, bone);
      ln(x + 10.6, 44, x + 11.4, 53, "#a8825a");
    });
    for (let k = 0; k < 3; k++) {
      const q = (t * 4 + k / 3) % 1;
      const x = 6 + q * 4, h = 5 + q * 5;
      for (let j = -h; j <= h; j += 0.45) {
        const bend = (j * j) / (h * h) * 3;
        dot(x - bend + 1, 36 + j, q < 0.5 ? "#3a8ae8" : "#6cc0ff", Math.abs(j) < h * 0.7 ? 2 : 1);
      }
    }
    const s = f % 12;
    if (s < 6) sparkle([28, 38, 50, 28][Math.floor(f / 12)], [17, 19, 45, 17][Math.floor(f / 12)], [1, 2, 3, 2, 1, 1][s]);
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
return ear_ossicles_hi;
},
function(){
const sneeze_face_hi = (() => {
  // 盛大なくしゃみの鼻　12fps・48コマ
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

  const flesh = M(["#8a4438", "#b8684c", "#d88a68", "#f4ac84", "#ffc8a0", "#ffe0c0", "#fff0dc"], skin);
  const hair = M(["#2c140c", "#4a2414", "#6e3820", "#8a4a2c", "#a86038", "#d08c58"], (x, y) => (vn(x * 2.2, y * 0.45) - 0.5) * 0.2, 0.2);
  const red = M(["#7a1824", "#b42c34", "#dc4c48", "#f87868", "#ffaa94", "#ffdcd0"], skin, 0.3);
  const head = sprite(() => {
    const Y = 31;
    part(() => {
      ell(13, Y + 2, 4, 5, flesh); ell(55, Y + 2, 4, 5, flesh);
      path([[12, Y], [11, Y + 2], [12.6, Y + 4]], "#b8684c", 2); path([[56, Y], [57, Y + 2], [55.4, Y + 4]], "#b8684c", 2);
    });
    part(() => ell(34, Y, 21, 21, flesh));
    part(() => {
      poly([[13, Y - 2], [12, Y - 13], [20, Y - 21], [30, Y - 23], [35, Y - 21], [40, Y - 23], [50, Y - 20], [56, Y - 12], [55, Y - 2], [49, Y - 13], [42, Y - 11], [39, Y - 15], [32, Y - 11], [24, Y - 15], [19, Y - 9], [17, Y - 12]], hair, 2.6);
      path([[18, Y - 16], [23, Y - 20], [30, Y - 21.4]], "#d08c58", 2);
      path([[41, Y - 21], [46, Y - 19.6], [50, Y - 17]], "#d08c58", 2);
      for (const s of [[22, -14, 27, -19], [31, -13, 36, -19], [38, -16, 44, -20], [45, -13, 52, -14], [15, -10, 18, -16]]) ln(s[0], Y + s[1], s[2], Y + s[3], "#3c1c10");
    });
  });
  function scene(f, t, ph) {
    let dy = 0, open = 0, burst = -1;
    if (f < 18) { const q = f / 18; dy = -q * 3; open = 2 + q * 5; }
    else if (f < 24) { dy = -3 - (f % 2); open = 7; }
    else if (f < 36) { dy = f < 27 ? 3 : f < 31 ? 2 : 1; open = f < 31 ? 9 : 6; burst = (f - 24) / 12; }
    else { const q = (f - 36) / 12; dy = 1 - q; open = 6 - q * 4; }
    const Y = 31 + dy;
    draw(head, 0, dy);
    const tight = f >= 14 && f < 40, K = "#2a141c";
    for (const s of [-1, 1]) {
      const x = 34 + s * 10;
      if (tight) {
        seg(x + s * 4, Y - 8, x - s * 2, Y - 4, 1, 1, K);
        seg(x - s * 2, Y - 4, x + s * 4, Y - 1, 1, 1, K);
        ln(x + s * 5.4, Y - 6, x + s * 7, Y - 7, "#b8684c"); ln(x + s * 5.4, Y - 2, x + s * 7, Y - 1, "#b8684c");
      } else {
        seg(x - 4, Y - 5, x, Y - 3, 0.8, 0.8, K);
        seg(x, Y - 3, x + 4, Y - 5, 0.8, 0.8, K);
        ln(x + s * 4, Y - 5, x + s * 5.4, Y - 6, K, 2);
      }
      seg(x - s * 3, Y - 10 + (tight ? 1 : 0), x + s * 4, Y - 12 - (tight ? 0 : 1), 1.3, 0.8, hair);
      shape(34 + s * 15 - 4, Y + 3, 34 + s * 15 + 4, Y + 9, (px, py, X, Z2) => {
        const q = ((px - 34 - s * 15) / 3.8) ** 2 + ((py - Y - 6) / 2.6) ** 2;
        return q > 1 ? 0 : q < 0.35 ? "#ff8880" : (X + Z2) & 1 ? "#ff9c8c" : 0;
      });
    }
    part(() => {
      ell(34, Y + 3, 6, 5, red);
      ell(31.6, Y + 6, 1.3, 0.9, "#5c0c18"); ell(36.4, Y + 6, 1.3, 0.9, "#5c0c18");
      ell(31.8, Y + 1, 1.5, 1, "#ffe8e0");
      path([[28.4, Y + 4], [28.2, Y + 6], [30, Y + 7.6]], "#b42c34");
      path([[39.6, Y + 4], [39.8, Y + 6], [38, Y + 7.6]], "#b42c34");
    });
    const my = Y + 14;
    part(() => {
      const rx = 4 + open * 0.75, ry = Math.max(1.6, open * 0.75);
      ell(34, my, rx + 1, ry + 0.8, M(["#8a2c30", "#c05048", "#e87868"]));
      ell(34, my, rx, ry, M(["#32060e", "#4c0c18", "#6e1424"]));
      if (open > 3) {
        const tw = (7 + open * 0.6) / 2;
        box(34 - tw, my - open * 0.75 + 1, tw * 2, 2.2, M(["#b8c4d8", "#eef2fc", "#ffffff"]), 0.8, 0.8);
        for (let x = 34 - tw + 2; x < 34 + tw - 1; x += 2.4) ln(x, my - open * 0.75 + 1, x, my - open * 0.75 + 2.4, "#b8c4d8");
        ell(34, my + open * 0.4, 2 + open * 0.35, open * 0.25, M(["#c03c58", "#ff7080", "#ffa8b0"]));
        ln(34, my + open * 0.3, 34, my + open * 0.55, "#c03c58");
      }
    });
    if (f >= 4 && f < 18) {
      for (const s of [-1, 1]) {
        const q = ((f - 4) % 7) / 7;
        const x = 34 + s * (20 - q * 8), y = my + 6 - q * 4;
        ln(x, y, x + s * 3, y + 1, "#8ab8e8", 2);
        ln(x - s, y + 4, x + s * 2, y + 6, "#8ab8e8", 2);
      }
    }
    if (burst >= 0) {
      for (let k = 0; k < 29; k++) {
        const a = 0.12 + (k / 28) * (Math.PI - 0.24);
        const r = 7 + burst * (15 + (k % 3) * 5) + h2(k, 5) * 2;
        const x = Math.max(7, Math.min(59, 34 + Math.cos(a) * r * 1.5));
        const y = Math.min(60, my + 1 + Math.sin(a) * r * 0.72);
        const c = k % 2 ? "#6cc0ff" : "#b8e8ff";
        dot(x, y, c, burst < 0.75 && k % 3 ? 3 : 2);
        if (burst < 0.75) {
          dot(x - Math.cos(a) * 1.2, y - Math.sin(a) * 0.7, "#3a8ae8", 1);
          dot(x - 0.3, y - 0.4, "#ffffff", 1);
        }
      }
    }
    if (burst >= 0 && burst < 0.5) {
      sparkle(10, 46, 3, "#ffb020", "#fff09a");
      sparkle(58, 46, 3, "#ffb020", "#fff09a");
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
return sneeze_face_hi;
},
function(){
const salute_hand_hi = (() => {
  // 敬礼の手　12fps・48コマ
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

  const flesh = M(["#9a5440", "#c8785a", "#e89c78", "#f8bc94", "#ffd8b8", "#ffeeda"], skin);
  const navy = M(["#101830", "#1c2c50", "#2c4478", "#3c5c9c", "#5c7cc0", "#9cb8e8"], weave, 0.1);
  const gold = M(["#6e4408", "#a86a12", "#e8a828", "#ffcb3d", "#ffe070", "#fff8c8"], null, 0.4);
  const glove = M(["#7c8cb4", "#a8b8d8", "#d4def4", "#f4f8ff", "#ffffff"], weave);
  const person = sprite(() => {
    part(() => box(19, 40, 10, 10, flesh, 2, 2, 0.5));
    part(() => {
      poly([[6, 60], [8, 51], [12, 48], [17, 46], [24, 52], [31, 46], [36, 48], [41, 51], [43, 60]], navy, 3, 0.58);
      poly([[17, 46], [24, 54], [31, 46], [28, 45], [24, 49], [20, 45]], glove, 1.2, 0.76);
      poly([[22.8, 50], [25.2, 50], [25.8, 57], [24, 59], [22.2, 57]], M(["#10142c", "#1c2448", "#34406c"], weave), 1);
      path([[8, 52], [12, 49], [16, 48]], "#5c7cc0", 2);
      path([[17, 46], [19, 53], [23, 56]], "#101830"); path([[31, 46], [29, 53], [25, 56]], "#101830");
      box(11.5, 54.5, 6, 2.4, gold, 0.6, 0.8);
      for (const y of [56, 59.6]) ell(27, y, 0.9, 0.9, gold);
    });
    part(() => {
      ell(10, 32, 3, 4, flesh);
      path([[9.4, 30.4], [8.6, 32], [9.8, 33.6]], "#c8785a", 2);
      ell(23, 31, 13, 14, flesh);
      for (const x of [18, 29]) {
        ell(x, 30.5, 1.6, 2.4, "#2a141c"); ell(x - 0.5, 29.6, 0.6, 0.8, "#ffffff"); ell(x + 0.3, 31.6, 0.5, 0.5, "#8a5a58");
        path([[x - 3, 26], [x, 25], [x + 2.6, 25]], "#4a2c24", 2);
      }
      path([[23.4, 32], [22.8, 35], [24, 35.6]], "#c8785a");
      path([[20, 39], [22, 39.4], [24, 39.4], [26, 39]], "#8a3a30", 2);
      ln(21.6, 41, 24.4, 41, "#e89c78");
      ell(14, 36, 2.2, 1.4, "#ff9488"); ell(32, 36, 2.2, 1.4, "#ff9488");
      ln(12, 24, 12.4, 29, "#4a2c24", 3); ln(34.4, 24, 34, 28, "#4a2c24", 3);
    });
    part(() => {
      poly([[5, 16], [7, 11], [10, 7], [16, 5], [23, 4], [31, 5], [37, 7], [40, 11], [42, 16], [36, 21], [10, 21]], navy, 3.4, 0.62);
      path([[11, 9], [16, 6.6], [22, 6]], "#5c7cc0", 2); path([[8, 14], [10, 11], [12, 9]], "#5c7cc0", 2);
      box(10, 18, 27, 4, M(["#5c0810", "#8a101c", "#c8202c", "#ec4448", "#ff8a80"], weave), 0.6, 1);
      ell(23, 14, 3.8, 3.8, gold);
      ell(23, 14, 1.5, 1.5, "#c8202c");
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ln(23 + Math.cos(a) * 2.2, 14 + Math.sin(a) * 2.2, 23 + Math.cos(a) * 3.2, 14 + Math.sin(a) * 3.2, "#a86a12"); }
      ell(11, 19.8, 1, 1, gold); ell(35.6, 19.8, 1, 1, gold);
    });
    part(() => {
      poly([[9, 22], [37, 22], [34, 25], [28, 25.8], [18, 25.8], [12, 25]], M(["#0a0a18", "#1c1c30", "#34385c", "#7080b0", "#c0d0f8"], null, 0.3), 1.6, 0.4);
      path([[14, 23], [19, 22.8], [24, 23]], "#9cacd8");
    });
  });
  function scene(f, t, ph) {
    draw(person);
    let q;
    if (f < 8) q = 0;
    else if (f < 14) { const u = (f - 8) / 6; q = 1 - (1 - u) * (1 - u); }
    else if (f < 38) q = 1;
    else q = 1 - (f - 38) / 10;
    const dx = (1 - q) * 4, dy = (1 - q) * 18;
    const hx = 37 + dx, hy = 22 + dy;
    part(() => {
      const ex = 54, ey = 47 + (1 - q) * 2;
      seg(43, 54, ex, ey, 6, 6.5, navy);
      seg(ex, ey, hx + 14, hy + 10, 6, 4.4, navy);
      seg(ex - 1, ey - 4, hx + 14, hy + 6, 1.2, 0.8, "#5c7cc0");
      path([[ex - 4, ey - 1], [ex - 1, ey + 1.4], [ex + 3, ey + 1]], "#101830", 2);
      seg(hx + 14, hy + 9, hx + 15, hy + 12, 4.4, 4.6, gold);
      ln(hx + 11, hy + 12.4, hx + 18, hy + 8, "#a86a12"); ln(hx + 12, hy + 14, hx + 18.6, hy + 10, "#fff8c8");
    });
    part(() => {
      poly([[hx - 2, hy - 2], [hx - 1, hy - 3.6], [hx + 1, hy - 4], [hx + 10, hy - 1], [hx + 17, hy + 4], [hx + 17, hy + 9], [hx + 12, hy + 12], [hx + 6, hy + 8], [hx - 1, hy + 2]], glove, 2.4, 0.7);
      ln(hx, hy - 3, hx + 10, hy, "#ffffff", 2);
      ln(hx - 1, hy - 0.4, hx + 9, hy + 2.8, "#98a8cc", 2);
      ln(hx, hy + 1.8, hx + 8, hy + 5, "#98a8cc", 2);
      ln(hx + 7, hy + 8, hx + 12, hy + 11, "#b4c0e0");
      path([[hx + 9, hy + 2], [hx + 12, hy + 4], [hx + 13, hy + 7]], "#b4c0e0", 2);
    });
    if (f >= 14 && f < 30) {
      const s = (f - 14) % 8;
      sparkle(47, 14, [3, 4, 4, 3, 2, 1, 2, 3][s]);
      sparkle(58, 25, [1, 1, 2, 2, 3, 2, 1, 1][s]);
    }
    if (f >= 10 && f < 16) { ln(52, 44, 57, 36, "#8ab8e8", 2); ln(58, 42, 61, 37, "#8ab8e8", 2); }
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
return salute_hand_hi;
}
]);
