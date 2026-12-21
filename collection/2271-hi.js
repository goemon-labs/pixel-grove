window.pixelBatch("2271-hi",[
function(){
const spdup_hi = (() => {
  // 速度上昇　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#0d2415");
  const OUT_M = hex("#183d23");
  const WING = new Uint32Array([
    hex("#134f28"), hex("#1c783a"), hex("#2ea44c"), hex("#54cf64"),
    hex("#8eee8c"), hex("#d2ffc8"), hex("#ffffff")
  ]);
  const LIME = new Uint32Array([
    hex("#2d7014"), hex("#56a820"), hex("#8ee036"), hex("#c8fc6a"), hex("#f2ffd0")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.5;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col, kind) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = kind;
  }

  function drawFeather(x0, y0, angle, len, width, baseV) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.55) {
      const u = i / len;
      const hw = width * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.96);
      if (hw < 0.6) continue;
      for (let s = -hw; s <= hw; s += 0.55) {
        const px = x0 + ca * i + nx * s;
        const py = y0 + sa * i + ny * s;
        const ns = s / hw;
        let v = baseV - ns * 0.30 + u * 0.14;
        if (Math.abs(s) < 0.85) v += 0.18; // crisp feather quill shaft
        else if (ns > 0.72) v -= 0.16;
        mark(px, py, dither(WING, Math.min(1, Math.max(0, v)), Math.round(px), Math.round(py)), 1);
      }
    }
  }

  function drawChevron(cx, cy, glow) {
    for (let dx = -17; dx <= 17; dx++) {
      const top = Math.round(cy + Math.abs(dx) * 0.85);
      for (let t = 0; t <= 10; t++) {
        const y = top + t, x = Math.round(cx + dx);
        const v = 0.45 + glow * 0.44 + (t < 3 ? 0.25 : t > 7 ? -0.32 : 0);
        mark(x, y, dither(LIME, Math.min(1, Math.max(0, v)), x, y), 2);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);

    const flap = Math.sin(phase) * 0.14;
    const lift = Math.round(Math.sin(phase) * -5.2);
    const rootX = 29.0, rootY = 105.0 + lift;

    drawFeather(rootX + 4, rootY + 2, -0.02 + flap * 0.55, 45, 7.6, 0.26);
    drawFeather(rootX + 2, rootY - 4, -0.20 + flap * 0.72, 57, 9.0, 0.38);
    drawFeather(rootX,     rootY - 9, -0.38 + flap * 0.88, 66, 10.2, 0.52);
    drawFeather(rootX - 2, rootY - 14, -0.58 + flap * 1.05, 73, 11.4, 0.62);
    drawFeather(rootX - 4, rootY - 14, -0.78 + flap * 1.15, 52, 9.6, 0.74);

    // Rounded sculpted shoulder joint
    for (let dy = -14; dy <= 12; dy++) {
      for (let dx = -10; dx <= 16; dx++) {
        const d = Math.hypot(dx / 14.0, dy / 13.0);
        if (d > 1.0) continue;
        const v = 0.64 - (dx * 0.2 + dy * 0.6) / 14.0 * 0.36;
        mark(rootX + dx + 4, rootY - 2 + dy, dither(WING, Math.min(1, Math.max(0, v)), Math.round(rootX + dx + 4), Math.round(rootY - 2 + dy)), 1);
      }
    }

    const b1 = Math.max(0, Math.sin(phase * 2));
    const b2 = Math.max(0, Math.sin(phase * 2 - 0.85));
    drawChevron(116, 96 - Math.round(b1 * 8.2), b1);
    drawChevron(116, 66 - Math.round(b2 * 8.2), b2);

    data.fill(0);
    for (let y = 16; y < S - 16; y++) {
      const row = y * S;
      for (let x = 14; x < S - 14; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = y > 96 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spdup_hi;
},
function(){
const atkdown_hi = (() => {
  // 攻撃力低下　12fps・42コマ
  const S = 160;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#16101c");
  const OUT_M = hex("#261c30");
  const IRON = new Uint32Array([
    hex("#363844"), hex("#545766"), hex("#747888"), hex("#969aa8"), hex("#b8bcc9")
  ]);
  const GUARD = new Uint32Array([
    hex("#2d2b35"), hex("#474452"), hex("#696578"), hex("#8c879c")
  ]);
  const GRIP = new Uint32Array([hex("#2a1a1c"), hex("#42282b"), hex("#5a383c")]);
  const PURPLE = new Uint32Array([
    hex("#33144d"), hex("#52247a"), hex("#783da8"), hex("#a464d4"), hex("#d2a6f0")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.5;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col, kind) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = kind;
  }

  function drawDownChevron(cx, cy, glow) {
    for (let dx = -21; dx <= 21; dx++) {
      const bot = Math.round(cy - Math.abs(dx) * 0.84);
      for (let t = 0; t <= 10; t++) {
        const y = bot - t, x = Math.round(cx + dx);
        const v = 0.36 + glow * 0.42 + (t < 3 ? -0.32 : t > 7 ? 0.24 : 0);
        mark(x, y, dither(PURPLE, Math.min(1, Math.max(0, v)), x, y), 2);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);

    const droop = 0.5 + 0.5 * Math.sin(phase - 0.5);
    const ang = -Math.PI / 4 + droop * 0.14;
    const dirX = Math.cos(ang), dirY = Math.sin(ang);
    const prpX = -Math.sin(ang), prpY = Math.cos(ang);
    const ox = 20.5, oy = 124.5;

    // Cracked weathered gray blade
    for (let a = 28; a <= 118; a += 0.45) {
      const hw = a > 92 ? 11.2 * Math.max(0, 1 - (a - 92) / 27.0) : 11.2;
      for (let p = -hw; p <= hw; p += 0.45) {
        // Chips bitten out of blade edge
        if (a > 61 && a < 71 && p > 4.6) continue;
        if (a > 80 && a < 87 && p < -5.4) continue;
        const px = ox + dirX * a + prpX * p;
        const py = oy + dirY * a + prpY * p;
        let v = 0.50;
        if (Math.abs(p) < 1.8 && a < 90) v = 0.14;
        else if (p > 1.8) v = 0.24;
        else v = 0.72 - Math.abs(p) / hw * 0.16;
        // Jagged crack across blade
        const crack = Math.abs((a - 66.0) - p * 0.9);
        const col = (crack < 1.4 && p > -6.8 && p < 8.4) ? OUT_D : dither(IRON, v, Math.round(px), Math.round(py));
        mark(px, py, col, 1);
      }
    }
    // Worn iron guard
    for (let p = -22.5; p <= 22.5; p += 0.45) {
      for (let a = 22.2; a <= 29.8; a += 0.45) {
        const px = ox + dirX * a + prpX * p;
        const py = oy + dirY * a + prpY * p;
        mark(px, py, dither(GUARD, p < -6 ? 0.68 : 0.28, Math.round(px), Math.round(py)), 1);
      }
    }
    // Dark worn grip
    for (let a = 3.5; a <= 21.5; a += 0.45) {
      for (let p = -5.4; p <= 5.4; p += 0.45) {
        mark(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, p < 0 ? GRIP[2] : GRIP[0], 1);
      }
    }
    // Worn pommel
    for (let dy = -7; dy <= 7; dy += 0.5) {
      for (let dx = -7; dx <= 7; dx += 0.5) {
        if (Math.hypot(dx, dy) <= 7.0) mark(ox + dx, oy + dy, dither(GUARD, dx + dy < 0 ? 0.65 : 0.22, Math.round(ox + dx), Math.round(oy + dy)), 1);
      }
    }

    const sTop = Math.max(0, Math.sin(phase));
    const sBot = Math.max(0, Math.sin(phase - 0.9));
    drawDownChevron(117, 68 + Math.round(sTop * 9.0), sTop);
    drawDownChevron(117, 103 + Math.round(sBot * 9.0), sBot);

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = y > 96 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return atkdown_hi;
},
function(){
const defdown_hi = (() => {
  // 防御力低下　12fps・42コマ
  const S = 160;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#100e22");
  const OUT_M = hex("#1d193a");
  const RIM = new Uint32Array([hex("#1e2747"), hex("#324066"), hex("#4c5d87"), hex("#6f82ac")]);
  const BODY = new Uint32Array([hex("#131d3d"), hex("#1f305c"), hex("#2e457c"), hex("#44609a")]);
  const CRACK = new Uint32Array([hex("#110924"), hex("#5e2c94"), hex("#9652cc"), hex("#cb8ef2")]);
  const PURPLE = new Uint32Array([hex("#3a1656"), hex("#642c92"), hex("#904cc4"), hex("#bf82ea")]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.5;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.08) return 27 + v * 100;
    if (v < 0.42) return 35.2;
    return 35.2 * Math.pow(Math.max(0, 1 - (v - 0.42) / 0.58), 0.72);
  }

  const sx = 57.5, topY = 26, shH = 106;
  const baseCol = new Uint32Array(S * S);
  const baseMask = new Uint8Array(S * S);

  for (let y = topY; y <= topY + shH; y++) {
    const v = (y - topY) / shH;
    const hw = shieldHW(v);
    if (hw < 0.7) continue;
    for (let x = Math.ceil(sx - hw); x <= Math.floor(sx + hw); x++) {
      const dx = x - sx;
      // Chipped upper-right outer corner chunk + lower-left nick
      if (dx > 15 && v < 0.25 && Math.hypot(dx - 35, (v - 0.12) * 90) < 18.0) continue;
      if (dx < -21 && v > 0.52 && v < 0.64) continue;
      const ad = Math.abs(dx);
      const rim = ad > hw - 7.6 || v < 0.085 || v > 0.90;
      const idx = y * S + x;
      baseMask[idx] = 1;
      if (rim) {
        const lit = dx < 0 && v < 0.62 ? 0.72 : (dx > hw * 0.3 || v > 0.62 ? 0.16 : 0.42);
        baseCol[idx] = dither(RIM, lit, x, y);
      } else {
        baseCol[idx] = dither(BODY, dx < 0 ? (dx > -6 ? 0.78 : 0.46) : 0.16, x, y);
      }
    }
  }

  const crackPts = [
    [77, 49], [73, 56], [68, 61], [70, 70], [63, 78], [61, 87], [56, 94], [52, 102]
  ];
  const sidePts = [[70, 70], [76, 73], [81, 79]];

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function drawDownChevron(cx, cy, lit) {
    for (let dx = -17; dx <= 17; dx++) {
      const bot = Math.round(cy - Math.abs(dx) * 0.85);
      for (let t = 0; t <= 10; t++) {
        const y = bot - t, x = Math.round(cx + dx);
        const v = (lit ? 0.76 : 0.48) + (t < 3 ? -0.35 : t > 7 ? 0.22 : 0);
        const idx = y * S + x;
        colBuf[idx] = dither(PURPLE, Math.min(1, Math.max(0, v)), x, y);
        maskBuf[idx] = 2;
      }
    }
  }

  function paintCrack(pts, glow) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      for (let s = 0; s <= 16; s++) {
        const px = Math.round(x0 + ((x1 - x0) * s) / 16);
        const py = Math.round(y0 + ((y1 - y0) * s) / 16);
        colBuf[py * S + px] = glow > 0.55 ? CRACK[3] : glow > 0.25 ? CRACK[2] : CRACK[0];
        colBuf[py * S + (px + 1)] = glow > 0.35 ? CRACK[1] : CRACK[0];
        colBuf[py * S + (px - 1)] = CRACK[0];
        colBuf[(py + 1) * S + px] = CRACK[0];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const glow = 0.5 + 0.5 * Math.sin(phase * 2);
    colBuf.set(baseCol);
    maskBuf.set(baseMask);

    paintCrack(crackPts, glow);
    paintCrack(sidePts, glow * 0.7);

    const s1 = Math.max(0, Math.sin(phase));
    const s2 = Math.max(0, Math.sin(phase - 0.85));
    drawDownChevron(119, 66 + Math.round(s1 * 8.2), s1 > 0.55);
    drawDownChevron(119, 99 + Math.round(s2 * 8.2), s2 > 0.55);

    data.fill(0);
    for (let y = 16; y < S - 16; y++) {
      const row = y * S;
      for (let x = 16; x < S - 16; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = y > 96 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return defdown_hi;
},
function(){
const burnstatus_hi = (() => {
  // 燃焼状態　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#2e0910");
  const OUT_M = hex("#581417");
  const RAMP = new Uint32Array([
    hex("#7c0f19"), hex("#b2181c"), hex("#da2c1a"), hex("#f25a16"),
    hex("#ff8e1c"), hex("#ffc22e"), hex("#ffe46b"), hex("#fff6ba"),
    hex("#ffffff")
  ]);
  const RL = RAMP.length - 1;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const heatBuf = new Float32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  function mark(x, y, h) {
    if (x < 14 || x >= S - 14 || y < 14 || y >= S - 14) return;
    const idx = y * S + x;
    if (h > heatBuf[idx]) heatBuf[idx] = h;
    if (!maskBuf[idx]) {
      maskBuf[idx] = 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  function addLobe(bx, by, h, bw, sway, ph, boost) {
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const y = Math.round(by - j);
      const v = j / h;
      const cx = bx + Math.sin(v * 4.8 - ph * 2) * sway * Math.pow(v, 0.9);
      const hw = bw * Math.sin(Math.pow(1 - v, 0.65) * Math.PI * 0.56);
      if (hw < 0.7) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const d = Math.abs(x - cx) / hw;
        const heat = (1 - d * d * 0.85) * (1 - v * 0.62) + boost;
        mark(x, y, heat);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    heatBuf.fill(0);
    maskBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const cx = 79.5, by = 106.0;

    // 1. Plump rounded burning flame bowl
    for (let dy = -31; dy <= 33; dy++) {
      const y = Math.round(by + dy);
      for (let dx = -40; dx <= 40; dx++) {
        const nx = dx / 39.0, ny = dy / 31.8;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        mark(Math.round(cx + dx), y, (1 - d * d * 0.86) * 0.92 + (ny < 0 ? 0.04 : -0.06));
      }
    }

    // 2. Vigorous swaying flame tongues overlapping deep into rounded bowl
    const swM = Math.sin(phase * 2) * 9.0;
    const swL = -5.6 + Math.cos(phase * 2 + 0.7) * 5.8;
    const swR = 5.6 - Math.sin(phase * 2 + 0.4) * 5.8;
    addLobe(cx - 21.5, by + 9, 66 + Math.sin(phase * 3) * 6.0, 21.5, swL, phase + 0.6, 0.02);
    addLobe(cx + 21.5, by + 9, 64 + Math.cos(phase * 3) * 6.0, 21.5, swR, phase + 1.5, 0.02);
    addLobe(cx,        by + 12, 90 + Math.sin(phase * 2) * 6.5, 29.0, swM, phase, 0.16);

    // 3. Strongly pulsing bright pure-white core heart
    const pulse = 0.5 + 0.5 * Math.cos(phase * 3);
    const coreR = 13.0 + pulse * 5.5;
    for (let dy = -Math.ceil(coreR * 1.25); dy <= Math.ceil(coreR * 1.25); dy++) {
      for (let dx = -Math.ceil(coreR); dx <= Math.ceil(coreR); dx++) {
        const d = Math.hypot(dx, dy * 0.82);
        if (d <= coreR) mark(Math.round(cx + dx), Math.round(by + 5 + dy), 0.88 + (1 - d / coreR) * 0.28);
      }
    }

    // 4. Two dancing teardrop embers rising above flame
    for (let i = 0; i < 2; i++) {
      const u = (t / N + i * 0.5) % 1;
      const ex = cx + (i === 0 ? -27 : 29) + Math.sin(u * TAU * 2) * 5.5;
      const ey = 58 - u * 34;
      for (let dy = -5; dy <= 7; dy++) {
        const hw = dy < 0 ? 4.2 + dy * 0.8 : Math.max(0, 4.2 - dy * 0.62);
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (Math.abs(dx) > hw) continue;
          const v = 0.96 - Math.hypot(dx, dy) / 7.5 * 0.62;
          mark(Math.round(ex + dx), Math.round(ey + dy), v);
        }
      }
    }

    data.fill(0);
    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (maskBuf[idx]) {
          const d = (BAYER[bRow | (x & 3)] * 0.0625 - 0.5) * 0.08;
          let ri = Math.floor((heatBuf[idx] + d) * RL);
          data[idx] = RAMP[ri < 0 ? 0 : ri > RL ? RL : ri];
        } else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = y > 95 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return burnstatus_hi;
},
function(){
const freezestatus_hi = (() => {
  // 凍結状態　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#0f2146");
  const OUT_M = hex("#1b3a72");
  const ICE = new Uint32Array([
    hex("#154b9b"), hex("#226dc4"), hex("#3c99ea"), hex("#72ccff"),
    hex("#b4ebff"), hex("#e2f9ff"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.5;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function hexDist(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax, ax * 0.5 + ay * 0.866025);
  }

  // Pre-render tall crisp faceted hexagonal crystal centered at x=79.5
  const cx0 = 79.5, cy0 = 79.5;
  const sprite = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  function setSp(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 14 || ix >= S - 14 || iy < 14 || iy >= S - 14) return;
    sprite[iy * S + ix] = col;
    mask[iy * S + ix] = 1;
  }

  for (let y = 16; y <= 142; y++) {
    for (let x = 24; x <= 135; x++) {
      const dx = x - cx0, dy = y - cy0;
      const dPrism = Math.max(Math.abs(dx) / 42.5, (Math.abs(dx) * 0.65 + Math.abs(dy) * 0.52) / 46.0);
      if (dPrism > 1.0) continue;
      const ang = Math.atan2(dy, dx);
      const facet = Math.floor((((ang + Math.PI) / TAU) * 6)) & 1;
      let v = 0.48;
      if (dx < 0 && dy < 0) v = facet ? 0.82 : 0.62;
      else if (dx > 0 && dy > 0) v = facet ? 0.14 : 0.34;
      else v = facet ? 0.60 : 0.40;
      if (dPrism > 0.86) v += (dx < 0 && dy < 0) ? 0.18 : (dx > 0 && dy > 0 ? -0.18 : 0.08);
      if (dPrism < 0.42) v += 0.10;
      setSp(x, y, dither(ICE, Math.min(1, Math.max(0, v)), x, y));
    }
  }

  // Crisp inner white 6-pointed frost pattern
  for (let k = 0; k < 6; k++) {
    const a = -Math.PI / 2 + (k * TAU) / 6;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let r = 0; r <= 28.5; r += 0.4) {
      const px = cx0 + ca * r, py = cy0 + sa * r;
      for (let d = -1; d <= 1; d++) {
        setSp(px - sa * d * 0.8, py + ca * d * 0.8, d === 0 ? ICE[6] : ICE[5]);
      }
      if (Math.abs(r - 14.2) < 0.25 || Math.abs(r - 21.4) < 0.25) {
        for (const sgn of [-1, 1]) {
          const ba = a + sgn * 0.82;
          for (let b = 1; b <= 8.5; b += 0.4) {
            setSp(px + Math.cos(ba) * b, py + Math.sin(ba) * b, ICE[6]);
          }
        }
      }
    }
  }
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      if (hexDist(dx, dy) <= 5.4) setSp(cx0 + dx, cy0 + dy, ICE[6]);
    }
  }

  // Pre-outline crystal sprite
  const outlined = new Uint32Array(S * S);
  for (let y = 14; y < S - 14; y++) {
    const row = y * S;
    for (let x = 14; x < S - 14; x++) {
      const idx = row + x;
      if (mask[idx]) outlined[idx] = sprite[idx];
      else if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S]) {
        outlined[idx] = y > 92 ? OUT_D : OUT_M;
      }
    }
  }

  const chill = [
    { ox: -47, y0: 47, off: 0.05 },
    { ox: 45,  y0: 54, off: 0.35 },
    { ox: -38, y0: 94, off: 0.62 },
    { ox: 40,  y0: 89, off: 0.82 },
    { ox: -17, y0: 112, off: 0.22 },
    { ox: 19,  y0: 114, off: 0.50 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shiver = (t % 4 === 0 || t % 4 === 2) ? 0 : (t % 4 === 1 ? -2 : 2);
    data.fill(0);

    // Stamp shivered crystal horizontally
    for (let y = 14; y < S - 14; y++) {
      const row = y * S;
      for (let x = 18; x < S - 18; x++) {
        const c = outlined[row + x];
        if (c) data[row + (x + shiver)] = c;
      }
    }

    // Spilling frosty white chill specks
    for (const m of chill) {
      const u = (t / N + m.off) % 1;
      const mx = Math.round(cx0 + m.ox + Math.sin(u * TAU) * 3.2);
      const my = Math.round(m.y0 + u * 27.0);
      if (my > 144 || u > 0.78) continue;
      data[my * S + mx] = ICE[6];
      if (u < 0.50) {
        data[my * S + (mx - 1)] = ICE[5];
        data[my * S + (mx + 1)] = ICE[5];
        data[(my - 1) * S + mx] = ICE[5];
        data[(my + 1) * S + mx] = ICE[5];
        data[my * S + (mx - 2)] = OUT_M;
        data[my * S + (mx + 2)] = OUT_M;
        data[(my - 2) * S + mx] = OUT_M;
        data[(my + 2) * S + mx] = OUT_M;
      } else {
        data[(my + 1) * S + mx] = ICE[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return freezestatus_hi;
},
function(){
const bleedstatus_hi = (() => {
  // 出血状態　12fps・42コマ
  const S = 160;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#26060b");
  const OUT_M = hex("#450b12");
  const BLOOD = new Uint32Array([
    hex("#5c0913"), hex("#8c101c"), hex("#be1824"), hex("#e22d32"),
    hex("#f85a56"), hex("#ff9e96"), hex("#ffe5e0"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.5;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = 1;
  }

  function drawDrop(cx, cy, r, stretch) {
    const topY = cy - r * (1.2 + stretch * 1.1);
    const botY = cy + r;
    const h = Math.max(1, botY - topY);
    for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
      const ny = (y - topY) / h;
      const hw = ny < 0.65
        ? r * Math.pow(ny / 0.65, 0.9)
        : r * Math.sqrt(Math.max(0, 1 - Math.pow((ny - 0.65) / 0.36, 2)));
      if (hw < 0.6) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / hw;
        let v = 0.44 - nx * 0.24 - (ny > 0.80 ? (ny - 0.80) * 1.2 : 0);
        const caustic = Math.max(0, 1 - Math.hypot(nx * 1.2, (ny - 0.86) * 3.0));
        v += caustic * 0.25;
        let col = dither(BLOOD, Math.min(1, Math.max(0, v)), x, y);
        const spec = Math.hypot((nx + 0.40) * 1.8, (ny - 0.56) * 1.1);
        if (spec < 0.17) col = BLOOD[7];
        else if (spec < 0.30) col = BLOOD[6];
        mark(x, y, col);
      }
    }
  }

  const drops = [
    { bx: 54, by: 78, r: 10.6, off: 0.00 },
    { bx: 82, by: 66, r: 12.2, off: 0.33 },
    { bx: 108, by: 54, r: 10.2, off: 0.66 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    colBuf.fill(0);
    maskBuf.fill(0);

    // 1. Diagonal razor crimson slash gash flashing brightly once per cycle
    const flash = t >= 4 && t < 14 ? Math.sin(((t - 4) / 10) * Math.PI) : 0;
    const x0 = 30, y0 = 77, x1 = 130, y1 = 35;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    const steps = Math.ceil(len * 2.2);
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      const hw = 10.8 * Math.sin(u * Math.PI);
      if (hw < 0.6) continue;
      for (let d = -hw; d <= hw; d += 0.5) {
        const dn = Math.abs(d) / hw;
        let v;
        if (dn < 0.28) v = flash > 0.35 ? 0.96 : 0.06;
        else if (dn < 0.58) v = flash > 0.25 ? 0.72 : 0.52;
        else v = d > 0 ? 0.16 : 0.38;
        mark(px + nx * d, py + ny * d, dither(BLOOD, v, Math.round(px + nx * d), Math.round(py + ny * d)));
      }
    }

    // 2. Three lush blood droplets stretching & falling sequentially
    for (const dr of drops) {
      const u = (t / N + dr.off) % 1;
      if (u < 0.42) {
        const p = u / 0.42;
        const dy = p * 10.5;
        drawDrop(dr.bx, dr.by + 12 + dy, dr.r * (0.85 + 0.15 * p), p * 1.1);
        for (let ty = dr.by; ty <= dr.by + 10 + dy; ty++) {
          mark(dr.bx, ty, BLOOD[3]);
          mark(dr.bx - 1, ty, BLOOD[2]);
        }
      } else {
        const p = (u - 0.42) / 0.58;
        const dy = 22.5 + p * p * 52.0;
        const sc = p > 0.78 ? (1 - (p - 0.78) / 0.22) : 1.0;
        if (dr.by + dy < 140 && sc > 0.35) drawDrop(dr.bx, dr.by + dy, dr.r * sc, 0.35);
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = y > 90 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bleedstatus_hi;
},
function(){
const cursestatus_hi = (() => {
  // 呪い状態　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#110718");
  const EYE_R = new Uint32Array([
    hex("#220e36"), hex("#3e1c5c"), hex("#662e96"), hex("#984cc8"),
    hex("#d28df0"), hex("#f3dcff"), hex("#ffffff")
  ]);
  const SLIP_R = new Uint32Array([
    hex("#5a0f1b"), hex("#961c28"), hex("#c92a34"), hex("#ea564c"), hex("#ff9684")
  ]);
  const SEAL = hex("#ffe2b4");
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.5;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = 1;
  }

  function drawTalisman(cx, cy, lit) {
    const hw = 10, hh = 15;
    for (let dy = -hh; dy <= hh; dy++) {
      for (let dx = -hw; dx <= hw; dx++) {
        let col;
        if (Math.abs(dx) === hw || Math.abs(dy) === hh) {
          col = OUT_D;
        } else if (Math.abs(dx) === 6 && Math.abs(dy) <= 10 || Math.abs(dy) === 10 && Math.abs(dx) <= 6) {
          col = SEAL;
        } else if (Math.abs(dx) + Math.abs(dy) === 5 || Math.abs(dx) + Math.abs(dy) === 4) {
          col = SEAL;
        } else if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
          col = SLIP_R[0];
        } else {
          const v = (lit ? 0.80 : 0.52) - (dx + dy) * 0.018;
          col = dither(SLIP_R, Math.min(1, Math.max(0, v)), Math.round(cx + dx), Math.round(cy + dy));
        }
        mark(cx + dx, cy + dy, col);
      }
    }
  }

  function drawCurseEye(cx, cy, open) {
    const halfH = 44.5;
    const maxW = 28.5 * open;
    for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
      const v = Math.abs(dy) / halfH;
      const hw = maxW * Math.pow(Math.max(0, 1 - v * v), 0.72);
      if (hw < 0.7) continue;
      for (let dx = -Math.ceil(hw + 2.5); dx <= Math.ceil(hw + 2.5); dx++) {
        const ad = Math.abs(dx);
        if (ad > hw + 2.2) continue;
        if (ad > hw) {
          mark(cx + dx, cy + dy, EYE_R[0]);
          continue;
        }
        const dIris = Math.hypot(dx / Math.max(4, maxW * 0.76), dy / 24.0);
        let col;
        if (dIris < 0.98) {
          const slitHW = Math.max(2.0, 4.6 * open * (1 - Math.abs(dy) / 21.5));
          if (ad < slitHW && Math.abs(dy) < 21.5) col = OUT_D;
          else {
            const ray = Math.sin(Math.atan2(dy, dx) * 14) * 0.08;
            col = dither(EYE_R, Math.max(0.1, Math.min(0.88, 0.58 - dIris * 0.42 + ray)), Math.round(cx + dx), Math.round(cy + dy));
          }
        } else {
          col = dither(EYE_R, ad > hw - 4.5 ? 0.25 : 0.84 - v * 0.14, Math.round(cx + dx), Math.round(cy + dy));
        }
        if (Math.hypot(dx + 5.2, dy + 9.0) < 3.4) col = EYE_R[6];
        else if (Math.hypot(dx + 4.0, dy + 7.5) < 5.0 && dIris < 0.9) col = EYE_R[5];
        mark(cx + dx, cy + dy, col);
      }
    }
    // Fine dark top & bottom lash points
    for (let k = -1; k <= 1; k++) {
      const lx = cx + k * 9.5;
      const lyTop = cy - 45 - (k === 0 ? 4 : 1);
      const lyBot = cy + 45 + (k === 0 ? 4 : 1);
      for (let s = 0; s <= 4; s++) {
        mark(lx, lyTop - s, EYE_R[0]);
        mark(lx, lyBot + s, EYE_R[0]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);

    const cx = 79.5, cy = 79.5;
    const open = 0.76 + 0.24 * Math.cos(phase);

    const slips = [];
    for (let i = 0; i < 3; i++) {
      const ang = phase + (i * TAU) / 3 - 0.5;
      slips.push({
        x: cx + Math.cos(ang) * 48.0,
        y: cy + Math.sin(ang) * 24.5,
        z: Math.sin(ang),
        lit: Math.sin(phase * 3 + i * 2.1) > 0.35,
      });
    }

    for (const s of slips) if (s.z < 0) drawTalisman(s.x, s.y, s.lit);
    drawCurseEye(cx, cy, open);
    for (const s of slips) if (s.z >= 0) drawTalisman(s.x, s.y, s.lit);

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cursestatus_hi;
},
function(){
const toxicstatus_hi = (() => {
  // 猛毒状態　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#140e24");
  const GREEN = new Uint32Array([
    hex("#0e4a1c"), hex("#18742b"), hex("#2aa638"), hex("#54d046"),
    hex("#94f05c"), hex("#d4ffae"), hex("#ffffff")
  ]);
  const PURPLE = new Uint32Array([
    hex("#3a156d"), hex("#6328a8"), hex("#9642de"), hex("#c884f8"), hex("#ecd2ff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.5;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col, kind) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = kind;
  }

  function drawWisp(baseX, phase, amp, offY) {
    for (let j = 0; j <= 80; j++) {
      const u = j / 80;
      const y = offY - j;
      if (y < 16) continue;
      const x = baseX + Math.sin(u * TAU * 1.4 - phase * 2) * amp;
      const r = (1 - u * 0.52) * 4.8 + 1.1;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) mark(x + dx, y + dy, dither(PURPLE, 0.92 - d / r * 0.72, Math.round(x + dx), Math.round(y + dy)), 2);
        }
      }
    }
  }

  function drawBubble(cx, cy, r, popU) {
    if (popU > 0.0) {
      const br = r * (1.0 + popU * 0.42);
      const steps = 64;
      for (let i = 0; i < steps; i++) {
        if (i % 3 === 0 && popU > 0.4) continue;
        const a = (i / steps) * TAU;
        const px = cx + Math.cos(a) * br, py = cy + Math.sin(a) * br;
        const col = popU < 0.5 ? GREEN[6] : GREEN[5];
        mark(px, py, col, 1);
        mark(px + 1, py, col, 1);
        mark(px, py + 1, GREEN[4], 1);
      }
      return;
    }
    const ri = Math.ceil(r + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = Math.round(cy + dy);
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 1.4) continue;
        const x = Math.round(cx + dx);
        if (d > r) {
          if (maskBuf[y * S + x] === 1) colBuf[y * S + x] = OUT_D;
          continue;
        }
        const nx = dx / r, ny = dy / r;
        const lit = -(nx * 0.48 + ny * 0.68);
        let v = 0.46 + lit * 0.36;
        if (d > r - 2.4 && lit < 0) v -= 0.24;
        // Translucent lime rim bounce on lower-right curve
        const bounce = Math.max(0, 1 - Math.hypot((nx - 0.16) * 1.1, (ny - 0.72) * 2.5));
        v += bounce * 0.34;
        let col = dither(GREEN, Math.min(1, Math.max(0, v)), x, y);
        const spec = Math.hypot((nx + 0.34) * 1.15, (ny + 0.38) * 1.25);
        if (spec < 0.24) col = GREEN[6];
        else if (spec < 0.38) col = GREEN[5];
        mark(x, y, col, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);

    drawWisp(56, phase, 11.5, 98);
    drawWisp(101, phase + 1.8, -11.0, 94);

    const uBig = (t / N) % 1;
    const uSml = (t / N + 0.5) % 1;
    const bigPop = uBig > 0.80 ? (uBig - 0.80) / 0.20 : 0;
    const bigR = uBig <= 0.80 ? 22.5 + Math.sin((uBig / 0.80) * Math.PI * 0.85) * 10.2 : 30.5;
    const smlPop = uSml > 0.80 ? (uSml - 0.80) / 0.20 : 0;
    const smlR = uSml <= 0.80 ? 16.0 + Math.sin((uSml / 0.80) * Math.PI * 0.85) * 8.0 : 22.0;

    drawBubble(62.5, 100.0, bigR, bigPop);
    drawBubble(102.5, 84.5, smlR, smlPop);
    drawBubble(83.5, 120.0, 9.5 + Math.sin(phase * 2) * 1.5, 0);

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toxicstatus_hi;
},
function(){
const invincible_hi = (() => {
  // 無敵状態　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  const OUT_D = hex("#18132d");
  const BASIN = new Uint32Array([hex("#15244d"), hex("#1f3670"), hex("#2e4f96"), hex("#547ec6")]);
  const GOLD = new Uint32Array([
    hex("#76410b"), hex("#b26814"), hex("#e29c20"), hex("#fcc638"),
    hex("#ffe678"), hex("#fff7bd"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  // Smooth 28-stop spectral rainbow wheel precomputed at init
  const RAINBOW = new Uint32Array(28);
  for (let i = 0; i < 28; i++) {
    const h = (i / 28) * 6;
    const f = h - Math.floor(h);
    let r = 0, g = 0, b = 0;
    const hi = Math.floor(h) % 6;
    if (hi === 0) { r = 1; g = f * 0.9; b = 0.25; }
    else if (hi === 1) { r = 1 - f * 0.65; g = 0.92; b = 0.25; }
    else if (hi === 2) { r = 0.22; g = 0.90; b = 0.35 + f * 0.6; }
    else if (hi === 3) { r = 0.22; g = 0.90 - f * 0.45; b = 1; }
    else if (hi === 4) { r = 0.30 + f * 0.55; g = 0.32; b = 1; }
    else { r = 0.96; g = 0.28; b = 0.96 - f * 0.65; }
    RAINBOW[i] = rgb(Math.round(r * 255), Math.round(g * 255), Math.round(b * 255));
  }

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.5;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const cx = 79.5, cy = 79.5, R = 60.5;
  const base = new Uint32Array(S * S);

  for (let y = 16; y < S - 16; y++) {
    for (let x = 16; x < S - 16; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 1.4) continue;
      const idx = y * S + x;
      if (d > R) { base[idx] = OUT_D; continue; }
      if (d > R - 12.6) continue; // animated rainbow rim
      if (d > R - 15.6) base[idx] = OUT_D;
      else if (d > R - 19.2) base[idx] = -(dx + dy) > 0 ? BASIN[3] : BASIN[0];
      else base[idx] = dither(BASIN, Math.max(0, 0.72 - d / (R - 19.2) * 0.65), x, y);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    data.set(base);

    // Smoothly circling 7-color rainbow aura rim
    for (let y = 18; y < S - 18; y++) {
      for (let x = 18; x < S - 18; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d <= R - 12.6 || d > R) continue;
        const ang = (Math.atan2(dy, dx) - phase + TAU * 2) % TAU;
        const idxR = Math.floor(((ang / TAU) * 28 + (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5)) + 28) % 28;
        let col = RAINBOW[idxR];
        // Subtle bevel brightness across ring cross-section
        const ridge = 1 - Math.abs((d - (R - 6.3)) / 6.3);
        if (ridge > 0.78) {
          const r = Math.min(255, (col & 255) + 46);
          const g = Math.min(255, ((col >> 8) & 255) + 46);
          const b = Math.min(255, ((col >> 16) & 255) + 46);
          col = rgb(r, g, b);
        }
        data[y * S + x] = col;
      }
    }

    // White shimmer glint racing around rainbow border
    const gx = Math.round(cx + Math.cos(phase) * (R - 6.3));
    const gy = Math.round(cy + Math.sin(phase) * (R - 6.3));
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 3) data[(gy + dy) * S + (gx + dx)] = GOLD[6];
      }
    }

    // Slowly rotating 3D faceted golden 5-point star (seamless 1/5 turn)
    const loopRot = (t / N) * (TAU / 5);
    const outerR = 34.5, innerR = 15.6;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = loopRot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = (k & 1) ? innerR : outerR;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }

    const starMask = new Uint8Array(S * S);
    for (let y = 40; y <= 119; y++) {
      for (let x = 40; x <= 119; x++) {
        if (insidePoly(x, y, pts)) starMask[y * S + x] = 1;
      }
    }

    for (let y = 39; y <= 120; y++) {
      const row = y * S;
      for (let x = 39; x <= 120; x++) {
        const idx = row + x;
        if (starMask[idx]) {
          const dx = x - cx, dy = y - cy;
          const relA = Math.atan2(dy, dx) - loopRot + Math.PI / 2;
          const wedge = Math.floor((((relA % TAU) + TAU) % TAU) / TAU * 10);
          const d = Math.hypot(dx, dy);
          let v = (wedge % 2 === 0 ? 0.68 : 0.34) - (dx * 0.25 + dy * 0.42) / outerR * 0.32;
          if (d < 10.5) v = 0.98;
          data[idx] = dither(GOLD, Math.min(1, Math.max(0.02, v)), x, y);
        } else if (starMask[idx - 1] || starMask[idx + 1] || starMask[idx - S] || starMask[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return invincible_hi;
},
function(){
const invisiblestatus_hi = (() => {
  // 透明化状態　12fps・48コマ（alpha 0/255 のみ・高精細ディザー透過）
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#122b58");
  const DASH_D = hex("#2672cf");
  const DASH_L = hex("#62c4ff");
  const BODY_D = hex("#76c8fa");
  const BODY_M = hex("#b6e6ff");
  const BODY_L = hex("#ebf9ff");
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function inSilhouette(x, y) {
    const cx = 79.5;
    if (Math.hypot(x - cx, y - 45.5) <= 19.5) return true;
    if (y >= 68 && y <= 108) {
      const u = (y - 68) / 40;
      const hw = u < 0.35 ? 24.5 + (u / 0.35) * 10.5 : 35.0 - ((u - 0.35) / 0.65) * 9.8;
      if (Math.abs(x - cx) <= hw) return true;
    }
    if (y >= 108 && y <= 135) {
      if (x >= 54 && x <= 73) return true;
      if (x >= 86 && x <= 105) return true;
    }
    return false;
  }

  // Precompute mask and contour ring pixels at init
  const mask = new Uint8Array(S * S);
  for (let y = 18; y < S - 18; y++) {
    for (let x = 32; x < S - 32; x++) {
      if (inSilhouette(x, y)) mask[y * S + x] = 1;
    }
  }
  const contour = new Uint8Array(S * S);
  for (let y = 17; y < S - 17; y++) {
    const row = y * S;
    for (let x = 31; x < S - 31; x++) {
      const idx = row + x;
      if (mask[idx]) continue;
      if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S]
        || mask[idx - 2] || mask[idx + 2] || mask[idx - S * 2] || mask[idx + S * 2]) {
        contour[idx] = 1;
      }
    }
  }

  const dashBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const fade = 0.5 - 0.5 * Math.cos(phase);
    const march = Math.floor(t * 0.75);
    data.fill(0);
    dashBuf.fill(0);

    // 1. Dithered translucent-look interior (strictly alpha 0 or 255!)
    for (let y = 18; y < S - 18; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      for (let x = 32; x < S - 32; x++) {
        const idx = row + x;
        if (!mask[idx]) continue;
        const b = BAYER[bRow | (x & 3)] * 0.0625;
        const keep = fade < 0.72 ? (b >= fade * 0.90) : (b > 0.70);
        if (!keep) continue;
        const lit = -((x - 79.5) * 0.5 + (y - 72) * 0.5) / 48;
        data[idx] = lit > 0.28 ? BODY_L : (lit < -0.24 ? BODY_D : BODY_M);
      }
    }

    // 2. Flowing sky-blue dashed border outline
    for (let y = 17; y < S - 17; y++) {
      const row = y * S;
      for (let x = 31; x < S - 31; x++) {
        const idx = row + x;
        if (!contour[idx]) continue;
        const dPhase = Math.floor((x + y + march) / 5.2) % 3;
        if (dPhase === 0) continue;
        dashBuf[idx] = 1;
        data[idx] = (y < 85 && x < 90) ? DASH_L : DASH_D;
      }
    }

    // 3. Crisp 1px deep navy rim strictly hugging dashed segments
    for (let y = 15; y < S - 15; y++) {
      const row = y * S;
      for (let x = 29; x < S - 29; x++) {
        const idx = row + x;
        if (data[idx] || mask[idx]) continue;
        if (dashBuf[idx - 1] || dashBuf[idx + 1] || dashBuf[idx - S] || dashBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return invisiblestatus_hi;
}
]);
