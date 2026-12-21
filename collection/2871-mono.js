window.pixelBatch("2871-mono",[
function(){
const kotatsu_mono = (() => {
  // こたつ　12fps・48コマ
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

    const glow = 0.55 + 0.45 * Math.sin(ph + 0.6);
    const wave = Math.sin(ph + 0.6);
    const cx = 78.0;

    // 1. Warm glowing pool peeking beneath front blanket hem
    for (let y = 104; y <= 128; y++) {
      const u = (y - 104) / 24;
      const hw = 46.0 - u * 10.0 + glow * 5.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const dist = Math.hypot(nx * 0.9, u * 0.95);
        if (dist <= 0.72 + glow * 0.25) {
          let dens = 6.4;
          if (dist < 0.28 + glow * 0.14) dens = 0.0;
          else if (dist < 0.54 + glow * 0.16) dens = 2.4;
          buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // 2. Plump red tartan plaid quilted kotatsu blanket skirt
    const fTop = 65.0;
    for (let y = 56; y <= 120; y++) {
      const v = (y - 56) / 64;
      const hw = 43.0 + Math.pow(v, 0.78) * 23.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const fold = Math.sin(nx * 8.5 + wave * 0.6) * 3.0;
        const hemY = 110.0 + Math.pow(Math.abs(nx), 1.4) * 5.8 + fold * (0.4 + 0.6 * Math.abs(Math.sin(nx * 4.2))) + (wave * 1.4 * Math.sin(nx * 5.0));
        if (y > hemY) continue;
        const shoulderY = fTop - 4.5 + Math.pow(Math.max(0, Math.abs(nx) - 0.65) * 3.0, 2) * 6.5;
        if (y < shoulderY) continue;

        const px = (x - cx) * (1.0 - v * 0.22);
        const py = y - 60;
        const mx = ((Math.round(px + 120) % 20) + 20) % 20;
        const my = ((Math.round(py) % 18) + 18) % 18;
        const stripeX = mx < 4;
        const stripeY = my < 4;
        const thinX = mx === 10 || mx === 11;
        const thinY = my === 9 || my === 10;

        const foldShade = Math.cos(nx * 8.5 + wave * 0.6);
        let dens = 6.8;
        if (v > 0.80) dens = (glow > 0.45 && Math.abs(nx) < 0.7) ? 3.8 : 11.2;
        else if (foldShade < -0.45 || nx > 0.65) dens = 10.6;
        else if (foldShade > 0.45 && nx < 0.35) dens = 4.6;

        // Tartan plaid weave pattern
        if (stripeX && stripeY) dens = 14.2;
        else if (stripeX || stripeY) dens = 11.0;
        if (thinX || thinY) dens = (nx > 0.65 || v > 0.84) ? 5.2 : 0.0; // crisp light plaid cross-lines

        if (y >= hemY - 2.2) dens = (Math.abs(nx) < 0.72 && glow > 0.42) ? 1.8 : 15.0;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Square oak wooden tabletop resting neatly atop blanket
    const txTop = 38, txBot = 118, tyTop = 34, tyBot = 67;
    // Front wooden beveled apron lip
    for (let y = tyBot; y <= tyBot + 9; y++) {
      for (let x = 23; x <= 133; x++) {
        if ((x === 23 || x === 133) && y >= tyBot + 8) continue;
        const isEdge = y === tyBot || y === tyBot + 9 || x === 23 || x === 133;
        const dens = isEdge ? 16 : (x > 104 || y > tyBot + 6 ? 11.2 : 7.6);
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    // Flat oak tabletop trapezoid surface with horizontal grain
    for (let y = tyTop; y <= tyBot; y++) {
      const u = (y - tyTop) / (tyBot - tyTop);
      const xL = txTop - u * 15.0;
      const xR = txBot + u * 15.0;
      for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
        const vx = (x - xL) / (xR - xL);
        const grain = Math.sin(u * 16.0 + Math.sin(vx * 5.5) * 1.1);
        let dens = 2.8;
        if (y <= tyTop + 1 || y >= tyBot - 1 || x <= xL + 1.5 || x >= xR - 1.5) dens = 16;
        else if (y <= tyTop + 3 || x <= xL + 3.5) dens = 0.0;
        else if (vx > 0.80 || grain < -0.55) dens = 5.4;
        else if (grain > 0.55 && vx < 0.55) dens = 1.0;
        // Plank joints
        if (Math.abs(y - 45.0) < 0.7 || Math.abs(y - 56.0) < 0.7) dens = 10.6;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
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
return kotatsu_mono;
},
function(){
const standmirror_mono = (() => {
  // 姿見ミラー　12fps・48コマ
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

  // Bake rear kickstand leg + hinge bar
  for (let j = 0; j <= 80; j++) {
    const u = j / 80;
    const sx = 89.0 + u * 30.0;
    const sy = 56.0 + u * 80.0;
    plot(sx - 3.0, sy, 2);
    plot(sx - 1.8, sy, 1);
    plot(sx - 0.5, sy, bayer[Math.round(sy) & 3][Math.round(sx) & 3] < 6 ? 2 : 1);
    plot(sx + 0.8, sy, 2);
    plot(sx + 2.2, sy, 2);
  }
  for (let i = 0; i <= 22; i++) {
    const u = i / 22;
    const px = 87.0 + u * 18.0, py = 110.0 - u * 3.5;
    plot(px, py - 1, 2); plot(px, py, 1); plot(px, py + 1, 2);
  }
  base.set(buf);

  const h = 118;
  const hw = 26.5;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const bandPos = -40 + ((t + 16) % N) / N * 172;
    buf.set(base);

    for (let j = 0; j <= h; j++) {
      const u = j / h;
      const shiftX = 6.0 - u * 12.0;
      const cx = 71.0 + shiftX;
      const y = 19 + j;

      // Right 3D wooden frame depth slab
      for (let d = 1; d <= 7; d++) {
        const px = Math.round(cx + hw + d);
        const dens = d >= 6 ? 16 : (d <= 2 ? 7.4 : 10.6);
        buf[y * size + px] = bayer[y & 3][px & 3] < dens ? 2 : 1;
      }

      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const x = Math.round(cx + i);
        if ((j <= 1 || j >= h - 1) && Math.abs(i) > hw - 3.5) continue;

        const isFrame = Math.abs(i) >= hw - 5.5 || j <= 5 || j >= h - 5;
        if (isFrame) {
          let dens = 6.4;
          if (Math.abs(i) >= hw - 1.6 || j <= 1 || j >= h - 1) dens = 16;
          else if (Math.abs(Math.abs(i) - (hw - 5.5)) < 1.2 || j === 5 || j === h - 5) dens = 16;
          else if (i < -hw + 4.5 || j <= 4) dens = 2.0;
          else if (i > hw - 4.5 || j >= h - 4) dens = 10.2;
          // Wood grain vertical lines on side frame
          if (Math.abs(i) > hw - 5.0 && (Math.abs(Math.round(i)) % 3 === 0)) dens += 1.6;
          buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else {
          // Pale sky-blue engraved mirror glass surface
          const gi = i / (hw - 5.5);
          let dens = 2.4;
          if (i <= -hw + 8.5 || j <= 9) dens = 6.2; // recessed inner shadow
          else if (gi < -0.15 && u < 0.65) dens = 0.8;
          else if (u > 0.72) dens = 4.6;
          // Subtle diagonal static reflection etching
          if (Math.abs((j - 26) + i * 0.8) < 2.2 && j < 44) dens = 0.0;

          // Sliding diagonal pure-white reflection band gliding top -> bottom
          const diag = j + i * 0.95 - bandPos;
          let isBlack = bayer[y & 3][x & 3] < dens;
          if (Math.abs(diag) < 7.5) isBlack = false;
          else if (Math.abs(diag - 14.0) < 2.4) isBlack = false;
          buf[y * size + x] = isBlack ? 2 : 1;
        }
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
return standmirror_mono;
},
function(){
const nightstand_mono = (() => {
  // ナイトテーブル　12fps・48コマ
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
      for (let x = Math.round(x0); x <= Math.round(x1); x++) buf[row + x] = fn(x, y);
    }
  }

  function wood(x, y, baseD) {
    const g = Math.sin(y * 0.45 + Math.sin(x * 0.08) * 1.4);
    return bayer[y & 3][x & 3] < (baseD + (g > 0.7 ? 2.6 : (g < -0.7 ? -1.2 : 0))) ? 2 : 1;
  }

  // Bake stationary nightstand cabinet
  const xL = 33, xR = 99, yT = 40, yB = 109;
  const dxS = 25, dyS = -14;

  // Back & front wooden legs
  fillRect(49, 102, 56, 121, (x, y) => wood(x, y, 10.6));
  fillRect(108, 97, 115, 118, (x, y) => wood(x, y, 10.6));
  for (const lx of [37, 90]) {
    fillRect(lx, 109, lx + 8, 132, (x, y) => (x === lx || x === lx + 8 || y === 132) ? 2 : wood(x, y, x < lx + 3 ? 2.8 : 7.8));
  }

  // Right perspective wood panel
  for (let y = yT; y <= yB; y++) {
    for (let d = 1; d <= dxS; d++) {
      const sy = y + Math.round((d / dxS) * dyS);
      buf[sy * size + xR + d] = (d === dxS || y === yB) ? 2 : wood(xR + d, sy, d >= dxS - 4 || y > yB - 8 ? 10.2 : 7.4);
    }
  }

  // Front cabinet box
  fillRect(xL, yT, xR, yB, (x, y) => {
    if (x < xL + 2 || x > xR - 2 || y > yB - 2) return 2;
    return wood(x, y, x < xL + 5 ? 2.8 : 6.4);
  });

  // Lower open shelf cubby
  fillRect(xL + 7, 77, xR - 7, 102, (x, y) => bayer[y & 3][x & 3] < 13.4 ? 2 : 1);
  for (let d = 0; d < 9; d++) {
    for (let x = xL + 9 + d; x <= xR - 7; x++) {
      buf[(97 - d) * size + x] = wood(x, 97 - d, d < 4 ? 7.2 : 10.6);
    }
  }
  fillRect(xL + 7, 98, xR - 7, 102, (x, y) => y === 98 ? 1 : (y === 102 ? 2 : wood(x, y, 5.2)));
  fillRect(xL + 7, 74, xR - 7, 76, () => 1);

  // Overhanging wooden tabletop slab
  for (let d = 0; d <= dxS + 3; d++) {
    const sy = yT - 2 + Math.round((d / dxS) * dyS);
    for (let x = xL - 4 + d; x <= xR + 3 + d; x++) {
      buf[sy * size + x] = (d === 0 || d === dxS + 3 || x === xL - 4 + d || x === xR + 3 + d) ? 2 : wood(x, sy, 2.2);
    }
  }
  fillRect(xL - 4, yT - 2, xR + 3, yT + 4, (x, y) => (y === yT - 2 || y === yT + 4 || x === xL - 4 || x === xR + 3) ? 2 : wood(x, y, y < yT + 1 ? 1.4 : 6.8));
  for (let d = 1; d <= dxS + 3; d++) {
    const sy = yT + Math.round((d / dxS) * dyS);
    for (let j = 0; j < 5; j++) buf[(sy + j) * size + xR + 3 + d] = j === 4 || d === dxS + 3 ? 2 : wood(xR + d, sy, 10.4);
  }

  // Upper drawer recessed dark pocket
  fillRect(xL + 7, 47, xR - 7, 68, (x, y) => bayer[y & 3][x & 3] < 13.6 ? 2 : 1);
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const open = (0.5 - 0.5 * Math.cos(ph - 0.85)) * 16.5;

    buf.set(base);

    const dShiftX = -Math.round(open * 1.15);
    const dShiftY = Math.round(open * 0.65);
    const dx0 = xL + 7 + dShiftX;
    const dy0 = 47 + dShiftY;
    const dw = xR - xL - 14;
    const dh = 21;

    if (open > 0.8) {
      const depth = Math.ceil(open * 1.15) + 2;
      for (let j = 0; j <= dh; j++) {
        for (let i = 1; i <= depth; i++) {
          const px = dx0 + dw + i, py = dy0 + j - Math.round(i * 0.55);
          buf[py * size + px] = (i === depth || j === 0 || j === dh) ? 2 : wood(px, py, j < 4 ? 2.4 : 7.8);
        }
      }
      for (let i = 0; i <= dw; i++) {
        for (let d = 1; d < depth; d++) {
          const px = dx0 + i + d, py = dy0 - Math.round(d * 0.55);
          buf[py * size + px] = (i <= 1 || i >= dw - 1 || d === depth - 1) ? 2 : (bayer[py & 3][px & 3] < 13.0 ? 2 : 1);
        }
      }
    }

    // Drawer front face
    fillRect(dx0, dy0, dx0 + dw, dy0 + dh, (x, y) => {
      if (x <= dx0 + 1 || x >= dx0 + dw - 1 || y <= dy0 + 1 || y >= dy0 + dh - 1) return 2;
      if (y <= dy0 + 3 || x <= dx0 + 3) return 1;
      return wood(x, y, 4.2 + (y - dy0) * 0.14);
    });

    // Cute round brass drawer knob
    const kx = dx0 + dw * 0.5, ky = dy0 + dh * 0.5;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        const px = Math.round(kx + dx), py = Math.round(ky + dy);
        if (d > 3.5) buf[py * size + px] = 2;
        else if (dx < 0 && dy < 0) buf[py * size + px] = 1;
        else buf[py * size + px] = bayer[py & 3][px & 3] < 6.8 ? 2 : 1;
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
return nightstand_mono;
},
function(){
const tvstand_mono = (() => {
  // テレビ台　12fps・48コマ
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
      for (let x = Math.round(x0); x <= Math.round(x1); x++) buf[row + x] = fn(x, y);
    }
  }

  function wood(x, y, baseD) {
    const g = Math.sin(y * 0.45 + Math.sin(x * 0.08) * 1.4);
    return bayer[y & 3][x & 3] < (baseD + (g > 0.7 ? 2.4 : (g < -0.7 ? -1.2 : 0))) ? 2 : 1;
  }

  const xL = 16, xR = 128, yT = 56, yB = 96;
  const dxS = 11, dyS = -8;

  // Bake legs + frame + left stationary drawer
  for (const [lx, s] of [[25, -3.5], [52, -1.2], [99, 1.2], [120, 3.5]]) {
    for (let j = 0; j <= 18; j++) {
      const u = j / 18;
      const rx = Math.round(lx + s * u), ry = yB + j;
      for (let k = -3; k <= 3; k++) {
        buf[ry * size + rx + k] = (Math.abs(k) === 3 || k > 1) ? 2 : wood(rx + k, ry, k < 0 ? 3.5 : 8.5);
      }
    }
  }
  for (let d = 0; d <= dxS; d++) {
    const sy = yT - 1 + Math.round((d / dxS) * dyS);
    for (let x = xL + d; x <= xR + d; x++) buf[sy * size + x] = (d === 0 || d === dxS) ? 2 : wood(x, sy, 2.2);
  }
  for (let y = yT; y <= yB; y++) {
    for (let d = 1; d <= dxS; d++) {
      const sy = y + Math.round((d / dxS) * dyS);
      buf[sy * size + xR + d] = (d === dxS || y === yB) ? 2 : wood(xR + d, sy, 9.6);
    }
  }
  fillRect(xL, yT, xR, yB, (x, y) => {
    if (x < xL + 2 || x > xR - 2 || y < yT + 2 || y > yB - 2) return 2;
    return wood(x, y, 6.2);
  });

  // Left stationary drawer
  fillRect(23, 63, 50, 89, (x, y) => {
    if (x <= 24 || x >= 49 || y <= 64 || y >= 88) return 2;
    if (y <= 66 || x <= 26) return 1;
    return wood(x, y, 4.0);
  });
  fillRect(32, 74, 41, 77, (x, y) => (y === 74 || y === 77 || x === 32 || x === 41) ? 2 : 1);

  // Right drawer cavity
  fillRect(95, 63, 122, 89, (x, y) => bayer[y & 3][x & 3] < 13.4 ? 2 : 1);
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheen = -34 + ((t + 14) % N) / N * 92;
    const open = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 9.5;

    buf.set(base);

    // Center clear glass door with inner shelf + sweeping white gloss
    const gx0 = 56, gx1 = 89, gy0 = 63, gy1 = 89;
    fillRect(gx0, gy0, gx1, gy1, (x, y) => {
      if (x <= gx0 + 1 || x >= gx1 - 1 || y <= gy0 + 1 || y >= gy1 - 1) return 2;
      let dens = y < 76 ? 2.6 : 5.4;
      if (y <= gy0 + 3 || x <= gx0 + 3) dens = 7.4;
      if (y === 75 || y === 76) dens = 11.2; // inner glass shelf line
      else if (y === 77) dens = 0.0;

      const diag = (x - gx0) * 0.8 + (y - gy0) * 0.7 - sheen;
      let isBlack = bayer[y & 3][x & 3] < dens;
      if (Math.abs(diag) < 4.5) isBlack = false;
      else if (Math.abs(diag - 9.0) < 1.8) isBlack = false;
      return isBlack ? 2 : 1;
    });
    fillRect(gx1 - 5, 74, gx1 - 3, 78, () => 1);

    // Right drawer slightly sliding forward
    const dx = -Math.round(open * 0.9);
    const dy = Math.round(open * 0.7);
    const rx0 = 95 + dx, ry0 = 63 + dy, rw = 27, rh = 26;
    if (open > 0.7) {
      const depth = Math.ceil(open * 0.9) + 2;
      for (let j = 0; j <= rh; j++) {
        for (let i = 1; i <= depth; i++) {
          const px = rx0 + rw + i, py = ry0 + j - Math.round(i * 0.65);
          buf[py * size + px] = (i === depth || j === 0 || j === rh) ? 2 : wood(px, py, j < 4 ? 2.4 : 8.2);
        }
      }
      for (let i = 0; i <= rw; i++) {
        for (let d = 1; d < depth; d++) {
          const px = rx0 + i + d, py = ry0 - Math.round(d * 0.65);
          buf[py * size + px] = (i <= 1 || i >= rw - 1 || d === depth - 1) ? 2 : (bayer[py & 3][px & 3] < 13.0 ? 2 : 1);
        }
      }
    }
    fillRect(rx0, ry0, rx0 + rw, ry0 + rh, (x, y) => {
      if (x <= rx0 + 1 || x >= rx0 + rw - 1 || y <= ry0 + 1 || y >= ry0 + rh - 1) return 2;
      if (y <= ry0 + 3 || x <= rx0 + 3) return 1;
      return wood(x, y, 4.0);
    });
    fillRect(rx0 + 9, ry0 + 11, rx0 + 18, ry0 + 14, (x, y) => (y === ry0 + 11 || y === ry0 + 14 || x === rx0 + 9 || x === rx0 + 18) ? 2 : 1);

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
return tvstand_mono;
},
function(){
const barstool_mono = (() => {
  // カウンターチェア　12fps・48コマ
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

    const cx = 78.0;
    const rot = (0.5 - 0.5 * Math.cos(ph + 0.5)) * Math.PI;
    const glintY = 132 - ((t % N) / N) * 96;

    // 1. Wide domed silver pedestal base
    for (let y = 118; y <= 139; y++) {
      for (let x = 38; x <= 118; x++) {
        const nx = (x - cx) / 38.5;
        const ny = (y - 129.0) / 9.8;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        let dens = 4.6;
        if (d2 > 0.85) dens = 16;
        else if (ny > 0.35 || nx > 0.55) dens = 9.8;
        else if (nx < -0.25 && ny < 0.1) dens = 1.6;
        if (Math.abs(nx + 0.35) < 0.11 && ny < 0.2) dens = 0.0;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 2. Footrest ring BACK arc
    const ringY = 94.0, ringRx = 33.5, ringRy = 10.6;
    for (let a = Math.PI; a <= TAU; a += 0.025) {
      const rx = cx + Math.cos(a) * ringRx;
      const ry = ringY + Math.sin(a) * ringRy;
      plot(rx, ry - 2, 2); plot(rx, ry - 1, 1); plot(rx, ry, 2); plot(rx, ry + 1, 2);
    }

    // 3. Central vertical chrome pole with traveling white shine
    for (let y = 42; y <= 126; y++) {
      for (let x = Math.round(cx - 6); x <= Math.round(cx + 6); x++) {
        const nx = (x - cx) / 6.0;
        if (Math.abs(nx) > 0.84) { buf[y * size + x] = 2; continue; }
        let dens = nx < -0.25 ? 1.0 : (nx > 0.40 ? 9.6 : 5.2);
        if (Math.abs(y - glintY) < 6.5 && nx < 0.25) dens = 0.0;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    // Collar joint below seat cushion
    for (let y = 43; y <= 49; y++) {
      for (let x = Math.round(cx - 11); x <= Math.round(cx + 11); x++) {
        buf[y * size + x] = (y === 43 || y === 49 || Math.abs(x - cx) > 9) ? 2 : (x < cx ? 1 : (bayer[y & 3][x & 3] < 8 ? 2 : 1));
      }
    }

    // 4. Footrest ring FRONT arc & side support struts
    for (let i = -30; i <= 30; i++) {
      const u = Math.abs(i) / 30;
      const py = Math.round(ringY + u * 2.0);
      plot(cx + i, py - 1, 2);
      plot(cx + i, py, 1);
      plot(cx + i, py + 1, 2);
    }
    for (let a = 0; a <= Math.PI; a += 0.02) {
      const rx = cx + Math.cos(a) * ringRx;
      const ry = ringY + Math.sin(a) * ringRy;
      const isLit = Math.cos(a) < -0.15;
      plot(rx, ry - 2.2, 2);
      plot(rx, ry - 1.0, isLit ? 1 : (bayer[Math.round(ry) & 3][Math.round(rx) & 3] < 5 ? 2 : 1));
      plot(rx, ry + 0.2, 1);
      plot(rx, ry + 1.5, 2);
      plot(rx, ry + 2.5, 2);
    }

    // 5. Round plump red vinyl seat cushion slowly rotating half a turn
    const seatY = 33.0, sRx = 41.5, sRy = 14.5;
    for (let j = 0; j <= 11; j++) {
      for (let x = Math.floor(cx - sRx); x <= Math.ceil(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const curve = Math.sqrt(Math.max(0, 1 - nx * nx)) * sRy;
        const py = Math.round(seatY + j + curve * 0.85);
        const ang = Math.acos(Math.max(-1, Math.min(1, nx)));
        const rib = Math.sin((ang + rot) * 4.0);
        let dens = 7.4;
        if (j === 11 || Math.abs(nx) > 0.96) dens = 16;
        else if (j > 8 || nx > 0.55) dens = 11.2;
        else if (nx < -0.45) dens = 4.2;
        if (Math.abs(rib) < 0.14) dens = 14.8;
        if (j >= 2 && j <= 4 && Math.abs(Math.cos(ang + rot)) > 0.94) dens = 0.0; // rotating chrome rivet
        buf[py * size + x] = bayer[py & 3][x & 3] < dens ? 2 : 1;
      }
    }
    for (let y = 17; y <= 49; y++) {
      const row = y * size;
      for (let x = Math.floor(cx - sRx); x <= Math.ceil(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const ny = (y - seatY) / sRy;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        if (d2 > 0.91) { buf[row + x] = ny < -0.25 ? 1 : 2; continue; }

        let dens = 6.2;
        if (d2 > 0.80 && ny > 0.1) dens = 10.6;
        else if (nx < -0.15 && ny < 0.25) dens = 3.2;
        else if (nx > 0.45 || ny > 0.45) dens = 9.8;
        if (((x + y) & 3) === 0) dens += 1.6; // glossy vinyl cross-hatch accent

        // Rotating cross-stitch seam lines
        const ca = Math.cos(rot), sa = Math.sin(rot);
        const rx = nx * ca + ny * sa;
        const ry = -nx * sa + ny * ca;
        if (Math.abs(rx) < 0.042 || Math.abs(ry) < 0.042) dens = 15.0;

        // Upper-left glossy specular bean
        if (Math.hypot((nx + 0.36) * 1.1, (ny + 0.36) * 1.7) < 0.20) dens = 0.0;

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
return barstool_mono;
},
function(){
const displaycase_mono = (() => {
  // コレクションケース　12fps・48コマ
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
      for (let x = Math.round(x0); x <= Math.round(x1); x++) buf[row + x] = fn(x, y);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheen = -76 + ((t + 16) % N) / N * 176;
    buf.fill(0);

    const xL = 37, xR = 103, yT = 24, yB = 127;
    const dxS = 18, dyS = -9;

    // Tiny feet under plinth
    for (const fx of [41, 93]) fillRect(fx, yB + 8, fx + 7, yB + 11, () => 2);
    fillRect(108, yB - 1, 115, yB + 2, () => 2);

    // 1. Rear vertical pillar seen through clear glass
    fillRect(xL + dxS, yT + dyS, xL + dxS + 3, yB + dyS, (x, y) => bayer[y & 3][x & 3] < 6.4 ? 2 : 1);

    // Front glass clear pane (airy light engraving)
    fillRect(xL + 2, yT + 6, xR - 2, yB - 2, (x, y) => bayer[y & 3][x & 3] < 1.6 ? 2 : 1);

    // Right glass side panel (slightly deeper cool halftone)
    for (let y = yT; y <= yB; y++) {
      for (let d = 1; d <= dxS; d++) {
        const sy = y + Math.round((d / dxS) * dyS);
        buf[sy * size + xR + d] = (d === dxS || d === 1) ? 2 : (bayer[sy & 3][(xR + d) & 3] < 4.2 ? 2 : 1);
      }
    }

    // 2. Three horizontal clear glass shelf boards inside cabinet
    for (const sy of [50, 75, 100]) {
      for (let d = 0; d <= dxS; d++) {
        const oy = sy + Math.round((d / dxS) * dyS);
        for (let x = xL + d + 2; x <= xR + d - 2; x++) {
          buf[oy * size + x] = (d === 0 || d === dxS) ? 2 : (bayer[oy & 3][x & 3] < 2.8 ? 2 : 1);
        }
      }
      fillRect(xL + 2, sy, xR - 2, sy + 3, (x, y) => y === sy ? 1 : (y === sy + 3 ? 2 : (bayer[y & 3][x & 3] < 6.4 ? 2 : 1)));
      // Shelf peg dots
      fillRect(xL + 4, sy + 3, xL + 6, sy + 5, () => 2);
      fillRect(xR - 6, sy + 3, xR - 4, sy + 5, () => 2);
    }

    // 3. Sweeping diagonal pure-white specular reflection across front glass door
    for (let y = yT + 6; y <= yB - 2; y++) {
      for (let x = xL + 2; x <= xR - 2; x++) {
        const diag = (x - xL) * 0.78 + (y - yT) * 0.56 - sheen;
        if (Math.abs(diag) < 6.5) buf[y * size + x] = 1;
        else if (Math.abs(diag - 13.0) < 2.2) buf[y * size + x] = 1;
        else if (Math.abs(diag - 7.5) < 1.0 && buf[y * size + x] === 1) buf[y * size + x] = 2; // subtle streak edge
      }
    }

    // 4. Slim vertical front mullions & door handle
    for (let y = yT; y <= yB; y++) {
      buf[y * size + xL] = 2; buf[y * size + xL + 1] = 1; buf[y * size + xL + 2] = 2;
      buf[y * size + xR - 2] = 2; buf[y * size + xR - 1] = 1; buf[y * size + xR] = 2;
      buf[(y + dyS) * size + xR + dxS] = 2;
    }
    fillRect(xR - 8, 73, xR - 5, 84, (x, y) => (x === xR - 8 || x === xR - 5 || y === 73 || y === 84) ? 2 : 1);

    // 5. Sleek dark metallic top cap & bottom plinth base
    for (let d = 0; d <= dxS; d++) {
      const sy = yT - 2 + Math.round((d / dxS) * dyS);
      for (let x = xL + d; x <= xR + d; x++) {
        buf[sy * size + x] = (d === 0 || d === dxS) ? 2 : (bayer[sy & 3][x & 3] < 7.2 ? 2 : 1);
      }
    }
    fillRect(xL, yT - 2, xR, yT + 5, (x, y) => (y === yT - 2 || y === yT + 5) ? 2 : (bayer[y & 3][x & 3] < (y === yT ? 3.5 : 10.2) ? 2 : 1));
    for (let d = 0; d <= dxS; d++) {
      const sy = yB + Math.round((d / dxS) * dyS);
      for (let j = 0; j <= 7; j++) buf[(sy + j) * size + xR + d] = (j === 7 || d === dxS) ? 2 : (bayer[(sy + j) & 3][(xR + d) & 3] < 11.4 ? 2 : 1);
    }
    fillRect(xL, yB, xR, yB + 7, (x, y) => (y === yB || y === yB + 7) ? 2 : (bayer[y & 3][x & 3] < (y === yB + 2 ? 4.2 : 10.4) ? 2 : 1));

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
return displaycase_mono;
},
function(){
const pegboard_mono = (() => {
  // 有孔ボード　12fps・48コマ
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

  function drawHook(hx, hy, sway, glint) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) plot(hx + dx, hy + dy, (dx < 0 || dy < 0) ? 1 : 2);
      }
    }
    const len = 23;
    const tipX = hx + Math.sin(sway) * len;
    const tipY = hy + 2 + Math.cos(sway) * len;
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const px = hx + (tipX - hx) * u;
      const py = hy + 2 + (tipY - (hy + 2)) * u;
      plot(px - 1.5, py, 2);
      plot(px - 0.5, py, glint && i > 10 && i < 22 ? 1 : 1);
      plot(px + 0.5, py, 2);
      plot(px + 1.5, py, 2);
    }
    for (let a = 0; a <= Math.PI * 0.9; a += 0.1) {
      const cx = tipX + 6.0 + Math.cos(Math.PI - a) * 6.0;
      const cy = tipY - 1.0 + Math.sin(a) * 6.4;
      plot(cx, cy - 1.2, 2);
      plot(cx, cy, 1);
      plot(cx, cy + 1.2, 2);
    }
    if (glint) {
      const gx = Math.round(tipX + 9), gy = Math.round(tipY + 2);
      for (let i = -4; i <= 4; i++) { plot(gx + i, gy, 1); plot(gx, gy + i, 1); }
    }
  }

  // Bake static birch wood pegboard panel + peg holes
  const xL = 22, xR = 130, yT = 22, yB = 130;
  for (let y = yT + 4; y <= yB + 5; y++) {
    for (let x = xR + 1; x <= xR + 5; x++) buf[y * size + x] = (x === xR + 5 || y === yB + 5) ? 2 : (bayer[y & 3][x & 3] < 10.5 ? 2 : 1);
  }
  for (let x = xL + 4; x <= xR + 5; x++) {
    for (let y = yB + 1; y <= yB + 5; y++) buf[y * size + x] = (y === yB + 5 || x === xR + 5) ? 2 : (bayer[y & 3][x & 3] < 10.5 ? 2 : 1);
  }
  for (let y = yT; y <= yB; y++) {
    for (let x = xL; x <= xR; x++) {
      const corner = (x <= xL + 1 && (y <= yT + 1 || y >= yB - 1)) || (x >= xR - 1 && (y <= yT + 1 || y >= yB - 1));
      if (corner) continue;
      if (x <= xL + 1 || x >= xR - 1 || y <= yT + 1 || y >= yB - 1) { buf[y * size + x] = 2; continue; }
      const grain = Math.sin((x - xL) * 0.22 + Math.sin((y - yT) * 0.06) * 1.4);
      let dens = 2.0;
      if (x <= xL + 4 || y <= yT + 4) dens = 0.0;
      else if (x >= xR - 3 || y >= yB - 3) dens = 4.6;
      else if (grain < -0.55) dens = 4.2;
      else if (grain > 0.65 && x < 96) dens = 0.4;
      buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  // Evenly spaced circular peg holes
  for (let py = yT + 14; py <= yB - 14; py += 16) {
    for (let px = xL + 14; px <= xR - 14; px += 16) {
      for (let dy = -3; dy <= 4; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.9) buf[(py + dy) * size + (px + dx)] = 2;
          else if (dy >= 2 && dy <= 4 && Math.abs(dx) <= 2) buf[(py + dy) * size + (px + dx)] = 1;
        }
      }
    }
  }
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.set(base);

    // Two swinging silver hooks
    drawHook(51.0, 52.0, Math.sin(ph + 0.5) * 0.16, Math.sin(ph + 0.5) > 0.55);
    drawHook(100.0, 52.0, Math.sin(ph - 0.6) * 0.16, Math.sin(ph - 1.4) > 0.55);

    // Small birch wooden mini ledge shelf mounted on lower center
    const sx0 = 42, sx1 = 112, sy = 96;
    for (const bx of [52, 99]) {
      for (let j = 0; j <= 14; j++) {
        plot(bx - 1, sy + 5 + j, 2);
        plot(bx, sy + 5 + j, 1);
        plot(bx + 1, sy + 5 + j, 1);
        plot(bx + 2, sy + 5 + j, 2);
      }
    }
    for (let y = sy - 4; y <= sy + 5; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if (y === sy - 4 || y === sy + 5 || x === sx0 || x === sx1) buf[y * size + x] = 2;
        else buf[y * size + x] = bayer[y & 3][x & 3] < (y < sy ? 0.6 : 5.4) ? 2 : 1;
      }
    }
    // Cast shadow line under mini shelf
    for (let x = sx0 + 2; x <= sx1; x++) {
      for (let j = 1; j <= 3; j++) buf[(sy + 5 + j) * size + x] = bayer[(sy + 5 + j) & 3][x & 3] < 8.5 ? 2 : 1;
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
return pegboard_mono;
},
function(){
const shoerack_mono = (() => {
  // 靴箱　12fps・48コマ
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
      for (let x = Math.round(x0); x <= Math.round(x1); x++) buf[row + x] = fn(x, y);
    }
  }

  function oak(x, y, baseD) {
    const g = Math.sin(y * 0.42 + Math.sin(x * 0.08) * 1.4);
    return bayer[y & 3][x & 3] < (baseD + (g > 0.7 ? 2.2 : (g < -0.7 ? -1.0 : 0))) ? 2 : 1;
  }

  const xL = 22, xR = 119, yT = 40, yB = 114;
  const dxS = 18, dyS = -11;

  // Bake cabinet shell + left closed shaker door + right interior shelves
  fillRect(xL + 4, yB, xR - 2, yB + 9, (x, y) => oak(x, y, 10.6));
  for (let d = 1; d <= dxS; d++) {
    const sy = yB + Math.round((d / dxS) * dyS);
    for (let j = 0; j <= 7; j++) buf[(sy + j) * size + xR - 2 + d] = oak(xR + d, sy, 11.4);
  }
  for (let y = yT; y <= yB; y++) {
    for (let d = 1; d <= dxS; d++) {
      const sy = y + Math.round((d / dxS) * dyS);
      buf[sy * size + xR + d] = (d === dxS || y === yB) ? 2 : oak(xR + d, sy, d >= dxS - 2 || y > yB - 6 ? 10.0 : 7.4);
    }
  }
  for (let d = 0; d <= dxS + 2; d++) {
    const sy = yT - 2 + Math.round((d / dxS) * dyS);
    for (let x = xL - 2 + d; x <= xR + 2 + d; x++) {
      buf[sy * size + x] = (d === 0 || d === dxS + 2 || x === xL - 2 + d || x === xR + 2 + d) ? 2 : oak(x, sy, 2.0);
    }
  }
  fillRect(xL, yT, xR, yB, (x, y) => (x < xL + 2 || x > xR - 2 || y < yT + 2 || y > yB - 2) ? 2 : oak(x, y, 5.8));

  // Left closed wooden door
  fillRect(28, 47, 67, 108, (x, y) => {
    if (x <= 29 || x >= 66 || y <= 48 || y >= 107) return 2;
    if (y === 54 || y === 101 || x === 35 || x === 60) return 2; // shaker molding
    return oak(x, y, 3.2);
  });
  fillRect(60, 72, 63, 81, (x, y) => (x === 60 || x === 63 || y === 72 || y === 81) ? 2 : 1);

  // Right interior cavity revealing 2 shelves
  const ix0 = 72, ix1 = 113, iy0 = 47, iy1 = 108;
  fillRect(ix0, iy0, ix1, iy1, (x, y) => bayer[y & 3][x & 3] < 13.4 ? 2 : 1);
  for (const sy of [67, 87]) {
    fillRect(ix0, sy, ix1, sy + 4, (x, y) => y === sy ? 1 : (y === sy + 4 ? 2 : oak(x, y, 6.2)));
  }
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const open = (0.5 - 0.5 * Math.cos(ph - 1.35)) * 0.92;

    buf.set(base);

    // Right hinged wooden door swinging smoothly open
    const hingeX = 113;
    const doorW = 41;
    const swingW = Math.round(doorW * Math.cos(open * 0.92));
    const projY = Math.round(Math.sin(open * 0.92) * 16.5);
    const doorEdgeX = hingeX - swingW;

    for (let i = 0; i <= swingW; i++) {
      const u = swingW > 0 ? i / swingW : 0;
      const x = doorEdgeX + i;
      const yShift = Math.round((1 - u) * projY);
      const y0 = iy0 + yShift, y1 = iy1 + yShift;
      for (let y = y0; y <= y1; y++) {
        if (i <= 1 || i >= swingW - 1 || y <= y0 + 1 || y >= y1 - 1) buf[y * size + x] = 2;
        else buf[y * size + x] = oak(x, y, open > 0.25 && u < 0.45 ? 1.8 : 3.4);
      }
      if (open > 0.08) {
        buf[(y0 - 1) * size + x] = 2;
        buf[(y1 + 1) * size + x] = 2;
      }
    }
    if (open > 0.12) {
      for (let y = iy0 + projY; y <= iy1 + projY; y++) {
        buf[y * size + doorEdgeX - 2] = 2;
        buf[y * size + doorEdgeX - 3] = 2;
      }
    }
    if (swingW >= 12) {
      const hx = doorEdgeX + 5;
      const hy = 72 + Math.round(projY * 0.85);
      fillRect(hx, hy, hx + 3, hy + 9, (x, y) => (x === hx || x === hx + 3 || y === hy || y === hy + 9) ? 2 : 1);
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
return shoerack_mono;
},
function(){
const clothesrack_mono = (() => {
  // ハンガーラック　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const base = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawPipe(x0, y0, x1, y1, thick) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
      if (thick) {
        plot(px - 1.5, py, 2); plot(px - 0.5, py, 1); plot(px + 0.5, py, 2); plot(px + 1.5, py, 2);
      } else {
        plot(px, py, 2); plot(px + 1, py, 2);
      }
    }
  }

  function drawCaster(cx, cy) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.7) plot(cx + dx, cy + dy, d < 1.8 ? 1 : (d > 3.2 ? 2 : 2));
      }
    }
  }

  function drawHanger(hx, hy, sway) {
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const rx = (lx, ly) => hx + lx * ca - ly * sa;
    const ry = (lx, ly) => hy + lx * sa + ly * ca;

    // Silver hook
    plot(hx, hy - 3, 1); plot(hx + 1.5, hy - 2, 1);
    drawPipe(rx(0, 3), ry(0, 3), rx(0, 11), ry(0, 11), false);

    // Triangular empty wooden hanger
    const yApex = 12.5, yEnd = 27.0, hw = 19.0;
    const drawBar = (ax, ay, bx, by) => {
      const steps = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.4);
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const px = ax + (bx - ax) * u, py = ay + (by - ay) * u;
        plot(px, py - 1.5, 2); plot(px, py - 0.5, 1); plot(px, py + 0.5, 1); plot(px, py + 1.6, 2);
      }
    };
    drawBar(rx(0, yApex), ry(0, yApex), rx(-hw, yEnd), ry(-hw, yEnd));
    drawBar(rx(0, yApex), ry(0, yApex), rx(hw, yEnd), ry(hw, yEnd));
    drawBar(rx(-hw, yEnd), ry(-hw, yEnd), rx(hw, yEnd), ry(hw, yEnd));
  }

  // Bake static frame + casters + wire mesh grid shelf
  drawCaster(32, 130); drawCaster(50, 119); drawCaster(108, 119); drawCaster(124, 130);
  drawPipe(50, 31, 50, 119, true);
  drawPipe(108, 31, 108, 119, true);
  // Lower wire mesh grid shelf (spaced crisply so ink contours stay airy!)
  for (let i = 0; i <= 4; i++) {
    const u = i / 4;
    drawPipe(49 + u * 60, 108, 32 + u * 91, 123, false);
  }
  drawPipe(49, 108, 109, 108, false);
  drawPipe(40, 115, 117, 115, false);
  drawPipe(31, 123, 124, 123, true);
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.set(base);

    // Two swinging empty wooden hangers
    drawHanger(60.0, 30.0, Math.sin(ph + 0.5) * 0.19);
    drawHanger(96.0, 30.0, Math.sin(ph - 0.35) * 0.19);

    // Front iron uprights + top horizontal garment bar
    drawPipe(30, 34, 30, 124, true);
    drawPipe(124, 34, 124, 124, true);
    drawPipe(30, 124, 50, 113, true);
    drawPipe(124, 124, 108, 113, true);
    drawPipe(30, 34, 50, 27, true);
    drawPipe(124, 34, 108, 27, true);
    for (let x = 26; x <= 128; x++) {
      plot(x, 26, 2); plot(x, 27, 1); plot(x, 28, 1); plot(x, 29, 2); plot(x, 30, 2);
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
return clothesrack_mono;
},
function(){
const stoolottoman_mono = (() => {
  // オットマン　12fps・48コマ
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

  function drawLeg(x0, y0, dx, len, back) {
    for (let j = 0; j <= len; j++) {
      const u = j / len;
      const hw = 6.2 - u * 2.2;
      const lx = x0 + dx * u;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const px = Math.round(lx + i), py = Math.round(y0 + j);
        const dens = (Math.abs(i) > hw - 1.2 || j === len) ? 16 : (back ? 10.6 : (i < -hw * 0.25 ? 2.4 : (i > hw * 0.35 ? 10.2 : 6.2)));
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
  }

  // Bake stationary wooden legs
  drawLeg(45, 98, -4.8, 28, true);
  drawLeg(110, 98, 4.8, 28, true);
  drawLeg(35, 105, -6.0, 31, false);
  drawLeg(120, 105, 6.0, 31, false);
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sink = 0.5 - 0.5 * Math.cos(ph + 0.5);
    const cx = 78.0;

    buf.set(base);

    // 2. Plump upholstered emerald fabric skirt
    for (let y = 78; y <= 110; y++) {
      const v = (y - 78) / 32;
      const bulge = Math.sin(v * Math.PI) * (2.8 + sink * 2.4);
      const hw = 52.0 + bulge;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const yBot = 107.0 - Math.pow(Math.max(0, Math.abs(nx) - 0.78) * 4.5, 2) * 3.2;
        if (y > yBot) continue;

        let dens = 8.4;
        if (v > 0.78 || nx > 0.35) dens = 11.4;
        else if (nx < -0.35 && v < 0.65) dens = 5.4;
        if (((x + y) % 4 === 0) && (x & 1) === 0) dens += 1.5; // velvet woven dot
        if (y >= yBot - 3.5 && Math.abs(nx) < 0.92) dens = 13.0; // wooden base trim bar
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Top diamond/rounded tufted seat cushion with sunken center button
    const topCy = 69.0 + sink * 2.0;
    const rx = 55.0 + sink * 2.0;
    const ry = 21.0;
    for (let y = 34; y <= 92; y++) {
      for (let x = 18; x <= 138; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - topCy) / ry;
        const sd = Math.pow(Math.abs(nx), 2.8) + Math.pow(Math.abs(ny), 2.8);
        if (sd > 1.0) continue;

        const distC = Math.hypot(nx, ny * 1.15);
        const dimple = Math.exp(-distC * distC * 14.0) * (0.35 + sink * 0.45);
        const py = Math.round(y + dimple * 5.6);

        let dens = 6.2;
        if (dimple > 0.42) dens = 11.8;
        else if (dimple > 0.22) dens = 8.8;
        else if (nx < -0.18 && ny < 0.25 && sd < 0.78) dens = 3.2;
        else if (ny > 0.52 || nx > 0.55) dens = 9.6;
        else if (ny < -0.52 && nx < 0.1) dens = 1.6;

        // 4 diagonal tufted fabric creases radiating from center button
        const diag = Math.abs(Math.abs(nx) - Math.abs(ny) * 1.1);
        if (diag < 0.065 && distC > 0.14 && distC < 0.80) {
          dens = (nx < 0 && ny < 0) ? 10.6 : 14.2;
        }
        // Subtle outline around top cushion edge separating from skirt
        if (sd > 0.90) dens = ny < -0.25 ? 2.0 : 15.0;

        buf[py * size + x] = bayer[py & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Center tufted dark fabric button
    const btnY = topCy + 2.0 + sink * 7.5;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const ell = (dx * dx) / 28 + (dy * dy) / 18;
        if (ell <= 1.0) {
          const px = Math.round(cx + dx), py = Math.round(btnY + dy);
          buf[py * size + px] = (dx < 0 && dy < 0 && ell < 0.45) ? 1 : 2;
        }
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
return stoolottoman_mono;
}
]);
