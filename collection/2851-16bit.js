window.pixelBatch("2851-16bit",[
function(){
const canbadge_16bit = (() => {
  // 缶バッジ　12fps・48コマ
  const S = 64, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 46],     // 1: dark indigo outline
    [12, 74, 138],    // 2: badge deep blue rim
    [24, 128, 206],   // 3: badge mid sky shadow
    [52, 184, 246],   // 4: badge bright cyan-blue
    [118, 224, 255],  // 5: badge light dome
    [194, 246, 255],  // 6: badge pale shine
    [255, 255, 255],  // 7: pure white glint
    [152, 82, 12],    // 8: star amber shadow
    [228, 162, 22],   // 9: star deep gold
    [255, 212, 52],   // 10: star vivid yellow
    [255, 244, 138],  // 11: star pale highlight
    [68, 86, 118],    // 12: metal rim dark
    [136, 158, 190],  // 13: metal rim mid
    [206, 222, 242],  // 14: metal rim bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function starDist(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const vx = Math.cos(t) * Math.hypot(px, py);
    const vy = Math.sin(t) * Math.hypot(px, py);
    const ex = p2x - p1x, ey = p2y - p1y;
    return (vx - p1x) * ey - (vy - p1y) * ex;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Lively bouncy hop (showcase frame 0 slightly tilted & bright)
    const bounce = Math.sin(ph) * 2.2;
    const squash = 1 + Math.sin(ph * 2) * 0.03;
    const cx = 31.5;
    const cy = 31.5 - bounce;
    const rx = 22.0 * squash;
    const ry = 21.5 / squash;

    // Sweeping diagonal gloss band across curved dome
    const glossPos = -34 + ((t + 16) % N) / N * 74;

    // Bottom-right metallic crimped back rim (gives thick badge volume)
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const nx = (x - (cx + 1.4)) / rx;
        const ny = (y - (cy + 2.4)) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const ang = Math.atan2(ny, nx);
          let c = 12;
          if (ang > 1.8 || ang < -1.1) c = 13;
          if (ny < 0.0 && nx < 0.3) c = 14;
          setPx(x, y, c);
        }
      }
    }

    // Main curved sky-blue enameled dome
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;

        const r = Math.sqrt(d2);
        const lz = Math.sqrt(Math.max(0, 1 - d2));
        const light = (-nx * 0.55 - ny * 0.65 + lz * 0.72);
        let c = 3;
        if (r > 0.87 && (nx + ny > 0.15)) c = 2;
        else if (r > 0.90 && light > 0.35) c = 6;
        else if (light > 0.78) c = 5;
        else if (light > 0.32) c = 4;
        else if (light > -0.05) c = 3;
        else c = 2;

        // Subtle inner crimped bevel ring
        if (r > 0.82 && r <= 0.86) {
          c = (nx + ny < 0) ? 5 : 2;
        }

        // Bold yellow 5-point star centered on the badge face
        const sx = (x - cx) / squash;
        const sy = (y - (cy + 0.5)) * squash;
        const sdOuter = starDist(sx, sy, 14.5, 6.2);
        const sdInk = starDist(sx, sy, 15.8, 7.2);
        if (sdInk < 0) {
          if (sdOuter < 0) {
            // Embossed cel-shaded star
            const sLight = -sx * 0.045 - sy * 0.055;
            if (sdOuter > -6.5 && sy > 2 && sx > -2) c = 8;
            else if (sLight > 0.25) c = 11;
            else if (sLight > -0.18) c = 10;
            else c = 9;
          } else {
            c = 1; // crisp dark outline around star
          }
        }

        // Diagonal glossy curved reflection band sweeping across dome
        const diag = (x - cx) * 0.78 + (y - cy) * 0.62;
        const bend = (nx * nx - ny * ny) * 2.5;
        const band = diag + bend - glossPos;
        if (Math.abs(band) < 3.6 && r < 0.89) {
          if (Math.abs(band) < 1.8) c = 7;
          else if (c < 6 || c >= 8 && c <= 11) c = (c >= 8 && c <= 11) ? 11 : 6;
        }
        // Thin secondary parallel streak
        if (Math.abs(band - 6.0) < 1.1 && r < 0.84) {
          c = (c >= 8 && c <= 11) ? 11 : 6;
        }

        // Permanent crisp upper-left curved dome specular dot
        const specD = Math.hypot((nx + 0.44) * 1.1, (ny + 0.48) * 1.7);
        if (specD < 0.14 && sdInk >= 0) c = 7;

        // Slight rim specular sparkle
        if (r > 0.83 && r < 0.90 && nx < -0.55 && ny < -0.3) c = 7;

        setPx(x, y, c);
      }
    }

    // Crisp twinkle star on upper-right edge during mid-pass
    const spark = Math.pow(Math.max(0, Math.sin(ph + 0.5)), 4);
    if (spark > 0.3) {
      const sx = 50, sy = Math.round(14 - bounce);
      setPx(sx, sy, 7);
      setPx(sx - 1, sy, 6); setPx(sx + 1, sy, 6);
      setPx(sx, sy - 1, 6); setPx(sx, sy + 1, 6);
      if (spark > 0.65) {
        setPx(sx - 2, sy, 7); setPx(sx + 2, sy, 7);
        setPx(sx, sy - 2, 7); setPx(sx, sy + 2, 7);
      }
    }

    // 4-connected dark indigo outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canbadge_16bit;
},
function(){
const acrylicstand_16bit = (() => {
  // アクリルスタンド　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 28, 52],     // 1: dark slate-indigo outline
    [108, 138, 178],  // 2: acrylic deep shadow edge
    [164, 198, 232],  // 3: acrylic mid cool blue
    [214, 236, 252],  // 4: acrylic bright ice
    [255, 255, 255],  // 5: crisp white reflection
    [166, 94, 12],    // 6: star amber shadow
    [238, 176, 28],   // 7: star gold mid
    [255, 222, 66],   // 8: star bright yellow
    [255, 248, 152],  // 9: star pale highlight
    [18, 66, 152],    // 10: note deep royal blue
    [34, 118, 228],   // 11: note vivid blue
    [98, 186, 255],   // 12: note cyan highlight
    [72, 98, 134],    // 13: base slot shadow
  ];

  const motif = new Uint8Array(S * S);
  const plate = new Uint8Array(S * S);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setBuf(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    buf[iy * S + ix] = c;
  }

  function starMask(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    return (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x) < 0;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 0.085;
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const pivotX = 33.5, pivotY = 50.0;
    const sheenPos = -32 + ((t + 10) % N) / N * 70;

    motif.fill(0);
    plate.fill(0);
    grid.fill(0);

    // 1. Draw round transparent pedestal base (stationary on table plane)
    const bcx = 33.5, bcy = 53.0, brx = 21.5, bry = 7.2;
    // Lower bevel thickness
    for (let y = 46; y < 65; y++) {
      for (let x = 8; x < 60; x++) {
        const nx = (x - bcx) / brx;
        const ny = (y - (bcy + 3.2)) / bry;
        if (nx * nx + ny * ny <= 1.0) {
          let c = 2;
          if (ny > 0.35) c = (nx < -0.2) ? 3 : 2;
          else if (nx < -0.45) c = 4;
          else c = 3;
          setBuf(grid, x, y, c);
        }
      }
    }
    // Top translucent oval surface
    for (let y = 44; y < 62; y++) {
      for (let x = 8; x < 60; x++) {
        const nx = (x - bcx) / brx;
        const ny = (y - bcy) / bry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          let c = 4;
          if (d2 > 0.78) c = (ny < 0) ? 5 : 3;
          else if (nx + ny > 0.35) c = 3;
          // Reflected faint yellow/blue shimmer on base surface
          if (ny < 0.2 && nx < -0.15 && d2 < 0.55) c = 9;
          else if (ny < 0.3 && nx > 0.12 && d2 < 0.6) c = 12;
          if (Math.abs((x - bcx) + (y - bcy) * 2.5 - 5) < 2.2) c = 5;
          setBuf(grid, x, y, c);
        }
      }
    }
    // Recessed mounting slot in base
    for (let x = 22; x <= 45; x++) {
      setBuf(grid, x, 51, 13);
      setBuf(grid, x, 52, 1);
      setBuf(grid, x, 53, 13);
    }

    // 2. Build standing star + music note motif (in local upright space then rotated around base slot)
    for (let y = 6; y < 52; y++) {
      for (let x = 8; x < 60; x++) {
        const dx = x - pivotX;
        const dy = y - pivotY;
        const lx = pivotX + dx * ca + dy * sa;
        const ly = pivotY - dx * sa + dy * ca;

        // Mounting tab plugged into base slot
        if (Math.abs(lx - 33.5) <= 9.0 && ly >= 43 && ly <= 51.5) {
          setBuf(motif, x, y, 4);
        }

        // Yellow 5-point star (upper-left)
        const sx = lx - 25.5;
        const sy = ly - 24.5;
        if (starMask(sx, sy, 13.0, 5.6)) {
          let c = 8;
          if (sy > 3.5 || sx > 4.5) c = 6;
          else if (sx > 1.2 || sy > 1.2) c = 7;
          else if (sx + sy < -4.0) c = 9;
          setBuf(motif, x, y, c);
        }

        // Blue eighth-note (right side, overlapping bottom-right of plate)
        // Note head tilted oval
        const hx = (lx - 39.2) * 0.88 + (ly - 40.2) * 0.45;
        const hy = -(lx - 39.2) * 0.45 + (ly - 40.2) * 0.88;
        const inHead = (hx * hx) / (6.4 * 6.4) + (hy * hy) / (4.8 * 4.8) <= 1.0;
        // Stem
        const inStem = lx >= 41.2 && lx <= 45.4 && ly >= 20.0 && ly <= 40.5;
        // Curved flag
        const fy = ly - 20.0;
        const inFlag = fy >= 0 && fy <= 15.5 && lx >= 43.2 + Math.sin(fy * 0.21) * 4.2 && lx <= 49.5 + Math.sin(fy * 0.20) * 5.0 - fy * 0.16;

        if (inHead || inStem || inFlag) {
          let c = 11;
          if (inHead && hx + hy < -2.2) c = 12;
          else if (inHead && hx + hy > 2.2) c = 10;
          else if (inStem && lx < 42.5) c = 12;
          else if (inStem && lx > 44.3) c = 10;
          else if (inFlag && fy < 5) c = 12;
          else if (inFlag && fy > 11) c = 10;
          setBuf(motif, x, y, c);
        }
      }
    }

    // 3. Dilate motif into chunky die-cut clear acrylic plate halo (radius ~4px)
    const R = 4;
    for (let y = 4; y < 53; y++) {
      for (let x = 6; x < 62; x++) {
        let hit = false;
        for (let oy = -R; oy <= R && !hit; oy++) {
          const ny = y + oy;
          if (ny < 0 || ny >= S) continue;
          const maxOx = Math.floor(Math.sqrt(R * R - oy * oy + 0.5));
          for (let ox = -maxOx; ox <= maxOx; ox++) {
            const nx = x + ox;
            if (nx >= 0 && nx < S && motif[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) plate[y * S + x] = 1;
      }
    }

    // 4. Composite acrylic plate thickness + surface + ink-outlined motifs + sweeping white sheen
    for (let y = 4; y < 53; y++) {
      const row = y * S;
      for (let x = 6; x < 62; x++) {
        const idx = row + x;
        if (!plate[idx]) continue;

        // 3D acrylic thickness bevel on right/bottom edges
        const rightEmpty = !plate[idx + 2] || !plate[idx + 1];
        const leftEmpty = !plate[idx - 1];
        const topEmpty = !plate[idx - S];
        const botEmpty = !plate[idx + S];
        let c = 4;
        if (rightEmpty || botEmpty) c = 2;
        else if (leftEmpty || topEmpty) c = 5;
        else if (y > 46) c = 3;
        else if (!plate[idx + 3]) c = 3;

        // Keep dark ink border strictly around yellow star and blue note inside acrylic
        const m = motif[idx];
        if (m) {
          c = m;
        } else {
          // Subtle inner ink line hugging motifs so colors pop vividly
          if (motif[idx - 1] >= 6 || motif[idx + 1] >= 6 || motif[idx - S] >= 6 || motif[idx + S] >= 6) {
            c = 1;
          }
        }

        // Diagonal glossy white reflection sweeping across the acrylic stand
        const diag = (x - pivotX) * 0.72 + (y - 31) * 0.68 - sheenPos;
        if (Math.abs(diag) < 2.2) {
          c = (m >= 6 && m <= 9) ? 9 : 5;
        } else if (Math.abs(diag - 4.8) < 0.9 && !m) {
          c = 5;
        }

        grid[idx] = c;
      }
    }

    // Redraw front lip of base slot so stand truly sits inside the clear base
    for (let x = 22; x <= 45; x++) {
      setBuf(grid, x, 52, 13);
      setBuf(grid, x, 53, 4);
      setBuf(grid, x, 54, 5);
    }

    // Crisp 4-connected dark outline around whole stand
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return acrylicstand_16bit;
},
function(){
const instantphotoframe_16bit = (() => {
  // ミニ写真立て　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 28, 48],     // 1: dark indigo-slate outline
    [98, 128, 168],   // 2: acrylic deep shadow edge
    [152, 188, 224],  // 3: acrylic mid ice blue
    [206, 232, 250],  // 4: acrylic bright pale blue
    [255, 255, 255],  // 5: pure white gleam / card face
    [198, 210, 226],  // 6: card cool gray-blue shadow border
    [232, 238, 246],  // 7: card soft off-white
    [52, 152, 236],   // 8: sky upper vivid blue
    [122, 206, 252],  // 9: sky lower light cyan
    [255, 214, 70],   // 10: tiny sunny dot
    [26, 98, 86],     // 11: mountain deep teal shadow
    [48, 154, 124],   // 12: mountain mid green-teal
    [98, 198, 148],   // 13: mountain lit slope
    [168, 228, 248],  // 14: snow cap shaded
    [162, 190, 220],  // 15: metallic corner pin / foot
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Slight upright perspective tilt with chunky acrylic side thickness
    const xL = 14, xR = 52, yT = 8, yB = 59;
    const sheenPos = -40 + ((t + 12) % N) / N * 92;
    const edgeGlow = Math.pow(Math.max(0, Math.sin(ph)), 2);

    // Back standing acrylic support bar sticking slightly bottom-right
    for (let y = 50; y <= 60; y++) {
      for (let x = xR - 1; x <= xR + 5; x++) {
        if (y >= 55 || (x - xR) <= (y - 49)) {
          setPx(x, y, y >= 58 ? 2 : 3);
        }
      }
    }
    // Right thick 3D acrylic side slab (depth 4px)
    for (let y = yT + 2; y <= yB; y++) {
      for (let x = xR + 1; x <= xR + 4; x++) {
        let c = x === xR + 4 ? 2 : 3;
        if (y < yT + 14 && x < xR + 4) c = 4;
        if (edgeGlow > 0.55 && (y % 18 > 4 && y % 18 < 10)) c = 5;
        setPx(x, y, c);
      }
    }
    // Bottom thick acrylic shelf edge
    for (let x = xL + 1; x <= xR + 4; x++) {
      setPx(x, yB + 1, 2);
      setPx(x, yB + 2, 2);
    }

    // Main front transparent acrylic frame rectangle with rounded corners
    for (let y = yT; y <= yB; y++) {
      for (let x = xL; x <= xR; x++) {
        const corner =
          (x === xL && (y === yT || y === yB)) ||
          (x === xR && (y === yT || y === yB));
        if (corner) continue;

        let c = 4;
        const onOuterEdge = x === xL || x === xR || y === yT || y === yB;
        if (onOuterEdge) {
          c = (x === xL || y === yT) ? 5 : 2;
        } else if (x <= xL + 3 || x >= xR - 3 || y <= yT + 3 || y >= yB - 3) {
          // Clear beveled frame rim
          c = (x === xL + 1 || y === yT + 1) ? 4 : 3;
          if (y >= yB - 2) c = 2;
          if (edgeGlow > 0.45 && (x === xL + 1 || y === yT + 1 || x === xR - 1)) c = 5;
        } else {
          // Inside: Instant photo card with wide bottom white margin!
          const cx0 = xL + 4, cx1 = xR - 4, cy0 = yT + 4, cy1 = yB - 4;
          const onCardInk = x === cx0 || x === cx1 || y === cy0 || y === cy1;
          if (onCardInk) {
            c = 1;
          } else {
            // Card border (top/sides 3px, wide bottom 12px)
            const px0 = cx0 + 3, px1 = cx1 - 3, py0 = cy0 + 3, py1 = cy1 - 12;
            if (x < px0 || x > px1 || y < py0 || y > py1) {
              // Off-white photo paper with cool shadow bottom/right so white stands out
              if (y === cy1 - 1 || x === cx1 - 1) c = 6;
              else if (y >= cy1 - 3) c = 6;
              else if (y >= py1 + 2 && x <= cx0 + 2) c = 7;
              else c = 5;
              // Crisp 1px separator around photo opening
              if ((x === px0 - 1 || x === px1 + 1) && y >= py0 - 1 && y <= py1 + 1) c = 1;
              if ((y === py0 - 1 || y === py1 + 1) && x >= px0 - 1 && x <= px1 + 1) c = 1;
            } else {
              // Square miniature sky + mountain photo
              const u = (x - px0) / (px1 - px0);
              const v = (y - py0) / (py1 - py0);
              c = v < 0.42 ? 8 : 9;

              // Small round yellow sun top-right
              const sd = Math.hypot(x - (px1 - 6), y - (py0 + 6));
              if (sd <= 2.6) c = sd < 1.6 ? 5 : 10;

              // Cute puffy white cloud top-left
              const cl = Math.hypot(x - (px0 + 6), y - (py0 + 7)) < 2.6 ||
                         Math.hypot(x - (px0 + 9), y - (py0 + 6)) < 3.0 ||
                         Math.hypot(x - (px0 + 12), y - (py0 + 7)) < 2.2;
              if (cl && y <= py0 + 8) c = y === py0 + 8 ? 14 : 5;

              // Back left mountain peak
              const m1PeakX = px0 + 8, m1PeakY = py0 + 12;
              const m1H = (y - m1PeakY);
              if (m1H >= 0 && Math.abs(x - m1PeakX) <= m1H * 0.92) {
                if (m1H < 4.5) c = x < m1PeakX ? 5 : 14;
                else c = x < m1PeakX ? 12 : 11;
              }

              // Front taller right mountain peak
              const m2PeakX = px0 + 17, m2PeakY = py0 + 9;
              const m2H = (y - m2PeakY);
              if (m2H >= 0 && Math.abs(x - m2PeakX) <= m2H * 0.85) {
                if (m2H < 5.5) c = x < m2PeakX ? 5 : 14;
                else c = x < m2PeakX ? 13 : (x < m2PeakX + 3 ? 12 : 11);
              }

              // Gentle foreground green meadow strip
              if (v > 0.84) c = u < 0.5 ? 12 : 11;
            }
          }
        }

        // Tiny metallic corner rivets on clear acrylic frame
        const rivets = [[xL + 2, yT + 2], [xR - 2, yT + 2], [xL + 2, yB - 2], [xR - 2, yB - 2]];
        for (const [rx, ry] of rivets) {
          if (x === rx && y === ry) c = 1;
          else if (Math.abs(x - rx) + Math.abs(y - ry) === 1 && c === 3) c = 15;
        }

        // Diagonal glossy white sheen sweeping across the entire photo glass
        const diag = (x - 33) * 0.78 + (y - 34) * 0.62 - sheenPos;
        if (Math.abs(diag) < 2.6) {
          c = 5;
        } else if (Math.abs(diag - 5.2) < 1.0 && c !== 1) {
          c = (c >= 11 && c <= 13) ? 13 : 4;
        }

        setPx(x, y, c);
      }
    }

    // Corner glint star on frame when sheen passes
    const glA = Math.pow(Math.max(0, Math.sin(ph - 0.8)), 4);
    if (glA > 0.35) {
      setPx(xL + 1, yT + 1, 5);
      setPx(xL, yT + 1, 5); setPx(xL + 2, yT + 1, 5);
      setPx(xL + 1, yT, 5); setPx(xL + 1, yT + 2, 5);
    }
    const glB = Math.pow(Math.max(0, Math.sin(ph + 1.8)), 4);
    if (glB > 0.35) {
      setPx(xR + 2, yB - 6, 5);
      setPx(xR + 1, yB - 6, 4); setPx(xR + 3, yB - 6, 4);
      setPx(xR + 2, yB - 7, 4); setPx(xR + 2, yB - 5, 4);
    }

    // 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return instantphotoframe_16bit;
},
function(){
const charmkeychain_16bit = (() => {
  // チャームキーホルダー　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 22, 42],     // 1: dark plum-indigo outline
    [126, 70, 12],    // 2: gold deep shadow
    [206, 140, 26],   // 3: gold mid
    [252, 206, 62],   // 4: gold bright
    [255, 244, 152],  // 5: gold highlight
    [98, 134, 178],   // 6: clear acrylic shadow edge
    [154, 202, 240],  // 7: clear acrylic mid cyan-blue
    [214, 242, 255],  // 8: clear acrylic bright ice
    [255, 255, 255],  // 9: pure white specular glint
    [16, 48, 128],    // 10: tassel deep blue shadow
    [32, 92, 206],    // 11: tassel royal blue mid
    [68, 154, 248],   // 12: tassel bright sky blue
    [138, 208, 255],  // 13: tassel highlight strand
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function starCheck(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    return (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x) < 0;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Pivot at bottom of gold split ring
    const rx = 33.5, ry = 14.5;
    // 1. Gold round keyring (top center)
    for (let y = 5; y <= 24; y++) {
      for (let x = 23; x <= 44; x++) {
        const d = Math.hypot(x - rx, y - ry);
        if (d >= 5.2 && d <= 8.8) {
          let c = 3;
          if (y < ry - 2 && x < rx + 2) c = 5;
          else if (d > 7.6 && (x > rx || y > ry)) c = 2;
          else if (x < rx) c = 4;
          if (d >= 6.8 && d <= 7.2 && y > ry + 2 && x < rx + 4) c = 2; // split groove
          setPx(x, y, c);
        }
      }
    }
    // Connecting gold clasp ring & small bail hanging down
    for (let y = 21; y <= 27; y++) {
      for (let x = 31; x <= 36; x++) {
        const d = Math.hypot(x - 33.5, y - 24.0);
        if (d >= 1.1 && d <= 2.9) setPx(x, y, x < 33.5 ? 4 : 2);
      }
    }

    // 2. Blue tassel (right side, clear separation from star charm, swinging with lagged phase)
    const tasAng = Math.sin(ph - 0.65) * 0.19;
    const tPivotX = 40.5, tPivotY = 22.0;
    const tChainLen = 8.0;
    const tx0 = tPivotX + Math.sin(tasAng) * tChainLen + 2.5;
    const ty0 = tPivotY + Math.cos(tasAng) * tChainLen;
    // Gold chain link to tassel
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      const lx = tPivotX + (tx0 - tPivotX) * u;
      const ly = tPivotY + (ty0 - tPivotY) * u;
      setPx(lx - 1, ly, 4); setPx(lx, ly, 3); setPx(lx + 1, ly, 2);
    }
    // Tassel gold ferrule cap
    const tca = Math.cos(tasAng), tsa = Math.sin(tasAng);
    for (let j = 0; j <= 5; j++) {
      const w = 2.4 + j * 0.28;
      for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
        const px = tx0 + i * tca + j * tsa;
        const py = ty0 - i * tsa + j * tca;
        let c = 3;
        if (j === 0 || j === 5) c = 2;
        else if (i < -w * 0.3) c = 5;
        else if (i > w * 0.4) c = 2;
        else c = 4;
        setPx(px, py, c);
      }
    }
    // Tassel flowing blue strands
    for (let j = 6; j <= 27; j++) {
      const u = (j - 6) / 21;
      const w = 4.2 + u * 6.2;
      const wave = Math.sin(ph * 1 - u * 1.4 - 0.5) * u * 2.4;
      for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
        const px = tx0 + (i + wave) * tca + j * tsa;
        const py = ty0 - (i + wave) * tsa + j * tca;
        // Strand grooves for silky tassel texture
        const groove = Math.sin(i * 1.65);
        let c = 11;
        if (j === 6) c = 10;
        else if (groove < -0.55) c = 10;
        else if (i < -w * 0.3 && groove > 0.2) c = 13;
        else if (i < w * 0.15 && groove > 0.0) c = 12;
        else if (i > w * 0.45) c = 10;
        setPx(px, py, c);
      }
    }

    // 3. Clear acrylic star charm plate (left side, turning gently around vertical axis!)
    const spin = Math.cos(ph) * 0.22;
    const starScaleX = 0.84 + Math.abs(Math.cos(ph)) * 0.18;
    const swingAng = Math.sin(ph) * 0.08;
    const scx = 22.5 + Math.sin(swingAng) * 8.0;
    const scy = 41.0;
    // Small connecting gold loop at top of star
    for (let i = 0; i <= 8; i++) {
      const lx = 29.5 - (29.5 - scx) * (i / 8);
      const ly = 21.5 + (30.0 - 21.5) * (i / 8);
      setPx(lx, ly, 4); setPx(lx + 1, ly, 2);
    }

    // Thick 3D side edge of clear star plate (shifts based on spin sign)
    const depth = (spin >= 0 ? 1 : -1) * 2.0;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const sx = dx / starScaleX;
        const sy = dy;
        if (starCheck(sx, sy, 14.2, 6.2)) {
          setPx(scx + dx + depth, scy + dy + 1.0, 6);
        }
      }
    }
    // Front clear acrylic star face
    const sheen = -16 + ((t + 8) % N) / N * 34;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const sx = dx / starScaleX;
        const sy = dy;
        const inOuter = starCheck(sx, sy, 14.2, 6.2);
        if (!inOuter) continue;
        const inInner = starCheck(sx, sy, 10.6, 4.4);
        let c = 8;
        if (!inInner) {
          c = (dx + dy < 0) ? 9 : 7;
          if (dx > 3 && dy > 2) c = 6;
        } else {
          // Subtle inner holographic blue/white facets
          c = (Math.abs(sx) < 4 && dy < 2) ? 9 : ((dy > 3 || sx > 3) ? 7 : 8);
          if (dy > 5 && Math.abs(sx) > 3) c = 6;
        }
        // Gold mounting eyelet hole at top tip
        const ed = Math.hypot(dx, dy + 10.0);
        if (ed < 1.6) c = 1;
        else if (ed < 2.8) c = 4;

        // Crisp diagonal glossy reflection band
        const diag = dx * 0.72 + dy * 0.68 - sheen;
        if (Math.abs(diag) < 2.0 && ed >= 1.6) c = 9;
        setPx(scx + dx, scy + dy, c);
      }
    }

    // Sparkle glint on clear star edge
    if (Math.sin(ph + 1.2) > 0.55) {
      const gx = Math.round(scx - 9 * starScaleX), gy = scy - 6;
      setPx(gx, gy, 9);
      setPx(gx - 1, gy, 8); setPx(gx + 1, gy, 8);
      setPx(gx, gy - 1, 8); setPx(gx, gy + 1, 8);
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return charmkeychain_16bit;
},
function(){
const garland_16bit = (() => {
  // 三角ガーランド　12fps・48コマ
  const S = 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 22, 34],     // 1: dark plum outline
    [118, 78, 46],    // 2: twine cord dark
    [194, 146, 98],   // 3: twine cord light
    // Red flag
    [144, 26, 42],    // 4: red shadow
    [224, 52, 62],    // 5: red mid
    [255, 118, 112],  // 6: red highlight
    // Yellow flag
    [168, 102, 16],   // 7: yellow shadow
    [244, 190, 32],   // 8: yellow mid
    [255, 236, 118],  // 9: yellow highlight
    // Sky-blue flag
    [18, 92, 162],    // 10: blue shadow
    [42, 164, 236],   // 11: blue mid
    [126, 218, 255],  // 12: blue highlight
    [255, 250, 236],  // 13: stitched cream trim dot
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x) + 2, iy = Math.round(y) + 2;
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function ropeY(x) {
    const u = (x - 35.5) / 31.0;
    return 18.0 + (1.0 - u * u) * 11.0;
  }

  const flagPal = [
    [4, 5, 6],     // Red
    [7, 8, 9],     // Yellow
    [10, 11, 12],  // Sky-blue
    [4, 5, 6],     // Red
    [7, 8, 9],     // Yellow
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // 1. Draped catenary string spanning wide across canvas
    for (let x = 4; x <= 67; x += 0.5) {
      const y = ropeY(x);
      setPx(x, y, 3);
      setPx(x, y + 1, 2);
    }
    // Cute tiny hanging knot loops at left and right ends
    for (const ex of [5, 66]) {
      const ey = ropeY(ex);
      setPx(ex + (ex < 35 ? -1 : 1), ey - 1, 2);
      setPx(ex, ey - 1, 3);
      setPx(ex, ey + 2, 2);
    }

    // 2. Five triangular cloth pennants swaying sequentially left -> right!
    for (let i = 0; i < 5; i++) {
      const cx = 13.5 + i * 11.2;
      const hw = 5.4;
      const xL = cx - hw, xR = cx + hw;
      const yL = ropeY(xL) + 1.5;
      const yR = ropeY(xR) + 1.5;
      const yTopMid = (yL + yR) * 0.5;
      const len = 24.5;

      // Breeze wave traveling from left (i=0) to right (i=4)
      const wave = Math.sin(ph - i * 0.85);
      const gust = Math.max(0, wave);
      const tipX = cx + wave * 3.8 + gust * 2.2;
      const tipY = yTopMid + len - gust * 4.8;
      const [cDk, cMd, cLt] = flagPal[i];

      // Draw curved cloth triangle using barycentric rows
      const steps = 48;
      for (let s = 0; s <= steps; s++) {
        const v = s / steps; // 0 = top rope edge, 1 = bottom tip
        // Subtle cloth billow bend horizontally when gust hits
        const curve = Math.sin(v * Math.PI) * gust * 2.8;
        const leftX = xL + (tipX - xL) * v + curve;
        const rightX = xR + (tipX - xR) * v + curve;
        const leftY = yL + (tipY - yL) * v;
        const rightY = yR + (tipY - yR) * v;
        const span = Math.max(1, Math.ceil(Math.abs(rightX - leftX) * 2));
        for (let k = 0; k <= span; k++) {
          const u = k / span;
          const px = leftX + (rightX - leftX) * u;
          const py = leftY + (rightY - leftY) * u;

          let c = cMd;
          // Fold shading along pennant
          const shade = u + v * 0.25 - gust * 0.18;
          if (v < 0.09) c = cDk; // top folded seam shadow
          else if (u < 0.12 || v > 0.84) c = (u < 0.3) ? cLt : cMd;
          if (shade > 0.88) c = cDk;
          else if (shade < 0.34) c = cLt;

          // Subtle darker edge crease when flapping
          if (gust > 0.45 && Math.abs(u - 0.55) < 0.08 && v > 0.25 && v < 0.78) c = cLt;
          if (gust > 0.45 && u > 0.78 && v > 0.2) c = cDk;

          // Cute cream fabric stitch dashes near top hem
          if (v > 0.14 && v < 0.21 && ((k % 6) < 2) && u > 0.15 && u < 0.85) c = 13;

          setPx(px, py, c);
        }
      }
      // Ink divider along top seam so each pennant clearly attaches to the rope
      for (let u = 0; u <= 1; u += 0.08) {
        setPx(xL + (xR - xL) * u, yL + (yR - yL) * u - 0.5, 3);
      }
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garland_16bit;
},
function(){
const wreath_16bit = (() => {
  // 花輪リース　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 26],     // 1: dark warm charcoal-berry outline
    [16, 62, 34],     // 2: leaf deep pine shadow
    [32, 114, 52],    // 3: leaf emerald mid
    [68, 168, 70],    // 4: leaf fresh green
    [138, 214, 102],  // 5: leaf sunlit tip
    [136, 18, 38],    // 6: red berry / ribbon deep
    [216, 38, 52],    // 7: red berry / ribbon vivid
    [255, 110, 108],  // 8: red highlight
    [255, 255, 255],  // 9: pure white petal / shine
    [194, 208, 226],  // 10: white flower cool shadow
    [248, 202, 54],   // 11: flower yellow center
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawLeaf(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.5) {
      const u = i / len;
      const hw = wid * Math.sin(u * Math.PI);
      for (let s = -hw; s <= hw; s += 0.5) {
        const px = cx + ca * i + nx * s;
        const py = cy + sa * i + ny * s;
        let c = 3;
        if (s < -hw * 0.28 && u > 0.25) c = (u > 0.55) ? 5 : 4;
        else if (s < 0.2) c = 4;
        else if (s > hw * 0.42 || u < 0.16) c = 2;
        setPx(px, py, c);
      }
    }
    // subtle center rib
    for (let i = 1; i < len - 1; i += 1) {
      setPx(cx + ca * i, cy + sa * i, 2);
    }
  }

  function drawBerry(cx, cy, shine) {
    for (let dy = -2.6; dy <= 2.6; dy += 0.5) {
      for (let dx = -2.6; dx <= 2.6; dx += 0.5) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.35) {
          let c = 7;
          if (dx + dy > 1.2) c = 6;
          else if (dx < -0.5 && dy < -0.5) c = shine ? 9 : 8;
          setPx(cx + dx, cy + dy, c);
        }
      }
    }
    if (shine) setPx(cx - 1, cy - 1, 9);
  }

  function drawFlower(cx, cy) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI / 2;
      const px = cx + Math.cos(a) * 2.5;
      const py = cy + Math.sin(a) * 2.5;
      for (let dy = -1.6; dy <= 1.6; dy += 0.5) {
        for (let dx = -1.6; dx <= 1.6; dx += 0.5) {
          if (dx * dx + dy * dy <= 2.5) {
            setPx(px + dx, py + dy, (dy > 0.5 || k === 2 || k === 3) ? 10 : 9);
          }
        }
      }
    }
    setPx(cx, cy, 11);
    setPx(cx + 0.5, cy, 11);
  }

  const berrySpots = [
    [-1.48, -0.4], [-0.45, 0.4], [0.55, -0.35],
    [1.62, 0.3], [2.42, -0.35], [3.55, 0.35]
  ];
  const flowerSpots = [
    [-2.05, 0.25], [-0.95, -0.3], [0.05, 0.35], [1.1, -0.3], [2.95, 0.2]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5, cy = 30.5;
    const R = 18.0;

    // 1. Dark evergreen woven inner ring base
    for (let y = 6; y < 56; y++) {
      for (let x = 8; x < 60; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d >= R - 5.0 && d <= R + 5.2) {
          setPx(x, y, d > R + 1.5 ? 2 : 3);
        }
      }
    }

    // 2. Layered lush leaf pairs encircling wreath
    for (let k = 0; k < 20; k++) {
      const ang = (k / 20) * TAU;
      const bx = cx + Math.cos(ang) * R;
      const by = cy + Math.sin(ang) * R;
      drawLeaf(bx, by, ang + 0.92, 9.2, 3.0);
      drawLeaf(bx, by, ang + 1.98, 8.2, 2.7);
    }

    // 3. Cute white 5-petal mini flowers
    for (const [ang, roff] of flowerSpots) {
      drawFlower(cx + Math.cos(ang) * (R + roff * 2.5), cy + Math.sin(ang) * (R + roff * 2.5));
    }

    // 4. Glossy red holly berries with staggered pulsing shine
    for (let i = 0; i < berrySpots.length; i++) {
      const [ang, roff] = berrySpots[i];
      const bx = cx + Math.cos(ang) * (R + roff * 3.0);
      const by = cy + Math.sin(ang) * (R + roff * 3.0);
      const shine = Math.sin(ph - i * 1.1) > 0.25;
      drawBerry(bx - 1.6, by + 1.0, shine);
      drawBerry(bx + 1.6, by + 1.0, !shine && Math.sin(ph - i) > 0);
      drawBerry(bx, by - 1.4, shine);
    }

    // 5. Big red festive bow at bottom with gently swaying notched ribbon tails
    const swayL = Math.sin(ph) * 2.4;
    const swayR = Math.sin(ph - 0.5) * 2.4;
    const by0 = 49.5;
    // Left & right hanging notched tails
    for (let side of [-1, 1]) {
      const sway = side < 0 ? swayL : swayR;
      for (let j = 0; j <= 11; j++) {
        const u = j / 11;
        const tcx = cx + side * (3.5 + u * 4.5) + sway * u;
        const tcy = by0 + 1.0 + j;
        const hw = 2.8 + u * 1.2;
        for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
          // V-notch cut at bottom tip
          if (j > 8 && Math.abs(i) < (j - 8) * 1.15) continue;
          let c = 7;
          if (i > hw * 0.45 || j < 2) c = 6;
          else if (i < -hw * 0.3) c = 8;
          setPx(tcx + i, tcy, c);
        }
      }
    }
    // Left & right plump bow loops
    for (const side of [-1, 1]) {
      for (let dy = -5; dy <= 5; dy += 0.5) {
        for (let dx = 0; dx <= 12; dx += 0.5) {
          const u = dx / 12;
          const maxH = 5.2 * Math.sin(u * Math.PI * 0.85 + 0.15);
          if (Math.abs(dy) <= maxH) {
            const px = cx + side * (2 + dx);
            const py = by0 - 0.5 + dy - u * 1.5;
            let c = 7;
            if (Math.abs(dy) < 1.1 && dx > 3 && dx < 8) c = 6; // ribbon fold crease
            else if (dy < -maxH * 0.35) c = 8;
            else if (dy > maxH * 0.45) c = 6;
            setPx(px, py, c);
          }
        }
      }
    }
    // Center bow knot
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 10) {
          setPx(cx + dx, by0 - 0.5 + dy, dy < -1 ? 8 : (dx > 1 || dy > 1 ? 6 : 7));
        }
      }
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wreath_16bit;
},
function(){
const dreamcatcher_16bit = (() => {
  // ドリームキャッチャー　12fps・54コマ
  const S = 76, N = 54, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 22, 34],     // 1: dark plum-espresso outline
    [98, 48, 22],     // 2: wood dark shadow
    [166, 94, 42],    // 3: wood mid
    [224, 152, 76],   // 4: wood highlight
    [172, 188, 212],  // 5: white thread shadow
    [232, 240, 250],  // 6: white thread mid
    [255, 255, 255],  // 7: crisp white glint
    [18, 66, 138],    // 8: feather deep royal blue
    [36, 132, 224],   // 9: feather vivid blue
    [92, 194, 252],   // 10: feather sky highlight
    [176, 232, 255],  // 11: feather tip pale aqua
    [236, 146, 52],   // 12: warm wooden bead
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x) + 2, iy = Math.round(y) + 4;
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawLine(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      setPx(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, c);
    }
  }

  function drawBead(cx, cy, cMain, cHi) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) {
          setPx(cx + dx, cy + dy, (dx < 0 && dy < 0) ? cHi : (dx > 0 && dy > 0 ? 1 : cMain));
        }
      }
    }
  }

  function drawFeather(topX, topY, angle, len, wid) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.5) {
      const u = i / len;
      const env = Math.sin(Math.pow(u, 0.72) * Math.PI);
      const hw = wid * env;
      // Subtle notched feather barbs
      const notch = (Math.abs((i % 4.5) - 2.2) < 0.55 && u > 0.25 && u < 0.85) ? 0.72 : 1.0;
      for (let s = -hw * notch; s <= hw * notch; s += 0.5) {
        const px = topX + ca * i + nx * s;
        const py = topY + sa * i + ny * s;
        let c = 9;
        if (u > 0.76) c = (s < 0) ? 11 : 10;
        else if (s < -hw * 0.25) c = 10;
        else if (s > hw * 0.35 || u < 0.14) c = 8;
        setPx(px, py, c);
      }
      // Central quill rachis
      setPx(topX + ca * i, topY + sa * i, 7);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const cx = 35.5, cy = 23.5, R = 14.2;

    // Top small hanging cord loop
    for (let a = 0; a <= TAU; a += 0.15) {
      setPx(cx + Math.cos(a) * 2.5, 6.2 + Math.sin(a) * 2.8, 3);
    }

    // 1. Inside woven white geometric web (drawn first, crisp contrast with slate backing)
    const spokes = 8;
    const rings = [0.36, 0.68, 0.94];
    for (let r = 0; r < rings.length; r++) {
      const rad = R * rings[r];
      const off = r * (TAU / (spokes * 2));
      for (let i = 0; i < spokes; i++) {
        const a0 = (i / spokes) * TAU + off;
        const a1 = ((i + 1) / spokes) * TAU + off;
        drawLine(cx + Math.cos(a0) * rad, cy + Math.sin(a0) * rad, cx + Math.cos(a1) * rad, cy + Math.sin(a1) * rad, r === 1 ? 7 : 6);
        if (r > 0) {
          const prevRad = R * rings[r - 1];
          const ap = a0 - TAU / (spokes * 2);
          drawLine(cx + Math.cos(ap) * prevRad, cy + Math.sin(ap) * prevRad, cx + Math.cos(a0) * rad, cy + Math.sin(a0) * rad, 5);
        }
      }
    }
    // Center web bead
    drawBead(cx, cy, 9, 11);

    // 2. Chunky wooden circular frame wrapped with twine bands
    for (let y = 7; y <= 40; y++) {
      for (let x = 19; x <= 52; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d >= R - 2.3 && d <= R + 2.3) {
          const ang = Math.atan2(y - cy, x - cx);
          let c = 3;
          if (d < R - 0.8) c = (x + y < cx + cy) ? 4 : 2;
          else if (d > R + 1.0 && x + y > cx + cy) c = 2;
          else if (y < cy - 5 && x < cx + 5) c = 4;
          // Periodic wrapped cord accent dots
          if (Math.abs((ang * 6) % 1.5) < 0.22) c = 6;
          setPx(x, y, c);
        }
      }
    }

    // 3. Three hanging cords with beads & blue feathers (staggered gentle sway!)
    const configs = [
      { ax: cx - 9.5, ay: cy + 12.2, cord: 6.5, flen: 13.5, fwid: 3.8, phase: 0.0 },
      { ax: cx,       ay: cy + 15.0, cord: 7.5, flen: 15.5, fwid: 4.4, phase: -0.95 },
      { ax: cx + 9.5, ay: cy + 12.2, cord: 6.5, flen: 13.5, fwid: 3.8, phase: -1.9 },
    ];
    for (const cfg of configs) {
      const sway = Math.sin(ph + cfg.phase) * 0.16;
      const tipX = cfg.ax + Math.sin(sway) * cfg.cord;
      const tipY = cfg.ay + Math.cos(sway) * cfg.cord;
      drawLine(cfg.ax, cfg.ay, tipX, tipY, 5);
      // Two decorative beads along each cord
      drawBead(cfg.ax + (tipX - cfg.ax) * 0.35, cfg.ay + (tipY - cfg.ay) * 0.35, 12, 4);
      drawBead(tipX, tipY, 9, 11);
      // Swaying blue feather below bead
      drawFeather(tipX, tipY + 1.5, Math.PI / 2 - sway * 1.65, cfg.flen, cfg.fwid);
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dreamcatcher_16bit;
},
function(){
const hangingmobile_16bit = (() => {
  // 星と月のモビール　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 24, 42],     // 1: dark plum-indigo outline
    [102, 54, 22],    // 2: wood dark shadow
    [168, 98, 42],    // 3: wood mid
    [224, 152, 74],   // 4: wood highlight
    [168, 102, 12],   // 5: gold/yellow deep shadow
    [234, 174, 24],   // 6: gold mid
    [255, 222, 66],   // 7: bright yellow
    [255, 248, 156],  // 8: pale yellow highlight
    [255, 255, 255],  // 9: pure white sparkle
    [136, 154, 184],  // 10: hanging string slate
    [214, 228, 246],  // 11: hanging string bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawLine(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      setPx(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, c);
    }
  }

  function drawStar(cx, cy, rOut, rIn, sxScale, twinkle) {
    for (let dy = -Math.ceil(rOut) - 1; dy <= Math.ceil(rOut) + 1; dy++) {
      for (let dx = -Math.ceil(rOut) - 1; dx <= Math.ceil(rOut) + 1; dx++) {
        const px = dx / Math.max(0.28, sxScale);
        const py = dy;
        const a = Math.atan2(py, px) + Math.PI / 2;
        const seg = TAU / 5;
        let t = ((a % seg) + seg) % seg;
        if (t > seg / 2) t = seg - t;
        const p1x = rOut, p1y = 0;
        const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
        const d = Math.hypot(px, py);
        if ((Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x) < 0) {
          let c = 7;
          if (twinkle) c = 9;
          else if (py > rOut * 0.2 || px > rOut * 0.28) c = 5;
          else if (px < -rOut * 0.12 && py < rOut * 0.05) c = 8;
          else if (py > 0) c = 6;
          setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function drawMoon(cx, cy, R, sxScale, glow) {
    for (let dy = -Math.ceil(R) - 1; dy <= Math.ceil(R) + 1; dy++) {
      for (let dx = -Math.ceil(R) - 1; dx <= Math.ceil(R) + 1; dx++) {
        const px = dx / Math.max(0.35, sxScale);
        const py = dy;
        const dOuter = Math.hypot(px, py);
        const dInner = Math.hypot(px - R * 0.44, py - R * -0.10);
        if (dOuter <= R && dInner >= R * 0.78) {
          let c = 7;
          if (glow && px < -R * 0.2) c = 9;
          else if (py > R * 0.42 || dOuter > R - 1.1) c = 5;
          else if (dInner < R * 0.90) c = 6;
          else if (px < -R * 0.25 && py < 2) c = 8;
          setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Top suspension loop & main cord
    const pivotX = 35.5, pivotY = 17.0;
    for (let a = 0; a <= TAU; a += 0.2) {
      setPx(pivotX + Math.cos(a) * 2.2, 6.2 + Math.sin(a) * 2.2, 4);
    }
    drawLine(pivotX, 8.2, pivotX, pivotY, 10);

    // Tilting slender wooden crossbar
    const tilt = Math.sin(ph) * 0.14;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const barHalf = 25.0;
    for (let s = -barHalf; s <= barHalf; s += 0.5) {
      const bx = pivotX + s * ca;
      const by = pivotY + s * sa;
      setPx(bx, by - 1, 4);
      setPx(bx, by, 3);
      setPx(bx, by + 1, 2);
    }
    // Rounded wood end caps
    for (const side of [-1, 1]) {
      const ex = pivotX + side * barHalf * ca;
      const ey = pivotY + side * barHalf * sa;
      setPx(ex, ey - 1.5, 4);
      setPx(ex, ey + 1.5, 2);
    }
    // Center brass/wood hanger collar
    setPx(pivotX, pivotY - 2, 7);
    setPx(pivotX, pivotY - 1, 6);
    setPx(pivotX, pivotY + 1, 5);

    // Attachment points: left moon, inner-left star, inner-right star, right star (1 moon + 3 small stars!)
    const pos = [
      { s: -21.0, cord: 21.0, kind: "moon", phase: 0.0 },
      { s: -6.0,  cord: 33.0, kind: "star", r: 6.2, phase: 1.4 },
      { s: 9.0,   cord: 18.0, kind: "star", r: 5.8, phase: 2.7 },
      { s: 22.0,  cord: 29.0, kind: "star", r: 6.8, phase: 4.1 },
    ];

    for (const p of pos) {
      const ax = pivotX + p.s * ca;
      const ay = pivotY + p.s * sa + 1.5;
      const swayX = Math.sin(ph - p.phase * 0.4) * 1.4;
      const bx = ax + swayX;
      const by = ay + p.cord;
      drawLine(ax, ay, bx, by, 10);

      const spinScale = 0.55 + 0.45 * Math.abs(Math.cos(ph + p.phase));
      const twinkle = Math.sin(ph * 2 + p.phase) > 0.72;
      if (p.kind === "moon") {
        drawMoon(bx, by + 7.0, 9.8, spinScale, twinkle);
      } else {
        drawStar(bx, by + p.r * 0.45, p.r, p.r * 0.44, spinScale, twinkle);
      }

      if (twinkle) {
        const sx = Math.round(bx + (p.kind === "moon" ? 8 : 5));
        const sy = Math.round(by - 2);
        setPx(sx, sy, 9);
        setPx(sx - 1, sy, 8); setPx(sx + 1, sy, 8);
        setPx(sx, sy - 1, 8); setPx(sx, sy + 1, 8);
      }
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hangingmobile_16bit;
},
function(){
const incenseholder_16bit = (() => {
  // お香立て　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 30, 38],     // 1: dark cool charcoal outline
    [34, 78, 76],     // 2: celadon deep jade shadow
    [72, 146, 134],   // 3: celadon mid glazed green-blue
    [136, 204, 188],  // 4: celadon pale highlight
    [212, 242, 232],  // 5: celadon glossy rim
    [88, 52, 32],     // 6: incense stick dark brown
    [146, 92, 54],    // 7: incense stick mid
    [186, 42, 28],    // 8: ember deep red
    [255, 108, 34],   // 9: ember bright orange
    [255, 212, 86],   // 10: ember core yellow
    [176, 194, 214],  // 11: ash / smoke cool blue-gray shadow
    [232, 240, 250],  // 12: smoke pale silver-white
    [255, 255, 255],  // 13: pure white smoke crest
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // 1. Elongated curved celadon boat-shaped tray
    const yBase = 53.0;
    for (let x = 8; x <= 59; x++) {
      const u = (x - 8) / 51; // 0 left tip -> 1 right raised tip
      const lift = Math.pow((u - 0.45) * 1.9, 2) * 3.8;
      const trayTop = yBase - 4.0 - lift;
      const trayBot = yBase + 3.2 - lift * 0.65;
      const thickness = trayBot - trayTop;
      if (u < 0.04 || u > 0.96) {
        setPx(x, trayTop + 1, 5);
        setPx(x, trayTop + 2, 3);
        continue;
      }
      for (let y = Math.floor(trayTop); y <= Math.ceil(trayBot); y++) {
        const v = (y - trayTop) / Math.max(1, thickness);
        let c = 3;
        if (v < 0.24) c = (u < 0.65) ? 5 : 4;
        else if (v < 0.48) c = (u > 0.12 && u < 0.78) ? 4 : 3;
        else if (v > 0.78) c = 2;
        // Inner carved groove along top surface of dish
        if (v > 0.22 && v < 0.44 && u > 0.15 && u < 0.74) c = 2;
        setPx(x, y, c);
      }
      // Subtle glossy ceramic specular line
      if (u > 0.12 && u < 0.42) setPx(x, trayTop + 1, 13);
    }
    // Small ceramic foot rim under center
    for (let x = 18; x <= 48; x++) setPx(x, yBase + 3.5, 2);
    // Tiny mound of pale incense ash resting inside dish
    for (let x = 22; x <= 32; x++) {
      const h = (1 - Math.abs(x - 27) / 6) * 2.2;
      for (let j = 0; j < h; j++) setPx(x, 49.5 - j, j > 0.8 ? 12 : 11);
    }

    // 2. Round raised celadon holder boss at right end of tray
    const bx = 50.5, by = 45.5;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4.2; dx <= 4.2; dx += 0.5) {
        if ((dx * dx) / 18 + (dy * dy) / 10 <= 1.0) {
          setPx(bx + dx, by + dy, dy < -1 ? 5 : (dy > 1 ? 2 : 3));
        }
      }
    }

    // 3. Short incense stick planted diagonally upward-left
    const sx0 = 49.0, sy0 = 45.0;
    const sx1 = 23.0, sy1 = 33.5;
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = sx0 + (sx1 - sx0) * u;
      const py = sy0 + (sy1 - sy0) * u;
      setPx(px, py - 0.6, u > 0.85 ? 11 : 7);
      setPx(px, py + 0.6, u > 0.85 ? 11 : 6);
    }
    // Subtle dark collar where stick inserts into holder
    setPx(sx0, sy0, 1);

    // 4. Breathing glowing red/orange ember tip
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= (pulse > 0.55 ? 2.1 : 1.7)) {
          let c = 8;
          if (d < 0.9) c = pulse > 0.4 ? 10 : 9;
          else if (d < 1.5) c = 9;
          setPx(sx1 + dx, sy1 + dy, c);
        }
      }
    }

    // 5. Graceful curling white incense smoke wisps rising upward & fading out cleanly
    for (let i = 0; i < 34; i++) {
      const u = i / 33; // 0 = ember, 1 = top dissipate
      const wy = sy1 - 2.0 - u * 24.5;
      const curl = Math.sin(u * 6.8 - ph * 2.0) * (1.2 + u * 6.5) + u * 5.0;
      const wx = sx1 + curl;
      // Gently break into discrete wispy puffs near the top
      if (u > 0.72 && Math.sin(i * 1.9 + ph * 2) > 0.25) continue;
      const rad = u < 0.25 ? 1.1 : (u < 0.72 ? 1.9 + Math.sin(u * 8) * 0.45 : 1.2);
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          if (dx * dx + dy * dy <= rad * rad) {
            setPx(wx + dx, wy + dy, (dx + dy > 0.6) ? 11 : (u < 0.5 ? 13 : 12));
          }
        }
      }
    }

    // 4-connected dark outline (keeps smoke crisp and readable on light bg!)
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return incenseholder_16bit;
},
function(){
const suncatcher_16bit = (() => {
  // サンキャッチャー　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 26, 48],     // 1: dark indigo-slate outline
    [76, 94, 128],    // 2: silver chain dark
    [154, 176, 206],  // 3: silver chain mid
    [224, 236, 250],  // 4: silver highlight
    [102, 146, 202],  // 5: crystal deep ice shadow
    [158, 214, 250],  // 6: crystal mid cyan
    [216, 244, 255],  // 7: crystal bright ice
    [255, 255, 255],  // 8: pure white sparkle / facet
    [255, 134, 194],  // 9: prism rainbow pink
    [255, 224, 88],   // 10: prism rainbow gold
    [98, 238, 206],   // 11: prism rainbow mint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x) + 2, iy = Math.round(y) + 2;
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawLine(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      setPx(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, c);
    }
  }

  function drawFacetBead(cx, cy, R, tint) {
    for (let dy = -Math.ceil(R); dy <= Math.ceil(R); dy++) {
      for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        if (Math.hypot(dx, dy) <= R) {
          let c = 6;
          if (dx < -0.5 && dy < -0.5) c = 8;
          else if (dx + dy > 1.8) c = 5;
          else if (tint && dx > 0 && dy < 1) c = tint;
          else if (dx < 0.8 && dy < 0.8) c = 7;
          setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const pivotX = 33.5, pivotY = 6.5;
    const swing = Math.sin(ph) * 0.13;
    const sx = Math.sin(swing), sy = Math.cos(swing);

    // Top small silver jump ring
    for (let a = 0; a <= TAU; a += 0.25) {
      setPx(pivotX + Math.cos(a) * 2.2, pivotY + Math.sin(a) * 2.2, Math.sin(a) < 0 ? 4 : 3);
    }

    // Fine silver chain links descending smoothly along pendulum line
    const linkEnd = 29.0;
    for (let i = 2.5; i <= linkEnd; i += 2.2) {
      const lx = pivotX + sx * i;
      const ly = pivotY + sy * i;
      setPx(lx - 0.8, ly, 3);
      setPx(lx + 0.8, ly, 2);
      if (Math.floor(i) % 4 === 0) setPx(lx, ly - 0.5, 4);
    }

    // Small round crystal bead #1 (upper)
    drawFacetBead(pivotX + sx * 14.5, pivotY + sy * 14.5, 3.6, 10);
    // Small round crystal bead #2 (mid-lower)
    drawFacetBead(pivotX + sx * 23.0, pivotY + sy * 23.0, 4.4, 9);

    // Silver bail cap on top of faceted teardrop
    const capX = pivotX + sx * 29.5;
    const capY = pivotY + sy * 29.5;
    for (let dx = -2; dx <= 2; dx++) {
      setPx(capX + dx, capY, dx < 0 ? 4 : 2);
      setPx(capX + dx, capY + 1, dx < 0 ? 3 : 2);
    }

    // Large faceted multi-plane clear crystal teardrop prism
    const dropCx = pivotX + sx * 42.5;
    const dropCy = pivotY + sy * 42.5;
    const tilt = Math.sin(ph) * 0.14;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const glintShift = Math.sin(ph * 2.0);

    for (let j = -13; j <= 13; j++) {
      const u = (j + 13) / 26; // 0 = pointed top -> 1 = wide rounded bottom
      // Teardrop profile: sharp point at top, lush diamond belly, rounded bottom
      const hw = u < 0.62 ? (u / 0.62) * 10.6 : Math.cos(((u - 0.62) / 0.38) * Math.PI * 0.48) * 10.6;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const px = dropCx + i * ca - j * sa;
        const py = dropCy + i * sa + j * ca;
        const ni = i / Math.max(1, hw);
        let c = 6;
        // Bold crystalline diagonal facets
        if (Math.abs(ni) > 0.78 || u > 0.90) {
          c = (ni > 0.2 || u > 0.85) ? 5 : 7;
        } else if (j > -7 && j < 6 && Math.abs(ni) < 0.45) {
          c = (ni < 0 && j < 0) ? 8 : 7;
          // Rainbow dispersion glints shifting subtly inside crystal facets
          if (glintShift > 0.2 && ni > 0.05 && j > -2 && j < 3) c = 9;
          else if (glintShift < -0.2 && ni < -0.05 && j > 1 && j < 5) c = 11;
        } else if (ni < -0.2) {
          c = (u < 0.55) ? 8 : 10;
        } else if (ni > 0.25) {
          c = (u < 0.68) ? 5 : 11;
        }
        // Facet crisp diamond ridge highlight line
        if (Math.abs(j - 2) < 1 && Math.abs(ni) < 0.72) c = 8;
        if (Math.abs(i + 0.5) < 0.6 && j > -10 && j < 10 && j !== 2) c = 5;
        setPx(px, py, c);
      }
    }

    // Two rainbow light motes popping cleanly outward from the crystal and vanishing!
    const motes = [
      { start: 0,  dirX: -1, dirY: -0.35, color: 9,  sub: 10 },
      { start: 24, dirX:  1, dirY: -0.25, color: 11, sub: 8  },
    ];
    for (const m of motes) {
      const local = (t - m.start + N) % N;
      if (local < 22) {
        const u = local / 22;
        const dist = 11.5 + u * 11.0;
        const mx = Math.round(dropCx + m.dirX * dist);
        const my = Math.round(dropCy + m.dirY * dist - Math.sin(u * Math.PI) * 3.5);
        setPx(mx, my, 8);
        if (u > 0.12 && u < 0.78) {
          setPx(mx - 1, my, m.color);
          setPx(mx + 1, my, m.color);
          setPx(mx, my - 1, m.sub);
          setPx(mx, my + 1, m.sub);
        }
      }
    }

    // Secondary crisp sparkle glints on the side of the crystal
    if (Math.sin(ph) > 0.45) {
      setPx(dropCx - 10, dropCy + 1, 8);
      setPx(dropCx - 11, dropCy + 1, 7); setPx(dropCx - 9, dropCy + 1, 7);
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return suncatcher_16bit;
}
]);
