window.pixelBatch("3311-16bit",[
function(){
const firecircle_16bit = (() => {
  // 業火の魔法陣　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 12, 14],      // 1: deep ember outline
    [118, 22, 18],     // 2: dark crimson ring
    [192, 42, 20],     // 3: blazing red flame
    [238, 98, 22],     // 4: vivid flame orange
    [252, 168, 36],    // 5: bright amber gold
    [255, 224, 82],    // 6: radiant gold glyph
    [255, 248, 178],   // 7: hot lemon core
    [255, 255, 242],   // 8: incandescent white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawFlameTongue(bx, by, h, wBase, sway, phase, bias) {
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const v = j / Math.max(1, h);
      const y = by - j;
      const x = bx + Math.sin(v * 5.2 - phase * 2) * sway * v;
      const hw = wBase * Math.pow(Math.max(0, 1 - v), 0.72);
      if (hw < 0.35) continue;
      const xi = Math.ceil(hw);
      for (let dx = -xi; dx <= xi; dx++) {
        const d = Math.abs(dx) / Math.max(0.5, hw);
        const heat = (1 - d * 0.8) * (1 - v * 0.65) + bias;
        let c = 2;
        if (heat > 0.85) c = 8;
        else if (heat > 0.68) c = 7;
        else if (heat > 0.52) c = 6;
        else if (heat > 0.36) c = 5;
        else if (heat > 0.22) c = 4;
        else if (heat > 0.10) c = 3;
        setPx(x + dx, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;
    const cy = 43.0;
    const rx = 27.0;
    const ry = 15.6;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // Outer crimson & molten gold concentric rings
    const steps = 200;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      disc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 2.0, 2);
      disc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 1.0, 5);
      disc(cx + Math.cos(a) * 20.5, cy + Math.sin(a) * 11.8, 1.4, 3);
      if (i % 2 === 0) setPx(cx + Math.cos(a) * 20.5, cy + Math.sin(a) * 11.8, 6);
    }

    // Small glowing flame crest diamonds around the rim
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase * 0.5 * 2;
      const gx = cx + Math.cos(a) * 23.8;
      const gy = cy + Math.sin(a) * 13.7;
      disc(gx, gy, 1.6, 3);
      setPx(gx, gy, pulse > 0.45 ? 7 : 6);
      setPx(gx, gy - 1.5, 5);
    }

    // Back-half flame tongues circling the ring (drawn behind center)
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase;
      if (Math.sin(a) >= 0) continue;
      const fx = cx + Math.cos(a) * rx;
      const fy = cy + Math.sin(a) * ry;
      const h = 11 + 5.5 * Math.sin(phase * 3 + k * 1.4);
      drawFlameTongue(fx, fy, h, 3.0, 2.0 * Math.cos(a), phase + k * 0.8, 0.05);
    }

    // Center pulsing fire emblem (8-pointed flaming sun crest)
    for (let k = 0; k < 8; k++) {
      const a = k * (TAU / 8) + phase * 0.5;
      const len = (k % 2 === 0 ? 13.5 : 9.0) * (0.9 + 0.14 * pulse);
      for (let j = 0; j <= 16; j++) {
        const p = j / 16;
        const px = cx + Math.cos(a) * p * len;
        const py = cy + Math.sin(a) * p * len * 0.58;
        const w = (1 - p) * 2.4;
        disc(px, py, Math.max(0.45, w), p < 0.45 ? 6 : p < 0.72 ? 4 : 3);
      }
    }
    const cr = 4.2 + pulse * 1.6;
    disc(cx, cy, cr, 4);
    disc(cx, cy, cr * 0.72, 6);
    disc(cx, cy, cr * 0.46, 8);

    // Front-half flame tongues circling the ring
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase;
      if (Math.sin(a) < 0) continue;
      const fx = cx + Math.cos(a) * rx;
      const fy = cy + Math.sin(a) * ry;
      const h = 12 + 5.0 * Math.sin(phase * 3 + k * 1.7);
      drawFlameTongue(fx, fy, h, 3.2, -1.8 * Math.cos(a), phase + k * 0.6, 0.12);
    }

    // Rising small fiery embers
    for (let i = 0; i < 6; i++) {
      const ep = (u * 2 + i * 0.17) % 1;
      const a = i * 1.1 + ep * 0.6;
      const ex = cx + Math.cos(a) * (12 + (i % 3) * 6);
      const ey = cy - 6 - ep * 24;
      setPx(ex, ey, ep < 0.35 ? 7 : ep < 0.7 ? 5 : 3);
    }

    // 1px deep ember outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return firecircle_16bit;
},
function(){
const holybarrier_16bit = (() => {
  // 聖光のドーム結界　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [68, 46, 22],      // 1: warm bronze-umber outline
    [164, 122, 42],    // 2: antique gold base rim
    [224, 182, 76],    // 3: warm pale gold shade
    [248, 220, 124],   // 4: soft golden dome body
    [255, 240, 178],   // 5: luminous cream gold
    [255, 250, 224],   // 6: airy near-white shimmer
    [255, 255, 255],   // 7: pure white band / star
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;
    const baseY = 54.0;
    const rx = 27.0;
    const domeH = 34.0;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // Semi-circular dome surface using crisp 16-bit checkerboard dithering for luminous translucency!
    for (let y = Math.floor(baseY - domeH); y <= Math.ceil(baseY + 8); y++) {
      const ny = (baseY - y) / domeH; // 0 at base, 1 at apex
      if (ny < -0.25) continue;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const dDome = Math.hypot(nx, Math.max(0, ny));
        const inFrontBase = y >= baseY - 1 && Math.hypot(nx, (y - baseY) / 7.5) <= 1.0;

        if (y < baseY) {
          if (dDome > 1.0) continue;
          const rim = dDome > 0.88;
          const midRim = dDome > 0.78;
          // Traveling vertical light meridians gliding gently horizontally across the dome!
          const lon = Math.asin(Math.max(-1, Math.min(1, nx / Math.max(0.08, Math.sqrt(Math.max(0.01, 1 - ny * ny))))));
          const band1 = Math.sin(lon * 2.5 - phase * 2);
          const band2 = Math.sin(lon * 2.5 + phase * 2);
          const onBand = band1 > 0.72 || band2 > 0.82;
          const onLat = Math.abs(ny - 0.34) < 0.035 || Math.abs(ny - 0.66) < 0.035;
          const check = ((x + y) & 1) === 0;

          if (rim) {
            setPx(x, y, ny > 0.65 || nx < -0.3 ? 6 : 4);
            if (dDome > 0.94) setPx(x, y, ny > 0.55 ? 7 : 3);
          } else if (onBand) {
            setPx(x, y, band1 > 0.88 ? 7 : 6);
          } else if (midRim) {
            if (check) setPx(x, y, 4);
            else setPx(x, y, 5);
          } else if (ny > 0.74 && check) {
            setPx(x, y, 6);
          }
        } else if (inFrontBase) {
          const dBase = Math.hypot(nx, (y - baseY) / 7.5);
          if (dBase > 0.78) {
            setPx(x, y, dBase > 0.92 ? 2 : 4);
            if (dBase > 0.84 && dBase <= 0.92) setPx(x, y, 6);
          } else if (((x + y) & 1) === 0 && dBase > 0.55) {
            setPx(x, y, 4);
          }
        }
      }
    }

    // Crisp golden outer dome arch frame & bottom elliptical seal rim
    const archSteps = 140;
    for (let i = 0; i <= archSteps; i++) {
      const a = Math.PI + (i / archSteps) * Math.PI;
      const ax = cx + Math.cos(a) * rx;
      const ay = baseY + Math.sin(a) * domeH;
      disc(ax, ay, 1.35, 2);
      setPx(ax, ay, Math.sin(a) < -0.55 ? 7 : 5);
    }
    const rimSteps = 140;
    for (let i = 0; i <= rimSteps; i++) {
      const a = (i / rimSteps) * Math.PI;
      const ex = cx + Math.cos(a) * rx;
      const ey = baseY + Math.sin(a) * 7.2;
      disc(ex, ey, 1.5, 2);
      setPx(ex, ey, Math.abs(Math.cos(a)) < 0.5 ? 7 : 5);
    }

    // Apex glowing holy cross-star gently twinkling at the top of the dome
    const sx = cx;
    const sy = baseY - domeH - 3;
    const starLen = 5 + Math.round(pulse * 4);
    disc(sx, sy, 2.2, 5);
    disc(sx, sy, 1.4, 7);
    for (let k = -starLen; k <= starLen; k++) {
      const c = Math.abs(k) < starLen * 0.45 ? 7 : 5;
      setPx(sx + k, sy, c);
      setPx(sx, sy + k, c);
    }
    const dl = Math.floor(starLen * 0.45);
    for (let k = -dl; k <= dl; k++) {
      setPx(sx + k, sy + k, 6);
      setPx(sx + k, sy - k, 6);
    }

    // Tiny floating holy sparkles rising inside the dome
    for (let i = 0; i < 6; i++) {
      const sp = (u + i * 0.17) % 1;
      const px = cx + Math.sin(i * 1.9 + phase) * 15;
      const py = baseY - 2 - sp * 24;
      setPx(px, py, sp < 0.5 ? 7 : 5);
    }

    // 1px warm bronze-umber outline (outer silhouette only: fill interior gaps cleanly)
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        // Skip enclosed tiny gaps inside the dithered dome interior so outline stays crisp outside
        const nL = grid[idx - 1], nR = grid[idx + 1], nU = grid[idx - S], nD = grid[idx + S];
        const cnt = (nL ? 1 : 0) + (nR ? 1 : 0) + (nU ? 1 : 0) + (nD ? 1 : 0);
        if (cnt > 0 && cnt < 3) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return holybarrier_16bit;
},
function(){
const flamecloak_16bit = (() => {
  // 火炎の守護輪　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [44, 14, 14],      // 1: dark maroon outline
    [128, 22, 20],     // 2: deep crimson shade
    [206, 44, 24],     // 3: blazing red orb
    [244, 108, 24],    // 4: vivid flame orange
    [254, 178, 38],    // 5: bright amber
    [255, 228, 86],    // 6: golden flame core
    [255, 250, 198],   // 7: hot white-yellow core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawOrb(cx, cy, scale, phase, tangX) {
    // Flame tail sweeping backward opposite to motion
    for (let i = 0; i <= 14; i++) {
      const v = i / 14;
      const fx = cx - tangX * v * 9.5;
      const fy = cy - v * 5.0 + Math.sin(v * 6 - phase * 3) * 1.4;
      const r = (3.4 * scale) * (1 - v * 0.72);
      const c = v < 0.25 ? 5 : v < 0.55 ? 4 : v < 0.8 ? 3 : 2;
      disc(fx, fy, Math.max(0.5, r), c);
    }
    // Blazing rounded flame sphere with pointed upward flicker crown
    const r = 6.4 * scale;
    disc(cx, cy, r, 2);
    disc(cx - 0.3, cy - 0.3, r * 0.84, 3);
    disc(cx - 0.5, cy - 0.6, r * 0.66, 4);
    disc(cx - 0.6, cy - 0.7, r * 0.48, 5);
    disc(cx - 0.7, cy - 0.8, r * 0.32, 6);
    disc(cx - 0.8, cy - 1.0, r * 0.18, 7);
    // Pointed crown flame lick
    const tipH = 4.2 + Math.sin(phase * 4) * 1.4;
    for (let j = 1; j <= Math.ceil(tipH); j++) {
      const v = j / Math.max(1, tipH);
      const x = cx + Math.sin(v * 4 + phase * 3) * 1.3;
      const y = cy - r * 0.7 - j;
      disc(x, y, Math.max(0.45, (1 - v * 0.75) * 2.1 * scale), v < 0.4 ? 5 : v < 0.75 ? 4 : 3);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;
    const cy = 37.5;
    const rx = 23.0;
    const ry = 12.6;

    // Continuous thin orange horizontal flame ribbon linking the 3 orbiting fireballs
    const steps = 160;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const wave = Math.sin(a * 6 - phase * 3) * 1.4;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry + wave;
      const front = Math.sin(a) > 0;
      disc(x, y, front ? 1.85 : 1.35, 3);
      disc(x, y, front ? 1.15 : 0.8, 4);
      if (front || i % 2 === 0) setPx(x, y, front ? 6 : 5);
    }

    // Three orbiting fireballs sorted back-to-front by Y!
    const orbs = [];
    for (let k = 0; k < 3; k++) {
      const a = phase + k * (TAU / 3);
      const ox = cx + Math.cos(a) * rx;
      const oy = cy + Math.sin(a) * ry;
      const depth = (Math.sin(a) + 1) * 0.5; // 0 back .. 1 front
      const tangX = -Math.sin(a);
      orbs.push({ a, ox, oy, scale: 0.78 + depth * 0.36, tangX });
    }
    orbs.sort((p, q) => p.oy - q.oy);

    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      drawOrb(o.ox, o.oy, o.scale, phase + i * 2.1, o.tangX);
    }

    // Trailing ember sparks peeling continuously off the orbit ring
    for (let i = 0; i < 12; i++) {
      const sp = (u * 2 + i * 0.11) % 1;
      const a = phase - sp * 1.4 + (i % 3) * (TAU / 3);
      const ex = cx + Math.cos(a) * (rx + (i % 2 ? 2.5 : -2.5) * sp);
      const ey = cy + Math.sin(a) * (ry + 1.5 * sp) - sp * 6.5;
      const c = sp < 0.35 ? 6 : sp < 0.65 ? 4 : 3;
      setPx(ex, ey, c);
      if (sp < 0.3 && i % 3 === 0) setPx(ex + 1, ey, 5);
    }

    // 1px dark maroon outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamecloak_16bit;
},
function(){
const reflectmirror_16bit = (() => {
  // 魔法反射の鏡面　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 28, 52],      // 1: deep slate-navy outline
    [54, 96, 148],     // 2: cool steel shadow frame
    [118, 178, 224],   // 3: silver-cyan mirror rim
    [186, 230, 250],   // 4: pale glassy cyan fill
    [234, 248, 255],   // 5: bright silver glint
    [255, 255, 255],   // 6: pure white flash
    [255, 134, 178],   // 7: iridescent rose ripple
    [255, 228, 128],   // 8: iridescent gold ripple
    [122, 242, 198],   // 9: iridescent mint ripple
    [164, 138, 255],   // 10: iridescent violet ripple
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }

  // Tilted hexagon polygon vertices floating front-oblique
  const cx = 35.5;
  const cy = 35.5;
  const rx = 24.5;
  const ry = 27.5;
  const verts = [];
  for (let k = 0; k < 6; k++) {
    const a = k * (TAU / 6) - Math.PI * 0.5 + 0.14;
    // Slight front-tilt perspective squash along X
    verts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }

  function hexDist(x, y) {
    // Distance inside/outside polygon scaled 0 at center -> 1 at border
    const dx = x - cx, dy = y - cy;
    let maxD = 0;
    for (let k = 0; k < 6; k++) {
      const a = k * (TAU / 6) - Math.PI * 0.5 + 0.14 + Math.PI / 6;
      const nx = Math.cos(a), ny = Math.sin(a);
      const apothem = (rx * 0.866 * Math.abs(nx) + ry * 0.866 * Math.abs(ny)) / (Math.abs(nx) + Math.abs(ny));
      const proj = (dx * nx + dy * ny) / Math.max(1, apothem);
      if (proj > maxD) maxD = proj;
    }
    return maxD;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const bob = Math.sin(u * TAU) * 1.4;
    const rip = u; // 0..1 expanding iridescent ripple
    const sweep = -1.1 + u * 2.2; // diagonal white specular glint sweep

    for (let y = 6; y < S - 6; y++) {
      for (let x = 6; x < S - 6; x++) {
        const hd = hexDist(x, y - bob);
        if (hd > 1.0) continue;

        const check = ((x + y) & 1) === 0;
        const diag = ((x - cx) + (y - cy - bob)) / 42;
        const onSweep = Math.abs(diag - sweep) < 0.18;
        const onThinSweep = Math.abs(diag - sweep - 0.24) < 0.06;

        // Outer beveled silver-white polygonal frame
        if (hd > 0.83) {
          const topLeft = (x - cx) * 0.7 + (y - cy - bob) < 0;
          setPx(x, y, hd > 0.94 ? (topLeft ? 5 : 2) : topLeft ? 6 : 3);
          continue;
        }
        // Inner dark facet crease border
        if (hd > 0.77) {
          setPx(x, y, 2);
          continue;
        }

        // Expanding iridescent rainbow ripple ring from center!
        const dr = Math.abs(hd - rip * 0.82);
        const dr2 = Math.abs(hd - ((rip + 0.5) % 1) * 0.82);
        if (onSweep && hd < 0.78) {
          setPx(x, y, 6);
        } else if (onThinSweep && hd < 0.78 && check) {
          setPx(x, y, 5);
        } else if (dr < 0.06) {
          setPx(x, y, 6);
        } else if (dr < 0.11) {
          setPx(x, y, 7); // rose
        } else if (dr < 0.16) {
          setPx(x, y, 8); // gold
        } else if (dr < 0.21) {
          setPx(x, y, 9); // mint
        } else if (dr < 0.25) {
          setPx(x, y, 10); // violet
        } else if (dr2 < 0.055 && check) {
          setPx(x, y, 5);
        } else {
          // Crisp faceted crystal glass interior with subtle checkerboard tint
          const facet = Math.abs(x - cx) < 6 && Math.abs(y - cy - bob) < 6;
          if (facet) setPx(x, y, check ? 5 : 4);
          else setPx(x, y, check ? 4 : (hd < 0.45 ? 5 : 3));
        }
      }
    }

    // Crisp corner facet studs on the 6 polygon vertices
    for (let k = 0; k < 6; k++) {
      const vx = verts[k][0], vy = verts[k][1] + bob;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) {
            setPx(vx + dx, vy + dy, Math.abs(dx) + Math.abs(dy) === 0 ? 6 : 3);
          }
        }
      }
    }

    // Central sharp diamond flash spark right as ripple starts
    if (u < 0.35 || u > 0.85) {
      const len = u < 0.35 ? Math.round((1 - u / 0.35) * 8) : Math.round(((u - 0.85) / 0.15) * 5);
      for (let k = -len; k <= len; k++) {
        setPx(cx + k, cy + bob, 6);
        setPx(cx, cy + bob + k, 6);
      }
    }

    // Floating mirror glint shards at edge
    for (let i = 0; i < 4; i++) {
      const sp = (u + i * 0.25) % 1;
      const a = i * (TAU / 4) + 0.4;
      const sx = cx + Math.cos(a) * (rx + 2 + sp * 2);
      const sy = cy + bob + Math.sin(a) * (ry * 0.85 + sp * 2);
      setPx(sx, sy, sp < 0.5 ? 6 : 4);
    }

    // 1px deep slate-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return reflectmirror_16bit;
},
function(){
const sealchains_16bit = (() => {
  // 封印の光鎖　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [48, 28, 12],      // 1: deep bronze outline
    [138, 84, 18],     // 2: dark antique gold
    [206, 142, 32],    // 3: rich gold chain shadow
    [248, 200, 62],    // 4: vivid golden link
    [255, 236, 134],   // 5: bright pale gold glint
    [255, 255, 240],   // 6: pure white seal flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawLink(cx, cy, ang, flat) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const len = 3.9;
    const wid = flat ? 1.5 : 2.9;
    // Draw hollow glowing oval chain link
    const steps = 28;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const lx = Math.cos(a) * len;
      const ly = Math.sin(a) * wid;
      const x = cx + ca * lx + nx * ly;
      const y = cy + sa * lx + ny * ly;
      const lit = Math.sin(a) < 0 ? 5 : 4;
      disc(x, y, flat ? 1.0 : 1.15, Math.sin(a) > 0.45 ? 2 : 3);
      setPx(x, y, lit);
      if (Math.sin(a) < -0.55) setPx(x, y, 6);
    }
  }

  function drawChain(x0, y0, x1, y1, count, shift) {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    for (let i = 0; i < count; i++) {
      const p = (i / (count - 1)) * 0.96 + 0.02;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      drawLink(x, y, ang + (shift && i % 2 ? 0.02 : 0), i % 2 === 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Tighten inward strongly -> flash white seal -> relax back
    const clamp = u < 0.40
      ? Math.pow(Math.sin((u / 0.40) * Math.PI * 0.5), 1.4)
      : u < 0.62
        ? 1.0
        : 1.0 - Math.sin(((u - 0.62) / 0.38) * Math.PI * 0.5);
    const flash = (u >= 0.36 && u <= 0.68)
      ? Math.sin(((u - 0.36) / 0.32) * Math.PI)
      : 0;
    grid.fill(0);

    const cx = 35.5;
    const cy = 35.5;
    const span = 27.5 - clamp * 3.8; // contracts inward as chains tighten!

    // Diagonal crossed golden chains
    drawChain(cx - span, cy - span, cx + span, cy + span, 11, true);
    drawChain(cx + span, cy - span, cx - span, cy + span, 11, false);

    // Central diamond sealing crest that tightens and flashes brilliant white!
    const dr = 11.5 - clamp * 2.2 + flash * 1.4;
    for (let dy = -Math.ceil(dr + 2); dy <= Math.ceil(dr + 2); dy++) {
      for (let dx = -Math.ceil(dr + 2); dx <= Math.ceil(dr + 2); dx++) {
        const md = Math.abs(dx) + Math.abs(dy);
        if (md > dr) continue;
        if (md > dr - 2.3) setPx(cx + dx, cy + dy, flash > 0.35 ? 6 : 4);
        else if (md > dr - 3.6) setPx(cx + dx, cy + dy, 2);
        else if (md > dr - 5.2) setPx(cx + dx, cy + dy, 3);
        else if (md < 3.5 + flash * 2.2) setPx(cx + dx, cy + dy, 6);
        else setPx(cx + dx, cy + dy, flash > 0.45 ? 5 : 4);
      }
    }

    // Crisp seal cross-flare bursting out from intersection during lock flash
    if (flash > 0.05) {
      const len = Math.round(6 + flash * 12);
      for (let k = -len; k <= len; k++) {
        const c = Math.abs(k) < len * 0.45 ? 6 : 5;
        setPx(cx + k, cy, c);
        setPx(cx, cy + k, c);
      }
    }

    // Subtle floating golden lock runes around corners
    for (let i = 0; i < 4; i++) {
      const a = i * (TAU / 4);
      const d = 18.5 + (1 - clamp) * 2.5;
      const rx = cx + Math.cos(a) * d;
      const ry = cy + Math.sin(a) * d;
      setPx(rx, ry, flash > 0.25 ? 6 : 5);
      setPx(rx - 1, ry, 4); setPx(rx + 1, ry, 4);
      setPx(rx, ry - 1, 4); setPx(rx, ry + 1, 4);
    }

    // 1px deep bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sealchains_16bit;
},
function(){
const teleportcircle_16bit = (() => {
  // 転移のルーン陣　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 28, 52],      // 1: deep indigo-navy outline
    [28, 86, 148],     // 2: deep rune blue
    [52, 164, 228],    // 3: crisp arcane cyan
    [118, 222, 252],   // 4: bright teleport aqua
    [194, 244, 255],   // 5: pale cyan shimmer
    [255, 255, 255],   // 6: pure white pulse
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function lineR(x0, y0, x1, y1, r, cOuter, cInner) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, cOuter);
      if (cInner) setPx(x, y, cInner);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;
    const cy = 48.0;
    const rx = 26.5;
    const ry = 13.5;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // Oblique octagonal magic circle base
    const oct = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase * 0.5;
      oct.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    for (let k = 0; k < 8; k++) {
      const p0 = oct[k], p1 = oct[(k + 1) % 8];
      lineR(p0[0], p0[1], p1[0], p1[1], 1.7, 2, pulse > 0.5 ? 6 : 4);
      // Inner connecting geometric chords forming octagon-star
      const p2 = oct[(k + 3) % 8];
      lineR(p0[0], p0[1], p2[0], p2[1], 0.9, 3, 5);
    }

    // Glowing inner white-cyan pulse core ring
    for (let i = 0; i < 100; i++) {
      const a = (i / 100) * TAU;
      const rScale = 0.45 + pulse * 0.14;
      setPx(cx + Math.cos(a) * rx * rScale, cy + Math.sin(a) * ry * rScale, 6);
    }
    disc(cx, cy, 3.5 + pulse * 1.4, 4);
    disc(cx, cy, 2.0, 6);

    // Corner glowing rune dots on vertices
    for (let k = 0; k < 8; k++) {
      disc(oct[k][0], oct[k][1], 1.5, 4);
      setPx(oct[k][0], oct[k][1], 6);
    }

    // Smooth thin pale-cyan light streaks spiraling straight upward!
    for (let s = 0; s < 3; s++) {
      const baseOff = s * (TAU / 3);
      for (let j = 0; j < 44; j++) {
        const v = j / 44;
        const a = baseOff + phase * 2 + v * TAU * 0.9;
        const r = (1 - v * 0.42) * 16.5;
        const x = cx + Math.cos(a) * r;
        const y = cy - v * 35.0 + Math.sin(a) * r * 0.22;
        if (v > 0.85 && j % 2 === 0) continue;
        const c = v < 0.35 ? 6 : v < 0.72 ? 5 : 4;
        setPx(x, y, c);
        if (v < 0.65) setPx(x, y - 1, c);
      }
    }

    // Vertical sharp rising light needles / particles inside column
    const needles = [
      { ox: -12, h: 28, off: 0.05 },
      { ox: -6,  h: 34, off: 0.32 },
      { ox: -1,  h: 38, off: 0.62 },
      { ox: 6,   h: 33, off: 0.18 },
      { ox: 12,  h: 27, off: 0.50 },
      { ox: -18, h: 22, off: 0.78 },
      { ox: 18,  h: 23, off: 0.88 },
      { ox: 3,   h: 30, off: 0.42 },
    ];
    for (let i = 0; i < needles.length; i++) {
      const nd = needles[i];
      const np = (u * 2 + nd.off) % 1;
      const ny0 = cy + 2 - np * nd.h;
      const len = 5 + (i % 3) * 2;
      for (let k = 0; k < len; k++) {
        const y = ny0 - k;
        if (y < 7) continue;
        const c = k >= len - 2 ? 6 : k >= 2 ? 5 : 3;
        setPx(cx + nd.ox, y, c);
      }
    }

    // 1px deep indigo-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teleportcircle_16bit;
},
function(){
const lightningorb_16bit = (() => {
  // 放電する雷球　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 22, 48],      // 1: dark storm-navy outline
    [34, 72, 168],     // 2: deep electric blue
    [76, 152, 244],    // 3: crisp azure spark
    [164, 222, 255],   // 4: pale blue plasma
    [252, 208, 42],    // 5: vivid yellow bolt
    [255, 244, 138],   // 6: bright lemon lightning
    [255, 255, 255],   // 7: white-hot core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function bolt(pts, r, cOut, cCore) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        const x = x0 + (x1 - x0) * p;
        const y = y0 + (y1 - y0) * p;
        if (r > 0.6) disc(x, y, r, cOut);
        if (cCore) setPx(x, y, cCore);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const step = (t / 2) | 0; // crackling high-voltage stepping
    grid.fill(0);

    const cx = 35.5;
    const cy = 35.5;
    // Irregular pulse of high-voltage sphere
    const pulse = 1.0 + 0.08 * Math.sin(phase * 3) + 0.06 * Math.cos(phase * 5);
    const r = 10.6 * pulse;

    // 4-way sharp branching electric bolts snapping outward and disappearing!
    for (let b = 0; b < 6; b++) {
      const baseA = b * (TAU / 6) + Math.sin(step * 1.7 + b * 2.1) * 0.25;
      const on = ((step + b * 2) % 4) !== 3;
      if (!on && b >= 4) continue;
      const len = 11.5 + (b % 2 === 0 ? 9.0 : 6.5) + ((step + b) % 3) * 1.0;
      const pts = [];
      for (let s = 0; s <= 4; s++) {
        const p = s / 4;
        const d = r * 0.72 + p * (len - r * 0.15);
        const jit = s === 0 ? 0 : Math.sin(step * 3.1 + b * 2.7 + s * 2.2) * (3.6 + p * 2.2);
        const px = cx + Math.cos(baseA) * d - Math.sin(baseA) * jit;
        const py = cy + Math.sin(baseA) * d + Math.cos(baseA) * jit;
        pts.push([px, py]);
      }
      const isYellow = b % 2 === 0;
      bolt(pts, 1.05, isYellow ? 5 : 3, 7);
      // Small side fork off middle joint
      const mid = pts[2];
      const fa = baseA + (b % 2 ? 0.65 : -0.65);
      bolt([mid, [mid[0] + Math.cos(fa) * 6, mid[1] + Math.sin(fa) * 6]], 0.75, isYellow ? 6 : 4, 7);
    }

    // Incandescent electric sphere body
    disc(cx, cy, r + 1.2, 2);
    disc(cx, cy, r, 3);
    disc(cx - 0.8, cy - 0.8, r * 0.78, 4);
    disc(cx - 1.0, cy - 1.0, r * 0.56, 6);
    disc(cx - 1.0, cy - 1.0, r * 0.36, 7);

    // Crackling surface arcs wrapping across the plasma sphere
    for (let k = 0; k < 3; k++) {
      const a0 = step * 1.1 + k * (TAU / 3);
      const pts = [];
      for (let s = 0; s <= 5; s++) {
        const a = a0 + s * 0.48;
        const rad = r * (0.72 + 0.35 * Math.sin(step * 2.4 + s * 1.9 + k));
        pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
      }
      bolt(pts, 0.9, k === 0 ? 5 : 4, 7);
    }

    // Spark grains popping around the orb perimeter
    for (let i = 0; i < 8; i++) {
      const sp = (u * 3 + i * 0.14) % 1;
      const a = i * (TAU / 8) + step * 0.3;
      const d = r + 2.5 + sp * 6.5;
      setPx(cx + Math.cos(a) * d, cy + Math.sin(a) * d, i % 2 === 0 ? 7 : 6);
    }

    // 1px dark storm-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lightningorb_16bit;
},
function(){
const icecrystaltrap_16bit = (() => {
  // 凍結の氷檻　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 32, 60],      // 1: deep frost-navy outline
    [32, 86, 152],     // 2: deep shaded ice facet
    [62, 154, 224],    // 3: crisp azure mid facet
    [122, 212, 250],   // 4: translucent cyan facet
    [194, 242, 255],   // 5: luminous icy edge
    [255, 255, 255],   // 6: pure white sparkle / tip
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }

  function drawPillar(bx, by, h, hw, lean, spark) {
    const hi = Math.ceil(h);
    const tipH = h * 0.28;
    for (let j = 0; j <= hi; j++) {
      const y = by - j;
      const v = j / Math.max(1, h);
      const fromTop = hi - j;
      const taper = fromTop < tipH ? fromTop / Math.max(1, tipH) : 1.0 - (1 - v) * 0.14;
      const half = Math.max(0.6, hw * taper);
      const cx = bx + lean * v;
      const x0 = Math.round(cx - half);
      const x1 = Math.round(cx + half);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / Math.max(0.6, half); // -1..1
        // Sharp hexagonal 3-facet crystal shading (bright left facet, mid center, dark right!)
        let c;
        if (x === x0 || (fromTop < 2)) c = spark ? 6 : 5;
        else if (u < -0.35) c = spark && v > 0.5 ? 6 : 5;
        else if (u < 0.25) c = (((x + y) & 1) === 0 && v > 0.45) ? 4 : 3;
        else c = u > 0.68 ? 2 : 3;
        // Internal crisp facet crease lines
        if (Math.abs(u + 0.35) < 0.14 && fromTop > 2) c = 6;
        if (Math.abs(u - 0.35) < 0.14 && fromTop > 2) c = 2;
        setPx(x, y, c);
      }
    }
    // Sparkle star at tip
    if (spark) {
      const tx = bx + lean, ty = by - h;
      setPx(tx, ty, 6);
      setPx(tx - 1, ty, 5); setPx(tx + 1, ty, 5);
      setPx(tx, ty - 1, 5); setPx(tx, ty + 1, 5);
      setPx(tx - 2, ty, 6); setPx(tx + 2, ty, 6);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.44) % 1;
    // Shoot up fast -> hold & glint -> sink gently back
    const rise = u < 0.28
      ? Math.sin((u / 0.28) * Math.PI * 0.5)
      : u < 0.72
        ? 1.0
        : 1.0 - Math.pow((u - 0.72) / 0.28, 1.3) * 0.38;
    const glintOn = u >= 0.28 && u <= 0.76;
    grid.fill(0);

    const cx = 35.5;
    const baseY = 53.5;

    // Back translucent frost ring base
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      const x = cx + Math.cos(a) * 24.5;
      const y = baseY + Math.sin(a) * 8.0;
      setPx(x, y, Math.sin(a) < 0 ? 4 : 3);
      if (i % 2 === 0) setPx(x, y - 1, 5);
    }

    // Ring of 7 hexagonal pointed ice pillars sorted back-to-front!
    const pillars = [
      { ox: -10, oy: -4, h: 31, hw: 4.5, lean: -2.2, back: 1 },
      { ox: 10,  oy: -4, h: 32, hw: 4.5, lean: 2.2,  back: 1 },
      { ox: 0,   oy: -6, h: 37, hw: 5.0, lean: 0.0,  back: 1 },
      { ox: -19, oy: 1,  h: 29, hw: 4.4, lean: -3.5, back: 0 },
      { ox: 19,  oy: 1,  h: 28, hw: 4.4, lean: 3.5,  back: 0 },
      { ox: -11, oy: 5,  h: 25, hw: 4.2, lean: -1.8, back: 0 },
      { ox: 11,  oy: 5,  h: 24, hw: 4.2, lean: 1.8,  back: 0 },
    ];
    for (let i = 0; i < pillars.length; i++) {
      const p = pillars[i];
      const stagger = Math.max(0.18, Math.min(1.0, rise * (1.12 - (i % 3) * 0.08)));
      const spark = glintOn && ((t + i * 5) % 14) < 5;
      drawPillar(cx + p.ox, baseY + p.oy, p.h * stagger, p.hw, p.lean, spark);
    }

    // Frosty cold mist sparkles rising around the cage
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const sx = cx + Math.sin(i * 2.1 + u * TAU) * 20;
      const sy = baseY - 6 - sp * 32;
      setPx(sx, sy, sp < 0.45 ? 6 : 5);
    }

    // 1px deep frost-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return icecrystaltrap_16bit;
},
function(){
const frostbreath_16bit = (() => {
  // 冷気の吹雪ブレス　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 36, 64],      // 1: deep frost-navy outline
    [46, 102, 168],    // 2: glacial blue shadow
    [88, 168, 228],    // 3: crisp azure wind band
    [152, 218, 250],   // 4: pale icy blue
    [208, 240, 255],   // 5: misty white-blue
    [255, 255, 255],   // 6: pure snow white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function snowStar(cx, cy, big) {
    setPx(cx, cy, 6);
    setPx(cx - 1, cy, 5); setPx(cx + 1, cy, 5);
    setPx(cx, cy - 1, 5); setPx(cx, cy + 1, 5);
    if (big) {
      setPx(cx - 2, cy, 6); setPx(cx + 2, cy, 6);
      setPx(cx, cy - 2, 6); setPx(cx, cy + 2, 6);
      setPx(cx - 1, cy - 1, 4); setPx(cx + 1, cy + 1, 4);
      setPx(cx - 1, cy + 1, 4); setPx(cx + 1, cy - 1, 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Fan-shaped icy wind stream roaring left (9, 36) -> fanning out wide to right (63, 36)
    const streams = [-1, -0.5, 0, 0.5, 1];
    for (let k = 0; k < streams.length; k++) {
      const sy = streams[k];
      for (let i = 0; i <= 52; i++) {
        const p = i / 52; // 0 left origin .. 1 right edge
        const x = 10 + p * 50;
        const spread = 2.0 + Math.pow(p, 0.85) * 20.0;
        const wave = Math.sin(p * 7.5 - phase * 2 + k * 1.1) * (1.5 + p * 2.5);
        const y = 35.5 + sy * spread + wave;
        const r = (2.1 + Math.pow(p, 0.8) * 3.8) * (p > 0.85 ? (1 - p) / 0.15 * 0.65 + 0.35 : 1.0);
        // Dissolve right tip cleanly with checkerboard puffs
        if (p > 0.88 && ((Math.round(x) + Math.round(y)) & 1) === 0) continue;
        const cOuter = Math.abs(sy) > 0.7 ? 2 : 3;
        const cMid = Math.abs(sy) > 0.4 ? 4 : 5;
        disc(x, y, r, cOuter);
        if (r > 1.3) disc(x, y - 0.5, r * 0.72, cMid);
        if (Math.abs(sy) <= 0.5 && p < 0.75) disc(x, y - 0.6, Math.max(0.5, r * 0.42), 6);
      }
    }

    // Crisp rushing white wind ribbons slicing horizontally through the fan
    for (let r = 0; r < 3; r++) {
      const rp = (u * 2 + r * 0.33) % 1;
      const x0 = 12 + rp * 34;
      const len = 12;
      for (let j = 0; j < len; j++) {
        const p = (x0 + j - 10) / 52;
        const y = 35.5 + (r - 1) * (3 + p * 12) + Math.sin(p * 8 - phase * 2) * 1.5;
        setPx(x0 + j, y, 6);
      }
    }

    // Tiny snowflakes & sharp ice specks racing left -> right through the blizzard!
    const flakes = [
      { sy: -0.75, off: 0.08, big: 1 },
      { sy: 0.68,  off: 0.25, big: 1 },
      { sy: -0.25, off: 0.45, big: 0 },
      { sy: 0.22,  off: 0.62, big: 1 },
      { sy: -0.52, off: 0.78, big: 0 },
      { sy: 0.82,  off: 0.88, big: 0 },
      { sy: -0.05, off: 0.16, big: 0 },
      { sy: 0.48,  off: 0.36, big: 0 },
    ];
    for (let i = 0; i < flakes.length; i++) {
      const fl = flakes[i];
      const fp = (u + fl.off) % 1;
      const fx = 12 + fp * 49;
      const fy = 35.5 + fl.sy * (2.5 + fp * 21.0) + Math.sin(fp * TAU + i) * 1.8;
      snowStar(fx, fy, fl.big && fp > 0.25 && fp < 0.85);
    }

    // Left cold origin glint core
    disc(10.5, 35.5, 3.2, 4);
    disc(10.5, 35.5, 1.8, 6);

    // 1px deep frost-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frostbreath_16bit;
},
function(){
const flamebreath_16bit = (() => {
  // 紅蓮の火炎ブレス　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [46, 12, 16],      // 1: dark maroon-black outline
    [122, 18, 22],     // 2: deep crimson edge
    [198, 38, 22],     // 3: blazing red flame
    [240, 96, 22],     // 4: vivid dragon orange
    [254, 168, 34],    // 5: bright amber
    [255, 222, 74],    // 6: intense golden flame
    [255, 248, 174],   // 7: hot pale yellow
    [255, 255, 238],   // 8: white-hot throat nozzle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 5 roaring jagged dragon fire ribbons fanning dramatically left -> right
    const streams = [-1, -0.5, 0, 0.5, 1];
    for (let k = 0; k < streams.length; k++) {
      const sy = streams[k];
      const absS = Math.abs(sy);
      for (let i = 0; i <= 54; i++) {
        const p = i / 54;
        const tipCut = 0.88 + 0.12 * Math.sin(phase * 3 + k * 2.1);
        if (p > tipCut) continue;
        const x = 9 + p * 51;
        const spread = 2.0 + Math.pow(p, 0.85) * 19.5;
        const wave = Math.sin(p * 8.0 - phase * 2 + k * 1.4) * (1.2 + p * 3.2);
        const y = 35.5 + sy * spread + wave;
        const r = (2.4 + Math.pow(p, 0.72) * 5.2) * (1 - Math.pow(p / tipCut, 3.0) * 0.72);
        disc(x, y, r, 2);
        disc(x - 0.5, y, r * 0.82, 3);
        disc(x - 0.8, y, r * 0.66, 4);
        if (p < 0.78) disc(x - 1.0, y, r * 0.48, 5);
        if (absS <= 0.5 && p < 0.64) disc(x - 1.2, y, r * 0.34, 6);
        if (absS === 0 && p < 0.42) disc(x - 1.0, y, r * 0.25, 7);
      }
    }

    // Blazing white-hot nozzle core on the left origin
    disc(11, 35.5, 5.2, 5);
    disc(10.5, 35.5, 3.8, 7);
    disc(10, 35.5, 2.3, 8);

    // Floating red/orange flame embers peeled off edges
    for (let i = 0; i < 9; i++) {
      const ep = (u * 2 + i * 0.12) % 1;
      const side = i % 2 ? 1 : -1;
      const ex = 22 + ep * 38;
      const ey = 35.5 + side * (11 + ep * 12) + Math.sin(phase * 2 + i) * 2;
      setPx(ex, ey, ep < 0.35 ? 6 : ep < 0.68 ? 4 : 3);
      if (ep < 0.3 && i % 2 === 0) setPx(ex - 1, ey, 4);
    }

    // 1px deep maroon-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamebreath_16bit;
}
]);
