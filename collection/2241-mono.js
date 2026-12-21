window.pixelBatch("2241-mono",[
function(){
const starfall_mono = (() => {
  // 星屑の雨　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function drawStar5(cx, cy, outerR, rot, isGold, twinkle) {
    const innerR = outerR * 0.44;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = (k & 1) === 0 ? outerR : innerR;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const rad = Math.ceil(outerR + 2);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        let inside = false;
        for (let i = 0, j = 9; i < 10; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > dy) !== (yj > dy)) && (dx < ((xj - xi) * (dy - yi)) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const xx = Math.round(cx + dx), yy = Math.round(cy + dy);
        const d = Math.hypot(dx, dy);
        let dens;
        if (d < outerR * 0.40 && twinkle > 0.3) dens = 0;
        else if (isGold) dens = dy < 0 ? 0.5 : (dy > outerR * 0.25 ? 4.8 : 2.0);
        else dens = dy < 0 ? 2.5 : 7.8;
        px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
      }
    }
    if (twinkle > 0.65) {
      const g = Math.ceil(outerR + 3);
      for (const [gx, gy] of [[cx - g, cy], [cx + g, cy], [cx, cy - g], [cx, cy + g]]) {
        px(gx, gy - 1, 2); px(gx, gy + 1, 2); px(gx - 1, gy, 2); px(gx + 1, gy, 2);
        px(gx, gy, 1);
      }
    }
  }

  const stars = [
    [102, 22, 85, 10.6, true, 0.00],
    [129, 40, 89, 8.0, false, 0.14],
    [76, 18, 67, 9.2, false, 0.29],
    [120, 67, 80, 10.2, true, 0.43],
    [89, 44, 76, 7.8, true, 0.56],
    [134, 27, 107, 11.2, false, 0.69],
    [107, 85, 62, 8.2, false, 0.81],
    [85, 31, 89, 9.4, true, 0.92],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < stars.length; i++) {
      const [x0, y0, dist, r, isGold, ph] = stars[i];
      const su = (u + ph) % 1;
      const sx = x0 - su * dist * 0.72;
      const sy = y0 + su * dist * 0.72;
      if (sx < 18 || sx > 138 || sy < 16 || sy > 138) continue;

      const tailLen = 24 + r * 2.8;
      for (let k = 2; k <= tailLen; k++) {
        const f = k / tailLen;
        const tx = sx + k * 0.72;
        const ty = sy - k * 0.72;
        if (tx > 142 || ty < 12) continue;
        const hw = f < 0.45 ? 2 : 1;
        for (let d = -hw; d <= hw; d++) {
          const xx = Math.round(tx + d * 0.7), yy = Math.round(ty + d * 0.7);
          if (Math.abs(d) === hw) px(xx, yy, 2);
          else px(xx, yy, f < 0.45 ? 1 : (bayerVal(xx, yy) < (isGold ? 2.5 : 5.5) ? 2 : 1));
        }
      }
      const twinkle = Math.sin(u * TAU * 3 + i * 1.35) * 0.5 + 0.5;
      drawStar5(sx, sy, r * (0.85 + 0.18 * twinkle), su * 1.2 + i, isGold, twinkle);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starfall_mono;
},
function(){
const moonblade_mono = (() => {
  // 月光の刃　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function starDust(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let k = -r - 1; k <= r + 1; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    for (let k = -r; k <= r; k++) { px(ix + k, iy, 1); px(ix, iy + k, 1); }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 69 + Math.sin(phase) * 4.8;
    const cy = 78 + Math.cos(phase * 2) * 2.4;
    const sheenY = -54 + u * 108;

    // 1. Trailing mystical star dust wake
    for (let i = 0; i < 9; i++) {
      const su = (u + i * 0.111) % 1;
      const sy = cy - 45 + i * 11.2 + Math.sin(phase + i) * 4.0;
      const sx = cx + 22 - su * 54 - Math.abs(sy - cy) * 0.42;
      if (sx < 14 || sy < 16 || sy > 138) continue;
      if ((i & 1) === 0) starDust(sx, sy, su < 0.4 ? 4 : 2);
      else {
        px(sx, sy - 1, 2); px(sx, sy + 1, 2); px(sx - 1, sy, 2); px(sx + 1, sy, 2);
        px(sx, sy, 1);
      }
    }

    // 2. Graceful right-facing slender crescent moon blade
    const rOut = 58.5, rIn = 52.0, inOffX = -19.2;
    for (let y = 16; y <= 140; y++) {
      const dy = y - cy;
      const row = y * S;
      for (let x = 30; x <= 144; x++) {
        const dx = x - cx;
        const dO = Math.hypot(dx, dy);
        if (dO > rOut + 2.2) continue;
        const dI = Math.hypot(dx - inOffX, dy * 1.03);
        if (dI < rIn - 2.0) continue;
        if (dx < -9) continue;
        if (dO > rOut || dI < rIn) { grid[row + x] = 2; continue; }

        const edge = rOut - dO;
        const along = Math.abs(dy - sheenY);
        const belly = Math.min(1, edge / 21.0);
        let dens;
        if (along < 9.5 && edge < 13.5) dens = 0;
        else if (along < 16.8 && edge < 16.2) dens = 1.5;
        else if (edge < 4.8) dens = 0.5;
        else if (belly < 0.48) dens = 5.5;
        else dens = dx < 22 ? 10.5 : 6.8;
        if (Math.abs(dy) > 40) dens = edge < 5.0 ? 0 : 3.5;
        grid[row + x] = bayerVal(x, y) < dens ? 2 : 1;
      }
    }

    // Razor tip stars at upper & lower crescent horns
    const hornGlow = Math.sin(phase * 2) * 0.5 + 0.5;
    starDust(cx + 24, cy - 53, hornGlow > 0.5 ? 6 : 4);
    starDust(cx + 24, cy + 53, hornGlow < 0.5 ? 6 : 4);

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moonblade_mono;
},
function(){
const shadowclaw_mono = (() => {
  // 闇の爪痕　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }

  const claws = [
    [-22, -22, 5.4, 7.6, 0.90, 0.00],
    [-7, -7, 6.4, 9.0, 1.00, 0.04],
    [9, 9, 6.4, 8.5, 0.98, 0.08],
    [24, 24, 5.0, 7.2, 0.85, 0.12],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.20) % 1;
    grid.fill(0);

    // 1. Subtle dark engraved smoke wisps lifting from scars
    for (let i = 0; i < 4; i++) {
      const su = (u + i * 0.25) % 1;
      const sx = 54 + i * 13 + Math.sin(su * TAU + i) * 3.4;
      const sy = 89 - i * 6.8 - su * 20;
      const r = Math.sin(su * Math.PI) * 5.6;
      if (r < 1.8 || sy < 20) continue;
      disc(sx, sy, r + 1.5, 2, -1);
      disc(sx, sy, r, 1, 9.5);
    }

    // 2. Four razor-sharp diagonal claw slashes (outer contour pass)
    for (let c = 0; c < 4; c++) {
      const [offX, offY, baseW, bow0, len, lag] = claws[c];
      const lp = Math.max(0, Math.min(1, p - lag));
      const pulse = Math.sin(lp * TAU) * 0.5 + 0.5;
      const reach = 0.72 + pulse * 0.28;
      const fade = 0.52 + pulse * 0.48;
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        if (Math.abs(s - 0.5) * 2 > reach) continue;
        const tv = s * 2 - 1;
        const span = tv * 42 * len;
        const bow = (1 - tv * tv) * bow0;
        const x = 78 + offX - span + bow * 0.5;
        const y = 78 + offY + span + bow * 0.5;
        const loc = 1 - Math.abs(tv) / Math.max(0.15, reach);
        const w = baseW * Math.pow(Math.max(0, Math.min(1, loc)), 0.75) * (0.65 + 0.35 * fade);
        if (w < 0.7) continue;
        disc(x, y, w + 1.8, 2, -1);
      }
    }
    // 3. Fill with dark engraved interiors & stark white ripping gash core
    for (let c = 0; c < 4; c++) {
      const [offX, offY, baseW, bow0, len, lag] = claws[c];
      const lp = Math.max(0, Math.min(1, p - lag));
      const pulse = Math.sin(lp * TAU) * 0.5 + 0.5;
      const reach = 0.72 + pulse * 0.28;
      const fade = 0.52 + pulse * 0.48;
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        if (Math.abs(s - 0.5) * 2 > reach) continue;
        const tv = s * 2 - 1;
        const span = tv * 42 * len;
        const bow = (1 - tv * tv) * bow0;
        const x = 78 + offX - span + bow * 0.5;
        const y = 78 + offY + span + bow * 0.5;
        const loc = 1 - Math.abs(tv) / Math.max(0.15, reach);
        const w = baseW * Math.pow(Math.max(0, Math.min(1, loc)), 0.75) * (0.65 + 0.35 * fade);
        if (w < 0.9) continue;
        disc(x, y, w, 1, 11.2);
        if (w > 2.0) {
          const edgeSide = (c < 2 ? -1 : 1) * w * 0.40;
          disc(x + edgeSide * 0.5, y + edgeSide * 0.5, w * 0.42, 1, fade > 0.45 ? 0 : 3.2);
        }
      }
      // Sharp crimson ripping sparks bursting off scar edge
      const su = (u * 2.5 + c * 0.23) % 1;
      const pos = (c & 1) ? 13 : -13;
      const bx = 78 + offX - pos + ((c & 1) ? 1 : -1) * su * 12;
      const by = 78 + offY + pos + ((c & 1) ? -1 : 1) * su * 12;
      disc(bx, by, 2.8, 2, -1);
      disc(bx, by, 1.5, 1, -1);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowclaw_mono;
},
function(){
const curseseal_mono = (() => {
  // 呪印の輪　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 80, cy = 80;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(x, y, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function seg(x0, y0, x1, y1, r, v, dith) {
    const d = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= d; i++) {
      const f = i / d;
      disc(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, v, dith);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const stepIdx = Math.floor(u * 8);
    const sub = u * 8 - stepIdx;
    const jerk = stepIdx + Math.min(1, sub * 3.5);
    const rotInner = -(jerk / 8) * TAU;
    const rotOuter = u * TAU * 0.5;

    const p1 = Math.exp(-Math.pow((u < 0.5 ? u : u - 1) / 0.08, 2));
    const p2 = Math.exp(-Math.pow((u - 0.34) / 0.08, 2));
    const pulse = Math.min(1, p1 + p2);
    const squeeze = 1.0 - pulse * 0.09;

    // 1. Outer ominous dark double ring
    const rOut = 58.0 * (1 - pulse * 0.03);
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU;
      disc(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, 6.2, 2, -1);
    }
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU;
      disc(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, 4.4, 1, 9.8);
      disc(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, 2.0, 1, pulse > 0.45 ? 0 : 4.2);
    }
    // 8 sharp outer diamond thorns
    for (let i = 0; i < 8; i++) {
      const a = rotOuter + (i / 8) * TAU;
      const tipR = rOut + 10.2;
      const b1 = a - 0.13, b2 = a + 0.13;
      seg(cx + Math.cos(b1) * (rOut - 2), cy + Math.sin(b1) * (rOut - 2), cx + Math.cos(a) * tipR, cy + Math.sin(a) * tipR, 3.0, 2, -1);
      seg(cx + Math.cos(b2) * (rOut - 2), cy + Math.sin(b2) * (rOut - 2), cx + Math.cos(a) * tipR, cy + Math.sin(a) * tipR, 3.0, 2, -1);
      seg(cx + Math.cos(b1) * (rOut - 2), cy + Math.sin(b1) * (rOut - 2), cx + Math.cos(a) * tipR, cy + Math.sin(a) * tipR, 1.3, 1, 1.5);
      seg(cx + Math.cos(b2) * (rOut - 2), cy + Math.sin(b2) * (rOut - 2), cx + Math.cos(a) * tipR, cy + Math.sin(a) * tipR, 1.3, 1, 1.5);
    }

    // 2. Inner jerkily rotating jagged 12-tooth saw-ring pointing inward
    const rIn = 42.0 * squeeze;
    for (let i = 0; i < 12; i++) {
      const a0 = rotInner + (i / 12) * TAU;
      const aM = rotInner + ((i + 0.5) / 12) * TAU;
      const a1 = rotInner + ((i + 1) / 12) * TAU;
      const x0 = cx + Math.cos(a0) * rIn, y0 = cy + Math.sin(a0) * rIn;
      const xm = cx + Math.cos(aM) * (rIn - 14.0), ym = cy + Math.sin(aM) * (rIn - 14.0);
      const x1 = cx + Math.cos(a1) * rIn, y1 = cy + Math.sin(a1) * rIn;
      seg(x0, y0, xm, ym, 3.8, 2, -1); seg(xm, ym, x1, y1, 3.8, 2, -1);
      seg(x0, y0, xm, ym, 1.9, 1, pulse > 0.3 ? 0 : 4.5);
      seg(xm, ym, x1, y1, 1.9, 1, pulse > 0.3 ? 0 : 4.5);
    }
    for (let i = 0; i < 140; i++) {
      const a = (i / 140) * TAU;
      disc(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn, 3.8, 2, -1);
    }
    for (let i = 0; i < 140; i++) {
      const a = (i / 140) * TAU;
      disc(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn, 2.0, 1, pulse > 0.35 ? 0 : 3.0);
    }

    // 3. Central pulsing diamond seal core
    const coreR = 9.5 + pulse * 5.2;
    const cr = Math.ceil(coreR + 2.5);
    for (let dy = -cr; dy <= cr; dy++) {
      for (let dx = -cr; dx <= cr; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > coreR + 2.2) continue;
        if (man > coreR) px(cx + dx, cy + dy, 2);
        else {
          const dens = man < coreR * 0.45 ? 0 : man < coreR * 0.78 ? 4.5 : 9.8;
          px(cx + dx, cy + dy, bayerVal(cx + dx, cy + dy) < dens ? 2 : 1);
        }
      }
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curseseal_mono;
},
function(){
const soulwisp_mono = (() => {
  // 魂の浮遊火　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function drawWisp(orbA, phase, idx, bright) {
    const cx = 78, cy = 80, rx = 46, ry = 37;
    const hx = cx + Math.cos(orbA) * rx;
    const hy = cy + Math.sin(orbA) * ry + Math.sin(phase * 2 + idx * 2.1) * 5.8;
    const tailSegs = 28;
    for (let pass = 0; pass < 2; pass++) {
      for (let s = tailSegs; s >= 1; s--) {
        const f = s / tailSegs;
        const a = orbA - f * 1.25;
        const sway = Math.sin(f * 8 - phase * 4 + idx * 2) * 5.0 * f;
        const tx = cx + Math.cos(a) * (rx + sway * 0.6);
        const ty = cy + Math.sin(a) * (ry + sway) - f * 10.0;
        const tr = (1 - f * 0.85) * (10.4 + bright * 2.0);
        if (tr < 1.0) continue;
        if (pass === 0) disc(tx, ty, tr + 1.8, 2, -1);
        else {
          disc(tx, ty, tr, 1, f > 0.58 ? 8.5 : 4.2);
          if (f < 0.55) disc(tx, ty - 0.8, tr * 0.56, 1, bright > 0.35 ? 0 : 2.0);
        }
      }
    }
    const hr = 12.6 + bright * 2.6;
    for (let k = 1; k <= 8; k++) {
      const f = k / 8;
      const sway = Math.sin(f * 5 - phase * 4 + idx) * 3.1;
      disc(hx + sway, hy - hr * 0.5 - k * 2.5, (1 - f * 0.72) * 7.2 + 1.8, 2, -1);
    }
    for (let k = 1; k <= 8; k++) {
      const f = k / 8;
      const sway = Math.sin(f * 5 - phase * 4 + idx) * 3.1;
      const r = (1 - f * 0.72) * 7.2;
      disc(hx + sway, hy - hr * 0.5 - k * 2.5, r, 1, f > 0.5 ? 5.2 : 1.5);
      if (f < 0.6) disc(hx + sway, hy - hr * 0.5 - k * 2.4, r * 0.55, 1, 0);
    }
    disc(hx, hy, hr + 2.0, 2, -1);
    disc(hx, hy, hr, 1, 6.2);
    disc(hx, hy - 0.8, hr * 0.76, 1, 2.0);
    disc(hx, hy - 1.5, hr * 0.52, 1, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const wisps = [0, 1, 2].map(i => {
      const ang = phase + (i / 3) * TAU - 0.55;
      return { ang, z: Math.sin(ang), idx: i, bright: Math.pow(Math.sin(phase - (i / 3) * TAU) * 0.5 + 0.5, 1.4) };
    });
    wisps.sort((a, b) => a.z - b.z);
    for (const w of wisps) drawWisp(w.ang, phase, w.idx, w.bright);

    for (let i = 0; i < 6; i++) {
      const a = phase + (i / 6) * TAU + 0.4;
      const r = 36 + Math.sin(phase * 2 + i) * 7.8;
      const sx = 78 + Math.cos(a) * r, sy = 80 + Math.sin(a) * r * 0.8;
      disc(sx, sy, 2.8, 2, -1);
      disc(sx, sy, 1.5, 1, -1);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soulwisp_mono;
},
function(){
const bloodsplash_mono = (() => {
  // 紅の飛沫　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function drawDrop(x, y, ang, r, stretch) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const tail = r * stretch;
    const steps = Math.max(4, Math.ceil(tail * 1.15));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const rr = r * (0.28 + 0.72 * f);
      disc(x - cs * tail * (1 - f), y - sn * tail * (1 - f), rr + 1.6, 2, -1);
    }
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const x0 = x - cs * tail * (1 - f), y0 = y - sn * tail * (1 - f);
      const rr = r * (0.28 + 0.72 * f);
      // Dark glossy liquid shading with stark white upper highlight!
      disc(x0, y0, rr, 1, 12.2);
      if (f > 0.25) disc(x0 - 0.5, y0 - 0.8, rr * 0.72, 1, 7.6);
      if (f > 0.55) disc(x0 - 0.8, y0 - 1.3, rr * 0.44, 1, 1.5);
    }
    if (r >= 4.2) {
      disc(x - r * 0.30, y - r * 0.34, Math.max(1.5, r * 0.26), 1, -1);
      px(x + r * 0.12, y - r * 0.48, 1);
    }
  }

  const drops = [
    [-0.68, 107, 9.5, 2.5, 0.48], [-0.98, 98, 8.2, 2.2, 0.36],
    [-0.36, 102, 8.0, 2.3, 0.58], [-1.24, 78, 6.5, 2.0, 0.26],
    [-0.10, 80, 6.2, 1.9, 0.42], [-0.82, 120, 7.2, 2.6, 0.66],
    [-0.52, 76, 5.8, 1.8, 0.16], [-1.10, 67, 5.2, 1.7, 0.74],
    [-0.24, 62, 5.0, 1.7, 0.84], [-0.74, 94, 6.5, 2.2, 0.08],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const ox = 33, oy = 121;
    const basePulse = Math.sin(u * Math.PI * 2) * 0.5 + 0.5;
    drawDrop(ox + 7, oy - 4, -0.74, 8.5 + basePulse * 2.0, 1.5);

    for (let i = 0; i < drops.length; i++) {
      const [a, maxD, r0, st, ph] = drops[i];
      const dp = (u + ph) % 1;
      const dist = 11 + Math.pow(dp, 0.74) * maxD;
      const grav = dp * dp * 16.5;
      const x0 = ox + Math.cos(a) * dist;
      const y0 = oy + Math.sin(a) * dist + grav;
      if (x0 < 15 || x0 > 136 || y0 < 15 || y0 > 136) continue;
      const sz = r0 * (dp > 0.72 ? (1 - (dp - 0.72) * 2.0) : (0.82 + 0.22 * Math.sin(dp * Math.PI)));
      if (sz < 1.6) continue;
      drawDrop(x0, y0, Math.atan2(Math.sin(a) + dp * 0.4, Math.cos(a)), sz, st);

      if (dp > 0.18 && dp < 0.85) {
        const bx = ox + Math.cos(a) * (dist * 0.60);
        const by = oy + Math.sin(a) * (dist * 0.60) + grav * 0.4;
        const br = Math.max(1.6, sz * 0.36);
        disc(bx, by, br + 1.4, 2, -1);
        disc(bx, by, br, 1, 9.5);
        px(bx - 0.4, by - 0.6, 1);
      }
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bloodsplash_mono;
},
function(){
const sonicwave_mono = (() => {
  // 音波の輪　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const originX = 24, cy = 78;

    for (let i = 0; i < 3; i++) {
      const ru = (u + i / 3) % 1;
      const r = 22 + ru * 87;
      const span = 1.05 - ru * 0.14;
      const fade = ru > 0.72 ? (1 - ru) / 0.28 : 1.0;
      const thick = (6.4 - ru * 3.1) * (0.65 + 0.35 * fade) + 1.0;
      const steps = Math.ceil(r * 2.2);

      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        if (ru > 0.78 && (s % 4 === 0)) continue;
        const a = -span + p * (span * 2);
        const wx = originX + Math.cos(a) * r;
        const wy = cy + Math.sin(a) * r * 0.88;
        if (wx > 140 || wy < 14 || wy > 140) continue;
        const th = thick * (0.42 + 0.68 * Math.sin(p * Math.PI));
        if (th < 1.0) continue;
        disc(wx, wy, th + 1.8, 2, -1);
      }
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        if (ru > 0.78 && (s % 4 === 0)) continue;
        const a = -span + p * (span * 2);
        const wx = originX + Math.cos(a) * r;
        const wy = cy + Math.sin(a) * r * 0.88;
        if (wx > 140 || wy < 14 || wy > 140) continue;
        const env = Math.sin(p * Math.PI);
        const th = thick * (0.42 + 0.68 * env);
        if (th < 1.0) continue;
        disc(wx, wy, th, 1, ru < 0.62 ? 5.2 : 9.2);
        disc(wx + 1.0, wy, th * 0.62, 1, ru < 0.52 ? 0 : 2.5);
      }
    }

    // Tiny acoustic pulse sparkles between arcs
    for (let i = 0; i < 4; i++) {
      const pu = (u * 2 + i * 0.25) % 1;
      const a = (i - 1.5) * 0.48;
      const r = 29 + pu * 76;
      const sx = originX + Math.cos(a) * r, sy = cy + Math.sin(a) * r * 0.85;
      disc(sx, sy, 2.8, 2, -1);
      disc(sx, sy, 1.5, 1, -1);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sonicwave_mono;
},
function(){
const gravityring_mono = (() => {
  // 重力波紋　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function warpedRing(cy, rx, ry, warpAmt, thick, breakAmt, bright) {
    const steps = 150;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.2 && Math.sin(a * 8 + cy * 0.09) < -1 + breakAmt * 1.1) continue;
      const warp = Math.sin(a * 3 + cy * 0.06) * warpAmt;
      const th = thick * (Math.sin(a) < 0 ? 0.72 : 1.0);
      disc(78 + Math.cos(a) * (rx + warp), cy + Math.sin(a) * (ry + warp * 0.32), th + 1.6, 2, -1);
    }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.2 && Math.sin(a * 8 + cy * 0.09) < -1 + breakAmt * 1.1) continue;
      const warp = Math.sin(a * 3 + cy * 0.06) * warpAmt;
      const back = Math.sin(a) < 0;
      const th = thick * (back ? 0.72 : 1.0);
      const ex = 78 + Math.cos(a) * (rx + warp), ey = cy + Math.sin(a) * (ry + warp * 0.32);
      disc(ex, ey, th, 1, back ? 10.5 : 7.0);
      if (!back && bright > 0.2) disc(ex, ey - 0.8, th * 0.44, 1, bright > 0.5 ? 0 : 2.5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // 1. Vertical downward gravity pull streaks
    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.166) % 1;
      const sx = 33 + i * 18;
      const sy0 = 24 + su * 80;
      const len = 13 + (i & 1) * 7;
      for (let k = 0; k < len; k++) {
        const y = sy0 + k;
        px(sx - 2, y, 2); px(sx + 2, y, 2);
        px(sx - 1, y, 2); px(sx + 1, y, 2);
        px(sx, y, k > len - 5 ? 1 : (bayerVal(sx, Math.round(y)) < 6 ? 2 : 1));
      }
      // Small downward arrow point
      px(sx, sy0 + len, 2);
    }

    // 2. Three separated warped gravity rings sinking & shrinking
    for (let i = 0; i < 3; i++) {
      const ru = (u + i / 3) % 1;
      const sink = Math.pow(ru, 1.35);
      const cy = 33 + sink * 76;
      const rx = 56 - sink * 26;
      const ry = 13.8 - sink * 4.5;
      const th = 3.8 - sink * 0.8;
      warpedRing(cy, rx, ry, 3.1, th, 0, 1 - sink * 0.45);
    }

    // 3. Flattening impact wave rippling outward at bottom
    const impU = (u * 3) % 1;
    const irx = 29 + impU * 31;
    const iry = 7.2 + impU * 5.8;
    const breakAmt = impU > 0.55 ? (impU - 0.55) / 0.45 : 0;
    warpedRing(125, irx, iry, 1.8, 3.2 * (1 - impU * 0.35), breakAmt, 0.7 * (1 - impU));

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gravityring_mono;
},
function(){
const timewarp_mono = (() => {
  // 時間停止波　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 80, cy = 80;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(x, y, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function star(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let k = -r - 1; k <= r + 1; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    for (let k = -r; k <= r; k++) { px(ix + k, iy, 1); px(ix, iy + k, 1); }
  }

  const motes = [
    [50, 0.2, 1], [59, 1.1, -1], [43, 2.0, 1], [62, 2.9, -1],
    [48, 3.7, 1], [57, 4.5, -1], [41, 5.2, 1], [64, 5.9, -1],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let waveR, rot, motePhase, frozen = false;
    if (u < 0.34) { frozen = true; waveR = 57.0; rot = 0; motePhase = 0; }
    else {
      const k = (u - 0.34) / 0.66;
      waveR = 30.0 + Math.sin(k * Math.PI * 0.5) * 27.0;
      rot = k * (TAU / 12) * 2;
      motePhase = k * TAU;
    }

    // 1. Inner dithered chrono ripple ring
    const ir = waveR - 5.5;
    const iri = Math.ceil(ir);
    for (let dy = -iri; dy <= iri; dy++) {
      const y = cy + dy;
      const row = y * S;
      for (let dx = -iri; dx <= iri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > ir || d < ir - 12.5) continue;
        const x = cx + dx;
        const dens = d > ir - 4.8 ? 4.2 : 8.5;
        grid[row + x] = bayerVal(x, y) < dens ? 2 : 1;
      }
    }

    // 2. Outer 12-tooth clockwork gear shockwave ring (no digits/text!)
    const steps = 420;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * TAU;
        const isTooth = Math.cos((a - rot) * 12) > 0.28;
        const rEdge = waveR + (isTooth ? 7.4 : 0);
        const rIn = waveR - 5.5;
        const pad = pass === 0 ? 1.8 : 0;
        for (let r = rIn - pad; r <= rEdge + pad; r += 0.85) {
          const xx = cx + Math.cos(a) * r, yy = cy + Math.sin(a) * r;
          if (pass === 0) px(xx, yy, 2);
          else {
            const dens = r > waveR + 3.8 ? (frozen ? 0 : 2.0) : (r > waveR - 1.2 ? 2.5 : 8.5);
            px(xx, yy, bayerVal(Math.round(xx), Math.round(yy)) < dens ? 2 : 1);
          }
        }
      }
    }

    // 3. Inner slim 6-tooth counter-rotating gear ring
    const rSub = 25.5;
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      const tw = Math.cos((a + rot * 1.5) * 6) > 0.35 ? 4.2 : 0;
      disc(cx + Math.cos(a) * (rSub + tw * 0.5), cy + Math.sin(a) * (rSub + tw * 0.5), 3.6, 2, -1);
    }
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      const tw = Math.cos((a + rot * 1.5) * 6) > 0.35 ? 4.2 : 0;
      disc(cx + Math.cos(a) * (rSub + tw * 0.5), cy + Math.sin(a) * (rSub + tw * 0.5), 2.0, 1, tw > 0 ? 0 : 5.5);
    }

    // Two sleek geometric clock hands
    const h1 = -Math.PI * 0.35 + (frozen ? 0 : rot * 3);
    const h2 = Math.PI * 0.85 + (frozen ? 0 : rot * 0.5);
    for (let s = 0; s <= 22; s++) {
      disc(cx + Math.cos(h1) * s, cy + Math.sin(h1) * s, 2.6, 2, -1);
      if (s <= 16) disc(cx + Math.cos(h2) * s, cy + Math.sin(h2) * s, 2.8, 2, -1);
    }
    for (let s = 0; s <= 22; s++) {
      disc(cx + Math.cos(h1) * s, cy + Math.sin(h1) * s, 1.3, 1, s < 9 ? 0 : 2.0);
      if (s <= 16) disc(cx + Math.cos(h2) * s, cy + Math.sin(h2) * s, 1.4, 1, 3.0);
    }
    disc(cx, cy, 5.2, 2, -1);
    disc(cx, cy, 3.0, 1, -1);

    // 4. Frozen white cross-star motes
    for (let i = 0; i < motes.length; i++) {
      const [mr, a0, spd] = motes[i];
      const a = a0 + motePhase * 0.35 * spd;
      const mx = cx + Math.cos(a) * mr, my = cy + Math.sin(a) * mr;
      if (frozen || (i & 1) === 0) star(mx, my, 4);
      else { disc(mx, my, 2.6, 2, -1); disc(mx, my, 1.4, 1, -1); }
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return timewarp_mono;
},
function(){
const beamcharge_mono = (() => {
  // 光線収束　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }

  const motes = [];
  for (let i = 0; i < 12; i++) {
    motes.push([(i / 12) * TAU + 0.15, (i * 0.27) % 1, 1.0 + (i % 3) * 0.15]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.56) % 1;
    grid.fill(0);

    let charge, flash = 0, jitter = 0;
    if (p < 0.76) { charge = p / 0.76; jitter = charge * 3.1; }
    else { const k = (p - 0.76) / 0.24; charge = 1.0 - k * 0.48; flash = Math.sin(k * Math.PI); }

    const cx = 78 + Math.sin(t * 2.7) * jitter;
    const cy = 78 + Math.cos(t * 3.3) * jitter;

    // 1. Converging radial energy streaks + bright pulled droplet heads
    for (let i = 0; i < 12; i++) {
      const [a, ph, spd] = motes[i];
      const mu = (u * 2.2 * spd + ph) % 1;
      const rOuter = 64 - mu * 45;
      const len = 12 + (1 - mu) * 12;
      const rInner = Math.max(12, rOuter - len);
      if (rOuter <= 15) continue;
      const ca = Math.cos(a), sa = Math.sin(a);
      const steps = Math.ceil((rOuter - rInner) * 1.1);
      for (let s = 0; s <= steps; s++) {
        const f = s / Math.max(1, steps);
        const r = rOuter + (rInner - rOuter) * f;
        disc(78 + ca * r, 78 + sa * r, 2.3 * (0.5 + 0.5 * f), 2, -1);
      }
      for (let s = 0; s <= steps; s++) {
        const f = s / Math.max(1, steps);
        const r = rOuter + (rInner - rOuter) * f;
        disc(78 + ca * r, 78 + sa * r, Math.max(0.8, 1.3 * f), 1, f > 0.65 ? 0 : 4.2);
      }
      disc(78 + ca * rInner, 78 + sa * rInner, 3.8, 2, -1);
      disc(78 + ca * rInner, 78 + sa * rInner, 2.2, 1, -1);
    }

    // 2. Contracting dashed aura ring pulling tightly into core
    const ringR = 51 - ((u * 2) % 1) * 28;
    for (let i = 0; i < 110; i++) {
      if (i % 3 === 0 && ringR > 35) continue;
      const a = (i / 110) * TAU;
      disc(78 + Math.cos(a) * ringR, 78 + Math.sin(a) * ringR, 2.4, 2, -1);
    }
    for (let i = 0; i < 110; i++) {
      if (i % 3 === 0 && ringR > 35) continue;
      const a = (i / 110) * TAU;
      disc(78 + Math.cos(a) * ringR, 78 + Math.sin(a) * ringR, 1.1, 1, ringR < 33 ? 0 : 3.2);
    }

    // 3. Central vibrating white charge sphere swelling with power
    const coreR = 16.5 + charge * 12.8 + flash * 8.2;
    disc(cx, cy, coreR + 6.4, 2, -1);
    disc(cx, cy, coreR + 3.8, 1, 8.8);
    disc(cx, cy, coreR + 0.8, 1, 4.2);
    disc(cx, cy, coreR * 0.82, 1, 1.2);
    disc(cx, cy, coreR * 0.62, 1, 0);

    // 4. Intense star flash flare during peak discharge
    if (flash > 0.15) {
      const fl = Math.round(coreR + 11 + flash * 17);
      for (let k = -fl - 2; k <= fl + 2; k++) {
        if (Math.abs(cx + k) > S - 8 || Math.abs(cy + k) > S - 8) continue;
        px(cx + k, cy - 2, 2); px(cx + k, cy + 2, 2);
        px(cx - 2, cy + k, 2); px(cx + 2, cy + k, 2);
      }
      for (let k = -fl; k <= fl; k++) {
        px(cx + k, cy - 1, 1); px(cx + k, cy, 1); px(cx + k, cy + 1, 1);
        px(cx - 1, cy + k, 1); px(cx, cy + k, 1); px(cx + 1, cy + k, 1);
      }
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beamcharge_mono;
}
]);
