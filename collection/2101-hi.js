window.pixelBatch("2101-hi",[
function(){
const chainmail_hi = (() => {
  // 鎖かたびら　12fps・40コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const steelRamp = [
    hex("#1e2036"), hex("#2d3250"), hex("#41496e"), hex("#596691"),
    hex("#7688b5"), hex("#96acd4"), hex("#b8cde8"), hex("#d8e8fa"), hex("#f4f9ff")
  ];
  const leatherRamp = [
    hex("#36171a"), hex("#54241e"), hex("#783620"), hex("#9c4b22"),
    hex("#c26728"), hex("#e08738"), hex("#f2ae5c"), hex("#fbd494")
  ];
  const brassRamp = [hex("#5c3114"), hex("#9c5d19"), hex("#d99422"), hex("#f7c84d"), hex("#fff0a8")];
  const outD = hex("#181628"), outM = hex("#2e304c"), outL = hex("#50587a");
  const outLD = hex("#2c1518"), outLM = hex("#4c241c");
  const glintCol = hex("#ffffff"), glintMid = hex("#e6f4ff");

  // Precompute hauberk geometry and material maps
  const baseBuf = new Uint32Array(size * size);
  const metalMask = new Uint8Array(size * size);
  const lumBuf = new Float32Array(size * size);
  const occ = new Uint8Array(size * size);

  function inGarment(x, y) {
    // Center x=82, y spans ~19..143 (height ~124px = 75.6%, width ~134px = 81.7%)
    const cx = x - 82;
    const ax = Math.abs(cx);
    // Neck hole cutout
    const neckR = Math.hypot(cx / 18, (y - 30) / 14);
    if (neckR < 0.92 && y < 44) return 0; // open inner hole (fill dark interior slightly at back)
    // Back inner neck shadow
    if (neckR < 0.92 && y >= 44) return 0;

    // Shoulder slope top boundary
    const shoulderY = 24 + Math.pow(ax / 48, 1.35) * 16;
    if (y < shoulderY && ax > 15) return 0;
    if (y < 19) return 0;

    // Short sleeves flaring out diagonally from shoulders
    if (y >= 26 && y <= 88) {
      const sleeveProgress = (y - 26) / 62;
      const sleeveOuter = 30 + sleeveProgress * 37; // flares to +/-67
      const sleeveBottomY = 92 - Math.max(0, ax - 36) * 0.42;
      if (ax <= sleeveOuter && ax >= 34 && y <= sleeveBottomY) {
        // Armpit notch curve
        if (y > 68 && ax < 38 + (y - 68) * 0.55) {
          // falls through to torso
        } else if (y > 66 && ax < 44 && (y - 66) > (ax - 35) * 1.4) {
          // curved transition
        } else {
          return 1;
        }
      }
      // Smooth sleeve cuff edge cutoff
      if (ax > 40 && ax <= 67 - Math.max(0, (y - 72) * 0.9) && y >= shoulderY && y <= 89 - (ax - 44) * 0.38) {
        return 1;
      }
    }

    // Torso tapering slightly at waist then flaring gently at hem
    if (y >= 19 && y <= 141) {
      const t = (y - 20) / 121;
      let halfW = 39;
      if (t < 0.35) halfW = 39 + Math.sin(t / 0.35 * 1.57) * 2;
      else if (t < 0.65) halfW = 41 - (t - 0.35) / 0.30 * 5;
      else halfW = 36 + (t - 0.65) / 0.35 * 7;

      // Center front hem split (y >= 122)
      if (y >= 123) {
        const splitW = (y - 123) * 0.32 + 1.5;
        if (ax < splitW) return 0;
        // Rounded hem corners
        const dyH = y - 134;
        if (dyH > 0 && ax > halfW - 6 && Math.hypot(ax - (halfW - 6), dyH) > 7) return 0;
        if (dyH > 0 && ax < splitW + 5 && Math.hypot(ax - (splitW + 5), dyH) > 7) return 0;
      }
      if (ax <= halfW) return 1;
    }
    return 0;
  }

  // First determine silhouette occupancy
  for (let y = 14; y < size - 14; y++) {
    for (let x = 10; x < size - 10; x++) {
      const cx = x - 82;
      const ax = Math.abs(cx);
      // Inner rear collar dark chainmail inside neck opening
      const neckEll = Math.hypot(cx / 17.5, (y - 31) / 11.5);
      const neckBack = Math.hypot(cx / 19.5, (y - 33) / 14.5);
      if (y >= 19 && neckEll < 1.0) {
        if (y >= 24 && Math.hypot(cx / 15.5, (y - 24) / 11) > 0.5) {
          occ[y * size + x] = 2; // dark inner neck lining
        }
        continue;
      }
      if (inGarment(x, y)) {
        // Check leather collar ring
        if (neckBack >= 0.85 && neckBack <= 1.38 && y >= 18 && y <= 55) {
          occ[y * size + x] = 3; // leather collar
        } else if (y > 45 && y <= 63 && ax <= 4.5 && neckBack > 1.0) {
          occ[y * size + x] = 3; // neck slit leather trim
        } else {
          occ[y * size + x] = 1; // steel mail
        }
      }
    }
  }

  // Shade pixels
  for (let y = 14; y < size - 14; y++) {
    for (let x = 10; x < size - 10; x++) {
      const i = y * size + x;
      const kind = occ[i];
      if (!kind) continue;
      const cx = x - 82;
      const ax = Math.abs(cx);
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      if (kind === 2) {
        // Inner dark back mail seen through neckline
        const ring = ((Math.floor(x * 0.5) + Math.floor(y * 0.65)) & 1) ? 0.08 : 0.0;
        const shade = clamp(0.08 + ring + (y - 24) * 0.008, 0, 0.35);
        baseBuf[i] = steelRamp[clamp(Math.floor(shade * 8 + d * 0.4), 0, 2)];
        continue;
      }

      if (kind === 3) {
        // Stitched leather collar & central lacing flap
        const neckDist = Math.hypot(cx / 19.5, (y - 33) / 14.5);
        const rimT = clamp((neckDist - 0.85) / 0.53, 0, 1);
        let lVal = 0.52 - cx * 0.009 + Math.sin(rimT * Math.PI) * 0.28 - (y - 28) * 0.008;
        // Stitching notches
        const ang = Math.atan2((y - 33) / 14.5, cx / 19.5);
        const stitch = Math.sin(ang * 22);
        if (Math.abs(rimT - 0.22) < 0.07 && stitch > 0.35) lVal -= 0.28;
        if (Math.abs(rimT - 0.78) < 0.07 && stitch > 0.35) lVal -= 0.28;
        // Brass lacing grommets & cord along center front slit
        if (y >= 46 && y <= 60 && ax <= 4.5) {
          lVal = 0.45 - ax * 0.04;
          if (Math.abs(y - 51) < 1.3 && ax > 1.2 && ax < 3.6) {
            baseBuf[i] = brassRamp[clamp(Math.floor((0.7 - cx * 0.05) * 4), 0, 4)];
            continue;
          }
          if (Math.abs(y - 57) < 1.3 && ax > 1.2 && ax < 3.6) {
            baseBuf[i] = brassRamp[clamp(Math.floor((0.7 - cx * 0.05) * 4), 0, 4)];
            continue;
          }
          if (Math.abs(y - 51) < 1.1 && ax <= 1.8) {
            baseBuf[i] = leatherRamp[6];
            continue;
          }
          if (Math.abs(y - 57) < 1.1 && ax <= 1.8) {
            baseBuf[i] = leatherRamp[6];
            continue;
          }
          if (ax < 0.9 && y > 48 && y < 62) lVal = 0.14;
        }
        // Leather rim highlight on upper-left
        if (rimT < 0.16 && cx < 6) lVal += 0.16;
        if (rimT > 0.86) lVal -= 0.22;
        baseBuf[i] = leatherRamp[clamp(Math.floor(lVal * (leatherRamp.length - 1) + d * 0.45), 0, leatherRamp.length - 1)];
        continue;
      }

      // STEEL 4-IN-1 CHAINMAIL
      // 3D cylindrical torso + draped sleeve shading
      let nx = cx / 43;
      let ny = (y - 55) / 85;
      const inSleeve = ax > 34 && y < 90;
      if (inSleeve) {
        const sDir = cx > 0 ? 1 : -1;
        const localU = (ax - 44) / 22;
        const localV = (y - 58) / 28;
        nx = sDir * (0.45 + localU * 0.35);
        ny = localV * 0.65 - 0.15;
      }
      const nz = Math.sqrt(Math.max(0.05, 1 - clamp(nx * nx * 0.65 + ny * ny * 0.25, 0, 0.92)));
      // Top-left key light + vertical drape folds down torso
      const drape = Math.sin(cx * 0.19 + (y > 80 ? Math.sin((y - 80) * 0.05) * 0.6 : 0)) * (y > 68 ? 0.14 : 0.04);
      const diff = clamp(-0.42 * nx - 0.30 * ny + 0.82 * nz + drape, 0, 1);

      // Interlocking 4-in-1 ring pattern following body contour
      const rowWave = Math.sin(cx * 0.045) * 1.4;
      const ry = (y + rowWave) * 0.92;
      const rowIdx = Math.floor(ry / 4.2);
      const rx = (x + (rowIdx & 1) * 2.4) * 1.0;
      const cellX = (rx / 4.8) - Math.floor(rx / 4.8) - 0.5;
      const cellY = (ry / 4.2) - Math.floor(ry / 4.2) - 0.5;
      const distRing = Math.hypot(cellX * 1.05, cellY * 1.15);

      // Ring wire relief
      let ringShade = 0;
      const onWire = distRing > 0.22 && distRing < 0.52;
      const innerHole = distRing <= 0.22;
      if (onWire) {
        // Directional crescent highlight on each metallic ring
        const rLit = clamp(0.65 - (cellX + cellY) * 0.95, 0, 1);
        ringShade = 0.22 + rLit * 0.50;
      } else if (innerHole) {
        ringShade = -0.32;
      } else {
        // Overlapping neighbor link seam
        const altX = cellX + (cellX > 0 ? -0.5 : 0.5);
        const altY = cellY + (cellY > 0 ? -0.5 : 0.5);
        const altD = Math.hypot(altX, altY);
        ringShade = altD > 0.22 && altD < 0.45 ? 0.18 : -0.22;
      }

      // Soft ambient occlusion under collar, armpits, waist belt line, and bottom hem
      let ao = 1.0;
      const dCollar = Math.hypot(cx / 19.5, (y - 33) / 14.5);
      if (dCollar > 1.38 && dCollar < 1.62 && y < 60) ao *= 0.65 + (dCollar - 1.38) * 1.4;
      if (ax > 32 && ax < 44 && y > 64 && y < 86) ao *= 0.62;
      if (y > 128) ao *= 0.85 - (y - 128) * 0.025;
      if (y > 134 && y < 140) ringShade += 0.08; // doubled brass/steel edging at hem

      let lum = clamp((0.14 + diff * 0.72) * ao + ringShade * 0.56, 0, 1);
      // Specular chest sheen matching 16bit highlight placement
      const spec = Math.exp(-((cx + 12) * (cx + 12)) / 520 - ((y - 68) * (y - 68)) / 780);
      lum = clamp(lum + spec * 0.26, 0, 1);
      // Hem darker rim + subtle bottom link highlights
      if (y >= 136 && onWire && (Math.floor(x / 4) & 1) === 0) lum = clamp(lum + 0.14, 0, 1);

      lumBuf[i] = lum;
      metalMask[i] = onWire ? 1 : 0;
      const ri = clamp(Math.floor(lum * (steelRamp.length - 1) + d * 0.42), 0, steelRamp.length - 1);
      baseBuf[i] = steelRamp[ri];
    }
  }

  // Selective colored outline (1px lit top-left, 2px deep bottom)
  const sprite = new Uint32Array(size * size);
  const sMask = new Uint8Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        sMask[i] = metalMask[i];
        continue;
      }
      const n1 = occ[i - 1], n2 = occ[i + 1], n3 = occ[i - size], n4 = occ[i + size];
      if (n1 || n2 || n3 || n4) {
        const leatherAdj = (n1 === 3 || n2 === 3 || n3 === 3 || n4 === 3);
        if (leatherAdj) {
          sprite[i] = y > 40 ? outLD : outLM;
        } else {
          sprite[i] = (y > 122 || x > 118) ? outD : (y < 46 && x < 84) ? outL : outM;
        }
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 110 && occ[i - size] && !occ[i + size]) {
        sprite[i] = outD;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const wave = Math.sin(t * Math.PI / 20);
    const glintPos = -20 + t * 4.4;

    for (let y = 12; y < size - 12; y++) {
      const sway = Math.round(Math.max(0, y - 82) * 0.085 * wave);
      const dstRow = y * size;
      for (let x = 8; x < size - 8; x++) {
        const sx = x - sway;
        if (sx < 0 || sx >= size) continue;
        const si = dstRow + sx;
        const col = sprite[si];
        if (!col) continue;
        // Diagonal glint flowing along the interlocking chainmail links
        if (sMask[si]) {
          const band = Math.abs((y - 18) - glintPos + (sx - 82) * 0.36);
          if (band < 3.0 && lumBuf[si] > 0.42) {
            data[dstRow + x] = band < 1.3 && lumBuf[si] > 0.56 ? glintCol : glintMid;
            continue;
          }
        }
        data[dstRow + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chainmail_hi;
},
function(){
const morningstar_hi = (() => {
  // モーニングスター　12fps・40コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const steelRamp = [
    hex("#1c1c30"), hex("#2e334f"), hex("#475175"), hex("#6576a0"),
    hex("#8ba2cc"), hex("#b4cce8"), hex("#dcedfc"), hex("#ffffff")
  ];
  const leatherRamp = [
    hex("#2f1320"), hex("#4f1f26"), hex("#743222"), hex("#9c4923"),
    hex("#c46926"), hex("#e69135"), hex("#f7bd65")
  ];
  const brassRamp = [
    hex("#4d2514"), hex("#874816"), hex("#c27b18"), hex("#f0b524"), hex("#ffdf66"), hex("#fff6c4")
  ];
  const outD = hex("#181526"), outM = hex("#32334f"), outL = hex("#586182");
  const outWD = hex("#2a131c"), outWM = hex("#59281f");
  const white = hex("#ffffff"), cream = hex("#fff6cc");

  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);

  // Diagonal axis from pommel (30, 134) to ball center (100, 62)
  const px0 = 30, py0 = 134;
  const bx = 100, by = 62, ballR = 26;
  const axX = bx - px0, axY = by - py0;
  const axLen = Math.hypot(axX, axY);
  const ux = axX / axLen, uy = axY / axLen; // pointing up-right
  const vx = -uy, vy = ux; // perpendicular down-right

  function distToSegment(x, y, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy || 1;
    const t = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
    return [Math.hypot(x - (x1 + dx * t), y - (y1 + dy * t)), t];
  }

  // Conical spikes arranged around steel ball (back spikes first, then ball, then front spikes)
  const backSpikes = [
    [bx - 2, by - 46, 10],   // top
    [bx - 33, by - 35, 10],  // top-left
    [bx + 42, by - 32, 10],  // top-right
    [bx + 44, by + 16, 10],  // right-down
    [bx - 34, by + 22, 9],   // lower-left
  ];
  const frontSpikes = [
    [bx + 6, by - 4, 10],    // center-front spike pointing toward viewer-up-right
    [bx - 19, by - 16, 9],   // upper-left front
    [bx + 24, by + 14, 9],   // lower-right front
    [bx + 20, by - 22, 8],   // upper-right front
  ];

  function drawCone(tipX, tipY, baseX, baseY, baseR, isFront) {
    const dx = tipX - baseX, dy = tipY - baseY;
    const len = Math.hypot(dx, dy) || 1;
    const minX = Math.max(4, Math.floor(Math.min(tipX, baseX) - baseR - 2));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(tipX, baseX) + baseR + 2));
    const minY = Math.max(4, Math.floor(Math.min(tipY, baseY) - baseR - 2));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(tipY, baseY) + baseR + 2));
    const nxD = -dy / len, nyD = dx / len;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x - baseX, py = y - baseY;
        const proj = (px * dx + py * dy) / len;
        if (proj < -1 || proj > len) continue;
        const t = clamp(proj / len, 0, 1);
        const rad = baseR * (1 - t);
        const perp = px * nxD + py * nyD;
        if (Math.abs(perp) > rad) continue;
        // If front spike base collar ring, only draw inside rounded cone silhouette
        const frac = rad > 0.01 ? perp / rad : 0;
        const z = Math.sqrt(Math.max(0, 1 - frac * frac));
        // Surface normal approximates conical shading
        const surfX = nxD * frac + (dx / len) * 0.28;
        const surfY = nyD * frac + (dy / len) * 0.28;
        const dotL = clamp(-0.52 * surfX - 0.56 * surfY + 0.65 * z, 0, 1);
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        let lum = 0.14 + dotL * 0.80 + (isFront ? 0.08 : -0.06);
        if (Math.abs(frac + 0.35) < 0.22 && t > 0.15) lum += 0.22; // crisp steel ridge sheen
        if (t < 0.16 && isFront) lum *= 0.62; // base collar shadow
        if (t > 0.85) lum += 0.16; // sharp bright tip
        const i = y * size + x;
        occ[i] = 1;
        colBuf[i] = steelRamp[clamp(Math.floor(lum * (steelRamp.length - 1) + d * 0.35), 0, steelRamp.length - 1)];
      }
    }
  }

  // Draw handle shaft & brass pommel
  for (let y = 10; y < size - 6; y++) {
    for (let x = 10; x < size - 6; x++) {
      const rx = x - px0, ry = y - py0;
      const along = rx * ux + ry * uy;
      const across = rx * vx + ry * vy;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Brass pommel cap at bottom-left
      if (along >= -6 && along <= 12) {
        const pR = along < 2 ? 10.5 - Math.max(0, 2 - along) * 1.1 : 8.5 + (along > 9 ? 1.5 : 0);
        if (Math.abs(across) <= pR && Math.hypot(along - 1, across * 0.9) <= 12) {
          const z = Math.sqrt(Math.max(0.05, 1 - Math.pow(across / pR, 2)));
          let lum = clamp(0.18 + (-across / pR * 0.48 + z * 0.68), 0, 1);
          if (along > 8 && along < 11) lum += 0.18;
          occ[i] = 2;
          colBuf[i] = brassRamp[clamp(Math.floor(lum * 5 + d * 0.4), 0, 5)];
          continue;
        }
      }
      // Leather-wrapped grip shaft (along = 12..62)
      if (along >= 11 && along <= 68) {
        const w = 7.2 + (along > 54 ? (along - 54) * 0.16 : 0);
        if (Math.abs(across) <= w) {
          const z = Math.sqrt(Math.max(0.05, 1 - Math.pow(across / w, 2)));
          // Diagonal leather wrap bands
          const band = (along * 0.21 + across * 0.08);
          const f = band - Math.floor(band);
          let lum = 0.20 + (-across / w * 0.44 + z * 0.56);
          if (f < 0.14 || f > 0.88) lum -= 0.24; // recessed wrap seam
          else if (f > 0.26 && f < 0.44) lum += 0.16; // glossy worn leather ridge
          // Steel collar ferrule just below ball
          if (along > 60) {
            occ[i] = 1;
            const sLum = clamp(lum + 0.12, 0, 1);
            colBuf[i] = steelRamp[clamp(Math.floor(sLum * 7 + d * 0.35), 0, 7)];
          } else {
            occ[i] = 3;
            colBuf[i] = leatherRamp[clamp(Math.floor(lum * 6 + d * 0.4), 0, 6)];
          }
        }
      }
    }
  }

  // Back spikes
  for (const [tx, ty, br] of backSpikes) {
    drawCone(tx, ty, bx, by, br, false);
  }

  // Main forged steel sphere head
  for (let y = by - ballR - 2; y <= by + ballR + 2; y++) {
    for (let x = bx - ballR - 2; x <= bx + ballR + 2; x++) {
      const dx = x - bx, dy = y - by;
      const dist = Math.hypot(dx, dy);
      if (dist > ballR) continue;
      const nx = dx / ballR, ny = dy / ballR;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const diff = clamp(-0.48 * nx - 0.52 * ny + 0.70 * nz, 0, 1);
      const spec = Math.pow(clamp(-0.36 * nx - 0.44 * ny + 0.82 * nz, 0, 1), 16);
      const bounce = dist / ballR > 0.72 && nx + ny > 0.35 ? 0.16 : 0;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = clamp(0.10 + diff * 0.72 + spec * 0.46 + bounce, 0, 1);
      // Slight cast darkening behind neck collar junction
      if (nx < -0.25 && ny > 0.25) lum *= 0.82;
      const i = y * size + x;
      occ[i] = 1;
      colBuf[i] = steelRamp[clamp(Math.floor(lum * (steelRamp.length - 1) + d * 0.38), 0, steelRamp.length - 1)];
    }
  }

  // Steel neck flange connecting shaft firmly to sphere
  for (let y = 70; y < 105; y++) {
    for (let x = 60; x < 98; x++) {
      const rx = x - px0, ry = y - py0;
      const along = rx * ux + ry * uy;
      const across = rx * vx + ry * vy;
      if (along >= 63 && along <= 74 && Math.abs(across) <= 11.5) {
        const z = Math.sqrt(Math.max(0.05, 1 - Math.pow(across / 11.5, 2)));
        const lum = clamp(0.22 + (-across / 11.5 * 0.48 + z * 0.54) + (along > 66 && along < 69 ? 0.14 : 0), 0, 1);
        const i = y * size + x;
        occ[i] = 1;
        colBuf[i] = steelRamp[clamp(Math.floor(lum * 7 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.35), 0, 7)];
      }
    }
  }

  // Front spikes (positioned cleanly so ball silhouettes richly)
  drawCone(bx + 12, by - 4, bx - 4, by + 3, 9, true);
  drawCone(bx - 16, by - 14, bx - 4, by - 3, 9, true);
  drawCone(bx + 21, by + 16, bx + 9, by + 5, 9, true);
  // Subtle brass stud ring at base of front-center spike
  for (let y = by - 2; y <= by + 10; y++) {
    for (let x = bx - 8; x <= bx + 4; x++) {
      if (Math.abs(Math.hypot(x - (bx - 2), y - (by + 4)) - 7.5) < 1.3 && occ[y * size + x]) {
        colBuf[y * size + x] = steelRamp[2];
      }
    }
  }
  // Base-most bottom-left front spike slightly angled
  drawCone(bx + 2, by + 29, bx - 1, by + 13, 8, true);

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = colBuf[i];
        continue;
      }
      const n1 = occ[i - 1], n2 = occ[i + 1], n3 = occ[i - size], n4 = occ[i + size];
      if (n1 || n2 || n3 || n4) {
        const woodAdj = n1 >= 2 || n2 >= 2 || n3 >= 2 || n4 >= 2;
        if (woodAdj) {
          sprite[i] = x + y > 164 ? outWD : outWM;
        } else {
          sprite[i] = (x + y > 180) ? outD : (y < 60 && x < 100) ? outL : outM;
        }
      }
    }
  }

  // Tight bounding box of sprite for blazing-fast rotation
  let sMinX = size, sMaxX = 0, sMinY = size, sMaxY = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (sprite[y * size + x]) {
        if (x < sMinX) sMinX = x;
        if (x > sMaxX) sMaxX = x;
        if (y < sMinY) sMinY = y;
        if (y > sMaxY) sMaxY = y;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : cream;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 4) {
      plot(cx - 1, cy - 1, cream); plot(cx + 1, cy - 1, cream);
      plot(cx - 1, cy + 1, cream); plot(cx + 1, cy + 1, cream);
      plot(cx - 2, cy - 2, white); plot(cx + 2, cy + 2, white);
      plot(cx + 2, cy - 2, white); plot(cx - 2, cy + 2, white);
    }
  }

  const pivX = 36, pivY = 128;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const lift = pulse(t, 3, 15, 19, 31);
    const ang = -0.115 * lift;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    const y0 = Math.max(4, sMinY - 12), y1 = Math.min(size - 5, sMaxY + 8);
    const x0 = Math.max(4, sMinX - 10), x1 = Math.min(size - 5, sMaxX + 8);

    for (let y = y0; y <= y1; y++) {
      const dy = y - pivY;
      const dstRow = y * size;
      for (let x = x0; x <= x1; x++) {
        const dx = x - pivX;
        const sx = Math.round(pivX + dx * ca + dy * sa);
        const sy = Math.round(pivY - dx * sa + dy * ca);
        if (sx >= sMinX && sx <= sMaxX && sy >= sMinY && sy <= sMaxY) {
          const col = sprite[sy * size + sx];
          if (col) data[dstRow + x] = col;
        }
      }
    }

    if (t >= 12 && t < 22) {
      const gx = Math.round(pivX + (98 - pivX) * ca - (18 - pivY) * sa);
      const gy = Math.round(pivY + (98 - pivX) * sa + (18 - pivY) * ca);
      shine(gx, gy, t >= 15 && t <= 18 ? 7 : 4);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return morningstar_hi;
},
function(){
const knuckleduster_hi = (() => {
  // メリケンサック　12fps・44コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const brassRamp = [
    hex("#3b1a14"), hex("#632b16"), hex("#8c4414"), hex("#b56414"),
    hex("#dc891a"), hex("#f5b126"), hex("#ffd44d"), hex("#ffeb8f"), hex("#fffbe0")
  ];
  const outD = hex("#261215"), outM = hex("#4d2218"), outL = hex("#7a3e18");
  const white = hex("#ffffff"), cream = hex("#fff4ba");

  // Pre-render thick extruded brass knuckles with 4 rounded arched finger holes + curved palm grip
  const hMap = new Float32Array(size * size);
  const occ = new Uint8Array(size * size);

  const holes = [
    { x: 38, y: 66, rx: 10.5, ry: 13.5 },
    { x: 66, y: 58, rx: 11, ry: 14 },
    { x: 94, y: 58, rx: 11, ry: 14 },
    { x: 122, y: 66, rx: 10.5, ry: 13.5 },
  ];

  // Signed distance to body silhouette (negative inside)
  function bodySDF(x, y) {
    // 4 outer finger arches
    let d = 1e9;
    for (const h of holes) {
      const ed = (Math.hypot((x - h.x) / (h.rx + 11.5), (y - h.y) / (h.ry + 11.5)) - 1) * 19;
      d = Math.min(d, ed);
    }
    // Lower arched palm bridge connecting outer rings
    const dx = (x - 80) / 56;
    const palmCy = 92 + dx * dx * 8;
    const palmHalfH = 18 - Math.abs(dx) * 4;
    if (Math.abs(x - 80) < 62) {
      const pd = Math.hypot((x - 80) / 60, (y - 96) / 30) - 1;
      const topCut = 82 - dx * dx * 10 - y; // hollow arched palm opening
      const lowerBar = Math.max(pd * 32, (y < 90 - dx * dx * 6) ? (90 - dx * dx * 6 - y) : -20);
      d = Math.min(d, lowerBar);
    }
    // Side pillar curves joining outer rings to palm grip
    for (const sx of [-1, 1]) {
      const x1 = 80 + sx * 51, y1 = 76;
      const x2 = 80 + sx * 38, y2 = 109;
      const lx = x2 - x1, ly = y2 - y1;
      const t = clamp(((x - x1) * lx + (y - y1) * ly) / (lx * lx + ly * ly), 0, 1);
      const sd = Math.hypot(x - (x1 + lx * t), y - (y1 + ly * t)) - 11.5;
      d = Math.min(d, sd);
    }
    // Curved bottom handle bar (bow shape)
    const bx = clamp(x, 42, 118);
    const barY = 118 - Math.pow((bx - 80) / 48, 2) * 11;
    const barD = Math.hypot(x - bx, y - barY) - 10.5;
    d = Math.min(d, barD);

    // Subtle flat knuckle striker bumps on top of each arch
    for (const h of holes) {
      const kx = (x - h.x) / 9;
      const ky = (y - (h.y - h.ry - 9)) / 6;
      d = Math.min(d, (Math.hypot(kx, ky) - 1) * 7);
    }

    // Punch out the 4 finger holes
    for (const h of holes) {
      const hd = (Math.hypot((x - h.x) / h.rx, (y - h.y) / h.ry) - 1) * 12;
      d = Math.max(d, -hd);
    }

    // Punch out lower palm cutout arch between rings and handle
    if (y > 74 && y < 110) {
      const archTop = 83 - Math.pow((x - 80) / 42, 2) * 5;
      const archBot = 107 - Math.pow((x - 80) / 46, 2) * 9;
      if (y > archTop && y < archBot && Math.abs(x - 80) < 38) {
        const inner = Math.hypot((x - 80) / 38, (y - 95) / 14) - 1;
        d = Math.max(d, -inner * 12);
      }
    }
    return d;
  }

  for (let y = 16; y < size - 16; y++) {
    for (let x = 10; x < size - 10; x++) {
      const d = bodySDF(x, y);
      if (d <= 0) {
        occ[y * size + x] = 1;
        // Rounded beveled thickness profile
        const h = Math.sqrt(clamp(-d / 8.5, 0, 1));
        hMap[y * size + x] = h;
      }
    }
  }

  // Paint extruded thickness side-edge (shifted slightly down to give 3D chunky brass depth)
  const baseBuf = new Uint32Array(size * size);
  const fullOcc = new Uint8Array(size * size);
  for (let y = 16; y < size - 12; y++) {
    for (let x = 10; x < size - 10; x++) {
      const i = y * size + x;
      if (occ[i]) {
        fullOcc[i] = 1;
        continue;
      }
      // Check above for extruded lower side wall
      for (let dz = 1; dz <= 6; dz++) {
        if (y - dz >= 0 && occ[(y - dz) * size + x]) {
          fullOcc[i] = 2; // side wall bronze shadow
          break;
        }
      }
    }
  }

  for (let y = 16; y < size - 12; y++) {
    for (let x = 10; x < size - 10; x++) {
      const i = y * size + x;
      const k = fullOcc[i];
      if (!k) continue;
      const dither = bayer[y & 3][x & 3] / 16 - 0.5;
      if (k === 2) {
        // Dark metallic brass lower rim / inner hole wall
        const litWall = (x < 72 && y < 102) ? 0.34 : 0.16;
        const rimShade = clamp(litWall - (y > 112 ? 0.08 : 0), 0, 1);
        baseBuf[i] = brassRamp[clamp(Math.floor(rimShade * 8 + dither * 0.35), 0, 4)];
        continue;
      }
      // Surface normal from height map
      const hx = (hMap[i + 1] - hMap[i - 1]) * 1.4;
      const hy = (hMap[i + size] - hMap[i - size]) * 1.4;
      const nLen = Math.hypot(-hx, -hy, 1.0);
      const nx = -hx / nLen, ny = -hy / nLen, nz = 1.0 / nLen;
      const diff = clamp(-0.46 * nx - 0.62 * ny + 0.64 * nz, 0, 1);
      const spec = Math.pow(clamp(-0.34 * nx - 0.52 * ny + 0.78 * nz, 0, 1), 14);
      // Anisotropic horizontal brushed metal sheen
      const sheen = Math.sin(y * 0.25 + x * 0.04) * 0.06;
      const verticalGrad = clamp(1.0 - (y - 36) / 100, 0, 1) * 0.28;
      // Subtle specular ring highlight at top arches
      let lum = clamp(0.16 + diff * 0.56 + spec * 0.45 + verticalGrad + sheen, 0, 1);
      // Slight cast darkening on lower inner palm bridge
      if (y > 106 && y < 118 && Math.abs(x - 80) < 35) lum *= 0.85;
      // Subtle crisp rim bevel catchlight
      if (hMap[i] > 0.35 && hMap[i] < 0.62 && ny < -0.25) lum = clamp(lum + 0.14, 0, 1);
      baseBuf[i] = brassRamp[clamp(Math.floor(lum * (brassRamp.length - 1) + dither * 0.40), 0, brassRamp.length - 1)];
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (fullOcc[i]) {
        sprite[i] = baseBuf[i];
        continue;
      }
      if (fullOcc[i - 1] || fullOcc[i + 1] || fullOcc[i - size] || fullOcc[i + size]) {
        sprite[i] = y > 108 ? outD : (y < 52 && x < 105) ? outL : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : cream;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 4) {
      plot(cx - 1, cy - 1, cream); plot(cx + 1, cy - 1, cream);
      plot(cx - 1, cy + 1, cream); plot(cx + 1, cy + 1, cream);
    }
  }

  const glintPts = [[38, 42], [66, 34], [94, 34], [122, 42]];

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const tip = pulse(t, 6, 17, 23, 34);
    const syScale = 1 - tip * 0.13;
    const cyMid = 84;

    for (let y = 16; y < size - 16; y++) {
      const sy = Math.round(cyMid + (y - cyMid) / syScale);
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 10; x < size - 10; x++) {
        const col = sprite[srcRow + x];
        if (col) data[dstRow + x] = col;
      }
    }

    if (t > 7 && t < 25) {
      const idx = clamp(Math.floor((t - 8) / 4), 0, 3);
      const [gx, gyBase] = glintPts[idx];
      const gy = Math.round(cyMid + (gyBase - cyMid) * syScale);
      shine(gx, gy, (t % 2) ? 6 : 4);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return knuckleduster_hi;
},
function(){
const huntingrifle_hi = (() => {
  // 猟銃　12fps・44コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }

  const steelRamp = [
    hex("#1c1c30"), hex("#2e3350"), hex("#475175"), hex("#6576a0"),
    hex("#8ba2cc"), hex("#b4cce8"), hex("#dcedfc"), hex("#ffffff")
  ];
  const woodRamp = [
    hex("#361518"), hex("#54221a"), hex("#78341c"), hex("#9c491e"),
    hex("#bf6422"), hex("#de852f"), hex("#f2ab55"), hex("#fbd08c")
  ];
  const brassRamp = [hex("#592f10"), hex("#9e5d18"), hex("#d99422"), hex("#f7c84d"), hex("#fff0a8")];
  const outD = hex("#181526"), outM = hex("#30334f"), outWD = hex("#261215");
  const white = hex("#ffffff"), ice = hex("#e6f4ff");

  // Diagonal axis from stock butt (28, 126) -> muzzle (138, 28)
  const x0 = 26, y0 = 126, x1 = 138, y1 = 28;
  const dxA = x1 - x0, dyA = y1 - y0;
  const lenA = Math.hypot(dxA, dyA);
  const ux = dxA / lenA, uy = dyA / lenA;   // along barrel upper-right
  const vx = -uy, vy = ux;                  // downward-right perpendicular

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const barrelMask = new Uint8Array(size * size);

  for (let y = 12; y < size - 12; y++) {
    for (let x = 12; x < size - 12; x++) {
      const rx = x - x0, ry = y - y0;
      const s = rx * ux + ry * uy;  // 0..149 along rifle
      const t = rx * vx + ry * vy;  // perpendicular (+ is down-right)
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // 1. Trigger guard loop (thin steel/brass oval hanging below receiver s=56..74)
      if (s > 51 && s < 78 && t > 2 && t < 24) {
        const gs = (s - 63) / 11.5;
        const gt = (t - 11.5) / 8.5;
        const gd = Math.hypot(gs, gt);
        if (gd > 0.72 && gd < 1.05 && t > 5) {
          occ[i] = 1;
          baseBuf[i] = steelRamp[gd > 0.9 ? 2 : 5];
          continue;
        }
        // Small curved brass trigger blade inside loop
        if (s > 60 && s < 64 && t > 6 && t < 15 && Math.abs(t - 6 - (s - 61) * 2.2) < 1.8) {
          occ[i] = 2;
          baseBuf[i] = brassRamp[3];
          continue;
        }
      }

      // 2. Front iron sight post near muzzle (no scope!)
      if (s >= 134 && s <= 140 && t >= -10 && t <= -4) {
        occ[i] = 1;
        baseBuf[i] = steelRamp[t < -7 ? 5 : 2];
        continue;
      }

      // 3. Long blued steel barrel (s=70..148)
      if (s >= 64 && s <= 148) {
        const bw = s < 86 ? 5.6 - (s - 64) * 0.06 : 4.2 - (s - 86) * 0.012;
        if (t >= -bw - 1 && t <= bw - 1) {
          const z = Math.sqrt(Math.max(0.05, 1 - Math.pow((t + 1) / (bw + 0.2), 2)));
          let lum = clamp(0.14 + (-(t + 1) / bw * 0.50 + z * 0.55), 0, 1);
          // Barrel band near fore-end tip
          if (Math.abs(s - 102) < 2.2) lum = lum > 0.4 ? 0.9 : 0.25;
          // Muzzle dark rim
          if (s > 144) lum *= 0.65;
          occ[i] = 1;
          barrelMask[i] = 1;
          baseBuf[i] = steelRamp[clamp(Math.floor(lum * 7 + d * 0.32), 0, 7)];
          continue;
        }
      }

      // 4. Steel breech receiver + bolt handle (s=48..74)
      if (s >= 47 && s <= 75) {
        const rwTop = -8.5 + (s < 56 ? (56 - s) * 0.25 : 0);
        const rwBot = 7.5;
        if (t >= rwTop && t <= rwBot) {
          const normT = (t - rwTop) / (rwBot - rwTop);
          let lum = clamp(0.20 + Math.sin(normT * Math.PI) * 0.56 - normT * 0.25, 0, 1);
          // Brass inlay accent line on receiver side
          if (s > 55 && s < 67 && Math.abs(t - 0) < 1.3) {
            occ[i] = 2;
            baseBuf[i] = brassRamp[clamp(Math.floor(lum * 4 + 1), 0, 4)];
            continue;
          }
          // Bolt lever knob
          if (s > 58 && s < 64 && t > -4 && t < 3 && Math.hypot(s - 61, t + 1) < 3) lum = 0.85;
          occ[i] = 1;
          barrelMask[i] = 1;
          baseBuf[i] = steelRamp[clamp(Math.floor(lum * 7 + d * 0.35), 0, 7)];
          continue;
        }
      }

      // 5. Walnut wooden fore-end under barrel (s=70..103)
      if (s >= 68 && s <= 104 && t >= 2.5 && t <= 11.2 - Math.max(0, s - 92) * 0.28) {
        const ft = (t - 2.5) / 8.5;
        const grain = smoothNoise(s * 0.08, t * 0.45);
        let lum = clamp(0.28 + Math.sin(ft * Math.PI) * 0.40 - ft * 0.26 + (grain - 0.5) * 0.28, 0, 1);
        occ[i] = 3;
        baseBuf[i] = woodRamp[clamp(Math.floor(lum * 7 + d * 0.38), 0, 7)];
        continue;
      }

      // 6. Broad walnut buttstock & curved wrist (s=0..56)
      if (s >= -2 && s <= 56) {
        // Buttplate wider at s=0..6, narrows cleanly to wrist around s=40..50
        let topE, botE;
        if (s < 32) {
          const p = s / 32;
          topE = -3.0 + p * 3.8;
          botE = 24.5 - p * 12.5;
        } else {
          const p = (s - 32) / 24;
          topE = 0.8 - p * 3.5;
          botE = 12.0 - p * 4.5 + Math.sin(p * Math.PI) * 2.5;
        }
        // Rounded curved butt end at s < 4
        if (s < 2 && t < topE + 3) continue;
        if (t >= topE && t <= botE) {
          // Metallic butt plate cap
          if (s <= 3.5) {
            occ[i] = 1;
            const norm = (t - topE) / (botE - topE);
            const lum = clamp(0.72 - norm * 0.48, 0.15, 0.9);
            baseBuf[i] = steelRamp[clamp(Math.floor(lum * 7 + d * 0.3), 0, 7)];
            continue;
          }
          const wt = (t - topE) / Math.max(1, botE - topE);
          // Flowing walnut wood grain curves
          const wave = Math.sin((t * 0.52 + smoothNoise(s * 0.06, t * 0.12) * 3.8) * 1.4);
          const grain = (wave * 0.5 + 0.5) * 0.24;
          let lum = clamp(0.24 + Math.sin(wt * Math.PI) * 0.38 - wt * 0.24 + grain, 0, 1);
          // Checkering diamonds on grip wrist (s=32..46)
          if (s > 33 && s < 46 && wt > 0.28 && wt < 0.78) {
            if (((Math.floor(s + t) & 1) === 0) && ((Math.floor(s - t) & 1) === 0)) lum -= 0.14;
          }
          occ[i] = 3;
          baseBuf[i] = woodRamp[clamp(Math.floor(lum * 7 + d * 0.4), 0, 7)];
        }
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        continue;
      }
      const n1 = occ[i - 1], n2 = occ[i + 1], n3 = occ[i - size], n4 = occ[i + size];
      if (n1 || n2 || n3 || n4) {
        const wAdj = n1 === 3 || n2 === 3 || n3 === 3 || n4 === 3;
        sprite[i] = wAdj ? outWD : (y > 85 ? outD : outM);
      }
    }
  }

  let sMinX = size, sMaxX = 0, sMinY = size, sMaxY = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (sprite[y * size + x]) {
        if (x < sMinX) sMinX = x;
        if (x > sMaxX) sMaxX = x;
        if (y < sMinY) sMinY = y;
        if (y > sMaxY) sMaxY = y;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const pivX = 36, pivY = 122;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const lift = pulse(t, 4, 15, 20, 36);
    const ang = -0.105 * lift;
    const dyOff = Math.round(3 * lift);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const glintS = 68 + (t - 8) * 6.4;

    const yA = Math.max(4, sMinY - 12), yB = Math.min(size - 5, sMaxY + 10);
    const xA = Math.max(4, sMinX - 8), xB = Math.min(size - 5, sMaxX + 10);

    for (let y = yA; y <= yB; y++) {
      const dy = y - dyOff - pivY;
      const dstRow = y * size;
      for (let x = xA; x <= xB; x++) {
        const dx = x - pivX;
        const sx = Math.round(pivX + dx * ca + dy * sa);
        const sy = Math.round(pivY - dx * sa + dy * ca);
        if (sx >= sMinX && sx <= sMaxX && sy >= sMinY && sy <= sMaxY) {
          const si = sy * size + sx;
          let col = sprite[si];
          if (!col) continue;
          if (t >= 9 && t <= 21 && barrelMask[si]) {
            const sLocal = (sx - x0) * ux + (sy - y0) * uy;
            if (Math.abs(sLocal - glintS) < 4.5) {
              col = Math.abs(sLocal - glintS) < 2.2 ? white : ice;
            }
          }
          data[dstRow + x] = col;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return huntingrifle_hi;
},
function(){
const cartridge_hi = (() => {
  // 銃弾　12fps・36コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const copperRamp = [
    hex("#36151c"), hex("#5e221b"), hex("#8c3719"), hex("#bc541c"),
    hex("#e37829"), hex("#f7a452"), hex("#ffcf8f"), hex("#fff4cf")
  ];
  const brassRamp = [
    hex("#4a2114"), hex("#7a3c12"), hex("#b36614"), hex("#e0991c"),
    hex("#fac832"), hex("#ffe56e"), hex("#fff5b8"), hex("#ffffff")
  ];
  const outD = hex("#261218"), outM = hex("#522618");

  // Axis from base (36, 124) pointing upper-right to tip (126, 34) -> 45 deg
  const cx0 = 81, cy0 = 79;
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2; // along length toward tip (+s)
  const vx = Math.SQRT1_2, vy = Math.SQRT1_2;  // across cylinder (+u)

  // Radius profile of cartridge (s from -76 base to +76 tip)
  function profile(s) {
    if (s < -75 || s > 76) return null;
    if (s < -67) return { r: 27.5, mat: 2 };      // heavy base rim
    if (s < -61) return { r: 22.4, mat: 2 };      // extractor groove recess
    if (s < 12) return { r: 26.8 - (s + 61) * 0.028, mat: 2 }; // tapered brass body
    if (s < 27) {
      // Bottle-neck shoulder curve
      const p = (s - 12) / 15;
      const sm = p * p * (3 - 2 * p);
      return { r: 24.75 - sm * 6.0, mat: 2 };
    }
    if (s < 37) return { r: 18.8, mat: 2 };       // brass neck
    if (s < 41) return { r: 17.4, mat: 0 };       // dark crimping seam
    // Copper ogive bullet tip (s=41..76)
    const p = (s - 41) / 35;
    const ogive = Math.pow(Math.max(0, 1 - Math.pow(p, 1.65)), 0.62);
    return { r: 17.5 * ogive, mat: 1 };
  }

  // Store local cylindrical coordinates for ultra-fast rolling specular band animation!
  const occ = new Uint8Array(size * size);
  const matBuf = new Uint8Array(size * size);
  const sBuf = new Float32Array(size * size);
  const uNormBuf = new Float32Array(size * size);
  const endRimBuf = new Uint8Array(size * size);

  for (let y = 8; y < size - 8; y++) {
    for (let x = 8; x < size - 8; x++) {
      const rx = x - cx0, ry = y - cy0;
      const s = rx * ux + ry * uy;
      const u = rx * vx + ry * vy;
      const p = profile(s);
      if (!p) continue;
      // Add slight perspective oval foreshortening on base bottom edge
      const baseTilt = s < -57 ? 0 : 0;
      const effR = p.r + baseTilt;
      if (Math.abs(u) <= effR) {
        const i = y * size + x;
        occ[i] = 1;
        matBuf[i] = p.mat;
        sBuf[i] = s;
        uNormBuf[i] = effR > 0.2 ? u / effR : 0;
        if (s > -70 && s < -65) endRimBuf[i] = 1;
      }
      // Small visible dark rounded base cap oval at s=-75
      const bd = Math.hypot((s + 74.0) / 7.5, u / 27.2);
      if (bd <= 1.0 && s <= -69) {
        const i = y * size + x;
        occ[i] = 1;
        matBuf[i] = 3; // dark recessed base face
        sBuf[i] = s;
        uNormBuf[i] = u / 27.2;
      }
    }
  }

  // Build outline mask + static coordinate pixels
  const outlineMask = new Uint8Array(size * size);
  const activeIdx = [];
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        activeIdx.push(i);
      } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        outlineMask[i] = y > 90 || x > 92 ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    // Rolling specular band shifts smoothly across the cartridge's curved flank
    const bandPos = -0.52 + 0.42 * (1 - Math.cos(t * Math.PI / 18));
    const bandTip = -0.45 + 0.36 * (1 - Math.cos(t * Math.PI / 18));

    for (let k = 0; k < activeIdx.length; k++) {
      const i = activeIdx[k];
      const x = i % size, y = (i / size) | 0;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const mat = matBuf[i];
      if (mat === 0) {
        data[i] = hex("#36151c");
        continue;
      }
      const un = uNormBuf[i];
      const s = sBuf[i];
      if (mat === 3) {
        // Dark metallic base cap
        const rim = Math.abs(un) > 0.72 ? 2 : 1;
        data[i] = brassRamp[clamp(rim - (un > 0 ? 1 : 0), 0, 2)];
        continue;
      }
      const z = Math.sqrt(Math.max(0.05, 1 - un * un));
      // Key lighting from upper-left (-u) plus moving rolling reflection band
      let diff = clamp(0.28 - un * 0.42 + z * 0.40, 0, 1);
      // Warm rim bounce on shaded lower-right side
      if (un > 0.65) diff = clamp(diff + (un - 0.65) * 0.45, 0, 1);

      // Extractor groove darkened ring
      if (s >= -67 && s < -61) diff *= 0.42;
      // Shoulder slope shading
      if (s >= 12 && s < 27) diff = clamp(diff + 0.08 * (1 - Math.abs(un)), 0, 1);
      // Fine brass brushing micro-lines
      const brush = ((Math.floor(s * 1.1) & 1) ? 0.03 : -0.02);
      const bCenter = mat === 1 ? bandTip : bandPos;
      const bandDist = Math.abs(un - bCenter);
      const spec = Math.exp(-(bandDist * bandDist) / (mat === 1 ? 0.045 : 0.032));
      const specSharp = bandDist < (mat === 1 ? 0.09 : 0.075) ? 0.24 : 0;

      let lum = clamp(diff + spec * 0.54 + specSharp + brush, 0, 1);
      if (endRimBuf[i] && un < 0.2) lum = clamp(lum + 0.16, 0, 1);
      const ramp = mat === 1 ? copperRamp : brassRamp;
      data[i] = ramp[clamp(Math.floor(lum * (ramp.length - 1) + d * 0.36), 0, ramp.length - 1)];
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const o = outlineMask[row + x];
        if (o) data[row + x] = o === 2 ? outD : outM;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cartridge_hi;
},
function(){
const chalice_hi = (() => {
  // 聖杯　12fps・48コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const goldRamp = [
    hex("#4d2016"), hex("#783614"), hex("#a85814"), hex("#d68316"),
    hex("#f2b01e"), hex("#ffd442"), hex("#ffeb80"), hex("#fff7bd"), hex("#ffffff")
  ];
  const rubyRamp = [
    hex("#450920"), hex("#7a102f"), hex("#b51833"), hex("#eb2f42"),
    hex("#ff666b"), hex("#ffaba8"), hex("#ffffff")
  ];
  const outD = hex("#2e1318"), outM = hex("#5c2614"), outL = hex("#8a4616");
  const white = hex("#ffffff"), warmW = hex("#fff6c4");

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const cx = 80;

  // Profile radius of chalice exterior (y = 26..137)
  function cupRadius(y) {
    if (y < 24 || y > 138) return -1;
    // Wide flared goblet bowl: y=26..88
    if (y <= 88) {
      const t = (y - 26) / 62;
      if (t < 0.08) return 49 - (0.08 - t) * 40;
      if (t < 0.50) return 46 - Math.pow((t - 0.08) / 0.42, 1.4) * 5;
      return 41 * Math.cos(((t - 0.50) / 0.50) * 1.24) + 1;
    }
    // Short stem with prominent decorative knop (y=88..112)
    if (y <= 112) {
      const kn = Math.sin(clamp((y - 90) / 16, 0, 1) * Math.PI);
      return 10.5 + kn * 9.5;
    }
    // Broad domed circular base foot (y=112..136)
    const bt = (y - 112) / 24;
    if (bt < 0.72) return 12 + Math.pow(bt / 0.72, 0.72) * 32;
    return 44 - (bt - 0.72) / 0.28 * 4;
  }

  for (let y = 18; y < size - 14; y++) {
    const rad = cupRadius(y);
    if (rad <= 0) continue;
    for (let x = cx - 55; x <= cx + 55; x++) {
      const dx = x - cx;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Top rim ellipse opening (hollow golden interior, NO liquid!)
      const ellTop = Math.hypot(dx / 49, (y - 31) / 11);
      if (y <= 43 && ellTop <= 1.0) {
        occ[i] = 1;
        // Inner curved wall of goblet (lit right side, shadowed left side inside cup)
        const inNorm = dx / 45;
        let inLum = clamp(0.16 + Math.max(0, inNorm) * 0.48 + (y - 22) * 0.015, 0, 0.72);
        // Thick bright top golden lip border
        if (ellTop > 0.80) inLum = y < 32 ? 0.86 - Math.abs(inNorm) * 0.16 : 0.78 - inNorm * 0.20;
        baseBuf[i] = goldRamp[clamp(Math.floor(inLum * 8 + d * 0.35), 0, 8)];
        continue;
      }

      if (Math.abs(dx) > rad) continue;
      // Curve base front lip ellipse
      if (y > 130) {
        const bEll = Math.hypot(dx / 44, (y - 129) / 10);
        if (bEll > 1.02) continue;
      }

      occ[i] = 1;
      const un = dx / Math.max(1, rad);
      const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
      // Classic ornate gold metallic reflection: bright left highlight, deep amber midband, warm right bounce
      const refl = Math.cos((un + 0.36) * 2.9);
      let lum = 0.26 + Math.max(0, refl) * 0.52 + (un > 0.55 ? (un - 0.55) * 0.42 : 0) + nz * 0.16;
      // Horizontal embossed moldings at rim, cup base, knop, and base edge
      if (y >= 41 && y <= 45) lum += (y === 42 || y === 43) ? 0.18 : -0.22;
      if (y >= 86 && y <= 91) lum *= 0.65;
      if (y >= 95 && y <= 103) {
        // Knop bead ridge highlights
        const ky = (y - 99) / 4;
        lum += (1 - ky * ky) * 0.22;
      }
      if (y >= 111 && y <= 114) lum *= 0.68;
      if (y >= 124 && y <= 128) lum += 0.16;
      if (y > 131) lum -= 0.24;
      // Extra warm bounce light around upper-right rim
      if (y < 60 && un < -0.45 && un > -0.78) lum += 0.16;

      baseBuf[i] = goldRamp[clamp(Math.floor(clamp(lum, 0, 1) * 8 + d * 0.36), 0, 8)];
    }
  }

  // Faceted oval ruby gem + raised golden bezel set cleanly on center front of cup
  const gx = cx, gy = 63, grx = 13, gry = 16;
  for (let y = gy - gry - 4; y <= gy + gry + 4; y++) {
    for (let x = gx - grx - 4; x <= gx + grx + 4; x++) {
      const dx = (x - gx) / grx, dy = (y - gy) / gry;
      const dist = Math.hypot(dx, dy);
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (dist > 1.24) continue;
      if (dist > 1.0) {
        // Bezel rim setting
        const bLit = clamp(0.62 - (dx + dy) * 0.32, 0.1, 0.95);
        occ[i] = 2;
        baseBuf[i] = goldRamp[clamp(Math.floor(bLit * 8 + d * 0.3), 0, 8)];
      } else {
        // Faceted glowing ruby interior
        occ[i] = 3;
        const inner = Math.hypot(dx, dy);
        // Facet step angles
        let rLum = 0.38 - (dx * 0.32 + dy * 0.28);
        if (inner > 0.72) rLum -= 0.18;
        // Bottom caustic ruby glow
        if (dy > 0.28 && inner < 0.85) rLum += 0.36 * (dy - 0.28);
        // Upper-left crisp white specular glint
        if (Math.hypot((dx + 0.34) * 1.4, (dy + 0.36) * 1.1) < 0.30) rLum = 0.98;
        else if (Math.hypot((dx + 0.26) * 1.3, (dy + 0.24) * 1.2) < 0.44) rLum += 0.25;
        baseBuf[i] = rubyRamp[clamp(Math.floor(clamp(rLum, 0, 1) * 6 + d * 0.35), 0, 6)];
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 120 ? outD : y < 44 ? outL : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function span(x, y, w, c) {
    for (let i = 0; i < w; i++) plot(x + i, y, c);
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.55) ? white : warmW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
    if (r >= 4) {
      plot(px - 1, py - 1, warmW); plot(px + 1, py - 1, warmW);
      plot(px - 1, py + 1, warmW); plot(px + 1, py + 1, warmW);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 48;
    // Traveling reflection along wide golden rim -> ruby sparkle -> travels down stem & base
    if (t < 16) {
      const rx = Math.round(42 + t * 5.0);
      const ry = Math.round(41 - Math.pow((rx - cx) / 48, 2) * 3);
      span(rx - 3, ry, 7, white);
      span(rx - 2, ry - 1, 5, warmW);
      span(rx - 2, ry + 1, 5, warmW);
    }
    if (t > 12 && t < 26) {
      const r = Math.round(9 * pulse(t, 12, 17, 19, 26));
      if (r >= 2) shine(gx - 4, gy - 5, r);
    }
    if (t > 22 && t < 39) {
      const ty = Math.round(88 + (t - 22) * 2.8);
      const tx = ty > 112 ? Math.round(cx - (ty - 112) * 1.15) : cx - 4;
      span(tx - 3, ty, 7, warmW);
      span(tx - 2, ty + 1, 5, white);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chalice_hi;
},
function(){
const emerald_hi = (() => {
  // エメラルド　12fps・44コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const emRamp = [
    hex("#04262b"), hex("#044a3d"), hex("#026e49"), hex("#049656"),
    hex("#16bd6c"), hex("#47de8b"), hex("#8df5ad"), hex("#caffd8"), hex("#ffffff")
  ];
  const outD = hex("#091e24"), outM = hex("#0b4238"), outL = hex("#187856");
  const white = hex("#ffffff"), mintW = hex("#dcffe6"), mintL = hex("#a4ffbe");

  // Octagonal emerald-cut stepped facets (vertical rectangle with chamfered corners)
  const cx = 80, cy = 80;
  function octDist(x, y, rx, ry, ch) {
    const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
    const dBox = Math.max(ax - rx, ay - ry);
    const dChamfer = ((ax + ay) - (rx + ry - ch)) * Math.SQRT1_2;
    return Math.max(dBox, dChamfer);
  }

  const occ = new Uint8Array(size * size);
  const tableMask = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  for (let y = 10; y < size - 10; y++) {
    for (let x = 16; x < size - 16; x++) {
      const dOuter = octDist(x, y, 48, 63, 21);
      if (dOuter > 0) continue;
      const i = y * size + x;
      occ[i] = 1;

      const dMid = octDist(x, y, 36, 48, 16);
      const dTable = octDist(x, y, 24, 34, 11);
      const dx = x - cx, dy = y - cy;
      const ax = Math.abs(dx), ay = Math.abs(dy);
      const dither = bayer[y & 3][x & 3] / 16 - 0.5;

      if (dTable <= 0) {
        // Clear luminous flat emerald table with internal pavilion facet reflections
        tableMask[i] = 1;
        const diag1 = (dx * 0.72 + dy * 0.65);
        const diag2 = (dx * 0.58 - dy * 0.78);
        let lum = 0.54 - (dx * 0.004 + dy * 0.004);
        // Subtle crisp angled internal crystal planes
        if (diag1 < -14) lum = 0.80 - (diag1 + 14) * 0.004;
        else if (diag1 < -4) lum = 0.68;
        else if (diag1 > 16) lum = 0.42;
        if (diag2 < -18 && dy > 10) lum = 0.30;
        if (dx < -4 && dy < -10 && dx > -16) lum = 0.90;
        // Edge crisp inner border glint
        if (dTable > -1.8) lum = dx + dy < 0 ? 0.92 : 0.34;
        // Pavilion star cross line hints visible through transparent green
        if (Math.abs(dx * 0.85 + dy * 0.52) < 1.2 || Math.abs(dx * 0.85 - dy * 0.52) < 1.2) lum += 0.06;
        baseBuf[i] = emRamp[clamp(Math.floor(lum * 8 + dither * 0.32), 0, 8)];
      } else {
        // Step-cut outer & inner crown bevels (top, bottom, left, right, 4 corner trapezoids)
        const isInner = dMid <= 0;
        // Determine facet normal sector
        const nx = dx / 48, ny = dy / 63;
        const sumN = Math.abs(nx) + Math.abs(ny);
        let sector = 0; // 0=T,1=B,2=L,3=R,4=TL,5=TR,6=BL,7=BR
        const diagT = Math.abs(ax - (ay * 0.76)) < 14;
        if (ax > 26 && ay > 40 && Math.abs(Math.abs(ax / 48) - Math.abs(ay / 63)) < 0.25) {
          sector = dy < 0 ? (dx < 0 ? 4 : 5) : (dx < 0 ? 6 : 7);
        } else if (Math.abs(ay / 63) > Math.abs(ax / 48)) {
          sector = dy < 0 ? 0 : 1;
        } else {
          sector = dx < 0 ? 2 : 3;
        }
        // Flat bright/dark stepped emerald planes matching classic emerald cut
        const outerVals = [0.68, 0.14, 0.82, 0.26, 0.96, 0.52, 0.58, 0.10];
        const innerVals = [0.36, 0.64, 0.58, 0.42, 0.76, 0.28, 0.20, 0.38];
        let lum = isInner ? innerVals[sector] : outerVals[sector];
        // Subtle gradient across each facet plane for crystalline depth
        lum += (isInner ? -dy * 0.002 + dx * 0.001 : dx * -0.002 - dy * 0.002);
        // Razor-sharp step bevel ridge highlights & dark seams
        if (Math.abs(dMid) < 1.3) lum = (sector === 0 || sector === 2 || sector === 4) ? 0.92 : 0.16;
        if (Math.abs(ax - ay * 0.76) < 1.0 && Math.abs(dTable) > 0) lum -= 0.08;
        baseBuf[i] = emRamp[clamp(Math.floor(clamp(lum, 0, 1) * 8 + dither * 0.28), 0, 8)];
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = (x + y > 180) ? outD : (x + y < 120) ? outL : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.55) ? white : mintW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
    if (r >= 5) {
      plot(px - 1, py - 1, mintW); plot(px + 1, py - 1, mintW);
      plot(px - 1, py + 1, mintW); plot(px + 1, py + 1, mintW);
      plot(px - 2, py - 2, white); plot(px + 2, py - 2, white);
      plot(px - 2, py + 2, white); plot(px + 2, py + 2, white);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 44;
    if (t >= 3 && t < 22) {
      const shift = (t - 4) * 5.2 - 36;
      for (let y = 44; y <= 116; y++) {
        const row = y * size;
        for (let x = 54; x <= 106; x++) {
          const i = row + x;
          if (!tableMask[i]) continue;
          const d = (x - cx) + (y - cy) * 0.52 - shift;
          if (d >= 0 && d <= 12) {
            data[i] = d < 5 ? mintW : mintL;
          }
        }
      }
    }
    if (t >= 14 && t < 31) {
      const r = Math.round(12 * pulse(t, 14, 19, 21, 31));
      if (r >= 2) shine(51, 36, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return emerald_hi;
},
function(){
const keyhole_hi = (() => {
  // 鍵穴　12fps・40コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const brassRamp = [
    hex("#3d1c16"), hex("#662e14"), hex("#8f4714"), hex("#b86814"),
    hex("#de8f1a"), hex("#f5b828"), hex("#ffd84f"), hex("#ffed94"), hex("#fffbd4")
  ];
  const holeRamp = [
    hex("#120d1c"), hex("#1c1526"), hex("#36201f"), hex("#784018"),
    hex("#c9811e"), hex("#ffcb45"), hex("#fff3ad")
  ];
  const outD = hex("#261215"), outM = hex("#522618"), outL = hex("#854718");

  const cx = 80, cy = 80;
  const occ = new Uint8Array(size * size);
  const holeMask = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  // Pointed shield/diamond-ended brass escutcheon plate
  function plateSDF(x, y) {
    const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
    // Tapered hexagonal/pointed-top-and-bottom plate
    const sideX = ax - 47;
    const topSlope = (ax * 0.56 + ay - 65) * 0.87;
    return Math.max(sideX, topSlope, ay - 65);
  }

  // Classic keyhole shape (round top + flared trapezoid bottom)
  function holeSDF(x, y) {
    const dx = x - cx;
    const circ = Math.hypot(dx, y - 64) - 16.5;
    if (y >= 68 && y <= 107) {
      const t = (y - 68) / 39;
      const halfW = 8.5 + t * 7.5;
      const slot = Math.max(Math.abs(dx) - halfW, y - 107);
      return Math.min(circ, slot);
    }
    return circ;
  }

  const rivets = [[80, 32], [80, 128]];

  for (let y = 10; y < size - 10; y++) {
    for (let x = 24; x < size - 24; x++) {
      const pd = plateSDF(x, y);
      if (pd > 0) continue;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const hd = holeSDF(x, y);

      if (hd <= 0) {
        // Dark interior keyhole depth
        occ[i] = 2;
        holeMask[i] = 1;
        baseBuf[i] = holeRamp[hd < -4 ? 0 : 1];
        continue;
      }

      occ[i] = 1;
      // Stepped chamfer bevel around outer edge + inner chamfer wall around keyhole
      let lum = 0.54 - ((x - cx) * 0.004 + (y - cy) * 0.004);
      // Anisotropic brass grain
      lum += Math.sin(y * 0.24) * 0.04;

      if (pd > -9) {
        // Outer raised beveled frame
        const nx = (plateSDF(x + 1, y) - plateSDF(x - 1, y)) * 0.5;
        const ny = (plateSDF(x, y + 1) - plateSDF(x, y - 1)) * 0.5;
        lum = clamp(0.46 - nx * 0.42 - ny * 0.48, 0, 1);
        if (pd > -2.5 && (nx + ny) < 0) lum += 0.22;
      } else if (pd > -13 && pd <= -9) {
        // Crisp inset groove step
        lum *= 0.62;
      } else if (hd < 8.5) {
        // Inner sloped metallic lip surrounding keyhole cutout
        const hx = (holeSDF(x + 1, y) - holeSDF(x - 1, y)) * 0.5;
        const hy = (holeSDF(x, y + 1) - holeSDF(x, y - 1)) * 0.5;
        // Opposite slope: catches light on right/bottom side of cutout!
        lum = clamp(0.48 + hx * 0.48 + hy * 0.42, 0, 1);
      } else {
        // Decorative upper-left brass sheen band on flat plate
        const sheen = Math.exp(-Math.pow((x - 56) + (y - 68) * 0.6, 2) / 360);
        lum = clamp(lum + sheen * 0.24, 0, 1);
      }

      // Top & bottom small brass mounting screw rivets
      for (const [rx, ry] of rivets) {
        const rd = Math.hypot(x - rx, y - ry);
        if (rd < 5.5) {
          if (rd > 4.2) lum = 0.18;
          else {
            lum = clamp(0.68 - (x - rx) * 0.08 - (y - ry) * 0.08, 0.2, 0.96);
            if (Math.abs((x - rx) * 0.8 + (y - ry) * 0.6) < 0.8 && rd < 3.6) lum = 0.12;
          }
        }
      }

      baseBuf[i] = brassRamp[clamp(Math.floor(clamp(lum, 0, 1) * 8 + d * 0.35), 0, 8)];
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 || x > 118 ? outD : y < 44 ? outL : outM;
      }
    }
  }

  const holeIdx = [];
  for (let i = 0; i < size * size; i++) {
    if (holeMask[i]) holeIdx.push(i);
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 40;
    // Warm narrow golden light beam passes from right to left deep behind the keyhole
    const beamX = 112 - t * 1.95;
    if (beamX > 46 && beamX < 114) {
      for (let k = 0; k < holeIdx.length; k++) {
        const i = holeIdx[k];
        const x = i % size, y = (i / size) | 0;
        const d = Math.abs((x + (y - 80) * 0.22) - beamX);
        if (d < 9.5) {
          const dith = bayer[y & 3][x & 3] / 16 - 0.5;
          const intensity = clamp(1 - d / 9.5 + dith * 0.16, 0, 1);
          const ci = clamp(Math.floor(intensity * (holeRamp.length - 1)), 0, holeRamp.length - 1);
          data[i] = holeRamp[ci];
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return keyhole_hi;
},
function(){
const woodenstake_hi = (() => {
  // 木の杭　12fps・36コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }

  const barkRamp = [
    hex("#301518"), hex("#52231a"), hex("#78371e"), hex("#9e4f23"),
    hex("#c46c2b"), hex("#e39040"), hex("#f2b46b")
  ];
  const cutRamp = [
    hex("#6b361e"), hex("#9c582b"), hex("#c9813f"), hex("#ebb063"),
    hex("#ffd98f"), hex("#fff2c2")
  ];
  const outD = hex("#261215"), outM = hex("#4c241b");

  // Axis from lower-left tip (28, 132) to upper-right flat cut center (120, 40)
  const tx0 = 28, ty0 = 132;
  const cxTop = 120, cyTop = 40;
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2; // toward upper-right flat end
  const vx = Math.SQRT1_2, vy = Math.SQRT1_2;  // perpendicular down-right

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  const halfW = 27;
  const stakeLen = 130;

  for (let y = 10; y < size - 10; y++) {
    for (let x = 10; x < size - 10; x++) {
      const rx = x - tx0, ry = y - ty0;
      const s = rx * ux + ry * uy; // 0 = sharp tip, ~130 = flat saw-cut top
      const u = rx * vx + ry * vy;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Top saw-cut circular end face angled toward viewer/right-top
      const topDist = Math.hypot((s - stakeLen) / 16, u / halfW);
      if (topDist <= 1.0) {
        occ[i] = 2;
        const rr = Math.hypot((s - stakeLen) / 14.5, u / 24.5);
        // Concentric growth rings + wood fiber radial crack
        const ring = Math.sin(rr * 21 + smoothNoise(s * 0.2, u * 0.2) * 1.8) * 0.5 + 0.5;
        let lum = 0.58 + ring * 0.22 - rr * 0.22;
        if (Math.abs(u - (s - stakeLen) * 0.3) < 0.9 && rr < 0.72 && rr > 0.1) lum -= 0.42;
        if (rr > 0.85) lum -= 0.30; // outer bark rim edge
        baseBuf[i] = cutRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.36), 0, 5)];
        continue;
      }

      if (s < 0 || s > stakeLen) continue;

      // Tapered carved tip section (s = 0..48) vs bark shaft (s = 48..130)
      const carveEnd = 50 + Math.sin(u * 0.30) * 4.5;
      const maxU = s < 50 ? halfW * Math.pow(s / 50, 0.92) : halfW;
      if (Math.abs(u) > maxU) continue;

      occ[i] = 1;
      const un = maxU > 0.5 ? u / maxU : 0;
      const z = Math.sqrt(Math.max(0.05, 1 - un * un));

      if (s < carveEnd) {
        // Freshly whittled pale heartwood bevel facets!
        const facet = un < -0.2 ? 0.86 : un < 0.35 ? 0.62 : 0.30;
        const grain = (smoothNoise(s * 0.14, u * 0.52) - 0.5) * 0.18;
        let lum = clamp(facet + grain - (1 - s / 44) * 0.08, 0, 1);
        // Subtle chip notch along carved shoulder
        if (Math.abs(s - carveEnd) < 3.0) lum -= 0.22;
        baseBuf[i] = cutRamp[clamp(Math.floor(lum * 5 + d * 0.36), 0, 5)];
      } else {
        // Rough warm brown bark with vertical bark fissures and grain
        const ridge = smoothNoise(s * 0.055, u * 0.40);
        const fine = smoothNoise(s * 0.18, u * 0.90);
        const fissure = Math.abs(Math.sin(u * 0.45 + ridge * 2.2));
        let lum = clamp(0.18 + (-un * 0.38 + z * 0.42) + (ridge - 0.5) * 0.24 + (fine - 0.5) * 0.14, 0, 1);
        if (fissure < 0.16) lum -= 0.20;
        // Shadow right below cut edge overhang
        if (s > stakeLen - 4) lum -= 0.12;
        baseBuf[i] = barkRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.42), 0, 6)];
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = (x + y > 170) ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const strike = pulse(t, 3, 6, 7, 10) + 1.3 * pulse(t, 10, 12, 14, 22);
    const shift = Math.round(7.0 * strike); // double hammering thrust down-left

    for (let y = 6; y < size - 6; y++) {
      const sy = y - shift;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 6; x < size - 6; x++) {
        const sx = x + shift;
        if (sx < 0 || sx >= size) continue;
        const col = sprite[srcRow + sx];
        if (col) data[dstRow + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woodenstake_hi;
},
function(){
const twentysideddie_hi = (() => {
  // 二十面ダイス　12fps・48コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Blue-violet gemstone resin palette matching twentysideddie_16bit
  const facetRamps = [
    hex("#1c173d"), hex("#2c2563"), hex("#43358f"), hex("#5e47bf"),
    hex("#7b5de6"), hex("#9d80ff"), hex("#c2b0ff"), hex("#e3dcff"), hex("#ffffff")
  ];
  const cyanRamp = [hex("#133a8a"), hex("#1c66cf"), hex("#359bf7"), hex("#78ccff"), hex("#c9ecff")];
  const goldRamp = [hex("#6b3618"), hex("#bd7616"), hex("#f5b822"), hex("#ffe578"), hex("#fffbd4")];
  const outD = hex("#181533"), outM = hex("#2e2961");
  const white = hex("#ffffff"), ice = hex("#e8f2ff");

  // True 3D regular icosahedron vertices & faces projected cleanly!
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ];
  const verts = rawVerts.map(v => {
    const l = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
  });
  const faces = [
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]
  ];
  // Distinct golden pip counts/dots per face (1..5 stylized dots, NO numerals!)
  const facePipCount = [3, 1, 2, 4, 5, 2, 1, 3, 2, 4, 1, 2, 3, 5, 4, 3, 2, 1, 4, 2];

  const cx = 80, cy = 82, rad = 60;
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Build triangular rasterizer with beveled crisp edges + golden pip dots
  function drawTri(p0, p1, p2, normal, faceIdx, pipCount) {
    const area = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (p1[1] - p0[1]);
    if (Math.abs(area) < 0.001) return;

    const minX = Math.max(4, Math.floor(Math.min(p0[0], p1[0], p2[0])));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
    const minY = Math.max(4, Math.floor(Math.min(p0[1], p1[1], p2[1])));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(p0[1], p1[1], p2[1])));

    // Flat directional lighting (key top-left-front)
    const diff = clamp(-0.46 * normal[0] - 0.56 * normal[1] + 0.68 * normal[2], 0, 1);
    const spec = Math.pow(clamp(-0.34 * normal[0] - 0.44 * normal[1] + 0.82 * normal[2], 0, 1), 10);
    const isCyan = (normal[0] < -0.35 && normal[1] < 0.25) || faceIdx % 7 === 1;
    const baseVal = 0.14 + diff * 0.66 + spec * 0.28;
    const invA = 1 / area;

    // Precompute pip UV coordinates in barycentric space
    const pips = [];
    if (pipCount === 1) pips.push([0.333, 0.333]);
    else if (pipCount === 2) { pips.push([0.24, 0.52]); pips.push([0.52, 0.24]); }
    else if (pipCount === 3) { pips.push([0.22, 0.56]); pips.push([0.56, 0.22]); pips.push([0.333, 0.333]); }
    else if (pipCount === 4) { pips.push([0.24, 0.24]); pips.push([0.52, 0.24]); pips.push([0.24, 0.52]); pips.push([0.40, 0.40]); }
    else { pips.push([0.20, 0.20]); pips.push([0.56, 0.20]); pips.push([0.20, 0.56]); pips.push([0.35, 0.35]); pips.push([0.46, 0.38]); }

    for (let y = minY; y <= maxY; y++) {
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const w0 = ((p1[0] - x) * (p2[1] - y) - (p2[0] - x) * (p1[1] - y)) * invA;
        const w1 = ((p2[0] - x) * (p0[1] - y) - (p0[0] - x) * (p2[1] - y)) * invA;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;

        const minW = Math.min(w0, w1, w2);
        const dith = bayer[y & 3][x & 3] / 16 - 0.5;
        let lum = baseVal + (w0 * 0.08 - w2 * 0.06);
        let col;

        // Crisp beveled ridge highlights / inner crease lines between triangles
        if (minW < 0.045) {
          col = diff > 0.48 ? (isCyan ? cyanRamp[4] : facetRamps[7]) : outM;
        } else {
          // Subtle golden pip dots on front-facing triangles
          let hitPip = false;
          if (normal[2] > 0.38) {
            for (let pi = 0; pi < pips.length; pi++) {
              const pu = pips[pi][0], pv = pips[pi][1];
              const px = pu * p0[0] + pv * p1[0] + (1 - pu - pv) * p2[0];
              const py = pu * p0[1] + pv * p1[1] + (1 - pu - pv) * p2[1];
              const pd = Math.hypot(x - px, y - py);
              if (pd < 3.6) {
                hitPip = true;
                col = pd > 2.6 ? goldRamp[0] : (x < px && y < py ? goldRamp[4] : pd < 1.8 ? goldRamp[3] : goldRamp[2]);
                break;
              }
            }
          }
          if (!hitPip) {
            if (isCyan) {
              col = cyanRamp[clamp(Math.floor(clamp(lum, 0, 1) * 4 + dith * 0.38), 0, 4)];
            } else {
              col = facetRamps[clamp(Math.floor(clamp(lum, 0, 1) * 8 + dith * 0.38), 0, 8)];
            }
          }
        }
        data[row + x] = col;
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : ice;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const turn = pulse(t, 4, 20, 24, 42);
    // Smooth 3D roll around tilted axis so facets visibly flip & light shifts!
    const ry = 0.28 + turn * 1.18;
    const rx = 0.36 + Math.sin(turn * Math.PI) * 0.24;
    const hop = -Math.round(6 * Math.sin(turn * Math.PI));

    const cyA = Math.cos(ry), syA = Math.sin(ry);
    const cxA = Math.cos(rx), sxA = Math.sin(rx);

    const rotV = verts.map(v => {
      const x1 = v[0] * cyA + v[2] * syA;
      const z1 = -v[0] * syA + v[2] * cyA;
      const y2 = v[1] * cxA - z1 * sxA;
      const z2 = v[1] * sxA + z1 * cxA;
      return [x1, y2, z2];
    });
    const projV = rotV.map(v => [cx + v[0] * rad, cy + hop + v[1] * rad, v[2]]);

    for (let f = 0; f < faces.length; f++) {
      const [a, b, c] = faces[f];
      const va = rotV[a], vb = rotV[b], vc = rotV[c];
      const e1x = vb[0] - va[0], e1y = vb[1] - va[1], e1z = vb[2] - va[2];
      const e2x = vc[0] - va[0], e2y = vc[1] - va[1], e2z = vc[2] - va[2];
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      const nl = Math.hypot(nx, ny, nz) || 1;
      if (nz > 0) drawTri(projV[a], projV[b], projV[c], [nx / nl, ny / nl, nz / nl], f, facePipCount[f]);
    }

    // Fast selective outer outline pass
    const outCopy = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      const r = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = r + x;
        if (!data[i] && (data[i - 1] || data[i + 1] || data[i - size] || data[i + size])) {
          outCopy[i] = y > 95 ? 2 : 1;
        }
      }
    }
    for (let i = 0; i < size * size; i++) {
      if (outCopy[i]) data[i] = outCopy[i] === 2 ? outD : outM;
    }

    if (t >= 10 && t < 19) shine(62, 42 + hop, t === 15 ? 8 : 4);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return twentysideddie_hi;
}
]);
