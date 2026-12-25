window.pixelBatch("4241-hi",[
function(){
const dentures_model_hi = (() => {
  // 入れ歯　12fps・48コマ
  const S = 75, OX = 3.5, OY = 3.5;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const gum = R("4a1430 6e1c3e 8e2a4c c24468 e86888 ff94a8 ffc0cc ffe4e8"), tooth = R("8884a0 a8a4bc d8d4e0 f6f2ec fffdf8 ffffff");
  const stipple = (x, y, sx, sy) => HN[sy * D + sx] * 0.07 + VN[sy * D + sx] * 0.1;
  const widths = [[6, 7, -3], [13, 7, -1], [20, 7, 0], [27, 7, 1], [34, 7, 1], [41, 7, 0], [48, 7, -1], [55, 7, -3]];
  function crown(x, y, w, h, down) {
    const x1 = x + w - 0.5, a = x - 0.5, top = y - 0.5, bot = y + h - 0.5, r = 2;
    part(() => {
      const p = down ? [[a, top], [x1, top], [x1, bot - r], [x1 - r * 0.6, bot - 0.3], [x1 - r * 1.4, bot], [a + r * 1.4, bot], [a + r * 0.6, bot - 0.3], [a, bot - r]]
        : [[a, top + r], [a + r * 0.6, top + 0.3], [a + r * 1.4, top], [x1 - r * 1.4, top], [x1 - r * 0.6, top + 0.3], [x1, top + r], [x1, bot], [a, bot]];
      poly(p, tooth, { v: (qx, qy) => { const u = (qx - a) / w; return 0.72 + Math.exp(-Math.pow((u - 0.3) * 5, 2)) * 0.24 - Math.max(0, u - 0.62) * 0.9 - (down ? Math.max(0, y + 2.4 - qy) : Math.max(0, qy - bot + 2.6)) * 0.09; }, tx: speck(0.04), bv: 1.2 });
      line(x + 1, y + (down ? 3 : 1.6), x + 1, y + h - (down ? 3 : 5), WHITE);
    }, { sh: 1 });
  }
  function scene(f, t) {
    const c = f % 16;
    const open = f >= 34 ? 7 : c < 6 ? Math.round(7 * Math.sin((c / 6) * Math.PI / 2)) : c < 10 ? 7 : c < 12 ? 4 : 0;
    const top = 8 + (7 - open), bot = 38 - (7 - open);
    if (open > 1) {
      part(() => {
        for (const x of [11, 57]) seg(x, top + 16, x, bot + 8, 4, 4, gum, { b: -0.2, tx: stipple });
        for (let x = 17; x <= 51; x += 7) {
          rect(x, top + 17, 5, 3, tooth, { v: () => 0.22, bv: 1 });
          rect(x, bot + 2, 5, 3, tooth, { v: () => 0.26, bv: 1 });
        }
      });
    }
    keep("lower", () => {
      part(() => {
        poly([[5, 7], [13, 11], [34, 13], [55, 11], [63, 7], [62, 17], [58, 21.4], [52, 24.4], [34, 26.4], [16, 24.4], [10, 21.4], [6, 17]].map(([x, y]) => [x, y + 30]), gum, { v: (x, y) => 0.8 - (y - 30 + Math.abs(x - 34) * 0.08 - 14) * 0.036 - (x - 34) * 0.003, tx: stipple, bv: 3 });
        path(bez([12, 47], [17, 50.6], [25, 50.6], 10), gum[18], { w: 2 });
        path(bez([44, 52], [52, 51], [57, 47], 10), gum[15]);
      });
      for (const [x, w, dy] of widths) crown(x, 33 + dy, w, 11, false);
      part(() => { for (const [x, w, dy] of widths) ell(x + 3, 44 + dy, 4.7, 3.5, gum, { b: 0.06, tx: stipple }); });
      for (const [x, w, dy] of widths) dot(x + 1.6, 43 + dy, 0.55, gum[20]);
    }, { y: bot - 30 });
    keep("upper", () => {
      part(() => {
        poly([[6, 13], [10, 9.6], [16, 7], [34, 5], [52, 7], [58, 9.6], [62, 13], [63, 24], [55, 21], [34, 19], [13, 21], [5, 24]], gum, { v: (x, y) => 0.92 - (y - 10) * 0.04 - (x - 34) * 0.004, tx: stipple, bv: 3 });
        path(bez([14, 12], [20, 8], [30, 7.4], 10), gum[20], { w: 2 }); path([[32.6, 7.2], [34.6, 7.2]], WHITE);
        for (const x of [20, 34, 48]) { path(bez([x, 12], [x - 0.6, 15], [x, 18], 6), gum[9]); path(bez([x + 0.7, 12], [x + 0.1, 15], [x + 0.7, 18], 6), gum[17]); }
      });
      for (const [x, w, dy] of widths) crown(x, 20 - dy, w, 11, true);
      part(() => { for (const [x, w, dy] of widths) ell(x + 3, 20 - dy, 4.7, 3.5, gum, { b: 0.08, tx: stipple }); });
      for (const [x, w, dy] of widths) dot(x + 1.6, 19 - dy, 0.55, gum[20]);
    }, { y: top - 10 });
    if (open === 0 && f < 34) {
      const y = top + 20, col = hex("ffd848");
      for (const [x, s] of [[3, -1], [64, 1]]) {
        line(x, y, x + s * 2, y, col, { w: 2 });
        line(x, y - 3.6, x + s * 1.8, y - 5.4, col, { w: 2 });
        line(x, y + 3.6, x + s * 1.8, y + 5.4, col, { w: 2 });
      }
    }
    [[23, 2], [44, 6], [16, 8]].forEach(([x, off], i) => {
      const p = (f + off * 3 + i * 5) % 24;
      if (p < 8) spark(x + i, top + 14, p < 2 || p > 5 ? 1 : 3, WHITE, hex("8ad4ff"));
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return dentures_model_hi;
},
function(){
const medicine_grinder_yagen_hi = (() => {
  // 薬研　12fps・48コマ
  const S = 76, OX = 3, OY = -3;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const iron = R("08070e 15131f 2b2a3c 45465e 666a86 9aa0bc d0d6ec ffffff", 28), herb = R("2c4410 47681c 749a28 a6c63c d6e878 f2fcb0");
  const wood = R("3a1808 5a2e18 8e5028 c07c3c eab068 ffd8a0");
  const cast = (x, y, sx, sy) => HN[sy * D + sx] * 0.1 + VN[sy * D + sx] * 0.1;
  const leaves = (x, y, sx, sy) => HN[sy * D + sx] * 0.34 + VN[sy * D + sx] * 0.2;
  function scene(f, t) {
    const wx = 34 + Math.sin(t * 2) * 11;
    const wy = 33 - Math.pow((wx - 34) / 11, 2) * 2;
    const roll = (wx - 34) / 14;
    keep("trayback", () => {
      part(() => {
        poly([[3, 37], [10, 40], [20, 43], [48, 43], [58, 40], [65, 37], [58, 49], [10, 49]], iron, { v: () => 0.08 });
        curve([[3, 37], [12, 42], [24, 45], [44, 45], [56, 42], [65, 37]], 1.7, 1.7, iron, { b: 0.04, tx: cast });
        ell(34, 48, 20, 3.4, herb, { b: -0.1, tx: leaves });
      });
    });
    keep("wheel", () => {
      part(() => {
        ell(34, 33, 15, 15, iron, { b: -0.02, tx: cast });
        ell(34, 33, 11.8, 11.8, iron, { v: (x, y, nx, ny) => 0.1 + (nx * 0.45 + ny * 0.55) * 0.3 });
        ell(34, 33, 10.6, 10.6, iron, { v: (x, y, nx, ny) => 0.36 - (nx * 0.45 + ny * 0.55) * 0.12 + Math.sin(Math.hypot(nx, ny) * 22) * 0.035, tx: cast });
        for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; dot(34 + Math.cos(a) * 13.3, 33 + Math.sin(a) * 13.3, 0.45, iron[Math.cos(a) + Math.sin(a) < 0 ? 17 : 8]); }
      });
    }, { x: wx - 34, y: wy - 33 });
    for (let k = 0; k < 4; k++) {
      const a = roll + k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      part(() => seg(wx + c * 5, wy + s * 5, wx + c * 9, wy + s * 9, 1.2, 1.2, iron, { b: 0.2 }), { sh: 1 });
      dot(wx + Math.cos(a + 0.78) * 7.6, wy + Math.sin(a + 0.78) * 7.6, 0.7, iron[3]);
    }
    keep("tray", () => {
      part(() => {
        poly([[3, 38], [12, 44], [24, 47], [44, 47], [56, 44], [65, 38], [63, 46], [56, 55], [46, 58], [22, 58], [12, 55], [5, 46]], iron, {
          tx: cast, bv: 2.6,
          v: (x, y) => { const d = y - 46 + Math.abs(x - 34) * 0.18; return 0.5 - d * 0.02 - (x - 34) * 0.004 + Math.exp(-Math.pow((x - 18) / 5, 2)) * 0.12; }
        });
        curve([[3, 38], [12, 44], [24, 47], [44, 47], [56, 44], [65, 38]], 1.4, 1.4, iron, { b: 0.16 });
        path([[5, 38.4], [12, 43.2], [24, 46.2], [44, 46.2], [55, 43.4]], iron[23]);
        path(bez([13, 49.4], [16, 51.6], [22, 52.2], 8), iron[22], { w: 2 }); line(24.4, 52.4, 27, 52.4, iron[20], { w: 2 });
        path(bez([9, 51], [34, 60], [59, 51], 16), iron[6]);
        for (const x of [20, 34, 48]) { dot(x, 55.4, 0.8, iron[12]); dot(x - 0.3, 55.1, 0.35, iron[24]); }
      });
      for (const x of [14, 44]) part(() => {
        rect(x, 58, 11, 5, iron, { v: (qx, qy) => (qy > 60.4 ? 0.1 : 0.38 - (qx - x - 5) * 0.022), tx: cast, bv: 1.2 });
        line(x, 57.8, x + 10, 57.8, iron[17]);
      });
    });
    keep("axle", () => {
      part(() => {
        seg(17, 34, 51, 32, 2.6, 2.6, wood, { tx: woodH(0.16) });
        for (const s of [-1, 1]) {
          seg(34 + s * 14, 33 - s, 34 + s * 18, 33 - s, 3.5, 3.5, wood, { tx: woodH(0.14) });
          for (const d of [14.6, 16.6]) line(34 + s * d, 30 - s, 34 + s * d, 36 - s, wood[4]);
        }
      });
      part(() => {
        ell(34, 33, 4.5, 4.5, iron, { b: 0.22 });
        ell(34, 33, 2, 2, wood, { b: 0.1 });
        dot(33.3, 32.3, 0.5, WHITE);
      });
    }, { x: wx - 34, y: wy - 33 });
    keep("spill", () => {
      for (const [x, y, rx, ry] of [[8, 62, 5.6, 3], [61, 62, 4.6, 2.7]]) {
        part(() => { ell(x, y, rx, ry, herb, { tx: leaves }); });
        for (let k = 0; k < 6; k++) dot(x - rx + k * rx * 0.4, y + ry * 0.6 + (k % 2), 0.4, herb[10 + (k % 3) * 4]);
      }
    });
    const dir = Math.cos(t * 2) >= 0 ? -1 : 1, speed = Math.abs(Math.cos(t * 2));
    if (speed > 0.3) {
      for (let k = 0; k < 11; k++) {
        const u = ((f * 2 + k * 7) % 16) / 16;
        const x = wx + dir * (11 + u * 10 + (k % 3) * 2), y = 40 - Math.sin(u * Math.PI) * (6 + (k % 4) * 3) + (k > 6 ? 2 : 0);
        glint(x, y, herb[k % 2 ? 13 : 9], k % 3 ? 2 : 3);
        if (u < 0.6) { glint(x + 0.9, y, herb[5]); glint(x, y - 0.9, herb[k % 2 ? 18 : 13]); }
      }
    }
    if (f % 24 < 6) spark(wx - 7, wy - 8, f % 24 < 2 || f % 24 > 3 ? 1 : 2.2, WHITE, iron[22]);
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return medicine_grinder_yagen_hi;
},
function(){
const skin_cross_section_hi = (() => {
  // 皮膚の断面　12fps・48コマ
  const S = 72, OX = 0, OY = -1;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const epi = R("7a2c3c a84a56 d0706c ee9686 ffb8a0 ffd8c0 fff0e4"), fat = R("8a5008 c87c14 eaa41c ffcc34 ffe87a fff8c0");
  const hairc = R("1c0c08 3a2018 6e4028 a8704c"), sweat = R("1c5c98 3c9cd8 78ccf4 a8e4ff ffffff");
  const red = R("7c1420 c82c3c f46870"), blue = R("20408c 3c64c8 7c9cf0"), gland = R("52203c 8c3a5c b8648c e8a0bc");
  const derm = (x, y, sx, sy) => HN[sy * D + sx] * 0.05 + VN[sy * D + sx] * 0.14;
  const skinTx = (x, y, sx, sy) => VN[sy * D + sx] * 0.08 + (((sx + ((sy >> 2) & 1) * 4) % 8 === 0 && sy % 4 < 2) ? -0.1 : HN[sy * D + sx] * 0.04);
  function scene(f, t) {
    keep("block", () => {
      part(() => {
        stamp++;
        area(5.5, 26.5, 49.5, 66.5, (x, y, sx, sy) => {
          if (x > 49.5 || y > 66) return;
          const w = Math.sin(x * 0.55) * 1.3, d = 51 + Math.sin(x * 0.35) * 1.2, edge = x < 7 ? 0.1 : 0;
          if (y < 29 + w * 0.5) plot(sx, sy, epi, 0.66 + edge - (y - 27) * 0.03, x, y, { tx: skinTx });
          else if (y < 33 + w) plot(sx, sy, epi, y > 32.2 + w ? 0.22 : 0.44 + edge, x, y, { tx: skinTx });
          else if (y < d) plot(sx, sy, epi, 0.74 + edge - (y - 33) * 0.01 - (y < 34 + w ? -0.1 : 0), x, y, { tx: derm });
          else plot(sx, sy, fat, y < d + 1 ? 0.12 : 0.3, x, y, { tx: derm });
        });
        for (let k = 0; k < 30; k++) { const x = 8 + (k * 17) % 41, y = 36 + (k * 11) % 14; path(bez([x, y], [x + 1.2, y + (k % 2 ? 0.8 : -0.8)], [x + 2.4, y], 4), epi[k % 2 ? 11 : 17]); }
        for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) {
          const x = 9 + i * 7 + (j % 2) * 3, y = 54.6 + j * 5;
          if (x < 49) { ell(x, y, 3.8, 3, fat, { over: true, b: 0.08 }); dot(x - 1.2, y - 1, 0.55, fat[20], { over: true }); }
        }
      });
      part(() => {
        poly([[50, 27], [65, 15], [65, 54], [50, 66]], epi, {
          tx: (x, y, sx, sy) => VN[sy * D + sx] * 0.1,
          v: (x, y) => { const v = y + (x - 50) * 0.8; return v < 33 ? 0.3 : 0.54 - (x - 50) * 0.006; }
        });
        stamp++;
        area(50, 27, 65, 66, (x, y, sx, sy) => {
          const v = y + (x - 50) * 0.8;
          if (x > 50 && x < 64.6 && v > 51 && y < 66 - (x - 50) * 0.8) {
            const u = ((x + y) % 7 + 7) % 7, w = v % 5;
            plot(sx, sy, fat, u < 1.2 || w < 0.8 ? 0.14 : 0.42 - (u - 1) * 0.04, x, y, { tx: speck(0.06) });
          }
        });
        path([[50, 33], [65, 21]], epi[5]);
      });
      part(() => {
        poly([[6, 27], [21, 15], [65, 15], [50, 27]], epi, { v: (x, y) => 0.98 - (y - 15) * 0.027 - (x - 36) * 0.0018, tx: skinTx, bv: 1 });
        for (const [x, y] of [[17, 23], [26, 19], [31, 24], [42, 18], [47, 23], [56, 18], [37, 21], [22, 20.4], [51, 19.6], [33, 17.4]]) { ell(x + 0.5, y, 1.1, 0.7, epi[5]); line(x, y + 0.8, x + 1.4, y + 0.8, epi[20]); }
      });
      for (const [y, ramp] of [[48, red], [50.4, blue]]) {
        const p = [[8, y], [15, y - 2], [21, y - 3], [30, y + 1], [39, y - 0.4], [48, y - 2]];
        curve(p, 0.95, 0.95, ramp);
        curve([[21, y - 3], [23, y - 6], [27, y - 7]], 0.55, 0.35, ramp);
      }
      const duct = [[37, 27.4], [35, 31], [38, 35], [35, 39], [37, 42]];
      curve(duct, 0.9, 0.9, gland);
      part(() => { for (const [x, y] of [[35, 43], [39, 42.4], [37, 45.4], [40, 45]]) { ell(x, y, 2.5, 2.1, gland); ell(x, y, 0.9, 0.7, gland[4]); } });
      for (const x of [15, 26]) {
        part(() => {
          seg(x, 27, x + 5, 43, 1.9, 2.3, epi, { b: -0.34 });
          ell(x + 5.5, 44, 3.1, 3.1, epi, { b: -0.3 });
        }, { sh: 1 });
        curve([[x, 27], [x + 5, 43]], 0.7, 0.95, hairc);
        ell(x + 5.6, 44.4, 1.3, 1.4, hairc);
        part(() => { ell(x + 6.4, 34, 2.5, 1.9, fat, { b: 0.04 }); dot(x + 5.6, 33.2, 0.45, WHITE); }, { sh: 1 });
      }
    });
    const hair = (x, y, len, off) => {
      const s = Math.sin(t * 2 + off) * 2.6;
      const p = bez([x, y], [x - 2, y - len * 0.7], [x + 2 + s, y - len], 14);
      ell(x, y + 0.3, 1.7, 0.9, epi[4]);
      part(() => { curve(p, 1.25, 0.35, hairc, { b: -0.05 }); path(p.slice(1, 10).map(q => [q[0] - 0.4, q[1]]), hairc[17]); }, { sh: 0 });
    };
    hair(25, 19, 12, 0.6);
    hair(45, 20, 13, 1.8);
    hair(56, 17, 10, 2.6);
    hair(15, 26, 15, 0);
    hair(26, 26, 13, 1.1);
    const drop = (x, y, off, max) => {
      const c = (f + off) % 48;
      if (c < 36) {
        const r = 0.9 + Math.min(1, c / 24) * max;
        part(() => { ell(x, y - r * 0.6, r, r * 0.92, sweat, { v: (a, b, nx, ny) => 0.46 + ny * 0.3 + nx * 0.12 }); if (r > 1.4) { dot(x - r * 0.36, y - r * 0.95, r * 0.24, WHITE); dot(x + r * 0.34, y - r * 0.3, r * 0.13, sweat[18]); } });
      } else if (c < 44) {
        spark(x, y - 2, c < 40 ? 2 : 3, sweat[16], sweat[7]);
        for (const [dx, dy] of [[-2.4, -3], [2.4, -3.4], [0, -5]]) glint(x + dx * (c - 35) / 5, y + dy * (c - 35) / 5, sweat[14]);
      }
    };
    drop(37, 26, 0, 3.4);
    drop(52, 22, 22, 2.4);
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return skin_cross_section_hi;
},
function(){
const ahoge_hair_hi = (() => {
  // ぴょこんとアホ毛　12fps・48コマ
  const S = 71, OX = -1, OY = 0;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const hr = R("261008 3e1e14 62301c 8a4826 b56a32 dc9648 ffc070 ffe4ac", 28), sk = R("a86450 d88c6c f4b48c ffd8b8 ffecd8");
  const cloth = R("0e3c48 1c6a72 2a94a0 56c0c4 a0e4e0"), line1 = hex("ffcc34");
  const strands = (x, y, sx, sy) => {
    const a = Math.atan2(y - 24, x - 36), r = Math.hypot(x - 36, y - 24);
    const k = Math.sin(a * 46 + r * 0.22) * 0.6 + Math.sin(a * 23 - r * 0.1) * 0.4;
    return k * 0.07 + HN[sy * D + sx] * 0.03;
  };
  function scene(f, t) {
    const c = f % 24;
    const spring = Math.cos(c * Math.PI / 4) * Math.exp(-c / 9);
    const head = c < 3 ? 1 : 0;
    keep("body", () => {
      part(() => { rect(28, 53, 13, 8, sk, { v: (x, y) => 0.5 + (y - 56) * 0.05 - (x - 34) * 0.02 }); });
      part(() => {
        poly([[14, 66], [19, 59], [28, 57], [34, 61], [40, 57], [49, 59], [54, 66]], cloth, { v: (x, y) => (y < 61 ? 0.74 : x < 40 ? 0.54 : 0.34) - (x - 34) * 0.004, tx: weave(0.045), bv: 1.6 });
        path([[28, 57.4], [34, 61.2], [40, 57.4]], cloth[19], { w: 2 });
        path([[21, 66], [23, 61]], cloth[6]); path([[47, 66], [45, 61]], cloth[4]);
      });
    });
    keep("head", () => {
      for (const [x, b] of [[14, 0.05], [54, -0.12]]) part(() => {
        ell(x, 45, 4, 5.5, sk, { b });
        ell(x, 45, 1.8, 3, sk, { v: (qx, qy, nx, ny) => 0.3 + ny * 0.14 });
      });
      part(() => {
        ell(34, 40, 20, 18.5, hr, { b: -0.24, tx: strands });
        poly([[15, 40], [14, 52], [19, 51], [19, 58], [25, 53], [29, 60], [34, 54], [40, 60], [43, 53], [49, 57], [49, 51], [55, 52], [53, 40]], hr, { v: (x, y) => (x < 26 ? 0.34 : x < 44 ? 0.24 : 0.14) - (y - 48) * 0.008, tx: strands, bv: 1.2 });
      });
      const flow = (a, b, d, k) => path(bez(a, b, d, 16), hr[k], { over: true });
      part(() => {
        const lock = (a, b, d, k) => { flow(a, b, d, k); flow([a[0] + 0.4, a[1] + 0.3], [b[0] + 1, b[1] + 0.6], [d[0] + 1.2, d[1] - 1], k - 4 > 1 ? k - 4 : k + 5); };
        ell(34, 40, 19, 17.6, hr, { b: -0.24, tx: strands });
        lock([36, 27], [22, 30], [17, 46], 7);
        lock([36, 27], [28, 37], [24, 52], 6);
        lock([36, 27], [40, 40], [35, 53], 5);
        lock([36, 27], [50, 33], [50, 48], 4);
        lock([34, 26], [22, 27], [18, 37], 18);
        lock([34, 28], [26, 34], [22, 44], 15);
        lock([38, 28], [48, 32], [51, 40], 12);
        for (let x = 20; x <= 45; x += 0.45) {
          const y = 30 + (x - 31) * (x - 31) / 38 + Math.sin(x * 2.2) * 0.7;
          if (Math.sin(x * 0.72) > -0.82) {
            line(x, y, x, y + 1, hr[x < 37 ? 19 : 15], { over: true });
            if (x > 23 && x < 34) line(x, y - 0.8 - Math.sin(x * 3) * 0.5, x, y, hr[x < 30 ? 25 : 22], { over: true });
          }
        }
        ell(36, 26.5, 3.4, 1.6, hr[4]);
      }, { nl: true, sh: 0 });
    }, { y: head });
    const root = [35, 23 + head];
    const tip = [47 + spring * 7, 13 - spring * 6 + Math.abs(spring) * 2];
    const ctrl = [33 - spring * 2, 5 - spring * 2];
    part(() => {
      const p = bez(root, ctrl, tip, 20);
      curve(p, 3, 0.7, hr, { b: -0.08 });
      path(bez([root[0] - 1.2, root[1] - 2], [ctrl[0] - 1, ctrl[1] + 1], [tip[0] - 4, tip[1] - 2.4], 16), hr[23], { w: 2 });
      path(bez([root[0] + 1, root[1] - 2], [ctrl[0] + 1.6, ctrl[1] + 3], [tip[0] - 1, tip[1] + 0.4], 16), hr[8]);
    });
    if (c < 10) {
      const r = c < 5 ? 0 : 2;
      for (const [x, y, dx, dy] of [[55, 8, 1, -1], [58, 15, 1, 0], [56, 21, 1, 1]]) line(x + r * dx, y + r * dy, x + (r + 2.6) * dx, y + (r + 2.6) * dy, line1, { w: 2 });
      line(22 - r, 12, 19.4 - r, 9.4, line1, { w: 2 }); line(20.6 - r, 19, 17 - r, 19, line1, { w: 2 });
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ahoge_hair_hi;
},
function(){
const third_eye_hi = (() => {
  // 額の第三の目　12fps・48コマ
  const S = 71, OX = 1, OY = 4;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const hair = R("180c30 2a1848 44286e 643c98 8e5cc4 c49ae8 e8d0ff"), skin = R("9c5448 c4785c e8a47c fcc8a0 ffe0c0 fff0dc");
  const gold = R("5c3404 a86408 f4b01c ffe450 fff8b0"), aura = R("7420b8 b44cf0 e0a0ff f8e0ff"), lash = R("3c1428 7a3048");
  const blush = hex("e87884");
  const flowing = (x, y, sx, sy) => Math.sin(sx * 1.6 + (x < 34 ? 1 : -1) * sy * 0.35 + VN[(sy >> 2) * D + sx] * 7) * 0.07;
  function scene(f, t) {
    const open = f < 8 ? 0 : f < 22 ? ease((f - 8) / 14) : f < 38 ? 1 : f < 46 ? 1 - ease((f - 38) / 8) : 0;
    keep("back", () => {
      part(() => {
        poly([[8, 58], [8, 30], [13, 16], [23, 9], [34, 7], [45, 9], [55, 16], [60, 30], [60, 58], [54, 54], [52, 60], [46, 50], [22, 50], [16, 60], [14, 54]], hair, { v: (x, y) => (x < 34 ? 0.36 : 0.22) - (y - 30) * 0.003, tx: flowing, bv: 2.4 });
        for (const [x, s] of [[11, -1], [14, -1], [57, 1], [54, 1]]) path(bez([x - s * 2, 26], [x + s * 1.5, 40], [x, 54], 12), hair[s < 0 ? 12 : 8]);
      });
    });
    keep("face", () => {
      part(() => {
        poly([[14, 22], [54, 22], [54, 48], [51, 55], [44, 58], [24, 58], [17, 55], [14, 48]], skin, {
          v: (x, y) => 0.84 - Math.max(0, x - 44) * 0.024 - Math.max(0, y - 52) * 0.035 + Math.max(0, 20 - x) * 0.015 - Math.max(0, 34 - y) * 0.022, tx: speck(0.02), bv: 2.4
        });
        path(bez([34, 46], [33.6, 50], [32.6, 53], 8), skin[11]); path(bez([33, 54], [34, 54.8], [35.4, 54], 6), skin[5]); dot(34.2, 52, 0.5, WHITE);
        for (const x of [21, 47]) {
          ell(x, 52, 3.2, 1.7, blush, { over: true });
          for (let k = -1; k <= 1; k++) line(x + k * 1.6 + 0.5, 51.2, x + k * 1.6 - 0.3, 52.8, hex("f8a0a4"));
        }
        path(bez([31.6, 56.2], [34, 57], [36.4, 56.2], 6), hex("c45868"), { w: 2 });
      });
    });
    const up = open > 0.9;
    for (const [x, d] of [[19, -1], [39, 1]]) {
      curve(bez([x, 45], [x + 5, up ? 48 : 49], [x + 10, 45], 12), 0.9, 0.9, lash, { b: 0.1 });
      const ex = d < 0 ? x : x + 10;
      line(ex, 45, ex + d * 1.8, 43.8, lash[5], { w: 2 });
      for (let k = 2; k <= 8; k += 2) { const u = k / 10, y = 45 + 2 * u * (1 - u) * (up ? 3 : 4); line(x + k, y + 0.6, x + k + (k - 5) * 0.14, y + 2.2, lash[9]); }
      path(bez([x + 1, 43.4], [x + 5, 45], [x + 9, 43.4], 8), skin[10]);
      path(bez([x, 39], [x + 5, 36], [x + 10, 39 + (d < 0 ? 1 : -1)], 10), hair[5], { w: 2 });
    }
    keep("bangs", () => {
      part(() => {
        poly([[11, 34], [12, 18], [22, 10], [34, 8], [46, 10], [56, 18], [57, 34], [53, 28], [52, 41], [47, 26], [44, 34], [40, 18], [34, 14], [28, 18], [24, 34], [21, 26], [16, 41], [15, 28]], hair, { v: (x, y) => (y < 14 ? 0.6 : x < 30 ? 0.52 : x < 38 ? 0.48 : 0.36) - (y - 20) * 0.004, tx: flowing, bv: 1.6 });
        for (const p of [[[34, 11], [22, 14], [15, 30]], [[34, 11], [27, 16], [22, 27]], [[34, 11], [45, 16], [52, 32]], [[34, 11], [40, 16], [43, 27]], [[34, 11], [18, 18], [13, 30]], [[34, 11], [50, 16], [55, 29]], [[33, 11], [25, 16], [24, 29]]]) {
          path(bez(p[0], p[1], p[2], 14), hair[p[2][0] < 34 ? 14 : 3], { over: true });
        }
        path(bez([17, 19], [21, 12.6], [30, 10.4], 12), hair[19], { w: 2 }); path(bez([20, 19], [24, 14], [30, 12.6], 10), hair[15]);
        path(bez([42, 11], [49, 14], [52, 20], 10), hair[13]);
      });
      for (const x of [12, 56]) part(() => {
        curve(bez([x, 28], [x + (x < 34 ? -2.4 : 2.4), 42], [x + (x < 34 ? -1 : 1), 56], 14), 3.3, 0.7, hair, { b: -0.04, tx: flowing });
        path(bez([x - 1.4, 30], [x + (x < 34 ? -3.4 : 1.2), 42], [x + (x < 34 ? -1.6 : 0.6), 52], 12), hair[x < 34 ? 15 : 11]);
      });
    });
    const cx = 34, cy = 27, half = 9.5, w = open * 5.4;
    part(() => {
      const almond = (ww, ramp, o) => {
        area(cx - 7, cy - 11, cx + 7, cy + 11, (x, y, sx, sy) => {
          const v = (y - cy) / half;
          if (Math.abs(v) >= 1 || Math.abs(x - cx) > ww * (1 - v * v)) return;
          plot(sx, sy, ramp, o.v ? o.v(x, y) : 0.5, x, y, o);
        });
      };
      almond(6.2, skin, { v: x => 0.5 - (x - cx) * 0.035 });
      if (w > 0.6) {
        almond(w, gold, {
          v: (x, y) => {
            const d = Math.hypot((x - cx) * 1.15, (y - cy) * 0.75), a = Math.atan2(y - cy, x - cx);
            return d < 1.6 ? 0 : d < 4 ? 0.8 - d * 0.05 + Math.sin(a * 14) * 0.08 + (y - cy) * 0.04 : d < 5.6 ? 0.5 : 0.24;
          }
        });
        if (w > 2.4) { ell(cx, cy, 1.1, 2.6, hair[1], { over: true }); dot(cx - 1.3, cy - 2.6, 0.9, WHITE); dot(cx + 1.2, cy + 2.2, 0.45, WHITE); }
        path(bez([cx, cy - half], [cx - w * 2, cy], [cx, cy + half], 16), gold[4], { w: 2 });
        path(bez([cx, cy - half], [cx + w * 2, cy], [cx, cy + half], 16), gold[7]);
      } else {
        almond(3.6, skin, { v: x => (x < cx ? 0.72 : 0.34) });
        line(cx, cy - 8.6, cx, cy + 8.6, gold[5], { w: 2 });
        line(cx, cy - 4, cx, cy + 4, gold[14], { w: 2 });
      }
    }, { sh: 0 });
    for (const s of [-1, 1]) {
      part(() => { poly([[cx, cy + s * 9.6], [cx + 1.3, cy + s * 11.2], [cx, cy + s * 12.8], [cx - 1.3, cy + s * 11.2]], gold, { v: (x, y) => 0.7 - (x - cx) * 0.2, bv: 0.6 }); }, { sh: 0 });
    }
    if (open > 0.6) {
      const pulse = f % 8;
      for (let k = 0; k < 8; k++) {
        const ang = k * Math.PI / 4 + Math.PI / 8, r = 11 + (pulse % 4) * 1.6 + (k % 2) * 2, c = Math.cos(ang) * 1.1, s = Math.sin(ang);
        line(cx + c * r, cy + s * r, cx + c * (r + 3), cy + s * (r + 3), aura[14], { w: 2 });
        line(cx + c * (r + 3), cy + s * (r + 3), cx + c * (r + 5.6), cy + s * (r + 5.6), aura[7]);
        glint(cx + c * r, cy + s * r, aura[20], 3);
      }
      for (const [x, y] of [[6, 12], [62, 14], [5, 40], [63, 38], [34, 3]]) {
        if ((f + x) % 12 < 7) spark(x, y, (f + x) % 12 < 2 ? 1 : 2.2, aura[16], aura[7]);
      }
    } else if (open > 0.05) {
      for (const x of [cx - 9, cx + 9]) { glint(x, cy, aura[16], 3); glint(x + (x < cx ? -1.2 : 1.2), cy, aura[8]); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return third_eye_hi;
},
function(){
const electromagnet_coil_hi = (() => {
  // 電磁石の実験　12fps・48コマ
  const S = 72, OX = 1, OY = 2;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const steel = R("2c3450 4c5470 7a86a4 aebbd4 dce6f8 ffffff"), copper = R("4a0c08 8e1c1c cc3420 f4642c ffa458 ffe0a0", 28);
  const lime = R("0c3a22 1c6a3c 2ea04c 6cd064 c0f4a0"), dark = R("14141f 2a2a3e 4a4a66 7a86a4");
  const volt = R("c88a10 ffd830 fff6a0 ffffff");
  const rust = (x, y, sx, sy) => HN[sy * D + (sx >> 2)] * 0.1 + VN[sy * D + sx] * 0.06;
  const wireL = [[17, 21], [8, 24], [5, 36], [5, 50], [10, 53]], wireR = [[43, 21], [42, 32], [40, 40], [39, 47], [36, 53]];
  function clip(key, x, y, ang) {
    keep("clip", () => {
      part(() => {
        const p = [[31, 28], [31, 36], [29, 37], [27, 35], [27, 25], [30, 23], [34, 26], [34, 37], [31, 40]];
        curve(p, 1, 1, steel, { b: 0.06 });
        path(p.map(q => [q[0] - 0.35, q[1] - 0.3]), steel[20]);
      });
    }, { x: x - 30, y: y - 30, a: ang, cx: 30, cy: 30 });
  }
  function scene(f, t) {
    const on = f < 30;
    keep("base", () => {
      part(() => {
        for (const p of [wireL, wireR]) {
          curve(p, 1.4, 1.4, copper, { b: -0.02 });
          path(p.map(q => [q[0] - 0.45, q[1] - 0.45]), copper[22]);
        }
      });
      part(() => {
        seg(9, 17, 56, 17, 3.2, 3.2, steel, { b: -0.04, tx: rust });
        poly([[56, 14], [64.4, 17.3], [56, 21]], steel, { v: (x, y) => (y < 17 ? 0.66 : 0.28), tx: rust, bv: 0.8 });
        line(9, 15.2, 57, 15.2, steel[18]);
      });
      part(() => {
        rect(7, 9, 4, 17, steel, { v: (x, y) => 0.76 - (x - 7) * 0.16 - (y - 9) * 0.008, tx: rust, bv: 1 });
        line(7.4, 10, 7.4, 24, steel[20]);
      });
    });
    keep("coil", () => {
      for (let k = 0; k < 9; k++) {
        const x = 16 + k * 3.6;
        part(() => {
          seg(x, 11, x + 2.4, 23, 2.05, 2.05, copper, { b: 0.02 });
          line(x - 0.6, 11.4, x + 1.6, 22.2, copper[23]);
          line(x + 1.3, 10.4, x + 3.6, 22, copper[5]);
        }, { sh: 1 });
      }
    });
    keep("cell", () => {
      const roll = (y0, h) => (x, y) => 0.5 + Math.exp(-Math.pow((y - y0 - h * 0.24) / 1.4, 2)) * 0.46 - Math.max(0, (y - y0) / h - 0.6) * 0.9;
      part(() => {
        rect(10, 47, 27, 13, lime, { v: roll(47, 13), tx: speck(0.035), bv: 1 });
        rect(27, 47, 10, 13, dark, { v: roll(47, 13), tx: speck(0.035), bv: 1 });
        line(26.6, 47, 26.6, 59, steel[18]);
        line(14.6, 54, 21.4, 54, volt[18], { w: 3 }); line(17.7, 51, 17.7, 57.4, volt[18], { w: 3 });
        line(29.6, 54, 34, 54, WHITE, { w: 3 });
        line(10.6, 48, 10.6, 58.6, steel[8]);
      });
      part(() => { rect(37, 50, 3, 7, steel, { v: (x, y) => 0.8 - (y - 50) * 0.09, bv: 0.8 }); });
      part(() => { rect(8, 49, 2, 9, steel, { v: (x, y) => 0.72 - (y - 49) * 0.06, bv: 0.6 }); });
    });
    if (on) {
      for (const p of [[...wireR].reverse(), wireL]) {
        for (let i = 0; i < p.length - 1; i++) {
          for (let s = 0; s < 12; s++) {
            const u = s / 12, x = p[i][0] + (p[i + 1][0] - p[i][0]) * u, y = p[i][1] + (p[i + 1][1] - p[i][1]) * u;
            const q = (i * 12 + s - f * 4 + 960) % 24;
            if (q < 7) glint(x, y, q < 2 ? volt[10] : q < 5 ? WHITE : volt[18], 3);
          }
        }
      }
      const k = Math.floor(f / 2) % 9;
      for (const [n, c] of [[k, 17], [(k + 8) % 9, 9], [(k + 4) % 9, 17]]) {
        const x = 16 + n * 3.6;
        line(x, 11.4, x + 2.2, 22.4, volt[c], { w: 3 });
        line(x + 0.2, 13, x + 1.7, 20, volt[21]);
      }
      if (f % 8 < 4) {
        for (const [x, y, dx, dy] of [[24, 6, -1, -1], [31, 5, 0, -1], [38, 6, 1, -1], [62, 11, 1, -1], [64, 24, 1, 1]]) line(x, y, x + dx * 2.6, y + dy * 2.6, volt[10], { w: 2 });
      }
    }
    const lift = (start, end) => {
      if (f < start) return 0;
      if (f < start + 6) return Math.pow((f - start) / 6, 2);
      if (f < end) return 1;
      if (f < end + 6) return 1 - Math.pow((f - end) / 6, 2);
      return 0;
    };
    const a = lift(3, 30), b = lift(8, 31);
    clip("a", 57, 53 - a * 24, 0.9 * (1 - a) + Math.sin(t * 4) * 0.08 * a);
    clip("b", 46 + b * 3, 57 - b * 15, 1.5 - b * 1.9);
    if (f >= 36 && f < 40) for (const x of [44, 49, 55, 61]) line(x, 64, x + 1.4, 63.2, steel[9], { w: 2 });
    if (f >= 9 && f < 14) spark(60, 25, 2, volt[14], volt[7]);
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return electromagnet_coil_hi;
},
function(){
const pet_bottle_rocket_hi = (() => {
  // ペットボトルロケット　12fps・48コマ
  const S = 76, OX = -1, OY = 6;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const pet = R("4c78a8 6c9cc4 9cccea c8e8fa eaf8ff ffffff"), water = R("0e4a94 1c6cc8 30a0ec 8cdcff e0f8ff");
  const red = R("5c0a18 a41c2a e43434 ff7c5c ffc0a0"), gray = R("24242f 3c3c54 62647e 8e92aa c0c4d8");
  const wood = R("6c3c12 b06c24 da9a40 f4c060 ffe0a0"), gold = R("b06c24 e8a018 ffd030 fff0a0 ffffff");
  function scene(f, t) {
    let up = 0;
    if (f >= 10 && f < 18) up = 7 * Math.sin(((f - 10) / 8) * Math.PI / 2);
    else if (f >= 18 && f < 28) up = 7;
    else if (f >= 28 && f < 40) up = 7 * (1 - Math.pow((f - 28) / 12, 2));
    up = Math.round(up);
    const shake = f >= 4 && f < 10 ? (f % 2) : 0;
    const x = 36 + shake, y = 13 - up;
    keep("pad", () => {
      part(() => {
        for (const s of [-1, 1]) { seg(36 + s * 10, 55, 36 + s * 17, 63, 1.8, 1.8, gray, { b: 0.04 }); dot(36 + s * 17, 63, 1.4, gray, { b: -0.1 }); }
      });
      part(() => {
        rect(18, 56, 37, 5, wood, { v: (a, b) => (b < 56.8 ? 0.82 : b < 58.6 ? 0.62 : 0.3) - (a - 36) * 0.004, tx: woodH(0.1), bv: 0.8 });
        for (const a of [21, 33, 39, 51]) { dot(a, 57.8, 0.6, gray[5]); dot(a - 0.2, 57.5, 0.3, gray[19]); }
      });
      part(() => {
        for (const a of [30, 40]) {
          rect(a, 49, 3, 7, gray, { v: qx => 0.66 - (qx - a) * 0.17, bv: 0.5 });
          rect(a - 1, 49, 5, 2, gray, { v: () => 0.82, bv: 0.6 });
        }
      });
    });
    if (f >= 10 && f < 34) {
      const nz = y + 39, width = f < 26 ? 1 : 1 - (f - 26) / 8;
      part(() => {
        poly([[x - 2.4, nz], [x + 2.4, nz], [x + 2.4 + 7 * width, 57], [x - 2.4 - 7 * width, 57]], water, {
          v: (a, b) => {
            const d = Math.abs(a - x), v = (b * 2 - f * 5 + d * 3 + Math.sin(a * 2.3) * 1.2 + 400) % 9;
            return d < 1.8 ? (v < 4 ? 1 : 0.76) : v < 2.6 ? 0.78 : v < 6 ? 0.5 : 0.28;
          }
        });
        for (const s of [-1, 1]) ell(x + s * (8 * width + 2), 56, 4 * width + 0.6, 2.6, water, { b: 0.12, tx: mottle(0.3) });
      }, { sh: 0 });
      for (let k = 0; k < 22; k++) {
        const u = ((f * 3 + k * 5) % 16) / 16, s = k % 2 ? 1 : -1;
        const qx = x + s * (5 + u * (12 + (k % 4) * 3)), qy = 56 - Math.sin(u * Math.PI) * (4 + (k % 5) * 3);
        glint(qx, qy, water[10], k % 3 ? 2 : 3); glint(qx + 0.9, qy, water[16]);
        if (u < 0.5) glint(qx, qy + 0.9, water[5]);
      }
    }
    const body = f < 10 ? 17 : f < 26 ? 17 + (f - 10) * 0.9 : f < 40 ? 31 : 17;
    part(() => {
      rect(x - 3, y + 32, 7, 5, pet, { v: (a, b) => 0.72 - (a - x) * 0.11, bv: 0.6 });
      for (const b of [33.2, 35]) { rect(x - 4, y + b, 9, 1, pet, { v: a => 0.86 - (a - x) * 0.09 }); }
    });
    part(() => { rect(x - 3, y + 37, 7, 3, gray, { v: (a, b) => 0.62 - (a - x) * 0.1 + (b < y + 37.6 ? 0.2 : 0), tx: woodV(0.12), bv: 0.7 }); });
    part(() => {
      const L0 = [], R0 = [];
      for (const [j, hw] of [[0, 6], [2, 8], [4, 10], [13, 10], [14.6, 9], [16, 10], [25, 10], [28, 8], [31, 5.6], [32.6, 4.4]]) { L0.push([x - hw - 0.4, y + j]); R0.unshift([x + hw + 0.4, y + j]); }
      poly([...L0, ...R0], pet, {
        v: (a, b) => {
          const v = (a - x) / 10.6;
          return (v < -0.75 ? 0.4 : v < -0.35 ? 0.82 : v < 0.45 ? 0.6 : v < 0.75 ? 0.4 : 0.22) + (Math.abs(v + 0.55) < 0.08 ? 0.16 : 0);
        }, bv: 1
      });
      const wl = y + body;
      stamp++;
      area(x - 9.6, wl - 1, x + 9.6, y + 32, (a, b, sx, sy) => {
        const i = sy * D + sx;
        if (!L.d[i] || b < wl + Math.sin((a - x) * 0.5 + t * 4) * 0.9) return;
        const v = (a - x) / 10.6, top = b - wl - Math.sin((a - x) * 0.5 + t * 4) * 0.9;
        L.d[i] = water[top < 0.8 ? 19 : v < -0.7 ? 14 : v < -0.45 ? 16 : v < 0.45 ? 10 : v < 0.75 ? 6 : 3];
      });
      for (const [a, b] of [[3, 4], [-2, 8], [4.6, 11], [-4, 12.4], [1, 14]]) if (body + b < 31) ell(x + a, wl + b, 0.8, 0.8, water[17], { over: true });
      line(x - 7, y + 6, x - 7, y + 23, WHITE, { w: 2 });
      line(x - 5, y + 7, x - 5, y + 10, WHITE);
      line(x + 7.6, y + 8, x + 7.6, y + 30, pet[15]);
      for (const b of [13.6, 25.6]) { path(bez([x - 9.6, y + b], [x, y + b + 1.6], [x + 9.6, y + b], 10), pet[7]); path(bez([x - 9.4, y + b + 0.8], [x, y + b + 2.4], [x + 9.4, y + b + 0.8], 10), pet[19]); }
    });
    part(() => {
      rect(x - 10, y + 17, 21, 5, gold, { v: (a, b) => { const v = (a - x) / 10.6; return (v > 0.45 ? 0.24 : v < -0.35 && v > -0.75 ? 0.76 : 0.52) + (b < y + 17.4 ? 0.3 : 0); }, tx: speck(0.04) });
      line(x - 10, y + 20.4, x + 10, y + 20.4, red[12], { w: 2 });
    }, { sh: 1 });
    part(() => {
      const p = [];
      for (let k = 0; k <= 12; k++) { const a = Math.PI * (1 + k / 12); p.push([x + Math.cos(a) * 7.4, y - 0.6 + Math.sin(a) * 8]); }
      poly(p, red, { v: (a, b) => lit((a - x) / 7.6, (b - y + 0.6) / 8.4, Math.sqrt(Math.max(0, 1 - Math.pow((a - x) / 7.6, 2) - Math.pow((b - y + 0.6) / 8.4, 2)))) });
      rect(x - 8, y - 1, 17, 2, red, { v: a => 0.6 - (a - x) * 0.04, bv: 0.6 });
      dot(x - 3, y - 5.6, 0.8, WHITE); dot(x - 4.2, y - 3.8, 0.4, red[20]);
    });
    for (const s of [-1, 1]) {
      part(() => {
        poly([[x + s * 9, y + 21], [x + s * 18.4, y + 36], [x + s * 18.4, y + 41.4], [x + s * 8, y + 31]], red, { v: (a, b) => (s < 0 ? (b < y + 30 ? 0.74 : 0.52) : (b < y + 30 ? 0.48 : 0.26)), tx: speck(0.04), bv: 1.1 });
        path([[x + s * 9.6, y + 24.6], [x + s * 16.6, y + 36]], red[s < 0 ? 19 : 14]);
      });
    }
    part(() => {
      poly([[x - 1.4, y + 22], [x + 1.6, y + 22], [x + 1.6, y + 33.4], [x - 1.4, y + 33.4]], red, { v: a => 0.62 - (a - x) * 0.14, bv: 0.7 });
      line(x - 0.6, y + 23.4, x - 0.6, y + 31.6, red[18]);
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pet_bottle_rocket_hi;
},
function(){
const anemometer_hi = (() => {
  // 風速計　12fps・48コマ
  const S = 72, OX = -0.5, OY = 0.5;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const metal = R("262e48 48526e 737f9c a6b2ca d8e2f2 ffffff"), red = R("50081a a81c2a e43a34 ff8058 ffb088 ffe0cc");
  const wind = R("2a5a9c 3c8cd8 8ccaff d8f0ff");
  const brushed = (x, y, sx, sy) => HN[(sy >> 3) * D + sx] * 0.07;
  function scene(f, t) {
    const th = t * 2 + 0.75 * Math.sin(t);
    const speed = 1 + 0.375 * Math.cos(t);
    const va = Math.sin(t) * 0.55 + Math.sin(t * 3) * 0.18;
    keep("post", () => {
      part(() => {
        poly([[23, 65], [26, 59], [43, 59], [46, 65]], metal, { v: (x, y) => (y < 61 ? 0.86 : x < 35 ? 0.62 : 0.4), tx: speck(0.05), bv: 1.1 });
        for (const x of [28, 41]) { dot(x, 62.4, 0.9, metal[3]); dot(x - 0.2, 62.1, 0.4, metal[19]); }
      });
      part(() => {
        rect(32, 17, 5, 43, metal, { v: x => { const u = (x - 34) / 2.5; return 0.56 - u * 0.3 + Math.exp(-Math.pow((u + 0.4) * 4, 2)) * 0.3; }, tx: brushed });
      });
      part(() => {
        rect(30, 55, 9, 4, metal, { v: (x, y) => 0.62 - (x - 34) * 0.07 + (y < 55.8 ? 0.22 : 0), bv: 0.9 });
      });
    });
    const vy = 41;
    const V = (u, v) => [34 + Math.cos(va) * u, vy + Math.sin(va) * u * 0.5 + v];
    part(() => {
      const a = V(-23, 0), b = V(22, 0);
      seg(a[0], a[1], b[0], b[1], 1.6, 1.6, metal, { b: 0.04 });
      line(a[0], a[1] - 0.6, b[0], b[1] - 0.6, metal[19]);
    });
    part(() => {
      poly([V(-28.4, 0), V(-19, -6.2), V(-19, 6.2)], red, { v: (x, y) => (y < V(-22, 0)[1] ? 0.66 : 0.34), bv: 1.2 });
      line(V(-27, 0)[0], V(-27, 0)[1], V(-19.6, 0)[0], V(-19.6, 0)[1], red[17]);
    });
    part(() => {
      poly([V(12, -1), V(20, -10), V(28.4, -10), V(23, 0), V(28.4, 9.4), V(20, 9.4), V(12, 1)], red, { v: (x, y) => (y < V(18, 0)[1] ? 0.54 : 0.32), bv: 1.2 });
      for (const s of [-1, 1]) for (const k of [0, 3]) {
        const a = V(15 + k, s * 1.4), b = V(20.6 + k, s * 8);
        line(a[0], a[1], b[0], b[1], red[s < 0 ? 15 : 9]);
      }
    });
    part(() => { ell(34.5, vy, 4.1, 4.1, metal, { b: 0.04 }); ell(34.5, vy, 1.7, 1.7, metal, { b: -0.2 }); dot(33.2, vy - 1.4, 0.6, WHITE); });
    const cups = [0, 1, 2].map(k => {
      const a = th + k * Math.PI * 2 / 3;
      return { a, x: 34.5 + Math.cos(a) * 21, y: 17 + Math.sin(a) * 6.5, z: Math.sin(a) };
    }).sort((m, n) => m.z - n.z);
    const cup = c => {
      part(() => { seg(34.5, 17, c.x, c.y, 1.3, 1.3, metal, { b: 0.02 }); line(34.5, 16.5, c.x, c.y - 0.5, metal[18]); });
      part(() => {
        const r = 7.4 + c.z * 1.2;
        const side = -Math.sin(c.a) >= 0 ? 1 : -1, depth = Math.cos(c.a), w = Math.abs(depth);
        area(c.x - r, c.y - r, c.x + r, c.y + r, (x, y, sx, sy) => {
          const nx = (x - c.x) / r, ny = (y - c.y) / r, d = nx * nx + ny * ny;
          const e = w > 0.08 ? (nx * nx) / (w * w) + ny * ny : 9, mouth = e < 1;
          if (d >= 1 || (nx * side > 0.12 && !mouth)) return;
          let v;
          if (mouth && depth > 0) v = e > 0.74 ? (ny < 0 ? 0.82 : 0.66) : 0.16 + Math.max(0, ny) * 0.3 + Math.max(0, nx * 0.2 + ny * 0.2);
          else v = lit(nx, ny, Math.sqrt(1 - d)) * 0.94 + 0.04;
          plot(sx, sy, red, v, x, y, {});
        });
        dot(c.x - side * r * 0.45, c.y - r * 0.5, 0.75, WHITE);
        dot(c.x - side * r * 0.62, c.y - r * 0.2, 0.35, red[19]);
      });
    };
    cups.filter(c => c.z < 0).forEach(cup);
    keep("hub", () => {
      part(() => {
        ell(34.5, 16, 4.5, 4.5, metal, { b: 0.05 });
        rect(33, 9, 4, 4, metal, { v: x => 0.74 - (x - 33) * 0.14, bv: 0.7 });
        line(30.6, 17, 38.4, 17, metal[5]);
        dot(33, 14.4, 0.7, WHITE);
      });
    });
    cups.filter(c => c.z >= 0).forEach(cup);
    const len = 3 + speed * 3;
    [[5, 27, 0], [52, 33, 17], [7, 52, 31], [50, 50, 8]].forEach(([x, y, off]) => {
      const u = (f * 2 + off) % 16, a = x + u * 0.6;
      line(a, y, a + len * 0.5, y, wind[14], { w: 2 });
      line(a + len * 0.5, y, a + len * 0.82, y, wind[7], { w: 2 });
      line(a + len * 0.82, y - 0.5, a + len, y - 0.7, wind[7], { w: 2 });
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return anemometer_hi;
},
function(){
const paramecium_hi = (() => {
  // ゾウリムシ　12fps・48コマ
  const S = 76, OX = 4, OY = 1;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const body = R("1c5c3c 2e7a4c 48a45c 74cc6c a4e884 d0f8ac f4ffe4", 28), grain = R("8c1c34 c02c40 f0545c ff8a84 ffc4bc");
  const vac = R("1c7c88 3cb4b0 7cd8cc a8ece0 ecfffa"), nucleus = R("3c6430 5c8c3c 74b450 a4dc78");
  const cyto = (x, y, sx, sy) => VN[sy * D + sx] * 0.14 + HN[sy * D + sx] * 0.07;
  function scene(f, t) {
    const ang = -0.62 + Math.sin(t) * 0.22;
    const cx = 34 + Math.sin(t) * 1.6, cy = 34 + Math.cos(t * 2) * 1.4;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    const half = u => { const n = u / 25; return Math.abs(n) >= 1 ? 0 : Math.pow(1 - n * n, 0.55) * (12.6 - n * 1.6); };
    const lower = u => half(u) - 3 * Math.exp(-Math.pow((u - 4) / 8, 2));
    const cilia = (u, v, du, dv, i) => {
      const wave = Math.sin(t * 6 - i * 0.8) * 2.2, len = Math.hypot(du, dv) || 1, nx = du / len, ny = dv / len;
      const a = P(u, v), m = P(u + nx * 2.6 + ny * wave * 0.3, v + ny * 2.6 - nx * wave * 0.3), b = P(u + nx * 4.6 + ny * wave, v + ny * 4.6 - nx * wave);
      const p = bez(a, m, b, 8);
      path(p.slice(0, 6), body[6], { w: 2 }); path(p.slice(5), body[12]);
    };
    let i = 0;
    for (let u = -22; u <= 22; u += 2.3) { cilia(u, -half(u), u * 0.012, -1, i * 0.68); i++; }
    for (let a = -1.1; a <= 1.1; a += 0.367) { cilia(24.4, Math.sin(a) * 6, Math.cos(a), Math.sin(a), i * 0.68); i++; }
    for (let u = 22; u >= -22; u -= 2.3) { cilia(u, lower(u), u * 0.012, 1, i * 0.68); i++; }
    for (let a = -1.1; a <= 1.1; a += 0.367) { cilia(-24.4, Math.sin(a) * 5, -Math.cos(a), Math.sin(a), i * 0.68); i++; }
    part(() => {
      stamp++;
      area(cx - 27, cy - 24, cx + 27, cy + 24, (x, y, sx, sy) => {
        const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if (Math.abs(u) >= 25) return;
        const top = half(u), bot = lower(u);
        if (v < -top || v > bot) return;
        const rim = Math.min(v + top, bot - v, 25 - Math.abs(u));
        const side = (v + top) / (top + bot);
        let k;
        if (rim < 1) k = v < 0 ? 0.56 : 0.34;
        else if (rim < 2.6) k = v < 0 ? 0.9 : 0.56;
        else if (rim < 3.4) k = v < 0 ? 0.74 : 0.62;
        else k = 0.84 - side * 0.22 - u * 0.0016;
        plot(sx, sy, body, k, x, y, { tx: cyto });
      });
    });
    const g0 = P(14, 6), g1 = P(4, 4), g2 = P(-2, 0);
    const gp = bez(g0, g1, g2, 12);
    curve(gp, 2, 0.7, body, { b: -0.14 });
    path(gp.map(q => [q[0] - 0.6, q[1] - 1.4]), body[24]);
    for (const [u, off] of [[-15, 0], [15, 24]]) {
      const p = (f + off) % 48, r = 2 + (p < 36 ? p / 36 : 0) * 1.8, q = P(u, -2);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        line(q[0] + Math.cos(a) * (r + 1), q[1] + Math.sin(a) * (r + 1), q[0] + Math.cos(a) * (r + 3), q[1] + Math.sin(a) * (r + 3), vac[5], { over: false });
      }
      part(() => { ell(q[0], q[1], r, r, vac, { v: (x, y, nx, ny) => 0.56 + nx * 0.2 + ny * 0.3 }); dot(q[0] - r * 0.36, q[1] - r * 0.4, r * 0.22, WHITE); }, { sh: 0 });
    }
    const n0 = P(-3, -4);
    part(() => { ell(n0[0], n0[1], 5.5, 4.5, nucleus, { tx: speck(0.24) }); dot(n0[0] - 1.6, n0[1] - 1.2, 1.2, nucleus, { b: 0.3 }); });
    [[5, -6, 2.4], [-9, 3, 2.6], [9, -1, 2], [-2, 6, 2.2], [-19, 2, 1.6], [19, -3, 1.6]].forEach(([u, v, r], k) => {
      const q = P(u + Math.sin(t + k) * 1.4, v + Math.cos(t * 2 + k) * 0.8);
      part(() => { ell(q[0], q[1], r, r, grain, { b: 0.04 }); dot(q[0] - r * 0.35, q[1] - r * 0.4, r * 0.24, WHITE); }, { sh: 1 });
    });
    for (const [u, v] of [[2, 3], [-12, -5], [13, -6], [-6, 8], [8, 6], [-16, 5], [-1, -9]]) { const q = P(u, v); dot(q[0], q[1], 0.7, hex("f0d44c")); glint(q[0] + 0.6, q[1] + 0.5, nucleus[9], 1); }
    const h = [P(-17, -6.4), P(-13, -9), P(-6, -10.2)];
    path(bez(h[0], h[1], h[2], 10), body[27], { w: 2 });
    const d0 = P(-2, -10.4); dot(d0[0] + 2, d0[1], 0.7, WHITE);
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 48) / 48, q = P(-26 - u * 8, (k % 2 ? 1 : -1) * (5 + u * 7));
      spark(q[0], q[1], u < 0.6 ? 1 : 0.6, vac[16], vac[6]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return paramecium_hi;
},
function(){
const vietnam_aodai_hi = (() => {
  // アオザイ　12fps・48コマ
  const S = 76, OX = 1, OY = 2;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const blue = R("245880 3c82b4 66b0d8 96d4ee c4ecfa eafaff", 26), white = R("7c789c a8a4c0 e4e2f0 ffffff");
  const hairc = R("0e0a18 1e1830 3c3058 6c5c90"), skin = R("a85c44 d8946c f4bc98 ffd4b0 ffe8d0");
  const straw = R("5c3408 8a5a1c c0903c e8c468 fce8a4 fff8d8"), rose = R("a02848 e85a78 ffa0b0");
  const silk = (x, y, sx, sy) => ((sx * 2 + sy) % 17 === 0 ? 0.07 : 0) + HN[sy * D + sx] * 0.02;
  const fibre = (x, y, sx, sy) => Math.sin(Math.atan2(x - 33.5, y - 1) * 70) * 0.06 + HN[sy * D + sx] * 0.07;
  function scene(f, t) {
    const w = Math.sin(t), w2 = Math.sin(t * 2 - 1.2);
    part(() => {
      poly([[30, 40], [40, 40], [45 + w, 47], [49 + w * 2, 52], [55 + w * 2.6, 56], [60 + w * 3, 58], [65 + w2 * 2, 63 + w2], [60 + w * 2.4, 62.4], [55 + w * 2, 63], [46 + w, 65], [33, 60]], blue, { v: (x, y) => (y > 59 ? 0.26 : 0.46) + Math.sin((x - y * 0.6 - w * 3) * 0.55) * 0.1, tx: silk, bv: 1.6 });
      path(bez([38, 45], [46, 56], [60 + w * 3, 61], 14), blue[5], { w: 2 });
      path(bez([40, 46], [50, 52], [61 + w * 3, 59], 14), blue[15]);
    });
    part(() => {
      poly([[24, 18], [42, 18], [44 + w, 30], [47 + w * 1.6, 35], [50 + w * 2, 40], [44 + w2, 39], [40, 34], [24, 34]], hairc, { v: (x, y) => 0.34, tx: woodV(0.08), bv: 1.6 });
      path(bez([39, 24], [42, 33], [48 + w * 2, 39], 12), hairc[13]); path(bez([41, 22], [43, 30], [46 + w * 1.4, 34], 10), hairc[18]);
    });
    keep("trousers", () => {
      part(() => {
        poly([[26, 42], [33, 42], [31, 65], [20, 65]], white, { v: (x, y) => 0.9 - (x - 22) * 0.012 - (y - 42) * 0.004, bv: 1.6 });
        path([[28, 50], [25, 65]], white[9]); path([[28.6, 50], [25.8, 65]], WHITE);
        path([[30.6, 48], [29.6, 64]], white[14]);
      });
      part(() => {
        poly([[33, 42], [41, 42], [44, 65], [34, 65]], white, { v: (x, y) => 0.66 - (x - 36) * 0.035, bv: 1.6 });
        path([[37, 50], [39, 64.6]], white[7]); path([[35, 52], [36, 64.6]], white[19]);
      });
      for (const x of [24, 40]) part(() => { ell(x, 66, 4.6, 2.1, straw, { b: -0.04 }); line(x - 2.6, 65.4, x + 2.6, 65.4, straw[5]); });
    });
    part(() => {
      poly([[27, 29], [40, 29], [42, 34], [39, 41], [41, 46], [43 + w, 54], [45 + w * 2, 60], [42 + w * 2, 61.6], [38 + w * 2, 62], [34 + w * 1.4, 60.8], [30 + w, 60], [23 + w, 61], [24, 50], [27, 45], [28, 40], [25, 34]], blue, {
        v: (x, y) => (x < 29 ? 0.82 : x < 36 ? 0.76 : 0.62) + Math.sin((x - w * (y - 40) / 12) * 0.8) * 0.07 * Math.min(1, Math.max(0, (y - 42) / 8)) - Math.max(0, y - 57) * 0.02, tx: silk, bv: 1.8
      });
      path(bez([30, 42], [28, 52], [27 + w, 59], 12), blue[24], { w: 2 });
      path(bez([37, 43], [38, 52], [39 + w * 2, 60], 12), blue[9], { w: 2 });
      path([[23.6 + w, 59.6], [30 + w, 58.8], [38 + w * 2, 60.6], [44.4 + w * 2, 58.6]], blue[23]);
      path(bez([28, 40.6], [33, 42], [39, 40.6], 8), blue[8]);
      path([[40, 34], [38, 40]], blue[8]);
      path(bez([34, 30], [37, 31.6], [39, 35], 8), blue[4], { w: 2 });
      for (const [x, y] of [[35, 31], [37.4, 33]]) { dot(x, y, 0.65, WHITE); }
    });
    for (const [x, y, r] of [[30, 54, 1.9], [33.4, 49.6, 1.4], [29, 58, 1.3]]) {
      const a = x + w * (y - 45) / 15;
      path([[a, y], [a + 1.6, y + 2], [a + 3.4, y + 2.6]], hex("3c9c60"));
      ell(a + 2.4, y + 1.4, 1, 0.6, hex("3c9c60"));
      for (let k = 0; k < 5; k++) { const q = k * Math.PI * 0.4 - 1.57; ell(a + Math.cos(q) * r * 0.62, y + Math.sin(q) * r * 0.62, r * 0.5, r * 0.5, rose[k < 2 ? 14 : 9]); }
      dot(a, y, r * 0.34, straw[18]);
    }
    part(() => { curve([[27, 31], [20, 37], [17, 45]], 3.6, 2.4, blue, { b: 0.12, tx: silk }); path([[14.8, 44.4], [19.2, 45.8]], blue[24], { w: 2 }); });
    part(() => { ell(16.5, 48, 2.6, 2.9, skin, { b: 0.12 }); path([[16, 49.4], [15.8, 50.8]], skin[5]); });
    part(() => { curve([[40, 31], [46, 36], [50 + w2, 42]], 3.6, 2.4, blue, { b: -0.02, tx: silk }); path([[47.8 + w2, 43], [52 + w2, 41]], blue[21], { w: 2 }); });
    part(() => { ell(51 + w2, 44, 2.6, 2.9, skin, { b: 0.06 }); });
    keep("headset", () => {
      part(() => {
        rect(29, 27, 10, 4, blue, { v: (x, y) => (y < 28 ? 0.94 : 0.7) - (x - 34) * 0.03, bv: 0.7 });
        rect(36, 28, 3, 3, blue, { v: () => 0.4 });
      });
      part(() => { ell(33.5, 20, 9.6, 8.7, skin, { b: 0.16 }); });
      part(() => {
        poly([[23, 14], [44, 14], [44, 27], [41, 18], [36, 16], [30, 19], [28, 17], [26, 20], [24, 28], [23, 24]], hairc, { v: (x, y) => 0.34, tx: woodV(0.08), bv: 1 });
        path(bez([29, 16], [33, 14], [39, 15], 10), hairc[15], { w: 2 });
      });
      for (const x of [27.6, 39.8]) { ell(x, 24.2, 1.7, 1, hex("f08890"), { over: false }); }
      path(bez([32.4, 25.8], [33.8, 27], [35.2, 25.8], 6), rose[8], { w: 2 });
      dot(33.8, 23.6, 0.45, skin[8]);
    });
    const blink = f > 40 && f < 43;
    for (const x of [29, 36]) {
      if (blink) path(bez([x - 0.2, 22], [x + 1, 23.2], [x + 2.4, 22], 6), hairc[3], { w: 2 });
      else {
        ell(x + 1, 21.8, 1.15, 2, hairc, { v: (a, b, nx, ny) => 0.16 + Math.max(0, ny) * 0.6 });
        dot(x + 0.5, 20.8, 0.5, WHITE); dot(x + 1.4, 22.8, 0.28, WHITE);
        path(bez([x - 0.6, 20], [x + 1, 18.9], [x + 2.6, 19.9], 6), hairc[2]);
      }
    }
    keep("hat", () => {
      part(() => {
        poly([[33.5, 1.8], [55.4, 17], [46, 18.6], [34, 17.2], [21, 18.6], [11.6, 17]], straw, {
          v: (x, y) => { const k = (x - 33.5) / Math.max(1, y - 1); return k < -0.9 ? 0.6 : k < -0.2 ? 0.82 : k < 0.7 ? 0.58 : 0.36; }, tx: fibre, bv: 1
        });
        for (const y of [5.4, 8.6, 11.8, 14.8]) {
          const h = (y - 1.8) * 1.36;
          path(bez([33.5 - h, y - 0.4], [33.5, y + 1.4], [33.5 + h, y - 0.4], 14), straw[7], { over: true });
          path(bez([33.5 - h, y + 0.2], [33.5, y + 2], [33.5 + h, y + 0.2], 14), straw[18], { over: true });
        }
        path([[13, 16.8], [21, 17.8], [34, 16.4], [46, 17.8], [54, 16.8]], straw[4], { w: 2 });
        dot(33.5, 2.8, 0.8, straw[3]);
      });
      for (const [x, y] of [[33, 29], [34, 29], [32, 30], [35.2, 30]]) dot(x, y, 0.75, rose, { b: 0.1 });
    });
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, x = 5 + u * 8, y = 36 + k * 9;
      line(x, y, x + 3, y, blue[15], { w: 2 }); line(x + 3, y, x + 4.6, y, blue[9], { w: 2 }); line(x + 4.6, y - 0.5, x + 5.4, y - 0.7, blue[9], { w: 2 });
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return vietnam_aodai_hi;
}
]);
