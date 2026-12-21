window.pixelBatch("2261-hi",[
function(){
const elemfire_hi = (() => {
  // 火属性マーク　12fps・48コマ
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

  const OUT_D = hex("#22070c");
  const OUT_M = hex("#3d0f15");
  const GOLD = new Uint32Array([
    hex("#6b3b0a"), hex("#9c5a12"), hex("#cb801c"), hex("#efab2d"),
    hex("#ffd052"), hex("#ffea98"), hex("#ffffff")
  ]);
  const RED_RIM = new Uint32Array([
    hex("#360910"), hex("#540e16"), hex("#78161d"), hex("#a22024"), hex("#cc312c")
  ]);
  const BASIN = new Uint32Array([
    hex("#2d070e"), hex("#440c14"), hex("#5c121a"), hex("#781920")
  ]);
  const FLAME = new Uint32Array([
    hex("#9e181a"), hex("#cb261c"), hex("#ea4a18"), hex("#fa781b"),
    hex("#ffaa26"), hex("#ffd448"), hex("#fff09a"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.55;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const cx = 79.5, cy = 79.5, R = 60.5;
  const base = new Uint32Array(S * S);

  // Pre-render sculpted gold-rimmed crimson medallion
  for (let y = 16; y < S - 16; y++) {
    for (let x = 16; x < S - 16; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 1.3) continue;
      const idx = y * S + x;
      if (d > R) {
        base[idx] = x + y > 175 ? OUT_D : OUT_M;
        continue;
      }
      const lit = -(dx * 0.54 + dy * 0.72) / R;
      const ang = Math.atan2(dy, dx);
      if (d > R - 6.8) {
        const edge = 1 - Math.abs((d - (R - 3.4)) / 3.4);
        const tick = Math.sin(ang * 24) > 0.85 ? -0.08 : 0;
        base[idx] = dither(GOLD, 0.34 + lit * 0.42 + edge * 0.22 + tick, x, y);
      } else if (d > R - 8.4) {
        base[idx] = OUT_D;
      } else if (d > R - 16.5) {
        const ridge = 1 - Math.abs((d - (R - 12.4)) / 4.2);
        base[idx] = dither(RED_RIM, 0.38 + lit * 0.38 + ridge * 0.24, x, y);
      } else if (d > R - 18.2) {
        base[idx] = lit > 0.15 ? RED_RIM[0] : RED_RIM[3];
      } else {
        const rad = d / (R - 18.2);
        base[idx] = dither(BASIN, Math.max(0, 0.88 - rad * 0.72 + lit * 0.14), x, y);
      }
    }
  }

  function addTongue(bx, by, h, bw, sway, ph, boost, buf, mask) {
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const y = Math.round(by - j);
      if (y < 24 || y >= S - 24) continue;
      const v = j / h;
      const xo = Math.sin(v * 4.5 - ph * 2) * sway * v;
      const hw = bw * Math.sin(Math.pow(1 - v, 0.72) * Math.PI * 0.52) * (v < 0.2 ? 0.8 + v : 1);
      if (hw < 0.6) continue;
      for (let x = Math.ceil(bx + xo - hw); x <= Math.floor(bx + xo + hw); x++) {
        const d = Math.abs(x - (bx + xo)) / hw;
        const heat = (1 - d * d * 0.82) * (1 - v * 0.62) + boost;
        const idx = y * S + x;
        if (Math.hypot(x - cx, y - cy) >= R - 18.5) continue;
        if (heat > buf[idx]) {
          buf[idx] = heat;
          mask[idx] = 1;
        }
      }
    }
  }

  const fHeat = new Float32Array(S * S);
  const fMask = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    data.set(base);
    fHeat.fill(0);
    fMask.fill(0);

    // Subtle warm radial glow pulse inside recessed basin
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    for (let y = 40; y <= 122; y++) {
      for (let x = 40; x <= 120; x++) {
        const d = Math.hypot(x - cx, y - (cy + 8));
        if (d < 34 && Math.hypot(x - cx, y - cy) < R - 18.5) {
          const g = (1 - d / 34) * (0.42 + pulse * 0.22);
          if (g > 0.16) data[y * S + x] = dither(BASIN, Math.min(1, g + 0.28), x, y);
        }
      }
    }

    // White glint sweeping once around golden outer rim
    if (t < 32) {
      const gAng = -Math.PI * 0.75 + (t / 32) * TAU;
      for (let y = 18; y < S - 18; y++) {
        for (let x = 18; x < S - 18; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= R - 6.8 || d > R) continue;
          let da = Math.abs(Math.atan2(dy, dx) - gAng);
          if (da > Math.PI) da = TAU - da;
          if (da < 0.42) {
            data[y * S + x] = da < 0.14 ? GOLD[6] : da < 0.28 ? GOLD[5] : GOLD[4];
          }
        }
      }
    }

    // Rounded fiery bulb base
    for (let dy = -15; dy <= 24; dy++) {
      const y = Math.round(cy + 14 + dy);
      for (let dx = -28; dx <= 28; dx++) {
        const x = Math.round(cx + dx);
        const d = Math.hypot(dx / 26.5, dy / 21.5);
        if (d > 1.0 || Math.hypot(x - cx, y - cy) >= R - 18.5) continue;
        const idx = y * S + x;
        const h = (1 - d * d * 0.85) * 0.94 + pulse * 0.08;
        if (h > fHeat[idx]) { fHeat[idx] = h; fMask[idx] = 1; }
      }
    }

    // Three swaying flame prongs
    const swL = -5.2 + Math.sin(phase * 2 + 0.6) * 3.4;
    const swR = 5.2 + Math.cos(phase * 2 + 0.2) * 3.4;
    const swM = Math.sin(phase * 2) * 4.5;
    addTongue(cx - 16.5, cy + 12, 44 + Math.sin(phase * 2) * 4.8, 12.5, swL, phase + 0.4, 0.0, fHeat, fMask);
    addTongue(cx + 16.5, cy + 12, 42 + Math.cos(phase * 2) * 4.8, 12.5, swR, phase + 1.2, 0.0, fHeat, fMask);
    addTongue(cx,        cy + 14, 61 + Math.sin(phase * 2 + 0.5) * 5.2, 16.8, swM, phase, 0.16, fHeat, fMask);

    // Paint dithered flame with crisp dark rim contrast inside basin
    for (let y = 36; y <= 126; y++) {
      const row = y * S;
      for (let x = 44; x <= 116; x++) {
        const idx = row + x;
        if (fMask[idx]) {
          data[idx] = dither(FLAME, Math.min(1, fHeat[idx]), x, y);
        } else if (fMask[idx - 1] || fMask[idx + 1] || fMask[idx - S] || fMask[idx + S]) {
          if (Math.hypot(x - cx, y - cy) < R - 18.2) data[idx] = OUT_D;
        }
      }
    }

    // Tiny rising ember specks inside the basin
    for (let k = 0; k < 2; k++) {
      const u = (t / N + k * 0.5) % 1;
      const ex = Math.round(cx + (k ? 18 : -17) + Math.sin(u * TAU) * 3.5);
      const ey = Math.round(cy + 4 - u * 30);
      if (Math.hypot(ex - cx, ey - cy) < R - 21) {
        data[ey * S + ex] = u < 0.6 ? FLAME[7] : FLAME[5];
        data[(ey + 1) * S + ex] = FLAME[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemfire_hi;
},
function(){
const elemwater_hi = (() => {
  // 水属性マーク　12fps・48コマ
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

  const OUT_D = hex("#09112b");
  const OUT_M = hex("#13224f");
  const RIM = new Uint32Array([
    hex("#102456"), hex("#193982"), hex("#2656b2"), hex("#4080dc"),
    hex("#74b4f5"), hex("#c2e2ff")
  ]);
  const BASIN = new Uint32Array([
    hex("#0c1c48"), hex("#112966"), hex("#183988"), hex("#224ea8")
  ]);
  const DROP = new Uint32Array([
    hex("#10449e"), hex("#1864cc"), hex("#268ef0"), hex("#4ab8ff"),
    hex("#8ce0ff"), hex("#ccf4ff"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.55;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const cx = 79.5, cy = 79.5, R = 60.5;
  const base = new Uint32Array(S * S);

  for (let y = 16; y < S - 16; y++) {
    for (let x = 16; x < S - 16; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 1.3) continue;
      const idx = y * S + x;
      if (d > R) {
        base[idx] = x + y > 175 ? OUT_D : OUT_M;
        continue;
      }
      const lit = -(dx * 0.54 + dy * 0.72) / R;
      if (d > R - 12.6) {
        const ridge = 1 - Math.abs((d - (R - 6.3)) / 6.3);
        base[idx] = dither(RIM, 0.30 + lit * 0.44 + ridge * 0.28, x, y);
      } else if (d > R - 15.6) {
        base[idx] = lit > 0.15 ? RIM[0] : RIM[4];
      } else {
        const rad = d / (R - 15.6);
        base[idx] = dither(BASIN, Math.max(0, 0.78 - rad * 0.65 + (dy < 8 ? 0.14 : -0.10)), x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    // Subtle expanding ripple rings at bottom of basin
    if (t >= 16 && t < 44) {
      const ru = (t - 16) / 28;
      const rx = 12 + ru * 27;
      const ry = 4.6 + ru * 8.8;
      const rcy = cy + 28.5;
      for (let i = 0; i < 160; i++) {
        const a = (i / 160) * TAU;
        const px = Math.round(cx + Math.cos(a) * rx);
        const py = Math.round(rcy + Math.sin(a) * ry);
        if (Math.hypot(px - cx, py - cy) < R - 16.5) {
          const c = ru < 0.5 ? DROP[5] : DROP[4];
          data[py * S + px] = c;
          if (py + 1 < S - 16 && Math.hypot(px - cx, py + 1 - cy) < R - 16.5) {
            data[(py + 1) * S + px] = ru < 0.4 ? DROP[4] : DROP[3];
          }
        }
      }
    }

    // Large glossy translucent water droplet
    const sheenY = t < 28 ? 34 - (t / 28) * 68 : -999;
    const dropShift = t >= 14 && t < 26 ? Math.sin(((t - 14) / 12) * Math.PI) * -2.8 : 0;
    const dy0 = cy + 2.0 + dropShift;

    for (let y = 32; y <= 122; y++) {
      const ny = (y - (dy0 - 36)) / 64.0;
      if (ny < 0 || ny > 1.04) continue;
      const hw = ny < 0.68
        ? 28.5 * Math.pow(ny / 0.68, 0.88)
        : 28.5 * Math.sqrt(Math.max(0, 1 - Math.pow((ny - 0.68) / 0.36, 2)));
      if (hw < 0.6) continue;
      for (let x = Math.ceil(cx - hw - 1.5); x <= Math.floor(cx + hw + 1.5); x++) {
        const dx = x - cx;
        const ad = Math.abs(dx);
        if (ad > hw + 1.4) continue;
        if (ad > hw) {
          data[y * S + x] = OUT_D;
          continue;
        }
        const nx = dx / hw;
        const lit = -(nx * 0.48 + (ny - 0.58) * 0.62);
        // Translucent jewel drop with rich bright lower caustic crescent!
        let v = 0.44 + lit * 0.36;
        const caustic = Math.max(0, 1 - Math.hypot((nx - 0.08) * 1.15, (ny - 0.84) * 3.1));
        v += caustic * 0.45;
        if (ny > 0.88) v -= (ny - 0.88) * 1.8;
        if (ad > hw - 2.4 && lit < 0) v -= 0.25;

        let col = dither(DROP, Math.min(1, Math.max(0, v)), x, y);

        // Curved wet upper-left lens highlight
        const spec = Math.hypot((nx + 0.44) * 1.8, (ny - 0.56) * 1.05);
        if (spec < 0.16) col = DROP[6];
        else if (spec < 0.28) col = DROP[5];
        else if (Math.hypot(nx + 0.22, ny - 0.34) < 0.075) col = DROP[6];

        // Bottom-to-top traveling white gloss band
        const relY = y - cy;
        if (Math.abs(relY - sheenY) < 4.6 && nx < 0.56) {
          col = Math.abs(relY - sheenY) < 2.2 ? DROP[6] : DROP[5];
        }
        data[y * S + x] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemwater_hi;
},
function(){
const elemice_hi = (() => {
  // 氷属性マーク　12fps・48コマ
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

  const OUT_D = hex("#102242");
  const OUT_M = hex("#1a3868");
  const RIM = new Uint32Array([
    hex("#1c4e94"), hex("#2e78c8"), hex("#4aa4ea"), hex("#84d4ff"),
    hex("#c4efff"), hex("#f2fcff")
  ]);
  const BASIN = new Uint32Array([
    hex("#133470"), hex("#1c4a94"), hex("#2662b4"), hex("#3479cf")
  ]);
  const SNOW = new Uint32Array([
    hex("#76c8f8"), hex("#ace2ff"), hex("#dcf6ff"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.55;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function hexDist(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax, ax * 0.5 + ay * 0.866025);
  }

  const cx = 79.5, cy = 79.5, H = 54.0;
  const base = new Uint32Array(S * S);

  for (let y = 14; y < S - 14; y++) {
    for (let x = 14; x < S - 14; x++) {
      const dx = x - cx, dy = y - cy;
      const hd = hexDist(dx, dy);
      if (hd > H + 1.4) continue;
      const idx = y * S + x;
      if (hd > H) {
        base[idx] = x + y > 175 ? OUT_D : OUT_M;
        continue;
      }
      const lit = -(dx * 0.50 + dy * 0.72) / H;
      if (hd > H - 10.6) {
        const ridge = 1 - Math.abs((hd - (H - 5.3)) / 5.3);
        // Faceted hex bevel shading per side
        const ang = Math.atan2(dy, dx);
        const facet = Math.sin(ang * 3 + 0.5) * 0.10;
        base[idx] = dither(RIM, 0.34 + lit * 0.40 + ridge * 0.24 + facet, x, y);
      } else if (hd > H - 13.4) {
        base[idx] = lit > 0.15 ? RIM[0] : RIM[4];
      } else {
        const rad = hd / (H - 13.4);
        base[idx] = dither(BASIN, Math.max(0, 0.80 - rad * 0.65 + lit * 0.16), x, y);
      }
    }
  }

  function drawLine(x0, y0, x1, y1, r, col) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(d * 2));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      for (let dy = -ri; dy <= ri; dy++) {
        const iy = Math.round(py + dy);
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const ix = Math.round(px + dx);
            data[iy * S + ix] = col;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    data.set(base);

    const tilt = Math.sin(phase) * 0.09;
    const activeTip = (t / N) * 6;

    // 6-pointed crystalline snowflake arms
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 6 + tilt;
      let diff = Math.abs(k - activeTip);
      diff = Math.min(diff, 6 - diff);
      const litTip = diff < 0.78;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = cx + ca * 33.5;
      const ty = cy + sa * 33.5;
      const coreCol = litTip ? SNOW[3] : SNOW[2];

      drawLine(cx, cy, tx, ty, 3.0, SNOW[0]);
      drawLine(cx, cy, tx, ty, 1.8, coreCol);

      const bx = cx + ca * 19.0, by = cy + sa * 19.0;
      const bx2 = cx + ca * 11.5, by2 = cy + sa * 11.5;
      for (const sgn of [-1, 1]) {
        const ba = a + sgn * 0.85;
        drawLine(bx, by, bx + Math.cos(ba) * 11.0, by + Math.sin(ba) * 11.0, 2.2, SNOW[0]);
        drawLine(bx, by, bx + Math.cos(ba) * 10.2, by + Math.sin(ba) * 10.2, 1.2, coreCol);
        drawLine(bx2, by2, bx2 + Math.cos(ba) * 6.0, by2 + Math.sin(ba) * 6.0, 1.5, SNOW[0]);
        drawLine(bx2, by2, bx2 + Math.cos(ba) * 5.5, by2 + Math.sin(ba) * 5.5, 0.8, SNOW[2]);
      }

      // Tip crystal diamond sparkle
      const txi = Math.round(tx), tyi = Math.round(ty);
      const arm = litTip ? 5 : 2;
      for (let i = -arm; i <= arm; i++) {
        data[tyi * S + (txi + i)] = litTip && Math.abs(i) < 4 ? SNOW[3] : SNOW[1];
        data[(tyi + i) * S + txi] = litTip && Math.abs(i) < 4 ? SNOW[3] : SNOW[1];
      }
      if (litTip) {
        data[(tyi - 1) * S + (txi - 1)] = SNOW[3];
        data[(tyi - 1) * S + (txi + 1)] = SNOW[3];
        data[(tyi + 1) * S + (txi - 1)] = SNOW[3];
        data[(tyi + 1) * S + (txi + 1)] = SNOW[3];
      }
    }

    // Crisp faceted hexagon hub
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = hexDist(dx, dy);
        if (d > 8.6) continue;
        const c = d > 6.4 ? SNOW[0] : (d < 3.6 || dx + dy < -1 ? SNOW[3] : SNOW[2]);
        data[Math.round(cy + dy) * S + Math.round(cx + dx)] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemice_hi;
},
function(){
const elemthunder_hi = (() => {
  // 雷属性マーク　12fps・48コマ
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

  const OUT_D = hex("#0d0e24");
  const OUT_M = hex("#181c3e");
  const GOLD = new Uint32Array([
    hex("#6b3b0a"), hex("#a46012"), hex("#d88e1e"), hex("#ffbe3c"),
    hex("#ffe278"), hex("#ffffff")
  ]);
  const NAVY = new Uint32Array([
    hex("#0e173f"), hex("#172764"), hex("#243d8f"), hex("#3659b8"), hex("#547cd6")
  ]);
  const BOLT_RAMP = new Uint32Array([
    hex("#9d540d"), hex("#d68616"), hex("#f8be22"), hex("#ffe24e"),
    hex("#fff5a8"), hex("#ffffff")
  ]);
  const SPARK_C = hex("#3bb4ff");
  const SPARK_W = hex("#d8f6ff");
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.55;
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
  const BOLT = [
    [87, 38], [58, 81], [78, 81], [67, 120], [102, 71], [81, 71]
  ];

  const base = new Uint32Array(S * S);
  const boltMask = new Uint8Array(S * S);

  for (let y = 16; y < S - 16; y++) {
    for (let x = 16; x < S - 16; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 1.3) continue;
      const idx = y * S + x;
      if (d > R) { base[idx] = x + y > 175 ? OUT_D : OUT_M; continue; }
      const lit = -(dx * 0.54 + dy * 0.72) / R;
      if (d > R - 6.4) {
        const ridge = 1 - Math.abs((d - (R - 3.2)) / 3.2);
        base[idx] = dither(GOLD, 0.30 + lit * 0.42 + ridge * 0.24, x, y);
      } else if (d > R - 8.0) {
        base[idx] = OUT_D;
      } else if (d > R - 15.6) {
        const ridge = 1 - Math.abs((d - (R - 11.8)) / 3.8);
        base[idx] = dither(NAVY, 0.35 + lit * 0.36 + ridge * 0.24, x, y);
      } else {
        base[idx] = dither(NAVY, Math.max(0, 0.44 - d / R * 0.52), x, y);
      }
      if (insidePoly(x, y, BOLT)) boltMask[idx] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const isFlash = (t >= 4 && t < 11) || (t >= 15 && t < 22);
    data.set(base);

    // Subtle energy glow in basin during flash
    if (isFlash) {
      for (let y = 36; y < 124; y++) {
        for (let x = 36; x < 124; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d < R - 16) data[y * S + x] = dither(NAVY, Math.min(1, 0.65 - d / 56 * 0.48), x, y);
        }
      }
    }

    // Crisp dark outline hugging lightning bolt + faceted bolt shading
    for (let y = 35; y <= 123; y++) {
      const row = y * S;
      for (let x = 55; x <= 105; x++) {
        const idx = row + x;
        if (boltMask[idx]) {
          const inner = boltMask[idx - 1] && boltMask[idx + 1] && boltMask[idx - S] && boltMask[idx + S];
          const bevel = (x - 79) * -0.015 + (80 - y) * 0.008;
          let v = isFlash ? (inner ? 1.0 : 0.72) : (0.58 + bevel + (inner ? 0.14 : -0.18));
          data[idx] = dither(BOLT_RAMP, Math.min(1, Math.max(0, v)), x, y);
        } else if (boltMask[idx - 1] || boltMask[idx + 1] || boltMask[idx - S] || boltMask[idx + S]
          || boltMask[idx - 2] || boltMask[idx + 2] || boltMask[idx - S * 2] || boltMask[idx + S * 2]) {
          data[idx] = OUT_D;
        }
      }
    }

    // Two crackling sky-blue sparks racing around the gold rim
    for (let k = 0; k < 2; k++) {
      const ang = (t / N) * TAU + k * Math.PI - 0.6;
      for (let s = -2; s <= 2; s++) {
        const a = ang + s * 0.06;
        const rr = R - 2.6 + (s & 1 ? 2.1 : -1.5);
        const sx = Math.round(cx + Math.cos(a) * rr);
        const sy = Math.round(cy + Math.sin(a) * rr);
        const col = Math.abs(s) <= 1 ? SPARK_W : SPARK_C;
        data[sy * S + sx] = col;
        data[sy * S + (sx + 1)] = SPARK_C;
        data[(sy + 1) * S + sx] = SPARK_C;
        if (s === 0) {
          data[(sy - 1) * S + sx] = SPARK_W;
          data[sy * S + (sx - 1)] = SPARK_W;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemthunder_hi;
},
function(){
const elemwind_hi = (() => {
  // 風属性マーク　12fps・48コマ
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

  const OUT_D = hex("#0a2016");
  const OUT_M = hex("#133626");
  const RIM = new Uint32Array([
    hex("#123c26"), hex("#1d643b"), hex("#329a58"), hex("#5ac876"),
    hex("#94ea9e"), hex("#d8ffe0")
  ]);
  const BASIN = new Uint32Array([
    hex("#0d2c1c"), hex("#14422a"), hex("#1c5838"), hex("#267248")
  ]);
  const WIND = new Uint32Array([
    hex("#42ad5f"), hex("#6cd884"), hex("#a4f0ae"), hex("#dcfee0"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.55;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const cx = 79.5, cy = 79.5, R = 60.5;
  const base = new Uint32Array(S * S);

  for (let y = 16; y < S - 16; y++) {
    for (let x = 16; x < S - 16; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 1.3) continue;
      const idx = y * S + x;
      if (d > R) { base[idx] = x + y > 175 ? OUT_D : OUT_M; continue; }
      const lit = -(dx * 0.54 + dy * 0.72) / R;
      if (d > R - 12.6) {
        const ridge = 1 - Math.abs((d - (R - 6.3)) / 6.3);
        base[idx] = dither(RIM, 0.30 + lit * 0.42 + ridge * 0.26, x, y);
      } else if (d > R - 15.6) {
        base[idx] = lit > 0.15 ? RIM[0] : RIM[4];
      } else {
        const rad = d / (R - 15.6);
        base[idx] = dither(BASIN, Math.max(0, 0.80 - rad * 0.65 + lit * 0.12), x, y);
      }
    }
  }

  function drawSwirl(baseAng, phase) {
    const steps = 140;
    const flow = 0.5 + 0.5 * Math.sin(phase);
    const head = (phase / TAU + 0.2) % 1;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const spR = 6.2 + Math.pow(u, 0.85) * 29.5;
      const ang = baseAng + u * 1.95 + phase * 0.25 - flow * 0.25;
      let px = cx + Math.cos(ang) * spR;
      let py = cy + Math.sin(ang) * spR;
      if (u > 0.72) {
        const cu = (u - 0.72) / 0.28;
        const curlA = ang + cu * 2.4 * (0.85 + 0.25 * flow);
        const curlR = 6.8 * (1 - cu * 0.45);
        px += Math.cos(curlA) * curlR - Math.cos(ang) * 6.8;
        py += Math.sin(curlA) * curlR - Math.sin(ang) * 6.8;
      }
      const thick = 1.6 + 3.4 * Math.sin(u * Math.PI * 0.92);
      const ri = Math.ceil(thick);
      const lit = Math.abs(u - head) < 0.22;
      for (let dy = -ri; dy <= ri; dy++) {
        const iy = Math.round(py + dy);
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick) continue;
          const ix = Math.round(px + dx);
          if (Math.hypot(ix - cx, iy - cy) > R - 17.5) continue;
          let v = (1 - d / thick * 0.78) * 0.75 + (u > 0.65 ? 0.16 : 0) + (lit ? 0.30 : 0);
          data[iy * S + ix] = dither(WIND, Math.min(1, v), ix, iy);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    data.set(base);

    for (let k = 0; k < 3; k++) {
      drawSwirl((k * TAU) / 3 - 0.5, phase + k * 0.4);
    }

    // Crisp luminous vortex center pearl
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.4) data[Math.round(cy + dy) * S + Math.round(cx + dx)] = d < 2.8 ? WIND[4] : WIND[2];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemwind_hi;
},
function(){
const elemearth_hi = (() => {
  // 土属性マーク　12fps・48コマ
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

  const OUT_D = hex("#1e1008");
  const OUT_M = hex("#321c0e");
  const FRAME = new Uint32Array([
    hex("#381f10"), hex("#553118"), hex("#784824"), hex("#a06534"),
    hex("#c88a4e"), hex("#e6b072")
  ]);
  const BASIN = new Uint32Array([
    hex("#26150b"), hex("#3a2212"), hex("#50311a")
  ]);
  const ROCK = new Uint32Array([
    hex("#4d2c14"), hex("#6f421d"), hex("#965c28"), hex("#bf7f34"),
    hex("#dfa544"), hex("#f2ca68"), hex("#fce6a2"), hex("#fff9d8")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.55;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function roundBoxDist(dx, dy, hw, hh, r) {
    const qx = Math.abs(dx) - (hw - r);
    const qy = Math.abs(dy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const cx = 79.5, cy = 79.5;
  const base = new Uint32Array(S * S);

  for (let y = 18; y < S - 18; y++) {
    for (let x = 18; x < S - 18; x++) {
      const dx = x - cx, dy = y - cy;
      const d = roundBoxDist(dx, dy, 58.0, 58.0, 20.0);
      if (d > 1.4) continue;
      const idx = y * S + x;
      if (d > 0) { base[idx] = x + y > 175 ? OUT_D : OUT_M; continue; }
      const lit = -(dx * 0.52 + dy * 0.72) / 58.0;
      const grain = (hash2(x >> 1, y >> 1) - 0.5) * 0.08;
      if (d > -12.4) {
        const ridge = 1 - Math.abs((d + 6.2) / 6.2);
        base[idx] = dither(FRAME, 0.34 + lit * 0.38 + ridge * 0.24 + grain, x, y);
      } else if (d > -15.4) {
        base[idx] = lit > 0.15 ? FRAME[0] : FRAME[4];
      } else {
        base[idx] = dither(BASIN, Math.max(0, 0.68 - (y - 36) / 90 * 0.58 + grain), x, y);
      }
    }
  }

  function drawMountain(peakX, peakY, baseY, halfBase, ridgeBias, glintStrength) {
    for (let y = Math.floor(peakY); y <= baseY; y++) {
      if (y < 36 || y > 119) continue;
      const u = (y - peakY) / Math.max(1, baseY - peakY);
      const xL = peakX - halfBase * u;
      const xR = peakX + halfBase * u;
      const crag = Math.sin(u * 11.0 + peakX * 0.2) * 1.8 * u;
      const ridgeX = peakX + ridgeBias * u * halfBase + crag;
      for (let x = Math.ceil(xL); x <= Math.floor(xR); x++) {
        if (x < 35 || x > 124) continue;
        if (x <= Math.ceil(xL) + 1 || x >= Math.floor(xR) - 1) {
          data[y * S + x] = OUT_D;
          continue;
        }
        const grain = (hash2(x >> 1, y >> 1) - 0.5) * 0.12;
        const isLeft = x < ridgeX;
        let v;
        if (isLeft) {
          const edge = (x - xL) < 5 ? 0.12 : 0;
          v = 0.66 - u * 0.18 + edge + grain + (y - peakY < 10 ? glintStrength * 0.26 : 0);
        } else {
          const nearRidge = (x - ridgeX) < 5 && u < 0.5 ? 0.12 : 0;
          v = 0.28 - u * 0.14 + nearRidge + grain;
        }
        data[y * S + x] = dither(ROCK, Math.min(1, Math.max(0, v)), x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    data.set(base);

    const lift = Math.max(0, Math.sin(phase - 0.3)) * 5.6;
    const glint = Math.pow(Math.max(0, Math.sin(phase - 0.3)), 2);

    // Side rocky crags + rising hero center peak
    drawMountain(55.5, 67.0, 118, 25.0, 0.08, 0.0);
    drawMountain(104.5, 69.5, 118, 23.8, 0.12, 0.0);
    drawMountain(79.5, 48.0 - lift, 119, 34.0, 0.10, glint);

    // Recessed floor bevel lip
    for (let x = 36; x <= 123; x++) {
      data[119 * S + x] = FRAME[0];
      data[120 * S + x] = FRAME[1];
    }

    // Crisp summit star glint
    if (glint > 0.52) {
      const gx = 79, gy = Math.round(47 - lift);
      const arm = Math.round(3 + glint * 4);
      for (let i = -arm; i <= arm; i++) {
        data[gy * S + (gx + i)] = Math.abs(i) < 3 ? ROCK[7] : ROCK[6];
        data[(gy + i) * S + gx] = Math.abs(i) < 3 ? ROCK[7] : ROCK[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemearth_hi;
},
function(){
const elemlight_hi = (() => {
  // 光属性マーク　12fps・48コマ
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

  const OUT_D = hex("#2e1c08");
  const OUT_M = hex("#4c3010");
  const GOLD = new Uint32Array([
    hex("#6b400b"), hex("#9e6214"), hex("#ce8c20"), hex("#f2ba3e"),
    hex("#ffdf72"), hex("#fff5b8"), hex("#ffffff")
  ]);
  const BASIN = new Uint32Array([
    hex("#38260e"), hex("#543a16"), hex("#74521f"), hex("#966c2a")
  ]);
  const SUN = new Uint32Array([
    hex("#c89322"), hex("#ecc04a"), hex("#fce084"), hex("#fff4c4"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.55;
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
      if (d > R + 1.3) continue;
      const idx = y * S + x;
      if (d > R) { base[idx] = x + y > 175 ? OUT_D : OUT_M; continue; }
      const lit = -(dx * 0.54 + dy * 0.72) / R;
      const ang = Math.atan2(dy, dx);
      if (d > R - 12.6) {
        const ridge = 1 - Math.abs((d - (R - 6.3)) / 6.3);
        const tick = Math.sin(ang * 16) > 0.86 ? 0.14 : 0;
        base[idx] = dither(GOLD, 0.30 + lit * 0.40 + ridge * 0.24 + tick, x, y);
      } else if (d > R - 15.6) {
        base[idx] = lit > 0.15 ? GOLD[0] : GOLD[4];
      } else {
        const rad = d / (R - 15.6);
        base[idx] = dither(BASIN, Math.max(0, 0.85 - rad * 0.78), x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    data.set(base);

    const sway = Math.sin(phase * 2);
    const longR = 35.0 + sway * 4.5;
    const shortR = 27.0 - sway * 4.5;
    const innerR = 14.5;

    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 8;
      const r = (k % 2 === 1) ? innerR : ((k % 4 === 0) ? longR : shortR);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }

    // Faceted 8-ray white-gold sun star
    const maxR = Math.ceil(Math.max(longR, shortR) + 1);
    for (let dy = -maxR; dy <= maxR; dy++) {
      const y = Math.round(cy + dy);
      for (let dx = -maxR; dx <= maxR; dx++) {
        const x = Math.round(cx + dx);
        if (!insidePoly(x, y, pts)) continue;
        const d = Math.hypot(dx, dy);
        const relA = Math.atan2(dy, dx) + Math.PI / 2;
        const sec = ((relA % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4);
        const facet = sec < Math.PI / 8 ? 0.16 : -0.10;
        const v = Math.min(1, Math.max(0.05, 0.92 - d / 38.0 * 0.72 + facet));
        data[y * S + x] = dither(SUN, v, x, y);
      }
    }

    // Pulsing ivory-white central solar pearl orb
    const orbR = 12.8 + 1.8 * Math.sin(phase * 2 + 0.4);
    const oi = Math.ceil(orbR + 1.5);
    for (let dy = -oi; dy <= oi; dy++) {
      for (let dx = -oi; dx <= oi; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > orbR + 1.2) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (d > orbR) {
          data[py * S + px] = SUN[0];
        } else {
          const v = 1.0 - Math.hypot(dx + 3.2, dy + 3.5) / (orbR * 1.45);
          data[py * S + px] = dither(SUN, Math.min(1, Math.max(0.2, v)), px, py);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemlight_hi;
},
function(){
const elemdark_hi = (() => {
  // 闇属性マーク　12fps・48コマ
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

  const OUT_D = hex("#0f071a");
  const OUT_M = hex("#1f1034");
  const RIM = new Uint32Array([
    hex("#261242"), hex("#41206b"), hex("#633499"), hex("#8c55c4"),
    hex("#b88be0"), hex("#e4ccf8")
  ]);
  const VORTEX = new Uint32Array([
    hex("#0b0514"), hex("#180c2b"), hex("#2a1647"), hex("#42246a")
  ]);
  const MOON = new Uint32Array([
    hex("#7650a6"), hex("#9e78ce"), hex("#c8a8ee"), hex("#eadcff"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.55;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const cx = 79.5, cy = 79.5, R = 60.5;
  const base = new Uint32Array(S * S);

  for (let y = 16; y < S - 16; y++) {
    for (let x = 16; x < S - 16; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 1.3) continue;
      const idx = y * S + x;
      if (d > R) { base[idx] = x + y > 175 ? OUT_D : OUT_M; continue; }
      const lit = -(dx * 0.54 + dy * 0.72) / R;
      if (d > R - 12.6) {
        const ridge = 1 - Math.abs((d - (R - 6.3)) / 6.3);
        base[idx] = dither(RIM, 0.28 + lit * 0.42 + ridge * 0.24, x, y);
      } else if (d > R - 15.6) {
        base[idx] = lit > 0.15 ? RIM[0] : RIM[4];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const eerie = 0.5 + 0.5 * Math.sin(phase * 2);
    data.set(base);

    // Abyssal counter-clockwise swirling dark vortex
    const bR = R - 15.6;
    const bRi = Math.ceil(bR);
    for (let dy = -bRi; dy <= bRi; dy++) {
      const y = Math.round(cy + dy);
      for (let dx = -bRi; dx <= bRi; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > bR) continue;
        const x = Math.round(cx + dx);
        const ang = Math.atan2(dy, dx) + phase;
        const sw = Math.sin(ang * 3 + d * 0.18);
        const v = d < 12 ? 0.0 : Math.max(0, Math.min(1, 0.42 - sw * 0.48 + (d / bR) * 0.15));
        data[y * S + x] = dither(VORTEX, v, x, y);
      }
    }

    // Pale-lilac sculpted crescent moon with eerie glowing inner edge
    const mcx = cx - 3.5, mcy = cy;
    const outerR = 32.5;
    const cutX = mcx + 13.6, cutY = mcy - 2.8, cutR = 26.5;

    for (let y = 40; y <= 118; y++) {
      for (let x = 40; x <= 118; x++) {
        const dOut = Math.hypot(x - mcx, y - mcy);
        const dCut = Math.hypot(x - cutX, y - cutY);
        if (dOut <= outerR && dCut >= cutR) {
          let v = 0.55;
          if (dCut < cutR + 3.6 + eerie * 1.8) v = 0.96;
          else if (dOut > outerR - 4.8 || x < mcx - 22) v = 0.16;
          else v = 0.58 - (dOut / outerR) * 0.22;
          data[y * S + x] = dither(MOON, v, x, y);
        }
      }
    }

    // Drifting eerie white rim glint gliding along crescent edge
    const gAng = Math.PI * 0.65 + Math.sin(phase) * 0.65;
    const gx = Math.round(cutX + Math.cos(gAng) * (cutR + 1.2));
    const gy = Math.round(cutY + Math.sin(gAng) * (cutR + 1.2));
    if (Math.hypot(gx - mcx, gy - mcy) <= outerR) {
      for (let i = -3; i <= 3; i++) {
        data[gy * S + (gx + i)] = Math.abs(i) <= 1 ? MOON[4] : MOON[3];
        data[(gy + i) * S + gx] = Math.abs(i) <= 1 ? MOON[4] : MOON[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemdark_hi;
},
function(){
const atkup_hi = (() => {
  // 攻撃力上昇　12fps・36コマ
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

  const OUT_D = hex("#1e0d16");
  const OUT_M = hex("#361822");
  const STEEL = new Uint32Array([
    hex("#4d5a76"), hex("#7687a8"), hex("#a2b4d2"), hex("#cbd8ec"), hex("#edf3fc"), hex("#ffffff")
  ]);
  const GOLD = new Uint32Array([
    hex("#6b3b0a"), hex("#a46012"), hex("#d8901e"), hex("#f8be34"), hex("#ffe582"), hex("#ffffff")
  ]);
  const GRIP = new Uint32Array([
    hex("#36140e"), hex("#5a2418"), hex("#843824")
  ]);
  const RED = new Uint32Array([
    hex("#6e0d18"), hex("#a81620"), hex("#dc2424"), hex("#f84e38"),
    hex("#ff8e66"), hex("#ffd4bc"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.5;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // Pre-render diagonal silver sword onto static layer
  const swordCol = new Uint32Array(S * S);
  const swordMask = new Uint8Array(S * S);
  const dirX = 0.7071, dirY = -0.7071;
  const prpX = -0.7071, prpY = -0.7071;
  const ox = 27.5, oy = 132.0;

  function markS(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 14 || ix >= S - 14 || iy < 14 || iy >= S - 14) return;
    swordCol[iy * S + ix] = col;
    swordMask[iy * S + ix] = 1;
  }

  // Blade with recessed fuller & sharp dual bevel
  for (let a = 28; a <= 122; a += 0.4) {
    const hw = a > 94 ? 11.2 * Math.max(0, 1 - (a - 94) / 29.0) : 11.2;
    for (let p = -hw; p <= hw; p += 0.4) {
      const px = ox + dirX * a + prpX * p;
      const py = oy + dirY * a + prpY * p;
      let v = 0.52;
      if (Math.abs(p) < 1.8 && a < 92) v = 0.14;
      else if (p >= 1.8) v = p > hw - 2.4 ? 0.96 : 0.76 - (p / hw) * 0.12;
      else v = 0.28 + (p / hw) * 0.12;
      if (a > 98 && p > -1.0) v = Math.min(1, v + 0.24);
      markS(px, py, dither(STEEL, v, Math.round(px), Math.round(py)));
    }
  }
  // Sculpted golden crossguard
  for (let p = -23; p <= 23; p += 0.4) {
    const bulge = 1 + Math.max(0, 1 - Math.abs(p) / 8) * 0.25;
    for (let a = 22.2; a <= 29.8 * bulge; a += 0.4) {
      if (a > 29.8 && Math.abs(p) > 7) continue;
      const px = ox + dirX * a + prpX * p;
      const py = oy + dirY * a + prpY * p;
      const v = (a - 22.2) / 7.8 * 0.55 + (p > 0 ? 0.30 : 0.08);
      markS(px, py, dither(GOLD, Math.min(1, v), Math.round(px), Math.round(py)));
    }
  }
  // Leather wrapped grip
  for (let a = 3.5; a <= 21.8; a += 0.4) {
    for (let p = -5.4; p <= 5.4; p += 0.4) {
      const px = ox + dirX * a + prpX * p;
      const py = oy + dirY * a + prpY * p;
      const cord = ((a + p * 0.4) % 4.4) < 1.2;
      markS(px, py, cord ? GRIP[0] : (p > 0.5 ? GRIP[2] : GRIP[1]));
    }
  }
  // Golden pommel orb
  for (let dy = -7.5; dy <= 7.5; dy += 0.5) {
    for (let dx = -7.5; dx <= 7.5; dx += 0.5) {
      const d = Math.hypot(dx, dy);
      if (d > 7.4) continue;
      const px = ox + dx, py = oy + dy;
      const v = 0.62 - (dx * 0.5 + dy * 0.55) / 7.4 * 0.44 - d / 16;
      markS(px, py, dither(GOLD, Math.min(1, Math.max(0, v)), Math.round(px), Math.round(py)));
    }
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function drawChevron(cx, cy, glow) {
    for (let dx = -21; dx <= 21; dx++) {
      const topY = Math.round(cy + Math.abs(dx) * 0.84);
      for (let t = 0; t <= 10; t++) {
        const y = topY + t;
        const x = Math.round(cx + dx);
        let v = 0.42 + glow * 0.42 + (t < 3 ? 0.24 : t > 7 ? -0.32 : 0);
        if (dx < 0) v += 0.08;
        const idx = y * S + x;
        colBuf[idx] = dither(RED, Math.min(1, Math.max(0, v)), x, y);
        maskBuf[idx] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.set(swordCol);
    maskBuf.set(swordMask);

    // Twinkling glint at sword tip
    const tipF = Math.pow(Math.max(0, Math.sin(phase - 0.9)), 2.5);
    if (tipF > 0.14) {
      const tx = 113, ty = 46;
      const arm = Math.round(3 + tipF * 10);
      for (let i = -arm; i <= arm; i++) {
        const col = Math.abs(i) <= Math.ceil(arm * 0.5) ? STEEL[5] : STEEL[4];
        colBuf[ty * S + (tx + i)] = col; maskBuf[ty * S + (tx + i)] = 1;
        colBuf[(ty + i) * S + tx] = col; maskBuf[(ty + i) * S + tx] = 1;
      }
      colBuf[(ty - 1) * S + (tx - 1)] = STEEL[5]; maskBuf[(ty - 1) * S + (tx - 1)] = 1;
      colBuf[(ty - 1) * S + (tx + 1)] = STEEL[5]; maskBuf[(ty - 1) * S + (tx + 1)] = 1;
      colBuf[(ty + 1) * S + (tx - 1)] = STEEL[5]; maskBuf[(ty + 1) * S + (tx - 1)] = 1;
      colBuf[(ty + 1) * S + (tx + 1)] = STEEL[5]; maskBuf[(ty + 1) * S + (tx + 1)] = 1;
    }

    // Twin red upward chevron arrows pulsing bottom -> top
    const wBot = Math.max(0, Math.sin(phase));
    const wTop = Math.max(0, Math.sin(phase - 0.95));
    drawChevron(117, 104 - Math.round(wBot * 6.5), wBot);
    drawChevron(117, 72 - Math.round(wTop * 6.5), wTop);

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) {
          data[idx] = colBuf[idx];
        } else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = y > 95 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return atkup_hi;
},
function(){
const defup_hi = (() => {
  // 防御力上昇　12fps・36コマ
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

  const OUT_D = hex("#0f1630");
  const OUT_M = hex("#1b2752");
  const SILVER = new Uint32Array([
    hex("#4d5d7e"), hex("#788ba9"), hex("#a8bad6"), hex("#d4e0f2"), hex("#ffffff")
  ]);
  const BLUE = new Uint32Array([
    hex("#122d74"), hex("#1c48ab"), hex("#2c70dc"), hex("#549cf5"), hex("#8ac4ff")
  ]);
  const CYAN = new Uint32Array([
    hex("#0e5490"), hex("#1c8ad4"), hex("#46c6fa"), hex("#a4eaff"), hex("#ffffff")
  ]);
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
      const dx = x - sx, ad = Math.abs(dx);
      const rim = ad > hw - 7.8 || v < 0.085 || v > 0.90;
      const idx = y * S + x;
      baseMask[idx] = 1;
      if (rim) {
        const edge = 1 - Math.abs((hw - ad - 3.9) / 3.9);
        const lit = dx < 0 ? 0.64 - v * 0.28 : 0.34 - v * 0.25;
        baseCol[idx] = dither(SILVER, lit + Math.max(0, edge) * 0.22, x, y);
      } else {
        const ridge = dx < 0 ? 0.64 - ad / hw * 0.22 : 0.30 - ad / hw * 0.20;
        let col = dither(BLUE, Math.max(0, ridge - v * 0.14), x, y);
        // Sculpted raised silver heraldic cross
        if ((Math.abs(dx) <= 4.0 && v > 0.16 && v < 0.72) || (Math.abs(v - 0.36) < 0.055 && ad < 20)) {
          col = dither(SILVER, dx < 0 || v < 0.36 ? 0.78 : 0.42, x, y);
        }
        baseCol[idx] = col;
      }
    }
  }

  // Tiny perimeter rivets on silver shield rim
  const rivets = [
    [sx - 27, 40], [sx + 27, 40], [sx - 30, 68], [sx + 30, 68], [sx, 31], [sx, 121]
  ];
  for (const [rx, ry] of rivets) {
    const ix = Math.round(rx), iy = Math.round(ry);
    baseCol[iy * S + ix] = SILVER[4];
    baseCol[(iy + 1) * S + (ix + 1)] = SILVER[0];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function drawChevron(cx, cy, glow) {
    for (let dx = -17; dx <= 17; dx++) {
      const top = Math.round(cy + Math.abs(dx) * 0.85);
      for (let t = 0; t <= 10; t++) {
        const y = top + t, x = Math.round(cx + dx);
        let v = 0.46 + glow * 0.42 + (t < 3 ? 0.26 : t > 7 ? -0.32 : 0);
        const idx = y * S + x;
        colBuf[idx] = dither(CYAN, Math.min(1, Math.max(0, v)), x, y);
        maskBuf[idx] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.set(baseCol);
    maskBuf.set(baseMask);

    // Diagonal crisp white sheen sweeping across shield face
    if (t < 24) {
      const sp = -70 + (t / 24) * 145;
      for (let y = topY; y <= topY + shH; y++) {
        const row = y * S;
        for (let x = 20; x <= 96; x++) {
          const idx = row + x;
          if (baseMask[idx] !== 1) continue;
          const d = Math.abs((x - sx) + (y - 79) * 0.7 - sp);
          if (d < 5.5) colBuf[idx] = d < 2.8 ? SILVER[4] : SILVER[3];
        }
      }
    }

    const wBot = Math.max(0, Math.sin(phase));
    const wTop = Math.max(0, Math.sin(phase - 0.9));
    drawChevron(119, 98 - Math.round(wBot * 7.0), wBot);
    drawChevron(119, 68 - Math.round(wTop * 7.0), wTop);

    data.fill(0);
    for (let y = 16; y < S - 16; y++) {
      const row = y * S;
      for (let x = 16; x < S - 16; x++) {
        const idx = row + x;
        if (maskBuf[idx]) {
          data[idx] = colBuf[idx];
        } else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = y > 96 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return defup_hi;
}
]);
