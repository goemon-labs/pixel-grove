window.pixelBatch("2791-16bit",[
function(){
const roast_beef_16bit = (() => {
  // ローストビーフ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 16, 20],      // 1: dark chromatic outline
    // Seared dark-brown outer crust ring of roast beef
    [66, 28, 22],      // 2: crust deep sear
    [112, 48, 32],     // 3: crust rich brown edge
    // Juicy ruby-pink medium-rare beef interior
    [146, 36, 52],     // 4: beef ruby deep shade
    [194, 58, 72],     // 5: beef vivid ruby mid
    [228, 92, 102],    // 6: beef rose-red lit
    [248, 152, 156],   // 7: beef tender glint
    // Glossy rich brown gravy sauce ribbon
    [54, 24, 18],      // 8: sauce deep edge
    [98, 46, 28],      // 9: sauce rich brown
    [234, 198, 152],   // 10: moving gravy specular sheen
    // Fresh vivid green herb sprig garnish
    [32, 92, 34],      // 11: herb dark
    [74, 162, 54],     // 12: herb mid
    [136, 218, 88]     // 13: herb bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawSlice(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -Math.ceil(ry) - 2; dy <= Math.ceil(ry) + 2; dy++) {
      for (let dx = -Math.ceil(rx) - 2; dx <= Math.ceil(rx) + 2; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const wave = 0.08 * Math.sin(lx * 4.5);
        const d = lx * lx + (ly + wave) ** 2;
        if (d > 1.0) continue;
        let c = 5;
        if (d > 0.78) c = (ly > 0.2 || lx > 0.4) ? 2 : 3; // seared brown outer crust rim!
        else if (ly > 0.35) c = 4;
        else if (ly < -0.18 && lx < 0.3) c = 6;
        if (d < 0.45 && Math.sin(lx * 6.0 - ly * 2.0) > 0.65) c = 7;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawRoastBeef(t) {
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.sin(phase) * 0.9;
    const shineX = 16 + ((t / N) * 40);

    // Shingled fan/pile of juicy seared ruby-pink roast beef slices (no plate!)
    drawSlice(22, 44, 14.0, 9.2, -0.35);
    drawSlice(50, 44, 14.0, 9.2, 0.35);
    drawSlice(36, 29, 15.2, 9.8, -0.05);
    drawSlice(26, 36, 14.2, 9.0, -0.22);
    drawSlice(46, 36, 14.2, 9.0, 0.20);
    drawSlice(36, 42, 15.5, 9.4, 0.06);

    // Glossy dark brown savory sauce drizzled gracefully across meat center!
    for (let x = 20; x <= 52; x++) {
      const sy = 36 + Math.sin((x - 20) * 0.22) * 5.2;
      const isGloss = Math.abs(x - shineX) < 3.2;
      setPx(x, sy - 1, isGloss ? 10 : 9);
      setPx(x, sy, 9);
      setPx(x, sy + 1, 8);
      setPx(x, sy + 2, 8);
    }

    // Fresh green herb sprig gently swaying at top center!
    const hx = 36 + sway * 0.6, hy = 22;
    for (let s = 0; s <= 12; s++) {
      const px = hx + s * 0.55 - 3;
      const py = hy + Math.sin(s * 0.5) * 1.4 - s * 0.15;
      setPx(px, py, 11);
      if (s % 3 === 0) {
        setPx(px - 1, py - 2, 13); setPx(px, py - 1, 12);
        setPx(px + 1, py + 1, 12); setPx(px + 2, py + 2, 11);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawRoastBeef(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return roast_beef_16bit;
},
function(){
const clam_chowder_16bit = (() => {
  // クラムチャウダー　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 26, 36],      // 1: dark chromatic outline
    // Clean round white ceramic bowl (cool blue-slate shade for #dee5f0 legibility)
    [122, 134, 166],   // 2: bowl deep shadow
    [168, 178, 206],   // 3: bowl cool mid shade
    [212, 218, 236],   // 4: bowl light
    [246, 248, 254],   // 5: bowl bright white
    [255, 255, 255],   // 6: bowl rim specular
    // Rich velvety milky-cream clam chowder
    [186, 176, 152],   // 7: soup rim shade
    [228, 218, 190],   // 8: soup warm creamy mid
    [250, 244, 222],   // 9: soup rich milky white
    [255, 253, 244],   // 10: soup thick ripple highlight
    // Diced orange carrot, clam bits, golden oyster crackers & parsley!
    [228, 108, 36],    // 11: carrot chunk
    [194, 162, 126],   // 12: tender clam meat
    [226, 186, 106],   // 13: crispy cracker shard
    [176, 132, 66],    // 14: cracker shade
    [52, 144, 48],     // 15: fresh parsley speck
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 16: steam edge
    [250, 252, 255]    // 17: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawChowder(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 36, rimY = 36;
    const rx = 27.5, ry = 12.2;
    const botY = 63;

    // 1. Foot ring & round white soup bowl
    for (let y = 57; y <= botY; y++) {
      const hw = 12.8 - (y - 57) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === botY ? 2 : (u < -0.35 ? 4 : (u > 0.35 ? 2 : 3)));
      }
    }
    for (let y = rimY; y <= 58; y++) {
      const v = (y - rimY) / (58 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
      const hw = Math.max(12.2, rx * (0.44 + 0.56 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 4;
        if (v > 0.85 || u > 0.58) c = 2;
        else if (v > 0.62 || u > 0.24) c = 3;
        else if (u < -0.30 && v < 0.72) c = 5;
        if (u > -0.68 && u < -0.52 && v > 0.2 && v < 0.68) c = 6;
        setPx(x, y, c);
      }
    }
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.78) {
          setPx(x, y, ny > 0.2 && nx > 0.3 ? 3 : (nx < -0.2 || ny < -0.2 ? 6 : 5));
        }
      }
    }

    // 2. Velvety milky-white rippling chowder surface
    const srx = rx * 0.88, sry = ry * 0.85;
    for (let y = Math.round(rimY - sry - 1); y <= Math.round(rimY + sry + 1); y++) {
      for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const wave = Math.sin(Math.sqrt(d) * 12.0 - phase * 2);
        let c = 9;
        if (d > 0.86) c = 7;
        else if (wave > 0.45 && d < 0.78) c = 10;
        else if (wave < -0.35) c = 8;
        setPx(x, y, c);
      }
    }

    // 3. Plump diced carrots, clams, & golden crushed oyster crackers!
    const bob = Math.round(Math.sin(phase) * 0.4);
    const carrots = [[23, 35], [46, 39], [36, 42]];
    for (const [kx, ky] of carrots) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) setPx(kx + dx, ky + dy + bob, 11);
    }
    const clams = [[32, 33], [43, 32], [28, 41]];
    for (const [mx, my] of clams) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) setPx(mx + dx, my + dy - bob, dy > 0 ? 12 : 8);
    }
    const crackers = [[37, 35], [27, 38], [49, 36]];
    for (const [qx, qy] of crackers) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) === 2 && Math.abs(dy) === 1) continue;
          setPx(qx + dx, qy + dy, dy === 1 ? 14 : 13);
        }
      }
    }
    const herbs = [[35, 31], [29, 34], [41, 37], [46, 33], [32, 43], [22, 39]];
    for (const [hx, hy] of herbs) { setPx(hx, hy, 15); setPx(hx + 1, hy, 15); }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 24, by: 25, h: 17, off: 0.0, amp: 2.0 },
      { bx: 36, by: 22, h: 18, off: 2.3, amp: 2.2 },
      { bx: 48, by: 26, h: 15, off: 4.4, amp: 1.8 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 16 : 17;
        if (u < 0.60 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 17 : 16;
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawChowder(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return clam_chowder_16bit;
},
function(){
const onion_gratin_soup_16bit = (() => {
  // オニオングラタンスープ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 18, 16],      // 1: dark warm outline
    // Rustic glazed dark-brown French lion-head soup crock
    [68, 34, 22],      // 2: crock deep shadow
    [108, 56, 34],     // 3: crock dark brown
    [152, 82, 48],     // 4: crock warm glazed mid
    [194, 118, 72],    // 5: crock highlight sheen
    // Deep caramelized amber onion broth peeking slightly around rim
    [118, 52, 16],     // 6: amber soup dark
    [176, 86, 24],     // 7: amber soup rich
    // Broiled golden-brown bubbly melted gruyere cheese cap!
    [122, 52, 14],     // 8: organic broiled brown toast patch
    [194, 108, 22],    // 9: golden toasted edge
    [238, 174, 48],    // 10: melted cheese rich gold
    [254, 218, 92],    // 11: cheese bright bubbly dome
    [255, 248, 188],   // 12: cheese glossy highlight
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 13: steam edge
    [250, 252, 255]    // 14: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawOnionGratin(t) {
    const phase = (t / N) * Math.PI * 2;
    const puff = Math.sin(phase) * 0.9;
    const cx = 36, rimY = 36;
    const rx = 25.0, ry = 11.4;
    const botY = 62;

    for (const side of [-1, 1]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = 0; dx <= 5; dx++) {
          if (Math.abs(dy) === 3 && dx === 5) continue;
          setPx(cx + side * (24 + dx), 44 + dy, dy > 1 ? 2 : (dy < -1 ? 5 : 4));
        }
      }
    }

    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = Math.max(12.0, rx * (0.46 + 0.54 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 4.0 + 4.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        setPx(x, y, (v > 0.80 || u > 0.55) ? 2 : ((u > 0.20 || v > 0.60) ? 3 : ((u < -0.25 && v < 0.7) ? 5 : 4)));
      }
    }

    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.82) setPx(x, y, ny > 0.2 ? 3 : 5);
        else if (d <= 0.82) setPx(x, y, d > 0.72 ? 6 : 7);
      }
    }

    // Bubbly puffed melted cheese blanket with organic asymmetrical broiled patches!
    const crx = rx * 0.96, cry = ry * 0.94 + puff * 0.45;
    for (let y = Math.round(rimY - cry - 3); y <= Math.round(rimY + cry + 7); y++) {
      for (let x = Math.round(cx - crx - 2); x <= Math.round(cx + crx + 2); x++) {
        const nx = (x - cx) / crx, ny = (y - (rimY - 1.2 - puff * 0.4)) / cry;
        const d = nx * nx + ny * ny;
        const dripWave = 0.28 * Math.sin(nx * 5.2 + 0.6) + 0.16 * Math.cos(nx * 8.0);
        const inFrontDrip = ny > 0.4 && Math.abs(nx) < 0.88 && ny < 1.15 + dripWave;
        if (d > 1.0 && !inFrontDrip) continue;

        let c = 10;
        if (inFrontDrip && ny > 0.96 + dripWave) c = 8;
        else if (d > 0.84) c = ny > 0.2 ? 8 : 9;
        else if (ny < -0.15 && nx < 0.25) c = 11;

        // Organic irregular broiled cheese blisters (no waffle grid!)
        const p1 = 1 - ((nx - 0.34) / 0.42) ** 2 - ((ny + 0.28) / 0.36) ** 2;
        const p2 = 1 - ((nx + 0.40) / 0.35) ** 2 - ((ny - 0.16) / 0.32) ** 2;
        const p3 = 1 - ((nx - 0.08) / 0.30) ** 2 - ((ny - 0.38) / 0.26) ** 2;
        const bf = Math.max(p1, p2, p3) + Math.sin(nx * 4.5 + ny * 3.8) * 0.14;
        if (bf > 0.56) c = 8;
        else if (bf > 0.26) c = 9;
        if (Math.hypot((nx + 0.12) * 0.9, (ny + 0.32) * 1.2) < 0.26 && bf < 0.25) c = 12;
        setPx(x, y, c);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 28, by: 23, h: 16, off: 0.3, amp: 1.9 },
      { bx: 44, by: 22, h: 16, off: 3.1, amp: 1.8 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.66 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 13 : 14;
        if (u < 0.58 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 14 : 13;
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawOnionGratin(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return onion_gratin_soup_16bit;
},
function(){
const caprese_salad_16bit = (() => {
  // カプレーゼ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 22, 24],      // 1: dark chromatic outline
    // Ripe vivid crimson tomato slices
    [122, 16, 20],     // 2: tomato rim shade
    [186, 28, 28],     // 3: tomato deep red
    [234, 48, 38],     // 4: tomato vivid red
    [255, 114, 96],    // 5: tomato juicy highlight
    [248, 198, 92],    // 6: tiny tomato seed dot
    // Pure white plump fresh mozzarella rounds (cool blue-slate shading!)
    [154, 166, 194],   // 7: mozz deep cool shadow
    [198, 208, 228],   // 8: mozz cool mid
    [240, 242, 248],   // 9: mozz soft white
    [255, 255, 255],   // 10: mozz glossy highlight
    // Vibrant emerald fresh basil leaves
    [28, 92, 34],      // 11: basil dark
    [68, 162, 54],     // 12: basil rich green
    [130, 218, 88],    // 13: basil bright leaf
    // Shimmering golden olive oil glint
    [246, 214, 82],    // 14: oil gold
    [255, 254, 224]    // 15: sparkle white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawTomato(cx, cy, rx, ry) {
    // Thick sliced depth rim
    for (let k = 4; k >= 0; k--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const nx = dx / rx, ny = dy / ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          if (k > 0) {
            setPx(cx + dx, cy + dy + k, k >= 3 || ny > 0.3 ? 2 : 3);
          } else {
            let c = 4;
            if (d > 0.84) c = 2;
            else if (d < 0.72 && (Math.abs(nx * 0.8) < 0.5 && Math.abs(ny) < 0.5)) c = 3;
            else if (ny < -0.25 && nx < 0.25) c = 5;
            if (d > 0.25 && d < 0.58 && (dx % 4 === 0 && dy % 3 === 0)) c = 6;
            setPx(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function drawMozz(cx, cy, rx, ry) {
    for (let k = 4; k >= 0; k--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const nx = dx / rx, ny = dy / ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          if (k > 0) {
            setPx(cx + dx, cy + dy + k, k >= 3 || nx > 0.4 ? 7 : 8);
          } else {
            let c = 9;
            if (d > 0.85 && ny > 0) c = 7;
            else if (ny > 0.38 || nx > 0.45) c = 8;
            else if (ny < -0.22 && nx < 0.2) c = 10;
            setPx(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function drawBasil(cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const lx = (dx * ca + dy * sa) / 7.2;
        const ly = (-dx * sa + dy * ca) / 4.2;
        if (lx * lx + ly * ly > 1.0) continue;
        setPx(cx + dx, cy + dy, ly > 0.4 ? 11 : (Math.abs(ly) < 0.16 && lx < 0.4 ? 13 : (lx < -0.1 ? 13 : 12)));
      }
    }
  }

  function drawCaprese(t) {
    const sweep = (t / N) * 6.0;

    // Alternating lush shingled arc: Tomato -> Mozz -> Basil -> Tomato -> Mozz -> Basil -> Tomato!
    drawTomato(20, 29, 12.2, 8.8);
    drawMozz(27, 34, 12.0, 8.6);
    drawBasil(24, 24, -0.5);

    drawTomato(35, 38, 12.4, 8.8);
    drawBasil(42, 29, 0.3);
    drawMozz(44, 42, 12.0, 8.6);

    drawTomato(52, 46, 12.0, 8.5);
    drawBasil(54, 37, -0.2);

    // Sparkling golden olive oil drizzle glints traveling cleanly across all slices!
    const glints = [[17, 27], [28, 32], [35, 37], [44, 41], [52, 45]];
    for (let i = 0; i < glints.length; i++) {
      const [gx, gy] = glints[i];
      let d = Math.abs(sweep - i * 1.1);
      d = Math.min(d, 6.0 - d);
      setPx(gx, gy, 14);
      setPx(gx + 1, gy + 1, 14);
      if (d < 1.1) {
        setPx(gx, gy, 15);
        if (d < 0.55) {
          setPx(gx - 1, gy, 15); setPx(gx + 1, gy, 15);
          setPx(gx, gy - 1, 15); setPx(gx, gy + 1, 15);
        }
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawCaprese(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return caprese_salad_16bit;
},
function(){
const quiche_slice_16bit = (() => {
  // キッシュ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 22, 18],      // 1: dark warm outline
    // Golden flaky fluted pie crust
    [104, 52, 20],     // 2: crust deep shadow
    [154, 86, 30],     // 3: crust shade
    [206, 134, 52],    // 4: crust golden mid
    [238, 182, 88],    // 5: crust flaky lit
    [252, 222, 146],   // 6: crust highlight
    // Pale golden baked custard egg filling
    [202, 158, 52],    // 7: egg side shade
    [238, 202, 92],    // 8: egg custard mid
    [254, 232, 136],   // 9: egg pale yellow top
    [255, 248, 198],   // 10: egg glossy glint
    // Dark green spinach & rosy pink diced bacon bits
    [32, 88, 34],      // 11: spinach dark
    [68, 148, 52],     // 12: spinach lit
    [194, 82, 96],     // 13: bacon shade
    [238, 136, 146],   // 14: bacon rosy pink
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 15: steam edge
    [250, 252, 255]    // 16: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawQuiche(t) {
    const phase = (t / N) * Math.PI * 2;
    const bounce = Math.sin(phase * 2) * 0.7;

    // Classic triangular quiche wedge slice!
    // Front tip: T(12, 41), Back-right corner: R(56, 30), Back-left corner: L(46, 48)
    // Wait, let's place point facing left-front cleanly:
    // Tip P(10, 42), BackTop B(54, 24), BackFront F(59, 43) — wide visible front cut wall P->F!
    const P = [10, 42 + bounce * 0.5];
    const B = [52, 24 + bounce * 0.3];
    const F = [58, 43 + bounce * 0.5];
    const sideH = 16;

    // 1. Thick curved back golden fluted pastry crust wall (B -> F)
    for (let s = 0; s <= 40; s++) {
      const u = s / 40;
      const x = B[0] + (F[0] - B[0]) * u;
      const yTop = B[1] + (F[1] - B[1]) * u - Math.sin(u * Math.PI) * 2.5;
      const scallop = Math.sin(u * Math.PI * 7.0);
      for (let d = 0; d <= sideH; d++) {
        let c = 4;
        if (d > sideH - 3) c = 2;
        else if (scallop < -0.4) c = 3;
        else if (d < 3 && scallop > 0.3) c = 6;
        else if (d < 5) c = 5;
        setPx(x + 2, yTop + d - 2, c);
      }
    }

    // 2. Exposed front-left triangular custard cross-section wall (P -> F)!
    for (let s = 0; s <= 48; s++) {
      const u = s / 48;
      const x = P[0] + (F[0] - P[0]) * u;
      const yTop = P[1] + (F[1] - P[1]) * u;
      for (let d = 0; d <= sideH; d++) {
        const v = d / sideH;
        const y = yTop + d;
        // Crispy golden bottom crust band
        if (v > 0.78 || u > 0.90) {
          setPx(x, y, v > 0.90 ? 2 : (u > 0.92 ? 3 : 4));
          continue;
        }
        let c = 8;
        if (v < 0.14) c = 9;
        else if (v > 0.62) c = 7;
        // Spinach & rosy pink bacon studded cleanly inside cut egg face!
        const sp = Math.hypot((u - 0.34) * 3.0, (v - 0.44) * 2.5);
        const sp2 = Math.hypot((u - 0.70) * 3.2, (v - 0.36) * 2.8);
        const bk = Math.hypot((u - 0.52) * 3.5, (v - 0.55) * 3.0);
        const bk2 = Math.hypot((u - 0.22) * 3.8, (v - 0.58) * 3.2);
        if (sp < 0.38 || sp2 < 0.36) c = v < 0.42 ? 12 : 11;
        else if (bk < 0.30 || bk2 < 0.28) c = v < 0.52 ? 14 : 13;
        setPx(x, y, c);
      }
    }

    // 3. Smooth pale-yellow baked custard triangle top face!
    for (let y = 20; y <= 46; y++) {
      for (let x = 9; x <= 60; x++) {
        // Barycentric coordinates inside triangle (P, B, F)
        const d1 = (x - B[0]) * (P[1] - B[1]) - (P[0] - B[0]) * (y - B[1]);
        const d2 = (x - F[0]) * (B[1] - F[1]) - (B[0] - F[0]) * (y - F[1]);
        const d3 = (x - P[0]) * (F[1] - P[1]) - (F[0] - P[0]) * (y - P[1]);
        const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
        const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
        if (hasNeg && hasPos) continue;

        // Distance from curved back crust wall
        const uBack = ((x - B[0]) * (F[0] - B[0]) + (y - B[1]) * (F[1] - B[1])) / ((F[0]-B[0])**2 + (F[1]-B[1])**2);
        const dBack = Math.abs(d2) / Math.hypot(F[0] - B[0], F[1] - B[1]);
        if (dBack < 4.8 && uBack >= -0.1 && uBack <= 1.1) {
          setPx(x, y, dBack < 2.2 ? 6 : 5);
          continue;
        }
        let c = 9;
        if (Math.hypot(x - 36, y - 35) < 4.0 && Math.sin(phase) > 0) c = 10;
        else if (dBack < 8.5) c = 8;

        // Spinach leaves & pink bacon flecks peeking on top!
        if (Math.hypot(x - 34, y - 34) < 3.4 || Math.hypot(x - 45, y - 39) < 3.0) {
          c = y < 35 ? 12 : 11;
        } else if (Math.hypot(x - 26, y - 38) < 2.6 || Math.hypot(x - 43, y - 31) < 2.8) {
          c = y < 36 ? 14 : 13;
        }
        setPx(x, y, c);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 34, by: 23, h: 14, off: 0.4, amp: 1.7 },
      { bx: 47, by: 21, h: 13, off: 3.1, amp: 1.6 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.65 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 15 : 16;
        if (u < 0.56 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.32 ? 16 : 15;
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawQuiche(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return quiche_slice_16bit;
},
function(){
const nachos_platter_16bit = (() => {
  // ナチョス　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 22, 16],      // 1: dark warm outline
    // Crispy golden-yellow triangular tortilla chips
    [156, 98, 24],     // 2: chip deep toasted edge / shadow
    [208, 152, 42],    // 3: chip golden mid
    [244, 196, 68],    // 4: chip bright yellow
    [255, 228, 124],   // 5: chip lit edge
    // Molten rich orange cheddar cheese blanket & slow drip!
    [172, 72, 16],     // 6: cheese deep shade
    [226, 114, 22],    // 7: cheese vivid orange
    [250, 164, 42],    // 8: cheese glossy golden-orange
    [255, 228, 134],   // 9: melted cheese specular sheen
    // Diced vivid red tomatoes & green jalapeño chili rings
    [168, 24, 22],     // 10: tomato shade
    [234, 52, 42],     // 11: tomato bright
    [32, 96, 36],      // 12: jalapeno dark green
    [82, 178, 56]      // 13: jalapeno bright ring
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawChip(cx, cy, size, rot, darker) {
    const p0 = [cx + Math.cos(rot) * size, cy + Math.sin(rot) * size * 0.85];
    const p1 = [cx + Math.cos(rot + 2.2) * size, cy + Math.sin(rot + 2.2) * size * 0.85];
    const p2 = [cx + Math.cos(rot + 4.15) * size, cy + Math.sin(rot + 4.15) * size * 0.85];
    const minX = Math.floor(Math.min(p0[0], p1[0], p2[0]));
    const maxX = Math.ceil(Math.max(p0[0], p1[0], p2[0]));
    const minY = Math.floor(Math.min(p0[1], p1[1], p2[1]));
    const maxY = Math.ceil(Math.max(p0[1], p1[1], p2[1]));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d1 = (x - p1[0]) * (p0[1] - p1[1]) - (p0[0] - p1[0]) * (y - p1[1]);
        const d2 = (x - p2[0]) * (p1[1] - p2[1]) - (p1[0] - p2[0]) * (y - p2[1]);
        const d3 = (x - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (y - p0[1]);
        if (((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0))) continue;
        const nearEdge = Math.abs(d1) < 22 || Math.abs(d2) < 22 || Math.abs(d3) < 22;
        let c = nearEdge ? 2 : (darker ? 3 : 4);
        if (!nearEdge && y < cy - 1 && x < cx + 2) c = 5;
        setPx(x, y, c);
      }
    }
  }

  function drawNachos(t) {
    const phase = (t / N) * Math.PI * 2;
    const drip = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const sheenX = 18 + ((t / N) * 36);

    // Wide organic asymmetric heaped pile of crisp tortilla chips (not a star!)
    drawChip(17, 49, 13.0, -2.7, true);
    drawChip(55, 48, 13.0, -0.4, true);
    drawChip(28, 52, 13.8, -1.9, true);
    drawChip(44, 51, 13.5, -1.2, true);
    drawChip(21, 39, 13.0, -2.3, false);
    drawChip(49, 39, 13.5, -0.8, false);
    drawChip(30, 31, 12.8, -1.8, false);
    drawChip(41, 33, 12.6, -1.1, false);
    drawChip(36, 43, 13.2, -1.5, false);

    // Lush molten orange cheddar cheese blanket draped across center chips!
    for (let y = 26; y <= 47; y++) {
      for (let x = 18; x <= 54; x++) {
        const nx = (x - 36) / 17.0, ny = (y - 36) / 9.8;
        const skirt = 0.30 * Math.sin(nx * 5.6 + 0.7) + 0.16 * Math.cos(nx * 9.0);
        if (Math.abs(nx) > 1.0 || ny > 0.72 + skirt || ny < -0.78) continue;
        if (nx * nx + ny * ny * 1.15 > 1.12 + skirt * 0.5) continue;
        let c = 7;
        if (ny > 0.62 + skirt * 0.8 || nx > 0.65) c = 6;
        else if (ny < -0.15 && nx < 0.3) c = 8;
        if (Math.abs(x - sheenX) < 3.0 && ny < 0.25) c = 9;
        setPx(x, y, c);
      }
    }

    // Slow glossy orange cheese drips gliding down front tortilla edges!
    const drips = [
      { x: 35, y0: 42, len: 5 + drip * 6.5 },
      { x: 26, y0: 43, len: 4 + (1 - drip) * 4.5 }
    ];
    for (const dr of drips) {
      const lenI = Math.round(dr.len);
      for (let k = 0; k <= lenI; k++) {
        const isTip = k >= lenI - 2;
        const w = isTip ? 1.8 : 1.1;
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.abs(ox) > w) continue;
          setPx(dr.x + ox, dr.y0 + k, ox > 0 ? 6 : (ox === -1 && isTip ? 9 : (ox === 0 ? 8 : 7)));
        }
      }
    }

    // Vivid red diced tomatoes & bright green jalapeño rings!
    const toms = [[27, 35], [43, 35], [33, 31], [40, 41]];
    for (const [tx, ty] of toms) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 1; dx++) setPx(tx + dx, ty + dy, dy > 0 ? 10 : 11);
    }
    const jals = [[36, 36], [25, 39], [46, 39]];
    for (const [jx, jy] of jals) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d >= 1.1 && d <= 2.4) setPx(jx + dx, jy + dy, dy > 0 ? 12 : 13);
        }
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawNachos(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return nachos_platter_16bit;
},
function(){
const borscht_soup_16bit = (() => {
  // ボルシチ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 18, 30],      // 1: dark plum outline
    // Clean white ceramic round bowl (cool slate shading for #dee5f0 legibility)
    [122, 134, 166],   // 2: bowl deep shadow
    [168, 178, 206],   // 3: bowl cool mid shade
    [212, 218, 236],   // 4: bowl light
    [246, 248, 254],   // 5: bowl bright white
    [255, 255, 255],   // 6: bowl rim specular
    // Vivid deep ruby-magenta beetroot soup!
    [76, 12, 34],      // 7: soup deepest edge
    [134, 18, 52],     // 8: soup rich beet ruby
    [186, 28, 72],     // 9: soup vivid magenta-red
    [224, 58, 98],     // 10: soup bright ruby ripple
    // Plump white sour cream dollop right at center
    [186, 186, 206],   // 11: cream cool edge
    [238, 238, 248],   // 12: cream soft white
    [255, 255, 255],   // 13: cream bright peak
    // Fresh bright green dill/herb sprig
    [32, 96, 36],      // 14: herb dark
    [78, 178, 62],     // 15: herb vivid green
    [142, 224, 98],    // 16: herb highlight
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 17: steam edge
    [250, 252, 255]    // 18: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawBorscht(t) {
    const phase = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const cx = 36, rimY = 36;
    const rx = 27.5, ry = 12.2;
    const botY = 63;

    // 1. Foot ring & round white soup bowl
    for (let y = 57; y <= botY; y++) {
      const hw = 12.8 - (y - 57) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === botY ? 2 : (u < -0.35 ? 4 : (u > 0.35 ? 2 : 3)));
      }
    }
    for (let y = rimY; y <= 58; y++) {
      const v = (y - rimY) / (58 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
      const hw = Math.max(12.2, rx * (0.44 + 0.56 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 4;
        if (v > 0.85 || u > 0.58) c = 2;
        else if (v > 0.62 || u > 0.24) c = 3;
        else if (u < -0.30 && v < 0.72) c = 5;
        if (u > -0.68 && u < -0.52 && v > 0.2 && v < 0.68) c = 6;
        setPx(x, y, c);
      }
    }
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.78) {
          setPx(x, y, ny > 0.2 && nx > 0.3 ? 3 : (nx < -0.2 || ny < -0.2 ? 6 : 5));
        }
      }
    }

    // 2. Vivid deep ruby-magenta beetroot soup surface!
    const srx = rx * 0.88, sry = ry * 0.85;
    for (let y = Math.round(rimY - sry - 1); y <= Math.round(rimY + sry + 1); y++) {
      for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 14.0 - phase * 2);
        let c = 9;
        if (d > 0.86) c = 7;
        else if (rip > 0.48 && d < 0.78) c = 10;
        else if (rip < -0.4) c = 8;
        setPx(x, y, c);
      }
    }

    // 3. Pure white sour cream pool gently expanding/contracting in center!
    const crx = 9.0 + pulse * 1.8;
    const cry = 4.9 + pulse * 0.9;
    for (let dy = -Math.ceil(cry) - 1; dy <= Math.ceil(cry) + 1; dy++) {
      for (let dx = -Math.ceil(crx) - 1; dx <= Math.ceil(crx) + 1; dx++) {
        const nx = dx / crx, ny = dy / cry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 12;
        if (d > 0.82) c = 11;
        else if (ny < -0.1 && nx < 0.25) c = 13;
        setPx(cx + dx, rimY + dy, c);
      }
    }

    // 4. Fresh bright green dill/herb sprig perched right atop the white sour cream!
    const hx = cx, hy = rimY - 1;
    setPx(hx - 2, hy, 14); setPx(hx - 1, hy - 1, 15); setPx(hx, hy, 15);
    setPx(hx + 1, hy - 1, 16); setPx(hx + 2, hy, 15); setPx(hx, hy - 2, 16);
    setPx(hx + 3, hy - 1, 14); setPx(hx - 3, hy + 1, 15);
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 26, by: 24, h: 16, off: 0.2, amp: 1.9 },
      { bx: 44, by: 25, h: 16, off: 2.9, amp: 1.8 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.66 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 17 : 18;
        if (u < 0.58 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 18 : 17;
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawBorscht(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return borscht_soup_16bit;
},
function(){
const prosciutto_plate_16bit = (() => {
  // 生ハム盛り合わせ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [44, 18, 24],      // 1: dark chromatic plum outline
    // Translucent rosy-pink cured prosciutto thin ruffled ribbons!
    [134, 38, 54],     // 2: deep fold shadow
    [184, 66, 82],     // 3: rose mid shade
    [224, 108, 120],   // 4: delicate rose-pink prosciutto
    [246, 158, 166],   // 5: soft translucent pink edge
    [252, 232, 224],   // 6: crisp creamy white fat marbling ribbon
    [255, 252, 250]    // 7: moist ruffled sheen glint!
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  // Thin flowing S-curved ribbon of prosciutto with crisp creamy fat border & wavy fold!
  function drawFoldedRibbon(pts, width, sheenX) {
    const steps = 42;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, mu = 1 - u;
      const cx = mu*mu*mu*pts[0] + 3*mu*mu*u*pts[2] + 3*mu*u*u*pts[4] + u*u*u*pts[6];
      const cy = mu*mu*mu*pts[1] + 3*mu*mu*u*pts[3] + 3*mu*u*u*pts[5] + u*u*u*pts[7];
      const w = width * (0.72 + 0.34 * Math.sin(u * Math.PI));
      for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) {
        const ny = dy / w;
        const px = cx;
        const py = cy + dy;
        let c = 4;
        if (ny > 0.65) c = 2; // crisp dark underside fold separation!
        else if (ny > 0.25) c = 3;
        else if (ny < -0.58) c = 6; // unmistakable creamy white fat edge on thin prosciutto!
        else if (Math.abs(ny + 0.08 * Math.sin(u * 12.0)) < 0.14) c = 6; // delicate inner fat marble streak!
        else if (ny < -0.18) c = 5;

        if (Math.abs(px - sheenX) < 2.2 && ny < -0.15) c = 7;
        setPx(px, py, c);
      }
    }
  }

  function drawProsciutto(t) {
    const sheenX = 12 + ((t / N) * 48);

    // Layered airy ruffled ribbons fanning out organically (no plate, no fork!)
    drawFoldedRibbon([11, 46, 20, 32, 34, 48, 46, 36], 6.4, sheenX);
    drawFoldedRibbon([28, 30, 38, 18, 52, 34, 60, 44], 6.2, sheenX);
    drawFoldedRibbon([14, 52, 26, 40, 42, 54, 56, 46], 6.5, sheenX);
    drawFoldedRibbon([19, 34, 30, 22, 46, 24, 54, 35], 5.8, sheenX);
    drawFoldedRibbon([20, 42, 32, 30, 44, 46, 54, 38], 5.8, sheenX);
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawProsciutto(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return prosciutto_plate_16bit;
},
function(){
const mussels_pot_16bit = (() => {
  // ムール貝のワイン蒸し　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 20, 30],      // 1: dark metallic outline
    // Matte-black shallow iron pot with side loop handles
    [32, 32, 42],      // 2: pot deep shadow
    [54, 56, 70],      // 3: pot dark slate
    [86, 90, 108],     // 4: pot mid rim
    [130, 136, 158],   // 5: pot rim sheen
    // Shimmering golden white-wine broth peeking at bottom
    [186, 142, 42],    // 6: broth shade
    [238, 196, 74],    // 7: broth golden
    [255, 242, 168],   // 8: broth shimmer glint
    // Opened glossy blue-black mussel shells with vivid coral-orange meat!
    [24, 28, 46],      // 9: shell deep shadow
    [48, 56, 86],      // 10: shell mid indigo-black
    [98, 114, 152],    // 11: shell glossy sheen
    [194, 78, 22],     // 12: mussel meat shade
    [244, 128, 38],    // 13: mussel meat vivid orange
    [255, 196, 106],   // 14: mussel meat glint
    // Chopped bright emerald green parsley garnish
    [34, 98, 36],      // 15: parsley dark
    [82, 182, 62],     // 16: parsley bright
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 17: steam edge
    [250, 252, 255]    // 18: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawOpenMussel(cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    // Back upper opened shell valve
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const lx = (dx * ca + dy * sa) / 6.8;
        const ly = (-dx * sa + dy * ca) / 4.2;
        if (lx * lx + ly * ly > 1.0) continue;
        setPx(cx + dx, cy + dy - 3, (lx * lx + ly * ly > 0.72 && ly < 0) ? 11 : (ly > 0.2 ? 9 : 10));
      }
    }
    // Lower opened shell holding tender orange meat!
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const lx = (dx * ca + dy * sa) / 6.6;
        const ly = (-dx * sa + dy * ca) / 4.0;
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        let c = 9;
        if (d < 0.56) {
          c = ly > 0.2 ? 12 : (lx < -0.1 && ly < -0.1 ? 14 : 13);
        } else if (ly < -0.3) {
          c = 11;
        }
        setPx(cx + dx, cy + dy + 1, c);
      }
    }
  }

  function drawMusselsPot(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 38, cy = 45;
    const rx = 27.5, ry = 14.5;

    // 1. Two side handles
    for (const side of [-1, 1]) {
      for (let a = -65; a <= 65; a += 4) {
        const ang = (a * Math.PI) / 180;
        const hx = cx + side * (26.5 + Math.cos(ang) * 5.2);
        const hy = cy + 2 + Math.sin(ang) * 5.2;
        setPx(hx, hy, a < 0 ? 5 : 2);
        setPx(hx, hy + 1, 3);
      }
    }

    // 2. Matte-black shallow iron pot body & rim
    for (let y = Math.round(cy + 1); y <= Math.round(cy + ry + 7); y++) {
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 5.6)) / ry;
        if (nx * nx + ny * ny <= 1.0) setPx(x, y, (ny > 0.75 || nx > 0.5) ? 2 : 3);
      }
    }
    for (let y = Math.round(cy - ry - 1); y <= Math.round(cy + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.80) {
          setPx(x, y, (ny < -0.15 || nx < -0.25) ? 5 : (ny > 0.3 && nx > 0.3 ? 2 : 4));
        }
      }
    }

    // 3. Shimmering golden white-wine broth pool visible under the mussels!
    const brx = rx * 0.85, bry = ry * 0.82;
    for (let y = Math.round(cy - bry - 1); y <= Math.round(cy + bry + 1); y++) {
      for (let x = Math.round(cx - brx - 1); x <= Math.round(cx + brx + 1); x++) {
        const nx = (x - cx) / brx, ny = (y - cy) / bry;
        if (nx * nx + ny * ny > 1.0) continue;
        const sh = Math.sin(nx * 6.0 + phase * 2) * Math.cos(ny * 6.0 - phase);
        setPx(x, y, sh > 0.62 ? 8 : (nx * nx + ny * ny > 0.8 ? 6 : 7));
      }
    }

    // 4. Heaped bounty of opened black mussels showing vivid orange plump meat!
    drawOpenMussel(27, 37, -0.35);
    drawOpenMussel(48, 37, 0.35);
    drawOpenMussel(38, 33, 0.05);
    drawOpenMussel(22, 45, -0.2);
    drawOpenMussel(53, 45, 0.25);
    drawOpenMussel(32, 46, 0.12);
    drawOpenMussel(44, 47, -0.15);

    // 5. Chopped fresh green parsley flecks sprinkled over top!
    const herbs = [[29, 35], [39, 36], [48, 43], [33, 44], [23, 42], [45, 35], [38, 49]];
    for (const [hx, hy] of herbs) { setPx(hx, hy, 16); setPx(hx + 1, hy + 1, 15); }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 25, by: 27, h: 17, off: 0.2, amp: 2.0 },
      { bx: 38, by: 24, h: 18, off: 2.4, amp: 2.2 },
      { bx: 51, by: 28, h: 15, off: 4.5, amp: 1.9 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 17 : 18;
        if (u < 0.60 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 18 : 17;
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawMusselsPot(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return mussels_pot_16bit;
},
function(){
const katsudon_bowl_16bit = (() => {
  // かつ丼　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 18, 28],      // 1: dark chromatic outline
    // Deep dark indigo-lacquer Japanese donburi bowl (rich contrast with golden egg!)
    [24, 30, 56],      // 2: bowl deepest shadow
    [42, 54, 96],      // 3: bowl indigo mid
    [68, 86, 142],     // 4: bowl indigo light
    [116, 142, 198],   // 5: bowl glossy specular streak
    [192, 152, 68],    // 6: warm gold rim accent line
    // White fluffy rice peeking at edges
    [194, 198, 212],   // 7: rice shade
    [246, 246, 242],   // 8: rice bright white
    // Crispy golden-brown panko tonkatsu slices!
    [104, 48, 18],     // 9: katsu crust deep shadow
    [158, 84, 28],     // 10: katsu rich amber
    [212, 134, 46],    // 11: katsu golden panko
    [244, 184, 82],    // 12: katsu crispy highlight
    // Silky runny soft-set egg (torotoro tamago)!
    [206, 146, 24],    // 13: egg deep golden shade
    [244, 198, 52],    // 14: egg rich yellow
    [255, 234, 108],   // 15: egg soft pale yellow
    [255, 252, 224],   // 16: glossy runny egg sheen!
    // Fresh vibrant green mitsuba herb sprig right on top!
    [34, 96, 36],      // 17: mitsuba dark
    [78, 178, 60],     // 18: mitsuba vivid green
    [144, 228, 100],   // 19: mitsuba bright
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 20: steam edge
    [250, 252, 255]    // 21: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawKatsudon(t) {
    const phase = (t / N) * Math.PI * 2;
    const shineX = 16 + ((t / N) * 42);
    const jiggle = Math.sin(phase * 2) * 0.45;
    const cx = 37, rimY = 36;
    const rx = 28.5, ry = 12.2;
    const botY = 64;

    // 1. Foot ring & deep indigo-lacquer donburi bowl
    for (let y = 58; y <= botY; y++) {
      const hw = 13.8 - (y - 58) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === botY || u > 0.35 ? 2 : (u < -0.35 ? 4 : 3));
      }
    }
    for (let y = rimY - 1; y <= 59; y++) {
      const v = (y - (rimY - 1)) / (59 - (rimY - 1));
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
      const hw = Math.max(13.0, rx * (0.45 + 0.55 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const rimArc = rimY + 8.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y < rimArc) continue;
        let c = 3;
        if (v > 0.85 || u > 0.52) c = 2;
        else if (u < -0.30 && v < 0.72) c = 4;
        if (u > -0.68 && u < -0.52 && v > 0.16 && v < 0.68) c = 5;
        if (y < rimArc + 2.0) c = 6; // warm gold lacquer rim!
        setPx(x, y, c);
      }
    }
    // Back upper rim arch peeking slightly
    for (let y = rimY - 12; y <= rimY + 2; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / 11.0;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny < 0.12 && d > 0.82) setPx(x, y, 6);
      }
    }

    // 2. Fluffy white rice peeking cleanly around bowl edges!
    const rimLimit = x => rimY + 8.2 * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / 27.0, 2) * 0.95));
    for (let y = rimY - 10; y <= rimY + 10; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        if (y >= rimLimit(x)) continue;
        const nx = (x - cx) / 25.5, ny = (y - rimY) / 12.0;
        if (nx * nx + ny * ny <= 0.96) {
          const g = Math.sin(x * 1.5 + y * 0.7);
          setPx(x, y, g < -0.35 || ny > 0.35 ? 7 : 8);
        }
      }
    }

    // 3. Generous crispy golden-brown sliced tonkatsu arranged across top!
    const slices = [
      { x0: 16, x1: 25, h: 12 },
      { x0: 26, x1: 35, h: 15 },
      { x0: 36, x1: 45, h: 15 },
      { x0: 46, x1: 56, h: 12 }
    ];
    for (let si = 0; si < slices.length; si++) {
      const sl = slices[si];
      for (let x = sl.x0; x <= sl.x1; x++) {
        const u = (x - sl.x0) / (sl.x1 - sl.x0);
        const topY = rimY - sl.h + 4 + (u > 0.2 && u < 0.8 ? 0 : 1);
        for (let y = topY; y <= rimY + 6; y++) {
          if (y >= rimLimit(x)) continue;
          const panko = Math.sin(x * 1.3 + y * 1.1);
          let c = 11;
          if (x === sl.x0 || x === sl.x1) c = 9;
          else if (y > rimY + 2 || panko < -0.55) c = 10;
          else if (panko > 0.4 && y < rimY - 2) c = 12;
          setPx(x, y, c);
        }
      }
    }

    // 4. Silky glossy runny soft-set yellow egg (torotoro tamago) blanketing the katsu!
    for (let y = rimY - 8; y <= rimY + 9; y++) {
      for (let x = cx - 23; x <= cx + 23; x++) {
        if (y >= rimLimit(x)) continue;
        const nx = (x - cx) / 22.0, ny = (y - (rimY + 1.0 + jiggle * 0.4)) / 9.2;
        const wave = 0.24 * Math.sin(nx * 5.0 + 0.4) + 0.14 * Math.cos(ny * 4.5);
        // Organic runny egg pools covering front & center while crispy katsu peeks through top!
        if (nx * nx + ny * ny > 0.92 + wave) continue;
        if (ny < -0.35 + Math.sin(nx * 6.0) * 0.25 && Math.abs(nx) < 0.68) continue;

        let c = 14;
        if (ny > 0.52 || wave < -0.18) c = 13;
        else if (Math.sin(nx * 4.5 + ny * 3.5 + phase) > 0.35) c = 15;
        if (Math.abs(x - shineX) < 3.0 && ny < 0.28) c = 16;
        setPx(x, y, c);
      }
    }

    // 5. Crisp vibrant green mitsuba herb sprig nestled right on top!
    const mx = cx + 1, my = rimY - 2 + Math.round(jiggle * 0.3);
    // Stem
    setPx(mx, my + 2, 17); setPx(mx, my + 1, 18); setPx(mx, my, 18);
    // Three signature trefoil mitsuba leaflets!
    const leaves = [[-4, -2], [4, -2], [0, -5]];
    for (const [lx, ly] of leaves) {
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > 2) continue;
          setPx(mx + lx + dx, my + ly + dy, dy > 0 ? 17 : (dx < 0 ? 19 : 18));
        }
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 24, by: 24, h: 17, off: 0.0, amp: 2.0 },
      { bx: 37, by: 21, h: 18, off: 2.1, amp: 2.2 },
      { bx: 50, by: 25, h: 16, off: 4.3, amp: 1.9 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 20 : 21;
        if (u < 0.60 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 21 : 20;
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawKatsudon(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return katsudon_bowl_16bit;
}
]);
