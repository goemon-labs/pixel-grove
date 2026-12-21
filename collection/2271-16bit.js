window.pixelBatch("2271-16bit",[
function(){
const spdup_16bit = (() => {
  // 速度上昇　12fps・36コマ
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
    [14, 38, 22],      // 1: K crisp dark forest outline
    // Vivid green wing feathers
    [22, 92, 46],      // 2: wing deep shadow
    [36, 148, 66],     // 3: wing mid emerald
    [68, 206, 92],     // 4: wing bright vivid green
    [148, 242, 134],   // 5: wing top highlight feather
    [224, 255, 206],   // 6: crisp glint edge
    // Yellow-green upward double arrows
    [54, 128, 24],     // 7: arrow edge shade
    [144, 226, 48],    // 8: arrow vivid lime
    [214, 255, 118],   // 9: arrow bright peak
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawFeather(x0, y0, angle, len, width, cMain, cHi, cSh) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.5) {
      const u = i / len;
      const hw = width * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.96);
      if (hw < 0.4) continue;
      for (let s = -hw; s <= hw; s += 0.5) {
        const px = x0 + ca * i + nx * s;
        const py = y0 + sa * i + ny * s;
        let c = cMain;
        if (s < -hw * 0.3) c = cHi;
        else if (s > hw * 0.45) c = cSh;
        setPx(px, py, c);
      }
    }
  }

  function drawChevron(cx, cy, glow) {
    const cMain = glow > 0.5 ? 9 : 8;
    const cTop = glow > 0.3 ? 6 : 9;
    for (let dx = -7; dx <= 7; dx++) {
      const topY = Math.round(cy + Math.abs(dx) * 0.85);
      for (let t = 0; t <= 4; t++) {
        let c = cMain;
        if (t === 0) c = cTop;
        else if (t === 4) c = 7;
        setPx(cx + dx, topY + t, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // Wing gracefully flaps once per cycle
    const flap = Math.sin(phase) * 0.14;
    const baseLift = Math.round(Math.sin(phase) * -2.2);
    const rootX = 12.5;
    const rootY = 44.5 + baseLift;

    // Paint overlapping feathers back-to-front (longest upper feather to short lower covert)
    drawFeather(rootX + 2, rootY + 1, -0.02 + flap * 0.55, 19, 3.2, 2, 3, 2);
    drawFeather(rootX + 1, rootY - 2, -0.20 + flap * 0.72, 24, 3.8, 3, 4, 2);
    drawFeather(rootX,     rootY - 4, -0.38 + flap * 0.88, 28, 4.3, 4, 5, 3);
    drawFeather(rootX - 1, rootY - 6, -0.58 + flap * 1.05, 31, 4.8, 4, 5, 3);
    // Upper leading edge bright covert curve
    drawFeather(rootX - 2, rootY - 6, -0.78 + flap * 1.15, 22, 4.0, 5, 6, 4);

    // Small rounded shoulder joint anchoring wing
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -4; dx <= 7; dx++) {
        const d = Math.hypot(dx / 6.0, dy / 5.5);
        if (d <= 1.0) {
          setPx(rootX + dx + 2, rootY - 1 + dy, dx + dy < -2 ? 5 : (dy > 2 ? 2 : 4));
        }
      }
    }

    // Yellow-green upward double chevron arrows bouncing rhythmically
    const bounce1 = Math.max(0, Math.sin(phase * 2));
    const bounce2 = Math.max(0, Math.sin(phase * 2 - 0.85));
    drawChevron(49, 41 - Math.round(bounce1 * 3.5), bounce1);
    drawChevron(49, 28 - Math.round(bounce2 * 3.5), bounce2);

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
return spdup_16bit;
},
function(){
const atkdown_16bit = (() => {
  // 攻撃力低下　12fps・42コマ
  const S = 68;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 18, 30],      // 1: K deep dark plum-charcoal outline
    [76, 80, 92],      // 2: blade deep dull shadow
    [118, 122, 134],   // 3: blade weathered gray
    [164, 168, 180],   // 4: blade faded edge
    [66, 62, 72],      // 5: dark guard iron
    [102, 98, 112],    // 6: worn guard bevel
    [54, 34, 36],      // 7: dark grip
    [54, 24, 82],      // 8: arrow deep edge shadow
    [104, 48, 152],    // 9: arrow dark purple mid
    [154, 86, 206],    // 10: arrow lit upper bevel
    [198, 146, 236],   // 11: dull violet flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawDownChevron(cx, cy, glow) {
    const cMain = glow > 0.6 ? 11 : (glow > 0.25 ? 10 : 9);
    for (let dx = -9; dx <= 9; dx++) {
      const botY = Math.round(cy - Math.abs(dx) * 0.84);
      for (let t = 0; t <= 4; t++) {
        let c = cMain;
        if (t === 0) c = 8;
        else if (t === 4) c = glow > 0.4 ? 11 : 10;
        setPx(cx + dx, botY - t, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // Subtle heavy droop tilt on matching-scale cracked gray sword
    const droop = 0.5 + 0.5 * Math.sin(phase - 0.5);
    const ang = -Math.PI / 4 + droop * 0.14;
    const dirX = Math.cos(ang), dirY = Math.sin(ang);
    const prpX = -Math.sin(ang), prpY = Math.cos(ang);
    const ox = 11.5, oy = 53.0;

    for (let a = 12; a <= 50; a += 0.5) {
      const hw = a > 39 ? 4.8 * Math.max(0, 1 - (a - 39) / 11.5) : 4.8;
      for (let p = -hw; p <= hw; p += 0.5) {
        if (a > 26 && a < 30 && p > 2.0) continue;
        if (a > 34 && a < 37 && p < -2.4) continue;
        const px = ox + dirX * a + prpX * p;
        const py = oy + dirY * a + prpY * p;
        let c = 3;
        if (Math.abs(p) < 0.75 && a < 38) c = 2;
        else if (p > 0.8) c = 2;
        else if (p < -1.0) c = 4;
        const crack = Math.abs((a - 28.0) - p * 0.9);
        if (crack < 0.7 && p > -2.8 && p < 3.5) c = 1;
        setPx(px, py, c);
      }
    }

    for (let p = -9.5; p <= 9.5; p += 0.5) {
      for (let a = 9.5; a <= 12.6; a += 0.5) {
        setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, p < -3 ? 6 : 5);
      }
    }
    for (let a = 1.5; a <= 9.0; a += 0.5) {
      for (let p = -2.4; p <= 2.4; p += 0.5) {
        setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, 7);
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.0) setPx(ox + dx, oy + dy, dx + dy < 0 ? 6 : 5);
      }
    }

    const sinkTop = Math.max(0, Math.sin(phase));
    const sinkBot = Math.max(0, Math.sin(phase - 0.9));
    drawDownChevron(50, 29 + Math.round(sinkTop * 3.8), sinkTop);
    drawDownChevron(50, 44 + Math.round(sinkBot * 3.8), sinkBot);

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
return atkdown_16bit;
},
function(){
const defdown_16bit = (() => {
  // 防御力低下　12fps・42コマ
  const S = 68;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 16, 36],      // 1: K crisp dark slate-plum outline
    // Dull blue-slate chipped shield
    [32, 42, 74],      // 2: rim deep shadow
    [56, 70, 108],     // 3: worn dull rim
    [94, 110, 148],    // 4: worn steel top bevel
    [22, 34, 68],      // 5: shield dark navy shadow
    [38, 56, 104],     // 6: muted dark blue face
    [60, 82, 134],     // 7: faded blue left sheen
    // Crack glow (dark violet pulse)
    [118, 62, 178],    // 8: eerie crack dim glow
    [168, 108, 224],   // 9: crack faint highlight
    // Purple downward double arrows
    [62, 26, 94],      // 10: arrow deep shadow
    [122, 56, 176],    // 11: arrow purple body
    [176, 108, 228],   // 12: arrow bright edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function shieldHalfWidth(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.08) return 11.5 + v * 42;
    if (v < 0.42) return 15.0;
    const t = (v - 0.42) / 0.58;
    return 15.0 * Math.pow(Math.max(0, 1 - t), 0.72);
  }

  function drawDownChevron(cx, cy, lit) {
    const cMain = lit ? 12 : 11;
    for (let dx = -7; dx <= 7; dx++) {
      const botY = Math.round(cy - Math.abs(dx) * 0.85);
      for (let t = 0; t <= 4; t++) {
        let c = cMain;
        if (t === 0) c = 10;
        else if (t === 4 && lit) c = 12;
        setPx(cx + dx, botY - t, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const sx = 24.5;
    const topY = 11;
    const shH = 45;
    const crackGlow = 0.5 + 0.5 * Math.sin(phase * 2);

    // 1. Chipped dark-blue heraldic shield with dark jagged crack
    for (let y = topY; y <= topY + shH; y++) {
      const v = (y - topY) / shH;
      const hw = shieldHalfWidth(v);
      if (hw < 0.3) continue;
      for (let x = Math.ceil(sx - hw); x <= Math.floor(sx + hw); x++) {
        const dx = x - sx;
        // Upper-right edge chip bite
        if (dx > 6.5 && dx < 14.5 && v > 0.04 && v < 0.25 && Math.hypot(dx - 13.5, (v - 0.14) * 38) < 6.2) continue;
        // Lower-left nick
        if (dx < -9 && v > 0.52 && v < 0.64) continue;
        const ad = Math.abs(dx);
        const rim = ad > hw - 3.2 || v < 0.085 || v > 0.90;
        let c;
        if (rim) c = (dx < 0 && v < 0.6) ? 4 : (dx > hw * 0.3 || v > 0.6 ? 2 : 3);
        else c = dx < 0 ? (dx > -2.5 ? 7 : 6) : 5;
        setPx(x, y, c);
      }
    }

    // Jagged diagonal fracture line across shield face pulsing darkly
    const crackPts = [
      [33, 21], [31, 24], [29, 26], [30, 30], [27, 33], [26, 37], [24, 40], [22, 43],
    ];
    for (let i = 0; i < crackPts.length - 1; i++) {
      const [x0, y0] = crackPts[i], [x1, y1] = crackPts[i + 1];
      const steps = 8;
      for (let s = 0; s <= steps; s++) {
        const px = Math.round(x0 + ((x1 - x0) * s) / steps);
        const py = Math.round(y0 + ((y1 - y0) * s) / steps);
        setPx(px, py, crackGlow > 0.62 ? 9 : 1);
        setPx(px + 1, py, crackGlow > 0.35 ? 8 : 1);
        setPx(px - 1, py, 1);
      }
    }
    // Small side hairline crack
    setPx(30, 30, 1); setPx(32, 31, crackGlow > 0.6 ? 8 : 1); setPx(34, 33, 1);

    // 2. Purple downward double arrows sinking & blinking dimly
    const sink1 = Math.max(0, Math.sin(phase));
    const sink2 = Math.max(0, Math.sin(phase - 0.85));
    drawDownChevron(50, 28 + Math.round(sink1 * 3.5), sink1 > 0.55);
    drawDownChevron(50, 42 + Math.round(sink2 * 3.5), sink2 > 0.55);

    // Crisp 1px outline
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
return defdown_16bit;
},
function(){
const burnstatus_16bit = (() => {
  // 燃焼状態　12fps・36コマ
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
    [48, 12, 16],      // 1: K crisp deep crimson-black outline
    [136, 18, 24],     // 2: deep crimson edge
    [206, 36, 26],     // 3: bold crimson outer flame
    [244, 102, 22],    // 4: vivid fiery orange
    [255, 178, 36],    // 5: bright amber-gold
    [255, 232, 104],   // 6: pale lemon core
    [255, 255, 238],   // 7: pulsing pure white heart
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function drawLobe(bx, by, h, bw, sway, ph, boost) {
    for (let j = 0; j <= h; j++) {
      const v = j / h;
      const y = by - j;
      const cx = bx + Math.sin(v * 4.8 - ph * 2) * sway * Math.pow(v, 0.9);
      const hw = bw * Math.sin(Math.pow(1 - v, 0.65) * Math.PI * 0.56);
      if (hw < 0.35) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const d = Math.abs(x - cx) / Math.max(0.5, hw);
        const heat = (1 - d * 0.85) * (1 - v * 0.65) + boost;
        let c = 2;
        if (heat > 0.78) c = 6;
        else if (heat > 0.56) c = 5;
        else if (heat > 0.34) c = 4;
        else if (heat > 0.14) c = 3;
        setPx(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const by = 45.0;

    // 1. Plump rounded burning flame bowl base
    for (let dy = -13; dy <= 14; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        const nx = dx / 16.5, ny = dy / 13.5;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        let c = 3;
        if (d < 0.36) c = 6;
        else if (d < 0.60) c = 5;
        else if (d < 0.82) c = 4;
        else if (ny > 0.45) c = 2;
        setPx(cx + dx, by + dy, c);
      }
    }

    // 2. Vigorous swaying flame tips left, right, center
    const swayM = Math.sin(phase * 2) * 3.8;
    const swayL = -2.4 + Math.cos(phase * 2 + 0.7) * 2.5;
    const swayR = 2.4 - Math.sin(phase * 2 + 0.4) * 2.5;

    drawLobe(cx - 10, by - 2, 22 + Math.sin(phase * 3) * 2.5, 7.6, swayL, phase + 0.6, 0.02);
    drawLobe(cx + 10, by - 2, 21 + Math.cos(phase * 3) * 2.5, 7.6, swayR, phase + 1.5, 0.02);
    drawLobe(cx,      by - 1, 32 + Math.sin(phase * 2) * 2.8, 10.6, swayM, phase, 0.16);

    // 3. Strongly pulsing bright white inner core
    const pulse = 0.5 + 0.5 * Math.cos(phase * 3);
    const coreR = 5.4 + pulse * 2.4;
    for (let dy = -Math.ceil(coreR + 1); dy <= Math.ceil(coreR + 1); dy++) {
      for (let dx = -Math.ceil(coreR); dx <= Math.ceil(coreR); dx++) {
        const d = Math.hypot(dx, dy * 0.82);
        if (d <= coreR * 0.68) setPx(cx + dx, by + 2 + dy, 7);
        else if (d <= coreR) setPx(cx + dx, by + 2 + dy, 6);
      }
    }

    // 4. Two small dancing embers rising above the flame
    for (let i = 0; i < 2; i++) {
      const u = (t / N + i * 0.5) % 1;
      const ex = cx + (i === 0 ? -11 : 12) + Math.sin(u * TAU * 2) * 2.5;
      const ey = 25 - u * 16;
      setPx(ex, ey, 7);
      setPx(ex - 1, ey, 5);
      setPx(ex + 1, ey, 5);
      setPx(ex, ey - 1, 5);
      setPx(ex, ey + 1, 4);
      if (u < 0.65) {
        setPx(ex, ey + 2, 3);
      }
    }

    // Crisp 1px deep crimson-black outline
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
return burnstatus_16bit;
},
function(){
const freezestatus_16bit = (() => {
  // 凍結状態　12fps・36コマ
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
    [16, 36, 74],      // 1: K crisp deep frost-navy outline
    [28, 92, 178],     // 2: deep sapphire ice shadow
    [54, 152, 232],    // 3: crisp sky-ice blue
    [122, 212, 252],   // 4: pale glacial cyan
    [206, 244, 255],   // 5: bright frost rim
    [255, 255, 255],   // 6: pure white frost pattern / chill specks
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function hexDist(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax, ax * 0.5 + ay * 0.866025);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Chilly micro-shiver left-right
    const shiver = (t % 4 === 0 || t % 4 === 2) ? 0 : (t % 4 === 1 ? -1 : 1);
    const cx = 33.5 + shiver;
    const cy = 33.5;

    // 1. Sharp pointed hexagonal ice crystal body (taller vertical crystal tips)
    for (let y = 7; y <= 60; y++) {
      for (let x = 10; x <= 57; x++) {
        const dx = x - cx, dy = y - cy;
        // Elongated pointy hexagonal prism silhouette
        const dPrism = Math.max(Math.abs(dx) / 18.0, (Math.abs(dx) * 0.65 + Math.abs(dy) * 0.52) / 19.5);
        // Side crystal spikes jutting horizontally slightly
        if (dPrism > 1.0) continue;
        // Sharp 3D faceted crystal bevel shading
        const ang = Math.atan2(dy, dx);
        const facet = Math.floor((((ang + Math.PI) / TAU) * 6)) % 2;
        const edge = dPrism > 0.84;
        let c = 3;
        if (edge) {
          c = (dx < 0 && dy < 0) ? 5 : (dx > 0 && dy > 0 ? 2 : 4);
        } else if (dx < 0 && dy < 0) {
          c = facet ? 5 : 4;
        } else if (dx > 0 && dy > 0) {
          c = facet ? 2 : 3;
        } else {
          c = facet ? 4 : 3;
        }
        setPx(x, y, c);
      }
    }

    // 2. Inner crisp white frost hexagonal star pattern inside crystal
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 6;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let r = 0; r <= 12; r += 0.5) {
        const px = cx + ca * r;
        const py = cy + sa * r;
        setPx(px, py, 6);
        if (r === 6 || r === 9) {
          for (const sgn of [-1, 1]) {
            const ba = a + sgn * 0.82;
            for (let b = 1; b <= 3.5; b += 0.5) {
              setPx(px + Math.cos(ba) * b, py + Math.sin(ba) * b, 6);
            }
          }
        }
      }
    }
    // Inner glowing white core hex
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (hexDist(dx, dy) <= 2.2) setPx(cx + dx, cy + dy, 6);
      }
    }

    // 3. Falling tiny white chill motes spilling off the crystal edges
    const chill = [
      { ox: -20, y0: 20, off: 0.05 },
      { ox: 19,  y0: 23, off: 0.35 },
      { ox: -16, y0: 40, off: 0.62 },
      { ox: 17,  y0: 38, off: 0.82 },
      { ox: -7,  y0: 48, off: 0.22 },
      { ox: 8,   y0: 49, off: 0.50 },
    ];
    for (const m of chill) {
      const u = (t / N + m.off) % 1;
      const mx = 33.5 + m.ox + Math.sin(u * TAU) * 1.4;
      const my = m.y0 + u * 12.0;
      if (my > 62) continue;
      if (u < 0.72) {
        setPx(mx, my, 6);
        if (u < 0.45) {
          setPx(mx - 1, my, 5);
          setPx(mx + 1, my, 5);
          setPx(mx, my - 1, 5);
          setPx(mx, my + 1, 5);
        }
      }
    }

    // Crisp 1px deep frost-navy outline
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
return freezestatus_16bit;
},
function(){
const bleedstatus_16bit = (() => {
  // 出血状態　12fps・42コマ
  const S = 68;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 8, 14],       // 1: K crisp near-black crimson outline
    [116, 12, 24],     // 2: deep blood shadow
    [184, 20, 32],     // 3: rich crimson mid
    [234, 48, 52],     // 4: vivid bright red
    [255, 132, 126],   // 5: bright slash glint
    [255, 224, 218],   // 6: crisp specular droplet highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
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
      if (hw < 0.3) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        let c = 3;
        if (nx > 0.35 || ny > 0.85) c = 2;
        else if (nx > -0.62 && nx < -0.18 && ny > 0.45 && ny < 0.72) c = 6;
        else if (nx < 0 && ny < 0.75) c = 4;
        setPx(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 1. Diagonal red slash gash flashing brightly once per cycle
    const flash = t >= 4 && t < 14 ? Math.sin(((t - 4) / 10) * Math.PI) : 0;
    const x0 = 13, y0 = 33;
    const x1 = 55, y1 = 15;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let s = 0; s <= len * 2; s++) {
      const u = s / (len * 2);
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      // Tapered razor gash widest across center
      const hw = 4.6 * Math.sin(u * Math.PI);
      if (hw < 0.3) continue;
      for (let d = -hw; d <= hw; d += 0.5) {
        let c = 3;
        const dn = Math.abs(d) / hw;
        if (dn < 0.28) c = flash > 0.4 ? 6 : 2; // dark open cut crease / bright flash
        else if (dn < 0.56) c = flash > 0.3 ? 5 : 4;
        else if (d > 0) c = 2;
        else c = 3;
        setPx(px + nx * d, py + ny * d, c);
      }
    }

    // 2. Three crimson droplets stretching and falling sequentially underneath the gash
    const drops = [
      { bx: 23, by: 33, r: 4.5, off: 0.00 },
      { bx: 35, by: 28, r: 5.2, off: 0.33 },
      { bx: 46, by: 23, r: 4.3, off: 0.66 },
    ];
    for (const dr of drops) {
      const u = (t / N + dr.off) % 1;
      if (u < 0.42) {
        // Hanging and stretching slowly downward from wound edge
        const p = u / 0.42;
        const stretch = p * 1.1;
        const dy = p * 4.5;
        drawDrop(dr.bx, dr.by + 5 + dy, dr.r * (0.85 + 0.15 * p), stretch);
        // Connecting crimson thread to gash
        for (let ty = dr.by; ty <= dr.by + 4 + dy; ty++) setPx(dr.bx, ty, 3);
      } else {
        // Detach and fall crisply down then fade at bottom
        const p = (u - 0.42) / 0.58;
        const dy = 9.5 + p * p * 22.0;
        const scale = p > 0.78 ? (1 - (p - 0.78) / 0.22) : 1.0;
        if (dr.by + dy < 59 && scale > 0.35) {
          drawDrop(dr.bx, dr.by + dy, dr.r * scale, 0.35);
        }
      }
    }

    // Crisp 1px deep crimson-black outline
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
return bleedstatus_16bit;
},
function(){
const cursestatus_16bit = (() => {
  // 呪い状態　12fps・48コマ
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
    [20, 10, 26],      // 1: K near-black outline
    // Dark purple mystic vertical eye aura & iris
    [48, 22, 74],      // 2: deep plum outer eye
    [92, 42, 134],     // 3: mystic dark violet iris shade
    [152, 76, 198],    // 4: vivid amethyst iris
    [224, 152, 248],   // 5: bright pale violet sclera/glint
    [255, 242, 255],   // 6: crisp eye glint
    // Orbiting 3 crimson talisman slips (decorative diamond border only, NO text/punctuation!)
    [118, 20, 32],     // 7: slip edge shadow
    [194, 38, 46],     // 8: crimson talisman paper
    [244, 112, 92],    // 9: glowing slip highlight
    [255, 226, 178],   // 10: cream decorative border motif
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawTalisman(cx, cy, lit) {
    // Small vertical crimson charm slip with decorative inner diamond frame (no letters!)
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        let c = lit ? 9 : 8;
        if (dx === 4 || dy === 6) c = 7;
        // Decorative cream double frame border + center diamond seal
        if (Math.abs(dx) === 2 && Math.abs(dy) <= 4) c = 10;
        if (Math.abs(dy) === 4 && Math.abs(dx) <= 2) c = 10;
        if (Math.abs(dx) + Math.abs(dy) === 2) c = 10;
        if (dx === 0 && dy === 0) c = 7;
        setPx(cx + dx, cy + dy, c);
      }
    }
    // Crisp dark border around talisman
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) === 5 && Math.abs(dy) === 7) continue;
        if (Math.abs(dx) === 5 || Math.abs(dy) === 7) {
          const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
          if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2 && grid[iy * S + ix] !== 0) {
            grid[iy * S + ix] = 1;
          }
        }
      }
    }
  }

  function drawCurseEye(cx, cy, openFrac) {
    const halfH = 19.0;
    const maxW = 12.2 * openFrac;
    for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
      const v = Math.abs(dy) / halfH;
      const hw = maxW * Math.pow(Math.max(0, 1 - v * v), 0.72);
      if (hw < 0.35) continue;
      for (let dx = -Math.ceil(hw + 1); dx <= Math.ceil(hw + 1); dx++) {
        const ad = Math.abs(dx);
        if (ad > hw + 0.9) continue;
        if (ad > hw) {
          setPx(cx + dx, cy + dy, 2);
          continue;
        }
        const dIris = Math.hypot(dx / Math.max(2, maxW * 0.76), dy / 10.2);
        let c = 5;
        if (dIris < 0.98) {
          if (Math.abs(dx) < Math.max(1.0, 2.0 * openFrac * (1 - Math.abs(dy) / 9.2)) && Math.abs(dy) < 9.2) {
            c = 1;
          } else if (dIris > 0.74) {
            c = 3;
          } else {
            c = 4;
          }
        } else {
          c = Math.abs(dx) > hw - 1.8 ? 2 : 5;
        }
        if (dx === -2 && dy === -4) c = 6;
        if (dx === -3 && dy === -3) c = 6;
        setPx(cx + dx, cy + dy, c);
      }
    }
    for (let k = -1; k <= 1; k++) {
      setPx(cx + k * 4, cy - 19 - (k === 0 ? 1 : 0), 2);
      setPx(cx + k * 4, cy + 19 + (k === 0 ? 1 : 0), 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;

    const open = 0.76 + 0.24 * Math.cos(phase);

    const slips = [];
    for (let i = 0; i < 3; i++) {
      const ang = phase + (i * TAU) / 3 - 0.5;
      const rx = 20.5;
      const ry = 10.5;
      slips.push({
        x: cx + Math.cos(ang) * rx,
        y: cy + Math.sin(ang) * ry,
        z: Math.sin(ang),
        lit: Math.sin(phase * 3 + i * 2.1) > 0.35,
      });
    }

    for (const s of slips) if (s.z < 0) drawTalisman(s.x, s.y, s.lit);
    drawCurseEye(cx, cy, open);
    for (const s of slips) if (s.z >= 0) drawTalisman(s.x, s.y, s.lit);

    // Crisp 1px near-black outline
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
return cursestatus_16bit;
},
function(){
const toxicstatus_16bit = (() => {
  // 猛毒状態　12fps・48コマ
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
    [22, 16, 36],      // 1: K deep dark-purple/green outline
    // Vivid toxic green bubbles
    [18, 92, 34],      // 2: bubble deep toxic shade
    [42, 164, 52],     // 3: bubble vivid green
    [118, 228, 72],    // 4: bubble bright lime highlight
    [214, 255, 164],   // 5: pale lime rim sheen
    [255, 255, 255],   // 6: pure white gloss dot / pop ring
    // Rising purple swirling toxin wisps
    [72, 28, 128],     // 7: wisp deep violet edge
    [138, 62, 212],    // 8: wisp vivid purple
    [206, 134, 248],   // 9: wisp pale lavender highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawBubble(cx, cy, r, popU) {
    if (popU > 0.0) {
      // White bursting ring and droplets when popping
      const br = r * (1.0 + popU * 0.42);
      const steps = 36;
      for (let i = 0; i < steps; i++) {
        if (i % 3 === 0 && popU > 0.4) continue;
        const a = (i / steps) * TAU;
        setPx(cx + Math.cos(a) * br, cy + Math.sin(a) * br, popU < 0.5 ? 6 : 5);
      }
      return;
    }
    const ri = Math.ceil(r + 1);
    // Internal dark ring separating overlapping bubbles
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.85 || d <= r - 0.1) continue;
        const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
        if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3 && grid[iy * S + ix] >= 3) {
          grid[iy * S + ix] = 1;
        }
      }
    }
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / r, ny = dy / r;
        const lit = -(nx * 0.5 + ny * 0.7);
        let c = 3;
        if (lit < -0.35 || d > r - 1.1) c = 2;
        else if (lit > 0.3) c = 4;
        if (Math.hypot(nx + 0.36, ny + 0.38) < 0.28) c = 6;
        else if (Math.hypot(nx + 0.28, ny + 0.28) < 0.46) c = 5;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawWisp(baseX, phase, amp, offY) {
    for (let j = 0; j <= 34; j++) {
      const u = j / 34;
      const y = offY - j;
      if (y < 7) continue;
      const x = baseX + Math.sin(u * TAU * 1.4 - phase * 2) * amp;
      const r = (1 - u * 0.55) * 2.0 + 0.5;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(x + dx, y + dy, d < r * 0.45 ? 9 : (d < r * 0.8 ? 8 : 7));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // 1. Two sinuous rising purple toxin swirl wisps behind & weaving around bubbles
    drawWisp(24, phase, 4.8, 42);
    drawWisp(43, phase + 1.8, -4.6, 40);

    // 2. Large and small toxic green bubbles alternating swell -> white pop!
    const uBig = (t / N) % 1;
    const uSml = (t / N + 0.5) % 1;

    const bigPop = uBig > 0.80 ? (uBig - 0.80) / 0.20 : 0;
    const bigR = uBig <= 0.80 ? 9.6 + Math.sin((uBig / 0.80) * Math.PI * 0.85) * 4.4 : 13.0;

    const smlPop = uSml > 0.80 ? (uSml - 0.80) / 0.20 : 0;
    const smlR = uSml <= 0.80 ? 6.8 + Math.sin((uSml / 0.80) * Math.PI * 0.85) * 3.4 : 9.4;

    drawBubble(26.5, 42.5, bigR, bigPop);
    drawBubble(43.5, 36.0, smlR, smlPop);

    // Crisp 1px tiny static base droplet linking them
    drawBubble(35.5, 51.0, 4.0 + Math.sin(phase * 2) * 0.6, 0);

    // Crisp 1px outline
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
return toxicstatus_16bit;
},
function(){
const invincible_16bit = (() => {
  // 無敵状態　12fps・48コマ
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
    [28, 22, 46],      // 1: K crisp dark indigo outline
    // Round steel/cobalt recessed shield backing
    [32, 48, 96],      // 2: recessed dark blue
    [54, 82, 152],     // 3: bright inner face
    [108, 148, 214],   // 4: inner bevel highlight
    // 7 vivid rainbow border hues
    [244, 72, 72],     // 5: red
    [255, 154, 48],    // 6: orange
    [255, 226, 62],    // 7: yellow
    [72, 226, 108],    // 8: green
    [68, 218, 248],    // 9: cyan
    [78, 122, 255],    // 10: blue
    [188, 96, 250],    // 11: violet
    // Golden 5-pointed rotating star
    [164, 96, 16],     // 12: star bronze shadow
    [232, 174, 34],    // 13: star rich gold
    [255, 224, 74],    // 14: star bright lemon
    [255, 255, 232],   // 15: star dazzling white specular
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

    // 1. Round shield with 7-color smoothly circling rainbow aura rim
    for (let y = 6; y <= S - 7; y++) {
      for (let x = 6; x <= S - 7; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        let c = 2;
        if (d > R - 5.2) {
          const ang = (Math.atan2(dy, dx) - phase + TAU * 2) % TAU;
          const band = Math.floor((ang / TAU) * 7) % 7;
          c = 5 + band;
        } else if (d > R - 6.6) {
          c = 1; // crisp dark rim separating rainbow ring from inner shield
        } else if (d > R - 8.2) {
          c = -(dx + dy) > 0 ? 4 : 2;
        } else {
          c = d < R * 0.45 ? 3 : 2;
        }
        grid[y * S + x] = c;
      }
    }

    // White shimmer dot racing around rainbow edge
    const glintX = Math.round(cx + Math.cos(phase) * (R - 2.6));
    const glintY = Math.round(cy + Math.sin(phase) * (R - 2.6));
    grid[glintY * S + glintX] = 15;
    grid[(glintY - 1) * S + glintX] = 15;
    grid[glintY * S + (glintX - 1)] = 15;

    // 2. Central slowly rotating 3D faceted golden 5-point star
    const rot = phase * 0.4; // smooth slow rotation? wait make loop seamless: 1/5 turn!
    const loopRot = (t / N) * (TAU / 5);
    const outerR = 14.5;
    const innerR = 6.6;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = loopRot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? outerR : innerR;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    void rot;

    // Outline around star first so it gleams boldly against inner shield
    for (let y = 16; y <= 51; y++) {
      for (let x = 16; x <= 51; x++) {
        if (insidePoly(x, y, pts)) continue;
        if (insidePoly(x - 1, y, pts) || insidePoly(x + 1, y, pts) ||
            insidePoly(x, y - 1, pts) || insidePoly(x, y + 1, pts)) {
          grid[y * S + x] = 1;
        }
      }
    }

    for (let y = 17; y <= 50; y++) {
      for (let x = 17; x <= 50; x++) {
        if (!insidePoly(x, y, pts)) continue;
        const dx = x - cx, dy = y - cy;
        const relA = Math.atan2(dy, dx) - loopRot + Math.PI / 2;
        const normA = ((relA % TAU) + TAU) % TAU;
        const wedge = Math.floor((normA / TAU) * 10);
        const lit = (wedge % 2 === 0 ? 0.25 : -0.25) - (dx * 0.35 + dy * 0.55) / outerR;
        const d = Math.hypot(dx, dy);
        let c = 13;
        if (d < 4.4) c = 15;
        else if (lit > 0.25) c = 14;
        else if (lit < -0.28) c = 12;
        grid[y * S + x] = c;
      }
    }

    // Crisp 1px dark indigo outline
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
return invincible_16bit;
},
function(){
const invisiblestatus_16bit = (() => {
  // 透明化状態　12fps・48コマ（alpha 0/255 のみ・市松ディザーで透け表現）
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty (alpha 0)
    [20, 48, 92],      // 1: K deep navy outline around dashed segments
    [48, 128, 214],    // 2: cyan-blue dashed edge shadow
    [96, 194, 248],    // 3: crisp light-blue dashed outline
    [186, 234, 255],   // 4: pale icy blue silhouette dither
    [238, 250, 255],   // 5: pure frost highlight dither
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inSilhouette(x, y) {
    // Simple clear humanoid bust-to-legs icon (head + rounded torso + twin legs)
    const cx = 33.5;
    // Head
    if (Math.hypot(x - cx, y - 19.5) <= 8.2) return true;
    // Rounded shoulders & torso
    if (y >= 29 && y <= 46) {
      const u = (y - 29) / 17;
      const hw = u < 0.35 ? 10.5 + (u / 0.35) * 4.5 : 15.0 - ((u - 0.35) / 0.65) * 4.2;
      if (Math.abs(x - cx) <= hw) return true;
    }
    // Two legs / feet
    if (y >= 46 && y <= 57) {
      if (x >= 23 && x <= 31) return true;
      if (x >= 36 && x <= 44) return true;
    }
    return false;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // Fade wave: 0 = clearer/denser silhouette, 1 = very sparse/faded checkerboard
    const fade = 0.5 - 0.5 * Math.cos(phase);

    // Build solid mask first to extract clean ordered border pixels
    const mask = new Uint8Array(S * S);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 14; x < S - 14; x++) {
        if (inSilhouette(x, y)) mask[y * S + x] = 1;
      }
    }

    // 1. Dithered translucent-look interior (strictly alpha 0 or 255!)
    for (let y = 8; y < S - 8; y++) {
      for (let x = 14; x < S - 14; x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;
        // Checker / ordered 4x4 threshold for retro pixel fade-out
        const bayer = ((x & 1) * 2 + (y & 1)) * 0.25 + (((x >> 1) & 1) + ((y >> 1) & 1) * 2) * 0.0625;
        const keep = fade < 0.72 ? (bayer >= fade * 0.92) : (bayer > 0.72);
        if (!keep) continue;
        const lit = -((x - 33.5) * 0.5 + (y - 30) * 0.5) / 20;
        let c = 4;
        if (lit > 0.3) c = 5;
        else if (lit < -0.25) c = 3;
        grid[idx] = c;
      }
    }

    // 2. Flowing dashed sky-blue outline (marching dashes around silhouette contour)
    const march = Math.floor(t / 2);
    for (let y = 7; y < S - 7; y++) {
      for (let x = 13; x < S - 13; x++) {
        const idx = y * S + x;
        if (mask[idx]) continue;
        const touch = mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S];
        if (!touch) continue;
        // Marching dash pattern along perimeter angle/coord
        const dashPhase = Math.floor((x + y + march) / 2.2) % 3;
        if (dashPhase === 0) continue; // crisp open gap in dashed outline
        const isLight = (y < 36 && x < 38);
        grid[idx] = isLight ? 3 : 2;
        // Thicken dash slightly for strong readability against light background
        const dxN = mask[idx - 1] ? 1 : (mask[idx + 1] ? -1 : 0);
        const dyN = mask[idx - S] ? 1 : (mask[idx + S] ? -1 : 0);
        const ox = x + dxN, oy = y + dyN;
        if (ox >= 3 && ox < S - 3 && oy >= 3 && oy < S - 3 && !mask[oy * S + ox]) {
          grid[oy * S + ox] = isLight ? 3 : 2;
        }
      }
    }

    // 3. Crisp 1px deep navy outline ONLY around the dashed border pixels (leaves interior dither airy!)
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0 || mask[idx]) continue;
        const nearDash =
          grid[idx - 1] === 2 || grid[idx - 1] === 3 ||
          grid[idx + 1] === 2 || grid[idx + 1] === 3 ||
          grid[idx - S] === 2 || grid[idx - S] === 3 ||
          grid[idx + S] === 2 || grid[idx + S] === 3;
        if (nearDash) out[idx] = 1;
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
return invisiblestatus_16bit;
}
]);
