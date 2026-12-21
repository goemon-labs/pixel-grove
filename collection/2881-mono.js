window.pixelBatch("2881-mono",[
function(){
const aromadiffuser_mono = (() => {
  // アロマディフューザー　12fps・48コマ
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
  const cx = 78.0;

  // Bake slim wooden base ring under diffuser
  for (let y = 117; y <= 134; y++) {
    for (let x = 44; x <= 112; x++) {
      const nx = (x - cx) / 32.5;
      const ny = (y - 126.5) / 7.8;
      if (Math.abs(nx) <= 1.0 && (y < 126 || nx * nx + ny * ny <= 1.0)) {
        let dens = 6.2;
        if (Math.abs(nx) > 0.94 || y === 134) dens = 16;
        else if (nx < -0.35 && y < 128) dens = 2.4;
        else if (nx > 0.35 || y >= 131) dens = 10.6;
        base[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.55 + 0.45 * Math.sin(ph + 0.6);

    buf.set(base);

    // 2. White frosted glass teardrop body softly glowing radially from within
    const yTop = 48.0, yBot = 123.0;
    for (let y = yTop; y <= yBot; y++) {
      const u = (y - yTop) / (yBot - yTop);
      const hw = u < 0.08 ? 6.4 + u * 45.0 :
                 Math.sin(Math.pow(u, 0.72) * Math.PI * 0.86) * 40.5 + (1 - u) * 1.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        if (Math.abs(nx) > 1.0) continue;

        const distGlow = Math.hypot(nx * 0.95, (u - 0.62) * 1.35);
        const pinkLevel = Math.max(0, (1.0 - distGlow) * glow);

        // Airy frosted white dome with delicate halftone shadow & luminous center
        let dens = 1.6;
        if (nx > 0.70 || u > 0.94) dens = pinkLevel > 0.35 ? 4.8 : 7.8;
        else if (pinkLevel > 0.50) dens = 0.0;
        else if (pinkLevel > 0.25) dens = 1.2;
        else if (nx > 0.42) dens = 5.2;
        else if (nx < -0.25 && u < 0.72) dens = 0.0;
        // Frosted curved upper-left specular stripe
        if (u > 0.24 && u < 0.72 && Math.abs(nx + 0.52) < 0.14) dens = 0.0;
        // Mist nozzle lip at top
        if (u < 0.045) dens = nx < 0 ? 1.0 : 8.5;

        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    // Small mist outlet orifice hole + tiny power dot near bottom
    for (let dx = -3; dx <= 3; dx++) buf[yTop * size + Math.round(cx + dx)] = 2;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4.5) buf[(114 + dy) * size + Math.round(cx + dx)] = glow > 0.55 ? 1 : 2;
    }

    // 3. Delicate fine white mist puffs rising upward
    const puffs = 5;
    for (let p = 0; p < puffs; p++) {
      const u = ((t / N) + p / puffs) % 1.0;
      const my = yTop - 5.0 - u * 30.0;
      const mx = cx + Math.sin(u * 5.2 + ph) * (2.6 + u * 8.0);
      const rad = u < 0.25 ? 3.2 + u * 9.5 : (1.0 - u) * 8.2 + 2.0;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          if (dx * dx + dy * dy <= rad * rad) {
            const px = Math.round(mx + dx), py = Math.round(my + dy);
            if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
            buf[py * size + px] = (dx + dy > rad * 0.45) ? (bayer[py & 3][px & 3] < 3.8 ? 2 : 1) : 1;
          }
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
return aromadiffuser_mono;
},
function(){
const espressomachine_mono = (() => {
  // エスプレッソマシン　12fps・48コマ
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

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  // Bake static brushed steel & black espresso machine chassis
  fillRect(46, 26, 120, 122, (x, y) => bayer[y & 3][x & 3] < 11.4 ? 2 : 1);
  // Right perspective stainless side panel
  for (let y = 24; y <= 118; y++) {
    for (let d = 1; d <= 13; d++) {
      const py = y - Math.round(d * 0.4);
      buf[py * size + 120 + d] = (d === 13 || y === 118) ? 2 : (bayer[py & 3][(120 + d) & 3] < (d > 9 ? 9.6 : 5.4) ? 2 : 1);
    }
  }
  // Top stainless cup-warmer plate
  for (let d = 0; d <= 13; d++) {
    for (let x = 46 + d; x <= 120 + d; x++) {
      const py = 26 - Math.round(d * 0.4);
      buf[py * size + x] = (d === 0 || d === 13) ? 2 : (bayer[py & 3][x & 3] < 1.6 ? 2 : 1);
    }
  }
  // Front overhanging brushed stainless control head
  fillRect(36, 26, 122, 64, (x, y) => {
    if (x <= 37 || x >= 121 || y <= 27 || y >= 63) return 2;
    let dens = 2.6;
    if (x >= 45 && x <= 49) dens = 0.0; // vertical brushed sheen stripe
    else if (x >= 107 && x <= 112) dens = 6.2;
    else if (y >= 60) dens = 9.4;
    return bayer[y & 3][x & 3] < dens ? 2 : 1;
  });
  // Right steam dial knob
  for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
    const d = Math.hypot(dx, dy);
    if (d <= 7.0) plot(104 + dx, 45 + dy, d > 5.4 ? 2 : (dx + dy < -2 ? 1 : (bayer[(45 + dy) & 3][(104 + dx) & 3] < 9.8 ? 2 : 1)));
  }
  // Recessed dark brew bay with vertical brushed reflection
  fillRect(46, 65, 114, 111, (x, y) => bayer[y & 3][x & 3] < 12.6 ? 2 : 1);
  fillRect(59, 66, 101, 109, (x, y) => {
    let dens = x < 76 ? 4.8 : 9.4;
    if (x >= 64 && x <= 68) dens = 0.5;
    return bayer[y & 3][x & 3] < dens ? 2 : 1;
  });
  // Chrome grouphead + dual extraction spouts
  fillRect(65, 64, 94, 75, (x, y) => (x === 65 || x === 94 || y === 64 || y === 75) ? 2 : (y < 68 ? 1 : (bayer[y & 3][x & 3] < 6.4 ? 2 : 1)));
  fillRect(72, 76, 77, 81, (x, y) => (x === 72 || y === 76) ? 1 : 2);
  fillRect(83, 76, 88, 81, (x, y) => (x === 83 || y === 76) ? 1 : 2);
  // Black portafilter handle extending left-front diagonally
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const hx = 65.0 - u * 40.0, hy = 69.5 + u * 9.5;
    const r = u > 0.3 ? 5.2 : 3.8;
    for (let dy = -r; dy <= r; dy += 0.6) {
      plot(hx, hy + dy, (Math.abs(dy) > r - 1.2) ? 2 : (dy < -r * 0.25 ? 1 : (bayer[Math.round(hy + dy) & 3][Math.round(hx) & 3] < 10.6 ? 2 : 1)));
    }
  }
  for (let dy = -5; dy <= 5; dy++) plot(23, 79 + dy, Math.abs(dy) === 5 ? 2 : 1);
  // Perforated stainless drip tray base
  for (let d = 1; d <= 13; d++) {
    for (let y = 112; y <= 130; y++) {
      const py = y - Math.round(d * 0.4);
      buf[py * size + 122 + d] = (d === 13 || y === 130) ? 2 : (bayer[py & 3][(122 + d) & 3] < 7.8 ? 2 : 1);
    }
  }
  fillRect(36, 109, 122, 117, (x, y) => {
    const slot = y >= 111 && y <= 114 && (x % 9) < 4 && x > 42 && x < 116;
    if (slot) return 2;
    return y === 109 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1);
  });
  fillRect(34, 116, 122, 132, (x, y) => (y === 116 || y === 132 || x === 34 || x === 122) ? 2 : (bayer[y & 3][x & 3] < (y > 128 ? 9.8 : 5.4) ? 2 : 1));
  fillRect(39, 133, 47, 136, () => 2);
  fillRect(108, 133, 116, 136, () => 2);
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.set(base);

    // Center analog round pressure dial gauge with twitching needle
    const gcx = 79.0, gcy = 45.0;
    for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 11.5) plot(gcx + dx, gcy + dy, d > 8.6 ? 2 : 1);
    }
    const ang = -2.1 + Math.sin(ph) * 0.35;
    for (let r = 0; r <= 7.5; r += 0.7) plot(gcx + Math.cos(ang) * r, gcy + Math.sin(ang) * r, 2);

    // Left blinking power lamp
    const lampOn = 0.5 + 0.5 * Math.sin(ph * 2 + 0.8);
    fillRect(49, 41, 58, 50, (x, y) => {
      if (x === 49 || x === 58 || y === 41 || y === 50) return 2;
      return lampOn > 0.45 ? 1 : (bayer[y & 3][x & 3] < 9.2 ? 2 : 1);
    });
    if (lampOn > 0.65) {
      plot(47, 45, 2); plot(60, 45, 2); plot(53, 39, 2); plot(53, 52, 2);
    }

    // Two dark espresso drips falling alternately into drip tray
    const drops = [{ sx: 74.5, start: 40 }, { sx: 85.5, start: 16 }];
    for (const dr of drops) {
      const local = (t - dr.start + N) % N;
      if (local < 22) {
        const u = local / 22;
        if (u < 0.8) {
          const p = u / 0.8;
          const dy = 83.0 + p * p * 25.0;
          for (let j = -3; j <= 3; j++) for (let i = -2; i <= 2; i++) {
            if ((i * i) / 4 + (j * j) / 9 <= 1.0) plot(dr.sx + i, dy + j, (i < 0 && j > 0) ? 1 : 2);
          }
        } else {
          plot(dr.sx - 4, 108, 2); plot(dr.sx + 4, 108, 2);
          plot(dr.sx, 106, 2); plot(dr.sx - 2, 107, 1);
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
return espressomachine_mono;
},
function(){
const hotplate_mono = (() => {
  // ホットプレート　12fps・48コマ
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
          buf[row + x] = d > r - 1.9 ? 2 : fn(x, y);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    // Frame 0 starts nicely lifted showing curling steam!
    const lift = Math.max(0, Math.sin(ph + 0.55)) * 16.5;

    // 1. Side black carry handles + rubber feet + red rounded body
    fillRoundRect(14, 92, 27, 103, 3.5, (x, y) => bayer[y & 3][x & 3] < (y < 96 ? 6.5 : 11.4) ? 2 : 1);
    fillRoundRect(129, 92, 142, 103, 3.5, (x, y) => bayer[y & 3][x & 3] < (y < 96 ? 7.8 : 11.4) ? 2 : 1);
    fillRoundRect(34, 118, 46, 124, 1.5, () => 2);
    fillRoundRect(110, 118, 122, 124, 1.5, () => 2);

    fillRoundRect(24, 88, 132, 119, 8.5, (x, y) => {
      let dens = 7.4;
      if (y < 94) dens = x < 68 ? 3.2 : 5.4;
      else if (y > 113 || x > 120) dens = 11.2;
      else if (x < 54) dens = 4.6;
      if (((x + y) & 3) === 0) dens += 1.6; // glossy enamel cross-hatch
      return bayer[y & 3][x & 3] < dens ? 2 : 1;
    });
    // Temperature control slider on front-right
    fillRoundRect(93, 103, 115, 110, 2.0, () => 2);
    fillRoundRect(102, 104, 106, 109, 1.0, () => 1);
    fillRoundRect(83, 105, 87, 109, 1.5, () => 1); // tiny glowing power dot

    // 2. Flat black cast griddle cooking plate peeking out cleanly
    fillRoundRect(28, 79, 128, 92, 5.5, (x, y) => {
      if (y < 82) return bayer[y & 3][x & 3] < 6.4 ? 2 : 1;
      return bayer[y & 3][x & 3] < 11.8 ? 2 : 1;
    });

    // 3. Curling ribbon of white steam escaping from gap when lid lifts
    if (lift > 2.5) {
      const amt = Math.min(1, lift / 12.0);
      for (let i = 0; i < 40; i++) {
        const u = i / 39;
        if (u > amt * 1.15) continue;
        const wy = 79.0 - lift * 0.45 - u * 35.0;
        const wx = 68.0 + Math.sin(u * 6.0 - ph * 3.0) * (4.0 + u * 7.5);
        const rad = u < 0.35 ? 3.2 : 4.6 - u * 1.4;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            if (dx * dx + dy * dy <= rad * rad) {
              plot(wx + dx, wy + dy, dx + dy > rad * 0.45 ? (bayer[Math.round(wy + dy) & 3][Math.round(wx + dx) & 3] < 4.5 ? 2 : 1) : 1);
            }
          }
        }
      }
    }

    // 4. Red domed lid with clear viewing glass pane + arched black bridge handle
    const ly = -lift;
    fillRoundRect(26, 53 + ly, 130, 84 + ly, 8.5, (x, y) => {
      const ry = y - ly;
      let dens = 6.8;
      if (ry < 59) dens = x < 74 ? 2.6 : 4.8;
      else if (ry > 78 || x > 118) dens = 10.8;
      else if (x < 48) dens = 4.2;
      if (((x + y) & 3) === 0) dens += 1.5;
      return bayer[y & 3][x & 3] < dens ? 2 : 1;
    });
    // Silver rim framing top clear viewing glass pane
    fillRoundRect(46, 58 + ly, 110, 73 + ly, 4.2, (x, y) => {
      const ry = y - ly;
      if (x <= 49 || x >= 107 || ry <= 60 || ry >= 71) return 1; // bright silver rim
      let dens = 3.2;
      if (ry <= 62 || x <= 53) dens = 6.8;
      if (ry >= 69) dens = 6.2;
      let isBlack = bayer[y & 3][x & 3] < dens;
      if (Math.abs((x - 66) * 0.8 + (ry - 65) * 1.4) < 4.6) isBlack = false;
      else if (Math.abs((x - 82) * 0.8 + (ry - 65) * 1.4) < 2.2) isBlack = false;
      return isBlack ? 2 : 1;
    });
    // Matte black arched central bridge handle atop lid
    for (let x = 62; x <= 94; x++) {
      const arch = Math.sin(((x - 62) / 32) * Math.PI) * 7.8;
      const hy = 51 + ly - arch;
      plot(x, hy - 2.4, 2); plot(x, hy - 1.2, 1); plot(x, hy, 2); plot(x, hy + 1.2, 2); plot(x, hy + 2.4, 2);
    }
    fillRoundRect(61, 49 + ly, 67, 56 + ly, 1.5, () => 2);
    fillRoundRect(89, 49 + ly, 95, 56 + ly, 1.5, () => 2);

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
return hotplate_mono;
},
function(){
const electrictoothbrush_mono = (() => {
  // 電動歯ブラシ　12fps・48コマ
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
  const cx = 78.0;

  // Bake compact round white/blue charging dock base
  for (let y = 117; y <= 138; y++) {
    for (let x = 48; x <= 108; x++) {
      const nx = (x - cx) / 29.0;
      const ny = (y - 129.0) / 8.8;
      if (Math.abs(nx) <= 1.0 && (y < 128 || nx * nx + ny * ny <= 1.0)) {
        let dens = 1.6;
        if (Math.abs(nx) > 0.94 || y === 121 || y >= 137) dens = 16;
        else if (y <= 121) dens = nx < -0.2 ? 4.2 : 8.6; // blue dock collar
        else if (nx > 0.35 || y >= 134) dens = 5.4;
        else if (nx < -0.35) dens = 0.0;
        base[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const buzzing = t < 28;
    const buzzX = buzzing ? Math.sin(t * 2.4 + 0.6) * 4.2 : 0;
    const buzzTilt = buzzing ? Math.sin(t * 2.4 + 0.6) * 1.4 : 0;
    const ledOn = t < 34 ? (Math.sin(ph * 2) > -0.6 ? 1 : 0.4) : 0.25;

    buf.set(base);

    // 2. Slim rounded white & sky-blue toothbrush handle
    for (let y = 60; y <= 124; y++) {
      const u = (y - 60) / 64;
      const hw = u < 0.14 ? 9.2 + u * 40.0 : 14.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        if (Math.abs(nx) > 1.0) continue;

        let dens = 1.2;
        if (Math.abs(nx) > 0.89 || y === 60) dens = 16;
        else if (nx > 0.42 || u > 0.94) dens = 4.6;
        else if (nx < -0.28) dens = 0.0;

        // Sky-blue contoured rubber grip panel down center
        if (u > 0.24 && u < 0.82 && Math.abs(nx) < 0.48) {
          if (Math.abs(Math.abs(nx) - 0.46) < 0.08) dens = 16;
          else dens = nx < -0.1 ? 3.8 : (nx > 0.25 ? 9.4 : 6.8);
          if (u > 0.56 && (y % 6 === 0)) dens = 11.8; // rubber grip ridges
        }
        // Sky-blue collar ring
        if (u > 0.06 && u <= 0.12) dens = nx < 0 ? 4.2 : 9.4;
        // White power button oval
        if (Math.hypot(nx * 2.2, (y - 84.0) * 0.22) < 1.0) dens = 0.0;
        if (Math.abs(Math.hypot(nx * 2.2, (y - 84.0) * 0.22) - 1.0) < 0.18) dens = 16;
        // Glowing blue LED indicator dot near lower front
        const ld = Math.hypot(x - cx, y - 108.0);
        if (ld <= 4.6) dens = ld > 3.2 ? 16 : (ledOn > 0.6 ? 0.0 : 9.5);

        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Slender neck stem linking handle to vibrating round brush head
    for (let y = 36; y <= 62; y++) {
      const u = (62 - y) / 26;
      const hw = 6.0 - u * 1.6;
      const sx = cx + buzzTilt * u;
      for (let x = Math.round(sx - hw); x <= Math.round(sx + hw); x++) {
        const nx = (x - sx) / hw;
        const dens = Math.abs(nx) > 0.72 ? 16 : (nx < 0 ? (y < 46 ? 1.8 : 0.0) : (y < 46 ? 6.8 : 3.8));
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Tiny round oscillating brush head with radial bristle tufts
    const hcx = cx + buzzX, hcy = 30.0;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 11.4) continue;
        const px = Math.round(hcx + dx), py = Math.round(hcy + dy);
        let dens = 1.6;
        if (d > 9.4) dens = 16;
        else if (d > 7.8) dens = dx + dy < 0 ? 0.0 : 6.4;
        else if (d < 4.8) dens = 7.4; // inner sky-blue tuft ring
        else dens = (Math.round(Math.atan2(dy, dx) * 3.5) & 1) === 0 ? 0.0 : 8.5;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // Crisp vibration arc ticks while buzzing!
    if (buzzing) {
      for (const side of [-1, 1]) {
        for (let a = -0.65; a <= 0.65; a += 0.14) {
          const tx = Math.round(hcx + side * (16.5 + Math.cos(a) * 2.5));
          const ty = Math.round(hcy + Math.sin(a) * 11.0);
          buf[ty * size + tx] = 2;
          buf[ty * size + tx + side] = 2;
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
return electrictoothbrush_mono;
},
function(){
const electrickettle_mono = (() => {
  // 電気ケトル　12fps・48コマ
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
  const cx = 79.0;

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function disc(cx0, cy0, r, fn) {
    const lim = Math.ceil(r);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          const px = Math.round(cx0 + dx), py = Math.round(cy0 + dy);
          if (px >= 2 && px < size - 2 && py >= 2 && py < size - 2) buf[py * size + px] = fn(px, py, dx, dy);
        }
      }
    }
  }

  // Bake static power base
  for (let y = 117; y <= 135; y++) {
    for (let x = 37; x <= 121; x++) {
      const nx = (x - cx) / 41.0;
      const ny = (y - 127.0) / 8.5;
      if (Math.abs(nx) <= 1.0 && (y < 126 || nx * nx + ny * ny <= 1.0)) {
        const dens = (Math.abs(nx) > 0.94 || y === 135) ? 16 : (y >= 131 || nx > 0.45 ? 12.2 : (nx < -0.4 && y < 128 ? 6.8 : 9.8));
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  // 2-pass curved WHITE gooseneck spout on LEFT (outline first, bright white core second!)
  for (let i = 0; i <= 88; i++) {
    const u = i / 88;
    const sx = 53.0 - Math.sin(u * Math.PI * 0.58) * 33.0 - u * 2.5;
    const sy = 110.0 - Math.pow(u, 1.4) * 53.0;
    const rad = 6.6 - u * 2.8;
    disc(sx, sy, rad + 1.4, () => 2);
  }
  for (let i = 0; i <= 88; i++) {
    const u = i / 88;
    const sx = 53.0 - Math.sin(u * Math.PI * 0.58) * 33.0 - u * 2.5;
    const sy = 110.0 - Math.pow(u, 1.4) * 53.0;
    const rad = 5.4 - u * 2.4;
    disc(sx, sy, rad, (px, py, dx, dy) => {
      if (dy > rad * 0.35) return bayer[py & 3][px & 3] < 5.6 ? 2 : 1;
      if (dx + dy < -0.2) return 1;
      return bayer[py & 3][px & 3] < 1.2 ? 2 : 1;
    });
  }

  // 2-pass curved matte-black ergonomic handle on RIGHT (crisp inner highlight!)
  for (let i = 0; i <= 76; i++) {
    const u = i / 76;
    const hx = 103.0 + Math.sin(u * Math.PI) * 28.0;
    const hy = 62.0 + u * 52.0;
    disc(hx, hy, 6.0, () => 2);
  }
  for (let i = 0; i <= 76; i++) {
    const u = i / 76;
    const hx = 103.0 + Math.sin(u * Math.PI) * 28.0;
    const hy = 62.0 + u * 52.0;
    disc(hx, hy, 4.3, (px, py, dx) => {
      if (dx < -0.6) return bayer[py & 3][px & 3] < 4.2 ? 2 : 1;
      return bayer[py & 3][px & 3] < 10.6 ? 2 : 1;
    });
  }
  for (let x = 100; x <= 116; x++) {
    plot(x, 62, 2); plot(x, 63, 1); plot(x, 64, 2); plot(x, 65, 2); plot(x, 66, 2);
    plot(x, 109, 2); plot(x, 110, 1); plot(x, 111, 2); plot(x, 112, 2); plot(x, 113, 2);
  }

  // Plump rounded white kettle body
  for (let y = 55; y <= 119; y++) {
    const u = (y - 55) / 64;
    const hw = 24.0 + Math.pow(u, 0.72) * 13.5 - (u > 0.88 ? (u - 0.88) * 13.5 : 0);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const nx = (x - cx) / hw;
      if (Math.abs(nx) > 1.0) continue;
      let dens = 1.6;
      if (Math.abs(nx) > 0.93 || y === 61 || y === 119) dens = 16;
      else if (nx > 0.44 || u > 0.90) dens = 5.4;
      else if (nx < -0.25 && u < 0.82) dens = 0.0;
      if (nx > -0.62 && nx < -0.38 && u > 0.14 && u < 0.78) dens = 0.0;
      buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  // Rounded domed lid cap + black finial knob
  for (let x = 57; x <= 101; x++) {
    const nx = (x - cx) / 22.0;
    if (Math.abs(nx) <= 1.0) {
      const ly = 55 - Math.round(Math.sqrt(1 - nx * nx) * 7.0);
      for (let y = ly; y <= 60; y++) {
        buf[y * size + x] = (y === ly) ? 2 : (bayer[y & 3][x & 3] < (nx > 0.4 ? 5.2 : 1.0) ? 2 : 1);
      }
    }
  }
  for (let dy = -5; dy <= 3; dy++) for (let dx = -6; dx <= 6; dx++) {
    const ell = (dx * dx) / 34 + (dy * dy) / 20;
    if (ell <= 1.0) plot(cx + dx, 45 + dy, (dx < 0 && dy < 0 && ell < 0.5) ? 1 : 2);
  }
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.set(base);

    // Glowing red switch lamp pulsing at bottom-front right
    const lampOn = 0.55 + 0.45 * Math.sin(ph * 2 + 0.5);
    for (let y = 123; y <= 130; y++) for (let x = 94; x <= 106; x++) {
      const isBorder = y === 123 || y === 130 || x === 94 || x === 106;
      buf[y * size + x] = isBorder ? 2 : (lampOn > 0.48 ? 1 : (bayer[y & 3][x & 3] < 6.0 ? 2 : 1));
    }

    // Two small white steam puffs rising cleanly sequentially from gooseneck tip
    for (const start of [38, 14]) {
      const local = (t - start + N) % N;
      if (local < 22) {
        const u = local / 22;
        const sx = 22.0 + Math.sin(u * 4.5) * 5.0 - u * 2.2;
        const sy = 50.0 - u * 31.0;
        const rad = u < 0.35 ? 3.5 + u * 9.0 : (1.0 - u) * 8.0 + 1.8;
        disc(sx, sy, rad, (px, py, dx, dy) => (dx + dy > rad * 0.45) ? (bayer[py & 3][px & 3] < 3.6 ? 2 : 1) : 1);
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
return electrickettle_mono;
},
function(){
const starprojector_mono = (() => {
  // プラネタリウムライト　12fps・48コマ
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
  const cx = 78.0, dyBase = 104.0, R = 40.0;

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function sparkle(px, py, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(px + i, py - 1, 2); plot(px + i, py + 1, 2);
      plot(px - 1, py + i, 2); plot(px + 1, py + i, 2);
    }
    for (let i = -r; i <= r; i++) { plot(px + i, py, 1); plot(px, py + i, 1); }
    plot(px, py, 1);
  }

  // Bake matte-black tabletop collar base & hemisphere dome (structured dark halftone)
  for (let y = 102; y <= 132; y++) {
    const u = (y - 102) / 30;
    const hw = 42.0 + u * 5.8;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const nx = (x - cx) / hw;
      if (y > 123 && nx * nx + Math.pow((y - 123.5) / 9.2, 2) > 1.0) continue;
      let dens = 10.6;
      if (Math.abs(nx) > 0.94 || y >= 130) dens = 16;
      else if (y <= 106) dens = nx < -0.1 ? 3.2 : 6.4; // silver collar bevel
      else if (nx > 0.42) dens = 12.6;
      else if (nx < -0.35) dens = 8.4;
      base[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  // Small front control buttons
  for (const bx of [cx - 12, cx + 12]) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
      if ((dx * dx) / 22 + (dy * dy) / 8 <= 1.0) base[(118 + dy) * size + Math.round(bx + dx)] = (Math.abs(dx) < 2 && Math.abs(dy) < 2) ? 1 : 2;
    }
  }
  for (let y = Math.floor(dyBase - R); y <= Math.floor(dyBase); y++) {
    for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - dyBase;
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const nx = dx / R, ny = dy / R;
      let dens = 10.8;
      if (d > R - 2.0) dens = 16;
      else if (nx > 0.45 || ny > -0.15) dens = 13.0;
      else if (nx < -0.25 && ny < -0.35) dens = 7.4;
      base[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  const domeStars = [
    [0.0, 0.25], [0.8, 0.45], [1.6, 0.30], [2.4, 0.55],
    [3.1, 0.22], [3.9, 0.48], [4.7, 0.34], [5.5, 0.58],
    [0.4, 0.72], [1.2, 0.78], [2.1, 0.74], [2.9, 0.80],
    [3.6, 0.70], [4.4, 0.76], [5.2, 0.72], [5.9, 0.78],
    [1.0, 0.14], [2.7, 0.15], [4.3, 0.16], [5.6, 0.18],
  ];
  const motes = [
    { x0: 49, y0: 56, dx: -18, dy: -36, off: 0 },
    { x0: 65, y0: 44, dx: -12, dy: -28, off: 12 },
    { x0: 84, y0: 42, dx: 7,   dy: -28, off: 24 },
    { x0: 102, y0: 49, dx: 18, dy: -32, off: 36 },
    { x0: 56, y0: 49, dx: -25, dy: -24, off: 18 },
    { x0: 95, y0: 56, dx: 22,  dy: -26, off: 30 },
    { x0: 76, y0: 41, dx: -2,  dy: -31, off: 6 },
    { x0: 90, y0: 44, dx: 12,  dy: -31, off: 42 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.set(base);

    // Rotate bright white star pinholes across dark matte dome
    for (const [lon0, lat] of domeStars) {
      const lon = lon0 + ph;
      const sx = Math.sin(lon), sz = Math.cos(lon);
      if (sz <= 0.12) continue;
      const radXY = Math.sin(lat * Math.PI * 0.52) * (R - 3.5);
      const px = cx + sx * radXY;
      const py = dyBase - Math.cos(lat * Math.PI * 0.52) * (R - 3.5);
      plot(px, py, 1); plot(px + 1, py, 1); plot(px, py + 1, 1);
      if (sz > 0.70) {
        for (let i = -3; i <= 3; i++) { plot(px + i, py, 1); plot(px, py + i, 1); }
      }
    }

    // Soft starlight motes floating upward above dome
    for (const m of motes) {
      const u = ((t + m.off) % N) / N;
      const px = Math.round(m.x0 + m.dx * u);
      const py = Math.round(m.y0 + m.dy * u);
      if (py < 8 || px < 8 || px > size - 9) continue;
      if (u > 0.16 && u < 0.70) sparkle(px, py, 4);
      else { plot(px, py, 1); plot(px + 1, py, 1); plot(px, py + 1, 1); }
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
return starprojector_mono;
},
function(){
const wafflemaker_mono = (() => {
  // ワッフルメーカー　12fps・48コマ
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
  const cx = 78.0;

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    // Wide open on frame 0 revealing crisscross waffle grid, then closes cleanly
    const raw = Math.sin(ph + 0.55);
    const open = Math.max(0, Math.min(1, (raw + 0.35) * 1.1));

    // 1. Feet + lower round red housing base
    for (const fx of [42, 114]) {
      for (let y = 130; y <= 134; y++) for (let x = fx - 5; x <= fx + 5; x++) buf[y * size + x] = 2;
    }
    const baseY = 107.0, rx = 47.0, ry = 18.8;
    for (let y = 105; y <= 130; y++) {
      for (let x = 28; x <= 128; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - (baseY + 10.5)) / ry;
        if (Math.abs(nx) <= 1.0 && (y < 112 || nx * nx + ny * ny <= 1.0)) {
          let dens = 7.4;
          if (y > 125 || nx > 0.45) dens = 11.2;
          else if (nx < -0.35) dens = 4.2;
          if (((x + y) & 3) === 0) dens += 1.4;
          buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
    // Lower front handle bar
    for (let y = 123; y <= 129; y++) for (let x = 58; x <= 98; x++) {
      buf[y * size + x] = (y === 123 || y === 129) ? 2 : (y === 125 ? 1 : 2);
    }

    // Lower rim + black crisscross waffle grid iron plate
    for (let y = 88; y <= 126; y++) {
      for (let x = 28; x <= 128; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - baseY) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        if (d2 > 0.90) { buf[y * size + x] = 2; continue; }
        if (d2 > 0.78) {
          buf[y * size + x] = bayer[y & 3][x & 3] < (ny < 0 ? 3.2 : 10.8) ? 2 : 1;
        } else {
          // Crisp waffle iron crisscross grid
          const gx = Math.abs(Math.round((x - cx) * 0.9)) % 9 < 2;
          const gy = Math.abs(Math.round((y - baseY) * 1.45)) % 9 < 2;
          buf[y * size + x] = (gx || gy) ? (ny < 0.2 ? 1 : (bayer[y & 3][x & 3] < 6.0 ? 2 : 1)) : (bayer[y & 3][x & 3] < 13.0 ? 2 : 1);
        }
      }
    }

    // 2. White steam puffs rising when lid is open
    if (open > 0.25) {
      for (const off of [0, 18]) {
        const u = ((t + off) % 36) / 36;
        const sx = cx + Math.sin(u * 5.0 + off) * 12.5 + (off ? 7 : -9);
        const sy = 100.0 - u * 40.0;
        const rad = 3.8 + Math.sin(u * Math.PI) * 4.0;
        if (sy > 12) {
          for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
            for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
              if (dx * dx + dy * dy <= rad * rad) {
                plot(sx + dx, sy + dy, dx + dy > rad * 0.45 ? (bayer[Math.round(sy + dy) & 3][Math.round(sx + dx) & 3] < 3.5 ? 2 : 1) : 1);
              }
            }
          }
        }
      }
    }

    // 3. Hinged upper red round lid rotating upward around back edge
    const hingeY = 92.0;
    const lidAng = open * 1.28;
    const innerRy = Math.max(0.1, Math.sin(lidAng) * 30.5);

    if (open > 0.18) {
      const lidCy = hingeY - innerRy * 0.92;
      for (let y = Math.floor(lidCy - innerRy - 9); y <= Math.ceil(hingeY); y++) {
        for (let x = 28; x <= 128; x++) {
          const nx = (x - cx) / rx;
          const ny = (y - (lidCy - 4.5)) / Math.max(4, innerRy + 2.2);
          const d2 = nx * nx + ny * ny;
          if (d2 <= 1.02) {
            let dens = 6.8;
            if (d2 > 0.92) dens = 16;
            else if (nx < -0.3) dens = 3.6;
            else if (nx > 0.4) dens = 11.2;
            buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
        }
      }
      // Visible inner black waffle grid iron facing forward
      for (let y = Math.floor(lidCy - innerRy); y <= Math.ceil(lidCy + innerRy); y++) {
        for (let x = 34; x <= 122; x++) {
          const nx = (x - cx) / (rx - 6.4);
          const ny = (y - lidCy) / Math.max(3, innerRy);
          const d2 = nx * nx + ny * ny;
          if (d2 > 1.0) continue;
          if (d2 > 0.92) { buf[y * size + x] = 2; continue; }
          const gx = Math.abs(Math.round((x - cx) * 0.9)) % 9 < 2;
          const gy = Math.abs(Math.round((y - lidCy) * 1.2)) % 9 < 2;
          buf[y * size + x] = (gx || gy) ? (ny < 0 ? 1 : (bayer[y & 3][x & 3] < 6.0 ? 2 : 1)) : (bayer[y & 3][x & 3] < 13.0 ? 2 : 1);
        }
      }
      // Handle tab sticking above top of opened lid
      for (let y = Math.floor(lidCy - innerRy - 7); y <= Math.floor(lidCy - innerRy - 3); y++) {
        for (let x = 64; x <= 92; x++) buf[y * size + x] = (y === Math.floor(lidCy - innerRy - 5)) ? 1 : 2;
      }
    } else {
      const closedCy = baseY - 9.0 + (1 - open / 0.18) * 2.2;
      for (let y = Math.floor(closedCy - ry - 7); y <= Math.ceil(baseY + ry * 0.4); y++) {
        for (let x = 28; x <= 128; x++) {
          const nx = (x - cx) / rx;
          const ny = (y - closedCy) / (ry + 2.8);
          const d2 = nx * nx + ny * ny;
          if (d2 <= 1.0) {
            let dens = 6.8;
            if (d2 > 0.92) dens = 16;
            else if (d2 < 0.35 && nx < 0.05 && ny < 0.05) dens = 0.0;
            else if (nx < -0.22 && ny < 0.25) dens = 3.2;
            else if (nx > 0.42 || ny > 0.5) dens = 11.2;
            buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
        }
      }
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) plot(cx + dx, closedCy - 2 + dy, dx * dx + dy * dy <= 3 ? 1 : 2);
      }
      for (let y = Math.floor(baseY + 7); y <= Math.floor(baseY + 11); y++) for (let x = 58; x <= 98; x++) {
        buf[y * size + x] = y === Math.floor(baseY + 8) ? 1 : 2;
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
return wafflemaker_mono;
},
function(){
const garmentsteamer_mono = (() => {
  // 衣類スチーマー　12fps・48コマ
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

    const ts = (t + 14) % N;
    const triggerPress = ts < 26 ? Math.min(1, Math.sin((ts / 26) * Math.PI) * 1.4) : 0;
    const puffAmt = ts >= 2 && ts < 42 ? (ts - 2) / 40 : -1;

    // 1. Sleek white rear curved ergonomic handle
    for (let i = 0; i <= 72; i++) {
      const u = i / 72;
      const hx = 99.0 + Math.sin(u * Math.PI * 0.72) * 19.5 + u * 5.8;
      const hy = 57.0 + u * 71.0;
      const hw = 10.0 - u * 0.9;
      for (let dx = -hw; dx <= hw; dx += 0.6) {
        const nx = dx / hw;
        const dens = Math.abs(nx) > 0.85 ? 16 : (nx < -0.3 ? 0.0 : (nx > 0.35 ? 4.8 : 1.6));
        plot(hx + dx, hy, bayer[Math.round(hy) & 3][Math.round(hx + dx) & 3] < dens ? 2 : 1);
      }
    }
    // Lower base foot platform
    for (let y = 119; y <= 132; y++) for (let x = 80; x <= 131; x++) {
      const isEdge = y === 119 || y === 132 || x === 80 || x === 131;
      buf[y * size + x] = isEdge ? 2 : (bayer[y & 3][x & 3] < (y < 123 ? 0.6 : (y > 128 || x > 122 ? 5.2 : 2.0)) ? 2 : 1);
    }

    // 2. Pressable trigger button on front face of handle
    const bx = Math.round(99.0 + triggerPress * 4.2);
    for (let y = 73; y <= 86; y++) {
      for (let x = bx - 4; x <= bx; x++) {
        buf[y * size + x] = (x === bx - 4 || y === 73 || y === 86) ? 2 : (triggerPress > 0.4 ? 1 : (bayer[y & 3][x & 3] < 7.8 ? 2 : 1));
      }
    }

    // 3. Translucent clear blue cylindrical water tank with sloshing waterline
    const tcx = 100.0, ty0 = 92, ty1 = 122, thw = 20.5;
    const slosh = Math.sin(ph * 2) * 0.6;
    for (let y = ty0; y <= ty1; y++) {
      const v = (y - ty0) / (ty1 - ty0);
      const hw = thw * (0.86 + Math.sin(v * Math.PI) * 0.14);
      for (let x = Math.round(tcx - hw); x <= Math.round(tcx + hw); x++) {
        const nx = (x - tcx) / hw;
        if (Math.abs(nx) > 0.92 || y === ty0 || y === ty1) { buf[y * size + x] = 2; continue; }
        const water = 0.28 + slosh * nx;
        let dens = v < water ? 1.4 : 7.4;
        if (Math.abs(v - water) < 0.045) dens = 15.0; // crisp waterline ring
        else if (v > 0.80 || nx > 0.52) dens = v < water ? 3.2 : 10.6;
        // Glossy white vertical reflection stripe on clear tank
        if (nx > -0.68 && nx < -0.45 && v > 0.10 && v < 0.88) dens = 0.0;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Steamer white upper nozzle head angling forward-left
    for (let y = 36; y <= 71; y++) {
      const u = (y - 36) / 35;
      const xL = 66, xR = Math.round(120 - Math.pow(Math.max(0, u - 0.6), 2) * 41.0);
      for (let x = xL; x <= xR; x++) {
        const vx = (x - xL) / (xR - xL);
        let dens = 1.8;
        if (y <= 37 || y >= 70 || x === xR) dens = 16;
        else if (y <= 43 && vx < 0.78) dens = 0.0;
        else if (y >= 64 || vx > 0.82) dens = 5.4;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    // Small indicator light on top-back
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 9) buf[(44 + dy) * size + (108 + dx)] = puffAmt >= 0 ? 1 : 2;
    }

    // 5. Silver faceplate steam nozzle with horizontal vent slots
    for (let y = 30; y <= 74; y++) {
      const u = (y - 30) / 44;
      const curveX = 61 + Math.abs(u - 0.5) * 3.5;
      for (let x = Math.round(curveX); x <= Math.round(curveX + 7); x++) {
        const slot = (y === 40 || y === 41 || y === 50 || y === 51 || y === 60 || y === 61 || y === 68) && x <= curveX + 3.5;
        if (slot || x === Math.round(curveX) || x === Math.round(curveX + 7) || y === 30 || y === 74) buf[y * size + x] = 2;
        else buf[y * size + x] = (x < curveX + 3) ? 1 : (bayer[y & 3][x & 3] < 4.8 ? 2 : 1);
      }
    }

    // 6. Billowing white steam puffs blasting forward-left from nozzle
    if (puffAmt >= 0) {
      for (let k = 0; k < 4; k++) {
        const u = Math.min(1, Math.max(0, puffAmt * 1.35 - k * 0.16));
        if (u <= 0 || u >= 1) continue;
        const px = 55.0 - u * 40.0;
        const py = 51.0 + Math.sin(u * 5.0 + k * 1.9) * (5.5 + u * 12.0) - u * 4.5;
        const rad = u < 0.35 ? 4.2 + u * 18.0 : (1.0 - u) * 11.5 + 2.5;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            if (dx * dx + dy * dy <= rad * rad) {
              plot(px + dx, py + dy, (dx + dy > rad * 0.4 || u > 0.75) ? (bayer[Math.round(py + dy) & 3][Math.round(px + dx) & 3] < 3.6 ? 2 : 1) : 1);
            }
          }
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
return garmentsteamer_mono;
},
function(){
const curlingiron_mono = (() => {
  // ヘアアイロン　12fps・48コマ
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

  function drawArm(px, py, angle, len, isUpper) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.6) {
      const u = i / len;
      const wid = u > 0.9 ? 9.6 * Math.sqrt(Math.max(0.1, (1 - u) / 0.1)) : 9.2 - u * 0.9;
      for (let s = -wid; s <= wid; s += 0.6) {
        const x = Math.round(px + ca * i + nx * s);
        const y = Math.round(py + sa * i + ny * s);
        if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) continue;
        const innerSide = isUpper ? (s > wid - 4.8) : (s < -wid + 4.8);
        let dens = 3.2; // pastel pink airy-mid engraving
        if (Math.abs(s) > wid - 1.3 || i < 1.2 || i > len - 1.2) dens = 16;
        else if (innerSide && u > 0.34 && u < 0.90) {
          // Dark glossy ceramic heating plate inside jaws
          dens = Math.abs(u - 0.62) < 0.08 ? 6.2 : 12.6;
        } else if (isUpper ? s < -wid * 0.35 : s < -wid * 0.2) {
          dens = (u > 0.15 && u < 0.8) ? 0.0 : 1.4;
        } else if (isUpper ? s > wid * 0.25 : s > wid * 0.35) {
          dens = 7.4;
        }
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    // Hero frame 0 nicely open in clear V silhouette
    const clamp = Math.pow(Math.max(0, Math.sin(ph + 0.15)), 2.2);
    const spread = (1.0 - clamp) * 0.28 + 0.055;
    const baseAng = -2.35;
    const pivotX = 117.0, pivotY = 115.0;
    const armLen = 116.0;

    drawArm(pivotX, pivotY, baseAng - spread, armLen, false);
    drawArm(pivotX, pivotY, baseAng + spread, armLen, true);

    // Metallic hinge collar & pivot rivet at bottom-right end
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.8) continue;
        let dens = 4.2;
        if (d > 8.2) dens = 16;
        else if (d < 4.2) dens = (dx < 0 && dy < 0) ? 0.0 : (d > 2.8 ? 16 : 6.2);
        else if (dx + dy > 4.0) dens = 9.4;
        else if (dx + dy < -3.0) dens = 0.8;
        plot(pivotX + dx, pivotY + dy, bayer[Math.round(pivotY + dy) & 3][Math.round(pivotX + dx) & 3] < dens ? 2 : 1);
      }
    }

    // Glowing power indicator lamp near upper handle grip
    const upperAng = baseAng + spread;
    const lx = pivotX + Math.cos(upperAng) * 30.0 - Math.sin(upperAng) * 1.0;
    const ly = pivotY + Math.sin(upperAng) * 30.0 + Math.cos(upperAng) * 1.0;
    const lampBright = clamp > 0.35;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.8) plot(lx + dx, ly + dy, d > 2.6 ? 2 : (lampBright ? 1 : (bayer[Math.round(ly + dy) & 3][Math.round(lx + dx) & 3] < 8.5 ? 2 : 1)));
    }

    // Snap sparkle ticks when clamping shut
    if (clamp > 0.78) {
      const tx = Math.round(pivotX + Math.cos(baseAng) * (armLen + 5));
      const ty = Math.round(pivotY + Math.sin(baseAng) * (armLen + 5));
      for (let i = -5; i <= 5; i++) { plot(tx + i, ty, 1); plot(tx, ty + i, 1); }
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
return curlingiron_mono;
},
function(){
const smartspeaker_mono = (() => {
  // スマートスピーカー　12fps・48コマ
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
  const cx = 78.0, rx = 49.0, ry = 20.0, topY = 42.0, botY = 115.0;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const pulse = Math.sin(((t + 10) % N) / N * TAU) * 0.5 + 0.5;

    // 1. Cylindrical heather-gray woven fabric body
    for (let y = Math.floor(topY); y <= Math.floor(botY + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1.0) continue;
        const curve = Math.sqrt(Math.max(0, 1 - nx * nx)) * ry;
        if (y > botY + curve || y < topY + curve * 0.15) continue;

        let dens = 5.4;
        if (nx > 0.42 || y > botY + curve - 5.0) dens = 9.4;
        else if (nx < -0.18) dens = 3.2;
        if (nx < -0.52 && nx > -0.75) dens = 1.0;

        // Crisp speaker fabric mesh dot weave
        if (((x + y) & 1) === 0 && (x & 3) < 2) dens += 2.2;
        // Ambient light bounce on top rim of cloth
        if (y <= topY + curve + 5.5 && pulse > 0.35 && nx < 0.25) dens -= 2.4;
        // Dark matte rubber bottom base trim
        if (y >= botY + curve - 4.8) dens = 13.8;
        if (Math.abs(nx) > 0.96 || y >= botY + curve - 1.5) dens = 16;

        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 2. Top circular matte-charcoal cap disc + chasing glowing LED ring
    for (let y = Math.floor(topY - ry - 2); y <= Math.ceil(topY + ry + 2); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - topY) / ry;
        const r = Math.hypot(nx, ny);
        if (r > 1.0) continue;

        if (r >= 0.94) {
          buf[y * size + x] = 2;
        } else if (r >= 0.72) {
          // Chasing LED ring sweeping smoothly full circle
          const ang = Math.atan2(ny, nx);
          const diff = Math.cos(ang - ph);
          let dens = 6.2;
          if (pulse > 0.65 && diff > -0.25) dens = 0.0;
          else if (diff > 0.45) dens = 0.0;
          else if (diff > 0.0) dens = 2.0;
          else if (diff > -0.45) dens = 4.6;
          else dens = 8.4;
          buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else if (r >= 0.68) {
          buf[y * size + x] = 2;
        } else {
          // Matte dark top disc with subtle circular mic marks (no text!)
          let dens = (nx < -0.2 && ny < -0.2) ? 10.6 : 12.8;
          if (Math.hypot(nx, ny) < 0.14) dens = 5.4;
          if (Math.abs(Math.abs(nx) - 0.36) < 0.055 && Math.abs(ny) < 0.08) dens = 4.2;
          if (Math.abs(nx) < 0.055 && Math.abs(Math.abs(ny) - 0.36) < 0.08) dens = 4.2;
          buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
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
return smartspeaker_mono;
}
]);
