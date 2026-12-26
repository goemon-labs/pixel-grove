window.pixelBatch("5421-hi",[
function(){
const bath_stool_set_hi = (() => {
  // 銭湯の椅子と桶　12fps・48コマ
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

  const wood = M(["#5c2c10", "#8a4a20", "#b87030", "#dc9c4c", "#f8c474", "#ffe4ac"], grain, 0.15);
  const woodV = M(["#5c2c10", "#8a4a20", "#b87030", "#dc9c4c", "#f8c474"], grainV, 0.15);
  const yellow = M(["#8a4c08", "#b86c0c", "#e89c18", "#ffc828", "#ffe458", "#fff6a8", "#fffde8"], null, 0.45);
  const cloth = M(["#8c9cc4", "#c4d0ec", "#f4f8ff", "#ffffff"], weave);
  const water = M(["#1c70b8", "#3a94e0", "#58b8ec", "#8cd4f8", "#c4ecff"], (x, y) => (vn(x * 0.4, y * 1.1) - 0.5) * 0.14);
  const chrome = M(["#3c4664", "#7c8aaa", "#b8c6de", "#e4eefc", "#ffffff"], null, 0.4);
  const stool = sprite(() => {
    part(() => {
      box(8, 41, 6, 20, woodV, 1, 1.6, 0.56);
      box(25, 41, 6, 20, woodV, 1, 1.6, 0.5);
      box(13, 50, 13, 3, wood, 0.4, 1, 0.5);
    });
    part(() => {
      box(5, 35, 30, 9, wood, 3, 2.4);
      ln(8, 38, 22, 38, "#b87030"); ln(8, 38.6, 22, 38.6, "#f8c474");
      ln(17, 41, 31, 41, "#b87030"); ln(17, 41.6, 31, 41.6, "#f8c474");
    });
    part(() => {
      poly([[8, 33], [23, 31], [25, 36], [22, 37], [23, 54], [18, 53.4], [13, 55], [11, 37], [7, 36]], cloth, 1.6, 0.68);
      path([[9, 34], [16, 33], [22, 32]], "#ffffff", 2);
      ln(13, 48, 22, 47, "#2a5ac8", 3); ln(13, 51, 22, 50, "#2a5ac8", 2); ln(13, 52.4, 22, 51.4, "#8ca8e8");
      path([[14, 38], [14.6, 46], [15, 53]], "#b4c0e4", 2); path([[19, 38], [19.4, 41], [20, 45]], "#c4d0ec", 2);
      path([[11.6, 37], [17, 36.4], [21.6, 36.4]], "#b4c0e4");
    });
  });
  const tub = sprite(() => {
    part(() => {
      for (let y = 43; y <= 56; y += 0.4) {
        const hw = 16 - (y - 43) * 0.22;
        shape(45 - hw, y, 45 + hw, y, (px, py, X, Y) => {
          const nx = (px - 45) / (hw + 0.4);
          return Math.abs(nx) > 1 ? 0 : round(yellow, nx, 0.1, Math.sqrt(1 - nx * nx), px, py, X, Y);
        });
      }
      ell(45, 56, 13, 5, M(["#8a4c08", "#b86c0c", "#e89c18", "#ffc828"], null, 0.2));
      for (const y of [48, 54]) for (let a = 0.12; a < Math.PI - 0.12; a += 0.02) {
        const hw = 16 - (y - 43) * 0.22, x = 45 + Math.cos(a) * hw, yy = y + Math.sin(a) * 4;
        ln(x, yy, x, yy, "#c87c10", 2); ln(x, yy + 0.8, x, yy + 0.8, "#fff6a8");
      }
    });
    part(() => {
      ell(45, 43, 16, 6.5, yellow);
      ell(45, 43, 13.8, 5, "#a86008");
      ell(45, 43.4, 13.4, 4.6, "#c87c10");
      ell(45, 44, 13, 4, water);
      path([[31.6, 41.4], [36, 38], [43, 36.8]], "#fffde8", 2);
    });
    ln(31, 50, 33, 55, "#fff6a8", 3); ln(31.6, 46.6, 32, 48, "#fffde8", 2);
  });
  const tap = sprite(() => part(() => {
    seg(58, 14, 49, 14, 3, 3, chrome);
    seg(49, 14, 47, 19, 3, 3, chrome);
    ell(47, 20.4, 3.2, 1.4, chrome);
    ln(50, 12.4, 57, 12.4, "#ffffff", 2);
    box(53, 7, 3, 5, chrome, 0.4, 0.8);
    box(50, 5.6, 9, 3.4, M(["#6c0c14", "#a81c28", "#e0383c", "#ff7a70", "#ffd0c8"], null, 0.4), 1.6, 1.6);
  }));
  function scene(f, t, ph) {
    draw(stool); draw(tub);
    ln(36, 44, 39, 45.4, "#c4ecff", 2); ln(39, 45.4, 42, 46, "#c4ecff");
    for (let k = 0; k < 2; k++) {
      const q = (t * 4 + k / 2) % 1, rx = 3 + q * 10;
      for (let a = 0; a < TAU; a += 0.04) {
        const x = 47 + Math.cos(a) * rx, y = 44 + Math.sin(a) * rx * 0.28;
        if (((x - 45) / 13) ** 2 + ((y - 44) / 4) ** 2 < 0.96) {
          ln(x, y, x, y, q < 0.5 ? "#e8faff" : "#a4dcfc");
          if (q < 0.5 && Math.sin(a) > 0) ln(x, y + 0.5, x, y + 0.5, "#3a94e0");
        }
      }
    }
    draw(tap);
    for (let y = 21.6; y <= 44; y += 0.4) {
      const w = Math.sin(y * 0.6 - ph * 6) * 0.6;
      ln(45.8 + w, y, 48.2 + w, y, "#6cc8f8");
      ln(45.8 + w, y, 46.4 + w, y, "#e8faff");
      ln(48 + w, y, 48.2 + w, y, "#2e7cc8");
      if (Math.sin(y * 1.3 - ph * 6) > 0.7) ln(47 + w, y, 47.3 + w, y, "#ffffff");
    }
    for (let k = 0; k < 7; k++) { const a = k * 1.7 + f * 1.3; ell(47 + Math.cos(a) * 2.4, 43.6 + Math.sin(a) * 0.8, 0.8, 0.6, "#e8faff"); }
    const q = (f % 12) / 12;
    for (const s of [-1, 1]) {
      const x = 47 + s * (3 + q * 9), y = 42 - Math.sin(q * Math.PI) * 8;
      dot(x, y, "#c4ecff", 3); dot(x - 0.2, y - 0.8, "#ffffff"); dot(x + 0.8, y + 0.2, "#3a94e0");
      dot(x - s * 2, y + 1.6, "#8cd4f8");
    }
    for (let k = 0; k < 3; k++) {
      const u = (t * 2 + k / 3) % 1;
      const x = [31, 38, 58][k], y = 35 - u * 18;
      for (let j = 0; j < 17; j++) {
        if (u > 0.7 && (j >> 1) % 2) continue;
        const sx = x + Math.sin(j * 0.37 + ph * 3 + k * 2) * 1.8;
        dot(sx, y + j * 0.42, j < 3 || j > 13 ? "#c8d8f0" : "#dce8fc", j < 2 ? 1 : 2);
        if (j > 3 && j < 13 && u < 0.7) dot(sx + 0.5, y + j * 0.42, "#f4f9ff", 1);
      }
    }
    if (f % 24 < 5) sparkle(33, 46, [1, 2, 3, 2, 1][f % 24]);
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
return bath_stool_set_hi;
},
function(){
const papyrus_reed_pen_hi = (() => {
  // パピルスと葦のペン　12fps・48コマ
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

  const sheet = M(["#a87c34", "#c89c4c", "#ecca84", "#f8dea0", "#fff0c4"], (x, y, X, Y) => {
    const a = vn(X * 0.9, Y * 0.07) - 0.5, b = vn(X * 0.07, Y * 0.9) - 0.5;
    return a * 0.17 + b * 0.2 + ((X % 6 === 0) ? -0.05 : 0) + ((Y % 7 === 0) ? -0.06 : 0) + (h2(X, Y) > 0.96 ? -0.14 : 0);
  });
  const rollM = M(["#6e4418", "#9a6c2c", "#c89848", "#ecca84", "#fff0c0", "#fffbe4"], (x, y) => (vn(x * 0.16, y * 3) - 0.5) * 0.13, 0.2);
  const reed = M(["#3c4810", "#5c6c20", "#8aa034", "#b4cc54", "#d0e074", "#f4ffb0"], (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.08, 0.3);
  const paperL = sprite(() => {
    part(() => {
      poly([[10, 13], [52, 11], [53.4, 24], [52.8, 27], [54, 30], [55, 52], [12, 55], [11, 40], [12, 37], [10.6, 34]], sheet, 2, 0.66);
      for (let y = 16; y < 52; y += 4) for (let x = 14; x < 51; x += 7) ln(x + (y % 3), y, x + 4 + (y % 3), y, "#d8b064");
      for (let x = 16; x < 52; x += 6) for (let y = 15; y < 50; y += 8) ln(x, y + (x % 4), x, y + 4 + (x % 4), "#f8dea0");
    });
    const rod = y => part(() => {
      box(8, y - 4, 49, 9, rollM, 0.4, 0, 0.6);
      shape(8, y - 4.5, 56, y + 4.5, (px, py, X, Y) => {
        const ny = (py - y) / 4.5;
        return px > 56.3 || px < 7.7 || Math.abs(ny) > 1 ? 0 : round(rollM, 0.04, ny, Math.sqrt(1 - ny * ny), px, py, X, Y);
      });
      for (const x of [8, 56]) {
        ell(x, y, 2.6, 4.5, M(["#8a5c20", "#c89848", "#ecca84"]));
        ell(x, y, 1.7, 3, "#6e4418"); ell(x, y, 1.1, 2, "#c89848"); ell(x, y, 0.5, 1, "#4c2c0c");
      }
      for (const x of [13, 51]) ln(x, y - 3.8, x, y + 3.8, "#a8782c", 2);
    });
    rod(11);
    rod(55);
  });
  const strokes = [
    [[15, 25], [19, 21], [25, 20], [31, 23], [35, 27]],
    [[15, 25], [19, 29], [25, 30], [31, 27], [35, 23]],
    [[35, 27], [35, 23]],
    [[21, 24], [22, 24]],
    [[27, 22], [29, 25], [27, 28]],
    [[22, 41], [28, 36], [36, 36], [44, 41]],
    [[22, 41], [29, 44], [37, 44], [44, 41]],
    [[32, 39], [34, 40], [32, 42], [31, 40], [32, 39]],
    [[31, 45], [30, 49]],
    [[23, 37], [30, 33], [37, 33], [44, 36]],
    [[36, 45], [40, 49], [45, 46]]
  ];
  const segs = [];
  for (const s of strokes) for (let i = 1; i < s.length; i++) segs.push([s[i - 1], s[i]]);
  const lens = segs.map(s => Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  const pen = sprite(() => part(() => {
    const x = 15, y = 25;
    poly([[x, y], [x + 2, y - 7], [x + 5, y - 7], [x + 8, y - 4]], M(["#8a6428", "#b89448", "#d8b870", "#f4dc9c", "#fff4c8"], grainV), 1, 0.7);
    poly([[x, y], [x + 1.5, y - 3], [x + 3.5, y - 2]], "#2a1c24", 0.5);
    seg(x + 5, y - 5, x + 14, y - 12, 3, 2.8, reed);
    ln(x + 5, y - 6.6, x + 12.6, y - 12.6, "#f4ffb0");
    seg(x + 9.6, y - 8.6, x + 10.6, y - 9.4, 3.3, 3.3, M(["#2c3408", "#5c6c20", "#8aa034", "#b4cc54"]));
    ell(x + 14, y - 12, 1.6, 1.6, M(["#5c6c20", "#d0e074", "#f4ffb0"])); ell(x + 14, y - 12, 0.7, 0.7, "#3c4810");
    ln(x + 1, y - 1.6, x + 5, y - 5, "#8a6428");
  }));
  function scene(f, t, ph) {
    draw(paperL);
    let left = f >= 46 ? 0 : Math.min(1, f / 36) * total;
    let tip = [15, 25];
    for (let i = 0; i < segs.length && left > 0; i++) {
      const a = segs[i][0], b = segs[i][1], u = Math.min(1, left / lens[i]);
      tip = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      ln(a[0], a[1] + 0.3, tip[0], tip[1] + 0.3, "#2a1c24", 3);
      ln(a[0], a[1] - 0.1, tip[0], tip[1] - 0.1, "#54343c");
      left -= lens[i];
    }
    if (f >= 36) {
      const u = Math.min(1, (f - 36) / 10);
      tip = [tip[0] + (15 - tip[0]) * u, tip[1] + (25 - tip[1]) * u - Math.sin(u * Math.PI) * 5];
    }
    draw(pen, tip[0] - 15, tip[1] - 25);
    if (f >= 36 && f < 44) {
      const s = [1, 2, 3, 3, 2, 2, 1, 1][f - 36];
      sparkle(14, 20, s); sparkle(47, 37, s);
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
return papyrus_reed_pen_hi;
},
function(){
const finger_moistener_hi = (() => {
  // 指先湿らせ器　12fps・48コマ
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

  const green = M(["#08361c", "#14522c", "#1e7a40", "#2ea454", "#60cc70", "#b0f0a8", "#e8ffdc"], null, 0.4);
  const sponge = M(["#9a7010", "#c89c1c", "#e8c438", "#ffe468", "#fff6a8"], (x, y, X, Y) => (vn(X * 0.6, Y * 0.6) - 0.5) * 0.3);
  const sheetM = M(["#a8b0cc", "#c4cce0", "#e8ecf8", "#fffef4", "#ffffff"], paper);
  const flesh = M(["#9a5440", "#c8785a", "#e89c78", "#f8bc94", "#ffd8b8", "#ffeeda"], skin);
  const stack = sprite(() => part(() => {
    for (let k = 5; k >= 0; k--) {
      const d = k * 2;
      poly([[32, 30 + d], [53, 26 + d], [61, 45 + d], [39, 50 + d]], sheetM, 0.9, k % 2 ? 0.34 : 0.56);
    }
    poly([[32, 30], [53, 26], [61, 45], [39, 50]], sheetM, 1, 0.78);
    for (let j = 0; j < 4; j++) {
      ln(37 + j * 1.6, 33 + j * 4, 51 + j * 1.6, 30 + j * 4, "#90a8d0", 2);
      ln(37.8 + j * 1.6, 35 + j * 4, 47 + j * 1.6, 33 + j * 4, "#c4d4ec");
    }
  }));
  const cup = sprite(() => {
    part(() => {
      ell(19, 53, 15.5, 6, green);
      box(3.6, 43, 31, 11, green, 0, 0);
      shape(3.6, 43, 34.4, 54, (px, py, X, Y) => {
        const nx = (px - 19) / 15.6;
        return Math.abs(nx) > 1 ? 0 : round(green, nx, 0.05, Math.sqrt(1 - nx * nx), px, py, X, Y);
      });
      for (let a = 0.1; a < Math.PI - 0.1; a += 0.02) {
        const x = 19 + Math.cos(a) * 15, y = 50.4 + Math.sin(a) * 6;
        ln(x, y, x, y, "#14522c", 2); ln(x, y + 0.9, x, y + 0.9, "#60cc70");
      }
      path([[7, 48], [7.4, 51], [8.4, 54]], "#b0f0a8", 3);
    });
    part(() => {
      ell(19, 43, 15.5, 7, green);
      ell(19, 43, 12.8, 5.4, "#08361c");
      ell(19, 43.6, 12.2, 4.8, "#14522c");
    });
  });
  const pad = press => sprite(() => part(() => {
    ell(19, 43 + press, 11.5, 4.4, sponge);
    for (const p of [[12, 42], [16, 45], [22, 41], [26, 44], [20, 44], [14, 44], [24, 42], [10, 43.4], [28, 43], [18, 41], [17, 43]]) {
      ell(p[0], p[1] + press, 0.8, 0.5, "#b88c18");
      ln(p[0] - 0.4, p[1] + press + 0.7, p[0] + 0.6, p[1] + press + 0.7, "#fff6a8");
    }
  }));
  const padUp = pad(0), padDown = pad(1);
  function scene(f, t, ph) {
    draw(stack);
    const flip = f >= 24 && f < 40 ? (f - 24) / 16 : -1;
    if (flip >= 0) {
      const a = flip * Math.PI, c = Math.cos(a), s = Math.sin(a);
      part(() => {
        poly([[32, 30], [32 + 21 * c, 30 - 4 * c - s * 17], [40 + 21 * c, 49 - 4 * c - s * 17], [39, 50]], sheetM, 1.2, c > 0 ? 0.82 : 0.56);
        ln(34 + 8 * c, 36 - s * 8, 34 + 17 * c, 34 - s * 14, "#90a8d0", 2);
        ln(36 + 8 * c, 42 - s * 8, 36 + 17 * c, 40 - s * 14, "#90a8d0", 2);
      });
    }
    draw(cup);
    const press = f >= 10 && f < 18 ? 1 : 0;
    draw(press ? padDown : padUp);
    if (f >= 10 && f < 28) {
      const q = (f - 10) / 18, rx = 3 + q * 9;
      for (let a = 0; a < TAU; a += 0.07) {
        const x = 19 + Math.cos(a) * rx, y = 43 + Math.sin(a) * rx * 0.4;
        dot(x, y, q < 0.5 ? "#40c0ff" : "#a0e4ff", q < 0.5 ? 2 : 1);
      }
      if (q < 0.5) for (const s of [-1, 1]) {
        const x = 19 + s * (6 + q * 12), y = 39 - Math.sin(q * 2 * Math.PI) * 7;
        dot(x, y, "#40c0ff", 3); dot(x - 0.2, y - 0.8, "#e8faff"); dot(x + 0.8, y + 0.2, "#1c80d8");
      }
    }
    let h;
    if (f < 10) h = 1 - f / 10;
    else if (f < 18) h = 0;
    else if (f < 26) h = (f - 18) / 8;
    else h = 1;
    const hx = 19 + h * 1.5, hy = 40 - h * 9 + press;
    part(() => {
      seg(hx, hy, hx + 7, hy - 14, 3.6, 4.2, flesh);
      seg(hx + 7, hy - 14, hx + 13, hy - 21, 4.2, 6, flesh);
      ell(hx + 14, hy - 19, 6, 5.4, flesh);
      ell(hx + 0.6, hy - 2.4, 1.7, 2.5, M(["#d89488", "#f4b4a8", "#ffd8d0", "#fff4f0"], null, 0.5));
      path([[hx + 2, hy - 9], [hx + 4.4, hy - 8], [hx + 6.6, hy - 8.6]], "#c8785a");
      path([[hx + 5.6, hy - 13], [hx + 7.6, hy - 11], [hx + 10, hy - 10.6]], "#c8785a");
      path([[hx + 0.6, hy - 6], [hx + 4.6, hy - 14.6], [hx + 7.6, hy - 17.4]], "#ffeeda", 2);
    });
    part(() => { ell(hx + 9, hy - 14, 3, 3.6, flesh); path([[hx + 7.6, hy - 15.6], [hx + 9, hy - 14.6], [hx + 10.4, hy - 13]], "#c8785a"); });
    if (f >= 10 && f < 16) sparkle(9, 35, [2, 3, 3, 2, 2, 1][f - 10], "#40c0ff", "#ffffff");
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
return finger_moistener_hi;
},
function(){
const name_badge_clip_hi = (() => {
  // 安全ピン付き名札　12fps・48コマ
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

  const petalF = M(["#a82c5c", "#d8487c", "#f870a0", "#ff98bc", "#ffc8dc", "#ffeaf2"], weave, 0.15);
  const petalB = M(["#7c2448", "#a83868", "#c85484", "#e070a0", "#f498bc"], weave);
  const coreF = M(["#b83c6c", "#e85890", "#ff84ac", "#ffacc8", "#ffd8e8"], weave, 0.15);
  const coreB = M(["#8a2c54", "#b8406c", "#d8608c", "#f080a8", "#ffa8c4"], weave);
  const holder = M(["#6480b0", "#8ca8d0", "#d4ecfc", "#f4fcff", "#ffffff"], null, 0.4);
  const metal = M(["#2c3654", "#4a5474", "#8090b4", "#b8c6de", "#ffffff"], brush, 0.4);
  const brass = M(["#4c2c08", "#7c5010", "#e8a828", "#ffe070", "#fff8c8"], null, 0.4);
  const art = back => sprite(() => {
    for (let k = 0; k < 8; k++) {
      const q = k * TAU / 8 - Math.PI / 2;
      part(() => {
        const x = 34 + Math.cos(q) * 18, y = 34 + Math.sin(q) * 18;
        ell(x, y, 10, 10, back ? petalB : petalF);
        for (const d of [-0.22, 0, 0.22]) ln(34 + Math.cos(q + d * 0.5) * 20, 34 + Math.sin(q + d * 0.5) * 20, 34 + Math.cos(q + d) * 24.5, 34 + Math.sin(q + d) * 24.5, back ? "#e880ac" : "#ffb8d0", d ? 1 : 2);
      });
    }
    part(() => {
      ell(34, 34, 19, 19, back ? coreB : coreF);
      for (let k = 0; k < 48; k++) { const q = k * TAU / 48; ln(34 + Math.cos(q) * 16.6, 34 + Math.sin(q) * 16.6, 34 + Math.cos(q + 0.05) * 16.6, 34 + Math.sin(q + 0.05) * 16.6, back ? "#ffb0cc" : "#fff0f6", 2); }
    });
    if (!back) {
      part(() => box(17, 24, 35, 22, holder, 3, 2.4));
      box(20, 27, 29, 16, M(["#d4e4f8", "#f4f8ff", "#ffffff"], paper), 0.8, 0.8, 0.82);
      box(20, 27, 29, 4.4, M(["#2c80c8", "#58b4f0", "#94d4ff"], null), 0.6, 0.8);
      box(23.6, 34.2, 22, 2, "#7c8aaa", 0.6, 0);
      box(26.6, 38.4, 16, 1.4, "#b8c6de", 0.5, 0);
      ell(23, 29.2, 1.2, 1.2, "#ffffff");
      ln(40, 44, 49, 30, "#e8f8ff", 3); ln(43, 44, 50, 34, "#e8f8ff");
      part(() => {
        box(29, 19, 11, 7, metal, 2.4, 2);
        box(32, 21.6, 5, 2, "#4a5474", 0.8, 0);
        ln(32.4, 23.8, 36, 23.8, "#ffffff");
      });
    } else {
      part(() => {
        seg(22, 34, 45, 28, 1, 1, M(["#8090b4", "#e4ecfc", "#ffffff"], null, 0.4));
        seg(22, 35, 45, 41, 1, 1, M(["#6c7ca4", "#d4e0f4", "#ffffff"], null, 0.4));
        ell(22, 34.5, 4, 4, metal); ell(22, 34.5, 1.8, 1.8, "#a83868"); ell(22, 34.5, 0.8, 0.8, "#d4e0f4");
      });
      part(() => { box(42, 25, 8, 8, brass, 2.4, 2.4); ln(44, 29, 48, 29, "#7c5010", 2); });
      for (const x of [26, 30]) ell(x, 46, 1, 1, "#8a2c54");
    }
  });
  const front = art(false), rear = art(true);
  function scene(f, t, ph) {
    let a = 0;
    if (f >= 16 && f < 24) a = (f - 16) / 8 * Math.PI;
    else if (f >= 24 && f < 40) a = Math.PI;
    else if (f >= 40) a = Math.PI + (f - 40) / 8 * Math.PI;
    const c = Math.cos(a), s = Math.max(0.14, Math.abs(c)), layer = c < 0 ? rear : front;
    if (s > 0.995) draw(layer);
    else part(() => warp(layer, 34 - 30 * s, 4, 34 + 30 * s, 64, (x, y) => [34 + (x - 34) / s, y]));
    if (f < 14) {
      const spots = [[34, 8], [53, 19], [55, 47], [14, 47], [14, 20]];
      const i = Math.floor(f / 3) % 5;
      sparkle(spots[i][0], spots[i][1], [2, 4, 3][f % 3]);
    }
    if (f >= 26 && f < 38) sparkle(47, 30, [1, 2, 3, 4, 3, 2, 1, 2, 3, 2, 1, 1][f - 26]);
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
return name_badge_clip_hi;
},
function(){
const departure_bell_hi = (() => {
  // 駅の発車ベル箱　12fps・48コマ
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

  const pillar = M(["#14283a", "#2c4a5c", "#3c6c80", "#5c94a8", "#98c8d4", "#d0f0f4"], (x, y) => (vn(x * 1.6, y * 0.3) - 0.5) * 0.09, 0.3);
  const slate = M(["#232c48", "#46567a", "#6c80a6", "#a8bcd8", "#dce8fa"], brush, 0.2);
  const steel = M(["#232c48", "#4a5474", "#7c8aaa", "#b8c6de", "#ffffff"], brush, 0.35);
  const boxM = M(["#46547c", "#6c7c9c", "#c8d4e8", "#f4f8ff", "#ffffff"], stone, 0.2);
  const bellM = M(["#3c0612", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffd0c0"], null, 0.55);
  const bellC = M(["#5c0610", "#8a0c1c", "#b81c2c", "#e0343c", "#ff6458", "#ffc0b0"], null, 0.45);
  const chrome = M(["#2c3654", "#4a5474", "#98a8c8", "#e4eefc", "#ffffff"], null, 0.5);
  const fixed = sprite(() => {
    part(() => {
      cyl(10, 5, 13, 53, pillar);
      box(9.4, 3.8, 14, 3, slate, 1.2, 1.2);
      for (let y = 46; y < 49; y += 0.4) ln(9.8, y, 22.2, y, "#ffcb3d");
      ln(10, 46, 22, 46, "#ffe888"); ln(20, 46, 20, 49, "#c89018", 3);
      for (let y = 49; y < 51; y += 0.4) ln(9.8, y, 22.2, y, "#241c30");
      for (const y of [12, 30]) { ln(10, y, 22, y, "#2c4a5c"); ln(10, y + 0.6, 22, y + 0.6, "#98c8d4"); }
    });
    part(() => { box(7, 57, 20, 4, slate, 1, 1.4); ell(9.4, 59, 0.8, 0.8, "#232c48"); ell(24.6, 59, 0.8, 0.8, "#232c48"); });
    part(() => { box(20, 15, 17, 5, steel, 1, 1.4); for (const x of [24, 29]) ell(x, 17, 0.9, 0.9, "#4a5474"); });
    part(() => {
      box(17, 36, 29, 21, boxM, 3, 3);
      for (const p of [[19.4, 38.4], [43, 38.4], [19.4, 54], [43, 54]]) { ell(p[0], p[1], 0.9, 0.9, "#6c7c9c"); ell(p[0] - 0.2, p[1] - 0.2, 0.4, 0.4, "#ffffff"); }
    });
    part(() => box(21, 40, 21, 7, M(["#0c1020", "#1c2438", "#34405c"]), 1, 1, 0.45));
    ln(33, 50, 41, 50, "#7888ac", 2); ln(33, 53, 39, 53, "#7888ac", 2); ln(33, 50.8, 41, 50.8, "#ffffff");
  });
  const bell = sprite(() => {
    const cx = 43, cy = 20;
    part(() => ell(cx, cy, 14, 14, bellM));
    part(() => {
      ell(cx, cy, 9.6, 9.6, "#7a0c18");
      ell(cx, cy, 9, 9, bellC);
    });
    part(() => { ell(cx, cy, 3.6, 3.6, chrome); ln(cx - 1.6, cy + 1.2, cx + 1.6, cy - 1.2, "#4a5474", 2); });
    path([[cx - 11.6, cy - 2], [cx - 10, cy - 6.4], [cx - 6.4, cy - 10]], "#ffd0c0", 3);
    path([[cx - 7, cy - 1], [cx - 5.4, cy - 4.6], [cx - 2.4, cy - 6.4]], "#ffa898", 2);
    path([[cx + 5, cy + 11], [cx + 9, cy + 8], [cx + 11, cy + 5]], "#e85048", 2);
  });
  function scene(f, t, ph) {
    draw(fixed);
    const ringing = f < 36;
    const shake = ringing ? [0, 1, 0, -1][f % 4] : 0;
    const lamp = Math.floor(f / 8) % 3;
    for (let k = 0; k < 3; k++) {
      const x = 24 + k * 7, on = k === lamp;
      ell(x, 43.2, 2.4, 2.4, on ? M(["#1c9c48", "#30d868", "#60ff80", "#e8ffe8"], null, 0.3) : M(["#0c2c18", "#1e5c34", "#3c845c"], null, 0.2));
      ell(x - 0.8, 42.4, 0.6, 0.6, on ? "#ffffff" : "#6cac88");
      if (on) for (const y of [39, 47.4]) { dot(x, y, "#58e878", 3); dot(x - 1.8, y, "#30a858", 1); dot(x + 1.8, y, "#30a858", 1); }
    }
    part(() => {
      const down = f % 24 < 6 ? 1 : 0;
      ell(27, 52, 3.6, 3.2, slate);
      ell(27, 51 + down, 2.7, 2.5, M(["#5c0410", "#8a0c1c", "#d8202c", "#ff7a70", "#ffd8d0"], null, 0.5));
    });
    draw(bell, shake, 0);
    part(() => {
      const hit = ringing && f % 2 ? 1 : 0;
      seg(44, 37, 52, 32 - hit, 1, 1, steel);
      ell(53, 32 - hit * 2, 2.4, 2.4, M(["#8a5408", "#d89420", "#ffcb3d", "#fff6c0"], null, 0.4));
      ell(44, 37, 1.6, 1.6, steel);
    });
    if (ringing) {
      for (let k = 0; k < 2; k++) {
        const q = (f / 12 + k / 2) % 1, r = 17.5 + q * 3;
        const c = q < 0.5 ? "#ff8a20" : "#ffc040";
        for (const mid of [-1.95, -0.35, 2.85]) {
          for (let d = -0.32; d <= 0.32; d += 0.022) {
            const x = 43 + Math.cos(mid + d) * r, y = 20 + Math.sin(mid + d) * r;
            if (x >= 2 && x <= 62 && y >= 3) {
              dot(x, y, c, Math.abs(d) < 0.22 ? 3 : 2);
              if (Math.abs(d) < 0.18) dot(x - Math.cos(mid + d) * 0.7, y - Math.sin(mid + d) * 0.7, "#fff09a", 1);
            }
          }
        }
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
return departure_bell_hi;
},
function(){
const milestone_stone_hi = (() => {
  // 旅の道しるべ石　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const STONE = ["#3f4054", "#57586a", "#74768a", "#9597a8", "#b7b9c4", "#d8d9de", "#eeeef0"];
  const MOSS = ["#1f4228", "#2f5b32", "#46823a", "#6fae45", "#a5d45a", "#d2ea84"];
  const front = M(STONE.slice(1), "stone", 0.22), side = M(STONE.slice(0, 5), "stone", 0.22), cap = M(STONE.slice(2), "stone", 0.18);
  const tuft = (x, y, h) => {
    line([[x, y], [x - 1.2, y - h]], "#46823a", 2); line([[x + 0.6, y], [x + 0.8, y - h - 1]], "#9cc85c", 2); line([[x + 1.2, y], [x + 2.8, y - h + 0.6]], "#6fae45", 2);
  };
  const moss = (cx, cy, rx, ry, seed) => {
    ell(cx, cy, rx, ry, M(MOSS.slice(1, 5), "stone", 0.5), 0);
    for (let k = 0; k < 16; k++) {
      const a = k * 2.4 + seed, r = 0.35 + 0.75 * h2(k, seed);
      ell(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, 0.9, 0.75, M(MOSS.slice(k % 3, k % 3 + 3)), 0);
    }
    for (let k = 0; k < 5; k++) dot(cx + (h2(seed, k) - 0.6) * rx * 1.4, cy + (h2(k, seed + 9) - 0.6) * ry * 1.4, MOSS[5]);
  };
  const base = layer(() => {
    ell(34, 56, 26, 6, M(["#34502a", "#3d5a2c", "#55803a", "#76a648", "#9cc85c"], "stone", 0.3));
    for (let i = 0; i < 30; i++) tuft(12 + h2(i, 3) * 44, 53.5 + h2(i, 5) * 6, 1 + h2(i, 7) * 1.6);
    poly([[42, 17], [49, 13], [49, 52], [42, 57]], side, 0, 0.34);
    poly([[20, 17], [42, 17], [42, 57], [20, 57]], front, undefined, "d");
    poly([[20, 17], [31, 8], [42, 17]], cap, undefined, 0.74);
    poly([[31, 8], [38, 6], [49, 13], [42, 17]], M(STONE.slice(1, 6), "stone", 0.2), undefined, "d");
    line([[21, 17.6], [41.4, 17.6]], STONE[6], 2); line([[21, 18.4], [41.4, 18.4]], STONE[1], 1);
    line([[20.7, 19], [20.7, 55.5]], STONE[5], 1); line([[42, 18], [42, 56]], STONE[0], 2); line([[42.8, 18], [42.8, 55]], STONE[4], 1);
    // ひび割れと欠け
    for (const p of [[[38, 47], [36.4, 50], [37.4, 52], [36.2, 55.6]], [[24.6, 35], [23, 37.4], [23.6, 39]], [[46, 28], [45, 33], [46.6, 37], [45.6, 41]], [[36, 10], [38, 12.4], [37.4, 14]]]) {
      line(p, STONE[0], 1);
      line(p.map(q => [q[0] + 0.45, q[1] + 0.3]), STONE[5], 1);
    }
    for (const [x, y] of [[45, 30], [27, 51], [39, 22], [22, 30], [47, 44]]) { ell(x, y, 0.9, 0.7, STONE[0], 0); dot(x + 0.5, y + 0.6, STONE[5]); }
    moss(23, 19, 5, 3, 1); moss(21.6, 22.4, 1.8, 2.6, 2); moss(36, 9, 4.2, 2, 3); moss(46, 49.5, 3, 4, 4); moss(22, 54, 5.4, 3, 5); moss(40, 55.6, 3.4, 1.8, 6);
  });
  const flower = (x, y, len, sw, petal) => {
    const hx = x + sw, hy = y - len;
    line([[x, y], [x + sw * 0.25, y - len / 2], [hx, hy]], "#3f7a34", 3);
    line([[x - 0.4, y], [x + sw * 0.25 - 0.4, y - len / 2], [hx - 0.4, hy]], "#9cc85c", 1);
    ell(x - 1.5, y - 3, 1.8, 0.9, ["#2f5b32", "#6fae45", "#a5d45a"]); ell(x + 1.7, y - 1.8, 1.6, 0.8, ["#2f5b32", "#6fae45", "#a5d45a"]);
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - 1.57;
      ell(hx + Math.cos(a) * 1.9, hy + Math.sin(a) * 1.9, 1.5, 1.5, petal);
    }
    ell(hx, hy, 1.1, 1.1, ["#b06c0c", "#ffcb3d", "#fff09a"]);
  };
  function render(f, t) {
    blit(base);
    const step = Math.floor(f / 12) % 4;
    const carve = (on) => on ? M(["#e8a418", "#ffd65a", "#fff6b8"], "grain", 0.2) : M(["#3a3a4e", "#4a4a5e", "#62647a"], "stone", 0.3);
    const groove = "#33334a";
    const hand = carve(step === 0 || step === 3);
    box(27, 26, 2.4, 8, hand, groove);
    poly([[29.4, 27], [33, 26.6], [34.4, 27.4], [34.2, 34.4], [29.4, 34.4]], hand, groove);
    seg(34, 28, 39.4, 28, 1.15, hand, groove);
    seg(30.4, 27, 32.4, 24.2, 1.2, hand, groove);
    seg(33.6, 30.6, 36, 30.6, 0.85, hand, groove);
    seg(33.6, 32.8, 35.2, 32.8, 0.85, hand, groove);
    line([[27, 35], [34, 35.2]], STONE[5], 1); line([[35.4, 29.6], [40, 29.6]], STONE[5], 1);
    const arrow = carve(step === 1 || step === 3);
    poly([[24, 41.8], [33.4, 41.8], [33, 38], [40.6, 43.4], [33, 49.4], [33.4, 45.2], [24, 45.2]], arrow, groove);
    line([[24, 46], [32.4, 46]], STONE[5], 1);
    if (step < 2 && f % 12 > 2 && f % 12 < 9) star(39, step === 0 ? 25 : 40, f % 12 > 4 && f % 12 < 7 ? 3 : 2, "#fff09a");
    const s = (p) => 2 * Math.sin(t * 2 + p);
    flower(12, 57, 17, s(0), ["#c84a74", "#ff8fb0", "#ffd0de"]);
    flower(17.4, 59, 9, s(2), ["#cfcbe0", "#fffaf2", "#ffffff"]);
    flower(54, 57, 14, s(1.4), ["#4a70c8", "#8fb6ff", "#d0e0ff"]);
    flower(49, 60, 6, s(3), ["#cfcbe0", "#fffaf2", "#ffffff"]);
    for (const x of [8, 25, 33, 45, 57]) tuft(x, 57.5, 2.6);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return milestone_stone_hi;
},
function(){
const rail_turntable_hi = (() => {
  // 機関車の転車台　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const cx = 34, cy = 33, k = 0.72;
  const STONE = ["#4a4456", "#5b5566", "#7d7787", "#a29ca8", "#c6c0c6", "#e2dee2"];
  const base = layer(() => {
    ell(cx, cy + 6, 28, 21, M(["#2e2a3c", "#3f3a4c", "#57525f", "#6d6774"], "stone", 0.25));
    ell(cx, cy, 28, 21, M(STONE.slice(1), "stone", 0.2));
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + 0.1;
      line([[cx + Math.cos(a) * 24, cy + Math.sin(a) * 17.5], [cx + Math.cos(a) * 27.8, cy + Math.sin(a) * 20.8]], STONE[0], 1);
      const b = a + 0.035;
      line([[cx + Math.cos(b) * 24.3, cy + Math.sin(b) * 17.8], [cx + Math.cos(b) * 27.4, cy + Math.sin(b) * 20.5]], STONE[5], 1);
    }
    ell(cx, cy, 24, 17.5, "#2c2430");
    // 掘り込みの内壁（奥側にれんが目地）
    shape(cx - 24, cy - 18, cx + 24, cy + 18, (lx, ly, x, y) => {
      const d = ((lx - cx) / 23) ** 2 + ((ly - cy) / 16.6) ** 2;
      if (d > 1) return 0;
      const inner = ((lx - cx) / 22) ** 2 + ((ly - cy - 3) / 14) ** 2;
      if (inner <= 1) return 0;
      const row = Math.floor(ly / 2.2), seam = ((ly / 2.2) % 1) < 0.2 || (((Math.atan2(ly - cy, lx - cx) * 12 + row * 0.5) % 1) + 1) % 1 < 0.1;
      return M(["#241c28", "#5a3430", "#7a4a3e"], "stone", 0.3)(seam ? 0.1 : 0.62, x, y);
    }, 0);
    ell(cx, cy + 3, 22, 14, M(["#3a302e", "#4a3d3c", "#5e4e48", "#6f5d52", "#86705e"], "stone", 0.55), 0);
    for (let i = 0; i < 160; i++) {
      const a = i * TAU / 160;
      dot(cx + Math.cos(a) * 19, cy + 2 + Math.sin(a) * 12.5, i % 9 ? "#c9ccd8" : "#ffffff");
      dot(cx + Math.cos(a) * 19, cy + 2.8 + Math.sin(a) * 12.5, "#6b6e80");
    }
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40;
      line([[cx + Math.cos(a) * 17.6, cy + 2.3 + Math.sin(a) * 11.6], [cx + Math.cos(a) * 20.6, cy + 2.3 + Math.sin(a) * 13.6]], "#32241c", 2);
    }
  });
  const iron = ["#1c1a28", "#2c2a3a", "#4c4a60", "#7a7890", "#b0aec0"];
  const WOODT = M(["#4a2418", "#7a3c28", "#9c4a32", "#b85c3a", "#cf744a", "#e89a66"], "grain", 0.16);
  function render(f, t) {
    blit(base);
    const a = t + 0.35, ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v, h) => [cx + u * ca - v * sa, cy + (u * sa + v * ca) * k - (h || 0)];
    const quad = (u0, u1, v0, v1, h) => [P(u0, v0, h), P(u1, v0, h), P(u1, v1, h), P(u0, v1, h)];
    const wheels = front => {
      for (const u of [-20, 20]) for (const v of [-6, 6]) {
        const p = P(u, v, -1);
        if ((p[1] > cy) !== front) continue;
        ell(p[0], p[1] + 1, 3.2, 3.2, iron.slice(1));
        ell(p[0], p[1] + 1, 1.9, 1.9, iron.slice(0, 3), 0);
        for (let i = 0; i < 4; i++) { const b = t * 6 + i * TAU / 4; dot(p[0] + Math.cos(b) * 1.3, p[1] + 1 + Math.sin(b) * 1.3, iron[4]); }
        dot(p[0], p[1] + 1, "#ffcb3d", 3);
      }
    };
    wheels(false);
    ell(cx, cy + 3, 5, 4, iron.slice(1), undefined);
    for (let h = -1; h < 3; h += 0.5) poly(quad(-24, 24, -7, 7, h), h < 1 ? "#5a201c" : h < 2 ? "#7a2c24" : "#8e382c", h < -0.6 ? "#241418" : 0, 0.5);
    // 床板（橋桁の座標で木目と板目を描くので回転しても模様がずれない）
    shape(cx - 26, cy - 24, cx + 26, cy + 18, (lx, ly, x, y) => {
      const dx = lx - cx, dy = (ly - cy + 3) / k, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      if (Math.abs(u) > 24 || Math.abs(v) > 7) return 0;
      const plank = Math.floor((u + 24) / 3), q = (u + 24) / 3 - plank;
      let s = 0.6 + (h2(plank, 7) - 0.5) * 0.25 + (vn(v * 1.3 + plank * 11, u * 6) - 0.5) * 0.3;
      if (q < 0.16) s = 0.1; else if (q < 0.34) s += 0.2;
      if (Math.abs(v) > 6.2) s += v < 0 ? 0.22 : -0.22;
      if (Math.abs(Math.abs(v) - 5.6) < 0.4 && Math.abs(q - 0.62) < 0.14) return C("#3a1c18");
      return WOODT(s, x, y);
    }, 0);
    for (const v of [-3, 3]) {
      line([P(-23.4, v + 0.5, 3.2), P(23.4, v + 0.5, 3.2)], "#2c2a3a", 3);
      line([P(-23.4, v, 4), P(23.4, v, 4)], "#9a9db0", 3);
      line([P(-23.4, v, 4.5), P(23.4, v, 4.5)], "#f4f6ff", 1);
    }
    for (const v of [-6.6, 6.6]) {
      for (let u = -22; u <= 22; u += 11) { const p = P(u, v, 3); seg(p[0], p[1], p[0], p[1] - 4, 0.55, iron.slice(1)); }
      line([P(-22, v, 7), P(22, v, 7)], "#c9ccd8", 2);
    }
    wheels(true);
    // 操作小屋
    const c = P(-18, 8, 3);
    box(c[0] - 4, c[1] - 9, 8, 10, M(["#1c4a46", "#2e6a62", "#3f8a7c", "#5cab96", "#86ccb4"], "wood", 0.14), undefined, "h");
    for (const x of [-2.6, 2.6]) line([[c[0] + x, c[1] - 9], [c[0] + x, c[1] + 0.6]], "#1c4a46", 1);
    box(c[0] - 2.2, c[1] - 7, 4.4, 4.4, f % 24 < 12 ? "#ffe466" : "#ffcb3d", "#14302e");
    line([[c[0], c[1] - 7], [c[0], c[1] - 2.8]], "#8a5412", 1); line([[c[0] - 2, c[1] - 4.8], [c[0] + 2, c[1] - 4.8]], "#8a5412", 1);
    poly([[c[0] - 6, c[1] - 8.6], [c[0], c[1] - 14.4], [c[0] + 6, c[1] - 8.6]], M(["#6e0f1e", "#a3162a", "#d02432", "#ff6a58"], "woodh", 0.18));
    for (let y = -12.4; y < -9; y += 1.6) line([[c[0] - (14.4 + y) * 0.9, c[1] + y], [c[0] + (14.4 + y) * 0.9, c[1] + y]], "#7a1020", 1);
    const m = P(22, 0, 4);
    seg(m[0], m[1], m[0], m[1] - 5, 0.9, ["#6b6e80", "#c9ccd8", "#ffffff"]);
    const red = f % 12 < 6;
    ell(m[0], m[1] - 6.2, 2.3, 2.3, red ? ["#8a1c10", "#c12d18", "#f75218", "#ffbd5d"] : ["#12503a", "#1f7a4a", "#2fb56a", "#9cf0b0"]);
    dot(m[0] - 0.7, m[1] - 6.9, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return rail_turntable_hi;
},
function(){
const crossing_flag_stand_hi = (() => {
  // 横断旗の設置箱　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const YEL = ["#8a5408", "#b0720e", "#dc9a14", "#ffc21f", "#ffdc48", "#fff09a"];
  const tube = M(YEL.slice(0, 5), "brush", 0.09), cloth = M(YEL.slice(1), "weave", 0.1);
  const ramp01 = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  const ground = layer(() => {
    ell(31, 56, 21, 5, M(["#55546a", "#6b6a7a", "#8b8a99", "#aaa9b6", "#c8c7d0"], "stone", 0.3));
    for (const x of [15, 25, 37, 47]) line([[x, 52.4], [x - 2, 59.6]], "#6b6a7a", 1);
    ell(31, 57.4, 15, 3, "#55546a", 0);
  });
  const post = layer(() => {
    poly([[17, 38], [20, 41], [26, 42.5], [36, 42.5], [42, 41], [45, 38], [45, 56], [42, 58.5], [36, 59.5], [26, 59.5], [20, 58], [17, 56]], tube, undefined, "h");
    line([[20.6, 42], [20.6, 57]], YEL[5], 3);
    line([[18, 46], [22, 48], [31, 49], [40, 48], [44, 46]], "#8a5412", 2);
    line([[18, 45], [22, 47], [31, 48], [40, 47], [44, 45]], YEL[5], 2);
    line([[18, 56], [22, 57.4], [31, 58.4], [40, 57.4], [44, 56]], "#8a5412", 2);
    box(24.6, 49.6, 12.8, 9.4, M(["#cfcbe0", "#fffaf2", "#ffffff"], "cloth", 0.1), "#8a5412");
    ell(31, 51.4, 1.4, 1.4, ["#1f4a86", "#2b5fb8", "#4d8ae0"], 0);
    seg(31, 53, 30.3, 55.2, 0.7, "#2b5fb8", 0); seg(30.3, 55.2, 32.6, 57.6, 0.6, "#2b5fb8", 0);
    seg(30.3, 55.2, 28, 57.4, 0.6, "#2b5fb8", 0); seg(31, 53.6, 33.6, 55.2, 0.55, "#2b5fb8", 0);
    seg(31, 53.6, 28.6, 54.4, 0.55, "#2b5fb8", 0);
    for (let x = 26; x < 36.5; x += 3) box(x, 58.2, 1.6, 0.9, "#2c2a3a", 0);
    for (const x of [19.4, 42.6]) { ell(x, 52, 1, 1, ["#6b6e80", "#c9ccd8", "#ffffff"]); }
  });
  function render(f, t) {
    const lift = ramp01(6, 15, f) * (1 - ramp01(36, 45, f));
    const wave = f >= 15 && f < 36 ? Math.sin((f - 15) / 21 * TAU * 3) : 0;
    blit(ground);
    const flag = (bx, by, ang, len, dir, ph) => {
      const tx = bx + Math.sin(ang) * len, ty = by - Math.cos(ang) * len;
      seg(bx, by, tx, ty, 1.1, ["#5a3418", "#7a4a24", "#a86a32", "#d29a54", "#f0c480"]);
      ell(tx, ty, 1.7, 1.7, ["#8a90a8", "#d8d9de", "#ffffff"]);
      const at = (u, v) => [
        tx - Math.sin(ang) * v + Math.cos(ang) * u * dir,
        ty + Math.cos(ang) * v + Math.sin(ang) * u * dir + Math.sin(ph - u * 0.45) * u * 0.14
      ];
      const up = [], dn = [];
      for (let u = 1; u <= 13; u += 1.5) { up.push(at(u, 0)); dn.unshift(at(u, 9)); }
      poly(up.concat(dn), cloth, undefined, "d");
      // 布の波の陰
      for (let u = 2; u <= 12; u += 1.2) {
        const s = Math.cos(ph - u * 0.45);
        if (s < -0.55) line([at(u, 0.8), at(u, 8.2)], YEL[2], 2);
        else if (s > 0.6) line([at(u, 0.8), at(u, 8.2)], YEL[5], 2);
      }
      line([at(1.4, 1), at(12.4, 1)], YEL[5], 1); line([at(1.4, 8), at(12.4, 8)], YEL[1], 1);
      line([at(3, 5.6), at(7, 5.6), at(11, 5.6)], "#2c2a3a", 3);
      line([at(3, 7), at(7, 7), at(11, 7)], "#2c2a3a", 2);
    };
    flag(27, 38, -0.4, 18, -1, t * 2);
    flag(30, 38, -0.04, 28, -1, t * 2 + 2);
    const bx = 37 + lift * 6, by = 37 - lift * 8;
    const ang = 0.45 - lift * 0.1 + wave * 0.28;
    if (lift < 0.5) flag(bx, by, ang, 19, 1, t * 3);
    ell(31, 37, 14, 5, M(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], "brush", 0.1));
    ell(31, 37, 11.4, 3.2, M(["#2a180c", "#4a2c18", "#6a4224"], "grain", 0.2), 0);
    if (lift < 0.5) seg(bx, by - 2, bx + Math.sin(ang) * 8, by - Math.cos(ang) * 8, 1, ["#7a4a24", "#d29a54", "#f0c480"], 0);
    blit(post);
    if (lift >= 0.5) {
      flag(bx, by, ang, 17, 1, t * 6);
      box(bx - 1.6, by - 0.4, 6, 5, M(["#14305e", "#1f4a86", "#2b5fb8", "#4d8ae0"], "twill", 0.14), undefined, "h");
      line([[bx - 1.6, by + 0.6], [bx + 4.4, by + 0.6]], "#8fc4ff", 1);
      ell(bx + 1, by - 3, 3.4, 3, ["#a86c4c", "#c98a64", "#f0b890", "#ffd8b4"]);
      for (let i = 0; i < 3; i++) line([[bx - 1.6, by - 4.4 + i * 1.4], [bx + 1.8, by - 4.4 + i * 1.4]], "#a86c4c", 1);
      ell(bx + 2.6, by - 4.2, 1.2, 1.6, ["#c98a64", "#f0b890", "#ffd8b4"]);
      if (wave > 0.7 || wave < -0.7) for (const [dx, dy] of [[-7, -16], [-8, -13], [-8, -12], [-8.8, -11]]) fx(bx + dx, by + dy, "#ffffff", 3);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return crossing_flag_stand_hi;
},
function(){
const sarafan_hi = (() => {
  // 刺繍のサラファン衣装　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const RED = ["#4a0816", "#6e0f1e", "#a3162a", "#d02432", "#ec4a3c", "#ff7a62", "#ffab8c"];
  const WHT = ["#8a86ae", "#a9a4c4", "#cfcbe0", "#eeeaf4", "#fffefd"];
  const GOLD = ["#6a3c0a", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#fffbe0"];
  const red = M(RED.slice(1), "twill", 0.09), white = M(WHT.slice(1), "cloth", 0.09), gold = M(GOLD.slice(1), "weave", 0.16), navy = M(["#161a44", "#2a2f6e", "#3c4494", "#545eb4"], "twill", 0.12);
  const body = layer(() => {
    for (const s of [-1, 1]) {
      seg(34 + s * 9, 25, 34 + s * 19, 36, 4.5, white, undefined, 3);
      ell(34 + s * 13, 27, 8, 7, white);
      line([[34 + s * 14, 21], [34 + s * 18, 26], [34 + s * 17.6, 31]], WHT[1], 2);
      line([[34 + s * 10.6, 22], [34 + s * 13, 27], [34 + s * 11.6, 32]], WHT[2], 2);
      line([[34 + s * 16, 30], [34 + s * 19, 34]], WHT[1], 1);
      ell(34 + s * 19.5, 37, 3.8, 3.2, red);
      for (let i = -2; i <= 2; i++) dot(34 + s * 19.5 + i * 1.4, 36.4 + Math.abs(i) * 0.3, GOLD[3]);
      line([[34 + s * 17, 38.6], [34 + s * 22, 38.6]], GOLD[2], 1);
      // 袖の花刺繍
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.78; ell(34 + s * 15 + Math.cos(a) * 1.7, 27 + Math.sin(a) * 1.7, 1.05, 1.05, ["#a3162a", "#d02432", "#ff6a58"], 0); }
      ell(34 + s * 15, 27, 0.9, 0.9, "#ffcb3d", 0);
      for (const [a, b] of [[12, 31], [18, 29], [17.4, 24]]) { dot(34 + s * a, b, "#2b6fc0"); dot(34 + s * a + 0.8, b + 0.6, "#d02432"); }
    }
    box(27, 21, 14, 12, white, undefined, "h");
    line([[29.6, 21.4], [34, 24.6], [38.4, 21.4]], "#d02432", 3);
    line([[29.6, 22.6], [34, 25.8], [38.4, 22.6]], "#ffcb3d", 1);
  });
  function render(f, t) {
    const sway = Math.sin(t) * 1.2;
    blit(body);
    // スカート（ひだの陰影は裾のゆれに追従）
    poly([[25, 31], [43, 31], [47, 40], [53 + sway, 59], [44, 61], [34, 60], [24, 61], [15 + sway, 59], [21, 40]], (v, x, y) => {
      const ly = (y + 0.5) / Z, d = (ly - 31) / 29, u = ((x + 0.5) / Z - 34 - sway * d) / (9 + d * 11);
      return red(0.62 - u * 0.3 + Math.sin(u * 11) * 0.2 * (0.35 + d), x, y);
    });
    for (const s of [-1, 1]) {
      seg(34 - s * 6, 22, 34 - s * 7, 32, 1.7, red);
      line([[34 - s * 6, 22.4], [34 - s * 7, 31.6]], GOLD[3], 1);
    }
    box(25, 30, 18, 2.4, gold, undefined, "h");
    for (let x = 27; x < 43; x += 3) dot(x, 31.2, "#2b5fb8");
    // 前立て
    poly([[31, 32.4], [37, 32.4], [38 + sway, 52], [30 + sway, 52]], gold, undefined, "h");
    for (let y = 35.4; y < 51; y += 4) {
      const o = sway * (y - 32) / 20;
      ell(34 + o, y, 1.2, 1.2, ["#1f4a86", "#2b5fb8", "#8fc4ff"]);
      ell(31.8 + o, y + 2, 0.8, 0.8, "#a3162a", 0); ell(36.2 + o, y + 2, 0.8, 0.8, "#a3162a", 0);
    }
    // 裾の模様
    const lit = Math.floor(f / 4) % 6;
    poly([[17, 52], [51, 52], [53 + sway, 58], [44, 60], [34, 59], [24, 60], [15 + sway, 58]], navy, undefined, "h");
    line([[18, 52.2], [50, 52.2]], GOLD[3], 2); line([[18, 53], [50, 53]], GOLD[1], 1);
    line([[16 + sway, 58], [24, 59.6], [34, 58.6], [44, 59.6], [52 + sway, 58]], GOLD[3], 2);
    for (let i = 0; i < 6; i++) {
      const x = 20 + i * 6 + sway * 0.5, on = lit === i;
      const c = on ? "#fff09a" : i % 2 ? "#5ad0b0" : "#ff8a4a";
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4; ell(x + Math.cos(a) * 1.35, 55.4 + Math.sin(a) * 1.35, 0.95, 0.95, c, 0); }
      ell(x, 55.4, 0.8, 0.8, on ? "#ffffff" : "#ffcb3d", 0);
      ell(x + 3, 55.6, 0.6, 0.9, on ? "#ffffff" : "#cfcbe0", 0);
      dot(x + 3, 57.6, GOLD[3]);
      if (on) star(x, 55.4, 2.6, "#fff09a");
    }
    for (let x = 17; x <= 51; x += 2.4) dot(x + sway * 0.9, 59.2 - Math.abs(x - 34) * 0.02, "#fffefd");
    // 頭飾り
    poly([[22, 19], [21, 13], [25, 8], [30, 5], [34, 4], [38, 5], [43, 8], [47, 13], [46, 19], [40, 15], [34, 14], [28, 15]], red);
    line([[23, 16], [23, 13], [26, 10], [30, 7], [34, 6], [38, 7], [42, 10], [45, 13], [45, 16]], GOLD[3], 2);
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + i / 12 * Math.PI;
      dot(34 + Math.cos(a) * 9.6, 15 + Math.sin(a) * 7.4, i % 2 ? GOLD[4] : GOLD[2]);
    }
    ell(34, 10, 2.8, 2.8, GOLD.slice(1, 5));
    ell(34, 10, 1.8, 1.8, ["#1f4a86", "#2b7fd8", "#8fd8ff", "#e8faff"], 0);
    for (const [x, y] of [[27, 12], [41, 12], [30, 9.6], [38, 9.6]]) { ell(x, y, 1, 1, ["#a9a4c4", "#eeeaf4", "#ffffff"]); }
    for (let i = 0; i < 9; i++) ell(27 + i * 1.75, 15.6 - Math.sin(i / 8 * Math.PI) * 1.5, 0.75, 0.75, i % 2 ? ["#a9a4c4", "#fffefd", "#ffffff"] : GOLD.slice(2, 5), 0);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) dot(34 + s * (11.4 + Math.sin(t + i) * 0.4), 18.6 + i * 1.7, i % 2 ? "#fffefd" : GOLD[3]);
    if (f % 24 < 8) star(34, 9, f % 24 < 4 ? 1.6 : 2.8, "#8fd8ff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return sarafan_hi;
},
function(){
const fustanella_hi = (() => {
  // 白ひだスカートの衛兵服　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const WHT = ["#7e7aa2", "#9d99bc", "#c6c2da", "#ebe8f2", "#fffefd"];
  const NAVY = ["#0e1230", "#141a3c", "#202a5e", "#2f3f86", "#4a5cb0"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const RED = ["#500a16", "#7a1220", "#b01c2c", "#dc3038", "#ff6a58"];
  const white = M(WHT, "cloth", 0.08), navy = M(NAVY, "twill", 0.1), red = M(RED, "leather", 0.14), felt = M(RED, "grain", 0.18), skin = ["#a86c4c", "#c98a64", "#f0b890", "#ffd8b4"];
  function render(f, t) {
    const sw = Math.sin(t * 2), hop = Math.abs(sw) * 2;
    for (const s of [-1, 1]) {
      const x = 34 + s * 7;
      seg(x, 40, x, 54, 3.4, white, undefined, 2.8);
      for (let y = 47; y < 54; y += 2.2) line([[x - 2.4, y], [x + 2.4, y + 0.4]], WHT[2], 1);
      box(x - 3.1, 45, 6.2, 2.2, "#2c2a3a", 0);
      line([[x - 3, 45.3], [x + 3, 45.3]], "#585670", 1);
      dot(x - 1, 46.2, GOLD[2]); dot(x + 1, 46.2, GOLD[2]);
      poly([[x - 4, 54], [x + 3, 54], [x + 5 * s + 1, 58], [x + 7 * s, 57], [x + 6 * s, 61], [x - 4 * s, 61], [x - 4 * s, 57]], red);
      line([[x - 3.4, 59.6], [x + 3.4, 59.6]], "#2c2a3a", 2);
      line([[x - 2, 55.2], [x + 2, 55.2]], GOLD[2], 1);
      // 房
      const px = x + 5 * s, py = 56 - hop;
      ell(px, py, 3.3, 3.3, ["#0c0a16", "#1c1828", "#2c2a3a", "#4c4a60", "#7a7890"]);
      for (let i = 0; i < 14; i++) {
        const a = i * TAU / 14;
        line([[px + Math.cos(a) * 1.6, py + Math.sin(a) * 1.6], [px + Math.cos(a) * 3.8, py + Math.sin(a) * 3.8]], i % 2 ? "#1c1828" : "#585670", 1);
      }
      dot(px - 1, py - 1, "#c9ccd8");
    }
    for (const s of [-1, 1]) {
      poly([[34 + s * 7, 16], [34 + s * 13, 17], [34 + s * 23, 32 + sw * s], [34 + s * 17, 36 + sw * s], [34 + s * 9, 26]], white);
      line([[34 + s * 12, 20], [34 + s * 19, 32 + sw * s]], WHT[1], 2);
      line([[34 + s * 10, 23], [34 + s * 16, 33 + sw * s]], WHT[2], 1);
      line([[34 + s * 17, 35 + sw * s], [34 + s * 22.6, 31.6 + sw * s]], GOLD[2], 2);
      ell(34 + s * 20, 35.4 + sw * s, 2.4, 2.4, skin);
    }
    // ひだスカート
    const hem = [];
    for (let i = 16; i >= 0; i--) hem.push([13 + i * 2.625 + sw, 43 + (i % 2 ? 2 : 0) + Math.sin(t * 2 + i * 0.4)]);
    poly([[26, 29], [42, 29]].concat(hem), (v, x, y) => {
      const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
      const u = (lx - 34 - sw * (ly - 29) / 14) / (8 + (ly - 29) * 0.95);
      const q = ((u + 1) * 15 + Math.sin(t * 2) * 0.6) % 1;
      let s = 0.72 - u * 0.24;
      if (q < 0.16) s -= 0.5; else if (q < 0.38) s -= 0.16; else if (q < 0.72) s += 0.22;
      if (ly < 32) s -= 0.15;
      return white(s, x, y);
    });
    // 胴衣
    poly([[25, 15], [43, 15], [42, 29], [26, 29]], white, undefined, "h");
    for (const s of [-1, 1]) {
      poly([[34 + s * 2, 15], [34 + s * 10, 15], [34 + s * 9, 29], [34 + s * 3, 29], [34 + s * 5, 22]], navy);
      line([[34 + s * 2.2, 16], [34 + s * 5.2, 22], [34 + s * 3.2, 28]], GOLD[2], 3);
      line([[34 + s * 3.4, 16], [34 + s * 6.4, 22], [34 + s * 4.4, 28]], GOLD[0], 1);
      // 金糸の渦刺繍
      for (let i = 0; i < 16; i++) { const a = i * 0.55, r = 0.4 + i * 0.13; dot(34 + s * (7.4 + Math.cos(a) * r), 19.6 + Math.sin(a) * r, i % 3 ? GOLD[2] : GOLD[3]); }
      for (let i = 0; i < 5; i++) dot(34 + s * (4.2 + i), 27.2 - i * 0.25, i % 2 ? GOLD[1] : GOLD[3]);
      for (let i = 0; i < 3; i++) dot(34 + s * 8.6, 23 + i * 1.6, GOLD[1]);
    }
    for (let y = 17.6; y < 28; y += 2.6) ell(34, y, 0.85, 0.85, GOLD, 0);
    box(26, 28, 16, 3.2, M(RED.slice(1), "weave", 0.2), undefined, "h");
    line([[27, 29.6], [41, 29.6]], GOLD[2], 1);
    for (let x = 28; x < 41; x += 2) dot(x, 29.6, GOLD[3]);
    // 帽子
    poly([[27, 14], [28, 7], [31, 5], [37, 5], [40, 7], [41, 14], [34, 13]], felt, undefined, "h");
    line([[29, 12], [39, 12]], "#500a16", 2); line([[28.6, 10.8], [39.4, 10.8]], GOLD[2], 1);
    ell(34, 8.6, 1.2, 1.2, GOLD);
    const tx = 42 + sw * 1.5;
    seg(37, 6, 43, 8, 0.8, "#2c2a3a");
    seg(43, 8, tx + 1, 18, 1.8, ["#0c0a16", "#1c1828", "#2c2a3a", "#4c4a60"], undefined, 2.3);
    for (let i = -1; i <= 1; i++) line([[43 + i * 0.4, 12], [tx + 1 + i * 1.3, 19.6]], "#4c4a60", 1);
    box(tx - 0.6, 11.4, 3.6, 1.4, GOLD[2], 0);
    if (f % 16 < 6) star(27, 19, f % 16 < 3 ? 1.6 : 2.6, "#fff09a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return fustanella_hi;
}
]);
