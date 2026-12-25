window.pixelBatch("4801-hi",[
function(){
const gulab_jamun_hi = (() => {
  // グラブジャムン　12fps・48コマ
  const D = 68, N = 48;
  const size = 164, Z = size / D, W0 = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const HX = {};
  function hx(h) {
    let c = HX[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HX[h] = pack(n >> 16, n >> 8, n); }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗→明の色列から多段階の階調を作る
  function mat(list, tex, bias) {
    const src = list.split(" ").map(s => hx("#" + s)), n = 20, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex: tex || null, bias: bias || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    if (typeof m === "function") m = m(lx, ly, v, x, y);
    if (!m) return 0;
    if (typeof m === "number") return m;
    if (typeof m === "string") return hx(m);
    v += m.bias + (m.tex ? m.tex(lx, ly, x, y) : 0);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return m.r[k < 0 ? 0 : k > 19 ? 19 : k];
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
  // 質感（局所座標に貼るので、部品と一緒に動く）
  const tNoise = (s, a) => (x, y) => (vn(x * s, y * s) * 0.65 + vn(x * s * 2.3 + 5, y * s * 2.3 + 9) * 0.35 - 0.5) * a;
  const tStreak = (sx, sy, a) => (x, y) => (vn(x * sx, y * sy) - 0.5) * a;
  const tSpeck = (a, p) => (x, y) => { const h = h2(Math.floor(x * Z), Math.floor(y * Z)); return h > 1 - p ? a : h < p ? -a : 0; };
  const tWeave = a => (x, y) => {
    const X = Math.floor(x * Z), Y = Math.floor(y * Z);
    return (((X >> 1) + (Y >> 1)) & 1 ? a : -a) + (Y % 4 === 0 ? -a * 0.6 : 0);
  };
  const tWood = (f, a) => (x, y) => {
    const w = y * f + vn(x * 0.12, y * 0.3) * 5 + Math.sin(x * 0.17) * 0.9, s = w - Math.floor(w);
    return (s < 0.16 ? -a : s < 0.3 ? a * 0.5 : 0) + (vn(x * 0.5, y * 2) - 0.5) * a * 0.7;
  };
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  // 描画先（レイヤー）
  function mkL() { return { d: new Uint32Array(W0), x0: size, y0: size, x1: -1, y1: -1 }; }
  const MAIN = mkL(), pool = [];
  let cur = MAIN, depth = 0, atopOn = false;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function home() { xf(0, 0, 0, 0, 0); }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((e + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((b + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((f + 0.5) * Z) + 1);
    const L = cur, d = L.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (atopOn && !d[i]) continue;
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // すでに描いた所の上だけに塗る
  function atop(fn) { const p = atopOn; atopOn = true; fn(); atopOn = p; }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      return q >= 1 ? 0 : col(m, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function ring(cx, cy, rx, ry, t, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const p = (lx - cx) / (rx - t), r = (ly - cy) / (ry - t);
      if (p * p + r * r < 1) return 0;
      const e = Math.sqrt(q), inner = 1 - t / Math.min(rx, ry), s = cl((e - inner) / (1 - inner) * 2 - 1, -1, 1);
      return col(m, lt(nx / e * s * 0.8, ny / e * s * 0.8, Math.sqrt(1 - s * s * 0.6)), lx, ly, x, y);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, q = (px * px + py * py) / (r * r);
      return q > 1 ? 0 : col(m, lt(px / r, py / r, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  // なめらかな曲線の点列
  function smooth(p, k) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w) { const r = (w || 0.55) / 2; seg(x0, y0, x1, y1, r, r, c); }
  function strip(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, r) { ell(x, y, r || 0.45, r || 0.45, typeof c === "string" ? hx(c) : c); }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
      const n = cl((lx - x + 0.5) / w * 2 - 1, -1, 1);
      return col(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)), lx, ly, X, Y);
    });
  }
  // 角丸の面取り箱
  function box(x, y, w, h, rad, m, bev, base) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, b = bev === undefined ? 1.6 : bev;
    const B = base === undefined ? 0.64 : base;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - hw + rad, qy = Math.abs(py) - hh + rad;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let v = B - 0.13 * px / hw - 0.15 * py / hh;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * (px < 0 ? -1 : 1); ny = oy / len * (py < 0 ? -1 : 1); }
        else if (qx > qy) nx = px < 0 ? -1 : 1; else ny = py < 0 ? -1 : 1;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / b * 0.6);
      }
      return col(m, v, lx, ly, X, Y);
    });
  }
  // 多角形（左上が明るい面＋ふちの面取り）
  function poly(p, m, bev, vfn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + 1) % n];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * r[1] - r[0] * q[1];
    }
    const w = e - a || 1, h = f - b || 1, sg = area > 0 ? 1 : -1;
    const ed = p.map((q, i) => {
      const r = p[(i + 1) % n], ux = r[0] - q[0], uy = r[1] - q[1], l = Math.hypot(ux, uy) || 1;
      return [q[0], q[1], ux, uy, l * l, sg * uy / l, -sg * ux / l];
    });
    const B = bev === undefined ? 1.4 : bev;
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      let v = vfn ? vfn(lx, ly) : 0.64 - 0.22 * ((lx - a) / w - 0.5) - 0.26 * ((ly - b) / h - 0.5);
      if (B > 0) {
        let best = B * B, k = null;
        for (let i = 0; i < n; i++) {
          const s = ed[i], t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4], 0, 1);
          const dx = lx - s[0] - t * s[2], dy = ly - s[1] - t * s[3], d = dx * dx + dy * dy;
          if (d < best) { best = d; k = s; }
        }
        if (k) v += (-0.45 * k[5] - 0.6 * k[6]) * 0.36 * (1 - Math.sqrt(best) / B * 0.55);
      }
      return col(m, v, lx, ly, x, y);
    });
  }
  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.18, 26 + ((c >> 16) & 255) * 0.24); }
  // src を dst に重ねる。edge があれば境目に線を入れる
  function merge(dst, src, ox, oy, edge) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    const xa = Math.max(1, src.x0 + ox - 1), xb = Math.min(size - 2, src.x1 + ox + 1);
    const ya = Math.max(1, src.y0 + oy - 1), yb = Math.min(size - 2, src.y1 + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = (y - oy) * size + x - ox;
        if (s[j]) d[i] = s[j];
        else if (edge !== 0 && d[i] && (s[j - 1] || s[j + 1] || s[j - size] || s[j + size])) d[i] = edge ? hx(edge) : ink(d[i]);
      }
    }
    if (xa < dst.x0) dst.x0 = xa; if (xb > dst.x1) dst.x1 = xb; if (ya < dst.y0) dst.y0 = ya; if (yb > dst.y1) dst.y1 = yb;
  }
  function layer(fn, edge) {
    const base = cur, L = pool[depth] || (pool[depth] = mkL()), was = atopOn;
    wipe(L); cur = L; depth++; atopOn = false;
    fn();
    depth--; cur = base; atopOn = was;
    merge(base, L, 0, 0, edge);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) { const L = mkL(), base = cur; cur = L; home(); fn(); cur = base; return L; }
  function stamp(L, dx, dy, edge) { merge(cur, L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }
  // 一度描いた部品を回転・移動して重ねる
  function spin(L, a, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const s = [CA, SA, OX, OY, TX, TY];
    xf(a, ox, oy, tx, ty);
    shape(L.x0 / Z - 0.5, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5, (L.y1 + 1) / Z - 0.5,
      (lx, ly) => L.d[Math.floor((ly + 0.5) * Z) * size + Math.floor((lx + 0.5) * Z)]);
    [CA, SA, OX, OY, TX, TY] = s;
  }
  // 輪郭線のあとに描く効果（湯気・光・粒）
  function fx(fn) { post.push([fn, CA, SA, OX, OY, TX, TY]); }
  function glint(x, y, c, r) { fx(() => ell(x, y, r || 0.5, r || 0.5, hx(c))); }
  function sparkle(x, y, r, c, c2) {
    fx(() => {
      const k = r * 1.15 + 0.6;
      poly([[x - k, y], [x - 0.3, y - 0.3], [x, y - k], [x + 0.3, y - 0.3], [x + k, y], [x + 0.3, y + 0.3], [x, y + k], [x - 0.3, y + 0.3]], hx(c), 0);
      ell(x, y, 0.6, 0.6, hx(c2 || c));
    });
  }
  function begin() { wipe(MAIN); cur = MAIN; depth = 0; atopOn = false; post.length = 0; home(); }
  const OUT = mkL();
  function end() {
    const s = MAIN.d, o = OUT.d;
    o.set(s);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (s[i]) continue;
        const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
        if (n) o[i] = ink(n);
      }
    }
    cur = OUT;
    for (const p of post) {
      CA = p[1]; SA = p[2]; OX = p[3]; OY = p[4]; TX = p[5]; TY = p[6];
      p[0]();
    }
    data.set(o);
    ctx.putImageData(img, 0, 0);
  }

  // ここから絵の本体
  const SILVER = mat("232640 3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff", tStreak(0.12, 1.6, 0.16));
  const DOUGH = mat("1e0806 35130f 571f12 7d3014 a8481a c9651f e58d38", (x, y) => tNoise(0.85, 0.3)(x, y) + tSpeck(0.09, 0.1)(x, y));
  const SYRUP = mat("5a2a08 9a4a10 c96d14 ee9a22 ffc247 ffe390", tNoise(0.35, 0.12));
  const PIS = mat("144a35 1f7040 35994a 62c255 a8e57a e4ffb8");

  const bowl = bake(() => {
    poly([[24, 54], [44, 54], [46, 57], [49, 60], [47, 61], [21, 61], [19, 60], [22, 57]], SILVER, 1.6, x => 0.72 - Math.abs(x - 30) / 34);
    line(21, 59.3, 47, 59.3, "#3c4260", 0.45);
    poly([[6.5, 36], [61.5, 36], [60, 43], [55, 49.5], [47, 54.5], [38, 56], [30, 56], [21, 54.5], [13, 49.5], [8, 43]], SILVER, 2,
      (x, y) => 0.55 + 0.34 * Math.exp(-((x - 19) ** 2) / 45) + 0.14 * Math.exp(-((x - 51) ** 2) / 14) - (x - 34) / 90 - (y - 42) / 55);
    // 打ち出し模様の帯
    strip(smooth([[10, 45], [20, 49.5], [34, 51], [48, 49.5], [58, 45]], 6), "#3c4260", 0.5);
    strip(smooth([[10, 46], [20, 50.5], [34, 52], [48, 50.5], [58, 46]], 6), "#e9eef6", 0.4);
    for (let k = 0; k < 9; k++) {
      const x = 14 + k * 5, y = 45.6 + 1.9 * Math.sin((k + 0.5) / 10 * Math.PI) * 1.4;
      ell(x, y, 1.5, 1.2, "#646d8c");
      ell(x - 0.2, y - 0.3, 1.1, 0.8, SILVER);
    }
    ell(34, 36, 28.6, 10, SILVER);
    ell(34, 36.2, 25.8, 7.9, "#3c4260");
    ell(34, 36.6, 25.4, 7.4, SYRUP);
  });

  const BALLS = [[22, 28, 9, 0], [46, 28, 9, 1], [34, 24, 9, 2], [17, 36, 8.5, 3], [51, 36, 8.5, 4], [34, 36, 10, 5]];
  const balls = BALLS.map(([x, y, r, k]) => bake(() => {
    ell(x, y, r, r - 0.3, DOUGH);
    // 蜜の照り返しと緑の砕き実
    atop(() => {
      strip([[x - r * 0.55, y + r * 0.62], [x, y + r * 0.8], [x + r * 0.55, y + r * 0.6]], "#c9651f", 0.6);
    });
    const bits = [[1.2, -6.4, 1.5, 1], [3.6, -4.4, 1, 0.8], [-0.8, -4.2, 0.9, 0.7], [5.2, -1.4, 0.6, 0.6], [2, -2.2, 0.5, 0.5]];
    for (const [dx, dy, a, b] of bits) {
      const ox = ((k * 7) % 5 - 2) * 0.5;
      poly([[x + dx + ox - a, y + dy], [x + dx + ox, y + dy - b], [x + dx + ox + a, y + dy + 0.2], [x + dx + ox - 0.1, y + dy + b]], PIS, 0.5);
    }
  }));

  const rim = bake(() => {
    ring(34, 36, 28.8, 10.6, 3, (lx, ly) => ly > 36 ? SILVER : 0);
  });

  function scene(f, ph) {
    stamp(bowl);
    BALLS.forEach(([x, y, r, k], i) => {
      const bob = Math.sin(ph * 2 + k * 1.9) * 0.8;
      stamp(balls[i], 0, bob, "#1e0806");
      const gl = Math.sin(ph + k) * 1.3;
      // 艶の光
      seg(x - r * 0.52 + gl * 0.6, y - r * 0.2 + bob, x - r * 0.18 + gl * 0.6, y - r * 0.6 + bob, 0.95, 0.75, "#f7b45a");
      ell(x - r * 0.34 + gl * 0.6, y - r * 0.47 + bob, 0.75, 0.6, "#fff0c8");
      dot(x - r * 0.62 + gl * 0.6, y + bob, "#f7b45a", 0.4);
    });
    // 手前の揺れる蜜
    layer(() => {
      poly([[9, 38], [15, 40], [24, 42], [34, 43], [44, 42], [53, 40], [59, 38], [55, 43], [45, 45.6], [34, 46.4], [23, 45.6], [13, 43]],
        (x, y) => {
          const w = 41 + Math.sin(x * 0.35 + ph * 2) * 1.2 - ((x - 34) / 13) ** 2;
          if (y < w - 0.9) return 0;
          if (y < w - 0.3) return "#fff0c8";
          if (y > w + 1.6 && y < w + 2.1 && Math.sin(x * 0.7 - ph * 2) > 0.3) return "#ffc247";
          return SYRUP;
        }, 1);
    }, "#9a4a10");
    stamp(rim);
    if (f % 24 < 8) sparkle(13, 41.5, f % 24 < 4 ? 2 : 1, "#ffffff");
    sparkle(56, 19, (f >> 3) % 3, "#ffd84e", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return gulab_jamun_hi;
},
function(){
const pygmy_marmoset_hi = (() => {
  // ピグミーマーモセット　12fps・48コマ
  const D = 68, N = 48;
  const size = 164, Z = size / D, W0 = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const HX = {};
  function hx(h) {
    let c = HX[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HX[h] = pack(n >> 16, n >> 8, n); }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗→明の色列から多段階の階調を作る
  function mat(list, tex, bias) {
    const src = list.split(" ").map(s => hx("#" + s)), n = 20, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex: tex || null, bias: bias || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    if (typeof m === "function") m = m(lx, ly, v, x, y);
    if (!m) return 0;
    if (typeof m === "number") return m;
    if (typeof m === "string") return hx(m);
    v += m.bias + (m.tex ? m.tex(lx, ly, x, y) : 0);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return m.r[k < 0 ? 0 : k > 19 ? 19 : k];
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
  // 質感（局所座標に貼るので、部品と一緒に動く）
  const tNoise = (s, a) => (x, y) => (vn(x * s, y * s) * 0.65 + vn(x * s * 2.3 + 5, y * s * 2.3 + 9) * 0.35 - 0.5) * a;
  const tStreak = (sx, sy, a) => (x, y) => (vn(x * sx, y * sy) - 0.5) * a;
  const tSpeck = (a, p) => (x, y) => { const h = h2(Math.floor(x * Z), Math.floor(y * Z)); return h > 1 - p ? a : h < p ? -a : 0; };
  const tWeave = a => (x, y) => {
    const X = Math.floor(x * Z), Y = Math.floor(y * Z);
    return (((X >> 1) + (Y >> 1)) & 1 ? a : -a) + (Y % 4 === 0 ? -a * 0.6 : 0);
  };
  const tWood = (f, a) => (x, y) => {
    const w = y * f + vn(x * 0.12, y * 0.3) * 5 + Math.sin(x * 0.17) * 0.9, s = w - Math.floor(w);
    return (s < 0.16 ? -a : s < 0.3 ? a * 0.5 : 0) + (vn(x * 0.5, y * 2) - 0.5) * a * 0.7;
  };
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  // 描画先（レイヤー）
  function mkL() { return { d: new Uint32Array(W0), x0: size, y0: size, x1: -1, y1: -1 }; }
  const MAIN = mkL(), pool = [];
  let cur = MAIN, depth = 0, atopOn = false;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function home() { xf(0, 0, 0, 0, 0); }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((e + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((b + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((f + 0.5) * Z) + 1);
    const L = cur, d = L.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (atopOn && !d[i]) continue;
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // すでに描いた所の上だけに塗る
  function atop(fn) { const p = atopOn; atopOn = true; fn(); atopOn = p; }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      return q >= 1 ? 0 : col(m, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function ring(cx, cy, rx, ry, t, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const p = (lx - cx) / (rx - t), r = (ly - cy) / (ry - t);
      if (p * p + r * r < 1) return 0;
      const e = Math.sqrt(q), inner = 1 - t / Math.min(rx, ry), s = cl((e - inner) / (1 - inner) * 2 - 1, -1, 1);
      return col(m, lt(nx / e * s * 0.8, ny / e * s * 0.8, Math.sqrt(1 - s * s * 0.6)), lx, ly, x, y);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, q = (px * px + py * py) / (r * r);
      return q > 1 ? 0 : col(m, lt(px / r, py / r, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  // なめらかな曲線の点列
  function smooth(p, k) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w) { const r = (w || 0.55) / 2; seg(x0, y0, x1, y1, r, r, c); }
  function strip(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, r) { ell(x, y, r || 0.45, r || 0.45, typeof c === "string" ? hx(c) : c); }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
      const n = cl((lx - x + 0.5) / w * 2 - 1, -1, 1);
      return col(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)), lx, ly, X, Y);
    });
  }
  // 角丸の面取り箱
  function box(x, y, w, h, rad, m, bev, base) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, b = bev === undefined ? 1.6 : bev;
    const B = base === undefined ? 0.64 : base;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - hw + rad, qy = Math.abs(py) - hh + rad;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let v = B - 0.13 * px / hw - 0.15 * py / hh;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * (px < 0 ? -1 : 1); ny = oy / len * (py < 0 ? -1 : 1); }
        else if (qx > qy) nx = px < 0 ? -1 : 1; else ny = py < 0 ? -1 : 1;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / b * 0.6);
      }
      return col(m, v, lx, ly, X, Y);
    });
  }
  // 多角形（左上が明るい面＋ふちの面取り）
  function poly(p, m, bev, vfn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + 1) % n];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * r[1] - r[0] * q[1];
    }
    const w = e - a || 1, h = f - b || 1, sg = area > 0 ? 1 : -1;
    const ed = p.map((q, i) => {
      const r = p[(i + 1) % n], ux = r[0] - q[0], uy = r[1] - q[1], l = Math.hypot(ux, uy) || 1;
      return [q[0], q[1], ux, uy, l * l, sg * uy / l, -sg * ux / l];
    });
    const B = bev === undefined ? 1.4 : bev;
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      let v = vfn ? vfn(lx, ly) : 0.64 - 0.22 * ((lx - a) / w - 0.5) - 0.26 * ((ly - b) / h - 0.5);
      if (B > 0) {
        let best = B * B, k = null;
        for (let i = 0; i < n; i++) {
          const s = ed[i], t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4], 0, 1);
          const dx = lx - s[0] - t * s[2], dy = ly - s[1] - t * s[3], d = dx * dx + dy * dy;
          if (d < best) { best = d; k = s; }
        }
        if (k) v += (-0.45 * k[5] - 0.6 * k[6]) * 0.36 * (1 - Math.sqrt(best) / B * 0.55);
      }
      return col(m, v, lx, ly, x, y);
    });
  }
  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.18, 26 + ((c >> 16) & 255) * 0.24); }
  // src を dst に重ねる。edge があれば境目に線を入れる
  function merge(dst, src, ox, oy, edge) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    const xa = Math.max(1, src.x0 + ox - 1), xb = Math.min(size - 2, src.x1 + ox + 1);
    const ya = Math.max(1, src.y0 + oy - 1), yb = Math.min(size - 2, src.y1 + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = (y - oy) * size + x - ox;
        if (s[j]) d[i] = s[j];
        else if (edge !== 0 && d[i] && (s[j - 1] || s[j + 1] || s[j - size] || s[j + size])) d[i] = edge ? hx(edge) : ink(d[i]);
      }
    }
    if (xa < dst.x0) dst.x0 = xa; if (xb > dst.x1) dst.x1 = xb; if (ya < dst.y0) dst.y0 = ya; if (yb > dst.y1) dst.y1 = yb;
  }
  function layer(fn, edge) {
    const base = cur, L = pool[depth] || (pool[depth] = mkL()), was = atopOn;
    wipe(L); cur = L; depth++; atopOn = false;
    fn();
    depth--; cur = base; atopOn = was;
    merge(base, L, 0, 0, edge);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) { const L = mkL(), base = cur; cur = L; home(); fn(); cur = base; return L; }
  function stamp(L, dx, dy, edge) { merge(cur, L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }
  // 一度描いた部品を回転・移動して重ねる
  function spin(L, a, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const s = [CA, SA, OX, OY, TX, TY];
    xf(a, ox, oy, tx, ty);
    shape(L.x0 / Z - 0.5, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5, (L.y1 + 1) / Z - 0.5,
      (lx, ly) => L.d[Math.floor((ly + 0.5) * Z) * size + Math.floor((lx + 0.5) * Z)]);
    [CA, SA, OX, OY, TX, TY] = s;
  }
  // 輪郭線のあとに描く効果（湯気・光・粒）
  function fx(fn) { post.push([fn, CA, SA, OX, OY, TX, TY]); }
  function glint(x, y, c, r) { fx(() => ell(x, y, r || 0.5, r || 0.5, hx(c))); }
  function sparkle(x, y, r, c, c2) {
    fx(() => {
      const k = r * 1.15 + 0.6;
      poly([[x - k, y], [x - 0.3, y - 0.3], [x, y - k], [x + 0.3, y - 0.3], [x + k, y], [x + 0.3, y + 0.3], [x, y + k], [x - 0.3, y + 0.3]], hx(c), 0);
      ell(x, y, 0.6, 0.6, hx(c2 || c));
    });
  }
  function begin() { wipe(MAIN); cur = MAIN; depth = 0; atopOn = false; post.length = 0; home(); }
  const OUT = mkL();
  function end() {
    const s = MAIN.d, o = OUT.d;
    o.set(s);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (s[i]) continue;
        const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
        if (n) o[i] = ink(n);
      }
    }
    cur = OUT;
    for (const p of post) {
      CA = p[1]; SA = p[2]; OX = p[3]; OY = p[4]; TX = p[5]; TY = p[6];
      p[0]();
    }
    data.set(o);
    ctx.putImageData(img, 0, 0);
  }

  // ここから絵の本体
  const fur = (x, y) => (vn(x * 2.2, y * 0.75) - 0.5) * 0.34 + tSpeck(0.07, 0.08)(x, y);
  const FUR = mat("24120a 4a2814 7a461c a86c26 d29a3c efc56a fbe6a4", fur);
  const FUR2 = mat("24120a 4a2814 7a461c a86c26 d29a3c efc56a fbe6a4", fur, -0.14);
  const SKIN = mat("6a3430 9a5648 c77a60 eda27e ffc59e ffe2c6 fff4e4", tNoise(0.7, 0.07));
  const FACE = mat("8a5a44 c48a5a e0ae7a f3cc98 fbe0b4 fff0d4", tSpeck(0.05, 0.06));

  const finger = bake(() => {
    seg(32, 60, 32, 34, 7.6, 6.4, SKIN);
    ell(34, 58.5, 17, 5.2, SKIN);
    ell(20, 58.5, 5, 3.4, SKIN);
    // 指のしわと爪
    strip(smooth([[26.5, 49], [31, 50.4], [37, 49.6]], 5), "#c77a60", 0.6);
    strip(smooth([[27.5, 51], [31, 52], [36, 51.4]], 5), "#eda27e", 0.45);
    strip(smooth([[27, 40.5], [31, 41.4], [36.5, 40.6]], 5), "#c77a60", 0.45);
    strip(smooth([[40, 57], [44, 55.5], [49, 57]], 5), "#c77a60", 0.45);
    ell(30.6, 32.4, 3.6, 2.6, "#c77a60");
    ell(30.6, 32.2, 3.1, 2.1, mat("c77a60 ffc59e ffe2c6 fff4e4"));
  });
  const bodyL = bake(() => {
    layer(() => ell(39, 37, 10, 12, FUR));
    layer(() => ell(42, 46.5, 7.2, 6.2, FUR));
    // 胸の明るい毛
    atop(() => {
      for (let k = 0; k < 9; k++) line(33 + k * 0.4, 33 + k * 1.5, 35.4 + k * 0.4, 35 + k * 1.5, "#efc56a", 0.45);
    });
    const limb = pts => layer(() => {
      path(pts, 3.2, 2.5, FUR);
      const e = pts[pts.length - 1];
      ell(e[0] - 1, e[1], 2.8, 2.5, SKIN);
      for (const dy of [-1.4, 0.1, 1.6]) seg(e[0] - 1.5, e[1] + dy, e[0] - 4.2, e[1] + dy + 0.3, 0.75, 0.6, SKIN);
      for (const dy of [-0.65, 0.85]) line(e[0] - 4, e[1] + dy, e[0] - 2, e[1] + dy, "#6a3430", 0.4);
    });
    limb([[41.5, 33], [38, 39.5], [33, 41.5], [28.5, 39]]);
    limb([[44, 45.5], [41, 51], [35.5, 52], [30.5, 49]]);
  });
  const headL = bake(() => {
    // たてがみ
    layer(() => {
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8, r = 13.4 + (k & 1) * 1.6;
        seg(31, 21, 31 + Math.cos(a) * r, 21 + Math.sin(a) * r, 4.6, 0.3, k > 7 ? FUR : FUR2);
      }
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8 + 0.2;
        seg(31 + Math.cos(a) * 7, 21 + Math.sin(a) * 7, 31 + Math.cos(a) * 13, 21 + Math.sin(a) * 13, 1.1, 0.2, k > 8 || k === 0 ? FUR : FUR2);
      }
      ell(31, 20.5, 11.4, 10.4, FUR);
    });
    layer(() => ell(31, 23, 8.6, 7.6, FACE), "#7a461c");
    atop(() => {
      for (let k = -2; k <= 2; k++) line(31 + k * 1.3, 16, 31 + k * 2.4, 11.5, k & 1 ? "#4a2814" : "#efc56a", 0.45);
      ell(31, 26.6, 4.4, 3, mat("e0ae7a fbe0b4 fff0d4 fffaf0"));
      ell(24.8, 25.6, 1.7, 1, "#f0a088");
      ell(37.2, 25.6, 1.7, 1, "#f0a088");
    });
  });

  function scene(f, ph) {
    const tilt = 0.2 * Math.sin(ph), sw = Math.sin(ph * 2);
    const tail = smooth([[40, 46], [49, 48], [55.5, 43], [57 + sw, 35], [55 + sw * 2, 28], [50 + sw * 2, 27], [48 + sw * 2, 31]], 5);
    layer(() => {
      path(tail, 3.8, 3, FUR);
      // 縞模様
      atop(() => {
        for (let i = 2; i < tail.length - 1; i += 4) {
          const a = tail[i - 1], b = tail[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          const nx = -(b[1] - a[1]) / l * 4.4, ny = (b[0] - a[0]) / l * 4.4;
          line(tail[i][0] - nx, tail[i][1] - ny, tail[i][0] + nx, tail[i][1] + ny, "#4a2814", 1.3);
        }
      });
    });
    stamp(finger, 0, 0);
    stamp(bodyL);
    layer(() => spin(headL, tilt, 32, 30));
    xf(tilt, 32, 30, 0, 0);
    const blink = f === 30 || f === 31;
    for (const x of [27, 35]) {
      if (blink) strip([[x - 2.2, 21], [x, 22], [x + 2.2, 21]], "#251728", 0.7);
      else {
        ell(x, 21, 2.75, 2.9, "#251728");
        ell(x, 21.9, 1.9, 1.6, "#7a461c");
        ell(x, 21.3, 1.3, 1.5, "#140c18");
        ell(x - 0.9, 19.9, 0.85, 0.85, "#ffffff");
        dot(x + 1.1, 22.3, "#ffe2c6", 0.4);
      }
      strip([[x - 2.6, 17.8], [x, 17], [x + 2.6, 17.8]], "#a86c26", 0.55);
    }
    poly([[29.6, 23.4], [32.4, 23.4], [31, 25.4]], "#7a461c", 0);
    dot(30.3, 23.8, "#c48a5a", 0.35);
    strip([[31, 25], [31, 26.4]], "#7a461c", 0.4);
    strip(smooth([[28.6, 26.8], [31, 28.2], [33.4, 26.8]], 5), "#7a2c24", 0.6);
    home();
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return pygmy_marmoset_hi;
},
function(){
const nue_hi = (() => {
  // 鵺　12fps・48コマ
  const D = 72, N = 48;
  const size = 164, Z = size / D, W0 = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const HX = {};
  function hx(h) {
    let c = HX[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HX[h] = pack(n >> 16, n >> 8, n); }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗→明の色列から多段階の階調を作る
  function mat(list, tex, bias) {
    const src = list.split(" ").map(s => hx("#" + s)), n = 20, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex: tex || null, bias: bias || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    if (typeof m === "function") m = m(lx, ly, v, x, y);
    if (!m) return 0;
    if (typeof m === "number") return m;
    if (typeof m === "string") return hx(m);
    v += m.bias + (m.tex ? m.tex(lx, ly, x, y) : 0);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return m.r[k < 0 ? 0 : k > 19 ? 19 : k];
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
  // 質感（局所座標に貼るので、部品と一緒に動く）
  const tNoise = (s, a) => (x, y) => (vn(x * s, y * s) * 0.65 + vn(x * s * 2.3 + 5, y * s * 2.3 + 9) * 0.35 - 0.5) * a;
  const tStreak = (sx, sy, a) => (x, y) => (vn(x * sx, y * sy) - 0.5) * a;
  const tSpeck = (a, p) => (x, y) => { const h = h2(Math.floor(x * Z), Math.floor(y * Z)); return h > 1 - p ? a : h < p ? -a : 0; };
  const tWeave = a => (x, y) => {
    const X = Math.floor(x * Z), Y = Math.floor(y * Z);
    return (((X >> 1) + (Y >> 1)) & 1 ? a : -a) + (Y % 4 === 0 ? -a * 0.6 : 0);
  };
  const tWood = (f, a) => (x, y) => {
    const w = y * f + vn(x * 0.12, y * 0.3) * 5 + Math.sin(x * 0.17) * 0.9, s = w - Math.floor(w);
    return (s < 0.16 ? -a : s < 0.3 ? a * 0.5 : 0) + (vn(x * 0.5, y * 2) - 0.5) * a * 0.7;
  };
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  // 描画先（レイヤー）
  function mkL() { return { d: new Uint32Array(W0), x0: size, y0: size, x1: -1, y1: -1 }; }
  const MAIN = mkL(), pool = [];
  let cur = MAIN, depth = 0, atopOn = false;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function home() { xf(0, 0, 0, 0, 0); }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((e + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((b + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((f + 0.5) * Z) + 1);
    const L = cur, d = L.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (atopOn && !d[i]) continue;
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // すでに描いた所の上だけに塗る
  function atop(fn) { const p = atopOn; atopOn = true; fn(); atopOn = p; }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      return q >= 1 ? 0 : col(m, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function ring(cx, cy, rx, ry, t, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const p = (lx - cx) / (rx - t), r = (ly - cy) / (ry - t);
      if (p * p + r * r < 1) return 0;
      const e = Math.sqrt(q), inner = 1 - t / Math.min(rx, ry), s = cl((e - inner) / (1 - inner) * 2 - 1, -1, 1);
      return col(m, lt(nx / e * s * 0.8, ny / e * s * 0.8, Math.sqrt(1 - s * s * 0.6)), lx, ly, x, y);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, q = (px * px + py * py) / (r * r);
      return q > 1 ? 0 : col(m, lt(px / r, py / r, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  // なめらかな曲線の点列
  function smooth(p, k) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w) { const r = (w || 0.55) / 2; seg(x0, y0, x1, y1, r, r, c); }
  function strip(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, r) { ell(x, y, r || 0.45, r || 0.45, typeof c === "string" ? hx(c) : c); }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
      const n = cl((lx - x + 0.5) / w * 2 - 1, -1, 1);
      return col(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)), lx, ly, X, Y);
    });
  }
  // 角丸の面取り箱
  function box(x, y, w, h, rad, m, bev, base) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, b = bev === undefined ? 1.6 : bev;
    const B = base === undefined ? 0.64 : base;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - hw + rad, qy = Math.abs(py) - hh + rad;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let v = B - 0.13 * px / hw - 0.15 * py / hh;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * (px < 0 ? -1 : 1); ny = oy / len * (py < 0 ? -1 : 1); }
        else if (qx > qy) nx = px < 0 ? -1 : 1; else ny = py < 0 ? -1 : 1;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / b * 0.6);
      }
      return col(m, v, lx, ly, X, Y);
    });
  }
  // 多角形（左上が明るい面＋ふちの面取り）
  function poly(p, m, bev, vfn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + 1) % n];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * r[1] - r[0] * q[1];
    }
    const w = e - a || 1, h = f - b || 1, sg = area > 0 ? 1 : -1;
    const ed = p.map((q, i) => {
      const r = p[(i + 1) % n], ux = r[0] - q[0], uy = r[1] - q[1], l = Math.hypot(ux, uy) || 1;
      return [q[0], q[1], ux, uy, l * l, sg * uy / l, -sg * ux / l];
    });
    const B = bev === undefined ? 1.4 : bev;
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      let v = vfn ? vfn(lx, ly) : 0.64 - 0.22 * ((lx - a) / w - 0.5) - 0.26 * ((ly - b) / h - 0.5);
      if (B > 0) {
        let best = B * B, k = null;
        for (let i = 0; i < n; i++) {
          const s = ed[i], t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4], 0, 1);
          const dx = lx - s[0] - t * s[2], dy = ly - s[1] - t * s[3], d = dx * dx + dy * dy;
          if (d < best) { best = d; k = s; }
        }
        if (k) v += (-0.45 * k[5] - 0.6 * k[6]) * 0.36 * (1 - Math.sqrt(best) / B * 0.55);
      }
      return col(m, v, lx, ly, x, y);
    });
  }
  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.18, 26 + ((c >> 16) & 255) * 0.24); }
  // src を dst に重ねる。edge があれば境目に線を入れる
  function merge(dst, src, ox, oy, edge) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    const xa = Math.max(1, src.x0 + ox - 1), xb = Math.min(size - 2, src.x1 + ox + 1);
    const ya = Math.max(1, src.y0 + oy - 1), yb = Math.min(size - 2, src.y1 + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = (y - oy) * size + x - ox;
        if (s[j]) d[i] = s[j];
        else if (edge !== 0 && d[i] && (s[j - 1] || s[j + 1] || s[j - size] || s[j + size])) d[i] = edge ? hx(edge) : ink(d[i]);
      }
    }
    if (xa < dst.x0) dst.x0 = xa; if (xb > dst.x1) dst.x1 = xb; if (ya < dst.y0) dst.y0 = ya; if (yb > dst.y1) dst.y1 = yb;
  }
  function layer(fn, edge) {
    const base = cur, L = pool[depth] || (pool[depth] = mkL()), was = atopOn;
    wipe(L); cur = L; depth++; atopOn = false;
    fn();
    depth--; cur = base; atopOn = was;
    merge(base, L, 0, 0, edge);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) { const L = mkL(), base = cur; cur = L; home(); fn(); cur = base; return L; }
  function stamp(L, dx, dy, edge) { merge(cur, L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }
  // 一度描いた部品を回転・移動して重ねる
  function spin(L, a, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const s = [CA, SA, OX, OY, TX, TY];
    xf(a, ox, oy, tx, ty);
    shape(L.x0 / Z - 0.5, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5, (L.y1 + 1) / Z - 0.5,
      (lx, ly) => L.d[Math.floor((ly + 0.5) * Z) * size + Math.floor((lx + 0.5) * Z)]);
    [CA, SA, OX, OY, TX, TY] = s;
  }
  // 輪郭線のあとに描く効果（湯気・光・粒）
  function fx(fn) { post.push([fn, CA, SA, OX, OY, TX, TY]); }
  function glint(x, y, c, r) { fx(() => ell(x, y, r || 0.5, r || 0.5, hx(c))); }
  function sparkle(x, y, r, c, c2) {
    fx(() => {
      const k = r * 1.15 + 0.6;
      poly([[x - k, y], [x - 0.3, y - 0.3], [x, y - k], [x + 0.3, y - 0.3], [x + k, y], [x + 0.3, y + 0.3], [x, y + k], [x - 0.3, y + 0.3]], hx(c), 0);
      ell(x, y, 0.6, 0.6, hx(c2 || c));
    });
  }
  function begin() { wipe(MAIN); cur = MAIN; depth = 0; atopOn = false; post.length = 0; home(); }
  const OUT = mkL();
  function end() {
    const s = MAIN.d, o = OUT.d;
    o.set(s);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (s[i]) continue;
        const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
        if (n) o[i] = ink(n);
      }
    }
    cur = OUT;
    for (const p of post) {
      CA = p[1]; SA = p[2]; OX = p[3]; OY = p[4]; TX = p[5]; TY = p[6];
      p[0]();
    }
    data.set(o);
    ctx.putImageData(img, 0, 0);
  }

  // ここから絵の本体
  const fur = (x, y) => (vn(x * 1.9, y * 0.8) - 0.5) * 0.32 + tSpeck(0.07, 0.07)(x, y);
  const BR = mat("1c0c0a 3d2018 5e3320 874d28 b27038 d89a55 f2c27e", fur);
  const BR2 = mat("1c0c0a 3d2018 5e3320 874d28 b27038 d89a55 f2c27e", fur, -0.12);
  const BELLY = mat("5c3c28 80583c ab8058 d0a978 ebcd9a fbeac4", fur);
  const TIG = mat("4a1c0a 8a3214 bd5a18 e8871f ffad38 ffd070 ffeeb0", fur);
  const TIGF = mat("4a1c0a 8a3214 bd5a18 e8871f ffad38 ffd070 ffeeb0", fur, -0.22);
  const RED = mat("3a0612 6e0f24 a3192e d42b34 f25445 ff8a6e ffc0a8", tNoise(0.8, 0.08));
  const MZ = mat("6a3430 9a5648 c77a60 eda27e ffc59e ffe2c6 fff2e0", tSpeck(0.06, 0.08));
  const SNK = mat("0a2a20 144a35 1f7040 35994a 62c255 a8e57a e0ffb0", (x, y) => {
    const X = Math.floor(x * Z), Y = Math.floor(y * Z), u = (X + Y) % 5, v = (X - Y + 200) % 5;
    return u === 0 || v === 0 ? -0.14 : u === 2 && v === 2 ? 0.12 : 0;
  });
  const BAND = mat("0a2a20 144a35 1f7040 35994a 62c255", null);
  const CLOUD = mat("100a20 1e1630 2e2248 443468 62508c 8874b0 b4a2d8", tNoise(0.42, 0.26));

  const face = bake(() => {
    layer(() => {
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        seg(20, 27, 20 + Math.cos(a) * 14.2, 27 + Math.sin(a) * 13.2, 4.2, 0.2, k > 5 ? BR : BR2);
        seg(20 + Math.cos(a + 0.26) * 7, 27 + Math.sin(a + 0.26) * 7, 20 + Math.cos(a + 0.26) * 13, 27 + Math.sin(a + 0.26) * 12.4, 1.2, 0.2, BR);
      }
      ell(20, 26, 11.5, 11, BR);
      for (const x of [10, 30]) { ell(x, 24, 3.1, 3.6, MZ); ell(x, 24.3, 1.4, 2, "#9a5648"); }
    });
    layer(() => {
      ell(16.5, 25, 5.2, 4.7, RED);
      ell(23.5, 25, 5.2, 4.7, RED);
      ell(20, 30.5, 7.2, 5.6, MZ);
    }, "#3d2018");
    for (const x of [16, 23]) {
      ell(x, 25, 2.1, 1.9, "#f0b42c");
      ell(x - 0.2, 24.7, 1.4, 1.2, "#fff3a0");
      seg(x, 23.9, x, 26.1, 0.5, 0.5, "#251728");
      dot(x - 0.9, 24.2, "#ffffff", 0.45);
    }
    seg(12.6, 20.8, 18.2, 23, 0.95, 0.5, "#3d2018");
    seg(27.4, 20.8, 21.8, 23, 0.95, 0.5, "#3d2018");
    dot(18.3, 29, "#6a3430", 0.65);
    dot(21.7, 29, "#6a3430", 0.65);
    strip(smooth([[15.5, 31.6], [18, 33], [22, 33], [24.5, 31.6]], 5), "#6e0f24", 1);
    poly([[16.2, 32], [18, 32.6], [17, 34.6]], "#ffffff", 0);
    poly([[23.8, 32], [22, 32.6], [23, 34.6]], "#ffffff", 0);
    strip([[17, 18], [20, 19.5], [23, 18]], "#5e3320", 0.6);
  });
  const torso = bake(() => {
    ell(37, 34, 16.2, 11.6, BR);
    atop(() => {
      for (let k = 0; k < 70; k++) {
        const x = 23 + h2(k, 3) * 30, y = 23 + h2(k, 7) * 20;
        line(x, y, x + 1.6, y + 0.9, h2(k, 11) > 0.5 ? "#d89a55" : "#5e3320", 0.4);
      }
    });
    ell(35, 40, 9.2, 5.2, BELLY);
  });

  function scene(f, ph) {
    const bob = Math.sin(ph) * 1.2;
    xf(0, 0, 0, 0, bob);
    // 蛇の尾
    const s = Math.sin(ph * 2) * 1.5;
    const tail = smooth([[44, 36], [54, 36], [58, 29], [55, 22], [50 + s, 17], [53 + s, 11]], 5);
    layer(() => {
      path(tail, 3.3, 2.8, SNK);
      atop(() => {
        for (let i = 3; i < tail.length - 3; i += 4) line(tail[i][0] - 2.6, tail[i][1] - 2.6, tail[i][0] + 2.6, tail[i][1] + 2.6, "#144a35", 1.1);
      });
      ell(51 + s, 11, 6.2, 4.6, SNK);
      ell(49.6 + s, 9.8, 1.7, 1.5, "#ffd84e");
      seg(49.6 + s, 8.8, 49.6 + s, 10.8, 0.38, 0.38, "#251728");
      dot(46.4 + s, 10.6, "#0a2a20", 0.45);
      strip([[45.6 + s, 12.8], [49 + s, 13.8], [53 + s, 13]], "#144a35", 0.5);
    });
    if (f % 16 < 9) {
      const x = 45.4 + s, l = f % 16 < 3 || f % 16 > 6 ? 2.2 : 4.2;
      fx(() => {
        line(x, 12.4, x - l, 12.4, "#d42b34", 0.8);
        line(x - l, 12.4, x - l - 1.6, 11, "#f25445", 0.55);
        line(x - l, 12.4, x - l - 1.6, 13.8, "#f25445", 0.55);
      });
    }
    // 虎の脚
    const leg = (x, y, dx, far) => layer(() => {
      const m = far ? TIGF : TIG;
      seg(x, y, x + dx, y + 11, 4.1, 3, m);
      ell(x + dx - 1, y + 12, 4.6, 3.1, m);
      atop(() => {
        for (let k = 0; k < 3; k++) {
          const yy = y + 1 + k * 3.4, xx = x + dx * (yy - y) / 11;
          poly([[xx - 4.6, yy - 0.4], [xx + 1, yy + 1], [xx - 4.6, yy + 1.4]], "#251728", 0);
          poly([[xx + 4.6, yy + 0.8], [xx, yy + 2.2], [xx + 4.6, yy + 2.6]], "#251728", 0);
        }
      });
      for (let k = 0; k < 3; k++) {
        const cx = x + dx - 3.8 + k * 2;
        seg(cx, y + 13.2 + k * 0.5, cx - 0.8, y + 14.4 + k * 0.4, 0.65, 0.2, "#fff6e0");
      }
      line(x + dx - 1.8, y + 12, x + dx - 2.6, y + 13.6, "#4a1c0a", 0.4);
      line(x + dx + 0.4, y + 12.4, x + dx - 0.2, y + 14.2, "#4a1c0a", 0.4);
    });
    const step = Math.sin(ph * 2);
    leg(28, 38, -1 - step, true);
    leg(48, 37, 1 + step, true);
    layer(() => spin(torso, 0, 0, 0, 0, bob));
    leg(23, 39, -2 + step, false);
    leg(43, 39, 1 - step, false);
    layer(() => spin(face, 0, 0, 0, 0, bob));
    home();
    // 渦巻く黒雲
    layer(() => {
      [[11, 55, 6], [19, 57, 7], [29, 55, 7], [39, 57, 8], [49, 55, 7], [57, 56, 5]].forEach((c, i) =>
        ell(c[0] + Math.cos(ph + i) * 1.2, c[1] + Math.sin(ph * 2 + i * 2), c[2], c[2] * 0.72, CLOUD));
    });
    for (let i = 0; i < 4; i++) {
      const cx = 14 + i * 13, cy = 56.2;
      const pts = [];
      for (let k = 0; k < 10; k++) {
        const a = k * 0.55 + ph * 2 + i, r = 0.8 + k * 0.42;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7]);
      }
      atop(() => strip(pts, "#8874b0", 0.55));
      dot(pts[9][0], pts[9][1], "#b4a2d8", 0.45);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return nue_hi;
},
function(){
const perfumer_hi = (() => {
  // 調香師　12fps・48コマ
  const D = 68, N = 48;
  const size = 164, Z = size / D, W0 = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const HX = {};
  function hx(h) {
    let c = HX[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HX[h] = pack(n >> 16, n >> 8, n); }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗→明の色列から多段階の階調を作る
  function mat(list, tex, bias) {
    const src = list.split(" ").map(s => hx("#" + s)), n = 20, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex: tex || null, bias: bias || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    if (typeof m === "function") m = m(lx, ly, v, x, y);
    if (!m) return 0;
    if (typeof m === "number") return m;
    if (typeof m === "string") return hx(m);
    v += m.bias + (m.tex ? m.tex(lx, ly, x, y) : 0);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return m.r[k < 0 ? 0 : k > 19 ? 19 : k];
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
  // 質感（局所座標に貼るので、部品と一緒に動く）
  const tNoise = (s, a) => (x, y) => (vn(x * s, y * s) * 0.65 + vn(x * s * 2.3 + 5, y * s * 2.3 + 9) * 0.35 - 0.5) * a;
  const tStreak = (sx, sy, a) => (x, y) => (vn(x * sx, y * sy) - 0.5) * a;
  const tSpeck = (a, p) => (x, y) => { const h = h2(Math.floor(x * Z), Math.floor(y * Z)); return h > 1 - p ? a : h < p ? -a : 0; };
  const tWeave = a => (x, y) => {
    const X = Math.floor(x * Z), Y = Math.floor(y * Z);
    return (((X >> 1) + (Y >> 1)) & 1 ? a : -a) + (Y % 4 === 0 ? -a * 0.6 : 0);
  };
  const tWood = (f, a) => (x, y) => {
    const w = y * f + vn(x * 0.12, y * 0.3) * 5 + Math.sin(x * 0.17) * 0.9, s = w - Math.floor(w);
    return (s < 0.16 ? -a : s < 0.3 ? a * 0.5 : 0) + (vn(x * 0.5, y * 2) - 0.5) * a * 0.7;
  };
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  // 描画先（レイヤー）
  function mkL() { return { d: new Uint32Array(W0), x0: size, y0: size, x1: -1, y1: -1 }; }
  const MAIN = mkL(), pool = [];
  let cur = MAIN, depth = 0, atopOn = false;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function home() { xf(0, 0, 0, 0, 0); }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((e + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((b + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((f + 0.5) * Z) + 1);
    const L = cur, d = L.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (atopOn && !d[i]) continue;
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // すでに描いた所の上だけに塗る
  function atop(fn) { const p = atopOn; atopOn = true; fn(); atopOn = p; }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      return q >= 1 ? 0 : col(m, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function ring(cx, cy, rx, ry, t, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const p = (lx - cx) / (rx - t), r = (ly - cy) / (ry - t);
      if (p * p + r * r < 1) return 0;
      const e = Math.sqrt(q), inner = 1 - t / Math.min(rx, ry), s = cl((e - inner) / (1 - inner) * 2 - 1, -1, 1);
      return col(m, lt(nx / e * s * 0.8, ny / e * s * 0.8, Math.sqrt(1 - s * s * 0.6)), lx, ly, x, y);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, q = (px * px + py * py) / (r * r);
      return q > 1 ? 0 : col(m, lt(px / r, py / r, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  // なめらかな曲線の点列
  function smooth(p, k) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w) { const r = (w || 0.55) / 2; seg(x0, y0, x1, y1, r, r, c); }
  function strip(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, r) { ell(x, y, r || 0.45, r || 0.45, typeof c === "string" ? hx(c) : c); }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
      const n = cl((lx - x + 0.5) / w * 2 - 1, -1, 1);
      return col(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)), lx, ly, X, Y);
    });
  }
  // 角丸の面取り箱
  function box(x, y, w, h, rad, m, bev, base) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, b = bev === undefined ? 1.6 : bev;
    const B = base === undefined ? 0.64 : base;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - hw + rad, qy = Math.abs(py) - hh + rad;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let v = B - 0.13 * px / hw - 0.15 * py / hh;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * (px < 0 ? -1 : 1); ny = oy / len * (py < 0 ? -1 : 1); }
        else if (qx > qy) nx = px < 0 ? -1 : 1; else ny = py < 0 ? -1 : 1;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / b * 0.6);
      }
      return col(m, v, lx, ly, X, Y);
    });
  }
  // 多角形（左上が明るい面＋ふちの面取り）
  function poly(p, m, bev, vfn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + 1) % n];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * r[1] - r[0] * q[1];
    }
    const w = e - a || 1, h = f - b || 1, sg = area > 0 ? 1 : -1;
    const ed = p.map((q, i) => {
      const r = p[(i + 1) % n], ux = r[0] - q[0], uy = r[1] - q[1], l = Math.hypot(ux, uy) || 1;
      return [q[0], q[1], ux, uy, l * l, sg * uy / l, -sg * ux / l];
    });
    const B = bev === undefined ? 1.4 : bev;
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      let v = vfn ? vfn(lx, ly) : 0.64 - 0.22 * ((lx - a) / w - 0.5) - 0.26 * ((ly - b) / h - 0.5);
      if (B > 0) {
        let best = B * B, k = null;
        for (let i = 0; i < n; i++) {
          const s = ed[i], t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4], 0, 1);
          const dx = lx - s[0] - t * s[2], dy = ly - s[1] - t * s[3], d = dx * dx + dy * dy;
          if (d < best) { best = d; k = s; }
        }
        if (k) v += (-0.45 * k[5] - 0.6 * k[6]) * 0.36 * (1 - Math.sqrt(best) / B * 0.55);
      }
      return col(m, v, lx, ly, x, y);
    });
  }
  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.18, 26 + ((c >> 16) & 255) * 0.24); }
  // src を dst に重ねる。edge があれば境目に線を入れる
  function merge(dst, src, ox, oy, edge) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    const xa = Math.max(1, src.x0 + ox - 1), xb = Math.min(size - 2, src.x1 + ox + 1);
    const ya = Math.max(1, src.y0 + oy - 1), yb = Math.min(size - 2, src.y1 + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = (y - oy) * size + x - ox;
        if (s[j]) d[i] = s[j];
        else if (edge !== 0 && d[i] && (s[j - 1] || s[j + 1] || s[j - size] || s[j + size])) d[i] = edge ? hx(edge) : ink(d[i]);
      }
    }
    if (xa < dst.x0) dst.x0 = xa; if (xb > dst.x1) dst.x1 = xb; if (ya < dst.y0) dst.y0 = ya; if (yb > dst.y1) dst.y1 = yb;
  }
  function layer(fn, edge) {
    const base = cur, L = pool[depth] || (pool[depth] = mkL()), was = atopOn;
    wipe(L); cur = L; depth++; atopOn = false;
    fn();
    depth--; cur = base; atopOn = was;
    merge(base, L, 0, 0, edge);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) { const L = mkL(), base = cur; cur = L; home(); fn(); cur = base; return L; }
  function stamp(L, dx, dy, edge) { merge(cur, L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }
  // 一度描いた部品を回転・移動して重ねる
  function spin(L, a, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const s = [CA, SA, OX, OY, TX, TY];
    xf(a, ox, oy, tx, ty);
    shape(L.x0 / Z - 0.5, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5, (L.y1 + 1) / Z - 0.5,
      (lx, ly) => L.d[Math.floor((ly + 0.5) * Z) * size + Math.floor((lx + 0.5) * Z)]);
    [CA, SA, OX, OY, TX, TY] = s;
  }
  // 輪郭線のあとに描く効果（湯気・光・粒）
  function fx(fn) { post.push([fn, CA, SA, OX, OY, TX, TY]); }
  function glint(x, y, c, r) { fx(() => ell(x, y, r || 0.5, r || 0.5, hx(c))); }
  function sparkle(x, y, r, c, c2) {
    fx(() => {
      const k = r * 1.15 + 0.6;
      poly([[x - k, y], [x - 0.3, y - 0.3], [x, y - k], [x + 0.3, y - 0.3], [x + k, y], [x + 0.3, y + 0.3], [x, y + k], [x - 0.3, y + 0.3]], hx(c), 0);
      ell(x, y, 0.6, 0.6, hx(c2 || c));
    });
  }
  function begin() { wipe(MAIN); cur = MAIN; depth = 0; atopOn = false; post.length = 0; home(); }
  const OUT = mkL();
  function end() {
    const s = MAIN.d, o = OUT.d;
    o.set(s);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (s[i]) continue;
        const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
        if (n) o[i] = ink(n);
      }
    }
    cur = OUT;
    for (const p of post) {
      CA = p[1]; SA = p[2]; OX = p[3]; OY = p[4]; TX = p[5]; TY = p[6];
      p[0]();
    }
    data.set(o);
    ctx.putImageData(img, 0, 0);
  }

  // ここから絵の本体
  const HAIR = mat("140c14 2c1c24 4a2c2c 6e4434 946244 c08a60", tStreak(1.8, 0.35, 0.22));
  const SKIN = mat("6a3430 9a5648 c77a60 eda27e ffc59e ffe2c6 fff4e4", tSpeck(0.03, 0.05));
  const SHIRT = mat("5c618a 8e93b4 b9bfd6 dde2ee f4f6fb ffffff", tWeave(0.035));
  const BRASS = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffff");
  const WOOD = mat("2a140e 3d2018 5e3320 874d28 b27038 d89a55 f0bc78", tWood(0.9, 0.14));
  const GLASSV = mat("1e1236 33204f 52337a 7a50a8 a878d0 d6aef0 ffffff");
  const GLASST = mat("0c2c34 14454f 1f6b70 2f9a92 5cc7b2 a6ecd4 ffffff");
  const GLASSP = mat("4a1430 80284f b8416c e4628a ff90a8 ffc4cc ffffff");
  const GLASSY = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffff");

  const bust = bake(() => {
    layer(() => {
      poly([[9.5, 52], [11, 44], [13, 40.6], [18, 37], [34, 37], [40, 41], [42, 52]], SHIRT, 2.4);
      poly([[21, 36.6], [26, 43.5], [31.5, 36.6]], SKIN, 0.6);
      // 襟
      poly([[18, 37], [21, 36.4], [26, 43.8], [21.6, 43]], SHIRT, 0.8, () => 0.82);
      poly([[34, 36.6], [31, 36.4], [26, 43.8], [31, 43]], SHIRT, 0.8, () => 0.66);
      strip([[18, 37.3], [21.6, 43], [26, 44.2], [31, 43], [34, 37]], "#8e93b4", 0.4);
      line(26, 44, 26, 52, "#b9bfd6", 0.5);
      for (const y of [46.4, 49.6]) { ell(27.2, y, 0.75, 0.75, "#646d8c"); dot(27, y - 0.2, "#e9eef6", 0.3); }
      strip(smooth([[15.5, 42], [16.4, 46], [17, 52]], 4), "#b9bfd6", 0.6);
      strip(smooth([[36.5, 42], [35.4, 46], [35.5, 52]], 4), "#b9bfd6", 0.6);
    });
    // 後ろ髪とお団子
    layer(() => {
      ell(25, 23, 14.2, 14.2, HAIR);
      ell(36, 13.6, 5.2, 5.2, HAIR);
      strip(smooth([[32.6, 13], [35.5, 10.6], [39, 13], [37, 16]], 5), "#946244", 0.5);
      line(33, 17, 38.4, 16, "#e4628a", 0.9);
    });
    layer(() => {
      ell(26, 27, 11.2, 10.7, SKIN);
      ell(15.4, 27.6, 1.9, 2.5, SKIN);
    });
    layer(() => {
      poly([[14, 22], [15.5, 18], [19, 14.6], [25, 13], [32, 14], [36, 17], [38.4, 22], [33, 20], [30, 23.4], [24, 18], [21, 22], [17.6, 24.6]], HAIR, 1.6);
      strip(smooth([[18, 18], [22, 15.6], [28, 15]], 5), "#c08a60", 0.55);
      strip(smooth([[28, 16], [30, 19], [30, 22.6]], 5), "#2c1c24", 0.4);
      strip(smooth([[24, 17], [21, 19], [18, 23]], 5), "#946244", 0.4);
    }, "#2c1c24");
    strip([[19, 23.8], [22.6, 23.4]], "#4a2c2c", 0.55);
    strip([[28.8, 23.4], [33, 23.8]], "#4a2c2c", 0.55);
    ell(18.6, 31.2, 2, 1.1, "#ff90a8");
    ell(34.4, 32, 1.6, 0.9, "#ff90a8");
    strip([[26.2, 29], [25.7, 30.4], [26.8, 30.6]], "#c77a60", 0.45);
    strip(smooth([[24, 32.6], [26.4, 33.8], [29, 32.6]], 5), "#8a3a34", 0.65);
  });

  const table = bake(() => {
    layer(() => {
      box(5, 56, 58, 6, 1.2, WOOD, 1.2);
      line(6, 58.8, 61, 58.8, "#3d2018", 0.45);
      line(7, 56, 60, 56, "#f0bc78", 0.45);
    });
    const bottle = (x, h, m, round, liq) => layer(() => {
      if (round) ell(x + 3.8, 56 - h / 2, 5, h / 2 + 0.5, m);
      else box(x, 56 - h, 8, h, 2.2, m, 1.6, 0.6);
      box(x + 2, 56 - h - 2, 4, 2.4, 0.4, SHIRT, 0.6);
      box(x + 2, 56 - h - 5, 4, 3.2, 0.9, BRASS, 0.9);
      atop(() => {
        line(x + 0.8, 56 - h * liq, x + 6.4, 56 - h * liq, "#ffffff", 0.35);
        line(x + 1.2, 58.2 - h, x + 1.2, 53, "#ffffff", 0.7);
        dot(x + 6, 53.4, "#ffffff", 0.45);
      });
      box(x + 2, 55 - h * 0.5, 4, 3, 0.4, mat("ab8058 d0a978 ebcd9a fbeac4 fffaf0"), 0.4, 0.8);
      line(x + 2.6, 56.4 - h * 0.5, x + 4.6, 56.4 - h * 0.5, "#80583c", 0.35);
    });
    bottle(8, 9, GLASSV, false, 0.75);
    bottle(19, 7, GLASST, true, 0.62);
    bottle(36, 11, GLASSP, false, 0.72);
    bottle(49, 8, GLASSY, true, 0.6);
  });

  function scene(f, ph) {
    const wave = Math.sin(ph * 3);
    stamp(bust);
    const blink = f === 20 || f === 21;
    for (const x of [21, 31]) {
      if (blink) strip([[x - 1.5, 27], [x, 27.6], [x + 1.5, 27]], "#251728", 0.65);
      else {
        ell(x, 27, 1.55, 2, "#251728");
        ell(x, 27.8, 0.9, 0.8, "#6e4434");
        dot(x - 0.55, 26.1, "#ffffff", 0.55);
      }
    }
    // 片眼鏡と鎖
    ring(31.3, 27, 4.7, 4.7, 1.05, BRASS);
    line(28.8, 25.6, 30, 24.2, "#fff3a0", 0.4);
    const chain = smooth([[35.4, 29.6], [36.6, 33.6], [35.4, 36.4], [33.4, 39.6]], 6);
    chain.forEach((p, i) => { if (i % 2 === 0) dot(p[0], p[1], i % 4 ? "#c2841a" : "#ffd84e", 0.48); });
    // 試香紙を持つ腕
    layer(() => {
      seg(37.5, 43, 45, 44.4, 3.6, 3.1, SHIRT);
      seg(45, 44.4, 47, 36 + wave, 3.1, 2.5, SHIRT);
      line(45.2, 35.8 + wave, 49.2, 36.4 + wave, "#8e93b4", 0.8);
    });
    layer(() => {
      seg(48, 33 + wave, 52 + wave * 3, 21, 1.3, 1.15, (x, y) => y < 24.5 ? "#ff90a8" : y < 25.3 ? "#ffc4cc" : SHIRT);
    });
    layer(() => {
      ell(47.6, 34 + wave, 3, 2.9, SKIN);
      seg(48, 32.4 + wave, 50, 32 + wave, 1.1, 0.9, SKIN);
      line(46, 34.6 + wave, 48.6, 34.8 + wave, "#c77a60", 0.4);
    });
    stamp(table);
    // 香りの渦
    fx(() => {
      const cols = ["#ff90a8", "#d6aef0", "#a6ecd4", "#ffc4cc"];
      for (let k = 0; k < 60; k++) {
        const t = ((k / 60) + f / N) % 1;
        const a = t * Math.PI * 5 + ph;
        const x = 54 + Math.cos(a) * (2 + t * 5), y = 26 - t * 19 + Math.sin(a) * 2.5;
        const r = 0.95 * Math.sin(Math.PI * cl(t * 0.9 + 0.08, 0, 1));
        if (y > 4 && r > 0.25 && (k % 12) < 10) ell(x, y, r, r * 0.85, hx(cols[(k >> 3) % 4]));
      }
    });
    if (f % 24 < 8) sparkle(10, 47, f % 24 < 4 ? 1.4 : 0.6, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return perfumer_hi;
},
function(){
const dotera_hi = (() => {
  // 綿入れどてら　12fps・48コマ
  const D = 68, N = 48;
  const size = 164, Z = size / D, W0 = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const HX = {};
  function hx(h) {
    let c = HX[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HX[h] = pack(n >> 16, n >> 8, n); }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗→明の色列から多段階の階調を作る
  function mat(list, tex, bias) {
    const src = list.split(" ").map(s => hx("#" + s)), n = 20, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex: tex || null, bias: bias || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    if (typeof m === "function") m = m(lx, ly, v, x, y);
    if (!m) return 0;
    if (typeof m === "number") return m;
    if (typeof m === "string") return hx(m);
    v += m.bias + (m.tex ? m.tex(lx, ly, x, y) : 0);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return m.r[k < 0 ? 0 : k > 19 ? 19 : k];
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
  // 質感（局所座標に貼るので、部品と一緒に動く）
  const tNoise = (s, a) => (x, y) => (vn(x * s, y * s) * 0.65 + vn(x * s * 2.3 + 5, y * s * 2.3 + 9) * 0.35 - 0.5) * a;
  const tStreak = (sx, sy, a) => (x, y) => (vn(x * sx, y * sy) - 0.5) * a;
  const tSpeck = (a, p) => (x, y) => { const h = h2(Math.floor(x * Z), Math.floor(y * Z)); return h > 1 - p ? a : h < p ? -a : 0; };
  const tWeave = a => (x, y) => {
    const X = Math.floor(x * Z), Y = Math.floor(y * Z);
    return (((X >> 1) + (Y >> 1)) & 1 ? a : -a) + (Y % 4 === 0 ? -a * 0.6 : 0);
  };
  const tWood = (f, a) => (x, y) => {
    const w = y * f + vn(x * 0.12, y * 0.3) * 5 + Math.sin(x * 0.17) * 0.9, s = w - Math.floor(w);
    return (s < 0.16 ? -a : s < 0.3 ? a * 0.5 : 0) + (vn(x * 0.5, y * 2) - 0.5) * a * 0.7;
  };
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  // 描画先（レイヤー）
  function mkL() { return { d: new Uint32Array(W0), x0: size, y0: size, x1: -1, y1: -1 }; }
  const MAIN = mkL(), pool = [];
  let cur = MAIN, depth = 0, atopOn = false;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function home() { xf(0, 0, 0, 0, 0); }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((e + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((b + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((f + 0.5) * Z) + 1);
    const L = cur, d = L.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (atopOn && !d[i]) continue;
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // すでに描いた所の上だけに塗る
  function atop(fn) { const p = atopOn; atopOn = true; fn(); atopOn = p; }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      return q >= 1 ? 0 : col(m, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function ring(cx, cy, rx, ry, t, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const p = (lx - cx) / (rx - t), r = (ly - cy) / (ry - t);
      if (p * p + r * r < 1) return 0;
      const e = Math.sqrt(q), inner = 1 - t / Math.min(rx, ry), s = cl((e - inner) / (1 - inner) * 2 - 1, -1, 1);
      return col(m, lt(nx / e * s * 0.8, ny / e * s * 0.8, Math.sqrt(1 - s * s * 0.6)), lx, ly, x, y);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, q = (px * px + py * py) / (r * r);
      return q > 1 ? 0 : col(m, lt(px / r, py / r, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  // なめらかな曲線の点列
  function smooth(p, k) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w) { const r = (w || 0.55) / 2; seg(x0, y0, x1, y1, r, r, c); }
  function strip(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, r) { ell(x, y, r || 0.45, r || 0.45, typeof c === "string" ? hx(c) : c); }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
      const n = cl((lx - x + 0.5) / w * 2 - 1, -1, 1);
      return col(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)), lx, ly, X, Y);
    });
  }
  // 角丸の面取り箱
  function box(x, y, w, h, rad, m, bev, base) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, b = bev === undefined ? 1.6 : bev;
    const B = base === undefined ? 0.64 : base;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - hw + rad, qy = Math.abs(py) - hh + rad;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let v = B - 0.13 * px / hw - 0.15 * py / hh;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * (px < 0 ? -1 : 1); ny = oy / len * (py < 0 ? -1 : 1); }
        else if (qx > qy) nx = px < 0 ? -1 : 1; else ny = py < 0 ? -1 : 1;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / b * 0.6);
      }
      return col(m, v, lx, ly, X, Y);
    });
  }
  // 多角形（左上が明るい面＋ふちの面取り）
  function poly(p, m, bev, vfn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + 1) % n];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * r[1] - r[0] * q[1];
    }
    const w = e - a || 1, h = f - b || 1, sg = area > 0 ? 1 : -1;
    const ed = p.map((q, i) => {
      const r = p[(i + 1) % n], ux = r[0] - q[0], uy = r[1] - q[1], l = Math.hypot(ux, uy) || 1;
      return [q[0], q[1], ux, uy, l * l, sg * uy / l, -sg * ux / l];
    });
    const B = bev === undefined ? 1.4 : bev;
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      let v = vfn ? vfn(lx, ly) : 0.64 - 0.22 * ((lx - a) / w - 0.5) - 0.26 * ((ly - b) / h - 0.5);
      if (B > 0) {
        let best = B * B, k = null;
        for (let i = 0; i < n; i++) {
          const s = ed[i], t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4], 0, 1);
          const dx = lx - s[0] - t * s[2], dy = ly - s[1] - t * s[3], d = dx * dx + dy * dy;
          if (d < best) { best = d; k = s; }
        }
        if (k) v += (-0.45 * k[5] - 0.6 * k[6]) * 0.36 * (1 - Math.sqrt(best) / B * 0.55);
      }
      return col(m, v, lx, ly, x, y);
    });
  }
  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.18, 26 + ((c >> 16) & 255) * 0.24); }
  // src を dst に重ねる。edge があれば境目に線を入れる
  function merge(dst, src, ox, oy, edge) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    const xa = Math.max(1, src.x0 + ox - 1), xb = Math.min(size - 2, src.x1 + ox + 1);
    const ya = Math.max(1, src.y0 + oy - 1), yb = Math.min(size - 2, src.y1 + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = (y - oy) * size + x - ox;
        if (s[j]) d[i] = s[j];
        else if (edge !== 0 && d[i] && (s[j - 1] || s[j + 1] || s[j - size] || s[j + size])) d[i] = edge ? hx(edge) : ink(d[i]);
      }
    }
    if (xa < dst.x0) dst.x0 = xa; if (xb > dst.x1) dst.x1 = xb; if (ya < dst.y0) dst.y0 = ya; if (yb > dst.y1) dst.y1 = yb;
  }
  function layer(fn, edge) {
    const base = cur, L = pool[depth] || (pool[depth] = mkL()), was = atopOn;
    wipe(L); cur = L; depth++; atopOn = false;
    fn();
    depth--; cur = base; atopOn = was;
    merge(base, L, 0, 0, edge);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) { const L = mkL(), base = cur; cur = L; home(); fn(); cur = base; return L; }
  function stamp(L, dx, dy, edge) { merge(cur, L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }
  // 一度描いた部品を回転・移動して重ねる
  function spin(L, a, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const s = [CA, SA, OX, OY, TX, TY];
    xf(a, ox, oy, tx, ty);
    shape(L.x0 / Z - 0.5, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5, (L.y1 + 1) / Z - 0.5,
      (lx, ly) => L.d[Math.floor((ly + 0.5) * Z) * size + Math.floor((lx + 0.5) * Z)]);
    [CA, SA, OX, OY, TX, TY] = s;
  }
  // 輪郭線のあとに描く効果（湯気・光・粒）
  function fx(fn) { post.push([fn, CA, SA, OX, OY, TX, TY]); }
  function glint(x, y, c, r) { fx(() => ell(x, y, r || 0.5, r || 0.5, hx(c))); }
  function sparkle(x, y, r, c, c2) {
    fx(() => {
      const k = r * 1.15 + 0.6;
      poly([[x - k, y], [x - 0.3, y - 0.3], [x, y - k], [x + 0.3, y - 0.3], [x + k, y], [x + 0.3, y + 0.3], [x, y + k], [x - 0.3, y + 0.3]], hx(c), 0);
      ell(x, y, 0.6, 0.6, hx(c2 || c));
    });
  }
  function begin() { wipe(MAIN); cur = MAIN; depth = 0; atopOn = false; post.length = 0; home(); }
  const OUT = mkL();
  function end() {
    const s = MAIN.d, o = OUT.d;
    o.set(s);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (s[i]) continue;
        const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
        if (n) o[i] = ink(n);
      }
    }
    cur = OUT;
    for (const p of post) {
      CA = p[1]; SA = p[2]; OX = p[3]; OY = p[4]; TX = p[5]; TY = p[6];
      p[0]();
    }
    data.set(o);
    ctx.putImageData(img, 0, 0);
  }

  // ここから絵の本体
  const weave = tWeave(0.07);
  const cloth = hex => mat(hex, weave);
  const CK0 = cloth("0c1230 1f2c5c 2e3f74 46588e");
  const CK1 = cloth("14204a 2e4a86 4466a6 6a8cc4");
  const CK2 = cloth("4a101c 82202a a82c34 c85058");
  const CK3 = cloth("6a1a20 a83030 d4483e f07a66");
  const CKL = cloth("806448 c8a878 f0d7a4 fff4d0");
  const check = (x, y) => {
    const u = x + 1, v = y + 3, a = Math.floor(u / 6) & 1, b = Math.floor(v / 6) & 1;
    const mu = u - Math.floor(u / 6) * 6, mv = v - Math.floor(v / 6) * 6;
    if (mu < 0.55 || mv < 0.55) return (a || b) ? CKL : CK3;
    if ((mu > 2.8 && mu < 3.2) || (mv > 2.8 && mv < 3.2)) return a && b ? CK1 : a || b ? CK2 : CKL;
    return a && b ? CK0 : a || b ? CK1 : CK3;
  };
  const BLK = mat("08060e 1c1628 2c2640 443d5a 625a7a 8a83a0", tWeave(0.09));
  const CORD = mat("5c3c28 80583c ab8058 d0a978 ebcd9a fbeac4", (x, y) => (((Math.floor((x + y) * Z * 0.5)) & 1) ? 0.1 : -0.1));
  const fold = (pts, w) => strip(smooth(pts, 5), "#1f1430", w || 0.55);

  function coat(puff) {
    const sleeve = m => layer(() => {
      const X = x => 34 + m * x;
      poly([[X(9), 21], [X(18), 22], [X(23), 26.5], [X(27 + puff), 33], [X(28.4 + puff), 39], [X(28 + puff), 43], [X(25), 47], [X(20), 46.5], [X(15), 45], [X(12), 32]], check, 3);
      seg(X(27 + puff), 34, X(27 + puff), 43, 1.7, 1.7, BLK);
      fold([[X(13), 26], [X(18), 31], [X(21), 36], [X(21), 42]], 0.7);
      fold([[X(18), 27], [X(23), 33], [X(24.5), 40]], 0.45);
      strip([[X(15), 45.2], [X(20), 46], [X(25), 46.2]], "#f0d7a4", 0.6);
    });
    sleeve(-1);
    sleeve(1);
    layer(() => {
      poly([[24, 17], [44, 17], [51, 23], [50.4 + puff, 30], [50 + puff, 36], [53 + puff, 50], [52, 58], [46, 61], [34, 61.6],
        [22, 61], [16, 58], [15 - puff, 50], [18 - puff, 36], [17.6 - puff, 30], [17, 23]], check, 3.4);
      fold([[19, 27], [20.5, 36], [19, 46], [20, 57]], 0.7);
      fold([[49, 27], [47.5, 36], [49, 46], [48, 57]], 0.7);
      fold([[24, 50], [26, 55], [25.6, 60]]);
      fold([[45, 49], [42.6, 54], [43, 60]]);
      // 刺し子の糸目
      for (let y = 30; y < 58; y += 9) {
        line(19, y, 22.4, y + 1.2, "#f7e8c0", 0.55);
        line(45.6, y + 2.2, 49, y + 1, "#f7e8c0", 0.55);
      }
      strip(smooth([[17, 58], [22, 60.6], [34, 61], [46, 60.6], [51.6, 57.6]], 5), "#f0d7a4", 0.45);
    });
    layer(() => {
      ell(34, 16, 9.2, 4.6, BLK);
      ell(34, 15.6, 6, 2.8, "#08060e");
    });
    layer(() => {
      poly([[24, 15], [30, 15], [37, 34], [36, 61], [29, 61], [30, 36]], BLK, 2.2);
      strip([[26.2, 16], [32.6, 35], [32, 60]], "#625a7a", 0.45);
    });
    layer(() => {
      poly([[38, 15], [44, 15], [40, 33], [39, 61], [33, 61], [33, 35]], BLK, 2.2);
      strip([[41.6, 16], [36.6, 34], [36, 60]], "#625a7a", 0.45);
    });
    // ひも
    layer(() => {
      seg(33, 43, 29 + puff, 50.5, 1.05, 0.95, CORD);
      seg(36, 43, 41 - puff, 49.5, 1.05, 0.95, CORD);
      for (const [x, y] of [[29 + puff, 50.5], [41 - puff, 49.5]]) {
        for (let k = -1; k <= 1; k++) line(x, y, x + k * 0.9, y + 2.4, "#d0a978", 0.45);
        ell(x, y, 1.2, 1, CORD);
      }
    });
    layer(() => {
      ell(31.8, 41.8, 2.4, 1.6, CORD);
      ell(37.2, 41.8, 2.4, 1.6, CORD);
      ell(34.5, 42.2, 1.8, 2, CORD);
    });
  }
  // ふくらみは5段階を先に描いておく
  const coats = [-2, -1, 0, 1, 2].map(k => bake(() => coat(k * 0.4)));

  function scene(f, ph) {
    stamp(coats[Math.round(Math.sin(ph * 2) * 2) + 2]);
    fx(() => {
      for (let w = 0; w < 3; w++) {
        const bx = [9, 55.5, 59][w], by = [21, 19, 31][w], t = (f / N * 2 + w / 3) % 1;
        for (let k = 0; k < 24; k++) {
          const s = k / 24 * 9, y = by - t * 8 - s, x = bx + Math.sin(s * 0.8 - ph * 3 + w) * 1.8;
          const r = 0.85 * Math.sin(Math.PI * (k + 1) / 25) * (1 - t * 0.55);
          if (y > 3 && s < 9 - t * 6 && r > 0.22) {
            ell(x, y, r, r, "#b9bfd6");
            if (r > 0.45) ell(x - 0.2, y, r * 0.55, r * 0.55, "#f4f6fb");
          }
        }
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return dotera_hi;
},
function(){
const electronic_balance_hi = (() => {
  // 電子てんびん　12fps・48コマ
  const D = 68, N = 48;
  const size = 164, Z = size / D, W0 = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const HX = {};
  function hx(h) {
    let c = HX[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HX[h] = pack(n >> 16, n >> 8, n); }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗→明の色列から多段階の階調を作る
  function mat(list, tex, bias) {
    const src = list.split(" ").map(s => hx("#" + s)), n = 20, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex: tex || null, bias: bias || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    if (typeof m === "function") m = m(lx, ly, v, x, y);
    if (!m) return 0;
    if (typeof m === "number") return m;
    if (typeof m === "string") return hx(m);
    v += m.bias + (m.tex ? m.tex(lx, ly, x, y) : 0);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return m.r[k < 0 ? 0 : k > 19 ? 19 : k];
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
  // 質感（局所座標に貼るので、部品と一緒に動く）
  const tNoise = (s, a) => (x, y) => (vn(x * s, y * s) * 0.65 + vn(x * s * 2.3 + 5, y * s * 2.3 + 9) * 0.35 - 0.5) * a;
  const tStreak = (sx, sy, a) => (x, y) => (vn(x * sx, y * sy) - 0.5) * a;
  const tSpeck = (a, p) => (x, y) => { const h = h2(Math.floor(x * Z), Math.floor(y * Z)); return h > 1 - p ? a : h < p ? -a : 0; };
  const tWeave = a => (x, y) => {
    const X = Math.floor(x * Z), Y = Math.floor(y * Z);
    return (((X >> 1) + (Y >> 1)) & 1 ? a : -a) + (Y % 4 === 0 ? -a * 0.6 : 0);
  };
  const tWood = (f, a) => (x, y) => {
    const w = y * f + vn(x * 0.12, y * 0.3) * 5 + Math.sin(x * 0.17) * 0.9, s = w - Math.floor(w);
    return (s < 0.16 ? -a : s < 0.3 ? a * 0.5 : 0) + (vn(x * 0.5, y * 2) - 0.5) * a * 0.7;
  };
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  // 描画先（レイヤー）
  function mkL() { return { d: new Uint32Array(W0), x0: size, y0: size, x1: -1, y1: -1 }; }
  const MAIN = mkL(), pool = [];
  let cur = MAIN, depth = 0, atopOn = false;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function home() { xf(0, 0, 0, 0, 0); }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((e + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((b + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((f + 0.5) * Z) + 1);
    const L = cur, d = L.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (atopOn && !d[i]) continue;
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // すでに描いた所の上だけに塗る
  function atop(fn) { const p = atopOn; atopOn = true; fn(); atopOn = p; }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      return q >= 1 ? 0 : col(m, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function ring(cx, cy, rx, ry, t, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const p = (lx - cx) / (rx - t), r = (ly - cy) / (ry - t);
      if (p * p + r * r < 1) return 0;
      const e = Math.sqrt(q), inner = 1 - t / Math.min(rx, ry), s = cl((e - inner) / (1 - inner) * 2 - 1, -1, 1);
      return col(m, lt(nx / e * s * 0.8, ny / e * s * 0.8, Math.sqrt(1 - s * s * 0.6)), lx, ly, x, y);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, q = (px * px + py * py) / (r * r);
      return q > 1 ? 0 : col(m, lt(px / r, py / r, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  // なめらかな曲線の点列
  function smooth(p, k) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w) { const r = (w || 0.55) / 2; seg(x0, y0, x1, y1, r, r, c); }
  function strip(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, r) { ell(x, y, r || 0.45, r || 0.45, typeof c === "string" ? hx(c) : c); }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
      const n = cl((lx - x + 0.5) / w * 2 - 1, -1, 1);
      return col(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)), lx, ly, X, Y);
    });
  }
  // 角丸の面取り箱
  function box(x, y, w, h, rad, m, bev, base) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, b = bev === undefined ? 1.6 : bev;
    const B = base === undefined ? 0.64 : base;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - hw + rad, qy = Math.abs(py) - hh + rad;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let v = B - 0.13 * px / hw - 0.15 * py / hh;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * (px < 0 ? -1 : 1); ny = oy / len * (py < 0 ? -1 : 1); }
        else if (qx > qy) nx = px < 0 ? -1 : 1; else ny = py < 0 ? -1 : 1;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / b * 0.6);
      }
      return col(m, v, lx, ly, X, Y);
    });
  }
  // 多角形（左上が明るい面＋ふちの面取り）
  function poly(p, m, bev, vfn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + 1) % n];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * r[1] - r[0] * q[1];
    }
    const w = e - a || 1, h = f - b || 1, sg = area > 0 ? 1 : -1;
    const ed = p.map((q, i) => {
      const r = p[(i + 1) % n], ux = r[0] - q[0], uy = r[1] - q[1], l = Math.hypot(ux, uy) || 1;
      return [q[0], q[1], ux, uy, l * l, sg * uy / l, -sg * ux / l];
    });
    const B = bev === undefined ? 1.4 : bev;
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      let v = vfn ? vfn(lx, ly) : 0.64 - 0.22 * ((lx - a) / w - 0.5) - 0.26 * ((ly - b) / h - 0.5);
      if (B > 0) {
        let best = B * B, k = null;
        for (let i = 0; i < n; i++) {
          const s = ed[i], t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4], 0, 1);
          const dx = lx - s[0] - t * s[2], dy = ly - s[1] - t * s[3], d = dx * dx + dy * dy;
          if (d < best) { best = d; k = s; }
        }
        if (k) v += (-0.45 * k[5] - 0.6 * k[6]) * 0.36 * (1 - Math.sqrt(best) / B * 0.55);
      }
      return col(m, v, lx, ly, x, y);
    });
  }
  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.18, 26 + ((c >> 16) & 255) * 0.24); }
  // src を dst に重ねる。edge があれば境目に線を入れる
  function merge(dst, src, ox, oy, edge) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    const xa = Math.max(1, src.x0 + ox - 1), xb = Math.min(size - 2, src.x1 + ox + 1);
    const ya = Math.max(1, src.y0 + oy - 1), yb = Math.min(size - 2, src.y1 + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = (y - oy) * size + x - ox;
        if (s[j]) d[i] = s[j];
        else if (edge !== 0 && d[i] && (s[j - 1] || s[j + 1] || s[j - size] || s[j + size])) d[i] = edge ? hx(edge) : ink(d[i]);
      }
    }
    if (xa < dst.x0) dst.x0 = xa; if (xb > dst.x1) dst.x1 = xb; if (ya < dst.y0) dst.y0 = ya; if (yb > dst.y1) dst.y1 = yb;
  }
  function layer(fn, edge) {
    const base = cur, L = pool[depth] || (pool[depth] = mkL()), was = atopOn;
    wipe(L); cur = L; depth++; atopOn = false;
    fn();
    depth--; cur = base; atopOn = was;
    merge(base, L, 0, 0, edge);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) { const L = mkL(), base = cur; cur = L; home(); fn(); cur = base; return L; }
  function stamp(L, dx, dy, edge) { merge(cur, L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }
  // 一度描いた部品を回転・移動して重ねる
  function spin(L, a, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const s = [CA, SA, OX, OY, TX, TY];
    xf(a, ox, oy, tx, ty);
    shape(L.x0 / Z - 0.5, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5, (L.y1 + 1) / Z - 0.5,
      (lx, ly) => L.d[Math.floor((ly + 0.5) * Z) * size + Math.floor((lx + 0.5) * Z)]);
    [CA, SA, OX, OY, TX, TY] = s;
  }
  // 輪郭線のあとに描く効果（湯気・光・粒）
  function fx(fn) { post.push([fn, CA, SA, OX, OY, TX, TY]); }
  function glint(x, y, c, r) { fx(() => ell(x, y, r || 0.5, r || 0.5, hx(c))); }
  function sparkle(x, y, r, c, c2) {
    fx(() => {
      const k = r * 1.15 + 0.6;
      poly([[x - k, y], [x - 0.3, y - 0.3], [x, y - k], [x + 0.3, y - 0.3], [x + k, y], [x + 0.3, y + 0.3], [x, y + k], [x - 0.3, y + 0.3]], hx(c), 0);
      ell(x, y, 0.6, 0.6, hx(c2 || c));
    });
  }
  function begin() { wipe(MAIN); cur = MAIN; depth = 0; atopOn = false; post.length = 0; home(); }
  const OUT = mkL();
  function end() {
    const s = MAIN.d, o = OUT.d;
    o.set(s);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (s[i]) continue;
        const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
        if (n) o[i] = ink(n);
      }
    }
    cur = OUT;
    for (const p of post) {
      CA = p[1]; SA = p[2]; OX = p[3]; OY = p[4]; TX = p[5]; TY = p[6];
      p[0]();
    }
    data.set(o);
    ctx.putImageData(img, 0, 0);
  }

  // ここから絵の本体
  const CASE = mat("232640 3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff", tSpeck(0.035, 0.08));
  const STEEL = mat("232640 3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff", tStreak(0.15, 2.2, 0.2));
  const RUB = mat("08060e 1c1628 2c2640 443d5a 625a7a 8a83a0");
  const BTNT = mat("0c2c34 14454f 1f6b70 2f9a92 5cc7b2 a6ecd4 ffffff");
  const BTNR = mat("3a0612 6e0f24 a3192e d42b34 f25445 ff8a6e ffd0c0");
  const PAPER = mat("8e93b4 b9bfd6 dde2ee f4f6fb ffffff");
  const POWDER = mat("a0627a d992a4 f2c9cf fbe4dc fff6e8 ffffff", tSpeck(0.14, 0.16));
  const BACK = mat("8fb4d4 a8cbe4 cbe6f6 e8f7ff ffffff");

  const back = bake(() => {
    poly([[14, 12], [22, 6], [54, 6], [54, 38], [46, 44], [14, 44]], (x, y) => BACK, 0, (x, y) => {
      const d = (x - y + 200) % 14;
      return d < 2 ? 0.82 : d < 2.8 ? 0.66 : 0.52 - (y - 25) / 140;
    });
    for (const [a, b] of [[[22, 7], [22, 37]], [[22, 37], [53, 37]], [[15, 43], [22, 37]]]) {
      line(a[0], a[1], b[0], b[1], "#8fc4e8", 0.75);
      line(a[0] + 0.6, a[1] + 0.5, b[0] + 0.6, b[1] + 0.5, "#e8f7ff", 0.35);
    }
  });
  const base = bake(() => {
    layer(() => {
      box(12, 59, 6, 3, 1, RUB, 0.8);
      box(51, 59, 6, 3, 1, RUB, 0.8);
    });
    layer(() => {
      poly([[9, 46.5], [15, 40], [53, 40], [59.4, 46.5]], CASE, 1.2, (x, y) => 0.88 - (x - 10) / 260);
      box(9, 46.4, 51, 14, 2.2, CASE, 1.8, 0.56);
      line(10.5, 46.4, 57.5, 46.4, "#ffffff", 0.45);
      line(11, 58.2, 57, 58.2, "#646d8c", 0.4);
    });
    layer(() => {
      box(14, 49, 27, 9, 1.2, RUB, 0.9, 0.4);
    });
    layer(() => {
      ell(46, 53.2, 2.9, 2.9, RUB);
      ell(53, 53.2, 2.9, 2.9, RUB);
      ell(46, 53, 2.3, 2.3, BTNT);
      ell(53, 53, 2.3, 2.3, BTNR);
      dot(45.2, 52.2, "#ffffff", 0.45);
      dot(52.2, 52.2, "#ffffff", 0.45);
    });
  });
  const SEG = [0x77, 0x24, 0x5d, 0x6d, 0x2e, 0x6b, 0x7b, 0x25, 0x7f, 0x6f];
  function digit(x, y, n) {
    const m = SEG[n], c = b => (m & b) ? "#0c3a22" : "#5cc07e";
    const H = (yy, b) => poly([[x + 0.15, yy], [x + 0.55, yy - 0.4], [x + 2.35, yy - 0.4], [x + 2.75, yy], [x + 2.35, yy + 0.4], [x + 0.55, yy + 0.4]], c(b), 0);
    const V = (xx, yy, b) => poly([[xx, yy + 0.15], [xx + 0.4, yy + 0.55], [xx + 0.4, yy + 1.55], [xx, yy + 1.95], [xx - 0.4, yy + 1.55], [xx - 0.4, yy + 0.55]], c(b), 0);
    H(y, 1); V(x, y, 2); V(x + 2.9, y, 4); H(y + 2.1, 8); V(x, y + 2.1, 16); V(x + 2.9, y + 2.1, 32); H(y + 4.2, 64);
  }

  function scene(f, ph) {
    const dip = [0, 0, 1, 2, 2, 2, 1, 1][(f % 24) >> 1] || 0;
    stamp(back);
    stamp(base);
    // 表示窓
    box(15, 50, 25, 7, 0.4, f % 24 < 3 ? mat("6ed48a a8f0b0 d4ffd8") : mat("3e9c62 6ed48a a8f0b0"), 0.5, 0.56);
    const seed = f % 24 < 8 ? (f >> 1) : 5;
    for (let k = 0; k < 4; k++) digit(16.8 + k * 5.4, 51.2, (seed * (k + 3) + k * 3 + 1) % 10);
    dot(27, 55.6, "#0c3a22", 0.45);
    // 支柱と皿
    layer(() => cyl(30, 36 + dip, 8, 8 - dip, STEEL));
    layer(() => {
      ell(34, 35.6 + dip, 17.2, 5.1, STEEL);
      ell(34, 34 + dip, 17.1, 4.6, mat("646d8c 929cb6 c0c9da e9eef6 ffffff", tStreak(0.15, 2.2, 0.2), 0.12));
      ring(34, 34 + dip, 14, 3.6, 0.45, "#929cb6");
    });
    // 薬包紙と粉
    layer(() => {
      poly([[20, 34 + dip], [31, 29 + dip], [48, 33 + dip], [36, 39 + dip]], PAPER, 0.6, (x, y) => x < 34 ? 0.92 : 0.72);
      line(31, 29 + dip, 36, 39 + dip, "#b9bfd6", 0.45);
      line(20, 34 + dip, 48, 33 + dip, "#dde2ee", 0.35);
    });
    layer(() => {
      poly([[25.5, 35 + dip], [28, 32.6 + dip], [31, 28 + dip], [34, 25 + dip], [36, 26.6 + dip], [38, 29 + dip], [43, 34 + dip], [38, 35.6 + dip], [33, 36.2 + dip]],
        POWDER, 2, (x, y) => 0.78 - (x - 33) / 30 + (y - 30 - dip) / 90);
      strip([[34, 25.6 + dip], [33.4, 29 + dip], [35, 33 + dip]], "#f2c9cf", 0.5);
      dot(32, 30 + dip, "#ffffff", 0.6);
    }, "#b08a9a");
    dot(24, 36 + dip, "#f2c9cf", 0.45);
    dot(44.5, 35 + dip, "#fbe4dc", 0.45);
    // 風よけの手前の枠
    layer(() => {
      for (const [x, y, w, h] of [[12, 12, 2, 32], [46, 12, 2, 32], [54, 7, 1.4, 31], [12, 12, 36, 2]])
        box(x, y, w, h, 0.4, mat("4a80b0 8fc4e8 c4e4fa e4f6ff ffffff"), 0.6, 0.45);
      line(13, 12, 22, 6.4, "#e4f6ff", 0.8);
      line(47, 12, 54.4, 7, "#8fc4e8", 0.8);
    }, "#4a80b0");
    layer(() => box(27, 8.4, 11, 3.4, 1.2, STEEL, 1));
    const gx = (f * 2) % 48;
    if (gx < 22) {
      line(16, 18 + gx, 19.4, 14.6 + gx, "#ffffff", 0.75);
      line(17.6, 19.4 + gx, 19, 18 + gx, "#ffffff", 0.45);
      line(41.6, 16.4 + gx, 44.4, 13.6 + gx, "#ffffff", 0.55);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return electronic_balance_hi;
},
function(){
const syrup_medicine_spoon_hi = (() => {
  // シロップ薬と計量スプーン　12fps・48コマ
  const D = 68, N = 48;
  const size = 164, Z = size / D, W0 = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const HX = {};
  function hx(h) {
    let c = HX[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HX[h] = pack(n >> 16, n >> 8, n); }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗→明の色列から多段階の階調を作る
  function mat(list, tex, bias) {
    const src = list.split(" ").map(s => hx("#" + s)), n = 20, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex: tex || null, bias: bias || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    if (typeof m === "function") m = m(lx, ly, v, x, y);
    if (!m) return 0;
    if (typeof m === "number") return m;
    if (typeof m === "string") return hx(m);
    v += m.bias + (m.tex ? m.tex(lx, ly, x, y) : 0);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return m.r[k < 0 ? 0 : k > 19 ? 19 : k];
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
  // 質感（局所座標に貼るので、部品と一緒に動く）
  const tNoise = (s, a) => (x, y) => (vn(x * s, y * s) * 0.65 + vn(x * s * 2.3 + 5, y * s * 2.3 + 9) * 0.35 - 0.5) * a;
  const tStreak = (sx, sy, a) => (x, y) => (vn(x * sx, y * sy) - 0.5) * a;
  const tSpeck = (a, p) => (x, y) => { const h = h2(Math.floor(x * Z), Math.floor(y * Z)); return h > 1 - p ? a : h < p ? -a : 0; };
  const tWeave = a => (x, y) => {
    const X = Math.floor(x * Z), Y = Math.floor(y * Z);
    return (((X >> 1) + (Y >> 1)) & 1 ? a : -a) + (Y % 4 === 0 ? -a * 0.6 : 0);
  };
  const tWood = (f, a) => (x, y) => {
    const w = y * f + vn(x * 0.12, y * 0.3) * 5 + Math.sin(x * 0.17) * 0.9, s = w - Math.floor(w);
    return (s < 0.16 ? -a : s < 0.3 ? a * 0.5 : 0) + (vn(x * 0.5, y * 2) - 0.5) * a * 0.7;
  };
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  // 描画先（レイヤー）
  function mkL() { return { d: new Uint32Array(W0), x0: size, y0: size, x1: -1, y1: -1 }; }
  const MAIN = mkL(), pool = [];
  let cur = MAIN, depth = 0, atopOn = false;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function home() { xf(0, 0, 0, 0, 0); }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((e + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((b + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((f + 0.5) * Z) + 1);
    const L = cur, d = L.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (atopOn && !d[i]) continue;
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // すでに描いた所の上だけに塗る
  function atop(fn) { const p = atopOn; atopOn = true; fn(); atopOn = p; }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      return q >= 1 ? 0 : col(m, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function ring(cx, cy, rx, ry, t, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const p = (lx - cx) / (rx - t), r = (ly - cy) / (ry - t);
      if (p * p + r * r < 1) return 0;
      const e = Math.sqrt(q), inner = 1 - t / Math.min(rx, ry), s = cl((e - inner) / (1 - inner) * 2 - 1, -1, 1);
      return col(m, lt(nx / e * s * 0.8, ny / e * s * 0.8, Math.sqrt(1 - s * s * 0.6)), lx, ly, x, y);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, q = (px * px + py * py) / (r * r);
      return q > 1 ? 0 : col(m, lt(px / r, py / r, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  // なめらかな曲線の点列
  function smooth(p, k) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w) { const r = (w || 0.55) / 2; seg(x0, y0, x1, y1, r, r, c); }
  function strip(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, r) { ell(x, y, r || 0.45, r || 0.45, typeof c === "string" ? hx(c) : c); }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
      const n = cl((lx - x + 0.5) / w * 2 - 1, -1, 1);
      return col(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)), lx, ly, X, Y);
    });
  }
  // 角丸の面取り箱
  function box(x, y, w, h, rad, m, bev, base) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, b = bev === undefined ? 1.6 : bev;
    const B = base === undefined ? 0.64 : base;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - hw + rad, qy = Math.abs(py) - hh + rad;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let v = B - 0.13 * px / hw - 0.15 * py / hh;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * (px < 0 ? -1 : 1); ny = oy / len * (py < 0 ? -1 : 1); }
        else if (qx > qy) nx = px < 0 ? -1 : 1; else ny = py < 0 ? -1 : 1;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / b * 0.6);
      }
      return col(m, v, lx, ly, X, Y);
    });
  }
  // 多角形（左上が明るい面＋ふちの面取り）
  function poly(p, m, bev, vfn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + 1) % n];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * r[1] - r[0] * q[1];
    }
    const w = e - a || 1, h = f - b || 1, sg = area > 0 ? 1 : -1;
    const ed = p.map((q, i) => {
      const r = p[(i + 1) % n], ux = r[0] - q[0], uy = r[1] - q[1], l = Math.hypot(ux, uy) || 1;
      return [q[0], q[1], ux, uy, l * l, sg * uy / l, -sg * ux / l];
    });
    const B = bev === undefined ? 1.4 : bev;
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      let v = vfn ? vfn(lx, ly) : 0.64 - 0.22 * ((lx - a) / w - 0.5) - 0.26 * ((ly - b) / h - 0.5);
      if (B > 0) {
        let best = B * B, k = null;
        for (let i = 0; i < n; i++) {
          const s = ed[i], t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4], 0, 1);
          const dx = lx - s[0] - t * s[2], dy = ly - s[1] - t * s[3], d = dx * dx + dy * dy;
          if (d < best) { best = d; k = s; }
        }
        if (k) v += (-0.45 * k[5] - 0.6 * k[6]) * 0.36 * (1 - Math.sqrt(best) / B * 0.55);
      }
      return col(m, v, lx, ly, x, y);
    });
  }
  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.18, 26 + ((c >> 16) & 255) * 0.24); }
  // src を dst に重ねる。edge があれば境目に線を入れる
  function merge(dst, src, ox, oy, edge) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    const xa = Math.max(1, src.x0 + ox - 1), xb = Math.min(size - 2, src.x1 + ox + 1);
    const ya = Math.max(1, src.y0 + oy - 1), yb = Math.min(size - 2, src.y1 + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = (y - oy) * size + x - ox;
        if (s[j]) d[i] = s[j];
        else if (edge !== 0 && d[i] && (s[j - 1] || s[j + 1] || s[j - size] || s[j + size])) d[i] = edge ? hx(edge) : ink(d[i]);
      }
    }
    if (xa < dst.x0) dst.x0 = xa; if (xb > dst.x1) dst.x1 = xb; if (ya < dst.y0) dst.y0 = ya; if (yb > dst.y1) dst.y1 = yb;
  }
  function layer(fn, edge) {
    const base = cur, L = pool[depth] || (pool[depth] = mkL()), was = atopOn;
    wipe(L); cur = L; depth++; atopOn = false;
    fn();
    depth--; cur = base; atopOn = was;
    merge(base, L, 0, 0, edge);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) { const L = mkL(), base = cur; cur = L; home(); fn(); cur = base; return L; }
  function stamp(L, dx, dy, edge) { merge(cur, L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }
  // 一度描いた部品を回転・移動して重ねる
  function spin(L, a, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const s = [CA, SA, OX, OY, TX, TY];
    xf(a, ox, oy, tx, ty);
    shape(L.x0 / Z - 0.5, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5, (L.y1 + 1) / Z - 0.5,
      (lx, ly) => L.d[Math.floor((ly + 0.5) * Z) * size + Math.floor((lx + 0.5) * Z)]);
    [CA, SA, OX, OY, TX, TY] = s;
  }
  // 輪郭線のあとに描く効果（湯気・光・粒）
  function fx(fn) { post.push([fn, CA, SA, OX, OY, TX, TY]); }
  function glint(x, y, c, r) { fx(() => ell(x, y, r || 0.5, r || 0.5, hx(c))); }
  function sparkle(x, y, r, c, c2) {
    fx(() => {
      const k = r * 1.15 + 0.6;
      poly([[x - k, y], [x - 0.3, y - 0.3], [x, y - k], [x + 0.3, y - 0.3], [x + k, y], [x + 0.3, y + 0.3], [x, y + k], [x - 0.3, y + 0.3]], hx(c), 0);
      ell(x, y, 0.6, 0.6, hx(c2 || c));
    });
  }
  function begin() { wipe(MAIN); cur = MAIN; depth = 0; atopOn = false; post.length = 0; home(); }
  const OUT = mkL();
  function end() {
    const s = MAIN.d, o = OUT.d;
    o.set(s);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (s[i]) continue;
        const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
        if (n) o[i] = ink(n);
      }
    }
    cur = OUT;
    for (const p of post) {
      CA = p[1]; SA = p[2]; OX = p[3]; OY = p[4]; TX = p[5]; TY = p[6];
      p[0]();
    }
    data.set(o);
    ctx.putImageData(img, 0, 0);
  }

  // ここから絵の本体
  const AMBER = mat("1c0a06 3a1a10 62300f 8e4a14 b96a1c e59a3a ffd080", tStreak(1.1, 0.08, 0.1));
  const LABEL = mat("8e93b4 b9bfd6 dde2ee f4f6fb ffffff", tSpeck(0.025, 0.1));
  const BERRY = mat("4a0418 8a1030 c01e48 ea3c62 ff708a ffb0bc ffffff", tNoise(0.5, 0.08));
  const LEAF = mat("144a35 1f7040 35994a 62c255 a8e57a");
  const STEEL = mat("232640 3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff", tStreak(0.3, 1.4, 0.18));
  const CUP = mat("4a6488 7fa4c8 8fb0d0 b8d4ec dceefa ffffff");

  const bottle = bake(() => {
    xf(-2.1, 45, 19, 0, 0);
    layer(() => {
      cyl(36, 17, 19, 19, AMBER);
      ell(45.5, 35, 9.5, 3.5, AMBER);
      ell(45.5, 17.5, 9.5, 5, AMBER);
      cyl(41, 8, 9, 7, AMBER);
      box(40, 6, 11, 3, 1, AMBER, 0.9, 0.7);
      for (const y of [10.4, 12.4]) line(41, y, 49.4, y, "#62300f", 0.45);
    });
    layer(() => {
      cyl(36, 21, 19, 10, LABEL);
      line(36, 22, 54, 22, "#ea3c62", 0.6);
      line(36, 29.6, 54, 29.6, "#ea3c62", 0.6);
      // 苺の絵
      for (const x of [42, 49]) {
        poly([[x - 2.2, 24.8], [x, 24], [x + 2.2, 24.8], [x + 1.4, 27.2], [x, 28.8], [x - 1.4, 27.2]], BERRY, 1.2);
        poly([[x - 1.8, 24.4], [x, 23.2], [x + 1.8, 24.4], [x, 25.2]], LEAF, 0.4);
        dot(x - 0.6, 26, "#ffd84e", 0.3);
        dot(x + 0.8, 26.8, "#ffd84e", 0.3);
      }
    }, "#3a1a10");
    atop(() => {
      line(38, 15.6, 38, 20, "#e59a3a", 0.9);
      line(38, 31.6, 38, 35.6, "#e59a3a", 0.9);
      line(38, 22.6, 38, 29, "#ffffff", 0.9);
      line(42.4, 9, 42.4, 14, "#ffd080", 0.6);
    });
  });
  const spoon = bake(() => {
    layer(() => {
      seg(34, 47, 46, 50, 2.7, 2.2, STEEL);
      seg(46, 50, 58, 58, 2.2, 3.3, STEEL);
      line(36, 45.8, 46, 48.6, "#e9eef6", 0.6);
      line(46.6, 49, 57, 56, "#c0c9da", 0.6);
      ell(56.4, 57, 0.9, 0.8, "#3c4260");
    });
    layer(() => {
      poly([[8.8, 45], [39.2, 45], [37, 53], [32, 59], [24, 60], [16, 59], [11, 53]], CUP, 2,
        (x, y) => 0.7 + 0.28 * Math.exp(-((x - 15) ** 2) / 8) - (x - 24) / 45 - (y - 52) / 60);
      ell(24, 45, 15.6, 5.6, CUP);
      ell(24, 45.2, 13.6, 4.1, mat("4a6488 5c80aa 7fa4c8 8fb0d0"));
    });
  });

  function scene(f, ph) {
    const lvl = Math.sin(ph * 2);
    stamp(bottle);
    stamp(spoon);
    // 中の薬
    poly([[11.6, 49.6 + lvl], [36.4, 49.6 + lvl], [35, 53], [31, 57.4], [24, 58.4], [17, 57.4], [13, 53]], BERRY, 1.6,
      (x, y) => y < 51 + lvl ? 0.72 : 0.62 - (x - 20) / 50 - (y - 52) / 34);
    ell(24, 50 + lvl, 12.4, 1.9, "#ff708a");
    ell(24 + Math.sin(ph * 4) * 2, 50 + lvl, 4.4, 1, "#ffb0bc");
    // 目盛り
    for (let k = 0; k < 3; k++) {
      line(31, 47.2 + k * 4, k === 1 ? 35.6 : 34.4, 47.2 + k * 4, "#2a3458", 0.55);
      if (k < 2) line(32.4, 49.2 + k * 4, 34.6, 49.2 + k * 4, "#2a3458", 0.4);
    }
    line(14, 48, 14.6, 53, "#ffffff", 0.9);
    dot(15.4, 55.4, "#ffffff", 0.5);
    strip(smooth([[8.8, 45], [13, 49], [24, 50.6], [35, 49], [39.2, 45]], 6), "#dceefa", 0.5);
    // 注ぐ薬の流れ
    const p = smooth([[32.4, 26.8], [27, 29], [24, 33], [23, 39], [23, 49.4 + lvl]], 5);
    layer(() => {
      for (let i = 1; i < p.length; i++) {
        const w0 = 2 + Math.sin(ph * 6 + i * 0.7) * 0.35, w1 = 2 + Math.sin(ph * 6 + (i + 1) * 0.7) * 0.35;
        seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w0, w1, BERRY);
      }
      ell(23, 49.6 + lvl, 3.6 + Math.sin(ph * 6) * 0.4, 1.4, BERRY);
    }, "#8a1030");
    for (let k = 0; k < 3; k++) {
      const y = 31 + ((f * 2 + k * 6) % 18);
      line(22.3, y, 22.3, y + 1.6, "#ffb0bc", 0.55);
    }
    // 艶の滴
    const d = f % 24, dy = d < 12 ? 0 : (d - 12) * 0.9;
    if (d < 21) {
      layer(() => {
        const ry = d < 12 ? 1.5 + d * 0.16 : 2.8;
        poly([[8, 47.6 + dy], [9.5, 44.8 + dy + (d < 12 ? 0.8 : 0)], [11, 47.6 + dy]], "#ea3c62", 0);
        ell(9.5, 48.2 + dy, 2.1, ry, BERRY);
        dot(8.8, 47.4 + dy, "#ffffff", 0.45);
      }, "#8a1030");
    }
    if (f % 16 < 8) sparkle(55, 39, f % 16 < 4 ? 2 : 1, "#ffffff");
    sparkle(8, 24, (f >> 3) % 3, "#ff708a", "#ffb0bc");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return syrup_medicine_spoon_hi;
},
function(){
const bun_hair_hi = (() => {
  // お団子ヘア　12fps・48コマ
  const D = 72, N = 48;
  const size = 164, Z = size / D, W0 = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const HX = {};
  function hx(h) {
    let c = HX[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HX[h] = pack(n >> 16, n >> 8, n); }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗→明の色列から多段階の階調を作る
  function mat(list, tex, bias) {
    const src = list.split(" ").map(s => hx("#" + s)), n = 20, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex: tex || null, bias: bias || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    if (typeof m === "function") m = m(lx, ly, v, x, y);
    if (!m) return 0;
    if (typeof m === "number") return m;
    if (typeof m === "string") return hx(m);
    v += m.bias + (m.tex ? m.tex(lx, ly, x, y) : 0);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return m.r[k < 0 ? 0 : k > 19 ? 19 : k];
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
  // 質感（局所座標に貼るので、部品と一緒に動く）
  const tNoise = (s, a) => (x, y) => (vn(x * s, y * s) * 0.65 + vn(x * s * 2.3 + 5, y * s * 2.3 + 9) * 0.35 - 0.5) * a;
  const tStreak = (sx, sy, a) => (x, y) => (vn(x * sx, y * sy) - 0.5) * a;
  const tSpeck = (a, p) => (x, y) => { const h = h2(Math.floor(x * Z), Math.floor(y * Z)); return h > 1 - p ? a : h < p ? -a : 0; };
  const tWeave = a => (x, y) => {
    const X = Math.floor(x * Z), Y = Math.floor(y * Z);
    return (((X >> 1) + (Y >> 1)) & 1 ? a : -a) + (Y % 4 === 0 ? -a * 0.6 : 0);
  };
  const tWood = (f, a) => (x, y) => {
    const w = y * f + vn(x * 0.12, y * 0.3) * 5 + Math.sin(x * 0.17) * 0.9, s = w - Math.floor(w);
    return (s < 0.16 ? -a : s < 0.3 ? a * 0.5 : 0) + (vn(x * 0.5, y * 2) - 0.5) * a * 0.7;
  };
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  // 描画先（レイヤー）
  function mkL() { return { d: new Uint32Array(W0), x0: size, y0: size, x1: -1, y1: -1 }; }
  const MAIN = mkL(), pool = [];
  let cur = MAIN, depth = 0, atopOn = false;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function home() { xf(0, 0, 0, 0, 0); }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((e + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((b + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((f + 0.5) * Z) + 1);
    const L = cur, d = L.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (atopOn && !d[i]) continue;
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // すでに描いた所の上だけに塗る
  function atop(fn) { const p = atopOn; atopOn = true; fn(); atopOn = p; }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      return q >= 1 ? 0 : col(m, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function ring(cx, cy, rx, ry, t, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const p = (lx - cx) / (rx - t), r = (ly - cy) / (ry - t);
      if (p * p + r * r < 1) return 0;
      const e = Math.sqrt(q), inner = 1 - t / Math.min(rx, ry), s = cl((e - inner) / (1 - inner) * 2 - 1, -1, 1);
      return col(m, lt(nx / e * s * 0.8, ny / e * s * 0.8, Math.sqrt(1 - s * s * 0.6)), lx, ly, x, y);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, q = (px * px + py * py) / (r * r);
      return q > 1 ? 0 : col(m, lt(px / r, py / r, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  // なめらかな曲線の点列
  function smooth(p, k) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w) { const r = (w || 0.55) / 2; seg(x0, y0, x1, y1, r, r, c); }
  function strip(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, r) { ell(x, y, r || 0.45, r || 0.45, typeof c === "string" ? hx(c) : c); }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
      const n = cl((lx - x + 0.5) / w * 2 - 1, -1, 1);
      return col(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)), lx, ly, X, Y);
    });
  }
  // 角丸の面取り箱
  function box(x, y, w, h, rad, m, bev, base) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, b = bev === undefined ? 1.6 : bev;
    const B = base === undefined ? 0.64 : base;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - hw + rad, qy = Math.abs(py) - hh + rad;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let v = B - 0.13 * px / hw - 0.15 * py / hh;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * (px < 0 ? -1 : 1); ny = oy / len * (py < 0 ? -1 : 1); }
        else if (qx > qy) nx = px < 0 ? -1 : 1; else ny = py < 0 ? -1 : 1;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / b * 0.6);
      }
      return col(m, v, lx, ly, X, Y);
    });
  }
  // 多角形（左上が明るい面＋ふちの面取り）
  function poly(p, m, bev, vfn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + 1) % n];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * r[1] - r[0] * q[1];
    }
    const w = e - a || 1, h = f - b || 1, sg = area > 0 ? 1 : -1;
    const ed = p.map((q, i) => {
      const r = p[(i + 1) % n], ux = r[0] - q[0], uy = r[1] - q[1], l = Math.hypot(ux, uy) || 1;
      return [q[0], q[1], ux, uy, l * l, sg * uy / l, -sg * ux / l];
    });
    const B = bev === undefined ? 1.4 : bev;
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      let v = vfn ? vfn(lx, ly) : 0.64 - 0.22 * ((lx - a) / w - 0.5) - 0.26 * ((ly - b) / h - 0.5);
      if (B > 0) {
        let best = B * B, k = null;
        for (let i = 0; i < n; i++) {
          const s = ed[i], t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4], 0, 1);
          const dx = lx - s[0] - t * s[2], dy = ly - s[1] - t * s[3], d = dx * dx + dy * dy;
          if (d < best) { best = d; k = s; }
        }
        if (k) v += (-0.45 * k[5] - 0.6 * k[6]) * 0.36 * (1 - Math.sqrt(best) / B * 0.55);
      }
      return col(m, v, lx, ly, x, y);
    });
  }
  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.18, 26 + ((c >> 16) & 255) * 0.24); }
  // src を dst に重ねる。edge があれば境目に線を入れる
  function merge(dst, src, ox, oy, edge) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    const xa = Math.max(1, src.x0 + ox - 1), xb = Math.min(size - 2, src.x1 + ox + 1);
    const ya = Math.max(1, src.y0 + oy - 1), yb = Math.min(size - 2, src.y1 + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = (y - oy) * size + x - ox;
        if (s[j]) d[i] = s[j];
        else if (edge !== 0 && d[i] && (s[j - 1] || s[j + 1] || s[j - size] || s[j + size])) d[i] = edge ? hx(edge) : ink(d[i]);
      }
    }
    if (xa < dst.x0) dst.x0 = xa; if (xb > dst.x1) dst.x1 = xb; if (ya < dst.y0) dst.y0 = ya; if (yb > dst.y1) dst.y1 = yb;
  }
  function layer(fn, edge) {
    const base = cur, L = pool[depth] || (pool[depth] = mkL()), was = atopOn;
    wipe(L); cur = L; depth++; atopOn = false;
    fn();
    depth--; cur = base; atopOn = was;
    merge(base, L, 0, 0, edge);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) { const L = mkL(), base = cur; cur = L; home(); fn(); cur = base; return L; }
  function stamp(L, dx, dy, edge) { merge(cur, L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }
  // 一度描いた部品を回転・移動して重ねる
  function spin(L, a, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const s = [CA, SA, OX, OY, TX, TY];
    xf(a, ox, oy, tx, ty);
    shape(L.x0 / Z - 0.5, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5, (L.y1 + 1) / Z - 0.5,
      (lx, ly) => L.d[Math.floor((ly + 0.5) * Z) * size + Math.floor((lx + 0.5) * Z)]);
    [CA, SA, OX, OY, TX, TY] = s;
  }
  // 輪郭線のあとに描く効果（湯気・光・粒）
  function fx(fn) { post.push([fn, CA, SA, OX, OY, TX, TY]); }
  function glint(x, y, c, r) { fx(() => ell(x, y, r || 0.5, r || 0.5, hx(c))); }
  function sparkle(x, y, r, c, c2) {
    fx(() => {
      const k = r * 1.15 + 0.6;
      poly([[x - k, y], [x - 0.3, y - 0.3], [x, y - k], [x + 0.3, y - 0.3], [x + k, y], [x + 0.3, y + 0.3], [x, y + k], [x - 0.3, y + 0.3]], hx(c), 0);
      ell(x, y, 0.6, 0.6, hx(c2 || c));
    });
  }
  function begin() { wipe(MAIN); cur = MAIN; depth = 0; atopOn = false; post.length = 0; home(); }
  const OUT = mkL();
  function end() {
    const s = MAIN.d, o = OUT.d;
    o.set(s);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (s[i]) continue;
        const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
        if (n) o[i] = ink(n);
      }
    }
    cur = OUT;
    for (const p of post) {
      CA = p[1]; SA = p[2]; OX = p[3]; OY = p[4]; TX = p[5]; TY = p[6];
      p[0]();
    }
    data.set(o);
    ctx.putImageData(img, 0, 0);
  }

  // ここから絵の本体
  const HAIR = mat("0a0812 14101e 241c34 38304e 554c70 7c74a0 aca4d0", tStreak(2.1, 0.22, 0.24));
  const BUN = mat("0a0812 14101e 241c34 38304e 554c70 7c74a0 aca4d0", tSpeck(0.04, 0.08));
  const SKIN = mat("6a3430 9a5648 c77a60 eda27e ffc59e ffe2c6 fff4e4", tSpeck(0.025, 0.05));
  const RED = mat("3a0612 6e0f24 a3192e d42b34 f25445 ff8a6e ffd0c0", tWeave(0.04));
  const GOLD = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffff");

  const back = bake(() => {
    ell(34, 37, 21.2, 20.2, HAIR);
    ell(16, 46, 5.2, 10.4, HAIR);
    ell(52, 46, 5.2, 10.4, HAIR);
  });
  const face = bake(() => {
    layer(() => {
      ell(34, 58, 6.2, 4.4, SKIN);
      ell(18, 44, 3, 4, SKIN);
      ell(50, 44, 3, 4, SKIN);
      ell(34, 43, 16.1, 15.1, mat("9a5648 c77a60 eda27e ffc59e ffe2c6 fff4e4", null, 0.1));
    });
    layer(() => {
      poly([[17, 40], [18, 34], [19, 30], [22, 26.6], [26, 24], [34, 22.6], [42, 24], [46, 26.6], [49, 30], [50.4, 35], [51, 40], [46, 34], [43, 37], [38, 32], [34, 37], [29, 32], [24, 37], [21, 34]], HAIR, 1.4);
      ell(34, 27, 13, 4.2, HAIR);
      strip(smooth([[22, 31], [27, 26.4], [36, 24.8], [43, 27]], 6), "#7c74a0", 0.7);
      strip(smooth([[25, 30], [29, 27.6], [33, 27]], 6), "#aca4d0", 0.45);
      for (const [a, b, c, d] of [[34, 26, 34, 34], [41, 28, 43, 35], [27, 28, 24, 35]]) line(a, b, c, d, "#14101e", 0.45);
    }, "#14101e");
    ell(22, 50, 3.2, 1.9, "#ff90a8");
    ell(46, 50, 3.2, 1.9, "#ff90a8");
    for (const x of [20.6, 22.4, 44.6, 46.4]) line(x, 50.6, x + 1, 49.2, "#e4628a", 0.35);
    dot(34, 47.6, "#c77a60", 0.5);
    poly([[31, 51.2], [37, 51.2], [35.4, 53.6], [32.6, 53.6]], "#8a2c34", 0);
    line(32.4, 51.6, 35.6, 51.6, "#ffffff", 0.4);
    // 襟
    layer(() => {
      poly([[21, 63], [26, 58], [34, 62], [42, 58], [47, 63]], RED, 1.2);
      strip([[26.4, 58.8], [34, 63]], "#f4f6fb", 0.8);
      strip([[41.6, 58.8], [34, 63]], "#f4f6fb", 0.8);
      for (const [x, y] of [[25, 61.4], [43, 61.4]]) { ell(x, y, 0.9, 0.9, GOLD); }
    });
  });

  function scene(f, ph) {
    const b = Math.sin(ph * 2), squash = b * 1.1;
    stamp(back);
    const bun = (cx, m) => {
      const cy = 16 + squash * 0.9, rx = 11 + squash * 0.6, ry = 10.5 - squash * 0.6;
      layer(() => {
        ell(cx, cy, rx, ry, BUN);
        atop(() => {
          const swirl = [];
          for (let k = 0; k <= 34; k++) {
            const a = m * k * 0.34 + 2.2, r = 9.4 - k * 0.25;
            swirl.push([cx + Math.cos(a) * r * rx / 11, cy + Math.sin(a) * r * ry / 11]);
          }
          strip(swirl, "#14101e", 0.55);
          const shine = [];
          for (let k = 0; k <= 8; k++) {
            const a = 3.6 + k * 0.2;
            shine.push([cx + Math.cos(a) * 6.8, cy + Math.sin(a) * 6.8 * ry / rx]);
          }
          strip(shine, "#aca4d0", 0.9);
          dot(shine[2][0], shine[2][1], "#e4e0ff", 0.6);
        });
      });
      layer(() => {
        seg(cx - 7.4, cy + 6.8, cx, cy + 9.4, 1.9, 2.1, RED);
        seg(cx, cy + 9.4, cx + 7.4, cy + 6.8, 2.1, 1.9, RED);
        strip([[cx - 6, cy + 6.8], [cx, cy + 8.8], [cx + 6, cy + 6.8]], "#ff8a6e", 0.5);
        for (const k of [-4, 0, 4]) dot(cx + k, cy + (k ? 8.6 : 9.8), "#ffd84e", 0.55);
      });
    };
    bun(19, 1);
    bun(49, -1);
    stamp(face);
    const blink = f % 48 >= 34 && f % 48 < 37;
    for (const x of [27, 41]) {
      if (blink) strip(smooth([[x - 3, 44], [x, 45.8], [x + 3, 44]], 5), "#251728", 0.8);
      else {
        ell(x, 44, 3.1, 3.9, "#251728");
        ell(x, 45.4, 2.2, 2, "#554c70");
        ell(x, 44.4, 1.6, 2.1, "#14101e");
        ell(x - 1.1, 42.3, 1.15, 1.3, "#ffffff");
        dot(x + 1.2, 46, "#ff90a8", 0.6);
        strip(smooth([[x - 3.4, 41.4], [x, 39.8], [x + 3.4, 41.4]], 5), "#251728", 0.7);
        strip([[x - 2.8, 38], [x + 2, 37.8]], "#38304e", 0.6);
      }
    }
    // 飾り紐の房
    const tassel = (x, m) => {
      const s = Math.sin(ph * 2 - 1.2) * 2.5 * m, y = 24 + squash;
      const e = x + m * 2 + s;
      layer(() => {
        path(smooth([[x, y], [x + m * 2 + s * 0.5, y + 9], [e, y + 17]], 6), 1.4, 1.2, RED);
        ell(x, y, 2.9, 2.9, RED);
        dot(x - 0.9, y - 0.9, "#ffd0c0", 0.6);
        ell(e, y + 18, 2.3, 2.1, GOLD);
        poly([[e - 1.8, y + 19.4], [e + 1.8, y + 19.4], [e + 3.1, y + 26], [e - 3.1, y + 26]], RED, 1);
        for (let k = -2; k <= 2; k++) line(e + k * 0.6, y + 20.4, e + k * 1.2, y + 26, k & 1 ? "#6e0f24" : "#ff8a6e", 0.35);
        line(e - 1.6, y + 20, e + 1.6, y + 20, "#ffd84e", 0.55);
      });
    };
    tassel(11, -1);
    tassel(57, 1);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return bun_hair_hi;
},
function(){
const peg_solitaire_hi = (() => {
  // ペグソリティア　12fps・48コマ
  const D = 72, N = 48;
  const size = 164, Z = size / D, W0 = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const HX = {};
  function hx(h) {
    let c = HX[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HX[h] = pack(n >> 16, n >> 8, n); }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗→明の色列から多段階の階調を作る
  function mat(list, tex, bias) {
    const src = list.split(" ").map(s => hx("#" + s)), n = 20, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex: tex || null, bias: bias || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    if (typeof m === "function") m = m(lx, ly, v, x, y);
    if (!m) return 0;
    if (typeof m === "number") return m;
    if (typeof m === "string") return hx(m);
    v += m.bias + (m.tex ? m.tex(lx, ly, x, y) : 0);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return m.r[k < 0 ? 0 : k > 19 ? 19 : k];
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
  // 質感（局所座標に貼るので、部品と一緒に動く）
  const tNoise = (s, a) => (x, y) => (vn(x * s, y * s) * 0.65 + vn(x * s * 2.3 + 5, y * s * 2.3 + 9) * 0.35 - 0.5) * a;
  const tStreak = (sx, sy, a) => (x, y) => (vn(x * sx, y * sy) - 0.5) * a;
  const tSpeck = (a, p) => (x, y) => { const h = h2(Math.floor(x * Z), Math.floor(y * Z)); return h > 1 - p ? a : h < p ? -a : 0; };
  const tWeave = a => (x, y) => {
    const X = Math.floor(x * Z), Y = Math.floor(y * Z);
    return (((X >> 1) + (Y >> 1)) & 1 ? a : -a) + (Y % 4 === 0 ? -a * 0.6 : 0);
  };
  const tWood = (f, a) => (x, y) => {
    const w = y * f + vn(x * 0.12, y * 0.3) * 5 + Math.sin(x * 0.17) * 0.9, s = w - Math.floor(w);
    return (s < 0.16 ? -a : s < 0.3 ? a * 0.5 : 0) + (vn(x * 0.5, y * 2) - 0.5) * a * 0.7;
  };
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  // 描画先（レイヤー）
  function mkL() { return { d: new Uint32Array(W0), x0: size, y0: size, x1: -1, y1: -1 }; }
  const MAIN = mkL(), pool = [];
  let cur = MAIN, depth = 0, atopOn = false;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function home() { xf(0, 0, 0, 0, 0); }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((e + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((b + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((f + 0.5) * Z) + 1);
    const L = cur, d = L.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (atopOn && !d[i]) continue;
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // すでに描いた所の上だけに塗る
  function atop(fn) { const p = atopOn; atopOn = true; fn(); atopOn = p; }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      return q >= 1 ? 0 : col(m, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function ring(cx, cy, rx, ry, t, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const p = (lx - cx) / (rx - t), r = (ly - cy) / (ry - t);
      if (p * p + r * r < 1) return 0;
      const e = Math.sqrt(q), inner = 1 - t / Math.min(rx, ry), s = cl((e - inner) / (1 - inner) * 2 - 1, -1, 1);
      return col(m, lt(nx / e * s * 0.8, ny / e * s * 0.8, Math.sqrt(1 - s * s * 0.6)), lx, ly, x, y);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, q = (px * px + py * py) / (r * r);
      return q > 1 ? 0 : col(m, lt(px / r, py / r, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  // なめらかな曲線の点列
  function smooth(p, k) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w) { const r = (w || 0.55) / 2; seg(x0, y0, x1, y1, r, r, c); }
  function strip(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, r) { ell(x, y, r || 0.45, r || 0.45, typeof c === "string" ? hx(c) : c); }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
      const n = cl((lx - x + 0.5) / w * 2 - 1, -1, 1);
      return col(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)), lx, ly, X, Y);
    });
  }
  // 角丸の面取り箱
  function box(x, y, w, h, rad, m, bev, base) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, b = bev === undefined ? 1.6 : bev;
    const B = base === undefined ? 0.64 : base;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - hw + rad, qy = Math.abs(py) - hh + rad;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let v = B - 0.13 * px / hw - 0.15 * py / hh;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * (px < 0 ? -1 : 1); ny = oy / len * (py < 0 ? -1 : 1); }
        else if (qx > qy) nx = px < 0 ? -1 : 1; else ny = py < 0 ? -1 : 1;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / b * 0.6);
      }
      return col(m, v, lx, ly, X, Y);
    });
  }
  // 多角形（左上が明るい面＋ふちの面取り）
  function poly(p, m, bev, vfn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + 1) % n];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * r[1] - r[0] * q[1];
    }
    const w = e - a || 1, h = f - b || 1, sg = area > 0 ? 1 : -1;
    const ed = p.map((q, i) => {
      const r = p[(i + 1) % n], ux = r[0] - q[0], uy = r[1] - q[1], l = Math.hypot(ux, uy) || 1;
      return [q[0], q[1], ux, uy, l * l, sg * uy / l, -sg * ux / l];
    });
    const B = bev === undefined ? 1.4 : bev;
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      let v = vfn ? vfn(lx, ly) : 0.64 - 0.22 * ((lx - a) / w - 0.5) - 0.26 * ((ly - b) / h - 0.5);
      if (B > 0) {
        let best = B * B, k = null;
        for (let i = 0; i < n; i++) {
          const s = ed[i], t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4], 0, 1);
          const dx = lx - s[0] - t * s[2], dy = ly - s[1] - t * s[3], d = dx * dx + dy * dy;
          if (d < best) { best = d; k = s; }
        }
        if (k) v += (-0.45 * k[5] - 0.6 * k[6]) * 0.36 * (1 - Math.sqrt(best) / B * 0.55);
      }
      return col(m, v, lx, ly, x, y);
    });
  }
  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.18, 26 + ((c >> 16) & 255) * 0.24); }
  // src を dst に重ねる。edge があれば境目に線を入れる
  function merge(dst, src, ox, oy, edge) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    const xa = Math.max(1, src.x0 + ox - 1), xb = Math.min(size - 2, src.x1 + ox + 1);
    const ya = Math.max(1, src.y0 + oy - 1), yb = Math.min(size - 2, src.y1 + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = (y - oy) * size + x - ox;
        if (s[j]) d[i] = s[j];
        else if (edge !== 0 && d[i] && (s[j - 1] || s[j + 1] || s[j - size] || s[j + size])) d[i] = edge ? hx(edge) : ink(d[i]);
      }
    }
    if (xa < dst.x0) dst.x0 = xa; if (xb > dst.x1) dst.x1 = xb; if (ya < dst.y0) dst.y0 = ya; if (yb > dst.y1) dst.y1 = yb;
  }
  function layer(fn, edge) {
    const base = cur, L = pool[depth] || (pool[depth] = mkL()), was = atopOn;
    wipe(L); cur = L; depth++; atopOn = false;
    fn();
    depth--; cur = base; atopOn = was;
    merge(base, L, 0, 0, edge);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) { const L = mkL(), base = cur; cur = L; home(); fn(); cur = base; return L; }
  function stamp(L, dx, dy, edge) { merge(cur, L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }
  // 一度描いた部品を回転・移動して重ねる
  function spin(L, a, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const s = [CA, SA, OX, OY, TX, TY];
    xf(a, ox, oy, tx, ty);
    shape(L.x0 / Z - 0.5, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5, (L.y1 + 1) / Z - 0.5,
      (lx, ly) => L.d[Math.floor((ly + 0.5) * Z) * size + Math.floor((lx + 0.5) * Z)]);
    [CA, SA, OX, OY, TX, TY] = s;
  }
  // 輪郭線のあとに描く効果（湯気・光・粒）
  function fx(fn) { post.push([fn, CA, SA, OX, OY, TX, TY]); }
  function glint(x, y, c, r) { fx(() => ell(x, y, r || 0.5, r || 0.5, hx(c))); }
  function sparkle(x, y, r, c, c2) {
    fx(() => {
      const k = r * 1.15 + 0.6;
      poly([[x - k, y], [x - 0.3, y - 0.3], [x, y - k], [x + 0.3, y - 0.3], [x + k, y], [x + 0.3, y + 0.3], [x, y + k], [x - 0.3, y + 0.3]], hx(c), 0);
      ell(x, y, 0.6, 0.6, hx(c2 || c));
    });
  }
  function begin() { wipe(MAIN); cur = MAIN; depth = 0; atopOn = false; post.length = 0; home(); }
  const OUT = mkL();
  function end() {
    const s = MAIN.d, o = OUT.d;
    o.set(s);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (s[i]) continue;
        const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
        if (n) o[i] = ink(n);
      }
    }
    cur = OUT;
    for (const p of post) {
      CA = p[1]; SA = p[2]; OX = p[3]; OY = p[4]; TX = p[5]; TY = p[6];
      p[0]();
    }
    data.set(o);
    ctx.putImageData(img, 0, 0);
  }

  // ここから絵の本体
  const TOP = mat("3d2018 5e3320 874d28 b27038 d89a55 f0bc78 ffe0a8", tWood(0.75, 0.14));
  const SIDE = mat("1c0c08 3d2018 5e3320 874d28 b27038", tWood(1.1, 0.12));
  const GEM = [
    "3a0612 6e0f24 a3192e d42b34 f25445 ff8a6e ffd8c8", "0c1440 1c2a66 27479a 3670cc 56a2ec 9ed4ff e4f6ff",
    "0a2a20 144a35 1f7040 35994a 62c255 a8e57a e8ffc0", "5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffff",
    "1e1236 33204f 52337a 7a50a8 a878d0 d6aef0 f8e4ff"
  ].map(s => mat(s));
  const pos = (c, r) => [13 + c * 7, 11 + r * 7];
  const valid = (c, r) => (c >= 2 && c <= 4) || (r >= 2 && r <= 4);
  const jumps = [[[3, 1], [3, 3]], [[1, 2], [3, 2]], [[2, 0], [2, 2]], [[1, 4], [1, 2]]];

  const board = bake(() => {
    const cross = (dy, m, bev) => poly([[24, 3 + dy], [44, 3 + dy], [47, 6 + dy], [47, 20 + dy], [61, 20 + dy], [63.4, 23 + dy], [63.4, 42 + dy],
      [60, 45.4 + dy], [47, 45.4 + dy], [47, 58 + dy], [44, 60.4 + dy], [24, 60.4 + dy], [21, 58 + dy], [21, 45.4 + dy],
      [8, 45.4 + dy], [4.6, 42 + dy], [4.6, 23 + dy], [8, 20 + dy], [21, 20 + dy], [21, 6 + dy]], m, bev);
    cross(3, SIDE, 1);
    layer(() => cross(0, TOP, 2.2), "#3d2018");
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
      if (!valid(c, r)) continue;
      const p = pos(c, r);
      ell(p[0], p[1] + 1.4, 3, 2.8, "#f0bc78");
      ell(p[0], p[1] + 0.9, 2.9, 2.6, "#3d2018");
      ell(p[0], p[1] + 1.6, 2, 1.6, "#5e3320");
    }
  });
  const pegs = GEM.map(m => bake(() => {
    ell(20, 20, 3.35, 3.35, m);
    ell(18.9, 18.8, 1.05, 0.85, "#ffffff");
    dot(21.6, 21.8, m, 0.55);
  }));

  function scene(f, ph) {
    stamp(board);
    const has = {};
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if (valid(c, r)) has[c + "," + r] = !(c === 3 && r === 3);
    const step = Math.floor(f / 12), t = f % 12;
    const midOf = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    for (let k = 0; k < step; k++) {
      const [a, b] = jumps[k];
      has[a] = false; has[b] = true; has[midOf(a, b)] = false;
    }
    const [a, b] = jumps[step], mid = midOf(a, b);
    has[a] = false;
    if (t >= 7) has[mid] = false;
    const peg = (x, y, k) => stamp(pegs[k], x - 20, y - 20);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
      if (has[c + "," + r]) {
        const p = pos(c, r);
        peg(p[0], p[1] - 1, (c + r * 2) % 5);
      }
    }
    const u = cl((t - 2) / 8, 0, 1), p = pos(a[0], a[1]), q = pos(b[0], b[1]);
    const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u, lift = Math.sin(u * Math.PI) * 6;
    if (lift > 1) ell(x, y + 1.2, 3, 2, "#5e3320");
    peg(x, y - 1 - lift, (a[0] + a[1] * 2) % 5);
    if (t >= 7) {
      const m = pos(mid[0], mid[1]), rr = t - 6;
      fx(() => {
        for (let k = 0; k < 6; k++) {
          const an = k * Math.PI / 3;
          line(m[0] + Math.cos(an) * rr * 0.8, m[1] + Math.sin(an) * rr * 0.8, m[0] + Math.cos(an) * (rr + 0.8), m[1] + Math.sin(an) * (rr + 0.8), k & 1 ? "#ffffff" : "#fff3a0", 0.6);
        }
      });
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return peg_solitaire_hi;
},
function(){
const pet_camera_hi = (() => {
  // 見守りペットカメラ　12fps・48コマ
  const D = 72, N = 48;
  const size = 164, Z = size / D, W0 = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const HX = {};
  function hx(h) {
    let c = HX[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HX[h] = pack(n >> 16, n >> 8, n); }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗→明の色列から多段階の階調を作る
  function mat(list, tex, bias) {
    const src = list.split(" ").map(s => hx("#" + s)), n = 20, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex: tex || null, bias: bias || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    if (typeof m === "function") m = m(lx, ly, v, x, y);
    if (!m) return 0;
    if (typeof m === "number") return m;
    if (typeof m === "string") return hx(m);
    v += m.bias + (m.tex ? m.tex(lx, ly, x, y) : 0);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return m.r[k < 0 ? 0 : k > 19 ? 19 : k];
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
  // 質感（局所座標に貼るので、部品と一緒に動く）
  const tNoise = (s, a) => (x, y) => (vn(x * s, y * s) * 0.65 + vn(x * s * 2.3 + 5, y * s * 2.3 + 9) * 0.35 - 0.5) * a;
  const tStreak = (sx, sy, a) => (x, y) => (vn(x * sx, y * sy) - 0.5) * a;
  const tSpeck = (a, p) => (x, y) => { const h = h2(Math.floor(x * Z), Math.floor(y * Z)); return h > 1 - p ? a : h < p ? -a : 0; };
  const tWeave = a => (x, y) => {
    const X = Math.floor(x * Z), Y = Math.floor(y * Z);
    return (((X >> 1) + (Y >> 1)) & 1 ? a : -a) + (Y % 4 === 0 ? -a * 0.6 : 0);
  };
  const tWood = (f, a) => (x, y) => {
    const w = y * f + vn(x * 0.12, y * 0.3) * 5 + Math.sin(x * 0.17) * 0.9, s = w - Math.floor(w);
    return (s < 0.16 ? -a : s < 0.3 ? a * 0.5 : 0) + (vn(x * 0.5, y * 2) - 0.5) * a * 0.7;
  };
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  // 描画先（レイヤー）
  function mkL() { return { d: new Uint32Array(W0), x0: size, y0: size, x1: -1, y1: -1 }; }
  const MAIN = mkL(), pool = [];
  let cur = MAIN, depth = 0, atopOn = false;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function home() { xf(0, 0, 0, 0, 0); }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((e + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((b + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((f + 0.5) * Z) + 1);
    const L = cur, d = L.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (atopOn && !d[i]) continue;
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // すでに描いた所の上だけに塗る
  function atop(fn) { const p = atopOn; atopOn = true; fn(); atopOn = p; }
  function ell(cx, cy, rx, ry, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      return q >= 1 ? 0 : col(m, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function ring(cx, cy, rx, ry, t, m) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const p = (lx - cx) / (rx - t), r = (ly - cy) / (ry - t);
      if (p * p + r * r < 1) return 0;
      const e = Math.sqrt(q), inner = 1 - t / Math.min(rx, ry), s = cl((e - inner) / (1 - inner) * 2 - 1, -1, 1);
      return col(m, lt(nx / e * s * 0.8, ny / e * s * 0.8, Math.sqrt(1 - s * s * 0.6)), lx, ly, x, y);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, q = (px * px + py * py) / (r * r);
      return q > 1 ? 0 : col(m, lt(px / r, py / r, Math.sqrt(1 - q)), lx, ly, x, y);
    });
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  // なめらかな曲線の点列
  function smooth(p, k) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w) { const r = (w || 0.55) / 2; seg(x0, y0, x1, y1, r, r, c); }
  function strip(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, r) { ell(x, y, r || 0.45, r || 0.45, typeof c === "string" ? hx(c) : c); }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
      const n = cl((lx - x + 0.5) / w * 2 - 1, -1, 1);
      return col(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)), lx, ly, X, Y);
    });
  }
  // 角丸の面取り箱
  function box(x, y, w, h, rad, m, bev, base) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, b = bev === undefined ? 1.6 : bev;
    const B = base === undefined ? 0.64 : base;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - hw + rad, qy = Math.abs(py) - hh + rad;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let v = B - 0.13 * px / hw - 0.15 * py / hh;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * (px < 0 ? -1 : 1); ny = oy / len * (py < 0 ? -1 : 1); }
        else if (qx > qy) nx = px < 0 ? -1 : 1; else ny = py < 0 ? -1 : 1;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / b * 0.6);
      }
      return col(m, v, lx, ly, X, Y);
    });
  }
  // 多角形（左上が明るい面＋ふちの面取り）
  function poly(p, m, bev, vfn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + 1) % n];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * r[1] - r[0] * q[1];
    }
    const w = e - a || 1, h = f - b || 1, sg = area > 0 ? 1 : -1;
    const ed = p.map((q, i) => {
      const r = p[(i + 1) % n], ux = r[0] - q[0], uy = r[1] - q[1], l = Math.hypot(ux, uy) || 1;
      return [q[0], q[1], ux, uy, l * l, sg * uy / l, -sg * ux / l];
    });
    const B = bev === undefined ? 1.4 : bev;
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      let v = vfn ? vfn(lx, ly) : 0.64 - 0.22 * ((lx - a) / w - 0.5) - 0.26 * ((ly - b) / h - 0.5);
      if (B > 0) {
        let best = B * B, k = null;
        for (let i = 0; i < n; i++) {
          const s = ed[i], t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4], 0, 1);
          const dx = lx - s[0] - t * s[2], dy = ly - s[1] - t * s[3], d = dx * dx + dy * dy;
          if (d < best) { best = d; k = s; }
        }
        if (k) v += (-0.45 * k[5] - 0.6 * k[6]) * 0.36 * (1 - Math.sqrt(best) / B * 0.55);
      }
      return col(m, v, lx, ly, x, y);
    });
  }
  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.18, 26 + ((c >> 16) & 255) * 0.24); }
  // src を dst に重ねる。edge があれば境目に線を入れる
  function merge(dst, src, ox, oy, edge) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    const xa = Math.max(1, src.x0 + ox - 1), xb = Math.min(size - 2, src.x1 + ox + 1);
    const ya = Math.max(1, src.y0 + oy - 1), yb = Math.min(size - 2, src.y1 + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = (y - oy) * size + x - ox;
        if (s[j]) d[i] = s[j];
        else if (edge !== 0 && d[i] && (s[j - 1] || s[j + 1] || s[j - size] || s[j + size])) d[i] = edge ? hx(edge) : ink(d[i]);
      }
    }
    if (xa < dst.x0) dst.x0 = xa; if (xb > dst.x1) dst.x1 = xb; if (ya < dst.y0) dst.y0 = ya; if (yb > dst.y1) dst.y1 = yb;
  }
  function layer(fn, edge) {
    const base = cur, L = pool[depth] || (pool[depth] = mkL()), was = atopOn;
    wipe(L); cur = L; depth++; atopOn = false;
    fn();
    depth--; cur = base; atopOn = was;
    merge(base, L, 0, 0, edge);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) { const L = mkL(), base = cur; cur = L; home(); fn(); cur = base; return L; }
  function stamp(L, dx, dy, edge) { merge(cur, L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }
  // 一度描いた部品を回転・移動して重ねる
  function spin(L, a, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const s = [CA, SA, OX, OY, TX, TY];
    xf(a, ox, oy, tx, ty);
    shape(L.x0 / Z - 0.5, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5, (L.y1 + 1) / Z - 0.5,
      (lx, ly) => L.d[Math.floor((ly + 0.5) * Z) * size + Math.floor((lx + 0.5) * Z)]);
    [CA, SA, OX, OY, TX, TY] = s;
  }
  // 輪郭線のあとに描く効果（湯気・光・粒）
  function fx(fn) { post.push([fn, CA, SA, OX, OY, TX, TY]); }
  function glint(x, y, c, r) { fx(() => ell(x, y, r || 0.5, r || 0.5, hx(c))); }
  function sparkle(x, y, r, c, c2) {
    fx(() => {
      const k = r * 1.15 + 0.6;
      poly([[x - k, y], [x - 0.3, y - 0.3], [x, y - k], [x + 0.3, y - 0.3], [x + k, y], [x + 0.3, y + 0.3], [x, y + k], [x - 0.3, y + 0.3]], hx(c), 0);
      ell(x, y, 0.6, 0.6, hx(c2 || c));
    });
  }
  function begin() { wipe(MAIN); cur = MAIN; depth = 0; atopOn = false; post.length = 0; home(); }
  const OUT = mkL();
  function end() {
    const s = MAIN.d, o = OUT.d;
    o.set(s);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (s[i]) continue;
        const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
        if (n) o[i] = ink(n);
      }
    }
    cur = OUT;
    for (const p of post) {
      CA = p[1]; SA = p[2]; OX = p[3]; OY = p[4]; TX = p[5]; TY = p[6];
      p[0]();
    }
    data.set(o);
    ctx.putImageData(img, 0, 0);
  }

  // ここから絵の本体
  const BODY = mat("4a4e70 8e93b4 b9bfd6 dde2ee f4f6fb ffffff", tSpeck(0.02, 0.06));
  const BASE = mat("3c4260 646d8c 929cb6 c0c9da e9eef6", tStreak(0.2, 1.8, 0.1));
  const PINK = mat("80284f b8416c e4628a ff90a8 ffc4cc ffe4e8");
  const DARK = mat("08060e 1c1628 2c2640 443d5a 625a7a 8a83a0");
  const IRIS = mat("060a1c 0c1430 182a5c 27479a 3670cc 56a2ec 9ed4ff", tNoise(1.6, 0.18));
  const SNACK = mat("5c3c28 80583c ab8058 d0a978 ebcd9a fbeac4 fffaf0", tSpeck(0.14, 0.12));

  const stand = bake(() => {
    layer(() => {
      ell(34, 55, 18.2, 6.1, BASE);
      ell(34, 53, 18.2, 6.1, BODY);
      ring(34, 53, 14, 4.2, 0.45, "#b9bfd6");
    });
    layer(() => {
      cyl(26, 43, 16, 9, BODY);
      line(26, 49.6, 41.6, 49.6, "#8e93b4", 0.45);
    });
    box(29, 55.4, 10, 2.2, 0.8, DARK, 0.6);
    dot(31, 56.4, "#9ed4ff", 0.4);
  });
  const ears = [[21, -1], [47, 1]].map(([X, m]) => bake(() => {
    poly([[X - 7, 20], [X + m * 2.2, 6.4], [X + m * 3, 5], [X + m * 4, 6.4], [X + 7, 18]], BODY, 2);
    poly([[X - 3.4, 17], [X + m * 2, 9], [X + 3.4, 15]], PINK, 1.2);
  }));
  const head = bake(() => {
    ell(34, 29, 19.6, 18.1, BODY);
    atop(() => {
      strip(smooth([[18, 39], [34, 45.4], [50, 39]], 6), "#b9bfd6", 0.5);
      ell(23, 18, 3.4, 2, "#ffffff");
    });
  });

  function scene(f, ph) {
    const turn = Math.sin(ph), dx = turn * 6;
    stamp(stand);
    layer(() => stamp(ears[0], dx * 0.5, 0, 0));
    layer(() => stamp(ears[1], dx * 0.5, 0, 0));
    layer(() => stamp(head, 0, 0, 0));
    layer(() => {
      ell(34 + dx, 29, 12.6 - Math.abs(turn), 11.6, DARK);
    }, "#8e93b4");
    layer(() => {
      const ex = 34 + dx * 1.35;
      ell(ex, 29, 6.6 - Math.abs(turn), 6.6, IRIS);
      ring(ex, 29, 5.2 - Math.abs(turn), 5.2, 0.5, "#3670cc");
      ell(34 + dx * 1.5, 29, 2.9, 3.1, "#0c1024");
    }, "#646d8c");
    ell(31.6 + dx * 1.35, 25.8, 1.4, 1.5, "#ffffff");
    dot(37 + dx * 1.35, 32, "#9ed4ff", 0.7);
    atop(() => strip(smooth([[25 + dx, 26], [28 + dx, 20.6], [34 + dx, 18.8]], 6), "#8a83a0", 0.55));
    // 青い灯
    const on = f % 16 < 11, lx = 34 + dx * 0.8;
    layer(() => ell(lx, 43, 2.7, 2, on ? mat("27479a 3670cc 56a2ec 9ed4ff ffffff") : mat("0c1430 1c2a66 27479a 3670cc")), "#646d8c");
    if (f % 16 < 6) fx(() => {
      line(lx, 48, lx, 50, "#9ed4ff", 0.6);
      line(lx - 3, 46.6, lx - 4.4, 48, "#56a2ec", 0.6);
      line(lx + 3, 46.6, lx + 4.4, 48, "#56a2ec", 0.6);
    });
    // 骨形おやつ
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 24;
      if (t >= 1) continue;
      const m = k ? -1 : 1, x = 34 + m * (8 + t * 18), y = 50 - Math.sin(t * Math.PI) * 16 + t * 7;
      xf(t * Math.PI * 3 * m, x, y, 0, 0);
      layer(() => {
        box(x - 3, y - 1, 7, 3, 0.6, SNACK, 0.8);
        for (const sx of [-3, 3]) { ell(x + sx, y - 1.6, 1.95, 1.95, SNACK); ell(x + sx, y + 1.6, 1.95, 1.95, SNACK); }
        line(x - 2, y, x + 2, y, "#ebcd9a", 0.5);
      });
      home();
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return pet_camera_hi;
}
]);
