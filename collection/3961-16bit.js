window.pixelBatch("3961-16bit",[
function(){
const empanada_pie_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [46, 22, 16],      // 1 warm dark brown outline
    [136, 62, 22],     // 2 deep baked fold / bottom
    [186, 98, 34],     // 3 golden brown shade
    [224, 142, 56],    // 4 baked amber main
    [244, 186, 92],    // 5 warm golden light
    [255, 224, 152],   // 6 egg-wash highlight
    [255, 248, 220],   // 7 crisp specular glint
    [228, 236, 246],   // 8 steam cool edge
    [255, 255, 255],   // 9 steam pure white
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

  function drawEmpanada(cx, cy, rx, ry, rot, brightShift) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let dy = -ry - 6; dy <= ry + 6; dy++) {
      for (let dx = -rx - 6; dx <= rx + 6; dx++) {
        // Local coordinates of half-moon dome (flat/slightly curved seam at v = +0.15)
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = lx / rx;
        const bottomCurve = 0.25 - 0.14 * u * u;
        const r = Math.hypot(u, ly / ry);
        // Rope-crimped outer edge along top arc
        const ang = Math.atan2(ly / ry, u);
        const isTopArc = ly <= bottomCurve * ry;
        const crimpWave = isTopArc ? 0.08 * Math.sin(ang * 14) : 0;
        const limit = 1.0 + crimpWave;
        if (!isTopArc && ly > bottomCurve * ry + 3.2) continue;
        if (r > limit + 0.02) continue;

        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (r > 0.78 && ly <= bottomCurve * ry + 0.5) {
          // Rope-braided folded edge (alternating plump golden twists & dark creases)
          const twist = Math.sin(ang * 14 + r * 9);
          let c = twist > 0.35 ? 5 : twist > -0.25 ? 4 : twist > -0.65 ? 3 : 2;
          if (r > limit - 0.05) c = twist > 0 ? 3 : 2;
          if (ly < -ry * 0.5 && twist > 0.45) c = 6;
          px(x, y, c);
        } else if (!isTopArc && ly > bottomCurve * ry - 0.6) {
          // Warm underside curved shadow lip
          px(x, y, ly > bottomCurve * ry + 1.6 ? 2 : 3);
        } else {
          // Smooth glossy domed pastry belly
          const light = -u * 0.42 - (ly / ry) * 0.62 - r * 0.22 + brightShift;
          let c = 4;
          if (light > 0.58) c = 6;
          else if (light > 0.22) c = 5;
          else if (light < -0.28) c = 2;
          else if (light < 0.0) c = 3;
          // Subtle flaky pastry baking speckles
          if (((x * 7 + y * 13) & 31) === 0 && c >= 4) c = 3;
          px(x, y, c);
        }
      }
    }
    // Crisp specular shine crescent on upper-left dome
    const sx = Math.round(cx - rx * 0.25), sy = Math.round(cy - ry * 0.32);
    px(sx, sy, 7); px(sx + 1, sy, 7); px(sx + 2, sy, 6);
    px(sx - 1, sy + 1, 7); px(sx, sy + 1, 6);
    px(sx - 2, sy + 2, 6);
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

    // Back-left empanada tucked behind
    drawEmpanada(25, 36, 17, 15, -0.32, -0.05);
    // Crisp dark separator along overlap shadow
    // Front-right hero empanada overlapping
    drawEmpanada(41, 47, 19, 16, 0.22, 0.06);

    // Travelling glossy sheen blink across egg-washed crust
    const glint = Math.sin(ph) > 0.45;
    if (glint) {
      px(36, 40, 7); px(37, 40, 7); px(38, 41, 7);
      px(21, 30, 7);
    }

    // Two gentle thin white steam wisps curling upward
    const steamCfg = [
      { bx: 24, by: 20, off: 0, h: 11 },
      { bx: 44, by: 28, off: 2.2, h: 12 },
    ];
    for (const s of steamCfg) {
      for (let i = 0; i < s.h; i++) {
        const prog = ((t / N) + s.off * 0.17 + i / 20) % 1;
        const y = Math.round(s.by - i);
        const x = Math.round(s.bx + Math.sin(prog * Math.PI * 2 + i * 0.55) * 1.8);
        if (y < 7) continue;
        if (i < s.h - 2) {
          fpx(x, y, i > s.h - 5 ? 8 : 9);
          if (i % 3 === 1) fpx(x + 1, y, 8);
        } else if ((t + i) % 3 === 0) {
          fpx(x, y, 8);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return empanada_pie_16bit;
},
function(){
const eggs_benedict_16bit = (() => {
  const S = 68, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [44, 22, 18],      // 1 outline
    [138, 72, 28],     // 2 muffin crust deep
    [194, 122, 56],    // 3 muffin golden brown
    [232, 182, 114],   // 4 muffin crumb pale
    [184, 72, 86],     // 5 ham deep shade
    [232, 124, 134],   // 6 ham rosy pink
    [252, 182, 182],   // 7 ham highlight / fat rim
    [214, 222, 236],   // 8 poached egg shade
    [255, 255, 255],   // 9 egg pure white / shine
    [198, 124, 18],    // 10 hollandaise deep amber
    [244, 178, 36],    // 11 hollandaise rich gold
    [255, 222, 88],    // 12 hollandaise bright yellow
    [255, 246, 174],   // 13 sauce glossy glint
    [34, 116, 48],     // 14 herb deep green
    [82, 184, 68],     // 15 herb bright green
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
    const jiggleX = Math.round(Math.sin(ph) * 0.9);
    const jiggleY = Math.round(Math.sin(ph * 2) * 0.65);
    const shinePos = Math.round(-12 + ((t / N) * 26));

    grid.fill(0);
    const cx = 34;

    // 1) English muffin bottom half
    for (let y = 42; y <= 55; y++) {
      const rx = 24 - (y > 52 ? (y - 52) : 0);
      for (let dx = -rx; dx <= rx; dx++) {
        const curve = Math.round((dx * dx) / 150);
        const py = y - Math.min(3, curve);
        let c = 3;
        if (py >= 52 || dx > 16) c = 2;
        else if (dx < -14 && py < 48) c = 4;
        if (((dx * 5 + py * 11) & 15) === 0 && py > 44 && py < 53) c = 2;
        if (((dx * 3 + py * 7) & 31) === 0 && py > 44 && py < 51) c = 4;
        px(cx + dx, py, c);
      }
    }
    ellipse(cx, 42, 24, 8, (x, y, dx, dy, d) => {
      px(x, y, d > 0.85 ? 2 : dy < -2 ? 4 : 3);
    });

    // 2) Folded rosy-pink ham slice draping past edges
    ellipse(cx, 38, 25, 8, (x, y, dx, dy, d) => {
      let c = 6;
      if (dy > 3 || d > 0.88 && dy > 0) c = 5;
      else if (dx < -8 && dy < 0) c = 7;
      px(x, y, c);
    });
    for (let dx = -16; dx <= 14; dx++) {
      const drop = Math.round(2.5 + Math.sin((dx + 16) * 0.25) * 1.4);
      for (let k = 0; k < drop; k++) {
        px(cx + dx, 42 + k, k === drop - 1 ? 5 : dx < -4 ? 7 : 6);
      }
    }

    // 3) Plump white poached egg clearly visible beneath the golden sauce cap!
    const ex = cx + jiggleX, ey = 28 + jiggleY;
    ellipse(ex, ey + 3, 20, 11, (x, y, dx, dy, d) => {
      let c = 9;
      if (dy > 5 || d > 0.86 && dy > 1) c = 8;
      if (dx > 13 && dy > 0) c = 8;
      px(x, y, c);
    });

    // 4) Rich glossy golden hollandaise sauce blanketing upper dome with soft organic drips
    ellipse(ex, ey - 3, 17, 8, (x, y, dx, dy, d) => {
      let c = 11;
      if (dy > 4 || dx > 11 || d > 0.86 && dy > 0) c = 10;
      else if (dx < -2 && dy < 1) c = 12;
      if (Math.abs(dx - shinePos) <= 2 && dy >= -6 && dy <= -2) c = 13;
      px(x, y, c);
    });
    // Soft wavy sauce rim & only 3 short natural organic drips so white egg shines through!
    for (let dx = -15; dx <= 15; dx++) {
      const wave = Math.sin(dx * 0.34) * 2.2;
      const dripExtra = Math.abs(dx - 3) < 2.6 ? 5 : Math.abs(dx + 9) < 2.1 ? 3 : 0;
      const len = Math.max(0, Math.round(2.2 + wave + dripExtra));
      for (let k = 0; k < len; k++) {
        let c = 11;
        if (k === len - 1 || dx > 10) c = 10;
        else if (k === len - 2 && dripExtra > 3) c = 12;
        if (k === 0 && dx < -3) c = 12;
        px(ex + dx, ey + 2 + k, c);
      }
    }
    // Glossy white specular dot on sauce crown
    px(ex - 7, ey - 7, 9); px(ex - 6, ey - 7, 9); px(ex - 5, ey - 7, 13);
    px(ex - 9, ey - 6, 9); px(ex - 8, ey - 6, 13);

    // 5) Vibrant green chopped chives & pepper flecks
    const herbs = [
      [-5, -5], [-4, -4], [0, -7], [1, -6], [5, -5], [6, -4],
      [-2, -2], [3, -1], [8, -2], [-9, -2], [2, 1],
    ];
    herbs.forEach(([hx, hy], idx) => {
      px(ex + hx, ey + hy, idx % 2 === 0 ? 15 : 14);
    });
    px(ex - 3, ey - 5, 1);
    px(ex + 4, ey - 3, 1);

    flush();
    return canvas;
  };
})();
return eggs_benedict_16bit;
},
function(){
const acai_bowl_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 20, 44],      // 1 deep plum outline
    [255, 255, 255],   // 2 white bowl / glint
    [224, 228, 240],   // 3 bowl soft shade
    [176, 186, 208],   // 4 bowl deep shade / foot
    [68, 26, 98],      // 5 acai deep violet
    [112, 46, 146],    // 6 acai rich purple
    [156, 82, 186],    // 7 acai highlight
    [250, 232, 178],   // 8 banana cream
    [214, 178, 108],   // 9 banana rim/seeds
    [198, 28, 52],     // 10 strawberry deep red
    [244, 68, 84],     // 11 strawberry vivid red
    [255, 198, 202],   // 12 strawberry inner flesh
    [36, 52, 128],     // 13 blueberry dark
    [76, 112, 206],    // 14 blueberry glossy blue
    [172, 112, 34],    // 15 granola amber shade
    [232, 176, 68],    // 16 granola golden crunch
    [218, 238, 255],   // 17 cool mist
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

  function drawBanana(bx, by) {
    ellipse(bx, by, 5, 4, (x, y, dx, dy, d) => {
      px(x, y, d > 0.72 ? 9 : 8);
    });
    px(bx - 1, by, 9); px(bx + 1, by, 9); px(bx, by + 1, 9);
  }

  function drawStrawberry(sx, sy) {
    for (let dy = -4; dy <= 4; dy++) {
      const w = 4 - Math.floor(Math.abs(dy) * 0.7);
      for (let dx = -w; dx <= w; dx++) {
        let c = 11;
        if (dy > 2 || dx > w - 1) c = 10;
        else if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) c = 12;
        px(sx + dx, sy + dy, c);
      }
    }
    px(sx - 2, sy - 2, 2);
    px(sx + 2, sy - 1, 9);
  }

  function drawBlueberry(bx, by, spark) {
    ellipse(bx, by, 3, 3, (x, y, dx, dy, d) => {
      px(x, y, dy > 1 || dx > 1 ? 13 : d < 0.55 ? 14 : 13);
    });
    px(bx - 1, by - 1, spark ? 2 : 14);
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

    const cx = 34;

    // 1) White ceramic round bowl foot ring & rounded belly
    ellipse(cx, 54, 13, 4, (x, y, dx, dy) => px(x, y, dy > 1 ? 4 : 3));
    for (let y = 33; y <= 55; y++) {
      const k = (y - 33) / 22;
      const rx = Math.round(25 * Math.sqrt(Math.max(0.18, 1 - k * k * 0.85)));
      for (let dx = -rx; dx <= rx; dx++) {
        const u = dx / Math.max(1, rx);
        let c = 2;
        if (u > 0.35 || k > 0.72) c = 3;
        if (u > 0.68 || k > 0.86) c = 4;
        if (u < -0.5 && k < 0.65) c = 2;
        px(cx + dx, y, c);
      }
    }

    // 2) Wide white bowl top rim ellipse
    ellipse(cx, 33, 25, 13, (x, y, dx, dy, d) => {
      px(x, y, d > 0.88 && dy > 0 ? 3 : 2);
    });

    // 3) Deep purple acai smoothie pool inside bowl
    ellipse(cx, 33, 21, 10, (x, y, dx, dy, d) => {
      let c = 6;
      if (d > 0.82 && dy < 0) c = 5;
      else if (d < 0.45 && dy > 1) c = 7;
      else if (dx < -4 && dy < 0) c = 7;
      px(x, y, c);
    });

    // 4) Golden toasted granola clusters (left row)
    for (const [gx, gy] of [[20, 30], [24, 27], [19, 34], [22, 37], [26, 33]]) {
      ellipse(gx, gy, 3, 2, (x, y, dx, dy) => {
        px(x, y, dy > 0 || dx > 1 ? 15 : 16);
      });
      px(gx - 1, gy - 1, 8);
    }

    // 5) Creamy banana slices (right arc)
    drawBanana(45, 29);
    drawBanana(48, 34);
    drawBanana(43, 38);

    // 6) Vivid sliced red strawberries (bottom center arc)
    drawStrawberry(31, 37);
    drawStrawberry(37, 38);
    drawStrawberry(33, 31);

    // 7) Glossy blueberries tucked cleanly between toppings
    const sp = Math.floor(t / 12) % 3;
    drawBlueberry(27, 29, sp === 0);
    drawBlueberry(39, 27, sp === 1);
    drawBlueberry(28, 35, sp === 2);
    drawBlueberry(40, 33, sp === 0);

    // Bowl rim glossy left highlight
    px(13, 37, 2); px(14, 38, 2); px(14, 39, 2);

    // Crisp twinkling sparkle glints on fruit
    if (t % 16 < 6) {
      const pts = [[31, 33], [45, 26], [24, 26]];
      const [sx, sy] = pts[Math.floor(t / 16) % 3];
      fpx(sx, sy, 2); fpx(sx - 1, sy, 17); fpx(sx + 1, sy, 17);
      fpx(sx, sy - 1, 17); fpx(sx, sy + 1, 17);
    }

    // Gentle cool mist wisps drifting up off chilled acai bowl
    for (let i = 0; i < 2; i++) {
      const u = ((t / N) + i * 0.5) % 1;
      const my = Math.round(23 - u * 11);
      const mx = Math.round(26 + i * 16 + Math.sin(ph + i * 2.5) * 2.5);
      fpx(mx, my, 17);
      fpx(mx + 1, my, 2);
      if (u < 0.7) fpx(mx - 1, my + 1, 17);
    }

    flush();
    return canvas;
  };
})();
return acai_bowl_16bit;
},
function(){
const poke_bowl_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 24, 36],      // 1 outline
    [255, 255, 255],   // 2 white bowl / rice / glint
    [224, 230, 240],   // 3 bowl shade
    [172, 184, 204],   // 4 bowl deep shade
    [244, 128, 62],    // 5 salmon orange
    [255, 178, 126],   // 6 salmon marbling / light
    [194, 72, 34],     // 7 salmon deep shade
    [164, 26, 46],     // 8 tuna deep ruby
    [226, 52, 68],     // 9 tuna vivid red
    [255, 124, 128],   // 10 tuna highlight
    [94, 166, 58],     // 11 avocado shade
    [162, 222, 86],    // 12 avocado creamy green
    [62, 128, 42],     // 13 edamame / peel deep
    [248, 234, 186],   // 14 sesame seed cream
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

  function drawCube(x0, y0, cTop, cFront, cSide, cLine, sheenX) {
    // Crisp 3D diced poke cube (8x7 px footprint)
    for (let y = y0; y < y0 + 5; y++) {
      for (let x = x0; x < x0 + 7; x++) {
        let c = cTop;
        if (cLine && (x + y) % 3 === 0) c = cLine;
        if (Math.abs(x - sheenX) <= 1 && y < y0 + 3) c = 2;
        px(x, y, c);
      }
    }
    for (let y = y0 + 5; y < y0 + 8; y++) {
      for (let x = x0; x < x0 + 7; x++) {
        px(x, y, x >= x0 + 5 ? cSide : cFront);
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
    const sheenX = 12 + Math.round((t / N) * 44);
    grid.fill(0);

    const cx = 34;

    // 1) Wide shallow white ceramic bowl
    ellipse(cx, 53, 15, 4, (x, y, dx, dy) => px(x, y, dy > 1 ? 4 : 3));
    for (let y = 34; y <= 54; y++) {
      const k = (y - 34) / 20;
      const rx = Math.round(26 * Math.sqrt(Math.max(0.24, 1 - k * k * 0.8)));
      for (let dx = -rx; dx <= rx; dx++) {
        const u = dx / Math.max(1, rx);
        let c = 2;
        if (u > 0.35 || k > 0.72) c = 3;
        if (u > 0.68 || k > 0.86) c = 4;
        px(cx + dx, y, c);
      }
    }
    // Bowl white rim
    ellipse(cx, 33, 26, 12, (x, y, dx, dy, d) => {
      px(x, y, d > 0.9 && dy > 0 ? 3 : 2);
    });

    // 2) Fluffy white sushi rice bed peeking around edges
    ellipse(cx, 32, 22, 9, (x, y, dx, dy) => {
      px(x, y, ((x * 3 + y * 5) & 7) === 0 ? 3 : 2);
    });

    // 3) Diced avocado cubes (right-back & front-right)
    drawCube(38, 22, 12, 11, 13, 0, -99);
    drawCube(45, 27, 12, 11, 13, 0, -99);
    drawCube(41, 31, 12, 11, 13, 0, -99);

    // 4) Orange marinated salmon cubes with white fat marbling
    drawCube(17, 25, 5, 7, 7, 6, sheenX);
    drawCube(24, 21, 5, 7, 7, 6, sheenX);
    drawCube(16, 31, 5, 7, 7, 6, sheenX);
    drawCube(23, 29, 5, 7, 7, 6, sheenX);

    // 5) Deep ruby-red tuna cubes
    drawCube(31, 20, 9, 8, 8, 10, sheenX);
    drawCube(30, 27, 9, 8, 8, 10, sheenX);
    drawCube(26, 34, 9, 8, 8, 10, sheenX);
    drawCube(34, 34, 9, 8, 8, 10, sheenX);

    // 6) Plump bright green edamame beans nestled along front edge
    for (const [ex, ey] of [[20, 38], [24, 39], [39, 39], [44, 38], [48, 34]]) {
      ellipse(ex, ey, 3, 2, (x, y, dx, dy) => {
        px(x, y, dy > 0 ? 13 : dx < 0 ? 12 : 11);
      });
    }

    // 7) Toasted white sesame seeds dotted across fish & avocado
    const seeds = [
      [20, 27], [27, 23], [34, 22], [33, 29], [25, 31],
      [41, 24], [47, 29], [29, 36], [37, 36], [19, 33],
    ];
    for (const [sx, sy] of seeds) px(sx, sy, 14);

    // Crisp rim redraw over bottom bowl edge so toppings sit snugly INSIDE
    for (let dx = -25; dx <= 25; dx++) {
      const y = 33 + Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (26 * 26))) * 12);
      px(cx + dx, y, 2);
      px(cx + dx, y + 1, 3);
    }

    // Soft glossy traveling glint on top of salmon/tuna
    if (sheenX >= 18 && sheenX <= 40) {
      px(sheenX, 24, 2);
      px(sheenX + 1, 25, 2);
    }

    flush();
    return canvas;
  };
})();
return poke_bowl_16bit;
},
function(){
const banh_mi_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [42, 22, 16],      // 1 outline
    [136, 68, 24],     // 2 crust deep brown
    [194, 114, 44],    // 3 crust golden amber
    [234, 174, 88],    // 4 crust light crisp
    [255, 224, 148],   // 5 crust highlight / glint
    [118, 42, 22],     // 6 roast pork deep
    [176, 76, 42],     // 7 roast pork glazed
    [244, 122, 42],    // 8 pickled carrot orange
    [248, 244, 232],   // 9 pickled daikon white
    [42, 118, 38],     // 10 cilantro/cucumber deep
    [82, 176, 56],     // 11 herb bright green
    [146, 222, 92],    // 12 cucumber pale highlight
    [255, 252, 232],   // 13 glossy shine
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
    const sway = Math.round(Math.sin((t / N) * Math.PI * 2) * 1.1);
    const shineU = -22 + ((t / N) * 44);
    grid.fill(0);

    // Diagonal baguette axis centered at (34, 35), angle -0.58 rad (~ -33 deg)
    const cx = 34, cy = 35, ang = -0.58;
    const cs = Math.cos(ang), sn = Math.sin(ang);

    function rotPx(u, v, c) {
      const x = Math.round(cx + u * cs - v * sn);
      const y = Math.round(cy + u * sn + v * cs);
      px(x, y, c);
    }

    // 1) Lower baguette half
    for (let u = -28; u <= 28; u++) {
      const hw = Math.round(11 * Math.sqrt(Math.max(0.08, 1 - (u * u) / (29 * 29))));
      for (let v = 0; v <= hw; v++) {
        let c = 3;
        if (v > hw - 3) c = 2;
        else if (v < 3) c = 4;
        rotPx(u, v + 3, c);
      }
    }

    // 2) Savory fillings overflowing along the slit seam (v = -4 .. +4)
    // Glazed roast pork slices
    for (let u = -20; u <= 19; u++) {
      if (Math.abs(u) % 6 === 5) continue;
      for (let v = -2; v <= 5; v++) {
        rotPx(u, v, v > 2 || u > 12 ? 6 : 7);
      }
    }
    // Crisp overlapping green cucumber rounds
    for (const cu of [-15, -4, 7, 16]) {
      for (let du = -5; du <= 5; du++) {
        for (let dv = -4; dv <= 3; dv++) {
          if (du * du + dv * dv <= 20) {
            rotPx(cu + du, dv - 2, dv < -2 || Math.abs(du) > 3 ? 10 : 12);
          }
        }
      }
    }
    // Vibrant orange carrot & white daikon julienne pickles (kouhaku namasu)
    for (let u = -18; u <= 18; u += 3) {
      const wave = Math.round(Math.sin(u * 0.7) * 1.5);
      for (let k = -4; k <= 3; k++) {
        rotPx(u + (k > 0 ? 1 : 0), k + wave - 1, u % 2 === 0 ? 8 : 9);
      }
    }

    // 3) Upper baguette crusty half tilted slightly back showing score slashes
    for (let u = -28; u <= 28; u++) {
      const hw = Math.round(11 * Math.sqrt(Math.max(0.08, 1 - (u * u) / (29 * 29))));
      for (let v = -hw; v <= -2; v++) {
        let c = 4;
        if (v < -hw + 2) c = 5;
        else if (v > -4) c = 3;
        if (Math.abs(u - shineU) <= 2.2 && v < -4 && v > -hw + 1) c = 13;
        // Diagonal baguette score slash marks
        const slash1 = Math.abs((u + 13) + v * 1.1) < 1.1;
        const slash2 = Math.abs((u - 1) + v * 1.1) < 1.1;
        const slash3 = Math.abs((u - 14) + v * 1.1) < 1.1;
        if ((slash1 || slash2 || slash3) && v > -hw + 2 && v < -3) c = 2;
        if ((slash1 || slash2 || slash3) && v === -hw + 3) c = 3;
        rotPx(u, v - 2, c);
      }
    }

    // 4) Leafy green cilantro sprigs poking out playfully and swaying!
    const sprigs = [
      { u: -17, v: -6 },
      { u: -6, v: -7 },
      { u: 5, v: -6 },
      { u: 15, v: -6 },
    ];
    for (const sp of sprigs) {
      for (let dy = -3; dy <= 1; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 3) {
            const x = Math.round(cx + (sp.u + dx) * cs - (sp.v + dy) * sn) + sway;
            const y = Math.round(cy + (sp.u + dx) * sn + (sp.v + dy) * cs);
            px(x, y, dy < 0 ? 11 : 10);
          }
        }
      }
      // Highlight tip leaf pixel
      const lx = Math.round(cx + (sp.u - 1) * cs - (sp.v - 2) * sn) + sway;
      const ly = Math.round(cy + (sp.u - 1) * sn + (sp.v - 2) * cs);
      px(lx, ly, 12);
    }

    // Extra glossy glint spot
    rotPx(-10, -7, 13);
    rotPx(-9, -7, 13);

    flush();
    return canvas;
  };
})();
return banh_mi_16bit;
},
function(){
const falafel_pita_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [42, 24, 18],      // 1 outline
    [248, 236, 206],   // 2 pita pale cream
    [224, 198, 152],   // 3 pita mid shade
    [176, 132, 82],    // 4 pita toasted spot / bevel
    [118, 66, 28],     // 5 falafel deep brown
    [168, 102, 42],    // 6 falafel crispy golden
    [214, 152, 74],    // 7 falafel highlight
    [186, 28, 38],     // 8 tomato deep
    [242, 66, 68],     // 9 tomato vivid red
    [46, 128, 38],     // 10 lettuce deep green
    [104, 196, 62],    // 11 lettuce crisp green
    [174, 236, 114],   // 12 lettuce highlight
    [255, 255, 255],   // 13 white sauce / glint / steam
    [226, 232, 242],   // 14 sauce shade / steam edge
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

  function drawFalafel(cx, cy, r) {
    ellipse(cx, cy, r, r, (x, y, dx, dy, d) => {
      let c = 6;
      if (dy > 2 || dx > 2 || d > 0.85 && dy > 0) c = 5;
      else if (dx < -1 && dy < -1) c = 7;
      // Crispy golden sesame/herb speckles
      if (((x * 7 + y * 5) & 7) === 0 && c === 6) c = 5;
      if (((x * 3 + y * 9) & 15) === 0) c = 10;
      px(x, y, c);
    });
    px(cx - 2, cy - 2, 7);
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

    const cx = 34;

    // 1) Back pita pocket rim
    ellipse(cx, 31, 24, 10, (x, y, dx, dy) => {
      px(x, y, dy < -4 ? 3 : 4);
    });

    // 2) Ruffled crisp green lettuce leaves emerging from pocket
    for (const [lx, ly, r] of [[18, 25, 6], [26, 21, 7], [41, 22, 7], [49, 27, 6]]) {
      ellipse(lx, ly, r, r - 1, (x, y, dx, dy, d) => {
        px(x, y, dy > 2 || d > 0.85 ? 10 : dy < -2 ? 12 : 11);
      });
    }

    // 3) Juicy red tomato wedges poking up behind falafel
    ellipse(23, 27, 7, 5, (x, y, dx, dy) => {
      px(x, y, dy > 2 ? 8 : 9);
    });
    ellipse(44, 28, 7, 5, (x, y, dx, dy) => {
      px(x, y, dy > 2 ? 8 : 9);
    });
    px(21, 25, 13); px(42, 26, 13);

    // 4) Three crispy golden-brown round falafel balls prominently tucked in front
    drawFalafel(25, 31, 6);
    drawFalafel(42, 31, 6);
    drawFalafel(34, 26, 7);

    // 5) Creamy white tahini sauce drizzled smoothly over the falafel
    const shimmer = Math.sin(ph) > 0.35;
    for (let dx = -12; dx <= 12; dx++) {
      const sy = Math.round(29 + Math.sin(dx * 0.65) * 3.5);
      px(cx + dx, sy, shimmer && Math.abs(dx) < 5 ? 13 : 13);
      px(cx + dx, sy + 1, 14);
      px(cx + dx, sy - 1, dx < 0 ? 13 : 14);
    }
    if (shimmer) {
      px(31, 26, 13); px(32, 26, 13); px(38, 29, 13);
    }

    // 6) Front rounded creamy toasted pita pocket belly covering lower half
    for (let y = 32; y <= 58; y++) {
      const k = (y - 32) / 26;
      const rx = Math.round(25 * Math.sqrt(Math.max(0.05, 1 - k * k * 0.96)));
      for (let dx = -rx; dx <= rx; dx++) {
        const u = dx / Math.max(1, rx);
        let c = 2;
        if (u > 0.38 || k > 0.72) c = 3;
        if (u > 0.72 || k > 0.88) c = 4;
        // Soft curved pocket opening rim highlight at top edge
        if (y <= 34) c = y === 32 ? 4 : 2;
        // Warm toasted blister spots characteristic of pita bread
        if (Math.hypot(dx + 9, y - 44) < 3.6 ||
            Math.hypot(dx - 11, y - 41) < 2.8 ||
            Math.hypot(dx - 2, y - 50) < 3.2) {
          c = 4;
        }
        px(cx + dx, y, c);
      }
    }

    // Fine warm steam wisps drifting up from hot falafel
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 10; j++) {
        const p = ((t / N) + i * 0.45 + j / 18) % 1;
        const sy = 17 - j;
        const sx = Math.round((i === 0 ? 29 : 39) + Math.sin(p * Math.PI * 2 + j * 0.5) * 1.6);
        if (sy < 7) continue;
        fpx(sx, sy, j > 6 ? 14 : 13);
      }
    }

    flush();
    return canvas;
  };
})();
return falafel_pita_16bit;
},
function(){
const shakshuka_pan_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 28],      // 1 outline
    [48, 48, 62],      // 2 cast iron dark
    [78, 82, 98],      // 3 cast iron mid rim
    [122, 128, 146],   // 4 cast iron glint
    [164, 24, 28],     // 5 tomato sauce deep crimson
    [216, 46, 38],     // 6 tomato sauce rich red
    [248, 92, 56],     // 7 tomato bubble / bright orange-red
    [218, 224, 238],   // 8 egg white shade
    [255, 255, 255],   // 9 egg pure white / steam
    [222, 128, 16],    // 10 yolk deep orange
    [255, 198, 44],    // 11 yolk golden yellow
    [255, 242, 144],   // 12 yolk specular glint
    [34, 118, 42],     // 13 herb deep green
    [82, 188, 66],     // 14 herb bright green
    [226, 234, 244],   // 15 steam cool edge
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

  function drawEgg(ex, ey) {
    ellipse(ex, ey, 7, 5, (x, y, dx, dy, d) => {
      px(x, y, d > 0.8 && dy > 0 ? 8 : 9);
    });
    ellipse(ex, ey - 1, 3, 3, (x, y, dx, dy) => {
      px(x, y, dy > 1 || dx > 1 ? 10 : 11);
    });
    px(ex - 1, ey - 2, 12);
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
    grid.fill(0);
    fx.fill(0);

    const cx = 31, cy = 40;

    // 1) Stubby cast-iron side handle extending right
    for (let y = cy - 4; y <= cy + 4; y++) {
      for (let x = 51; x <= 61; x++) {
        const end = x >= 59 && (y === cy - 4 || y === cy + 4);
        if (end) continue;
        const hole = x >= 55 && x <= 57 && y >= cy - 1 && y <= cy + 1;
        if (hole) continue;
        px(x, y, y <= cy - 3 ? 4 : y >= cy + 3 ? 2 : 3);
      }
    }
    // Small helper ear tab on left edge
    for (let y = cy - 3; y <= cy + 3; y++) {
      for (let x = 6; x <= 10; x++) {
        px(x, y, y <= cy - 2 ? 4 : 2);
      }
    }

    // 2) Cast-iron skillet body base & rim
    for (let y = cy; y <= cy + 14; y++) {
      const k = (y - cy) / 14;
      const rx = Math.round(23 * Math.sqrt(Math.max(0.28, 1 - k * k * 0.68)));
      for (let dx = -rx; dx <= rx; dx++) {
        const u = dx / Math.max(1, rx);
        px(cx + dx, y, u < -0.55 && k < 0.7 ? 3 : 2);
      }
    }
    ellipse(cx, cy, 23, 14, (x, y, dx, dy, d) => {
      px(x, y, d > 0.9 && dy < 0 ? 4 : d > 0.85 ? 3 : 2);
    });

    // 3) Rich bubbling bright red tomato sauce
    ellipse(cx, cy, 19, 11, (x, y, dx, dy, d) => {
      let c = 6;
      if (d > 0.82) c = 5;
      else if (dx < -4 && dy < -2) c = 7;
      if (((x * 5 + y * 9) & 15) === 0 && d < 0.75) c = 7;
      if (((x * 7 + y * 3) & 31) === 0 && d < 0.75) c = 5;
      px(x, y, c);
    });

    // 4) Two bright poached eggs nestled side by side
    drawEgg(cx - 8, cy - 1);
    drawEgg(cx + 8, cy + 1);

    // 5) Fresh green herb garnish flecks scattered on red sauce & egg rims
    const herbs = [
      [cx, cy - 6], [cx + 2, cy - 5], [cx - 1, cy + 5],
      [cx + 12, cy - 6], [cx - 14, cy + 4], [cx + 4, cy + 7],
    ];
    for (const [hx, hy] of herbs) {
      px(hx, hy, 14);
      px(hx + 1, hy + 1, 13);
    }

    // 6) Small simmering bubbles around sauce edge
    const bubs = [
      { x: cx - 15, y: cy - 3, off: 0 },
      { x: cx + 1, y: cy - 8, off: 12 },
      { x: cx + 14, y: cy + 5, off: 24 },
      { x: cx - 11, y: cy + 7, off: 36 },
    ];
    for (const b of bubs) {
      const bt = (t + b.off) % 24;
      if (bt < 12) {
        px(b.x, b.y, 7);
        if (bt >= 3 && bt <= 8) {
          px(b.x - 1, b.y, 5);
          px(b.x + 1, b.y, 7);
          px(b.x, b.y - 1, 9);
        }
      }
    }

    // 7) Gentle white steam wisps curling upward
    for (let i = 0; i < 3; i++) {
      const sx0 = cx - 11 + i * 11;
      for (let j = 0; j < 13; j++) {
        const p = ((t / N) + i * 0.33 + j / 20) % 1;
        const y = 26 - j - (i === 1 ? 2 : 0);
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 2);
        if (y < 7) continue;
        fpx(x, y, j > 9 ? 15 : 9);
      }
    }

    flush();
    return canvas;
  };
})();
return shakshuka_pan_16bit;
},
function(){
const hummus_plate_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [40, 28, 22],      // 1 outline
    [255, 255, 255],   // 2 white plate / glint
    [220, 226, 238],   // 3 plate bevel shade
    [172, 184, 206],   // 4 plate outer rim bottom
    [248, 234, 198],   // 5 hummus cream highlight
    [228, 204, 156],   // 6 hummus main warm beige
    [194, 162, 112],   // 7 hummus swirl groove shade
    [214, 158, 26],    // 8 olive oil deep gold
    [252, 208, 56],    // 9 olive oil bright gold
    [198, 46, 32],     // 10 paprika vivid red
    [62, 152, 48],     // 11 herb dot green
    [224, 178, 108],   // 12 pita golden crust
    [248, 224, 174],   // 13 pita crisp light
    [174, 118, 58],    // 14 pita sear deep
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

  function drawPitaTri(x0, y0, x1, y1, x2, y2, shadeBias) {
    const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
    const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w0 = (x1 - x) * (y2 - y) - (x2 - x) * (y1 - y);
        const w1 = (x2 - x) * (y0 - y) - (x0 - x) * (y2 - y);
        const w2 = area - w0 - w1;
        if ((w0 >= 0 && w1 >= 0 && w2 >= 0) || (w0 <= 0 && w1 <= 0 && w2 <= 0)) {
          let c = shadeBias ? 12 : 13;
          if (y === minY || x === minX) c = 13;
          else if (y > maxY - 3 || x > maxX - 3) c = 14;
          else if (Math.abs(w0) < Math.abs(area) * 0.14) c = 14;
          if (((x * 5 + y * 9) & 15) === 0 && c === 13) c = 12;
          if (((x * 7 + y * 3) & 31) === 0) c = 14;
          px(x, y, c);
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
    const shineShift = Math.round(Math.sin(ph) * 3.5);
    grid.fill(0);

    const cx = 30, cy = 40;

    // 1) Back pita triangle angled up-right behind bowl
    drawPitaTri(36, 29, 47, 13, 57, 29, true);

    // 2) Shallow white ceramic plate with thick lower rim
    ellipse(cx, cy + 4, 24, 13, (x, y, dx, dy) => {
      px(x, y, dy > 5 || dx > 12 ? 4 : 3);
    });
    ellipse(cx, cy, 24, 13, (x, y, dx, dy, d) => {
      px(x, y, d > 0.88 && dy > 0 ? 3 : d > 0.78 && dy < -2 ? 3 : 2);
    });

    // 3) Creamy beige hummus swirled concentrically inside
    ellipse(cx - 1, cy - 1, 18, 9, (x, y, dx, dy, d) => {
      const ang = Math.atan2(dy / 9, dx / 18);
      const swirl = Math.sin(d * 18 - ang);
      let c = 6;
      if (swirl > 0.45) c = 5;
      else if (swirl < -0.55) c = 7;
      px(x, y, c);
    });

    // 4) Golden olive oil pooled inside center well with shimmering light
    ellipse(cx - 1, cy - 1, 7, 4, (x, y, dx, dy, d) => {
      let c = 9;
      if (d > 0.78 || dy > 1) c = 8;
      if (Math.abs(dx - shineShift) <= 1 && dy === -1) c = 2;
      if (dx === -shineShift && dy === 1) c = 2;
      px(x, y, c);
    });

    // 5) Vibrant red paprika flakes & green parsley specks
    const pap = [
      [-6, -3], [-4, -4], [2, -3], [4, 2], [-3, 3], [0, -2], [-1, 1],
      [-8, 0], [5, -1], [-5, 2],
    ];
    for (const [ox, oy] of pap) px(cx - 1 + ox, cy - 1 + oy, 10);
    px(cx - 3, cy - 1, 11);
    px(cx + 2, cy - 2, 11);
    px(cx, cy + 1, 11);

    // 6) Front distinct crisp golden triangle pita wedge resting beside right rim
    drawPitaTri(42, 34, 61, 25, 58, 46, false);
    // Crisp dark separator along front wedge inner edge
    px(10, 42, 2); px(11, 43, 2);

    // Twinkling glint in olive oil center
    if (Math.sin(ph) > 0.25) {
      const sx = cx - 1 + shineShift, sy = cy - 2;
      px(sx, sy, 2);
      if (Math.sin(ph) > 0.72) px(sx, sy - 1, 5);
    }

    flush();
    return canvas;
  };
})();
return hummus_plate_16bit;
},
function(){
const quesadilla_wedge_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [46, 22, 14],      // 1 outline
    [134, 62, 22],     // 2 sear grill dark brown
    [194, 116, 42],    // 3 tortilla golden shade
    [234, 174, 78],    // 4 tortilla warm main
    [252, 214, 128],   // 5 tortilla highlight
    [224, 152, 20],    // 6 melted cheese deep
    [255, 208, 42],    // 7 melted cheese vivid yellow
    [255, 242, 128],   // 8 cheese glossy glint
    [196, 36, 34],     // 9 tomato deep red
    [244, 78, 56],     // 10 tomato bright red
    [62, 156, 46],     // 11 herb fleck green
    [226, 236, 246],   // 12 steam edge
    [255, 255, 255],   // 13 steam / shine white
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

  function drawTortillaHalf(ox, oy, rx, ry, dripExtra) {
    // 1) Exposed gooey cheese & tomato filling along bottom flat cut seam
    for (let dx = -rx + 2; dx <= rx - 2; dx++) {
      for (let dy = -2; dy <= 4; dy++) {
        px(ox + dx, oy + dy, dy > 2 ? 6 : 7);
      }
      // Red diced tomato chunks tucked in seam
      if ((dx >= -13 && dx <= -8) || (dx >= 4 && dx <= 9)) {
        px(ox + dx, oy + 1, 10);
        px(ox + dx, oy + 2, 9);
      }
      // Tiny green cilantro/jalapeno specks
      if (dx === -2 || dx === 13) px(ox + dx, oy + 1, 11);
    }
    // Dripping golden melted cheese lobes stretching downward!
    const drips = [[-9, 4], [-1, 7 + dripExtra], [10, 5]];
    for (const [dx, h] of drips) {
      for (let k = 0; k <= h; k++) {
        const w = k === h ? 1 : 2;
        for (let wx = -w; wx <= w; wx++) {
          let c = 7;
          if (wx === w || k === h) c = 6;
          else if (wx === -1 && k < h - 1) c = 8;
          px(ox + dx + wx, oy + 3 + k, c);
        }
      }
    }

    // 2) Top crisp half-moon grilled tortilla dome with diagonal net grill marks!
    for (let dy = -ry; dy <= 0; dy++) {
      const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
      for (let dx = -hw; dx <= hw; dx++) {
        const x = ox + dx, y = oy + dy;
        let c = 4;
        if (dy > -3 || dx > hw - 3) c = 3;
        else if (dy < -ry + 4 && dx < 4) c = 5;
        // Crisscross net grill sear lines
        const g1 = ((dx + dy + 40) % 9) <= 1;
        const g2 = ((dx - dy + 40) % 9) <= 1;
        if ((g1 || g2) && dy < -1 && Math.abs(dx) < hw - 2) {
          c = (g1 && g2) ? 2 : 3;
        }
        px(x, y, c);
      }
    }
    // Bottom rim golden lip
    for (let dx = -rx; dx <= rx; dx++) {
      px(ox + dx, oy, 3);
      px(ox + dx, oy - 1, 5);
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
    const dripExtra = Math.round((Math.sin(ph) * 0.5 + 0.5) * 3);
    grid.fill(0);
    fx.fill(0);

    // Back stacked quesadilla wedge (upper-left)
    drawTortillaHalf(27, 36, 20, 16, 0);
    // Crisp dark line separation baked into front edge via drawing front over back
    drawTortillaHalf(39, 46, 21, 17, dripExtra);

    // Glossy cheese shine glint
    if (Math.sin(ph) > 0.25) {
      px(37, 52 + Math.min(2, dripExtra), 13);
      px(38, 52 + Math.min(2, dripExtra), 8);
    }

    // Two delicate white steam curls rising from warm tortillas
    for (let i = 0; i < 2; i++) {
      const sx0 = 26 + i * 16;
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.5 + j / 16) % 1;
        const y = (i === 0 ? 18 : 26) - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.6) * 1.8);
        if (y < 7) continue;
        fpx(x, y, j > 7 ? 12 : 13);
      }
    }

    flush();
    return canvas;
  };
})();
return quesadilla_wedge_16bit;
},
function(){
const gnocchi_plate_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [42, 18, 20],      // 1 outline
    [146, 20, 26],     // 2 tomato sauce deep
    [208, 42, 38],     // 3 tomato sauce vivid red
    [244, 88, 62],     // 4 tomato sauce highlight
    [214, 178, 118],   // 5 gnocchi ridge shade
    [246, 224, 172],   // 6 gnocchi plump cream-gold
    [255, 246, 212],   // 7 gnocchi top highlight
    [255, 255, 255],   // 8 mozzarella / shine / steam
    [216, 224, 236],   // 9 cheese / steam shade
    [32, 116, 42],     // 10 basil deep green
    [74, 178, 62],     // 11 basil bright leaf
    [136, 224, 102],   // 12 basil vein highlight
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

  function drawGnocchi(gx, gy, rx, ry, rot) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let dy = -ry - 2; dy <= ry + 2; dy++) {
      for (let dx = -rx - 2; dx <= rx + 2; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const d = (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry);
        if (d > 1.0) continue;
        // Signature parallel fork grooves along potato dumpling
        const groove = Math.abs((lx + 20) % 3.2 - 1.6) < 0.52;
        let c = 6;
        if (ly > ry * 0.45 || d > 0.85) c = 5;
        else if (ly < -ry * 0.3) c = 7;
        if (groove && d < 0.88) c = 5;
        // Drizzle touch of red sauce creeping across bottom
        if (ly > ry * 0.65) c = 3;
        px(gx + dx, gy + dy, c);
      }
    }
  }

  function drawBasil(bx, by, rot) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const w = 4.2 * (1 - (ly / 6.5) * (ly / 6.5));
        if (Math.abs(ly) <= 6.2 && Math.abs(lx) <= w) {
          let c = 11;
          if (Math.abs(lx) > w - 1.1 || ly > 2.5) c = 10;
          else if (Math.abs(lx) < 0.8 && ly < 2 && ly > -4) c = 12;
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
    const sheen = Math.round(Math.sin(ph) * 4);
    grid.fill(0);
    fx.fill(0);

    // Rich glossy red tomato sauce pool base (NO plate!)
    ellipse(34, 46, 25, 11, (x, y, dx, dy, d) => {
      let c = 3;
      if (d > 0.82 && dy > 0) c = 2;
      else if (dx < -4 && dy < 0) c = 4;
      px(x, y, c);
    });
    // Irregular organic sauce splatter mounds
    ellipse(18, 43, 8, 6, (x, y, dx, dy) => px(x, y, dy > 2 ? 2 : 3));
    ellipse(50, 44, 8, 6, (x, y, dx, dy) => px(x, y, dy > 2 ? 2 : 3));

    // Plump piled ridged gnocchi dumplings
    drawGnocchi(24, 34, 9, 6, -0.35);
    drawGnocchi(44, 35, 9, 6, 0.35);
    drawGnocchi(34, 30, 9, 6, 0.12);
    drawGnocchi(18, 44, 8, 5, 0.28);
    drawGnocchi(32, 43, 9, 6, -0.2);
    drawGnocchi(47, 45, 9, 5, -0.28);

    // Glossy red tomato sauce ladled over middle & gleaming!
    ellipse(34, 38, 17, 7, (x, y, dx, dy, d) => {
      if (d < 0.88) {
        let c = 3;
        if (dy > 3 || d > 0.78) c = 2;
        else if (dx < 0 && dy < 0) c = 4;
        if (Math.abs(dx - sheen) <= 2 && dy >= -3 && dy <= -1) c = 8;
        px(x, y, c);
      }
    });

    // Melting soft white mozzarella / parmesan cheese dollops
    for (const [mx, my, rx, ry] of [[25, 38, 5, 3], [41, 36, 4, 3], [33, 33, 4, 2]]) {
      ellipse(mx, my, rx, ry, (x, y, dx, dy) => {
        px(x, y, dy > 1 ? 9 : 8);
      });
    }

    // Two vibrant green fresh basil leaves on top
    drawBasil(31, 25, -0.6);
    drawBasil(39, 26, 0.65);

    // Soft glistening sauce specular specks
    px(21, 47, 4); px(22, 47, 8);
    px(44, 49, 4);

    // Thin warm steam wisps curling upward
    for (let i = 0; i < 2; i++) {
      const sx0 = 26 + i * 16;
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.48 + j / 18) % 1;
        const y = 18 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 1.8);
        if (y < 7) continue;
        fpx(x, y, j > 7 ? 9 : 8);
      }
    }

    flush();
    return canvas;
  };
})();
return gnocchi_plate_16bit;
}
]);
