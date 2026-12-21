window.pixelBatch("2341-mono",[
function(){
const subscription_mono = (() => {
  // 定期課金　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);
  const arrowDist = new Float32Array(S * S);
  const arrowFrac = new Float32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rot = p * Math.PI;
    const sheen = -41 + p * 96;
    mask.fill(0);
    arrowDist.fill(99);

    const cx = 77.0, cy = 77.0;
    const midR = 52.6;

    // 1. Two thick clockwise encircling blue arrows (SDF)
    for (let s = 0; s < 2; s++) {
      const startA = rot + s * Math.PI - 2.35;
      const arcLen = 2.05;
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = startA + u * arcLen;
        const px = cx + Math.cos(a) * midR;
        const py = cy + Math.sin(a) * midR;
        for (let dy = -10; dy <= 10; dy++) {
          const iy = Math.round(py + dy);
          if (iy < 6 || iy >= S - 6) continue;
          const row = iy * S;
          for (let dx = -10; dx <= 10; dx++) {
            const ix = Math.round(px + dx);
            if (ix < 6 || ix >= S - 6) continue;
            const d = Math.hypot(ix - px, iy - py) - 7.6;
            if (d < arrowDist[row + ix]) { arrowDist[row + ix] = d; arrowFrac[row + ix] = u; }
          }
        }
      }
      // Arrowhead
      const endA = startA + arcLen;
      const bx = cx + Math.cos(endA) * midR;
      const by = cy + Math.sin(endA) * midR;
      const tx = -Math.sin(endA), ty = Math.cos(endA);
      const nx = Math.cos(endA), ny = Math.sin(endA);
      for (let dy = -22; dy <= 22; dy++) {
        const iy = Math.round(by + dy);
        if (iy < 6 || iy >= S - 6) continue;
        const row = iy * S;
        for (let dx = -22; dx <= 22; dx++) {
          const ix = Math.round(bx + dx);
          if (ix < 6 || ix >= S - 6) continue;
          const along = (ix - bx) * tx + (iy - by) * ty;
          const perp = (ix - bx) * nx + (iy - by) * ny;
          if (along >= -2 && along <= 19.5) {
            const hw = (1 - Math.max(0, along) / 19.5) * 15.6;
            const margin = hw - Math.abs(perp);
            if (margin >= 0) {
              const eff = -Math.min(margin, along + 2, (19.5 - along) * 0.72);
              if (eff < arrowDist[row + ix]) { arrowDist[row + ix] = eff; arrowFrac[row + ix] = 1.0; }
            }
          }
        }
      }
    }

    for (let y = 8; y <= 147; y++) {
      const row = y * S;
      for (let x = 8; x <= 147; x++) {
        const d = arrowDist[row + x];
        if (d > 2.2) continue;
        if (d > -2.2) { mask[row + x] = 2; continue; }
        const lit = -((x - cx) * 0.25 + (y - cy) * 0.55) / midR;
        let density = arrowFrac[row + x] > 0.72 ? (lit > 0 ? 1.0 : 5.4) : (lit > 0.25 ? 2.2 : (lit < -0.25 ? 11.4 : 7.6));
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Central sculpted golden coin (smooth rim & diamond emblem, NO currency mark!)
    const coinR = 31.8;
    for (let y = 42; y <= 112; y++) {
      const row = y * S;
      for (let x = 42; x <= 112; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > coinR) continue;
        if (d > coinR - 2.8) { mask[row + x] = 2; continue; }
        let density;
        if (d > coinR - 6.8) {
          density = dx + dy < 0 ? 0.4 : 7.2;
        } else if (d > coinR - 9.2) {
          mask[row + x] = 2; continue;
        } else {
          const dia = Math.abs(dx) + Math.abs(dy);
          if (dia < 13.0 && dia > 7.4) density = dx + dy < 0 ? 0.0 : 8.2;
          else if (dia <= 7.4) density = 2.0;
          else density = dx + dy > 9 ? 5.2 : 1.6;
        }
        const sDist = Math.abs((dx + dy * 0.7) - sheen);
        if (sDist < 5.0 && d < coinR - 3.0) density = 0.0;
        else if (sDist < 9.5 && d < coinR - 3.0) density = Math.min(density, 1.0);
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return subscription_mono;
},
function(){
const invoicebill_mono = (() => {
  // 請求書発行　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Precompute static snowy-white invoice card & top gold circular seal
  const x0 = 32, y0 = 18, x1 = 122, y1 = 136;
  for (let y = y0; y <= y1; y++) {
    const row = y * S;
    for (let x = x0; x <= x1; x++) {
      const d = rrDist(x, y, x0, y0, x1, y1, 12);
      if (d > 0) continue;
      if (d > -3.0) { base[row + x] = 2; continue; }
      const density = y >= y1 - 8 ? 5.8 : (x >= x1 - 5 ? 2.6 : 0.0);
      base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }
  const gcx = 77, gcy = 45;
  for (let dy = -16; dy <= 16; dy++) {
    const row = (gcy + dy) * S;
    for (let dx = -16; dx <= 16; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 15.8) continue;
      if (d > 13.0) { base[row + gcx + dx] = 2; continue; }
      let density;
      if (d > 10.6) density = dx + dy < 0 ? 0.0 : 7.8;
      else if (d > 8.6) { base[row + gcx + dx] = 2; continue; }
      else density = dx + dy < -2 ? 0.0 : (dx + dy > 5 ? 5.8 : 2.0);
      base[row + gcx + dx] = bayer[(gcy + dy) & 3][(gcx + dx) & 3] < density ? 2 : 1;
    }
  }

  const barDefs = [
    { y: 71, fullW: 62, s: 0.04, e: 0.24 },
    { y: 90, fullW: 51, s: 0.22, e: 0.42 },
    { y: 108, fullW: 37, s: 0.40, e: 0.58 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 30) % N) / N;
    mask.set(base);

    // 1. Three blue horizontal bars extending cleanly left -> right sequentially
    for (const b of barDefs) {
      let frac = 0.08;
      if (p >= b.e && p < 0.88) frac = 1.0;
      else if (p >= b.s && p < b.e) frac = (p - b.s) / (b.e - b.s);
      const bw = Math.max(7, Math.round(b.fullW * frac));
      const bx0 = 46, bx1 = bx0 + bw;
      for (let y = b.y; y <= b.y + 8; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const d = rrDist(x, y, bx0, b.y, bx1, b.y + 8, 3.0);
          if (d > 0) continue;
          if (d > -1.8) { mask[row + x] = 2; continue; }
          const density = y <= b.y + 3 ? 2.2 : (y >= b.y + 6 ? 11.4 : 8.2);
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }

    // 2. Lower-right green circular stamp dot pops brightly
    const stampPop = p >= 0.58 && p < 0.88;
    const stampPeak = p >= 0.58 && p < 0.72 ? Math.sin(((p - 0.58) / 0.14) * Math.PI) : 0;
    const sr = stampPop ? 10.6 + stampPeak * 2.5 : 7.4;
    const scx = 104, scy = 113;
    for (let dy = -14; dy <= 14; dy++) {
      const row = (scy + dy) * S;
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > sr) continue;
        if (d > sr - 2.3) { mask[row + scx + dx] = 2; continue; }
        if (stampPop) {
          const density = d < 4.8 ? 0.0 : (dy > 3 ? 6.2 : 2.8);
          mask[row + scx + dx] = bayer[(scy + dy) & 3][(scx + dx) & 3] < density ? 2 : 1;
        } else {
          mask[row + scx + dx] = bayer[(scy + dy) & 3][(scx + dx) & 3] < 4.2 ? 2 : 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return invoicebill_mono;
},
function(){
const planupgrade_mono = (() => {
  // プラン上位変更　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Precompute static rounded-square blue badge
  const x0 = 21, y0 = 23, x1 = 133, y1 = 131;
  for (let y = y0; y <= y1; y++) {
    const row = y * S;
    for (let x = x0; x <= x1; x++) {
      const d = rrDist(x, y, x0, y0, x1, y1, 23);
      if (d > 0) continue;
      if (d > -3.2) { base[row + x] = 2; continue; }
      let density = 8.4;
      if (y <= y0 + 8) density = 1.6;
      if (y >= y0 + 4 && y <= y0 + 7 && x >= x0 + 21 && x <= x1 - 26) density = 0.0;
      if (x <= x0 + 6 && y < y1 - 16) density = 2.6;
      if (y >= y1 - 10) density = 13.0;
      else if (y >= y1 - 13 && x >= x0 + 18 && x <= x1 - 18) density = 2.2;
      base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.set(base);

    // 1. Golden 3-peak crown rising & gleaming bright white
    const rise = Math.round((0.5 + 0.5 * Math.sin(u + 0.8)) * 8.8);
    const flash = Math.pow(Math.max(0, Math.sin(u + 0.8)), 3);
    const cx = 66, baseY = 101 - rise;

    for (let dy = -42; dy <= 3; dy++) {
      const y = baseY + dy;
      const row = y * S;
      for (let dx = -28; dx <= 28; dx++) {
        let inC = false;
        if (dy >= -12 && dy <= 0) {
          inC = Math.abs(dx) <= 25;
        } else if (dy < -12 && dy >= -39) {
          const ad = Math.abs(dx);
          const pMid = (1 - (dy + 12) / -27) * 12.0;
          const pSide = (1 - (dy + 12) / -21) * 7.8;
          if (ad <= pMid) inC = true;
          if (dy >= -32 && Math.abs(ad - 20.5) <= pSide) inC = true;
        }
        // Check 1px expansion for bold black ink border
        let nearC = false;
        if (!inC) {
          const dyy = Math.max(-39, Math.min(0, dy));
          if (dy >= -15 && dy <= 3 && Math.abs(dx) <= 28) {
            if (Math.abs(dy + 6) <= 9) nearC = true;
          }
          if (!nearC && dy >= -42 && dy <= -10) {
            const ad = Math.abs(dx);
            const pMid = (1 - (dyy + 12) / -27) * 12.0 + 3.0;
            const pSide = (1 - (dyy + 12) / -21) * 7.8 + 3.0;
            if (dy >= -41 && ad <= pMid) nearC = true;
            if (dy >= -35 && Math.abs(ad - 20.5) <= pSide) nearC = true;
          }
        }
        if (inC) {
          let density = 1.6;
          if (flash > 0.45 && dy < -7 && dx < 9) density = 0.0;
          else if (dy >= -4 || dx > 16) density = 6.6;
          else if (dy >= -11) density = (Math.abs(dx) % 11 <= 1) ? 0.0 : 4.2;
          else if (dx < -9) density = 0.0;
          mask[row + cx + dx] = bayer[y & 3][(cx + dx) & 3] < density ? 2 : 1;
        } else if (nearC) {
          mask[row + cx + dx] = 2;
        }
      }
    }
    // Crisp pearl orbs on 3 crown peaks
    for (const [px, py] of [[cx, baseY - 41], [cx - 21, baseY - 34], [cx + 21, baseY - 34]]) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 5.0) mask[(py + dy) * S + px + dx] = d > 2.8 ? 2 : 1;
        }
      }
    }

    // 2. Bouncing upward white arrow on right side of badge
    const aBounce = Math.round((0.5 + 0.5 * Math.sin(u + 0.3)) * 8.0);
    const ax = 110, ay = 80 - aBounce;
    for (let d = 0; d <= 14; d++) {
      for (let dx = -d - 2; dx <= d + 2; dx++) {
        const edge = Math.abs(dx) >= d || d <= 1 || d >= 13;
        mask[(ay - 21 + d) * S + ax + dx] = edge ? 2 : 1;
      }
    }
    for (let y = ay - 8; y <= ay + 19; y++) {
      for (let dx = -7; dx <= 7; dx++) {
        const edge = Math.abs(dx) >= 5 || y >= ay + 17;
        mask[y * S + ax + dx] = edge ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return planupgrade_mono;
},
function(){
const freetrial_mono = (() => {
  // 無料お試し　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.fill(0);

    const swayX = Math.round(Math.sin(u) * 5.0);
    const starFlash = Math.pow(Math.max(0, Math.sin(u + 0.7)), 3);

    const x0 = 21 + swayX, y0 = 41, x1 = 133 + swayX, y1 = 113;

    // 1. Horizontal green rounded tag card with tapered left tip
    for (let y = y0; y <= y1; y++) {
      const dyMid = Math.abs(y - 77);
      const row = y * S;
      for (let x = x0 - 9; x <= x1; x++) {
        const leftCut = x < x0 + 16 && (x - (x0 - 9)) < dyMid * 0.72;
        if (leftCut) continue;
        if (x < x0 && dyMid > 25) continue;
        const d = rrDist(x, y, x0 - 9, y0, x1, y1, 14);
        if (d > 0) continue;
        const dLeft = x < x0 + 16 ? ((x - (x0 - 9)) - dyMid * 0.72) : 99;
        if (d > -3.0 || dLeft < 3.0) { mask[row + x] = 2; continue; }
        let density = 4.4;
        if (((x - y) & 3) === 0) density = 6.2;
        if (y <= y0 + 7) density = 0.0;
        else if (y >= y1 - 8) density = 9.8;
        else if (y >= y1 - 11 && x >= x0 + 18 && x <= x1 - 14) density = 1.6;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // Transparent string eyelet hole with crisp metallic rim
    const hx = x0 + 9, hy = 77;
    for (let dy = -10; dy <= 10; dy++) {
      const row = (hy + dy) * S;
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 9.6 && d > 5.0) mask[row + hx + dx] = (d > 7.6 || d < 6.4) ? 2 : 1;
        else if (d <= 5.0) mask[row + hx + dx] = 0;
      }
    }

    // 2. White twinkling 4-point star inside left-center of tag
    const sx = 64 + swayX, sy = 77;
    const sR = 17.5 + starFlash * 4.4;
    for (let dy = -23; dy <= 23; dy++) {
      const row = (sy + dy) * S;
      for (let dx = -23; dx <= 23; dx++) {
        const d = Math.pow(Math.abs(dx) / sR, 0.56) + Math.pow(Math.abs(dy) / (sR + 1.8), 0.56);
        if (d > 1.24) continue;
        if (d > 1.0) { mask[row + sx + dx] = 2; continue; }
        mask[row + sx + dx] = (dx > 3 && dy > 3 && starFlash < 0.4 && bayer[(sy + dy) & 3][(sx + dx) & 3] < 2.2) ? 2 : 1;
      }
    }

    // 3. Cute sky-cyan hourglass beside star
    const gx = 105 + swayX, gy = 76;
    // Top & bottom caps
    for (const cyOff of [-20, 20]) {
      for (let y = gy + cyOff - 4; y <= gy + cyOff + 4; y++) {
        const row = y * S;
        for (let x = gx - 15; x <= gx + 15; x++) {
          const edge = Math.abs(x - gx) >= 13 || y === gy + cyOff - 4 || y === gy + cyOff + 4;
          mask[row + x] = edge ? 2 : 1;
        }
      }
    }
    // Conical bulbs top & bottom
    for (let dy = -16; dy <= 16; dy++) {
      const ad = Math.abs(dy);
      const hw = Math.max(3, Math.round(ad * 0.72));
      const row = (gy + dy) * S;
      for (let dx = -hw - 2; dx <= hw + 2; dx++) {
        const adx = Math.abs(dx);
        if (adx > hw) { mask[row + gx + dx] = 2; continue; }
        let density = 1.6;
        if (dy > 5 && adx < hw - 2) density = 5.4;
        else if (dy < -5 && dy > -11 && adx < hw - 3) density = 4.2;
        else if (ad <= 2) density = 0.0;
        mask[row + gx + dx] = bayer[(gy + dy) & 3][(gx + dx) & 3] < density ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return freetrial_mono;
},
function(){
const teamworkspace_mono = (() => {
  // チーム空間　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Precompute wide dark-navy workspace panel
  const x0 = 12, y0 = 32, x1 = 142, y1 = 122;
  for (let y = y0; y <= y1; y++) {
    const row = y * S;
    for (let x = x0; x <= x1; x++) {
      const d = rrDist(x, y, x0, y0, x1, y1, 18);
      if (d > 0) continue;
      if (d > -3.2) { base[row + x] = 2; continue; }
      const dIn = rrDist(x, y, 23, 44, 131, 108, 11);
      if (dIn <= 0) {
        if (dIn > -2.4) { base[row + x] = 2; continue; }
        base[row + x] = bayer[y & 3][x & 3] < 14.8 ? 2 : 1;
      } else {
        let density = 10.6;
        if (y <= y0 + 6 || x <= x0 + 5) density = 2.6;
        else if (y >= y1 - 8) density = 14.8;
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  function drawPerson(cx, baseY, headR, shW, mode, glow) {
    // mode: 0=blue (smooth light-mid), 1=green (bright snowy-airy), 2=orange (hatched mid-warm)
    const headY = baseY - 37 - (headR > 12 ? 4 : 0);
    // Head + crisp outer ink rim
    for (let dy = -Math.ceil(headR + 3); dy <= Math.ceil(headR + 3); dy++) {
      const row = (headY + dy) * S;
      for (let dx = -Math.ceil(headR + 3); dx <= Math.ceil(headR + 3); dx++) {
        const d = Math.hypot(dx, dy) / headR;
        if (d > 1.22) continue;
        if (d > 1.0) { mask[row + cx + dx] = 2; continue; }
        if (d > 0.72 && glow > 0.35) { mask[row + cx + dx] = 1; continue; }
        let density = mode === 1 ? 1.8 : (mode === 0 ? 5.2 : 6.6);
        if (dx + dy < -3.5) density = Math.max(0, density - 2.6);
        else if (dx + dy > 5.0) density += 3.2;
        if (mode === 2 && ((cx + dx + headY + dy) & 3) === 0) density += 2.0;
        density = Math.max(0, density - glow * 3.0);
        mask[row + cx + dx] = bayer[(headY + dy) & 3][(cx + dx) & 3] < density ? 2 : 1;
      }
    }
    // Rounded shoulders arch + ink border
    for (let dy = -26; dy <= 2; dy++) {
      const row = (baseY + dy) * S;
      for (let dx = -shW - 3; dx <= shW + 3; dx++) {
        const nd = Math.hypot(dx / shW, (dy + 1) / 24.0);
        if (nd > 1.16) continue;
        if (nd > 1.0 || dy > 0) { mask[row + cx + dx] = 2; continue; }
        if (nd > 0.78 && glow > 0.35) { mask[row + cx + dx] = 1; continue; }
        let density = mode === 1 ? 2.2 : (mode === 0 ? 5.6 : 7.0);
        if (dx < -shW * 0.3) density = Math.max(0, density - 2.4);
        else if (dx > shW * 0.3 || dy > -4) density += 3.2;
        if (mode === 2 && ((cx + dx + baseY + dy) & 3) === 0) density += 2.0;
        density = Math.max(0, density - glow * 3.0);
        mask[row + cx + dx] = bayer[(baseY + dy) & 3][(cx + dx) & 3] < density ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    mask.set(base);

    const centerGlow = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const sideGlow = (p >= 0.24 && p < 0.72) ? Math.sin(((p - 0.24) / 0.48) * Math.PI) : 0;

    drawPerson(44, 100, 11.4, 16, 0, sideGlow);
    drawPerson(110, 100, 11.4, 16, 2, sideGlow);
    drawPerson(77, 104, 13.4, 21, 1, centerGlow);

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return teamworkspace_mono;
},
function(){
const auditlog_mono = (() => {
  // 操作履歴確認　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Precompute static snowy-white document card
  const x0 = 23, y0 = 21, x1 = 110, y1 = 131;
  for (let y = y0; y <= y1; y++) {
    const row = y * S;
    for (let x = x0; x <= x1; x++) {
      const d = rrDist(x, y, x0, y0, x1, y1, 11.5);
      if (d > 0) continue;
      if (d > -3.0) { base[row + x] = 2; continue; }
      const density = y >= y1 - 8 ? 5.8 : (x >= x1 - 5 ? 2.6 : 0.0);
      base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  const barYs = [41, 64, 87, 110];
  const barWs = [58, 51, 60, 46];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    const scanY = p < 0.72 ? (41 + (p / 0.72) * 73) : (114 - ((p - 0.72) / 0.28) * 73);
    mask.set(base);

    // 1. Four horizontal bars: scanned turn airy green, unscanned stay denser blue
    for (let i = 0; i < 4; i++) {
      const by = barYs[i];
      const scanned = (p < 0.85) && (by <= scanY + 5);
      const bx1 = 37 + barWs[i];
      for (let y = by; y <= by + 8; y++) {
        const row = y * S;
        for (let x = 37; x <= bx1; x++) {
          const d = rrDist(x, y, 37, by, bx1, by + 8, 2.5);
          if (d > 0) continue;
          if (d > -1.6) { mask[row + x] = 2; continue; }
          const density = scanned ? (y <= by + 3 ? 0.6 : 3.8) : (y <= by + 3 ? 4.2 : 11.2);
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }

    // 2. Gliding magnifying glass along right edge (transparent lens interior!)
    const lx = 99, ly = Math.round(scanY);
    // Angled handle extending down-right
    const hx0 = lx + 16, hy0 = ly + 16, hx1 = Math.min(138, lx + 34), hy1 = Math.min(141, ly + 34);
    for (let y = Math.floor(hy0 - 8); y <= Math.ceil(hy1 + 8); y++) {
      const row = y * S;
      for (let x = Math.floor(hx0 - 8); x <= Math.ceil(hx1 + 8); x++) {
        const dx = hx1 - hx0, dy = hy1 - hy0;
        const len2 = dx * dx + dy * dy || 1;
        const u = clamp(((x - hx0) * dx + (y - hy0) * dy) / len2, 0, 1);
        const d = Math.hypot(x - (hx0 + dx * u), y - (hy0 + dy * u));
        if (d > 8.6) continue;
        if (d > 5.8) mask[row + x] = 2;
        else mask[row + x] = bayer[y & 3][x & 3] < ((y - (hy0 + dy * u)) < -1 ? 1.5 : 8.8) ? 2 : 1;
      }
    }
    // Circular lens rim & subtle glass glare streak
    for (let dy = -26; dy <= 26; dy++) {
      const yy = ly + dy;
      if (yy < 6 || yy >= S - 6) continue;
      const row = yy * S;
      for (let dx = -26; dx <= 26; dx++) {
        const xx = lx + dx;
        if (xx < 6 || xx >= S - 6) continue;
        const d = Math.hypot(dx, dy);
        if (d > 25.0) continue;
        if (d > 22.4 || (d < 16.5 && d > 13.8)) {
          mask[row + xx] = 2;
        } else if (d >= 16.5) {
          const density = dx + dy < 0 ? 0.6 : (dx + dy > 10 ? 9.6 : 4.2);
          mask[row + xx] = bayer[yy & 3][xx & 3] < density ? 2 : 1;
        } else if ((dx + dy >= -9 && dx + dy <= -5) || (dx + dy === 3)) {
          // Crisp glass diagonal highlight streak
          mask[row + xx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return auditlog_mono;
},
function(){
const shieldalert_mono = (() => {
  // 不正検知警告　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.14) return 35.5 + v * 46;
    if (v < 0.50) return 41.8;
    return 41.8 * Math.pow(Math.max(0, 1 - (v - 0.50) / 0.50), 0.72);
  }

  const cx = 77.0, topY = 27, shH = 101;
  // Precompute static red heraldic crest shield with crosshatch engraving
  for (let y = topY; y <= topY + shH; y++) {
    const v = (y - topY) / shH;
    const hw = shieldHW(v);
    const row = y * S;
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
      const dx = x - cx;
      if (Math.abs(dx) > hw - 3.2 || v < 0.032 || v > 0.97) { base[row + x] = 2; continue; }
      let density = 8.8;
      if (Math.abs(dx) > hw - 7.6 || v < 0.085) {
        density = dx < 0 ? 1.2 : 13.0;
      } else if (dx < 0) {
        density = v < 0.25 ? 2.4 : 5.4;
      } else if (dx > 13 || v > 0.72) {
        density = 12.6;
      }
      if (((x + y) & 3) === 0 && density > 4) density += 2.2;
      // Thin crisp inner ridge highlight line
      if (Math.abs(Math.abs(dx) - (hw - 9.2)) < 1.8 && v > 0.1 && v < 0.85) {
        density = dx < 0 ? 0.0 : 14.5;
      }
      base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 12) % N) / N;
    mask.fill(0);

    // 1. Expanding alert wave ring outside shield perimeter
    if (p < 0.58) {
      const rp = p / 0.58;
      const scale = 1.06 + rp * 0.26;
      for (let y = 10; y <= 145; y++) {
        const sy = (y - 78) / scale + 78;
        const v = (sy - topY) / shH;
        if (v < 0 || v > 1) continue;
        const hw = shieldHW(v) * scale;
        const row = y * S;
        for (let x = 10; x <= 145; x++) {
          const dx = Math.abs(x - cx);
          const nearSide = Math.abs(dx - hw) < 3.6 && v >= 0.02 && v <= 0.98;
          const nearTop = v < 0.042 && dx <= hw + 1.5;
          if (nearSide || nearTop) {
            mask[row + x] = (Math.abs(dx - hw) < 1.6 || (v < 0.032 && v > 0.012)) ? 1 : 2;
          }
        }
      }
    }

    // 2. Main crest shield
    for (let i = 0; i < S * S; i++) if (base[i]) mask[i] = base[i];

    // 3. Bold white exclamation mark flashing sharply twice per cycle
    const blinkDim = (t >= 6 && t <= 9) || (t >= 18 && t <= 21);
    for (let y = 43; y <= 88; y++) {
      const hw = y < 53 ? 8.2 : (y > 78 ? 5.0 : 7.0);
      const row = y * S;
      for (let x = Math.ceil(cx - hw - 3); x <= Math.floor(cx + hw + 3); x++) {
        const adx = Math.abs(x - cx);
        if (y <= 45 || y >= 86 || adx > hw) { mask[row + x] = 2; continue; }
        mask[row + x] = blinkDim ? (bayer[y & 3][x & 3] < 8 ? 2 : 1) : 1;
      }
    }
    for (let dy = -10; dy <= 10; dy++) {
      const row = (101 + dy) * S;
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.4) continue;
        if (d > 6.6) mask[row + Math.round(cx) + dx] = 2;
        else mask[row + Math.round(cx) + dx] = blinkDim ? (bayer[(101 + dy) & 3][(77 + dx) & 3] < 8 ? 2 : 1) : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shieldalert_mono;
},
function(){
const kpigrowth_mono = (() => {
  // KPI上昇グラフ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Precompute sturdy blue L-shaped axis bracket + Y-axis tick notches
  for (let y = 23; y <= 131; y++) {
    const row = y * S;
    for (let x = 21; x <= 33; x++) {
      if (y <= 25 || y >= 129 || x <= 23 || x >= 31) { base[row + x] = 2; continue; }
      base[row + x] = bayer[y & 3][x & 3] < (x <= 26 ? 1.8 : (x >= 29 ? 12.2 : 8.2)) ? 2 : 1;
    }
  }
  for (let y = 119; y <= 131; y++) {
    const row = y * S;
    for (let x = 21; x <= 133; x++) {
      if (y <= 121 || y >= 129 || x <= 23 || x >= 131) { base[row + x] = 2; continue; }
      base[row + x] = bayer[y & 3][x & 3] < (y <= 124 ? 1.8 : (y >= 127 ? 12.2 : 8.2)) ? 2 : 1;
    }
  }
  for (const gy of [55, 87]) {
    for (let y = gy; y <= gy + 4; y++) {
      for (let x = 33; x <= 40; x++) {
        base[y * S + x] = (y === gy || y === gy + 4 || x === 40) ? 2 : 1;
      }
    }
  }

  const pts = [[43, 105], [70, 78], [90, 92], [119, 46]];
  const lineDist = new Float32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 26) % N) / N;
    mask.set(base);

    const drawProg = p < 0.50 ? (p / 0.50) : 1.0;
    const tipBounce = (p >= 0.48 && p < 0.80) ? Math.sin(((p - 0.48) / 0.32) * Math.PI) : 0;

    lineDist.fill(99);
    const totalSegs = 3;
    for (let i = 0; i < totalSegs; i++) {
      const segStart = i / totalSegs, segEnd = (i + 1) / totalSegs;
      if (drawProg <= segStart) continue;
      const lf = Math.min(1, (drawProg - segStart) / (segEnd - segStart));
      const ax = pts[i][0], ay = pts[i][1];
      const bx = ax + (pts[i + 1][0] - ax) * lf;
      const by = ay + (pts[i + 1][1] - (i === 2 ? Math.round(tipBounce * 7.0) : 0) - ay) * lf;
      const x0 = Math.floor(Math.min(ax, bx) - 10), x1 = Math.ceil(Math.max(ax, bx) + 10);
      const y0 = Math.floor(Math.min(ay, by) - 10), y1 = Math.ceil(Math.max(ay, by) + 10);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const d = distSeg(x, y, ax, ay, bx, by);
          if (d < lineDist[row + x]) lineDist[row + x] = d;
        }
      }
    }

    // Crisp airy green polyline (SDF so rim never swallows interior)
    for (let y = 26; y <= 119; y++) {
      const row = y * S;
      for (let x = 32; x <= 130; x++) {
        const d = lineDist[row + x];
        if (d > 8.2) continue;
        if (d > 5.4) mask[row + x] = 2;
        else {
          const density = tipBounce > 0.45 ? 0.5 : 3.2;
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }

    // Crisp upward-right L-corner arrowhead popping at peak
    if (drawProg > 0.88) {
      const tx = 119, ty = 46 - Math.round(tipBounce * 8.0);
      for (let dy = -6; dy <= 24; dy++) {
        const y = ty + dy;
        const row = y * S;
        for (let dx = -24; dx <= 10; dx++) {
          const topBar = dy >= -5 && dy <= 5 && dx >= -22 && dx <= 8;
          const rightBar = dx >= -2 && dx <= 8 && dy >= -5 && dy <= 22;
          if (!topBar && !rightBar) continue;
          const edge = (topBar && (dy <= -3 || dx <= -20 || (dy >= 3 && dx < -2))) ||
                       (rightBar && (dx >= 6 || dy >= 20 || (dx <= 0 && dy > 5)));
          if (edge) mask[row + tx + dx] = 2;
          else mask[row + tx + dx] = bayer[y & 3][(tx + dx) & 3] < (tipBounce > 0.45 ? 0.0 : 2.8) ? 2 : 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kpigrowth_mono;
},
function(){
const donutchart_mono = (() => {
  // ドーナツグラフ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rot = p * Math.PI * 2;
    const orangePop = (0.5 + 0.5 * Math.sin(p * Math.PI * 2 + 1.0)) * 9.5;
    mask.fill(0);

    const cx = 77.5, cy = 77.5;
    const rOut = 53.5, rIn = 25.5;
    const slices = [
      { a0: -0.9, a1: 0.68, kind: 2, pop: orangePop },       // Orange (crosshatched)
      { a0: 0.68, a1: 2.75, kind: 1, pop: 0 },               // Green (airy light halftone)
      { a0: 2.75, a1: Math.PI * 2 - 0.9, kind: 0, pop: 0 }   // Blue (smooth mid Bayer)
    ];

    for (const sl of slices) {
      const midA = (sl.a0 + sl.a1) * 0.5 + rot;
      const sx = cx + Math.cos(midA) * sl.pop;
      const sy = cy + Math.sin(midA) * sl.pop;
      const sA0 = sl.a0 + rot;
      const span = sl.a1 - sl.a0;

      for (let y = 10; y <= 145; y++) {
        const row = y * S;
        for (let x = 10; x <= 145; x++) {
          const dx = x - sx, dy = y - sy;
          const d = Math.hypot(dx, dy);
          if (d < rIn || d > rOut) continue;
          let rel = ((Math.atan2(dy, dx) - sA0) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          if (rel > span) continue;
          if (d < rIn + 2.8 || d > rOut - 2.8 || rel < 0.055 || rel > span - 0.055) {
            mask[row + x] = 2;
            continue;
          }
          const lit = -(dx * 0.45 + dy * 0.72) / rOut;
          let density;
          if (sl.kind === 1) {
            // Green slice: airy snowy-light halftone
            density = lit > 0.3 ? 0.0 : (lit < -0.35 ? 4.8 : 2.0);
          } else if (sl.kind === 2) {
            // Orange slice: rich diagonal crosshatch engraving
            density = 9.2;
            if (((x + y) & 3) === 0 || ((x - y) & 3) === 0) density = 12.6;
            if (lit > 0.35) density -= 4.5;
          } else {
            // Blue slice: classic balanced Bayer mid-tone
            density = 6.8;
            if (lit > 0.35) density = 1.6;
            else if (lit < -0.35) density = 10.6;
          }
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return donutchart_mono;
},
function(){
const funnelchart_mono = (() => {
  // ファネル分析　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  const tiers = [
    { y0: 27, y1: 55, hw0: 57.5, hw1: 41.5, kind: 0 }, // Top Blue: rich mid Bayer
    { y0: 62, y1: 90, hw0: 40.2, hw1: 25.8, kind: 1 }, // Middle Cyan: airy bright halftone
    { y0: 97, y1: 127, hw0: 24.4, hw1: 14.2, kind: 2 } // Bottom Green: crisp diagonal pinstripe
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    mask.fill(0);

    const cx = 77.0;
    const drops = [0, 0.33, 0.66].map(off => (p + off) % 1);
    let bottomFlash = 0;
    for (const dp of drops) {
      if (dp >= 0.72 && dp <= 0.94) {
        bottomFlash = Math.max(bottomFlash, Math.sin(((dp - 0.72) / 0.22) * Math.PI));
      }
    }

    // 1. Three sculpted trapezoid tiers with distinct 1-bit engraving patterns
    for (let ti = 0; ti < 3; ti++) {
      const tr = tiers[ti];
      const litBot = ti === 2 ? bottomFlash : 0;
      for (let y = tr.y0; y <= tr.y1; y++) {
        const frac = (y - tr.y0) / (tr.y1 - tr.y0);
        const hw = tr.hw0 + (tr.hw1 - tr.hw0) * frac;
        const row = y * S;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const edge = (Math.abs(x - cx) > hw - 3.0) || y <= tr.y0 + 2 || y >= tr.y1 - 2;
          if (edge) { mask[row + x] = 2; continue; }
          const nx = (x - cx) / hw;
          let density;
          if (litBot > 0.35) {
            density = litBot > 0.68 && Math.abs(nx) < 0.65 ? 0.0 : 2.0;
          } else if (tr.kind === 0) {
            density = nx < -0.52 ? 1.8 : (nx > 0.50 || y >= tr.y1 - 5 ? 12.2 : 8.4);
          } else if (tr.kind === 1) {
            density = nx < -0.45 ? 0.0 : (nx > 0.45 ? 6.8 : 2.8);
          } else {
            density = nx < -0.45 ? 1.2 : (nx > 0.45 ? 9.6 : 4.8);
            if (((x - y) & 3) === 0 && nx >= -0.45) density += 2.0;
          }
          if (y <= tr.y0 + 5) density = 0.0;
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }

    // 2. White luminous light drops falling smoothly top -> bottom through funnel
    for (let i = 0; i < drops.length; i++) {
      const dp = drops[i];
      const py = Math.round(18 + dp * 116);
      const dxOff = i === 1 ? -9 * Math.max(0, 1 - dp * 2.2) : (i === 2 ? 9 * Math.max(0, 1 - dp * 2.2) : 0);
      const px = Math.round(cx + dxOff);
      const r = dp < 0.4 ? 6.6 : 5.4;
      for (let dy = -8; dy <= 8; dy++) {
        const yy = py + dy;
        if (yy < 10 || yy >= S - 10) continue;
        const row = yy * S;
        for (let dx = -8; dx <= 8; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r + 1.8) mask[row + px + dx] = d > r - 0.8 ? 2 : 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return funnelchart_mono;
}
]);
