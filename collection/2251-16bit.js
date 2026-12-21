window.pixelBatch("2251-16bit",[
function(){
const auraflare_16bit = (() => {
  // 闘気オーラ　12fps・36コマ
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
    [48, 12, 18],      // 1: K deep crimson-black outline
    [118, 16, 26],     // 2: dark ruby outer flame
    [186, 30, 28],     // 3: crimson mid flame
    [234, 72, 24],     // 4: blazing scarlet-orange
    [248, 134, 24],    // 5: bright amber flame
    [255, 198, 48],    // 6: vivid golden aura
    [255, 240, 128],   // 7: pale lemon inner core
    [255, 255, 232],   // 8: white-gold intense core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawTongue(baseX, baseY, height, baseW, sway, phase, tierBias) {
    const hInt = Math.ceil(height);
    for (let j = 0; j <= hInt; j++) {
      const v = j / Math.max(1, height);
      const y = baseY - j;
      if (y < 4 || y >= S - 4) continue;
      // Sharp tapered flame contour with sinuous wave rising upward
      const wave = Math.sin(v * 5.2 - phase * 2) * sway * Math.pow(v, 0.85)
        + Math.sin(v * 9.0 - phase * 3 + baseX * 0.1) * sway * 0.25 * v;
      const taper = Math.pow(Math.max(0, 1 - v), 0.72) * (0.85 + 0.15 * Math.sin(v * 8.0 - phase * 2));
      const halfW = baseW * taper;
      if (halfW < 0.35) continue;
      const cx = baseX + wave;
      const xStart = Math.ceil(cx - halfW);
      const xEnd = Math.floor(cx + halfW);
      for (let x = xStart; x <= xEnd; x++) {
        if (x < 4 || x >= S - 4) continue;
        const dNorm = Math.abs(x - cx) / Math.max(0.5, halfW);
        const heat = (1 - dNorm * 0.88) * (1 - v * 0.68) + tierBias;
        let c = 2;
        if (heat > 0.84) c = 8;
        else if (heat > 0.69) c = 7;
        else if (heat > 0.55) c = 6;
        else if (heat > 0.42) c = 5;
        else if (heat > 0.29) c = 4;
        else if (heat > 0.16) c = 3;
        const idx = Math.round(y) * S + x;
        if (c > grid[idx]) grid[idx] = c;
      }
    }
  }

  function drawBaseWave(cx, baseY, rx, ry, phase) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const nx = dx / rx;
        const ny = dy / ry;
        const ripple = Math.sin(nx * 5.0 + phase * 2) * 0.14;
        const d = Math.hypot(nx, ny - ripple);
        if (d > 1.0) continue;
        const y = baseY + dy;
        const x = cx + dx;
        if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) continue;
        const heat = 1 - d * 0.92 + (ny > 0 ? 0.1 : -0.05);
        let c = 2;
        if (heat > 0.78) c = 8;
        else if (heat > 0.62) c = 7;
        else if (heat > 0.46) c = 6;
        else if (heat > 0.30) c = 5;
        else if (heat > 0.15) c = 4;
        else c = 3;
        const idx = Math.round(y) * S + Math.round(x);
        if (c > grid[idx]) grid[idx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const baseY = 55;

    // Back crimson outer tongues (sharp roaring silhouette)
    drawTongue(cx - 13, baseY - 2, 26 + Math.sin(phase * 2 + 0.8) * 5, 7.5, -5.2, phase + 0.5, -0.04);
    drawTongue(cx + 13, baseY - 2, 25 + Math.cos(phase * 2 + 0.3) * 5, 7.5, 5.2, phase + 1.4, -0.04);
    drawTongue(cx - 19, baseY - 5, 16 + Math.sin(phase * 3 + 1.2) * 3.5, 5.0, -4.0, phase + 2.0, -0.08);
    drawTongue(cx + 19, baseY - 5, 17 + Math.cos(phase * 3 + 0.9) * 3.5, 5.0, 4.0, phase + 2.8, -0.08);

    // Outer broad crimson-gold mid flames
    drawTongue(cx - 7.5, baseY - 1, 36 + Math.sin(phase * 2 + 1.5) * 4.5, 9.2, -3.8, phase + 0.9, 0.08);
    drawTongue(cx + 7.5, baseY - 1, 35 + Math.cos(phase * 2 + 1.0) * 4.5, 9.2, 3.8, phase + 1.9, 0.08);

    // Central soaring golden-white spear of ki
    drawTongue(cx, baseY + 1, 45 + Math.sin(phase * 2) * 3.5, 11.5, 2.8, phase, 0.22);

    // Swelling base surge band
    drawBaseWave(cx, baseY - 1, 21, 5, phase);

    // Extra inner blazing heart near base
    drawTongue(cx - 3, baseY + 1, 22 + Math.cos(phase * 3) * 3, 6.2, 1.8, phase + 0.6, 0.3);
    drawTongue(cx + 3, baseY + 1, 20 + Math.sin(phase * 3) * 3, 5.8, -1.8, phase + 2.3, 0.3);

    // Rising golden sparks / embers scattering upward
    const sparks = [
      { ox: -16, sp: 1, off: 0.08, h: 36, sway: -3.2 },
      { ox: -8,  sp: 2, off: 0.32, h: 42, sway: 2.0 },
      { ox: 10,  sp: 1, off: 0.55, h: 38, sway: 3.0 },
      { ox: 18,  sp: 2, off: 0.18, h: 34, sway: -2.4 },
      { ox: -20, sp: 1, off: 0.72, h: 28, sway: -2.5 },
      { ox: 2,   sp: 2, off: 0.84, h: 44, sway: 2.2 },
      { ox: 14,  sp: 1, off: 0.42, h: 40, sway: -1.8 },
    ];
    for (const sk of sparks) {
      const u = ((t / N) * sk.sp + sk.off) % 1;
      const sy = baseY - 10 - u * sk.h;
      const sx = cx + sk.ox + Math.sin(u * TAU + sk.off * 9) * sk.sway;
      if (sy < 5 || sy > S - 5) continue;
      if (u < 0.45) {
        setPx(sx, sy, 8);
        setPx(sx, sy - 1, 6);
        setPx(sx, sy + 1, 5);
        setPx(sx - 1, sy, 6);
        setPx(sx + 1, sy, 6);
      } else if (u < 0.82) {
        setPx(sx, sy, 7);
        setPx(sx, sy - 1, 5);
      } else {
        setPx(sx, sy, 6);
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
return auraflare_16bit;
},
function(){
const manacharge_16bit = (() => {
  // 魔力充填　12fps・48コマ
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
    [22, 14, 52],      // 1: K deep indigo-violet outline
    [52, 28, 128],     // 2: deep violet shadow
    [88, 52, 188],     // 3: rich royal purple
    [130, 88, 232],    // 4: vivid amethyst
    [56, 118, 236],    // 5: cobalt mana blue
    [76, 180, 255],    // 6: bright azure mana
    [156, 232, 255],   // 7: ice cyan sheen
    [250, 252, 255],   // 8: dazzling pure white flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function plotBlob(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.hypot(dx, dy) <= r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawRibbon(phase, armOffset, frontHalf) {
    const cx = 33.5;
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 = bottom wide, 1 = gathered at center core
      const y = 58 - u * 27;
      const rx = 22.5 * Math.pow(1 - u, 0.72) + 2.5;
      const ry = 5.5 * (1 - u * 0.5);
      const ang = armOffset + u * Math.PI * 3.1 - phase * 2;
      const z = Math.sin(ang);
      if (frontHalf ? z < 0 : z >= 0) continue;
      const x = cx + Math.cos(ang) * rx;
      const yy = y + z * ry * 0.55;
      const thick = (frontHalf ? 2.1 : 1.5) * (0.45 + 0.55 * Math.sin(u * Math.PI));
      const cOuter = frontHalf ? (u > 0.5 ? 5 : 3) : 2;
      const cInner = frontHalf ? (u > 0.6 ? 7 : 6) : 4;
      plotBlob(x, yy, thick, cOuter);
      if (thick > 1.1) plotBlob(x, yy - 0.5, thick * 0.52, cInner);
    }
  }

  function drawDiamond(cx, cy, rad, cMain, cCore) {
    const r = Math.max(1, Math.round(rad));
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man <= r) {
          setPx(cx + dx, cy + dy, man <= r - 2 ? cCore : cMain);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const coreY = 27.5;

    // Peak dazzling white pulse near frame 24, smooth swelling base at frame 0
    const wave = 0.5 + 0.5 * Math.cos(phase - 0.25);
    const flash = Math.pow(Math.max(0, Math.sin(phase * 0.5 + 0.55)), 10);
    const coreR = 9.0 + wave * 3.8 + flash * 3.0;

    // 1. Back half of sweeping blue-violet mana ribbons
    drawRibbon(phase, 0, false);
    drawRibbon(phase, Math.PI, false);

    // 2. Central glowing mana core with layered rings + specular flash
    const ri = Math.ceil(coreR + 3);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > coreR) continue;
        const n = d / coreR;
        const lit = -(dx * 0.45 + dy * 0.55) / coreR;
        let c = 5;
        if (flash > 0.45) {
          if (n < 0.72) c = 8;
          else if (n < 0.88) c = 7;
          else c = 6;
        } else {
          if (n < 0.34 + wave * 0.08) c = 8;
          else if (n < 0.58) c = 7;
          else if (n < 0.78) c = 6;
          else if (lit > 0.15) c = 6;
          else if (n > 0.90 && lit < -0.1) c = 3;
          else c = 5;
        }
        setPx(cx + dx, coreY + dy, c);
      }
    }

    // Crisp horizontal/vertical flare spikes when core peaks or swells
    const spLen = Math.round(4 + wave * 5 + flash * 6);
    for (let k = 1; k <= spLen; k++) {
      const c = k <= spLen * 0.45 ? 8 : (k <= spLen * 0.78 ? 7 : 6);
      setPx(cx + coreR * 0.55 + k, coreY, c);
      setPx(cx - coreR * 0.55 - k, coreY, c);
      setPx(cx, coreY - coreR * 0.55 - k, c);
      setPx(cx, coreY + coreR * 0.55 + k, c);
    }

    // 3. Front half of sweeping spiral ribbons
    drawRibbon(phase, 0, true);
    drawRibbon(phase, Math.PI, true);

    // 4. Small diamond mana motes spiraling inward & upward from bottom
    for (let i = 0; i < 8; i++) {
      const u = (t / N + i / 8) % 1;
      const y = 59 - u * 34;
      const rOrbit = 22.5 * Math.pow(1 - u, 0.65) + 4.0;
      const ang = i * 2.1 + u * TAU * 1.4 - phase;
      const x = cx + Math.cos(ang) * rOrbit;
      const yy = y + Math.sin(ang) * 3.8 * (1 - u * 0.5);
      const sz = u > 0.85 ? 1.5 : (i % 2 === 0 ? 3.0 : 2.3);
      const cMain = i % 2 === 0 ? 6 : 4;
      const cCore = u > 0.5 ? 8 : 7;
      drawDiamond(x, yy, sz, cMain, cCore);
    }

    // Crisp 1px deep indigo outline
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
return manacharge_16bit;
},
function(){
const buffup_16bit = (() => {
  // 強化の光輪　12fps・36コマ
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
    [70, 38, 12],      // 1: K deep bronze-brown outline
    [152, 86, 16],     // 2: dark amber edge
    [214, 140, 22],    // 3: rich antique gold
    [248, 198, 44],    // 4: vivid bright gold
    [255, 236, 114],   // 5: pale lemon-gold sheen
    [255, 255, 228],   // 6: crisp ivory-white gleam
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawRingHalf(cx, cy, rx, ry, thick, frontHalf, bright) {
    const steps = 140;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const s = Math.sin(ang);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + s * ry;
      const rInt = Math.ceil(thick);
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          if (Math.hypot(dx, dy) > thick) continue;
          let c = frontHalf ? 4 : 3;
          if (dy < -0.4) c = bright ? 6 : 5;
          else if (dy > 0.6) c = frontHalf ? 3 : 2;
          else if (bright && frontHalf) c = 5;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) continue;
          if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
        }
      }
    }
  }

  function drawStreak(x, yBottom, len, w, shift) {
    for (let j = 0; j <= len; j++) {
      const u = j / Math.max(1, len);
      const y = yBottom - j;
      if (y < 4 || y >= S - 4) continue;
      // Taper cleanly at top and bottom ends
      const env = Math.sin(u * Math.PI);
      const hw = w * env;
      if (hw < 0.3) continue;
      const xi = Math.round(x);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const d = Math.abs(dx) / Math.max(0.5, hw);
        let c = 3;
        if (d < 0.38 && u > 0.25 && u < 0.85) c = 6;
        else if (d < 0.68 || shift > 0.5) c = 5;
        else c = 4;
        const idx = Math.round(y) * S + (xi + dx);
        if (c > grid[idx]) grid[idx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 33.5;

    // Rising vertical buff light streaks behind rings
    const streaks = [
      { x: 18, off: 0.12, len: 28, w: 1.5 },
      { x: 26, off: 0.48, len: 34, w: 2.0 },
      { x: 34, off: 0.25, len: 42, w: 2.5 },
      { x: 42, off: 0.72, len: 32, w: 1.9 },
      { x: 50, off: 0.35, len: 26, w: 1.5 },
    ];

    const ringStates = [];
    for (let i = 0; i < 3; i++) {
      const u = (t / N + i / 3) % 1;
      const y = 55 - u * 40;
      const rx = 18.5 + Math.sin(u * Math.PI) * 5.2;
      const ry = 5.4 + u * 1.1;
      const thick = u > 0.86 ? 1.0 : (u < 0.12 ? 1.2 : 1.75);
      const bright = u > 0.3 && u < 0.78;
      ringStates.push({ y, rx, ry, thick, bright });
    }

    // 1. Back halves of the 3 golden halos
    for (const r of ringStates) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, false, r.bright);

    // 2. Vertical upward streaks piercing upward
    for (const st of streaks) {
      const u = (t / N + st.off) % 1;
      const yBot = 60 - u * 14;
      const shift = Math.sin(u * Math.PI);
      drawStreak(st.x, yBot, st.len * (0.75 + 0.25 * shift), st.w, shift);
    }

    // 3. Front halves of the 3 rising golden halos
    for (const r of ringStates) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, true, r.bright);

    // 4. Tiny upward-popping golden diamond/arrow motes
    const motes = [
      { ox: -21, off: 0.05 }, { ox: -13, off: 0.52 },
      { ox: -4,  off: 0.28 }, { ox: 6,   off: 0.78 },
      { ox: 15,  off: 0.16 }, { ox: 22,  off: 0.62 },
    ];
    for (const m of motes) {
      const u = (t / N + m.off) % 1;
      const mx = cx + m.ox;
      const my = 53 - u * 42;
      if (u < 0.88) {
        setPx(mx, my, 6);
        setPx(mx, my - 1, 5);
        setPx(mx, my + 1, 4);
        if (u > 0.2 && u < 0.7) {
          setPx(mx - 1, my, 5);
          setPx(mx + 1, my, 5);
          setPx(mx, my + 2, 3);
        }
      } else {
        setPx(mx, my, 5);
      }
    }

    // Crisp 1px deep bronze-brown outline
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
return buffup_16bit;
},
function(){
const debuffdown_16bit = (() => {
  // 弱体の暗雲　12fps・48コマ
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
    [22, 12, 34],      // 1: K near-black plum outline
    [48, 28, 70],      // 2: deep gloomy violet
    [76, 48, 104],     // 3: muted plum mid
    [108, 78, 132],    // 4: dusty slate-purple
    [142, 114, 162],   // 5: dull lavender rim
    [176, 152, 194],   // 6: pale muted mist highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawRingHalf(cx, cy, rx, ry, thick, frontHalf) {
    const steps = 130;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const s = Math.sin(ang);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + s * ry;
      const rInt = Math.ceil(thick);
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          if (Math.hypot(dx, dy) > thick) continue;
          let c = frontHalf ? 3 : 2;
          if (dy < -0.5) c = frontHalf ? 5 : 4;
          else if (dy > 0.6) c = 2;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) continue;
          grid[iy * S + ix] = c;
        }
      }
    }
  }

  function drawCloudWisp(cx, cy, rx, ry, cShadow, cMid, cTop) {
    const mx = Math.ceil(rx + 1);
    const my = Math.ceil(ry + 1);
    for (let dy = -my; dy <= my; dy++) {
      for (let dx = -mx; dx <= mx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        let c = cMid;
        if (dy > ry * 0.25) c = cShadow;
        else if (dy < -ry * 0.25 && dx < rx * 0.3) c = cTop;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawHeavyMote(x, y, len) {
    // Sinking downward droplet / heavy arrowhead mote
    setPx(x, y, 5);
    setPx(x, y + 1, 4);
    setPx(x, y + 2, 2);
    if (len >= 2) {
      setPx(x - 1, y, 3);
      setPx(x + 1, y, 3);
      setPx(x, y - 1, 4);
      setPx(x, y - 2, 3);
    }
    if (len >= 3) {
      setPx(x - 1, y - 1, 4);
      setPx(x + 1, y - 1, 3);
      setPx(x, y - 3, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;

    // 3 sinking dark purple rings narrowing as they descend
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const u = (t / N + i / 3) % 1;
      const y = 13 + u * 41;
      const rx = 22.8 - u * 7.8;
      const ry = 6.2 - u * 1.4;
      const thick = u > 0.85 ? 1.1 : 1.9;
      rings.push({ y, rx, ry, thick });
    }

    // 1. Back half of sinking halos
    for (const r of rings) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, false);

    // 2. Heavy dark mist puffs drifting slowly across mid/bottom
    const wisps = [
      { ox: -14, oy: 24, rx: 7.5, ry: 4.5, ph: 0.2 },
      { ox: 12,  oy: 30, rx: 8.0, ry: 4.8, ph: 1.8 },
      { ox: -4,  oy: 38, rx: 9.0, ry: 5.0, ph: 3.1 },
      { ox: 14,  oy: 44, rx: 6.2, ry: 3.8, ph: 4.5 },
      { ox: -15, oy: 45, rx: 6.0, ry: 3.5, ph: 5.2 },
    ];
    for (const w of wisps) {
      const dx = Math.sin(phase + w.ph) * 2.5;
      const dy = Math.cos(phase + w.ph) * 1.8;
      const breathe = 0.88 + 0.16 * Math.sin(phase * 2 + w.ph);
      drawCloudWisp(cx + w.ox + dx, w.oy + dy, w.rx * breathe, w.ry * breathe, 2, 3, 4);
    }

    // 3. Heavy sinking gray-purple downward motes
    const motes = [
      { ox: -17, off: 0.05, sz: 2 },
      { ox: -9,  off: 0.38, sz: 3 },
      { ox: -1,  off: 0.14, sz: 3 },
      { ox: 7,   off: 0.62, sz: 2 },
      { ox: 15,  off: 0.26, sz: 3 },
      { ox: 20,  off: 0.78, sz: 2 },
      { ox: -12, off: 0.70, sz: 2 },
    ];
    for (const m of motes) {
      const u = (t / N + m.off) % 1;
      const my = 12 + u * 43;
      const mx = cx + m.ox + Math.sin(u * TAU + m.off * 6) * 1.1;
      drawHeavyMote(mx, my, u > 0.8 ? 1 : m.sz);
    }

    // 4. Front half of sinking rings overlapping mist
    for (const r of rings) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, true);

    // 5. Crisp near-black plum outline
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
return debuffdown_16bit;
},
function(){
const reviveglow_16bit = (() => {
  // 蘇生の光　12fps・48コマ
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
    [106, 74, 28],     // 1: K warm antique bronze outline (keeps white pillar crisp)
    [194, 152, 66],    // 2: warm golden edge band
    [238, 206, 114],   // 3: pale honey gold
    [252, 236, 178],   // 4: soft cream glow
    [255, 252, 232],   // 5: sunlit ivory
    [255, 255, 255],   // 6: pure white center
    [186, 202, 224],   // 7: feather cool soft shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawRingHalf(cx, cy, rx, ry, thick, frontHalf) {
    const steps = 130;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const s = Math.sin(ang);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + s * ry;
      const rInt = Math.ceil(thick);
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          if (Math.hypot(dx, dy) > thick) continue;
          let c = frontHalf ? 4 : 3;
          if (dy < -0.3) c = 6;
          else if (dy > 0.6) c = 2;
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawFeather(cx, cy, flip, tilt) {
    // Crisp tiny white feather rising gently
    const cT = Math.cos(tilt), sT = Math.sin(tilt);
    const pts = [
      [0, -3, 6], [0, -2, 6], [1 * flip, -2, 6],
      [-1 * flip, -1, 6], [0, -1, 6], [1 * flip, -1, 5],
      [-1 * flip, 0, 5], [0, 0, 6], [1 * flip, 0, 7],
      [0, 1, 7], [-1 * flip, 1, 7],
      [0, 2, 7], [0, 3, 2],
    ];
    for (const [lx, ly, col] of pts) {
      const rx = lx * cT - ly * sT;
      const ry = lx * sT + ly * cT;
      setPx(cx + rx, cy + ry, col);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const pulse = 0.5 + 0.5 * Math.sin(phase);

    // 1. Back halves of two gentle rising halos
    const r1u = (t / N) % 1;
    const r2u = (t / N + 0.5) % 1;
    const r1y = 54 - r1u * 38;
    const r2y = 54 - r2u * 38;
    const r1x = 18.5 + r1u * 5.0;
    const r2x = 18.5 + r2u * 5.0;
    drawRingHalf(cx, r1y, r1x, 5.2, 1.5, false);
    drawRingHalf(cx, r2y, r2x, 5.2, 1.5, false);

    // 2. Soft pure-white and pale-gold pillar filling upward from bottom
    for (let y = 7; y <= 57; y++) {
      const u = (57 - y) / 50; // 0 = base, 1 = top
      // Gently widens toward bottom and flares softly at top crown
      const baseFlare = Math.pow(Math.max(0, 1 - u), 1.8) * 6.5;
      const topFlare = Math.pow(u, 3.0) * 3.0;
      const hw = 10.5 + baseFlare + topFlare + Math.sin(phase + u * 2.5) * 1.1;
      const maxX = Math.floor(cx + hw);
      const minX = Math.ceil(cx - hw);
      // Rounded dome cap at very top so it reads as soft light, no hard cut
      if (u > 0.94 && Math.abs(Math.sin(phase * 2)) < 0.2 && y === 7) continue;
      for (let x = minX; x <= maxX; x++) {
        const d = Math.abs(x - cx) / Math.max(1, hw);
        let c = 2;
        if (d < 0.36 - u * 0.08 + pulse * 0.08) c = 6;
        else if (d < 0.62) c = 5;
        else if (d < 0.80) c = 4;
        else if (d < 0.92) c = 3;
        else c = 2;
        // Soft rounded ends
        if (u > 0.90 && d > 0.65) continue;
        if (u < 0.05 && d > 0.88) continue;
        setPx(x, y, c);
      }
    }

    // Subtle rising shimmer bands inside the pillar
    for (let b = 0; b < 3; b++) {
      const bu = (t / N + b / 3) % 1;
      const by = Math.round(54 - bu * 44);
      const bhw = 9 - Math.abs(bu - 0.5) * 4;
      for (let dx = -bhw; dx <= bhw; dx++) {
        if (Math.abs(dx) < bhw * 0.7) setPx(cx + dx, by, 6);
        else setPx(cx + dx, by, 4);
      }
    }

    // 3. Soft white floating feather particles drifting upward inside & just outside pillar
    const feathers = [
      { ox: -10, off: 0.05, flip: 1 },
      { ox: 8,   off: 0.36, flip: -1 },
      { ox: -2,  off: 0.68, flip: 1 },
      { ox: 12,  off: 0.82, flip: -1 },
      { ox: -12, off: 0.52, flip: 1 },
    ];
    for (const f of feathers) {
      const u = (t / N + f.off) % 1;
      const fy = 53 - u * 41;
      const sway = Math.sin(u * TAU * 2 + f.off * 5) * 3.8;
      const tilt = Math.cos(u * TAU * 2 + f.off * 5) * 0.35;
      drawFeather(cx + f.ox + sway, fy, f.flip, tilt);
    }

    // 4. Front halves of the two rising golden halos
    drawRingHalf(cx, r1y, r1x, 5.2, 1.5, true);
    drawRingHalf(cx, r2y, r2x, 5.2, 1.5, true);

    // 5. Crisp 1px warm bronze outline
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
return reviveglow_16bit;
},
function(){
const smokebomb_16bit = (() => {
  // 煙幕の爆発　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 34, 48],      // 1: K crisp dark slate-navy outline
    [66, 70, 88],      // 2: deep charcoal smoke shadow
    [108, 114, 134],   // 3: mid dark gray smoke
    [164, 170, 188],   // 4: soft cool gray body
    [222, 226, 238],   // 5: bright silver-white puff
    [255, 255, 255],   // 6: pure white sunlit puff crown
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function drawPuff(cx, cy, r, shadeBias) {
    if (r < 1.3) return;
    const ri = Math.ceil(r + 1);
    const x0 = Math.max(3, Math.floor(cx - ri));
    const x1 = Math.min(S - 4, Math.ceil(cx + ri));
    const y0 = Math.max(3, Math.floor(cy - ri));
    const y1 = Math.min(S - 4, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 0.85 || d <= r - 0.15) continue;
        const idx = y * S + x;
        if (grid[idx] >= 4 && shadeBias >= 0) grid[idx] = 2;
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r) continue;
        const nx = (x - cx) / r;
        const ny = (y - cy) / r;
        const lit = -(nx * 0.55 + ny * 0.72) + shadeBias;
        let c = 4;
        if (lit > 0.42) c = 6;
        else if (lit > 0.08) c = 5;
        else if (lit > -0.28) c = 4;
        else if (lit > -0.60) c = 3;
        else c = 2;
        if (d > r - 1.1 && lit < -0.25) c = 2;
        grid[y * S + x] = c;
      }
    }
  }

  // Asymmetric billowing cluster puffs so it stays dense and volumetric (distinct from vanishpoof ring!)
  const PUFFS = [
    { ox: -14, oy: -4,  r: 10.5, s: 0.15, dirX: -1.0, dirY: -0.25 },
    { ox: 14,  oy: -5,  r: 9.8,  s: 0.05, dirX: 1.0,  dirY: -0.3 },
    { ox: -8,  oy: 12,  r: 10.8, s: -0.18, dirX: -0.6, dirY: 0.9 },
    { ox: 10,  oy: 11,  r: 10.2, s: -0.22, dirX: 0.7,  dirY: 0.85 },
    { ox: 0,   oy: -13, r: 10.6, s: 0.25, dirX: 0.0,  dirY: -1.0 },
    { ox: -12, oy: -12, r: 7.4,  s: 0.20, dirX: -0.8, dirY: -0.8 },
    { ox: 12,  oy: -11, r: 7.6,  s: 0.12, dirX: 0.85, dirY: -0.7 },
    { ox: 15,  oy: 4,   r: 7.8,  s: -0.12, dirX: 1.0,  dirY: 0.3 },
    { ox: -16, oy: 6,   r: 7.2,  s: -0.10, dirX: -1.0, dirY: 0.4 },
    { ox: 0,   oy: 14,  r: 8.6,  s: -0.25, dirX: 0.0,  dirY: 1.0 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 is rich billowing dense smoke cluster explosion
    const u = ((t / N) + 0.12) % 1;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;

    const swell = Math.sin(u * Math.PI); // 0 -> 1 -> 0
    const spread = 0.66 + swell * 0.30;

    // Back dark gray core billowing behind outer white puffs
    for (let i = 0; i < PUFFS.length; i++) {
      if (i % 2 === 1) continue;
      const p = PUFFS[i];
      const rad = p.r * (0.72 + 0.24 * Math.sin(u * Math.PI * 1.15 + i * 0.3));
      const x = cx + p.ox * spread + p.dirX * swell * 1.6;
      const y = cy + p.oy * spread + p.dirY * swell * 1.6;
      drawPuff(x, y, rad, p.s - 0.18);
    }

    // Center puffs fade thinner during peak explosion then re-gather cleanly
    const cFade = u < 0.36 ? 1.0 : (u < 0.72 ? Math.max(0.45, 1.0 - (u - 0.36) * 1.5) : 0.46 + (u - 0.72) * 1.9);
    drawPuff(cx - 4, cy + 2, 10.0 * cFade, -0.05);
    drawPuff(cx + 4, cy - 3, 10.6 * cFade, 0.24);

    // Foreground brighter billowing puffs
    for (let i = 0; i < PUFFS.length; i++) {
      if (i % 2 === 0) continue;
      const p = PUFFS[i];
      const rad = p.r * (0.70 + 0.26 * Math.sin(u * Math.PI + i * 0.25));
      const x = cx + p.ox * spread + p.dirX * swell * 1.8;
      const y = cy + p.oy * spread + p.dirY * swell * 1.8;
      drawPuff(x, y, rad, p.s + 0.15);
    }

    // Crisp 1px slate-navy outline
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
return smokebomb_16bit;
},
function(){
const guardspark_16bit = (() => {
  // 防御の火花　12fps・36コマ
  const S = 68;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 26, 54],      // 1: K crisp dark navy outline
    [34, 82, 178],     // 2: deep cobalt barrier outer
    [68, 152, 240],    // 3: azure guard arc
    [152, 224, 255],   // 4: icy pale cyan sheen
    [255, 255, 255],   // 5: pure white impact core
    [176, 98, 16],     // 6: amber spark shade
    [244, 178, 34],    // 7: golden yellow spark
    [255, 236, 92],    // 8: vivid yellow flash spark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawLine(x0, y0, x1, y1, thick, cOuter, cInner) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      const r = thick * (1 - u * 0.42);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(x + dx, y + dy, d <= r * 0.48 && u < 0.72 ? cInner : cOuter);
        }
      }
    }
  }

  function drawArcShield(cx, cy, R, halfAng, thick, pulse) {
    const steps = 180;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const ang = Math.PI + (u - 0.5) * 2 * halfAng;
      const env = Math.sin(u * Math.PI);
      const hw = thick * Math.pow(env, 0.65);
      if (hw < 0.35) continue;
      const px = cx + Math.cos(ang) * R;
      const py = cy + Math.sin(ang) * R;
      const nx = Math.cos(ang), ny = Math.sin(ang);
      for (let s = -hw; s <= hw; s += 0.35) {
        const d = Math.abs(s) / hw;
        let c = 2;
        if (d < 0.34 && (pulse > 0.25 || env > 0.65)) c = 5;
        else if (d < 0.64) c = 4;
        else if (s < 0) c = 3;
        else c = 2;
        setPx(px + nx * s, py + ny * s, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 is crisp high-impact deflection centered cleanly across the canvas
    const u = ((t / N) + 0.14) % 1;
    grid.fill(0);

    const hit = u < 0.78 ? Math.sin(Math.pow(u / 0.78, 0.72) * Math.PI) : 0.0;
    const thick = 2.2 + hit * 4.0;
    const arcR = 25.0 + (1 - hit) * 1.4;
    const halfAng = 0.78 + hit * 0.26;
    const cx = 56.5 - hit * 2.0; // positions arc crest right at x ~ 29..32
    const cy = 33.5;

    // 1. Centered curved blue-white energy arc blocking incoming left strike
    drawArcShield(cx, cy, arcR, halfAng, thick, hit);

    // 2. Sharp incoming deflection flash diamond on left outer curve
    const ix = cx - arcR - 1.5;
    const iy = cy;
    const starR = 5.0 + hit * 5.6;
    for (let dy = -Math.ceil(starR); dy <= Math.ceil(starR); dy++) {
      for (let dx = -Math.ceil(starR); dx <= Math.ceil(starR); dx++) {
        const man = Math.abs(dx) * 1.1 + Math.abs(dy) * 0.65;
        if (man <= starR) {
          setPx(ix + dx, iy + dy, man < starR * 0.45 ? 5 : (man < starR * 0.78 ? 4 : 3));
        }
      }
    }

    // 3. Long razor-sharp yellow sparks bursting up, down, and right-diagonal off the arc
    const sparks = [
      { vx: 0.48, vy: -1.00, len: 12, start: 0.00 },
      { vx: -0.35, vy: -0.94, len: 10, start: 0.05 },
      { vx: 0.85, vy: -0.68, len: 11, start: 0.08 },
      { vx: 0.42, vy: 1.00, len: 12, start: 0.02 },
      { vx: -0.34, vy: 0.94, len: 10, start: 0.06 },
      { vx: 0.88, vy: 0.64, len: 11, start: 0.10 },
      { vx: 0.96, vy: -0.22, len: 9, start: 0.12 },
      { vx: 0.96, vy: 0.24, len: 9, start: 0.14 },
    ];
    for (const sp of sparks) {
      const su = (u - sp.start + 1) % 1;
      if (su > 0.66) continue;
      const p = su / 0.66;
      const d0 = 4 + p * 18;
      const d1 = d0 + sp.len * (1 - p * 0.56);
      const sx0 = ix + sp.vx * d0;
      const sy0 = iy + sp.vy * d0;
      const sx1 = ix + sp.vx * d1;
      const sy1 = iy + sp.vy * d1;
      drawLine(sx0, sy0, sx1, sy1, p < 0.45 ? 1.55 : 1.05, p > 0.45 ? 7 : 8, 5);
    }

    // Incoming horizontal strike streak from left edge into the guard arc
    if (u < 0.36) {
      const lu = u / 0.36;
      const tx0 = Math.round(9 + lu * 7);
      const tx1 = Math.round(ix - 3);
      if (tx1 > tx0) drawLine(tx0, iy, tx1, iy, 1.6 * (1 - lu * 0.45), 7, 5);
    } else if (u > 0.72) {
      setPx(ix - 3, iy - 12, 8);
      setPx(ix + 10, iy + 14, 8);
    }

    // 4. Crisp 1px deep navy outline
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
return guardspark_16bit;
},
function(){
const parryflash_16bit = (() => {
  // パリィ閃光　12fps・36コマ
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
    [68, 38, 12],      // 1: K deep bronze-brown outline
    [168, 98, 18],     // 2: dark amber edge
    [232, 166, 30],    // 3: rich golden ray
    [255, 224, 90],    // 4: vivid bright gold
    [255, 255, 240],   // 5: pure dazzling white core
    [24, 62, 148],     // 6: deep royal blue parry ring
    [52, 134, 240],    // 7: bright cobalt blue ring
    [152, 226, 255],   // 8: icy cyan ring glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawBlueRing(cx, cy, R, thick) {
    const steps = 120;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const px = cx + Math.cos(ang) * R;
      const py = cy + Math.sin(ang) * R;
      const rInt = Math.ceil(thick);
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick) continue;
          const c = d < thick * 0.45 ? 8 : (Math.sin(ang) < 0 ? 7 : 6);
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawCrossRay(cx, cy, len, baseW, diagLen) {
    const li = Math.ceil(len);
    for (let dy = -li; dy <= li; dy++) {
      for (let dx = -li; dx <= li; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        // Horizontal and vertical razor-sharp tapered cross arms
        const hW = baseW * Math.pow(Math.max(0, 1 - ax / len), 1.45);
        const vW = baseW * Math.pow(Math.max(0, 1 - ay / len), 1.45);
        const inH = ax <= len && ay <= hW;
        const inV = ay <= len && ax <= vW;
        // Smaller crisp diagonal glint rays near center
        const dDist = Math.hypot(dx, dy);
        const dDiff = Math.abs(ax - ay) * 0.707;
        const inDiag = diagLen > 1 && dDist <= diagLen && dDiff <= (1.6 * (1 - dDist / diagLen) + 0.15);
        if (!inH && !inV && !inDiag) continue;

        let c = 3;
        if (inH || inV) {
          const edge = Math.min(inH ? ay / Math.max(0.4, hW) : 2, inV ? ax / Math.max(0.4, vW) : 2);
          const distN = Math.min(inH ? ax / len : 2, inV ? ay / len : 2);
          if (edge < 0.45 && distN < 0.85) c = 5;
          else if (edge < 0.76) c = 4;
          else if (distN > 0.72) c = 2;
          else c = 3;
        } else {
          c = dDist < diagLen * 0.45 ? 5 : 4;
        }
        const idx = Math.round(cy + dy) * S + Math.round(cx + dx);
        if (c > grid[idx] || grid[idx] >= 6) {
          setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 shows bold dramatic cross flash + expanding blue ring together
    const u = ((t / N) + 0.28) % 1;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;

    // 1. Expanding crisp blue center parry ring bursts outward early
    if (u < 0.65) {
      const ru = u / 0.65;
      const ringR = 5.0 + Math.pow(ru, 0.72) * 14.5;
      const rThick = 2.0 * (1 - ru * 0.55);
      drawBlueRing(cx, cy, ringR, rThick);
    }

    // 2. Large crisp golden-white cross flash expanding then thinning smoothly
    let rayLen, rayW, diagLen;
    if (u < 0.26) {
      const p = u / 0.26;
      rayLen = 14 + p * 14.5;
      rayW = 3.2 + p * 2.8;
      diagLen = 6 + p * 5.0;
    } else if (u < 0.82) {
      const p = (u - 0.26) / 0.56;
      rayLen = 28.5 - p * 4.0;
      rayW = 6.0 * (1 - p * 0.74);
      diagLen = 11.0 * (1 - p * 0.85);
    } else {
      const p = (u - 0.82) / 0.18;
      rayLen = 11 + p * 3.0;
      rayW = 1.6 + p * 1.6;
      diagLen = 4 + p * 2.0;
    }
    drawCrossRay(cx, cy, rayLen, rayW, diagLen);

    // 3. Re-highlight sharp white core star right at center
    const coreR = Math.max(2, rayW * 0.85);
    for (let dy = -Math.ceil(coreR); dy <= Math.ceil(coreR); dy++) {
      for (let dx = -Math.ceil(coreR); dx <= Math.ceil(coreR); dx++) {
        if (Math.hypot(dx, dy) <= coreR) setPx(cx + dx, cy + dy, 5);
      }
    }

    // Crisp 1px deep bronze outline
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
return parryflash_16bit;
},
function(){
const critflash_16bit = (() => {
  // 会心の閃光　12fps・36コマ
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
    [52, 10, 16],      // 1: K crisp dark crimson-black outline
    [136, 18, 24],     // 2: deep scarlet edge
    [208, 38, 28],     // 3: fiery crimson
    [244, 102, 26],    // 4: blazing orange-red
    [255, 188, 42],    // 5: bright rich gold
    [255, 242, 148],   // 6: pale lemon core
    [255, 255, 245],   // 7: pure dazzling white center
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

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

  function drawSpark(x0, y0, ang, len, cOut, cIn) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let i = 0; i <= len; i++) {
      const px = x0 + c * i;
      const py = y0 + s * i;
      setPx(px, py, i < len * 0.45 ? cIn : cOut);
      if (i > 0 && i < len * 0.65) {
        setPx(px - s * 0.8, py + c * 0.8, cOut);
        setPx(px + s * 0.8, py - c * 0.8, cOut);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;

    // Strong double-pulse beat of the razor-sharp 8-point burst
    const beat = 0.5 + 0.5 * Math.cos(phase * 2);
    const outerMajor = 23.0 + beat * 4.5;
    const outerMinor = 17.5 + (1 - beat) * 4.0;
    const innerR = 6.8 + beat * 1.4;
    const rot = Math.sin(phase) * 0.08;

    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = rot + (k * Math.PI) / 8;
      const r = (k % 2 === 1) ? innerR : ((k % 4 === 0) ? outerMajor : outerMinor);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }

    // 1. Red flying sparks scattering vigorously outward in 8 directions
    for (let s = 0; s < 8; s++) {
      const u = (t / N + (s % 2) * 0.35 + s * 0.07) % 1;
      if (u > 0.72) continue;
      const p = u / 0.72;
      const ang = (s * TAU) / 8 + Math.PI / 8 + (s % 2 === 0 ? 0.12 : -0.12);
      const startR = 13.0 + p * 12.0;
      const len = 4.8 * (1 - p * 0.6);
      drawSpark(cx + Math.cos(ang) * startR, cy + Math.sin(ang) * startR, ang, len, 3, p < 0.4 ? 5 : 4);
    }

    // 2. Crisp 8-point star burst polygon shaded crimson -> orange -> gold -> pure white
    const rMax = Math.ceil(Math.max(outerMajor, outerMinor) + 1);
    for (let dy = -rMax; dy <= rMax; dy++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const px = cx + dx, py = cy + dy;
        if (!insidePoly(px, py, pts)) continue;
        const d = Math.hypot(dx, dy);
        const relA = Math.atan2(dy, dx) - rot;
        const norm = (((relA % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4));
        const rayEdge = Math.abs(norm - Math.PI / 8) / (Math.PI / 8); // 0=ridge
        const n = d / outerMajor;
        let c = 3;
        if (d < innerR * 0.85 + beat * 1.4) c = 7;
        else if (d < innerR * 1.38 || (n < 0.62 && rayEdge > 0.72)) c = 6;
        else if (n < 0.56 || rayEdge > 0.65) c = 5;
        else if (n < 0.74) c = 4;
        else if (n < 0.90) c = 3;
        else c = 2;
        setPx(px, py, c);
      }
    }

    // 3. Re-anchor blazing white diamond center
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) setPx(cx + dx, cy + dy, 7);
      }
    }

    // 4. Crisp dark crimson-black outline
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
return critflash_16bit;
},
function(){
const vanishpoof_16bit = (() => {
  // 消失の煙輪　12fps・42コマ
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
    [42, 46, 68],      // 1: K crisp slate-indigo outline
    [118, 128, 152],   // 2: cool gray puff underside
    [178, 188, 208],   // 3: soft silver puff mid
    [228, 234, 246],   // 4: off-white puff body
    [255, 255, 255],   // 5: pure white puff highlight
    [168, 102, 18],    // 6: amber star edge
    [248, 198, 46],    // 7: golden star body
    [255, 244, 156],   // 8: bright lemon star sparkle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawPuff(cx, cy, r) {
    if (r < 1.2) return;
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.7 || d <= r - 0.2) continue;
        const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
        if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) {
          if (grid[iy * S + ix] >= 4) grid[iy * S + ix] = 2;
        }
      }
    }
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / r, ny = dy / r;
        const lit = -(nx * 0.5 + ny * 0.72);
        let c = 4;
        if (lit > 0.28) c = 5;
        else if (lit > -0.18) c = 4;
        else if (lit > -0.56) c = 3;
        else c = 2;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawStarSpark(cx, cy, arm) {
    if (arm < 1) return;
    setPx(cx, cy, 5);
    const aInt = Math.round(arm);
    for (let i = 1; i <= aInt; i++) {
      const col = i === 1 ? 8 : (i < aInt ? 7 : 6);
      setPx(cx + i, cy, col);
      setPx(cx - i, cy, col);
      setPx(cx, cy + i, col);
      setPx(cx, cy - i, col);
    }
    if (arm >= 2.8) {
      setPx(cx - 1, cy - 1, 7);
      setPx(cx + 1, cy - 1, 7);
      setPx(cx - 1, cy + 1, 7);
      setPx(cx + 1, cy + 1, 7);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 shows crisp white ring of smoke with 3 golden stars twinkling inside!
    const u = ((t / N) + 0.44) % 1;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;

    if (u < 0.24) {
      // Smooth clean compact white cloud swelling outward before popping into ring
      const p = u / 0.24;
      const centerR = 11.2 + p * 3.0;
      drawPuff(cx, cy, centerR);
      drawPuff(cx - 6, cy - 4, 6.2 + p * 1.4);
      drawPuff(cx + 6, cy - 3, 5.8 + p * 1.2);
      drawPuff(cx - 5, cy + 5, 5.6 + p * 1.4);
      drawPuff(cx + 5, cy + 5, 6.0 + p * 1.2);
    } else if (u < 0.80) {
      const p = (u - 0.24) / 0.56;
      const ringR = 15.8 + p * 8.2;
      const puffR = 8.4 * (1 - Math.pow(p, 1.15) * 0.72);
      const count = 9;
      for (let i = 0; i < count; i++) {
        const a = (i * TAU) / count + 0.18 + p * 0.18;
        const wobble = (i % 2 === 0 ? 1.0 : 0.93);
        drawPuff(cx + Math.cos(a) * ringR * wobble, cy + Math.sin(a) * ringR * wobble, puffR * (i % 2 === 0 ? 1.0 : 0.86));
      }
    } else {
      // Smooth regathering into clean central fluffy poof (no cluttered rings)
      const p = (u - 0.80) / 0.20;
      const d = 10.5 * (1 - p);
      drawPuff(cx, cy, 7.6 + p * 3.6);
      drawPuff(cx - d, cy - d * 0.5, 4.8 + p * 1.0);
      drawPuff(cx + d, cy - d * 0.4, 4.6 + p * 1.0);
      drawPuff(cx, cy + d * 0.8, 4.8 + p * 1.0);
    }

    // 3 tiny golden star sparkles twinkling inside the opened smoke ring
    const stars = [
      { ox: -5.5, oy: -4.5, t0: 0.28, t1: 0.80 },
      { ox: 6.2,  oy: -1.5, t0: 0.34, t1: 0.84 },
      { ox: -1.0, oy: 6.0,  t0: 0.40, t1: 0.88 },
    ];
    for (const s of stars) {
      if (u >= s.t0 && u <= s.t1) {
        const su = (u - s.t0) / (s.t1 - s.t0);
        const twinkle = Math.sin(su * Math.PI);
        const arm = 1.4 + twinkle * 3.4;
        drawStarSpark(cx + s.ox, cy + s.oy, arm);
      }
    }

    // Crisp 1px slate-indigo outline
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
return vanishpoof_16bit;
}
]);
