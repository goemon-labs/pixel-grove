window.pixelBatch("2261-16bit",[
function(){
const elemfire_16bit = (() => {
  // 火属性マーク　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 12, 16],      // 1: K deep garnet outline
    // Gold outer rim & bevel
    [136, 78, 16],     // 2: gold rim shadow
    [206, 138, 28],    // 3: antique gold
    [252, 206, 62],    // 4: bright gold bevel
    [255, 248, 186],   // 5: gold specular sweep
    // Dark red crest ring & recess
    [82, 16, 22],      // 6: recessed dark red base
    [128, 24, 28],     // 7: dark crimson frame
    [172, 34, 30],     // 8: crimson mid sheen
    // Three-pronged flame emblem
    [214, 58, 22],     // 9: outer fiery red-orange
    [248, 122, 26],    // 10: bright orange flame
    [255, 202, 46],    // 11: golden yellow flame
    [255, 248, 168],   // 12: white-gold flame core
    [255, 255, 246],   // 13: pure white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function drawFlameTongue(baseX, baseY, h, bw, sway, ph, boost) {
    for (let j = 0; j <= h; j++) {
      const v = j / h;
      const y = Math.round(baseY - j);
      const xOff = Math.sin(v * 4.5 - ph * 2) * sway * v;
      const hw = bw * Math.sin(Math.pow(1 - v, 0.72) * Math.PI * 0.52) * (v < 0.2 ? 0.8 + v : 1);
      if (hw < 0.4) continue;
      for (let x = Math.ceil(baseX + xOff - hw); x <= Math.floor(baseX + xOff + hw); x++) {
        const d = Math.abs(x - (baseX + xOff)) / Math.max(0.5, hw);
        const heat = (1 - d * 0.85) * (1 - v * 0.65) + boost;
        let c = 9;
        if (heat > 0.78) c = 12;
        else if (heat > 0.55) c = 11;
        else if (heat > 0.30) c = 10;
        const idx = y * S + x;
        if (y > 4 && y < S - 4 && x > 4 && x < S - 4 && (c > grid[idx] || grid[idx] <= 8)) {
          grid[idx] = c;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;
    const R = 25.5;

    // White glint travels once along the golden outer edge
    const glintAng = t < 30 ? -Math.PI * 0.75 + (t / 30) * TAU : -99;

    // 1. Round medallion with gold outer edge + dark crimson frame + deep red face
    for (let y = 6; y <= S - 7; y++) {
      for (let x = 6; x <= S - 7; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        const ang = Math.atan2(dy, dx);
        let c = 6;
        if (d > R - 2.6) {
          // Gold outer rim bevel
          if (lit > 0.35) c = 4;
          else if (lit < -0.35) c = 2;
          else c = 3;
          let da = Math.abs(ang - glintAng);
          da = Math.min(da, TAU - da);
          if (da < 0.42) c = 5;
          if (da < 0.14) c = 13;
        } else if (d > R - 6.6) {
          // Dark crimson sculpted frame
          if (lit > 0.25) c = 8;
          else if (lit < -0.3) c = 6;
          else c = 7;
        } else {
          // Recessed dark ruby center disc
          const radial = d / (R - 6.6);
          c = radial < 0.55 && lit > -0.2 ? 7 : 6;
        }
        grid[y * S + x] = c;
      }
    }

    // 2. Central rounded fire bulb + 3 swaying prongs
    const swayL = -2.2 + Math.sin(phase * 2 + 0.6) * 1.4;
    const swayR = 2.2 + Math.cos(phase * 2 + 0.2) * 1.4;
    const swayM = Math.sin(phase * 2) * 1.9;

    // Outer rounded base bed
    for (let dy = -6; dy <= 10; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / 11.2, dy / 9.2);
        if (d > 1.0) continue;
        let c = 9;
        if (d < 0.36) c = 12;
        else if (d < 0.62) c = 11;
        else if (d < 0.84) c = 10;
        const idx = Math.round(cy + 6 + dy) * S + Math.round(cx + dx);
        grid[idx] = c;
      }
    }

    // Three-pronged tongues
    drawFlameTongue(cx - 7.0, cy + 5, 19 + Math.sin(phase * 2) * 2.0, 5.2, swayL, phase + 0.4, 0.0);
    drawFlameTongue(cx + 7.0, cy + 5, 18 + Math.cos(phase * 2) * 2.0, 5.2, swayR, phase + 1.2, 0.0);
    drawFlameTongue(cx,       cy + 6, 26 + Math.sin(phase * 2 + 0.5) * 2.2, 7.0, swayM, phase, 0.14);

    // Extra crisp bright inner core dot
    for (let dy = -3; dy <= 4; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx / 3.2, dy / 4.2);
        if (d < 0.55) grid[Math.round(cy + 7 + dy) * S + Math.round(cx + dx)] = 13;
        else if (d < 1.0) grid[Math.round(cy + 7 + dy) * S + Math.round(cx + dx)] = 12;
      }
    }

    // Crisp 1px deep garnet outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemfire_16bit;
},
function(){
const elemwater_16bit = (() => {
  // 水属性マーク　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 20, 48],      // 1: K deep navy outline
    // Deep navy sculpted crest rim
    [22, 46, 102],     // 2: rim deep shadow
    [34, 72, 148],     // 3: rim mid navy
    [64, 118, 206],    // 4: rim bright bevel
    [118, 174, 240],   // 5: rim upper sheen
    // Recessed midnight-blue basin
    [16, 36, 86],      // 6: basin dark floor
    [22, 52, 118],     // 7: basin mid blue
    // Large blue/aqua droplet
    [24, 96, 206],     // 8: drop deep blue shade
    [38, 148, 240],    // 9: drop vivid azure
    [98, 206, 255],    // 10: drop bright aqua
    [192, 242, 255],   // 11: drop icy sheen / ripple
    [255, 255, 255],   // 12: crisp white sliding gleam
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;
    const R = 25.5;

    // 1. Round medallion with deep navy sculpted rim
    for (let y = 6; y <= S - 7; y++) {
      for (let x = 6; x <= S - 7; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        let c = 6;
        if (d > R - 5.2) {
          if (d > R - 2.0 && lit > 0.32) c = 5;
          else if (lit > 0.12) c = 4;
          else if (lit < -0.35) c = 2;
          else c = 3;
        } else if (d > R - 6.6) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          c = d / (R - 6.6) < 0.65 && dy < 4 ? 7 : 6;
        }
        grid[y * S + x] = c;
      }
    }

    // 2. Ripple ring expanding once at the bottom of the inner basin
    if (t >= 18 && t < 44) {
      const ru = (t - 18) / 26;
      const rx = 5.0 + ru * 11.5;
      const ry = 2.0 + ru * 3.8;
      const rcy = cy + 12.2;
      const steps = 80;
      for (let i = 0; i < steps; i++) {
        const ang = (i / steps) * TAU;
        const px = Math.round(cx + Math.cos(ang) * rx);
        const py = Math.round(rcy + Math.sin(ang) * ry);
        if (Math.hypot(px - cx, py - cy) < R - 6.8) {
          grid[py * S + px] = ru < 0.55 ? 11 : 10;
          if (Math.sin(ang) > 0 && py + 1 < S - 6 && Math.hypot(px - cx, py + 1 - cy) < R - 6.8) {
            grid[(py + 1) * S + px] = ru < 0.35 ? 10 : 9;
          }
        }
      }
    }

    // 3. Large glossy water droplet rising/settling subtly with upward sliding white sheen
    const sheenY = t < 28 ? 14 - (t / 28) * 28 : -99;
    const dropShift = t >= 14 && t < 26 ? Math.sin(((t - 14) / 12) * Math.PI) * -1.2 : 0;
    const dy0 = cy + 1 + dropShift;

    for (let y = 14; y <= 50; y++) {
      const ny = (y - (dy0 - 15)) / 27.0; // 0 = sharp tip, 1 = bottom curve
      if (ny < 0 || ny > 1.04) continue;
      // Classic plump teardrop silhouette
      const hw = ny < 0.68
        ? 12.0 * Math.pow(ny / 0.68, 0.88)
        : 12.0 * Math.sqrt(Math.max(0, 1 - Math.pow((ny - 0.68) / 0.36, 2)));
      if (hw < 0.3) continue;
      for (let x = Math.ceil(cx - hw - 1); x <= Math.floor(cx + hw + 1); x++) {
        const dx = x - cx;
        const ad = Math.abs(dx);
        if (ad > hw + 0.9) continue;
        // Dark border line separating droplet crisply from basin
        if (ad > hw) {
          grid[y * S + x] = 1;
          continue;
        }
        const nx = dx / Math.max(1, hw);
        const lit = -(nx * 0.52 + (ny - 0.55) * 0.65);
        let c = 9;
        if (lit < -0.35 || (ny > 0.85 && ad < hw * 0.55)) c = 8;
        else if (ny > 0.65 && nx > -0.6 && nx < 0.4 && Math.abs(Math.hypot(nx, ny - 0.68) - 0.72) < 0.16) c = 10;
        else if (lit > 0.24) c = 10;
        else c = 9;

        // Crisp left-curved static specular highlight
        if (nx > -0.72 && nx < -0.22 && ny > 0.42 && ny < 0.78) c = 11;
        if (nx > -0.62 && nx < -0.36 && ny > 0.48 && ny < 0.66) c = 12;

        // Bottom-to-top traveling white gloss band
        const relY = y - cy;
        if (Math.abs(relY - sheenY) < 2.2 && nx < 0.55) {
          c = Math.abs(relY - sheenY) < 1.1 ? 12 : 11;
        }
        grid[y * S + x] = c;
      }
    }

    // Crisp 1px deep navy outline around medallion
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemwater_16bit;
},
function(){
const elemice_16bit = (() => {
  // 氷属性マーク　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 38, 72],      // 1: K deep glacial navy outline
    // Hexagonal clear sky-blue bevel frame
    [32, 92, 162],     // 2: frame shadow blue
    [62, 152, 224],    // 3: clear ice-blue frame
    [126, 214, 252],   // 4: frost bevel highlight
    [206, 244, 255],   // 5: bright rim specular
    // Deep recessed winter-blue interior backing so white snowflake pops!
    [24, 62, 128],     // 6: deep glacial recess
    [36, 94, 168],     // 7: mid sapphire inner face
    // White 6-pointed snowflake crystal
    [148, 220, 250],   // 8: crystal cool edge
    [216, 246, 255],   // 9: icy pale body
    [255, 255, 255],   // 10: pure white snowflake flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function hexDist(dx, dy) {
    // Pointy-top hexagon distance
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax, ax * 0.5 + ay * 0.866025);
  }

  function drawLine(x0, y0, x1, y1, r, c) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(d * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            const ix = Math.round(x + dx), iy = Math.round(y + dy);
            if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) {
              if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
            }
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;
    const outerH = 22.8; // max corner radius ~26.3px -> 53px span (78%)

    // 1. Hexagonal sculpted ice-blue emblem
    for (let y = 5; y <= S - 6; y++) {
      for (let x = 5; x <= S - 6; x++) {
        const dx = x - cx, dy = y - cy;
        const hd = hexDist(dx, dy);
        if (hd > outerH) continue;
        const lit = -(dx * 0.52 + dy * 0.72) / outerH;
        let c = 6;
        if (hd > outerH - 4.4) {
          if (hd > outerH - 1.6 && lit > 0.25) c = 5;
          else if (lit > 0.15) c = 4;
          else if (lit < -0.3) c = 2;
          else c = 3;
        } else if (hd > outerH - 5.6) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          c = hd < outerH * 0.52 && lit > -0.2 ? 7 : 6;
        }
        grid[y * S + x] = c;
      }
    }

    // 2. Central 6-pointed snowflake subtly tilting & 6 tips gleaming clockwise
    const tilt = Math.sin(phase) * 0.09;
    const activeTip = (t / N) * 6;

    // Small crisp hexagon hub
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (hexDist(dx, dy) <= 2.6) grid[Math.round(cy + dy) * S + Math.round(cx + dx)] = 10;
        else if (hexDist(dx, dy) <= 3.6) grid[Math.round(cy + dy) * S + Math.round(cx + dx)] = 8;
      }
    }

    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 6 + tilt;
      let diff = Math.abs(k - activeTip);
      diff = Math.min(diff, 6 - diff);
      const litTip = diff < 0.75;

      const ca = Math.cos(a), sa = Math.sin(a);
      const tipX = cx + ca * 13.8;
      const tipY = cy + sa * 13.8;
      // Arm shadow edge then bright white core
      drawLine(cx, cy, tipX, tipY, 1.35, 8);
      drawLine(cx, cy, tipX, tipY, 0.75, litTip ? 10 : 9);

      // Pair of chevron side branches
      const bx = cx + ca * 7.8;
      const by = cy + sa * 7.8;
      for (const sgn of [-1, 1]) {
        const ba = a + sgn * 0.85;
        drawLine(bx, by, bx + Math.cos(ba) * 4.4, by + Math.sin(ba) * 4.4, 0.95, 8);
        drawLine(bx, by, bx + Math.cos(ba) * 4.0, by + Math.sin(ba) * 4.0, 0.55, litTip ? 10 : 9);
      }

      // Tip diamond sparkle when active in clockwise sweep
      const tx = Math.round(tipX), ty = Math.round(tipY);
      if (litTip) {
        grid[ty * S + tx] = 10;
        grid[(ty - 1) * S + tx] = 10;
        grid[(ty + 1) * S + tx] = 10;
        grid[ty * S + (tx - 1)] = 10;
        grid[ty * S + (tx + 1)] = 10;
      } else {
        grid[ty * S + tx] = 9;
      }
    }

    // Crisp 1px deep glacial navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemice_16bit;
},
function(){
const elemthunder_16bit = (() => {
  // 雷属性マーク　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 16, 38],      // 1: K crisp dark midnight outline
    // Gold outer edge ring
    [142, 84, 16],     // 2: gold shadow
    [214, 152, 28],    // 3: antique gold
    [255, 212, 66],    // 4: bright gold bevel
    // Dark navy sculpted emblem body
    [18, 28, 72],      // 5: navy recessed floor
    [28, 46, 108],     // 6: navy frame mid
    [48, 76, 158],     // 7: navy upper bevel
    // Sharp yellow lightning bolt
    [194, 118, 18],    // 8: bolt deep amber shade
    [248, 198, 34],    // 9: bolt rich yellow
    [255, 240, 102],   // 10: bolt bright lemon
    [255, 255, 242],   // 11: pure white flash
    // Blue rim electric spark
    [68, 178, 255],    // 12: bright sky-blue spark
    [176, 238, 255],   // 13: icy white-blue spark core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) &&
        (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  const BOLT = [
    [37, 17],
    [25, 34],
    [33, 34],
    [28, 50],
    [43, 30],
    [34, 30],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;
    const R = 25.5;

    // Lightning flashes white twice per cycle
    const flash1 = t >= 4 && t < 11;
    const flash2 = t >= 15 && t < 22;
    const isFlash = flash1 || flash2;

    // 1. Round dark-navy crest with gold outer rim
    for (let y = 6; y <= S - 7; y++) {
      for (let x = 6; x <= S - 7; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        let c = 5;
        if (d > R - 2.6) {
          c = lit > 0.25 ? 4 : (lit < -0.35 ? 2 : 3);
        } else if (d > R - 6.2) {
          c = lit > 0.2 ? 7 : (lit < -0.3 ? 5 : 6);
        } else {
          c = (isFlash || d < R * 0.45) ? 6 : 5;
        }
        grid[y * S + x] = c;
      }
    }

    // 2. Dark outline hugging bolt so it snaps cleanly off navy face
    for (let y = 15; y <= 52; y++) {
      for (let x = 22; x <= 46; x++) {
        if (insidePoly(x, y, BOLT)) continue;
        if (insidePoly(x - 1, y, BOLT) || insidePoly(x + 1, y, BOLT) ||
            insidePoly(x, y - 1, BOLT) || insidePoly(x, y + 1, BOLT)) {
          grid[y * S + x] = 1;
        }
      }
    }

    // 3. Sharp zigzag yellow lightning bolt
    for (let y = 16; y <= 51; y++) {
      for (let x = 23; x <= 45; x++) {
        if (!insidePoly(x, y, BOLT)) continue;
        const inner = insidePoly(x - 1, y, BOLT) && insidePoly(x + 1, y, BOLT) &&
          insidePoly(x, y - 1, BOLT) && insidePoly(x, y + 1, BOLT);
        let c = 9;
        if (isFlash) {
          c = inner ? 11 : 10;
        } else if (inner) {
          c = (y < 36) ? 10 : 9;
        } else if (x > 35 || y > 38) {
          c = 8;
        } else {
          c = 10;
        }
        grid[y * S + x] = c;
      }
    }

    // 4. Small crackling blue sparks traveling around the round rim
    for (let k = 0; k < 2; k++) {
      const ang = (t / N) * TAU * 1.0 + k * Math.PI - 0.6;
      const sx = cx + Math.cos(ang) * (R - 1.2);
      const sy = cy + Math.sin(ang) * (R - 1.2);
      const bx = Math.round(sx), by = Math.round(sy);
      grid[by * S + bx] = 13;
      const ang2 = ang - 0.14;
      grid[Math.round(cy + Math.sin(ang2) * (R - 2.6)) * S + Math.round(cx + Math.cos(ang2) * (R - 2.6))] = 12;
      const ang3 = ang + 0.1;
      grid[Math.round(cy + Math.sin(ang3) * (R - 0.8)) * S + Math.round(cx + Math.cos(ang3) * (R - 0.8))] = 12;
    }

    // Crisp 1px dark midnight outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemthunder_16bit;
},
function(){
const elemwind_16bit = (() => {
  // 風属性マーク　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 34, 24],      // 1: K crisp deep forest outline
    // Deep green sculpted emblem rim
    [20, 68, 42],      // 2: rim shadow
    [34, 114, 66],     // 3: deep forest rim
    [68, 174, 98],     // 4: vivid leaf bevel
    [134, 224, 146],   // 5: bright rim highlight
    // Recessed dark emerald backing
    [16, 54, 34],      // 6: recessed dark green
    [24, 78, 48],      // 7: mid dark green
    // 3 pale-green swirling wind streaks
    [96, 198, 118],    // 8: wind streak edge
    [164, 240, 172],   // 9: soft pale mint streak
    [228, 255, 226],   // 10: crisp white-mint curl tip
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function drawSwirlArm(cx, cy, baseAng, phase) {
    const steps = 68;
    const flow = 0.5 + 0.5 * Math.sin(phase);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 = inner, 1 = outer curled tip
      const spiralR = 2.6 + Math.pow(u, 0.85) * 12.6;
      const ang = baseAng + u * 1.95 + phase * 0.25 - flow * 0.25;
      // Add tighter inward curl right at the tail end
      let px = cx + Math.cos(ang) * spiralR;
      let py = cy + Math.sin(ang) * spiralR;
      if (u > 0.72) {
        const cu = (u - 0.72) / 0.28;
        const curlA = ang + cu * 2.4 * (0.85 + 0.25 * flow);
        const curlR = 2.9 * (1 - cu * 0.45);
        px += Math.cos(curlA) * curlR - Math.cos(ang) * 2.9;
        py += Math.sin(curlA) * curlR - Math.sin(ang) * 2.9;
      }
      const thick = 0.65 + 1.45 * Math.sin(u * Math.PI * 0.92);
      const ri = Math.ceil(thick);
      // Travelling bright pulse from inside to outside
      const head = (phase / TAU + 0.2) % 1;
      const lit = Math.abs(u - head) < 0.22;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (Math.hypot(ix - cx, iy - cy) > 18.2) continue;
          let c = d < thick * 0.52 ? 9 : 8;
          if (lit && d < thick * 0.68) c = 10;
          else if (u > 0.65 && d < thick * 0.45) c = 10;
          const idx = iy * S + ix;
          if (c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;
    const R = 25.5;

    // 1. Round deep-green emblem
    for (let y = 6; y <= S - 7; y++) {
      for (let x = 6; x <= S - 7; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        let c = 6;
        if (d > R - 5.2) {
          if (d > R - 2.0 && lit > 0.3) c = 5;
          else if (lit > 0.1) c = 4;
          else if (lit < -0.3) c = 2;
          else c = 3;
        } else if (d > R - 6.6) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          c = d < R * 0.48 && lit > -0.25 ? 7 : 6;
        }
        grid[y * S + x] = c;
      }
    }

    // 2. Three swirling pale-green wind streaks curling from center outward
    for (let k = 0; k < 3; k++) {
      drawSwirlArm(cx, cy, (k * TAU) / 3 - 0.5, phase + k * 0.4);
    }

    // Small crisp vortex center dot
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 1.8) grid[Math.round(cy + dy) * S + Math.round(cx + dx)] = 10;
      }
    }

    // Crisp 1px deep forest outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemwind_16bit;
},
function(){
const elemearth_16bit = (() => {
  // 土属性マーク　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 18, 12],      // 1: K deep dark-brown outline
    // Scorched-brown rounded-square emblem frame
    [68, 38, 22],      // 2: frame dark shadow
    [106, 62, 34],     // 3: deep roasted brown frame
    [152, 98, 52],     // 4: bevel warm brown
    [194, 138, 78],    // 5: top-left rim glint
    // Recessed earthy background
    [52, 30, 18],      // 6: recessed dark cave-brown
    [76, 46, 26],      // 7: mid earth backing
    // 3 overlapping ochre & brown rocky peaks
    [118, 72, 34],     // 8: rock deep shadow side
    [168, 112, 46],    // 9: rock mid umber
    [214, 162, 68],    // 10: ochre sunlit rock face
    [244, 212, 118],   // 11: peak bright sandstone highlight
    [255, 246, 200],   // 12: crisp summit glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function roundBoxDist(dx, dy, halfW, halfH, rad) {
    const qx = Math.abs(dx) - (halfW - rad);
    const qy = Math.abs(dy) - (halfH - rad);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
  }

  function drawMountain(peakX, peakY, baseY, halfBase, ridgeBias, glintStrength) {
    for (let y = Math.floor(peakY); y <= baseY; y++) {
      const u = (y - peakY) / Math.max(1, baseY - peakY);
      const xL = peakX - halfBase * u;
      const xR = peakX + halfBase * u;
      const ridgeX = peakX + ridgeBias * u * halfBase;
      for (let x = Math.ceil(xL); x <= Math.floor(xR); x++) {
        if (x < 13 || x > 54 || y < 13 || y > 51) continue;
        // 1px dark crag border along slopes separating overlapping peaks
        const onEdge = x <= Math.ceil(xL) || x >= Math.floor(xR);
        if (onEdge && y < baseY) {
          grid[y * S + x] = 1;
          continue;
        }
        const isLeft = x < ridgeX;
        let c;
        if (isLeft) {
          c = u < 0.25 ? 11 : (x - xL < 2.2 ? 11 : 10);
          if (y - peakY < 4 && glintStrength > 0.4) c = 12;
        } else {
          c = (x - ridgeX < 2.0 && u < 0.45) ? 9 : 8;
          if (u > 0.65 && x - ridgeX > 2.5) c = 8;
        }
        if (y === baseY) c = 6;
        grid[y * S + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;

    // 1. Rounded-square scorched-brown emblem (24.5px half-size -> 51px span -> 75%)
    for (let y = 7; y <= S - 8; y++) {
      for (let x = 7; x <= S - 8; x++) {
        const dx = x - cx, dy = y - cy;
        const d = roundBoxDist(dx, dy, 24.5, 24.5, 8.5);
        if (d > 0) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / 24.5;
        let c = 6;
        if (d > -5.2) {
          if (d > -2.0 && lit > 0.25) c = 5;
          else if (lit > 0.12) c = 4;
          else if (lit < -0.3) c = 2;
          else c = 3;
        } else if (d > -6.5) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          c = dy < -2 ? 7 : 6;
        }
        grid[y * S + x] = c;
      }
    }

    // 2. Three overlapping rocky peaks; center mountain rises subtly & summit gleams
    const lift = Math.max(0, Math.sin(phase - 0.3)) * 2.4;
    const glint = Math.pow(Math.max(0, Math.sin(phase - 0.3)), 2);

    // Side background peaks first
    drawMountain(23.5, 28.5, 49, 10.5, 0.08, 0.0);
    drawMountain(44.0, 29.5, 49, 10.0, 0.12, 0.0);
    // Hero center peak slightly rising forward
    drawMountain(33.5, 20.5 - lift, 50, 14.5, 0.1, glint);

    // Tiny summit glint cross at peak when rising highest
    if (glint > 0.55) {
      const gx = 33, gy = Math.round(20 - lift);
      grid[gy * S + gx] = 12;
      grid[(gy - 1) * S + gx] = 11;
      grid[gy * S + (gx - 1)] = 11;
      grid[gy * S + (gx + 1)] = 11;
    }

    // Clean bevel lip across floor of inner crest box
    for (let x = 15; x <= 52; x++) {
      grid[50 * S + x] = 2;
    }

    // Crisp 1px dark-brown outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemearth_16bit;
},
function(){
const elemlight_16bit = (() => {
  // 光属性マーク　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [54, 34, 12],      // 1: K deep bronze-brown outline
    // Golden sculpted emblem rim
    [138, 86, 18],     // 2: rim shadow amber
    [206, 146, 30],    // 3: antique gold rim
    [248, 206, 68],    // 4: bright gold bevel
    [255, 246, 168],   // 5: gold specular highlight
    // Warm deep sapphire/gold-shadow recess so white-gold sun pops!
    [74, 52, 22],      // 6: recessed dark bronze-amber
    [108, 76, 30],     // 7: warm inner recess mid
    // White-gold 8-ray sun star
    [224, 178, 56],    // 8: sun ray edge gold
    [252, 228, 126],   // 9: soft platinum-gold
    [255, 255, 244],   // 10: dazzling pure white sun core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) &&
        (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;
    const R = 25.5;

    // 1. Round medallion with golden sculpted bevel frame
    for (let y = 6; y <= S - 7; y++) {
      for (let x = 6; x <= S - 7; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        let c = 6;
        if (d > R - 5.2) {
          if (d > R - 2.0 && lit > 0.3) c = 5;
          else if (lit > 0.1) c = 4;
          else if (lit < -0.35) c = 2;
          else c = 3;
        } else if (d > R - 6.6) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          c = d < R * 0.50 ? 7 : 6;
        }
        grid[y * S + x] = c;
      }
    }

    // 2. Alternating long/short 8-pointed white-gold solar star
    const sway = Math.sin(phase * 2);
    const longR = 14.8 + sway * 1.9;
    const shortR = 11.4 - sway * 1.9;
    const innerR = 6.2;

    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 8;
      const r = (k % 2 === 1) ? innerR : ((k % 4 === 0) ? longR : shortR);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }

    for (let y = 14; y <= 53; y++) {
      for (let x = 14; x <= 53; x++) {
        if (!insidePoly(x, y, pts)) continue;
        const d = Math.hypot(x - cx, y - cy);
        let c = 9;
        if (d < 5.0) c = 10;
        else if (d > 11.5) c = 8;
        grid[y * S + x] = c;
      }
    }

    // 3. Central pulsing sunlit orb
    const orbR = 5.4 + 0.8 * Math.sin(phase * 2 + 0.4);
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > orbR + 0.8) continue;
        if (d > orbR) {
          grid[Math.round(cy + dy) * S + Math.round(cx + dx)] = 8;
        } else if (d < orbR * 0.65 || (dx < 0 && dy < 0)) {
          grid[Math.round(cy + dy) * S + Math.round(cx + dx)] = 10;
        } else {
          grid[Math.round(cy + dy) * S + Math.round(cx + dx)] = 9;
        }
      }
    }

    // Crisp 1px bronze-brown outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemlight_16bit;
},
function(){
const elemdark_16bit = (() => {
  // 闇属性マーク　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 10, 28],      // 1: K near-black plum outline
    // Dark purple beveled emblem rim
    [42, 22, 68],      // 2: rim shadow
    [76, 40, 118],     // 3: deep violet rim
    [122, 74, 174],    // 4: rim bright bevel
    [178, 134, 222],   // 5: rim upper highlight
    // Abyss dark interior & swirling black vortex
    [14, 8, 22],       // 6: pure black vortex spiral
    [32, 16, 52],      // 7: dark plum recess
    [56, 30, 88],      // 8: vortex mid dark purple
    // Pale lilac crescent moon
    [148, 108, 198],   // 9: moon outer shade
    [198, 166, 238],   // 10: pale lilac crescent
    [248, 238, 255],   // 11: eerie white inner edge glow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;
    const R = 25.5;

    const eeriePulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // 1. Round dark-purple crest medallion
    for (let y = 6; y <= S - 7; y++) {
      for (let x = 6; x <= S - 7; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.55 + dy * 0.72) / R;
        let c = 7;
        if (d > R - 5.2) {
          if (d > R - 2.0 && lit > 0.3) c = 5;
          else if (lit > 0.1) c = 4;
          else if (lit < -0.3) c = 2;
          else c = 3;
        } else if (d > R - 6.6) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          // Counter-clockwise rotating dark vortex arms inside the crest
          const ang = Math.atan2(dy, dx) + phase; // counter-clockwise visually
          const sw = Math.sin(ang * 3 + d * 0.42);
          if (d < 5.5) c = 6;
          else if (sw > 0.25) c = 6;
          else if (sw > -0.35) c = 7;
          else c = 8;
        }
        grid[y * S + x] = c;
      }
    }

    // 2. Pale-lilac crescent moon with eerily gleaming white inner edge
    const mcx = cx - 1.5;
    const mcy = cy;
    const outerR = 13.8;
    const cutX = mcx + 5.8;
    const cutY = mcy - 1.2;
    const cutR = 11.2;

    for (let y = 16; y <= 50; y++) {
      for (let x = 16; x <= 50; x++) {
        const dOut = Math.hypot(x - mcx, y - mcy);
        const dCut = Math.hypot(x - cutX, y - cutY);
        if (dOut <= outerR && dCut >= cutR) {
          let c = 10;
          if (dCut < cutR + 1.55 + eeriePulse * 0.8) c = 11;
          else if (dOut > outerR - 2.1 || x < mcx - 9.5) c = 9;
          else c = 10;
          grid[y * S + x] = c;
        }
      }
    }

    // Small eerie white rim spark gliding along crescent inner curve
    const glintAng = Math.PI * 0.65 + Math.sin(phase) * 0.65;
    const gx = Math.round(cutX + Math.cos(glintAng) * (cutR + 0.5));
    const gy = Math.round(cutY + Math.sin(glintAng) * (cutR + 0.5));
    if (Math.hypot(gx - mcx, gy - mcy) <= outerR) {
      grid[gy * S + gx] = 11;
      grid[(gy - 1) * S + gx] = 11;
      grid[gy * S + (gx - 1)] = 11;
    }

    // Crisp 1px near-black plum outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elemdark_16bit;
},
function(){
const atkup_16bit = (() => {
  // 攻撃力上昇　12fps・36コマ
  const S = 68;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 16, 24],      // 1: K crisp dark charcoal-plum outline
    // Silver blade & fuller
    [98, 112, 138],    // 2: blade shadow steel
    [156, 174, 202],   // 3: blade mid silver
    [214, 228, 246],   // 4: blade bright edge
    [255, 255, 255],   // 5: pure white glint / sparkle
    // Hilt & golden crossguard
    [138, 76, 18],     // 6: guard deep bronze
    [224, 162, 34],    // 7: guard rich gold
    [255, 224, 88],    // 8: guard specular gold
    [88, 36, 24],      // 9: leather grip brown
    // Red upward double chevron arrows
    [146, 20, 28],     // 10: arrow deep crimson edge
    [216, 38, 38],     // 11: arrow vivid red
    [255, 96, 68],     // 12: arrow bright lit red
    [255, 198, 148],   // 13: arrow glowing wave peak
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawChevron(cx, cy, glow) {
    const cMain = glow > 0.65 ? 13 : (glow > 0.25 ? 12 : 11);
    const cTop = glow > 0.3 ? 5 : 12;
    for (let dx = -9; dx <= 9; dx++) {
      const topY = Math.round(cy + Math.abs(dx) * 0.84);
      for (let t = 0; t <= 4; t++) {
        let c = cMain;
        if (t === 0) c = cTop;
        else if (t === 4) c = 10;
        setPx(cx + dx, topY + t, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // 1. Bold silver straight sword angled up-right filling left-center cleanly
    const dirX = 0.7071, dirY = -0.7071;
    const prpX = -0.7071, prpY = -0.7071;
    const ox = 11.5, oy = 56.0;

    for (let a = 12; a <= 52; a += 0.5) {
      const hw = a > 40 ? 4.8 * Math.max(0, 1 - (a - 40) / 12.5) : 4.8;
      for (let p = -hw; p <= hw; p += 0.5) {
        const px = ox + dirX * a + prpX * p;
        const py = oy + dirY * a + prpY * p;
        let c = 3;
        if (Math.abs(p) < 0.75 && a < 39) c = 2;
        else if (p > 0.75) c = (p > hw - 1.2) ? 5 : 4;
        else if (p < -1.1) c = 2;
        if (a > 42 && p > -0.6) c = 5;
        setPx(px, py, c);
      }
    }

    // Sculpted golden crossguard
    for (let p = -9.8; p <= 9.8; p += 0.5) {
      for (let a = 9.5; a <= 12.8; a += 0.5) {
        const c = a > 11.8 ? 8 : (p < -5 || a < 10.5 ? 6 : 7);
        setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, c);
      }
    }

    // Wrapped leather grip
    for (let a = 1.5; a <= 9.0; a += 0.5) {
      for (let p = -2.4; p <= 2.4; p += 0.5) {
        setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, (Math.floor(a) % 2 === 0 && p > 0) ? 7 : 9);
      }
    }

    // Golden pommel
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.1) {
          setPx(ox + dx, oy + dy, dx + dy < -1 ? 8 : (dx + dy > 1 ? 6 : 7));
        }
      }
    }

    // Twinkling glint at sword tip
    const tipFlash = Math.pow(Math.max(0, Math.sin(phase - 0.9)), 2.5);
    if (tipFlash > 0.15) {
      const tx = 48, ty = 19;
      const arm = Math.round(1 + tipFlash * 4.2);
      setPx(tx, ty, 5);
      for (let i = 1; i <= arm; i++) {
        setPx(tx + i, ty, i <= 2 ? 5 : 4);
        setPx(tx - i, ty, i <= 2 ? 5 : 4);
        setPx(tx, ty + i, i <= 2 ? 5 : 4);
        setPx(tx, ty - i, i <= 2 ? 5 : 4);
      }
    }

    // 2. Red upward double arrows pulsing bottom -> top beside blade
    const wBot = Math.max(0, Math.sin(phase));
    const wTop = Math.max(0, Math.sin(phase - 0.95));
    const liftBot = Math.round(wBot * -2.6);
    const liftTop = Math.round(wTop * -2.6);

    drawChevron(50, 44 + liftBot, wBot);
    drawChevron(50, 31 + liftTop, wTop);

    // Crisp 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return atkup_16bit;
},
function(){
const defup_16bit = (() => {
  // 防御力上昇　12fps・36コマ
  const S = 68;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 22, 46],      // 1: K crisp dark navy outline
    // Silver sculpted rim
    [102, 118, 148],   // 2: rim shadow steel
    [166, 184, 214],   // 3: silver mid
    [226, 236, 250],   // 4: bright silver bevel
    [255, 255, 255],   // 5: crisp white diagonal sheen
    // Blue heraldic shield body
    [24, 58, 138],     // 6: deep royal blue shadow
    [38, 102, 206],    // 7: vivid heraldic blue
    [76, 152, 240],    // 8: bright blue crest sheen
    // Sky-cyan upward double arrows
    [24, 118, 186],    // 9: arrow edge dark sky
    [68, 198, 248],    // 10: arrow vivid cyan
    [166, 242, 255],   // 11: arrow bright pale cyan
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function shieldHalfWidth(v) {
    // Classic heater crest shield: broad top curve tapering to bold bottom point
    if (v < 0 || v > 1) return -1;
    if (v < 0.08) return 11.5 + v * 42;
    if (v < 0.42) return 15.0;
    const t = (v - 0.42) / 0.58;
    return 15.0 * Math.pow(Math.max(0, 1 - t), 0.72);
  }

  function drawChevron(cx, cy, glow) {
    const cMain = glow > 0.5 ? 11 : 10;
    const cTop = glow > 0.35 ? 5 : 11;
    for (let dx = -7; dx <= 7; dx++) {
      const topY = Math.round(cy + Math.abs(dx) * 0.85);
      for (let t = 0; t <= 4; t++) {
        let c = cMain;
        if (t === 0) c = cTop;
        else if (t === 4) c = 9;
        setPx(cx + dx, topY + t, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // 1. Blue & silver heraldic shield (matching scale with up-buff icons)
    const sx = 24.5;
    const topY = 11;
    const shH = 45;
    const sheenPos = t < 24 ? -30 + (t / 24) * 62 : -99;

    for (let y = topY; y <= topY + shH; y++) {
      const v = (y - topY) / shH;
      const hw = shieldHalfWidth(v);
      if (hw < 0.3) continue;
      for (let x = Math.ceil(sx - hw); x <= Math.floor(sx + hw); x++) {
        const dx = x - sx;
        const ad = Math.abs(dx);
        const rim = ad > hw - 3.3 || v < 0.085 || v > 0.90;
        let c;
        if (rim) {
          c = (dx < 0 && v < 0.65) ? 4 : (dx > hw * 0.3 || v > 0.65 ? 2 : 3);
        } else {
          // 3D split blue crest face with vertical highlight ridge
          if (dx < 0) c = (dx > -2.5 ? 8 : 7);
          else c = 6;
          // Simple sculpted silver cross emblem inside shield
          if (Math.abs(dx) <= 1.6 && v > 0.16 && v < 0.72) c = dx < 0 ? 4 : 3;
          if (Math.abs(v - 0.36) < 0.055 && ad < 8.5) c = v < 0.36 ? 4 : 3;
        }
        // Diagonal white sheen sweeping cleanly across shield face
        if (Math.abs((dx + (y - 34) * 0.7) - sheenPos) < 2.2) c = 5;
        setPx(x, y, c);
      }
    }

    // 2. Cyan upward double arrows beside shield rising & glowing
    const wBot = Math.max(0, Math.sin(phase));
    const wTop = Math.max(0, Math.sin(phase - 0.9));
    drawChevron(50, 42 - Math.round(wBot * 3.0), wBot);
    drawChevron(50, 29 - Math.round(wTop * 3.0), wTop);

    // Crisp 1px deep navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return defup_16bit;
}
]);
