window.pixelBatch("3921-mono",[
function(){
const debug_breakpoint_mono = (() => {
  // ブレークポイント 1bit 12fps 48コマ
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
    const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 2);
    const active = u >= 0.22 && u < 0.78;
    const dotR = 6.8 + pulse * 2.2;
    const haloR = dotR + 2.0 + (active ? Math.sin(((u - 0.22) / 0.56) * Math.PI) * 2.0 : 0);
    // 3 dark navy code bars on the right
    layer(() => {
      rrBevel(25, 14, 30, 8, 3, 0.20, 0.52, 0.08, 0.06, 2);
      line(27.5, 15.2, 51, 15.2, 0.45, 0.70);
      if (active) {
        rrBevel(25, 28, 30, 8, 3, 0.78, W, 0.42, 0.28, 0);
        line(27.5, 29.2, 52, 29.2, 0.5, W);
      } else {
        rrBevel(25, 28, 30, 8, 3, 0.20, 0.52, 0.08, 0.06, 2);
        line(27.5, 29.2, 51, 29.2, 0.45, 0.70);
      }
      rrBevel(25, 42, 24, 8, 3, 0.20, 0.52, 0.08, 0.06, 2);
      line(27.5, 43.2, 45, 43.2, 0.45, 0.70);
    }, 2.7, 1.5);
    // Pulsing outer halo ring
    if (active) {
      layer(() => {
        ring(15, 32, haloR, haloR - 1.4, W);
      }, 1.5, 0);
    }
    // Red stop breakpoint sphere
    layer(() => {
      sphere(15, 32, dotR, 0.14, 0.40, 0.80, true, 1);
    }, 2.6, 1.3);
    flush();
    return canvas;
  };
})();
return debug_breakpoint_mono;
},
function(){
const code_refactor_mono = (() => {
  // コード整形 1bit 12fps 48コマ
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
    let align = 0;
    if (u >= 0.18 && u < 0.36) align = ease((u - 0.18) / 0.18);
    else if (u >= 0.36 && u < 0.68) align = 1;
    else if (u >= 0.68 && u < 0.86) align = 1 - ease((u - 0.68) / 0.18);
    const starPop = u >= 0.14 && u < 0.42;
    if (align > 0.65) {
      layer(() => {
        for (let y = 13; y <= 51; y += 3.5) disc(9.6, y, 0.75, 0.75, W);
      }, 1.2, 0);
    }
    const rows = [
      { x0: 19, w: 28, y: 14, t: 0.60, md: 0 },
      { x0: 25, w: 22, y: 24, t: 0.84, md: 3 },
      { x0: 16, w: 30, y: 34, t: 0.38, md: 1 },
      { x0: 28, w: 20, y: 44, t: 0.60, md: 0 }
    ];
    layer(() => {
      for (const r of rows) {
        const bx = r.x0 + (12 - r.x0) * align;
        rrBevel(bx, r.y, r.w, 7.2, 2.2, r.t, W, Math.max(0.14, r.t - 0.34), Math.max(0.10, r.t - 0.42), r.md);
        line(bx + 2.0, r.y + 1.2, bx + r.w - 4.0, r.y + 1.2, 0.48, W);
      }
    }, 2.6, 1.4);
    layer(() => {
      const sr = starPop ? 8.2 : 6.0;
      star4(49, 13, sr, starPop ? 2.8 : 2.1, 0.88, W);
      if (starPop) {
        disc(41, 8, 1.1, 1.1, W);
        disc(55, 19, 1.1, 1.1, W);
      }
    }, 2.2, 0, 0.9);
    flush();
    return canvas;
  };
})();
return code_refactor_mono;
},
function(){
const package_registry_mono = (() => {
  // パッケージ導入 1bit 12fps 48コマ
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
    let ay = 9, flash = false;
    if (u < 0.36) ay = 9 + ease(u / 0.36) * 18;
    else if (u < 0.58) { ay = 27; flash = true; }
    else if (u < 0.84) ay = 27 - ease((u - 0.58) / 0.26) * 18;
    // Back upper flaps
    layer(() => {
      poly([[15, 29], [32, 22], [27, 17], [11, 24]], 0.52, 1);
      poly([[49, 29], [32, 22], [37, 17], [53, 24]], 0.34, 2);
    }, 2.5, 1.0);
    // Dark empty mouth inside box
    layer(() => {
      poly([[15, 29], [32, 22], [49, 29], [32, 36]], 0.14, 2);
      poly([[15, 29], [32, 36], [26, 42], [9, 35]], 0.72, 0);
      poly([[49, 29], [32, 36], [38, 42], [55, 35]], 0.44, 1);
    }, 2.6, 0);
    // Downward cyan arrow descending into mouth
    const clipB = 36;
    layer(() => {
      const sTop = ay, sBot = Math.min(clipB, ay + 11);
      if (sBot > sTop + 0.5) rrBevel(28, sTop, 8, sBot - sTop, 1.0, 0.82, W, 0.46, 0.32, 0);
      const hTop = ay + 9;
      if (hTop < clipB) {
        const hBot = Math.min(clipB + 1, ay + 20);
        poly([[21, hTop], [43, hTop], [32, hBot]], 0.44, 0);
        poly([[23, hTop], [41, hTop], [32, Math.min(clipB, ay + 18)]], 0.86, 0);
        line(24, hTop + 0.5, 38, hTop + 0.5, 0.55, W);
      }
    }, 2.5, 1.0);
    // Front 3/4 cube body faces + front flaps
    layer(() => {
      const tL = flash ? 0.90 : 0.74;
      const tR = flash ? 0.66 : 0.38;
      poly([[15, 35], [32, 41], [32, 55], [15, 48]], tL, 3);
      poly([[32, 41], [49, 35], [49, 48], [32, 55]], tR, 1);
      line(32, 41, 32, 54, 0.9, flash ? W : B);
      line(16, 35.5, 31, 41.2, 0.5, W);
      line(33, 41.2, 48, 35.5, 0.5, flash ? W : 0.78);
      // Folded outward front flaps
      poly([[15, 29], [32, 36], [26, 42], [9, 35]], flash ? W : 0.82, 0);
      poly([[49, 29], [32, 36], [38, 42], [55, 35]], flash ? 0.80 : 0.50, 1);
      line(10, 35, 25.5, 41.2, 0.55, W);
      if (flash) {
        star4(11.5, 41.5, 2.4, 0.8, W, W);
        star4(52.5, 40.0, 2.4, 0.8, W, W);
        disc(32, 16.8, 1.3, 1.3, W);
      }
    }, 2.8, 1.6);
    flush();
    return canvas;
  };
})();
return package_registry_mono;
},
function(){
const edge_cdn_mono = (() => {
  // エッジ配信網 1bit 12fps 48コマ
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
    const cx = 32, cy = 32;
    const nodes = [[12, 12], [52, 12], [12, 52], [52, 52]];
    const sigT = u < 0.55 ? u / 0.55 : -1;
    const hitFlash = u >= 0.50 && u < 0.78;
    // Radial lines + white pulse dots
    layer(() => {
      for (const [nx, ny] of nodes) {
        line(cx, cy, nx, ny, 1.15, hitFlash ? W : 0.58);
        if (sigT >= 0) {
          const k = 0.28 + sigT * 0.72;
          disc(cx + (nx - cx) * k, cy + (ny - cy) * k, 2.4, 2.4, W);
        }
      }
    }, 2.0, 0);
    // Central globe with lat/lon engraving & continents
    layer(() => {
      sphere(cx, cy, 13.5, 0.20, 0.62, 0.90, true);
      scan(cx - 13.5, cy - 13.5, cx + 13.5, cy + 13.5, (lx, ly) => {
        if (Math.hypot(lx - cx, ly - cy) > 13.0) return null;
        if (Math.abs(ly - (cy - 4)) < 0.55 || Math.abs(ly - (cy + 5)) < 0.55) return 0.90;
        const dx = lx - cx, dy = ly - cy;
        if (Math.abs(Math.abs(dx) - Math.sqrt(Math.max(0, 1 - dy * dy / 169)) * 5.2) < 0.55) return 0.90;
        return null;
      }, 0);
      for (const [gx, gy, rx, ry] of [[28, 28, 4.2, 3.2], [36, 35, 3.8, 3.0], [31, 37, 2.5, 2.0]]) {
        disc(gx, gy, rx, ry, 0.22, 1);
        disc(gx - 0.6, gy - 0.6, rx * 0.65, ry * 0.60, 0.34, 1);
      }
      ring(cx, cy, 11.2, 9.8, W, Math.PI * 1.12, Math.PI * 1.44);
    }, 2.8, 1.5);
    // 4 corner edge nodes
    for (const [nx, ny] of nodes) {
      layer(() => {
        sphere(nx, ny, hitFlash ? 5.9 : 5.3, hitFlash ? 0.62 : 0.32, hitFlash ? W : 0.78, W, true);
      }, 2.4, 1.2, hitFlash ? 0.8 : 0);
    }
    flush();
    return canvas;
  };
})();
return edge_cdn_mono;
},
function(){
const feature_flag_mono = (() => {
  // 機能フラグ切替 1bit 12fps 48コマ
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
    let k = 0;
    if (u < 0.22) k = ease(u / 0.22);
    else if (u < 0.68) k = 1;
    else if (u < 0.90) k = 1 - ease((u - 0.68) / 0.22);
    const isOn = k > 0.55;
    const wave = isOn ? Math.sin(u * Math.PI * 10) * 2.0 : 0;
    // Upper flag & pole
    layer(() => {
      rrBevel(25, 31, 8, 4.2, 1.0, 0.20, 0.52, 0.08, 0.06, 2);
      rrect(27, 10, 4.0, 22, 0.6, 0.86);
      line(28.2, 10, 28.2, 31, 0.55, W);
      sphere(29, 10, 2.5, 0.26, isOn ? W : 0.65, W, true);
      // Fluttering pennant flag
      scan(31, 8, 53.5, 30, (lx, ly) => {
        const dx = lx - 31;
        if (dx < 0 || dx > 22) return null;
        const wo = wave * (dx / 22);
        const hT = 12 + wo;
        const hB = 26 + wo - (dx > 16 ? (dx - 16) * 0.45 : 0);
        if (ly < hT || ly > hB) return null;
        if (isOn) {
          if (dx >= 5.2 && dx <= 7.8 && ly >= hT + 3.2 && ly <= hB - 3.2) return W;
          if (ly <= hT + 1.8) return 0.88;
          if (ly >= hB - 1.8) return 0.22;
          return 0.48;
        }
        if (ly <= hT + 1.8) return 0.82;
        if (ly >= hB - 1.8) return 0.40;
        return 0.66;
      }, isOn ? 1 : 0);
    }, 2.6, 1.4);
    // Lower horizontal rounded toggle track
    layer(() => {
      if (isOn) {
        rrBevel(9, 36, 38, 18, 9, 0.34, 0.18, 0.68, 0.16, 0);
        rrect(11, 38, 34, 14, 7, 0.36, 0);
        line(17, 39.2, 37, 39.2, 0.5, 0.86);
      } else {
        rrBevel(9, 36, 38, 18, 9, 0.66, 0.36, 0.86, 0.30, 0);
        rrect(11, 38, 34, 14, 7, 0.70, 0);
        line(17, 39.2, 37, 39.2, 0.5, W);
      }
      // Sliding round white knob
      const kx = 18 + k * 20;
      sphere(kx, 45, 7.2, 0.56, W, W, true);
      ring(kx, 45, 5.2, 4.1, W, Math.PI * 1.1, Math.PI * 1.46);
    }, 2.8, 1.6);
    flush();
    return canvas;
  };
})();
return feature_flag_mono;
},
function(){
const cron_schedule_mono = (() => {
  // 定期ジョブ実行 1bit 12fps 48コマ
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
    const handAng = -Math.PI / 2 + u * Math.PI * 2;
    const pulseAng = -Math.PI / 2 + u * Math.PI * 2;
    // Outer circular cyan loop arrow
    layer(() => {
      ring(32, 32.8, 24.4, 20.0, 0.28, 0.35, Math.PI * 2 - 0.15, 1);
      ring(32, 32, 24.0, 20.4, 0.68, 0.35, Math.PI * 2 - 0.15, 0);
      poly([[37.2, 5.8], [29.6, 10.0], [38.2, 16.2]], 0.68, 0);
      line(30.8, 9.8, 36.4, 6.8, 0.6, W);
      // Moving bright white pulse sweeping around loop
      ring(32, 32, 24.0, 20.4, W, pulseAng, pulseAng + 0.85);
      ring(32, 32, 23.4, 21.0, 0.85, pulseAng - 0.35, pulseAng);
    }, 2.5, 1.4);
    // Central clock disc
    layer(() => {
      sphere(32, 32, 15.5, 0.20, 0.58, 0.90, true);
      disc(32, 32, 12.2, 12.2, B);
      disc(32, 32, 11.3, 11.3, 0.96);
      ring(32, 32, 11.3, 9.8, 0.72, Math.PI * 0.9, Math.PI * 1.9);
      // 4 crisp cardinal tick marks (NO numbers)
      rrect(31.0, 21.8, 2.0, 3.0, 0.4, B);
      rrect(31.0, 39.2, 2.0, 3.0, 0.4, B);
      rrect(21.8, 31.0, 3.0, 2.0, 0.4, B);
      rrect(39.2, 31.0, 3.0, 2.0, 0.4, B);
      // Minute hand & rotating short hour hand
      line(32, 32, 32, 24, 1.15, B);
      const hx = 32 + Math.cos(handAng) * 7.8;
      const hy = 32 + Math.sin(handAng) * 7.8;
      line(32, 32, hx, hy, 1.55, B);
      line(32, 32, hx, hy, 0.5, W);
      disc(32, 32, 2.3, 2.3, B);
      disc(31.4, 31.4, 0.85, 0.85, W);
    }, 2.6, 1.3);
    flush();
    return canvas;
  };
})();
return cron_schedule_mono;
},
function(){
const serverless_bolt_mono = (() => {
  // サーバーレス関数 1bit 12fps 48コマ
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
    const fAmt = u >= 0.28 && u < 0.72 ? Math.sin(((u - 0.28) / 0.44) * Math.PI) : 0;
    const flash = fAmt > 0.35;
    const peak = fAmt > 0.75;
    const bob = Math.sin(u * Math.PI * 2) * 1.0;
    // Plump puffy cloud
    layer(() => {
      const puffs = [[18, 36 + bob, 10.5], [27, 25 + bob, 11.5], [39, 27 + bob, 10.5], [46, 36 + bob, 9.5], [32, 39 + bob, 11.5]];
      for (const [x, y, r] of puffs) disc(x, y + 1.0, r, r * 0.92, flash ? 0.65 : 0.44, 0);
      for (const [x, y, r] of puffs) disc(x, y - 0.5, r * 0.95, r * 0.88, peak ? W : flash ? 0.94 : 0.78, 0);
      for (const [x, y, r] of puffs) disc(x, y, r * (flash ? 0.78 : 0.82), r * (flash ? 0.72 : 0.76), flash ? 0.92 : 0.82, 0);
      if (!flash) {
        disc(26, 22 + bob, 8.2, 6.2, W);
        disc(38, 25 + bob, 6.8, 5.2, W);
        disc(17, 33 + bob, 5.6, 4.5, W);
      }
      rrect(16, 38 + bob, 32, 9, 4.2, flash ? 0.88 : 0.44, 0);
      rrect(17, 37 + bob, 30, 8, 3.8, flash ? 0.96 : 0.80, 0);
      if (peak) line(16, 46.2 + bob, 48, 46.2 + bob, 0.7, W);
    }, 2.8, 1.6);
    // Sharp central lightning bolt
    layer(() => {
      const bolt = [[35, 19 + bob], [23, 35 + bob], [31, 35 + bob], [27, 49 + bob], [43, 30 + bob], [34, 30 + bob]];
      poly(bolt.map(([x, y]) => [x, y + 1.3]), 0.24, 1);
      poly(bolt, peak ? W : flash ? 0.94 : (lx, ly) => mix(0.88, 0.54, clamp((ly - 19) / 30, 0, 1)), 0);
      if (!peak) line(34, 21 + bob, 26, 33 + bob, 0.75, W);
      else star4(32, 33 + bob, 7.2, 2.2, W, W);
    }, 2.5, 1.3, peak ? 1.0 : 0);
    flush();
    return canvas;
  };
})();
return serverless_bolt_mono;
},
function(){
const console_inspect_mono = (() => {
  // 要素インスペクタ 1bit 12fps 48コマ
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
    const nudge = u < 0.35 ? ease(u / 0.35) : u < 0.65 ? 1 : 1 - ease((u - 0.65) / 0.35);
    const glow = nudge > 0.35;
    const ax = 41 - nudge * 7, ay = 41 - nudge * 7;
    const dashOff = Math.floor(t / 4);
    if (glow) {
      layer(() => {
        rrect(14, 14, 33, 33, 3.2, nudge > 0.72 ? W : 0.86, 0);
      }, 0, 0);
    }
    // Thick dashed cyan rounded frame
    layer(() => {
      rrBorder(10, 10, 41, 41, 6, 4.0, glow ? 0.90 : 0.68, [6.0, 5.0, dashOff], 0);
      if (glow) rrBorder(10.8, 10.8, 39.4, 39.4, 5.2, 1.1, W, [6.0, 5.0, dashOff], 0);
    }, 2.5, 1.2);
    // Crisp white angled mouse arrow pointer
    layer(() => {
      const ptr = [[ax, ay], [ax + 15, ay + 6], [ax + 9, ay + 9], [ax + 14, ay + 14], [ax + 11, ay + 17], [ax + 6, ay + 12], [ax + 3, ay + 17]];
      poly(ptr.map(([x, y]) => [x, y + 1.2]), 0.42, 1);
      poly(ptr, W);
      line(ax + 1.5, ay + 2.0, ax + 11.5, ay + 6.0, 0.5, 0.72);
    }, 2.6, 1.5);
    flush();
    return canvas;
  };
})();
return console_inspect_mono;
},
function(){
const passkey_auth_mono = (() => {
  // パスキー認証 1bit 12fps 48コマ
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
    const sweep = -Math.PI / 2 + u * Math.PI * 2;
    const keyRot = u < 0.35 ? ease(u / 0.35) * 0.35 : u < 0.65 ? 0.35 : (1 - ease((u - 0.65) / 0.35)) * 0.35;
    // Outer green circular ring with bright clockwise arc
    layer(() => {
      ring(32, 32, 24.0, 20.4, 0.36, undefined, undefined, 1);
      ring(32, 32, 23.6, 20.8, 0.48, undefined, undefined, 1);
      ring(32, 32, 23.8, 20.6, 0.88, sweep, sweep + 1.4);
      ring(32, 32, 23.2, 21.2, W, sweep + 0.6, sweep + 1.25);
    }, 2.5, 1.4);
    // Blue person silhouette bust clipped neatly inside ring
    layer(() => {
      scan(15, 32, 45, 50, (lx, ly) => {
        const d = Math.hypot((lx - 30) / 13.5, (ly - 46) / 12.5);
        if (d > 1.0 || Math.hypot(lx - 32, ly - 32) > 18.8) return null;
        return lx < 24 && ly < 41 ? 0.88 : (lx > 35 || ly > 44) ? 0.24 : 0.58;
      }, 0);
      line(21, 38, 26.2, 36, 0.65, W);
      sphere(30, 25, 7.2, 0.22, 0.62, 0.92, true);
    }, 2.5, 1.4);
    // Overlapping golden key at lower right
    const kx = 39, ky = 41, a = -0.55 + keyRot;
    const ca = Math.cos(a), sa = Math.sin(a);
    const kp = (lx, ly) => [kx + lx * ca - ly * sa, ky + lx * sa + ly * ca];
    layer(() => {
      const s0 = kp(3, 0), s1 = kp(14, 0);
      line(s0[0], s0[1] + 1.2, s1[0], s1[1] + 1.2, 1.55, 0.34);
      line(s0[0], s0[1], s1[0], s1[1], 1.45, 0.86);
      line(s0[0], s0[1] - 0.8, s1[0], s1[1] - 0.8, 0.45, W);
      const t1a = kp(9, 0), t1b = kp(9, 4.6), t2a = kp(13, 0), t2b = kp(13, 5.6);
      line(t1a[0], t1a[1], t1b[0], t1b[1], 1.3, 0.68);
      line(t2a[0], t2a[1], t2b[0], t2b[1], 1.3, 0.82);
      sphere(kx, ky, 5.5, 0.42, 0.86, W, true);
      disc(kx, ky, 2.2, 2.2, B);
    }, 2.4, 1.2);
    flush();
    return canvas;
  };
})();
return passkey_auth_mono;
},
function(){
const magic_link_mail_mono = (() => {
  // マジックリンク認証 1bit 12fps 48コマ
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
    const floatY = Math.sin(u * Math.PI * 2) * 2.5;
    const tw = (u >= 0.18 && u < 0.32) || (u >= 0.56 && u < 0.70);
    // Back open triangle flap
    layer(() => {
      poly([[11, 29], [32, 13], [53, 29]], 0.22, 1);
      poly([[13.5, 29], [32, 15.2], [50.5, 29]], 0.38, 1);
      line(14, 28, 32, 15, 0.5, W);
    }, 2.6, 0);
    // Rising interlocking chain links
    const ly0 = 23 + floatY;
    for (const [cx, cy, tB, tF] of [[24, ly0 + 2, 0.36, 0.78], [34, ly0 - 5, 0.50, 0.90]]) {
      layer(() => {
        for (let a = 0; a < Math.PI * 2; a += 0.11) {
          const lx = Math.cos(a) * 6.8, lyy = Math.sin(a) * 3.8;
          const rx = cx + lx * 0.8 - lyy * 0.6;
          const ry = cy + lx * 0.6 + lyy * 0.8;
          disc(rx, ry, 1.55, 1.55, Math.sin(a) < 0 ? tF : tB);
        }
        disc(cx - 4.0, cy - 2.8, 0.85, 0.85, W);
      }, 2.0, 0.8);
    }
    // White envelope front pocket
    layer(() => {
      rrBevel(11, 29, 42, 24, 3.2, 0.96, W, 0.65, 0.44, 0);
      line(12, 30, 32, 43, 0.75, 0.28);
      line(52, 30, 32, 43, 0.75, 0.28);
      line(12.2, 51, 26, 39.2, 0.65, 0.42);
      line(51.8, 51, 38, 39.2, 0.65, 0.42);
      line(13, 30.8, 25, 38.6, 0.45, W);
    }, 2.8, 1.6);
    // Twinkling 4-point star
    layer(() => {
      const sr = tw ? 7.2 : 5.2;
      star4(48, 17 + floatY * 0.5, sr, 2.1, 0.88, W);
      if (tw) {
        disc(42, 11 + floatY * 0.5, 1.1, 1.1, W);
        disc(54, 23 + floatY * 0.5, 1.1, 1.1, W);
      }
    }, 2.1, 0, 0.9);
    flush();
    return canvas;
  };
})();
return magic_link_mail_mono;
}
]);
