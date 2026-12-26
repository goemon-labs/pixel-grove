window.pixelBatch("5671-hi",[
function(){
const submarine_porthole_hi = (() => {
  // 潜水艦の丸窓　12fps・48コマ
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

  const iron = bake(() => {
    part(() => {
      rrect(5, 4, 58, 59, 4, (v, x, y, lx, ly) => {
        let t = lx < 8 || ly < 7 ? 0.62 : lx > 59 || ly > 59 ? 0.14 : 0.36;
        t += (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.14 + (h2(x, y) - 0.5) * 0.06;
        if (vn(lx * 0.2 + 7, ly * 0.55) > 0.8) return pick(WOOD, t - 0.06, x, y);
        return pick(GRAY, t, x, y);
      });
      seg(8, 50, 60, 50, 0.45, 0.45, M(GRAY, null, -0.3), true);
      seg(8, 51.2, 60, 51.2, 0.35, 0.35, M(GRAY, null, 0.14), true);
      const rivet = (x, y) => { disc(x + 0.5, y + 0.6, 1.2, 1.2, F("24233a"), true); ell(x, y, 1.1, 1.1, M(GRAY, null, 0.1, 1.3)); };
      for (let i = 0; i < 7; i++) for (const y of [8, 46]) rivet(9.4 + i * 8.2, y);
      for (const y of [17, 27, 37]) for (const x of [8.4, 59.6]) rivet(x, y);
    });
    part(() => ell(34, 27, 23, 22, M(GRAY, brush(0.08), 0.02, 1.3)));
    part(() => ring(34, 27, 19.8, 19.2, 1.8, M(GOLD, mott(1, 0.14), -0.14)));
  });
  const mask = new Uint8Array(S * S);
  const sea = bake(() => {
    shape(15, 8, 53, 46, (lx, ly, x, y) => {
      const d = Math.hypot((lx - 34) / 18, (ly - 27) / 17.5);
      if (d > 1) return 0;
      mask[y * S + x] = 1;
      let v = 0.62 - (ly - 9.5) * 0.015 - d * d * 0.12;
      const beam = (lx + ly * 0.34) % 15;
      if (ly < 34 && beam > 3 && beam < 7) v += 0.13 * (1 - (ly - 9) / 26);
      return pick(BLUE, v, x, y);
    });
    for (let k = 0; k < 9; k++) {
      const x = 17 + k * 4.3, h = 4 + h2(k, 5) * 6;
      seg(x, 45, x + Math.sin(k * 2) * 2, 45 - h, 1.3, 0.3, M(GREEN, null, -0.16), true);
    }
    shape(16, 36, 52, 45, (lx, ly, x, y) => {
      const top = 40 + Math.sin(lx * 0.45) * 2;
      if (ly < top || !mask[y * S + x]) return 0;
      return pick(GREEN, ly < top + 0.8 ? 0.45 : 0.16 + (vn(lx, ly) - 0.5) * 0.2, x, y);
    });
  });
  const fishes = [ORANGE, GOLD].map(r => [-1, 0, 1].map(tw => bake(() => {
    part(() => poly([[30, 34], [26, 31 + tw], [27.4, 34 + tw], [26, 37 + tw]], M(r, null, -0.06)));
    part(() => {
      ell(34, 34, 5.2, 3.1, M(r, null, 0.06));
      poly([[33, 31.6], [36, 31], [34.8, 33]], M(r, null, -0.14), true);
      seg(34.6, 32.6, 34, 36, 0.3, 0.3, M(CREAM, null, 0.1), true);
      disc(36.6, 33.2, 0.95, 0.95, F("ffffff"), true);
      disc(36.9, 33.3, 0.55, 0.55, F("1c1b2e"), true);
    });
  })));
  const bolts = bake(() => {
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.39;
      part(() => {
        ell(34 + Math.cos(a) * 21.2, 27 + Math.sin(a) * 20.4, 1.7, 1.7, M(GRAY, null, 0.14, 1.3));
      });
    }
    for (let i = 0; i < 2; i++) {
      const cx = 13 + i * 12;
      part(() => {
        ell(cx, 56, 4.8, 4.8, M(GOLD, null, -0.1));
        disc(cx, 56, 3.5, 3.5, M(CREAM, null, 0.14, 0.5));
        for (let k = 0; k < 7; k++) {
          const a = Math.PI * (0.85 + k * 0.217);
          disc(cx + Math.cos(a) * 2.8, 56 + Math.sin(a) * 2.8, 0.3, 0.3, F("5d6079"), true);
        }
      });
    }
    part(() => rrect(35, 53, 24, 7, 2, M(GRAY, null, -0.26, 0.6)));
    seg(21, 17.4, 27, 12.6, 0.8, 0.4, F("c4ecff"));
    disc(19.4, 21, 0.7, 0.7, F("ffffff"));
  });

  function scene(f) {
    const ph = f * TAU / N;
    put(iron);
    put(sea);
    const swim = (off, y, col, k) => {
      const x = ((f + off) % 48) / 48 * 54 + 8;
      put(fishes[col][Math.round(Math.sin(ph * 4 + k)) + 1], x - 34, y + Math.sin(ph * 2 + k) - 34, mask);
    };
    swim(14, 18, 0, 0); swim(27, 24, 0, 2); swim(1, 29, 0, 4);
    swim(20, 35, 1, 1); swim(34, 37, 1, 3);
    for (let i = 0; i < 7; i++) {
      const t = ((f + i * 7) % 24) / 24;
      const x = 21 + i * 4.5 + Math.sin(t * 6 + i) * 1.5, y = 43 - t * 32;
      const r = i % 3 ? 0.8 : 1.6;
      if (Math.hypot((x - 34) / (18 - r), (y - 27) / (17.5 - r)) > 1) continue;
      ring(x, y, r, r, 0.55, F("c4ecff"));
      glint(x - r * 0.3, y - r * 0.3, "ffffff", 2);
    }
    put(bolts);
    for (let i = 0; i < 2; i++) {
      const cx = 13 + i * 12;
      const a = -1.57 + Math.sin(ph * (i + 1) + i * 2) * 1.1;
      seg(cx, 56, cx + Math.cos(a) * 3, 56 + Math.sin(a) * 3, 0.5, 0.3, F("d02432"));
      disc(cx, 56, 0.7, 0.7, F("251728"));
    }
    const on = Math.floor(f / 6) % 4;
    const lights = [RED, GOLD, GREEN, BLUE];
    for (let i = 0; i < 4; i++) {
      const lamp = i === on || i === (on + 2) % 4;
      const x = 38.2 + i * 5.4, y = 56.2;
      ell(x, y, 1.9, 1.9, M(lights[i], null, lamp ? 0.22 : -0.28));
      if (lamp) glint(x - 0.6, y - 0.6, "ffffff", 2);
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
return submarine_porthole_hi;
},
function(){
const yardang_field_hi = (() => {
  // 風が削るヤルダン群　12fps・48コマ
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
  const land = bake(() => {
    const rock = (x, y, w, h) => {
      part(() => {
        disc(x + 2, y + 1.5, w + 4, 3.6, (v, px2, py, lx, ly) => pick(WOOD, 0.74 + Math.sin(ly * 4 + Math.sin(lx * 0.6) * 1.6) * 0.07 + (vn(lx * 1.4, ly * 1.4) - 0.5) * 0.12 - (lx < x + w * 0.4 && ly < y + 2.6 ? 0.2 : 0), px2, py));
        seg(x - w * 0.5, y + 3.4, x + w * 0.6, y + 3.4, 0.35, 0.35, M(GOLD, null, 0.14), true);
      });
      part(() => {
        const ridge = [[x - w * 1.02, y - h * 0.5], [x - w * 0.82, y - h], [x - w * 0.45, y - h * 0.74], [x - w * 0.12, y - h * 0.9], [x + w * 0.28, y - h * 0.48], [x + w * 0.6, y - h * 0.46], [x + w * 1.2, y + 1]];
        // 地層と削れ跡
        const strata = bias => (v, px2, py, lx, ly) => {
          const s = (ly + Math.sin((lx + x) * 0.5) * 0.7 + vn(lx * 0.3, ly * 0.3) * 1.2) / 2.4;
          const fr = s - Math.floor(s), n = h2(Math.floor(s), x);
          let t = bias + (n - 0.5) * 0.18;
          if (fr < 0.2) t -= 0.15; else if (fr > 0.75) t += 0.07;
          t += (vn(lx * 1.5, ly * 1.5) - 0.5) * 0.13 + (vn(lx * 0.35, ly * 2.4) - 0.5) * 0.08;
          return pick(WOOD, t, px2, py);
        };
        poly([[x - w * 0.8, y + 1]].concat(ridge), strata(0.64));
        const mid = [[x - w * 0.8, y - h * 0.62], [x - w * 0.45, y - h * 0.45], [x - w * 0.1, y - h * 0.58], [x + w * 0.3, y - h * 0.22], [x + w * 0.65, y - h * 0.24], [x + w * 1.15, y + 1]];
        poly(ridge.concat(mid.slice().reverse()), strata(0.8));
        poly([[x - w * 0.8, y + 1], [x - w * 1.02, y - h * 0.5], [x - w * 0.82, y - h], [x - w * 0.55, y - h * 0.5], [x - w * 0.42, y + 1]], strata(0.34));
        poly([[x - w * 0.5, y + 1], [x - w * 0.3, y - h * 0.22], [x + w * 0.3, y - h * 0.14], [x + w * 1.15, y + 1]], strata(0.4), true);
        line(ridge, 0.4, M(GOLD, null, 0.22), true);
        line([[x - w * 0.12, y - h * 0.58], [x - w * 0.02, y - h * 0.25], [x - w * 0.14, y + 1]], 0.4, M(WOOD, null, -0.34), true);
        line([[x + w * 0.34, y - h * 0.22], [x + w * 0.46, y + 1]], 0.4, M(WOOD, null, -0.24), true);
        for (let i = 0; i < 4; i++) disc(x - w * 0.7 + h2(i, x) * w * 1.7, y + 0.6 + h2(i, y) * 1.4, 0.9, 0.6, M(WOOD, null, 0.02));
      });
    };
    rock(19, 23, 10, 11);
    rock(46, 27, 11, 10);
    rock(30, 42, 17, 15);
    rock(17, 57, 9, 9);
    rock(44, 57, 13, 13);
  });

  function scene(f) {
    put(land);
    for (let i = 0; i < 9; i++) {
      const u = ((f * 2 + i * 32) % 96) / 96;
      const base = 10 + (i * 11) % 48;
      const x = 5 + u * 50, len = 5 + i % 3 * 2;
      for (let k = 0; k < len; k += 0.4) {
        const xx = x + k;
        glint(xx, base + Math.sin(xx * 0.18 + i) * 2.2, k > len - 2 ? "fff4e4" : i % 2 ? "fff09a" : "ffd9b8", k < len * 0.35 ? 1 : k > len - 1.4 ? 3 : 2);
      }
      glint(x + len + 3, base + 2 + (i % 3), "cf8d1e", 3);
      glint(x - 2.5, base - 1 + (i % 4), "eeba72", 2);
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
return yardang_field_hi;
},
function(){
const mani_wheel_hi = (() => {
  // 手回しの経筒マニ車　12fps・48コマ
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

  SC = 0.93; VX = 1;
  const cx = 31;
  const handle = bake(() => part(() => {
    seg(cx, 43, cx, 62, 3, 2.8, M(WOOD, (lx, ly) => Math.sin(lx * 3.8 + vn(lx, ly * 0.25) * 6) * 0.07));
    ell(cx, 62, 4, 2.5, M(GOLD, null, -0.02));
    ell(cx, 46, 5, 2.5, M(GOLD, null, 0.04));
    for (const y of [51.5, 54, 56.5]) seg(cx - 2.6, y, cx + 2.6, y, 0.55, 0.55, M(RED, null, -0.04));
  }));
  const gild = (bias) => (v, x, y, lx, ly) => {
    const u = (lx - cx) / 17;
    let t = 0.56 - u * 0.18 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.14 - 0.08 + bias;
    if (u > -0.62 && u < -0.42) t += 0.24;
    if (u > 0.82) t += 0.08;
    return pick(GOLD, t + (vn(lx * 2.4, ly * 0.3) - 0.5) * 0.07, x, y);
  };
  const crown = bake(() => {
    part(() => {
      disc(cx, 18, 18.5, 5.5, gild(0.04));
      ring(cx, 18, 17, 4.6, 0.7, M(GOLD, null, -0.2), true);
      for (let i = 0; i < 24; i++) {
        const a = i * TAU / 24;
        disc(cx + Math.cos(a) * 17.6, 18 + Math.sin(a) * 5, 0.6, 0.5, F("fff09a"), true);
      }
    });
    part(() => {
      ell(cx, 14.5, 11, 4.5, M(GOLD, null, 0.02, 1.3));
      for (let i = -2; i <= 2; i++) ell(cx + i * 4, 16 - Math.abs(i) * 0.3, 1.7, 2.2, M(GOLD, null, -0.08));
    });
    part(() => {
      ell(cx, 10, 4, 4, M(RED, null, 0.04, 1.3));
      seg(cx, 7, cx, 4, 1.6, 0.4, M(GOLD, null, 0.14));
      disc(cx - 1.4, 8.6, 0.6, 0.6, F("ffffff"));
    });
  });
  const ball = bake(() => part(() => ell(34, 34, 1.3, 1.3, M(GOLD, null, 0.02, 1.3))));
  const heavy = bake(() => part(() => {
    ell(34, 34, 4.1, 4.1, M(GOLD, mott(1.2, 0.1), -0.04, 1.4));
    ring(34, 34.6, 3.6, 1.4, 0.5, M(GOLD, null, -0.24), true);
    disc(32.6, 32.6, 0.8, 0.8, F("ffffff"));
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const a = ph * 2;
    const bx = cx + Math.cos(a) * 25, by = 34 + Math.sin(a) * 7;
    const weight = () => {
      for (let i = 1; i <= 10; i++) {
        const u = i / 11, lag = a - (1 - u) * 0.35;
        put(ball, cx + Math.cos(lag) * (16 + 9 * u) - 34, 27 + u * 7 + Math.sin(lag) * (4 + 3 * u) - 34);
      }
      put(heavy, bx - 34, by + 1 - 34);
    };
    if (Math.sin(a) < 0) weight();
    put(handle);
    const roll = f * (TAU / 48);
    part(() => {
      shape(cx - 16.5, 17.5, cx + 16.5, 45, (lx, ly, x, y) => {
        const u = (lx - cx) / 16.5;
        if (Math.abs(u) > 1 || ly < 18) return 0;
        const q = Math.sqrt(1 - u * u);
        if (ly > 40 + q * 4.5) return 0;
        const d = ly - q * 2.5;
        if ((d > 22.6 && d < 24) || (d > 34.6 && d < 36)) return gild(-0.34)(0, x, y, lx, ly);
        if ((d > 24 && d < 24.8) || (d > 36 && d < 36.8)) return gild(0.16)(0, x, y, lx, ly);
        // 打ち出し模様
        const th = Math.asin(u) + roll * 2;
        const m = Math.sin(th * 14) * Math.sin((d - 24.5) * 1.5);
        return gild(d > 24.8 && d < 34.6 ? (m > 0.55 ? 0.16 : m < -0.62 ? -0.16 : 0) : 0)(0, x, y, lx, ly);
      });
    });
    for (let i = 0; i < 14; i++) {
      const t = i * TAU / 14 + roll * 2;
      const c = Math.cos(t);
      if (c < 0.12) continue;
      const x = cx + Math.sin(t) * 15.4, dip = c * 2.5, w = Math.max(0.6, 1.7 * c);
      ell(x, 21 + dip, w, 1.7, M(RED, null, 0.04));
      ell(x, 38 + dip, w, 1.7, M(BLUE, null, 0.04));
      if (c > 0.35) {
        glint(x - 0.4 * c, 20.3 + dip, "ffc0a8", 2);
        glint(x - 0.4 * c, 37.3 + dip, "c4ecff", 2);
      }
      seg(x, 26.4 + dip, x, 32.6 + dip, 0.6 * c, 0.6 * c, M(GOLD, null, -0.3));
      seg(x - 2 * c, 29.5 + dip, x + 2 * c, 29.5 + dip, 0.5, 0.5, M(GOLD, null, -0.3));
      ell(x, 29.5 + dip, 1.1 * c, 1.1, M(TEAL, null, 0.14));
    }
    put(crown);
    if (Math.sin(a) >= 0) weight();
    for (let i = 0; i < 7; i++) {
      const t = ((f + i * 7) % 24) / 24;
      const ang = i * 2.4 + 0.4;
      const x = cx + 2 + Math.cos(ang) * (19 + t * 8), y = 28 + Math.sin(ang) * (17 + t * 8);
      spark(x, y, t < 0.25 || t > 0.75 ? 0.4 : t > 0.4 && t < 0.6 ? 2 : 1.1, "ffcb3d", "fff09a");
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
return mani_wheel_hi;
},
function(){
const bullroarer_hi = (() => {
  // 回して鳴らすうなり板　12fps・48コマ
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

  SC = 0.92; VY = -0.5;
  const hx0 = 34, hy0 = 44;
  const wrist = bake(() => {
    part(() => seg(34, 60, 34, 55, 5.5, 5, M(SKIN, mott(0.8, 0.07), 0.02)));
    part(() => {
      rrect(27, 55, 15, 5, 1, M(RED, cloth(0.1), -0.02, 1.2));
      for (let x = 29; x < 41; x += 4) {
        poly([[x - 1.3, 57], [x, 55.6], [x + 1.3, 57], [x, 58.4]], M(GOLD, null, 0.1), true);
      }
    });
  });
  const fist = bake(() => {
    part(() => ell(hx0, hy0 + 7, 7.5, 6.5, M(SKIN, mott(0.8, 0.07), 0)));
    for (let i = 0; i < 3; i++) part(() => {
      seg(hx0 + 1, hy0 + 5 + i * 3, hx0 + 8, hy0 + 5 + i * 3, 1.7, 1.6, M(SKIN, null, 0.08));
      disc(hx0 + 7.8, hy0 + 4.8 + i * 3, 0.8, 0.7, M(PINK, null, 0.26), true);
    });
    part(() => seg(hx0 - 6, hy0 + 8, hx0 - 1, hy0 + 1, 2.6, 2, M(SKIN, null, 0.08)));
    part(() => {
      ell(hx0, hy0 + 0.5, 1.8, 1.8, M(CREAM, null, 0.06));
      seg(hx0 - 1.4, hy0, hx0 + 1.4, hy0 + 1, 0.35, 0.35, M(CREAM, null, -0.24), true);
    });
  });

  function scene(f) {
    const ph = f * TAU / N;
    const a = ph * 2;
    const px0 = 34 + Math.cos(a) * 20, py0 = 23 + Math.sin(a) * 9;
    const depth = Math.sin(a);
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const rx = 12 + t * 18, ry = 7 + t * 10;
      const col = hex(t < 0.35 ? "b070e0" : t < 0.7 ? "6fc0f5" : "c4ecff");
      const hi = mix(col, hex("ffffff"), 0.55), th = 1.2 / ry;
      shape(34 - rx, 23 - ry, 34 + rx, 23 + ry, (lx, ly) => {
        const d = Math.hypot((lx - 34) / rx, (ly - 23) / ry);
        if (d > 1 || d < 1 - th) return 0;
        const q = Math.atan2(ly - 23, lx - 34) + t * 3 + i;
        if (Math.sin(q * 2) < -0.6) return 0;
        return Math.sin(q * 2) > 0.55 && d < 1 - th * 0.4 ? hi : col;
      });
    }
    const hx = hx0 + Math.cos(a) * 3.5, hy = hy0 + Math.sin(a) * 1.5;
    const board = () => {
      const dir = Math.atan2(py0 - hy, px0 - hx);
      part(() => {
        seg(hx, hy, px0 - Math.cos(dir) * 8, py0 - Math.sin(dir) * 8, 0.6, 0.6, (v, x, y, lx, ly) => pick(CREAM, ((lx + ly) * 1.2) % 1 < 0.5 ? 0.86 : 0.6, x, y));
      }, true);
      const scale = 1 + depth * 0.18;
      const w = (2 + 5 * Math.abs(Math.cos(ph * 6))) * scale;
      const flip = Math.cos(ph * 6) < 0;
      const L = 12 * scale;
      const c = Math.cos(dir), s = Math.sin(dir);
      const P = (d, o) => [px0 + c * d - s * o, py0 + s * d + c * o];
      part(() => {
        const pts = [P(-L, 0), P(-L * 0.55, -w * 0.85), P(0, -w), P(L * 0.55, -w * 0.75), P(L, 0), P(L * 0.55, w * 0.75), P(0, w), P(-L * 0.55, w * 0.85)];
        poly(pts, (v, x, y, lx, ly) => {
          const o = -(lx - px0) * s + (ly - py0) * c, d = (lx - px0) * c + (ly - py0) * s;
          let t = o < -w * 0.35 ? 0.76 : o < w * 0.4 ? 0.6 : 0.44;
          if (flip) t -= 0.22;
          t += Math.sin(o * 3.4 + vn(d * 0.2, o * 0.6) * 6) * 0.07;
          return pick(WOOD, t, x, y);
        });
        for (const d of [-0.5, 0, 0.5]) {
          line([P(d * L, -w * 0.55), P(d * L + 2.5, 0), P(d * L, w * 0.55)], 0.55, M(flip ? GOLD : RED, null, flip ? 0.04 : -0.06), true);
        }
        const hole = P(-L + 3, 0);
        disc(hole[0], hole[1], 0.9, 0.9, F("22100e"), true);
      });
    };
    if (depth < 0) board();
    put(wrist);
    put(fist, hx - hx0, hy - hy0);
    if (depth >= 0) board();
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
return bullroarer_hi;
},
function(){
const compass_strip_hi = (() => {
  // 画面上の方位帯　12fps・48コマ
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
  const frameG = bake(() => {
    part(() => {
      rrect(5, 29, 59, 19, 4, M(GOLD, brush(0.1), -0.04, 1.6));
      seg(9, 30.2, 59, 30.2, 0.45, 0.45, M(GOLD, null, 0.34), true);
    });
    part(() => {
      rrect(8, 32, 53, 13, 1, (v, x, y, lx, ly) => pick(lx < 13 || lx > 55 ? GRAY : BLUE, (ly < 34 ? 0.14 : ly > 42 ? 0.06 : 0.3 - Math.abs(ly - 38) * 0.02) + (lx < 13 || lx > 55 ? 0.1 : 0) + ((y & 1) ? 0 : 0.03), x, y));
    });
  });
  const caps = bake(() => {
    for (const x of [6, 62]) {
      part(() => {
        ell(x, 38.5, 3, 9.5, M(GOLD, null, -0.02, 1.4));
        for (const y of [32.4, 44.6]) seg(x - 2.6, y, x + 2.6, y, 0.4, 0.4, M(GOLD, null, -0.26), true);
        ell(x, 38.5, 1.3, 2.6, M(RED, null, 0.08));
      });
    }
  });
  const pointer = [false, true].map(hit => bake(() => part(() => {
    poly([[28, 50], [40.5, 50], [34.2, 42]], (v, x, y, lx) => pick(GOLD, lx < 34.2 ? (hit ? 0.86 : 0.7) : (hit ? 0.66 : 0.46), x, y));
    rrect(30, 50, 9, 6, 2, M(GOLD, null, hit ? 0.1 : -0.06));
    rrect(33, 52, 3, 2, 0.8, hit ? F("ffffff") : M(BLUE, null, 0.24));
  })));
  const gems = [RED, PURPLE, GREEN].map(r => bake(() => part(() => {
    poly([[34, 33.6], [38.3, 39], [34, 44.4], [29.7, 39]], M(r, null, -0.02));
    poly([[34, 33.6], [34, 39], [29.7, 39]], M(r, null, 0.28), true);
    poly([[34, 39], [38.3, 39], [34, 44.4]], M(r, null, -0.22), true);
    disc(32.6, 37.6, 0.6, 0.6, F("ffffff"), true);
  })));

  function scene(f) {
    const scroll = f * 2;
    const at = base => ((base - scroll) % 96 + 96) % 96 - 14;
    const goal = at(48);
    const hit = Math.abs(goal - 34) < 9;
    put(frameG);
    for (let i = 0; i < 16; i++) {
      const x = at(i * 6);
      if (x < 9 || x > 59) continue;
      const big = i % 4 === 0, edge = x < 14 || x > 54;
      rrect(x, big ? 35 : 38, big ? 1.3 : 0.9, big ? 8 : 4, 0.2, F(edge ? "5d6079" : big ? "ffffff" : "c4ecff"));
      if (!edge) for (let k = 2; k < 6; k += 2) glint(x + k - 0.5, 42.6, "6fc0f5", 2);
    }
    const marks = [2, 30, 66];
    for (let i = 0; i < 3; i++) {
      const x = at(marks[i]);
      if (x >= 12 && x <= 56) put(gems[i], x - 34, 0);
    }
    put(caps);
    put(pointer[hit ? 1 : 0]);
    if (goal >= 9 && goal <= 49) {
      const lift = hit ? 2 : 0;
      part(() => {
        seg(goal, 14 - lift, goal, 33, 0.9, 0.9, M(GRAY, null, 0.14, 1.4));
        ell(goal, 13 - lift, 1.8, 1.8, M(GOLD, null, 0.1));
        const w = Math.sin(f * TAU / 8);
        poly([[goal + 1, 15 - lift], [goal + 7, 16 - lift + w], [goal + 13, 15 - lift + w], [goal + 11, 19 - lift + w], [goal + 13, 24 - lift + w], [goal + 7, 23 - lift + w], [goal + 1, 24 - lift]],
          (v, x, y, lx, ly) => pick(RED, 0.6 + Math.sin((lx - goal) * 0.6 - f * TAU / 8) * 0.14 - (ly - 19 + lift) * 0.03, x, y));
        ell(goal + 6, 19.6 - lift + w * 0.5, 2.1, 2.1, M(GOLD, null, 0.16), true);
      });
    }
    if (hit) {
      const r = 2 + (f % 4 < 2 ? 1 : 0);
      spark(18, 20, r, "ffcb3d", "fff09a");
      spark(52, 14, 5 - r, "ffcb3d", "fff09a");
      spark(22, 54, 1.2, "fff09a");
      spark(48, 55, 2.2, "ffcb3d", "fff09a");
      for (let i = 0; i < 5; i += 0.45) {
        glint(26 - i, 27 - i, "fff09a", 2); glint(42 + i, 27 - i, "fff09a", 2);
      }
    } else {
      poly([[31, 23], [38, 23], [34.5, 27]], M(CREAM, null, 0.14));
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
return compass_strip_hi;
},
function(){
const crested_helm_hi = (() => {
  // 赤い飾り毛の古代兜　12fps
  const size = 164, S0 = 72, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const BRZ = M("#4a2a14", "#7d4a1c", "#b5762a", "#e0a640", "#ffe59a");
  const RED = M("#4a0714", "#7c0f1e", "#b0172a", "#d93038", "#ff6a58");
  const DRK = M("#140a12", "#241420", "#34202c", "#46303a", "#5a404a");
  const PAT = M("#1e3a34", "#2e5a4c", "#4a8068", "#6ea488", "#9cc8aa");
  const shine = metal(BRZ, 0.9);
  // 打ち出し跡とくすんだ緑青を持つ青銅
  const bronze = (v, x, y, X, Y) => {
    const n = fbm(x * 0.55, y * 0.55);
    if (n > 0.71 && v < 0.5) return tone(PAT, v, X, Y);
    return shine(v + (vn(x * 1.3, y * 1.3) - 0.5) * 0.09 - (h2(X, Y) > 0.985 ? 0.2 : 0), x, y, X, Y);
  };
  const crest = bake((L) => {
    const top = [];
    for (let i = 0; i <= 44; i++) {
      const u = i / 44, a = PI * (1.13 - u * 1.02), j = (i & 1) * 1.3 + h2(i, 7) * 0.8;
      top.push([36 + cos(a) * (25.5 - j), 37 - sin(a) * (30.5 - j)]);
    }
    poly(L, top.concat([[63, 46], [66, 57], [62, 53], [61, 56], [58, 50], [55, 42], [50, 28], [40, 21], [30, 21], [20, 27], [15, 34]]), (v, x, y, X, Y) => {
      const r = hypot((x - 36) / 25, (y - 37) / 30), a = atan2(y - 37, x - 36);
      const s = sin(a * 74 + vn(a * 14, r * 5) * 7), s2 = sin(a * 31 - r * 9);
      let k = r > 0.93 ? 0.62 : r > 0.8 ? 0.56 : r > 0.66 ? 0.44 : 0.3;
      k += s * 0.14 + s2 * 0.08 - (x - 36) * 0.004;
      if (s > 0.86 && r > 0.72 && x < 40) k += 0.16;
      return tone(RED, k, X, Y);
    }, 0.5);
  });
  const base = bake((L) => {
    chain(L, [[19, 31], [27, 24], [36, 22], [46, 24], [53, 32]], 2.3, 2.3, bronze);
    for (let i = 0; i < 7; i++) { const u = i / 6; const x = 22 + u * 28, y = 28 - sin(u * PI) * 6 + u * 2; line(L, x, y - 1.5, x + 1, y + 1.5, col(BRZ, 0), 1); }
  });
  const helm = bake((L) => {
    // 首当て（重ね板）
    const neck = mk();
    poly(neck, [[46, 42], [54, 44], [60, 58], [54, 60], [43, 55]], bronze, (x, y) => (x < 52 ? 0.6 : 0.42) - ((y + x * 0.35) % 4.2 < 0.7 ? 0.24 : 0) + ((y + x * 0.35) % 4.2 > 3.3 ? 0.14 : 0));
    seal(neck);
    for (let i = 0; i < size * size; i++) if (neck.d[i]) plot(L, i % size, (i / size) | 0, neck.d[i]);
    // 鉢
    area(L, 16, 23, 56, 58, (x, y, X, Y) => {
      const e = ((x - 36) / 19.4) ** 2 + ((y - 41) / 17.4) ** 2 <= 1;
      const low = y >= 40 && y <= 57 && x >= 17 && x <= 55 - max(0, y - 46) * 0.45 && !(y > 50 + max(0, x - 40) * 0.5 && x > 28 && y > 52);
      if (!e && !low) return 0;
      const nx = cl((x - 36) / 20.5, -0.98, 0.98), ny = cl((y - 40) / 19, -0.98, 0.3);
      let v = 0.08 + lt(nx, ny, sqrt(max(0, 1 - nx * nx - ny * ny))) * 0.82;
      const g = ((x - 27) / 3.4) ** 2 + ((y - 31) / 5) ** 2;
      if (g < 1) v += 0.24 * (1 - g);
      return bronze(v, x, y, X, Y);
    });
    // 鉢の稜線
    for (let y = 25; y < 37; y += 0.3) { const x = 37 + (y - 25) * 0.12; line(L, x, y, x, y, col(BRZ, 4), 1); line(L, x + 0.7, y, x + 0.7, y, col(BRZ, 1), 1); }
  });
  const face = bake((L) => {
    poly(L, [[17, 43], [26, 41], [30, 45], [27, 49], [28, 66], [22, 66], [18, 52]], rough(DRK, 0.2), (x, y) => 0.22 + (x - 17) * 0.012 + (y > 60 ? 0.1 : 0));
  }, false);
  const guards = bake((L) => {
    const a = mk(), b = mk(), c = mk();
    poly(a, [[14.8, 40], [20.2, 40], [20.2, 52.5], [17.5, 55.5], [15, 50]], bronze, (x) => 0.82 - (x - 15) * 0.07);
    poly(b, [[29, 43], [37, 42.5], [42, 45], [43.4, 55], [39, 62], [35, 65.5], [28, 66.4], [25.8, 62], [26, 56], [30, 50]], bronze, (x, y) => {
      const nx = (x - 35) / 11, ny = (y - 53) / 17;
      return 0.1 + lt(nx * 0.8, ny * 0.6, sqrt(max(0, 1 - nx * nx * 0.64 - ny * ny * 0.36))) * 0.78;
    });
    chain(c, [[16, 40], [28, 37], [44, 39], [55.5, 43]], 1.8, 1.8, bronze);
    seal(a); seal(b); seal(c);
    for (const p of [a, b, c]) for (let i = 0; i < size * size; i++) if (p.d[i]) plot(L, i % size, (i / size) | 0, p.d[i]);
    // 眉帯の刻み模様と頬当ての飾り線
    for (let x = 19; x < 53; x += 3) { const y = x < 28 ? 40 - (x - 16) * 0.25 : x < 44 ? 37 + (x - 28) * 0.125 : 39 + (x - 44) * 0.36; line(L, x, y - 0.6, x + 1.2, y + 0.6, col(BRZ, 0), 1); }
    const inner = [[31, 46], [39, 46.5], [40.5, 54.5], [37, 60.5], [33.5, 63], [29, 63.5], [28, 58], [31.5, 51], [31, 46]];
    for (let i = 0; i + 1 < inner.length; i++) {
      line(L, inner[i][0], inner[i][1], inner[i + 1][0], inner[i + 1][1], col(BRZ, 0), 1);
      line(L, inner[i][0] + 0.5, inner[i][1] + 0.5, inner[i + 1][0] + 0.5, inner[i + 1][1] + 0.5, col(BRZ, 4), 1);
    }
  }, false, false);
  const rivets = bake((L) => {
    for (const q of [[24, 38], [31, 37.5], [39, 38.5], [47, 41], [34, 46], [39.5, 49], [37.5, 59], [31, 63], [53, 50], [57, 56]]) ell(L, q[0], q[1], 1.15, 1.15, metal(BRZ, 1.2));
  }, false);

  function scene(f) {
    const ph = f * TAU / N;
    warp(crest, (x) => sin(ph * 2 - (x - 13) * 0.15) * (0.4 + max(0, x - 18) * 0.035), (y) => (y > 30 ? sin(ph * 2 - 2 - (y - 30) * 0.12) * (y - 30) * 0.08 : 0));
    put(base); put(helm); put(face); put(guards); put(rivets);
    const s = f % 24;
    if (s < 12) {
      const x = 20 + s * 3;
      for (let k = 0; k < 16; k++) {
        const t = k * 0.45, a = x - t * 0.6, b = 27 + t + abs(x - 36) * 0.25;
        dot(a, b, k > 3 && k < 12 ? "#ffffff" : "#ffe59a", k > 5 && k < 10 ? 2 : 1);
      }
    }
    if (s >= 12 && s < 17) spark(28, 30, 3.2 - abs(s - 14), "#fff0a0");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return crested_helm_hi;
},
function(){
const frilled_shark_hi = (() => {
  // 深海の古代鮫ラブカ　12fps
  const size = 164, S0 = 72, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const SKN = M("#1f1416", "#3a2622", "#5a3d30", "#7b5944", "#a48266");
  const BEL = M("#4a3430", "#6e524a", "#94756a", "#b8988a", "#d8bcae");
  const GIL = M("#5a0c18", "#8c1526", "#c22838", "#ee4a50", "#ff8a80");
  const MOU = M("#2a060e", "#4a0c18", "#701426", "#932238", "#b83a4c");
  const EYE = M("#0c3a34", "#146a5a", "#28a888", "#6ae0b8", "#d8fff0");
  const skin = (v, x, y, X, Y) => {
    let k = v + (fbm(x * 0.7, y * 0.7) - 0.5) * 0.2 + (h2(X >> 1, Y >> 1) > 0.9 ? 0.09 : 0);
    if (h2(X, Y) > 0.95) k -= 0.12;
    return tone(SKN, k * 0.9, X, Y);
  };
  const belly = (v, x, y, X, Y) => tone(BEL, v + (fbm(x * 0.9, y * 0.9) - 0.5) * 0.14 - (sin(x * 2.4) > 0.9 ? 0.1 : 0), X, Y);
  const finP = (v, x, y, X, Y) => tone(SKN, v + (sin((x * 1.1 - y * 1.9) * 2.1) > 0.7 ? -0.1 : 0.04), X, Y);
  const fins = bake((L) => {
    const e = 33 + (62 - 24) * 0.04;
    poly(L, [[44, 35], [52, 45], [57, 45.5], [61, 43], [65, 40], [68, e + 2.5], [62, e]], finP, (x, y) => 0.46 - (y - 35) * 0.018);
    poly(L, [[46, 31], [50, 27], [53, 26.5], [56, 31]], finP, 0.55);
    poly(L, [[33, 39], [35, 45], [37, 47.5], [41, 47], [42.5, 39]], finP, (x, y) => 0.42 - (y - 39) * 0.02);
  });
  const body = bake((L) => {
    const sp = [];
    for (let x = 24; x <= 62; x += 3.8) sp.push([x, 33 + (x - 24) * 0.04]);
    chain(L, sp, 7.8, 1.9, (v, x, y, X, Y) => {
      const yy = y - 33 - (x - 24) * 0.04;
      const edge = 3.2 - (x - 24) * 0.075 + sin(x * 1.7) * 0.5;
      if (yy > edge) return belly(v * 0.9 + 0.12, x, y, X, Y);
      if (abs(yy - 0.3) < 0.25 && x < 56) return tone(SKN, (X % 3 ? 0.2 : 0.6), X, Y);
      return skin(v, x, y, X, Y);
    });
    for (const q of [[34, -4], [41, -2], [47, -3], [38, 1.6], [52, -1.4], [31, -5]]) ell(L, q[0], 33 + q[1], 1.5, 0.8, skin, 0.24);
  });
  const head = bake((L) => {
    const a = mk();
    poly(a, [[5, 33], [6, 30.5], [8.5, 28], [12, 25.5], [16, 24], [24, 23.6], [28, 24], [30, 27.5], [31.4, 32], [28, 37], [18, 36.6], [7, 36.2]], skin, (x, y) => {
      const ny = (y - 31) / 8, nx = (x - 19) / 15;
      return 0.1 + lt(nx * 0.7, ny * 0.9, sqrt(max(0, 1 - nx * nx * 0.49 - ny * ny * 0.81))) * 0.85;
    });
    seal(a);
    for (let i = 0; i < size * size; i++) if (a.d[i]) plot(L, i % size, (i / size) | 0, a.d[i]);
    ell(L, 15, 29.5, 3.6, 3.1, skin, 0.12);
    ell(L, 15, 29.6, 2.9, 2.5, EYE, (x, y, nx, ny) => 0.62 + ny * 0.22);
    ell(L, 15.3, 29.8, 0.9, 2.1, () => INK);
    ell(L, 13.8, 28.7, 0.8, 0.7, () => WHITE);
    line(L, 11.5, 26.8, 18.5, 26.6, col(SKN, 0), 1);
    line(L, 8, 31, 8.6, 31.6, col(SKN, 0), 2);
    line(L, 6.5, 34.6, 26, 35.8, col(SKN, 0), 1);
    for (let i = 0; i < 16; i++) line(L, 8 + h2(i, 3) * 11, 27 + h2(i, 9) * 7, 8 + h2(i, 3) * 11, 27 + h2(i, 9) * 7, col(SKN, 1), 1);
  }, false, false);

  function tooth(x, y, d) {
    const k = [[0, 0, 0], [-0.9, -0.1, 0.55], [0.9, -0.1, 0.55]];
    for (const [ox, oy, short] of k) {
      const len = 1.9 - short;
      fline(x + ox, y + oy * d, x + ox * 1.25, y + d * len, "#fff8ea", 1);
      dot(x + ox, y, "#d8ccc0", 2, 1);
    }
    dot(x, y, "#ffffff", 2);
  }
  function scene(f) {
    const ph = f * TAU / N;
    const wav = (x) => sin(ph * 2 - x * 0.19) * (1.5 + max(0, x - 28) * 0.17);
    const by = wav(20);
    const bend = (x) => (x < 24 ? by : x < 30 ? by + (wav(x) - by) * (x - 24) / 6 : wav(x));
    const open = 3.5 + 3 * (0.5 + 0.5 * sin(ph));
    warp(fins, bend);
    warp(body, bend);
    part((L) => poly(L, [[7, 35 + by], [27, 37 + by], [24, 40 + by], [8, 38 + by + open]], MOU, (x, y) => 0.42 - (x - 7) * 0.012 - (y < 37 + by ? 0.1 : 0)), false);
    part((L) => poly(L, [[8, 38 + by + open], [20, 40 + by + open * 0.5], [29, 37 + by], [30.5, 43 + by], [26, 45 + by + open * 0.3], [20, 45.6 + by + open * 0.6], [11, 43.4 + by + open]], belly, (x, y) => 0.78 - (y - 38 - by) * 0.045));
    put(head, 0, by);
    for (let i = 0; i < 5; i++) {
      const x = 9 + i * 3.6;
      tooth(x, 36.4 + by, 1);
      tooth(x + 1.4, 37.6 + by + open * (1 - i / 6.2), -1);
    }
    for (let k = 0; k < 4; k++) {
      const x = 26 + k * 3.5, p = sin(ph * 3 - k) * 0.8, y = 33 + wav(x);
      part((L) => {
        const a = [], b = [];
        for (let j = -7 + k; j <= 9 - k; j += 1) {
          const bow = sin((j + 7 - k) / (16 - 2 * k) * PI) * 1.4, sh = (j > 0 ? p * j / 7 : 0);
          a.push([x + bow + sh - 1.1, y + j]);
          b.push([x + bow + sh + 0.5 + ((j + 20) % 2 === 0 ? 1.1 : 0), y + j]);
        }
        poly(L, a.concat(b.reverse()), (v, px, py, X, Y) => tone(GIL, v + (sin(py * 3.14) > 0.5 ? 0.08 : -0.06), X, Y), (px, py) => 0.72 - (py - y + 7) * 0.022 - (px - x < 0 ? 0.2 : 0));
      });
    }
    const b = f % 24;
    bead(4.6, 27 - b * 0.55, 0.9, "#9fdcf0", "#ffffff");
    if (b < 14) bead(8.5, 22 - b * 0.6, 1.3, "#c8f0ff", "#ffffff");
    if (b > 8) bead(6, 25 - (b - 8) * 0.8, 0.6, "#9fdcf0");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return frilled_shark_hi;
},
function(){
const bone_marrow_hi = (() => {
  // 骨の断面と骨髄　12fps
  const size = 164, S0 = 76, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const BON = M("#8a6a48", "#b8966a", "#dcc293", "#f2e0b8", "#fff8e4");
  const SPG = M("#6e3a2a", "#94553a", "#b87a52", "#d8a276", "#f0c898");
  const MAR = M("#5a0a10", "#8c1418", "#bc2426", "#e24a3c", "#ff8a6a");
  const WBC = M("#8a86b0", "#b4b0d4", "#d8d6ee", "#f4f2ff", "#ffffff");
  const NUC = M("#3a2a6a", "#5a44a0", "#7c64c8", "#a08ce0", "#c4b4f4");
  // 近い2点までの距離差で網目をつくる
  function net(x, y) {
    const xi = floor(x), yi = floor(y);
    let a = 9, b = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const d = hypot(xi + i + h2(xi + i, yi + j) - x, yi + j + h2(yi + j, xi + i + 31) - y);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    return b - a;
  }
  const bonep = (v, x, y, X, Y) => tone(BON, v + (fbm(x * 0.45, y * 1.1) - 0.5) * 0.16 - (h2(X, Y) > 0.975 ? 0.2 : 0), X, Y);
  const bone = bake((L) => {
    for (const q of [[12, 41], [12, 56], [60, 41], [60, 56]]) ell(L, q[0], q[1], 8.4, 8.4, bonep);
    poly(L, [[12, 37], [18, 38.5], [24, 41], [48, 41], [54, 38.5], [60, 37], [62, 60], [54, 58.5], [48, 56], [24, 56], [18, 58.5], [12, 60]], bonep, (x, y) => 0.68 - max(0, y - 46) * 0.032 + max(0, 44 - y) * 0.04);
  });
  const cut = bake((L) => {
    const spongy = (v, x, y, X, Y) => {
      const e = min(hypot((x - 14) / 8.6, (y - 48.5) / 9.6), hypot((x - 58) / 8.6, (y - 48.5) / 9.6));
      if (e > 0.86 && e <= 1) return tone(BON, v + 0.12 + (e > 0.94 ? -0.15 : 0.06), X, Y);
      const n = net(x * 0.44, y * 0.44);
      if (n < 0.2) return tone(SPG, v + 0.24 - n, X, Y);
      if (n < 0.3) return tone(SPG, v - 0.2, X, Y);
      return tone(MAR, 0.2 + n * 0.35, X, Y);
    };
    ell(L, 14, 48.5, 8.6, 9.6, spongy, (x, y, nx, ny) => 0.58 - nx * 0.08 - ny * 0.12);
    ell(L, 58, 48.5, 8.6, 9.6, spongy, (x, y, nx, ny) => 0.58 - nx * 0.08 - ny * 0.12);
    rect(L, 17, 44.6, 39, 8.8, spongy, (x, y) => 0.62 - (y - 45) * 0.025);
    // 皮質骨の筋
    line(L, 21, 43.6, 51, 43.6, col(BON, 4), 1);
    line(L, 21, 54.3, 51, 54.3, col(BON, 1), 1);
  }, false, 0.55);
  const marrow = bake((L) => {
    ell(L, 36, 49, 18.4, 5.6, (v, x, y, X, Y) => {
      const n = net(x * 0.75, y * 0.95);
      return tone(MAR, v * 0.72 + (n < 0.14 ? 0.2 : 0) + (vn(x * 1.4, y * 1.4) - 0.5) * 0.2, X, Y);
    }, (x, y, nx, ny) => 0.55 + ny * 0.2 - nx * nx * 0.12);
    ell(L, 36, 46.2, 12, 1.4, (v, x, y, X, Y) => ((X + Y) & 1 ? tone(MAR, 0.15, X, Y) : 0), 0.2);
  }, false, 0.6);
  const cells = [[36, 16, 8, 0, 1], [28, 8, 20, 8, 0], [45, 12, 16, 16, 0], [33, 30, 30, 24, 1], [22, 22, 30, 32, 0], [50, 22, 24, 40, 1]];

  function scene(f) {
    const ph = f * TAU / N;
    put(bone); put(cut); put(marrow);
    for (let i = 0; i < 18; i++) {
      const x = 21 + i * 1.75 + sin(ph + i), y = 47 + ((i * 7) % 6) * 0.85;
      if ((i + floor(f / 4)) % 3 === 0) bead(x, y, 0.85, "#ff8a6a", "#ffd8c8");
      else bead(x, y, 0.55, "#7a1014");
    }
    for (const c of cells) {
      const t = ((f + c[3]) % 48) / 48;
      const x = 36 + (c[0] - 36) * min(1, t * 1.6) + sin(t * 9 + c[3]) * 1.5;
      const y = 47 - t * 36;
      const r = t < 0.2 ? 1.5 + t * 12.5 : t > 0.88 ? 2.4 : 4.1;
      part((L) => {
        if (c[4]) {
          ell(L, x, y, r, r, (v, px, py, X, Y) => tone(WBC, v + (vn((px - x) * 1.8, (py - y) * 1.8) - 0.5) * 0.24, X, Y));
          if (r > 3) { ell(L, x + 0.9, y + 0.1, 1.5, 1.7, NUC); ell(L, x - 0.6, y + 1.2, 1.4, 1.1, NUC); }
        } else {
          ell(L, x, y, r + 0.8, r * 0.85, (v, px, py, X, Y) => {
            const e = hypot((px - x) / (r + 0.8), (py - y) / (r * 0.85));
            return tone(MAR, e < 0.5 ? 0.3 + (py - y) * 0.09 : v + 0.06, X, Y);
          });
          if (r > 3) ell(L, x - r * 0.5, y - r * 0.42, 1, 0.65, () => col(MAR, 4));
        }
      });
      if (c[4] && r > 2) dot(x - r * 0.5, y - r * 0.5, "#ffffff", 2);
      if (t < 0.12) { const d = 3 + t * 16; for (const a of [-2.7, -1.57, -0.45]) fline(x + cos(a) * d, y + sin(a) * d, x + cos(a) * (d + 1.4), y + sin(a) * (d + 1.4), "#ffd0c0", 1); }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bone_marrow_hi;
},
function(){
const red_light_game_hi = (() => {
  // だるまさんがころんだ　12fps
  const size = 164, S0 = 76, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const WOOD = M("#2e1a10", "#4e2e18", "#724622", "#966232", "#bc8a50");
  const LEAF = M("#123a1c", "#1e5a28", "#2e8034", "#52a83e", "#8cd052");
  const SKIN = M("#8a4a34", "#bc7450", "#eaa878", "#ffd0a4", "#ffead0");
  const HAIR = M("#1a0e10", "#2e1a18", "#4a2c22", "#6a4430", "#8e6244");
  const REDC = M("#5a0c1a", "#8e1826", "#c42c34", "#ee5044", "#ff8a70");
  const BLUE = M("#10204a", "#1c3a7a", "#2c5cb0", "#4a88da", "#84bcf4");
  const YEL = M("#8a5a0a", "#c08814", "#eeb828", "#ffdc50", "#fff4a0");
  const SOIL = M("#4a3420", "#6e5030", "#94704a", "#b8946a", "#d8b890");
  const hairP = (v, x, y, X, Y) => tone(HAIR, v + (sin(x * 4.2 + y * 1.3 + vn(x, y) * 3) > 0.7 ? 0.14 : -0.03), X, Y);
  const red = cloth(REDC), blue = cloth(BLUE), yel = cloth(YEL);
  const leafP = (v, x, y, X, Y) => {
    const n = vn(x * 0.9, y * 0.9), m = vn(x * 1.9 + 9, y * 1.9);
    return tone(LEAF, v + (n - 0.5) * 0.5 + (m > 0.68 ? 0.18 : m < 0.3 ? -0.14 : 0), X, Y);
  };
  const ground = bake((L) => {
    ell(L, 36, 64, 31.5, 3.7, rough(SOIL, 0.3, 0.8), (x, y, nx, ny) => 0.55 - ny * 0.25);
    for (let i = 0; i < 24; i++) { const x = 8 + h2(i, 1) * 56, y = 62.4 + h2(i, 2) * 3.4; ell(L, x, y, 0.8, 0.5, SOIL, i % 2 ? 0.8 : 0.2); }
  });
  const tree = bake((L) => {
    poly(L, [[9, 20], [18, 20], [18.4, 44], [19.6, 57], [24.5, 65.4], [19, 63.6], [15, 65], [12, 62.8], [5, 65.4], [9.4, 56]], (v, x, y, X, Y) => {
      const g = sin(x * 2.6 + vn(x * 0.6, y * 0.14) * 9);
      const knot = hypot((x - 13.6) / 1.6, (y - 37) / 2.4);
      if (knot < 1) return tone(WOOD, knot < 0.55 ? 0.12 : 0.62, X, Y);
      return tone(WOOD, v + (g > 0.7 ? -0.22 : g < -0.8 ? 0.14 : 0) + (vn(x * 2, y * 0.7) - 0.5) * 0.14, X, Y);
    }, (x) => 0.74 - (x - 9) * 0.042);
  });
  const canopy = bake((L) => {
    for (const [cx, cy, rx, ry] of [[24.5, 19, 8.4, 6.4], [9.5, 22, 6.4, 5.2], [14, 14, 10.4, 9.4]]) {
      const c = mk();
      ell(c, cx, cy, rx, ry, leafP);
      for (let i = 0; i < 16; i++) { const a = i * TAU / 16; ell(c, cx + cos(a) * rx * 0.9, cy + sin(a) * ry * 0.9, 1.8, 1.6, leafP, 0.45 - sin(a) * 0.25); }
      seal(c, true, 0.62);
      for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]);
    }
  }, false, false);
  // 鬼の子（後ろ向き・振り向き）
  const oni = bake((L) => {
    tube(L, 24, 52, 23, 63, 2.4, 2.1, blue); tube(L, 28.2, 52, 29.2, 63, 2.4, 2.1, blue);
  });
  const shoes = bake((L) => { ell(L, 22, 64, 3.2, 1.9, HAIR); ell(L, 30, 64, 3.2, 1.9, HAIR); });
  const torso = bake((L) => {
    poly(L, [[22.4, 39], [26, 38], [29.4, 38.4], [31, 45], [32.6, 53], [20.6, 53.4], [21.4, 45]], red, (x) => 0.76 - (x - 21) * 0.045);
    line(L, 21.4, 51.2, 32, 51, col(REDC, 0), 1);
  });
  const backHead = bake((L) => {
    ell(L, 24, 33, 7.2, 7.2, hairP);
    for (let k = -2; k <= 2; k++) line(L, 23.4 + k * 0.6, 27.5 + abs(k) * 0.5, 23.6 + k * 2.3, 38 - abs(k) * 0.7, col(HAIR, 0), 1);
    ell(L, 30.6, 34.4, 1.4, 1.8, SKIN);
  });
  const backArm = bake((L) => { chain(L, [[27, 41], [23.5, 44], [19, 35.5]], 2.1, 1.8, red); ell(L, 19, 34, 2.2, 2.2, SKIN); });
  const frontHead = bake((L) => {
    ell(L, 26, 32, 7.7, 7.7, SKIN);
    const h = mk();
    poly(h, [[18, 33], [19, 26.5], [21.6, 24], [25, 23], [29, 23.8], [32.6, 26], [34, 30.4], [30.6, 28], [28.4, 29.6], [26, 27.8], [23, 30], [21.6, 33], [21, 37.4]], hairP, (x, y) => 0.7 - (y - 23) * 0.04);
    seal(h, true, 0.6);
    for (let i = 0; i < size * size; i++) if (h.d[i]) plot(L, i % size, (i / size) | 0, h.d[i]);
    for (const ex of [27.4, 31.6]) { ell(L, ex, 32.6, 1, 1.5, () => INK); line(L, ex - 0.4, 31.8, ex - 0.4, 31.8, WHITE, 1); line(L, ex - 1.2, 30, ex + 0.8, 29.8, col(HAIR, 1), 1); }
    ell(L, 29.8, 36.8, 1.4, 1.2, REDC, 0.3);
    ell(L, 25.6, 35.4, 1.5, 0.9, REDC, 0.82); ell(L, 32.6, 35.2, 1.1, 0.8, REDC, 0.82);
  }, false);
  const frontArm = bake((L) => { chain(L, [[27, 41], [30.2, 47]], 2.1, 1.9, red); ell(L, 31, 49, 2.2, 2.2, SKIN); });
  const bang = bake((L) => {
    poly(L, [[38.8, 13], [43.4, 13], [42, 22.4], [40.2, 22.4]], YEL, (x) => 0.86 - (x - 39) * 0.08);
    ell(L, 41.1, 25.6, 1.8, 1.8, YEL);
  });
  // 忍び足の子（基準位置 x=50）
  function kidBody(turned) {
    const x = 50, lean = turned ? 0 : -2;
    const L = mk(), t = mk(), a = mk(), h = mk(), hr = mk();
    poly(t, [[x - 4 + lean, 39], [x + lean, 38], [x + 4 + lean, 39], [x + 4.4, 53.2], [x - 4.4, 53.2]], (v, px, py, X, Y) => tone(YEL, v + (py > 44 && py < 46.4 ? -0.3 : 0) + (((X + Y) & 1) ? 0.03 : -0.03), X, Y), (px) => 0.82 - (px - x + 5) * 0.052);
    if (turned) {
      chain(a, [[x - 3, 42], [x - 9, 38], [x - 13, 33]], 2.1, 1.6, yel); ell(a, x - 13, 32, 2.2, 2.2, SKIN);
      chain(a, [[x + 3, 42], [x + 9, 43], [x + 13, 39]], 2.1, 1.6, yel); ell(a, x + 13, 38, 2.2, 2.2, SKIN);
    } else {
      chain(a, [[x - 2, 42], [x - 7, 45], [x - 9, 41]], 2.1, 1.6, yel); ell(a, x - 9, 40, 2.2, 2.2, SKIN);
    }
    const hx = x + lean, hy = 32;
    ell(h, hx, hy, 7.3, 7.3, SKIN);
    poly(hr, [[hx - 7.2, hy], [hx - 6.2, hy - 6], [hx - 2.6, hy - 8], [hx + 1.5, hy - 8.3], [hx + 6, hy - 6.4], [hx + 8.2, hy], [hx + 7.4, hy + 4.2], [hx + 5.4, hy + 0.4], [hx + 3, hy - 2.2], [hx + 0.6, hy - 1.4], [hx - 2, hy - 3.4], [hx - 4.6, hy - 1.4]], hairP, (px, py) => 0.76 - (py - hy + 8) * 0.045);
    for (const p of [t, a, h, hr]) { seal(p, true, 0.66); for (let i = 0; i < size * size; i++) if (p.d[i]) plot(L, i % size, (i / size) | 0, p.d[i]); }
    for (const ex of [hx - 3.6, hx + 0.4]) { ell(L, ex, hy + 1.1, 0.9, 1.4, () => INK); line(L, ex - 0.3, hy + 0.3, ex - 0.3, hy + 0.3, WHITE, 1); }
    ell(L, hx - 6, hy + 3.4, 1.1, 0.8, REDC, 0.82); ell(L, hx + 2.6, hy + 3.4, 1.1, 0.8, REDC, 0.82);
    if (turned) ell(L, hx - 1.6, hy + 4.6, 1.2, 0.8, () => INK);
    else line(L, hx - 2.6, hy + 4.4, hx - 0.8, hy + 4.4, col(SKIN, 0), 1);
    return L;
  }
  const kidGo = kidBody(false), kidStop = kidBody(true);
  const kidLegStop = bake((L) => {
    tube(L, 50, 52, 49, 63, 2.4, 2.1, hairP); ell(L, 48, 64, 3.2, 1.9, red);
    chain(L, [[52, 51], [59, 50], [59, 57]], 2.4, 2.1, hairP); ell(L, 59, 59, 2.6, 2.1, red);
  });

  function scene(f) {
    const ph = f * TAU / N;
    const turned = f >= 26 && f < 44;
    put(ground); put(tree); put(canopy);
    for (const q of [[9, 10], [15, 8], [20, 16], [12, 17], [26, 19], [7, 21], [6, 14], [28, 23]]) {
      const s = sin(ph * 2 + q[0]) * 0.9;
      bead(q[0] + s, q[1], 0.9, "#8cd052"); bead(q[0] + s + 1, q[1] + 0.8, 0.7, "#52a83e");
    }
    put(oni); put(shoes); put(torso);
    if (!turned) {
      put(backHead); put(backArm);
      if (f % 8 < 4) { fline(31.5, 24.5, 33.5, 22.5, "#3a2a6a", 2); fline(33.5, 27.5, 36, 27, "#3a2a6a", 2); }
    } else {
      put(frontHead); put(frontArm);
      put(bang, 0, f < 29 ? -1 : 0);
    }
    const step = f < 26 ? sin(f * TAU / 13) : 0;
    const x = f < 26 ? 58 - f * 0.35 : f < 44 ? 49 : 49 + (f - 43) * 1.8;
    const bob = f < 26 ? abs(step) * 1.5 : 0;
    if (turned) put(kidLegStop, x - 50);
    else part((L) => {
      const s = step * 5;
      chain(L, [[x, 51], [x - 2 - s, 56], [x - 1 - s, 63 - max(0, s) * 0.8]], 2.4, 2.1, hairP);
      chain(L, [[x + 1, 51], [x + 1 + s * 0.6, 57], [x + 3 + s, 63 - max(0, -s) * 0.8]], 2.4, 2.1, hairP);
      ell(L, x - 2 - s, 64 - max(0, s) * 0.8, 3.2, 1.8, red); ell(L, x + 2 + s, 64 - max(0, -s) * 0.8, 3.2, 1.8, red);
    });
    put(turned ? kidStop : kidGo, x - 50, -bob);
    if (turned) {
      const hx = x + 10, y = 29 + (f % 6) * 0.3;
      bead(hx, y + 1, 1.1, "#6ac8ff", "#e8faff"); dot(hx - 0.2, y - 0.8, "#6ac8ff", 2, 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return red_light_game_hi;
},
function(){
const kneeling_chair_hi = (() => {
  // ひざ掛けバランスチェア　12fps
  const size = 164, S0 = 76, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const WOOD = M("#4a2410", "#7a421a", "#b06a2a", "#da9444", "#ffc878");
  const PAD = M("#0e2a3a", "#174a5c", "#236e80", "#3a98a4", "#76ccc8");
  const BOLT = M("#4a4a58", "#72727e", "#a0a0ac", "#d0d0da", "#ffffff");
  // 曲げ木：積層の筋が部材に沿って走る
  const bent = (dim) => (v, x, y, X, Y, t, s) => {
    const g = sin(s * 8.5 + vn(t * 9, s * 2) * 2.4);
    return tone(WOOD, v - dim + (g > 0.82 ? -0.18 : g < -0.9 ? 0.1 : 0) + (vn(x * 1.7, y * 1.7) - 0.5) * 0.08, X, Y);
  };
  const fab = cloth(PAD, 0.12);
  const chair = bake((L) => {
    const put1 = (fn, o) => {
      const c = mk(); fn(c); seal(c, true, o);
      for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]);
    };
    const frame = (ox, oy, dim) => {
      put1((c) => {
        const run = [];
        for (let x = 12; x <= 60.5; x += 3.5) run.push([x + ox, 63 + oy - ((x - 36) / 27) ** 2 * 9]);
        chain(c, run, 2.4, 2.4, bent(dim));
      });
      put1((c) => chain(c, [[18 + ox, 58 + oy], [22 + ox, 55.6 + oy], [27 + ox, 52 + oy], [36 + ox, 43 + oy], [45 + ox, 33 + oy], [49 + ox, 26 + oy]], 2.3, 2.3, bent(dim)));
      put1((c) => chain(c, [[50 + ox, 59 + oy], [47.6 + ox, 53 + oy], [44 + ox, 48 + oy], [39 + ox, 45.4 + oy], [34 + ox, 45 + oy]], 2.3, 2.3, bent(dim)));
    };
    frame(5, -5, 0.2);
    put1((c) => tube(c, 20, 56, 27, 50, 1.6, 1.6, bent(0.22)));
    put1((c) => tube(c, 50, 24, 57, 18, 1.9, 1.9, bent(0.06)));
    put1((c) => tube(c, 34, 46, 41, 40, 1.9, 1.9, bent(0.2)));
    frame(0, 0, 0);
    // 座面と膝当て
    const cushion = (top, front, side) => {
      put1((c) => poly(c, front, fab, 0.3));
      put1((c) => poly(c, side, fab, 0.17));
      put1((c) => poly(c, top, fab, (x, y) => {
        const a = top[0], b = top[1], d = top[3];
        const e1x = b[0] - a[0], e1y = b[1] - a[1], e2x = d[0] - a[0], e2y = d[1] - a[1], det = e1x * e2y - e1y * e2x;
        const u = ((x - a[0]) * e2y - (y - a[1]) * e2x) / det, w = (e1x * (y - a[1]) - e1y * (x - a[0])) / det;
        let k = 0.62 + 0.16 * sin(u * PI) * sin(w * PI) + (0.5 - w) * 0.1;
        const m = min(u, 1 - u, w, 1 - w);
        if (m > 0.09 && m < 0.14) k = (floor((u + w) * 22) & 1) ? 0.84 : 0.46;
        return k;
      }), 0.6);
    };
    cushion([[34, 27], [53, 18], [63, 22], [44, 31]], [[34, 27], [44, 31], [44, 36], [34, 32]], [[44, 31], [63, 22], [63, 27], [44, 36]]);
    cushion([[11, 46], [21, 41], [35, 47], [25, 52]], [[11, 46], [25, 52], [25, 58], [11, 52]], [[25, 52], [35, 47], [35, 53], [25, 58]]);
    for (const q of [[45.5, 34.4], [27.4, 52.6], [44.6, 48.4], [46, 60], [18.6, 57.6], [48.6, 27.6]]) {
      ell(L, q[0], q[1], 1.2, 1.2, metal(BOLT));
      line(L, q[0] - 0.5, q[1], q[0] + 0.5, q[1], col(BOLT, 0), 1);
    }
  }, false, false);

  function scene(f) {
    const a = 0.13 * sin(f * TAU / N);
    rot(chair, a, 36, 20);
    if (abs(a) > 0.09) {
      const s = a > 0 ? 1 : -1;
      for (let k = 0; k < 2; k++) arc(36 + s * 19, 58 - k * 4, 9 + k * 2, s > 0 ? -0.4 : PI - 0.1, s > 0 ? 0.1 : PI + 0.4, "#8c9cc0", 2);
    }
    if (f >= 10 && f < 16) spark(55, 19.5, 2.4 - abs(f - 13) * 0.6, "#bff4ee");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kneeling_chair_hi;
}
]);
