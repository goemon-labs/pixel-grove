window.pixelBatch("2201-mono",[
function(){
const thunderstrike_mono = (() => {
  // 雷撃　12fps・36コマ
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
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function pxDith(x, y, d) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = bayerVal(ix, iy) < d ? 2 : 1;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r);
    const r2 = r * r;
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
  function seg(x0, y0, x1, y1, hw0, hw1, v, dith) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len, ny = dx / len;
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const hw = hw0 + (hw1 - hw0) * f;
      const bx = x0 + dx * f, by = y0 + dy * f;
      const hwi = Math.ceil(hw);
      for (let k = -hwi; k <= hwi; k++) {
        if (Math.abs(k) > hw + 0.15) continue;
        const ix = Math.round(bx + nx * k);
        const iy = Math.round(by + ny * k);
        if (dith >= 0) pxDith(ix, iy, dith);
        else px(ix, iy, v);
      }
    }
  }
  function boltPts(seed) {
    const ys = [14, 34, 54, 74, 95, 114];
    const xs = [78, 65, 92, 62, 91, 78];
    const pts = [];
    for (let i = 0; i < ys.length; i++) {
      const w = (i === 0 || i === ys.length - 1) ? 0 : Math.sin(seed + i * 2.4) * 5.2;
      pts.push([xs[i] + w, ys[i]]);
    }
    return pts;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const f1 = Math.exp(-Math.pow((u < 0.5 ? u : u - 1) / 0.08, 2));
    const f2 = Math.exp(-Math.pow((u - 0.32) / 0.085, 2));
    const flash = Math.min(1, f1 + f2 * 0.94);
    const seed = Math.floor(t / 3) * 1.9;
    const cx = 78, cy = 117;

    // 1. Expanding crisp elliptical discharge ring around base
    const ringU = (u * 1.5) % 1;
    const rx = 28 + ringU * 27;
    const ry = 9.5 + ringU * 9.5;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < 160; i++) {
        const a = (i / 160) * TAU;
        const back = Math.sin(a) < 0;
        if ((pass === 0) !== back) continue;
        if (ringU > 0.55 && Math.sin(a * 6 + t * 0.9) < (ringU - 0.52) * 1.8) continue;
        const jit = Math.sin(a * 10 + seed * 2) * (1.2 + ringU * 2.4);
        const ex = cx + Math.cos(a) * (rx + jit);
        const ey = cy + Math.sin(a) * (ry + jit * 0.36);
        const th = (back ? 2.6 : 4.0) * (0.78 + flash * 0.30);
        disc(ex, ey, th + 1.6, 2, -1);
      }
      for (let i = 0; i < 160; i++) {
        const a = (i / 160) * TAU;
        const back = Math.sin(a) < 0;
        if ((pass === 0) !== back) continue;
        if (ringU > 0.55 && Math.sin(a * 6 + t * 0.9) < (ringU - 0.52) * 1.8) continue;
        const jit = Math.sin(a * 10 + seed * 2) * (1.2 + ringU * 2.4);
        const ex = cx + Math.cos(a) * (rx + jit);
        const ey = cy + Math.sin(a) * (ry + jit * 0.36);
        const th = (back ? 2.1 : 3.4) * (0.78 + flash * 0.30);
        disc(ex, ey, th, 1, back ? 6 : 2);
        if (!back) disc(ex, ey - 0.6, Math.max(1.0, th * 0.55), 1, -1);
      }
    }

    // 2. Sharp jagged vertical lightning bolt pillar (tapered clean top entry!)
    const pts = boltPts(seed);
    const wMain = 6.2 + flash * 4.6;
    const hwTop = (i) => i === 0 ? wMain * 0.52 : wMain * (1 - i * 0.04);
    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], hwTop(i) + 3.2, hwTop(i + 1) + 3.2, 2, -1);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], hwTop(i) + 1.0, hwTop(i + 1) + 1.0, 1, 7);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], Math.max(2.0, hwTop(i) - 1.5), Math.max(2.0, hwTop(i + 1) - 1.5), 1, 2);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], Math.max(1.6, hwTop(i) - 3.6 + flash * 1.6), Math.max(1.6, hwTop(i + 1) - 3.4 + flash * 1.5), 1, -1);
    }
    // Crisp engraved zig-zag dark accents hugging outer bevel
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const off = (i & 1 ? 1 : -1) * (hwTop(i) * 0.48);
      seg(p0[0] + off, p0[1], p1[0] + off * 0.85, p1[1], 0.9, 0.4, 2, -1);
    }

    // 3. Sharp jagged side lightning forks
    const forks = [
      [1, -1, 26, 20],
      [2, 1, 27, 22],
      [3, -1, 22, 18],
      [4, 1, 20, 16],
    ];
    for (let b = 0; b < forks.length; b++) {
      const [idx, dir, dxLen, dyLen] = forks[b];
      if (flash < 0.25 && ((t + b * 4) % 10 > 4)) continue;
      const sx = pts[idx][0], sy = pts[idx][1];
      const mx = sx + dir * dxLen * 0.56;
      const my = sy + dyLen * 0.30;
      const ex = sx + dir * dxLen;
      const ey = sy + dyLen;
      seg(sx, sy, mx, my, 3.6, 2.4, 2, -1);
      seg(mx, my, ex, ey, 2.4, 1.1, 2, -1);
      seg(sx, sy, mx, my, 1.8, 1.1, 1, -1);
      seg(mx, my, ex, ey, 1.1, 0.5, 1, -1);
    }

    // 4. Radial angled impact rays near base
    const flareR = 9.5 + flash * 6.5;
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI + (i / 7) * Math.PI;
      const len = flareR * ((i & 1) ? 1.55 : 2.15);
      seg(cx, cy - 2, cx + Math.cos(a) * len, cy - 2 + Math.sin(a) * len * 0.72, 3.2, 0.9, 2, -1);
      seg(cx, cy - 2, cx + Math.cos(a) * len, cy - 2 + Math.sin(a) * len * 0.72, 1.6, 0.4, 1, -1);
    }
    disc(cx, cy - 2, flareR + 1.0, 1, 4);
    disc(cx, cy - 2, flareR * 0.72, 1, -1);

    // 5. Crisp diagonal spark streaks radiating from base
    for (let i = 0; i < 12; i++) {
      const life = (u * 2 + i * 0.13) % 1;
      const a = -Math.PI * 0.94 + (i / 11) * Math.PI * 0.88;
      const dist = 18 + life * 34;
      const sx = cx + Math.cos(a) * dist * 1.12;
      const sy = cy - 2 + Math.sin(a) * dist * 0.68 + life * life * 8;
      if (sx < 10 || sx > S - 11 || sy < 10 || sy > S - 11) continue;
      const sz = life < 0.4 ? 2.6 : 1.7;
      disc(sx, sy, sz + 1.1, 2, -1);
      disc(sx, sy, sz * 0.72, 1, -1);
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
return thunderstrike_mono;
},
function(){
const icepillar_mono = (() => {
  // 氷柱の出現　12fps・48コマ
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
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = v;
  }

  function drawCrystal(bx, by, h, halfW, lean, glintPos) {
    if (h < 12) return;
    const tx = bx + lean * h;
    const ty = by - h;
    const shoulderY = by - h * 0.62;
    const botY = by + 7;
    const minY = Math.max(4, Math.floor(ty - 2));
    const maxY = Math.min(S - 5, Math.ceil(botY + 2));

    function halfWidthAt(y) {
      if (y < ty || y > botY) return -1;
      if (y <= shoulderY) return halfW * ((y - ty) / Math.max(1, shoulderY - ty));
      if (y <= by) return halfW * (1 - 0.14 * ((y - shoulderY) / Math.max(1, by - shoulderY)));
      return halfW * 0.86 * (1 - 0.85 * ((y - by) / Math.max(1, botY - by)));
    }

    for (let y = minY; y <= maxY; y++) {
      const hw = halfWidthAt(y);
      if (hw <= 0) continue;
      const fracH = (by - y) / Math.max(1, h);
      const cx = bx + lean * Math.max(0, by - y);
      const xL = Math.round(cx - hw);
      const xR = Math.round(cx + hw);
      const ridgeX = cx - hw * 0.18;
      const rightRidgeX = cx + hw * 0.36;
      const border = y > maxY - 3 || y < minY + 2 ? 2 : 2;

      for (let x = xL; x <= xR; x++) {
        if (x < 4 || x >= S - 4) continue;
        if (x < xL + border || x > xR - border || y === minY || y === maxY) {
          grid[y * S + x] = 2;
          continue;
        }
        const b = bayerVal(x, y);
        let isBlack = false;
        if (x < ridgeX) {
          // Bright sunlit left facet: crisp snowy white with delicate rim flecks
          const d = (fracH > 0.55 ? 0.6 : 1.8) + ((x === xL + border) ? -2 : 0);
          isBlack = b < d;
          if (Math.abs(x - (xL + border + 1)) < 0.8) isBlack = false;
        } else if (x < rightRidgeX) {
          // Mid crystal face: clean gradient Bayer + bright white vertical ridge highlight
          let d = fracH > 0.68 ? 1.5 : fracH > 0.30 ? 3.8 : 6.2;
          if (Math.abs(x - ridgeX) < 2.2) d = 0; // pure white specular ridge
          else if (Math.abs(x - (ridgeX + 2.6)) < 0.8 && fracH < 0.72) d = 14;
          isBlack = b < d;
        } else {
          // Shaded deep right facet: engraved diagonal hatching + firm Bayer
          let d = fracH > 0.72 ? 8.2 : 10.6;
          if (((x - y) & 7) === 0 && fracH < 0.82) d += 4.5;
          if (Math.abs(x - rightRidgeX) < 1.9) d = 0.5; // crisp light inner crease
          if (x > xR - border - 2) d = 13.0;
          isBlack = b < d;
        }

        // Diagonal internal crystal fracture lines (woodcut etched white/black cuts)
        const dLine = (x - cx) * 0.6 + (y - shoulderY) * 0.8;
        if (Math.abs(dLine - 7.5) < 1.1 && x < rightRidgeX) isBlack = false;
        if (Math.abs(dLine - 9.2) < 0.75 && x < rightRidgeX && x > ridgeX) isBlack = true;
        if (Math.abs(dLine + 14.0) < 1.0 && x >= ridgeX) isBlack = true;
        if (Math.abs(dLine + 12.2) < 0.9 && x >= ridgeX && x < rightRidgeX + 4) isBlack = false;

        // Sharp pure-white tip gleam
        if (fracH > 0.87 && x <= ridgeX + 2.5) isBlack = false;

        // Traveling ridge glint sheen
        if (Math.abs(fracH - glintPos) < 0.085 && Math.abs(x - ridgeX) < 5.0) {
          isBlack = false;
        }
        grid[y * S + x] = isBlack ? 2 : 1;
      }
    }
    // Crisp black angled shoulder cap line & tip glint
    const sL = Math.round(bx + lean * (by - shoulderY) - halfW);
    const sR = Math.round(bx + lean * (by - shoulderY) + halfW);
    const sxR = Math.round(bx + lean * (by - shoulderY) + halfW * 0.36);
    for (let x = sL + 2; x < sR - 2; x++) {
      const sy = Math.round(shoulderY + (x > sxR ? -2 : 2) * Math.sin(((x - sL) / Math.max(1, sR - sL)) * Math.PI));
      if ((x & 3) !== 0) px(x, sy, 2);
    }
    px(tx, ty, 2);
    px(tx, ty + 1, 1);
  }

  function haloStar(x, y, r, isSnow) {
    const ix = Math.round(x), iy = Math.round(y);
    // Black halo first for crisp 1-bit readability
    for (let k = -r - 1; k <= r + 1; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    if (isSnow) {
      for (let d = -r + 1; d <= r - 1; d++) {
        px(ix + d, iy + d, 2); px(ix + d, iy - d, 2);
      }
    }
    for (let k = -r; k <= r; k++) {
      px(ix + k, iy, 1); px(ix, iy + k, 1);
    }
    if (isSnow && r >= 3) {
      px(ix - 2, iy - 2, 1); px(ix + 2, iy - 2, 1);
      px(ix - 2, iy + 2, 1); px(ix + 2, iy + 2, 1);
    }
  }

  function mistPuff(cx, cy, r) {
    const ri = Math.ceil(r + 2);
    const r2 = r * r;
    const ro2 = (r + 1.8) * (r + 1.8);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = Math.round(cy + dy);
      if (yy < 4 || yy >= S - 4) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > ro2) continue;
        const xx = Math.round(cx + dx);
        if (xx < 4 || xx >= S - 4) continue;
        if (d2 > r2) {
          if (grid[yy * S + xx] === 0) grid[yy * S + xx] = 2;
        } else {
          const d = dy > r * 0.25 ? 5.5 : 0.8;
          grid[yy * S + xx] = bayerVal(xx, yy) < d ? 2 : 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let emerge;
    if (u < 0.22) emerge = 1.0 - 0.03 * Math.sin((u / 0.22) * Math.PI);
    else if (u < 0.62) {
      const p = (u - 0.22) / 0.40;
      emerge = 1.0 - 0.44 * (p * p * (3 - 2 * p));
    } else if (u < 0.80) emerge = 0.56 + 0.04 * Math.sin(((u - 0.62) / 0.18) * Math.PI);
    else {
      const p = (u - 0.80) / 0.20;
      emerge = 0.56 + 0.44 * (1 - Math.pow(1 - p, 3));
    }

    const baseY = 126;
    const glintC = ((u * 2.1) + 0.55) % 1.2 - 0.1;
    const glintL = ((u * 2.1) + 0.25) % 1.2 - 0.1;
    const glintR = ((u * 2.1) + 0.85) % 1.2 - 0.1;

    // 1. Cold mist puffs curling at base
    const puffOff = (1 - emerge) * 12;
    const puffs = [
      [42, baseY - 4, 8.2], [114, baseY - 4, 7.8],
      [58, baseY + 3, 7.0], [98, baseY + 3, 7.0],
    ];
    for (let i = 0; i < puffs.length; i++) {
      const [p0, q0, r0] = puffs[i];
      mistPuff(p0 + Math.sin(u * TAU + i * 1.4) * 3.5, q0 - puffOff * 0.4, r0 + Math.sin(u * TAU * 2 + i) * 1.2);
    }

    // 2. Flanking left & right ice pillars
    drawCrystal(46, baseY, 81 * Math.min(1, emerge * 1.04), 18.5, -0.24, glintL);
    drawCrystal(110, baseY, 70 * Math.min(1, emerge * 0.96 + 0.04), 17.2, 0.26, glintR);

    // 3. Tall commanding center hexagonal ice pillar
    const hCenter = 106 * emerge;
    drawCrystal(78, baseY + 2, hCenter, 24.0, 0.02, glintC);

    // 4. Foreground crystalline splinters at base
    drawCrystal(58, baseY + 6, 31 * emerge + 9, 9.8, -0.22, glintC);
    drawCrystal(98, baseY + 6, 27 * emerge + 9, 9.2, 0.24, glintR);

    // 5. Floating engraved snowflake crystals & glints
    const motes = [
      [27, 62, 0.0, 1], [128, 49, 0.2, 1], [34, 98, 0.45, 0],
      [122, 93, 0.65, 0], [58, 29, 0.15, 0], [102, 24, 0.52, 1],
      [22, 37, 0.78, 0], [134, 71, 0.34, 0],
    ];
    for (let i = 0; i < motes.length; i++) {
      const [mx, my, ph, kind] = motes[i];
      const mu = (u + ph) % 1;
      const dy = Math.sin(mu * TAU) * 7.5;
      const dx = Math.cos(mu * TAU + i) * 3.5;
      const sz = Math.sin(mu * TAU) > 0.2 ? 5 : 3;
      haloStar(mx + dx, my + dy, sz, kind === 1);
    }

    // Heroic glint flash on center ridge
    if (u < 0.28 || u > 0.84) {
      haloStar(73, baseY - hCenter * 0.70, u < 0.14 || u > 0.90 ? 6 : 4, false);
    }

    // Clean crisp outer contour pass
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
return icepillar_mono;
},
function(){
const poisonmist_mono = (() => {
  // 毒霧　12fps・48コマ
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

  const baseLobes = [
    [-38, 16, 16.5, 0.0, 0],
    [-25, -13, 18.2, 1.2, 1],
    [-6, 22, 17.5, 2.3, 0],
    [9, -20, 19.6, 3.1, 1],
    [27, 9, 18.8, 4.1, 0],
    [42, 18, 14.5, 5.0, 1],
    [34, -11, 14.5, 2.6, 0],
    [-4, 2, 20.2, 0.7, 0],
  ];
  const bubbles = [
    [-27, 9, -38, 7.6, 0.00],
    [-2, 15, -45, 9.0, 0.25],
    [20, 11, -40, 7.2, 0.50],
    [36, 7, -29, 5.8, 0.75],
    [-38, 13, -23, 5.6, 0.40],
    [9, 22, -25, 6.6, 0.14],
  ];

  const lx = new Float32Array(8), ly = new Float32Array(8), lr2 = new Float32Array(8), lr = new Float32Array(8);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 75, cy = 89;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const b = baseLobes[i];
      lx[i] = cx + b[0] + Math.sin(phase + b[3]) * 4.5;
      ly[i] = cy + b[1] + Math.cos(phase + b[3] * 1.2) * 4.0;
      lr[i] = b[2] + Math.sin(phase * 2 + i) * 1.6;
      lr2[i] = lr[i] * lr[i];
      if (lx[i] - lr[i] < minX) minX = lx[i] - lr[i];
      if (lx[i] + lr[i] > maxX) maxX = lx[i] + lr[i];
      if (ly[i] - lr[i] < minY) minY = ly[i] - lr[i];
      if (ly[i] + lr[i] > maxY) maxY = ly[i] + lr[i];
    }

    const x0 = Math.max(6, Math.floor(minX - 2));
    const x1 = Math.min(S - 7, Math.ceil(maxX + 2));
    const y0 = Math.max(6, Math.floor(minY - 2));
    const y1 = Math.min(S - 7, Math.ceil(maxY + 2));
    const drift = u * 36;

    // 1. Billowing scalloped toxic mist cloud with crisp two-tone swirl marble
    for (let y = y0; y <= y1; y++) {
      const sy = Math.sin(y * 0.088 + phase);
      const ny = (y - (cy - 40)) / 80;
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        let bestMargin = -999, bestI = 0;
        for (let i = 0; i < 8; i++) {
          const dx = x - lx[i], dy = y - ly[i];
          const d2 = dx * dx + dy * dy;
          if (d2 > lr2[i] * 1.15) continue;
          const m = lr[i] - Math.sqrt(d2);
          if (m > bestMargin) { bestMargin = m; bestI = i; }
        }
        if (bestMargin < 0) continue;

        if (bestMargin < 2.4) {
          grid[row + x] = 2;
          continue;
        }
        const swirl =
          Math.sin((x - drift) * 0.11 + sy * 1.7) +
          Math.cos((y + x * 0.3) * 0.098 - phase) * 0.72;
        const isAcid = swirl > 0.30 || (baseLobes[bestI][4] === 1 && swirl > -0.20);
        const b = bayerVal(x, y);

        let d;
        if (isAcid) {
          // Bright venom highlight zones (clean airy white / light Bayer)
          if (bestMargin < 5.0 && ny > 0.42) d = 8.5;
          else if (swirl > 0.92 && ny < 0.65) d = 0.0;
          else if (ny > 0.78) d = 6.2;
          else d = 2.0 + ny * 2.2;
          // Crisp engraved rim line dividing toxic bands
          if (swirl > 0.25 && swirl < 0.40) d = 14.5;
        } else {
          // Deep poison purple zones (rich engraved dark Bayer + white crown rim!)
          if (ny < 0.32 && swirl < -0.55) d = 4.5;
          else if (ny > 0.74) d = 12.6;
          else d = 9.0 + ny * 2.5;
          // Subtle woodcut swirl contour lines inside darker mass
          if (((x + y * 2) & 7) === 0 && ny > 0.45) d += 3.0;
          if (bestMargin < 4.5 && ny < 0.38) d = 1.5; // crisp top rim highlight
        }
        grid[row + x] = b < d ? 2 : 1;
      }
    }

    // 2. Trailing wispy cloud puffs drifting right
    for (let k = 0; k < 2; k++) {
      const pu = (u + k * 0.5) % 1;
      const wx = cx + 46 + pu * 14;
      const wy = cy - 9 + k * 18 + Math.sin(pu * TAU) * 4.5;
      const wr = 7.4 * Math.sin(pu * Math.PI) + 1.4;
      if (wr < 2.2) continue;
      const ri = Math.ceil(wr + 2);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > wr + 1.6) continue;
          const xx = Math.round(wx + dx), yy = Math.round(wy + dy);
          if (d > wr - 0.5) px(xx, yy, 2);
          else {
            const dens = k === 1 ? (dy > 0 ? 5.5 : 1.5) : (dy > 0 ? 10.5 : 6.0);
            px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
          }
        }
      }
    }

    // 3. Rising glossy venom bubbles popping into sharp rings
    for (let i = 0; i < bubbles.length; i++) {
      const [bx0, by0, by1, br0, ph] = bubbles[i];
      const bu = (u + ph) % 1;
      const bx = cx + bx0 + Math.sin(bu * TAU + i) * 4.5 + bu * 6.5;
      const by = cy + by0 + (by1 - by0) * bu;
      if (bu < 0.80) {
        const br = br0 * (0.55 + 0.55 * (bu / 0.80));
        const ri = Math.ceil(br + 1.5);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > br + 0.9) continue;
            const xx = Math.round(bx + dx), yy = Math.round(by + dy);
            if (d > br - 1.5) px(xx, yy, 2);
            else if (dx < -br * 0.12 && dy < -br * 0.12 && d < br * 0.65) px(xx, yy, 1);
            else if (dy < br * 0.18) px(xx, yy, bayerVal(xx, yy) < 1.8 ? 2 : 1);
            else px(xx, yy, bayerVal(xx, yy) < 6.8 ? 2 : 1);
          }
        }
      } else {
        const pop = (bu - 0.80) / 0.20;
        const pr = br0 * (0.9 + pop * 1.15);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * TAU + i * 0.5;
          const dx = bx + Math.cos(ang) * pr;
          const dy = by + Math.sin(ang) * pr;
          const r = pop < 0.5 ? 2.4 : 1.5;
          for (let qy = -3; qy <= 3; qy++) {
            for (let qx = -3; qx <= 3; qx++) {
              const qd = Math.hypot(qx, qy);
              if (qd <= r) px(dx + qx, dy + qy, 1);
              else if (qd <= r + 1.2) px(dx + qx, dy + qy, 2);
            }
          }
        }
      }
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
return poisonmist_mono;
},
function(){
const holylight_mono = (() => {
  // 聖光　12fps・48コマ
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

  function featherMote(x, y, dir, scale) {
    const len = 4.6 + scale * 3.0;
    const pts = [];
    for (let i = -3; i <= 3; i++) {
      const f = i / 3;
      const fx = x + f * len * 0.65 * dir;
      const fy = y - f * len * 0.72 + Math.sin(f * Math.PI) * 1.6;
      const w = Math.max(0.8, (1 - f * f) * 2.8);
      pts.push([fx, fy, w]);
    }
    for (const [fx, fy, w] of pts) {
      const ri = Math.ceil(w + 1.5);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= (w + 1.2) * (w + 1.2)) px(fx + dx, fy + dy, 2);
        }
      }
    }
    for (const [fx, fy, w] of pts) {
      const ri = Math.ceil(w);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= w * w) px(fx + dx, fy + dy, 1);
        }
      }
    }
  }

  function crossStar(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let k = -r - 1; k <= r + 1; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    for (let k = -r; k <= r; k++) {
      px(ix + k, iy, 1); px(ix, iy + k, 1);
    }
  }

  const feathers = [
    [-18, 0.05, 1], [16, 0.28, -1], [-5, 0.48, 1], [22, 0.68, -1],
    [-24, 0.84, 1], [7, 0.16, -1], [-11, 0.62, 1],
  ];
  const ribbons = [
    [-1, 36.5, 31, 121, 0.0, 4.0],
    [1, 36.5, 27, 125, 1.5, 4.0],
    [-1, 48.0, 46, 110, 2.8, 2.8],
    [1, 48.0, 44, 112, 4.1, 2.8],
  ];
  const stars = [
    [31, 40, 0.1], [123, 49, 0.4], [27, 94, 0.7], [127, 100, 0.9], [52, 24, 0.55], [105, 29, 0.22],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 78, topY = 16, botY = 136;
    const breathe = Math.sin(phase) * 0.5 + 0.5;
    const sidePulse = Math.sin(phase * 2 + 0.7) * 0.5 + 0.5;

    // 1. Waisted heavenly pillar with pure white radiant core & engraved vertical rays
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const waist = 0.86 + 0.34 * Math.pow(ny, 1.8) + 0.26 * Math.pow(1 - ny, 2.2);
      const hw = Math.round((22.5 + breathe * 2.5) * waist);
      const row = y * S;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = Math.abs(x - cx);
        const rn = dx / Math.max(1, hw);
        const ray = Math.sin((x - cx) * 0.40 + Math.sin(phase) * 0.5) * 0.5 + 0.5;
        if ((ny < 0.05 || ny > 0.95) && rn > 0.65 && bayerVal(x, y) > 7) continue;
        if (dx >= hw - 1) {
          if (ny < 0.06 || ny > 0.94) { if ((y & 1) === 0) grid[row + x] = 2; }
          else grid[row + x] = 2;
          continue;
        }
        let d;
        if (rn < 0.35 + breathe * 0.08) d = 0.0;
        else if (rn < 0.58) d = ray > 0.45 ? 0.0 : 2.0;
        else if (rn < 0.80) d = ray > 0.5 ? 2.5 : 5.5;
        else d = 9.0 + (rn - 0.80) * 18;
        if ((ny < 0.08 || ny > 0.92) && rn < 0.6) d = Math.max(0, d - 1.5);
        grid[row + x] = bayerVal(x, y) < d ? 2 : 1;
      }
    }

    // 2. Flanking gently blinking outer light bands
    for (let r = 0; r < ribbons.length; r++) {
      const [side, dist, y0, y1, ph, baseW] = ribbons[r];
      const glow = 0.5 + 0.5 * Math.sin(phase * 2 + ph);
      const shrink = (1 - glow) * 10;
      const ys = Math.round(y0 + shrink), ye = Math.round(y1 - shrink);
      const rx = cx + side * (dist + (r >= 2 ? glow * 2.5 : 0));
      for (let y = ys; y <= ye; y++) {
        const ny = (y - ys) / Math.max(1, ye - ys);
        const w = Math.sin(ny * Math.PI) * baseW;
        const hw = Math.max(1, Math.round(w));
        for (let dx = -hw - 1; dx <= hw + 1; dx++) {
          const ad = Math.abs(dx);
          if (ad >= hw) { px(rx + dx, y, 2); continue; }
          const d = ad === 0 ? 0.0 : (glow > 0.55 ? 2.2 : 5.5);
          px(rx + dx, y, bayerVal(Math.round(rx + dx), y) < d ? 2 : 1);
        }
      }
    }

    // 3. Soft shimmering base halo ellipse
    const baseRx = 40 + sidePulse * 5.5;
    for (let i = 0; i < 128; i++) {
      const a = (i / 128) * TAU;
      const back = Math.sin(a) < 0;
      const ex = cx + Math.cos(a) * baseRx;
      const ey = 129 + Math.sin(a) * 8.5;
      const th = back ? 2.2 : 3.2;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > th + 1.3) continue;
          const xx = Math.round(ex + dx), yy = Math.round(ey + dy);
          if (d > th) { if (grid[yy * S + xx] === 0) px(xx, yy, 2); }
          else px(xx, yy, back ? (bayerVal(xx, yy) < 5 ? 2 : 1) : 1);
        }
      }
    }

    // 4. Sculpted rising luminous feathers inside the beam
    for (let i = 0; i < feathers.length; i++) {
      const [fx0, ph, dir] = feathers[i];
      const fu = (u + ph) % 1;
      const fx = cx + fx0 + Math.sin(fu * TAU * 1.5 + i) * 5.5;
      const fy = botY - 18 - fu * (botY - topY - 36);
      featherMote(fx, fy, dir, Math.sin(fu * Math.PI));
    }

    // 5. Flanking 4-point cross-stars
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, ph] = stars[i];
      const sGlow = Math.sin((u + ph) * TAU) * 0.5 + 0.5;
      crossStar(sx, sy + Math.sin(phase + i) * 4.2, sGlow > 0.55 ? 5 : 3);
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
return holylight_mono;
},
function(){
const darkvortex_mono = (() => {
  // 闇の渦　12fps・48コマ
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
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  // Precompute polar LUT relative to center (78, 78) for blazing fast <0.5ms rendering!
  const cx = 78, cy = 78;
  const radLUT = new Float32Array(S * S);
  const angLUT = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    const dy = y - cy;
    const row = y * S;
    for (let x = 0; x < S; x++) {
      const dx = x - cx;
      radLUT[row + x] = Math.hypot(dx, dy);
      let a = Math.atan2(dy, dx);
      if (a < 0) a += TAU;
      angLUT[row + x] = a;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    out.fill(0);

    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const coreR = 16.5 + pulse * 3.8;
    const maxR = 62.0;
    const INV_MAX = 1 / (maxR - coreR);

    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      const by = (y & 3) << 2;
      for (let x = 12; x < S - 12; x++) {
        const i = row + x;
        const r = radLUT[i];
        if (r > maxR + 3.0) continue;

        const a = angLUT[i];
        const b = BAYER[by | (x & 3)];

        // 1. Central abyssal black void + jagged pure-white event horizon rim
        const wob = Math.sin((a + phase * 1.5) * 4) * 1.5 + Math.cos((a - phase) * 8) * 0.6;
        if (r < coreR + 6.5 + wob) {
          if (r < coreR - 1.2 + wob * 0.5) {
            out[i] = 2;
          } else if (r < coreR + 0.8 + wob * 0.5) {
            out[i] = b < 11 ? 2 : 1;
          } else if (r < coreR + 3.8 + wob * 0.5) {
            out[i] = Math.sin((a + phase) * 6) > -0.45 ? 1 : (b < 3 ? 2 : 1);
          } else if (r < coreR + 5.6 + wob * 0.5) {
            out[i] = b < 9 ? 2 : 1;
          } else {
            out[i] = 2;
          }
          continue;
        }

        // 2. Four swirling engraved logarithmic arms pulling inward
        const p = (maxR - r) * INV_MAX; // 0 = outer tip, 1 = inner core
        if (p < 0 || p > 1) continue;
        // Twist spiral coordinate: 4 arms sweeping sharply inward
        const twist = a - p * 3.1 + phase;
        const armWave = Math.sin(twist * 4);
        const armWidth = 0.08 + Math.sin(p * Math.PI) * 0.72;
        const armMask = armWave - (1 - armWidth * 1.15);

        if (armMask > -0.22) {
          // Crisp 2px outer black ink border
          if (armMask < 0.0) {
            out[i] = 2;
          } else if (armMask < 0.24 && p > 0.12 && p < 0.90) {
            // Crisp bright white leading edge cutting cleanly through the dark vortex!
            out[i] = 1;
          } else if (armMask < 0.52) {
            // Engraved woodcut mid-dark Bayer tone
            out[i] = b < (p > 0.55 ? 6.5 : 9.0) ? 2 : 1;
          } else {
            // Deep swirling outer ink band with subtle white speed grooves
            const groove = Math.sin(twist * 16 + p * 8);
            if (groove > 0.86) out[i] = 1;
            else out[i] = b < 11.8 ? 2 : 1;
          }
          continue;
        }

        // 3. Delicate flying shadow wind streaks spiraling between arms
        const streak = Math.sin(twist * 8 + Math.sin(phase) * 0.5);
        if (streak > 0.90 && r > coreR + 8 && r < maxR - 2) {
          const dash = Math.sin(p * 18 - phase * 3);
          if (dash > 0.25) out[i] = dash > 0.65 ? 1 : 2;
        }
      }
    }

    // 4. Tiny sharp spiraling diamond sparks being pulled into the void
    for (let i = 0; i < 6; i++) {
      const pu = (u * 2 + i * 0.166) % 1;
      const r = 61 - pu * 39;
      const a = i * 1.05 - phase * 1.5 + pu * 2.2;
      const sx = Math.round(cx + Math.cos(a) * r);
      const sy = Math.round(cy + Math.sin(a) * r);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d <= 1) out[(sy + dy) * S + (sx + dx)] = 1;
          else if (d <= 3 && out[(sy + dy) * S + (sx + dx)] === 0) out[(sy + dy) * S + (sx + dx)] = 2;
        }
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
return darkvortex_mono;
},
function(){
const magiccircle_mono = (() => {
  // 魔法陣　12fps・48コマ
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
  const cx = 80, cy = 80, tiltY = 0.64;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function proj(r, ang) { return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * tiltY]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(x, y, r, v, dith) {
    const ri = Math.ceil(r);
    const r2 = r * r;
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
  function line(x0, y0, x1, y1, r, v, dith) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      disc(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, v, dith);
    }
  }
  function ring(r, w, dith) {
    const steps = Math.ceil(r * 4.5);
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const p = proj(r, a);
      disc(p[0], p[1], w + 1.4, 2, -1);
    }
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const p = proj(r, a);
      disc(p[0], p[1], w, 1, dith);
    }
  }
  function flare(x, y, sz) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let k = -sz - 1; k <= sz + 1; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    for (let k = -sz; k <= sz; k++) {
      px(ix + k, iy, 1); px(ix, iy + k, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const rotOuter = phase;
    const rotInner = -phase;

    // 1. Subtle engraved shadow plate between outer and inner ring
    for (let y = 34; y <= 126; y++) {
      const dy = (y - cy) / tiltY;
      for (let x = 12; x <= 148; x++) {
        const dx = x - cx;
        const r = Math.hypot(dx, dy);
        if (r > 52.5 && r < 64.5) {
          grid[y * S + x] = bayerVal(x, y) < 10.5 ? 2 : 1;
        }
      }
    }

    // 2. Outer double rings (white outer ring, crisp inner ring)
    ring(65.0, 2.8, 0);
    ring(52.5, 2.6, 5);
    ring(45.5, 2.2, 1);

    // 3. Rotating geometric radial ticks and diamond runes (no text!)
    for (let i = 0; i < 12; i++) {
      const a = rotOuter + (i / 12) * TAU;
      const p0 = proj(54.0, a);
      const p1 = proj(63.2, a);
      line(p0[0], p0[1], p1[0], p1[1], 1.8, 2, -1);
      line(p0[0], p0[1], p1[0], p1[1], 1.0, 1, (i & 1) ? 4 : 0);
      const pm = proj(58.8, a + TAU / 24);
      disc(pm[0], pm[1], (i & 1) ? 2.4 : 3.2, 2, -1);
      disc(pm[0], pm[1], (i & 1) ? 1.3 : 2.0, 1, -1);
    }

    // 4. Counter-rotating hexagram (two distinct interlocking triangles)
    const verts = [];
    for (let i = 0; i < 6; i++) {
      verts.push(proj(44.5, rotInner + (i / 6) * TAU - Math.PI / 2));
    }
    // Triangle B (Bayer-shaded engraved band)
    for (let i = 0; i < 3; i++) {
      const a = verts[(1 + i * 2) % 6];
      const b = verts[(1 + ((i + 1) % 3) * 2) % 6];
      line(a[0], a[1], b[0], b[1], 3.8, 2, -1);
      line(a[0], a[1], b[0], b[1], 2.2, 1, 6);
      line(a[0], a[1], b[0], b[1], 0.9, 1, 0);
    }
    // Triangle A (pure luminous white band with crisp black rim)
    for (let i = 0; i < 3; i++) {
      const a = verts[(i * 2) % 6];
      const b = verts[(((i + 1) % 3) * 2) % 6];
      line(a[0], a[1], b[0], b[1], 4.0, 2, -1);
      line(a[0], a[1], b[0], b[1], 2.3, 1, 0);
    }

    // 5. Central geometric core ring & pulsing white core
    ring(15.2, 2.2, 0);
    const cr = 5.2 + Math.sin(phase * 2) * 1.2;
    disc(cx, cy, cr + 1.8, 2, -1);
    disc(cx, cy, cr, 1, -1);

    // 6. Six vertex medallions twinkling sequentially
    for (let i = 0; i < 6; i++) {
      const vx = verts[i][0], vy = verts[i][1];
      const wave = Math.sin(phase * 2 - (i / 6) * TAU) * 0.5 + 0.5;
      disc(vx, vy, 5.2, 2, -1);
      disc(vx, vy, 3.3, 1, wave > 0.5 ? 0 : 6);
      if (wave > 0.65) flare(vx, vy, wave > 0.85 ? 7 : 5);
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
return magiccircle_mono;
},
function(){
const multislash_mono = (() => {
  // 連続斬撃　12fps・36コマ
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
    const ri = Math.ceil(r);
    const r2 = r * r;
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
  function flare(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let k = -r - 2; k <= r + 2; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    for (let k = -r; k <= r; k++) {
      px(ix + k, iy, 1); px(ix, iy + k, 1);
    }
    disc(ix, iy, 2.2, 1, -1);
  }

  // Three long sweeping crossing slash arcs (heroic frame 0 readability!)
  const slashes = [
    [22, 126, 134, 27, -24, 9.2, 0.00], // SW -> NE
    [26, 25, 131, 128, 22, 8.6, 0.33],  // NW -> SE
    [131, 56, 24, 98, -25, 8.2, 0.67],  // horizontal sweeping cut
  ];

  function drawArc(sl, pulse) {
    const [x0, y0, x1, y1, bow, baseW] = sl;
    const head = 0.80 + pulse * 0.20;
    const tail = (1 - pulse) * 0.14;
    const steps = 110;
    const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;

    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tail || s > head) continue;
      const loc = (s - tail) / Math.max(0.1, head - tail);
      const tt = s * 2 - 1;
      const arch = (1 - tt * tt) * bow;
      const bx = mx + dx * 0.5 * tt + nx * arch;
      const by = my + dy * 0.5 * tt + ny * arch;
      const env = Math.sin(Math.pow(loc, 0.78) * Math.PI);
      const w = baseW * env * (0.62 + 0.44 * pulse);
      if (w < 0.7) continue;
      disc(bx, by, w + 1.8, 2, -1);
    }
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tail || s > head) continue;
      const loc = (s - tail) / Math.max(0.1, head - tail);
      const tt = s * 2 - 1;
      const arch = (1 - tt * tt) * bow;
      const bx = mx + dx * 0.5 * tt + nx * arch;
      const by = my + dy * 0.5 * tt + ny * arch;
      const env = Math.sin(Math.pow(loc, 0.78) * Math.PI);
      const w = baseW * env * (0.62 + 0.44 * pulse);
      if (w < 1.0) continue;
      disc(bx, by, w * 0.92, 1, pulse > 0.45 ? 3.5 : 7.5);
    }
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tail || s > head) continue;
      const loc = (s - tail) / Math.max(0.1, head - tail);
      const tt = s * 2 - 1;
      const arch = (1 - tt * tt) * bow;
      const bx = mx + dx * 0.5 * tt + nx * arch;
      const by = my + dy * 0.5 * tt + ny * arch;
      const env = Math.sin(Math.pow(loc, 0.78) * Math.PI);
      const w = baseW * env * (0.62 + 0.44 * pulse);
      if (w < 1.0) continue;
      disc(bx + nx * 1.2, by + ny * 1.2, w * 0.52, 1, pulse > 0.4 ? 0 : 2.5);
      if (w > 4.2 && (i % 6 === 0)) {
        px(bx - nx * (w * 0.5), by - ny * (w * 0.5), 2);
      }
    }
    if (pulse > 0.50) {
      const tt = head * 2 - 1;
      const arch = (1 - tt * tt) * bow;
      flare(mx + dx * 0.5 * tt + nx * arch, my + dy * 0.5 * tt + ny * arch, 7);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < 3; i++) {
      const dist = ((u - slashes[i][6]) % 1 + 1) % 1;
      const pulse = Math.pow(Math.max(0, Math.cos(dist * Math.PI)), 1.9) * 0.78 + 0.22;
      drawArc(slashes[i], pulse);
    }

    const cross = Math.pow(Math.abs(Math.sin(u * Math.PI * 3)), 2.5);
    disc(78, 78, 5.8 + cross * 3.8, 2, -1);
    disc(78, 78, 3.8 + cross * 2.8, 1, -1);
    flare(78, 78, 7 + Math.round(cross * 9));

    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.166) % 1;
      const a = (i / 6) * TAU + 0.35;
      const r = 24 + su * 34;
      const sx = 78 + Math.cos(a) * r;
      const sy = 78 + Math.sin(a) * r;
      disc(sx, sy, su < 0.45 ? 3.2 : 2.2, 2, -1);
      disc(sx, sy, su < 0.45 ? 1.8 : 1.0, 1, -1);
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
return multislash_mono;
},
function(){
const blastwave_mono = (() => {
  // 爆発衝撃　12fps・36コマ
  const S = 160;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 80, cy = 80;
  const radLUT = new Float32Array(S * S);
  const angLUT = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    const dy = y - cy, row = y * S;
    for (let x = 0; x < S; x++) {
      const dx = x - cx;
      radLUT[row + x] = Math.hypot(dx, dy);
      angLUT[row + x] = Math.atan2(dy, dx);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.34) % 1;
    out.fill(0);

    let ringR, ringThick, coreR, gather = 0;
    if (p < 0.72) {
      const k = p / 0.72;
      const ease = 1 - Math.pow(1 - k, 2.2);
      ringR = 19 + ease * 31;
      ringThick = 10.5 * (1 - k * 0.56);
      coreR = 24.5 * (1 - k * 0.40);
    } else {
      const k = (p - 0.72) / 0.28;
      gather = k;
      ringR = 50 - k * 26;
      ringThick = 4.6 * (1 - k * 0.30);
      coreR = 14.5 + k * 10;
    }

    const breakPhase = p > 0.56 && p < 0.84;

    for (let y = 10; y < S - 10; y++) {
      const row = y * S;
      const by = (y & 3) << 2;
      for (let x = 10; x < S - 10; x++) {
        const i = row + x;
        const d = radLUT[i];
        if (d > ringR + ringThick + 13) continue;
        const a = angLUT[i];
        const b = BAYER[by | (x & 3)];

        // 1. Sharp toothed outer explosive shock ring
        const spike = Math.pow(Math.abs(Math.sin(a * 6 + 0.4)), 2.2) * (p < 0.72 ? 10.5 : 5.5);
        const rMid = ringR + spike;
        const dr = d - rMid;
        let showRing = true;
        let th = ringThick + (spike > 4 ? 1.6 : 0);
        if (breakPhase) {
          const arc = Math.sin(a * 8 + t * 0.45);
          if (arc < -0.22) showRing = false;
          else th *= Math.max(0.32, Math.min(1, (arc + 0.22) * 1.4));
        }

        if (showRing && Math.abs(dr) <= th + 2.0) {
          const adr = Math.abs(dr);
          if (adr > th) out[i] = 2;
          else {
            // Bright white inner shock lip -> light orange Bayer -> darker outer rim!
            const grad = (dr + th) / (2 * th); // 0 = inner hot edge, 1 = outer cool flame edge
            let dens;
            if (grad < 0.26) dens = 0;
            else if (grad < 0.52) dens = 3.0;
            else if (grad < 0.78) dens = 7.2;
            else dens = 10.8;
            out[i] = b < dens ? 2 : 1;
          }
          continue;
        }

        // 2. Incandescent razor 8-point starburst core
        const rays = Math.pow(Math.abs(Math.cos(a * 4)), 4.0);
        const lim = coreR + rays * (gather > 0 ? 7.5 : 13.5);
        if (d <= lim + 2.2) {
          if (d > lim) out[i] = 2;
          else {
            const f = d / Math.max(1, lim);
            const dens = f < 0.42 ? 0 : f < 0.62 ? 2.2 : f < 0.80 ? 5.8 : 9.8;
            out[i] = b < dens ? 2 : 1;
          }
        }
      }
    }

    // 3. Sharp flying ember streaks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.18;
      const dist = p < 0.75
        ? 22 + (p / 0.75) * 40 + (i & 1) * 3.5
        : 62 - ((p - 0.75) / 0.25) * 34;
      const rSafe = Math.min(64, Math.max(16, dist));
      const sx = Math.round(cx + Math.cos(a) * rSafe);
      const sy = Math.round(cy + Math.sin(a) * rSafe);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dd = dx * dx + dy * dy;
          if (dd <= 3.0) out[(sy + dy) * S + (sx + dx)] = 1;
          else if (dd <= 9.0) out[(sy + dy) * S + (sx + dx)] = 2;
        }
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
return blastwave_mono;
},
function(){
const healaura_mono = (() => {
  // 回復オーラ　12fps・48コマ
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
    const ri = Math.ceil(r);
    const r2 = r * r;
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
  function starMote(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let k = -r - 1; k <= r + 1; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    for (let k = -r; k <= r; k++) {
      px(ix + k, iy, 1); px(ix, iy + k, 1);
    }
  }

  function drawRibbon(frontPass, phase, strandOff) {
    const samples = 190;
    const cx = 78, topY = 26, botY = 135;
    // Ink contour pass first so crossing ribbons read cleanly
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const ang = s * TAU * 1.85 - phase + strandOff;
      const z = Math.sin(ang);
      if (frontPass ? z < 0 : z >= 0) continue;
      const rx = 46 - s * 11;
      const env = Math.sin(Math.pow(s, 0.72) * Math.PI);
      const th = (frontPass ? 5.2 : 3.5) * (0.42 + 0.65 * env);
      if (th < 1.1) continue;
      disc(cx + Math.cos(ang) * rx, botY - s * (botY - topY), th + 1.6, 2, -1);
    }
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const ang = s * TAU * 1.85 - phase + strandOff;
      const z = Math.sin(ang);
      if (frontPass ? z < 0 : z >= 0) continue;
      const rx = 46 - s * 11;
      const x0 = cx + Math.cos(ang) * rx;
      const y0 = botY - s * (botY - topY);
      const env = Math.sin(Math.pow(s, 0.72) * Math.PI);
      const th = (frontPass ? 5.2 : 3.5) * (0.42 + 0.65 * env);
      if (th < 1.1) continue;
      if (frontPass) {
        disc(x0, y0, th, 1, 5);
        disc(x0, y0 - 0.8, Math.max(0.9, th * 0.68), 1, 0);
      } else {
        disc(x0, y0, th, 1, 10);
        disc(x0, y0 - 0.6, Math.max(0.7, th * 0.45), 1, 5);
      }
    }
  }

  const motes = [
    [-36, 0.05], [36, 0.25], [-16, 0.45], [20, 0.65],
    [0, 0.85], [-43, 0.55], [43, 0.15], [9, 0.35],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    drawRibbon(false, phase, 0);
    drawRibbon(false, phase, Math.PI);

    // Rising glowing inner healing orbs
    for (let i = 0; i < 8; i++) {
      const pu = (u + i * 0.125) % 1;
      const wx = 78 + Math.sin(pu * TAU * 1.5 + i * 2.1) * 21;
      const wy = 126 - pu * 98;
      const wr = 3.2 * Math.sin(pu * Math.PI) + 1.2;
      disc(wx, wy, wr + 1.4, 2, -1);
      disc(wx, wy, wr, 1, pu < 0.4 ? 2 : 0);
    }

    drawRibbon(true, phase, 0);
    drawRibbon(true, phase, Math.PI);

    // Free drifting cross-star sparkles
    for (let i = 0; i < motes.length; i++) {
      const [m0, ph] = motes[i];
      const mu = (u + ph) % 1;
      const mx = 78 + m0 * (1 - mu * 0.22) + Math.sin(mu * TAU + i) * 4.5;
      const my = 125 - mu * 105;
      if (mu > 0.16 && mu < 0.80) {
        starMote(mx, my, (i & 1) === 0 ? 5 : 3);
      } else {
        disc(mx, my, 2.8, 2, -1);
        disc(mx, my, 1.5, 1, -1);
      }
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
return healaura_mono;
},
function(){
const levelupglow_mono = (() => {
  // レベルアップ光　12fps・48コマ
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
    const ri = Math.ceil(r);
    const r2 = r * r;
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
  function drawStar(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let k = -r - 1; k <= r + 1; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    for (let k = -r; k <= r; k++) {
      px(ix + k, iy, 1); px(ix, iy + k, 1);
    }
  }
  function drawHaloHalf(cy, rx, ry, front, flashAmt) {
    const steps = 150;
    const th = front ? 4.4 : 3.0;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      disc(78 + Math.cos(a) * rx, cy + z * ry, th + 1.6, 2, -1);
    }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      const x0 = 78 + Math.cos(a) * rx;
      const y0 = cy + z * ry;
      const dith = flashAmt > 0.55 ? 0 : (front ? 3.8 : 8.5);
      disc(x0, y0, th, 1, dith);
      if (front) disc(x0, y0 - 1.2, th * 0.45, 1, 0);
    }
  }

  const stars = [
    [-42, 0.05], [42, 0.22], [-31, 0.42], [33, 0.58],
    [-49, 0.75], [49, 0.90], [-18, 0.32], [20, 0.70],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 78, topY = 16, botY = 136;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;

    const rings = [0, 1, 2].map(i => {
      const ru = (u + i / 3) % 1;
      return {
        ryPos: botY - 11 - ru * (botY - topY - 26),
        rx: 46 + Math.sin(ru * Math.PI) * 8.2,
        ry: 12.0,
        flash: Math.pow(Math.max(0, Math.sin((ru - 0.35) * Math.PI)), 2),
      };
    });

    // 1. Back halves of the 3 rising blessing halos
    for (const r of rings) drawHaloHalf(r.ryPos, r.rx, r.ry, false, r.flash);

    // 2. Central radiant vertical pillar
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const endFade = Math.min(ny / 0.14, (1 - ny) / 0.14, 1);
      const hw = Math.round((19.5 + pulse * 3.0) * (0.45 + 0.55 * endFade));
      const row = y * S;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = Math.abs(x - cx);
        const rn = dx / Math.max(1, hw);
        if (dx >= hw - 1) { grid[row + x] = 2; continue; }
        let d;
        if (rn < 0.36) d = 0;
        else if (rn < 0.62) d = 2.0;
        else if (rn < 0.84) d = 5.5;
        else d = 9.0;
        grid[row + x] = bayerVal(x, y) < d ? 2 : 1;
      }
    }

    // 3. Front halves of the 3 stacked rings (crisp occlusion!)
    for (const r of rings) drawHaloHalf(r.ryPos, r.rx, r.ry, true, r.flash);

    // 4. Twinkling ascending stars
    for (let i = 0; i < stars.length; i++) {
      const [sx0, ph] = stars[i];
      const su = (u + ph) % 1;
      const sx = cx + sx0 + Math.sin(su * TAU + i) * 3.2;
      const sy = botY - 18 - su * (botY - topY - 26);
      if (su > 0.15 && su < 0.80) drawStar(sx, sy, (i & 1) === 0 ? 5 : 3);
      else { disc(sx, sy, 2.8, 2, -1); disc(sx, sy, 1.5, 1, -1); }
    }

    // Crown flare at apex
    drawStar(cx, topY + 5, pulse > 0.45 ? 7 : 5);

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
return levelupglow_mono;
}
]);
