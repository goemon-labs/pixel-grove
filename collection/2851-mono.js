window.pixelBatch("2851-mono",[
function(){
const canbadge_mono = (() => {
  // 缶バッジ　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function starSdf(px, py, rOut, rIn) {
    // Signed-like radial distance for a crisp upright 5-point star (< 0 inside)
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    const vx = Math.cos(t) * d, vy = Math.sin(t) * d;
    const ex = p2x - p1x, ey = p2y - p1y;
    const elen = Math.hypot(ex, ey);
    return ((vx - p1x) * ey - (vy - p1y) * ex) / elen;
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawTwinkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 2); plot(cx + i, cy + 1, 2);
      plot(cx - 1, cy + i, 2); plot(cx + 1, cy + i, 2);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 3) plot(cx + i, cy + j, 2);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, 1); plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const bounce = Math.sin(ph + 0.55) * 5.2;
    const squash = 1 + Math.sin(ph * 2 + 0.4) * 0.032;
    const cx = 77.0;
    const cy = 77.0 - bounce;
    const rx = 54.0 * squash;
    const ry = 53.0 / squash;

    // Sweeping diagonal gloss band (starts visible on frame 0!)
    const glossPos = -84 + ((t + 20) % N) / N * 180;

    // Bottom-right crimped metal back rim
    const rbx = cx + 3.6, rby = cy + 6.0;
    const yMin = Math.max(4, Math.floor(cy - ry - 4));
    const yMax = Math.min(size - 5, Math.ceil(rby + ry + 4));
    const xMin = Math.max(4, Math.floor(cx - rx - 4));
    const xMax = Math.min(size - 5, Math.ceil(rbx + rx + 4));

    for (let y = yMin; y <= yMax; y++) {
      const row = y * size;
      for (let x = xMin; x <= xMax; x++) {
        const bnx = (x - rbx) / rx;
        const bny = (y - rby) / ry;
        const bd2 = bnx * bnx + bny * bny;
        if (bd2 <= 1.0) {
          const ang = Math.atan2(bny, bnx);
          let d = 10.5;
          if (ang > 1.85 || ang < -1.05) d = 5.5;
          if (bny < 0.0 && bnx < 0.25) d = 1.5;
          // Fine vertical crimping lines on metal back edge
          if ((Math.round((ang + Math.PI) * 14) & 1) === 0 && bd2 > 0.85) d += 2.6;
          buf[row + x] = bayer[y & 3][x & 3] < d ? 2 : 1;
        }
      }
    }

    // Main curved enameled dome
    for (let y = yMin; y <= yMax; y++) {
      const row = y * size;
      for (let x = xMin; x <= xMax; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;

        const r = Math.sqrt(d2);
        const lz = Math.sqrt(Math.max(0, 1 - d2));
        const light = -nx * 0.56 - ny * 0.62 + lz * 0.72;

        // Crisp sky-blue engraving mid-tone so bright yellow star & gloss pop!
        let dens = 7.4 - light * 4.4;
        if (r > 0.89 && nx + ny > 0.15) dens = 12.6;
        else if (r > 0.92 && light > 0.35) dens = 0.0;
        // Subtle inner crimped bevel ring
        if (r > 0.83 && r <= 0.855) dens = 12.2;
        else if (r > 0.855 && r <= 0.885) dens = nx + ny < 0.1 ? 0.5 : 8.5;
        // Subtle concentric engraving shimmer arc
        if (r > 0.66 && r < 0.72 && light > 0.35 && ((x + y) & 3) === 0) dens -= 1.6;

        // Outer rim ink line of dome front separating from metal back rim
        if (r > 0.962) {
          buf[row + x] = 2;
          continue;
        }

        let isBlack = bayer[y & 3][x & 3] < dens;

        // Bold yellow 5-point star centered on the badge face
        const sx = (x - cx) / squash;
        const sy = (y - (cy + 1.0)) * squash;
        const sd = starSdf(sx, sy, 36.0, 15.2);
        if (sd < 2.6) {
          if (sd >= 0.0) {
            isBlack = true; // crisp 2.6px engraved ink contour around star
          } else {
            // Embossed bright pale yellow star face with engraved lower bevel
            const sLight = -sx * 0.020 - sy * 0.024;
            let sDens = 1.4 - sLight * 1.4;
            if (sd > -6.5 && sy > 3 && sx > -6) sDens = 7.6; // amber lower facet
            else if (sd > -4.0 && sy < 0 && sx < 2) sDens = 0.0; // crisp top bevel
            // Subtle inner center facet creases toward tips
            const ang = Math.atan2(sy, sx) + Math.PI / 2;
            const seg = TAU / 5;
            const tAng = ((ang % seg) + seg) % seg;
            if (Math.hypot(sx, sy) < 22 && (tAng < 0.06 || tAng > seg - 0.06 || Math.abs(tAng - seg / 2) < 0.05)) {
              if (sy > 2 || sx > 4) sDens += 2.2;
            }
            isBlack = bayer[y & 3][x & 3] < sDens;
          }
        }

        // Curved diagonal pure-white gloss band sweeping across dome
        const diag = (x - cx) * 0.78 + (y - cy) * 0.62;
        const bend = (nx * nx - ny * ny) * 6.0;
        const band = diag + bend - glossPos;
        if (r < 0.89) {
          if (Math.abs(band) < 5.0) isBlack = false;
          else if (Math.abs(band - 14.0) < 2.4) isBlack = false;
          else if (Math.abs(band - 5.8) < 1.1 && sd < 0) isBlack = true; // subtle ink edge over bright star
        }

        // Permanent crisp upper-left curved specular bean
        const specD = Math.hypot((nx + 0.45) * 1.15, (ny + 0.48) * 1.75);
        if (specD < 0.145 && sd >= 2.6) isBlack = false;

        // Rim highlight arc top-left
        if (r > 0.84 && r < 0.905 && nx < -0.52 && ny < -0.26) isBlack = false;

        buf[row + x] = isBlack ? 2 : 1;
      }
    }

    // Crisp sparkle star at upper-right rim
    const spark = Math.pow(Math.max(0, Math.sin(ph + 0.95)), 3);
    if (spark > 0.25) {
      drawTwinkle(126, Math.round(31 - bounce), spark > 0.65 ? 9 : 6);
    }

    // Crisp 2.5px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) {
          data[idx] = v === 2 ? BLACK : WHITE;
        } else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2] ||
          buf[idx - size - 1] || buf[idx - size + 1] || buf[idx + size - 1] || buf[idx + size + 1]
        ) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return canbadge_mono;
},
function(){
const acrylicstand_mono = (() => {
  // アクリルスタンド　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function sdStar(px, py, rOut, rIn) {
    if (Math.abs(px) > rOut + 14 || Math.abs(py) > rOut + 14) return 30;
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    const vx = Math.cos(t) * d, vy = Math.sin(t) * d;
    const ex = p2x - p1x, ey = p2y - p1y;
    return ((vx - p1x) * ey - (vy - p1y) * ex) / Math.hypot(ex, ey);
  }

  function sdNote(lx, ly) {
    if (lx < 64 || lx > 134 || ly < 32 || ly > 118) return 30;
    const hx = (lx - 90.0) * 0.88 + (ly - 92.0) * 0.46;
    const hy = -(lx - 90.0) * 0.46 + (ly - 92.0) * 0.88;
    const dHead = (Math.hypot(hx / 13.5, hy / 10.0) - 1) * 10.0;
    const dStem = sdRoundBox(lx, ly, 98.5, 69.0, 4.2, 22.0, 1.4);
    const fy = ly - 47.0;
    let dFlag = 30;
    if (fy >= -2 && fy <= 34) {
      const cxFlag = 105.0 + Math.sin(Math.max(0, fy) * 0.095) * 10.2 - Math.max(0, fy) * 0.14;
      const hwFlag = 6.2 * Math.sin(Math.min(1, Math.max(0, fy / 32)) * Math.PI * 0.82 + 0.18);
      dFlag = Math.abs(lx - cxFlag) - hwFlag;
      if (fy < 0) dFlag = Math.max(dFlag, -fy);
      if (fy > 32) dFlag = Math.max(dFlag, fy - 32);
    }
    return Math.min(dHead, dStem, dFlag);
  }

  // Bake stationary acrylic oval pedestal base
  const base = new Uint8Array(size * size);
  const bcx = 78.0, bcy = 122.0, brx = 46.0, bry = 14.5;
  for (let y = 104; y < 146; y++) {
    const row = y * size;
    for (let x = 28; x < 128; x++) {
      const dBot = (Math.hypot((x - bcx) / brx, (y - (bcy + 7.0)) / bry) - 1) * bry;
      const dTop = (Math.hypot((x - bcx) / brx, (y - bcy) / bry) - 1) * bry;
      if (dBot <= 0 && dTop > 0) {
        const nx = (x - bcx) / brx;
        const dens = nx < -0.4 ? 2.0 : (nx > 0.35 ? 8.8 : 5.0);
        base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
      if (dTop <= 0) {
        if (dTop > -2.0) { base[row + x] = 2; continue; }
        const nx = (x - bcx) / brx, ny = (y - bcy) / bry;
        const r = Math.hypot(nx, ny);
        let dens = r > 0.80 ? (ny < 0 ? 0.0 : 3.8) : 1.2;
        if (nx + ny > 0.35) dens += 2.0;
        if (Math.abs((x - bcx) + (y - bcy) * 2.4 - 10) < 4.0) dens = 0.0;
        base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }
  for (let y = 116; y <= 123; y++) {
    for (let x = 53; x <= 103; x++) {
      if (y === 116 || y === 123) base[y * size + x] = 2;
      else base[y * size + x] = bayer[y & 3][x & 3] < 10.5 ? 2 : 1;
    }
  }

  // Precompute local upright SDF map once for ultra-fast frames!
  const mapW = 124, mapH = 112, mapX0 = 16, mapY0 = 14;
  const localMotif = new Int8Array(mapW * mapH); // distance bucket / kind
  const localStarD = new Float32Array(mapW * mapH);
  const localNoteD = new Float32Array(mapW * mapH);
  const localPlate = new Uint8Array(mapW * mapH); // 0=out, 1=back, 2=rim, 3=front
  for (let j = 0; j < mapH; j++) {
    const ly = mapY0 + j;
    for (let i = 0; i < mapW; i++) {
      const lx = mapX0 + i;
      const idx = j * mapW + i;
      const dS = sdStar(lx - 59.0, ly - 58.0, 28.0, 11.8);
      const dN = sdNote(lx, ly);
      const dT = sdRoundBox(lx, ly, 78.0, 106.0, 18.5, 10.0, 2.5);
      localStarD[idx] = dS;
      localNoteD[idx] = dN;
      const dPlate = Math.min(dS, dN, dT) - 7.8;
      if (dPlate <= 0) {
        localPlate[idx] = dPlate > -2.1 ? 2 : (dPlate > -4.2 ? 3 : 4);
      } else {
        localPlate[idx] = 0;
      }
      localMotif[idx] = dS < 2.2 ? (dS >= 0 ? 1 : 2) : (dN < 2.2 ? (dN >= 0 ? 3 : 4) : 0);
    }
  }
  // Mark 3D side thickness cleanly in local space
  for (let j = 3; j < mapH; j++) {
    for (let i = 4; i < mapW; i++) {
      const idx = j * mapW + i;
      if (localPlate[idx] === 0 && localPlate[(j - 2) * mapW + (i - 3)] >= 2) {
        localPlate[idx] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph + 0.6) * 0.082;
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const pivotX = 78.0, pivotY = 117.0;
    const sheenPos = -72 + ((t + 16) % N) / N * 160;

    buf.set(base);

    for (let y = 14; y <= 122; y++) {
      const dy = y - pivotY;
      const row = y * size;
      for (let x = 16; x <= 140; x++) {
        const dx = x - pivotX;
        const lx = Math.round(pivotX + dx * ca + dy * sa) - mapX0;
        const ly = Math.round(pivotY - dx * sa + dy * ca) - mapY0;
        if (lx < 0 || lx >= mapW || ly < 0 || ly >= mapH) continue;
        const lidx = ly * mapW + lx;
        const p = localPlate[lidx];
        if (!p) continue;

        if (p === 1) {
          buf[row + x] = bayer[y & 3][x & 3] < 8.4 ? 2 : 1;
          continue;
        }
        let isBlack = false;
        if (p === 2) {
          isBlack = true;
        } else {
          const ax = lx + mapX0, ay = ly + mapY0;
          const m = localMotif[lidx];
          if (m === 0) {
            let dens = p === 3 ? ((ax < 78 && ay < 62) ? 0.0 : 3.4) : 0.8;
            if (p === 4 && ((ax + ay) % 18) === 0) dens = 2.0;
            isBlack = bayer[y & 3][x & 3] < dens;
          } else if (m === 1 || m === 3) {
            isBlack = true;
          } else if (m === 2) {
            // Yellow 5-point star (airy snowy tone + engraved bottom facet)
            const sx = ax - 59.0, sy = ay - 58.0;
            let sd = 1.0;
            if (sy > 6 || sx > 9) sd = 5.2;
            else if (sx + sy < -9) sd = 0.0;
            else sd = 2.2;
            isBlack = bayer[y & 3][x & 3] < sd;
          } else {
            // Blue eighth-note (rich mid-dark halftone)
            const dN = localNoteD[lidx];
            let nd = 10.6;
            if (ax < 98 && ay < 66 && dN < -2.6) nd = 7.4;
            if (dN > -3.0 && ax < 100 && ay < 88) nd = 2.8;
            if (ay > 90 && ax > 88) nd = 12.6;
            isBlack = bayer[y & 3][x & 3] < nd;
          }
          const diag = (x - pivotX) * 0.72 + (y - 72) * 0.68 - sheenPos;
          if (Math.abs(diag) < 4.5) isBlack = false;
          else if (Math.abs(diag - 10.5) < 1.6 && m === 0) isBlack = false;
        }
        buf[row + x] = isBlack ? 2 : 1;
      }
    }

    // Front lip of base slot
    for (let x = 53; x <= 103; x++) {
      buf[120 * size + x] = 2;
      buf[121 * size + x] = 2;
      buf[122 * size + x] = 1;
      buf[123 * size + x] = 2;
    }

    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return acrylicstand_mono;
},
function(){
const instantphotoframe_mono = (() => {
  // ミニ写真立て　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 2); plot(cx + i, cy + 1, 2);
      plot(cx - 1, cy + i, 2); plot(cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, 1); plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const xL = 31, xR = 117, yT = 17, yB = 134;
    const sheenPos = -86 + ((t + 16) % N) / N * 190;
    const edgeGlow = Math.pow(Math.max(0, Math.sin(ph + 0.6)), 2);

    // Back standing acrylic support bar (bottom-right)
    for (let y = 114; y <= 137; y++) {
      for (let x = xR; x <= xR + 12; x++) {
        if (y >= 126 || (x - xR) <= (y - 112)) {
          buf[y * size + x] = bayer[y & 3][x & 3] < (y >= 131 ? 10.0 : 5.5) ? 2 : 1;
        }
      }
    }

    // Thick 3D right acrylic side slab
    for (let y = yT + 4; y <= yB + 4; y++) {
      for (let x = xR + 1; x <= xR + 9; x++) {
        let dens = x >= xR + 8 ? 10.2 : 5.0;
        if (y < yT + 30 && x < xR + 7) dens = 1.6;
        if (edgeGlow > 0.5 && (y % 38 > 8 && y % 38 < 22)) dens = 0.0;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Bottom thick acrylic shelf edge
    for (let y = yB + 1; y <= yB + 5; y++) {
      for (let x = xL + 4; x <= xR + 9; x++) {
        buf[y * size + x] = bayer[y & 3][x & 3] < (y >= yB + 4 ? 11.2 : 6.8) ? 2 : 1;
      }
    }

    // Main front transparent acrylic frame rectangle
    const rivets = [[xL + 5, yT + 5], [xR - 5, yT + 5], [xL + 5, yB - 5], [xR - 5, yB - 5]];
    const cx0 = xL + 9, cx1 = xR - 9, cy0 = yT + 9, cy1 = yB - 9;
    const px0 = cx0 + 7, px1 = cx1 - 7, py0 = cy0 + 7, py1 = cy1 - 26;

    for (let y = yT; y <= yB; y++) {
      const row = y * size;
      for (let x = xL; x <= xR; x++) {
        // Rounded corners
        const dxC = Math.max(0, (xL + 4) - x, x - (xR - 4));
        const dyC = Math.max(0, (yT + 4) - y, y - (yB - 4));
        if (dxC * dxC + dyC * dyC > 16.5) continue;

        let isBlack = false;
        // Thin beveled clear frame rim
        if (x < cx0 || x > cx1 || y < cy0 || y > cy1) {
          let dens = 2.6;
          if (x === xL + 1 || y === yT + 1) dens = 0.0;
          else if (x >= xR - 3 || y >= yB - 3) dens = 6.2;
          else if (edgeGlow > 0.4 && (x <= xL + 4 || y <= yT + 4)) dens = 0.0;
          // Crisp frame ridge line
          if (x === xR || y === yB) dens = 16;
          isBlack = bayer[y & 3][x & 3] < dens;
        } else if (x === cx0 || x === cx1 || y === cy0 || y === cy1 || x === cx0 + 1 || x === cx1 - 1 || y === cy0 + 1 || y === cy1 - 1) {
          isBlack = true; // card outer ink border
        } else if (x < px0 || x > px1 || y < py0 || y > py1) {
          // Instant photo card paper (wide bottom white margin!)
          let dens = 0.0;
          if (y >= cy1 - 6 || x >= cx1 - 4) dens = 3.2;
          else if (y >= py1 + 4 && x <= cx0 + 4) dens = 1.0;
          // Photo opening crisp black separator
          if ((x === px0 - 1 || x === px1 + 1 || x === px0 - 2 || x === px1 + 2) && y >= py0 - 2 && y <= py1 + 2) dens = 16;
          if ((y === py0 - 1 || y === py1 + 1 || y === py0 - 2 || y === py1 + 2) && x >= px0 - 2 && x <= px1 + 2) dens = 16;
          isBlack = bayer[y & 3][x & 3] < dens;
        } else {
          // Square miniature sky + cloud + sun + snow-capped mountains photo!
          const v = (y - py0) / (py1 - py0);
          let dens = v < 0.42 ? 6.2 : 3.0; // crisp engraved sky tone gradient

          // Small bright sun top-right
          const sd = Math.hypot(x - (px1 - 12), y - (py0 + 13));
          if (sd <= 6.2) dens = sd < 4.5 ? 0.0 : 12.0;

          // Puffy white cloud top-left
          const inCloud =
            Math.hypot(x - (px0 + 13), y - (py0 + 15)) < 6.2 ||
            Math.hypot(x - (px0 + 20), y - (py0 + 13)) < 7.0 ||
            Math.hypot(x - (px0 + 27), y - (py0 + 16)) < 5.2;
          if (inCloud && y <= py0 + 19) dens = y >= py0 + 17 ? 4.2 : 0.0;

          // Back left mountain peak
          const m1x = px0 + 18, m1y = py0 + 27;
          const m1h = y - m1y;
          if (m1h >= 0 && Math.abs(x - m1x) <= m1h * 0.92) {
            if (m1h < 10.5) dens = x < m1x ? 0.0 : 2.8;
            else dens = x < m1x ? 7.6 : 11.4;
          }

          // Front taller right mountain peak
          const m2x = px0 + 38, m2y = py0 + 21;
          const m2h = y - m2y;
          if (m2h >= 0 && Math.abs(x - m2x) <= m2h * 0.85) {
            if (m2h < 13.0) dens = x < m2x ? 0.0 : 3.4;
            else dens = x < m2x ? 5.8 : (x < m2x + 7 ? 9.2 : 12.6);
            if (Math.abs(Math.abs(x - m2x) - m2h * 0.85) < 1.2) dens = 16;
          }

          // Foreground meadow strip with subtle cross-hatch
          if (v > 0.83) dens = ((x + y) & 3) === 0 ? 14.0 : 9.8;

          isBlack = bayer[y & 3][x & 3] < dens;
        }

        // Tiny metallic corner rivets on clear acrylic frame
        for (const [rx, ry] of rivets) {
          const rd = Math.hypot(x - rx, y - ry);
          if (rd < 2.2) isBlack = true;
          else if (rd < 3.6) isBlack = (x < rx && y < ry) ? false : true;
        }

        // Diagonal glossy white sheen sweeping across photo glass
        const diag = (x - 74) * 0.78 + (y - 76) * 0.62 - sheenPos;
        if (Math.abs(diag) < 5.6) isBlack = false;
        else if (Math.abs(diag - 12.5) < 2.2 && y > py0 && y < py1 && x > px0 && x < px1) isBlack = false;

        buf[row + x] = isBlack ? 2 : 1;
      }
    }

    // Crisp twinkle stars on frame corners
    const glA = Math.pow(Math.max(0, Math.sin(ph - 0.5)), 3);
    if (glA > 0.25) sparkle(xL + 4, yT + 4, glA > 0.65 ? 8 : 5);
    const glB = Math.pow(Math.max(0, Math.sin(ph + 2.0)), 3);
    if (glB > 0.25) sparkle(xR + 4, yB - 12, glB > 0.65 ? 7 : 5);

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) {
          data[idx] = v === 2 ? BLACK : WHITE;
        } else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return instantphotoframe_mono;
},
function(){
const charmkeychain_mono = (() => {
  // チャームキーホルダー　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function sdStar(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    const vx = Math.cos(t) * d, vy = Math.sin(t) * d;
    const ex = p2x - p1x, ey = p2y - p1y;
    return ((vx - p1x) * ey - (vy - p1y) * ex) / Math.hypot(ex, ey);
  }

  function drawSparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 2); plot(cx + i, cy + 1, 2);
      plot(cx - 1, cy + i, 2); plot(cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, 1); plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    // 1. Gold round split keyring (top center)
    const rx = 77.0, ry = 33.5;
    for (let y = 12; y <= 55; y++) {
      const row = y * size;
      for (let x = 55; x <= 99; x++) {
        const d = Math.hypot(x - rx, y - ry);
        if (d >= 11.5 && d <= 20.2) {
          let dens = 4.2;
          if (d < 13.0 || d > 18.7) dens = 16; // crisp inner/outer rim ink
          else if (y < ry - 4 && x < rx + 5) dens = 0.0;
          else if (d > 16.5 && (x > rx || y > ry)) dens = 9.4;
          else if (x < rx) dens = 1.8;
          // Split groove
          if (d >= 15.2 && d <= 16.6 && y > ry + 4 && x < rx + 10) dens = 16;
          buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // Small gold bail loop connecting below ring
    for (let y = 49; y <= 63; y++) {
      for (let x = 70; x <= 84; x++) {
        const d = Math.hypot(x - rx, y - 56.0);
        if (d >= 2.8 && d <= 6.8) {
          const dens = (d < 3.6 || d > 6.0) ? 16 : (x < rx ? 1.5 : 8.5);
          buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // 2. Blue silky tassel (right side, phase-lagged gentle sway)
    const tasAng = Math.sin(ph - 0.6) * 0.18;
    const tPivotX = 96.0, tPivotY = 50.0;
    const tx0 = tPivotX + Math.sin(tasAng) * 18.0 + 6.0;
    const ty0 = tPivotY + Math.cos(tasAng) * 18.0;

    // Gold chain connecting ring to tassel cap
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const lx = tPivotX + (tx0 - tPivotX) * u;
      const ly = tPivotY + (ty0 - tPivotY) * u;
      for (let s = -2.2; s <= 2.2; s += 1) {
        plot(lx + s, ly, Math.abs(s) > 1.5 ? 2 : (s < 0 ? 1 : 2));
      }
    }

    const tca = Math.cos(tasAng), tsa = Math.sin(tasAng);
    // Gold ferrule cap
    for (let j = 0; j <= 13; j += 0.5) {
      const w = 5.8 + j * 0.65;
      for (let i = -w; i <= w; i += 0.5) {
        const px = tx0 + i * tca + j * tsa;
        const py = ty0 - i * tsa + j * tca;
        const xi = Math.round(px), yi = Math.round(py);
        if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) continue;
        let dens = 4.0;
        if (j < 1.5 || j > 11.5 || Math.abs(i) > w - 1.2) dens = 16;
        else if (i < -w * 0.25) dens = 0.0;
        else if (i > w * 0.35) dens = 9.5;
        else if (Math.abs(j - 6.5) < 0.8) dens = 13.0;
        buf[yi * size + xi] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
      }
    }

    // Silky flowing blue tassel strands
    for (let j = 14; j <= 62; j += 0.5) {
      const u = (j - 14) / 48;
      const w = 9.8 + u * 14.5;
      const wave = Math.sin(ph - u * 1.4 - 0.5) * u * 5.2;
      for (let i = -w; i <= w; i += 0.5) {
        const px = tx0 + (i + wave) * tca + j * tsa;
        const py = ty0 - (i + wave) * tsa + j * tca;
        const xi = Math.round(px), yi = Math.round(py);
        if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) continue;
        const groove = Math.sin(i * 0.92);
        let dens = 8.4;
        if (j < 16 || Math.abs(i) > w - 1.1 || j > 60.5) dens = 16;
        else if (groove < -0.62) dens = 14.2; // crisp strand parting lines
        else if (i < -w * 0.28 && groove > 0.15) dens = 2.5; // silky highlight lock
        else if (i > w * 0.42) dens = 11.8;
        else if (groove > 0.35) dens = 6.2;
        buf[yi * size + xi] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
      }
    }

    // 3. Clear acrylic 5-point star charm plate (left side, gently spinning)
    const spin = Math.cos(ph + 0.35) * 0.22;
    const starScaleX = 0.80 + Math.abs(Math.cos(ph + 0.35)) * 0.22;
    const swingAng = Math.sin(ph + 0.35) * 0.08;
    const scx = 53.0 + Math.sin(swingAng) * 16.0;
    const scy = 95.0;
    const sheen = -34 + ((t + 14) % N) / N * 74;

    // Gold chain link to star eyelet
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const lx = 67.5 + (scx - 67.5) * u;
      const ly = 50.0 + (scy - 22.0 - 50.0) * u;
      plot(lx - 1.5, ly, 2); plot(lx - 0.5, ly, 1); plot(lx + 0.5, ly, 2); plot(lx + 1.5, ly, 2);
    }

    const depth = (spin >= 0 ? 1 : -1) * 4.5;
    for (let dy = -35; dy <= 35; dy++) {
      for (let dx = -38; dx <= 38; dx++) {
        const px = Math.round(scx + dx), py = Math.round(scy + dy);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;

        const dBack = sdStar((dx - depth) / starScaleX, dy - 2.2, 32.5, 14.2);
        const dFront = sdStar(dx / starScaleX, dy, 32.5, 14.2);

        if (dFront > 0 && dBack <= 0) {
          buf[py * size + px] = bayer[py & 3][px & 3] < 9.5 ? 2 : 1;
          continue;
        }
        if (dFront > 0) continue;

        let isBlack = false;
        if (dFront > -2.0) {
          isBlack = true;
        } else {
          const dInner = sdStar(dx / starScaleX, dy, 24.0, 10.2);
          let dens = 1.4;
          if (dInner > 0) {
            dens = (dx + dy < 0) ? 0.0 : 4.6;
            if (Math.abs(dInner) < 1.1) dens = 8.5;
          } else {
            dens = (Math.abs(dx / starScaleX) < 10 && dy < 4) ? 0.0 : ((dy > 6 || dx > 6) ? 3.8 : 1.5);
          }
          // Gold mounting eyelet ring at top tip
          const ed = Math.hypot(dx, dy + 22.0);
          if (ed < 3.6) dens = 16;
          else if (ed < 6.4) dens = (dx < 0 && dy < -22) ? 0.5 : 8.5;

          // Glossy diagonal reflection band
          const diag = dx * 0.72 + dy * 0.68 - sheen;
          if (Math.abs(diag) < 4.2 && ed >= 3.6) dens = 0.0;

          isBlack = bayer[py & 3][px & 3] < dens;
        }
        buf[py * size + px] = isBlack ? 2 : 1;
      }
    }

    if (Math.sin(ph + 1.0) > 0.35) {
      drawSparkle(Math.round(scx - 20 * starScaleX), scy - 14, 7);
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) {
          data[idx] = v === 2 ? BLACK : WHITE;
        } else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return charmkeychain_mono;
},
function(){
const garland_mono = (() => {
  // 三角ガーランド　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function ropeY(x) {
    const u = (x - 78.0) / 56.0;
    return 48.0 + (1.0 - u * u) * 20.0;
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  // Color encoding for 1bit engraving: 0=red (dark hatch), 1=yellow (airy bright), 2=sky-blue (mid weave)
  const flagKind = [0, 1, 2, 0, 1];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    // 1. Draped twisted catenary twine rope spanning cleanly inside margins
    for (let x = 22; x <= 134; x += 0.5) {
      const y = ropeY(x);
      const twist = Math.sin(x * 0.55) > 0;
      plot(x, y - 1.5, 2);
      plot(x, y - 0.5, twist ? 1 : 2);
      plot(x, y + 0.5, twist ? 2 : 1);
      plot(x, y + 1.5, 2);
    }
    // Small hanging end knot loops
    for (const ex of [22, 134]) {
      const ey = ropeY(ex);
      for (let a = 0; a < TAU; a += 0.2) {
        const kx = ex + (ex < 78 ? -3.0 : 3.0) + Math.cos(a) * 3.0;
        const ky = ey + Math.sin(a) * 3.2;
        plot(kx, ky, 1);
      }
    }

    // 2. Five triangular cloth pennants swaying left -> right in a breeze wave
    for (let i = 0; i < 5; i++) {
      const cx = 38.0 + i * 20.0;
      const hw = 9.4;
      const xL = cx - hw, xR = cx + hw;
      const yL = ropeY(xL) + 2.5;
      const yR = ropeY(xR) + 2.5;
      const yTopMid = (yL + yR) * 0.5;
      const len = 46.0;

      const wave = Math.sin(ph + 0.65 - i * 0.85);
      const gust = Math.max(0, wave);
      const tipX = cx + wave * 7.8 + gust * 4.5;
      const tipY = yTopMid + len - gust * 10.0;
      const kind = flagKind[i];

      const steps = 108;
      for (let s = 0; s <= steps; s++) {
        const v = s / steps;
        const curve = Math.sin(v * Math.PI) * gust * 5.6;
        const leftX = xL + (tipX - xL) * v + curve;
        const rightX = xR + (tipX - xR) * v + curve;
        const leftY = yL + (tipY - yL) * v;
        const rightY = yR + (tipY - yR) * v;
        const span = Math.max(1, Math.ceil(Math.abs(rightX - leftX) * 2.0));
        for (let k = 0; k <= span; k++) {
          const u = k / span;
          const px = leftX + (rightX - leftX) * u;
          const py = leftY + (rightY - leftY) * u;
          const xi = Math.round(px), yi = Math.round(py);
          if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) continue;

          // Crisp 2px outer ink edge of each pennant
          if (v < 0.03 || u < 0.06 || u > 0.94 || v > 0.96) {
            buf[yi * size + xi] = 2;
            continue;
          }

          let dens = 5.5;
          if (kind === 0) {
            // Red: rich engraved diagonal cross-hatch mid-dark
            dens = 8.4 + (((xi + yi) & 3) === 0 ? 4.2 : 0);
            if (u < 0.25) dens -= 2.2;
          } else if (kind === 1) {
            // Yellow: airy snowy cloth with soft fold shadow
            dens = 1.1;
            if (u > 0.72) dens = 3.2;
            if (v < 0.11) dens = 5.5;
          } else {
            // Sky-blue: crisp vertical/horizontal weave halftone
            dens = 5.2 + (((xi & 1) === 0 && (yi & 3) === 0) ? 4.0 : 0);
            if (u < 0.28) dens -= 2.4;
          }

          // Top folded hem shadow + dynamic wave fold crease
          if (v < 0.09) dens += 3.0;
          if (u + v * 0.22 - gust * 0.18 > 0.85) dens += 2.6;
          if (gust > 0.42 && Math.abs(u - 0.52) < 0.08 && v > 0.22 && v < 0.82) dens = 0.0;
          if (gust > 0.42 && u > 0.78 && v > 0.2) dens += 2.8;

          // Stitched white/dark hem dashes near top
          let c = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
          if (v > 0.13 && v < 0.19 && u > 0.14 && u < 0.86) {
            if ((Math.floor(u * 10) & 1) === 0) c = (kind === 1) ? 2 : 1;
          }
          buf[yi * size + xi] = c;
        }
      }
    }

    // Crisp 2px outer black ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) {
          data[idx] = v === 2 ? BLACK : WHITE;
        } else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return garland_mono;
},
function(){
const wreath_mono = (() => {
  // 花輪リース　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawLeaf(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    // Black outer leaf contour pass
    for (let i = -1.2; i <= len + 1.2; i += 0.6) {
      const u = Math.max(0, Math.min(1, i / len));
      const hw = wid * Math.sin(u * Math.PI) + 1.3;
      for (let s = -hw; s <= hw; s += 0.7) {
        plot(cx + ca * i + nx * s, cy + sa * i + ny * s, 2);
      }
    }
    // Engraved pine/emerald leaf interior
    for (let i = 0; i <= len; i += 0.55) {
      const u = i / len;
      const hw = wid * Math.sin(u * Math.PI);
      for (let s = -hw; s <= hw; s += 0.55) {
        const px = Math.round(cx + ca * i + nx * s);
        const py = Math.round(cy + sa * i + ny * s);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        let dens = 8.4;
        if (Math.abs(s) < 0.75) dens = 15.0; // central leaf rib
        else if (s < -hw * 0.25 && u > 0.22) dens = u > 0.55 ? 2.2 : 4.8;
        else if (s > hw * 0.35 || u < 0.16) dens = 11.4;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
  }

  function drawBerry(cx, cy, shine) {
    const r = 5.4;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 1.3) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        if (d > r - 0.1) { buf[py * size + px] = 2; continue; }
        // Glossy dark holly berry with bright specular dot
        if (Math.hypot(dx + 1.8, dy + 1.8) < (shine ? 2.1 : 1.3)) buf[py * size + px] = 1;
        else if (dx + dy > 2.2) buf[py * size + px] = 2;
        else buf[py * size + px] = bayer[py & 3][px & 3] < 11.8 ? 2 : 1;
      }
    }
  }

  function drawFlower(cx, cy) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI / 2;
      const px = cx + Math.cos(a) * 5.8;
      const py = cy + Math.sin(a) * 5.8;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 5.0) continue;
          const tx = Math.round(px + dx), ty = Math.round(py + dy);
          if (tx < 2 || tx >= size - 2 || ty < 2 || ty >= size - 2) continue;
          if (d > 3.7) buf[ty * size + tx] = 2;
          else buf[ty * size + tx] = bayer[ty & 3][tx & 3] < ((dy > 1.2 || k === 2 || k === 3) ? 2.6 : 0.0) ? 2 : 1;
        }
      }
    }
    // Flower center dot
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7.5) {
          plot(cx + dx, cy + dy, bayer[(Math.round(cy + dy)) & 3][(Math.round(cx + dx)) & 3] < 8.5 ? 2 : 1);
        }
      }
    }
  }

  const berrySpots = [
    [-1.48, -0.4], [-0.45, 0.4], [0.55, -0.35],
    [1.62, 0.3], [2.42, -0.35], [3.55, 0.35]
  ];
  const flowerSpots = [
    [-2.05, 0.25], [-0.95, -0.3], [0.05, 0.35], [1.1, -0.3], [2.95, 0.2]
  ];

  // Static wreath ring + leaves + flowers baked once for speed!
  const base = new Uint8Array(size * size);
  const cx = 78.0, cy = 70.0, R = 41.0;

  for (let y = 16; y < 126; y++) {
    for (let x = 22; x < 134; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d >= R - 11.5 && d <= R + 12.0) {
        buf[y * size + x] = bayer[y & 3][x & 3] < (d > R + 3.5 ? 12.0 : 8.5) ? 2 : 1;
      }
    }
  }
  for (let k = 0; k < 20; k++) {
    const ang = (k / 20) * TAU;
    const bx = cx + Math.cos(ang) * R;
    const by = cy + Math.sin(ang) * R;
    drawLeaf(bx, by, ang + 0.92, 21.0, 6.8);
    drawLeaf(bx, by, ang + 1.98, 18.8, 6.1);
  }
  for (const [ang, roff] of flowerSpots) {
    drawFlower(cx + Math.cos(ang) * (R + roff * 6.0), cy + Math.sin(ang) * (R + roff * 6.0));
  }
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.set(base);

    // 4. Glossy red holly berries with staggered shine pulses
    for (let i = 0; i < berrySpots.length; i++) {
      const [ang, roff] = berrySpots[i];
      const bx = cx + Math.cos(ang) * (R + roff * 7.0);
      const by = cy + Math.sin(ang) * (R + roff * 7.0);
      const shine = Math.sin(ph - i * 1.1) > 0.25;
      drawBerry(bx - 4.0, by + 2.4, shine);
      drawBerry(bx + 4.0, by + 2.4, !shine && Math.sin(ph - i) > 0);
      drawBerry(bx, by - 3.4, shine);
    }

    // 5. Big red festive bow at bottom with gently swaying notched ribbon tails
    const swayL = Math.sin(ph + 0.5) * 5.6;
    const swayR = Math.sin(ph) * 5.6;
    const by0 = 113.0;

    for (const side of [-1, 1]) {
      const sway = side < 0 ? swayL : swayR;
      for (let j = 0; j <= 26; j += 0.6) {
        const u = j / 26;
        const tcx = cx + side * (8.5 + u * 10.5) + sway * u;
        const tcy = by0 + 2.0 + j;
        const hw = 6.6 + u * 2.8;
        for (let i = -hw - 1.2; i <= hw + 1.2; i += 0.6) {
          if (j > 18.5 && Math.abs(i) < (j - 18.5) * 1.18) continue;
          const px = Math.round(tcx + i), py = Math.round(tcy);
          if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
          if (Math.abs(i) > hw - 0.5 || j > 24.8 || (j > 18 && Math.abs(Math.abs(i) - (j - 18.5) * 1.18) < 1.3)) {
            buf[py * size + px] = 2;
          } else {
            let dens = 6.8;
            if (i < -hw * 0.28) dens = 2.6;
            else if (i > hw * 0.42 || j < 4.5) dens = 10.6;
            buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
          }
        }
      }
    }

    // Left & right plump bow loops
    for (const side of [-1, 1]) {
      for (let dy = -13; dy <= 13; dy += 0.6) {
        for (let dx = 4; dx <= 29; dx += 0.6) {
          const u = (dx - 4) / 25;
          const maxH = 12.2 * Math.sin(u * Math.PI * 0.86 + 0.14);
          if (Math.abs(dy) <= maxH) {
            const px = Math.round(cx + side * dx);
            const py = Math.round(by0 - 1.5 + dy - u * 3.4);
            if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
            if (Math.abs(dy) > maxH - 1.8 || dx > 27.2) {
              buf[py * size + px] = 2;
            } else {
              let dens = 6.6;
              if (Math.abs(dy) < 2.2 && dx > 10 && dx < 20) dens = 14.0; // fold crease
              else if (dy < -maxH * 0.35) dens = 2.0; // silky highlight ridge
              else if (dy > maxH * 0.45) dens = 10.4;
              buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
            }
          }
        }
      }
    }

    // Center bow knot
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 7.8) continue;
        const px = Math.round(cx + dx), py = Math.round(by0 - 1.0 + dy);
        if (d > 5.8) buf[py * size + px] = 2;
        else buf[py * size + px] = bayer[py & 3][px & 3] < (dy < -2 ? 1.8 : (dx > 2 || dy > 2 ? 10.8 : 6.4)) ? 2 : 1;
      }
    }

    // Crisp 2px outer black ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) {
          data[idx] = v === 2 ? BLACK : WHITE;
        } else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wreath_mono;
},
function(){
const dreamcatcher_mono = (() => {
  // ドリームキャッチャー　12fps・54コマ
  const size = 160, N = 54, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);
  const base = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawLine(x0, y0, x1, y1, thick, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      if (thick <= 1) plot(px, py, c);
      else {
        plot(px, py, c);
        plot(px + 1, py, c);
        plot(px, py + 1, c);
      }
    }
  }

  function drawBead(cx, cy, r, densMain) {
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 1.1) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        if (d > r - 0.3) buf[py * size + px] = 2;
        else if (dx < -r * 0.25 && dy < -r * 0.25) buf[py * size + px] = 1;
        else if (dx + dy > r * 0.55) buf[py * size + px] = 2;
        else buf[py * size + px] = bayer[py & 3][px & 3] < densMain ? 2 : 1;
      }
    }
  }

  function drawFeather(topX, topY, angle, len, wid) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    // Outer ink pass
    for (let i = 0; i <= len + 1; i += 0.7) {
      const u = Math.min(1, i / len);
      const env = Math.sin(Math.pow(u, 0.72) * Math.PI);
      const hw = wid * env;
      const notch = (Math.abs((i % 9.5) - 4.8) < 1.1 && u > 0.25 && u < 0.85) ? 0.68 : 1.0;
      const lim = hw * notch + 1.4;
      for (let s = -lim; s <= lim; s += 0.7) {
        plot(topX + ca * i + nx * s, topY + sa * i + ny * s, 2);
      }
    }
    // Fine engraved blue feather barbs
    for (let i = 0; i <= len; i += 0.6) {
      const u = i / len;
      const env = Math.sin(Math.pow(u, 0.72) * Math.PI);
      const hw = wid * env;
      const notch = (Math.abs((i % 9.5) - 4.8) < 1.1 && u > 0.25 && u < 0.85) ? 0.68 : 1.0;
      for (let s = -hw * notch; s <= hw * notch; s += 0.6) {
        const px = Math.round(topX + ca * i + nx * s);
        const py = Math.round(topY + sa * i + ny * s);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        let dens = 8.8;
        if (Math.abs(s) < 1.0) dens = 0.0; // bright white quill rachis
        else if (u > 0.76) dens = s < 0 ? 1.8 : 4.2; // pale aqua tip
        else if (s < -hw * 0.25) dens = 4.6;
        else if (s > hw * 0.35 || u < 0.14) dens = 12.0;
        // Diagonal feather barb lines
        if (Math.abs(s) >= 1.2 && (Math.round(i - Math.abs(s) * 0.65) % 4) === 0) dens += 3.0;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
  }

  // Bake static hoop + web + top loop
  const cx = 80.0, cy = 54.0, R = 31.0;
  for (let a = 0; a <= TAU; a += 0.1) {
    plot(cx + Math.cos(a) * 5.2, 16.0 + Math.sin(a) * 6.0, 1);
  }

  // Geometric woven white thread web (double-thick crisp ink + inner white highlight)
  const spokes = 8;
  const rings = [0.36, 0.68, 0.94];
  for (let r = 0; r < rings.length; r++) {
    const rad = R * rings[r];
    const off = r * (TAU / (spokes * 2));
    for (let i = 0; i < spokes; i++) {
      const a0 = (i / spokes) * TAU + off;
      const a1 = ((i + 1) / spokes) * TAU + off;
      drawLine(cx + Math.cos(a0) * rad, cy + Math.sin(a0) * rad, cx + Math.cos(a1) * rad, cy + Math.sin(a1) * rad, 2, 1);
      if (r > 0) {
        const prevRad = R * rings[r - 1];
        const ap = a0 - TAU / (spokes * 2);
        drawLine(cx + Math.cos(ap) * prevRad, cy + Math.sin(ap) * prevRad, cx + Math.cos(a0) * rad, cy + Math.sin(a0) * rad, 1, 1);
      }
    }
  }
  drawBead(cx, cy, 4.8, 7.6);

  // Wooden circular frame wrapped with twine bands
  for (let y = 16; y <= 92; y++) {
    for (let x = 42; x <= 118; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d >= R - 5.2 && d <= R + 5.2) {
        if (d < R - 3.6 || d > R + 3.6) { buf[y * size + x] = 2; continue; }
        const ang = Math.atan2(y - cy, x - cx);
        let dens = 6.2;
        if (x + y < cx + cy - 4) dens = 2.6;
        else if (x + y > cx + cy + 12) dens = 9.8;
        // Twine wraps around hoop
        if (Math.abs((ang * 6) % 1.5) < 0.24) dens = 0.0;
        else if (Math.abs((ang * 6) % 1.5) < 0.34) dens = 16.0;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }
  base.set(buf);

  const configs = [
    { ax: cx - 21.0, ay: cy + 27.5, cord: 15.0, flen: 30.0, fwid: 8.6, phase: 0.0 },
    { ax: cx,        ay: cy + 33.0, cord: 17.5, flen: 35.0, fwid: 10.0, phase: -0.95 },
    { ax: cx + 21.0, ay: cy + 27.5, cord: 15.0, flen: 30.0, fwid: 8.6, phase: -1.9 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.set(base);

    for (const cfg of configs) {
      const sway = Math.sin(ph + 0.55 + cfg.phase) * 0.16;
      const tipX = cfg.ax + Math.sin(sway) * cfg.cord;
      const tipY = cfg.ay + Math.cos(sway) * cfg.cord;
      drawLine(cfg.ax, cfg.ay, tipX, tipY, 2, 1);
      drawBead(cfg.ax + (tipX - cfg.ax) * 0.36, cfg.ay + (tipY - cfg.ay) * 0.36, 4.4, 4.5);
      drawBead(tipX, tipY, 4.6, 8.8);
      drawFeather(tipX, tipY + 3.2, Math.PI / 2 - sway * 1.65, cfg.flen, cfg.fwid);
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) {
          data[idx] = v === 2 ? BLACK : WHITE;
        } else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dreamcatcher_mono;
},
function(){
const hangingmobile_mono = (() => {
  // 星と月のモビール　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawLine(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      plot(px, py, c);
      plot(px + 1, py, 2);
    }
  }

  function drawStar(cx, cy, rOut, rIn, sxScale, twinkle) {
    const bound = Math.ceil(rOut) + 3;
    for (let dy = -bound; dy <= bound; dy++) {
      for (let dx = -bound; dx <= bound; dx++) {
        const px = dx / Math.max(0.28, sxScale);
        const py = dy;
        const a = Math.atan2(py, px) + Math.PI / 2;
        const seg = TAU / 5;
        let t = ((a % seg) + seg) % seg;
        if (t > seg / 2) t = seg - t;
        const p1x = rOut, p1y = 0;
        const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
        const d = Math.hypot(px, py);
        const cross = (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x);
        if (cross < 0) {
          const tx = Math.round(cx + dx), ty = Math.round(cy + dy);
          if (tx < 2 || tx >= size - 2 || ty < 2 || ty >= size - 2) continue;
          let dens = 1.6;
          if (twinkle) dens = 0.0;
          else if (py > rOut * 0.22 || px > rOut * 0.28) dens = 5.4;
          else if (px < -rOut * 0.1 && py < rOut * 0.05) dens = 0.0;
          else if (py > 0) dens = 3.2;
          buf[ty * size + tx] = bayer[ty & 3][tx & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function drawMoon(cx, cy, R, sxScale, glow) {
    const bound = Math.ceil(R) + 3;
    for (let dy = -bound; dy <= bound; dy++) {
      for (let dx = -bound; dx <= bound; dx++) {
        const px = dx / Math.max(0.35, sxScale);
        const py = dy;
        const dOuter = Math.hypot(px, py);
        const dInner = Math.hypot(px - R * 0.44, py + R * 0.10);
        if (dOuter <= R && dInner >= R * 0.78) {
          const tx = Math.round(cx + dx), ty = Math.round(cy + dy);
          if (tx < 2 || tx >= size - 2 || ty < 2 || ty >= size - 2) continue;
          let dens = 1.6;
          if (glow && px < -R * 0.18) dens = 0.0;
          else if (py > R * 0.42 || dOuter > R - 2.2) dens = 5.8;
          else if (dInner < R * 0.90) dens = 3.4;
          else if (px < -R * 0.25 && py < 4) dens = 0.0;
          buf[ty * size + tx] = bayer[ty & 3][tx & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 2); plot(cx + i, cy + 1, 2);
      plot(cx - 1, cy + i, 2); plot(cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, 1); plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const pivotX = 78.0, pivotY = 42.0;
    // Top suspension loop
    for (let a = 0; a <= TAU; a += 0.12) {
      plot(pivotX + Math.cos(a) * 4.5, 20.5 + Math.sin(a) * 4.5, 1);
    }
    drawLine(pivotX, 25.0, pivotX, pivotY, 1);

    // Tilting slender wooden crossbar
    const tilt = Math.sin(ph + 0.5) * 0.14;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const barHalf = 48.0;
    for (let s = -barHalf; s <= barHalf; s += 0.5) {
      const bx = pivotX + s * ca;
      const by = pivotY + s * sa;
      plot(bx, by - 2.6, 2);
      plot(bx, by - 1.5, 1);
      plot(bx, by - 0.5, 1);
      plot(bx, by + 0.6, bayer[Math.round(by) & 3][Math.round(bx) & 3] < 7 ? 2 : 1);
      plot(bx, by + 1.8, 2);
      plot(bx, by + 2.8, 2);
    }
    // Rounded wood end caps
    for (const side of [-1, 1]) {
      const ex = pivotX + side * barHalf * ca;
      const ey = pivotY + side * barHalf * sa;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= 16) plot(ex + dx, ey + dy, dy < 0 ? 1 : 2);
        }
      }
    }
    // Center collar bead
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 20) plot(pivotX + dx, pivotY + dy, dy < 0 ? 1 : 2);
      }
    }

    const pos = [
      { s: -41.0, cord: 40.0, kind: "moon", phase: 0.0 },
      { s: -12.0, cord: 61.0, kind: "star", r: 12.0, phase: 1.4 },
      { s: 18.0,  cord: 34.0, kind: "star", r: 11.2, phase: 2.7 },
      { s: 42.0,  cord: 54.0, kind: "star", r: 13.0, phase: 4.1 },
    ];

    for (const p of pos) {
      const ax = pivotX + p.s * ca;
      const ay = pivotY + p.s * sa + 3.0;
      const swayX = Math.sin(ph + 0.5 - p.phase * 0.4) * 3.0;
      const bx = ax + swayX;
      const by = ay + p.cord;
      drawLine(ax, ay, bx, by, 1);

      const spinScale = 0.55 + 0.45 * Math.abs(Math.cos(ph + p.phase));
      const twinkle = Math.sin(ph * 2 + p.phase) > 0.65;
      if (p.kind === "moon") {
        drawMoon(bx, by + 15.0, 21.5, spinScale, twinkle);
      } else {
        drawStar(bx, by + p.r * 0.45, p.r, p.r * 0.44, spinScale, twinkle);
      }

      if (twinkle) {
        drawSparkle(Math.round(bx + (p.kind === "moon" ? 16 : 11)), Math.round(by - 5), 6);
      }
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) {
          data[idx] = v === 2 ? BLACK : WHITE;
        } else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hangingmobile_mono;
},
function(){
const incenseholder_mono = (() => {
  // お香立て　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);
  const base = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  // Bake static celadon dish + holder boss + ash mound + stick
  const yBase = 122.0;
  for (let x = 16; x <= 139; x++) {
    const u = (x - 16) / 123;
    const lift = Math.pow((u - 0.45) * 1.9, 2) * 9.0;
    const trayTop = yBase - 9.5 - lift;
    const trayBot = yBase + 7.5 - lift * 0.65;
    const thick = trayBot - trayTop;
    for (let y = Math.floor(trayTop); y <= Math.ceil(trayBot); y++) {
      const v = (y - trayTop) / Math.max(1, thick);
      let dens = 6.2;
      if (v < 0.22) dens = u < 0.65 ? 0.0 : 2.6;
      else if (v < 0.44 && u > 0.14 && u < 0.76) dens = 12.2; // recessed glaze groove
      else if (v < 0.56) dens = 3.2;
      else if (v > 0.80) dens = 11.4;
      if (u < 0.04 || u > 0.96) dens = v < 0.5 ? 1.5 : 8.5;
      buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  // Small ceramic foot rim under center
  for (let x = 40; x <= 112; x++) {
    plot(x, yBase + 8, 2);
    plot(x, yBase + 9, 2);
  }
  // Ash mound resting on dish
  for (let x = 50; x <= 74; x++) {
    const h = (1 - Math.abs(x - 62) / 13) * 5.2;
    for (let j = 0; j < h; j++) {
      const py = Math.round(113.0 - j);
      buf[py * size + x] = bayer[py & 3][x & 3] < (j > 2.0 ? 1.5 : 4.2) ? 2 : 1;
    }
  }
  // Raised celadon holder boss at right end
  const bx = 117.0, by = 104.0;
  for (let dy = -8; dy <= 8; dy++) {
    for (let dx = -10; dx <= 10; dx++) {
      if ((dx * dx) / 96 + (dy * dy) / 56 <= 1.0) {
        const dens = dy < -2 ? 0.8 : (dy > 2.5 ? 11.2 : 6.0);
        buf[(Math.round(by + dy)) * size + Math.round(bx + dx)] = bayer[(Math.round(by + dy)) & 3][(Math.round(bx + dx)) & 3] < dens ? 2 : 1;
      }
    }
  }
  // Short diagonal incense stick
  const sx0 = 114.0, sy0 = 103.0;
  const sx1 = 52.0, sy1 = 76.0;
  for (let i = 0; i <= 92; i++) {
    const u = i / 92;
    const px = sx0 + (sx1 - sx0) * u;
    const py = sy0 + (sy1 - sy0) * u;
    plot(px, py - 2.0, 2);
    plot(px, py - 1.0, u > 0.84 ? 1 : (bayer[Math.round(py) & 3][Math.round(px) & 3] < 4 ? 2 : 1));
    plot(px, py, u > 0.84 ? 1 : 2);
    plot(px, py + 1.0, 2);
  }
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.set(base);

    // 4. Breathing glowing ember tip
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2 + 0.5);
    const eR = pulse > 0.5 ? 5.2 : 4.2;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > eR) continue;
        const px = Math.round(sx1 + dx), py = Math.round(sy1 + dy);
        if (d < eR * 0.48) buf[py * size + px] = 1; // white-hot core
        else if (d < eR * 0.78) buf[py * size + px] = bayer[py & 3][px & 3] < 6.0 ? 2 : 1;
        else buf[py * size + px] = 2;
      }
    }

    // 5. Graceful curling white incense smoke wisps rising upward
    for (let i = 0; i < 68; i++) {
      const u = i / 67;
      const wy = sy1 - 5.0 - u * 56.0;
      const curl = Math.sin(u * 6.8 - ph * 2.0) * (3.0 + u * 15.0) + u * 11.0;
      const wx = sx1 + curl;
      if (u > 0.72 && Math.sin(i * 0.95 + ph * 2.0) > 0.22) continue;
      const rad = u < 0.25 ? 2.6 : (u < 0.72 ? 4.4 + Math.sin(u * 8) * 1.1 : 2.8);
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          if (dx * dx + dy * dy <= rad * rad) {
            const px = Math.round(wx + dx), py = Math.round(wy + dy);
            if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
            buf[py * size + px] = (dx + dy > rad * 0.52) ? (bayer[py & 3][px & 3] < 4.5 ? 2 : 1) : 1;
          }
        }
      }
    }

    // Crisp 2px outer ink contour (frames smoke wisps crisply!)
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) {
          data[idx] = v === 2 ? BLACK : WHITE;
        } else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return incenseholder_mono;
},
function(){
const suncatcher_mono = (() => {
  // サンキャッチャー　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawBead(cx, cy, R, tintDens) {
    const lim = Math.ceil(R) + 1;
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        let dens = 2.0;
        if (dx < -R * 0.15 && dy < -R * 0.15) dens = 0.0;
        else if (dx + dy > R * 0.55) dens = 7.8;
        else if (dx > 0 && dy < R * 0.25) dens = tintDens;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 2); plot(cx + i, cy + 1, 2);
      plot(cx - 1, cy + i, 2); plot(cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, 1); plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const pivotX = 78.0, pivotY = 17.5;
    const swing = Math.sin(ph + 0.55) * 0.13;
    const sx = Math.sin(swing), sy = Math.cos(swing);

    // Top small silver jump ring
    for (let a = 0; a <= TAU; a += 0.12) {
      plot(pivotX + Math.cos(a) * 5.0, pivotY + Math.sin(a) * 5.0, Math.sin(a) < 0 ? 1 : 2);
    }

    // Fine silver chain links descending along pendulum line
    const linkEnd = 65.0;
    for (let i = 5.5; i <= linkEnd; i += 5.2) {
      const lx = pivotX + sx * i;
      const ly = pivotY + sy * i;
      const wide = (Math.floor(i / 5.2) & 1) === 0;
      for (let a = 0; a < TAU; a += 0.35) {
        plot(lx + Math.cos(a) * (wide ? 2.4 : 1.0), ly + Math.sin(a) * (wide ? 1.6 : 2.6), a < Math.PI ? 1 : 2);
      }
    }

    // Two small faceted round crystal beads
    drawBead(pivotX + sx * 32.0, pivotY + sy * 32.0, 8.2, 4.0);
    drawBead(pivotX + sx * 51.0, pivotY + sy * 51.0, 10.2, 5.2);

    // Silver bail cap on top of faceted teardrop
    const capX = pivotX + sx * 66.0;
    const capY = pivotY + sy * 66.0;
    for (let j = -1; j <= 4; j++) {
      for (let dx = -5; dx <= 5; dx++) {
        plot(capX + dx, capY + j, dx < 0 && j < 2 ? 1 : 2);
      }
    }

    // Large faceted multi-plane clear crystal teardrop prism
    const dropCx = pivotX + sx * 96.0;
    const dropCy = pivotY + sy * 96.0;
    const tilt = Math.sin(ph + 0.55) * 0.14;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const glintShift = Math.sin(ph * 2.0);

    for (let j = -30; j <= 30; j += 0.6) {
      const u = (j + 30) / 60;
      const hw = u < 0.62 ? (u / 0.62) * 24.5 : Math.cos(((u - 0.62) / 0.38) * Math.PI * 0.48) * 24.5;
      for (let i = -hw; i <= hw; i += 0.6) {
        const px = Math.round(dropCx + i * ca - j * sa);
        const py = Math.round(dropCy + i * sa + j * ca);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        const ni = i / Math.max(1, hw);
        let dens = 2.8;
        // Faceted crystalline polygon planes
        if (Math.abs(ni) > 0.78 || u > 0.89) {
          dens = (ni > 0.2 || u > 0.84) ? 7.6 : 1.0;
        } else if (j > -16 && j < 14 && Math.abs(ni) < 0.45) {
          dens = (ni < 0 && j < 0) ? 0.0 : 1.4;
          if (glintShift > 0.2 && ni > 0.05 && j > -5 && j < 8) dens = 5.4;
          else if (glintShift < -0.2 && ni < -0.05 && j > 2 && j < 12) dens = 4.2;
        } else if (ni < -0.2) {
          dens = u < 0.55 ? 0.0 : 4.2;
        } else if (ni > 0.25) {
          dens = u < 0.68 ? 8.2 : 6.0;
        }
        // Crisp inner facet lines
        if (Math.abs(j - 5.0) < 1.2 && Math.abs(ni) < 0.76) dens = 0.0;
        else if (Math.abs(j - 6.6) < 0.9 && Math.abs(ni) < 0.78) dens = 16;
        if (Math.abs(i + 0.8) < 1.0 && j > -24 && j < 24 && Math.abs(j - 5) > 2) dens = 14;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // Two light motes popping cleanly outward from crystal
    const motes = [
      { start: 0,  dirX: -1, dirY: -0.35 },
      { start: 24, dirX:  1, dirY: -0.25 },
    ];
    for (const m of motes) {
      const local = (t - m.start + N) % N;
      if (local < 22) {
        const u = local / 22;
        const dist = 27.0 + u * 24.0;
        const mx = Math.round(dropCx + m.dirX * dist);
        const my = Math.round(dropCy + m.dirY * dist - Math.sin(u * Math.PI) * 8.0);
        drawSparkle(mx, my, u > 0.14 && u < 0.78 ? 6 : 3);
      }
    }

    if (Math.sin(ph + 0.55) > 0.4) {
      drawSparkle(Math.round(dropCx - 24), Math.round(dropCy + 2), 4);
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) {
          data[idx] = v === 2 ? BLACK : WHITE;
        } else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return suncatcher_mono;
}
]);
