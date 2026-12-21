window.pixelBatch("2861-mono",[
function(){
const gamingchair_mono = (() => {
  // ゲーミングチェア　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function fillRoundRect(x0, y0, x1, y1, r, fn) {
    const ix0 = Math.max(2, Math.floor(x0)), ix1 = Math.min(size - 3, Math.ceil(x1));
    const iy0 = Math.max(2, Math.floor(y0)), iy1 = Math.min(size - 3, Math.ceil(y1));
    for (let y = iy0; y <= iy1; y++) {
      const row = y * size;
      for (let x = ix0; x <= ix1; x++) {
        const cx = Math.max(x0 + r, Math.min(x1 - r, x));
        const cy = Math.max(y0 + r, Math.min(y1 - r, y));
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) {
          if (d > r - 1.9) buf[row + x] = 2;
          else {
            const c = fn(x, y);
            if (c) buf[row + x] = c;
          }
        }
      }
    }
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function shadeLeather(x, y, dens) {
    return bayer[y & 3][x & 3] < dens ? 2 : 1;
  }

  function shadeRed(x, y, dens) {
    // Crisp diagonal hatch accent for crimson racing bolsters & pillows
    const h = ((x + y) & 3) === 0 ? 2.4 : 0;
    return bayer[y & 3][x & 3] < (dens + h) ? 2 : 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const recline = (0.5 - 0.5 * Math.cos(ph + 0.5)) * 7.8;
    const swivel = Math.sin(ph + 0.5) * 4.5;
    const cx = 78.0;

    // 1. Five-star caster base + wheels
    const hubX = cx, hubY = 122.0;
    const legs = [[-33.5, 9.5], [-16.0, 16.0], [3.2, 16.8], [21.5, 12.2], [35.5, 4.8]];
    for (const [lx, ly] of legs) {
      const ex = hubX + lx + swivel * 0.25;
      const ey = hubY + ly;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 4.7) {
            plot(ex + dx, ey + 5.2 + dy, d > 3.2 ? 2 : (d < 1.8 ? 1 : shadeLeather(Math.round(ex + dx), Math.round(ey + dy), 9.5)));
          }
        }
      }
      for (let i = 0; i <= 42; i++) {
        const u = i / 42;
        const px = hubX + (ex - hubX) * u;
        const py = hubY - 3.0 + (ey - hubY + 3.0) * u;
        plot(px, py - 2.6, 2);
        plot(px, py - 1.5, 1);
        plot(px, py - 0.4, shadeLeather(Math.round(px), Math.round(py), 7.8));
        plot(px, py + 0.8, 2);
        plot(px, py + 2.0, 2);
      }
    }
    // Central gas-lift cylinder
    for (let y = 95; y <= 123; y++) {
      for (let x = hubX - 5.5; x <= hubX + 5.5; x++) {
        const dx = x - hubX;
        const d = dx < -1.5 ? 1.5 : (dx > 2.2 ? 12.5 : 7.8);
        plot(x, y, Math.abs(dx) > 4.2 ? 2 : shadeLeather(Math.round(x), y, d));
      }
    }
    fillRoundRect(cx - 17, 89, cx + 17, 99, 3, (x, y) => y < 92 ? shadeLeather(x, y, 3.0) : shadeLeather(x, y, 11.2));

    // 2. Back armrest
    const rArmX = cx + 27.0 + swivel * 0.6;
    for (let y = 69; y <= 89; y++) {
      plot(rArmX - 3, y, 2); plot(rArmX - 2, y, 1);
      plot(rArmX - 1, y, shadeLeather(Math.round(rArmX), y, 8.5));
      plot(rArmX + 1, y, 2); plot(rArmX + 2, y, 2);
    }
    fillRoundRect(rArmX - 10, 64, rArmX + 10, 70.5, 2.8, (x, y) => y < 66.5 ? shadeLeather(x, y, 2.2) : shadeLeather(x, y, 10.2));

    // 3. Reclining high bucket backrest
    const pivotY = 85.0;
    for (let j = 0; j <= 68; j++) {
      const u = j / 68;
      const y = pivotY - j;
      const shiftX = -u * (7.5 + recline) + swivel * (0.4 + u * 0.4);
      const hw = u < 0.25 ? 22.8 - u * 8.6 :
                 u < 0.65 ? 20.6 + (u - 0.25) * 20.5 :
                 u < 0.85 ? 28.8 - (u - 0.65) * 43.0 :
                            20.2 - (u - 0.85) * 30.0;
      const bCx = cx - 4.0 + shiftX;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const x = Math.round(bCx + i);
        if (x < 2 || x >= size - 2) continue;
        const ni = i / Math.max(1, hw);
        let c = 1;
        if (Math.abs(ni) > 0.92 || j === 0 || j === 68) {
          c = 2;
        } else if (Math.abs(ni) > 0.64) {
          // Racing red bolsters (medium halftone + diagonal hatch)
          const dens = ni < 0 ? (u > 0.4 ? 3.2 : 5.4) : 7.8;
          c = shadeRed(x, y, dens);
        } else if (Math.abs(Math.abs(ni) - 0.62) < 0.05) {
          c = 2; // crisp stitched seam
        } else if (u > 0.66 && u < 0.77 && Math.abs(Math.abs(ni) - 0.32) < 0.13) {
          c = 2; // harness cutout holes
        } else if (u > 0.2 && u < 0.6 && Math.abs((j % 11) - 5.5) < 0.85 && Math.abs(ni) < 0.56) {
          c = 2; // quilted horizontal ribs
        } else {
          // Black leather center (structured engraving 7.5..12.2 so it never crushes)
          const dens = ni < -0.25 ? 7.2 : (ni > 0.3 ? 11.8 : 9.6);
          c = shadeLeather(x, y, dens);
        }
        buf[y * size + x] = c;
      }
    }

    // Headrest red pillow
    const hCx = cx - 4.0 - (7.5 + recline) * 0.88 + swivel * 0.75;
    fillRoundRect(hCx - 15.0, 22.5, hCx + 15.0, 35.5, 5.5, (x, y) => {
      if (y < 26.2) return shadeRed(x, y, 1.8);
      if (y > 32.0 || x > hCx + 9.5) return shadeRed(x, y, 8.2);
      return shadeRed(x, y, 4.6);
    });
    // Lumbar red pillow
    const lCx = cx - 4.0 - (7.5 + recline) * 0.20 + swivel * 0.45;
    fillRoundRect(lCx - 16.5, 68.0, lCx + 16.5, 79.5, 4.8, (x, y) => {
      if (y < 71.5) return shadeRed(x, y, 1.8);
      if (y > 76.5 || x > lCx + 10.5) return shadeRed(x, y, 8.2);
      return shadeRed(x, y, 4.6);
    });

    // 4. Bucket seat cushion
    const sCx = cx + 5.0 + swivel * 0.45;
    fillRoundRect(sCx - 29.0, 79.5, sCx + 29.0, 92.5, 5.5, (x, y) => {
      const dx = x - sCx;
      if (Math.abs(y - 86.8) < 0.9 && Math.abs(dx) < 26) return 2;
      if (y <= 82.8) return Math.abs(dx) > 16 ? shadeRed(x, y, 1.8) : shadeLeather(x, y, 3.0);
      if (Math.abs(dx) > 17.5) return dx < 0 ? shadeRed(x, y, 4.5) : shadeRed(x, y, 8.4);
      return dx < -4 ? shadeLeather(x, y, 7.6) : (dx > 10 ? shadeLeather(x, y, 11.8) : shadeLeather(x, y, 9.6));
    });

    // 5. Front left T-shaped armrest
    const lArmX = cx - 22.5 + swivel * 0.85;
    for (let y = 70; y <= 94; y++) {
      plot(lArmX - 3.5, y, 2);
      plot(lArmX - 2.2, y, 1);
      plot(lArmX - 1.0, y, shadeLeather(Math.round(lArmX), y, 6.2));
      plot(lArmX + 0.5, y, shadeLeather(Math.round(lArmX), y, 10.5));
      plot(lArmX + 2.0, y, 2);
    }
    fillRoundRect(lArmX - 12.0, 64.5, lArmX + 12.0, 71.5, 3.0, (x, y) => y < 67.2 ? shadeLeather(x, y, 1.2) : shadeLeather(x, y, 9.4));

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gamingchair_mono;
},
function(){
const lowtable_mono = (() => {
  // ローテーブル　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);
  const base = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawLeg(xTop, yTop, xBot, yBot, wTop, wBot, isBack) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const lx = xTop + (xBot - xTop) * u;
      const ly = yTop + (yBot - yTop) * u;
      const hw = (wTop + (wBot - wTop) * u) * 0.5;
      for (let s = -hw; s <= hw; s += 0.5) {
        let dens = isBack ? 9.8 : 5.4;
        if (Math.abs(s) > hw - 1.2) dens = 16;
        else if (!isBack && s < -hw * 0.25) dens = 1.6;
        else if (s > hw * 0.32 || u < 0.14) dens = 10.6;
        plot(lx + s, ly, bayer[Math.round(ly) & 3][Math.round(lx + s) & 3] < dens ? 2 : 1);
      }
    }
  }

  // Bake legs + apron
  drawLeg(43, 72, 33, 102, 7.2, 4.6, true);
  drawLeg(113, 72, 123, 102, 7.2, 4.6, true);
  drawLeg(41, 84, 27, 123, 8.6, 5.2, false);
  drawLeg(115, 84, 129, 123, 8.6, 5.2, false);

  const cx = 78.0, cy = 64.0, hw = 61.5, hh = 23.5, rad = 18.0;
  for (let y = 40; y <= 104; y++) {
    for (let x = 14; x <= 142; x++) {
      const qx = Math.max(cx - (hw - rad), Math.min(cx + (hw - rad), x));
      const qy = Math.max((cy + 9.5) - (hh - rad), Math.min((cy + 9.5) + (hh - rad), y));
      const d = Math.hypot(x - qx, (y - qy) / 0.85);
      if (d <= rad) {
        let dens = 8.4;
        if (d > rad - 1.8) dens = 16;
        else if (y > cy + 23.5) dens = 12.0;
        else if (x < cx - 18) dens = 5.4;
        else if (x > cx + 40) dens = 11.4;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = -86 + ((t + 14) % N) / N * 176;
    buf.set(base);

    // Rounded wooden tabletop with flowing woodgrain engraving + sweeping white gloss
    for (let y = 35; y <= 94; y++) {
      const row = y * size;
      for (let x = 14; x <= 142; x++) {
        const qx = Math.max(cx - (hw - rad), Math.min(cx + (hw - rad), x));
        const qy = Math.max(cy - (hh - rad), Math.min(cy + (hh - rad), y));
        const d = Math.hypot(x - qx, (y - qy) / 0.85);
        if (d > rad) continue;
        if (d > rad - 2.0) { buf[row + x] = 2; continue; }

        const u = (x - (cx - hw)) / (hw * 2);
        const v = (y - (cy - hh)) / (hh * 2);
        const grain = Math.sin(v * 20.0 + Math.sin(u * 6.5) * 1.4);
        const knot = Math.hypot((x - 98) * 0.7, (y - 60) * 1.8);

        let dens = 2.6;
        if (v < 0.28) dens = grain > 0.3 ? 1.0 : 2.8;
        else if (v < 0.72) dens = grain > 0.65 ? 5.8 : (grain < -0.5 ? 1.2 : 2.6);
        else dens = grain < -0.25 ? 5.2 : 3.2;

        if (d > rad - 4.2) dens = v < 0.45 ? 0.0 : 6.4;
        if (knot < 8.0 && knot > 5.0) dens = 8.4;
        // Subtle plank seams
        if (Math.abs(y - 57.5) < 0.7 && u > 0.05 && u < 0.95) dens = 11.5;
        if (Math.abs(y - 71.0) < 0.7 && u > 0.08 && u < 0.92) dens = 11.5;

        let isBlack = bayer[y & 3][x & 3] < dens;

        // Slow diagonal white gloss band gliding across smooth tabletop
        const diag = (x - cx) * 0.82 + (y - cy) * 1.25 - sheenPos;
        if (Math.abs(diag) < 7.5) isBlack = false;
        else if (Math.abs(diag - 13.0) < 2.2) isBlack = false;

        buf[row + x] = isBlack ? 2 : 1;
      }
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lowtable_mono;
},
function(){
const cubestorage_mono = (() => {
  // カラーボックス　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);
  const base = new Uint8Array(size * size);

  function fillRect(x0, y0, x1, y1, fn) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const row = y * size;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        buf[row + x] = fn(x, y);
      }
    }
  }

  function drawBin(x0, y0, w, h, kind, pull) {
    const dx = -Math.round(pull * 1.15);
    const dy = Math.round(pull * 0.65);
    const bx = Math.round(x0 + dx), by = Math.round(y0 + dy);
    // kind: 0 = sky blue (mid canvas weave), 1 = yellow (airy light canvas)
    const baseD = kind === 0 ? 7.4 : 1.6;
    const dkD = kind === 0 ? 11.2 : 5.4;

    if (pull > 0.8) {
      const depth = Math.ceil(pull * 1.15) + 2;
      for (let j = 0; j < h; j++) {
        for (let i = 1; i <= depth; i++) {
          const py = by + j - Math.round(i * 0.55);
          const px = bx + w + i;
          if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
          const border = i === depth || j === 0 || j === h - 1;
          buf[py * size + px] = border ? 2 : (bayer[py & 3][px & 3] < (j < 4 ? baseD : dkD) ? 2 : 1);
        }
      }
      for (let i = 0; i < w; i++) {
        for (let d = 1; d <= depth; d++) {
          const px = bx + i + d;
          const py = by - Math.round(d * 0.55);
          if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
          buf[py * size + px] = (d === depth || i === 0 || i === w - 1) ? 2 : (bayer[py & 3][px & 3] < 11.5 ? 2 : 1);
        }
      }
    }

    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const px = bx + i, py = by + j;
        if (i < 2 || i >= w - 2 || j < 2 || j >= h - 2) {
          buf[py * size + px] = 2;
          continue;
        }
        let dens = baseD;
        if (j < 4 || i < 4) dens -= 2.0;
        else if (j >= h - 4 || i >= w - 4) dens = dkD;
        // Woven canvas fabric cross-grain
        if (((i & 3) === 0 && (j & 1) === 0) || ((j & 3) === 0 && (i & 1) === 0)) dens += 1.6;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // Recessed oval cutout handle
    const hcx = bx + w * 0.5, hcy = by + 10.5;
    for (let j = -4; j <= 4; j++) {
      for (let i = -9; i <= 9; i++) {
        const ell = (i * i) / 76 + (j * j) / 14;
        if (ell <= 1.0) {
          const px = Math.round(hcx + i), py = Math.round(hcy + j);
          buf[py * size + px] = (ell > 0.68 || j < -1.5) ? 2 : (bayer[py & 3][px & 3] < 12.2 ? 2 : 1);
        }
      }
    }
  }

  // Bake stationary white laminate 3-tier shelving cabinet
  const xL = 39, xR = 104, yT = 22, yB = 135;
  const dxS = 18, dyS = -9;

  for (let d = 0; d <= dxS; d++) {
    const sy = yT + Math.round((d / dxS) * dyS);
    for (let x = xL + d; x <= xR + d; x++) {
      buf[sy * size + x] = (d === 0 || d === dxS) ? 2 : 1;
      if (sy + 1 < size) buf[(sy + 1) * size + x] = d === dxS ? 2 : 1;
    }
  }
  for (let y = yT; y <= yB; y++) {
    for (let d = 1; d <= dxS; d++) {
      const sy = y + Math.round((d / dxS) * dyS);
      const dens = d >= dxS - 2 || y > yB - 5 ? 6.8 : (d <= 2 ? 2.0 : 4.2);
      buf[sy * size + (xR + d)] = bayer[sy & 3][(xR + d) & 3] < dens ? 2 : 1;
    }
  }

  fillRect(xL, yT, xR, yB, (x, y) => {
    if (x < xL + 2 || x > xR - 2 || y < yT + 2 || y > yB - 2) return 2;
    return bayer[y & 3][x & 3] < (x > xR - 6 || y > yB - 5 ? 3.2 : 0.8) ? 2 : 1;
  });

  const shelfH = 30, gap = 7;
  const sx = xL + 7, sw = xR - xL - 13;
  for (let k = 0; k < 3; k++) {
    const sy = yT + 5 + k * (shelfH + gap);
    fillRect(sx, sy, sx + sw - 1, sy + shelfH - 1, (x, y) => bayer[y & 3][x & 3] < 12.8 ? 2 : 1);
    fillRect(sx - 1, sy - 2, sx + sw, sy - 1, () => 2);
    fillRect(sx - 1, sy + shelfH, sx + sw, sy + shelfH + 1, () => 1);
    if (k !== 1) drawBin(sx + 2, sy + 2, sw - 4, shelfH - 4, 0, 0);
  }
  for (let y = yT; y <= yB; y++) { buf[y * size + xR] = 2; buf[y * size + xR + 1] = 2; }
  for (let x = xL; x <= xR; x++) { buf[yT * size + x] = 2; buf[(yT + 1) * size + x] = 2; }
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pull = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 16.5;

    buf.set(base);
    const midY = yT + 5 + (shelfH + gap);
    drawBin(sx + 2, midY + 2, sw - 4, shelfH - 4, 1, pull);

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cubestorage_mono;
},
function(){
const recordshelf_mono = (() => {
  // レコード棚　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);
  const base = new Uint8Array(size * size);

  function fillRect(x0, y0, x1, y1, fn) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const row = y * size;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        buf[row + x] = fn(x, y);
      }
    }
  }

  function woodGrain(x, y, baseD) {
    const g = Math.sin(y * 0.45 + Math.sin(x * 0.08) * 1.4);
    const fine = g > 0.7 ? 3.0 : (g < -0.7 ? -1.4 : 0);
    return bayer[y & 3][x & 3] < (baseD + fine) ? 2 : 1;
  }

  // kind: 0=red (hatch), 1=blue (dark Bayer), 2=yellow (airy light)
  function drawSleeve(x, yTop, yBot, w, kind, pull) {
    const px = Math.round(x - pull * 0.7);
    const py = Math.round(yTop + pull * 0.9);
    const h = yBot - yTop;
    const baseD = kind === 0 ? 7.2 : (kind === 1 ? 11.4 : 1.4);

    if (pull > 0.6) {
      const faceW = Math.round(pull * 1.45);
      for (let j = 0; j < h; j++) {
        for (let i = 1; i <= faceW; i++) {
          const tx = px + w + i - 1, ty = py + j;
          if (i === faceW || j === 0 || j === h - 1) { buf[ty * size + tx] = 2; continue; }
          const dy = j - h * 0.48, dx = i - faceW * 0.55;
          if (faceW >= 10 && Math.hypot(dx, dy) < 5.0) buf[ty * size + tx] = 1;
          else if (faceW >= 10 && Math.hypot(dx, dy) < 6.4) buf[ty * size + tx] = 2;
          else buf[ty * size + tx] = bayer[ty & 3][tx & 3] < (baseD + (((tx + ty) & 3) === 0 ? 2.6 : 0)) ? 2 : 1;
        }
      }
      // Peeking black vinyl record edge
      for (let j = 6; j < h - 6; j++) {
        const tx = px + w + faceW, ty = py + j;
        buf[ty * size + tx] = (j % 6 === 0) ? 1 : 2;
        buf[ty * size + tx + 1] = 2;
      }
    }

    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const tx = px + i, ty = py + j;
        if (i === 0 || i === w - 1 || j === 0 || j === h - 1) { buf[ty * size + tx] = 2; continue; }
        if (j >= 6 && j <= 9) { buf[ty * size + tx] = 1; continue; } // white catalog spine band
        let dens = baseD;
        if (kind === 0 && ((tx + ty) & 3) === 0) dens += 3.2;
        if (i === 1) dens -= 2.2;
        buf[ty * size + tx] = bayer[ty & 3][tx & 3] < dens ? 2 : 1;
      }
    }
  }

  // Bake walnut cabinet + legs + stationary vinyl records
  for (const [lx, dx] of [[33, -4.5], [116, 4.5]]) {
    for (let j = 0; j <= 18; j++) {
      const u = j / 18;
      const rx = Math.round(lx + dx * u);
      const ry = 117 + j;
      for (let s = -3; s <= 3; s++) {
        buf[ry * size + rx + s] = (Math.abs(s) === 3 || s > 1) ? 2 : woodGrain(rx + s, ry, s < 0 ? 3.5 : 8.5);
      }
    }
  }

  const xL = 22, xR = 123, yT = 30, yB = 116;
  const dxS = 11, dyS = -7;
  for (let d = 0; d <= dxS; d++) {
    const sy = yT + Math.round((d / dxS) * dyS);
    for (let x = xL + d; x <= xR + d; x++) {
      buf[sy * size + x] = (d === 0 || d === dxS) ? 2 : woodGrain(x, sy, 4.2);
    }
  }
  for (let y = yT; y <= yB; y++) {
    for (let d = 1; d <= dxS; d++) {
      const sy = y + Math.round((d / dxS) * dyS);
      buf[sy * size + xR + d] = d >= dxS - 1 ? 2 : woodGrain(xR + d, sy, 9.8);
    }
  }
  fillRect(xL, yT, xR, yB, (x, y) => {
    if (x < xL + 2 || x > xR - 2 || y < yT + 2 || y > yB - 2) return 2;
    return woodGrain(x, y, y < yT + 6 ? 3.5 : 7.8);
  });

  const topY0 = 39, topY1 = 71;
  const botY0 = 79, botY1 = 109;
  fillRect(xL + 7, topY0, xR - 7, topY1, (x, y) => bayer[y & 3][x & 3] < 13.8 ? 2 : 1);
  fillRect(xL + 7, botY0, xR - 7, botY1, (x, y) => bayer[y & 3][x & 3] < 13.8 ? 2 : 1);
  // Shelf divider highlight
  fillRect(xL + 7, botY0 - 6, xR - 7, botY0 - 1, (x, y) => y < botY0 - 4 ? 1 : (y === botY0 - 1 ? 2 : woodGrain(x, y, 5.5)));
  // Center vertical divider on lower bay
  fillRect(71, botY0, 74, botY1, (x, y) => x === 71 ? 1 : (x === 74 ? 2 : woodGrain(x, y, 7.2)));

  const lowerLeft = [[31, 0], [40, 1], [49, 2], [58, 0]];
  for (const [x, k] of lowerLeft) drawSleeve(x, botY0 + 2, botY1, 9, k, 0);
  const lowerRight = [[80, 1], [89, 2], [98, 0], [107, 1]];
  for (const [x, k] of lowerRight) drawSleeve(x, botY0 + 2, botY1, 9, k, 0);
  const upper = [[31, 1], [40, 0], [49, 2], [58, 1], [78, 2], [87, 1], [96, 0], [105, 2]];
  for (const [x, k] of upper) drawSleeve(x, topY0 + 2, topY1, 9, k, 0);

  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pull = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 15.0;

    buf.set(base);
    drawSleeve(67, topY0 + 2, topY1, 10, 0, pull);

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return recordshelf_mono;
},
function(){
const neonsign_mono = (() => {
  // ネオンサイン　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function heartTubeDist(px, py) {
    const x = Math.abs(px) / 19.5;
    const y = (py + 4.5) / 19.5;
    const a = x * x + Math.pow(y - Math.sqrt(Math.max(0.001, x)), 2);
    return Math.abs(Math.sqrt(a) - 0.88) * 19.5;
  }

  function starTubeDist(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    const vx = Math.cos(t) * d, vy = Math.sin(t) * d;
    const ex = p2x - p1x, ey = p2y - p1y;
    const len = Math.hypot(ex, ey);
    const u = Math.max(0, Math.min(1, ((vx - p1x) * ex + (vy - p1y) * ey) / (len * len)));
    return Math.hypot(vx - (p1x + ex * u), vy - (p1y + ey * u));
  }

  // Precompute signed tube distances inside the panel once!
  const xL = 16, xR = 140, yT = 36, yB = 122;
  const pW = xR - xL + 1, pH = yB - yT + 1;
  const dhMap = new Float32Array(pW * pH);
  const dsMap = new Float32Array(pW * pH);
  for (let j = 0; j < pH; j++) {
    const y = yT + j;
    for (let i = 0; i < pW; i++) {
      const x = xL + i;
      dhMap[j * pW + i] = heartTubeDist(x - 51.0, -(y - 80.0));
      dsMap[j * pW + i] = starTubeDist(x - 105.0, y - 79.0, 25.0, 11.4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const hGlow = 0.5 + 0.5 * Math.sin(ph + 0.6);
    const sGlow = 0.5 + 0.5 * Math.sin(ph + 0.6 + Math.PI);

    // Top small hanging brackets
    for (const bx of [46, 110]) {
      for (let y = 27; y <= 36; y++) {
        for (let x = bx - 4; x <= bx + 4; x++) {
          if (y === 27 || x === bx - 4 || x === bx + 4) buf[y * size + x] = 2;
          else buf[y * size + x] = (x === bx - 2 || y === 29) ? 1 : (bayer[y & 3][x & 3] < 9.5 ? 2 : 1);
        }
      }
    }

    for (let y = yT; y <= yB; y++) {
      const row = y * size;
      const j = y - yT;
      for (let x = xL; x <= xR; x++) {
        const dxC = Math.max(0, (xL + 4) - x, x - (xR - 4));
        const dyC = Math.max(0, (yT + 4) - y, y - (yB - 4));
        if (dxC * dxC + dyC * dyC > 16.5) continue;

        const onRim = x <= xL + 2 || x >= xR - 2 || y <= yT + 2 || y >= yB - 2;
        const onBevel = x <= xL + 5 || x >= xR - 5 || y <= yT + 5 || y >= yB - 5;

        if (onRim) {
          // Outer metallic frame rim pulses subtly near glowing tube
          const nearGlow = x < 78 ? hGlow : sGlow;
          buf[row + x] = nearGlow > 0.62 && (y === yT + 1 || x === xL + 1 || x === xR - 1) ? 1 : 2;
          continue;
        }
        if (onBevel) {
          buf[row + x] = bayer[y & 3][x & 3] < (x < 78 ? (hGlow > 0.55 ? 5.5 : 9.8) : (sGlow > 0.55 ? 5.5 : 9.8)) ? 2 : 1;
          continue;
        }

        const idx = j * pW + (x - xL);
        const dh = dhMap[idx];
        const ds = dsMap[idx];

        // Dark etched backing panel (12.8 halftone avoids crushing completely!)
        let dens = 12.8;
        // Soft continuous glowing Bayer halo around alternating lit heart / star
        if (dh < 14.0) dens = Math.min(dens, 12.8 - Math.max(0, 1 - dh / (8.5 + hGlow * 5.5)) * (3.2 + hGlow * 5.6));
        if (ds < 14.0) dens = Math.min(dens, 12.8 - Math.max(0, 1 - ds / (8.5 + sGlow * 5.5)) * (3.2 + sGlow * 5.6));

        // Glowing glass neon tube cores (bright white core when lit, stippled when dim!)
        if (dh < 4.0) {
          if (hGlow > 0.65) dens = dh < 2.8 ? 0.0 : 2.0;
          else if (hGlow > 0.32) dens = dh < 1.8 ? 0.0 : 4.2;
          else dens = dh < 1.6 ? 3.5 : 7.8;
        }
        if (ds < 4.0) {
          if (sGlow > 0.65) dens = ds < 2.8 ? 0.0 : 2.0;
          else if (sGlow > 0.32) dens = ds < 1.8 ? 0.0 : 4.2;
          else dens = ds < 1.6 ? 3.5 : 7.8;
        }

        buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Tiny mounting wire clips behind tubes
    for (const [cx, cy] of [[51, 98], [51, 66], [105, 62], [105, 92]]) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) buf[(cy + dy) * size + (cx + dx)] = 1;
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return neonsign_mono;
},
function(){
const ambientlamp_mono = (() => {
  // 間接照明　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const glow = 0.625 + 0.375 * Math.sin(ph + 0.8);
    const cx = 78.0;

    // 1. Low turned wooden cylinder pedestal base
    const byTop = 107.0, byBot = 135.0;
    for (let y = Math.floor(byTop); y <= Math.ceil(byBot); y++) {
      const u = (y - byTop) / (byBot - byTop);
      const hw = 35.0 + Math.sin(u * Math.PI * 0.5) * 7.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        let dens = 7.4;
        if (y <= byTop + 4.5) dens = (glow > 0.5 && Math.abs(nx) < 0.72) ? 0.5 : 3.2;
        else if (u > 0.82 || nx > 0.35) dens = 11.4;
        else if (nx < -0.35) dens = 4.2;
        if (Math.abs(y - 119.5) < 1.2) dens = 14.5; // lathe groove
        if (Math.abs(nx) > 0.94) dens = 16;
        // Subtle woodgrain waves
        dens += Math.sin(y * 0.6 + nx * 3.0) * 1.1;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    // Rounded wood base lip bottom curve
    for (let x = Math.round(cx - 42); x <= Math.round(cx + 42); x++) {
      const nx = (x - cx) / 42.2;
      if (Math.abs(nx) <= 1.0) {
        const curve = Math.sqrt(1 - nx * nx) * 5.8;
        for (let j = 0; j < curve; j++) {
          plot(x, byBot + j, j > curve - 2 ? 2 : (bayer[Math.round(byBot + j) & 3][x & 3] < 11.8 ? 2 : 1));
        }
      }
    }

    // 2. Round frosted glass orb resting inside wooden rim
    const oy = 71.0, R = 49.0;
    for (let y = Math.floor(oy - R); y <= Math.ceil(byTop + 3); y++) {
      const row = y * size;
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - oy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        if (y >= byTop + 1.5) { buf[row + x] = 2; continue; }

        const r = d / R;
        const coreR = Math.hypot(dx, dy - 4.5) / R;
        const power = coreR - glow * 0.30;

        // Luminous warm frosted orb: pure snowy core radiating to delicate halftone rim!
        let dens = 0.0;
        if (r > 0.93) dens = 12.2;
        else if (r > 0.87) dens = glow > 0.55 ? 5.6 : 8.2;
        else if (power < 0.28) dens = 0.0;
        else if (power < 0.48) dens = (power - 0.28) * 9.0;
        else if (power < 0.72) dens = 1.8 + (power - 0.48) * 14.0;
        else dens = 5.2 + (power - 0.72) * 12.0;

        // Curved crisp specular arc on upper-left frosted glass
        const nx = dx / R, ny = dy / R;
        if (Math.hypot((nx + 0.44) * 1.15, (ny + 0.46) * 1.65) < 0.145) dens = 0.0;

        buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Crisp sparkle inside upper-right orb when glowing brightly
    if (glow > 0.72) {
      const sx = Math.round(cx + 20), sy = Math.round(oy - 16);
      for (let i = -5; i <= 5; i++) {
        plot(sx + i, sy - 1, 2); plot(sx + i, sy + 1, 2);
        plot(sx - 1, sy + i, 2); plot(sx + 1, sy + i, 2);
      }
      for (let i = -4; i <= 4; i++) { plot(sx + i, sy, 1); plot(sx, sy + i, 1); }
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ambientlamp_mono;
},
function(){
const roundrug_mono = (() => {
  // 丸ラグマット　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);
  const rugBase = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  const cx = 78.0, cy = 78.0, rx = 51.0, ry = 29.0;

  // Bake stationary rug body + woven concentric rings
  for (let y = 44; y <= 116; y++) {
    const row = y * size;
    for (let x = 22; x <= 134; x++) {
      const dUnder = Math.hypot((x - cx) / rx, (y - (cy + 4.2)) / ry);
      if (dUnder <= 1.0) rugBase[row + x] = bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
    }
  }
  for (let y = 44; y <= 112; y++) {
    const row = y * size;
    for (let x = 22; x <= 134; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const r = Math.hypot(nx, ny);
      if (r > 1.0) continue;
      if (r > 0.96) { rugBase[row + x] = 2; continue; }

      let dens = 0.8;
      if (ny > 0.55 || nx > 0.55) dens = 2.6;
      // Subtle woven yarn texture
      if (((x + y) & 1) === 0 && (x & 3) < 2) dens += 0.9;

      // Concentric engraved brown rings
      const r1 = Math.abs(r - 0.26) < 0.048;
      const r2 = Math.abs(r - 0.54) < 0.052;
      const r3 = Math.abs(r - 0.82) < 0.055;
      if (r1 || r2 || r3) dens = (ny > 0.2 || nx > 0.25) ? 10.6 : 7.8;

      // Stitched dashed ring between ring 2 & 3
      if (Math.abs(r - 0.68) < 0.028) {
        const ang = Math.atan2(ny, nx);
        if (Math.sin(ang * 16) > 0.35) dens = 9.2;
      }
      if (r < 0.095) dens = 9.0;
      if (r > 0.92) dens = 5.4;

      rugBase[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    // 1. Cream knotted fringe tassels waving left -> right
    const count = 36;
    for (let k = 0; k < count; k++) {
      const ang = (k / count) * TAU;
      const ex = cx + Math.cos(ang) * rx;
      const ey = cy + Math.sin(ang) * ry;
      const uLR = (ex - (cx - rx)) / (rx * 2);
      const wave = Math.sin(ph + 0.5 - uLR * 4.5);
      const tx = ex + Math.cos(ang) * 9.0 + wave * 3.0;
      const ty = ey + Math.sin(ang) * 6.0 + wave * 2.0;
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const px = ex + (tx - ex) * u;
        const py = ey + (ty - ey) * u;
        plot(px, py - 0.5, 1);
        plot(px, py + 0.6, u > 0.7 ? 2 : 1);
      }
      plot(tx, ty, 2); plot(tx + 1, ty, 2);
    }

    // 2. Overlay stationary woven round rug body
    for (let i = 0; i < buf.length; i++) {
      if (rugBase[i]) buf[i] = rugBase[i];
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roundrug_mono;
},
function(){
const plantstand_mono = (() => {
  // フラワースタンド　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawIronRod(x0, y0, x1, y1, thick) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      if (thick) {
        plot(px - 1.5, py, 2); plot(px - 0.5, py, 1); plot(px + 0.5, py, 2); plot(px + 1.5, py, 2);
      } else {
        plot(px - 0.5, py, 2); plot(px + 0.5, py, 2);
      }
    }
  }

  function drawPot(cx, yTop, wTop, wBot, h, isCream) {
    // Dark soil ellipse
    for (let x = Math.round(cx - wTop * 0.44); x <= Math.round(cx + wTop * 0.44); x++) {
      for (let j = -2; j <= 1; j++) {
        buf[Math.round(yTop + j) * size + x] = bayer[Math.round(yTop + j) & 3][x & 3] < 12.6 ? 2 : 1;
      }
    }
    const baseD = isCream ? 1.4 : 6.8;
    const dkD = isCream ? 4.8 : 11.2;
    const ltD = isCream ? 0.0 : 2.6;
    for (let j = 0; j <= h; j++) {
      const u = j / h;
      const hw = (wTop + (wBot - wTop) * u) * 0.5;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const px = Math.round(cx + i), py = Math.round(yTop + j);
        const ni = i / Math.max(1, hw);
        if (Math.abs(ni) > 0.90 || j === h || j === 5) { buf[py * size + px] = 2; continue; }
        let dens = baseD;
        if (ni < -0.3) dens = ltD;
        else if (ni > 0.35 || u > 0.85) dens = dkD;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
    // Flared top rim
    for (let j = 0; j <= 5; j++) {
      const hw = wTop * 0.5 + 2.8;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const px = Math.round(cx + i), py = Math.round(yTop + j);
        const ni = i / hw;
        if (j === 0 || j === 5 || Math.abs(ni) > 0.90) { buf[py * size + px] = 2; continue; }
        buf[py * size + px] = bayer[py & 3][px & 3] < (ni < -0.25 ? ltD : (ni > 0.45 ? dkD : baseD)) ? 2 : 1;
      }
    }
  }

  function drawLeaf(bx, by, angle, len, wid) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len + 1; i += 0.7) {
      const u = Math.min(1, i / len);
      const hw = wid * Math.sin(Math.pow(u, 0.72) * Math.PI) + 1.3;
      for (let s = -hw; s <= hw; s += 0.7) plot(bx + ca * i + nx * s, by + sa * i + ny * s, 2);
    }
    for (let i = 0; i <= len; i += 0.6) {
      const u = i / len;
      const hw = wid * Math.sin(Math.pow(u, 0.72) * Math.PI);
      for (let s = -hw; s <= hw; s += 0.6) {
        const px = Math.round(bx + ca * i + nx * s);
        const py = Math.round(by + sa * i + ny * s);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        let dens = 8.4;
        if (Math.abs(s) < 0.8) dens = 15.0; // leaf vein
        else if (s < -hw * 0.25 && u > 0.22) dens = u > 0.58 ? 1.8 : 4.6;
        else if (s > hw * 0.35 || u < 0.16) dens = 11.4;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const swayTop = Math.sin(ph + 0.5) * 0.14;
    const swayBot = Math.sin(ph - 0.35) * 0.12;

    // 1. Back iron legs
    drawIronRod(54, 54, 46, 132, false);
    drawIronRod(98, 54, 106, 132, false);

    // 2. Lower iron shelf ring + cream pot plant
    for (let x = 44; x <= 108; x++) {
      const nx = (x - 76.0) / 32.0;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 5.2);
      plot(x, 104 + dy, 1); plot(x, 105 + dy, 2); plot(x, 106 + dy, 2);
    }
    const botCx = 77.0, botY = 91;
    drawLeaf(botCx - 4, botY, -2.55 + swayBot, 23, 7.0);
    drawLeaf(botCx + 4, botY, -0.58 + swayBot, 23, 7.0);
    drawLeaf(botCx - 6, botY - 2, -2.0 + swayBot * 1.1, 25, 7.6);
    drawLeaf(botCx + 6, botY - 2, -1.1 + swayBot * 1.1, 25, 7.6);
    drawLeaf(botCx, botY - 4, -1.57 + swayBot * 0.9, 22, 7.4);
    drawPot(botCx, 89, 29, 21, 24, true);

    // 3. Upper iron shelf ring + terracotta pot plant
    for (let x = 48; x <= 104; x++) {
      const nx = (x - 76.0) / 28.0;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 4.6);
      plot(x, 59 + dy, 1); plot(x, 60 + dy, 2); plot(x, 61 + dy, 2);
    }
    const topCx = 77.0, topY = 40;
    drawLeaf(topCx - 4, topY, -2.68 + swayTop * 1.2, 27, 7.4);
    drawLeaf(topCx + 4, topY, -0.45 + swayTop * 1.2, 27, 7.4);
    drawLeaf(topCx - 6, topY - 2, -2.05 + swayTop, 29, 7.8);
    drawLeaf(topCx + 6, topY - 2, -1.08 + swayTop, 29, 7.8);
    drawLeaf(topCx, topY - 4, -1.57 + swayTop * 0.9, 28, 8.2);
    drawLeaf(topCx + 11, topY + 4, 0.72 + swayTop * 1.4, 18.5, 5.4);
    drawPot(topCx, 39, 30, 21, 22, false);

    // 4. Front slender wrought-iron frame rods & crossbars
    drawIronRod(48, 56, 37, 136, true);
    drawIronRod(104, 56, 115, 136, true);
    drawIronRod(41, 110, 111, 110, false);
    drawIronRod(46, 63, 106, 63, false);

    // Small ball feet
    for (const [fx, fy] of [[37, 136], [46, 132], [106, 132], [115, 136]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) plot(fx + dx, fy + dy, dx < 0 && dy < 0 ? 1 : 2);
      }
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plantstand_mono;
},
function(){
const beanbag_mono = (() => {
  // ビーズクッション　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const sink = 0.25 + (0.5 - 0.5 * Math.cos(ph)) * 0.75;
    const cx = 78.0;
    const baseY = 121.0;
    const rx = 56.0 + sink * 6.5;
    const bodyH = 64.0 - sink * 7.2;

    for (let y = 32; y <= 136; y++) {
      const row = y * size;
      for (let x = 10; x <= 146; x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1.0) continue;

        const hip = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(nx), 2.3)));
        const shoulder = Math.exp(-Math.pow((Math.abs(nx) - 0.56) * 2.6, 2)) * 12.5;
        const dip = Math.exp(-nx * nx * 4.2) * (sink * 19.5 + 6.5);
        const topY = baseY - bodyH * Math.pow(hip, 0.58) - shoulder + dip;
        const botY = baseY + Math.pow(hip, 0.55) * 11.0;
        if (y < topY || y > botY) continue;

        const v = (y - topY) / Math.max(1, botY - topY);
        const inPocket = Math.exp(-nx * nx * 3.6) * (1 - Math.min(1, v * 2.0));

        // Cozy heather-gray knit engraving shading
        let dens = 4.6;
        if (v > 0.80 || (nx > 0.58 && v > 0.32)) dens = 10.6;
        else if (inPocket > 0.28) dens = 10.2;
        else if (inPocket > 0.14) dens = 7.4;
        else if (nx > 0.28 || v > 0.62) dens = 7.2;
        else if (v < 0.24 && Math.abs(nx) > 0.20) dens = nx < 0 ? 0.6 : 2.2;
        else if (nx < -0.22 && v < 0.58) dens = 2.4;

        // Soft knit weave dot accent
        if (((x + y) & 3) === 0 && (x % 3 !== 0)) dens += 0.9;
        // Curved stitched panel seams down both flanks
        const seamL = Math.abs(nx + 0.48 + (v - 0.45) * 0.14);
        const seamR = Math.abs(nx - 0.48 - (v - 0.45) * 0.14);
        if (seamL < 0.022 || seamR < 0.022) dens = 15.0;
        // Highlight edge along plump puffed side pillows
        if (v < 0.08 && Math.abs(nx) > 0.28 && Math.abs(nx) < 0.82) dens = 0.0;

        buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beanbag_mono;
},
function(){
const bunkbed_mono = (() => {
  // 二段ベッド　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function fillRect(x0, y0, x1, y1, fn) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const row = y * size;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        buf[row + x] = fn(x, y);
      }
    }
  }

  function pine(x, y, baseD) {
    const g = Math.sin(y * 0.55 + Math.sin(x * 0.1) * 1.2);
    return bayer[y & 3][x & 3] < (baseD + (g > 0.7 ? 2.2 : 0)) ? 2 : 1;
  }

  function drawPost(x, y0, y1) {
    fillRect(x, y0, x + 7, y1, (px, py) => {
      if (px === x || px === x + 7 || py === y0 || py === y1) return 2;
      if (px === x + 1) return 1;
      return pine(px, py, px > x + 4 ? 7.6 : 4.2);
    });
    // Finial cap
    fillRect(x + 2, y0 - 3, x + 5, y0 - 1, (px, py) => py === y0 - 3 ? 2 : 1);
  }

  function drawBedding(yTop, puff) {
    // 1. White fluffy pillow on left
    const pTop = yTop - 8.5 - puff * 2.5;
    for (let y = Math.floor(pTop); y <= Math.ceil(yTop + 2); y++) {
      for (let x = 31; x <= 54; x++) {
        const nx = (x - 42.5) / 11.5;
        const ny = (y - (pTop + 6.0)) / 6.0;
        const r = nx * nx + ny * ny;
        if (r > 1.05) continue;
        if (r > 0.78) { buf[y * size + x] = 2; continue; }
        buf[y * size + x] = bayer[y & 3][x & 3] < (ny > 0.35 || nx > 0.55 ? 3.2 : 0.4) ? 2 : 1;
      }
    }
    // 2. Folded white sheet cuff
    fillRect(52, yTop - 6.5 - puff * 1.8, 60, yTop + 4, (x, y) => {
      if (x === 52 || x === 60 || y < yTop - 5.5 - puff * 1.8) return 2;
      return bayer[y & 3][x & 3] < (x === 53 ? 4.2 : 0.4) ? 2 : 1;
    });
    // 3. Plump blue duvet gently breathing upward
    for (let x = 58; x <= 118; x++) {
      const u = (x - 58) / 60;
      const arch = Math.sin(u * Math.PI) * (5.6 + puff * 4.0);
      const dTop = yTop - 3.2 - arch;
      for (let y = Math.floor(dTop); y <= Math.ceil(yTop + 6); y++) {
        const v = (y - dTop) / Math.max(1, (yTop + 6) - dTop);
        if (y === Math.floor(dTop) || x === 58 || x === 118) { buf[y * size + x] = 2; continue; }
        let dens = 8.4;
        if (v < 0.30) dens = 4.6;
        else if (v > 0.72 || x > 112) dens = 11.4;
        // Quilted blanket crease lines
        if (Math.sin(u * 12.0) > 0.65 && v > 0.22 && v < 0.72) dens = 3.2;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const puffTop = 0.5 + 0.5 * Math.sin(ph + 0.6);
    const puffBot = 0.5 + 0.5 * Math.sin(ph - 0.3);

    // 1. Back corner posts + slats
    drawPost(31, 24, 121);
    drawPost(115, 24, 121);
    for (const y of [47, 96]) fillRect(31, y, 115, y + 4, (px, py) => pine(px, py, 9.2));
    for (const bx of [37, 45, 53]) {
      fillRect(bx, 34, bx + 3, 54, (x, y) => (x === bx || x === bx + 3) ? 2 : pine(x, y, x === bx + 1 ? 1.8 : 5.8));
      fillRect(bx, 81, bx + 3, 102, (x, y) => (x === bx || x === bx + 3) ? 2 : pine(x, y, x === bx + 1 ? 1.8 : 5.8));
    }

    // 2. Lower mattress + duvet + side rail
    fillRect(29, 104, 120, 110, (x, y) => y === 104 ? 2 : (bayer[y & 3][x & 3] < (y > 108 ? 3.5 : 0.8) ? 2 : 1));
    drawBedding(102, puffBot);
    fillRect(25, 110, 124, 119, (x, y) => (y === 110 || y === 119) ? 2 : pine(x, y, y < 113 ? 1.8 : 6.4));

    // 3. Upper mattress + duvet + side rail
    fillRect(29, 55, 120, 61, (x, y) => y === 55 ? 2 : (bayer[y & 3][x & 3] < (y > 59 ? 3.5 : 0.8) ? 2 : 1));
    drawBedding(53, puffTop);
    fillRect(25, 61, 124, 70, (x, y) => (y === 61 || y === 70) ? 2 : pine(x, y, y < 64 ? 1.8 : 6.4));

    // 4. Front upper wooden guardrail
    fillRect(29, 41, 101, 45, (x, y) => (y === 41 || y === 45) ? 2 : pine(x, y, 2.8));
    for (let bx = 42; bx <= 95; bx += 13) {
      fillRect(bx, 45, bx + 3, 61, (x, y) => (x === bx || x === bx + 3) ? 2 : pine(x, y, 5.2));
    }

    // 5. Front tall corner posts
    drawPost(23, 28, 131);
    drawPost(119, 28, 131);

    // 6. Right-side wooden climbing ladder
    const lLeft = 105, lRight = 125;
    for (const lx of [lLeft, lRight]) {
      fillRect(lx, 44, lx + 5, 129, (x, y) => (x === lx || x === lx + 5 || y === 44) ? 2 : pine(x, y, x === lx + 1 ? 1.0 : 5.6));
    }
    for (let ry = 56; ry <= 116; ry += 14) {
      fillRect(lLeft + 5, ry, lRight, ry + 3, (x, y) => (y === ry || y === ry + 3) ? 2 : pine(x, y, 2.4));
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bunkbed_mono;
}
]);
