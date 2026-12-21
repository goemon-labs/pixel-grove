window.pixelBatch("2341-16bit",[
function(){
const subscription_16bit = (() => {
  // 定期課金　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 20, 38],      // 1: dark outline
    // Two encircling blue clockwise arrows
    [20, 56, 146],     // 2: blue deep shadow
    [36, 114, 224],    // 3: blue rich mid
    [82, 182, 255],    // 4: blue bright bevel
    [176, 232, 255],   // 5: cyan arc highlight
    // Central gold coin (NO currency symbol / text!)
    [146, 78, 12],     // 6: coin bronze deep rim
    [214, 142, 24],    // 7: coin antique gold mid
    [250, 204, 52],    // 8: coin bright gold face
    [255, 242, 142],   // 9: coin specular bevel
    [255, 255, 255],   // 10: pure white sliding sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushWithOutline() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rot = p * Math.PI; // 180deg seamless swap for two symmetric arrows!
    const sheen = -18 + (p * 42);
    grid.fill(0);

    const cx = 33.5, cy = 33.5;

    // 1. Two thick blue clockwise arrows encircling the coin
    const rOut = 26.2, rIn = 19.6;
    for (let s = 0; s < 2; s++) {
      const startA = rot + s * Math.PI - 2.35;
      const arcLen = 2.05;
      const steps = 60;
      for (let i = 0; i <= steps; i++) {
        const a = startA + (i / steps) * arcLen;
        const midR = (rOut + rIn) * 0.5;
        const px = cx + Math.cos(a) * midR;
        const py = cy + Math.sin(a) * midR;
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const r = Math.hypot(dx, dy);
            if (r > 3.3) continue;
            const ix = Math.round(px + dx), iy = Math.round(py + dy);
            if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) continue;
            const lit = -(dx * 0.35 + dy * 0.72) / 3.3;
            let c = lit > 0.35 ? 4 : (lit < -0.35 ? 2 : 3);
            if (i > steps * 0.72) c = lit > 0.2 ? 5 : 4;
            grid[iy * S + ix] = c;
          }
        }
      }
      // Crisp clockwise arrowhead at end of arc
      const endA = startA + arcLen;
      const midR = (rOut + rIn) * 0.5;
      const bx = cx + Math.cos(endA) * midR;
      const by = cy + Math.sin(endA) * midR;
      const tx = -Math.sin(endA), ty = Math.cos(endA);
      const nx = Math.cos(endA), ny = Math.sin(endA);
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const along = dx * tx + dy * ty;
          const perp = dx * nx + dy * ny;
          if (along < -1 || along > 8.5) continue;
          const hw = (1 - Math.max(0, along) / 8.5) * 6.8;
          if (Math.abs(perp) <= hw) {
            const ix = Math.round(bx + dx), iy = Math.round(by + dy);
            if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) {
              grid[iy * S + ix] = perp > 1.2 ? 4 : (perp < -1.5 ? 2 : 5);
            }
          }
        }
      }
    }

    // 2. Central sculpted golden coin (smooth rim & star-free diamond emblem, NO currency mark!)
    const coinR = 13.8;
    for (let y = 18; y <= 49; y++) {
      for (let x = 18; x <= 49; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > coinR) continue;
        let c = 8;
        if (d > coinR - 2.3) {
          c = (dx + dy < 0) ? 9 : 6;
        } else if (d > coinR - 3.4) {
          c = 1; // crisp coin rim groove
        } else {
          // Recessed inner face with subtle raised beveled diamond motif
          const dia = Math.abs(dx) + Math.abs(dy);
          if (dia < 5.6 && dia > 3.2) c = (dx + dy < 0) ? 9 : 6;
          else if (dia <= 3.2) c = 8;
          else c = (dx + dy > 4) ? 7 : 8;
        }
        // Smooth diagonal white sheen gliding across gold coin surface
        const sDist = Math.abs((dx + dy * 0.7) - sheen);
        if (sDist < 2.2 && d < coinR - 1.0) c = 10;
        else if (sDist < 4.2 && d < coinR - 1.0 && c !== 1) c = 9;
        grid[y * S + x] = c;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return subscription_16bit;
},
function(){
const invoicebill_16bit = (() => {
  // 請求書発行　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 42],      // 1: dark outline
    // White tall document paper
    [126, 146, 186],   // 2: paper deep underside
    [194, 210, 234],   // 3: paper cool shade / crease
    [240, 246, 255],   // 4: paper bright
    [255, 255, 255],   // 5: pure white top bevel
    // Gold circular seal on top
    [152, 82, 12],     // 6: gold shadow
    [224, 152, 24],    // 7: gold mid
    [255, 218, 68],    // 8: gold bright
    [255, 250, 178],   // 9: gold glint
    // Blue horizontal lines extending sequentially
    [24, 72, 168],     // 10: blue line shadow
    [42, 134, 238],    // 11: blue line vivid
    [102, 198, 255],   // 12: blue line top bevel
    // Lower-right green stamp dot
    [16, 98, 52],      // 13: green shadow
    [42, 206, 98],     // 14: green bright
    [194, 255, 206],   // 15: green pop glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame 0 shows all 3 bars drawn nicely & green dot gleaming!
    const p = ((t + 30) % N) / N;
    grid.fill(0);

    // 1. Tall rounded white invoice card (x=14..53, y=8..59)
    const x0 = 14, y0 = 8, x1 = 53, y1 = 59;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 5)) continue;
        let c = 4;
        if (y <= y0 + 1) c = 5;
        else if (y >= y1 - 3) c = 2;
        else if (y === y1 - 4 || x >= x1 - 1) c = 3;
        grid[y * S + x] = c;
      }
    }

    // 2. Gold circular seal emblem near top-center (NO text or currency symbol!)
    const gcx = 33.5, gcy = 19.5;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.8) continue;
        let c = 8;
        if (d > 5.2) c = (dx + dy < 0) ? 9 : 6;
        else if (d > 4.2) c = 6;
        else c = (dx + dy < -1) ? 9 : (dx + dy > 2 ? 7 : 8);
        grid[(Math.round(gcy) + dy) * S + (Math.round(gcx) + dx)] = c;
      }
    }

    // 3. Three blue horizontal bars extending cleanly left -> right sequentially
    const barDefs = [
      { y: 31, fullW: 27, s: 0.04, e: 0.24 },
      { y: 39, fullW: 22, s: 0.22, e: 0.42 },
      { y: 47, fullW: 16, s: 0.40, e: 0.58 },
    ];
    for (const b of barDefs) {
      let frac = 0;
      if (p >= b.e && p < 0.88) frac = 1.0;
      else if (p >= b.s && p < b.e) frac = (p - b.s) / (b.e - b.s);
      else frac = 0.08;
      const bw = Math.max(3, Math.round(b.fullW * frac));
      const bx0 = 20, bx1 = bx0 + bw;
      for (let y = b.y; y <= b.y + 3; y++) {
        for (let x = bx0; x <= bx1; x++) {
          if (!inRoundRect(x, y, bx0, b.y, bx1, b.y + 3, 1)) continue;
          grid[y * S + x] = y === b.y ? 12 : (y === b.y + 3 ? 10 : 11);
        }
      }
    }

    // 4. Lower-right green circular dot pops brightly once 3rd bar finishes!
    const stampPop = p >= 0.58 && p < 0.88;
    const stampPeak = p >= 0.58 && p < 0.72 ? Math.sin(((p - 0.58) / 0.14) * Math.PI) : 0;
    const sr = stampPop ? (4.6 + stampPeak * 1.1) : 3.2;
    const scx = 45.5, scy = 49.5;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > sr) continue;
        let c = stampPop ? 14 : 3;
        if (stampPop) {
          if (d > sr - 1.1 && dy > 0) c = 13;
          else if (d < 2.2) c = 15;
        }
        grid[(Math.round(scy) + dy) * S + (Math.round(scx) + dx)] = c;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return invoicebill_16bit;
},
function(){
const planupgrade_16bit = (() => {
  // プラン上位変更　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 20, 42],      // 1: dark outline
    // Blue rounded-square badge background
    [20, 56, 146],     // 2: badge deep 3D bottom lip
    [34, 112, 222],    // 3: badge vivid blue mid
    [76, 174, 255],    // 4: badge top bevel
    [142, 214, 255],   // 5: badge corner sheen
    // Golden crown
    [148, 82, 12],     // 6: crown bronze shadow
    [224, 152, 24],    // 7: crown antique gold
    [255, 220, 68],    // 8: crown vivid bright gold
    [255, 255, 232],   // 9: pure white gleam flash
    // Crisp upward cyan-white arrow
    [24, 148, 222],    // 10: arrow shadow cyan
    [138, 238, 255],   // 11: arrow bright cyan
    [255, 255, 255],   // 12: arrow pure white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    // 1. Blue rounded-square badge body (x=9..58, y=10..57)
    const x0 = 9, y0 = 10, x1 = 58, y1 = 57;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 10)) continue;
        let c = 3;
        if (y <= y0 + 2) c = 4;
        if (y === y0 + 1 && x >= x0 + 9 && x <= x1 - 12) c = 5;
        if (x <= x0 + 1) c = 4;
        if (y >= y1 - 4) c = 2;
        if (y === y1 - 5 && x >= x0 + 8 && x <= x1 - 8) c = 4;
        grid[y * S + x] = c;
      }
    }

    // 2. Golden crown rises cleanly upward one notch and gleams white!
    const rise = Math.round((0.5 + 0.5 * Math.sin(u + 0.8)) * 3.8);
    const flash = Math.pow(Math.max(0, Math.sin(u + 0.8)), 3);
    const cx = 29, baseY = 44 - rise;

    // Crown polygon mask with 3 bold peaks
    const crownPts = [];
    for (let dy = -17; dy <= 0; dy++) {
      const y = baseY + dy;
      for (let dx = -12; dx <= 12; dx++) {
        const x = cx + dx;
        let inCrown = false;
        if (dy >= -5) {
          inCrown = Math.abs(dx) <= 11;
        } else {
          const ad = Math.abs(dx);
          // Center sharp high peak
          const pMid = (1 - (dy + 5) / -12) * 5.2;
          // Left & right side peaks tilted subtly outward
          const pSide = (1 - (dy + 5) / -9) * 3.4;
          if (dy >= -17 && ad <= pMid) inCrown = true;
          if (dy >= -14 && Math.abs(ad - 9.0) <= pSide) inCrown = true;
        }
        if (!inCrown) continue;
        let c = 8;
        if (flash > 0.5 && dy < -3 && dx < 4) c = 9;
        else if (dy >= -2 || dx > 7) c = 6;
        else if (dy >= -5) c = (Math.abs(dx) % 5 === 0) ? 9 : 7;
        else if (dx < -4) c = 9;
        crownPts.push([x, y, c]);
      }
    }
    // Crisp dark rim behind crown so gold pops off blue badge
    for (const [kx, ky] of crownPts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        grid[(ky + oy) * S + (kx + ox)] = 1;
      }
    }
    for (const [kx, ky, col] of crownPts) {
      grid[ky * S + kx] = col;
    }
    // Little pearl/white orbs crowning the 3 peaks
    for (const [px, py] of [[cx, baseY - 18], [cx - 9, baseY - 15], [cx + 9, baseY - 15]]) {
      grid[py * S + px] = 9;
      grid[(py - 1) * S + px] = 1;
      grid[py * S + (px - 1)] = 1;
      grid[py * S + (px + 1)] = 1;
    }

    // 3. Upward bouncing crisp cyan-white arrow on right side of badge
    const aBounce = Math.round((0.5 + 0.5 * Math.sin(u + 0.3)) * 3.5);
    const ax = 48, ay = 35 - aBounce;
    const arrowPts = [];
    // Arrowhead
    for (let d = 0; d <= 5; d++) {
      for (let dx = -d; dx <= d; dx++) {
        arrowPts.push([ax + dx, ay - 9 + d, dx < 0 ? 12 : 11]);
      }
    }
    // Vertical shaft
    for (let y = ay - 3; y <= ay + 8; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        arrowPts.push([ax + dx, y, dx < 0 ? 12 : (dx === 2 ? 10 : 11)]);
      }
    }
    for (const [px, py] of arrowPts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        grid[(py + oy) * S + (px + ox)] = 1;
      }
    }
    for (const [px, py, col] of arrowPts) {
      grid[py * S + px] = col;
    }

    flushWithOutline();
    return canvas;
  };
})();
return planupgrade_16bit;
},
function(){
const freetrial_16bit = (() => {
  // 無料お試し　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 34, 24],      // 1: crisp dark green-black outline
    // Green rounded trial tag card
    [16, 86, 48],      // 2: tag deep underside shadow
    [30, 162, 80],     // 3: tag vivid emerald mid
    [76, 224, 114],    // 4: tag bright upper bevel
    [156, 248, 174],   // 5: tag corner sheen
    // White twinkling star
    [186, 206, 232],   // 6: star cool shade
    [255, 255, 255],   // 7: pure white star / glint
    // Small sky-cyan hourglass & silver grommet
    [22, 114, 186],    // 8: hourglass frame shadow
    [68, 202, 255],    // 9: hourglass bright cyan
    [186, 244, 255],   // 10: sand / glass highlight
    [194, 208, 226],   // 11: metal grommet rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Gentle left-right sway (+-2px) of the tag
    const swayX = Math.round(Math.sin(u) * 2.2);
    const starFlash = Math.pow(Math.max(0, Math.sin(u + 0.7)), 3);

    const x0 = 9 + swayX, y0 = 18, x1 = 58 + swayX, y1 = 49;

    // 1. Horizontal green rounded tag with pointed left collar tip
    for (let y = y0; y <= y1; y++) {
      for (let x = x0 - 4; x <= x1; x++) {
        const dyMid = Math.abs(y - 33.5);
        const leftCut = x < x0 + 7 && (x - (x0 - 4)) < dyMid * 0.72;
        if (leftCut) continue;
        if (x < x0 && dyMid > 11) continue;
        if (!inRoundRect(x, y, x0 - 4, y0, x1, y1, 6)) continue;
        let c = 3;
        if (y <= y0 + 2) c = 4;
        if (y === y0 + 1 && x >= x0 + 8 && x <= x1 - 10) c = 5;
        if (y >= y1 - 3) c = 2;
        if (y === y1 - 4 && x >= x0 + 8 && x <= x1 - 6) c = 4;
        grid[y * S + x] = c;
      }
    }

    // Tag string eyelet hole on left tapered tip (with crisp silver rim)
    const hx = x0 + 4, hy = 33.5;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.1 && d > 2.2) grid[Math.round(hy + dy) * S + (hx + dx)] = 11;
        else if (d <= 2.2) grid[Math.round(hy + dy) * S + (hx + dx)] = 0;
      }
    }

    // 2. White twinkling 4-point star inside left-center of green tag
    const sx = 28 + swayX, sy = 33.5;
    const sR = 7.6 + starFlash * 1.9;
    const starPts = [];
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.pow(Math.abs(dx) / sR, 0.56) + Math.pow(Math.abs(dy) / (sR + 0.8), 0.56);
        if (d <= 1.0) starPts.push([sx + dx, Math.round(sy + dy), (dx > 1 && dy > 1) && starFlash < 0.4 ? 6 : 7]);
      }
    }
    for (const [px, py] of starPts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if (grid[(py + oy) * S + (px + ox)] !== 0) grid[(py + oy) * S + (px + ox)] = 1;
      }
    }
    for (const [px, py, col] of starPts) grid[py * S + px] = col;

    // 3. Cute sky-cyan hourglass right beside star (NO digits/letters!)
    const gx = 46 + swayX, gy = 33;
    const hgPts = [];
    // Top & bottom cap bars
    for (let dx = -6; dx <= 6; dx++) {
      hgPts.push([gx + dx, gy - 9, 8]);
      hgPts.push([gx + dx, gy - 8, 9]);
      hgPts.push([gx + dx, gy + 8, 9]);
      hgPts.push([gx + dx, gy + 9, 8]);
    }
    // Conical bulbs top & bottom
    for (let dy = -7; dy <= 7; dy++) {
      const ad = Math.abs(dy);
      const hw = Math.max(1, Math.round(ad * 0.72));
      for (let dx = -hw; dx <= hw; dx++) {
        const isEdge = Math.abs(dx) === hw;
        let c = isEdge ? 8 : 9;
        // Pale cyan sand settled inside lower bulb & top triangle
        if (dy > 2 && Math.abs(dx) < hw) c = 10;
        if (dy < -2 && dy > -5 && Math.abs(dx) < hw - 1) c = 10;
        if (dy === 0 || dy === 1) c = 7;
        hgPts.push([gx + dx, gy + dy, c]);
      }
    }
    for (const [px, py] of hgPts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if (grid[(py + oy) * S + (px + ox)] !== 0) grid[(py + oy) * S + (px + ox)] = 1;
      }
    }
    for (const [px, py, col] of hgPts) grid[py * S + px] = col;

    flushWithOutline();
    return canvas;
  };
})();
return freetrial_16bit;
},
function(){
const teamworkspace_16bit = (() => {
  // チーム空間　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 16, 32],      // 1: dark outline
    // Dark-navy rounded workspace frame
    [22, 28, 56],      // 2: frame deep 3D bottom lip
    [38, 48, 86],      // 3: frame mid navy
    [68, 84, 134],     // 4: frame upper bevel
    [12, 18, 38],      // 5: dark recessed screen bg
    // Left Blue user bust
    [22, 62, 152],     // 6: blue shadow
    [42, 134, 238],    // 7: blue mid
    [118, 212, 255],   // 8: blue bright glow rim
    // Center Green user bust
    [16, 86, 48],      // 9: green shadow
    [36, 184, 92],     // 10: green mid
    [126, 250, 158],   // 11: green bright glow rim
    // Right Orange user bust
    [156, 62, 16],     // 12: orange shadow
    [238, 126, 28],    // 13: orange mid
    [255, 206, 108],   // 14: orange bright glow rim
    [255, 255, 255],   // 15: pure white rim flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function drawPerson(cx, baseY, headR, shW, base, glow) {
    const headY = baseY - 16 - (headR > 5 ? 2 : 0);
    const pts = [];
    // Head circle
    for (let dy = -Math.ceil(headR); dy <= Math.ceil(headR); dy++) {
      for (let dx = -Math.ceil(headR); dx <= Math.ceil(headR); dx++) {
        const d = Math.hypot(dx, dy) / headR;
        if (d > 1.0) continue;
        let c = base + 1;
        if (d > 0.72 && glow > 0.35) c = glow > 0.7 ? 15 : base + 2;
        else if (dx + dy < -1.5) c = base + 2;
        else if (dx + dy > 2.2) c = base;
        pts.push([cx + dx, headY + dy, c]);
      }
    }
    // Rounded shoulders arch
    for (let dy = -10; dy <= 0; dy++) {
      for (let dx = -shW; dx <= shW; dx++) {
        const nd = Math.hypot(dx / shW, (dy + 0.5) / 10.5);
        if (nd > 1.0) continue;
        let c = base + 1;
        if (nd > 0.78 && glow > 0.35) c = glow > 0.7 ? 15 : base + 2;
        else if (dx < -shW * 0.3) c = base + 2;
        else if (dx > shW * 0.3 || dy > -2) c = base;
        pts.push([cx + dx, baseY + dy, c]);
      }
    }
    // Crisp dark rim separating overlapping people
    for (const [px, py] of pts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        grid[(py + oy) * S + (px + ox)] = 1;
      }
    }
    for (const [px, py, col] of pts) grid[py * S + px] = col;
  }

  function flushWithOutline() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    grid.fill(0);

    // 1. Wide dark-navy rounded workspace panel (x=5..62, y=14..53)
    const x0 = 5, y0 = 14, x1 = 62, y1 = 53;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 8)) continue;
        let c = 3;
        if (y <= y0 + 2) c = 4;
        else if (x <= x0 + 1) c = 4;
        else if (y >= y1 - 3) c = 2;
        grid[y * S + x] = c;
      }
    }
    // Inner dark recessed viewport
    for (let y = 19; y <= 47; y++) {
      for (let x = 10; x <= 57; x++) {
        if (inRoundRect(x, y, 10, 19, 57, 47, 5)) grid[y * S + x] = 5;
      }
    }

    // Center lights up first, then left & right glow harmoniously!
    const centerGlow = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const sideGlow = (p >= 0.24 && p < 0.72) ? Math.sin(((p - 0.24) / 0.48) * Math.PI) : 0;

    // Subtle left blue & right orange members slightly behind center green member
    drawPerson(19, 44, 5.0, 7, 6, sideGlow);
    drawPerson(48, 44, 5.0, 7, 12, sideGlow);
    drawPerson(34, 46, 5.8, 9, 9, centerGlow);

    flushWithOutline();
    return canvas;
  };
})();
return teamworkspace_16bit;
},
function(){
const auditlog_16bit = (() => {
  // 操作履歴確認　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 42],      // 1: dark outline
    // White document card
    [126, 146, 186],   // 2: paper underside shade
    [194, 210, 234],   // 3: paper cool bevel
    [240, 246, 255],   // 4: paper bright
    [255, 255, 255],   // 5: pure white highlight
    // Horizontal blue bars -> scan turns them green!
    [26, 78, 174],     // 6: blue shadow
    [52, 148, 242],    // 7: blue mid
    [18, 118, 62],     // 8: green scanned shadow
    [48, 214, 108],    // 9: green scanned bright
    // Cyan magnifying glass & handle
    [22, 112, 188],    // 10: lens rim dark blue
    [76, 208, 255],    // 11: lens rim vivid cyan
    [186, 246, 255],   // 12: lens glass sheen
    [156, 86, 24],     // 13: handle bronze shade
    [224, 148, 52],    // 14: handle warm highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Smooth top -> bottom scan across 4 bars (phase shift so frame 0 shows mid-scan!)
    const p = ((t + 16) % N) / N;
    const scanY = p < 0.72 ? (18 + (p / 0.72) * 32) : (50 - ((p - 0.72) / 0.28) * 32);
    grid.fill(0);

    // 1. White document card (x=10..48, y=9..57)
    const x0 = 10, y0 = 9, x1 = 48, y1 = 57;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 5)) continue;
        let c = 4;
        if (y <= y0 + 1) c = 5;
        else if (y >= y1 - 3) c = 2;
        else if (y === y1 - 4 || x >= x1 - 1) c = 3;
        grid[y * S + x] = c;
      }
    }

    // 2. Four blue horizontal bars (rows already scanned turn vivid green!)
    const barYs = [18, 28, 38, 48];
    const barWs = [25, 22, 26, 20];
    for (let i = 0; i < 4; i++) {
      const by = barYs[i];
      const scanned = (p < 0.85) && (by <= scanY + 2);
      const topC = scanned ? 9 : 7;
      const botC = scanned ? 8 : 6;
      for (let y = by; y <= by + 3; y++) {
        for (let x = 16; x <= 16 + barWs[i]; x++) {
          if (!inRoundRect(x, y, 16, by, 16 + barWs[i], by + 3, 1)) continue;
          grid[y * S + x] = y <= by + 1 ? topC : botC;
        }
      }
    }

    // 3. Cyan-rimmed magnifying glass gliding vertically down the right side
    const lx = 43, ly = Math.round(scanY);
    const magPts = [];
    // Angled wooden/amber handle extending down-right from rim
    for (let d = 9; d <= 18; d++) {
      const hx = lx + d * 0.78;
      const hy = ly + d * 0.78;
      if (hx >= 59 || hy >= 62) continue;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= 2.1) {
            magPts.push([Math.round(hx + ox), Math.round(hy + oy), oy < 0 ? 14 : 13]);
          }
        }
      }
    }
    // Circular glass rim & translucent-feeling pale cyan tint streak (NO alpha!)
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.2) continue;
        if (d >= 7.0) {
          magPts.push([lx + dx, ly + dy, dx + dy < 0 ? 12 : (dx + dy > 5 ? 10 : 11)]);
        } else if (d < 6.8 && ((dx + dy >= -4 && dx + dy <= -2) || (dx + dy === 1))) {
          // Crisp diagonal glass glare streak (keeps line underneath legible)
          magPts.push([lx + dx, ly + dy, 12]);
        }
      }
    }
    // Stamp crisp 1px dark rim around magnifier ring/handle over white document
    for (const [px, py] of magPts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = px + ox, ny = py + oy;
        if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && grid[ny * S + nx] !== 0) {
          grid[ny * S + nx] = 1;
        }
      }
    }
    for (const [px, py, col] of magPts) {
      if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2) {
        grid[py * S + px] = col;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return auditlog_16bit;
},
function(){
const shieldalert_16bit = (() => {
  // 不正検知警告　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 12, 18],      // 1: dark crimson-black outline
    // Vivid red heraldic crest shield
    [132, 18, 28],     // 2: shield deep maroon shadow
    [206, 36, 48],     // 3: shield vivid red mid
    [248, 86, 86],     // 4: shield bright highlight bevel
    [255, 168, 162],   // 5: shield corner specular
    // Alert pulse ring
    [238, 66, 72],     // 6: expanding red alert ring
    // Bold white exclamation mark
    [214, 186, 188],   // 7: soft blink dim shade
    [255, 255, 255],   // 8: pure white bold flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.14) return 15.5 + v * 20;
    if (v < 0.50) return 18.2;
    return 18.2 * Math.pow(Math.max(0, 1 - (v - 0.50) / 0.50), 0.72);
  }

  function flushWithOutline() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame 0 shows crisp red alert ring expanding & bright white exclamation mark!
    const p = ((t + 12) % N) / N;
    grid.fill(0);

    const cx = 33.5, topY = 12, shH = 44;

    // 1. Expanding red alert wave ring radiating outside shield perimeter
    if (p < 0.58) {
      const rp = p / 0.58;
      const scale = 1.06 + rp * 0.30;
      for (let y = 4; y <= 63; y++) {
        for (let x = 4; x <= 63; x++) {
          const sy = (y - 34) / scale + 34;
          const v = (sy - topY) / shH;
          if (v < 0 || v > 1) continue;
          const hw = shieldHW(v) * scale;
          const dx = Math.abs(x - cx);
          const nearSide = Math.abs(dx - hw) < 1.8 && v >= 0.02 && v <= 0.98;
          const nearTop = v < 0.045 && dx <= hw;
          if (nearSide || nearTop) {
            grid[y * S + x] = 6;
          }
        }
      }
    }

    // 2. Main sculpted red heraldic crest shield
    for (let y = topY; y <= topY + shH; y++) {
      const v = (y - topY) / shH;
      const hw = shieldHW(v);
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const dx = x - cx;
        let c = 3;
        if (Math.abs(dx) > hw - 3.2 || v < 0.09) {
          c = dx < 0 ? 4 : 2;
        } else if (dx < 0) {
          c = v < 0.25 ? 5 : 4;
        } else if (dx > 6 || v > 0.72) {
          c = 2;
        }
        // Thin crisp inner ridge highlight line
        if (Math.abs(Math.abs(dx) - (hw - 4.0)) < 0.9 && v > 0.1 && v < 0.85) {
          c = dx < 0 ? 5 : 2;
        }
        grid[y * S + x] = c;
      }
    }

    // 3. Bold white exclamation mark flashes twice sharply per cycle
    const blinkDim = (t >= 6 && t <= 9) || (t >= 18 && t <= 21);
    const exCol = blinkDim ? 7 : 8;
    // Upper tapered vertical stem bar
    for (let y = 20; y <= 37; y++) {
      const hw = y < 23 ? 3.5 : (y > 34 ? 2.1 : 3.0);
      for (let x = Math.ceil(cx - hw - 1); x <= Math.floor(cx + hw + 1); x++) {
        grid[y * S + x] = Math.abs(x - cx) <= hw ? exCol : 1;
      }
    }
    for (let x = Math.ceil(cx - 3.5); x <= Math.floor(cx + 3.5); x++) {
      grid[19 * S + x] = 1;
      grid[38 * S + x] = Math.abs(x - cx) <= 2.1 ? 1 : grid[38 * S + x];
    }
    // Lower crisp square-round dot
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.9 && d > 2.8) grid[(44 + dy) * S + Math.round(cx + dx)] = 1;
        else if (d <= 2.8) grid[(44 + dy) * S + Math.round(cx + dx)] = exCol;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return shieldalert_16bit;
},
function(){
const kpigrowth_16bit = (() => {
  // KPI上昇グラフ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 22, 42],      // 1: dark outline
    // Blue sturdy L-shaped axis frame
    [20, 56, 146],     // 2: blue shadow
    [36, 114, 224],    // 3: blue rich mid
    [82, 180, 255],    // 4: blue bright bevel
    // Subtle background guide grid bars
    [146, 174, 212],   // 5: pale grid tick line
    // Vivid green upward trend polyline & tip arrow
    [14, 86, 48],      // 6: green shadow
    [28, 176, 86],     // 7: green rich mid
    [86, 238, 122],    // 8: green bright bevel
    [206, 255, 214],   // 9: green flash highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  const pts = [
    [18, 47], [30, 35], [39, 41], [52, 20]
  ];

  function stampSeg(ax, ay, bx, by, frac, cBase) {
    const steps = 40;
    const maxI = Math.floor(steps * Math.min(1, frac));
    for (let i = 0; i <= maxI; i++) {
      const u = i / steps;
      const px = ax + (bx - ax) * u;
      const py = ay + (by - ay) * u;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) > 2.8) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          grid[iy * S + ix] = dy < -1 ? cBase + 2 : (dy > 1 ? cBase : cBase + 1);
        }
      }
    }
  }

  function flushWithOutline() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame 0 shows crisp full upward growth line with bouncing arrow tip!
    const p = ((t + 26) % N) / N;
    grid.fill(0);

    // 1. Short crisp horizontal tick notches attached to Y-axis (NO floating dot beads!)
    for (const gy of [24, 38]) {
      for (let x = 15; x <= 17; x++) {
        grid[gy * S + x] = 5;
        grid[(gy + 1) * S + x] = 3;
      }
    }

    // 2. Sturdy blue 3D-beveled L-shaped axis bracket
    // Vertical Y axis (x=9..14, y=10..57)
    for (let y = 10; y <= 57; y++) {
      for (let x = 9; x <= 14; x++) {
        grid[y * S + x] = x <= 10 ? 4 : (x >= 13 ? 2 : 3);
      }
    }
    // Horizontal X axis (x=9..58, y=52..57)
    for (let y = 52; y <= 57; y++) {
      for (let x = 9; x <= 58; x++) {
        grid[y * S + x] = y <= 53 ? 4 : (y >= 56 ? 2 : 3);
      }
    }

    // 3. Green zigzag trend line draws smoothly left -> right, then arrow pops!
    const drawProg = p < 0.50 ? (p / 0.50) : 1.0;
    const tipBounce = (p >= 0.48 && p < 0.80) ? Math.sin(((p - 0.48) / 0.32) * Math.PI) : 0;

    const totalSegs = 3;
    for (let i = 0; i < totalSegs; i++) {
      const segStart = i / totalSegs;
      const segEnd = (i + 1) / totalSegs;
      if (drawProg > segStart) {
        const localFrac = Math.min(1, (drawProg - segStart) / (segEnd - segStart));
        const shiftEndY = i === 2 ? Math.round(-tipBounce * 3.0) : 0;
        stampSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1] + shiftEndY, localFrac, 6);
      }
    }

    // Crisp upward-right arrowhead popping at peak when drawn!
    if (drawProg > 0.88) {
      const tx = 52, ty = 20 - Math.round(tipBounce * 3.5);
      for (let dy = -2; dy <= 10; dy++) {
        for (let dx = -10; dx <= 4; dx++) {
          // Bold corner arrow pointing up-right into (tx+2, ty-2)
          const topBar = dy >= -2 && dy <= 2 && dx >= -9 && dx <= 3;
          const rightBar = dx >= -1 && dx <= 3 && dy >= -2 && dy <= 9;
          if (topBar || rightBar) {
            if (dx > 0 && dy > 2 && topBar && !rightBar) continue;
            grid[(ty + dy) * S + (tx + dx)] = tipBounce > 0.45 ? 9 : (dy < 1 ? 8 : 7);
          }
        }
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return kpigrowth_16bit;
},
function(){
const donutchart_16bit = (() => {
  // ドーナツグラフ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 20, 38],      // 1: dark outline
    // Blue slice (~42%)
    [20, 58, 148],     // 2: blue deep shadow
    [36, 118, 226],    // 3: blue rich mid
    [98, 192, 255],    // 4: blue bright bevel
    // Green slice (~33%)
    [16, 86, 48],      // 5: green deep shadow
    [32, 174, 86],     // 6: green rich mid
    [108, 240, 138],   // 7: green bright bevel
    // Orange slice (~25%, pops radially outward!)
    [156, 62, 14],     // 8: orange deep shadow
    [238, 126, 26],    // 9: orange rich mid
    [255, 196, 88],    // 10: orange bright bevel
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushWithOutline() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rot = p * Math.PI * 2; // smooth full clockwise rotation!
    // Orange slice pops gently outward and returns once per cycle
    const orangePop = (0.5 + 0.5 * Math.sin(p * Math.PI * 2 + 1.0)) * 4.2;

    grid.fill(0);
    const cx = 33.5, cy = 33.5;
    const rOut = 21.5, rIn = 10.2;

    // 3 slice definitions in radians summing to 2*PI:
    // Slice 0: Orange (0..0.25), Slice 1: Green (0.25..0.58), Slice 2: Blue (0.58..1.0)
    const slices = [
      { a0: -0.9, a1: 0.68, base: 8, pop: orangePop },
      { a0: 0.68, a1: 2.75, base: 5, pop: 0 },
      { a0: 2.75, a1: Math.PI * 2 - 0.9, base: 2, pop: 0 },
    ];

    for (const sl of slices) {
      const midA = (sl.a0 + sl.a1) * 0.5 + rot;
      const sx = cx + Math.cos(midA) * sl.pop;
      const sy = cy + Math.sin(midA) * sl.pop;
      const sA0 = sl.a0 + rot;
      const span = sl.a1 - sl.a0;

      for (let y = 5; y <= 62; y++) {
        for (let x = 5; x <= 62; x++) {
          const dx = x - sx, dy = y - sy;
          const d = Math.hypot(dx, dy);
          if (d < rIn || d > rOut) continue;
          let ang = Math.atan2(dy, dx);
          let rel = ((ang - sA0) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          if (rel > span) continue;

          // Crisp 1px dark radial seam between slices
          const nearSeam = rel < 0.055 || rel > span - 0.055;
          if (nearSeam) {
            grid[y * S + x] = 1;
            continue;
          }

          // Fixed upper-left 3D bevel lighting for tactile donut thickness
          const lit = -(dx * 0.45 + dy * 0.72) / rOut;
          let c = sl.base + 1;
          if (d > rOut - 2.4 && dy > 2) c = sl.base;
          else if (d < rIn + 1.8 && dy < -1) c = sl.base;
          else if (lit > 0.35 || (d > rOut - 2.2 && dy < -2)) c = sl.base + 2;
          else if (lit < -0.35) c = sl.base;
          grid[y * S + x] = c;
        }
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return donutchart_16bit;
},
function(){
const funnelchart_16bit = (() => {
  // ファネル分析　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 22, 42],      // 1: dark outline
    // Top wide tier: blue
    [20, 58, 148],     // 2: blue shadow
    [36, 114, 224],    // 3: blue rich mid
    [82, 180, 255],    // 4: blue upper bevel
    // Middle tier: sky-cyan
    [20, 118, 192],    // 5: cyan shadow
    [52, 186, 248],    // 6: cyan vivid mid
    [144, 232, 255],   // 7: cyan bright bevel
    // Bottom narrow tier: emerald green
    [16, 92, 52],      // 8: green shadow
    [36, 184, 92],     // 9: green vivid mid
    [114, 246, 146],   // 10: green bright bevel
    [214, 255, 222],   // 11: green bright glow flash
    [255, 255, 255],   // 12: pure white falling light drops
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushWithOutline() {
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
  }

  const tiers = [
    { y0: 12, y1: 24, hw0: 25.0, hw1: 18.0, base: 2 },
    { y0: 27, y1: 39, hw0: 17.5, hw1: 11.2, base: 5 },
    { y0: 42, y1: 55, hw0: 10.6, hw1: 6.2,  base: 8 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    grid.fill(0);

    const cx = 33.5;

    // 3 white glowing drops falling top -> middle -> bottom seamlessly!
    const drops = [0, 0.33, 0.66].map(off => (p + off) % 1);
    let bottomFlash = 0;
    for (const dp of drops) {
      if (dp >= 0.72 && dp <= 0.94) {
        bottomFlash = Math.max(bottomFlash, Math.sin(((dp - 0.72) / 0.22) * Math.PI));
      }
    }

    // 1. Three sculpted trapezoid funnel tiers (Blue -> Cyan -> Green)
    for (let ti = 0; ti < 3; ti++) {
      const tr = tiers[ti];
      const litBot = (ti === 2) ? bottomFlash : 0;
      for (let y = tr.y0; y <= tr.y1; y++) {
        const frac = (y - tr.y0) / (tr.y1 - tr.y0);
        const hw = tr.hw0 + (tr.hw1 - tr.hw0) * frac;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const nx = (x - cx) / hw;
          let c = tr.base + 1;
          if (litBot > 0.35) {
            c = litBot > 0.68 && Math.abs(nx) < 0.65 ? 11 : 10;
          } else {
            if (y <= tr.y0 + 1) c = tr.base + 2;
            else if (nx < -0.52) c = tr.base + 2;
            else if (nx > 0.50 || y >= tr.y1 - 1) c = tr.base;
          }
          grid[y * S + x] = c;
        }
      }
    }

    // 2. White luminous drops trickling smoothly from above through funnel tiers to exit bottom
    for (let i = 0; i < drops.length; i++) {
      const dp = drops[i];
      const dyPos = 8 + dp * 50; // traverses y=8..58 inside margins!
      const dxOff = i === 1 ? -4 * Math.max(0, 1 - dp * 2.2) : (i === 2 ? 4 * Math.max(0, 1 - dp * 2.2) : 0);
      const px = Math.round(cx + dxOff);
      const py = Math.round(dyPos);
      if (py >= 5 && py <= 59) {
        const r = dp < 0.4 ? 2.8 : 2.3;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) {
              const yy = py + dy, xx = px + dx;
              if (yy >= 4 && yy <= 61) {
                grid[yy * S + xx] = d < 1.6 ? 12 : 7;
              }
            }
          }
        }
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return funnelchart_16bit;
}
]);
