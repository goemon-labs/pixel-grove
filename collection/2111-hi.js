window.pixelBatch("2111-hi",[
function(){
const templehall_hi = (() => {
  // 寺の本堂　12fps・52コマ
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

  const tileRamp = [
    hex("#1c1c30"), hex("#2e304a"), hex("#474d6e"), hex("#657196"),
    hex("#899bbf"), hex("#b2c4e0"), hex("#d8e6f7"), hex("#f4f9ff")
  ];
  const woodRamp = [
    hex("#2b1218"), hex("#4a1e1c"), hex("#6e2e1e"), hex("#964222"),
    hex("#bd5c28"), hex("#de7d36"), hex("#f2a655"), hex("#ffd085")
  ];
  const stoneRamp = [
    hex("#262233"), hex("#403e57"), hex("#606380"), hex("#858da8"),
    hex("#afb8cf"), hex("#d5dced")
  ];
  const glowRamp = [hex("#6b2e16"), hex("#b85d1a"), hex("#f09b28"), hex("#ffd259"), hex("#fff2a8")];
  const goldCol = hex("#ffcb47"), goldD = hex("#a66318"), outD = hex("#21121c"), outM = hex("#3b2836");

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const cx = 82;

  function setPx(x, y, col, kind = 1) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = kind;
    baseBuf[i] = col;
  }

  function fillRectShade(x0, y0, x1, y1, ramp, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const v = clamp(fn(x, y), 0, 1);
        setPx(x, y, ramp[clamp(Math.floor(v * (ramp.length - 1) + d * 0.35), 0, ramp.length - 1)]);
      }
    }
  }

  // 1. Stone foundation podium & stepped plinth (y=118..140)
  fillRectShade(24, 118, 140, 134, stoneRamp, (x, y) => {
    const seam = (y === 125 || y === 126) ? -0.22 : 0;
    const block = ((Math.floor((x + (y > 125 ? 8 : 0)) / 16)) * 16 - x === -1) ? -0.2 : 0;
    let v = 0.52 - (y - 118) * 0.015 - Math.max(0, x - 90) * 0.004 + seam + block;
    if (y === 118 || y === 119) v += 0.25;
    if (y >= 132) v -= 0.18;
    return v;
  });
  fillRectShade(20, 134, 144, 139, stoneRamp, (x, y) => 0.42 - (y - 134) * 0.04 - Math.max(0, x - 100) * 0.003);

  // 2. Main hall wooden wall & deep under-eaves recess (y=72..118)
  fillRectShade(26, 72, 138, 118, woodRamp, (x, y) => {
    const board = (x % 7 === 0) ? -0.14 : 0;
    let v = 0.42 - Math.max(0, 82 - y) * 0.025 + board - Math.max(0, x - 95) * 0.003;
    if (y < 80) v *= 0.62;
    return v;
  });

  // Side lattice plaster panels flanking central portal
  for (const sx of [-1, 1]) {
    const px0 = cx + sx * 36 - 11, px1 = cx + sx * 36 + 11;
    fillRectShade(px0, 84, px1, 108, woodRamp, (x, y) => {
      const lx = x - px0, ly = y - 84;
      if (lx < 2 || lx > 20 || ly < 2 || ly > 22) return 0.22;
      const bar = (lx === 7 || lx === 15 || ly === 8 || ly === 16);
      return bar ? 0.25 : 0.72 - (ly / 22) * 0.16;
    });
  }

  // Thick round timber pillars + horizontal tie beams
  const pillars = [31, 56, 108, 133];
  for (const px of pillars) {
    fillRectShade(px - 4, 74, px + 4, 118, woodRamp, (x, y) => {
      const un = (x - px) / 4;
      const z = Math.sqrt(Math.max(0.05, 1 - un * un));
      let v = 0.26 + (-un * 0.34 + z * 0.38);
      if (y < 80) v *= 0.68;
      if (y > 114) v = 0.22;
      return v;
    });
  }
  // Horizontal beams & eave brackets
  fillRectShade(24, 74, 140, 79, woodRamp, (x, y) => (y === 74 ? 0.56 : y < 78 ? 0.34 : 0.14));
  fillRectShade(24, 114, 140, 118, woodRamp, (x, y) => (y === 114 ? 0.62 : 0.34));
  for (let x = 28; x <= 136; x += 12) {
    fillRectShade(x - 3, 70, x + 3, 74, woodRamp, (xx, yy) => 0.30 + (yy === 70 ? 0.2 : -0.05));
  }

  // Central wooden hall doorway dark recess (x=63..101, y=82..118)
  fillRectShade(63, 82, 101, 118, glowRamp, (x, y) => 0.08);

  // Ornamental gold temple tablet hanging under upper eaves
  fillRectShade(cx - 8, 70, cx + 8, 80, [goldD, hex("#d98b1a"), goldCol], (x, y) => {
    if (x === cx - 8 || x === cx + 8 || y === 70 || y === 80) return 0.9;
    return 0.25 + ((Math.abs(x - cx) < 4 && y > 72 && y < 78) ? 0.4 : 0);
  });

  // 3. Sweeping upturned curved tiled temple roof (kawara) y=24..72
  for (let y = 20; y <= 73; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = Math.abs(x - cx);
      // Curved upper silhouette sloping outward and curling gently upward at tips
      const normX = dx / 68;
      const topCurve = 25 + (dx < 38 ? 0 : Math.pow((dx - 38) / 30, 1.35) * 28);
      // Lower eave swoop curving gracefully upward near the corner eaves
      const ridgeBot = 68 - Math.pow(Math.max(0, normX - 0.58) / 0.42, 1.8) * 10;
      const slopeLimit = dx <= 40 ? 25 + Math.max(0, y - 25) * 0.0 : 0;
      // Flared trapezoidal main roof outline
      const roofHalfW = y < 34 ? 42 + (y - 24) * 0.3 : 42 + Math.pow((y - 34) / 34, 1.05) * 27;
      if (y < 23 || y > ridgeBot) continue;
      if (dx > roofHalfW + (dx > 55 && y < 56 ? 4 : 0)) continue;
      // Corner upward curl cutouts
      if (y < 52 && dx > 44 + (y - 34) * 1.15) continue;
      if (y >= 46 && y <= 55 && dx > roofHalfW - 1 && dx <= 69) {
        // upturned eave tip horn
      } else if (dx > roofHalfW) continue;

      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Heavy top main ridge beam (y=24..34)
      if (y <= 34 && dx <= 43) {
        let v = 0.44 + (y < 28 ? 0.24 : -0.14) - (dx > 36 ? -0.18 : 0);
        if (y === 24 || y === 25) v = 0.78 - (dx > 20 ? 0.14 : 0);
        if (dx >= 38 && y <= 29) v = 0.85; // flared golden/white ceramic shibi ridge caps
        if (y === 33 || y === 34) v = 0.16;
        setPx(x, y, tileRamp[clamp(Math.floor(clamp(v, 0, 1) * 7 + d * 0.3), 0, 7)], 1);
        continue;
      }

      // Alternating curved ceramic roof tile ribs radiating subtly outward
      const tNorm = clamp((y - 34) / (ridgeBot - 34), 0, 1);
      const fanX = (x - cx) / (1 + tNorm * 0.36);
      const rib = Math.sin(fanX * 0.96);
      const horizOverlap = ((y - 34) % 7 === 0) ? -0.18 : 0;
      let v = 0.40 + rib * 0.22 - tNorm * 0.08 - Math.max(0, x - cx) * 0.002 + horizOverlap;
      // Diagonal bright corner ridge beams (kudari-mune)
      if (Math.abs(dx - (38 + tNorm * 28)) < 3.6) v = 0.66 - (y - 34) * 0.006;
      // Front round eave end-tile dots along bottom rim
      if (y >= ridgeBot - 4) {
        v = rib > 0.2 ? 0.82 : 0.18;
      }
      setPx(x, y, tileRamp[clamp(Math.floor(clamp(v, 0, 1) * 7 + d * 0.35), 0, 7)], 1);
    }
  }

  // Front short stone staircase (3 crisp steps centered y=118..141)
  for (let s = 0; s < 3; s++) {
    const sy = 118 + s * 7;
    const sw = 24 + s * 3;
    fillRectShade(cx - sw, sy, cx + sw, sy + 6, stoneRamp, (x, y) => {
      if (y <= sy + 2) return 0.82 - Math.abs(x - cx) * 0.004;
      if (y === sy + 6) return 0.22;
      return 0.48 - Math.max(0, x - cx) * 0.005;
    });
  }

  // Pre-render single carved wooden sliding panel door (width 18, height 35)
  const dW = 18, dH = 35;
  const doorPixels = new Uint32Array(dW * dH);
  for (let j = 0; j < dH; j++) {
    for (let i = 0; i < dW; i++) {
      const border = i < 2 || i >= dW - 2 || j < 2 || j >= dH - 2 || j === 11 || j === 24;
      const bar = i === 8 || i === 9 || j === 17 || j === 18;
      let v = border ? 0.28 : bar ? 0.38 : 0.56 - (j / dH) * 0.14;
      if (j > 12 && j < 23 && i > 3 && i < dW - 4 && !bar) v = 0.68; // upper translucent shoji-like lattice tone
      doorPixels[j * dW + i] = woodRamp[clamp(Math.floor(v * 7), 0, 7)];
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
        sprite[i] = y > 96 || x > 124 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 52;
    const open = pulse(t, 6, 19, 29, 45);
    const gap = Math.round(13 * open); // inner open half-width

    // Warm sanctuary glow spilling inside doorway + gently onto top stone step
    if (gap > 0) {
      for (let y = 82; y <= 117; y++) {
        const row = y * size;
        for (let x = cx - gap; x <= cx + gap; x++) {
          const dist = Math.abs(x - cx) / Math.max(1, gap);
          const v = clamp(0.95 - dist * 0.38 - Math.abs(y - 102) * 0.015 + open * 0.14, 0, 1);
          const d = bayer[y & 3][x & 3] / 16 - 0.5;
          data[row + x] = glowRamp[clamp(Math.floor(v * 4 + d * 0.35), 0, 4)];
        }
      }
      // Golden spill reflected across front stone staircase top
      const spillW = gap + Math.round(14 * open);
      for (let y = 118; y <= 130; y++) {
        const row = y * size;
        const fall = 1 - (y - 118) / 13;
        for (let x = cx - spillW; x <= cx + spillW; x++) {
          if (!data[row + x]) continue;
          const dist = Math.abs(x - cx) / Math.max(1, spillW);
          const intensity = (1 - dist) * fall * open;
          if (intensity > 0.25 + (bayer[y & 3][x & 3] / 16) * 0.2) {
            data[row + x] = intensity > 0.62 ? glowRamp[4] : glowRamp[3];
          }
        }
      }
    }

    // Left & right sliding doors
    const dw = dW - Math.round(gap * 0.92);
    for (let j = 0; j < dH; j++) {
      const ty = 83 + j;
      const row = ty * size;
      for (let i = 0; i < dw; i++) {
        const srcCol = doorPixels[j * dW + Math.round(i * (dW - 1) / Math.max(1, dw - 1))];
        // Left door anchored at x=64
        data[row + (64 + i)] = srcCol;
        // Right door anchored at x=100 - dw
        data[row + (100 - dw + i)] = srcCol;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return templehall_hi;
},
function(){
const restaurant_hi = (() => {
  // レストラン　12fps・48コマ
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

  const brickRamp = [hex("#451b1a"), hex("#6b2a1e"), hex("#944126"), hex("#bd5e32"), hex("#de8547"), hex("#f2b06f")];
  const creamRamp = [hex("#8c6848"), hex("#bd976e"), hex("#e3c69c"), hex("#f7e7c6"), hex("#fff8e3")];
  const redRamp = [hex("#5e1128"), hex("#99152d"), hex("#d42237"), hex("#f5454d"), hex("#ff8885")];
  const whiteRamp = [hex("#8da1c4"), hex("#bdcfe8"), hex("#e3eeff"), hex("#ffffff")];
  const glassOff = [hex("#0e325c"), hex("#14599c"), hex("#1c91e3"), hex("#5ed0ff"), hex("#c7f6ff")];
  const glassOn = [hex("#b55517"), hex("#eb8e1d"), hex("#ffc63b"), hex("#ffe67d"), hex("#fff9cc")];
  const goldRamp = [hex("#663114"), hex("#b56c18"), hex("#edb124"), hex("#ffe169")];
  const woodRamp = [hex("#38171c"), hex("#632b20"), hex("#8f4324"), hex("#bf6832")];
  const stoneRamp = [hex("#3a3954"), hex("#5e6485"), hex("#8c96b8"), hex("#c4cfe6")];
  const outD = hex("#24121b"), outM = hex("#452328");

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const cx = 82;

  function setPx(x, y, col, kind = 1) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = kind;
    baseBuf[i] = col;
  }

  // 1. Stone curb base (y=130..138)
  for (let y = 130; y <= 138; y++) {
    for (let x = 22; x <= 142; x++) {
      const seam = (x % 20 === 0) ? -0.15 : 0;
      const v = clamp(0.65 - (y - 130) * 0.06 + seam, 0, 1);
      setPx(x, y, stoneRamp[clamp(Math.floor(v * 3), 0, 3)]);
    }
  }

  // 2. Main single-story bistro brick/plaster facade (x=24..140, y=56..131)
  for (let y = 56; y <= 131; y++) {
    for (let x = 24; x <= 140; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Flat warm cornice parapet at top (y=56..68)
      if (y <= 67) {
        let v = 0.58 - (y - 56) * 0.02;
        if (y <= 59) v = 0.85;
        if (y >= 65) v = 0.24;
        setPx(x, y, brickRamp[clamp(Math.floor(v * 5 + d * 0.3), 0, 5)]);
        continue;
      }
      // Cream stucco lower wall wainscot (y=114..130)
      if (y >= 114 && x < 100) {
        const panel = ((x - 28) % 22 === 0) || y === 114 || y === 115 || y === 129;
        let v = panel ? 0.28 : 0.72 - (y - 114) * 0.015;
        setPx(x, y, creamRamp[clamp(Math.floor(v * 4 + d * 0.3), 0, 4)]);
        continue;
      }
      // Warm brickwork facade texture
      const rowB = Math.floor(y / 6);
      const bx = (x + (rowB & 1) * 7) % 14;
      const mortar = (y % 6 === 0) || (bx === 0);
      let v = mortar ? 0.20 : 0.55 - Math.max(0, x - 90) * 0.003 + ((rowB * 17 + bx) % 5) * 0.03;
      setPx(x, y, brickRamp[clamp(Math.floor(clamp(v, 0, 1) * 5 + d * 0.32), 0, 5)]);
    }
  }

  // 3. Large front picture pane wooden frame (x=32..94, y=82..114)
  for (let y = 82; y <= 114; y++) {
    for (let x = 32; x <= 94; x++) {
      if (x <= 35 || x >= 91 || y <= 85 || y >= 111) {
        setPx(x, y, woodRamp[y <= 85 ? 2 : y >= 111 ? 3 : 1]);
      } else {
        setPx(x, y, glassOff[0], 2);
      }
    }
  }

  // 4. Side wooden entry door with small glass pane & brass handle (x=101..132, y=82..131)
  for (let y = 82; y <= 131; y++) {
    for (let x = 101; x <= 132; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (x <= 104 || x >= 129 || y <= 85) {
        setPx(x, y, woodRamp[0]);
      } else if (x >= 109 && x <= 124 && y >= 90 && y <= 110) {
        const g = (x === 109 || x === 124 || y === 90 || y === 110) ? woodRamp[1] :
                  glassOff[clamp(Math.floor((0.9 - ((x - 109) + (y - 90)) * 0.025) * 4 + d * 0.3), 0, 4)];
        setPx(x, y, g);
      } else {
        const v = 0.56 - (y - 85) * 0.008;
        setPx(x, y, woodRamp[clamp(Math.floor(v * 3 + d * 0.3), 0, 3)]);
      }
    }
  }
  // Door brass handle knob & step
  for (let y = 113; y <= 120; y++) {
    for (let x = 106; x <= 109; x++) setPx(x, y, goldRamp[y < 116 ? 3 : 1]);
  }
  for (let y = 128; y <= 136; y++) {
    for (let x = 98; x <= 136; x++) setPx(x, y, stoneRamp[y < 131 ? 3 : 1]);
  }

  // 5. Round golden-rimmed crimson fork & knife roof sign (cx=82, cy=36, r=21)
  const signY = 38, signR = 22;
  for (let y = signY - signR; y <= signY + signR; y++) {
    for (let x = cx - signR; x <= cx + signR; x++) {
      const dx = x - cx, dy = y - signY;
      const rr = Math.hypot(dx, dy);
      if (rr > signR) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (rr > signR - 3.6) {
        const v = clamp(0.68 - (dx + dy) * 0.015, 0.1, 1);
        setPx(x, y, goldRamp[clamp(Math.floor(v * 3 + d * 0.3), 0, 3)]);
      } else {
        // Check fork (left: x=-8..-4) and knife (right: x=4..10) crisp white icons!
        let isCutlery = false;
        // Fork shaft & head
        if (dx >= -8 && dx <= -5 && dy >= -2 && dy <= 12) isCutlery = true;
        if (dx >= -10 && dx <= -3 && dy >= -4 && dy <= -1) isCutlery = true;
        if (dy >= -12 && dy <= -4 && (dx === -10 || dx === -7 || dx === -6 || dx === -3)) isCutlery = true;
        // Knife handle & curved blade
        if (dx >= 4 && dx <= 7 && dy >= 1 && dy <= 12) isCutlery = true;
        if (dx >= 4 && dx <= 10 && dy >= -12 && dy <= 2 && (dx - 4) <= 6 - Math.max(0, -6 - dy) * 0.85) isCutlery = true;

        if (isCutlery) {
          setPx(x, y, dx < 0 && dy < 4 ? whiteRamp[3] : whiteRamp[2]);
        } else {
          const v = clamp(0.55 - (dx * 0.01 + dy * 0.014), 0.15, 0.9);
          setPx(x, y, redRamp[clamp(Math.floor(v * 4 + d * 0.32), 0, 4)]);
        }
      }
    }
  }

  // Selective colored outline around building + sign
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 128 ? outD : outM;
      }
    }
  }

  // Precompute scalloped red-and-white awning strip (width=126, base height=26)
  const awW = 128, awH = 27;
  const awBuf = new Uint32Array(awW * awH);
  for (let j = 0; j < awH; j++) {
    for (let i = 0; i < awW; i++) {
      const stripe = Math.floor(i / 12.8);
      const isRed = (stripe & 1) === 0;
      const localX = (i % 12.8) / 12.8 - 0.5;
      // Scalloped hanging fringe along bottom
      const droop = Math.sqrt(Math.max(0, 0.25 - localX * localX)) * 12;
      if (j > 20 + droop) continue;
      const d = bayer[j & 3][i & 3] / 16 - 0.5;
      let v = 0.72 - j * 0.02 + (j < 4 ? 0.18 : 0) + (j > 16 ? -0.18 : 0);
      if (Math.abs(localX) > 0.43) v -= 0.16;
      const col = isRed
        ? redRamp[clamp(Math.floor(clamp(v, 0, 1) * 4 + d * 0.3), 0, 4)]
        : whiteRamp[clamp(Math.floor(clamp(v + 0.12, 0, 1) * 3 + d * 0.3), 0, 3)];
      awBuf[j * awW + i] = col;
    }
  }
  // Awning outline helper pixels
  const awOut = new Uint32Array(awW * awH);
  for (let j = 0; j < awH; j++) {
    for (let i = 0; i < awW; i++) {
      const c = awBuf[j * awW + i];
      if (c) { awOut[j * awW + i] = c; continue; }
      if ((i > 0 && awBuf[j * awW + i - 1]) || (i < awW - 1 && awBuf[j * awW + i + 1]) ||
          (j > 0 && awBuf[(j - 1) * awW + i]) || (j < awH - 1 && awBuf[(j + 1) * awW + i])) {
        awOut[j * awW + i] = outD;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 48;
    const lit = t >= 11 && t < 37;
    const breeze = Math.sin(t * Math.PI / 12);

    // Big picture glass pane (warm lit dining glow vs cool sky reflection)
    const pal = lit ? glassOn : glassOff;
    for (let y = 86; y <= 110; y++) {
      const row = y * size;
      for (let x = 36; x <= 90; x++) {
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        let v;
        if (lit) {
          const glow = 1 - Math.hypot((x - 63) / 36, (y - 95) / 22);
          v = clamp(0.45 + glow * 0.55 + d * 0.14, 0, 1);
        } else {
          const streak = Math.sin(((x - 36) + (y - 86) * 0.85) * 0.22);
          v = clamp(0.32 + (streak > 0.2 ? 0.36 : 0.08) + (110 - y) * 0.015 + d * 0.14, 0, 1);
        }
        // Subtle wooden muntin crossbars
        if (x === 62 || x === 63 || y === 97 || y === 98) {
          data[row + x] = woodRamp[lit ? 1 : 0];
        } else {
          data[row + x] = pal[clamp(Math.floor(v * (pal.length - 1)), 0, pal.length - 1)];
        }
      }
    }
    // Small hanging glass glint on upper panes
    if (lit) {
      for (let x = 44; x <= 48; x++) data[89 * size + x] = glassOn[4];
      for (let x = 74; x <= 78; x++) data[89 * size + x] = glassOn[4];
    }

    // Flap bottom edge of scalloped awning slightly in breeze
    const curH = Math.round(awH * (1 + 0.09 * breeze));
    const awX0 = cx - (awW >> 1);
    const awY0 = 60;
    for (let j = 0; j < curH; j++) {
      const sj = Math.min(awH - 1, Math.round(j * (awH - 1) / Math.max(1, curH - 1)));
      const ty = awY0 + j;
      if (ty < 0 || ty >= size) continue;
      const row = ty * size;
      const sRow = sj * awW;
      for (let i = 0; i < awW; i++) {
        const col = awOut[sRow + i];
        if (col) data[row + awX0 + i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return restaurant_hi;
},
function(){
const barberpole_hi = (() => {
  // 理髪店のサインポール　12fps・16コマ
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

  const silverRamp = [
    hex("#1f2036"), hex("#323654"), hex("#4c5782"), hex("#6f82b0"),
    hex("#98b0d9"), hex("#c2d7f0"), hex("#e6f2ff"), hex("#ffffff")
  ];
  const redRamp = [hex("#5c1026"), hex("#99142c"), hex("#d42437"), hex("#f5454d"), hex("#ff8f8c")];
  const blueRamp = [hex("#112154"), hex("#144296"), hex("#1575d6"), hex("#3aa9ff"), hex("#9ee0ff")];
  const whiteRamp = [hex("#7e94ba"), hex("#b5c9e3"), hex("#ddebff"), hex("#ffffff")];
  const outD = hex("#18162b"), outM = hex("#363b5e");

  const cx = 80;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  // Pre-render top/bottom chrome domes, stepped collars, and back frame (y=16..143)
  function capProfile(y) {
    // Top cap: dome y=18..43, collar y=43..51
    if (y >= 17 && y <= 51) {
      if (y < 43) {
        const t = (y - 17) / 26;
        return Math.sqrt(Math.max(0, 1 - Math.pow(1 - t, 2))) * 27;
      }
      if (y <= 47) return 31; // upper flared rim
      return 27;
    }
    // Bottom cap: collar y=109..117, inverted dome y=117..143
    if (y >= 109 && y <= 143) {
      if (y <= 113) return 27;
      if (y <= 117) return 31; // lower flared rim
      const t = (143 - y) / 26;
      return Math.sqrt(Math.max(0, 1 - Math.pow(1 - t, 2))) * 27;
    }
    // Glass cylinder body y=52..108
    if (y > 51 && y < 109) return 23;
    return -1;
  }

  for (let y = 14; y < size - 14; y++) {
    const rad = capProfile(y);
    if (rad <= 0) continue;
    for (let x = cx - 34; x <= cx + 34; x++) {
      const dx = x - cx;
      if (Math.abs(dx) > rad) continue;
      const i = y * size + x;
      const un = dx / rad;
      const z = Math.sqrt(Math.max(0.05, 1 - un * un));
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      if (y > 51 && y < 109) {
        occ[i] = 2; // dynamic rotating stripe glass cylinder
      } else {
        occ[i] = 1; // chrome metal cap
        // Glossy metallic chrome band lighting
        const refl = Math.cos((un + 0.34) * 3.1);
        let lum = 0.22 + Math.max(0, refl) * 0.58 + (un > 0.58 ? 0.20 : 0) + z * 0.14;
        if (y >= 17 && y < 43) {
          const ny = (43 - y) / 26;
          lum = clamp(lum + ny * 0.16, 0, 1);
        }
        if (y > 117) {
          lum -= (y - 117) * 0.015;
        }
        // Dark collar ring creases
        if (y === 43 || y === 48 || y === 51 || y === 109 || y === 112 || y === 117) lum *= 0.45;
        baseBuf[i] = silverRamp[clamp(Math.floor(clamp(lum, 0, 1) * 7 + d * 0.35), 0, 7)];
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i] === 1) {
        sprite[i] = baseBuf[i];
      } else if (!occ[i] && (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size])) {
        sprite[i] = y > 108 || x > cx + 16 ? outD : outM;
      }
    }
  }

  // Collect cylinder pixels for ultra-fast animation
  const cylR = 23;
  const stripeLUT = [redRamp, whiteRamp, blueRamp, whiteRamp];

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 16;

    // Rotating helical red-white-blue stripes rising seamlessly across 16 frames
    for (let y = 52; y <= 108; y++) {
      const row = y * size;
      const topAO = y < 56 ? (y - 52) / 4 : y > 104 ? (108 - y) / 4 : 1;
      for (let x = cx - cylR; x <= cx + cylR; x++) {
        const dx = x - cx;
        const un = dx / cylR;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        // Phase combines y + curved perspective wrap + upward frame shift
        const uCurved = Math.asin(clamp(un, -1, 1)) * 11.5;
        const phase = ((y + uCurved + t * 2.0 + 128) % 32) / 8;
        const sIdx = Math.floor(phase) & 3;
        const ramp = stripeLUT[sIdx];

        const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
        let lum = 0.24 - un * 0.34 + nz * 0.42;
        if (un > 0.65) lum += 0.14; // right rim bounce light
        lum *= (0.58 + 0.42 * topAO);

        // Opaque crisp vertical glass specular reflection streaks on left & thin edge right
        if (dx >= -14 && dx <= -8 && (y < 90 || y > 95)) {
          data[row + x] = whiteRamp[3];
        } else if (dx >= 17 && dx <= 18 && y > 58 && y < 102) {
          data[row + x] = whiteRamp[2];
        } else {
          data[row + x] = ramp[clamp(Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + d * 0.35), 0, ramp.length - 1)];
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return barberpole_hi;
},
function(){
const clawmachine_hi = (() => {
  // クレーンゲーム機　12fps・60コマ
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

  const pinkRamp = [hex("#59112f"), hex("#8c1747"), hex("#c72c69"), hex("#ed558f"), hex("#ff96bc"), hex("#ffd4e3")];
  const steelRamp = [hex("#202138"), hex("#3a4166"), hex("#63739e"), hex("#96acd4"), hex("#cde0f7"), hex("#ffffff")];
  const glassRamp = [hex("#0e325c"), hex("#1265b8"), hex("#1ea0f0"), hex("#66d4ff"), hex("#baf2ff"), hex("#f0fcff")];
  const goldRamp = [hex("#663114"), hex("#bf7019"), hex("#f5b828"), hex("#ffeb85")];
  const redRamp = [hex("#610f26"), hex("#bd1734"), hex("#f33743"), hex("#ff8f8c")];
  const outD = hex("#1b132b"), outM = hex("#3e2042");

  const cx = 82;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  function setPx(x, y, col, kind = 1) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = kind;
    baseBuf[i] = col;
  }

  // 1. Main upright arcade cabinet body (x=34..130, y=18..144)
  for (let y = 18; y <= 144; y++) {
    for (let x = 34; x <= 130; x++) {
      // Rounded upper corners & subtle base taper
      const dxC = x < 42 ? 42 - x : x > 122 ? x - 122 : 0;
      const dyC = y < 26 ? 26 - y : y > 138 ? y - 138 : 0;
      if (dxC && dyC && Math.hypot(dxC, dyC) > 8.2) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let v = 0.60 - Math.max(0, x - 88) * 0.004 - (y > 96 ? 0.14 : 0);
      if (y <= 22) v += 0.25;
      if (y === 34 || y === 97 || y === 116) v = 0.16;
      setPx(x, y, pinkRamp[clamp(Math.floor(clamp(v, 0, 1) * 5 + d * 0.3), 0, 5)]);
    }
  }

  // Decorative canopy marquee accent stripe (NO text!)
  for (let y = 22; y <= 31; y++) {
    for (let x = 44; x <= 120; x++) {
      const dist = Math.abs(x - cx);
      if (dist < 16) setPx(x, y, goldRamp[y < 26 ? 3 : 2]);
      else setPx(x, y, pinkRamp[y < 25 ? 5 : 3]);
    }
  }

  // 2. Interior deep cyan glass display cavity (x=44..120, y=38..94)
  for (let y = 38; y <= 94; y++) {
    for (let x = 44; x <= 120; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (y <= 41) {
        setPx(x, y, steelRamp[1]); // dark ceiling track housing
      } else {
        // Horizontal back metal rail bar
        let v = 0.55 - Math.abs(x - 74) * 0.004 + (94 - y) * 0.008;
        if (y >= 42 && y <= 46) v = 0.22; // track groove
        else if (y >= 90) v = 0.30; // deck floor shadow
        setPx(x, y, glassRamp[clamp(Math.floor(clamp(v, 0, 1) * 5 + d * 0.32), 0, 5)], 2);
      }
    }
  }

  // Subtle recessed rail along upper-back glass cavity
  for (let x = 46; x <= 118; x++) {
    setPx(x, 45, steelRamp[2], 2);
    setPx(x, 46, steelRamp[3], 2);
  }

  // 3. Lower front console panel (y=98..116)
  for (let y = 98; y <= 116; y++) {
    for (let x = 36; x <= 128; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let v = 0.72 - (y - 98) * 0.016 - Math.max(0, x - 92) * 0.004;
      if (y <= 100) v = 0.90;
      if (y >= 114) v = 0.20;
      setPx(x, y, pinkRamp[clamp(Math.floor(clamp(v, 0, 1) * 5 + d * 0.3), 0, 5)]);
    }
  }

  // Red arcade joystick on left console + yellow push button right of it
  for (let y = 96; y <= 108; y++) {
    for (let x = 52; x <= 62; x++) {
      const dx = x - 57, dy = y - 101;
      const rr = Math.hypot(dx, dy);
      if (rr <= 5.2) {
        setPx(x, y, rr < 2.2 && dx < 0 && dy < 0 ? redRamp[3] : redRamp[dx + dy > 2 ? 0 : 2]);
      } else if (Math.abs(dx) <= 1 && y > 105 && y <= 109) {
        setPx(x, y, steelRamp[2]);
      }
    }
  }
  for (let y = 104; y <= 111; y++) {
    for (let x = 70; x <= 84; x++) {
      const dd = Math.hypot((x - 77) / 7, (y - 107.5) / 3.8);
      if (dd <= 1.0) setPx(x, y, goldRamp[dd > 0.72 ? 0 : y < 107 ? 3 : 2]);
    }
  }

  // 4. Lower base: dark prize drop chute (left) & coin return panel (right)
  for (let y = 122; y <= 139; y++) {
    for (let x = 44; x <= 80; x++) {
      const border = x <= 46 || x >= 78 || y <= 124 || y >= 137;
      setPx(x, y, border ? steelRamp[y < 126 ? 3 : 1] : hex("#121226"));
    }
  }
  for (let y = 124; y <= 137; y++) {
    for (let x = 94; x <= 118; x++) {
      const border = x <= 96 || x >= 116 || y <= 126 || y >= 135;
      setPx(x, y, border ? steelRamp[2] : (x === 106 ? steelRamp[0] : steelRamp[3]));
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
        sprite[i] = y > 96 || x > 120 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function plot(x, y, c) {
    if (x >= 44 && x <= 120 && y >= 42 && y <= 94) data[y * size + x] = c;
  }
  function drawSeg(x0, y0, x1, y1, w, c) {
    const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= len; s++) {
      const px = Math.round(x0 + (x1 - x0) * s / len);
      const py = Math.round(y0 + (y1 - y0) * s / len);
      for (let dy = -w; dy <= w; dy++) {
        for (let dx = -w; dx <= w; dx++) {
          if (Math.hypot(dx, dy) <= w + 0.3) plot(px + dx, py + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 60;

    // Animated silver 3-prong claw moving right -> descending -> pinching -> ascending -> returning
    const cxClaw = Math.round(64 + 34 * pulse(t, 2, 12, 42, 55));
    const cyClaw = Math.round(54 + 20 * pulse(t, 11, 19, 26, 39));
    const pinch = pulse(t, 20, 26, 36, 45);
    const spread = Math.round(13 - pinch * 7);

    // Trolley carriage on ceiling track
    for (let y = 41; y <= 49; y++) {
      for (let x = cxClaw - 7; x <= cxClaw + 7; x++) {
        plot(x, y, y < 44 ? steelRamp[4] : steelRamp[1]);
      }
    }
    // Vertical steel cable
    for (let y = 49; y < cyClaw; y++) {
      plot(cxClaw - 1, y, steelRamp[1]);
      plot(cxClaw, y, steelRamp[4]);
      plot(cxClaw + 1, y, steelRamp[1]);
    }
    // Center rear prong
    drawSeg(cxClaw, cyClaw + 6, cxClaw, cyClaw + 18, 1, steelRamp[2]);
    // Left & right hinged curved pincer prongs
    const kneeY = cyClaw + 11;
    const tipY = cyClaw + 19;
    drawSeg(cxClaw - 4, cyClaw + 4, cxClaw - spread, kneeY, 1, steelRamp[0]);
    drawSeg(cxClaw - spread, kneeY, cxClaw - Math.max(2, spread - 5), tipY, 1, steelRamp[0]);
    drawSeg(cxClaw - 3, cyClaw + 4, cxClaw - spread + 1, kneeY, 0, steelRamp[4]);
    drawSeg(cxClaw - spread + 1, kneeY, cxClaw - Math.max(2, spread - 5) + 1, tipY, 0, steelRamp[4]);

    drawSeg(cxClaw + 4, cyClaw + 4, cxClaw + spread, kneeY, 1, steelRamp[0]);
    drawSeg(cxClaw + spread, kneeY, cxClaw + Math.max(2, spread - 5), tipY, 1, steelRamp[0]);
    drawSeg(cxClaw + 3, cyClaw + 4, cxClaw + spread - 1, kneeY, 0, steelRamp[3]);

    // Cylindrical motor hub cap
    for (let y = cyClaw - 5; y <= cyClaw + 7; y++) {
      for (let x = cxClaw - 8; x <= cxClaw + 8; x++) {
        const rr = Math.hypot((x - cxClaw) / 8, (y - cyClaw - 1) / 6.2);
        if (rr <= 1.0) {
          const lit = rr > 0.8 ? steelRamp[0] : (x < cxClaw - 1 && y < cyClaw ? steelRamp[5] : rr < 0.35 ? redRamp[2] : steelRamp[3]);
          plot(x, y, lit);
        }
      }
    }

    // Crisp opaque glass reflection diagonal sheen bands over the front glass
    for (let y = 41; y <= 92; y++) {
      const gx = 52 + Math.round((y - 41) * 0.48);
      if (gx >= 46 && gx < 118) {
        data[y * size + gx] = glassRamp[5];
        data[y * size + gx + 1] = glassRamp[4];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clawmachine_hi;
},
function(){
const capsulemachine_hi = (() => {
  // カプセルトイ販売機　12fps・52コマ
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

  const redRamp = [hex("#590e22"), hex("#96132b"), hex("#d42237"), hex("#f5454d"), hex("#ff8885"), hex("#ffd1d0")];
  const steelRamp = [hex("#1f2136"), hex("#3a4266"), hex("#6375a3"), hex("#9ab2db"), hex("#d4e4f7"), hex("#ffffff")];
  const glassRamp = [hex("#6d96c2"), hex("#9ec8ed"), hex("#c9e9ff"), hex("#e8f7ff"), hex("#ffffff")];
  const goldRamp = [hex("#6b3414"), hex("#d98b18"), hex("#ffd042")];
  const outD = hex("#1f1224"), outM = hex("#471b2d");

  const cx = 80;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  function setPx(x, y, col, kind = 1) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = kind;
    baseBuf[i] = col;
  }

  // Helper to paint a crisp opaque 3D glossy toy capsule (top half white/clear, bottom colored!)
  function drawCapsule(px, py, r, bottomHex, hiHex, darkHex) {
    const cBot = hex(bottomHex), cHi = hex(hiHex), cDk = hex(darkHex);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.9) continue;
        if (d > r) {
          setPx(px + i, py + j, hex("#26243d"));
          continue;
        }
        const un = i / r, vn = j / r;
        let col;
        if (vn < -0.08) {
          // Clear/white glossy upper capsule dome
          col = Math.hypot(un + 0.35, vn + 0.42) < 0.36 ? steelRamp[5] : un + vn > 0.25 ? glassRamp[1] : glassRamp[3];
        } else if (vn < 0.08) {
          col = steelRamp[1]; // capsule equatorial seam
        } else {
          col = un > 0.35 || vn > 0.72 ? cDk : un < -0.25 ? cHi : cBot;
        }
        setPx(px + i, py + j, col);
      }
    }
  }

  // 1. Rounded crimson top lid cap (y=17..35)
  for (let y = 17; y <= 34; y++) {
    for (let x = 44; x <= 116; x++) {
      const dx = Math.abs(x - cx);
      const t = (34 - y) / 17;
      const hw = 36 - Math.pow(t, 2.2) * 14;
      if (dx > hw) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const v = clamp(0.68 - (x - cx) * 0.008 + (y < 23 ? 0.2 : -0.14), 0, 1);
      setPx(x, y, redRamp[clamp(Math.floor(v * 5 + d * 0.3), 0, 5)]);
    }
  }

  // 2. Transparent spherical/rounded globe interior background (cx=80, cy=58, rx=46, ry=31)
  for (let y = 32; y <= 84; y++) {
    for (let x = 32; x <= 128; x++) {
      const d = Math.hypot((x - cx) / 48, (y - 58) / 28);
      if (d > 1.0) continue;
      const v = clamp(0.75 - d * 0.35, 0, 1);
      setPx(x, y, glassRamp[clamp(Math.floor(v * 3), 0, 3)], 2);
    }
  }

  // Fill globe with colorful toy capsules (back to front!)
  drawCapsule(58, 43, 10, "#43b746", "#a8f05b", "#17703b");
  drawCapsule(82, 42, 10, "#9556e7", "#cba8ff", "#4f2587");
  drawCapsule(104, 46, 10, "#1adac3", "#9effed", "#0b6e78");
  drawCapsule(46, 56, 10, "#f33743", "#ff8d8a", "#8a152e");
  drawCapsule(70, 55, 11, "#148cef", "#85dcff", "#124c9e");
  drawCapsule(96, 58, 11, "#ffbf24", "#fff08a", "#b06512");
  drawCapsule(112, 65, 10, "#da3973", "#ff9bc0", "#7d143d");
  drawCapsule(54, 70, 11, "#ffbf24", "#fff08a", "#b06512");
  drawCapsule(78, 72, 11, "#43b746", "#a8f05b", "#17703b");
  drawCapsule(99, 73, 10, "#f33743", "#ff8d8a", "#8a152e");

  // Crisp opaque curved glass specular highlight arc over globe
  for (let y = 33; y <= 83; y++) {
    for (let x = 33; x <= 127; x++) {
      const rr = Math.hypot((x - cx) / 48, (y - 58) / 28);
      if (rr > 1.0) continue;
      if (rr > 0.88 && (x < cx || y > 72)) {
        setPx(x, y, x < cx && y < 60 ? glassRamp[4] : glassRamp[2]);
      } else if (rr > 0.62 && rr < 0.78 && x < cx - 16 && y < 56) {
        setPx(x, y, glassRamp[4]);
      }
    }
  }

  // 3. Lower red metal pedestal body (y=82..142)
  for (let y = 82; y <= 142; y++) {
    for (let x = 41; x <= 119; x++) {
      const dx = Math.abs(x - cx);
      const hw = y < 90 ? 39 - (y - 82) * 0.25 : y > 134 ? 37 - (y - 134) * 0.45 : 37;
      if (dx > hw) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let v = 0.58 - (x - cx) * 0.008;
      if (y <= 85) v = 0.82;
      if (y >= 88 && y <= 90) v = 0.20;
      if (y >= 137) v = 0.22;
      setPx(x, y, redRamp[clamp(Math.floor(clamp(v, 0, 1) * 5 + d * 0.3), 0, 5)]);
    }
  }

  // Coin slot brass indicator plate on left
  for (let y = 98; y <= 110; y++) {
    for (let x = 48; x <= 57; x++) {
      const isSlot = (x === 52 || x === 53) && y >= 101 && y <= 107;
      setPx(x, y, isSlot ? hex("#201424") : goldRamp[y < 102 ? 2 : 1]);
    }
  }

  // Circular silver rotary bezel plate (cx=80, cy=103, r=15)
  for (let y = 87; y <= 119; y++) {
    for (let x = 64; x <= 96; x++) {
      const rr = Math.hypot(x - cx, y - 103);
      if (rr > 15.5) continue;
      if (rr > 13.5) setPx(x, y, steelRamp[0]);
      else {
        const v = clamp(0.65 - (x - cx) * 0.02 - (y - 103) * 0.02, 0.2, 0.96);
        setPx(x, y, steelRamp[clamp(Math.floor(v * 5), 0, 5)]);
      }
    }
  }

  // Dark dispenser chute cavity (x=61..99, y=121..136)
  for (let y = 121; y <= 136; y++) {
    for (let x = 61; x <= 99; x++) {
      const border = x <= 63 || x >= 97 || y <= 123 || y >= 134;
      setPx(x, y, border ? steelRamp[y < 125 ? 2 : 0] : hex("#141224"));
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
        sprite[i] = y > 96 || x > 118 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 52;
    const spin = Math.PI * pulse(t, 2, 20, 35, 48);

    // Toy capsule drops & bounces inside dispenser chute
    if (t > 17 && t < 42) {
      const bounce = Math.round(4 * pulse(t, 23, 25, 26, 29));
      const amt = pulse(t, 17, 23, 36, 42);
      const r = Math.max(2, Math.round(7.5 * amt));
      const tx = Math.round(cx + (1 - amt) * 10);
      const ty = 128 - bounce;
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          const d = Math.hypot(i, j);
          if (d > r) continue;
          const x = tx + i, y = ty + j;
          if (x < 64 || x > 96 || y < 124 || y > 133) continue;
          data[y * size + x] = j < 0 ? (i < 0 ? steelRamp[5] : glassRamp[2]) : (i > 2 ? hex("#0b6e78") : hex("#1adac3"));
        }
      }
    }

    // Rotating chunky white/silver crank handle bar
    const ca = Math.cos(spin), sa = Math.sin(spin);
    for (let j = -14; j <= 14; j++) {
      for (let i = -14; i <= 14; i++) {
        const lx = i * ca + j * sa;
        const ly = -i * sa + j * ca;
        if (Math.abs(lx) <= 13 && Math.abs(ly) <= 4.2 && Math.hypot(i, j) <= 13.5) {
          const edge = Math.abs(lx) > 11.8 || Math.abs(ly) > 3.1;
          const col = edge ? steelRamp[0] : ly < -1.0 ? steelRamp[5] : ly < 1.2 ? steelRamp[4] : steelRamp[2];
          data[(103 + j) * size + (cx + i)] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return capsulemachine_hi;
},
function(){
const noren_hi = (() => {
  // のれん　12fps・48コマ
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

  const indigoRamp = [
    hex("#131738"), hex("#1c2659"), hex("#24397d"), hex("#304fa3"),
    hex("#436bc4"), hex("#638ce0"), hex("#8db4f5")
  ];
  const rodRamp = [hex("#381818"), hex("#632b1c"), hex("#964724"), hex("#c96e32"), hex("#eba055"), hex("#ffd085")];
  const outD = hex("#121329"), outM = hex("#1f254f"), outRD = hex("#291314");

  const occRod = new Uint8Array(size * size);
  const rodBuf = new Uint32Array(size * size);

  // Wooden horizontal hanging pole (x=14..150, y=38..49)
  for (let y = 37; y <= 50; y++) {
    for (let x = 14; x <= 150; x++) {
      const cap = x < 17 || x > 147;
      if (y < 38 || y > 49) {
        if (!cap) continue;
        if (y === 37 && (x === 14 || x === 150)) continue;
        if (y === 50 && (x === 14 || x === 150)) continue;
      }
      const un = (y - 43.5) / 5.5;
      const z = Math.sqrt(Math.max(0.05, 1 - un * un));
      const grain = Math.sin(x * 0.14 + un * 2.5) * 0.05;
      const v = clamp(0.24 + (-un * 0.44 + z * 0.46) + grain - (cap ? 0.12 : 0), 0, 1);
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      occRod[y * size + x] = 1;
      rodBuf[y * size + x] = rodRamp[clamp(Math.floor(v * 5 + d * 0.35), 0, 5)];
    }
  }

  // Outline for rod
  const rodOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occRod[i]) rodOut[i] = rodBuf[i];
      else if (occRod[i - 1] || occRod[i + 1] || occRod[i - size] || occRod[i + size]) {
        rodOut[i] = outRD;
      }
    }
  }

  // Pre-render the 3 vertical plain indigo cloth panels (with stitched hems & top loops)
  function makePanel(w, h, foldBias) {
    const buf = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        // Two cloth hanging tab loops per panel at j=0..18
        if (j < 18) {
          const inLeft = i >= 3 && i <= 11;
          const inRight = i >= w - 12 && i <= w - 4;
          if (!inLeft && !inRight) continue;
          const loopCenter = inLeft ? 7 : w - 8;
          const lun = (i - loopCenter) / 4;
          const v = clamp(0.46 - lun * 0.22 + (j < 7 ? 0.18 : -0.06) + (j === 17 ? -0.18 : 0), 0, 1);
          buf[j * w + i] = indigoRamp[clamp(Math.floor(v * 6), 0, 6)];
          continue;
        }
        // Main cloth panel body (j=18..h-1)
        const u = i / (w - 1);
        const vNorm = (j - 18) / (h - 19);
        const weave = (((i & 1) ^ (j & 1)) ? 0.035 : -0.025) + Math.sin(j * 0.72) * 0.02;
        // Soft natural vertical fabric drape folds
        const fold = Math.sin((u + foldBias) * Math.PI * 2.4) * 0.14 * (0.3 + 0.7 * vNorm);
        let lum = 0.50 - u * 0.16 + fold + weave;
        // Shadow right below rod header seam + stitched bottom hem
        if (j < 24) lum -= (24 - j) * 0.03;
        if (j > h - 6) lum -= 0.16;
        if (j === h - 6 && (i % 4 < 2)) lum += 0.12;
        if (i === 0 || i === w - 1 || j === h - 1 || (j === 18)) {
          buf[j * w + i] = outD;
          continue;
        }
        const d = bayer[j & 3][i & 3] / 16 - 0.5;
        buf[j * w + i] = indigoRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.36), 0, 6)];
      }
    }
    return { w, h, buf };
  }

  // Panel top starts at y=33 (loop wraps behind/front of rod at y=38..49)
  const panels = [
    { x: 25, p: makePanel(36, 98, 0.05) },
    { x: 64, p: makePanel(36, 98, 0.35) },
    { x: 103, p: makePanel(36, 98, 0.65) }
  ];

  // Header band loops overlay pixels drawn on top of rod
  function stampPanel(entry, shiftFn, dyOff = 0) {
    const { w, h, buf } = entry.p;
    for (let j = 0; j < h; j++) {
      // Loop rear sits behind rod y=38..49 except front loop face y=34..49
      const dx = j < 18 ? 0 : Math.round(shiftFn(j - 18));
      const ty = 32 + j + (j < 18 ? 0 : dyOff);
      if (ty < 0 || ty >= size) continue;
      const row = ty * size;
      const sRow = j * w;
      for (let i = 0; i < w; i++) {
        const col = buf[sRow + i];
        if (!col) continue;
        // Thin outline left/right on loops
        const tx = entry.x + i + dx;
        if (tx < 1 || tx >= size - 1) continue;
        data[row + tx] = col;
      }
    }
    // Crisp loop borders
    for (let j = 0; j < 18; j++) {
      const ty = 32 + j;
      for (const lx of [2, 12, w - 13, w - 3]) {
        const tx = entry.x + lx;
        if (tx >= 0 && tx < size && ty >= 0 && ty < size) data[ty * size + tx] = outD;
      }
    }
    for (const lx of [3, w - 12]) {
      for (let i = 0; i < 9; i++) {
        data[31 * size + entry.x + lx + i] = outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    // Draw rod first (cloth loops drape cleanly over front of rod)
    data.set(rodOut);
    const t = frame % 48;
    const g1 = pulse(t, 2, 12, 16, 32);
    const g2 = pulse(t, 6, 16, 20, 36);
    const g3 = pulse(t, 10, 20, 24, 40);
    const sway = Math.sin(t * Math.PI / 24);

    stampPanel(panels[0], dy => Math.pow(dy / 80, 1.35) * (sway * 2.5 - g1 * 9.5));
    stampPanel(panels[1], dy => Math.pow(dy / 80, 1.35) * (Math.sin(t * Math.PI / 12) * 4.0 + (g2 - 0.5) * 3.0), -Math.round(g2 * 2));
    stampPanel(panels[2], dy => Math.pow(dy / 80, 1.35) * (sway * 2.5 + g3 * 9.5));

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return noren_hi;
},
function(){
const paperlantern_hi = (() => {
  // ちょうちん　12fps・48コマ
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

  const redRamp = [
    hex("#4f0f24"), hex("#80142a"), hex("#b51b31"), hex("#e32939"),
    hex("#fa4d4f"), hex("#ff8078"), hex("#ffb5ab")
  ];
  const glowRamp = [
    hex("#e3422b"), hex("#f77426"), hex("#ffa82e"), hex("#ffd452"),
    hex("#fff09c"), hex("#fffbe0")
  ];
  const capRamp = [hex("#16111f"), hex("#282138"), hex("#443d5e"), hex("#6f6e91"), hex("#a4acc7"), hex("#d8e2f2")];
  const outD = hex("#260c18"), outM = hex("#471525");

  const cx = 80;
  const occBail = new Uint8Array(size * size);
  const bailBuf = new Uint32Array(size * size);

  // Semicircular wire/iron bail handle on top (y=17..48)
  for (let y = 16; y <= 52; y++) {
    for (let x = cx - 32; x <= cx + 32; x++) {
      const dx = x - cx, dy = y - 47;
      const rr = Math.hypot(dx / 28, dy / 28);
      if (dy <= 1 && rr >= 0.80 && rr <= 1.04) {
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const v = clamp(0.62 - (dx * 0.015 + dy * 0.015) - Math.abs(rr - 0.90) * 1.6, 0.1, 0.95);
        occBail[y * size + x] = 1;
        bailBuf[y * size + x] = capRamp[clamp(Math.floor(v * 5 + d * 0.3), 0, 5)];
      }
    }
  }
  const bailOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occBail[i]) bailOut[i] = bailBuf[i];
      else if (occBail[i - 1] || occBail[i + 1] || occBail[i - size] || occBail[i + size]) {
        bailOut[i] = outD;
      }
    }
  }

  // Precompute static lantern body geometry (y=42..143)
  const occBody = new Uint8Array(size * size);
  const partBuf = new Uint8Array(size * size); // 1=paper, 2=rim cap, 3=rib crease
  const unBuf = new Float32Array(size * size);
  const vBuf = new Float32Array(size * size);

  for (let y = 41; y <= 143; y++) {
    for (let x = cx - 48; x <= cx + 48; x++) {
      const dx = x - cx;
      // Top & bottom black lacquered ring caps
      if (y >= 41 && y <= 53) {
        const hw = y < 44 ? 26 + (y - 41) * 1.5 : 30.5;
        if (Math.abs(dx) <= hw) {
          const i = y * size + x;
          occBody[i] = 1; partBuf[i] = 2; unBuf[i] = dx / hw; vBuf[i] = (y - 41) / 12;
        }
        continue;
      }
      if (y >= 132 && y <= 143) {
        const hw = y > 140 ? 29 - (y - 140) * 1.6 : 29;
        if (Math.abs(dx) <= hw) {
          const i = y * size + x;
          occBody[i] = 1; partBuf[i] = 2; unBuf[i] = dx / hw; vBuf[i] = (y - 132) / 11;
        }
        continue;
      }
      // Round ribbed red washi paper lantern globe (y=54..131)
      const yn = (y - 92.5) / 42;
      const baseR = 45.5 * Math.sqrt(Math.max(0.18, 1 - yn * yn * 0.72));
      // Ribbed horizontal bamboo hoop scallops along silhouette!
      const ribPhase = ((y - 54) % 13) / 13;
      const scallop = Math.sin(ribPhase * Math.PI) * 1.6;
      const rad = baseR + scallop;
      if (Math.abs(dx) <= rad) {
        const i = y * size + x;
        occBody[i] = 1;
        const onRib = ribPhase < 0.14 || ribPhase > 0.88;
        partBuf[i] = onRib ? 3 : 1;
        unBuf[i] = dx / rad;
        vBuf[i] = yn;
      }
    }
  }

  // Lantern silhouette outline map
  const bodyOut = new Uint8Array(size * size);
  const bodyIdx = [];
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occBody[i]) bodyIdx.push(i);
      else if (occBody[i - 1] || occBody[i + 1] || occBody[i - size] || occBody[i + size]) {
        bodyOut[i] = 1;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(bailOut);
    const t = frame % 48;
    const sway = Math.sin(t * Math.PI / 24);
    const glow = pulse(t, 2, 12, 17, 33);

    // Draw swaying lantern body anchored at top bail ring y=48
    for (let k = 0; k < bodyIdx.length; k++) {
      const si = bodyIdx[k];
      const sx = si % size, sy = (si / size) | 0;
      const shift = Math.round((sy - 46) * 0.08 * sway);
      const tx = sx + shift;
      if (tx < 1 || tx >= size - 1) continue;
      const ti = sy * size + tx;
      const kind = partBuf[si];
      const un = unBuf[si];
      const yn = vBuf[si];
      const d = bayer[sy & 3][sx & 3] / 16 - 0.5;

      if (kind === 2) {
        // Black lacquered top/bottom metal rim caps with crisp silver-lilac highlight
        const z = Math.sqrt(Math.max(0.05, 1 - un * un));
        let v = 0.22 + (-un * 0.34 + z * 0.30);
        if (sy === 45 || sy === 135) v += 0.26;
        if (sy === 53 || sy === 132) v = 0.12;
        data[ti] = capRamp[clamp(Math.floor(clamp(v, 0, 1) * 5 + d * 0.3), 0, 5)];
      } else if (kind === 3) {
        // Recessed horizontal bamboo hoop seam line
        const gDist = Math.hypot(un * 0.9, (yn - 0.05) * 0.85);
        const lit = glow > 0.2 && gDist < 0.72;
        data[ti] = lit ? hex("#a82c1d") : hex("#420b1b");
      } else {
        // Red washi paper panel with delicate vertical grain + internal candle glow
        const ribP = ((sy - 54) % 13) / 13;
        const ribCurve = Math.sin(ribP * Math.PI);
        const z = Math.sqrt(Math.max(0.05, 1 - un * un));
        const gDist = Math.hypot(un * 1.05, (yn - 0.04) * 0.95);
        const innerHeat = clamp((glow * 1.05 - gDist * 1.08), 0, 1);

        if (innerHeat > 0.08) {
          const gl = clamp(0.20 + innerHeat * 0.78 + ribCurve * 0.12 + d * 0.14, 0, 1);
          data[ti] = glowRamp[clamp(Math.floor(gl * 5), 0, 5)];
        } else {
          const paperGrain = (((sx + sy) & 3) === 0 ? 0.03 : 0);
          let v = 0.22 + (-un * 0.28 + z * 0.44) * 0.72 + ribCurve * 0.20 + paperGrain;
          if (Math.hypot(un + 0.42, yn + 0.42) < 0.25) v += 0.16;
          data[ti] = redRamp[clamp(Math.floor(clamp(v, 0, 1) * 6 + d * 0.35), 0, 6)];
        }
      }
    }

    // Crisp selective colored outline following shifted body
    for (let y = 40; y <= 144; y++) {
      const shift = Math.round((y - 46) * 0.08 * sway);
      const row = y * size;
      for (let x = 26; x <= 134; x++) {
        if (bodyOut[row + x]) {
          const tx = x + shift;
          if (tx >= 0 && tx < size && !data[row + tx]) {
            data[row + tx] = y > 96 || x > cx + 24 ? outD : outM;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return paperlantern_hi;
},
function(){
const tatami_hi = (() => {
  // 畳　12fps・40コマ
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

  const reedRamp = [
    hex("#556623"), hex("#6e822e"), hex("#8aa339"), hex("#a8c248"),
    hex("#c9db62"), hex("#e3ed8a"), hex("#f5faad")
  ];
  const heriRamp = [hex("#161c3d"), hex("#223266"), hex("#2f4987"), hex("#476aa8"), hex("#7299cc")];
  const strawRamp = [hex("#4d2a1a"), hex("#7a4522"), hex("#a8652f"), hex("#cf8b46"), hex("#ebb46a")];
  const outD = hex("#1b1726"), outM = hex("#3a3842");
  const sheenCol = hex("#f7fcc2"), sheenHi = hex("#ffffe3");

  // Oblique isometric parallelogram coordinates for tatami mat (matches tatami_16bit angle!)
  // Length axis U: bottom-left -> top-right; Width axis V: top-left -> bottom-right
  const cx = 82, cy = 78;
  const axX = 48, axY = -26; // half-length along U
  const bxX = 18, bxY = 14;  // half-width along V
  const thickness = 15;
  const det = axX * bxY - bxX * axY;

  function toUV(dx, dy) {
    return [(dx * bxY - bxX * dy) / det, (axX * dy - dx * axY) / det];
  }

  const occ = new Uint8Array(size * size);
  const topMask = new Uint8Array(size * size);
  const uBuf = new Float32Array(size * size);
  const vBuf = new Float32Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  for (let y = 18; y < size - 18; y++) {
    for (let x = 10; x < size - 10; x++) {
      const dx = x - cx, dy = y - cy;
      const [u, v] = toUV(dx, dy);
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Top woven surface (u in [-1, 1], v in [-1, 1])
      if (Math.abs(u) <= 1.0 && Math.abs(v) <= 1.0) {
        occ[i] = 1;
        uBuf[i] = u; vBuf[i] = v;

        // Navy-blue cloth borders (heri) running along the two long edges (|v| > 0.72)
        if (Math.abs(v) > 0.72) {
          const edgeDist = (Math.abs(v) - 0.72) / 0.28;
          // Subtle woven diamond brocade texture on heri cloth
          const brocade = ((Math.floor(u * 26) + Math.floor(v * 20)) & 1) ? 0.08 : -0.05;
          let lum = 0.48 - v * 0.14 - u * 0.08 + brocade;
          if (edgeDist < 0.14) lum -= 0.22; // stitched inner crease
          if (edgeDist > 0.88) lum += v < 0 ? 0.20 : -0.18;
          baseBuf[i] = heriRamp[clamp(Math.floor(clamp(lum, 0, 1) * 4 + d * 0.35), 0, 4)];
        } else {
          // Fine igusa rush reed weave running across width (V)
          topMask[i] = 1;
          const reed = Math.sin(u * 85) * 0.12;
          const cross = Math.sin(v * 18) * 0.04;
          let lum = 0.56 - u * 0.08 - v * 0.08 + reed + cross;
          // Subtle sun-faded lighter center hue
          lum += (1 - Math.abs(u) * 0.5) * 0.08;
          baseBuf[i] = reedRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.36), 0, 6)];
        }
        continue;
      }

      // Front-left short edge showing layered golden straw core (u ~ -1, thickness downward)
      const [uBot, vBot] = toUV(dx, dy - thickness);
      if (dy > 0 && u < -0.95 && uBot >= -1.04) {
        // Check horizontal span between left corner and bottom corner
        const lx = cx - axX - bxX, ly = cy - axY - bxY;
        const bx = cx - axX + bxX, by = cy - axY + bxY;
        if (x >= lx && x <= bx) {
          const tEdge = (x - lx) / (bx - lx);
          const edgeY = ly + (by - ly) * tEdge;
          if (y > edgeY && y <= edgeY + thickness) {
            occ[i] = 1;
            const zf = (y - edgeY) / thickness;
            // Tightly compressed horizontal straw fiber layers
            const layer = Math.sin(zf * 22) * 0.12;
            const lum = clamp(0.62 - zf * 0.30 + layer, 0, 1);
            baseBuf[i] = strawRamp[clamp(Math.floor(lum * 4 + d * 0.35), 0, 4)];
            continue;
          }
        }
      }

      // Front-right long vertical side edge (navy-blue wrapped heri border thickness!)
      const b1x = cx - axX + bxX, b1y = cy - axY + bxY;
      const b2x = cx + axX + bxX, b2y = cy + axY + bxY;
      if (x >= b1x && x <= b2x) {
        const tEdge = (x - b1x) / (b2x - b1x);
        const edgeY = b1y + (b2y - b1y) * tEdge;
        if (y > edgeY && y <= edgeY + thickness) {
          occ[i] = 1;
          const zf = (y - edgeY) / thickness;
          const weave = ((x + y) & 1) ? 0.04 : -0.04;
          const lum = clamp(0.32 - zf * 0.20 + weave, 0, 1);
          baseBuf[i] = heriRamp[clamp(Math.floor(lum * 4 + d * 0.35), 0, 4)];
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
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 90 ? outD : outM;
      }
    }
  }

  const topIdx = [];
  for (let i = 0; i < size * size; i++) {
    if (topMask[i]) topIdx.push(i);
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 40;
    // Soft pale light sheen glides smoothly down the length of the woven rush reeds
    if (t < 34) {
      const pos = -1.25 + (t / 33) * 2.50;
      for (let k = 0; k < topIdx.length; k++) {
        const i = topIdx[k];
        const dist = Math.abs(uBuf[i] - pos);
        if (dist < 0.24) {
          const x = i % size, y = (i / size) | 0;
          const stripe = (Math.sin(uBuf[i] * 85) > -0.2);
          if (stripe) {
            const d = bayer[y & 3][x & 3] / 16;
            if (dist < 0.08 && d > 0.25) data[i] = sheenHi;
            else if (dist < 0.16 && d > 0.35) data[i] = sheenCol;
            else if (d > 0.6) data[i] = reedRamp[5];
          }
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tatami_hi;
},
function(){
const hibachi_hi = (() => {
  // 火鉢　12fps・36コマ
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

  const ceramicRamp = [
    hex("#13204f"), hex("#143f8f"), hex("#1265c9"), hex("#1d92f2"),
    hex("#55c7ff"), hex("#a8eaff"), hex("#e6fbff"), hex("#ffffff")
  ];
  const ashRamp = [hex("#4d4f69"), hex("#78809e"), hex("#a8b4cc"), hex("#d5e0f0"), hex("#f2f7ff")];
  const coalRamp = [hex("#12101f"), hex("#242236"), hex("#3a3b54"), hex("#5c6380"), hex("#8c96b3")];
  const emberRamp = [hex("#6b101b"), hex("#b51f22"), hex("#eb4a1c"), hex("#ff8a24"), hex("#ffd042"), hex("#fff6ab")];
  const outD = hex("#13152e"), outM = hex("#1a3873");

  const cx = 80;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const emberMask = new Uint8Array(size * size);

  // 1. Bulging glazed blue ceramic body (y=46..134)
  for (let y = 44; y <= 136; y++) {
    for (let x = 16; x <= 144; x++) {
      const dx = x - cx;
      // Foot ring base y=126..135
      let rad;
      if (y > 125) {
        const ft = (y - 125) / 10;
        rad = 38 - ft * 3;
      } else {
        // Plump spherical brazier curve flattened slightly at rim
        const yn = (y - 84) / 48;
        rad = 61 * Math.sqrt(Math.max(0.28, 1 - yn * yn * 0.62));
      }
      if (Math.abs(dx) > rad) continue;
      // Top opening rim oval cutout check
      const rimEll = Math.hypot(dx / 55, (y - 62) / 21);
      if (y < 62 && rimEll > 1.0 && y < 44) continue;

      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const un = dx / rad;
      const yn = (y - 84) / 48;
      const nz = Math.sqrt(Math.max(0.04, 1 - un * un));

      if (y >= 126) {
        // Subtle darker stoneware foot ring
        const v = clamp(0.18 + (-un * 0.28 + nz * 0.26), 0, 1);
        occ[i] = 1;
        baseBuf[i] = ceramicRamp[clamp(Math.floor(v * 4 + d * 0.3), 0, 3)];
        continue;
      }

      // Glossy cobalt-to-sky glaze lighting
      const diff = clamp(-0.46 * un - 0.35 * yn + 0.78 * nz, 0, 1);
      const spec = Math.pow(clamp(-0.36 * un - 0.42 * yn + 0.83 * nz, 0, 1), 12);
      // Warm rim bounce on right underside
      const bounce = (un > 0.55 && yn > 0.1) ? 0.16 : 0;
      let lum = clamp(0.10 + diff * 0.60 + spec * 0.52 + bounce, 0, 1);
      // Subtle glossy kiln-drip highlight wave near upper belly
      if (Math.hypot((un + 0.44) * 1.4, (yn + 0.08) * 1.8) < 0.26) lum = 0.94;
      occ[i] = 1;
      baseBuf[i] = ceramicRamp[clamp(Math.floor(lum * 7 + d * 0.38), 0, 7)];
    }
  }

  // 2. Thick pale-blue ceramic lip & inner white ash bowl (cx=80, cy=61)
  for (let y = 38; y <= 84; y++) {
    for (let x = 22; x <= 138; x++) {
      const dx = x - cx, dy = y - 61;
      const outer = Math.hypot(dx / 56, dy / 21.5);
      const inner = Math.hypot(dx / 44, (dy - 1) / 14.5);
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (outer <= 1.0 && inner > 1.0) {
        occ[i] = 1;
        const rimLit = clamp(0.76 - dy * 0.015 - dx * 0.004, 0.35, 0.96);
        baseBuf[i] = ceramicRamp[clamp(Math.floor(rimLit * 7 + d * 0.3), 0, 7)];
      } else if (inner <= 1.0) {
        occ[i] = 1;
        // Soft fluffy mound of pale white-gray ash
        const ashNoise = ((x * 7 + y * 13) % 11) * 0.018;
        let v = clamp(0.84 - inner * 0.34 - (dy < -4 ? 0.14 : 0) + ashNoise, 0, 1);
        baseBuf[i] = ashRamp[clamp(Math.floor(v * 4 + d * 0.35), 0, 4)];
        if (Math.hypot(dx / 24, (dy - 1) / 8.5) < 1.0) emberMask[i] = 1;
      }
    }
  }

  // 3. Angular matte-black charcoal chunks arranged around ember bed
  function drawCoal(px, py, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let j = -ry - 2; j <= ry + 2; j++) {
      for (let i = -rx - 2; i <= rx + 2; i++) {
        const lx = i * ca + j * sa, ly = -i * sa + j * ca;
        // Faceted octagonal chunk silhouette
        const d = Math.max(Math.abs(lx) / rx, Math.abs(ly) / ry, (Math.abs(lx) / rx + Math.abs(ly) / ry) * 0.72);
        if (d > 1.0) continue;
        const tx = px + i, ty = py + j;
        const idx = ty * size + tx;
        const facet = lx * -0.05 + ly * -0.08;
        const v = clamp((ly < -1 ? 0.65 : 0.25) + facet + (d > 0.85 ? -0.2 : 0), 0, 1);
        const dith = bayer[ty & 3][tx & 3] / 16 - 0.5;
        occ[idx] = 1;
        emberMask[idx] = 0; // solid coal covers center embers in front
        baseBuf[idx] = coalRamp[clamp(Math.floor(v * 4 + dith * 0.3), 0, 4)];
      }
    }
  }
  drawCoal(67, 56, 13, 8, -0.32);
  drawCoal(94, 57, 11, 7, 0.42);
  drawCoal(82, 62, 10, 6, 0.12);
  drawCoal(63, 63, 9, 5, 0.25);

  // Narrow glowing crack crevices left visible between charcoal chunks
  const cracks = [[76, 59], [77, 59], [78, 59], [79, 58], [80, 58], [84, 58], [85, 59], [86, 59], [73, 61], [74, 61], [75, 60], [88, 61]];
  for (const [ex, ey] of cracks) {
    emberMask[ey * size + ex] = 2;
    emberMask[(ey + 1) * size + ex] = 2;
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
        sprite[i] = y > 90 || x > cx + 28 ? outD : outM;
      }
    }
  }

  const emberIdx = [];
  for (let i = 0; i < size * size; i++) {
    if (emberMask[i]) emberIdx.push(i);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 36;
    const heat = pulse(t, 2, 11, 17, 31);

    // Breathing glowing red/orange embers in cracks + warm rim light cast on charcoal edges
    const glowBase = Math.max(0.18, heat);
    for (let k = 0; k < emberIdx.length; k++) {
      const i = emberIdx[k];
      const kind = emberMask[i];
      const x = i % size, y = (i / size) | 0;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (kind === 2) {
        const lum = clamp(0.28 + glowBase * 0.72 + d * 0.14, 0, 1);
        data[i] = emberRamp[clamp(Math.floor(lum * 5), 0, 5)];
      } else if (glowBase > 0.25) {
        const dist = Math.hypot((x - 80) / 22, (y - 60) / 8);
        const lum = clamp(heat * (1 - dist) * 0.85, 0, 1);
        if (lum > 0.22 + d * 0.15) {
          data[i] = emberRamp[clamp(Math.floor(lum * 4), 0, 4)];
        }
      }
    }

    // Tiny rising glowing spark floating upward above embers
    if (t > 7 && t < 23) {
      const h = t - 7;
      const sx = Math.round(84 + Math.sin(h * 0.65) * 3.5);
      const sy = Math.round(52 - h * 2.1);
      const r = h > 11 ? 1 : 2;
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          if (Math.hypot(i, j) <= r + 0.2) {
            data[(sy + j) * size + (sx + i)] = (i === 0 && j === 0 && h < 12) ? emberRamp[5] : emberRamp[h > 10 ? 2 : 3];
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hibachi_hi;
},
function(){
const stonelantern_hi = (() => {
  // 石灯籠　12fps・48コマ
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

  const stoneRamp = [
    hex("#262033"), hex("#403b54"), hex("#5e607a"), hex("#8289a6"),
    hex("#abb4cc"), hex("#d4dce8"), hex("#f0f5fc")
  ];
  const warmStone = [hex("#592b1e"), hex("#8c4324"), hex("#bf682c"), hex("#eb9938"), hex("#ffd066")];
  const fireRamp = [hex("#c9242b"), hex("#f55524"), hex("#ff9924"), hex("#ffd447"), hex("#fff7bd")];
  const outD = hex("#1f1626"), outM = hex("#3d344a");

  const cx = 82;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  function putStone(x, y, lum, litBottom = 0) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const grain = (hash2(x, y) - 0.5) * 0.14;
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    const v = clamp(lum + grain, 0, 1);
    const i = y * size + x;
    occ[i] = litBottom ? 2 : 1;
    baseBuf[i] = stoneRamp[clamp(Math.floor(v * 6 + d * 0.36), 0, 6)];
  }

  // 1. Round jewel finial (hoju) y=16..34
  for (let y = 16; y <= 34; y++) {
    for (let x = cx - 12; x <= cx + 12; x++) {
      const dx = x - cx;
      const t = (y - 16) / 18;
      const r = t < 0.35 ? 1 + t * 24 : 9.4 * Math.sin(clamp((t - 0.05) / 0.95, 0, 1) * Math.PI);
      if (Math.abs(dx) <= Math.max(0.8, r)) {
        const un = dx / Math.max(1, r);
        const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
        putStone(x, y, 0.24 + (-un * 0.36 + nz * 0.48) - (y > 31 ? 0.18 : 0));
      }
    }
  }
  // Lotus base pedestal under hoju y=34..39
  for (let y = 34; y <= 39; y++) {
    for (let x = cx - 16; x <= cx + 16; x++) {
      if (Math.abs(x - cx) <= 13 + (y - 34) * 0.8) putStone(x, y, 0.55 - (y - 34) * 0.06);
    }
  }

  // 2. Wide curved stone roof cap (kasa) y=38..62
  for (let y = 38; y <= 62; y++) {
    for (let x = cx - 54; x <= cx + 54; x++) {
      const dx = Math.abs(x - cx);
      if (y < 54) {
        const t = (y - 38) / 16;
        const hw = 14 + Math.pow(t, 0.72) * 39;
        if (dx > hw) continue;
        // Faceted curved stone roof tiles/ribs
        const rib = (dx > 12 && Math.abs(dx - (t * 28)) < 2.2) ? 0.14 : 0;
        const lum = 0.58 - (x - cx) * 0.004 - t * 0.12 + rib;
        putStone(x, y, lum);
      } else {
        // Thick overhanging stone eaves rim
        const hw = 53 - (y - 54) * 0.35;
        if (dx > hw) continue;
        const isWarmEdge = y >= 59 && dx < 28;
        putStone(x, y, y <= 56 ? 0.44 : 0.20, isWarmEdge ? 1 : 0);
      }
    }
  }

  // 3. Fire box chamber (hibukuro) y=63..89 with side pillars and dark hollow core
  for (let y = 63; y <= 89; y++) {
    for (let x = cx - 24; x <= cx + 24; x++) {
      const dx = Math.abs(x - cx);
      if (dx >= 15) {
        putStone(x, y, 0.48 - (x - cx) * 0.014, dx <= 18 ? 1 : 0);
      } else {
        // Dark interior recessed fire box backing
        const i = y * size + x;
        occ[i] = 3;
        baseBuf[i] = hex("#26151c");
      }
    }
  }

  // 4. Platform shelf (chudai) y=90..103
  for (let y = 90; y <= 103; y++) {
    for (let x = cx - 32; x <= cx + 32; x++) {
      const dx = Math.abs(x - cx);
      const hw = y < 94 ? 26 + (y - 90) * 1.5 : y > 99 ? 31 - (y - 99) * 1.8 : 32;
      if (dx > hw) continue;
      putStone(x, y, y <= 92 ? 0.80 : y <= 98 ? 0.48 - (x - cx) * 0.008 : 0.24, y <= 92 && dx < 22 ? 1 : 0);
    }
  }

  // 5. Tapered carved stone shaft pillar (sao) y=104..128
  for (let y = 104; y <= 128; y++) {
    const t = (y - 104) / 24;
    const hw = 15 - Math.sin(t * Math.PI) * 2.5 + t * 5;
    for (let x = cx - 22; x <= cx + 22; x++) {
      const dx = x - cx;
      if (Math.abs(dx) > hw) continue;
      const un = dx / hw;
      const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
      putStone(x, y, 0.28 + (-un * 0.34 + nz * 0.38) + (y === 104 || y === 128 ? -0.14 : 0));
    }
  }

  // 6. Broad sturdy stone base (kiso) y=129..144
  for (let y = 129; y <= 144; y++) {
    const hw = y < 134 ? 26 + (y - 129) * 2.2 : 36;
    for (let x = cx - 38; x <= cx + 38; x++) {
      if (Math.abs(x - cx) > hw) continue;
      putStone(x, y, y <= 132 ? 0.72 : y >= 141 ? 0.22 : 0.44 - (x - cx) * 0.006);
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
        sprite[i] = y > 96 || x > cx + 24 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 48;
    const heat = 0.72 - 0.22 * Math.cos(t * Math.PI / 12) - 0.09 * Math.sin(t * Math.PI / 4);

    // Warm flickering orange glow bouncing onto upper roof underside, side walls, and shelf top
    for (let y = 58; y <= 93; y++) {
      const row = y * size;
      for (let x = cx - 28; x <= cx + 28; x++) {
        if (occ[row + x] === 2) {
          const dist = Math.hypot((x - cx) / 28, (y - 76) / 18);
          const v = clamp(heat * (1.05 - dist * 0.75), 0, 1);
          const d = bayer[y & 3][x & 3] / 16 - 0.5;
          if (v > 0.28 + d * 0.14) {
            data[row + x] = warmStone[clamp(Math.floor(v * 4), 0, 4)];
          }
        }
      }
    }

    // Flickering candle flame inside fire chamber
    const fH = 11 + Math.round(heat * 10);
    const sway = Math.round(Math.sin(t * Math.PI / 6) * 1.4);
    for (let j = 0; j <= fH; j++) {
      const py = 87 - j;
      const p = j / fH;
      const fw = Math.round((1 - Math.pow(p, 1.4)) * 9 * Math.sqrt(Math.max(0.1, Math.sin(clamp(p + 0.12, 0, 1) * Math.PI))));
      for (let i = -fw; i <= fw; i++) {
        const px = cx + i + Math.round(sway * p);
        const norm = Math.hypot(i / Math.max(1, fw), (p - 0.35) * 1.1);
        const cIdx = clamp(Math.floor((1.12 - norm) * 4.2), 0, 4);
        data[py * size + px] = fireRamp[cIdx];
      }
    }

    // Carved stone lattice crossbar over the fire opening (foreground depth!)
    for (let y = 63; y <= 89; y++) {
      data[y * size + cx - 1] = stoneRamp[2];
      data[y * size + cx] = stoneRamp[3];
      data[y * size + cx + 1] = stoneRamp[1];
    }
    for (let x = cx - 15; x <= cx + 15; x++) {
      data[75 * size + x] = stoneRamp[2];
      data[76 * size + x] = stoneRamp[3];
      data[77 * size + x] = stoneRamp[1];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stonelantern_hi;
}
]);
