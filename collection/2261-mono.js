window.pixelBatch("2261-mono",[
function(){
const elemfire_mono = (() => {
  // 火属性マーク　12fps・48コマ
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

  const base = new Uint8Array(S * S); // static medallion base: 0=empty, 1=white, 2=black
  const buf = new Uint8Array(S * S);
  const flameMask = new Uint8Array(S * S);
  const flameVal = new Float32Array(S * S);

  const cx = 77.5, cy = 77.5, R = 59.0;
  const rimInfo = new Float32Array(S * S); // angle stored for outer gold rim pixels, -99 otherwise
  rimInfo.fill(-99);

  // Precompute medallion coin relief
  for (let y = 12; y <= S - 13; y++) {
    for (let x = 12; x <= S - 13; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 2.6) continue;
      const idx = y * S + x;
      if (d > R) { base[idx] = 2; continue; }
      const lit = -(dx * 0.55 + dy * 0.72) / R;
      if (d > R - 6.2) {
        // Gold outer beveled edge ring
        rimInfo[idx] = Math.atan2(dy, dx);
        const dens = lit > 0.35 ? 1.2 : (lit < -0.35 ? 10.5 : 5.2 - lit * 4.5);
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else if (d > R - 8.2) {
        base[idx] = 2; // crisp engraved groove
      } else if (d > R - 15.6) {
        // Dark crimson inner sculpted bezel
        const dens = lit > 0.25 ? 7.2 : (lit < -0.25 ? 13.6 : 10.5);
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else if (d > R - 17.6) {
        base[idx] = lit > 0.2 ? 2 : 1;
      } else {
        // Deep recessed dark basin with subtle engraving ring tone
        const rad = d / (R - 17.6);
        const dens = (rad < 0.55 && lit > -0.2) ? 12.2 : 14.0;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  function drawTongue(baseX, baseY, h, bw, sway, ph, boost) {
    const hInt = Math.ceil(h);
    for (let j = 0; j <= hInt; j++) {
      const v = j / h;
      const y = Math.round(baseY - j);
      if (y < 18 || y >= S - 18) continue;
      const xOff = Math.sin(v * 4.5 - ph * 2) * sway * v;
      const hw = bw * Math.sin(Math.pow(1 - v, 0.72) * Math.PI * 0.52) * (v < 0.2 ? 0.8 + v : 1);
      if (hw < 0.8) continue;
      const xs = Math.ceil(baseX + xOff - hw);
      const xe = Math.floor(baseX + xOff + hw);
      const row = y * S;
      for (let x = xs; x <= xe; x++) {
        if (x < 18 || x >= S - 18) continue;
        const d = Math.abs(x - (baseX + xOff)) / Math.max(1, hw);
        const heat = (1 - d * 0.85) * (1 - v * 0.65) + boost;
        const idx = row + x;
        if (!flameMask[idx] || heat > flameVal[idx]) {
          flameMask[idx] = 1;
          flameVal[idx] = heat;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.set(base);
    flameMask.fill(0);
    flameVal.fill(0);

    // Traveling white glint along gold outer rim
    const glintAng = t < 30 ? -Math.PI * 0.75 + (t / 30) * TAU : -99;
    if (glintAng > -50) {
      for (let y = 14; y <= S - 15; y++) {
        const row = y * S;
        for (let x = 14; x <= S - 15; x++) {
          const idx = row + x;
          const ang = rimInfo[idx];
          if (ang < -50) continue;
          let da = Math.abs(ang - glintAng);
          if (da > Math.PI) da = TAU - da;
          if (da < 0.42) buf[idx] = 1;
        }
      }
    }

    // Rounded flame bulb
    for (let dy = -14; dy <= 23; dy++) {
      const py = Math.round(cy + 14 + dy);
      if (py < 20 || py >= S - 20) continue;
      for (let dx = -27; dx <= 27; dx++) {
        const d = Math.hypot(dx / 25.5, dy / 21.0);
        if (d > 1.0) continue;
        const px = Math.round(cx + dx);
        const idx = py * S + px;
        flameMask[idx] = 1;
        flameVal[idx] = 1.0 - d * 0.9;
      }
    }

    const swayL = -5.0 + Math.sin(phase * 2 + 0.6) * 3.2;
    const swayR = 5.0 + Math.cos(phase * 2 + 0.2) * 3.2;
    const swayM = Math.sin(phase * 2) * 4.4;
    drawTongue(cx - 16.0, cy + 12, 43 + Math.sin(phase * 2) * 4.5, 12.0, swayL, phase + 0.4, 0.0);
    drawTongue(cx + 16.0, cy + 12, 41 + Math.cos(phase * 2) * 4.5, 12.0, swayR, phase + 1.2, 0.0);
    drawTongue(cx,        cy + 14, 59 + Math.sin(phase * 2 + 0.5) * 5.0, 16.0, swayM, phase, 0.16);

    // Extra inner bright core drop
    for (let dy = -7; dy <= 9; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 7.2, dy / 9.4);
        if (d < 1.0) {
          const idx = Math.round(cy + 16 + dy) * S + Math.round(cx + dx);
          flameMask[idx] = 1;
          flameVal[idx] = Math.max(flameVal[idx], 1.1 - d * 0.2);
        }
      }
    }

    // Ink halo around flame emblem + crisp 1bit shaded flame body
    for (let y = 18; y < S - 18; y++) {
      const row = y * S;
      for (let x = 18; x < S - 18; x++) {
        const idx = row + x;
        if (flameMask[idx]) {
          const h = flameVal[idx];
          if (h > 0.46) buf[idx] = 1;
          else if (h > 0.24) buf[idx] = bayer[y & 3][x & 3] < (0.46 - h) * 18 ? 2 : 1;
          else buf[idx] = bayer[y & 3][x & 3] < 7.8 ? 2 : 1;
        } else if (
          flameMask[idx - 1] || flameMask[idx + 1] || flameMask[idx - S] || flameMask[idx + S] ||
          flameMask[idx - 2] || flameMask[idx + 2] || flameMask[idx - S * 2] || flameMask[idx + S * 2]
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
return elemfire_mono;
},
function(){
const elemwater_mono = (() => {
  // 水属性マーク　12fps・48コマ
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
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);

  for (let y = 12; y <= S - 13; y++) {
    for (let x = 12; x <= S - 13; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 2.6) continue;
      const idx = y * S + x;
      if (d > R) { base[idx] = 2; continue; }
      const lit = -(dx * 0.55 + dy * 0.72) / R;
      if (d > R - 12.0) {
        const dens = (d > R - 4.5 && lit > 0.32) ? 1.2 : (lit > 0.12 ? 4.8 : (lit < -0.35 ? 12.6 : 8.5));
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else if (d > R - 15.0) {
        base[idx] = lit > 0.2 ? 2 : 1;
      } else {
        const dens = (d / (R - 15.0) < 0.65 && dy < 9) ? 11.4 : 13.8;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(base);

    // 1. Expanding ripple ellipse at bottom of inner basin
    if (t >= 18 && t < 44) {
      const ru = (t - 18) / 26;
      const rx = 11.5 + ru * 26.5;
      const ry = 4.6 + ru * 8.8;
      const rcy = cy + 28.0;
      const steps = 160;
      for (let i = 0; i < steps; i++) {
        const ang = (i / steps) * TAU;
        const px = Math.round(cx + Math.cos(ang) * rx);
        const py = Math.round(rcy + Math.sin(ang) * ry);
        if (Math.hypot(px - cx, py - cy) < R - 16.0) {
          buf[py * S + px] = 1;
          buf[(py + 1) * S + px] = ru < 0.55 ? 1 : (bayer[(py + 1) & 3][px & 3] < 6 ? 2 : 1);
          if (Math.sin(ang) > 0 && Math.hypot(px - cx, py + 2 - cy) < R - 16.0) {
            buf[(py + 2) * S + px] = 2;
          }
        }
      }
    }

    // 2. Plump glossy sculpted teardrop with bottom-to-top sliding white sheen
    const sheenY = t < 28 ? 32 - (t / 28) * 64 : -999;
    const dropShift = t >= 14 && t < 26 ? Math.sin(((t - 14) / 12) * Math.PI) * -2.8 : 0;
    const dy0 = cy + 2 + dropShift;
    const topY = Math.round(dy0 - 34);
    const botY = Math.round(dy0 + 30);

    for (let y = topY; y <= botY; y++) {
      const ny = (y - (dy0 - 34)) / 62.0;
      if (ny < 0 || ny > 1.04) continue;
      const hw = ny < 0.68
        ? 27.5 * Math.pow(ny / 0.68, 0.88)
        : 27.5 * Math.sqrt(Math.max(0, 1 - Math.pow((ny - 0.68) / 0.36, 2)));
      if (hw < 0.6) continue;
      const row = y * S;
      for (let x = Math.ceil(cx - hw - 2.6); x <= Math.floor(cx + hw + 2.6); x++) {
        const dx = x - cx;
        const ad = Math.abs(dx);
        if (ad > hw + 2.4) continue;
        const idx = row + x;
        if (ad > hw) {
          buf[idx] = 2; // crisp black contour separating drop from recessed basin
          continue;
        }
        const nx = dx / Math.max(1, hw);
        const lit = -(nx * 0.52 + (ny - 0.55) * 0.65);
        let col;
        // Static glossy left highlight crescent
        if (nx > -0.70 && nx < -0.22 && ny > 0.40 && ny < 0.78) {
          col = 1;
        } else if (Math.abs((y - cy) - sheenY) < 4.5 && nx < 0.58) {
          col = 1; // sliding bottom-to-top gloss band
        } else if (ny > 0.65 && nx > -0.6 && nx < 0.4 && Math.abs(Math.hypot(nx, ny - 0.68) - 0.72) < 0.14) {
          col = bayer[y & 3][x & 3] < 2.5 ? 2 : 1; // caustic bottom rim light
        } else {
          const dens = lit < -0.32 ? 9.8 : (lit > 0.2 ? 2.8 : 5.6 - lit * 4.5);
          col = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
        buf[idx] = col;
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
return elemwater_mono;
},
function(){
const elemice_mono = (() => {
  // 氷属性マーク　12fps・48コマ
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

  function hexDist(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax, ax * 0.5 + ay * 0.866025);
  }

  const cx = 77.5, cy = 77.5, outerH = 52.5;
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const flake = new Uint8Array(S * S);

  for (let y = 12; y <= S - 13; y++) {
    for (let x = 12; x <= S - 13; x++) {
      const dx = x - cx, dy = y - cy;
      const hd = hexDist(dx, dy);
      if (hd > outerH + 2.6) continue;
      const idx = y * S + x;
      if (hd > outerH) { base[idx] = 2; continue; }
      const lit = -(dx * 0.52 + dy * 0.72) / outerH;
      if (hd > outerH - 10.2) {
        const dens = (hd > outerH - 3.6 && lit > 0.25) ? 0.8 : (lit > 0.15 ? 3.2 : (lit < -0.3 ? 11.2 : 6.4));
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else if (hd > outerH - 13.0) {
        base[idx] = lit > 0.2 ? 2 : 1;
      } else {
        const dens = (hd < outerH * 0.52 && lit > -0.2) ? 11.5 : 13.6;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  function drawLine(x0, y0, x1, y1, r, val) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(d * 1.6));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          const ix = Math.round(x + dx), iy = Math.round(y + dy);
          if (ix >= 20 && ix < S - 20 && iy >= 20 && iy < S - 20) {
            const idx = iy * S + ix;
            if (val > flake[idx]) flake[idx] = val;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.set(base);
    flake.fill(0);

    const tilt = Math.sin(phase) * 0.09;
    const activeTip = (t / N) * 6;

    // Central crisp hexagonal hub
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const hd = hexDist(dx, dy);
        if (hd <= 6.2) flake[Math.round(cy + dy) * S + Math.round(cx + dx)] = 2;
        else if (hd <= 8.4) flake[Math.round(cy + dy) * S + Math.round(cx + dx)] = 1;
      }
    }

    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 6 + tilt;
      let diff = Math.abs(k - activeTip);
      if (diff > 3) diff = 6 - diff;
      const litTip = diff < 0.78;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tipX = cx + ca * 31.5;
      const tipY = cy + sa * 31.5;

      drawLine(cx, cy, tipX, tipY, 3.0, 1); // edge ink rim placeholder
      drawLine(cx, cy, tipX, tipY, 1.8, 2); // pure white arm

      const bx = cx + ca * 18.0;
      const by = cy + sa * 18.0;
      for (const sgn of [-1, 1]) {
        const ba = a + sgn * 0.85;
        const ex = bx + Math.cos(ba) * 10.2;
        const ey = by + Math.sin(ba) * 10.2;
        drawLine(bx, by, ex, ey, 2.2, 1);
        drawLine(bx, by, ex, ey, 1.25, 2);
      }

      // Clockwise sparkling tip star
      if (litTip) {
        const tx = Math.round(tipX), ty = Math.round(tipY);
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -6; dx <= 6; dx++) {
            const ad = Math.abs(dx) + Math.abs(dy);
            if (ad <= 3 || (dx === 0 && Math.abs(dy) <= 6) || (dy === 0 && Math.abs(dx) <= 6)) {
              const idx = (ty + dy) * S + (tx + dx);
              flake[idx] = 2;
            }
          }
        }
      }
    }

    // Apply black ink halo around white crystal
    for (let y = 18; y < S - 18; y++) {
      const row = y * S;
      for (let x = 18; x < S - 18; x++) {
        const idx = row + x;
        if (flake[idx] === 2) buf[idx] = 1;
        else if (flake[idx] === 1) buf[idx] = 2;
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
return elemice_mono;
},
function(){
const elemthunder_mono = (() => {
  // 雷属性マーク　12fps・48コマ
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
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const boltMask = new Uint8Array(S * S);

  const BOLT = [
    [85.0, 39.0],
    [57.5, 78.0],
    [76.0, 78.0],
    [64.5, 115.0],
    [99.0, 69.0],
    [78.5, 69.0],
  ];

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

  for (let y = 12; y <= S - 13; y++) {
    for (let x = 12; x <= S - 13; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 2.6) continue;
      const idx = y * S + x;
      if (d > R) { base[idx] = 2; continue; }
      const lit = -(dx * 0.55 + dy * 0.72) / R;
      if (d > R - 6.2) {
        const dens = lit > 0.25 ? 1.5 : (lit < -0.35 ? 9.8 : 4.8);
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else if (d > R - 8.2) {
        base[idx] = 2;
      } else if (d > R - 14.5) {
        const dens = lit > 0.2 ? 8.2 : (lit < -0.3 ? 13.8 : 11.2);
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else {
        base[idx] = bayer[y & 3][x & 3] < 14.0 ? 2 : 1;
      }
      if (insidePoly(x, y, BOLT)) boltMask[idx] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const isFlash = (t >= 4 && t < 11) || (t >= 15 && t < 22);
    buf.set(base);

    // Lighten basin slightly during lightning flash
    if (isFlash) {
      for (let y = 26; y <= S - 27; y++) {
        for (let x = 26; x <= S - 27; x++) {
          if (Math.hypot(x - cx, y - cy) < R - 14.5) {
            buf[y * S + x] = bayer[y & 3][x & 3] < 11.5 ? 2 : 1;
          }
        }
      }
    }

    // Crisp dark ink border + faceted zigzag bolt
    for (let y = 34; y <= 120; y++) {
      const row = y * S;
      for (let x = 52; x <= 104; x++) {
        const idx = row + x;
        if (boltMask[idx]) {
          const inner = boltMask[idx - 2] && boltMask[idx + 2] && boltMask[idx - S * 2] && boltMask[idx + S * 2];
          if (isFlash) {
            buf[idx] = inner ? 1 : (bayer[y & 3][x & 3] < 1.5 ? 2 : 1);
          } else if (x > 82 || y > 89) {
            buf[idx] = bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
          } else {
            buf[idx] = inner ? 1 : (bayer[y & 3][x & 3] < 1.8 ? 2 : 1);
          }
        } else if (
          boltMask[idx - 1] || boltMask[idx + 1] || boltMask[idx - S] || boltMask[idx + S] ||
          boltMask[idx - 2] || boltMask[idx + 2] || boltMask[idx - S * 2] || boltMask[idx + S * 2]
        ) {
          buf[idx] = 2;
        }
      }
    }

    // Two electric sparks crackling around the outer gold rim
    for (let k = 0; k < 2; k++) {
      const ang = (t / N) * TAU + k * Math.PI - 0.6;
      for (let j = -2; j <= 2; j++) {
        const a = ang + j * 0.08;
        const rr = R - 2.6 + (j & 1 ? 1.8 : -1.8);
        const sx = Math.round(cx + Math.cos(a) * rr);
        const sy = Math.round(cy + Math.sin(a) * rr);
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const ad = Math.abs(ox) + Math.abs(oy);
            if (ad <= 1) buf[(sy + oy) * S + (sx + ox)] = 1;
            else if (ad <= 2) buf[(sy + oy) * S + (sx + ox)] = 2;
          }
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
return elemthunder_mono;
},
function(){
const elemwind_mono = (() => {
  // 風属性マーク　12fps・48コマ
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
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const swirl = new Uint8Array(S * S);

  for (let y = 12; y <= S - 13; y++) {
    for (let x = 12; x <= S - 13; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 2.6) continue;
      const idx = y * S + x;
      if (d > R) { base[idx] = 2; continue; }
      const lit = -(dx * 0.55 + dy * 0.72) / R;
      if (d > R - 12.0) {
        const dens = (d > R - 4.5 && lit > 0.3) ? 1.2 : (lit > 0.1 ? 4.4 : (lit < -0.3 ? 12.2 : 8.0));
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else if (d > R - 15.0) {
        base[idx] = lit > 0.2 ? 2 : 1;
      } else {
        const dens = (d < R * 0.48 && lit > -0.25) ? 11.4 : 13.6;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  function drawSwirlArm(baseAng, phase) {
    const steps = 110;
    const flow = 0.5 + 0.5 * Math.sin(phase);
    const head = (phase / TAU + 0.2) % 1;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const spiralR = 6.0 + Math.pow(u, 0.85) * 29.0;
      const ang = baseAng + u * 1.95 + phase * 0.25 - flow * 0.25;
      let px = cx + Math.cos(ang) * spiralR;
      let py = cy + Math.sin(ang) * spiralR;
      if (u > 0.72) {
        const cu = (u - 0.72) / 0.28;
        const curlA = ang + cu * 2.4 * (0.85 + 0.25 * flow);
        const curlR = 6.8 * (1 - cu * 0.45);
        px += Math.cos(curlA) * curlR - Math.cos(ang) * 6.8;
        py += Math.sin(curlA) * curlR - Math.sin(ang) * 6.8;
      }
      const thick = 1.6 + 3.4 * Math.sin(u * Math.PI * 0.92);
      const ri = Math.ceil(thick + 1.8);
      const lit = Math.abs(u - head) < 0.22;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick + 1.6) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (Math.hypot(ix - cx, iy - cy) > 41.5) continue;
          const idx = iy * S + ix;
          const val = d > thick ? 1 : (lit || d < thick * 0.62 || u > 0.65 ? 3 : 2);
          if (val > swirl[idx]) swirl[idx] = val;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.set(base);
    swirl.fill(0);

    for (let k = 0; k < 3; k++) {
      drawSwirlArm((k * TAU) / 3 - 0.5, phase + k * 0.4);
    }

    // Vortex center dot
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        const idx = Math.round(cy + dy) * S + Math.round(cx + dx);
        if (d <= 4.0) swirl[idx] = 3;
        else if (d <= 5.2 && swirl[idx] === 0) swirl[idx] = 1;
      }
    }

    for (let y = 30; y < S - 30; y++) {
      const row = y * S;
      for (let x = 30; x < S - 30; x++) {
        const idx = row + x;
        const v = swirl[idx];
        if (v === 3) buf[idx] = 1;
        else if (v === 2) buf[idx] = bayer[y & 3][x & 3] < 4.0 ? 2 : 1;
        else if (v === 1) buf[idx] = 2;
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
return elemwind_mono;
},
function(){
const elemearth_mono = (() => {
  // 土属性マーク　12fps・48コマ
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

  function roundBoxDist(dx, dy, halfW, halfH, rad) {
    const qx = Math.abs(dx) - (halfW - rad);
    const qy = Math.abs(dy) - (halfH - rad);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
  }

  const cx = 77.5, cy = 77.5;
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);

  for (let y = 14; y <= S - 15; y++) {
    for (let x = 14; x <= S - 15; x++) {
      const dx = x - cx, dy = y - cy;
      const d = roundBoxDist(dx, dy, 57.5, 57.5, 19.5);
      if (d > 2.6) continue;
      const idx = y * S + x;
      if (d > 0) { base[idx] = 2; continue; }
      const lit = -(dx * 0.55 + dy * 0.72) / 57.5;
      if (d > -12.0) {
        const dens = (d > -4.6 && lit > 0.25) ? 1.5 : (lit > 0.12 ? 5.2 : (lit < -0.3 ? 12.6 : 8.8));
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else if (d > -15.0) {
        base[idx] = lit > 0.2 ? 2 : 1;
      } else {
        const dens = dy < -5 ? 11.4 : 13.6;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  function drawMountain(peakX, peakY, baseY, halfBase, ridgeBias, glintStrength) {
    for (let y = Math.floor(peakY); y <= baseY; y++) {
      if (y < 30 || y > 117) continue;
      const u = (y - peakY) / Math.max(1, baseY - peakY);
      const xL = peakX - halfBase * u;
      const xR = peakX + halfBase * u;
      const ridgeX = peakX + ridgeBias * u * halfBase;
      const row = y * S;
      for (let x = Math.ceil(xL); x <= Math.floor(xR); x++) {
        if (x < 30 || x > 125) continue;
        const idx = row + x;
        if (x <= Math.ceil(xL) + 1 || x >= Math.floor(xR) - 1 || y === baseY) {
          buf[idx] = 2;
          continue;
        }
        if (x < ridgeX) {
          // Sunlit rocky left face: crisp white summit ridge & light woodcut hatching
          if (y - peakY < 10 && glintStrength > 0.4) buf[idx] = 1;
          else if (u < 0.25 || x - xL < 5.0) buf[idx] = 1;
          else buf[idx] = bayer[y & 3][x & 3] < 2.2 ? 2 : 1;
        } else if (x < ridgeX + 2) {
          buf[idx] = 2; // crisp center ridge ink line
        } else {
          // Shaded craggy right slope with woodcut hatch texture
          const hatch = ((x + y) % 5 === 0) ? 2.5 : 0;
          const dens = (x - ridgeX < 5.0 && u < 0.45) ? 7.8 : 11.4 + hatch;
          buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.set(base);

    const lift = Math.max(0, Math.sin(phase - 0.3)) * 5.6;
    const glint = Math.pow(Math.max(0, Math.sin(phase - 0.3)), 2);

    drawMountain(54.0, 65.0, 113, 24.5, 0.08, 0.0);
    drawMountain(101.0, 67.5, 113, 23.0, 0.12, 0.0);
    drawMountain(77.5, 47.0 - lift, 115, 33.5, 0.10, glint);

    // Summit sparkle cross when rising highest
    if (glint > 0.5) {
      const gx = 77, gy = Math.round(46 - lift);
      for (let i = -6; i <= 6; i++) {
        buf[gy * S + gx + i] = 1;
        buf[(gy + i) * S + gx] = 1;
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) buf[(gy + dy) * S + gx + dx] = 1;
        }
      }
    }

    // Crisp floor bevel bar
    for (let x = 35; x <= 120; x++) {
      buf[115 * S + x] = 2;
      buf[116 * S + x] = 2;
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemearth_mono;
},
function(){
const elemlight_mono = (() => {
  // 光属性マーク　12fps・48コマ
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
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const starMask = new Uint8Array(S * S);

  for (let y = 12; y <= S - 13; y++) {
    for (let x = 12; x <= S - 13; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 2.6) continue;
      const idx = y * S + x;
      if (d > R) { base[idx] = 2; continue; }
      const lit = -(dx * 0.55 + dy * 0.72) / R;
      if (d > R - 12.0) {
        const dens = (d > R - 4.5 && lit > 0.3) ? 0.8 : (lit > 0.1 ? 3.5 : (lit < -0.35 ? 11.4 : 6.8));
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else if (d > R - 15.0) {
        base[idx] = lit > 0.2 ? 2 : 1;
      } else {
        const dens = d < R * 0.5 ? 11.8 : 13.8;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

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
    buf.set(base);
    starMask.fill(0);

    const sway = Math.sin(phase * 2);
    const longR = 34.5 + sway * 4.2;
    const shortR = 26.5 - sway * 4.2;
    const innerR = 14.5;

    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 8;
      const r = (k % 2 === 1) ? innerR : ((k % 4 === 0) ? longR : shortR);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }

    for (let y = 34; y <= 122; y++) {
      const row = y * S;
      for (let x = 34; x <= 122; x++) {
        if (insidePoly(x, y, pts)) starMask[row + x] = 1;
      }
    }

    for (let y = 32; y <= 124; y++) {
      const row = y * S;
      for (let x = 32; x <= 124; x++) {
        const idx = row + x;
        if (starMask[idx]) {
          const d = Math.hypot(x - cx, y - cy);
          if (d < 13.0) buf[idx] = 1;
          else if (d > 26.5) buf[idx] = bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
          else buf[idx] = bayer[y & 3][x & 3] < 1.2 ? 2 : 1;
        } else if (
          starMask[idx - 1] || starMask[idx + 1] || starMask[idx - S] || starMask[idx + S] ||
          starMask[idx - 2] || starMask[idx + 2] || starMask[idx - S * 2] || starMask[idx + S * 2]
        ) {
          buf[idx] = 2;
        }
      }
    }

    // Pulsing central sunlit orb with crisp bevel ring
    const orbR = 12.5 + 1.8 * Math.sin(phase * 2 + 0.4);
    const ri = Math.ceil(orbR + 2.2);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > orbR + 1.8) continue;
        const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
        const idx = iy * S + ix;
        if (d > orbR) buf[idx] = 2;
        else if (d < orbR * 0.72 || (dx < 0 && dy < 0)) buf[idx] = 1;
        else buf[idx] = bayer[iy & 3][ix & 3] < 3.0 ? 2 : 1;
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
return elemlight_mono;
},
function(){
const elemdark_mono = (() => {
  // 闇属性マーク　12fps・48コマ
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
  const rimBuf = new Uint8Array(S * S);
  const basinDist = new Float32Array(S * S);
  const basinAng = new Float32Array(S * S);
  const buf = new Uint8Array(S * S);

  for (let y = 12; y <= S - 13; y++) {
    for (let x = 12; x <= S - 13; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 2.6) continue;
      const idx = y * S + x;
      if (d > R) { rimBuf[idx] = 2; continue; }
      const lit = -(dx * 0.55 + dy * 0.72) / R;
      if (d > R - 12.0) {
        const dens = (d > R - 4.5 && lit > 0.3) ? 1.5 : (lit > 0.1 ? 5.2 : (lit < -0.35 ? 12.8 : 9.0));
        rimBuf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else if (d > R - 15.0) {
        rimBuf[idx] = lit > 0.2 ? 2 : 1;
      } else {
        basinDist[idx] = d;
        basinAng[idx] = Math.atan2(dy, dx);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const eeriePulse = 0.5 + 0.5 * Math.sin(phase * 2);
    buf.set(rimBuf);

    // 1. Counter-clockwise swirling dark vortex spiral engraved inside recessed basin
    for (let y = 30; y <= S - 31; y++) {
      const row = y * S;
      for (let x = 30; x <= S - 31; x++) {
        const idx = row + x;
        const d = basinDist[idx];
        if (!d && !(x === 77 && y === 77)) continue;
        if (d < 12.0) { buf[idx] = 2; continue; }
        const sw = Math.sin((basinAng[idx] + phase) * 3 + d * 0.18);
        const dens = sw > 0.25 ? 15.8 : (sw > -0.35 ? 12.8 : 9.2);
        buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 2. Luminous pale-lilac crescent moon with eerily bright white inner edge
    const mcx = cx - 3.5;
    const mcy = cy;
    const outerR = 32.0;
    const cutX = mcx + 13.5;
    const cutY = mcy - 2.8;
    const cutR = 25.8;

    for (let y = 38; y <= 118; y++) {
      const row = y * S;
      for (let x = 38; x <= 118; x++) {
        const dOut = Math.hypot(x - mcx, y - mcy);
        const dCut = Math.hypot(x - cutX, y - cutY);
        const idx = row + x;
        if (dOut <= outerR && dCut >= cutR) {
          if (dCut < cutR + 3.5 + eeriePulse * 1.8) buf[idx] = 1;
          else if (dOut > outerR - 4.8 || x < mcx - 21.5) buf[idx] = bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
          else buf[idx] = bayer[y & 3][x & 3] < 1.8 ? 2 : 1;
        } else if (dOut <= outerR + 2.0 && dCut >= cutR - 2.0) {
          buf[idx] = 2; // crisp outline separating moon from vortex
        }
      }
    }

    // Gliding eerie rim sparkle
    const glintAng = Math.PI * 0.65 + Math.sin(phase) * 0.65;
    const gx = Math.round(cutX + Math.cos(glintAng) * (cutR + 1.2));
    const gy = Math.round(cutY + Math.sin(glintAng) * (cutR + 1.2));
    if (Math.hypot(gx - mcx, gy - mcy) <= outerR) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 3) buf[(gy + dy) * S + (gx + dx)] = 1;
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
return elemdark_mono;
},
function(){
const atkup_mono = (() => {
  // 攻撃力上昇　12fps・36コマ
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

  // Precompute static straight sword on base buffer
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  const dirX = 0.7071, dirY = -0.7071;
  const prpX = -0.7071, prpY = -0.7071;
  const ox = 27.0, oy = 128.0;

  function setBase(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix >= 8 && ix < S - 8 && iy >= 8 && iy < S - 8) {
      base[iy * S + ix] = col;
    }
  }

  // Silver blade & fuller groove
  for (let a = 28; a <= 118; a += 0.5) {
    const hw = a > 91 ? 11.2 * Math.max(0, 1 - (a - 91) / 28.0) : 11.2;
    for (let p = -hw; p <= hw; p += 0.5) {
      const px = ox + dirX * a + prpX * p;
      const py = oy + dirY * a + prpY * p;
      const ix = Math.round(px), iy = Math.round(py);
      let col;
      if (Math.abs(p) < 1.6 && a < 89) col = 2; // dark fuller center groove
      else if (p > 1.6) col = (p > hw - 3.0) ? 1 : (bayer[iy & 3][ix & 3] < 2.2 ? 2 : 1);
      else if (p < -2.2) col = bayer[iy & 3][ix & 3] < 9.8 ? 2 : 1;
      else col = bayer[iy & 3][ix & 3] < 5.0 ? 2 : 1;
      if (a > 96 && p > -1.0) col = 1;
      setBase(px, py, col);
    }
  }
  // Golden crossguard
  for (let p = -22.5; p <= 22.5; p += 0.5) {
    for (let a = 22.0; a <= 29.5; a += 0.5) {
      const ix = Math.round(ox + dirX * a + prpX * p);
      const iy = Math.round(oy + dirY * a + prpY * p);
      const dens = a > 27.0 ? 1.5 : (p < -11 || a < 24.5 ? 10.5 : 5.5);
      setBase(ix, iy, bayer[iy & 3][ix & 3] < dens ? 2 : 1);
    }
  }
  // Wrapped leather grip
  for (let a = 3.5; a <= 21.0; a += 0.5) {
    for (let p = -5.5; p <= 5.5; p += 0.5) {
      const ix = Math.round(ox + dirX * a + prpX * p);
      const iy = Math.round(oy + dirY * a + prpY * p);
      const band = Math.floor(a / 4.2) % 2 === 0;
      setBase(ix, iy, (band && p > 0) ? (bayer[iy & 3][ix & 3] < 5 ? 2 : 1) : (bayer[iy & 3][ix & 3] < 12.2 ? 2 : 1));
    }
  }
  // Pommel
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      if (Math.hypot(dx, dy) <= 7.2) {
        const ix = Math.round(ox + dx), iy = Math.round(oy + dy);
        const dens = dx + dy < -2 ? 1.2 : (dx + dy > 2 ? 10.5 : 5.5);
        setBase(ix, iy, bayer[iy & 3][ix & 3] < dens ? 2 : 1);
      }
    }
  }
  // Crisp 2.4px black ink border around sword
  const snap = new Uint8Array(base);
  for (let y = 5; y < S - 5; y++) {
    const row = y * S;
    for (let x = 5; x < S - 5; x++) {
      const idx = row + x;
      if (snap[idx]) continue;
      if (snap[idx - 1] || snap[idx + 1] || snap[idx - S] || snap[idx + S] ||
          snap[idx - 2] || snap[idx + 2] || snap[idx - S * 2] || snap[idx + S * 2] ||
          snap[idx - S - 1] || snap[idx - S + 1] || snap[idx + S - 1] || snap[idx + S + 1]) {
        base[idx] = 2;
      }
    }
  }

  function drawChevron(cx, cy, glow) {
    mask.fill(0);
    for (let dx = -21; dx <= 21; dx++) {
      const topY = Math.round(cy + Math.abs(dx) * 0.84);
      for (let t = 0; t <= 10; t++) {
        const px = Math.round(cx + dx), py = topY + t;
        if (px >= 6 && px < S - 6 && py >= 6 && py < S - 6) {
          mask[py * S + px] = t < 2 ? 3 : (t > 8 ? 2 : 1); // 3=top edge bright, 2=lower shade, 1=mid
        }
      }
    }
    const densMid = glow > 0.65 ? 1.2 : (glow > 0.25 ? 4.2 : 8.2);
    for (let y = 6; y < S - 6; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const idx = row + x;
        const m = mask[idx];
        if (m) {
          if (m === 3) buf[idx] = glow > 0.25 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1);
          else if (m === 2) buf[idx] = bayer[y & 3][x & 3] < 12.2 ? 2 : 1;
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
    buf.set(base);

    // Twinkling glint at sword tip
    const tipFlash = Math.pow(Math.max(0, Math.sin(phase - 0.9)), 2.5);
    if (tipFlash > 0.15) {
      const tx = 110, ty = 44;
      const arm = Math.round(3 + tipFlash * 9.5);
      for (let i = -arm; i <= arm; i++) {
        for (let w = -1; w <= 1; w++) {
          if (Math.abs(i) < arm * 0.6 || w === 0) {
            buf[(ty + w) * S + (tx + i)] = 1;
            buf[(ty + i) * S + (tx + w)] = 1;
          }
        }
        buf[(ty - 2) * S + (tx + i)] = buf[(ty - 2) * S + (tx + i)] || 2;
        buf[(ty + 2) * S + (tx + i)] = buf[(ty + 2) * S + (tx + i)] || 2;
        buf[(ty + i) * S + (tx - 2)] = buf[(ty + i) * S + (tx - 2)] || 2;
        buf[(ty + i) * S + (tx + 2)] = buf[(ty + i) * S + (tx + 2)] || 2;
      }
    }

    // Double upward chevrons beside sword
    const wBot = Math.max(0, Math.sin(phase));
    const wTop = Math.max(0, Math.sin(phase - 0.95));
    drawChevron(114, 100 - Math.round(wBot * 6.0), wBot);
    drawChevron(114, 71 - Math.round(wTop * 6.0), wTop);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return atkup_mono;
},
function(){
const defup_mono = (() => {
  // 防御力上昇　12fps・36コマ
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
      const ad = Math.abs(dx);
      const idx = row + x;
      solidShield[idx] = 1;
      const rim = ad > hw - 7.5 || v < 0.085 || v > 0.90;
      if (rim) {
        const dens = (dx < 0 && v < 0.65) ? 1.8 : (dx > hw * 0.3 || v > 0.65 ? 9.5 : 5.0);
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else {
        // Heraldic cross inside split shield face
        const inCross = (ad <= 3.8 && v > 0.16 && v < 0.72) || (Math.abs(v - 0.36) < 0.055 && ad < 19.5);
        if (inCross) {
          const dens = (dx < 0 && v < 0.36) ? 0.5 : (dx < 0 ? 1.8 : 4.5);
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else if (dx < 0) {
          base[idx] = bayer[y & 3][x & 3] < (dx > -6 ? 5.2 : 8.2) ? 2 : 1;
        } else {
          base[idx] = bayer[y & 3][x & 3] < 12.2 ? 2 : 1;
        }
      }
      // Subtle engraved seam separating rim from shield body
      if (Math.abs(ad - (hw - 7.5)) < 1.2 && v >= 0.085 && v <= 0.90) base[idx] = 2;
    }
  }
  // Crisp outer 2.6px ink outline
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
    const densMid = glow > 0.5 ? 1.5 : 5.2;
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
    buf.set(base);

    // Sweeping diagonal white sheen across shield face
    const sheenPos = t < 24 ? -68 + (t / 24) * 142 : -999;
    if (sheenPos > -200) {
      for (let y = topY; y <= topY + shH; y++) {
        const row = y * S;
        for (let x = 18; x <= 96; x++) {
          const idx = row + x;
          if (!solidShield[idx]) continue;
          if (Math.abs((x - sx + (y - 78) * 0.7) - sheenPos) < 5.0) buf[idx] = 1;
        }
      }
    }

    // Cyan upward double chevrons
    const wBot = Math.max(0, Math.sin(phase));
    const wTop = Math.max(0, Math.sin(phase - 0.9));
    drawChevron(114, 96 - Math.round(wBot * 6.8), wBot);
    drawChevron(114, 66 - Math.round(wTop * 6.8), wTop);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return defup_mono;
}
]);
