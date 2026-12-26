window.pixelBatch("5651-hi",[
function(){
const muscle_fiber_hi = (() => {
  // 束になった筋繊維　12fps・48コマ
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

  const tendon = M(CREAM, (lx, ly) => Math.sin(ly * 4.2 + vn(lx * 0.3, ly) * 3) * 0.08);

  const cache = [];
  function scene(f) {
    const key = Math.min(f, N - f);
    if (!cache[key]) {
      render(key);
      cache[key] = { px: fb.slice(), post: post.slice() };
    } else {
      fb.set(cache[key].px);
      for (const q of cache[key].post) post.push(q);
    }
  }
  function render(f) {
    const s = 0.5 - 0.5 * Math.cos(f * TAU / N);
    const k = s * s * (3 - 2 * s);
    const half = 21 - 6 * k, R = 12 + 5.5 * k, L = 34 - half, Rx = 34 + half - 4;
    xf(-0.55, 34, 34);
    part(() => {
      seg(L - 11, 34, L + 5, 34, 1, 5.2, tendon);
      seg(L - 9, 35.2, L + 4, 36, 0.4, 0.8, M(PINK, null, 0.15));
      seg(L - 9, 33.6, L + 4, 31.8, 0.3, 0.7, M(PINK, null, 0.25));
    });
    const hh = lx => {
      const u = (lx - 34) / (half + 1);
      return R * (0.45 + 0.55 * Math.sqrt(Math.max(0, 1 - u * u)));
    };
    part(() => {
      const gap = 3.1 - 1.0 * k;
      shape(L, 34 - R, Rx, 34 + R, (lx, ly, x, y) => {
        const q = (ly - 34) / hh(lx);
        if (lx < L || lx > Rx || Math.abs(q) > 1) return 0;
        const th = Math.asin(q);
        const band = th * 3.1 + 10.5 + vn(lx * 0.12, th * 2) * 0.25;
        const fr = band - Math.floor(band);
        const n = Math.floor(band);
        let v = lit(0, q, Math.sqrt(1 - q * q)) * 0.82 + 0.04;
        v += Math.sin(fr * Math.PI) * 0.2 - 0.1;
        if (fr < 0.11) v -= 0.3;
        const st = (lx - L + Math.abs(q) * 3 + n * 1.3 + 60) % gap;
        if (st < 0.55) v -= 0.13; else if (st < 1.1) v += 0.06;
        v += (vn(lx * 0.35, band * 5) - 0.5) * 0.16;
        const u = (lx - L) / (Rx - L);
        if (u < 0.14) return mix(pick(RED, v, x, y), pick(CREAM, v + 0.1, x, y), (0.14 - u) / 0.14);
        return pick(RED, v, x, y);
      });
    });
    const h = hh(Rx) + 0.5;
    part(() => {
      disc(Rx, 34, 6.5, h, M(RED, mott(1.4, 0.2), -0.34));
      ring(Rx, 34, 6.5, h, 0.9, M(CREAM, null, -0.1));
    });
    const spots = [[-2.2, -0.62, 0], [2, -0.45, 1], [-2.8, -0.02, 0], [2.6, 0.18, 4], [-2.2, 0.6, 0], [1.6, 0.66, 2], [0, -0.14, 3], [0.6, 0.3, 0], [-0.4, -0.76, 0], [-0.2, 0.82, 0]];
    for (const p of spots) {
      const x = Rx + p[0], y = 34 + p[1] * h, r = h * (p[2] ? 0.23 : 0.15);
      part(() => {
        const len = p[2] ? p[2] + 1 : 0;
        if (len) seg(x, y, x + len, y, r, r, M(RED, brush(0.16), -0.02));
        ell(x + len, y, p[2] ? 2.4 : 1.9, r + 0.2, M(RED, mott(2.2, 0.25), 0.18));
        ell(x + len, y, 0.9, r * 0.35, M(PINK, null, 0.2));
      });
    }
    xf(0);
    if (k > 0.75) {
      for (const p of [[13, 18], [20, 12], [49, 55], [55, 49]]) {
        const dx = p[0] < 34 ? -1 : 1, dy = p[1] < 34 ? -1 : 1;
        for (let i = 0; i < 9; i++) glint(p[0] + dx * i * 0.45, p[1] + dy * i * 0.45, i < 5 ? "ffcb3d" : "fff09a", i < 6 ? 3 : 2);
      }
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
return muscle_fiber_hi;
},
function(){
const pickup_sticks_hi = (() => {
  // そっと抜く棒崩し　12fps・48コマ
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

  const bluS = [BLUE, 0], grnS = [GREEN, 0], ylwS = [GOLD, 0], redS = [RED, 0], purS = [PURPLE, 0.04], orgS = [ORANGE, 0], pnkS = [PINK, 0];
  function stick(ax, ay, bx, by, st) {
    const x0 = 34 + (ax - 34) * 0.91, x1 = 34 + (bx - 34) * 0.91;
    const dx = x1 - x0, dy = by - ay, len = Math.hypot(dx, dy);
    return bake(() => part(() => {
      seg(x0, ay, x1, by, 1.65, 1.65, (v, x, y, lx, ly) => {
        const t = ((lx - x0) * dx + (ly - ay) * dy) / (len * len);
        let w = v + st[1] + Math.sin(t * len * 2.1 + vn(lx, ly) * 2) * 0.035 + (h2(x, y) - 0.5) * 0.05;
        if (t < 0.1 || t > 0.9) w -= 0.26;
        else if (t < 0.125 || t > 0.875) return pick(CREAM, v, x, y);
        return pick(st[0], w, x, y);
      });
      seg(x0 + dx * 0.16, ay + dy * 0.16 - 0.75, x0 + dx * 0.6, ay + dy * 0.6 - 0.75, 0.22, 0.22, M(st[0], null, 0.4));
    }));
  }
  const specs = [
    [6, 53, 55, 45, bluS], [11, 35, 50, 62, grnS], [6, 45, 54, 60, ylwS, 1], [19, 61, 46, 31, redS, 2],
    [9, 61, 58, 52, purS], [14, 43, 61, 49, orgS, 3], [8, 57, 39, 34, ylwS], [33, 62, 60, 39, bluS, 4], [5, 48, 36, 62, redS]
  ];
  const layers = specs.map(p => {
    const make = w => {
      let [ax, ay, bx, by] = p;
      if (p[5] === 1) { ax += w; bx += w; } else if (p[5] === 2) by += w; else if (p[5] === 3) ay -= w; else if (p[5] === 4) by -= w;
      return stick(ax, ay, bx, by, p[4]);
    };
    return p[5] ? [make(-1), make(0), make(1)] : [make(0)];
  });
  const pulled = stick(13, 58, 43, 28, pnkS);
  const hand = bake(() => {
    const tx = 40, ty = 31, sk = M(SKIN, mott(0.6, 0.08), 0.05), crease = M(SKIN, null, -0.2);
    // 握りこんだ中指・薬指・小指
    for (let i = 2; i >= 0; i--) part(() => {
      seg(tx + 12.6 + i * 0.5, ty - 10.5 + i * 2.7, tx + 8.6 + i * 0.6, ty - 6.6 + i * 2.5, 1.9 - i * 0.12, 1.55 - i * 0.12, M(SKIN, null, -0.04 - i * 0.03));
    });
    part(() => {
      ell(tx + 11, ty - 11, 4.7, 4.3, sk);
      seg(tx + 11.5, ty - 12, tx + 14, ty - 13.6, 3.4, 3.4, sk);
    });
    // 人さし指
    part(() => {
      seg(tx + 9.5, ty - 12.6, tx + 4.4, ty - 11, 2.7, 2.1, sk);
      seg(tx + 4.4, ty - 11, tx + 3.3, ty - 4.6, 2.1, 1.5, sk);
      ell(tx + 3.1, ty - 4.8, 0.8, 1.2, M(PINK, null, 0.3), true);
      seg(tx + 3.2, ty - 9.4, tx + 5.6, ty - 8.8, 0.28, 0.28, crease, true);
    });
    // 親指
    part(() => {
      seg(tx + 11, ty - 8, tx + 8.4, ty - 2.4, 2.7, 2.1, sk);
      seg(tx + 8.4, ty - 2.4, tx + 3.2, ty + 1.6, 2.1, 1.5, sk);
      ell(tx + 3.6, ty + 1.3, 1.2, 0.9, M(PINK, null, 0.3), true);
      seg(tx + 7, ty - 3.6, tx + 9.6, ty - 1.8, 0.28, 0.28, crease, true);
    });
    // そで口
    part(() => {
      seg(tx + 13.6, ty - 13.6, tx + 15.6, ty - 15, 4.5, 4.5, M(BLUE, cloth(0.1), -0.04));
      seg(tx + 11.6, ty - 17, tx + 15.8, ty - 11, 0.8, 0.8, M(BLUE, null, 0.26));
    });
  });

  function scene(f) {
    const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    const off = (f < 36 ? ease((f - 8) / 22) : 1 - ease((f - 36) / 11)) * 10;
    const wob = f >= 14 && f < 36 ? Math.round(Math.sin(f * 1.9) * (1 - (f - 14) / 22)) : 0;
    for (const l of layers) put(l.length > 1 ? l[wob + 1] : l[0]);
    const mx = off * 0.65;
    put(pulled, mx, -mx);
    put(hand, mx, -mx);
    if (f >= 24 && f < 34) {
      spark(12, 24, f < 29 ? 2.4 : 1.4, "ffcb3d", "fff09a");
      spark(57, 34, f < 29 ? 1.4 : 2.4, "ffcb3d", "fff09a");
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
return pickup_sticks_hi;
},
function(){
const papasan_chair_hi = (() => {
  // 丸い籐のお椀椅子　12fps・48コマ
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

  // 籐の編み目
  const weave = (v, x, y, lx, ly) => {
    const a = (lx + ly) / 2.3, b = (lx - ly) / 2.3;
    const over = (Math.floor(a) + Math.floor(b)) & 1;
    const fr = over ? a - Math.floor(a) : b - Math.floor(b);
    const other = over ? b - Math.floor(b) : a - Math.floor(a);
    let w = v * 0.7 + 0.1 + Math.sin(fr * Math.PI) * 0.3;
    if (other < 0.14 || other > 0.86) w -= 0.16;
    if (fr < 0.12) w -= 0.2;
    return pick(WOOD, w + (vn(lx * 1.6, ly * 1.6) - 0.5) * 0.1, x, y);
  };
  const rattan = M(WOOD, (lx, ly) => Math.sin((lx + ly * 0.6) * 2.4) * 0.05 + (h2(Math.floor(lx * 2), Math.floor(ly * 2)) - 0.5) * 0.08, 0.1);
  const back = bake(() => {
    part(() => {
      ell(34, 58, 18, 6, rattan);
      disc(34, 57, 13, 3, M(WOOD, wood(0.06), -0.34));
      ring(34, 57, 13.6, 3.6, 0.9, M(WOOD, null, 0.16));
    });
    part(() => {
      poly([[20, 43], [48, 43], [42, 51], [48, 58], [20, 58], [26, 51]], M(WOOD, null, -0.36));
      for (const p of [[21, 43, 46, 58], [47, 43, 22, 58], [28, 44, 40, 58], [40, 44, 28, 58]]) seg(p[0], p[1], p[2], p[3], 1.4, 1.4, rattan);
      seg(24, 51, 44, 51, 2.1, 2.1, weave);
      for (let x = 25; x <= 43; x += 3.6) seg(x, 49.2, x + 0.8, 52.8, 0.4, 0.4, M(WOOD, null, 0.3));
    });
    part(() => {
      ell(34, 30, 27.5, 21.5, M(WOOD, mott(0.5, 0.1), -0.1));
      ring(34, 30, 26.5, 20.5, 3.4, weave);
      ring(34, 30, 27.8, 21.8, 1.7, (v, x, y, lx, ly) => {
        const t = Math.atan2((ly - 30) * 1.28, lx - 34) * 22;
        return pick(WOOD, v + 0.18 - (Math.sin(t) > 0.75 ? 0.28 : 0), x, y);
      });
    });
  });
  const linen = M(TEAL, (lx, ly, x, y) => cloth(0.07)(lx, ly, x, y) + (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.08, 0.04, 0.9);

  function scene(f) {
    const ph = f * TAU / N;
    const dip = 1.8 - 1.8 * Math.cos(ph * 2);
    put(back);
    part(() => {
      const cy = 27 + dip, ry = 17 - dip * 0.4;
      ell(34, cy, 23.5, ry, (v, x, y, lx, ly) => {
        const dx = lx - 34, dy = (ly - cy) * 23.5 / ry, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - ph / 3;
        const crease = Math.pow(Math.abs(Math.cos(a * 3)), 14) * Math.max(0, 1 - Math.abs(r - 9) / 10);
        return linen(v - crease * 0.22, x, y, lx, ly);
      });
      ring(34, cy, 21, ry - 2.6, 0.8, (v, x, y, lx, ly) => pick(TEAL, ly < cy ? 0.26 : 0.2, x, y), true);
      ring(34, cy + 0.8, 21, ry - 2.6, 0.5, M(TEAL, null, 0.28), true);
      for (let i = 0; i < 6; i++) {
        const a = ph / 3 + i * TAU / 6;
        const x = 34 + Math.cos(a) * 13, y = cy + Math.sin(a) * (ry * 0.5);
        ell(x, y, 2.3, 1.7, M(TEAL, null, -0.3));
        ell(x, y - 0.2, 1.3, 1, M(TEAL, null, 0.02));
      }
      ell(34, cy, 3.4, 2.6, M(TEAL, null, -0.24));
      ell(33.6, cy - 0.4, 2, 1.4, M(TEAL, null, 0.08));
      seg(17, cy - 6, 25, cy - 11, 1.1, 0.5, M(TEAL, null, 0.4), true);
    });
    if (dip >= 3) {
      for (let i = 0; i < 7; i++) {
        glint(5 + i * 0.45, 16 + i * 0.45, "fff4e4");
        glint(63 - i * 0.45, 16 + i * 0.45, "fff4e4");
      }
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
return papasan_chair_hi;
},
function(){
const sujeonggwa_hi = (() => {
  // 肉桂と干し柿の水正果　12fps・48コマ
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

  // 青磁の釉と貫入
  const celadon = bias => (v, x, y, lx, ly) => {
    let w = v + bias + (vn(lx * 0.25, ly * 0.25) - 0.5) * 0.1;
    const c = vn(lx * 0.55 + 3, ly * 0.55);
    if (Math.abs(c - 0.5) < 0.014) w -= 0.16;
    return pick(TEAL, w, x, y);
  };
  const vessel = bake(() => {
    part(() => {
      ell(34, 57, 13, 5, celadon(-0.04));
      seg(23, 57.5, 45, 57.5, 0.4, 0.4, M(TEAL, null, -0.3), true);
    });
    part(() => {
      shape(5, 28, 63, 58, (lx, ly, x, y) => {
        const nx = (lx - 34) / 29, ny = (ly - 28) / 29, d = nx * nx + ny * ny;
        if (d > 1 || ly < 28) return 0;
        return celadon(0.02)(lit(nx, ny * 0.6, Math.sqrt(1 - d)), x, y, lx, ly);
      });
      seg(11, 37, 16.5, 48, 1.2, 0.5, M(TEAL, null, 0.44), true);
      for (const x of [22, 34, 46]) {
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6;
          disc(x + Math.cos(a) * 2.7, 45.5 + Math.sin(a) * 1.7, 1.25, 0.95, M(TEAL, null, 0.3), true);
        }
        disc(x, 45.5, 1, 0.8, M(TEAL, null, -0.24), true);
        disc(x - 6, 44, 0.7, 0.6, M(TEAL, null, -0.2), true);
        disc(x + 6, 44, 0.7, 0.6, M(TEAL, null, -0.2), true);
      }
      ring(34, 28, 27.6, 24.5, 0.6, M(TEAL, null, -0.18), true);
    });
    part(() => {
      disc(34, 28, 29, 13, celadon(0.24));
      ring(34, 28, 29, 13, 2, celadon(0.12));
      disc(34, 29, 25, 10, M(TEAL, null, -0.1));
      disc(34, 30, 24, 9, M(WOOD, null, -0.2));
      disc(34, 31, 22, 7.5, M(ORANGE, (lx, ly) => (vn(lx * 0.18, ly * 0.4) - 0.5) * 0.14 - Math.max(0, lx - 34) * 0.006, -0.24));
      seg(17, 27.5, 25, 24, 0.55, 0.55, M(GOLD, null, 0.1), true);
      seg(15, 30, 15.5, 31, 0.5, 0.5, M(GOLD, null, 0.14), true);
    });
  });
  const persimmon = bake(() => part(() => {
    ell(29, 28, 10, 6.5, M(ORANGE, mott(0.8, 0.18), 0.02));
    for (let i = 0; i < 18; i++) {
      const a = h2(i, 3) * TAU, d = 3 + h2(i, 9) * 5.5;
      disc(29 + Math.cos(a) * d, 28 + Math.sin(a) * d * 0.62, 0.55, 0.4, M(CREAM, null, 0.15), true);
    }
    for (let i = 0; i < 5; i++) {
      const a = -1.57 + i * TAU / 5;
      seg(29, 27, 29 + Math.cos(a) * 4.8, 27 + Math.sin(a) * 3, 1.3, 0.3, M(WOOD, null, -0.02));
    }
    ell(29, 27, 1.3, 1, M(WOOD, null, -0.2));
  }));
  const nut = bake(() => part(() => {
    ell(34, 34, 2.8, 1.7, M(CREAM, mott(1.6, 0.2), 0.06));
    seg(32.4, 34.6, 35.2, 33.6, 0.3, 0.3, M(GOLD, null, 0), true);
  }));
  const bark = bake(() => part(() => {
    seg(44, 27, 55, 21, 2.1, 2.1, M(WOOD, (lx, ly) => Math.sin((lx * 0.5 + ly) * 3.5 + vn(lx * 0.6, ly * 0.6) * 5) * 0.11));
    ell(55, 21, 1.7, 1.9, M(WOOD, null, 0.2));
    ell(55.2, 21, 0.9, 1.1, M(WOOD, null, -0.32));
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.sin(ph * 2);
    put(vessel);
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 24) % N) / N;
      const rx = 8 + t * 14, ry = 3.4 + t * 4;
      ring(34, 31, Math.min(rx, 21.5), Math.min(ry, 7.2), 0.6, M(ORANGE, null, t < 0.6 ? 0.18 : 0.02), true);
    }
    put(persimmon, 0, bob);
    for (const n of [[47, 28, 0], [43, 34, 16], [50, 33, 32], [18, 33, 8]]) {
      put(nut, n[0] - 34 + Math.cos(ph + n[2]) * 1.5, n[1] - 34 + Math.sin(ph + n[2]));
    }
    put(bark, 0, -bob);
    if (f % 24 < 8) spark(12, 27, f % 24 < 4 ? 2.4 : 1.2, "fff4e4");
    if ((f + 12) % 24 < 8) spark(52, 47, 1.4, "c8ecda");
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
return sujeonggwa_hi;
},
function(){
const toy_camera_hi = (() => {
  // 子ども用トイカメラ　12fps・48コマ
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

  const plastic = (r, b) => M(r, mott(0.12, 0.05), b);
  function star(cx, cy, r, P) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * 0.45 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    poly(p, P);
  }
  const photo = bake(() => part(() => {
    rrect(19, 37, 30, 25, 1, M(CREAM, grit(0.04), 0.22));
    rrect(22, 40, 24, 17, 0.5, M(BLUE, (lx, ly) => (ly - 48) * 0.035, -0.22, 0.4));
    for (let i = 0; i < 16; i++) disc(23 + h2(i, 1) * 22, 41 + h2(i, 2) * 15, 0.45, 0.45, F("e4f4ff"));
    star(34, 50, 8, M(GOLD, null, 0.04));
    star(33.3, 49.3, 4.4, M(GOLD, null, 0.26));
    seg(27, 59.5, 41, 59.5, 0.35, 0.35, M(GRAY, null, 0.2));
  }));
  const button = y => bake(() => part(() => {
    rrect(43, y, 14, 10, 3, plastic(RED, 0.02));
    seg(45.5, y + 1.4, 52, y + 1.4, 0.6, 0.6, M(RED, null, 0.36), true);
  }));
  const btnUp = button(4), btnDown = button(7);
  const front = bake(() => {
    part(() => {
      rrect(9, 7, 17, 9, 3, plastic(BLUE, 0.06));
      rrect(12, 8.5, 11, 3, 1, M(BLUE, null, -0.22));
    });
    part(() => {
      rrect(5, 12, 58, 32, 9, plastic(GOLD, 0.02));
      seg(11, 15, 40, 14.6, 0.7, 0.7, M(GOLD, null, 0.34), true);
      seg(8, 20, 8, 31, 0.6, 0.6, M(GOLD, null, 0.3), true);
      seg(9, 33, 59, 33, 0.3, 0.3, M(GOLD, null, -0.14), true);
    });
    part(() => {
      rrect(5, 35, 58, 9, 4, plastic(BLUE, 0));
      seg(8, 36.5, 60, 36.5, 0.5, 0.5, M(BLUE, null, 0.24), true);
      for (let x = 49; x < 60; x += 2.4) seg(x, 39, x - 1, 42, 0.45, 0.45, M(BLUE, null, -0.24), true);
      rrect(19, 41, 30, 1.2, 0.4, F("1a1030"));
    });
    part(() => {
      ell(31, 29, 14, 14, M(BLUE, mott(0.3, 0.06), -0.06));
      ring(31, 29, 12.6, 12.6, 0.6, M(BLUE, null, -0.2));
    });
    part(() => {
      ell(31, 29, 10, 10, M(GRAY, null, 0));
      ring(31, 29, 9.4, 9.4, 1.6, (v, x, y, lx, ly) => pick(GRAY, v + (Math.sin(Math.atan2(ly - 29, lx - 31) * 28) > 0 ? 0.12 : -0.12), x, y));
      disc(31, 29, 6.8, 6.8, M(BLUE, null, -0.4));
      ell(31, 29, 5.6, 5.6, M(BLUE, null, -0.26));
      ring(31, 29, 3.8, 3.8, 0.7, M(PURPLE, null, 0.04));
      ell(31, 29, 2.4, 2.4, M(BLUE, null, -0.4));
      ell(28.4, 26.2, 1.8, 1.7, F("ffffff"));
      disc(34, 32.2, 0.8, 0.8, F("6fc0f5"));
      disc(34.6, 26.6, 0.45, 0.45, F("c4ecff"));
    });
    ell(10.5, 20, 2.6, 2.6, M(RED, null, 0.06));
    disc(9.8, 19.2, 0.7, 0.7, F("ffc0a8"));
    ell(10, 28, 1.7, 1.7, M(CREAM, null, 0.1));
  });
  const flash = on => bake(() => part(() => {
    rrect(48, 17, 11, 9, 2, on ? M(GOLD, null, 0.46, 0.2) : M(GRAY, (lx, ly) => (Math.floor(lx * 0.9) + Math.floor(ly * 0.9)) & 1 ? 0.1 : -0.06, 0.1));
    rrect(50, 19, 7, 5, 1, on ? F("ffffff") : M(GRAY, (lx) => Math.sin(lx * 3.6) * 0.14, 0.2));
  }));
  const flashOff = flash(false), flashOn = flash(true);

  function scene(f) {
    const q = f < 13 ? 0 : f < 27 ? (f - 13) / 14 : f < 40 ? 1 : 1 - (f - 39) / 9;
    const h = q * 22;
    if (h > 0.4) put(photo, 0, h - 22);
    put(f >= 6 && f < 13 ? btnDown : btnUp);
    put(front);
    const on = f >= 9 && f < 16;
    put(on ? flashOn : flashOff);
    if (on) {
      const r = f < 11 ? 5 : f < 14 ? 8 : 4;
      spark(53, 21, r, "fff09a");
      for (let i = 2; i < r - 1; i += 0.5) {
        for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) glint(53 + d[0] * i * 0.8, 21 + d[1] * i * 0.8, "ffffff", i < r / 2 ? 3 : 2);
      }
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
return toy_camera_hi;
},
function(){
const motocross_jump_hi = (() => {
  // モトクロスの大跳躍　12fps・48コマ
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

  SC = 0.89; VY = 1.2;
  const hill = bake(() => part(() => {
    shape(5, 45, 63, 64, (lx, ly, x, y) => {
      const top = 63 - 17 * Math.exp(-Math.pow((lx - 47) / 17, 2)) + (vn(lx * 0.9, 1) - 0.5) * 0.8;
      if (ly < top || ly > 63.5 || lx < 5 || lx > 63) return 0;
      const d = ly - top;
      let v = 0.68 - d * 0.028 + (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.1;
      if (d < 1.2) v += 0.16;
      const s = vn(lx * 0.5 + 9, ly * 0.9);
      if (s > 0.74 && d > 2) v += 0.22;
      return pick(WOOD, v, x, y);
    });
  }));
  const tire = M(GRAY, grit(0.08), -0.3, 0.6);
  const rider = bake(() => {
    part(() => {
      seg(17, 41, 31, 39, 1.6, 1.6, M(GRAY, brush(0.1), 0.04));
      seg(16, 36, 29, 37, 1.6, 2, M(GRAY, brush(0.14), 0.14));
      seg(20, 36, 28, 37.2, 0.4, 0.4, F("ffffff"), true);
    });
    part(() => {
      seg(52, 41, 45, 26, 1.8, 1.8, M(GRAY, null, 0.16));
      seg(45, 27, 43, 22, 1, 1, M(GRAY, null, 0));
      seg(40, 21, 46, 22, 1.2, 1.2, M(GRAY, null, -0.24));
    });
    part(() => {
      ell(33, 39, 8, 6, M(GRAY, null, -0.08));
      for (let x = 27; x < 40; x += 2) seg(x, 34.5, x, 43.5, 0.35, 0.35, M(GRAY, null, -0.3), true);
      ell(34, 39, 3.2, 3.2, M(GRAY, null, 0.14));
      disc(34, 39, 1.1, 1.1, M(GRAY, null, -0.3));
    });
    part(() => {
      poly([[8, 28], [22, 29], [34, 30], [44, 27], [49, 33], [41, 40], [34, 35], [22, 34], [10, 31]], M(RED, mott(0.2, 0.08), 0.06, 1.6));
      poly([[20, 32], [32, 33], [29, 37], [22, 36]], M(CREAM, null, 0.14));
      seg(11, 30, 34, 31.6, 0.5, 0.5, M(RED, null, 0.36), true);
    });
    part(() => {
      poly([[46, 27], [55, 28], [63, 33], [61, 35], [53, 32], [45, 32]], M(RED, null, 0.06, 1.4));
      seg(48, 28.4, 60, 32, 0.45, 0.45, M(RED, null, 0.36), true);
    });
    part(() => {
      seg(27, 27, 38, 30, 3.6, 3.2, M(BLUE, cloth(0.07), -0.14));
      seg(38, 30, 37, 39, 3, 2.6, M(BLUE, cloth(0.07), -0.14));
      seg(27, 25.4, 37, 28.2, 0.5, 0.5, M(BLUE, null, 0.2), true);
    });
    part(() => {
      seg(37, 37, 38, 41, 2.6, 2.6, M(GRAY, null, -0.14));
      seg(38, 42, 42, 42, 2, 1.6, M(GRAY, null, -0.26));
      seg(35.5, 38.5, 39.5, 38.5, 0.4, 0.4, M(RED, null, 0.1), true);
    });
    part(() => {
      seg(28, 26, 34, 16, 4.8, 5.8, M(BLUE, cloth(0.08), 0.02));
      poly([[29, 14], [39, 16], [37, 25], [30, 24]], M(CREAM, null, 0.04, 1.4));
      seg(32, 19, 36, 21, 0.9, 0.9, M(RED, null, 0.06));
      seg(31, 22.5, 36, 23.5, 0.35, 0.35, M(GRAY, null, 0), true);
    });
    part(() => {
      seg(33, 17, 37, 23, 2.6, 2.2, M(BLUE, null, -0.14));
      seg(37, 23, 43, 21, 2.2, 1.8, M(BLUE, null, 0.04));
      ell(43, 21, 2.3, 2.3, M(GRAY, null, -0.16));
    });
    part(() => {
      ell(36, 9, 7.5, 7, M(GOLD, null, 0.04));
      poly([[39, 3], [48, 6], [46, 8], [40, 7]], M(RED, null, 0.08));
      poly([[38, 7], [44, 8], [43, 12], [38, 12]], M(GRAY, null, -0.26));
      seg(39, 8.4, 42.4, 9.4, 0.7, 0.7, M(BLUE, null, 0.26));
      poly([[40, 12], [46, 13], [43, 16], [39, 15]], M(GOLD, null, -0.04));
      seg(30, 7, 37, 3, 1, 1, M(RED, null, 0.08), true);
      seg(31, 9.6, 36, 6, 0.5, 0.5, F("ffffff"), true);
    });
  });
  function wheel(cx, cy, f) {
    part(() => {
      disc(cx, cy, 9.5, 9.5, tire);
      for (let i = 0; i < 16; i++) {
        const a = f * TAU / 24 + i * TAU / 16;
        disc(cx + Math.cos(a) * 9.4, cy + Math.sin(a) * 9.4, 0.8, 0.8, M(GRAY, null, -0.2));
      }
      ring(cx, cy, 7.6, 7.6, 0.6, M(GRAY, null, -0.14));
      ring(cx, cy, 6.2, 6.2, 1.3, M(GRAY, null, 0.22));
      disc(cx, cy, 4.9, 4.9, M(GRAY, null, -0.32));
      for (let i = 0; i < 6; i++) {
        const a = f * TAU / 24 + i * TAU / 12;
        seg(cx - Math.cos(a) * 5, cy - Math.sin(a) * 5, cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, 0.28, 0.28, M(GRAY, null, 0.06));
      }
      ell(cx, cy, 2, 2, M(GRAY, null, 0.18));
    });
  }

  function scene(f) {
    const ph = f * TAU / N;
    const lift = Math.sin(ph) * 3;
    put(hill);
    for (let i = 0; i < 12; i++) {
      const t = ((f * 2 + i * 11) % N) / N;
      const x = 19 - t * 13 + (i % 3), y = 40 + lift - Math.sin(t * 3.14) * (9 + i % 4 * 3) + t * 14;
      const r = t < 0.4 ? 1.8 : t < 0.75 ? 1.3 : 0.7;
      part(() => ell(x, y, r, r * 0.9, M(WOOD, null, i % 3 ? 0.06 : -0.1)));
    }
    const a = -0.2 + 0.1 * Math.sin(ph);
    xf(a, 35, 32, 1, lift - 1);
    wheel(17, 41, f);
    wheel(52, 41, f);
    xf(0);
    rot(rider, a, 35, 32, 1, lift - 1);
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
return motocross_jump_hi;
},
function(){
const lomo_saltado_hi = (() => {
  // ペルーの牛肉炒め　12fps・48コマ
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

  SC = 0.89; VX = -0.5;
  const wok = bake(() => {
    part(() => {
      seg(52, 41, 63, 35, 2.4, 2.4, (v, x, y, lx, ly) => lx < 57 ? pick(GRAY, v, x, y) : pick(WOOD, v + wood(0.09)(lx, ly), x, y));
      seg(57, 36.4, 57.8, 40, 0.5, 0.5, M(GOLD, null, 0), true);
    });
    part(() => {
      shape(8, 41, 56, 58, (lx, ly, x, y) => {
        const nx = (lx - 32) / 24, ny = (ly - 41) / 16, d = nx * nx + ny * ny;
        if (d > 1 || ly < 41) return 0;
        return pick(GRAY, lit(nx, ny, Math.sqrt(1 - d)) * 0.62 + (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.12, x, y);
      });
      seg(13, 46, 20, 53, 0.8, 0.5, M(GRAY, null, 0.24), true);
    });
    part(() => {
      disc(32, 41, 24, 7, M(GRAY, brush(0.12), 0.04));
      disc(32, 41.5, 22, 5.5, M(GRAY, mott(0.8, 0.14), -0.34));
      seg(11, 40, 22, 35.6, 0.6, 0.6, M(GRAY, null, 0.34), true);
    });
  });
  const beef = bake(() => part(() => {
    rrect(30, 31, 9, 7, 2, M(WOOD, (lx, ly) => Math.sin((lx + ly * 1.6) * 2.6) * 0.07 + (vn(lx, ly) - 0.5) * 0.24, -0.06));
    seg(31.4, 32, 36, 31.8, 0.5, 0.5, M(ORANGE, null, 0.14), true);
    seg(32, 36, 37, 33, 0.3, 0.3, M(WOOD, null, -0.34), true);
  }));
  const onion = bake(() => part(() => {
    shape(28, 28, 40, 36, (lx, ly, x, y) => {
      const d = Math.hypot(lx - 34, ly - 34);
      if (d > 6 || d < 2.4 || ly > 35) return 0;
      const band = (d - 2.4) % 1.25;
      return band < 0.4 ? pick(CREAM, 0.6, x, y) : pick(PURPLE, 0.45 + (d - 4) * 0.12 - (lx - 34) * 0.02, x, y);
    });
  }));
  const tomato = bake(() => part(() => {
    shape(28, 33, 40, 40, (lx, ly, x, y) => {
      const d = Math.hypot(lx - 34, ly - 34);
      if (d > 6 || ly < 34) return 0;
      if (d > 4.7) return pick(RED, 0.5 - (lx - 34) * 0.04, x, y);
      return pick(RED, 0.75 - (d < 1.6 ? -0.2 : 0) + Math.sin(Math.atan2(ly - 34, lx - 34) * 8) * 0.07, x, y);
    });
    for (const s of [[31.6, 36], [33, 37.4], [36, 36.4], [37, 35]]) disc(s[0], s[1], 0.55, 0.7, M(GOLD, null, 0.3));
  }));
  const fry = bake(() => part(() => {
    seg(28.5, 34, 39.5, 34, 1.6, 1.6, M(GOLD, mott(0.9, 0.2), 0.02));
    seg(29.5, 33.3, 37, 33.3, 0.3, 0.3, M(GOLD, null, 0.36), true);
  }));

  function fire(cx, base, h, lean) {
    shape(cx - 5.5, base - h - 2, cx + 5.5, base + 1, (lx, ly, x, y) => {
      const u = (base - ly) / h;
      if (u < -0.05 || u > 1) return 0;
      const c = cx + lean * u * u + Math.sin(u * 7 + lean) * u * 0.9;
      const w = 4.6 * Math.pow(1 - u, 0.75) * (0.75 + 0.25 * Math.sin(Math.min(1, u * 2 + 0.3) * Math.PI / 2));
      const d = Math.abs(lx - c) / (w + 0.01);
      if (d > 1) return 0;
      const heat = 1.05 - d * 0.55 - u * 0.6;
      return heat > 0.72 ? pick(GOLD, heat, x, y) : heat > 0.34 ? pick(ORANGE, heat + 0.22, x, y) : pick(RED, heat + 0.34, x, y);
    });
  }

  function scene(f) {
    const ph = f * TAU / N;
    const toss = Math.abs(Math.sin(ph));
    const tilt = -0.07 * Math.sin(ph * 2);
    for (let i = 0; i < 7; i++) {
      const x = 8 + i * 7.5, t = f * TAU / 16 + i * 2.3;
      part(() => fire(x, 62.5, 11 + 3 * Math.sin(t) + (i % 2) * 2, Math.sin(t) * 2), true);
    }
    part(() => fire(6, 42 - toss * 3, 10, Math.sin(ph * 3)), true);
    part(() => fire(56, 35 + toss * 2, 8, Math.sin(ph * 3 + 2)), true);
    rot(wok, tilt, 32, 45);
    const up = k => Math.abs(Math.sin(ph + k));
    const items = [
      [beef, 21, 38 - up(0) * 22, ph * 2], [onion, 33, 37 - up(0.5) * 27, ph + 0.4], [tomato, 44, 36 - up(1) * 21, -ph * 2 + 0.5],
      [fry, 15, 39 - up(1.4) * 12, ph + 1], [fry, 37, 39 - up(2) * 24, -ph + 0.3], [beef, 46, 39 - up(2.3) * 10, -ph + 1],
      [fry, 29, 40 - up(2.8) * 14, ph * 2 + 2], [onion, 22, 42 - up(2.4) * 6, -0.5], [tomato, 33, 39 - up(2.6) * 8, ph + 2],
      [beef, 41, 41 - up(0.9) * 4, 0.3]
    ];
    for (const it of items) rot(it[0], it[3], 34, 34, it[1] - 34, it[2] - 34);
    for (let i = 0; i < 9; i++) {
      const t = ((f + i * 10) % 24) / 24;
      glint(9 + i * 6.4, 30 - t * 22 - (i % 2) * 3, t < 0.5 ? "fff09a" : "ffaa4a", t < 0.7 ? 3 : 2);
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
return lomo_saltado_hi;
},
function(){
const roadrunner_hi = (() => {
  // 疾走するミチバシリ　12fps・48コマ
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

  SC = 0.9; VX = 2; VY = 1;
  // 羽の斑模様
  const feather = (base, alt, k) => (v, x, y, lx, ly) => {
    const u = lx * 0.55 + ly * 0.18, w = ly * 0.62 + (Math.floor(u) & 1) * 0.5;
    const fu = u - Math.floor(u), fw = w - Math.floor(w);
    const n = h2(Math.floor(u), Math.floor(w));
    const spot = n < k && fu > 0.22 && fu < 0.85 && fw < 0.62;
    let t = v + (fw > 0.8 ? -0.14 : 0) + (vn(lx * 2.2, ly * 0.8) - 0.5) * 0.12;
    return pick(spot ? alt : base, t, x, y);
  };
  const body = bake(() => {
    part(() => seg(38, 33, 46, 22, 6, 4.5, (v, x, y, lx, ly) => lx > 43 ? feather(CREAM, WOOD, 0.3)(v - 0.08, x, y, lx, ly) : feather(SKIN, WOOD, 0.45)(v, x, y, lx, ly)));
    part(() => {
      ell(32, 36, 14, 9.5, (v, x, y, lx, ly) => ly < 36 ? feather(WOOD, SKIN, 0.55)(v + 0.04, x, y, lx, ly) : ly < 39 ? feather(SKIN, WOOD, 0.4)(v, x, y, lx, ly) : pick(CREAM, v - 0.12 + (vn(lx * 2.4, ly * 0.7) - 0.5) * 0.16, x, y));
    });
    part(() => {
      poly([[22, 32], [35, 30], [41, 35], [33, 41], [18, 41], [24, 37]], (v, x, y, lx, ly) => feather(WOOD, CREAM, 0.34)(v - (ly < 36 ? 0.04 : 0.2), x, y, lx, ly));
      for (let i = 0; i < 4; i++) seg(20 + i * 3, 40.4 - i * 0.6, 31 + i * 2.6, 36.8 - i * 0.8, 0.3, 0.3, M(WOOD, null, -0.3), true);
      seg(24, 37, 34, 35.6, 0.45, 0.45, M(SKIN, null, 0.1), true);
    });
  });
  const head = bake(() => {
    part(() => ell(48, 20, 7, 6, (v, x, y, lx, ly) => ly < 18 ? feather(WOOD, SKIN, 0.4)(v + 0.02, x, y, lx, ly) : feather(CREAM, WOOD, 0.14)(v - 0.04, x, y, lx, ly)));
    part(() => {
      poly([[53, 18], [58, 19], [64, 22], [63, 24], [53, 23]], (v, x, y, lx, ly) => pick(GRAY, ly < 21 ? 0.72 - (lx - 53) * 0.018 : 0.4, x, y));
      seg(54, 21.2, 63, 22.4, 0.3, 0.3, M(GRAY, null, -0.34), true);
      disc(56, 19.6, 0.4, 0.4, F("1c1b2e"), true);
    });
    part(() => {
      seg(47, 22, 42, 21, 1.5, 1, M(BLUE, null, 0.14));
      seg(43, 21, 40, 20, 1, 0.8, M(ORANGE, null, 0.12));
      ell(50, 19, 2.8, 2.8, M(GOLD, null, 0.1));
      ell(50.4, 19, 1.6, 1.8, F("1a0e20"));
      disc(49.9, 18.2, 0.55, 0.55, F("ffffff"));
    });
  });

  function scene(f) {
    const stop = f >= 32 && f < 45;
    const sk = stop ? Math.min(1, (f - 32) / 3, (45 - f) / 3) : 0;
    const run = f * TAU / 8;
    const bob = stop ? 0 : Math.abs(Math.sin(run));
    const leg = (hx, a, r, bias) => part(() => {
      const ax = hx + Math.cos(a) * 9, ay = 55 + Math.min(0, Math.sin(a)) * 7 + Math.max(0, Math.sin(a));
      const fx = ax * (1 - sk) + (hx + 5) * sk, fy = ay * (1 - sk) + 56 * sk;
      const kx = (hx + fx) / 2 - 4, ky = (42 + fy) / 2;
      const c = M(r, (lx, ly) => Math.sin(ly * 4.4) * 0.07, bias);
      seg(hx, 40, kx, ky, 2.1, 1.3, c);
      seg(kx, ky, fx, fy, 1.2, 0.9, c);
      seg(fx, fy, fx + 4.4, fy + 1, 0.9, 0.55, c);
      seg(fx, fy, fx - 3.4, fy + 1, 0.9, 0.5, c);
      disc(fx + 4.8, fy + 1.3, 0.4, 0.4, F("1c1b2e"));
      disc(fx - 3.8, fy + 1.3, 0.4, 0.4, F("1c1b2e"));
    });
    leg(28, run + Math.PI, GRAY, -0.2);
    xf(0, 0, 0, 0, bob);
    const ta = -0.5 - sk * 0.85 + (stop ? 0 : Math.sin(run) * 0.04);
    const tx = 24 - Math.cos(ta) * 23, ty = 35 + Math.sin(ta) * 25;
    const dx = tx - 26, dy = ty - 36, L2 = dx * dx + dy * dy;
    const tailP = (r, bias, tip) => (v, x, y, lx, ly) => {
      const t = ((lx - 26) * dx + (ly - 36) * dy) / L2;
      if (tip && t > 0.9) return pick(CREAM, v + 0.05, x, y);
      return pick(r, v + bias + ((t * 9) % 1 < 0.2 ? 0.22 : 0) + (vn(lx * 1.6, ly * 1.6) - 0.5) * 0.1, x, y);
    };
    part(() => {
      seg(24, 39, tx + 4, ty + 5, 2.5, 1.2, tailP(WOOD, -0.04, true));
      seg(26, 36, tx, ty, 4, 2.4, tailP(WOOD, -0.18, true));
      seg(24, 34, tx + 1, ty - 1, 0.55, 0.55, M(WOOD, null, 0.14), true);
    });
    xf(0);
    leg(34, run, GRAY, 0.02);
    put(body, 0, bob);
    xf(0, 0, 0, 0, bob);
    part(() => {
      for (let i = 0; i < 5; i++) {
        const w = stop ? 0 : Math.sin(run + i) * 0.8;
        seg(48 - i * 0.9, 17, 47 - i * 3.1 + w, 6.4 + i * 1.5 - sk * 2, 1.9, 0.45, M(WOOD, null, i % 2 ? 0.06 : -0.16));
      }
    });
    xf(0);
    put(head, 0, bob);
    if (!stop) {
      for (let i = 0; i < 4; i++) {
        const t = ((f + i * 2) % 8) / 8;
        const y = 45 + i * 4;
        for (let k = 0; k < 6 - i % 2 * 2; k += 0.45) glint(16 - t * 9 + k, y, k < 2 ? "e4e9f2" : "bcc3d4", k < 3.5 ? 3 : 2);
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const t = (f - 32) / 13, r = 2.8 - t * 1.8;
        part(() => ell(42 + i * 5 + t * 4, 59 - t * (3 + i % 2 * 4), r, r, M(SKIN, mott(1.2, 0.2), 0.14)));
      }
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
return roadrunner_hi;
},
function(){
const tearoff_calendar_hi = (() => {
  // 日めくりの暦　12fps・48コマ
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

  SC = 0.91; VY = -0.5;
  const paper = (v, x, y, lx, ly) => pick(CREAM, v + 0.3 + (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.07, x, y);
  function mark(ox, oy, kind, sx) {
    const r = kind ? BLUE : RED;
    if (kind) {
      ell(34 + ox, 36 + oy, 8 * sx, 8, M(r, grit(0.06), 0.02));
      ell(37.2 + ox, 33 + oy, 6.5 * sx, 6.5, paper);
    } else {
      ell(34 + ox, 37 + oy, 7.6 * sx, 7.6, M(r, grit(0.05), 0.06));
      ring(34 + ox, 37 + oy, 10.2 * sx, 10.2, 0.8, M(r, null, 0.1));
      ell(31.8 + ox, 34.6 + oy, 2.2 * sx, 2.2, M(r, null, 0.36));
    }
    for (let i = -2; i <= 2; i++) rrect(33 + ox + i * 5 * sx, 47.5 + oy, 3, 3, 0.6, i === 2 ? M(RED, null, 0.04) : M(GRAY, null, -0.14));
    rrect(22 + ox, 51 + oy, 24, 1, 0.4, M(GRAY, null, 0.14), true);
  }
  const back = bake(() => {
    part(() => {
      rrect(13, 7, 42, 56, 3, M(RED, cloth(0.06), 0.02, 1.3));
      rrect(15.5, 9.5, 37, 1.2, 0.5, M(GOLD, null, 0.06), true);
      rrect(15.5, 60, 37, 1.2, 0.5, M(GOLD, null, -0.1), true);
      for (let y = 14; y < 58; y += 3) { disc(14.6, y, 0.45, 0.45, M(GOLD, null, 0), true); disc(52.6, y, 0.45, 0.45, M(GOLD, null, -0.14), true); }
    });
    part(() => ring(34, 7, 6, 4.5, 2, M(GOLD, null, 0.06)));
    part(() => {
      shape(16.5, 22.5, 50.5, 58.8, (lx, ly, x, y) => {
        if (lx < 16.5 || lx > 50.5 || ly < 22.5 || ly > 58.8) return 0;
        const l = (ly * 1.25) % 1;
        let v = l < 0.42 ? 0.55 : 0.86;
        if (lx > 48.5) v -= 0.22;
        return pick(CREAM, v + (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.25)) - 0.5) * 0.1, x, y);
      });
    });
    part(() => {
      rrect(16, 22, 36, 31, 0.5, paper);
      mark(0, 0, 1, 1);
    });
  });
  const clip = bake(() => part(() => {
    rrect(14, 14, 40, 10, 2, M(GRAY, brush(0.14), 0.1, 1.2));
    seg(16, 15.6, 52, 15.6, 0.5, 0.5, F("ffffff"), true);
    seg(16, 22, 52, 22, 0.4, 0.4, M(GRAY, null, -0.14), true);
    for (let x = 20; x <= 48; x += 7) {
      disc(x + 1, 18.6, 2, 2, M(GRAY, null, -0.2), true);
      ell(x + 1, 18.4, 1.3, 1.3, M(GRAY, null, 0.16));
    }
  }));

  function scene(f) {
    put(back);
    const tearing = f >= 4 && f < 12;
    if (f < 40) {
      part(() => {
        let ox = 0, oy = 0, a = 0, w = 1;
        if (f >= 12) {
          const u = (f - 12) / 28;
          ox = Math.sin(u * 9) * 8 + u * 3; oy = u * 9; a = Math.sin(u * 9 + 1) * 0.35 * Math.min(1, u * 4);
          w = 1 - 0.18 * Math.abs(Math.sin(u * 7));
        } else if (tearing) {
          a = (f - 4) * 0.025; oy = (f - 4) * 0.3;
        }
        const cx = 34 + ox, cy = 38 + oy;
        xf(a, cx, cy);
        const lf = cx - 18 * w, rt = cx + 18 * w, top = cy - 16;
        shape(lf, top - 2, rt, cy + 16, (lx, ly, x, y) => {
          const q = lx - ox;
          const jag = f >= 7 ? (Math.abs(((q * 0.55) % 2 + 2) % 2 - 1) - 0.5) * 2 + (vn(q * 1.4, 2) - 0.5) * 1.2 : 0;
          if (ly < top + jag || lx < lf || lx > rt || ly > cy + 16) return 0;
          let v = 0.9 - (lx - lf) * 0.004 + (vn((lx - ox) * 1.3, (ly - oy) * 1.3) - 0.5) * 0.07;
          if (lx > rt - 2.6 || ly > cy + 13.4) v -= 0.22;
          if (f >= 12) v -= Math.max(0, Math.sin(q * 0.2 + f * 0.5)) * 0.14;
          return pick(CREAM, v, x, y);
        });
        mark(ox, oy + 1, 0, w);
        xf(0);
      });
    } else {
      part(() => {
        const h = Math.round((f - 39) / 8 * 31);
        rrect(16, 22, 36, h, 0.3, (v, x, y, lx, ly) => pick(CREAM, ly > 22 + h - 3 ? 0.66 : 0.9, x, y));
        if (h > 26) mark(0, 0, 0, 1);
      });
    }
    put(clip);
    if (f >= 7 && f < 15) {
      spark(10, 26, f < 11 ? 2.4 : 1.4, "ffcb3d", "fff09a");
      spark(58, 24, f < 11 ? 1.4 : 2.4, "ffcb3d", "fff09a");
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
return tearoff_calendar_hi;
},
function(){
const hypno_spiral_hi = (() => {
  // 催眠のうずまき　12fps・48コマ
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

  SC = 0.91;
  // うずの角度と奥行きは画素ごとに一度だけ計算する
  const cells = [], turn = [], deep = [];
  shape(6, 6, 62, 62, (lx, ly, x, y) => {
    const dx = lx - 34, dy = ly - 34, r = Math.hypot(dx, dy);
    if (r <= 27) {
      cells.push(y * S + x);
      turn.push(Math.atan2(dy, dx) / Math.PI + Math.sqrt(r) * 0.82);
      deep.push((r < 11 ? -(11 - r) * 0.045 : 0) + 0.1 * (-dx - dy) / 40 + (h2(x, y) - 0.5) * 0.03);
    }
    return 0;
  });
  const lut = [PURPLE, PINK].map(r => {
    const t = new Uint32Array(64);
    for (let i = 0; i < 64; i++) {
      const u = i / 64;
      let v = 0.22 + Math.pow(Math.sin(u * Math.PI), 1.2) * 0.52;
      if (u > 0.3 && u < 0.4) v += 0.18;
      if (u < 0.05 || u > 0.95) v -= 0.14;
      t[i] = r[Math.max(0, Math.min(17, Math.round(v * 17)))];
    }
    return t;
  });
  const rim = bake(() => {
    part(() => ring(34, 34, 28, 28, 2.2, M(PURPLE, null, 0.04)));
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24;
      disc(34 + Math.cos(a) * 26.9, 34 + Math.sin(a) * 26.9, 0.5, 0.5, F("e8d0ff"));
    }
  });
  const star = bake(() => part(() => {
    const p = [];
    for (let k = 0; k < 10; k++) {
      const q = -Math.PI / 2 + k * Math.PI / 5, d = k & 1 ? 2.3 : 5;
      p.push([34 + Math.cos(q) * d, 34 + Math.sin(q) * d]);
    }
    poly(p, M(GOLD, null, 0.1, 1.4));
    ell(34, 34, 1.7, 1.7, M(GOLD, null, 0.3));
  }));

  function scene(f) {
    const ph = f / N;
    for (let k = 0; k < cells.length; k++) {
      let v = (turn[k] + ph * 4) % 2;
      if (v < 0) v += 2;
      const arm = v < 1 ? 0 : 1;
      let u = v - arm + deep[k] * 0.3;
      let c = lut[arm][Math.max(0, Math.min(63, (u * 64) | 0))];
      if (deep[k] < -0.12) c = mix(c, LO, Math.min(0.7, -deep[k] * 1.5));
      fb[cells[k]] = c;
    }
    part(() => {
      ell(34, 34, 2.8, 2.8, M(GOLD, null, 0.3));
    });
    put(rim);
    for (let i = 0; i < 4; i++) {
      const a = ph * TAU + i * TAU / 4 + 0.3;
      rot(star, ph * TAU * 2, 34, 34, Math.cos(a) * 27, Math.sin(a) * 27);
    }
    for (let i = 0; i < 9; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const a = i * TAU / 9 + ph * TAU * 3 + t * 2, rr = 24 - t * 20;
      if (t < 0.85) spark(34 + Math.cos(a) * rr, 34 + Math.sin(a) * rr, t < 0.35 ? 1.3 : 0.5, "fff09a");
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
return hypno_spiral_hi;
}
]);
