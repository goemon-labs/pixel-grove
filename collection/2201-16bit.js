window.pixelBatch("2201-16bit",[
function(){
const thunderstrike_16bit = (() => {
  // 雷撃　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 22, 56],      // 1: deep indigo outline
    [28, 56, 138],     // 2: dark cobalt rim
    [42, 108, 232],    // 3: vivid electric blue
    [92, 214, 255],    // 4: bright cyan glow
    [194, 244, 255],   // 5: pale ice blue
    [255, 255, 255],   // 6: pure white core
    [255, 244, 168],   // 7: crisp spark gold-white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(cx + dx, cy + dy, c);
      }
    }
  }

  // Sharp angular lightning segment (crisp polygon ribbon instead of puffy circles)
  function sharpSeg(x0, y0, x1, y1, hw0, hw1, c) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len * 2);
    const nx = -(y1 - y0) / len;
    const ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const hw = hw0 + (hw1 - hw0) * f;
      const bx = x0 + (x1 - x0) * f;
      const by = y0 + (y1 - y0) * f;
      const hwi = Math.ceil(hw);
      for (let k = -hwi; k <= hwi; k++) {
        if (Math.abs(k) > hw + 0.15) continue;
        px(bx + nx * k, by + ny * k, c);
      }
    }
  }

  function makeBolt(seed) {
    const ys = [8, 16, 24, 32, 41, 49];
    const xs = [35, 30, 41, 29, 40, 35];
    const pts = [];
    for (let i = 0; i < ys.length; i++) {
      const wob = (i === 0 || i === ys.length - 1) ? 0 : Math.sin(seed + i * 2.4) * 2.4;
      pts.push([xs[i] + wob, ys[i]]);
    }
    return pts;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // Double sharp flash peaks at u=0 and u~0.32
    const f1 = Math.exp(-Math.pow((u < 0.5 ? u : u - 1) / 0.08, 2));
    const f2 = Math.exp(-Math.pow((u - 0.32) / 0.085, 2));
    const flash = Math.min(1, f1 + f2 * 0.94);
    const seed = Math.floor(t / 3) * 1.9;
    const cx = 35;
    const cy = 51;

    // 1. Expanding elliptical blue discharge ring around base (stays cleanly inside bounds!)
    const ringU = (u * 1.5) % 1;
    const rx = 10 + ringU * 14.5; // max 24.5 -> x=10.5..59.5
    const ry = 3.8 + ringU * 4.5;
    for (let i = 0; i < 100; i++) {
      const a = (i / 100) * TAU;
      if (ringU > 0.55 && Math.sin(a * 6 + t * 0.9) < (ringU - 0.52) * 1.8) continue;
      const jit = Math.sin(a * 10 + seed * 2) * (0.4 + ringU * 0.9);
      const ex = cx + Math.cos(a) * (rx + jit);
      const ey = cy + Math.sin(a) * (ry + jit * 0.35);
      const back = Math.sin(a) < 0;
      const th = (back ? 1.0 : 1.5) * (0.75 + flash * 0.35);
      disc(ex, ey, th, back ? 2 : 3);
      disc(ex, ey, Math.max(0.5, th * 0.55), back ? 3 : 4);
      if (!back && (flash > 0.45 || i % 6 === 0)) px(ex, ey, flash > 0.6 ? 6 : 5);
    }

    // 2. Crisp jagged vertical lightning bolt pillar (razor edges, bright white core!)
    const pts = makeBolt(seed);
    const wMain = 2.9 + flash * 2.2;
    const layers = [
      [wMain + 1.5, 2],
      [wMain + 0.4, 3],
      [wMain - 0.6, 4],
      [Math.max(1.1, wMain - 1.5), 5],
      [Math.max(0.8, wMain - 2.3 + flash * 1.0), 6],
    ];
    for (const [w, col] of layers) {
      for (let i = 0; i < pts.length - 1; i++) {
        sharpSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, w * 0.92, col);
      }
    }

    // Sharp jagged side lightning forks
    const forks = [
      [1, -1, 10, 8],
      [2, 1, 11, 9],
      [3, -1, 9, 8],
      [4, 1, 8, 7],
    ];
    for (let b = 0; b < forks.length; b++) {
      const [idx, dir, dxLen, dyLen] = forks[b];
      if (flash < 0.25 && ((t + b * 4) % 10 > 4)) continue;
      const sx = pts[idx][0], sy = pts[idx][1];
      const mx = sx + dir * dxLen * 0.58;
      const my = sy + dyLen * 0.35;
      const ex = sx + dir * dxLen;
      const ey = sy + dyLen;
      sharpSeg(sx, sy, mx, my, 1.3, 0.9, 3);
      sharpSeg(mx, my, ex, ey, 0.9, 0.35, 3);
      sharpSeg(sx, sy, mx, my, 0.7, 0.4, flash > 0.45 ? 6 : 5);
      sharpSeg(mx, my, ex, ey, 0.45, 0.15, 5);
    }

    // 3. Base impact star flare
    const flareR = 3.2 + flash * 2.8;
    disc(cx, cy - 1, flareR + 1.2, 3);
    disc(cx, cy - 1, flareR, 4);
    disc(cx, cy - 1, flareR * 0.65, 5);
    disc(cx, cy - 1, flareR * 0.42, 6);

    // 4. Sharp flying sparks radiating around base & bolt
    for (let i = 0; i < 12; i++) {
      const life = (u * 2 + i * 0.13) % 1;
      const a = -Math.PI * 0.95 + (i / 11) * Math.PI * 0.9;
      const dist = 7 + life * 16.5;
      const sx = cx + Math.cos(a) * dist * 1.1;
      const sy = cy - 1 + Math.sin(a) * dist * 0.65 + life * life * 4;
      if (sx < 8 || sx > S - 9 || sy < 8 || sy > S - 9) continue;
      const col = life < 0.35 ? 6 : life < 0.7 ? 7 : 4;
      px(sx, sy, col);
      if (life < 0.45) px(sx + Math.cos(a) * 1.5, sy + Math.sin(a) * 1.1, col);
    }

    // Crisp 1px deep indigo outline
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
return thunderstrike_16bit;
},
function(){
const icepillar_16bit = (() => {
  // 氷柱の出現　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 34, 70],      // 1: deep glacial navy outline
    [35, 75, 134],     // 2: dark ice shadow facet
    [58, 134, 200],    // 3: glacier blue mid-dark
    [110, 200, 242],   // 4: crisp cyan mid
    [184, 236, 255],   // 5: frost light facet
    [228, 250, 255],   // 6: icy edge sheen
    [255, 255, 255],   // 7: pure white glint & ridge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawFacetedCrystal(bx, by, h, halfW, lean, glintPos, outlineInside) {
    if (h < 6) return;
    const tx = bx + lean * h;
    const ty = by - h;
    const shoulderY = by - h * 0.62;
    const sxC = bx + lean * (h * 0.62);
    const botY = by + 3;

    // 3 front faces: left lit, center bright ridge, right deep shadow
    // Build pixel mask per bounding box
    const minX = Math.floor(Math.min(bx - halfW, tx) - 2);
    const maxX = Math.ceil(Math.max(bx + halfW, tx) + 2);
    const minY = Math.floor(ty - 1);
    const maxY = Math.ceil(botY + 1);

    function halfWidthAt(y) {
      if (y < ty || y > botY) return -1;
      if (y <= shoulderY) {
        const u = (y - ty) / Math.max(1, shoulderY - ty);
        return halfW * u;
      }
      if (y <= by) {
        const u = (y - shoulderY) / Math.max(1, by - shoulderY);
        return halfW * (1 - 0.14 * u);
      }
      const u = (y - by) / Math.max(1, botY - by);
      return halfW * 0.86 * (1 - u * 0.85);
    }

    for (let y = minY; y <= maxY; y++) {
      const hw = halfWidthAt(y);
      if (hw <= 0) continue;
      const fracH = (by - y) / Math.max(1, h);
      const cx = bx + lean * Math.max(0, by - y);
      const xL = Math.round(cx - hw);
      const xR = Math.round(cx + hw);
      // Internal crystal ridge shifts subtly left-of-center
      const ridgeX = cx - hw * 0.18;
      const rightRidgeX = cx + hw * 0.36;

      for (let x = xL; x <= xR; x++) {
        if (outlineInside && (x === xL || x === xR || y === minY || y === maxY)) {
          setPx(x, y, 1);
          continue;
        }
        let c = 4;
        if (x < ridgeX) {
          // Bright sunlit left facet
          c = fracH > 0.5 ? 5 : 4;
          if (x === xL + (outlineInside ? 1 : 0)) c = 6;
          if ((y + x) % 13 === 0 && fracH > 0.28) c = 6;
        } else if (x < rightRidgeX) {
          // Crisp main translucent cyan face
          c = fracH > 0.65 ? 5 : fracH > 0.25 ? 4 : 3;
          // Sharp ridge glint line
          if (Math.abs(x - ridgeX) < 1.05) c = fracH > 0.35 ? 7 : 6;
        } else {
          // Shaded deep glacial right face
          c = fracH > 0.72 ? 3 : 2;
          if (Math.abs(x - rightRidgeX) < 0.9) c = 5;
        }

        // Diagonal internal crystal fracture lines
        const dLine = (x - cx) * 0.6 + (y - shoulderY) * 0.8;
        if (Math.abs(dLine - 3.5) < 0.55 && x < rightRidgeX) c = Math.max(c, 5);
        if (Math.abs(dLine + 6.5) < 0.5 && x >= ridgeX) c = Math.min(c, 3);

        // Tip highlight
        if (fracH > 0.88 && x <= ridgeX + 1.2) c = 7;

        // Traveling icy ridge sparkle sheen
        if (Math.abs(fracH - glintPos) < 0.085 && Math.abs(x - ridgeX) < 2.2) {
          c = Math.abs(fracH - glintPos) < 0.035 ? 7 : 6;
        }
        setPx(x, y, c);
      }
    }
    // Crisp sharp tip pixel
    setPx(tx, ty, 7);
    if (outlineInside) {
      for (let y = minY; y <= maxY; y++) {
        const hw = halfWidthAt(y);
        if (hw < 0) continue;
        const cx = bx + lean * Math.max(0, by - y);
        setPx(Math.round(cx - hw), y, 1);
        setPx(Math.round(cx + hw), y, 1);
      }
    }
  }

  function sparkle(x, y, size, cMain) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 7);
    if (size >= 1) {
      setPx(ix - 1, iy, cMain); setPx(ix + 1, iy, cMain);
      setPx(ix, iy - 1, cMain); setPx(ix, iy + 1, cMain);
    }
    if (size >= 2) {
      setPx(ix - 2, iy, 5); setPx(ix + 2, iy, 5);
      setPx(ix, iy - 2, 5); setPx(ix, iy + 2, 5);
    }
  }

  function snowflake(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 7);
    for (let k = 1; k <= r; k++) {
      setPx(ix - k, iy, 6); setPx(ix + k, iy, 6);
      setPx(ix, iy - k, 6); setPx(ix, iy + k, 6);
      if (k === 1) {
        setPx(ix - 1, iy - 1, 5); setPx(ix + 1, iy - 1, 5);
        setPx(ix - 1, iy + 1, 5); setPx(ix + 1, iy + 1, 5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // Frame 0 starts at heroic peak thrust (u=0 -> near full height!), holds & shimmers, sinks partway, bursts back!
    let emerge;
    if (u < 0.22) {
      // Shimmering peak hold
      emerge = 1.0 - 0.03 * Math.sin((u / 0.22) * Math.PI);
    } else if (u < 0.62) {
      // Sinks back smoothly
      const p = (u - 0.22) / 0.40;
      emerge = 1.0 - 0.44 * (p * p * (3 - 2 * p));
    } else if (u < 0.80) {
      // Brief low tension pause
      emerge = 0.56 + 0.04 * Math.sin(((u - 0.62) / 0.18) * Math.PI);
    } else {
      // Fast forceful thrust back up
      const p = (u - 0.80) / 0.20;
      emerge = 0.56 + 0.44 * (1 - Math.pow(1 - p, 3));
    }

    const baseY = 56;
    const glintC = ((u * 2.1) + 0.55) % 1.2 - 0.1;
    const glintL = ((u * 2.1) + 0.25) % 1.2 - 0.1;
    const glintR = ((u * 2.1) + 0.85) % 1.2 - 0.1;

    // 1. Subtle back cold mist shard puffs near base (no flat ground!)
    const puffOff = (1 - emerge) * 6;
    const puffs = [
      [20, baseY - 2, 3.2], [50, baseY - 2, 3.0],
      [27, baseY + 1, 2.8], [43, baseY + 1, 2.8],
    ];
    for (let i = 0; i < puffs.length; i++) {
      const [px0, py0, r0] = puffs[i];
      const wobble = Math.sin(u * TAU + i * 1.4) * 1.5;
      const r = r0 + Math.sin(u * TAU * 2 + i) * 0.6;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            setPx(px0 + wobble + dx, py0 - puffOff * 0.4 + dy, dy < 0 ? 6 : 5);
          }
        }
      }
    }

    // 2. Flanking left & right angled ice shards (drawn behind center)
    const hLeft = 36 * Math.min(1, emerge * 1.04);
    const hRight = 31 * Math.min(1, emerge * 0.96 + 0.04);
    drawFacetedCrystal(21, baseY, hLeft, 8.2, -0.24, glintL, true);
    drawFacetedCrystal(49, baseY, hRight, 7.6, 0.26, glintR, true);

    // 3. Tall commanding center hexagonal ice pillar
    const hCenter = 48 * emerge;
    drawFacetedCrystal(35, baseY + 1, hCenter, 10.6, 0.02, glintC, true);

    // Small foreground crystalline splinters at the base
    drawFacetedCrystal(27, baseY + 3, 14 * emerge + 4, 4.2, -0.22, glintC, true);
    drawFacetedCrystal(43, baseY + 3, 12 * emerge + 4, 4.0, 0.24, glintR, true);

    // 4. Floating cold crystal motes & ridge star glints
    const motes = [
      [13, 28, 0.0, 2],
      [56, 22, 0.2, 2],
      [16, 44, 0.45, 1],
      [54, 42, 0.65, 1],
      [27, 13, 0.15, 1],
      [45, 11, 0.52, 2],
      [11, 17, 0.78, 1],
      [59, 32, 0.34, 1],
    ];
    for (let i = 0; i < motes.length; i++) {
      const [mx, my, ph, kind] = motes[i];
      const mu = (u + ph) % 1;
      const dy = Math.sin(mu * TAU) * 3.5;
      const dx = Math.cos(mu * TAU * 1 + i) * 1.6;
      const size = Math.sin(mu * TAU) > 0.2 ? 2 : 1;
      if (kind === 2) snowflake(mx + dx, my + dy, size);
      else sparkle(mx + dx, my + dy, size, 6);
    }

    // Hero glint flashing right on the main pillar's upper edge
    if (u < 0.28 || u > 0.84) {
      const gy = baseY - hCenter * 0.72;
      sparkle(33, gy, u < 0.14 || u > 0.90 ? 2 : 1, 7);
    }

    // 5. Crisp 1px deep glacial navy outer outline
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
return icepillar_16bit;
},
function(){
const poisonmist_16bit = (() => {
  // 毒霧　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [29, 14, 42],      // 1: deep plum-black outline
    [61, 25, 88],      // 2: dark violet shadow
    [109, 45, 148],    // 3: rich poison purple
    [164, 78, 200],    // 4: bright orchid highlight
    [30, 82, 52],      // 5: deep moss green shadow
    [60, 168, 66],     // 6: venom green mid
    [139, 232, 72],    // 7: acid lime highlight
    [228, 255, 173],   // 8: toxic bubble gleam
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }

  // Distinct fluffy organic billowing poison cloud puffs (no square clipping!)
  const baseLobes = [
    { x: -17, y: 7,   r: 7.4, ph: 0.0, col: 0 },
    { x: -11, y: -6,  r: 8.2, ph: 1.2, col: 1 },
    { x: -3,  y: 10,  r: 7.8, ph: 2.3, col: 0 },
    { x: 4,   y: -9,  r: 8.8, ph: 3.1, col: 1 },
    { x: 12,  y: 4,   r: 8.4, ph: 4.1, col: 0 },
    { x: 19,  y: 8,   r: 6.4, ph: 5.0, col: 1 },
    { x: 15,  y: -5,  r: 6.4, ph: 2.6, col: 0 },
    { x: -2,  y: 1,   r: 9.0, ph: 0.7, col: 0 },
  ];

  const bubbles = [
    { x: -12, y0: 4,  y1: -17, r: 3.2, ph: 0.00 },
    { x: -1,  y0: 7,  y1: -20, r: 3.8, ph: 0.25 },
    { x: 9,   y0: 5,  y1: -18, r: 3.0, ph: 0.50 },
    { x: 16,  y0: 3,  y1: -13, r: 2.5, ph: 0.75 },
    { x: -17, y0: 6,  y1: -10, r: 2.4, ph: 0.40 },
    { x: 4,   y0: 10, y1: -11, r: 2.8, ph: 0.14 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 34;
    const cy = 39;

    const lobes = baseLobes.map((l, i) => ({
      x: cx + l.x + Math.sin(phase + l.ph) * 2.0,
      y: cy + l.y + Math.cos(phase + l.ph * 1.2) * 1.8,
      r: l.r + Math.sin(phase * 2 + i) * 0.7,
      col: l.col,
    }));

    // 1. Billowing organic cloud silhouette: union of distinct scalloped puffs!
    const drift = u * 16;
    for (let y = 5; y < S - 5; y++) {
      for (let x = 5; x < S - 5; x++) {
        let bestD = Infinity;
        let maxI = 0;
        let minEdge = -Infinity;
        for (let i = 0; i < lobes.length; i++) {
          const l = lobes[i];
          const dist = Math.hypot(x - l.x, y - l.y);
          const margin = l.r - dist;
          if (margin > minEdge) {
            minEdge = margin;
            bestD = dist;
            maxI = i;
          }
        }
        if (minEdge < 0) continue;

        const ny = (y - (cy - 18)) / 36;
        const swirl =
          Math.sin((x - drift) * 0.25 + Math.sin(y * 0.20 + phase) * 1.7) +
          Math.cos((y + x * 0.3) * 0.22 - phase) * 0.7;
        const isGreen = swirl > 0.32 || (lobes[maxI].col === 1 && swirl > -0.18);

        const checker = ((x + y) & 1) === 0;
        let c;
        if (isGreen) {
          if (minEdge < 1.3 || ny > 0.78) c = 5;
          else if (swirl > 1.05 && ny < 0.62) c = 7;
          else if (swirl > 0.78 && checker && ny < 0.7) c = 7;
          else c = 6;
        } else {
          if (minEdge < 1.3 || ny > 0.76) c = 2;
          else if (ny < 0.32 && swirl < -0.5) c = 4;
          else if (ny < 0.48 && checker && swirl < -0.25) c = 4;
          else c = 3;
        }
        if (bestD > lobes[maxI].r - 0.8 && ny > 0.5) c = isGreen ? 5 : 2;
        setPx(x, y, c);
      }
    }

    // 2. Trailing wispy cloud puffs drifting lazily right
    for (let k = 0; k < 2; k++) {
      const pu = (u + k * 0.5) % 1;
      const wx = cx + 21 + pu * 6.5;
      const wy = cy - 4 + k * 8 + Math.sin(pu * TAU) * 2.0;
      const wr = 3.2 * Math.sin(pu * Math.PI) + 0.5;
      if (wr < 1.0) continue;
      const ri = Math.ceil(wr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= wr * wr) {
            setPx(wx + dx, wy + dy, dy < 0 ? (k === 1 ? 6 : 4) : (k === 1 ? 5 : 3));
          }
        }
      }
    }

    // 3. Rising venom-green bubbles that pop into tiny bright droplets above the mist
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const bu = (u + b.ph) % 1;
      const bx = cx + b.x + Math.sin(bu * TAU + i) * 2.0 + bu * 3.0;
      const by = cy + b.y0 + (b.y1 - b.y0) * bu;
      if (bu < 0.80) {
        const br = b.r * (0.55 + 0.55 * (bu / 0.80));
        const ri = Math.ceil(br);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > br) continue;
            if (d > br - 1.0) setPx(bx + dx, by + dy, 5);
            else if (dx < -br * 0.15 && dy < -br * 0.15) setPx(bx + dx, by + dy, 8);
            else if (dy < br * 0.2) setPx(bx + dx, by + dy, 7);
            else setPx(bx + dx, by + dy, 6);
          }
        }
      } else {
        const pop = (bu - 0.80) / 0.20;
        const pr = b.r * (0.9 + pop * 1.15);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * TAU + i * 0.5;
          setPx(bx + Math.cos(ang) * pr, by + Math.sin(ang) * pr, pop < 0.5 ? 8 : 7);
        }
      }
    }

    // Crisp 1px deep plum-black outline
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
return poisonmist_16bit;
},
function(){
const holylight_16bit = (() => {
  // 聖光　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [90, 51, 16],      // 1: deep amber-bronze outline
    [168, 104, 28],    // 2: rich ochre gold
    [232, 170, 44],    // 3: radiant gold
    [255, 217, 102],   // 4: sunny warm gold
    [255, 243, 184],   // 5: soft golden cream
    [255, 255, 255],   // 6: pure white core & feather
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawFeatherMote(x, y, dir, scale) {
    const ix = Math.round(x), iy = Math.round(y);
    // Crisp tiny luminous feather mote with subtle gold rim so it reads inside white light!
    setPx(ix, iy, 6);
    setPx(ix, iy - 1, 6);
    setPx(ix + dir, iy - 1, 4);
    setPx(ix + dir, iy, 3);
    setPx(ix, iy + 1, 4);
    setPx(ix - dir, iy + 1, 3);
    if (scale > 0.6) {
      setPx(ix + dir, iy - 2, 3);
      setPx(ix - dir, iy + 2, 2);
    }
  }

  function drawCrossStar(x, y, big) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 6);
    setPx(ix - 1, iy, 5); setPx(ix + 1, iy, 5);
    setPx(ix, iy - 1, 5); setPx(ix, iy + 1, 5);
    if (big) {
      setPx(ix - 2, iy, 4); setPx(ix + 2, iy, 4);
      setPx(ix, iy - 2, 4); setPx(ix, iy + 2, 4);
    }
  }

  const feathers = [
    { x: -8, ph: 0.05, dir: 1 },
    { x: 7,  ph: 0.28, dir: -1 },
    { x: -2, ph: 0.48, dir: 1 },
    { x: 10, ph: 0.68, dir: -1 },
    { x: -11, ph: 0.84, dir: 1 },
    { x: 3,  ph: 0.16, dir: -1 },
    { x: -5, ph: 0.62, dir: 1 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35;
    const topY = 7;
    const botY = 61;
    const breathe = Math.sin(phase) * 0.5 + 0.5;
    const sidePulse = Math.sin(phase * 2 + 0.7) * 0.5 + 0.5;

    // 1. Gracefully flared heavenly light beam descending from top to bottom (waisted hourglass grace!)
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const waist = 0.86 + 0.34 * Math.pow(ny, 1.8) + 0.26 * Math.pow(1 - ny, 2.2);
      const halfW = (10.2 + breathe * 1.1) * waist;
      const hw = Math.round(halfW);

      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = Math.abs(x - cx);
        const rn = dx / Math.max(1, hw);
        const checker = ((x + y) & 1) === 0;
        const ray = Math.sin((x - cx) * 0.9 + Math.sin(phase) * 0.5) * 0.5 + 0.5;
        let c;
        if (rn < 0.30 + breathe * 0.08) c = 6;
        else if (rn < 0.56) c = (ray > 0.4 || checker) ? 6 : 5;
        else if (rn < 0.80) c = ray > 0.45 ? 5 : 4;
        else if (rn < 0.94) c = checker ? 4 : 3;
        else c = 2;
        // Soft tapered ends
        if ((ny < 0.07 || ny > 0.93) && rn > 0.62 && !checker) continue;
        setPx(x, y, c);
      }
    }

    // 2. Flanking gently blinking outer light bands
    const ribbons = [
      { side: -1, dist: 16.5, y0: 14, y1: 54, ph: 0.0 },
      { side: 1,  dist: 16.5, y0: 12, y1: 56, ph: 1.5 },
      { side: -1, dist: 21.5, y0: 21, y1: 49, ph: 2.8 },
      { side: 1,  dist: 21.5, y0: 20, y1: 50, ph: 4.1 },
    ];
    for (let r = 0; r < ribbons.length; r++) {
      const cfg = ribbons[r];
      const glow = 0.5 + 0.5 * Math.sin(phase * 2 + cfg.ph);
      const shrink = (1 - glow) * 4.5;
      const ys = cfg.y0 + shrink, ye = cfg.y1 - shrink;
      const rx = cx + cfg.side * (cfg.dist + (r >= 2 ? glow * 1.2 : 0));
      for (let y = Math.round(ys); y <= Math.round(ye); y++) {
        const ny = (y - ys) / Math.max(1, ye - ys);
        const w = Math.sin(ny * Math.PI) * (r < 2 ? 1.9 : 1.2);
        const hw = Math.max(0, Math.round(w));
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(dx) === hw && ((y + r) & 1) === 1 && hw > 0) continue;
          setPx(rx + dx, y, dx === 0 && glow > 0.5 ? 5 : (dx === 0 ? 4 : 3));
        }
      }
    }

    // 3. Soft shimmering golden base halo
    const baseRx = 18.0 + sidePulse * 2.5;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU;
      if (Math.sin(a) < -0.25 && i % 2 === 1) continue;
      const ex = cx + Math.cos(a) * baseRx;
      const ey = 58 + Math.sin(a) * 3.8;
      setPx(ex, ey, Math.sin(a) > 0.2 ? 5 : 4);
      setPx(ex, ey - 1, Math.sin(a) > 0.3 ? 6 : 4);
    }

    // 4. Distinct floating golden-white feather motes rising upward inside beam!
    for (let i = 0; i < feathers.length; i++) {
      const f = feathers[i];
      const fu = (u + f.ph) % 1;
      const fx = cx + f.x + Math.sin(fu * TAU * 1.5 + i) * 2.5;
      const fy = botY - 8 - fu * (botY - topY - 16);
      drawFeatherMote(fx, fy, f.dir, Math.sin(fu * Math.PI));
    }

    const stars = [
      [14, 18, 0.1], [55, 22, 0.4], [12, 42, 0.7], [57, 45, 0.9], [23, 11, 0.55], [47, 13, 0.22],
    ];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, ph] = stars[i];
      const sGlow = Math.sin((u + ph) * TAU) * 0.5 + 0.5;
      drawCrossStar(sx, sy + Math.sin(phase + i) * 2, sGlow > 0.55);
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
return holylight_16bit;
},
function(){
const darkvortex_16bit = (() => {
  // 闇の渦　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 8, 30],       // 1: dark outer indigo-violet outline
    [9, 4, 16],        // 2: abyssal black core
    [39, 18, 68],      // 3: deep shadow purple
    [75, 32, 120],     // 4: dark royal violet
    [123, 52, 184],    // 5: vivid dark purple
    [182, 88, 232],    // 6: eerie magenta-violet rim
    [232, 188, 255],   // 7: pale lavender glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35;
    const cy = 35;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const coreR = 7.4 + pulse * 1.8;
    const maxR = 26.8;

    // 1. Multi-layered dark swirling spiral arms pulling inward
    const armCount = 4;
    for (let arm = 0; arm < armCount; arm++) {
      const baseA = (arm / armCount) * TAU - phase;
      const samples = 130;
      for (let s = 0; s <= samples; s++) {
        const p = s / samples; // 0 = outer tail, 1 = inner core edge
        const r = maxR * (1 - p * 0.78);
        const ang = baseA + p * 3.1;
        const sx = cx + Math.cos(ang) * r;
        const sy = cy + Math.sin(ang) * r;
        const thick = 1.6 + Math.sin(p * Math.PI) * 3.2;
        const ri = Math.ceil(thick);

        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > thick) continue;
            // Color graded: deep outer shadow -> vivid purple -> bright rim on leading inner edge
            let c;
            if (d < thick * 0.36 && p > 0.2 && p < 0.88) {
              c = (arm % 2 === 0 && p > 0.45) ? 6 : 5;
            } else if (d < thick * 0.72) {
              c = p > 0.5 ? 5 : 4;
            } else {
              c = 3;
            }
            if (p > 0.76 && d < thick * 0.42 && pulse > 0.35) c = 7;
            setPx(sx + dx, sy + dy, c);
          }
        }
      }
    }

    // 2. Crisp swirling outer shadow streaks being sucked inward
    for (let k = 0; k < 8; k++) {
      const ku = (u * 1.5 + k * 0.125) % 1;
      const ang0 = (k / 8) * TAU - phase + ku * 1.8;
      const r0 = 28.5 - ku * 16;
      for (let seg = 0; seg < 10; seg++) {
        const f = seg / 10;
        const r = r0 - f * 4.5;
        if (r < coreR + 1.5) continue;
        const a = ang0 + f * 0.36;
        const px0 = cx + Math.cos(a) * r;
        const py0 = cy + Math.sin(a) * r;
        setPx(px0, py0, seg < 3 ? 6 : seg < 6 ? 5 : 3);
        if (seg < 4) setPx(px0 + Math.cos(a + 1.5), py0 + Math.sin(a + 1.5), 4);
      }
    }

    // 3. Central pulsing dark void core with eerie magenta-violet rim
    const rOuter = coreR + 2.6;
    const ri = Math.ceil(rOuter + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOuter) continue;
        const a = Math.atan2(dy, dx) + phase * 1.5;
        const wob = Math.sin(a * 4) * 0.7;
        if (d < coreR - 0.6 + wob * 0.5) {
          setPx(cx + dx, cy + dy, 2);
        } else if (d < coreR + 0.6 + wob * 0.5) {
          setPx(cx + dx, cy + dy, 3);
        } else if (d < coreR + 1.6 + wob * 0.4) {
          setPx(cx + dx, cy + dy, Math.sin(a * 2) > 0.25 ? 7 : 6);
        } else {
          setPx(cx + dx, cy + dy, 5);
        }
      }
    }

    // 4. Tiny dark particles spiraling into the void
    for (let i = 0; i < 6; i++) {
      const pu = (u * 2 + i * 0.166) % 1;
      const r = 27.5 - pu * 18.5;
      const a = i * 1.05 - phase * 1.5 + pu * 2.2;
      const px0 = cx + Math.cos(a) * r;
      const py0 = cy + Math.sin(a) * r;
      setPx(px0, py0, pu > 0.6 ? 7 : 6);
      setPx(px0 + 1, py0, 5);
    }

    // 5. Crisp 1px dark outer outline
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
return darkvortex_16bit;
},
function(){
const magiccircle_16bit = (() => {
  // 魔法陣　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 29, 66],      // 1: deep navy outline
    [30, 61, 138],     // 2: dark cobalt blue
    [54, 120, 220],    // 3: arcane royal blue
    [108, 194, 255],   // 4: bright azure
    [212, 244, 255],   // 5: pale ice glow
    [107, 68, 16],     // 6: deep bronze gold
    [207, 142, 30],    // 7: rich arcane gold
    [255, 202, 62],    // 8: bright radiant gold
    [255, 255, 255],   // 9: pure white vertex flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 36;
  const cy = 36;
  const tiltY = 0.64; // angled top-down perspective

  function proj(r, ang) {
    return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * tiltY];
  }

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(x, y, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(x + dx, y + dy, c);
      }
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      disc(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, c);
    }
  }

  function ring(r, w, colOuter, colInner) {
    const steps = Math.ceil(r * 9);
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const [px0, py0] = proj(r, a);
      disc(px0, py0, w, colOuter);
    }
    if (colInner > 0) {
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * TAU;
        const [px0, py0] = proj(r, a);
        disc(px0, py0, Math.max(0.5, w - 0.65), colInner);
      }
    }
  }

  function starFlare(x, y, size) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 9);
    for (let k = 1; k <= size; k++) {
      const c = k === 1 ? 9 : k === 2 ? 5 : 4;
      setPx(ix - k, iy, c); setPx(ix + k, iy, c);
      setPx(ix, iy - k, c); setPx(ix, iy + k, c);
    }
    if (size >= 2) {
      setPx(ix - 1, iy - 1, 8); setPx(ix + 1, iy - 1, 8);
      setPx(ix - 1, iy + 1, 8); setPx(ix + 1, iy + 1, 8);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const rotOuter = phase;     // clockwise
    const rotInner = -phase;    // counter-clockwise

    // 1. Outer double ring (gold outer & arcane blue band)
    ring(29.2, 1.5, 6, 8);
    ring(24.0, 1.6, 2, 3);
    ring(24.0, 0.7, 4, 4);

    // 2. Geometric tick diamonds between outer and inner ring (NO text/letters!)
    for (let i = 0; i < 12; i++) {
      const a = rotOuter + (i / 12) * TAU;
      const [x0, y0] = proj(24.8, a);
      const [x1, y1] = proj(28.2, a);
      line(x0, y0, x1, y1, 0.65, i % 2 === 0 ? 8 : 4);
      const [xm, ym] = proj(26.5, a + TAU / 24);
      disc(xm, ym, i % 2 === 0 ? 1.15 : 0.85, i % 2 === 0 ? 7 : 4);
      if (i % 2 === 0) setPx(xm, ym, 9);
    }

    // 3. Inner golden circle containing hexagram
    ring(20.8, 1.2, 2, 4);

    // 4. Counter-rotating hexagram (two overlapping triangles)
    const verts = [];
    for (let i = 0; i < 6; i++) {
      const a = rotInner + (i / 6) * TAU - Math.PI / 2;
      verts.push(proj(20.4, a));
    }
    const drawTri = (offset, colRim, colCore) => {
      for (let i = 0; i < 3; i++) {
        const a = verts[(offset + i * 2) % 6];
        const b = verts[(offset + ((i + 1) % 3) * 2) % 6];
        line(a[0], a[1], b[0], b[1], 1.4, colRim);
        line(a[0], a[1], b[0], b[1], 0.65, colCore);
      }
    };
    drawTri(0, 6, 8);
    drawTri(1, 2, 4);

    // Central small glowing geometric core ring
    ring(6.8, 1.2, 2, 5);
    disc(cx, cy, 2.2 + Math.sin(phase * 2) * 0.5, 4);
    disc(cx, cy, 1.2, 9);

    // 5. Six hexagram vertex lights twinkling sequentially
    for (let i = 0; i < 6; i++) {
      const [vx, vy] = verts[i];
      // Wave travels cleanly around the 6 vertices
      const wave = Math.sin(phase * 2 - (i / 6) * TAU) * 0.5 + 0.5;
      disc(vx, vy, 2.2, 2);
      disc(vx, vy, 1.4, wave > 0.55 ? 8 : 4);
      if (wave > 0.68) {
        starFlare(vx, vy, wave > 0.88 ? 3 : 2);
      } else {
        setPx(vx, vy, 5);
      }
    }

    // 6. Crisp 1px deep navy outline around the geometric circle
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
return magiccircle_16bit;
},
function(){
const multislash_16bit = (() => {
  // 連続斬撃　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 33, 64],      // 1: deep steel navy outline
    [45, 69, 114],     // 2: dark steel edge
    [79, 132, 196],    // 3: cool azure trail
    [143, 216, 255],   // 4: bright ice cyan
    [208, 228, 242],   // 5: gleaming silver
    [255, 255, 255],   // 6: pure white flash blade
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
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

  // Three distinct razor-sharp crossing slash arcs centered around (35,35)
  const slashes = [
    { x0: 13, y0: 53, x1: 57, y1: 15, bow: -9, w: 3.6, ph: 0.00 }, // SW -> NE
    { x0: 15, y0: 14, x1: 56, y1: 54, bow: 8,  w: 3.4, ph: 0.33 }, // NW -> SE
    { x0: 55, y0: 27, x1: 14, y1: 42, bow: -10, w: 3.2, ph: 0.67 }, // horizontal sweeping cut
  ];

  function drawArc(sl, pulse) {
    // Keep ALL 3 arcs gracefully readable while pulsing bright silver-white in rapid 1-2-3 combo!
    const head = 0.72 + pulse * 0.28;
    const tail = (1 - pulse) * 0.22;
    const steps = 90;
    const mx = (sl.x0 + sl.x1) * 0.5;
    const my = (sl.y0 + sl.y1) * 0.5;
    const dx = sl.x1 - sl.x0, dy = sl.y1 - sl.y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;

    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tail || s > head) continue;
      const loc = (s - tail) / Math.max(0.1, head - tail);
      const t = s * 2 - 1;
      const arch = (1 - t * t) * sl.bow;
      const bx = mx + dx * 0.5 * t + nx * arch;
      const by = my + dy * 0.5 * t + ny * arch;

      // Taper sharply at both points!
      const env = Math.sin(Math.pow(loc, 0.78) * Math.PI);
      const w = sl.w * env * (0.58 + 0.52 * pulse);
      if (w < 0.38) continue;

      disc(bx, by, w, 2);
      if (w > 0.9) disc(bx, by, w * 0.75, pulse > 0.45 ? 4 : 3);
      if (w > 0.7) disc(bx + nx * 0.4, by + ny * 0.4, w * 0.48, pulse > 0.6 ? 6 : 5);
    }

    // Crisp leading spark flash on the actively striking arc!
    if (pulse > 0.55) {
      const t = head * 2 - 1;
      const arch = (1 - t * t) * sl.bow;
      const tx = mx + dx * 0.5 * t + nx * arch;
      const ty = my + dy * 0.5 * t + ny * arch;
      for (let k = -3; k <= 3; k++) {
        setPx(tx + k, ty, Math.abs(k) <= 1 ? 6 : 4);
        setPx(tx, ty + k, Math.abs(k) <= 1 ? 6 : 4);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // Draw all three crossing arcs staggered in bright 3-hit combo rhythm
    for (let i = 0; i < slashes.length; i++) {
      const dist = ((u - slashes[i].ph) % 1 + 1) % 1;
      const pulse = Math.pow(Math.max(0, Math.cos(dist * Math.PI)), 2.2) * 0.85 + 0.15;
      drawArc(slashes[i], pulse);
    }

    // Central crossing hit flash
    const cross = Math.pow(Math.abs(Math.sin(u * Math.PI * 3)), 2.5);
    disc(35, 35, 1.8 + cross * 1.5, 5);
    disc(35, 35, 1.0 + cross * 1.0, 6);
    const fl = 3 + Math.round(cross * 4);
    for (let k = -fl; k <= fl; k++) {
      setPx(35 + k, 35, Math.abs(k) < 3 ? 6 : 4);
      setPx(35, 35 + k, Math.abs(k) < 3 ? 6 : 4);
    }

    // Flying metallic glint sparks
    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.166) % 1;
      const a = (i / 6) * TAU + 0.35;
      const r = 11 + su * 14;
      setPx(35 + Math.cos(a) * r, 35 + Math.sin(a) * r, su < 0.45 ? 6 : 4);
    }

    // Crisp 1px deep steel-navy outline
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
return multislash_16bit;
},
function(){
const blastwave_16bit = (() => {
  // 爆発衝撃　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [46, 13, 18],      // 1: deep soot-crimson outline
    [110, 23, 23],     // 2: dark crimson
    [194, 45, 27],     // 3: fiery red
    [242, 106, 28],    // 4: blazing orange
    [255, 170, 38],    // 5: bright amber
    [255, 228, 94],    // 6: lemon heat
    [255, 255, 255],   // 7: incandescent white core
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.34) % 1;
    grid.fill(0);

    const cx = 35;
    const cy = 35;

    let ringR, ringThick, coreR, gather = 0;
    if (p < 0.72) {
      const k = p / 0.72;
      const ease = 1 - Math.pow(1 - k, 2.2);
      ringR = 8.0 + ease * 13.8; // max 21.8 -> keeps occ ~85%!
      ringThick = 4.6 * (1 - k * 0.56);
      coreR = 10.6 * (1 - k * 0.40);
    } else {
      const k = (p - 0.72) / 0.28;
      gather = k;
      ringR = 21.8 - k * 11.5;
      ringThick = 1.9 * (1 - k * 0.32);
      coreR = 6.2 + k * 4.4;
    }

    // 1. Sharp toothed fiery shock ring
    const steps = 180;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const spike = Math.pow(Math.abs(Math.sin(a * 6 + 0.4)), 1.5) * (p < 0.72 ? 3.2 : 1.8);
      if (p > 0.56 && p < 0.84) {
        // Sharp pointed crescent flame arcs (no rounded bean segments!)
        const arc = Math.sin(a * 8 + t * 0.45);
        if (arc < -0.25) continue;
        const taper = Math.max(0.25, Math.min(1, (arc + 0.25) * 1.4));
        const r = ringR + spike;
        const px0 = cx + Math.cos(a) * r;
        const py0 = cy + Math.sin(a) * r;
        const th = ringThick * taper;
        disc(px0, py0, th, 2);
        disc(px0, py0, Math.max(0.5, th * 0.76), 3);
        disc(px0, py0, Math.max(0.4, th * 0.5), 4);
        if (taper > 0.65) setPx(cx + Math.cos(a) * (r - th * 0.2), cy + Math.sin(a) * (r - th * 0.2), 6);
        continue;
      }
      const r = ringR + spike;
      const px0 = cx + Math.cos(a) * r;
      const py0 = cy + Math.sin(a) * r;
      const th = ringThick + (spike > 1.8 ? 0.5 : 0);
      disc(px0, py0, th, 2);
      disc(px0, py0, Math.max(0.6, th * 0.80), 3);
      disc(px0, py0, Math.max(0.5, th * 0.58), 4);
      disc(cx + Math.cos(a) * (r - th * 0.3), cy + Math.sin(a) * (r - th * 0.3), Math.max(0.5, th * 0.36), p < 0.5 ? 6 : 5);
    }

    // 2. Incandescent radial starburst core
    const maxCr = coreR + 4.4;
    const ri = Math.ceil(maxCr);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const rays = Math.pow(Math.abs(Math.cos(a * 4)), 3);
        const lim = coreR + rays * (gather > 0 ? 2.8 : 4.5);
        if (d > lim) continue;
        const f = d / Math.max(1, lim);
        let c = f < 0.38 ? 7 : f < 0.58 ? 6 : f < 0.76 ? 5 : f < 0.90 ? 4 : 3;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Flying ember sparks kept cleanly inside occ ~85%
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.18;
      const dist = p < 0.75
        ? 9 + (p / 0.75) * 16.5 + (i % 2) * 1.6
        : 25.5 - ((p - 0.75) / 0.25) * 15;
      const rSafe = Math.min(26.5, Math.max(7, dist));
      const sx = cx + Math.cos(a) * rSafe;
      const sy = cy + Math.sin(a) * rSafe;
      setPx(sx, sy, p < 0.45 ? 7 : p < 0.7 ? 6 : 4);
      if (i % 2 === 0 && p < 0.68) setPx(sx + Math.cos(a) * 1.4, sy + Math.sin(a) * 1.4, 4);
    }

    // Crisp 1px deep soot-crimson outline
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
return blastwave_16bit;
},
function(){
const healaura_16bit = (() => {
  // 回復オーラ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 54, 36],      // 1: deep forest outline
    [31, 100, 60],     // 2: dark emerald (back ribbon)
    [60, 176, 80],     // 3: lush healing green
    [136, 228, 76],    // 4: bright chartreuse
    [216, 255, 138],   // 5: pale yellow-green glow
    [255, 255, 255],   // 6: pure white sparkle core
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

  function drawRibbon(frontPass, phase, strandOffset) {
    const samples = 150;
    const cx = 35;
    const topY = 12;
    const botY = 60;

    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const ang = s * TAU * 1.85 - phase + strandOffset;
      const z = Math.sin(ang);
      if (frontPass ? z < 0 : z >= 0) continue;

      const rx = 20.5 - s * 5.0;
      const px0 = cx + Math.cos(ang) * rx;
      const py0 = botY - s * (botY - topY);
      const env = Math.sin(Math.pow(s, 0.72) * Math.PI);
      // Thinner, airy translucent-feeling light ribbons instead of chunky spring!
      const thick = (frontPass ? 2.2 : 1.5) * (0.4 + 0.65 * env);
      if (thick < 0.5) continue;

      if (frontPass) {
        disc(px0, py0, thick, 3);
        disc(px0, py0 - 0.35, Math.max(0.4, thick * 0.72), 4);
        disc(px0, py0 - 0.7, Math.max(0.35, thick * 0.45), s > 0.25 && s < 0.85 ? 6 : 5);
      } else {
        disc(px0, py0, thick, 2);
        disc(px0, py0 - 0.3, Math.max(0.35, thick * 0.5), 3);
      }
    }
  }

  function starMote(x, y, size) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 6);
    if (size >= 1) {
      setPx(ix - 1, iy, 5); setPx(ix + 1, iy, 5);
      setPx(ix, iy - 1, 5); setPx(ix, iy + 1, 5);
    }
    if (size >= 2) {
      setPx(ix - 2, iy, 4); setPx(ix + 2, iy, 4);
      setPx(ix, iy - 2, 4); setPx(ix, iy + 2, 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    drawRibbon(false, phase, 0);
    drawRibbon(false, phase, Math.PI);

    // Gentle glowing rising inner motes
    for (let i = 0; i < 8; i++) {
      const pu = (u + i * 0.125) % 1;
      const wx = 35 + Math.sin(pu * TAU * 1.5 + i * 2.1) * 9.5;
      const wy = 56 - pu * 44;
      const wr = 1.4 * Math.sin(pu * Math.PI) + 0.5;
      disc(wx, wy, wr, pu < 0.45 ? 4 : 5);
      setPx(wx, wy, 6);
    }

    drawRibbon(true, phase, 0);
    drawRibbon(true, phase, Math.PI);

    // Rising sparkling healing stars drifting free
    const motes = [
      { x: -16, ph: 0.05 }, { x: 16, ph: 0.25 }, { x: -7, ph: 0.45 },
      { x: 9, ph: 0.65 },   { x: 0, ph: 0.85 },  { x: -19, ph: 0.55 },
      { x: 19, ph: 0.15 },  { x: 4, ph: 0.35 },
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mu = (u + m.ph) % 1;
      const mx = 35 + m.x * (1 - mu * 0.22) + Math.sin(mu * TAU + i) * 2.0;
      const my = 56 - mu * 47;
      const sz = mu > 0.18 && mu < 0.78 ? (i % 2 === 0 ? 2 : 1) : 0;
      if (sz === 0) disc(mx, my, 0.8, 5);
      else starMote(mx, my, sz);
    }

    // Crisp 1px deep forest green outline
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
return healaura_16bit;
},
function(){
const levelupglow_16bit = (() => {
  // レベルアップ光　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [74, 40, 14],      // 1: deep bronze outline
    [142, 82, 20],     // 2: dark rich gold
    [212, 140, 30],    // 3: radiant gold
    [255, 202, 56],    // 4: bright blessing gold
    [255, 240, 152],   // 5: pale lemon sheen
    [255, 255, 255],   // 6: pure white flash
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

  function drawHaloHalf(cy, rx, ry, front, flashAmt) {
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      const px0 = 35 + Math.cos(a) * rx;
      const py0 = cy + z * ry;
      const th = front ? 2.0 : 1.35;
      const colRim = front ? 2 : 2;
      const colMid = flashAmt > 0.55 ? 6 : (front ? 4 : 3);
      const colTop = flashAmt > 0.35 ? 6 : 5;
      disc(px0, py0, th, colRim);
      disc(px0, py0 - 0.35, th * 0.72, colMid);
      if (front) setPx(px0, py0 - 0.8, colTop);
    }
  }

  function drawStar(x, y, sz) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 6);
    if (sz >= 1) {
      setPx(ix - 1, iy, 5); setPx(ix + 1, iy, 5);
      setPx(ix, iy - 1, 5); setPx(ix, iy + 1, 5);
    }
    if (sz >= 2) {
      setPx(ix - 2, iy, 4); setPx(ix + 2, iy, 4);
      setPx(ix, iy - 2, 4); setPx(ix, iy + 2, 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35;
    const topY = 7;
    const botY = 61;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;

    // 3 evenly spaced rising golden halos
    const rings = [0, 1, 2].map(i => {
      const ru = (u + i / 3) % 1;
      const ryPos = botY - 5 - ru * (botY - topY - 12);
      const rx = 20.5 + Math.sin(ru * Math.PI) * 3.8;
      const ry = 5.4;
      const flash = Math.pow(Math.max(0, Math.sin((ru - 0.35) * Math.PI)), 2);
      return { ryPos, rx, ry, flash, ru };
    });

    // 1. Back halves of the 3 stacked rings
    for (const r of rings) drawHaloHalf(r.ryPos, r.rx, r.ry, false, r.flash);

    // 2. Central radiant vertical golden blessing pillar
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const endFade = Math.min(ny / 0.14, (1 - ny) / 0.14, 1);
      const hw = Math.round((8.8 + pulse * 1.4) * (0.45 + 0.55 * endFade));
      const checker = (y & 1) === 0;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const rn = Math.abs(x - cx) / Math.max(1, hw);
        let c;
        if (rn < 0.32) c = 6;
        else if (rn < 0.56) c = ((x + y) & 1) === 0 ? 6 : 5;
        else if (rn < 0.78) c = checker ? 5 : 4;
        else c = 3;
        if (rn > 0.85 && ny < 0.12 && checker) continue;
        setPx(x, y, c);
      }
    }

    // 3. Front halves of the 3 stacked rings (clean occlusion over pillar!)
    for (const r of rings) drawHaloHalf(r.ryPos, r.rx, r.ry, true, r.flash);

    // 4. Twinkling golden stars ascending around the pillar (NO text!)
    const stars = [
      { x: -19, ph: 0.05 }, { x: 19, ph: 0.22 }, { x: -14, ph: 0.42 },
      { x: 15, ph: 0.58 }, { x: -22, ph: 0.75 }, { x: 22, ph: 0.90 },
      { x: -8, ph: 0.32 }, { x: 9, ph: 0.70 },
    ];
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const su = (u + s.ph) % 1;
      const sx = cx + s.x + Math.sin(su * TAU + i) * 1.4;
      const sy = botY - 8 - su * (botY - topY - 12);
      const sz = su > 0.15 && su < 0.8 ? (i % 2 === 0 ? 2 : 1) : 0;
      if (sz === 0) setPx(sx, sy, 6);
      else drawStar(sx, sy, sz);
    }

    // Crisp crown burst at apex of pillar
    const crown = pulse > 0.45 ? 2 : 1;
    drawStar(cx, topY + 2, crown);

    // 5. Crisp 1px deep bronze outline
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
return levelupglow_16bit;
}
]);
