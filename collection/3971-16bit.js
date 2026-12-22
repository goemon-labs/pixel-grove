window.pixelBatch("3971-16bit",[
function(){
const risotto_mushroom_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [44, 28, 18],      // 1 outline
    [206, 174, 108],   // 2 risotto cream deep
    [238, 214, 152],   // 3 risotto golden cream
    [252, 238, 194],   // 4 risotto light grain
    [255, 252, 232],   // 5 glossy sheen / white steam
    [98, 58, 34],      // 6 mushroom deep seared
    [152, 98, 58],     // 7 mushroom roasted brown
    [206, 162, 118],   // 8 mushroom pale stem/slice
    [42, 128, 42],     // 9 parsley deep
    [94, 192, 68],     // 10 parsley bright
    [226, 236, 246],   // 11 steam cool edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function drawMushroomSlice(mx, my, rot) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        // Classic mushroom slice silhouette (wide cap + narrow center stem)
        const inCap = ly <= 0.5 && (lx * lx) / 36 + (ly * ly) / 20 <= 1.0;
        const inStem = ly > 0.5 && ly <= 5.2 && Math.abs(lx) <= 2.4;
        if (!inCap && !inStem) continue;
        let c = 8;
        if (inCap) {
          c = ly < -2.6 ? 6 : Math.abs(lx) > 4.2 ? 6 : ly < -1.0 ? 7 : 8;
          if (Math.abs(lx + 1.5) < 1.2 && Math.abs(ly + 2.8) < 0.8) c = 7;
        } else {
          c = lx > 1.0 || ly > 4.0 ? 7 : 8;
        }
        px(mx + dx, my + dy, c);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      const o = i * 4;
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
    const sheenX = 16 + Math.round((t / N) * 36);
    grid.fill(0);
    fx.fill(0);

    // Creamy pale-golden mound of arborio risotto (NO plate!)
    ellipse(34, 46, 26, 11, (x, y, dx, dy, d) => {
      const grain = Math.sin(dx * 1.45 + (y & 3)) + Math.cos(dy * 1.7);
      let c = 3;
      if (dy > 4 || d > 0.86) c = 2;
      else if (grain > 0.7 || dy < -4) c = 4;
      if (Math.abs(dx + 34 - sheenX) <= 2 && dy > -6 && dy < 3 && grain > 0.2) c = 5;
      px(x, y, c);
    });
    // Higher central creamy mound contour
    ellipse(34, 38, 19, 10, (x, y, dx, dy, d) => {
      const grain = Math.sin(dx * 1.6 - dy * 1.2);
      let c = 3;
      if (d > 0.82 && dy > 2) c = 2;
      else if (grain > 0.55 || dy < -3) c = 4;
      if (Math.abs(x - sheenX) <= 2 && dy < 0 && grain > 0.1) c = 5;
      px(x, y, c);
    });

    // Plump individual rice grain highlights near rim
    for (let i = 0; i < 18; i++) {
      const rx = 16 + ((i * 11) % 36);
      const ry = 35 + ((i * 7) % 16);
      if (grid[ry * S + rx] >= 2) {
        px(rx, ry, 5);
        px(rx + 1, ry, 4);
      }
    }

    // Sautéed golden-brown sliced mushrooms nestled generously on top
    drawMushroomSlice(23, 35, -0.45);
    drawMushroomSlice(44, 36, 0.5);
    drawMushroomSlice(34, 30, 0.1);
    drawMushroomSlice(29, 43, -0.2);
    drawMushroomSlice(40, 44, 0.35);

    // Finely chopped bright green parsley garnish
    const herbs = [
      [34, 36], [35, 37], [21, 41], [47, 42], [28, 30], [39, 29],
      [32, 48], [24, 46], [43, 48], [36, 41],
    ];
    for (const [hx, hy] of herbs) {
      px(hx, hy, 10);
      px(hx + 1, hy, 9);
    }

    // Delicate white steam wisps drifting smoothly upward
    for (let i = 0; i < 2; i++) {
      const sx0 = 25 + i * 18;
      for (let j = 0; j < 13; j++) {
        const p = ((t / N) + i * 0.5 + j / 18) % 1;
        const y = 23 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 1.9);
        if (y < 7) continue;
        fpx(x, y, j > 9 ? 11 : 5);
        if (j % 3 === 0) fpx(x + 1, y, 11);
      }
    }

    flush();
    return canvas;
  };
})();
return risotto_mushroom_16bit;
},
function(){
const biryani_plate_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [42, 22, 16],      // 1 outline
    [255, 255, 255],   // 2 basmati white / egg white / steam
    [224, 226, 232],   // 3 white rice shade
    [250, 206, 56],    // 4 saffron yellow rice / yolk
    [214, 154, 24],    // 5 saffron deep shade
    [244, 118, 34],    // 6 spiced orange rice
    [194, 72, 22],     // 7 spiced orange shade
    [138, 52, 22],     // 8 roast chicken deep skin
    [192, 88, 34],     // 9 roast chicken glossy amber
    [238, 148, 66],    // 10 roast chicken highlight
    [34, 118, 42],     // 11 herb deep green
    [88, 188, 66],     // 12 herb bright green
    [226, 236, 246],   // 13 steam cool edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      const o = i * 4;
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
    grid.fill(0);
    fx.fill(0);

    // 1) Organic rounded fluffy dome mound of three-color biryani rice (NO plate!)
    const lobes = [
      [34, 34, 15, 11],
      [21, 44, 13, 10],
      [47, 45, 13, 10],
      [34, 46, 22, 11],
    ];
    for (const [cx, cy, rx, ry] of lobes) {
      ellipse(cx, cy, rx, ry, (x, y, dx, dy) => {
        const wave = Math.sin(x * 0.24 + y * 0.14);
        const grain = ((x + y * 2) & 3) === 0;
        let c;
        if (wave < -0.3) c = grain ? 7 : 6;
        else if (wave > 0.25) c = grain ? 5 : 4;
        else c = grain ? 3 : 2;
        if (y > 51 && c === 2) c = 3;
        if (y > 51 && c === 4) c = 5;
        if (y > 51 && c === 6) c = 7;
        px(x, y, c);
      });
    }

    // 2) Caramelized roasted chicken drumstick resting across left slope
    ellipse(26, 41, 9, 6, (x, y, dx, dy, d) => {
      let c = 9;
      if (dy > 2 || d > 0.82) c = 8;
      else if (dx < -1 && dy < -1) c = 10;
      px(x, y, c);
    });
    ellipse(15, 45, 3, 2, (x, y, dx, dy) => px(x, y, dy > 0 ? 3 : 2));
    if (Math.sin(ph) > 0.1) {
      px(23, 38, 2); px(24, 38, 10);
    }

    // 3) Crisp halved boiled egg nestled on right slope
    ellipse(44, 41, 7, 5, (x, y, dx, dy, d) => {
      px(x, y, d > 0.8 && dy > 0 ? 3 : 2);
    });
    ellipse(44, 40, 4, 3, (x, y, dx, dy) => {
      px(x, y, dy > 1 || dx > 1 ? 5 : 4);
    });
    px(43, 39, 2);

    // 4) Fresh green mint & cilantro herb sprigs crowning mound
    const leaves = [[31, 25], [35, 24], [38, 26], [28, 27], [47, 34], [19, 35]];
    leaves.forEach(([lx, ly], idx) => {
      ellipse(lx, ly, idx < 2 ? 3 : 2, 2, (x, y, dx, dy) => {
        px(x, y, dy > 0 ? 11 : 12);
      });
    });

    // 5) Aromatic white steam wisps curling gently upward
    for (let i = 0; i < 3; i++) {
      const sx0 = 23 + i * 11;
      for (let j = 0; j < 13; j++) {
        const p = ((t / N) + i * 0.34 + j / 19) % 1;
        const y = (i === 1 ? 20 : 25) - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.52) * 1.9);
        if (y < 7) continue;
        fpx(x, y, j > 9 ? 13 : 2);
      }
    }

    flush();
    return canvas;
  };
})();
return biryani_plate_16bit;
},
function(){
const croffle_plate_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [44, 22, 14],      // 1 outline
    [122, 54, 18],     // 2 waffle pocket deep
    [176, 92, 32],     // 3 croffle golden brown
    [224, 144, 58],    // 4 croffle crisp amber
    [248, 194, 102],   // 5 flaky crust highlight
    [255, 255, 255],   // 6 whipped cream / glint
    [222, 226, 238],   // 7 whipped cream shade
    [194, 114, 16],    // 8 maple syrup deep amber
    [246, 174, 34],    // 9 maple syrup liquid gold
    [255, 228, 108],   // 10 syrup bright highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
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
    const dripStretch = Math.round((Math.sin(ph) * 0.5 + 0.5) * 4);
    grid.fill(0);

    const cx = 34, cy = 41;

    // 1) Croffle bottom layered croissant thickness edge (NO plate/fork!)
    ellipse(cx, cy + 5, 25, 13, (x, y, dx, dy) => {
      const layer = (y & 1) === 0;
      px(x, y, dy > 7 || dx > 14 ? 2 : layer ? 3 : 4);
    });
    // Tapered flaky croissant end tips protruding slightly left & right
    ellipse(cx - 22, cy + 3, 5, 5, (x, y, dx, dy) => px(x, y, dy > 1 ? 2 : 3));
    ellipse(cx + 22, cy + 3, 5, 5, (x, y, dx, dy) => px(x, y, dy > 1 ? 2 : 3));

    // 2) Top surface of golden flaky croffle with crisp waffle grid pockets!
    ellipse(cx, cy - 1, 24, 13, (x, y, dx, dy, d) => {
      // Diagonal waffle pocket grid cells
      const u = dx * 0.72 + dy * 1.15;
      const v = -dx * 0.72 + dy * 1.15;
      const cellU = ((u + 120) % 8);
      const cellV = ((v + 120) % 8);
      const inPocket = cellU > 1.8 && cellU < 6.4 && cellV > 1.8 && cellV < 6.4;
      let c = 4;
      if (inPocket && d < 0.85) {
        c = cellU < 3.0 || cellV < 3.0 ? 2 : 3;
      } else {
        c = dy < -4 && dx < 6 ? 5 : d > 0.84 && dy > 2 ? 3 : 4;
      }
      px(x, y, c);
    });

    // 3) Glossy golden maple syrup pooling beneath cream & dripping down
    ellipse(cx, cy - 3, 14, 7, (x, y, dx, dy, d) => {
      let c = 9;
      if (d > 0.8 || dy > 3) c = 8;
      else if (dx < -2 && dy < 0) c = 10;
      px(x, y, c);
    });
    // Animated flowing syrup drips sliding down front waffle edge
    const drips = [
      { ox: -11, h: 9 },
      { ox: -2, h: 12 + dripStretch },
      { ox: 8, h: 10 },
      { ox: 14, h: 6 },
    ];
    for (const d of drips) {
      for (let k = 0; k <= d.h; k++) {
        const w = k === d.h ? 1 : 2;
        for (let wx = -w; wx <= w; wx++) {
          let c = 9;
          if (wx === w || k === d.h) c = 8;
          else if (wx === -1 && k < d.h - 1) c = 10;
          px(cx + d.ox + wx, cy + 1 + k, c);
        }
      }
      // Glossy specular dot at bottom of hero drip
      if (d.ox === -2) px(cx + d.ox - 1, cy + d.h, 6);
    }

    // 4) Fluffy swirled pure-white whipped cream puff crowning the croffle
    ellipse(cx, cy - 8, 10, 6, (x, y, dx, dy, d) => {
      px(x, y, dy > 2 || dx > 5 ? 7 : 6);
    });
    ellipse(cx, cy - 14, 8, 6, (x, y, dx, dy) => {
      px(x, y, dy > 2 || dx > 4 ? 7 : 6);
    });
    ellipse(cx - 1, cy - 20, 5, 5, (x, y, dx, dy) => {
      px(x, y, dy > 2 || dx > 2 ? 7 : 6);
    });
    // Curled whipped cream swirl tip peak
    px(cx - 1, cy - 26, 6); px(cx, cy - 26, 6); px(cx, cy - 25, 6); px(cx + 1, cy - 24, 7);
    // Subtle swirl shadow creases
    for (let dx = -6; dx <= 5; dx++) px(cx + dx, cy - 10, 7);
    for (let dx = -4; dx <= 4; dx++) px(cx + dx, cy - 16, 7);

    // Extra glossy glint sweeping gently across syrup pool
    const gx = cx - 9 + Math.round(((t / N) * 18));
    if (gx >= cx - 10 && gx <= cx + 9) {
      px(gx, cy - 1, 6);
      px(gx + 1, cy - 1, 10);
    }

    flush();
    return canvas;
  };
})();
return croffle_plate_16bit;
},
function(){
const opera_cake_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 14, 16],      // 1 outline
    [42, 22, 20],      // 2 mirror glaze deepest dark choco
    [68, 36, 30],      // 3 dark chocolate ganache
    [118, 68, 42],     // 4 coffee buttercream brown
    [168, 114, 68],    // 5 coffee cream light
    [224, 184, 122],   // 6 almond joconde sponge
    [194, 146, 86],    // 7 sponge shade
    [255, 255, 255],   // 8 pure mirror white sheen
    [176, 194, 212],   // 9 cool mirror reflection edge
    [214, 152, 28],    // 10 gold leaf deep
    [255, 218, 72],    // 11 gold leaf bright
    [255, 250, 178],   // 12 gold sparkle glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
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
    const sheenPos = -14 + ((t / N) * 64);
    grid.fill(0);

    // Classic 3/4 oblique rectangular Opera cake slice (NO plate!)
    // Top mirror-glaze parallelogram:
    // Front edge: (9, 28) -> (46, 36) ; Back-right shift: (+12, -11)
    const layers = [
      { h: 3, cL: 2, cR: 2 }, // top dark mirror glaze lip
      { h: 3, cL: 6, cR: 7 }, // sponge
      { h: 3, cL: 5, cR: 4 }, // coffee buttercream
      { h: 3, cL: 3, cR: 2 }, // chocolate ganache
      { h: 3, cL: 6, cR: 7 }, // sponge
      { h: 3, cL: 5, cR: 4 }, // coffee buttercream
      { h: 3, cL: 3, cR: 2 }, // chocolate ganache
      { h: 3, cL: 6, cR: 7 }, // bottom sponge base
    ];
    const totalH = 24;

    // 1) Front-left layered face (x: 9..46, sloping gently down-right +8px)
    for (let x = 9; x <= 46; x++) {
      const u = (x - 9) / 37;
      const topY = Math.round(28 + u * 8);
      let acc = 0;
      for (const l of layers) {
        for (let k = 0; k < l.h; k++) {
          let c = l.cL;
          if (l.cL === 6 && ((x * 5 + acc + k) & 7) === 0) c = 7;
          if (k === l.h - 1 && l.cL === 5) c = 4;
          px(x, topY + acc + k, c);
        }
        acc += l.h;
      }
      // Subtle crisp dark edge on bottom
      px(x, topY + totalH, 2);
    }

    // 2) Right side layered face receding back-right (12px horizontal depth)
    for (let s = 0; s <= 12; s++) {
      const x = 46 + s;
      const topY = Math.round(36 - s * 0.92);
      let acc = 0;
      for (const l of layers) {
        for (let k = 0; k < l.h; k++) {
          let c = l.cR;
          if (s === 0) c = 1; // crisp corner crease
          px(x, topY + acc + k, c);
        }
        acc += l.h;
      }
      px(x, topY + totalH, 2);
    }

    // 3) Glossy mirror dark-chocolate top face with diagonal sweeping sheen!
    for (let s = 0; s <= 12; s++) {
      for (let uPx = 0; uPx <= 37; uPx++) {
        const x = 9 + uPx + s;
        const y = Math.round(28 + (uPx / 37) * 8 - s * 0.92);
        let c = 2;
        if (s <= 1 || uPx <= 1) c = 3;
        // Crisp diagonal white specular reflection sliding across glossy top
        const diag = uPx + s * 1.4;
        const dist = Math.abs(diag - sheenPos);
        if (dist < 2.2) c = 8;
        else if (dist < 4.0) c = 9;
        px(x, y, c);
      }
    }
    // Crisp dark lip under mirror overhang
    for (let x = 9; x <= 46; x++) {
      const topY = Math.round(28 + ((x - 9) / 37) * 8);
      px(x, topY + 2, 2);
    }

    // 4) Delicate glittering gold leaf flake perched near center-top
    const gx = 32, gy = 26;
    const gBright = t >= 10 && t <= 26;
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -4; dx <= 3; dx++) {
        if ((dx * dx) / 14 + (dy * dy) / 7 <= 1.0 && !(dx === 3 && dy === -2)) {
          let c = 11;
          if (dx > 1 || dy > 1) c = 10;
          if (gBright && dx <= 0 && dy <= 0) c = 12;
          px(gx + dx, gy + dy, c);
        }
      }
    }
    if (gBright && t >= 15 && t <= 23) {
      px(gx - 2, gy - 5, 12);
      px(gx - 2, gy - 4, 11);
      px(gx - 5, gy - 2, 12);
      px(gx + 1, gy - 2, 8);
    }

    flush();
    return canvas;
  };
})();
return opera_cake_16bit;
},
function(){
const sacher_torte_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 14, 18],      // 1 outline
    [46, 22, 20],      // 2 deep dark choco shade
    [76, 38, 30],      // 3 rich glossy choco main
    [118, 64, 46],     // 4 warm cocoa mid highlight
    [164, 96, 66],     // 5 chocolate specular rim
    [255, 255, 255],   // 6 pure white cream / shine
    [224, 228, 240],   // 7 whipped cream soft shade
    [186, 194, 214],   // 8 whipped cream deep crease
    [194, 108, 38],    // 9 subtle apricot glaze line
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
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
    const sheenPos = -8 + ((t / N) * 58);
    grid.fill(0);

    // 1) Triangular Sacher torte wedge completely coated in glossy dark chocolate (NO plate!)
    // Tip point at (9, 34), right back arc from (40, 14) to (46, 30), vertical drop height 23px
    for (let u = 0; u <= 35; u++) {
      const f = u / 35;
      const xStart = 9 + u;
      const yTop = Math.round(33 - f * 17);
      const yBot = Math.round(33 + f * 6);
      // Glossy top triangle surface sweeping from tip to curved back crust
      for (let y = yTop; y <= yBot; y++) {
        const v = (y - yTop) / Math.max(1, yBot - yTop);
        let c = 3;
        if (v < 0.22 || u > 30) c = 4;
        if (u > 32) c = 5;
        // Travelling crisp white glossy sheen band across dark chocolate coating
        const diag = u * 1.1 + (y - 20) * 0.65;
        const dist = Math.abs(diag - sheenPos);
        if (dist < 1.8) c = 6;
        else if (dist < 3.4) c = 5;
        px(xStart, y, c);
      }
    }

    // Thick rounded outer chocolate back lip curving down
    for (let y = 16; y <= 39; y++) {
      const v = (y - 16) / 23;
      const x = 44 + Math.round(Math.sin(v * Math.PI) * 3);
      for (let k = -2; k <= 1; k++) {
        px(x + k, y, k >= 0 ? 2 : 3);
      }
    }

    // Front triangular side face descending vertically (height 21px)
    for (let u = 0; u <= 35; u++) {
      const f = u / 35;
      const x = 9 + u;
      const yStart = Math.round(33 + f * 6);
      for (let k = 0; k <= 21; k++) {
        let c = 2;
        if (k <= 2) c = 3;
        else if (k === 10 || k === 11) c = 9; // subtle apricot jam glaze seam peeking faintly
        else if (k === 1) c = 5;
        if (u < 4 && k > 2) c = 3;
        // Travelling subtle vertical sheen reflection along side glaze
        if (Math.abs(u - sheenPos * 0.8) < 1.8 && k >= 2 && k <= 18 && k !== 10 && k !== 11) {
          c = 4;
        }
        px(x, yStart + k, c);
      }
    }
    // Curved rear wall visible on right side of wedge
    for (let k = 0; k <= 21; k++) {
      px(45, 39 + k, 2);
      px(46, 37 + k, 2);
    }
    // Crisp dark edge divider line between top face and front face
    for (let u = 0; u <= 35; u++) {
      const f = u / 35;
      px(9 + u, Math.round(33 + f * 6), 1);
    }

    // 2) Plump round dollop of pure-white whipped cream perched right beside cake (front-right)
    const wx = 50, wy = 48;
    ellipse(wx, wy + 2, 10, 7, (x, y, dx, dy, d) => {
      px(x, y, dy > 3 || dx > 5 ? 8 : dy > 1 || dx > 3 ? 7 : 6);
    });
    ellipse(wx, wy - 3, 7, 5, (x, y, dx, dy) => {
      px(x, y, dy > 2 || dx > 3 ? 7 : 6);
    });
    ellipse(wx - 1, wy - 8, 4, 4, (x, y, dx, dy) => {
      px(x, y, dy > 1 || dx > 2 ? 7 : 6);
    });
    px(wx - 1, wy - 12, 6); px(wx, wy - 12, 6);

    // Extra glossy white highlight corner on cake rim
    px(16, 32, 5); px(17, 32, 6);

    flush();
    return canvas;
  };
})();
return sacher_torte_16bit;
},
function(){
const panna_cotta_16bit = (() => {
  const S = 68, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [44, 18, 28],      // 1 deep plum outline
    [255, 255, 255],   // 2 creamy pure white / glint
    [232, 232, 240],   // 3 panna cotta soft shade
    [194, 198, 216],   // 4 panna cotta deep bottom shade
    [154, 16, 42],     // 5 berry sauce deep crimson
    [214, 28, 62],     // 6 berry sauce vivid red
    [252, 92, 114],    // 7 berry sauce glossy highlight
    [32, 118, 46],     // 8 mint leaf deep green
    [82, 188, 72],     // 9 mint leaf bright green
    [144, 232, 118],   // 10 mint highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function drawMintLeaf(bx, by, dir) {
    for (let dy = -6; dy <= 2; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const sx = dx * dir;
        if (sx < 0) continue;
        const d = ((sx - 3) * (sx - 3)) / 14 + ((dy + 2) * (dy + 2)) / 16;
        if (d <= 1.0 && sx <= 7) {
          let c = 9;
          if (dy > 0 || d > 0.78) c = 8;
          else if (Math.abs(sx + dy) < 1.2) c = 10;
          px(bx + dx, by + dy, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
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
    // Playful gelatin pudding wobble (bottom anchored, top shears left/right & squashes slightly)
    const wobble = Math.sin(ph * 2) * Math.exp(-0.2 * (t % 18) / 18) * 1.9;
    const squash = Math.sin(ph * 2) * 0.6;
    grid.fill(0);

    const cx = 34, botY = 56, topY = 23 + Math.round(squash);

    // 1) Pure-white silky domed panna cotta body (NO plate!)
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY); // 0 top -> 1 bottom
      const shear = Math.round((1 - v) * wobble);
      const halfW = Math.round(17 + v * 7.5);
      // Slight rounded lower base curve
      if (y > botY - 4) {
        const extra = (y - (botY - 4)) * 2;
        for (let dx = -halfW + extra; dx <= halfW - extra; dx++) {
          px(cx + shear + dx, y, dx > 6 ? 4 : 3);
        }
        continue;
      }
      for (let dx = -halfW; dx <= halfW; dx++) {
        const u = dx / Math.max(1, halfW);
        let c = 2;
        if (u > 0.35 || v > 0.85) c = 3;
        if (u > 0.68 || v > 0.94) c = 4;
        px(cx + shear + dx, y, c);
      }
    }
    const topShear = Math.round(wobble);
    ellipse(cx + topShear, topY, 17, 7, (x, y, dx, dy, d) => {
      px(x, y, d > 0.85 && dy > 2 ? 3 : 2);
    });
    // Left vertical creamy sheen strip
    for (let y = topY + 6; y <= botY - 7; y++) {
      const v = (y - topY) / (botY - topY);
      const sh = Math.round((1 - v) * wobble);
      px(cx + sh - 11, y, 2);
      px(cx + sh - 10, y, 2);
    }

    // 2) Glossy vivid crimson red berry sauce cascading down top & dripping
    ellipse(cx + topShear, topY + 1, 17, 7, (x, y, dx, dy, d) => {
      let c = 6;
      if (d > 0.82 && dy > 2) c = 5;
      else if (dx < -3 && dy < 0) c = 7;
      px(x, y, c);
    });
    const drips = [
      { ox: -13, h: 11 },
      { ox: -6, h: 18 },
      { ox: 1, h: 13 },
      { ox: 8, h: 21 },
      { ox: 14, h: 10 },
    ];
    for (const d of drips) {
      for (let k = 0; k <= d.h; k++) {
        const y = topY + 2 + k;
        const v = (y - topY) / (botY - topY);
        const sh = Math.round((1 - v) * wobble);
        const w = k === d.h ? 1 : k > d.h - 3 ? 2 : 3;
        for (let wx = -w; wx <= w; wx++) {
          let c = 6;
          if (wx === w || k === d.h) c = 5;
          else if (wx === -w + 1 && k < d.h - 2) c = 7;
          if (k === d.h - 2 && wx === -1) c = 2;
          px(cx + sh + d.ox + wx, y, c);
        }
      }
    }
    // Glossy specular highlight arc on red glaze
    px(cx + topShear - 8, topY - 2, 2);
    px(cx + topShear - 7, topY - 2, 2);
    px(cx + topShear - 6, topY - 2, 7);

    // 3) Two vivid green mint leaves resting right & left on top
    drawMintLeaf(cx + topShear + 2, topY - 5, 1);
    drawMintLeaf(cx + topShear - 3, topY - 4, -1);

    // 4) Two plump glossy red berries perched on crown
    for (const [bx, by, r] of [[cx + topShear - 3, topY - 6, 5], [cx + topShear + 4, topY - 4, 4]]) {
      ellipse(bx, by, r, r, (x, y, dx, dy, d) => {
        px(x, y, dy > 1 || dx > 2 ? 5 : d < 0.55 ? 7 : 6);
      });
      px(bx - 2, by - 2, 2);
    }

    flush();
    return canvas;
  };
})();
return panna_cotta_16bit;
},
function(){
const focaccia_bread_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [46, 26, 16],      // 1 outline
    [136, 72, 26],     // 2 deep golden crust / dimple
    [188, 114, 42],    // 3 golden crust shade
    [228, 162, 68],    // 4 warm focaccia top
    [248, 204, 114],   // 5 crust highlight
    [244, 218, 164],   // 6 fluffy bread crumb side
    [214, 174, 112],   // 7 crumb pore shade
    [255, 224, 68],    // 8 olive oil glistening pool
    [32, 98, 42],      // 9 rosemary deep green
    [76, 158, 62],     // 10 rosemary leaf bright
    [255, 255, 255],   // 11 salt crystal / glint / steam
    [226, 236, 246],   // 12 steam cool edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function drawRosemary(rx, ry, ang) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    for (let u = -6; u <= 6; u++) {
      const sx = Math.round(rx + u * cs);
      const sy = Math.round(ry + u * sn);
      px(sx, sy, 9);
      if (u % 2 === 0 && u > -6 && u < 6) {
        // Pine-like needle pairs branching out
        for (const side of [-1, 1]) {
          for (let k = 1; k <= 3; k++) {
            const nx = Math.round(sx + (k * 0.4) * cs - side * k * sn);
            const ny = Math.round(sy + (k * 0.4) * sn + side * k * cs);
            px(nx, ny, k === 3 ? 10 : 9);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      const o = i * 4;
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
    const oilShine = Math.floor(t / 12) % 4;
    grid.fill(0);
    fx.fill(0);

    // 1) Thick golden square focaccia bread loaf (3/4 oblique top view, NO plate!)
    // Top face corners approx: y=22..44, x=9..59 with softly puffed rounded corners
    const x0 = 9, x1 = 58, yTop = 21, yBot = 42, thick = 14;

    // Front thick puffy crumb wall
    for (let y = yBot; y <= yBot + thick; y++) {
      const edgeDrop = y > yBot + thick - 3 ? y - (yBot + thick - 3) : 0;
      for (let x = x0 + edgeDrop; x <= x1 - edgeDrop; x++) {
        const v = (y - yBot) / thick;
        let c = 6;
        if (v < 0.2 || v > 0.85 || x > x1 - 4) c = 3;
        else if (x < x0 + 3) c = 5;
        // Airy focaccia crumb holes
        if (v >= 0.25 && v <= 0.8 && (((x * 7 + y * 13) & 15) === 0 || ((x * 5 + y * 11) & 31) === 0)) {
          c = 7;
        }
        px(x, y, c);
      }
    }

    // Golden-brown top baked crust face with softly rounded artisan corners
    for (let y = yTop; y <= yBot; y++) {
      const inset = y < yTop + 4 ? (yTop + 4 - y) : y > yBot - 3 ? (y - (yBot - 3)) : 0;
      for (let x = x0 + inset; x <= x1 - inset; x++) {
        let c = 4;
        if (y <= yTop + 2 || x <= x0 + 2) c = 5;
        else if (y >= yBot - 2 || x >= x1 - 3) c = 3;
        if (y === yBot && x > x0 + 3 && x < x1 - 3) c = 2;
        if ((((x * 11 + y * 7) & 31) === 0) && c === 4) c = 5;
        px(x, y, c);
      }
    }

    // Signature pressed finger dimples glistening with olive oil pools!
    const dimples = [
      [18, 28], [32, 26], [46, 28],
      [24, 34], [39, 34], [51, 35],
      [16, 38], [32, 39], [44, 39],
    ];
    dimples.forEach(([dx, dy], idx) => {
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const d = (ox * ox) / 9 + (oy * oy) / 4;
          if (d <= 1.0) {
            let c = oy < 0 ? 2 : 3;
            if (d < 0.48) c = 8;
            px(dx + ox, dy + oy, c);
          }
        }
      }
      if (idx % 4 === oilShine) px(dx - 1, dy, 11);
    });

    // Flaky white sea salt crystals scattered sparingly
    const salts = [[26, 25], [42, 25], [29, 31], [48, 32], [22, 38], [37, 37]];
    for (const [sx, sy] of salts) px(sx, sy, 11);

    // Aromatic green rosemary sprigs nestled across golden surface
    drawRosemary(22, 30, -0.35);
    drawRosemary(44, 32, 0.42);
    drawRosemary(34, 37, -0.15);

    // Thin warm white steam wisps curling gently upward
    for (let i = 0; i < 2; i++) {
      const sx0 = 24 + i * 20;
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.48 + j / 16) % 1;
        const y = 18 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.52) * 1.9);
        if (y < 7) continue;
        fpx(x, y, j > 7 ? 12 : 11);
      }
    }

    flush();
    return canvas;
  };
})();
return focaccia_bread_16bit;
},
function(){
const kouign_amann_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [42, 18, 12],      // 1 outline
    [98, 38, 16],      // 2 deep caramelized amber
    [154, 68, 24],     // 3 rich caramel mid
    [206, 114, 38],    // 4 crisp golden fold
    [238, 162, 68],    // 5 flaky amber crest
    [255, 214, 122],   // 6 sugar-glass glint
    [255, 252, 232],   // 7 crisp diagonal shine white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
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
    const sheenDiag = -34 + ((t / N) * 68);
    grid.fill(0);

    const cx = 34, cy = 34, rx = 25, ry = 19;

    // 1) Deep caramelized round base wall (3/4 view thickness)
    for (let y = cy + 3; y <= cy + 20; y++) {
      const v = (y - (cy + 3)) / 17;
      const w = Math.round(rx * (1 - v * 0.14));
      for (let dx = -w; dx <= w; dx++) {
        const u = dx / Math.max(1, w);
        const pleat = Math.sin(u * 11) * 0.5;
        let c = pleat > 0.15 ? 3 : 2;
        if (v > 0.72 || u > 0.65) c = 2;
        else if (u < -0.55 && pleat > 0.1) c = 4;
        px(cx + dx, y, c);
      }
    }

    // 2) Top laminated petal-fold rosette surface gleaming with caramelized sugar!
    for (let dy = -ry - 2; dy <= ry + 2; dy++) {
      for (let dx = -rx - 2; dx <= rx + 2; dx++) {
        const ang = Math.atan2(dy / ry, dx / rx);
        const petalBump = 0.06 * Math.sin(ang * 8 + 0.5);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0 + petalBump) continue;

        // Swirled folded spiral pastry ridges radiating like overlapping petals
        const spiral = Math.sin(d * 18 - ang * 4) + 0.45 * Math.sin(d * 34 + ang * 8);
        const rimDark = d > 0.88 ? -0.45 : 0;
        const light = -dx / rx * 0.25 - dy / ry * 0.35 + spiral * 0.48 + rimDark;
        let c = 3;
        if (light > 0.72) c = 6;
        else if (light > 0.32) c = 5;
        else if (light > -0.05) c = 4;
        else if (light < -0.42) c = 2;

        // Crisp dark flaky center pocket
        if (d < 0.16 && spiral < 0.2) c = 2;

        // Travelling crisp diagonal sugar-glass sheen slicing across top!
        const diagDist = Math.abs((dx + dy) - sheenDiag);
        if (diagDist < 2.1 && d < 0.92 && light > -0.25) c = 7;
        else if (diagDist < 3.6 && d < 0.92 && c >= 4) c = 6;

        px(cx + dx, cy + dy - 1, c);
      }
    }

    // Static crisp amber specular accent on upper-left rim petals
    px(cx - 12, cy - 11, 7);
    px(cx - 11, cy - 11, 6);
    px(cx - 13, cy - 10, 6);

    flush();
    return canvas;
  };
})();
return kouign_amann_16bit;
},
function(){
const kugelhopf_cake_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [42, 20, 14],      // 1 outline
    [98, 44, 18],      // 2 deep fluted crease brown
    [154, 78, 30],     // 3 rich baked golden-brown
    [206, 122, 50],    // 4 warm crust amber
    [238, 174, 86],    // 5 baked ridge highlight
    [255, 255, 255],   // 6 snowy powdered sugar white
    [224, 228, 240],   // 7 powdered sugar soft shade
    [186, 118, 56],    // 8 almond toasted tan
    [128, 66, 26],     // 9 almond deep shade
    [255, 246, 204],   // 10 warm light glow glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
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
    const glow = Math.sin(ph) * 0.5 + 0.5;
    grid.fill(0);

    const cx = 34;

    // 1) Tall crown-shaped deeply fluted Kugelhopf cake body (NO plate!)
    for (let y = 14; y <= 57; y++) {
      const v = (y - 14) / 43; // 0 top crown -> 1 wide bottom skirt
      // Taper gently wider at base, rounded crown top
      const baseW = v < 0.16 ? 11 + Math.round(v * 35) : Math.round(16 + (v - 0.16) * 11);
      const bottomCurve = y > 53 ? Math.round((y - 53) * 1.4) : 0;
      const hw = Math.max(4, baseW - bottomCurve);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw); // -1 .. 1
        // Diagonal twisted bundt swirl ribs!
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const rib = Math.sin(ang * 7.5 + v * 2.2);
        const shade = rib * 0.65 - u * 0.35;
        let c = 3;
        if (shade > 0.52) c = 5;
        else if (shade > 0.15) c = 4;
        else if (shade < -0.35) c = 2;
        if (y > 53 && c > 2) c = 2;

        // Generous white powdered sugar dusted over upper crown & dripping down ribs
        const sugarEdge = 0.28 + 0.14 * rib + 0.06 * Math.sin(dx * 1.5);
        if (v < sugarEdge) {
          c = (rib < -0.15 || u > 0.55) ? 7 : 6;
          if (v < sugarEdge - 0.08 && glow > 0.6 && dx < 6 && dx > -12) {
            c = 10;
          }
        } else if (v < sugarEdge + 0.09 && (((dx * 5 + y * 7) & 3) === 0)) {
          // Soft sugar dusting speckles fading below crown
          c = rib > 0 ? 6 : 7;
        }

        // Top rounded recessed crown center hole illusion
        if (y >= 14 && y <= 18 && Math.abs(dx) <= 4) {
          c = y === 14 ? 7 : 2;
        }

        px(cx + dx, y, c);
      }
    }

    // 2) Neatly lined toasted almonds embedded along crown ridges
    const almonds = [
      [cx - 10, 21], [cx - 4, 23], [cx + 3, 23], [cx + 10, 21],
    ];
    for (const [ax, ay] of almonds) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) {
            px(ax + dx, ay + dy, dy > 0 || dx > 1 ? 9 : 8);
          }
        }
      }
      px(ax - 1, ay - 1, 5);
    }

    // 3) Soft warm pale-white sparkling gleam drifting across powdered sugar top
    if (glow > 0.4) {
      const gx = cx - 9 + Math.round((t / N) * 18);
      px(gx, 16, 6); px(gx + 1, 16, 10);
      if (glow > 0.72) {
        px(gx, 14, 10); px(gx, 15, 6); px(gx, 17, 6);
        px(gx - 1, 16, 6);
      }
    }

    flush();
    return canvas;
  };
})();
return kugelhopf_cake_16bit;
},
function(){
const tarte_tatin_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [42, 18, 12],      // 1 outline
    [108, 42, 16],     // 2 deep caramel mahogany
    [164, 74, 24],     // 3 caramelized apple shade
    [214, 118, 36],    // 4 amber apple main
    [244, 168, 62],    // 5 golden apple light
    [255, 224, 124],   // 6 caramel glaze glint
    [194, 142, 72],    // 7 puff pastry crust shade
    [234, 192, 114],   // 8 puff pastry golden bottom
    [255, 255, 255],   // 9 pure shine / white steam
    [226, 236, 246],   // 10 steam cool edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      const o = i * 4;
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
    const sheenPos = -18 + ((t / N) * 58);
    grid.fill(0);
    fx.fill(0);

    // 1) Thin crisp golden puff pastry bottom crust (NO plate!)
    // Wedge from front-left tip (9, 44) widening toward back-right (57, 36..49)
    for (let x = 9; x <= 57; x++) {
      const f = (x - 9) / 48;
      const yBase = Math.round(44 + f * 9 - (f > 0.78 ? (f - 0.78) * 14 : 0));
      for (let k = 0; k <= 6; k++) {
        let c = 8;
        if (k === 0) c = 2; // caramel seep edge
        else if (k >= 5) c = 7;
        else if (k === 3 && (x & 3) === 0) c = 7;
        px(x, yBase + k, c);
      }
    }

    // 2) Thick stacked caramelized amber apple domes packed snugly over crust!
    const apples = [
      { cx: 48, cy: 36, rx: 10, ry: 9 },
      { cx: 36, cy: 32, rx: 11, ry: 10 },
      { cx: 23, cy: 36, rx: 10, ry: 9 },
      { cx: 44, cy: 42, rx: 10, ry: 8 },
      { cx: 31, cy: 41, rx: 11, ry: 8 },
      { cx: 18, cy: 42, rx: 8, ry: 6 },
    ];
    for (const a of apples) {
      ellipse(a.cx, a.cy, a.rx, a.ry, (x, y, dx, dy, d) => {
        let c = 4;
        if (dy > a.ry * 0.42 || d > 0.85) c = 2;
        else if (dx > a.rx * 0.38 || dy > 1) c = 3;
        else if (dx < -1 && dy < -1) c = 5;
        // Travelling silky white specular shine across caramelized apples
        const diag = (x - 10) + (y - 24) * 0.9;
        const dist = Math.abs(diag - sheenPos);
        if (dist < 1.8 && d < 0.72 && dy < 1) c = 9;
        else if (dist < 3.4 && d < 0.82 && c >= 4) c = 6;
        px(x, y, c);
      });
      // Glossy caramel highlight bead on each plump apple curve
      px(a.cx - 4, a.cy - 4, 6);
      px(a.cx - 3, a.cy - 4, 6);
    }

    // 3) Subtle crisp bottom puff pastry lip rim overlapping lower apple bottom
    for (let x = 9; x <= 57; x++) {
      const f = (x - 9) / 48;
      const yBase = Math.round(45 + f * 9 - (f > 0.78 ? (f - 0.78) * 14 : 0));
      for (let k = 0; k <= 4; k++) {
        px(x, yBase + k, k === 0 ? 3 : k === 4 ? 7 : 8);
      }
    }

    // 4) Delicate faint warm white steam curl rising off caramelized apples
    for (let i = 0; i < 2; i++) {
      const sx0 = 26 + i * 16;
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.52 + j / 18) % 1;
        const y = 21 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 1.8);
        if (y < 7) continue;
        fpx(x, y, j > 7 ? 10 : 9);
      }
    }

    flush();
    return canvas;
  };
})();
return tarte_tatin_16bit;
}
]);
