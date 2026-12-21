window.pixelBatch("2271-mono",[
function(){
const spdup_mono = (() => {
  // 速度上昇　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function drawFeather(x0, y0, angle, len, width, dMain, dHi, dSh) {
    layer.fill(0);
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.6) {
      const u = i / len;
      const hw = width * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.96);
      if (hw < 0.7) continue;
      for (let s = -hw - 2.0; s <= hw + 2.0; s += 0.6) {
        const px = Math.round(x0 + ca * i + nx * s);
        const py = Math.round(y0 + sa * i + ny * s);
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        const ad = Math.abs(s);
        const idx = py * S + px;
        if (ad > hw) {
          if (layer[idx] === 0) layer[idx] = 2; // crisp black contour separating overlapping feathers
        } else {
          let dens = dMain;
          if (Math.abs(s) < 0.85 && u > 0.1 && u < 0.9) dens = 12.0; // central rachis quill line
          else if (s < -hw * 0.3) dens = dHi;
          else if (s > hw * 0.45) dens = dSh;
          layer[idx] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) buf[i] = layer[i];
  }

  function drawChevron(cx, cy, glow) {
    mask.fill(0);
    for (let dx = -16; dx <= 16; dx++) {
      const top = Math.round(cy + Math.abs(dx) * 0.85);
      for (let t = 0; t <= 10; t++) {
        const px = Math.round(cx + dx), py = top + t;
        if (px >= 6 && px < S - 6 && py >= 6 && py < S - 6) {
          mask[py * S + px] = t < 2 ? 3 : (t > 8 ? 2 : 1);
        }
      }
    }
    const densMid = glow > 0.5 ? 1.4 : 4.6;
    for (let y = 6; y < S - 6; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const idx = row + x;
        const m = mask[idx];
        if (m) {
          if (m === 3) buf[idx] = 1;
          else if (m === 2) buf[idx] = bayer[y & 3][x & 3] < 10.5 ? 2 : 1;
          else buf[idx] = bayer[y & 3][x & 3] < densMid ? 2 : 1;
        } else if (
          mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S] ||
          mask[idx - 2] || mask[idx + 2] || mask[idx - S * 2] || mask[idx + S * 2] ||
          mask[idx - S - 1] || mask[idx - S + 1] || mask[idx + S - 1] || mask[idx + S + 1]
        ) {
          buf[idx] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);

    const flap = Math.sin(phase) * 0.14;
    const baseLift = Math.round(Math.sin(phase) * -5.0);
    const rootX = 29.0;
    const rootY = 102.0 + baseLift;

    drawFeather(rootX + 4, rootY + 2, -0.02 + flap * 0.55, 44, 7.6, 10.2, 6.8, 12.8);
    drawFeather(rootX + 2, rootY - 4, -0.20 + flap * 0.72, 55, 8.8, 7.6, 4.2, 11.4);
    drawFeather(rootX,     rootY - 9, -0.38 + flap * 0.88, 64, 10.0, 5.2, 2.0, 9.2);
    drawFeather(rootX - 2, rootY - 14, -0.58 + flap * 1.05, 71, 11.2, 3.8, 1.0, 7.6);
    drawFeather(rootX - 4, rootY - 14, -0.78 + flap * 1.15, 51, 9.4, 2.0, 0.0, 5.5);

    // Shoulder joint curve
    for (let dy = -14; dy <= 12; dy++) {
      for (let dx = -10; dx <= 16; dx++) {
        const d = Math.hypot(dx / 13.8, dy / 12.6);
        if (d > 1.18) continue;
        const ix = Math.round(rootX + dx + 4), iy = Math.round(rootY - 2 + dy);
        if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
        const idx = iy * S + ix;
        if (d > 1.0) {
          if (buf[idx] === 0) buf[idx] = 2;
        } else {
          const dens = dx + dy < -5 ? 1.0 : (dy > 5 ? 9.8 : 4.2);
          buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
        }
      }
    }

    // Rhythmic bouncing double chevrons
    const bounce1 = Math.max(0, Math.sin(phase * 2));
    const bounce2 = Math.max(0, Math.sin(phase * 2 - 0.85));
    drawChevron(113, 94 - Math.round(bounce1 * 8.0), bounce1);
    drawChevron(113, 64 - Math.round(bounce2 * 8.0), bounce2);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spdup_mono;
},
function(){
const atkdown_mono = (() => {
  // 攻撃力低下　12fps・42コマ
  const S = 156;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const sword = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function drawDownChevron(cx, cy, glow) {
    mask.fill(0);
    for (let dx = -21; dx <= 21; dx++) {
      const bot = Math.round(cy - Math.abs(dx) * 0.84);
      for (let t = 0; t <= 10; t++) {
        const px = Math.round(cx + dx), py = bot - t;
        if (px >= 6 && px < S - 6 && py >= 6 && py < S - 6) {
          mask[py * S + px] = t < 2 ? 2 : (t > 8 ? 3 : 1);
        }
      }
    }
    const densMid = glow > 0.6 ? 6.0 : (glow > 0.25 ? 8.8 : 11.4);
    for (let y = 6; y < S - 6; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const idx = row + x;
        const m = mask[idx];
        if (m) {
          if (m === 3) buf[idx] = glow > 0.4 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          else if (m === 2) buf[idx] = 2;
          else buf[idx] = bayer[y & 3][x & 3] < densMid ? 2 : 1;
        } else if (
          mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S] ||
          mask[idx - 2] || mask[idx + 2] || mask[idx - S * 2] || mask[idx + S * 2] ||
          mask[idx - S - 1] || mask[idx - S + 1] || mask[idx + S - 1] || mask[idx + S + 1]
        ) {
          buf[idx] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    sword.fill(0);
    buf.fill(0);

    const droop = 0.5 + 0.5 * Math.sin(phase - 0.5);
    const ang = -Math.PI / 4 + droop * 0.14;
    const dirX = Math.cos(ang), dirY = Math.sin(ang);
    const prpX = -Math.sin(ang), prpY = Math.cos(ang);
    const ox = 27.0, oy = 121.0;

    // Cracked dull iron straight sword (shortened slightly for crisp chevron separation)
    for (let a = 28; a <= 104; a += 0.6) {
      const hw = a > 80 ? 11.0 * Math.max(0, 1 - (a - 80) / 25.0) : 11.0;
      for (let p = -hw; p <= hw; p += 0.6) {
        if (a > 59 && a < 69 && p > 4.6) continue; // deep jagged edge chip
        if (a > 78 && a < 85 && p < -5.5) continue; // smaller upper chip
        const ix = Math.round(ox + dirX * a + prpX * p);
        const iy = Math.round(oy + dirY * a + prpY * p);
        if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) continue;
        let col;
        const crack = Math.abs((a - 64.0) - p * 0.9);
        if (crack < 1.6 && p > -6.5 && p < 8.0) col = 2; // bold black fracture crack
        else if (Math.abs(p) < 1.6 && a < 87) col = 2; // fuller shadow line
        else if (p > 1.6) col = bayer[iy & 3][ix & 3] < 11.8 ? 2 : 1;
        else if (p < -2.4) col = bayer[iy & 3][ix & 3] < 5.0 ? 2 : 1;
        else col = bayer[iy & 3][ix & 3] < 8.4 ? 2 : 1;
        sword[iy * S + ix] = col;
      }
    }
    for (let p = -22.0; p <= 22.0; p += 0.6) {
      for (let a = 22.0; a <= 29.0; a += 0.6) {
        const ix = Math.round(ox + dirX * a + prpX * p);
        const iy = Math.round(oy + dirY * a + prpY * p);
        sword[iy * S + ix] = bayer[iy & 3][ix & 3] < (p < -7 ? 7.2 : 12.2) ? 2 : 1;
      }
    }
    for (let a = 3.5; a <= 21.0; a += 0.6) {
      for (let p = -5.5; p <= 5.5; p += 0.6) {
        const ix = Math.round(ox + dirX * a + prpX * p);
        const iy = Math.round(oy + dirY * a + prpY * p);
        sword[iy * S + ix] = bayer[iy & 3][ix & 3] < 13.0 ? 2 : 1;
      }
    }
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.hypot(dx, dy) <= 7.0) {
          const ix = Math.round(ox + dx), iy = Math.round(oy + dy);
          sword[iy * S + ix] = bayer[iy & 3][ix & 3] < (dx + dy < 0 ? 6.5 : 12.0) ? 2 : 1;
        }
      }
    }

    // Crisp 2.4px black outline around sword
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      for (let x = 5; x < S - 5; x++) {
        const idx = row + x;
        if (sword[idx]) {
          buf[idx] = sword[idx];
        } else if (
          sword[idx - 1] || sword[idx + 1] || sword[idx - S] || sword[idx + S] ||
          sword[idx - 2] || sword[idx + 2] || sword[idx - S * 2] || sword[idx + S * 2] ||
          sword[idx - S - 1] || sword[idx - S + 1] || sword[idx + S - 1] || sword[idx + S + 1]
        ) {
          buf[idx] = 2;
        }
      }
    }

    const sinkTop = Math.max(0, Math.sin(phase));
    const sinkBot = Math.max(0, Math.sin(phase - 0.9));
    drawDownChevron(119, 67 + Math.round(sinkTop * 8.8), sinkTop);
    drawDownChevron(119, 101 + Math.round(sinkBot * 8.8), sinkBot);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return atkdown_mono;
},
function(){
const defdown_mono = (() => {
  // 防御力低下　12fps・42コマ
  const S = 156;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function shieldHalfWidth(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.08) return 26.5 + v * 96;
    if (v < 0.42) return 34.4;
    return 34.4 * Math.pow(Math.max(0, 1 - (v - 0.42) / 0.58), 0.72);
  }

  const base = new Uint8Array(S * S);
  const solidShield = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  const sx = 56.5, topY = 25, shH = 103;
  for (let y = topY; y <= topY + shH; y++) {
    const v = (y - topY) / shH;
    const hw = shieldHalfWidth(v);
    if (hw < 0.8) continue;
    const row = y * S;
    for (let x = Math.ceil(sx - hw); x <= Math.floor(sx + hw); x++) {
      const dx = x - sx;
      // Upper-right edge chip bite (cleanly cuts outer corner) & lower-left nick
      if (dx > 12 && v < 0.25 && Math.hypot(dx - 32, (v - 0.11) * 86) < 18.2) continue;
      if (dx < -20.5 && v > 0.52 && v < 0.64) continue;
      const idx = row + x;
      solidShield[idx] = 1;
      const ad = Math.abs(dx);
      const rim = ad > hw - 7.4 || v < 0.085 || v > 0.90;
      if (rim) {
        const dens = (dx < 0 && v < 0.6) ? 6.2 : (dx > hw * 0.3 || v > 0.6 ? 13.0 : 9.8);
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else {
        const dens = dx < 0 ? (dx > -6 ? 9.2 : 11.4) : 13.4;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
      if (Math.abs(ad - (hw - 7.4)) < 1.2 && v >= 0.085 && v <= 0.90) base[idx] = 2;
    }
  }
  for (let y = 18; y < S - 18; y++) {
    const row = y * S;
    for (let x = 14; x < S - 40; x++) {
      const idx = row + x;
      if (solidShield[idx]) continue;
      if (solidShield[idx - 1] || solidShield[idx + 1] || solidShield[idx - S] || solidShield[idx + S] ||
          solidShield[idx - 2] || solidShield[idx + 2] || solidShield[idx - S * 2] || solidShield[idx + S * 2] ||
          solidShield[idx - S - 1] || solidShield[idx - S + 1] || solidShield[idx + S - 1] || solidShield[idx + S + 1]) {
        base[idx] = 2;
      }
    }
  }

  const crackPts = [
    [76, 48], [71, 55], [66, 60], [69, 69], [62, 76], [60, 85], [55, 92], [50, 99]
  ];

  function drawDownChevron(cx, cy, lit) {
    mask.fill(0);
    for (let dx = -16; dx <= 16; dx++) {
      const bot = Math.round(cy - Math.abs(dx) * 0.85);
      for (let t = 0; t <= 10; t++) {
        const px = Math.round(cx + dx), py = bot - t;
        if (px >= 6 && px < S - 6 && py >= 6 && py < S - 6) {
          mask[py * S + px] = t < 2 ? 2 : (t > 8 ? 3 : 1);
        }
      }
    }
    const densMid = lit ? 6.0 : 10.6;
    for (let y = 6; y < S - 6; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const idx = row + x;
        const m = mask[idx];
        if (m) {
          if (m === 3) buf[idx] = lit ? 1 : (bayer[y & 3][x & 3] < 6.0 ? 2 : 1);
          else if (m === 2) buf[idx] = 2;
          else buf[idx] = bayer[y & 3][x & 3] < densMid ? 2 : 1;
        } else if (
          mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S] ||
          mask[idx - 2] || mask[idx + 2] || mask[idx - S * 2] || mask[idx + S * 2] ||
          mask[idx - S - 1] || mask[idx - S + 1] || mask[idx + S - 1] || mask[idx + S + 1]
        ) {
          buf[idx] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const crackGlow = 0.5 + 0.5 * Math.sin(phase * 2);
    buf.set(base);

    // Jagged pulsing fracture line across shield
    for (let i = 0; i < crackPts.length - 1; i++) {
      const [x0, y0] = crackPts[i], [x1, y1] = crackPts[i + 1];
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const px = Math.round(x0 + ((x1 - x0) * s) / steps);
        const py = Math.round(y0 + ((y1 - y0) * s) / steps);
        for (let ox = -2; ox <= 2; ox++) {
          const idx = py * S + (px + ox);
          if (Math.abs(ox) === 2) buf[idx] = 2;
          else if (ox === 0 && crackGlow > 0.58) buf[idx] = 1;
          else if (Math.abs(ox) === 1 && crackGlow > 0.42) buf[idx] = bayer[py & 3][(px + ox) & 3] < 6.0 ? 2 : 1;
          else buf[idx] = 2;
        }
      }
    }
    // Small side hairline crack
    for (let s = 0; s <= 10; s++) {
      const px = Math.round(69 + s * 0.9), py = Math.round(69 + s * 0.7);
      buf[py * S + px] = crackGlow > 0.62 ? 1 : 2;
      buf[(py + 1) * S + px] = 2;
    }

    const sink1 = Math.max(0, Math.sin(phase));
    const sink2 = Math.max(0, Math.sin(phase - 0.85));
    drawDownChevron(114, 65 + Math.round(sink1 * 8.0), sink1 > 0.55);
    drawDownChevron(114, 96 + Math.round(sink2 * 8.0), sink2 > 0.55);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return defdown_mono;
},
function(){
const burnstatus_mono = (() => {
  // 燃焼状態　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const solid = new Uint8Array(S * S);
  const heatBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function addHeat(x, y, h) {
    const idx = y * S + x;
    if (!solid[idx] || h > heatBuf[idx]) {
      solid[idx] = 1;
      heatBuf[idx] = h;
    }
  }

  function drawLobe(bx, by, h, bw, sway, ph, boost) {
    const hInt = Math.ceil(h);
    for (let j = 0; j <= hInt; j++) {
      const v = j / h;
      const y = Math.round(by - j);
      if (y < 8 || y >= S - 8) continue;
      const cx = bx + Math.sin(v * 4.8 - ph * 2) * sway * Math.pow(v, 0.9);
      const hw = bw * Math.sin(Math.pow(1 - v, 0.65) * Math.PI * 0.56);
      if (hw < 0.8) continue;
      const x0 = Math.max(8, Math.ceil(cx - hw));
      const x1 = Math.min(S - 9, Math.floor(cx + hw));
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - cx) / Math.max(1, hw);
        addHeat(x, y, (1 - d * 0.85) * (1 - v * 0.65) + boost);
      }
    }
  }

  function drawEmber(cx, cy, size) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let dy = -size - 2; dy <= size + 4; dy++) {
      for (let dx = -size - 2; dx <= size + 2; dx++) {
        const px = ix + dx, py = iy + dy;
        if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
        const d = Math.abs(dx) + Math.abs(dy * (dy > 0 ? 0.65 : 1.0));
        if (d <= size) out[py * S + px] = 1;
        else if (d <= size + 1.9 && out[py * S + px] === 0) out[py * S + px] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    solid.fill(0);
    heatBuf.fill(0);
    out.fill(0);

    const cx = 77.5;
    const by = 103.5;

    // 1. Plump rounded burning flame bowl
    for (let dy = -30; dy <= 32; dy++) {
      const py = Math.round(by + dy);
      for (let dx = -39; dx <= 39; dx++) {
        const nx = dx / 38.0, ny = dy / 31.0;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        addHeat(Math.round(cx + dx), py, (1 - d * 0.92) + (ny > 0.45 ? -0.1 : 0));
      }
    }

    // 2. Swaying three flame lobes
    const swayM = Math.sin(phase * 2) * 8.6;
    const swayL = -5.5 + Math.cos(phase * 2 + 0.7) * 5.6;
    const swayR = 5.5 - Math.sin(phase * 2 + 0.4) * 5.6;

    drawLobe(cx - 23, by - 4, 50 + Math.sin(phase * 3) * 5.8, 17.5, swayL, phase + 0.6, 0.02);
    drawLobe(cx + 23, by - 4, 48 + Math.cos(phase * 3) * 5.8, 17.5, swayR, phase + 1.5, 0.02);
    drawLobe(cx,      by - 2, 73 + Math.sin(phase * 2) * 6.5, 24.4, swayM, phase, 0.16);

    // 3. Strongly pulsing bright white heart
    const pulse = 0.5 + 0.5 * Math.cos(phase * 3);
    const coreR = 12.5 + pulse * 5.5;
    const ri = Math.ceil(coreR + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy * 0.82);
        if (d <= coreR) addHeat(Math.round(cx + dx), Math.round(by + 4 + dy), 1.15 - (d / coreR) * 0.25);
      }
    }

    // Shade heat field with crisp engraved tone bands
    for (let y = 6; y < S - 6; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const idx = row + x;
        if (!solid[idx]) continue;
        const h = heatBuf[idx];
        const thr = bayer[y & 3][x & 3];
        if (h > 0.72) out[idx] = 1;
        else if (h > 0.50) out[idx] = thr < (0.72 - h) * 16 ? 2 : 1;
        else if (h > 0.30) out[idx] = thr < 5.8 + (0.50 - h) * 16 ? 2 : 1;
        else out[idx] = thr < 11.4 + (0.30 - h) * 10 ? 2 : 1;
      }
    }

    // Crisp 2.5px ink border
    const snap = new Uint8Array(out);
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const idx = row + x;
        if (snap[idx]) continue;
        if (snap[idx - 1] || snap[idx + 1] || snap[idx - S] || snap[idx + S] ||
            snap[idx - 2] || snap[idx + 2] || snap[idx - S * 2] || snap[idx + S * 2] ||
            snap[idx - S - 1] || snap[idx - S + 1] || snap[idx + S - 1] || snap[idx + S + 1]) {
          out[idx] = 2;
        }
      }
    }

    // 4. Two dancing embers rising clearly beside upper flame
    for (let i = 0; i < 2; i++) {
      const u = (t / N + i * 0.5) % 1;
      const ex = cx + (i === 0 ? -36 : 36) + Math.sin(u * TAU * 2) * 4.5;
      const ey = 54 - u * 30;
      drawEmber(ex, ey, u < 0.65 ? 3.8 : 2.6);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return burnstatus_mono;
},
function(){
const freezestatus_mono = (() => {
  // 凍結状態　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const solid = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const frost = new Uint8Array(S * S);

  function hexDist(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax, ax * 0.5 + ay * 0.866025);
  }

  function plotFrost(px, py, r, val) {
    const ix = Math.round(px), iy = Math.round(py);
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.hypot(dx, dy) <= r) {
          const x = ix + dx, y = iy + dy;
          if (x >= 10 && x < S - 10 && y >= 10 && y < S - 10) {
            const idx = y * S + x;
            if (val > frost[idx]) frost[idx] = val;
          }
        }
      }
    }
  }

  const chill = [
    { ox: -46, y0: 46, off: 0.05 },
    { ox: 44,  y0: 53, off: 0.35 },
    { ox: -37, y0: 92, off: 0.62 },
    { ox: 39,  y0: 87, off: 0.82 },
    { ox: -16, y0: 110, off: 0.22 },
    { ox: 18,  y0: 112, off: 0.50 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    solid.fill(0);
    buf.fill(0);
    frost.fill(0);

    const shiver = (t % 4 === 0 || t % 4 === 2) ? 0 : (t % 4 === 1 ? -2.2 : 2.2);
    const cx = 77.5 + shiver;
    const cy = 77.5;

    // 1. Sharp pointed faceted hexagonal ice crystal body
    for (let y = 16; y <= 139; y++) {
      const row = y * S;
      for (let x = 22; x <= 133; x++) {
        const dx = x - cx, dy = y - cy;
        const dPrism = Math.max(Math.abs(dx) / 41.5, (Math.abs(dx) * 0.65 + Math.abs(dy) * 0.52) / 45.0);
        if (dPrism > 1.0) continue;
        const idx = row + x;
        solid[idx] = 1;
        const ang = Math.atan2(dy, dx);
        const facet = Math.floor(((ang + Math.PI) / TAU) * 6) % 2;
        const edge = dPrism > 0.84;
        let dens;
        if (edge) {
          dens = (dx < 0 && dy < 0) ? 0.5 : (dx > 0 && dy > 0 ? 10.6 : 4.2);
        } else if (dx < 0 && dy < 0) {
          dens = facet ? 1.5 : 3.8;
        } else if (dx > 0 && dy > 0) {
          dens = facet ? 9.8 : 6.6;
        } else {
          dens = facet ? 4.2 : 6.8;
        }
        buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Crisp facet seam lines radiating toward vertices
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 6 + (k * Math.PI) / 3;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let r = 10; r <= 44; r += 0.8) {
        const px = Math.round(cx + ca * r);
        const py = Math.round(cy + sa * r * 1.25);
        if (px >= 10 && px < S - 10 && py >= 10 && py < S - 10 && solid[py * S + px]) {
          buf[py * S + px] = bayer[py & 3][px & 3] < 10.5 ? 2 : 1;
        }
      }
    }

    // 2. Crisp 2.6px black outline around crystal
    for (let y = 10; y < S - 10; y++) {
      const row = y * S;
      for (let x = 10; x < S - 10; x++) {
        const idx = row + x;
        if (solid[idx]) continue;
        if (solid[idx - 1] || solid[idx + 1] || solid[idx - S] || solid[idx + S] ||
            solid[idx - 2] || solid[idx + 2] || solid[idx - S * 2] || solid[idx + S * 2] ||
            solid[idx - S - 1] || solid[idx - S + 1] || solid[idx + S - 1] || solid[idx + S + 1]) {
          buf[idx] = 2;
        }
      }
    }

    // 3. Inner white hexagonal frost star etched cleanly with dark bevel rim
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 6;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let r = 0; r <= 27.5; r += 0.8) {
        const px = cx + ca * r;
        const py = cy + sa * r;
        plotFrost(px, py, 2.7, 1);
        plotFrost(px, py, 1.5, 2);
        if (Math.abs(r - 13.8) < 0.5 || Math.abs(r - 20.5) < 0.5) {
          for (const sgn of [-1, 1]) {
            const ba = a + sgn * 0.82;
            for (let b = 1; b <= 8.0; b += 0.7) {
              plotFrost(px + Math.cos(ba) * b, py + Math.sin(ba) * b, 2.1, 1);
              plotFrost(px + Math.cos(ba) * b, py + Math.sin(ba) * b, 1.1, 2);
            }
          }
        }
      }
    }
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const hd = hexDist(dx, dy);
        if (hd <= 5.0) plotFrost(cx + dx, cy + dy, 0.6, 2);
        else if (hd <= 6.8 && frost[Math.round(cy + dy) * S + Math.round(cx + dx)] === 0) {
          plotFrost(cx + dx, cy + dy, 0.6, 1);
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (frost[i] === 2) buf[i] = 1;
      else if (frost[i] === 1) buf[i] = 2;
    }

    // 4. Falling chill specks around edges
    for (const m of chill) {
      const u = (t / N + m.off) % 1;
      const mx = Math.round(77.5 + m.ox + Math.sin(u * TAU) * 3.2);
      const my = Math.round(m.y0 + u * 27.5);
      if (my > 140 || u >= 0.72) continue;
      const r = u < 0.45 ? 2.5 : 1.5;
      const ri = Math.ceil(r + 2);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const ad = Math.abs(dx) + Math.abs(dy);
          if (ad <= r) buf[(my + dy) * S + (mx + dx)] = 1;
          else if (ad <= r + 1.8 && buf[(my + dy) * S + (mx + dx)] === 0) buf[(my + dy) * S + (mx + dx)] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return freezestatus_mono;
},
function(){
const bleedstatus_mono = (() => {
  // 出血状態　12fps・42コマ
  const S = 156;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);

  function drawDrop(cx, cy, r, stretch) {
    const topY = cy - r * (1.2 + stretch * 1.1);
    const botY = cy + r;
    const h = Math.max(1, botY - topY);
    for (let y = Math.floor(topY) - 2; y <= Math.ceil(botY) + 2; y++) {
      if (y < 6 || y >= S - 6) continue;
      const ny = (y - topY) / h;
      if (ny < -0.15 || ny > 1.15) continue;
      const cny = Math.max(0, Math.min(1, ny));
      const hw = cny < 0.65
        ? r * Math.pow(cny / 0.65, 0.9)
        : r * Math.sqrt(Math.max(0, 1 - Math.pow((cny - 0.65) / 0.36, 2)));
      const row = y * S;
      for (let x = Math.ceil(cx - hw - 2.4); x <= Math.floor(cx + hw + 2.4); x++) {
        if (x < 6 || x >= S - 6) continue;
        const ad = Math.abs(x - cx);
        const idx = row + x;
        if (ny < 0 || ny > 1 || ad > hw) {
          if (ad <= hw + 2.1 && y >= Math.floor(topY) - 1 && y <= Math.ceil(botY) + 1) {
            buf[idx] = 2;
          }
          continue;
        }
        const nx = (x - cx) / Math.max(1, hw);
        if (nx > -0.62 && nx < -0.18 && ny > 0.44 && ny < 0.72) buf[idx] = 1; // bright specular droplet glint
        else if (nx > 0.32 || ny > 0.85) buf[idx] = bayer[y & 3][x & 3] < 13.0 ? 2 : 1;
        else if (nx < 0 && ny < 0.75) buf[idx] = bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
        else buf[idx] = bayer[y & 3][x & 3] < 8.6 ? 2 : 1;
      }
    }
  }

  const drops = [
    { bx: 53, by: 76, r: 10.2, off: 0.00 },
    { bx: 80, by: 64, r: 12.0, off: 0.33 },
    { bx: 106, by: 53, r: 9.8, off: 0.66 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.fill(0);

    // 1. Diagonal razor slash gash flashing brightly once per cycle
    const flash = t >= 4 && t < 14 ? Math.sin(((t - 4) / 10) * Math.PI) : 0;
    const x0 = 30, y0 = 76;
    const x1 = 126, y1 = 34;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    const mask = new Uint8Array(S * S);

    for (let s = 0; s <= len * 1.6; s++) {
      const u = s / (len * 1.6);
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      const hw = 10.6 * Math.sin(u * Math.PI);
      if (hw < 0.8) continue;
      for (let d = -hw - 2.4; d <= hw + 2.4; d += 0.6) {
        const ix = Math.round(px + nx * d), iy = Math.round(py + ny * d);
        if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
        const idx = iy * S + ix;
        const ad = Math.abs(d);
        if (ad > hw) {
          if (!mask[idx]) buf[idx] = 2;
        } else {
          mask[idx] = 1;
          const dn = ad / hw;
          if (dn < 0.28) buf[idx] = flash > 0.35 ? 1 : 2;
          else if (dn < 0.56) buf[idx] = flash > 0.25 ? 1 : (bayer[iy & 3][ix & 3] < 4.5 ? 2 : 1);
          else if (d > 0) buf[idx] = bayer[iy & 3][ix & 3] < 12.2 ? 2 : 1;
          else buf[idx] = bayer[iy & 3][ix & 3] < 8.4 ? 2 : 1;
        }
      }
    }

    // 2. Three crimson droplets hanging, stretching, detaching & falling
    for (const dr of drops) {
      const u = (t / N + dr.off) % 1;
      if (u < 0.42) {
        const p = u / 0.42;
        const stretch = p * 1.1;
        const dy = p * 10.5;
        for (let ty = Math.round(dr.by); ty <= Math.round(dr.by + 10 + dy); ty++) {
          for (let ox = -2; ox <= 2; ox++) {
            buf[ty * S + dr.bx + ox] = Math.abs(ox) === 2 ? 2 : (ox === 0 ? (bayer[ty & 3][dr.bx & 3] < 6 ? 2 : 1) : 2);
          }
        }
        drawDrop(dr.bx, dr.by + 12 + dy, dr.r * (0.85 + 0.15 * p), stretch);
      } else {
        const p = (u - 0.42) / 0.58;
        const dy = 22.0 + p * p * 50.0;
        const scale = p > 0.78 ? (1 - (p - 0.78) / 0.22) : 1.0;
        if (dr.by + dy < 135 && scale > 0.35) {
          drawDrop(dr.bx, dr.by + dy, dr.r * scale, 0.35);
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bleedstatus_mono;
},
function(){
const cursestatus_mono = (() => {
  // 呪い状態　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);

  function drawTalisman(cx, cy, lit) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const px = ix + dx, py = iy + dy;
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        const adx = Math.abs(dx), ady = Math.abs(dy);
        const idx = py * S + px;
        if (adx >= 10 || ady >= 15) {
          if (!(adx === 11 && ady === 16)) buf[idx] = 2; // crisp black card rim
          continue;
        }
        // Decorative inner double border + diamond seal (NO text/symbols!)
        if ((adx === 6 && ady <= 11) || (ady === 11 && adx <= 6) || (adx + ady === 5) || (adx + ady === 4)) {
          buf[idx] = 1;
        } else if (adx <= 2 && ady <= 2 && adx + ady <= 2) {
          buf[idx] = 2;
        } else if (dx >= 8 || dy >= 13) {
          buf[idx] = bayer[py & 3][px & 3] < 12.2 ? 2 : 1;
        } else {
          buf[idx] = bayer[py & 3][px & 3] < (lit ? 4.2 : 8.2) ? 2 : 1;
        }
      }
    }
  }

  function drawCurseEye(cx, cy, openFrac) {
    const halfH = 44.0;
    const maxW = 28.0 * openFrac;
    for (let dy = -Math.ceil(halfH) - 3; dy <= Math.ceil(halfH) + 3; dy++) {
      const py = Math.round(cy + dy);
      const v = Math.abs(dy) / halfH;
      if (v > 1.08) continue;
      const hw = maxW * Math.pow(Math.max(0, 1 - v * v), 0.72);
      for (let dx = -Math.ceil(hw + 3.5); dx <= Math.ceil(hw + 3.5); dx++) {
        const px = Math.round(cx + dx);
        const ad = Math.abs(dx);
        const idx = py * S + px;
        if (v > 1.0 || ad > hw) {
          if (ad <= hw + 3.0 && v <= 1.06) buf[idx] = 2;
          continue;
        }
        const dIris = Math.hypot(dx / Math.max(4, maxW * 0.76), dy / 23.5);
        if (dIris < 0.98) {
          const slit = Math.max(2.2, 4.6 * openFrac * (1 - Math.abs(dy) / 21.0));
          if (ad < slit && Math.abs(dy) < 21.0) {
            buf[idx] = 2; // sharp vertical slit pupil
          } else if (dIris > 0.76) {
            buf[idx] = bayer[py & 3][px & 3] < 12.2 ? 2 : 1;
          } else {
            // radial mystic iris engraving lines
            const radLine = Math.abs(Math.sin(Math.atan2(dy, dx) * 10)) > 0.85 ? 2.5 : 0;
            buf[idx] = bayer[py & 3][px & 3] < (7.0 + radLine) ? 2 : 1;
          }
        } else {
          // bright sclera fading dark near eyelids
          buf[idx] = ad > hw - 4.0 ? (bayer[py & 3][px & 3] < 8.5 ? 2 : 1) : 1;
        }
        // Crisp white eye glints
        if (Math.hypot(dx + 5.5, dy + 9.0) < 3.4) buf[idx] = 1;
      }
    }
    // Delicate upper/lower lash spikes
    for (let k = -1; k <= 1; k++) {
      const lx = Math.round(cx + k * 9);
      for (let j = 0; j < 5; j++) {
        buf[(Math.round(cy - 45) - j) * S + lx] = 2;
        buf[(Math.round(cy + 45) + j) * S + lx] = 2;
        if (j < 3) {
          buf[(Math.round(cy - 45) - j) * S + lx + 1] = 2;
          buf[(Math.round(cy + 45) + j) * S + lx + 1] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);

    const cx = 77.5;
    const cy = 77.5;
    const open = 0.76 + 0.24 * Math.cos(phase);

    const slips = [];
    for (let i = 0; i < 3; i++) {
      const ang = phase + (i * TAU) / 3 - 0.5;
      slips.push({
        x: cx + Math.cos(ang) * 47.0,
        y: cy + Math.sin(ang) * 24.0,
        z: Math.sin(ang),
        lit: Math.sin(phase * 3 + i * 2.1) > 0.35,
      });
    }

    for (const s of slips) if (s.z < 0) drawTalisman(s.x, s.y, s.lit);
    drawCurseEye(cx, cy, open);
    for (const s of slips) if (s.z >= 0) drawTalisman(s.x, s.y, s.lit);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cursestatus_mono;
},
function(){
const toxicstatus_mono = (() => {
  // 猛毒状態　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);

  function drawBubble(cx, cy, r, popU) {
    if (popU > 0.0) {
      // Crisp bursting ring arcs and droplets when popping
      const br = r * (1.0 + popU * 0.42);
      const count = 12;
      for (let i = 0; i < count; i++) {
        if (i % 3 === 0 && popU > 0.4) continue;
        const a0 = (i / count) * TAU;
        const a1 = a0 + (popU < 0.5 ? 0.34 : 0.18);
        for (let a = a0; a <= a1; a += 0.08) {
          const px = Math.round(cx + Math.cos(a) * br);
          const py = Math.round(cy + Math.sin(a) * br);
          for (let oy = -2; oy <= 2; oy++) {
            for (let ox = -2; ox <= 2; ox++) {
              const d = Math.hypot(ox, oy);
              if (d <= 1.2) buf[(py + oy) * S + (px + ox)] = 1;
              else if (d <= 2.4 && buf[(py + oy) * S + (px + ox)] === 0) buf[(py + oy) * S + (px + ox)] = 2;
            }
          }
        }
      }
      return;
    }
    const ri = Math.ceil(r + 2.8);
    for (let dy = -ri; dy <= ri; dy++) {
      const py = Math.round(cy + dy);
      if (py < 5 || py >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        const px = Math.round(cx + dx);
        if (px < 5 || px >= S - 5) continue;
        const d = Math.hypot(dx, dy);
        if (d > r + 2.2) continue;
        const idx = py * S + px;
        if (d > r) { buf[idx] = 2; continue; }
        const nx = dx / r, ny = dy / r;
        const lit = -(nx * 0.5 + ny * 0.7);
        if (Math.hypot(nx + 0.34, ny + 0.36) < 0.32) buf[idx] = 1; // crisp white gloss orb
        else if (Math.hypot(nx + 0.28, ny + 0.28) < 0.50) buf[idx] = bayer[py & 3][px & 3] < 2.2 ? 2 : 1;
        else if (lit < -0.35 || d > r - 2.6) buf[idx] = bayer[py & 3][px & 3] < 12.2 ? 2 : 1;
        else if (lit > 0.26) buf[idx] = bayer[py & 3][px & 3] < 3.6 ? 2 : 1;
        else buf[idx] = bayer[py & 3][px & 3] < 7.2 ? 2 : 1;
      }
    }
  }

  function drawWisp(baseX, phase, amp, offY) {
    for (let j = 0; j <= 78; j++) {
      const u = j / 78;
      const y = offY - j;
      if (y < 16) continue;
      const x = baseX + Math.sin(u * TAU * 1.4 - phase * 2) * amp;
      const r = (1 - u * 0.55) * 4.8 + 1.2;
      const ri = Math.ceil(r + 2.0);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r + 1.9) continue;
          const ix = Math.round(x + dx), iy = Math.round(y + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          const idx = iy * S + ix;
          if (d > r) {
            if (buf[idx] === 0) buf[idx] = 2;
          } else {
            const dens = d < r * 0.42 ? 2.5 : (d < r * 0.78 ? 8.5 : 12.8);
            buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);

    drawWisp(55, phase, 11.0, 96);
    drawWisp(99, phase + 1.8, -10.5, 92);

    const uBig = (t / N) % 1;
    const uSml = (t / N + 0.5) % 1;
    const bigPop = uBig > 0.80 ? (uBig - 0.80) / 0.20 : 0;
    const bigR = uBig <= 0.80 ? 22.0 + Math.sin((uBig / 0.80) * Math.PI * 0.85) * 10.0 : 29.5;
    const smlPop = uSml > 0.80 ? (uSml - 0.80) / 0.20 : 0;
    const smlR = uSml <= 0.80 ? 15.6 + Math.sin((uSml / 0.80) * Math.PI * 0.85) * 7.8 : 21.6;

    drawBubble(61.0, 97.5, bigR, bigPop);
    drawBubble(100.0, 82.5, smlR, smlPop);
    drawBubble(81.5, 117.0, 9.2 + Math.sin(phase * 2) * 1.4, 0);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toxicstatus_mono;
},
function(){
const invincible_mono = (() => {
  // 無敵状態　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 77.5, cy = 77.5, R = 59.0;
  const buf = new Uint8Array(S * S);
  const starMask = new Uint8Array(S * S);
  const bandDens = [9.5, 5.2, 1.4, 6.2, 3.0, 11.4, 7.6]; // 7 distinctive prismatic rim tones

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);
    starMask.fill(0);

    // 1. Round shield with 7-band rotating prismatic border
    for (let y = 12; y <= S - 13; y++) {
      const row = y * S;
      for (let x = 12; x <= S - 13; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R + 2.6) continue;
        const idx = row + x;
        if (d > R) { buf[idx] = 2; continue; }
        if (d > R - 12.0) {
          const ang = (Math.atan2(dy, dx) - phase + TAU * 2) % TAU;
          const bPos = (ang / TAU) * 7;
          const band = Math.floor(bPos) % 7;
          const frac = bPos - Math.floor(bPos);
          // Thin crisp separator notch between prismatic bands
          buf[idx] = frac < 0.08 ? 2 : (bayer[y & 3][x & 3] < bandDens[band] ? 2 : 1);
        } else if (d > R - 15.0) {
          buf[idx] = 2;
        } else if (d > R - 18.6) {
          buf[idx] = -(dx + dy) > 0 ? 1 : (bayer[y & 3][x & 3] < 11.5 ? 2 : 1);
        } else {
          const dens = d < R * 0.45 ? 11.6 : 13.8;
          buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // Racing white comet glint around rainbow rim
    const gx = Math.round(cx + Math.cos(phase) * (R - 6.0));
    const gy = Math.round(cy + Math.sin(phase) * (R - 6.0));
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) buf[(gy + dy) * S + (gx + dx)] = 1;
      }
    }

    // 2. Rotating 3D faceted 5-point star (seamless 1/5 turn loop)
    const loopRot = (t / N) * (TAU / 5);
    const outerR = 33.5;
    const innerR = 15.2;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = loopRot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? outerR : innerR;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }

    for (let y = 38; y <= 118; y++) {
      const row = y * S;
      for (let x = 38; x <= 118; x++) {
        if (insidePoly(x, y, pts)) starMask[row + x] = 1;
      }
    }

    for (let y = 36; y <= 120; y++) {
      const row = y * S;
      for (let x = 36; x <= 120; x++) {
        const idx = row + x;
        if (starMask[idx]) {
          const dx = x - cx, dy = y - cy;
          const relA = Math.atan2(dy, dx) - loopRot + Math.PI / 2;
          const normA = ((relA % TAU) + TAU) % TAU;
          const wedge = Math.floor((normA / TAU) * 10);
          const d = Math.hypot(dx, dy);
          if (d < 9.5) buf[idx] = 1;
          else if (wedge % 2 === 0) buf[idx] = bayer[y & 3][x & 3] < 1.2 ? 2 : 1;
          else buf[idx] = bayer[y & 3][x & 3] < 7.5 ? 2 : 1;
        } else if (
          starMask[idx - 1] || starMask[idx + 1] || starMask[idx - S] || starMask[idx + S] ||
          starMask[idx - 2] || starMask[idx + 2] || starMask[idx - S * 2] || starMask[idx + S * 2]
        ) {
          buf[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return invincible_mono;
},
function(){
const invisiblestatus_mono = (() => {
  // 透明化状態　12fps・48コマ（alpha 0/255・市松ディザー＋点線輪郭）
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const mask = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const edgePts = [];

  function inSilhouette(x, y) {
    const cx = 77.5;
    if (Math.hypot(x - cx, y - 44.5) <= 19.0) return true;
    if (y >= 66 && y <= 106) {
      const u = (y - 66) / 40;
      const hw = u < 0.35 ? 24.0 + (u / 0.35) * 10.5 : 34.5 - ((u - 0.35) / 0.65) * 9.5;
      if (Math.abs(x - cx) <= hw) return true;
    }
    if (y >= 106 && y <= 131) {
      if (x >= 53 && x <= 71.5) return true;
      if (x >= 83.5 && x <= 102) return true;
    }
    return false;
  }

  for (let y = 18; y < S - 18; y++) {
    for (let x = 32; x < S - 32; x++) {
      if (inSilhouette(x, y)) mask[y * S + x] = 1;
    }
  }
  for (let y = 16; y < S - 16; y++) {
    for (let x = 30; x < S - 30; x++) {
      const idx = y * S + x;
      if (mask[idx]) continue;
      if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S]) {
        edgePts.push([x, y, mask[idx - 1] ? 1 : (mask[idx + 1] ? -1 : 0), mask[idx - S] ? 1 : (mask[idx + S] ? -1 : 0)]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const fade = 0.5 - 0.5 * Math.cos(phase);
    buf.fill(0);

    // 1. Smoothly dappled translucent-look humanoid interior (no diagonal split seam!)
    for (let y = 18; y < S - 18; y++) {
      const row = y * S;
      for (let x = 32; x < S - 32; x++) {
        const idx = row + x;
        if (!mask[idx]) continue;
        const thr = bayer[y & 3][x & 3] / 16;
        const keep = fade < 0.72 ? (thr >= fade * 0.88) : (thr > 0.68);
        if (!keep) continue;
        const shade = ((x - 77.5) * 0.03 + (y - 50) * 0.04);
        buf[idx] = bayer[(y + 1) & 3][(x + 1) & 3] < shade ? 2 : 1;
      }
    }

    // 2. Clean 2px marching dashed outline flowing smoothly around contour
    const march = Math.floor(t * 0.8);
    for (let i = 0; i < edgePts.length; i++) {
      const [x, y, dxN, dyN] = edgePts[i];
      const dashPhase = Math.floor((x + y + march) / 5.5) % 3;
      if (dashPhase === 0) continue;
      buf[y * S + x] = 2;
      const ox = x + dxN, oy = y + dyN;
      if (ox >= 4 && ox < S - 4 && oy >= 4 && oy < S - 4) buf[oy * S + ox] = 2;
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return invisiblestatus_mono;
}
]);
