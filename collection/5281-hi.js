window.pixelBatch("5281-hi",[
function(){
const lamassu_hi = (() => {
  // 人面有翼の守護牛ラマッス　12fps・48コマ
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

  const K0 = "#251728";
  const STONE = ramp(["#54506a", "#77738a", "#9c98a6", "#c2bcba", "#e6dfd0"], 22);
  const FAR = ramp(["#3f3b55", "#54506a", "#6c687e", "#858094"], 18);
  const FEA = ramp(["#5a6488", "#7f8cac", "#a6b4cc", "#ccd8e6", "#f0f4f8"], 22);
  const FEAF = ramp(["#3f3b55", "#54506a", "#6c687e", "#8c89a4"], 18);
  const FACE = ramp(["#77738a", "#9c98a6", "#c2bcba", "#e6dfd0", "#fff6e4"], 20);
  const GOLD = ramp(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], 16);
  const HAIR = ramp(["#2e2438", "#453049", "#66506a"], 16);
  const HOOF = ramp(["#3a3048", "#5a5068", "#8a809a"], 12);
  const curl = (x, y, r, c, c2) => {
    for (let a = 0; a < 5.4; a += 0.45) {
      const rr = r * (1 - a / 7.5);
      dot(x + Math.cos(a + 2.4) * rr, y + Math.sin(a + 2.4) * rr, a < 2.6 ? c : c2, 1, 1);
    }
  };
  function leg(x, top, R, fwd) {
    part(() => {
      seg(x, top, x + fwd, 58, 3.6, 2.6, R, { t: TX.stone });
      seg(x + fwd, 58, x + fwd - 1, 65, 2.6, 2.4, R, { t: TX.stone });
      rect(x + fwd - 4, 65, 7, 4, HOOF, { g: 1.2 });
      line(x + fwd - 0.8, 66, x + fwd - 0.8, 68.2, "#2a2238", 2);
      line(x + fwd - 4, 64.8, x + fwd + 2.4, 64.8, "#ffcb3d", 2);
      line(x + fwd - 2.4, 55, x + fwd - 2, 60, "#54506a", 1);
    });
  }
  const tailBase = [60, 42];
  const legsFar = bake(() => { leg(33, 50, FAR, 2); leg(53, 50, FAR, -1); });
  const body = bake(() => {
    part(() => {
      ell(44, 46, 19, 11, STONE, { t: TX.stone });
      ell(57, 45, 8.5, 9.5, STONE, { t: TX.stone });
      poly([[22, 34], [34, 34], [38, 50], [28, 56], [22, 50]], STONE, { t: TX.stone, b: 5 });
      for (let i = 0; i < 4; i++) {
        curve([44 + i * 3.5, 50], [46 + i * 3.5, 53], [45 + i * 3.5, 55], 0.4, 0.4, "#77738a");
        curve([44.8 + i * 3.5, 50], [46.8 + i * 3.5, 53], [45.8 + i * 3.5, 55], 0.1, 0.1, "#d8d2c8");
      }
      for (let i = 0; i < 7; i++) line(24 + i * 1.8, 50 - i * 0.4, 25 + i * 1.8, 53 - i * 0.2, "#77738a", 1);
    });
    leg(28, 51, STONE, -2);
    leg(58, 49, STONE, 1);
    part(() => {
      ell(56, 49, 5, 7, STONE, { a: -0.4, t: TX.stone });
      for (let a = 2.4; a < 4.6; a += 0.07) dot(57 + Math.cos(a) * 4, 49 + Math.sin(a) * 6, "#77738a", 1, 1);
    });
  });
  const head = bake(() => {
    part(() => {
      ell(25, 27, 9, 10, HAIR, { t: TX.fur });
      for (let i = 0; i < 4; i++) { ell(31, 27 + i * 4, 3.2, 2.6, HAIR); }
    });
    for (let i = 0; i < 4; i++) curl(31, 27 + i * 4, 2.6, "#8a7090", "#66506a");
    for (const [x, y] of [[24, 21], [28, 24], [25, 30]]) curl(x, y, 2.4, "#66506a", "#453049");
    part(() => ell(20, 26, 7.5, 8, FACE, { t: TX.soft }), "#353050");
    part(() => {
      poly([[11, 29], [16, 31], [24, 31], [29, 27], [29, 42], [25, 49], [21, 45], [17, 50], [12, 43]], HAIR, { b: 4 });
      for (let r = 34; r < 47; r += 2.7) for (let c = 13.5; c < 28; c += 3) {
        const x = c + (Math.round(r) % 2) * 1.4;
        curl(x, r, 1.5, "#a488ac", "#66506a");
      }
    });
    part(() => {
      seg(14, 32, 19, 30, 0.9, 1.4, HAIR); seg(19, 30, 25, 32, 1.4, 0.9, HAIR);
      line(15, 31.4, 19, 29.6, "#8a7090", 1); line(19.5, 29.8, 24, 31.4, "#8a7090", 1);
    });
    for (const ex of [15, 22]) {
      line(ex - 1.4, 22.4, ex, 21.6, K0, 3);
      line(ex, 21.6, ex + 2.4, 22, K0, 3);
      line(ex - 0.5, 20.8, ex + 2, 20.8, "#fff6e4", 1);
    }
    line(19.2, 23.5, 19.2, 28, "#9c98a6", 2); line(18.3, 23.5, 18.3, 27, "#fff6e4", 1);
    line(17, 28.2, 19.6, 28.2, "#77738a", 2);
    line(17, 33.8, 20.4, 33.8, "#a3485a", 2);
    part(() => {
      rect(13, 9, 15, 8, GOLD, { t: TX.metal, g: 1.2 });
      for (const x of [13, 18, 23]) { poly([[x, 10], [x + 2.5, 5], [x + 5, 10]], GOLD, { g: 0.8 }); ell(x + 2.5, 5.2, 0.7, 0.7, GOLD, { k: 0.15 }); }
      rect(12, 16, 17, 3, GOLD, { g: 0.6 });
      for (let x = 14; x < 28; x += 4) { ell(x, 17, 0.7, 0.7, "#d02432"); dot(x - 0.2, 16.8, "#ffb0a0", 1, 1); }
      line(14, 13, 26, 13, "#8a5412", 2);
      line(14, 13.8, 26, 13.8, "#fff09a", 1);
      for (let x = 15; x < 27; x += 2) dot(x, 14.8, "#8a5412", 1, 2);
    }, "#4a2a10");
    ell(20.3, 11, 1.2, 1.4, "#2a90c0"); dot(20, 10.6, "#c0f4ff", 2, 2);
  });
  function wing(bx, by, spread, R, scale, phaseFar) {
    for (let i = 0; i < 7; i++) {
      const k = i / 6;
      const a = -0.12 - k * (0.45 + 0.85 * spread) - (1 - spread) * 0.08;
      const len = (20 + 14 * k) * (0.72 + 0.28 * spread) * scale;
      const mx = bx + Math.cos(a) * len * 0.55, my = by + Math.sin(a) * len * 0.55 - 3;
      const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len - 1;
      part(() => {
        curve([bx, by], [mx, my], [ex, ey], 3.4, 1.4, R, { t: TX.metal, k: i % 2 ? 0.05 : -0.03 });
        const qx = bx + (mx - bx) * 0.7, qy = by + (my - by) * 0.7;
        line(qx, qy, ex - 1, ey, R[phaseFar ? 4 : 5], 1);
        for (let j = 1; j < 5; j++) {
          const t = j / 5.3, x = qx + (ex - qx) * t, y = qy + (ey - qy) * t;
          line(x, y, x + 1.8, y + 1.4, R[phaseFar ? 5 : 8], 1);
        }
      }, "#353a58");
    }
    part(() => {
      ell(bx + 4, by - 3, 7, 5, R, { a: -0.6, t: TX.soft });
      for (const [dx, dy] of [[1, -3], [4, -5], [7, -6], [4, -1.5], [7, -3]]) {
        for (let t = 0.2; t < 2.9; t += 0.35) dot(bx + dx + Math.cos(t) * 1.6, by + dy + Math.sin(t) * 1.5, R[phaseFar ? 4 : 6], 1, 1);
      }
    }, "#353a58");
  }
  function scene(f) {
    const ph = f * TAU / N;
    const open = 0.5 - 0.5 * Math.cos(ph + 2.2);
    wing(36, 35, open, FEAF, 0.92, true);
    const tx = Math.sin(ph);
    part(() => curve(tailBase, [70, 42], [66, 58 + tx], 1.6, 1.2, STONE, { t: TX.stone }));
    part(() => {
      ell(66 + tx, 60, 2.8, 4.5, HAIR, { t: TX.fur });
      for (let i = -1; i <= 1; i++) line(66 + tx + i * 1.2, 58, 66 + tx + i * 1.6, 64.5 - Math.abs(i), "#8a7090", 1);
    });
    stamp(legsFar);
    stamp(body);
    wing(38, 39, open, FEA, 1, false);
    stamp(head);
    const blink = f % 48 > 30 && f % 48 < 34;
    for (const ex of [15, 22]) {
      if (blink) line(ex - 0.2, 25, ex + 2, 25, K0, 2);
      else {
        ell(ex + 1, 24.5, 1.5, 1.1, "#ffffff");
        ell(ex + 1.3, 24.6, 0.55, 0.95, K0);
        dot(ex + 0.9, 24.1, "#ffffff", 1, 1);
        line(ex - 0.4, 23.4, ex + 2.3, 23.4, K0, 1);
      }
    }
    const tw = f % 16;
    if (tw < 6) spark([14, 26, 20][Math.floor(f / 16)], [10, 9, 6][Math.floor(f / 16)], [1, 2, 3, 2, 1, 1][tw], "#ffffff", "#ffe466");
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lamassu_hi;
},
function(){
const peryton_hi = (() => {
  // 鳥翼の鹿ペリュトン　12fps・48コマ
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

  const FUR = ramp(["#4a2418", "#76391e", "#a3562a", "#cc7e3c", "#eeac62"], 22);
  const GRN = ramp(["#12403a", "#1d6248", "#2f8c50", "#56b85a", "#a0e06c"], 20);
  const DGRN = ramp(["#0c2c28", "#12403a", "#1d6248", "#2f8c50"], 16);
  const LIT = ramp(["#1d6248", "#2f8c50", "#56b85a", "#c8f08a"], 18);
  const HORN = ramp(["#8a6a48", "#c4a276", "#eed6a4", "#fff4d4"], 16);
  const BELLY = ramp(["#a3765a", "#cfa880", "#eed6ae"], 14);
  const HOOF = ramp(["#1e1018", "#2e1a20", "#5a3a40"], 10);
  function scene(f) {
    const ph = f * TAU / N;
    const bob = 1.8 * Math.sin(ph);
    const flap = Math.sin(ph * 2 + 0.6);
    const wx = 1.8 * Math.sin(ph * 2), squash = bob * 0.5;
    // 人の形の影
    const sh = "#4a4670", sd = "#635f8a";
    part(() => {
      ell(14 + wx, 65, 4.5 - squash * 0.3, 3, sh);
      poly([[19, 63], [34 + wx, 62], [36, 66], [20, 67]], sh);
      seg(24, 63, 31 + wx * 2, 60, 1, 1, sh);
      seg(34, 63, 48 - wx, 61, 1.6, 1, sh);
      seg(35, 66, 49 + wx, 67, 1.6, 1, sh);
      line(22, 65, 32 + wx, 64, sd, 2);
      scan(8, 60, 52, 69, (x, y, X, Y) => (((X + Y) & 3) === 0 && T[Y * size + X] === C(sh)) ? "#565284" : 0);
    }, "#2e2a4a");
    const feather = (p, c, e, r0, r1, R, k) => {
      part(() => {
        curve(p, c, e, r0, r1, R, { k: k, t: TX.fur });
        const at = t => [(1 - t) * (1 - t) * p[0] + 2 * (1 - t) * t * c[0] + t * t * e[0], (1 - t) * (1 - t) * p[1] + 2 * (1 - t) * t * c[1] + t * t * e[1]];
        let a = at(0.3);
        for (let j = 1; j <= 4; j++) {
          const b = at(0.3 + j * 0.165);
          line(a[0], a[1], b[0], b[1], R[R.length - 5], 1);
          line(a[0], a[1], b[0] + 0.6, b[1] + 1.4, R[3], 1);
          a = b;
        }
      }, "#0c2c28");
    };
    const wing = (sx, sy, dir, R) => {
      const tipx = sx + dir * 20, tipy = sy - 5 - flap * 15;
      for (let i = 0; i < 6; i++) {
        const k = i / 5;
        const ex = tipx - dir * k * 17, ey = tipy + k * (12 + flap * 6) + (1 - flap) * 2;
        feather([sx, sy], [sx + dir * 9, sy - 9 - flap * 8], [ex, ey], 3.4, 1.3, R, i % 2 ? 0.06 : -0.04);
      }
      part(() => {
        curve([sx, sy], [sx + dir * 9, sy - 9 - flap * 8], [sx + dir * 15, sy - 5 - flap * 11], 3.6, 2, R === GRN ? LIT : R, { t: TX.fur });
        for (let i = 1; i < 7; i++) {
          const t = i / 7.4, m = 1 - t;
          const x = m * m * sx + 2 * m * t * (sx + dir * 9) + t * t * (sx + dir * 15), y = m * m * sy + 2 * m * t * (sy - 9 - flap * 8) + t * t * (sy - 5 - flap * 11);
          line(x - dir * 0.6, y + 0.4, x + dir * 0.6, y + 2.4, "#12403a", 1);
        }
      }, "#0c2c28");
    };
    const y = bob;
    wing(43, 32 + y, 1, DGRN);
    for (let i = 0; i < 4; i++) {
      const e = [63 - i * 2, 37 + y + i * 6 + Math.sin(ph + i)];
      feather([49, 39 + y], [58, 39 + y + i * 3], e, 3, 1.4, GRN, i % 2 ? 0.08 : -0.05);
      ell(e[0] - 2.2, e[1] - 0.8, 1.1, 1.1, "#3ab8c8"); dot(e[0] - 2.4, e[1] - 1, "#0c2c28", 2, 2);
    }
    for (const [x, k] of [[45, 1], [34, 0]]) {
      part(() => {
        seg(x, 43 + y, x + 3 - k * 6, 50 + y, 2.6, 1.6, FUR, { t: TX.fur, k: k ? -0.08 : 0 });
        seg(x + 3 - k * 6, 50 + y, x - 1 - k * 2, 56 + y, 1.4, 1.2, FUR, { t: TX.fur, k: k ? -0.08 : 0 });
        seg(x - 1 - k * 2, 57 + y, x - 2 - k * 2, 58 + y, 1.6, 1.8, HOOF);
        dot(x - 2.6 - k * 2, 57 + y, "#8a6a70", 2, 1);
      });
    }
    part(() => {
      ell(40, 39 + y, 13, 8.5, FUR, { a: -0.12, t: TX.fur });
      ell(38, 43 + y, 8, 3.6, BELLY, { t: TX.fur });
      seg(32, 37 + y, 23, 27 + y, 5.4, 3.8, FUR, { t: TX.fur });
      for (const [dx, dy] of [[38, 34], [43, 33], [47, 35], [41, 37], [45, 39], [35, 36]]) { dot(dx, dy + y, "#eeac62", 2, 2); dot(dx + 0.6, dy + y + 0.4, "#f8d8a0", 1, 1); }
      for (let i = 0; i < 6; i++) line(25 + i * 1.5, 33 + y + i * 1.7, 26.5 + i * 1.5, 36 + y + i * 1.4, i % 2 ? "#eed6ae" : "#cfa880", 1);
    });
    part(() => {
      ell(21, 24 + y, 6.5, 6, FUR, { t: TX.fur });
      seg(19, 26 + y, 11, 30 + y, 4.2, 2.6, FUR, { t: TX.fur });
      ell(12, 31 + y, 3, 2.2, BELLY);
      line(9.5, 31.8 + y, 14, 31 + y, "#4a2418", 1);
    });
    part(() => ell(10, 29 + y, 1.6, 1.4, HOOF));
    dot(9.4, 28.4 + y, "#9a7a80", 2, 1);
    part(() => {
      ell(28, 20 + y, 5, 2.4, FUR, { a: -0.6 });
      ell(28, 20 + y, 3.2, 1.1, "#ee9a8a", { a: -0.6 });
    });
    ell(20, 23.8 + y, 1.6, 1.6, "#251728");
    dot(19.4, 23.2 + y, "#ffe466", 2, 2); dot(20.6, 24.4 + y, "#ffffff", 1, 1);
    line(17.6, 21.8 + y, 22, 21.4 + y, "#4a2418", 2);
    part(() => {
      curve([22, 19 + y], [20, 8 + y], [12, 7 + y], 1.7, 0.6, HORN, { t: TX.wood });
      seg(19, 13 + y, 12, 14 + y, 1, 0.3, HORN);
      seg(18, 9 + y, 18, 4 + y, 1, 0.3, HORN);
      curve([25, 19 + y], [29, 8 + y], [38, 6 + y], 1.7, 0.6, HORN, { t: TX.wood });
      seg(28, 12 + y, 36, 14 + y, 1, 0.3, HORN);
      seg(31, 8 + y, 30, 4 + y, 1, 0.3, HORN);
      for (const x of [21.2, 26]) for (let j = 0; j < 4; j++) line(x - 1.3, 17.5 + y - j * 1.8, x + 1.3, 17 + y - j * 1.8, "#8a6a48", 1);
    }, "#4a2a18");
    wing(39, 35 + y, 1, GRN);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return peryton_hi;
},
function(){
const akaname_hi = (() => {
  // 長い舌の垢嘗　12fps・48コマ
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

  const SKIN = ramp(["#2c4a46", "#44685a", "#668c6c", "#8db080", "#b8d29a"], 20);
  const WD = ramp(["#5a2c14", "#8a4a1e", "#b56c2c", "#da9444", "#f6c06a"], 20);
  const MOP = ramp(["#1a1224", "#2e2038", "#4a3454", "#6a5074"], 18);
  const TNG = ramp(["#7a0c22", "#b51a30", "#e03038", "#ff5a54", "#ff9a86"], 20);
  const HOOP = ramp(["#3a3048", "#6a5a50", "#a8905a", "#e0c47a"], 14);
  const RAG = ramp(["#4a2a40", "#6e4258", "#8e5a6c"], 14);
  const K0 = "#251728";
  const tubBack = bake(() => part(() => {
    ell(31, 48, 24, 7, WD, { t: TX.wood });
    ell(31, 48, 21, 5, (x, y, X, Y) => pick(WD, (y < 47 ? 0.08 : 0.2) + ((Math.floor(x + 3) % 7) === 0 ? -0.1 : 0) + nz(X * 0.4, Y * 0.08) * 0.07, X, Y));
    for (let a = 3.4; a < 6; a += 0.04) dot(31 + Math.cos(a) * 23, 48 + Math.sin(a) * 6.2, "#f6c06a", 2, 1);
  }));
  const tubFront = bake(() => part(() => {
    scan(6, 48, 56, 66, (x, y, X, Y) => {
      const u = (x - 31) / 24.4, e = Math.sqrt(Math.max(0, 1 - u * u));
      const top = 48 + 6.5 * e, bot = 59 + 6 * e;
      if (Math.abs(u) > 1 || y < top || y > bot) return 0;
      const hoop = (y - top > 1.8 && y - top < 4.8) || (bot - y > 1.4 && bot - y < 4.4);
      let v = 0.9 - Math.abs(u + 0.4) * 0.62;
      if (y < top + 0.9) return pick(WD, v + 0.18, X, Y);
      if (hoop) {
        const braid = ((X + Y) % 6 + 6) % 6;
        return pick(HOOP, v + (braid < 2 ? -0.17 : braid === 3 ? 0.14 : 0), X, Y);
      }
      const ang = Math.asin(clamp(u, -1, 1)) * 24, st = ((ang + 27) % 6 + 6) % 6;
      if (st < 0.5) v -= 0.3;
      else if (st < 1.1) v += 0.12;
      return pick(WD, v + nz(X * 0.55, Y * 0.06 + Math.floor((ang + 27) / 6) * 9) * 0.11, X, Y);
    });
  }));
  function scene(f) {
    const ph = f * TAU / N;
    const lick = 0.5 - 0.5 * Math.cos(f * TAU / 24);
    const br = Math.sin(ph * 2) * 0.8;
    stamp(tubBack);
    part(() => {
      ell(24, 43 + br, 11, 10, SKIN, { t: TX.skin });
      poly([[15, 42], [34, 42], [31, 51], [28, 48], [25, 52], [21, 48], [17, 51]], RAG, { t: TX.cloth, b: 4 });
      for (let i = 0; i < 3; i++) line(19 + i * 4, 37 + br, 21 + i * 4, 38.5 + br, "#44685a", 1);
    });
    stamp(tubFront);
    // 脚と手
    for (const d of [-1, 1]) {
      part(() => {
        seg(24 + d * 7, 46 + br, 24 + d * 13, 40, 4, 3.4, SKIN, { t: TX.skin });
        seg(24 + d * 13, 40, 24 + d * 10, 52, 3, 2, SKIN, { t: TX.skin });
        for (let k = -1; k <= 1; k++) {
          seg(24 + d * 10, 52, 24 + d * 10 + k * 3, 56, 1.1, 0.7, SKIN);
          dot(24 + d * 10 + k * 3.3, 56.6, "#eee8c8", 2, 2);
        }
        dot(24 + d * 13 - 1, 39, "#d4e8b0", 3, 2);
      });
    }
    const hy = 27 + br + lick * 2, hx = 30 + lick * 2;
    part(() => {
      const locks = [[-12, 4, -20, 16], [-13, -1, -23, 4], [-10, -8, -19, -10], [-4, -11, -8, -19], [3, -11, 6, -20], [9, -8, 17, -14], [11, -2, 21, -2], [-9, 8, -13, 20]];
      locks.forEach((l, i) => {
        const w = Math.sin(ph * 2 + i * 1.3) * 1.2;
        const a = [hx, hy - 3], b = [hx + l[0], hy + l[1]], c = [hx + l[2] + w, hy + l[3]];
        curve(a, b, c, 4.5, 0.5, MOP, { t: TX.fur, k: i % 2 ? 0.06 : -0.04 });
        curve(a, [b[0], b[1] - 1.4], [c[0], c[1] - 0.4], 0.2, 0.1, MOP, { k: 0.28 });
        curve(a, [b[0] + 0.6, b[1] + 1.4], [c[0] + 0.6, c[1] + 0.8], 0.2, 0.1, MOP, { k: -0.2 });
      });
      ell(hx - 1, hy - 3, 12, 10, MOP, { t: TX.fur });
    });
    part(() => {
      ell(hx + 2, hy + 1, 10, 9, SKIN, { t: TX.skin });
      for (const [dx, dy] of [[-4, 4], [-5, 3], [10, 4], [9, 5], [-2, 7]]) dot(hx + dx, hy + dy, "#44685a", 2, 2);
    });
    part(() => {
      for (const [dx, tip] of [[-6, 3], [-1, 6], [4, 2], [8, 5]]) {
        poly([[hx + dx - 2, hy - 9], [hx + dx + 4, hy - 8], [hx + dx + tip - 3, hy - 2]], MOP, { b: 2 });
        line(hx + dx, hy - 8.4, hx + dx + tip - 3, hy - 3, "#8a6e96", 1);
      }
    });
    for (const ex of [hx - 1, hx + 8]) {
      ell(ex, hy + 0.4, 3.2, 3.2, K0);
      ell(ex, hy + 0.4, 2.4, 2.4, ramp(["#c8901a", "#ffcb2a", "#ffe466"], 10));
      ell(ex + 0.4, hy + 0.9, 1, 1.3, K0);
      dot(ex - 0.8, hy - 0.5, "#ffffff", 3, 3);
      line(ex - 3, hy - 3.6, ex + 2.6, hy - 2.6 + (ex > hx ? -1.2 : 0), K0, 2);
    }
    dot(hx + 3.6, hy + 3, "#2c4a46", 2, 2); dot(hx + 5.6, hy + 3, "#2c4a46", 2, 2);
    part(() => ell(hx + 4, hy + 6, 5.5, 2.6, "#4a0a1a"));
    for (const [dx, dy] of [[1, 4.3], [7, 4.3]]) poly([[hx + dx - 0.7, hy + dy - 0.6], [hx + dx + 0.9, hy + dy - 0.6], [hx + dx, hy + dy + 1.7]], "#fffaf2");
    dot(hx + 2.8, hy + 4, "#e8e0d0", 2, 2);
    const tx = 55 + lick * 6, ty = 55 - lick * 19;
    part(() => {
      const a = [hx + 4, hy + 7], b = [hx + 11, hy + 23], c = [46, 46 - lick * 2], d = [56 + lick * 3, 46 - lick * 6];
      curve(a, b, c, 3, 3.8, TNG, { t: TX.soft });
      curve(c, d, [tx, ty], 3.8, 2.6, TNG, { t: TX.soft });
      curve([hx + 5, hy + 9], [hx + 12, hy + 21], [46, 45 - lick * 2], 0.3, 0.3, "#8a1028");
      curve([46, 45 - lick * 2], [d[0] - 1, d[1] - 1], [tx - 0.5, ty + 0.5], 0.3, 0.1, "#8a1028");
      curve([a[0] - 0.6, a[1] + 1], [b[0] - 1, b[1] - 3], [c[0] - 2, c[1] - 2.4], 0.1, 0.3, "#ffb8a8");
      for (let i = 0; i < 12; i++) {
        const t = 0.1 + i * 0.075, m = 1 - t;
        dot(m * m * c[0] + 2 * m * t * d[0] + t * t * tx + (i % 3) - 1.4, m * m * c[1] + 2 * m * t * d[1] + t * t * ty + (i % 2) * 1.6 - 0.8, "#ff9a86", 1, 1);
      }
    }, "#4a0616");
    if (lick > 0.85) for (const [dx, dy] of [[3, -4], [5, 1], [-2, -6]]) spark(tx + dx, ty + dy, 1, "#cfefff");
    const dq = (f % 24) / 24;
    spark(52, 44 + dq * 16, dq < 0.5 ? 1 : 0, "#bfe6ff");
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return akaname_hi;
},
function(){
const ratatoskr_hi = (() => {
  // 世界樹を駆ける栗鼠　12fps・48コマ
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

  const BARK = ramp(["#2e1a16", "#4a2c1e", "#6e452a", "#92643a", "#b88c52"], 22);
  const RF = ramp(["#5a1a1c", "#8e2c22", "#c04a2a", "#e4763c", "#ffae66"], 20);
  const SIL = ramp(["#676c90", "#949ab8", "#c2c8da", "#eef0f8"], 16);
  const LF = ramp(["#123c34", "#1e5e40", "#358a48", "#62b450", "#a8da68"], 20);
  const HORN = ramp(["#c4a276", "#eed6a4", "#fff4d4"], 12);
  const trunk = bake(() => {
    part(() => {
      poly([[17, 6], [39, 6], [37, 24], [39, 44], [38, 54], [46, 62], [34, 60], [28, 62], [22, 60], [10, 62], [18, 54], [19, 40], [17, 24]], (x, yy, X, Y) => {
        const u = (x - 28) / 11;
        const warp = nz(X * 0.05, Y * 0.04) * 5 + Math.sin(yy * 0.22 + x * 0.4) * 1.2;
        const gr = ((x * 1.7 + warp) % 4.3 + 4.3) % 4.3;
        let v = 0.72 - Math.abs(u + 0.35) * 0.42 + nz(X * 0.3, Y * 0.07) * 0.12;
        if (gr < 0.7) v -= 0.3;
        else if (gr < 1.4) v += 0.13;
        if (nz(X * 0.09, Y * 0.3) > 0.62) v -= 0.18;
        return pick(BARK, v, X, Y);
      });
      ell(24, 34, 2.8, 4, BARK, { k: 0.1 });
      ell(24, 34, 1.9, 3, "#2e1a16");
      ell(24, 34.4, 1, 2, "#140a10");
      for (const [x, y] of [[21, 46], [31, 18], [33, 50], [20, 14]]) for (let i = 0; i < 9; i++) dot(x + spk(i, x) * 2, y + spk(x, i) * 2.6, i % 2 ? "#62b450" : "#358a48", 2, 1);
    });
    part(() => { curve([19, 17], [12, 14], [8, 17], 2.6, 1.4, BARK, { t: TX.wood }); });
  });
  const clumps = [[11, 17, 1], [16, 9, 2], [27, 8, 3], [40, 9, 4], [50, 12, 5]].map(([cx, cy, i]) => ({ i: i, s: bake(() => {
    part(() => ell(cx, cy, 7.5, 5.5, LF, { t: TX.grain, k: -0.14 }), "#0c2a24");
    for (let k = 0; k < 17; k++) {
      const r = Math.sqrt((k + 0.5) / 17), a = k * 2.4 + i;
      const x = cx + Math.cos(a) * r * 6.2, y = cy + Math.sin(a) * r * 4.3;
      const dir = a + Math.sin(k) * 0.6;
      part(() => {
        ell(x, y, 2.6, 1.4, LF, { a: dir, k: (y < cy ? 0.12 : -0.08) + (x < cx ? 0.05 : -0.04) });
        line(x - Math.cos(dir) * 2, y - Math.sin(dir) * 2, x + Math.cos(dir) * 1.8, y + Math.sin(dir) * 1.8, y < cy ? "#c4e880" : "#62b450", 1);
      }, "#123c34");
    }
  }) }));
  function scene(f) {
    const ph = f * TAU / N;
    const y = 37 - 7 * Math.cos(ph);
    const v = Math.sin(ph);
    const atEnd = Math.abs(v) < 0.38;
    const d = f < 24 ? 1 : -1;
    stamp(trunk);
    for (const c of clumps) stamp(c.s, Math.sin(ph + c.i) * 0.8, 0, "#0c2a24");
    const sx = 40;
    const Y = o => y + o * d;
    part(() => {
      const w = Math.sin(ph * 4) * 1.5;
      const A = [sx + 4, Y(-7)], B = [sx + 22 + w, Y(-7)], D2 = [sx + 18, Y(-18)], E = [sx + 14 + w, Y(-23)], F = [sx + 9 + w, Y(-18)];
      curve(A, B, D2, 4, 7, RF, { t: TX.fur });
      curve(D2, E, F, 5.5, 2.4, RF, { t: TX.fur });
      curve([sx + 8, Y(-8)], [sx + 18 + w, Y(-11)], [sx + 16, Y(-17)], 1.2, 1.2, SIL, { t: TX.fur });
      for (let i = 0; i < 13; i++) {
        const t = i / 13, m = 1 - t;
        const x = m * m * A[0] + 2 * m * t * B[0] + t * t * D2[0], yy = m * m * A[1] + 2 * m * t * B[1] + t * t * D2[1];
        const r = 4 + 3 * t;
        line(x + r * 0.55, yy, x + r + 1.2, yy - d * 1.6, i % 2 ? "#ffae66" : "#e4763c", 1);
        line(x - r * 0.2, yy - d * 1, x + r * 0.4, yy - d * 3, "#8e2c22", 1);
      }
    }, "#3a0e14");
    const step = atEnd ? 0 : (f % 6 < 3 ? 2 : -1);
    part(() => {
      seg(sx + 2, Y(-5), sx - 7, Y(-9 - step), 2.6, 1.6, RF, { t: TX.fur });
      seg(sx + 2, Y(5), sx - 7, Y(9 + step), 2.4, 1.5, RF, { t: TX.fur });
    }, "#3a0e14");
    part(() => {
      ell(sx + 2, Y(0), 6.6, 10, RF, { t: TX.fur });
      ell(sx - 1, Y(1), 3.4, 7.5, SIL, { t: TX.fur });
      for (let i = -5; i <= 6; i += 2) line(sx - 4, Y(i), sx - 2.4, Y(i + 1.4), "#eef0f8", 1);
    }, "#3a0e14");
    part(() => {
      ell(sx + 5, Y(-5), 4.6, 5.4, RF, { t: TX.fur, k: 0.05 });
      seg(sx - 7, Y(-9 - step), sx - 9, Y(-9 - step), 1.3, 1.3, SIL);
      seg(sx - 7, Y(9 + step), sx - 9, Y(9 + step), 1.3, 1.3, SIL);
      for (const o of [-9 - step, 9 + step]) for (let k = -1; k <= 1; k++) line(sx - 9, Y(o) + k * 0.8, sx - 11, Y(o) + k * 1.4, "#eed6a4", 1);
    }, "#3a0e14");
    part(() => {
      ell(sx + 3, Y(11), 7, 6.4, RF, { t: TX.fur });
      ell(sx - 1, Y(13), 4, 3.6, SIL, { t: TX.fur });
      poly([[sx + 6, Y(8)], [sx + 14, Y(5)], [sx + 9, Y(12)]], RF);
      poly([[sx + 8, Y(12)], [sx + 15, Y(13)], [sx + 8, Y(16)]], RF);
      line(sx + 8, Y(9), sx + 12, Y(6.6), "#ffb890", 2);
      line(sx + 9, Y(13), sx + 12.6, Y(13.4), "#ffb890", 2);
      line(sx + 13.4, Y(5.4), sx + 15.4, Y(3.8), "#8e2c22", 1);
      line(sx + 14.4, Y(13), sx + 17, Y(12.6), "#8e2c22", 1);
    }, "#3a0e14");
    part(() => {
      poly([[sx - 1, Y(15)], [sx - 1, Y(21)], [sx + 3, Y(16)]], HORN);
      line(sx - 1, Y(17), sx + 1.6, Y(16.6), "#c4a276", 1);
      line(sx - 1, Y(19), sx + 0.2, Y(18.6), "#c4a276", 1);
    }, "#4a2a18");
    ell(sx + 1, Y(10), 1.8, 1.9, "#251728");
    dot(sx + 0.4, Y(10) - 0.6, "#ffffff", 2, 2); dot(sx + 1.8, Y(10) + 0.8, "#c2c8da", 1, 1);
    ell(sx - 5, Y(12.4), 1, 1, "#3a0e14");
    for (const k of [-0.8, 0.6]) line(sx - 3, Y(12.6 + k), sx - 9, Y(12 + k * 3), "#eef0f8", 1);
    const talk = atEnd && f % 6 < 3;
    if (talk) { line(sx - 4, Y(15), sx - 1, Y(15), "#5a1020", 3); dot(sx - 3, Y(14), "#ff9a8a", 2, 2); }
    else line(sx - 4, Y(14), sx - 2, Y(15), "#8a4a4a", 1);
    if (atEnd) {
      const k = f % 6 < 3 ? 0 : 1;
      for (const [dx, dy] of [[-10, 14], [-11, 17], [-9, 11]]) line(sx + dx - k - 1.4, Y(dy + (dy - 14) * 0.2), sx + dx - k, Y(dy), "#ffd45a", 2);
    }
    for (let i = 0; i < 2; i++) {
      const q = ((f + i * 24) % N) / N;
      const lx = 11 + i * 46 + Math.sin(q * TAU) * 3, ly = 23 + q * 36, a = q * 8;
      part(() => { ell(lx, ly, 2.2, 1.2, LF, { a: a, k: 0.08 }); line(lx - Math.cos(a) * 1.8, ly - Math.sin(a) * 1.8, lx + Math.cos(a) * 1.8, ly + Math.sin(a) * 1.8, "#c4e880", 1); }, "#0c2a24");
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ratatoskr_hi;
},
function(){
const hand_brace_hi = (() => {
  // 手回しのクリックボール　12fps・48コマ
  const S = 72;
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

  const WD = ramp(["#4a200e", "#7a3a16", "#ac5c22", "#d8883a", "#f8ba66"], 20);
  const DWD = ramp(["#3a180c", "#4a200e", "#7a3a16", "#ac5c22"], 16);
  const IRON = ramp(["#333a54", "#545f80", "#7f8cac", "#b4c2da", "#e8f2ff"], 20);
  const DIRON = ramp(["#2a3048", "#333a54", "#545f80", "#7f8cac"], 16);
  const CHIP = ramp(["#b0702c", "#d99c48", "#f4c872", "#fff0b4"], 14);
  const BRASS = ramp(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], 14);
  const PLANK = ramp(["#7a3a16", "#b56c2c", "#d8923e", "#e4a652", "#f8c878"], 18);
  const cx = 30;
  const block0 = bake(() => part(() => {
    poly([[10, 57], [16, 53], [58, 53], [52, 57]], PLANK, { t: TX.wood, k: 0.16, g: 0.5 });
    poly([[10, 57], [52, 57], [52, 67], [10, 67]], (x, y, X, Y) => {
      const flow = y + Math.sin(x * 0.17) * 1.1 + nz(X * 0.05, Y * 0.1) * 1.2;
      const g = ((flow % 3.4) + 3.4) % 3.4;
      let v = 0.56 - (y - 57) / 46 + nz(X * 0.12, Y * 0.6) * 0.07;
      if (g < 0.55) v -= 0.22;
      else if (g < 1.1) v += 0.1;
      const knot = Math.hypot((x - 40) * 0.55, y - 61.5);
      if (knot < 2.6) v = knot < 1 ? 0.14 : knot % 1 < 0.45 ? 0.26 : 0.48;
      if (x < 11 || y < 57.3) v += 0.24;
      return pick(PLANK, v, X, Y);
    });
    poly([[52, 57], [58, 53], [58, 63], [52, 67]], DWD, { k: 0.12 });
    for (let i = 0; i < 4; i++) for (let t = -1.2; t < 1.2; t += 0.12) dot(55 + Math.sin(t) * (1 + i * 0.9) - i * 0.2, 60 + Math.cos(t) * (0.8 + i * 0.7) - 2, "#4a200e", 1, 1);
    ell(cx, 55, 3.6, 1.5, "#d8923e");
    ell(cx, 55, 3, 1.2, "#3a180c");
  }));
  function scene(f) {
    const a = f * TAU / 24;
    const off = Math.cos(a) * 18, front = Math.sin(a);
    stamp(block0);
    // 錐
    part(() => {
      seg(cx, 41, cx, 53, 2.4, 2.4, (x, y, s, side) => {
        const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z);
        const t = (((y * 2 + (x - cx) * 2 - f * 2 + 4800) % 8) + 8) % 8;
        const v = t < 1.4 ? 0.95 : t < 3.4 ? 0.68 : t < 6 ? 0.42 : 0.12;
        return pick(IRON, v + side * 0.17 - (Math.abs(side) > 0.7 ? 0.1 : 0), X, Y);
      });
      poly([[cx - 2, 53], [cx + 2.4, 53], [cx + 0.2, 57]], IRON, { g: 1.4 });
    });
    const bend = () => {
      const x = cx + off, r = front > 0 ? 2.5 : 2;
      const R = front > 0 ? IRON : DIRON;
      part(() => {
        const o = { t: TX.metal };
        seg(cx, 15, cx, 18, r, r, R, o);
        seg(cx, 18, x, 22, r, r, R, o);
        seg(x, 22, x, 34, r, r, R, o);
        seg(x, 34, cx, 37, r, r, R, o);
        line(cx, 17.4, x, 21.2, R[R.length - 3], 1);
      });
      part(() => {
        const w = front > 0 ? 4.4 : 3.6;
        ell(x, 28, w, 6.6, front > 0 ? WD : DWD, { t: (u, v) => nz(u * 0.6, v * 0.05) * 0.12 });
        for (const y of [24.4, 31.6]) {
          const hw = w * 0.86;
          line(x - hw, y, x + hw, y, "#4a200e", 2);
          line(x - hw, y + 0.9, x + hw, y + 0.9, front > 0 ? "#f8ba66" : "#ac5c22", 1);
        }
        if (front > 0) { line(x - 2.2, 25.8, x - 2.2, 29.6, "#ffd89a", 2); dot(x - 2.2, 30.6, "#ffd89a", 1, 1); }
      });
    };
    if (front <= 0) bend();
    part(() => {
      seg(cx, 37, cx, 39, 3, 3, IRON);
      poly([[cx - 4, 38], [cx + 4, 38], [cx + 3, 44], [cx - 3, 44]], IRON, { t: TX.metal, g: 1.3 });
      line(cx - 3.2, 40.6, cx + 3.2, 40.6, "#333a54", 2);
      line(cx - 3, 41.6, cx + 3, 41.6, "#e8f2ff", 1);
      for (let x = cx - 2.6; x <= cx + 2.6; x += 1.3) line(x, 42.4, x, 43.6, "#545f80", 1);
    });
    if (front > 0) bend();
    part(() => {
      seg(cx, 13, cx, 16, 2.6, 2.6, IRON);
      ell(cx, 9, 11, 5.4, WD, { t: (u, v) => (Math.sin(Math.hypot((u - 204) * 0.5, v - 208) * 1.3 + nz(u * 0.07, v * 0.07) * 3) > 0.72 ? -0.12 : 0) });
      rect(cx - 6, 12, 13, 2.4, BRASS, { g: 1.6 });
      for (let x = cx - 4; x <= cx + 4; x += 4) dot(x, 13, "#8a5412", 2, 2);
    });
    line(cx - 6.6, 7.4, cx - 2, 5.6, "#ffd89a", 2);
    line(cx - 0.6, 5.4, cx + 1.4, 5.4, "#ffd89a", 1);
    // らせんの木屑
    const curl = (x, y, r, rot) => part(() => {
      let px0 = x, py0 = y;
      for (let i = 1; i <= 22; i++) {
        const t = i / 22, ang = rot + t * TAU * 1.7, rr = r * (1 - t * 0.7);
        const x1 = x + Math.cos(ang) * rr - r, y1 = y + Math.sin(ang) * rr;
        if (i > 1) {
          seg(px0, py0, x1, y1, 1.05, 1.05, CHIP, { k: (Math.sin(ang) < 0 ? 0.18 : -0.08) - t * 0.1 });
          if (i % 3 === 0) dot(x1, y1, "#b0702c", 1, 1);
        }
        px0 = x1; py0 = y1;
      }
    }, "#6a3414");
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N, side = i % 2 ? 1 : -1;
      const x = cx + side * (5 + q * 17) + 3, y = 52 - Math.sin(q * Math.PI) * 11 + q * 9;
      curl(x, Math.min(y, 61), 3.6, a * side + i);
      dot(cx + side * (3 + q * 19), 50 - Math.sin(q * Math.PI) * 6 + q * 12, i % 2 ? "#f4c872" : "#d99c48", 2, 2);
    }
    curl(54, 60, 3.4, 1);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hand_brace_hi;
},
function(){
const leather_punch_set_hi = (() => {
  // 革細工の菱目打ちと木槌　12fps・48コマ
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

  const HIDE = ramp(["#6a2c10", "#984818", "#c06c24", "#df9438", "#f5bc5c"], 22);
  const WD = ramp(["#5a3014", "#8a5220", "#bc7e36", "#e2a854", "#fbd488"], 20);
  const END = ramp(["#3f1c0a", "#5a3014", "#8a5220"], 14);
  const IRON = ramp(["#333a54", "#545f80", "#7f8cac", "#b4c2da", "#e8f2ff"], 20);
  const HOLE = [13, 27, 41];
  const hide = bake(() => {
    part(() => {
      poly([[10, 42], [58, 40], [65, 58], [8, 62]], (x, y, X, Y) => {
        const pore = nz(X * 0.45, Y * 0.45), cloud = nz(X * 0.07, Y * 0.09);
        let v = 0.74 - (x - 8) / 57 * 0.24 - (y - 40) / 22 * 0.18 + pore * 0.07 + cloud * 0.08;
        const s = spk(X, Y);
        if (s > 0.93) v += 0.12; else if (s < -0.93) v -= 0.14;
        if (y < 41.4) v += 0.14;
        return pick(HIDE, v, X, Y);
      });
      poly([[8, 62], [65, 58], [64, 62], [9, 66]], HIDE, { k: -0.24, t: TX.grain });
      line(8.4, 62.2, 64.6, 58.2, "#f5bc5c", 1);
      for (let x = 11; x < 63; x += 3) line(x, 63.4 - (x - 8) * 0.066, x + 0.4, 64.8 - (x - 8) * 0.07, "#6a2c10", 1);
    });
    for (let x = 13; x < 57; x += 4) {
      const y = 44 - (x - 10) / 24;
      line(x - 0.2, y + 0.5, x + 1.6, y + 0.4, "#7a3410", 1);
      line(x - 0.2, y, x + 1.6, y - 0.1, "#fbe0a0", 2);
    }
    // 型押しの飾り線
    for (let t = 0; t < 1; t += 0.012) {
      const x = 14 + t * 46;
      dot(x, 48.5 - t * 1.6 + Math.sin(t * 38) * 0.8, "#8a3c14", 1, 1);
      dot(x, 49.5 - t * 1.6 + Math.sin(t * 38) * 0.8, "#eeae54", 1, 1);
    }
  });
  function diamond(x, y) {
    poly([[x, y - 2.3], [x + 1.6, y], [x, y + 2.3], [x - 1.6, y]], "#3a1408");
    poly([[x, y - 1.2], [x + 0.8, y], [x, y + 1.4], [x - 0.8, y]], "#1a0602");
    line(x - 1.5, y + 0.8, x, y + 2.8, "#ffd488", 1);
    line(x, y + 2.8, x + 1.5, y + 0.8, "#f5bc5c", 1);
  }
  function scene(f) {
    const q = (f + 24) % N, step = Math.floor(q / 16), k = q % 16;
    const hit = k >= 6 && k < 9;
    stamp(hide);
    for (let n = 0; n < 3; n++) {
      if (n < step || (n === step && k >= 7)) for (let i = 0; i < 4; i++) diamond(HOLE[n] + i * 4, 54 - (n * 0.6 | 0));
    }
    const moveX = k >= 12 && step < 2 ? Math.round((HOLE[step + 1] - HOLE[step]) * (k - 11) / 4) : 0;
    const x0 = HOLE[step] + moveX;
    const lift = k < 7 ? 5 : k < 12 ? 0 : 5;
    const top = 52 - lift + (hit ? 1 : 0);
    part(() => {
      for (let i = 0; i < 4; i++) {
        const x = x0 + i * 4;
        poly([[x - 1.5, top - 9], [x + 1.5, top - 9], [x + 0.2, top + 0.4]], IRON, { g: 1.6, b: 2 });
        line(x - 0.6, top - 8.4, x, top - 1.4, "#e8f2ff", 1);
      }
      rect(x0 - 2, top - 13, 17, 5, IRON, { t: TX.metal, g: 1.1 });
      line(x0 - 1.6, top - 12.6, x0 + 14, top - 12.6, "#f4faff", 1);
    });
    part(() => {
      rect(x0 + 2, top - 26, 9, 14, (x, y, X, Y) => {
        const u = (x - x0 - 2) / 8.5;
        return pick(IRON, 0.86 - Math.abs(u - 0.28) * 0.95 + nz(X * 0.8, Y * 0.04) * 0.08, X, Y);
      });
      rect(x0 + 1, top - 28, 11, 3, IRON, { t: TX.metal, k: 0.08 });
      for (let y = top - 23; y < top - 15; y += 3) {
        line(x0 + 2, y, x0 + 10, y, "#333a54", 2);
        line(x0 + 2, y + 0.9, x0 + 10, y + 0.9, "#b4c2da", 1);
      }
    });
    const raise = [8, 9, 10, 10, 9, 7, 0, 0, 0, 2, 4, 5, 6, 7, 7, 8][k];
    const headX = x0 + 7 + raise * 0.7, headY = top - 33 - raise * 0.55;
    const hy = Math.max(8, headY);
    part(() => curve([headX + 3, hy + 1], [headX + 14, hy + 2], [62, hy + 12 + raise * 0.3], 2, 2.8, WD, { t: TX.wood }));
    part(() => {
      const a = -raise * 0.035, ca = Math.cos(a), sa = Math.sin(a);
      const R = (u, v) => [headX + u * ca - v * sa, hy + u * sa + v * ca];
      seg(R(-6.6, 0)[0], R(-6.6, 0)[1], R(6.6, 0)[0], R(6.6, 0)[1], 3.9, 3.9, WD, { t: TX.wood });
      poly([R(-7, -4), R(7, -4), R(7, 4), R(-7, 4)], WD, { t: TX.wood, a: a, g: 1.3 });
      ell(R(-7, 0)[0], R(-7, 0)[1], 2.6, 4.2, WD, { a: a, k: 0.08 });
      const e = R(7, 0);
      ell(e[0], e[1], 2.6, 4.2, END, { a: a });
      for (let t = 0; t < TAU; t += 0.3) dot(e[0] + Math.cos(t) * 1.3, e[1] + Math.sin(t) * 2.4, "#bc7e36", 1, 1);
      dot(e[0], e[1], "#3f1c0a", 2, 2);
      for (const u of [-3, 3]) {
        const l = R(u, -3.6), m = R(u, 3.6);
        line(l[0], l[1], m[0], m[1], "#8a5220", 2);
        line(l[0] + 0.9, l[1], m[0] + 0.9, m[1], "#fbd488", 1);
      }
    });
    if (k >= 6 && k < 10) {
      const r = k - 5;
      for (const [dx, dy] of [[-4 - r, -2 - r], [17 + r, -1 - r], [-3 - r, 2]]) spark(x0 + dx, top - 6 + dy, k < 8 ? 2 : 1, "#fff6c0", "#ffc040");
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return leather_punch_set_hi;
},
function(){
const hangiri_sushi_tub_hi = (() => {
  // 寿司飯の半切り桶　12fps・48コマ
  const S = 72;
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

  const WD = ramp(["#6a3414", "#97521e", "#c47e30", "#e6a94e", "#fbd482"], 20);
  const RICE = ramp(["#c3c6dc", "#dfe1ee", "#f4f2ee", "#fffdf6", "#ffffff"], 18);
  const CU = ramp(["#6a2a18", "#a8502a", "#e08848", "#ffc080"], 16);
  const FAN = ramp(["#a3162a", "#d02432", "#ec3d3c", "#ff6a58"], 16);
  const PAPER = ramp(["#c9c4d8", "#eeeaf0", "#fffaf2"], 12);
  const tub = bake(() => part(() => {
    scan(4, 36, 62, 68, (x, y, X, Y) => {
      const u = (x - 33) / 28.3, e = Math.sqrt(Math.max(0, 1 - u * u));
      const top = 45, bot = 54 + 11 * e;
      if (Math.abs(u) > 1 || y < top || y > bot) return 0;
      let v = 0.92 - Math.abs(u + 0.4) * 0.62;
      const lower = bot - y < 5 && bot - y > 1.8, upper = y - 45 - 11 * e > 0.8 && y - 45 - 11 * e < 4;
      if (lower || upper) {
        const rope = ((X + Y * 2) % 8 + 8) % 8;
        return pick(CU, v + (rope < 2 ? -0.18 : rope < 4 ? 0.12 : 0), X, Y);
      }
      const ang = Math.asin(clamp(u, -1, 1)) * 28, st = ((ang + 40) % 7 + 7) % 7;
      if (st < 0.55) v -= 0.3; else if (st < 1.2) v += 0.12;
      return pick(WD, v + nz(X * 0.55, Y * 0.06 + Math.floor((ang + 40) / 7) * 9) * 0.11, X, Y);
    });
    ell(33, 45, 28, 12, (x, y, X, Y) => pick(WD, (y < 45 ? 0.86 : 0.68) - (x - 5) / 260 + nz(X * 0.08, Y * 0.5) * 0.08, X, Y));
    ell(33, 45, 25, 9.6, (x, y, X, Y) => {
      const st = ((x + 40) % 6 + 6) % 6;
      return pick(WD, (y < 40 ? 0.1 : 0.28) + (st < 0.5 ? -0.12 : 0) + nz(X * 0.4, Y * 0.05) * 0.08, X, Y);
    });
  }));
  function grain(x, y, a, lit) {
    const c = Math.cos(a), s = Math.sin(a) * 0.6;
    line(x - c * 0.6, y - s * 0.6 + 0.5, x + c * 0.6, y + s * 0.6 + 0.5, "#c3c6dc", 2);
    line(x - c * 0.55, y - s * 0.55, x + c * 0.55, y + s * 0.55, lit ? "#ffffff" : "#f4f2ee", 2);
  }
  function scene(f) {
    const ph = f * TAU / N;
    const cut = Math.sin(ph * 2);
    stamp(tub);
    const hx = 30 + Math.round(cut * 12);
    part(() => {
      ell(33, 47, 22, 7.4, RICE, { t: TX.grain, k: 0.06 });
      ell(27 - cut * 2, 43, 13, 7, RICE, { t: TX.grain, k: 0.04 });
      ell(43, 45, 9, 5, RICE, { t: TX.grain, k: 0.02 });
      for (let i = 0; i < 90; i++) {
        const a = i * 2.399, r = Math.sqrt((i + 0.5) / 90);
        grain(33 + Math.cos(a) * 20 * r, 45 + Math.sin(a) * 7 * r - (1 - r) * 3, i * 1.7, i % 3 !== 0);
      }
    }, "#8a86a8");
    part(() => {
      seg(hx + 3, 39, hx + 17, 29, 2.4, 2, WD, { t: TX.wood });
      seg(hx + 17, 29, hx + 20, 27, 2.6, 2.6, WD, { t: TX.wood });
      line(hx + 18, 27.4, hx + 19.6, 29.2, "#6a3414", 1);
    });
    part(() => {
      ell(hx, 43, 8.4, 5.4, WD, { a: -0.55, t: TX.wood });
      line(hx - 4, 43.4, hx + 3, 39.6, "#fbd482", 2);
      line(hx - 3, 45, hx + 3, 42, "#97521e", 1);
    });
    part(() => {
      ell(hx - 6, 47, 6, 2.4, RICE, { t: TX.grain });
      for (let i = 0; i < 9; i++) grain(hx - 10 + i, 46 + (i % 3) * 0.8, i * 2.1, i % 2 === 0);
    }, "#8a86a8");
    // うちわ
    const tilt = Math.sin(ph * 4) * 0.34;
    const ox = 58, oy = 34;
    const R = (u, v) => [ox + u * Math.cos(-0.6 + tilt) + v * Math.sin(0.6 - tilt), oy + u * Math.sin(-0.6 + tilt) + v * Math.cos(-0.6 + tilt)];
    part(() => seg(R(0, 1)[0], R(0, 1)[1], R(0, -11)[0], R(0, -11)[1], 1.6, 1.6, WD, { t: TX.wood }));
    part(() => {
      const c = R(0, -19);
      ell(c[0], c[1], 11, 9.4, FAN, { a: -0.6 + tilt });
      ell(c[0], c[1], 8.6, 7.2, PAPER, { a: -0.6 + tilt, k: 0.06, t: TX.soft });
      const a = R(0, -11);
      for (let i = -4; i <= 4; i++) {
        const b = R(i * 2, -26.4 + Math.abs(i) * 0.9);
        line(a[0], a[1], b[0], b[1], i % 2 ? "#e6a94e" : "#c47e30", 1);
      }
      const d = R(0, -20);
      ell(d[0], d[1], 3, 3, FAN);
      dot(d[0] - 1, d[1] - 1, "#ffb0a0", 2, 2);
    });
    // 風と湯気
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N;
      const bx = 38 - i * 7 - q * 14, by = 33 - q * 17 + i * 2;
      const len = 3 + Math.sin(q * Math.PI) * 5;
      for (let k = 0; k <= len; k += 0.45) {
        const x = bx + k, y = by + Math.sin(k * 0.8 + ph * 4) * 1.4 + k * 0.35;
        if (x < 3) continue;
        const thick = k > len * 0.2 && k < len * 0.8;
        glint(x, y, "#ffffff", thick ? 3 : 2); glint(x, y + 1, "#b8c4e0", thick ? 2 : 1);
      }
    }
    const w = (f % 12);
    for (const [x, y] of [[49, 22], [52, 29]]) for (let k = 0; k < 4; k += 0.4) glint(x - w * 0.6 - k, y + k * 0.2, "#8fc4ee", k < 2 ? 2 : 1);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hangiri_sushi_tub_hi;
},
function(){
const stonemason_hi = (() => {
  // 石工の親方　12fps・48コマ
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

  const SKIN = ramp(["#8a4a30", "#c07850", "#e8a878", "#ffd0a0"], 18);
  const INDIGO = ramp(["#1c2450", "#2c3a78", "#40569e", "#6a84c4"], 18);
  const ST = ramp(["#5e6078", "#83869c", "#a8abbc", "#ced0d8", "#f0f0f0"], 22);
  const STD = ramp(["#54566c", "#5e6078", "#70738a", "#83869c"], 16);
  const IRON = ramp(["#333a54", "#545f80", "#7f8cac", "#c4d4ea"], 16);
  const WD = ramp(["#4a200e", "#7a3a16", "#ac5c22", "#d8883a", "#f8ba66"], 18);
  const CLOTH = ramp(["#aab8d8", "#dfe6f4", "#ffffff"], 14);
  const TABI = ramp(["#2e1a20", "#4a2c30", "#6e4a40"], 12);
  const BELT = ramp(["#5a3818", "#8a5a2a", "#b88448"], 12);
  const K0 = "#251728";
  const legs = bake(() => part(() => {
    seg(16, 50, 29, 55, 4.6, 4, INDIGO, { t: TX.cloth }); seg(29, 55, 28, 63, 3.6, 3, INDIGO, { t: TX.cloth });
    seg(12, 52, 10, 63, 4.6, 3.6, INDIGO, { t: TX.cloth });
    ell(30, 65, 5, 2.6, TABI); ell(11, 65, 5, 2.6, TABI);
    for (const x of [30, 11]) { line(x - 3, 66.6, x + 4, 66.6, "#c49a68", 1); line(x + 2, 63.4, x + 3, 65, "#c49a68", 1); }
    line(25, 53.6, 27, 56.6, "#1c2450", 1); line(12, 57, 14, 58, "#1c2450", 1);
  }));
  const blocks = [0, 1, 2].map(stage => bake(() => {
    part(() => {
      poly([[37, 46], [44, 40], [66, 40], [59, 46]], ST, { t: TX.stone, k: 0.2, g: 0.6 });
      poly([[37, 46], [59, 46], [59, 67], [37, 67]], (x, y, X, Y) => {
        const rough = x > 41 + stage * 7;
        let v = 0.64 - (y - 46) / 60 + nz(X * 0.4, Y * 0.4) * 0.06;
        const s = spk(X, Y);
        if (s > 0.92) v += 0.12; else if (s < -0.92) v -= 0.13;
        if (rough) v += nz(X * 0.17, Y * 0.19) * 0.34 - 0.03;
        else { v += 0.1; if ((Math.floor(x * 1.2 + y * 0.6)) % 4 === 0) v += 0.03; }
        if (y < 46.8 || x < 37.8) v += 0.2;
        return pick(ST, v, X, Y);
      });
      poly([[59, 46], [66, 40], [66, 61], [59, 67]], STD, { t: TX.stone, k: -0.02 });
      for (let x = 41 + stage * 7; x < 57; x += 5) {
        poly([[x - 0.4, 45.6], [x + 1, 43.2], [x + 3, 44], [x + 3.4, 45.8]], ST, { k: 0.1, b: 2 });
      }
      line(48, 56, 51, 59, "#70738a", 1); line(51, 59, 50, 62, "#70738a", 1);
    });
  }));
  const rubble = bake(() => {
    for (const [x, y] of [[34, 67], [63, 66], [66, 67]]) part(() => ell(x, y, 2, 1.3, ST, { t: TX.stone }));
  });
  function scene(f) {
    const k = f % 16, stage = Math.floor(f / 16);
    const hit = k >= 8 && k < 11;
    const bob = hit ? 1 : 0;
    stamp(legs);
    stamp(blocks[stage]);
    part(() => {
      poly([[11, 34 + bob], [24, 30 + bob], [30, 36 + bob], [26, 54], [10, 55]], INDIGO, { t: TX.cloth, b: 5 });
      line(17, 34 + bob, 24, 43 + bob, "#dfe6f4", 3); line(18.6, 34 + bob, 25.6, 43 + bob, "#40569e", 2);
      rect(11, 49, 16, 3, BELT, { t: TX.cloth });
      for (let x = 12.5; x < 26; x += 2.6) dot(x, 50, "#f0c880", 2, 1);
      line(14, 40 + bob, 16, 47, "#1c2450", 1);
    });
    const hx = 25, hy = 22 + bob;
    part(() => ell(hx, hy, 9, 9.4, SKIN, { t: TX.skin }));
    part(() => {
      scan(hx - 11, hy - 11, hx + 11, hy - 3, (x, y, X, Y) => {
        const dx = (x - hx) / 9.9, dy = (y - hy) / 10.5;
        if (dx * dx + dy * dy > 1 || y > hy - 3.6) return 0;
        if (y >= hy - 5.2) return pick(CLOTH, 0.45 - (x - hx) / 40, X, Y);
        const fold = Math.sin((y - hy) * 1.7 + (x - hx) * 0.35) > 0.8 ? -0.18 : 0;
        return pick(CLOTH, 0.86 - (x - hx + 9) / 28 + fold, X, Y);
      });
      poly([[hx - 8, hy - 6], [hx - 15, hy - 9], [hx - 13, hy - 4]], CLOTH, { b: 2 });
      poly([[hx - 8, hy - 5], [hx - 14, hy], [hx - 9, hy]], CLOTH, { b: 2, k: -0.12 });
      for (let x = hx - 8; x < hx + 9; x += 2.8) { dot(x, hy - 6.4, "#40569e", 3, 3); dot(x + 0.5, hy - 6.8, "#aab8d8", 1, 1); }
    });
    part(() => { ell(hx - 7, hy + 1, 2.2, 3, SKIN); ell(hx - 6.6, hy + 1.2, 0.9, 1.5, "#c07850"); });
    line(hx + 0.6, hy - 2.4, hx + 4, hy - 0.8, K0, 3); line(hx + 5.8, hy - 0.8, hx + 8.6, hy - 2.2, K0, 3);
    for (const ex of [hx + 2.4, hx + 6.6]) {
      if (hit) line(ex - 0.8, hy + 0.6, ex + 0.8, hy + 0.6, K0, 2);
      else { ell(ex, hy + 1, 0.85, 1.3, K0); dot(ex - 0.4, hy + 0.4, "#ffffff", 1, 1); }
    }
    line(hx + 9, hy + 1.6, hx + 9.4, hy + 3.4, "#c07850", 2);
    line(hx + 3, hy + 6, hx + 6.4, hy + 6, "#7a2a22", 2);
    line(hx + 3.6, hy + 7, hx + 5.6, hy + 7, "#e8907a", 1);
    ell(hx - 0.4, hy + 4, 1.4, 0.8, "#ff8a78");
    for (let i = 0; i < 26; i++) dot(hx + (i * 3.7) % 9, hy + 7 + (i % 3) * 0.7, "#c07850", 1, 1);
    // のみ
    const cx = 48 + stage * 4;
    part(() => {
      seg(cx - 6, 32 + bob, cx, 43 + bob, 1.8, 1.8, IRON, { t: TX.metal });
      seg(cx, 43 + bob, cx + 1, 45 + bob, 1.6, 0.4, IRON, { k: 0.3 });
      line(cx - 6.6, 33 + bob, cx - 1, 43 + bob, "#e8f2ff", 1);
    });
    part(() => {
      seg(24, 37 + bob, 34, 43 + bob, 4, 3, INDIGO, { t: TX.cloth });
      seg(34, 43 + bob, cx - 4, 37 + bob, 2.8, 2.6, SKIN, { t: TX.skin });
      line(32.6, 45 + bob, 35.4, 41 + bob, "#dfe6f4", 2);
    });
    part(() => {
      ell(cx - 3, 37 + bob, 3, 3, SKIN);
      for (let i = 0; i < 3; i++) line(cx - 2.4, 35.6 + bob + i * 1.3, cx - 0.4, 36.2 + bob + i * 1.3, "#8a4a30", 1);
    });
    const up = [6, 8, 10, 11, 11, 10, 8, 4, 0, 0, 1, 2, 3, 4, 5, 5][k];
    const tx = cx - 7, ty = 29 + bob;
    const hxm = tx + 1 + up * 0.25, hym = ty - up * 1.3;
    const hand = [cx - 14 - up * 0.1, ty + 3 - up * 0.9];
    part(() => seg(hand[0], hand[1], hxm, hym, 1.5, 1.5, WD, { t: TX.wood }));
    part(() => {
      const a = up * 0.07;
      ell(hxm, hym, 4.2, 6, IRON, { a: a, t: TX.metal });
      line(hxm - 3, hym + 2, hxm + 3, hym - 1, "#545f80", 2);
      line(hxm - 3, hym + 3, hxm + 3, hym, "#c4d4ea", 1);
      dot(hxm - 1.6, hym - 3, "#f4faff", 3, 2);
    });
    part(() => {
      seg(17, 37 + bob, hand[0] - 7, hand[1] + 7, 4, 3, INDIGO, { t: TX.cloth });
      seg(hand[0] - 7, hand[1] + 7, hand[0], hand[1], 2.8, 2.6, SKIN, { t: TX.skin });
    });
    part(() => {
      ell(hand[0], hand[1], 3, 3, SKIN);
      for (let i = 0; i < 3; i++) line(hand[0] - 0.4, hand[1] - 1.6 + i * 1.3, hand[0] + 2, hand[1] - 1 + i * 1.3, "#8a4a30", 1);
    });
    if (k >= 8 && k < 14) {
      const r = k - 7, ox = cx + 1, oy = 44;
      if (k < 11) spark(ox, oy, 4 - (k - 8), "#ffffff", "#ffc040");
      for (let i = 0; i < 6; i++) {
        const a = -0.2 - i * 0.55, d = r * (1.2 + i % 3 * 0.5);
        const x = ox + Math.cos(a) * d * 1.3, y = oy + Math.sin(a) * d + r * r * 0.18;
        glint(x, y, i % 2 ? "#ffe466" : "#ced0d8", 3); glint(x + 1, y, i % 2 ? "#ff8e17" : "#83869c", 2);
        glint(ox + (x - ox) * 0.7, oy + (y - oy) * 0.7, i % 2 ? "#fff6c0" : "#a8abbc", 1);
      }
    }
    stamp(rubble);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stonemason_hi;
},
function(){
const salt_farmer_hi = (() => {
  // 塩田の塩づくり職人　12fps・48コマ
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

  const SAND = ramp(["#8a5e3a", "#b0824e", "#d0a468", "#ecc888"], 18);
  const SALT = ramp(["#b0c0e0", "#d6e2f4", "#f4f8ff", "#ffffff"], 16);
  const SKIN = ramp(["#8a4a30", "#c07850", "#e8a878", "#ffd0a0"], 18);
  const SHIRT = ramp(["#123c4a", "#1e6070", "#2e8a94", "#5ab8b4"], 18);
  const PANTS = ramp(["#1c2450", "#2c3a78", "#40569e"], 14);
  const HAT = ramp(["#7a5420", "#ac7c2c", "#d8a844", "#f4cf6a", "#ffe99a"], 20);
  const WD = ramp(["#4a200e", "#7a3a16", "#ac5c22", "#d8883a", "#f8ba66"], 18);
  const K0 = "#251728";
  const ground = bake(() => {
    part(() => {
      poly([[8, 52], [64, 52], [69, 67], [3, 67]], (x, y, X, Y) => {
        let v = 0.8 - (y - 52) / 30 + nz(X * 0.09, Y * 0.2) * 0.12;
        const s = spk(X, Y);
        if (s > 0.85) v += 0.14; else if (s < -0.8) v -= 0.18;
        return pick(SAND, v, X, Y);
      });
    });
    for (let r = 0; r < 3; r++) {
      const y = 55 + r * 4;
      for (let x = 9 - r; x < 45; x += 0.45) {
        if ((Math.floor(x) + r * 3) % 11 === 10) continue;
        const h = nz(x * 1.3, r * 9);
        dot(x, y + 1.3, "#8a5e3a", 1, 1);
        dot(x, y + 0.6, "#b0c0e0", 1, 2);
        dot(x, y - 0.1 - (h > 0.3 ? 0.4 : 0), "#f4f8ff", 1, 2);
        if (h > 0.5) dot(x, y - 0.9, "#ffffff", 1, 1);
      }
    }
  });
  function scene(f) {
    const ph = f * TAU / N;
    const pull = 0.5 - 0.5 * Math.cos(ph * 2);
    stamp(ground);
    const hm = 18 + Math.sin(ph) * 1.5;
    part(() => {
      ell(55.5, 63, 11.5, 2.6, (x, y) => y > 62 ? (x < 55 ? "#d6e2f4" : "#b0c0e0") : 0);
      poly([[44, 63], [47, 60], [50, 55], [55, 63 - hm], [58, 63 - hm], [62, 55], [64.6, 59.4], [67, 63]], (x, y, X, Y) => {
        let v = 0.92 - (x - 44) / 30 + nz(X * 0.28, Y * 0.28) * 0.16;
        const s = spk(X >> 1, Y >> 1);
        if (s > 0.86) v += 0.25; else if (s < -0.88) v -= 0.2;
        if (x > 56.5 + (y - 46) * 0.2) v -= 0.16;
        return pick(SALT, v, X, Y);
      });
    }, "#56648c");
    const hx = 25 - Math.round(pull * 2), bob = Math.round(pull * 2);
    part(() => {
      seg(hx - 3, 43, hx - 10, 60, 4, 3, PANTS, { t: TX.cloth });
      seg(hx + 3, 43, hx + 7, 60, 4, 3, PANTS, { t: TX.cloth });
      ell(hx - 9, 62, 4.4, 2.2, SKIN); ell(hx + 9, 62, 4.4, 2.2, SKIN);
      for (const x of [hx - 9, hx + 9]) for (let i = 0; i < 3; i++) line(x + 1 + i, 62.6, x + 1.4 + i, 63.6, "#8a4a30", 1);
    });
    part(() => {
      poly([[hx - 8, 27 + bob], [hx + 6, 27 + bob], [hx + 8, 45], [hx - 8, 45]], SHIRT, { t: TX.cloth, b: 5 });
      rect(hx - 8, 42, 17, 3, HAT, { t: TX.cloth });
      line(hx - 2.4, 28 + bob, hx + 3, 36 + bob, "#dfe6f4", 3);
      line(hx - 4.4, 28 + bob, hx + 1, 36 + bob, "#5ab8b4", 1);
      line(hx - 5, 33 + bob, hx - 4, 40, "#123c4a", 1);
    });
    const hy = 21 + bob;
    part(() => ell(hx + 1, hy, 8, 8.4, SKIN, { t: TX.skin }));
    for (const ex of [hx + 3, hx + 7]) { ell(ex, hy + 1.6, 0.8, 1.2, K0); dot(ex - 0.3, hy + 1.1, "#ffffff", 1, 1); }
    ell(hx + 0.8, hy + 4.2, 1.4, 0.8, "#ff8a78");
    line(hx + 3, hy + 5, hx + 4.4, hy + 5.8, "#7a2a22", 2); line(hx + 4.4, hy + 5.8, hx + 6.4, hy + 5, "#7a2a22", 2);
    part(() => {
      poly([[hx - 17, hy - 3], [hx - 6, hy - 10], [hx + 1, hy - 13], [hx + 8, hy - 10], [hx + 19, hy - 3], [hx + 10, hy - 4], [hx + 1, hy - 3], [hx - 8, hy - 4]], (x, y, X, Y) => {
        const s = (x - hx - 1) / (y - hy + 14.5);
        let v = 0.8 - (x - hx + 17) / 80;
        const rib = ((s * 3.4) % 1 + 1) % 1;
        if (rib < 0.22) v -= 0.24; else if (rib < 0.45) v += 0.12;
        const ringY = y - hy + 14.5 + Math.abs(x - hx - 1) * -0.14;
        if ((ringY % 2.2 + 2.2) % 2.2 < 0.55) v -= 0.1;
        return pick(HAT, v, X, Y);
      });
      line(hx - 15, hy - 3, hx - 8, hy - 4, "#7a5420", 2);
      line(hx - 8, hy - 4, hx + 10, hy - 4, "#7a5420", 2);
      line(hx + 10, hy - 4, hx + 17, hy - 3, "#7a5420", 2);
      ell(hx + 1, hy - 12.6, 1.4, 1, HAT, { k: 0.1 });
    }, "#3a2408");
    line(hx - 5, hy - 2, hx - 1, hy + 7.4, "#a3242a", 1);
    const tip = 30 + Math.round((1 - pull) * 13), ry = 58;
    const grip = [hx + 9 + Math.round((1 - pull) * 3), 40 + bob];
    part(() => seg(grip[0] - 8, grip[1] - 7, tip, ry - 3, 1.5, 1.5, WD, { t: TX.wood }));
    part(() => {
      rect(tip - 5, ry - 4, 11, 4, WD, { t: TX.wood });
      for (let i = -4; i <= 4; i += 4) rect(tip + i - 1, ry, 2, 4, WD, { g: 1.4 });
      for (let i = -4; i <= 4; i += 4) dot(tip + i - 0.5, ry - 2, "#4a200e", 2, 2);
    });
    part(() => {
      const w = 4 + pull * 2;
      ell(tip - 6, ry + 4, w, 2.4, SALT, { t: TX.grain, k: 0.08 });
      for (let i = 0; i < 10; i++) dot(tip - 6 + Math.cos(i * 2.4) * w * 0.8, ry + 3.6 + Math.sin(i * 2.4) * 1.4, i % 3 ? "#ffffff" : "#b0c0e0", 2, 2);
    }, "#56648c");
    part(() => {
      seg(hx - 6, 33 + bob, grip[0] - 7, grip[1] + 3, 3, 2.6, SHIRT, { t: TX.cloth });
      seg(grip[0] - 7, grip[1] + 3, grip[0] - 3, grip[1] - 3, 2.6, 2.4, SKIN, { t: TX.skin });
      seg(hx + 4, 34 + bob, grip[0] + 2, grip[1] + 1, 2.8, 2.2, SKIN, { t: TX.skin });
      ell(hx + 4.6, 34 + bob, 3, 3, SHIRT);
    });
    part(() => {
      ell(grip[0] - 3, grip[1] - 3, 2.6, 2.6, SKIN); ell(grip[0] + 2, grip[1] + 2, 2.6, 2.6, SKIN);
      for (const [x, y] of [[grip[0] - 3, grip[1] - 3], [grip[0] + 2, grip[1] + 2]]) for (let i = -1; i <= 1; i++) line(x + i * 0.9, y - 0.4, x + i * 0.9 - 0.8, y + 1.2, "#8a4a30", 1);
    });
    for (let i = 0; i < 3; i++) glint(55 + i * 2 - 1, 42 + ((f + i * 4) % 12) * 0.8, "#ffffff", 2);
    for (let i = 0; i < 4; i++) glint(54.4 + i * 1.3, 43 + ((f + i * 3 + 6) % 12) * 0.75, "#d6e2f4", 1);
    [[52, 55], [60, 58], [56, 51], [18, 55], [32, 63]].forEach((p, i) => {
      const t = (f + i * 9) % 24;
      if (t < 6) spark(p[0], p[1], [1, 2, 2, 1, 1, 0][t], "#ffffff", "#9fe0ff");
    });
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return salt_farmer_hi;
},
function(){
const kamishibai_man_hi = (() => {
  // 自転車の紙芝居屋　12fps・48コマ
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

  const WD = ramp(["#4a200e", "#7a3a16", "#ac5c22", "#d8883a", "#f8ba66"], 20);
  const COAT = ramp(["#2c2a20", "#4a4a30", "#6c7044", "#96985c"], 18);
  const CAP = ramp(["#4a2a1a", "#70442a", "#98643a", "#c08c54"], 16);
  const SKIN = ramp(["#8a4a30", "#c07850", "#e8a878", "#ffd0a0"], 18);
  const METAL = ramp(["#333a54", "#545f80", "#8893b6", "#daeaff"], 16);
  const LEG = ramp(["#2a2038", "#40304e", "#5a4868"], 14);
  const ROOF = ramp(["#7a1a1a", "#a3242a", "#d0383a", "#ec5c4c"], 16);
  const SHOE = ramp(["#24121a", "#3a2028", "#6a4448"], 10);
  const K0 = "#251728";
  // 絵札 30x20：n で絵柄を切替
  function picture(n, u, v) {
    if (n === 0) {
      const sun = Math.hypot(u - 22, v - 5.5);
      if (sun < 3.6) return sun < 2 ? "#fff6a0" : "#ffdf3a";
      const mt = 19 - Math.max(0, 12 - Math.abs(u - 10) * 1.05);
      if (v > mt && v < 17) {
        if (v < 11.5 + Math.sin(u * 2.4) * 0.8) return u < 10 ? "#ffffff" : "#d0e4f4";
        return u < 10 ? "#3aa060" : "#24704a";
      }
      if (v >= 16.5) return (v + Math.sin(u * 0.9)) % 2 < 0.6 ? "#8ad45c" : "#62b450";
      if (Math.hypot((u - 5) * 0.6, v - 4) < 1.7 || Math.hypot((u - 8) * 0.6, v - 4.6) < 1.5) return "#ffffff";
      return v < 6 ? "#62b8ee" : v < 11 ? "#7accf4" : "#a8e0f8";
    }
    if (n === 1) {
      const d = (u - 15) * (u - 15) / 68 + (v - 11) * (v - 11) / 52;
      if (d < 1) {
        const e = Math.min(Math.hypot(u - 12, v - 9), Math.hypot(u - 18, v - 9));
        if (e < 1) return "#251728";
        if (e < 2.2) return "#ffffff";
        if (v > 12.4 && v < 16 && Math.abs(u - 15) < 4.4 - (v - 12.4) * 0.5) return (u + 30) % 2 < 0.4 || v < 13.2 ? "#fffaf2" : "#7a1020";
        return d > 0.72 && u > 15 ? "#b82028" : Math.hypot(u - 11, v - 6) < 1.6 ? "#ff7a68" : "#e83a34";
      }
      const horn = Math.min(Math.abs(u - 9.5 - (v - 3) * 0.4), Math.abs(u - 20.5 + (v - 3) * 0.4));
      if (horn < 1.3 && v > 0.8 && v < 6) return "#ffdf3a";
      return (u + v) % 8 < 4 ? "#3a2a70" : "#4c3a8e";
    }
    const r = Math.hypot(u - 15, v - 12), a = Math.atan2(v - 12, u - 15);
    if (r < 6) {
      if (v >= 12 && Math.abs(u - 15) > 0.5) return r > 4.8 ? "#e8c890" : "#fff0cc";
      if (v < 12) {
        if (Math.hypot(Math.abs(u - 15) - 2, v - 10.4) < 0.8) return "#251728";
        return r > 4.8 ? "#e8608c" : "#ff8ab0";
      }
      return "#e8c890";
    }
    if (Math.abs(u - 15) < 1.4 && v < 7) return u < 15 ? "#62b450" : "#2f8c50";
    if (Math.hypot((u - 18) * 0.6, v - 3) < 1.7) return "#62b450";
    if (v > 16.5) return (v + Math.sin(u * 0.8) * 0.8) % 2 < 0.7 ? "#a8d4f8" : "#5a9ae0";
    return Math.floor(a * 4) % 2 ? "#ffb030" : "#ffe070";
  }
  function wheel(cx, cy, r, rot) {
    part(() => {
      scan(cx - r, cy - r, cx + r, cy + r, (x, y, X, Y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 0.3 || d < r - 2.8) return 0;
        const l = (-(x - cx) * 0.5 - (y - cy) * 0.6) / r;
        if (d > r - 1.3) return pick(METAL, 0.1 + l * 0.16 + (((Math.atan2(y - cy, x - cx) + rot) * 14 % 2 + 2) % 2 < 1 ? 0.08 : 0), X, Y);
        return pick(METAL, 0.62 + l * 0.4, X, Y);
      });
      for (let i = 0; i < 12; i++) {
        const a = rot + i * TAU / 12;
        line(cx, cy, cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), i % 2 ? "#545f80" : "#8893b6", i % 2 ? 1 : 2);
      }
      ell(cx, cy, 2.2, 2.2, METAL);
      dot(cx - 0.6, cy - 0.6, "#f4faff", 2, 2);
    });
  }
  const box0 = bake(() => part(() => {
    const fx = 33, fy = 16;
    rect(fx, fy, 36, 26, (x, y, X, Y) => {
      const flow = y + nz(X * 0.05, Y * 0.12) * 1.4;
      let v = 0.68 - (y - fy) / 70 + nz(X * 0.08, Y * 0.6) * 0.06;
      if ((flow % 2.8 + 2.8) % 2.8 < 0.5) v -= 0.17;
      if (x < fx + 0.8 || y < fy + 0.8) v += 0.2;
      if (x > fx + 34 || y > fy + 24.4) v -= 0.2;
      return pick(WD, v, X, Y);
    });
    poly([[fx - 1, fy], [fx + 6, fy - 6], [fx + 30, fy - 6], [fx + 36, fy]], ROOF, { g: 1.2 });
    for (let x = fx + 3; x < fx + 33; x += 3.4) line(x + 2, fy - 5.4, x, fy - 0.6, "#7a1a1a", 1);
    line(fx + 6, fy - 6, fx + 30, fy - 6, "#ff9080", 2);
    for (const x of [fx + 1, fx + 34]) for (const y of [fy + 1, fy + 24]) { dot(x, y, "#8a5412", 3, 3); dot(x - 0.3, y - 0.3, "#fff09a", 1, 1); }
  }));
  const bikeFrame = bake(() => {
    part(() => {
      const o = { t: TX.metal };
      seg(48, 58, 40, 45, 1.3, 1.3, METAL, o); seg(48, 58, 30, 61, 1.3, 1.3, METAL, o);
      seg(30, 61, 40, 45, 1.3, 1.3, METAL, o); seg(36, 45, 62, 45, 1.6, 1.6, METAL, o);
      ell(30, 61, 2, 2, METAL);
    });
    part(() => {
      rect(36, 41, 30, 4, WD, { t: TX.wood });
      for (let x = 40; x < 66; x += 7) line(x, 41, x, 44, "#4a200e", 1);
    });
  });
  function scene(f) {
    const ph = f * TAU / N;
    const n = Math.floor(f / 16), k = f % 16;
    const pull = k < 8 ? 0 : (k - 7) / 8;
    wheel(48, 58, 11, ph);
    stamp(bikeFrame);
    const fx = 33, fy = 16;
    stamp(box0);
    const next = (n + 1) % 3;
    rect(fx + 3, fy + 3, 30, 20, (x, y) => picture(next, x - fx - 2.5, y - fy - 2.5));
    line(fx + 2, fy + 2, fx + 33, fy + 2, "#3f1c12", 3); line(fx + 2, fy + 23, fx + 33, fy + 23, "#f8ba66", 2);
    const sx = Math.round(pull * pull * 24);
    const cardX = fx + 3 - sx;
    part(() => {
      rect(cardX, fy + 3, 30, 20, (x, y) => (x < cardX + 0.3 || x > cardX + 28.6 || y < fy + 3.3 || y > fy + 21.6) ? "#fff0cc" : picture(n, x - cardX + 0.5, y - fy - 2.5));
    }, "#fff0cc");
    // 語り手
    const hy = 24 + (k < 3 ? 1 : 0);
    part(() => {
      seg(13, 49, 11, 66, 3.6, 3, LEG, { t: TX.cloth });
      seg(20, 49, 23, 66, 3.6, 3, LEG, { t: TX.cloth });
      ell(12, 68, 4.4, 2.2, SHOE); ell(25, 68, 4.4, 2.2, SHOE);
    });
    part(() => {
      poly([[10, 33], [23, 33], [26, 52], [8, 52]], COAT, { t: TX.cloth, b: 5 });
      poly([[14, 33], [20, 33], [17, 40]], "#fffaf2");
      poly([[16, 34], [18, 34], [19, 40], [17, 42], [15, 40]], "#c12d28");
      line(16.6, 35, 16, 39.6, "#ff6a58", 1);
      line(13.4, 33.4, 16.6, 42.6, "#96985c", 2); line(20.6, 33.4, 17.4, 42.6, "#2c2a20", 2);
      for (const y of [45, 49]) { ell(17, y, 0.8, 0.8, "#ffcb3d"); dot(16.7, y - 0.3, "#fff6c0", 1, 1); }
      line(10.6, 45, 14, 45.6, "#2c2a20", 1); line(20, 45.6, 24, 45, "#2c2a20", 1);
    });
    part(() => ell(17, hy, 8.4, 8.8, SKIN, { t: TX.skin }));
    part(() => {
      const tweed = (u, w) => (((u >> 1) + (w >> 1)) & 1 ? 0.09 : -0.07) + nz(u * 0.3, w * 0.3) * 0.06;
      ell(16, hy - 6, 10, 5, CAP, { t: tweed });
      poly([[19, hy - 6], [31, hy - 4], [28, hy - 2], [20, hy - 3]], CAP, { b: 2 });
      line(12, hy - 10, 16, hy - 3, "#4a2a1a", 1);
      line(8, hy - 5, 24, hy - 4, "#4a2a1a", 2);
      ell(16, hy - 10.6, 1.2, 0.7, CAP);
    });
    part(() => ell(9, hy + 1, 2, 3, SHOE, { t: TX.fur }));
    for (const ex of [19, 24]) { ell(ex - 0.2, hy + 0.6, 0.85, 1.1, K0); dot(ex - 0.6, hy + 0.1, "#ffffff", 1, 1); }
    line(17.6, hy - 1.4, 20, hy - 1.6, "#4a2a1a", 1); line(22.8, hy - 1.6, 25, hy - 1.2, "#4a2a1a", 1);
    line(19.6, hy + 2.8, 21.4, hy + 3, "#c07850", 1);
    part(() => ell(21, hy + 5, 2.4, k % 4 < 2 ? 2 : 1, "#7a1a20"));
    if (k % 4 < 2) ell(21, hy + 5.8, 1.3, 0.8, "#e8605a");
    ell(15.4, hy + 3, 1.4, 0.9, "#ff8a78");
    // 拍子木
    const gap = [6, 7, 5, 0, 0, 2, 4, 6, 7, 7, 7, 7, 7, 7, 7, 7][k];
    const cy = 42;
    part(() => {
      seg(11, 36, 9, 45, 3, 2.6, COAT, { t: TX.cloth }); seg(9, 45, 17 - gap, cy + 2, 2.6, 2.2, COAT, { t: TX.cloth });
      seg(22, 36, 27, 45, 3, 2.6, COAT, { t: TX.cloth }); seg(27, 45, 21 + gap, cy + 2, 2.6, 2.2, COAT, { t: TX.cloth });
    });
    for (const s of [-1, 1]) {
      const x = 19 + s * (2 + gap);
      part(() => {
        rect(x - 1, cy - 8, 3, 12, WD, { g: 1.5, t: TX.wood, a: Math.PI / 2 });
        line(x - 0.8, cy - 8, x + 1, cy - 8, "#fbd488", 1);
      });
      part(() => {
        ell(x, cy + 2, 2.6, 2.6, SKIN);
        for (let i = 0; i < 3; i++) line(x - 1.6, cy + 1 + i, x + 0.6, cy + 1.2 + i, "#8a4a30", 1);
      });
    }
    if (k >= 3 && k < 7) {
      for (const [dx, dy] of [[-6, -11], [0, -13], [6, -11]]) spark(19 + dx, cy + dy, k < 5 ? 1 : 0, "#ffe466");
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kamishibai_man_hi;
}
]);
