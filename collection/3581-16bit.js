window.pixelBatch("3581-16bit",[
function(){
const savannah_safari_lodge_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 24],      // 1: dark outline
    [126, 86, 40],     // 2: thatch deep
    [176, 126, 58],    // 3: thatch mid
    [220, 172, 86],    // 4: thatch bright
    [248, 212, 130],   // 5: thatch sunlit crest
    [76, 48, 30],      // 6: timber log deep
    [120, 78, 46],     // 7: timber deck mid
    [168, 118, 70],    // 8: timber bright
    [226, 212, 186],   // 9: canvas awning bright
    [186, 168, 138],   // 10: canvas awning shade
    [42, 32, 34],      // 11: lodge interior deep shade
    [255, 194, 68],    // 12: hanging lantern amber
    [255, 244, 172],   // 13: lantern bright core
    [82, 112, 50],     // 14: tiny dry savannah tuft
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph);
    const glow = Math.sin(ph * 2) > -0.15;
    grid.fill(0);

    // Tall sturdy log stilts lifting the safari lodge off the ground
    for (const px of [16, 29, 45, 58]) {
      for (let y = 46; y <= 59; y++) {
        setPx(px, y, 7);
        setPx(px + 1, y, 6);
      }
    }
    // Cross timber diagonal bracing + ground shadow strip
    for (let i = 0; i < 12; i++) {
      setPx(17 + i, 56 - i * 0.65, 6);
      setPx(57 - i, 56 - i * 0.65, 6);
    }
    for (let x = 12; x <= 62; x++) {
      setPx(x, 60, (x % 5 === 0) ? 14 : 6);
    }

    // Open elevated timber terrace deck + wooden handrail
    for (let y = 43; y <= 46; y++) {
      for (let x = 11; x <= 63; x++) {
        setPx(x, y, y === 43 ? 8 : y === 46 ? 6 : 7);
      }
    }
    for (let x = 12; x <= 62; x += 6) {
      for (let y = 39; y <= 43; y++) setPx(x, y, 6);
    }
    for (let x = 12; x <= 62; x++) setPx(x, 39, 8);

    // Small lodge back wall & shaded open lounge area
    for (let y = 30; y <= 42; y++) {
      for (let x = 19; x <= 55; x++) {
        setPx(x, y, (y < 33 || x < 24 || x > 50) ? 7 : 11);
      }
    }
    // Four log porch support columns rising up to broad thatched eaves
    for (const px of [15, 29, 45, 59]) {
      for (let y = 29; y <= 43; y++) {
        setPx(px, y, 8);
        setPx(px + 1, y, 6);
      }
    }

    // Gently billowing cream canvas shade drapery hanging on terrace sides
    for (const side of [0, 1]) {
      const bx = side === 0 ? 17 : 51;
      for (let j = 0; j < 10; j++) {
        const dx = Math.round(sway * (j / 9) * (side === 0 ? 1.5 : -1.5));
        for (let w = 0; w < 5; w++) {
          setPx(bx + w + dx, 30 + j, (w === 0 || j % 3 === 0) ? 9 : 10);
        }
      }
    }

    // Warm flickering hanging lantern centered under porch beam
    setPx(37, 30, 6);
    setPx(37, 31, 6);
    setPx(36, 32, glow ? 13 : 12); setPx(37, 32, 13); setPx(38, 32, glow ? 13 : 12);
    setPx(36, 33, 12); setPx(37, 33, glow ? 13 : 12); setPx(38, 33, 12);
    setPx(37, 34, 12);
    if (glow) {
      setPx(35, 32, 12);
      setPx(39, 32, 12);
    }

    // Broad wide pitched savannah thatch roof
    for (let y = 14; y <= 31; y++) {
      const k = (y - 14) / 17;
      const hw = 7.5 + Math.pow(k, 0.85) * 20.5;
      for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
        const nx = (x - 37) / hw;
        let c = 3;
        if (y < 18 || (nx < -0.3 && k < 0.7)) c = 4;
        if (y < 16 && nx < 0.3) c = 5;
        if (nx > 0.32 || y > 29) c = 2;
        if ((y === 21 || y === 26 || y === 30) && (x & 1)) c = 2;
        setPx(x, y, c);
      }
    }
    // Roof ridge cap log
    for (let x = 29; x <= 45; x++) {
      setPx(x, 14, 5);
      setPx(x, 15, 3);
    }

    flush();
    return canvas;
  };
})();
return savannah_safari_lodge_16bit;
},
function(){
const angkor_lotus_tower_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 22, 26],      // 1: dark outline
    [82, 74, 64],      // 2: carved stone deep
    [122, 110, 94],    // 3: carved stone mid
    [164, 150, 128],   // 4: carved stone bright
    [214, 200, 166],   // 5: dappled sunbeam glint
    [32, 26, 26],      // 6: shrine dark doorway
    [54, 46, 36],      // 7: giant tree root deep
    [86, 72, 54],      // 8: giant tree root mid
    [124, 104, 78],    // 9: giant tree root bright
    [24, 70, 38],      // 10: jungle foliage deep
    [48, 122, 56],     // 11: jungle foliage mid
    [98, 178, 76],     // 12: jungle foliage bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function root(x0, y0, x1, y1, mx, my, thick) {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const x = u * u * x0 + 2 * u * t * mx + t * t * x1;
      const y = u * u * y0 + 2 * u * t * my + t * t * y1;
      const r = thick * (1 - 0.35 * t);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (Math.hypot(dx, dy) <= r) {
            setPx(x + dx, y + dy, dx < -0.3 ? 9 : dx > 0.4 ? 7 : 8);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 0.9);
    const dappleY = 18 + (t / N) * 34;
    grid.fill(0);

    // Wide stepped square sandstone base plinth
    for (let y = 51; y <= 60; y++) {
      const pad = y < 55 ? 3 : 0;
      for (let x = 14 + pad; x <= 60 - pad; x++) {
        setPx(x, y, y === 51 || y === 55 ? 4 : y > 58 ? 2 : 3);
      }
    }

    // Stacked Khmer lotus-bud prang tower tiers with carved cornices
    const tiers = [
      [41, 51, 17], [34, 41, 14.5], [27, 34, 12],
      [21, 27, 9.5], [16, 21, 6.8], [11, 16, 3.8],
    ];
    for (let i = 0; i < tiers.length; i++) {
      const [y0, y1, hw] = tiers[i];
      for (let y = y0; y <= y1; y++) {
        const bulge = Math.sin(((y - y0) / (y1 - y0)) * Math.PI) * 1.2;
        const w = hw + bulge;
        for (let x = Math.round(37 - w); x <= Math.round(37 + w); x++) {
          const nx = (x - 37) / Math.max(1, w);
          let c = 3;
          if (y === y0) c = 4;
          else if (y === y1 || nx > 0.36) c = 2;
          else if (nx < -0.3) c = 4;
          // Lotus-petal carved vertical rib notches
          if (Math.abs((x - 37) % 4) === 0 && y > y0 && y < y1) c = 2;
          // Gently moving dappled sunlight spots across carved tiers
          if (Math.abs(y - dappleY) < 2.2 && (Math.abs(x - 33) < 2.2 || Math.abs(x - 41) < 1.8)) c = 5;
          setPx(x, y, c);
        }
      }
    }
    // Apex lotus bud finial tip
    setPx(37, 8, 5); setPx(37, 9, 4); setPx(36, 10, 4); setPx(37, 10, 4); setPx(38, 10, 3);

    // Tall recessed temple sanctuary doorway
    for (let y = 42; y <= 55; y++) {
      for (let x = 33; x <= 41; x++) setPx(x, y, 6);
    }

    // Giant thick jungle tree roots cascading across left & right shoulders
    root(23, 27, 13, 59, 17, 41, 2.6);
    root(26, 36, 20, 59, 25, 48, 2.2);
    root(51, 28, 60, 59, 55, 44, 2.4);
    root(48, 39, 52, 59, 49, 49, 2.0);

    // Lush jungle leaf tufts clinging atop the draping roots
    const foliage = [[20, 25, 6], [53, 26, 5.5], [16, 40, 4.5], [57, 42, 4.2]];
    for (let i = 0; i < foliage.length; i++) {
      const [fx, fy, fr] = foliage[i];
      const dx = i % 2 === 0 ? sway : -sway;
      for (let py = -4; py <= 4; py++) {
        for (let px = -6; px <= 6; px++) {
          if (Math.hypot(px / fr, py / (fr * 0.68)) <= 1.0) {
            setPx(fx + px + dx, fy + py, py < -1 ? 12 : py > 1 ? 10 : 11);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return angkor_lotus_tower_16bit;
},
function(){
const camp_cook_pavilion_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 28],      // 1: dark outline
    [22, 68, 44],      // 2: green tin roof deep
    [40, 114, 66],     // 3: green tin roof mid
    [82, 162, 92],     // 4: green tin roof bright
    [136, 204, 130],   // 5: roof ridge highlight
    [86, 54, 34],      // 6: timber log deep
    [136, 88, 52],     // 7: timber log mid
    [182, 128, 78],    // 8: timber highlight
    [96, 94, 92],      // 9: stone hearth deep
    [142, 140, 136],   // 10: stone hearth mid
    [184, 182, 174],   // 11: stone hearth top
    [194, 214, 232],   // 12: metal sink / water
    [244, 248, 255],   // 13: soft white smoke puff
    [255, 198, 66],    // 14: hanging lantern warm glow
    [232, 92, 38],     // 15: ember orange inside hearth
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const lSwing = Math.round(Math.sin(ph) * 1.1);
    const u = t / N;
    grid.fill(0);

    // Subtle rising thin white smoke wisps drifting out from left stone stove
    for (let i = 0; i < 4; i++) {
      const p = (u + i / 4) % 1;
      const sx = 24 + Math.sin(p * Math.PI * 2 + i) * 2.0 + p * 2.5;
      const sy = 42 - p * 32;
      if (sy > 7) {
        disc(sx, sy, 1.8 + p * 1.4, 1.4 + p * 0.9, () => 13);
      }
    }

    // Concrete/stone pavilion floor slab
    for (let y = 55; y <= 60; y++) {
      for (let x = 11; x <= 63; x++) {
        setPx(x, y, y === 55 ? 11 : y > 58 ? 9 : 10);
      }
    }

    // Rear timber support posts (2 back)
    for (const px of [19, 53]) {
      for (let y = 32; y <= 55; y++) {
        setPx(px, y, 7);
        setPx(px + 1, y, 6);
      }
    }

    // Row of stone campfire cook-stoves (kamado) on left side
    for (let y = 44; y <= 55; y++) {
      for (let x = 18; x <= 38; x++) {
        let c = y === 44 ? 11 : y > 53 ? 9 : 10;
        if (y % 4 === 0) c = 9;
        setPx(x, y, c);
      }
    }
    // Two arched stove fireboxes (left one lit with glowing embers!)
    for (const fx of [23, 33]) {
      for (let y = 48; y <= 55; y++) {
        for (let x = fx - 2; x <= fx + 2; x++) {
          setPx(x, y, fx === 23 && y > 51 ? (Math.sin(ph * 3) > 0 && x === 23 ? 14 : 15) : 1);
        }
      }
      // Iron grill bar across top stove pot hole
      for (let x = fx - 3; x <= fx + 3; x++) setPx(x, 44, 1);
    }

    // Stainless steel camp water sink & dual faucets on right side
    for (let y = 46; y <= 55; y++) {
      for (let x = 42; x <= 55; x++) {
        setPx(x, y, y < 48 ? 12 : y === 48 ? 9 : x < 48 ? 10 : 9);
      }
    }
    // Tiny metal faucet arch necks
    for (const fx of [45, 51]) {
      setPx(fx, 43, 12); setPx(fx, 44, 12); setPx(fx + 1, 43, 12); setPx(fx, 45, 9);
    }

    // Front timber support log columns (2 front)
    for (const px of [14, 58]) {
      for (let y = 32; y <= 55; y++) {
        setPx(px, y, 8);
        setPx(px + 1, y, 7);
        setPx(px + 2, y, 6);
      }
    }

    // Gently swaying warm camp lantern hanging under center eave
    setPx(37, 32, 6);
    setPx(37 + lSwing, 33, 1);
    setPx(36 + lSwing, 34, 14); setPx(37 + lSwing, 34, 13); setPx(38 + lSwing, 34, 14);
    setPx(36 + lSwing, 35, 14); setPx(37 + lSwing, 35, 14); setPx(38 + lSwing, 35, 14);
    setPx(37 + lSwing, 36, 14);

    // Wide deep-green corrugated triangular metal pavilion roof
    for (let y = 16; y <= 33; y++) {
      const k = (y - 16) / 17;
      const hw = 5.5 + k * 23.0;
      for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
        const nx = (x - 37) / hw;
        let c = 3;
        if (y < 19 || nx < -0.3) c = 4;
        if (y === 16 || y === 17) c = 5;
        if (nx > 0.35 || y > 31) c = 2;
        if (x % 3 === 0 && y > 18 && y < 32) c = 2;
        setPx(x, y, c);
      }
    }
    // Exposed roof ridge beam
    for (let x = 31; x <= 43; x++) {
      setPx(x, 16, 5);
      setPx(x, 17, 2);
    }

    flush();
    return canvas;
  };
})();
return camp_cook_pavilion_16bit;
},
function(){
const ropeway_summit_station_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 34],      // 1: dark outline
    [98, 96, 94],      // 2: stone wall deep
    [138, 136, 132],   // 3: stone wall mid
    [176, 174, 168],   // 4: stone highlight
    [54, 62, 76],      // 5: roof metal deep
    [88, 100, 118],    // 6: roof metal mid
    [132, 146, 166],   // 7: roof highlight
    [56, 126, 184],    // 8: glass observation deep
    [118, 200, 240],   // 9: glass bright cyan
    [234, 250, 255],   // 10: glass sliding sheen
    [146, 26, 30],     // 11: pulley wheel red deep
    [216, 46, 46],     // 12: pulley wheel vivid red
    [252, 114, 96],    // 13: pulley red highlight
    [34, 34, 42],      // 14: cable bay dark interior
    [226, 232, 242],   // 15: steel rim hub
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 16 + (t / N) * 40;
    grid.fill(0);

    // Lower stacked-stone mountain station foundation floor
    for (let y = 41; y <= 59; y++) {
      for (let x = 14; x <= 60; x++) {
        let c = 3;
        if (y === 41) c = 4;
        else if (y > 57 || ((x + (y >> 1) * 3) % 7 === 0) || y % 4 === 0) c = 2;
        setPx(x, y, c);
      }
    }
    // Wide arched dark gondola cable-bay exit doorway on right lower face
    for (let y = 45; y <= 59; y++) {
      for (let x = 42; x <= 57; x++) {
        if (y < 48 && Math.hypot((x - 49.5) / 8, (y - 48) / 3.5) > 1.0) continue;
        setPx(x, y, 14);
      }
    }
    // Steel entry doors on left lower wall
    for (let y = 47; y <= 59; y++) {
      for (let x = 19; x <= 28; x++) {
        setPx(x, y, x === 23 || x === 24 ? 1 : y === 47 ? 7 : 6);
      }
    }

    // Upper panoramic glass summit observation deck
    for (let y = 26; y <= 40; y++) {
      for (let x = 13; x <= 53; x++) {
        const mullion = (x === 13 || x === 21 || x === 29 || x === 37 || x === 45 || x === 53 || y === 26 || y === 40);
        if (mullion) setPx(x, y, y === 40 ? 5 : 6);
        else {
          const diag = (x + (y - 26) * 0.7) - sheenX;
          setPx(x, y, Math.abs(diag) < 2.2 ? 10 : Math.abs(diag) < 4.5 ? 9 : 8);
        }
      }
    }
    // Slanted overhanging steel alpine summit roof
    for (let y = 20; y <= 26; y++) {
      for (let x = 11; x <= 56; x++) {
        setPx(x, y, y <= 21 ? 7 : y >= 25 ? 5 : 6);
      }
    }
    // Small roof antenna beacon spire
    for (let y = 12; y <= 20; y++) setPx(24, y, 15);
    setPx(24, 11, 12);

    // Side steel gantry bracket holding big rotating red bullwheel pulley
    for (let x = 53; x <= 59; x++) {
      setPx(x, 30, 6); setPx(x, 31, 5);
      setPx(x, 36, 6); setPx(x, 37, 5);
    }
    // Large spinning red ropeway bullwheel pulley mounted on right side
    const cx = 56, cy = 34, R = 8.2;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= R && d >= R - 2.3) {
          setPx(cx + dx, cy + dy, dy < -3 && dx < 0 ? 13 : dx > 3 || dy > 3 ? 11 : 12);
        }
      }
    }
    // Rotating spokes inside red pulley wheel
    for (let s = 0; s < 6; s++) {
      const ang = ph + s * (Math.PI / 3);
      for (let r = 1.5; r <= R - 2.0; r += 0.6) {
        setPx(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 12);
      }
    }
    // Center steel axle hub
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) setPx(cx + dx, cy + dy, 15);
      }
    }
    setPx(cx, cy, 1);

    flush();
    return canvas;
  };
})();
return ropeway_summit_station_16bit;
},
function(){
const colorful_hillside_casa_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 28],      // 1: dark outline
    [206, 152, 26],    // 2: yellow house shade
    [248, 206, 52],    // 3: yellow house vivid
    [255, 238, 128],   // 4: yellow highlight
    [32, 118, 186],    // 5: cyan house shade
    [68, 178, 236],    // 6: cyan house vivid
    [152, 224, 252],   // 7: cyan highlight
    [172, 46, 36],     // 8: vermilion house shade
    [232, 78, 56],     // 9: vermilion house vivid
    [252, 146, 118],   // 10: vermilion highlight
    [216, 222, 234],   // 11: white stair/trim shade
    [250, 252, 255],   // 12: crisp white steps
    [34, 40, 58],      // 13: dark doorway/pane
    [244, 58, 72],     // 14: red laundry banner flag
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function casa(x0, y0, x1, y1, shade, mid, hi, doorX) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let c = mid;
        if (y === y0) c = hi;
        else if (x < x0 + 2) c = hi;
        else if (x > x1 - 3 || y > y1 - 1) c = shade;
        setPx(x, y, c);
      }
    }
    // Flat colorful roof lip
    for (let x = x0 - 1; x <= x1 + 1; x++) setPx(x, y0 - 1, 12);
    // Door + small pane
    if (doorX) {
      for (let y = y1 - 7; y <= y1; y++) {
        for (let x = doorX; x <= doorX + 4; x++) setPx(x, y, 13);
      }
    }
    const wx = x0 + 3, wy = y0 + 5;
    if (wx + 4 < x1 && wy + 4 < y1 - 5) {
      for (let y = wy; y <= wy + 4; y++) {
        for (let x = wx; x <= wx + 4; x++) {
          setPx(x, y, (x === wx || x === wx + 4 || y === wy || y === wy + 4) ? 12 : 13);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sunX = 14 + (t / N) * 48;
    grid.fill(0);

    // Three staggered colorful Latin-American hillside houses stepping up
    casa(12, 34, 30, 58, 2, 3, 4, 15);  // vivid yellow (lower left)
    casa(26, 22, 46, 54, 5, 6, 7, 36);  // bright sky-blue (upper center)
    casa(42, 30, 62, 58, 8, 9, 10, 50); // vivid vermilion (lower right)

    // Subtle sunlit highlight glint moving across stepped roof terraces
    for (const [rx0, rx1, ry] of [[11, 31, 33], [25, 47, 21], [41, 63, 29]]) {
      for (let x = rx0; x <= rx1; x++) {
        if (Math.abs(x - sunX) < 5) setPx(x, ry, 4);
      }
    }

    // Crisp white exterior diagonal staircase weaving up across the houses
    for (let s = 0; s < 10; s++) {
      const sx = 19 + s * 3;
      const sy = 57 - s * 2;
      for (let x = sx; x <= sx + 7; x++) {
        setPx(x, sy, 12);
        setPx(x, sy + 1, 11);
      }
      if (s < 9) {
        setPx(sx, sy - 1, 11);
        setPx(sx, sy - 2, 12);
      }
    }

    // Small fluttering red laundry pennant flags strung from upper blue house
    const linePts = [[24, 32], [29, 34], [34, 34], [39, 33], [44, 31]];
    for (let i = 0; i < linePts.length - 1; i++) {
      const [x0, y0] = linePts[i];
      const [x1, y1] = linePts[i + 1];
      for (let k = 0; k <= 5; k++) {
        const px = x0 + ((x1 - x0) * k) / 5;
        const py = y0 + ((y1 - y0) * k) / 5;
        setPx(px, py, 12);
      }
      const flap = Math.round(Math.sin(ph * 2 - i * 1.2) * 0.9);
      const fx = Math.round((x0 + x1) * 0.5);
      const fy = Math.round((y0 + y1) * 0.5) + 1;
      const col = i === 1 ? 4 : i === 2 ? 7 : 14;
      setPx(fx, fy, col);
      setPx(fx + 1, fy, col);
      setPx(fx + flap, fy + 1, col);
      setPx(fx + flap, fy + 2, 14);
    }

    // Base plinth step grounding colorful cluster
    for (let x = 11; x <= 63; x++) {
      setPx(x, 59, 11);
      setPx(x, 60, 1);
    }

    flush();
    return canvas;
  };
})();
return colorful_hillside_casa_16bit;
},
function(){
const overland_4x4_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 20, 28],      // 1: dark outline
    [136, 108, 72],    // 2: sand body deep
    [188, 152, 102],   // 3: sand body mid
    [226, 194, 138],   // 4: sand body bright
    [248, 226, 178],   // 5: sand body highlight
    [32, 78, 46],      // 6: green roof tent deep
    [54, 128, 68],     // 7: green roof tent mid
    [104, 182, 92],    // 8: green roof tent bright
    [26, 28, 36],      // 9: thick offroad tire rubber
    [58, 64, 78],      // 10: tire tread highlight
    [156, 168, 188],   // 11: metal rim hub / rack
    [56, 108, 152],    // 12: glass dark blue
    [138, 208, 240],   // 13: glass bright sheen
    [255, 228, 118],   // 14: headlight warm
    [222, 62, 54],     // 15: taillight red
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function wheel(cx, cy, ph) {
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 7.2) {
          if (d > 4.2) {
            const ang = Math.atan2(dy, dx) - ph * 2;
            setPx(cx + dx, cy + dy, Math.sin(ang * 6) > 0.3 ? 10 : 9);
          } else if (d > 1.8) {
            const ang = Math.atan2(dy, dx) - ph * 2;
            setPx(cx + dx, cy + dy, Math.sin(ang * 5) > 0.2 ? 11 : 10);
          } else {
            setPx(cx + dx, cy + dy, 9);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph * 4) * 0.85);
    const flap = Math.round(Math.sin(ph * 2) * 0.9);
    grid.fill(0);

    // Spare tire mounted at rear left tailgate
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -3; dx <= 2; dx++) {
        if (Math.hypot(dx / 2.8, dy / 6.2) <= 1.0) {
          setPx(12 + dx, 41 + bounce + dy, dx < -1 ? 10 : 9);
        }
      }
    }

    // Pop-up green folding rooftop overland tent on steel rack
    for (let x = 18; x <= 44; x++) setPx(x, 29 + bounce, 11);
    for (let y = 16; y <= 28; y++) {
      const k = (y - 16) / 12;
      const xL = Math.round(18 + (1 - k) * 0.5);
      const xR = Math.round(44 - (1 - k) * 20);
      for (let x = xL; x <= xR; x++) {
        let c = 7;
        if (y < 19 || x < xL + 4) c = 8;
        else if (y > 26 || x > xR - 3) c = 6;
        // Tent side canvas doorway flap gently rustling
        if (y > 20 && y < 28 && x > 22 && x < 31) c = (x === 26 + flap) ? 6 : 8;
        setPx(x, y + bounce, c);
      }
    }
    // Small roof ladder leaning down rear corner
    for (let y = 29; y <= 46; y++) {
      setPx(17, y + bounce, 11);
      if (y % 4 === 0) setPx(18, y + bounce, 11);
    }

    // Boxy right-facing sand-beige 4x4 cabin & long engine hood
    for (let y = 30; y <= 48; y++) {
      for (let x = 15; x <= 60; x++) {
        if (y < 39 && x > 48) continue;
        if (y === 39 && x > 59) continue;
        let c = 3;
        if (y === 30 || (y === 39 && x > 48)) c = 5;
        else if (y < 33 || x < 20) c = 4;
        else if (y > 45 || x > 57) c = 2;
        if (x === 33 && y > 38 && y < 46) c = 2;
        setPx(x, y + bounce, c);
      }
    }
    // Slanted windshield & boxy side glass panes
    for (let y = 32; y <= 38; y++) {
      for (let x = 19; x <= 29; x++) setPx(x, y + bounce, (x + y) % 5 === 0 ? 13 : 12);
      for (let x = 32; x <= 44; x++) setPx(x, y + bounce, (x + y) % 6 === 0 ? 13 : 12);
      setPx(45, y + bounce, 13);
      setPx(46, y + bounce, 12);
    }
    // Heavy black front bullbar bumper, rear bumper, headlights & taillight
    for (let y = 45; y <= 49; y++) {
      for (let x = 57; x <= 62; x++) setPx(x, y + bounce, y === 45 ? 10 : 9);
      for (let x = 13; x <= 17; x++) setPx(x, y + bounce, 9);
    }
    setPx(59, 41 + bounce, 14); setPx(60, 41 + bounce, 14);
    setPx(59, 42 + bounce, 14); setPx(60, 42 + bounce, 14);
    setPx(15, 42 + bounce, 15); setPx(15, 43 + bounce, 15);

    // Wheel arch cutouts
    for (const wx of [25, 51]) {
      for (let dy = -8; dy <= 0; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          if (Math.hypot(dx, dy) <= 8.5) setPx(wx + dx, 49 + dy + bounce, 1);
        }
      }
    }

    // Thick spinning offroad block tires
    wheel(25, 50, ph);
    wheel(51, 50, ph);

    flush();
    return canvas;
  };
})();
return overland_4x4_16bit;
},
function(){
const safari_jeep_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 20, 26],      // 1: dark outline
    [122, 108, 66],    // 2: khaki body deep
    [170, 152, 96],    // 3: khaki body mid
    [212, 194, 132],   // 4: khaki body bright
    [238, 224, 168],   // 5: khaki highlight
    [32, 30, 36],      // 6: zebra stripe / rollbar dark
    [238, 240, 246],   // 7: zebra white stripe / rim
    [56, 62, 76],      // 8: tire tread highlight
    [122, 198, 238],   // 9: windshield glass
    [255, 224, 102],   // 10: large round headlight amber
    [255, 250, 196],   // 11: headlight core bright
    [122, 78, 44],     // 12: safari tan leather seats
    [224, 58, 52],     // 13: taillight red
    [164, 174, 194],   // 14: antenna steel wire
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function wheel(cx, cy, ph) {
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 7.0) {
          if (d > 4.1) {
            const ang = Math.atan2(dy, dx) - ph * 2;
            setPx(cx + dx, cy + dy, Math.sin(ang * 6) > 0.3 ? 8 : 6);
          } else if (d > 1.7) {
            const ang = Math.atan2(dy, dx) - ph * 2;
            setPx(cx + dx, cy + dy, Math.sin(ang * 5) > 0.15 ? 7 : 8);
          } else setPx(cx + dx, cy + dy, 6);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph * 4) * 0.8);
    const flex = Math.sin(ph * 2) * 2.2;
    grid.fill(0);

    // Tall rear flexing radio whip antenna
    for (let j = 0; j < 20; j++) {
      const k = j / 19;
      setPx(17 - k * k * (2.5 - flex), 38 + bounce - j, 14);
    }
    setPx(17 - (2.5 - flex), 18 + bounce, 13);

    // Open-top steel roll cage bars
    for (let y = 26; y <= 38; y++) {
      setPx(19, y + bounce, 6); setPx(20, y + bounce, 8);
      setPx(33, y + bounce, 6); setPx(34, y + bounce, 8);
    }
    for (let x = 19; x <= 44; x++) {
      setPx(x, 26 + bounce, 8);
      setPx(x, 27 + bounce, 6);
    }
    // Slanted upright front windshield frame
    for (let j = 0; j <= 11; j++) {
      const wx = 44 + j * 0.28;
      const wy = 27 + j + bounce;
      setPx(wx, wy, 9);
      setPx(wx + 1, wy, 8);
    }

    // Tan leather safari seats inside open cabin
    for (let x = 22; x <= 28; x++) {
      for (let y = 33; y <= 38; y++) setPx(x, y + bounce, 12);
    }
    for (let x = 35; x <= 41; x++) {
      for (let y = 33; y <= 38; y++) setPx(x, y + bounce, 12);
    }

    // Right-facing open-top khaki jeep body with zebra stripe band!
    for (let y = 38; y <= 49; y++) {
      for (let x = 14; x <= 59; x++) {
        if (y === 38 && x > 56) continue;
        let c = 3;
        if (y === 38 || y === 39) c = 5;
        else if (y > 46) c = 2;
        else if (x < 20) c = 4;
        // Signature black-and-white zebra stripe decal along jeep waist!
        if (y >= 41 && y <= 44 && x >= 17 && x <= 54) {
          const z = Math.floor((x + y * 0.55) / 3) % 2;
          c = z === 0 ? 7 : 6;
        }
        setPx(x, y + bounce, c);
      }
    }

    // Front bumper & large round safari expedition headlight pod
    for (let y = 46; y <= 50; y++) {
      for (let x = 57; x <= 62; x++) setPx(x, y + bounce, y === 46 ? 8 : 6);
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -2; dx <= 3; dx++) {
        if (Math.hypot(dx / 2.6, dy / 3.0) <= 1.0) {
          setPx(59 + dx, 41 + bounce + dy, dx >= 1 ? 11 : 10);
        }
      }
    }
    setPx(14, 42 + bounce, 13); setPx(14, 43 + bounce, 13);

    // Wheel wells
    for (const wx of [24, 50]) {
      for (let dy = -8; dy <= 0; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          if (Math.hypot(dx, dy) <= 8.2) setPx(wx + dx, 49 + dy + bounce, 1);
        }
      }
    }

    // Rotating chunky offroad wheels
    wheel(24, 51, ph);
    wheel(50, 51, ph);

    flush();
    return canvas;
  };
})();
return safari_jeep_16bit;
},
function(){
const travel_trailer_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 24, 36],      // 1: dark outline
    [138, 148, 168],   // 2: silver aluminum deep
    [188, 198, 214],   // 3: silver aluminum mid
    [226, 234, 244],   // 4: silver aluminum bright
    [255, 255, 255],   // 5: pure sheen white
    [186, 40, 42],     // 6: awning red deep
    [238, 70, 62],     // 7: awning red bright
    [54, 118, 174],    // 8: porthole glass deep
    [142, 214, 246],   // 9: porthole glass bright
    [34, 36, 48],      // 10: tire black
    [76, 82, 98],      // 11: tire hub / tread
    [244, 196, 62],    // 12: front marker amber
    [226, 54, 54],     // 13: rear marker red
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function wheel(cx, cy, ph) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.0) {
          if (d > 3.2) {
            const ang = Math.atan2(dy, dx) - ph * 2;
            setPx(cx + dx, cy + dy, Math.sin(ang * 6) > 0.35 ? 11 : 10);
          } else {
            setPx(cx + dx, cy + dy, d < 1.6 ? 5 : 4);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const sheenX = 12 + (t / N) * 52;
    grid.fill(0);

    // Steel tow hitch tongue extending to the right (right-facing trailer)
    for (let x = 57; x <= 63; x++) {
      setPx(x, 47 + bob, 11);
      setPx(x, 48 + bob, 10);
    }
    setPx(63, 45 + bob, 4); setPx(63, 46 + bob, 11);

    // Streamlined riveted silver aluminum camper shell
    for (let y = 24; y <= 50; y++) {
      for (let x = 11; x <= 59; x++) {
        const nx = (x - 35) / 24.5;
        const ny = (y - 38) / 14.5;
        const r4 = Math.pow(Math.abs(nx), 2.8) + Math.pow(Math.abs(ny), 2.8);
        if (r4 > 1.0 && y < 44) continue;
        if (y > 49 && (x < 14 || x > 56)) continue;
        if (y > 47 && (x < 12 || x > 58)) continue;
        let c = 3;
        if (y < 29) c = 4;
        else if (y > 46 || x > 54) c = 2;
        else if (y === 38) c = 2; // subtle aluminum belt seam
        // Sliding diagonal specular white sheen sweeping across metal hull
        const diag = (x + (y - 24) * 0.65) - sheenX;
        if (Math.abs(diag) < 2.6) c = 5;
        else if (Math.abs(diag) < 5.0 && c === 3) c = 4;
        setPx(x, y + bob, c);
      }
    }

    // Small rooftop vent hatch
    for (let x = 29; x <= 38; x++) {
      setPx(x, 22 + bob, 4);
      setPx(x, 23 + bob, 2);
    }

    // Red-and-white striped rolled awning protruding over side door
    for (let y = 30; y <= 34; y++) {
      for (let x = 19; x <= 41; x++) {
        const stripe = Math.floor((x - 19) / 3) % 2;
        setPx(x, y + bob, stripe === 0 ? (y > 32 ? 6 : 7) : (y > 32 ? 4 : 5));
      }
    }

    // Rounded camper entry door & twin round side portholes
    for (let y = 35; y <= 49; y++) {
      for (let x = 22; x <= 30; x++) {
        if (y === 35 && (x === 22 || x === 30)) continue;
        const edge = (x === 22 || x === 30 || y === 35);
        setPx(x, y + bob, edge ? 2 : 4);
      }
    }
    setPx(28, 43 + bob, 11);
    for (const [wx, wy, r] of [[26, 39, 2.3], [41, 39, 3.6], [51, 39, 2.6]]) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r + 0.9 && d > r) setPx(wx + dx, wy + bob + dy, 2);
          else if (d <= r) setPx(wx + dx, wy + bob + dy, dx + dy < -0.6 ? 9 : 8);
        }
      }
    }

    // Marker lights
    setPx(56, 45 + bob, 12);
    setPx(12, 45 + bob, 13);

    // Spinning trailer tire centered cleanly
    wheel(35, 51, ph);

    flush();
    return canvas;
  };
})();
return travel_trailer_16bit;
},
function(){
const amphibious_tour_bus_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 34],      // 1: dark outline
    [20, 74, 152],     // 2: boat hull blue deep
    [38, 128, 218],    // 3: boat hull blue bright
    [104, 192, 248],   // 4: hull stripe cyan
    [208, 148, 24],    // 5: yellow upper deep
    [248, 206, 52],    // 6: yellow upper vivid
    [255, 240, 142],   // 7: yellow highlight
    [52, 120, 182],    // 8: glass pane deep
    [146, 220, 250],   // 9: glass pane bright
    [28, 30, 38],      // 10: black tire
    [76, 82, 98],      // 11: tire tread / hub
    [194, 204, 220],   // 12: metal propeller / hub
    [255, 246, 174],   // 13: headlight glow
    [224, 62, 54],     // 14: taillight red
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function wheel(cx, cy, ph) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.2) {
          if (d > 3.5) {
            const ang = Math.atan2(dy, dx) - ph * 2;
            setPx(cx + dx, cy + dy, Math.sin(ang * 6) > 0.3 ? 11 : 10);
          } else {
            setPx(cx + dx, cy + dy, d < 1.5 ? 10 : 12);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph * 4) * 0.85);
    const blade = Math.sin(ph * 6);
    grid.fill(0);

    // Rear boat screw propeller shaft spinning vigorously!
    for (let x = 10; x <= 14; x++) setPx(x, 45 + bounce, 12);
    const bH = Math.round(Math.abs(blade) * 4.5 + 1);
    for (let dy = -bH; dy <= bH; dy++) {
      setPx(10, 45 + bounce + dy, dy === 0 ? 11 : 12);
    }

    // Upper yellow passenger tour cabin
    for (let y = 26; y <= 38; y++) {
      const xR = y < 31 ? 54 - (31 - y) * 1.1 : 55;
      for (let x = 14; x <= Math.round(xR); x++) {
        let c = y < 29 ? 7 : 6;
        if (x > 51) c = 5;
        setPx(x, y + bounce, c);
      }
    }
    // Panoramic passenger glass side panes + front windshield
    for (const wx of [18, 27, 36, 45]) {
      for (let y = 29; y <= 36; y++) {
        for (let x = wx; x <= wx + 6; x++) {
          if (wx === 45 && x > 50 && y < 31) continue;
          setPx(x, y + bounce, (x + y) % 5 === 0 ? 9 : 8);
        }
      }
    }

    // Boat-hull-shaped vivid blue amphibious lower chassis curving up to bow on right
    for (let y = 38; y <= 49; y++) {
      const k = (y - 38) / 11;
      const xR = 62 - Math.pow(k, 1.5) * 6.5;
      const xL = 13 + (k > 0.65 ? (k - 0.65) * 8 : 0);
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let c = 3;
        if (y === 38 || y === 39) c = 4;
        else if (y > 46) c = 2;
        if (x > 58 && y < 43) c = 4;
        setPx(x, y + bounce, c);
      }
    }
    // Headlight & taillight accents
    setPx(60, 40 + bounce, 13); setPx(61, 40 + bounce, 13);
    setPx(14, 41 + bounce, 14); setPx(14, 42 + bounce, 14);

    // Wheel arches
    for (const wx of [24, 49]) {
      for (let dy = -7; dy <= 0; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          if (Math.hypot(dx, dy) <= 7.2) setPx(wx + dx, 49 + dy + bounce, 1);
        }
      }
    }

    // Spinning large black tires
    wheel(24, 51, ph);
    wheel(49, 51, ph);

    flush();
    return canvas;
  };
})();
return amphibious_tour_bus_16bit;
},
function(){
const catamaran_yacht_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 26, 44],      // 1: dark outline
    [168, 182, 204],   // 2: white hull shade
    [226, 234, 246],   // 3: white hull mid
    [255, 255, 255],   // 4: pure sail/hull white
    [24, 88, 168],     // 5: blue trampoline net deep
    [62, 148, 224],    // 6: blue trampoline net bright
    [214, 96, 28],     // 7: orange sail stripe deep
    [248, 146, 46],    // 8: orange sail stripe vivid
    [255, 204, 108],   // 9: orange highlight
    [82, 92, 114],     // 10: aluminum mast
    [34, 58, 92],      // 11: cabin glass dark
    [118, 198, 236],   // 12: cabin glass highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function hull(x0, x1, yBase, dy) {
    for (let x = x0; x <= x1; x++) {
      const k = (x - x0) / (x1 - x0);
      const yTop = yBase + dy;
      const yBot = yBase + dy + (k > 0.85 ? 5 - (k - 0.85) * 18 : 5);
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        let c = y === Math.round(yTop) ? 4 : y >= Math.round(yBot) - 1 ? 2 : 3;
        if (y === Math.round(yTop + 2) && x < x1 - 4) c = 6;
        setPx(x, y, c);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dy1 = Math.round(Math.sin(ph * 2) * 1.1);
    const dy2 = Math.round(Math.sin(ph * 2 + 0.7) * 1.1);
    const puff = Math.sin(ph * 2) * 1.8;
    grid.fill(0);

    // Far twin pontoon hull
    hull(15, 64, 44, dy2);

    // Blue trampoline cross-net bridging twin hulls
    for (let y = 47; y <= 50; y++) {
      for (let x = 19; x <= 57; x++) {
        setPx(x, y + dy1, ((x + y) & 1) === 0 ? 6 : 5);
      }
    }

    // Compact sleek bridge cabin deck
    for (let y = 41; y <= 46; y++) {
      for (let x = 20; x <= 41; x++) {
        setPx(x, y + dy1, y === 41 ? 4 : y === 46 ? 2 : 3);
      }
    }
    for (let x = 24; x <= 38; x++) setPx(x, 43 + dy1, x < 31 ? 12 : 11);

    // Tall central aluminum mast + tiny orange masthead pennant
    for (let y = 8; y <= 41; y++) {
      setPx(36, y + dy1, 10);
      setPx(37, y + dy1, 2);
    }
    for (let i = 0; i < 6; i++) {
      setPx(35 - i, 9 + dy1 + Math.round(Math.sin(ph * 2 - i * 0.6) * 0.5), i < 3 ? 8 : 9);
    }

    // Main billowing white-and-orange triangular racing sail
    for (let y = 10; y <= 38; y++) {
      const k = (y - 10) / 28;
      const billow = Math.sin(k * Math.PI) * (3.6 + puff);
      const xL = 35 - k * 21 - billow * 0.4;
      const xR = 35 - billow * 0.25;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const band = (y >= 20 && y <= 26) || (y >= 32 && y <= 35);
        let c = band ? 8 : 4;
        if (x < xL + 3) c = band ? 9 : 4;
        else if (x > xR - 2) c = band ? 7 : 2;
        setPx(x, y + dy1, c);
      }
    }
    // Front white-and-orange jib sail billowing ahead of mast
    for (let y = 14; y <= 42; y++) {
      const k = (y - 14) / 28;
      const billow = Math.sin(k * Math.PI) * (3.0 + puff * 0.8);
      const xL = 38;
      const xR = 38 + k * 21 + billow;
      for (let x = xL; x <= Math.round(xR); x++) {
        const band = y >= 29 && y <= 34;
        setPx(x, y + dy1, band ? (x > xR - 3 ? 7 : 8) : (x > xR - 3 ? 2 : 4));
      }
    }

    // Near foreground sleek white catamaran hull
    hull(10, 64, 51, dy1);

    flush();
    return canvas;
  };
})();
return catamaran_yacht_16bit;
}
]);
