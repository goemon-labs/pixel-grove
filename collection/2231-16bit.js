window.pixelBatch("2231-16bit",[
function(){
const waterblade_16bit = (() => {
  // 水流斬波　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 34, 68],      // 1: deep marine outline
    [24, 78, 162],     // 2: deep translucent blue
    [48, 146, 226],    // 3: clear aqua water
    [108, 208, 248],   // 4: bright splash cyan
    [194, 242, 255],   // 5: pale frothy seafoam
    [255, 255, 255],   // 6: pure white blade crest & bubbles
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  const bubbles = [
    { ox: -7,  oy: -15, ph: 0.00, r: 2.2 },
    { ox: -12, oy: -5,  ph: 0.22, r: 2.6 },
    { ox: -8,  oy: 5,   ph: 0.44, r: 2.1 },
    { ox: -14, oy: 12,  ph: 0.66, r: 2.3 },
    { ox: -4,  oy: 16,  ph: 0.85, r: 1.9 },
    { ox: -16, oy: -10, ph: 0.35, r: 1.8 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Tighter horizontal lunge so occ stays cleanly ~85%!
    const lunge = Math.sin(phase) * 3.0 + 1.5;
    const cx = 34 + lunge;
    const cy = 35;

    // 1. Sleek sharply tapered curved water blade
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const a = -1.24 + s * 2.48;
      const r = 22.5;
      const bx = cx - 4 + Math.cos(a) * r;
      const by = cy + Math.sin(a) * r;
      const env = Math.pow(Math.sin(s * Math.PI), 0.78);
      const thick = 5.4 * env;
      if (thick < 0.6) continue;

      for (let dy = -Math.ceil(thick); dy <= Math.ceil(thick); dy++) {
        for (let dx = -Math.ceil(thick + 3.5); dx <= Math.ceil(thick); dx++) {
          const d = Math.hypot(dx < 0 ? dx * 0.74 : dx, dy);
          if (d > thick) continue;
          const x = bx + dx, y = by + dy;
          const edgeGlow = Math.cos(a) * dx + Math.sin(a) * dy;
          const sheen = Math.sin(s * 10 - phase * 3);
          let c;
          if (edgeGlow > thick * 0.44) c = 6;
          else if (edgeGlow > thick * 0.14) c = sheen > 0.2 ? 6 : 5;
          else if (d < thick * 0.62) c = ((Math.round(x) + Math.round(y)) & 1) === 0 ? 4 : 3;
          else if (dx < -thick * 0.35) c = 2;
          else c = 3;
          setPx(x, y, c);
        }
      }
    }

    // 2. Trailing bubbly white-cyan foam wake staying cleanly within bounds
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const bu = (u + b.ph) % 1;
      const bx = Math.max(9, cx + b.ox - bu * 9.5);
      const by = cy + b.oy + Math.sin(bu * TAU + i) * 2.0;
      if (bu < 0.78) {
        const br = b.r * (0.65 + 0.42 * (1 - bu));
        disc(bx, by, br, 3);
        disc(bx, by, Math.max(0.5, br * 0.7), 5);
        setPx(bx - 0.4, by - 0.4, 6);
      } else {
        const p = (bu - 0.78) / 0.22;
        const dr = 1.4 + p * 2.0;
        setPx(bx - dr, by, 5); setPx(bx + dr, by, 5);
        setPx(bx, by - dr, 6); setPx(bx, by + dr, 4);
      }
    }

    // Leading white splash droplets
    for (let k = -2; k <= 2; k++) {
      const a = k * 0.44;
      setPx(cx + 19.5 * Math.cos(a) + 2, cy + 19.5 * Math.sin(a), k === 0 ? 6 : 5);
    }

    // Crisp 1px deep marine outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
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
return waterblade_16bit;
},
function(){
const bubbleburst_16bit = (() => {
  // 泡の破裂　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 54, 96],      // 1: deep cerulean outline
    [46, 126, 198],    // 2: crisp blue bubble rim
    [116, 206, 248],   // 3: sky cyan sheen
    [194, 242, 255],   // 4: icy inner glow
    [248, 178, 214],   // 5: pale pink iridescence
    [255, 255, 255],   // 6: pure white specular glint & pop ring
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawBubble(cx, cy, r) {
    const ri = Math.ceil(r + 0.5);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (d > r - 1.35) {
          const pinkZone = dx > r * 0.05 && dy > r * 0.05;
          const topLight = dx < 0 && dy < 0;
          setPx(cx + dx, cy + dy, pinkZone ? 5 : (topLight ? 4 : 2));
        } else if (d > r - 2.6) {
          const pinkZone = dx > r * 0.15 && dy > r * 0.1;
          if (pinkZone) setPx(cx + dx, cy + dy, 5);
          else if (dy < -r * 0.2 && dx < 0) setPx(cx + dx, cy + dy, 4);
          else if (((Math.round(cx + dx) + Math.round(cy + dy)) & 1) === 0) setPx(cx + dx, cy + dy, 3);
        } else if (((Math.round(cx + dx) + Math.round(cy + dy)) & 3) === 0) {
          setPx(cx + dx, cy + dy, 4);
        }
      }
    }
    const hx = cx - r * 0.38, hy = cy - r * 0.38;
    disc(hx, hy, Math.max(0.9, r * 0.18), 6);
    if (r >= 6.5) {
      setPx(hx + r * 0.24, hy - r * 0.12, 6);
      setPx(hx - r * 0.12, hy + r * 0.24, 4);
    }
    setPx(cx + r * 0.42, cy + r * 0.36, 6);
  }

  function drawPop(cx, cy, r, k) {
    const ringR = r * (0.85 + k * 0.52);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.3;
      const px0 = cx + Math.cos(a) * ringR;
      const py0 = cy + Math.sin(a) * ringR;
      const dr = (1 - k * 0.72) * (i % 2 === 0 ? 1.5 : 1.0);
      if (dr < 0.45) setPx(px0, py0, i % 2 === 0 ? 6 : 3);
      else {
        disc(px0, py0, dr, i % 3 === 0 ? 5 : 3);
        setPx(px0, py0, 6);
      }
    }
    if (k < 0.35) {
      for (let m = -2; m <= 2; m++) {
        setPx(cx + m, cy, 6);
        setPx(cx, cy + m, 6);
      }
    }
  }

  // Tighter vertical travel so occ lands cleanly ~83%!
  const bubbles = [
    { x: 23, r: 7.0, ph: 0.72, yBot: 54, yTop: 18 },
    { x: 46, r: 8.0, ph: 0.50, yBot: 54, yTop: 19 },
    { x: 34, r: 6.2, ph: 0.30, yBot: 55, yTop: 20 },
    { x: 19, r: 5.2, ph: 0.14, yBot: 55, yTop: 24 },
    { x: 50, r: 5.8, ph: 0.92, yBot: 55, yTop: 22 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const bu = (u + b.ph) % 1;
      const bx = b.x + Math.sin(bu * TAU * 1.5 + i * 1.7) * 2.2;
      if (bu < 0.78) {
        const rise = bu / 0.78;
        const by = b.yBot + (b.yTop - b.yBot) * rise;
        const grow = 0.78 + 0.24 * Math.sin(Math.min(1, rise * 1.2) * (Math.PI / 2));
        drawBubble(bx, by, b.r * grow);
      } else {
        drawPop(bx, b.yTop, b.r, (bu - 0.78) / 0.22);
      }
    }

    // Crisp 1px deep cerulean outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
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
return bubbleburst_16bit;
},
function(){
const tsunamisurge_16bit = (() => {
  // 大波のうねり　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 24, 56],      // 1: deep midnight navy outline
    [18, 48, 118],     // 2: deep ocean shadow
    [32, 96, 188],     // 3: rich tidal blue
    [66, 162, 232],    // 4: bright sea cyan
    [154, 224, 252],   // 5: pale seafoam crest
    [255, 255, 255],   // 6: crisp white wave foam & spray
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const surge = Math.sin(phase) * 2.5;
    const swell = Math.sin(phase) * 2.0;

    // 1. Broad iconic sweeping great tidal wave profile (wide roaring wave base -> curling crest!)
    for (let y = 16; y <= 55; y++) {
      for (let x = 9; x <= 59; x++) {
        const lx = x - surge;
        // Back left sweeping curve rising toward crest
        const backSlope = 54 - 32 * Math.pow(Math.max(0, Math.min(1, (lx - 10) / 34)), 1.35);
        // Bottom sweeping frothy belly edge
        const botY = 55 - Math.pow(Math.max(0, lx - 38) / 14, 2) * 3.5;
        if (y > botY) continue;
        // Right underside hollow barrel cutout!
        const hx = lx - 48;
        const hy = y - (41 - swell * 0.4);
        const hollow = Math.hypot(hx * 0.85, hy);
        const inBody = (y >= backSlope - swell * 0.4) && (lx <= 46) && (hollow >= 11.5 || lx < 36);
        // Upper right curling hook crest overhanging hollow!
        const crestD = Math.hypot((lx - 43) * 0.9, y - (24 - swell * 0.6));
        const inHook = crestD <= 13.5 && (y <= 34 || lx >= 36) && hollow >= 8.2;
        if (!inBody && !inHook) continue;

        // Taper rounded bottom-left trailing wave edge
        if (lx < 15 && y > 48 && Math.hypot(lx - 16, y - 48) > 8.5) continue;

        const stripe = Math.sin((y - backSlope) * 0.42 + lx * 0.14 - phase * 2);
        let c;
        if (y > 51) c = 2;
        else if (hollow < 14.5 && lx > 34) c = 2;
        else if (y < backSlope + 2.6 && lx > 20) c = 4;
        else if (stripe > 0.65 && y < 48) c = 4;
        else if (y > 45 && ((x + y) & 1) === 0) c = 2;
        else c = 3;
        setPx(x, y, c);
      }
    }

    // 2. Sculpted frothy white curling foam wave crest along top-right hook!
    const crest = [
      [29 + surge, 26 - swell, 3.0],
      [35 + surge, 21 - swell, 3.8],
      [42 + surge, 18 - swell, 4.4],
      [49 + surge, 21 - swell, 4.6],
      [54 + surge, 26 - swell, 4.1],
      [55 + surge, 31 - swell, 3.3],
      [51 + surge, 35 - swell, 2.5],
    ];
    for (let i = 0; i < crest.length; i++) {
      const [px0, py0, rr] = crest[i];
      const wob = Math.sin(phase * 2 + i * 1.1) * 0.9;
      disc(px0, py0 + wob, rr, 4);
      disc(px0 + 0.4, py0 - 0.6 + wob, rr * 0.78, 5);
      disc(px0 + 0.6, py0 - 1.2 + wob, rr * 0.54, 6);
    }

    // White foam churning streaks rushing along bottom wave lip
    for (let i = 0; i < 6; i++) {
      const fx = 14 + i * 5.2 + Math.sin(phase * 2 + i) * 1.4;
      disc(fx, 53 + (i % 2), 2.1, 5);
      setPx(fx, 52 + (i % 2), 6);
    }

    // 3. Flying crisp white spray claws flinging right
    for (let i = 0; i < 9; i++) {
      const su = (u * 1.5 + i * 0.11) % 1;
      const sx = 50 + surge + su * 10;
      const sy = 20 - swell + (i * 2.1) - Math.sin(su * Math.PI) * 5.5 + su * su * 13;
      if (sx > 62 || sy > 56 || sy < 7) continue;
      const dr = (1 - su * 0.55) * (i % 2 === 0 ? 1.6 : 1.0);
      disc(sx, sy, dr, 5);
      setPx(sx, sy - 0.2, 6);
    }

    // Crisp 1px deep midnight navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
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
return tsunamisurge_16bit;
},
function(){
const windblades_16bit = (() => {
  // かまいたち　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 52, 42],      // 1: deep forest-teal outline
    [32, 108, 78],     // 2: shaded wind jade
    [76, 186, 128],    // 3: crisp mint wind
    [146, 232, 178],   // 4: pale emerald blade
    [216, 252, 228],   // 5: gleaming light wind
    [255, 255, 255],   // 6: pure white razor flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSickle(cx, cy, scale, flash) {
    // Sleek right-facing curved wind sickle blade + thin white speed trails
    const r = 13.5 * scale;
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const a = -1.18 + s * 2.36;
      const px0 = cx - 4 * scale + Math.cos(a) * r;
      const py0 = cy + Math.sin(a) * r * 0.88;
      const env = Math.sin(s * Math.PI);
      const w = 3.2 * scale * env;
      if (w < 0.4) continue;
      disc(px0, py0, w, 2);
      disc(px0 + 0.4, py0, w * 0.78, 3);
      disc(px0 + Math.cos(a) * w * 0.25, py0, w * 0.52, flash > 0.5 ? 5 : 4);
      if (w > 0.9) setPx(px0 + Math.cos(a) * (w * 0.55), py0 + Math.sin(a) * (w * 0.2), flash > 0.35 ? 6 : 5);
    }

    // Thin horizontal white wind speed streaks behind blade
    for (let k = -1; k <= 1; k++) {
      const ty = cy + k * (5.2 * scale);
      const tx1 = cx + (k === 0 ? 5 : 0) * scale;
      const tx0 = Math.max(5, tx1 - (14 + (k === 0 ? 6 : 0)) * scale);
      for (let x = Math.round(tx0); x <= Math.round(tx1); x++) {
        const f = (x - tx0) / Math.max(1, tx1 - tx0);
        if (f < 0.3 && (x & 1) === 0) continue;
        setPx(x, ty, f > 0.65 && flash > 0.3 ? 6 : (f > 0.4 ? 5 : 4));
      }
    }
  }

  // Three staggered wind blades darting rightward at varied heights
  const blades = [
    { oy: -17, ox: -8, sc: 0.95, ph: 0.00 },
    { oy: 0,   ox: 8,  sc: 1.15, ph: 0.33 },
    { oy: 17,  ox: -3, sc: 0.90, ph: 0.67 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      // Smooth zipping advance and snappy loop within canvas bounds!
      const bu = (u + b.ph) % 1;
      const xShift = Math.sin(bu * TAU) * 8.5 + (bu - 0.5) * 8.0;
      const cx = Math.max(20, Math.min(52, 34 + b.ox + xShift * 0.65));
      const cy = 35 + b.oy;
      const flash = Math.pow(Math.sin(bu * Math.PI), 2);
      drawSickle(cx, cy, b.sc, flash);
    }

    // Crisp 1px deep forest-teal outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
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
return windblades_16bit;
},
function(){
const featherflurry_16bit = (() => {
  // 羽根吹雪　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [76, 56, 30],      // 1: deep warm bronze outline
    [186, 144, 62],    // 2: shaded soft gold back
    [238, 206, 118],   // 3: pale golden vane
    [255, 242, 186],   // 4: warm cream edge
    [226, 236, 248],   // 5: cool soft feather shadow
    [255, 255, 255],   // 6: pure white feather glow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  function drawFeather(cx, cy, ang, flip, scale, goldSide) {
    // Plump soft unmistakable angel/bird feather with distinct quill & rounded plume vane!
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 8.4 * scale;
    const wid = 3.6 * scale * Math.max(0.45, Math.abs(flip));
    const r = Math.ceil(len + 2);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const curve = Math.sin(u * Math.PI) * 1.1 * scale;
        const dly = ly - curve;
        if (u < 0.20) {
          if (Math.abs(dly) <= 0.6) setPx(cx + dx, cy + dy, goldSide ? 2 : 5);
          continue;
        }
        const wu = (u - 0.20) / 0.80;
        const w = wid * Math.pow(Math.sin(Math.pow(wu, 0.72) * Math.PI), 0.78);
        if (Math.abs(dly) > w) continue;

        let c;
        if (Math.abs(dly) < 0.55) c = goldSide ? 4 : 5;
        else if (goldSide) c = dly < 0 ? 4 : (wu > 0.5 ? 3 : 2);
        else c = dly < -w * 0.2 ? 6 : (wu < 0.35 ? 5 : 6);
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function goldMote(x, y, big) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 6);
    setPx(ix - 1, iy, 3); setPx(ix + 1, iy, 3);
    setPx(ix, iy - 1, 3); setPx(ix, iy + 1, 3);
    if (big) {
      setPx(ix - 2, iy, 2); setPx(ix + 2, iy, 2);
      setPx(ix, iy - 2, 2); setPx(ix, iy + 2, 2);
    }
  }

  // Balanced 7 lush feathers drifting gently rightward inside occ ~83%!
  const feathers = [
    { ph: 0.00, oy: -12, sc: 1.04 }, { ph: 0.14, oy: 8,   sc: 0.92 },
    { ph: 0.29, oy: -2,  sc: 1.12 }, { ph: 0.43, oy: 13,  sc: 0.88 },
    { ph: 0.57, oy: -14, sc: 0.96 }, { ph: 0.71, oy: 3,   sc: 1.06 },
    { ph: 0.86, oy: -6,  sc: 0.94 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Subtle twinkling golden star dust in the gaps
    const motes = [
      [18, 22, 0.1], [34, 17, 0.3], [50, 23, 0.5],
      [25, 48, 0.7], [43, 50, 0.9], [52, 38, 0.4],
    ];
    for (let i = 0; i < motes.length; i++) {
      const [mx, my, ph] = motes[i];
      const glow = Math.sin((u + ph) * TAU * 2) * 0.5 + 0.5;
      if (glow > 0.35) goldMote(mx + Math.sin(phase + i) * 1.5, my + Math.cos(phase + i) * 1.5, glow > 0.75);
    }

    // Lush plump white & pale-gold feathers floating gracefully rightward
    for (let i = 0; i < feathers.length; i++) {
      const f = feathers[i];
      const fu = (u + f.ph) % 1;
      const x = 14 + fu * 42; // 14..56 -> clean ~83% occ!
      const y = 35 + f.oy + Math.sin(fu * TAU * 1.2 - phase + i) * 5.2;
      const ang = -0.45 + Math.sin(phase + i * 1.3) * 0.55;
      const flip = Math.cos(phase + i * 1.15);
      drawFeather(x, y, ang, flip, f.sc, flip < 0);
    }

    // Crisp 1px deep warm bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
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
return featherflurry_16bit;
},
function(){
const leafstorm_16bit = (() => {
  // 木の葉の嵐　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 46, 24],      // 1: deep forest outline
    [28, 92, 40],      // 2: dark leaf shade / vein
    [52, 154, 58],     // 3: vivid emerald leaf
    [122, 212, 66],    // 4: bright chartreuse leaf
    [200, 244, 152],   // 5: pale lime wind glint
    [255, 255, 255],   // 6: crisp white wind swirl
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function drawLeaf(cx, cy, ang, scale, bright) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 4.6 * scale;
    const wid = 2.6 * scale;
    const r = Math.ceil(len + 1);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const w = wid * Math.sin(u * Math.PI);
        if (Math.abs(ly) > w) continue;
        let c;
        if (Math.abs(ly) < 0.45 && u > 0.15 && u < 0.85) c = 2;
        else if (bright) c = ly < 0 ? 5 : 4;
        else c = ly < 0 ? 4 : 3;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  const leaves = [];
  for (let i = 0; i < 12; i++) {
    leaves.push({
      a0: (i / 12) * TAU,
      rOff: (i % 3 - 1) * 4.4,
      sc: 0.86 + (i % 3) * 0.16,
      bright: i % 2 === 0,
      spin: (i % 2 === 0 ? 1 : -1) * 2,
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35;
    const cy = 35;

    // Short wispy curved white wind arcs (no continuous wreath ring!)
    for (let arc = 0; arc < 3; arc++) {
      const a0 = phase + (arc / 3) * TAU;
      for (let s = 0; s <= 18; s++) {
        const f = s / 18;
        const a = a0 + f * 0.85;
        const rx = 18.0 + arc * 2.2;
        const ry = 14.5 + arc * 1.8;
        setPx(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, f > 0.25 && f < 0.75 ? 6 : 5);
      }
    }

    // Center sweeping wind curl across vortex
    for (let s = 0; s <= 22; s++) {
      const f = s / 22;
      setPx(23 + f * 24, 35 + Math.sin(f * TAU - phase * 2) * 5.0, f > 0.25 && f < 0.75 ? 6 : 5);
    }

    // Swirling vivid emerald & chartreuse leaves
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      const a = lf.a0 + phase;
      const rx = 20.5 + lf.rOff;
      const ry = 16.5 + lf.rOff * 0.75;
      drawLeaf(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, a + phase * lf.spin, lf.sc, lf.bright);
    }

    // Crisp 1px deep forest outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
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
return leafstorm_16bit;
},
function(){
const rockeruption_16bit = (() => {
  // 岩石隆起　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 24, 20],      // 1: deep charcoal-brown outline
    [76, 58, 48],      // 2: deep shaded rock facet
    [118, 94, 78],     // 3: mid brown-gray stone
    [164, 134, 110],   // 4: lit rock facet highlight
    [198, 172, 144],   // 5: bright rim bevel / dust
    [226, 208, 184],   // 6: sunlit dust puff highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawRockSpike(bx, by, h, halfW, lean) {
    if (h < 8) return;
    const ty = by - h;
    const botY = by + 3;
    for (let y = Math.round(ty); y <= Math.round(botY); y++) {
      const f = (y - ty) / Math.max(1, by - ty); // 0 = apex, 1 = base
      let hw;
      if (y <= by) {
        // Jagged angular crag taper
        const notch = Math.sin(f * 10 + bx) * 0.14;
        hw = halfW * Math.pow(f, 0.72) * (1 + notch);
      } else {
        hw = halfW * (1 - ((y - by) / 3.5) * 0.45);
      }
      const cx = bx + lean * Math.max(0, by - y);
      const xL = Math.round(cx - hw);
      const xR = Math.round(cx + hw);
      const ridge = cx - hw * 0.12 + Math.sin(y * 0.4 + bx) * 1.1;

      for (let x = xL; x <= xR; x++) {
        // Internal rock outline border separating overlapping spires
        if (x === xL || x === xR || y === Math.round(ty)) {
          setPx(x, y, 1);
          continue;
        }
        let c;
        if (x < ridge) {
          c = (f < 0.45 || x === xL + 1) ? 5 : 4;
        } else if (x < ridge + hw * 0.45) {
          c = f < 0.3 ? 4 : 3;
        } else {
          c = 2;
        }
        // Subtle strata cracks for chunky craggy stone texture
        if ((y + x * 2) % 11 === 0 && x > xL + 2 && x < xR - 2) {
          c = Math.max(2, c - 1);
        }
        setPx(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // Frame 0 = dramatic peak eruption! Holds, settles partially down, erupts forcefully back!
    let emerge;
    if (u < 0.28) {
      emerge = 1.0 - 0.04 * Math.sin((u / 0.28) * Math.PI);
    } else if (u < 0.68) {
      const k = (u - 0.28) / 0.40;
      emerge = 1.0 - 0.42 * (k * k * (3 - 2 * k));
    } else if (u < 0.82) {
      emerge = 0.58;
    } else {
      const k = (u - 0.82) / 0.18;
      emerge = 0.58 + 0.42 * (1 - Math.pow(1 - k, 3));
    }

    const baseY = 55;

    // 1. Billowing warm tan dust clouds behind spire bases (no flat ground!)
    const backPuffs = [
      [-17, -1, 6.2], [17, -1, 5.8], [-9, 2, 5.6], [9, 2, 5.4],
    ];
    for (let i = 0; i < backPuffs.length; i++) {
      const [ox, oy, r0] = backPuffs[i];
      const swell = Math.sin(u * TAU + i * 1.4) * 0.9;
      disc(35 + ox, baseY + oy - (1 - emerge) * 3, r0 + swell, 5);
      disc(35 + ox - 0.6, baseY + oy - 1.2 - (1 - emerge) * 3, (r0 + swell) * 0.65, 6);
    }

    // 2. Flanking left & right angled rock pillars
    drawRockSpike(21, baseY, 31 * emerge, 8.2, -0.20);
    drawRockSpike(49, baseY, 27 * emerge, 7.6, 0.22);

    // 3. Commanding tallest central jagged basalt spire
    drawRockSpike(35, baseY + 1, 46 * emerge, 10.6, 0.02);

    // 4. Foreground dust clouds rolling softly around base
    const frontPuffs = [
      [-13, 3, 5.0], [13, 3, 4.8], [0, 4, 4.6], [-21, 2, 3.8], [21, 2, 3.8],
    ];
    for (let i = 0; i < frontPuffs.length; i++) {
      const [ox, oy, r0] = frontPuffs[i];
      const rr = r0 + Math.cos(u * TAU + i * 1.2) * 0.8;
      disc(35 + ox, baseY + oy, rr, 4);
      disc(35 + ox, baseY + oy - 0.9, rr * 0.72, 5);
      disc(35 + ox - 0.5, baseY + oy - 1.6, rr * 0.48, 6);
    }

    // 5. Flying small stone pebbles jumping up & tumbling down
    const pebbles = [
      { ox: -15, xSp: -9, h: 25, ph: 0.0, r: 2.1 },
      { ox: 14,  xSp: 10, h: 28, ph: 0.12, r: 2.3 },
      { ox: -7,  xSp: -12, h: 32, ph: 0.35, r: 1.8 },
      { ox: 8,   xSp: 11, h: 22, ph: 0.55, r: 1.9 },
      { ox: -18, xSp: -4, h: 18, ph: 0.72, r: 1.6 },
      { ox: 18,  xSp: 5,  h: 20, ph: 0.85, r: 1.7 },
    ];
    for (const pb of pebbles) {
      const pu = (u + pb.ph) % 1;
      const px0 = 35 + pb.ox + pb.xSp * pu;
      const py0 = baseY - 6 - 4 * pb.h * pu * (1 - pu);
      if (py0 < 6 || px0 < 5 || px0 > S - 6) continue;
      disc(px0, py0, pb.r, 2);
      disc(px0 - 0.4, py0 - 0.4, Math.max(0.5, pb.r * 0.65), 4);
    }

    // Crisp 1px deep charcoal-brown outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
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
return rockeruption_16bit;
},
function(){
const sandstorm_16bit = (() => {
  // 砂嵐の渦　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [66, 44, 22],      // 1: deep warm umber outline
    [136, 94, 46],     // 2: dusty brown shadow
    [194, 142, 74],    // 3: rich ochre wind band
    [228, 186, 114],   // 4: warm pale sand
    [248, 222, 162],   // 5: bright sunlit dust
    [255, 246, 214],   // 6: sparkling fine sand glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 1. Sleek layered horizontal sweeping ochre wind ribbons (not lumpy brown twigs!)
    const bands = [
      { cy: 20, amp: 3.8, ph: 0.0, w: 2.3 },
      { cy: 30, amp: 4.5, ph: 1.5, w: 2.8 },
      { cy: 40, amp: 4.8, ph: 3.1, w: 3.0 },
      { cy: 50, amp: 3.5, ph: 4.5, w: 2.2 },
    ];
    for (let b = 0; b < bands.length; b++) {
      const bn = bands[b];
      const steps = 88;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const x = 9 + s * 52;
        const y = bn.cy + Math.sin(s * TAU * 1.1 - phase * 2 + bn.ph) * bn.amp;
        const env = Math.pow(Math.sin(s * Math.PI), 0.78);
        const th = bn.w * env;
        if (th < 0.42) continue;
        disc(x, y, th, 2);
        disc(x, y - 0.3, Math.max(0.4, th * 0.74), 3);
        disc(x, y - 0.6, Math.max(0.35, th * 0.48), b % 2 === 0 ? 5 : 4);
      }
    }

    // 2. Soft billowing translucent-looking sand dust puffs rushing mid-stream
    for (let i = 0; i < 4; i++) {
      const pu = (u + i * 0.25) % 1;
      const px0 = 13 + pu * 44;
      const py0 = 27 + (i % 2) * 14 + Math.sin(pu * TAU + i) * 3.0;
      const pr = Math.sin(pu * Math.PI) * 5.0;
      if (pr < 1.2) continue;
      disc(px0, py0, pr, 3);
      disc(px0, py0 - 0.6, pr * 0.72, 4);
      disc(px0 - 0.5, py0 - 1.0, pr * 0.42, 5);
    }

    // 3. Abundant fine golden sand grains racing swiftly left -> right
    for (let i = 0; i < 28; i++) {
      const gu = (u * 2 + i * 0.0357) % 1;
      const gx = 9 + gu * 52;
      const gy = 14 + ((i * 17) % 42) + Math.sin(gu * TAU * 1.5 - phase + i) * 3.0;
      if (gy < 8 || gy > 61) continue;
      setPx(gx, gy, i % 4 === 0 ? 6 : i % 2 === 0 ? 5 : 4);
      if (i % 5 === 0) setPx(gx - 1, gy, 3);
    }

    // Crisp 1px deep warm umber outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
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
return sandstorm_16bit;
},
function(){
const thornbind_16bit = (() => {
  // 茨の拘束　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 26, 18],      // 1: deep pine-black outline
    [22, 62, 34],      // 2: dark briar vine shadow
    [38, 108, 52],     // 3: deep forest vine green
    [76, 162, 74],     // 4: lit vine ridge / thorn base
    [136, 198, 114],   // 5: sharp thorn highlight
    [118, 22, 36],     // 6: dark crimson bud shadow
    [194, 42, 62],     // 7: vivid dark red rosebud
    [244, 118, 132],   // 8: bud petal rim highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawThorn(x, y, dirX, dirY) {
    const len = 4.6;
    for (let s = 0; s <= 6; s++) {
      const f = s / 6;
      const px0 = x + dirX * len * f;
      const py0 = y + dirY * len * f;
      const r = (1 - f) * 1.1;
      disc(px0, py0, r, f > 0.6 ? 5 : 2);
      if (f > 0.4) setPx(px0, py0, 5);
    }
  }

  function drawRoseBud(cx, cy, openAmt) {
    // Small dark crimson briar rosebud opening gently as vines tighten!
    disc(cx, cy, 2.7 + openAmt * 0.7, 6);
    disc(cx, cy - 0.5, 2.0 + openAmt * 0.5, 7);
    if (openAmt > 0.35) {
      // Slightly parting crimson petals
      setPx(cx - 2, cy - 1, 7); setPx(cx + 2, cy - 1, 7);
      setPx(cx - 2, cy - 2, 8); setPx(cx + 2, cy - 2, 8);
      setPx(cx, cy - 2, 8);
      setPx(cx, cy - 1, 6); // dark inner fold
    } else {
      setPx(cx - 0.5, cy - 1.2, 8);
    }
  }

  function drawVineStrand(frontPass, phase, tighten, openAmt, strandOff) {
    const samples = 135;
    const rxBase = 21.5 - tighten * 4.5;
    for (let i = 0; i <= samples; i++) {
      const s = i / samples; // 0 = bottom, 1 = top
      const a = s * TAU * 2.15 + strandOff + Math.sin(phase) * 0.25;
      const z = Math.sin(a);
      if (frontPass ? z < 0 : z >= 0) continue;
      const env = 0.72 + 0.28 * Math.sin(s * Math.PI);
      const rx = rxBase * env;
      const px0 = 35 + Math.cos(a) * rx;
      const py0 = 58 - s * 48;
      const th = (frontPass ? 2.8 : 2.1) * (0.6 + 0.4 * Math.sin(s * Math.PI));
      if (th < 0.7) continue;

      if (frontPass) {
        disc(px0, py0, th, 2);
        disc(px0, py0 - 0.45, th * 0.76, 3);
        disc(px0 - 0.3, py0 - 0.85, th * 0.45, 4);
      } else {
        disc(px0, py0, th, 2);
        disc(px0, py0 - 0.4, th * 0.52, 3);
      }

      // Sharp wicked thorns sprouting outward every ~13 samples
      if (i > 6 && i < samples - 6 && i % 13 === 0) {
        const outX = Math.cos(a);
        const outY = -0.35;
        const d = Math.hypot(outX, outY) || 1;
        drawThorn(px0, py0, outX / d, outY / d);
      }

      // Dark red flower buds peeking open on front crossings when vines squeeze tight
      if (frontPass && (i === 32 || i === 98) && strandOff === 0) {
        drawRoseBud(px0, py0 - 2.2, openAmt);
      }
      if (frontPass && i === 65 && strandOff > 0) {
        drawRoseBud(px0, py0 - 2.2, openAmt);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Smooth squeezing tension cycle; rosebuds crack open as vines cinch inward!
    const tighten = Math.sin(phase) * 0.5 + 0.5;
    const openAmt = Math.pow(tighten, 1.3);

    // 1. Back passes of intertwined helical briar vines
    drawVineStrand(false, phase, tighten, openAmt, 0);
    drawVineStrand(false, phase, tighten, openAmt, Math.PI);

    // 2. Front passes with dark red rosebuds blooming slightly
    drawVineStrand(true, phase, tighten, openAmt, 0);
    drawVineStrand(true, phase, tighten, openAmt, Math.PI);

    // Crisp 1px deep pine-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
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
return thornbind_16bit;
},
function(){
const sunbeam_16bit = (() => {
  // 閃光照射　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [104, 68, 22],     // 1: deep amber-bronze outline
    [192, 134, 38],    // 2: warm golden edge
    [242, 194, 72],    // 3: rich sunlight gold
    [255, 228, 128],   // 4: bright warm ray
    [255, 248, 200],   // 5: pale sunlit cream
    [255, 255, 255],   // 6: pure white sun core & dust
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  const motes = [
    { s: 0.16, p: -2.0, ph: 0.0 },  { s: 0.34, p: 4.0,  ph: 0.22 },
    { s: 0.50, p: -5.0, ph: 0.44 }, { s: 0.64, p: 3.0,  ph: 0.66 },
    { s: 0.78, p: -3.0, ph: 0.85 }, { s: 0.30, p: -9.5, ph: 0.35 },
    { s: 0.58, p: 9.0,  ph: 0.58 }, { s: 0.42, p: 1.0,  ph: 0.74 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const breath = Math.sin(phase) * 0.5 + 0.5;
    // Unified dramatic diagonal cone shaft from upper-right (54,15) -> lower-left (15,54)
    const x0 = 54, y0 = 15;
    const x1 = 15, y1 = 54;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const px = -dy / len, py = dx / len;

    const steps = 82;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps; // 0 = upper-right source, 1 = lower-left soft flare
      const bx = x0 + dx * s;
      const by = y0 + dy * s;
      // Graceful spreading cone shaft (single clean beam silhouette, no plank stripes!)
      const hw = (5.0 + s * 13.5) * (0.94 + breath * 0.10);
      const tipFade = Math.min(1, (1 - s) / 0.14);
      const hwi = Math.ceil(hw);
      for (let k = -hwi; k <= hwi; k++) {
        const ad = Math.abs(k);
        if (ad > hw) continue;
        const rn = ad / Math.max(1, hw);
        const wx = bx + px * k;
        const wy = by + py * k;
        const checker = ((Math.round(wx) + Math.round(wy)) & 1) === 0;
        // Soft shimmering diagonal light ray fade near bottom-left end
        if (s > 0.84 && rn > tipFade * 1.15 && !checker) continue;
        const rayBand = Math.sin(rn * 9) * 0.5 + 0.5;
        let c;
        if (rn < 0.30 + breath * 0.08 && s < 0.84) c = 6;
        else if (rn < 0.56) c = (checker || rayBand > 0.45) ? 6 : 5;
        else if (rn < 0.78) c = checker ? 5 : 4;
        else if (rn < 0.92) c = 3;
        else c = 2;
        if (s > 0.88 && c > 4) c = checker ? 4 : 3;
        setPx(wx, wy, c);
      }
    }

    // Glowing solar burst flare crowning the upper-right origin
    const flareR = 4.2 + breath * 1.5;
    disc(x0, y0, flareR + 1.0, 3);
    disc(x0, y0, flareR, 4);
    disc(x0, y0, flareR * 0.72, 5);
    disc(x0, y0, flareR * 0.48, 6);
    for (let k = -5; k <= 5; k++) {
      setPx(x0 + k, y0, Math.abs(k) <= 2 ? 6 : 4);
      setPx(x0, y0 + k, Math.abs(k) <= 2 ? 6 : 4);
    }

    // Gently drifting white sunlit dust motes
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mu = (u + m.ph) % 1;
      const ms = Math.max(0.12, Math.min(0.88, m.s + Math.sin(mu * TAU) * 0.08));
      const mp = m.p + Math.cos(mu * TAU + i) * 2.0;
      const mx = x0 + dx * ms + px * mp;
      const my = y0 + dy * ms + py * mp;
      const glow = Math.sin(mu * TAU * 2 + i) * 0.5 + 0.5;
      setPx(mx, my, 6);
      if (glow > 0.65) {
        setPx(mx - 1, my, 5); setPx(mx + 1, my, 5);
        setPx(mx, my - 1, 5); setPx(mx, my + 1, 5);
      }
    }

    // Crisp 1px deep amber-bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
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
return sunbeam_16bit;
}
]);
