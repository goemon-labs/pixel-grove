window.pixelBatch("5181-hi",[
function(){
const menpo_mask_hi = (() => {
  // 武者の面頬　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const lac = R("20080e 2c0c16 50141e 781e24 a6322c c8483a e0684c ff9a78", (x, y) => (vn(x * 1.5, y * 1.5) - 0.5) * 0.05 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.12 - 0.11, 18);
  const iron = R("15161f 23242f 454859 747a90 b2b9cc e8ecf6", T.metal, 14);
  const cord = R("8a5a14 c8922c ffd45c fff0b0", (x, y) => Math.sin((x + y) * 6) > 0.3 ? -0.18 : 0.06, 10);
  const hair = R("7a829c a9b2c8 d9dfec f4f6fc ffffff", (x, y) => (Math.sin(x * 4.2 + vn(x * 0.4, y * 0.4) * 9) > 0.5 ? -0.16 : 0.03), 12);
  const tooth = R("a89870 d8caa0 f4e8cc fffbea", null, 8);
  const breath = R("a9b2c8 d9dfec f4f6fc ffffff", T.soft, 8);
  const dark = hex("#14080c"), white = hex("#ffffff"), gold = hex("#ffd45c"), goldD = hex("#c8922c");

  function scene(f) {
    const ph = f * TAU / N;
    memo("base", () => {
      for (let k = 2; k >= 0; k--) {
        const y = 41 + k * 6, hw = 15 + k * 3;
        part(() => {
          poly([[34 - hw, y], [34 + hw, y], [34 + hw + 2, y + 7.6], [34 - hw - 2, y + 7.6]], iron, 1.4);
          box(34 - hw, y, 34 + hw + 0.5, y + 2.4, 0.6, lac, 0.8);
        });
        for (let x = 34 - hw + 3; x <= 34 + hw - 3; x += 5) {
          box(x - 0.2, y + 3.1, x + 1.8, y + 5.1, 0.8, cord, 0.6);
          line(x + 0.8, y + 5.2, x + 0.8, y + 6.6, lac.c[8]);
        }
        for (let x = 34 - hw + 0.5; x < 34 + hw; x += 2.5) line(x, y + 2.6, x, y + 7, iron.c[2]);
      }
      part(() => {
        path([[15, 22], [9, 30], [10, 40]], 1.6, 1.6, cord);
        path([[53, 22], [59, 30], [58, 40]], 1.6, 1.6, cord);
      });
      for (const x of [10, 58]) {
        part(() => ell(x, 40, 2.4, 2.2, cord));
        for (let k = -2; k <= 2; k++) line(x + k * 0.6, 41.6, x + k * 1.1, 46, k % 2 ? goldD : gold);
      }
      part(() => poly([[13, 16], [18, 14], [24, 19], [30, 18], [32, 15], [36, 15], [38, 18], [44, 19], [50, 14], [55, 16], [54, 29], [50, 38], [42, 46], [26, 46], [18, 38], [14, 29]], lac, 4));
      curve([[15, 16.5], [18.5, 15.6], [24, 20.4], [30.5, 19.6], [32.5, 16.4]], lac.c[15]);
      curve([[37.5, 19.6], [44, 20.4], [49.5, 15.8], [53.5, 16.8]], lac.c[12]);
      part(() => poly([[32, 17], [36, 17], [38, 22], [42, 26], [39, 28.5], [34, 26.5], [29, 28.5], [26, 26], [30, 22]], lac, 2.2));
      ell(30.6, 26.4, 1.5, 0.9, dark, 0.4);
      ell(37.6, 26.4, 1.5, 0.9, dark, -0.4);
      line(33.2, 18, 33.2, 23.4, lac.c[15], 2);
      curve([[28, 25], [30, 23.6], [31.4, 23.8]], lac.c[14]);
      for (const [s, m] of [[-1, 14], [1, 11]]) {
        curve(bez([34 + s * 16, 21], [34 + s * 9, 23], [34 + s * 12, 31], 10), lac.c[m], 3);
        curve(bez([34 + s * 16.6, 22.4], [34 + s * 10.4, 24], [34 + s * 13, 31.6], 10), lac.c[2]);
        curve(bez([34 + s * 17, 28], [34 + s * 14, 33], [34 + s * 15, 36], 6), lac.c[m - 3], 2);
      }
      for (const x of [17, 51]) {
        part(() => ell(x + 0.6, 25, 1.9, 1.9, cord));
        dot(x, 24.4, white, 2);
      }
      part(() => poly([[23, 33], [28, 31], [34, 32], [40, 31], [45, 33], [42, 40], [34, 42], [26, 40]], dark));
      curve([[23.4, 32.2], [28, 30.4], [34, 31.4], [40, 30.4], [44.6, 32.4]], lac.c[13], 2);
      curve([[26, 40.8], [34, 43], [42, 40.8]], lac.c[9], 2);
      ell(34, 39.4, 5, 2.2, lac.c[5]);
      line(34, 38, 34, 40.5, lac.c[2]);
      for (let x = 29; x <= 39; x += 3) {
        box(x - 0.9, 32.4, x + 1.4, 35.2, 0.5, tooth, 0.6);
        box(x - 0.9, 38.6, x + 1.4, 41, 0.5, tooth, 0.6);
      }
      part(() => poly([[24.6, 32.6], [29.4, 32.8], [26.6, 40]], tooth, 0.9, 0.9));
      part(() => poly([[38.6, 32.8], [43.4, 32.6], [41.4, 40]], tooth, 0.9, 0.9));
      part(() => poly([[27.8, 41.6], [31.4, 41.4], [29, 35.6]], tooth, 0.8, 0.72));
      part(() => poly([[36.6, 41.4], [40.2, 41.6], [39, 35.6]], tooth, 0.8, 0.72));
    });
    const q = Math.sin(ph * 2);
    for (const s of [-1, 1]) {
      const p = bez([34 + s * 2, 30], [34 + s * 11, 28], [34 + s * 14, 39 + q], 10);
      part(() => path(p, 2.1, 0.45, hair));
      curve(p.slice(1, 9).map(a => [a[0], a[1] - 0.6]), white);
      curve(bez([34 + s * 4, 31], [34 + s * 10, 31], [34 + s * 11, 37 + q * 0.6], 8), hair.c[5]);
    }
    memo("beard", () => {
      part(() => poly([[29, 43], [39, 43], [37.4, 48], [34, 52.6], [30.6, 48]], hair, 1.5));
      for (const x of [31.4, 33.4, 35.6, 37]) line(x, 44, 34 + (x - 34) * 0.4, 50.4, hair.c[x === 33.4 ? 11 : 3]);
    });
    const gx = -10 + f * 2;
    for (let y = 20; y < 144; y++) {
      const x0 = Math.round((gx + (60 - y / Z) / 3) * Z);
      for (let k = 0; k < 8; k++) {
        const x = x0 + k;
        if (x < 1 || x > SIZE - 2) continue;
        const i = y * SIZE + x, c = fb[i];
        if (c && (c & 255) + ((c >> 8) & 255) < 420) fb[i] = mix(c, hex("#ffb498"), k > 2 && k < 5 ? 0.32 : 0.16);
      }
    }
    for (const s of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const p = ((f + (s > 0 ? 6 : 0)) / 24 + k * 0.5) % 1;
        const x = 34 + s * (18 + p * 8), y = 37 - p * 9;
        const r = 0.8 + Math.sin(p * Math.PI) * 2.6;
        if (p < 0.9) part(() => {
          ell(x, y, r, r * 0.8, breath);
          ell(x + s * r * 0.8, y - 1, r * 0.6, r * 0.55, breath);
          ell(x - s * r * 0.6, y + 0.8, r * 0.45, r * 0.4, breath);
        });
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return menpo_mask_hi;
},
function(){
const talos_giant_hi = (() => {
  // 青銅の番人タロス　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const bronzeTex = (x, y) => {
    const v = vn(x * 0.9, y * 0.9);
    return (v - 0.5) * 0.18 + (vn(x * 3, y * 3) > 0.75 ? 0.1 : 0);
  };
  const bronze = R("2e170c 4a2814 7a461e ab692a d8953e f8c870 ffeab0", bronzeTex, 18);
  const bronzeB = R("2a140a 4a2814 6a3a18 8e5422 b87630 d8953e", bronzeTex, 14);
  const stone = R("2c2836 45404e 6a6474 938c9a beb8c2 dcd8e0", T.stone, 14);
  const verd = [hex("#2e7a68"), hex("#54b496"), hex("#a2e4c4")];
  const heat = R("c8261a ff6a1c ffb52e fff098 fffbe4", null, 12);
  const dust = R("a08c6c c9b594 ece0c4 fff6e0", T.soft, 8);

  // 緑青の斑点（すでに描いた青銅の上だけに塗る）
  function patina(list) {
    list.forEach(([px, py, r], k) => {
      area(px - r * 1.3, py - r, px + r * 1.3, py + r, (lx, ly, x, y) => {
        if (!cur.d[y * SIZE + x]) return 0;
        const dx = (lx - px) / r, dy = (ly - py) / r;
        const n = vn(lx * 2.2 + k, ly * 2.2), q = dx * dx * 0.7 + dy * dy * 1.6 + (vn(lx * 1.1, ly * 1.1 + k) - 0.5) * 1.6;
        if (q > 0.85 || n < 0.34) return 0;
        return verd[n > 0.7 && dy < 0 ? 2 : n < 0.48 || dy > 0.3 ? 0 : 1];
      });
    });
  }
  function rivet(x, y) { dot(x, y, bronze.c[2], 3); dot(x - 0.2, y - 0.2, bronze.c[15], 2); }

  function scene(f) {
    const ph = f * TAU / N, u = f / N;
    const lift = u < 0.4 ? Math.sin(u / 0.4 * Math.PI) * 5 : 0;
    const shake = u >= 0.4 && u < 0.52 ? (f % 2) : 0;
    const b = shake + (u >= 0.4 ? 0 : -Math.round(lift / 4));
    part(() => {
      cap(28, 44 + b, 23, 52, 5, 4.4, bronze);
      cap(23, 52, 22, 59, 4.4, 4, bronze);
      poly([[14, 62.5], [17, 56.8], [27, 56.8], [28.5, 62.5]], bronze, 1.6);
      part(() => ell(23, 52, 3.4, 3, bronze));
      patina([[19, 56, 2.2], [24, 48, 1.8]]);
    });
    part(() => {
      cap(40, 44 + b, 45 + lift * 0.3, 52 - lift, 5, 4.4, bronzeB);
      cap(45 + lift * 0.3, 52 - lift, 46, 59 - lift, 4.4, 4, bronzeB);
      poly([[41, 62.5 - lift], [42, 56.8 - lift], [52, 56.8 - lift], [55.5, 62.5 - lift]], bronzeB, 1.6);
      part(() => ell(45 + lift * 0.3, 52 - lift, 3.4, 3, bronzeB));
      patina([[46, 54 - lift, 2.2], [50, 58 - lift, 1.8]]);
    });
    const dy = Math.round(b * Z);
    memo("torso", () => {
      part(() => {
        poly([[19, 28], [49, 28], [46, 39], [43, 44], [25, 44], [22, 39]], bronze, 3);
        curve([[22, 37], [28, 40], [34, 38], [40, 40], [46, 37]], bronze.c[3]);
        curve([[22, 38], [28, 41], [34, 39], [40, 41], [46, 38]], bronze.c[13]);
        patina([[27, 41, 2.6], [41, 42, 2], [38, 30, 1.6]]);
      });
      part(() => {
        poly([[25, 43], [43, 43], [45, 48], [34, 50], [23, 48]], bronze, 1.6);
        for (const x of [29, 34, 39]) line(x, 45, x, 48.6, bronze.c[2], 2);
        for (const x of [26, 31.5, 36.5, 42]) rivet(x, 44.6);
      });
    }, 0, dy);
    const hot = (Math.sin(ph * 3) + 1) / 2;
    const crack = [[34, 30], [32, 34], [35, 37], [33, 40], [34, 43]].map(p => [p[0], p[1] + b]);
    if (hot > 0.55) ell(34, 36 + b, 2.6 + hot, 3 + hot, (v, lx, ly, x, y) => ((x + y) & 1 ? heat.c[1] : 0));
    curve(crack, heat.c[hot > 0.5 ? 2 : 0], 5);
    curve([[32, 34 + b], [29, 34 + b], [26, 35.4 + b]], heat.c[hot > 0.5 ? 2 : 0], 2);
    curve([[35, 37 + b], [38, 35.6 + b], [42, 36 + b]], heat.c[hot > 0.5 ? 2 : 0], 2);
    curve(crack, heat.c[Math.floor(3 + hot * 5)], 3);
    curve(crack, heat.c[Math.floor(6 + hot * 5)], 1);
    memo("top", () => {
      part(() => {
        poly([[14, 16], [17, 9], [27, 6], [40, 7], [51, 10], [55, 17], [47, 23], [30, 24], [20, 22]], stone, 3.4);
        curve([[27, 7], [31, 13], [29, 18]], stone.c[1], 2);
        curve([[31, 13], [37, 15], [39, 18]], stone.c[2]);
        curve([[44, 9], [42, 15], [47, 19]], stone.c[1], 2);
        curve([[27.8, 7], [31.8, 13], [29.8, 18]], stone.c[11]);
        curve([[18, 12], [23, 9], [27, 8]], stone.c[12]);
        curve([[34, 7.6], [40, 8.2], [46, 9.6]], stone.c[12]);
      });
      for (const s of [-1, 1]) {
        const m = s < 0 ? bronze : bronzeB;
        part(() => {
          cap(34 + s * 15, 31, 34 + s * 23, 27, 4.6, 3.8, m);
          cap(34 + s * 23, 27, 34 + s * 19, 17, 3.6, 3.4, m);
          part(() => ell(34 + s * 22.6, 26.6, 3, 3, m));
          patina([[34 + s * 21, 28, 1.8], [34 + s * 22, 20, 1.5]]);
        });
        part(() => {
          ell(34 + s * 19, 17, 4.5, 4.1, m);
          for (let k = -1; k <= 1; k++) line(34 + s * 19 + k * 2, 13.6, 34 + s * 19 + k * 2.2, 16.4, m.c[2]);
        });
        part(() => {
          ell(34 + s * 15, 31, 5.7, 5.1, m);
          rivet(34 + s * 15, 31);
          curve([[34 + s * 15 - 4, 33], [34 + s * 15, 34.4], [34 + s * 15 + 4, 33]], m.c[2]);
          patina([[34 + s * 16, 28.6, 2]]);
        });
      }
      part(() => {
        ell(34, 24, 7.1, 6.7, bronze);
        box(28.6, 26.6, 40, 31.4, 1.6, bronze, 1.4);
      });
      part(() => poly([[32.4, 14], [35.8, 14], [37.2, 21], [31, 21]], bronze, 1.2));
      box(28.8, 23.4, 39.8, 26.4, 1, bronze.c[1], 0);
      line(34.2, 26, 34.2, 30.4, bronze.c[1], 2);
      line(30, 28.6, 33, 29, bronze.c[3]);
      line(35.6, 29, 38.6, 28.6, bronze.c[3]);
    }, 0, dy);
    for (const x of [30, 35.8]) {
      box(x, 24, x + 2.8, 26, 0.5, heat.c[hot > 0.5 ? 9 : 6], 0);
      dot(x + 1.4, 25, heat.c[11], 2);
    }
    if (u >= 0.4 && u < 0.62) {
      const p = (u - 0.4) / 0.22;
      for (const [x, s] of [[43, -1], [55, 1]]) {
        const r = 3.4 - p * 2;
        part(() => {
          ell(x + s * p * 5, 61 - p * 4, r, r * 0.8, dust);
          ell(x + s * p * 2, 62 - p * 2, r * 0.7, r * 0.6, dust);
        });
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return talos_giant_hi;
},
function(){
const mokumokuren_hi = (() => {
  // 目だらけ障子の目目連　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const paper = R("a8977a c8b898 e2d6b8 f4ecd6 fdf8ea", (x, y) => (vn(x * 1.8, y * 1.8) - 0.5) * 0.09 + (vn(x * 0.25, y * 0.25) - 0.5) * 0.2, 14);
  const woodH = R("2a170e 3e2416 643c22 8f5c33 bd8a52 d8a86e", T.grain, 14);
  const woodV = R("2a170e 3e2416 643c22 8f5c33 bd8a52 d8a86e", T.vgrain, 14);
  const eyeW = R("9a86b0 dccfe8 f4ecfa ffffff", null, 10);
  const dark = hex("#1c1024"), lid = hex("#3a2448"), white = hex("#ffffff"), vein = hex("#e89090");
  const irises = {
    ij: R("7a3e0c d8871c ffc83e ffe58a", null, 10), kl: R("5a1018 b4303a f07a6c ffb4a0", null, 10),
    mn: R("3e2038 7a4a68 a87090 d4a0bc", null, 10)
  };
  const eyes = [
    [20, 15, 6, 4.6, 6, "ij"], [35, 27, 6.4, 5, 22, "kl"], [49, 27, 4.6, 3.8, 34, "ij"],
    [20, 38, 5, 4, 40, "mn"], [49, 49, 6, 4.4, 14, "ij"], [35, 15, 4, 3.2, 30, "mn"],
    [20, 27, 3.4, 2.6, 2, "kl"], [49, 38, 5.4, 4, 44, "kl"], [35, 38, 3.6, 2.8, 18, "ij"], [23, 50, 3.6, 2.8, 26, "mn"]
  ];

  function frameArt() {
    box(12, 9, 57, 56, 0.3, paper, 0, 0.74);
    for (const x of [13, 29, 44]) for (const y of [10, 23, 34, 45]) {
      line(x, y + 0.2, x + 12, y + 0.2, paper.c[4]);
      line(x, y + 0.2, x, y + 8, paper.c[5]);
    }
    part(() => {
      box(9, 6, 60, 10.2, 0.6, woodH, 1.2);
      box(9, 54.8, 60, 60.4, 0.6, woodH, 1.2, 0.46);
    });
    part(() => {
      box(9, 6, 13.2, 60.4, 0.6, woodV, 1.2);
      box(55.8, 6, 60, 60.4, 0.6, woodV, 1.2, 0.44);
    });
    for (const x of [27, 42]) part(() => box(x, 10, x + 2.2, 55, 0.4, woodV, 0.8));
    for (const y of [21, 32, 43]) part(() => box(13, y, 56, y + 2.2, 0.4, woodH, 0.8));
    part(() => {
      box(10, 60.2, 19.5, 63.4, 0.8, woodH, 0.9, 0.4);
      box(49.5, 60.2, 59, 63.4, 0.8, woodH, 0.9, 0.4);
    });
    for (const [x, y] of [[11, 8], [57.8, 8], [11, 57.4], [57.8, 57.4]]) {
      dot(x, y, woodH.c[1], 3);
      dot(x - 0.2, y - 0.2, woodH.c[13], 2);
    }
    part(() => poly([[29, 46], [34, 44], [36, 48], [41, 46], [39, 51], [41, 54.6], [34, 52], [30, 54.6], [32, 50]], dark));
    part(() => poly([[45, 10], [55.8, 10], [55.8, 18], [51, 14], [49, 17], [48, 12]], dark));
    part(() => poly([[13, 45], [18, 47], [15, 50], [19, 54.8], [13, 54.8]], dark));
    part(() => poly([[36, 46], [40.4, 47], [37, 50.4]], paper, 0.8));
    curve([[29.4, 46.2], [34, 44.6], [36, 48.4], [40.6, 46.6]], paper.c[13]);
    curve([[45.4, 10.4], [48, 12], [49, 16.6], [51, 14], [55.4, 17.6]], paper.c[12]);
    curve([[13.4, 45.4], [18, 47], [15, 50], [18.8, 54]], paper.c[13]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    memo("frame", frameArt);
    const lx = Math.sin(ph) * 1.6, ly = Math.sin(ph * 2) * 0.8;
    eyes.forEach(([x, y, rx, ry, at, iris], n) => {
      const d = (f - at + N) % N;
      const open = d === 0 || d === 4 ? 0.55 : d >= 1 && d <= 3 ? 0 : 1;
      const big = 1 + (n % 3 === 1 ? Math.round(Math.sin(ph * 2 + n)) * 0.08 : 0);
      if (open === 0) {
        curve(bez([x - rx, y], [x, y + 4], [x + rx, y], 8), dark, 2);
        curve(bez([x - rx, y - 1], [x, y + 1.6], [x + rx, y - 1], 8), paper.c[3]);
        for (const k of [-2, 0, 2]) line(x + k, y + 2.2 - Math.abs(k) * 0.2, x + k * 1.5, y + 3.8 - Math.abs(k) * 0.2, dark);
        return;
      }
      const w = rx * big, h = ry * open * big;
      part(() => poly([[x - w - 0.6, y], [x - w * 0.6, y - h * 0.86], [x, y - h - 0.1], [x + w * 0.6, y - h * 0.86], [x + w + 0.6, y], [x + w * 0.6, y + h * 0.86], [x, y + h + 0.1], [x - w * 0.6, y + h * 0.86]], (v, px, py, sx, sy) => {
        const a = (px - x) / w, c = (py - y) / h;
        return tone(eyeW, 0.98 - (a * a + c * c) * 0.36 - (c < -0.5 ? 0.22 : 0), sx, sy, px, py);
      }));
      curve([[x - w, y], [x - w * 0.6, y + 0.3], [x - w * 0.42, y - 0.3]], vein);
      curve([[x + w, y - 0.3], [x + w * 0.6, y - 0.1], [x + w * 0.4, y + 0.5]], vein);
      const dx = n % 4 === 3 ? -lx : lx;
      const ix = x + dx, iy = y + ly * 0.6, ir = ry * 0.8, m = irises[iris];
      area(x - w, y - h, x + w, y + h, (px, py, sx, sy) => {
        const a = (px - ix) / ir, c = (py - iy) / (ir * 1.04), q = a * a + c * c;
        if (q > 1 || ((px - x) / w) ** 2 + ((py - y) / h) ** 2 > 0.88) return 0;
        if (q < 0.22) return dark;
        if (q > 0.76) return m.c[1];
        const spoke = Math.sin(Math.atan2(c, a) * 11) * 0.1;
        return tone(m, 0.46 + c * 0.4 + spoke, sx, sy, px, py);
      });
      if (h > 2) {
        dot(ix - ir * 0.36, iy - ir * 0.36, white, ry > 3.4 ? 3 : 2);
        dot(ix + ir * 0.38, iy + ir * 0.34, white);
      }
      curve(bez([x - w - 0.4, y - 0.4], [x, y - h * 2.05], [x + w + 0.4, y - 0.4], 10), lid, 2);
      curve(bez([x - w * 0.8, y - h - 0.4], [x, y - h * 1.9], [x + w * 0.8, y - h - 0.4], 8), paper.c[2]);
    });
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return mokumokuren_hi;
},
function(){
const sashigane_hi = (() => {
  // 大工の曲尺　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const board = R("a86e34 c4884a d99c58 e8b46e f0c480 fbe0a8", (x, y) => {
    const w = y + Math.sin(x * 0.13) * 2 + vn(x * 0.08, y * 0.3) * 5;
    return (Math.sin(w * 1.5) > 0.82 ? -0.2 : Math.sin(w * 0.5) * 0.07) + (vn(x * 0.7, y * 3.5) - 0.5) * 0.14;
  }, 16);
  const side = R("5e3818 8a5428 b5763c c99050", (x, y) => T.vgrain(x * 0.8, y) * 1.2, 10);
  const steel = R("5a6278 8d97ae bcc6da d4dcec e6edf8 ffffff", (x, y) => (vn(x * 0.25, y * 4) - 0.5) * 0.14 + (vn(x * 4, y * 0.25) - 0.5) * 0.08, 16);
  const yellow = R("a86a0c e09a14 ffd83a ffee90", null, 10), ferrule = R("5a6278 8d97ae e6edf8 ffffff", (x, y) => Math.sin((x - y) * 4.4) > 0.5 ? -0.3 : 0, 10);
  const eraser = R("9a2430 d8383c f07a5a ffb098", T.soft, 10), tipW = R("b5763c f0c480 fbe0a8", null, 8);
  const gr = hex("#46505e"), lead = hex("#2a2a3c"), white = hex("#ffffff"), cy1 = hex("#38b8e8"), cy2 = hex("#b4f0ff");

  function scene(f) {
    memo("board", () => {
      part(() => box(7, 9, 62.4, 55.6, 1, board, 1.4));
      part(() => box(7, 55.2, 62.4, 61.6, 1, side, 1.4));
      ell(52, 20, 3.2, 2.1, side);
      ell(52, 20, 1.6, 0.9, side.c[0]);
      for (const r of [4.4, 5.8]) {
        for (let a = 0.2; a < TAU; a += 0.06) if (Math.sin(a * 3 + r) > -0.3) dot(52 + Math.cos(a) * r, 20 + Math.sin(a) * r * 0.55, board.c[5]);
      }
      for (let x = 10; x < 60; x += 6.5) line(x, 57 + rnd(x | 0, 2) * 3, x + 2.5, 57 + rnd(x | 0, 2) * 3, side.c[1]);
      part(() => {
        poly([[11, 12], [18.4, 12], [18.4, 43], [50.4, 43], [50.4, 50.4], [11, 50.4]], steel, 1.2);
        curve([[11.8, 13], [11.8, 49.4]], steel.c[15]);
        curve([[11.8, 49.6], [49.6, 49.6]], steel.c[4]);
      });
      for (let y = 14, i = 0; y <= 42; y += 1.5, i++) line(18, y, i % 6 === 0 ? 14 : i % 2 ? 16.8 : 15.8, y, gr);
      for (let x = 21, i = 0; x <= 49; x += 1.5, i++) line(x, 43.4, x, i % 6 === 0 ? 47.4 : i % 2 ? 44.6 : 45.6, gr);
      part(() => ell(14.8, 46.6, 1.7, 1.7, steel.c[2]));
      dot(14.4, 46.2, steel.c[15], 2);
    });
    const draw = Math.min(1, f / 30);
    const L1 = 20, L2 = 27, L = L1 + L2;
    const pos = l => l <= L1 ? [21, 20 + l] : [21 + (l - L1), 40];
    const erase = f >= 41 ? (f - 41) / 7 : 0;
    const n = draw * L;
    const glow = f >= 30 && f < 41 && f % 4 < 3;
    const e0 = erase * L;
    if (n - e0 > 0.3) {
      const pts = [pos(e0)];
      if (e0 < L1 && n > L1) pts.push(pos(L1));
      pts.push(pos(n));
      if (glow) {
        curve(pts, cy1, 5);
        curve(pts, cy2, 3);
        curve(pts, white, 1);
      } else {
        curve(pts, gr, 3);
        curve(pts, lead, 2);
      }
    }
    let tip;
    if (f <= 30) tip = pos(n);
    else {
      const u = (f - 30) / 18, e = u * u * (3 - 2 * u);
      const a = pos(L), s = pos(0);
      tip = [a[0] + (s[0] - a[0]) * e, a[1] + (s[1] - a[1]) * e - Math.sin(u * Math.PI) * 6];
    }
    const [tx, ty] = tip;
    const at = (d, o) => [tx + d * 0.707 + (o || 0) * 0.707, ty - d * 0.707 + (o || 0) * 0.707];
    part(() => {
      const a = at(4), b = at(12), c = at(14.5), e = at(17);
      cap(a[0], a[1], b[0], b[1], 2.8, 2.8, yellow);
      const l0 = at(5, -0.7), l1 = at(12, -0.7);
      line(l0[0], l0[1], l1[0], l1[1], yellow.c[9]);
      const m0 = at(5, 1), m1 = at(12, 1);
      line(m0[0], m0[1], m1[0], m1[1], yellow.c[2]);
      cap(c[0], c[1], e[0], e[1], 2.8, 2.6, eraser);
      cap(b[0], b[1], c[0], c[1], 2.95, 2.95, ferrule);
      poly([[tx, ty], at(5.4, -2.7), at(4.6, 0), at(5.4, 2.7)], tipW, 1);
      poly([[tx, ty], at(2, -1), at(2, 1)], lead);
    });
    if (glow) {
      glint(21, 40, f % 8 < 4 ? 7 : 4, cy2, white);
      glint(f < 36 ? 21 : 48, f < 36 ? 20 : 40, 4, cy2, white);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return sashigane_hi;
},
function(){
const sheep_shears_hi = (() => {
  // 羊毛刈りの握りばさみ　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const steel = R("262c40 3a4054 646d88 98a2bc cdd6ea ffffff", T.metal, 16);
  const steelB = R("20263a 3a4054 505a74 747e9a 98a2bc cdd6ea", T.metal, 14);
  const leather = R("3e2012 6a3a20 9a5c30 c8884a e8b47a", T.cloth, 12);
  const wool = R("8a80a0 b9b0c4 ded6e2 f8f2ee ffffff", (x, y) => (vn(x * 1.3, y * 1.3) - 0.5) * 0.26 + (vn(x * 3, y * 3) - 0.5) * 0.14, 14);
  const white = hex("#ffffff"), o2 = hex("#98a2bc"), p2 = hex("#cdd6ea");

  function tuft(x, y, r) {
    part(() => {
      for (const [dx, dy, k] of [[-1, 0.2, 0.75], [1, 0.1, 0.75], [-0.4, -0.7, 0.7], [0.5, -0.6, 0.65], [0, 0, 1], [0.1, 0.6, 0.75]]) {
        ell(x + dx * r, y + dy * r, r * k, r * k * 0.9, wool);
      }
      for (const [dx, dy] of [[-0.6, -0.2], [0.2, -0.5], [0.5, 0.3], [-0.2, 0.45]]) {
        const cx = x + dx * r, cy = y + dy * r;
        curve([[cx - r * 0.24, cy], [cx - r * 0.08, cy + r * 0.16], [cx + r * 0.18, cy + r * 0.1]], wool.c[5]);
      }
    });
  }

  function scene(f) {
    const phase = f % 24;
    const open = phase < 10 ? 1 : phase < 13 ? [0.6, 0.25, 0][phase - 10] : phase < 17 ? 0 : Math.min(1, (phase - 16) / 7);
    const gap = 1 + open * 8;
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const s = k ? 1 : -1;
      const x = 34 + s * (11 + Math.sin(p * Math.PI * 0.5) * 7 + Math.sin(p * 9) * 1.5);
      const y = 16 + p * 39;
      tuft(x, y, p < 0.12 ? 3 + p * 15 : 4.8);
    }
    memo("floor", () => {
      tuft(34, 58, 4.5);
      tuft(25, 59, 3.4);
      tuft(43, 59, 3.4);
    });
    const hx = 3 + open * 3;
    part(() => {
      path([[34 - hx, 37], [34 - hx - 3, 39.6], [34 - hx - 5, 43], [34 - hx - 4.8, 46], [34 - hx - 4, 49], [29, 53], [31.5, 54], [34, 54.3], [36.5, 54], [39, 53], [34 + hx + 4, 49], [34 + hx + 4.8, 46], [34 + hx + 5, 43], [34 + hx + 3, 39.6], [34 + hx, 37]], 2.6, 2.6, steel);
    });
    for (const s of [1, -1]) {
      const bx = 34 - s * hx, tip = 34 + s * gap;
      const m = s < 0 ? steel : steelB;
      part(() => {
        cap(bx, 37, 34 - s * 2, 30, 2.6, 2.6, m);
        poly([[34 - s * 5, 32], [34 + s * 3, 30], [tip + s * 3, 18], [tip, 6.8], [tip - s * 2, 15]], m, 2);
      });
      line(tip - s * 0.4, 9, tip - s * 2, 15.4, white);
      line(tip - s * 2, 15.4, 34 - s * 3.6, 29.6, white);
      line(tip + s * 0.6, 11, tip + s * 2.2, 18, p2);
      line(tip + s * 2.2, 18, 34 + s * 2.4, 29, o2);
      line(tip + s * 0.4, 17, 34, 29, steel.c[2]);
    }
    part(() => ell(34, 31.5, 1.7, 1.7, steel));
    dot(33.6, 31.1, white, 2);
    dot(34.5, 32, steel.c[2], 2);
    for (const s of [-1, 1]) {
      const x = 34 + s * (hx + 5);
      part(() => {
        cap(x, 43, 34 + s * (hx + 4.4), 49, 3.2, 3.2, leather);
        for (let k = 0; k < 4; k++) {
          line(x - 3, 43.6 + k * 1.8, x + 3, 42.4 + k * 1.8, leather.c[1], 2);
          line(x - 2.6, 44.3 + k * 1.8, x + 0.4, 43.7 + k * 1.8, leather.c[10]);
        }
      });
    }
    if (phase >= 12 && phase < 16) {
      glint(34, 8, phase === 13 || phase === 14 ? 7 : 4, p2, white);
      for (const [x, y, dx] of [[28, 10, -1], [40, 10, 1], [27, 14, -1], [41, 14, 1]]) {
        line(x, y, x + dx * 2.4, y - (y < 12 ? 1.6 : 0), o2, 2);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return sheep_shears_hi;
},
function(){
const knitting_needles_hi = (() => {
  // 編み針と編みかけ　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const yarn = R("500a18 6e1020 a81c30 dc3440 ff6a62 ffa08c ffd0c0", (x, y) => (vn(x * 2.6, y * 2.6) - 0.5) * 0.14, 16);
  const wood = R("5a3414 7a4a22 b47a3a e4b266 fbe2a4 fff4d0", T.grain, 14);
  const white = hex("#ffffff"), spark = hex("#fbe2a4");

  // 毛糸のより目
  function strand(p, r, k) {
    part(() => {
      path(p, r, r, yarn);
    });
    for (let i = k || 0; i < p.length - 1; i += 2) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d * r * 0.7, ny = dx / d * r * 0.7;
      line(p[i][0] + nx - dx * 0.2, p[i][1] + ny - dy * 0.2, p[i][0] - nx + dx * 0.2, p[i][1] - ny + dy * 0.2, yarn.c[4]);
    }
  }
  function needle(ax, ay, bx, by) {
    part(() => {
      cap(ax, ay, bx, by, 2.1, 1.6, wood);
      const d = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / d, uy = (by - ay) / d;
      line(ax + ux * 3 + uy * 0.8, ay + uy * 3 - ux * 0.8, bx - ux * 3 + uy * 0.7, by - uy * 3 - ux * 0.7, wood.c[11]);
      part(() => ell(ax, ay, 3.2, 3.2, wood));
      cap(ax + ux * 3.4, ay + uy * 3.4, ax + ux * 4.6, ay + uy * 4.6, 2.5, 2.5, wood);
    });
    dot(ax - 1.1, ay - 1.1, white, 3);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const rows = 4 + Math.floor(f / 12);
    const click = [0, 1, 2, 1][Math.floor(f / 3) % 4] * 0.8;
    const x0 = 9, x1 = 40, y0 = 22, y1 = y0 + rows * 5;
    memo("knit" + rows, () => {
      part(() => area(x0, y0, x1, y1 + 2.4, (x, y, px, py) => {
        const cw = 5.17, cu = (x - x0) % cw, col = Math.floor((x - x0) / cw);
        const wave = Math.sin(cu / cw * Math.PI);
        if (y > y1 + wave * 1.8) return 0;
        const half = cu < cw / 2 ? cu : cw - cu;
        let v = (y - y0 + half * 1.15) % 2.6;
        if (v < 0) v += 2.6;
        let s = 0.66 - (x - x0) / (x1 - x0) * 0.28 - (y - y0) / 60;
        const side = Math.abs(cu - cw / 2) / (cw / 2);
        if (side > 0.86) s -= 0.42;
        else if (Math.abs(cu - cw / 2) < 0.34) s -= 0.3;
        else s += v < 0.9 ? 0.18 : v > 2 ? -0.22 : 0;
        return tone(yarn, s + (vn(x * 2, y * 2) - 0.5) * 0.12, px, py, x, y);
      }));
    });
    part(() => ell(48, 49, 13, 12.5, yarn));
    const rot = Math.sin(ph) * 1.5;
    area(35.4, 36.8, 60.6, 61.2, (x, y, px, py) => {
      const nx = (x - 48) / 12.7, ny = (y - 49) / 12.2, q = nx * nx + ny * ny;
      if (q > 0.97) return 0;
      const zone = nx * 0.6 - ny * 0.8;
      const a = zone > 0.34 ? (y + x * 0.9 + rot) : zone < -0.4 ? (y * 0.3 + x + rot) : (y - x * 0.55 + rot * 1.4 + Math.sin(x * 0.2) * 2);
      let m = a % 2.3;
      if (m < 0) m += 2.3;
      const v = lit(nx, ny, Math.sqrt(1 - q)) + (m < 0.6 ? -0.24 : m < 1.3 ? 0.12 : 0);
      return tone(yarn, v, px, py, x, y);
    });
    curve([[41, 41.4], [44, 39], [47.4, 38]], yarn.c[14], 2);
    strand(bez([39, 24], [56 + Math.sin(ph * 2) * 3, 24], [52, 38], 16), 1.25);
    strand(bez([40, 58], [30, 64], [20, 58 - Math.sin(ph) * 2], 12), 1.25);
    needle(59 - click, 9, 17 - click, 28);
    needle(9 + click, 8, 46 + click, 27);
    for (let x = 14; x <= 34; x += 5) {
      const y = 22 + (x - 14) * 0.05;
      part(() => cap(x, y - 1, x + 1, y + 3, 1.6, 1.6, yarn));
      line(x - 0.5, y - 0.8, x + 0.2, y + 2, yarn.c[13]);
    }
    if (f % 12 < 5) glint(37, 16, f % 12 < 2 ? 5 : 3, spark, white);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return knitting_needles_hi;
},
function(){
const lacquer_artisan_hi = (() => {
  // 漆塗りの職人　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const indigo = R("0c1230 141c48 22306c 32489a 4c6ac0 7894de", (x, y) => T.cloth(x, y) + (rnd(Math.floor(x * 2.4), Math.floor(y * 2.4)) > 0.92 ? 0.14 : 0), 16);
  const skin = R("8a4630 b86a44 e09a6c fac498 ffe0bc fff0d8", T.skin, 16);
  const hair = R("160e12 2a1a1c 4c302c 705048 94706a", (x, y) => (Math.sin(x * 4 + vn(x * 0.5, y * 0.5) * 6) > 0.6 ? -0.14 : 0.02), 12);
  const band = R("9a90b4 b8b0cc e8e4f0 ffffff", T.cloth, 10);
  const urushi = R("3a0410 6a0e18 a8161e e0302a ff6e52 ffa890", null, 16);
  const wood = R("5a3418 8a5a2c c89248 ecc078", T.grain, 10);
  const bristle = R("160e12 2a1a1c 4c302c 705048", T.vgrain, 8);
  const white = hex("#ffffff"), K = hex("#251728"), cheek = hex("#f2a0a0"), mouth = hex("#6a0e18");

  function scene(f) {
    const ph = f * TAU / N;
    const nod = Math.sin(ph) * 0.8, ny0 = Math.round(nod * Z);
    memo("body", () => {
      part(() => poly([[20, 32], [48, 32], [54, 44], [55, 57], [13, 57], [14, 44]], indigo, 4));
      part(() => poly([[29, 31], [39, 31], [34, 41]], skin, 1));
      curve([[28, 31.6], [32, 39], [36, 44.4]], indigo.c[13], 4);
      curve([[40, 31.6], [36, 38], [34, 41.4]], indigo.c[2], 4);
      curve([[27, 32], [31, 39.6], [35, 45]], band.c[2]);
      curve([[22, 40], [23, 47], [21, 52]], indigo.c[2], 2);
      curve([[46, 42], [45, 49], [48, 53]], indigo.c[2], 2);
      part(() => {
        ell(21, 57, 13, 6, indigo);
        ell(47, 57, 13, 6, indigo);
      });
      curve([[11, 58], [19, 54.6], [29, 57]], indigo.c[2], 2);
      curve([[39, 57], [49, 54.6], [57, 58]], indigo.c[2], 2);
    });
    memo("head", () => {
      part(() => ell(34, 21, 13, 12, skin));
      part(() => {
        ell(21, 23, 2.4, 3, skin);
        ell(47, 23, 2.4, 3, skin);
      });
      curve([[20.6, 22], [21.6, 23], [21, 24.6]], skin.c[3]);
      curve([[47.4, 22], [46.4, 23], [47, 24.6]], skin.c[3]);
      part(() => area(19, 6, 49, 25, (lx, ly, x, y) => {
        const nx = (lx - 34) / 14.2, ny = (ly - 20) / 13.2, q = nx * nx + ny * ny;
        if (q > 1) return 0;
        if (ly > 16.4 + Math.sin(lx * 2.2) * 0.5 && Math.abs(lx - 34) < 11) return 0;
        return tone(hair, lit(nx, ny, Math.sqrt(1 - q)), x, y, lx, ly);
      }));
      part(() => box(19.8, 12.8, 48.4, 17.4, 1.6, band, 1.6));
      curve([[21, 16], [34, 15.4], [47, 16]], band.c[2]);
      part(() => {
        poly([[46, 14], [55.4, 11], [52, 16], [56.4, 20], [47, 18]], band, 1.2);
        ell(47.4, 15.6, 1.8, 2, band);
      });
      curve([[48, 15.4], [53, 13]], band.c[2]);
      curve([[25.6, 20.2], [28, 19], [30.6, 19.2]], hair.c[2], 2);
      curve([[37.4, 19.2], [40, 19], [42.4, 20.2]], hair.c[2], 2);
      for (const x of [28, 40]) {
        curve([[x - 2.2, 22.6], [x - 0.8, 23.8], [x + 0.8, 23.8], [x + 2.2, 22.6]], K, 2);
        line(x - 1.4, 24.6, x + 1.4, 24.6, skin.c[5]);
      }
      for (const x of [25, 43.6]) ell(x, 27, 2.3, 1.2, (v, lx, ly, px, py) => ((px + py) & 1 ? cheek : 0));
      curve([[33.6, 23.4], [34.8, 25.6], [33.4, 26.2]], skin.c[4]);
      curve([[31.8, 28.8], [33, 29.6], [35, 29.6], [36.2, 28.8]], mouth);
    }, 0, ny0);
    part(() => {
      cap(19, 37, 16, 49, 5, 4.4, indigo);
      curve([[13.4, 46], [16, 47], [19.6, 46.4]], indigo.c[3]);
    });
    const cx = 29, cy = 44;
    memo("bowl", () => {
      part(() => {
        poly([[cx - 13, cy], [cx + 13, cy], [cx + 10, cy + 6], [cx + 5, cy + 9.4], [cx - 5, cy + 9.4], [cx - 10, cy + 6]], (v, lx, ly, x, y) => {
          const n = (lx - cx) / 13.5;
          return tone(urushi, 0.62 - n * 0.3 - (ly - cy) / 34 - n * n * 0.18, x, y, lx, ly);
        });
        box(cx - 5.2, cy + 9, cx + 5.8, cy + 12.4, 0.8, urushi, 1, 0.3);
      });
      part(() => ell(cx, cy, 14, 5, urushi));
      ell(cx, cy + 0.9, 11.4, 3.2, (v, lx, ly, x, y) => tone(urushi, 0.56 + (ly - cy - 1) * 0.07 - (lx - cx) * 0.008, x, y, lx, ly));
      curve([[cx - 8, cy + 1], [cx - 4, cy + 2.4], [cx + 2, cy + 2.6]], urushi.c[13], 2);
      curve([[cx - 11, cy + 9.2], [cx, cy + 9.6], [cx + 11, cy + 9.2]], hex("#ffd45c"));
    });
    for (let k = -1; k <= 1; k++) {
      const x = cx + Math.sin(ph * 2 + k * 2.1) * 9;
      line(x, cy + 5.6, x, cy + 8.2, urushi.c[11], 2);
    }
    curve([[cx - 9, cy + 5], [cx - 7.6, cy + 7]], white, 2);
    for (let k = 0; k < 22; k++) {
      const a = ph - k * 0.07;
      dot(cx + Math.cos(a) * 13, cy + Math.sin(a) * 4.4, k < 8 ? white : k < 15 ? urushi.c[15] : urushi.c[12], k < 12 ? 2 : 1);
    }
    glint(cx + Math.cos(ph) * 13, cy + Math.sin(ph) * 4.4, 5, urushi.c[14], white);
    part(() => {
      ell(17, 51, 4.5, 3.9, skin);
      cap(19, 51, 27, 54, 2.2, 2, skin);
      curve([[19, 52.4], [26, 55]], skin.c[3]);
      curve([[15, 52.6], [18, 54]], skin.c[3]);
    });
    const bx = 36 + Math.sin(ph * 3) * 5, by = 42 + Math.cos(ph * 3);
    part(() => cap(49, 37, 56, 46, 5, 4.4, indigo));
    part(() => cap(56, 46, bx + 11, by - 3, 4, 3, indigo));
    part(() => {
      cap(bx + 3, by - 3, bx + 17, by - 13, 1.5, 1.5, wood);
      part(() => poly([[bx - 2, by - 1], [bx + 2, by - 5], [bx + 6, by - 2], [bx + 2, by + 3]], bristle, 1));
      line(bx + 1.6, by - 4.2, bx + 5, by - 1.6, hex("#c89248"), 2);
    });
    curve([[bx - 2.2, by - 0.4], [bx + 0.4, by + 2], [bx + 2, by + 2.8]], urushi.c[9], 3);
    line(bx - 1, by - 1, bx + 1.4, by + 1.4, urushi.c[14]);
    part(() => {
      ell(bx + 10, by - 6, 4, 3.6, skin);
      curve([[bx + 7.4, by - 5], [bx + 9, by - 3.4], [bx + 11.6, by - 3.6]], skin.c[3]);
      curve([[bx + 7, by - 7], [bx + 9, by - 5.8]], skin.c[3]);
    });
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return lacquer_artisan_hi;
},
function(){
const fire_breather_hi = (() => {
  // 火吹き芸人　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const violet = R("22104a 3a2070 5a34a8 8456d8 ac88f0", T.cloth, 14);
  const cream = R("9888c0 c4b0e8 e8d8ff fbf6ff", T.cloth, 10);
  const skin = R("7a3a24 b8663e e0946a fbc095 ffd8b8", T.skin, 14);
  const hair = R("20100a 3a1c14 6a3420 8a4a2c", (x, y) => (Math.sin(x * 3.6 + y * 1.4 + vn(x * 0.5, y * 0.5) * 6) > 0.55 ? -0.18 : 0.04), 10);
  const pants = R("211c32 3c3450 635a80 8a80a8", T.cloth, 10);
  const sash = R("6a1018 a81c24 d0303a f87060", T.cloth, 10);
  const wood = R("4a2a14 7a4a24 b9783a dca060", T.vgrain, 8);
  const iron = R("211c32 3c3450 635a80 a8a0c4", T.metal, 8);
  const K = hex("#251728"), white = hex("#ffffff");
  const F = ["#c0241c", "#e8481a", "#f86a14", "#ff9420", "#ffb627", "#ffd444", "#ffe862", "#fffbe0"].map(hex);

  function flameColor(q, x, y, lx, ly, ph) {
    const n = vn(lx * 0.75 - ph, ly * 0.75) - 0.5;
    const k = Math.floor(q * 7.4 + n * 3 + BAYER[((y & 3) << 2) | (x & 3)] * 0.8);
    return F[clamp(k, 0, 7)];
  }

  function scene(f) {
    const ph = f * TAU / N;
    const t = (f + 14) % N;
    const blow = t < 34 ? Math.min(1, (t + 6) / 16) : Math.max(0.25, 1 - (t - 34) / 9);
    memo("torch", () => {
      part(() => cap(17, 41, 9, 36, 4, 3.4, violet));
      part(() => cap(10, 39, 9, 22, 2, 2, wood));
      part(() => box(5.6, 20.6, 14.4, 25, 1.2, iron, 1.2));
      line(6, 23, 14, 23, iron.c[1]);
      line(7, 20.6, 13, 20.6, iron.c[7]);
    });
    const fl = Math.sin(f * TAU / 8);
    part(() => poly([[5, 21], [5.6, 15], [6.4, 13], [8, 12], [9 + fl * 2, 6], [10.6, 11], [11.4, 13.4], [14 + fl * 0.4, 11 + fl], [13.6, 16], [14.4, 21]], (v, lx, ly, x, y) => {
      const d = Math.hypot((lx - 10) / 4.6, (ly - 19) / 11);
      return flameColor(1.05 - d, x, y, lx, ly + f * 0.8, 0);
    }));
    part(() => {
      ell(10, 34, 3.7, 3.5, skin);
      curve([[7, 33], [11, 34], [13.4, 33]], skin.c[3]);
      curve([[7.6, 35.4], [11, 36]], skin.c[3]);
    });
    memo("lower", () => {
      part(() => {
        cap(20, 50, 15, 58, 4.6, 3.6, pants);
        cap(28, 50, 33, 58, 4.6, 3.6, pants);
      });
      part(() => {
        ell(13, 60, 5.2, 2.7, hair);
        ell(36, 60, 5.2, 2.7, hair);
      });
      line(10, 59, 14, 58.6, hair.c[9]);
      line(33, 58.6, 37, 59, hair.c[9]);
      part(() => area(13, 34, 36, 52, (lx, ly, x, y) => {
        const lean = (52 - ly) * 0.12;
        const l = 16 - lean + (ly < 38 ? 38 - ly : 0), r = 32 - lean * 0.3 - (ly < 38 ? 38 - ly : 0) * 0.6;
        if (lx < l || lx > r) return 0;
        const u = (lx + lean) / 4;
        const stripe = Math.floor(u) % 2;
        const q = (lx - l) / (r - l);
        let v = 0.82 - q * 0.45 - (ly - 34) / 60;
        if (u % 1 < 0.14) v -= 0.18;
        return tone(stripe ? cream : violet, v, x, y, lx, ly);
      }));
      part(() => box(15, 48.6, 33.4, 53, 1, sash, 1.2));
      part(() => poly([[17, 52], [21, 52], [19, 58], [16, 57]], sash, 0.8));
      part(() => box(22, 48.8, 26.4, 52.8, 0.8, R("a87010 ffb627 ffe862 fffbe0"), 1));
      box(23.4, 50, 25, 51.6, 0.3, sash.c[2], 0);
    });
    memo("head", () => {
      part(() => ell(23, 27, 9.6, 9.1, skin));
      part(() => {
        poly([[13, 28], [13, 21], [15.4, 18.4], [18, 17], [23, 16.2], [27, 17], [31, 20], [27, 20.4], [23, 21], [19, 24], [17, 32]], hair, 2);
        ell(13, 29, 3.5, 4.1, hair);
      });
      part(() => ell(19, 29, 2.3, 2.7, skin));
      curve([[18.4, 28], [19.8, 29], [18.8, 30.4]], skin.c[2]);
      curve([[22.6, 23.2], [25, 21.6], [27.4, 21.8]], K, 2);
      curve([[23.6, 24.4], [25, 23.6], [26.6, 24]], K, 2);
      ell(26, 30.4, 2.5, 1.7, (v, lx, ly, x, y) => ((x + y) & 1 ? hex("#e87058") : 0));
      part(() => ell(31.5, 24, 2.7, 2.9, skin));
      ell(32.6, 24, 1.2, 0.9, K);
      curve([[29.4, 21.6], [30.6, 24], [29.8, 26.6]], skin.c[3]);
    });
    part(() => {
      cap(30, 40, 41, 43, 4, 3.2, violet);
      curve([[37, 39.6], [37.6, 42], [37, 45]], cream.c[7], 3);
    });
    part(() => {
      ell(43, 43, 3.5, 3.3, skin);
      curve([[43, 41.4], [46, 41.8]], skin.c[3]);
      curve([[43, 43.6], [46.2, 43.8]], skin.c[3]);
    });
    const blobs = [];
    for (let k = 0; k < 7; k++) {
      const u = k / 6 * blow;
      const wob = Math.sin(ph * 4 - k * 1.4) * k * 0.28;
      blobs.push([35 + u * 17 + wob * 0.4, 23 - u * 7 + wob, 1.8 + u * 7 + Math.sin(ph * 6 + k * 2) * 0.5]);
    }
    part(() => area(32, 4, 63, 34, (lx, ly, x, y) => {
      let best = -1;
      for (let k = 0; k < 7; k++) {
        const b = blobs[k], r = b[2] + (vn(lx * 0.8 - f * 0.5, ly * 0.8 + k) - 0.5) * 1.2;
        const dx = lx - b[0], dy = (ly - b[1]) / 0.92, d = Math.sqrt(dx * dx + dy * dy) / r;
        if (d < 1) {
          const dx2 = lx - b[0] + 1.3, d2 = Math.sqrt(dx2 * dx2 + dy * dy) / r;
          const q = (1 - d2) * 1.25 + (k < 3 ? 0.14 : 0) + 0.04;
          if (q > best) best = q;
          else if (best < 0) best = 0;
        }
      }
      return best > -1 ? flameColor(best, x, y, lx, ly, f * 0.6) : 0;
    }));
    for (let k = 0; k < 16; k++) {
      const p = ((f / 24) + k / 16) % 1;
      const x = 46 + (k * 7) % 15 + p * 4, y = 20 + (k * 5) % 9 + p * p * 24 - p * 8;
      if (x > 61) continue;
      const c = p < 0.3 ? F[6] : p < 0.65 ? F[4] : F[2];
      dot(x, y, c, p < 0.5 ? 3 : 2);
      if (p < 0.5) dot(x - 0.2, y - 0.2, F[7]);
      else dot(x - 0.7, y - 0.8, F[1]);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return fire_breather_hi;
},
function(){
const dondurma_seller_hi = (() => {
  // 伸びるアイスの露店商　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const red = R("4a0614 7a0e1c b41c28 e23a34 ff7058 ffa488", T.cloth, 14);
  const skin = R("7a3a24 a85c38 d98e62 f6bc8e ffd8b4", T.skin, 14);
  const shirt = R("b8a48c d8c4a4 f6ecd8 fffaf0 ffffff", T.cloth, 12);
  const navy = R("18162c 2c2a44 46446a 66649a", T.cloth, 10);
  const shoe = R("1a0e0c 2a1814 5a3424 8a5a3a", null, 10);
  const steel = R("333850 4a5066 7c86a2 b4bdd4 e8eefc ffffff", T.metal, 16);
  const ice = R("cbb48c d8c4a4 f6ecd8 fffbf0 ffffff", (x, y) => (Math.sin((x * 0.6 - y) * 2.2 + vn(x * 0.5, y * 0.5) * 3) > 0.7 ? -0.14 : 0), 14);
  const cone = R("7a4a1c c8843c e8b060 ffd490", (x, y) => ((Math.floor((x + y) * 2.1) % 3 === 0 || Math.floor((x - y + 80) * 2.1) % 3 === 0) ? -0.2 : 0.05), 10);
  const gold = R("8a5a10 c88a1c ffd048 fff0a0", null, 10);
  const hairM = R("140a08 2a1814 4a2a20 6a4030", T.grain, 8);
  const K = hex("#251728"), white = hex("#ffffff");

  function button(x, y) { dot(x, y, gold.c[2], 3); dot(x - 0.2, y - 0.2, gold.c[8], 2); }

  function scene(f) {
    const ph = f * TAU / N, circle = ph * 2;
    const tx = 47 + Math.cos(circle) * 6, ty = 22 + Math.sin(circle) * 5;
    const spinA = f >= 24 && f < 40 ? (f - 24) / 16 * TAU : 0;
    memo("body", () => {
      part(() => {
        box(13, 48.6, 20.2, 60, 1, navy, 1.6);
        box(23, 48.6, 30.2, 60, 1, navy, 1.6);
      });
      part(() => {
        ell(14, 61, 5.2, 2.5, shoe);
        ell(29, 61, 5.2, 2.5, shoe);
      });
      line(11, 60.2, 15, 59.6, shoe.c[9]);
      line(26, 60.2, 30, 59.6, shoe.c[9]);
      part(() => poly([[12, 32], [31, 32], [33, 50], [10, 50]], shirt, 2));
      part(() => {
        poly([[11, 32], [18, 32], [19, 49], [9, 49]], red, 1.6);
        poly([[25, 32], [32, 32], [34, 49], [24, 49]], red, 1.6);
      });
      curve([[17.2, 33], [18.2, 47]], gold.c[5], 2);
      curve([[25.8, 33], [24.8, 47]], gold.c[5], 2);
      for (let y = 36; y <= 45; y += 4) {
        button(15.4, y);
        button(28, y);
      }
      part(() => box(9.6, 46.8, 33.6, 50.2, 0.8, gold, 1));
      for (let x = 12; x < 33; x += 3) dot(x, 48.5, red.c[4], 2);
    });
    const by0 = Math.sin(circle) * 0.8, dy = Math.round(by0 * Z);
    memo("head", () => {
      part(() => ell(21, 23, 9.6, 9.1, skin));
      part(() => ell(11.8, 24, 1.8, 2.4, skin));
      part(() => poly([[13, 17.6], [15, 6], [27, 6], [29, 17.6]], red, 2.4));
      part(() => box(13, 13.8, 29.2, 16.6, 0.6, gold, 0.8));
      for (let x = 15; x < 28; x += 2.6) dot(x, 15.2, red.c[3], 2);
      for (const s of [0, 1]) {
        const x = s ? 26 : 18;
        curve([[x - 1.6, 19.4], [x, 18.6], [x + 1.6, 19.2]], hairM.c[2], 2);
      }
      ell(23.2, 24.6, 1.6, 2, skin);
      for (const x of [16, 27.4]) ell(x, 26, 1.8, 1.1, (v, lx, ly, px, py) => ((px + py) & 1 ? hex("#ee7866") : 0));
    }, 0, dy);
    const bob = dy / Z;
    const wink = f >= 30 && f < 40;
    ell(18.2, 22.4 + bob, 1.2, 1.7, K);
    dot(17.8, 21.6 + bob, white, 2);
    if (wink) curve([[24.4, 22.8 + bob], [25.8, 21.6 + bob], [27.4, 22.6 + bob]], K, 2);
    else {
      ell(25.8, 22.4 + bob, 1.2, 1.7, K);
      dot(25.4, 21.6 + bob, white, 2);
    }
    part(() => {
      path([[22.4, 27 + bob], [19.6, 28.2 + bob], [17, 28 + bob], [14, 25 + bob]], 1.6, 0.7, hairM);
      path([[23, 27 + bob], [25.8, 28.2 + bob], [28, 28 + bob], [31, 25 + bob]], 1.6, 0.7, hairM);
    });
    box(19.8, 29.2 + bob, 26.2, 31.6 + bob, 1.1, red.c[1], 0);
    line(21, 29.6 + bob, 25, 29.6 + bob, white, 2);
    const sw = Math.sin(circle) * 2;
    part(() => path([[21, 6 + bob], [16, 5.8 + bob], [13, 7 + bob], [10.6 + sw * 0.6, 10.6 + bob], [10 + sw, 14 + bob]], 0.8, 0.8, navy));
    part(() => {
      ell(10 + sw, 17 + bob, 2.5, 3.7, gold);
      for (let k = -1; k <= 1; k++) line(10 + sw + k * 1.2, 17 + bob, 10 + sw + k * 1.5, 20 + bob, gold.c[2]);
      ell(10 + sw, 14 + bob, 1.6, 1.4, red);
    });
    memo("tub", () => {
      part(() => poly([[39, 47], [61, 47], [59, 62.6], [41, 62.6]], (v, lx, ly, x, y) => {
        const n = (lx - 50) / 11;
        return tone(steel, 0.68 - n * 0.22 - n * n * 0.24 + (Math.abs(n + 0.55) < 0.1 ? 0.22 : 0), x, y, lx, ly);
      }, 1));
      for (const [y, w] of [[51, 10.4], [57, 9.8]]) {
        line(50 - w, y, 50 + w, y, steel.c[2], 3);
        line(50 - w, y + 1, 50 + w, y + 1, steel.c[13]);
      }
      part(() => ell(50, 47, 11.6, 3.7, steel));
      ell(50, 47, 8.2, 2.3, ice);
    });
    const mx = (tx + 50) / 2 - Math.sin(circle) * 4, my = (ty + 46) / 2 + 2;
    const rope = bez([50, 46], [mx, my], [tx, ty + 3], 12);
    part(() => {
      path(rope, 4.6, 3.4, ice);
      ell(50, 45, 6.1, 3.1, ice);
    });
    curve(rope.slice(2, 11).map((p, i) => [p[0] + Math.sin(i * 0.9 + ph * 2) * 1.8, p[1]]), ice.c[2]);
    curve(rope.slice(1, 10).map(p => [p[0] - 1.6, p[1] - 0.4]), white, 2);
    const hx = 35, hy = 40 + Math.sin(circle);
    part(() => cap(hx - 12, hy + 5, tx, ty, 1.5, 1.5, steel));
    line(hx - 11, hy + 3.6, tx - 0.6, ty - 0.8, steel.c[15]);
    const co = Math.cos(spinA), si = Math.sin(spinA);
    const P = (x, y) => [tx + x * co - y * si, ty + x * si + y * co];
    part(() => poly([P(-4.6, -4), P(4.6, -4), P(0, 5.2)], cone, 1.2));
    const c0 = P(0, -6), c1 = P(2, -9);
    part(() => {
      ell(c0[0], c0[1], 5.1, 4.3, ice);
      ell(c1[0], c1[1], 2.7, 2.5, ice);
    });
    curve([P(-3, -6), P(-1, -4.6), P(2, -5.4), P(3.4, -7)], ice.c[3]);
    const l0 = P(-3.6, -2.4), l1 = P(3, -1);
    line(l0[0], l0[1], l1[0], l1[1], gold.c[4], 2);
    part(() => {
      cap(13, 35, 22, 44, 3.6, 3.2, shirt);
      cap(29, 35, hx, hy, 3.6, 3, shirt);
    });
    part(() => {
      ell(24, 45, 3.5, 3.3, skin);
      ell(hx + 1, hy - 1, 3.5, 3.3, skin);
      curve([[23, 44.4], [27, 45]], skin.c[3]);
      curve([[hx, hy - 1.6], [hx + 4, hy - 1]], skin.c[3]);
    });
    if (f >= 40) glint(tx + 8, ty - 9, f % 4 < 2 ? 5 : 3, gold.c[7], white);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return dondurma_seller_hi;
},
function(){
const video_grid_call_hi = (() => {
  // ビデオ会議の分割画面　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const frame = R("12162a 1c2036 2c3252 414a72 6873a0 98a4d0", null, 14);
  const green = hex("#2ad46a"), lime = hex("#b4ffc8"), white = hex("#ffffff"), K = hex("#251728"), pale = hex("#c8d0ea");
  const backs = {
    zA: R("7a62b0 9078c8 c8b4f0 e0d4fc"), xy: R("c88850 e8a868 ffd9a0 ffecc4"),
    uv: R("3a806a 4a9a82 8ad6b8 b4ecd4"), qt: R("1c4e78 2a6a9a 4aa8d8 7cc8ea")
  };
  const shirts = {
    qt: R("12405c 2a6a9a 4aa8d8 86d0f0", T.cloth), uv: R("2a6456 4a9a82 8ad6b8 c4f0dc", T.cloth),
    os: R("8a2a50 c04c70 e86a90 ffa0b8", T.cloth), zA: R("56408a 9078c8 c8b4f0 e8dcff", T.cloth)
  };
  const skins = {
    fk: R("8a4a30 b86a44 e8a478 ffd2ac ffe4c8", T.skin, 12),
    ji: R("5a2e1c 8a4e30 bc7a50 dca074 f0bc94", T.skin, 12),
    xy: R("8a5a30 c08048 e8a868 ffd9a0 ffeac4", T.skin, 12)
  };
  const hairs = {
    m: R("3a1a0e 5a2a16 7a3a20 a85c34", T.vgrain, 10), n: R("14101a 2c1c24 483040 6a4c5c", T.vgrain, 10),
    l: R("b8801c f4c048 ffdc78 fff0b0", T.vgrain, 10)
  };
  const btnC = R("232844 414a72 6873a0 98a4d0", null, 10), btnR = R("8a1c2c d8343c ff6e66 ffa49c", null, 10);
  const tiles = [
    { x: 9, y: 13, back: "zA", skin: "fk", hair: "m", top: "qt" },
    { x: 35, y: 13, back: "xy", skin: "ji", hair: "n", top: "uv" },
    { x: 9, y: 32, back: "uv", skin: "fk", hair: "l", top: "os" },
    { x: 35, y: 32, back: "qt", skin: "xy", hair: "n", top: "zA" }
  ];
  const order = [0, 1, 3, 2];

  function person(i, on, open, blink) {
    const t = tiles[i];
    const cx = 40, cy = 40, hm = hairs[t.hair], sk = skins[t.skin];
    if (i === 2) part(() => ell(cx, cy + 1, 7.6, 8.2, hm));
    part(() => box(cx - 1.8, cy + 4, cx + 1.8, cy + 8, 0.6, sk, 0.8, 0.4));
    part(() => area(cx - 10, cy + 5, cx + 10, cy + 9, (lx, ly, x, y) => {
      const nx = (lx - cx) / 9.6, ny = (ly - cy - 10) / 5.6, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      return tone(shirts[t.top], lit(nx, ny, Math.sqrt(1 - q)), x, y, lx, ly);
    }));
    poly([[cx - 2, cy + 5.6], [cx + 2, cy + 5.6], [cx, cy + 7.8]], sk, 0, 0.55);
    part(() => ell(cx, cy, 5.6, 6.1, sk));
    if (i === 0) part(() => {
      poly([[cx - 6.4, cy - 1], [cx - 6.2, cy - 5], [cx - 3, cy - 7.4], [cx + 2, cy - 7.6], [cx + 5.6, cy - 5.4], [cx + 6, cy - 2], [cx + 3, cy - 3.4], [cx - 1, cy - 2.6], [cx - 4.4, cy - 3], [cx - 4.6, cy + 1]], hm, 1.6);
    });
    if (i === 1) part(() => {
      ell(cx, cy - 4.2, 6.6, 3.6, hm);
      ell(cx, cy - 8, 3.1, 2.5, hm);
    });
    if (i === 2) part(() => {
      poly([[cx - 6, cy - 1.4], [cx - 5.4, cy - 5.6], [cx - 1, cy - 7.4], [cx + 4, cy - 6.4], [cx + 6, cy - 2], [cx + 2, cy - 4], [cx - 2, cy - 2.6]], hm, 1.6);
    });
    if (i === 3) part(() => {
      ell(cx, cy - 4.8, 6.1, 2.8, hm);
      box(cx + 3.8, cy - 4.4, cx + 6, cy - 0.6, 0.8, hm, 0.8);
    });
    for (const s of [-2.2, 2.2]) {
      if (blink) line(cx + s - 0.9, cy + 0.2, cx + s + 0.9, cy + 0.2, K);
      else {
        box(cx + s - 0.7, cy - 1.4, cx + s + 0.8, cy + 0.9, 0.6, K, 0);
        dot(cx + s - 0.3, cy - 0.9, white);
      }
      line(cx + s - 1.2, cy - 2.4, cx + s + 1.2, cy - 2.4, hm.c[2]);
    }
    if (i === 3) {
      for (const s of [-2.3, 2.3]) {
        for (let a = 0; a < TAU; a += 0.16) dot(cx + s + Math.cos(a) * 2, cy - 0.3 + Math.sin(a) * 1.8, frame.c[10]);
      }
      line(cx - 0.4, cy - 0.6, cx + 0.4, cy - 0.6, frame.c[10]);
    }
    dot(cx + 0.2, cy + 1.6, sk.c[3], 2);
    for (const s of [-3.8, 3.8]) ell(cx + s, cy + 2, 1.1, 0.7, (v, lx, ly, x, y) => ((x + y) & 1 ? hex("#f07c70") : 0));
    if (open) {
      ell(cx, cy + 3.6, 1.7, 1.6, hex("#3a1620"));
      line(cx - 0.8, cy + 4.4, cx + 0.8, cy + 4.4, hex("#e8606a"), 2);
    } else {
      curve([[cx - 1.6, cy + 3], [cx - 0.5, cy + 3.7], [cx + 0.6, cy + 3.7], [cx + 1.6, cy + 3]], hex("#5a2430"));
    }
  }

  function scene(f) {
    memo("chrome", () => {
      part(() => box(6, 7, 62, 61, 3, frame, 1.6, 0.34));
      box(8, 8.6, 60, 12, 1, frame.c[7], 0);
      for (const [x, m] of [[11, btnR], [15, hairs.l], [19, R("147a3c 2ad46a b4ffc8")]]) ell(x, 10.3, 1.4, 1.4, m);
      line(28, 10.3, 42, 10.3, frame.c[11], 2);
      tiles.forEach((t) => {
        const m = backs[t.back];
        part(() => box(t.x, t.y, t.x + 24, t.y + 17, 1.6, (v, lx, ly, x, y) => tone(m, 0.82 - (ly - t.y) / 30 - Math.hypot(lx - t.x - 12, ly - t.y - 7) / 60, x, y, lx, ly), 0));
        box(t.x + 1, t.y + 13.4, t.x + 23, t.y + 16.2, 0.8, m.c[1], 0);
        line(t.x + 2, t.y + 2, t.x + 6, t.y + 2, m.c[m.c.length - 1]);
        line(t.x + 2, t.y + 2, t.x + 2, t.y + 5, m.c[m.c.length - 1]);
      });
    });
    const speak = order[Math.floor(f / 12)];
    tiles.forEach((t, i) => {
      const on = speak === i;
      const bob = on && f % 6 < 3 ? Math.round(0.8 * Z) : 0;
      const open = on && f % 6 < 3, blink = (f + i * 13) % 48 < 2;
      const ox = Math.round((t.x + 12 - 40) * Z), oy = Math.round((t.y + 8 - 40) * Z) + bob;
      const key = "p" + i + (open ? "o" : "") + (blink ? "b" : "") + (bob ? "d" : "");
      if (!cache[key]) {
        const L = cache[key] = newLayer(), under = cur;
        cur = L; person(i, on, open, blink); cur = under;
        const floor = Math.round((40 + 8.4) * Z) - (bob ? Math.round(0.8 * Z) : 0);
        for (let y = floor; y < SIZE; y++) L.d.fill(0, y * SIZE, y * SIZE + SIZE);
        L.y1 = Math.min(L.y1, floor - 1);
      }
      composite(cache[key], ox, oy, true);
      if (on) {
        const { x, y } = t;
        const loop = (d, c, w) => curve([[x - d, y - d], [x + 24 + d, y - d], [x + 24 + d, y + 17 + d], [x - d, y + 17 + d], [x - d, y - d]], c, w);
        loop(0.4, green, 3);
        loop(-0.4, lime, 1);
        box(x + 1.4, y + 11, x + 9.4, y + 15.8, 1, frame.c[2], 0);
        for (let b = 0; b < 3; b++) {
          const h = 1 + (Math.sin(f * 1.7 + b * 2.3) + 1) * 1.4;
          line(x + 3 + b * 2.4, y + 15, x + 3 + b * 2.4, y + 15 - h, lime, 3);
        }
      }
    });
    memo("btns", () => {
      for (const [x, m] of [[22, btnC], [34, btnC], [47, btnR]]) part(() => ell(x, 55.4, 4.8, 4.8, m));
      box(20.8, 52.2, 23.4, 56.6, 1.3, white, 0);
      curve([[19.8, 55.4], [20.4, 57], [22.1, 57.8], [23.8, 57], [24.4, 55.4]], pale);
      line(22.1, 57.8, 22.1, 58.8, pale);
      line(20.8, 59, 23.4, 59, pale);
      box(30.6, 53.2, 35.6, 57.6, 0.8, white, 0);
      poly([[36, 55.4], [38.4, 53.4], [38.4, 57.4]], white, 0, 0.9);
      curve([[43.6, 56.8], [44.4, 54.8], [47, 54], [49.6, 54.8], [50.4, 56.8]], white, 5);
    });
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return video_grid_call_hi;
}
]);
