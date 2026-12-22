window.pixelBatch("3671-16bit",[
function(){
const fourinarow_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 42],     // 1 outline
    [22, 68, 162],    // 2 blue frame deep
    [42, 118, 224],   // 3 blue frame mid
    [110, 184, 255],  // 4 blue frame highlight
    [162, 24, 38],    // 5 red chip deep
    [232, 48, 58],    // 6 red chip mid
    [255, 134, 130],  // 7 red chip highlight
    [194, 138, 20],   // 8 yellow chip deep
    [250, 208, 48],   // 9 yellow chip mid
    [255, 244, 142],  // 10 yellow chip highlight
    [255, 255, 255],  // 11 pure white glint
    [32, 42, 74],     // 12 empty slot dark recess
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawChip(cx, cy, isRed, floating = false) {
    const target = floating ? tmp : main;
    const d = isRed ? 5 : 8;
    const m = isRed ? 6 : 9;
    const l = isRed ? 7 : 10;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const r2 = dx * dx + dy * dy;
        if (r2 > 10) continue;
        let c = m;
        if (r2 > 6 && dx + dy > 0) c = d;
        else if (dx + dy < -1) c = l;
        if (dx === -1 && dy === -1) c = 11;
        px(target, cx + dx, cy + dy, c);
      }
    }
    if (floating) commitOutline();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 6 columns x 5 rows static chips (0 empty, 1 red, 2 yellow). Column 3 has open landing at row 1 (from top = 0)!
  const board = [
    [0, 0, 0, 0, 0, 0],
    [0, 0, 2, 0, 0, 0],
    [0, 1, 1, 2, 0, 1],
    [2, 2, 1, 1, 2, 2],
    [1, 1, 2, 1, 2, 1]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Wide sturdy blue stand feet supporting the vertical frame
    rect(tmp, 8, 56, 20, 62, 2);
    rect(tmp, 53, 56, 65, 62, 2);
    rect(tmp, 11, 52, 17, 60, 3);
    rect(tmp, 56, 52, 62, 60, 3);
    commitOutline();
    rect(main, 9, 56, 19, 57, 4);
    rect(main, 54, 56, 64, 57, 4);

    // Compute falling yellow chip drop into column 3, row 1 (x=41, targetY=29)
    let dropY = 12;
    let showDrop = true;
    let landed = false;
    if (t <= 14) {
      const u = t / 14;
      dropY = 10 + u * u * 19;
    } else if (t <= 20) {
      const u = (t - 14) / 6;
      dropY = 29 - Math.sin(u * Math.PI) * 3.5 * (1 - u);
      landed = true;
    } else if (t <= 32) {
      dropY = 29;
      landed = true;
    } else {
      showDrop = false;
    }

    // If chip is still above the board top edge, draw floating chip behind/above slot
    if (showDrop && dropY < 20) {
      drawChip(41, Math.round(dropY), false, true);
    }

    // Vertical blue grid board body with chunky top/side bevel!
    rect(tmp, 12, 18, 61, 58, 3);
    commitOutline();
    rect(main, 13, 19, 60, 20, 4);
    rect(main, 13, 19, 14, 57, 4);
    rect(main, 59, 20, 60, 57, 2);
    rect(main, 13, 56, 60, 57, 2);

    // Circular cutout holes (6x5) showing dark recess, static chips, AND falling yellow chip inside slots!
    const colXs = [17, 25, 33, 41, 49, 57];
    const rowYs = [24, 31, 38, 45, 52];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 6; c++) {
        const cx = colXs[c], cy = rowYs[r];
        // Cut dark circular rim recess
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > 10) continue;
            if (d2 > 7) px(main, cx + dx, cy + dy, dy < 0 ? 2 : 4);
            else px(main, cx + dx, cy + dy, 12);
          }
        }
        const v = board[r][c];
        if (v === 1) drawChip(cx, cy, true, false);
        else if (v === 2) drawChip(cx, cy, false, false);
      }
    }

    // Draw falling yellow chip sliding smoothly through column 3 cutouts (clipped to holes!)
    if (showDrop && dropY >= 20) {
      const cy = Math.round(dropY);
      for (let dy = -3; dy <= 3; dy++) {
        const py = cy + dy;
        if (py < 21 || py > 34) continue;
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy > 10) continue;
          const onGrid = (py >= 21 && py <= 27) || (py >= 28 && py <= 34);
          if (onGrid && Math.hypot(dx, dy) <= 2.9) {
            let color = dx + dy > 1 ? 8 : (dx === -1 && dy === -1 ? 11 : dx + dy < -1 ? 10 : 9);
            px(main, 41 + dx, py, color);
          }
        }
      }
      // Redraw tiny horizontal blue divider bar between row 0 and row 1 so chip slides realistically behind!
      if (!landed) {
        rect(main, 37, 27, 45, 27, 3);
        rect(main, 37, 28, 45, 28, 2);
      } else {
        drawChip(41, 29, false, false);
        if (t >= 15 && t <= 18) {
          px(main, 38, 26, 11); px(main, 44, 26, 11);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return fourinarow_16bit;
},
function(){
const battleshipgrid_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 36],     // 1 outline
    [28, 38, 72],     // 2 navy case deep
    [46, 64, 116],    // 3 navy case mid
    [82, 108, 168],   // 4 navy case light
    [20, 88, 138],    // 5 radar ocean deep
    [34, 132, 194],   // 6 radar ocean mid
    [68, 174, 232],   // 7 radar grid line light
    [138, 148, 168],  // 8 ship gray deep
    [194, 204, 222],  // 9 ship gray mid
    [244, 248, 255],  // 10 pure white ping / pin
    [176, 26, 42],    // 11 red peg deep
    [244, 58, 66],    // 12 red peg bright
    [164, 236, 255],  // 13 ripple cyan-white
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function poly(buf, pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(buf, x, y, c);
      }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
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
    main.fill(0);
    tmp.fill(0);

    // Upper vertical navy lid panel (enemy target radar grid!)
    rect(tmp, 14, 11, 59, 36, 3);
    // Lower angled horizontal navy tray (player fleet grid!)
    poly(tmp, [[14, 37], [59, 37], [65, 59], [8, 59]], 3);
    rect(tmp, 8, 59, 65, 62, 2);
    commitOutline();

    // Case bevel highlights & center hinge ridge
    rect(main, 15, 12, 58, 13, 4);
    rect(main, 15, 36, 58, 38, 2);
    rect(main, 22, 36, 26, 38, 4);
    rect(main, 47, 36, 51, 38, 4);

    // Upper vertical blue ocean radar grid (7x4 cells)
    rect(main, 18, 16, 55, 33, 5);
    for (let y = 17; y <= 32; y++) {
      for (let x = 19; x <= 54; x++) {
        const isGrid = ((x - 19) % 5 === 0) || ((y - 17) % 4 === 0);
        px(main, x, y, isGrid ? 7 : 6);
      }
    }

    // Existing white miss & red hit pegs on upper grid
    const hitPins = [[26, 23], [31, 23]];
    const missPins = [[21, 19], [46, 27], [51, 19]];
    for (const [hx, hy] of hitPins) {
      rect(main, hx, hy, hx + 2, hy + 2, 12);
      px(main, hx, hy, 10); px(main, hx + 2, hy + 2, 11);
    }
    for (const [mx, my] of missPins) {
      rect(main, mx, my, mx + 2, my + 2, 10);
      px(main, mx + 2, my + 2, 8);
    }

    // Animated red hit peg popping into (41, 23) + expanding crisp white water ripple!
    const px0 = 40, py0 = 22;
    if (t >= 8 && t <= 32) {
      // Peg pop-in squash
      const pop = t <= 11 ? 2 - (t - 8) : 0;
      rect(tmp, px0, py0 - pop, px0 + 3, py0 + 3 - pop, 12);
      px(tmp, px0 + 1, py0 - pop, 10);
      px(tmp, px0 + 3, py0 + 3 - pop, 11);
      commitOutline();
      // White concentric ripple rings pulsing around the new red pin!
      if (t >= 11 && t <= 26) {
        const r = 3.2 + (t - 11) * 0.55;
        for (let a = 0; a < Math.PI * 2; a += 0.35) {
          const rx = Math.round(px0 + 1.5 + Math.cos(a) * r);
          const ry = Math.round(py0 + 1.5 + Math.sin(a) * r * 0.85);
          if (rx >= 19 && rx <= 54 && ry >= 17 && ry <= 32) {
            px(main, rx, ry, t < 18 ? 10 : 13);
          }
        }
      }
    }

    // Lower angled horizontal ocean fleet grid!
    poly(main, [[16, 40], [57, 40], [61, 56], [12, 56]], 5);
    for (let y = 41; y <= 55; y++) {
      const v = (y - 40) / 16;
      const xL = Math.round(16 - v * 4);
      const xR = Math.round(57 + v * 4);
      for (let x = xL; x <= xR; x++) {
        const u = (x - xL) / Math.max(1, xR - xL);
        const isG = ((y - 40) % 4 === 0) || (Math.floor(u * 8) !== Math.floor((u - 0.025) * 8));
        px(main, x, y, isG ? 7 : 6);
      }
    }

    // Miniature sculpted gray battleships parked cleanly on the lower grid!
    // Horizontal battleship (center-left)
    rect(tmp, 19, 43, 35, 45, 9);
    rect(tmp, 23, 41, 29, 43, 9);
    px(tmp, 25, 40, 10); px(tmp, 34, 43, 8); px(tmp, 20, 45, 8);
    // Small cruiser (right)
    rect(tmp, 43, 48, 55, 51, 9);
    rect(tmp, 46, 46, 51, 48, 9);
    px(tmp, 48, 45, 10); px(tmp, 54, 51, 8);
    // Tiny destroyer (lower-left)
    rect(tmp, 19, 51, 28, 53, 9);
    px(tmp, 22, 50, 10);
    commitOutline();

    flush();
    return canvas;
  };
})();
return battleshipgrid_16bit;
},
function(){
const jigsawmat_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 42],     // 1 outline
    [54, 146, 236],   // 2 sky blue mid
    [122, 206, 255],  // 3 sky blue light
    [255, 255, 255],  // 4 cloud / glint white
    [252, 214, 58],   // 5 sun yellow
    [255, 244, 152],  // 6 sun bright
    [34, 134, 62],    // 7 hill green deep
    [62, 186, 86],    // 8 hill green mid
    [124, 226, 118],  // 9 hill green light
    [118, 72, 34],    // 10 wooden board rim deep
    [176, 114, 56],   // 11 wooden board rim mid
    [224, 168, 96],   // 12 wooden board rim light
    [40, 44, 66],     // 13 empty recessed slot
    [36, 82, 126],    // 14 subtle seam sky tint
    [26, 92, 46],     // 15 subtle seam hill tint
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  // Landscape scene color at puzzle coordinate (px in 0..43, py in 0..43)
  function artPixel(lx, ly) {
    // Golden sun top-left
    const sd = Math.hypot(lx - 11, ly - 10);
    if (sd < 4.5) return sd < 2.5 ? 6 : 5;
    // Cute puffy white cloud top-right
    if (Math.hypot(lx - 29, ly - 12) < 4.5 || Math.hypot(lx - 34, ly - 11) < 3.8 || Math.hypot(lx - 24, ly - 13) < 3.2) {
      return ly < 13 ? 4 : 3;
    }
    // Second distant rolling green hill
    const hillBack = 25 + Math.sin(lx * 0.14 + 0.8) * 5;
    const hillFront = 31 + Math.sin(lx * 0.11 - 1.2) * 4;
    if (ly >= hillFront) return ly < hillFront + 2 ? 9 : (ly > 39 ? 7 : 8);
    if (ly >= hillBack) return ly < hillBack + 2 ? 8 : 7;
    return ly < 18 ? 3 : 2;
  }

  // Belongs to bottom-right missing jigsaw piece (with neat round interlocking tabs!)?
  function inLastPiece(lx, ly) {
    const base = (lx >= 29 && ly >= 29);
    const leftTab = Math.hypot(lx - 28.5, ly - 36) <= 3.0;
    const topTab = Math.hypot(lx - 36, ly - 28.5) <= 3.0;
    return base || leftTab || topTab;
  }

  // Clean crisp 3x3 jigsaw grid seams + rounded notch ONLY on the missing piece edge!
  function isSeam(lx, ly) {
    if (lx <= 0 || lx >= 43 || ly <= 0 || ly >= 43) return false;
    // Vertical grid lines at x=14 and x=29
    if (lx === 14 && (ly < 18 || ly > 24)) return true;
    if (lx === 14 && ly >= 18 && ly <= 24 && Math.abs(lx - 14) === 0) return false;
    if (lx === 29 && (ly < 33 || ly > 39) && ly < 29) return true;
    // Clean single tab on middle vertical seam (x=14, y=21)
    if (Math.abs(lx - 14) <= 2 && (ly === 18 || ly === 24)) return true;
    if (lx === 16 && ly >= 19 && ly <= 23) return true;
    // Clean single tab on lower-left vertical seam of final piece (x=29, y=36)
    if (lx === 29 && ly >= 1 && ly <= 28) return true;
    // Horizontal grid lines at y=14 and y=29
    if (ly === 14 && (lx < 18 || lx > 24)) return true;
    if (Math.abs(ly - 14) <= 2 && (lx === 18 || lx === 24)) return true;
    if (ly === 12 && lx >= 19 && lx <= 23) return true;
    if (ly === 29 && lx >= 1 && lx <= 28) return true;
    return false;
  }

  function seamColor(lx, ly) {
    const base = artPixel(lx, ly);
    return (base === 7 || base === 8 || base === 9) ? 15 : 14;
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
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
    main.fill(0);
    tmp.fill(0);

    // Chunky wooden puzzle frame mat (52x52 centered!)
    rect(tmp, 11, 13, 62, 64, 11);
    commitOutline();
    rect(main, 12, 14, 61, 15, 12);
    rect(main, 12, 14, 13, 63, 12);
    rect(main, 60, 15, 61, 63, 10);
    rect(main, 12, 62, 61, 63, 10);

    const ox = 15, oy = 17;
    // Draw assembled 8 pieces + dark recessed bottom-right empty hole!
    for (let ly = 0; ly < 44; ly++) {
      for (let lx = 0; lx < 44; lx++) {
        if (inLastPiece(lx, ly)) {
          px(main, ox + lx, oy + ly, 13);
        } else if (isSeam(lx, ly)) {
          px(main, ox + lx, oy + ly, seamColor(lx, ly));
        } else {
          px(main, ox + lx, oy + ly, artPixel(lx, ly));
        }
      }
    }

    // Missing final jigsaw piece smoothly floats down from above and snaps into place!
    let floatY = 12;
    let glint = -1;
    if (t <= 14) {
      const u = t / 14;
      floatY = Math.round((1 - u * u) * 14);
    } else if (t <= 34) {
      floatY = 0;
      if (t >= 16 && t <= 28) glint = t - 16;
    } else {
      const u = (t - 34) / 10;
      floatY = Math.round(u * u * 14);
    }

    // Moving drop shadow inside slot while floating above
    if (floatY > 1) {
      for (let ly = 29; ly < 44; ly++) {
        for (let lx = 29; lx < 44; lx++) {
          if (inLastPiece(lx, ly) && Math.abs(lx - 36) < 6 && Math.abs(ly - 36) < 6) {
            px(main, ox + lx + 1, oy + ly + 1, 1);
          }
        }
      }
    }

    // Render final jigsaw piece on separate layer so it has its own crisp 1px dark outline while floating!
    if (floatY > 0) {
      tmp.fill(0);
      for (let ly = 25; ly < 44; ly++) {
        for (let lx = 25; lx < 44; lx++) {
          if (!inLastPiece(lx, ly)) continue;
          px(tmp, ox + lx, oy + ly - floatY, artPixel(lx, ly));
        }
      }
      commitOutline();
    } else {
      for (let ly = 25; ly < 44; ly++) {
        for (let lx = 25; lx < 44; lx++) {
          if (!inLastPiece(lx, ly)) continue;
          px(main, ox + lx, oy + ly, artPixel(lx, ly));
        }
      }
      // Subtle seam around fitted piece
      for (let ly = 25; ly < 44; ly++) {
        for (let lx = 25; lx < 44; lx++) {
          if (inLastPiece(lx, ly) && isSeam(lx, ly)) px(main, ox + lx, oy + ly, seamColor(lx, ly));
        }
      }
    }

    // Radiant diagonal white sparkle sheen sweeping across the entire finished puzzle!
    if (glint >= 0) {
      const diag = glint * 8 - 8;
      for (let ly = 0; ly < 44; ly++) {
        for (let lx = 0; lx < 44; lx++) {
          if (Math.abs((lx + ly) - diag) <= 2) {
            px(main, ox + lx, oy + ly, 4);
          }
        }
      }
      // Little corner twinkle star
      if (glint >= 5 && glint <= 10) {
        px(main, 52, 52, 6);
        px(main, 51, 52, 4); px(main, 53, 52, 4);
        px(main, 52, 51, 4); px(main, 52, 53, 4);
      }
    }

    flush();
    return canvas;
  };
})();
return jigsawmat_16bit;
},
function(){
const tangrampuzzle_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 40],     // 1 outline
    [40, 42, 62],     // 2 dark frame base
    [76, 80, 108],    // 3 frame bevel light
    [228, 48, 58],    // 4 red
    [255, 118, 118],  // 5 red light
    [42, 128, 232],   // 6 blue (hero rotating!)
    [138, 208, 255],  // 7 blue light
    [248, 208, 46],   // 8 yellow
    [255, 242, 140],  // 9 yellow light
    [46, 178, 92],    // 10 green
    [122, 226, 134],  // 11 green light
    [244, 132, 34],   // 12 orange
    [255, 194, 92],   // 13 orange light
    [152, 74, 208],   // 14 purple
    [212, 142, 246],  // 15 purple light
    [34, 194, 214],   // 16 sky cyan
    [146, 236, 246],  // 17 sky cyan light
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function poly(buf, pts, c, shadeC) {
    let minY = S, maxY = 0, sumY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
      sumY += p[1];
    }
    const avgY = sumY / pts.length;
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          px(buf, x, y, (shadeC && y < avgY - 2) ? shadeC : c);
        }
      }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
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
    main.fill(0);
    tmp.fill(0);

    // Outer dark recessed square wooden tray frame
    const ox = 15, oy = 15, W = 44;
    rect(tmp, ox - 4, oy - 4, ox + W + 4, oy + W + 4, 2);
    commitOutline();
    rect(main, ox - 3, oy - 3, ox + W + 3, oy - 2, 3);
    rect(main, ox - 3, oy - 3, ox - 2, oy + W + 3, 3);
    rect(main, ox, oy, ox + W, oy + W, 1);

    // Authentic 7-piece tangram square coordinates (0..44):
    // Corners: TL(0,0), TR(44,0), BR(44,44), BL(0,44), Center C(22,22)
    // Midpoints: TM(22,0), RM(44,22), BM(22,44), LM(0,22)
    // Extra: A(33,11), B(11,33), D(33,33)
    const p = (x, y) => [ox + x, oy + y];
    const pieces = [
      // 1. Large Triangle (Left) - RED
      { pts: [p(0, 0), p(22, 22), p(0, 44)], c: 4, l: 5 },
      // 2. Large Triangle (Top) - BLUE (hero rotating — waits inside recess!)
      // Drawn separately!
      // 3. Medium Triangle (Bottom-Right) - GREEN
      { pts: [p(22, 44), p(44, 44), p(44, 22)], c: 10, l: 11 },
      // 4. Small Triangle (Top-Right vertical) - SKY CYAN
      { pts: [p(44, 0), p(33, 11), p(44, 22)], c: 16, l: 17 },
      // 5. Small Triangle (Center-Lower) - PURPLE
      { pts: [p(22, 22), p(33, 11), p(33, 33)], c: 14, l: 15 },
      // 6. Square (Center-Right? No, authentic: (22,22),(33,11),(44,22),(33,33)!)
      // Check classic exact dissection:
      // TL(0,0)-C(22,22)-BL(0,44) = Large Red
      // TL(0,0)-TR(44,0)-C(22,22) = Large Blue
      // RM(44,22)-BR(44,44)-BM(22,44) = Medium Green
      // TR(44,0)-A(33,11)-RM(44,22) = Small Cyan? Wait: A=(33,11) is midpoint of TR-C!
      // Let's use exact standard tangram vertices:
      // Large 1: (0,0), (44,0), (22,22) -> Blue (Top)
      // Large 2: (0,0), (22,22), (0,44) -> Red (Left)
      // Medium: (44,22), (44,44), (22,44) -> Green (BR)
      // Square: (22,22), (33,11), (44,22), (33,33) -> Yellow!
      // Small 1: (33,11), (44,0), (44,22) -> Orange!
      // Small 2: (11,33), (22,22), (33,33) -> Purple!
      // Parallelogram: (0,44), (11,33), (33,33), (22,44) -> Sky Cyan!
      { pts: [p(22, 22), p(33, 11), p(44, 22), p(33, 33)], c: 8, l: 9 }, // Square YELLOW
      { pts: [p(33, 11), p(44, 0), p(44, 22)], c: 12, l: 13 },          // Small ORANGE
      { pts: [p(11, 33), p(22, 22), p(33, 33)], c: 14, l: 15 },         // Small PURPLE
      { pts: [p(0, 44), p(11, 33), p(33, 33), p(22, 44)], c: 16, l: 17 } // Parallelogram CYAN
    ];
    // Fix duplicate green/red overlap: replace piece list cleanly with the 6 static pieces!
    const staticPieces = [
      { pts: [p(0, 0), p(22, 22), p(0, 44)], c: 4, l: 5 },
      { pts: [p(44, 22), p(44, 44), p(22, 44)], c: 10, l: 11 },
      { pts: [p(22, 22), p(33, 11), p(44, 22), p(33, 33)], c: 8, l: 9 },
      { pts: [p(33, 11), p(44, 0), p(44, 22)], c: 12, l: 13 },
      { pts: [p(11, 33), p(22, 22), p(33, 33)], c: 14, l: 15 },
      { pts: [p(0, 44), p(11, 33), p(33, 33), p(22, 44)], c: 16, l: 17 }
    ];
    for (const sp of staticPieces) {
      tmp.fill(0);
      poly(tmp, sp.pts, sp.c, sp.l);
      commitOutline();
    }

    // Hero rotating BLUE top-right triangle (0,0)-(44,0)-(22,22) lifts gently, spins 360°, settles flush!
    let angle = 0, lift = 0;
    if (t >= 6 && t <= 36) {
      const u = (t - 6) / 30;
      lift = Math.sin(u * Math.PI) * 5;
      angle = u * Math.PI * 2;
    }
    const baseTri = [p(0, 0), p(44, 0), p(22, 22)];
    const cx = ox + 22, cy = oy + 7.3;
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const rotTri = baseTri.map(([x, y]) => {
      const dx = x - cx, dy = y - cy;
      return [cx + dx * cosA - dy * sinA, cy + dx * sinA + dy * cosA - lift];
    });
    // Ground drop shadow if lifted
    if (lift > 0.6) {
      const shTri = baseTri.map(([x, y]) => [x + 1, y + 1]);
      poly(main, shTri, 1, null);
    }
    tmp.fill(0);
    poly(tmp, rotTri, 6, 7);
    commitOutline();

    flush();
    return canvas;
  };
})();
return tangrampuzzle_16bit;
},
function(){
const slidepuzzle_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [30, 18, 36],     // 1 outline
    [138, 22, 38],    // 2 red frame deep
    [214, 46, 56],    // 3 red frame mid
    [255, 118, 114],  // 4 red frame light
    [176, 184, 204],  // 5 white tile shade
    [232, 238, 248],  // 6 white tile mid
    [255, 255, 255],  // 7 pure white highlight
    [34, 30, 48],     // 8 empty recessed slot
    [214, 152, 162],  // 9 soft warm tile bevel tint
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawTile(x0, y0, highlight = false) {
    // Glossy beveled ivory-white square tile (10x10 inside 11x11 cell, NO numbers!)
    rect(main, x0, y0, x0 + 9, y0 + 9, 1);
    rect(main, x0 + 1, y0 + 1, x0 + 8, y0 + 8, 6);
    rect(main, x0 + 1, y0 + 1, x0 + 8, y0 + 2, 7);
    rect(main, x0 + 1, y0 + 1, x0 + 2, y0 + 8, 7);
    rect(main, x0 + 2, y0 + 8, x0 + 8, y0 + 8, highlight ? 9 : 5);
    rect(main, x0 + 8, y0 + 2, x0 + 8, y0 + 8, highlight ? 9 : 5);
    px(main, x0 + 2, y0 + 2, 7);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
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
    main.fill(0);
    tmp.fill(0);

    // Chunky glossy red outer square puzzle casing!
    for (let y = 10; y <= 63; y++) {
      for (let x = 10; x <= 63; x++) {
        const cx = x < 14 ? 14 - x : (x > 59 ? x - 59 : 0);
        const cy = y < 14 ? 14 - y : (y > 59 ? y - 59 : 0);
        if (cx * cx + cy * cy > 16) continue;
        let c = 3;
        if (y <= 12 || x <= 12) c = 4;
        else if (y >= 60 || x >= 61) c = 2;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Dark recessed interior tray (44x44 for 4x4 grid of 11px cells!)
    const gx = 15, gy = 15, step = 11;
    rect(main, gx - 1, gy - 1, gx + 44, gy + 44, 1);
    rect(main, gx, gy, gx + 43, gy + 43, 8);

    // Crisp clack-clack sliding sequence of tiles around the bottom-right empty space:
    // t=4..10: tile (2,3) slides right -> (3,3)
    // t=14..20: tile (2,2) slides down -> (2,3)
    // t=24..30: tile (2,3) slides back up -> (2,2)
    // t=34..40: tile (3,3) slides back left -> (2,3)
    let tileA_dx = 0; // (2,3)
    let tileB_dy = 0; // (2,2)
    if (t >= 4 && t <= 10) {
      const u = (t - 4) / 6;
      tileA_dx = u * step;
    } else if (t > 10 && t < 34) {
      tileA_dx = step;
    } else if (t >= 34 && t <= 40) {
      const u = (t - 34) / 6;
      tileA_dx = (1 - u) * step;
    }
    if (t >= 14 && t <= 20) {
      const u = (t - 14) / 6;
      tileB_dy = u * step;
    } else if (t > 20 && t < 24) {
      tileB_dy = step;
    } else if (t >= 24 && t <= 30) {
      const u = (t - 24) / 6;
      tileB_dy = (1 - u) * step;
    }

    // Draw all 15 smooth beveled ivory tiles
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (r === 3 && c === 3) continue; // starting empty slot
        let ox = gx + c * step;
        let oy = gy + r * step;
        let hi = false;
        if (r === 3 && c === 2) { ox += tileA_dx; hi = tileA_dx > 0 && tileA_dx < step; }
        if (r === 2 && c === 2) { oy += tileB_dy; hi = tileB_dy > 0 && tileB_dy < step; }
        drawTile(Math.round(ox), Math.round(oy), hi);
      }
    }

    flush();
    return canvas;
  };
})();
return slidepuzzle_16bit;
},
function(){
const cryptexbox_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 32],     // 1 outline
    [76, 40, 22],     // 2 dark walnut deep
    [122, 68, 36],    // 3 dark walnut mid
    [172, 106, 56],   // 4 walnut highlight
    [176, 122, 28],   // 5 brass deep
    [238, 184, 58],   // 6 brass mid
    [255, 236, 134],  // 7 brass highlight
    [255, 255, 255],  // 8 pure white glint
    [34, 24, 34],     // 9 dark recess interior
    [255, 224, 96],   // 10 golden interior glow
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawGear(cx, cy, r, teeth, rot) {
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) + rot;
        const tooth = Math.cos(a * teeth) > 0.2 ? 1.5 : 0;
        if (d > r + tooth || d < 2.1) continue;
        let c = dx + dy < -1 ? 7 : dx + dy > 2 ? 5 : 6;
        if (d < 3.0) c = 5;
        px(main, cx + dx, cy + dy, c);
      }
    }
    px(main, cx, cy, 9);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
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
    main.fill(0);
    tmp.fill(0);

    // Phase: dial click (0..12) -> brass gears interlock rotate (8..24) -> lid lifts & gold light spills out (16..34) -> closes!
    let dialRot = 0, gearRot = 0, lidLift = 0;
    if (t >= 4 && t <= 16) {
      dialRot = (t - 4) / 12 * Math.PI * 2;
    }
    if (t >= 8 && t <= 26) {
      gearRot = (t - 8) / 18 * Math.PI;
    }
    if (t >= 16 && t <= 23) {
      lidLift = Math.round(((t - 16) / 7) * 8);
    } else if (t > 23 && t <= 31) {
      lidLift = 8;
    } else if (t > 31 && t <= 39) {
      lidLift = Math.round((1 - (t - 31) / 8) * 8);
    }

    // Main dark walnut box body
    rect(tmp, 13, 31, 60, 61, 3);
    commitOutline();
    rect(main, 14, 32, 59, 34, 4);
    rect(main, 14, 57, 59, 60, 2);
    // Horizontal plank seam & ornate brass corner brackets
    rect(main, 14, 46, 59, 46, 2);
    // Brass corner brackets
    rect(main, 13, 31, 18, 35, 6); rect(main, 55, 31, 60, 35, 6);
    rect(main, 13, 56, 18, 61, 6); rect(main, 55, 56, 60, 61, 6);
    px(main, 14, 32, 7); px(main, 59, 32, 5);
    px(main, 14, 60, 5); px(main, 59, 60, 5);

    // Interlocking spinning brass gears on left & right of dials!
    drawGear(20, 45, 5.2, 6, gearRot);
    drawGear(54, 45, 5.2, 6, -gearRot + 0.5);

    // 3 brass tumbler combination dials stacked vertically/horizontally across front center!
    for (let i = 0; i < 3; i++) {
      const dx = 29 + i * 8;
      rect(main, dx - 2, 39, dx + 2, 53, 1);
      rect(main, dx - 1, 40, dx + 1, 52, 6);
      const shift = i === 1 ? Math.round((dialRot / (Math.PI * 2)) * 8) : 0;
      for (let y = 41; y <= 51; y++) {
        const notch = ((y - 40 + shift) % 4 + 4) % 4;
        px(main, dx - 1, y, notch === 0 ? 5 : 7);
        px(main, dx, y, notch === 0 ? 1 : 6);
        px(main, dx + 1, y, notch === 0 ? 5 : 5);
      }
      if (i === 1 && t >= 4 && t <= 16) px(main, dx, 46, 8);
    }

    // Golden radiant light spilling out when top lid opens!
    if (lidLift > 0) {
      for (let y = 31 - lidLift; y <= 31; y++) {
        for (let x = 16; x <= 57; x++) {
          const glow = Math.abs(x - 36.5) < 16;
          px(main, x, y, glow ? (y < 31 - lidLift + 3 ? 8 : 10) : 6);
        }
      }
      // Rising tiny gold sparkle motes!
      if (lidLift >= 5) {
        const s1 = (t * 2) % 8;
        px(main, 28, 22 - Math.round(s1 * 0.6), 8);
        px(main, 44, 21 - Math.round((s1 + 4) % 8 * 0.6), 7);
        px(main, 37, 19 - lidLift * 0.3, 8);
      }
    }

    // Ornate beveled wooden top lid lifting cleanly straight up!
    const ly = 21 - lidLift;
    rect(tmp, 11, ly, 62, ly + 10, 3);
    commitOutline();
    rect(main, 12, ly + 1, 61, ly + 3, 4);
    rect(main, 12, ly + 8, 61, ly + 9, 2);
    // Brass lid strap bands & tiny lock clasp
    rect(main, 16, ly, 19, ly + 10, 6);
    rect(main, 54, ly, 57, ly + 10, 6);
    rect(main, 34, ly + 6, 39, ly + 11, 7);
    rect(main, 35, ly + 8, 38, ly + 10, 5);
    px(main, 17, ly + 1, 7); px(main, 55, ly + 1, 7);

    flush();
    return canvas;
  };
})();
return cryptexbox_16bit;
},
function(){
const escapepadlock_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 36],     // 1 outline
    [40, 44, 62],     // 2 dark metal body deep
    [72, 78, 102],    // 3 dark metal body mid
    [118, 126, 154],  // 4 dark metal highlight
    [146, 158, 184],  // 5 silver shackle deep
    [206, 216, 236],  // 6 silver shackle mid
    [252, 254, 255],  // 7 pure white glint
    [164, 24, 38],    // 8 red ring deep
    [232, 52, 62],    // 9 red ring mid
    [255, 134, 130],  // 10 red ring light
    [26, 82, 178],    // 11 blue ring deep
    [58, 144, 244],   // 12 blue ring mid
    [146, 214, 255],  // 13 blue ring light
    [194, 142, 22],   // 14 yellow ring deep
    [250, 212, 54],   // 15 yellow ring mid
    [255, 244, 148],  // 16 yellow ring light
    [26, 132, 68],    // 17 green ring deep
    [56, 194, 98],    // 18 green ring mid
    [138, 240, 154],  // 19 green ring light
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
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
    main.fill(0);
    tmp.fill(0);

    // Animation: bottom green ring rotates (t=4..16) -> silver U-shackle snaps open upward (t=15..20) -> holds -> snaps shut!
    let spin = 0;
    let pop = 0;
    if (t >= 4 && t <= 16) {
      spin = (t - 4) / 12 * 16;
    }
    if (t >= 15 && t <= 19) {
      pop = Math.round(((t - 15) / 4) * 7);
    } else if (t > 19 && t <= 31) {
      pop = 7;
    } else if (t > 31 && t <= 37) {
      pop = Math.round((1 - (t - 31) / 6) * 7);
    }

    const cx = 37;
    // Thick curved polished silver U-shaped shackle!
    for (let y = 10 - pop; y <= 31 - pop; y++) {
      for (let x = 23; x <= 51; x++) {
        if (y < 23 - pop) {
          const d = Math.hypot(x - cx, y - (23 - pop));
          if (d > 13.5 || d < 7.8) continue;
          let c = d < 9.5 ? 7 : d > 11.8 ? 5 : 6;
          if (x < 34 && y < 18 - pop) c = 7;
          px(tmp, x, y, c);
        } else {
          // Left leg slightly longer when popped open so it clears right side cleanly!
          const inLeft = (x >= 24 && x <= 29);
          const inRight = (x >= 45 && x <= 50 && y <= 28 - pop + (pop > 0 ? 0 : 4));
          if (!inLeft && !inRight) continue;
          px(tmp, x, y, (x === 25 || x === 46) ? 7 : (x === 29 || x === 50) ? 5 : 6);
        }
      }
    }
    commitOutline();

    // Tall sleek black metal padlock body frame
    for (let y = 29; y <= 65; y++) {
      for (let x = 25; x <= 49; x++) {
        if ((y === 29 || y === 65) && (x < 28 || x > 46)) continue;
        let c = 3;
        if (x <= 28 || y <= 31) c = 4;
        else if (x >= 46 || y >= 63) c = 2;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // 4 stacked color-coded horizontal combination dial rings (RED, BLUE, YELLOW, GREEN — NO numbers!)
    const rings = [
      { y: 34, d: 8, m: 9, l: 10, rot: 0 },
      { y: 41, d: 11, m: 12, l: 13, rot: 0 },
      { y: 48, d: 14, m: 15, l: 16, rot: 0 },
      { y: 55, d: 17, m: 18, l: 19, rot: spin }
    ];
    for (const r of rings) {
      rect(main, 23, r.y, 51, r.y + 5, 1);
      for (let y = r.y + 1; y <= r.y + 4; y++) {
        for (let x = 24; x <= 50; x++) {
          let c = r.m;
          if (x <= 32) c = r.l;
          else if (x >= 43) c = r.d;
          // Knurled vertical dial grooves sliding smoothly as bottom green dial turns!
          const g = Math.floor(((x - 24 + r.rot) % 5 + 5) % 5);
          if (g === 0) c = r.d;
          if (x === 28 && y === r.y + 1) c = 7;
          px(main, x, y, c);
        }
      }
    }

    // Crisp metal clasp snap flash right when padlock pops open!
    if (t >= 18 && t <= 22) {
      const sx = 49, sy = 25;
      px(main, sx, sy, 7);
      px(main, sx - 2, sy, 16); px(main, sx + 2, sy, 16);
      px(main, sx, sy - 2, 7); px(main, sx, sy + 2, 7);
    }

    flush();
    return canvas;
  };
})();
return escapepadlock_16bit;
},
function(){
const sugorokumap_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 24, 38],     // 1 outline
    [206, 186, 146],  // 2 parchment shade
    [244, 228, 192],  // 3 parchment mid
    [255, 248, 226],  // 4 parchment light
    [164, 114, 68],   // 5 path border tan
    [138, 176, 86],   // 6 mountain green
    [62, 134, 72],    // 7 mountain dark
    [248, 118, 164],  // 8 flower pink
    [252, 212, 62],   // 9 flower/goal yellow
    [164, 24, 38],    // 10 red pawn deep
    [234, 48, 58],    // 11 red pawn mid
    [255, 134, 130],  // 12 red pawn light
    [76, 176, 242],   // 13 pond/tile blue
    [255, 255, 255],  // 14 pure white glint
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function line(buf, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      px(buf, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawPawn(cx, cy) {
    tmp.fill(0);
    const ix = Math.round(cx), iy = Math.round(cy);
    // Tiny pawn flared base
    rect(tmp, ix - 2, iy - 1, ix + 2, iy, 11);
    rect(tmp, ix - 1, iy - 4, ix + 1, iy - 1, 11);
    px(tmp, ix + 2, iy, 10);
    // Round head cap
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) px(tmp, ix + dx, iy - 6 + dy, dx + dy < -1 ? 12 : dx + dy > 1 ? 10 : 11);
      }
    }
    px(tmp, ix - 1, iy - 7, 14);
    commitOutline();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // Winding spiral sugoroku path nodes (left start -> around border -> center red/gold goal!)
  const nodes = [
    [18, 53], [30, 54], [43, 54], [55, 52],
    [56, 40], [56, 27], [51, 18], [38, 17],
    [25, 18], [18, 27], [20, 39], [31, 41],
    [41, 38], [41, 29], [32, 29]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Warm cream parchment board sheet with gentle paper bevel
    rect(tmp, 9, 10, 64, 63, 3);
    commitOutline();
    rect(main, 10, 11, 63, 13, 4);
    rect(main, 10, 60, 63, 62, 2);
    rect(main, 61, 11, 63, 62, 2);
    // Decorative thin inner border line
    for (let x = 12; x <= 61; x++) { px(main, x, 13, 5); px(main, x, 59, 5); }
    for (let y = 13; y <= 59; y++) { px(main, 12, y, 5); px(main, 61, y, 5); }

    // Connect spiral nodes with warm dotted stepping-road line!
    for (let i = 0; i < nodes.length - 1; i++) {
      line(main, nodes[i][0], nodes[i][1], nodes[i + 1][0], nodes[i + 1][1], 5);
    }

    // Draw each circular stepping stone with charming mini landscape icons (mountains, flowers, pond, star goal!)
    for (let i = 0; i < nodes.length; i++) {
      const [nx, ny] = nodes[i];
      const isGoal = (i === nodes.length - 1);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > 11) continue;
          if (d2 > 7) px(main, nx + dx, ny + dy, 5);
          else px(main, nx + dx, ny + dy, isGoal ? 9 : 4);
        }
      }
      if (isGoal) {
        px(main, nx, ny, 14); px(main, nx - 1, ny, 11); px(main, nx + 1, ny, 11);
      } else if (i % 4 === 1) {
        // Tiny green mountain icon
        px(main, nx, ny - 1, 7); px(main, nx - 1, ny, 6); px(main, nx, ny, 6); px(main, nx + 1, ny, 7);
      } else if (i % 4 === 2) {
        // Tiny pink flower icon
        px(main, nx, ny, 9); px(main, nx - 1, ny, 8); px(main, nx + 1, ny, 8); px(main, nx, ny - 1, 8); px(main, nx, ny + 1, 8);
      } else if (i % 4 === 3) {
        // Tiny blue pond dot
        rect(main, nx - 1, ny, nx + 1, ny + 1, 13);
      }
    }

    // Red pawn hops joyfully 2 spaces forward (0 -> 1 -> 2), pauses, hops back cleanly!
    let pxPos = nodes[0][0], pyPos = nodes[0][1], hop = 0;
    if (t >= 4 && t <= 12) {
      const u = (t - 4) / 8;
      pxPos = nodes[0][0] + (nodes[1][0] - nodes[0][0]) * u;
      pyPos = nodes[0][1] + (nodes[1][1] - nodes[0][1]) * u;
      hop = Math.sin(u * Math.PI) * 8;
    } else if (t > 12 && t <= 16) {
      pxPos = nodes[1][0]; pyPos = nodes[1][1];
    } else if (t > 16 && t <= 24) {
      const u = (t - 16) / 8;
      pxPos = nodes[1][0] + (nodes[2][0] - nodes[1][0]) * u;
      pyPos = nodes[1][1] + (nodes[2][1] - nodes[1][1]) * u;
      hop = Math.sin(u * Math.PI) * 8;
    } else if (t > 24 && t <= 30) {
      pxPos = nodes[2][0]; pyPos = nodes[2][1];
    } else if (t > 30 && t <= 44) {
      const u = (t - 30) / 14;
      pxPos = nodes[2][0] + (nodes[0][0] - nodes[2][0]) * u;
      pyPos = nodes[2][1] + (nodes[0][1] - nodes[2][1]) * u;
      hop = Math.sin(u * Math.PI) * 6;
    }

    // Drop shadow underneath hopping red pawn
    rect(main, Math.round(pxPos) - 2, Math.round(pyPos), Math.round(pxPos) + 2, Math.round(pyPos) + 1, 2);
    drawPawn(pxPos, pyPos - hop);

    flush();
    return canvas;
  };
})();
return sugorokumap_16bit;
},
function(){
const trpgscreen_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 36],     // 1 outline
    [24, 34, 72],     // 2 navy panel deep
    [40, 58, 114],    // 3 navy panel mid
    [66, 94, 158],    // 4 navy highlight
    [186, 134, 28],   // 5 gold trim deep
    [248, 204, 66],   // 6 gold trim mid
    [255, 244, 148],  // 7 gold glint
    [118, 138, 168],  // 8 castle silhouette shade
    [176, 194, 218],  // 9 castle silhouette light
    [48, 134, 236],   // 10 blue die mid
    [146, 216, 255],  // 11 blue die light
    [22, 72, 158],    // 12 blue die deep
    [224, 52, 62],    // 13 red die mid
    [255, 138, 132],  // 14 red die light
    [146, 26, 40],    // 15 red die deep
    [255, 255, 255],  // 16 pure white specular
    [42, 118, 86],    // 17 pine forest hill
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function poly(buf, pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(buf, x, y, c);
      }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawDie(cx, cy, r, d, m, l, spin = 0) {
    tmp.fill(0);
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = spin + i * (Math.PI / 3);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    poly(tmp, pts, m);
    // Faceted inner triangle planes for crisp iconic d20 look!
    const inner = [];
    for (let i = 0; i < 3; i++) {
      const a = spin + i * (Math.PI * 2 / 3) - Math.PI / 2;
      inner.push([cx + Math.cos(a) * (r * 0.52), cy + Math.sin(a) * (r * 0.52)]);
    }
    poly(tmp, [pts[0], pts[1], inner[0]], l);
    poly(tmp, [pts[2], pts[3], inner[1]], d);
    poly(tmp, [pts[4], pts[5], inner[2]], d);
    poly(tmp, inner, l);
    px(tmp, Math.round(cx - 1), Math.round(cy - 1), 16);
    commitOutline();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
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
    main.fill(0);
    tmp.fill(0);

    // Three-fold angled TRPG master screen with fantasy castle map art & gold trim!
    // Left angled wing
    poly(tmp, [[8, 17], [24, 13], [24, 49], [8, 53]], 2);
    // Center flat hero panel
    rect(tmp, 24, 13, 49, 49, 3);
    // Right angled wing
    poly(tmp, [[49, 13], [65, 17], [65, 53], [49, 49]], 2);
    commitOutline();

    // Animated gold sheen sweeping along the screen trim!
    const sheenX = 10 + Math.round((t / N) * 60);
    function trimCol(x) {
      return Math.abs(x - sheenX) < 5 ? 7 : 6;
    }

    // Draw top & bottom gold border bands + vertical fold hinges
    for (let x = 24; x <= 49; x++) {
      px(main, x, 13, trimCol(x)); px(main, x, 14, 5);
      px(main, x, 48, 5); px(main, x, 49, trimCol(x));
    }
    for (let y = 13; y <= 49; y++) {
      px(main, 24, y, 6); px(main, 49, y, 6);
    }
    // Side wing thin gold edges
    for (let i = 0; i <= 16; i++) {
      px(main, 8 + i, 17 - Math.round(i * 0.25), trimCol(8 + i));
      px(main, 49 + i, 13 + Math.round(i * 0.25), trimCol(49 + i));
    }

    // Fantasy castle & forest silhouette painting inside center panel!
    // Stars & crescent moon
    px(main, 30, 19, 7); px(main, 43, 21, 16); px(main, 35, 17, 16);
    // Rolling green forest hills
    poly(main, [[25, 47], [25, 38], [34, 34], [48, 39], [48, 47]], 17);
    // Majestic fantasy castle keep & spires
    rect(main, 31, 29, 42, 41, 8);
    rect(main, 33, 23, 36, 41, 9);
    rect(main, 39, 25, 42, 41, 8);
    // Pointed spire roofs
    poly(main, [[32, 23], [34.5, 17], [37, 23]], 6);
    poly(main, [[38, 25], [40.5, 19], [43, 25]], 5);
    px(main, 35, 29, 7); px(main, 40, 31, 7);

    // Subtle map scroll swirls on side panels
    px(main, 14, 24, 4); px(main, 17, 30, 4); px(main, 15, 42, 17);
    px(main, 57, 26, 4); px(main, 54, 34, 17); px(main, 59, 40, 4);

    // Foreground pair of polyhedral dice! Blue die rolls one smooth turn with glossy glint!
    let blueSpin = 0, hop = 0;
    if (t >= 6 && t <= 26) {
      const u = (t - 6) / 20;
      blueSpin = u * Math.PI * 2;
      hop = Math.sin(u * Math.PI) * 5;
    }
    // Red die sitting steady on right foreground
    drawDie(48, 57, 6.2, 15, 13, 14, 0.25);
    // Rolling vivid blue die on left foreground
    drawDie(28, 57 - hop, 6.8, 12, 10, 11, blueSpin);

    // Sparkle gleam on blue die face when landing!
    if (t >= 26 && t <= 31) {
      px(main, 24, 52, 16);
      px(main, 23, 52, 7); px(main, 25, 52, 7);
      px(main, 24, 51, 7); px(main, 24, 53, 7);
    }

    flush();
    return canvas;
  };
})();
return trpgscreen_16bit;
},
function(){
const meeplegroup_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 38],     // 1 outline
    [164, 24, 38],    // 2 red deep
    [232, 52, 62],    // 3 red mid
    [255, 134, 130],  // 4 red light
    [26, 82, 182],    // 5 blue deep
    [58, 146, 246],   // 6 blue mid
    [146, 214, 255],  // 7 blue light
    [194, 138, 22],   // 8 yellow deep
    [252, 210, 52],   // 9 yellow mid
    [255, 244, 148],  // 10 yellow light
    [26, 134, 68],    // 11 green deep
    [56, 194, 98],    // 12 green mid
    [138, 240, 154],  // 13 green light
    [255, 255, 255],  // 14 pure white glint
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  // Iconic plump wooden board-game meeple silhouette (13x18 chunky 16bit pawn with 3D wood side edge!)
  const shape = [
    "...#####...",
    "..#######..",
    "..#######..",
    "..#######..",
    "...#####...",
    ".#########.",
    "###########",
    "###########",
    "###########",
    "..#######..",
    "..#######..",
    "..#######..",
    ".####.####.",
    ".####.####.",
    "####...####",
    "####...####",
    "###.....###"
  ];

  function drawMeeple(cx, botY, deep, mid, light, squash = 0) {
    tmp.fill(0);
    const h = shape.length - squash;
    const x0 = Math.round(cx - 5);
    const y0 = Math.round(botY - h);
    for (let r = 0; r < h; r++) {
      const sr = Math.min(shape.length - 1, Math.floor(r * shape.length / h));
      const row = shape[sr];
      for (let c = 0; c < row.length; c++) {
        if (row[c] !== '#') continue;
        let col = mid;
        if (c <= 2 || sr <= 1) col = light;
        else if (c >= 8 || sr >= 14) col = deep;
        if (sr === 1 && c === 3) col = 14;
        px(tmp, x0 + c, y0 + r, col);
        if (c === row.length - 1 || row[c + 1] !== '#') {
          px(tmp, x0 + c + 1, y0 + r, deep);
        }
      }
    }
    commitOutline();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const pawns = [
    { x: 11, d: 2, m: 3, l: 4, start: 2 },
    { x: 28, d: 5, m: 6, l: 7, start: 9 },
    { x: 45, d: 8, m: 9, l: 10, start: 16 },
    { x: 62, d: 11, m: 12, l: 13, start: 23 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    for (const p of pawns) {
      const dt = t - p.start;
      let hop = 0, squash = 0;
      if (dt >= 0 && dt <= 10) {
        const u = dt / 10;
        hop = Math.round(Math.sin(u * Math.PI) * 16);
      } else if (dt === 11 || dt === 12) {
        squash = 2;
      }
      drawMeeple(p.x, 54 - hop, p.d, p.m, p.l, squash);
    }

    flush();
    return canvas;
  };
})();
return meeplegroup_16bit;
}
]);
