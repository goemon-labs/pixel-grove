window.pixelBatch("5661-hi",[
function(){
const passion_flower_hi = (() => {
  // 時計のようなトケイソウ　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), T = new Uint32Array(S * S);
  let tgt = fb, post = [];
  let SC = 1, VX = 0, VY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function pk(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pk(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pk((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (u + (((b >> 16) & 255) - u) * t) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map(hex), r = new Uint32Array(18);
    for (let i = 0; i < 18; i++) {
      const f = i / 17 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.round((v + (B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47) * 0.065) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 素材の色階調（暗→明）
  const RED = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8");
  const GOLD = ramp("4a2806 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const SKIN = ramp("5e3c34 94685a b98a72 e8b896 ffd9b8 fff4e4");
  const GRAY = ramp("1c1b2e 3b3a52 5d6079 8b91a8 bcc3d4 e4e9f2 ffffff");
  const BLUE = ramp("0c1844 1c3a7a 2558b8 3a86e0 6fc0f5 c4ecff f2fcff");
  const GREEN = ramp("0a2620 1f5a3a 2f8a45 56b84a a6e068 e4f8b0");
  const WOOD = ramp("22100e 4a2418 7a3d22 a8622f d08f4a eeba72 ffe0a8");
  const PURPLE = ramp("220a40 4b2170 7b3fb0 b070e0 dcb8fa");
  const PINK = ramp("4e0c34 8c2456 b8336a ee6a9a ffb0cc ffe6f0");
  const TEAL = ramp("1c3c40 3d7a70 5fa395 93ccb8 c8ecda f4fff8");
  const ORANGE = ramp("4e1806 8a3010 b5481a f07a22 ffaa4a ffdc98");
  const CREAM = ramp("76625e a8928a d4c4b4 f0e4d4 fff4e4 ffffff");

  // 塗り: (明るさ, x, y, lx, ly) => 色
  function M(r, tex, bias, con) {
    const b = bias || 0, k = con === undefined ? 1 : con;
    return (v, x, y, lx, ly) => pick(r, 0.5 + (v - 0.5) * k + b + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function F(h) { const c = hex(h); return () => c; }
  const grit = k => (lx, ly) => (h2(Math.floor(lx * 2.4), Math.floor(ly * 2.4)) - 0.5) * k;
  const mott = (s, k) => (lx, ly) => (vn(lx * s, ly * s) - 0.5) * k;
  const wood = k => (lx, ly) => Math.sin(ly * 4.4 + vn(lx * 0.22, ly * 0.8) * 8) * k + (h2(Math.floor(lx * 1.2), Math.floor(ly * 2.4)) - 0.5) * k;
  const brush = k => (lx, ly) => (vn(lx * 0.18, ly * 2.6) - 0.5) * k;
  const cloth = k => (lx, ly, x, y) => ((x + y) & 3) === 0 ? -k : ((x - y) & 3) === 0 ? k * 0.6 : 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const SX = v => ((v + 0.5 - 34) * SC + 34 + VX) * Z;
  const SY = v => ((v + 0.5 - 34) * SC + 34 + VY) * Z;
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const U = SX(OX + TX + cx * CA - cy * SA), V = SY(OY + TY + cx * SA + cy * CA);
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > g) g = V;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(g) + 1);
    if (xa > xb || ya > yb) return;
    if (tgt === T) { if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb; }
    const inv = 1 / (Z * SC), kx = 34 - (34 + VX) / SC - 0.5 - OX - TX, ky = 34 - (34 + VY) / SC - 0.5 - OY - TY;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) * inv + ky;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && !tgt[i]) continue;
        const dx = (x + 0.5) * inv + kx;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (c) tgt[i] = c;
      }
    }
  }
  function lit(nx, ny, nz) { return 0.2 + 0.75 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : P(lit(nx, ny, Math.sqrt(1 - d)), x, y, lx, ly);
    }, over);
  }
  // 平らな円盤
  function disc(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : P(0.56 - 0.14 * nx - 0.2 * ny, x, y, lx, ly);
    }, over);
  }
  function ring(cx, cy, rx, ry, w, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry, e = ax * ax + ay * ay;
      if (e > 1) return 0;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return 0;
      const r = Math.sqrt(e), s = Math.max(-1, Math.min(1, (r - (1 - w / rx / 2)) / (w / rx / 2)));
      return P(lit(ax / r * s, ay / r * s, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, P, over) {
    const R = Math.max(r0, r1) + 0.5, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = Math.sqrt(d2) / r, side = (ly - y0) * ax - (lx - x0) * ay >= 0 ? s : -s;
      return P(lit(-ay / len * side, ax / len * side, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  function line(p, r, P, over) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, P, over); }
  function poly(p, P, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    const w = e - a || 1, h = g - b || 1;
    shape(a, b, e, g, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? P(0.57 - 0.22 * ((lx - a) / w - 0.5) - 0.3 * ((ly - b) / h - 0.5), x, y, lx, ly) : 0;
    }, over);
  }
  function rrect(x0, y0, w, h, r, P, over) {
    const a = x0 - 0.5, b = y0 - 0.5, cx = a + w / 2, cy = b + h / 2;
    shape(a, b, a + w, b + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      if (qx > r || qy > r || (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r)) return 0;
      return P(0.57 - 0.2 * ((lx - cx) / w) - 0.34 * ((ly - cy) / h), x, y, lx, ly);
    }, over);
  }
  const dark = c => pk(14 + (c & 255) * 0.26 | 0, 8 + ((c >> 8) & 255) * 0.2 | 0, 26 + ((c >> 16) & 255) * 0.27 | 0);
  const HI = hex("fff6d8"), LO = hex("2a0e38");
  // 部品を重ねる（境目の輪郭と縁の立体感をつける）
  function part(fn, flat) {
    const prev = tgt;
    tgt = T; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    tgt = prev;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (T[i]) {
          let c = T[i];
          if (!flat) {
            if (!T[i - S - 1] || !T[i - 2 * S - 1]) c = mix(c, HI, 0.3);
            else if (!T[i + S + 1] || !T[i + 2 * S + 2]) c = mix(c, LO, 0.34);
          }
          prev[i] = c;
        } else if (prev[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) prev[i] = dark(prev[i]);
      }
    }
    for (let y = by0; y <= by1; y++) T.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部品はあらかじめ描いておく
  function bake(fn) {
    const b = new Uint32Array(S * S), prev = tgt;
    tgt = b;
    fn();
    tgt = prev;
    xf(0);
    const idx = [], halo = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) {
        idx.push(i);
        const x = i % S, y = (i / S) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) halo.push(i);
    }
    return { b, idx: Int32Array.from(idx), halo: Int32Array.from(halo), box: [x0, y0, x1, y1] };
  }
  // 平行移動して重ねる（tx,ty は設計座標）
  function put(L, tx, ty, mask, maxY) {
    const ox = Math.round((tx || 0) * SC * Z), oy = Math.round((ty || 0) * SC * Z), off = oy * S + ox;
    const lim = maxY === undefined ? S * S : Math.round(SY(maxY)) * S;
    for (let k = 0; k < L.halo.length; k++) {
      const j = L.halo[k] + off;
      if (j < lim && fb[j] && (!mask || mask[j])) fb[j] = dark(fb[j]);
    }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + off, x = (i % S) + ox;
      if (x > 0 && x < S - 1 && j < lim && j >= 0 && (!mask || mask[j])) fb[j] = L.b[i];
    }
  }
  // (cx,cy) を中心に回して移動して重ねる
  function rot(L, a, cx, cy, tx, ty) {
    const px = SX(cx), py = SY(cy), mx = (tx || 0) * SC * Z, my = (ty || 0) * SC * Z;
    const c = Math.cos(a), s = Math.sin(a), bb = L.box;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + mx + u * c - v * s, Y = py + my + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1);
    x1 = Math.min(S - 2, Math.ceil(x1) + 1); y1 = Math.min(S - 2, Math.ceil(y1) + 1);
    const at = (x, y) => {
      const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
      const sx = Math.floor(px + dx * c + dy * s), sy = Math.floor(py - dx * s + dy * c);
      return sx < 0 || sy < 0 || sx >= S || sy >= S ? 0 : L.b[sy * S + sx];
    };
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, col = at(x, y);
        if (col) fb[i] = col;
        else if (fb[i] && (at(x + 1, y) || at(x, y + 1) || at(x - 1, y) || at(x, y - 1))) fb[i] = dark(fb[i]);
      }
    }
  }
  // 輪郭の後に載せる粒と光
  function glint(x, y, h, w) { post.push([Math.round(SX(x) - (w || 2) / 2), Math.round(SY(y) - (w || 2) / 2), hex(h), w || 2, 0]); }
  function spark(x, y, r, h, h2c) { post.push([Math.round(SX(x)), Math.round(SY(y)), hex(h), Math.round(r * Z * SC), hex(h2c || "ffffff")]); }
  function px(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) out[i] = fb[i];
        else {
          const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
          if (n) out[i] = dark(n);
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (!q[4]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) px(x + i, y + j, q[2]);
        continue;
      }
      px(x, y, q[4]);
      for (let k = 1; k <= q[3]; k++) {
        const c = k <= q[3] / 2 ? q[4] : q[2];
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x - 1, y - 1, q[2]); px(x + 1, y - 1, q[2]); px(x - 1, y + 1, q[2]); px(x + 1, y + 1, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const bloom = bake(() => {
    const leaf = a => part(() => {
      xf(a, 34, 34);
      poly([[34, 30], [39, 23], [41, 16], [39, 8], [34, 2], [29, 8], [27, 17], [30, 24]], (v, x, y, lx, ly) => {
        const side = lx < 34 ? 0.08 : -0.08;
        const vein = ((ly + Math.abs(lx - 34) * 1.1) % 4) < 0.7 ? 0.16 : 0;
        return pick(GREEN, 0.46 + side + vein + (vn(lx, ly) - 0.5) * 0.14, x, y);
      });
      seg(34, 28, 34, 6, 0.6, 0.3, M(GREEN, null, 0.3), true);
      xf(0);
    });
    leaf(-0.78); leaf(2.36); leaf(0.78 + Math.PI / 2);
    const petal = (a, len, w, r, bias) => part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      const P = (d, o) => [34 + c * d - s * o, 34 + s * d + c * o];
      poly([P(4, -3), P(len * 0.55, -w), P(len - 3, -w * 0.75), P(len, 0), P(len - 3, w * 0.75), P(len * 0.55, w), P(4, 3)],
        (v, x, y, lx, ly) => {
          const d = Math.hypot(lx - 34, ly - 34), o = -(lx - 34) * s + (ly - 34) * c;
          let t = bias + Math.min(0.2, (d - 8) * 0.012) - Math.abs(o) / w * 0.1 + (o < 0 ? 0.04 : -0.04);
          if (Math.abs(((o * 1.3) % 2 + 2) % 2 - 1) < 0.18) t -= 0.07;
          return pick(r, t, x, y);
        });
      seg(34 + c * 13, 34 + s * 13, 34 + c * (len - 4), 34 + s * (len - 4), 0.4, 0.25, M(r, null, bias - 0.3), true);
    });
    for (let i = 0; i < 5; i++) petal(-Math.PI / 2 + (i + 0.5) * TAU / 5, 26, 6.6, TEAL, 0.66);
    for (let i = 0; i < 5; i++) petal(-Math.PI / 2 + i * TAU / 5, 27, 7.1, CREAM, 0.72);
  });
  const core = bake(() => part(() => {
    ell(34, 34, 7, 7, M(GREEN, mott(2, 0.2), 0));
    ring(34, 34, 7, 7, 1.4, M(PURPLE, null, -0.1));
    for (let i = 0; i < 20; i++) {
      const a = i * TAU / 20;
      disc(34 + Math.cos(a) * 4.6, 34 + Math.sin(a) * 4.6, 0.55, 0.55, M(GREEN, null, 0.28), true);
    }
  }));

  function scene(f) {
    const ph = f * TAU / N;
    put(bloom);
    const inner = M(PURPLE, null, -0.14), pale = M(CREAM, null, 0.2), tipA = M(PURPLE, null, 0.04), tipB = M(PURPLE, null, 0.22);
    part(() => {
      for (let i = 0; i < 48; i++) {
        const a = i * TAU / 48, sw = Math.sin(ph + i * (TAU * 5 / 48)) * 0.11;
        const at = d => [34 + Math.cos(a + sw * d / 18) * d, 34 + Math.sin(a + sw * d / 18) * d];
        const p0 = at(5), p1 = at(10.5), p2 = at(13), p3 = at(i % 2 ? 19.5 : 17);
        seg(p0[0], p0[1], p1[0], p1[1], 0.55, 0.55, inner);
        seg(p1[0], p1[1], p2[0], p2[1], 0.55, 0.55, pale);
        seg(p2[0], p2[1], p3[0], p3[1], 0.55, 0.3, i % 2 ? tipA : tipB);
      }
    }, true);
    put(core);
    for (let i = 0; i < 5; i++) {
      const a = ph + i * TAU / 5;
      part(() => {
        const x = 34 + Math.cos(a) * 9, y = 34 + Math.sin(a) * 9;
        const ux = Math.sin(a) * 2.3, uy = -Math.cos(a) * 2.3;
        seg(34, 34, x, y, 0.9, 0.8, M(GREEN, null, 0.24));
        seg(x + ux, y + uy, x - ux, y - uy, 1.35, 1.35, M(GOLD, mott(2.5, 0.2), 0.04));
        disc(x, y, 0.5, 0.5, F("fff09a"));
      });
    }
    part(() => {
      for (let i = 0; i < 3; i++) {
        const a = -ph + i * TAU / 3;
        const x = 34 + Math.cos(a) * 7, y = 34 + Math.sin(a) * 7;
        seg(34, 34, x, y, 0.8, 0.8, M(PURPLE, null, 0.02));
        ell(x, y, 2.2, 2.2, M(PURPLE, mott(2, 0.14), 0.04));
      }
      ell(34, 34, 2.9, 2.9, M(GREEN, null, 0.24));
      disc(33.2, 33.2, 0.6, 0.6, F("fff09a"));
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return passion_flower_hi;
},
function(){
const led_ceiling_light_hi = (() => {
  // 調色シーリングライト　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), T = new Uint32Array(S * S);
  let tgt = fb, post = [];
  let SC = 1, VX = 0, VY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function pk(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pk(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pk((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (u + (((b >> 16) & 255) - u) * t) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map(hex), r = new Uint32Array(18);
    for (let i = 0; i < 18; i++) {
      const f = i / 17 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.round((v + (B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47) * 0.065) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 素材の色階調（暗→明）
  const RED = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8");
  const GOLD = ramp("4a2806 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const SKIN = ramp("5e3c34 94685a b98a72 e8b896 ffd9b8 fff4e4");
  const GRAY = ramp("1c1b2e 3b3a52 5d6079 8b91a8 bcc3d4 e4e9f2 ffffff");
  const BLUE = ramp("0c1844 1c3a7a 2558b8 3a86e0 6fc0f5 c4ecff f2fcff");
  const GREEN = ramp("0a2620 1f5a3a 2f8a45 56b84a a6e068 e4f8b0");
  const WOOD = ramp("22100e 4a2418 7a3d22 a8622f d08f4a eeba72 ffe0a8");
  const PURPLE = ramp("220a40 4b2170 7b3fb0 b070e0 dcb8fa");
  const PINK = ramp("4e0c34 8c2456 b8336a ee6a9a ffb0cc ffe6f0");
  const TEAL = ramp("1c3c40 3d7a70 5fa395 93ccb8 c8ecda f4fff8");
  const ORANGE = ramp("4e1806 8a3010 b5481a f07a22 ffaa4a ffdc98");
  const CREAM = ramp("76625e a8928a d4c4b4 f0e4d4 fff4e4 ffffff");

  // 塗り: (明るさ, x, y, lx, ly) => 色
  function M(r, tex, bias, con) {
    const b = bias || 0, k = con === undefined ? 1 : con;
    return (v, x, y, lx, ly) => pick(r, 0.5 + (v - 0.5) * k + b + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function F(h) { const c = hex(h); return () => c; }
  const grit = k => (lx, ly) => (h2(Math.floor(lx * 2.4), Math.floor(ly * 2.4)) - 0.5) * k;
  const mott = (s, k) => (lx, ly) => (vn(lx * s, ly * s) - 0.5) * k;
  const wood = k => (lx, ly) => Math.sin(ly * 4.4 + vn(lx * 0.22, ly * 0.8) * 8) * k + (h2(Math.floor(lx * 1.2), Math.floor(ly * 2.4)) - 0.5) * k;
  const brush = k => (lx, ly) => (vn(lx * 0.18, ly * 2.6) - 0.5) * k;
  const cloth = k => (lx, ly, x, y) => ((x + y) & 3) === 0 ? -k : ((x - y) & 3) === 0 ? k * 0.6 : 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const SX = v => ((v + 0.5 - 34) * SC + 34 + VX) * Z;
  const SY = v => ((v + 0.5 - 34) * SC + 34 + VY) * Z;
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const U = SX(OX + TX + cx * CA - cy * SA), V = SY(OY + TY + cx * SA + cy * CA);
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > g) g = V;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(g) + 1);
    if (xa > xb || ya > yb) return;
    if (tgt === T) { if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb; }
    const inv = 1 / (Z * SC), kx = 34 - (34 + VX) / SC - 0.5 - OX - TX, ky = 34 - (34 + VY) / SC - 0.5 - OY - TY;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) * inv + ky;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && !tgt[i]) continue;
        const dx = (x + 0.5) * inv + kx;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (c) tgt[i] = c;
      }
    }
  }
  function lit(nx, ny, nz) { return 0.2 + 0.75 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : P(lit(nx, ny, Math.sqrt(1 - d)), x, y, lx, ly);
    }, over);
  }
  // 平らな円盤
  function disc(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : P(0.56 - 0.14 * nx - 0.2 * ny, x, y, lx, ly);
    }, over);
  }
  function ring(cx, cy, rx, ry, w, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry, e = ax * ax + ay * ay;
      if (e > 1) return 0;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return 0;
      const r = Math.sqrt(e), s = Math.max(-1, Math.min(1, (r - (1 - w / rx / 2)) / (w / rx / 2)));
      return P(lit(ax / r * s, ay / r * s, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, P, over) {
    const R = Math.max(r0, r1) + 0.5, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = Math.sqrt(d2) / r, side = (ly - y0) * ax - (lx - x0) * ay >= 0 ? s : -s;
      return P(lit(-ay / len * side, ax / len * side, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  function line(p, r, P, over) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, P, over); }
  function poly(p, P, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    const w = e - a || 1, h = g - b || 1;
    shape(a, b, e, g, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? P(0.57 - 0.22 * ((lx - a) / w - 0.5) - 0.3 * ((ly - b) / h - 0.5), x, y, lx, ly) : 0;
    }, over);
  }
  function rrect(x0, y0, w, h, r, P, over) {
    const a = x0 - 0.5, b = y0 - 0.5, cx = a + w / 2, cy = b + h / 2;
    shape(a, b, a + w, b + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      if (qx > r || qy > r || (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r)) return 0;
      return P(0.57 - 0.2 * ((lx - cx) / w) - 0.34 * ((ly - cy) / h), x, y, lx, ly);
    }, over);
  }
  const dark = c => pk(14 + (c & 255) * 0.26 | 0, 8 + ((c >> 8) & 255) * 0.2 | 0, 26 + ((c >> 16) & 255) * 0.27 | 0);
  const HI = hex("fff6d8"), LO = hex("2a0e38");
  // 部品を重ねる（境目の輪郭と縁の立体感をつける）
  function part(fn, flat) {
    const prev = tgt;
    tgt = T; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    tgt = prev;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (T[i]) {
          let c = T[i];
          if (!flat) {
            if (!T[i - S - 1] || !T[i - 2 * S - 1]) c = mix(c, HI, 0.3);
            else if (!T[i + S + 1] || !T[i + 2 * S + 2]) c = mix(c, LO, 0.34);
          }
          prev[i] = c;
        } else if (prev[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) prev[i] = dark(prev[i]);
      }
    }
    for (let y = by0; y <= by1; y++) T.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部品はあらかじめ描いておく
  function bake(fn) {
    const b = new Uint32Array(S * S), prev = tgt;
    tgt = b;
    fn();
    tgt = prev;
    xf(0);
    const idx = [], halo = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) {
        idx.push(i);
        const x = i % S, y = (i / S) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) halo.push(i);
    }
    return { b, idx: Int32Array.from(idx), halo: Int32Array.from(halo), box: [x0, y0, x1, y1] };
  }
  // 平行移動して重ねる（tx,ty は設計座標）
  function put(L, tx, ty, mask, maxY) {
    const ox = Math.round((tx || 0) * SC * Z), oy = Math.round((ty || 0) * SC * Z), off = oy * S + ox;
    const lim = maxY === undefined ? S * S : Math.round(SY(maxY)) * S;
    for (let k = 0; k < L.halo.length; k++) {
      const j = L.halo[k] + off;
      if (j < lim && fb[j] && (!mask || mask[j])) fb[j] = dark(fb[j]);
    }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + off, x = (i % S) + ox;
      if (x > 0 && x < S - 1 && j < lim && j >= 0 && (!mask || mask[j])) fb[j] = L.b[i];
    }
  }
  // (cx,cy) を中心に回して移動して重ねる
  function rot(L, a, cx, cy, tx, ty) {
    const px = SX(cx), py = SY(cy), mx = (tx || 0) * SC * Z, my = (ty || 0) * SC * Z;
    const c = Math.cos(a), s = Math.sin(a), bb = L.box;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + mx + u * c - v * s, Y = py + my + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1);
    x1 = Math.min(S - 2, Math.ceil(x1) + 1); y1 = Math.min(S - 2, Math.ceil(y1) + 1);
    const at = (x, y) => {
      const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
      const sx = Math.floor(px + dx * c + dy * s), sy = Math.floor(py - dx * s + dy * c);
      return sx < 0 || sy < 0 || sx >= S || sy >= S ? 0 : L.b[sy * S + sx];
    };
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, col = at(x, y);
        if (col) fb[i] = col;
        else if (fb[i] && (at(x + 1, y) || at(x, y + 1) || at(x - 1, y) || at(x, y - 1))) fb[i] = dark(fb[i]);
      }
    }
  }
  // 輪郭の後に載せる粒と光
  function glint(x, y, h, w) { post.push([Math.round(SX(x) - (w || 2) / 2), Math.round(SY(y) - (w || 2) / 2), hex(h), w || 2, 0]); }
  function spark(x, y, r, h, h2c) { post.push([Math.round(SX(x)), Math.round(SY(y)), hex(h), Math.round(r * Z * SC), hex(h2c || "ffffff")]); }
  function px(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) out[i] = fb[i];
        else {
          const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
          if (n) out[i] = dark(n);
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (!q[4]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) px(x + i, y + j, q[2]);
        continue;
      }
      px(x, y, q[4]);
      for (let k = 1; k <= q[3]; k++) {
        const c = k <= q[3] / 2 ? q[4] : q[2];
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x - 1, y - 1, q[2]); px(x + 1, y - 1, q[2]); px(x - 1, y + 1, q[2]); px(x + 1, y + 1, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const stops = [
    { hi: "fff09a", mid: "ffcb3d", lo: "ffaa4a", edge: "f07a22", ray: "ffaa4a" },
    { hi: "ffffff", mid: "fff4e4", lo: "ffe4d0", edge: "f0c4a4", ray: "ffd0a8" },
    { hi: "ffffff", mid: "ffffff", lo: "c4ecff", edge: "6fc0f5", ray: "6fc0f5" }
  ];
  const tones = [];
  for (let n = 0; n < 5; n++) {
    const g = n / 2, k = Math.min(1, Math.floor(g)), t = g - k, c = {};
    for (const key in stops[0]) c[key] = mix(hex(stops[k][key]), hex(stops[k + 1][key]), t);
    tones.push(c);
  }
  const house = bake(() => {
    part(() => {
      ell(34, 11, 17, 6, M(GRAY, null, -0.02));
      rrect(17, 8, 35, 6, 2, M(GRAY, brush(0.1), 0.12, 1.4));
    });
    part(() => ell(34, 24, 29, 14, M(GRAY, null, 0.02)));
    part(() => {
      disc(34, 21, 29, 12.5, M(GRAY, null, 0.14));
      disc(34, 20.5, 27, 11, M(GRAY, brush(0.06), 0.28, 0.6));
    });
  });
  const lamps = tones.map(c => bake(() => part(() => {
    const flat = col => () => col;
    disc(34, 24, 24, 10.5, flat(c.edge));
    shape(12, 14.5, 56, 32.5, (lx, ly, x, y) => {
      const d = Math.hypot((lx - 34) / 22, (ly - 23.5) / 9);
      if (d > 1) return 0;
      const q = Math.hypot((lx - 30) / 22, (ly - 22) / 9) + (B4[(y & 3) << 2 | (x & 3)] / 16 - 0.5) * 0.14;
      return q < 0.35 ? c.hi : q < 0.55 ? mix(c.hi, c.mid, 0.55) : q < 0.78 ? c.mid : q < 0.95 ? mix(c.mid, c.lo, 0.55) : c.lo;
    });
    ring(34, 23.5, 16, 6.4, 0.45, flat(mix(c.mid, c.hi, 0.7)), true);
    seg(17.5, 22.5, 25, 17, 0.55, 0.55, F("ffffff"));
  })));

  function scene(f) {
    const ph = f * TAU / N;
    const w = 0.5 - 0.5 * Math.cos(ph);
    const n = Math.round(w * 4), c = tones[n];
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const rx = 14 + t * 16, ry = 5 + t * 9, cy = 33 + t * 17;
      const col = t < 0.45 ? c.mid : c.ray, th = (t < 0.7 ? 1.7 : 0.9) / ry;
      shape(34 - rx, cy, 34 + rx, cy + ry, (lx, ly, x, y) => {
        const d = Math.hypot((lx - 34) / rx, (ly - cy) / ry);
        if (ly < cy || d > 1 || d < 1 - th) return 0;
        return t > 0.75 && ((x + y) & 1) ? 0 : d > 1 - th * 0.5 ? col : mix(col, c.hi, 0.5);
      });
    }
    put(house);
    put(lamps[n]);
    const put2 = (x, y, col, s) => post.push([Math.round(SX(x) - 1), Math.round(SY(y) - 1), col, s, 0]);
    for (const r of [[10, 39, -1, 1], [19, 42, -0.5, 1], [34, 44, 0, 1], [49, 42, 0.5, 1], [58, 39, 1, 1]]) {
      const len = 3 + w * 2 + ((f / 4 | 0) + r[0]) % 2;
      for (let k = 0; k < len; k += 0.5) put2(r[0] + r[2] * k * 0.8, r[1] + r[3] * k, k < 2 ? c.mid : c.ray, k < len - 1.5 ? 3 : 2);
    }
    const star = (x, y, r) => {
      post.push([Math.round(SX(x)), Math.round(SY(y)), c.ray, Math.round(r * Z), c.hi]);
    };
    star(9, 9, f % 24 < 12 ? 2.2 : 1.2);
    star(59, 8, f % 24 < 12 ? 1.2 : 2.2);
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48;
      star(9 + i * 10, 48 + t * 12, i % 2 ? 1.2 : 0.5);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return led_ceiling_light_hi;
},
function(){
const airbrush_hi = (() => {
  // 細吹きのエアブラシ　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), T = new Uint32Array(S * S);
  let tgt = fb, post = [];
  let SC = 1, VX = 0, VY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function pk(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pk(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pk((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (u + (((b >> 16) & 255) - u) * t) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map(hex), r = new Uint32Array(18);
    for (let i = 0; i < 18; i++) {
      const f = i / 17 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.round((v + (B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47) * 0.065) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 素材の色階調（暗→明）
  const RED = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8");
  const GOLD = ramp("4a2806 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const SKIN = ramp("5e3c34 94685a b98a72 e8b896 ffd9b8 fff4e4");
  const GRAY = ramp("1c1b2e 3b3a52 5d6079 8b91a8 bcc3d4 e4e9f2 ffffff");
  const BLUE = ramp("0c1844 1c3a7a 2558b8 3a86e0 6fc0f5 c4ecff f2fcff");
  const GREEN = ramp("0a2620 1f5a3a 2f8a45 56b84a a6e068 e4f8b0");
  const WOOD = ramp("22100e 4a2418 7a3d22 a8622f d08f4a eeba72 ffe0a8");
  const PURPLE = ramp("220a40 4b2170 7b3fb0 b070e0 dcb8fa");
  const PINK = ramp("4e0c34 8c2456 b8336a ee6a9a ffb0cc ffe6f0");
  const TEAL = ramp("1c3c40 3d7a70 5fa395 93ccb8 c8ecda f4fff8");
  const ORANGE = ramp("4e1806 8a3010 b5481a f07a22 ffaa4a ffdc98");
  const CREAM = ramp("76625e a8928a d4c4b4 f0e4d4 fff4e4 ffffff");

  // 塗り: (明るさ, x, y, lx, ly) => 色
  function M(r, tex, bias, con) {
    const b = bias || 0, k = con === undefined ? 1 : con;
    return (v, x, y, lx, ly) => pick(r, 0.5 + (v - 0.5) * k + b + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function F(h) { const c = hex(h); return () => c; }
  const grit = k => (lx, ly) => (h2(Math.floor(lx * 2.4), Math.floor(ly * 2.4)) - 0.5) * k;
  const mott = (s, k) => (lx, ly) => (vn(lx * s, ly * s) - 0.5) * k;
  const wood = k => (lx, ly) => Math.sin(ly * 4.4 + vn(lx * 0.22, ly * 0.8) * 8) * k + (h2(Math.floor(lx * 1.2), Math.floor(ly * 2.4)) - 0.5) * k;
  const brush = k => (lx, ly) => (vn(lx * 0.18, ly * 2.6) - 0.5) * k;
  const cloth = k => (lx, ly, x, y) => ((x + y) & 3) === 0 ? -k : ((x - y) & 3) === 0 ? k * 0.6 : 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const SX = v => ((v + 0.5 - 34) * SC + 34 + VX) * Z;
  const SY = v => ((v + 0.5 - 34) * SC + 34 + VY) * Z;
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const U = SX(OX + TX + cx * CA - cy * SA), V = SY(OY + TY + cx * SA + cy * CA);
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > g) g = V;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(g) + 1);
    if (xa > xb || ya > yb) return;
    if (tgt === T) { if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb; }
    const inv = 1 / (Z * SC), kx = 34 - (34 + VX) / SC - 0.5 - OX - TX, ky = 34 - (34 + VY) / SC - 0.5 - OY - TY;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) * inv + ky;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && !tgt[i]) continue;
        const dx = (x + 0.5) * inv + kx;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (c) tgt[i] = c;
      }
    }
  }
  function lit(nx, ny, nz) { return 0.2 + 0.75 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : P(lit(nx, ny, Math.sqrt(1 - d)), x, y, lx, ly);
    }, over);
  }
  // 平らな円盤
  function disc(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : P(0.56 - 0.14 * nx - 0.2 * ny, x, y, lx, ly);
    }, over);
  }
  function ring(cx, cy, rx, ry, w, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry, e = ax * ax + ay * ay;
      if (e > 1) return 0;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return 0;
      const r = Math.sqrt(e), s = Math.max(-1, Math.min(1, (r - (1 - w / rx / 2)) / (w / rx / 2)));
      return P(lit(ax / r * s, ay / r * s, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, P, over) {
    const R = Math.max(r0, r1) + 0.5, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = Math.sqrt(d2) / r, side = (ly - y0) * ax - (lx - x0) * ay >= 0 ? s : -s;
      return P(lit(-ay / len * side, ax / len * side, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  function line(p, r, P, over) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, P, over); }
  function poly(p, P, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    const w = e - a || 1, h = g - b || 1;
    shape(a, b, e, g, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? P(0.57 - 0.22 * ((lx - a) / w - 0.5) - 0.3 * ((ly - b) / h - 0.5), x, y, lx, ly) : 0;
    }, over);
  }
  function rrect(x0, y0, w, h, r, P, over) {
    const a = x0 - 0.5, b = y0 - 0.5, cx = a + w / 2, cy = b + h / 2;
    shape(a, b, a + w, b + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      if (qx > r || qy > r || (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r)) return 0;
      return P(0.57 - 0.2 * ((lx - cx) / w) - 0.34 * ((ly - cy) / h), x, y, lx, ly);
    }, over);
  }
  const dark = c => pk(14 + (c & 255) * 0.26 | 0, 8 + ((c >> 8) & 255) * 0.2 | 0, 26 + ((c >> 16) & 255) * 0.27 | 0);
  const HI = hex("fff6d8"), LO = hex("2a0e38");
  // 部品を重ねる（境目の輪郭と縁の立体感をつける）
  function part(fn, flat) {
    const prev = tgt;
    tgt = T; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    tgt = prev;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (T[i]) {
          let c = T[i];
          if (!flat) {
            if (!T[i - S - 1] || !T[i - 2 * S - 1]) c = mix(c, HI, 0.3);
            else if (!T[i + S + 1] || !T[i + 2 * S + 2]) c = mix(c, LO, 0.34);
          }
          prev[i] = c;
        } else if (prev[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) prev[i] = dark(prev[i]);
      }
    }
    for (let y = by0; y <= by1; y++) T.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部品はあらかじめ描いておく
  function bake(fn) {
    const b = new Uint32Array(S * S), prev = tgt;
    tgt = b;
    fn();
    tgt = prev;
    xf(0);
    const idx = [], halo = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) {
        idx.push(i);
        const x = i % S, y = (i / S) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) halo.push(i);
    }
    return { b, idx: Int32Array.from(idx), halo: Int32Array.from(halo), box: [x0, y0, x1, y1] };
  }
  // 平行移動して重ねる（tx,ty は設計座標）
  function put(L, tx, ty, mask, maxY) {
    const ox = Math.round((tx || 0) * SC * Z), oy = Math.round((ty || 0) * SC * Z), off = oy * S + ox;
    const lim = maxY === undefined ? S * S : Math.round(SY(maxY)) * S;
    for (let k = 0; k < L.halo.length; k++) {
      const j = L.halo[k] + off;
      if (j < lim && fb[j] && (!mask || mask[j])) fb[j] = dark(fb[j]);
    }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + off, x = (i % S) + ox;
      if (x > 0 && x < S - 1 && j < lim && j >= 0 && (!mask || mask[j])) fb[j] = L.b[i];
    }
  }
  // (cx,cy) を中心に回して移動して重ねる
  function rot(L, a, cx, cy, tx, ty) {
    const px = SX(cx), py = SY(cy), mx = (tx || 0) * SC * Z, my = (ty || 0) * SC * Z;
    const c = Math.cos(a), s = Math.sin(a), bb = L.box;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + mx + u * c - v * s, Y = py + my + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1);
    x1 = Math.min(S - 2, Math.ceil(x1) + 1); y1 = Math.min(S - 2, Math.ceil(y1) + 1);
    const at = (x, y) => {
      const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
      const sx = Math.floor(px + dx * c + dy * s), sy = Math.floor(py - dx * s + dy * c);
      return sx < 0 || sy < 0 || sx >= S || sy >= S ? 0 : L.b[sy * S + sx];
    };
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, col = at(x, y);
        if (col) fb[i] = col;
        else if (fb[i] && (at(x + 1, y) || at(x, y + 1) || at(x - 1, y) || at(x, y - 1))) fb[i] = dark(fb[i]);
      }
    }
  }
  // 輪郭の後に載せる粒と光
  function glint(x, y, h, w) { post.push([Math.round(SX(x) - (w || 2) / 2), Math.round(SY(y) - (w || 2) / 2), hex(h), w || 2, 0]); }
  function spark(x, y, r, h, h2c) { post.push([Math.round(SX(x)), Math.round(SY(y)), hex(h), Math.round(r * Z * SC), hex(h2c || "ffffff")]); }
  function px(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) out[i] = fb[i];
        else {
          const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
          if (n) out[i] = dark(n);
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (!q[4]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) px(x + i, y + j, q[2]);
        continue;
      }
      px(x, y, q[4]);
      for (let k = 1; k <= q[3]; k++) {
        const c = k <= q[3] / 2 ? q[4] : q[2];
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x - 1, y - 1, q[2]); px(x + 1, y - 1, q[2]); px(x - 1, y + 1, q[2]); px(x + 1, y + 1, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  SC = 0.86; VX = 2;
  const chrome = bias => (v, x, y, lx, ly) => pick(GRAY, 0.5 + (v - 0.5) * 1.5 + bias + (vn(lx * 0.2, ly * 2.8) - 0.5) * 0.09, x, y);
  const rear = bake(() => {
    part(() => {
      const p = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        p.push([44 + Math.sin(t * 3.4) * 14 + t * 2, 40 + t * 22]);
      }
      line(p, 2.2, (v, x, y, lx, ly) => pick(GRAY, v * 0.5 - 0.06 + (((lx + ly) * 1.1) % 1 < 0.3 ? 0.12 : 0), x, y));
      line(p.map(q => [q[0] - 0.7, q[1] - 0.7]), 0.35, M(GRAY, null, 0.06), true);
    });
    part(() => {
      seg(37, 36, 42, 50, 3.6, 3.2, chrome(0.02));
      seg(40, 45, 41, 48, 4, 4, (v, x, y, lx, ly) => pick(GRAY, v + ((ly * 1.1) % 1 < 0.45 ? -0.18 : 0.16), x, y));
    });
  });
  const trigger = bake(() => part(() => {
    seg(34, 36, 33, 44, 1.5, 1.5, M(GOLD, null, -0.1));
    ell(33, 45, 2.7, 2.1, M(GOLD, null, 0.06));
    for (let i = -1; i <= 1; i++) seg(31.6, 45 + i, 34.4, 45 + i, 0.25, 0.25, M(GOLD, null, -0.24), true);
  }));
  const front = bake(() => {
    part(() => {
      rrect(21, 27, 35, 11, 4, chrome(0.06));
      seg(24, 29.4, 52, 29.4, 0.55, 0.55, F("ffffff"), true);
      for (const x of [43, 46, 49]) { seg(x, 27.5, x, 37, 0.45, 0.45, M(GRAY, null, -0.14), true); seg(x + 0.8, 27.5, x + 0.8, 37, 0.3, 0.3, M(GRAY, null, 0.3), true); }
      disc(25, 33.5, 1.1, 1.1, M(GRAY, null, -0.16), true);
    });
    part(() => {
      poly([[22, 28], [14, 31], [14, 34], [22, 37]], (v, x, y, lx, ly) => pick(GRAY, ly < 30 ? 0.78 : ly < 32 ? 0.94 : ly < 34.4 ? 0.6 : 0.36, x, y));
      seg(10, 32.5, 15, 32.5, 1.3, 1.8, chrome(-0.04));
    });
    part(() => {
      seg(55, 32, 61, 32, 4, 4, M(GOLD, brush(0.12), 0, 1.4));
      for (let x = 56.5; x < 61; x += 1.5) seg(x, 28.6, x, 35.4, 0.3, 0.3, M(GOLD, null, -0.24), true);
    });
    part(() => rrect(26, 24, 10, 5, 1, chrome(-0.06)));
    part(() => {
      poly([[21, 9], [41, 9], [39, 19], [35, 24], [27, 24], [23, 19]], (v, x, y, lx, ly) => {
        const u = (lx - 31) / (10 - (ly - 9) * 0.3);
        let t = 0.62 - u * 0.32;
        if (u > -0.62 && u < -0.34) t = 1;
        if (u > 0.55 && u < 0.75) t += 0.2;
        return pick(GRAY, t + (vn(lx * 0.2, ly * 2.8) - 0.5) * 0.08, x, y);
      });
      seg(24.5, 19.5, 37.5, 19.5, 0.3, 0.3, M(GRAY, null, -0.06), true);
    });
    part(() => {
      disc(31, 10, 10.5, 4, chrome(0.22));
      disc(31, 10, 8.6, 2.9, M(PINK, null, -0.06));
    });
  });
  const cols = ["ee6a9a", "ffcb3d", "6fc0f5", "b070e0", "a6e068", "f07a22"];
  const ramps = [PINK, GOLD, BLUE, PURPLE, GREEN, ORANGE];
  const drops = bake(() => {
    for (let i = 0; i < 6; i++) part(() => {
      const x = 9 + i * 4 - (i % 2), y = 54 + (i % 3) * 3;
      ell(x, y, 1.7 + (i % 2), 1.35, M(ramps[i], null, 0.06));
      disc(x - 0.6, y - 0.5, 0.35, 0.35, F("ffffff"));
    });
  });

  function scene(f) {
    const pull = f < 6 ? 0 : f < 10 ? (f - 5) / 4 : f < 40 ? 1 : f < 44 ? (44 - f) / 4 : 0;
    const spraying = f >= 8 && f < 42;
    put(rear);
    put(trigger, pull * 3, 0);
    put(front);
    const s = Math.sin(f * TAU / 16) * 2;
    seg(26 + s, 10, 32 + s, 9.4, 0.6, 0.6, M(PINK, null, 0.28), true);
    if (spraying) {
      const grow = Math.min(1, (f - 7) / 7), fade = f > 36 ? (f - 36) / 6 : 0;
      for (let i = 0; i < 150; i++) {
        const t = (i * 0.137 + f / 12) % 1;
        if (t > grow || t < fade) continue;
        const a = ((i * 0.618) % 1 - 0.5) * 1.5;
        const d = 2 + t * 9;
        const x = 9 - Math.cos(a) * d * 1.1, y = 32.5 + Math.sin(a) * d * 2;
        glint(x, y, cols[i % cols.length], i % 3 === 0 ? 4 : i % 3 === 1 ? 3 : 2);
      }
      glint(8, 32.5, "ffffff", 4); glint(7, 32, "ffb0cc", 3); glint(7, 33, "ee6a9a", 3);
    }
    if (f % 24 < 6) spark(48, 26, 2.2, "c4ecff");
    put(drops);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return airbrush_hi;
},
function(){
const rail_buffer_stop_hi = (() => {
  // 線路終端の緩衝車止め　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), T = new Uint32Array(S * S);
  let tgt = fb, post = [];
  let SC = 1, VX = 0, VY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function pk(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pk(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pk((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (u + (((b >> 16) & 255) - u) * t) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map(hex), r = new Uint32Array(18);
    for (let i = 0; i < 18; i++) {
      const f = i / 17 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.round((v + (B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47) * 0.065) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 素材の色階調（暗→明）
  const RED = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8");
  const GOLD = ramp("4a2806 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const SKIN = ramp("5e3c34 94685a b98a72 e8b896 ffd9b8 fff4e4");
  const GRAY = ramp("1c1b2e 3b3a52 5d6079 8b91a8 bcc3d4 e4e9f2 ffffff");
  const BLUE = ramp("0c1844 1c3a7a 2558b8 3a86e0 6fc0f5 c4ecff f2fcff");
  const GREEN = ramp("0a2620 1f5a3a 2f8a45 56b84a a6e068 e4f8b0");
  const WOOD = ramp("22100e 4a2418 7a3d22 a8622f d08f4a eeba72 ffe0a8");
  const PURPLE = ramp("220a40 4b2170 7b3fb0 b070e0 dcb8fa");
  const PINK = ramp("4e0c34 8c2456 b8336a ee6a9a ffb0cc ffe6f0");
  const TEAL = ramp("1c3c40 3d7a70 5fa395 93ccb8 c8ecda f4fff8");
  const ORANGE = ramp("4e1806 8a3010 b5481a f07a22 ffaa4a ffdc98");
  const CREAM = ramp("76625e a8928a d4c4b4 f0e4d4 fff4e4 ffffff");

  // 塗り: (明るさ, x, y, lx, ly) => 色
  function M(r, tex, bias, con) {
    const b = bias || 0, k = con === undefined ? 1 : con;
    return (v, x, y, lx, ly) => pick(r, 0.5 + (v - 0.5) * k + b + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function F(h) { const c = hex(h); return () => c; }
  const grit = k => (lx, ly) => (h2(Math.floor(lx * 2.4), Math.floor(ly * 2.4)) - 0.5) * k;
  const mott = (s, k) => (lx, ly) => (vn(lx * s, ly * s) - 0.5) * k;
  const wood = k => (lx, ly) => Math.sin(ly * 4.4 + vn(lx * 0.22, ly * 0.8) * 8) * k + (h2(Math.floor(lx * 1.2), Math.floor(ly * 2.4)) - 0.5) * k;
  const brush = k => (lx, ly) => (vn(lx * 0.18, ly * 2.6) - 0.5) * k;
  const cloth = k => (lx, ly, x, y) => ((x + y) & 3) === 0 ? -k : ((x - y) & 3) === 0 ? k * 0.6 : 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const SX = v => ((v + 0.5 - 34) * SC + 34 + VX) * Z;
  const SY = v => ((v + 0.5 - 34) * SC + 34 + VY) * Z;
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const U = SX(OX + TX + cx * CA - cy * SA), V = SY(OY + TY + cx * SA + cy * CA);
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > g) g = V;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(g) + 1);
    if (xa > xb || ya > yb) return;
    if (tgt === T) { if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb; }
    const inv = 1 / (Z * SC), kx = 34 - (34 + VX) / SC - 0.5 - OX - TX, ky = 34 - (34 + VY) / SC - 0.5 - OY - TY;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) * inv + ky;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && !tgt[i]) continue;
        const dx = (x + 0.5) * inv + kx;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (c) tgt[i] = c;
      }
    }
  }
  function lit(nx, ny, nz) { return 0.2 + 0.75 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : P(lit(nx, ny, Math.sqrt(1 - d)), x, y, lx, ly);
    }, over);
  }
  // 平らな円盤
  function disc(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : P(0.56 - 0.14 * nx - 0.2 * ny, x, y, lx, ly);
    }, over);
  }
  function ring(cx, cy, rx, ry, w, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry, e = ax * ax + ay * ay;
      if (e > 1) return 0;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return 0;
      const r = Math.sqrt(e), s = Math.max(-1, Math.min(1, (r - (1 - w / rx / 2)) / (w / rx / 2)));
      return P(lit(ax / r * s, ay / r * s, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, P, over) {
    const R = Math.max(r0, r1) + 0.5, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = Math.sqrt(d2) / r, side = (ly - y0) * ax - (lx - x0) * ay >= 0 ? s : -s;
      return P(lit(-ay / len * side, ax / len * side, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  function line(p, r, P, over) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, P, over); }
  function poly(p, P, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    const w = e - a || 1, h = g - b || 1;
    shape(a, b, e, g, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? P(0.57 - 0.22 * ((lx - a) / w - 0.5) - 0.3 * ((ly - b) / h - 0.5), x, y, lx, ly) : 0;
    }, over);
  }
  function rrect(x0, y0, w, h, r, P, over) {
    const a = x0 - 0.5, b = y0 - 0.5, cx = a + w / 2, cy = b + h / 2;
    shape(a, b, a + w, b + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      if (qx > r || qy > r || (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r)) return 0;
      return P(0.57 - 0.2 * ((lx - cx) / w) - 0.34 * ((ly - cy) / h), x, y, lx, ly);
    }, over);
  }
  const dark = c => pk(14 + (c & 255) * 0.26 | 0, 8 + ((c >> 8) & 255) * 0.2 | 0, 26 + ((c >> 16) & 255) * 0.27 | 0);
  const HI = hex("fff6d8"), LO = hex("2a0e38");
  // 部品を重ねる（境目の輪郭と縁の立体感をつける）
  function part(fn, flat) {
    const prev = tgt;
    tgt = T; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    tgt = prev;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (T[i]) {
          let c = T[i];
          if (!flat) {
            if (!T[i - S - 1] || !T[i - 2 * S - 1]) c = mix(c, HI, 0.3);
            else if (!T[i + S + 1] || !T[i + 2 * S + 2]) c = mix(c, LO, 0.34);
          }
          prev[i] = c;
        } else if (prev[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) prev[i] = dark(prev[i]);
      }
    }
    for (let y = by0; y <= by1; y++) T.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部品はあらかじめ描いておく
  function bake(fn) {
    const b = new Uint32Array(S * S), prev = tgt;
    tgt = b;
    fn();
    tgt = prev;
    xf(0);
    const idx = [], halo = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) {
        idx.push(i);
        const x = i % S, y = (i / S) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) halo.push(i);
    }
    return { b, idx: Int32Array.from(idx), halo: Int32Array.from(halo), box: [x0, y0, x1, y1] };
  }
  // 平行移動して重ねる（tx,ty は設計座標）
  function put(L, tx, ty, mask, maxY) {
    const ox = Math.round((tx || 0) * SC * Z), oy = Math.round((ty || 0) * SC * Z), off = oy * S + ox;
    const lim = maxY === undefined ? S * S : Math.round(SY(maxY)) * S;
    for (let k = 0; k < L.halo.length; k++) {
      const j = L.halo[k] + off;
      if (j < lim && fb[j] && (!mask || mask[j])) fb[j] = dark(fb[j]);
    }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + off, x = (i % S) + ox;
      if (x > 0 && x < S - 1 && j < lim && j >= 0 && (!mask || mask[j])) fb[j] = L.b[i];
    }
  }
  // (cx,cy) を中心に回して移動して重ねる
  function rot(L, a, cx, cy, tx, ty) {
    const px = SX(cx), py = SY(cy), mx = (tx || 0) * SC * Z, my = (ty || 0) * SC * Z;
    const c = Math.cos(a), s = Math.sin(a), bb = L.box;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + mx + u * c - v * s, Y = py + my + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1);
    x1 = Math.min(S - 2, Math.ceil(x1) + 1); y1 = Math.min(S - 2, Math.ceil(y1) + 1);
    const at = (x, y) => {
      const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
      const sx = Math.floor(px + dx * c + dy * s), sy = Math.floor(py - dx * s + dy * c);
      return sx < 0 || sy < 0 || sx >= S || sy >= S ? 0 : L.b[sy * S + sx];
    };
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, col = at(x, y);
        if (col) fb[i] = col;
        else if (fb[i] && (at(x + 1, y) || at(x, y + 1) || at(x - 1, y) || at(x, y - 1))) fb[i] = dark(fb[i]);
      }
    }
  }
  // 輪郭の後に載せる粒と光
  function glint(x, y, h, w) { post.push([Math.round(SX(x) - (w || 2) / 2), Math.round(SY(y) - (w || 2) / 2), hex(h), w || 2, 0]); }
  function spark(x, y, r, h, h2c) { post.push([Math.round(SX(x)), Math.round(SY(y)), hex(h), Math.round(r * Z * SC), hex(h2c || "ffffff")]); }
  function px(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) out[i] = fb[i];
        else {
          const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
          if (n) out[i] = dark(n);
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (!q[4]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) px(x + i, y + j, q[2]);
        continue;
      }
      px(x, y, q[4]);
      for (let k = 1; k <= q[3]; k++) {
        const c = k <= q[3] / 2 ? q[4] : q[2];
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x - 1, y - 1, q[2]); px(x + 1, y - 1, q[2]); px(x - 1, y + 1, q[2]); px(x + 1, y + 1, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  SC = 0.94;
  const steel = (r, bias) => M(r, mott(1.1, 0.12), bias, 1.2);
  const rail = y => part(() => {
    rrect(3, y, 60, 2, 0.5, M(GRAY, brush(0.1), 0.32, 0.5));
    rrect(3, y + 2, 60, 2, 0, M(GRAY, mott(0.7, 0.16), 0.02, 0.4));
    rrect(3, y + 4, 60, 1.2, 0, M(GRAY, null, -0.16, 0.4));
  });
  const track = bake(() => {
    part(() => {
      for (let i = 0; i < 6; i++) {
        const x = 7 + i * 10;
        poly([[x, 51], [x + 5, 51], [x + 1, 63], [x - 4, 63]], (v, x2, y2, lx, ly) => pick(WOOD, (ly < 53 ? 0.6 : 0.34) + wood(0.1)(lx + ly * 0.35, lx * 0.5), x2, y2));
      }
    });
    rail(48);
    part(() => {
      seg(50, 18, 61, 48, 2.2, 2.2, steel(RED, -0.16));
      seg(44, 34, 58, 48, 1.6, 1.6, steel(RED, -0.26));
    });
    part(() => {
      seg(48, 17, 48, 50, 3, 3, steel(RED, -0.08));
      seg(41, 23, 41, 56, 3, 3, steel(RED, 0.04));
      for (let y = 27; y < 55; y += 7) { ell(41, y, 1, 1, M(GRAY, null, 0.16)); if (y < 50) ell(48, y - 2, 0.9, 0.9, M(GRAY, null, 0.06)); }
    });
    rail(56);
    part(() => {
      poly([[37, 24], [47, 16], [54, 16], [54, 24], [45, 33], [37, 33]], steel(RED, -0.04));
      poly([[37, 24], [47, 16], [54, 16], [45, 24]], steel(RED, 0.18));
      poly([[45, 24], [54, 16], [54, 24], [45, 33]], steel(RED, -0.2));
      rrect(38, 25, 7, 8, 0.5, steel(RED, 0.04));
      for (const p of [[39.6, 26.6], [43.4, 26.6], [39.6, 31.4], [43.4, 31.4]]) ell(p[0], p[1], 1, 1, M(GOLD, null, 0.14));
    });
  });
  function buffer(bx, by, push) {
    part(() => {
      const x0 = bx + push, x1 = 39 + (by < 27 ? 6 : 0);
      seg(x0, by, x1, by, 2, 2, M(GRAY, null, -0.2));
      for (let i = 0; i < 6; i++) {
        const x = x0 + 2 + (x1 - x0 - 3) * (i + 0.5) / 6;
        seg(x + 1.1, by - 4.2, x - 1.1, by + 4.2, 0.85, 0.85, M(GRAY, null, 0.12, 1.4));
      }
    });
    part(() => {
      ell(bx + push + 2, by, 4.5, 8.5, M(GRAY, null, -0.18));
      ell(bx + push, by, 4.6, 8.6, M(GRAY, null, 0.04));
      ell(bx + push - 0.5, by, 3.2, 6.6, M(GRAY, brush(0.12), 0.18));
      ring(bx + push - 0.5, by, 2.4, 5, 0.6, M(GRAY, null, -0.04));
      ell(bx + push - 1, by - 1, 1.2, 2.3, M(GRAY, null, 0.36));
      disc(bx + push - 0.4, by + 4, 0.5, 0.7, F("3b3a52"));
    });
  }
  const lamps = [true, false].map(on => bake(() => part(() => {
    rrect(48, 10, 4, 7, 0.5, M(GRAY, null, -0.16));
    rrect(44, 4, 12, 9, 4, M(RED, null, on ? 0.06 : -0.3));
    ell(49.6, 7.6, 3.4, 2.7, on ? M(ORANGE, null, 0.24) : M(RED, null, -0.14));
    disc(47.4, 6.2, 0.8, 0.8, F(on ? "ffffff" : "d02432"));
    rrect(44, 13, 12, 2, 0.6, M(GRAY, null, -0.24));
  })));

  function scene(f) {
    const hit = f < 14 ? 0 : f < 19 ? (f - 13) / 5 : f < 24 ? 1 : f < 34 ? 1 - (f - 23) / 10 : f < 40 ? -0.2 * Math.sin((f - 34) / 6 * Math.PI) : 0;
    const push = hit * 6;
    const lamp = f % 16 < 8;
    put(track);
    buffer(21, 19, push);
    buffer(15, 34, push);
    put(lamps[lamp ? 0 : 1]);
    if (lamp) {
      for (const p of [[42, 6, -1, 0], [58.5, 6, 1, 0], [43, 2.6, -1, -1], [57, 2.6, 1, -1], [42, 11, -1, 1], [58.5, 11, 1, 1]]) {
        for (let k = 0; k < 4; k++) glint(p[0] + p[2] * k * 0.45, p[1] + p[3] * k * 0.3, k < 2 ? "ff7a62" : "ec3d3c", k < 2 ? 3 : 2);
      }
    }
    if (f >= 18 && f < 26) {
      spark(9, 22, f < 22 ? 2.4 : 1.2, "ffcb3d", "fff09a");
      spark(7, 44, f < 22 ? 1.2 : 2.4, "ffcb3d", "fff09a");
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return rail_buffer_stop_hi;
},
function(){
const sunakake_baba_hi = (() => {
  // 砂かけばばあ　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), T = new Uint32Array(S * S);
  let tgt = fb, post = [];
  let SC = 1, VX = 0, VY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function pk(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pk(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pk((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (u + (((b >> 16) & 255) - u) * t) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map(hex), r = new Uint32Array(18);
    for (let i = 0; i < 18; i++) {
      const f = i / 17 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.round((v + (B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47) * 0.065) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 素材の色階調（暗→明）
  const RED = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8");
  const GOLD = ramp("4a2806 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const SKIN = ramp("5e3c34 94685a b98a72 e8b896 ffd9b8 fff4e4");
  const GRAY = ramp("1c1b2e 3b3a52 5d6079 8b91a8 bcc3d4 e4e9f2 ffffff");
  const BLUE = ramp("0c1844 1c3a7a 2558b8 3a86e0 6fc0f5 c4ecff f2fcff");
  const GREEN = ramp("0a2620 1f5a3a 2f8a45 56b84a a6e068 e4f8b0");
  const WOOD = ramp("22100e 4a2418 7a3d22 a8622f d08f4a eeba72 ffe0a8");
  const PURPLE = ramp("220a40 4b2170 7b3fb0 b070e0 dcb8fa");
  const PINK = ramp("4e0c34 8c2456 b8336a ee6a9a ffb0cc ffe6f0");
  const TEAL = ramp("1c3c40 3d7a70 5fa395 93ccb8 c8ecda f4fff8");
  const ORANGE = ramp("4e1806 8a3010 b5481a f07a22 ffaa4a ffdc98");
  const CREAM = ramp("76625e a8928a d4c4b4 f0e4d4 fff4e4 ffffff");

  // 塗り: (明るさ, x, y, lx, ly) => 色
  function M(r, tex, bias, con) {
    const b = bias || 0, k = con === undefined ? 1 : con;
    return (v, x, y, lx, ly) => pick(r, 0.5 + (v - 0.5) * k + b + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function F(h) { const c = hex(h); return () => c; }
  const grit = k => (lx, ly) => (h2(Math.floor(lx * 2.4), Math.floor(ly * 2.4)) - 0.5) * k;
  const mott = (s, k) => (lx, ly) => (vn(lx * s, ly * s) - 0.5) * k;
  const wood = k => (lx, ly) => Math.sin(ly * 4.4 + vn(lx * 0.22, ly * 0.8) * 8) * k + (h2(Math.floor(lx * 1.2), Math.floor(ly * 2.4)) - 0.5) * k;
  const brush = k => (lx, ly) => (vn(lx * 0.18, ly * 2.6) - 0.5) * k;
  const cloth = k => (lx, ly, x, y) => ((x + y) & 3) === 0 ? -k : ((x - y) & 3) === 0 ? k * 0.6 : 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const SX = v => ((v + 0.5 - 34) * SC + 34 + VX) * Z;
  const SY = v => ((v + 0.5 - 34) * SC + 34 + VY) * Z;
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const U = SX(OX + TX + cx * CA - cy * SA), V = SY(OY + TY + cx * SA + cy * CA);
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > g) g = V;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(g) + 1);
    if (xa > xb || ya > yb) return;
    if (tgt === T) { if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb; }
    const inv = 1 / (Z * SC), kx = 34 - (34 + VX) / SC - 0.5 - OX - TX, ky = 34 - (34 + VY) / SC - 0.5 - OY - TY;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) * inv + ky;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && !tgt[i]) continue;
        const dx = (x + 0.5) * inv + kx;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (c) tgt[i] = c;
      }
    }
  }
  function lit(nx, ny, nz) { return 0.2 + 0.75 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : P(lit(nx, ny, Math.sqrt(1 - d)), x, y, lx, ly);
    }, over);
  }
  // 平らな円盤
  function disc(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : P(0.56 - 0.14 * nx - 0.2 * ny, x, y, lx, ly);
    }, over);
  }
  function ring(cx, cy, rx, ry, w, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry, e = ax * ax + ay * ay;
      if (e > 1) return 0;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return 0;
      const r = Math.sqrt(e), s = Math.max(-1, Math.min(1, (r - (1 - w / rx / 2)) / (w / rx / 2)));
      return P(lit(ax / r * s, ay / r * s, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, P, over) {
    const R = Math.max(r0, r1) + 0.5, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = Math.sqrt(d2) / r, side = (ly - y0) * ax - (lx - x0) * ay >= 0 ? s : -s;
      return P(lit(-ay / len * side, ax / len * side, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  function line(p, r, P, over) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, P, over); }
  function poly(p, P, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    const w = e - a || 1, h = g - b || 1;
    shape(a, b, e, g, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? P(0.57 - 0.22 * ((lx - a) / w - 0.5) - 0.3 * ((ly - b) / h - 0.5), x, y, lx, ly) : 0;
    }, over);
  }
  function rrect(x0, y0, w, h, r, P, over) {
    const a = x0 - 0.5, b = y0 - 0.5, cx = a + w / 2, cy = b + h / 2;
    shape(a, b, a + w, b + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      if (qx > r || qy > r || (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r)) return 0;
      return P(0.57 - 0.2 * ((lx - cx) / w) - 0.34 * ((ly - cy) / h), x, y, lx, ly);
    }, over);
  }
  const dark = c => pk(14 + (c & 255) * 0.26 | 0, 8 + ((c >> 8) & 255) * 0.2 | 0, 26 + ((c >> 16) & 255) * 0.27 | 0);
  const HI = hex("fff6d8"), LO = hex("2a0e38");
  // 部品を重ねる（境目の輪郭と縁の立体感をつける）
  function part(fn, flat) {
    const prev = tgt;
    tgt = T; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    tgt = prev;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (T[i]) {
          let c = T[i];
          if (!flat) {
            if (!T[i - S - 1] || !T[i - 2 * S - 1]) c = mix(c, HI, 0.3);
            else if (!T[i + S + 1] || !T[i + 2 * S + 2]) c = mix(c, LO, 0.34);
          }
          prev[i] = c;
        } else if (prev[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) prev[i] = dark(prev[i]);
      }
    }
    for (let y = by0; y <= by1; y++) T.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部品はあらかじめ描いておく
  function bake(fn) {
    const b = new Uint32Array(S * S), prev = tgt;
    tgt = b;
    fn();
    tgt = prev;
    xf(0);
    const idx = [], halo = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) {
        idx.push(i);
        const x = i % S, y = (i / S) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) halo.push(i);
    }
    return { b, idx: Int32Array.from(idx), halo: Int32Array.from(halo), box: [x0, y0, x1, y1] };
  }
  // 平行移動して重ねる（tx,ty は設計座標）
  function put(L, tx, ty, mask, maxY) {
    const ox = Math.round((tx || 0) * SC * Z), oy = Math.round((ty || 0) * SC * Z), off = oy * S + ox;
    const lim = maxY === undefined ? S * S : Math.round(SY(maxY)) * S;
    for (let k = 0; k < L.halo.length; k++) {
      const j = L.halo[k] + off;
      if (j < lim && fb[j] && (!mask || mask[j])) fb[j] = dark(fb[j]);
    }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + off, x = (i % S) + ox;
      if (x > 0 && x < S - 1 && j < lim && j >= 0 && (!mask || mask[j])) fb[j] = L.b[i];
    }
  }
  // (cx,cy) を中心に回して移動して重ねる
  function rot(L, a, cx, cy, tx, ty) {
    const px = SX(cx), py = SY(cy), mx = (tx || 0) * SC * Z, my = (ty || 0) * SC * Z;
    const c = Math.cos(a), s = Math.sin(a), bb = L.box;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + mx + u * c - v * s, Y = py + my + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1);
    x1 = Math.min(S - 2, Math.ceil(x1) + 1); y1 = Math.min(S - 2, Math.ceil(y1) + 1);
    const at = (x, y) => {
      const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
      const sx = Math.floor(px + dx * c + dy * s), sy = Math.floor(py - dx * s + dy * c);
      return sx < 0 || sy < 0 || sx >= S || sy >= S ? 0 : L.b[sy * S + sx];
    };
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, col = at(x, y);
        if (col) fb[i] = col;
        else if (fb[i] && (at(x + 1, y) || at(x, y + 1) || at(x - 1, y) || at(x, y - 1))) fb[i] = dark(fb[i]);
      }
    }
  }
  // 輪郭の後に載せる粒と光
  function glint(x, y, h, w) { post.push([Math.round(SX(x) - (w || 2) / 2), Math.round(SY(y) - (w || 2) / 2), hex(h), w || 2, 0]); }
  function spark(x, y, r, h, h2c) { post.push([Math.round(SX(x)), Math.round(SY(y)), hex(h), Math.round(r * Z * SC), hex(h2c || "ffffff")]); }
  function px(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) out[i] = fb[i];
        else {
          const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
          if (n) out[i] = dark(n);
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (!q[4]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) px(x + i, y + j, q[2]);
        continue;
      }
      px(x, y, q[4]);
      for (let k = 1; k <= q[3]; k++) {
        const c = k <= q[3] / 2 ? q[4] : q[2];
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x - 1, y - 1, q[2]); px(x + 1, y - 1, q[2]); px(x - 1, y + 1, q[2]); px(x + 1, y + 1, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  SC = 0.95;
  // 白髪の毛筋
  const hair = (v, x, y, lx, ly) => {
    const s = vn(lx * 0.35 + ly * 0.2, (lx * 0.55 - ly * 0.9) * 2.1);
    return pick(GRAY, v * 0.4 + 0.52 + (s - 0.5) * 0.62, x, y);
  };
  const kimono = (v, x, y, lx, ly) => {
    const check = (Math.floor(lx / 6) + Math.floor(ly / 6)) & 1;
    let t = 0.46 + (check ? 0.12 : -0.06) - (lx > 36 ? 0.14 : 0) + (lx < 18 ? 0.1 : 0) + cloth(0.07)(lx, ly, x, y);
    t += Math.sin(lx * 0.55 + Math.sin(ly * 0.12) * 2) * 0.07;
    return pick(PURPLE, t, x, y);
  };
  const robe = bake(() => {
    part(() => {
      poly([[18, 34], [36, 33], [43, 46], [46, 63], [9, 63], [12, 46]], kimono);
      for (const p of [[17, 55], [27, 58], [37, 52], [15, 61], [40, 61], [33, 42]]) {
        for (let i = 0; i < 5; i++) {
          const a = i * TAU / 5 - 1.57;
          disc(p[0] + Math.cos(a) * 1.3, p[1] + Math.sin(a) * 1.3, 0.85, 0.85, M(PINK, null, 0.08), true);
        }
        disc(p[0], p[1], 0.6, 0.6, F("fff09a"), true);
      }
    });
    part(() => {
      poly([[20, 34], [27, 46], [34, 34], [31, 34], [27, 41], [23, 34]], M(CREAM, null, 0.14));
      rrect(13, 46, 30, 6, 1, M(GOLD, (lx, ly) => ((lx + Math.abs(ly - 49)) % 4 < 1.1 ? 0.2 : -0.04), -0.06));
      seg(14, 49, 42, 49, 0.35, 0.35, M(RED, null, 0.02), true);
    });
  });
  const face = bake(() => {
    part(() => ell(28, 24, 11, 11.5, M(SKIN, mott(0.9, 0.09), 0.02)));
    part(() => {
      seg(18, 17, 25, 13, 4, 3, hair);
      seg(25, 13, 38, 16, 3.5, 2, hair);
      ell(21, 10, 5.5, 4.5, hair);
      seg(17, 13, 26, 9, 0.7, 0.7, M(GOLD, null, 0));
      disc(26.4, 8.8, 1, 1, M(RED, null, 0.06));
    });
    seg(23.5, 19.6, 29, 22, 0.9, 0.7, M(GRAY, null, 0.14));
    seg(39.5, 19.6, 34, 22, 0.9, 0.7, M(GRAY, null, 0.14));
    for (const ex of [27.5, 35.5]) {
      ell(ex, 24, 2.2, 1.9, M(GOLD, null, 0.3));
      disc(ex + 0.4, 24, 0.9, 1.1, F("251728"));
      disc(ex, 23.4, 0.35, 0.35, F("ffffff"));
      seg(ex - 2.4, 22.3, ex + 2.2, 22.9, 0.35, 0.35, M(SKIN, null, -0.3), true);
    }
    seg(31, 24, 33, 28, 1.1, 1.6, M(SKIN, null, -0.02));
    disc(33.6, 28.6, 0.5, 0.4, F("94685a"));
    poly([[26, 30.4], [36, 30.4], [33, 34.4], [28, 34.4]], M(RED, null, -0.3));
    disc(31, 33.3, 1.6, 0.9, M(PINK, null, -0.1), true);
    rrect(28, 30.5, 2, 2, 0.3, F("fff4e4"));
    rrect(34, 30.5, 1.2, 1.4, 0.2, F("fff4e4"));
    for (const w of [[22.5, 27.5, 24.5, 29.5], [24, 32, 26, 33], [38.5, 27.5, 37, 29], [27, 15.6, 33, 16.4], [28, 17.8, 32, 18.3]]) {
      seg(w[0], w[1], w[2], w[3], 0.3, 0.3, M(SKIN, null, -0.2), true);
    }
  });
  const jar = bake(() => {
    part(() => {
      ell(14, 45, 8.5, 9, M(WOOD, (lx, ly) => (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.16 + Math.sin(ly * 3) * 0.03, -0.04));
      rrect(9, 34, 11, 4, 1, M(WOOD, null, 0.12));
      disc(14.5, 35, 4, 1.4, M(GOLD, grit(0.3), -0.06));
      seg(7, 43.5, 21, 45.5, 0.7, 0.7, M(WOOD, null, -0.28), true);
      seg(9, 40, 10, 49, 0.6, 0.4, M(WOOD, null, 0.3), true);
    });
  });
  const holdArm = bake(() => part(() => {
    seg(21, 37, 18, 46, 4, 3.5, M(PURPLE, cloth(0.07), 0.04));
    ell(20, 48, 3.5, 3, M(SKIN, null, 0));
    for (let i = 0; i < 3; i++) seg(18.4 + i * 1.6, 47, 17.8 + i * 1.6, 50, 0.25, 0.25, M(SKIN, null, -0.24), true);
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const swing = f < 10 ? -(f / 10) : f < 16 ? -1 + (f - 10) / 6 * 2 : f < 34 ? 1 : 1 - (f - 34) / 14;
    const bob = Math.sin(ph * 2);
    part(() => {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.78 + i * 0.18);
        const wig = Math.sin(ph * 2 + i * 1.7) * 2;
        const ex = 26 + Math.cos(a) * 17 + wig * 0.6, ey = 21 + Math.sin(a) * 15 + wig + bob;
        seg(26, 22 + bob, ex, ey, 6, 0.5, hair);
      }
      seg(18, 23 + bob, 8 + Math.sin(ph) * 2, 44, 4.5, 0.5, hair);
    });
    put(robe);
    put(face, 0, bob);
    put(jar);
    put(holdArm);
    const a = -0.15 - swing * 0.7;
    const hx = 40 + Math.cos(a) * 11, hy = 39 + bob + Math.sin(a) * 11;
    part(() => seg(35, 37 + bob, hx - 2, hy, 4.5, 3, M(PURPLE, cloth(0.08), 0.1)));
    part(() => {
      const sk = M(SKIN, mott(1, 0.08), 0.06);
      ell(hx + 1, hy, 3.4, 3, sk);
      for (let i = -1; i <= 1; i++) seg(hx + 2, hy + i, hx + 5.2, hy + i * 2.6 - 1, 0.85, 0.6, sk);
    });
    if (f >= 13 && f < 45) {
      const u = (f - 13) / 32;
      for (let i = 0; i < 260; i++) {
        const q = (i * 0.618) % 1, s = (i * 0.377) % 1;
        const ang = -1.25 + q * 1.5;
        const d = Math.min(1, u * 2.4) * (5 + s * 17);
        const x = 46 + Math.cos(ang) * d * 0.95, y = 34 + Math.sin(ang) * d * 1.15 + u * u * 26 * s;
        if (u > 0.55 && (i % 5) / 5 < (u - 0.55) * 2.2) continue;
        if (x > 63 || y > 63) continue;
        glint(x, y, ["fff09a", "ffcb3d", "ffcb3d", "cf8d1e"][i % 4], i % 7 === 0 ? 4 : i % 3 === 0 ? 3 : 2);
      }
    } else {
      for (let i = 0; i < 12; i++) glint(11.4 + i * 0.55, 33.6 - (i % 3) * 0.6, i % 2 ? "fff09a" : "ffcb3d", 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return sunakake_baba_hi;
},
function(){
const fishmonger_hi = (() => {
  // 威勢のいい魚屋　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), T = new Uint32Array(S * S);
  let tgt = fb, post = [];
  let SC = 1, VX = 0, VY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function pk(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pk(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pk((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (u + (((b >> 16) & 255) - u) * t) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map(hex), r = new Uint32Array(18);
    for (let i = 0; i < 18; i++) {
      const f = i / 17 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.round((v + (B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47) * 0.065) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 素材の色階調（暗→明）
  const RED = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8");
  const GOLD = ramp("4a2806 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const SKIN = ramp("5e3c34 94685a b98a72 e8b896 ffd9b8 fff4e4");
  const GRAY = ramp("1c1b2e 3b3a52 5d6079 8b91a8 bcc3d4 e4e9f2 ffffff");
  const BLUE = ramp("0c1844 1c3a7a 2558b8 3a86e0 6fc0f5 c4ecff f2fcff");
  const GREEN = ramp("0a2620 1f5a3a 2f8a45 56b84a a6e068 e4f8b0");
  const WOOD = ramp("22100e 4a2418 7a3d22 a8622f d08f4a eeba72 ffe0a8");
  const PURPLE = ramp("220a40 4b2170 7b3fb0 b070e0 dcb8fa");
  const PINK = ramp("4e0c34 8c2456 b8336a ee6a9a ffb0cc ffe6f0");
  const TEAL = ramp("1c3c40 3d7a70 5fa395 93ccb8 c8ecda f4fff8");
  const ORANGE = ramp("4e1806 8a3010 b5481a f07a22 ffaa4a ffdc98");
  const CREAM = ramp("76625e a8928a d4c4b4 f0e4d4 fff4e4 ffffff");

  // 塗り: (明るさ, x, y, lx, ly) => 色
  function M(r, tex, bias, con) {
    const b = bias || 0, k = con === undefined ? 1 : con;
    return (v, x, y, lx, ly) => pick(r, 0.5 + (v - 0.5) * k + b + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function F(h) { const c = hex(h); return () => c; }
  const grit = k => (lx, ly) => (h2(Math.floor(lx * 2.4), Math.floor(ly * 2.4)) - 0.5) * k;
  const mott = (s, k) => (lx, ly) => (vn(lx * s, ly * s) - 0.5) * k;
  const wood = k => (lx, ly) => Math.sin(ly * 4.4 + vn(lx * 0.22, ly * 0.8) * 8) * k + (h2(Math.floor(lx * 1.2), Math.floor(ly * 2.4)) - 0.5) * k;
  const brush = k => (lx, ly) => (vn(lx * 0.18, ly * 2.6) - 0.5) * k;
  const cloth = k => (lx, ly, x, y) => ((x + y) & 3) === 0 ? -k : ((x - y) & 3) === 0 ? k * 0.6 : 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const SX = v => ((v + 0.5 - 34) * SC + 34 + VX) * Z;
  const SY = v => ((v + 0.5 - 34) * SC + 34 + VY) * Z;
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const U = SX(OX + TX + cx * CA - cy * SA), V = SY(OY + TY + cx * SA + cy * CA);
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > g) g = V;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(g) + 1);
    if (xa > xb || ya > yb) return;
    if (tgt === T) { if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb; }
    const inv = 1 / (Z * SC), kx = 34 - (34 + VX) / SC - 0.5 - OX - TX, ky = 34 - (34 + VY) / SC - 0.5 - OY - TY;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) * inv + ky;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && !tgt[i]) continue;
        const dx = (x + 0.5) * inv + kx;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (c) tgt[i] = c;
      }
    }
  }
  function lit(nx, ny, nz) { return 0.2 + 0.75 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : P(lit(nx, ny, Math.sqrt(1 - d)), x, y, lx, ly);
    }, over);
  }
  // 平らな円盤
  function disc(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : P(0.56 - 0.14 * nx - 0.2 * ny, x, y, lx, ly);
    }, over);
  }
  function ring(cx, cy, rx, ry, w, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry, e = ax * ax + ay * ay;
      if (e > 1) return 0;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return 0;
      const r = Math.sqrt(e), s = Math.max(-1, Math.min(1, (r - (1 - w / rx / 2)) / (w / rx / 2)));
      return P(lit(ax / r * s, ay / r * s, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, P, over) {
    const R = Math.max(r0, r1) + 0.5, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = Math.sqrt(d2) / r, side = (ly - y0) * ax - (lx - x0) * ay >= 0 ? s : -s;
      return P(lit(-ay / len * side, ax / len * side, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  function line(p, r, P, over) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, P, over); }
  function poly(p, P, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    const w = e - a || 1, h = g - b || 1;
    shape(a, b, e, g, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? P(0.57 - 0.22 * ((lx - a) / w - 0.5) - 0.3 * ((ly - b) / h - 0.5), x, y, lx, ly) : 0;
    }, over);
  }
  function rrect(x0, y0, w, h, r, P, over) {
    const a = x0 - 0.5, b = y0 - 0.5, cx = a + w / 2, cy = b + h / 2;
    shape(a, b, a + w, b + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      if (qx > r || qy > r || (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r)) return 0;
      return P(0.57 - 0.2 * ((lx - cx) / w) - 0.34 * ((ly - cy) / h), x, y, lx, ly);
    }, over);
  }
  const dark = c => pk(14 + (c & 255) * 0.26 | 0, 8 + ((c >> 8) & 255) * 0.2 | 0, 26 + ((c >> 16) & 255) * 0.27 | 0);
  const HI = hex("fff6d8"), LO = hex("2a0e38");
  // 部品を重ねる（境目の輪郭と縁の立体感をつける）
  function part(fn, flat) {
    const prev = tgt;
    tgt = T; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    tgt = prev;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (T[i]) {
          let c = T[i];
          if (!flat) {
            if (!T[i - S - 1] || !T[i - 2 * S - 1]) c = mix(c, HI, 0.3);
            else if (!T[i + S + 1] || !T[i + 2 * S + 2]) c = mix(c, LO, 0.34);
          }
          prev[i] = c;
        } else if (prev[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) prev[i] = dark(prev[i]);
      }
    }
    for (let y = by0; y <= by1; y++) T.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部品はあらかじめ描いておく
  function bake(fn) {
    const b = new Uint32Array(S * S), prev = tgt;
    tgt = b;
    fn();
    tgt = prev;
    xf(0);
    const idx = [], halo = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) {
        idx.push(i);
        const x = i % S, y = (i / S) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) halo.push(i);
    }
    return { b, idx: Int32Array.from(idx), halo: Int32Array.from(halo), box: [x0, y0, x1, y1] };
  }
  // 平行移動して重ねる（tx,ty は設計座標）
  function put(L, tx, ty, mask, maxY) {
    const ox = Math.round((tx || 0) * SC * Z), oy = Math.round((ty || 0) * SC * Z), off = oy * S + ox;
    const lim = maxY === undefined ? S * S : Math.round(SY(maxY)) * S;
    for (let k = 0; k < L.halo.length; k++) {
      const j = L.halo[k] + off;
      if (j < lim && fb[j] && (!mask || mask[j])) fb[j] = dark(fb[j]);
    }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + off, x = (i % S) + ox;
      if (x > 0 && x < S - 1 && j < lim && j >= 0 && (!mask || mask[j])) fb[j] = L.b[i];
    }
  }
  // (cx,cy) を中心に回して移動して重ねる
  function rot(L, a, cx, cy, tx, ty) {
    const px = SX(cx), py = SY(cy), mx = (tx || 0) * SC * Z, my = (ty || 0) * SC * Z;
    const c = Math.cos(a), s = Math.sin(a), bb = L.box;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + mx + u * c - v * s, Y = py + my + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1);
    x1 = Math.min(S - 2, Math.ceil(x1) + 1); y1 = Math.min(S - 2, Math.ceil(y1) + 1);
    const at = (x, y) => {
      const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
      const sx = Math.floor(px + dx * c + dy * s), sy = Math.floor(py - dx * s + dy * c);
      return sx < 0 || sy < 0 || sx >= S || sy >= S ? 0 : L.b[sy * S + sx];
    };
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, col = at(x, y);
        if (col) fb[i] = col;
        else if (fb[i] && (at(x + 1, y) || at(x, y + 1) || at(x - 1, y) || at(x, y - 1))) fb[i] = dark(fb[i]);
      }
    }
  }
  // 輪郭の後に載せる粒と光
  function glint(x, y, h, w) { post.push([Math.round(SX(x) - (w || 2) / 2), Math.round(SY(y) - (w || 2) / 2), hex(h), w || 2, 0]); }
  function spark(x, y, r, h, h2c) { post.push([Math.round(SX(x)), Math.round(SY(y)), hex(h), Math.round(r * Z * SC), hex(h2c || "ffffff")]); }
  function px(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) out[i] = fb[i];
        else {
          const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
          if (n) out[i] = dark(n);
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (!q[4]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) px(x + i, y + j, q[2]);
        continue;
      }
      px(x, y, q[4]);
      for (let k = 1; k <= q[3]; k++) {
        const c = k <= q[3] / 2 ? q[4] : q[2];
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x - 1, y - 1, q[2]); px(x + 1, y - 1, q[2]); px(x - 1, y + 1, q[2]); px(x + 1, y + 1, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  SC = 0.92;
  const legs = bake(() => part(() => {
    const pants = M(BLUE, cloth(0.08), -0.14);
    seg(17, 50, 15, 60, 4, 3.5, pants);
    seg(29, 50, 32, 60, 4, 3.5, pants);
    for (const x of [8, 27]) {
      rrect(x, 58, 12, 6, 2, M(GRAY, mott(0.5, 0.1), -0.22));
      seg(x + 2, 59.4, x + 8, 59.4, 0.5, 0.5, M(GRAY, null, 0.14), true);
    }
  }));
  const torso = bake(() => {
    part(() => poly([[14, 31], [32, 31], [35, 52], [11, 52]], (v, x, y, lx, ly) => pick((ly / 3 | 0) & 1 ? CREAM : BLUE, v + ((ly / 3 | 0) & 1 ? 0.14 : 0.1) + cloth(0.05)(lx, ly, x, y), x, y)));
    part(() => {
      const rubber = M(TEAL, (lx, ly) => Math.sin(lx * 0.75 + ly * 0.12) * 0.09, -0.08);
      poly([[17, 37], [29, 37], [34, 55], [12, 55]], rubber);
      seg(18, 37, 17, 30, 1, 1, M(BLUE, null, -0.24));
      seg(28, 37, 29, 30, 1, 1, M(BLUE, null, -0.24));
      rrect(17, 44, 12, 6, 2, M(TEAL, null, 0.06));
      seg(18, 45.4, 27, 45.4, 0.3, 0.3, M(TEAL, null, -0.24), true);
      seg(15.2, 42, 14, 52, 0.55, 0.55, M(TEAL, null, 0.4), true);
    });
    part(() => ell(23, 22, 10.5, 10.5, M(SKIN, mott(0.6, 0.06), 0.04)));
    part(() => {
      shape(12, 9, 34, 19, (lx, ly, x, y) => {
        const nx = (lx - 23) / 11, ny = (ly - 21) / 11;
        if (nx * nx + ny * ny > 1.04 || ly > 19) return 0;
        return pick(WOOD, 0.3 - nx * 0.14 - ny * 0.1 + (vn(lx * 2.4, ly * 0.7) - 0.5) * 0.3, x, y);
      });
    });
    part(() => {
      const twist = (v, x, y, lx, ly) => pick(((lx * 0.9 + ly * 0.7) % 3.2) < 1.6 ? BLUE : CREAM, v + 0.08, x, y);
      seg(13, 17, 23, 14, 2, 2, twist);
      seg(23, 14, 33, 17, 2, 2, twist);
      ell(32, 14, 3, 2.5, M(BLUE, null, 0.18));
      seg(33, 13, 37, 9, 1.4, 0.6, M(BLUE, null, 0.22));
      seg(33, 15, 38, 15, 1.4, 0.6, M(BLUE, null, 0.1));
    });
    seg(16.6, 20.2, 21, 18.8, 0.85, 0.85, M(WOOD, null, -0.2));
    seg(26, 18.8, 30.4, 20.2, 0.85, 0.85, M(WOOD, null, -0.2));
    for (const ex of [19, 28]) {
      ell(ex, 23, 1.5, 1.9, F("251728"));
      disc(ex - 0.4, 22.3, 0.55, 0.55, F("ffffff"));
    }
    disc(16.8, 26.2, 2, 1.3, M(PINK, null, 0.14), true);
    disc(29.8, 26.2, 2, 1.3, M(PINK, null, 0.14), true);
    seg(23.4, 23.4, 24, 25.4, 0.35, 0.5, M(SKIN, null, -0.14), true);
  });
  const restArm = bake(() => part(() => {
    seg(15, 34, 7, 34, 3.5, 3, M(CREAM, cloth(0.05), 0.04));
    seg(7, 34, 9, 24, 2.8, 2.4, M(SKIN, null, 0.02));
    ell(10, 22, 3.2, 3.2, M(SKIN, null, 0.04));
    for (let i = 0; i < 3; i++) seg(8.4 + i * 1.4, 20, 8.6 + i * 1.4, 22, 0.25, 0.25, M(SKIN, null, -0.24), true);
  }));
  const fish = bake(() => {
    part(() => {
      poly([[48, 17], [40, 6], [45, 8], [49, 10], [53, 7], [59, 6], [51, 17]], M(BLUE, null, -0.14));
      for (const e of [[41, 7], [45, 8], [53, 8], [58, 7]]) seg(49.5, 16, e[0], e[1], 0.35, 0.35, M(BLUE, null, 0.18), true);
    });
    part(() => {
      poly([[53, 30], [62, 36], [55, 40]], M(BLUE, null, -0.14));
      poly([[45, 31], [38, 38], [45, 40]], M(BLUE, null, -0.14));
    });
    part(() => {
      shape(40, 14, 58, 60, (lx, ly, x, y) => {
        const u = (ly - 14) / 46;
        if (u < 0 || u > 1) return 0;
        const hw = u < 0.12 ? 2.4 + u * 18 : u < 0.62 ? 4.6 + Math.sin((u - 0.12) / 0.5 * 1.6) * 3.8 : 8.4 - (u - 0.62) * 17;
        const d = lx - 49;
        if (Math.abs(d) > hw) return 0;
        const q = d / hw;
        const row = ly / 2.2, col = lx / 2.2 + (Math.floor(row) & 1) * 0.5;
        const sc = Math.hypot(col - Math.floor(col) - 0.5, row - Math.floor(row) - 0.2);
        const scale = ly < 46 && sc > 0.55 ? -0.14 : 0;
        if (q < -0.45) return pick(BLUE, 0.34 + scale * 0.6, x, y);
        if (q < -0.1) return pick(BLUE, 0.56 + scale, x, y);
        return pick(GRAY, (q > 0.55 ? 0.6 : q < 0.3 ? 0.92 : 0.78) + scale, x, y);
      });
      line([[52.4, 45], [53.2, 49], [52, 53]], 0.35, M(GRAY, null, -0.04), true);
      ell(46, 50, 2.6, 2.6, F("ffffff"));
      ring(46, 50, 2.9, 2.9, 0.5, M(GOLD, null, 0), true);
      ell(46, 50.5, 1.4, 1.6, F("251728"));
      disc(45.5, 49.8, 0.4, 0.4, F("ffffff"));
      seg(47, 57, 52, 55, 0.55, 0.55, M(RED, null, -0.2), true);
    });
    part(() => {
      poly([[52, 36], [60, 41], [55, 47], [53, 43]], M(BLUE, null, 0));
      seg(53, 39, 59, 41.4, 0.3, 0.3, M(BLUE, null, 0.24), true);
      seg(53, 41, 56, 45.6, 0.3, 0.3, M(BLUE, null, 0.24), true);
    });
  });

  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.sin(ph * 2);
    const sway = Math.sin(ph * 2 - 0.8) * 0.14 + Math.sin(ph * 6) * 0.04;
    put(legs);
    put(torso, 0, bob);
    xf(0, 0, 0, 0, bob);
    const open = f % 12 < 8 ? 3.2 : 1.6;
    part(() => {
      ell(23, 28.8, 3.9, open, M(RED, null, -0.3));
      if (open > 2) disc(23, 30.4, 2.4, 1.2, M(PINK, null, 0), true);
      rrect(20.6, open > 2 ? 26.4 : 27.6, 5.2, 1.2, 0.3, F("fff4e4"), true);
    });
    xf(0);
    put(restArm, 0, bob);
    rot(fish, sway, 49, 13);
    part(() => {
      seg(31, 34 + bob, 38, 27, 3.8, 3.2, M(CREAM, cloth(0.05), 0.02));
      seg(38, 27, 46, 16, 3, 2.4, M(SKIN, mott(1, 0.07), 0.04));
    });
    part(() => {
      ell(48, 14, 4.2, 3.8, M(SKIN, null, 0.06));
      for (let i = 0; i < 3; i++) seg(46 + i * 1.8, 13.4, 46.4 + i * 1.8, 16.6, 0.25, 0.25, M(SKIN, null, -0.24), true);
    });
    for (let i = 0; i < 7; i++) {
      const t = ((f + i * 7) % 24) / 24;
      const dir = i % 2 ? 1 : -1;
      const x = (dir > 0 ? 56 : 41) + dir * t * 7, y = 26 + (i % 4) * 8 - Math.sin(t * 3.14) * 5 + t * 8;
      glint(x, y, "6fc0f5", 3); glint(x, y + 0.9, "c4ecff", 3); glint(x, y - 0.7, "3a86e0", 2);
      if (i % 3 === 0) glint(x + 1.2, y + 0.4, "ffffff", 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return fishmonger_hi;
},
function(){
const microneedle_patch_hi = (() => {
  // 極細針の貼る注射シート　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), T = new Uint32Array(S * S);
  let tgt = fb, post = [];
  let SC = 1, VX = 0, VY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function pk(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pk(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pk((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (u + (((b >> 16) & 255) - u) * t) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map(hex), r = new Uint32Array(18);
    for (let i = 0; i < 18; i++) {
      const f = i / 17 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.round((v + (B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47) * 0.065) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 素材の色階調（暗→明）
  const RED = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8");
  const GOLD = ramp("4a2806 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const SKIN = ramp("5e3c34 94685a b98a72 e8b896 ffd9b8 fff4e4");
  const GRAY = ramp("1c1b2e 3b3a52 5d6079 8b91a8 bcc3d4 e4e9f2 ffffff");
  const BLUE = ramp("0c1844 1c3a7a 2558b8 3a86e0 6fc0f5 c4ecff f2fcff");
  const GREEN = ramp("0a2620 1f5a3a 2f8a45 56b84a a6e068 e4f8b0");
  const WOOD = ramp("22100e 4a2418 7a3d22 a8622f d08f4a eeba72 ffe0a8");
  const PURPLE = ramp("220a40 4b2170 7b3fb0 b070e0 dcb8fa");
  const PINK = ramp("4e0c34 8c2456 b8336a ee6a9a ffb0cc ffe6f0");
  const TEAL = ramp("1c3c40 3d7a70 5fa395 93ccb8 c8ecda f4fff8");
  const ORANGE = ramp("4e1806 8a3010 b5481a f07a22 ffaa4a ffdc98");
  const CREAM = ramp("76625e a8928a d4c4b4 f0e4d4 fff4e4 ffffff");

  // 塗り: (明るさ, x, y, lx, ly) => 色
  function M(r, tex, bias, con) {
    const b = bias || 0, k = con === undefined ? 1 : con;
    return (v, x, y, lx, ly) => pick(r, 0.5 + (v - 0.5) * k + b + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function F(h) { const c = hex(h); return () => c; }
  const grit = k => (lx, ly) => (h2(Math.floor(lx * 2.4), Math.floor(ly * 2.4)) - 0.5) * k;
  const mott = (s, k) => (lx, ly) => (vn(lx * s, ly * s) - 0.5) * k;
  const wood = k => (lx, ly) => Math.sin(ly * 4.4 + vn(lx * 0.22, ly * 0.8) * 8) * k + (h2(Math.floor(lx * 1.2), Math.floor(ly * 2.4)) - 0.5) * k;
  const brush = k => (lx, ly) => (vn(lx * 0.18, ly * 2.6) - 0.5) * k;
  const cloth = k => (lx, ly, x, y) => ((x + y) & 3) === 0 ? -k : ((x - y) & 3) === 0 ? k * 0.6 : 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const SX = v => ((v + 0.5 - 34) * SC + 34 + VX) * Z;
  const SY = v => ((v + 0.5 - 34) * SC + 34 + VY) * Z;
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const U = SX(OX + TX + cx * CA - cy * SA), V = SY(OY + TY + cx * SA + cy * CA);
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > g) g = V;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(g) + 1);
    if (xa > xb || ya > yb) return;
    if (tgt === T) { if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb; }
    const inv = 1 / (Z * SC), kx = 34 - (34 + VX) / SC - 0.5 - OX - TX, ky = 34 - (34 + VY) / SC - 0.5 - OY - TY;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) * inv + ky;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && !tgt[i]) continue;
        const dx = (x + 0.5) * inv + kx;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (c) tgt[i] = c;
      }
    }
  }
  function lit(nx, ny, nz) { return 0.2 + 0.75 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : P(lit(nx, ny, Math.sqrt(1 - d)), x, y, lx, ly);
    }, over);
  }
  // 平らな円盤
  function disc(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : P(0.56 - 0.14 * nx - 0.2 * ny, x, y, lx, ly);
    }, over);
  }
  function ring(cx, cy, rx, ry, w, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry, e = ax * ax + ay * ay;
      if (e > 1) return 0;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return 0;
      const r = Math.sqrt(e), s = Math.max(-1, Math.min(1, (r - (1 - w / rx / 2)) / (w / rx / 2)));
      return P(lit(ax / r * s, ay / r * s, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, P, over) {
    const R = Math.max(r0, r1) + 0.5, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = Math.sqrt(d2) / r, side = (ly - y0) * ax - (lx - x0) * ay >= 0 ? s : -s;
      return P(lit(-ay / len * side, ax / len * side, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  function line(p, r, P, over) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, P, over); }
  function poly(p, P, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    const w = e - a || 1, h = g - b || 1;
    shape(a, b, e, g, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? P(0.57 - 0.22 * ((lx - a) / w - 0.5) - 0.3 * ((ly - b) / h - 0.5), x, y, lx, ly) : 0;
    }, over);
  }
  function rrect(x0, y0, w, h, r, P, over) {
    const a = x0 - 0.5, b = y0 - 0.5, cx = a + w / 2, cy = b + h / 2;
    shape(a, b, a + w, b + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      if (qx > r || qy > r || (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r)) return 0;
      return P(0.57 - 0.2 * ((lx - cx) / w) - 0.34 * ((ly - cy) / h), x, y, lx, ly);
    }, over);
  }
  const dark = c => pk(14 + (c & 255) * 0.26 | 0, 8 + ((c >> 8) & 255) * 0.2 | 0, 26 + ((c >> 16) & 255) * 0.27 | 0);
  const HI = hex("fff6d8"), LO = hex("2a0e38");
  // 部品を重ねる（境目の輪郭と縁の立体感をつける）
  function part(fn, flat) {
    const prev = tgt;
    tgt = T; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    tgt = prev;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (T[i]) {
          let c = T[i];
          if (!flat) {
            if (!T[i - S - 1] || !T[i - 2 * S - 1]) c = mix(c, HI, 0.3);
            else if (!T[i + S + 1] || !T[i + 2 * S + 2]) c = mix(c, LO, 0.34);
          }
          prev[i] = c;
        } else if (prev[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) prev[i] = dark(prev[i]);
      }
    }
    for (let y = by0; y <= by1; y++) T.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部品はあらかじめ描いておく
  function bake(fn) {
    const b = new Uint32Array(S * S), prev = tgt;
    tgt = b;
    fn();
    tgt = prev;
    xf(0);
    const idx = [], halo = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) {
        idx.push(i);
        const x = i % S, y = (i / S) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) halo.push(i);
    }
    return { b, idx: Int32Array.from(idx), halo: Int32Array.from(halo), box: [x0, y0, x1, y1] };
  }
  // 平行移動して重ねる（tx,ty は設計座標）
  function put(L, tx, ty, mask, maxY) {
    const ox = Math.round((tx || 0) * SC * Z), oy = Math.round((ty || 0) * SC * Z), off = oy * S + ox;
    const lim = maxY === undefined ? S * S : Math.round(SY(maxY)) * S;
    for (let k = 0; k < L.halo.length; k++) {
      const j = L.halo[k] + off;
      if (j < lim && fb[j] && (!mask || mask[j])) fb[j] = dark(fb[j]);
    }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + off, x = (i % S) + ox;
      if (x > 0 && x < S - 1 && j < lim && j >= 0 && (!mask || mask[j])) fb[j] = L.b[i];
    }
  }
  // (cx,cy) を中心に回して移動して重ねる
  function rot(L, a, cx, cy, tx, ty) {
    const px = SX(cx), py = SY(cy), mx = (tx || 0) * SC * Z, my = (ty || 0) * SC * Z;
    const c = Math.cos(a), s = Math.sin(a), bb = L.box;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + mx + u * c - v * s, Y = py + my + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1);
    x1 = Math.min(S - 2, Math.ceil(x1) + 1); y1 = Math.min(S - 2, Math.ceil(y1) + 1);
    const at = (x, y) => {
      const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
      const sx = Math.floor(px + dx * c + dy * s), sy = Math.floor(py - dx * s + dy * c);
      return sx < 0 || sy < 0 || sx >= S || sy >= S ? 0 : L.b[sy * S + sx];
    };
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, col = at(x, y);
        if (col) fb[i] = col;
        else if (fb[i] && (at(x + 1, y) || at(x, y + 1) || at(x - 1, y) || at(x, y - 1))) fb[i] = dark(fb[i]);
      }
    }
  }
  // 輪郭の後に載せる粒と光
  function glint(x, y, h, w) { post.push([Math.round(SX(x) - (w || 2) / 2), Math.round(SY(y) - (w || 2) / 2), hex(h), w || 2, 0]); }
  function spark(x, y, r, h, h2c) { post.push([Math.round(SX(x)), Math.round(SY(y)), hex(h), Math.round(r * Z * SC), hex(h2c || "ffffff")]); }
  function px(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) out[i] = fb[i];
        else {
          const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
          if (n) out[i] = dark(n);
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (!q[4]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) px(x + i, y + j, q[2]);
        continue;
      }
      px(x, y, q[4]);
      for (let k = 1; k <= q[3]; k++) {
        const c = k <= q[3] / 2 ? q[4] : q[2];
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x - 1, y - 1, q[2]); px(x + 1, y - 1, q[2]); px(x - 1, y + 1, q[2]); px(x + 1, y + 1, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  SC = 0.93;
  const skinP = (b) => M(SKIN, (lx, ly) => (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.09 + (h2(Math.floor(lx * 1.6), Math.floor(ly * 1.6)) > 0.95 ? -0.07 : 0), b, 0.6);
  const block = bake(() => part(() => {
    poly([[5, 40], [17, 33], [63, 33], [51, 40]], skinP(0.2));
    poly([[5, 40], [51, 40], [51, 46], [5, 46]], skinP(0.02));
    poly([[5, 46], [51, 46], [51, 63], [5, 63]], (v, x, y, lx, ly) => {
      if (ly > 57) {
        const r = Math.floor(ly / 3), c = lx / 4 + (r & 1) * 0.5;
        const d = Math.hypot(c - Math.floor(c) - 0.5, ly / 3 - r - 0.5);
        return pick(GOLD, 0.82 - d * 0.55, x, y);
      }
      const q = vn(lx * 0.45, ly * 0.9);
      return pick(RED, 0.77 + (q - 0.5) * 0.3 - (Math.abs(q - 0.55) < 0.02 ? 0.2 : 0), x, y);
    });
    poly([[51, 40], [63, 33], [63, 39], [51, 46]], skinP(-0.18));
    poly([[51, 46], [63, 39], [63, 56], [51, 63]], (v, x, y, lx, ly) => ly + (lx - 51) * 0.6 > 58 ? pick(GOLD, 0.34, x, y) : pick(RED, 0.48 + (vn(lx * 0.6, ly) - 0.5) * 0.2, x, y));
    seg(5, 46.2, 51, 46.2, 0.5, 0.5, M(SKIN, null, -0.22), true);
    seg(8, 39, 18, 34.4, 0.5, 0.5, M(SKIN, null, 0.4), true);
  }));
  const needles = bake(() => {
    for (let i = 0; i < 5; i++) part(() => {
      const x = 22 + i * 7;
      seg(x, 29, x, 35, 1.2, 0.3, M(GRAY, null, 0.02));
    });
    for (let i = 0; i < 6; i++) part(() => {
      const x = 15 + i * 7;
      seg(x, 32, x, 39.4, 1.55, 0.3, (v, px2, py, lx) => pick(GRAY, lx < x - 0.2 ? 0.96 : lx < x + 0.6 ? 0.66 : 0.4, px2, py));
    });
  });
  const patch = bake(() => part(() => {
    const y = 31, top = y - 9;
    poly([[6, y + 2], [18, top + 2], [62, top + 2], [50, y + 2]], (v, x, yy, lx, ly) => {
      const s = (lx + ly * 1.4) % 26;
      return pick(BLUE, s < 4 ? 1 : s < 5.4 ? 0.9 : 0.8 - (lx - 34) * 0.002, x, yy);
    });
    poly([[6, y + 2], [50, y + 2], [50, y + 5], [6, y + 5]], M(BLUE, null, 0.14, 0.5));
    poly([[50, y + 2], [62, top + 2], [62, top + 5], [50, y + 5]], M(BLUE, null, -0.06, 0.5));
    poly([[16, y - 1], [23, top + 4], [52, top + 4], [45, y - 1]], M(GRAY, (lx, ly) => ((lx + ly * 1.4) % 26) < 5 ? 0.1 : 0, 0.2, 0.3), true);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
      const x = 22 + i * 6 - r * 4, py = top + 6 + r * 3;
      disc(x, py, 0.8, 0.6, M(GRAY, null, -0.08), true);
      disc(x - 0.2, py - 0.8, 0.5, 0.5, F("ffffff"), true);
    }
    seg(7, y + 2.4, 49, y + 2.4, 0.35, 0.35, F("ffffff"), true);
  }));
  const drop = [2.6, 1.6].map(r => bake(() => part(() => {
    const P = M(BLUE, null, 0.16, 1.2);
    poly([[34 - r, 34], [34, 34 - r * 2.2], [34 + r, 34]], P);
    ell(34, 34, r, r, P);
    disc(34 - r * 0.35, 34 - r * 0.3, r * 0.25, r * 0.3, F("ffffff"));
  })));

  function scene(f) {
    const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    const down = f < 36 ? ease((f - 3) / 11) : 1 - ease((f - 36) / 10);
    const stuck = f >= 14 && f < 36;
    const y = 9 + down * 22;
    put(block);
    for (let i = 0; i < 5; i++) {
      const x = 17 + i * 8 + (i % 2), t = (f - 15 - i * 4) / 12;
      if (t >= 0 && t < 1) put(drop[t < 0.7 ? 0 : 1], x - 34, 40 + t * 16 - 34);
    }
    put(needles, 0, y - 31, null, 39.5);
    put(patch, 0, y - 31);
    if (stuck && f < 20) {
      for (let i = 0; i < 9; i++) {
        glint(3 + i * 0.4, 28 + i * 0.4, "ffcb3d", 3); glint(64 - i * 0.4, 46 + i * 0.4, "ffcb3d", 3);
      }
    }
    if (f >= 18 && f < 36) {
      spark(9, 18 - (f % 6 < 3 ? 1 : 0), 2.4, "6fc0f5");
      spark(57, 13, f % 8 < 4 ? 1.2 : 2.4, "6fc0f5");
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return microneedle_patch_hi;
},
function(){
const desiccator_hi = (() => {
  // 乾燥保存のデシケーター　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), T = new Uint32Array(S * S);
  let tgt = fb, post = [];
  let SC = 1, VX = 0, VY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function pk(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pk(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pk((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (u + (((b >> 16) & 255) - u) * t) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map(hex), r = new Uint32Array(18);
    for (let i = 0; i < 18; i++) {
      const f = i / 17 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.round((v + (B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47) * 0.065) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 素材の色階調（暗→明）
  const RED = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8");
  const GOLD = ramp("4a2806 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const SKIN = ramp("5e3c34 94685a b98a72 e8b896 ffd9b8 fff4e4");
  const GRAY = ramp("1c1b2e 3b3a52 5d6079 8b91a8 bcc3d4 e4e9f2 ffffff");
  const BLUE = ramp("0c1844 1c3a7a 2558b8 3a86e0 6fc0f5 c4ecff f2fcff");
  const GREEN = ramp("0a2620 1f5a3a 2f8a45 56b84a a6e068 e4f8b0");
  const WOOD = ramp("22100e 4a2418 7a3d22 a8622f d08f4a eeba72 ffe0a8");
  const PURPLE = ramp("220a40 4b2170 7b3fb0 b070e0 dcb8fa");
  const PINK = ramp("4e0c34 8c2456 b8336a ee6a9a ffb0cc ffe6f0");
  const TEAL = ramp("1c3c40 3d7a70 5fa395 93ccb8 c8ecda f4fff8");
  const ORANGE = ramp("4e1806 8a3010 b5481a f07a22 ffaa4a ffdc98");
  const CREAM = ramp("76625e a8928a d4c4b4 f0e4d4 fff4e4 ffffff");

  // 塗り: (明るさ, x, y, lx, ly) => 色
  function M(r, tex, bias, con) {
    const b = bias || 0, k = con === undefined ? 1 : con;
    return (v, x, y, lx, ly) => pick(r, 0.5 + (v - 0.5) * k + b + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function F(h) { const c = hex(h); return () => c; }
  const grit = k => (lx, ly) => (h2(Math.floor(lx * 2.4), Math.floor(ly * 2.4)) - 0.5) * k;
  const mott = (s, k) => (lx, ly) => (vn(lx * s, ly * s) - 0.5) * k;
  const wood = k => (lx, ly) => Math.sin(ly * 4.4 + vn(lx * 0.22, ly * 0.8) * 8) * k + (h2(Math.floor(lx * 1.2), Math.floor(ly * 2.4)) - 0.5) * k;
  const brush = k => (lx, ly) => (vn(lx * 0.18, ly * 2.6) - 0.5) * k;
  const cloth = k => (lx, ly, x, y) => ((x + y) & 3) === 0 ? -k : ((x - y) & 3) === 0 ? k * 0.6 : 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const SX = v => ((v + 0.5 - 34) * SC + 34 + VX) * Z;
  const SY = v => ((v + 0.5 - 34) * SC + 34 + VY) * Z;
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const U = SX(OX + TX + cx * CA - cy * SA), V = SY(OY + TY + cx * SA + cy * CA);
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > g) g = V;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(g) + 1);
    if (xa > xb || ya > yb) return;
    if (tgt === T) { if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb; }
    const inv = 1 / (Z * SC), kx = 34 - (34 + VX) / SC - 0.5 - OX - TX, ky = 34 - (34 + VY) / SC - 0.5 - OY - TY;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) * inv + ky;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && !tgt[i]) continue;
        const dx = (x + 0.5) * inv + kx;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (c) tgt[i] = c;
      }
    }
  }
  function lit(nx, ny, nz) { return 0.2 + 0.75 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : P(lit(nx, ny, Math.sqrt(1 - d)), x, y, lx, ly);
    }, over);
  }
  // 平らな円盤
  function disc(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : P(0.56 - 0.14 * nx - 0.2 * ny, x, y, lx, ly);
    }, over);
  }
  function ring(cx, cy, rx, ry, w, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry, e = ax * ax + ay * ay;
      if (e > 1) return 0;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return 0;
      const r = Math.sqrt(e), s = Math.max(-1, Math.min(1, (r - (1 - w / rx / 2)) / (w / rx / 2)));
      return P(lit(ax / r * s, ay / r * s, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, P, over) {
    const R = Math.max(r0, r1) + 0.5, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = Math.sqrt(d2) / r, side = (ly - y0) * ax - (lx - x0) * ay >= 0 ? s : -s;
      return P(lit(-ay / len * side, ax / len * side, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  function line(p, r, P, over) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, P, over); }
  function poly(p, P, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    const w = e - a || 1, h = g - b || 1;
    shape(a, b, e, g, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? P(0.57 - 0.22 * ((lx - a) / w - 0.5) - 0.3 * ((ly - b) / h - 0.5), x, y, lx, ly) : 0;
    }, over);
  }
  function rrect(x0, y0, w, h, r, P, over) {
    const a = x0 - 0.5, b = y0 - 0.5, cx = a + w / 2, cy = b + h / 2;
    shape(a, b, a + w, b + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      if (qx > r || qy > r || (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r)) return 0;
      return P(0.57 - 0.2 * ((lx - cx) / w) - 0.34 * ((ly - cy) / h), x, y, lx, ly);
    }, over);
  }
  const dark = c => pk(14 + (c & 255) * 0.26 | 0, 8 + ((c >> 8) & 255) * 0.2 | 0, 26 + ((c >> 16) & 255) * 0.27 | 0);
  const HI = hex("fff6d8"), LO = hex("2a0e38");
  // 部品を重ねる（境目の輪郭と縁の立体感をつける）
  function part(fn, flat) {
    const prev = tgt;
    tgt = T; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    tgt = prev;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (T[i]) {
          let c = T[i];
          if (!flat) {
            if (!T[i - S - 1] || !T[i - 2 * S - 1]) c = mix(c, HI, 0.3);
            else if (!T[i + S + 1] || !T[i + 2 * S + 2]) c = mix(c, LO, 0.34);
          }
          prev[i] = c;
        } else if (prev[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) prev[i] = dark(prev[i]);
      }
    }
    for (let y = by0; y <= by1; y++) T.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部品はあらかじめ描いておく
  function bake(fn) {
    const b = new Uint32Array(S * S), prev = tgt;
    tgt = b;
    fn();
    tgt = prev;
    xf(0);
    const idx = [], halo = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) {
        idx.push(i);
        const x = i % S, y = (i / S) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) halo.push(i);
    }
    return { b, idx: Int32Array.from(idx), halo: Int32Array.from(halo), box: [x0, y0, x1, y1] };
  }
  // 平行移動して重ねる（tx,ty は設計座標）
  function put(L, tx, ty, mask, maxY) {
    const ox = Math.round((tx || 0) * SC * Z), oy = Math.round((ty || 0) * SC * Z), off = oy * S + ox;
    const lim = maxY === undefined ? S * S : Math.round(SY(maxY)) * S;
    for (let k = 0; k < L.halo.length; k++) {
      const j = L.halo[k] + off;
      if (j < lim && fb[j] && (!mask || mask[j])) fb[j] = dark(fb[j]);
    }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + off, x = (i % S) + ox;
      if (x > 0 && x < S - 1 && j < lim && j >= 0 && (!mask || mask[j])) fb[j] = L.b[i];
    }
  }
  // (cx,cy) を中心に回して移動して重ねる
  function rot(L, a, cx, cy, tx, ty) {
    const px = SX(cx), py = SY(cy), mx = (tx || 0) * SC * Z, my = (ty || 0) * SC * Z;
    const c = Math.cos(a), s = Math.sin(a), bb = L.box;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + mx + u * c - v * s, Y = py + my + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1);
    x1 = Math.min(S - 2, Math.ceil(x1) + 1); y1 = Math.min(S - 2, Math.ceil(y1) + 1);
    const at = (x, y) => {
      const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
      const sx = Math.floor(px + dx * c + dy * s), sy = Math.floor(py - dx * s + dy * c);
      return sx < 0 || sy < 0 || sx >= S || sy >= S ? 0 : L.b[sy * S + sx];
    };
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, col = at(x, y);
        if (col) fb[i] = col;
        else if (fb[i] && (at(x + 1, y) || at(x, y + 1) || at(x - 1, y) || at(x, y - 1))) fb[i] = dark(fb[i]);
      }
    }
  }
  // 輪郭の後に載せる粒と光
  function glint(x, y, h, w) { post.push([Math.round(SX(x) - (w || 2) / 2), Math.round(SY(y) - (w || 2) / 2), hex(h), w || 2, 0]); }
  function spark(x, y, r, h, h2c) { post.push([Math.round(SX(x)), Math.round(SY(y)), hex(h), Math.round(r * Z * SC), hex(h2c || "ffffff")]); }
  function px(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) out[i] = fb[i];
        else {
          const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
          if (n) out[i] = dark(n);
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (!q[4]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) px(x + i, y + j, q[2]);
        continue;
      }
      px(x, y, q[4]);
      for (let k = 1; k <= q[3]; k++) {
        const c = k <= q[3] / 2 ? q[4] : q[2];
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x - 1, y - 1, q[2]); px(x + 1, y - 1, q[2]); px(x - 1, y + 1, q[2]); px(x + 1, y + 1, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  SC = 0.94;
  // ガラスの映り込み
  const glass = (v, x, y, lx, ly) => {
    const s = lx - (ly < 44 ? 0 : 1);
    let t = 0.82 - Math.pow(Math.abs(lx - 34) / 27, 3) * 0.3;
    if ((s >= 12.6 && s <= 15.4) || (s >= 17.8 && s <= 18.8)) t = 1;
    if (lx > 52 && lx < 53.4) t = 0.95;
    return pick(BLUE, t, x, y);
  };
  const bowl = bake(() => {
    part(() => {
      ell(34, 58, 21, 6, M(BLUE, null, 0.14));
      seg(18, 60, 50, 60, 0.4, 0.4, M(BLUE, null, 0.36), true);
    });
    part(() => {
      ell(34, 45, 27, 15, M(BLUE, null, 0.16));
      disc(34, 45, 25, 13.5, glass);
    });
  });
  const inner = bake(() => {
    part(() => {
      disc(34, 44, 22, 5, M(GRAY, null, -0.04));
      disc(34, 43, 22, 4.5, M(GRAY, brush(0.08), 0.24, 0.6));
      for (let i = -3; i <= 3; i++) {
        disc(34 + i * 6, 43 + (i % 2 ? 2 : -2), 1.4, 0.8, M(GRAY, null, -0.24), true);
      }
    });
    part(() => {
      ell(34, 40, 12, 4.5, M(GRAY, null, 0.12, 1.3));
      disc(34, 39, 10, 3, M(CREAM, null, 0.2, 0.6));
    });
    const crystal = (x, y, rx, ry) => part(() => {
      ell(x, y, rx, ry, M(GOLD, mott(1.6, 0.32), 0.04));
      disc(x - rx * 0.35, y - ry * 0.35, 0.6, 0.5, F("fffbe0"));
    });
    crystal(30, 38, 3.5, 2.2); crystal(36, 38, 4, 2.5); crystal(33, 36, 3, 2.2);
  });
  const lid = bake(() => {
    part(() => {
      rrect(5, 30, 59, 4, 1, (v, x, y, lx, ly) => pick(BLUE, ly < 31 ? 1 : ly > 32.2 ? 0.66 : lx > 50 ? 0.55 : 0.84, x, y));
      for (let x = 8; x < 60; x += 2.2) disc(x, 32.4, 0.45, 0.7, M(BLUE, null, 0.04), true);
    });
    part(() => {
      shape(7, 14, 61, 30, (lx, ly, x, y) => {
        const nx = (lx - 34) / 27, ny = (ly - 30) / 15;
        if (nx * nx + ny * ny > 1 || ly > 30) return 0;
        if (ly > 27) return pick(BLUE, 0.62, x, y);
        const s = lx + ly * 0.8;
        if ((s > 30 && s < 34) || (s > 36.6 && s < 38.4)) return pick(BLUE, 1, x, y);
        return pick(BLUE, 0.8 - nx * 0.14 - ny * ny * 0.04 - (nx * nx + ny * ny > 0.86 ? 0.12 : 0), x, y);
      });
    });
    part(() => {
      rrect(30, 9, 9, 8, 2, (v, x, y, lx) => pick(BLUE, lx < 32 ? 0.72 : lx < 33.4 ? 1 : lx < 36 ? 0.66 : 0.46, x, y));
      ell(34, 9, 8, 4.5, M(BLUE, null, 0.18, 1.3));
      disc(30.6, 7.4, 2, 1, F("ffffff"));
    });
    seg(11, 41, 13, 50, 0.6, 0.4, F("ffffff"), true);
    seg(55, 38, 57, 45, 0.6, 0.4, F("ffffff"), true);
  });

  function scene(f) {
    const t = 0.5 - 0.5 * Math.cos(f * TAU / N);
    put(bowl);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 10; i++) {
        const x = 14 + i * 4.5 + (row % 2) * 2.2, y = 49 + row * 3.4;
        const nx = (x - 34) / 24, ny = (y - 45) / 13;
        if (nx * nx + ny * ny > 1) continue;
        const thr = ((i * 7 + row * 3) % 11) / 11 * 0.8 + (2 - row) * 0.08;
        const pink = t > thr + 0.05, mid = !pink && t > thr - 0.08;
        part(() => {
          ell(x, y, 2.4, 2.2, M(pink ? PINK : mid ? PURPLE : BLUE, null, pink ? 0.02 : mid ? 0.06 : -0.06, 1.2));
          disc(x - 0.8, y - 0.8, 0.5, 0.5, F("ffffff"));
        });
      }
    }
    put(inner);
    put(lid);
    if (f % 24 < 10) spark(18, 22, f % 24 < 5 ? 2.4 : 1.2, "c4ecff");
    if ((f + 12) % 24 < 10) spark(58, 14, 2.2, "6fc0f5");
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return desiccator_hi;
},
function(){
const muumuu_dress_hi = (() => {
  // 南国のムームー　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), T = new Uint32Array(S * S);
  let tgt = fb, post = [];
  let SC = 1, VX = 0, VY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function pk(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pk(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pk((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (u + (((b >> 16) & 255) - u) * t) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map(hex), r = new Uint32Array(18);
    for (let i = 0; i < 18; i++) {
      const f = i / 17 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.round((v + (B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47) * 0.065) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 素材の色階調（暗→明）
  const RED = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8");
  const GOLD = ramp("4a2806 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const SKIN = ramp("5e3c34 94685a b98a72 e8b896 ffd9b8 fff4e4");
  const GRAY = ramp("1c1b2e 3b3a52 5d6079 8b91a8 bcc3d4 e4e9f2 ffffff");
  const BLUE = ramp("0c1844 1c3a7a 2558b8 3a86e0 6fc0f5 c4ecff f2fcff");
  const GREEN = ramp("0a2620 1f5a3a 2f8a45 56b84a a6e068 e4f8b0");
  const WOOD = ramp("22100e 4a2418 7a3d22 a8622f d08f4a eeba72 ffe0a8");
  const PURPLE = ramp("220a40 4b2170 7b3fb0 b070e0 dcb8fa");
  const PINK = ramp("4e0c34 8c2456 b8336a ee6a9a ffb0cc ffe6f0");
  const TEAL = ramp("1c3c40 3d7a70 5fa395 93ccb8 c8ecda f4fff8");
  const ORANGE = ramp("4e1806 8a3010 b5481a f07a22 ffaa4a ffdc98");
  const CREAM = ramp("76625e a8928a d4c4b4 f0e4d4 fff4e4 ffffff");

  // 塗り: (明るさ, x, y, lx, ly) => 色
  function M(r, tex, bias, con) {
    const b = bias || 0, k = con === undefined ? 1 : con;
    return (v, x, y, lx, ly) => pick(r, 0.5 + (v - 0.5) * k + b + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function F(h) { const c = hex(h); return () => c; }
  const grit = k => (lx, ly) => (h2(Math.floor(lx * 2.4), Math.floor(ly * 2.4)) - 0.5) * k;
  const mott = (s, k) => (lx, ly) => (vn(lx * s, ly * s) - 0.5) * k;
  const wood = k => (lx, ly) => Math.sin(ly * 4.4 + vn(lx * 0.22, ly * 0.8) * 8) * k + (h2(Math.floor(lx * 1.2), Math.floor(ly * 2.4)) - 0.5) * k;
  const brush = k => (lx, ly) => (vn(lx * 0.18, ly * 2.6) - 0.5) * k;
  const cloth = k => (lx, ly, x, y) => ((x + y) & 3) === 0 ? -k : ((x - y) & 3) === 0 ? k * 0.6 : 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const SX = v => ((v + 0.5 - 34) * SC + 34 + VX) * Z;
  const SY = v => ((v + 0.5 - 34) * SC + 34 + VY) * Z;
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const U = SX(OX + TX + cx * CA - cy * SA), V = SY(OY + TY + cx * SA + cy * CA);
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > g) g = V;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(g) + 1);
    if (xa > xb || ya > yb) return;
    if (tgt === T) { if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb; }
    const inv = 1 / (Z * SC), kx = 34 - (34 + VX) / SC - 0.5 - OX - TX, ky = 34 - (34 + VY) / SC - 0.5 - OY - TY;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) * inv + ky;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && !tgt[i]) continue;
        const dx = (x + 0.5) * inv + kx;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (c) tgt[i] = c;
      }
    }
  }
  function lit(nx, ny, nz) { return 0.2 + 0.75 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : P(lit(nx, ny, Math.sqrt(1 - d)), x, y, lx, ly);
    }, over);
  }
  // 平らな円盤
  function disc(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : P(0.56 - 0.14 * nx - 0.2 * ny, x, y, lx, ly);
    }, over);
  }
  function ring(cx, cy, rx, ry, w, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry, e = ax * ax + ay * ay;
      if (e > 1) return 0;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return 0;
      const r = Math.sqrt(e), s = Math.max(-1, Math.min(1, (r - (1 - w / rx / 2)) / (w / rx / 2)));
      return P(lit(ax / r * s, ay / r * s, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, P, over) {
    const R = Math.max(r0, r1) + 0.5, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = Math.sqrt(d2) / r, side = (ly - y0) * ax - (lx - x0) * ay >= 0 ? s : -s;
      return P(lit(-ay / len * side, ax / len * side, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  function line(p, r, P, over) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, P, over); }
  function poly(p, P, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    const w = e - a || 1, h = g - b || 1;
    shape(a, b, e, g, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? P(0.57 - 0.22 * ((lx - a) / w - 0.5) - 0.3 * ((ly - b) / h - 0.5), x, y, lx, ly) : 0;
    }, over);
  }
  function rrect(x0, y0, w, h, r, P, over) {
    const a = x0 - 0.5, b = y0 - 0.5, cx = a + w / 2, cy = b + h / 2;
    shape(a, b, a + w, b + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      if (qx > r || qy > r || (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r)) return 0;
      return P(0.57 - 0.2 * ((lx - cx) / w) - 0.34 * ((ly - cy) / h), x, y, lx, ly);
    }, over);
  }
  const dark = c => pk(14 + (c & 255) * 0.26 | 0, 8 + ((c >> 8) & 255) * 0.2 | 0, 26 + ((c >> 16) & 255) * 0.27 | 0);
  const HI = hex("fff6d8"), LO = hex("2a0e38");
  // 部品を重ねる（境目の輪郭と縁の立体感をつける）
  function part(fn, flat) {
    const prev = tgt;
    tgt = T; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    tgt = prev;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (T[i]) {
          let c = T[i];
          if (!flat) {
            if (!T[i - S - 1] || !T[i - 2 * S - 1]) c = mix(c, HI, 0.3);
            else if (!T[i + S + 1] || !T[i + 2 * S + 2]) c = mix(c, LO, 0.34);
          }
          prev[i] = c;
        } else if (prev[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) prev[i] = dark(prev[i]);
      }
    }
    for (let y = by0; y <= by1; y++) T.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部品はあらかじめ描いておく
  function bake(fn) {
    const b = new Uint32Array(S * S), prev = tgt;
    tgt = b;
    fn();
    tgt = prev;
    xf(0);
    const idx = [], halo = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) {
        idx.push(i);
        const x = i % S, y = (i / S) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) halo.push(i);
    }
    return { b, idx: Int32Array.from(idx), halo: Int32Array.from(halo), box: [x0, y0, x1, y1] };
  }
  // 平行移動して重ねる（tx,ty は設計座標）
  function put(L, tx, ty, mask, maxY) {
    const ox = Math.round((tx || 0) * SC * Z), oy = Math.round((ty || 0) * SC * Z), off = oy * S + ox;
    const lim = maxY === undefined ? S * S : Math.round(SY(maxY)) * S;
    for (let k = 0; k < L.halo.length; k++) {
      const j = L.halo[k] + off;
      if (j < lim && fb[j] && (!mask || mask[j])) fb[j] = dark(fb[j]);
    }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + off, x = (i % S) + ox;
      if (x > 0 && x < S - 1 && j < lim && j >= 0 && (!mask || mask[j])) fb[j] = L.b[i];
    }
  }
  // (cx,cy) を中心に回して移動して重ねる
  function rot(L, a, cx, cy, tx, ty) {
    const px = SX(cx), py = SY(cy), mx = (tx || 0) * SC * Z, my = (ty || 0) * SC * Z;
    const c = Math.cos(a), s = Math.sin(a), bb = L.box;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + mx + u * c - v * s, Y = py + my + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1);
    x1 = Math.min(S - 2, Math.ceil(x1) + 1); y1 = Math.min(S - 2, Math.ceil(y1) + 1);
    const at = (x, y) => {
      const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
      const sx = Math.floor(px + dx * c + dy * s), sy = Math.floor(py - dx * s + dy * c);
      return sx < 0 || sy < 0 || sx >= S || sy >= S ? 0 : L.b[sy * S + sx];
    };
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, col = at(x, y);
        if (col) fb[i] = col;
        else if (fb[i] && (at(x + 1, y) || at(x, y + 1) || at(x - 1, y) || at(x, y - 1))) fb[i] = dark(fb[i]);
      }
    }
  }
  // 輪郭の後に載せる粒と光
  function glint(x, y, h, w) { post.push([Math.round(SX(x) - (w || 2) / 2), Math.round(SY(y) - (w || 2) / 2), hex(h), w || 2, 0]); }
  function spark(x, y, r, h, h2c) { post.push([Math.round(SX(x)), Math.round(SY(y)), hex(h), Math.round(r * Z * SC), hex(h2c || "ffffff")]); }
  function px(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) out[i] = fb[i];
        else {
          const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
          if (n) out[i] = dark(n);
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (!q[4]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) px(x + i, y + j, q[2]);
        continue;
      }
      px(x, y, q[4]);
      for (let k = 1; k <= q[3]; k++) {
        const c = k <= q[3] / 2 ? q[4] : q[2];
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x - 1, y - 1, q[2]); px(x + 1, y - 1, q[2]); px(x - 1, y + 1, q[2]); px(x + 1, y + 1, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  SC = 0.93;
  function bloom(r, petal, bias, eye) {
    return bake(() => part(() => {
      for (let i = 0; i < 5; i++) {
        const a = -1.57 + i * TAU / 5;
        const cx = 34 + Math.cos(a) * r * 0.62, cy = 34 + Math.sin(a) * r * 0.62;
        ell(cx, cy, r * 0.56, r * 0.56, (v, x, y, lx, ly) => {
          const d = Math.hypot(lx - 34, ly - 34) / r;
          const vein = Math.sin(Math.atan2(ly - 34, lx - 34) * 22) > 0.82 ? -0.1 : 0;
          return pick(petal, bias + (d - 0.6) * 0.5 + (v - 0.5) * 0.3 + vein, x, y);
        });
        seg(34 + Math.cos(a + 0.63) * r * 0.35, 34 + Math.sin(a + 0.63) * r * 0.35, 34 + Math.cos(a + 0.63) * r * 0.9, 34 + Math.sin(a + 0.63) * r * 0.9, 0.3, 0.3, M(petal, null, -0.24), true);
      }
      ell(34, 34, r * 0.34, r * 0.34, eye);
      seg(34, 34, 34 + r * 0.6, 34 - r * 0.6, 0.55, 0.45, M(GOLD, null, 0.1));
      for (let k = 0; k < 4; k++) disc(34 + r * 0.6 + Math.cos(k * 1.7) * r * 0.14, 34 - r * 0.6 + Math.sin(k * 1.7) * r * 0.14, 0.45, 0.45, F("fff09a"));
    }));
  }
  const redEye = M(RED, null, -0.3);
  const flowers = [
    [bloom(7, RED, 0.6, redEye), 25, 36, 0.4], [bloom(8, RED, 0.6, redEye), 42, 47, 0.7],
    [bloom(5.5, PINK, 0.68, M(RED, null, -0.1)), 19, 52, 1], [bloom(5, PINK, 0.68, M(RED, null, -0.1)), 44, 27, 0.3],
    [bloom(5, GOLD, 0.66, M(ORANGE, null, 0)), 31, 55, 1], [bloom(4.5, PINK, 0.68, M(RED, null, -0.1)), 52, 56, 1],
    [bloom(3.5, RED, 0.6, redEye), 12, 23, 0], [bloom(3.5, RED, 0.6, redEye), 55, 23, 0]
  ];
  const sleeves = bake(() => part(() => {
    poly([[23, 11], [16, 13], [6, 26], [13, 30], [22, 21]], (v, x, y, lx, ly) => pick(BLUE, v + 0.1 + Math.sin((lx + ly) * 0.9) * 0.07 + cloth(0.04)(lx, ly, x, y), x, y));
    poly([[45, 11], [52, 13], [62, 26], [55, 30], [46, 21]], (v, x, y, lx, ly) => pick(BLUE, v - 0.14 + Math.sin((lx - ly) * 0.9) * 0.07 + cloth(0.04)(lx, ly, x, y), x, y));
    seg(6.6, 25, 13, 28.6, 0.5, 0.5, M(BLUE, null, 0.32), true);
    seg(61.4, 25, 55, 28.6, 0.5, 0.5, M(BLUE, null, 0.14), true);
  }));
  const beads = [PINK, GOLD, CREAM].map((r, i) => bake(() => part(() => {
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 + i;
      ell(34 + Math.cos(a) * 1.7, 34 + Math.sin(a) * 1.7, 1.55, 1.55, M(r, null, i === 2 ? 0.14 : 0.02));
    }
    ell(34, 34, 0.9, 0.9, M(i === 1 ? ORANGE : GOLD, null, 0.04));
  })));
  const hanger = bake(() => {
    part(() => {
      seg(25, 10, 34, 13, 1.4, 1.4, M(CREAM, null, 0.12));
      seg(34, 13, 43, 10, 1.4, 1.4, M(CREAM, null, 0.04));
    });
  });
  const hook = bake(() => part(() => {
    seg(28, 7, 34, 10, 0.8, 0.8, M(WOOD, wood(0.08), 0.02));
    seg(34, 10, 40, 7, 0.8, 0.8, M(WOOD, wood(0.08), -0.08));
    ell(34, 5, 5, 2, M(WOOD, wood(0.1), 0.06));
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const puff = Math.sin(ph * 2);
    const sw = Math.sin(ph) * 3;
    const L = 9 - puff * 2 + sw, R = 59 + puff * 2 + sw;
    put(sleeves);
    part(() => {
      const pts = [[23, 10], [45, 10], [47, 24], [52, 40], [R, 58]];
      for (let i = 1; i < 6; i++) {
        const u = i / 6;
        pts.push([R + (L - R) * u, 59 + Math.sin(ph * 3 + u * 11) * 2 + (i % 2 ? 3 : 0)]);
      }
      pts.push([L, 58], [16, 40], [21, 24]);
      poly(pts, (v, x, y, lx, ly) => {
        const fold = Math.sin((lx - 34) / (6 + (ly - 10) * 0.12) * 2.4 + ph + (ly > 40 ? 0.4 : 0));
        return pick(BLUE, 0.52 + fold * 0.16 + (lx < 20 ? 0.16 : 0) + cloth(0.035)(lx, ly, x, y), x, y);
      });
    });
    for (const fl of flowers) put(fl[0], fl[1] + sw * fl[3] - 34, fl[2] - 34);
    put(hanger);
    const swing = Math.sin(ph * 2) * 2;
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, s = Math.sin(u * Math.PI);
      put(beads[i % 3], 23 + u * 22 + s * swing - 34, 10 + s * 19 + (1 - s) * 0.5 - 34);
    }
    put(hook);
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 3 + u * 10, y = 36 + i * 7 + Math.sin(u * 6) * 2;
      for (let k = 0; k < 4; k += 0.45) glint(x + k, y - Math.max(0, k - 2.4) * 0.6, k < 2.4 ? "6fc0f5" : "c4ecff", 3);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return muumuu_dress_hi;
},
function(){
const music_player_hi = (() => {
  // 携帯音楽プレーヤー　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), T = new Uint32Array(S * S);
  let tgt = fb, post = [];
  let SC = 1, VX = 0, VY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function pk(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pk(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pk((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (u + (((b >> 16) & 255) - u) * t) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map(hex), r = new Uint32Array(18);
    for (let i = 0; i < 18; i++) {
      const f = i / 17 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.round((v + (B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47) * 0.065) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 素材の色階調（暗→明）
  const RED = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8");
  const GOLD = ramp("4a2806 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const SKIN = ramp("5e3c34 94685a b98a72 e8b896 ffd9b8 fff4e4");
  const GRAY = ramp("1c1b2e 3b3a52 5d6079 8b91a8 bcc3d4 e4e9f2 ffffff");
  const BLUE = ramp("0c1844 1c3a7a 2558b8 3a86e0 6fc0f5 c4ecff f2fcff");
  const GREEN = ramp("0a2620 1f5a3a 2f8a45 56b84a a6e068 e4f8b0");
  const WOOD = ramp("22100e 4a2418 7a3d22 a8622f d08f4a eeba72 ffe0a8");
  const PURPLE = ramp("220a40 4b2170 7b3fb0 b070e0 dcb8fa");
  const PINK = ramp("4e0c34 8c2456 b8336a ee6a9a ffb0cc ffe6f0");
  const TEAL = ramp("1c3c40 3d7a70 5fa395 93ccb8 c8ecda f4fff8");
  const ORANGE = ramp("4e1806 8a3010 b5481a f07a22 ffaa4a ffdc98");
  const CREAM = ramp("76625e a8928a d4c4b4 f0e4d4 fff4e4 ffffff");

  // 塗り: (明るさ, x, y, lx, ly) => 色
  function M(r, tex, bias, con) {
    const b = bias || 0, k = con === undefined ? 1 : con;
    return (v, x, y, lx, ly) => pick(r, 0.5 + (v - 0.5) * k + b + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function F(h) { const c = hex(h); return () => c; }
  const grit = k => (lx, ly) => (h2(Math.floor(lx * 2.4), Math.floor(ly * 2.4)) - 0.5) * k;
  const mott = (s, k) => (lx, ly) => (vn(lx * s, ly * s) - 0.5) * k;
  const wood = k => (lx, ly) => Math.sin(ly * 4.4 + vn(lx * 0.22, ly * 0.8) * 8) * k + (h2(Math.floor(lx * 1.2), Math.floor(ly * 2.4)) - 0.5) * k;
  const brush = k => (lx, ly) => (vn(lx * 0.18, ly * 2.6) - 0.5) * k;
  const cloth = k => (lx, ly, x, y) => ((x + y) & 3) === 0 ? -k : ((x - y) & 3) === 0 ? k * 0.6 : 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const SX = v => ((v + 0.5 - 34) * SC + 34 + VX) * Z;
  const SY = v => ((v + 0.5 - 34) * SC + 34 + VY) * Z;
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const U = SX(OX + TX + cx * CA - cy * SA), V = SY(OY + TY + cx * SA + cy * CA);
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > g) g = V;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(g) + 1);
    if (xa > xb || ya > yb) return;
    if (tgt === T) { if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb; }
    const inv = 1 / (Z * SC), kx = 34 - (34 + VX) / SC - 0.5 - OX - TX, ky = 34 - (34 + VY) / SC - 0.5 - OY - TY;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) * inv + ky;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && !tgt[i]) continue;
        const dx = (x + 0.5) * inv + kx;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (c) tgt[i] = c;
      }
    }
  }
  function lit(nx, ny, nz) { return 0.2 + 0.75 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : P(lit(nx, ny, Math.sqrt(1 - d)), x, y, lx, ly);
    }, over);
  }
  // 平らな円盤
  function disc(cx, cy, rx, ry, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : P(0.56 - 0.14 * nx - 0.2 * ny, x, y, lx, ly);
    }, over);
  }
  function ring(cx, cy, rx, ry, w, P, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry, e = ax * ax + ay * ay;
      if (e > 1) return 0;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return 0;
      const r = Math.sqrt(e), s = Math.max(-1, Math.min(1, (r - (1 - w / rx / 2)) / (w / rx / 2)));
      return P(lit(ax / r * s, ay / r * s, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, P, over) {
    const R = Math.max(r0, r1) + 0.5, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = Math.sqrt(d2) / r, side = (ly - y0) * ax - (lx - x0) * ay >= 0 ? s : -s;
      return P(lit(-ay / len * side, ax / len * side, Math.sqrt(1 - s * s)), x, y, lx, ly);
    }, over);
  }
  function line(p, r, P, over) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, P, over); }
  function poly(p, P, over) {
    let a = 1e9, b = 1e9, e = -1e9, g = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    const w = e - a || 1, h = g - b || 1;
    shape(a, b, e, g, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? P(0.57 - 0.22 * ((lx - a) / w - 0.5) - 0.3 * ((ly - b) / h - 0.5), x, y, lx, ly) : 0;
    }, over);
  }
  function rrect(x0, y0, w, h, r, P, over) {
    const a = x0 - 0.5, b = y0 - 0.5, cx = a + w / 2, cy = b + h / 2;
    shape(a, b, a + w, b + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      if (qx > r || qy > r || (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r)) return 0;
      return P(0.57 - 0.2 * ((lx - cx) / w) - 0.34 * ((ly - cy) / h), x, y, lx, ly);
    }, over);
  }
  const dark = c => pk(14 + (c & 255) * 0.26 | 0, 8 + ((c >> 8) & 255) * 0.2 | 0, 26 + ((c >> 16) & 255) * 0.27 | 0);
  const HI = hex("fff6d8"), LO = hex("2a0e38");
  // 部品を重ねる（境目の輪郭と縁の立体感をつける）
  function part(fn, flat) {
    const prev = tgt;
    tgt = T; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    tgt = prev;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (T[i]) {
          let c = T[i];
          if (!flat) {
            if (!T[i - S - 1] || !T[i - 2 * S - 1]) c = mix(c, HI, 0.3);
            else if (!T[i + S + 1] || !T[i + 2 * S + 2]) c = mix(c, LO, 0.34);
          }
          prev[i] = c;
        } else if (prev[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) prev[i] = dark(prev[i]);
      }
    }
    for (let y = by0; y <= by1; y++) T.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部品はあらかじめ描いておく
  function bake(fn) {
    const b = new Uint32Array(S * S), prev = tgt;
    tgt = b;
    fn();
    tgt = prev;
    xf(0);
    const idx = [], halo = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) {
        idx.push(i);
        const x = i % S, y = (i / S) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) halo.push(i);
    }
    return { b, idx: Int32Array.from(idx), halo: Int32Array.from(halo), box: [x0, y0, x1, y1] };
  }
  // 平行移動して重ねる（tx,ty は設計座標）
  function put(L, tx, ty, mask, maxY) {
    const ox = Math.round((tx || 0) * SC * Z), oy = Math.round((ty || 0) * SC * Z), off = oy * S + ox;
    const lim = maxY === undefined ? S * S : Math.round(SY(maxY)) * S;
    for (let k = 0; k < L.halo.length; k++) {
      const j = L.halo[k] + off;
      if (j < lim && fb[j] && (!mask || mask[j])) fb[j] = dark(fb[j]);
    }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + off, x = (i % S) + ox;
      if (x > 0 && x < S - 1 && j < lim && j >= 0 && (!mask || mask[j])) fb[j] = L.b[i];
    }
  }
  // (cx,cy) を中心に回して移動して重ねる
  function rot(L, a, cx, cy, tx, ty) {
    const px = SX(cx), py = SY(cy), mx = (tx || 0) * SC * Z, my = (ty || 0) * SC * Z;
    const c = Math.cos(a), s = Math.sin(a), bb = L.box;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + mx + u * c - v * s, Y = py + my + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1);
    x1 = Math.min(S - 2, Math.ceil(x1) + 1); y1 = Math.min(S - 2, Math.ceil(y1) + 1);
    const at = (x, y) => {
      const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
      const sx = Math.floor(px + dx * c + dy * s), sy = Math.floor(py - dx * s + dy * c);
      return sx < 0 || sy < 0 || sx >= S || sy >= S ? 0 : L.b[sy * S + sx];
    };
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, col = at(x, y);
        if (col) fb[i] = col;
        else if (fb[i] && (at(x + 1, y) || at(x, y + 1) || at(x - 1, y) || at(x, y - 1))) fb[i] = dark(fb[i]);
      }
    }
  }
  // 輪郭の後に載せる粒と光
  function glint(x, y, h, w) { post.push([Math.round(SX(x) - (w || 2) / 2), Math.round(SY(y) - (w || 2) / 2), hex(h), w || 2, 0]); }
  function spark(x, y, r, h, h2c) { post.push([Math.round(SX(x)), Math.round(SY(y)), hex(h), Math.round(r * Z * SC), hex(h2c || "ffffff")]); }
  function px(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) out[i] = fb[i];
        else {
          const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
          if (n) out[i] = dark(n);
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (!q[4]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) px(x + i, y + j, q[2]);
        continue;
      }
      px(x, y, q[4]);
      for (let k = 1; k <= q[3]; k++) {
        const c = k <= q[3] / 2 ? q[4] : q[2];
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x - 1, y - 1, q[2]); px(x + 1, y - 1, q[2]); px(x - 1, y + 1, q[2]); px(x + 1, y + 1, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  SC = 0.93;
  const player = bake(() => {
    part(() => {
      const c = M(CREAM, null, 0.14);
      line([[39, 58], [44, 63], [52, 62], [53, 54], [50, 46], [50, 38]], 1, c);
      line([[52, 54], [58, 50], [59, 44], [58, 38]], 1, c);
    });
    part(() => {
      rrect(9, 5, 33, 56, 7, (v, x, y, lx, ly) => {
        let t = lx < 12 ? 0.82 : lx > 38 || ly > 57.5 ? 0.24 : lx > 35 ? 0.4 : 0.62 - (ly - 33) * 0.004;
        return pick(TEAL, t + (vn(lx * 2.6, ly * 0.14) - 0.5) * 0.09, x, y);
      });
      seg(13, 9, 13, 55, 0.5, 0.5, M(TEAL, null, 0.4), true);
    });
    part(() => {
      rrect(13, 9, 25, 19, 2, M(GRAY, null, -0.24, 0.6));
      rrect(15, 11, 21, 15, 0.5, (v, x, y, lx, ly) => pick(BLUE, 0.18 + (ly - 11) * 0.012 + (lx + ly < 33 ? 0.08 : 0), x, y));
      rrect(17, 13, 7, 7, 0.8, M(PINK, null, 0.02), true);
      ell(20.5, 16.5, 2.5, 2.5, M(GOLD, null, 0.14), true);
      disc(20.5, 16.5, 0.6, 0.6, F("8a5412"), true);
      rrect(26, 14, 8, 1, 0.3, F("c4ecff"), true); rrect(26, 16.6, 6, 1, 0.3, F("6fc0f5"), true);
      rrect(17, 23, 17, 1, 0.3, F("5d6079"), true);
    });
    part(() => {
      ell(25.5, 44, 13.5, 13.5, M(GRAY, null, 0.2));
      disc(25.5, 44, 12.5, 12.5, M(CREAM, grit(0.04), 0.2, 0.6));
    });
  });
  const hub = bake(() => part(() => {
    ell(25.5, 44, 5.8, 5.8, M(GRAY, null, 0.14, 0.9));
    ring(25.5, 44, 4.4, 4.4, 0.6, M(GRAY, null, 0.04), true);
    rrect(24, 33.2, 4, 1.2, 0.4, F("5d6079"));
    poly([[22, 54.4], [25, 52], [25, 56.8]], F("5d6079")); poly([[29, 54.4], [26, 52], [26, 56.8]], F("5d6079"));
    for (const d of [[15.4, 1], [35.6, -1]]) {
      poly([[d[0] - d[1] * 1.4, 44], [d[0] + d[1] * 0.6, 42.4], [d[0] + d[1] * 0.6, 45.6]], F("5d6079"));
      rrect(d[0] + d[1] * 0.8 - 0.3, 42.8, 0.8, 2.6, 0.2, F("5d6079"));
    }
  }));
  const bud = bake(() => part(() => {
    seg(34, 35, 34, 43, 1.9, 1.6, M(GRAY, null, 0.24));
    ell(33, 34, 4.6, 4.8, M(CREAM, null, 0.12));
    ell(31, 34, 1.9, 3.1, M(GRAY, null, -0.02));
    for (let k = -2; k <= 2; k++) disc(31, 34 + k, 1.3, 0.25, F("3b3a52"), true);
    disc(34, 31.6, 1.2, 0.9, F("ffffff"), true);
  }));
  const notes = [PINK, GOLD, BLUE].map(r => bake(() => part(() => {
    const c = M(r, null, 0.04);
    ell(34, 38, 2.5, 1.9, c);
    rrect(35.8, 31, 1.2, 8, 0.4, c);
    seg(36.4, 31.6, 39, 33.6, 0.9, 0.6, c);
    seg(39, 33.6, 38.4, 36, 0.6, 0.3, c);
  })));

  function scene(f) {
    const ph = f * TAU / N;
    put(player);
    for (let i = 0; i < 4; i++) {
      const h = 1 + 2.5 * Math.abs(Math.sin(ph * 2 + i * 1.3));
      rrect(26 + i * 2.2, 22 - h, 1.4, h, 0.2, M(GREEN, (lx, ly) => (ly * 1.2) % 1 < 0.3 ? -0.3 : 0, 0.18));
    }
    rrect(17, 23, 1 + f / N * 16, 1, 0.3, F("ffcb3d"));
    seg(17.6 + f / N * 16, 23, 17.6 + f / N * 16, 23, 1, 1, F("fff09a"));
    const a = ph * 2;
    shape(12, 31, 39, 57, (lx, ly, x, y) => {
      const dx = lx - 25.5, dy = ly - 44, r = Math.hypot(dx, dy);
      if (r < 7 || r > 12.2) return 0;
      let d = (a - Math.atan2(dy, dx)) % TAU;
      if (d < 0) d += TAU;
      return d < 2.1 ? pick(BLUE, 0.62 + d * 0.17 + (r > 11 ? -0.08 : 0), x, y) : 0;
    }, true);
    put(hub);
    put(bud, 49 - 33, 33 - 34);
    put(bud, 59 - 33, 33 - 34);
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const x = 48 + Math.sin(t * 7 + i) * 4 + i * 2, y = 23 - t * 16;
      put(notes[i], x - 34, y - 34);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return music_player_hi;
}
]);
