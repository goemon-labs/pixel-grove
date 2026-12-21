window.pixelBatch("2551-mono",[
function(){
const ninjagarb_mono = (() => {
  // 忍び装束　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // Body parts: 0 empty, 1 white, 2 black, 3..4 chainmail (light/dark for sheen)
  const body = new Uint8Array(size * size);

  const outerPts = [
    [59, 17], [97, 17], [116, 30], [134, 58], [140, 74], [132, 91],
    [117, 94], [110, 75], [108, 93], [113, 128], [106, 136], [85, 136],
    [82, 114], [74, 114], [71, 136], [50, 136], [43, 128], [48, 93],
    [46, 75], [39, 94], [24, 91], [16, 74], [22, 58], [40, 30]
  ];
  const mailPts = [[60, 29], [96, 29], [78, 69]];
  const leftBracer = [[18, 68], [39, 64], [43, 86], [24, 90]];
  const rightBracer = [[138, 68], [117, 64], [113, 86], [132, 90]];
  const obiPts = [[47, 74], [109, 74], [109, 98], [47, 98]];
  const collarLPts = [[56, 18], [64, 18], [80, 73], [67, 73]];
  const collarRPts = [[100, 18], [92, 18], [76, 73], [89, 73]];
  const leftLegGap = [[73, 114], [83, 114], [85, 137], [71, 137]];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dOut = polySDF(x, y, outerPts);
      const dGap = polySDF(x, y, leftLegGap);
      if (dOut < 0 || (dGap > 0 && y > 113)) continue;

      const b = bayer[y & 3][x & 3];
      if (dOut < 2.9 || (dGap > -2.5 && dGap <= 0.5 && y > 112)) {
        body[idx] = 2;
        continue;
      }

      // Inner split leg shadow contour
      if (x > 71 && x < 85 && y > 106 && y < 116 && Math.abs(x - 78) < 2.0) {
        body[idx] = 2;
        continue;
      }

      // Chainmail diamond mesh inside collar V
      const dMail = polySDF(x, y, mailPts);
      if (dMail > 0) {
        if (dMail < 2.0) { body[idx] = 2; continue; }
        const u = (x - 78) + (y - 29);
        const v = (x - 78) - (y - 29);
        const mu = ((u % 8) + 8) % 8;
        const mv = ((v % 8) + 8) % 8;
        const ring = (mu < 2.1 || mv < 2.1);
        const centerDot = (mu >= 3.4 && mu <= 5.2 && mv >= 3.4 && mv <= 5.2);
        const shade = (y - 29) / 40;
        if (centerDot) body[idx] = 4; // dark hole in mail
        else if (ring) body[idx] = (b < shade * 3.5) ? 4 : 3;
        else body[idx] = (b < 4 + shade * 4) ? 4 : 3;
        continue;
      }

      // Sash / Obi belt across waist
      const dObi = polySDF(x, y, obiPts);
      if (dObi > 0) {
        if (dObi < 2.4) { body[idx] = 2; continue; }
        const knotD = Math.hypot((x - 78) / 13, (y - 84) / 10);
        if (knotD <= 1.0) {
          if (knotD > 0.80) { body[idx] = 2; continue; }
          const fold = Math.sin((y - 78) * 0.65) * 1.4;
          let dens = 4.2 + ((y - 74) / 22) * 3.8 + fold + (x > 80 ? 2.0 : -1.0);
          if (y < 82 && x < 79 && x > 68) dens = 1.0;
          body[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
          continue;
        }
        // Horizontal folded wraps in mid-light red tone
        const wrap = Math.abs(Math.sin((y - 75) * 0.42));
        const foldLine = wrap < 0.14;
        if (foldLine) { body[idx] = 2; continue; }
        let dens = 4.8 + ((x - 47) / 62) * 2.8 + ((y - 74) / 24) * 3.2 - wrap * 2.4;
        if (Math.abs(x - 78) < 16) dens += 1.6;
        if (y < 79 && x < 74) dens -= 2.2;
        body[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        continue;
      }

      // Red fingerless bracers with gold band/rivet
      const dLB = polySDF(x, y, leftBracer);
      const dRB = polySDF(x, y, rightBracer);
      if (dLB > 0 || dRB > 0) {
        const isL = dLB > 0;
        const dB = isL ? dLB : dRB;
        if (dB < 2.5) { body[idx] = 2; continue; }
        const rx = isL ? (x - 18) / 25 : (138 - x) / 25;
        const ry = (y - 65) / 25;
        // Wraps and gold buckle dot
        const wrapBand = Math.abs(Math.sin(ry * 7.5)) < 0.16;
        const dStud = isL ? Math.hypot(x - 32, y - 78) : Math.hypot(x - 124, y - 78);
        if (dStud < 4.5) {
          body[idx] = dStud > 3.1 ? 2 : (dStud < 1.8 ? 1 : (b < 5 ? 2 : 1));
          continue;
        }
        if (wrapBand) { body[idx] = 2; continue; }
        let dens = 4.2 + (isL ? 0 : 2.2) + ry * 3.6 - rx * 1.4;
        if (y < 72 && isL) dens = 1.2;
        if (Math.abs(rx - 0.8) < 0.12) dens += 3.0;
        body[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        continue;
      }

      // Overlapping dark-navy kimono lapels
      const dCL = polySDF(x, y, collarLPts);
      const dCR = polySDF(x, y, collarRPts);
      if (dCL > 0 || dCR > 0) {
        const isL = dCL > 0;
        if ((isL ? dCL : dCR) < 2.2) { body[idx] = 2; continue; }
        let dens = isL ? 7.2 : 9.4;
        if (isL && (dCL < 5.0 && x < 70)) dens = 2.0; // bright lapel edge highlight
        if (!isL && (x + y * 0.35 > 110)) dens += 2.0;
        // Crisp diagonal woodcut stitch lines
        if (((x + y) & 5) === 0 && b < 9) dens += 1.5;
        body[idx] = b < clamp(dens, 1, 14) ? 2 : 1;
        continue;
      }

      // Main dark navy ninja tunic & hakama trousers
      const nx = (x - 78) / 58;
      let dens = 7.4 + nx * 2.4 + (y > 96 ? 1.4 : 0);

      // Shoulder top highlight ridge
      if (y < 42 && Math.abs(x - 78) > 16) {
        const sh = (y - 18) / 26;
        if (x < 78) dens = 2.8 + sh * 4.8;
        else dens = 5.4 + sh * 4.6;
      }
      // Sleeves upper folds
      if (y >= 40 && y < 78 && (x < 50 || x > 106)) {
        const distA = x < 50 ? (48 - x) : (x - 108);
        const crease = Math.sin((x * 0.35 + (x < 78 ? y : -y) * 0.25)) * 2.2;
        dens += crease;
        if (distA > 6 && y < 60 && x < 50) dens -= 3.0;
        if (distA < 3 && y > 50) { body[idx] = 2; continue; } // arm seam line
      }
      // Chest shading & under-collar crease
      if (y >= 30 && y < 76 && x >= 50 && x <= 106) {
        const foldChest = Math.sin((x - 78) * 0.35 + y * 0.14);
        dens += foldChest * 1.4;
        if (Math.abs(distSeg(x, y, 50, 56, 62, 74)) < 1.3 || Math.abs(distSeg(x, y, 106, 56, 94, 74)) < 1.3) {
          body[idx] = 2; continue;
        }
      }
      // Hakama trouser pleats
      if (y >= 98) {
        const pleat = Math.sin((x - 78) * 0.38);
        dens = 7.6 + nx * 2.0 + (y - 98) * 0.08 + pleat * 2.6;
        if (x < 70 && pleat > 0.65) dens = 2.4;
        if (Math.abs(x - 62) < 1.0 || Math.abs(x - 94) < 1.0 || Math.abs(x - 78) < 1.2) dens = 13.5;
        if (y > 129) dens += 3.5; // ankle cuffs darker
        if (Math.abs(y - 129) < 1.5) { body[idx] = 2; continue; }
      }
      // Diagonal woodcut fabric hatching on darker shadow zones
      if (dens > 8.5 && (((x - y) & 3) === 0)) dens += 2.2;
      if (dens > 11.2 && (((x + y) & 3) === 0)) dens += 1.8;

      body[idx] = b < clamp(dens, 0, 14.5) ? 2 : 1;
    }
  }

  // Precompute two hanging sash tail strips (drawn dynamically waving)
  function drawTail(side, waveA, waveB, oy) {
    const startX = side < 0 ? 73 : 83;
    const len = 48;
    for (let j = 0; j < len; j++) {
      const k = j / len;
      const py = Math.round(89 + j + oy);
      if (py < 0 || py >= size) continue;
      const baseSpread = side * (k * 28 + Math.sin(k * 2.2) * 5);
      const sway = Math.pow(k, 1.35) * (waveA + waveB * (side < 0 ? 0.8 : 1.1));
      const cx0 = startX + baseSpread + sway;
      const hw = 4.6 + k * 2.6;
      const tipCut = j > len - 7 ? (len - j) / 7 : 1;
      const minX = Math.floor(cx0 - hw - 1);
      const maxX = Math.ceil(cx0 + hw + 1);
      for (let px = minX; px <= maxX; px++) {
        if (px < 0 || px >= size) continue;
        const d = Math.abs(px - cx0);
        const effW = hw * (tipCut < 1 ? 0.4 + 0.6 * tipCut : 1);
        if (d > effW) continue;
        // Notch cut at very bottom of ribbon
        if (j > len - 5 && d < 2.2) continue;
        const idx = py * size + px;
        if (d > effW - 2.1 || j < 2 || j === len - 1) {
          data[idx] = BLACK;
        } else {
          const b = bayer[py & 3][px & 3];
          const nx = (px - cx0) / effW;
          let dens = 4.6 + k * 2.5 + nx * 2.6;
          if (side < 0 && nx < -0.2) dens = 1.0;
          if (side > 0 && nx < -0.3) dens = 1.8;
          if (Math.abs(nx) < 0.14 && j > 10 && j < 40) dens += 2.2;
          data[idx] = b < clamp(dens, 0, 14) ? BLACK : WHITE;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx + i, cy + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
    plot(cx, cy, WHITE);
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const w = Math.sin(t * Math.PI / 24);
    const w2 = Math.cos(t * Math.PI / 24);
    const oy = Math.round(w * 1.4);
    const sheenPos = 102 + (t % 36) * 1.75;

    data.fill(0);
    for (let y = 0; y < size; y++) {
      const sy = y - oy;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const v = body[srcRow + x];
        if (!v) continue;
        if (v === 3 || v === 4) {
          const d = Math.abs((x + sy * 0.9) - sheenPos);
          if (d <= 5.0) {
            data[dstRow + x] = (d < 2.8 || bayer[y & 3][x & 3] < 4) ? WHITE : BLACK;
          } else {
            data[dstRow + x] = v === 4 ? BLACK : WHITE;
          }
        } else {
          data[dstRow + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    drawTail(-1, 6.2 * w, 2.2 * w2, oy);
    drawTail(1, 6.2 * w, 2.2 * w2, oy);

    if (t >= 10 && t < 22) {
      const r = Math.round(6 * pulse(t, 10, 14, 16, 22));
      if (r >= 2) sparkle(76, 41 + oy, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ninjagarb_mono;
},
function(){
const cybervisor_mono = (() => {
  // サイバーバイザー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // 0 empty, 1 white, 2 black, 3 lens-white, 4 lens-black
  const base = new Uint8Array(size * size);

  const backTemple = [[42, 60], [72, 47], [116, 46], [134, 57], [128, 63], [110, 56], [70, 56], [52, 66]];
  const earStrap = [[13, 66], [22, 61], [54, 61], [56, 79], [28, 80], [16, 76]];
  const nearFrame = [[38, 62], [65, 57], [135, 62], [143, 72], [135, 86], [118, 97], [96, 102], [84, 96], [76, 102], [58, 97], [46, 86], [36, 76]];
  const lensPts = [[54, 64], [130, 64], [137, 72], [130, 84], [114, 93], [96, 97], [86, 91], [76, 96], [62, 91], [52, 82]];
  const lowerTrim = [[86, 95], [108, 101], [128, 96], [125, 104], [102, 108], [84, 102]];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      const dBack = polySDF(x, y, backTemple);
      const dEar = polySDF(x, y, earStrap);
      const dFrame = polySDF(x, y, nearFrame);
      const dLens = polySDF(x, y, lensPts);
      const dTrim = polySDF(x, y, lowerTrim);

      if (dLens > 0) {
        // Translucent glowing cyan visor shield
        if (dLens < 2.2) { base[idx] = 2; continue; }
        const nx = (x - 54) / 83;
        const ny = (y - 64) / 34;
        // Diagonal glossy glass reflection stripes + subtle engraved horizontal scan texture
        let dens = 2.8 + ny * 3.8 + nx * 1.4;
        const r1 = (x - 62) + (y - 64) * 0.9;
        if (r1 > 4 && r1 < 18) dens = 0.0;
        else if (r1 > 22 && r1 < 28) dens = 0.8;
        else if (r1 > 48 && r1 < 55) dens = 1.6;
        // Dark bridge recess at bottom notch
        if (Math.abs(x - 86) < 6 && y > 86) dens += 6.5;
        // Lower edge crisp inner glass rim glow
        if (dLens < 4.5 && y > 83) dens = 0.5;
        // Subtle fine horizontal HUD line every 6px
        if ((y % 6) === 0 && dens > 1.5 && dens < 8) dens += 2.2;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
        continue;
      }

      if (dFrame > 0) {
        if (dFrame < 2.7) { base[idx] = 2; continue; }
        // Crisp silver metallic visor brow & rim housing
        const nx = (x - 36) / 107;
        const ny = (y - 58) / 44;
        let dens = 1.8 + ny * 5.2 + nx * 1.6;
        if (y < 64) dens = 0.4; // bright top bevel
        if (x < 60 && y > 68) dens += 3.8; // dark temple hinge corner
        if (y > 90) dens += 3.5; // shadow underside
        // Small circular hinge rivet details
        if (Math.hypot(x - 45, y - 72) < 3.6) {
          base[idx] = Math.hypot(x - 45, y - 72) > 2.2 ? 2 : 1;
          continue;
        }
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        continue;
      }

      if (dTrim > 0) {
        if (dTrim < 2.3) { base[idx] = 2; continue; }
        const ny = (y - 95) / 13;
        base[idx] = b < clamp(2.0 + ny * 5.0, 0, 14) ? 2 : 1;
        continue;
      }

      if (dEar > 0) {
        if (dEar < 2.8) { base[idx] = 2; continue; }
        // Dark matte ear cushion & strap with crisp specular upper rim
        const ny = (y - 61) / 19;
        let dens = 8.8 + ny * 4.0;
        if (y < 66) dens = 1.8;
        if (x < 24 && y > 68) dens = 12.0;
        // Vent slashes on ear pad
        if (x > 26 && x < 46 && (x % 6) < 2 && y > 68 && y < 76) dens = 14.0;
        base[idx] = b < clamp(dens, 0, 14.5) ? 2 : 1;
        continue;
      }

      if (dBack > 0) {
        if (dBack < 2.5) { base[idx] = 2; continue; }
        // Smooth white/silver far arm curving behind lens
        const ny = (y - 46) / 20;
        let dens = 0.8 + ny * 3.8;
        if (y < 51) dens = 0.0;
        if (x > 74 && x < 98 && y < 53) dens = ((x % 7) < 2 ? 12.0 : 2.5);
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx + i, cy + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
    plot(cx, cy, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.2);
    const sx = 54 + ((t * 2.4) % 92);

    data.fill(0);
    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[srcRow + x];
        if (!v) continue;
        if (v === 3 || v === 4) {
          const d = Math.abs((x + sy * 0.22) - sx);
          if (d < 3.6) data[dstRow + x] = WHITE;
          else if (d < 5.2) data[dstRow + x] = BLACK;
          else if (d < 7.0 && bayer[y & 3][x & 3] < 4) data[dstRow + x] = WHITE;
          else data[dstRow + x] = v === 4 ? BLACK : WHITE;
        } else {
          data[dstRow + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Blinking side indicator LED
    const ledOn = (t % 24) < 12;
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const d2 = i * i + j * j;
        if (d2 <= 10) {
          if (d2 > 5) plot(45 + i, 72 + dy + j, BLACK);
          else plot(45 + i, 72 + dy + j, ledOn ? WHITE : (bayer[(72 + dy + j) & 3][(45 + i) & 3] < 9 ? BLACK : WHITE));
        }
      }
    }
    if (ledOn && (t % 24) < 6) sparkle(45, 72 + dy, 4);

    if (t >= 30 && t < 42) {
      const r = Math.round(6 * pulse(t, 30, 35, 36, 42));
      if (r >= 2) sparkle(131, 66 + dy, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cybervisor_mono;
},
function(){
const spacehelmet_mono = (() => {
  // 宇宙ヘルメット　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 empty, 1 white, 2 black, 3 visor-white, 4 visor-black
  const base = new Uint8Array(size * size);

  const cx = 77, cy = 72;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      const dx = x - cx, dy = y - cy;
      const dSphere = Math.hypot(dx / 55, dy / 56);
      // Thick neck ring base
      const dRing = Math.hypot((x - 76) / 51, (y - 122) / 16);
      const inRing = y >= 108 && dRing <= 1.0 && y <= 140;
      const dNeckConn = Math.hypot((x - 76) / 48, (y - 115) / 14);

      if (dSphere > 1.0 && !inRing) continue;

      // Neck ring collar drawn beneath/over lower shell
      if (inRing && (y > 113 || dSphere > 0.94)) {
        const ringIn = Math.hypot((x - 76) / 45, (y - 119) / 11);
        if (dRing > 0.93 || (y < 115 && dNeckConn > 0.96)) {
          base[idx] = 2;
          continue;
        }
        const nx = (x - 76) / 51;
        let dens = 4.2 + (nx + 0.35) * 6.5 + (y > 125 ? 4.2 : 0);
        if (nx > -0.65 && nx < -0.22 && y < 126) dens = 0.0;
        if (Math.abs(y - 124) < 1.8) dens = 13.5; // heavy collar groove
        if (y > 127) dens = clamp(dens + 2.8, 0, 14);
        // Mechanical clasps around collar
        if ((Math.abs(x - 44) < 3.5 || Math.abs(x - 108) < 3.5) && y > 115 && y < 124) {
          base[idx] = (Math.abs(x - 44) < 2 || Math.abs(x - 108) < 2) ? 2 : 1;
          continue;
        }
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        continue;
      }

      // Main white spherical helmet shell
      if (dSphere > 0.948) { base[idx] = 2; continue; }

      // Large domed reflective gold visor on the right
      const vx = (x - 99) / 33;
      const vy = (y - 72) / 33;
      const dVisor = Math.hypot(vx, vy);
      // Clip visor neatly inside helmet sphere with dark recessed bezel
      if (dVisor <= 1.08 && x > 69) {
        if (dVisor > 0.94 || (x < 73 && Math.abs(vy) < 0.92)) {
          base[idx] = 2;
          continue;
        }
        // Metallic curved gold sphere shading
        let dens = 3.2 + (vx + 0.38) * 5.8 + (vy + 0.2) * 5.2;
        if (vx > -0.58 && vx < -0.10 && vy > -0.78 && vy < -0.18) dens = 0.0; // primary glossy curve
        if (vx > 0.15 && vy > 0.25) dens += 2.6; // rich dark golden lower-right
        if (Math.hypot(vx - 0.1, vy + 0.45) < 0.22) dens = 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
        continue;
      }

      // Side ear housing module on left
      const dEar = Math.hypot((x - 47) / 14, (y - 78) / 18);
      if (dEar <= 1.0) {
        if (dEar > 0.84) { base[idx] = 2; continue; }
        let dens = 3.6 + ((x - 47) / 14) * 4.5 + ((y - 78) / 18) * 3.5;
        if (x < 44 && y < 74) dens = 0.0;
        // Dark square recessed LED socket upper-center of ear module
        if (x >= 40 && x <= 51 && y >= 68 && y <= 78) {
          base[idx] = (x === 40 || x === 51 || y === 68 || y === 78) ? 2 : 1;
          continue;
        }
        // Horizontal speaker grille slats below LED
        if (y > 82 && y < 91 && x > 40 && x < 54 && (y % 3 === 0)) {
          base[idx] = 2;
          continue;
        }
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        continue;
      }

      // Helmet white shell shading (crisp high-key white with delicate engraving)
      const nx = dx / 55, ny = dy / 56;
      const shade = Math.max(0, (nx * 0.62 + ny * 0.62 + 0.22));
      let dens = shade * 5.2;
      if (nx < -0.1 && ny < -0.15) dens = 0.0; // clean bright highlight cap
      if (ny > 0.55) dens += 3.2; // shadow curve under dome toward collar
      // Red/dark racing stripe accent on lower-left cheek (as in 16bit W/X band)
      if (y > 96 && y < 110 && x < 56 && Math.abs((x - 32) - (y - 102) * 0.9) < 8.5) {
        dens = 7.4 + (ny * 2.5);
        if (Math.abs((x - 32) - (y - 102) * 0.9) > 6.8) { base[idx] = 2; continue; }
      }
      // Subtle engraved seam arc sweeping over forehead
      const seam = Math.abs(Math.hypot((x - 86) / 48, (y - 72) / 52) - 0.98);
      if (seam < 0.025 && y < 105 && x < 80) {
        base[idx] = 2;
        continue;
      }
      // Top helmet panel ridge line
      if (Math.abs(y - 31) < 1.3 && x > 48 && x < 104) {
        base[idx] = 2;
        continue;
      }
      // Woodcut contour hatch along shaded bottom arc
      if (ny > 0.5 && dens > 4.5 && ((x + y) & 3) === 0) dens += 2.2;
      base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const sweepPos = 102 + ((t * 3.1) % 132);
    const ledOn = (t % 24) < 12;

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          const d = Math.abs((x + y * 0.72) - sweepPos);
          if (d < 4.5) data[rowOff + x] = WHITE;
          else if (d < 7.2) data[rowOff + x] = (d < 5.6 || bayer[y & 3][x & 3] < 4) ? WHITE : (v === 4 ? BLACK : WHITE);
          else data[rowOff + x] = v === 4 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Blinking side green indicator LED
    for (let j = 69; j <= 77; j++) {
      for (let i = 41; i <= 50; i++) {
        const inDot = Math.hypot(i - 45.5, j - 73) < 3.6;
        if (inDot) {
          plot(i, j, ledOn ? WHITE : (bayer[j & 3][i & 3] < 12 ? BLACK : WHITE));
        } else {
          plot(i, j, BLACK);
        }
      }
    }
    if (ledOn && (t % 24) < 6) sparkle(45, 73, 4);
    if (t >= 12 && t < 24) {
      const r = Math.round(7 * pulse(t, 12, 17, 18, 24));
      if (r >= 2) sparkle(98, 49, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spacehelmet_mono;
},
function(){
const irongauntlets_mono = (() => {
  // 鉄のガントレット　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  function renderGauntlet(buf, ox, oy, brightBoost, curled) {
    // Cuff trapezoid + gold wrist band + segmented backhand + thumb + 4 articulated fingers
    const cuffPts = [[ox + 0, oy + 6], [ox + 26, oy + 2], [ox + 29, oy + 42], [ox + 4, oy + 44]];
    const handPts = [[ox + 29, oy + 4], [ox + 68, oy + 3], [ox + 73, oy + 18], [ox + 68, oy + 40], [ox + 31, oy + 42]];
    const thumbPts = [[ox + 50, oy + 38], [ox + 68, oy + 43], [ox + 76, oy + 53], [ox + 68, oy + 58], [ox + 54, oy + 49], [ox + 43, oy + 42]];

    const fLen = curled ? 20 : 27;
    const fDrop = curled ? 10 : 3;
    const fingers = [
      [[ox + 68, oy + 4], [ox + 68 + fLen, oy + 6 + fDrop * 0.4], [ox + 68 + fLen - 2, oy + 13 + fDrop * 0.7], [ox + 68, oy + 12]],
      [[ox + 69, oy + 13], [ox + 69 + fLen + 2, oy + 15 + fDrop * 0.6], [ox + 69 + fLen - 1, oy + 22 + fDrop], [ox + 69, oy + 21]],
      [[ox + 69, oy + 22], [ox + 69 + fLen, oy + 25 + fDrop * 0.8], [ox + 69 + fLen - 4, oy + 32 + fDrop * 1.1], [ox + 68, oy + 30]],
      [[ox + 67, oy + 31], [ox + 67 + fLen - 5, oy + 34 + fDrop * 0.9], [ox + 67 + fLen - 8, oy + 40 + fDrop * 1.2], [ox + 65, oy + 38]]
    ];

    for (let y = Math.max(0, oy - 2); y < Math.min(size, oy + 64); y++) {
      for (let x = Math.max(0, ox - 2); x < Math.min(size, ox + 104); x++) {
        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];

        // Fingers (drawn behind thumb/hand overlap seam)
        let hit = false;
        for (let fi = 0; fi < fingers.length; fi++) {
          const dF = polySDF(x, y, fingers[fi]);
          if (dF > 0) {
            if (dF < 2.2) { buf[idx] = 2; hit = true; break; }
            const fx = (x - (ox + 68)) / fLen;
            const fy = (y - (oy + 5 + fi * 9)) / 9;
            // Knuckle plate segment lines
            if (Math.abs(fx - 0.50) < 0.08 || Math.abs(fx - 0.82) < 0.07) { buf[idx] = 2; hit = true; break; }
            let dens = 2.6 + fi * 1.2 + fy * 3.8 + (curled ? 1.5 : 0) - brightBoost;
            if (fy < 0.28) dens = 0.0;
            buf[idx] = b < clamp(dens, 0, 14) ? (brightBoost > 0 ? 4 : 2) : (brightBoost > 0 ? 3 : 1);
            hit = true;
            break;
          }
        }
        if (hit) continue;

        const dThumb = polySDF(x, y, thumbPts);
        if (dThumb > 0) {
          if (dThumb < 2.3) { buf[idx] = 2; continue; }
          const tx = (x - (ox + 48)) / 28;
          let dens = 3.2 + tx * 3.5 + ((y - (oy + 38)) / 18) * 3.0 - brightBoost;
          if (Math.abs(tx - 0.45) < 0.07) { buf[idx] = 2; continue; }
          if (tx < 0.3 && y < oy + 46) dens = 0.5;
          buf[idx] = b < clamp(dens, 0, 14) ? (brightBoost > 0 ? 4 : 2) : (brightBoost > 0 ? 3 : 1);
          continue;
        }

        const dHand = polySDF(x, y, handPts);
        if (dHand > 0) {
          if (dHand < 2.5) { buf[idx] = 2; continue; }
          const hx = (x - (ox + 29)) / 42;
          const hy = (y - (oy + 4)) / 38;
          // Overlapping articulated metacarpal armor plates
          if (Math.abs(hx - 0.30) < 0.032 || Math.abs(hx - 0.58) < 0.032 || Math.abs(hx - 0.85) < 0.035) {
            buf[idx] = 2;
            continue;
          }
          // Raised knuckle ridge studs
          if (Math.abs(hx - 0.88) < 0.08 && (Math.abs(hy - 0.20) < 0.06 || Math.abs(hy - 0.45) < 0.06 || Math.abs(hy - 0.72) < 0.06)) {
            buf[idx] = 1;
            continue;
          }
          let dens = 2.0 + hy * 6.2 + ((hx * 3) % 1) * 1.8 - brightBoost;
          if (hy < 0.24) dens = 0.0; // stark metallic top highlight
          else if (hy > 0.78) dens += 2.6;
          // Crisp engraving notch lines
          if (hy > 0.55 && ((x + y) & 3) === 0 && dens > 6.5) dens += 2.0;
          buf[idx] = b < clamp(dens, 0, 14) ? (brightBoost > 0 ? 4 : 2) : (brightBoost > 0 ? 3 : 1);
          continue;
        }

        const dCuff = polySDF(x, y, cuffPts);
        if (dCuff > 0) {
          if (dCuff < 2.5) { buf[idx] = 2; continue; }
          const cx0 = (x - ox) / 28;
          const cy0 = (y - (oy + 3)) / 40;
          // Gold wrist rim trim stripe
          if (cx0 > 0.74) {
            if (cx0 < 0.82) { buf[idx] = 2; continue; }
            let gd = 2.2 + cy0 * 5.2 - brightBoost * 0.5;
            if (cy0 < 0.28) gd = 0.0;
            buf[idx] = b < clamp(gd, 0, 14) ? 2 : 1;
            continue;
          }
          // Dark cuff opening border on far left
          if (cx0 < 0.14) { buf[idx] = 2; continue; }
          let dens = 2.4 + cy0 * 5.6 + (1 - cx0) * 1.2 - brightBoost;
          if (cy0 < 0.22) dens = 0.0;
          if (Math.abs(cy0 - 0.5) < 0.03) dens = 13.0;
          buf[idx] = b < clamp(dens, 0, 14) ? (brightBoost > 0 ? 4 : 2) : (brightBoost > 0 ? 3 : 1);
        }
      }
    }
  }

  // Far gauntlet static base
  const farBuf = new Uint8Array(size * size);
  renderGauntlet(farBuf, 16, 26, -1.6, false);

  // Near gauntlet open & curled precomputed layers
  const nearOpen = new Uint8Array(size * size);
  const nearCurl = new Uint8Array(size * size);
  renderGauntlet(nearOpen, 39, 64, 0.4, false);
  renderGauntlet(nearCurl, 39, 64, 0.4, true);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const curled = pulse(t, 12, 20, 26, 34) > 0.45;
    const nearBuf = curled ? nearCurl : nearOpen;
    const pos = 74 + ((t * 3.4) % 150);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const i = rowOff + x;
        const nv = nearBuf[i];
        if (nv) {
          if (nv === 3 || nv === 4) {
            const d = Math.abs((x + y * 0.7) - pos);
            data[i] = d < 5.0 ? WHITE : (nv === 4 ? BLACK : WHITE);
          } else {
            data[i] = nv === 2 ? BLACK : WHITE;
          }
        } else {
          const fv = farBuf[i];
          data[i] = fv === 2 ? BLACK : fv === 1 ? WHITE : 0;
        }
      }
    }

    if (t >= 20 && t < 32) {
      const r = Math.round(6 * pulse(t, 20, 25, 26, 32));
      if (r >= 2) sparkle(104, 83, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return irongauntlets_mono;
},
function(){
const ironboots_mono = (() => {
  // 鉄のブーツ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  function makeBootBuffer(w, h, shadeShift, markSheen) {
    const buf = new Uint8Array(w * h);
    const bootPts = [
      [14, 14], [35, 8], [52, 16], [49, 32], [49, 69],
      [63, 74], [81, 82], [86, 94], [82, 102], [44, 102],
      [8, 102], [5, 92], [11, 70], [11, 30]
    ];
    const collarRim = [[9, 18], [34, 9], [54, 17], [48, 25], [13, 25]];
    const strap1 = [[10, 38], [50, 38], [50, 47], [10, 47]];
    const strap2 = [[10, 60], [50, 60], [50, 69], [10, 69]];

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const b = bayer[y & 3][x & 3];
        const dB = polySDF(x, y, bootPts);
        if (dB < 0) continue;

        if (dB < 2.6) { buf[idx] = 2; continue; }

        // Top flared rim inside cavity
        if (y < 19 && x > 14 && x < 48 && Math.hypot((x - 32) / 16, (y - 16) / 6.5) < 1.0) {
          buf[idx] = b < 11 ? 2 : 1;
          continue;
        }

        // Thick dark flat sole
        if (y >= 91) {
          if (y < 93.5) { buf[idx] = 2; continue; }
          let dens = 10.5 + (y > 97 ? 2.5 : 0);
          if (x > 40 && x < 52 && y > 96) dens = 14; // heel notch
          buf[idx] = b < dens ? 2 : 1;
          continue;
        }

        // Leather straps & brass buckles
        const dS1 = polySDF(x, y, strap1);
        const dS2 = polySDF(x, y, strap2);
        if (dS1 > 0 || dS2 > 0) {
          const dS = dS1 > 0 ? dS1 : dS2;
          const sy0 = dS1 > 0 ? 38 : 60;
          if (dS < 1.8) { buf[idx] = 2; continue; }
          // Brass buckle rectangle
          if (x >= 26 && x <= 38 && y >= sy0 - 1 && y <= sy0 + 10) {
            if (x < 28 || x > 36 || y < sy0 + 1 || y > sy0 + 8) { buf[idx] = 2; continue; }
            if (x >= 30 && x <= 34 && y >= sy0 + 3 && y <= sy0 + 6) {
              buf[idx] = (y === sy0 + 4 && x < 33) ? 1 : 2;
              continue;
            }
            buf[idx] = 1;
            continue;
          }
          let dens = 5.4 + ((x - 10) / 40) * 3.2 + ((y - sy0) / 9) * 3.0 + shadeShift * 0.5;
          buf[idx] = b < clamp(dens, 2, 14) ? 2 : 1;
          continue;
        }

        // Shin greave plate & foot toe segments
        const dCol = polySDF(x, y, collarRim);
        if (dCol > 0 && dCol < 2.0) { buf[idx] = 2; continue; }
        const nx = (x - 12) / 40;
        let dens = 2.6 + nx * 6.0 + shadeShift;
        if (nx > 0.14 && nx < 0.36 && y < 86) dens = 0.0; // crisp specular steel strip down shin
        if (y > 24 && y < 74 && Math.abs(x - 36) < 1.3) dens = 13.0; // side greave hinge seam
        if (y > 68) {
          const fx = (x - 12) / 72;
          const fy = (y - 68) / 24;
          dens = 2.4 + fx * 3.6 + fy * 4.2 + shadeShift;
          // Curved toe armor plate divisions
          const seg1 = Math.abs(Math.hypot((x - 36) / 28, (y - 91) / 22) - 1.0);
          const seg2 = Math.abs(Math.hypot((x - 36) / 39, (y - 91) / 22) - 1.0);
          if ((seg1 < 0.06 || seg2 < 0.06) && x > 48 && y > 70) { buf[idx] = 2; continue; }
          if (x > 52 && x < 72 && y > 76 && y < 84) dens = 0.2; // crisp toe highlight
        }
        if (dens > 7.5 && ((x + y) & 3) === 0) dens += 1.6;
        const isBlack = b < clamp(dens, 0, 14);
        buf[idx] = markSheen ? (isBlack ? 4 : 3) : (isBlack ? 2 : 1);
      }
    }
    return buf;
  }

  const BW = 92, BH = 108;
  const farBoot = makeBootBuffer(BW, BH, 2.2, false);
  const nearBoot = makeBootBuffer(BW, BH, -0.3, true);

  function blitBoot(buf, ox, oy, pivX, pivY, ang, sheenPos) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const minY = Math.max(0, Math.floor(oy - 14));
    const maxY = Math.min(size - 1, Math.ceil(oy + BH + 10));
    const minX = Math.max(0, Math.floor(ox - 12));
    const maxX = Math.min(size - 1, Math.ceil(ox + BW + 14));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - (oy + pivY);
      const rowOff = py * size;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - (ox + pivX);
        const sx = Math.round(rx * cos + ry * sin + pivX);
        const sy = Math.round(-rx * sin + ry * cos + pivY);
        if (sx >= 0 && sx < BW && sy >= 0 && sy < BH) {
          const v = buf[sy * BW + sx];
          if (!v) continue;
          if (v === 3 || v === 4) {
            const d = Math.abs((px + py * 0.85) - sheenPos);
            data[rowOff + px] = d < 4.5 ? WHITE : (v === 4 ? BLACK : WHITE);
          } else {
            data[rowOff + px] = v === 2 ? BLACK : WHITE;
          }
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const lift = pulse(t, 6, 14, 18, 26);
    const sheenPos = 82 + ((t * 3.5) % 156);

    data.fill(0);
    blitBoot(farBoot, 15, 13, 18, 96, 0, -999);
    blitBoot(nearBoot, 50, Math.round(35 - lift * 3.5), 18, 96, -lift * 0.14, sheenPos);

    if (t >= 28 && t < 38) {
      const r = Math.round(6 * pulse(t, 28, 32, 33, 38));
      if (r >= 2) sparkle(82, 76, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ironboots_mono;
},
function(){
const wingedshoes_mono = (() => {
  // 翼の靴　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // Precompute a crisp feathered wing buffer (root at bottom-right)
  const WW = 54, WH = 54;
  function makeWing(shade) {
    const buf = new Uint8Array(WW * WH);
    const f0 = [[5, 3], [22, 12], [44, 34], [38, 43], [16, 21]];
    const f1 = [[3, 18], [26, 24], [43, 39], [36, 46], [14, 31]];
    const f2 = [[10, 32], [30, 35], [44, 42], [38, 48], [18, 41]];
    const feathers = [f0, f1, f2];
    for (let y = 0; y < WH; y++) {
      for (let x = 0; x < WW; x++) {
        const b = bayer[y & 3][x & 3];
        for (let k = 2; k >= 0; k--) {
          const d = polySDF(x, y, feathers[k]);
          if (d >= 0) {
            const idx = y * WW + x;
            if (d < 2.2) buf[idx] = 2;
            else {
              const t = x / 44;
              let dens = 0.6 + shade + k * 1.4 + t * 2.2;
              // Crisp feather barb engraving lines
              if (((x + y * 0.7) % 6) < 0.9 && t < 0.75) dens = 10.5;
              if (y < 14 && k === 0 && x < 24) dens = 0.0;
              buf[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
            }
          }
        }
      }
    }
    return buf;
  }
  const farWing = makeWing(1.8);
  const nearWing = makeWing(0.0);

  // Precompute a sleek white-and-gold shoe buffer
  const SW = 80, SH = 54;
  function makeShoe(shade) {
    const buf = new Uint8Array(SW * SH);
    const shoePts = [
      [8, 12], [28, 7], [40, 12], [44, 24], [64, 31],
      [74, 38], [73, 46], [42, 48], [8, 47], [4, 38], [6, 22]
    ];
    for (let y = 0; y < SH; y++) {
      for (let x = 0; x < SW; x++) {
        const d = polySDF(x, y, shoePts);
        if (d < 0) continue;
        const ii = y * SW + x;
        const b = bayer[y & 3][x & 3];
        if (d < 2.4) { buf[ii] = 2; continue; }

        // Gold sole trim
        if (y >= 40) {
          if (y < 42) { buf[ii] = 2; continue; }
          let dens = 5.4 + shade + (y > 44 ? 3.5 : 0);
          if (x > 16 && x < 48 && y < 44) dens = 1.6;
          buf[ii] = b < clamp(dens, 0, 14) ? 2 : 1;
          continue;
        }
        // Gold ankle cuff
        if (y < 18 && x < 44) {
          if (y > 16) { buf[ii] = 2; continue; }
          if (y < 13 && x > 14 && x < 34) { buf[ii] = b < 11 ? 2 : 1; continue; }
          buf[ii] = b < clamp(3.0 + shade + (x - 10) * 0.12, 0, 14) ? 2 : 1;
          continue;
        }
        // Gold curved wing-base clasp & swoosh stripe
        const swoosh = Math.abs(y - (32 + Math.sin((x - 14) * 0.08) * 5));
        if (swoosh < 2.6 && x > 14 && x < 64) {
          buf[ii] = swoosh > 1.7 ? 2 : (b < 4.5 + shade ? 2 : 1);
          continue;
        }
        // Gold laces over instep
        if (x > 36 && x < 54 && y > 20 && y < 31 && Math.abs((x - 36) * 0.6 + (y - 20) - 10) < 5) {
          if ((Math.round(x + y) % 5) === 0) { buf[ii] = 2; continue; }
        }
        // Clean crisp snowy-white upper leather
        let dens = 0.6 + shade + ((y - 16) / 28) * 2.8 + (x > 52 ? 1.8 : 0);
        if (x > 46 && x < 64 && y < 34) dens = 0.0;
        buf[ii] = b < clamp(dens, 0, 14) ? 2 : 1;
      }
    }
    return buf;
  }
  const farShoe = makeShoe(2.0);
  const nearShoe = makeShoe(0.0);

  function blit(buf, w, h, ox, oy) {
    for (let y = 0; y < h; y++) {
      const py = Math.round(oy + y);
      if (py < 0 || py >= size) continue;
      const rowOff = py * size;
      for (let x = 0; x < w; x++) {
        const v = buf[y * w + x];
        if (!v) continue;
        const px = Math.round(ox + x);
        if (px >= 0 && px < size) data[rowOff + px] = v === 2 ? BLACK : WHITE;
      }
    }
  }
  function blitRot(buf, w, h, ox, oy, pivX, pivY, ang) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const minY = Math.max(0, Math.floor(oy - 14));
    const maxY = Math.min(size - 1, Math.ceil(oy + h + 14));
    const minX = Math.max(0, Math.floor(ox - 14));
    const maxX = Math.min(size - 1, Math.ceil(ox + w + 14));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - (oy + pivY);
      const rowOff = py * size;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - (ox + pivX);
        const sx = Math.round(rx * cos + ry * sin + pivX);
        const sy = Math.round(-rx * sin + ry * cos + pivY);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) {
          const v = buf[sy * w + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const bob = Math.round(Math.sin(t * Math.PI / 18) * 3.8);
    const flap = Math.sin(t * Math.PI / 4.5) * 0.24;

    data.fill(0);
    blitRot(farWing, WW, WH, 16, 26 + bob, 40, 42, flap);
    blit(farShoe, SW, SH, 44, 42 + bob);
    blit(nearShoe, SW, SH, 62, 74 + bob);
    blitRot(nearWing, WW, WH, 33, 56 + bob, 40, 42, -flap * 1.15);

    if (t % 18 < 8) {
      const r = Math.round(5.5 * pulse(t % 18, 0, 3, 4, 8));
      if (r >= 2) sparkle(128, 108 + bob, r);
    }
    if ((t + 9) % 18 < 6) {
      sparkle(25, 36 + bob, 3);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wingedshoes_mono;
},
function(){
const powerarmor_mono = (() => {
  // パワードスーツ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // 0 empty, 1 white, 2 black, 3 armor-white, 4 armor-black
  const base = new Uint8Array(size * size);

  const lShoulder = [[16, 36], [30, 22], [54, 24], [58, 52], [44, 78], [22, 80], [14, 62]];
  const rShoulder = [[140, 36], [126, 22], [102, 24], [98, 52], [112, 78], [134, 80], [142, 62]];
  const chestPts = [[51, 30], [66, 24], [90, 24], [105, 30], [112, 54], [104, 86], [52, 86], [44, 54]];
  const waistPts = [[53, 84], [103, 84], [106, 108], [50, 108]];
  const lThigh = [[36, 103], [60, 104], [62, 134], [38, 134], [30, 118]];
  const rThigh = [[120, 103], [96, 104], [94, 134], [118, 134], [126, 118]];
  const pelvis = [[58, 102], [98, 102], [92, 131], [78, 136], [64, 131]];

  const rx0 = 78, ry0 = 60;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const symX = x < 78 ? x : 156 - x;

      // Shoulders (chunky blue armor caps with white lower rims)
      const dLS = polySDF(x, y, lShoulder);
      const dRS = polySDF(x, y, rShoulder);
      if (dLS > 0 || dRS > 0) {
        const isL = dLS > 0;
        const dS = isL ? dLS : dRS;
        if (dS < 2.8) { base[idx] = 2; continue; }
        const ny = (y - 22) / 58;
        // Blue upper plate vs white lower bevel
        if (y < 52) {
          let dens = 5.4 + (isL ? 0 : 2.0) + ny * 3.8;
          if (y < 32 && isL) dens = 1.6;
          if (Math.abs(y - 50) < 1.5) { base[idx] = 2; continue; }
          if (Math.abs(symX - 30) < 1.2 && y > 30) dens = 12.5;
          base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        } else {
          // Crisp white armored cuff & vents
          if (y > 68 && y < 74 && Math.abs(symX - 34) < 10) { base[idx] = 2; continue; }
          let dens = 0.8 + (isL ? 0 : 1.6) + (y - 52) * 0.14;
          base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
        }
        continue;
      }

      // Thighs (white flank guards over blue legs)
      const dLT = polySDF(x, y, lThigh);
      const dRT = polySDF(x, y, rThigh);
      if (dLT > 0 || dRT > 0) {
        const isL = dLT > 0;
        if ((isL ? dLT : dRT) < 2.6) { base[idx] = 2; continue; }
        let dens = 1.2 + (isL ? 0 : 1.8) + ((y - 104) / 30) * 3.2;
        if (symX > 46 && y < 126) dens = 0.0;
        if (Math.abs(y - 118) < 1.3) { base[idx] = 2; continue; }
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
        continue;
      }

      // Center pelvis armor plate
      const dPel = polySDF(x, y, pelvis);
      if (dPel > 0) {
        if (dPel < 2.6) { base[idx] = 2; continue; }
        let dens = 6.2 + ((x - 58) / 40) * 2.6 + ((y - 102) / 34) * 2.8;
        if (Math.abs(x - 78) < 9 && y > 110 && y < 127) dens = 1.4; // bright center codpiece
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        continue;
      }

      // Segmented dark waist/ab armor
      const dW = polySDF(x, y, waistPts);
      if (dW > 0) {
        if (dW < 2.5) { base[idx] = 2; continue; }
        if (Math.abs(y - 92) < 1.4 || Math.abs(y - 100) < 1.4) { base[idx] = 2; continue; }
        let dens = 7.4 + ((x - 50) / 56) * 2.8;
        if (Math.abs(x - 78) < 12 && y > 93 && y < 99) dens = 3.2;
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        continue;
      }

      // Main chest armor torso
      const dCh = polySDF(x, y, chestPts);
      if (dCh > 0) {
        if (dCh < 2.8) { base[idx] = 2; continue; }
        // Collar blue bar across top
        if (y < 42 && Math.abs(x - 78) < 22) {
          if (y < 39 && Math.abs(x - 78) < 13) { base[idx] = b < 11 ? 2 : 1; continue; } // neck opening
          let dens = 4.6 + ((x - 56) / 44) * 3.0;
          base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
          continue;
        }
        // Central recessed reactor bezel ring
        const dR = Math.hypot(x - rx0, y - ry0);
        if (dR < 19.5) {
          if (dR > 16.5 || (dR > 11.5 && dR < 13.5)) { base[idx] = 2; continue; }
          if (dR >= 13.5) { base[idx] = b < (x < 78 ? 2 : 7) ? 2 : 1; continue; }
          base[idx] = 1;
          continue;
        }
        // Bright white chest plates with sharp diagonal panel seams
        const seam = Math.abs((y - 44) - (symX - 54) * 0.65);
        if (seam < 1.2 && y > 40 && y < 78) { base[idx] = 2; continue; }
        let dens = 0.8 + ((x - 44) / 68) * 3.0 + ((y - 26) / 60) * 2.5;
        if (y < 56 && x < 72) dens = 0.0;
        if (y > 70) dens += 2.6;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const pos = 52 + ((t * 3.8) % 168);
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          const d = Math.abs((x + y * 0.65) - pos);
          data[rowOff + x] = d < 5.2 ? WHITE : (v === 4 ? BLACK : WHITE);
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Pulsing circular chest energy reactor
    const coreR = 11.2;
    const whiteR = 4.5 + glow * 5.8;
    for (let j = -11; j <= 11; j++) {
      for (let i = -11; i <= 11; i++) {
        const d = Math.hypot(i, j);
        if (d > coreR) continue;
        const px = rx0 + i, py = ry0 + j;
        if (d < whiteR * 0.72) plot(px, py, WHITE);
        else if (d < whiteR) plot(px, py, bayer[py & 3][px & 3] < 3 ? BLACK : WHITE);
        else plot(px, py, bayer[py & 3][px & 3] < 10 ? BLACK : WHITE);
      }
    }
    if (glow > 0.78) sparkle(rx0, ry0, 7);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return powerarmor_mono;
},
function(){
const jetpack_mono = (() => {
  // ジェットパック　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  const base = new Uint8Array(size * size);

  function drawTank(cx0, yTop, yBot, rad, shadeOff) {
    const domeCY = yTop + rad * 0.92;
    for (let y = yTop - 2; y <= yBot + 2; y++) {
      for (let x = cx0 - rad - 2; x <= cx0 + rad + 2; x++) {
        if (x < 0 || x >= size || y < 0 || y >= size) continue;
        const dx = x - cx0;
        let inside = false, edge = 99;
        if (y < domeCY) {
          const e = Math.hypot(dx / rad, (y - domeCY) / (rad * 0.95));
          if (e <= 1.0) { inside = true; edge = (1.0 - e) * rad; }
        } else if (y <= yBot) {
          if (Math.abs(dx) <= rad) { inside = true; edge = Math.min(rad - Math.abs(dx), yBot - y); }
        }
        if (!inside) continue;
        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];
        if (edge < 2.6) { base[idx] = 2; continue; }

        const nx = dx / rad;
        const inSilver = (y >= yTop + 34 && y <= yTop + 56) || (y >= yTop + 68 && y <= yTop + 86);
        if (Math.abs(y - (yTop + 34)) < 1.8 || Math.abs(y - (yTop + 56)) < 1.8 ||
            Math.abs(y - (yTop + 68)) < 1.8 || Math.abs(y - (yTop + 86)) < 1.8) {
          base[idx] = 2;
          continue;
        }
        if (inSilver) {
          // Crisp brushed silver metal cylinder
          let dens = 2.0 + (nx + 0.35) * 6.0 + shadeOff;
          if (nx > -0.68 && nx < -0.22) dens = 0.0;
          base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        } else {
          // Rich crimson red painted thruster cylinder
          let dens = 5.4 + (nx + 0.32) * 5.8 + shadeOff;
          if (nx > -0.62 && nx < -0.28 && y < yBot - 6) dens = 0.4;
          if (y > yTop + 78) dens += 2.2;
          if (dens > 8.8 && (((x + y) & 3) === 0)) dens += 1.6;
          base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        }
      }
    }
    // Flared dark exhaust nozzle bell below tank
    const noz = [
      [cx0 - rad * 0.62, yBot], [cx0 + rad * 0.62, yBot],
      [cx0 + rad * 0.80, yBot + 16], [cx0 - rad * 0.80, yBot + 16]
    ];
    for (let y = yBot; y <= yBot + 18; y++) {
      for (let x = cx0 - rad; x <= cx0 + rad; x++) {
        const d = polySDF(x, y, noz);
        if (d < 0) continue;
        const idx = y * size + x;
        if (d < 2.2) { base[idx] = 2; continue; }
        const nx = (x - cx0) / (rad * 0.8);
        let dens = 8.4 + (nx + 0.3) * 4.5 + ((y - yBot) / 16) * 2.5;
        if (nx > -0.65 && nx < -0.28) dens = 2.0;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14.5) ? 2 : 1;
      }
    }
  }

  // Left curved padded shoulder strap & metallic buckle
  const strap = [[26, 26], [42, 22], [50, 44], [52, 86], [43, 98], [32, 92], [29, 72], [23, 52]];
  for (let y = 20; y < 102; y++) {
    for (let x = 18; x < 58; x++) {
      const d = polySDF(x, y, strap);
      if (d < 0) continue;
      const idx = y * size + x;
      if (d < 2.8) { base[idx] = 2; continue; }
      if (y > 54 && y < 68 && x > 26 && x < 42) {
        // Metallic silver strap buckle
        base[idx] = (y < 56 || y > 66 || x < 28 || x > 40) ? 2 : ((y > 59 && y < 63 && x > 32 && x < 36) ? 2 : 1);
        continue;
      }
      base[idx] = bayer[y & 3][x & 3] < clamp(9.5 + (x - 32) * 0.14, 7, 14) ? 2 : 1;
    }
  }

  // Draw far right tank first, then central bridge plate, then near left tank
  drawTank(102, 22, 108, 22, 1.4);
  drawTank(64, 18, 104, 22, -0.5);

  // Central bridge housing & status gauge
  const bridge = [[71, 66], [96, 66], [96, 94], [71, 94]];
  for (let y = 64; y <= 96; y++) {
    for (let x = 69; x <= 98; x++) {
      const d = polySDF(x, y, bridge);
      if (d < 0) continue;
      const idx = y * size + x;
      if (d < 2.4) { base[idx] = 2; continue; }
      if (x >= 77 && x <= 90 && y >= 74 && y <= 87) {
        base[idx] = (x === 77 || x === 90 || y === 74 || y === 87) ? 2 : 1;
        continue;
      }
      base[idx] = bayer[y & 3][x & 3] < 4.5 + ((x - 71) / 25) * 4.5 ? 2 : 1;
    }
  }

  function drawFlame(cx0, topY, len, hw, odd) {
    for (let j = 0; j <= len; j++) {
      const k = j / len;
      const py = Math.round(topY + j);
      if (py < 0 || py >= size) continue;
      const w = hw * (1 - k * k * 0.85) + Math.sin(j * 0.45 + odd) * 1.1;
      for (let px = Math.floor(cx0 - w - 2); px <= Math.ceil(cx0 + w + 2); px++) {
        if (px < 0 || px >= size) continue;
        const ad = Math.abs(px - cx0);
        if (ad > w) continue;
        const idx = py * size + px;
        if (ad > w - 2.0) data[idx] = BLACK;
        else if (ad < w * 0.56 && k < 0.72) data[idx] = WHITE;
        else data[idx] = bayer[py & 3][px & 3] < clamp(5.5 + k * 5.0, 0, 14) ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const dy = Math.round(Math.sin(t * Math.PI / 6) * 1.8 + Math.sin(t * Math.PI / 18) * 1.5);
    const lTall = (t % 6) < 3;
    const rTall = ((t + 2) % 6) < 3;

    data.fill(0);
    // Flames drawn behind nozzles
    drawFlame(64, 117 + dy, lTall ? 23 : 16, lTall ? 13 : 11, 0);
    drawFlame(102, 121 + dy, rTall ? 22 : 15, rTall ? 13 : 11, 2);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[srcRow + x];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // Pulsing central indicator gauge light
    const pulseOn = (t % 12) < 6;
    for (let y = 76 + dy; y <= 85 + dy; y++) {
      for (let x = 79; x <= 88; x++) {
        const d = Math.hypot(x - 83.5, y - (80.5 + dy));
        if (d < 4.0) {
          data[y * size + x] = pulseOn ? WHITE : (bayer[y & 3][x & 3] < 8 ? BLACK : WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return jetpack_mono;
},
function(){
const leathergloves_mono = (() => {
  // 弓手の革手袋　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  function renderGlove(buf, ox, oy, shadeOff, twitch) {
    const cuff = [[ox + 0, oy + 7], [ox + 28, oy + 4], [ox + 30, oy + 44], [ox + 3, oy + 46]];
    const palm = [[ox + 28, oy + 5], [ox + 68, oy + 3], [ox + 72, oy + 41], [ox + 30, oy + 43]];
    const thumb = twitch
      ? [[ox + 48, oy + 38], [ox + 69, oy + 43], [ox + 82, oy + 54], [ox + 74, oy + 62], [ox + 56, oy + 52], [ox + 44, oy + 42]]
      : [[ox + 46, oy + 39], [ox + 65, oy + 44], [ox + 73, oy + 58], [ox + 64, oy + 63], [ox + 50, oy + 52], [ox + 42, oy + 42]];
    const fingers = [
      twitch ? [[ox + 66, oy + 2], [ox + 89, oy + 0], [ox + 89, oy + 10], [ox + 67, oy + 11]]
             : [[ox + 66, oy + 4], [ox + 87, oy + 6], [ox + 87, oy + 14], [ox + 67, oy + 13]],
      [[ox + 68, oy + 14], [ox + 90, oy + 15], [ox + 90, oy + 23], [ox + 68, oy + 22]],
      [[ox + 68, oy + 23], [ox + 88, oy + 25], [ox + 88, oy + 32], [ox + 68, oy + 31]],
      [[ox + 66, oy + 32], [ox + 82, oy + 34], [ox + 82, oy + 40], [ox + 65, oy + 39]]
    ];

    for (let y = Math.max(0, oy - 3); y < Math.min(size, oy + 66); y++) {
      for (let x = Math.max(0, ox - 2); x < Math.min(size, ox + 94); x++) {
        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];

        // Open fingerless tips
        let hit = false;
        for (let fi = 0; fi < fingers.length; fi++) {
          const dF = polySDF(x, y, fingers[fi]);
          if (dF > 0) {
            if (dF < 2.2) { buf[idx] = 2; hit = true; break; }
            const fx = (x - (ox + 66)) / 24;
            if (fx > 0.72) {
              // Dark open cut-off rim showing interior hollow
              buf[idx] = b < 11.5 ? 2 : 1;
            } else {
              let dens = 4.2 + fi * 0.9 + ((y - (oy + 5 + fi * 9)) / 9) * 3.2 + shadeOff;
              buf[idx] = b < clamp(dens, 1, 14) ? 2 : 1;
            }
            hit = true;
            break;
          }
        }
        if (hit) continue;

        const dTh = polySDF(x, y, thumb);
        if (dTh > 0) {
          if (dTh < 2.4) { buf[idx] = 2; continue; }
          const tx = (x - (ox + 44)) / 32;
          let dens = 4.8 + tx * 2.8 + ((y - (oy + 38)) / 22) * 3.0 + shadeOff;
          if (tx > 0.74) dens = 11.5;
          buf[idx] = b < clamp(dens, 1, 14) ? 2 : 1;
          continue;
        }

        const dPalm = polySDF(x, y, palm);
        if (dPalm > 0) {
          if (dPalm < 2.6) { buf[idx] = 2; continue; }
          const px = (x - (ox + 28)) / 42;
          const py = (y - (oy + 4)) / 38;
          // Raised leather stitching band across knuckle line
          if (Math.abs(px - 0.78) < 0.045) {
            buf[idx] = ((y % 4) < 2) ? 2 : 1;
            continue;
          }
          // Parallel engraved stitch seams along backhand
          if (Math.abs(py - 0.34) < 0.032 || Math.abs(py - 0.66) < 0.032) {
            buf[idx] = ((x % 5) < 3) ? 2 : 1;
            continue;
          }
          let dens = 3.8 + py * 4.6 + shadeOff;
          if (py < 0.22) dens = 1.4 + shadeOff * 0.5;
          if (py > 0.76) dens += 2.2;
          // Fine leather grain stipple
          if ((((x * 3 + y * 5) & 7) === 0) && dens > 2.5) dens += 1.8;
          buf[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
          continue;
        }

        const dCuff = polySDF(x, y, cuff);
        if (dCuff > 0) {
          if (dCuff < 2.6) { buf[idx] = 2; continue; }
          const cx0 = (x - ox) / 29;
          const cy0 = (y - (oy + 4)) / 40;
          // Wrist strap + bright square brass buckle
          if (cx0 > 0.62 && cx0 < 0.96) {
            if (cy0 > 0.26 && cy0 < 0.74) {
              if (cy0 < 0.32 || cy0 > 0.68 || cx0 < 0.68 || cx0 > 0.90) { buf[idx] = 2; continue; }
              if (cy0 > 0.42 && cy0 < 0.58 && cx0 > 0.75 && cx0 < 0.84) { buf[idx] = 2; continue; }
              buf[idx] = 1; // crisp shining brass frame
              continue;
            }
          }
          let dens = 4.6 + cy0 * 4.2 + shadeOff;
          if (cx0 < 0.14) dens = 10.5;
          else if (cy0 < 0.20) dens = 1.8 + shadeOff * 0.5;
          // Small decorative stitching row along cuff opening
          if (Math.abs(cx0 - 0.28) < 0.04 && (y % 5) < 2) dens = 12.5;
          buf[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        }
      }
    }
  }

  const farBuf = new Uint8Array(size * size);
  const nearA = new Uint8Array(size * size);
  const nearB = new Uint8Array(size * size);
  renderGlove(farBuf, 16, 26, 2.2, false);
  renderGlove(nearA, 48, 62, -0.3, false);
  renderGlove(nearB, 48, 62, -0.3, true);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const twitch = pulse(t, 14, 20, 24, 30) > 0.4;
    const nb = twitch ? nearB : nearA;

    for (let i = 0; i < size * size; i++) {
      const nv = nb[i];
      if (nv) data[i] = nv === 2 ? BLACK : WHITE;
      else {
        const fv = farBuf[i];
        data[i] = fv === 2 ? BLACK : fv === 1 ? WHITE : 0;
      }
    }

    if (t >= 26 && t < 38) {
      const r = Math.round(6 * pulse(t, 26, 31, 32, 38));
      if (r >= 2) sparkle(71, 82, r);
    }
    if (t >= 6 && t < 16) sparkle(39, 46, 3);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return leathergloves_mono;
},
function(){
const redcape_mono = (() => {
  // 勇者のマント　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  const base = new Uint8Array(size * size);
  const capePts = [
    [36, 30], [58, 20], [88, 22], [105, 34], [116, 62],
    [131, 94], [134, 116], [112, 130], [84, 128], [58, 134],
    [29, 129], [19, 118], [22, 82], [27, 50]
  ];
  const collarInner = [[44, 34], [86, 34], [96, 48], [38, 48]];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = polySDF(x, y, capePts);
      if (d < 0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (d < 2.9) { base[idx] = 2; continue; }

      // Dark inner collar shadow opening behind clasps
      const dCol = polySDF(x, y, collarInner);
      if (dCol > 0 && y < 52) {
        if (dCol < 2.0) { base[idx] = 2; continue; }
        base[idx] = b < clamp(10.5 + (y - 34) * 0.12, 8, 14) ? 2 : 1;
        continue;
      }

      // Gold embroidered bottom hem band
      const hemCurve = 113 + Math.sin((x - 30) * 0.065) * 6 + ((x > 70) ? (x - 70) * 0.04 : 0);
      if (y > hemCurve && y < hemCurve + 12) {
        if (Math.abs(y - hemCurve) < 1.8 || Math.abs(y - (hemCurve + 12)) < 1.8) { base[idx] = 2; continue; }
        // Decorative diamond/zigzag embroidery pattern in gold border
        let gd = 2.0 + ((y - hemCurve) / 12) * 3.8;
        if (Math.abs(((x % 10) - 5)) + Math.abs((y - hemCurve) - 6) < 2.8) gd = 11.5;
        base[idx] = b < clamp(gd, 0, 14) ? 2 : 1;
        continue;
      }

      // Billowing thick crimson cloth drapery folds
      const ny = (y - 20) / 114;
      const foldCoord = (x - 68) - (y - 30) * 0.28;
      const foldWave = Math.sin(foldCoord * 0.23);
      let dens = 5.8 + foldWave * 3.4 + (x > 85 ? 1.8 : -0.6) + ny * 1.4;
      // Bright shoulder crest lighting
      if (y < 38) dens = 1.6 + ((x - 34) / 70) * 3.2;
      // Deep crisp ink troughs between billowing folds
      if (foldWave > 0.88 && y > 48 && y < hemCurve) dens = 13.0;
      else if (foldWave < -0.78 && y > 48 && y < hemCurve) dens = 1.0;
      // Classic woodcut hatching across shaded fold valleys
      if (dens > 8.6 && ((x - y) & 3) === 0) dens += 2.2;
      base[idx] = b < clamp(dens, 0, 14.5) ? 2 : 1;
    }
  }

  // Two embossed gold round shoulder clasps + draped chain bar
  function drawClasp(cx0, cy0, r) {
    const ri = Math.ceil(r) + 1;
    for (let y = cy0 - ri; y <= cy0 + ri; y++) {
      for (let x = cx0 - ri; x <= cx0 + ri; x++) {
        if (x < 0 || x >= size || y < 0 || y >= size) continue;
        const d = Math.hypot(x - cx0, y - cy0);
        if (d > r) continue;
        const idx = y * size + x;
        if (d > r - 2.4) { base[idx] = 2; continue; }
        let dens = 1.6 + ((x - cx0 + r * 0.4) / (r * 1.5)) * 4.5 + ((y - cy0) / r) * 3.0;
        if (Math.hypot(x - (cx0 - 2.2), y - (cy0 - 2.2)) < r * 0.42) dens = 0.0;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
      }
    }
  }
  for (let x = 44; x <= 86; x++) {
    const cy0 = Math.round(49 + Math.sin((x - 44) / 42 * Math.PI) * 5);
    for (let j = -3; j <= 3; j++) {
      const py = cy0 + j;
      base[py * size + x] = Math.abs(j) >= 2 ? 2 : (bayer[py & 3][x & 3] < (j > 0 ? 6 : 1) ? 2 : 1);
    }
  }
  drawClasp(43, 46, 9.0);
  drawClasp(86, 46, 9.0);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t * Math.PI / 24;

    data.fill(0);
    for (let y = 20; y < 140; y++) {
      const k = Math.max(0, (y - 44) / 92);
      const dx = Math.round(k * k * Math.sin(ph - k * 2.2) * 7.8);
      const srcRow = y * size;
      for (let x = 14; x < 140; x++) {
        const v = base[srcRow + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < size) data[srcRow + tx] = v === 2 ? BLACK : WHITE;
      }
    }

    if (t >= 4 && t < 16) {
      const r = Math.round(6.5 * pulse(t, 4, 9, 10, 16));
      if (r >= 2) sparkle(42, 45, r);
    }
    if (t >= 20 && t < 32) {
      const r = Math.round(6.5 * pulse(t, 20, 25, 26, 32));
      if (r >= 2) sparkle(85, 45, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return redcape_mono;
}
]);
