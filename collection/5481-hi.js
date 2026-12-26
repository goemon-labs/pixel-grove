window.pixelBatch("5481-hi",[
function(){
const thatcher_hi = (() => {
  // 茅葺き屋根の職人　12fps・48コマ
  const S = 76, OX = 4, OY = 0, N = 48;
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

  const pants = M("FGH", "cloth"), shoe = M("hhij", "stone"), shirt = M("FGHI", "cloth"), skin = M("12344", "skin"), towel = M("GHIJ", "knit"), white = M("uvW", "cloth");
  const straw = M("mnop8", "straw"), strawD = M("jmnn", "straw"), beam = M("hijk", "wood"), board = M("jkll8", "wood", 0.3);
  function roof() {
    poly([[2, 63], [15, 37], [55, 37], [66, 63]], (x, y, X, Y, v) => {
      const tier = ((y - 37) % 9 + 9) % 9, row = Math.floor((y - 37) / 9);
      const jag = (vn(X * 0.55, row * 3) - 0.5) * 2.2;
      const t = tier + jag;
      let k = 0.68 + (v - 0.6) * 0.6;
      if (t > 7.6) return pick(strawD, 0.12, X, Y);
      if (t > 6.6) k -= 0.26; else if (t < 1) k -= 0.3; else if (t < 3) k += 0.1;
      k += (vn(X * 0.8 + (Y * (x < 35 ? -0.4 : 0.4)) + row * 17, Y * 0.06) - 0.5) * 0.5;
      return pick(straw, k, X, Y);
    }, false, 2);
    rect(2, 63, 65, 6, (x, y, X, Y, v) => pick(strawD, 0.55 + (h2(X >> 1, Y >> 2) - 0.5) * 0.7 - (y > 66.5 ? 0.2 : 0) + (y < 63.4 ? -0.3 : 0), X, Y), false, 1.4);
    path([[2, 65.4], [67, 65.4]], C("h"), 2, true);
    part(() => {
      cap(15, 37, 55, 37, 2.6, 2.6, beam);
      for (let x = 19; x < 54; x += 9) {
        rect(x, 33.6, 2.4, 7, M("hij", "wood"));
        stroke(x - 0.4, 36, x + 2, 38, C("t"), 1); stroke(x - 0.4, 38, x + 2, 36, C("s"), 1);
      }
    });
  }
  function bundle(sway) {
    for (let i = -3; i <= 3; i++) {
      cap(12 + i * 0.6, 49, 8 + i * 1.8 + sway, 24 + Math.abs(i), 1.2, 0.8, i % 2 ? straw : M("nopp", "straw"));
      cap(12 + i * 0.6, 49, 12 + i * 1.6, 58, 1.2, 1, strawD);
      stroke(12 + i * 0.8, 45, 9 + i * 2 + sway, 25 + Math.abs(i), C("m"), 1, true);
      dot(8 + i * 1.8 + sway, 23 + Math.abs(i), 0.55, C("p"));
    }
    part(() => { rect(8, 46, 9, 3, M("hij", "knit")); stroke(8, 47, 16, 47, C("k"), 1); });
  }
  function legs() {
    cap(27, 42, 19, 50, 4.2, 3.4, pants);
    cap(31, 42, 38, 47, 4, 3.2, pants);
    part(() => ell(18, 51, 4, 3, shoe));
    part(() => ell(39, 49, 4, 3, shoe));
    path([[17, 48], [21, 50]], C("v"), 1, true); path([[36, 47], [40, 46]], C("v"), 1, true);
  }
  function torso() {
    poly([[21, 24], [35, 24], [37, 44], [20, 44]], shirt, false, 2.5);
    path([[28, 25], [33, 34]], C("v"), 2, true); path([[24, 25], [29, 31]], C("u"), 2, true);
    for (let y = 30; y < 37; y += 3) for (let x = 22; x < 35; x += 3) dot(x + (y % 2), y, 0.4, C("J"), true);
    part(() => { rect(20, 37, 18, 3, white); path([[29, 40], [28, 44]], C("t"), 2); });
  }
  function head(hit) {
    ell(29, 17, 9.5, 9.5, skin);
    part(() => {
      ell(28, 11, 10, 5.5, towel);
      rect(19, 11, 20, 3, white);
      for (let x = 21; x < 38; x += 4) { dot(x, 12.4, 0.8, C("H")); dot(x + 2, 11.4, 0.45, C("G")); }
      ell(18, 15, 3, 3, towel);
      poly([[17, 16], [12.6, 23.4], [19.4, 20]], towel, false, 1);
      path([[22, 7.4], [30, 6.4], [35, 9]], C("J"), 1, true);
    });
    eye(31, 17, hit); eye(36, 17, hit);
    path([[30, 15.6], [32.6, 15]], C("i"), 2); path([[35.4, 15], [37.6, 15.6]], C("i"), 2);
    path([[35, 19.6], [36, 21], [34.6, 21.2]], C("1"), 1);
    ell(30, 22, 2, 1.2, M("2xx", "skin"));
    path([[33.6, 23.2], [35, 24], [36.6, 23]], C("a"), 2);
    for (let k = 0; k < 14; k++) dot(27 + (k * 3) % 9, 24.2 + (k % 3) * 0.6, 0.22, C("1"), true);
  }
  function backArm() {
    cap(23, 28, 14, 36, 2.8, 2.4, shirt);
    part(() => { ell(13, 37, 3, 3, skin); stroke(11.4, 36, 13, 39, C("1"), 1, true); stroke(12.8, 35.4, 14.6, 38, C("1"), 1, true); });
  }
  function paddle(up) {
    const bx = 49 - up * 2, by = 46 - up * 22, d = up * 4;
    cap(33, 29, bx - 7, by - 4, 2.8, 2.4, shirt);
    cap(bx - 7, by - 4, bx - 1, by - 2, 1.4, 1.4, M("ijk", "wood"));
    part(() => {
      poly([[bx - 4, by - 3 - d], [bx + 11, by - 3 + d * 0.5], [bx + 10, by + 4 + d * 0.5], [bx - 5, by + 4 - d]], board, false, 1.8);
      for (let i = 0; i < 4; i++) {
        stroke(bx - 1 + i * 3, by - 1 - d * 0.6, bx - 1 + i * 3, by + 2.4 - d * 0.3, C("j"), 2, true);
        stroke(bx + i * 3, by - 1 - d * 0.6, bx + i * 3, by + 2.4 - d * 0.3, C("8"), 1, true);
      }
    });
    part(() => { ell(bx - 6, by - 3, 3, 3, skin); stroke(bx - 7.4, by - 4, bx - 5, by - 1.4, C("1"), 1, true); });
  }
  function scene(f, ph) {
    L("roof", roof);
    const sway = Math.round(Math.sin(ph * 2));
    L("bundle" + sway, () => bundle(sway));
    const t = f % 16;
    const up = t < 9 ? Math.sin(t / 9 * Math.PI / 2) : t < 11 ? 1 - (t - 8) / 3 : 0;
    const hit = t >= 11 && t < 14;
    L("legs", legs);
    L("torso", torso);
    L("head" + hit, () => head(hit));
    L("backArm", backArm);
    L("paddle" + t, () => paddle(up));
    const bx = 49 - up * 2, by = 46 - up * 22;
    if (hit) {
      const k = t - 10;
      for (const [dx, dy] of [[-8, -3], [-4, -6], [12, -5], [13, 0], [-9, 2]]) {
        fleck(bx + dx, by + dy + 6 - k * 2, bx + dx + 2.4, by + dy + 4.8 - k * 2, C("n"), 2);
        fleck(bx + dx + 1, by + dy + 5.4 - k * 2, bx + dx + 2.4, by + dy + 4.8 - k * 2, C("p"));
      }
    }
    sparkle(46, 58, f % 24 < 8 ? 2 : 1, "p", "W");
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
return thatcher_hi;
},
function(){
const scheduled_send_hi = (() => {
  // 予約送信　12fps・48コマ
  const S = 72, OX = 1, OY = 4, N = 48;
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

  const wingA = M("IJJW", "soft", 0.6), wingB = M("GHHI", "soft", 0.6), keel = M("FFG", "soft"), ring = M("mnop", "metal", 1), face = M("OPvWW", "soft");
  const trail = M("GHI", "soft", 0.6), red = M("bcd", "soft", 0.6), hub = M("FGH", "metal", 1);
  function plane(cx, cy, sc) {
    const at = (x, y) => [cx + x * sc, cy + y * sc];
    poly([at(26, -18), at(-23, -8), at(1, 1)], wingA, false, 1.6);
    poly([at(26, -18), at(1, 1), at(10, 19)], wingB, false, 1.6);
    poly([at(1, 1), at(-5, 13), at(5, 9)], keel, false, 1.2);
    stroke(...at(26, -18), ...at(1, 1), C("F"), 2);
    stroke(...at(24, -18), ...at(-19, -9), C("W"), 2, true);
    stroke(...at(23, -15), ...at(-8, -6), C("J"), 1, true);
    stroke(...at(22, -12), ...at(9.5, 14), C("I"), 1, true);
    stroke(...at(1, 1), ...at(-4, 11), C("H"), 1, true);
  }
  function clockFace() {
    ell(21, 45, 17, 17, ring);
    ell(21, 45, 15, 15, M("mn", "metal"));
    ell(21, 45, 13.8, 13.8, face);
    for (let k = 0; k < 60; k++) {
      const a = k * TAU / 60;
      if (k % 5) dot(21 + Math.cos(a) * 12, 45 + Math.sin(a) * 12, 0.25, C("O"));
    }
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12, big = k % 3 === 0;
      cap(21 + Math.cos(a) * (big ? 10 : 11), 45 + Math.sin(a) * (big ? 10 : 11), 21 + Math.cos(a) * 12.2, 45 + Math.sin(a) * 12.2, big ? 0.6 : 0.4, big ? 0.6 : 0.4, C(big ? "F" : "N"));
    }
    path([[9.5, 40], [12, 35], [17, 32.4]], C("W"), 2, true);
    path([[9, 36], [13, 31.6], [18, 29.6]], C("p"), 2, true);
  }
  function hands(h) {
    cap(21, 45, 21 + Math.cos(h) * 10, 45 + Math.sin(h) * 10, 1.2, 0.6, red);
    cap(21, 45, 27, 45, 1.3, 1, M("FG", "metal", 0.6));
    part(() => { ell(21, 45, 2.4, 2.4, hub); dot(20.3, 44.3, 0.7, C("W")); });
  }
  function scene(f, ph) {
    const fly = f < 28 ? 0 : f < 40 ? (f - 27) / 12 : 0;
    const back = f >= 40 && f < 46 ? (f - 39) / 7 : 1;
    const sc = fly ? 1 - fly * 0.55 : back;
    const bob = fly ? 0 : Math.round(Math.sin(ph * 4));
    const cx = 35 + fly * 17, cy = 28 - fly * fly * 15 - fly * 3 + bob;
    if (fly) {
      for (let k = 0; k < 7; k++) {
        const q = fly * k / 7;
        const x = 35 + q * 17, y = 32 - q * q * 15 - q * 3;
        L("dot" + k, () => ell(30, 30, 1.2, 1.2, trail), x - 7 - 30, y + 6 - 30);
      }
    } else {
      for (let k = 0; k < 3; k++) {
        const x = 33 + k * 7 - (f % 4), y = 49 - k * 3 + (f % 4) / 2;
        L("dash" + k, () => cap(29, 31, 31.4, 29.8, 1.1, 1.1, k % 2 ? M("HIJ", "soft") : trail), x - 29, y - 30);
      }
    }
    if (f >= 46 || f < 40 || back > 0.2) {
      if (fly || back < 1) L("pl" + f, () => plane(cx, cy, sc));
      else L("plane", () => plane(35, 28, 1), 0, bob);
    }
    L("clock", clockFace);
    const hn = f < 28 ? f : 0;
    L("hands" + hn, () => hands(hn / 28 * TAU - TAU / 4));
    if (f >= 27 && f < 32) {
      sparkle(21, 25, 3, "o", "W");
      sparkle(41, 57, 2, "o", "W");
    }
    if (fly > 0.5) sparkle(58, 24, 2, "H", "W");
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
return scheduled_send_hi;
},
function(){
const device_handoff_hi = (() => {
  // 端末間の引き継ぎ　12fps・48コマ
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

  const stand = M("MNOP", "metal"), frameD = M("9LM", "soft", 0.6), frameL = M("mnop", "soft", 0.8), scrD = M("FG", "soft"), scrL = M("HIJ", "soft"), scrF = M("IJJ", "soft");
  const phoneM = M("LLMN", "metal", 0.6), phoneS = M("FGH", "soft"), phoneOn = M("GHI", "soft"), card = M("nop", "soft", 0.8);
  function monitorStand() {
    poly([[41, 48], [50, 48], [51, 59], [40, 59]], stand, false, 1.6);
    stroke(42.6, 50, 42.2, 57, C("P"), 2, true);
    ell(45.5, 60, 13, 3, stand);
    path([[34, 60], [38, 58.4], [46, 57.8]], C("W"), 1, true);
  }
  function monitor(state) {
    const got = state > 0, flash = state === 2;
    poly([[26.5, 18], [28, 16.5], [63, 16.5], [64.5, 18], [64.5, 48], [63, 49.5], [28, 49.5], [26.5, 48]], got ? frameL : frameD, false, 2);
    stroke(28, 17.4, 62, 17.4, C(got ? "p" : "N"), 1);
    const sm = flash ? scrF : got ? scrL : scrD;
    rect(30, 20, 31, 27, (x, y, X, Y) => pick(sm, 0.78 - (x - 30) / 31 * 0.22 - (y - 20) / 27 * 0.3, X, Y), false, 0);
    if (!flash) {
      poly([[30, 20], [46, 20], [30, 40]], M(got ? "IJ" : "G", "soft"), false, 0);
      rect(33, 23, 13, 2.4, M(got ? "GH" : "HI", "flat"));
      dot(35, 24, 0.7, C("W"));
      rect(33, 27.6, 9, 1.6, M(got ? "FG" : "H", "flat"));
      for (let k = 0; k < 3; k++) rect(33 + k * 9, 31, 7, 7, M(got ? (k === 1 ? "mno" : "GH") : (k === 1 ? "GH" : "FG"), "soft"));
      rect(33, 40, 24, 1.8, M(got ? "GH" : "G", "flat"));
      rect(33, 43.4, 17, 1.2, M(got ? "GH" : "G", "flat"));
    }
    dot(45.5, 48, 0.7, C(got ? "D" : "M"));
  }
  function phone(sending) {
    poly([[5, 33], [7, 31], [21, 31], [23, 33], [23, 60], [21, 62], [7, 62], [5, 60]], phoneM, false, 1.8);
    stroke(5.6, 34, 5.6, 58, C("O"), 1);
    const sm = sending ? phoneOn : phoneS;
    rect(7, 35, 15, 23, (x, y, X, Y) => pick(sm, 0.8 - (x - 7) / 15 * 0.25 - (y - 35) / 23 * 0.3 + (x - 7 + y - 35 < 15 ? 0.16 : 0), X, Y), false, 0);
    cap(11.5, 33, 17, 33, 0.7, 0.7, C("0"));
    dot(19.4, 33, 0.6, C("F"));
    cap(12, 60, 16.4, 60, 0.6, 0.6, C("O"));
    rect(9, 38, 8, 2.4, M("JW", "flat"));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) rect(8.6 + c * 4.4, 42.6 + r * 4.4, 3, 3, M(["mno", "TUV", "BCD", "678", "QRS", "XYZ"][r * 3 + c], "soft", 0.6));
    rect(9, 53, 11, 2.4, M("HIJ", "soft"));
  }
  function square(r) {
    rect(30 - r, 30 - r, r * 2 + 1, r * 2 + 1, M("noo", "soft", 0.8), false, 1.6);
    rect(30 - r + 1.6, 30 - r + 1.6, r * 2 - 2.2, r * 2 - 2.2, card);
    rect(28, 28, 5, 5, M("vW", "flat"));
    path([[27.6, 31], [30, 28.8], [32.6, 31]], C("n"), 2);
    dot(31.4, 29, 0.6, C("n"));
  }
  function scene(f, ph) {
    const t = (f + 22) % N;
    const q = t < 14 ? 0 : t < 32 ? (t - 14) / 18 : 1;
    const got = t >= 32 && t < 44;
    const flash = t >= 32 && t < 36;
    L("stand", monitorStand);
    const st = flash ? 2 : got ? 1 : 0;
    L("mon" + st, () => monitor(st));
    const sending = t >= 6 && t < 18;
    L("phone" + sending, () => phone(sending));
    const x = 14 + q * 32, y = 47 - q * 14 - Math.sin(q * Math.PI) * 29;
    if (t < 44) {
      const r = t >= 36 ? 5 + Math.min(2, t - 36) : t < 14 ? 4 + (t % 4 < 2 ? 1 : 0) : 6;
      L("sq" + r, () => square(r), x - 30, y - 30);
      sparkle(x + r + 2, y - r - 1, t % 6 < 3 ? 2 : 1, "o", "W");
    }
    if (t >= 14 && t < 32) {
      for (let k = 1; k <= 5; k++) {
        const p = Math.max(0, q - k * 0.075);
        const gx = 14 + p * 32, gy = 47 - p * 14 - Math.sin(p * Math.PI) * 29;
        glint(gx, gy, C(k < 3 ? "o" : "n"), k < 2 ? 3 : k < 4 ? 2 : 1);
        glint(gx, gy, C("p"), k < 3 ? 1 : 0);
      }
    }
    if (got) { sparkle(26, 14, 2, "o", "p"); sparkle(63, 12, 3, "o", "p"); }
    for (let k = 0; k < 4; k++) if (((f >> 2) + k) % 4 < 2) glint(25 + k * 4, 55 - (k % 2), C("H"), 2);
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
return device_handoff_hi;
},
function(){
const tethering_share_hi = (() => {
  // 回線の共有接続　12fps・48コマ
  const S = 74, OX = 2, OY = 3, N = 48;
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

  const phoneM = M("LLMNN", "metal", 0.6), screen = M("FGH", "soft"), white = M("JPW", "soft"), lapF = M("MNO", "metal", 0.6), lapB = M("NOPP", "metal", 0.6);
  const onS = M("GHI", "soft"), offS = M("90L", "soft"), check = M("BCDE", "soft", 0.8), ws = M("vW", "flat");
  const waveOff = M("NOO", "soft"), waveOn = M("GHI", "soft", 0.8), waveLead = M("IJJ", "soft", 0.8);
  function arc(k, state) {
    const r = [8, 15, 22][k], m = state === 0 ? waveOff : state === 2 ? waveLead : waveOn;
    area(0, 0, 40, 32, (x, y, X, Y) => {
      const dx = x - 20, dy = y - 29, d = Math.hypot(dx, dy);
      if (dy > 0 || Math.abs(dx) > -dy * 1.05) return 0;
      const w = (d - r) / 1.9;
      if (w < -1 || w > 1) return 0;
      return pick(m, lt(dx / d * w, dy / d * w, Math.sqrt(1 - w * w)) + 0.08, X, Y);
    });
  }
  function phone() {
    poly([[9, 33], [11, 31], [29, 31], [31, 33], [31, 60], [29, 62], [11, 62], [9, 60]], phoneM, false, 1.8);
    stroke(9.6, 34, 9.6, 58, C("O"), 1);
    rect(12, 35, 17, 23, (x, y, X, Y) => pick(screen, 0.72 - (y - 35) / 23 * 0.35 + (x - 12 + y - 35 < 17 ? 0.2 : 0), X, Y), false, 0);
    cap(16.6, 33, 24, 33, 0.7, 0.7, C("0"));
    part(() => { ell(20.5, 46, 6.4, 6.4, white); });
    ell(20.5, 49, 1.3, 1.3, M("FGH", "soft", 1));
    for (const [rr, c] of [[3.2, "G"], [5.2, "H"]]) {
      const pts = [];
      for (let a = -140; a <= -40; a += 10) pts.push([20.5 + Math.cos(a * Math.PI / 180) * rr, 49 + Math.sin(a * Math.PI / 180) * rr]);
      path(pts, C(c), 3);
    }
    cap(17.6, 60, 23.4, 60, 0.6, 0.6, C("O"));
    for (let i = 0; i < 4; i++) rect(13.4 + i * 1.7, 38.4 - i * 0.6, 1, 1 + i * 0.6, ws);
    rect(23.4, 37, 4, 2, ws); dot(28, 38, 0.4, C("W"));
    rect(14, 54.4, 13, 2, M("IJ", "flat"));
  }
  function laptop(linked, dots) {
    poly([[38, 37], [62, 37], [62, 56], [38, 56]], lapF, false, 2);
    const sm = linked ? onS : offS;
    rect(41, 40, 19, 13, (x, y, X, Y) => pick(sm, 0.7 - (y - 40) / 13 * 0.3 + (x - 41 + (y - 40) * 1.4 < 14 ? 0.18 : 0), X, Y), false, 0);
    dot(50, 38.4, 0.5, C("0"));
    if (linked) {
      rect(43, 42.4, 10, 2.2, M("JW", "flat"));
      rect(43, 46.4, 14, 1.4, ws);
      rect(43, 49, 9, 1.2, M("IJ", "flat"));
    } else {
      for (let k = 0; k < 3; k++) dot(46.5 + k * 4, 46.5, 1.2, C(dots === k ? "P" : "M"));
    }
    part(() => {
      poly([[35, 56], [65, 56], [63, 61], [37, 61]], lapB, false, 1.4);
      for (let x = 40; x < 61; x += 2.2) stroke(x, 57.4, x + 1, 57.4, C("M"), 1);
      rect(46, 59, 9, 1, M("MN", "metal"));
    });
  }
  function scene(f, ph) {
    const t = (f + 24) % N;
    const step = t < 6 ? 0 : t < 12 ? 1 : t < 18 ? 2 : 3;
    const linked = t >= 20;
    [0, 1, 2].forEach(k => {
      const on = linked || step > k, lead = step === k + 1 && !linked;
      const st = !on ? 0 : lead ? 2 : 1;
      L("arc" + k + "_" + st, () => arc(k, st));
    });
    L("phone", phone);
    const dots = (t >> 2) % 3;
    L("lap" + linked + (linked ? "" : dots), () => laptop(linked, dots));
    if (linked) {
      const pop = t < 23 ? 1 : 0;
      L("check" + pop, () => {
        ell(57, 32, 8 + pop, 8 + pop, check);
        ell(57, 32, 6.4 + pop, 6.4 + pop, M("CD", "soft", 0.6));
        cap(53, 32, 56, 35, 1.2, 1.2, ws);
        cap(56, 35, 61, 29, 1.2, 1.2, ws);
      });
      if (t < 30) { sparkle(46, 25, 2, "D", "E"); sparkle(50, 17, 1, "D", "E"); }
      for (let k = 0; k < 3; k++) glint(33 + ((f + k * 2) % 6), 44 + k * 3, C("D"), 2);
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
return tethering_share_hi;
},
function(){
const woolly_rhino_hi = (() => {
  // 毛長のサイ　12fps・48コマ
  const S = 76, OX = 5, OY = 1, N = 48;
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

  const far = M("hhi", "fur"), fur = M("hijjk", "fur"), fur2 = M("hijkk", "fur"), head = M("ijjkl", "fur"), muzzle = M("jkk", "stone"), tuft = M("hij", "fur");
  const hoof = M("LMN", "stone", 0.6), horn = M("stuvv", "wood", 0.5), snow = M("OPvW", "down"), breath = M("OPW", "down");
  function strands(cx, cy, rx, ry, n, seed) {
    for (let i = 0; i < n; i++) {
      const x = cx - rx + h2(i, seed) * rx * 2, y = cy - ry + h2(seed, i) * ry * 2;
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 0.9) continue;
      const c = C(ny + nx < -0.4 ? (i % 3 ? "l" : "k") : ny > 0.4 ? "h" : (i % 2 ? "k" : "i"));
      path([[x, y], [x - 0.8, y + 1.8], [x - 2, y + 3.4]], c, 1, true);
    }
  }
  function body(br) {
    ell(42, 34 - br * 0.5, 21, 16 + br * 0.5, fur);
    ell(32, 28, 13, 14, fur2);
    for (let i = 0; i < 13; i++) {
      const x = 25 + i * 3, y = 44 + (i % 3) + (i > 9 ? -3 : 0);
      cap(x, y - 4, x - 1, y + 4 + (i % 2) * 2, 2, 0.4, tuft);
      stroke(x - 0.6, y - 2, x - 1.4, y + 3, C("k"), 1, true);
    }
    strands(42, 34, 21, 16, 150, 7);
    strands(32, 28, 13, 14, 60, 31);
    cap(61, 30, 63, 41 + br, 2, 0.8, tuft);
    path([[62, 37], [64, 43 + br]], C("h"), 2);
  }
  function foot(x, y) {
    ell(x, y, 5, 3, hoof);
    for (const d of [-1.8, 1.4]) stroke(x + d, y + 0.4, x + d - 0.4, y + 2.8, C("0"), 1, true);
    for (let k = -4; k <= 4; k += 2) cap(x + k, y - 3, x + k - 0.6, y - 0.6, 1.1, 0.3, tuft);
  }
  function frontLegs(fx, fy) {
    cap(31, 43, fx, fy, 4.8, 4, M("ijkk", "fur"));
    foot(fx, fy + 3);
    cap(52, 42, 53, 56, 5.2, 4, M("ijkk", "fur"));
    foot(53, 59);
  }
  function skull(shut) {
    ell(22, 34, 11, 11, head);
    ell(15, 41, 10, 8, head);
    ell(10, 44, 5, 4.5, muzzle);
    strands(21, 35, 11, 11, 40, 53);
    part(() => {
      poly([[25, 27], [30, 16], [33, 28]], M("ijk", "fur"), false, 1.4);
      poly([[28, 25], [30, 20], [31, 26]], M("2xx", "skin"), false, 0.8);
    });
    eye(17, 34, shut);
    path([[14.6, 33], [17, 31.8], [21, 33]], C("h"), 2);
    path([[16, 37.8], [19, 37.6]], C("i"), 1);
    ell(8, 43.6, 0.8, 1.3, C("K"));
    path([[9, 48], [12, 48.2], [15, 47]], C("h"), 2);
    for (let i = 0; i < 4; i++) {
      cap(20 + i * 3, 41, 19 + i * 3, 50, 1.4, 0.3, tuft);
      stroke(20 + i * 3, 43, 19.4 + i * 3, 48, C("k"), 1, true);
    }
  }
  function horns() {
    poly([[8, 41], [3, 29], [4, 18], [9, 8], [10, 19], [12, 28], [16, 38]], horn, false, 2.4);
    for (let k = 0; k < 9; k++) {
      const y = 38 - k * 2.8, x = 12.5 - k * 0.72;
      path([[x - 3.4 + k * 0.1, y - 0.2], [x - 1, y + 0.8], [x + 2 - k * 0.2, y]], C("s"), 1, true);
    }
    path([[6.6, 27], [6, 20], [8.6, 11]], C("W"), 2, true);
    part(() => {
      poly([[16, 34], [15, 23], [22, 33]], horn, false, 1.4);
      stroke(16, 25.6, 17, 31, C("W"), 1, true);
    });
  }
  function ground() {
    for (let x = 8; x < 62; x += 7) ell(x, 63, 6, 3, snow);
    for (let i = 0; i < 26; i++) dot(6 + (i * 13) % 56, 62 + (i * 7) % 3, 0.3, C(i % 2 ? "O" : "W"), true);
  }
  function scene(f, ph) {
    const breathe = Math.round(Math.sin(ph * 2));
    const paw = f % 24 < 16 ? Math.sin(f % 24 / 16 * Math.PI * 2) : 0;
    const nod = Math.round(Math.sin(ph * 2 + 1));
    L("far", () => { cap(28, 44, 28, 56, 4, 3.4, far); cap(46, 44, 45, 56, 4, 3.4, far); foot(28, 57); foot(45, 57); });
    L("body" + breathe, () => body(breathe));
    const fx = 27 + paw * 4, fy = 56 - Math.max(0, paw) * 3;
    L("legs" + (f % 24 < 16 ? f % 24 : 0), () => frontLegs(fx, fy));
    const shut = f % 48 === 40 || f % 48 === 41;
    L("skull" + shut, () => skull(shut), 0, nod);
    L("horns", horns, 0, nod);
    L("ground", ground);
    L("kick", () => ell(24, 61, 5, 2.5, snow), fx - 27, 0);
    if (paw > 0.2 || paw < -0.2) {
      for (let k = 0; k < 7; k++) {
        const x = 33 + k * 2 + (f % 4), y = 56 - (k % 3) * 3 - (f % 3);
        glint(x, y, C("N"), 2); glint(x - 0.3, y - 0.3, C("P"), 1);
      }
    }
    const b = f % 24;
    if (b < 14) {
      const r = 1.5 + b * 0.25;
      const bx = 7 - Math.min(2, b * 0.3), by = 51 + nod + b * 0.35;
      L("br" + b + "_" + nod, () => {
        ell(bx, by, r, r * 0.8, breath);
        ell(bx - r * 0.5, by + r * 0.3, r * 0.55, r * 0.5, breath);
        if (b > 4) ell(bx + 5, by + 2, r - 1, r - 1.4, breath);
      });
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
return woolly_rhino_hi;
},
function(){
const opabinia_hi = (() => {
  // 五つ目のオパビニア　12fps・48コマ
  const S = 72, OX = 2, OY = 0, N = 48;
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

  const finB = M("QRR", "soft"), finF = M("TUUV", "soft", 0.5), tail = M("TUV", "soft", 0.5), seg5 = M("5678", "scale", 0.4), headM = M("5678p", "soft", 0.8);
  const trunk = M("5678", "scale", 0.5), stalk = M("567", "scale"), eyeW = M("OPvW", "soft"), claw = M("TUV", "soft", 0.8), claw2 = M("abc", "soft", 0.8);
  function rays(x0, y0, tips, c) { for (const [x, y] of tips) stroke(x0, y0, x, y, c, 1, true); }
  function backFin(i, w) {
    const x = 27 + i * 5.5;
    poly([[x - 3, 31], [x + 3, 24 - w], [x + 6, 27 - w], [x + 4, 33]], finB, false, 1.4);
    rays(x, 32, [[x + 3, 25 - w], [x + 5, 27 - w]], C("S"));
  }
  function tailFin(w) {
    poly([[55, 34], [62, 18 + w], [64, 25 + w], [59, 36]], tail, false, 1.6);
    rays(55, 35, [[62, 19 + w], [63, 22 + w], [63.6, 25 + w]], C("T"));
    poly([[55, 38], [64, 42 + w], [62, 50 + w], [56, 42]], tail, false, 1.6);
    rays(55.6, 39, [[63.6, 43 + w], [63, 46 + w], [62, 49 + w]], C("T"));
  }
  function segment(i) {
    const x = 28 + i * 5.6, rx = 6.5 - i * 0.5, ry = 9.5 - i * 0.9;
    ell(x, 37, rx, ry, seg5);
    path([[x + rx * 0.2, 37 - ry + 1.2], [x + rx * 0.62, 37], [x + rx * 0.2, 37 + ry - 1.2]], C("8"), 1, true);
    dot(x - rx * 0.2, 37 - ry * 0.5, 0.6, C("p"), true);
  }
  function headL() {
    ell(22, 37, 10, 9, headM);
    path([[19, 43], [22, 44.4], [25.4, 44]], C("5"), 2);
    for (let k = 0; k < 12; k++) dot(17 + (k * 5) % 13, 33 + (k * 3) % 8, 0.35, C(k % 2 ? "8" : "6"), true);
  }
  function trunkL(sw) {
    const pts = [[14, 39], [8, 43], [7 + sw * 0.3, 50], [12 + sw, 54]];
    for (let i = 0; i < 3; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3.2 - i * 0.4, 2.8 - i * 0.4, trunk);
    for (let i = 0; i < 3; i++) for (let k = 1; k < 4; k++) {
      const q = k / 4, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q;
      const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], d = Math.hypot(dx, dy) || 1;
      stroke(x - dy / d * 2.4, y + dx / d * 2.4, x + dy / d * 2.4, y - dx / d * 2.4, C("5"), 1, true);
    }
  }
  function claws(sw, open) {
    const cx = 12 + sw, cy = 54;
    cap(cx, cy, cx + 5, cy - open - 1, 2, 1.2, claw);
    cap(cx + 5, cy - open - 1, cx + 9, cy - open + 1, 1.3, 0.5, claw);
    cap(cx, cy + 1, cx + 5, cy + open + 1, 2, 1.2, claw2);
    cap(cx + 5, cy + open + 1, cx + 9, cy + open - 1, 1.3, 0.5, claw2);
    for (let k = 0; k < 3; k++) {
      dot(cx + 4 + k * 1.7, cy - open + 0.2, 0.4, C("v"));
      dot(cx + 4 + k * 1.7, cy + open + 0.4, 0.4, C("v"));
    }
  }
  function frontFin(i, w) {
    const x = 27 + i * 5.5;
    poly([[x - 3, 40], [x + 4, 40], [x + 7, 49 + w], [x + 2, 52 + w]], finF, false, 1.4);
    rays(x, 40.6, [[x + 2.6, 50.6 + w], [x + 5, 49.6 + w]], C("T"));
    rays(x + 2, 40.6, [[x + 6.2, 48.4 + w]], C("V"));
  }
  const eyes = [[14, 25, 3.6], [21, 19, 4], [30, 22, 3.8], [18, 30, 3], [27, 30, 3.2]];
  function eyeL(i, dy, shut) {
    const [x, y, r] = eyes[i];
    cap(x + (i < 3 ? 2 : 0), y + 8, x, y + dy, 1.5, 1.3, stalk);
    part(() => {
      ell(x, y + dy, r, r, eyeW);
      if (shut) {
        ell(x, y + dy, r, r, M("678", "soft"));
        path([[x - r + 1, y + dy], [x, y + dy + 1], [x + r - 1, y + dy]], C("K"), 2);
      } else {
        ell(x - 0.3, y + dy + 0.3, r * 0.58, r * 0.62, M("GHI", "soft"));
        ell(x - 0.4, y + dy + 0.3, r * 0.36, r * 0.42, C("K"));
        dot(x - r * 0.4, y + dy - r * 0.3, r * 0.2, C("W"));
        dot(x + r * 0.2, y + dy + r * 0.4, 0.35, C("J"));
      }
    });
  }
  function scene(f, ph) {
    const bob = Math.round(2 * Math.sin(ph));
    const wav = i => Math.round(3 * Math.sin(ph * 3 - i * 0.9));
    for (let i = 0; i < 6; i++) { const w = wav(i + 1); L("bf" + i + "_" + w, () => backFin(i, w), 0, bob); }
    const tw = wav(7);
    L("tail" + tw, () => tailFin(tw), 0, bob);
    for (let i = 5; i >= 0; i--) L("seg" + i, () => segment(i), 0, bob + Math.round(wav(i) * 0.3));
    L("head", headL, 0, bob);
    const sw = Math.round(Math.sin(ph * 2) * 6) / 2;
    L("trunk" + sw, () => trunkL(sw), 0, bob);
    const open = f % 16 < 8 ? 4 : 1;
    L("claw" + sw + "_" + open, () => claws(sw, open), 0, bob);
    for (let i = 0; i < 6; i++) { const w = wav(i); L("ff" + i + "_" + w, () => frontFin(i, w), 0, bob); }
    const shut = f % 48 >= 36 && f % 48 < 38;
    for (let i = 0; i < 5; i++) {
      const dy = Math.round(Math.sin(ph * 2 + i * 1.3));
      L("eye" + i + "_" + dy + shut, () => eyeL(i, dy, shut), 0, bob);
    }
    for (let k = 0; k < 4; k++) {
      const y = 56 - ((f + k * 12) % 48), x = 42 + k * 6 + Math.round(Math.sin(ph * 2 + k));
      const r = k % 2 ? 1 : 1.4;
      for (let a = 0; a < 16; a++) glint(x + Math.cos(a / 16 * TAU) * r, y + Math.sin(a / 16 * TAU) * r, C("I"), 0);
      glint(x - r * 0.4, y - r * 0.4, C("W"), 0);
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
return opabinia_hi;
},
function(){
const hallucigenia_hi = (() => {
  // 棘の古生物ハルキゲニア　12fps・48コマ
  const S = 74, OX = 4, OY = 0, N = 48;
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

  const backLeg = M("mnn", "scale"), frontLeg = M("noop", "scale", 0.5), farSpine = M("0LM", "metal"), spine = M("tuvW", "wood", 0.8), bodyM = M("abcde", "scale", 0.5);
  const collar = M("567", "soft", 0.6), headM = M("bcdex", "soft", 0.9), tent = M("cde", "soft", 0.6), gold = M("8op", "soft", 1);
  const legs = [19, 27, 35, 43, 50];
  function scene(f, ph) {
    const shake = Math.round(2 * Math.sin(ph * 2));
    const bob = Math.round(Math.sin(ph * 4));
    const bodyY = x => 39 + bob + Math.round(2.5 * Math.sin((x - 12) / 44 * Math.PI * 1.6));
    const leg = (x, i, off, m, rim) => {
      const a = ph * 4 + i * 1.3 + off;
      const fx = x + Math.cos(a) * 3, fy = 60 - Math.max(0, Math.sin(a)) * 4;
      cap(x, bodyY(x) + 2, x - 1 + Math.cos(a), 52 + bob, 1.7, 1.3, m);
      cap(x - 1 + Math.cos(a), 52 + bob, fx, fy, 1.3, 0.9, m);
      path([[fx - 1.4, fy + 1.4], [fx, fy + 0.8], [fx + 1.4, fy + 1.4]], C(rim), 2);
    };
    const k = f % 12;
    L("bl" + k, () => legs.forEach((x, i) => leg(x + 4, i, Math.PI, backLeg, "m")));
    L("bs" + bob, () => {
      [23, 31, 39, 47].forEach((x, i) => {
        const len = 22 + (i % 2) * 2;
        cap(x + 3, bodyY(x + 3) - 2, x + 6 + (i - 1), bodyY(x + 3) - len, 1.9, 0.3, farSpine);
      });
      part(() => cap(56, bodyY(56) - 2, 62, bodyY(56) - 17, 1.9, 0.3, farSpine));
    });
    L("body" + bob + "_" + shake, () => {
      const seg = [];
      for (let x = 14; x < 54; x += 2) seg.push([x, bodyY(x), bodyY(x + 2)]);
      for (const s of seg) cap(s[0], s[1], s[0] + 2, s[2], 5.2, 5.2, bodyM);
      cap(54, bodyY(54), 62, bodyY(54) - 6 + shake, 4.5, 1.6, bodyM);
      for (let x = 17; x < 57; x += 2.6) {
        const y = bodyY(Math.round(x));
        path([[x, y - 4.4], [x - 1.1, y], [x - 0.6, y + 4.2]], C("b"), 1, true);
        path([[x + 0.6, y - 4.2], [x - 0.4, y - 1]], C("e"), 1, true);
      }
      for (let x = 18; x < 56; x += 5) {
        dot(x + 2, bodyY(x + 2) - 3, 0.7, C("x"));
        dot(x, bodyY(x) + 2.4, 0.55, C("V"), true);
      }
    });
    [20, 28, 36, 44, 52].forEach((x, i) => {
      const y = bodyY(x);
      L("sp" + i, () => {
        const dx = -3 + i * 1.3, len = 24 - Math.abs(i - 2) * 2;
        cap(x, 37, x + dx, 39 - len, 2.1, 0.3, spine);
        stroke(x - 0.6, 34, x + dx * 0.85 - 0.3, 41 - len, C("W"), 1, true);
        for (let q = 0.3; q < 0.7; q += 0.18) stroke(x + dx * q - 1.6, 37 - (len - 2) * q, x + dx * q + 1.6, 36.4 - (len - 2) * q, C("s"), 1, true);
      }, 0, y - 39);
      L("col" + i, () => { ell(x, 36, 2.9, 2.3, collar); dot(x - 0.8, 35.2, 0.55, C("p")); }, 0, y - 39);
    });
    L("fl" + k, () => legs.forEach((x, i) => part(() => leg(x, i, 0, frontLeg, "n"))));
    const hx = 11, hy = bodyY(14) - 2 + shake;
    const shut = f % 48 > 43;
    L("head" + bob + "_" + shake + shut, () => {
      cap(16, bodyY(16), hx + 1, hy, 4.6, 4.2, bodyM);
      part(() => {
        ell(hx, hy, 7, 6.5, headM);
        eye(hx - 3, hy - 3, shut); eye(hx + 2, hy - 3, shut);
        ell(hx - 3.4, hy + 2.2, 1.6, 1, M("Vx", "soft"));
        path([[hx - 2, hy + 3], [hx, hy + 4], [hx + 2, hy + 3]], C("a"), 2);
      });
    });
    L("tent" + k + "_" + shake, () => {
      for (let j = 0; j < 3; j++) {
        const w = Math.sin(ph * 4 + j) * 1.5;
        const mx = 6 + j * 3 + w * 0.3, my = hy + 9;
        cap(8 + j * 2, hy + 5, mx, my, 1.1, 0.8, tent);
        cap(mx, my, 4 + j * 4 + w, hy + 12 - j, 0.8, 0.45, tent);
        dot(4 + j * 4 + w, hy + 12 - j, 0.55, C("x"));
      }
      cap(hx - 1, hy - 6, hx - 5 - shake, hy - 13, 0.9, 0.55, M("de", "soft"));
      part(() => { ell(hx - 5 - shake, hy - 13, 1.9, 1.9, gold); dot(hx - 5.6 - shake, hy - 13.6, 0.55, C("W")); });
    });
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
return hallucigenia_hi;
},
function(){
const megalodon_hi = (() => {
  // 巨大ザメメガロドン　12fps・48コマ
  const S = 74, OX = 3, OY = 2, N = 48;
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

  const tailM = M("LMNO", "stone", 0.4), dorsal = M("MNNO", "soft", 0.5), jaw = M("NOPvW", "soft"), skinB = M("LMNO", "stone", 0.4), belly = M("OPvW", "soft");
  const maw = M("aab", "soft"), tongue = M("cde", "food", 0.8), tooth = M("PvW", "soft", 1), fin = M("LMNN", "stone", 0.4);
  function tailL(tail) {
    poly([[52, 30], [60, 12 + tail], [65, 9 + tail], [61, 32], [64, 50 + tail], [59, 48 + tail], [52, 38]], tailM, false, 2.4);
    path([[55, 32], [61, 16 + tail], [63.6, 11 + tail]], C("P"), 1, true);
    path([[56, 36], [61, 44 + tail]], C("L"), 1, true);
  }
  function dorsalL() {
    poly([[29, 20], [43, 4], [42, 13], [47, 21]], dorsal, false, 2.2);
    path([[31, 18], [41, 7]], C("P"), 2, true);
    for (let k = 0; k < 3; k++) path([[39 + k * 2, 19], [40.6 + k * 1.4, 12 + k * 2]], C("M"), 1, true);
  }
  function lower(op) {
    poly([[9, 40 + op], [15, 46 + op], [28, 51 + op * 0.4], [40, 44], [32, 36], [24, 41 + op * 0.5]], jaw, false, 2.4);
    for (let k = 0; k < 14; k++) dot(14 + (k * 7) % 20, 44 + op * 0.5 + (k * 3) % 5, 0.28, C("O"), true);
  }
  function body() {
    poly([[4, 29], [13, 20], [27, 16], [42, 19], [55, 30], [57, 37], [46, 45], [33, 48], [31, 37], [20, 35], [7, 34]], (x, y, X, Y, v) => {
      const yy = y + Math.sin(x * 0.4) * 1.2 + (vn(X * 0.2, Y * 0.2) - 0.5) * 1.6;
      if (yy > 38 && x > 30) return pick(belly, v + 0.1, X, Y);
      const k = v + (yy < 21 ? 0.3 : yy < 27 ? 0.14 : yy < 34 ? -0.02 : -0.16);
      return pick(skinB, k, X, Y);
    }, false, 3.5);
    path([[9, 24.6], [16, 19.6], [27, 17.4], [40, 19.6], [50, 27]], C("P"), 1, true);
    ell(17, 26, 4, 4, M("NOP", "soft"));
    ell(16.8, 26.2, 2.4, 2.4, C("9"));
    ell(16.8, 26.4, 1.4, 1.5, C("K"));
    dot(15.8, 25.2, 0.8, C("W")); dot(17.6, 27.2, 0.35, C("J"));
    path([[12.6, 22], [17, 21], [21.6, 23]], C("L"), 3);
    ell(8, 28, 0.9, 0.6, C("9"));
    for (let i = 0; i < 4; i++) {
      path([[33 + i * 3, 25], [31.6 + i * 3, 29], [32 + i * 3, 33]], C("9"), 2, true);
      path([[34 + i * 3, 25.6], [32.8 + i * 3, 29], [33 + i * 3, 32.6]], C("O"), 1, true);
    }
    path([[44, 25], [46, 28], [45, 31]], C("v"), 1, true); path([[47, 28], [50, 30]], C("v"), 1, true);
  }
  function mouth(op) {
    if (op > 2) {
      poly([[7, 34], [20, 35], [31, 37], [32, 39], [24, 41 + op * 0.5], [9, 40 + op]], (x, y, X, Y) => pick(maw, y > 39 + op * 0.45 && x > 13 ? 0.62 : 0.15 + (x < 26 ? 0.2 : 0), X, Y), false, 0);
      ell(21, 40 + op * 0.55, 7, 2.2, tongue, true);
      path([[16, 40 + op * 0.55], [26, 39.4 + op * 0.55]], C("b"), 1, true);
    }
    path([[5, 33], [8, 34.4], [20, 35.2], [31, 37]], C("T"), 2);
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 4, y = 34 + Math.floor(i * 0.5);
      part(() => {
        poly([[x - 1.6, y], [x + 2.6, y], [x + 0.5, y + 5.2]], tooth, false, 1);
        stroke(x + 0.6, y + 0.8, x + 0.5, y + 3.4, C("W"), 1, true);
      });
    }
    for (let i = 0; i < 5; i++) {
      const x = 11 + i * 4, y = 41 + op - Math.floor(i * op * 0.12);
      part(() => {
        poly([[x - 1.6, y], [x + 2.6, y], [x + 0.5, y - 4.7]], tooth, false, 1);
        stroke(x + 0.4, y - 3, x + 0.4, y - 0.8, C("W"), 1, true);
      });
    }
  }
  function pec(w) {
    poly([[34, 40], [45, 39], [48, 54 + w], [45, 60 + w], [40, 52]], fin, false, 2.4);
    path([[36, 41], [44, 56 + w]], C("O"), 1, true);
    for (let k = 0; k < 3; k++) path([[40 + k * 2, 42], [45 + k * 0.8, 50 + w]], C("M"), 1, true);
  }
  function scene(f, ph) {
    const t = f % 24;
    const open = t < 10 ? t / 10 : t < 15 ? 1 : t < 17 ? 1 - (t - 14) / 3 : 0;
    const op = Math.round(open * 9) + 2;
    const tail = Math.round(3 * Math.sin(ph * 4));
    const bob = Math.round(Math.sin(ph * 2));
    L("tail" + tail, () => tailL(tail), 0, bob);
    L("dorsal", dorsalL, 0, bob);
    L("lower" + op, () => lower(op), 0, bob);
    L("body", body, 0, bob);
    L("mouth" + op, () => mouth(op), 0, bob);
    const w = Math.round(2 * Math.sin(ph * 4 + 1));
    L("pec" + w, () => pec(w), 0, bob);
    for (let k = 0; k < 6; k++) {
      const q = (f + k * 8) % 48;
      const x = 5 + (k * 19) % 56 + Math.round(Math.sin(q * 0.4)), y = 60 - q * 1.1;
      const r = k % 3 ? 0.9 : 1.8;
      if (y > 4) {
        for (let a = 0; a < 20; a++) glint(x + Math.cos(a / 20 * TAU) * r, y + Math.sin(a / 20 * TAU) * r, C(a > 9 && a < 15 ? "J" : "H"), 0);
        glint(x - r * 0.35, y - r * 0.35, C("W"), 0);
      }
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
return megalodon_hi;
},
function(){
const carnotaurus_hi = (() => {
  // 角のあるカルノタウルス　12fps・48コマ
  const S = 74, OX = 3, OY = 2, N = 48;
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

  const far = M("aab", "scale"), hide = M("ab567", "scale", 0.3), leg = M("b56", "scale"), foot = M("ab5", "scale"), bellyM = M("kl8", "scale"), arm = M("b567", "scale");
  const jawM = M("56k8", "scale"), snout = M("5678", "scale", 0.4), horn = M("stuv", "wood", 0.6), eyeM = M("8op", "soft", 1), tooth = M("vW", "soft", 1), claw = M("tuv", "soft", 1);
  function bumps(x0, y0, w, h, n, seed, c1, c2) {
    for (let i = 0; i < n; i++) {
      const x = x0 + h2(i, seed) * w, y = y0 + h2(seed, i) * h;
      dot(x, y, 0.55 + h2(i, i + seed) * 0.4, C(c1), true);
      dot(x - 0.25, y - 0.3, 0.3, C(c2), true);
    }
  }
  function farLeg() {
    cap(40, 42, 47, 50, 5, 3, far);
    cap(47, 50, 43, 59, 2.6, 2.2, far);
    ell(40, 60, 5, 2.5, far);
    for (let i = 0; i < 3; i++) dot(36 + i * 2.6, 62, 0.8, C("t"));
  }
  function tail(tw) {
    cap(42, 35, 53, 32 - tw * 0.4, 8, 5, hide);
    cap(53, 32 - tw * 0.4, 62, 23 - tw, 5, 1.2, hide);
    for (let i = 0; i < 3; i++) path([[47 + i * 5, 29 - i * 3 - tw * 0.3 * i], [49 + i * 5, 34 - i * 3 - tw * 0.3 * i]], C("a"), 3, true);
    bumps(44, 26, 18, 12, 26, 5, "b", "7");
  }
  function trunk(br, sh) {
    ell(36, 37 + br, 13, 11.5, hide);
    cap(32, 34, 22 + sh, 24 + sh, 9, 7, hide);
    ell(30, 42 + br, 8, 6, bellyM, true);
    for (let y = 38; y < 49; y += 2) path([[24, y], [30, y + 1.2], [36, y - 0.4]], C("j"), 1, true);
    for (let i = 0; i < 9; i++) {
      const x = 25 + i * 3, y = 21 + Math.round(Math.abs(i - 5) * 0.4) + (i < 4 ? i * 2 : 8);
      poly([[x - 0.8, y + 1.4], [x + 0.8, y - 0.8], [x + 2, y + 1.6]], M("567", "soft"), false, 0.6);
    }
    for (let i = 0; i < 12; i++) {
      const x = 31 + (i * 7) % 17, y = 29 + (i * 5) % 13;
      path([[x, y], [x + 0.8, y + 1.6], [x + 0.4, y + 3]], C("a"), 2, true);
    }
    bumps(24, 26, 24, 20, 50, 11, "b", "7");
  }
  function nearLeg() {
    ell(38, 43, 7.5, 8, hide);
    cap(38, 48, 42, 53, 4, 3, leg);
    cap(42, 53, 35, 60, 3, 2.4, leg);
    ell(32, 61, 6, 2.5, foot);
    for (let i = 0; i < 3; i++) cap(28 + i * 3, 61.6, 26.6 + i * 3, 63.4, 0.9, 0.3, claw);
    path([[33, 40], [39, 37.4], [44, 40]], C("7"), 1, true);
    bumps(32, 37, 12, 14, 18, 23, "a", "6");
  }
  function smallArm(w) {
    cap(27, 39, 23, 43 + w, 2.2, 1.4, arm);
    cap(23, 43 + w, 21, 45 + w, 0.8, 0.3, claw);
    cap(24, 44 + w, 24, 46.4 + w, 0.8, 0.3, claw);
  }
  function head(hx, hy, op, roar) {
    poly([[hx - 12, hy + 4 + op], [hx - 9, hy + 8 + op], [hx + 7, hy + 9 + op * 0.3], [hx + 10, hy + 2], [hx - 2, hy + 4]], jawM, false, 1.8);
    for (let i = 0; i < 4; i++) poly([[hx - 11 + i * 3.2, hy + 4.6 + op * (1 - i * 0.2)], [hx - 9 + i * 3.2, hy + 4.6 + op * (1 - i * 0.2)], [hx - 10 + i * 3.2, hy + 2.4 + op * (1 - i * 0.2)]], tooth, false, 0.5);
    if (roar) {
      poly([[hx - 12, hy + 3], [hx + 8, hy + 2], [hx - 11, hy + 4 + op]], M("aab", "soft"), false, 0);
      ell(hx - 4, hy + 7, 5, 1.6, M("de", "food", 0.8), true);
    }
    part(() => {
      ell(hx + 3, hy - 1, 10, 8.5, hide);
      poly([[hx - 13, hy - 3], [hx - 10, hy - 7], [hx + 4, hy - 8], [hx + 4, hy + 4], [hx - 13, hy + 3]], snout, false, 2.4);
      for (let i = 0; i < 5; i++) {
        part(() => poly([[hx - 12 + i * 3.4, hy + 2.8], [hx - 9.5 + i * 3.4, hy + 2.8], [hx - 11 + i * 3.4, hy + 7]], tooth, false, 0.7));
      }
      part(() => ell(hx + 2, hy - 3, 3.2, 3, eyeM));
      ell(hx + 1.8, hy - 2.8, 0.9, 2.2, C("K"));
      dot(hx + 0.8, hy - 4.2, 0.65, C("W"));
      path([[hx - 2.4, hy - 7], [hx + 2, hy - 7], [hx + 6.4, hy - 4.8]], C("a"), 3);
      ell(hx - 9, hy - 2, 1.2, 0.9, C("a"));
      path([[hx - 12.6, hy + 2.4], [hx - 4, hy + 3], [hx + 4, hy + 3.4]], C("b"), 2, true);
      for (let i = 0; i < 9; i++) dot(hx - 11 + i * 1.9, hy - 5 - (i % 2), 0.55, C("6"), true);
      bumps(hx - 8, hy - 7, 18, 9, 16, 37, "b", "8");
    });
    part(() => {
      for (const p of [[[hx - 2, hy - 6], [hx - 5, hy - 16], [hx + 3, hy - 8]], [[hx + 6, hy - 7], [hx + 9, hy - 16], [hx + 11, hy - 6]]]) {
        poly(p, horn, false, 1.4);
        stroke(p[1][0] + (p[1][0] > hx ? -0.2 : 0.4), p[1][1] + 2, (p[0][0] + p[1][0]) / 2 + 0.6, (p[0][1] + p[1][1]) / 2, C("W"), 1, true);
        for (let k = 1; k <= 2; k++) {
          const q = k * 0.25;
          const ax = p[0][0] + (p[1][0] - p[0][0]) * q, ay = p[0][1] + (p[1][1] - p[0][1]) * q;
          stroke(ax, ay, ax + 3, ay - 0.4, C("s"), 1, true);
        }
      }
    });
  }
  function scene(f, ph) {
    const t = (f + 14) % 24;
    const roar = t >= 8 && t < 20;
    const sh = roar ? (t % 4 < 2 ? 1 : -1) : 0;
    const op = roar ? 6 : 1;
    const tw = Math.round(3 * Math.sin(ph * 2));
    const br = Math.round(Math.sin(ph * 4) * 0.6);
    L("farLeg", farLeg);
    L("tail" + tw, () => tail(tw));
    L("trunk" + br + "_" + sh, () => trunk(br, sh));
    L("nearLeg", nearLeg);
    const w = roar ? (t % 4 < 2 ? 1 : 0) : 0;
    L("arm" + w, () => smallArm(w));
    const hx = 17 + sh, hy = 21 + sh;
    L("head" + sh + roar, () => head(hx, hy, op, roar));
    if (roar) {
      const k = t % 4;
      for (const dy of [-4, 2, 8]) fleck(3.6 - (k > 1 ? 1 : 0), hy + 13.4 + dy * 0.9, 6.4, hy + 15 + dy * 0.6, C("n"), 2);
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
return carnotaurus_hi;
},
function(){
const treehopper_hi = (() => {
  // 奇妙な角のツノゼミ　12fps・48コマ
  const S = 76, OX = 4, OY = 4, N = 48;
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

  const leaf = M("BCDE", "soft", 0.4), stem = M("ABCD", "wood"), twig = M("BCD", "soft"), wing = M("IJJPW", "soft", 0.6), farLegM = M("hhi", "soft"), legM = M("ijk", "soft", 0.8);
  const abd = M("ABCDE", "scale", 0.6), thorax = M("hijkl", "scale", 0.7), headM = M("BCDE", "soft", 0.6), eyeM = M("abcde", "flat", 1), ball = M("hijkl8", "stone", 0.9), hubM = M("5678", "soft", 0.8);
  function plant() {
    poly([[44, 55], [52, 44], [64, 41], [59, 50], [50, 56]], leaf, false, 1.6);
    path([[46, 54], [54, 48], [62, 42]], C("B"), 2, true);
    for (let k = 0; k < 4; k++) {
      const x = 49 + k * 3, y = 52 - k * 2.4;
      path([[x, y], [x + 0.4, y - 4]], C("C"), 1, true); path([[x, y], [x + 4, y]], C("C"), 1, true);
    }
    part(() => {
      cap(5, 61, 63, 53, 3.4, 2.8, stem);
      cap(14, 59, 7, 50, 1.6, 0.8, twig);
      path([[9, 59.4], [32, 56], [60, 52.4]], C("E"), 1, true);
      for (let k = 0; k < 9; k++) stroke(10 + k * 6, 62 - k * 0.9, 12.6 + k * 6, 61.4 - k * 0.9, C("A"), 1, true);
    });
  }
  function wingL(vib) {
    const pts = [[29, 41], [48, 33 - vib], [60, 38 - vib], [56, 45 - vib * 0.5], [34, 49]];
    poly(pts, wing, false, 1.4);
    const vein = C("H"), thin = C("I");
    path([[32, 44], [44, 38 - vib * 0.6], [55, 37 - vib]], vein, 2, true);
    path([[35, 45], [46, 43 - vib * 0.5], [56, 41 - vib * 0.6]], vein, 1, true);
    path([[38, 46], [46, 46], [54, 44 - vib * 0.5]], vein, 1, true);
    for (let k = 0; k < 6; k++) stroke(39 + k * 3, 41 - vib * 0.5 + (k % 2), 40.6 + k * 3, 46 - vib * 0.5, thin, 1, true);
    path(pts.concat([pts[0]]), C("I"), 1);
  }
  function farLegs() {
    for (const [x, dx] of [[24, -5], [32, 0], [40, 5]]) {
      cap(x + 2, 46, x + dx + 2, 50, 1, 1, farLegM);
      cap(x + dx + 2, 50, x + dx + 3, 56, 1, 0.8, farLegM);
    }
  }
  function body() {
    ell(38, 47, 11, 6.5, abd);
    for (let x = 36; x < 49; x += 3) path([[x, 42], [x + 1.4, 46.6], [x + 0.6, 52]], C("B"), 2, true);
    path([[31, 43.6], [38, 42], [45, 43.6]], C("E"), 1, true);
  }
  function front() {
    ell(27, 44, 10, 8.5, thorax);
    path([[20.6, 40], [25, 36.8], [31, 37.4]], C("p"), 1, true);
    for (let k = 0; k < 18; k++) dot(23 + (k * 7) % 13, 39 + (k * 5) % 11, 0.32, C(k % 3 ? "h" : "l"), true);
    part(() => {
      ell(19, 45, 7, 7, headM);
      part(() => ell(17, 43, 3.9, 3.9, eyeM));
      for (let y = 40.5; y < 46; y += 1.1) for (let x = 14.5 + (Math.round(y) % 2) * 0.5; x < 20; x += 1.1) if (Math.hypot(x - 17, y - 43) < 3) dot(x, y, 0.22, C("a"), true);
      ell(17.3, 43.3, 1.2, 1.3, C("K"));
      dot(15.6, 41.4, 0.9, C("W")); dot(18.4, 44.8, 0.4, C("V"));
      path([[14, 50], [15.6, 51.6], [17.6, 52]], C("A"), 2);
    });
  }
  function nearLegs() {
    for (const [x, dx] of [[21, -5], [28, -1], [36, 5]]) {
      part(() => {
        cap(x, 49, x + dx, 52, 1.4, 1.2, legM);
        cap(x + dx, 52, x + dx + (dx < 0 ? -1 : 1), 58, 1.2, 0.7, legM);
        dot(x + dx, 52, 1.1, C("k"));
        for (let k = 0; k < 3; k++) stroke(x + dx, 53.4 + k * 1.4, x + dx - 1.4, 54 + k * 1.4, C("h"), 1);
      });
    }
  }
  const balls = [[11, 16, 5], [23, 9, 4.5], [39, 9, 4.5], [46, 19, 4]];
  function scene(f, ph) {
    const sw = Math.round(2 * Math.sin(ph * 2));
    const vib = f % 4 < 2 ? 0 : 2;
    L("plant", plant);
    L("wing" + vib, () => wingL(vib));
    L("farLegs", farLegs);
    L("body", body);
    L("front", front);
    L("nearLegs", nearLegs);
    const hubx = 29 + sw * 0.5, huby = 22;
    L("neck" + sw, () => { cap(27, 37, hubx, huby, 2.2, 1.5, thorax); path([[26.4, 35], [hubx - 0.6, huby + 2]], C("l"), 1, true); });
    balls.forEach(([x, y, r], i) => {
      const bx = x + sw, by = y + Math.round(Math.sin(ph * 2 + i * 1.5));
      L("stalk" + i + "_" + sw + "_" + by, () => cap(hubx, huby, bx, by, 1.2, 1, M("ijk", "soft")));
      L("ball" + i, () => {
        for (let k = 0; k < 9; k++) {
          const a = k * TAU / 9 + i;
          cap(30 + Math.cos(a) * (r - 0.5), 30 + Math.sin(a) * (r - 0.5), 30 + Math.cos(a) * (r + 2.6), 30 + Math.sin(a) * (r + 2.6), 0.75, 0.25, M("hij", "soft"));
        }
        part(() => {
          ell(30, 30, r, r, ball);
          ell(28.2, 28.2, r * 0.22, r * 0.2, C("p")); dot(27.9, 27.9, 0.45, C("W"));
          for (let k = 0; k < 5; k++) dot(30 + Math.cos(k * 1.3 + i) * r * 0.55, 30 + Math.sin(k * 1.3 + i) * r * 0.55, 0.4, C("j"), true);
        });
      }, bx - 30, by - 30);
    });
    L("hub" + sw, () => {
      cap(hubx + 1, huby + 2, 43 + sw, 29, 1.6, 1, M("ijk", "wood"));
      cap(43 + sw, 29, 58 + sw, 31, 1.2, 0.3, M("ijk", "wood"));
      for (let k = 0; k < 4; k++) stroke(45 + sw + k * 3, 29.3 + k * 0.4, 46 + sw + k * 3, 27.4 + k * 0.4, C("i"), 1);
      part(() => { ell(hubx, huby, 3.3, 3.3, hubM); dot(hubx - 1.1, huby - 1.1, 0.7, C("W")); });
    });
    path([[16, 39], [10, 37], [7, 33 + sw]], C("i"), 2);
    glint(6.6, 32.4 + sw, C("o"), 2); glint(6.3, 32 + sw, C("p"), 1);
    if (f % 4 < 2) { fleck(59, 29, 60.5, 28, C("H"), 2); fleck(61, 30.6, 62.6, 30.2, C("H"), 2); fleck(61.6, 34, 63, 34.8, C("H"), 2); }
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
return treehopper_hi;
}
]);
