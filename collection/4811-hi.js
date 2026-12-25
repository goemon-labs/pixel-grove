window.pixelBatch("4811-hi",[
function(){
const mannequin_torso_hi = (() => {
  // 仕立て用トルソー　12fps・48コマ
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
  const LINEN = mat("5c3c28 80583c ab8058 d0a978 ebcd9a fbeac4 fffaf0", (x, y) => tWeave(0.06)(x, y) + tNoise(1.1, 0.1)(x, y));
  const LEG = mat("08060e 1c1628 2c2640 443d5a 625a7a 8a83a0", tStreak(1.6, 0.2, 0.1));
  const WOOD = mat("2a140e 3d2018 5e3320 874d28 b27038 d89a55 f0bc78", tWood(1.4, 0.14));
  const GOLD = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffff");
  const TAPE = mat("8a5412 c2841a f0b42c ffd84e fff3a0 ffffff");
  const STEEL = mat("3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff");
  const PINS = [
    "3a0612 a3192e d42b34 f25445 ff8a6e ffd8c8", "0c1440 27479a 3670cc 56a2ec 9ed4ff e4f6ff", "0a2a20 1f7040 35994a 62c255 a8e57a e8ffc0",
    "4a1430 b8416c e4628a ff90a8 ffc4cc ffe4e8", "1e1236 52337a 7a50a8 a878d0 d6aef0 f8e4ff"
  ].map(s => mat(s));

  function scene(f, ph) {
    const spin1 = Math.sin(ph), sx = 0.86 + 0.14 * Math.cos(ph * 2), X = x => 34 + x * sx;
    // 三脚
    layer(() => {
      seg(34, 52, 19, 62, 1.8, 1.7, LEG);
      seg(34, 52, 49, 62, 1.8, 1.7, LEG);
      seg(34, 52, 34 + spin1 * 4, 62, 1.9, 1.8, LEG);
      cyl(32, 42, 5, 12, LEG);
      ell(34, 52, 4.1, 2.6, GOLD);
    });
    // 胴体
    layer(() => {
      poly([[X(-5), 9], [X(5), 9], [X(6), 15], [X(11), 16.6], [X(17), 19], [X(18), 25], [X(14), 31], [X(10), 37], [X(12), 43],
        [X(15), 49], [X(8), 52], [X(-8), 52], [X(-15), 49], [X(-12), 43], [X(-10), 37], [X(-14), 31], [X(-18), 25], [X(-17), 19], [X(-11), 16.6], [X(-6), 15]],
        LINEN, 2.4, (x, y) => {
          const u = (x - 34) / (18 * sx);
          const bust = 0.16 * Math.exp(-((y - 24) ** 2) / 22) * Math.exp(-((Math.abs(u) - 0.45) ** 2) / 0.05);
          return 0.66 - 0.1 * u - 0.3 * u * u * (u > 0 ? 1.5 : 0.6) + bust - (y - 30) / 190 - 0.1 * Math.exp(-((y - 38) ** 2) / 14);
        });
      // 縫い目
      const seam = [];
      for (let y = 16; y <= 51.6; y += 1.2) {
        const w = y < 26 ? 1 : y < 38 ? 0.75 : 1;
        seam.push([X(spin1 * 11 * w), y]);
      }
      strip(seam, "#80583c", 0.4);
      for (let i = 1; i < seam.length; i += 2) line(seam[i][0] - 1, seam[i][1], seam[i][0] + 1, seam[i][1], "#ab8058", 0.35);
      strip(smooth([[X(-13), 30], [X(0), 33.4], [X(13), 30]], 6), "#ab8058", 0.45);
    });
    // 首のふたと木の頭
    layer(() => {
      ell(34, 9.2, 6.1 * sx, 2.6, WOOD);
      cyl(32, 5, 5, 3.4, WOOD);
      ell(34.5, 4.6, 3.1, 2.1, WOOD);
    });
    // 黄色い巻き尺
    const sw = Math.sin(ph * 2) * 2.5;
    const tape = (pts, ticks) => {
      const p = smooth(pts, 6);
      layer(() => {
        path(p, 1.95, 1.95, TAPE);
        if (ticks) atop(() => {
          for (let i = 1, k = 0; i < p.length - 1; i += 2, k++) {
            const dx = p[i + 1][0] - p[i - 1][0], dy = p[i + 1][1] - p[i - 1][1], l = Math.hypot(dx, dy) || 1;
            const nx = -dy / l, ny = dx / l, s = nx > 0 ? -1 : 1, len = k % 3 === 0 ? 0.6 : 0.6;
            line(p[i][0] + nx * s * 2, p[i][1] + ny * s * 2, p[i][0] - nx * s * (k % 3 === 0 ? len : -len), p[i][1] - ny * s * (k % 3 === 0 ? len : -len), "#3d2018", 0.35);
          }
        });
      }, "#8a5412");
    };
    tape([[X(-6), 14], [X(-9), 24], [X(-7) + sw * 0.5, 36], [X(-9) + sw, 47]], true);
    tape([[X(6), 14], [X(9), 22], [X(6) - sw * 0.5, 32], [X(8) - sw, 41]], true);
    tape([[X(-6), 14], [34, 17.4], [X(6), 14]], false);
    layer(() => box(X(-9) + sw - 2, 46.6, 5, 2.4, 0.5, STEEL, 0.7));
    // 待ち針
    const pin = (a, y, m) => {
      if (Math.cos(a + ph) < -0.1) return;
      const x = X(Math.sin(a + ph) * 13);
      line(x, y, x + 3, y - 2, "#e9eef6", 0.5);
      line(x, y + 0.5, x + 1.6, y - 0.5, "#646d8c", 0.3);
      layer(() => { ell(x + 4, y - 3, 1.9, 1.9, m); dot(x + 3.3, y - 3.7, "#ffffff", 0.45); });
    };
    pin(0.8, 24, PINS[0]);
    pin(-0.9, 42, PINS[1]);
    pin(2.6, 31, PINS[2]);
    pin(3.9, 22, PINS[3]);
    pin(1.9, 45, PINS[4]);
    if (f % 24 < 8) sparkle(57, 13, f % 24 < 4 ? 2 : 1, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return mannequin_torso_hi;
},
function(){
const butter_tea_hi = (() => {
  // バター茶　12fps・48コマ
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
  const WOOD = mat("1e0a06 3a140c 64240f 943a14 c05a1e e68434 ffb864", tWood(0.8, 0.15));
  const TEA = mat("5c3828 8a5a44 b47c5c d09c78 e4bc96 f4d8b4 fff0d8", tNoise(0.28, 0.1));
  const GOLD = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffff");
  const BUTTER = mat("8a5412 c2841a f0b42c ffd84e fff3a0 fffbd8 ffffff", tSpeck(0.03, 0.06));
  const TEAL = mat("0c2c34 14454f 1f6b70 2f9a92 5cc7b2 a6ecd4");
  const RED = mat("3a0612 6e0f24 a3192e d42b34 f25445 ff8a6e");

  const bowl = bake(() => {
    layer(() => {
      poly([[23, 54], [45, 54], [46.4, 57], [49, 61], [19, 61], [21.6, 57]], WOOD, 1.6, x => 0.62 - (x - 30) / 50);
      line(21, 58.4, 47, 58.4, "#ffd84e", 0.6);
    });
    layer(() => {
      poly([[5, 33], [63, 33], [61, 43], [55, 51], [46, 56], [34, 57], [22, 56], [13, 51], [7, 43]], WOOD, 2.4,
        (x, y) => 0.56 + 0.3 * Math.exp(-((x - 17) ** 2) / 40) - (x - 34) / 70 - (y - 44) / 70);
      // 模様の帯
      const top = smooth([[6, 40.6], [20, 44.8], [34, 45.8], [48, 44.8], [62, 40.6]], 6);
      const bot = smooth([[8.4, 46.2], [20, 50.8], [34, 52], [48, 50.8], [59.6, 46.2]], 6);
      poly(top.concat(bot.slice().reverse()), GOLD, 0.8, x => 0.66 - (x - 34) / 90);
      strip(top, "#fff3a0", 0.45);
      strip(bot, "#8a5412", 0.55);
      for (let k = 0; k < 7; k++) {
        const x = 10 + k * 8, y = 49.5 - ((x - 34) / 13) ** 2 * 1.1;
        poly([[x - 3, y], [x, y - 3], [x + 3, y], [x, y + 3]], k & 1 ? TEAL : RED, 1.1);
        ell(x, y, 0.9, 0.9, "#fff3a0");
        for (const d of [-1, 1]) { dot(x + 4, y + d * 1.4, "#64240f", 0.5); }
        dot(x + 4, y, "#fff3a0", 0.45);
      }
    });
    layer(() => ell(34, 32, 29.6, 12.1, WOOD));
    ring(34, 32, 29.6, 12.1, 1.7, GOLD);
    ring(34, 32, 27, 10.2, 0.45, "#c05a1e");
    layer(() => {
      ell(34, 32, 25.5, 9.2, mat("5c3828 8a5a44 b47c5c"));
      ell(34, 33, 24.2, 8.1, TEA);
    }, "#3a140c");
  });

  function scene(f, ph) {
    stamp(bowl);
    // 渦
    for (let arm = 0; arm < 3; arm++) {
      const pts = [];
      for (let k = 0; k <= 22; k++) {
        const r = 6 + k * 0.78, a = k * 0.2 + arm * Math.PI * 2 / 3 - ph;
        pts.push([34 + Math.cos(a) * r, 33 + Math.sin(a) * r * 0.32]);
      }
      for (let i = 1; i < pts.length; i++) {
        const w = 1.1 * (1 - i / pts.length) + 0.25;
        seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w / 1.6, w / 1.6, i < 9 ? "#ffd84e" : i < 16 ? "#ffe9a8" : "#f4d8b4");
      }
    }
    // 溶けるバター
    const melt = Math.sin(ph);
    ell(34, 33.2, 10.4 + melt, 3.6 + melt * 0.4, "#f0b42c");
    ell(33, 32.8, 8.4 + melt, 2.6 + melt * 0.3, "#ffd84e");
    layer(() => {
      const h = 5 + melt;
      poly([[28, 33 - h], [35, 35 - h], [35, 35.4], [28, 33.4]], BUTTER, 0.9, () => 0.62);
      poly([[35, 35 - h], [40, 32 - h], [40, 32.4], [35, 35.4]], BUTTER, 0.9, () => 0.4);
      poly([[28, 33 - h], [33, 30 - h], [40, 32 - h], [35, 35 - h]], BUTTER, 0.9, x => 0.86 - (x - 31) / 60);
      line(29.6, 33 - h, 33, 31 - h, "#ffffff", 0.8);
      dot(31, 34.6 - h * 0.5, "#fff3a0", 0.5);
    }, "#c2841a");
    dot(46 + Math.cos(ph) * 1.5, 34, "#fff3a0", 0.7);
    dot(22, 31 + Math.sin(ph * 2) * 0.6, "#ffd84e", 0.6);
    atop(() => line(9, 38, 12, 45, "#ffb864", 0.9));
    // 湯気
    fx(() => {
      for (let w = 0; w < 3; w++) {
        const bx = 19 + w * 15, t = (f / N * 2 + w * 0.37) % 1;
        for (let k = 0; k < 28; k++) {
          const s = k / 28 * 10, y = 19 - t * 7 - s, x = bx + Math.sin(s * 0.6 - ph * 2 + w * 2) * 2.2;
          const r = 0.95 * Math.sin(Math.PI * (k + 1) / 29);
          if (y > 4 && y < 19 && r > 0.25) {
            ell(x, y, r, r, "#b9bfd6");
            if (r > 0.5) ell(x - 0.2, y, r * 0.55, r * 0.55, "#f4f6fb");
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
return butter_tea_hi;
},
function(){
const safety_mannequin_hi = (() => {
  // 工事現場の誘導人形　12fps・48コマ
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
  const VEST = mat("4a1c0a 8a3214 bd4f16 ee7a1e ff9f32 ffc466 ffe8b0", tWeave(0.04));
  const PANTS = mat("0c1440 1c2a66 27479a 3670cc 56a2ec 9ed4ff", tWeave(0.05));
  const HELM = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffff");
  const SKIN = mat("6a3430 9a5648 c77a60 eda27e ffc59e ffe2c6 fff4e4", tSpeck(0.02, 0.05));
  const GLOVE = mat("5c618a 8e93b4 b9bfd6 dde2ee f4f6fb ffffff");
  const BASE = mat("08060e 1c1628 2c2640 443d5a 625a7a 8a83a0", tSpeck(0.06, 0.08));
  const GREEN = mat("0a2a20 144a35 1f7040 35994a 62c255 a8e57a");
  const RON = mat("6e0f24 a3192e d42b34 f25445 ff8a6e ffc8b0 fff0e0");
  const ROFF = mat("2a040e 4a0a1a 6e0f24 a3192e d42b34");

  const stand = bake(() => {
    layer(() => {
      ell(27, 60, 17.2, 3.6, BASE);
      box(18, 55.6, 19, 4.4, 1, BASE, 1);
    });
    layer(() => {
      for (const x of [19, 28]) {
        cyl(x, 45, 8, 12, PANTS);
        box(x, 52, 8, 2, 0.3, GLOVE, 0.5, 0.75);
        line(x + 5, 46, x + 5, 51, "#1c2a66", 0.45);
      }
    });
  });
  const headL = bake(() => {
    layer(() => ell(27, 22, 10.1, 9.1, SKIN));
    ell(19.4, 26, 1.9, 1.3, "#ff90a8");
    ell(34.6, 26, 1.9, 1.3, "#ff90a8");
    strip(smooth([[24.6, 26.8], [27, 28.2], [29.4, 26.8]], 5), "#8a2c34", 0.65);
    layer(() => {
      shape(14, 5, 40, 17.5, (lx, ly, x, y) => {
        const nx = (lx - 27) / 13, ny = (ly - 16) / 10.5, q = nx * nx + ny * ny;
        return q >= 1 ? 0 : col(HELM, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
      });
    });
    layer(() => {
      box(13, 16, 29, 4, 1.6, HELM, 1.2, 0.56);
      box(25, 4.4, 5, 9, 1.6, HELM, 1.1, 0.7);
      ell(27.5, 12, 4.1, 3.1, GREEN);
      box(26.9, 9.8, 1.4, 4.6, 0.2, GLOVE, 0.3, 0.9);
      box(25.2, 11.4, 4.8, 1.4, 0.2, GLOVE, 0.3, 0.9);
      line(14.5, 16.2, 40, 16.2, "#fff3a0", 0.45);
      dot(19, 9.6, "#ffffff", 0.8);
    }, "#8a5412");
  });

  function scene(f, ph) {
    const th = -0.45 + 0.75 * Math.sin(ph * 2), lit = f % 8 < 5;
    stamp(stand);
    // 胴（反射ベスト）
    const shine = f % 16 < 4;
    layer(() => {
      poly([[18, 29], [37, 29], [40, 34], [39, 47], [16, 47], [15, 34]], VEST, 2.6);
      poly([[24, 29], [31, 29], [27.5, 35.4]], PANTS, 0.6);
      const tape = shine ? "#ffffff" : "#fff3a0", edge = shine ? "#dde2ee" : "#f0b42c";
      box(16, 40, 24, 3.2, 0.3, mat(shine ? "b9bfd6 dde2ee ffffff" : "c2841a f0b42c fff3a0 fffbe0"), 0.6, 0.7);
      for (const [a, b] of [[20.5, 23.5], [34.5, 31.5]]) {
        line(a, 30, b, 39.6, edge, 1.9);
        line(a, 30, b, 39.6, tape, 0.9);
      }
      line(27.5, 35.4, 27.5, 46.6, "#8a3214", 0.6);
      for (let y = 37; y < 46; y += 4) dot(28.8, y, "#dde2ee", 0.45);
      strip([[18, 44.6], [23, 45.4]], "#bd4f16", 0.5);
      strip([[32, 45.4], [37.6, 44.6]], "#bd4f16", 0.5);
    });
    // 下がった腕
    layer(() => {
      seg(16, 33, 11, 43, 3.6, 3.1, PANTS);
      ell(10.5, 45, 3.1, 3.1, GLOVE);
      line(9, 45.6, 9.4, 47.4, "#8e93b4", 0.4);
      line(11, 46, 11.2, 47.6, "#8e93b4", 0.4);
    });
    stamp(headL);
    const blink = f === 15 || f === 16;
    for (const x of [23, 31]) {
      if (blink) line(x - 1.4, 22, x + 1.4, 22, "#251728", 0.7);
      else {
        ell(x, 22, 1.45, 1.8, "#251728");
        dot(x - 0.5, 21.2, "#ffffff", 0.55);
      }
      strip([[x - 1.8, 19.8], [x + 1.8, 19.8]], "#6a3430", 0.5);
    }
    // 振る腕と誘導棒
    const hxx = 40 + Math.cos(th) * 10, hy = 33 + Math.sin(th) * 10, ba = th - 0.75;
    const c = Math.cos(ba), s = Math.sin(ba), ex = hxx + c * 14, ey = hy + s * 14;
    layer(() => {
      seg(hxx + c * 2, hy + s * 2, ex, ey, 3, 3, lit ? RON : ROFF);
      seg(hxx + c * 2, hy + s * 2, hxx + c * 3.6, hy + s * 3.6, 3.05, 3.05, BASE);
      for (const d of [8, 11.4]) line(hxx + c * d - s * 2.7, hy + s * d + c * 2.7, hxx + c * d + s * 2.7, hy + s * d - c * 2.7, lit ? "#ffc8b0" : "#4a0a1a", 0.5);
      if (lit) seg(hxx + c * 5, hy + s * 5, ex - c, ey - s, 0.9, 0.9, "#fff0e0");
    });
    layer(() => {
      seg(38, 33, hxx, hy, 3.9, 3.1, PANTS);
      ell(hxx, hy, 3.3, 3.3, GLOVE);
      line(hxx - 1.6, hy + 0.4, hxx + 1.2, hy + 1.6, "#8e93b4", 0.4);
    });
    if (lit) fx(() => {
      for (let k = 0; k < 4; k++) {
        const a = ba - 1.6 + k * 1.05;
        line(ex + Math.cos(a) * 4.6, ey + Math.sin(a) * 4.6, ex + Math.cos(a) * 6.6, ey + Math.sin(a) * 6.6, k & 1 ? "#ff8a6e" : "#f25445", 0.75);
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
return safety_mannequin_hi;
},
function(){
const aroma_candle_jar_hi = (() => {
  // 瓶入りアロマキャンドル　12fps・48コマ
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
  const frost = (x, y) => tSpeck(0.09, 0.14)(x, y) + tNoise(0.5, 0.08)(x, y);
  const GLASS = mat("5c6e96 8ea6c8 aec4de cfdeee e8f0fa ffffff", frost);
  const WAX = mat("4a3060 6e5090 8e6cb0 ac8cd0 c8aee6 e4d2f6 f8f0ff", frost);
  const PAPER = mat("80583c ab8058 d0a978 ebcd9a fbeac4 fffaf0", tSpeck(0.05, 0.12));
  const WOOD = mat("2a140e 3d2018 5e3320 874d28 b27038", tWood(1.8, 0.14));
  const LEAF = mat("0a2a20 144a35 1f7040 35994a 62c255 a8e57a");
  const VIO = mat("1e1236 52337a 7a50a8 a878d0 d6aef0 f8e4ff");
  const PINK = mat("4a1430 80284f b8416c e4628a ff90a8 ffc4cc");
  const CREAM = mat("5c3c28 ab8058 d0a978 ebcd9a fbeac4 fffaf0");
  const GOLD = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0");

  const jar = bake(() => {
    layer(() => {
      const vx = x => x < 18 ? 0.34 : x < 23 ? 0.9 : x < 28 ? 0.72 : x < 44 ? 0.58 - (x - 28) / 120 : x < 49 ? 0.34 : 0.18;
      poly([[15, 29], [53, 29], [53, 56], [52, 59], [49, 61], [19, 61], [16, 59], [15, 56]], GLASS, 1, vx);
      poly([[17, 36], [51, 36], [51, 55], [48, 57.4], [20, 57.4], [17, 55]], WAX, 1, vx);
      line(17.4, 36, 50.6, 36, "#e4d2f6", 0.5);
      line(19, 59.4, 49, 59.4, "#ffffff", 0.45);
    });
    line(19.2, 33, 19.2, 55, "#ffffff", 0.9);
    line(20.8, 34, 20.8, 45, "#ffffff", 0.45);
    line(50.6, 40, 50.6, 52, "#cfdeee", 0.45);
    // ラベル
    layer(() => {
      box(22, 42, 24, 13, 1, PAPER, 0.8, 0.82);
      for (const y of [43.2, 52.8]) line(23, y, 44.6, y, "#ab8058", 0.4);
      line(34, 45, 34, 52, "#1f7040", 0.6);
      strip(smooth([[34, 51.6], [31.6, 50.4], [30, 47.6]], 4), "#1f7040", 0.55);
      strip(smooth([[34, 51.6], [36.4, 50.4], [38, 47.6]], 4), "#1f7040", 0.55);
      for (const [x, y] of [[34, 45.2], [30, 47], [38, 47]]) {
        for (let k = 0; k < 3; k++) {
          ell(x - 0.7, y - 1.4 + k * 1.3, 0.8, 0.85, VIO);
          ell(x + 0.7, y - 0.9 + k * 1.3, 0.8, 0.85, VIO);
        }
        dot(x, y - 2.4, "#a878d0", 0.5);
      }
    }, "#80583c");
    // 口と蝋
    layer(() => {
      ell(34, 29, 19.6, 6.6, GLASS);
      ell(34, 29, 17.2, 5.1, mat("5c6e96 8ea6c8 aec4de cfdeee"));
      ell(34, 30.5, 16.2, 3.9, WAX);
      ell(31, 30, 8, 2, "#e4d2f6");
      ell(34, 29.6, 3.4, 1, "#f8f0ff");
    }, "#5c6e96");
    // 乾燥花
    line(19, 31, 27, 29, "#1f7040", 0.7);
    line(42, 29, 50, 31, "#1f7040", 0.7);
    for (const [x, y, d] of [[20, 29.4, -1], [24, 28.8, 1], [45, 28.6, -1], [50.6, 30, 1]]) line(x, y, x + d * 1.4, y - 2, "#35994a", 0.55);
    const flower = (x, y, m) => layer(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 2 / 5 - 1.5;
        ell(x + Math.cos(a) * 2.5, y + Math.sin(a) * 1.9, 1.9, 1.65, m);
        line(x + Math.cos(a), y + Math.sin(a) * 0.8, x + Math.cos(a) * 2.8, y + Math.sin(a) * 2, m.r[7], 0.35);
      }
      ell(x, y, 1.45, 1.25, GOLD);
    }, "#3d2018");
    flower(22, 30, PINK);
    flower(46, 31, CREAM);
    flower(41, 33.2, VIO);
    layer(() => { ell(26, 33, 3.1, 1.6, LEAF); ell(49, 28, 2.6, 1.6, LEAF); line(24, 33, 28, 33, "#a8e57a", 0.35); });
    layer(() => box(33, 25.6, 3, 6.6, 0.4, WOOD, 0.6, 0.5), "#2a140e");
  });

  function scene(f, ph) {
    stamp(jar);
    const fl = Math.sin(ph * 6) * 1.1, sway = Math.sin(ph * 4) * 1.2;
    layer(() => {
      poly(smooth([[34 + sway, 11 - fl], [35.6 + sway * 0.6, 14.4], [37.6, 18], [39, 21.4], [37.6, 25], [34, 27.2], [30.4, 25], [29, 21.4], [30.4, 18], [32.4 + sway * 0.4, 14.6], [34 + sway, 11 - fl]], 4), "#ff9f32", 0);
      poly(smooth([[34 + sway * 0.7, 15 - fl], [36, 18.6], [37, 22], [35.8, 25.4], [34, 26.4], [32.2, 25.4], [31, 22], [32, 18.8], [34 + sway * 0.7, 15 - fl]], 4), "#ffd84e", 0);
      ell(34 + sway * 0.25, 22.6, 1.9, 3.1, "#fff8d8");
      ell(34, 26, 1.1, 0.8, "#56a2ec");
      line(34, 26.6, 34, 24.6, "#3d2018", 0.45);
    }, "#bd4f16");
    // 香りの渦
    fx(() => {
      for (let s = 0; s < 2; s++) {
        const m = s ? 1 : -1;
        for (let k = 0; k < 60; k++) {
          const t = (k / 60 + f / N) % 1, a = t * Math.PI * 4;
          const x = 34 + m * (11 + t * 8 + Math.cos(a) * 3.5), y = 25 - t * 18 + Math.sin(a) * 2.5;
          const r = 0.95 * Math.sin(Math.PI * cl(t * 0.94 + 0.05, 0, 1));
          if (y > 3 && r > 0.25 && k % 15 < 13) ell(x, y, r, r * 0.85, hx(t < 0.5 ? "#ac8cd0" : "#c8aee6"));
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
return aroma_candle_jar_hi;
},
function(){
const rubber_bands_hi = (() => {
  // 輪ゴムの箱　12fps・48コマ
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
  const BOX = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffe0", tSpeck(0.03, 0.08));
  const BAND = mat("4a2408 7a4210 a86418 d28a26 eeb044 ffd884 fff4d0");
  const PAPER = mat("80583c ab8058 d0a978 ebcd9a fbeac4 fffaf0", tSpeck(0.05, 0.12));
  const BALL = mat("3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff");

  function band(x, y, rx, ry, a, t) {
    xf(a, x, y, 0, 0);
    layer(() => {
      const th = t || 2.2;
      ring(x, y, rx, ry, th, (lx, ly, v) => col(BAND, v + 0.1 - (ly - y) / ry * 0.08, lx, ly, 0, 0));
      atop(() => {
        const pts = [];
        for (let k = 0; k <= 6; k++) {
          const an = 3.5 + k * 0.17;
          pts.push([x + Math.cos(an) * (rx - th * 0.45), y + Math.sin(an) * (ry - th * 0.45)]);
        }
        strip(pts, "#fff4d0", 0.45);
      });
    }, "#7a4210");
    home();
  }
  const back = bake(() => {
    layer(() => {
      poly([[8, 28], [14, 12], [38, 12], [34, 28]], BOX, 1.4, (x, y) => 0.76 - (y - 12) / 60 - (x - 20) / 150);
      line(15, 13.6, 36.6, 13.6, "#fff3a0", 0.45);
      line(11.6, 23, 34.6, 23, "#c2841a", 0.4);
    });
    layer(() => poly([[8, 29], [15, 23], [44, 23], [38, 30]], BOX, 0, (x, y) => 0.12 + (y - 23) / 40));
    band(20, 26, 8, 3.5, 0.2);
    band(30, 25, 8, 3.5, -0.25);
    band(25, 28, 9, 3.8, 0.05);
  });
  const front = bake(() => {
    layer(() => {
      box(7, 30, 31, 25, 1, BOX, 1.6, 0.66);
      poly([[37.6, 30], [45, 23], [45, 47], [37.6, 55]], BOX, 0.9, (x, y) => 0.34 - (y - 36) / 110);
      line(8, 30.4, 37, 30.4, "#fffbd8", 0.5);
      line(9, 52, 36, 52, "#c2841a", 0.4);
    });
    layer(() => {
      box(12, 37, 21, 12, 1.4, PAPER, 0.9, 0.8);
      ring(19, 43, 5.1, 4.1, 1.6, BAND);
      ring(26, 43, 5.1, 4.1, 1.6, BAND);
    }, "#8a5412");
  });
  const spill = bake(() => {
    band(46, 52, 10, 5, -0.2);
    band(54, 57, 8, 4, 0.3);
    band(36, 57, 10, 4.5, 0.12);
    band(20, 58, 9, 3.8, -0.1);
  });

  function scene(f, ph) {
    stamp(back);
    stamp(front);
    if (f < 24) {
      const u = Math.sin(f / 24 * Math.PI / 2), len = 7 + u * 10;
      band(36 + len * 0.72, 27 - len * 0.2, len, Math.max(2.6, 6 - u * 3.4), -0.27, 1.9);
      layer(() => {
        ell(36 + len * 1.45, 27 - len * 0.45, 2.5, 2.5, BALL);
        dot(35.3 + len * 1.45, 26.2 - len * 0.45, "#ffffff", 0.55);
      });
    } else if (f < 36) {
      const u = (f - 24) / 12;
      band(52 - u * 3, 20 + u * u * 26 - Math.sin(u * Math.PI) * 10, 9 + Math.sin(u * 14) * 2.5, 6 - Math.sin(u * 14) * 2, u * 5);
      if (u < 0.5) fx(() => {
        line(38, 19, 42, 22, "#d28a26", 0.8);
        line(60, 9, 56, 13, "#d28a26", 0.8);
        line(48, 6, 49, 10, "#d28a26", 0.8);
      });
    } else {
      const u = (f - 36) / 12;
      band(49 - u * 7, 46 - Math.abs(Math.sin(u * Math.PI * 2)) * 10 * (1 - u) - u * 19, 9 - u * 2, 5.5 - u * 2, u * 1.2 - 0.3);
    }
    stamp(spill);
    if (f % 24 < 8) sparkle(10, 33, f % 24 < 4 ? 2 : 1, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return rubber_bands_hi;
},
function(){
const harbor_fireworks_hi = (() => {
  // 港の花火夜景　12fps・48コマ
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
  const SKY = mat("0a0c24 0e1030 151a48 202a64 2e3c7c 47508e 685c98", tNoise(0.09, 0.14));
  const SEA = mat("050c20 0a1636 12244c 1c3666 2a5088", tStreak(0.16, 1.6, 0.28));
  const HULL = mat("04040c 0c0a1c 1c1628 2c2640 443d5a");
  const HS = [5, 8, 4, 10, 6, 7, 4, 9, 5, 7, 4];

  const back = bake(() => {
    const frame = [[7, 5], [61, 5], [63, 7], [63, 61], [61, 63], [7, 63], [5, 61], [5, 7]];
    poly(frame, (x, y) => y < 43 ? SKY : SEA, 0, (x, y) => y < 43 ? 0.06 + (y - 5) / 46 : 0.66 - (y - 43) / 36);
    // 対岸の街
    HS.forEach((h, i) => {
      const x = 6 + i * 5.2;
      box(x, 43 - h, 5.2, h + 0.6, 0.2, mat("0c0a20 171230 241c46 342a5c"), 0.8, 0.34);
      if (h > 6) line(x + 2, 43 - h, x + 2, 41.4 - h, "#342a5c", 0.45);
    });
    line(5, 43, 62.6, 43, "#4a3c70", 0.8);
    strip([[7, 5.4], [61, 5.4]], "#2e3c7c", 0.45);
  });

  function boat(x, y, w, mast, ph, f) {
    const dy = Math.sin(ph * 2 + x) * 0.8, m = x + w / 2;
    line(m, y - mast + dy, m, y + dy, "#ab8058", 0.8);
    line(m, y - mast + dy, x + 2, y - 2 + dy, "#646d8c", 0.4);
    line(m, y - mast + dy, x + w - 2, y - 2 + dy, "#646d8c", 0.4);
    line(m - 3.4, y - mast + 4 + dy, m + 3.4, y - mast + 4 + dy, "#80583c", 0.7);
    seg(m - 2.6, y - mast + 4.7 + dy, m + 2.6, y - mast + 4.7 + dy, 0.6, 0.6, "#929cb6");
    ell(m, y - mast - 0.8 + dy, 0.9, 0.9, f % 24 < 12 ? "#f25445" : "#ffffff");
    layer(() => {
      poly([[x, y + dy], [x + w, y + dy], [x + w - 2, y + 3 + dy], [x + w - 4, y + 5.4 + dy], [x + 3, y + 5.4 + dy], [x + 1.4, y + 3 + dy]], HULL, 1.2);
      line(x + 0.5, y + 0.3 + dy, x + w - 0.5, y + 0.3 + dy, "#c0c9da", 0.55);
      line(x + 2, y + 2.6 + dy, x + w - 2, y + 2.6 + dy, "#a3192e", 0.55);
      box(x + 5, y - 3 + dy, 7, 3, 0.5, mat("1c1628 2c2640 443d5a 625a7a"), 0.7);
      for (const k of [6.6, 9.4]) box(x + k, y - 2.4 + dy, 1.4, 1.4, 0.2, "#fff3a0", 0);
    }, "#05061a");
    atop(() => {
      for (let k = 0; k < 3; k++) {
        const wx = m + Math.sin(ph * 4 + k * 2 + x) * 1.6;
        line(wx - 3 + k, y + 6.4 + k * 1.2 + dy * 0.3, wx + 3 - k, y + 6.4 + k * 1.2 + dy * 0.3, "#04040c", 0.55);
      }
    });
  }

  function scene(f, ph) {
    stamp(back);
    for (let k = 0; k < 22; k++) {
      const x = 8 + (k * 23) % 52, y = 7.5 + (k * 11) % 25;
      if ((f + k * 7) % 24 < 16) dot(x, y, k % 3 ? "#9ed4ff" : "#ffffff", k % 5 ? 0.36 : 0.55);
    }
    const bursts = [
      [21, 19, 14, 0, ["#ffd0c0", "#ff8a6e", "#f25445", "#a3192e"]],
      [46, 16, 11, 16, ["#ffffff", "#fff3a0", "#ffd84e", "#ee7a1e"]],
      [43, 29, 9, 32, ["#e4fff4", "#a6ecd4", "#5cc7b2", "#3670cc"]]
    ];
    for (const [cx, cy, sz, off, c] of bursts) {
      const t = (f - off + N) % N;
      if (t < 6) {
        const y = cy + (6 - t) * 3;
        line(cx, y, cx, y + 2, c[1], 0.65);
        line(cx, y + 2.4, cx, y + 4.6, c[3], 0.45);
        ell(cx, y, 0.75, 0.75, c[0]);
        continue;
      }
      if (t >= 36) continue;
      const u = (t - 6) / 30, r = sz * Math.min(1, 0.25 + Math.sqrt(u) * 0.95), fall = u * u * 4;
      const inB = (x, y) => x > 6.5 && x < 61.5 && y > 6.5 && y < 41.5;
      const spoke = (a, from, to, wd) => {
        const P = k => [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k + fall * k];
        const n = 5;
        for (let j = 0; j < n; j++) {
          if (u > 0.78 && j % 2 === 0) continue;
          const k0 = from + (to - from) * j / n, p = P(k0), q = P(k0 + (to - from) / n * 0.8);
          if (inB(p[0], p[1]) && inB(q[0], q[1])) line(p[0], p[1], q[0], q[1], c[j > 3 ? 1 : j > 1 ? 2 : 3], wd);
        }
        const e = P(to);
        if (inB(e[0], e[1]) && !(u > 0.82 && (Math.round(a * 10) & 1))) ell(e[0], e[1], 0.75 - u * 0.3, 0.75 - u * 0.3, hx(c[0]));
      };
      for (let k = 0; k < 16; k++) spoke(k * Math.PI / 8, u > 0.55 ? 0.62 : 0.3, 1, 0.55);
      for (let k = 0; k < 8; k++) if (u < 0.6) spoke(k * Math.PI / 4 + 0.2, 0.18, 0.55, 0.4);
      if (u < 0.3) { ell(cx, cy, 2.4, 2.4, c[1]); ell(cx, cy, 1.2, 1.2, "#ffffff"); }
      // 水面の映り込み
      for (let k = 0; k < 8; k++) {
        const y = 45 + k * 2 + (k > 3 ? 1.6 : 0), w = sz * 0.48 * (1 - u) - k * 0.45;
        const x = cx + Math.sin(ph * 4 + k * 2) * 2;
        if (y < 61.5 && w > 0.4) {
          line(x - w, y, x - w * 0.25, y, c[k < 3 ? 2 : 3], 0.65);
          line(x + w * 0.05, y, x + w, y, c[k < 3 ? 1 : 3], 0.65);
        }
      }
    }
    HS.forEach((h, i) => {
      const x = 6 + i * 5.2;
      for (let k = 0; k < h - 2; k += 2.6) {
        if ((i + Math.round(k) + (f >> 4)) % 4) box(x + 1, 44 - h + k, 1.1, 1.1, 0.1, "#ffd84e", 0);
        if ((i * 3 + Math.round(k)) % 3) box(x + 3, 44 - h + k, 1.1, 1.1, 0.1, "#ff9f32", 0);
      }
    });
    for (let k = 0; k < 9; k++) {
      const x = 9 + k * 6 + Math.sin(ph * 3 + k);
      line(x, 45, x + 1.6, 45, "#f0b42c", 0.6);
      line(x + 0.3, 46.8, x + 1.1, 46.8, "#8a5412", 0.5);
      if (k & 1) dot(x, 48.6, "#bd4f16", 0.4);
    }
    boat(9, 52, 22, 21, ph, f);
    boat(39, 55, 20, 18, ph, f);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return harbor_fireworks_hi;
},
function(){
const referee_cards_hi = (() => {
  // レッドとイエローカード　12fps・48コマ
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
  const RED = mat("3a0612 6e0f24 a3192e d42b34 f25445 ff8a6e ffd0c0", tSpeck(0.02, 0.06));
  const YEL = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffe0", tSpeck(0.02, 0.06));
  const SKIN = mat("6a3430 9a5648 c77a60 eda27e ffc59e ffe2c6 fff4e4", tSpeck(0.02, 0.05));
  const SHIRT = mat("08060e 1c1628 2c2640 443d5a 625a7a 8a83a0", tWeave(0.07));
  const CUFF = mat("5c618a 8e93b4 b9bfd6 dde2ee f4f6fb ffffff");
  const STEEL = mat("232640 3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff", tStreak(0.3, 1.4, 0.14));

  function arm(t, bx, hx0, u, m, mt, flash, edgeC, c4, c3) {
    const hy = 40 - u * 10, x = hx0 + m * u * 2;
    layer(() => {
      seg(bx, 57, bx + m * 2, 50, 6, 5, SHIRT);
      seg(bx + m * 2, 50, x, hy + 6, 5, 3.8, SHIRT);
      line(bx - 3, 56.6, x - 3, hy + 9, "#625a7a", 0.55);
      strip([[bx + m * 2 - 3, 49.4], [bx + m * 2 + 3, 51]], "#08060e", 0.5);
    });
    layer(() => {
      seg(x - m * 0.5, hy + 8, x, hy + 5, 4.1, 3.9, CUFF);
      line(x - 3.4, hy + 7.4, x + 3, hy + 7.4, "#8e93b4", 0.4);
    });
    xf(m * (0.12 + u * 0.1), x, hy, 0, 0);
    layer(() => {
      box(x - 7, hy - 19, 15, 20, 1.6, mt, 1.5, 0.62);
      line(x - 5.4, hy - 17.4, x + 6, hy - 17.4, c4, 0.4);
    }, edgeC);
    if (flash) {
      const k = (t % 24) - 5;
      atop(() => {
        seg(x - 6 + k, hy - 5, x - 0.4 + k, hy - 16.4, 0.8, 0.8, "#ffffff");
        line(x - 3 + k, hy - 5, x + 2.6 + k, hy - 16.4, "#ffffff", 0.45);
      });
    }
    layer(() => ell(x, hy + 3, 5.1, 4.3, SKIN));
    layer(() => {
      seg(x + m * 4, hy + 4, x + m * 3, hy - 3, 2, 1.8, SKIN);
      ell(x + m * 2.9, hy - 3, 0.9, 1.1, "#ffe2c6");
    }, "#9a5648");
    for (const d of [1.6, 3.6, 5.4]) strip(smooth([[x - m * 4.2, hy + d - 0.3], [x - m, hy + d + 0.4], [x + m * 1.8, hy + d]], 4), "#c77a60", 0.45);
    home();
    if (u >= 1) {
      sparkle(x + m * 8, hy - 19, (t % 24) < 12 ? 3 : 2, c4, "#ffffff");
      glint(x - m * 3, hy - 23.6, c3, 0.7);
    }
  }

  function scene(f, ph) {
    const t = f % 48, ease = a => cl(a, 0, 1);
    const up = s => ease(s / 5) * ease((24 - s) / 5);
    arm(t, 13, 18, up(t), -1, RED, t >= 5 && t < 12, "#6e0f24", "#ff8a6e", "#f25445");
    arm(t, 55, 50, up((t + 24) % 48), 1, YEL, t >= 29 && t < 36, "#8a5412", "#fff3a0", "#ffd84e");
    // 笛とひも
    const sw = Math.sin(ph * 2) * 1.5;
    strip(smooth([[25, 41], [27, 46], [29.5, 49], [32 + sw, 49.6]], 5), "#dde2ee", 0.7);
    strip(smooth([[43, 41], [41, 45], [38, 49], [36 + sw, 49.6]], 5), "#b9bfd6", 0.7);
    layer(() => {
      box(32 + sw, 50, 14.4, 6.4, 1, STEEL, 1.4, 0.66);
      ell(32 + sw, 56, 7.1, 6.6, STEEL);
      line(34 + sw, 50.6, 45 + sw, 50.6, "#ffffff", 0.45);
      ring(32 + sw, 56, 5, 4.6, 0.4, "#929cb6");
      dot(29 + sw, 52.8, "#ffffff", 0.9);
    });
    layer(() => ell(32 + sw, 56, 2.7, 2.7, SHIRT), "#646d8c");
    box(37 + sw, 50, 3.4, 2, 0.3, SHIRT, 0.4, 0.3);
    ring(33 + sw, 49.4, 2.9, 2.6, 1.1, YEL);
    if (t % 24 > 6 && t % 24 < 16) fx(() => {
      for (let k = 0; k < 3; k++) {
        const x = 49 + sw + (t % 3) * 0.6;
        line(x, 49.6 + k * 4, x + 2.6, 49 + k * 4.8, k === 1 ? "#ffffff" : "#b9bfd6", 0.7);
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
return referee_cards_hi;
},
function(){
const snow_cornice_hi = (() => {
  // 雪庇の張り出し　12fps・48コマ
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
  const rough = (x, y) => tNoise(0.32, 0.36)(x, y) + tStreak(0.9, 0.3, 0.14)(x, y) + tSpeck(0.06, 0.08)(x, y);
  const RK = mat("14101e 2a2440 433a58 5e5470 7e7290 a298ae c4b8c8", rough);
  const SN = mat("44548c 6c82b8 94aad8 bed2f0 e2eefc ffffff", (x, y) => tNoise(0.24, 0.14)(x, y) + tSpeck(0.08, 0.03)(x, y));

  const rock = bake(() => {
    layer(() => {
      poly([[4, 40], [16, 30], [30, 27], [37, 34], [35, 41], [41, 47], [40, 52], [48, 62], [4, 62]], RK, 1.8, () => 0.48);
      poly([[4, 40], [16, 30], [14, 44], [20, 52], [12, 62], [4, 62]], RK, 1.4, () => 0.66);
      poly([[25, 32], [37, 34], [35, 41], [41, 47], [40, 52], [48, 62], [31, 62], [33, 48], [26, 42]], RK, 1.4, () => 0.27);
      poly([[16, 44], [26, 49], [24, 62], [19, 56]], RK, 1.2, () => 0.56);
      for (const p of [[[16, 30], [18, 41], [26, 49], [24, 62]], [[20, 52], [15, 57], [16, 62]], [[33, 48], [28, 52], [29, 58]], [[14, 44], [8, 46], [4.6, 50]]])
        strip(p, "#14101e", 0.55);
      strip([[20, 37], [27, 40], [30, 45]], "#a298ae", 0.55);
      strip([[8, 48], [13, 52]], "#a298ae", 0.55);
      strip([[35, 56], [40, 58]], "#7e7290", 0.55);
    });
    layer(() => {
      poly([[11, 50], [14, 48], [18, 46], [17, 49.6], [16, 53], [21, 58], [17, 56.6], [14, 56]], SN, 1.2, () => 0.66);
      poly([[30, 47], [34, 44], [34, 50], [34, 56]], SN, 0.9, () => 0.42);
      poly([[5, 45], [9, 44], [7, 48]], SN, 0.7, () => 0.72);
    }, "#2a2440");
  });
  const cornice = bake(() => {
    layer(() => {
      poly([[4, 37], [12, 29], [20, 21], [29, 16], [39, 15], [48, 17], [56, 22], [61, 28], [62, 34], [59, 39],
        [56, 34], [50, 31], [43, 31], [38, 35], [32, 31], [24, 31], [16, 35], [9, 40], [4, 43]],
        SN, 1.6, (x, y) => {
          const top = x < 29 ? 37 - (x - 4) * 0.84 : x < 39 ? 15.5 : 15 + ((x - 39) / 7) ** 2 * 1.5;
          const d = y - top + (vn(x * 0.3, y * 0.3) - 0.5) * 2.4;
          return d < 2 ? 1 : d < 14 ? 0.98 - (d - 2) / 17 : 0.2;
        });
      strip(smooth([[42, 23.6], [50, 25], [56, 29], [59, 35.6]], 6), "#94aad8", 0.7);
      strip(smooth([[14, 33.4], [22, 27], [32, 23.6], [40, 23]], 6), "#e2eefc", 0.6);
      strip(smooth([[18, 33], [28, 28.4], [38, 29], [48, 27.6]], 6), "#94aad8", 0.5);
    }, "#44548c");
    for (const [x, y, h] of [[41, 31, 5.4], [47, 31, 4.2], [35, 33, 4.2], [20, 32, 3]]) {
      layer(() => {
        poly([[x - 1.9, y], [x + 1.9, y], [x + 0.2, y + h]], SN, 0.6, lx => 0.86 - (lx - x + 1) / 6);
        line(x - 0.7, y + 0.6, x - 0.1, y + h * 0.6, "#ffffff", 0.4);
      }, "#6c82b8");
    }
  });

  function scene(f, ph) {
    stamp(rock);
    stamp(cornice);
    for (let k = 0; k < 6; k++) if ((f + k * 8) % 48 < 6) sparkle(16 + k * 8, 30 - [2, 6, 12, 12, 10, 6][k], (f + k * 8) % 6 < 3 ? 1 : 0.4, "#ffffff");
    const t = f % 48;
    if (t >= 10 && t < 38) {
      const u = (t - 10) / 28, x = 58 + u, y = 40 + u * u * 19;
      xf(u * 4, x, y, 0, 0);
      layer(() => {
        poly([[x - 4, y - 2], [x - 1.6, y - 3], [x, y - 4], [x + 4, y - 1], [x + 3.4, y + 1.6], [x + 2, y + 3], [x - 3, y + 3], [x - 4.2, y + 0.6]], SN, 1.8);
      }, "#6c82b8");
      home();
      if (u > 0.2) { glint(x - 3, y - 7, "#bed2f0", 0.75); glint(x + 2, y - 9.4, "#94aad8", 0.6); }
    } else {
      const s = t < 10 ? t / 10 : (t - 38) / 10;
      layer(() => ell(58, 38, 2 + s * 2, 1.5 + s * 2, SN), "#6c82b8");
    }
    // 粉雪
    fx(() => {
      for (let k = 0; k < 40; k++) {
        const u = ((k * 0.137) + f / N * (1 + (k % 2))) % 1, x = 22 + u * 42;
        const y = 13 - (k % 6) * 1.5 + u * u * 16 * ((k % 3) * 0.5 + 0.4) + Math.sin(ph * 3 + k);
        const c = k % 3 ? "#bed2f0" : "#94aad8";
        if (k % 4 === 0) line(x - 2.4, y - 0.4, x, y, c, 0.45);
        ell(x, y, k % 5 ? 0.5 : 0.75, k % 5 ? 0.5 : 0.75, hx(c));
      }
      for (let k = 0; k < 8; k++) {
        const u = (k / 8 + f / N) % 1;
        ell(49 + Math.sin(k * 5) * 5 + u * 8, 43 + u * 17, 0.55, 0.55, hx("#bed2f0"));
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
return snow_cornice_hi;
},
function(){
const berimbau_hi = (() => {
  // ビリンバウ　12fps・48コマ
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
  const WOOD = mat("2a140a 4a2410 754016 a86420 d28c34 f0b860 ffe0a0", tWood(1.3, 0.14));
  const GOURD = mat("3a1c08 7a3c10 a85a16 d07e20 eca436 ffcf6a fff0b8", (x, y) => tNoise(0.5, 0.14)(x, y) + tSpeck(0.08, 0.05)(x, y));
  const RIM = mat("5c3c28 80583c ab8058 d0a978 ebcd9a fbeac4", tWood(1.6, 0.1));
  const RED = mat("3a0612 6e0f24 a3192e d42b34 f25445 ff8a6e", tWeave(0.05));
  const STONE = mat("232640 3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff", tNoise(1, 0.28));
  const SKIN = mat("6a3430 9a5648 c77a60 eda27e ffc59e ffe2c6 fff4e4", tSpeck(0.02, 0.05));

  function scene(f, ph) {
    const t = f % 24, hit = t < 12 ? Math.exp(-t / 4) : 0, bend = 9 + hit * 2.5;
    const bx = u => 26 - Math.sin(u * Math.PI) * bend + u * 4, by = u => 4 + u * 56;
    // 弦
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, vib = Math.sin(u * Math.PI) * hit * 2.2 * (f & 1 ? 1 : -1);
      pts.push([27 + u * 4 + vib, 5 + u * 54]);
    }
    strip(pts, "#646d8c", 0.85);
    strip(pts, "#e9eef6", 0.4);
    // 弓
    const bow = [];
    for (let i = 0; i <= 16; i++) bow.push([bx(i / 16), by(i / 16)]);
    layer(() => {
      path(bow, 1.8, 2.45, WOOD);
      atop(() => {
        for (const i of [3, 6, 11, 14]) line(bow[i][0] - 2.6, bow[i][1], bow[i][0] + 2.6, bow[i][1] + 0.6, "#754016", 0.7);
      });
    });
    layer(() => {
      for (const [x, y] of [[24, 3], [28, 58]]) {
        box(x, y, 5, 4, 1.4, RED, 1, 0.6);
        line(x, y + 1.6, x + 4, y + 1.6, "#ffd84e", 0.55);
      }
    });
    // ひょうたん
    layer(() => {
      ell(30, 47, 13 + hit, 12, GOURD);
      for (const [x, y] of [[21, 49], [24, 54], [20, 45], [28, 56]]) {
        ell(x + 0.4, y, 1.1, 0.8, "#7a3c10");
        dot(x + 0.2, y - 0.3, "#ffcf6a", 0.35);
      }
      strip(smooth([[20, 40.6], [24, 37.8], [29, 37.6]], 5), "#fff0b8", 0.8);
    });
    layer(() => {
      ell(37, 48, 6.1, 9.1, RIM);
      ell(38, 48, 4.1, 7.1, "#3a1a10");
      ell(39, 50, 2.2, 4.2, "#1c0c10");
    });
    strip(smooth([[25, 43.4], [31, 41], [37.4, 40]], 6), "#6e0f24", 1.5);
    strip(smooth([[25, 43], [31, 40.6], [37.4, 39.6]], 6), "#f25445", 0.6);
    // 小石
    const push = t < 4 ? 1 : 0;
    layer(() => {
      ell(23 + push, 31, 4.1, 4.6, STONE);
      dot(21.6 + push, 29.4, "#ffffff", 0.6);
    });
    layer(() => {
      seg(16, 36, 10, 40, 3, 3.6, SKIN);
      ell(18 + push, 34, 4.6, 3.6, SKIN);
      seg(19 + push, 32.6, 22 + push, 33.6, 1.4, 1.2, SKIN);
      line(15.6, 33.4, 19 + push, 35.4, "#c77a60", 0.4);
    });
    // 棒
    const sa = t < 12 ? Math.min(1, t / 6) : cl(1 - (t - 16) / 7, 0, 1);
    const tipx = 30 + sa * 9, tipy = 26 - sa * 5;
    layer(() => seg(tipx, tipy, tipx + 17, tipy - 8 - sa * 4, 1.3, 1.65, WOOD));
    layer(() => {
      seg(tipx + 17, tipy - 7 - sa * 4, tipx + 19, tipy - 1, 2.8, 3.1, SKIN);
      ell(tipx + 16, tipy - 8 - sa * 4, 4.1, 3.9, SKIN);
      for (const d of [-1, 1]) line(tipx + 13, tipy - 8 - sa * 4 + d, tipx + 16, tipy - 7.4 - sa * 4 + d, "#c77a60", 0.4);
    });
    if (t < 3) sparkle(30, 27, 3 - t, "#ffd84e", "#ffffff");
    // 音の輪
    fx(() => {
      for (let k = 0; k < 2; k++) {
        const u = ((f + k * 12) % 24) / 24, r = 15 + u * 9;
        const c = k ? "#2f9a92" : "#5cc7b2";
        for (let j = 0; j < 22; j++) {
          if (u > 0.65 && j % 3 === 2) continue;
          const a = -0.75 + j / 22 * 1.5, b = a + 1.5 / 22;
          const w = 0.95 * (1 - u * 0.5) * (1 - Math.abs(a) * 0.7);
          seg(34 + Math.cos(a) * r, 46 + Math.sin(a) * r, 34 + Math.cos(b) * r, 46 + Math.sin(b) * r, w / 1.6, w / 1.6, hx(c));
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
return berimbau_hi;
},
function(){
const penguin_slide_toy_hi = (() => {
  // ペンギンの坂すべり玩具　12fps・48コマ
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
  const BLUE = mat("0c1440 1c2a66 27479a 3670cc 56a2ec 9ed4ff", tSpeck(0.02, 0.05));
  const STEEL = mat("232640 3c4260 646d8c 929cb6 c0c9da e9eef6 ffffff");
  const YEL = mat("5a360a 8a5412 c2841a f0b42c ffd84e fff3a0 ffffe0");
  const RED = mat("3a0612 6e0f24 a3192e d42b34 f25445 ff8a6e ffd0c0");
  const DARK = mat("08060e 1c1628 2c2640 443d5a 625a7a 8a83a0", tStreak(1.8, 0.6, 0.08));
  const WHITE = mat("8e93b4 b9bfd6 dde2ee f4f6fb ffffff");
  const BEAK = mat("5a2008 8a3214 bd4f16 ee7a1e ff9f32 ffc466");
  const TEAL = mat("14454f 1f6b70 2f9a92 5cc7b2 a6ecd4");
  const slide = [[25, 17], [40, 18], [55, 25], [52, 31], [38, 33], [31, 38], [36, 43], [52, 45], [56, 50], [46, 55], [13, 55]];

  const toy = bake(() => {
    layer(() => {
      ell(34, 59, 29.2, 4.1, BLUE);
      box(6, 55.6, 57, 3.4, 1.4, BLUE, 1, 0.66);
    });
    layer(() => {
      cyl(29, 14, 5, 44, STEEL);
      cyl(47, 25, 4, 32, STEEL);
    });
    for (let k = 0; k < 8; k++) {
      const x = 6 + k * 2.2, y = 52 - k * 5;
      layer(() => {
        box(x, y, 9, 6, 0.8, YEL, 1, 0.42);
        box(x, y, 9, 2.6, 0.8, YEL, 0.8, 0.82);
        for (let i = 1; i < 8; i += 2) line(x + i, y + 0.2, x + i + 0.6, y + 1.2, "#c2841a", 0.35);
      }, "#8a5412");
    }
    const chute = smooth(slide, 4);
    for (let i = 1; i < slide.length; i++) {
      const part = chute.slice((i - 1) * 4, i * 4 + 1);
      layer(() => {
        path(part.map(p => [p[0], p[1] + 3]), 3.1, 3.1, RED);
        path(part.map(p => [p[0], p[1] + 1.4]), 2.3, 2.3, mat("6e0f24 a3192e d42b34 f25445 ff8a6e"));
        strip(part.map(p => [p[0], p[1] + 3.4]), "#ff8a6e", 0.55);
      }, "#6e0f24");
    }
    layer(() => {
      box(18, 17, 10, 3, 0.8, YEL, 0.8, 0.7);
      box(31, 5.6, 2, 10, 0.6, STEEL, 0.6);
      ell(32, 5.4, 1.4, 1.4, YEL);
    });
  });
  const flags = [["#5cc7b2", TEAL], ["#2f9a92", TEAL]];

  function penguin(x, y, m, lean) {
    xf(lean, x, y, 0, 0);
    layer(() => {
      ell(x, y - 6, 4.7, 6.1, DARK);
      ell(x, y - 10.2, 4.1, 3.9, DARK);
      ell(x + m, y - 4.6, 3.1, 4.1, WHITE);
      ell(x + m * 1.2, y - 10, 2.2, 2, WHITE);
      seg(x - m * 3, y - 7, x - m * 5.2, y - 2.8, 1.3, 0.8, DARK);
    });
    ell(x + m * 1.3, y - 10.2, 1, 1.15, "#251728");
    dot(x + m * 1.3 - 0.4, y - 10.6, "#ffffff", 0.36);
    layer(() => {
      poly([[x + m * 3, y - 10], [x + m * 7.2, y - 8.4], [x + m * 3, y - 7]], BEAK, 0.7);
      ell(x - 1.8, y, 1.8, 1.1, BEAK);
      ell(x + 2.2, y, 1.8, 1.1, BEAK);
    }, "#5a2008");
    home();
  }

  function scene(f, ph) {
    stamp(toy);
    const wv = Math.sin(ph * 4);
    layer(() => poly([[33, 3.8], [38, 4.8 + wv * 0.7], [43.4, 7 + wv * 0.3], [38, 9.2 + wv * 0.7], [33, 11]], f % 12 < 6 ? TEAL : mat("14454f 1f6b70 2f9a92 5cc7b2"), 1.2));
    const lens = [];
    let total = 0;
    for (let i = 1; i < slide.length; i++) {
      const d = Math.hypot(slide[i][0] - slide[i - 1][0], slide[i][1] - slide[i - 1][1]);
      lens.push(d);
      total += d;
    }
    for (let n = 0; n < 3; n++) {
      const u = (f / N + n / 3) % 1;
      if (u < 0.42) {
        const s = u / 0.42 * 8, k = Math.floor(s), q = s - k;
        const x = 11 + Math.min(7.5, s) * 2.2, y = 57 - k * 5 - Math.min(1, q * 2) * 5 - (q < 0.5 ? Math.sin(q * 2 * Math.PI) * 2 : 0);
        penguin(x, Math.max(18, y), 1, (k & 1 ? 0.18 : -0.18));
      } else {
        let d = (u - 0.42) / 0.58 * total, i = 0;
        while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
        const a = slide[i], b = slide[i + 1], q = Math.min(1, d / lens[i]), m = b[0] >= a[0] ? 1 : -1;
        penguin(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + 1, m, -m * 0.3);
      }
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
return penguin_slide_toy_hi;
}
]);
