window.pixelBatch("4821-hi",[
function(){
const thermal_camera_hi = (() => {
  // サーモグラフィカメラ　12fps・48コマ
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
  const BODY = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffe0", tSpeck(0.05, 0.08));
  const GRIP = mat("08060e 1c1628 2c2640 443d5a 625a7a 8a83a0", tWeave(0.06));
  const STEEL = mat("232640 3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff");
  const RED = mat("3a0612 6e0f24 a3192e d42b34 f25445 ff8a6e");
  const CS = "1c2a8a 2350b8 2a6ad8 2a98d4 2cc0c8 3cc88c 4cd050 a8d848 ffe040 ffb42c ff8a1c f45a20 e8262c ff8070 ffd8d0".split(" ").map(s => hx("#" + s));

  const cam = bake(() => {
    layer(() => {
      poly([[24, 40], [43, 40], [48, 60], [45, 62], [30, 62], [28, 58]], GRIP, 2.4);
      for (let y = 47; y < 58; y += 3) {
        strip([[33, y], [43.4, y - 0.4]], "#1c1628", 0.8);
        line(33.4, y + 0.8, 43.6, y + 0.4, "#625a7a", 0.4);
      }
      box(30, 57, 17, 3.4, 0.8, BODY, 0.9, 0.5);
    });
    layer(() => {
      seg(21, 42, 24.4, 50, 2.6, 2, RED);
      strip(smooth([[18, 40], [17.4, 50], [24, 55], [29.6, 55]], 6), "#2c2640", 1.7);
      strip(smooth([[17.6, 40], [17, 49.6], [23.6, 54.4], [29.6, 54.4]], 6), "#625a7a", 0.45);
    });
    layer(() => {
      poly([[9, 10], [11, 8], [52, 8], [57, 12], [57, 36], [51, 42], [15, 42], [9, 36]], BODY, 2.6);
      line(12, 40.4, 50, 40.4, "#8a5412", 0.4);
      strip([[52.6, 9.6], [54.6, 12], [54.6, 36]], "#c2841a", 0.45);
      for (const [x, y] of [[11.2, 10.6], [52.4, 39]]) { ell(x, y, 0.9, 0.9, STEEL); }
    });
    layer(() => {
      poly([[57, 15], [63, 17], [63, 29], [57, 31]], STEEL, 1.4);
      for (let y = 19; y < 29; y += 2.4) line(58.4, y, 62.4, y + 0.3, "#3c4260", 0.55);
      box(14, 5, 18, 4, 1.2, STEEL, 1, 0.62);
    });
    layer(() => box(12, 12, 42, 27, 1.4, GRIP, 1.2, 0.3), "#8a5412");
    box(20, 40, 5, 2, 0.6, GRIP, 0.6, 0.5);
    box(28, 40, 5, 2, 0.6, GRIP, 0.6, 0.5);
    dot(11.6, 14, "#ffffff", 0.45);
  });

  function scene(f, ph) {
    stamp(cam);
    const cx = 32 + Math.sin(ph) * 5, cy = 25 + Math.sin(ph * 2) * 2, p3 = ph * 3, p2 = ph * 2, off = Math.sin(p3) * 0.6;
    shape(14.5, 13.5, 45, 36.5, (x, y, X, Y) => {
      const hxv = (x - cx) / 7, hy = (y - cy + 4) / 6, bxv = (x - cx) / 11, by = (y - cy - 10) / 9;
      const d = Math.sqrt(Math.min(hxv * hxv + hy * hy, bxv * bxv + by * by));
      const n = Math.sin(x * 0.5 + p3) * Math.sin(y * 0.6 - p2) * 0.14;
      const v = (7 - (d + n) * 3.7) * 2 + off + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.5) * 0.8;
      return CS[v < 0 ? 0 : v > 12 ? 12 + (d < 0.25 ? 1 : 0) : v | 0];
    });
    // 温度バー
    shape(46.6, 14.5, 49.6, 35.5, (x, y) => CS[cl(Math.floor((35.5 - y) / 21 * 15), 0, 14)]);
    line(45.6, 14.5, 45.6, 35.5, "#08060e", 0.9);
    for (let y = 15; y < 36; y += 5) line(49.8, y, 50.6, y, "#dde2ee", 0.4);
    atop(() => {
      line(16, 19, 21, 14.6, "#9ed4ff", 0.45);
      line(16, 22, 18, 20.4, "#9ed4ff", 0.4);
    });
    // 照準
    const tx = 32 + Math.sin(ph - 0.5) * 5, ty = 22 + Math.sin(ph * 2 - 1) * 2;
    ring(tx, ty, 4.6, 4.6, 0.75, "#ffffff");
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) line(tx + a * 3, ty + b * 3, tx + a * 7, ty + b * 7, "#ffffff", 0.6);
    dot(tx, ty, "#ffffff", 0.6);
    layer(() => ell(46, 40.3, 1.8, 1.4, f % 24 < 12 ? mat("a3192e d42b34 f25445 ff8a6e ffd0c0") : RED), "#5a360a");
    if (f % 24 < 10) fx(() => {
      line(60.6, 13.4, 62.8, 11.4, "#f25445", 0.75);
      line(61.4, 15.4, 63.8, 14.8, "#ff8a6e", 0.65);
      line(60.6, 32.6, 62.8, 34.6, "#f25445", 0.75);
      line(61.4, 30.6, 63.8, 31.2, "#ff8a6e", 0.65);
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
return thermal_camera_hi;
},
function(){
const aerogel_block_hi = (() => {
  // エアロゲル　12fps・48コマ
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
  const SKIN = mat("6a3430 9a5648 c77a60 eda27e ffc59e ffe2c6 fff4e4", tSpeck(0.02, 0.05));
  const AG = "5a78b4 6a8cc4 86aad8 98bce2 a8c8ea b8d4f0 c8e0f8 d8ecfc e8f6ff f8fcff".split(" ").map(s => hx("#" + s));

  const hand = bake(() => {
    layer(() => {
      seg(19, 60.4, 32, 55, 5.6, 4.8, SKIN);
      ell(33, 54.5, 5.1, 4.3, SKIN);
      poly(smooth([[30.6, 51.4], [33, 50.6], [36, 51.4], [37.2, 53], [34.6, 53.4], [31.6, 52.8], [30.6, 51.4]], 4), mat("c77a60 eda27e ffc8c0 ffd8d0 fff4f0"), 0.7);
      line(27.4, 54.4, 29.4, 59, "#c77a60", 0.45);
      line(24.6, 56, 26, 60, "#eda27e", 0.45);
    });
  });

  function scene(f, ph) {
    const by = Math.sin(ph) * 1.5 + 0.7, glow = Math.sin(ph * 2), p2 = ph * 2;
    stamp(hand, 0, -0.5);
    xf(Math.sin(ph) * 0.05, 34, 28, 0, by);
    const rx = 1 / (12 + glow * 2), ry = 1 / (11 + glow * 2);
    const face = base => (x, y) => {
      const dx = (x - 34) * rx, dy = (y - 29) * ry, d = dx * dx + dy * dy;
      const smoke = vn(x * 0.16 + Math.cos(ph) * 1.2, y * 0.22 + Math.sin(ph) * 1.2) - 0.5;
      return base + smoke * 2.6 + Math.max(0, 1.35 - d) * 3.6 + Math.sin(x * 0.33 + p2 + y * 0.4) * 0.4;
    };
    const F = (pts, base) => {
      const fn = face(base);
      let x0 = 99, y0 = 99, x1 = 0, y1 = 0;
      for (const [a, b] of pts) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
      shape(x0, y0, x1, y1, (x, y, X, Y) => {
        let s = 0;
        for (let i = 0; i < 4; i++) {
          const a = pts[i], b = pts[(i + 1) % 4];
          if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) s++;
        }
        if (s) return 0;
        const v = Math.floor(fn(x, y) + B4[(Y & 3) * 4 + (X & 3)] / 16);
        return AG[v < 0 ? 0 : v > 9 ? 9 : v];
      });
    };
    layer(() => {
      F([[9, 18], [34, 30], [34, 47], [9, 35]], 3);
      F([[34, 30], [59, 18], [59, 35], [34, 47]], 1.4);
      F([[9, 18], [34, 6], [59, 18], [34, 30]], 5);
    }, "#6a8cc4");
    strip([[10, 18], [34, 30], [58, 18]], "#ffffff", 0.55);
    line(34, 30, 34, 46, "#ffffff", 0.55);
    strip([[10, 18], [34, 6.8], [58, 18]], "#e8f6ff", 0.45);
    strip([[10, 19.4], [10, 34.4], [33.4, 45.6]], "#c8e0f8", 0.45);
    strip([[58, 19.4], [58, 34.4], [34.6, 45.6]], "#98bce2", 0.45);
    line(14, 16, 24, 11.4, "#ffffff", 0.8);
    line(16, 17.4, 20, 15.6, "#ffffff", 0.4);
    line(12, 23, 12, 29, "#e8f6ff", 0.45);
    home();
    for (let k = 0; k < 6; k++) {
      const u = (k / 6 + f / N) % 1, x = [8, 60, 14, 57, 44, 50][k], y = 50 - u * 38 - (k % 2) * 3;
      if (u < 0.7 && y > 7) sparkle(x, y, u < 0.35 ? 1 : 0.2, "#a8c8ea", "#ffffff");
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
return aerogel_block_hi;
},
function(){
const plastic_wrap_hi = (() => {
  // 食品ラップの箱　12fps・48コマ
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
  const BOXG = mat("0a2a20 144a35 1f7040 35994a 62c255 a8e57a e8ffc0", tSpeck(0.025, 0.07));
  const PLATE = mat("5c618a 8e93b4 b9bfd6 dde2ee f4f6fb ffffff");
  const RED = mat("3a0612 6e0f24 a3192e d42b34 f25445 ff8a6e ffd0c0");
  const YEL = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffff");
  const VEG = mat("0a2a20 144a35 1f7040 35994a 62c255 a8e57a e8ffc0", tNoise(1.2, 0.3));
  const STEEL = mat("232640 3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff");
  const FILM = mat("7ca0c8 9cc0e0 c4dcf2 e4f2fc ffffff");

  const dish = bake(() => {
    layer(() => {
      poly([[11, 47], [57, 47], [55.6, 51], [53, 56], [45, 61], [23, 61], [15, 56], [12.4, 51]], PLATE, 2,
        (x, y) => 0.66 + 0.3 * Math.exp(-((x - 20) ** 2) / 24) - (x - 34) / 60 - (y - 52) / 60);
      strip(smooth([[13.6, 52.4], [22, 54.6], [34, 55.4], [46, 54.6], [54.4, 52.4]], 6), "#3670cc", 1.5);
      strip(smooth([[14.6, 54.2], [22, 56.4], [34, 57.2], [46, 56.4], [53.4, 54.2]], 6), "#27479a", 0.45);
    });
    layer(() => ell(34, 46, 24.2, 8.1, PLATE));
    layer(() => ell(34, 45, 21, 6, mat("144a35 1f7040 35994a 62c255", tNoise(0.7, 0.4))), "#dde2ee");
    const food = (x, y, rx, ry, m, edge) => layer(() => {
      ell(x, y, rx, ry, m);
      ell(x - rx * 0.35, y - ry * 0.4, rx * 0.2, ry * 0.17, "#ffffff");
    }, edge);
    food(22, 44, 7, 4, VEG, "#144a35");
    food(46, 44, 7, 4, VEG, "#144a35");
    food(34, 41, 6, 4.5, VEG, "#144a35");
    food(27, 45, 4.5, 4, RED, "#6e0f24");
    food(41, 45, 4.5, 4, RED, "#6e0f24");
    food(35, 46, 5, 3.5, YEL, "#8a5412");
  });
  const boxL = bake(() => {
    layer(() => {
      poly([[5, 14], [11, 7], [63, 7], [57, 14]], BOXG, 1, (x, y) => 0.78 - (x - 20) / 220);
      poly([[57, 14], [63, 7], [63, 21], [57, 28]], BOXG, 1, (x, y) => 0.3 - (y - 16) / 90);
      box(5, 14, 53, 14, 0.8, BOXG, 1.4, 0.58);
      line(6, 14.2, 56.4, 14.2, "#a8e57a", 0.6);
    });
    layer(() => {
      box(11, 17, 34, 7, 1.2, PLATE, 0.8, 0.86);
      ell(16, 20.5, 2.6, 2.6, RED);
      line(16.4, 18.2, 17.4, 17.6, "#1f7040", 0.6);
      line(21, 19.2, 39, 19.2, "#35994a", 0.9);
      line(21, 21.6, 33, 21.6, "#62c255", 0.7);
      ell(50, 20.5, 4.1, 4.1, YEL);
      ell(48.8, 19.2, 1, 0.8, "#ffffff");
    }, "#144a35");
    // 刃
    for (let x = 6; x < 57; x += 3) poly([[x, 27.8], [x + 3, 27.8], [x + 1.5, 30]], STEEL, 0.5);
    box(6, 26.8, 51, 1.6, 0.3, STEEL, 0.5, 0.5);
  });

  function scene(f, ph) {
    const pull = Math.min(1, f / 20), edge = 36 + pull * 16, mv = (f * 2) % 48;
    poly([[11, 27], [56, 27], [58, edge], [9, edge]], (x, y) => ((x + y - mv + 96) % 24 < 3) ? "#ffffff" : FILM, 0,
      (x, y) => 0.52 + 0.12 * Math.sin(x * 0.45) - (y - 27) / 120);
    stamp(dish);
    // 透明な膜のつやは器の上にも走る
    atop(() => {
      const top = 30, k0 = Math.floor((top + 12 - mv) / 24);
      for (let k = k0 - 1; k < k0 + 5; k++) {
        const s = k * 24 + mv;
        const y0 = Math.max(top, s - 56), y1 = Math.min(edge, s - 12);
        if (y1 > y0) line(s - y0, y0, s - y1, y1, "#ffffff", 0.45);
        const z0 = Math.max(top, s + 8 - 56), z1 = Math.min(edge, s + 8 - 12);
        for (let y = z0; y < z1; y += 1.6) line(s + 8 - y, y, s + 8 - y - 0.5, y + 0.5, "#e4f2fc", 0.45);
      }
    });
    line(11, 27, 9, edge, "#7ca0c8", 0.6);
    line(56, 27, 58, edge, "#7ca0c8", 0.6);
    strip(smooth([[9, edge], [22, edge + 1.5], [34, edge + 2], [46, edge + 1.5], [58, edge]], 6), "#c4dcf2", 0.75);
    strip(smooth([[10, edge - 1], [34, edge + 1], [57, edge - 1]], 8), "#ffffff", 0.45);
    strip(smooth([[12, 46], [22, 51], [34, 53]], 6), "#ffffff", 0.5);
    stamp(boxL);
    if (f >= 22 && f < 40) sparkle(8 + (f - 22) * 2.8, 28, 3, "#ffd84e", "#ffffff");
    if (f >= 40) {
      sparkle(12, 36 + (f - 40), 2, "#c4dcf2", "#ffffff");
      sparkle(55, 34 + (f - 40), 1, "#c4dcf2", "#ffffff");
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
return plastic_wrap_hi;
},
function(){
const spotlight_beams_hi = (() => {
  // 交差するスポットライト　12fps・48コマ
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
  const STEEL = mat("232640 3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff");
  const CAN = mat("08060e 1c1628 2c2640 443d5a 625a7a 8a83a0", tStreak(0.2, 1.8, 0.1));
  const YL = "8a5412 c2841a dc9e22 f0b42c ffc83c ffd84e ffe67a fff3a0 fffbd8".split(" ").map(s => hx("#" + s));
  const PK = "80284f b8416c ce527c e4628a f2799c ff90a8 ffaabc ffc4cc ffe8ec".split(" ").map(s => hx("#" + s));
  const HOT = ["#ffc8a0", "#ffe0b0", "#fff4d8", "#ffffff"].map(s => hx(s));

  function beam(ox, oy, tx, c) {
    const ty = 57, hw = 10;
    shape(Math.min(ox - 3, tx - hw), oy, Math.max(ox + 3, tx + hw), ty, (x, y, X, Y) => {
      const u = (y - oy) / (ty - oy), w = 3 + (hw - 3) * u;
      const d = Math.abs(x - ox - (tx - ox) * u) / w;
      if (d > 1) return 0;
      const ray = Math.sin((x - ox - (tx - ox) * u) / w * 9) * 0.45;
      const v = Math.floor((1 - d * d) * 6.2 + 1 + ray + u * 0.9 - 0.6 + B4[(Y & 3) * 4 + (X & 3)] / 16);
      return c[v < 0 ? 0 : v > 8 ? 8 : v];
    });
    ell(tx, ty, hw, 4.5, c[3]);
    ell(tx, ty, hw * 0.78, 3.4, c[5]);
    ell(tx, ty, hw * 0.56, 2.4, c[7]);
    ell(tx - 1, ty - 0.3, hw * 0.3, 1.2, c[8]);
    return { ox, oy, tx, ty, hw };
  }
  const lampL = [[15, YL], [53, PK]].map(([x, c]) => bake(() => {
    const y = 13;
    layer(() => {
      cyl(x - 6, y - 8, 13, 10, CAN);
      ell(x, y - 8, 6.5, 3, CAN);
      line(x - 5.6, y - 6.4, x + 5.6, y - 6.4, "#625a7a", 0.45);
      box(x - 7, y + 1, 15, 3, 0.8, STEEL, 0.9, 0.55);
      ell(x, y + 4.2, 6, 2.1, c[5]);
      ell(x, y + 4.2, 3.4, 1.2, c[8]);
      box(x - 6, y - 4, 13, 2.2, 0.4, mat(c === YL ? "8a5412 c2841a f0b42c ffd84e fff3a0" : "80284f b8416c e4628a ff90a8 ffc4cc"), 0.6, 0.62);
      for (const k of [-6.4, 6.4]) ell(x + k, y - 1, 1.2, 1.2, STEEL);
    });
  }));
  const bar = bake(() => {
    box(7, 3, 55, 2.4, 1, STEEL, 0.9, 0.62);
    for (let x = 24; x < 46; x += 7) ell(x, 4.2, 0.6, 0.6, "#3c4260");
  });

  function scene(f, ph) {
    const s = Math.sin(ph);
    let a, b;
    a = beam(16, 14, 40 + s * 11, YL);
    layer(() => { b = beam(52, 14, 28 - s * 11, PK); }, "#b8416c");
    // 交点の輝き
    let sx = 0, sy = 0, n = 0;
    shape(5, 14, 63, 57, (x, y, X, Y) => {
      const ua = (y - a.oy) / (a.ty - a.oy);
      const da = Math.abs(x - a.ox - (a.tx - a.ox) * ua) / (3 + (a.hw - 3) * ua);
      if (da > 1) return 0;
      const db = Math.abs(x - b.ox - (b.tx - b.ox) * ua) / (3 + (b.hw - 3) * ua);
      if (db > 1) return 0;
      sx += x; sy += y; n++;
      const v = Math.floor((1 - Math.max(da, db)) * 4 + B4[(Y & 3) * 4 + (X & 3)] / 16);
      return HOT[v > 3 ? 3 : v];
    });
    const lamp = (L, x, tx) => {
      box(x - 1, 4, 3, 7, 0.4, STEEL, 0.7, 0.55);
      spin(L, -Math.atan2(tx - x, 44), x, 10, 0, 0);
    };
    layer(() => lamp(lampL[0], 15, a.tx));
    layer(() => lamp(lampL[1], 53, b.tx));
    stamp(bar);
    if (n) sparkle(sx / n, sy / n, 3 + (f >> 2) % 3, "#fff3a0", "#ffffff");
    fx(() => {
      for (let k = 0; k < 18; k++) {
        const u = (k * 0.19 + f / N) % 1;
        const x = 8 + (k * 17) % 53 + Math.sin(ph * 2 + k) * 2, y = 60 - u * 40;
        const c = k % 3 === 0 ? "#ffffff" : k % 3 === 1 ? "#f0b42c" : "#e4628a";
        ell(x, y, k % 4 ? 0.55 : 0.85, k % 4 ? 0.55 : 0.85, hx(c));
        if (u < 0.3) line(x, y - 1.8, x, y, c, 0.4);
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
return spotlight_beams_hi;
},
function(){
const reed_boat_hi = (() => {
  // 葦舟　12fps・48コマ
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
  const reed = (x, y) => {
    const c = (y + ((x - 34) / 9.5) ** 2) * 0.62, k = c - Math.floor(c);
    return (k < 0.22 ? -0.2 : k < 0.55 ? 0.11 : 0) + tStreak(0.3, 1.9, 0.2)(x, c);
  };
  const REED = mat("4a2a08 7a4a10 a87018 d49c24 f2c440 ffe680 fff8c8", reed);
  const SAIL = mat("5c3c28 80583c ab8058 d0a978 ebcd9a fbeac4 fffaf0", tWeave(0.04));
  const WOOD = mat("2a140e 3d2018 5e3320 874d28 b27038 d89a55", tStreak(1.8, 0.3, 0.18));
  const SEA = mat("0c1440 1c2a66 27479a 3670cc 56a2ec 9ed4ff e4f6ff", tStreak(0.22, 1.5, 0.2));
  const RED = mat("3a0612 6e0f24 a3192e d42b34 f25445 ff8a6e");
  const hull = [[4, 30], [8, 29], [10.6, 34], [13, 38], [20, 43], [34, 44], [48, 43], [55, 38], [57.6, 34], [60, 29], [64, 30], [62, 40], [55, 50], [44, 55], [24, 55], [13, 50], [6, 40]];

  const boat = bake(() => {
    layer(() => cyl(32, 6, 3, 40, WOOD));
    layer(() => {
      box(18, 9, 32, 3, 1.2, WOOD, 0.9);
      box(19, 35, 30, 2, 0.8, WOOD, 0.7, 0.5);
    });
    line(32, 9, 9, 33, "#ab8058", 0.55);
    line(35, 9, 59, 33, "#ab8058", 0.55);
    layer(() => {
      poly(hull, REED, 3.2, (x, y) => (y > 51 ? 0.4 : y > 47 ? 0.52 : 0.68) - (x - 34) / 130);
      strip(smooth([[9, 33], [14, 42], [22, 46], [34, 47], [46, 46], [54, 42], [59, 33]], 6), "#7a4a10", 0.6);
      strip(smooth([[9, 32], [14, 41], [22, 45], [34, 46], [46, 45], [54, 41], [59, 32]], 6), "#ffe680", 0.5);
      for (const x of [12, 21, 31, 41, 50, 56]) {
        const top = x < 14 || x > 54 ? 36 : 43;
        atop(() => {
          const at = y => x + 0.5 + (x - 34) * (50 - y) * 0.008;
          line(at(top), top, at(56), 56, "#3d2018", 1.9);
          for (let y = top; y < 56; y += 1.5) line(at(y) - 0.7, y + 0.4, at(y) + 0.6, y - 0.3, "#b27038", 0.55);
        });
      }
      // 両端の束ね
      for (const [x, m] of [[6, 1], [62, -1]]) {
        line(x - 2.4, 31.4 - m * 0.3, x + 2.4, 31.4 + m * 0.3, "#874d28", 1.3);
        line(x - 2, 30.8, x + 2, 30.8, "#d89a55", 0.4);
      }
    }, "#4a2a08");
  });

  function scene(f, ph) {
    const bob = Math.sin(ph) * 1.4, tilt = Math.sin(ph - 1) * 0.035, bil = Math.sin(ph * 2) * 1.8;
    ell(34, 55, 30, 8, "#27479a");
    ell(34, 54, 27, 5.5, "#3670cc");
    for (let k = 0; k < 5; k++) line(8 + k * 12 + Math.sin(ph + k) * 2, 50.5 + (k % 2) * 2, 13 + k * 12 + Math.sin(ph + k) * 2, 50.5 + (k % 2) * 2, "#56a2ec", 0.55);
    stamp(boat, 0, bob);
    xf(tilt, 34, 48, 0, bob);
    layer(() => {
      poly(smooth([[20, 11], [33.5, 12.4], [47, 11], [49.4 + bil, 16], [50.4 + bil, 24], [49.4 + bil, 30], [46, 36], [33.5, 34.6], [21, 36], [22.8 + bil, 30], [23.4 + bil, 24], [22.6 + bil, 16], [20, 11]], 4), SAIL, 1.4, (x, y) => {
        const u = (x - 22 - bil * (1 - Math.abs(y - 24) / 14)) / 27;
        return 0.55 + 0.4 * Math.exp(-((u - 0.36) ** 2) / 0.05) - 0.22 * u - (y - 24) / 140;
      });
      for (const y of [17, 23, 29]) strip(smooth([[22.6 + bil * 0.8, y], [34 + bil * 1.2, y + 1.4], [49.4 + bil, y]], 6), "#ab8058", 0.45);
      strip(smooth([[34, 13], [34.6 + bil * 1.2, 24], [34, 34]], 6), "#d0a978", 0.45);
    }, "#80583c");
    const fl = Math.sin(ph * 4);
    layer(() => poly([[33.6, 3.4], [39, 3.8 + fl * 0.8], [45 + bil, 5 + fl * 0.3], [39, 7 + fl * 0.8], [33.6, 8]], RED, 1.1));
    home();
    // 手前の水
    const p2 = ph * 2;
    layer(() => {
      poly([[5, 55], [10, 52], [20, 54], [34, 53], [48, 54], [58, 52], [63, 55], [59, 60], [46, 63], [22, 63], [9, 60]], (x, y) => {
        const w = 54 + Math.sin(x * 0.4 + p2) * 1.3;
        return y < w ? 0 : y < w + 0.9 ? "#e4f6ff" : SEA;
      }, 1.2, (x, y) => {
        const w = 54 + Math.sin(x * 0.4 + p2) * 1.3;
        return 0.74 - (y - w) / 13;
      });
    }, "#1c2a66");
    for (let k = 0; k < 6; k++) {
      const x = 9 + ((k * 11 + f) % 48), y = 58 + (k % 3);
      line(x, y, x + 3.4, y, k & 1 ? "#9ed4ff" : "#1c2a66", 0.55);
    }
    if (f % 24 < 9) sparkle(56, 14, f % 24 < 5 ? 2 : 1, "#ffffff");
    fx(() => {
      for (let k = 0; k < 2; k++) {
        const x = 8 + k * 7 + Math.sin(ph + k) * 2, y = 14 + k * 6 + Math.cos(ph * 2), w = Math.sin(ph * 3 + k) * 0.9;
        strip(smooth([[x - 3, y - 0.6 - w], [x - 1.4, y - 1.4], [x, y], [x + 1.4, y - 1.4], [x + 3, y - 0.6 - w]], 4), "#b9bfd6", 0.65);
        dot(x, y, "#8e93b4", 0.55);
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
return reed_boat_hi;
},
function(){
const sanity_gauge_hi = (() => {
  // 正気度ゲージ　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const CX = 34.5;
  const frameL = bake(() => {
    ell(CX, CX, 29.8, 29.8, STL, stone);
    shape(5, 5, 64, 64, (u, v, x, y) => {
      const r = Math.hypot(u - CX, v - CX);
      if (r > 29.2 || r < 23.2) return 0;
      const up = (-(u - CX) - (v - CX)) / r / 1.41;
      if (r > 28.2) return pick(STL, 0.62 + up * 0.35, x, y);
      if (r > 27.4) return pick(STL, 0.3 - up * 0.2, x, y);
      if (r < 24.4) return pick(STL, 0.45 - up * 0.45, x, y);
      return 0;
    }, true);
    for (let k = 0; k < 32; k++) {
      const a = k * TAU / 32, c = Math.cos(a), s = Math.sin(a);
      if (k % 4 !== 2) line(CX + c * 24.8, CX + s * 24.8, CX + c * (k % 4 ? 25.6 : 26.8), CX + s * (k % 4 ? 25.6 : 26.8), STL[3]);
    }
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + Math.PI / 8, x = CX + 26.3 * Math.cos(a), y = CX + 26.3 * Math.sin(a);
      part(() => { ell(x, y, 2.5, 2.5, GOLD); ell(x, y, 1.1, 1.1, (u, v, l, px, py) => pick(GOLD, l * 0.55 + 0.1, px, py)); });
      dot(x - 0.8, y - 0.9, GOLD[15], 0.45);
    }
    part(() => ell(CX, CX, 23, 23, DRK));
  });
  function scene(f, t, ph) {
    const level = 0.62 + 0.38 * Math.cos(ph);
    const bad = level < 0.5, mid = level < 0.75;
    put(frameL);
    const hue = bad ? R("2a0614 6e0f1e a3162a d84c80 ff7ca4 ffd0dc") : mid ? R("240a34 6e1c5c a32a70 d84c80 e890e0 ffd8f4") : PUR;
    shape(12, 12, 57, 57, (u, v, x, y) => {
      const dx = u - CX, dy = v - CX, r = Math.hypot(dx, dy);
      if (r > 22.2) return 0;
      let a = Math.atan2(dx, -dy); if (a < 0) a += TAU;
      const w = Math.sin(3 * a + r * 0.42 - ph * 3), w2 = Math.sin(6 * a - r * 0.8 + ph * 3);
      if (a > level * TAU) return pick(DRK, 0.1 + (w > 0.55 ? 0.55 : 0) + (r > 21 ? 0.2 : 0), x, y);
      let l = 0.46 + w * 0.3 + (w2 > 0.82 ? 0.16 : 0) + (vn(r * 0.7, a * 9) - 0.5) * 0.2;
      if (r > 20.6) l -= 0.25; else if (r < 17) l += 0.04;
      if (level * TAU - a < 0.09 && level < 0.99) l += 0.35;
      return pick(hue, l, x, y);
    });
    const sh = bad ? (f % 2 ? 0.8 : -0.8) : mid ? (f % 4 < 2 ? 0 : 0.5) : 0;
    part(() => {
      shape(19, 22, 52, 47, (u, v, x, y) => {
        const nx = (u - CX - sh) / 15.2;
        const h = 11 * (1 - nx * nx);
        if (Math.abs(v - CX) > h) return 0;
        const e = h - Math.abs(v - CX);
        let l = 0.88 - nx * nx * 0.35 - (v < CX - h + 3.4 ? 0.34 : 0) - (e < 1.1 ? 0.14 : 0);
        if (bad && vn(u * 1.4, v * 1.4) > 0.66) l -= 0.1;
        return pick(CRM, l, x, y);
      });
      for (const s of [-1, 1]) {
        path([[CX + sh - 14, 34], [CX + sh - 7, 34.5 - s * 9.6], [CX + sh + 2, 34.5 - s * 11.4], [CX + sh + 14.5, 34.5]], 0.45, 0.45, s > 0 ? PNK[3] : PNK[4]);
      }
    });
    const look = bad ? sh : 2 * Math.sin(ph * 2);
    const ix = CX + sh + look;
    const iris = bad ? RED : mid ? PNK : PUR;
    part(() => ell(ix, CX, 7.8, 7.8, (u, v, l, x, y) => {
      const dx = u - ix, dy = v - CX, r = Math.hypot(dx, dy);
      if (r > 6.6) return iris[2];
      const st = Math.sin(Math.atan2(dy, dx) * 17 + vn(dx * 2, dy * 2) * 3);
      return pick(iris, 0.38 + dy * 0.045 + (st > 0.4 ? 0.14 : 0) + (r < 4.6 ? 0.08 : 0), x, y);
    }));
    ell(ix, CX, bad ? 1.8 : 3.6, bad ? 5.2 : 3.8, BK);
    ell(ix - 2.4, CX - 2.8, 1.5, 1.5, W);
    dot(ix + 2.6, CX + 3, W, 0.65);
    line(21.5 + sh, 30, 27 + sh, 25.6, CRM[3], 0.35);
    if (bad) {
      for (const v of [[21, 35, 24, 33.5, 27, 34], [48, 36, 45, 36, 42, 37.4], [23, 38, 26, 36.8, 27.5, 37.4], [47, 31.5, 44.5, 33, 43, 32.4]]) {
        line(v[0] + sh, v[1], v[2] + sh, v[3], RED[7], 0.3); line(v[2] + sh, v[3], v[4] + sh, v[5], RED[9], 0.24);
      }
    }
    shape(13, 13, 56, 56, (u, v) => {
      const dx = u - CX, dy = v - CX, r = Math.hypot(dx, dy);
      return r > 19.4 && r < 20.4 && dx + dy < -22 ? STL[13] : 0;
    }, true);
    sparkle(16, 17, f % 16 < 8 ? 2 : 1.1, STL[12], W);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return sanity_gauge_hi;
},
function(){
const kabuki_theater_hi = (() => {
  // 芝居小屋　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const tiles = (u, v, l, x, y) => {
    const q = ((u + 0.5) % 4 + 4) % 4, row = ((v + (q < 2 ? 0 : 0.4)) % 3 + 3) % 3;
    let k = q < 1 ? 0.22 : q < 2 ? 0.72 : q < 3 ? 0.52 : 0.38;
    if (row > 2.3) k -= 0.18; else if (row < 0.6) k += 0.1;
    return pick(STL, k + stone(u, v) * 0.35 - (v - 20) * 0.006, x, y);
  };
  const plaster = (u, v, l, x, y) => pick(CRM, l * 0.75 + 0.2 + stone(u * 1.6, v * 1.6) * 0.3, x, y);
  const back = bake(() => {
    box(26, 12, 18, 11, WOOD, woodV);
    rect(28, 13, 14, 9, DRK);
    part(() => { ell(35, 17.5, 5.4, 4.8, WOOD, wood); ell(35, 17.5, 4.2, 3.8, CRM, soft); });
    ell(35, 17.5, 2.2, 2, RED);
    for (let k = 0; k < 10; k++) dot(35 + Math.cos(k * TAU / 10) * 4.7, 17.5 + Math.sin(k * TAU / 10) * 4.2, GOLD[11], 0.35);
    part(() => { box(26, 12, 2, 11, WOOD, woodV, 0.2); box(42, 12, 2, 11, WOOD, woodV, 0.2); });
    part(() => {
      poly([[35, 3.6], [50.5, 11], [48, 13.4], [22, 13.4], [19.5, 11]], tiles);
      path([[20, 11], [35, 4], [50, 11]], 0.8, 0.8, STL);
      line(21, 12.8, 49, 12.8, STL[2], 0.5);
    });
    part(() => { box(32, 3, 7, 3, GOLD, metal); });
    part(() => {
      poly([[20, 21], [50, 21], [62, 32], [64.4, 30.6], [63.5, 35.4], [6.5, 35.4], [5.6, 30.6], [8, 32]], tiles);
      box(19, 19.6, 33, 2.6, STL, metal);
      line(7, 34.6, 63, 34.6, STL[2], 0.55);
      for (let x = 8.5; x < 63; x += 4) { dot(x, 34.2, STL[10], 1); dot(x, 34.3, STL[4], 0.45); }
    });
    for (const x of [20, 50]) part(() => { ell(x, 20.5, 2.6, 2.6, GOLD); dot(x, 20.5, GOLD[4], 0.8); });
    part(() => box(11, 36, 49, 25, plaster));
    for (const x of [11, 22, 47, 58]) part(() => box(x, 36, 2, 25, WOOD, woodV, 0.2));
    part(() => box(11, 46, 49, 2, WOOD, wood, 0.2));
    for (let x = 14.5; x < 21.5; x += 2.4) box(x, 49, 1, 10, WOOD, woodV, 0.2);
    for (let x = 49.5; x < 57; x += 2.4) box(x, 49, 1, 10, WOOD, woodV, 0.2);
    part(() => rect(27, 45, 17, 16, DRK));
    box(28, 56, 15, 5, WOOD, wood, 0.2);
    line(28, 58, 42, 58, WOOD[3]);
  });
  const ground = bake(() => {
    box(8, 61, 55, 3.4, STL, stone, 0.3);
    for (let x = 14; x < 62; x += 8) line(x, 61.4, x - 0.6, 63.6, STL[3]);
  });
  function scene(f, t, ph) {
    put(back, 0, 0, 0);
    for (let k = 0; k < 4; k++) {
      const d = Math.sin(ph * 2 + k * 1.3) * 0.7, x = 28 + k * 4;
      part(() => {
        shape(x - 1.2, 44.5, x + 3.2, 53.8, (u, v, px, py) => {
          const s = u - d * Math.max(0, (v - 46) / 8);
          if (s < x - 0.4 || s >= x + 2.4) return 0;
          if (v > 51 && v < 52.6) return pick(CRM, 0.8 - (s - x) * 0.12, px, py);
          return pick(BLU, 0.44 - (s - x) * 0.09 + Math.sin(s * 3) * 0.08 + cloth(u, v), px, py);
        });
      });
    }
    part(() => box(26, 43, 19, 2.4, WOOD, wood, 0.3));
    for (let k = 0; k < 5; k++) {
      const x = 17 + k * 9 + Math.sin(ph * 2 + k) * 0.7;
      const glow = k % 2 === (f >> 3) % 2;
      line(17 + k * 9, 35, x, 36.4, BK, 0.3);
      part(() => {
        ell(x, 40.5, 3.6, 4.4, (u, v, l, px, py) => {
          const rib = ((v - 36) % 1.5 + 1.5) % 1.5 < 0.45 ? -0.14 : 0;
          const warm = glow ? Math.max(0, 0.34 - Math.hypot(u - x, v - 40.5) * 0.09) : 0;
          return pick(RED, l * 0.78 + rib + warm + 0.04, px, py);
        });
        box(x - 2, 35.6, 5, 1.6, DRK); box(x - 2, 43.8, 5, 1.6, DRK);
        rect(x - 1.8, 39.8, 4.6, 1.2, glow ? GOLD[12] : GOLD[9]);
      });
    }
    put(ground);
    for (const q of [[6, RED, 0, CRM[11]], [57, BLU, 2.2, CRM[13]]]) {
      const x = q[0], r = q[1];
      part(() => {
        shape(x - 1, 29.5, x + 11, 56.5, (u, v, px, py) => {
          const w = Math.sin(v * 0.34 - ph * 3 + q[2]);
          const s = u - w * 1.3 * Math.min(1, (v - 28) / 8) - x - 0.5;
          if (s < 0 || s >= 7) return 0;
          if (v > 55.3 - Math.abs(Math.sin(s * 2.6)) * 0.8) return 0;
          let l = 0.56 + w * 0.2 - (s > 6 ? 0.15 : 0) + (s < 0.8 ? 0.12 : 0) + cloth(s + x, v) * 0.7;
          if (Math.abs(v - 34) < 0.7 || Math.abs(v - 52) < 0.7) return pick(CRM, l + 0.25, px, py);
          const dx = s - 3.5, dy = v - 43, rr = Math.hypot(dx, dy);
          if (rr < 2.6 && rr > 1.3) return pick(CRM, l + 0.25, px, py);
          return pick(r, l, px, py);
        });
      });
      part(() => { cyl(x - 0.3, 27, 1.6, 36, WOOD); box(x, 28, 9, 1.8, WOOD, wood, 0.3); });
      part(() => ell(x + 0.5, 26.3, 1.7, 1.7, GOLD));
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return kabuki_theater_hi;
},
function(){
const banyan_gajumaru_hi = (() => {
  // ガジュマル　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const bark = (u, v, l, x, y) => {
    const s = vn((u + Math.sin(v * 0.22) * 2) * 1.5, v * 0.18);
    return pick(WOOD, l * 0.7 + 0.06 + (s - 0.5) * 0.42 + (vn(u * 2.2, v * 1.1) - 0.5) * 0.14, x, y);
  };
  const trunk = bake(() => {
    poly([[25, 30], [46, 30], [43, 46], [47, 57], [57, 63], [42, 62.4], [36, 58], [30, 63], [13, 63], [24, 56], [28, 46]], bark);
    const roots = [[[28, 32], [34, 45], [25, 61]], [[43, 32], [34, 46], [45, 62]], [[36, 34], [41, 48], [37, 62]], [[31, 33], [28, 48], [17, 62]], [[40, 33], [44, 47], [53, 62]]];
    for (const r of roots) {
      part(() => {
        seg(r[0][0], r[0][1], r[1][0], r[1][1], 2.4, 2, bark);
        seg(r[1][0], r[1][1], r[2][0], r[2][1], 2, 1.5, bark);
        line(r[0][0] - 1, r[0][1], r[1][0] - 1, r[1][1], WOOD[11]);
        line(r[1][0] - 1, r[1][1], r[2][0] - 1, r[2][1], WOOD[10]);
      });
    }
    ell(36, 40, 1.8, 2.6, WOOD[2]); ell(36, 40.4, 0.9, 1.6, BK);
    for (let k = 0; k < 24; k++) {
      const x = 14 + h2(k, 3) * 42, y = 62 + h2(k, 7) * 1.4;
      line(x, y, x + h2(k, 9) * 2 - 1, y - 1 - h2(k, 5) * 1.6, GRN[5 + (k % 5)], 0.3);
    }
  });
  const crowns = [[18, 22, 13, 10], [52, 22, 12.5, 10], [35, 14, 15, 10], [27, 23, 13, 10], [44, 24, 13, 10]].map((c, k) => bake(() => {
    ell(c[0], c[1], c[2], c[3], GRN, stone);
    for (let n = 0; n < 62; n++) {
      const a = n * 2.4 + k, r = Math.sqrt((n + 0.5) / 62) * 0.98;
      const x = c[0] + Math.cos(a) * r * c[2], y = c[1] + Math.sin(a) * r * c[3];
      const lv = 0.5 - (x - c[0]) / c[2] * 0.2 - (y - c[1]) / c[3] * 0.34 + (h2(n, k) - 0.5) * 0.16;
      const tilt = h2(n, k + 9) * 1.6 - 0.8;
      part(() => ell(x, y, 2, 1.35, (u, v, l, px, py) => pick(GRN, lv + (l - 0.6) * 0.45, px, py)), 0);
      line(x - 1.4, y + 1.2, x + 1.4, y + 1.2 + tilt * 0.4, GRN[Math.max(0, Math.round(lv * 8) - 2)], 0.28);
      dot(x - 0.6, y - 0.5, GRN[Math.min(15, Math.round(lv * 15) + 3)], 0.42);
    }
  }));
  function scene(f, t, ph) {
    put(trunk, 0, 0, 0);
    const air = [[11, 25, 49], [17, 28, 56], [23, 28, 42], [50, 28, 45], [55, 27, 57], [60, 24, 46]];
    air.forEach((a, k) => {
      const d = 1.4 * Math.sin(ph * 2 + k * 1.7), my = (a[1] + a[2]) / 2;
      seg(a[0], a[1], a[0] + d * 0.4, my, 0.75, 0.65, bark);
      seg(a[0] + d * 0.4, my, a[0] + d, a[2], 0.65, 0.4, WOOD);
      line(a[0] + d * 0.4, my - 4, a[0] + d * 0.4 + 1.3, my + 4, WOOD[7], 0.24);
      line(a[0] + d, a[2], a[0] + d - 0.8, a[2] + 1.8, WOOD[10], 0.24);
      line(a[0] + d, a[2], a[0] + d + 0.8, a[2] + 1.6, WOOD[9], 0.24);
      dot(a[0] + d, a[2] + 0.4, WOOD[13], 0.55);
    });
    for (const L of crowns) put(L);
    const lights = [[15, 41], [52, 37], [35, 50], [58, 53]];
    lights.forEach((q, k) => {
      const x = q[0] + 2 * Math.sin(ph + k * 2), y = q[1] + 2 * Math.sin(ph * 2 + k);
      const on = Math.sin(ph * 3 + k * 1.9);
      part(() => ell(x, y, on > 0.2 ? 2.1 : 1.6, on > 0.2 ? 2.1 : 1.6, R("6e0f1e d02432 ff7a62 fff0b8 ffffff")), 0);
      sparkle(x, y, on > 0.2 ? 3.2 : 2, on > 0.2 ? RED[11] : RED[7], on > 0.2 ? GOLD[13] : RED[12]);
      for (let n = 0; n < 6; n++) {
        const a = n * TAU / 6 + ph * 2;
        if (on > 0.2) glint(x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, ORG[9], 1);
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return banyan_gajumaru_hi;
},
function(){
const atlatl_hi = (() => {
  // 投槍器と投げ槍　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const ease = u => u * u * (3 - 2 * u);
    let ang = 0, fly = 0, bend = 0;
    if (f < 20) { const u = ease(f / 20); ang = -0.18 * u; bend = 3 * u; }
    else if (f < 26) { const u = ease((f - 20) / 6); ang = -0.18 + 0.82 * u; bend = 3 + Math.sin(u * Math.PI) * 2; }
    else if (f < 36) { ang = 0.64; fly = Math.min(1, (f - 25) / 4); bend = Math.sin((f - 26) * 2) * 2.5 * (36 - f) / 10; }
    else { const u = ease((f - 36) / 12); ang = 0.64 * (1 - u); }
    const Gx = 38, Gy = 50, L = 25, a0 = Math.PI - 0.34 + ang;
    const Hx = Gx + L * Math.cos(a0), Hy = Gy + L * Math.sin(a0);
    const dx = 0.78, dy = -0.625;
    let bx = f < 26 ? Hx : f < 36 ? 16 + fly * 4 : Hx, by = f < 26 ? Hy - 2 : f < 36 ? 42 - fly * 2.5 : Hy - 2;
    if (f >= 36 && f < 40) { bx = 20 - (f - 36) * 1.5; by = 36.8 + (f - 36) * 3; }
    part(() => {
      seg(Gx, Gy, Hx, Hy, 2.9, 2.3, WOOD, (u, v) => (vn(u * 0.5, v * 2.4) - 0.5) * 0.24);
      line(Gx - 1, Gy - 1.4, Hx + 1, Hy - 1.1, WOOD[12], 0.35);
      for (let k = 1; k < 5; k++) {
        const x = Gx + (Hx - Gx) * k / 5, y = Gy + (Hy - Gy) * k / 5;
        if (k % 2) {
          line(x - 0.6, y - 2.4, x + 0.4, y + 2.4, WOOD[2], 0.55);
          line(x + 1.2, y - 2.4, x + 2.2, y + 2.4, WOOD[2], 0.35);
        } else {
          seg(x - 0.4, y - 2.4, x + 0.6, y + 2.4, 1.1, 1.1, GOLD, metal);
          dot(x, y, RED[8], 0.55);
        }
      }
      seg(Hx, Hy, Hx - 2, Hy - 5, 1.8, 0.7, CRM, soft);
      ell(Gx + 2, Gy + 1, 5.2, 4.2, WOOD, wood);
      shape(Gx - 3, Gy - 3, Gx + 8, Gy + 6, (u, v) => {
        const r = Math.hypot((u - Gx - 2) / 5.2, (v - Gy - 1) / 4.2);
        return r > 0.55 && r < 0.72 ? WOOD[2] : 0;
      }, true);
      ell(Gx + 2, Gy + 1, 1.9, 1.6, DRK);
      seg(Gx + 5, Gy + 3, Gx + 10, Gy + 9, 1.3, 0.9, RED, cloth);
      ell(Gx + 11, Gy + 11, 2.2, 2.8, RED, fur);
      line(Gx + 10, Gy + 12, Gx + 9.4, Gy + 14.4, RED[7], 0.3); line(Gx + 12, Gy + 12, Gx + 12.6, Gy + 14.2, RED[9], 0.3);
      dot(Gx + 10.4, Gy + 9.4, GOLD[11], 0.9);
    });
    const len = 45;
    const P = u => [bx + dx * len * u - dy * bend * Math.sin(u * Math.PI), by + dy * len * u + dx * bend * Math.sin(u * Math.PI)];
    part(() => {
      for (let k = 0; k < 12; k++) {
        const a = P(k / 12), b = P((k + 1) / 12);
        seg(a[0], a[1], b[0], b[1], 1.25, 1.2, WOOD, (u, v) => 0.14 + (vn((u + v) * 0.3, (u - v) * 2) - 0.5) * 0.3);
      }
      const tip = P(1);
      const q = (s, w) => [tip[0] + dx * s - dy * w, tip[1] + dy * s + dx * w];
      poly([q(-1, 0), q(2, 3.6), q(9.4, 0), q(2, -3.6)], (u, v, l, x, y) => {
        const side = (u - tip[0]) * -dy + (v - tip[1]) * dx;
        return pick(STL, (side > 0 ? 0.5 : 0.82) + stone(u * 1.5, v * 1.5) * 0.55, x, y);
      });
      line(q(0, 0)[0], q(0, 0)[1], q(8, 0)[0], q(8, 0)[1], STL[14], 0.25);
      seg(q(-2, 0)[0], q(-2, 0)[1], q(1.2, 0)[0], q(1.2, 0)[1], 1.8, 1.8, RED);
      for (let k = 0; k < 3; k++) { const a = q(-1.6 + k * 1.1, 1.8), b = q(-1.1 + k * 1.1, -1.8); line(a[0], a[1], b[0], b[1], CRM[9], 0.24); }
      for (const side of [1, -1]) {
        const at = (u, w) => { const p = P(u); return [p[0] - dy * w * side, p[1] + dx * w * side]; };
        poly([at(0.02, 0), at(0, 5.6), at(0.13, 5), at(0.24, 0)], (u, v, l, x, y) => {
          const barb = Math.sin((u * (dx - dy * side) + v * (dy + dx * side)) * 3.4);
          return pick(RED, (side > 0 ? 0.66 : 0.46) + (barb > 0.5 ? -0.3 : 0.08), x, y);
        });
        const e0 = at(0, 5.6), e1 = at(0.13, 5), e2 = at(0.24, 0);
        line(e0[0], e0[1], e1[0], e1[1], CRM[11], 0.35); line(e1[0], e1[1], e2[0], e2[1], CRM[10], 0.35);
      }
      const n = P(0.25); ell(n[0], n[1], 1.8, 1.8, GOLD);
    });
    if (f >= 26 && f < 35) {
      for (let k = 0; k < 3; k++) {
        const s = (f - 26) * 1.2 + k * 3, x = 10 + k * 8 + s, y = 29 - k * 7 - s * 0.5;
        for (let n = 0; n < (6 - (f - 26) / 2) * 2; n++) glint(x - n * dx * 0.8, y - n * dy * 0.8, n < 4 ? BLU[11] : STL[11], n < 6 ? 3 : 2);
      }
    }
    if (f >= 22 && f < 28) sparkle(Hx + 3, Hy - 5, 2.4, GOLD[10], GOLD[14]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return atlatl_hi;
},
function(){
const drop_spindle_hi = (() => {
  // 手回し紡錘　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wool = (u, v, l, x, y) => pick(CRM, l * 0.72 + 0.26 + (vn(u * 1.1 + Math.sin(v) * 1.5, v * 1.3) - 0.5) * 0.38, x, y);
  const cloudL = bake(() => {
    const puffs = [[25, 12, 8, 6.5], [44, 12, 8, 6], [35, 10, 10, 7], [30, 15, 7, 5], [41, 15, 7, 5]];
    puffs.forEach((p, k) => {
      part(() => {
        ell(p[0], p[1], p[2], p[3], wool);
        for (let n = 0; n < 9; n++) {
          const a = n * 2.4 + k, r = Math.sqrt((n + 0.5) / 9) * 0.72;
          const x = p[0] + Math.cos(a) * r * p[2], y = p[1] + Math.sin(a) * r * p[3];
          path([[x - 1.4, y + 0.6], [x, y - 0.5], [x + 1.5, y + 0.3]], 0.25, 0.25, CRM[y > p[1] ? 6 : 8]);
        }
      });
    });
    for (let n = 0; n < 16; n++) {
      const a = n / 16 * TAU, x = 35 + Math.cos(a) * 17, y = 12 + Math.sin(a) * 7;
      line(x, y, x + Math.cos(a) * 2, y + Math.sin(a) * 1.4, CRM[11], 0.24);
    }
  });
  function scene(f, t, ph) {
    const sw = 1.6 * Math.sin(ph);
    const cx = 35 + sw;
    put(cloudL);
    poly([[30, 17], [40, 17], [36 + sw * 0.3, 26], [34 + sw * 0.3, 26]], (u, v, l, x, y) => {
      const s = Math.sin((u - 35) * 3.4 / Math.max(0.35, (28 - v) / 11) + v * 0.9 - ph * 8);
      return pick(CRM, 0.7 + s * 0.24, x, y);
    });
    for (let v = 25; v <= 33; v += 0.43) {
      const x = 35 + sw * (v - 17) / 18;
      ell(x, v, 0.65, 0.5, (((v * 2 - f) % 4) + 4) % 4 < 2 ? CRM[15] : CRM[6]);
    }
    part(() => {
      cyl(cx - 1, 29, 3, 31, WOOD, woodV);
      ell(cx, 29, 2.3, 2.3, WOOD);
      path([[cx + 1.4, 28], [cx + 2.2, 26.2], [cx + 0.6, 25.4]], 0.5, 0.45, WOOD);
      ell(cx, 61, 1.9, 2.7, WOOD, wood);
    });
    const grow = Math.sin(t * Math.PI) * 1.6;
    part(() => {
      const rx = 9 + grow;
      ell(cx, 42, rx, 8, (u, v, l, x, y) => {
        const bulge = (u - cx) / rx;
        const s = Math.sin((v + bulge * bulge * -1.8 + (u - cx) * 0.34) * 4.6 + f * TAU / 8);
        const s2 = Math.sin((v - (u - cx) * 0.7) * 3.2);
        return pick(CRM, l * 0.72 + 0.2 + s * 0.14 + (s2 > 0.85 ? 0.12 : 0), x, y);
      });
    });
    cyl(cx - 1, 31, 3, 4, WOOD);
    part(() => {
      ell(cx, 53.5, 22, 7.5, (u, v, l, x, y) => pick(WOOD, l * 0.45 + 0.05 + wood(u - cx, v * 2) , x, y));
      ell(cx, 51, 22, 7, (u, v, l, x, y) => {
        const r = Math.hypot((u - cx) / 22, (v - 51) / 7);
        let k = 0.5 - (u - cx) * 0.008 - (v - 51) * 0.02 + Math.sin(r * 34 + vn((u - cx) * 0.3, v) * 3) * 0.08;
        if (r > 0.9) k += v < 51 ? 0.2 : -0.04;
        if (r > 0.82 && r < 0.87) k -= 0.24;
        return pick(WOOD, k, x, y);
      });
      for (let k = 0; k < 8; k++) {
        const a = ph * 2 + k * Math.PI / 4;
        const x = cx + Math.cos(a) * 16, y = 51 + Math.sin(a) * 4.6;
        ell(x, y, 2.6, 1.6, k % 2 ? RED : GOLD);
        dot(x - 0.8, y - 0.4, k % 2 ? RED[13] : GOLD[15], 0.45);
        const b = a + Math.PI / 8;
        dot(cx + Math.cos(b) * 15.6, 51 + Math.sin(b) * 4.5, CRM[9], 0.55);
      }
      ell(cx, 51, 9, 3, WOOD[3]);
      ell(cx, 50.6, 7.6, 2.2, WOOD[5]);
    });
    part(() => { cyl(cx - 1, 45, 3, 6.4, WOOD, woodV); ell(cx + 0.5, 45.4, 2.2, 1, GOLD); });
    for (let k = 0; k < 14; k++) {
      const a = (f % 12) / 12 * Math.PI + k * 0.065;
      glint(cx - 27 * Math.cos(a * 0.35), 51 + 9 * Math.sin(a * 0.35 + 0.2), k < 8 ? STL[10] : STL[12], k < 8 ? 2 : 3);
      glint(cx + 27 * Math.cos(a * 0.35), 51 - 9 * Math.sin(a * 0.35 + 0.2), k < 8 ? STL[10] : STL[12], k < 8 ? 2 : 3);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return drop_spindle_hi;
}
]);
