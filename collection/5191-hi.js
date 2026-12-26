window.pixelBatch("5191-hi",[
function(){
const gerenuk_hi = (() => {
  // 首長ガゼルのジェレヌク　12fps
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
  const fur = R("46180e 5e2a18 8e4222 b95e2c da8640 eeae68 ffd098", (x, y) => (vn(x * 3, y * 1.6) - 0.5) * 0.12 + T.soft(x, y) * 0.6, 18);
  const furD = R("36120c 5e2a18 8e4222 a8522a b95e2c", (x, y) => (vn(x * 3, y * 1.6) - 0.5) * 0.12, 10);
  const belly = R("b89c74 e6d2b0 fff6e4 ffffff", T.soft, 10);
  const hoof = R("1c1210 4a3430 76564a 9a7a6a", null, 8);
  const bark = R("2e1a10 5c3a26 85573a ad7c50 c89a6a", (x, y) => T.vgrain(x * 0.9, y) * 1.3 + T.speck(x, y) * 0.3, 14);
  const foliage = R("123e2a 1e5a32 35883a 63b444 9ed85c d0f48c", (x, y) => (vn(x * 1.7, y * 1.7) - 0.5) * 0.34, 16);
  const K = hex("#251728"), white = hex("#ffffff"), pink = hex("#f0a090");

  let f0 = 0;
  function leafBall(x, y, r, k) {
    memo("lf" + k, () => {
      part(() => {
        for (let i = 0; i < 7; i++) {
          const a = i * TAU / 7 + k;
          ell(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.5, r * 0.46, r * 0.36, foliage, a);
        }
        ell(x, y, r * 0.8, r * 0.64, foliage);
      });
      curve([[x - r * 0.55, y + r * 0.25], [x, y - r * 0.05], [x + r * 0.55, y - r * 0.4]], foliage.c[3]);
      for (let i = 0; i < 4; i++) {
        const a = i * 1.7 + k;
        const lx = x + Math.cos(a) * r * 0.4, ly = y + Math.sin(a) * r * 0.3 - 0.4;
        line(lx - 0.8, ly + 0.4, lx + 0.6, ly - 0.5, foliage.c[14]);
      }
    }, Math.round(Math.sin(f0 * TAU / N * 2 + k) * 0.7 * Z), 0);
  }

  function scene(f) {
    f0 = f;
    const ph = f * TAU / N;
    const chew = Math.floor(f / 4) % 2;
    const reach = Math.sin(ph);
    memo("tree", () => {
      part(() => {
        cap(58, 59, 57, 30, 3.6, 3, bark);
        cap(57, 30, 56, 14, 3, 2, bark);
        cap(57, 26, 49, 17, 2, 1.2, bark);
        ell(58, 61, 4.6, 1.8, bark);
      });
      curve([[56.4, 52], [57.4, 46], [56.6, 40]], bark.c[1]);
      curve([[59.4, 44], [58.6, 36], [59, 32]], bark.c[1]);
      ell(57.4, 42, 1.1, 1.7, bark.c[1]);
    });
    leafBall(57, 10, 4.8, 0); leafBall(50, 9, 4.6, 1); leafBall(56, 16, 4.8, 2);
    leafBall(46, 13, 4.2, 3); leafBall(58, 24, 3.8, 4); leafBall(51, 20, 3.6, 5);
    memo("far", () => {
      part(() => path([[25, 40], [28.6, 45], [31, 49], [27, 54], [29, 59]], 3, 1.4, furD));
      part(() => poly([[27.6, 58], [30.6, 58], [31.6, 61], [27.6, 61]], hoof, 0.8));
    });
    const tail = Math.sin(ph * 3) * 2;
    part(() => path([[19, 38], [15.4, 39], [13, 41], [11.4 + tail * 0.6, 44], [11 + tail, 47]], 2.2, 1, fur));
    part(() => ell(11 + tail, 47.8, 1.2, 1.9, hoof));
    memo("torso", () => {
      part(() => {
        path([[21, 41], [23, 45], [24, 49], [21.4, 51.6], [18, 54], [19, 57], [20, 59]], 4.2, 1.6, fur);
      });
      part(() => poly([[18, 58], [22, 58], [24.4, 61.4], [17.6, 61.4]], hoof, 0.9));
      part(() => {
        cap(22, 41, 32, 30, 8, 6.4, fur);
        ell(21.6, 41, 6.6, 6.8, fur);
      });
      part(() => path([[26, 43.6], [29.6, 40], [34, 35]], 2.2, 1.8, belly));
      curve([[17.6, 38], [23, 32.4], [31, 24.6]], fur.c[3], 4);
      curve([[21, 45.6], [24.4, 43], [25, 38.6]], fur.c[4]);
    });
    const hx = 39 + reach, hy = 13;
    const neck = bez([31, 30], [39, 25], [hx - 1, hy + 2], 10);
    part(() => path(neck, 4.6, 2.8, fur));
    path(bez([34, 31], [41, 25], [hx + 1, hy + 4], 10), 1.1, 0.7, belly);
    part(() => {
      path([[33, 33], [38, 35], [43, 36], [44, 40], [44, 45]], 2.6, 1.3, furD);
      path([[34, 30], [40, 30.4], [46, 31], [50, 30], [53, 28]], 2.6, 1.3, fur);
    });
    part(() => {
      ell(44, 46.4, 1.7, 2.1, hoof);
      ell(54, 28, 2.1, 1.9, hoof);
    });
    const ear = [0, 0, 1, 2, 1, 0, 0, 0][Math.floor(f / 3) % 8];
    part(() => path([[hx - 1, hy - 3], [hx - 3.2, hy - 5], [hx - 4, hy - 7], [hx - 3.8, hy - 9], [hx - 2.6, hy - 10.4]], 1.4, 0.6, hoof));
    for (let k = 0; k < 3; k++) line(hx - 4.4 + k * 0.4, hy - 6 - k * 1.3, hx - 2.8 + k * 0.4, hy - 6.6 - k * 1.3, hoof.c[1]);
    part(() => {
      const ex = hx - 10, ey = hy - 6 + ear * 2;
      poly([[hx - 2, hy - 3.6], [hx - 6, hy - 6.4 + ear * 1.4], [ex, ey], [hx - 7, hy - 2 + ear * 1.4], [hx - 3, hy - 0.4]], fur, 1.2);
    });
    poly([[hx - 4, hy - 3], [hx - 6.4, hy - 5.2 + ear * 1.4], [hx - 8.4, hy - 5.4 + ear * 1.9], [hx - 6.4, hy - 3 + ear * 1.4], [hx - 4, hy - 1.6]], pink, 0, 0.6);
    part(() => {
      ell(hx, hy, 5.1, 4.7, fur);
      cap(hx + 1, hy, hx + 8, hy + 2 + chew * 0.5, 3.6, 2, fur);
    });
    ell(hx + 1.6, hy - 0.8, 2.8, 2.4, belly);
    ell(hx + 2, hy - 0.4, 1.3, 1.7, K);
    dot(hx + 1.6, hy - 1.2, white, 2);
    curve([[hx + 0.4, hy - 2.6], [hx + 2.2, hy - 3], [hx + 3.8, hy - 2]], K);
    ell(hx + 7, hy + 3 + chew, 2.1, 1.3, belly);
    ell(hx + 9, hy + 1.2, 0.9, 0.8, hoof.c[0]);
    curve([[hx + 5.6, hy + 3.4 + chew * 0.6], [hx + 7.6, hy + 3 + chew * 0.6], [hx + 8.8, hy + 2.4 + chew * 0.4]], furD.c[1]);
    part(() => ell(hx + 10, hy + 4.2 + chew, 2.8, 1.8, foliage, 0.4));
    line(hx + 8.6, hy + 3.6 + chew, hx + 11.6, hy + 4.8 + chew, foliage.c[3]);
    const p = f / N;
    const fx = 49 + Math.sin(p * 10) * 3, fy = 28 + p * 28;
    part(() => ell(fx, fy, 1.7, 0.9, foliage, Math.sin(p * 20) * 0.9));
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return gerenuk_hi;
},
function(){
const red_eyed_frog_hi = (() => {
  // アカメアマガエル　12fps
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
  const skin = R("08301e 0f4a30 1d7a34 36ac34 6cd83c b4f25c e0ff9a", (x, y) => (vn(x * 1.1, y * 1.1) - 0.5) * 0.14 + (rnd(Math.floor(x * 2.4), Math.floor(y * 2.4)) > 0.94 ? 0.12 : 0), 18);
  const leaf = R("0c2a1c 134028 1f6036 2e8440 4aa850 74c860", (x, y) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.2 + (vn(x * 2.6, y * 2.6) - 0.5) * 0.08, 16);
  const toe = R("8a3408 c8540e f88a18 ffc040 ffe488", null, 12);
  const eye = R("4a0408 8e0a10 d81c1c ff5a3c ff9070", null, 14);
  const blue = R("0e2870 1c4cc0 3c86f0 80b8ff", T.soft, 10);
  const belly = R("9ca064 d0d498 f4f0c8 fffee8", (x, y) => (vn(x * 1.8, y * 1.8) - 0.5) * 0.1, 12);
  const dew = R("3c86f0 9cd4ff e0f4ff ffffff", null, 8);
  const K = hex("#251728"), white = hex("#ffffff"), yellow = hex("#ffe86a");

  function toes(s, list, bx, by) {
    for (const [dx, dy] of list) {
      part(() => {
        cap(34 + s * bx, by, 34 + s * dx, dy, 1.5, 1.2, toe);
        ell(34 + s * dx, dy, 2.2, 2, toe);
      });
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    memo("back", () => {
      part(() => cap(7, 62, 20, 50, 2.4, 2, leaf));
      part(() => poly([[14, 55], [11, 47], [10, 40], [12, 31], [16, 24], [22, 18], [30, 13], [38, 10], [46, 9], [62, 6], [61, 15], [60, 24], [58, 33], [54, 42], [49, 49], [42, 54], [35, 57], [28, 58], [20, 57.4]], leaf, 2.4));
      path([[16, 53], [34, 34], [59, 9]], 1.2, 0.5, R("2e8440 4aa850 74c860 a0e080"));
      for (const [x, y, dx, dy] of [[24, 45, -11, -5], [24, 45, 5, 10], [36, 32, -8, -12], [36, 32, 14, 3], [48, 20, -5, -8], [48, 20, 9, 3]]) {
        curve(bez([x, y], [x + dx * 0.55 + 1, y + dy * 0.45 - 1], [x + dx, y + dy], 6), leaf.c[2], 2);
        curve(bez([x + 0.5, y + 0.6], [x + dx * 0.55 + 1.5, y + dy * 0.45 - 0.4], [x + dx, y + dy + 0.6], 6), leaf.c[12]);
      }
      for (const s of [-1, 1]) {
        part(() => {
          cap(34 + s * 11, 43, 34 + s * 22, 39, 5.4, 4.2, skin);
          cap(34 + s * 22, 40, 34 + s * 16, 52, 3.8, 2.8, skin);
        });
        part(() => cap(34 + s * 17, 45, 34 + s * 12, 48, 2.2, 2.2, blue));
        toes(s, [[24, 56], [19, 59], [13, 58]], 16, 52);
      }
    });
    const breathe = (Math.sin(ph * 3) + 1) / 2;
    memo("torso", () => {
      part(() => ell(34, 40, 14, 13, skin));
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          cap(34 + s * 13, 36 + k * 5, 34 + s * 8, 38 + k * 5, 1.4, 0.8, blue);
          dot(34 + s * 12, 36 + k * 5, yellow, 2);
        }
      }
      part(() => ell(34, 45, 8.4, 7.6, belly));
      part(() => ell(34, 29, 18, 11, skin));
    });
    const th = 3.4 + breathe * 3.2;
    part(() => ell(34, 37 + th * 0.4, 6 + breathe * 3, th, belly));
    curve([[31, 37 + th * 0.9], [34, 37.4 + th * 1.05], [37, 37 + th * 0.9]], belly.c[3]);
    curve([[19, 31], [22, 33.6], [25, 35], [30, 35.8], [34, 36], [38, 35.8], [43, 35], [46, 33.6], [49, 31]], skin.c[1], 2);
    curve([[22, 34.6], [28, 36.8], [34, 37.2], [40, 36.8], [46, 34.6]], skin.c[15]);
    for (const x of [31, 37]) ell(x, 27.4, 0.8, 0.7, skin.c[1]);
    const d = f % 24;
    const lid = d === 18 || d === 22 ? 0.5 : d >= 19 && d <= 21 ? 1 : 0;
    const lx = Math.sin(ph);
    for (const s of [-1, 1]) {
      const ex = 34 + s * 13, ey = 21;
      memo("socket" + s, () => {
        part(() => ell(ex, ey, 8.6, 8.4, skin));
        part(() => ell(ex, ey, 6.6, 6.6, (v, px, py, x, y) => {
          const q = Math.hypot(px - ex, py - ey) / 6.6;
          const a = Math.atan2(py - ey, px - ex);
          return tone(eye, 0.66 - q * q * 0.34 + (py - ey) * 0.028 + Math.sin(a * 14) * 0.05 * q, x, y, px, py);
        }));
      });
      ell(ex + lx, ey, 1.25, 4.9, K);
      box(ex - 4, ey - 3.6, ex - 1.8, ey - 1.4, 0.9, white, 0);
      dot(ex + 3, ey + 2.8, eye.c[13], 3);
      dot(ex - 3.6, ey + 0.2, white);
      if (lid) {
        const edge = ey - 7 + lid * 14;
        area(ex - 7, ey - 7, ex + 7, Math.min(edge, ey + 7), (x, y, px, py) => {
          const nx = x - ex, ny = y - ey, q = nx * nx + ny * ny;
          if (q > 45) return 0;
          if (y > edge - 0.8) return skin.c[1];
          return tone(skin, lit(nx / 7.4, ny / 7.4, Math.sqrt(Math.max(0, 1 - q / 54))), px, py, x, y);
        });
        if (lid === 1) curve([[ex - 5.4, ey + 1.6], [ex - 2, ey + 2.8], [ex + 2, ey + 2.8], [ex + 5.4, ey + 1.6]], skin.c[1], 2);
      }
      curve([[ex - 5.6, ey - 5], [ex - 2.6, ey - 7], [ex + 1, ey - 7.4]], skin.c[16]);
    }
    memo("hands", () => {
      for (const s of [-1, 1]) {
        part(() => cap(34 + s * 13, 36, 34 + s * 10, 50, 3.6, 2.8, skin));
        toes(s, [[15, 53], [10, 57], [5, 54]], 10, 50);
      }
    });
    const dy = Math.sin(ph);
    part(() => {
      ell(52, 20 + dy, 2.1, 2.5, dew);
      poly([[50.4, 19 + dy], [52, 15.8 + dy], [53.6, 19 + dy]], dew, 0, 0.6);
    });
    dot(51.2, 19 + dy, white, 2);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return red_eyed_frog_hi;
},
function(){
const pistol_shrimp_hi = (() => {
  // テッポウエビ　12fps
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
  const shell = R("42080c 6c1616 a82c1c dc4e28 f8824a ffb884 ffdcb4", (x, y) => (vn(x * 1.8, y * 1.8) - 0.5) * 0.12 + (rnd(Math.floor(x * 2.4), Math.floor(y * 2.4)) > 0.93 ? 0.13 : 0), 18);
  const stripe = R("c08868 dcc0a0 f8ead4 fffaf0", null, 10);
  const sand = R("8a6438 c8a060 e8cc8c fbe8b4", (x, y) => T.speck(x, y) * 0.9, 12);
  const bubble = R("2a7ac8 62bcf0 c4ecff ffffff", null, 10);
  const K = hex("#251728"), white = hex("#ffffff"), V = hex("#62bcf0"), Zc = hex("#c4ecff");

  function band(p, r) {
    path(p, r, r, stripe);
  }
  function orb(x, y, r) {
    part(() => ell(x, y, r, r, (v, lx, ly, px, py) => {
      const q = Math.hypot(lx - x, ly - y) / r;
      return tone(bubble, q * q * 0.5 + 0.34 - (lx - x + ly - y) / r * 0.14, px, py, lx, ly);
    }));
    dot(x - r * 0.36, y - r * 0.36, white, 2);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const phase = f % 24;
    const open = phase < 12 ? Math.min(1, phase / 8) : 0;
    const snap = phase >= 12 ? (phase - 12) / 12 : -1;
    const bob = Math.sin(ph * 2), dy = Math.round(bob * Z);
    memo("sand", () => {
      part(() => ell(25, 59, 20.4, 4.2, sand));
      for (let i = 0; i < 16; i++) dot(8 + rnd(i, 5) * 34, 57 + rnd(i, 9) * 4, i % 2 ? sand.c[1] : sand.c[11], 2);
    });
    part(() => path(bez([30, 33 + bob], [30, 6], [8, 9 + Math.sin(ph) * 3], 18), 0.85, 0.4, shell.c[9]));
    part(() => path(bez([32, 33 + bob], [44, 12], [56, 10 - Math.sin(ph) * 3], 18), 0.85, 0.4, shell.c[6]));
    for (let k = 0; k < 5; k++) {
      const x = 14 + k * 5, w = Math.sin(ph * 4 + k * 1.3);
      part(() => path([[x + 2, 45 + bob], [x - 1 + w, 52 + bob], [x + 1 + w, 57]], 1.5, 0.8, shell));
    }
    memo("tail", () => {
      for (const [ex, ey] of [[8, 51], [9, 56], [15, 58]]) {
        part(() => cap(13, 48, ex, ey, 2, 3.6, shell));
        line(12, 49, ex, ey, stripe.c[7]);
        line(11.4, 50.4, ex + 1.6, ey + 0.6, shell.c[5]);
      }
    }, 0, dy);
    memo("body", () => {
      const segs = [[14, 46, 5.6], [17, 41, 6.6], [22, 37, 7.6], [28, 37, 8.6]];
      for (const [x, y, r] of segs) {
        part(() => {
          ell(x, y, r, r * 0.95, shell);
          band(bez([x - 2, y - r + 1.6], [x + 2.4, y], [x - 1, y + r - 1.6], 8), 1);
        });
      }
      part(() => {
        poly([[36, 32], [47, 33], [40, 38]], shell, 1.2);
        ell(33, 39, 9, 8, shell);
        band(bez([29, 33.4], [34.4, 39], [31, 45.4], 8), 1);
      });
      curve([[30, 33], [34, 31.8], [38, 33.4]], shell.c[16]);
    }, 0, dy);
    part(() => ell(40, 33 + bob, 3.1, 3.1, R("12060e 251728 4a3050 705880")));
    dot(39, 32 + bob, white, 3);
    part(() => {
      path([[33, 44 + bob], [36, 53], [42, 54]], 2, 1.6, shell);
      cap(42, 54, 49, 52, 2.4, 0.8, shell);
      cap(42, 55, 48, 57, 1.8, 0.7, shell);
    });
    part(() => path([[35, 43 + bob], [37, 48], [40, 46]], 3, 3, shell));
    const gap = open * 6;
    part(() => {
      cap(43, 47, 56, 49 + gap * 0.2, 4.4, 1.2, shell);
    });
    part(() => {
      cap(42, 43, 51, 40 - gap * 0.6, 6.4, 5, shell);
      cap(51, 40 - gap * 0.6, 58, 45 - gap * 1.5, 4.4, 1.2, shell);
    });
    curve([[43, 39 - gap * 0.3], [47, 36.8 - gap * 0.45], [52, 36.8 - gap * 0.6], [55.4, 40.4 - gap]], stripe.c[8], 2);
    curve([[41, 46.6 - gap * 0.2], [47, 45 - gap * 0.4], [53, 44.4 - gap]], shell.c[3]);
    for (const [x, y] of [[43, 44], [48, 41], [53, 41]]) {
      dot(x, y - gap * 0.4, shell.c[2], 3);
      dot(x - 0.4, y - 0.4 - gap * 0.4, shell.c[15]);
    }
    if (snap >= 0) {
      const cx = 57, cy = 46;
      if (snap < 0.25) glint(58, 47, 10, V, white);
      const r = 4 + snap * 14;
      for (let k = -30; k <= 30; k++) {
        const a = -0.55 + k * 0.035;
        const x = cx - 4 + Math.cos(a) * r, y = cy - 6 + Math.sin(a) * r;
        if (x < 62 && snap < 0.75 && Math.abs(k % 11) < 9) {
          dot(x, y, V, 2);
          if (snap < 0.45) dot(x - 0.9, y, Zc, 2);
        }
      }
      for (const [dx, ddy, br] of [[2, -13, 3], [3, -5, 2.4], [-5, -19, 2.2], [4, -23, 1.8]]) {
        orb(cx + dx * snap, cy + ddy * snap - 2, br * (1 - snap * 0.5));
      }
    } else {
      for (const [x, y, k] of [[55, 22, 0], [50, 14, 0.5]]) {
        const p = (f / 24 + k) % 1;
        orb(x + Math.sin(p * 7), y + 8 - p * 8, 1.8);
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
return pistol_shrimp_hi;
},
function(){
const lantern_bug_hi = (() => {
  // 長鼻のビワハゴロモ　12fps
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
  const bark = R("24140f 3a241c 5e3c28 86593a ae8050 cca070", (x, y) => T.vgrain(x * 1.1, y * 0.7) * 1.4 + T.speck(x * 0.8, y * 0.8) * 0.5, 16);
  const moss = R("2c4a1c 4a7a30 76a840 a8d068", T.speck, 8);
  const leg = R("24140f 3a241c 5e3c28 86593a", null, 8);
  const abd = R("8a4806 d87a0c ffb41c ffe650 fff4a8", null, 12);
  const thorax = R("0a3c32 125c4a 1e8a64 3cba74 90e488", T.soft, 12);
  const red = R("56060e 8e0e1c d02428 ff6246 ffa488", (x, y) => (rnd(Math.floor(x * 2.4), Math.floor(y * 2.4)) > 0.9 ? 0.16 : 0), 14);
  const eyeM = R("180c0a 3a241c 5e3c28 ae8050", null, 8);
  const wg = [hex("#0c4236"), hex("#125c4a"), hex("#1e8a64"), hex("#2ca46c"), hex("#3cba74"), hex("#90e488")];
  const hw = [hex("#2a1810"), hex("#2c56b8"), hex("#5c94ee"), hex("#ffb41c"), hex("#ffd030"), hex("#ffe650"), hex("#d87a0c")];
  const cream = hex("#f4e8c8"), yellow = hex("#ffe650"), orange = hex("#d87a0c"), white = hex("#ffffff"), K = hex("#251728");

  function wing(s, ang, len, wid, fn) {
    const rx = 34 + s * 3, ry = 30;
    const ux = s * Math.sin(ang), uy = Math.cos(ang);
    const vx = s * Math.cos(ang), vy = -Math.sin(ang);
    const pt = (a, b) => [rx + ux * a * len + vx * b * wid, ry + uy * a * len + vy * b * wid];
    part(() => poly([pt(0, -0.15), pt(0.14, 0.36), pt(0.3, 0.75), pt(0.52, 0.93), pt(0.75, 1), pt(0.92, 0.8), pt(1, 0.45), pt(1.02, 0.05), pt(0.95, -0.35), pt(0.77, -0.57), pt(0.55, -0.65), pt(0.36, -0.58), pt(0.2, -0.45)], (v, x, y, px, py) => {
      const a = ((x - rx) * ux + (y - ry) * uy) / len, b = ((x - rx) * vx + (y - ry) * vy) / wid;
      return fn(a, b, px, py);
    }));
    return pt;
  }
  const spots = [[0.3, 0.2], [0.55, -0.1], [0.62, 0.55], [0.82, 0.15]];

  function scene(f) {
    const ph = f * TAU / N;
    const open = Math.max(0, Math.min(1, 0.5 - Math.cos(ph) * 0.85));
    memo("trunk", () => {
      part(() => poly([[23, 6], [45, 6], [45, 62], [23, 62]], (v, x, y, px, py) => {
        const n = (x - 34) / 11;
        return tone(bark, 0.62 - n * 0.24 - n * n * 0.22, px, py, x, y);
      }));
      for (const [x, y, l] of [[26, 8, 12], [31, 45, 14], [40, 12, 9], [37, 52, 8], [27, 30, 10], [42, 36, 13]]) {
        curve([[x, y], [x + 1.2, y + l * 0.3], [x + 0.6, y + l * 0.6], [x, y + l]], bark.c[0], 2);
        curve([[x + 1.4, y + 1], [x + 2.2, y + l * 0.3], [x + 1.8, y + l * 0.6]], bark.c[13]);
      }
      ell(34, 6.4, 10.6, 1.4, bark.c[11]);
      part(() => {
        ell(24, 52, 3.1, 4.1, moss);
        ell(24.6, 56, 2, 2.2, moss);
      });
      part(() => ell(43, 9, 3.1, 3.1, moss));
      for (const s of [-1, 1]) {
        part(() => {
          path([[34 + s * 4, 30], [34 + s * 12, 24], [34 + s * 15, 27]], 1.3, 0.9, leg);
          path([[34 + s * 4, 36], [34 + s * 13, 36], [34 + s * 15, 41]], 1.3, 0.9, leg);
          path([[34 + s * 4, 41], [34 + s * 11, 49], [34 + s * 12, 55]], 1.3, 0.9, leg);
        });
      }
      part(() => ell(34, 44, 5.5, 12, abd));
      for (let y = 38; y < 54; y += 4) curve([[29.6, y - 0.6], [32, y + 0.4], [36, y + 0.4], [38.4, y - 0.6]], K, 2);
    });
    for (const s of [-1, 1]) {
      if (open > 0.08) {
        const pt = wing(s, 0.12 + open * 0.95, 25, 10 * (0.4 + open * 0.6), (a, b) => {
          const vein = Math.abs(((b - a * 0.3) * 4.2 + 20) % 1 - 0.5) < 0.07;
          if (a > 0.82) return vein ? hw[1] : hw[0];
          if (a > 0.68) return a > 0.75 ? hw[1] : hw[2];
          if (vein) return hw[6];
          return a > 0.46 ? hw[3] : a > 0.3 ? hw[4] : hw[5];
        });
        if (open > 0.35) {
          const e = pt(0.55, 0.15), k = open;
          part(() => ell(e[0], e[1], 5 * k, 5 * k, K));
          ell(e[0], e[1], 4 * k, 4 * k, yellow);
          ell(e[0], e[1], 2.5 * k, 2.5 * k, R("14307a 2c56b8 5c94ee a8d0ff"));
          ell(e[0], e[1], 1.2, 1.2, K);
          dot(e[0] - 1, e[1] - 1, white, 2);
        }
      }
      wing(s, 0.04 + open * 1.9, 24 + open * 2, 8, (a, b, px, py) => {
        for (const [sa, sb] of spots) {
          const q = (a - sa) * (a - sa) * 36 + (b - sb) * (b - sb) * 5;
          if (q < 0.42) return q < 0.1 ? (b > 0.3 ? orange : yellow) : b > 0.3 ? yellow : cream;
          if (q < 0.56) return wg[0];
        }
        if (a > 0.88) return a > 0.95 ? orange : hw[3];
        const net = Math.abs(((b * 3.4 - a * 1.5 + 20) % 1) - 0.5) < 0.09 || Math.abs((a * 9 + b * 1.2) % 1 - 0.5) < 0.07;
        if (net) return wg[5];
        const v = 2.2 + b * 2 - a * 0.6 + BAYER[((py & 3) << 2) | (px & 3)];
        return wg[clamp(Math.floor(v), 0, 4)];
      });
    }
    memo("front", () => {
      part(() => ell(34, 32, 6.1, 6.7, thorax));
      line(34, 27.6, 34, 37.6, thorax.c[2], 2);
      curve([[30.4, 30], [31.6, 33], [31, 36]], thorax.c[9]);
      part(() => ell(34, 24, 5.5, 4.7, abd));
      for (const s of [-1, 1]) {
        part(() => ell(34 + s * 5.5, 24, 2.9, 2.9, eyeM));
        dot(34 + s * 5.5 - 1, 23, white, 2);
        part(() => path([[34 + s * 4, 27], [34 + s * 8, 28], [34 + s * 9.4, 29.6]], 1.3, 0.8, red));
      }
    });
    const nod = Math.sin(ph * 2) * 1.5;
    const snout = bez([34, 21], [31, 10], [43 + nod, 6], 14);
    part(() => path(snout, 3.2, 1.6, red));
    curve(snout.slice(1, 12).map(p => [p[0] - 1, p[1] - 0.4]), red.c[11]);
    dot(43 + nod, 6, yellow, 3);
    dot(42.6 + nod, 5.6, white);
    for (const i of [2, 5, 8, 10]) dot(snout[i][0] + 0.4, snout[i][1] + 0.4, cream, 2);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return lantern_bug_hi;
},
function(){
const bun_cha_hi = (() => {
  // 炭火焼き肉のブンチャー　12fps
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
  const china = R("7a8cb0 a8bcdc d8e4f4 ffffff", null, 12);
  const blueP = R("14284c 20406c 3a68a4 6498d0 9cc4ec", null, 14);
  const noodle = R("a89e90 c4bcae e8e4d8 fffdf6 ffffff", null, 10);
  const herb = R("0e3c1e 1c6030 38983c 76cc4c b4ec80", (x, y) => (vn(x * 1.8, y * 1.8) - 0.5) * 0.24, 14);
  const sauce = R("6a3408 a8601c d68a28 f2b84c ffdc88", T.soft, 12);
  const meat = R("2a0e0a 4a1e14 7e3418 b4551e e2863a ffb468", (x, y) => (vn(x * 1.6, y * 1.6) - 0.5) * 0.4 + T.speck(x, y) * 0.5, 14);
  const wood = R("5a3414 8a5426 c4853c ecbc6c fcdc9c", T.grain, 10);
  const white = hex("#ffffff"), red = hex("#d82c24"), orange = hex("#ff8a30");

  function scene(f) {
    const ph = f * TAU / N;
    memo("plate", () => {
      part(() => ell(19, 53, 14.2, 8.7, china));
      part(() => ell(18, 50, 12.6, 6.5, (v, lx, ly, x, y) => tone(china, 0.62 + (ly - 50) / 22 + (lx - 18) / 60, x, y, lx, ly)));
      curve([[7, 56], [12, 59.6], [19, 61], [26, 59.6], [31, 56]], blueP.c[9], 2);
      for (const [x, y, rx, ry, a] of [[10, 42, 5, 4, -0.5], [23, 41, 5, 4, 0.5], [16, 37, 4.6, 5.2, -0.1], [13, 47, 5.2, 3.6, 0.3], [8, 48, 3.8, 3, -0.3]]) {
        part(() => ell(x, y, rx, ry, herb, a));
        curve([[x - 2.6, y + 2.2], [x, y + 0.2], [x + 2.4, y - 2.4]], herb.c[2]);
        for (const k of [-1, 1]) {
          line(x + k * 0.8, y - k * 0.6, x + k * 0.8 + 1.8, y - k * 0.6 + 0.2, herb.c[10]);
          line(x + k * 0.8, y - k * 0.6, x + k * 0.8 - 0.4, y - k * 0.6 - 1.8, herb.c[10]);
        }
      }
      part(() => ell(20, 49, 10.2, 6.5, noodle));
      for (let k = 0; k < 7; k++) {
        curve(bez([11 + (k % 2), 45.6 + k * 1.4], [20 + (k % 3) * 2 - 2, 40.6 + k * 2.1], [29 - (k % 2), 47 + k * 1.1], 12), noodle.c[1]);
        curve(bez([12, 44.8 + k * 1.4], [20, 39.8 + k * 2.1], [28, 46.2 + k * 1.1], 12), white);
      }
    });
    memo("bowl", () => {
      part(() => area(27, 40, 61, 62, (lx, ly, x, y) => {
        const nx = (lx - 45) / 16.2, ny = (ly - 42) / 19.2;
        if (ly < 42 || nx * nx + ny * ny > 1) return 0;
        let v = 0.62 - nx * 0.34 - (ly - 42) / 70 - nx * nx * 0.2 + (Math.abs(nx + 0.6) < 0.07 ? 0.3 : 0);
        if (ly >= 49 && ly < 53.4) {
          if (ly < 49.6 || ly >= 52.8) return tone(china, v + 0.2, x, y, lx, ly);
          const u = (lx % 4) - 2, w = ly - 51.2;
          return tone(Math.abs(u) + Math.abs(w) < 1.7 && !(Math.abs(u) + Math.abs(w) < 0.7) ? china : blueP, v + (Math.abs(u) + Math.abs(w) < 1.7 ? 0.2 : -0.24), x, y, lx, ly);
        }
        return tone(blueP, v, x, y, lx, ly);
      }));
      part(() => box(37, 59.8, 54, 63.4, 1.4, blueP, 1.2));
      part(() => ell(45, 42, 16.2, 6.5, china));
      ell(45, 42.5, 13.8, 4.7, (v, lx, ly, x, y) => tone(sauce, 0.4 + (ly - 42.5) * 0.07 - (lx - 45) * 0.012, x, y, lx, ly));
      curve([[35, 41.4], [39, 40], [43, 39.8]], sauce.c[11], 2);
      for (const [x, y, rx] of [[50, 40, 5], [40, 44, 4.4], [54, 44, 4], [47, 45, 4.6]]) {
        part(() => ell(x, y, rx, 3.3, meat));
        curve([[x - 2.4, y - 1.4], [x - 0.6, y], [x, y + 1.6]], meat.c[1], 2);
        curve([[x + 0.8, y - 2], [x + 2.2, y - 0.6], [x + 3, y + 0.4]], meat.c[1], 2);
        dot(x - 1.6, y - 1.8, meat.c[13], 2);
      }
      for (const [x, y] of [[36, 41.6], [57, 42]]) {
        part(() => ell(x, y, 1.8, 1.2, orange));
        dot(x, y, red, 2);
      }
      for (const [x, y] of [[46, 39.4], [44.6, 41], [52, 45.6]]) part(() => ell(x, y, 1.6, 0.9, herb, x));
    });
    const c = (1 - Math.cos(ph)) / 2;
    const dip = Math.max(0, (c - 0.6) / 0.4);
    const tx = 17 + c * 27, ty = 34 - Math.sin(c * Math.PI) * 13 + dip * 4;
    const bottom = c < 0.3 ? 47 : Math.min(43, ty + 17);
    for (let k = -3; k <= 3; k++) {
      const u = k * 0.72;
      part(() => path(bez([tx + u, ty], [tx + u * 2.6 + Math.sin(ph * 3 + k) * 2, (ty + bottom) / 2], [tx + u * 1.7, bottom - Math.abs(u)], 10), 0.75, 0.65, noodle));
    }
    part(() => {
      ell(tx, ty, 4.1, 2.7, noodle);
      curve([[tx - 3, ty + 0.6], [tx, ty - 0.6], [tx + 3, ty + 0.4]], noodle.c[2]);
    });
    part(() => {
      cap(tx - 2, ty + 1, tx + 14, ty - 14, 1, 1.5, wood);
      part(() => cap(tx + 2, ty + 2, tx + 17, ty - 10, 1, 1.5, wood));
    });
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k * 0.5) % 1;
      const x = 55 + k * 5 - 2, y = 34 - p * 14;
      for (let j = 0; j < 7; j += 0.4) {
        const sx = x + Math.sin((j + p * 12) * 0.9) * 1.6, sy = y - j;
        if (p < 0.85 && sy > 4) {
          mist(sx, sy, hex("#6498d0"), 2);
          mist(sx + 0.8, sy, hex("#b8d8f4"), j > 1 && j < 5.6 ? 2 : 1);
        }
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
return bun_cha_hi;
},
function(){
const feijoada_hi = (() => {
  // 黒豆煮込みフェイジョアーダ　12fps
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
  const clay = R("2e100c 4a1e16 7b3420 a85030 d07444 eea066 ffc490", (x, y) => T.speck(x * 0.9, y * 0.9) * 0.45 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.14, 16);
  const stew = R("0e060a 150a10 2e161c 4c2a30", T.speck, 10);
  const bean = R("0e060a 1c0e14 2e161c 4c2a30 7c5058 b08890", null, 12);
  const saus = R("4a0e0c 8a1e18 c23a26 e8684a ffc0a0", (x, y) => T.speck(x * 1.2, y * 1.2) * 0.7, 14);
  const peel = R("8a3a04 c85c0c ff9418 ffc43c", (x, y) => (rnd(Math.floor(x * 2.4), Math.floor(y * 2.4)) > 0.85 ? 0.18 : 0), 10);
  const pulp = R("e07808 ff9418 ffc43c ffdc60", (x, y) => (vn(x * 2.4, y * 2.4) - 0.5) * 0.35, 12);
  const rice = R("8c96b4 c8d0e4 f0f2fa ffffff", null, 10);
  const herb = R("174a22 2a6a34 58b040 a0e070", T.speck, 8);
  const pith = hex("#ffea98"), white = hex("#ffffff");

  function orange(x, y, r) {
    part(() => ell(x, y, r, r, peel));
    ell(x, y, r - 1.1, r - 1.1, pith);
    ell(x, y, r - 1.8, r - 1.8, (v, lx, ly, px, py) => {
      const dx = lx - x, dy = ly - y, d = Math.hypot(dx, dy);
      return tone(pulp, 0.74 - d / r * 0.34 - (dx + dy) / r * 0.2, px, py, lx, ly);
    });
    for (let a = 0; a < 8; a++) line(x, y, x + Math.cos(a * TAU / 8 + 0.3) * (r - 1.6), y + Math.sin(a * TAU / 8 + 0.3) * (r - 1.6), pith);
    ell(x, y, 0.9, 0.9, pith);
    dot(x - r * 0.45, y - r * 0.45, white, 2);
  }

  function scene(f) {
    const ph = f * TAU / N;
    memo("pot", () => {
      for (const s of [-1, 1]) {
        part(() => path([[30 + s * 21, 34], [30 + s * 23.4, 34.4], [30 + s * 24.4, 36], [30 + s * 24, 40], [30 + s * 22.4, 41.6], [30 + s * 20, 42]], 2.4, 2.4, clay));
      }
      part(() => area(6, 34, 54, 58, (lx, ly, x, y) => {
        const nx = (lx - 30) / 23, ny = (ly - 34) / 23;
        if (ly < 34 || nx * nx + ny * ny > 1) return 0;
        const v = 0.6 - nx * 0.4 - ny * 0.3 - nx * nx * 0.14 + (Math.abs(nx + 0.55) < 0.08 && ny < 0.7 ? 0.16 : 0);
        return tone(clay, v, x, y, lx, ly);
      }));
      curve([[10, 45], [18, 48], [30, 49.4], [42, 48], [50, 45]], clay.c[2], 2);
      curve([[10.4, 46], [18, 49], [30, 50.4], [42, 49], [49.6, 46]], clay.c[12]);
      for (let x = 14; x <= 46; x += 8) curve([[x, 52], [x + 1.6, 53.8], [x + 3.2, 52]], clay.c[13], 2);
      part(() => ell(30, 34, 23.2, 9.1, clay));
      curve([[10, 31], [18, 26.8], [30, 25.8], [40, 26.6]], clay.c[14]);
      ell(30, 34.5, 19.6, 6.9, stew);
      for (let i = 0; i < 46; i++) {
        const x = 12 + (i * 13.7) % 37, y = 29.6 + (i * 5.3) % 10;
        if ((x - 30) * (x - 30) / 330 + (y - 34.5) * (y - 34.5) / 34 > 1) continue;
        part(() => ell(x, y, 2.3, 1.7, bean, ((i % 5) - 2) * 0.4));
        dot(x - 0.9, y - 0.7, bean.c[10]);
      }
      for (const [x, y] of [[27, 29], [40, 31], [20, 33], [34, 37]]) {
        part(() => ell(x, y, 4.3, 3.1, saus));
        ell(x, y - 0.4, 3, 1.9, (v, lx, ly, px, py) => {
          const spk = vn(lx * 2.2, ly * 2.2);
          return spk > 0.7 ? saus.c[13] : spk < 0.26 ? saus.c[3] : tone(saus, 0.64 - (lx - x + ly - y) * 0.05, px, py, lx, ly);
        });
        dot(x - 1.2, y - 1.4, saus.c[13], 2);
      }
    });
    for (const [x, y, k] of [[27, 36, 0], [44, 35, 9], [15, 35, 17], [33, 31, 5]]) {
      const p = (f + k) % 24;
      if (p < 12) {
        const r = 1 + p * 0.2;
        part(() => ell(x, y - p * 0.1, r, r, bean));
        dot(x - r * 0.4, y - p * 0.1 - r * 0.45, hex("#f0d0c8"), 2);
      } else if (p < 15) {
        const r = 2 + (p - 12) * 1.5;
        for (let a = 0; a < 6; a++) dot(x + Math.cos(a * TAU / 6) * r, y - 2 + Math.sin(a * TAU / 6) * r * 0.7, hex("#eea066"), 2);
      }
    }
    memo("sides", () => {
      orange(46, 28, 7.7);
      orange(53, 34, 5.9);
      part(() => poly([[39, 52], [60, 52], [57, 61.4], [43, 61.4]], clay, 1.8));
      curve([[41.6, 56], [49.6, 57], [57.6, 56]], clay.c[2], 2);
      part(() => {
        ell(49.5, 51, 9.1, 6.1, rice);
        ell(46, 52, 5.1, 3.7, rice);
        ell(54, 52, 4.7, 3.7, rice);
      });
      for (let i = 0; i < 30; i++) {
        const x = 42.6 + rnd(i, 21) * 14, y = 46.6 + rnd(i, 33) * 8;
        if ((x - 49.5) * (x - 49.5) / 64 + (y - 51) * (y - 51) / 28 > 1) continue;
        line(x, y, x + 0.8, y + (i % 2 ? 0.5 : -0.5), rice.c[i % 3 ? 3 : 9]);
      }
      part(() => {
        ell(53, 46, 3.1, 1.7, herb, -0.3);
        ell(50.6, 45.4, 2, 1.3, herb, 0.6);
      });
    });
    for (let k = 0; k < 3; k++) {
      const p = (f / 24 + k / 3) % 1;
      const x = 14 + k * 9, y = 26 - p * 14;
      for (let j = 0; j < 8; j += 0.4) {
        const sx = x + Math.sin((j + p * 14) * 0.8 + k) * 2, sy = y - j;
        if (p < 0.85 && sy > 3) {
          mist(sx, sy, hex("#b8c2da"), 2);
          mist(sx + 0.8, sy, hex("#eef1fa"), j > 1.2 && j < 6.4 && p < 0.6 ? 2 : 1);
        }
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
return feijoada_hi;
},
function(){
const alfajor_hi = (() => {
  // アルファホール　12fps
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
  const dough = R("6a3a14 8a5220 bc7c34 e2a954 f8d284 fff0c0 fff8dc", (x, y) => (vn(x * 1.3, y * 1.3) - 0.5) * 0.18 + (vn(x * 3.2, y * 3.2) - 0.5) * 0.14, 18);
  const carm = R("3a1602 5a2408 8e4210 c26a1a ee9a34 ffc870 ffe0a0", null, 16);
  const plate = R("24466e 3a68a4 6498d0 b8d8f4 e4f2ff", null, 14);
  const sugarA = hex("#ffffff"), sugarB = hex("#e8e0f0"), crumbA = hex("#e2a954"), crumbB = hex("#bc7c34");

  function disc(x, y, rx, ry) {
    part(() => {
      ell(x, y + 4, rx, ry, (v, lx, ly, px, py) => tone(dough, 0.44 - (lx - x) / rx * 0.22, px, py, lx, ly));
      box(x - rx, y, x + rx, y + 4, 0.1, (v, lx, ly, px, py) => tone(dough, 0.46 - (lx - x) / rx * 0.24 - (ly - y) * 0.02, px, py, lx, ly), 0);
    });
    part(() => ell(x, y, rx, ry, (v, lx, ly, px, py) => {
      const q = Math.hypot((lx - x) / rx, (ly - y) / ry);
      return tone(dough, 0.7 - (lx - x) / rx * 0.14 - (ly - y) / ry * 0.1 - (q > 0.82 ? (q - 0.82) * (ly > y ? 1.4 : -1) : 0), px, py, lx, ly);
    }));
    for (let k = 0; k < 22; k++) {
      const px = x + Math.cos(k * 2.4) * rx * (0.2 + (k % 5) * 0.17), py = y + Math.sin(k * 2.4) * ry * (0.2 + (k % 5) * 0.17);
      dot(px, py, k % 2 ? dough.c[5] : dough.c[16], k % 3 ? 1 : 2);
      if (k % 2) dot(px, py - 0.4, dough.c[15]);
    }
  }
  function sugar(x, y, rx, ry, count) {
    for (let k = 0; k < count; k++) {
      const r = Math.sqrt((k + 0.5) / count) * 0.84, a = k * 2.39996;
      dot(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, k % 3 ? sugarA : sugarB, k % 4 ? 1 : 2);
    }
  }
  function half(cx, cy, side) {
    const layer = (dy, rx, ry, th, fn) => part(() => {
      area(cx - rx, cy + dy - ry, cx + rx, cy + dy + ry + th, (x, y, px, py) => {
        const t = (x - cx) * side;
        const nx = (x - cx) / rx;
        if (t < Math.sin((y - cy) * 1.9) * 1.1 + (vn(x, y * 2) - 0.5) * 1.6 || nx * nx > 1) return 0;
        const h = ry * Math.sqrt(1 - nx * nx), v = y - cy - dy;
        if (v < -h || v > h + th) return 0;
        return fn(t, v, h, x, y, px, py);
      });
    });
    const cookie = (t, v, h, x, y, px, py) => tone(dough, (v > h - 0.6 ? 0.38 - (v - h) * 0.05 : v < -h + 1.6 ? 0.9 : 0.68) - (x - cx) * 0.008 + (t < 2 ? 0.14 : 0), px, py, x, y);
    layer(9, 13, 4.4, 3, cookie);
    layer(5, 13.5, 4, 2, (t, v, h, x, y, px, py) => tone(carm, v > h - 0.4 ? 0.24 : v < -h + 1.4 ? 0.82 : 0.58, px, py, x, y));
    layer(0, 13, 5.4, 3, cookie);
    sugar(cx + side * 6, cy - 0.5, 6.5, 4, 40);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph)) / 2;
    memo("plate", () => {
      part(() => ell(34, 54, 27.2, 9.1, plate));
      ell(34, 53, 23.2, 6.5, (v, lx, ly, x, y) => tone(plate, 0.74 + (ly - 53) / 22 - (lx - 34) / 160, x, y, lx, ly));
      curve([[13, 56], [20, 59.6], [34, 61], [48, 59.6], [55, 56]], plate.c[11], 2);
    });
    const gap = 1 + pull * 7;
    const lx = 33 - gap * 0.6, rx = 45 + gap * 0.6;
    half(lx - 1, 20, -1);
    half(rx - 1, 20, 1);
    for (const [dy, sag, r] of [[25, 3, 1.35], [28, 5, 1.05]]) {
      const a = lx - 1, b = rx - 1;
      const p = bez([a, dy], [(a + b) / 2, dy + sag * (1.4 - pull)], [b, dy], 12);
      part(() => path(p, r, r, carm));
      curve(p.slice(1, 11).map(q => [q[0], q[1] - 0.5]), carm.c[14]);
    }
    for (let k = 0; k < 4; k++) {
      const p = (f / 24 + k / 4) % 1;
      const x = 42 + k * 2.4 - 2 + Math.sin(k * 2 + p * 3) * 2, y = 33 + p * 16;
      dot(x, y, k % 2 ? crumbB : crumbA, k % 2 ? 3 : 2);
    }
    memo("whole", () => {
      disc(24, 49, 15, 6.6);
    });
    part(() => {
      ell(24, 44.4, 15.1, 6.1, carm);
      box(9, 41, 39.6, 44.4, 0.3, (v, x, y, px, py) => tone(carm, 0.62 - (x - 24) / 34, px, py, x, y), 0);
      ell(24, 41, 15.1, 6, carm);
      cap(17, 47, 17, 52 + pull * 2, 2.4, 2, carm);
    });
    curve([[11.6, 46.2], [16, 48.8], [22, 49.8]], carm.c[14], 2);
    dot(16.2, 51 + pull * 2, carm.c[15], 2);
    memo("top", () => {
      disc(24, 36, 15, 7);
      sugar(24, 36, 14, 6, 100);
    });
    if (f % 16 < 6) glint(12, 27, f % 16 < 3 ? 5 : 3, sugarB, sugarA);
    if ((f + 8) % 16 < 6) glint(53, 45, (f + 8) % 16 < 3 ? 5 : 3, sugarB, sugarA);
    for (let k = 0; k < 7; k++) {
      const p = (f / 48 + k / 7) % 1;
      const x = 10 + (k * 11) % 28, y = 12 + p * 18;
      mist(x + Math.sin(p * 9 + k) * 0.6, y, hex("#b4a8cc"), 2);
      mist(x + Math.sin(p * 9 + k) * 0.6 - 0.2, y - 0.2, sugarA, 1);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return alfajor_hi;
},
function(){
const shingen_mochi_hi = (() => {
  // きな粉の信玄風もち　12fps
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
  const lacq = R("4a0c14 7a1a20 b02c30 e05848 ff8c74", null, 14);
  const kinako = R("7a5018 a87428 cc9838 e8bc58 fada88 fff0bc", (x, y) => (vn(x * 2.2, y * 2.2) - 0.5) * 0.24 + (rnd(Math.floor(x * 2.4), Math.floor(y * 2.4)) - 0.5) * 0.18, 16);
  const syrup = R("1c0a14 2e1420 4a2430 6e3a3c a0604c d8947c", null, 14);
  const glassB = R("3c5478 6c8ab0 a8c8e4 e0f2fc ffffff", null, 12);
  const paper = R("8a5c30 c89458 f0cc90 ffe8c0", (x, y) => (vn(x * 2, y * 2) - 0.5) * 0.12, 10);
  const stick = R("6a4420 c89458 f0cc90 fff0d0", T.grain, 10);
  const pick2 = R("14501c 3a8a44 7cc870", null, 8);
  const white = hex("#ffffff"), petal = hex("#fada88"), gold = hex("#e8bc58");

  function cube(x, y, s) {
    part(() => {
      poly([[x - s, y - 3], [x + s - 2, y - 1], [x + s - 2, y + s], [x - s, y + s - 2]], kinako, 1.4, 0.6);
      poly([[x + s - 2, y - 1], [x + s + 2, y - 4], [x + s + 2, y + s - 3], [x + s - 2, y + s]], kinako, 1, 0.34);
      poly([[x - s, y - 3], [x - s + 5, y - 6], [x + s + 2, y - 4], [x + s - 2, y - 1]], kinako, 1.2, 0.84);
    });
    for (let k = 0; k < 16; k++) {
      const px = x - s + 1 + (k * 5.3) % (s * 2 - 3), py = y - 0.6 + (k * 3.1) % (s - 1);
      dot(px, py, k % 2 ? kinako.c[13] : kinako.c[3]);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    memo("base", () => {
      part(() => poly([[7, 41], [24, 33], [52, 36], [52, 40], [37, 47], [7, 46]], lacq, 1.6));
      part(() => poly([[10, 42], [25, 35], [49, 38], [36, 45]], lacq, 0, 0.2));
      cube(31, 34, 7);
      cube(18, 40, 7);
      cube(36, 42, 7);
      part(() => poly([[7, 44], [37, 49], [37, 61], [10, 56]], lacq, 1.6, 0.56));
      part(() => poly([[37, 49], [52, 40], [50, 52], [37, 61]], lacq, 1.4, 0.3));
      curve([[8, 45], [36, 50]], lacq.c[12], 2);
      curve([[38, 49], [51, 41]], lacq.c[9]);
      curve([[11, 55], [36, 59.6]], lacq.c[10]);
      for (const [x, y] of [[17, 52], [27, 54]]) {
        for (let a = 0; a < 5; a++) ell(x + Math.cos(a * TAU / 5 - 1.57) * 2.4, y + Math.sin(a * TAU / 5 - 1.57) * 2.4, 1.5, 1.5, petal);
        ell(x, y, 1.1, 1.1, gold);
        dot(x, y, lacq.c[6], 2);
      }
    });
    for (let k = 0; k < 40; k++) {
      const x = 9 + (k * 17.3) % 46, y = 58.6 + (k * 2.7) % 4;
      mist(x, y, k % 3 ? gold : kinako.c[5], k % 5 ? 1 : 2);
    }
    const tilt = Math.sin(ph) * 0.1;
    const mouth = [35, 21];
    const ang = 0.62 - tilt;
    const P = (d, w) => [mouth[0] + Math.cos(-ang) * d - Math.sin(-ang) * w, mouth[1] + Math.sin(-ang) * d + Math.cos(-ang) * w];
    part(() => poly([P(4, -3.6), P(8, -7), P(20, -7), P(23, -4), P(23, 4), P(20, 7), P(8, 7), P(4, 3.6)], glassB, 2.4));
    part(() => poly([P(6, -1), P(10, -5), P(20, -5), P(21, 3), P(18, 5), P(8, 5), P(6, 3)], syrup, 1.8));
    part(() => poly([P(0, -3.4), P(6, -3.4), P(6, 3.4), P(0, 3.4)], glassB, 1.2));
    part(() => cap(P(0, -4)[0], P(0, -4)[1], P(0, 4)[0], P(0, 4)[1], 1.4, 1.4, glassB));
    part(() => poly([P(11, -4.4), P(18, -4.4), P(18, 4.4), P(11, 4.4)], paper, 1));
    const lf = P(14.5, 0);
    ell(lf[0], lf[1], 2.7, 2.7, lacq);
    ell(lf[0], lf[1], 1, 1, petal);
    const h0 = P(9, -5.6), h1 = P(19, -5.6);
    line(h0[0], h0[1], h1[0], h1[1], white, 2);
    const [sx, sy] = P(0, 3);
    const wob = Math.sin(ph * 4) * 1.2;
    const stream = bez([sx, sy], [30 + wob, 25], [31 - wob * 0.5, 30], 12);
    part(() => path(stream, 1.6, 1.1, syrup));
    curve(stream.slice(1, 10).map(q => [q[0] - 0.4, q[1]]), syrup.c[11]);
    const n = 24 + Math.floor((1 - Math.cos(ph)) / 2 * 14);
    const sp = [];
    for (let i = 0; i <= n; i++) {
      const a = i * 0.34 + 0.2, r = 1 + i * 0.2;
      sp.push([31 + Math.cos(a) * r, 30.5 + Math.sin(a) * r * 0.5]);
    }
    curve(sp.map(q => [q[0], q[1] + 0.8]), syrup.c[1], 3);
    for (let i = 0; i < sp.length - 1; i++) {
      line(sp[i][0], sp[i][1], sp[i + 1][0], sp[i + 1][1], syrup.c[i % 6 < 2 ? 9 : 6], 2);
    }
    part(() => ell(31, 30.5, 2.7, 1.9, syrup));
    dot(30, 29.8, white, 2);
    for (const [x, y, len] of [[26, 33, 5], [37, 31, 4]]) {
      const l = len + Math.sin(ph + x);
      part(() => {
        cap(x, y, x, y + l, 0.6, 0.6, syrup);
        ell(x, y + l + 1, 1.3, 1.5, syrup);
      });
      dot(x - 0.4, y + l + 0.6, syrup.c[12]);
    }
    const glide = Math.floor(f / 2) % (sp.length - 1);
    dot(sp[glide][0], sp[glide][1], white, 2);
    dot(sx + 0.8, sy + 3 + (f % 12) * 0.6, syrup.c[10], 2);
    memo("pick", () => {
      part(() => cap(17, 40, 9, 22, 1, 1.2, stick));
      part(() => ell(9, 22, 2.1, 2.1, pick2));
      dot(8.4, 21.3, white, 2);
    });
    if (f % 24 < 6) glint(27, 29, f % 24 < 3 ? 5 : 3, kinako.c[14], white);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return shingen_mochi_hi;
},
function(){
const couscous_plate_hi = (() => {
  // 野菜のクスクス　12fps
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
  const dish = R("10305a 1c4a7a 2e72ae 62a4d6 a8d0ee", null, 14);
  const inner = R("8cb0d4 b8d4ec d6ecfa ffffff", null, 10);
  const grain = R("7a4c08 9a6410 c88a18 eab428 fcd848 fff09a fffcd8", null, 16);
  const squash = R("6a2204 a83a08 e06010 ff8c24 ffb860 ffd898", (x, y) => T.soft(x, y) + (vn(x * 2.4, y * 2.4) > 0.72 ? 0.1 : 0), 16);
  const skinG = R("0c3418 1e5c2c 3a9038 80c850", T.speck, 10);
  const flesh = R("c8c070 e8e49c fff09a fffcd8", T.soft, 8);
  const chick = R("5a3414 8a5428 c48a44 f0c078 ffe4ac", T.soft, 14);
  const herb = R("10401c 1e5c2c 3a9038 80c850 c0ee88", null, 12);
  const woodL = R("5a3414 8a5428 c48a44 f0c078 ffdca4", T.grain, 14);
  const broth = R("8a2c04 c44c08 e06010 ff8c24 ffb860 ffe0a8", null, 14);
  const white = hex("#ffffff"), pale = hex("#fff09a");

  function food() {
    part(() => ell(34, 50, 27.6, 11.5, dish));
    ell(34, 49, 23.3, 8.1, inner);
    for (let k = 0; k < 16; k++) {
      const a = k * TAU / 16;
      dot(34 + Math.cos(a) * 25.4, 50 + Math.sin(a) * 9.9, white, 2);
    }
    curve([[14, 57], [23, 60], [34, 61], [45, 60], [54, 57]], dish.c[11]);
    part(() => area(11, 24, 57, 57, (x, y, px, py) => {
      const nx = (x - 34) / 22;
      const topY = 26 + nx * nx * 22 + Math.sin(x * 1.3) * 0.9 + (vn(x * 2, 3) - 0.5) * 1.6;
      const botY = 50 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 6;
      if (Math.abs(nx) > 1 || y < topY || y > botY) return 0;
      let v = 0.64 - nx * 0.28 - (y - 30) * 0.011;
      const gx = Math.floor((px + (Math.floor(py / 3) % 2) * 1.5) / 3), gy = Math.floor(py / 3);
      const u = (px + (gy % 2) * 1.5) % 3, w = py % 3;
      v += (rnd(gx, gy) - 0.5) * 0.4 + (u < 1.5 && w < 1 ? 0.2 : w >= 2 ? -0.2 : 0);
      return tone(grain, v, px, py, x, y);
    }));
    part(() => poly([[13, 40], [19, 31], [28, 33], [30, 44], [18, 47]], squash, 2.6));
    part(() => path([[13, 40], [16, 34.4], [19, 31], [23, 31.2], [28, 33]], 1.8, 1.8, skinG));
    curve([[19, 36], [21, 40], [23, 44]], squash.c[13], 2);
    curve([[25, 37], [27, 42]], squash.c[13]);
    curve([[17, 39], [19.4, 45]], squash.c[4]);
    part(() => cap(30, 34, 54, 46, 5.4, 2.4, squash));
    for (const k of [0.2, 0.45, 0.7]) {
      const x = 30 + 24 * k, y = 34 + 12 * k;
      curve([[x + 1.4, y - 3], [x + 0.6, y - 1], [x - 1, y + 0.6]], squash.c[3], 2);
    }
    line(33, 32, 51, 42, squash.c[14]);
    part(() => ell(29, 34, 3.1, 3.5, herb));
    ell(29, 34, 1.3, 1.5, squash);
    part(() => ell(44, 49, 6.1, 4.7, skinG));
    ell(44, 49, 4.5, 3.3, flesh);
    for (const [x, y] of [[43, 48], [45.4, 49.6], [46, 47.6], [42.4, 50]]) dot(x, y, flesh.c[0], 2);
    for (const [x, y] of [[24, 48], [31, 51], [37, 45], [54, 52], [15, 51], [39, 53], [49, 40]]) {
      part(() => {
        ell(x, y, 3.2, 2.9, chick);
        ell(x + 2, y - 1.6, 1, 0.9, chick);
      });
      dot(x - 1.2, y - 1.2, pale, 2);
      curve([[x + 0.4, y - 1.6], [x + 1, y], [x + 0.4, y + 1.4]], chick.c[3]);
    }
    for (const [x, y] of [[27, 28], [38, 30], [33, 42]]) {
      part(() => {
        ell(x, y, 2.8, 1.7, herb, 0.3);
        ell(x + 2, y - 2, 1.7, 1.9, herb, -0.4);
        ell(x - 1.6, y - 1.6, 1.4, 1.6, herb, 0.5);
      });
      line(x, y, x + 2, y - 2, herb.c[10]);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    memo("food", food);
    const sway = Math.sin(ph) * 3;
    const lx = 44 + sway, ly = 14 + Math.cos(ph);
    part(() => {
      cap(lx + 4, ly - 1, 57, 6, 1.6, 1.8, woodL);
      ell(57, 6, 2.1, 2.1, woodL);
    });
    const flow = Math.sin(ph * 4);
    const stream = bez([lx - 7, ly + 1], [lx - 13 + flow, ly + 6], [lx - 11, 30], 12);
    part(() => path(stream, 1.9, 1.3, broth));
    curve(stream.slice(1, 10).map(q => [q[0] - 0.6, q[1]]), broth.c[12]);
    part(() => ell(lx, ly + 1, 8.1, 5.5, woodL));
    ell(lx - 1, ly - 0.6, 6.3, 2.6, woodL.c[2]);
    ell(lx - 1, ly - 0.3, 5.8, 2.1, broth);
    line(lx - 4, ly - 1, lx - 2, ly - 1.2, broth.c[12], 2);
    dot(lx - 1, ly - 1.2, white, 2);
    for (let k = 0; k < 6; k++) {
      const p = (f / 12 + k / 6) % 1;
      const s = k % 2 ? 1 : -1;
      dot(lx - 11 + s * p * (4 + k % 3 * 2), 29 - Math.sin(p * Math.PI) * 4 + p * 3, p < 0.5 ? broth.c[8] : broth.c[5], p < 0.5 ? 3 : 2);
    }
    const gl = [[22, 36], [42, 33], [33, 38], [18, 49], [49, 46], [36, 27]];
    gl.forEach(([x, y], k) => {
      const p = (f + k * 8) % 24;
      if (p < 6) glint(x, y, p === 2 || p === 3 ? 5 : 3, pale, white);
    });
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return couscous_plate_hi;
},
function(){
const holter_monitor_hi = (() => {
  // ホルター心電計　12fps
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
  const body = R("363c5a 4a5070 737c9c a6aec8 d4daea f4f6fc ffffff", (x, y) => (vn(x * 3, y * 3) - 0.5) * 0.06, 18);
  const belt = R("1a1c30 2a2c44 484c70 6a7098", (x, y) => (Math.floor(x * 2.4) % 3 === 0 ? -0.14 : 0.03) + (Math.floor(y * 2.4) % 2 ? 0.05 : -0.05), 12);
  const cols = {
    r: R("6a0c1c a01c28 d8303a ff7a70 ffc0b4", null, 12), y: R("8a5c04 c48a0c f0b414 ffe468 fff6bc", null, 12),
    g: R("0a5c2c 14903e 20c060 8cffb0 dcffe8", null, 12), u: R("123070 1c4ca8 2c6ad8 72b4ff c0e0ff", null, 12),
    k: R("12131f 1c1e32 2a2c44 484c70 767ca4", null, 12)
  };
  const scr = R("081c18 0c2a24 103a30 165040", null, 8);
  const gridc = hex("#165040"), green = hex("#20c060"), mintc = hex("#8cffb0"), white = hex("#ffffff"), dimg = hex("#0c6038");
  const wave = [0, 0, 0, -1, -2, -1, 0, 0, 2, -6, 4, 0, 0, -2, -2, -1];
  const leads = [
    { e: [11, 30], c: [8, 47], o: [23, 37], col: "r" },
    { e: [16, 15], c: [27, 27], o: [28, 34], col: "y" },
    { e: [34, 10], c: [27, 20], o: [34, 34], col: "g" },
    { e: [52, 15], c: [40, 27], o: [40, 34], col: "u" },
    { e: [57, 30], c: [60, 47], o: [45, 37], col: "k" }
  ];

  function scene(f) {
    const beat = f % 16;
    const on = beat < 4;
    memo("belt", () => {
      part(() => box(7, 50, 62, 57, 1.2, belt, 1.4));
      for (let x = 10; x < 60; x += 4) line(x, 53.5, x + 1.8, 53.5, belt.c[11]);
      line(8, 51.4, 61, 51.4, belt.c[7]);
      line(8, 55.6, 61, 55.6, belt.c[7]);
    });
    leads.forEach((l, i) => {
      const sw = Math.sin(f * TAU / 24 + i * 1.3) * 1.5;
      const p = bez(l.o, [l.c[0] + sw, l.c[1]], [l.e[0], l.e[1] + 3], 16);
      part(() => path(p, 1.35, 1.35, cols[l.col]));
      if (beat < 12) {
        const at = p[Math.min(16, Math.floor(beat * 1.4))];
        dot(at[0], at[1], cols[l.col].c[11], 4);
        dot(at[0], at[1], white, 2);
      }
    });
    memo("pads", () => {
      leads.forEach(l => {
        const [x, y] = l.e;
        part(() => ell(x, y, 6.1, 6.1, body));
        ell(x, y, 4.4, 4.4, (v, lx, ly, px, py) => tone(body, 0.66 + (lx - x + ly - y) / 22, px, py, lx, ly));
        part(() => ell(x, y, 3.3, 3.3, cols[l.col]));
        dot(x - 1.1, y - 1.1, white, 3);
        part(() => ell(x, y + 4.6, 1.7, 1.9, body));
      });
    });
    memo("device", () => {
      part(() => box(19, 32, 49.4, 61.4, 2.6, body, 2.2, 0.68));
      for (const x of [23, 28, 34, 40, 45]) part(() => box(x - 1.2, 30.6, x + 1.9, 34, 0.8, belt, 0.9));
      part(() => box(22, 37, 46.4, 52.4, 1.6, cols.k, 1.2));
      box(23.4, 38.4, 45, 51, 0.6, (v, x, y, px, py) => tone(scr, 0.55 - (y - 38) / 40, px, py, x, y), 0);
      for (let x = 26; x < 45; x += 4.4) line(x, 38.8, x, 50.6, gridc);
      for (let y = 41; y < 51; y += 3.3) line(23.8, y, 44.6, y, gridc);
      line(20.6, 36, 20.6, 57, white, 2);
      line(28, 33.8, 40, 33.8, white);
      part(() => ell(26, 56.4, 3.1, 3.1, body));
      dot(25.2, 55.6, white, 2);
      part(() => box(30.6, 54.4, 38, 58.4, 1.4, body, 1.2));
      line(32, 56.4, 36.4, 56.4, body.c[5]);
      part(() => ell(43, 56.4, 4.1, 4.1, body));
    });
    const pts = [];
    for (let x = 23; x < 44; x++) pts.push([x + 0.8, 45 + wave[(x + f) % 16]]);
    curve(pts, dimg, 4);
    curve(pts, green, 2);
    curve(pts.slice(pts.length - 4), mintc, 2);
    const tip = pts[pts.length - 1];
    dot(tip[0], tip[1], white, 3);
    if (on) {
      ell(43, 56.4, 3, 3, cols.g);
      dot(42.2, 55.6, white, 3);
      const r = beat < 2 ? 5.4 : 6.4;
      for (let a = 0; a < 8; a++) glint(43 + Math.cos(a * TAU / 8) * r, 56.4 + Math.sin(a * TAU / 8) * r, 1, beat < 2 ? mintc : green);
    } else {
      ell(43, 56.4, 3, 3, R("0a241c 0c2a24 165040 2a7a58"));
      dot(42.2, 55.6, cols.g.c[7], 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return holter_monitor_hi;
}
]);
