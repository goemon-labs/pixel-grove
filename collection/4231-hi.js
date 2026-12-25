window.pixelBatch("4231-hi",[
function(){
const ice_castle_hi = (() => {
  // 氷の城　12fps・48コマ
  const S = 76, OX = 3, OY = 3;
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

  const ice = R("234a86 2c5a9c 3f86c4 62b4e4 92d8f4 c4f0ff f0fcff", 28), door = R("101e52 1b3a80 2a60bc 4f8ee8 86baf8");
  const snow = R("7c98cc a9c4e8 d4e4f8 e8f4ff ffffff");
  const facet = (x, y, sx, sy) => ((sx + sy * 2) % 29 < 2 ? 0.1 : (sx * 2 - sy + 400) % 41 < 3 ? -0.07 : 0) + VN[sy * D + sx] * 0.1;
  function tower(x, top, w, base, roof) {
    part(() => {
      rect(x, top, w, base - top, ice, {
        gl: 1, tx: facet,
        v: (qx, qy) => {
          const u = (qx - x + 0.5) / w;
          return (u < 0.18 ? 0.7 : u < 0.4 ? 0.86 : u < 0.66 ? 0.66 : u < 0.86 ? 0.5 : 0.34) - (qy - top) / (base - top) * 0.14;
        }
      });
      for (let y = top + 7, r = 0; y < base; y += 4.6, r++) {
        line(x, y, x + w - 1, y, ice[10]); line(x, y + 0.45, x + w - 1, y + 0.45, ice[23]);
        for (let qx = x + 1.5 + (r % 2) * 1.8; qx < x + w - 1; qx += 3.6) line(qx, y + 0.8, qx, y + 4, ice[11]);
      }
    });
    const cx = x + (w - 1) / 2;
    part(() => {
      poly([[x - 2, top + 1], [cx - w * 0.28, top - roof * 0.45], [cx, top - roof], [cx + w * 0.28, top - roof * 0.45], [x + w + 1, top + 1]], ice, {
        gl: 1, v: qx => (qx < cx - 1.6 ? 0.54 : qx < cx + 0.8 ? 0.84 : 0.28), tx: facet, bv: 0.8
      });
      path([[cx - 0.4, top - roof + 1], [x - 0.4, top]], ice[24]); path([[cx + 0.4, top - roof + 2], [cx + w * 0.3, top]], ice[14]);
      for (let k = 1; k < 4; k++) { const y = top - roof + roof * k / 4 + 1, h = (w / 2 + 2) * k / 4; path(bez([cx - h, y], [cx, y + 1.4], [cx + h, y], 6), ice[k % 2 ? 8 : 11]); }
      rect(x - 1, top, w + 2, 2, snow, { v: qx => 0.9 - (qx - x) * 0.04, bv: 0.6 });
      for (let k = 0; k < w; k += 2) seg(x + k, top + 1.4, x + k, top + 2.6 + (k % 4 ? 0.2 : 1.4), 0.6, 0.15, snow);
    });
  }
  function scene(f, t) {
    for (const [x, y, dir] of [[36, 10, 1], [13, 24, 1], [59, 24, -1]]) {
      line(x, y, x, y - 6.5, door[5], { w: 2 });
      part(() => {
        stamp++;
        area(x - 9, y - 9, x + 9, y + 1, (qx, qy, sx, sy) => {
          const i = (qx - x) * dir;
          if (i < 0.4 || i > 8.6) return;
          const dy = Math.sin(t * 3 - i * 0.8) * 1.3 * i / 6, top = y - 6.4 + dy, h = 4.2 - Math.max(0, i - 5) * 0.5;
          if (qy < top || qy > top + h) return;
          if (i > 6.6 && Math.abs(qy - top - h / 2) < (i - 6.6) * 0.6) return;
          plot(sx, sy, door, 0.62 + Math.cos(t * 3 - i * 0.8) * 0.22 - (qy - top) * 0.07, qx, qy, {});
        });
        dot(x + 2.8 * dir, y - 4.4 + Math.sin(t * 3 - 2.2) * 0.6, 0.8, snow[18]);
      });
      dot(x, y - 7, 0.9, snow);
    }
    keep("towers", () => {
      tower(31, 23, 11, 56, 13);
      tower(9, 34, 9, 60, 11);
      tower(55, 34, 9, 60, 11);
      tower(20, 38, 8, 60, 10);
      tower(45, 38, 8, 60, 10);
      part(() => {
        const p = [[17.5, 61]];
        for (let x = 18, k = 0; x < 54; x += 4, k++) { const y = k % 2 === 0 ? 44.6 : 47.6; p.push([Math.max(17.5, x - 0.5), y], [Math.min(54.5, x + 3.5), y]); }
        p.push([54.5, 61]);
        poly(p, ice, { gl: 1, v: (x, y) => 0.86 - (x - 18) * 0.009 - (y - 45) * 0.01, tx: facet, bv: 1 });
        for (let y = 50.5, r = 0; y < 61; y += 3.6, r++) {
          line(18, y, 54, y, ice[11]); line(18, y + 0.45, 54, y + 0.45, ice[25]);
          for (let x = 20 + (r % 2) * 3; x < 54; x += 6) line(x, y + 0.8, x, y + 3, ice[12]);
        }
        for (let x = 18, k = 0; x < 54; x += 4, k++) line(x - 0.2, k % 2 === 0 ? 44.8 : 47.8, x + 3.2, k % 2 === 0 ? 44.8 : 47.8, WHITE, { w: 2 });
      });
      for (const [x, y] of [[35, 30], [12, 42], [58, 42], [23, 42], [48, 42], [35, 39]]) {
        part(() => {
          poly([[x - 0.5, y + 1.4], [x + 1, y - 0.6], [x + 2.5, y + 1.4], [x + 2.5, y + 4.6], [x - 0.5, y + 4.6]], door, { v: (qx, qy) => 0.62 - (qy - y) * 0.09, bv: 0.7 });
          line(x + 1, y, x + 1, y + 4, door[2]); line(x, y + 2.4, x + 2, y + 2.4, door[2]);
          rect(x - 0.4, y + 4.8, 3.8, 1.2, snow, { v: () => 0.85 });
        }, { sh: 0 });
      }
      part(() => {
        ell(36.5, 54, 7, 7, door, { v: () => 0.18 }); rect(30, 54, 14, 7, door, { v: () => 0.18 });
        ell(36.5, 54.5, 5.8, 5.8, door, { v: (x, y) => 0.66 - (y - 49) * 0.02 - (x - 36) * 0.02, tx: woodV(0.08) });
        rect(31, 54.4, 12, 6.6, door, { v: (x, y) => 0.56 - (y - 49) * 0.012 - (x - 36) * 0.02, tx: woodV(0.08) });
        line(36.4, 49, 36.4, 60.4, door[2], { w: 2 }); line(33.5, 51, 33.5, 60.4, door[8]); line(39.5, 51, 39.5, 60.4, door[8]);
        for (const x of [34.4, 38.6]) { dot(x, 56, 0.8, snow); dot(x, 57.2, 0.4, door[1]); }
        for (let k = 0; k <= 8; k++) { const a = Math.PI + k * Math.PI / 8; dot(36.5 + Math.cos(a) * 6.6, 54 + Math.sin(a) * 6.6, 0.7, snow, { b: -0.1 }); }
      });
      part(() => {
        poly([[5, 60], [67, 60], [64, 65], [52, 67], [40, 65], [24, 67], [10, 65]], snow, { v: (x, y) => 0.98 - (y - 60) * 0.1 - Math.max(0, x - 50) * 0.008, tx: mottle(0.2), bv: 1.8 });
        path([[8, 62.6], [20, 63.8], [30, 62.4], [44, 63.6], [56, 62.4], [64, 63]], snow[9]);
      });
      for (const [x, h] of [[7, 8], [65, 7], [27, 5], [46, 5]]) part(() => {
        poly([[x - 3, 62], [x - 0.6, 62 - h], [x + 0.4, 62 - h], [x + 3, 62]], ice, { gl: 1, v: qx => (qx < x ? 0.86 : 0.46), tx: facet, bv: 0.7 });
        line(x - 0.1, 62.4 - h, x + 0.2, 61.4, ice[26]);
      });
    });
    sweep(((f % 24) / 24) * 270 - 30, 3);
    sweep(((f % 24) / 24) * 270 - 41, 1);
    [[36, 14], [13, 30], [59, 30], [24, 33], [50, 52]].forEach(([x, y], i) => {
      const p = (f + i * 9) % 24;
      if (p < 6) spark(x, y, p < 2 ? 1 : p < 4 ? 2.2 : 1.2, WHITE, ice[14]);
    });
    for (let k = 0; k < 11; k++) {
      const u = ((f + k * 21) % 48) / 48;
      const x = 4 + (k * 23) % 64 + Math.sin(t * 2 + k) * 2, y = 2 + u * 50 + (k % 3) * 3;
      if (k % 3 === 0) {
        spark(x, y, 1.1, ice[15], ice[8]);
        for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) glint(x + dx * 0.6, y + dy * 0.6, ice[14]);
      } else { glint(x, y, ice[14], 3); glint(x + 0.3, y + 0.3, ice[24]); }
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
return ice_castle_hi;
},
function(){
const yakatabune_hi = (() => {
  // 屋形船　12fps・48コマ
  const S = 76, OX = 1, OY = -2;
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

  const wood = R("321810 4a2418 733820 a2562a c87a38 eaa858 ffd090"), roof = R("141c30 23304a 37486c 56709a 7e98c0");
  const paper = R("e8a028 ffd860 fff2a8 fffbe0 ffffff"), red = R("6c0e18 b81f28 ec3a30 ff8a58 ffc090");
  const water = R("123e70 1f5a9c 3488cc 72c4ec b8e6fa eefaff");
  function scene(f, t) {
    const b = Math.round(Math.sin(t) * 1.4);
    keep("boat", () => {
      part(() => {
        poly([[14, 19], [55, 19], [65, 28], [68.6, 26.4], [66, 31], [5, 31], [2.4, 26.4], [6, 28]], roof, { v: (x, y) => 0.74 - (y - 19) * 0.04, tx: (x, y, sx, sy) => (sx % 7 === 0 ? -0.22 : sx % 7 === 1 ? 0.12 : 0) + (sy % 6 === 0 ? -0.08 : 0) + HN[sy * D + sx] * 0.05, bv: 1.4 });
        line(5, 30, 66, 30, roof[3], { w: 2 }); line(14, 19.4, 55, 19.4, roof[18]);
      });
      part(() => {
        rect(18, 16, 35, 3, wood, { v: (x, y) => 0.85 - (y - 16) * 0.16, tx: woodH(0.08), bv: 0.7 });
        for (const x of [15, 52]) { rect(x, 14, 4, 5, wood, { v: qx => 0.55 - (qx - x) * 0.07, bv: 0.8 }); dot(x + 1.5, 15.5, 0.8, paper, { b: -0.2 }); }
      });
      part(() => {
        rect(10, 31, 51, 16, wood, { v: (x, y) => 0.44 - Math.max(0, 34 - y) * 0.07, tx: woodV(0.1) });
        for (let i = 0; i < 5; i++) {
          const x = 13 + i * 10;
          part(() => {
            rect(x, 34, 7, 11, paper, { v: (qx, qy) => 0.86 - (qy - 34) * 0.055 - Math.abs(qx - x - 3) * 0.03, tx: speck(0.05) });
            line(x + 3, 34, x + 3, 44.4, wood[9], { w: 2 });
            line(x + 1.2, 34, x + 1.2, 44.4, wood[14]); line(x + 4.9, 34, x + 4.9, 44.4, wood[14]);
            for (const dy of [3, 7]) line(x - 0.2, 34 + dy, x + 6.2, 34 + dy, wood[9], { w: 2 });
          }, { sh: 0 });
          line(x - 0.6, 33.2, x + 6.6, 33.2, wood[16]);
        }
      });
      line(5, 32, 66, 32, wood[3], { w: 2 });
    }, { y: b });
    for (let i = 0; i < 6; i++) {
      const x = 9 + i * 11, sw = Math.sin(t * 2 + i) * 0.8, on = ((f + i * 4) % 16) < 10;
      keep("lamp" + (on ? "on" : "off"), () => {
        part(() => {
          ell(30, 35, 3.1, 3.5, red, { v: on ? (qx, qy, nx, ny) => 0.86 - (nx * nx + (ny - 0.1) * (ny - 0.1)) * 0.45 : undefined, b: on ? 0 : -0.14 });
          for (const dy of [33.6, 35, 36.4]) path(bez([27.1, dy], [30, dy + 0.9], [32.9, dy], 8), red[on ? 8 : 3]);
          if (on) { ell(29.8, 34.6, 1.1, 1.5, paper, { v: (qx, qy, nx, ny) => 0.6 - (nx * nx + ny * ny) * 0.4 }); }
          else dot(28.8, 33.8, 0.5, red[18]);
          rect(28, 31.4, 5, 2, roof, { v: () => 0.3, bv: 0.5 });
          rect(29, 38.4, 3, 1.4, roof, { v: () => 0.25, bv: 0.4 });
        });
        line(30, 40, 30, 41.4, paper[4], { w: 2 });
      }, { x: x + sw - 30, y: b });
    }
    keep("hull", () => {
      part(() => {
        for (let x = 9; x <= 62; x += 6) rect(x, 46, 2, 4, wood, { v: qx => 0.68 - (qx - x) * 0.14, bv: 0.5 });
        rect(8, 46, 56, 2, wood, { v: (x, y) => 0.86 - (y - 46) * 0.2, tx: woodH(0.06), bv: 0.5 });
      });
      part(() => {
        poly([[3, 45], [9, 49], [60, 49], [69.6, 39.4], [68, 48], [61, 58], [13, 58], [6, 53]], wood, { v: (x, y) => 0.84 - (y - 49) * 0.065, tx: woodH(0.1), bv: 1.4 });
        line(9, 49.6, 61, 49.6, wood[20]);
        for (const [y, x0, x1] of [[52.2, 6.6, 64.6], [55, 9, 62.6]]) { line(x0, y, x1, y, wood[3], { w: 2 }); line(x0 + 1, y + 1, x1 - 1, y + 1, wood[16]); }
        for (let x = 14; x < 60; x += 8) { dot(x, 50.6, 0.6, wood[2]); dot(x - 0.2, 50.3, 0.3, wood[19]); }
      });
    }, { y: b });
    part(() => {
      const top = x => 56 + Math.sin(x * 0.38 - t * 2) * 1.3;
      stamp++;
      area(3.5, 54, 68, 66, (x, y, sx, sy) => {
        if (x < 3.5 || x > 67.5) return;
        const tp = top(x), bot = 64 - (x < 9 ? 9 - x : x > 62 ? x - 62 : 0) + Math.sin(x * 0.3 + t) * 0.7;
        if (y < tp || y > bot) return;
        const d = y - tp;
        const v = d < 0.7 ? 1 : d < 1.8 ? 0.68 : 0.52 - d * 0.05 + Math.sin(x * 0.9 + y * 1.7 - t * 4) * 0.09;
        plot(sx, sy, water, v, x, y, {});
      });
    });
    for (let k = 0; k < 6; k++) {
      const x = 8 + k * 10 + Math.sin(t + k) * 2, y = 60 + (k % 2) * 2;
      line(x, y, x + 3, y, water[15]); line(x + 0.8, y - 0.5, x + 2, y - 0.5, water[19]);
      if ((f + k * 8) % 24 < 12) { line(x + 0.6, y + 1.4, x + 2, y + 1.4, red[14]); line(x + 1, y + 2.4, x + 1.6, y + 2.4, paper[6]); }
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
return yakatabune_hi;
},
function(){
const aerial_work_platform_hi = (() => {
  // 高所作業車　12fps・48コマ
  const S = 74, OX = 0, OY = 2;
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

  const orange = R("6a2408 a84410 e06a14 ff9424 ffc25a ffe4a0"), body = R("5c647c 8890a8 c4ccdc dde3f0 eef2fa ffffff");
  const steel = R("17172a 2c2c40 4a4a62 73748e a8aac0"), glass = R("1c4a80 2f74b8 4aa0d8 8ad0f4 d8f4ff");
  const skin = R("a86844 d8946c f6c090 ffe0c0"), lamp = R("a86410 e8a018 ffd830 fff4a0");
  const paint = speck(0.025);
  function scene(f, t) {
    const e = (1 - Math.cos(t)) / 2;
    const base = [51, 46], elbow = [58 - e * 3, 31 - e * 7], end = [30 - e * 6, 26 - e * 8];
    const bx = end[0] - 8, by = end[1] - 2;
    keep("deck", () => {
      part(() => {
        rect(27, 49, 40, 9, body, { v: (x, y) => 0.88 - (y - 49) * 0.03, tx: paint, bv: 1.1 });
        rect(27, 54, 40, 2, orange, { v: (x, y) => 0.72 - (y - 54) * 0.14 });
        rect(27, 56, 40, 2, body, { v: () => 0.2 });
        for (const x of [38, 53]) { line(x, 49.6, x, 53.4, body[6]); line(x + 0.5, 49.6, x + 0.5, 53.4, WHITE); line(x + 2, 51, x + 4, 51, body[3], { w: 2 }); }
        rect(64, 50, 3, 3, R("8c1c14 d83028 ff7a60"), { bv: 0.8 });
        for (let x = 30; x < 64; x += 5) dot(x, 57, 0.4, body[14]);
      });
      part(() => {
        poly([[45, 49], [47, 42], [56, 42], [58, 49]], orange, { v: x => 0.86 - (x - 45) * 0.038, tx: paint, bv: 1.2 });
        line(46.6, 45.4, 56.4, 45.4, orange[5]); for (const x of [48, 55]) dot(x, 47.4, 0.6, steel[14]);
      });
    });
    part(() => {
      seg(base[0], base[1], elbow[0], elbow[1], 3.4, 3, orange, { b: 0.04, tx: paint });
      path([[base[0] - 1.6, base[1] - 3], [elbow[0] - 1.8, elbow[1] + 2]], orange[18]);
    });
    part(() => {
      const mid = [(elbow[0] + end[0]) / 2, (elbow[1] + end[1]) / 2];
      seg(mid[0], mid[1], end[0], end[1], 2, 2, body, { b: 0.1 });
      seg(elbow[0], elbow[1], mid[0], mid[1], 3, 2.8, orange, { b: 0.04, tx: paint });
      part(() => seg(mid[0] + (end[0] - elbow[0]) * 0.03, mid[1] + (end[1] - elbow[1]) * 0.03, mid[0], mid[1], 3.2, 3.2, steel, { b: 0.1 }));
      path([[elbow[0] - 1.4, elbow[1] - 1.8], [mid[0], mid[1] - 1.6]], orange[18]);
    });
    part(() => {
      seg(base[0] - 3, base[1] - 2, (base[0] + elbow[0]) / 2 - 3, (base[1] + elbow[1]) / 2, 1.3, 1.3, body, { b: -0.1 });
      seg((base[0] + elbow[0]) / 2 - 3, (base[1] + elbow[1]) / 2, (base[0] + elbow[0]) / 2 - 1, (base[1] + elbow[1]) / 2 - 1, 0.8, 0.8, steel);
    });
    for (const [p, r] of [[elbow, 3.3], [base, 2.7]]) part(() => { ell(p[0], p[1], r, r, steel, { b: 0.1 }); ell(p[0], p[1], r * 0.42, r * 0.42, body); dot(p[0] - 0.3, p[1] - 0.3, 0.3, WHITE); });
    keep("worker", () => {
      part(() => {
        rect(22, 20, 8, 9, glass, { v: (x, y) => 0.42 - (x - 26) * 0.03, tx: weave(0.04), bv: 1.2 });
        for (const x of [23, 27]) rect(x, 20, 2, 9, lamp, { v: () => 0.7, bv: 0.5 });
        line(22, 25, 29, 25, body[19], { w: 2 });
      });
      part(() => {
        ell(26, 17, 4, 4, skin, { b: 0.14 });
        for (const x of [24.3, 27.3]) { dot(x, 17.2, 0.7, steel[1]); dot(x - 0.2, 16.9, 0.25, WHITE); }
        path(bez([25, 19.1], [26, 19.8], [27.2, 19.1], 6), skin[4]);
        for (const x of [23.2, 28.6]) dot(x, 18.6, 0.7, hex("f09070"));
      });
      part(() => {
        ell(26, 14, 5.2, 3.6, lamp, { b: 0.08 });
        rect(20, 15, 12, 1.2, lamp, { v: () => 0.55, bv: 0.4 });
        line(25.6, 10.8, 25.6, 14.4, lamp[19], { w: 2 }); dot(23.4, 12.6, 0.6, WHITE);
      });
    }, { x: bx - 20, y: by - 24 });
    keep("bucket", () => {
      part(() => {
        rect(19, 26, 15, 9, orange, { v: (x, y) => 0.66 - (x - 26) * 0.018, tx: paint, bv: 1.3 });
        rect(19, 26, 15, 1.6, orange, { v: () => 0.92, bv: 0.4 });
        rect(19, 33, 15, 2, orange, { v: () => 0.18 });
        for (let x = 22; x < 33; x += 4) { rect(x, 29, 2, 3, orange, { v: (qx, qy) => 0.34 + (qy - 29) * 0.1 }); line(x - 0.4, 32, x + 1.4, 32, orange[19]); }
      });
      part(() => { ell(22.6, 25.6, 1.7, 1.3, skin, { b: 0.1 }); path([[22.4, 24.8], [22.4, 26.4]], skin[5]); }, { sh: 1 });
    }, { x: bx - 20, y: by - 24 });
    keep("cab", () => {
      part(() => {
        poly([[5, 52], [6, 44], [11, 36], [25, 36], [25, 58], [5, 58]], body, { v: (x, y) => (y < 38 ? 0.98 : 0.9 - (x - 5) * 0.012 - (y - 40) * 0.008), tx: paint, bv: 1.4 });
        rect(5, 51, 21, 2, orange, { v: (x, y) => 0.75 - (y - 51) * 0.16 });
        rect(5, 56, 21, 2, body, { v: () => 0.2, bv: 0.6 });
        line(18.4, 38, 18.4, 55, body[7]);
      });
      part(() => {
        poly([[8, 45], [12, 39], [17, 39], [17, 47], [8, 47]], glass, { v: (x, y) => 0.55 - (x + y - 57) * 0.04, bv: 0.7 });
        path([[10, 45], [14, 40]], glass[19]); path([[11.6, 45.6], [15.6, 40.6]], glass[14]);
        rect(20, 39, 3, 8, glass, { v: (x, y) => 0.62 - (y - 39) * 0.05, bv: 0.6 }); path([[20.2, 40], [20.2, 45]], glass[20]);
      });
      dot(5.8, 53.6, 1.3, lamp, { b: 0.2 }); dot(5.4, 53.2, 0.4, WHITE);
      line(17, 49, 19, 49, steel[5], { w: 2 });
      for (let y = 49; y < 51; y += 1) line(7, y, 12, y, body[5]);
    });
    part(() => {
      const on = (f % 12) < 6;
      ell(16.5, 34.6, 3.2, 2.6, lamp, { b: on ? 0.22 : -0.25 });
      rect(13.6, 35.4, 6.4, 1, steel, { v: () => 0.4 });
      if (on) { dot(15.6, 33.6, 0.6, WHITE); for (const [x, y] of [[11.4, 33], [21.6, 33], [16.5, 30]]) glint(x, y, lamp[18], 3); }
    });
    keep("legs", () => {
      for (const x of [36, 63]) part(() => {
        rect(x - 1, 57, 3, 7, body, { v: qx => 0.8 - (qx - x + 1) * 0.18, bv: 0.5 });
        rect(x - 4, 63, 9, 3, steel, { v: (qx, qy) => 0.7 - (qy - 63) * 0.18, tx: paint, bv: 0.9 });
        line(x - 3, 58.4, x + 2, 58.4, lamp[14], { w: 2 });
      });
      for (const x of [15, 48]) part(() => {
        ell(x, 59, 7.2, 7.2, steel, { b: -0.22 });
        for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; line(x + Math.cos(a) * 5.8, 59 + Math.sin(a) * 5.8, x + Math.cos(a) * 6.9, 59 + Math.sin(a) * 6.9, steel[0], { w: 2 }); }
        ell(x, 59, 3.6, 3.6, body, { b: 0.02 });
        for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; dot(x + Math.cos(a) * 2.2, 59 + Math.sin(a) * 2.2, 0.45, steel[3]); }
        ell(x, 59, 1, 1, steel, { b: 0.2 });
      });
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
return aerial_work_platform_hi;
},
function(){
const ice_axe_hi = (() => {
  // ピッケル　12fps・48コマ
  const S = 70, OX = 5, OY = 0;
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

  const metal = R("343c58 4a5470 7d8aa8 b4c0da d4dcf0 e4ecfa ffffff", 28), grip = R("08060e 17141f 2e2b3e 57556e 8a88a0");
  const red = R("6a0c18 a81c2a e8343a ff8468 ffc0a8"), ice = R("2868b0 3c8ed4 8fd8ff d0f4ff ffffff");
  const brush = (x, y, sx, sy) => HN[((sx + sy) >> 2) * D % (D * D) + ((sx - sy + 200) >> 1)] * 0.1 + VN[sy * D + sx] * 0.05;
  const C = [44, 54], at = p => rot(p, C[0], C[1], 0);
  function scene(f, t) {
    let ang;
    if (f < 18) ang = -0.34 * Math.sin((f / 18) * Math.PI / 2);
    else if (f < 24) ang = -0.34 + 0.56 * ((f - 17) / 7);
    else if (f < 36) ang = 0.2;
    else ang = 0.2 * (1 - (f - 35) / 13);
    const Rt = p => rot(p, C[0], C[1], ang * 0.8);
    const sw = Math.sin(t * 3) * 3 + (f >= 22 && f < 34 ? 3 : 0);
    const an = Rt([[46, 52]])[0];
    part(() => {
      const a = bez(an, [an[0] + 14, an[1] - 6], [an[0] + 10 + sw * 0.4, an[1] + 5], 14);
      const b = bez(an, [an[0] + 2 + sw, an[1] + 12], [an[0] + 10 + sw * 0.4, an[1] + 5], 14);
      for (const p of [a, b]) {
        curve(p, 1.7, 1.7, red, { tx: (x, y, sx, sy) => (((sx + sy) >> 1) % 3 === 0 ? -0.18 : 0) });
      }
    });
    keep("axe", () => {
      part(() => {
        const p = at([[23, 18], [34, 36], [47, 57]]);
        curve([p[0], p[1]], 2.8, 2.8, metal, { tx: brush, gl: 0 });
        curve([p[1], p[2]], 3.5, 3.5, grip, { b: 0.06, tx: speck(0.1) });
        for (let k = 0; k < 6; k++) {
          const x = 35 + k * 2.1, y = 37.4 + k * 3.45;
          line(x - 2.2, y + 1.4, x + 2.4, y - 1.6, grip[2], { w: 2 }); line(x - 2.2, y + 2.3, x + 2.4, y - 0.7, grip[15]);
        }
        seg(33.4, 35.2, 34.8, 37.4, 3.7, 3.7, red, { b: -0.1 });
        seg(48.5, 59, 50.6, 62, 2.5, 0.5, metal);
        seg(46.4, 56.2, 47.4, 57.8, 3.6, 3.6, metal, { b: -0.14 });
        path([[22.4, 19.6], [32.6, 36]], metal[25]);
      });
      part(() => {
        poly([[24, 11], [18, 12], [11, 17], [6, 25], [4.8, 34.6], [9, 29], [10, 31.4], [12, 27], [13.4, 28.4], [15, 24], [18, 21], [24, 21]], metal, { v: (x, y) => 0.7 - (y - 12) * 0.008, tx: brush, bv: 2.4 });
        path([[23, 13], [17, 14], [11, 19], [7, 26], [5.6, 32]], WHITE, { w: 2 });
        path([[23, 19], [17, 19], [12, 24], [8, 29]], metal[6], { w: 2 });
        path([[22, 16], [16, 17], [11, 22]], metal[24]);
      });
      part(() => {
        poly([[25, 11], [33, 10], [38, 6.6], [43.4, 15], [40, 18], [36, 16], [30, 20], [24, 21]], metal, { v: (x, y) => 0.64 - (y - 11) * 0.012, tx: brush, bv: 2 });
        path([[38, 8], [42, 15]], metal[25], { w: 2 }); path([[26, 12], [33, 11], [37, 8.6]], WHITE, { w: 2 });
        path([[34, 12], [38, 16]], metal[7]);
      });
      part(() => {
        ell(24.5, 17, 4.5, 5.5, metal, { b: -0.06, tx: brush });
        ell(24.5, 17, 1.9, 1.9, metal[2]); ell(24.8, 17.3, 1.1, 1.1, metal[9]); dot(22.8, 13.8, 0.7, WHITE);
      });
    }, { a: ang * 0.8, cx: C[0], cy: C[1], sh: 0 });
    if (f >= 23 && f < 36) {
      const u = (f - 23) / 12, o = rot([[6, 34]], C[0], C[1], 0.16)[0];
      [[-3, -9], [6, 8], [-1, 14], [12, -2], [3, 18], [15, 10], [-6, 3], [9, -8]].forEach(([vx, vy], i) => {
        const x = o[0] + vx * u * 1.2 + 2, y = o[1] + vy * u + u * u * 8;
        if (u < 0.6) {
          part(() => { const r = 2.2 - u * 1.8 + (i % 3) * 0.3; poly([[x - r, y], [x - r * 0.2, y - r * 1.2], [x + r, y - r * 0.1], [x + r * 0.2, y + r]], ice, { v: (qx, qy) => 0.82 - (qx - x) * 0.14 - (qy - y) * 0.1 }); }, { sh: 0 });
          if (i % 2) glint(x + 2, y - 2, ice[20]);
        } else { glint(x, y, ice[11], 3); glint(x + 1, y + 1, ice[5]); }
      });
      if (f < 27) spark(o[0] + 1, o[1] + 2, 4, WHITE, ice[12]);
    }
    if (f < 12 && f % 12 < 6) { const g = Rt([[17, 15]])[0]; spark(g[0], g[1], f < 2 || f > 3 ? 1 : 3, WHITE, ice[12]); }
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
return ice_axe_hi;
},
function(){
const gold_panning_dish_hi = (() => {
  // 砂金採りの皿　12fps・48コマ
  const S = 74, OX = 2, OY = -2;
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

  const pan = R("0c0a12 17141f 2c2a3a 47465e 6e708c a4a8c4 d4d8ec"), sand = R("5a3818 8a5c28 b98a40 dcb468 f4d894 fff0c0");
  const water = R("12406a 2a6ea8 4aa0d8 9adcf4 ffffff"), gold = R("7a4c04 b87808 f4b414 ffe04c fff8b8 ffffff");
  const grit = (x, y, sx, sy) => HN[sy * D + sx] * 0.34 + VN[sy * D + sx] * 0.16;
  function scene(f, t) {
    const ox = Math.cos(t * 2) * 2.6, oy = Math.sin(t * 2) * 1.8, cx = 34, cy = 35;
    const qx = Math.round(ox * Z) / Z, qy = Math.round(oy * Z) / Z;
    keep("pan", () => {
      part(() => {
        ell(cx, cy + 9, 26, 17, pan, { v: () => 0.08 });
        ell(cx, cy + 6, 28, 18, pan, { v: (x, y, nx, ny) => 0.34 - nx * 0.22 - ny * 0.06, tx: mottle(0.1) });
        path(bez([cx - 25, cy + 12], [cx, cy + 33], [cx + 25, cy + 12], 20), pan[10]);
      });
      part(() => {
        ell(cx, cy, 29, 19, pan, { v: (x, y, nx, ny) => 0.6 - nx * 0.2 - ny * 0.2, tx: mottle(0.09) });
        ell(cx, cy + 0.5, 25.8, 16.2, pan, { v: (x, y, nx, ny) => 0.12 + ny * 0.14 });
        ell(cx, cy + 2, 24.6, 14.6, pan, { v: (x, y, nx, ny) => 0.3 + ny * 0.2 + nx * 0.08, tx: mottle(0.08) });
        ell(cx, cy + 4, 20, 11, pan, { v: (x, y, nx, ny) => 0.44 + ny * 0.12, tx: mottle(0.08) });
        path(bez([cx - 27, cy - 3], [cx - 20, cy - 17], [cx - 4, cy - 17.8], 16), pan[19], { w: 2 });
        path(bez([cx + 27, cy + 3], [cx + 22, cy + 15], [cx + 6, cy + 17.6], 16), pan[13]);
        for (const [k, r] of [[0, 1], [1, 0.9]]) path(bez([cx - 22 * r + k * 3, cy + 5 + k * 3], [cx - 14 * r, cy + 17 - k], [cx - 2, cy + 15.4 - k * 2], 12), pan[11]);
      });
    }, { x: ox, y: oy });
    const sx = Math.cos(t * 2 - 1.3) * 5, sy = Math.sin(t * 2 - 1.3) * 3;
    keep("sand", () => {
      ell(cx, cy + 5, 15.5, 7.8, sand, { v: (x, y, nx, ny) => 0.5 - nx * 0.14 - ny * 0.14, tx: grit });
      ell(cx - 4, cy + 3, 8, 4, sand, { v: (x, y, nx, ny) => 0.68 - nx * 0.12 - ny * 0.16, tx: grit });
      for (let k = 0; k < 40; k++) {
        const x = cx + ((k * 13) % 31) - 15, y = cy + 5 + ((k * 7) % 15) - 7;
        dot(x, y, k % 5 === 0 ? 0.8 : 0.45, sand[k % 3 ? 5 : 19], { over: true });
      }
    }, { x: qx + sx, y: qy + sy });
    part(() => {
      stamp++;
      area(cx + ox - 25, cy + oy - 13, cx + ox + 25, cy + oy + 17, (x, y, px, py) => {
        const nx = (x - cx - qx) / 24.4, ny = (y - cy - qy - 2) / 14.3;
        if (nx * nx + ny * ny >= 1) return;
        const i = py * D + px, wave = y - cy - qy + Math.sin((x - cx - qx) * 0.28 + t * 2) * 2.4;
        if (wave < -5) plot(px, py, water, 0.26 + Math.sin(x * 0.7 + y * 1.3 - t * 2) * 0.08, x, y, {});
        else if (wave < -3) plot(px, py, water, wave < -3.6 ? 0.52 : 0.76, x, y, {});
        else if (Math.abs(wave - 4) < 0.45 && (px + f * 2) % 30 < 13) main.d[i] && (L.d[i] = water[16]);
      });
    }, { nl: true });
    const ripple = (r, a0, len, col) => {
      const p = [];
      for (let i = 0; i <= len; i++) { const a = a0 + i * 0.07; p.push([cx + qx + Math.cos(a) * 22 * r, cy + qy + 2 + Math.sin(a) * 12 * r]); }
      path(p, col);
    };
    ripple(1, t * 2, 14, water[15]); ripple(0.96, t * 2 + 0.25, 7, water[19]);
    ripple(0.82, t * 2 + 2.6, 9, water[11]);
    ripple(1, t * 2 + 3.6, 7, WHITE);
    [[-6, 5, 3], [3, 8, 2.4], [8, 2, 2], [-1, 1, 1.6], [-11, 8, 1.5], [6, 10.6, 1], [-3, 10, 0.9]].forEach(([dx, dy, r], i) => {
      const p = (f + i * 9) % 48;
      if (p > 36) return;
      const x = cx + qx + dx, y = cy + qy + dy;
      part(() => {
        poly([[x - r, y], [x - r * 0.55, y - r * 0.8], [x + r * 0.3, y - r * 0.72], [x + r, y - r * 0.1], [x + r * 0.55, y + r * 0.66], [x - r * 0.5, y + r * 0.7]], gold, { v: (a, b) => 0.62 - (a - x) / r * 0.2 - (b - y) / r * 0.3, tx: speck(0.14), bv: r * 0.5 });
        dot(x - r * 0.35, y - r * 0.3, 0.45, WHITE);
      });
      const q = (f + i * 9) % 24;
      if (q < 6 && i < 5) spark(x, y - 1, q < 2 ? 1 : q < 4 ? 3 : 2, WHITE, gold[15]);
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
return gold_panning_dish_hi;
},
function(){
const kitchen_makisu_hi = (() => {
  // 巻きすと太巻き　12fps・48コマ
  const S = 68, OX = 1, OY = -4;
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

  const bam = R("1c3c18 2e5a24 4c8a30 74b440 a6d85c d4f48c f0ffc0"), nori = R("08140e 12241c 2a4434 48664c 6c8c6c");
  const rice = R("b8ac94 e4dccc fff4d8 fffdf4"), egg = R("d89018 ffc42c ffe878 fff8c0"), cuc = R("1c6a28 3ea43c 8ad850 d0f8a0");
  const gourd = R("4c2410 8a4a22 c07a34 e0a458"), crab = R("9c1c18 e0402c ff8a5c ffd0b0"), denbu = R("b84468 f47ca0 ffc0d4");
  const string = hex("fff4d8"), shade = hex("b8a878");
  function slat(y, x0, x1, lit) {
    rect(x0, y, x1 - x0 + 1, 3, bam, {
      v: (x, qy) => { const d = qy - y + 0.5; return (d < 0.9 ? (lit ? 0.9 : 0.74) : d < 2 ? (lit ? 0.68 : 0.56) : 0.18) - (x - x0) * 0.002; },
      tx: woodH(0.06)
    });
    for (let x = x0 + 4; x <= x1; x += 9) { line(x, y - 0.3, x, y + 1.8, string, { w: 2 }); line(x + 0.8, y, x + 0.8, y + 2, shade); }
    dot(x0 + 0.2, y + 0.7, 0.6, bam[17]); dot(x1 - 0.2, y + 0.7, 0.6, bam[9]);
  }
  function scene(f, t) {
    const k = f < 8 ? 0 : f < 22 ? ease((f - 8) / 14) : f < 34 ? 1 : f < 46 ? 1 - ease((f - 34) / 12) : 0;
    const press = f >= 23 && f < 33 ? (Math.floor((f - 23) / 3) % 2 === 0 ? 2 : 0) : 0;
    const depth = Math.round(6 - 4 * k);
    keep("mat" + depth, () => {
      part(() => {
        for (let i = 0; i < 3; i++) slat(31 + i * 3, 6 + i, 52 + i, false);
        for (let i = 0; i < depth; i++) slat(42 + i * 3, 9 - i, 56 - i, i % 2 === 0);
      });
    });
    const top = 22 + press, cy = (top + 49) / 2, ry = (49 - top) / 2 + 1.2;
    keep("roll" + press, () => {
      part(() => {
        const sheen = (x, y, sx, sy) => VN[sy * D + sx] * 0.2 + HN[sy * D + sx] * 0.1 + ((sx * 3 + sy) % 23 === 0 ? 0.14 : 0);
        poly([[14, top - 0.4], [47, top - 0.4], [47, 49.6], [14, 49.6]], nori, { v: (x, y) => { const v = (y - top) / (49 - top); return v < 0.12 ? 0.46 : v < 0.3 ? 0.7 - Math.abs(v - 0.21) * 2 : v < 0.62 ? 0.4 : 0.18; }, tx: sheen });
        ell(14, (top + 49) / 2, 6, (49 - top) / 2 + 0.6, nori, { b: -0.12, tx: sheen });
      });
      part(() => {
        ell(48, cy, 12.7, ry + 0.2, nori, { v: (x, y, nx, ny) => 0.3 - nx * 0.2 - ny * 0.24, tx: speck(0.14) });
        ell(48, cy, 10.8, ry - 1.8, rice, { v: (x, y, nx, ny) => 0.8 - nx * 0.12 - ny * 0.12, tx: speck(0.12) });
        for (let i = 0; i < 46; i++) {
          const x = 48 + ((i * 7) % 19) - 9, y = cy + ((i * 11) % 23) - 11;
          if ((x - 48) * (x - 48) / 90 + (y - cy) * (y - cy) / ((ry - 2.8) * (ry - 2.8)) < 1) { ell(x, y, 1, 0.7, rice, { b: 0.2 }); line(x - 0.6, y + 0.8, x + 0.6, y + 0.8, rice[5]); }
        }
        part(() => { rect(43, cy - 7, 5, 5, egg, { v: (x, y) => 0.8 - (y - cy + 7) * 0.1, tx: speck(0.06), bv: 0.9 }); line(43, cy - 4.6, 47, cy - 4.6, egg[8]); });
        part(() => { ell(52, cy - 4, 3.1, 3.1, cuc, { b: -0.04 }); ell(52, cy - 4, 2, 2, cuc, { v: () => 0.82 }); for (const [dx, dy] of [[-0.7, -0.4], [0.7, -0.2], [0, 0.8]]) dot(52 + dx, cy - 4 + dy, 0.35, cuc[20]); });
        part(() => { ell(45, cy + 4, 3.5, 3.5, gourd, { tx: woodV(0.1) }); });
        part(() => { rect(49, cy + 2, 5, 5, crab, { v: (x, y) => (y < cy + 3.8 ? 0.72 : 0.46), tx: woodH(0.1), bv: 0.8 }); });
        part(() => { ell(48.5, cy - 0.5, 2.3, 2.3, denbu, { b: 0.06, tx: speck(0.2) }); });
      });
    });
    if (k > 0.04) {
      const edge = Math.round(52 - k * (52 - top + 3));
      part(() => {
        for (let y = 49; y >= edge; y -= 3) slat(y - 1, 11, 41, y - 3 < edge);
        for (let y = edge; y <= 51; y++) rect(9, y, 2, 1, bam, { v: (x, qy) => ((y - edge) % 3 === 2 ? 0.16 : 0.62 - (x - 9) * 0.1) });
      });
      part(() => { rect(9, edge - 2, 35, 2, bam, { v: (x, y) => 0.84 - (y - edge + 2) * 0.16, tx: woodH(0.05), bv: 0.6 }); });
    } else {
      keep("spare", () => part(() => { for (let i = 0; i < 2; i++) slat(55 + i * 3, 7 - i, 54 - i, i === 0); }));
    }
    if (press && f < 32) {
      for (const x of [16, 30, 40]) { line(x, top - 7, x, top - 4, bam[13], { w: 2 }); line(x - 1.6, top - 5.6, x - 0.8, top - 4.2, bam[13], { w: 2 }); line(x + 1.6, top - 5.6, x + 0.8, top - 4.2, bam[13], { w: 2 }); }
    }
    if (f < 8 || f >= 46) spark(55, 17, f % 4 < 2 ? 3 : 2, egg[9], gourd[14]);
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
return kitchen_makisu_hi;
},
function(){
const night_noctiluca_hi = (() => {
  // 青く光る波　12fps・48コマ
  const S = 69, OX = 0, OY = -6;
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

  const sea = R("060c28 0c1c4c 14307a 1c4ca8 2474d4 1cb4f4 54e4ff b8fbff ffffff", 36), sand = R("0e1028 171a38 262a50 3c3a66 55527c 7a76a0");
  const c = k => sea[Math.round(k * 4.375)];
  const GLOW = c(5), AQUA = c(6), FOAM = c(7), DEEP = c(4);
  const grain = (x, y, sx, sy) => HN[sy * D + sx] * 0.22 + VN[sy * D + sx] * 0.1;
  const inIsle = (x, y) => { const nx = (x - 34) / 30, ny = (y - 40) / 24; return nx * nx + ny * ny * ny * ny < 1; };
  function scene(f, t) {
    const surge = (1 - Math.cos(t)) / 2;
    const shore = x => 38 + surge * 11 + Math.sin(x * 0.2 + 1) * 2.4 + Math.sin(x * 0.45 - t * 2) * 1.2 - (x - 34) * 0.1;
    const cols = new Float32Array(D);
    for (let sx = 0; sx < D; sx++) cols[sx] = shore(IX[sx]);
    stamp++;
    area(3, 16, 65, 65, (x, y, sx, sy) => {
      if (!inIsle(x, y)) return;
      const s = cols[sx];
      if (y > s) {
        const wet = y - s < 4 + Math.sin(x * 0.4) * 0.8;
        let v = wet ? 0.24 + Math.sin(x * 0.5 + y * 2.2) * 0.04 : 0.57 - Math.max(0, Math.min(10, y - 52)) * 0.018;
        if (y - s < 2.6) v += (2.6 - (y - s)) * 0.08;
        plot(sx, sy, sand, v - Math.max(0, Math.abs(x - 34) - 22) * 0.02, x, y, { tx: grain });
      } else {
        const v = y + Math.sin(x * 0.3 + t * 2) * 2;
        let k = v < 25 ? 0.12 : v < 34 ? 0.12 + (v - 25) * 0.014 : 0.25 + Math.min(0.24, (v - 34) * 0.018);
        k += Math.sin(x * 0.55 + Math.sin(y * 0.9 - t * 2) * 2.2 + y * 0.4) * 0.028;
        plot(sx, sy, sea, k, x, y, {});
      }
    });
    for (let x = 6; x <= 62; x += 0.5) {
      const y = 27 + surge * 4 + Math.sin(x * 0.22 + 2) * 2, m = (x + f) % 17;
      if (m < 11) glint(x, y, GLOW, 1);
      if (m < 5) { glint(x, y - 0.6, AQUA, 1); if (m < 2) glint(x, y - 1, FOAM, 2); }
    }
    const wx = 25 + surge * 3, wy = 30 + surge * 7;
    part(() => {
      poly([[5, wy + 8], [12, wy - 4], [wx - 4, wy - 13], [wx + 6, wy - 14], [wx + 14, wy - 8], [wx + 15, wy - 3], [wx + 9, wy - 7], [wx + 4, wy - 5], [wx + 8, wy], [wx + 20, wy + 4], [58, wy + 5], [40, wy + 9]], sea, {
        v: (x, y) => {
          const d = y - (wy - 13) + Math.abs(x - wx) * 0.15;
          return 0.8 - d * 0.024 + Math.sin((x - wx) * 0.9 - (y - wy) * 0.5 + t * 3) * 0.045;
        }, bv: 0.9
      });
      curve(bez([12, wy - 3], [wx - 2, wy - 18], [wx + 14, wy - 6], 16), 1.2, 2.1, sea, { v: 0, b: 0.34 });
      path(bez([12, wy - 4], [wx - 2, wy - 19.4], [wx + 13, wy - 8], 16), c(7.7));
      curve(bez([14, wy + 3], [wx - 4, wy - 8], [wx + 6, wy - 8], 14), 0.8, 0.8, GLOW);
      for (const k of [0, 1, 2]) path(bez([11 + k * 4, wy + 6 - k], [wx - 6 + k * 3, wy - 9 + k * 4], [wx + 5 + k * 5, wy - 4 + k * 4], 12), k ? DEEP : GLOW);
    });
    for (let k = 0; k < 9; k++) {
      const x = wx + 8 + (k * 5) % 11 + Math.sin(t * 3 + k) * 1.2, y = wy - 9 + (k * 7) % 9;
      glint(x, y, WHITE, k % 3 ? 2 : 3); glint(x + 0.9, y, FOAM, 2); glint(x, y + 0.9, AQUA);
    }
    for (let sx = 6; sx < D - 6; sx++) {
      const x = IX[sx], s = cols[sx];
      if (!inIsle(x, s)) continue;
      const sy = Math.round((s + OY + 0.5) * Z);
      const lace = Math.sin(sx * 0.55 + f * 0.7854) + Math.sin(sx * 0.23 - f * 0.5236);
      const bands = [[-7, -5, GLOW], [-5, -3, AQUA], [-3, -1, lace > 0.6 ? WHITE : FOAM], [-1, 1, AQUA]];
      for (const [a, b, col] of bands) for (let j = a; j < b; j++) if (j > -6 || lace > -0.4) main.d[(sy + j) * D + sx] = col;
      if (lace > 0.9) { main.d[(sy + 2) * D + sx] = GLOW; }
    }
    for (let k = 0; k < 40; k++) {
      const x = 9 + (k * 19) % 51 + (k > 22 ? 2.4 : 0), y = 45 + (k * 13) % 18 + (k > 22 ? 1.3 : 0);
      if (!inIsle(x, y) || y <= shore(x) + 1) continue;
      const p = (f + k * 11) % 24;
      if (p < 16) {
        glint(x, y, p < 4 ? FOAM : p < 10 ? AQUA : GLOW, k % 3 === 0 ? 3 : 2);
        if (p < 5) for (const [dx, dy] of [[1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1]]) glint(x + dx, y + dy, GLOW, 1);
      }
    }
    [[18, 44], [46, 46], [33, 22], [55, 33]].forEach(([x, y], i) => {
      const p = (f + i * 7) % 24;
      if (p < 6) spark(x, y, p < 2 ? 1 : p < 4 ? 2.4 : 1.2, FOAM, GLOW);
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
return night_noctiluca_hi;
},
function(){
const jade_vine_flower_hi = (() => {
  // ヒスイカズラ　12fps・48コマ
  const S = 76, OX = 1, OY = 4;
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

  const jade = R("084a52 0c6a6c 10968c 22c4aa 60e4c4 b4fae0 f0fffa", 28), leafc = R("10381e 1e5a2c 328a38 5cb446 98d858 cdf08c");
  const vine = R("341e14 5a3a22 8a5c30 b88448 dcae70"), purple = R("42204e 6a3a7c 9c62ac");
  const sheen = (x, y, sx, sy) => HN[sy * D + sx] * 0.05 + VN[sy * D + sx] * 0.07;
  const flowers = [[-6, 17, -1], [7, 19, 1], [-12, 25, -1], [12, 27, 1], [-4, 27, -1], [5, 32, 1], [-10, 36, -1], [11, 39, 1], [-3, 40, -1], [4, 45, 1], [-8, 45, -1], [8, 49, 1], [-2, 52, -1], [2, 56, 1]];
  function leaf(x, y, a, len) {
    part(() => {
      const p = rot([[x, y], [x + len * 0.18, y - len * 0.24], [x + len * 0.42, y - len * 0.33], [x + len * 0.75, y - len * 0.24], [x + len, y], [x + len * 0.72, y + len * 0.27], [x + len * 0.34, y + len * 0.31], [x + len * 0.14, y + len * 0.2]], x, y, a);
      const m = rot([[x, y], [x + len * 0.86, y]], x, y, a), dx = m[1][0] - m[0][0], dy = m[1][1] - m[0][1];
      poly(p, leafc, { v: (qx, qy) => (dx * (qy - y) - dy * (qx - x) < 0 ? 0.74 : 0.48), tx: sheen, bv: 1.1 });
      line(m[0][0], m[0][1], m[1][0], m[1][1], leafc[18]);
      for (let k = 1; k < 4; k++) {
        const u = k / 4.4;
        for (const s of [-1, 1]) {
          const q = rot([[x + len * u, y], [x + len * (u + 0.17), y + s * len * 0.2]], x, y, a);
          line(q[0][0], q[0][1], q[1][0], q[1][1], leafc[s < 0 ? 16 : 6]);
        }
      }
    });
  }
  function scene(f, t) {
    const sway = y => Math.sin(t) * 3.2 * Math.max(0, (y - 12) / 50) + Math.sin(t * 2 - y * 0.1) * 0.7 * ((y - 12) / 50);
    const wig = Math.sin(t * 2) * 0.08;
    leaf(19, 11, 2.5 + wig, 15);
    leaf(52, 11, 0.6 - wig, 15);
    leaf(25, 12, 1.9 - wig, 13);
    leaf(47, 10, 1.15 + wig, 13);
    keep("vine", () => {
      part(() => {
        const p = [[6, 13], [16, 7], [28, 11], [36, 8], [48, 7], [58, 11], [66, 7]];
        curve(p, 2.5, 2.5, vine, { tx: woodH(0.16) });
        for (const [x, y] of [[13, 9], [30, 10.4], [52, 9]]) { dot(x, y, 1, vine[5]); dot(x - 0.3, y - 0.3, 0.45, vine[15]); }
        curve(bez([14, 9], [12, 2], [20, 4], 10), 1, 0.7, leafc);
        curve(bez([56, 10], [63, 17], [65, 12], 10), 1, 0.7, leafc);
      });
    });
    leaf(31, 8, -2.5 + wig, 11);
    leaf(43, 8, -0.6 - wig, 11);
    const pts = [];
    for (let y = 10; y <= 54; y += 4) pts.push([36 + sway(y), y]);
    curve(pts, 1.6, 0.9, leafc, { b: -0.1 });
    flowers.forEach(([dx, y, dir], n) => {
      const x = 36 + dx + sway(y), stem = 36 + sway(y - 6);
      path(bez([stem, y - 6], [(stem + x) / 2, y - 6], [x - dir, y - 3], 6), purple[9], { w: 2 });
      const q = (f - n * 3 + 48) % 48, lit = q < 8;
      const key = (lit ? "L" : "F") + (dir > 0 ? "r" : "l");
      keep(key, () => {
        const bx = 30, by = 30, tip = [bx + dir * 7, by + 7];
        part(() => {
          curve(bez([bx, by - 1], [bx + dir, by + 8], tip, 12), 3.5, 0.55, jade, { b: lit ? 0.3 : 0 });
          path(bez([bx - dir * 0.6, by], [bx + dir * 0.2, by + 6], [bx + dir * 5, by + 6.8], 10), jade[lit ? 27 : 19]);
          path(bez([bx + dir * 1.4, by + 1], [bx + dir * 2, by + 5], [bx + dir * 5.4, by + 6.2], 8), jade[lit ? 18 : 7]);
        });
        part(() => {
          curve(bez([bx - dir, by - 1], [bx + dir * 7, by], [bx + dir * 6.2, by + 4.4], 10), 2.3, 0.5, jade, { b: lit ? 0.26 : -0.1 });
          path(bez([bx, by - 2], [bx + dir * 5, by - 1.6], [bx + dir * 6.4, by + 2], 8), jade[lit ? 27 : 17]);
        }, { sh: 1 });
        part(() => { ell(bx - dir * 0.5, by - 3, 2.7, 2.1, jade, { b: -0.22 }); dot(bx - dir * 1.2, by - 3.6, 0.55, jade[24]); path(bez([bx - 2.4, by - 2.6], [bx, by - 0.6], [bx + 2, by - 2.6], 6), purple[4]); }, { sh: 1 });
      }, { x: x - 30, y: y - 30 });
      if (lit) spark(x + dir * 7, y + 8, q < 2 ? 1 : q < 5 ? 2.2 : 1.2, WHITE, jade[18]);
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
return jade_vine_flower_hi;
},
function(){
const insulin_pen_hi = (() => {
  // ペン型注射器　12fps・48コマ
  const S = 68, OX = -1, OY = -6;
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

  const blue = R("0c2256 173a86 2462c0 3c90e8 80c4ff c8e8ff"), white = R("5c6282 8e94ac c0c8dc dde4f4 eef2fc ffffff");
  const gray = R("22223a 3a3a54 606482 8e94ac c0c8dc eef2fc"), drop = R("1c60a8 2a88d0 7ad8ff d0f4ff ffffff");
  const O = [10, 57], Dr = [0.7433, -0.669];
  const P = (u, v) => [O[0] + Dr[0] * u - Dr[1] * v, O[1] + Dr[1] * u + Dr[0] * v];
  // 斜めの円筒。v の位置で陰影と光の筋を作る
  function tube(u0, u1, r, ramp, o = {}) {
    part(() => {
      poly([P(u0, -r), P(u1, -r), P(u1, r), P(u0, r)], ramp, {
        tx: speck(0.025),
        v: (x, y) => {
          const dx = x - O[0], dy = y - O[1], v = (-dx * Dr[1] + dy * Dr[0]) / r, u = dx * Dr[0] + dy * Dr[1];
          const spec = Math.exp(-Math.pow((v + 0.46) * 5.5, 2)) * 0.34 + Math.exp(-Math.pow((v - 0.74) * 8, 2)) * 0.14;
          return 0.6 - v * 0.3 - v * v * v * v * 0.22 + spec + (u - u0 < 0.7 ? 0.12 : u1 - u < 0.7 ? -0.16 : 0) + (o.b || 0);
        }
      });
    });
  }
  const ln = (u0, v0, u1, v1, c, o) => { const a = P(u0, v0), b = P(u1, v1); line(a[0], a[1], b[0], b[1], c, o); };
  function scene(f, t) {
    const turn = f < 30 ? Math.floor(f / 2) : 15;
    keep("knob", () => {
      tube(0, 4, 4.6, blue);
      ln(0.6, -3.4, 0.6, 3.4, blue[18], { w: 2 });
      tube(3, 13, 7.6, gray);
    });
    for (let i = 0; i < 7; i++) {
      const a = ((i + (turn % 3) / 3) / 7) * Math.PI, v = Math.cos(a) * 7;
      ln(4, v, 12, v, gray[3], { w: 2 });
      ln(4.3, v - 0.7, 11.7, v - 0.7, gray[17]);
    }
    keep("body", () => {
      tube(13, 17, 6, blue);
      tube(16, 40, 7, white, { b: 0.08 });
      tube(19, 31, 7, blue);
      ln(17.4, -6, 17.4, 6, white[6]); ln(38.4, -6.4, 38.4, 6.4, white[7]);
      for (const u of [20.6, 29.4]) ln(u, -6.6, u, 6.6, blue[5], { w: 2 });
      part(() => { poly([P(32.4, -4.4), P(39.6, -4.4), P(39.6, 3.4), P(32.4, 3.4)], white, { v: (x, y) => 0.96, bv: 0.6 }); }, { sh: 0 });
      ln(32.4, -4.6, 39.6, -4.6, white[5]);
    });
    for (let k = 0; k < 6; k++) {
      const u = 33.2 + ((k + turn * 0.35) % 6);
      ln(u, -3.2, u, k % 2 ? -0.6 : 1.6, gray[3]);
    }
    ln(35.6, -3.8, 35.6, 3, blue[14]);
    keep("tip", () => {
      ln(21, 4.2, 30, 4.2, blue[17], { w: 2 });
      part(() => {
        const c0 = P(20, -8.6), c1 = P(35, -8.6);
        seg(c0[0], c0[1], c1[0], c1[1], 1.9, 1.4, blue, { b: 0.04 });
        ln(21, -9.4, 33, -9.2, blue[19]);
        const a = P(20.6, -7), b = P(20.6, -9); seg(a[0], a[1], b[0], b[1], 1.6, 1.6, blue);
      });
      tube(40, 45, 5.4, blue);
      for (let u = 41.2; u < 45; u += 1.3) ln(u, -5, u, 5, blue[7]);
      tube(45, 49, 3.6, white);
      const n0 = P(49, 0), n1 = P(60, 0);
      part(() => { seg(n0[0], n0[1], n1[0], n1[1], 0.95, 0.55, white, { b: -0.06 }); line(n0[0], n0[1] - 0.3, n1[0] - 0.5, n1[1], WHITE); });
    });
    if (f < 28) {
      const s = (f % 8) < 4 ? 0 : 1;
      const arc = bez(P(2 + s, 10.4), P(9 + s, 15.6), P(15 + s, 10.4), 16);
      path(arc, blue[13], { w: 2 }); path(arc.map(q => [q[0], q[1] + 0.9]), blue[7]);
      const e = arc[arc.length - 1];
      path([[e[0] - 2.6, e[1] - 0.2], e, [e[0] + 0.2, e[1] + 2.8]], blue[13], { w: 2 });
    }
    if (f >= 28) {
      const n1 = P(60, 0), x = n1[0], y = n1[1];
      const grow = Math.min(1, (f - 28) / 9), fall = f > 40 ? (f - 40) * (f - 40) * 0.34 : 0;
      const r = 1.2 + grow * 2;
      part(() => {
        ell(x, y + r + fall, r, r, drop, { b: 0.14 });
        poly([[x - r * 0.8, y + r * 0.6 + fall], [x, y - 1 + fall], [x + r * 0.8, y + r * 0.6 + fall]], drop, { v: () => 0.56 });
        dot(x - r * 0.35, y + r * 0.75 + fall, r * 0.24, WHITE);
      });
      if (f > 33 && f < 40) spark(x + 4, y - 1, f % 4 < 2 ? 2 : 1, drop[14], drop[7]);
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
return insulin_pen_hi;
},
function(){
const walking_frame_hi = (() => {
  // 歩行器　12fps・48コマ
  const S = 71, OX = 1, OY = -1;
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

  const metal = R("2c344e 4c5672 77839e a8b4cc d4def0 f4f8ff ffffff", 26), rubber = R("17151f 3c3a4c 62607a 8e8ca6 b8b6cc");
  const brushed = (x, y, sx, sy) => HN[(sy >> 3) * D + sx] * 0.07;
  function scene(f, t) {
    const c = f % 24;
    const move = c < 10 ? Math.sin((c / 10) * Math.PI / 2) : 1;
    const ox = f < 24 ? Math.round(3 - move * 4) : f < 36 ? Math.round(-1 - Math.sin(((f - 24) / 12) * Math.PI / 2) * 3) : Math.round(-4 + 7 * (1 - Math.cos(((f - 36) / 12) * Math.PI)) / 2);
    const bob = c > 2 && c < 8 && f < 36 ? -1 : 0;
    const tube = (p, r, b) => part(() => {
      curve(p, r, r, metal, { b: b || 0, tx: brushed });
      for (let i = 0; i + 1 < p.length; i++) line(p[i][0] - r * 0.4, p[i][1] - r * 0.45, p[i + 1][0] - r * 0.4, p[i + 1][1] - r * 0.45, metal[b < 0 ? 19 : 25]);
    });
    const wheel = (x, y) => {
      keep("tire", () => {
        part(() => {
          ell(20, 20, 5.1, 5.5, rubber, { b: -0.12, tx: speck(0.06) });
          ell(20, 20, 2.8, 3, metal, { b: 0.04 });
          ell(20, 20, 1.1, 1.2, metal[5]);
        });
      }, { x: x + ox - 20, y: y - 20 });
      const a = -ox * 0.7;
      for (let k = 0; k < 3; k++) {
        const b = a + k * Math.PI * 2 / 3;
        line(x + ox, y, x + ox + Math.cos(b) * 2.3, y + Math.sin(b) * 2.3, metal[5], { w: 2 });
      }
      dot(x + ox - 0.2, y - 0.3, 0.5, metal[22]);
    };
    const foot = (x, y) => keep("foot", () => {
      part(() => {
        poly([[17, 19], [23, 19], [24.2, 24.2], [15.8, 24.2]], rubber, { v: (qx, qy) => (qy > 22.2 ? 0.18 : 0.62 - (qx - 20) * 0.07), tx: speck(0.06), bv: 1 });
        line(16.4, 22, 23.6, 22, rubber[18]);
      });
    }, { x: x + ox - 20, y: y - 20 });
    keep("far", () => {
      tube([[27, 15], [23, 50]], 2.2, -0.2);
      tube([[52, 15], [56, 50]], 2.2, -0.2);
      tube([[25, 36], [54, 36]], 1.8, -0.2);
    }, { x: ox, y: bob });
    wheel(23, 52);
    foot(56, 50);
    keep("front", () => {
      tube([[27, 15], [17, 21]], 2.2);
      tube([[25, 30], [15, 40]], 2.2);
      tube([[52, 15], [42, 21]], 2.2);
      tube([[17, 21], [21, 15], [39, 15], [42, 21]], 2.6, 0.06);
      tube([[17, 21], [12, 57]], 2.6);
      tube([[42, 21], [47, 58]], 2.6);
      tube([[14, 43], [45, 43]], 2, 0.04);
      for (let k = 0; k < 3; k++) {
        for (const [x, y] of [[13 + (2 - k) * 0.5, 46 + k * 3], [46 - (2 - k) * 0.3, 47 + k * 3]]) { dot(x, y, 0.65, metal[2]); line(x - 0.2, y + 0.7, x + 0.6, y + 0.7, metal[23]); }
      }
      for (const [x, y] of [[12.6, 52], [46.2, 53]]) part(() => seg(x, y - 1.2, x + 0.1, y + 0.4, 3.1, 3.1, metal, { b: -0.06 }), { sh: 1 });
      for (const [x, y] of [[17, 21], [42, 21], [14.6, 43], [45, 43]]) { dot(x, y, 0.9, metal[8]); dot(x - 0.2, y - 0.2, 0.4, metal[22]); }
      for (const [x0, y0, x1] of [[29, 12, 42], [44, 14, 54]]) {
        part(() => {
          seg(x0, y0, x1, y0, 3.4, 3.4, rubber, { b: 0.06, tx: speck(0.09) });
          for (let x = x0 + 2; x < x1; x += 2.6) { line(x, y0 - 2.4, x, y0 + 2.6, rubber[3]); line(x + 0.5, y0 - 2.2, x + 0.5, y0 + 1, rubber[16]); }
        });
      }
    }, { x: ox, y: bob });
    wheel(12, 59);
    foot(47, 58);
    if (c > 1 && c < 9) {
      for (const [x, y] of [[57, 24], [59, 33], [58, 43]]) {
        const len = c > 6 ? 3 : 5;
        line(x + ox, y + bob, x + ox + len * 0.5, y + bob, metal[9], { w: 2 });
        line(x + ox + len * 0.5, y + bob + 0.3, x + ox + len, y + bob + 0.3, metal[15]);
      }
    }
    const s = (f % 24) / 24, gy = 19 + s * 38;
    spark(17 - (gy - 21) * 0.14 + ox, gy + bob, s < 0.2 || s > 0.8 ? 1 : 2, WHITE, hex("ffe890"));
    if (c >= 12 && c < 20) spark(31 + ox, 14 + bob, c < 14 || c > 17 ? 1 : 3, WHITE, hex("ffe890"));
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
return walking_frame_hi;
}
]);
