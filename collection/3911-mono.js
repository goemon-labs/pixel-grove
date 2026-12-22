window.pixelBatch("3911-mono",[
function(){
const hallucination_check_mono = (() => {
  // 事実確認チェック 1bit 12fps 48コマ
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
    let scanX = 27, shieldFlash = false;
    if (u < 0.45) scanX = 22 + ease(u / 0.45) * 14;
    else if (u < 0.72) { scanX = 36; shieldFlash = u < 0.60; }
    else scanX = 36 - ease((u - 0.72) / 0.28) * 14;
    const scanY = 25;
    // White dog-eared document sheet
    layer(() => {
      rrBevel(11, 8, 34, 44, 4, 0.96, W, 0.65, 0.44, 0);
      poly([[39, 8], [45, 8], [45, 14]], B);
      poly([[39, 8.8], [44.2, 14], [39, 14]], 0.52, 1);
      rrect(16, 16, 16, 2.0, 0.5, 0.28);
      rrect(16, 22, 23, 2.0, 0.5, 0.28);
      rrect(16, 28, 21, 2.0, 0.5, 0.28);
      rrect(16, 34, 18, 2.0, 0.5, 0.28);
      rrect(16, 40, 14, 2.0, 0.5, 0.28);
      line(14, 9.2, 36, 9.2, 0.5, W);
    }, 2.7, 1.5);
    // Magnifying glass handle down-left
    layer(() => {
      line(scanX - 6, scanY + 6, scanX - 13, scanY + 13, 2.35, (lx, ly) => {
        const d = (lx - scanX) + (ly - scanY);
        return d < 0 ? 0.62 : 0.24;
      }, 1);
      line(scanX - 6.2, scanY + 5.2, scanX - 12.2, scanY + 11.2, 0.55, W);
      sphere(scanX, scanY, 9.2, 0.22, 0.66, 0.94, false);
      disc(scanX, scanY, 7.1, 7.1, B);
      scan(scanX - 6.6, scanY - 6.6, scanX + 6.6, scanY + 6.6, (lx, ly) => {
        if (Math.hypot(lx - scanX, ly - scanY) > 6.4) return null;
        return (lx + ly < scanX + scanY - 1.2) ? 0.96 : 0.80;
      }, 0);
      rrect(scanX - 4.0, scanY - 1.2, 8.0, 2.3, 0.5, B);
      ring(scanX, scanY, 5.5, 4.3, W, Math.PI * 1.05, Math.PI * 1.48);
    }, 2.5, 1.4);
    // Lower-right shield with bold white checkmark (flashes white with black check!)
    const shY = shieldFlash ? 41 : 43;
    layer(() => {
      poly(shieldPts(45, shY, 10.6, 11.6), shieldFlash ? W : 0.22, 2);
      poly(shieldPts(45, shY - 0.5, 8.8, 9.6), shieldFlash ? W : 0.44, 1);
      if (!shieldFlash) {
        polyEdge(shieldPts(45, shY - 0.5, 8.6, 9.4), 0.48, 0.88);
      }
      // Checkmark with shadow
      if (!shieldFlash) {
        line(40, shY + 1.2, 44, shY + 5.2, 1.65, B);
        line(44, shY + 5.2, 50, shY - 2.8, 1.65, B);
      }
      const ck = shieldFlash ? B : W;
      line(40, shY, 44, shY + 4, 1.55, ck);
      line(44, shY + 4, 50, shY - 4, 1.55, ck);
      if (shieldFlash) {
        star4(54, shY - 8.5, 2.5, 0.8, W, W);
        disc(36, shY - 8.5, 1.1, 1.1, W);
      }
    }, 2.6, 1.5);
    flush();
    return canvas;
  };
})();
return hallucination_check_mono;
},
function(){
const model_switcher_mono = (() => {
  // AIモデル切替 1bit 12fps 48コマ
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
    let shift = 0;
    if (u >= 0.16 && u < 0.44) shift = ease((u - 0.16) / 0.28);
    else if (u >= 0.44 && u < 0.66) shift = 1;
    else if (u >= 0.66 && u < 0.94) shift = 1 + ease((u - 0.66) / 0.28);
    else if (u >= 0.94) shift = 2;
    const glowing = (u >= 0.44 && u < 0.64) || u < 0.12;
    // Dark slate horizontal pill rail
    layer(() => {
      rrBevel(7, 20, 50, 24, 9, 0.18, 0.44, 0.08, 0.06, 2);
      line(14, 21.3, 50, 21.3, 0.5, 0.68);
    }, 2.8, 1.5);
    // 3 distinct chips by tone + texture: blue (smooth light), purple (diag dark), orange (hlines mid)
    const chips = [
      [0.36, 0.72, 0.92, 0],
      [0.18, 0.46, 0.82, 1],
      [0.28, 0.58, 0.90, 3]
    ];
    const slotX = [16, 32, 48];
    const drawList = [];
    for (let i = 0; i < 3; i++) {
      const pos = (i + shift) % 3;
      let cx, sc = 0.86;
      if (pos <= 1) { cx = slotX[0] + pos * 16; sc = 0.86 + pos * 0.22; }
      else if (pos <= 2) { cx = slotX[1] + (pos - 1) * 16; sc = 1.08 - (pos - 1) * 0.22; }
      else { cx = slotX[2] - (pos - 2) * 32; sc = 0.72; }
      drawList.push({ cx, sc, c: chips[i], mid: Math.abs(cx - 32) < 4 });
    }
    drawList.sort((a, b) => a.sc - b.sc);
    for (const ch of drawList) {
      const r = 7.4 * ch.sc;
      const lit = ch.mid && glowing;
      layer(() => {
        poly(hexPts(ch.cx, 32, r, -Math.PI / 6), ch.c[0], ch.c[3]);
        poly(hexPts(ch.cx, 31.4, r * 0.84, -Math.PI / 6), lit ? ch.c[2] : ch.c[1], ch.c[3]);
        poly(hexPts(ch.cx - 0.8, 30.2, r * 0.50, -Math.PI / 6), lit ? W : ch.c[2], 0);
        disc(ch.cx, 32, 2.0 * ch.sc, 2.0 * ch.sc, B);
        disc(ch.cx - 0.4, 31.4, 0.9 * ch.sc, 0.9 * ch.sc, W);
      }, 2.2, 1.0);
    }
    // Center pure-white rounded selection frame
    layer(() => {
      rrBorder(21, 16, 22, 32, 6, 3.0, glowing ? W : 0.90, null);
      line(26, 16.9, 38, 16.9, 0.5, W);
      disc(27, 51, 1.6, 1.6, 0.78);
      disc(32, 51, 2.2, 2.2, glowing ? W : 0.54);
      disc(37, 51, 1.6, 1.6, 0.78);
    }, 2.2, 0.8);
    flush();
    return canvas;
  };
})();
return model_switcher_mono;
},
function(){
const deep_thinking_mono = (() => {
  // 思考プロセス 1bit 12fps 48コマ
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
    const rot = u * Math.PI * 2;
    const activeDot = Math.floor(u * 3) % 3;
    // Trailing thought spheres
    layer(() => { sphere(16, 51, 3.3, 0.46, 0.88, W, true); }, 2.4, 1.0);
    layer(() => { sphere(23, 45, 4.5, 0.48, 0.90, W, true); }, 2.5, 1.2);
    // Puffy white cloud thought bubble
    layer(() => {
      const puffs = [[20, 28, 11], [32, 20, 12.5], [44, 27, 11], [43, 36, 9.5], [31, 37, 10.5], [20, 35, 9.5]];
      for (const [x, y, r] of puffs) disc(x, y + 0.4, r, r * 0.92, 0.68, 0);
      for (const [x, y, r] of puffs) disc(x, y - 1.3, r * 0.92, r * 0.85, 0.94, 0);
      disc(21, 24.5, 8.2, 7.2, W);
      disc(32, 16.8, 9.2, 7.8, W);
      disc(43, 23.6, 7.8, 6.8, W);
      // Spinning blue 8-tooth gear inside left-upper
      const gcx = 27, gcy = 26, teeth = 8;
      for (let k = 0; k < teeth; k++) {
        const a = rot + k * Math.PI * 2 / teeth;
        disc(gcx + Math.cos(a) * 6.8, gcy + Math.sin(a) * 6.8 + 0.9, 2.1, 2.1, B);
      }
      disc(gcx, gcy + 0.9, 6.4, 6.4, B);
      for (let k = 0; k < teeth; k++) {
        const a = rot + k * Math.PI * 2 / teeth;
        disc(gcx + Math.cos(a) * 6.8, gcy + Math.sin(a) * 6.8, 1.9, 1.9, Math.sin(a) < 0.2 ? 0.56 : 0.30);
      }
      sphere(gcx, gcy, 5.8, 0.20, 0.56, 0.88, true);
      disc(gcx, gcy, 2.4, 2.4, B);
      disc(gcx, gcy, 1.5, 1.5, W);
      // 3 glowing dots aligned right
      const dotPos = [[38, 30], [44, 30], [50, 30]];
      for (let i = 0; i < 3; i++) {
        const [dx, dy] = dotPos[i];
        const lit = i === activeDot;
        if (lit) {
          disc(dx, dy - 1.0, 3.0, 3.0, B);
          disc(dx, dy - 1.0, 2.2, 2.2, W);
          disc(dx, dy - 4.4, 0.65, 0.65, B);
        } else {
          sphere(dx, dy, 2.1, 0.22, 0.58, 0.85, false);
        }
      }
    }, 2.8, 1.6);
    flush();
    return canvas;
  };
})();
return deep_thinking_mono;
},
function(){
const eval_benchmark_mono = (() => {
  // 精度ベンチマーク 1bit 12fps 48コマ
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
    const up = (u + 0.56) % 1;
    const g1 = up < 0.20 ? ease(up / 0.20) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const g2 = up < 0.14 ? 0.2 : up < 0.34 ? 0.2 + 0.8 * ease((up - 0.14) / 0.20) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const g3 = up < 0.28 ? 0.2 : up < 0.50 ? 0.2 + 0.8 * ease((up - 0.28) / 0.22) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const starPop = up >= 0.48 && up < 0.82;
    // Dark baseline axis plate & tick marks
    layer(() => {
      rrBevel(9, 49, 46, 5.2, 2.0, 0.22, 0.52, 0.08, 0.06, 2);
      line(11, 20, 11, 49, 0.9, 0.28);
      rect(9.6, 22, 3.4, 2.0, 0.58);
      rect(9.6, 31, 3.4, 2.0, 0.58);
      rect(9.6, 40, 3.4, 2.0, 0.58);
    }, 2.4, 1.2);
    // 3 ascending blue bars (shaded left->right + crisp white left stripe)
    const base = 49;
    const bars = [
      [15, Math.max(6, 14 * g1), 10, 0.56, 3],
      [29, Math.max(8, 24 * g2), 10, 0.64, 0],
      [43, Math.max(10, 32 * g3), 10, 0.72, 1]
    ];
    layer(() => {
      for (const [bx, bh, bw, tone, md] of bars) {
        const by = base - bh;
        rrBevel(bx, by, bw, bh, 2.0, tone, W, 0.24, 0.18, md);
        line(bx + 2.0, by + 2.2, bx + 2.0, base - 3.0, 0.65, W);
      }
    }, 2.5, 1.2);
    // Rising trend arrow above bars
    layer(() => {
      line(16, 31, 34, 18, 1.45, 0.36);
      line(16, 30.2, 34, 17.2, 0.6, W);
      poly([[37.4, 14.8], [29.6, 16.0], [35.2, 22.4]], 0.58);
      line(30.8, 16.2, 36.2, 15.2, 0.5, W);
    }, 2.3, 1.0);
    // Golden star above tallest bar
    layer(() => {
      const sr = starPop ? 7.2 + (t % 4 < 2 ? 1.1 : 0) : 5.4;
      star4(48, 12.2, sr, 2.2, 0.85, W);
      if (starPop) {
        disc(41, 7.2, 1.1, 1.1, W);
        disc(55, 17.2, 1.1, 1.1, W);
      }
    }, 2.2, 0, 0.9);
    flush();
    return canvas;
  };
})();
return eval_benchmark_mono;
},
function(){
const git_cherrypick_mono = (() => {
  // 変更ピックアップ 1bit 12fps 48コマ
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
    let px0 = 18, py0 = 33, flash = false;
    if (u < 0.22) { px0 = 18; py0 = 33; }
    else if (u < 0.50) {
      const k = ease((u - 0.22) / 0.28);
      px0 = 18 + k * 27; py0 = 33 - Math.sin(k * Math.PI) * 14;
    } else if (u < 0.72) {
      px0 = 45; py0 = 33; flash = u < 0.59;
    } else {
      const k = ease((u - 0.72) / 0.28);
      px0 = 45 - k * 27; py0 = 33 - Math.sin(k * Math.PI) * 10;
    }
    // Branch & main history rails
    layer(() => {
      line(45, 11, 45, 53, 2.2, 0.42, 0);
      line(44, 11, 44, 53, 0.65, W);
      sphere(45, 13, 5.2, 0.22, 0.62, 0.92, true);
      sphere(45, 51, 5.2, 0.22, 0.62, 0.92, true);
      disc(45, 33, 5.6, 5.6, 0.46);
      disc(45, 33, 3.2, 3.2, B);
      line(18, 17, 18, 49, 2.0, 0.72, 3);
      line(17.1, 17, 17.1, 49, 0.55, W);
      line(18, 44, 44, 51, 1.5, 0.62);
      line(18, 19, 44, 13, 1.5, 0.62);
      sphere(18, 18, 4.5, 0.42, 0.80, W, true);
      sphere(18, 48, 4.5, 0.42, 0.80, W, true);
      disc(18, 33, 4.2, 4.2, 0.65);
      disc(18, 33, 2.2, 2.2, B);
    }, 2.6, 1.5);
    // Arc trail dots
    if (u >= 0.22 && u < 0.50) {
      layer(() => {
        for (let i = 1; i <= 4; i++) {
          const k = i / 5;
          disc(18 + k * 27, 33 - Math.sin(k * Math.PI) * 14, 1.2, 1.2, W);
        }
      }, 1.4, 0);
    }
    // Red-orange picked commit node (rich diagonal-hatched mid-dark sphere!)
    layer(() => {
      const r = flash ? 7.3 : 6.2;
      if (flash) {
        sphere(px0, py0, r, 0.68, W, W, true);
        star4(px0, py0 - 9.2, 2.4, 0.7, W, W);
        disc(px0 - 8.2, py0 - 4.8, 1.1, 1.1, W);
        disc(px0 + 8.2, py0 - 4.8, 1.1, 1.1, W);
      } else {
        sphere(px0, py0, r, 0.14, 0.44, 0.84, true, 1);
      }
    }, 2.5, 1.2, flash ? 0.9 : 0);
    flush();
    return canvas;
  };
})();
return git_cherrypick_mono;
},
function(){
const git_stash_mono = (() => {
  // 作業一時退避 1bit 12fps 48コマ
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
    let sheetY = 10, lidOpen = 1.0, showSheet = true;
    if (u < 0.22) { sheetY = 10; lidOpen = 1.0; }
    else if (u < 0.44) { sheetY = 10 + ease((u - 0.22) / 0.22) * 23; lidOpen = 1.0; }
    else if (u < 0.58) { showSheet = false; lidOpen = 1.0 - ease((u - 0.44) / 0.14); }
    else if (u < 0.72) { showSheet = false; lidOpen = 0.0; }
    else if (u < 0.84) { showSheet = false; lidOpen = ease((u - 0.72) / 0.12); }
    else { sheetY = 33 - ease((u - 0.84) / 0.16) * 23; lidOpen = 1.0; }
    // Back cavity & open angled flaps
    layer(() => {
      poly([[15, 29], [49, 29], [53, 35], [11, 35]], 0.18, 2);
      poly([[17, 30.2], [47, 30.2], [50, 35], [14, 35]], B);
      if (lidOpen > 0.1) {
        const lh = lidOpen * 9.0;
        poly([[11, 35], [15, 29], [10, 29 - lh], [6, 35 - lh]], 0.42, 1);
        line(10, 29 - lh, 15, 29, 0.5, 0.82);
        poly([[53, 35], [49, 29], [54, 29 - lh], [58, 35 - lh]], 0.34, 1);
        line(49, 29, 54, 29 - lh, 0.5, 0.72);
      }
    }, 2.6, 1.2);
    // Entering white document sheet
    if (showSheet) {
      const h = Math.max(0, Math.min(22.5, 35.2 - sheetY));
      if (h > 2.2) {
        layer(() => {
          rrBevel(22, sheetY, 20, h, 2.2, 0.96, W, 0.65, 0.44, 0);
          if (h > 7) rrect(26, sheetY + 5, 12, 2.0, 0.5, 0.25);
          if (h > 12) rrect(26, sheetY + 10, 9, 2.0, 0.5, 0.25);
          if (h > 17) rrect(26, sheetY + 15, 11, 2.0, 0.5, 0.25);
        }, 2.5, 1.0);
      }
    }
    // Front navy drawer box body
    layer(() => {
      rrBevel(11, 35, 42, 20, 4.0, 0.18, 0.52, 0.08, 0.05, 2);
      line(12, 35.8, 52, 35.8, 0.55, 0.74);
      // Recessed metallic handle notch
      rrect(25, 42, 14, 5.2, 2.0, B);
      rrect(27, 43.2, 10, 2.2, 0.6, W);
      if (lidOpen < 0.2) {
        poly([[11, 35], [16, 28], [48, 28], [53, 35]], 0.44, 1);
        line(16, 29, 48, 29, 0.55, 0.88);
        if (u >= 0.58 && u < 0.66) star4(32, 26, 2.8, 0.9, W, W);
      }
    }, 2.8, 1.6);
    flush();
    return canvas;
  };
})();
return git_stash_mono;
},
function(){
const git_tag_release_mono = (() => {
  // リリースタグ 1bit 12fps 48コマ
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
    const sway = Math.sin(u * Math.PI * 2) * 0.08;
    const glintPos = u >= 0.28 && u < 0.66 ? 26 + ((u - 0.28) / 0.38) * 58 : -99;
    // Left vertical commit stem & glossy node
    layer(() => {
      line(16, 19, 16, 51, 2.0, 0.38, 0);
      line(15, 19, 15, 51, 0.6, W);
      sphere(16, 40, 7.6, 0.22, 0.62, 0.94, true);
      disc(16, 40, 3.0, 3.0, B);
      disc(16, 40, 2.1, 2.1, W);
    }, 2.6, 1.5);
    // String tie
    layer(() => {
      line(22, 35, 29, 29, 0.95, 0.85);
    }, 1.5, 0);
    // Diagonal swaying luggage tag
    const px0 = 25, py0 = 33, a = -0.64 + sway;
    const ca = Math.cos(a), sa = Math.sin(a);
    const rp = (lx, ly) => [px0 + lx * ca - ly * sa, py0 + lx * sa + ly * ca];
    const tagPts = [rp(0, 0), rp(8, -9.5), rp(30, -9.5), rp(30, 9.5), rp(8, 9.5)];
    const hole = rp(10, 0);
    const sA = rp(16, -4.5), sB = rp(26, -4.5), sC = rp(16, 2), sD = rp(23, 2);
    layer(() => {
      poly(tagPts.map(([x, y]) => [x + 1.0, y + 2.0]), 0.14, 2);
      poly(tagPts, (lx, ly) => mix(0.42, 0.68, clamp(1 - (ly - 15) / 30, 0, 1)), 1);
      line(tagPts[0][0], tagPts[0][1], tagPts[1][0], tagPts[1][1], 0.55, W);
      line(tagPts[1][0], tagPts[1][1], tagPts[2][0], tagPts[2][1], 0.65, W);
      line(sA[0], sA[1], sB[0], sB[1], 0.85, B);
      line(sC[0], sC[1], sD[0], sD[1], 0.75, 0.88);
      disc(hole[0], hole[1], 3.0, 3.0, 0.16);
      disc(hole[0], hole[1], 1.8, 1.8, B);
      if (glintPos > 0) {
        glintMask((lx, ly) => inPoly(lx, ly, tagPts) && Math.hypot(lx - hole[0], ly - hole[1]) > 2.8, glintPos, 4.5, W, 0.86);
      }
    }, 2.7, 1.5);
    flush();
    return canvas;
  };
})();
return git_tag_release_mono;
},
function(){
const ci_green_pass_mono = (() => {
  // テスト合格バッジ 1bit 12fps 48コマ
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
    const ringAng = -Math.PI / 2 + u * Math.PI * 2;
    const pop = u >= 0.62 && u < 0.82 ? Math.sin(((u - 0.62) / 0.2) * Math.PI) : 0;
    const dy = -pop * 2.0;
    layer(() => {
      // 3D badge thickness rim
      disc(32, 34, 21.5, 20.5, 0.14, 2);
      // Main emerald mid-dark smooth halftone disc so white check pops strongly
      disc(32, 31, 21.5, 20.5, (lx, ly, dx, dy0) => {
        const d2 = dx * dx + dy0 * dy0;
        if (d2 > 0.88 && dy0 > 0) return 0.20;
        if (dy0 < -0.32 && d2 > 0.52 && d2 < 0.92) return 0.72;
        return mix(0.56, 0.30, clamp((dy0 + 0.9) / 1.8, 0, 1));
      }, 0);
      // Glossy specular pill top-left
      ring(32, 31, 19.2, 17.5, W, Math.PI * 1.12, Math.PI * 1.44);
      // Sweeping bright white progress ring around outer border
      ring(32, 31.5, 23.0, 20.6, 0.84, ringAng, ringAng + 1.55);
      ring(32, 31.5, 23.0, 21.2, W, ringAng + 0.55, ringAng + 1.3);
      // Bold crisp white checkmark with black drop shadow
      const s = 1 + pop * 0.14;
      const x1 = 32 - 10 * s, y1 = 32 + 1 * s + dy;
      const x2 = 32 - 2.5 * s, y2 = 32 + 8.5 * s + dy;
      const x3 = 32 + 11 * s, y3 = 32 - 7.5 * s + dy;
      line(x1, y1 + 2.2, x2, y2 + 2.2, 2.7, B);
      line(x2, y2 + 2.2, x3, y3 + 2.2, 2.7, B);
      line(x1, y1, x2, y2, 2.6, W);
      line(x2, y2, x3, y3, 2.6, W);
      if (pop > 0.35) {
        star4(49, 13, 4.2, 1.3, W, W);
        disc(13, 48, 1.4, 1.4, W);
      }
    }, 2.9, 1.6);
    flush();
    return canvas;
  };
})();
return ci_green_pass_mono;
},
function(){
const ci_red_fail_mono = (() => {
  // テスト失敗警告 1bit 12fps 48コマ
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
    let sx0 = 0, flash = false;
    if (u >= 0.18 && u < 0.42) {
      const k = Math.floor((u - 0.18) * 48);
      sx0 = k % 2 === 0 ? 2.0 : -2.0;
      flash = u >= 0.22 && u < 0.36;
    }
    const cx = 32 + sx0, cy = 32;
    layer(() => {
      if (flash) disc(cx, cy, 23.4, 22.8, W);
      // 3D thickness rim
      disc(cx, cy + 2.5, 21.5, 20.5, 0.08, 2);
      // Rich crimson dark cross-hatched disc
      disc(cx, cy - 0.5, 21.5, 20.5, (lx, ly, dx, dy0) => {
        const d2 = dx * dx + dy0 * dy0;
        if (flash && d2 > 0.66) return 0.90;
        if (dy0 < -0.28 && d2 > 0.50 && d2 < 0.93) return 0.54;
        return mix(0.28, 0.14, clamp((dy0 + 0.9) / 1.8, 0, 1));
      }, 2);
      ring(cx, cy - 0.5, 19.2, 17.5, W, Math.PI * 1.12, Math.PI * 1.44);
      // Bold crisp white X mark with black shadow
      line(cx - 9, cy - 7, cx + 9, cy + 11, 2.8, B);
      line(cx + 9, cy - 7, cx - 9, cy + 11, 2.8, B);
      line(cx - 9, cy - 9, cx + 9, cy + 9, 2.5, W);
      line(cx + 9, cy - 9, cx - 9, cy + 9, 2.5, W);
    }, 2.9, 1.6);
    if (flash) {
      layer(() => {
        line(6.2, 22, 9.2, 25, 0.85, W);
        line(57.8, 22, 54.8, 25, 0.85, W);
        disc(6.0, 32, 1.2, 1.2, W);
        disc(58.0, 32, 1.2, 1.2, W);
      }, 1.8, 0);
    }
    flush();
    return canvas;
  };
})();
return ci_red_fail_mono;
},
function(){
const hot_reload_mono = (() => {
  // ホットリロード 1bit 12fps 48コマ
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
    const rot = u * Math.PI * 2;
    const flash = u >= 0.44 && u < 0.60;
    // Two rotating circular arrows (distinct textures: diag mid-dark vs smooth light-mid)
    layer(() => {
      for (let k = 0; k < 2; k++) {
        const a0 = rot + k * Math.PI + 0.15;
        const a1 = a0 + 2.15;
        ring(32, 33.1, 21.8, 15.6, 0.14, a0, a1, 2);
        ring(32, 32, 21.6, 15.8, k === 0 ? 0.34 : 0.72, a0, a1, k === 0 ? 1 : 0);
        ring(32, 32, 21.4, 19.6, W, a0 + 0.12, a1 - 0.18);
        const tipX = 32 + Math.cos(a1 + 0.28) * 18.7;
        const tipY = 32 + Math.sin(a1 + 0.28) * 18.7;
        const inX = 32 + Math.cos(a1 - 0.08) * 12.2;
        const inY = 32 + Math.sin(a1 - 0.08) * 12.2;
        const outX = 32 + Math.cos(a1 - 0.08) * 25.0;
        const outY = 32 + Math.sin(a1 - 0.08) * 25.0;
        poly([[tipX, tipY], [inX, inY], [outX, outY]], k === 0 ? 0.34 : 0.72, k === 0 ? 1 : 0);
        line(tipX, tipY, outX, outY, 0.55, W);
      }
    }, 2.7, 1.5);
    // Sharp central lightning bolt
    layer(() => {
      const bolt = [[34, 17], [22, 34], [30, 34], [27, 47], [42, 28], [33, 28]];
      poly(bolt.map(([x, y]) => [x, y + 1.2]), 0.30, 1);
      poly(bolt, flash ? W : (lx, ly) => mix(0.96, 0.72, clamp((ly - 17) / 30, 0, 1)), 0);
      if (!flash) line(33, 19, 25, 31.5, 0.75, W);
      else star4(32, 32, 7.6, 2.2, W, W);
    }, 2.5, 1.2, flash ? 0.9 : 0);
    flush();
    return canvas;
  };
})();
return hot_reload_mono;
}
]);
