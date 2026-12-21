window.pixelBatch("2831-16bit",[
function(){
const suspenders_16bit = (() => {
  // サスペンダー　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 22, 42],      // 1: dark outline
    [22, 34, 72],      // 2: navy strap deep shadow
    [36, 56, 114],     // 3: navy strap mid
    [56, 84, 156],     // 4: navy strap lit
    [92, 122, 192],    // 5: strap elastic sheen
    [102, 56, 32],     // 6: leather patch shadow
    [156, 92, 52],     // 7: leather patch lit
    [104, 118, 140],   // 8: silver clip shadow
    [172, 184, 206],   // 9: silver clip mid
    [226, 236, 248],   // 10: silver clip lit
    [255, 254, 252],   // 11: pure metal glint
    [206, 162, 58]     // 12: brass adjuster accent
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawClip(cx, cy, tilt, glint) {
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    for (let ly = 0; ly <= 10; ly++) {
      const hw = ly < 3 ? 2.5 : (ly < 7 ? 3.2 : 2.6);
      for (let lx = -Math.round(hw); lx <= Math.round(hw); lx++) {
        let c = 9;
        if (ly === 0 || ly === 1) c = 8; // hinge loop
        else if (lx > 1 || ly >= 9) c = 8;
        else if (lx < -1 && ly < 7) c = 10;
        if (glint && ly >= 3 && ly <= 5 && lx <= 0) c = 11;
        if (ly === 9 && (Math.abs(lx) === 1)) c = 1; // tiny alligator teeth notch
        const wx = cx + (lx * cos - ly * sin);
        const wy = cy + (lx * sin + ly * cos);
        setPx(wx, wy, c);
      }
    }
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const stretch = Math.sin(ph) * 2.2; // gentle elastic stretch & rebound!
    const sway = Math.sin(ph - 0.5) * 1.4;
    const cx = 34;

    // 1. Crossed back X navy elastic straps (taller, sleeker suspender silhouette!)
    // Left-to-right diagonal (back strap)
    for (let i = 0; i <= 46; i++) {
      const u = i / 46;
      const sx = 21 + u * 26;
      const sy = 9 + u * (39 + stretch);
      for (let w = -1.9; w <= 1.9; w += 0.65) {
        const rib = (i % 3 === 0);
        setPx(sx + w, sy, w > 0.9 ? 2 : (w < -0.9 ? 4 : (rib ? 2 : 3)));
      }
    }
    // Right-to-left diagonal (top crossing strap)
    for (let i = 0; i <= 46; i++) {
      const u = i / 46;
      const sx = 47 - u * 26;
      const sy = 9 + u * (39 + stretch);
      for (let w = -1.9; w <= 1.9; w += 0.65) {
        const rib = (i % 3 === 0);
        setPx(sx + w, sy, w > 0.9 ? 2 : (w < -0.9 ? 5 : (rib ? 3 : 4)));
      }
    }

    // Top shoulder loops curving slightly over the top
    for (const side of [-1, 1]) {
      for (let x = -4; x <= 4; x++) {
        const ax = cx + side * 13 + x;
        const ay = 9 + Math.round((x * x) / 10);
        for (let dy = -2; dy <= 1; dy++) {
          setPx(ax, ay + dy, dy < 0 ? 4 : 2);
        }
      }
    }

    // 2. Classic stitched brown leather X-cross patch at center intersection!
    const py0 = 28 + Math.round(stretch * 0.5);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 6) {
          const isRim = (Math.abs(dx) === 4 || Math.abs(dy) === 4);
          setPx(cx + dx, py0 + dy, isRim ? 6 : (dx + dy < 0 ? 7 : 6));
        }
      }
    }
    setPx(cx - 2, py0 - 2, 12); setPx(cx + 2, py0 - 2, 12);
    setPx(cx - 2, py0 + 2, 12); setPx(cx + 2, py0 + 2, 12);

    // 3. Brass length-adjuster buckles near lower straps
    const adjY = 40 + Math.round(stretch * 0.75);
    for (const side of [-1, 1]) {
      const ax = cx + side * 9;
      for (let dx = -3; dx <= 3; dx++) {
        setPx(ax + dx, adjY, 12);
        setPx(ax + dx, adjY + 1, 6);
      }
    }

    // 4. Lower vertical elastic tails & gleaming silver alligator clips!
    const clipY = 48 + Math.round(stretch);
    const gL = (t % 24 >= 4 && t % 24 <= 10);
    const gR = (t % 24 >= 16 && t % 24 <= 22);
    for (let j = 0; j < 4; j++) {
      setPx(21, clipY - 3 + j, 3); setPx(22, clipY - 3 + j, 4);
      setPx(46, clipY - 3 + j, 3); setPx(47, clipY - 3 + j, 2);
    }
    drawClip(21.5 + sway * 0.5, clipY, sway * 0.08, gL);
    drawClip(46.5 - sway * 0.5, clipY, -sway * 0.08, gR);

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return suspenders_16bit;
},
function(){
const chefcoat_16bit = (() => {
  // コックコート　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 28, 48],      // 1: dark outline
    [134, 154, 194],   // 2: white coat cool blue-gray shadow
    [186, 204, 232],   // 3: white coat mid shadow
    [232, 240, 252],   // 4: crisp white coat lit
    [255, 254, 252],   // 5: pure crisp white highlight
    [88, 102, 134],    // 6: button shadow / inner crease
    [164, 178, 204],   // 7: button base
    [255, 255, 240]    // 8: soft pearl button glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.4;
    const shineBtn = ((t / N) * 10) % 10;
    const cx = 34;

    // 1. Inside back neck opening
    for (let y = 9; y <= 14; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) setPx(x, y, 6);
    }

    // 2. Rolled / turned-up white sleeves swaying gently!
    for (const side of [-1, 1]) {
      for (let y = 14; y <= 46; y++) {
        const u = (y - 14) / 32;
        const sDx = sway * 0.85 * Math.pow(u, 1.45);
        const armCx = cx + side * (13.0 + u * 5.8) + sDx;
        // Slightly thicker turned-back cuff fold at wrist!
        const isCuff = y >= 40;
        const hw = (4.8 - u * 0.65) + (isCuff ? 0.8 : 0);
        for (let x = Math.round(armCx - hw); x <= Math.round(armCx + hw); x++) {
          const lx = (x - armCx) / hw;
          let c = 4;
          if (y === 40) c = 2; // crisp turned-up cuff fold crease
          else if (lx > 0.45 || (side === 1 && lx > 0.15)) c = 2;
          else if (lx > 0.12 || (isCuff && y >= 45)) c = 3;
          else if (lx < -0.35 && u < 0.78) c = 5;
          setPx(x, y, c);
        }
      }
    }

    // 3. Crisp double-breasted white chef jacket body!
    for (let y = 12; y <= 55; y++) {
      const u = (y - 12) / 43;
      const sh = sway * 0.4 * Math.pow(Math.max(0, (y - 34) / 21), 1.4);
      const hw = y < 18 ? 12.2 + (y - 12) * 0.4 : 14.6 + Math.sin(u * Math.PI * 0.6) * 0.4;
      for (let x = Math.round(cx - hw + sh); x <= Math.round(cx + hw + sh); x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        let c = 4;
        if (nx > 0.56 || y >= 54) c = 2;
        else if (nx > 0.25 || y >= 52) c = 3;
        else if (nx < -0.35 && y < 44) c = 5;
        // Double-breasted diagonal overlapping front panel line!
        const flapEdge = y < 22 ? 1.5 + (y - 12) * 0.55 : 7.0;
        if (Math.abs(dx - flapEdge) < 0.75 && y >= 15 && y <= 53) c = 1;
        else if (dx > flapEdge - 1.6 && dx < flapEdge && y >= 16) c = 5;
        else if (dx > flapEdge && dx < flapEdge + 1.5 && y >= 16) c = 3;
        // Subtle armhole seam shadow
        if (y >= 16 && y <= 40 && Math.abs(Math.abs(dx) - hw) < 1.0) c = 2;
        // Small breast welt pocket (viewer's right upper chest)
        if (y === 24 && dx >= 8 && dx <= 12) c = 2;
        if (y === 23 && dx >= 8 && dx <= 12) c = 5;
        setPx(x, y, c);
      }
    }

    // 4. Clean stand mandarin collar
    for (let y = 9; y <= 15; y++) {
      const hw = 7.6 + (y - 9) * 0.35;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        if (y === 9 || y === 15) setPx(x, y, dx > 3 ? 2 : 3);
        else setPx(x, y, dx > 3 ? 2 : (dx < -2 ? 5 : 4));
      }
    }

    // 5. Two parallel vertical columns of round chef buttons with shifting pale glow!
    const btnRows = [21, 28, 35, 42, 49];
    for (let i = 0; i < btnRows.length; i++) {
      const by = btnRows[i];
      const u = Math.max(0, (by - 34) / 21);
      const sh = Math.round(sway * 0.4 * u * u);
      const litL = Math.abs(shineBtn - i) < 1.0;
      const litR = Math.abs(shineBtn - (i + 0.5)) < 1.0;
      for (const [bx, lit] of [[cx - 4 + sh, litL], [cx + 4 + sh, litR]]) {
        setPx(bx, by, lit ? 8 : 7);
        setPx(bx + 1, by, 6);
        setPx(bx, by + 1, 6);
        setPx(bx + 1, by + 1, 6);
      }
    }

    // Crisp 1px chromatic outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return chefcoat_16bit;
},
function(){
const labcoat_16bit = (() => {
  // 白衣　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 30, 50],      // 1: dark outline
    [126, 146, 188],   // 2: white coat cool blue-gray shadow
    [176, 196, 226],   // 3: white coat mid shadow
    [228, 238, 250],   // 4: crisp white coat lit
    [255, 254, 252],   // 5: pure crisp white highlight
    [98, 118, 158]     // 6: deep interior coat shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const flare = (Math.sin(ph) * 0.5 + 0.5) * 4.2; // open hems billow gracefully outward!
    const cx = 36;

    // 1. Hollow inner back panel glimpsed inside open front V & lower flare!
    for (let y = 9; y <= 60; y++) {
      const gap = y < 28 ? 5.5 - (y - 9) * 0.14 : 2.8 + ((y - 28) / 32) * (2.5 + flare * 0.75);
      for (let x = Math.round(cx - gap); x <= Math.round(cx + gap); x++) {
        setPx(x, y, y < 18 ? 6 : 2);
      }
    }

    // 2. Long clean white sleeves
    for (const side of [-1, 1]) {
      for (let y = 13; y <= 49; y++) {
        const u = (y - 13) / 36;
        const sDx = side * flare * 0.25 * u * u;
        const armCx = cx + side * (13.2 + u * 8.6) + sDx;
        const hw = 4.9 - u * 0.65;
        for (let x = Math.round(armCx - hw); x <= Math.round(armCx + hw); x++) {
          const lx = (x - armCx) / hw;
          let c = 4;
          if (lx > 0.45 || (side === 1 && lx > 0.15)) c = 2;
          else if (lx > 0.12) c = 3;
          else if (lx < -0.35 && u < 0.78) c = 5;
          setPx(x, y, c);
        }
      }
    }

    // 3. Long flowing open-front white lab coat panels!
    for (let y = 11; y <= 62; y++) {
      const u = (y - 11) / 51;
      const skirtFlare = y > 30 ? Math.pow((y - 30) / 32, 1.35) * (4.5 + flare) : 0;
      const gap = y < 29 ? Math.max(1.8, (29 - y) * 0.25 + 1.8) : 1.8 + Math.pow((y - 29) / 33, 1.35) * (2.2 + flare * 0.85);
      const outer = 12.2 + (y < 20 ? (y - 11) * 0.15 : 0) + skirtFlare;

      for (const side of [-1, 1]) {
        const xIn = cx + side * gap;
        const xOut = cx + side * outer;
        const x0 = Math.round(Math.min(xIn, xOut));
        const x1 = Math.round(Math.max(xIn, xOut));
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          const distIn = Math.abs(x - xIn);
          const distOut = Math.abs(x - xOut);
          let c = 4;
          if (side === 1 && distOut < 4.5) c = 2;
          else if (side === 1 && distOut < 7.5) c = 3;
          else if (side === -1 && distOut < 4.0 && y < 52) c = 5;
          else if (distIn < 1.8) c = side === -1 ? 5 : 3;
          if (y >= 61) c = side === 1 ? 2 : 3;
          // Subtle fabric drape vertical folds
          if (y > 38 && Math.abs(dx - side * (outer - 5.2)) < 0.8) c = 3;
          setPx(x, y, c);
        }
      }
    }

    // 4. Notched tailored coat lapels
    for (const side of [-1, 1]) {
      for (let y = 10; y <= 29; y++) {
        const inner = cx + side * Math.max(1.8, (30 - y) * 0.24);
        const outer = cx + side * (5.8 + (y < 19 ? (y - 10) * 0.36 : (29 - y) * 0.42));
        const x0 = Math.round(Math.min(inner, outer));
        const x1 = Math.round(Math.max(inner, outer));
        for (let x = x0; x <= x1; x++) {
          const isEdge = (x === x0 || x === x1);
          setPx(x, y, isEdge ? 2 : (side === -1 ? 5 : 3));
        }
      }
    }

    // 5. Large signature chest pocket + two big hip pockets!
    // Chest pocket (viewer's right chest)
    for (let y = 24; y <= 31; y++) {
      for (let x = cx + 5; x <= cx + 10; x++) {
        if (y === 24) setPx(x, y, 2);
        else if (x === cx + 5 || x === cx + 10 || y === 31) setPx(x, y, 3);
      }
    }
    // Two large hip patch pockets moving slightly with skirt flare
    const pShift = Math.round(flare * 0.32);
    for (const side of [-1, 1]) {
      const px0 = side === -1 ? cx - 12 - pShift : cx + 5 + pShift;
      for (let y = 40; y <= 51; y++) {
        for (let x = px0; x <= px0 + 7; x++) {
          if (y === 40) setPx(x, y, 2);
          else if (x === px0 || x === px0 + 7 || y === 51) setPx(x, y, 3);
          else setPx(x, y, side === -1 ? 5 : 3);
        }
      }
    }

    // Two subtle small front buttons on left panel edge
    setPx(cx - 3, 32, 2); setPx(cx - 3, 39, 2);

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return labcoat_16bit;
},
function(){
const happicoat_16bit = (() => {
  // 法被　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 18, 40],      // 1: dark outline
    [20, 32, 74],      // 2: indigo deep shadow
    [34, 54, 120],     // 3: indigo festival blue mid
    [54, 82, 162],     // 4: indigo lit
    [146, 22, 42],     // 5: crimson red collar shadow
    [216, 40, 60],     // 6: crimson red collar vivid
    [252, 98, 108],    // 7: red highlight
    [164, 184, 220],   // 8: white wave / sash shadow
    [232, 240, 252],   // 9: crisp white wave lit
    [255, 254, 252]    // 10: pure white highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 2.4;
    const cx = 36;

    // 1. Wide boxy festival happi sleeves flapping spiritedly!
    for (const side of [-1, 1]) {
      for (let y = 14; y <= 38; y++) {
        const u = (y - 14) / 24;
        const flDx = side * Math.sin(ph - u * 1.4) * 1.8 * u;
        const flDy = Math.sin(ph - (side === 1 ? 0 : 0.6)) * 1.5 * u;
        const xStart = cx + side * 12;
        const xEnd = cx + side * 28 + flDx;
        const x0 = Math.round(Math.min(xStart, xEnd));
        const x1 = Math.round(Math.max(xStart, xEnd));
        for (let x = x0; x <= x1; x++) {
          const distFromBody = Math.abs(x - xStart);
          const py = y + Math.round(flDy * (distFromBody / 16));
          let c = 3;
          if (side === 1 && distFromBody > 9) c = 2;
          else if (side === -1 && y < 25) c = 4;
          // Crisp white wave arcs along sleeve bottom!
          const wv = Math.sin((x - x0) * 0.65) * 1.8 + 31;
          if (y >= wv && y <= wv + 2.4) c = side === 1 ? 8 : 10;
          else if (y > wv + 2.4) c = 2;
          if (distFromBody < 1.5 && y > 16) c = 1; // crisp seam crease
          setPx(x, py, c);
        }
      }
    }

    // 2. Square-cut indigo happi body with classic cresting white wave hem (NO text!)
    for (let y = 11; y <= 57; y++) {
      const u = Math.max(0, (y - 36) / 21);
      const hw = 13.5 + u * 2.2;
      const skSway = Math.sin(ph - u * 1.1) * 1.8 * u;
      for (let x = Math.round(cx - hw + skSway); x <= Math.round(cx + hw + skSway); x++) {
        const dx = x - (cx + skSway);
        let c = 3;
        if (dx > 6) c = 2;
        else if (dx < -5 && y < 44) c = 4;
        // Bold festive white rolling waves across bottom hem!
        const w1 = 44 + Math.sin(dx * 0.42 + 0.6) * 3.0;
        const w2 = 50 + Math.sin(dx * 0.48 - 1.2) * 2.6;
        if ((y >= w1 && y <= w1 + 2.2) || (y >= w2 && y <= w2 + 2.2)) {
          c = dx > 6 ? 8 : 10;
        } else if (y >= 54) {
          c = dx > 6 ? 8 : 9;
        } else if (y > w1 + 2.2 && y < w2) {
          c = 2;
        }
        // Subtle right-over-left skirt overlap crease
        if (y >= 38 && Math.abs(dx - 2.6) < 0.75) c = 1;
        setPx(x, y, c);
      }
    }

    // 3. Bold crimson-red festival collar lapels (right-over-left y-overlap!)
    for (let y = 10; y <= 34; y++) {
      const k = (y - 10) / 24;
      // Right under lapel
      const rx = cx + 6 - k * 10.5;
      if (y <= 26) {
        for (let w = 0; w < 4; w++) setPx(rx + w, y, w === 0 ? 7 : (w === 3 ? 5 : 6));
      }
      // Left over lapel (ON TOP!)
      const lx = cx - 6 + k * 10.5;
      for (let w = -1; w <= 3; w++) {
        if (w === 3) setPx(lx + w, y, 1);
        else setPx(lx + w, y, w <= 0 ? 7 : (w === 2 ? 5 : 6));
      }
    }
    // Red back collar band
    for (let x = cx - 7; x <= cx + 7; x++) {
      setPx(x, 10, 6);
      setPx(x, 11, 5);
    }

    // 4. Crisp thin white cloth waist sash (himo) with fluttering tied tails!
    for (let y = 34; y <= 37; y++) {
      for (let x = cx - 14; x <= cx + 14; x++) {
        const dx = x - cx;
        setPx(x, y, (y === 34 && dx < 6) ? 10 : (dx > 7 || y === 37 ? 8 : 9));
      }
    }
    // Sash bow knot
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) {
          setPx(cx + dx, 36 + dy, dy < 0 ? 10 : (dy > 1 ? 8 : 9));
        }
      }
    }
    // Energetic fluttering white sash tails!
    for (let j = 0; j < 15; j++) {
      const u = j / 14;
      const lx = cx - 2 - u * 3.5 + flap * u * 1.15;
      const rx = cx + 2 + u * 4.0 + flap * u * 1.3;
      setPx(lx, 37 + j, 10); setPx(lx + 1, 37 + j, 9);
      setPx(rx, 37 + j, 9); setPx(rx + 1, 37 + j, 8);
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return happicoat_16bit;
},
function(){
const parka_16bit = (() => {
  // マウンテンパーカー　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 22, 38],      // 1: dark outline
    [22, 34, 72],      // 2: navy deep shadow
    [36, 56, 114],     // 3: navy mid
    [58, 86, 156],     // 4: navy lit
    [164, 108, 18],    // 5: mustard yellow shadow
    [222, 162, 28],    // 6: golden yellow mid
    [250, 206, 54],    // 7: vivid outdoor yellow
    [255, 236, 128],   // 8: yellow lit highlight
    [40, 44, 58],      // 9: black waterproof zipper
    [162, 174, 198],   // 10: zipper pull / cord toggle
    [14, 22, 46]       // 11: hollow hood cavity
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 2.2;
    const cordSway = Math.sin(ph - 0.7) * 2.8;
    const cx = 36;

    // 1. Sporty structured navy hood peaking top
    for (let y = 7; y <= 21; y++) {
      const u = (y - 7) / 14;
      const hw = 5.8 + Math.sin(u * Math.PI * 0.74) * 8.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        if (y >= 11 && y <= 19 && ((dx / 6.5) ** 2 + ((y - 16) / 5.5) ** 2 <= 1.0)) {
          setPx(x, y, 11);
          continue;
        }
        let c = 3;
        if (dx > 5 || y > 19) c = 2;
        else if (dx < -4 && y < 16) c = 4;
        setPx(x, y, c);
      }
    }

    // 2. Color-blocked navy & yellow sleeves (navy top shoulder, yellow mid, navy velcro cuffs!)
    for (const side of [-1, 1]) {
      for (let y = 17; y <= 50; y++) {
        const u = (y - 17) / 33;
        const sDx = flap * 0.55 * u * u;
        const armCx = cx + side * (13.5 + u * 9.0) + sDx;
        const hw = 5.2 - u * 0.85;
        for (let x = Math.round(armCx - hw); x <= Math.round(armCx + hw); x++) {
          const lx = (x - armCx) / hw;
          let c;
          if (u < 0.28 || u > 0.84) {
            c = lx > 0.45 ? 2 : (lx < -0.35 ? 4 : 3); // navy shoulder & cuff
          } else {
            c = lx > 0.48 ? 5 : (lx > 0.15 ? 6 : (lx < -0.35 ? 8 : 7)); // bright yellow mid-sleeve!
          }
          if (Math.abs(u - 0.28) < 0.03 || Math.abs(u - 0.84) < 0.03) c = 1;
          setPx(x, y, c);
        }
      }
    }

    // 3. Torso with bold yellow chest/body & navy yoke + lower hem band!
    for (let y = 17; y <= 58; y++) {
      const u = (y - 17) / 41;
      const sh = flap * Math.pow(Math.max(0, (y - 34) / 24), 1.4);
      const hw = 14.0 + (y > 46 ? (y - 46) * 0.18 : 0);
      for (let x = Math.round(cx - hw + sh); x <= Math.round(cx + hw + sh); x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        const isNavyZone = (y < 29) || (y > 49);
        let c;
        if (isNavyZone) {
          c = (nx > 0.55 || y >= 57) ? 2 : (nx < -0.35 ? 4 : 3);
        } else {
          c = nx > 0.58 ? 5 : (nx > 0.28 ? 6 : (nx < -0.32 ? 8 : 7));
        }
        // Crisp seam dividing navy & yellow panels
        if (y === 29 || y === 49) c = 1;
        // Side waterproof zipper pockets (black diagonal lines!)
        if (y >= 39 && y <= 46 && Math.abs(Math.abs(dx) - (9.8 - (y - 39) * 0.25)) < 0.9) c = 9;
        // Chest waterproof zipper pocket (viewer's right)
        if (y >= 32 && y <= 37 && Math.abs(dx - 8.2) < 0.85) c = 9;
        setPx(x, y, c);
      }
    }

    // 4. Crisp black waterproof center zipper!
    for (let y = 19; y <= 57; y++) {
      const u = Math.max(0, (y - 34) / 24);
      const zx = cx + Math.round(flap * u * u);
      setPx(zx - 1, y, 9);
      setPx(zx, y, 9);
      if (y === 22) setPx(zx, y, 10);
    }

    // 5. Dangling hood drawstrings fluttering lively with cord stoppers!
    for (let j = 0; j < 13; j++) {
      const u = j / 12;
      const lx = cx - 4.5 + cordSway * Math.pow(u, 1.3);
      const rx = cx + 4.5 + cordSway * Math.pow(u, 1.3) * 1.1;
      setPx(lx, 19 + j, 9);
      setPx(rx, 19 + j, 9);
      if (j === 9) {
        setPx(lx, 19 + j, 10); setPx(rx, 19 + j, 10);
      }
      if (j === 12) {
        setPx(lx, 19 + j, 10); setPx(rx, 19 + j, 10);
      }
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return parka_16bit;
},
function(){
const roundglasses_16bit = (() => {
  // 丸眼鏡　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 26, 22],      // 1: dark outline
    [138, 94, 22],     // 2: gold frame deep shadow
    [198, 148, 40],    // 3: gold wire mid
    [244, 198, 72],    // 4: bright gold wire
    [255, 240, 158],   // 5: gold specular glint
    [172, 206, 236],   // 6: opaque lens soft blue edge
    [206, 228, 248],   // 7: opaque lens base tint
    [232, 244, 255],   // 8: opaque lens sheen
    [255, 255, 255]    // 9: pure white diagonal reflection band
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const shinePos = 6 + ((t / N) * 82); // slow diagonal white streak sweeping across both lenses!
    const lcx = 20, rcx = 44, cy = 32, rOut = 11.0, rIn = 9.0;

    // 1. Delicate temples (arms) tucked slightly behind left & right hinges
    for (const side of [-1, 1]) {
      const startX = side === -1 ? lcx - rOut + 0.5 : rcx + rOut - 0.5;
      for (let i = 0; i < 4; i++) {
        setPx(startX + side * (i * 0.6), cy - 2 - i * 0.8, i < 2 ? 3 : 2);
      }
      // Subtle gold hinge bars
      setPx(startX + side * 0.6, cy - 1, 4);
      setPx(startX + side * 0.6, cy, 2);
    }

    // 2. Curved arched gold nose bridge between lenses
    for (let x = 29; x <= 35; x++) {
      const nx = (x - 32) / 3.5;
      const by = cy - 2 - Math.round((1 - nx * nx) * 2.2);
      setPx(x, by, 5);
      setPx(x, by + 1, 3);
      setPx(x, by + 2, 2);
    }
    // Delicate nose pads peeking inside edges
    setPx(30, cy + 2, 4); setPx(34, cy + 2, 4);

    // 3. Round opaque icy-blue lenses + thin gold rims!
    for (const ccx of [lcx, rcx]) {
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rIn) {
            // 100% opaque glossy glass shading + moving diagonal white reflection band!
            const wx = ccx + dx;
            const wy = cy + dy;
            const diag = wx + wy * 0.85;
            const sDist = Math.abs(diag - shinePos);
            const sThin = Math.abs(diag - (shinePos - 6.0));
            let c = 7;
            if (d > rIn - 1.5 && dx + dy > 2) c = 6;
            else if (dx + dy < -5) c = 8;
            if (sDist < 2.2 || sThin < 0.85) c = 9;
            setPx(wx, wy, c);
          } else if (d <= rOut) {
            // Thin gleaming gold circular rim
            let c = 3;
            if (dx + dy > 5) c = 2;
            else if (dx + dy < -6) c = 5;
            else if (dx < 0 && dy < 2) c = 4;
            setPx(ccx + dx, cy + dy, c);
          }
        }
      }
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return roundglasses_16bit;
},
function(){
const totebag_16bit = (() => {
  // トートバッグ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [48, 36, 26],      // 1: dark outline
    [142, 122, 92],    // 2: canvas deep shadow
    [186, 166, 134],   // 3: canvas mid shadow
    [224, 206, 174],   // 4: natural ecru canvas base
    [244, 232, 206],   // 5: ecru canvas lit
    [255, 248, 230],   // 6: sunlit canvas rim
    [106, 86, 62]      // 7: interior bag opening dark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const handleBob = Math.round(Math.sin(ph) * 1.4);
    const sway = Math.sin(ph - 0.5) * 1.8;
    const cx = 34;

    // 1. Back arched long handle peeking behind bag rim
    for (let a = 180; a <= 360; a += 1.5) {
      const rad = (a * Math.PI) / 180;
      const hx = cx + 2 + Math.cos(rad) * 10.5;
      const hy = 27 + Math.sin(rad) * 16.5 + handleBob;
      for (let w = -1.6; w <= 1.6; w++) {
        setPx(hx + w, hy, w > 0.5 ? 2 : 3);
      }
    }

    // 2. Sturdy rectangular natural canvas tote bag body (corners sway softly!)
    for (let y = 26; y <= 58; y++) {
      const u = (y - 26) / 32;
      const sh = sway * Math.pow(u, 1.5);
      const hw = 18.5 - u * 1.5;
      for (let x = Math.round(cx - hw + sh); x <= Math.round(cx + hw + sh); x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        // Subtle heavy woven canvas crosshatch texture
        const weave = (((x + y) & 1) === 0);
        let c = weave ? 4 : 5;
        if (y === 26 || y === 27) {
          c = Math.abs(nx) < 0.85 ? 7 : 3; // dark recessed top opening
        } else if (nx > 0.65 || y >= 56) {
          c = 2; // side gusset & base shadow
        } else if (nx > 0.35 || y >= 53) {
          c = 3;
        } else if (nx < -0.45 && y < 44) {
          c = weave ? 5 : 6;
        }
        // Subtle top rim seam stitching
        if (y === 30) c = ((x & 1) === 0) ? 2 : 4;
        // Curved bottom corner tuck creases
        if (y >= 52 && Math.abs(nx) > 0.72) c = 2;
        setPx(x, y, c);
      }
    }

    // 3. Cute small outer patch pocket with stitched border!
    const pShift = Math.round(sway * 0.45);
    for (let y = 36; y <= 48; y++) {
      for (let x = cx - 7 + pShift; x <= cx + 7 + pShift; x++) {
        const isEdge = (x === cx - 7 + pShift || x === cx + 7 + pShift || y === 48);
        if (y === 36) setPx(x, y, 6);
        else if (y === 37) setPx(x, y, 2);
        else if (isEdge) setPx(x, y, 2);
        else setPx(x, y, x > cx + 2 + pShift ? 3 : 5);
      }
    }

    // 4. Foreground arched long tote strap handles sewn onto front rim!
    for (let a = 180; a <= 360; a += 1.2) {
      const rad = (a * Math.PI) / 180;
      const hx = cx + Math.cos(rad) * 10.5;
      const hy = 30 + Math.sin(rad) * 19.0 + handleBob;
      for (let w = -1.8; w <= 1.8; w += 0.6) {
        setPx(hx + w, hy, w > 0.6 ? 2 : (w < -0.7 ? 6 : 4));
      }
    }
    // Reinforced box-X stitching tabs anchoring front handles
    for (const side of [-1, 1]) {
      const tx = cx + side * 10.5;
      for (let dy = 0; dy <= 5; dy++) {
        setPx(tx - 1, 29 + dy, 5);
        setPx(tx, 29 + dy, 4);
        setPx(tx + 1, 29 + dy, 2);
      }
      setPx(tx, 34, 2);
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return totebag_16bit;
},
function(){
const shoulderbag_16bit = (() => {
  // ショルダーバッグ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 22, 18],      // 1: dark warm outline
    [102, 52, 24],     // 2: camel leather deep shadow
    [152, 86, 40],     // 3: camel mid shadow
    [204, 130, 68],    // 4: camel leather base
    [234, 174, 108],   // 5: camel lit highlight
    [252, 212, 152],   // 6: sunlit leather rim
    [156, 108, 22],    // 7: gold clasp shadow
    [236, 186, 56],    // 8: gold clasp vivid
    [255, 248, 198]    // 9: gold clasp bright spark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const strapSway = Math.sin(ph) * 2.2;
    const bagSway = Math.sin(ph - 0.6) * 1.1;
    const cx = 34;

    // 1. Long slender arched leather shoulder strap swaying gently!
    for (let a = 180; a <= 360; a += 1.2) {
      const rad = (a * Math.PI) / 180;
      const topBias = Math.abs(Math.sin(rad));
      const sx = cx + Math.cos(rad) * 19.5 + strapSway * topBias;
      const sy = 36 + Math.sin(rad) * 27.5;
      for (let w = -1.8; w <= 1.8; w += 0.6) {
        setPx(sx + w, sy, w > 0.6 ? 2 : (w < -0.7 ? 5 : 4));
      }
    }

    // 2. Rounded structured camel leather bag body
    for (let y = 31; y <= 57; y++) {
      const u = (y - 31) / 26;
      const sh = bagSway * u;
      const corner = y > 51 ? (y - 51) * 0.9 : 0;
      const hw = 19.0 - corner;
      for (let x = Math.round(cx - hw + sh); x <= Math.round(cx + hw + sh); x++) {
        const dx = x - (cx + sh);
        const nx = dx / Math.max(1, hw);
        let c = 4;
        if (nx > 0.65 || y >= 55) c = 2;
        else if (nx > 0.35 || y >= 53) c = 3;
        else if (nx < -0.45 && y < 48) c = 5;
        // Side leather gusset depth creases
        if (Math.abs(nx) > 0.85) c = 2;
        setPx(x, y, c);
      }
    }

    // 3. Curved rounded front leather flap with neat stitching!
    for (let y = 31; y <= 46; y++) {
      const u = (y - 31) / 15;
      const curveCut = y > 39 ? Math.pow((y - 39) / 7, 1.8) * 11.5 : 0;
      const hw = 19.2 - curveCut;
      for (let x = Math.round(cx - hw + bagSway * 0.25); x <= Math.round(cx + hw + bagSway * 0.25); x++) {
        const dx = x - (cx + bagSway * 0.25);
        const nx = dx / Math.max(1, hw);
        let c = 4;
        if (y === 31) c = 6;
        else if (y >= 45 || nx > 0.68) c = 2;
        else if (nx > 0.35 || y >= 43) c = 3;
        else if (nx < -0.35 && y < 38) c = 6;
        else if (y < 39 && nx < 0.2) c = 5;
        // Subtle stitched arc just inside flap rim
        if (y === 44 && ((x & 1) === 0)) c = 2;
        setPx(x, y, c);
      }
    }
    // Crisp dark flap drop shadow underneath
    for (let x = cx - 10; x <= cx + 10; x++) {
      setPx(x + bagSway * 0.25, 47, 2);
    }

    // 4. Brass side strap rings
    for (const side of [-1, 1]) {
      setPx(cx + side * 19, 34, 8);
      setPx(cx + side * 19, 35, 7);
    }

    // 5. Gleaming central gold turn-lock clasp!
    const gx = cx + Math.round(bagSway * 0.25), gy = 43;
    const isGlint = (t % 24 >= 6 && t % 24 <= 12);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 3 && Math.abs(dy) === 2) continue;
        let c = 8;
        if (dx > 1 || dy > 1) c = 7;
        else if (dx < 0 && dy < 0) c = isGlint ? 9 : 8;
        setPx(gx + dx, gy + dy, c);
      }
    }
    setPx(gx, gy, isGlint ? 9 : 7);

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    // Post-outline star sparkle on central gold clasp!
    if (isGlint && (t % 24 >= 8 && t % 24 <= 10)) {
      out[gy * S + gx] = 9;
      out[(gy - 1) * S + gx] = 9;
      out[(gy + 1) * S + gx] = 9;
      out[gy * S + gx - 1] = 9;
      out[gy * S + gx + 1] = 9;
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return shoulderbag_16bit;
},
function(){
const drawstringpouch_16bit = (() => {
  // 巾着袋　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [44, 18, 30],      // 1: dark outline
    [164, 72, 108],    // 2: pale pink deep fold shadow
    [214, 114, 148],   // 3: pink mid shadow
    [246, 166, 194],   // 4: soft pastel pink base
    [255, 208, 224],   // 5: pink lit puff
    [255, 236, 244],   // 6: soft highlight
    [134, 18, 38],     // 7: red braided cord shadow
    [212, 42, 64],     // 8: red cord vivid
    [252, 108, 118]    // 9: red cord glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const pinch = Math.sin(ph) * 1.6; // top frill subtly pinches tight & opens!
    const sway = Math.sin(ph - 0.6) * 2.4;
    const cx = 32;

    // 1. Ruffled pleated cloth crown opening above cord!
    for (let y = 10; y <= 23; y++) {
      const u = (y - 10) / 13; // 0 top ruffle -> 1 cord cinch
      const hw = (11.5 + pinch) * (1 - u * 0.42);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / Math.max(1, hw);
        const ripple = Math.round(Math.sin(nx * 10.5) * (1.2 - u * 0.8));
        const py = y + ripple;
        if (py < 9) continue;
        // Pleat valleys curving inward toward cord!
        const pleat = Math.cos(nx * 10.5);
        let c = 4;
        if (y <= 12 && pleat < -0.2) c = 2;
        else if (nx > 0.55 || pleat < -0.45) c = 2;
        else if (pleat < 0.05) c = 3;
        else if (pleat > 0.45 && nx < 0.35) c = y < 14 ? 6 : 5;
        setPx(x, py, c);
      }
    }

    // 2. Plump round soft pastel-pink cloth pouch belly!
    for (let y = 22; y <= 53; y++) {
      const u = (y - 22) / 31;
      const hw = Math.sin(Math.pow(u, 0.72) * Math.PI * 0.85) * 17.5 + (1 - u) * 6.0;
      const flatBase = y > 49 ? (y - 49) * 1.4 : 0;
      const rhw = Math.max(4, hw - flatBase);
      for (let x = Math.round(cx - rhw); x <= Math.round(cx + rhw); x++) {
        const dx = x - cx;
        const nx = dx / rhw;
        // Soft gathered vertical fabric folds radiating from cord down!
        const fold = Math.sin(nx * 8.5) * Math.max(0, 1 - u * 0.7);
        let c = 4;
        if (nx > 0.62 || y >= 51 || fold < -0.55) c = 2;
        else if (nx > 0.28 || y >= 47 || fold < -0.1) c = 3;
        else if (nx < -0.18 && y >= 28 && y <= 41 && fold > 0.2) c = 6;
        else if (nx < 0.15 && y < 44) c = 5;
        setPx(x, y, c);
      }
    }

    // 3. Cinched crimson-red braided cord looped tightly around neck!
    for (let y = 21; y <= 24; y++) {
      for (let x = cx - 8; x <= cx + 8; x++) {
        const dx = x - cx;
        const twist = ((x + y) & 1) === 0;
        let c = twist ? 8 : 7;
        if (dx < -1 && y === 21) c = 9;
        setPx(x, y, c);
      }
    }

    // Hanging looped red braided cords swaying gently left & right!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const sx = cx + side * (8 + Math.sin(u * Math.PI * 0.65) * 9.5) + sway * u;
        const sy = 23 + Math.pow(u, 1.05) * 14.5;
        setPx(sx, sy, 8);
        setPx(sx + side, sy, 7);
        if (i % 3 === 0) setPx(sx, sy, 9);
      }
      // Cute tiny cord knot bead at each tip!
      const kx = cx + side * 16.5 + sway;
      const ky = 38;
      setPx(kx - 1, ky, 8); setPx(kx, ky, 9); setPx(kx + 1, ky, 7);
      setPx(kx - 1, ky + 1, 7); setPx(kx, ky + 1, 8); setPx(kx + 1, ky + 1, 7);
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return drawstringpouch_16bit;
},
function(){
const hairribbon_16bit = (() => {
  // リボン飾り　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 12, 24],      // 1: dark outline
    [108, 16, 36],     // 2: satin deep shadow
    [168, 26, 52],     // 3: crimson satin mid
    [224, 46, 68],     // 4: vivid red satin base
    [255, 114, 130],   // 5: bright satin sheen
    [255, 224, 232]    // 6: glossy silk highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const cx = 32, ky = 22;

    // 1. Two long graceful satin tails waving alternately with V-notched ends!
    for (const side of [-1, 1]) {
      const phaseOff = side === -1 ? 0 : Math.PI;
      for (let j = 0; j < 29; j++) {
        const u = j / 28;
        const wave = Math.sin(ph + phaseOff - u * 2.5) * 3.2 * Math.pow(u, 1.25);
        const tx = cx + side * (3.5 + u * 8.5) + wave;
        const ty = ky + 5 + j;
        const hw = 3.4 + u * 1.4;
        for (let w = -Math.round(hw); w <= Math.round(hw); w++) {
          // Swallowtail V-notch cut out at bottom tip!
          if (j >= 23 && Math.abs(w) < (j - 22) * 0.72) continue;
          let c = 4;
          if (w > 1 || (side === 1 && w >= 0)) c = w > 2 ? 2 : 3;
          else if (w < -1 && j < 22) c = 5;
          if (j < 4) c = 2; // shadow under bow knot
          if (side === -1 && w === -2 && j > 6 && j < 18) c = 6;
          setPx(tx + w, ty, c);
        }
      }
    }

    // 2. Plump puffy bow loops (left & right symmetrical!)
    for (const side of [-1, 1]) {
      for (let adx = 4; adx <= 22; adx++) {
        const u = (adx - 4) / 18;
        const halfH = 4.5 + Math.sin(Math.pow(u, 0.7) * Math.PI * 0.9) * 8.5;
        for (let dy = -Math.round(halfH); dy <= Math.round(halfH); dy++) {
          const ny = dy / Math.max(1, halfH);
          // Hollow folded dark crease inside outer bow loop!
          const isFoldIn = (u > 0.25 && u < 0.78 && Math.abs(ny + 0.05) < 0.16);
          let c = 4;
          if (isFoldIn || ny > 0.65 || (side === 1 && u > 0.78 && ny > 0.1)) c = 2;
          else if (ny > 0.28 || u < 0.18) c = 3;
          else if (ny < -0.35 && u > 0.18 && u < 0.85) c = (ny < -0.58 && u < 0.68 ? 6 : 5);
          else if (ny < -0.08) c = 5;
          setPx(cx + side * adx, ky + dy, c);
        }
      }
    }

    // 3. Cute rounded central satin knot!
    for (let dy = -5; dy <= 5; dy++) {
      const hw = 4.5 - Math.abs(dy) * 0.2;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        let c = 4;
        if (Math.abs(dx) >= hw - 0.8 || dy >= 4) c = 2;
        else if (dx > 1 || dy > 2) c = 3;
        else if (dy < -1 && dx < 1) c = 6;
        else if (dy < 1 && dx < 1) c = 5;
        setPx(cx + dx, ky + dy, c);
      }
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return hairribbon_16bit;
}
]);
