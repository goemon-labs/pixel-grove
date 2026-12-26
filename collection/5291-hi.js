window.pixelBatch("5291-hi",[
function(){
const grape_stomper_hi = (() => {
  // 葡萄踏みの娘　12fps・48コマ
  const S = 76;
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

  const WD = ramp(["#4a200e", "#7a3a16", "#a8581f", "#d08438", "#f4b262"], 20);
  const SKIN = ramp(["#a85a3c", "#d88a62", "#f6b78a", "#ffdab4"], 18);
  const GRP = ramp(["#2a0e44", "#481a6a", "#6c2c90", "#9a48b8", "#d084e0"], 18);
  const HAIR = ramp(["#4a1c10", "#7a3416", "#b05a22", "#dc8a34"], 18);
  const DRESS = ramp(["#7a1a24", "#b02c30", "#dc4a3c", "#f87a5a"], 18);
  const WHITE = ramp(["#c9c4d8", "#eeeaf0", "#ffffff"], 12);
  const BODICE = ramp(["#2a3a2a", "#3f6a3a", "#5a9048"], 12);
  const IRON = ramp(["#2a3048", "#545f80", "#8893b6", "#daeaff"], 16);
  const JUICE = ["#6c1a70", "#9c2c90", "#d050b0"];
  const K0 = "#251728";
  const tubBack = bake(() => part(() => {
    ell(35, 50, 27, 6, WD, { t: TX.wood });
    ell(35, 50, 24, 4.4, (x, y, X, Y) => {
      const ripple = Math.sin(Math.hypot((x - 35) / 3, y - 50) * 2.6 + nz(X * 0.08, Y * 0.1) * 2);
      return ripple > 0.8 ? "#7a2a68" : y < 48 ? "#321028" : "#4a1a3a";
    });
    for (let a = 3.5; a < 5.9; a += 0.035) dot(35 + Math.cos(a) * 26, 50 + Math.sin(a) * 5.4, "#f4b262", 2, 1);
  }));
  const grapes = bake(() => {
    const grape = (x, y, i) => part(() => {
      ell(x, y, 3.1, 3, GRP, { k: (i % 3 - 1) * 0.05 });
      dot(x - 1.2, y - 1.2, "#f0c0ff", 3, 2); dot(x - 0.3, y - 1.7, "#f0c0ff", 1, 1);
      dot(x + 0.4, y - 2.6, "#56802c", 2, 2);
    }, "#1c0830");
    for (let i = 0; i < 9; i++) grape(15 + i * 5 + (i % 2), 51 + (i % 2), i);
    for (let i = 0; i < 8; i++) grape(18 + i * 5, 54 + (i % 2), i + 2);
  });
  const tubFront = bake(() => {
    part(() => {
      scan(6, 46, 64, 70, (x, y, X, Y) => {
        const u = (x - 35) / 27.3, e = Math.sqrt(Math.max(0, 1 - u * u));
        const top = 50 + 5.6 * e, bot = 60 + 7 * e;
        if (Math.abs(u) > 1 || y < top || y > bot) return 0;
        let v = 0.92 - Math.abs(u + 0.4) * 0.62;
        if (y < top + 0.9) return pick(WD, v + 0.18, X, Y);
        if ((y - top > 1.8 && y - top < 4.8) || (bot - y > 1.4 && bot - y < 4.4)) return pick(IRON, v + nz(X * 0.06, Y * 0.7) * 0.08, X, Y);
        const ang = Math.asin(clamp(u, -1, 1)) * 27, st = ((ang + 40) % 7 + 7) % 7;
        if (st < 0.55) v -= 0.3; else if (st < 1.2) v += 0.12;
        return pick(WD, v + nz(X * 0.55, Y * 0.06 + Math.floor((ang + 40) / 7) * 9) * 0.11, X, Y);
      });
      for (const x of [11, 21, 31, 41, 51, 60]) {
        const u = (x - 35) / 27.3, e = Math.sqrt(Math.max(0, 1 - u * u));
        for (const y of [53.2 + 5.6 * e, 57 + 7 * e]) { dot(x, y, "#2a3048", 3, 3); dot(x - 0.2, y - 0.2, "#f4faff", 1, 1); }
      }
    });
    part(() => {
      rect(49, 60, 5, 4, WD, { g: 1.5 });
      rect(51, 57, 2.4, 3, WD);
      ell(52, 56.8, 2.2, 1, WD, { k: 0.1 });
      dot(49.6, 60.4, "#f8d090", 2, 1);
    });
  });
  function scene(f) {
    const ph = f * TAU / 24;
    const s = Math.sin(ph);
    const l = Math.round(Math.max(0, s) * 7), r = Math.round(Math.max(0, -s) * 7);
    const bob = Math.abs(s) > 0.6 ? -1 : 0;
    stamp(tubBack);
    // 脚
    for (const [x, lift, d] of [[29, l, -1], [42, r, 1]]) {
      part(() => {
        const kx = x + d * (2 + lift * 0.6), ky = 43 - lift * 0.5;
        seg(x + d, 33 + bob, kx, ky, 3.8, 3.2, SKIN, { t: TX.skin });
        seg(kx, ky, x, 52 - lift, 3, 2.4, SKIN, { t: TX.skin });
        ell(x + d * 2, 52 - lift, 4.2, 2.4, SKIN);
        dot(kx - 0.6, ky - 0.4, "#ffe4c4", 2, 2);
      });
      if (lift > 1) {
        for (let i = 0; i < 3; i++) dot(x + d * 2 - 2 + i * 2, 52 - lift + 1, "#9c2c90", 3, 3);
        line(x, 52 - lift + 2, x + d * 0.5, 52 - lift + 4.4, "#9c2c90", 1);
      }
    }
    stamp(grapes);
    // 胴
    part(() => {
      poly([[29, 20 + bob], [42, 20 + bob], [43, 30 + bob], [28, 30 + bob]], WHITE, { t: TX.cloth });
      poly([[30, 26 + bob], [41, 26 + bob], [42, 31 + bob], [29, 31 + bob]], BODICE, { t: TX.cloth });
      for (let y = 27; y < 31; y += 1.4) { line(34.4, y + bob, 36.6, y + 1 + bob, "#f4e2b0", 1); line(36.6, y + bob, 34.4, y + 1 + bob, "#f4e2b0", 1); }
      poly([[28, 29 + bob], [43, 29 + bob], [51, 35 + bob], [46, 34 + bob], [41, 37 + bob], [35.5, 33 + bob], [30, 37 + bob], [25, 34 + bob], [20, 35 + bob]], DRESS, { t: TX.cloth, b: 4 });
      line(30, 32 + bob, 24, 36 + bob, "#7a1a24", 2); line(41, 32 + bob, 47, 36 + bob, "#7a1a24", 2);
      line(35, 32 + bob, 35, 35 + bob, "#7a1a24", 2);
      line(31.5, 31 + bob, 27.5, 35 + bob, "#ffa080", 1); line(38, 31 + bob, 41.5, 35.6 + bob, "#ffa080", 1);
    });
    // 腕：裾をつまむ
    for (const d of [-1, 1]) {
      const sx = 35.5 + d * 7;
      part(() => {
        ell(sx, 22 + bob, 3.6, 3.6, WHITE);
        line(sx - 2.4, 24 + bob, sx + 2.4, 24 + bob, "#c9c4d8", 1);
        seg(sx + d, 23 + bob, sx + d * 8, 28 + bob, 2.4, 2, SKIN, { t: TX.skin });
        seg(sx + d * 8, 28 + bob, sx + d * 6, 35 + bob - (d < 0 ? l : r) * 0.3, 2, 1.8, SKIN, { t: TX.skin });
      });
    }
    const hy = 13 + bob;
    part(() => {
      ell(35.5, hy, 10, 9.6, HAIR, { t: TX.fur });
      curve([43, hy + 1], [53, hy + 4 + s * 2], [50 + s, hy + 14], 3.6, 1.2, HAIR, { t: TX.fur });
      curve([44, hy + 1], [52.4, hy + 4 + s * 2], [50.6 + s, hy + 12], 0.2, 0.1, HAIR, { k: 0.3 });
      ell(45, hy + 2, 1.4, 1.6, "#dc4a3c");
    });
    part(() => ell(35.5, hy + 2, 7.6, 7, SKIN, { t: TX.skin, k: 0.06 }));
    part(() => {
      scan(25, hy - 10, 47, hy - 1, (x, y, X, Y) => {
        const dx = (x - 35.5) / 10.2, dy = (y - hy) / 9.8;
        if (dx * dx + dy * dy > 1 || y > hy - 2.6 - (Math.abs(x - 36) > 5 ? -2 : 0)) return 0;
        const fold = Math.sin((x - 35) * 0.9 - (y - hy) * 0.5) > 0.86 ? -0.2 : 0;
        return pick(WHITE, 0.92 - (x - 25) / 34 + fold, X, Y);
      });
      line(28, hy - 5, 43, hy - 5, "#dc4a3c", 3);
      for (let x = 29; x < 43; x += 2.4) dot(x, hy - 5, "#ffd0b0", 1, 1);
    });
    for (const ex of [31, 38]) {
      if (f % 48 > 20 && f % 48 < 32) { line(ex - 0.2, hy + 3, ex + 1, hy + 1.8, K0, 2); line(ex + 1, hy + 1.8, ex + 2.2, hy + 3, K0, 2); }
      else {
        ell(ex + 0.5, hy + 2, 1.1, 1.6, K0);
        dot(ex + 0.1, hy + 1.3, "#ffffff", 2, 2); dot(ex + 1, hy + 2.8, "#8a5a8a", 1, 1);
        line(ex - 0.8, hy + 0.2, ex + 1.8, hy + 0.2, "#4a1c10", 1);
      }
    }
    ell(29.8, hy + 5, 1.5, 0.8, "#ff7a72"); ell(41.4, hy + 5, 1.5, 0.8, "#ff7a72");
    line(34, hy + 6, 37.4, hy + 6, "#8a2a2a", 2); line(34.8, hy + 7, 36.6, hy + 7, "#e0605a", 2);
    stamp(tubFront);
    // 流れ
    part(() => {
      curve([54, 62], [60, 61], [62, 67], 1.4, 1.6, (x, y, t, side) => side > 0.55 ? "#f090d8" : (((y * 2 - f * 2 + 960) % 8) < 3 ? JUICE[2] : JUICE[1]));
      ell(61, 67, 6, 1.6, JUICE[1]);
      line(57.6, 66.6, 60, 66.4, JUICE[2], 2);
    }, "#3a0a44");
    spark(59 + (f % 6 < 3 ? 0 : 1), 66, 0, JUICE[2]);
    // はね
    for (const [x, t] of [[29, (f + 24 - 12) % 24], [42, f % 24]]) {
      if (t < 8) {
        for (let i = 0; i < 6; i++) {
          const d = (i - 2.5) * (1 + t * 0.55), y = 49 - t * (2.4 - Math.abs(i - 2.5) * 0.4) + t * t * 0.22;
          glint(x + d * 1.3, y, JUICE[i % 3], 4); glint(x + d * 1.3 - 0.3, y - 0.3, "#f0a0e8", 1);
          glint(x + d * 1.3 + 1, y + 0.6, JUICE[(i + 1) % 3], 2); glint(x + d * 1.05, y + 1.4, JUICE[0], 2);
        }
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
return grape_stomper_hi;
},
function(){
const background_blur_hi = (() => {
  // 背景ぼかし切替　12fps・48コマ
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

  const FRAME = ramp(["#3a3f66", "#565d8c", "#8890bc", "#c4cae8"], 18);
  const SKIN = ramp(["#a85a3c", "#d88a62", "#f6b78a", "#ffdab4"], 18);
  const HAIR = ramp(["#2a1a2e", "#46283c", "#6a3c4a", "#946058"], 18);
  const SWE = ramp(["#1c4a7a", "#2a70a8", "#46a0d0", "#84d0ee"], 18);
  const KNOB = ramp(["#8890bc", "#c4cae8", "#eef0ff", "#ffffff"], 12);
  const BOOKS = ["#d02432", "#2f8c50", "#ffb030", "#3a6ac0", "#8a4ab0", "#ff7a5a", "#f4eede", "#1e8a8a"];
  const BR = BOOKS.map(c => ramp([mix(c, "#251728", 0.45), c, mix(c, "#ffffff", 0.35)], 12));
  const K0 = "#251728";
  // 背後の本棚（x, y は設計座標の小数）
  function shelf(x, y, X, Y) {
    for (const top of [9, 24, 39]) {
      if (y >= top + 12.5 && y < top + 14.9) {
        if (y < top + 13.3) return "#f0b86c";
        return (nz(X * 0.06, Y * 0.8) > 0.2) ? "#7a3e18" : "#9a5424";
      }
    }
    const row = y < 23.9 ? 0 : y < 38.9 ? 1 : 2;
    const base = [21.5, 36.5, 51.5][row];
    const bx = x + 0.5 + row * 2, id = Math.floor(bx / 4), m = bx - id * 4;
    const h = 8 + (((id * 5 + row * 3) % 5) + 5) % 5;
    const back = () => (y - base + 13 < 1.6 ? "#3c2014" : nz(X * 0.3, Y * 0.04) > 0.35 ? "#4c2a18" : "#5a3420");
    if ((id + row * 2) % 7 === 3) {
      const dx = m + (id % 2 ? 0 : 1) - 2;
      if (y > base - 4.6) {
        if (Math.abs(dx) > 2 - (y - base + 4.6) * 0.14) return back();
        if (y < base - 3.6) return "#f4a868";
        return dx < -1 ? "#f0a060" : dx < 0.4 ? "#e08848" : "#a8502a";
      }
      for (const [lx, ly] of [[-0.8, -6.2], [0.9, -7.4], [-0.3, -9], [1.2, -5.4], [-1.4, -7.8]]) {
        const u = dx - lx, v = y - base - ly;
        if (u * u + v * v * 1.8 < 1.5) return v < -0.2 ? "#86c656" : u < 0 ? "#56a046" : "#37743a";
      }
      return back();
    }
    if (y < base - h) return back();
    if (m < 0.55) return "#3a2014";
    const R = BR[(((id * 3 + row * 5) % BOOKS.length) + BOOKS.length) % BOOKS.length];
    const k = (m - 0.55) / 3.45;
    let v = 0.82 - Math.abs(k - 0.3) * 0.85;
    if (y < base - h + 0.8) v += 0.25;
    if (Math.abs(y - (base - h + 2.2)) < 0.55 || Math.abs(y - (base - 2.6)) < 0.55) return k < 0.55 ? "#fff6c0" : "#d8b050";
    if (Math.abs(y - (base - h * 0.55)) < 1.3 && k > 0.2 && k < 0.8 && (id % 2)) v += (Y % 3 === 0) ? -0.3 : 0.28;
    return pick(R, v, X, Y);
  }
  const sharp = bake(() => scan(7, 8, 64, 52, shelf));
  const soft = bake(() => scan(7, 8, 64, 52, (x, y, X, Y) => {
    const bx = Math.floor((x - 6.5) / 4) * 4 + 8.5, by = Math.min(Math.floor((y - 7.5) / 4) * 4 + 9.5, 51);
    const a = C(shelf(bx - 1, by - 1, 40, 40)), b = C(shelf(bx + 1, by + 1, 40, 40)), c = C(shelf(bx, by, 40, 40));
    return mix(mix(mix(a, b, 0.5), c, 0.5), "#8890bc", 0.16);
  }));
  const frameBox = bake(() => part(() => {
    scan(4, 5, 67, 66, (x, y, X, Y) => {
      const cx = clamp(x, 10, 61), cy = clamp(y, 11, 60);
      const d = Math.hypot(x - cx, y - cy);
      if (d > 6.4) return 0;
      let v = 0.66 - (y - 5) / 130 + nz(X * 0.15, Y * 0.15) * 0.03;
      const rim = d > 4.6;
      if (rim) v += (-(x - cx) * 0.5 - (y - cy) * 0.6) / d * 0.34;
      if (y < 7) v += 0.14;
      if (y > 55) v -= 0.18;
      return pick(FRAME, v, X, Y);
    });
    line(6.6, 7.6, 65, 7.6, "#3a3f66", 2); line(6.6, 52.8, 65, 52.8, "#c4cae8", 2);
    for (const [x, y] of [[61, 56], [64, 56], [61, 62]]) dot(x, y, "#c4cae8", 2, 2);
  }));
  function scene(f) {
    const q = (f + 8) % 48;
    const on = q < 24;
    const wipe = on ? Math.min(1, (q + 1) / 6) : Math.max(0, 1 - (q - 23) / 6);
    const wx = 7 + Math.round(wipe * 58);
    stamp(frameBox);
    const edgeX = on ? wx : 65 - Math.round((1 - wipe) * 58);
    scan(7, 8, 64, 52, (x, y, X, Y) => {
      const blurred = on ? x < edgeX - 0.5 : (q >= 29 ? false : x >= edgeX - 0.5);
      const s = blurred ? soft : sharp;
      const i = X - s.x, j = Y - s.y;
      return i >= 0 && j >= 0 && i < s.w && j < s.h ? s.d[j * s.w + i] : 0;
    });
    if (q < 6 || (q >= 24 && q < 29)) { line(edgeX, 9, edgeX, 51, "#ffffff", 3); line(edgeX - 1, 9, edgeX - 1, 51, "#c4e4ff", 1); }
    const br = Math.sin(f * TAU / 24) * 0.6;
    part(() => {
      poly([[17, 52], [19, 45], [22, 42], [26, 39 + br], [33, 37 + br], [42, 37 + br], [50, 40 + br], [53, 42.6], [55, 46], [56, 52]], SWE, { t: (u, w) => (Math.sin(u * 1.5) > 0.5 ? -0.06 : 0.02) + ((w & 3) === 0 ? -0.04 : 0), b: 6 });
      seg(36, 33 + br, 36, 38 + br, 3.6, 3.6, SKIN);
      line(32, 38 + br, 37, 42 + br, "#1c4a7a", 3); line(37, 42 + br, 42, 38 + br, "#1c4a7a", 3);
      line(31, 38 + br, 36.6, 43 + br, "#84d0ee", 1); line(37.4, 43 + br, 43, 38 + br, "#84d0ee", 1);
      line(24, 45, 25, 52, "#1c4a7a", 1); line(49, 45, 48, 52, "#1c4a7a", 1);
    });
    part(() => {
      ell(36, 23 + br, 12.4, 12.4, HAIR, { t: TX.fur });
      for (let i = -3; i <= 3; i++) curve([36 + i, 12 + br], [36 + i * 4.4, 18 + br], [36 + i * 3.6, 32 + br], 0.2, 0.1, HAIR, { k: i < 1 ? 0.24 : -0.08 });
    });
    part(() => ell(36, 27 + br, 9, 9.4, SKIN, { t: TX.skin, k: 0.06 }));
    part(() => {
      poly([[26, 24 + br], [27, 16 + br], [31, 14 + br], [36, 13 + br], [42, 14 + br], [46, 17 + br], [47, 26 + br], [43, 22 + br], [40, 18 + br], [36, 22 + br], [30, 23 + br], [28, 28 + br]], HAIR, { t: TX.fur, b: 3 });
      curve([29, 19 + br], [35, 14 + br], [43, 17 + br], 0.3, 0.2, HAIR, { k: 0.34 });
      line(38, 16 + br, 35, 21 + br, "#2a1a2e", 1); line(32, 17 + br, 29, 22 + br, "#2a1a2e", 1);
    });
    const blink = q > 38 && q < 41;
    for (const ex of [31, 39]) {
      if (blink) line(ex, 28 + br, ex + 2, 28 + br, K0, 2);
      else {
        ell(ex + 0.6, 27.5 + br, 1.1, 2, K0);
        dot(ex + 0.2, 26.6 + br, "#ffffff", 2, 2); dot(ex + 1, 28.4 + br, "#6a5a9a", 1, 2);
      }
      line(ex - 0.4, 24.4 + br, ex + 1.8, 24.2 + br, "#2a1a2e", 1);
    }
    ell(29.6, 31 + br, 1.5, 0.8, "#ff7a72"); ell(42.4, 31 + br, 1.5, 0.8, "#ff7a72");
    line(34, 33 + br, 35, 34 + br, "#8a2a2a", 2); line(35, 34 + br, 37, 34 + br, "#8a2a2a", 2); line(37, 34 + br, 38, 33 + br, "#8a2a2a", 2);
    line(7, 53, 64, 53, "#251728", 2);
    // 切替スイッチ
    part(() => {
      seg(31, 59, 43, 59, 4, 4, on ? ramp(["#1e7a44", "#3ab86a", "#8ee8a8"], 12) : FRAME, { k: on ? 0 : 0.18 });
      line(30, 56, 44, 56, on ? "#8ee8a8" : "#c4cae8", 1);
    });
    part(() => { ell(31 + wipe * 12, 59, 3.4, 3.4, KNOB, { k: 0.06 }); dot(30 + wipe * 12, 58, "#ffffff", 2, 2); });
    // ぼかしアイコン
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      rect(14 + i * 3, 55 + j * 3, 2.2, 2.2, (i + j) % 2 ? "#c4cae8" : on ? "#8ee8a8" : "#8890bc");
      dot(14 + i * 3, 55 + j * 3, "#ffffff", 1, 1);
    }
    ell(54, 59, 3.4, 3.4, "#251728"); ell(54, 59, 2.2, 2.2, q % 16 < 8 ? "#ff6a58" : "#c4303a");
    dot(53.2, 58.2, "#ffd0c8", 2, 2);
    if (q >= 5 && q < 10) spark(45, 55, q < 8 ? 2 : 1, "#ffffff", "#8ee8a8");
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return background_blur_hi;
},
function(){
const marmot_hi = (() => {
  // 叫ぶマーモット　12fps・48コマ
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

  const FUR = ramp(["#3f1c14", "#6a3418", "#98521f", "#c4782c", "#eaa64a"], 22);
  const BEL = ramp(["#a8662c", "#d0944a", "#eebc72", "#ffdfa4"], 18);
  const ROCK = ramp(["#46465e", "#63657e", "#868aa0", "#abb0c0", "#d4d8e0"], 22);
  const TAIL = ramp(["#2e140e", "#4a2414", "#6a3418", "#98521f"], 16);
  const K0 = "#251728";
  const rock = bake(() => part(() => {
    poly([[5, 66], [6.6, 61], [9, 56], [13, 52.6], [17, 51], [30, 50], [42, 52], [46, 55], [50, 58], [52.6, 62], [55, 66]], (x, y, X, Y) => {
      let v = y < 54 + Math.sin(x * 0.5) * 0.7 ? 0.82 : x < 22 + (y - 50) * 0.3 ? 0.68 : x > 40 + (y - 52) * 0.4 ? 0.3 : 0.5;
      v += nz(X * 0.11, Y * 0.13) * 0.13 + nz(X * 0.45, Y * 0.45) * 0.07 - (y - 50) / 110;
      const s = spk(X, Y);
      if (s > 0.92) v += 0.13; else if (s < -0.92) v -= 0.14;
      const c1 = Math.abs((x - 16) - (y - 52) * 0.6 - nz(y * 0.9, 1) * 0.8);
      const c2 = Math.abs((x - 42) + (y - 54) * 0.5 - nz(y * 0.9, 7) * 0.8);
      if (c1 < 0.45 || (c2 < 0.45 && y > 55)) v = 0.1;
      else if (c1 < 1 || (c2 < 1 && y > 55)) v += 0.14;
      const moss = nz(X * 0.09 + 31, Y * 0.2);
      if (y < 55 && moss > 0.45) return moss > 0.6 ? "#7a9a4a" : "#5a7a44";
      return pick(ROCK, v, X, Y);
    });
  }));
  function scene(f) {
    const q = f % 24;
    const call = q < 16;
    const openAmt = call ? [3, 4, 5, 5, 4.5, 5, 5, 4.5, 5, 5, 4.5, 4, 3.5, 3, 2.5, 2][q] : [1, 0.5, 0.5, 0.5, 0.5, 1, 1.5, 2][q - 16];
    const lean = call ? 1 : 0;
    stamp(rock);
    for (const [x, y] of [[9, 56], [46, 55], [51, 61]]) {
      part(() => {
        for (let i = -2; i <= 2; i++) {
          const top = y - 4.6 - (i ? 0 : 1) + Math.abs(i) * 0.7 + Math.sin(f * TAU / 24 + x) * 0.5;
          curve([x + i * 0.5, y], [x + i * 1.2, y - 2.6], [x + i * 1.9, top], 0.55, 0.1, i % 2 ? "#3f8a3c" : "#6ec050");
        }
      }, "#1c4a2a");
    }
    const tw = Math.sin(f * TAU / 24);
    part(() => {
      curve([20, 48], [10, 52], [9, 44 + tw], 4, 2.6, TAIL, { t: TX.fur });
      curve([15, 49], [10, 50], [8.6, 43 + tw], 0.3, 0.1, TAIL, { k: 0.34 });
    });
    part(() => {
      ell(27, 41, 13, 13, FUR, { t: TX.fur });
      ell(29, 33, 10.5, 12, FUR, { t: TX.fur });
      ell(31, 41, 7.6, 10, BEL, { t: TX.fur });
      for (let i = 0; i < 26; i++) {
        const x = 16 + (i * 7.3) % 10, y = 30 + (i * 4.7) % 20;
        line(x, y, x - 0.8, y + 1.8, i % 3 ? "#6a3418" : "#eaa64a", 1);
      }
      for (let i = 0; i < 10; i++) line(27 + (i * 3.1) % 9, 34 + i * 1.5, 26.4 + (i * 3.1) % 9, 35.6 + i * 1.5, "#ffdfa4", 1);
    });
    for (const [x, d] of [[21, -1], [34, 1]]) part(() => {
      ell(x, 52, 5.4, 2.8, FUR, { t: TX.fur });
      for (let i = 0; i < 3; i++) line(x + d * (0.4 + i * 1.5), 52.4, x + d * (0.8 + i * 1.6), 54.2, "#251728", 2);
    });
    const hx = 31 + lean, hy = 21 - lean * 2;
    part(() => { ell(hx - 9, hy - 6, 3, 3.4, FUR, { t: TX.fur }); ell(hx + 2, hy - 9, 3, 3.4, FUR, { t: TX.fur }); });
    ell(hx - 9, hy - 6, 1.3, 1.7, "#3f1c14"); ell(hx + 2, hy - 9, 1.3, 1.7, "#3f1c14");
    dot(hx - 9, hy - 5.2, "#a8662c", 2, 2); dot(hx + 2, hy - 8.2, "#a8662c", 2, 2);
    part(() => {
      ell(hx - 1, hy, 11, 9.6, FUR, { t: TX.fur });
      ell(hx + 6, hy + 1, 6, 4.6, BEL, { t: TX.fur });
      for (let i = 0; i < 9; i++) line(hx - 9 + i * 1.6, hy - 5 + (i % 3) * 0.6, hx - 8 + i * 1.6, hy - 7 + (i % 3) * 0.6, "#eaa64a", 1);
    });
    // 口
    part(() => {
      poly([[hx + 4, hy + 2], [hx + 13, hy - 1 - openAmt * 0.4], [hx + 12, hy + 3 + openAmt], [hx + 6, hy + 4 + openAmt]], "#5a0c1c");
      if (openAmt > 2) { ell(hx + 9, hy + 2 + openAmt, 2.6, 1.6, "#ff7a72"); line(hx + 8, hy + 1.8 + openAmt, hx + 10, hy + 1.4 + openAmt, "#ffa8a0", 1); }
    });
    if (openAmt > 1.5) {
      rect(hx + 10, hy - openAmt * 0.2 - 0.6, 2, 2.4, "#fffaf2");
      line(hx + 10.6, hy - openAmt * 0.2 - 0.4, hx + 10.6, hy - openAmt * 0.2 + 1.6, "#c8b8a0", 1);
      rect(hx + 8.6, hy + 2 + openAmt, 1.6, 1.4, "#fffaf2");
    }
    part(() => ell(hx + 11, hy - 3 - (openAmt > 3 ? 1 : 0), 2.4, 1.8, TAIL, { k: -0.06 }));
    dot(hx + 10.2, hy - 3.8 - (openAmt > 3 ? 1 : 0), "#c49a80", 2, 2);
    if (call && q > 2) { line(hx - 1.2, hy - 3, hx + 1, hy - 4.2, K0, 3); line(hx + 1, hy - 4.2, hx + 3.2, hy - 2, K0, 3); }
    else { ell(hx + 1, hy - 3, 1.6, 1.8, K0); dot(hx + 0.4, hy - 3.6, "#ffffff", 2, 2); dot(hx + 1.6, hy - 2.2, "#a890c0", 1, 1); }
    ell(hx - 0.4, hy + 2, 1.5, 0.9, "#e8705a");
    for (const d of [0, 1.6, 3.2]) line(hx + 3.6, hy + 2 + d * 0.8, hx - 1.6, hy + 2.4 + d * 1.4, "#ffdfa4", 1);
    part(() => {
      seg(22, 33, 19, 41, 3.4, 2.2, FUR, { t: TX.fur });
      seg(36, 33, 39, 40 - lean, 3.4, 2.2, FUR, { t: TX.fur });
      for (let i = -1; i <= 1; i++) {
        line(19 + i * 1.1, 42, 18.8 + i * 1.3, 43.6, "#251728", 1);
        line(39 + i * 1.1, 41 - lean, 39.4 + i * 1.3, 42.6 - lean, "#251728", 1);
      }
    });
    // 鳴き声の輪
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24);
      const r = 5 + t * 0.62;
      const col = t < 8 ? "#3a6ac0" : t < 16 ? "#5a9ae0" : "#8fc4ee";
      for (let a = -0.85; a <= 0.6; a += 0.022) {
        const x = hx + 12 + Math.cos(a) * r, y = hy + 1 + Math.sin(a) * r;
        if (x < 67) { glint(x, y, col, t < 16 ? 3 : 2); glint(x - 0.8, y, "#c4e4ff", 1); }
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
return marmot_hi;
},
function(){
const pink_river_dolphin_hi = (() => {
  // 桃色のカワイルカ　12fps・48コマ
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

  const PINK = ramp(["#8e3a68", "#c05884", "#e87ea0", "#ffa8ba", "#ffd2d8"], 24);
  const FIN = ramp(["#8e3a68", "#c05884", "#e87ea0", "#ffa8ba"], 18);
  const WAT = ramp(["#14406e", "#1c6098", "#2c8cc0", "#58bce0", "#b0ecf8"], 20);
  const WC = ["#14406e", "#1c6098", "#2c8cc0", "#58bce0", "#b0ecf8"];
  const K0 = "#251728";
  function scene(f) {
    const ph = f * TAU / N;
    const mid = -1.57 + Math.sin(ph) * 0.24;
    const CX = 35, CY = 51, R = 26;
    const P = (t, off) => {
      const a = mid - 0.8 + t * 1.6, rr = R + (off || 0);
      return [CX + Math.cos(a) * rr * 1.02, CY + Math.sin(a) * rr * 0.94 + Math.cos(ph) * 1.2];
    };
    // 尾びれ
    part(() => {
      const b = P(0.04);
      const a = mid - 0.8;
      const tx = Math.sin(a), ty = -Math.cos(a), nx = Math.cos(a), ny = Math.sin(a);
      const Q = (u, v) => [b[0] + (tx * u + nx * v) * 0.7, b[1] + (ty * u + ny * v) * 0.7];
      poly([Q(-1, 0), Q(2, 6), Q(5, 10), Q(10, 11), Q(7, 4), Q(5, 0), Q(8, -5), Q(10, -10), Q(4, -9), Q(1, -5)], FIN, { b: 4 });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const p = Q(0, s * i * 0.7), r = Q(6 + i * 0.8, s * (3.6 + i * 2));
        line(p[0], p[1], r[0], r[1], i === 1 ? "#ffa8ba" : "#c05884", 1);
      }
    });
    part(() => { const a = P(0.56, -4), b = P(0.45, -14); curve(a, P(0.5, -10), b, 3.6, 1, FIN, { k: -0.08 }); }, "#5a2048");
    part(() => {
      const width = [1.8, 2.8, 4.2, 5.6, 6.8, 7.8, 8.2, 8, 7.2, 6.6];
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24 * 0.8;
        const w = i / 24 * 9, j = Math.min(8, Math.floor(w));
        pts.push([t, width[j] + (width[j + 1] - width[j]) * (w - j)]);
      }
      const outer = pts.map(p => P(p[0], p[1])), inner = pts.slice().reverse().map(p => P(p[0], -p[1]));
      const oy = CY + Math.cos(ph) * 1.2;
      poly(outer.concat(inner), (x, y, X, Y) => {
        const ux = (x - CX) / 1.02, uy = (y - oy) / 0.94;
        const t = clamp((Math.atan2(uy, ux) - mid + 0.8) / 1.6, 0, 0.8);
        const w = t / 0.8 * 9, j = Math.min(8, w | 0);
        const half = width[j] + (width[j + 1] - width[j]) * (w - j);
        const s = (Math.hypot(ux, uy) - R) / half;
        let v = 0.66 - s * 0.14 - s * s * 0.12 + nz(X * 0.14, Y * 0.14) * 0.045;
        if (s > 0.62) v -= (s - 0.62) * 0.5;
        if (s > 0.18 && s < 0.46) v += 0.12;
        if (s < -0.3) v += 0.14;
        if (s < -0.82) v -= 0.16;
        return pick(PINK, v, X, Y);
      });
      const h = P(0.8);
      ell(h[0], h[1], 7.4, 7.2, PINK, { t: TX.soft, k: 0.05 });
      const m = P(0.82, 2.6);
      ell(m[0], m[1], 5, 4.6, PINK, { k: 0.14 });
      poly([P(0.33, 6), P(0.38, 11), P(0.43, 10.4), P(0.53, 7.6)], FIN);
      for (let i = 0; i < 7; i++) {
        const p = P(0.14 + i * 0.075, -2.6 - (i % 2));
        line(p[0], p[1], p[0] + 1.4, p[1] - 0.6, "#ffd2d8", 1);
      }
      for (let i = 0; i < 9; i++) { const p = P(0.2 + i * 0.058, 2 + (i % 3) * 1.4); dot(p[0], p[1], "#d86890", 1, 1); }
    }, "#5a2048");
    const h0 = P(0.8, 0), t0 = P(0.76, 0);
    const th = Math.atan2(h0[1] - t0[1], h0[0] - t0[0]) - 0.22;
    const B = (u, v) => [h0[0] + Math.cos(th) * u - Math.sin(th) * v, h0[1] + Math.sin(th) * u + Math.cos(th) * v];
    part(() => curve(B(4, 2), B(10, 2.4), B(15, 3.4), 2.8, 1.2, FIN, { k: 0.14 }), "#5a2048");
    const m0 = B(6, 2.6), m1 = B(15, 3.4);
    line(m0[0], m0[1], m1[0], m1[1], "#8e3a68", 2);
    for (let u = 7; u < 13; u += 2) { const p = B(u, 0.8); dot(p[0], p[1], "#8e3a68", 1, 1); }
    const e = P(0.85, 1);
    ell(e[0], e[1], 1.6, 1.6, K0);
    dot(e[0] - 0.6, e[1] - 0.6, "#ffffff", 2, 2);
    line(e[0] - 1.8, e[1] - 2.2, e[0] + 1, e[1] - 2.4, "#8e3a68", 1);
    const ck = P(0.78, -2); ell(ck[0] + 0.5, ck[1], 1.8, 1, "#ff6a88");
    part(() => {
      curve(P(0.62, -4), P(0.56, -11), P(0.48, -13), 3, 1, FIN, { k: 0.06 });
      curve(P(0.6, -5), P(0.555, -10), P(0.5, -12.4), 0.3, 0.1, FIN, { k: 0.3 });
    }, "#5a2048");
    // 水面
    part(() => {
      scan(4, 50, 67, 67, (x, y, X, Y) => {
        const top = 54 + Math.sin(x * 0.34 + ph * 2) * 1.7;
        const dx = (x - 35.5) / 30.8, bot = 56 + 11 * Math.sqrt(Math.max(0, 1 - dx * dx));
        if (Math.abs(dx) > 1 || y < top || y > bot) return 0;
        if (y < top + 0.8) return "#e4fbff";
        if (y < top + 1.8) return WC[4];
        let v = 0.72 - (y - 54) / 17 - Math.abs(dx) * 0.08;
        const wav = Math.sin(x * 0.55 + y * 1.5 - ph * 4 + nz(x * 0.2, y * 0.3) * 2.4);
        if (wav > 0.86) v += 0.24; else if (wav < -0.9) v -= 0.12;
        if (y < top + 3.5) v += 0.1;
        return pick(WAT, v, X, Y);
      });
    }, "#0c2a50");
    for (const [sx, o] of [[15, 0], [56, 12]]) {
      const t = (f + o) % 24;
      for (let i = 0; i < 7; i++) {
        const d = (i - 3) * (0.8 + t * 0.12), y = 54 - Math.sin(t / 24 * Math.PI) * (10 - Math.abs(i - 3) * 1.8);
        if (t > 1 && t < 22) {
          glint(sx + d, y, i % 2 ? WC[4] : WC[3], 4); glint(sx + d - 0.3, y - 0.3, "#ffffff", 2);
          glint(sx + d, y + 1.1, WC[3], 2); glint(sx + d * 0.8, y + 2.2, WC[2], 2);
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 10) % 24) / 24;
      const x = 14 + i * 11, y = 64 - t * 7;
      for (let a = 0; a < TAU; a += 0.6) glint(x + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9, WC[4], 1);
      glint(x - 0.3, y - 0.3, "#ffffff", 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pink_river_dolphin_hi;
},
function(){
const turaco_hi = (() => {
  // 冠羽のエボシドリ　12fps・48コマ
  const S = 75;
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

  const GRN = ramp(["#0e4a3a", "#177048", "#2a9c52", "#56c45a", "#a4e872"], 22);
  const DGRN = ramp(["#0e4a3a", "#177048", "#2a9c52"], 14);
  const RED = ramp(["#7a0a26", "#b0142c", "#e02c34", "#ff5a46", "#ff9470"], 20);
  const BLU = ramp(["#141e50", "#22387a", "#2e5aa8", "#4a88cc"], 18);
  const WD = ramp(["#3a1c14", "#5e3220", "#885030", "#b07444"], 18);
  const LEG = ramp(["#333a54", "#545f80", "#8893b6"], 12);
  const BEAK = ramp(["#a3162a", "#e02c34", "#ff8e17", "#ffcb3d"], 16);
  const K0 = "#251728";
  const perch = bake(() => {
    part(() => {
      curve([8, 57], [32, 51], [64, 56], 3.4, 2.6, WD, { t: TX.wood });
      seg(52, 54, 61, 64, 1.8, 1, WD, { t: TX.wood });
      for (const [x, y] of [[20, 55], [47, 54.4]]) { ell(x, y, 1.8, 1.2, WD, { k: -0.1 }); dot(x, y, "#3a1c14", 3, 2); }
    });
    for (const [x, y, a] of [[12, 62, 0.6], [61, 64, -0.5], [63, 49, -0.8]]) part(() => {
      ell(x, y, 4.6, 2.4, GRN, { a: a, t: TX.soft });
      const c = Math.cos(a), s = Math.sin(a);
      line(x - c * 4, y - s * 4, x + c * 4, y + s * 4, "#0e4a3a", 1);
      for (let k = -1; k <= 1; k++) {
        const mx = x + c * k * 1.8, my = y + s * k * 1.8;
        line(mx, my, mx + c * 1.2 - s * -1.6, my + s * 1.2 + c * -1.6, "#177048", 1);
        line(mx, my, mx + c * 1.2 - s * 1.6, my + s * 1.2 + c * 1.6, "#177048", 1);
      }
    }, "#0a2a24");
  });
  function scene(f) {
    const q = f % 48;
    const spread = q < 20 ? Math.min(1, q / 4, (20 - q) / 4) : 0;
    const flap = Math.sin(q * TAU / 10) * spread;
    const hopT = q >= 24 && q < 34 ? (q - 24) / 10 : q >= 36 && q < 46 ? (q - 36) / 10 : -1;
    const hop = hopT >= 0 ? Math.round(Math.sin(hopT * Math.PI) * 6) : 0;
    const dx = q >= 24 && q < 34 ? Math.round(hopT * 4) : q >= 34 && q < 36 ? 4 : q >= 36 && q < 46 ? 4 - Math.round(hopT * 4) : 0;
    stamp(perch);
    const x = 32 + dx, y = -hop;
    part(() => {
      seg(x - 6, 44 + y, x - 21, 55 + y * 0.5, 4.4, 3, BLU, { t: TX.fur });
      seg(x - 5, 43 + y, x - 20, 51 + y * 0.5, 3, 2.4, GRN, { t: TX.fur });
      line(x - 7, 45.6 + y, x - 21, 56.4 + y * 0.5, "#4a88cc", 1);
      line(x - 7, 44 + y, x - 21, 53.6 + y * 0.5, "#141e50", 1);
      line(x - 7, 42 + y, x - 20, 50.4 + y * 0.5, "#a4e872", 1);
    });
    const wing = (sx, sy, dir, R) => {
      for (let i = 0; i < 6; i++) {
        const a = -1.45 + i * 0.27 - flap * 0.35;
        const len = (21 - Math.abs(i - 2) * 1.5) * (0.5 + 0.5 * spread);
        const ex = sx + Math.cos(a) * len * dir, ey = sy + Math.sin(a) * len;
        part(() => {
          seg(sx, sy, ex, ey, 2.4, 2.8, RED, { t: TX.fur, k: i % 2 ? 0.06 : -0.04 });
          seg(ex, ey, ex + Math.cos(a) * 3 * dir, ey + Math.sin(a) * 3, 2.6, 1, BLU);
          line(sx, sy, ex, ey, "#ff9470", 1);
          for (let j = 2; j < 6; j++) {
            const px = sx + (ex - sx) * j / 6, py = sy + (ey - sy) * j / 6;
            line(px, py, px + Math.cos(a + 0.7 * dir) * 2.2 * dir, py + Math.sin(a + 0.7) * 2.2, "#b0142c", 1);
          }
        }, "#3a0420");
      }
      part(() => {
        curve([sx, sy], [sx + dir * 5, sy - 8], [sx + dir * 9, sy - 9 - flap * 3], 4, 2.6, R, { t: TX.fur });
        for (let i = 0; i < 4; i++) line(sx + dir * (1 + i * 2), sy - 4 - i * 1.3, sx + dir * (2 + i * 2), sy - 2.4 - i * 1.3, "#0e4a3a", 1);
      }, "#0a2a24");
    };
    if (spread > 0) wing(x + 2, 34 + y, 1, DGRN);
    for (const lx of [x - 3, x + 5]) {
      part(() => {
        seg(lx, 45 + y, lx + 1, 52 + y, 1.4, 1.2, LEG);
        seg(lx - 2, 53 + y, lx + 4, 53 + y, 1.2, 1.2, LEG);
        for (const t of [-2.4, 1, 4.4]) dot(lx + t, 54 + y, "#251728", 2, 2);
        for (let j = 46.6; j < 52; j += 1.6) line(lx - 0.8, j + y, lx + 1.8, j + y - 0.2, "#333a54", 1);
      });
    }
    part(() => {
      ell(x, 39 + y, 12.5, 9.6, GRN, { a: -0.45, t: TX.fur });
      seg(x + 5, 36 + y, x + 10, 27 + y, 7, 5.4, GRN, { t: TX.fur });
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const px = x + 1 + c * 2.8 + (r % 2) * 1.4 + r * -0.4, py = 33 + y + r * 3.2 - c * 0.7;
        line(px - 0.9, py, px, py + 0.8, "#a4e872", 1); line(px, py + 0.8, px + 0.9, py, "#a4e872", 1);
      }
    });
    const hx = x + 11, hy = 24 + y;
    part(() => {
      const w = Math.sin(f * TAU / 12) * 0.7;
      poly([[hx - 7, hy - 2], [hx - 8 + w, hy - 11], [hx - 3 + w, hy - 15], [hx + 3, hy - 14], [hx + 6, hy - 6], [hx + 1, hy - 5]], GRN, { b: 3 });
      for (let i = -5; i <= 3; i += 2) curve([hx + i * 0.5, hy - 5], [hx + i - 1, hy - 10], [hx + i - 1 + w, hy - 13.6 + Math.abs(i + 1) * 0.3], 0.3, 0.1, i % 4 ? "#56c45a" : "#177048");
      line(hx - 8 + w, hy - 11, hx - 3 + w, hy - 15, "#ffffff", 2);
      line(hx - 3 + w, hy - 15, hx + 3, hy - 14, "#ffffff", 2);
      line(hx - 8 + w, hy - 10, hx - 7, hy - 4, "#ffffff", 2);
      line(hx - 3, hy - 10, hx - 2, hy - 7, "#e02c34", 2);
    });
    part(() => ell(hx, hy, 7.4, 7, GRN, { t: TX.fur }));
    part(() => {
      poly([[hx + 5, hy - 2], [hx + 10, hy - 1], [hx + 13, hy + 2], [hx + 11, hy + 4], [hx + 6, hy + 3]], BEAK, { g: 1.3, b: 2 });
      line(hx + 7, hy + 2, hx + 11.4, hy + 2.2, "#7a0a26", 1);
      line(hx + 6.4, hy - 1, hx + 10, hy - 0.2, "#ffe894", 1);
      dot(hx + 7.6, hy + 0.2, "#7a0a26", 2, 1);
    });
    ell(hx + 1, hy - 0.8, 3.4, 3, "#e02c34");
    ell(hx + 1, hy - 1, 1.8, 1.9, K0);
    dot(hx + 0.4, hy - 1.6, "#ffffff", 2, 2); dot(hx + 1.6, hy - 0.2, "#8a70a8", 1, 1);
    line(hx - 3, hy - 4, hx + 4, hy - 4, "#ffffff", 2);
    line(hx - 4, hy + 1, hx + 3, hy + 2, K0, 3);
    line(hx - 4, hy + 2.6, hx + 3, hy + 3.4, "#ffffff", 2);
    if (spread > 0) wing(x - 3, 36 + y, -1, GRN);
    else {
      part(() => {
        ell(x - 4, 40 + y, 11, 6, GRN, { a: -0.5, t: TX.fur, k: -0.08 });
        curve([x - 8, 43 + y], [x - 13, 47 + y], [x - 18, 50 + y], 3, 1.4, BLU, { t: TX.fur });
        for (let i = 0; i < 4; i++) curve([x - 1 - i * 2.4, 38 + y + i], [x - 7 - i * 2, 42 + y + i], [x - 9 - i * 2.2, 46 + y + i * 0.6], 0.2, 0.1, "#0e4a3a");
      }, "#0a2a24");
      line(x - 8, 42 + y, x, 38 + y, "#e02c34", 3); line(x - 7, 43.4 + y, x, 40.4 + y, "#a3162a", 2);
      line(x - 7, 41 + y, x, 37.2 + y, "#ff9470", 1);
    }
    if (q >= 4 && q < 14) spark(x - 22, 17 + y, q % 4 < 2 ? 1 : 2, "#ffffff", "#ff9470");
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return turaco_hi;
},
function(){
const alligator_turtle_hi = (() => {
  // ワニガメ　12fps・48コマ
  const S = 76;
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

  const SH = ramp(["#1e1410", "#38261a", "#584028", "#7c5e38", "#a68850"], 22);
  const RIDGE = ramp(["#38261a", "#584028", "#7c5e38", "#a68850", "#d0b470"], 20);
  const SKIN = ramp(["#2e2a1c", "#4a4228", "#6c6038", "#94864e", "#beb072"], 22);
  const LEG = ramp(["#1e1a10", "#2e2a1c", "#4a4228", "#6c6038"], 16);
  const JAW = ramp(["#6c6038", "#94864e", "#beb072", "#dccc90"], 18);
  const MOUTH = ramp(["#5a1a26", "#8a3440", "#b45458"], 14);
  const WORM = ramp(["#a3244a", "#e04a6a", "#ff8a9a", "#ffc4c8"], 14);
  const K0 = "#251728";
  // いぼ肌
  const wart = (u, w) => {
    const a = nz(u * 0.34, w * 0.34), b = nz(u * 0.34 - 0.45, w * 0.34 - 0.55);
    return (a - b) * 0.2 + nz(u * 0.09, w * 0.09) * 0.07;
  };
  function claws(x, y) {
    for (let i = 0; i < 3; i++) {
      poly([[x - 3.4 + i * 3, y + 1.2], [x - 2 + i * 3, y + 1.6], [x - 5 + i * 3, y + 3.6]], "#f4e8c0");
      line(x - 2.6 + i * 3, y + 1.8, x - 4.4 + i * 3, y + 3.2, "#c4a878", 1);
    }
  }
  const rear = bake(() => {
    part(() => { seg(34, 50, 30, 59, 4.6, 3.6, LEG, { t: wart }); });
    part(() => { seg(52, 50, 58, 60, 5, 3.6, LEG, { t: wart }); });
  });
  const shells = [0, 1, 2].map(k => bake(() => {
    const br = k - 1;
    part(() => {
      ell(43, 44 + br, 22, 17, (x, y, X, Y) => {
        if (y > 49 + br) return 0;
        const nx = (x - 43) / 22, ny = (y - 44 - br) / 17;
        const nzz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.24 - 0.26 * nx - 0.32 * ny + 0.3 * nzz + wart(X, Y - Math.round(br * Z)) * 0.8;
        return pick(SH, v, X, Y);
      });
    });
    for (const [x0, y0, dx, h, n] of [[28, 36, 8.4, 7, 4], [27, 43, 8.8, 6, 5], [34, 30, 7.6, 7, 3]]) {
      for (let i = 0; i < n; i++) {
        const x = x0 + i * dx, y = y0 + br + Math.pow((i - (n - 1) / 2), 2) * 1.2;
        part(() => {
          poly([[x - 4, y + 2], [x - 1.6, y - h * 0.45], [x + 1, y - h + 1], [x + 3.4, y - h * 0.3], [x + 5, y + 2]], RIDGE, { t: TX.stone, b: 3, k: -0.08 });
          poly([[x - 4, y + 2], [x - 1.6, y - h * 0.45], [x + 1, y - h + 1], [x + 1.6, y + 2]], RIDGE, { t: TX.stone, b: 2, k: 0.1 });
          line(x + 1, y - h + 2, x + 2, y + 1, "#38261a", 1);
          line(x - 2.6, y + 0.6, x + 0.2, y - h * 0.55, "#d0b470", 1);
          for (let j = 0; j < 2; j++) line(x - 3 + j * 1.2, y - j * 1.6, x + 4 - j * 1.2, y - j * 1.6 + 0.3, "#38261a", 1);
        }, "#160e0a");
      }
    }
    part(() => {
      scan(20, 46, 66, 55, (x, y, X, Y) => {
        const u = (x - 43) / 22.5, top = 49 + br - Math.abs(u) * 2;
        if (Math.abs(u) > 1 || y < top - 1 || y > top + 4 - Math.abs(u) * 2) return 0;
        const m = ((x % 7) + 7) % 7;
        if (m < 0.8) return "#38261a";
        let v = y < top + 0.4 ? 0.88 : 0.62 - (y - top) * 0.07;
        v += (m < 2 ? 0.1 : m > 5.6 ? -0.14 : 0) + nz(X * 0.3, Y * 0.3) * 0.07;
        return pick(SH, v, X, Y);
      });
    });
  }));
  const front = bake(() => {
    part(() => { seg(27, 50, 19, 60, 5.4, 4, SKIN, { t: wart }); ell(18, 61, 6, 3.2, SKIN, { t: wart }); });
    part(() => { seg(47, 51, 47, 61, 5.6, 4.2, SKIN, { t: wart }); ell(46, 62, 6.4, 3.2, SKIN, { t: wart }); });
    claws(17, 61); claws(45, 62);
  });
  function scene(f) {
    const ph = f * TAU / N;
    const br = Math.round(Math.sin(ph) * 0.8);
    const gape = 1.5 + Math.sin(ph) * 1.5;
    const tailY = 62 + Math.sin(ph);
    part(() => { curve([54, 48], [68, 48], [68, tailY], 5, 1.2, SKIN, { t: wart }); });
    for (let i = 0; i < 4; i++) part(() => poly([[58 + i * 2.6, 47 + i * 3], [63 + i * 2, 45 + i * 3.4], [62 + i * 2, 50 + i * 3]], SKIN, { b: 2 }));
    stamp(rear);
    stamp(shells[br + 1]);
    stamp(front);
    // 口の中
    part(() => poly([[7, 32], [24, 30], [28, 42], [23, 52 + gape], [8, 51 + gape]], MOUTH, { t: TX.soft, b: 6, k: -0.06 }));
    // 上あご
    part(() => {
      seg(28, 42 + br, 22, 27, 7, 8, SKIN, { t: wart });
      ell(19, 27, 11, 8, SKIN, { t: wart });
      poly([[9, 25], [15, 22], [21, 32], [8, 34], [6, 39], [4, 31]], SKIN, { t: wart, b: 4 });
      line(8.4, 33.6, 20, 31.6, "#dccc90", 1);
      line(6.2, 38, 5, 32, "#beb072", 1);
    });
    // 下あご
    part(() => {
      poly([[8, 51 + gape], [13, 50 + gape], [23, 49 + gape], [28, 40], [32, 48], [24, 56 + gape], [11, 56 + gape], [6, 53 + gape], [5, 46 + gape]], JAW, { t: wart, b: 4 });
      line(9, 51.4 + gape, 22.6, 49.6 + gape, "#eee0ac", 1);
      for (let i = 0; i < 4; i++) line(11 + i * 3.4, 53 + gape, 11.6 + i * 3.4, 55.4 + gape, "#6c6038", 1);
    });
    // 疑似餌
    const w = Math.sin(f * TAU / 8), w2 = Math.cos(f * TAU / 12);
    part(() => {
      curve([19, 49 + gape], [15 + w * 3, 43], [11 + w2 * 2, 41 + w], 1.6, 1.1, WORM);
      curve([15, 45 + gape * 0.5], [18, 40 + w2], [22 + w * 2, 42 - w2], 1.3, 0.9, WORM);
      curve([18.6, 48.4 + gape], [15 + w * 3, 42.6], [11.4 + w2 * 2, 40.6 + w], 0.1, 0.1, WORM, { k: 0.4 });
    }, "#4a0a20");
    if (f % 12 < 6) spark(11 + Math.round(w2 * 2), 37, f % 12 < 3 ? 1 : 0, "#ffe0e8");
    for (const x of [11, 15]) {
      poly([[x - 0.9, 32.4], [x + 1, 32.4], [x, 35.4]], "#f4e8c0");
      poly([[x + 0.1, 50.8 + gape], [x + 2, 50.6 + gape], [x + 0.9, 47.8 + gape]], "#f4e8c0");
      line(x + 0.2, 33, x, 34.4, "#c4a878", 1);
    }
    // 目と鼻
    ell(20, 25, 3.6, 3.4, JAW);
    ell(20, 25, 2.5, 2.5, ramp(["#c07814", "#ffcb3d", "#ffe878"], 10));
    if (f > 36 && f < 40) line(17.6, 25, 22.4, 25, K0, 3);
    else {
      ell(20, 25.2, 0.9, 1.6, K0);
      for (let a = 0; a < TAU; a += TAU / 8) dot(20 + Math.cos(a) * 1.9, 25 + Math.sin(a) * 1.9, "#a35f0e", 1, 1);
      dot(19.2, 24.2, "#ffffff", 2, 2);
    }
    line(15.8, 20, 19.4, 20.2, "#2e2a1c", 3); line(19.4, 20.2, 24.2, 21.6, "#2e2a1c", 3);
    line(16.4, 18.8, 20, 19, "#beb072", 1);
    ell(7, 28.4, 0.8, 0.8, K0); ell(10.2, 26, 0.8, 0.8, K0);
    for (const [x, y] of [[25, 27], [27, 32], [23, 21], [15, 28], [28, 38]]) {
      ell(x + 0.5, y + 0.5, 1.2, 1.1, SKIN, { k: 0.14 });
      line(x, y + 1.8, x + 1.6, y + 1.4, "#2e2a1c", 1);
    }
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N;
      const x = 7 + i * 2 + Math.sin(q * TAU * 2) * 1.5, y = 20 - q * 13;
      for (let a = 0; a < TAU; a += 0.5) glint(x + Math.cos(a) * 1.1, y + Math.sin(a) * 1.1, Math.sin(a) < 0 ? "#5a9ae0" : "#8fc4ee", 2);
      glint(x - 0.4, y - 0.4, "#ffffff", 1);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return alligator_turtle_hi;
},
function(){
const koshari_hi = (() => {
  // エジプトのコシャリ　12fps・48コマ
  const S = 76;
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

  const BOWL = ramp(["#14406e", "#1c6098", "#2c8cc0", "#58bce0", "#b0ecf8"], 22);
  const PLATE = ramp(["#2c8cc0", "#58bce0", "#b0ecf8"], 16);
  const RICE = ramp(["#c9a86c", "#ead49c", "#fff0c8", "#fffaf0"], 18);
  const RED = ramp(["#7a0a0e", "#b01c14", "#e03a1c", "#ff6a30", "#ffa060"], 20);
  const ON = ramp(["#6a2a08", "#9a4a0c", "#cc7414", "#f4a428"], 14);
  const CUP = ramp(["#8893b6", "#c4d4ea", "#eef6ff", "#ffffff"], 18);
  const GOLD = ramp(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], 16);
  const LENT = ramp(["#4a2a14", "#7a4a24", "#b07a40"], 10);
  const CHICK = ramp(["#a87830", "#e8c070", "#fff0c8"], 10);
  const saucer = bake(() => part(() => {
    ell(36, 44, 28, 8, PLATE);
    for (let a = 0; a < TAU; a += 0.025) dot(36 + Math.cos(a) * 26.4, 44 + Math.sin(a) * 7, Math.sin(a) < 0 ? "#e8fcff" : "#58bce0", 2, 1);
  }));
  const food = bake(() => part(() => {
    ell(36, 39, 24, 14, (x, y, X, Y) => y < 44 ? pick(RICE, 0.66 - (x - 12) / 120 + nz(X * 0.5, Y * 0.5) * 0.14, X, Y) : 0);
    ell(36, 43, 25, 5, RICE, { t: TX.grain });
    for (let i = 0; i < 260; i++) {
      const a = i * 2.399, r = Math.sqrt((i + 0.5) / 260);
      const x = 36 + Math.cos(a) * 22.4 * r, y = 40 + Math.sin(a) * 9 * r - (1 - r) * 5;
      if (i % 9 === 0) {
        ell(x, y, 1.3, 0.9, LENT);
        dot(x - 0.3, y - 0.3, "#d8a060", 1, 1);
      } else if (i % 11 === 3) {
        const d = i % 2 ? 1 : -1;
        line(x - 1.2, y + 0.9 * d, x, y - 0.3, "#c48420", 3); line(x, y - 0.3, x + 1.3, y - 0.5 * d, "#f4c04c", 3);
        line(x - 0.6, y - 0.1, x + 0.8, y - 0.8, "#ffe08a", 1);
      } else if (i % 13 === 4) {
        ell(x, y, 1.4, 1.2, CHICK);
        dot(x - 0.4, y - 0.4, "#fffae0", 1, 1);
      } else {
        const c = i * 1.3, dx = Math.cos(c) * 0.55, dy = Math.sin(c) * 0.35;
        line(x - dx, y - dy + 0.4, x + dx, y + dy + 0.4, "#c9a86c", 2);
        line(x - dx, y - dy, x + dx, y + dy, i % 2 ? "#ffffff" : "#fff0c8", 2);
      }
    }
  }, "#6a4a24"));
  const bowl = bake(() => {
    part(() => {
      scan(7, 42, 65, 66, (x, y, X, Y) => {
        const u = (x - 36) / 27.3, e = Math.sqrt(Math.max(0, 1 - u * u));
        const top = 43 + 6.4 * e, bot = 43 + 22 * Math.pow(e, 0.7);
        if (Math.abs(u) > 1 || y < top || y > bot) return 0;
        let v = 0.86 - Math.abs(u + 0.4) * 0.6 - (y - top) / 90;
        if (y < top + 2) return pick(CUP, y < top + 0.8 ? v + 0.25 : v + 0.05, X, Y);
        const sx = Math.asin(clamp(u, -1, 1)) * 24 + 40;
        const zig = Math.abs((sx % 8) - 4);
        const d = y - top - 8 + zig * 0.8;
        if (Math.abs(d) < 1.3) return pick(GOLD, v, X, Y);
        if (Math.abs(d - 2.8) < 0.45 || Math.abs(d + 2.6) < 0.45) return pick(CUP, v - 0.1, X, Y);
        if (Math.hypot((sx % 8) - 4, y - top - 14.5) < 1.1) return pick(GOLD, v, X, Y);
        if (Math.abs(u + 0.62 - (y - top) * 0.004) < 0.035 && y < bot - 3) v += 0.3;
        return pick(BOWL, v + nz(X * 0.08, Y * 0.08) * 0.03, X, Y);
      });
    });
    part(() => { rect(26, 64, 21, 4, BOWL, { g: 1.2 }); line(26.4, 64.4, 46, 64.4, "#58bce0", 1); });
  });
  const onions = [];
  for (let i = 0; i < 9; i++) onions.push([27 + (i * 11) % 19 + (i > 5 ? -2 : 0), 28 + (i * 5) % 7 - (i > 5 ? 1 : 0), i * 1.9]);
  function scene(f) {
    const ph = f * TAU / N;
    const amt = Math.min(1, (f + 24) % 48 / 30);
    stamp(saucer);
    stamp(food);
    const spread = 7 + amt * 12;
    part(() => {
      ell(36, 33, spread, 3.6 + amt * 3, RED, { t: TX.soft });
      for (const [dx, l] of [[-0.85, 10], [-0.35, 7], [0.4, 11], [0.85, 8]]) {
        const x = 36 + dx * spread;
        seg(x, 35, x + dx * 2, 35 + l * amt, 1.7, 1.4, RED);
        dot(x + dx * 2 - 0.5, 35 + l * amt - 0.5, "#ffb080", 2, 2);
      }
      for (let i = 0; i < 26; i++) {
        const a = i * 2.399, r = Math.sqrt((i + 0.5) / 26) * 0.82;
        dot(36 + Math.cos(a) * spread * r, 33 + Math.sin(a) * (3 + amt * 2.6) * r, i % 3 === 0 ? "#ff6a30" : i % 3 === 1 ? "#7a0a0e" : "#c42814", 2, 2);
      }
    }, "#5a080a");
    line(36 - spread * 0.62, 32.6, 36 - spread * 0.34, 31.4, "#ffc090", 2);
    dot(36 - spread * 0.2, 31.2, "#ffe0c8", 2, 1);
    for (const [x, y, a] of onions) {
      part(() => {
        curve([x - Math.cos(a) * 3, y - Math.sin(a) * 1.6], [x, y - 3], [x + Math.cos(a) * 3, y + Math.sin(a) * 1.6], 1, 0.6, ON);
        curve([x - Math.cos(a) * 2.4, y - Math.sin(a) * 1.4 - 0.4], [x, y - 3.4], [x + Math.cos(a) * 2.4, y + Math.sin(a) * 1.4 - 0.4], 0.1, 0.1, ON, { k: 0.45 });
      }, "#4a1c04");
    }
    stamp(bowl);
    // 片口とソースの糸
    if (amt < 1) {
      part(() => curve([43, 17], [37, 18], [36 + Math.sin(f * TAU / 12) * 0.6, 33], 1.8, 2.4, (x, y, t, side) => {
        if (side > 0.45 && side < 0.75) return "#ffa060";
        const s = (((y * 2 - f * 3 + 960) % 9) + 9) % 9;
        return s < 2 ? "#ff6a30" : side > -0.3 ? "#e03a1c" : "#b01c14";
      }), "#5a080a");
    } else {
      const d = (f + 24) % 48 - 30;
      if (d < 9) {
        part(() => ell(42 - d * 0.5, 19 + d * d * 0.2, 1.6, 2.4, RED), "#5a080a");
        dot(41.6 - d * 0.5, 18.2 + d * d * 0.2, "#ffd0a0", 1, 2);
      }
    }
    const tilt = amt < 1 ? 0 : Math.min(3, ((f + 24) % 48 - 30) / 3);
    part(() => {
      curve([58, 8 - tilt], [68, 6], [62, 19 - tilt], 1.8, 1.8, CUP);
      poly([[40, 15 + tilt], [46, 9], [60, 5 - tilt], [64, 18 - tilt], [58, 21.6 - tilt * 0.8], [50, 23 - tilt * 0.6], [46, 18]], CUP, { b: 5 });
      ell(53, 9 - tilt * 0.5, 8.4, 3.2, CUP, { a: -0.28, k: 0.1 });
      ell(53, 9 - tilt * 0.5, 7, 2.3, RED, { a: -0.28 });
      line(48.6, 9.6, 52, 8.2 - tilt * 0.4, "#ffa060", 1);
      line(49, 19, 61, 15 - tilt, "#2c8cc0", 3); line(49, 20.6, 61, 16.6 - tilt, "#1c6098", 1);
      line(47, 13, 49, 17, "#ffffff", 2);
    }, "#353a58");
    for (let i = 0; i < 2; i++) {
      const q = ((f + i * 24) % N) / N;
      const x = 14 + i * 7, y = 34 - q * 18;
      for (let k = 0; k < 6; k += 0.4) glint(x + Math.sin(k * 0.9 + ph * 2 + i) * 1.6, y - k, k < 3 ? "#ffffff" : "#b8c4e0", k > 1 && k < 4.6 ? 3 : 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return koshari_hi;
},
function(){
const pani_puri_hi = (() => {
  // 一口パニプーリー　12fps・48コマ
  const S = 76;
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

  const CR = ramp(["#8a4a0c", "#bc7414", "#e2a028", "#fac84a", "#ffe894"], 24);
  const POT = ramp(["#c48420", "#e8b440", "#ffd86a", "#fff0a8"], 14);
  const PEA = ramp(["#8a5a24", "#b88440", "#dcae68", "#f8d89a"], 14);
  const WAT = ramp(["#1e6a24", "#3a9a30", "#66c43c", "#a8e450", "#e4fc96"], 18);
  const CUP = ramp(["#8893b6", "#c4d4ea", "#eef6ff"], 18);
  const PLATE = ramp(["#8893b6", "#c4d4ea", "#eef6ff", "#ffffff"], 16);
  const WC = ["#1e6a24", "#3a9a30", "#66c43c", "#a8e450", "#e4fc96"];
  const cx = 32, cy = 43, oy = 32;
  const plate = bake(() => {
    part(() => {
      ell(34, 61, 27, 6, PLATE);
      for (let a = 0; a < TAU; a += 0.025) dot(34 + Math.cos(a) * 24.6, 61 + Math.sin(a) * 5, Math.sin(a) < 0 ? "#8893b6" : "#ffffff", 2, 1);
    }, "#353a58");
    ell(34, 61, 20, 3.6, "#c4d4ea");
    ell(37, 61.6, 17, 2.6, "#98a4c4");
  });
  // 穴の縁（手前）と中身
  const puris = [0, 1].map(puff => bake(() => {
    part(() => ell(cx, cy, 22 + puff * 0.6, 19 + puff * 0.6, CR, { t: (u, w) => nz(u * 0.2, w * 0.2) * 0.11 + nz(u * 0.55, w * 0.55) * 0.05 }));
    for (let i = 0; i < 74; i++) {
      const a = i * 2.399, r = 0.4 + 0.55 * Math.sqrt((i + 0.5) / 74);
      const x = cx + Math.cos(a) * 20 * r, y = cy + Math.sin(a) * 17 * r;
      if (y < cy - 6 && Math.abs(x - cx) < 16) continue;
      const big = i % 4 === 0;
      dot(x + 0.4, y + 0.4, big ? "#8a4a0c" : "#bc7414", big ? 3 : 2, 2);
      dot(x - 0.2, y - 0.2, i % 3 ? "#ffdc70" : "#fff4b8", 2, 1);
    }
    part(() => ell(cx, oy, 15, 8.4, (x, y, X, Y) => pick(CR, 0.82 - (x - cx + 15) / 52 + (y > oy + 4 ? 0.14 : 0) + nz(X * 0.4, Y * 0.4) * 0.12, X, Y)));
    part(() => ell(cx, oy, 12.4, 6.4, (x, y, X, Y) => y < oy - 3 ? "#3a1c04" : nz(X * 0.3, Y * 0.3) > 0.3 ? "#6e3a10" : "#5a2c08"), "#8a4a0c");
    for (const [x, y, r] of [[25, 33, 4], [33, 30, 4.4], [39, 34, 3.6], [31, 35, 3.4]]) part(() => {
      ell(x, y, r, r * 0.75, POT, { t: TX.grain });
      line(x - r * 0.5, y - r * 0.2, x + r * 0.2, y - r * 0.5, "#fff8c8", 1);
    }, "#8a4a0c");
    for (const [x, y] of [[29, 30], [38, 30], [24, 30], [36, 34]]) part(() => {
      ell(x, y, 2.2, 2, PEA);
      dot(x - 0.6, y - 0.9, "#fff0d0", 2, 2);
      line(x + 0.4, y - 1.6, x + 1, y + 0.4, "#b88440", 1);
    }, "#5a3410");
    for (const [x, y, c] of [[27, 33, "#d02432"], [34, 33, "#3a9a30"], [33, 28, "#d02432"], [40, 33, "#3a9a30"], [30, 33, "#8a2a6a"], [36, 28, "#66c43c"], [22, 32, "#d02432"]]) {
      dot(x, y, c, 3, 2); dot(x - 0.3, y - 0.3, "#ffffff", 1, 1);
    }
  }));
  const lips = bake(() => {
    part(() => {
      scan(cx - 16, oy, cx + 16, oy + 10, (x, y, X, Y) => {
        const u = (x - cx) / 15.2, v = (y - oy) / 8.6;
        const d = u * u + v * v, di = (x - cx) * (x - cx) / 156 + (y - oy) * (y - oy) / 42;
        if (d > 1 || di < 1) return 0;
        return pick(CR, (y > oy + 6 ? 0.9 : 0.72) - u * 0.14 + nz(X * 0.45, Y * 0.45) * 0.1, X, Y);
      });
    }, "#8a4a0c");
    ell(18, 40, 2.4, 4.6, "#ffe894", { a: 0.6 });
    line(16.4, 38.6, 18.2, 36, "#ffffff", 3); dot(16, 40.6, "#ffffff", 2, 2);
  });
  function scene(f) {
    const q = (f + 24) % N;
    const lv = q < 34 ? q / 34 : 1;
    const pour = q < 34;
    const puff = q >= 34 && q < 40 ? 1 : 0;
    stamp(plate);
    stamp(puris[puff], 0, 0, "#8a4a0c");
    if (lv > 0.05) {
      const wy = oy + 7 - lv * 8;
      scan(cx - 13, oy - 8, cx + 13, oy + 8, (x, y, X, Y) => {
        const e = (x - cx) * (x - cx) / 160 + (y - oy) * (y - oy) / 44;
        if (e >= 1 || y < wy) return 0;
        if (y < wy + 0.6) return WC[4];
        const leaf = nz(X * 0.22 + 5, Y * 0.36);
        if (leaf > 0.66) return leaf > 0.78 ? "#1e6a24" : "#2e8430";
        // 透けて中の具が見える
        if (((X + Y) & 1) === 0 && y < wy + 4.5) return 0;
        const rip = Math.sin(Math.hypot((x - cx + 4) * 0.7, (y - wy - 3) * 1.6) * 2.4 - f * TAU / 12);
        let v = 0.66 - (y - wy) / 18;
        if (rip > 0.84 && lv > 0.3) v += 0.24;
        return pick(WAT, v, X, Y);
      });
      if (lv > 0.7) {
        const r = 3 + Math.sin(f * TAU / 12) * 1.5;
        for (let a = 0; a < TAU; a += 0.12) if (Math.sin(a * 3) > 0) dot(cx - 4 + Math.cos(a) * r * 1.6, wy + 3 + Math.sin(a) * r * 0.6, WC[4], 2, 1);
        line(cx - 9, wy + 2.4, cx - 6, wy + 1.4, "#ffffff", 2);
      }
    }
    stamp(lips, 0, 0, "#8a4a0c");
    // ソースの器と流れ
    const t = pour ? 0 : Math.min(4, (q - 34) * 1.5) - Math.max(0, q - 44) * 1.5;
    if (pour) part(() => curve([43, 16], [35, 17], [33 + Math.sin(f * TAU / 12) * 0.7, 31], 1.5, 2.2, (x, y, s, side) => {
      if (side > 0.4 && side < 0.75) return WC[4];
      return (((y * 2 - f * 3 + 960) % 9) + 9) % 9 < 3 ? WC[3] : side < -0.4 ? WC[1] : WC[2];
    }), "#1e5a20");
    else if (q < 39) {
      part(() => ell(40 - (q - 34), 18 + (q - 34) * (q - 34) * 0.6, 1.5, 2.2, WAT), "#1e5a20");
    }
    part(() => {
      curve([55, 10 - t], [66, 6 - t], [60, 19 - t], 1.6, 1.6, CUP);
      poly([[41, 14], [47, 8 - t * 0.5], [58, 6 - t], [61, 19 - t], [56, 21 - t * 0.7], [51, 22 - t * 0.5], [46, 18]], CUP, { b: 5 });
      ell(52, 8 - t * 0.7, 7.6, 3.1, CUP, { a: -0.2 - t * 0.04, k: 0.1 });
      ell(52, 8 - t * 0.7, 6.4, 2.3, WAT, { a: -0.2 - t * 0.04 });
      line(47.4, 8.6 - t * 0.7, 51, 7.4 - t * 0.7, "#e4fc96", 1);
      line(47, 13, 49.4, 18, "#ffffff", 2);
      line(50, 16.6 - t * 0.5, 59, 13.4 - t, "#66c43c", 2);
    }, "#353a58");
    if (pour && lv > 0.1) for (let i = 0; i < 3; i++) {
      const a = (f * 2 + i * 7) % 12;
      if (a < 6) {
        const x = 33 + (i - 1) * (3 + a * 0.6), y = 27 - a * 0.7;
        glint(x, y, WC[3], 3); glint(x - 0.3, y - 0.3, WC[4], 1);
      }
    }
    if (q >= 33 && q < 45) spark(21, 27, [1, 2, 3, 3, 4, 3, 3, 2, 2, 1, 1, 0][q - 33], "#ffffff", "#ffe894");
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pani_puri_hi;
},
function(){
const chitose_ame_hi = (() => {
  // 紅白の千歳飴　12fps・48コマ
  const S = 76;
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

  const BAG = ramp(["#8e0c24", "#bc1830", "#e42c3c", "#ff5a52", "#ff9078"], 22);
  const PAPER = ramp(["#d8c8d0", "#f4eae4", "#fffdf6"], 12);
  const GOLD = ramp(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], 18);
  const PINK = ramp(["#a3162a", "#e0304a", "#ff6a78", "#ffa8ac", "#ffd8d8"], 18);
  const WHITE = ramp(["#b0b4d0", "#dcdeee", "#f8f6fa", "#ffffff"], 14);
  const TG = ramp(["#3a8a48", "#6ac060", "#a4e080"], 12);
  const SHELL = ramp(["#1e5e40", "#2f8c50", "#56b85a"], 14);
  const K0 = "#251728";
  function scene(f) {
    const ph = f * TAU / N;
    const sw = Math.sin(ph) * 0.11;
    const cs = Math.cos(sw), sn = Math.sin(sw);
    const R = (x, y) => [37 + x * cs - y * sn, 70 + x * sn + y * cs];
    // 飴
    [[-9, -0.2, PINK, 0], [2, 0.02, WHITE, 8], [10, 0.2, PINK, 16], [-3, -0.07, WHITE, 24], [6, 0.11, PINK, 32]].forEach(c => {
      const t = (f + 48 - c[3]) % 48;
      const pop = t < 14 ? Math.sin(t / 14 * Math.PI) * 6 : 0;
      const h = 56 + pop;
      const a = R(c[0], -28), b = R(c[0] + c[1] * (h - 28), -h);
      part(() => {
        seg(a[0], a[1], b[0], b[1], 3.1, 3.1, c[2], { t: TX.soft });
        for (let k = 0.62; k < 0.96; k += 0.11) {
          const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
          line(x - 2.6, y + 1.3, x + 2.6, y - 1.3, c[2] === PINK ? "#ffd8d8" : "#ff8a94", 2);
          line(x - 2.4, y + 2.2, x + 2.4, y - 0.4, c[2] === PINK ? "#c8203c" : "#dcdeee", 1);
        }
        const d = 1 / Math.hypot(b[0] - a[0], b[1] - a[1]);
        const ux = (b[0] - a[0]) * d, uy = (b[1] - a[1]) * d;
        line(a[0] - 1.4, a[1], b[0] - 1.4 - ux, b[1] - uy, "#ffffff", 1);
      }, "#4a1430");
      if (pop > 5) spark(b[0] + 5, b[1] + 1, 1, "#ffcb3d");
    });
    // 袋
    part(() => {
      const L = (x, y) => { const dx = x - 37, dy = y - 70; return [dx * cs + dy * sn, dy * cs - dx * sn]; };
      poly([R(-15, -43), R(15, -43), R(14, -2), R(-14, -2)], (x, y, X, Y) => {
        const [u, v] = L(x, y);
        const g = 0.62 - u / 40;
        if (v < -39) return pick(GOLD, (v < -41 ? 0.86 : 0.58) - u / 60 + (((u + 40) % 3) < 0.6 ? -0.25 : 0), X, Y);
        if (v > -5) return pick(GOLD, 0.62 - u / 40 + (((u + v + 80) % 4) < 1 ? 0.18 : 0), X, Y);
        if (v < -38 || v > -6) return "#6a0a1c";
        if (Math.abs(u) > 12.6) return pick(BAG, u < 0 ? 0.82 : 0.12, X, Y);
        if (Math.abs(u) > 11.8) return pick(GOLD, 0.5 - u / 50, X, Y);
        // 麻の葉風の地模様と金の点
        const mu = ((u + 40) % 8) - 4, mv = ((v + 60) % 8) - 4;
        if (Math.abs(mu) + Math.abs(mv) < 1.4) return pick(GOLD, g + 0.15, X, Y);
        const d = Math.abs(Math.abs(mu) + Math.abs(mv) - 4);
        return pick(BAG, g + (d < 0.45 ? 0.13 : 0) + nz(X * 0.5, Y * 0.5) * 0.04 - (Math.abs(u - 8.5) < 0.6 ? 0.14 : 0), X, Y);
      });
    });
    const P = R;
    // 鶴
    part(() => {
      poly([P(-3, -31), P(-8, -34.6), P(-12, -37), P(-9, -30), P(-12, -29), P(-6, -25), P(0, -25)], PAPER, { b: 2 });
      poly([P(0, -28), P(4, -37), P(11, -39), P(8, -34), P(9, -31), P(4, -26)], PAPER, { b: 2 });
      for (const [a, b] of [[[-10.6, -35.6], [-3, -28]], [[-10, -32.4], [-4, -27]], [[-10, -29.4], [-5, -26.4]], [[9.4, -38], [2, -29]], [[7.8, -34.6], [3, -28]], [[8, -31.6], [4, -27.4]]]) {
        const p = P(a[0], a[1]), r = P(b[0], b[1]);
        line(p[0], p[1], r[0], r[1], "#b8a8c0", 1);
      }
      const c = P(0, -26); ell(c[0], c[1], 5.6, 3.6, PAPER, { a: sw - 0.2 });
      const a = P(-3, -26), b = P(-7, -33), h = P(-4, -35);
      curve(a, b, h, 1.6, 1.3, PAPER);
      ell(h[0], h[1], 2, 1.8, PAPER);
      const t = P(4, -24), t2 = P(11, -22);
      seg(t[0], t[1], t2[0], t2[1], 2, 0.4, "#353050");
      const t3 = P(10, -25); seg(t[0], t[1], t3[0], t3[1], 1.4, 0.3, "#4c4468");
    }, "#6a0a1c");
    const cr = P(-3.6, -36.8); ell(cr[0], cr[1], 1.2, 0.8, "#e42c3c");
    const ey = P(-4.2, -35); dot(ey[0], ey[1], K0, 2, 2);
    const bk = P(-5.6, -34.6), bk2 = P(-10, -33); line(bk[0], bk[1], bk2[0], bk2[1], "#ffcb3d", 2);
    // 亀
    part(() => {
      for (const [x, y] of [[-6, -14], [5, -14], [-6, -8], [5, -8]]) { const p = P(x, y); ell(p[0], p[1], 2.4, 1.8, TG); }
      const hd = P(-9, -13); ell(hd[0], hd[1], 3, 2.6, TG);
      const tl = P(8.6, -10.4); ell(tl[0], tl[1], 2, 0.9, TG, { a: sw + 0.4 });
      const c = P(0, -11); ell(c[0], c[1], 7.6, 6, GOLD, { a: sw });
      for (let a = 0; a < TAU; a += TAU / 12) { const p = P(Math.cos(a) * 6.6, -11 + Math.sin(a) * 5.1); dot(p[0], p[1], "#8a5412", 2, 2); }
    }, "#3f1c10");
    part(() => { const c = P(0, -11); ell(c[0], c[1], 5.6, 4.4, SHELL, { a: sw }); }, "#1c4a2a");
    for (const [a, b] of [[[-2, -13], [2, -13]], [[2, -13], [3, -11]], [[3, -11], [2, -9]], [[2, -9], [-2, -9]], [[-2, -9], [-3, -11]], [[-3, -11], [-2, -13]], [[3, -11], [5, -11]], [[-3, -11], [-5, -11]], [[2, -13], [3.4, -14.4]], [[-2, -13], [-3.4, -14.4]], [[2, -9], [3.4, -7.6]], [[-2, -9], [-3.4, -7.6]]]) {
      const p = P(a[0], a[1]), r = P(b[0], b[1]);
      line(p[0], p[1], r[0], r[1], "#cdf080", 1);
    }
    const te = P(-10, -13.6); dot(te[0], te[1], K0, 2, 2); dot(te[0] - 0.3, te[1] - 0.4, "#ffffff", 1, 1);
    // 手提げ紐
    part(() => {
      curve(P(-11, -42), P(-20, -36), P(-19, -26), 1, 1, GOLD);
      const p = P(-19, -23); ell(p[0], p[1], 2.4, 3.2, BAG);
      for (let i = -1; i <= 1; i++) line(p[0] + i * 1.2, p[1], p[0] + i * 1.5, p[1] + 3.4, "#ff9078", 1);
      const k = P(-19, -26); ell(k[0], k[1], 1.6, 1.2, GOLD);
    }, "#4a1a10");
    const s = (f % 24);
    if (s < 6) { const p = P(9, -20); spark(p[0], p[1], [0, 1, 2, 2, 1, 0][s], "#fff09a", "#ffcb3d"); }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chitose_ame_hi;
},
function(){
const trdelnik_hi = (() => {
  // 煙突形の巻き焼き菓子　12fps・48コマ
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

  const WD = ramp(["#4a200e", "#7a3a16", "#ac5c22", "#d8883a", "#f8ba66"], 18);
  const PALE = ["#b87424", "#dc9c38", "#f4c254", "#ffdf80", "#fff4b8"];
  const DARK = ["#5a2408", "#8a3c0c", "#b85a14", "#de8424", "#f8b04a"];
  const COAL = ramp(["#1e141c", "#38262c", "#54383a"], 12);
  const IRON = ramp(["#333a54", "#545f80", "#8893b6", "#daeaff"], 18);
  const PAN = ramp(["#333a54", "#545f80", "#7f8cac"], 16);
  const RIM = ramp(["#545f80", "#8893b6", "#c4d4ea"], 14);
  const doughs = {};
  function dough(bake01) {
    const key = Math.round(bake01 * 32);
    return doughs[key] || (doughs[key] = ramp(PALE.map((c, i) => mix(c, DARK[i], key / 32)), 22));
  }
  const grill = bake(() => part(() => {
    poly([[9, 55], [63, 55], [59, 67], [13, 67]], PAN, { t: TX.metal, b: 4 });
    rect(8, 53, 57, 4, RIM, { t: TX.metal });
    line(8, 53, 64, 53, "#e8f2ff", 1);
    for (let x = 19; x < 55; x += 8) {
      rect(x, 60, 4, 3, "#1e141c");
      line(x - 0.4, 63, x + 3.4, 63, "#b4c2da", 1);
      dot(x + 1.5, 61.6, "#e0481c", 3, 2);
    }
    for (const x of [12, 60]) { dot(x, 55, "#333a54", 3, 3); dot(x - 0.3, 54.7, "#f4faff", 1, 1); }
  }));
  const posts = bake(() => {
    for (const x of [11, 61]) part(() => {
      rect(x - 2, 28, 4, 26, (px, py, X, Y) => pick(IRON, 0.86 - Math.abs((px - x + 2) / 3.6 - 0.28) * 0.95 + nz(X * 0.8, Y * 0.04) * 0.08, X, Y));
      ell(x, 28, 3, 3, IRON);
    });
    part(() => { seg(9, 28, 63, 28, 2.6, 2.6, WD, { t: TX.wood }); });
    part(() => {
      seg(9, 28, 7, 28, 3.4, 3.4, WD, { t: TX.wood });
      seg(63, 28, 65, 28, 3.4, 3.4, WD, { t: TX.wood });
    });
  });
  function scene(f) {
    const ph = f * TAU / N;
    const C0 = dough(0.5 - 0.5 * Math.cos(ph + 2));
    stamp(grill);
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 5.6, y = 51 - (i % 3);
      const hot = Math.sin(f * TAU / 16 + i * 2.1);
      part(() => {
        ell(x, y, 4, 3, COAL, { t: TX.stone });
        line(x - 1.6, y + 0.4, x, y - 0.4, hot > 0 ? "#ffb030" : "#e0481c", 2);
        line(x, y - 0.4, x + 1.6, y + 1, "#e0481c", 2);
        dot(x + 1.2, y + 1, hot > 0.5 ? "#fff09a" : "#c12d18", 2, 2);
        if (hot > 0) dot(x - 0.2, y - 1.2, "#ff8e17", 2, 1);
      }, "#140a10");
    }
    for (let i = 0; i < 6; i++) {
      const x = 17 + i * 8, h = 4 + Math.sin(f * TAU / 8 + i * 1.7) * 2.4;
      const w = Math.sin(ph * 4 + i);
      part(() => {
        poly([[x - 2.6, 49], [x - 2 + w * 0.4, 49 - h * 0.5], [x + w, 49 - h - 2], [x + 1.4 + w * 0.3, 49 - h * 0.6], [x + 2.6, 49]], "#ff7a1c");
        poly([[x - 1.6, 49], [x + w * 0.4, 49 - h * 0.85], [x + 1.8, 49]], "#ffa820");
        poly([[x - 0.9, 49], [x, 49 - h * 0.5], [x + 1.1, 49]], "#ffe25a");
      }, "#b01c14");
    }
    stamp(posts);
    const hx = 66, a = f * TAU / 24;
    part(() => {
      seg(hx, 28, hx - 1, 28 + Math.sin(a) * 7, 1.2, 1.2, RIM);
      ell(hx - 1, 28 + Math.sin(a) * 8, 2, 2.4, WD);
    });
    // 生地の筒
    const phase = f * 12 / 24;
    part(() => {
      scan(14, 13, 58, 43, (x, y, X, Y) => {
        const s = (x + (y - 28) * 0.5 - phase + 480) % 12;
        const bulge = s < 6 ? Math.sin(s / 6 * Math.PI) : Math.sin((s - 6) / 6 * Math.PI);
        const h = 11.5 + bulge * 1.6;
        const dy = (y - 28) / h;
        if (Math.abs(dy) > 1 || x < 14.6 || x > 57.4) return 0;
        if ((x < 15.4 || x > 56.6) && Math.abs(dy) > 0.8) return 0;
        const m = (x - (y - 28) * 0.55 - phase + 480) % 12;
        if (m < 0.8) return pick(C0, 0.14 - dy * 0.1, X, Y);
        if (m < 1.5) return pick(C0, 0.34 - dy * 0.15, X, Y);
        const roll = Math.sin((m - 1.5) / 10.5 * Math.PI);
        // 焼きむら（回転に合わせて流れる）
        const sx = x - phase + 480, sy = y + 40;
        const blotch = nz(sx * 0.42, sy * 0.3);
        let v = 0.42 + roll * 0.2 - dy * 0.3 - dy * dy * 0.14 + (m < 4 ? 0.12 : m > 9.5 ? -0.1 : 0);
        if (blotch > 0.42) v -= (blotch - 0.42) * 0.55;
        v += nz(sx * 1.4, sy * 1.4) * 0.07;
        if (Math.abs(dy + 0.55) < 0.07) v += 0.16;
        return pick(C0, v, X, Y);
      });
    }, "#4a1c06");
    // シナモン砂糖
    for (let i = 0; i < 130; i++) {
      const x = 16 + ((i * 17 + phase + (i % 7) * 0.4) % 40), y = 18 + (i * 11) % 21 + (i % 3) * 0.3;
      const k = i % 5;
      dot(x, y, k === 0 ? "#8a3c0c" : k === 1 ? "#ffffff" : k === 2 ? "#fff4b8" : k === 3 ? "#7a2c08" : "#c87020", k === 1 ? 1 : 2, 1);
    }
    part(() => {
      ell(57, 28, 3.4, 11.6, C0, { k: 0.06 });
      for (let t = 0; t < TAU * 2.6; t += 0.14) {
        const r = 0.22 + t / (TAU * 3.4);
        dot(57 + Math.cos(t + a) * 3 * r, 28 + Math.sin(t + a) * 10.8 * r, C0[4], 1, 2);
      }
      ell(57, 28, 1.8, 5, WD);
      for (let r = 0.35; r <= 0.75; r += 0.4) for (let t = 0; t < TAU; t += 0.35) dot(57 + Math.cos(t) * 1.8 * r, 28 + Math.sin(t) * 5 * r, "#7a3a16", 1, 1);
    });
    for (let i = 0; i < 5; i++) {
      const q = ((f + i * 10) % 24) / 24;
      glint(16 + i * 10 + Math.sin(q * TAU) * 2, 42 - q * 3, "#ffffff", 2);
      glint(18 + i * 9, 40 + q * 8, "#fff4b8", 2);
      glint(21 + i * 8, 40 + ((q + 0.5) % 1) * 9, "#c87020", 1);
    }
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N, x = 22 + i * 13, y = 13 - q * 6;
      for (let k = 0; k < 6; k += 0.4) glint(x + Math.sin(k * 0.9 + ph * 3 + i) * 1.7, y - k + 1, k < 3 ? "#ffffff" : "#b8c4e0", k > 1 && k < 4.6 ? 3 : 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return trdelnik_hi;
}
]);
