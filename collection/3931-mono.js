window.pixelBatch("3931-mono",[
function(){
const oauth_connect_mono = (() => {
  // 外部アカウント連携 1bit 12fps 48コマ
  const N = 48;
  const S = 156;
  const NN = S * S;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2;
  const W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const out = new Uint8Array(NN);
  const msk = new Uint8Array(NN);
  const ton = new Float32Array(NN);
  const atr = new Uint8Array(NN);
  const rim = new Uint8Array(NN);
  const B8 = [
     0,32, 8,40, 2,34,10,42,
    48,16,56,24,50,18,58,26,
    12,44, 4,36,14,46, 6,38,
    60,28,52,20,62,30,54,22,
     3,35,11,43, 1,33, 9,41,
    51,19,59,27,49,17,57,25,
    15,47, 7,39,13,45, 5,37,
    63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (B8[i] + 0.5) / 64;
  const discMap = {};
  function getDisc(r) {
    const key = Math.round(r * 10);
    if (discMap[key]) return discMap[key];
    const rr = r * r + 0.15, n = Math.ceil(r), a = [];
    for (let dy = -n; dy <= n; dy++) {
      for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy <= rr) a.push(dy * S + dx);
      }
    }
    return (discMap[key] = a);
  }
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let K = 2.38, OX = 78 - 32 * 2.38, OY = 78 - 32 * 2.38;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mix = (a, b, t) => a + (b - a) * t;
  function sx(x) { return OX + x * K; }
  function sy(y) { return OY + y * K; }
  function put(ix, iy, t, mode) {
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    msk[i] = 1;
    ton[i] = t;
    atr[i] = mode || 0;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function layer(fn, ol, dropY, halo) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    const rOl = ol === undefined ? 2.6 : ol;
    if (halo > 0) {
      const dh = getDisc(rOl + halo);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dh.length; k++) {
              const j = i + dh[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) out[j] = 2;
              }
            }
          }
        }
      }
    }
    if (rOl > 0) {
      const dd = getDisc(rOl);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dd.length; k++) {
              const j = i + dd[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) rim[j] = 1;
              }
            }
          }
        }
      }
      const pad = Math.ceil(rOl) + 1;
      const rya = Math.max(2, ya - pad), ryb = Math.min(S - 3, yb + pad);
      const rxa = Math.max(2, xa - pad), rxb = Math.min(S - 3, xb + pad);
      for (let y = rya; y <= ryb; y++) {
        const row = y * S;
        for (let x = rxa; x <= rxb; x++) {
          const i = row + x;
          if (rim[i]) { out[i] = 1; rim[i] = 0; }
        }
      }
    }
    if (dropY > 0) {
      const dy = Math.round(dropY);
      for (let y = ya; y <= yb; y++) {
        const row = y * S, ty = y + dy;
        if (ty >= S - 2) continue;
        for (let x = xa; x <= xb; x++) {
          if (msk[row + x] && !msk[ty * S + x]) out[ty * S + x] = 1;
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * S, bRow = (y & 7) << 3;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (!msk[i]) continue;
        const v = ton[i], m = atr[i];
        let c;
        if (v === B) c = 1;
        else if (v === W) c = 2;
        else if (v <= 0.01) c = 1;
        else if (v >= 0.99) c = 2;
        else if (m === 1) {
          const p = (x + y) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = p === 0 ? -0.18 : p === 2 ? -0.05 : 0.14;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 2) {
          const p1 = (x + y) & 3, p2 = (x - y + 1024) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = (p1 === 0 && p2 === 0) ? -0.22 : (p1 === 0 || p2 === 0) ? -0.10 : 0.12;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 3) {
          const th = THR[bRow + (x & 7)];
          c = (y & 1) === 0 ? (v + 0.12 > th ? 2 : 1) : (v - 0.12 > th ? 2 : 1);
        } else if (m === 4) {
          const p = ((x + y) % 5);
          c = (p === 0 || p === 1) ? (v > 0.65 ? 2 : 1) : 2;
        } else {
          c = v > THR[bRow + (x & 7)] ? 2 : 1;
        }
        out[i] = c;
        msk[i] = 0;
        atr[i] = 0;
      }
    }
  }
  // mode: 0=bayer8, 1=diagHatch, 2=crossHatch, 3=hLines, 4=boldDiag
  function scan(x0, y0, x1, y1, fn, mode) {
    const xa = Math.max(4, Math.floor(sx(x0)) - 1);
    const xb = Math.min(S - 5, Math.ceil(sx(x1)) + 1);
    const ya = Math.max(4, Math.floor(sy(y0)) - 1);
    const yb = Math.min(S - 5, Math.ceil(sy(y1)) + 1);
    const fnc = typeof fn === "function";
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      for (let ix = xa; ix <= xb; ix++) {
        const lx = (ix - OX) / K;
        const v = fnc ? fn(lx, ly, ix, iy) : fn;
        if (v !== null && v !== undefined) put(ix, iy, v, mode);
      }
    }
  }
  function inRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    if (lx < x || ly < y || lx > x + w || ly > y + h) return false;
    const dx = Math.max(x + rr - lx, 0, lx - (x + w - rr));
    const dy = Math.max(y + rr - ly, 0, ly - (y + h - rr));
    return dx * dx + dy * dy <= rr * rr + 0.01;
  }
  function dRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const qx = Math.abs(lx - cx) - (w * 0.5 - rr);
    const qy = Math.abs(ly - cy) - (h * 0.5 - rr);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - rr;
  }
  function rrect(x, y, w, h, r, t, mode) {
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      return dRR(lx, ly, x, y, w, h, r) <= 0 ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function rrBevel(x, y, w, h, r, tMid, tHi, tSh, tSide, mode) {
    const side = tSide === undefined ? tSh : tSide;
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const d = dRR(lx, ly, x, y, w, h, r);
      if (d > 0) return null;
      const u = clamp((lx - x) / Math.max(1, w), 0, 1);
      const v = clamp((ly - y) / Math.max(1, h), 0, 1);
      if (side !== undefined && ly >= y + h - 1.9) return side;
      if (tHi !== undefined && (ly <= y + 1.15 || (lx <= x + 1.0 && v < 0.72))) return tHi;
      if (tSh !== undefined && (ly >= y + h - 2.9 || lx >= x + w - 1.1)) return tSh;
      if (typeof tMid === "function") return tMid(lx, ly, u, v, d);
      if (tMid === W) return W;
      if (tMid === B) return B;
      return clamp(tMid + (0.45 - v) * 0.14 + (0.35 - u) * 0.08, 0, 1);
    }, mode);
  }
  function rrBorder(x, y, w, h, r, th, t, dash, mode) {
    const hw = w - th * 2, hh = h - th * 2, ir = Math.max(0, r - th);
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const do0 = dRR(lx, ly, x, y, w, h, r);
      if (do0 > 0) return null;
      const di0 = dRR(lx, ly, x + th, y + th, hw, hh, ir);
      if (di0 < 0) return null;
      if (dash) {
        const cx = x + w * 0.5, cy = y + h * 0.5;
        let k;
        if (Math.abs(ly - y) < th * 1.15) k = lx - x;
        else if (Math.abs(lx - (x + w)) < th * 1.15) k = w + (ly - y);
        else if (Math.abs(ly - (y + h)) < th * 1.15) k = w + h + (x + w - lx);
        else k = 2 * w + h + (y + h - ly);
        const per = dash[0] + dash[1];
        const m = (((k + dash[2]) % per) + per) % per;
        if (m >= dash[0]) return null;
        if (m < 0.45 || m > dash[0] - 0.45) return typeof t === "function" ? t(lx, ly) : t;
      }
      return typeof t === "function" ? t(lx, ly, do0, di0) : t;
    }, mode);
  }
  function rect(x, y, w, h, t, mode) {
    scan(x, y, x + w, y + h, (lx, ly) => {
      return (lx >= x && lx <= x + w && ly >= y && ly <= y + h) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function disc(cx, cy, rx, ry, t, mode) {
    scan(cx - rx - 0.5, cy - ry - 0.5, cx + rx + 0.5, cy + ry + 0.5, (lx, ly) => {
      const dx = (lx - cx) / rx, dy = (ly - cy) / ry;
      if (dx * dx + dy * dy > 1.0) return null;
      return typeof t === "function" ? t(lx, ly, dx, dy) : t;
    }, mode);
  }
  function sphere(cx, cy, r, tSh, tMid, tHi, spec, mode) {
    const lo = tSh === W ? 1 : tSh === B ? 0 : tSh;
    const mid = tMid === W ? 1 : tMid === B ? 0 : tMid;
    const hi = tHi === undefined ? undefined : (tHi === W ? 1 : tHi === B ? 0 : tHi);
    scan(cx - r - 0.5, cy - r - 0.5, cx + r + 0.5, cy + r + 0.5, (lx, ly) => {
      const dx = (lx - cx) / r, dy = (ly - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const nl = clamp(-0.46 * dx - 0.52 * dy + 0.72 * nz, 0, 1);
      if (spec && d2 < 0.85) {
        const sp = Math.hypot(dx + 0.36, dy + 0.38);
        if (sp < 0.24) return W;
        if (sp < 0.35 && hi !== undefined) return Math.min(1, hi + 0.08);
      }
      if (nl < 0.26) return lo;
      if (nl > 0.76 && hi !== undefined) return mix(mid, hi, clamp((nl - 0.76) / 0.24, 0, 1));
      return mix(lo, mid, clamp((nl - 0.20) / 0.58, 0, 1));
    }, mode);
  }
  function ring(cx, cy, rOut, rIn, t, a0, a1, mode) {
    const hasArc = a0 !== undefined && a1 !== undefined;
    let lo = a0, hi = a1;
    if (hasArc) {
      while (hi < lo) hi += Math.PI * 2;
    }
    scan(cx - rOut - 0.5, cy - rOut - 0.5, cx + rOut + 0.5, cy + rOut + 0.5, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > rOut || d < rIn) return null;
      if (hasArc) {
        let a = Math.atan2(ly - cy, lx - cx);
        while (a < lo) a += Math.PI * 2;
        if (a > hi) return null;
      }
      return typeof t === "function" ? t(lx, ly, d) : t;
    }, mode);
  }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const f = l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * f), py - (ay + dy * f));
  }
  function line(ax, ay, bx, by, rad, t, mode) {
    const r = rad === undefined ? 0.55 : rad;
    const x0 = Math.min(ax, bx) - r - 0.6, x1 = Math.max(ax, bx) + r + 0.6;
    const y0 = Math.min(ay, by) - r - 0.6, y1 = Math.max(ay, by) + r + 0.6;
    scan(x0, y0, x1, y1, (lx, ly) => {
      return segDist(lx, ly, ax, ay, bx, by) <= r ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, t, mode) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < x0) x0 = pts[i][0];
      if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    scan(x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5, (lx, ly) => {
      return inPoly(lx, ly, pts) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function polyEdge(pts, rad, t, mode) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], rad, t, mode);
    }
  }
  function star4(cx, cy, r, w, tOuter, tCore) {
    const pts = [
      [cx, cy - r], [cx + w, cy - w], [cx + r, cy], [cx + w, cy + w],
      [cx, cy + r], [cx - w, cy + w], [cx - r, cy], [cx - w, cy - w]
    ];
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d < w * 0.95) return tCore === undefined ? W : tCore;
      if (lx > cx + 0.4 && ly > cy + 0.4 && tOuter !== W) return typeof tOuter === "number" ? Math.max(0.18, tOuter - 0.25) : tOuter;
      return tOuter;
    }, 0);
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintBand(pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        if (ton[i] === B) continue;
        const lx = (ix - OX) / K;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function glintMask(fn, pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        const lx = (ix - OX) / K;
        if (!fn(lx, ly)) continue;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = out[i];
      px32[i] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    out.fill(0);
    const pT = u < 0.62 ? u / 0.62 : -1;
    const endGlow = u >= 0.56 && u < 0.84;
    // Opposing center arrows
    layer(() => {
      rrect(24, 25, 13, 4.0, 0.5, 0.66);
      line(24, 25.8, 36, 25.8, 0.45, W);
      poly([[35, 21], [42, 27], [35, 33]], 0.66);
      line(35.4, 21.5, 41.2, 27, 0.5, W);
      rrect(27, 36, 13, 4.0, 0.5, 0.42);
      line(27, 36.8, 39, 36.8, 0.45, W);
      poly([[29, 32], [22, 38], [29, 44]], 0.42);
      line(28.6, 32.5, 22.8, 38, 0.5, W);
      if (pT >= 0) {
        disc(24 + pT * 15, 27, 2.1, 2.1, W);
        disc(39 - pT * 15, 38, 2.1, 2.1, W);
      }
    }, 2.3, 1.1);
    // Left blue person circular badge
    layer(() => {
      sphere(16, 32, 10.6, 0.18, endGlow ? 0.78 : 0.44, endGlow ? W : 0.62, false);
      disc(16, 28, 3.6, 3.6, B);
      disc(16, 27.8, 2.8, 2.8, W);
      scan(10, 32, 22, 40, (lx, ly) => {
        const d = Math.hypot((lx - 16) / 6.2, (ly - 39) / 5.9);
        if (d > 1.0 || Math.hypot(lx - 16, ly - 32) > 9.3) return null;
        return Math.hypot((lx - 16) / 5.4, (ly - 39) / 5.1) > 1.0 ? B : W;
      }, 0);
    }, 2.6, 1.4);
    // Right green shield badge with golden keyhole emblem
    layer(() => {
      poly(shieldPts(48, 33, 10.4, 12.2), 0.16, 2);
      poly(shieldPts(48, 32, 8.8, 10.5), endGlow ? 0.84 : 0.42, 1);
      if (!endGlow) polyEdge(shieldPts(48, 32, 8.5, 10.1), 0.45, 0.88);
      // Keyhole/key emblem
      disc(48, 29, 3.4, 3.4, B);
      disc(48, 29, 2.6, 2.6, W);
      rrect(46.8, 31, 2.4, 7.2, 0.4, B);
      rrect(47.2, 31.2, 1.6, 6.4, 0.3, W);
      rrect(48.2, 34, 3.2, 2.0, 0.3, W);
    }, 2.6, 1.4);
    flush();
    return canvas;
  };
})();
return oauth_connect_mono;
},
function(){
const privacy_incognito_mono = (() => {
  // シークレット閲覧 1bit 12fps 48コマ
  const N = 48;
  const S = 156;
  const NN = S * S;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2;
  const W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const out = new Uint8Array(NN);
  const msk = new Uint8Array(NN);
  const ton = new Float32Array(NN);
  const atr = new Uint8Array(NN);
  const rim = new Uint8Array(NN);
  const B8 = [
     0,32, 8,40, 2,34,10,42,
    48,16,56,24,50,18,58,26,
    12,44, 4,36,14,46, 6,38,
    60,28,52,20,62,30,54,22,
     3,35,11,43, 1,33, 9,41,
    51,19,59,27,49,17,57,25,
    15,47, 7,39,13,45, 5,37,
    63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (B8[i] + 0.5) / 64;
  const discMap = {};
  function getDisc(r) {
    const key = Math.round(r * 10);
    if (discMap[key]) return discMap[key];
    const rr = r * r + 0.15, n = Math.ceil(r), a = [];
    for (let dy = -n; dy <= n; dy++) {
      for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy <= rr) a.push(dy * S + dx);
      }
    }
    return (discMap[key] = a);
  }
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let K = 2.38, OX = 78 - 32 * 2.38, OY = 78 - 32 * 2.38;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mix = (a, b, t) => a + (b - a) * t;
  function sx(x) { return OX + x * K; }
  function sy(y) { return OY + y * K; }
  function put(ix, iy, t, mode) {
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    msk[i] = 1;
    ton[i] = t;
    atr[i] = mode || 0;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function layer(fn, ol, dropY, halo) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    const rOl = ol === undefined ? 2.6 : ol;
    if (halo > 0) {
      const dh = getDisc(rOl + halo);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dh.length; k++) {
              const j = i + dh[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) out[j] = 2;
              }
            }
          }
        }
      }
    }
    if (rOl > 0) {
      const dd = getDisc(rOl);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dd.length; k++) {
              const j = i + dd[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) rim[j] = 1;
              }
            }
          }
        }
      }
      const pad = Math.ceil(rOl) + 1;
      const rya = Math.max(2, ya - pad), ryb = Math.min(S - 3, yb + pad);
      const rxa = Math.max(2, xa - pad), rxb = Math.min(S - 3, xb + pad);
      for (let y = rya; y <= ryb; y++) {
        const row = y * S;
        for (let x = rxa; x <= rxb; x++) {
          const i = row + x;
          if (rim[i]) { out[i] = 1; rim[i] = 0; }
        }
      }
    }
    if (dropY > 0) {
      const dy = Math.round(dropY);
      for (let y = ya; y <= yb; y++) {
        const row = y * S, ty = y + dy;
        if (ty >= S - 2) continue;
        for (let x = xa; x <= xb; x++) {
          if (msk[row + x] && !msk[ty * S + x]) out[ty * S + x] = 1;
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * S, bRow = (y & 7) << 3;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (!msk[i]) continue;
        const v = ton[i], m = atr[i];
        let c;
        if (v === B) c = 1;
        else if (v === W) c = 2;
        else if (v <= 0.01) c = 1;
        else if (v >= 0.99) c = 2;
        else if (m === 1) {
          const p = (x + y) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = p === 0 ? -0.18 : p === 2 ? -0.05 : 0.14;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 2) {
          const p1 = (x + y) & 3, p2 = (x - y + 1024) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = (p1 === 0 && p2 === 0) ? -0.22 : (p1 === 0 || p2 === 0) ? -0.10 : 0.12;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 3) {
          const th = THR[bRow + (x & 7)];
          c = (y & 1) === 0 ? (v + 0.12 > th ? 2 : 1) : (v - 0.12 > th ? 2 : 1);
        } else if (m === 4) {
          const p = ((x + y) % 5);
          c = (p === 0 || p === 1) ? (v > 0.65 ? 2 : 1) : 2;
        } else {
          c = v > THR[bRow + (x & 7)] ? 2 : 1;
        }
        out[i] = c;
        msk[i] = 0;
        atr[i] = 0;
      }
    }
  }
  // mode: 0=bayer8, 1=diagHatch, 2=crossHatch, 3=hLines, 4=boldDiag
  function scan(x0, y0, x1, y1, fn, mode) {
    const xa = Math.max(4, Math.floor(sx(x0)) - 1);
    const xb = Math.min(S - 5, Math.ceil(sx(x1)) + 1);
    const ya = Math.max(4, Math.floor(sy(y0)) - 1);
    const yb = Math.min(S - 5, Math.ceil(sy(y1)) + 1);
    const fnc = typeof fn === "function";
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      for (let ix = xa; ix <= xb; ix++) {
        const lx = (ix - OX) / K;
        const v = fnc ? fn(lx, ly, ix, iy) : fn;
        if (v !== null && v !== undefined) put(ix, iy, v, mode);
      }
    }
  }
  function inRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    if (lx < x || ly < y || lx > x + w || ly > y + h) return false;
    const dx = Math.max(x + rr - lx, 0, lx - (x + w - rr));
    const dy = Math.max(y + rr - ly, 0, ly - (y + h - rr));
    return dx * dx + dy * dy <= rr * rr + 0.01;
  }
  function dRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const qx = Math.abs(lx - cx) - (w * 0.5 - rr);
    const qy = Math.abs(ly - cy) - (h * 0.5 - rr);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - rr;
  }
  function rrect(x, y, w, h, r, t, mode) {
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      return dRR(lx, ly, x, y, w, h, r) <= 0 ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function rrBevel(x, y, w, h, r, tMid, tHi, tSh, tSide, mode) {
    const side = tSide === undefined ? tSh : tSide;
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const d = dRR(lx, ly, x, y, w, h, r);
      if (d > 0) return null;
      const u = clamp((lx - x) / Math.max(1, w), 0, 1);
      const v = clamp((ly - y) / Math.max(1, h), 0, 1);
      if (side !== undefined && ly >= y + h - 1.9) return side;
      if (tHi !== undefined && (ly <= y + 1.15 || (lx <= x + 1.0 && v < 0.72))) return tHi;
      if (tSh !== undefined && (ly >= y + h - 2.9 || lx >= x + w - 1.1)) return tSh;
      if (typeof tMid === "function") return tMid(lx, ly, u, v, d);
      if (tMid === W) return W;
      if (tMid === B) return B;
      return clamp(tMid + (0.45 - v) * 0.14 + (0.35 - u) * 0.08, 0, 1);
    }, mode);
  }
  function rrBorder(x, y, w, h, r, th, t, dash, mode) {
    const hw = w - th * 2, hh = h - th * 2, ir = Math.max(0, r - th);
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const do0 = dRR(lx, ly, x, y, w, h, r);
      if (do0 > 0) return null;
      const di0 = dRR(lx, ly, x + th, y + th, hw, hh, ir);
      if (di0 < 0) return null;
      if (dash) {
        const cx = x + w * 0.5, cy = y + h * 0.5;
        let k;
        if (Math.abs(ly - y) < th * 1.15) k = lx - x;
        else if (Math.abs(lx - (x + w)) < th * 1.15) k = w + (ly - y);
        else if (Math.abs(ly - (y + h)) < th * 1.15) k = w + h + (x + w - lx);
        else k = 2 * w + h + (y + h - ly);
        const per = dash[0] + dash[1];
        const m = (((k + dash[2]) % per) + per) % per;
        if (m >= dash[0]) return null;
        if (m < 0.45 || m > dash[0] - 0.45) return typeof t === "function" ? t(lx, ly) : t;
      }
      return typeof t === "function" ? t(lx, ly, do0, di0) : t;
    }, mode);
  }
  function rect(x, y, w, h, t, mode) {
    scan(x, y, x + w, y + h, (lx, ly) => {
      return (lx >= x && lx <= x + w && ly >= y && ly <= y + h) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function disc(cx, cy, rx, ry, t, mode) {
    scan(cx - rx - 0.5, cy - ry - 0.5, cx + rx + 0.5, cy + ry + 0.5, (lx, ly) => {
      const dx = (lx - cx) / rx, dy = (ly - cy) / ry;
      if (dx * dx + dy * dy > 1.0) return null;
      return typeof t === "function" ? t(lx, ly, dx, dy) : t;
    }, mode);
  }
  function sphere(cx, cy, r, tSh, tMid, tHi, spec, mode) {
    const lo = tSh === W ? 1 : tSh === B ? 0 : tSh;
    const mid = tMid === W ? 1 : tMid === B ? 0 : tMid;
    const hi = tHi === undefined ? undefined : (tHi === W ? 1 : tHi === B ? 0 : tHi);
    scan(cx - r - 0.5, cy - r - 0.5, cx + r + 0.5, cy + r + 0.5, (lx, ly) => {
      const dx = (lx - cx) / r, dy = (ly - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const nl = clamp(-0.46 * dx - 0.52 * dy + 0.72 * nz, 0, 1);
      if (spec && d2 < 0.85) {
        const sp = Math.hypot(dx + 0.36, dy + 0.38);
        if (sp < 0.24) return W;
        if (sp < 0.35 && hi !== undefined) return Math.min(1, hi + 0.08);
      }
      if (nl < 0.26) return lo;
      if (nl > 0.76 && hi !== undefined) return mix(mid, hi, clamp((nl - 0.76) / 0.24, 0, 1));
      return mix(lo, mid, clamp((nl - 0.20) / 0.58, 0, 1));
    }, mode);
  }
  function ring(cx, cy, rOut, rIn, t, a0, a1, mode) {
    const hasArc = a0 !== undefined && a1 !== undefined;
    let lo = a0, hi = a1;
    if (hasArc) {
      while (hi < lo) hi += Math.PI * 2;
    }
    scan(cx - rOut - 0.5, cy - rOut - 0.5, cx + rOut + 0.5, cy + rOut + 0.5, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > rOut || d < rIn) return null;
      if (hasArc) {
        let a = Math.atan2(ly - cy, lx - cx);
        while (a < lo) a += Math.PI * 2;
        if (a > hi) return null;
      }
      return typeof t === "function" ? t(lx, ly, d) : t;
    }, mode);
  }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const f = l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * f), py - (ay + dy * f));
  }
  function line(ax, ay, bx, by, rad, t, mode) {
    const r = rad === undefined ? 0.55 : rad;
    const x0 = Math.min(ax, bx) - r - 0.6, x1 = Math.max(ax, bx) + r + 0.6;
    const y0 = Math.min(ay, by) - r - 0.6, y1 = Math.max(ay, by) + r + 0.6;
    scan(x0, y0, x1, y1, (lx, ly) => {
      return segDist(lx, ly, ax, ay, bx, by) <= r ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, t, mode) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < x0) x0 = pts[i][0];
      if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    scan(x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5, (lx, ly) => {
      return inPoly(lx, ly, pts) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function polyEdge(pts, rad, t, mode) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], rad, t, mode);
    }
  }
  function star4(cx, cy, r, w, tOuter, tCore) {
    const pts = [
      [cx, cy - r], [cx + w, cy - w], [cx + r, cy], [cx + w, cy + w],
      [cx, cy + r], [cx - w, cy + w], [cx - r, cy], [cx - w, cy - w]
    ];
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d < w * 0.95) return tCore === undefined ? W : tCore;
      if (lx > cx + 0.4 && ly > cy + 0.4 && tOuter !== W) return typeof tOuter === "number" ? Math.max(0.18, tOuter - 0.25) : tOuter;
      return tOuter;
    }, 0);
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintBand(pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        if (ton[i] === B) continue;
        const lx = (ix - OX) / K;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function glintMask(fn, pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        const lx = (ix - OX) / K;
        if (!fn(lx, ly)) continue;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = out[i];
      px32[i] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    out.fill(0);
    const dip = u < 0.35 ? ease(u / 0.35) * 2.5 : u < 0.65 ? 2.5 : (1 - ease((u - 0.65) / 0.35)) * 2.5;
    const glintX = u >= 0.22 && u < 0.72 ? 12 + ((u - 0.22) / 0.50) * 44 : -99;
    // Crisp white divider bar beneath fedora
    layer(() => {
      rrBevel(8, 30, 48, 5.2, 2.2, 0.98, W, 0.68, 0.46, 0);
    }, 2.6, 1.3);
    // Round dark spectacles lenses
    layer(() => {
      rrect(27, 42, 10, 3.0, 0.6, 0.20, 2);
      for (const lx0 of [20, 44]) {
        sphere(lx0, 45, 9.2, 0.14, 0.34, 0.72, false, 1);
        disc(lx0, 45, 6.9, 6.9, B);
        disc(lx0, 45, 6.1, 6.1, 0.24, 2);
        disc(lx0 - 1.5, 43.4, 3.6, 2.8, 0.48, 0);
        ring(lx0, 45, 5.2, 4.4, 0.85, Math.PI * 1.1, Math.PI * 1.46);
      }
      if (glintX > 0) {
        glintMask((lx, ly) => {
          return Math.hypot(lx - 20, ly - 45) <= 6.1 || Math.hypot(lx - 44, ly - 45) <= 6.1;
        }, glintX + 26, 4.2, W, 0.78);
      }
    }, 2.7, 1.4);
    // Stylish black fedora hat dipping down
    layer(() => {
      disc(32, 27 + dip, 22.5, 4.5, 0.08, 2);
      disc(32, 26 + dip, 22.0, 3.6, 0.18, 2);
      line(13.5, 24.4 + dip, 50.5, 24.4 + dip, 0.55, 0.72);
      poly([[18, 26 + dip], [21, 11 + dip], [28, 10 + dip], [32, 12 + dip], [36, 10 + dip], [43, 11 + dip], [46, 26 + dip]], 0.10, 2);
      poly([[20.5, 23.5 + dip], [22.8, 12 + dip], [29, 11 + dip], [32, 13 + dip], [36, 12 + dip], [41.2, 13 + dip], [43.5, 23.5 + dip]], 0.20, 2);
      line(22, 14 + dip, 20.8, 21.5 + dip, 0.6, 0.80);
      line(24, 12 + dip, 28, 12 + dip, 0.55, 0.80);
      // Light ribbon band across crown base
      rrect(19, 22 + dip, 26, 3.0, 0.5, 0.72, 3);
      line(20, 22.6 + dip, 36, 22.6 + dip, 0.45, W);
    }, 2.8, 1.6);
    flush();
    return canvas;
  };
})();
return privacy_incognito_mono;
},
function(){
const cookie_consent_mono = (() => {
  // クッキー設定 1bit 12fps 48コマ
  const N = 48;
  const S = 156;
  const NN = S * S;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2;
  const W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const out = new Uint8Array(NN);
  const msk = new Uint8Array(NN);
  const ton = new Float32Array(NN);
  const atr = new Uint8Array(NN);
  const rim = new Uint8Array(NN);
  const B8 = [
     0,32, 8,40, 2,34,10,42,
    48,16,56,24,50,18,58,26,
    12,44, 4,36,14,46, 6,38,
    60,28,52,20,62,30,54,22,
     3,35,11,43, 1,33, 9,41,
    51,19,59,27,49,17,57,25,
    15,47, 7,39,13,45, 5,37,
    63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (B8[i] + 0.5) / 64;
  const discMap = {};
  function getDisc(r) {
    const key = Math.round(r * 10);
    if (discMap[key]) return discMap[key];
    const rr = r * r + 0.15, n = Math.ceil(r), a = [];
    for (let dy = -n; dy <= n; dy++) {
      for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy <= rr) a.push(dy * S + dx);
      }
    }
    return (discMap[key] = a);
  }
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let K = 2.38, OX = 78 - 32 * 2.38, OY = 78 - 32 * 2.38;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mix = (a, b, t) => a + (b - a) * t;
  function sx(x) { return OX + x * K; }
  function sy(y) { return OY + y * K; }
  function put(ix, iy, t, mode) {
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    msk[i] = 1;
    ton[i] = t;
    atr[i] = mode || 0;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function layer(fn, ol, dropY, halo) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    const rOl = ol === undefined ? 2.6 : ol;
    if (halo > 0) {
      const dh = getDisc(rOl + halo);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dh.length; k++) {
              const j = i + dh[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) out[j] = 2;
              }
            }
          }
        }
      }
    }
    if (rOl > 0) {
      const dd = getDisc(rOl);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dd.length; k++) {
              const j = i + dd[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) rim[j] = 1;
              }
            }
          }
        }
      }
      const pad = Math.ceil(rOl) + 1;
      const rya = Math.max(2, ya - pad), ryb = Math.min(S - 3, yb + pad);
      const rxa = Math.max(2, xa - pad), rxb = Math.min(S - 3, xb + pad);
      for (let y = rya; y <= ryb; y++) {
        const row = y * S;
        for (let x = rxa; x <= rxb; x++) {
          const i = row + x;
          if (rim[i]) { out[i] = 1; rim[i] = 0; }
        }
      }
    }
    if (dropY > 0) {
      const dy = Math.round(dropY);
      for (let y = ya; y <= yb; y++) {
        const row = y * S, ty = y + dy;
        if (ty >= S - 2) continue;
        for (let x = xa; x <= xb; x++) {
          if (msk[row + x] && !msk[ty * S + x]) out[ty * S + x] = 1;
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * S, bRow = (y & 7) << 3;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (!msk[i]) continue;
        const v = ton[i], m = atr[i];
        let c;
        if (v === B) c = 1;
        else if (v === W) c = 2;
        else if (v <= 0.01) c = 1;
        else if (v >= 0.99) c = 2;
        else if (m === 1) {
          const p = (x + y) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = p === 0 ? -0.18 : p === 2 ? -0.05 : 0.14;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 2) {
          const p1 = (x + y) & 3, p2 = (x - y + 1024) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = (p1 === 0 && p2 === 0) ? -0.22 : (p1 === 0 || p2 === 0) ? -0.10 : 0.12;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 3) {
          const th = THR[bRow + (x & 7)];
          c = (y & 1) === 0 ? (v + 0.12 > th ? 2 : 1) : (v - 0.12 > th ? 2 : 1);
        } else if (m === 4) {
          const p = ((x + y) % 5);
          c = (p === 0 || p === 1) ? (v > 0.65 ? 2 : 1) : 2;
        } else {
          c = v > THR[bRow + (x & 7)] ? 2 : 1;
        }
        out[i] = c;
        msk[i] = 0;
        atr[i] = 0;
      }
    }
  }
  // mode: 0=bayer8, 1=diagHatch, 2=crossHatch, 3=hLines, 4=boldDiag
  function scan(x0, y0, x1, y1, fn, mode) {
    const xa = Math.max(4, Math.floor(sx(x0)) - 1);
    const xb = Math.min(S - 5, Math.ceil(sx(x1)) + 1);
    const ya = Math.max(4, Math.floor(sy(y0)) - 1);
    const yb = Math.min(S - 5, Math.ceil(sy(y1)) + 1);
    const fnc = typeof fn === "function";
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      for (let ix = xa; ix <= xb; ix++) {
        const lx = (ix - OX) / K;
        const v = fnc ? fn(lx, ly, ix, iy) : fn;
        if (v !== null && v !== undefined) put(ix, iy, v, mode);
      }
    }
  }
  function inRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    if (lx < x || ly < y || lx > x + w || ly > y + h) return false;
    const dx = Math.max(x + rr - lx, 0, lx - (x + w - rr));
    const dy = Math.max(y + rr - ly, 0, ly - (y + h - rr));
    return dx * dx + dy * dy <= rr * rr + 0.01;
  }
  function dRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const qx = Math.abs(lx - cx) - (w * 0.5 - rr);
    const qy = Math.abs(ly - cy) - (h * 0.5 - rr);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - rr;
  }
  function rrect(x, y, w, h, r, t, mode) {
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      return dRR(lx, ly, x, y, w, h, r) <= 0 ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function rrBevel(x, y, w, h, r, tMid, tHi, tSh, tSide, mode) {
    const side = tSide === undefined ? tSh : tSide;
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const d = dRR(lx, ly, x, y, w, h, r);
      if (d > 0) return null;
      const u = clamp((lx - x) / Math.max(1, w), 0, 1);
      const v = clamp((ly - y) / Math.max(1, h), 0, 1);
      if (side !== undefined && ly >= y + h - 1.9) return side;
      if (tHi !== undefined && (ly <= y + 1.15 || (lx <= x + 1.0 && v < 0.72))) return tHi;
      if (tSh !== undefined && (ly >= y + h - 2.9 || lx >= x + w - 1.1)) return tSh;
      if (typeof tMid === "function") return tMid(lx, ly, u, v, d);
      if (tMid === W) return W;
      if (tMid === B) return B;
      return clamp(tMid + (0.45 - v) * 0.14 + (0.35 - u) * 0.08, 0, 1);
    }, mode);
  }
  function rrBorder(x, y, w, h, r, th, t, dash, mode) {
    const hw = w - th * 2, hh = h - th * 2, ir = Math.max(0, r - th);
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const do0 = dRR(lx, ly, x, y, w, h, r);
      if (do0 > 0) return null;
      const di0 = dRR(lx, ly, x + th, y + th, hw, hh, ir);
      if (di0 < 0) return null;
      if (dash) {
        const cx = x + w * 0.5, cy = y + h * 0.5;
        let k;
        if (Math.abs(ly - y) < th * 1.15) k = lx - x;
        else if (Math.abs(lx - (x + w)) < th * 1.15) k = w + (ly - y);
        else if (Math.abs(ly - (y + h)) < th * 1.15) k = w + h + (x + w - lx);
        else k = 2 * w + h + (y + h - ly);
        const per = dash[0] + dash[1];
        const m = (((k + dash[2]) % per) + per) % per;
        if (m >= dash[0]) return null;
        if (m < 0.45 || m > dash[0] - 0.45) return typeof t === "function" ? t(lx, ly) : t;
      }
      return typeof t === "function" ? t(lx, ly, do0, di0) : t;
    }, mode);
  }
  function rect(x, y, w, h, t, mode) {
    scan(x, y, x + w, y + h, (lx, ly) => {
      return (lx >= x && lx <= x + w && ly >= y && ly <= y + h) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function disc(cx, cy, rx, ry, t, mode) {
    scan(cx - rx - 0.5, cy - ry - 0.5, cx + rx + 0.5, cy + ry + 0.5, (lx, ly) => {
      const dx = (lx - cx) / rx, dy = (ly - cy) / ry;
      if (dx * dx + dy * dy > 1.0) return null;
      return typeof t === "function" ? t(lx, ly, dx, dy) : t;
    }, mode);
  }
  function sphere(cx, cy, r, tSh, tMid, tHi, spec, mode) {
    const lo = tSh === W ? 1 : tSh === B ? 0 : tSh;
    const mid = tMid === W ? 1 : tMid === B ? 0 : tMid;
    const hi = tHi === undefined ? undefined : (tHi === W ? 1 : tHi === B ? 0 : tHi);
    scan(cx - r - 0.5, cy - r - 0.5, cx + r + 0.5, cy + r + 0.5, (lx, ly) => {
      const dx = (lx - cx) / r, dy = (ly - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const nl = clamp(-0.46 * dx - 0.52 * dy + 0.72 * nz, 0, 1);
      if (spec && d2 < 0.85) {
        const sp = Math.hypot(dx + 0.36, dy + 0.38);
        if (sp < 0.24) return W;
        if (sp < 0.35 && hi !== undefined) return Math.min(1, hi + 0.08);
      }
      if (nl < 0.26) return lo;
      if (nl > 0.76 && hi !== undefined) return mix(mid, hi, clamp((nl - 0.76) / 0.24, 0, 1));
      return mix(lo, mid, clamp((nl - 0.20) / 0.58, 0, 1));
    }, mode);
  }
  function ring(cx, cy, rOut, rIn, t, a0, a1, mode) {
    const hasArc = a0 !== undefined && a1 !== undefined;
    let lo = a0, hi = a1;
    if (hasArc) {
      while (hi < lo) hi += Math.PI * 2;
    }
    scan(cx - rOut - 0.5, cy - rOut - 0.5, cx + rOut + 0.5, cy + rOut + 0.5, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > rOut || d < rIn) return null;
      if (hasArc) {
        let a = Math.atan2(ly - cy, lx - cx);
        while (a < lo) a += Math.PI * 2;
        if (a > hi) return null;
      }
      return typeof t === "function" ? t(lx, ly, d) : t;
    }, mode);
  }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const f = l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * f), py - (ay + dy * f));
  }
  function line(ax, ay, bx, by, rad, t, mode) {
    const r = rad === undefined ? 0.55 : rad;
    const x0 = Math.min(ax, bx) - r - 0.6, x1 = Math.max(ax, bx) + r + 0.6;
    const y0 = Math.min(ay, by) - r - 0.6, y1 = Math.max(ay, by) + r + 0.6;
    scan(x0, y0, x1, y1, (lx, ly) => {
      return segDist(lx, ly, ax, ay, bx, by) <= r ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, t, mode) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < x0) x0 = pts[i][0];
      if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    scan(x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5, (lx, ly) => {
      return inPoly(lx, ly, pts) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function polyEdge(pts, rad, t, mode) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], rad, t, mode);
    }
  }
  function star4(cx, cy, r, w, tOuter, tCore) {
    const pts = [
      [cx, cy - r], [cx + w, cy - w], [cx + r, cy], [cx + w, cy + w],
      [cx, cy + r], [cx - w, cy + w], [cx - r, cy], [cx - w, cy - w]
    ];
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d < w * 0.95) return tCore === undefined ? W : tCore;
      if (lx > cx + 0.4 && ly > cy + 0.4 && tOuter !== W) return typeof tOuter === "number" ? Math.max(0.18, tOuter - 0.25) : tOuter;
      return tOuter;
    }, 0);
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintBand(pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        if (ton[i] === B) continue;
        const lx = (ix - OX) / K;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function glintMask(fn, pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        const lx = (ix - OX) / K;
        if (!fn(lx, ly)) continue;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = out[i];
      px32[i] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    out.fill(0);
    const tilt = Math.sin(u * Math.PI * 2) * 0.08;
    const pop = u >= 0.36 && u < 0.60 ? Math.sin(((u - 0.36) / 0.24) * Math.PI) : 0;
    const flash = u >= 0.42 && u < 0.54;
    // Bite-out chocolate chip cookie
    layer(() => {
      const cx = 29, cy = 31, r = 19.5;
      scan(8, 10, 51, 52, (lx, ly) => {
        const ang = Math.atan2(ly - cy, lx - cx) + tilt;
        const d = Math.hypot(lx - cx, ly - cy);
        const er = r + Math.sin(ang * 7) * 0.9;
        if (d > er) return null;
        if (Math.hypot(lx - 45, ly - 16) < 8.6) return null;
        if (Math.hypot(lx - 39, ly - 12) < 5.2) return null;
        if (Math.hypot(lx - 49, ly - 22) < 4.5) return null;
        if (d > er - 2.6 && (lx > cx || ly > cy)) return 0.44;
        if (lx + ly < cx + cy - 6) return 0.86;
        return 0.70;
      }, 0);
      // Crumbs near bite
      disc(49, 13, 1.4, 1.4, 0.74);
      disc(45, 9, 1.1, 1.1, 0.62);
      // Dark chocolate chips with specular dot
      const chips = [[-9, -6, 3.0], [-1, -11, 2.5], [-10, 6, 2.8], [-1, 2, 3.1], [6, 10, 2.5], [-5, 13, 2.4], [8, -1, 2.6]];
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      for (const [ox, oy, cr] of chips) {
        const rx = cx + ox * ct - oy * st;
        const ry = cy + ox * st + oy * ct;
        disc(rx, ry + 0.3, cr, cr * 0.86, 0.14, 2);
        disc(rx - 0.8, ry - 0.8, 0.75, 0.75, W);
      }
    }, 2.8, 1.6);
    // Lower-right green check shield
    const sy0 = 44 - pop * 3.5;
    layer(() => {
      const shW = 10.2 + pop * 1.1, shH = 11.4 + pop * 1.1;
      poly(shieldPts(46, sy0, shW, shH), flash ? W : 0.18, 2);
      poly(shieldPts(46, sy0 - 0.5, shW - 1.6, shH - 1.7), flash ? W : 0.42, 1);
      if (!flash) polyEdge(shieldPts(46, sy0 - 0.5, shW - 1.8, shH - 1.9), 0.45, 0.88);
      if (!flash) {
        line(41, sy0 + 1.2, 45, sy0 + 5.2, 1.65, B);
        line(45, sy0 + 5.2, 51, sy0 - 2.8, 1.65, B);
      }
      const ck = flash ? B : W;
      line(41, sy0, 45, sy0 + 4, 1.55, ck);
      line(45, sy0 + 4, 51, sy0 - 4, 1.55, ck);
    }, 2.6, 1.5);
    flush();
    return canvas;
  };
})();
return cookie_consent_mono;
},
function(){
const seat_license_mono = (() => {
  // ユーザー席数管理 1bit 12fps 48コマ
  const N = 48;
  const S = 156;
  const NN = S * S;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2;
  const W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const out = new Uint8Array(NN);
  const msk = new Uint8Array(NN);
  const ton = new Float32Array(NN);
  const atr = new Uint8Array(NN);
  const rim = new Uint8Array(NN);
  const B8 = [
     0,32, 8,40, 2,34,10,42,
    48,16,56,24,50,18,58,26,
    12,44, 4,36,14,46, 6,38,
    60,28,52,20,62,30,54,22,
     3,35,11,43, 1,33, 9,41,
    51,19,59,27,49,17,57,25,
    15,47, 7,39,13,45, 5,37,
    63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (B8[i] + 0.5) / 64;
  const discMap = {};
  function getDisc(r) {
    const key = Math.round(r * 10);
    if (discMap[key]) return discMap[key];
    const rr = r * r + 0.15, n = Math.ceil(r), a = [];
    for (let dy = -n; dy <= n; dy++) {
      for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy <= rr) a.push(dy * S + dx);
      }
    }
    return (discMap[key] = a);
  }
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let K = 2.38, OX = 78 - 32 * 2.38, OY = 78 - 32 * 2.38;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mix = (a, b, t) => a + (b - a) * t;
  function sx(x) { return OX + x * K; }
  function sy(y) { return OY + y * K; }
  function put(ix, iy, t, mode) {
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    msk[i] = 1;
    ton[i] = t;
    atr[i] = mode || 0;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function layer(fn, ol, dropY, halo) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    const rOl = ol === undefined ? 2.6 : ol;
    if (halo > 0) {
      const dh = getDisc(rOl + halo);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dh.length; k++) {
              const j = i + dh[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) out[j] = 2;
              }
            }
          }
        }
      }
    }
    if (rOl > 0) {
      const dd = getDisc(rOl);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dd.length; k++) {
              const j = i + dd[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) rim[j] = 1;
              }
            }
          }
        }
      }
      const pad = Math.ceil(rOl) + 1;
      const rya = Math.max(2, ya - pad), ryb = Math.min(S - 3, yb + pad);
      const rxa = Math.max(2, xa - pad), rxb = Math.min(S - 3, xb + pad);
      for (let y = rya; y <= ryb; y++) {
        const row = y * S;
        for (let x = rxa; x <= rxb; x++) {
          const i = row + x;
          if (rim[i]) { out[i] = 1; rim[i] = 0; }
        }
      }
    }
    if (dropY > 0) {
      const dy = Math.round(dropY);
      for (let y = ya; y <= yb; y++) {
        const row = y * S, ty = y + dy;
        if (ty >= S - 2) continue;
        for (let x = xa; x <= xb; x++) {
          if (msk[row + x] && !msk[ty * S + x]) out[ty * S + x] = 1;
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * S, bRow = (y & 7) << 3;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (!msk[i]) continue;
        const v = ton[i], m = atr[i];
        let c;
        if (v === B) c = 1;
        else if (v === W) c = 2;
        else if (v <= 0.01) c = 1;
        else if (v >= 0.99) c = 2;
        else if (m === 1) {
          const p = (x + y) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = p === 0 ? -0.18 : p === 2 ? -0.05 : 0.14;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 2) {
          const p1 = (x + y) & 3, p2 = (x - y + 1024) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = (p1 === 0 && p2 === 0) ? -0.22 : (p1 === 0 || p2 === 0) ? -0.10 : 0.12;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 3) {
          const th = THR[bRow + (x & 7)];
          c = (y & 1) === 0 ? (v + 0.12 > th ? 2 : 1) : (v - 0.12 > th ? 2 : 1);
        } else if (m === 4) {
          const p = ((x + y) % 5);
          c = (p === 0 || p === 1) ? (v > 0.65 ? 2 : 1) : 2;
        } else {
          c = v > THR[bRow + (x & 7)] ? 2 : 1;
        }
        out[i] = c;
        msk[i] = 0;
        atr[i] = 0;
      }
    }
  }
  // mode: 0=bayer8, 1=diagHatch, 2=crossHatch, 3=hLines, 4=boldDiag
  function scan(x0, y0, x1, y1, fn, mode) {
    const xa = Math.max(4, Math.floor(sx(x0)) - 1);
    const xb = Math.min(S - 5, Math.ceil(sx(x1)) + 1);
    const ya = Math.max(4, Math.floor(sy(y0)) - 1);
    const yb = Math.min(S - 5, Math.ceil(sy(y1)) + 1);
    const fnc = typeof fn === "function";
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      for (let ix = xa; ix <= xb; ix++) {
        const lx = (ix - OX) / K;
        const v = fnc ? fn(lx, ly, ix, iy) : fn;
        if (v !== null && v !== undefined) put(ix, iy, v, mode);
      }
    }
  }
  function inRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    if (lx < x || ly < y || lx > x + w || ly > y + h) return false;
    const dx = Math.max(x + rr - lx, 0, lx - (x + w - rr));
    const dy = Math.max(y + rr - ly, 0, ly - (y + h - rr));
    return dx * dx + dy * dy <= rr * rr + 0.01;
  }
  function dRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const qx = Math.abs(lx - cx) - (w * 0.5 - rr);
    const qy = Math.abs(ly - cy) - (h * 0.5 - rr);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - rr;
  }
  function rrect(x, y, w, h, r, t, mode) {
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      return dRR(lx, ly, x, y, w, h, r) <= 0 ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function rrBevel(x, y, w, h, r, tMid, tHi, tSh, tSide, mode) {
    const side = tSide === undefined ? tSh : tSide;
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const d = dRR(lx, ly, x, y, w, h, r);
      if (d > 0) return null;
      const u = clamp((lx - x) / Math.max(1, w), 0, 1);
      const v = clamp((ly - y) / Math.max(1, h), 0, 1);
      if (side !== undefined && ly >= y + h - 1.9) return side;
      if (tHi !== undefined && (ly <= y + 1.15 || (lx <= x + 1.0 && v < 0.72))) return tHi;
      if (tSh !== undefined && (ly >= y + h - 2.9 || lx >= x + w - 1.1)) return tSh;
      if (typeof tMid === "function") return tMid(lx, ly, u, v, d);
      if (tMid === W) return W;
      if (tMid === B) return B;
      return clamp(tMid + (0.45 - v) * 0.14 + (0.35 - u) * 0.08, 0, 1);
    }, mode);
  }
  function rrBorder(x, y, w, h, r, th, t, dash, mode) {
    const hw = w - th * 2, hh = h - th * 2, ir = Math.max(0, r - th);
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const do0 = dRR(lx, ly, x, y, w, h, r);
      if (do0 > 0) return null;
      const di0 = dRR(lx, ly, x + th, y + th, hw, hh, ir);
      if (di0 < 0) return null;
      if (dash) {
        const cx = x + w * 0.5, cy = y + h * 0.5;
        let k;
        if (Math.abs(ly - y) < th * 1.15) k = lx - x;
        else if (Math.abs(lx - (x + w)) < th * 1.15) k = w + (ly - y);
        else if (Math.abs(ly - (y + h)) < th * 1.15) k = w + h + (x + w - lx);
        else k = 2 * w + h + (y + h - ly);
        const per = dash[0] + dash[1];
        const m = (((k + dash[2]) % per) + per) % per;
        if (m >= dash[0]) return null;
        if (m < 0.45 || m > dash[0] - 0.45) return typeof t === "function" ? t(lx, ly) : t;
      }
      return typeof t === "function" ? t(lx, ly, do0, di0) : t;
    }, mode);
  }
  function rect(x, y, w, h, t, mode) {
    scan(x, y, x + w, y + h, (lx, ly) => {
      return (lx >= x && lx <= x + w && ly >= y && ly <= y + h) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function disc(cx, cy, rx, ry, t, mode) {
    scan(cx - rx - 0.5, cy - ry - 0.5, cx + rx + 0.5, cy + ry + 0.5, (lx, ly) => {
      const dx = (lx - cx) / rx, dy = (ly - cy) / ry;
      if (dx * dx + dy * dy > 1.0) return null;
      return typeof t === "function" ? t(lx, ly, dx, dy) : t;
    }, mode);
  }
  function sphere(cx, cy, r, tSh, tMid, tHi, spec, mode) {
    const lo = tSh === W ? 1 : tSh === B ? 0 : tSh;
    const mid = tMid === W ? 1 : tMid === B ? 0 : tMid;
    const hi = tHi === undefined ? undefined : (tHi === W ? 1 : tHi === B ? 0 : tHi);
    scan(cx - r - 0.5, cy - r - 0.5, cx + r + 0.5, cy + r + 0.5, (lx, ly) => {
      const dx = (lx - cx) / r, dy = (ly - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const nl = clamp(-0.46 * dx - 0.52 * dy + 0.72 * nz, 0, 1);
      if (spec && d2 < 0.85) {
        const sp = Math.hypot(dx + 0.36, dy + 0.38);
        if (sp < 0.24) return W;
        if (sp < 0.35 && hi !== undefined) return Math.min(1, hi + 0.08);
      }
      if (nl < 0.26) return lo;
      if (nl > 0.76 && hi !== undefined) return mix(mid, hi, clamp((nl - 0.76) / 0.24, 0, 1));
      return mix(lo, mid, clamp((nl - 0.20) / 0.58, 0, 1));
    }, mode);
  }
  function ring(cx, cy, rOut, rIn, t, a0, a1, mode) {
    const hasArc = a0 !== undefined && a1 !== undefined;
    let lo = a0, hi = a1;
    if (hasArc) {
      while (hi < lo) hi += Math.PI * 2;
    }
    scan(cx - rOut - 0.5, cy - rOut - 0.5, cx + rOut + 0.5, cy + rOut + 0.5, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > rOut || d < rIn) return null;
      if (hasArc) {
        let a = Math.atan2(ly - cy, lx - cx);
        while (a < lo) a += Math.PI * 2;
        if (a > hi) return null;
      }
      return typeof t === "function" ? t(lx, ly, d) : t;
    }, mode);
  }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const f = l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * f), py - (ay + dy * f));
  }
  function line(ax, ay, bx, by, rad, t, mode) {
    const r = rad === undefined ? 0.55 : rad;
    const x0 = Math.min(ax, bx) - r - 0.6, x1 = Math.max(ax, bx) + r + 0.6;
    const y0 = Math.min(ay, by) - r - 0.6, y1 = Math.max(ay, by) + r + 0.6;
    scan(x0, y0, x1, y1, (lx, ly) => {
      return segDist(lx, ly, ax, ay, bx, by) <= r ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, t, mode) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < x0) x0 = pts[i][0];
      if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    scan(x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5, (lx, ly) => {
      return inPoly(lx, ly, pts) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function polyEdge(pts, rad, t, mode) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], rad, t, mode);
    }
  }
  function star4(cx, cy, r, w, tOuter, tCore) {
    const pts = [
      [cx, cy - r], [cx + w, cy - w], [cx + r, cy], [cx + w, cy + w],
      [cx, cy + r], [cx - w, cy + w], [cx - r, cy], [cx - w, cy - w]
    ];
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d < w * 0.95) return tCore === undefined ? W : tCore;
      if (lx > cx + 0.4 && ly > cy + 0.4 && tOuter !== W) return typeof tOuter === "number" ? Math.max(0.18, tOuter - 0.25) : tOuter;
      return tOuter;
    }, 0);
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintBand(pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        if (ton[i] === B) continue;
        const lx = (ix - OX) / K;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function glintMask(fn, pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        const lx = (ix - OX) / K;
        if (!fn(lx, ly)) continue;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = out[i];
      px32[i] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    out.fill(0);
    let appear = 0;
    if (u >= 0.16 && u < 0.42) appear = ease((u - 0.16) / 0.26);
    else if (u >= 0.42 && u < 0.70) appear = 1.0;
    else if (u >= 0.70 && u < 0.92) appear = 1.0 - ease((u - 0.70) / 0.22);
    const lit = u >= 0.42 && u < 0.62;
    function person(cx, cy, tSh, tMid, tHi, sc, md) {
      scan(cx - 8.5, cy + 3, cx + 8.5, cy + 16.5, (lx, ly) => {
        if (Math.hypot((lx - cx) / (7.5 * sc), (ly - (cy + 16)) / (11.5 * sc)) > 1.0) return null;
        return lx < cx - 3 && ly < cy + 10 ? tHi : lx > cx + 3 ? tSh : tMid;
      }, md);
      sphere(cx, cy - 5, 5.4 * sc, tSh, tMid, tHi, true, md);
    }
    layer(() => { person(15, 31, 0.20, 0.56, 0.88, 1.0, 0); }, 2.5, 1.4);
    layer(() => { person(32, 31, 0.20, 0.56, 0.88, 1.0, 0); }, 2.5, 1.4);
    layer(() => {
      rrBorder(41, 16, 16, 33, 5, 2.0, lit ? W : 0.62, [4.2, 3.0, 0]);
      if (appear > 0.14) {
        const sc = 0.45 + 0.55 * appear;
        person(49, 31, lit ? 0.64 : 0.34, lit ? W : 0.72, W, sc, 0);
      }
    }, 2.2, 1.0);
    if (lit) {
      layer(() => {
        star4(49, 12.6, 2.6, 0.8, W, W);
        disc(57.2, 17, 1.0, 1.0, W);
      }, 1.5, 0);
    }
    flush();
    return canvas;
  };
})();
return seat_license_mono;
},
function(){
const usage_quota_mono = (() => {
  // 利用上限ゲージ 1bit 12fps 48コマ
  const N = 48;
  const S = 156;
  const NN = S * S;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2;
  const W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const out = new Uint8Array(NN);
  const msk = new Uint8Array(NN);
  const ton = new Float32Array(NN);
  const atr = new Uint8Array(NN);
  const rim = new Uint8Array(NN);
  const B8 = [
     0,32, 8,40, 2,34,10,42,
    48,16,56,24,50,18,58,26,
    12,44, 4,36,14,46, 6,38,
    60,28,52,20,62,30,54,22,
     3,35,11,43, 1,33, 9,41,
    51,19,59,27,49,17,57,25,
    15,47, 7,39,13,45, 5,37,
    63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (B8[i] + 0.5) / 64;
  const discMap = {};
  function getDisc(r) {
    const key = Math.round(r * 10);
    if (discMap[key]) return discMap[key];
    const rr = r * r + 0.15, n = Math.ceil(r), a = [];
    for (let dy = -n; dy <= n; dy++) {
      for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy <= rr) a.push(dy * S + dx);
      }
    }
    return (discMap[key] = a);
  }
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let K = 2.38, OX = 78 - 32 * 2.38, OY = 78 - 32 * 2.38;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mix = (a, b, t) => a + (b - a) * t;
  function sx(x) { return OX + x * K; }
  function sy(y) { return OY + y * K; }
  function put(ix, iy, t, mode) {
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    msk[i] = 1;
    ton[i] = t;
    atr[i] = mode || 0;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function layer(fn, ol, dropY, halo) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    const rOl = ol === undefined ? 2.6 : ol;
    if (halo > 0) {
      const dh = getDisc(rOl + halo);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dh.length; k++) {
              const j = i + dh[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) out[j] = 2;
              }
            }
          }
        }
      }
    }
    if (rOl > 0) {
      const dd = getDisc(rOl);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dd.length; k++) {
              const j = i + dd[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) rim[j] = 1;
              }
            }
          }
        }
      }
      const pad = Math.ceil(rOl) + 1;
      const rya = Math.max(2, ya - pad), ryb = Math.min(S - 3, yb + pad);
      const rxa = Math.max(2, xa - pad), rxb = Math.min(S - 3, xb + pad);
      for (let y = rya; y <= ryb; y++) {
        const row = y * S;
        for (let x = rxa; x <= rxb; x++) {
          const i = row + x;
          if (rim[i]) { out[i] = 1; rim[i] = 0; }
        }
      }
    }
    if (dropY > 0) {
      const dy = Math.round(dropY);
      for (let y = ya; y <= yb; y++) {
        const row = y * S, ty = y + dy;
        if (ty >= S - 2) continue;
        for (let x = xa; x <= xb; x++) {
          if (msk[row + x] && !msk[ty * S + x]) out[ty * S + x] = 1;
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * S, bRow = (y & 7) << 3;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (!msk[i]) continue;
        const v = ton[i], m = atr[i];
        let c;
        if (v === B) c = 1;
        else if (v === W) c = 2;
        else if (v <= 0.01) c = 1;
        else if (v >= 0.99) c = 2;
        else if (m === 1) {
          const p = (x + y) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = p === 0 ? -0.18 : p === 2 ? -0.05 : 0.14;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 2) {
          const p1 = (x + y) & 3, p2 = (x - y + 1024) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = (p1 === 0 && p2 === 0) ? -0.22 : (p1 === 0 || p2 === 0) ? -0.10 : 0.12;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 3) {
          const th = THR[bRow + (x & 7)];
          c = (y & 1) === 0 ? (v + 0.12 > th ? 2 : 1) : (v - 0.12 > th ? 2 : 1);
        } else if (m === 4) {
          const p = ((x + y) % 5);
          c = (p === 0 || p === 1) ? (v > 0.65 ? 2 : 1) : 2;
        } else {
          c = v > THR[bRow + (x & 7)] ? 2 : 1;
        }
        out[i] = c;
        msk[i] = 0;
        atr[i] = 0;
      }
    }
  }
  // mode: 0=bayer8, 1=diagHatch, 2=crossHatch, 3=hLines, 4=boldDiag
  function scan(x0, y0, x1, y1, fn, mode) {
    const xa = Math.max(4, Math.floor(sx(x0)) - 1);
    const xb = Math.min(S - 5, Math.ceil(sx(x1)) + 1);
    const ya = Math.max(4, Math.floor(sy(y0)) - 1);
    const yb = Math.min(S - 5, Math.ceil(sy(y1)) + 1);
    const fnc = typeof fn === "function";
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      for (let ix = xa; ix <= xb; ix++) {
        const lx = (ix - OX) / K;
        const v = fnc ? fn(lx, ly, ix, iy) : fn;
        if (v !== null && v !== undefined) put(ix, iy, v, mode);
      }
    }
  }
  function inRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    if (lx < x || ly < y || lx > x + w || ly > y + h) return false;
    const dx = Math.max(x + rr - lx, 0, lx - (x + w - rr));
    const dy = Math.max(y + rr - ly, 0, ly - (y + h - rr));
    return dx * dx + dy * dy <= rr * rr + 0.01;
  }
  function dRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const qx = Math.abs(lx - cx) - (w * 0.5 - rr);
    const qy = Math.abs(ly - cy) - (h * 0.5 - rr);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - rr;
  }
  function rrect(x, y, w, h, r, t, mode) {
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      return dRR(lx, ly, x, y, w, h, r) <= 0 ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function rrBevel(x, y, w, h, r, tMid, tHi, tSh, tSide, mode) {
    const side = tSide === undefined ? tSh : tSide;
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const d = dRR(lx, ly, x, y, w, h, r);
      if (d > 0) return null;
      const u = clamp((lx - x) / Math.max(1, w), 0, 1);
      const v = clamp((ly - y) / Math.max(1, h), 0, 1);
      if (side !== undefined && ly >= y + h - 1.9) return side;
      if (tHi !== undefined && (ly <= y + 1.15 || (lx <= x + 1.0 && v < 0.72))) return tHi;
      if (tSh !== undefined && (ly >= y + h - 2.9 || lx >= x + w - 1.1)) return tSh;
      if (typeof tMid === "function") return tMid(lx, ly, u, v, d);
      if (tMid === W) return W;
      if (tMid === B) return B;
      return clamp(tMid + (0.45 - v) * 0.14 + (0.35 - u) * 0.08, 0, 1);
    }, mode);
  }
  function rrBorder(x, y, w, h, r, th, t, dash, mode) {
    const hw = w - th * 2, hh = h - th * 2, ir = Math.max(0, r - th);
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const do0 = dRR(lx, ly, x, y, w, h, r);
      if (do0 > 0) return null;
      const di0 = dRR(lx, ly, x + th, y + th, hw, hh, ir);
      if (di0 < 0) return null;
      if (dash) {
        const cx = x + w * 0.5, cy = y + h * 0.5;
        let k;
        if (Math.abs(ly - y) < th * 1.15) k = lx - x;
        else if (Math.abs(lx - (x + w)) < th * 1.15) k = w + (ly - y);
        else if (Math.abs(ly - (y + h)) < th * 1.15) k = w + h + (x + w - lx);
        else k = 2 * w + h + (y + h - ly);
        const per = dash[0] + dash[1];
        const m = (((k + dash[2]) % per) + per) % per;
        if (m >= dash[0]) return null;
        if (m < 0.45 || m > dash[0] - 0.45) return typeof t === "function" ? t(lx, ly) : t;
      }
      return typeof t === "function" ? t(lx, ly, do0, di0) : t;
    }, mode);
  }
  function rect(x, y, w, h, t, mode) {
    scan(x, y, x + w, y + h, (lx, ly) => {
      return (lx >= x && lx <= x + w && ly >= y && ly <= y + h) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function disc(cx, cy, rx, ry, t, mode) {
    scan(cx - rx - 0.5, cy - ry - 0.5, cx + rx + 0.5, cy + ry + 0.5, (lx, ly) => {
      const dx = (lx - cx) / rx, dy = (ly - cy) / ry;
      if (dx * dx + dy * dy > 1.0) return null;
      return typeof t === "function" ? t(lx, ly, dx, dy) : t;
    }, mode);
  }
  function sphere(cx, cy, r, tSh, tMid, tHi, spec, mode) {
    const lo = tSh === W ? 1 : tSh === B ? 0 : tSh;
    const mid = tMid === W ? 1 : tMid === B ? 0 : tMid;
    const hi = tHi === undefined ? undefined : (tHi === W ? 1 : tHi === B ? 0 : tHi);
    scan(cx - r - 0.5, cy - r - 0.5, cx + r + 0.5, cy + r + 0.5, (lx, ly) => {
      const dx = (lx - cx) / r, dy = (ly - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const nl = clamp(-0.46 * dx - 0.52 * dy + 0.72 * nz, 0, 1);
      if (spec && d2 < 0.85) {
        const sp = Math.hypot(dx + 0.36, dy + 0.38);
        if (sp < 0.24) return W;
        if (sp < 0.35 && hi !== undefined) return Math.min(1, hi + 0.08);
      }
      if (nl < 0.26) return lo;
      if (nl > 0.76 && hi !== undefined) return mix(mid, hi, clamp((nl - 0.76) / 0.24, 0, 1));
      return mix(lo, mid, clamp((nl - 0.20) / 0.58, 0, 1));
    }, mode);
  }
  function ring(cx, cy, rOut, rIn, t, a0, a1, mode) {
    const hasArc = a0 !== undefined && a1 !== undefined;
    let lo = a0, hi = a1;
    if (hasArc) {
      while (hi < lo) hi += Math.PI * 2;
    }
    scan(cx - rOut - 0.5, cy - rOut - 0.5, cx + rOut + 0.5, cy + rOut + 0.5, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > rOut || d < rIn) return null;
      if (hasArc) {
        let a = Math.atan2(ly - cy, lx - cx);
        while (a < lo) a += Math.PI * 2;
        if (a > hi) return null;
      }
      return typeof t === "function" ? t(lx, ly, d) : t;
    }, mode);
  }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const f = l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * f), py - (ay + dy * f));
  }
  function line(ax, ay, bx, by, rad, t, mode) {
    const r = rad === undefined ? 0.55 : rad;
    const x0 = Math.min(ax, bx) - r - 0.6, x1 = Math.max(ax, bx) + r + 0.6;
    const y0 = Math.min(ay, by) - r - 0.6, y1 = Math.max(ay, by) + r + 0.6;
    scan(x0, y0, x1, y1, (lx, ly) => {
      return segDist(lx, ly, ax, ay, bx, by) <= r ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, t, mode) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < x0) x0 = pts[i][0];
      if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    scan(x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5, (lx, ly) => {
      return inPoly(lx, ly, pts) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function polyEdge(pts, rad, t, mode) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], rad, t, mode);
    }
  }
  function star4(cx, cy, r, w, tOuter, tCore) {
    const pts = [
      [cx, cy - r], [cx + w, cy - w], [cx + r, cy], [cx + w, cy + w],
      [cx, cy + r], [cx - w, cy + w], [cx - r, cy], [cx - w, cy - w]
    ];
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d < w * 0.95) return tCore === undefined ? W : tCore;
      if (lx > cx + 0.4 && ly > cy + 0.4 && tOuter !== W) return typeof tOuter === "number" ? Math.max(0.18, tOuter - 0.25) : tOuter;
      return tOuter;
    }, 0);
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintBand(pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        if (ton[i] === B) continue;
        const lx = (ix - OX) / K;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function glintMask(fn, pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        const lx = (ix - OX) / K;
        if (!fn(lx, ly)) continue;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = out[i];
      px32[i] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    out.fill(0);
    let k = 0, orangeFlash = false;
    if (u < 0.45) k = ease(u / 0.45);
    else if (u < 0.68) { k = 1; orangeFlash = true; }
    else if (u < 0.94) k = 1 - ease((u - 0.68) / 0.26);
    const nAng = -Math.PI + 0.16 + k * (Math.PI - 0.32);
    const cx = 32, cy = 44;
    layer(() => {
      // Single fast pass for gauge arch thickness + 3 distinct zones
      scan(cx - 25, cy - 25, cx + 25, cy + 2, (lx, ly) => {
        const dx = lx - cx, dy = ly - cy;
        const d = Math.hypot(dx, dy);
        if (d > 24.5 || d < 13.0) return null;
        if (ly > cy) return 0.16;
        const a = Math.atan2(dy, dx) + Math.PI * 2;
        const rel = a >= Math.PI * 2 ? a - Math.PI * 2 : a;
        if (rel < Math.PI) return null;
        const p = rel - Math.PI;
        if (p >= 0.04 && p <= 0.98) return d > 21.6 ? 0.86 : 0.50;
        if (p >= 1.07 && p <= 2.07) return d > 21.6 ? W : 0.90;
        if (p >= 2.16 && p <= Math.PI - 0.04) {
          if (orangeFlash) return W;
          if (d > 21.6) return 0.76;
          return (((Math.round(lx * 2.4) + Math.round(ly * 2.4)) % 4) < 2) ? 0.18 : 0.48;
        }
        return 0.14;
      }, 0);
      // Base lip bar
      rrBevel(8, 43, 48, 6.0, 2.0, 0.22, 0.54, 0.08, 0.06, 2);
    }, 2.8, 1.5);
    // Sweeping dark tapered needle + glossy pivot cap
    layer(() => {
      const tipX = cx + Math.cos(nAng) * 19.5, tipY = cy + Math.sin(nAng) * 19.5;
      const perpX = -Math.sin(nAng) * 3.0, perpY = Math.cos(nAng) * 3.0;
      poly([[cx + perpX, cy + perpY], [cx - perpX, cy - perpY], [tipX, tipY]], B);
      line(cx, cy, tipX, tipY, 0.55, W);
      sphere(cx, cy, 5.2, 0.14, 0.44, 0.86, true);
    }, 2.4, 1.2);
    if (orangeFlash) {
      layer(() => {
        star4(54.8, 28.6, 2.6, 0.8, W, W);
        disc(51.8, 23.6, 1.1, 1.1, W);
      }, 1.5, 0);
    }
    flush();
    return canvas;
  };
})();
return usage_quota_mono;
},
function(){
const checkout_pay_mono = (() => {
  // ワンクリック決済 1bit 12fps 48コマ
  const N = 48;
  const S = 156;
  const NN = S * S;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2;
  const W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const out = new Uint8Array(NN);
  const msk = new Uint8Array(NN);
  const ton = new Float32Array(NN);
  const atr = new Uint8Array(NN);
  const rim = new Uint8Array(NN);
  const B8 = [
     0,32, 8,40, 2,34,10,42,
    48,16,56,24,50,18,58,26,
    12,44, 4,36,14,46, 6,38,
    60,28,52,20,62,30,54,22,
     3,35,11,43, 1,33, 9,41,
    51,19,59,27,49,17,57,25,
    15,47, 7,39,13,45, 5,37,
    63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (B8[i] + 0.5) / 64;
  const discMap = {};
  function getDisc(r) {
    const key = Math.round(r * 10);
    if (discMap[key]) return discMap[key];
    const rr = r * r + 0.15, n = Math.ceil(r), a = [];
    for (let dy = -n; dy <= n; dy++) {
      for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy <= rr) a.push(dy * S + dx);
      }
    }
    return (discMap[key] = a);
  }
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let K = 2.38, OX = 78 - 32 * 2.38, OY = 78 - 32 * 2.38;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mix = (a, b, t) => a + (b - a) * t;
  function sx(x) { return OX + x * K; }
  function sy(y) { return OY + y * K; }
  function put(ix, iy, t, mode) {
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    msk[i] = 1;
    ton[i] = t;
    atr[i] = mode || 0;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function layer(fn, ol, dropY, halo) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    const rOl = ol === undefined ? 2.6 : ol;
    if (halo > 0) {
      const dh = getDisc(rOl + halo);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dh.length; k++) {
              const j = i + dh[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) out[j] = 2;
              }
            }
          }
        }
      }
    }
    if (rOl > 0) {
      const dd = getDisc(rOl);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dd.length; k++) {
              const j = i + dd[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) rim[j] = 1;
              }
            }
          }
        }
      }
      const pad = Math.ceil(rOl) + 1;
      const rya = Math.max(2, ya - pad), ryb = Math.min(S - 3, yb + pad);
      const rxa = Math.max(2, xa - pad), rxb = Math.min(S - 3, xb + pad);
      for (let y = rya; y <= ryb; y++) {
        const row = y * S;
        for (let x = rxa; x <= rxb; x++) {
          const i = row + x;
          if (rim[i]) { out[i] = 1; rim[i] = 0; }
        }
      }
    }
    if (dropY > 0) {
      const dy = Math.round(dropY);
      for (let y = ya; y <= yb; y++) {
        const row = y * S, ty = y + dy;
        if (ty >= S - 2) continue;
        for (let x = xa; x <= xb; x++) {
          if (msk[row + x] && !msk[ty * S + x]) out[ty * S + x] = 1;
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * S, bRow = (y & 7) << 3;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (!msk[i]) continue;
        const v = ton[i], m = atr[i];
        let c;
        if (v === B) c = 1;
        else if (v === W) c = 2;
        else if (v <= 0.01) c = 1;
        else if (v >= 0.99) c = 2;
        else if (m === 1) {
          const p = (x + y) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = p === 0 ? -0.18 : p === 2 ? -0.05 : 0.14;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 2) {
          const p1 = (x + y) & 3, p2 = (x - y + 1024) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = (p1 === 0 && p2 === 0) ? -0.22 : (p1 === 0 || p2 === 0) ? -0.10 : 0.12;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 3) {
          const th = THR[bRow + (x & 7)];
          c = (y & 1) === 0 ? (v + 0.12 > th ? 2 : 1) : (v - 0.12 > th ? 2 : 1);
        } else if (m === 4) {
          const p = ((x + y) % 5);
          c = (p === 0 || p === 1) ? (v > 0.65 ? 2 : 1) : 2;
        } else {
          c = v > THR[bRow + (x & 7)] ? 2 : 1;
        }
        out[i] = c;
        msk[i] = 0;
        atr[i] = 0;
      }
    }
  }
  // mode: 0=bayer8, 1=diagHatch, 2=crossHatch, 3=hLines, 4=boldDiag
  function scan(x0, y0, x1, y1, fn, mode) {
    const xa = Math.max(4, Math.floor(sx(x0)) - 1);
    const xb = Math.min(S - 5, Math.ceil(sx(x1)) + 1);
    const ya = Math.max(4, Math.floor(sy(y0)) - 1);
    const yb = Math.min(S - 5, Math.ceil(sy(y1)) + 1);
    const fnc = typeof fn === "function";
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      for (let ix = xa; ix <= xb; ix++) {
        const lx = (ix - OX) / K;
        const v = fnc ? fn(lx, ly, ix, iy) : fn;
        if (v !== null && v !== undefined) put(ix, iy, v, mode);
      }
    }
  }
  function inRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    if (lx < x || ly < y || lx > x + w || ly > y + h) return false;
    const dx = Math.max(x + rr - lx, 0, lx - (x + w - rr));
    const dy = Math.max(y + rr - ly, 0, ly - (y + h - rr));
    return dx * dx + dy * dy <= rr * rr + 0.01;
  }
  function dRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const qx = Math.abs(lx - cx) - (w * 0.5 - rr);
    const qy = Math.abs(ly - cy) - (h * 0.5 - rr);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - rr;
  }
  function rrect(x, y, w, h, r, t, mode) {
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      return dRR(lx, ly, x, y, w, h, r) <= 0 ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function rrBevel(x, y, w, h, r, tMid, tHi, tSh, tSide, mode) {
    const side = tSide === undefined ? tSh : tSide;
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const d = dRR(lx, ly, x, y, w, h, r);
      if (d > 0) return null;
      const u = clamp((lx - x) / Math.max(1, w), 0, 1);
      const v = clamp((ly - y) / Math.max(1, h), 0, 1);
      if (side !== undefined && ly >= y + h - 1.9) return side;
      if (tHi !== undefined && (ly <= y + 1.15 || (lx <= x + 1.0 && v < 0.72))) return tHi;
      if (tSh !== undefined && (ly >= y + h - 2.9 || lx >= x + w - 1.1)) return tSh;
      if (typeof tMid === "function") return tMid(lx, ly, u, v, d);
      if (tMid === W) return W;
      if (tMid === B) return B;
      return clamp(tMid + (0.45 - v) * 0.14 + (0.35 - u) * 0.08, 0, 1);
    }, mode);
  }
  function rrBorder(x, y, w, h, r, th, t, dash, mode) {
    const hw = w - th * 2, hh = h - th * 2, ir = Math.max(0, r - th);
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const do0 = dRR(lx, ly, x, y, w, h, r);
      if (do0 > 0) return null;
      const di0 = dRR(lx, ly, x + th, y + th, hw, hh, ir);
      if (di0 < 0) return null;
      if (dash) {
        const cx = x + w * 0.5, cy = y + h * 0.5;
        let k;
        if (Math.abs(ly - y) < th * 1.15) k = lx - x;
        else if (Math.abs(lx - (x + w)) < th * 1.15) k = w + (ly - y);
        else if (Math.abs(ly - (y + h)) < th * 1.15) k = w + h + (x + w - lx);
        else k = 2 * w + h + (y + h - ly);
        const per = dash[0] + dash[1];
        const m = (((k + dash[2]) % per) + per) % per;
        if (m >= dash[0]) return null;
        if (m < 0.45 || m > dash[0] - 0.45) return typeof t === "function" ? t(lx, ly) : t;
      }
      return typeof t === "function" ? t(lx, ly, do0, di0) : t;
    }, mode);
  }
  function rect(x, y, w, h, t, mode) {
    scan(x, y, x + w, y + h, (lx, ly) => {
      return (lx >= x && lx <= x + w && ly >= y && ly <= y + h) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function disc(cx, cy, rx, ry, t, mode) {
    scan(cx - rx - 0.5, cy - ry - 0.5, cx + rx + 0.5, cy + ry + 0.5, (lx, ly) => {
      const dx = (lx - cx) / rx, dy = (ly - cy) / ry;
      if (dx * dx + dy * dy > 1.0) return null;
      return typeof t === "function" ? t(lx, ly, dx, dy) : t;
    }, mode);
  }
  function sphere(cx, cy, r, tSh, tMid, tHi, spec, mode) {
    const lo = tSh === W ? 1 : tSh === B ? 0 : tSh;
    const mid = tMid === W ? 1 : tMid === B ? 0 : tMid;
    const hi = tHi === undefined ? undefined : (tHi === W ? 1 : tHi === B ? 0 : tHi);
    scan(cx - r - 0.5, cy - r - 0.5, cx + r + 0.5, cy + r + 0.5, (lx, ly) => {
      const dx = (lx - cx) / r, dy = (ly - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const nl = clamp(-0.46 * dx - 0.52 * dy + 0.72 * nz, 0, 1);
      if (spec && d2 < 0.85) {
        const sp = Math.hypot(dx + 0.36, dy + 0.38);
        if (sp < 0.24) return W;
        if (sp < 0.35 && hi !== undefined) return Math.min(1, hi + 0.08);
      }
      if (nl < 0.26) return lo;
      if (nl > 0.76 && hi !== undefined) return mix(mid, hi, clamp((nl - 0.76) / 0.24, 0, 1));
      return mix(lo, mid, clamp((nl - 0.20) / 0.58, 0, 1));
    }, mode);
  }
  function ring(cx, cy, rOut, rIn, t, a0, a1, mode) {
    const hasArc = a0 !== undefined && a1 !== undefined;
    let lo = a0, hi = a1;
    if (hasArc) {
      while (hi < lo) hi += Math.PI * 2;
    }
    scan(cx - rOut - 0.5, cy - rOut - 0.5, cx + rOut + 0.5, cy + rOut + 0.5, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > rOut || d < rIn) return null;
      if (hasArc) {
        let a = Math.atan2(ly - cy, lx - cx);
        while (a < lo) a += Math.PI * 2;
        if (a > hi) return null;
      }
      return typeof t === "function" ? t(lx, ly, d) : t;
    }, mode);
  }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const f = l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * f), py - (ay + dy * f));
  }
  function line(ax, ay, bx, by, rad, t, mode) {
    const r = rad === undefined ? 0.55 : rad;
    const x0 = Math.min(ax, bx) - r - 0.6, x1 = Math.max(ax, bx) + r + 0.6;
    const y0 = Math.min(ay, by) - r - 0.6, y1 = Math.max(ay, by) + r + 0.6;
    scan(x0, y0, x1, y1, (lx, ly) => {
      return segDist(lx, ly, ax, ay, bx, by) <= r ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, t, mode) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < x0) x0 = pts[i][0];
      if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    scan(x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5, (lx, ly) => {
      return inPoly(lx, ly, pts) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function polyEdge(pts, rad, t, mode) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], rad, t, mode);
    }
  }
  function star4(cx, cy, r, w, tOuter, tCore) {
    const pts = [
      [cx, cy - r], [cx + w, cy - w], [cx + r, cy], [cx + w, cy + w],
      [cx, cy + r], [cx - w, cy + w], [cx - r, cy], [cx - w, cy - w]
    ];
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d < w * 0.95) return tCore === undefined ? W : tCore;
      if (lx > cx + 0.4 && ly > cy + 0.4 && tOuter !== W) return typeof tOuter === "number" ? Math.max(0.18, tOuter - 0.25) : tOuter;
      return tOuter;
    }, 0);
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintBand(pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        if (ton[i] === B) continue;
        const lx = (ix - OX) / K;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function glintMask(fn, pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        const lx = (ix - OX) / K;
        if (!fn(lx, ly)) continue;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = out[i];
      px32[i] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    out.fill(0);
    const pop = u >= 0.28 && u < 0.52 ? Math.sin(((u - 0.28) / 0.24) * Math.PI) : 0;
    const flash = u >= 0.34 && u < 0.48;
    const cyOff = -pop * 2.5;
    // Dark navy 3D credit card
    layer(() => {
      rrBevel(7, 21 + cyOff, 42, 28, 5, 0.16, 0.48, 0.08, 0.06, 2);
      rect(8, 27 + cyOff, 40, 6.0, B);
      // Bright EMV gold chip with crosshair lines
      rrBevel(13, 37 + cyOff, 9, 7, 1.0, 0.86, W, 0.48, 0.34, 0);
      line(17.5, 37 + cyOff, 17.5, 44 + cyOff, 0.45, B);
      line(13, 40.5 + cyOff, 22, 40.5 + cyOff, 0.45, B);
      // Card dash bars (NO numbers)
      rrect(25, 41 + cyOff, 6, 2.2, 0.5, 0.82);
      rrect(33, 41 + cyOff, 6, 2.2, 0.5, 0.82);
      rrect(41, 41 + cyOff, 4, 2.2, 0.5, 0.82);
      line(11, 22.3 + cyOff, 26, 22.3 + cyOff, 0.5, W);
    }, 2.8, 1.6);
    // Upper-right emerald check circle
    layer(() => {
      const bx = 45, by = 20 + cyOff * 0.6;
      sphere(bx, by, 9.5, flash ? 0.70 : 0.28, flash ? W : 0.50, W, false, 0);
      if (!flash) {
        line(bx - 4, by + 1.2, bx - 1, by + 4.2, 1.65, B);
        line(bx - 1, by + 4.2, bx + 5, by - 2.8, 1.65, B);
      }
      const ck = flash ? B : W;
      line(bx - 4, by, bx - 1, by + 3, 1.5, ck);
      line(bx - 1, by + 3, bx + 5, by - 4, 1.5, ck);
    }, 2.5, 1.3);
    // Small sharp yellow bolt beside badge
    layer(() => {
      const bx = 52, by = 32;
      const bolt = [[bx, by - 6], [bx - 6, by + 2], [bx - 1, by + 2], [bx - 3, by + 9], [bx + 5, by], [bx, by]];
      poly(bolt.map(([x, y]) => [x, y + 1.1]), 0.32, 1);
      poly(bolt, flash ? W : 0.88, 0);
      if (flash) star4(bx, by, 6.2, 1.6, W, W);
    }, 2.2, 1.0, flash ? 0.8 : 0);
    flush();
    return canvas;
  };
})();
return checkout_pay_mono;
},
function(){
const refund_return_mono = (() => {
  // 返金・キャンセル 1bit 12fps 48コマ
  const N = 48;
  const S = 156;
  const NN = S * S;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2;
  const W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const out = new Uint8Array(NN);
  const msk = new Uint8Array(NN);
  const ton = new Float32Array(NN);
  const atr = new Uint8Array(NN);
  const rim = new Uint8Array(NN);
  const B8 = [
     0,32, 8,40, 2,34,10,42,
    48,16,56,24,50,18,58,26,
    12,44, 4,36,14,46, 6,38,
    60,28,52,20,62,30,54,22,
     3,35,11,43, 1,33, 9,41,
    51,19,59,27,49,17,57,25,
    15,47, 7,39,13,45, 5,37,
    63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (B8[i] + 0.5) / 64;
  const discMap = {};
  function getDisc(r) {
    const key = Math.round(r * 10);
    if (discMap[key]) return discMap[key];
    const rr = r * r + 0.15, n = Math.ceil(r), a = [];
    for (let dy = -n; dy <= n; dy++) {
      for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy <= rr) a.push(dy * S + dx);
      }
    }
    return (discMap[key] = a);
  }
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let K = 2.38, OX = 78 - 32 * 2.38, OY = 78 - 32 * 2.38;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mix = (a, b, t) => a + (b - a) * t;
  function sx(x) { return OX + x * K; }
  function sy(y) { return OY + y * K; }
  function put(ix, iy, t, mode) {
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    msk[i] = 1;
    ton[i] = t;
    atr[i] = mode || 0;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function layer(fn, ol, dropY, halo) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    const rOl = ol === undefined ? 2.6 : ol;
    if (halo > 0) {
      const dh = getDisc(rOl + halo);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dh.length; k++) {
              const j = i + dh[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) out[j] = 2;
              }
            }
          }
        }
      }
    }
    if (rOl > 0) {
      const dd = getDisc(rOl);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dd.length; k++) {
              const j = i + dd[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) rim[j] = 1;
              }
            }
          }
        }
      }
      const pad = Math.ceil(rOl) + 1;
      const rya = Math.max(2, ya - pad), ryb = Math.min(S - 3, yb + pad);
      const rxa = Math.max(2, xa - pad), rxb = Math.min(S - 3, xb + pad);
      for (let y = rya; y <= ryb; y++) {
        const row = y * S;
        for (let x = rxa; x <= rxb; x++) {
          const i = row + x;
          if (rim[i]) { out[i] = 1; rim[i] = 0; }
        }
      }
    }
    if (dropY > 0) {
      const dy = Math.round(dropY);
      for (let y = ya; y <= yb; y++) {
        const row = y * S, ty = y + dy;
        if (ty >= S - 2) continue;
        for (let x = xa; x <= xb; x++) {
          if (msk[row + x] && !msk[ty * S + x]) out[ty * S + x] = 1;
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * S, bRow = (y & 7) << 3;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (!msk[i]) continue;
        const v = ton[i], m = atr[i];
        let c;
        if (v === B) c = 1;
        else if (v === W) c = 2;
        else if (v <= 0.01) c = 1;
        else if (v >= 0.99) c = 2;
        else if (m === 1) {
          const p = (x + y) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = p === 0 ? -0.18 : p === 2 ? -0.05 : 0.14;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 2) {
          const p1 = (x + y) & 3, p2 = (x - y + 1024) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = (p1 === 0 && p2 === 0) ? -0.22 : (p1 === 0 || p2 === 0) ? -0.10 : 0.12;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 3) {
          const th = THR[bRow + (x & 7)];
          c = (y & 1) === 0 ? (v + 0.12 > th ? 2 : 1) : (v - 0.12 > th ? 2 : 1);
        } else if (m === 4) {
          const p = ((x + y) % 5);
          c = (p === 0 || p === 1) ? (v > 0.65 ? 2 : 1) : 2;
        } else {
          c = v > THR[bRow + (x & 7)] ? 2 : 1;
        }
        out[i] = c;
        msk[i] = 0;
        atr[i] = 0;
      }
    }
  }
  // mode: 0=bayer8, 1=diagHatch, 2=crossHatch, 3=hLines, 4=boldDiag
  function scan(x0, y0, x1, y1, fn, mode) {
    const xa = Math.max(4, Math.floor(sx(x0)) - 1);
    const xb = Math.min(S - 5, Math.ceil(sx(x1)) + 1);
    const ya = Math.max(4, Math.floor(sy(y0)) - 1);
    const yb = Math.min(S - 5, Math.ceil(sy(y1)) + 1);
    const fnc = typeof fn === "function";
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      for (let ix = xa; ix <= xb; ix++) {
        const lx = (ix - OX) / K;
        const v = fnc ? fn(lx, ly, ix, iy) : fn;
        if (v !== null && v !== undefined) put(ix, iy, v, mode);
      }
    }
  }
  function inRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    if (lx < x || ly < y || lx > x + w || ly > y + h) return false;
    const dx = Math.max(x + rr - lx, 0, lx - (x + w - rr));
    const dy = Math.max(y + rr - ly, 0, ly - (y + h - rr));
    return dx * dx + dy * dy <= rr * rr + 0.01;
  }
  function dRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const qx = Math.abs(lx - cx) - (w * 0.5 - rr);
    const qy = Math.abs(ly - cy) - (h * 0.5 - rr);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - rr;
  }
  function rrect(x, y, w, h, r, t, mode) {
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      return dRR(lx, ly, x, y, w, h, r) <= 0 ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function rrBevel(x, y, w, h, r, tMid, tHi, tSh, tSide, mode) {
    const side = tSide === undefined ? tSh : tSide;
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const d = dRR(lx, ly, x, y, w, h, r);
      if (d > 0) return null;
      const u = clamp((lx - x) / Math.max(1, w), 0, 1);
      const v = clamp((ly - y) / Math.max(1, h), 0, 1);
      if (side !== undefined && ly >= y + h - 1.9) return side;
      if (tHi !== undefined && (ly <= y + 1.15 || (lx <= x + 1.0 && v < 0.72))) return tHi;
      if (tSh !== undefined && (ly >= y + h - 2.9 || lx >= x + w - 1.1)) return tSh;
      if (typeof tMid === "function") return tMid(lx, ly, u, v, d);
      if (tMid === W) return W;
      if (tMid === B) return B;
      return clamp(tMid + (0.45 - v) * 0.14 + (0.35 - u) * 0.08, 0, 1);
    }, mode);
  }
  function rrBorder(x, y, w, h, r, th, t, dash, mode) {
    const hw = w - th * 2, hh = h - th * 2, ir = Math.max(0, r - th);
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const do0 = dRR(lx, ly, x, y, w, h, r);
      if (do0 > 0) return null;
      const di0 = dRR(lx, ly, x + th, y + th, hw, hh, ir);
      if (di0 < 0) return null;
      if (dash) {
        const cx = x + w * 0.5, cy = y + h * 0.5;
        let k;
        if (Math.abs(ly - y) < th * 1.15) k = lx - x;
        else if (Math.abs(lx - (x + w)) < th * 1.15) k = w + (ly - y);
        else if (Math.abs(ly - (y + h)) < th * 1.15) k = w + h + (x + w - lx);
        else k = 2 * w + h + (y + h - ly);
        const per = dash[0] + dash[1];
        const m = (((k + dash[2]) % per) + per) % per;
        if (m >= dash[0]) return null;
        if (m < 0.45 || m > dash[0] - 0.45) return typeof t === "function" ? t(lx, ly) : t;
      }
      return typeof t === "function" ? t(lx, ly, do0, di0) : t;
    }, mode);
  }
  function rect(x, y, w, h, t, mode) {
    scan(x, y, x + w, y + h, (lx, ly) => {
      return (lx >= x && lx <= x + w && ly >= y && ly <= y + h) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function disc(cx, cy, rx, ry, t, mode) {
    scan(cx - rx - 0.5, cy - ry - 0.5, cx + rx + 0.5, cy + ry + 0.5, (lx, ly) => {
      const dx = (lx - cx) / rx, dy = (ly - cy) / ry;
      if (dx * dx + dy * dy > 1.0) return null;
      return typeof t === "function" ? t(lx, ly, dx, dy) : t;
    }, mode);
  }
  function sphere(cx, cy, r, tSh, tMid, tHi, spec, mode) {
    const lo = tSh === W ? 1 : tSh === B ? 0 : tSh;
    const mid = tMid === W ? 1 : tMid === B ? 0 : tMid;
    const hi = tHi === undefined ? undefined : (tHi === W ? 1 : tHi === B ? 0 : tHi);
    scan(cx - r - 0.5, cy - r - 0.5, cx + r + 0.5, cy + r + 0.5, (lx, ly) => {
      const dx = (lx - cx) / r, dy = (ly - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const nl = clamp(-0.46 * dx - 0.52 * dy + 0.72 * nz, 0, 1);
      if (spec && d2 < 0.85) {
        const sp = Math.hypot(dx + 0.36, dy + 0.38);
        if (sp < 0.24) return W;
        if (sp < 0.35 && hi !== undefined) return Math.min(1, hi + 0.08);
      }
      if (nl < 0.26) return lo;
      if (nl > 0.76 && hi !== undefined) return mix(mid, hi, clamp((nl - 0.76) / 0.24, 0, 1));
      return mix(lo, mid, clamp((nl - 0.20) / 0.58, 0, 1));
    }, mode);
  }
  function ring(cx, cy, rOut, rIn, t, a0, a1, mode) {
    const hasArc = a0 !== undefined && a1 !== undefined;
    let lo = a0, hi = a1;
    if (hasArc) {
      while (hi < lo) hi += Math.PI * 2;
    }
    scan(cx - rOut - 0.5, cy - rOut - 0.5, cx + rOut + 0.5, cy + rOut + 0.5, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > rOut || d < rIn) return null;
      if (hasArc) {
        let a = Math.atan2(ly - cy, lx - cx);
        while (a < lo) a += Math.PI * 2;
        if (a > hi) return null;
      }
      return typeof t === "function" ? t(lx, ly, d) : t;
    }, mode);
  }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const f = l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * f), py - (ay + dy * f));
  }
  function line(ax, ay, bx, by, rad, t, mode) {
    const r = rad === undefined ? 0.55 : rad;
    const x0 = Math.min(ax, bx) - r - 0.6, x1 = Math.max(ax, bx) + r + 0.6;
    const y0 = Math.min(ay, by) - r - 0.6, y1 = Math.max(ay, by) + r + 0.6;
    scan(x0, y0, x1, y1, (lx, ly) => {
      return segDist(lx, ly, ax, ay, bx, by) <= r ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, t, mode) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < x0) x0 = pts[i][0];
      if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    scan(x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5, (lx, ly) => {
      return inPoly(lx, ly, pts) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function polyEdge(pts, rad, t, mode) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], rad, t, mode);
    }
  }
  function star4(cx, cy, r, w, tOuter, tCore) {
    const pts = [
      [cx, cy - r], [cx + w, cy - w], [cx + r, cy], [cx + w, cy + w],
      [cx, cy + r], [cx - w, cy + w], [cx - r, cy], [cx - w, cy - w]
    ];
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d < w * 0.95) return tCore === undefined ? W : tCore;
      if (lx > cx + 0.4 && ly > cy + 0.4 && tOuter !== W) return typeof tOuter === "number" ? Math.max(0.18, tOuter - 0.25) : tOuter;
      return tOuter;
    }, 0);
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintBand(pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        if (ton[i] === B) continue;
        const lx = (ix - OX) / K;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function glintMask(fn, pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        const lx = (ix - OX) / K;
        if (!fn(lx, ly)) continue;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = out[i];
      px32[i] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    out.fill(0);
    const rot = -u * Math.PI * 2;
    const flip = Math.cos(u * Math.PI * 2);
    const rx = Math.max(2.0, Math.abs(flip) * 9.8);
    // Outer blue counter-clockwise circular arrow
    layer(() => {
      const a0 = rot + 0.55, a1 = a0 + 4.95;
      ring(32, 33.1, 21.4, 16.2, 0.16, a0, a1, 2);
      ring(32, 32, 21.2, 16.4, 0.54, a0, a1, 0);
      ring(32, 32, 21.0, 19.2, W, a0 + 0.1, a1 - 0.15);
      const tipX = 32 + Math.cos(a0 - 0.28) * 18.8;
      const tipY = 32 + Math.sin(a0 - 0.28) * 18.8;
      const inX = 32 + Math.cos(a0 + 0.12) * 13.0;
      const inY = 32 + Math.sin(a0 + 0.12) * 13.0;
      const outX = 32 + Math.cos(a0 + 0.12) * 24.0;
      const outY = 32 + Math.sin(a0 + 0.12) * 24.0;
      poly([[tipX, tipY], [inX, inY], [outX, outY]], 0.54, 0);
      line(tipX, tipY, outX, outY, 0.55, W);
    }, 2.7, 1.5);
    // Flipping golden coin (NO text/numbers)
    layer(() => {
      const eo = flip >= 0 ? 1.6 : -1.6;
      disc(32 + eo, 32, rx, 9.9, 0.34, 1);
      disc(32, 32, rx, 9.8, flip >= 0 ? 0.88 : 0.72, 0);
      if (rx > 3.8) {
        scan(32 - rx, 22, 32 + rx, 42, (lx, ly) => {
          const d = Math.hypot((lx - 32) / (rx * 0.72), (ly - 32) / 7.0);
          return (d <= 1.0 && d >= 0.76) ? 0.36 : null;
        }, 0);
        poly([[32, 26.8], [32 + rx * 0.36, 32], [32, 37.2], [32 - rx * 0.36, 32]], W);
        polyEdge([[32, 26.8], [32 + rx * 0.36, 32], [32, 37.2], [32 - rx * 0.36, 32]], 0.4, 0.35);
        line(32 - rx * 0.45, 26, 32 - rx * 0.15, 24, 0.5, W);
      } else {
        line(32, 24, 32, 40, 0.6, W);
      }
    }, 2.5, 1.2);
    flush();
    return canvas;
  };
})();
return refund_return_mono;
},
function(){
const verified_check_mono = (() => {
  // 公式認証バッジ 1bit 12fps 48コマ
  const N = 48;
  const S = 156;
  const NN = S * S;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2;
  const W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const out = new Uint8Array(NN);
  const msk = new Uint8Array(NN);
  const ton = new Float32Array(NN);
  const atr = new Uint8Array(NN);
  const rim = new Uint8Array(NN);
  const B8 = [
     0,32, 8,40, 2,34,10,42,
    48,16,56,24,50,18,58,26,
    12,44, 4,36,14,46, 6,38,
    60,28,52,20,62,30,54,22,
     3,35,11,43, 1,33, 9,41,
    51,19,59,27,49,17,57,25,
    15,47, 7,39,13,45, 5,37,
    63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (B8[i] + 0.5) / 64;
  const discMap = {};
  function getDisc(r) {
    const key = Math.round(r * 10);
    if (discMap[key]) return discMap[key];
    const rr = r * r + 0.15, n = Math.ceil(r), a = [];
    for (let dy = -n; dy <= n; dy++) {
      for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy <= rr) a.push(dy * S + dx);
      }
    }
    return (discMap[key] = a);
  }
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let K = 2.38, OX = 78 - 32 * 2.38, OY = 78 - 32 * 2.38;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mix = (a, b, t) => a + (b - a) * t;
  function sx(x) { return OX + x * K; }
  function sy(y) { return OY + y * K; }
  function put(ix, iy, t, mode) {
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    msk[i] = 1;
    ton[i] = t;
    atr[i] = mode || 0;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function layer(fn, ol, dropY, halo) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    const rOl = ol === undefined ? 2.6 : ol;
    if (halo > 0) {
      const dh = getDisc(rOl + halo);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dh.length; k++) {
              const j = i + dh[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) out[j] = 2;
              }
            }
          }
        }
      }
    }
    if (rOl > 0) {
      const dd = getDisc(rOl);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dd.length; k++) {
              const j = i + dd[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) rim[j] = 1;
              }
            }
          }
        }
      }
      const pad = Math.ceil(rOl) + 1;
      const rya = Math.max(2, ya - pad), ryb = Math.min(S - 3, yb + pad);
      const rxa = Math.max(2, xa - pad), rxb = Math.min(S - 3, xb + pad);
      for (let y = rya; y <= ryb; y++) {
        const row = y * S;
        for (let x = rxa; x <= rxb; x++) {
          const i = row + x;
          if (rim[i]) { out[i] = 1; rim[i] = 0; }
        }
      }
    }
    if (dropY > 0) {
      const dy = Math.round(dropY);
      for (let y = ya; y <= yb; y++) {
        const row = y * S, ty = y + dy;
        if (ty >= S - 2) continue;
        for (let x = xa; x <= xb; x++) {
          if (msk[row + x] && !msk[ty * S + x]) out[ty * S + x] = 1;
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * S, bRow = (y & 7) << 3;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (!msk[i]) continue;
        const v = ton[i], m = atr[i];
        let c;
        if (v === B) c = 1;
        else if (v === W) c = 2;
        else if (v <= 0.01) c = 1;
        else if (v >= 0.99) c = 2;
        else if (m === 1) {
          const p = (x + y) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = p === 0 ? -0.18 : p === 2 ? -0.05 : 0.14;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 2) {
          const p1 = (x + y) & 3, p2 = (x - y + 1024) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = (p1 === 0 && p2 === 0) ? -0.22 : (p1 === 0 || p2 === 0) ? -0.10 : 0.12;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 3) {
          const th = THR[bRow + (x & 7)];
          c = (y & 1) === 0 ? (v + 0.12 > th ? 2 : 1) : (v - 0.12 > th ? 2 : 1);
        } else if (m === 4) {
          const p = ((x + y) % 5);
          c = (p === 0 || p === 1) ? (v > 0.65 ? 2 : 1) : 2;
        } else {
          c = v > THR[bRow + (x & 7)] ? 2 : 1;
        }
        out[i] = c;
        msk[i] = 0;
        atr[i] = 0;
      }
    }
  }
  // mode: 0=bayer8, 1=diagHatch, 2=crossHatch, 3=hLines, 4=boldDiag
  function scan(x0, y0, x1, y1, fn, mode) {
    const xa = Math.max(4, Math.floor(sx(x0)) - 1);
    const xb = Math.min(S - 5, Math.ceil(sx(x1)) + 1);
    const ya = Math.max(4, Math.floor(sy(y0)) - 1);
    const yb = Math.min(S - 5, Math.ceil(sy(y1)) + 1);
    const fnc = typeof fn === "function";
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      for (let ix = xa; ix <= xb; ix++) {
        const lx = (ix - OX) / K;
        const v = fnc ? fn(lx, ly, ix, iy) : fn;
        if (v !== null && v !== undefined) put(ix, iy, v, mode);
      }
    }
  }
  function inRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    if (lx < x || ly < y || lx > x + w || ly > y + h) return false;
    const dx = Math.max(x + rr - lx, 0, lx - (x + w - rr));
    const dy = Math.max(y + rr - ly, 0, ly - (y + h - rr));
    return dx * dx + dy * dy <= rr * rr + 0.01;
  }
  function dRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const qx = Math.abs(lx - cx) - (w * 0.5 - rr);
    const qy = Math.abs(ly - cy) - (h * 0.5 - rr);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - rr;
  }
  function rrect(x, y, w, h, r, t, mode) {
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      return dRR(lx, ly, x, y, w, h, r) <= 0 ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function rrBevel(x, y, w, h, r, tMid, tHi, tSh, tSide, mode) {
    const side = tSide === undefined ? tSh : tSide;
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const d = dRR(lx, ly, x, y, w, h, r);
      if (d > 0) return null;
      const u = clamp((lx - x) / Math.max(1, w), 0, 1);
      const v = clamp((ly - y) / Math.max(1, h), 0, 1);
      if (side !== undefined && ly >= y + h - 1.9) return side;
      if (tHi !== undefined && (ly <= y + 1.15 || (lx <= x + 1.0 && v < 0.72))) return tHi;
      if (tSh !== undefined && (ly >= y + h - 2.9 || lx >= x + w - 1.1)) return tSh;
      if (typeof tMid === "function") return tMid(lx, ly, u, v, d);
      if (tMid === W) return W;
      if (tMid === B) return B;
      return clamp(tMid + (0.45 - v) * 0.14 + (0.35 - u) * 0.08, 0, 1);
    }, mode);
  }
  function rrBorder(x, y, w, h, r, th, t, dash, mode) {
    const hw = w - th * 2, hh = h - th * 2, ir = Math.max(0, r - th);
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const do0 = dRR(lx, ly, x, y, w, h, r);
      if (do0 > 0) return null;
      const di0 = dRR(lx, ly, x + th, y + th, hw, hh, ir);
      if (di0 < 0) return null;
      if (dash) {
        const cx = x + w * 0.5, cy = y + h * 0.5;
        let k;
        if (Math.abs(ly - y) < th * 1.15) k = lx - x;
        else if (Math.abs(lx - (x + w)) < th * 1.15) k = w + (ly - y);
        else if (Math.abs(ly - (y + h)) < th * 1.15) k = w + h + (x + w - lx);
        else k = 2 * w + h + (y + h - ly);
        const per = dash[0] + dash[1];
        const m = (((k + dash[2]) % per) + per) % per;
        if (m >= dash[0]) return null;
        if (m < 0.45 || m > dash[0] - 0.45) return typeof t === "function" ? t(lx, ly) : t;
      }
      return typeof t === "function" ? t(lx, ly, do0, di0) : t;
    }, mode);
  }
  function rect(x, y, w, h, t, mode) {
    scan(x, y, x + w, y + h, (lx, ly) => {
      return (lx >= x && lx <= x + w && ly >= y && ly <= y + h) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function disc(cx, cy, rx, ry, t, mode) {
    scan(cx - rx - 0.5, cy - ry - 0.5, cx + rx + 0.5, cy + ry + 0.5, (lx, ly) => {
      const dx = (lx - cx) / rx, dy = (ly - cy) / ry;
      if (dx * dx + dy * dy > 1.0) return null;
      return typeof t === "function" ? t(lx, ly, dx, dy) : t;
    }, mode);
  }
  function sphere(cx, cy, r, tSh, tMid, tHi, spec, mode) {
    const lo = tSh === W ? 1 : tSh === B ? 0 : tSh;
    const mid = tMid === W ? 1 : tMid === B ? 0 : tMid;
    const hi = tHi === undefined ? undefined : (tHi === W ? 1 : tHi === B ? 0 : tHi);
    scan(cx - r - 0.5, cy - r - 0.5, cx + r + 0.5, cy + r + 0.5, (lx, ly) => {
      const dx = (lx - cx) / r, dy = (ly - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const nl = clamp(-0.46 * dx - 0.52 * dy + 0.72 * nz, 0, 1);
      if (spec && d2 < 0.85) {
        const sp = Math.hypot(dx + 0.36, dy + 0.38);
        if (sp < 0.24) return W;
        if (sp < 0.35 && hi !== undefined) return Math.min(1, hi + 0.08);
      }
      if (nl < 0.26) return lo;
      if (nl > 0.76 && hi !== undefined) return mix(mid, hi, clamp((nl - 0.76) / 0.24, 0, 1));
      return mix(lo, mid, clamp((nl - 0.20) / 0.58, 0, 1));
    }, mode);
  }
  function ring(cx, cy, rOut, rIn, t, a0, a1, mode) {
    const hasArc = a0 !== undefined && a1 !== undefined;
    let lo = a0, hi = a1;
    if (hasArc) {
      while (hi < lo) hi += Math.PI * 2;
    }
    scan(cx - rOut - 0.5, cy - rOut - 0.5, cx + rOut + 0.5, cy + rOut + 0.5, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > rOut || d < rIn) return null;
      if (hasArc) {
        let a = Math.atan2(ly - cy, lx - cx);
        while (a < lo) a += Math.PI * 2;
        if (a > hi) return null;
      }
      return typeof t === "function" ? t(lx, ly, d) : t;
    }, mode);
  }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const f = l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * f), py - (ay + dy * f));
  }
  function line(ax, ay, bx, by, rad, t, mode) {
    const r = rad === undefined ? 0.55 : rad;
    const x0 = Math.min(ax, bx) - r - 0.6, x1 = Math.max(ax, bx) + r + 0.6;
    const y0 = Math.min(ay, by) - r - 0.6, y1 = Math.max(ay, by) + r + 0.6;
    scan(x0, y0, x1, y1, (lx, ly) => {
      return segDist(lx, ly, ax, ay, bx, by) <= r ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, t, mode) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < x0) x0 = pts[i][0];
      if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    scan(x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5, (lx, ly) => {
      return inPoly(lx, ly, pts) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function polyEdge(pts, rad, t, mode) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], rad, t, mode);
    }
  }
  function star4(cx, cy, r, w, tOuter, tCore) {
    const pts = [
      [cx, cy - r], [cx + w, cy - w], [cx + r, cy], [cx + w, cy + w],
      [cx, cy + r], [cx - w, cy + w], [cx - r, cy], [cx - w, cy - w]
    ];
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d < w * 0.95) return tCore === undefined ? W : tCore;
      if (lx > cx + 0.4 && ly > cy + 0.4 && tOuter !== W) return typeof tOuter === "number" ? Math.max(0.18, tOuter - 0.25) : tOuter;
      return tOuter;
    }, 0);
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintBand(pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        if (ton[i] === B) continue;
        const lx = (ix - OX) / K;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function glintMask(fn, pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        const lx = (ix - OX) / K;
        if (!fn(lx, ly)) continue;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = out[i];
      px32[i] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    out.fill(0);
    const rot = Math.sin(u * Math.PI * 2) * 0.12;
    const glintPos = u >= 0.22 && u < 0.70 ? 22 + ((u - 0.22) / 0.48) * 64 : -99;
    function rosette(cx, cy, baseR, amp, bodyFn, md) {
      scan(cx - baseR - amp - 1, cy - baseR - amp - 1, cx + baseR + amp + 1, cy + baseR + amp + 1, (lx, ly) => {
        const ang = Math.atan2(ly - cy, lx - cx) + rot;
        const d = Math.hypot(lx - cx, ly - cy);
        const rr = baseR + Math.abs(Math.cos(ang * 6)) * amp;
        return d > rr ? null : bodyFn(lx, ly, d, rr);
      }, md);
    }
    layer(() => {
      // Bottom 3D rim thickness
      rosette(32, 34, 19.2, 4.2, () => 0.18, 2);
      // 12-petal scalloped sky-blue seal
      rosette(32, 31.5, 19.2, 4.2, (lx, ly, d, rr) => {
        if (d > rr - 2.2 && ly > 33.5) return 0.26;
        if (d > rr - 2.4 && ly < 28.5 && lx < 38) return 0.90;
        return mix(0.66, 0.42, clamp((ly - 12) / 40, 0, 1));
      }, 0);
      ring(32, 31.5, 15.8, 14.5, 0.22);
      ring(32, 31.5, 15.0, 13.8, W, Math.PI, Math.PI * 1.65);
      // Diagonal white sheen across rosette
      if (glintPos > 0) {
        glintMask((lx, ly) => Math.hypot(lx - 32, ly - 31.5) < 19.5, glintPos, 5.2, W, 0.84);
      }
      // Bold solid white checkmark with crisp dark shadow
      line(23, 33.2, 29, 39.2, 2.75, B);
      line(29, 39.2, 41, 25.2, 2.75, B);
      line(23, 31, 29, 37, 2.45, W);
      line(29, 37, 41, 23, 2.45, W);
    }, 2.8, 1.6);
    flush();
    return canvas;
  };
})();
return verified_check_mono;
},
function(){
const bento_layout_mono = (() => {
  // ベントーグリッド 1bit 12fps 48コマ
  const N = 48;
  const S = 156;
  const NN = S * S;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2;
  const W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const out = new Uint8Array(NN);
  const msk = new Uint8Array(NN);
  const ton = new Float32Array(NN);
  const atr = new Uint8Array(NN);
  const rim = new Uint8Array(NN);
  const B8 = [
     0,32, 8,40, 2,34,10,42,
    48,16,56,24,50,18,58,26,
    12,44, 4,36,14,46, 6,38,
    60,28,52,20,62,30,54,22,
     3,35,11,43, 1,33, 9,41,
    51,19,59,27,49,17,57,25,
    15,47, 7,39,13,45, 5,37,
    63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (B8[i] + 0.5) / 64;
  const discMap = {};
  function getDisc(r) {
    const key = Math.round(r * 10);
    if (discMap[key]) return discMap[key];
    const rr = r * r + 0.15, n = Math.ceil(r), a = [];
    for (let dy = -n; dy <= n; dy++) {
      for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy <= rr) a.push(dy * S + dx);
      }
    }
    return (discMap[key] = a);
  }
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let K = 2.38, OX = 78 - 32 * 2.38, OY = 78 - 32 * 2.38;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mix = (a, b, t) => a + (b - a) * t;
  function sx(x) { return OX + x * K; }
  function sy(y) { return OY + y * K; }
  function put(ix, iy, t, mode) {
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    msk[i] = 1;
    ton[i] = t;
    atr[i] = mode || 0;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function layer(fn, ol, dropY, halo) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    const rOl = ol === undefined ? 2.6 : ol;
    if (halo > 0) {
      const dh = getDisc(rOl + halo);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dh.length; k++) {
              const j = i + dh[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) out[j] = 2;
              }
            }
          }
        }
      }
    }
    if (rOl > 0) {
      const dd = getDisc(rOl);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dd.length; k++) {
              const j = i + dd[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) rim[j] = 1;
              }
            }
          }
        }
      }
      const pad = Math.ceil(rOl) + 1;
      const rya = Math.max(2, ya - pad), ryb = Math.min(S - 3, yb + pad);
      const rxa = Math.max(2, xa - pad), rxb = Math.min(S - 3, xb + pad);
      for (let y = rya; y <= ryb; y++) {
        const row = y * S;
        for (let x = rxa; x <= rxb; x++) {
          const i = row + x;
          if (rim[i]) { out[i] = 1; rim[i] = 0; }
        }
      }
    }
    if (dropY > 0) {
      const dy = Math.round(dropY);
      for (let y = ya; y <= yb; y++) {
        const row = y * S, ty = y + dy;
        if (ty >= S - 2) continue;
        for (let x = xa; x <= xb; x++) {
          if (msk[row + x] && !msk[ty * S + x]) out[ty * S + x] = 1;
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * S, bRow = (y & 7) << 3;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (!msk[i]) continue;
        const v = ton[i], m = atr[i];
        let c;
        if (v === B) c = 1;
        else if (v === W) c = 2;
        else if (v <= 0.01) c = 1;
        else if (v >= 0.99) c = 2;
        else if (m === 1) {
          const p = (x + y) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = p === 0 ? -0.18 : p === 2 ? -0.05 : 0.14;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 2) {
          const p1 = (x + y) & 3, p2 = (x - y + 1024) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = (p1 === 0 && p2 === 0) ? -0.22 : (p1 === 0 || p2 === 0) ? -0.10 : 0.12;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 3) {
          const th = THR[bRow + (x & 7)];
          c = (y & 1) === 0 ? (v + 0.12 > th ? 2 : 1) : (v - 0.12 > th ? 2 : 1);
        } else if (m === 4) {
          const p = ((x + y) % 5);
          c = (p === 0 || p === 1) ? (v > 0.65 ? 2 : 1) : 2;
        } else {
          c = v > THR[bRow + (x & 7)] ? 2 : 1;
        }
        out[i] = c;
        msk[i] = 0;
        atr[i] = 0;
      }
    }
  }
  // mode: 0=bayer8, 1=diagHatch, 2=crossHatch, 3=hLines, 4=boldDiag
  function scan(x0, y0, x1, y1, fn, mode) {
    const xa = Math.max(4, Math.floor(sx(x0)) - 1);
    const xb = Math.min(S - 5, Math.ceil(sx(x1)) + 1);
    const ya = Math.max(4, Math.floor(sy(y0)) - 1);
    const yb = Math.min(S - 5, Math.ceil(sy(y1)) + 1);
    const fnc = typeof fn === "function";
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      for (let ix = xa; ix <= xb; ix++) {
        const lx = (ix - OX) / K;
        const v = fnc ? fn(lx, ly, ix, iy) : fn;
        if (v !== null && v !== undefined) put(ix, iy, v, mode);
      }
    }
  }
  function inRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    if (lx < x || ly < y || lx > x + w || ly > y + h) return false;
    const dx = Math.max(x + rr - lx, 0, lx - (x + w - rr));
    const dy = Math.max(y + rr - ly, 0, ly - (y + h - rr));
    return dx * dx + dy * dy <= rr * rr + 0.01;
  }
  function dRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const qx = Math.abs(lx - cx) - (w * 0.5 - rr);
    const qy = Math.abs(ly - cy) - (h * 0.5 - rr);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - rr;
  }
  function rrect(x, y, w, h, r, t, mode) {
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      return dRR(lx, ly, x, y, w, h, r) <= 0 ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function rrBevel(x, y, w, h, r, tMid, tHi, tSh, tSide, mode) {
    const side = tSide === undefined ? tSh : tSide;
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const d = dRR(lx, ly, x, y, w, h, r);
      if (d > 0) return null;
      const u = clamp((lx - x) / Math.max(1, w), 0, 1);
      const v = clamp((ly - y) / Math.max(1, h), 0, 1);
      if (side !== undefined && ly >= y + h - 1.9) return side;
      if (tHi !== undefined && (ly <= y + 1.15 || (lx <= x + 1.0 && v < 0.72))) return tHi;
      if (tSh !== undefined && (ly >= y + h - 2.9 || lx >= x + w - 1.1)) return tSh;
      if (typeof tMid === "function") return tMid(lx, ly, u, v, d);
      if (tMid === W) return W;
      if (tMid === B) return B;
      return clamp(tMid + (0.45 - v) * 0.14 + (0.35 - u) * 0.08, 0, 1);
    }, mode);
  }
  function rrBorder(x, y, w, h, r, th, t, dash, mode) {
    const hw = w - th * 2, hh = h - th * 2, ir = Math.max(0, r - th);
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const do0 = dRR(lx, ly, x, y, w, h, r);
      if (do0 > 0) return null;
      const di0 = dRR(lx, ly, x + th, y + th, hw, hh, ir);
      if (di0 < 0) return null;
      if (dash) {
        const cx = x + w * 0.5, cy = y + h * 0.5;
        let k;
        if (Math.abs(ly - y) < th * 1.15) k = lx - x;
        else if (Math.abs(lx - (x + w)) < th * 1.15) k = w + (ly - y);
        else if (Math.abs(ly - (y + h)) < th * 1.15) k = w + h + (x + w - lx);
        else k = 2 * w + h + (y + h - ly);
        const per = dash[0] + dash[1];
        const m = (((k + dash[2]) % per) + per) % per;
        if (m >= dash[0]) return null;
        if (m < 0.45 || m > dash[0] - 0.45) return typeof t === "function" ? t(lx, ly) : t;
      }
      return typeof t === "function" ? t(lx, ly, do0, di0) : t;
    }, mode);
  }
  function rect(x, y, w, h, t, mode) {
    scan(x, y, x + w, y + h, (lx, ly) => {
      return (lx >= x && lx <= x + w && ly >= y && ly <= y + h) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function disc(cx, cy, rx, ry, t, mode) {
    scan(cx - rx - 0.5, cy - ry - 0.5, cx + rx + 0.5, cy + ry + 0.5, (lx, ly) => {
      const dx = (lx - cx) / rx, dy = (ly - cy) / ry;
      if (dx * dx + dy * dy > 1.0) return null;
      return typeof t === "function" ? t(lx, ly, dx, dy) : t;
    }, mode);
  }
  function sphere(cx, cy, r, tSh, tMid, tHi, spec, mode) {
    const lo = tSh === W ? 1 : tSh === B ? 0 : tSh;
    const mid = tMid === W ? 1 : tMid === B ? 0 : tMid;
    const hi = tHi === undefined ? undefined : (tHi === W ? 1 : tHi === B ? 0 : tHi);
    scan(cx - r - 0.5, cy - r - 0.5, cx + r + 0.5, cy + r + 0.5, (lx, ly) => {
      const dx = (lx - cx) / r, dy = (ly - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const nl = clamp(-0.46 * dx - 0.52 * dy + 0.72 * nz, 0, 1);
      if (spec && d2 < 0.85) {
        const sp = Math.hypot(dx + 0.36, dy + 0.38);
        if (sp < 0.24) return W;
        if (sp < 0.35 && hi !== undefined) return Math.min(1, hi + 0.08);
      }
      if (nl < 0.26) return lo;
      if (nl > 0.76 && hi !== undefined) return mix(mid, hi, clamp((nl - 0.76) / 0.24, 0, 1));
      return mix(lo, mid, clamp((nl - 0.20) / 0.58, 0, 1));
    }, mode);
  }
  function ring(cx, cy, rOut, rIn, t, a0, a1, mode) {
    const hasArc = a0 !== undefined && a1 !== undefined;
    let lo = a0, hi = a1;
    if (hasArc) {
      while (hi < lo) hi += Math.PI * 2;
    }
    scan(cx - rOut - 0.5, cy - rOut - 0.5, cx + rOut + 0.5, cy + rOut + 0.5, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > rOut || d < rIn) return null;
      if (hasArc) {
        let a = Math.atan2(ly - cy, lx - cx);
        while (a < lo) a += Math.PI * 2;
        if (a > hi) return null;
      }
      return typeof t === "function" ? t(lx, ly, d) : t;
    }, mode);
  }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const f = l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * f), py - (ay + dy * f));
  }
  function line(ax, ay, bx, by, rad, t, mode) {
    const r = rad === undefined ? 0.55 : rad;
    const x0 = Math.min(ax, bx) - r - 0.6, x1 = Math.max(ax, bx) + r + 0.6;
    const y0 = Math.min(ay, by) - r - 0.6, y1 = Math.max(ay, by) + r + 0.6;
    scan(x0, y0, x1, y1, (lx, ly) => {
      return segDist(lx, ly, ax, ay, bx, by) <= r ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, t, mode) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < x0) x0 = pts[i][0];
      if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    scan(x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5, (lx, ly) => {
      return inPoly(lx, ly, pts) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function polyEdge(pts, rad, t, mode) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], rad, t, mode);
    }
  }
  function star4(cx, cy, r, w, tOuter, tCore) {
    const pts = [
      [cx, cy - r], [cx + w, cy - w], [cx + r, cy], [cx + w, cy + w],
      [cx, cy + r], [cx - w, cy + w], [cx - r, cy], [cx - w, cy - w]
    ];
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d < w * 0.95) return tCore === undefined ? W : tCore;
      if (lx > cx + 0.4 && ly > cy + 0.4 && tOuter !== W) return typeof tOuter === "number" ? Math.max(0.18, tOuter - 0.25) : tOuter;
      return tOuter;
    }, 0);
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintBand(pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        if (ton[i] === B) continue;
        const lx = (ix - OX) / K;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function glintMask(fn, pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        const lx = (ix - OX) / K;
        if (!fn(lx, ly)) continue;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = out[i];
      px32[i] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    out.fill(0);
    const step = Math.floor(u * 4);
    function tile(x, y, w, h, idx) {
      const lit = step === idx;
      layer(() => {
        if (lit) {
          rrBevel(x, y, w, h, 4, W, W, 0.72, 0.48, 0);
        } else {
          rrBevel(x, y, w, h, 4, idx === 0 ? 0.56 : 0.44, 0.88, 0.22, 0.16, idx === 1 ? 1 : 0);
        }
        line(x + 3, y + 1.3, x + w - 4, y + 1.3, 0.45, W);
        if (idx === 0) {
          rrect(x + 5, y + 10, w - 10, 3.0, 0.8, lit ? 0.28 : W);
          rrect(x + 5, y + 17, w - 13, 3.0, 0.8, lit ? 0.58 : 0.84);
        } else if (idx === 1) {
          rrect(x + 5, y + 7, w - 14, 3.0, 0.8, lit ? 0.28 : W);
          rrect(x + 5, y + 13, w - 10, 2.2, 0.6, lit ? 0.58 : 0.84);
        } else {
          disc(x + w * 0.5, y + h * 0.5, 2.5, 2.5, lit ? 0.24 : W);
        }
      }, 2.5, 1.3);
    }
    tile(8, 9, 19, 46, 0);
    tile(31, 9, 25, 21, 1);
    tile(31, 34, 11, 21, 2);
    tile(45, 34, 11, 21, 3);
    flush();
    return canvas;
  };
})();
return bento_layout_mono;
},
function(){
const dropzone_upload_mono = (() => {
  // ドラッグ＆ドロップ領域 1bit 12fps 48コマ
  const N = 48;
  const S = 156;
  const NN = S * S;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2;
  const W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const out = new Uint8Array(NN);
  const msk = new Uint8Array(NN);
  const ton = new Float32Array(NN);
  const atr = new Uint8Array(NN);
  const rim = new Uint8Array(NN);
  const B8 = [
     0,32, 8,40, 2,34,10,42,
    48,16,56,24,50,18,58,26,
    12,44, 4,36,14,46, 6,38,
    60,28,52,20,62,30,54,22,
     3,35,11,43, 1,33, 9,41,
    51,19,59,27,49,17,57,25,
    15,47, 7,39,13,45, 5,37,
    63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (B8[i] + 0.5) / 64;
  const discMap = {};
  function getDisc(r) {
    const key = Math.round(r * 10);
    if (discMap[key]) return discMap[key];
    const rr = r * r + 0.15, n = Math.ceil(r), a = [];
    for (let dy = -n; dy <= n; dy++) {
      for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy <= rr) a.push(dy * S + dx);
      }
    }
    return (discMap[key] = a);
  }
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let K = 2.38, OX = 78 - 32 * 2.38, OY = 78 - 32 * 2.38;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mix = (a, b, t) => a + (b - a) * t;
  function sx(x) { return OX + x * K; }
  function sy(y) { return OY + y * K; }
  function put(ix, iy, t, mode) {
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    msk[i] = 1;
    ton[i] = t;
    atr[i] = mode || 0;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function layer(fn, ol, dropY, halo) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    const rOl = ol === undefined ? 2.6 : ol;
    if (halo > 0) {
      const dh = getDisc(rOl + halo);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dh.length; k++) {
              const j = i + dh[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) out[j] = 2;
              }
            }
          }
        }
      }
    }
    if (rOl > 0) {
      const dd = getDisc(rOl);
      for (let y = ya; y <= yb; y++) {
        const row = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dd.length; k++) {
              const j = i + dd[k];
              if (!msk[j] && j >= 0 && j < NN) {
                const jy = (j / S) | 0, jx = j - jy * S;
                if (jx >= 2 && jx < S - 2 && jy >= 2 && jy < S - 2) rim[j] = 1;
              }
            }
          }
        }
      }
      const pad = Math.ceil(rOl) + 1;
      const rya = Math.max(2, ya - pad), ryb = Math.min(S - 3, yb + pad);
      const rxa = Math.max(2, xa - pad), rxb = Math.min(S - 3, xb + pad);
      for (let y = rya; y <= ryb; y++) {
        const row = y * S;
        for (let x = rxa; x <= rxb; x++) {
          const i = row + x;
          if (rim[i]) { out[i] = 1; rim[i] = 0; }
        }
      }
    }
    if (dropY > 0) {
      const dy = Math.round(dropY);
      for (let y = ya; y <= yb; y++) {
        const row = y * S, ty = y + dy;
        if (ty >= S - 2) continue;
        for (let x = xa; x <= xb; x++) {
          if (msk[row + x] && !msk[ty * S + x]) out[ty * S + x] = 1;
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * S, bRow = (y & 7) << 3;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (!msk[i]) continue;
        const v = ton[i], m = atr[i];
        let c;
        if (v === B) c = 1;
        else if (v === W) c = 2;
        else if (v <= 0.01) c = 1;
        else if (v >= 0.99) c = 2;
        else if (m === 1) {
          const p = (x + y) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = p === 0 ? -0.18 : p === 2 ? -0.05 : 0.14;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 2) {
          const p1 = (x + y) & 3, p2 = (x - y + 1024) & 3;
          const th = THR[bRow + (x & 7)];
          const wave = (p1 === 0 && p2 === 0) ? -0.22 : (p1 === 0 || p2 === 0) ? -0.10 : 0.12;
          c = (v + wave) > th ? 2 : 1;
        } else if (m === 3) {
          const th = THR[bRow + (x & 7)];
          c = (y & 1) === 0 ? (v + 0.12 > th ? 2 : 1) : (v - 0.12 > th ? 2 : 1);
        } else if (m === 4) {
          const p = ((x + y) % 5);
          c = (p === 0 || p === 1) ? (v > 0.65 ? 2 : 1) : 2;
        } else {
          c = v > THR[bRow + (x & 7)] ? 2 : 1;
        }
        out[i] = c;
        msk[i] = 0;
        atr[i] = 0;
      }
    }
  }
  // mode: 0=bayer8, 1=diagHatch, 2=crossHatch, 3=hLines, 4=boldDiag
  function scan(x0, y0, x1, y1, fn, mode) {
    const xa = Math.max(4, Math.floor(sx(x0)) - 1);
    const xb = Math.min(S - 5, Math.ceil(sx(x1)) + 1);
    const ya = Math.max(4, Math.floor(sy(y0)) - 1);
    const yb = Math.min(S - 5, Math.ceil(sy(y1)) + 1);
    const fnc = typeof fn === "function";
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      for (let ix = xa; ix <= xb; ix++) {
        const lx = (ix - OX) / K;
        const v = fnc ? fn(lx, ly, ix, iy) : fn;
        if (v !== null && v !== undefined) put(ix, iy, v, mode);
      }
    }
  }
  function inRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    if (lx < x || ly < y || lx > x + w || ly > y + h) return false;
    const dx = Math.max(x + rr - lx, 0, lx - (x + w - rr));
    const dy = Math.max(y + rr - ly, 0, ly - (y + h - rr));
    return dx * dx + dy * dy <= rr * rr + 0.01;
  }
  function dRR(lx, ly, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const qx = Math.abs(lx - cx) - (w * 0.5 - rr);
    const qy = Math.abs(ly - cy) - (h * 0.5 - rr);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - rr;
  }
  function rrect(x, y, w, h, r, t, mode) {
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      return dRR(lx, ly, x, y, w, h, r) <= 0 ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function rrBevel(x, y, w, h, r, tMid, tHi, tSh, tSide, mode) {
    const side = tSide === undefined ? tSh : tSide;
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const d = dRR(lx, ly, x, y, w, h, r);
      if (d > 0) return null;
      const u = clamp((lx - x) / Math.max(1, w), 0, 1);
      const v = clamp((ly - y) / Math.max(1, h), 0, 1);
      if (side !== undefined && ly >= y + h - 1.9) return side;
      if (tHi !== undefined && (ly <= y + 1.15 || (lx <= x + 1.0 && v < 0.72))) return tHi;
      if (tSh !== undefined && (ly >= y + h - 2.9 || lx >= x + w - 1.1)) return tSh;
      if (typeof tMid === "function") return tMid(lx, ly, u, v, d);
      if (tMid === W) return W;
      if (tMid === B) return B;
      return clamp(tMid + (0.45 - v) * 0.14 + (0.35 - u) * 0.08, 0, 1);
    }, mode);
  }
  function rrBorder(x, y, w, h, r, th, t, dash, mode) {
    const hw = w - th * 2, hh = h - th * 2, ir = Math.max(0, r - th);
    scan(x - 0.5, y - 0.5, x + w + 0.5, y + h + 0.5, (lx, ly) => {
      const do0 = dRR(lx, ly, x, y, w, h, r);
      if (do0 > 0) return null;
      const di0 = dRR(lx, ly, x + th, y + th, hw, hh, ir);
      if (di0 < 0) return null;
      if (dash) {
        const cx = x + w * 0.5, cy = y + h * 0.5;
        let k;
        if (Math.abs(ly - y) < th * 1.15) k = lx - x;
        else if (Math.abs(lx - (x + w)) < th * 1.15) k = w + (ly - y);
        else if (Math.abs(ly - (y + h)) < th * 1.15) k = w + h + (x + w - lx);
        else k = 2 * w + h + (y + h - ly);
        const per = dash[0] + dash[1];
        const m = (((k + dash[2]) % per) + per) % per;
        if (m >= dash[0]) return null;
        if (m < 0.45 || m > dash[0] - 0.45) return typeof t === "function" ? t(lx, ly) : t;
      }
      return typeof t === "function" ? t(lx, ly, do0, di0) : t;
    }, mode);
  }
  function rect(x, y, w, h, t, mode) {
    scan(x, y, x + w, y + h, (lx, ly) => {
      return (lx >= x && lx <= x + w && ly >= y && ly <= y + h) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function disc(cx, cy, rx, ry, t, mode) {
    scan(cx - rx - 0.5, cy - ry - 0.5, cx + rx + 0.5, cy + ry + 0.5, (lx, ly) => {
      const dx = (lx - cx) / rx, dy = (ly - cy) / ry;
      if (dx * dx + dy * dy > 1.0) return null;
      return typeof t === "function" ? t(lx, ly, dx, dy) : t;
    }, mode);
  }
  function sphere(cx, cy, r, tSh, tMid, tHi, spec, mode) {
    const lo = tSh === W ? 1 : tSh === B ? 0 : tSh;
    const mid = tMid === W ? 1 : tMid === B ? 0 : tMid;
    const hi = tHi === undefined ? undefined : (tHi === W ? 1 : tHi === B ? 0 : tHi);
    scan(cx - r - 0.5, cy - r - 0.5, cx + r + 0.5, cy + r + 0.5, (lx, ly) => {
      const dx = (lx - cx) / r, dy = (ly - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const nl = clamp(-0.46 * dx - 0.52 * dy + 0.72 * nz, 0, 1);
      if (spec && d2 < 0.85) {
        const sp = Math.hypot(dx + 0.36, dy + 0.38);
        if (sp < 0.24) return W;
        if (sp < 0.35 && hi !== undefined) return Math.min(1, hi + 0.08);
      }
      if (nl < 0.26) return lo;
      if (nl > 0.76 && hi !== undefined) return mix(mid, hi, clamp((nl - 0.76) / 0.24, 0, 1));
      return mix(lo, mid, clamp((nl - 0.20) / 0.58, 0, 1));
    }, mode);
  }
  function ring(cx, cy, rOut, rIn, t, a0, a1, mode) {
    const hasArc = a0 !== undefined && a1 !== undefined;
    let lo = a0, hi = a1;
    if (hasArc) {
      while (hi < lo) hi += Math.PI * 2;
    }
    scan(cx - rOut - 0.5, cy - rOut - 0.5, cx + rOut + 0.5, cy + rOut + 0.5, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > rOut || d < rIn) return null;
      if (hasArc) {
        let a = Math.atan2(ly - cy, lx - cx);
        while (a < lo) a += Math.PI * 2;
        if (a > hi) return null;
      }
      return typeof t === "function" ? t(lx, ly, d) : t;
    }, mode);
  }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const f = l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * f), py - (ay + dy * f));
  }
  function line(ax, ay, bx, by, rad, t, mode) {
    const r = rad === undefined ? 0.55 : rad;
    const x0 = Math.min(ax, bx) - r - 0.6, x1 = Math.max(ax, bx) + r + 0.6;
    const y0 = Math.min(ay, by) - r - 0.6, y1 = Math.max(ay, by) + r + 0.6;
    scan(x0, y0, x1, y1, (lx, ly) => {
      return segDist(lx, ly, ax, ay, bx, by) <= r ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, t, mode) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < x0) x0 = pts[i][0];
      if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    scan(x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5, (lx, ly) => {
      return inPoly(lx, ly, pts) ? (typeof t === "function" ? t(lx, ly) : t) : null;
    }, mode);
  }
  function polyEdge(pts, rad, t, mode) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], rad, t, mode);
    }
  }
  function star4(cx, cy, r, w, tOuter, tCore) {
    const pts = [
      [cx, cy - r], [cx + w, cy - w], [cx + r, cy], [cx + w, cy + w],
      [cx, cy + r], [cx - w, cy + w], [cx - r, cy], [cx - w, cy - w]
    ];
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d < w * 0.95) return tCore === undefined ? W : tCore;
      if (lx > cx + 0.4 && ly > cy + 0.4 && tOuter !== W) return typeof tOuter === "number" ? Math.max(0.18, tOuter - 0.25) : tOuter;
      return tOuter;
    }, 0);
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintBand(pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        if (ton[i] === B) continue;
        const lx = (ix - OX) / K;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function glintMask(fn, pos, width, t1, t2) {
    if (bx1 < bx0 || by1 < by0) return;
    const ya = Math.max(4, by0), yb = Math.min(S - 5, by1);
    const xa = Math.max(4, bx0), xb = Math.min(S - 5, bx1);
    for (let iy = ya; iy <= yb; iy++) {
      const ly = (iy - OY) / K;
      const row = iy * S;
      for (let ix = xa; ix <= xb; ix++) {
        const i = row + ix;
        if (!msk[i]) continue;
        const lx = (ix - OX) / K;
        if (!fn(lx, ly)) continue;
        const d = (lx + ly * 0.65) - pos;
        if (d >= 0 && d < width) { ton[i] = t1; atr[i] = 0; }
        else if (t2 !== undefined && d >= width && d < width + 2.2) { ton[i] = t2; atr[i] = 0; }
      }
    }
  }
  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = out[i];
      px32[i] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    out.fill(0);
    let fy = 9, landed = false;
    if (u < 0.36) fy = 9 + ease(u / 0.36) * 16;
    else if (u < 0.68) { fy = 25; landed = true; }
    else if (u < 0.92) fy = 25 - ease((u - 0.68) / 0.24) * 16;
    if (landed) {
      layer(() => {
        rrect(14, 19, 36, 31, 4, 0.86, 0);
      }, 0, 0);
    }
    // Dashed cyan rounded square dropzone frame
    layer(() => {
      rrBorder(10, 16, 44, 38, 7, 4.0, landed ? 0.88 : 0.66, [6.0, 5.0, Math.floor(t / 4)], 0);
      if (landed) rrBorder(11, 17, 42, 36, 6, 1.5, W, [6.0, 5.0, Math.floor(t / 4)], 0);
    }, 2.5, 1.2);
    // Falling white dog-eared document sheet
    layer(() => {
      rrBevel(22, fy, 20, 23, 3, 0.97, W, 0.66, 0.44, 0);
      poly([[37, fy], [42, fy], [42, fy + 5]], B);
      poly([[37, fy + 0.8], [41.2, fy + 5], [37, fy + 5]], 0.52, 1);
      rrect(26, fy + 8, 10, 2.0, 0.5, 0.26);
      rrect(26, fy + 13, 12, 2.0, 0.5, 0.26);
      rrect(26, fy + 18, 8, 2.0, 0.5, 0.26);
      line(24, fy + 1.2, 35, fy + 1.2, 0.45, W);
    }, 2.6, 1.4);
    if (landed) {
      layer(() => {
        disc(17, 23, 1.2, 1.2, W);
        disc(47, 23, 1.2, 1.2, W);
      }, 1.5, 0);
    }
    flush();
    return canvas;
  };
})();
return dropzone_upload_mono;
}
]);
