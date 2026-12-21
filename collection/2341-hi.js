window.pixelBatch("2341-hi",[
function(){
const subscription_hi = (() => {
  // 定期課金　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#101426");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#6c3a0a");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GOLD = makeRamp([hex("#6e360a"), hex("#b26212"), hex("#e4981e"), hex("#ffca3a"), hex("#ffe67a"), hex("#fff8c8")], 16);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rot = p * Math.PI;
    const sheen = -42 + p * 98;
    const cx = 79, cy = 79;
    occ.fill(0); colBuf.fill(0); partBuf.fill(0); data.fill(0);

    // 1. Two thick clockwise blue encircling arrows
    const rOut = 61.6, rIn = 46.2, midR = (rOut + rIn) * 0.5;
    for (let s = 0; s < 2; s++) {
      const startA = rot + s * Math.PI - 2.35, arcLen = 2.05, steps = 110;
      for (let i = 0; i <= steps; i++) {
        const a = startA + (i / steps) * arcLen;
        const px = cx + Math.cos(a) * midR, py = cy + Math.sin(a) * midR;
        for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
          const r = Math.hypot(dx, dy);
          if (r > 7.8) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          let v = 0.52 - (dx * 0.25 + dy * 0.55) / 7.8 * 0.45 + (i > steps * 0.72 ? 0.22 : 0);
          const idx = iy * S + ix; occ[idx] = 1; partBuf[idx] = 1; colBuf[idx] = BLUE[clamp(Math.floor(v * 15), 0, 15)];
        }
      }
      const endA = startA + arcLen;
      const bx = cx + Math.cos(endA) * midR, by = cy + Math.sin(endA) * midR;
      const tx = -Math.sin(endA), ty = Math.cos(endA), nx = Math.cos(endA), ny = Math.sin(endA);
      for (let dy = -22; dy <= 22; dy++) for (let dx = -22; dx <= 22; dx++) {
        const along = dx * tx + dy * ty, perp = dx * nx + dy * ny;
        if (along < -2 || along > 20) continue;
        const hw = (1 - Math.max(0, along) / 20) * 16;
        if (Math.abs(perp) <= hw) {
          const ix = Math.round(bx + dx), iy = Math.round(by + dy);
          if (ix >= 5 && ix < S - 5 && iy >= 5 && iy < S - 5) {
            const idx = iy * S + ix; occ[idx] = 1; partBuf[idx] = 1;
            colBuf[idx] = BLUE[clamp(Math.floor((0.68 + (perp / 16) * 0.26) * 15), 0, 15)];
          }
        }
      }
    }

    // 2. Central sculpted golden coin (NO currency symbol) with sliding white sheen
    const coinR = 32.5;
    for (let y = 45; y <= 113; y++) for (let x = 45; x <= 113; x++) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (d > coinR) continue;
      const i = y * S + x; occ[i] = 1; partBuf[i] = 2;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      let col;
      if (d > coinR - 5.4) {
        const v = clamp(0.60 - (dx + dy) / 56 + dither, 0, 1);
        col = GOLD[clamp(Math.floor(v * 15), 0, 15)];
      } else if (d > coinR - 7.6) {
        col = OUT_G;
      } else {
        const dia = Math.abs(dx) + Math.abs(dy);
        let v = 0.62 - (dx + dy) / 80 + dither;
        if (dia < 13.5 && dia > 7.6) v += dx + dy < 0 ? 0.30 : -0.32;
        col = GOLD[clamp(Math.floor(v * 15), 0, 15)];
      }
      const sDist = Math.abs((dx + dy * 0.7) - sheen);
      if (d < coinR - 2.2) {
        if (sDist < 5.0) col = WHITE;
        else if (sDist < 9.5 && col !== OUT_G) col = mixCol(col, WHITE, 0.45);
      }
      colBuf[i] = col;
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      let n = 0;
      if (occ[i - 1]) n = i - 1;
      else if (occ[i + 1]) n = i + 1;
      else if (occ[i - S]) n = i - S;
      else if (occ[i + S]) n = i + S;
      if (!n) continue;
      data[i] = y > 108 ? OUT_D : (partBuf[n] === 2 ? OUT_G : OUT_B);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return subscription_hi;
},
function(){
const invoicebill_hi = (() => {
  // 請求書発行　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0e162a");
  const OUT_M = hex("#3a4e7c");
  const PAPER = makeRamp([hex("#7a8eb4"), hex("#a8b9d8"), hex("#d0dcef"), hex("#eef4fc"), hex("#ffffff")], 10);
  const GOLD = makeRamp([hex("#7a3a08"), hex("#be6c10"), hex("#eeaa20"), hex("#ffda4a"), hex("#fff2a2")], 12);
  const BLUE = makeRamp([hex("#123694"), hex("#226cd6"), hex("#54b4ff"), hex("#b8e6ff")], 8);
  const GREEN = makeRamp([hex("#0d5c32"), hex("#22b862"), hex("#6cf298"), hex("#e4ffea")], 8);

  const occ = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const x0 = 33, y0 = 19, x1 = 125, y1 = 139;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (rrSDF(x, y, x0, y0, x1, y1, 12) > 0) continue;
    const i = y * S + x; occ[i] = 1;
    const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
    let v = 0.84 - ((y - y0) / (y1 - y0)) * 0.28 + dither;
    if (y <= y0 + 4) v = 1.0;
    if (y >= y1 - 8) v -= 0.36;
    else if (x >= x1 - 5) v -= 0.14;
    baseCol[i] = PAPER[clamp(Math.floor(v * 9), 0, 9)];
  }
  // Gold circular seal near top-center (NO currency symbol)
  for (let dy = -16; dy <= 16; dy++) for (let dx = -16; dx <= 16; dx++) {
    const d = Math.hypot(dx, dy);
    if (d > 15.8) continue;
    let v = clamp(0.66 - (dx + dy) / 28, 0, 1);
    if (d > 9.8 && d <= 12.2) v = 0.18;
    baseCol[(46 + dy) * S + (79 + dx)] = GOLD[clamp(Math.floor(v * 11), 0, 11)];
  }
  const outlineBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { outlineBuf[i] = baseCol[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outlineBuf[i] = y > 115 ? OUT_D : OUT_M;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 30) % N) / N;
    data.set(outlineBuf);

    // Three blue horizontal bars extending sequentially
    const barDefs = [
      { y: 73, fullW: 63, s: 0.04, e: 0.24 },
      { y: 92, fullW: 52, s: 0.22, e: 0.42 },
      { y: 111, fullW: 38, s: 0.40, e: 0.58 }
    ];
    for (const b of barDefs) {
      const frac = (p >= b.e && p < 0.88) ? 1.0 : (p >= b.s && p < b.e ? (p - b.s) / (b.e - b.s) : 0.08);
      const bx0 = 47, bx1 = bx0 + Math.max(8, Math.round(b.fullW * frac));
      for (let y = b.y; y <= b.y + 8; y++) for (let x = bx0; x <= bx1; x++) {
        if (rrSDF(x, y, bx0, b.y, bx1, b.y + 8, 3.5) <= 0) {
          data[y * S + x] = BLUE[y <= b.y + 2 ? 6 : (y >= b.y + 6 ? 1 : 4)];
        }
      }
    }

    // Lower-right green circular stamp dot pops brightly once 3rd bar completes
    const stampPop = p >= 0.58 && p < 0.88;
    const stampPeak = (p >= 0.58 && p < 0.72) ? Math.sin(((p - 0.58) / 0.14) * Math.PI) : 0;
    const sr = stampPop ? (10.8 + stampPeak * 2.5) : 7.5;
    for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > sr) continue;
      const i = (117 + dy) * S + (107 + dx);
      if (!stampPop) data[i] = PAPER[2];
      else data[i] = d < 4.5 ? WHITE : GREEN[clamp(Math.floor((0.76 - dy / sr * 0.48) * 7), 0, 7)];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return invoicebill_hi;
},
function(){
const planupgrade_hi = (() => {
  // プラン上位変更　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0e142a");
  const OUT_B = hex("#183c82");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff")], 16);
  const GOLD = makeRamp([hex("#7a3a08"), hex("#be6c10"), hex("#eeaa20"), hex("#ffda4a"), hex("#fff2a2"), hex("#ffffff")], 16);
  const CYAN = makeRamp([hex("#1482c8"), hex("#68dcff"), hex("#dcf8ff"), hex("#ffffff")], 8);

  const occ = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const x0 = 21, y0 = 24, x1 = 136, y1 = 134;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (rrSDF(x, y, x0, y0, x1, y1, 23) > 0) continue;
    const i = y * S + x; occ[i] = 1;
    const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
    let v = 0.56 - ((y - y0) / (y1 - y0)) * 0.36 + dither;
    if (y <= y0 + 6) v += 0.28;
    if (y >= y1 - 10) v -= 0.28;
    else if (y >= y1 - 13) v += 0.16;
    baseCol[i] = BLUE[clamp(Math.floor(v * 15), 0, 15)];
  }
  const outlineBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { outlineBuf[i] = baseCol[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outlineBuf[i] = y > 106 ? OUT_D : OUT_B;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    data.set(outlineBuf);

    const rise = Math.round((0.5 + 0.5 * Math.sin(u + 0.8)) * 9.0);
    const flash = Math.pow(Math.max(0, Math.sin(u + 0.8)), 3);
    const cx = 68, baseY = 104 - rise;

    // 1. Golden 3-peak crown with dark rim behind it
    const cMask = new Uint8Array(S * S);
    for (let dy = -40; dy <= 0; dy++) for (let dx = -28; dx <= 28; dx++) {
      let inside = false;
      if (dy >= -12) inside = Math.abs(dx) <= 26;
      else {
        const ad = Math.abs(dx);
        if (dy >= -40 && ad <= (1 - (dy + 12) / -28) * 12.2) inside = true;
        if (dy >= -33 && Math.abs(ad - 21) <= (1 - (dy + 12) / -21) * 8.0) inside = true;
      }
      if (inside) cMask[(baseY + dy) * S + (cx + dx)] = 1;
    }
    for (let y = baseY - 42; y <= baseY + 2; y++) for (let x = cx - 30; x <= cx + 30; x++) {
      const i = y * S + x;
      if (!cMask[i]) continue;
      for (const off of [-1, 1, -S, S]) if (!cMask[i + off]) data[i + off] = OUT_D;
      const dx = x - cx, dy = y - baseY;
      let v = 0.68 - (dx / 28) * 0.24 - (dy >= -5 ? 0.34 : 0) + flash * 0.32;
      if (dy >= -12 && dy <= -5 && Math.abs(dx) % 12 <= 2) v = 0.96;
      data[i] = (flash > 0.5 && dy < -8 && dx < 8) ? WHITE : GOLD[clamp(Math.floor(v * 15), 0, 15)];
    }
    for (const [px, py] of [[cx, baseY - 42], [cx - 21, baseY - 35], [cx + 21, baseY - 35]]) {
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.6) data[(py + dy) * S + (px + dx)] = d > 3.2 ? OUT_D : WHITE;
      }
    }

    // 2. Bouncing cyan-white upward arrow on right side
    const aBounce = Math.round((0.5 + 0.5 * Math.sin(u + 0.3)) * 8.2);
    const ax = 113, ay = 82 - aBounce;
    const aMask = new Uint8Array(S * S);
    for (let d = 0; d <= 12; d++) for (let dx = -d; dx <= d; dx++) aMask[(ay - 21 + d) * S + (ax + dx)] = 1;
    for (let y = ay - 9; y <= ay + 19; y++) for (let dx = -5; dx <= 5; dx++) aMask[y * S + (ax + dx)] = 1;
    for (let y = ay - 23; y <= ay + 21; y++) for (let x = ax - 14; x <= ax + 14; x++) {
      const i = y * S + x;
      if (!aMask[i]) continue;
      for (const off of [-1, 1, -S, S]) if (!aMask[i + off]) data[i + off] = OUT_D;
      data[i] = x < ax ? WHITE : CYAN[x > ax + 3 ? 1 : 4];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return planupgrade_hi;
},
function(){
const freetrial_hi = (() => {
  // 無料お試し　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c2216");
  const OUT_G = hex("#104a2c");
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#aefac2")], 16);
  const CYAN = makeRamp([hex("#126ab8"), hex("#3cc2ff"), hex("#c2f4ff"), hex("#ffffff")], 10);
  const SILVER = makeRamp([hex("#6a7a96"), hex("#c6d4e6"), hex("#ffffff")], 6);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const swayX = Math.round(Math.sin(u) * 5.2);
    const starFlash = Math.pow(Math.max(0, Math.sin(u + 0.7)), 3);
    occ.fill(0); colBuf.fill(0); data.fill(0);

    const x0 = 21 + swayX, y0 = 42, x1 = 136 + swayX, y1 = 115;

    // 1. Horizontal green rounded tag with pointed collar tip & string eyelet
    for (let y = y0; y <= y1; y++) for (let x = x0 - 9; x <= x1; x++) {
      const dyMid = Math.abs(y - 78.5);
      if (x < x0 + 16 && (x - (x0 - 9)) < dyMid * 0.72) continue;
      if (x < x0 && dyMid > 26) continue;
      if (rrSDF(x, y, x0 - 9, y0, x1, y1, 14) > 0) continue;
      const i = y * S + x; occ[i] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      let v = 0.56 - ((y - y0) / 73) * 0.34 + dither;
      if (y <= y0 + 6) v += 0.28;
      if (y >= y1 - 8) v -= 0.28;
      colBuf[i] = GREEN[clamp(Math.floor(v * 15), 0, 15)];
    }
    const hx = x0 + 10, hy = 78.5;
    for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) {
      const d = Math.hypot(dx, dy);
      const ix = hx + dx, iy = Math.round(hy + dy), i = iy * S + ix;
      if (d <= 9.6 && d > 5.0) { occ[i] = 1; colBuf[i] = SILVER[clamp(Math.floor((0.68 - (dx + dy) / 14) * 5), 0, 5)]; }
      else if (d <= 5.0) { occ[i] = 0; colBuf[i] = 0; }
    }

    // 2. White twinkling 4-point star
    const sx = 66 + swayX, sy = 78.5, sR = 17.8 + starFlash * 4.5;
    const sMask = new Uint8Array(S * S);
    for (let dy = -24; dy <= 24; dy++) for (let dx = -24; dx <= 24; dx++) {
      const d = Math.pow(Math.abs(dx) / sR, 0.56) + Math.pow(Math.abs(dy) / (sR + 1.8), 0.56);
      if (d <= 1.0) sMask[Math.round(sy + dy) * S + (sx + dx)] = 1;
    }
    for (let y = 52; y <= 106; y++) for (let x = sx - 26; x <= sx + 26; x++) {
      const i = y * S + x;
      if (!sMask[i]) continue;
      for (const off of [-1, 1, -S, S, -2, 2]) if (!sMask[i + off]) colBuf[i + off] = OUT_D;
      colBuf[i] = (x - sx > 2 && y - sy > 2 && starFlash < 0.4) ? hex("#bfd0ea") : WHITE;
    }

    // 3. Cute sky-cyan hourglass right beside star
    const gx = 108 + swayX, gy = 78;
    const hgMask = new Uint8Array(S * S);
    for (let dy = -21; dy <= -17; dy++) for (let dx = -14; dx <= 14; dx++) hgMask[(gy + dy) * S + (gx + dx)] = 1;
    for (let dy = 17; dy <= 21; dy++) for (let dx = -14; dx <= 14; dx++) hgMask[(gy + dy) * S + (gx + dx)] = 1;
    for (let dy = -16; dy <= 16; dy++) {
      const hw = Math.max(2.5, Math.abs(dy) * 0.72);
      for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) hgMask[(gy + dy) * S + (gx + dx)] = 1;
    }
    for (let y = gy - 23; y <= gy + 23; y++) for (let x = gx - 16; x <= gx + 16; x++) {
      const i = y * S + x;
      if (!hgMask[i]) continue;
      for (const off of [-1, 1, -S, S, -2, 2]) if (!hgMask[i + off]) colBuf[i + off] = OUT_D;
      const dy = y - gy, dx = x - gx;
      let col = CYAN[5];
      if (Math.abs(dy) >= 17) col = dy < 0 ? CYAN[7] : CYAN[2];
      else if (Math.abs(dy) <= 2) col = WHITE;
      else if (dy > 5 || (dy < -5 && dy > -12)) col = CYAN[7];
      else if (Math.abs(dx) > Math.abs(dy) * 0.55) col = CYAN[1];
      colBuf[i] = col;
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > 96 ? OUT_D : OUT_G;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return freetrial_hi;
},
function(){
const teamworkspace_hi = (() => {
  // チーム空間　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0b0f20");
  const OUT_L = hex("#3a4c84");
  const CASING = makeRamp([hex("#141a34"), hex("#222c56"), hex("#3a4a82"), hex("#6f85c4")], 10);
  const SCREEN = makeRamp([hex("#090e20"), hex("#101730"), hex("#182448")], 6);
  const BLUE = makeRamp([hex("#143c9c"), hex("#2a86ee"), hex("#78d4ff")], 10);
  const GREEN = makeRamp([hex("#0d5832"), hex("#24b862"), hex("#7ef8a2")], 10);
  const ORANGE = makeRamp([hex("#9c3e10"), hex("#ee7e1c"), hex("#ffd06c")], 10);

  const occ = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  for (let y = 33; y <= 125; y++) for (let x = 12; x <= 146; x++) {
    if (rrSDF(x, y, 12, 33, 146, 125, 18) > 0) continue;
    const i = y * S + x; occ[i] = 1;
    let v = 0.48 - ((y - 33) / 92) * 0.30;
    if (y <= 38) v = 0.86;
    if (y >= 117) v = 0.12;
    baseCol[i] = CASING[clamp(Math.floor(v * 9), 0, 9)];
    if (rrSDF(x, y, 24, 45, 134, 111, 11) <= 0) {
      baseCol[i] = SCREEN[clamp(Math.floor((0.35 + ((y - 45) / 66) * 0.45) * 5), 0, 5)];
    }
  }
  const outlineBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { outlineBuf[i] = baseCol[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outlineBuf[i] = y > 106 ? OUT_D : OUT_L;
  }

  function drawPerson(cx, baseY, headR, shW, ramp, glow) {
    const icx = Math.round(cx), ibaseY = Math.round(baseY);
    const iheadR = Math.ceil(headR), ishW = Math.round(shW);
    const headY = ibaseY - 38 - (headR > 12 ? 4 : 0);
    const mask = new Uint8Array(S * S);
    for (let dy = -iheadR; dy <= iheadR; dy++) for (let dx = -iheadR; dx <= iheadR; dx++) {
      if (Math.hypot(dx, dy) <= headR) mask[(headY + dy) * S + (icx + dx)] = 1;
    }
    for (let dy = -24; dy <= 0; dy++) for (let dx = -ishW; dx <= ishW; dx++) {
      if (Math.hypot(dx / shW, (dy + 1) / 24.5) <= 1.0) mask[(ibaseY + dy) * S + (icx + dx)] = 1;
    }
    const yStart = headY - iheadR - 2, yEnd = ibaseY + 2;
    const xStart = icx - ishW - 2, xEnd = icx + ishW + 2;
    for (let y = yStart; y <= yEnd; y++) for (let x = xStart; x <= xEnd; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      for (const off of [-1, 1, -S, S, -2, 2]) if (!mask[i + off]) data[i + off] = OUT_D;
      const inHead = y <= headY + iheadR + 1;
      const v = inHead
        ? 0.58 - ((x - icx) * 0.36 + (y - headY) * 0.56) / headR * 0.44
        : 0.54 - ((x - icx) / shW) * 0.36 - (y - (ibaseY - 24)) / 26 * 0.14;
      const onRim = !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * S] || !mask[i + 2 * S];
      if (onRim && glow > 0.25) data[i] = glow > 0.65 ? WHITE : ramp[9];
      else data[i] = ramp[clamp(Math.floor(v * 9), 0, 9)];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    data.set(outlineBuf);

    // Shift slightly so frame 0 shows center member brightly glowing with crisp rim!
    const q = (p + 0.18) % 1;
    const centerGlow = q < 0.46 ? Math.sin((q / 0.46) * Math.PI) : 0;
    const sideGlow = (q >= 0.26 && q < 0.78) ? Math.sin(((q - 0.26) / 0.52) * Math.PI) : 0;

    drawPerson(45, 104, 11.8, 16, BLUE, sideGlow);
    drawPerson(114, 104, 11.8, 16, ORANGE, sideGlow);
    drawPerson(80, 108, 13.6, 21, GREEN, centerGlow);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teamworkspace_hi;
},
function(){
const auditlog_hi = (() => {
  // 操作履歴確認　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0e162a");
  const OUT_M = hex("#3a4e7c");
  const PAPER = makeRamp([hex("#7a8eb4"), hex("#a8b9d8"), hex("#d0dcef"), hex("#eef4fc"), hex("#ffffff")], 10);
  const BLUE = makeRamp([hex("#1646a8"), hex("#3294f2"), hex("#80d0ff")], 6);
  const GREEN = makeRamp([hex("#0d5c32"), hex("#2ad670"), hex("#a8ffc2")], 6);
  const CYAN = makeRamp([hex("#1260a6"), hex("#46c8ff"), hex("#d4f8ff")], 8);
  const WOOD = makeRamp([hex("#6e380e"), hex("#ba7024"), hex("#eba656")], 6);

  const occ = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  for (let y = 21; y <= 134; y++) for (let x = 24; x <= 113; x++) {
    if (rrSDF(x, y, 24, 21, 113, 134, 12) > 0) continue;
    const i = y * S + x; occ[i] = 1;
    let v = 0.84 - ((y - 21) / 113) * 0.28 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
    if (y <= 25) v = 1.0;
    if (y >= 126) v -= 0.36;
    baseCol[i] = PAPER[clamp(Math.floor(v * 9), 0, 9)];
  }

  const colBuf = new Uint32Array(S * S);
  const occBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    const scanY = p < 0.72 ? (42 + (p / 0.72) * 75) : (117 - ((p - 0.72) / 0.28) * 75);
    occBuf.set(occ); colBuf.set(baseCol); data.fill(0);

    // 4 blue horizontal bars turning green once scanned
    const barYs = [42, 66, 89, 113], barWs = [59, 52, 61, 47];
    for (let i = 0; i < 4; i++) {
      const by = barYs[i], scanned = (p < 0.85) && (by <= scanY + 5);
      const ramp = scanned ? GREEN : BLUE;
      for (let y = by; y <= by + 9; y++) for (let x = 38; x <= 38 + barWs[i]; x++) {
        if (rrSDF(x, y, 38, by, 38 + barWs[i], by + 9, 3.5) <= 0) {
          colBuf[y * S + x] = ramp[y <= by + 3 ? 4 : (y >= by + 7 ? 0 : 2)];
        }
      }
    }

    // Gliding cyan magnifying glass & bronze-wood handle
    const lx = 101, ly = Math.round(scanY);
    const magMask = new Uint8Array(S * S);
    const magCol = new Uint32Array(S * S);
    for (let d = 21; d <= 42; d++) {
      const hx = lx + d * 0.78, hy = ly + d * 0.78;
      if (hx >= 142 || hy >= 144) continue;
      for (let oy = -5; oy <= 5; oy++) for (let ox = -5; ox <= 5; ox++) {
        if (Math.hypot(ox, oy) <= 4.9) {
          const idx = Math.round(hy + oy) * S + Math.round(hx + ox);
          magMask[idx] = 1; magCol[idx] = WOOD[oy < -1 ? 5 : (oy > 2 ? 0 : 2)];
        }
      }
    }
    for (let dy = -24; dy <= 24; dy++) for (let dx = -24; dx <= 24; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 24.0) continue;
      const idx = (ly + dy) * S + (lx + dx);
      if (d >= 16.5) {
        magMask[idx] = 1;
        magCol[idx] = CYAN[clamp(Math.floor((0.68 - (dx + dy) / 38) * 7), 0, 7)];
      } else if (d < 16.0 && ((dx + dy >= -10 && dx + dy <= -5) || (dx + dy >= 2 && dx + dy <= 4))) {
        magMask[idx] = 2; magCol[idx] = mixCol(CYAN[7], WHITE, 0.5);
      }
    }
    for (let y = 12; y <= 148; y++) for (let x = 68; x <= 148; x++) {
      const i = y * S + x;
      if (!magMask[i]) continue;
      if (magMask[i] === 1) {
        for (const off of [-1, 1, -S, S, -2, 2]) if (!magMask[i + off] && occBuf[i + off]) colBuf[i + off] = OUT_D;
      }
      occBuf[i] = 1; colBuf[i] = magCol[i];
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occBuf[i]) { data[i] = colBuf[i]; continue; }
      if (occBuf[i - 1] || occBuf[i + 1] || occBuf[i - S] || occBuf[i + S]) data[i] = y > 118 ? OUT_D : OUT_M;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return auditlog_hi;
},
function(){
const shieldalert_hi = (() => {
  // 不正検知警告　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.14) return 36.5 + v * 47;
    if (v < 0.50) return 42.8;
    return 42.8 * Math.pow(Math.max(0, 1 - (v - 0.50) / 0.50), 0.72);
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const DIM_W = hex("#d8bcc0");
  const OUT_D = hex("#2e0c14");
  const OUT_L = hex("#8a1e2c");
  const RED = makeRamp([hex("#580e1c"), hex("#9e1828"), hex("#d82a3a"), hex("#fa585a"), hex("#ffa6a0")], 16);
  const RING = hex("#f0444a");

  const cx = 79, topY = 28, shH = 104;
  const shOcc = new Uint8Array(S * S);
  const shCol = new Uint32Array(S * S);
  for (let y = topY; y <= topY + shH; y++) {
    const v = (y - topY) / shH, hw = shieldHW(v);
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
      const dx = x - cx, i = y * S + x; shOcc[i] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      let rv = 0.56 - (dx / hw) * 0.28 - v * 0.24 + dither;
      if (Math.abs(dx) > hw - 7.5 || v < 0.09) rv += dx < 0 ? 0.24 : -0.26;
      if (Math.abs(Math.abs(dx) - (hw - 9.5)) < 2.0 && v > 0.10 && v < 0.85) rv = dx < 0 ? 0.94 : 0.16;
      shCol[i] = RED[clamp(Math.floor(rv * 15), 0, 15)];
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 12) % N) / N;
    occ.fill(0); colBuf.fill(0); data.fill(0);

    // 1. Expanding red alert wave ring outside shield
    if (p < 0.58) {
      const rp = p / 0.58, scale = 1.06 + rp * 0.26;
      for (let y = 10; y <= 149; y++) for (let x = 10; x <= 149; x++) {
        const sy = (y - 80) / scale + 80, v = (sy - topY) / shH;
        if (v < 0 || v > 1) continue;
        const hw = shieldHW(v) * scale, dx = Math.abs(x - cx);
        if ((Math.abs(dx - hw) < 3.6 && v >= 0.02 && v <= 0.98) || (v < 0.045 && dx <= hw)) {
          const i = y * S + x; occ[i] = 1; colBuf[i] = RING;
        }
      }
    }

    // 2. Sculpted red heraldic crest shield
    for (let i = 0; i < S * S; i++) {
      if (shOcc[i]) { occ[i] = 1; colBuf[i] = shCol[i]; }
    }

    // 3. Bold white exclamation mark blinking twice sharply
    const blinkDim = (t >= 6 && t <= 9) || (t >= 18 && t <= 21);
    const exCol = blinkDim ? DIM_W : WHITE;
    for (let y = 46; y <= 88; y++) {
      const hw = y < 54 ? 8.2 : (y > 80 ? 5.0 : 7.0);
      for (let x = Math.ceil(cx - hw - 3); x <= Math.floor(cx + hw + 3); x++) {
        colBuf[y * S + x] = Math.abs(x - cx) <= hw ? exCol : OUT_D;
      }
    }
    for (let x = Math.ceil(cx - 8.5); x <= Math.floor(cx + 8.5); x++) {
      colBuf[44 * S + x] = OUT_D; colBuf[45 * S + x] = OUT_D;
      if (Math.abs(x - cx) <= 6) { colBuf[89 * S + x] = OUT_D; colBuf[90 * S + x] = OUT_D; }
    }
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 9.0) colBuf[(104 + dy) * S + (cx + dx)] = d > 6.6 ? OUT_D : exCol;
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > 98 ? OUT_D : OUT_L;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shieldalert_hi;
},
function(){
const kpigrowth_hi = (() => {
  // KPI上昇グラフ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c162a");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff")], 14);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#d8ffe0")], 14);
  const TICK = hex("#96b2d8");

  const pts = [[42, 111], [71, 82], [92, 96], [122, 47]];
  const axisOcc = new Uint8Array(S * S);
  const axisCol = new Uint32Array(S * S);
  for (const gy of [56, 89]) for (let y = gy; y <= gy + 4; y++) for (let x = 35; x <= 41; x++) {
    axisOcc[y * S + x] = 1; axisCol[y * S + x] = y <= gy + 1 ? TICK : BLUE[4];
  }
  for (let y = 24; y <= 134; y++) for (let x = 21; x <= 33; x++) {
    axisOcc[y * S + x] = 1; axisCol[y * S + x] = BLUE[clamp(Math.floor((0.76 - ((x - 21) / 12) * 0.62) * 13), 0, 13)];
  }
  for (let y = 122; y <= 134; y++) for (let x = 21; x <= 136; x++) {
    axisOcc[y * S + x] = 1; axisCol[y * S + x] = BLUE[clamp(Math.floor((0.76 - ((y - 122) / 12) * 0.62) * 13), 0, 13)];
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function stampSeg(ax, ay, bx, by, frac) {
    const steps = 80, maxI = Math.floor(steps * Math.min(1, frac));
    for (let i = 0; i <= maxI; i++) {
      const u = i / steps, px = ax + (bx - ax) * u, py = ay + (by - ay) * u;
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        if (Math.hypot(dx, dy) > 6.5) continue;
        const idx = Math.round(py + dy) * S + Math.round(px + dx);
        occ[idx] = 1; partBuf[idx] = 2;
        colBuf[idx] = GREEN[clamp(Math.floor((0.56 - (dy / 6.5) * 0.44) * 13), 0, 13)];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 26) % N) / N;
    occ.set(axisOcc); colBuf.set(axisCol); partBuf.fill(0); data.fill(0);

    const drawProg = p < 0.50 ? (p / 0.50) : 1.0;
    const tipBounce = (p >= 0.48 && p < 0.80) ? Math.sin(((p - 0.48) / 0.32) * Math.PI) : 0;

    for (let i = 0; i < 3; i++) {
      const s0 = i / 3, s1 = (i + 1) / 3;
      if (drawProg > s0) {
        const shiftEndY = i === 2 ? Math.round(-tipBounce * 7.0) : 0;
        stampSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1] + shiftEndY, Math.min(1, (drawProg - s0) / (s1 - s0)));
      }
    }
    if (drawProg > 0.88) {
      const tx = 122, ty = 47 - Math.round(tipBounce * 8.2);
      for (let dy = -5; dy <= 23; dy++) for (let dx = -23; dx <= 9; dx++) {
        const topBar = dy >= -5 && dy <= 5 && dx >= -21 && dx <= 7;
        const rightBar = dx >= -2 && dx <= 7 && dy >= -5 && dy <= 21;
        if (!topBar && !rightBar) continue;
        if (dx > 0 && dy > 5 && topBar && !rightBar) continue;
        const idx = (ty + dy) * S + (tx + dx);
        occ[idx] = 1; partBuf[idx] = 2;
        colBuf[idx] = tipBounce > 0.45 && dy < 2 ? WHITE : GREEN[clamp(Math.floor((0.68 - dy / 22) * 13), 0, 13)];
      }
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      let n = 0;
      if (occ[i - 1]) n = i - 1;
      else if (occ[i + 1]) n = i + 1;
      else if (occ[i - S]) n = i - S;
      else if (occ[i + S]) n = i + S;
      if (!n) continue;
      data[i] = partBuf[n] === 2 ? OUT_G : (y > 120 ? OUT_D : OUT_B);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kpigrowth_hi;
},
function(){
const donutchart_hi = (() => {
  // ドーナツグラフ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const OUT_D = hex("#0e1426");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#b8e6ff")], 14);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#b8ffd0")], 14);
  const ORANGE = makeRamp([hex("#7a2808"), hex("#c65010"), hex("#f28220"), hex("#ffbc48"), hex("#ffe698")], 14);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rot = p * Math.PI * 2;
    const orangePop = (0.5 + 0.5 * Math.sin(p * Math.PI * 2 + 1.0)) * 9.8;
    const cx = 79, cy = 79, rOut = 50.8, rIn = 24.0;
    occ.fill(0); colBuf.fill(0); data.fill(0);

    const slices = [
      { a0: -0.9, a1: 0.68, ramp: ORANGE, pop: orangePop },
      { a0: 0.68, a1: 2.75, ramp: GREEN, pop: 0 },
      { a0: 2.75, a1: Math.PI * 2 - 0.9, ramp: BLUE, pop: 0 }
    ];

    for (const sl of slices) {
      const midA = (sl.a0 + sl.a1) * 0.5 + rot;
      const sx = cx + Math.cos(midA) * sl.pop, sy = cy + Math.sin(midA) * sl.pop;
      const sA0 = sl.a0 + rot, span = sl.a1 - sl.a0;
      for (let y = 14; y <= 145; y++) for (let x = 14; x <= 145; x++) {
        const dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy);
        if (d < rIn || d > rOut) continue;
        let rel = ((Math.atan2(dy, dx) - sA0) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        if (rel > span) continue;
        const i = y * S + x; occ[i] = 1;
        if (rel < 0.048 || rel > span - 0.048) { colBuf[i] = OUT_D; continue; }
        const tube = (d - (rOut + rIn) * 0.5) / ((rOut - rIn) * 0.5);
        const lit = clamp(0.50 - (dx * 0.36 + dy * 0.58) / rOut * 0.45 + (1 - tube * tube) * 0.22 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04, 0, 1);
        colBuf[i] = sl.ramp[clamp(Math.floor(lit * 13), 0, 13)];
      }
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = OUT_D;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return donutchart_hi;
},
function(){
const funnelchart_hi = (() => {
  // ファネル分析　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c162a");
  const OUT_B = hex("#183c82");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#b8e6ff")], 14);
  const CYAN = makeRamp([hex("#105ea8"), hex("#22a6ee"), hex("#68dcff"), hex("#ccf8ff")], 14);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#d8ffe0")], 14);

  const tiers = [
    { y0: 28, y1: 56, hw0: 59, hw1: 42.5, ramp: BLUE },
    { y0: 63, y1: 91, hw0: 41.2, hw1: 26.4, ramp: CYAN },
    { y0: 98, y1: 129, hw0: 25.0, hw1: 14.6, ramp: GREEN }
  ];

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const cx = 79;
    occ.fill(0); colBuf.fill(0); data.fill(0);

    const drops = [0, 0.33, 0.66].map(off => (p + off) % 1);
    let bottomFlash = 0;
    for (const dp of drops) {
      if (dp >= 0.72 && dp <= 0.94) bottomFlash = Math.max(bottomFlash, Math.sin(((dp - 0.72) / 0.22) * Math.PI));
    }

    for (let ti = 0; ti < 3; ti++) {
      const tr = tiers[ti], litBot = ti === 2 ? bottomFlash : 0;
      for (let y = tr.y0; y <= tr.y1; y++) {
        const frac = (y - tr.y0) / (tr.y1 - tr.y0);
        const hw = tr.hw0 + (tr.hw1 - tr.hw0) * frac;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const nx = (x - cx) / hw, i = y * S + x; occ[i] = 1;
          let v = 0.56 - nx * 0.40 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
          if (y <= tr.y0 + 4) v += 0.22;
          else if (y >= tr.y1 - 4) v -= 0.22;
          if (litBot > 0.3) v += litBot * 0.44;
          colBuf[i] = litBot > 0.65 && Math.abs(nx) < 0.6 ? WHITE : tr.ramp[clamp(Math.floor(v * 13), 0, 13)];
        }
      }
    }

    // Three falling luminous white drops
    for (let i = 0; i < drops.length; i++) {
      const dp = drops[i];
      const py = Math.round(18 + dp * 120);
      const dxOff = i === 1 ? -9.5 * Math.max(0, 1 - dp * 2.2) : (i === 2 ? 9.5 * Math.max(0, 1 - dp * 2.2) : 0);
      const px = Math.round(cx + dxOff), r = dp < 0.4 ? 6.6 : 5.4;
      for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const xx = px + dx, yy = py + dy;
        if (yy >= 10 && yy <= 146) {
          const idx = yy * S + xx; occ[idx] = 1; colBuf[idx] = d < r * 0.58 ? WHITE : CYAN[10];
        }
      }
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > 95 ? OUT_D : OUT_B;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return funnelchart_hi;
}
]);
