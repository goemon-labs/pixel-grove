window.pixelBatch("3901-mono",[
function(){
const ai_image_gen_mono = (() => {
  // AI画像生成 1bit 12fps 48コマ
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
    let reveal = 1.0, starX = 48, starY = 14, sr = 6;
    if (u < 0.25) {
      reveal = 1.0; starX = 48; starY = 14;
      sr = 5.4 + (Math.floor(t / 3) % 2) * 1.1;
    } else if (u < 0.45) {
      const k = (u - 0.25) / 0.2;
      reveal = 1.0 - ease(k);
      starX = 48; starY = 14 + Math.sin(k * Math.PI) * 2;
      sr = 5.4;
    } else if (u < 0.78) {
      const k = ease((u - 0.45) / 0.33);
      reveal = k;
      starX = 49 - k * 24; starY = 13 + k * 19;
      sr = 5.6 + Math.sin(k * Math.PI) * 2.8;
    } else {
      const k = (u - 0.78) / 0.22;
      reveal = 1.0;
      starX = 25 + k * 23; starY = 32 - k * 18;
      sr = 5.4 + (Math.floor(t / 3) % 2) * 1.1;
    }
    // White rounded picture frame with woodcut bevel
    layer(() => {
      rrBevel(7, 13, 47, 42, 6, 0.94, W, 0.62, 0.42, 0);
      // Inner recessed ink border
      rrect(10.5, 16.5, 40, 33, 3.2, B);
      const revX = 12 + reveal * 38;
      scan(12, 18, 50, 48, (lx, ly) => {
        if (!inRR(lx, ly, 12, 18, 38, 30, 2.2)) return null;
        const farH = 38 - Math.max(0, 12 - Math.abs(lx - 39) * 1.15);
        const nearH = 42 - Math.max(0, 18 - Math.abs(lx - 25) * 1.05);
        const sunD = Math.hypot(lx - 41, ly - 25);
        if (lx <= revX) {
          if (Math.abs(lx - revX) < 1.0 && reveal > 0.03 && reveal < 0.98) return W;
          if (Math.abs(lx - revX) < 1.9 && reveal > 0.03 && reveal < 0.98) return 0.2;
          if (ly >= nearH) {
            if (ly - nearH < 4.5 && Math.abs(lx - 25) < 5.5) return lx <= 25 ? W : 0.76;
            if (lx < 25 && ly - nearH < 1.2) return 0.88;
            return lx <= 25 ? mix(0.46, 0.30, (ly - nearH) / 18) : mix(0.22, 0.10, (ly - nearH) / 18);
          }
          if (ly >= farH) {
            if (ly - farH < 2.2 && Math.abs(lx - 39) < 3.5) return 0.82;
            return lx <= 39 ? 0.38 : 0.22;
          }
          if (sunD <= 4.1) return W;
          if (sunD <= 5.4) return 0.84;
          return mix(0.68, 0.92, clamp((ly - 18) / 20, 0, 1));
        }
        if (ly >= nearH) return lx <= 25 ? 0.42 : 0.26;
        if (ly >= farH) return 0.32;
        if (sunD <= 4.0) return 0.62;
        return 0.74;
      }, 0);
      // Woodcut hatching on unrevealed right mountain shade & near right slope
      scan(12, 18, 50, 48, (lx, ly) => {
        if (!inRR(lx, ly, 12, 18, 38, 30, 2.2)) return null;
        const farH = 38 - Math.max(0, 12 - Math.abs(lx - 39) * 1.15);
        const nearH = 42 - Math.max(0, 18 - Math.abs(lx - 25) * 1.05);
        if (lx > revX) return (ly >= nearH || ly >= farH) ? 0.28 : null;
        if (ly >= nearH + 1.5 && lx > 25.5) return 0.20;
        return null;
      }, 1);
      // Re-cut sunlit scan bar and corner glints
      if (reveal > 0.04 && reveal < 0.97) rect(revX - 0.5, 18, 1.0, 30, W);
      line(14, 21.5, 17.5, 19.2, 0.65, W);
      line(12.5, 14.1, 43, 14.1, 0.55, W);
    }, 2.8, 1.5);
    // Floating 4-point star with white sparkle halo
    layer(() => {
      star4(starX, starY, sr, Math.max(2.0, sr * 0.36), 0.78, W);
      const sp = Math.floor(t / 3) % 2;
      if (sp) {
        star4(starX - sr - 2.6, starY - 2.6, 2.4, 0.8, W, W);
        disc(starX + sr + 1.8, starY + 3.4, 1.2, 1.2, W);
      } else {
        star4(starX + sr + 2.2, starY - 2.4, 2.2, 0.8, W, W);
        disc(starX - sr - 1.6, starY + 3.6, 1.2, 1.2, W);
      }
    }, 2.4, 0, 0.9);
    flush();
    return canvas;
  };
})();
return ai_image_gen_mono;
},
function(){
const ai_code_assist_mono = (() => {
  // AIコード補完 1bit 12fps 48コマ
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
    const confirmed = u >= 0.30 && u < 0.72;
    const flash = u >= 0.28 && u < 0.38;
    const starBig = (u >= 0.22 && u < 0.40) || (u >= 0.68 && u < 0.78);
    const sr = starBig ? 9.0 : 7.0;
    const starX = 49, starY = 16 + (t % 12 < 6 ? 0 : 0.6);
    // Dark navy editor panel with engraved cross-hatch body
    layer(() => {
      rrBevel(7, 15, 45, 38, 6, 0.16, 0.42, 0.08, 0.06, 2);
      // Lighter header bar
      scan(8, 16, 51, 24, (lx, ly) => {
        if (!inRR(lx, ly, 8, 16, 43, 36, 5)) return null;
        return ly >= 22.8 ? B : 0.34;
      }, 3);
      line(11, 16.5, 32, 16.5, 0.5, W);
      // 3 crisp chrome dots
      sphere(13, 19.3, 1.65, 0.25, 0.52, 0.85, false);
      sphere(18, 19.3, 1.65, 0.55, 0.88, W, false);
      sphere(23, 19.3, 1.65, 0.35, 0.72, W, false);
      // Line gutter markers
      rrect(12, 28, 3.2, 4.2, 0.7, 0.56);
      rrect(12, 35, 3.2, 4.2, 0.7, 0.56);
      rrect(12, 42, 3.2, 4.2, 0.7, 0.56);
      // Solid code bar 1 & 2
      rrBevel(18, 28, 26, 5, 2, 0.62, W, 0.34, 0.24, 0);
      rrBevel(18, 35, 20, 5, 2, 0.62, W, 0.34, 0.24, 0);
      // Bar 3: predicted completion bar
      const bw = 28;
      if (confirmed) {
        rrBevel(18, 42, bw, 5, 2, flash ? W : 0.86, W, flash ? 0.82 : 0.45, flash ? 0.7 : 0.3, 0);
        if (flash) {
          star4(45.5, 41.2, 2.5, 0.8, W, W);
          disc(17, 42.5, 1.1, 1.1, W);
        } else {
          line(20, 43.3, 36, 43.3, 0.55, W);
        }
      } else {
        rrBorder(18, 42, bw, 5, 2, 1.1, 0.82, [2.6, 2.0, 0]);
        scan(19, 43, 18 + bw - 1, 46, (lx, ly) => {
          return inRR(lx, ly, 19, 43, bw - 2, 3, 1.2) ? 0.55 : null;
        }, 0);
        if ((t % 6) < 3) rrect(18 + bw + 1.2, 41, 2.2, 7.2, 0.5, W);
      }
    }, 2.8, 1.5);
    // Shining golden 4-point star at upper right
    layer(() => {
      star4(starX, starY, sr, starBig ? 3.1 : 2.3, 0.84, W);
      if (starBig) {
        star4(starX - 9.2, starY + 7.2, 3.4, 1.1, W, W);
        disc(starX + 4.8, starY + 8.0, 1.2, 1.2, W);
      } else {
        disc(starX - 8.2, starY + 6.2, 1.3, 1.3, W);
      }
    }, 2.4, 0, 1.0);
    flush();
    return canvas;
  };
})();
return ai_code_assist_mono;
},
function(){
const ai_summarize_mono = (() => {
  // AI要約 1bit 12fps 48コマ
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
    const starGlow = u >= 0.14 && u < 0.44;
    const bar1Lit = u >= 0.34 && u < 0.68;
    const bar2Lit = u >= 0.50 && u < 0.84;
    const pulseX = 24 + clamp(u / 0.28, 0, 1) * 14;
    // Subtle ink connecting flow lines
    layer(() => {
      for (const ly of [17, 27, 37, 47]) {
        line(22, ly, 31, 32, starGlow ? 0.85 : 0.65, starGlow ? 0.85 : 0.38);
      }
      line(33, 32, 41, 24, bar1Lit ? 0.9 : 0.65, bar1Lit ? W : 0.42);
      line(33, 32, 41, 40, bar2Lit ? 0.9 : 0.65, bar2Lit ? W : 0.42);
      if (u < 0.28) {
        const fy = 22 + (u / 0.28) * 10;
        disc(pulseX - 3, fy, 1.6, 1.6, W);
        disc(pulseX - 2, 64 - fy, 1.6, 1.6, W);
      }
    }, 1.5, 0);
    // Left: 4 long gray document bars
    layer(() => {
      const bars = [[7, 14, 17], [7, 24, 16], [7, 34, 17], [7, 44, 14]];
      for (const [bx, by, bw] of bars) {
        rrBevel(bx, by, bw, 6, 1.4, 0.72, W, 0.44, 0.26, 3);
      }
    }, 2.4, 1.0);
    // Right: 2 shorter bullet bars lighting bright white sequentially
    layer(() => {
      // Top bullet + bar
      sphere(40, 24, 2.9, bar1Lit ? 0.45 : 0.24, bar1Lit ? W : 0.64, W, true);
      rrBevel(44, 21, 12, 6, 1.4, bar1Lit ? W : 0.56, W, bar1Lit ? 0.72 : 0.28, bar1Lit ? 0.48 : 0.18, 0);
      if (bar1Lit) { star4(55.4, 18.6, 2.4, 0.8, W, W); disc(57.2, 24.4, 1.1, 1.1, W); }
      // Bottom bullet + bar
      sphere(40, 40, 2.9, bar2Lit ? 0.45 : 0.24, bar2Lit ? W : 0.64, W, true);
      rrBevel(44, 37, 12, 6, 1.4, bar2Lit ? W : 0.56, W, bar2Lit ? 0.72 : 0.28, bar2Lit ? 0.48 : 0.18, 0);
      if (bar2Lit) { star4(55.4, 34.6, 2.4, 0.8, W, W); disc(57.2, 40.4, 1.1, 1.1, W); }
    }, 2.4, 1.0);
    // Center: glowing 4-point star
    layer(() => {
      const sr = starGlow ? 10.2 : 8.2;
      star4(31, 32, sr, starGlow ? 3.2 : 2.4, starGlow ? W : 0.72, W);
      if (starGlow) {
        disc(24, 24, 1.1, 1.1, W); disc(38, 24, 1.1, 1.1, W);
        disc(24, 40, 1.1, 1.1, W); disc(38, 40, 1.1, 1.1, W);
      }
    }, 2.4, 0, 1.0);
    flush();
    return canvas;
  };
})();
return ai_summarize_mono;
},
function(){
const ai_translate_mono = (() => {
  // AI翻訳切替 1bit 12fps 48コマ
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
    let ang = 0;
    if (u < 0.35) ang = ease(u / 0.35) * Math.PI;
    else if (u < 0.50) ang = Math.PI;
    else if (u < 0.85) ang = Math.PI + ease((u - 0.50) / 0.35) * Math.PI;
    const a1 = -Math.PI * 0.75 + ang;
    const a2 = Math.PI * 0.25 + ang;
    const ux1 = 32 + Math.cos(a1) * 14.5, uy1 = 32 + Math.sin(a1) * 13.5;
    const ux2 = 32 + Math.cos(a2) * 14.5, uy2 = 32 + Math.sin(a2) * 13.5;
    if ((u > 0.04 && u < 0.33) || (u > 0.52 && u < 0.82)) {
      layer(() => {
        ring(32, 32, 16.5, 15.0, 0.7, a1 - 0.70, a1 - 0.22);
        ring(32, 32, 16.5, 15.0, 0.4, a2 - 0.70, a2 - 0.22);
      }, 1.3, 0);
    }
    function bubble(cx, cy, tMid, tHi, tSh, mode, tailLeft) {
      layer(() => {
        const tx = tailLeft ? cx - 6 : cx + 6;
        poly([[tx, cy + 5], [tx + (tailLeft ? -4.5 : 4.5), cy + 11.2], [tx + (tailLeft ? 5.2 : -5.2), cy + 7]], tSh, mode);
        poly([[tx, cy + 4.8], [tx + (tailLeft ? -2.4 : 2.4), cy + 9.0], [tx + (tailLeft ? 3.4 : -3.4), cy + 6.2]], tMid, mode);
        rrBevel(cx - 11, cy - 8, 22, 16, 5, tMid, tHi, tSh, tSh, mode);
        line(cx - 7, cy - 6.8, cx - 1.5, cy - 6.8, 0.58, W);
        // Clean symbolic horizontal text bars (no letters)
        rrect(cx - 6.5, cy - 3.2, 13, 2.3, 0.8, W);
        rrect(cx - 6.5, cy + 0.9, 8.6, 2.3, 0.8, W);
      }, 2.6, 1.5);
    }
    // Blue bubble = lighter smooth halftone; orange bubble = darker diagonal engraving
    if (uy1 <= uy2) {
      bubble(ux1, uy1, 0.80, W, 0.48, 0, true);
      bubble(ux2, uy2, 0.40, 0.82, 0.16, 1, false);
    } else {
      bubble(ux2, uy2, 0.40, 0.82, 0.16, 1, false);
      bubble(ux1, uy1, 0.80, W, 0.48, 0, true);
    }
    layer(() => {
      const pulse = (Math.floor(t / 4) % 2) || (u > 0.34 && u < 0.50);
      const sr = pulse ? 7.2 : 5.4;
      star4(32, 32, sr, 2.1, 0.85, W);
      if (pulse) {
        disc(26.5, 26.5, 1.2, 1.2, W);
        disc(37.5, 37.5, 1.2, 1.2, W);
      }
    }, 2.2, 0, 0.9);
    flush();
    return canvas;
  };
})();
return ai_translate_mono;
},
function(){
const vector_search_mono = (() => {
  // ベクトル検索 1bit 12fps 48コマ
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
    const flashOn = u >= 0.36 && u < 0.72;
    const gx = 37 + Math.sin(u * Math.PI * 2) * 3;
    const gy = 36 + Math.cos(u * Math.PI * 2) * 2;
    const linked = [[18, 22], [33, 18], [28, 34]];
    const free = [[16, 40], [42, 16], [42, 34]];
    // Light crisp vector space card with subtle grid dots
    layer(() => {
      rrBevel(8, 8, 42, 40, 7, 0.94, W, 0.68, 0.46, 0);
      for (let y = 12; y <= 44; y += 6) {
        for (let x = 12; x <= 46; x += 6) disc(x, y, 0.55, 0.55, 0.35);
      }
      // Connecting triangle lines
      line(linked[0][0], linked[0][1], linked[1][0], linked[1][1], flashOn ? 0.9 : 0.6, flashOn ? B : 0.3);
      line(linked[1][0], linked[1][1], linked[2][0], linked[2][1], flashOn ? 0.9 : 0.6, flashOn ? B : 0.3);
      line(linked[2][0], linked[2][1], linked[0][0], linked[0][1], flashOn ? 0.9 : 0.6, flashOn ? B : 0.3);
      if (flashOn) {
        line(linked[0][0], linked[0][1], linked[1][0], linked[1][1], 0.45, W);
        line(linked[1][0], linked[1][1], linked[2][0], linked[2][1], 0.45, W);
        line(linked[2][0], linked[2][1], linked[0][0], linked[0][1], 0.45, W);
      }
      // Unlinked background spheres (darker)
      for (const [dx, dy] of free) sphere(dx, dy, 3.1, 0.16, 0.42, 0.72, true);
      // Linked cluster spheres (flash bright white!)
      for (const [dx, dy] of linked) {
        if (flashOn) {
          disc(dx, dy, 4.9, 4.9, B);
          sphere(dx, dy, 4.1, 0.76, W, W, true);
          line(dx - 5.4, dy, dx - 4.4, dy, 0.45, B);
          line(dx + 4.4, dy, dx + 5.4, dy, 0.45, B);
          line(dx, dy - 5.4, dx, dy - 4.4, 0.45, B);
          line(dx, dy + 4.4, dx, dy + 5.4, 0.45, B);
        } else {
          sphere(dx, dy, 3.6, 0.22, 0.56, 0.85, true);
        }
      }
    }, 2.8, 1.5);
    // Magnifying glass overlapping lower-right
    layer(() => {
      // Engraved wooden/metal handle
      line(gx + 7, gy + 7, gx + 15, gy + 15, 2.55, (lx, ly) => {
        const d = (lx - gx) - (ly - gy);
        return d > 0.6 ? 0.62 : d < -0.8 ? 0.18 : 0.36;
      }, 1);
      line(gx + 7.2, gy + 6.4, gx + 13.8, gy + 13.0, 0.55, W);
      // Outer metallic rim
      sphere(gx, gy, 10.2, 0.22, 0.64, 0.92, false);
      // Recessed ink ring + clear sky glass lens
      disc(gx, gy, 7.9, 7.9, B);
      scan(gx - 7.5, gy - 7.5, gx + 7.5, gy + 7.5, (lx, ly) => {
        const d = Math.hypot(lx - gx, ly - gy);
        if (d > 7.1) return null;
        return (lx + ly < gx + gy - 1.5) ? 0.94 : 0.76;
      }, 0);
      // Specular curved white sheen
      ring(gx, gy, 6.2, 4.9, W, Math.PI * 1.08, Math.PI * 1.48);
      disc(gx + 3.2, gy + 3.8, 1.0, 1.0, W);
    }, 2.6, 1.5);
    flush();
    return canvas;
  };
})();
return vector_search_mono;
},
function(){
const rag_knowledge_mono = (() => {
  // ナレッジ参照 1bit 12fps 48コマ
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
    const archX = (s) => 17 + s * 29;
    const archY = (s) => 19 - Math.sin(s * Math.PI) * 10 + s * 3;
    // Dotted arch path
    layer(() => {
      for (let i = 0; i <= 10; i++) {
        const s = i / 10;
        disc(archX(s), archY(s), 1.15, 1.15, i % 2 === 0 ? W : 0.52);
      }
    }, 1.5, 0);
    // Back white document sheet
    layer(() => {
      rrBevel(7, 20, 19, 25, 2.8, 0.86, W, 0.56, 0.36, 0);
      rrect(10.5, 25, 11.5, 2.0, 0.5, 0.28);
      rrect(10.5, 30, 9.0, 2.0, 0.5, 0.28);
    }, 2.5, 1.2);
    // Front white document sheet with dog-ear corner
    layer(() => {
      rrBevel(11, 26, 20, 26, 2.8, 0.97, W, 0.65, 0.42, 0);
      poly([[25.8, 26], [31.2, 26], [31.2, 31.4]], B);
      poly([[25.8, 26.8], [30.4, 31.4], [25.8, 31.4]], 0.52, 1);
      rrect(15, 33, 9.5, 2.0, 0.5, 0.24);
      rrect(15, 38, 12.2, 2.0, 0.5, 0.24);
      rrect(15, 43, 10.2, 2.0, 0.5, 0.24);
    }, 2.6, 1.4);
    // Right: 3-tier cylindrical blue database with woodcut curved shading
    layer(() => {
      const cx = 46, rx = 10.5, ry = 4.2;
      for (const baseY of [44, 35, 26]) {
        scan(cx - rx, baseY, cx + rx, baseY + 6 + ry, (lx, ly) => {
          const dx = (lx - cx) / rx;
          if (Math.abs(dx) > 1.0) return null;
          const arc = Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
          if (ly < baseY + arc * 0.2) return null;
          if (ly > baseY + 6 + arc) return null;
          // Cylindrical specular on left-mid, dark hatching on right
          if (Math.abs(ly - (baseY + 6 + arc)) < 0.95) return B;
          if (dx < -0.55) return 0.72;
          if (dx < -0.20) return 0.90;
          if (dx < 0.25) return 0.54;
          return 0.22;
        }, 3);
        disc(cx, baseY + 6, rx, ry, (lx, ly, dx) => {
          const d2 = dx * dx + Math.pow((ly - (baseY + 6)) / ry, 2);
          if (d2 > 0.85 && ly > baseY + 6) return B;
          return 0.28;
        }, 1);
        // Side LED pips
        if (baseY > 26) disc(40, baseY + 3.5, 1.0, 1.0, W);
      }
      // Re-draw crisp top & mid waist seams
      for (const baseY of [44, 35]) {
        scan(cx - rx, baseY - 0.5, cx + rx, baseY + ry + 1, (lx, ly) => {
          const dx = (lx - cx) / rx;
          if (Math.abs(dx) > 1.0) return null;
          const sy = baseY + Math.sqrt(1 - dx * dx) * ry;
          return Math.abs(ly - sy) < 0.65 ? B : null;
        }, 0);
      }
      // Bright glowing top cap
      disc(cx, 26, rx, ry, (lx, ly, dx) => {
        const d2 = dx * dx + Math.pow((ly - 26) / ry, 2);
        if (d2 > 0.84) return 0.42;
        return dx < 0.15 ? 0.94 : 0.74;
      }, 0);
      disc(cx - 2.2, 25.0, rx * 0.52, ry * 0.45, W);
    }, 2.7, 1.6);
    // Two traveling glowing orbs along the arch
    for (let k = 0; k < 2; k++) {
      const p = (u + k * 0.5) % 1;
      const ox = archX(p), oy = archY(p);
      layer(() => {
        sphere(ox, oy, 2.7, 0.35, 0.86, W, true);
      }, 2.1, 0, 0.8);
      if (p > 0.88) {
        layer(() => {
          star4(46, 20.5, 2.6, 0.8, W, W);
          disc(49.5, 22, 1.0, 1.0, W);
        }, 1.5, 0);
      }
    }
    flush();
    return canvas;
  };
})();
return rag_knowledge_mono;
},
function(){
const agent_swarm_mono = (() => {
  // マルチエージェント 1bit 12fps 48コマ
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
    const cx = 32, cy = 34;
    const bots = [[32, 16], [16, 44], [48, 44]];
    const sigT = u < 0.45 ? u / 0.45 : -1;
    const eyeFlash = u >= 0.42 && u < 0.78;
    // Radial connecting cables + traveling pulses
    layer(() => {
      for (const [bx, by] of bots) {
        line(cx, cy, bx, by, 1.1, eyeFlash ? W : 0.55);
        if (sigT >= 0) {
          disc(cx + (bx - cx) * sigT, cy + (by - cy) * sigT, 2.3, 2.3, W);
        }
      }
    }, 2.0, 0);
    // Central large hexagonal hub
    layer(() => {
      poly(hexPts(cx, cy, 10.8, -Math.PI / 6), 0.24, 1);
      const mid = hexPts(cx, cy - 0.5, 9.0, -Math.PI / 6);
      poly(mid, 0.54, 0);
      poly([mid[3], mid[4], mid[5], [cx, cy - 1]], 0.84, 0);
      line(mid[3][0], mid[3][1], mid[4][0], mid[4][1], 0.5, W);
      line(mid[4][0], mid[4][1], mid[5][0], mid[5][1], 0.5, W);
      sphere(cx, cy, 4.5, 0.18, eyeFlash ? W : 0.72, W, true);
      if (u < 0.25) disc(cx, cy, 2.6, 2.6, W);
    }, 2.7, 1.5);
    // 3 small bot face icons
    for (const [bx, by] of bots) {
      layer(() => {
        line(bx, by - 8.2, bx, by - 5.0, 0.65, 0.45);
        sphere(bx, by - 8.2, 1.55, 0.3, eyeFlash ? W : 0.82, W, false);
        rrect(bx - 9.0, by - 2.0, 2.2, 4.0, 0.8, 0.35);
        rrect(bx + 6.8, by - 2.0, 2.2, 4.0, 0.8, 0.35);
        rrBevel(bx - 7.0, by - 5.0, 14.0, 10.0, 3.0, 0.76, W, 0.42, 0.26, 0);
        // Dark visor
        rrect(bx - 5.0, by - 2.1, 10.0, 5.2, 1.3, B);
        // Two bright eyes flashing white
        const es = eyeFlash ? 2.4 : 1.9;
        rrect(bx - 3.3, by - 0.8, es, es, 0.4, eyeFlash ? W : 0.82);
        rrect(bx + 0.9, by - 0.8, es, es, 0.4, eyeFlash ? W : 0.82);
        if (eyeFlash) {
          disc(bx - 2.1, by - 2.1, 0.65, 0.65, W);
          disc(bx + 2.1, by - 2.1, 0.65, 0.65, W);
        }
      }, 2.3, 1.2);
    }
    flush();
    return canvas;
  };
})();
return agent_swarm_mono;
},
function(){
const mcp_socket_mono = (() => {
  // MCPプラグ連携 1bit 12fps 48コマ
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
    let plugX = 41, lampOn = false, clickFlash = false;
    if (u < 0.25) plugX = 41 - ease(u / 0.25) * 9;
    else if (u < 0.65) { plugX = 32; lampOn = true; clickFlash = u < 0.34; }
    else if (u < 0.88) plugX = 32 + ease((u - 0.65) / 0.23) * 9;
    // Left dark navy hexagonal socket
    layer(() => {
      poly(hexPts(21, 32, 14.5, 0), 0.14, 2);
      poly(hexPts(21, 31.2, 12.6, 0), 0.24, 2);
      line(15, 20.4, 27, 20.4, 0.6, 0.65);
      line(14, 21.4, 10, 30, 0.55, 0.55);
      // Recessed inner dark hex slot
      poly(hexPts(21, 32, 8.2, 0), 0.08, 0);
      polyEdge(hexPts(21, 32, 8.2, 0), 0.55, B);
      // Two dark prong holes on right half
      rrect(26, 26, 3.2, 3.2, 0.5, B);
      rrect(26, 35, 3.2, 3.2, 0.5, B);
      // Central status LED lamp
      if (lampOn) {
        disc(21, 32, 5.1, 5.1, 0.86);
        sphere(21, 32, 3.8, 0.72, W, W, true);
      } else {
        sphere(21, 32, 3.9, 0.12, 0.42, 0.72, true);
      }
    }, 2.8, 1.5);
    // Right 2-prong plug
    layer(() => {
      // Metallic prongs with highlight stripe
      rrect(plugX - 8.2, 26, 8.4, 4.0, 0.6, 0.78, 3);
      line(plugX - 7.8, 26.8, plugX - 1.0, 26.8, 0.45, W);
      rrect(plugX - 8.2, 34, 8.4, 4.0, 0.6, 0.78, 3);
      line(plugX - 7.8, 34.8, plugX - 1.0, 34.8, 0.45, W);
      // Cord stub extending right
      rrBevel(plugX + 10, 29, 5.4, 6.0, 2.0, 0.40, 0.78, 0.18, 0.14, 1);
      // Plug body housing
      rrBevel(plugX, 22, 11.2, 20.0, 3.8, 0.66, W, 0.34, 0.22, 0);
      // Grip ribs
      rrect(plugX + 3.8, 25.2, 2.0, 13.6, 0.5, B);
      rrect(plugX + 7.2, 25.2, 1.4, 13.6, 0.5, B);
      line(plugX + 2.0, 23.2, plugX + 9.0, 23.2, 0.48, W);
    }, 2.6, 1.5);
    if (clickFlash) {
      layer(() => {
        star4(31.5, 19.2, 3.0, 0.9, W, W);
        star4(31.5, 44.8, 3.0, 0.9, W, W);
      }, 1.8, 0);
    }
    flush();
    return canvas;
  };
})();
return mcp_socket_mono;
},
function(){
const stream_reply_mono = (() => {
  // ストリーミング応答 1bit 12fps 48コマ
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
    const up = (u + 0.42) % 1;
    const prog = up < 0.72 ? up / 0.72 : up < 0.88 ? 1.0 : 0.0;
    layer(() => {
      // Tail bottom-left
      poly([[15, 42], [11, 53], [26, 44]], 0.12, 2);
      poly([[17, 42], [13.2, 50], [23.2, 43]], 0.22, 2);
      // Dark navy rounded bubble body
      rrBevel(7, 13, 50, 33, 10, 0.16, 0.42, 0.08, 0.06, 2);
      line(15, 14.2, 46, 14.2, 0.5, 0.62);
      line(12.2, 16.2, 16.4, 14.4, 0.6, W);
      // Completed upper dim bar
      rrBevel(15, 21, 30, 5.2, 2.2, 0.48, 0.78, 0.22, 0.18, 1);
      // Growing bright streaming bar
      const maxW = 28;
      const w = Math.max(3.2, maxW * prog);
      if (prog > 0.02) {
        rrBevel(15, 30, w, 6.2, 2.2, 0.88, W, 0.55, 0.40, 0);
        if (w > 5) line(15 + w - 3.6, 31.2, 15 + w - 1.6, 31.2, 0.55, W);
      }
      // Fast blinking vertical white caret
      const cx = Math.min(48, 15 + w + 2.0);
      if ((t % 4) < 3) {
        rrect(cx - 0.5, 27.6, 4.0, 10.8, 1.0, B);
        rrect(cx, 28.0, 3.0, 10.0, 0.8, W);
      }
    }, 2.9, 1.6);
    flush();
    return canvas;
  };
})();
return stream_reply_mono;
},
function(){
const prompt_template_mono = (() => {
  // プロンプト雛形 1bit 12fps 48コマ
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
    const swapped = u >= 0.25 && u < 0.72;
    let b1 = 0, b2 = 0;
    if (u >= 0.16 && u < 0.34) {
      const k = Math.sin(((u - 0.16) / 0.18) * Math.PI);
      b1 = -k * 2.5; b2 = k * 2.5;
    } else if (u >= 0.64 && u < 0.82) {
      const k = Math.sin(((u - 0.64) / 0.18) * Math.PI);
      b1 = -k * 2.5; b2 = k * 2.5;
    }
    layer(() => {
      // White rounded template sheet
      rrBevel(11, 8, 42, 48, 6, 0.96, W, 0.66, 0.44, 0);
      line(17, 9.2, 46, 9.2, 0.55, W);
      rrect(17, 14, 18, 3.0, 1.0, 0.28);
      rrect(38, 14, 9, 3.0, 1.0, 0.60);
      rect(17, 34.4, 24, 1.8, 0.35);
      // Blue = brighter smooth Bayer, Orange = darker diagonal engraving
      const tC = swapped ? [0.40, 0.84, 0.16, 1] : [0.74, W, 0.40, 0];
      const bC = swapped ? [0.74, W, 0.40, 0] : [0.40, 0.84, 0.16, 1];
      // Top slot
      const y1 = 20 + b1;
      rrect(16, y1, 32, 11, 3.0, B);
      rrBevel(17, y1 + 1, 30, 9, 2.2, tC[0], tC[1], tC[2], tC[2], tC[3]);
      rrect(21, y1 + 3.8, 16, 2.0, 0.6, W);
      rrect(21, y1 + 6.9, 10, 1.3, 0.4, 0.86);
      // Bottom slot
      const y2 = 39 + b2;
      rrect(16, y2, 32, 11, 3.0, B);
      rrBevel(17, y2 + 1, 30, 9, 2.2, bC[0], bC[1], bC[2], bC[2], bC[3]);
      rrect(21, y2 + 3.8, 18, 2.0, 0.6, W);
      rrect(21, y2 + 6.9, 12, 1.3, 0.4, 0.86);
    }, 2.8, 1.6);
    if ((u >= 0.22 && u < 0.31) || (u >= 0.70 && u < 0.79)) {
      layer(() => {
        star4(50.5, 20.5, 2.6, 0.8, W, W);
        star4(12.5, 45.5, 2.6, 0.8, W, W);
      }, 1.8, 0);
    }
    flush();
    return canvas;
  };
})();
return prompt_template_mono;
}
]);
