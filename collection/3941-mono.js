window.pixelBatch("3941-mono",[
function(){
const copy_clipboard_mono = (() => {
  // ワンクリックコピー 1bit 12fps 48コマ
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
    let dx = 0, dy = 0, showCheck = false;
    if (u >= 0.16 && u < 0.34) {
      const k = ease((u - 0.16) / 0.18);
      dx = k * 4.0; dy = -Math.sin(k * Math.PI) * 2.0;
    } else if (u >= 0.34 && u < 0.68) { dx = 4.0; showCheck = true; }
    else if (u >= 0.68 && u < 0.88) dx = (1 - ease((u - 0.68) / 0.20)) * 4.0;
    // Back overlapping white rounded sheet
    layer(() => {
      rrBevel(10, 9, 32, 39, 5, 0.84, W, 0.56, 0.34, 0);
      line(14, 10.2, 38, 10.2, 0.5, W);
      rrect(16, 17, 16, 2.2, 0.5, 0.30);
      rrect(16, 23, 12, 2.2, 0.5, 0.30);
    }, 2.6, 1.4);
    // Front overlapping white rounded sheet
    layer(() => {
      const fx = 20 + dx, fy = 16 + dy;
      rrBevel(fx, fy, 31, 39, 5, 0.97, W, 0.66, 0.44, 0);
      line(fx + 4, fy + 1.2, fx + 27, fy + 1.2, 0.5, W);
      if (showCheck) {
        disc(fx + 15, fy + 19, 9.8, 9.8, B);
        sphere(fx + 15, fy + 19, 8.9, 0.26, 0.48, 0.72, false, 0);
        line(fx + 10, fy + 20.2, fx + 14, fy + 24.2, 1.8, B);
        line(fx + 14, fy + 24.2, fx + 21, fy + 16.2, 1.8, B);
        line(fx + 10, fy + 19, fx + 14, fy + 23, 1.65, W);
        line(fx + 14, fy + 23, fx + 21, fy + 15, 1.65, W);
        star4(fx + 25.4, fy + 7.2, 2.2, 0.7, B, W);
      } else {
        rrect(fx + 6, fy + 10, 18, 3.0, 0.7, 0.26);
        rrect(fx + 6, fy + 17, 19, 3.0, 0.7, 0.26);
        rrect(fx + 6, fy + 24, 14, 3.0, 0.7, 0.26);
        rrect(fx + 6, fy + 31, 16, 2.2, 0.5, 0.52);
      }
    }, 2.7, 1.6);
    flush();
    return canvas;
  };
})();
return copy_clipboard_mono;
},
function(){
const markdown_doc_mono = (() => {
  // マークダウン文書 1bit 12fps 48コマ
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
    let ay = 0, lit = false;
    if (u >= 0.18 && u < 0.44) {
      ay = Math.sin(((u - 0.18) / 0.26) * Math.PI) * 4.0;
      lit = u >= 0.28;
    } else if (u >= 0.44 && u < 0.68) lit = true;
    layer(() => {
      // Tall white dog-eared document sheet
      rrBevel(13, 8, 38, 48, 4, 0.97, W, 0.66, 0.44, 0);
      poly([[42, 8], [51, 8], [51, 17]], B);
      poly([[42, 8.8], [50.2, 17], [42, 17]], 0.50, 1);
      line(16, 9.2, 40, 9.2, 0.5, W);
      // Bold blue downward arrow
      rrect(27.2, 16.5 + ay, 9.6, 13.5, 1.2, B);
      rrBevel(28, 17 + ay, 8, 13, 1.0, 0.54, W, 0.26, 0.20, 0);
      poly([[20, 26.5 + ay], [44, 26.5 + ay], [32, 39.2 + ay]], B);
      poly([[22.5, 27 + ay], [41.5, 27 + ay], [32, 36.8 + ay]], 0.54, 0);
      line(24, 27.6 + ay, 39, 27.6 + ay, 0.55, W);
      // Two horizontal bars underneath
      if (lit) {
        rrBevel(20, 42, 24, 4.2, 1.0, 0.34, 0.86, 0.14, 0.10, 1);
        rrBevel(23, 48, 18, 4.2, 1.0, 0.34, 0.86, 0.14, 0.10, 1);
      } else {
        rrect(20, 42, 24, 4.0, 1.0, 0.62);
        rrect(23, 48, 18, 4.0, 1.0, 0.62);
      }
    }, 2.8, 1.6);
    flush();
    return canvas;
  };
})();
return markdown_doc_mono;
},
function(){
const json_braces_mono = (() => {
  // JSONデータ 1bit 12fps 48コマ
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
    let spread = 0;
    if (u < 0.35) spread = ease(u / 0.35) * 3.0;
    else if (u < 0.65) spread = 3.0;
    else spread = (1 - ease((u - 0.65) / 0.35)) * 3.0;
    const activeDot = Math.floor(u * 3) % 3;
    function brace(ox, flipX) {
      layer(() => {
        const s = flipX ? -1 : 1;
        const pts = [
          [ox + s * 10, 10], [ox + s * 6, 10], [ox + s * 3, 13], [ox + s * 3, 27],
          [ox - s * 1, 31], [ox - s * 1, 33], [ox + s * 3, 37], [ox + s * 3, 51],
          [ox + s * 6, 54], [ox + s * 10, 54], [ox + s * 10, 49], [ox + s * 8, 49],
          [ox + s * 8, 36], [ox + s * 4, 32], [ox + s * 8, 28], [ox + s * 8, 15], [ox + s * 10, 15]
        ];
        poly(pts.map(([x, y]) => [x, y + 1.2]), 0.16, 2);
        poly(pts, 0.46, 1);
        if (!flipX) {
          line(ox + 4.1, 13, ox + 4.1, 27, 0.5, W);
          line(ox + 4.1, 38, ox + 4.1, 51, 0.5, W);
          line(ox + 6, 10.6, ox + 9, 10.6, 0.45, W);
        } else {
          line(ox - 7.0, 15, ox - 7.0, 27, 0.5, W);
          line(ox - 9, 10.6, ox - 6, 10.6, 0.45, W);
        }
      }, 2.5, 1.3);
    }
    brace(11 - spread, false);
    brace(53 + spread, true);
    // 3 vertically stacked spheres (orange diag, blue smooth, yellow bright)
    const dots = [
      [32, 18, 0.16, 0.46, 0.86, 1],
      [32, 32, 0.24, 0.62, 0.92, 0],
      [32, 46, 0.48, 0.88, W, 3]
    ];
    for (let i = 0; i < 3; i++) {
      const [dx, dy, tS, tM, tH, md] = dots[i];
      const lit = i === activeDot;
      layer(() => {
        sphere(dx, dy, lit ? 5.8 : 4.8, lit ? 0.65 : tS, lit ? W : tM, W, true, lit ? 0 : md);
      }, 2.4, 1.2, lit ? 0.8 : 0);
    }
    flush();
    return canvas;
  };
})();
return json_braces_mono;
},
function(){
const csv_export_mono = (() => {
  // 表データ書き出し 1bit 12fps 48コマ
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
    const dart = u < 0.36 ? ease(u / 0.36) : u < 0.60 ? 1 : 1 - ease((u - 0.60) / 0.40);
    const ad = dart * 5.0;
    const activeRow = Math.floor(u * 4) % 4;
    // White spreadsheet table with crisp grid lines & active row highlight
    layer(() => {
      rrBevel(8, 12, 39, 41, 4, 0.97, W, 0.66, 0.44, 0);
      rrect(10, 14, 35, 8, 1.8, 0.72, 1);
      for (let r = 0; r < 3; r++) {
        const ry = 23 + r * 9;
        if (activeRow === r + 1) rect(10, ry, 35, 8, 0.76, 1);
      }
      for (const gy of [22, 31, 40, 49]) line(10, gy, 45, gy, 0.52, 0.24);
      for (const gx of [20, 32]) line(gx, 14, gx, 49, 0.52, 0.24);
      rrect(12, 17, 6, 2.2, 0.4, B);
      rrect(22, 17, 8, 2.2, 0.4, B);
      rrect(34, 17, 8, 2.2, 0.4, B);
      line(11, 13.1, 42, 13.1, 0.45, W);
    }, 2.7, 1.5);
    // Bold vivid export arrow shooting up-right
    layer(() => {
      const x0 = 35 + ad, y0 = 36 - ad;
      line(x0 - 2, y0 + 2, x0 + 11, y0 - 11, 2.7, 0.24, 0);
      line(x0 - 2, y0 + 1, x0 + 10, y0 - 11, 2.1, 0.62, 0);
      line(x0 - 2, y0, x0 + 9, y0 - 11, 0.6, W);
      poly([[x0 + 4, y0 - 14], [x0 + 16, y0 - 16], [x0 + 14, y0 - 4]], 0.24, 0);
      poly([[x0 + 5.2, y0 - 13], [x0 + 15, y0 - 15], [x0 + 13, y0 - 5.2]], 0.62, 0);
      line(x0 + 6, y0 - 13, x0 + 14, y0 - 15, 0.5, W);
    }, 2.5, 1.3);
    flush();
    return canvas;
  };
})();
return csv_export_mono;
},
function(){
const thread_reply_mono = (() => {
  // スレッド返信 1bit 12fps 48コマ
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
    const up = (u + 0.48) % 1;
    let sc = 1, bounce = 0;
    if (up < 0.22) {
      const k = ease(up / 0.22);
      sc = 0.2 + 0.8 * k; bounce = -Math.round(Math.sin(k * Math.PI) * 3);
    } else if (up >= 0.72) sc = 1 - ease((up - 0.72) / 0.28) * 0.8;
    // Gray L-shaped connector line
    layer(() => {
      line(16, 30, 16, 44, 1.15, 0.66);
      line(16, 44, 27, 44, 1.15, 0.66);
      line(15.2, 30, 15.2, 43.2, 0.4, W);
    }, 2.0, 0);
    // Top large blue speech bubble
    layer(() => {
      poly([[15, 27], [13, 33], [22, 29]], 0.26, 0);
      rrBevel(9, 10, 42, 21, 7, 0.52, W, 0.24, 0.16, 0);
      line(14, 11.3, 45, 11.3, 0.5, W);
      rrect(16, 16, 26, 3.0, 0.8, W);
      rrect(16, 22, 18, 3.0, 0.8, 0.84);
    }, 2.7, 1.5);
    // Lower smaller cyan reply bubble popping & bouncing
    if (sc > 0.28) {
      layer(() => {
        const bw = 30 * sc, bh = 17 * sc;
        const bx = 41 - bw * 0.5, by = 44 - bh * 0.5 + bounce;
        if (sc > 0.55) poly([[bx + 5, by + bh - 4], [bx + 3, by + bh + 2], [bx + 12, by + bh - 2]], 0.46, 0);
        rrBevel(bx, by, bw, bh, Math.max(2, 6 * sc), 0.82, W, 0.46, 0.30, 0);
        if (sc > 0.72) {
          line(bx + 5, by + 1.3, bx + bw - 8, by + 1.3, 0.45, W);
          rrect(bx + 6, by + 5.8, Math.max(4, bw - 12), 2.2, 0.6, B);
          rrect(bx + 6, by + 10.0, Math.max(4, bw - 18), 2.2, 0.6, 0.32);
        }
      }, 2.5, 1.3);
    }
    flush();
    return canvas;
  };
})();
return thread_reply_mono;
},
function(){
const emoji_react_mono = (() => {
  // リアクション追加 1bit 12fps 48コマ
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
    const pop = u >= 0.14 && u < 0.36 ? Math.sin(((u - 0.14) / 0.22) * Math.PI) : 0;
    const hT = u >= 0.22 && u < 0.86 ? (u - 0.22) / 0.64 : -1;
    // Bright round yellow smiley face
    layer(() => {
      disc(27, 38, 18.2, 17.5, 0.46, 0);
      disc(27, 35.5, 18.2, 17.5, (lx, ly, dx, dy0) => {
        const d2 = dx * dx + dy0 * dy0;
        if (d2 > 0.88 && dy0 > 0) return 0.56;
        if (dy0 < -0.25 && d2 > 0.50 && d2 < 0.94) return W;
        return mix(0.96, 0.80, clamp((dy0 + 0.9) / 1.8, 0, 1));
      }, 0);
      ring(27, 35.5, 15.8, 14.3, W, Math.PI * 1.12, Math.PI * 1.44);
      // Dark expressive oval eyes + sparkle
      disc(20, 32, 2.3, 3.0, B);
      disc(34, 32, 2.3, 3.0, B);
      disc(19.2, 30.8, 0.85, 0.85, W);
      disc(33.2, 30.8, 0.85, 0.85, W);
      // Soft stippled rosy blush cheeks
      disc(15, 37, 2.4, 1.5, 0.64, 0);
      disc(39, 37, 2.4, 1.5, 0.64, 0);
      // Bold curved smile
      ring(27, 37, 9.5, 7.0, B, 0.25, Math.PI - 0.25);
      disc(27 + Math.cos(0.25) * 8.2, 37 + Math.sin(0.25) * 8.2, 1.25, 1.25, B);
      disc(27 + Math.cos(Math.PI - 0.25) * 8.2, 37 + Math.sin(Math.PI - 0.25) * 8.2, 1.25, 1.25, B);
    }, 2.8, 1.6);
    // Blue circular plus badge overlapping upper right
    layer(() => {
      const px0 = 42, py0 = 18 - pop * 2.5, pr = 8.4 + pop * 1.1;
      sphere(px0, py0, pr, 0.26, 0.50, 0.72, false, 0);
      rrect(px0 - 4.4, py0 - 1.0, 8.8, 3.0, 0.6, B);
      rrect(px0 - 1.5, py0 - 3.9, 3.0, 8.8, 0.6, B);
      rrect(px0 - 4.2, py0 - 1.4, 8.4, 2.8, 0.6, W);
      rrect(px0 - 1.4, py0 - 4.2, 2.8, 8.4, 0.6, W);
    }, 2.5, 1.3);
    // Floating small heart rising up on the right
    if (hT >= 0 && hT < 0.92) {
      const hx = 51 + Math.sin(hT * Math.PI * 2) * 2.0;
      const hy = 44 - hT * 26;
      const s = hT > 0.72 ? 0.75 : 1.0;
      layer(() => {
        disc(hx - 2.4 * s, hy - 1.5 * s, 2.8 * s, 2.8 * s, 0.24, 2);
        disc(hx + 2.4 * s, hy - 1.5 * s, 2.8 * s, 2.8 * s, 0.24, 2);
        poly([[hx - 5 * s, hy], [hx + 5 * s, hy], [hx, hy + 5.8 * s]], 0.20, 2);
        disc(hx - 2.8 * s, hy - 2.2 * s, 1.0 * s, 1.0 * s, W);
      }, 2.0, 0.8);
    }
    flush();
    return canvas;
  };
})();
return emoji_react_mono;
},
function(){
const live_presence_mono = (() => {
  // オンライン稼働中 1bit 12fps 48コマ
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
    const coreR = 9.5 + pulse * 1.4;
    // Two staggered expanding thin concentric rings
    for (let k = 0; k < 2; k++) {
      const p = (u + k * 0.5) % 1;
      const rr = 12.6 + p * 12.6;
      const th = p < 0.48 ? 2.4 : 1.5;
      layer(() => {
        if (p < 0.62) {
          ring(32, 32, rr, rr - th, p < 0.30 ? 0.72 : 0.88, undefined, undefined, 0);
        } else {
          for (let s = 0; s < 8; s++) {
            const a0 = s * Math.PI / 4 + 0.1;
            ring(32, 32, rr, rr - 1.4, W, a0, a0 + 0.36);
          }
        }
      }, p < 0.62 ? 1.8 : 1.3, 0);
    }
    // Pulsing emerald core sphere
    layer(() => {
      sphere(32, 32, coreR, 0.22, 0.52, 0.84, true, 0);
      ring(32, 32, coreR * 0.78, coreR * 0.62, W, Math.PI * 1.12, Math.PI * 1.44);
    }, 2.7, 1.4);
    flush();
    return canvas;
  };
})();
return live_presence_mono;
},
function(){
const multi_cursor_mono = (() => {
  // 共同編集カーソル 1bit 12fps 48コマ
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
    if (u < 0.42) k = ease(u / 0.42);
    else if (u < 0.56) k = 1;
    else if (u < 0.96) k = 1 - ease((u - 0.56) / 0.40);
    const bx = 18 + k * 14, by = 44 - k * 16;
    const ox = 46 - k * 14, oy = 20 + k * 16;
    if (k > 0.08 && k < 0.94) {
      layer(() => {
        disc(bx - 6, by + 5, 1.1, 1.1, W);
        disc(bx - 10, by + 9, 0.85, 0.85, 0.8);
        disc(ox + 6, oy - 5, 1.1, 1.1, 0.65);
        disc(ox + 10, oy - 9, 0.85, 0.85, 0.45);
      }, 1.3, 0);
    }
    // Blue cursor pointing up-right (bright smooth halftone)
    layer(() => {
      const pts = [[bx + 9, by - 11], [bx + 3, by + 8], [bx - 1, by + 1], [bx - 7, by + 7], [bx - 10, by + 4], [bx - 4, by - 2], [bx - 11, by - 5]];
      poly(pts.map(([x, y]) => [x, y + 1.5]), 0.30, 0);
      poly(pts, 0.78, 0);
      line(bx - 8, by - 5, bx + 6.5, by - 10.2, 0.6, W);
    }, 2.6, 1.4);
    // Orange cursor pointing down-left (darker diagonal woodcut)
    layer(() => {
      const pts = [[ox - 9, oy + 11], [ox - 3, oy - 8], [ox + 1, oy - 1], [ox + 7, oy - 7], [ox + 10, oy - 4], [ox + 4, oy + 2], [ox + 11, oy + 5]];
      poly(pts.map(([x, y]) => [x, y + 1.5]), 0.14, 2);
      poly(pts, 0.38, 1);
      line(ox - 2.0, oy - 6, ox - 8.2, oy + 8.5, 0.6, W);
    }, 2.6, 1.4);
    flush();
    return canvas;
  };
})();
return multi_cursor_mono;
},
function(){
const empty_state_box_mono = (() => {
  // データ未登録表示 1bit 12fps 48コマ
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
    const rock = Math.sin(u * Math.PI * 2) * 1.4;
    // 3 floating dotted puff circles drifting up
    for (let i = 0; i < 3; i++) {
      const p = (u + i * 0.33) % 1;
      const fx = 23 + i * 9 + Math.sin(p * Math.PI * 2) * 2;
      const fy = 27 - p * 18;
      const r = p > 0.72 ? 1.8 : 2.8;
      if (p < 0.90) {
        layer(() => {
          disc(fx, fy, r, r, p > 0.55 ? 0.80 : W, 0);
        }, 1.7, 0);
      }
    }
    // 3/4 oblique pale blue-gray open box
    layer(() => {
      const rx = rock;
      poly([[15 + rx, 30], [32 + rx, 24], [26 + rx, 19], [10 + rx, 25]], 0.88, 0);
      poly([[49 + rx, 30], [32 + rx, 24], [38 + rx, 19], [54 + rx, 25]], 0.64, 1);
      poly([[15 + rx, 30], [32 + rx, 24], [49 + rx, 30], [32 + rx, 36]], 0.14, 2);
      poly([[15 + rx, 36], [32 + rx, 42], [32 + rx, 54], [15 + rx, 47]], 0.86, 0);
      poly([[32 + rx, 42], [49 + rx, 36], [49 + rx, 47], [32 + rx, 54]], 0.58, 1);
      line(16 + rx, 46.2, 31 + rx, 53.0, 0.5, 0.32);
      line(33 + rx, 53.0, 48 + rx, 46.2, 0.5, 0.24);
      poly([[15 + rx, 30], [32 + rx, 36], [26 + rx, 43], [9 + rx, 36]], W);
      poly([[49 + rx, 30], [32 + rx, 36], [38 + rx, 43], [55 + rx, 36]], 0.80, 0);
      line(10 + rx, 36, 25 + rx, 42, 0.55, W);
      line(32 + rx, 42, 32 + rx, 53.5, 0.65, B);
    }, 2.8, 1.6);
    flush();
    return canvas;
  };
})();
return empty_state_box_mono;
},
function(){
const onboarding_tour_mono = (() => {
  // チュートリアル案内 1bit 12fps 48コマ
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
    const dots = [17, 32, 47];
    let sx0 = 17, flagPop = 0;
    if (u < 0.25) sx0 = 17;
    else if (u < 0.42) sx0 = 17 + ease((u - 0.25) / 0.17) * 15;
    else if (u < 0.56) sx0 = 32;
    else if (u < 0.72) sx0 = 32 + ease((u - 0.56) / 0.16) * 15;
    else if (u < 0.90) { sx0 = 47; flagPop = Math.sin(((u - 0.72) / 0.18) * Math.PI); }
    else sx0 = 47 - ease((u - 0.90) / 0.10) * 30;
    // Connecting rail bar
    layer(() => {
      rrect(17, 36, 30, 4.0, 1.0, 0.42, 3);
      line(18, 36.8, 46, 36.8, 0.45, W);
    }, 2.2, 1.0);
    // 3 crisp white circular step dots
    for (const dx of dots) {
      layer(() => {
        sphere(dx, 38, 4.7, 0.56, W, W, true);
      }, 2.4, 1.2);
    }
    // Red pennant flag at right step dot
    layer(() => {
      const fy = 15 - flagPop * 4.0;
      rrect(45, fy + 2, 3.0, 21, 0.6, 0.72);
      line(46.2, fy + 2, 46.2, fy + 22, 0.5, W);
      const wave = Math.sin(u * Math.PI * 6) * (flagPop > 0.1 ? 1.5 : 0.6);
      poly([[45, fy + 1], [32, fy + 6 + wave], [45, fy + 13]], 0.18, 2);
      poly([[45, fy + 2.2], [34.2, fy + 6 + wave], [45, fy + 11.2]], 0.36, 1);
      line(44, fy + 2.2, 36, fy + 5.2 + wave, 0.55, W);
      sphere(46.5, fy + 1, 2.1, 0.24, 0.68, W, true);
    }, 2.4, 1.3);
    // Glowing cyan spotlight ring sliding smoothly across dots
    layer(() => {
      ring(sx0, 38, 8.9, 6.1, 0.48, undefined, undefined, 0);
      ring(sx0, 38, 8.5, 6.5, 0.86, undefined, undefined, 0);
      ring(sx0, 38, 8.0, 7.0, W, -2.5, -0.8);
      if (flagPop > 0.25) {
        star4(sx0, 26.8, 2.4, 0.7, W, W);
        disc(sx0 + 9.2, 30, 1.0, 1.0, W);
      }
    }, 2.2, 0.8);
    flush();
    return canvas;
  };
})();
return onboarding_tour_mono;
}
]);
