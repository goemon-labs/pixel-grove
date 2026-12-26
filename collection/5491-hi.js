window.pixelBatch("5491-hi",[
function(){
const honeypot_ant_hi = (() => {
  // 蜜つぼアリ　12fps・48コマ
  const S = 74, OX = 4, OY = 3, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const soil = M("hijj", "crumb"), pebble = M("ijk", "stone", 0.5), legM = M("hij", "soft", 0.9), antB = M("hijk", "soft", 1), antH = M("hijkl", "soft", 1);
  const honey = M("5678op", "soft", 0.7), drop = M("78op", "soft", 1), anten = M("ij", "soft"), anten2 = M("jk", "soft");
  function ceiling() {
    poly([[4, 3], [64, 3], [64, 9], [58, 13], [50, 10], [42, 14], [33, 11], [24, 14], [15, 11], [8, 15], [4, 10]], soil, false, 2.6);
    for (let i = 0; i < 20; i++) {
      const x = 7 + (i * 17) % 55, y = 4.6 + (i * 5) % 6;
      ell(x, y, 1 + h2(i, 3), 0.8 + h2(3, i) * 0.6, i % 3 ? pebble : M("hi", "stone"), true);
    }
    path([[12, 4], [14, 8], [13, 11]], C("j"), 1, true); path([[45, 5], [47, 9], [50, 9]], C("h"), 1, true);
  }
  const leg = (a, b, c, d, e, q) => { cap(a, b, c, d, 1.5, 1.3, legM); cap(c, d, e, q, 1.3, 0.8, legM); dot(c, d, 1.2, C("j")); };
  function gaster(cx) {
    ell(cx, 37, 18, 18, (x, y, X, Y, v) => {
      const nx = (x - cx) / 18, ny = (y - 37) / 18, r = Math.hypot(nx, ny);
      let k = v * 0.7 + 0.1 + Math.max(0, nx * 0.5 + ny * 0.7) * 0.4 * r;
      if (r > 0.9) k += ny + nx > 0 ? 0.12 : -0.12;
      return pick(honey, k + (vn(X * 0.08, Y * 0.08) - 0.5) * 0.14, X, Y);
    });
    for (const [y, w] of [[29, 13], [38, 17], [47, 13]]) {
      for (let x = -w; x <= w; x += 0.4) {
        const yy = y + 3 * (1 - x * x / (w * w));
        const th = 0.5 + 0.9 * (1 - Math.abs(x) / w);
        for (let k = 0; k < th * 2; k++) dot(cx + x, yy + k * 0.45, 0.35, C(k === 0 ? "h" : "i"), true);
        dot(cx + x, yy + th + 0.45, 0.3, C("j"), true);
      }
    }
    ell(cx - 7, 27, 4.2, 3, M("pW", "flat"), true);
    ell(cx - 9, 33, 1.3, 1.6, C("W"), true); dot(cx - 9.4, 37, 0.7, C("p"), true);
    ell(cx + 8, 47, 3.4, 2, M("8o", "flat"), true);
    path([[cx + 4, 52.4], [cx + 11, 48.6], [cx + 14.6, 42]], C("p"), 2, true);
  }
  function hanger(sw) {
    cap(30 + sw, 22, 24 + sw, 26, 4, 3.6, antB);
    part(() => {
      ell(19 + sw, 30, 7.5, 7, antH);
      eye(16 + sw, 28, false);
      ell(18.4 + sw, 33, 1.6, 1, M("Vx", "soft"));
      path([[13.4 + sw, 33.4], [14.6 + sw, 35.6], [16.6 + sw, 36]], C("h"), 2);
    });
    cap(17 + sw, 25, 8, 22, 0.8, 0.65, anten);
  }
  function friend(lean, shut) {
    const ox = lean;
    leg(19 - ox, 51, 27, 53, 30, 61);
    leg(15 - ox, 52, 15, 57, 20, 61);
    leg(12 - ox, 52, 6, 55, 7, 61);
    part(() => {
      ell(9 - ox, 51, 5.5, 6.5, antB);
      for (let k = 0; k < 3; k++) path([[5 - ox, 48 + k * 3], [9 - ox, 49.4 + k * 3], [13.4 - ox, 48 + k * 3]], C("h"), 1, true);
    });
    part(() => cap(14 - ox, 50, 19 - ox, 47, 3, 3, antB));
    part(() => {
      ell(22 - ox, 43 + lean, 6.5, 6, antH);
      eye(22 - ox, 40 + lean, shut);
      path([[24.6 - ox, 46.6 + lean], [26.6 - ox, 46 + lean]], C("h"), 2);
      ell(21 - ox, 45.4 + lean, 1.4, 0.9, M("Vx", "soft"));
    });
    cap(21 - ox, 38 + lean, 17 - ox, 34 + lean, 0.8, 0.55, anten2);
    cap(27 - ox, 41 + lean, 30 - ox, 35 + lean, 0.8, 0.75, anten2);
    cap(30 - ox, 35 + lean, 25, 33, 0.7, 0.55, anten2);
  }
  function scene(f, ph) {
    const sw = Math.round(1.5 * Math.sin(ph));
    const touch = (f + 12) % 24 < 14;
    const lean = touch ? 0 : 2;
    L("ceil", ceiling);
    L("legs" + sw, () => {
      leg(28 + sw, 22, 17, 19, 16, 12);
      leg(31 + sw, 23, 32, 15, 30, 11);
      leg(34 + sw, 23, 50, 18, 54, 12);
      leg(33 + sw, 25, 58, 25, 60, 13);
    });
    const gx = 42 + Math.round(sw * 1.5);
    L("gaster" + sw, () => gaster(gx));
    L("hanger" + sw, () => hanger(sw));
    path([[8, 22], [6.4, 26], [6, 31 + lean]], C("j"), 2);
    const shut = f % 48 > 44;
    L("friend" + lean + shut, () => friend(lean, shut));
    if (touch) {
      L("drop", () => { ell(20, 37, 2.7, 3.1, drop); ell(19, 35.8, 0.8, 0.9, C("W")); dot(21, 38.6, 0.45, C("p")); });
      sparkle(29, 46, f % 6 < 3 ? 3 : 2, "o", "W");
      glint(13, 40, C("o"), 2); glint(11.6, 38.6, C("n"), 1);
    }
    const d = f % 24;
    if (d < 14) {
      const y = 56 + d * 0.5;
      glint(44.5 + sw, y + 1.4, C("n"), 3); glint(44.5 + sw, y + 1.4, C("o"), 2); glint(44.5 + sw, y + 0.4, C("o"), 1); glint(44 + sw, y + 1, C("W"), 0);
    }
    sparkle(55, 30, (f + 8) % 24 < 8 ? 2 : 1, "p", "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return honeypot_ant_hi;
},
function(){
const silkie_chicken_hi = (() => {
  // ふわ毛の烏骨鶏　12fps・48コマ
  const S = 72, OX = 1, OY = 1, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const fluff = M("OPvWW", "down"), fluff2 = M("NOPvW", "down"), white = M("PvWW", "down"), legM = M("L0M", "scale", 0.6), pants = M("NOP", "down"), pants2 = M("OPW", "down");
  const face = M("9FF0G", "stone", 0.8), ear = M("YZJ", "soft", 1), beak = M("stu", "wood", 0.8), wattle = M("QRS", "stone", 0.6);
  // ふわふわの毛玉（外周に細い毛先を出す）
  function puff(x, y, r, m) {
    const mm = m || fluff;
    area(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (px0, py0, X, Y) => {
      const dx = px0 - x, dy = py0 - y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const edge = r + (vn(a * r * 1.3 + x, x + y) - 0.5) * 1.8;
      if (d >= edge) return 0;
      const q = Math.min(1, d / (r + 0.6));
      return pick(mm, lt(dx / (r + 0.6), dy / (r + 0.6), Math.sqrt(1 - q * q)) + 0.06, X, Y);
    });
  }
  function wisps(cx, cy, rx, ry, n, seed) {
    for (let i = 0; i < n; i++) {
      const x = cx - rx + h2(i, seed) * rx * 2, y = cy - ry + h2(seed, i) * ry * 2;
      path([[x, y], [x + 1.2, y + 0.5], [x + 2, y + 1.6]], C(y > cy ? "N" : "O"), 1, true);
    }
  }
  function foot(x, a, m) {
    const lift = Math.max(0, a) * 4, fx = x - a * 3;
    cap(x, 49, fx, 58 - lift, 2, 1.6, legM);
    cap(fx, 59.6 - lift, fx - 5, 62 - lift, 1, 0.45, legM);
    cap(fx, 59.6 - lift, fx + 2.4, 62 - lift, 1, 0.45, legM);
    cap(fx, 59 - lift, fx - 1.4, 62.4 - lift, 1, 0.45, legM);
    part(() => puff(fx + 1, 56 - lift, 3.9, m));
  }
  function tail(fl) {
    puff(54, 27 + fl, 7);
    puff(58, 33, 6);
    puff(52, 34, 7);
    for (let i = 0; i < 4; i++) {
      cap(55, 30 + i * 3, 63, 22 + i * 7 + fl, 2.4, 0.4, fluff);
      path([[56, 30 + i * 3], [62.4, 22.6 + i * 7 + fl]], C("O"), 1, true);
    }
    wisps(54, 31, 8, 8, 16, 3);
  }
  function body(fl) {
    ell(37, 40, 19, 13, fluff2);
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * TAU;
      puff(37 + Math.cos(a) * 17, 40 + Math.sin(a) * 11.5 + (i % 2 ? fl * 0.6 : 0), 4.2, fluff2);
    }
    ell(36, 39, 15, 10, white);
    for (let i = 0; i < 9; i++) puff(27 + (i * 11) % 22, 34 + (i * 7) % 12, 3, white);
    wisps(36, 40, 16, 10, 46, 9);
  }
  function neck(hx, hy) {
    cap(28, 37, hx + 3, hy + 4, 8, 7, fluff);
    puff(hx + 9, hy + 10, 5); puff(hx - 1, hy + 11, 4.5);
    puff(hx + 1, hy, 10);
    puff(hx + 9, hy + 2, 5);
    wisps(hx + 5, hy + 6, 7, 8, 18, 21);
  }
  function head(hx, hy) {
    part(() => {
      ell(hx - 3, hy + 1, 6.5, 6, face);
      ell(hx + 2, hy + 3, 2.6, 2.6, ear); dot(hx + 1.2, hy + 2.2, 0.6, C("W"));
      ell(hx - 2.7, hy - 0.6, 2.1, 2.1, M("GHI", "flat"));
      ell(hx - 2.9, hy - 0.5, 1.5, 1.7, C("K"));
      dot(hx - 3.6, hy - 1.3, 0.65, C("W")); dot(hx - 2.2, hy + 0.3, 0.3, C("J"));
    });
    part(() => {
      poly([[hx - 8, hy], [hx - 15, hy + 3], [hx - 8, hy + 5]], beak, false, 1.2);
      path([[hx - 14, hy + 3], [hx - 9, hy + 2.8]], C("j"), 2);
      dot(hx - 9.6, hy + 1.2, 0.35, C("i"));
      ell(hx - 7, hy + 8, 2.4, 3, wattle);
      dot(hx - 7.8, hy + 6.8, 0.55, C("S"));
    });
  }
  function crest(hx, hy, fl) {
    puff(hx + 1, hy - 9 + fl, 5.5);
    puff(hx - 4, hy - 8, 4);
    puff(hx + 6, hy - 7, 4);
    path([[hx - 1, hy - 12 + fl], [hx + 1, hy - 11 + fl], [hx + 3, hy - 9 + fl]], C("O"), 1, true);
    path([[hx - 5, hy - 9], [hx - 3, hy - 6.6]], C("O"), 1, true);
  }
  function scene(f, ph) {
    const step = Math.sin(ph * 4);
    const bob = Math.round(Math.abs(Math.cos(ph * 4)));
    const nod = Math.round(2 * Math.sin(ph * 4));
    const fl = Math.round(Math.sin(ph * 8));
    const k = f % 12;
    L("footB" + k, () => foot(40, -step, pants));
    L("tail" + fl, () => tail(fl), 0, bob);
    L("body" + fl, () => body(fl), 0, bob);
    L("footF" + k, () => foot(30, step, pants2));
    const hx = 21 - nod, hy = 22;
    L("neck" + nod, () => neck(hx, hy), 0, bob);
    L("head", () => head(21, 22), -nod, bob);
    L("crest" + fl, () => crest(21, 22, fl), -nod, bob);
    for (let k2 = 0; k2 < 3; k2++) {
      const q = (f + k2 * 16) % 48;
      const x = 48 + k2 * 4 + Math.round(2 * Math.sin(q * 0.3)), y = 6 + q * 0.45;
      fleck(x, y, x + 2.4, y + 1.4, C("O"), 2);
      for (let j = 0; j < 3; j++) { fleck(x + 0.4 + j * 0.7, y + 0.3 + j * 0.4, x + 0.6 + j * 0.7, y - 0.8 + j * 0.4, C("P")); fleck(x + 0.4 + j * 0.7, y + 0.3 + j * 0.4, x - 0.2 + j * 0.7, y + 1.5 + j * 0.4, C("N")); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return silkie_chicken_hi;
},
function(){
const adobo_chicken_hi = (() => {
  // 鶏の酢じょうゆ煮アドボ　12fps・48コマ
  const S = 74, OX = 3, OY = 3, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const iron = M("MLL009", "stone", 0.5), rim = M("LMNO", "metal", 0.8), handle = M("0LMN", "metal", 0.6), sauce = M("hhij", "soft", 0.8), meatM = M("hijk", "food", 1.2);
  const bone = M("tuv", "soft"), eggW = M("klttu", "soft"), eggI = M("tuvW", "soft"), yolk = M("78o", "crumb"), bay = M("BCD", "soft", 0.5), bay2 = M("ABCD", "soft", 0.5);
  const rice = M("OPvW", "soft"), dish = M("IHGF", "soft", 0.6), bubble = M("jkl", "soft", 1), small = M("k", "soft");
  function pot() {
    cap(5, 33, 9, 33, 2.6, 2.6, handle);
    cap(56, 33, 61, 33, 2.6, 2.6, handle);
    part(() => {
      poly([[7, 33], [58, 33], [54, 47], [46, 55], [20, 55], [11, 47]], iron, false, 3);
      ell(32.5, 33, 26, 12, rim);
      ell(32.5, 34, 23.4, 10.2, M("90", "flat"));
      ell(32.5, 35, 22, 9, sauce);
      path([[13, 45], [17, 49], [22, 51]], C("N"), 2);
      for (let i = 0; i < 5; i++) dot(17 + i * 8, 50 - Math.abs(i - 2), 0.8, C("M"), true);
      path([[12, 39], [18, 42.4], [28, 44]], C("k"), 1, true);
      path([[44, 43], [52, 39.6]], C("j"), 1, true);
    });
  }
  function meat(x, y, rx, ry, seed) {
    ell(x, y, rx, ry, (px0, py0, X, Y, v) => pick(meatM, v + (vn(X * 0.13 + seed, Y * 0.13) - 0.5) * 0.28, X, Y));
    path([[x - rx * 0.62, y - ry * 0.2], [x - rx * 0.3, y - ry * 0.6], [x + rx * 0.1, y - ry * 0.68]], C("8"), 2, true);
    dot(x - rx * 0.4, y - ry * 0.45, 0.7, C("v"), true);
    dot(x + rx * 0.3, y - ry * 0.35, 0.35, C("p"), true);
    path([[x, y + 1], [x + rx * 0.3, y], [x + rx * 0.6, y - 1.4]], C("h"), 1, true);
    path([[x - rx * 0.5, y + ry * 0.4], [x - rx * 0.1, y + ry * 0.3]], C("h"), 1, true);
    for (let i = 0; i < 9; i++) dot(x - rx * 0.6 + h2(i, seed) * rx * 1.2, y - ry * 0.4 + h2(seed, i) * ry * 0.9, 0.28, C(i % 2 ? "h" : "l"), true);
  }
  function drumbone() {
    cap(44, 29, 52, 23, 2, 1.6, bone);
    ell(51.4, 21.8, 1.9, 1.9, eggI); ell(53.4, 23.6, 1.9, 1.9, eggI);
  }
  function egg(x, y) {
    ell(x, y, 7, 5.5, eggW);
    ell(x, y, 5.6, 4.1, eggI);
    part(() => { ell(x + 0.5, y, 2.9, 2.5, yolk); dot(x - 0.4, y - 0.9, 0.7, C("p")); });
    dot(x - 3.6, y - 2.2, 0.6, C("W"));
  }
  function leaf(pts, mid, m) {
    poly(pts, m, false, 1);
    path(mid, C("A"), 1);
    const [a, b] = mid;
    for (let k = 1; k < 4; k++) {
      const x = a[0] + (b[0] - a[0]) * k / 4, y = a[1] + (b[1] - a[1]) * k / 4;
      stroke(x, y, x + 1, y - 2, C("D"), 1, true); stroke(x, y, x + 2.4, y - 0.2, C("B"), 1, true);
    }
  }
  function riceBowl() {
    ell(50, 51, 10, 7, rice);
    for (let i = 0; i < 46; i++) {
      const x = 42 + h2(i, 5) * 16, y = 45 + h2(5, i) * 8;
      cap(x, y, x + (i % 2 ? 1 : -1), y + 0.5, 0.65, 0.65, i % 3 ? rice : M("vW", "flat"), true);
    }
    part(() => {
      poly([[38, 52], [62, 52], [58, 60], [54, 62], [46, 62], [42, 60]], dish, false, 2);
      rect(38, 52, 25, 2, M("IJJ", "soft", 0.8));
      for (let x = 43; x < 58; x += 4) { path([[x, 57], [x + 1.6, 55.6], [x + 3.2, 57]], C("v"), 1, true); dot(x + 1.6, 58.4, 0.5, C("J")); }
    });
  }
  const meats = [[22, 30, 9, 7, 0], [40, 28, 9, 6.5, 2], [17, 37, 7, 4.5, 3], [46, 37, 9, 5, 4]];
  function scene(f, ph) {
    L("pot", pot);
    const bobm = (k) => Math.round(Math.sin(ph * 2 + k) * 0.7);
    const putMeat = i => { const [x, y, rx, ry, k] = meats[i]; L("meat" + i, () => meat(x, y, rx, ry, i * 7 + 1), 0, bobm(k)); };
    putMeat(0);
    putMeat(1);
    L("bone", drumbone);
    L("egg", () => egg(32, 36), 0, bobm(1));
    putMeat(2);
    putMeat(3);
    L("leaf1", () => leaf([[22, 40], [25, 36.6], [28, 35], [34, 34], [31.6, 37.6], [28, 39.4]], [[23, 40], [33, 35]], bay));
    L("leaf2", () => leaf([[36, 23], [38.6, 20], [41, 18], [47, 18], [44.6, 21.4], [42, 23]], [[37, 23], [46, 19]], bay2));
    [[25, 42], [38, 42], [13, 32], [53, 33], [31, 27]].forEach(([x, y], i) => {
      const q = (f + i * 7) % 16;
      if (q < 6) L("bs" + i, () => { ell(x, y, 1.5, 1.5, bubble); dot(x - 0.6, y - 0.6, 0.45, C("8")); });
      else if (q < 10) L("bb" + i, () => { ell(x, y, 2.5, 2.5, bubble); ell(x + 0.3, y + 0.3, 1.5, 1.5, sauce); dot(x - 1, y - 1, 0.7, C("v")); });
      else if (q < 12) { glint(x - 3, y - 1, C("k"), 1); glint(x + 3, y - 1, C("k"), 1); glint(x, y - 3, C("l"), 1); }
    });
    L("rice", riceBowl);
    steam(20, 22, 14, f, 3);
    steam(33, 19, 13, f, 19);
    steam(57, 46, 14, f, 37);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return adobo_chicken_hi;
},
function(){
const asado_grill_hi = (() => {
  // 炭火の大串焼きアサード　12fps・48コマ
  const S = 74, OX = 3, OY = 3, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const iron = M("LMNO", "metal", 0.9), meatB = M("kjjiih", "food", 0.5), meatM = M("hijk", "food", 1), meatL = M("hijkl", "food", 1), meatS = M("ijk", "food", 1);
  const bone = M("stuv", "soft"), knob = M("tuvW", "soft"), log = M("hij", "wood"), cut = M("kl", "soft"), bolt = M("MNOP", "metal", 1);
  function skewer() {
    cap(34, 5, 34, 61, 2, 2, iron);
    cap(8, 14, 60, 14, 1.8, 1.8, iron);
    cap(10, 40, 58, 40, 1.8, 1.8, iron);
    part(() => { ell(34, 5, 2.4, 2.4, iron); });
  }
  function meat() {
    poly([[13, 12], [24, 9], [35, 11], [47, 9], [56, 13], [53, 26], [56, 39], [45, 44], [33, 41], [21, 45], [12, 39], [15, 25]], (x, y, X, Y, v) => pick(meatM, v - 0.12 + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.36, X, Y), false, 3.4);
    ell(22, 22, 8, 8, meatM, true); ell(45, 20, 9, 7, meatL, true);
    ell(24, 36, 10, 7, meatS, true); ell(46, 35, 8, 8, meatM, true);
    for (const [x, y, w] of [[18, 17, 10], [40, 15, 11], [20, 33, 9], [41, 32, 12], [24, 26, 8], [42, 24, 9]]) {
      path([[x, y + 3], [x + w * 0.5, y + 1], [x + w, y - 1]], C("h"), 2, true);
      path([[x + 0.6, y + 4], [x + w * 0.5, y + 2.2], [x + w, y + 0.2]], C("k"), 1, true);
    }
    for (let i = 0; i < 4; i++) {
      const y = 15 + i * 7, l = 15 + (i % 2) * 3, r = 54 - ((i + 1) % 2) * 3;
      part(() => {
        cap(l, y + 4, 34, y + 1, 1.6, 1.6, bone);
        cap(34, y + 1, r, y + 2, 1.6, 1.6, bone);
        const ex = i % 2 ? r : l, ey = i % 2 ? y + 2 : y + 4;
        ell(ex, ey - 1, 1.8, 1.8, knob); ell(ex, ey + 1.2, 1.8, 1.8, knob);
        path([[l + 2, y + 3.4], [34, y + 0.4], [r - 2, y + 1.2]], C("v"), 1, true);
      });
    }
    ell(34, 12, 5, 2, M("bcd", "food"), true);
    ell(20, 29, 4, 2, M("567", "food"), true);
    ell(46, 28, 5, 2, M("567", "food"), true);
    for (let i = 0; i < 26; i++) {
      const x = 15 + h2(i, 41) * 39, y = 12 + h2(41, i) * 30;
      dot(x, y, 0.3, C(i % 3 ? "h" : "t"), true);
    }
  }
  function bolts() {
    for (const [x, y] of [[13, 14], [55, 14], [13, 40], [55, 40]]) {
      part(() => { ell(x, y, 2.5, 2.5, bolt); dot(x, y, 0.7, C("L")); dot(x - 0.9, y - 0.9, 0.45, C("W")); });
    }
  }
  function logs() {
    for (const [a, b] of [[8, 30], [60, 38]]) {
      cap(a, 60, b, 56, 3.2, 3, log);
      for (const d of [-1.4, 0.2, 1.6]) path([[a, 60 + d], [(a + b) / 2, 58 + d + 0.4], [b, 56 + d]], C("h"), 1, true);
      part(() => {
        ell(a, 60, 2.3, 2.7, cut);
        ell(a, 60, 1.4, 1.7, M("j", "flat")); ell(a, 60, 0.7, 0.9, cut);
      });
    }
  }
  function flame(x, hh, w, sw) {
    const tongue = (s, hk, c1, c2, ox) => {
      poly([[x - w * s, 59], [x - w * s * 1.05 + ox, 59 - hh * hk * 0.38], [x - w * s * 0.35, 59 - hh * hk * 0.55], [x + sw * s, 59 - hh * hk], [x + w * s * 0.35, 59 - hh * hk * 0.5], [x + w * s * 0.9 + ox, 59 - hh * hk * 0.62], [x + w * s, 59]],
        (px0, py0, X, Y) => mix(c1, c2, Math.max(0, Math.min(1, Math.floor((py0 - (59 - hh * hk)) / hh * 7 + (B4[(Y & 3) * 4 + (X & 3)] / 16)) / 6))), false, 0);
    };
    tongue(1, 1, C("b"), C("d"), -0.8);
    tongue(0.74, 0.78, C("6"), C("7"), 0.6);
    tongue(0.46, 0.52, C("o"), C("p"), 0);
    tongue(0.22, 0.28, C("p"), C("v"), 0);
  }
  function coals(phase) {
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 5, y = 60 - (i % 2);
      const hot = (phase + i * 2) % 4;
      const m = hot === 0 ? M("678p", "crumb", 0.8) : hot === 1 ? M("cde7", "crumb", 0.8) : M("abcd", "crumb");
      poly([[x - 3.4, y + 0.4], [x - 1.8, y - 2.4], [x + 1.6, y - 2.6], [x + 3.4, y - 0.4], [x + 2, y + 2.4], [x - 1.8, y + 2.4]], m, false, 1.6);
      path([[x - 2, y], [x, y - 0.8], [x + 1, y + 1]], C(hot < 2 ? "p" : "7"), 1, true);
    }
  }
  function scene(f, ph) {
    const burst = f % 24 >= 6 && f % 24 < 16 ? Math.sin((f % 24 - 6) / 10 * Math.PI) : 0;
    L("skewer", skewer);
    L("meat", meat);
    for (let i = 0; i < 14; i++) {
      const x = 16 + (i * 13) % 37, y = 13 + (i * 11) % 29;
      if ((f + i * 5) % 24 < 8) glint(x, y, C("v"), (f + i * 5) % 24 > 2 && (f + i * 5) % 24 < 5 ? 1 : 0);
    }
    L("bolts", bolts);
    L("logs", logs);
    [[19, 12, 14, 6, 0], [34, 10, 8, 7, 2], [50, 12, 17, 6, 4]].forEach(([x, h, amp, w, k], i) => {
      const sw = Math.round(2 * Math.sin(ph * 6 + k));
      const hh = h + Math.round(burst * amp) + Math.round(2 * Math.sin(ph * 4 + k * 2));
      L("fl" + i + "_" + hh + "_" + sw, () => flame(x, hh, w, sw));
    });
    const phase = Math.floor(f / 3) % 4;
    L("coals" + phase, () => coals(phase));
    [[21, 45], [44, 44], [30, 43]].forEach(([x, y], i) => {
      const q = (f + i * 5) % 16;
      if (q < 11) {
        const yy = y + q * q * 0.11;
        glint(x, yy + 1.2, C("n"), 3); glint(x, yy + 1.2, C("o"), 2); glint(x, yy + 0.2, C("8"), 1); glint(x - 0.3, yy + 0.8, C("W"), 0);
      }
    });
    for (let k = 0; k < 5; k++) {
      const q = (f + k * 10) % 24;
      const x = 5 + k * 14 + Math.round(Math.sin(q * 0.5) * 2), y = 52 - q * 1.5;
      glint(x, y, C(k % 2 ? "7" : "d"), q < 12 ? 2 : 1); glint(x, y, C("p"), q < 8 ? 1 : 0);
    }
    if (burst > 0.7) sparkle(58, 30, 2, "7", "p");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return asado_grill_hi;
},
function(){
const shepherds_pie_hi = (() => {
  // 羊飼いのポテトパイ　12fps・48コマ
  const S = 76, OX = 4, OY = 5, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const dishH = M("bcde", "soft", 1), dishB = M("edcbba", "soft", 1), inner = M("aab", "soft"), mash = M("lopuu", "crumb"), crust = M("kkl8", "crumb"), meat = M("hij", "crumb", 0.6);
  const spoonM = M("MNOPW", "metal", 0.8), spud = M("lopu", "soft", 0.6);
  const bits = ["k", "i", "7", "D", "j"];
  function handles() {
    cap(4, 42, 10, 42, 2.8, 2.8, dishH);
    cap(54, 42, 61, 42, 2.8, 2.8, dishH);
  }
  function dish() {
    poly([[6, 41], [58, 41], [54, 54], [44, 60], [20, 60], [10, 54]], dishB, false, 3);
    ell(32, 41, 27, 14, dishH);
    ell(32, 41, 24.4, 11.8, inner);
    path([[13, 55.4], [22, 58], [42, 58], [51, 55]], C("x"), 2, true);
    path([[10, 46], [13, 52.6]], C("x"), 2, true); dot(14.4, 54.6, 0.6, C("W"), true);
    path([[7, 38], [12, 32.6], [22, 28.4]], C("x"), 1, true);
  }
  function top() {
    area(8, 29, 56, 53, (x, y, X, Y) => {
      const nx = (x - 32) / 23, ny = (y - 40) / 11, r = nx * nx + ny * ny;
      if (r >= 1) return 0;
      const w = ((y + 2.2 * Math.sin(x * 0.55) + 60) % 6) / 6;
      const v = 0.6 + Math.sin(w * TAU) * 0.3 - nx * 0.08 - ny * 0.1 + (r > 0.82 ? (ny + nx > 0 ? -0.18 : 0.1) : 0);
      if (w < 0.13) return pick(crust, v + 0.2, X, Y);
      return pick(mash, v, X, Y);
    });
    for (const [x, y, rx, ry] of [[21, 36, 5, 3], [30, 47, 5, 2.4], [29, 33, 3, 1.6], [45, 34, 3, 1.6], [16, 43, 2.4, 1.4]]) {
      ell(x, y, rx, ry, (px0, py0, X, Y) => {
        const d = Math.hypot((px0 - x) / rx, (py0 - y) / ry) + (vn(X * 0.3, Y * 0.3) - 0.5) * 0.7;
        return d < 0.95 ? pick(crust, 0.8 - (1 - d) * 0.45, X, Y) : 0;
      }, true);
    }
    for (let i = 0; i < 16; i++) {
      const x = 14 + h2(i, 9) * 36, y = 32 + h2(9, i) * 17;
      dot(x, y, 0.3, C(i % 4 === 0 ? "B" : "v"), true);
    }
  }
  function mince() {
    ell(43, 42, 10, 7, M("kl8", "crumb"));
    ell(43, 43, 8.5, 5.5, meat);
    for (let i = 0; i < 16; i++) {
      const x = 37 + (i * 5) % 12 + (i % 3) * 0.3, y = 39.4 + (i * 3) % 7;
      ell(x, y, 1.1, 0.9, M(bits[i % 5] === "D" ? "CDE" : bits[i % 5] === "7" ? "67" : bits[i % 5], "soft", 1), true);
    }
    path([[35, 40], [39, 37.2], [46, 37], [51, 40]], C("p"), 1, true);
  }
  function spoon(sx, sy) {
    cap(sx + 4, sy - 1, sx + 16, sy - 13, 1.6, 2.2, spoonM);
    stroke(sx + 5.4, sy - 3, sx + 15, sy - 12.6, C("W"), 1, true);
    part(() => { ell(sx, sy + 2, 8, 4.5, spoonM); path([[sx - 6, sy + 4], [sx, sy + 5.6], [sx + 6, sy + 3.6]], C("W"), 1, true); });
  }
  function load(sx, sy) {
    ell(sx, sy + 1, 7, 4, meat);
    ell(sx - 3.4, sy + 2, 1.3, 1, M("67", "soft", 1)); ell(sx + 2.8, sy + 1, 1.3, 1, M("CDE", "soft", 1)); ell(sx, sy + 3.4, 1.2, 0.8, M("kl", "soft"));
    part(() => {
      ell(sx - 1, sy - 2, 7, 3.6, spud);
      path([[sx - 6, sy - 2], [sx - 3, sy - 4], [sx + 1, sy - 3], [sx + 4, sy - 4]], C("n"), 2, true);
      path([[sx - 5, sy - 3.6], [sx - 2, sy - 5], [sx + 1, sy - 4.6]], C("v"), 1, true);
    });
  }
  function scene(f, ph) {
    const t = f % 48;
    const lift = t < 10 ? 0 : t < 22 ? (t - 10) / 12 : t < 36 ? 1 : 1 - (t - 36) / 12;
    const scooped = t >= 10 && t < 46;
    L("handles", handles);
    L("dish", dish);
    L("top", top);
    if (scooped) L("mince", mince);
    const sx = 43 + lift * 4, sy = 40 - lift * 18;
    L("spoon", () => spoon(30, 40), sx - 30, sy - 40);
    if (scooped) {
      L("load", () => load(30, 40), sx - 30, sy - 40);
      steam(43, 37, 16, f, 7);
      if (lift > 0.5) steam(sx - 2, sy - 7, 8, f, 29);
    } else {
      sparkle(16, 34, 2, "o", "W");
    }
    steam(19, 27, 16, f, 0);
    steam(32, 25, 17, f, 15);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return shepherds_pie_hi;
},
function(){
const spanakopita_hi = (() => {
  // 青菜の薄皮パイ　12fps・48コマ
  const S = 76, OX = 3, OY = 4, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const top = M("nnooppp", "soft", 0.4), back = M("8op", "crumb"), side = M("nkk8", "soft"), leafD = M("AB", "soft"), leafM = M("BC", "soft"), leafL = M("CD", "soft", 0.5), cheese = M("PvW", "crumb"), toast = M("kl8", "crumb"), toast2 = M("kl", "crumb"), pastry = M("nopp", "soft");
  const A = [5, 37], Bp = [37, 17], Cp = [61, 38];
  function rear() {
    poly([[34, 27], [55, 10], [63, 30]], back, false, 2.4);
    poly([[34, 27], [63, 30], [62, 38], [36, 34]], (x, y, X, Y, v) => {
      const l = ((y + Math.sin(x * 0.5) * 0.7) % 2.4 + 2.4) % 2.4;
      return pick(side, l < 0.7 ? 0.14 : l < 1.5 ? v + 0.14 : v - 0.1, X, Y);
    }, false, 1.6);
    path([[40, 25], [54, 14]], C("p"), 2, true); path([[45, 27], [58, 22]], C("n"), 2, true);
    path([[42, 26], [56, 17]], C("n"), 1, true); path([[50, 27], [60, 27]], C("v"), 1, true);
  }
  function cross() {
    poly([A, Cp, [59, 55], [9, 57]], (x, y, X, Y, v) => {
      const yy = y - (x - 5) * 0.02 + 1.2 * Math.sin(x * 0.35) + (vn(X * 0.2, Y * 0.2) - 0.5) * 0.9;
      const layer = (k) => pick(pastry, k + (v - 0.6) * 0.5, X, Y);
      if (yy < 40) return layer(0.62);
      if (yy > 53) { const l = (yy - 53) % 1.5; return layer(l < 0.5 ? 0.14 : l < 1 ? 0.7 : 0.4); }
      if ((yy > 44 && yy < 45.2) || (yy > 49.2 && yy < 50.2)) return layer(yy % 1 < 0.5 ? 0.86 : 0.34);
      const s = vn(X * 0.21, Y * 0.3), fold = vn(X * 0.4 + 9, Y * 0.5);
      return pick(s < 0.38 ? leafD : s < 0.66 ? leafM : leafL, v - 0.12 + (fold - 0.5) * 1.1, X, Y);
    }, false, 2);
    for (const [x, y, r] of [[15, 47, 4], [30, 42, 3], [33, 52, 4], [46, 47, 4.5], [55, 42, 3]]) {
      ell(x, y, r, 2.2, (px0, py0, X, Y) => {
        const nx = (px0 - x) / r, ny = (py0 - y) / 2.2, d = Math.hypot(nx, ny) + (vn(X * 0.4, Y * 0.4) - 0.5) * 0.6;
        return d < 1 ? pick(cheese, 0.72 - nx * 0.2 - ny * 0.3, X, Y) : 0;
      }, true);
    }
  }
  function crust(br) {
    poly([A, [20, 26 - br], Bp, [50, 26 - br], Cp, [47, 41], [33, 39], [20, 41]], top, false, 2.8);
    for (let i = 0; i < 4; i++) {
      path([[12 + i * 8, 36 - i * 3], [18 + i * 8.6, 36.6 - i * 2.4], [24 + i * 9, 39 - i * 3]], C("n"), 2, true);
      path([[13 + i * 8, 34.6 - i * 3], [18 + i * 8.6, 35 - i * 2.4], [23 + i * 9, 37.6 - i * 3]], C("v"), 1, true);
    }
    for (const [x, y, rx, ry, m] of [[36, 29, 7, 4, toast], [49, 35, 5, 2.6, toast2], [18, 35, 4, 2.2, toast2]]) {
      ell(x, y, rx, ry, (px0, py0, X, Y) => {
        const d = Math.hypot((px0 - x) / rx, (py0 - y) / ry) + (vn(X * 0.28, Y * 0.28) - 0.5) * 0.9;
        return d < 0.9 ? pick(m, 0.78 - (1 - d) * 0.3, X, Y) : 0;
      }, true);
    }
    for (let i = 0; i < 24; i++) {
      const x = 12 + h2(i, 13) * 44, y = 25 + h2(13, i) * 14;
      stroke(x, y, x + 1.2, y - 0.4, C(i % 3 ? "v" : "m"), 1, true);
    }
    path([[6, 37.4], [20, 40.8], [33, 39], [47, 41], [60, 38.4]], C("m"), 2, true);
    path([[7, 36.2], [20, 39.4], [33, 37.6], [47, 39.6], [59, 37]], C("p"), 1, true);
  }
  function chip(pts) {
    poly(pts, pastry, false, 1.2);
    path([pts[0], pts[1]], C("v"), 1, true);
    path([pts[0], pts[2]], C("n"), 1, true);
  }
  function scene(f, ph) {
    const br = Math.round(Math.sin(ph * 2) * 0.6);
    L("rear", rear);
    L("cross", cross);
    L("crust" + br, () => crust(br));
    L("chip1" + br, () => chip([[24, 23 - br], [32, 17 - br], [33, 22 - br], [28, 24 - br]]));
    L("chip2" + br, () => chip([[44, 27], [50, 21 + br], [52, 28]]));
    [[4, 40, 0], [62, 42, 16], [22, 41, 32]].forEach(([x, y, off]) => {
      const q = (f + off) % 48;
      if (q < 30) {
        const xx = x + Math.round(2 * Math.sin(q * 0.4)), yy = y + Math.min(21, q * 0.8);
        const flip = q % 8 < 4;
        fleck(xx - 0.4, yy + (flip ? 0 : 0.8), xx + 1.6, yy + (flip ? 0.8 : -0.2), C("p"), 2);
        fleck(xx - 0.2, yy + (flip ? 0.9 : 1.6), xx + 1.4, yy + (flip ? 1.6 : 0.8), C("n"), 2);
        glint(xx + 0.5, yy + 0.7, C("o"), 1);
      }
    });
    steam(17, 27, 17, f, 0);
    steam(33, 13, 9, f, 21);
    steam(57, 17, 10, f, 35);
    sparkle(30, 30, f % 24 < 6 ? 2 : 0, "p", "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return spanakopita_hi;
},
function(){
const oyaki_hi = (() => {
  // 信州のおやき　12fps・48コマ
  const S = 76, OX = 3, OY = 2, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const skinM = M("klttuv", "soft"), sear = M("jkl", "crumb"), face = M("stuv", "crumb"), miso = M("hij", "food", 0.8), crumbF = M("tuv", "crumb");
  const egg = M("QRS", "soft", 1.4), greens = M("BCD", "soft", 0.6), bean = M("hij", "soft", 1);
  function half(side) {
    const cx = 34 + side * 15;
    part(() => {
      ell(cx + side * 3, 40, 13.5, 17, skinM);
      for (const [x, y, rx, ry, k] of [[cx + side * 9, 34, 5, 7, 1], [cx + side * 6, 48, 5, 4, 2], [cx + side * 10, 43, 3, 4, 3]]) {
        ell(x, y, rx, ry, (px0, py0, X, Y, v) => {
          const d = Math.hypot((px0 - x) / rx, (py0 - y) / ry) + (vn(X * 0.22 + k, Y * 0.22) - 0.5) * 0.8;
          return d < 0.92 ? pick(sear, v + d * 0.2 - 0.1, X, Y) : 0;
        }, true);
      }
      for (let i = 0; i < 12; i++) dot(cx + side * (5 + h2(i, 4) * 9), 28 + h2(4, i) * 24, 0.35, C(i % 2 ? "j" : "v"), true);
    });
    part(() => {
      ell(cx - side * 2, 42, 11, 15.5, face);
      ell(cx - side * 2, 43, 8.6, 12, crumbF);
      ell(cx - side * 2, 43, 8, 11.5, (px0, py0, X, Y, v) => {
        const d = Math.hypot((px0 - cx + side * 2) / 8, (py0 - 43) / 11.5) + (vn(X * 0.3, Y * 0.3) - 0.5) * 0.35;
        return d < 0.98 ? pick(miso, v + (vn(X * 0.16, Y * 0.16) - 0.5) * 0.4, X, Y) : 0;
      });
      for (let i = 0; i < 16; i++) {
        const x = cx - side * 2 - 5 + (i * 7) % 12, y = 35 + (i * 5) % 17;
        const c = [0, 1, 2, 0, 2, 3][(i + (side > 0 ? 2 : 0)) % 6];
        if (c === 0) {
          ell(x, y, 2.1, 1.3, greens, true);
          path([[x - 1.4, y + 0.6], [x + 1.4, y - 0.6]], C("E"), 1, true);
        } else if (c === 1) {
          ell(x, y, 1.6, 1.3, greens, true);
        } else if (c === 2) {
          ell(x, y, 2.3, 1.8, egg, true); ell(x + 0.3, y + 0.3, 1.3, 0.9, M("tuv", "soft"), true); dot(x - 1, y - 0.8, 0.4, C("V"), true);
        } else {
          ell(x, y, 1.4, 1.1, bean, true); dot(x - 0.4, y - 0.4, 0.3, C("8"), true);
        }
      }
      ell(cx - side * 2 - 3, 37, 3, 2.4, egg, true); dot(cx - side * 2 - 4, 36, 0.6, C("W"), true);
      dot(cx - side * 2 - 2, 48.4, 0.55, C("v"), true); dot(cx - side * 2 + 3, 40, 0.45, C("p"), true);
    });
  }
  function crumbs() {
    ell(32, 60, 3, 2, bean); dot(31, 59.2, 0.4, C("8"));
    ell(37, 61, 2, 1.6, egg); dot(36.4, 60.4, 0.35, C("V"));
    dot(28.6, 61.6, 0.8, C("C")); dot(41, 60.6, 0.6, C("t"));
  }
  function scene(f, ph) {
    const gap = Math.round((Math.sin(ph) + 1) * Z) / Z - 1;
    L("halfL", () => half(-1), -gap, 0);
    L("halfR", () => half(1), gap, 0);
    const d = (f % 24) / 24;
    if (d < 0.7) L("fall", () => { ell(34, 50, 2.2, 2, greens); dot(33.3, 49.3, 0.4, C("E")); }, 0, d * 14);
    L("crumbs", crumbs);
    steam(32, 34, 25, f, 0);
    steam(35, 31, 23, f, 13);
    steam(10, 24, 14, f, 31);
    steam(55, 24, 14, f, 7);
    sparkle(13, 33, f % 24 < 8 ? 2 : 1, "p", "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return oyaki_hi;
},
function(){
const tres_leches_hi = (() => {
  // 三種の乳のしみケーキ　12fps・48コマ
  const S = 74, OX = 1, OY = 4, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const plate = M("GHIJ", "soft", 0.8), milk = M("uvvWW", "soft", 0.6), front = M("loon", "crumb"), sideM = M("oonnk", "crumb"), cream = M("PvWW", "soft"), cream2 = M("OPvW", "soft"), cream3 = M("PvW", "soft");
  const berry = M("edccba".split("").reverse().join(""), "soft", 1.4), leafM = M("BCD", "soft", 0.6), jug = M("HIIJ", "soft", 1), pour = M("vW", "soft"), soakF = M("tu", "crumb"), soakS = M("st", "crumb");
  function pond() {
    ell(33, 52, 29, 11, plate);
    ell(33, 51.6, 27.4, 9.6, M("HIJ", "soft"));
    ell(33, 51, 26, 8.5, milk);
    path([[10, 56], [20, 59.4], [34, 61], [50, 59]], C("J"), 2, true);
    path([[11, 50], [16, 47], [24, 45]], C("W"), 1, true);
  }
  function sponge(soak) {
    poly([[10, 34], [40, 38], [40, 56], [10, 51]], front, false, 1.8);
    poly([[40, 38], [54, 30], [54, 47], [40, 56]], sideM, false, 1.8);
    for (let i = 0; i < 46; i++) {
      const x = 12 + h2(i, 17) * 40, y = 38 + h2(17, i) * 14;
      ell(x, y, 0.5 + h2(i, i) * 0.7, 0.45 + h2(i, 2) * 0.4, M(x < 40 ? "n" : "k", "flat"), true);
      dot(x + 0.2, y + 0.7, 0.3, C(x < 40 ? "p" : "o"), true);
    }
    for (let x = 10; x <= 54; x += 0.35) {
      const base = x < 40 ? 51 + (x - 10) / 6 : 56 - (x - 40) * 0.64;
      const h = 2 + soak * 0.6 + Math.sin(x * 0.7);
      for (let y = base - h; y <= base; y += 0.35) {
        const X = px(x), Y = py(y), at = Y * size + X;
        if (g[at]) g[at] = pick(x < 40 ? soakF : soakS, y > base - 2 ? 0.82 : 0.45 + (vn(X * 0.4, Y * 0.4) - 0.5) * 0.8, X, Y);
      }
    }
    path([[10, 34], [40, 38], [40, 56]], C("p"), 1, true);
  }
  function whip() {
    poly([[9, 33], [24, 24], [55, 27], [55, 31], [40, 39], [9, 35]], cream, false, 2.4);
    for (let x = 12; x < 40; x += 6) part(() => ell(x, 35 + (x - 10) / 8, 2.6, 3.6, cream3));
    part(() => ell(48, 34, 2.4, 3, cream2));
  }
  function swirls() {
    for (const [x, y, rx, ry, m] of [[22, 28, 7, 4, cream2], [23, 25, 4.5, 3, cream3], [43, 30, 5, 3, cream2]]) {
      part(() => {
        ell(x, y, rx, ry, m);
        path([[x - rx * 0.7, y + ry * 0.3], [x - rx * 0.1, y + ry * 0.55], [x + rx * 0.6, y]], C("O"), 1, true);
        path([[x - rx * 0.55, y - ry * 0.35], [x, y - ry * 0.7]], C("W"), 2, true);
      });
    }
  }
  function strawberry() {
    poly([[24, 17], [29, 14], [35, 14], [39, 18], [36, 26], [31, 30], [27, 26]], M("bcde", "soft", 1.2), false, 4);
    for (const [x, y] of [[28, 19], [33, 18], [31, 23], [36, 20], [29, 25], [33, 26], [26.4, 21.4], [34.6, 23], [31, 18.6]]) {
      dot(x, y, 0.55, C("a"), true); dot(x + 0.1, y - 0.15, 0.3, C("p"), true);
    }
    ell(27.6, 18, 1.6, 1.2, M("x", "flat"), true); dot(27, 17.4, 0.6, C("W"));
    part(() => {
      poly([[25, 16], [29, 11], [31, 14], [35, 9], [36, 14], [40, 14], [35, 17], [31, 15]], leafM, false, 1.2);
      path([[32, 15.6], [29.6, 12.4]], C("E"), 1, true); path([[32.6, 15.4], [35, 10.6]], C("E"), 1, true); path([[33, 15.6], [38.6, 14.2]], C("E"), 1, true);
    });
  }
  function pitcher(tip) {
    area(55, 3, 66, 16, (x, y, X, Y) => {
      const r = Math.hypot(x - 59, y - 9 + tip * 0.3);
      if (r > 6 || r <= 3.2) return 0;
      const s = (r - 4.6) / 1.4;
      return pick(jug, lt((x - 59) / r * s, (y - 9) / r * s, Math.sqrt(Math.max(0, 1 - s * s))), X, Y);
    });
    part(() => {
      poly([[44, 11 - tip], [49, 6 - tip], [58, 4], [59, 14], [56, 19 - tip], [50, 19 - tip], [48, 13 - tip]], jug, false, 3);
      cap(49, 7 - tip, 58, 4, 1.2, 1.2, pour);
      path([[52, 11 - tip], [53, 16 - tip]], C("J"), 3);
      dot(52, 9.6 - tip, 0.8, C("W"));
      path([[50, 17.4 - tip], [56, 17.4 - tip]], C("G"), 2, true);
      for (const [x, y] of [[55, 9], [56.4, 12.4]]) dot(x, y - tip * 0.5, 0.9, C("v"), true);
    });
  }
  function scene(f, ph) {
    const pouring = f < 30;
    const soak = f < 30 ? Math.round(f / 30 * 8) : f < 40 ? 8 : Math.round(48 - f);
    L("pond", pond);
    L("sponge" + soak, () => sponge(soak));
    L("whip", whip);
    L("swirls", swirls);
    L("berry", strawberry);
    const tip = pouring ? 0 : 3;
    L("jug" + tip, () => pitcher(tip));
    if (pouring) {
      const fl = f % 12;
      L("pour" + fl, () => {
        cap(47, 13, 45, 19, 1.6, 1.6, pour);
        cap(45, 19, 45, 30, 1.6, 1.3, pour);
        for (let y = 15 + fl * 0.5; y < 30; y += 6) stroke(44.4, y, 44.6, y + 2, C("P"), 2, true);
      });
      const w = f % 4 < 2 ? 1 : 0;
      L("splash" + w, () => { ell(45, 31, 3.5 + w, 1.8, pour); path([[42, 31.6], [45, 32.4], [48, 31.6]], C("P"), 1, true); });
      if (f % 6 < 3) { glint(39, 26, C("I"), 2); glint(51, 25, C("I"), 2); glint(52.4, 23.4, C("J"), 1); }
    } else if (f < 40) {
      const y = 15 + (f - 30) * 1.6;
      L("drip", () => { ell(46, 20, 1.6, 2.3, pour); poly([[45, 19], [46, 16], [47, 19]], pour, false, 0); dot(45.5, 19, 0.4, C("J")); }, 0, y - 20);
    }
    const rp = f % 16;
    fleck(48 + rp * 0.5, 57 - rp * 0.1, 51.4 + rp * 0.5, 57 - rp * 0.1, C("I"), 2);
    fleck(12 - rp * 0.4, 55, 15.4 - rp * 0.4, 55, C("I"), 2);
    sparkle(14, 26, f % 24 < 8 ? 2 : 1, "o", "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return tres_leches_hi;
},
function(){
const wanko_soba_hi = (() => {
  // 積み重なるわんこそば　12fps・48コマ
  const S = 76, OX = -1, OY = 3, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const lacquer = M("abcde", "soft", 1.3), noodle = M("stu", "soft"), noodle2 = M("stuv", "soft"), sleeve = M("FGHI", "cloth"), skin = M("1234", "skin");
  const dishM = M("MNOPv", "soft", 0.6), negi = M("BCD", "soft", 0.6), momiji = M("678", "crumb"), ume = M("vW", "soft"), goldL = M("nop", "metal", 1);
  function bowl() {
    poly([[18, 40], [42, 40], [38, 46], [22, 46]], (x, y, X, Y) => {
      const nx = (x - 30) / 12;
      let v = 0.62 - nx * 0.34 - (y - 40) / 6 * 0.3;
      if (nx > -0.62 && nx < -0.42) v += 0.3;
      return pick(lacquer, v, X, Y);
    }, false, 1.4);
    rect(24, 46, 13, 1.2, M("ab", "soft"));
    cap(18.2, 40, 41.8, 40, 0.75, 0.75, goldL);
    path([[22, 42], [23, 43.8], [24.6, 44.8]], C("x"), 1, true);
    for (const [x, y] of [[31, 43], [33, 42.4], [35, 43.4]]) { dot(x, y, 0.55, C("o"), true); dot(x, y, 0.22, C("p"), true); }
  }
  function strands(cx, cy, rx, ry, n, seed) {
    for (let i = 0; i < n; i++) {
      const x = cx + (h2(i, seed) - 0.5) * rx * 1.5, y = cy + (h2(seed, i) - 0.5) * ry * 1.2;
      const w = 2 + h2(i, i) * 2, d = (h2(seed + i, 3) - 0.5) * 2.4;
      path([[x - w, y + d * 0.3], [x - w * 0.3, y - d * 0.5], [x + w * 0.4, y + d * 0.4], [x + w, y - d * 0.3]], C(i % 4 === 0 ? "v" : i % 4 === 1 ? "s" : i % 4 === 2 ? "1" : "t"), 1, true);
    }
  }
  function topNoodle() {
    ell(30, 40, 11, 3.4, M("aa", "soft"));
    ell(30, 39, 8.4, 3.1, noodle);
    strands(30, 39, 8.4, 3.1, 26, 61);
    rect(28, 36.6, 2.6, 1.6, negi); rect(31, 37.6, 2, 1.4, M("CDE", "soft"));
  }
  function clump(x, y) {
    ell(x, y, 4.5, 3, noodle2);
    strands(x, y, 4.5, 3, 12, 77);
    cap(x - 3, y + 1, x + 1, y + 4.2, 0.8, 0.5, noodle2);
    cap(x + 2, y + 1, x + 5, y + 3.2, 0.8, 0.5, noodle2);
    path([[x - 1, y + 2], [x - 1.4, y + 4], [x - 2.6, y + 5]], C("t"), 1);
  }
  function server(hx, hy) {
    cap(64, 40, hx + 7, hy + 8, 6, 4, sleeve);
    cap(hx + 7, hy + 8, hx + 4, hy + 4, 3, 2.6, skin);
    rect(hx + 7, hy + 8.4, 6, 2.4, M("vW", "cloth"), true);
    for (let k = 0; k < 5; k++) dot(hx + 11 + k * 1.6, hy + 11.6 + k * 1.1 - (k % 2) * 1.6, 0.6, C("J"), true);
    part(() => {
      poly([[hx - 9, hy - 4], [hx + 6, hy - 1], [hx + 4, hy + 4], [hx - 1, hy + 7], [hx - 6, hy + 4]], M("bcde", "soft", 1.3), false, 3);
      cap(hx - 9, hy - 4, hx + 6, hy - 1, 1.2, 1.2, goldL);
      path([[hx - 6.4, hy - 1], [hx - 5.4, hy + 2], [hx - 3.6, hy + 3.6]], C("x"), 2, true);
      part(() => {
        ell(hx + 3, hy + 6, 3.4, 3, skin);
        stroke(hx + 1, hy + 5.4, hx + 5, hy + 4, C("1"), 1, true); stroke(hx + 1.6, hy + 7.2, hx + 5.6, hy + 6, C("1"), 1, true);
      });
    });
  }
  function yakumi() {
    ell(50, 58, 10, 4.5, dishM);
    ell(50, 57.6, 8.4, 3.2, M("OPv", "flat"), true);
    for (let k = 0; k < 6; k++) { const x = 43.6 + k % 3 * 2, y = 55 + Math.floor(k / 3) * 1.7; ell(x, y, 1.1, 0.9, negi); dot(x, y, 0.35, C("E")); }
    ell(52.4, 56, 3, 2.3, momiji); dot(51.4, 55.2, 0.5, C("8"));
    ell(56.4, 57, 2.1, 1.7, ume); dot(56.8, 57.4, 0.45, C("d"));
    path([[41, 59.6], [46, 62], [54, 62]], C("H"), 1, true);
  }
  function scene(f, ph) {
    const t = f % 24;
    const wob = Math.sin(ph * 4);
    let topx = 21, topy = 25;
    for (let i = 0; i < 6; i++) {
      const x = 21 + Math.round(wob * i * i * 0.13) + (i % 2), y = 56 - i * 6;
      L("bowl", bowl, x - 30, y - 40);
      topx = x; topy = y;
    }
    L("top", topNoodle, topx - 30, topy - 40);
    const q = t < 8 ? -1 : (t - 8) / 12;
    if (q >= 0 && q <= 1) {
      const x = 45 + (topx - 45) * q, y = 20 + (topy - 3 - 20) * q - Math.sin(q * Math.PI) * 13;
      L("fly", () => clump(30, 30), x - 30, y - 30);
    }
    if (t >= 20) {
      for (const [dx, dy] of [[-9, -5], [-6, -8], [7, -8], [10, -4]]) {
        fleck(topx + dx, topy + dy, topx + dx * 1.18, topy + dy * 1.18, C("n"), 2);
        glint(topx + dx, topy + dy, C("u"), 1);
      }
    }
    const sw = t < 8 ? t / 8 * 2 : t < 12 ? 2 - (t - 8) * 1.5 : -4 + (t - 12) / 3;
    const hx = 49 + sw, hy = 24 - sw;
    L("server" + t, () => server(hx, hy));
    if (t < 8) L("held", () => clump(30, 30), hx - 2 - 30, hy - 3 - 30);
    L("yakumi", yakumi);
    if (Math.abs(wob) > 0.6) {
      const d = wob > 0 ? 1 : -1;
      for (const y of [28, 34]) fleck(topx - d * 15, y, topx - d * 16.4, y + 2.6, C("N"), 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return wanko_soba_hi;
},
function(){
const marron_glace_hi = (() => {
  // 艶やかなマロングラッセ　12fps・48コマ
  const S = 72, OX = 1, OY = 0, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const wrap = M("PPJOIH", "soft", 0.8), wrap2 = M("PJOIH", "soft", 0.8), cupIn = M("mnn", "straw"), nutO = M("hijjkkl", "soft", 0.6), nutT = M("ijkkl", "soft", 0.8), nutB = M("kll8", "crumb"), stem = M("tuv", "wood"), cup = M("mnop", "metal", 0.8);
  function paper(lx, ly, side) {
    const fx = v => side < 0 ? v : 68 - v;
    const pts = [[fx(20), 50], [fx(lx), ly], [fx(lx + 5), ly + 1], [fx(lx + 8), ly - 5], [fx(24), 36]];
    poly(pts, side < 0 ? wrap : wrap2, false, 1.8);
    path([[fx(20), 48], [fx(lx + 4), ly + 2]], C("W"), 2, true);
    path([[fx(21), 43], [fx(lx + 8), ly - 3]], C("J"), 2, true);
    path([[fx(22), 45], [fx(lx + 6), ly]], C("I"), 1, true);
    path([pts[1], pts[2], pts[3]], C("v"), 1, true);
  }
  function nut() {
    poly([[34, 9], [39, 15], [47, 20], [52, 28], [53, 37], [48, 45], [41, 48], [27, 48], [20, 45], [15, 37], [16, 28], [21, 20], [29, 15]], (x, y, X, Y) => {
      const nx = (x - 34) / 20, ny = (y - 31) / 20, r = Math.min(1, nx * nx + ny * ny);
      let v = lt(nx, ny, Math.sqrt(1 - r)) + 0.03;
      if (nx > 0.3 && ny > 0.2) v += Math.max(0, r - 0.55) * 0.5;
      v += (vn(X * 0.3 - Y * 0.05, Y * 0.04) - 0.5) * 0.14;
      if (y > 41.4 + 2 * Math.sin((x - 15) / 38 * Math.PI) * -1 + (vn(X * 0.3, 2) - 0.5) * 1.4) return pick(nutB, v + 0.05, X, Y);
      return pick(y < 24 ? nutT : nutO, v, X, Y);
    }, false, 0);
    for (let i = 0; i < 30; i++) dot(20 + h2(i, 23) * 28, 42.6 + h2(23, i) * 5, 0.32, C(i % 2 ? "j" : "t"), true);
    cap(34, 11, 33, 16.4, 1.5, 1.1, stem);
    path([[34, 17], [29, 25], [26, 38]], C("j"), 2, true); path([[34.6, 17], [28.8, 27], [26.8, 38]], C("k"), 1, true);
    path([[35, 17], [42, 27], [45, 39]], C("j"), 2, true); path([[34.4, 17], [40, 27], [42.6, 39]], C("i"), 1, true);
    path([[34, 18], [34, 30], [35, 40]], C("i"), 1, true);
    cap(21, 30, 26.6, 21.6, 2.1, 1.3, M("8ppW", "soft", 1));
    ell(22, 36, 1.5, 2, M("pW", "soft"), true);
    ell(30.4, 18.6, 1.5, 1, C("W"), true);
    path([[46, 35], [45, 38.6], [42.6, 41]], C("8"), 2, true); path([[47.6, 30], [47.8, 33]], C("p"), 2, true);
  }
  function goldCup() {
    const top = [];
    for (let i = 0; i <= 12; i++) top.push([12 + i * 3.67, 44 + (i % 2 ? -2 : 1) + Math.sin(i / 12 * Math.PI) * 4]);
    poly(top.concat([[49, 62], [19, 62]]), (x, y, X, Y) => {
      const s = (((x - 34) / (1 - (y - 44) * 0.012) + 100) % 6) / 6;
      const v = 0.5 + Math.cos(s * TAU) * 0.3 - (x - 34) / 24 * 0.2 + (s > 0.04 && s < 0.14 ? 0.2 : 0) - (y > 58 ? 0.14 : 0);
      return pick(cup, v, X, Y);
    }, false, 0);
    path(top, C("p"), 2, true);
    path(top.map(p => [p[0], p[1] - 0.4]), C("v"), 1, true);
    cap(19.6, 61, 48.4, 61, 1, 1, M("mn", "metal"));
  }
  function scene(f, ph) {
    const open = 0.5 - 0.5 * Math.cos(ph);
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    const lx = 12 - open * 8, ly = 22 + open * 16;
    const k = Math.min(f % N, N - (f % N));
    L("paperL" + k, () => paper(lx, ly, -1));
    L("paperR" + k, () => paper(lx, ly, 1));
    L("cupIn", () => { ell(34, 44, 22, 6, cupIn); ell(34, 44.6, 19, 4.6, M("mm", "straw")); });
    L("nut", nut, 0, bob);
    L("cup", goldCup);
    const gx = 16 + ((f % 24) * 2);
    if (gx < 50) {
      fleck(gx, 55, gx + 2.4, 52.6, C("W"), 2); fleck(gx + 1, 56, gx + 3.4, 53.6, C("p"));
    }
    const tw = [[24, 22, 0], [48, 25, 16], [43, 12, 32]];
    for (const [x, y, off] of tw) {
      const q = (f + off) % 48;
      if (q < 16) {
        const r = q < 4 ? 2 : q < 10 ? 4 : q < 13 ? 3 : 1;
        sparkle(x, y, r, "o", "W");
        if (r === 4) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) fleck(x + a, y + b, x + a * 1.8, y + b * 1.8, C("p"));
      }
    }
    sparkle(8, 14, (f + 8) % 24 < 10 ? 2 : 1, "o", "p");
    sparkle(59, 17, (f + 20) % 24 < 10 ? 2 : 1, "o", "p");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return marron_glace_hi;
}
]);
