window.pixelBatch("3551-16bit",[
function(){
const mangrove_tidal_flat_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 22, 34],      // 1: dark outline
    [82, 56, 40],      // 2: mud bank deep
    [122, 86, 60],     // 3: mud bank mid
    [156, 114, 82],    // 4: mud bank light
    [52, 92, 102],     // 5: shallow water deep
    [76, 134, 140],    // 6: shallow water mid
    [116, 178, 178],   // 7: shallow water bright
    [194, 232, 228],   // 8: ripple foam highlight
    [68, 38, 28],      // 9: root bark deep
    [110, 66, 44],     // 10: root bark mid
    [152, 96, 62],     // 11: root bark light
    [24, 66, 42],      // 12: leaf deep
    [38, 108, 56],     // 13: leaf mid
    [72, 158, 74],     // 14: leaf bright
    [136, 206, 100],   // 15: leaf highlight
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

  function archRoot(x0, y0, x1, y1, mx, my, thick, darkEdge) {
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const x = u * u * x0 + 2 * u * t * mx + t * t * x1;
      const y = u * u * y0 + 2 * u * t * my + t * t * y1;
      const r = thick * (1 - 0.35 * t);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (Math.hypot(dx, dy) <= r) {
            let c = 10;
            if (dx < -0.2 && dy < -0.2) c = 11;
            else if (dx > 0.3 || dy > 0.5) c = 9;
            if (darkEdge && dy > r - 0.6 && t > 0.25) c = 1;
            setPx(x + dx, y + dy, c);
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
    const sway = Math.round(Math.sin(ph) * 1.4);
    const sway2 = Math.round(Math.sin(ph + 1.1) * 1.2);
    grid.fill(0);

    // Cutaway mud-soil underside rim
    disc(37, 52, 27, 11, (dx, dy, d) => {
      if (dy < -1) return 0;
      const n = ((dx * 7 + dy * 13) & 3);
      if (dy > 5 || d > 0.9) return 2;
      return n === 0 ? 4 : 3;
    });

    // Shallow tidal water flat surface
    disc(37, 49, 27, 11, (dx, dy, d) => {
      if (d > 0.92 && dy > 2) return 3;
      if (dx < -16 && dy < -1 && d > 0.65) return 3;
      if (dx > 16 && dy > -3 && d > 0.68) return 2;
      if (dy < -4 && Math.abs(dx) < 15) return 7;
      if (((dx + dy) & 7) === 0 && dy < 3) return 7;
      if (d > 0.8) return 5;
      return 6;
    });

    // Small mud islet bumps on water edges
    disc(22, 46, 7, 3.2, (dx, dy) => (dy < -0.5 ? 4 : 3));
    disc(52, 47, 6, 2.8, (dx, dy) => (dy < -0.5 ? 4 : 3));
    disc(37, 43, 8, 3.4, (dx, dy) => (dy < -0.5 ? 4 : 2));

    // Expanding shallow ripples
    for (let k = 0; k < 2; k++) {
      const rp = ((t / N) + k * 0.5) % 1;
      const cx = k === 0 ? 28 : 46;
      const cy = k === 0 ? 52 : 53;
      const rx = 2.5 + rp * 8.5;
      const ry = 1.1 + rp * 3.1;
      if (rp < 0.85) {
        const col = rp < 0.48 ? 8 : 7;
        for (let a = 0; a < 28; a++) {
          const ang = (a / 28) * Math.PI * 2;
          const x = cx + Math.cos(ang) * rx;
          const y = cy + Math.sin(ang) * ry;
          if (Math.hypot((x - 37) / 24, (y - 49) / 9.2) <= 0.96) {
            setPx(x, y, col);
          }
        }
      }
    }

    // Back mangrove prop roots
    archRoot(33, 35, 24, 48, 25, 37, 1.5, true);
    archRoot(41, 35, 50, 48, 49, 37, 1.5, true);
    archRoot(36, 36, 31, 47, 32, 39, 1.3, false);

    // Thick twisted main trunk
    for (let y = 22; y <= 38; y++) {
      const cx = 37 + Math.sin((y - 22) * 0.19) * 2.2;
      const hw = 2.6 + (y - 22) * 0.09;
      for (let x = -4; x <= 4; x++) {
        if (Math.abs(x) <= hw) {
          let c = 10;
          if (x <= -1.2) c = 11;
          else if (x >= 1.2) c = 9;
          setPx(cx + x, y, c);
        }
      }
    }
    // Secondary branch reaching left and right
    archRoot(36, 26, 24, 21, 30, 22, 1.6, false);
    archRoot(38, 25, 50, 20, 44, 21, 1.6, false);

    // Signature arching front octopus prop roots into shallow water
    archRoot(35, 34, 17, 50, 20, 38, 1.8, true);
    archRoot(35, 36, 26, 54, 28, 44, 1.7, true);
    archRoot(37, 36, 37, 55, 36, 45, 1.8, true);
    archRoot(39, 36, 46, 54, 44, 43, 1.7, true);
    archRoot(39, 34, 56, 50, 52, 37, 1.8, true);

    // Water contact dark bands around roots
    const rootFeet = [[17, 50], [26, 54], [37, 55], [46, 54], [56, 50], [24, 48], [50, 48]];
    for (const [fx, fy] of rootFeet) {
      setPx(fx - 1, fy + 1, 8);
      setPx(fx, fy + 1, 5);
      setPx(fx + 1, fy + 1, 8);
    }

    // Lush layered green canopy swaying gently in breeze
    const puffs = [
      [24 + sway2, 23, 11, 7.5, 0],
      [50 + sway2, 23, 11, 7.5, 1],
      [37 + sway, 17, 14, 9.5, 2],
      [28 + sway, 15, 10, 7.2, 1],
      [46 + sway, 16, 10.5, 7.2, 0],
      [37 + sway, 22, 12, 6.5, 2],
    ];
    for (const [px, py, rx, ry, tier] of puffs) {
      disc(px, py, rx, ry, (dx, dy, d) => {
        if (d > 0.88 && ((dx + dy + tier) & 2) === 0) return 0;
        const lum = -dy / ry - dx / (rx * 2.4) + (d < 0.55 ? 0.25 : 0);
        if (lum > 0.62) return 15;
        if (lum > 0.2) return 14;
        if (lum > -0.22) return 13;
        return 12;
      });
    }
    // Crisp leaf cluster accents on canopy crest
    const glints = [
      [32 + sway, 10], [33 + sway, 10], [38 + sway, 9],
      [42 + sway, 11], [23 + sway2, 18], [48 + sway2, 18],
    ];
    for (const [gx, gy] of glints) setPx(gx, gy, 15);

    // Tiny hanging green mangrove propagules (seedlings)
    const drops = [[23 + sway2, 30], [49 + sway2, 30], [31 + sway, 28]];
    for (const [dx, dy] of drops) {
      setPx(dx, dy, 13);
      setPx(dx, dy + 1, 14);
      setPx(dx, dy + 2, 12);
    }

    flush();
    return canvas;
  };
})();
return mangrove_tidal_flat_16bit;
},
function(){
const hydrothermal_vent_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 16, 28],      // 1: dark outline
    [40, 42, 58],      // 2: seabed rock deep
    [62, 66, 86],      // 3: seabed rock mid
    [90, 96, 118],     // 4: seabed rock light
    [122, 130, 154],   // 5: seabed highlight
    [34, 34, 46],      // 6: chimney soot deep
    [56, 56, 72],      // 7: chimney mid
    [88, 86, 102],     // 8: chimney light
    [128, 120, 134],   // 9: mineral rim pale
    [226, 98, 38],     // 10: vent glow deep orange
    [255, 178, 66],    // 11: vent glow amber
    [28, 26, 38],      // 12: dark smoke core
    [48, 46, 62],      // 13: dark smoke mid
    [76, 74, 92],      // 14: smoke outer rim
    [224, 244, 255],   // 15: crisp white bubble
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

  function chimney(cx, baseY, topY, baseW, topW) {
    const h = baseY - topY;
    for (let y = topY; y <= baseY; y++) {
      const k = (y - topY) / h;
      const hw = topW + (baseW - topW) * Math.pow(k, 0.85) + Math.sin(k * 10) * 1.1;
      for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
        const u = x / Math.max(1, hw);
        let c = 7;
        if (u < -0.45) c = 8;
        else if (u > 0.32) c = 6;
        if (y < topY + 5 && u < -0.15) c = 9;
        if (y % 7 === 0 && Math.abs(u) < 0.72) c = 6;
        if (y % 9 === 3 && u > -0.6 && u < -0.1) c = 9;
        setPx(cx + x, y, c);
      }
    }
    // Vent crater rim and glowing throat
    disc(cx, topY, topW + 0.8, 2.6, (dx, dy, d) => {
      if (d < 0.58) return dy > 0 ? 11 : 10;
      return dy < 0 ? 9 : 6;
    });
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
    grid.fill(0);

    // Rising billowing dark thermal smoke plume behind crater rim
    for (let i = 0; i < 9; i++) {
      const p = ((t / N) + i / 9) % 1;
      const sx = 37 + Math.sin(p * Math.PI * 2.5 + i * 1.1) * (1.8 + p * 5.2) + p * 2.4;
      const sy = 31 - p * 24;
      const r = 3.2 + Math.sin(p * Math.PI) * 3.8 + p * 1.4;
      if (sy > 5) {
        disc(sx, sy, r * 1.1, r * 0.88, (dx, dy, d) => {
          if (d > 0.72 && dy < 0 && dx < 0) return 14;
          if (d > 0.65) return 13;
          return 12;
        });
      }
    }
    // Secondary small smoke puff from side chimney
    for (let i = 0; i < 4; i++) {
      const p = ((t / N) + i / 4 + 0.12) % 1;
      const sx = 22 + Math.sin(p * Math.PI * 2 + i) * 2.2 - p * 1.5;
      const sy = 41 - p * 16;
      const r = 1.9 + p * 2.4;
      disc(sx, sy, r, r * 0.85, (dx, dy, d) => (d > 0.65 ? 14 : 13));
    }

    // Dark rocky seafloor mound base
    disc(37, 56, 26, 9, (dx, dy, d) => {
      if (dy < -1) return 0;
      if (d > 0.86 || dy > 5) return 2;
      if (dy < 1 && dx < 5) return 4;
      return 3;
    });
    disc(37, 54, 25, 8.5, (dx, dy, d) => {
      const crag = Math.sin(dx * 0.36) * 0.8;
      if (d + crag * 0.04 > 0.98) return 0;
      if (dy < -3.5 && dx < 12) return 5;
      if (dy < -1) return 4;
      if (dy > 3) return 2;
      return 3;
    });

    // Side rock buttresses
    disc(19, 53, 8, 5, (dx, dy) => (dy < -1.5 && dx < 1 ? 5 : dy > 1.5 ? 2 : 3));
    disc(55, 53, 9, 5.5, (dx, dy) => (dy < -1.5 && dx < 0 ? 4 : dy > 1 ? 2 : 3));

    // Three black-smoker chimneys
    chimney(22, 54, 42, 4.8, 2.4);
    chimney(51, 55, 44, 5.2, 2.6);
    chimney(37, 55, 32, 8.2, 4.2);

    // Subtle glowing fissure pulse at main throat
    const pulse = (Math.sin(ph * 2) > 0.15) ? 11 : 10;
    setPx(36, 32, pulse);
    setPx(37, 32, 11);
    setPx(38, 32, pulse);
    setPx(37, 33, 10);

    // Continuous small crisp white bubbles rising upward
    const bubbles = [
      [31, 0.00, 1.3], [44, 0.22, 1.6], [35, 0.44, 1.1],
      [41, 0.61, 1.4], [25, 0.78, 1.1], [48, 0.33, 1.2],
      [39, 0.88, 1.0],
    ];
    for (const [bx0, off, br] of bubbles) {
      const p = ((t / N) + off) % 1;
      const by = 43 - p * 35;
      const bx = bx0 + Math.sin(p * Math.PI * 3 + off * 9) * 2.2;
      if (by > 5 && by < 52) {
        if (br > 1.3) {
          setPx(bx, by, 15);
          setPx(bx + 1, by, 15);
          setPx(bx, by + 1, 15);
          setPx(bx + 1, by + 1, 5);
        } else {
          setPx(bx, by, 15);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return hydrothermal_vent_16bit;
},
function(){
const frozen_waterfall_wall_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 24, 40],      // 1: dark outline
    [54, 58, 76],      // 2: cliff rock deep
    [82, 88, 110],     // 3: cliff rock mid
    [118, 126, 148],   // 4: cliff rock light
    [38, 92, 152],     // 5: ice deep blue
    [76, 152, 214],    // 6: ice mid blue
    [136, 210, 248],   // 7: ice bright cyan
    [206, 242, 255],   // 8: ice pale frost
    [255, 255, 255],   // 9: pure white specular / sheen
    [164, 214, 240],   // 10: mist cool rim
    [226, 248, 255],   // 11: cold mist bright
    [34, 62, 108],     // 12: deep chasm shadow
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

  const icicles = [
    [19, 16, 46, 3.6], [24, 14, 53, 4.4], [29, 13, 48, 3.8],
    [34, 12, 57, 4.8], [40, 12, 55, 4.6], [46, 13, 49, 4.0],
    [51, 14, 52, 4.0], [56, 17, 44, 3.2],
    [21, 20, 41, 2.8], [31, 18, 52, 3.0], [43, 17, 54, 3.2],
    [53, 19, 42, 2.6],
  ];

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
    const sweep = -10 + (t / N) * 86;
    grid.fill(0);

    // Tall craggy dark gray rock cliff wall
    for (let y = 10; y <= 60; y++) {
      const k = (y - 10) / 50;
      const half = 22 + Math.sin(k * 3.1) * 3.2 + (k > 0.72 ? (k - 0.72) * 18 : 0);
      const xL = Math.round(37 - half);
      const xR = Math.round(37 + half);
      for (let x = xL; x <= xR; x++) {
        if (y < 14 && (x < 19 || x > 55)) continue;
        if (y > 57 && Math.abs(x - 37) > 22) continue;
        let c = 3;
        if (x < xL + 4 || (y < 15 && x < 42)) c = 4;
        if (x > xR - 5 || y > 52) c = 2;
        if (((x * 5 + y * 3) & 15) === 0) c = 2;
        if (y === 12 || y === 13) c = 8;
        setPx(x, y, c);
      }
    }

    // Thick snowy crest cap draped across the cliff top
    disc(37, 13, 21, 5.2, (dx, dy, d) => {
      if (dy > 2.2) return 7;
      if (dy < -1.0 || d < 0.55) return 9;
      return 8;
    });
    disc(22, 16, 8, 4.2, (dx, dy) => (dy < 0 ? 9 : 8));
    disc(52, 16, 8, 4.2, (dx, dy) => (dy < 0 ? 9 : 7));

    // Frozen basin slab at foot of waterfall
    disc(37, 58, 24, 6.2, (dx, dy, d) => {
      if (dy > 2.6) return 2;
      if (d > 0.85) return 5;
      if (dy < -1.2) return 8;
      return 6;
    });

    // Deep vertical ice recess backdrop behind columns
    for (let y = 16; y <= 55; y++) {
      for (let x = 18; x <= 56; x++) {
        setPx(x, y, (x < 21 || x > 53) ? 12 : 5);
      }
    }

    // Huge overlapping ice pillars with sliding diagonal white sheen
    for (const [cx, topY, botY, w] of icicles) {
      const h = botY - topY;
      for (let y = topY; y <= botY; y++) {
        const k = (y - topY) / h;
        const hw = Math.max(0.5, w * (1 - 0.72 * Math.pow(k, 1.35)) + Math.sin(k * 9 + cx) * 0.45);
        for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
          const px = Math.round(cx + x);
          const u = x / Math.max(1, hw);
          let c = 6;
          if (u < -0.35) c = 8;
          else if (u < 0.05) c = 7;
          else if (u > 0.5) c = 5;
          if (y < topY + 4 && u < 0.2) c = 9;
          // Diagonal sweeping white specular gloss across pillars
          const diag = (px + (y - 12) * 0.68) - sweep;
          if (Math.abs(diag) < 2.2) c = 9;
          else if (Math.abs(diag) < 4.0 && c !== 5) c = 8;
          setPx(px, y, c);
        }
      }
      // Dark crevice separator along right side of each icicle base
      for (let y = topY + 3; y <= Math.min(botY - 3, topY + 26); y++) {
        setPx(Math.round(cx + w * 0.92), y, 12);
      }
    }

    // Fine white-blue cold mist drifting across bottom edge
    for (let i = 0; i < 6; i++) {
      const p = ((t / N) + i / 6) % 1;
      const mx = 18 + p * 38;
      const my = 56 - Math.sin(p * Math.PI) * 5.0 + (i % 2) * 2.0;
      const r = 2.6 + Math.sin(p * Math.PI) * 2.6;
      disc(mx, my, r * 1.35, r * 0.72, (dx, dy, d) => (dy < 0 || d < 0.55 ? 11 : 10));
    }

    flush();
    return canvas;
  };
})();
return frozen_waterfall_wall_16bit;
},
function(){
const tide_pool_rocks_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 16, 26],      // 1: dark outline
    [42, 34, 38],      // 2: wet rock deep
    [68, 56, 60],      // 3: wet rock mid
    [102, 86, 88],     // 4: wet rock light
    [154, 146, 150],   // 5: wet rock sheen glint
    [24, 96, 128],     // 6: pool deep teal
    [46, 154, 186],    // 7: pool clear mid
    [104, 212, 232],   // 8: pool bright shallow
    [216, 248, 255],   // 9: water ripple light
    [156, 36, 44],     // 10: starfish shade
    [232, 68, 62],     // 11: starfish bright red
    [255, 166, 134],   // 12: starfish dot highlight
    [48, 124, 72],     // 13: tiny moss kelp tuft
    [98, 178, 96],     // 14: moss light
    [255, 255, 255],   // 15: wet rock sparkle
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
    grid.fill(0);

    // Oblique top-down wet rocky mound silhouette
    disc(37, 43, 28, 17, (dx, dy, d) => {
      if (dy < 0) return 0;
      return d > 0.85 || dy > 10 ? 2 : 3;
    });
    disc(37, 37, 28, 19, (dx, dy, d) => {
      const lump = Math.sin(dx * 0.25 + dy * 0.14) * 0.08 + Math.cos(dx * 0.16 - dy * 0.22) * 0.06;
      if (d + lump > 0.99) return 0;
      if (d > 0.86 || (dy > 9 && dx > -8)) return 2;
      if (dy < -8 && dx < 12) return 4;
      return ((dx + dy) & 7) === 0 ? 4 : 3;
    });

    // Raised wet boulder ridges wrapping the tide pool basin
    const boulders = [
      [18, 30, 10, 8], [32, 21, 13, 6.5], [52, 26, 11, 7.5],
      [56, 41, 9, 8.5], [18, 44, 10, 7.5],
    ];
    for (const [bx, by, rx, ry] of boulders) {
      disc(bx, by, rx, ry, (dx, dy, d) => {
        if (dy < -ry * 0.35 && dx < rx * 0.3) return 5;
        if (dy < 0 && dx < rx * 0.5) return 4;
        if (d > 0.78 || dy > ry * 0.35) return 2;
        return 3;
      });
    }

    // Recessed tide pool clear seawater hollow
    disc(37, 39, 17.5, 11.2, (dx, dy, d) => {
      const wob = Math.sin(dx * 0.32 - dy * 0.24) * 0.05;
      if (d + wob > 1.0) return 0;
      if (d > 0.87 && dy < 0) return 2;
      if (d > 0.82) return 6;
      if (d > 0.45 && dy > -1) return 7;
      return 8;
    });
    // Smooth dark bottom pebble spots seen through clear water
    disc(30, 42, 3, 2, () => 6);
    disc(46, 36, 2.5, 1.8, () => 6);

    // Small moss accents tucked on damp rocks
    disc(22, 24, 3.2, 2, (dx, dy) => (dy < 0 ? 14 : 13));
    disc(50, 22, 2.8, 1.8, (dx, dy) => (dy < 0 ? 14 : 13));

    // Tiny vivid red starfish sitting clearly inside the pool
    const sx = 36, sy = 40;
    for (let a = 0; a < 5; a++) {
      const ang = -Math.PI / 2 + a * (Math.PI * 2 / 5);
      for (let r = 0; r <= 6.2; r += 0.5) {
        const px = sx + Math.cos(ang) * r;
        const py = sy + Math.sin(ang) * r * 0.72;
        const thick = r < 2.2 ? 1.8 : 1.0 - (r - 2.2) * 0.14;
        disc(px, py, Math.max(0.6, thick), Math.max(0.6, thick * 0.85), (dx, dy) => {
          return dy > 0.3 ? 10 : 11;
        });
      }
    }
    setPx(sx, sy, 12);
    setPx(sx - 2, sy - 1, 12);
    setPx(sx + 2, sy - 1, 12);
    setPx(sx, sy - 3, 12);

    // Animated circular light ripples gliding over water
    for (let k = 0; k < 2; k++) {
      const rp = ((t / N) + k * 0.5) % 1;
      const rx = 2.4 + rp * 11.5;
      const ry = 1.6 + rp * 7.0;
      if (rp < 0.86) {
        const col = rp < 0.52 ? 9 : 8;
        for (let i = 0; i < 34; i++) {
          const ang = (i / 34) * Math.PI * 2;
          const x = 39 + Math.cos(ang) * rx;
          const y = 37 + Math.sin(ang) * ry;
          if (Math.hypot((x - 37) / 15.8, (y - 39) / 9.8) <= 0.96) {
            if ((i + t) % 3 !== 0) setPx(x, y, col);
          }
        }
      }
    }

    // Wet rock surface specular sparkle glint
    const glintOn = Math.sin(ph) > 0.25;
    const glint2 = Math.cos(ph * 1.0) > 0.35;
    setPx(17, 25, glintOn ? 15 : 5);
    setPx(18, 25, 5);
    setPx(30, 18, glint2 ? 15 : 5);
    setPx(31, 18, 5);
    setPx(51, 23, glintOn ? 15 : 5);

    flush();
    return canvas;
  };
})();
return tide_pool_rocks_16bit;
},
function(){
const crystal_cliff_ridge_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 14, 34],      // 1: dark outline
    [48, 30, 68],      // 2: cliff purple deep
    [76, 48, 102],     // 3: cliff purple mid
    [110, 74, 140],    // 4: cliff purple light
    [52, 92, 178],     // 5: cyan crystal deep
    [76, 174, 236],    // 6: cyan crystal mid
    [146, 228, 255],   // 7: cyan crystal bright
    [98, 42, 152],     // 8: violet crystal deep
    [164, 82, 226],    // 9: violet crystal mid
    [224, 156, 255],   // 10: violet crystal bright
    [255, 255, 255],   // 11: pure white ridge glint
    [214, 248, 255],   // 12: pale mote glow
    [32, 20, 48],      // 13: dark crevice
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

  function crystal(x0, y0, angle, len, width, baseCol, glint) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const nx = -dy, ny = dx;
    const tipStart = len * 0.72;
    for (let s = 0; s <= len; s += 0.45) {
      const k = s > tipStart ? 1 - (s - tipStart) / (len - tipStart) : 1;
      const hw = width * k;
      for (let w = -hw; w <= hw; w += 0.45) {
        const u = w / Math.max(0.1, width);
        let c = baseCol + 1;
        if (u < -0.25) c = baseCol + 2;
        else if (u > 0.25) c = baseCol;
        if (s > tipStart && u < 0.1) c = glint ? 11 : baseCol + 2;
        if (Math.abs(u + 0.05) < 0.18 && s > len * 0.15) {
          c = glint ? 11 : baseCol + 2;
        }
        setPx(x0 + dx * s + nx * w, y0 + dy * s + ny * w, c);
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

  const prisms = [
    [22, 46, -2.05, 19, 3.6, 8],
    [29, 38, -1.72, 26, 4.6, 5],
    [39, 35, -1.35, 29, 5.0, 5],
    [48, 40, -1.05, 23, 4.2, 8],
    [52, 49, -0.78, 17, 3.2, 5],
    [34, 48, -1.52, 16, 3.4, 8],
    [44, 51, -1.16, 14, 3.0, 5],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const active = Math.floor((t / N) * prisms.length) % prisms.length;
    grid.fill(0);

    // Rugged dark purple cliff slope base
    disc(37, 52, 26, 12, (dx, dy, d) => {
      if (dy > 6 || d > 0.88) return 2;
      if (dy < -3 && dx < 10) return 4;
      return 3;
    });
    disc(26, 46, 14, 10, (dx, dy) => (dy < -3 ? 4 : dy > 2 ? 2 : 3));
    disc(46, 47, 15, 11, (dx, dy) => (dy < -3 ? 4 : dy > 2 ? 2 : 3));
    disc(37, 40, 14, 9, (dx, dy) => (dy < -3 ? 4 : 3));

    // Dark recessed cliff fractures
    for (let i = 0; i < 12; i++) {
      setPx(22 + i, 54 + Math.sin(i * 0.7) * 1.6, 13);
      setPx(38 + i, 57 - i * 0.25, 13);
    }

    // Hexagonal crystal columns with sequential gleaming ridges
    for (let i = 0; i < prisms.length; i++) {
      const [x0, y0, ang, len, w, bc] = prisms[i];
      const glint = (i === active || i === (active + 1) % prisms.length);
      crystal(x0, y0, ang, len, w, bc, glint);
    }

    // Small rock shelf overlapping crystal bases
    disc(27, 52, 9, 4.5, (dx, dy) => (dy < -1 ? 4 : 2));
    disc(48, 53, 8, 4.2, (dx, dy) => (dy < -1 ? 3 : 2));

    // Star sparkle flash on currently active crystal tip
    const ap = prisms[active];
    const tx = ap[0] + Math.cos(ap[2]) * (ap[3] * 0.86);
    const ty = ap[1] + Math.sin(ap[2]) * (ap[3] * 0.86);
    setPx(tx, ty, 11);
    setPx(tx - 1, ty, 11);
    setPx(tx + 1, ty, 11);
    setPx(tx, ty - 1, 11);
    setPx(tx, ty + 1, 11);

    // Two softly floating crystal light motes
    const m1x = 20 + Math.sin(ph) * 2.2;
    const m1y = 20 + Math.cos(ph * 1.0) * 3.0;
    const m2x = 56 + Math.cos(ph) * 2.0;
    const m2y = 24 + Math.sin(ph * 1.0) * 2.8;
    setPx(m1x, m1y, 11);
    setPx(m1x + 1, m1y, 12);
    setPx(m2x, m2y, 11);
    setPx(m2x, m2y + 1, 12);

    flush();
    return canvas;
  };
})();
return crystal_cliff_ridge_16bit;
},
function(){
const cenote_sinkhole_16bit = (() => {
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
    [104, 96, 86],     // 2: limestone deep
    [152, 140, 124],   // 3: limestone mid
    [198, 186, 166],   // 4: limestone bright
    [24, 68, 42],      // 5: grass deep
    [42, 118, 58],     // 6: grass mid
    [82, 170, 76],     // 7: grass bright
    [142, 214, 102],   // 8: grass highlight
    [16, 76, 126],     // 9: cenote deep blue
    [32, 144, 198],    // 10: cenote vivid blue
    [82, 214, 240],    // 11: cenote crystal cyan
    [176, 246, 255],   // 12: water ring light
    [255, 255, 255],   // 13: sunbeam crisp white
    [76, 68, 62],      // 14: inner rock wall shadow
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
    const sway = Math.round(Math.sin(ph) * 0.9);
    grid.fill(0);

    // Cutaway limestone outer cliff body joined smoothly up to grass plateau
    for (let x = 10; x <= 64; x++) {
      const u = (x - 37) / 27;
      if (Math.abs(u) > 0.99) continue;
      const vMax = Math.sqrt(Math.max(0, 1 - u * u));
      const yTop = Math.round(32 + vMax * 14);
      const yBot = Math.round(43 + vMax * 17);
      for (let y = yTop; y <= yBot; y++) {
        let c = 3;
        if (y > yBot - 4) c = 2;
        else if (x < 24) c = 4;
        else if (x > 50) c = 2;
        else if (((x + y) & 7) === 0) c = 4;
        setPx(x, y, c);
      }
    }

    // Upper grass plateau rim around sinkhole mouth
    disc(37, 32, 27, 17, (dx, dy, d) => {
      const wob = Math.sin(dx * 0.3) * 0.04;
      if (d + wob > 0.99) return 0;
      if (d > 0.88 && dy > 2) return 5;
      if (dy < -6 && dx < 12) return 8;
      if (dy < 0) return 7;
      return 6;
    });

    // Inner vertical limestone sinkhole cavity walls
    disc(37, 32, 19.5, 12.2, (dx, dy, d) => {
      if (d > 0.92) return 4;
      if (dy < 2) return (dx > 5 ? 14 : 3);
      return 2;
    });

    // Deeper shaded vertical wall rim
    for (let y = 26; y <= 41; y++) {
      for (let x = 19; x <= 55; x++) {
        if (Math.hypot((x - 37) / 18.8, (y - 32) / 11.4) <= 1.0 && y > 24) {
          if (Math.hypot((x - 37) / 17.5, (y - 38) / 10.2) > 1.0) {
            setPx(x, y, (x < 30 ? 3 : x > 45 ? 14 : 2));
          }
        }
      }
    }

    // Glowing turquoise blue cenote pool deep inside the hole
    disc(37, 38, 17.2, 9.6, (dx, dy, d) => {
      if (d > 0.96) return 9;
      if (d > 0.68) return 10;
      return 11;
    });

    // Shimmering animated light rings on pool surface
    for (let k = 0; k < 2; k++) {
      const rp = ((t / N) + k * 0.5) % 1;
      const rx = 3 + rp * 11;
      const ry = 1.6 + rp * 5.6;
      if (rp < 0.85) {
        const col = rp < 0.45 ? 13 : 12;
        for (let i = 0; i < 30; i++) {
          const ang = (i / 30) * Math.PI * 2;
          const x = 39 + Math.cos(ang) * rx;
          const y = 39 + Math.sin(ang) * ry;
          if (Math.hypot((x - 37) / 16.0, (y - 38) / 8.8) <= 0.94 && (i + t) % 2 === 0) {
            setPx(x, y, col);
          }
        }
      }
    }

    // Diagonal crisp white sunbeam slanting into the pool (pixel-dithered opaque beam)
    const beamShift = Math.sin(ph) * 1.1;
    for (let y = 14; y <= 40; y++) {
      const k = (y - 14) / 26;
      const bx = 26 + k * 14 + beamShift;
      const hw = 2.6 + k * 3.0;
      for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
        if (y < 23 && Math.abs(x - bx) > hw * 0.72) continue;
        if (y > 23 && Math.hypot((x - 37) / 18.8, (y - 33) / 12.2) > 1.0) continue;
        if (((x + y + (t >> 1)) & 1) === 0 || (Math.abs(x - bx) < 1.2 && k > 0.35)) {
          setPx(x, y, y > 33 ? 13 : 12);
        }
      }
    }

    // Grass tufts + dangling green vines around the upper lip
    const vineXs = [23, 29, 36, 44, 50];
    const vineLens = [9, 12, 7, 11, 8];
    for (let i = 0; i < vineXs.length; i++) {
      const vx = vineXs[i];
      const vy0 = 20 + Math.round(Math.abs(vx - 37) * 0.25);
      for (let j = 0; j < vineLens[i]; j++) {
        const dx = j > 3 ? sway * (i % 2 === 0 ? 1 : -1) : 0;
        setPx(vx + dx, vy0 + j, j % 2 === 0 ? 7 : 6);
        if (j === 3 || j === 6) setPx(vx + dx + 1, vy0 + j, 8);
      }
    }
    const tufts = [[15, 29], [20, 20], [54, 21], [59, 31], [27, 45], [47, 45]];
    for (const [tx, ty] of tufts) {
      disc(tx, ty, 3.2, 2.2, (dx, dy) => (dy < 0 ? 8 : 6));
    }

    flush();
    return canvas;
  };
})();
return cenote_sinkhole_16bit;
},
function(){
const sunken_wreck_seabed_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 20, 30],      // 1: dark outline
    [146, 122, 82],    // 2: sand deep
    [196, 170, 120],   // 3: sand mid
    [234, 212, 162],   // 4: sand light
    [76, 48, 30],      // 5: hull timber deep
    [118, 76, 46],     // 6: hull timber mid
    [158, 108, 66],    // 7: hull timber light
    [42, 34, 34],      // 8: broken hull dark gap
    [66, 78, 92],      // 9: sea rock deep
    [104, 118, 134],   // 10: sea rock light
    [24, 92, 62],      // 11: seaweed deep
    [48, 152, 92],     // 12: seaweed mid
    [112, 212, 128],   // 13: seaweed bright
    [216, 246, 255],   // 14: bubble crisp white
    [255, 255, 255],   // 15: bubble highlight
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

  function seaweed(bx, by, h, phase, ph) {
    for (let j = 0; j < h; j++) {
      const k = j / h;
      const sx = bx + Math.sin(ph + phase + k * 3.1) * (2.6 * k);
      const sy = by - j;
      const col = j % 3 === 0 ? 13 : j > h * 0.65 ? 12 : 11;
      setPx(sx, sy, col);
      setPx(sx + (k < 0.7 ? 1 : 0), sy, col === 13 ? 12 : col);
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
    grid.fill(0);

    // Bright sandy seabed diorama base
    disc(37, 52, 27, 10, (dx, dy, d) => {
      if (dy > 5 || d > 0.9) return 2;
      if (dy < -2 && Math.sin(dx * 0.28) > -0.2) return 4;
      return 3;
    });

    // Broken tilted wooden mast sticking up from hull
    for (let s = 0; s <= 26; s += 0.6) {
      const mx = 34 + s * 0.22;
      const my = 46 - s;
      setPx(mx - 1, my, 7);
      setPx(mx, my, 6);
      setPx(mx + 1, my, 5);
    }
    // Tilted snapped crossbeam spar
    for (let s = -9; s <= 9; s += 0.6) {
      setPx(38 + s, 30 + s * 0.35, 6);
      setPx(38 + s, 31 + s * 0.35, 5);
    }

    // Tilted sunken wooden ship hull half buried in sand
    for (let u = -20; u <= 20; u += 0.7) {
      const curve = (u * u) / 60;
      const tilt = u * 0.26;
      const x = 37 + u;
      const topY = 39 + tilt + (u < -14 ? (u + 14) * 0.9 : 0);
      const botY = 53 + tilt * 0.35 - curve * 0.55;
      for (let y = Math.round(topY); y <= Math.round(botY); y++) {
        if (y > 54) continue;
        // Plank banding & broken rib gap
        let c = 6;
        if (y < topY + 2) c = 7;
        else if ((y - Math.round(topY)) % 4 === 0) c = 5;
        if (u > 1 && u < 11 && y > topY + 2 && y < topY + 9) c = 8;
        // Exposed curved hull rib posts inside gap
        if (u > 2 && u < 10 && Math.abs((u - 3) % 3) < 0.7 && y > topY + 2 && y < topY + 9) c = 7;
        // Portholes on intact left bow
        if ((Math.hypot(u + 10, y - (topY + 6)) < 2.2) || (Math.hypot(u + 3, y - (topY + 7)) < 2.0)) c = 8;
        setPx(x, y, c);
      }
    }

    // Sand drift banking over the buried lower hull edge
    disc(46, 53, 14, 5, (dx, dy) => (dy < -1 ? 4 : dy > 2 ? 2 : 3));
    disc(24, 53, 12, 4.5, (dx, dy) => (dy < -1 ? 4 : 3));

    // Small seabed rocks beside wreck
    disc(18, 49, 5.5, 4, (dx, dy) => (dy < -1 && dx < 1 ? 10 : 9));
    disc(55, 49, 6, 4.2, (dx, dy) => (dy < -1 && dx < 1 ? 10 : 9));

    // Swaying green seaweed fronds beside rock & hull
    seaweed(16, 48, 16, 0.0, ph);
    seaweed(20, 49, 13, 1.4, ph);
    seaweed(53, 47, 17, 0.8, ph);
    seaweed(57, 49, 12, 2.2, ph);

    // Fine white rising air bubbles escaping hull gap
    const bubbles = [
      [41, 0.00, 1.4], [43, 0.25, 1.0], [39, 0.50, 1.2],
      [44, 0.70, 1.0], [42, 0.86, 1.5],
    ];
    for (const [bx0, off, br] of bubbles) {
      const p = ((t / N) + off) % 1;
      const by = 43 - p * 33;
      const bx = bx0 + Math.sin(p * Math.PI * 3 + off * 7) * 2.0;
      if (by > 6) {
        setPx(bx, by, 15);
        if (br > 1.2) {
          setPx(bx + 1, by, 14);
          setPx(bx, by + 1, 14);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return sunken_wreck_seabed_16bit;
},
function(){
const canyon_stone_bridge_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 26],      // 1: dark outline
    [104, 42, 34],     // 2: red canyon deep
    [154, 68, 46],     // 3: red canyon mid
    [198, 102, 62],    // 4: red canyon light
    [234, 152, 92],    // 5: sunlit sandstone crest
    [250, 200, 138],   // 6: moving warm sun patch
    [72, 32, 28],      // 7: shadow chasm rock
    [206, 224, 240],   // 8: canyon mist soft blue-white
    [244, 250, 255],   // 9: canyon mist bright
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
    const sunX = 18 + (t / N) * 40;
    grid.fill(0);

    // Canyon chasm mist flowing calmly below the natural arch bridge (back layer)
    for (let i = 0; i < 6; i++) {
      const p = ((t / N) + i / 6) % 1;
      const mx = 22 + p * 30;
      const my = 44 + Math.sin(p * Math.PI * 2 + i) * 2.5;
      disc(mx, my, 7.0, 2.8, (dx, dy) => (dy < 0 ? 9 : 8));
    }

    // Solid canyon rock floor spanning between both cliffs at base
    for (let y = 52; y <= 60; y++) {
      for (let x = 14; x <= 60; x++) {
        const k = (y - 52) / 8;
        let c = y < 54 ? 3 : y > 57 ? 7 : 2;
        if (Math.abs(x - 37) < 10 && y < 54) c = 7;
        if (k > 0.7 && (x < 18 || x > 56)) continue;
        setPx(x, y, c);
      }
    }

    // Left steep stratified canyon cliff pillar
    for (let y = 16; y <= 60; y++) {
      const k = (y - 16) / 44;
      const innerX = 28 - Math.sin(k * 2.1) * 3.5 + (y > 46 ? (y - 46) * 0.25 : 0);
      const outerX = 12 + (k < 0.2 ? (0.2 - k) * 14 : 0) - Math.sin(k * 2.4) * 1.6;
      for (let x = Math.round(outerX); x <= Math.round(innerX); x++) {
        let c = 3;
        const band = ((y + Math.round(x * 0.08)) % 9);
        if (band < 2) c = 4;
        else if (band > 6) c = 2;
        if (y < 20) c = 5;
        if (x > innerX - 3) c = 7;
        if (Math.abs(x - sunX) < 6 && y < 34 && band < 4) c = 6;
        setPx(x, y, c);
      }
    }

    // Right steep stratified canyon cliff pillar
    for (let y = 15; y <= 60; y++) {
      const k = (y - 15) / 45;
      const innerX = 46 + Math.sin(k * 2.2) * 3.5 - (y > 46 ? (y - 46) * 0.25 : 0);
      const outerX = 62 - (k < 0.2 ? (0.2 - k) * 14 : 0) + Math.sin(k * 2.5) * 1.6;
      for (let x = Math.round(innerX); x <= Math.round(outerX); x++) {
        let c = 3;
        const band = ((y - Math.round(x * 0.08)) % 9 + 9) % 9;
        if (band < 2) c = 4;
        else if (band > 6) c = 2;
        if (y < 19) c = 5;
        if (x < innerX + 3) c = 7;
        if (Math.abs(x - sunX) < 6 && y < 34 && band < 4) c = 6;
        setPx(x, y, c);
      }
    }

    // Natural thin spanning sandstone arch bridge connecting both cliffs
    for (let x = 20; x <= 54; x++) {
      const u = (x - 37) / 17;
      const topY = 21 + u * u * 3.8 + Math.sin(x * 0.38) * 0.6;
      const thick = 4.6 + u * u * 7.2;
      for (let y = Math.round(topY); y <= Math.round(topY + thick); y++) {
        let c = 3;
        if (y < topY + 2) c = Math.abs(x - sunX) < 7 ? 6 : 5;
        else if (y < topY + 3.5) c = 4;
        else if (y > topY + thick - 2.2) c = 7;
        else if (Math.abs(u) > 0.65 && (y % 4 === 0)) c = 2;
        setPx(x, y, c);
      }
    }

    // Front wispy fog ribbon gliding across chasm floor under the arch
    for (let i = 0; i < 4; i++) {
      const p = ((t / N) + i / 4 + 0.15) % 1;
      const mx = 26 + p * 22;
      const my = 49 + Math.cos(ph + i * 1.6) * 1.6;
      disc(mx, my, 6.2, 2.3, (dx, dy) => (dy < 0 ? 9 : 8));
    }

    // Floor connecting shadow rocks at base
    disc(22, 58, 12, 4.2, (dx, dy) => (dy < -1 ? 3 : 2));
    disc(52, 58, 12, 4.2, (dx, dy) => (dy < -1 ? 3 : 2));

    flush();
    return canvas;
  };
})();
return canyon_stone_bridge_16bit;
},
function(){
const meteor_impact_basin_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 28],      // 1: dark outline
    [94, 42, 34],      // 2: crater soil deep
    [138, 66, 48],     // 3: crater soil mid
    [182, 98, 68],     // 4: crater rim bright
    [216, 138, 96],    // 5: sunlit ridge / dust
    [66, 30, 28],      // 6: inner pit deep shadow
    [52, 62, 86],      // 7: meteor rock dark
    [90, 114, 148],    // 8: meteor rock mid
    [92, 198, 240],    // 9: glowing blue crack mid
    [176, 240, 255],   // 10: glowing blue-white pulse
    [255, 255, 255],   // 11: core peak white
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
    const pulse = Math.sin(ph * 2);
    grid.fill(0);

    // Outer raised crater basin cutaway rim
    disc(37, 45, 28, 15, (dx, dy, d) => {
      if (dy < -2) return 0;
      if (dy > 9 || d > 0.9) return 2;
      return ((dx + dy) & 7) === 0 ? 4 : 3;
    });

    // Raised reddish-brown crater outer slope
    disc(37, 36, 28, 17, (dx, dy, d) => {
      const wob = Math.sin(dx * 0.28 + dy * 0.16) * 0.04;
      if (d + wob > 0.99) return 0;
      if (d > 0.85 && dy > 2) return 2;
      if (d > 0.62 && d < 0.86) {
        if (dy < -3 && dx < 12) return 5;
        if (dy < 3) return 4;
        return 3;
      }
      return 3;
    });

    // Hollowed recessed crater bowl with ejecta rays
    disc(37, 36, 17.5, 10.6, (dx, dy, d) => {
      if (d > 0.92 && dy > 0) return 5;
      if (d > 0.84) return dy < 0 ? 6 : 4;
      if (d > 0.56) return dy < -1 ? 6 : 2;
      return pulse > 0.2 ? 9 : 6;
    });

    // Subtle rim notch ridges + small ejecta boulders
    const boulders = [[15, 34], [58, 33], [22, 47], [51, 46], [30, 21]];
    for (const [bx, by] of boulders) {
      disc(bx, by, 2.8, 2.0, (dx, dy) => (dy < 0 ? 5 : 2));
    }

    // Center embedded glowing blue-white meteor chunk
    disc(37, 35, 8.2, 6.8, (dx, dy, d) => {
      const jag = Math.sin(dx * 0.7 - dy * 0.5) * 0.1;
      if (d + jag > 0.98) return 0;
      const crack = Math.abs(dx + dy * 0.6) < 1.1 || Math.abs(dx - dy * 0.9 - 1) < 0.9;
      if (crack) return pulse > 0.3 ? 11 : pulse > -0.3 ? 10 : 9;
      if (d < 0.42) return pulse > 0.0 ? 11 : 10;
      if (dy < -2 && dx < 2) return 10;
      if (dy > 2.2) return 7;
      return 8;
    });

    // Faint blue-white halo pixels pulsing around meteor base
    const ringPts = 12;
    for (let i = 0; i < ringPts; i++) {
      if ((i + (t >> 2)) % 2 === 0 && pulse > -0.2) {
        const ang = (i / ringPts) * Math.PI * 2;
        setPx(37 + Math.cos(ang) * 10.2, 36 + Math.sin(ang) * 5.6, pulse > 0.35 ? 10 : 9);
      }
    }

    // Fine drifting sand dust specks floating along crater rim
    const dusts = [
      [14, 24, 0.0], [56, 23, 0.33], [24, 20, 0.66], [48, 27, 0.5],
      [19, 39, 0.18], [58, 40, 0.82],
    ];
    for (const [dx0, dy0, off] of dusts) {
      const p = ((t / N) + off) % 1;
      const px = dx0 + Math.sin(p * Math.PI * 2) * 3.0;
      const py = dy0 - p * 4.5;
      if (Math.sin(p * Math.PI) > 0.25) {
        setPx(px, py, p < 0.5 ? 5 : 4);
      }
    }

    flush();
    return canvas;
  };
})();
return meteor_impact_basin_16bit;
},
function(){
const vine_terrace_ruin_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 30],      // 1: dark outline
    [116, 118, 114],   // 2: stone deep
    [164, 166, 158],   // 3: stone mid
    [212, 214, 204],   // 4: stone bright white-gray
    [244, 244, 236],   // 5: stone crest highlight
    [22, 68, 40],      // 6: moss/vine deep
    [40, 118, 56],     // 7: moss/vine mid
    [82, 168, 74],     // 8: moss/vine bright
    [138, 208, 98],    // 9: moss/vine highlight
    [255, 224, 88],    // 10: golden glowing pollen
    [255, 252, 186],   // 11: pollen bright core
    [76, 56, 42],      // 12: soil cutaway edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function block(x0, y0, x1, y1, topH) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let c = 3;
        if (y < y0 + topH) {
          c = (x < x0 + 4 || y === y0) ? 5 : 4;
        } else {
          if (x > x1 - 4 || y === y1) c = 2;
          else if ((y - y0) % 4 === 0) c = 2;
          else if (((x + ((y >> 2) * 5)) % 9) === 0) c = 2;
        }
        setPx(x, y, c);
      }
    }
  }

  function pillar(cx, baseY, h, w, broken) {
    for (let y = baseY - h; y <= baseY; y++) {
      const k = y - (baseY - h);
      for (let x = -w; x <= w; x++) {
        if (broken && k < 3 && x > k - 1) continue;
        let c = 4;
        if (x === -w) c = 5;
        else if (x >= w - 1) c = 2;
        else if (x === 0) c = 3;
        if (k === 0 || y === baseY) c = 5;
        setPx(cx + x, y, c);
      }
    }
    // Base pedestal
    for (let x = -w - 1; x <= w + 1; x++) {
      setPx(cx + x, baseY + 1, x > 0 ? 2 : 4);
      setPx(cx + x, baseY + 2, 2);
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
    const sway = Math.round(Math.sin(ph) * 1.1);
    grid.fill(0);

    // Three stepped ancient stone terraces
    block(11, 47, 63, 59, 4);
    block(16, 36, 58, 48, 4);
    block(22, 26, 52, 37, 4);

    // Earth shadow strip under bottom tier
    for (let x = 12; x <= 62; x++) {
      setPx(x, 60, 12);
      setPx(x, 59, ((x & 3) === 0) ? 12 : 2);
    }

    // Center mossy stone staircase down all 3 tiers
    for (let s = 0; s < 10; s++) {
      const sy = 28 + s * 3;
      for (let x = 31; x <= 43; x++) {
        setPx(x, sy, 5);
        setPx(x, sy + 1, 3);
        setPx(x, sy + 2, 2);
      }
    }

    // Broken white stone column pedestals on top terrace
    pillar(27, 25, 13, 2, false);
    pillar(47, 25, 9, 2, true);
    // Fallen broken cylinder piece resting on middle terrace
    for (let x = 44; x <= 53; x++) {
      setPx(x, 34, 5);
      setPx(x, 35, 4);
      setPx(x, 36, 3);
      setPx(x, 37, 2);
    }

    // Thick jungle moss draping over terrace lips
    const mossPatches = [
      [12, 47, 16], [46, 47, 16], [17, 36, 12], [44, 36, 13],
      [23, 26, 10], [42, 26, 9],
    ];
    for (const [mx, my, mw] of mossPatches) {
      for (let i = 0; i < mw; i++) {
        const drop = 2 + ((i * 5) % 4);
        for (let j = 0; j < drop; j++) {
          let c = j === 0 ? 9 : j < 2 ? 8 : j < 3 ? 7 : 6;
          setPx(mx + i, my + j, c);
        }
      }
    }

    // Hanging swaying green vines down front walls
    const vines = [
      [18, 48, 9, 0], [26, 37, 8, 1], [52, 48, 10, 0],
      [48, 37, 9, 1], [29, 27, 7, 0], [45, 27, 8, 1],
    ];
    for (const [vx, vy, vl, inv] of vines) {
      for (let j = 0; j < vl; j++) {
        const dx = j > 2 ? (inv ? -sway : sway) : 0;
        setPx(vx + dx, vy + j, j % 2 === 0 ? 8 : 7);
        if (j === 2 || j === 5) setPx(vx + dx + 1, vy + j, 9);
      }
    }

    // Tiny golden pollen specks rising near the stone step corners
    const motes = [
      [28, 52, 0.0], [46, 51, 0.3], [32, 40, 0.55],
      [42, 30, 0.78], [22, 44, 0.15],
    ];
    for (const [mx0, my0, off] of motes) {
      const p = ((t / N) + off) % 1;
      const mx = mx0 + Math.sin(p * Math.PI * 2 + off * 7) * 2.4;
      const my = my0 - p * 12;
      if (Math.sin(p * Math.PI) > 0.2) {
        setPx(mx, my, p < 0.5 ? 11 : 10);
      }
    }

    flush();
    return canvas;
  };
})();
return vine_terrace_ruin_16bit;
}
]);
