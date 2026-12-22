window.pixelBatch("3561-16bit",[
function(){
const salt_crust_tile_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 38, 58],      // 1: dark outline
    [130, 162, 194],   // 2: crust bevel deep
    [172, 204, 232],   // 3: shallow salt water shadow
    [146, 210, 244],   // 4: thin blue mirror water
    [194, 234, 252],   // 5: shallow blue highlight
    [224, 236, 246],   // 6: salt hex ridge shade
    [244, 248, 255],   // 7: crisp salt crystal white
    [255, 255, 255],   // 8: gleaming salt sparkle
    [94, 148, 194],    // 9: deeper underside water slab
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
    return Math.max(ax * 0.866025 + ay * 0.5, ay);
  }

  const centers = [
    [0, 0], [18, 0], [-18, 0],
    [9, 15.6], [-9, 15.6], [9, -15.6], [-9, -15.6],
    [27, 15.6], [-27, 15.6], [27, -15.6], [-27, -15.6],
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
    const sweep = -36 + (t / N) * 108;
    grid.fill(0);

    // Oblique diamond-ish salt flat terrain slab tile
    const cx = 37, cy = 35;
    const hw = 28, hh = 17;

    // Slab cutaway vertical bevel walls underneath front-left & front-right edges
    for (let x = 9; x <= 65; x++) {
      const u = Math.abs(x - cx) / hw;
      const yRim = Math.round(cy + (1 - u) * hh);
      for (let y = yRim; y <= yRim + 7; y++) {
        const left = x < cx;
        let c = left ? 2 : 9;
        if (y === yRim + 7) c = 9;
        else if (y === yRim + 1 && left) c = 3;
        setPx(x, y, c);
      }
    }

    // Top mirror-thin water tile with hexagonal salt crust ridges
    for (let y = 17; y <= 53; y++) {
      for (let x = 9; x <= 65; x++) {
        const u = (x - cx) / hw;
        const v = (y - cy) / hh;
        if (Math.abs(u) + Math.abs(v) > 1.0) continue;

        // Project oblique top-down coords into hex lattice
        const px = (x - cx);
        const py = (y - cy) * 1.65;
        let d1 = 999, d2 = 999;
        for (const [hx, hy] of centers) {
          const d = hexDist(px - hx, py - hy);
          if (d < d1) { d2 = d1; d1 = d; }
          else if (d < d2) { d2 = d; }
        }
        const edge = d2 - d1;
        const diag = (px * 0.9 + py * 0.45) - sweep;
        const onSheen = Math.abs(diag) < 4.5;

        let c = 4;
        if (edge < 2.2) {
          c = onSheen ? 8 : (edge < 1.0 ? 7 : 6);
        } else {
          if (Math.abs(diag) < 2.0) c = 8;
          else if (Math.abs(diag) < 5.0) c = 5;
          else if (d1 < 5.2 && ((x + y) & 1)) c = 5;
          else if (y > cy + 5) c = 3;
          else c = 4;
        }
        // Raised crisp white tile rim edge
        if (Math.abs(u) + Math.abs(v) > 0.92) {
          c = (v < 0) ? 8 : 6;
        }
        setPx(x, y, c);
      }
    }

    // Crisp traveling glint cross star riding the sweeping sheen line
    const gx = Math.round(cx + sweep * 0.65);
    const gy = Math.round(cy + Math.sin((t / N) * Math.PI * 2) * 5);
    if (Math.abs((gx - cx) / hw) + Math.abs((gy - cy) / hh) < 0.85) {
      setPx(gx, gy, 8);
      setPx(gx - 1, gy, 8);
      setPx(gx + 1, gy, 8);
      setPx(gx, gy - 1, 8);
      setPx(gx, gy + 1, 8);
    }

    flush();
    return canvas;
  };
})();
return salt_crust_tile_16bit;
},
function(){
const glacier_ice_arch_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 26, 46],      // 1: dark outline
    [16, 36, 76],      // 2: cave deep interior
    [30, 74, 134],     // 3: cave inner rim blue
    [54, 128, 198],    // 4: ice deep facet
    [98, 182, 236],    // 5: ice mid cyan
    [166, 224, 252],   // 6: ice bright translucent
    [224, 246, 255],   // 7: snow/ice pale frost
    [255, 255, 255],   // 8: crisp white highlight
    [194, 236, 255],   // 9: cold mist ribbon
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

    // Thick polar glacier ice arch mass
    disc(37, 41, 27, 22, (dx, dy, d) => {
      if (dy > 16) return 0;
      const facet = Math.sin(dx * 0.22 + dy * 0.1) * 0.08;
      if (d + facet > 0.99) return 0;
      if (dy < -13) return 8;
      if (dy < -7 && dx < 12) return 7;
      if (dx < -11 && dy < 6) return 6;
      if (dx > 13 || dy > 11) return 4;
      return ((dx - dy) & 7) < 2 ? 6 : 5;
    });

    // Jagged snow/ice crest cap across arch top
    disc(26, 22, 11, 5.5, (dx, dy) => (dy < -1 ? 8 : 7));
    disc(47, 22, 10, 5.5, (dx, dy) => (dy < -1 ? 8 : 6));
    disc(37, 19, 13, 6.2, (dx, dy) => (dy < -1.5 ? 8 : 7));

    // Rounded snow ground base shelf
    disc(37, 56, 26, 6.2, (dx, dy, d) => {
      if (dy > 3 || d > 0.95) return 4;
      return dy < -1 ? 7 : 6;
    });

    // Rounded dark blue cave entrance mouth opening
    disc(37, 43, 13.5, 13.5, (dx, dy, d) => {
      if (dy > 12) return 0;
      if (d > 0.85) return dy < 0 ? 4 : 3;
      if (d > 0.56) return 3;
      return 2;
    });
    // Flat frosty floor continuing inside cave opening
    for (let y = 50; y <= 55; y++) {
      for (let x = 25; x <= 49; x++) {
        if (Math.hypot((x - 37) / 12.8, (y - 43) / 13.2) <= 1.0) {
          setPx(x, y, y < 52 ? 4 : 6);
        }
      }
    }

    // Crisp vertical icicles hanging down from upper cave arch
    const tips = [[28, 34, 8], [32, 31, 10], [37, 30, 11], [42, 31, 9], [46, 34, 7]];
    const twinkle = Math.floor((t / N) * tips.length) % tips.length;
    for (let i = 0; i < tips.length; i++) {
      const [cx, topY, len] = tips[i];
      for (let j = 0; j < len; j++) {
        const hw = Math.max(0, 1.8 * (1 - j / len));
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          setPx(cx + dx, topY + j, dx < 0 ? 8 : dx === 0 ? 7 : 5);
        }
      }
      if (i === twinkle) {
        const ty = topY + len;
        setPx(cx, ty, 8);
        setPx(cx - 1, ty, 7);
        setPx(cx + 1, ty, 7);
        setPx(cx, ty + 1, 8);
      }
    }

    // Pale blue cold mist gently curling outward from inside cave
    for (let i = 0; i < 6; i++) {
      const p = ((t / N) + i / 6) % 1;
      const mx = 37 + Math.sin(ph + i * 1.4) * (4 + p * 5) + (i % 2 === 0 ? -p * 6 : p * 6);
      const my = 49 + p * 8.0;
      disc(mx, my, 3.4 + p * 2.0, 2.0 + p * 1.0, (dx, dy, d) => (dy < 0 || d < 0.55 ? 8 : 9));
    }

    flush();
    return canvas;
  };
})();
return glacier_ice_arch_16bit;
},
function(){
const mud_geyser_mound_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 26],      // 1: dark outline
    [82, 70, 62],      // 2: dry mud mound deep
    [118, 102, 90],    // 3: dry mud mound mid
    [154, 136, 120],   // 4: dry mud mound light
    [186, 168, 150],   // 5: sunlit ridge highlight
    [68, 66, 66],      // 6: wet gray mud rim
    [102, 100, 98],    // 7: wet mud pool mid
    [142, 140, 138],   // 8: bubble dome gloss
    [206, 206, 204],   // 9: bubble specular glint
    [214, 224, 232],   // 10: steam soft edge
    [248, 252, 255],   // 11: steam pure white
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
    const u = t / N;
    grid.fill(0);

    // Rising smooth pale white steam wisp curling upward from crater
    for (let i = 0; i < 5; i++) {
      const p = (u + i / 5) % 1;
      const sx = 37 + Math.sin(p * Math.PI * 2.5 + i * 1.2) * (1.6 + p * 3.4);
      const sy = 26 - p * 19;
      const r = 1.9 + Math.sin(p * Math.PI) * 2.5;
      if (sy > 6) {
        disc(sx, sy, r * 1.15, r * 0.9, (dx, dy, d) => (dy < -0.2 || d < 0.65 ? 11 : 10));
      }
    }

    // Gentle gray-brown conical mud volcano mound
    for (let y = 29; y <= 59; y++) {
      const k = (y - 29) / 30;
      const hw = 11.5 + Math.pow(k, 0.78) * 16.5;
      for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
        const nx = (x - 37) / hw;
        let c = 3;
        if (nx < -0.35) c = 4;
        if (nx < -0.68 && k < 0.72) c = 5;
        if (nx > 0.32 || k > 0.88) c = 2;
        // Dry cracked mud streaks running downhill
        if (Math.abs((Math.sin(nx * 5.2 + k * 0.5))) < 0.08 && k > 0.15 && k < 0.82) c = 2;
        // Wet overflow dribble lip under front rim
        if (k < 0.25 && Math.abs(nx - 0.1) < 0.22) c = 6;
        if (k < 0.35 && Math.abs(nx + 0.32) < 0.12) c = 6;
        setPx(x, y, c);
      }
    }

    // Rounded mound bottom cutaway shadow ellipse
    disc(37, 57, 27, 6.2, (dx, dy, d) => {
      if (dy < -1) return 0;
      return d > 0.85 || dy > 2.5 ? 2 : 3;
    });

    // Circular mud pool basin atop the mound
    disc(37, 30, 12.2, 5.2, (dx, dy, d) => {
      if (d > 0.86) return dy < 0 ? 5 : 2;
      if (d > 0.65) return 6;
      return 7;
    });

    // Bubbling mud dome puffing up, pausing, then popping!
    if (u < 0.65) {
      const k = u / 0.65;
      const r = 1.6 + Math.sin(k * Math.PI * 0.55) * 4.8;
      disc(37, 29.5 - r * 0.38, r * 1.15, r * 0.92, (dx, dy, d) => {
        if (dy < -r * 0.35 && dx < -r * 0.2) return 9;
        if (d < 0.58 && dy < 0) return 8;
        if (d > 0.78) return 6;
        return 7;
      });
    } else if (u < 0.84) {
      // Pop burst ring + tiny mud droplets arcing outward
      const k = (u - 0.65) / 0.19;
      const rr = 4.2 + k * 4.0;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        setPx(37 + Math.cos(ang) * rr, 29.5 + Math.sin(ang) * rr * 0.42, 8);
      }
      const dropY = 26 - Math.sin(k * Math.PI) * 5.0;
      setPx(33 - k * 3, dropY, 7);
      setPx(41 + k * 3, dropY + 1, 7);
      setPx(37, dropY - 2, 8);
    } else {
      // Expanding calm circular ripple settling back down
      const k = (u - 0.84) / 0.16;
      const rr = 2 + k * 4.5;
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        setPx(37 + Math.cos(ang) * rr, 29.8 + Math.sin(ang) * rr * 0.4, 8);
      }
    }

    flush();
    return canvas;
  };
})();
return mud_geyser_mound_16bit;
},
function(){
const alpine_scree_ridge_16bit = (() => {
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
    [52, 56, 68],      // 2: granite deep
    [82, 88, 102],     // 3: granite mid
    [118, 126, 140],   // 4: granite light
    [116, 82, 56],     // 5: trail soil deep
    [164, 122, 82],    // 6: trail soil mid
    [206, 162, 114],   // 7: trail sunlit edge
    [184, 206, 228],   // 8: snow shade
    [232, 244, 255],   // 9: crisp remaining snow
    [255, 255, 255],   // 10: snow glint / mist core
    [214, 228, 242],   // 11: passing alpine mist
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
    const glint = Math.sin(ph * 2) > 0.25;
    grid.fill(0);

    // Jagged alpine ridge silhouette rising left-to-right to twin peaks
    const ridgeTop = (x) => {
      const p1 = Math.max(0, 1 - Math.abs(x - 24) / 14) * 20;
      const p2 = Math.max(0, 1 - Math.abs(x - 45) / 16) * 28;
      const p3 = Math.max(0, 1 - Math.abs(x - 58) / 10) * 14;
      return 48 - Math.max(p1, p2, p3);
    };

    for (let x = 10; x <= 64; x++) {
      const top = ridgeTop(x);
      const bot = 59 - Math.max(0, Math.abs(x - 37) - 18) * 0.45;
      for (let y = Math.round(top); y <= Math.round(bot); y++) {
        const dy = y - top;
        const leftFace = (x < 24) || (x > 33 && x < 45) || (x > 52 && x < 58);
        let c = leftFace ? 4 : 2;
        if (dy > 14 && !leftFace) c = 2;
        else if (dy > 6 && leftFace && ((x + y) & 3) === 0) c = 3;
        else if (!leftFace && dy < 4) c = 3;
        // Snow streaks lingering inside upper gullies
        if (dy < 6 && x > 38 && x < 48 && Math.abs(x - 43) < 4) c = dy < 3 ? (glint ? 10 : 9) : 8;
        if (dy < 4 && x > 21 && x < 28) c = dy < 2 ? 9 : 8;
        if (x > 29 && x < 38 && Math.abs(y - (39 + (x - 29) * 0.65)) < 1.8) c = 9;
        // Scree pebble texture near bottom
        if (y > 51 && ((x * 7 + y * 5) & 7) === 0) c = 4;
        setPx(x, y, c);
      }
    }

    // Grounded rocky talus apron under mountain ridge
    for (let x = 11; x <= 63; x++) {
      const u = Math.abs(x - 37) / 26;
      const yEnd = Math.round(61 - u * u * 5);
      for (let y = 52; y <= yEnd; y++) {
        setPx(x, y, y > 57 ? 2 : ((x + y) & 3) === 0 ? 4 : 3);
      }
    }

    // Winding narrow brown mountain dirt trail curving through the rocky saddle
    for (let s = 0; s <= 40; s++) {
      const k = s / 40;
      const tx = 14 + k * 46;
      const ty = 55 - Math.sin(k * Math.PI) * 12 + Math.sin(k * Math.PI * 2.2) * 3.0;
      const hw = 2.0 + k * 0.8;
      for (let dy = -2; dy <= 2; dy++) {
        if (Math.abs(dy) <= hw) {
          setPx(tx, ty + dy, dy < -0.5 ? 7 : dy > 0.8 ? 5 : 6);
        }
      }
    }

    // Smooth solid white alpine mist wisps drifting cleanly left-to-right over ridge
    for (let i = 0; i < 4; i++) {
      const p = ((t / N) + i / 4) % 1;
      const mx = 16 + p * 42;
      const my = 20 + (i % 2) * 9 + Math.sin(p * Math.PI * 2 + i) * 1.5;
      disc(mx, my, 5.2, 2.2, (dx, dy) => (dy < 0 ? 10 : 11));
      disc(mx + 3.2, my + 0.6, 3.0, 1.5, (dx, dy) => (dy < 0 ? 10 : 11));
    }

    // Subtle sparkle on remaining peak snow patch
    if (glint) {
      setPx(43, 23, 10);
      setPx(42, 23, 9);
      setPx(44, 23, 9);
      setPx(43, 22, 10);
    }

    flush();
    return canvas;
  };
})();
return alpine_scree_ridge_16bit;
},
function(){
const stone_terrace_vineyard_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 24, 30],      // 1: dark outline
    [146, 120, 88],    // 2: stone wall deep
    [194, 166, 126],   // 3: stone wall mid
    [232, 206, 162],   // 4: sunlit stone bright
    [252, 232, 188],   // 5: moving warm sunlight sheen
    [104, 72, 46],     // 6: soil earth deep
    [142, 100, 62],    // 7: soil earth mid
    [28, 78, 38],      // 8: vine leaf deep
    [54, 134, 54],     // 9: vine leaf mid
    [106, 186, 72],    // 10: vine leaf bright
    [166, 224, 104],   // 11: vine leaf sunlit
    [98, 42, 124],     // 12: tiny grape cluster purple
    [156, 80, 186],    // 13: grape glint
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
    const sunX = 12 + (t / N) * 52;
    grid.fill(0);

    // Three stepped oblique sandy stone terrace beds
    const tiers = [
      { yTop: 18, xL: 16, xR: 58, wallH: 6, bedH: 7 },
      { yTop: 31, xL: 13, xR: 61, wallH: 6, bedH: 8 },
      { yTop: 45, xL: 10, xR: 64, wallH: 7, bedH: 7 },
    ];

    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      // Sloped warm earth terrace top
      for (let y = tr.yTop; y < tr.yTop + tr.bedH; y++) {
        const k = (y - tr.yTop) / tr.bedH;
        const xl = Math.round(tr.xL + (1 - k) * 2);
        const xr = Math.round(tr.xR - (1 - k) * 2);
        for (let x = xl; x <= xr; x++) {
          setPx(x, y, ((x + y) & 3) === 0 ? 6 : 7);
        }
      }
      // Sandy stone retaining wall below bed
      for (let y = tr.yTop + tr.bedH; y < tr.yTop + tr.bedH + tr.wallH; y++) {
        const row = y - (tr.yTop + tr.bedH);
        for (let x = tr.xL; x <= tr.xR; x++) {
          const sun = Math.abs(x - sunX) < 7;
          let c = sun ? 5 : (row === 0 ? 4 : 3);
          if (row === tr.wallH - 1 || (row % 3 === 2) || ((x + row * 4) % 7 === 0)) c = 2;
          setPx(x, y, c);
        }
      }
      // Neatly lined green grapevine trellis rows rippling gently in breeze
      const rows = 5;
      for (let r = 0; r < rows; r++) {
        const vx = Math.round(tr.xL + 5 + r * ((tr.xR - tr.xL - 10) / (rows - 1)));
        const vyBase = tr.yTop + tr.bedH - 1;
        const wave = Math.round(Math.sin(ph - r * 0.85 - ti * 0.6) * 0.9);
        // Wooden stake post
        setPx(vx, vyBase, 6);
        setPx(vx, vyBase - 1, 6);
        // Leafy vine bush mound waving sideways
        for (let dy = -6; dy <= -2; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (Math.hypot(dx / 3.4, (dy + 4) / 2.6) <= 1.0) {
              let c = 9;
              if (dy <= -5 && dx < 1) c = 11;
              else if (dy <= -4) c = 10;
              else if (dx > 1 || dy >= -2) c = 8;
              setPx(vx + dx + wave, vyBase + dy, c);
            }
          }
        }
        // Tiny hanging purple grape cluster accent
        if ((r + ti) % 2 === 0) {
          setPx(vx + wave, vyBase - 1, 12);
          setPx(vx + wave + 1, vyBase - 1, 13);
          setPx(vx + wave, vyBase, 12);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return stone_terrace_vineyard_16bit;
},
function(){
const aegean_white_chapel_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 28, 46],      // 1: dark outline
    [182, 198, 222],   // 2: plaster wall cool shade
    [224, 234, 246],   // 3: plaster wall mid
    [248, 250, 255],   // 4: plaster bright white
    [255, 255, 255],   // 5: sunlit plaster sheen
    [20, 74, 158],     // 6: dome blue deep
    [36, 128, 222],    // 7: dome blue vivid
    [98, 192, 252],    // 8: dome blue bright
    [186, 234, 255],   // 9: dome specular highlight
    [164, 112, 24],    // 10: gold bell/cross shade
    [244, 200, 62],    // 11: gold bright
    [255, 244, 152],   // 12: gold glint
    [34, 48, 86],      // 13: dark arch doorway recess
    [118, 134, 162],   // 14: stone step shade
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
    const sunX = 12 + (t / N) * 52;
    const swing = Math.round(Math.sin(ph * 2) * 1.1);
    grid.fill(0);

    // Rounded stone terrace step foundation
    for (let y = 55; y <= 61; y++) {
      for (let x = 13; x <= 61; x++) {
        setPx(x, y, y < 57 ? 3 : y > 59 ? 14 : 2);
      }
    }

    // Crisp whitewashed chapel main cube body + right side wing
    for (let y = 37; y <= 55; y++) {
      for (let x = 16; x <= 46; x++) {
        const sun = Math.abs(x + (y - 37) * 0.45 - sunX) < 5;
        let c = sun ? 5 : 4;
        if (x > 41 || y > 53) c = 2;
        else if (y === 37 || x === 16) c = 5;
        setPx(x, y, c);
      }
      // Side sanctuary wall turned slightly in shade
      for (let x = 47; x <= 57; x++) {
        setPx(x, y + 1 > 55 ? 55 : y, x > 53 || y > 53 ? 14 : 2);
      }
    }
    // Lower white parapet edge lip across top
    for (let x = 15; x <= 58; x++) {
      setPx(x, 36, x < 46 ? 5 : 3);
      setPx(x, 35, x < 46 ? 4 : 2);
    }

    // Side wing blue barrel vault roof
    disc(52, 34, 6, 4.5, (dx, dy) => (dy < -1 ? 8 : dx > 2 ? 6 : 7));

    // Upper octagonal white drum supporting main dome
    for (let y = 26; y <= 35; y++) {
      for (let x = 23; x <= 43; x++) {
        const u = (x - 33) / 10;
        setPx(x, y, u > 0.35 ? 2 : u < -0.35 ? 5 : 3);
      }
    }
    // Tiny arched drum openings
    for (let y = 29; y <= 33; y++) {
      setPx(27, y, 13); setPx(28, y, 13);
      setPx(33, y, 13); setPx(34, y, 13);
      setPx(39, y, 13); setPx(40, y, 13);
    }

    // Vivid cobalt blue rounded Aegean dome
    disc(33, 27, 13, 12.2, (dx, dy, d) => {
      if (dy > 1) return 0;
      if (dy < -6 && dx < -1 && dx > -8) return 9;
      if (dx < -1 && dy < -1) return 8;
      if (dx > 5 || d > 0.88) return 6;
      return 7;
    });
    // White trim collar ring under dome
    for (let x = 20; x <= 46; x++) setPx(x, 28, x > 40 ? 2 : 5);

    // Small golden dome finial + cross atop main dome
    for (let y = 9; y <= 14; y++) setPx(33, y, 11);
    setPx(31, 11, 11); setPx(32, 11, 12); setPx(33, 11, 12); setPx(34, 11, 11); setPx(35, 11, 10);
    setPx(33, 14, 10);

    // Charming white bell-cote arch mounted on left roof edge
    for (let y = 21; y <= 35; y++) {
      for (let x = 14; x <= 24; x++) {
        if (y < 23 && Math.hypot(x - 19, y - 24) > 5.2) continue;
        setPx(x, y, x > 22 ? 2 : 4);
      }
    }
    // Arch hollow
    for (let y = 25; y <= 33; y++) {
      for (let x = 17; x <= 21; x++) {
        if (y === 25 && (x === 17 || x === 21)) continue;
        setPx(x, y, 13);
      }
    }
    // Little swinging golden bell inside the arch
    const bx = 19 + swing;
    setPx(19, 25, 10);
    setPx(bx, 26, 11);
    setPx(bx - 1, 27, 11); setPx(bx, 27, 12); setPx(bx + 1, 27, 10);
    setPx(bx - 1, 28, 11); setPx(bx, 28, 11); setPx(bx + 1, 28, 10);
    setPx(bx - 2, 29, 10); setPx(bx - 1, 29, 11); setPx(bx, 29, 11); setPx(bx + 1, 29, 10);
    setPx(bx, 30, 12);
    // Tiny cross atop bell arch
    setPx(19, 17, 11); setPx(19, 18, 11); setPx(18, 18, 12); setPx(20, 18, 10);

    // Vivid blue arched chapel front door
    for (let y = 43; y <= 55; y++) {
      for (let x = 27; x <= 35; x++) {
        if (y < 46 && Math.hypot((x - 31) / 4.2, (y - 46) / 3.4) > 1.0) continue;
        setPx(x, y, x === 31 ? 6 : (x < 31 ? 8 : 7));
      }
    }
    // Small arched side opening + dark sill
    for (let y = 44; y <= 49; y++) {
      for (let x = 50; x <= 53; x++) {
        setPx(x, y, 6);
      }
    }
    setPx(33, 50, 11); // door handle
    // Entry steps in front of chapel door
    for (let x = 25; x <= 37; x++) setPx(x, 55, 3);
    for (let x = 24; x <= 38; x++) setPx(x, 56, 4);

    flush();
    return canvas;
  };
})();
return aegean_white_chapel_16bit;
},
function(){
const maya_step_temple_16bit = (() => {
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
    [82, 70, 58],      // 2: stone deep shade
    [118, 102, 84],    // 3: stone mid gray-brown
    [154, 134, 110],   // 4: stone bright top
    [186, 166, 138],   // 5: sunlit stone ledge
    [32, 24, 28],      // 6: sanctuary dark interior
    [244, 178, 52],    // 7: warm gold torch/lamp mid
    [255, 232, 128],   // 8: warm gold bright peak
    [28, 76, 40],      // 9: jungle leaf deep
    [54, 128, 56],     // 10: jungle leaf mid
    [108, 184, 78],    // 11: jungle leaf bright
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
    const sway = Math.round(Math.sin(ph) * 0.9);
    const flicker = Math.sin(ph * 3) + Math.cos(ph * 5) * 0.5;
    grid.fill(0);

    // Six steep stepped pyramid stone tiers rising upward
    const tiers = 6;
    for (let i = 0; i < tiers; i++) {
      const yBot = 59 - i * 6;
      const yTop = yBot - 5;
      const hw = 27 - i * 3.4;
      for (let y = yTop; y <= yBot; y++) {
        for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
          let c = 3;
          if (y === yTop) c = x < 39 ? 5 : 4;
          else if (y === yBot || x > 37 + hw - 5) c = 2;
          else if (x < 37 - hw + 4) c = 4;
          else if ((x + i * 3) % 6 === 0 && y > yTop + 1) c = 2;
          setPx(x, y, c);
        }
      }
    }

    // Steep central grand staircase flanked by carved balustrades
    for (let y = 24; y <= 60; y++) {
      const k = (y - 24) / 36;
      const hw = 4.2 + k * 4.4;
      for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
        const edge = Math.abs(x - 37) > hw - 1.7;
        if (edge) {
          setPx(x, y, x < 37 ? 5 : 2);
        } else {
          setPx(x, y, (y % 2 === 0) ? 5 : 2);
        }
      }
    }

    // Small stepped stone temple sanctuary room at apex
    for (let y = 14; y <= 24; y++) {
      for (let x = 28; x <= 46; x++) {
        let c = 3;
        if (y <= 15) c = x < 41 ? 5 : 4;
        else if (y === 16) c = 2;
        else if (x > 43) c = 2;
        else if (x < 31) c = 4;
        setPx(x, y, c);
      }
    }
    // Roof frieze band & crest cornice
    for (let x = 27; x <= 47; x++) {
      setPx(x, 13, x < 40 ? 5 : 3);
      setPx(x, 16, 4);
      setPx(x, 17, 2);
    }

    // Dark sanctuary entrance doorway with softly flickering golden lamp inside
    for (let y = 18; y <= 24; y++) {
      for (let x = 34; x <= 40; x++) {
        setPx(x, y, 6);
      }
    }
    const glowR = flicker > 0.35 ? 8 : 7;
    setPx(37, 21, 8);
    setPx(36, 22, glowR);
    setPx(37, 22, 8);
    setPx(38, 22, glowR);
    if (flicker > 0.0) {
      setPx(37, 20, 7);
      setPx(35, 22, 7);
      setPx(39, 22, 7);
    }
    setPx(36, 23, 7);
    setPx(37, 23, 7);
    setPx(38, 23, 7);

    // Side jungle foliage clinging softly to the stone step edges
    const leaves = [
      [14, 53, 4], [19, 44, 3.5], [24, 33, 3.0],
      [59, 52, 4], [54, 41, 3.5], [49, 32, 3.0],
    ];
    for (let i = 0; i < leaves.length; i++) {
      const [lx, ly, lr] = leaves[i];
      const dx = (i % 2 === 0 ? sway : -sway);
      for (let py = -3; py <= 3; py++) {
        for (let px = -4; px <= 4; px++) {
          if (Math.hypot(px / lr, py / (lr * 0.72)) <= 1.0) {
            setPx(lx + px + dx, ly + py, py < -0.5 ? 11 : py > 1 ? 9 : 10);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return maya_step_temple_16bit;
},
function(){
const nordic_red_boathouse_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 28],      // 1: dark outline
    [114, 24, 28],     // 2: red plank deep
    [164, 38, 38],     // 3: red plank mid
    [206, 62, 54],     // 4: red plank bright
    [232, 236, 244],   // 5: white trim & sash
    [32, 36, 48],      // 6: slate roof deep
    [54, 62, 78],      // 7: slate roof mid
    [88, 98, 118],     // 8: slate roof highlight
    [18, 34, 58],      // 9: boat slip dark interior
    [34, 88, 134],     // 10: narrow water deep
    [66, 136, 184],    // 11: narrow water mid
    [136, 56, 58],     // 12: water red reflection
    [255, 198, 72],    // 13: warm lantern amber
    [255, 244, 174],   // 14: warm lantern core
    [86, 62, 42],      // 15: dock pilings wood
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
    const glow = Math.sin(ph * 2) > 0;
    grid.fill(0);

    // Narrow fjord water strip underneath boathouse
    for (let y = 51; y <= 60; y++) {
      const pad = y > 57 ? (y - 57) * 3 : 0;
      for (let x = 13 + pad; x <= 61 - pad; x++) {
        const wave = Math.sin(x * 0.38 + ph) > 0.25;
        let c = y < 53 ? 10 : wave ? 11 : 10;
        // Shimmering reflected red wall streaks in water
        if (x > 19 && x < 51 && y > 52 && y < 59 && ((x + Math.round(Math.sin(y * 0.9 + ph))) % 3 !== 0)) {
          if (x < 28 || x > 42) c = 12;
        }
        // Subtle warm golden shimmer beneath eave lantern
        if (Math.abs(x - 49) < 3 && y >= 53 && y <= 57 && ((y + (t >> 2)) & 1) === 0) c = 13;
        setPx(x, y, c);
      }
    }

    // Timber pilings anchoring boathouse into shallow water
    for (const px of [16, 26, 44, 57]) {
      for (let y = 47; y <= 54; y++) {
        setPx(px, y, 15);
        setPx(px + 1, y, 1);
      }
    }

    // Deep Nordic red vertical-plank gable front wall
    for (let y = 16; y <= 51; y++) {
      const gableHalf = y < 30 ? (y - 14) * 1.15 : 18;
      const xL = Math.round(35 - gableHalf);
      const xR = Math.round(35 + gableHalf);
      for (let x = xL; x <= xR; x++) {
        let c = (x % 3 === 0) ? 2 : (x < 35 ? 4 : 3);
        if (y > 49) c = 2;
        // Crisp white vertical corner trim boards
        if (y >= 30 && (x === xL || x === xL + 1 || x === xR || x === xR - 1)) c = 5;
        setPx(x, y, c);
      }
    }
    // Right side extension wall angled slightly for 3/4 depth
    for (let y = 30; y <= 51; y++) {
      for (let x = 53; x <= 60; x++) {
        setPx(x, y, (x % 3 === 0) ? 2 : 3);
      }
    }

    // Black slate gable roof overhanging front and side
    for (let y = 13; y <= 31; y++) {
      const hw = (y - 13) * 1.25 + 3.0;
      const xL = Math.round(35 - hw);
      const xR = Math.round(35 + hw);
      // Left front fascia trim
      for (let d = 0; d < 3; d++) {
        setPx(xL + d, y, d === 0 ? 8 : 6);
        setPx(xR - d, y, d === 0 ? 7 : 6);
      }
      // Side pitched black roof visible behind gable
      if (y > 14 && y < 31) {
        const rx = Math.round(35 + (y - 13) * 1.15 + 3);
        for (let dx = 0; dx < 8; dx++) {
          if (rx + dx < 62) {
            setPx(rx + dx, y, (y % 4 === 0) ? 6 : dx < 3 ? 8 : 7);
          }
        }
      }
    }
    // Clean white fascia rim accent
    for (let y = 16; y <= 30; y++) {
      const hw = (y - 16) * 1.22 + 1.5;
      setPx(Math.round(35 - hw), y, 5);
      setPx(Math.round(35 + hw), y, 5);
    }

    // Upper loft white-framed square gable opening
    for (let y = 21; y <= 27; y++) {
      for (let x = 31; x <= 39; x++) {
        const rim = (y === 21 || y === 27 || x === 31 || x === 39 || x === 35 || y === 24);
        setPx(x, y, rim ? 5 : 9);
      }
    }

    // Large boat slip entrance archway at water level
    for (let y = 36; y <= 51; y++) {
      for (let x = 27; x <= 43; x++) {
        if (y < 41 && Math.hypot((x - 35) / 8.2, (y - 41) / 5.2) > 1.0) continue;
        setPx(x, y, y < 39 ? 1 : 9);
      }
    }
    // White archway border framing boat entrance
    for (let x = 26; x <= 44; x++) {
      if (x === 26 || x === 44) {
        for (let y = 40; y <= 50; y++) setPx(x, y, 5);
      }
    }
    for (let a = 0; a <= 18; a++) {
      const ang = Math.PI + (a / 18) * Math.PI;
      setPx(35 + Math.cos(ang) * 8.6, 41 + Math.sin(ang) * 5.6, 5);
    }

    // Warm glowing eave lantern hanging beside right side of entrance
    setPx(48, 34, 6);
    setPx(48, 35, 6);
    setPx(47, 36, 13); setPx(48, 36, 14); setPx(49, 36, 13);
    setPx(47, 37, glow ? 14 : 13); setPx(48, 37, 14); setPx(49, 37, glow ? 14 : 13);
    setPx(48, 38, 13);
    if (glow) {
      setPx(46, 36, 13);
      setPx(50, 36, 13);
    }

    // White-trimmed side wall opening
    for (let y = 36; y <= 43; y++) {
      for (let x = 55; x <= 58; x++) {
        const rim = (y === 36 || y === 43 || x === 55 || x === 58);
        setPx(x, y, rim ? 5 : 9);
      }
    }

    flush();
    return canvas;
  };
})();
return nordic_red_boathouse_16bit;
},
function(){
const half_timber_house_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 26],      // 1: dark outline
    [206, 182, 146],   // 2: cream plaster shade
    [238, 218, 182],   // 3: cream plaster mid
    [252, 240, 212],   // 4: cream plaster highlight
    [68, 40, 28],      // 5: dark timber beam deep
    [108, 66, 42],     // 6: timber beam mid
    [126, 28, 34],     // 7: red tile roof deep
    [186, 48, 44],     // 8: red tile roof mid
    [234, 88, 68],     // 9: red tile roof bright
    [255, 194, 70],    // 10: warm lamp light mid
    [255, 244, 168],   // 11: warm lamp light bright
    [44, 114, 52],     // 12: flowerbox foliage
    [244, 84, 118],    // 13: flower blossom pink
    [124, 118, 114],   // 14: stone base plinth
    [236, 242, 250],   // 15: chimney white smoke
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
    const u = t / N;
    const pulse = Math.sin(u * Math.PI * 4) > 0;
    grid.fill(0);

    // Rising white chimney smoke wisps
    for (let i = 0; i < 4; i++) {
      const p = (u + i / 4) % 1;
      const sx = 49 + p * 6 + Math.sin(p * Math.PI * 2 + i) * 1.6;
      const sy = 16 - p * 10;
      if (sy > 5) disc(sx, sy, 2.0 + p * 1.4, 1.5 + p * 0.9, () => 15);
    }

    // Small brick chimney peeking behind right roof slope
    for (let y = 16; y <= 26; y++) {
      for (let x = 46; x <= 52; x++) {
        setPx(x, y, y < 18 ? 7 : x < 49 ? 9 : 8);
      }
    }

    // Ground stone foundation plinth
    for (let y = 55; y <= 60; y++) {
      for (let x = 15; x <= 57; x++) {
        setPx(x, y, (y === 60 || ((x + y * 3) % 7 === 0)) ? 5 : 14);
      }
    }

    // Main cream plaster front gable + side wing
    for (let y = 21; y <= 55; y++) {
      const half = y < 38 ? (y - 21) * 1.05 + 1 : 18;
      const xL = Math.round(33 - half);
      const xR = Math.round(33 + half);
      for (let x = xL; x <= xR; x++) {
        let c = x < 34 ? 4 : 3;
        if (y === 38 || y === 46) c = 5;
        if (y >= 38 && (x === xL || x === xL + 1 || x === xR || x === xR - 1)) c = 5;
        if (x === 25 || x === 41) c = 5;
        setPx(x, y, c);
      }
      // Side wall shaded cream
      if (y >= 38) {
        for (let x = 51; x <= 56; x++) {
          setPx(x, y, x === 56 ? 5 : 2);
        }
      }
    }
    // Signature dark brown diagonal half-timber crossbeams
    for (let i = 0; i <= 11; i++) {
      setPx(17 + i * 0.7, 39 + i * 0.65, 5);
      setPx(24 - i * 0.7, 47 + i * 0.7, 5);
      setPx(42 + i * 0.7, 39 + i * 0.65, 5);
      setPx(49 - i * 0.7, 47 + i * 0.7, 5);
      setPx(26 + i * 0.6, 30 + i * 0.7, 6);
      setPx(40 - i * 0.6, 30 + i * 0.7, 6);
    }

    // Steep red clay-tile gable roof overhang
    for (let y = 17; y <= 39; y++) {
      const hw = (y - 17) * 1.02 + 2.5;
      const xL = Math.round(33 - hw);
      const xR = Math.round(33 + hw);
      for (let d = 0; d < 4; d++) {
        setPx(xL + d, y, d < 2 ? 9 : 7);
        setPx(xR - d, y, d < 2 ? 8 : 7);
      }
      if (y > 19) {
        const startX = Math.round(33 + (y - 17) * 1.02 + 1);
        for (let x = startX; x <= startX + 7; x++) {
          if (x < 59) {
            setPx(x, y, (y % 3 === 0) ? 7 : x < startX + 3 ? 9 : 8);
          }
        }
      }
    }
    setPx(33, 16, 9);

    // Warm flickering latticed openings (upper gable + lower front)
    const panes = [[30, 29, 36, 35], [19, 41, 24, 46], [42, 41, 47, 46]];
    for (const [x0, y0, x1, y1] of panes) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const framePx = (x === x0 || x === x1 || y === y0 || y === y1 || x === ((x0 + x1) >> 1) || y === ((y0 + y1) >> 1));
          if (framePx) setPx(x, y, 5);
          else setPx(x, y, pulse && ((x + y) & 1) ? 11 : 10);
        }
      }
      // Cute flowerbox perched beneath each opening
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        setPx(x, y1 + 1, (x & 1) === 0 ? 12 : 13);
        setPx(x, y1 + 2, 6);
      }
    }

    // Arched oak front door + brass knob
    for (let y = 45; y <= 55; y++) {
      for (let x = 29; x <= 37; x++) {
        if (y < 48 && Math.hypot((x - 33) / 4.2, (y - 48) / 3.2) > 1.0) continue;
        setPx(x, y, (x === 29 || x === 37) ? 5 : x < 33 ? 6 : 5);
      }
    }
    setPx(35, 50, 11);

    flush();
    return canvas;
  };
})();
return half_timber_house_16bit;
},
function(){
const blue_dome_mosque_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 42],      // 1: dark outline
    [164, 152, 130],   // 2: sandstone shade
    [212, 198, 170],   // 3: sandstone mid
    [244, 232, 206],   // 4: sandstone bright
    [22, 86, 146],     // 5: mosaic tile deep blue
    [38, 144, 210],    // 6: mosaic tile cyan-blue
    [98, 202, 244],    // 7: mosaic tile light
    [194, 242, 255],   // 8: tile specular glint
    [172, 122, 28],    // 9: gold shade
    [244, 202, 62],    // 10: gold bright
    [255, 250, 184],   // 11: gold glint sparkle
    [24, 30, 52],      // 12: dark arch recess
    [255, 204, 88],    // 13: lantern twinkle warm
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

  function minaret(cx) {
    for (let y = 17; y <= 59; y++) {
      const hw = y < 22 ? 1.8 : 2.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        let c = x < cx ? 4 : x > cx + 0.5 ? 2 : 3;
        if (y % 7 === 0) c = 6;
        if (y >= 24 && y <= 26) c = 10; // gallery collar
        setPx(x, y, c);
      }
    }
    // Small tiled bulbous minaret cap
    disc(cx, 17, 3.2, 4.0, (dx, dy) => (dx < 0 && dy < 0 ? 7 : dx > 1 ? 5 : 6));
    setPx(cx, 12, 10);
    setPx(cx, 13, 9);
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
    const glint = Math.sin(ph * 2) > 0.35;
    grid.fill(0);

    // Two slender flanking minarets
    minaret(15);
    minaret(59);

    // Main grand mosque tiled facade body
    for (let y = 39; y <= 59; y++) {
      for (let x = 19; x <= 55; x++) {
        let c = (y < 43) ? 6 : 3;
        if (y === 40 || y === 42) c = 5;
        if (y > 57 || x > 52) c = 2;
        if (x < 22 && y > 43) c = 4;
        // Blue tile upper frieze pattern
        if (y >= 39 && y <= 43 && ((x + y) & 1) === 0) c = 7;
        setPx(x, y, c);
      }
    }
    // Lower sandstone plinth base
    for (let x = 12; x <= 62; x++) {
      setPx(x, 60, 2);
      setPx(x, 59, x < 45 ? 4 : 2);
    }

    // Center raised portal frame (iwan)
    for (let y = 37; y <= 59; y++) {
      for (let x = 29; x <= 45; x++) {
        let c = (x === 29 || x === 45 || y === 37) ? 7 : 6;
        if (x === 30 || x === 44 || y === 38) c = 5;
        setPx(x, y, c);
      }
    }

    // Pointed arcade arches (center grand + left/right gallery)
    const arches = [[37, 45, 59, 5.2], [24, 48, 59, 3.0], [50, 48, 59, 3.0]];
    for (let ai = 0; ai < arches.length; ai++) {
      const [ax, ay0, ay1, aw] = arches[ai];
      for (let y = ay0; y <= ay1; y++) {
        const k = y < ay0 + 5 ? (y - ay0) / 5 : 1;
        const hw = aw * Math.sqrt(k);
        for (let x = Math.round(ax - hw); x <= Math.round(ax + hw); x++) {
          setPx(x, y, 12);
        }
      }
      // Twinkling warm hanging archway lanterns
      const on = Math.sin(ph * 2 + ai * 2.1) > -0.1;
      setPx(ax, ay0 + 4, on ? 11 : 13);
      if (on && ai === 0) {
        setPx(ax - 1, ay0 + 5, 13);
        setPx(ax + 1, ay0 + 5, 13);
      }
    }

    // Tiled octagonal drum under main onion dome
    for (let y = 32; y <= 38; y++) {
      for (let x = 24; x <= 50; x++) {
        setPx(x, y, (x % 3 === 0) ? 5 : x < 34 ? 7 : 6);
      }
    }

    // Magnificent bulbous onion dome coated in fine cyan-blue tiles
    for (let y = 14; y <= 34; y++) {
      const k = (y - 14) / 20;
      const hw = k < 0.25 ? 2.0 + k * 24 : Math.sin(Math.min(1, (k - 0.1) / 0.9) * Math.PI * 0.92) * 16.5;
      for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
        const nx = (x - 37) / Math.max(1, hw);
        let c = 6;
        if (nx < -0.25 && k < 0.72) c = 7;
        if (nx < -0.45 && k > 0.2 && k < 0.58) c = 8;
        if (nx > 0.35 || k > 0.88) c = 5;
        // Fine turquoise tile ribs
        if (Math.abs((x - 37) % 4) === 0 && k > 0.18 && nx > -0.4) c = 5;
        setPx(x, y, c);
      }
    }

    // Gleaming golden crescent finial atop dome
    for (let y = 8; y <= 14; y++) setPx(37, y, 10);
    setPx(36, 9, glint ? 11 : 10);
    setPx(38, 9, glint ? 11 : 10);
    setPx(37, 8, glint ? 11 : 10);
    if (glint) {
      setPx(35, 8, 11);
      setPx(39, 8, 11);
      setPx(37, 6, 11);
    }

    flush();
    return canvas;
  };
})();
return blue_dome_mosque_16bit;
}
]);
