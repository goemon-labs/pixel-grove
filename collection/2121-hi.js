window.pixelBatch("2121-hi",[
function(){
const schoolbag_hi = (() => {
  // ランドセル　12fps・42コマ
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
    hex("#4d0d22"), hex("#781129"), hex("#a8182e"), hex("#d92335"),
    hex("#f73f47"), hex("#ff736e"), hex("#ffb0a8"), hex("#ffffff")
  ];
  const brassRamp = [hex("#4d2514"), hex("#8c4814"), hex("#cc8018"), hex("#f7c128"), hex("#ffea82"), hex("#fffbd4")];
  const steelRamp = [hex("#262740"), hex("#505a80"), hex("#96acd4"), hex("#e6f2ff")];
  const outD = hex("#260c18"), outM = hex("#521424");

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  function setPx(x, y, col) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Back curved red leather shoulder straps peeking behind right side
  for (let y = 34; y <= 122; y++) {
    for (let x = 104; x <= 140; x++) {
      const cy = 78, rx = 25, ry = 42;
      const d = Math.hypot((x - 110) / rx, (y - cy) / ry);
      if (d >= 0.72 && d <= 1.04 && x >= 112) {
        const l = clamp(0.45 - (y - 34) * 0.005 + (d < 0.85 ? 0.18 : -0.15), 0.1, 0.9);
        setPx(x, y, redRamp[clamp(Math.floor(l * 6), 0, 6)]);
      }
    }
  }

  // 2. Main thick boxy schoolbag body + side gusset (3/4 view matching schoolbag_16bit)
  for (let y = 24; y <= 138; y++) {
    for (let x = 24; x <= 126; x++) {
      // Top small carry handle loop (x=54..84, y=18..28)
      const hd = Math.hypot((x - 68) / 17, (y - 29) / 11);
      if (hd >= 0.58 && hd <= 1.02 && y < 30) {
        setPx(x, y, redRamp[y < 23 ? 5 : 2]);
        continue;
      }
      if (y < 28) continue;

      // Box body silhouette with softly rounded corners
      const left = x < 34 ? 34 - x : 0;
      const right = x > 116 ? x - 116 : 0;
      const top = y < 40 ? 40 - y : 0;
      const bot = y > 126 ? y - 126 : 0;
      if ((left && top && Math.hypot(left, top) > 10) ||
          (right && top && Math.hypot(right, top) > 11) ||
          (left && bot && Math.hypot(left, bot) > 11) ||
          (right && bot && Math.hypot(right, bot) > 11)) continue;

      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (x >= 94) {
        // Thick structured right-hand side gusset with stitched seam & hardware hook!
        const gNorm = (x - 94) / 32;
        let lum = 0.28 - gNorm * 0.14 + (y < 46 ? 0.12 : 0) - (y > 120 ? 0.10 : 0);
        // Vertical gusset divider crease + stitching
        if (x >= 106 && x <= 108) lum = 0.08;
        if (x === 104 || x === 110) lum += (y % 4 < 2) ? 0.14 : -0.05;
        // Side silver D-ring hook around y=78
        if (Math.hypot((x - 101) / 5.5, (y - 78) / 7) < 1.0 && Math.hypot((x - 101) / 3, (y - 78) / 4.5) > 0.85) {
          setPx(x, y, steelRamp[y < 76 ? 3 : 1]);
          continue;
        }
        setPx(x, y, redRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.35), 0, 6)]);
      } else {
        // Inner lower front pocket revealed when cover lifts
        let lum = 0.36 - (y - 96) * 0.004;
        if (y > 106 && x >= 34 && x <= 84) {
          // Small gold decorative pocket button / strap shadow
          if (Math.hypot(x - 58, y - 117) < 4.5) {
            setPx(x, y, brassRamp[y < 116 ? 4 : 1]);
            continue;
          }
          lum = 0.44 - Math.abs(x - 58) * 0.004;
        }
        setPx(x, y, redRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.3), 0, 6)]);
      }
    }
  }

  // Selective outline for main body
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 110 ? outD : outM;
      }
    }
  }

  // Pre-render sweeping rounded front leather cover flap (kabuse) w=72, h=86
  const cvW = 74, cvH = 88;
  const cvBuf = new Uint32Array(cvW * cvH);
  for (let j = 0; j < cvH; j++) {
    for (let i = 0; i < cvW; i++) {
      // Rounded bottom arch contour
      const botR = j > 60 ? Math.hypot((i - 36.5) / 36.5, (j - 60) / 27) : 0;
      const topR = j < 10 ? Math.hypot(Math.max(0, Math.abs(i - 36.5) - 27) / 9, (10 - j) / 10) : 0;
      if (botR > 1.0 || topR > 1.0) continue;
      if (botR > 0.94 || topR > 0.90 || i <= 1 || i >= cvW - 2) {
        cvBuf[j * cvW + i] = j > 48 ? outD : outM;
        continue;
      }
      const d = bayer[j & 3][i & 3] / 16 - 0.5;
      // Rich glossy red cowhide curvature + specular sheen arc across top shoulder
      const u = i / cvW, v = j / cvH;
      let lum = 0.62 - u * 0.22 - v * 0.14;
      if (Math.hypot((u - 0.30) * 1.4, (v - 0.16) * 2.1) < 0.24) lum = 0.95;
      else if (v < 0.14) lum += 0.16;
      // Stitched leather border line
      if ((i === 6 || i === cvW - 7 || Math.abs(botR - 0.80) < 0.03) && ((i + j) % 5 < 3)) lum -= 0.20;
      // Subtle center embossed crest seam
      if (j > 62 && Math.abs(i - 36.5) < 2) lum -= 0.10;
      cvBuf[j * cvW + i] = redRamp[clamp(Math.floor(clamp(lum, 0, 1) * 7 + d * 0.34), 0, 7)];
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 42;
    const open = pulse(t, 4, 14, 16, 30);

    // Draw slightly lifted/shortened front flap
    const curH = Math.round(cvH * (1 - open * 0.14));
    const curW = Math.round(cvW * (1 + open * 0.04));
    const x0 = 24 - Math.round((curW - cvW) * 0.5);
    const y0 = 33;

    // Soft cast shadow directly beneath the lifted flap edge
    const shBot = y0 + curH + Math.round(open * 4);
    for (let y = y0 + curH - 2; y <= Math.min(135, shBot + 2); y++) {
      for (let x = 28; x <= 90; x++) {
        if (data[y * size + x]) data[y * size + x] = redRamp[0];
      }
    }

    for (let j = 0; j < curH; j++) {
      const sj = Math.min(cvH - 1, Math.round(j * (cvH - 1) / Math.max(1, curH - 1)));
      const ty = y0 + j;
      const row = ty * size;
      const sRow = sj * cvW;
      for (let i = 0; i < curW; i++) {
        const si = Math.min(cvW - 1, Math.round(i * (cvW - 1) / Math.max(1, curW - 1)));
        const col = cvBuf[sRow + si];
        if (col) data[row + x0 + i] = col;
      }
    }

    // Swinging gleaming brass clasp lock anchored at bottom edge of cover flap
    const sw = 0.28 * Math.sin((t - 7) * Math.PI / 9) * pulse(t, 6, 12, 28, 40);
    const ca = Math.cos(sw), sa = Math.sin(sw);
    const px = 60, py = y0 + curH - 6;
    for (let j = -10; j <= 12; j++) {
      for (let i = -10; i <= 10; i++) {
        const lx = i * ca + j * sa;
        const ly = -i * sa + j * ca;
        if (Math.abs(lx) <= 6.5 && ly >= -6 && ly <= 8) {
          const edge = Math.abs(lx) > 5.3 || ly < -4.8 || ly > 6.8;
          const col = edge ? outD : (lx < -1 && ly < 1 ? brassRamp[5] : ly > 3 ? brassRamp[1] : brassRamp[3]);
          const ty = py + j, tx = px + i;
          if (tx >= 0 && tx < size && ty >= 0 && ty < size) data[ty * size + tx] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return schoolbag_hi;
},
function(){
const boarderaser_hi = (() => {
  // 黒板消し　12fps・42コマ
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

  const feltRamp = [hex("#292b40"), hex("#474d6b"), hex("#6e799e"), hex("#96a6c7"), hex("#c2d1e6"), hex("#e6effa")];
  const boardRamp = [hex("#5c2614"), hex("#964218"), hex("#cc681c"), hex("#f09424"), hex("#ffc142"), hex("#ffe58a")];
  const strapRamp = [hex("#131c42"), hex("#1c3473"), hex("#2851a8"), hex("#4578d4"), hex("#78a8f0")];
  const outD = hex("#1b1326"), outM = hex("#3e2838");

  // Oblique isometric box axes matching boarderaser_16bit
  const cx = 80, cy = 84;
  const axX = 42, axY = -20; // long axis
  const bxX = 20, bxY = 16;  // short axis
  const det = axX * bxY - bxX * axY;
  function toUV(dx, dy) {
    return [(dx * bxY - bxX * dy) / det, (axX * dy - dx * axY) / det];
  }

  function makeBoxLayer(yBase, height, ramp, isFelt) {
    const buf = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);
    for (let y = 16; y < size - 16; y++) {
      for (let x = 10; x < size - 10; x++) {
        const dx = x - cx, dy = y - yBase;
        const [u, v] = toUV(dx, dy);
        const i = y * size + x;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;

        // Top face
        if (Math.abs(u) <= 1.0 && Math.abs(v) <= 1.0) {
          occ[i] = 1;
          let lum = 0.72 - u * 0.12 - v * 0.10;
          if (!isFelt && Math.abs(u) < 0.7 && Math.abs(v) < 0.8) {
            lum += Math.sin((u * 8 + v * 2)) * 0.04; // subtle wood lacquer gloss
          }
          if (Math.abs(u) > 0.90 || Math.abs(v) > 0.90) lum += (u + v < 0 ? 0.14 : -0.14);
          buf[i] = ramp[clamp(Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + d * 0.35), 0, ramp.length - 1)];
          continue;
        }
        // Front-left vertical side (u ~ -1)
        const cL = [cx - axX - bxX, yBase - axY - bxY];
        const cB = [cx - axX + bxX, yBase - axY + bxY];
        if (x >= cL[0] && x <= cB[0]) {
          const t = (x - cL[0]) / (cB[0] - cL[0]);
          const topY = cL[1] + (cB[1] - cL[1]) * t;
          if (y > topY && y <= topY + height) {
            occ[i] = 1;
            const zf = (y - topY) / height;
            let lum = 0.48 - zf * 0.18;
            if (isFelt) {
              lum += (((x * 3 + y * 7) % 5) - 2) * 0.05; // fuzzy wool felt stipple
              if (zf > 0.3 && zf < 0.7) lum += 0.08;
            }
            buf[i] = ramp[clamp(Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + d * 0.4), 0, ramp.length - 1)];
            continue;
          }
        }
        // Front-right vertical side (v ~ +1)
        const cR = [cx + axX + bxX, yBase + axY + bxY];
        if (x >= cB[0] && x <= cR[0]) {
          const t = (x - cB[0]) / (cR[0] - cB[0]);
          const topY = cB[1] + (cR[1] - cB[1]) * t;
          if (y > topY && y <= topY + height) {
            occ[i] = 1;
            const zf = (y - topY) / height;
            let lum = 0.30 - zf * 0.14;
            if (isFelt) lum += (((x * 5 + y * 3) % 5) - 2) * 0.05;
            buf[i] = ramp[clamp(Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + d * 0.4), 0, ramp.length - 1)];
          }
        }
      }
    }
    // Selective outline
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) out[i] = buf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = y > 96 ? outD : outM;
        }
      }
    }
    return out;
  }

  const feltSprite = makeBoxLayer(84, 24, feltRamp, true);
  const boardSprite = makeBoxLayer(74, 14, boardRamp, false);

  // Pre-render arched navy-blue fabric handle strap across middle of orange board (in parametric u,v space!)
  const strapBuf = new Uint32Array(size * size);
  const strapOcc = new Uint8Array(size * size);
  const strapW = 24;
  for (let vi = -40; vi <= 40; vi++) {
    const v = vi / 40; // -1..+1 across short width of board
    const arch = Math.cos(clamp(v, -1, 1) * 1.48) * 28;
    for (let ui = -10; ui <= 10; ui++) {
      const u = ui / 40; // narrow strap band along long axis
      const sx = Math.round(cx + u * axX + v * bxX);
      const syBase = Math.round(74 + u * axY + v * bxY - arch);
      // Give the fabric strap realistic 7px vertical thickness with rounded arch curvature
      for (let t = -3; t <= 4; t++) {
        const px = sx, py = syBase + t;
        if (px < 8 || px >= size - 8 || py < 8 || py >= size - 8) continue;
        const i = py * size + px;
        const d = bayer[py & 3][px & 3] / 16 - 0.5;
        const weave = ((px + py) & 1) ? 0.04 : -0.03;
        let lum = 0.62 - Math.abs(v) * 0.20 + (t < 0 ? 0.20 : t > 2 ? -0.24 : 0.04) + weave;
        if (Math.abs(ui) >= 8) lum -= 0.14;
        // Subtle stitched seam lines along edges of strap
        if ((Math.abs(ui) === 7) && ((vi & 3) < 2)) lum += 0.16;
        strapOcc[i] = 1;
        strapBuf[i] = strapRamp[clamp(Math.floor(clamp(lum, 0, 1) * 4 + d * 0.3), 0, 4)];
      }
    }
  }
  const strapSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (strapOcc[i]) strapSprite[i] = strapBuf[i];
      else if (strapOcc[i - 1] || strapOcc[i + 1] || strapOcc[i - size] || strapOcc[i + size]) {
        strapSprite[i] = outD;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const press = pulse(t, 5, 16, 20, 30);
    const dyBoard = Math.round(9 * press);
    const syFelt = 1 - 0.22 * press;

    // 1. Compressible gray wool felt bottom pad anchored to bottom plane y=118
    const anchorY = 118;
    for (let y = 40; y <= 136; y++) {
      const sy = Math.round(anchorY + (y - anchorY) / syFelt);
      if (sy < 0 || sy >= size) continue;
      const sRow = sy * size, dRow = y * size;
      for (let x = 10; x < size - 10; x++) {
        const c = feltSprite[sRow + x];
        if (c) data[dRow + x] = c;
      }
    }
    // 2. Orange top wooden block pressing down
    for (let y = 30; y <= 118; y++) {
      const ty = y + dyBoard;
      if (ty < 0 || ty >= size) continue;
      const sRow = y * size, dRow = ty * size;
      for (let x = 10; x < size - 10; x++) {
        const c = boardSprite[sRow + x];
        if (c) data[dRow + x] = c;
      }
    }
    // 3. Navy-blue cloth handle strap flexing down slightly with press
    const syStrap = 1 - 0.14 * press;
    for (let y = 20; y <= 104; y++) {
      const sy = Math.round(74 + (y - 74) / syStrap);
      const ty = y + dyBoard;
      if (sy < 0 || sy >= size || ty < 0 || ty >= size) continue;
      const sRow = sy * size, dRow = ty * size;
      for (let x = 44; x <= 116; x++) {
        const c = strapSprite[sRow + x];
        if (c) data[dRow + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return boarderaser_hi;
},
function(){
const inkstone_hi = (() => {
  // 硯　12fps・44コマ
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

  const slateRamp = [
    hex("#12101f"), hex("#1d1c30"), hex("#2e2e47"), hex("#444763"),
    hex("#606785"), hex("#8792b0"), hex("#b5c2db"), hex("#dfe8f5")
  ];
  const inkRamp = [hex("#090814"), hex("#141426"), hex("#252740"), hex("#485070"), hex("#8794b8"), hex("#cbd6ed")];
  const outD = hex("#100e1c"), outM = hex("#26263d");

  const cx = 80;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const poolMask = new Uint8Array(size * size);

  function roundedRectSDF(x, y, cx0, cy0, rx, ry, r) {
    const qx = Math.abs(x - cx0) - (rx - r);
    const qy = Math.abs(y - cy0) - (ry - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  for (let y = 14; y < size - 10; y++) {
    for (let x = 22; x < size - 22; x++) {
      // Main rounded rectangular slate body (top surface slightly shifted up to reveal thick stone front wall)
      const dTop = roundedRectSDF(x, y, cx, 78, 48, 60, 14);
      const dFront = roundedRectSDF(x, y - 9, cx, 78, 48, 60, 14);
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const speck = (hash2(x, y) - 0.5) * 0.12;

      if (dTop <= 0) {
        occ[i] = 1;
        // Inner carved basin cutout (dInner <= 0)
        const dInner = roundedRectSDF(x, y, cx, 79, 36, 48, 10);
        if (dInner > 0) {
          // Thick beveled top stone rim frame
          const lum = clamp(0.46 - (x - cx) * 0.004 - (y - 78) * 0.003 + (dTop > -3 ? 0.24 : 0) + speck, 0, 1);
          baseBuf[i] = slateRamp[clamp(Math.floor(lum * 7 + d * 0.35), 0, 7)];
        } else {
          // Deep oval ink reservoir pool (umi) at back y=34..76
          const poolD = Math.hypot((x - cx) / 31, (y - 55) / 21);
          if (poolD <= 1.0 && y < 74) {
            poolMask[i] = 1;
            baseBuf[i] = inkRamp[0];
          } else {
            // Sloped smooth honed flat grinding surface (oka) y=70..124
            const slope = clamp((y - 66) / 56, 0, 1);
            let lum = 0.28 + Math.pow(slope, 0.7) * 0.26 - (x - cx) * 0.003 + speck * 0.6;
            // Subtle wet sheen along lower pool transition edge
            if (y > 68 && y < 77 && Math.abs(x - cx) < 28) lum -= 0.12;
            // Smooth honed satin polish gleam on front-center bed
            const polish = Math.exp(-Math.pow((x - 74) / 20, 2) - Math.pow((y - 98) / 14, 2));
            lum = clamp(lum + polish * 0.20, 0, 1);
            baseBuf[i] = slateRamp[clamp(Math.floor(lum * 7 + d * 0.36), 0, 7)];
          }
        }
      } else if (dFront <= 0) {
        // Thick vertical stone base skirt wall visible at bottom
        occ[i] = 1;
        const lum = clamp(0.24 - Math.max(0, x - cx) * 0.003 + speck, 0, 1);
        baseBuf[i] = slateRamp[clamp(Math.floor(lum * 7 + d * 0.35), 0, 3)];
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > cx + 28 ? outD : outM;
      }
    }
  }

  const poolIdx = [];
  for (let i = 0; i < size * size; i++) {
    if (poolMask[i]) poolIdx.push(i);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 44;
    const swell = pulse(t, 1, 18, 20, 39);
    const waveX = 52 + (t / 44) * 56;

    // Glossy liquid black sumi ink ripples across deep rear reservoir pool
    for (let k = 0; k < poolIdx.length; k++) {
      const i = poolIdx[k];
      const x = i % size, y = (i / size) | 0;
      const dist = Math.hypot((x - cx) / 31, (y - 55) / 21);
      const rip = Math.sin(dist * 15 - t * 0.48) * swell;
      const glint = Math.exp(-Math.pow((x - waveX) / 10, 2)) * (y < 52 ? 0.55 : 0.15);
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Dark curved upper pool shadow + crisp wet rim reflections
      let lum = 0.08 + (y < 41 ? 0.34 : 0) + Math.max(0, rip) * 0.42 + glint;
      if (Math.abs(dist - 0.88) < 0.09 && y < 56) lum += 0.36;
      data[i] = inkRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.35), 0, 5)];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return inkstone_hi;
},
function(){
const calligraphybrush_hi = (() => {
  // 毛筆　12fps・38コマ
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

  const bambooRamp = [hex("#4d2018"), hex("#78361c"), hex("#a85822"), hex("#d48130"), hex("#f2ae4f"), hex("#ffd882"), hex("#fff2bd")];
  const ferruleRamp = [hex("#1f1d33"), hex("#3c3e5e"), hex("#666e94"), hex("#a1b0d4"), hex("#e3ecf7")];
  const cordRamp = [hex("#1a1324"), hex("#332940"), hex("#544866")];
  const hairRamp = [hex("#131121"), hex("#242336"), hex("#474a66"), hex("#8c92ad"), hex("#cfd4e0"), hex("#f0eedf"), hex("#ffffff")];
  const outD = hex("#201421"), outM = hex("#452b29");

  // Axis from lower-left tuft tip (28, 134) to upper-right bamboo cap (132, 28)
  const bx0 = 66, by0 = 96; // ferrule center
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2; // pointing upper-right along shaft
  const vx = Math.SQRT1_2, vy = Math.SQRT1_2;  // perpendicular down-right

  const occHandle = new Uint8Array(size * size);
  const handleBuf = new Uint32Array(size * size);

  for (let y = 10; y < size - 10; y++) {
    for (let x = 10; x < size - 10; x++) {
      const rx = x - bx0, ry = y - by0;
      const s = rx * ux + ry * uy; // + = shaft toward top-right cap
      const u = rx * vx + ry * vy;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Braided black hanging loop cord at top-right cap end (s=82..100)
      if (s >= 76 && s <= 102) {
        const ld = Math.hypot((s - 88) / 11, u / 6.5);
        if (ld >= 0.58 && ld <= 1.0) {
          occHandle[i] = 1;
          handleBuf[i] = cordRamp[u < 0 ? 2 : 0];
          continue;
        }
      }
      // Dark rounded end cap (s=70..80)
      if (s >= 69 && s <= 80 && Math.abs(u) <= 7.8) {
        occHandle[i] = 1;
        const un = u / 7.8;
        handleBuf[i] = cordRamp[clamp(Math.floor((0.65 - un * 0.45) * 2.5), 0, 2)];
        continue;
      }
      // Bamboo shaft (s=10..70)
      if (s >= 10 && s < 70) {
        const w = 6.8 + (s > 36 ? 0.5 : 0);
        if (Math.abs(u) <= w) {
          const un = u / w;
          const z = Math.sqrt(Math.max(0.05, 1 - un * un));
          let lum = 0.24 + (-un * 0.44 + z * 0.48);
          // Bamboo node raised ring near s=42
          if (Math.abs(s - 42) < 2.2) lum += (s < 42 ? 0.16 : -0.24);
          // Subtle fine longitudinal fiber sheen
          lum += Math.sin(u * 1.4) * 0.04;
          occHandle[i] = 1;
          handleBuf[i] = bambooRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.35), 0, 6)];
          continue;
        }
      }
      // Dark lacquered horn/metal ferrule collar (s=-8..12)
      if (s >= -7 && s <= 11) {
        const w = 9.2 - (s + 7) * 0.11;
        if (Math.abs(u) <= w) {
          const un = u / w;
          const z = Math.sqrt(Math.max(0.05, 1 - un * un));
          let lum = 0.22 + (-un * 0.44 + z * 0.44);
          if (s > 7 && s < 10) lum += 0.18;
          occHandle[i] = 1;
          handleBuf[i] = ferruleRamp[clamp(Math.floor(clamp(lum, 0, 1) * 4 + d * 0.35), 0, 4)];
        }
      }
    }
  }

  const handleOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occHandle[i]) handleOut[i] = handleBuf[i];
      else if (occHandle[i - 1] || occHandle[i + 1] || occHandle[i - size] || occHandle[i + size]) {
        handleOut[i] = outM;
      }
    }
  }

  // Precompute hair tuft local pixels (s=-54..-5)
  const tuftPts = [];
  for (let y = 78; y <= 148; y++) {
    for (let x = 16; x <= 84; x++) {
      const rx = x - bx0, ry = y - by0;
      const s = rx * ux + ry * uy; // -54 (tip) to -5 (ferrule root)
      const u = rx * vx + ry * vy;
      if (s < -54 || s > -5) continue;
      const p = (s + 54) / 49; // 0 = sharp tip, 1 = root at ferrule
      const maxU = 13.5 * Math.pow(Math.sin(p * Math.PI * 0.68), 0.72) * (p < 0.1 ? p / 0.1 : 1);
      if (Math.abs(u) <= maxU) {
        const un = maxU > 0.2 ? u / maxU : 0;
        // Creamy white upper bristles transitioning smoothly into rich black ink tip!
        const inkLine = 0.56 + Math.sin(u * 0.75) * 0.12;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        let lum;
        if (p > inkLine) {
          // Pale goat-hair upper tuft with crisp bristle streaks
          const z = Math.sqrt(Math.max(0.05, 1 - un * un));
          const streak = Math.sin(un * 9) * 0.08;
          lum = clamp(0.68 + (-un * 0.16 + z * 0.16) + streak, 0.52, 1.0);
        } else {
          // Glossy wet ink-soaked dark tip
          const inkMix = clamp((inkLine - p) / 0.22, 0, 1);
          const streak = Math.sin(un * 8) * 0.06;
          lum = clamp((0.62 - inkMix * 0.58) + (un < -0.35 && inkMix > 0.4 ? 0.18 : 0) + streak, 0, 1);
        }
        tuftPts.push({ x, y, p, col: hairRamp[clamp(Math.floor(lum * 6 + d * 0.35), 0, 6)], isTip: p < 0.45 });
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 38;
    const dab = pulse(t, 3, 14, 19, 31);
    const pressY = Math.round(5 * dab);
    const pressX = -Math.round(2 * dab);

    // Draw handle shifted subtly down-left during dab stroke
    for (let y = 10; y < size - 10; y++) {
      const ty = y + pressY;
      if (ty < 0 || ty >= size) continue;
      const sRow = y * size, dRow = ty * size;
      for (let x = 10; x < size - 10; x++) {
        const c = handleOut[sRow + x];
        if (c) {
          const tx = x + pressX;
          if (tx >= 0 && tx < size) data[dRow + tx] = c;
        }
      }
    }

    // Draw flexing bristle tuft with subtle outline
    const tPix = new Uint32Array(size * size);
    for (let k = 0; k < tuftPts.length; k++) {
      const pt = tuftPts[k];
      const flex = Math.pow(1 - pt.p, 1.6) * 8.0 * dab;
      const tx = pt.x + pressX - Math.round(flex * 0.9);
      const ty = pt.y + pressY - Math.round(flex * 0.25);
      if (tx >= 2 && tx < size - 2 && ty >= 2 && ty < size - 2) {
        tPix[ty * size + tx] = pt.col;
      }
    }
    // Crisp dark tuft outline
    for (let y = 76; y < size - 2; y++) {
      const row = y * size;
      for (let x = 4; x < 98; x++) {
        const i = row + x;
        if (tPix[i]) data[i] = tPix[i];
        else if (tPix[i - 1] || tPix[i + 1] || tPix[i - size] || tPix[i + size]) {
          if (!data[i]) data[i] = outD;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return calligraphybrush_hi;
},
function(){
const easel_hi = (() => {
  // イーゼル　12fps・46コマ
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

  const woodRamp = [
    hex("#36171a"), hex("#5c281c"), hex("#874122"), hex("#b5622c"),
    hex("#db893d"), hex("#f2b461"), hex("#ffdc96")
  ];
  const steelRamp = [hex("#262740"), hex("#535d82"), hex("#96acd4"), hex("#e6f2ff"), hex("#ffffff")];
  const outD = hex("#261218"), outM = hex("#4f281f");

  const cx = 82;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  function drawBeam(x0, y0, x1, y1, halfW, shadeOff = 0) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const minX = Math.max(6, Math.floor(Math.min(x0, x1) - halfW - 2));
    const maxX = Math.min(size - 7, Math.ceil(Math.max(x0, x1) + halfW + 2));
    const minY = Math.max(6, Math.floor(Math.min(y0, y1) - halfW - 2));
    const maxY = Math.min(size - 7, Math.ceil(Math.max(y0, y1) + halfW + 2));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const rx = x - x0, ry = y - y0;
        const s = rx * ux + ry * uy;
        const u = rx * vx + ry * vy;
        if (s < -1 || s > len + 1 || Math.abs(u) > halfW) continue;
        const i = y * size + x;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const un = u / halfW;
        const grain = Math.sin(u * 0.9 + s * 0.08) * 0.05;
        let lum = 0.52 - un * 0.24 + shadeOff + grain;
        if (Math.abs(un) > 0.78) lum -= 0.14;
        occ[i] = 1;
        baseBuf[i] = woodRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.35), 0, 6)];
      }
    }
  }

  // Rear center support leg (slightly darker oak for depth!)
  drawBeam(cx, 38, cx, 138, 6.2, -0.18);
  // Rear lower crossbar brace
  drawBeam(50, 96, 114, 96, 5.2, -0.14);

  // Front A-frame angled left & right wooden legs
  drawBeam(72, 34, 34, 144, 6.8, 0.08);
  drawBeam(92, 34, 130, 144, 6.8, -0.06);

  // Upper horizontal brace joining A-frame legs
  drawBeam(46, 36, 118, 36, 5.8, 0.06);

  // Central vertical spine mast
  drawBeam(cx, 18, cx, 114, 7.2, 0.04);

  // Wide front lower painting shelf ledge (x=28..136, y=102..114)
  for (let y = 102; y <= 114; y++) {
    for (let x = 28; x <= 136; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = y <= 105 ? 0.78 - Math.abs(x - cx) * 0.002 : y >= 111 ? 0.24 : 0.48 - Math.max(0, x - cx) * 0.004;
      if (x <= 30 || x >= 134) lum -= 0.16;
      occ[i] = 1;
      baseBuf[i] = woodRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.34), 0, 6)];
    }
  }
  // Small metal screw rivets on shelf front
  for (const rx of [cx - 32, cx, cx + 32]) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        baseBuf[(108 + dy) * size + (rx + dx)] = steelRamp[dx < 0 && dy < 0 ? 3 : 1];
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > cx + 22 ? outD : outM;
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
      plot(px + i, py, steelRamp[4]);
      plot(px, py + i, steelRamp[4]);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 46;
    const slide = pulse(t, 4, 18, 26, 39);
    const cyClamp = Math.round(44 + slide * 28);

    // Sliding wooden upper canvas clamp stopper block + silver wingnut knob
    for (let y = cyClamp - 9; y <= cyClamp + 9; y++) {
      const row = y * size;
      for (let x = cx - 22; x <= cx + 22; x++) {
        const edge = x === cx - 22 || x === cx + 22 || y === cyClamp - 9 || y === cyClamp + 9;
        const v = edge ? 0 : (y < cyClamp - 4 ? 5 : y > cyClamp + 4 ? 1 : 3);
        data[row + x] = edge ? outD : woodRamp[v];
      }
    }
    // Silver wingnut fastener bolt at center of clamp
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const rr = Math.hypot(dx, dy);
        if (rr <= 5.5) {
          data[(cyClamp + dy) * size + (cx + dx)] = rr > 4.2 ? steelRamp[0] : (dx < 0 && dy < 0 ? steelRamp[4] : steelRamp[2]);
        }
      }
    }
    if (t >= 15 && t <= 22) {
      shine(cx - 2, cyClamp - 2, t === 18 ? 6 : 3);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return easel_hi;
},
function(){
const paletteknife_hi = (() => {
  // ペインティングナイフ　12fps・36コマ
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

  const woodRamp = [hex("#36151a"), hex("#5e221b"), hex("#8c371c"), hex("#b85323"), hex("#de7a35"), hex("#f5aa5b"), hex("#ffd899")];
  const brassRamp = [hex("#592f10"), hex("#a86518"), hex("#ebae24"), hex("#ffeb85")];
  const steelRamp = [
    hex("#262942"), hex("#444d73"), hex("#6979a3"), hex("#96acd4"),
    hex("#c4d9f2"), hex("#e6f2ff"), hex("#ffffff")
  ];
  const outD = hex("#1f1526"), outM = hex("#45334a");
  const white = hex("#ffffff"), ice = hex("#dff0ff");

  // Axis lower-left handle butt (28, 134) -> upper-right blade tip (138, 24)
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
  const vx = Math.SQRT1_2, vy = Math.SQRT1_2;

  const occHandle = new Uint8Array(size * size);
  const handleBuf = new Uint32Array(size * size);
  const occBlade = new Uint8Array(size * size);
  const bladeBuf = new Uint32Array(size * size);

  const pivX = 82, pivY = 82; // stepped cranked neck junction

  // Handle + brass ferrule + cranked silver neck
  for (let y = 56; y < size - 10; y++) {
    for (let x = 12; x < 104; x++) {
      const rx = x - pivX, ry = y - pivY;
      const s = rx * ux + ry * uy; // negative down handle, ~0 at neck
      const u = rx * vx + ry * vy;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Turned wooden handle (s = -78..-24)
      if (s >= -78 && s <= -24) {
        const t = (s + 78) / 54; // 0 = butt, 1 = ferrule
        const rad = 11.8 * Math.sin(clamp(t * 0.72 + 0.16, 0.1, 0.92) * Math.PI) + 1.5;
        if (Math.abs(u) <= rad) {
          const un = u / rad;
          const z = Math.sqrt(Math.max(0.05, 1 - un * un));
          const grain = Math.sin(s * 0.12 + un * 4.5) * 0.08;
          const v = clamp(0.24 + (-un * 0.42 + z * 0.44) + grain, 0, 1);
          occHandle[i] = 1;
          handleBuf[i] = woodRamp[clamp(Math.floor(v * 6 + d * 0.35), 0, 6)];
          continue;
        }
      }
      // Brass ferrule collar (s = -24..-14)
      if (s > -24 && s <= -14 && Math.abs(u) <= 7.8) {
        const un = u / 7.8;
        const z = Math.sqrt(Math.max(0.05, 1 - un * un));
        const v = clamp(0.32 + (-un * 0.44 + z * 0.42), 0, 1);
        occHandle[i] = 1;
        handleBuf[i] = brassRamp[clamp(Math.floor(v * 3 + d * 0.3), 0, 3)];
        continue;
      }
      // Stepped cranked thin steel neck (s = -14..+6, stepping slightly right-up)
      if (s > -14 && s <= 7) {
        const stepOff = s < -4 ? 0 : (s + 4) * 0.25;
        if (Math.abs(u - stepOff) <= 3.6) {
          const un = (u - stepOff) / 3.6;
          occHandle[i] = 1;
          handleBuf[i] = steelRamp[clamp(Math.floor((0.68 - un * 0.36) * 6), 0, 6)];
        }
      }
    }
  }

  // Thin diamond/trowel-shaped flexible steel blade (s = 3..80)
  for (let y = 12; y < 96; y++) {
    for (let x = 68; x < size - 10; x++) {
      const rx = x - pivX, ry = y - pivY;
      const s = rx * ux + ry * uy;
      const u = rx * vx + ry * vy - 2.0;
      if (s < 3 || s > 78) continue;
      // Diamond silhouette widest around s=22, tapering smoothly to rounded tip at s=78
      const maxU = s < 24 ? 3.8 + ((s - 3) / 21) * 18.2 : 22.0 * (1 - Math.pow((s - 24) / 54, 1.05));
      if (Math.abs(u) <= Math.max(0.6, maxU)) {
        const i = y * size + x;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const un = maxU > 0.5 ? u / maxU : 0;
        // Satin diagonal metallic polish across flat flexible steel blade
        let lum = 0.62 - un * 0.26 + Math.sin((s - 20) * 0.08) * 0.08;
        if (un < -0.58) lum += 0.22; // crisp sunlit leading knife bevel edge
        if (un > 0.62) lum -= 0.14;
        if (Math.abs(u) < 2.2 && s < 26) lum -= 0.18; // center welded ridge spine
        occBlade[i] = 1;
        bladeBuf[i] = steelRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.35), 0, 6)];
      }
    }
  }

  // Outlines
  const hOut = new Uint32Array(size * size);
  const bOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occHandle[i]) hOut[i] = handleBuf[i];
      else if (occHandle[i - 1] || occHandle[i + 1] || occHandle[i - size] || occHandle[i + size]) hOut[i] = outD;
      if (occBlade[i]) bOut[i] = bladeBuf[i];
      else if (occBlade[i - 1] || occBlade[i + 1] || occBlade[i - size] || occBlade[i + size]) {
        bOut[i] = y < 62 ? outM : outD;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(hOut);
    const t = frame % 36;
    const flex = pulse(t, 2, 13, 16, 28);
    const ang = 0.14 * flex;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const glintS = 14 + (t - 4) * 5.2;

    for (let y = 10; y <= 104; y++) {
      const dy = y - pivY;
      const row = y * size;
      for (let x = 66; x <= size - 8; x++) {
        const dx = x - pivX;
        const sx = Math.round(pivX + dx * ca + dy * sa);
        const sy = Math.round(pivY - dx * sa + dy * ca);
        if (sx >= 66 && sx < size - 6 && sy >= 10 && sy < 104) {
          const si = sy * size + sx;
          let col = bOut[si];
          if (!col) continue;
          if (t > 3 && t < 18 && occBlade[si]) {
            const sLocal = (sx - pivX) * ux + (sy - pivY) * uy;
            if (Math.abs(sLocal - glintS) < 5.0) {
              col = Math.abs(sLocal - glintS) < 2.2 ? white : ice;
            }
          }
          data[row + x] = col;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return paletteknife_hi;
},
function(){
const sketchbook_hi = (() => {
  // スケッチブック　12fps・52コマ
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

  const paperRamp = [hex("#9aa7bf"), hex("#c4cfe3"), hex("#dfe8f5"), hex("#f2f6fc"), hex("#ffffff")];
  const boardRamp = [hex("#592316"), hex("#8c391b"), hex("#c45c22"), hex("#e68632"), hex("#f7b25c")];
  const steelRamp = [hex("#1f2036"), hex("#474d70"), hex("#7c8db5"), hex("#bfd4ed"), hex("#ffffff")];
  const outD = hex("#261926"), outM = hex("#4d4863");

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  function setPx(x, y, col) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Thick orange-brown chipboard backing cover slightly larger at bottom/sides (x=18..146, y=38..136)
  for (let y = 38; y <= 136; y++) {
    for (let x = 18; x <= 146; x++) {
      const dxC = x < 23 ? 23 - x : x > 141 ? x - 141 : 0;
      const dyC = y > 131 ? y - 131 : 0;
      if (dxC && dyC && Math.hypot(dxC, dyC) > 5.2) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let v = y < 126 ? 0.55 : y >= 132 ? 0.16 : 0.72 - (y - 126) * 0.09;
      if (x < 22) v += 0.12;
      if (x > 142) v -= 0.14;
      setPx(x, y, boardRamp[clamp(Math.floor(clamp(v, 0, 1) * 4 + d * 0.35), 0, 4)]);
    }
  }

  // 2. Crisp white stacked paper block thickness visible below main sheet (x=22..142, y=118..126)
  for (let y = 118; y <= 126; y++) {
    for (let x = 22; x <= 142; x++) {
      const line = ((y - 118) & 1) ? 0 : 1;
      setPx(x, y, paperRamp[clamp(line + (y < 122 ? 1 : 0), 0, 3)]);
    }
  }

  // 3. Second underlying crisp white drawing page exposed when corner curls (x=22..142, y=42..118)
  for (let y = 42; y <= 118; y++) {
    for (let x = 22; x <= 142; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const v = clamp(0.95 - (y - 42) * 0.0018 - (x - 22) * 0.0008, 0.72, 1.0);
      setPx(x, y, paperRamp[clamp(Math.floor(v * 4 + d * 0.32), 2, 4)]);
    }
  }

  // 4. Six large gleaming twin-loop silver spiral binding rings + punch holes along top edge
  const ringXs = [36, 54, 72, 90, 108, 126];
  for (const rx of ringXs) {
    // Dark circular paper punch hole below wire
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        if (Math.hypot(i, j) <= 4.0) setPx(rx + i, 48 + j, hex("#322a40"));
      }
    }
    // Thick twin-wire steel ring looping upward above backing board (y=24..50)
    for (let y = 24; y <= 50; y++) {
      for (let dx = -4; dx <= 4; dx++) {
        // Taper rounded arc near top
        const normY = (y - 37) / 13;
        if (Math.abs(normY) > 1.0) continue;
        const innerCut = (y > 30 && y < 44 && dx > -1 && dx < 2);
        if (innerCut) continue;
        const edge = Math.abs(dx) >= 3 || y === 24 || y === 50;
        if (edge && Math.abs(dx) > 3) continue;
        const v = dx <= -1 ? 4 : dx === 2 ? 1 : (y < 32 ? 4 : 2);
        setPx(rx + dx, y, steelRamp[v]);
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 130 ? outD : outM;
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
    const turn = pulse(t, 5, 21, 25, 43);

    // Draw top white drawing sheet with crisp bottom-right diagonal page curl!
    const curl = Math.round(turn * 46);
    if (curl > 2) {
      // Fold line passes through (142 - curl, 118) and (142, 118 - curl), i.e. x + y = 260 - curl
      const foldSum = 142 + 118 - curl;
      for (let y = Math.max(42, 118 - curl - 2); y <= 118; y++) {
        const row = y * size;
        for (let x = Math.max(22, 142 - curl - 2); x <= 142; x++) {
          const dFold = (x + y) - foldSum; // > 0 means bottom-right corner peeled away
          if (dFold > 0) {
            // Expose shadowed underlying drawing page
            data[row + x] = dFold < 9 ? paperRamp[0] : paperRamp[1];
          }
        }
      }
      // Draw curled underside triangular flap folded up-left across fold line (x+y <= foldSum)
      for (let y = 118 - curl; y <= 118; y++) {
        const row = y * size;
        for (let x = 142 - curl; x <= 142; x++) {
          const dOrig = (x + y) - foldSum;
          if (dOrig > 0) {
            // Reflect corner pixel (x,y) across fold line x+y=foldSum -> (mx, my)
            const mx = foldSum - y;
            const my = foldSum - x;
            if (mx >= 22 && mx <= 142 && my >= 42 && my <= 118) {
              const distFromCrease = dOrig * Math.SQRT1_2;
              const isEdge = dOrig <= 2 || x === 142 || y === 118;
              const d = bayer[my & 3][mx & 3] / 16 - 0.5;
              const v = clamp(0.95 - distFromCrease * 0.014, 0.45, 1.0);
              data[my * size + mx] = isEdge ? outM : paperRamp[clamp(Math.floor(v * 4 + d * 0.3), 1, 4)];
            }
          }
        }
      }
      // Crisp 1px crease line right along fold edge
      for (let k = 0; k <= curl; k++) {
        const fx = 142 - curl + k;
        const fy = 118 - k;
        if (fx >= 22 && fx <= 142 && fy >= 42 && fy <= 118) {
          data[fy * size + fx] = paperRamp[0];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sketchbook_hi;
},
function(){
const stampinkpad_hi = (() => {
  // スタンプ台　12fps・48コマ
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

  const navyRamp = [hex("#14152b"), hex("#242747"), hex("#3a4270"), hex("#5c6c9e"), hex("#8fa4cc"), hex("#c7d8f0"), hex("#f0f7ff")];
  const blueLidRamp = [hex("#12265c"), hex("#144fa6"), hex("#1a82e0"), hex("#52c2ff"), hex("#baf0ff")];
  const padRamp = [hex("#590e22"), hex("#94142c"), hex("#cf2234"), hex("#f53f47"), hex("#ff7d78"), hex("#ffb5ad")];
  const outD = hex("#141226"), outM = hex("#2e3354");

  const cx = 80;

  function makeRoundedPanel(w, h, r, drawFn) {
    const buf = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(0, Math.abs(i - (w - 1) / 2) - (w / 2 - r));
        const dy = Math.max(0, Math.abs(j - (h - 1) / 2) - (h / 2 - r));
        if (Math.hypot(dx, dy) > r) continue;
        occ[j * w + i] = 1;
        buf[j * w + i] = drawFn(i, j, w, h, Math.hypot(dx, dy));
      }
    }
    const out = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = j * w + i;
        if (occ[k]) out[k] = buf[k];
        else if ((i > 0 && occ[k - 1]) || (i < w - 1 && occ[k + 1]) || (j > 0 && occ[k - w]) || (j < h - 1 && occ[k + w])) {
          out[k] = outD;
        }
      }
    }
    return { w, h, out };
  }

  // Base tray housing holding vivid vermilion sponge ink pad (128x58)
  const basePanel = makeRoundedPanel(128, 60, 10, (i, j, w, h) => {
    const d = bayer[j & 3][i & 3] / 16 - 0.5;
    // Lower vertical front wall skirt (j > 46)
    if (j > 46) {
      const thumb = (i > 48 && i < 80 && j >= 49 && j <= 53);
      return thumb ? navyRamp[5] : navyRamp[clamp(Math.floor((0.46 - (j - 46) * 0.03) * 6 + d * 0.3), 0, 3)];
    }
    // Outer slim navy plastic tray rim
    if (i < 11 || i >= w - 11 || j < 8 || j >= 42) {
      const v = j < 10 ? 0.80 : j >= 41 ? 0.42 : 0.52 - Math.abs(i - w / 2) * 0.002;
      return navyRamp[clamp(Math.floor(v * 6 + d * 0.3), 0, 6)];
    }
    // Recessed vivid vermilion porous ink pad cushion
    const px = i - 11, py = j - 8;
    const pw = w - 22, ph = 34;
    const pore = (((px * 7 + py * 13) % 7) - 3) * 0.025;
    const edgeAO = (px < 3 || px >= pw - 3 || py < 3 || py >= ph - 3) ? -0.18 : 0;
    const gloss = Math.exp(-Math.pow((px - 28) / 22, 2) - Math.pow((py - 10) / 8, 2)) * 0.24;
    const v = clamp(0.56 + edgeAO + gloss + pore, 0, 1);
    return padRamp[clamp(Math.floor(v * 5 + d * 0.36), 0, 5)];
  });

  // Lid inside surface (facing viewer when open) (128x54)
  const lidInside = makeRoundedPanel(128, 54, 10, (i, j, w, h) => {
    const d = bayer[j & 3][i & 3] / 16 - 0.5;
    if (i < 11 || i >= w - 11 || j < 8 || j >= h - 8) {
      return navyRamp[j < 10 ? 6 : 3];
    }
    // Ribbed recessed underside metal lid backing
    const rib = ((i + j) % 24 < 10) ? 0.08 : -0.08;
    const v = clamp(0.32 + rib - (j / h) * 0.14, 0, 1);
    return navyRamp[clamp(Math.floor(v * 6 + d * 0.32), 0, 5)];
  });

  // Lid outer glossy royal-blue top face (visible as lid swings shut) (128x54)
  const lidOutside = makeRoundedPanel(128, 54, 10, (i, j, w, h) => {
    const d = bayer[j & 3][i & 3] / 16 - 0.5;
    if (i < 8 || i >= w - 8 || j < 8 || j >= h - 8) {
      return navyRamp[j < 10 ? 5 : 2];
    }
    const streak = ((i + j * 1.1) > 22 && (i + j * 1.1) < 52) ? 0.26 : 0;
    const v = clamp(0.45 + streak - (j / h) * 0.18, 0, 1);
    return blueLidRamp[clamp(Math.floor(v * 4 + d * 0.32), 0, 4)];
  });

  function blit(panel, x0, y0, sy) {
    const { w, h, out } = panel;
    const ch = Math.max(4, Math.round(h * sy));
    for (let j = 0; j < ch; j++) {
      const sj = Math.min(h - 1, Math.round(j * (h - 1) / Math.max(1, ch - 1)));
      const ty = y0 + j;
      if (ty < 0 || ty >= size) continue;
      const row = ty * size, sRow = sj * w;
      for (let i = 0; i < w; i++) {
        const c = out[sRow + i];
        if (c) data[row + x0 + i] = c;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = Math.PI * pulse(t, 4, 20, 24, 41);
    const cosA = Math.cos(ang);
    const hingeY = 82 - Math.round(16 * (1 - Math.abs(cosA)));

    // 1. Base case with vermilion ink sponge pad
    blit(basePanel, cx - 64, hingeY, 1.0);

    // 2. Flipping lid (inside faces viewer when cosA >= 0, glossy blue outside flips over when cosA < 0)
    if (cosA >= 0) {
      const sy = Math.max(0.12, cosA);
      const lh = Math.max(4, Math.round(lidInside.h * sy));
      blit(lidInside, cx - 64, hingeY - lh + 2, sy);
    } else {
      const sy = Math.max(0.12, -cosA);
      blit(lidOutside, cx - 64, hingeY - 2, sy);
    }

    // 3. Two metallic hinge knuckles along back seam
    for (const hx of [cx - 38, cx + 22]) {
      for (let j = -3; j <= 4; j++) {
        for (let i = 0; i < 16; i++) {
          const c = (j === -3 || j === 4 || i === 0 || i === 15) ? outD : (j < 0 ? navyRamp[6] : navyRamp[3]);
          data[(hingeY + j) * size + (hx + i)] = c;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stampinkpad_hi;
},
function(){
const filingbinder_hi = (() => {
  // リングファイル　12fps・42コマ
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

  const greenRamp = [hex("#0e332c"), hex("#13573b"), hex("#1a8249"), hex("#2ea853"), hex("#5ed168"), hex("#a4ed8a")];
  const tealRamp = [hex("#0c3847"), hex("#126973"), hex("#1eb0a8"), hex("#6ce0d2")];
  const paperRamp = [hex("#8d9db8"), hex("#c2cfe3"), hex("#e3ecf7"), hex("#ffffff")];
  const steelRamp = [hex("#1c1d33"), hex("#3c4366"), hex("#6b7ca8"), hex("#a8bde0"), hex("#e6f2ff"), hex("#ffffff")];
  const outD = hex("#141a2b"), outM = hex("#264245");

  const cx = 80;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  // 1. Open thick emerald green binder covers (x=15..145, y=30..130)
  for (let y = 30; y <= 130; y++) {
    for (let x = 15; x <= 145; x++) {
      const dxC = x < 21 ? 21 - x : x > 139 ? x - 139 : 0;
      const dyC = y < 36 ? 36 - y : y > 124 ? y - 124 : 0;
      if (dxC && dyC && Math.hypot(dxC, dyC) > 6.2) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const i = y * size + x;
      occ[i] = 1;

      // Central darker spine crease channel (x=68..92)
      if (x >= 68 && x <= 92) {
        const sn = (x - cx) / 12;
        const v = clamp(0.45 - Math.abs(sn) * 0.25 + (y < 36 ? 0.14 : -0.06), 0, 1);
        baseBuf[i] = tealRamp[clamp(Math.floor(v * 3 + d * 0.3), 0, 3)];
        continue;
      }
      // Subtle recessed interior pocket panel on left cover (x=24..62, y=42..118)
      let lum = 0.62 - (y - 30) * 0.002 - Math.max(0, x - 90) * 0.002;
      if (y <= 34) lum += 0.22;
      if (y >= 125) lum -= 0.28;
      if (x >= 24 && x <= 62 && y >= 42 && y <= 118) {
        const edge = x === 24 || x === 62 || y === 42 || y === 118;
        lum = edge ? 0.22 : (lum + 0.06 - (x - 24) * 0.001);
      }
      // Fine bookcloth vinyl grain texture
      lum += (((x & 1) ^ (y & 1)) ? 0.025 : -0.02);
      baseBuf[i] = greenRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.35), 0, 5)];
    }
  }

  // Central riveted silver metal spine plate (x=72..88, y=40..120)
  for (let y = 40; y <= 120; y++) {
    for (let x = 72; x <= 88; x++) {
      const i = y * size + x;
      const border = x === 72 || x === 88 || y === 40 || y === 120;
      const v = border ? 0 : (x < 77 ? 4 : x < 81 ? 3 : 1);
      baseBuf[i] = steelRamp[v];
      // Top & bottom plate rivets
      if ((Math.hypot(x - 80, y - 47) < 2.8) || (Math.hypot(x - 80, y - 113) < 2.8)) {
        baseBuf[i] = steelRamp[x < 80 ? 5 : 0];
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 128 ? outD : outM;
      }
    }
  }

  // Precompute crisp white punched sheet (w=49, h=80)
  const pW = 50, pH = 82;
  const pBuf = new Uint32Array(pW * pH);
  for (let j = 0; j < pH; j++) {
    for (let i = 0; i < pW; i++) {
      if (j >= pH - 5) {
        pBuf[j * pW + i] = paperRamp[j === pH - 1 ? 0 : 1];
        continue;
      }
      // Two binder punch holes aligned with metal rings
      if (Math.hypot(i - 9, j - 20) < 4.4 || Math.hypot(i - 9, j - 56) < 4.4) {
        pBuf[j * pW + i] = greenRamp[1];
        continue;
      }
      const d = bayer[j & 3][i & 3] / 16 - 0.5;
      const v = clamp(0.96 - (j / pH) * 0.08 - (i < 6 ? 0.14 : 0), 0.5, 1.0);
      pBuf[j * pW + i] = (i === 0 || i === pW - 1 || j === 0) ? outD : paperRamp[clamp(Math.floor(v * 3 + d * 0.25), 0, 3)];
    }
  }

  // Draw one curved half-ring arch pivoting open/shut
  function drawRingHalf(side, hingeX, hingeY, angle) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    for (let s = 0; s <= 26; s++) {
      const ang = (s / 26) * Math.PI * 0.72;
      const lx = side * (Math.sin(ang) * 18);
      const ly = -Math.cos(ang) * 11 + 8;
      // Rotate around pivot
      const rx = lx * ca - ly * sa;
      const ry = lx * sa + ly * ca;
      const px = Math.round(hingeX + rx);
      const py = Math.round(hingeY + ry);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > 3.2) continue;
          const tx = px + dx, ty = py + dy;
          if (tx < 0 || tx >= size || ty < 0 || ty >= size) continue;
          data[ty * size + tx] = dist > 2.1 ? steelRamp[0] : (dx < 0 && dy < 0 ? steelRamp[5] : steelRamp[3]);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 42;
    const release = pulse(t, 5, 12, 23, 32);
    const up = pulse(t, 11, 18, 21, 28);

    // Draw right white punched paper stack slightly lifting & pulling inward when rings open
    const curW = Math.round(pW * (1 - 0.14 * up));
    const x0 = 135 - curW;
    const y0 = 40 - Math.round(5 * up);
    for (let j = 0; j < pH; j++) {
      const ty = y0 + j;
      if (ty < 0 || ty >= size) continue;
      const row = ty * size, sRow = j * pW;
      for (let i = 0; i < curW; i++) {
        const si = Math.min(pW - 1, Math.round(i * (pW - 1) / Math.max(1, curW - 1)));
        data[row + x0 + i] = pBuf[sRow + si];
      }
    }

    // Two gleaming silver twin binder rings popping open left & right!
    const gap = Math.round(release * 6);
    for (const ry of [61, 97]) {
      drawRingHalf(-1, cx - 2 - gap, ry, -0.45 * release);
      drawRingHalf(1, cx + 2 + gap, ry, 0.45 * release);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return filingbinder_hi;
},
function(){
const postcard_hi = (() => {
  // はがき　12fps・48コマ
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

  const paperRamp = [hex("#9e6c4b"), hex("#cf9b6b"), hex("#ebcc9e"), hex("#fae8c5"), hex("#fff8e3"), hex("#ffffff")];
  const stampRamp = [hex("#7a1530"), hex("#bd1b39"), hex("#f04d5c"), hex("#ff999e"), hex("#ffd4d4")];
  const lineCol = hex("#b06e3f"), outD = hex("#381f24"), outM = hex("#6b3f2b");

  // Pre-render landscape ivory postcard (130 x 88)
  const w = 130, h = 88;
  const cardBuf = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      // Softly rounded corners
      const dxC = i < 4 ? 4 - i : i > w - 5 ? i - (w - 5) : 0;
      const dyC = j < 4 ? 4 - j : j > h - 5 ? j - (h - 5) : 0;
      if (dxC && dyC && Math.hypot(dxC, dyC) > 4.2) continue;

      if (i === 0 || i === w - 1 || j === 0 || j === h - 1 || (dxC && dyC && Math.hypot(dxC, dyC) > 3.2)) {
        cardBuf[j * w + i] = j > h - 4 || i > w - 4 ? outD : outM;
        continue;
      }

      const d = bayer[j & 3][i & 3] / 16 - 0.5;
      // Subtle paper fiber grain & thick lower edge bevel shadow
      const grain = (((i * 7 + j * 13) % 11) - 5) * 0.008;
      let lum = 0.84 - (j / h) * 0.14 - (i / w) * 0.06 + grain;
      if (j <= 2 || i <= 2) lum = 0.96;
      if (j >= h - 4) lum -= 0.24;
      let col = paperRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.3), 0, 5)];

      // Vertical center divider line splitting message & address sides
      if (Math.abs(i - 65) < 1 && j >= 14 && j <= h - 14) {
        col = lineCol;
      }
      // Two clean address guide lines (NO text!)
      if (i >= 76 && i <= w - 14 && (j === 50 || j === 62 || (j === 74 && i <= w - 28))) {
        col = lineCol;
      }
      // Small pre-printed perforated stamp frame box in upper-right corner (x=96..118, y=12..34)
      if (i >= 96 && i <= 118 && j >= 12 && j <= 34) {
        const edge = i === 96 || i === 118 || j === 12 || j === 34;
        const inner = i >= 99 && i <= 115 && j >= 15 && j <= 31;
        if (edge) {
          // Dotted stamp perforations
          col = ((i + j) & 1) ? stampRamp[1] : paperRamp[4];
        } else if (inner) {
          const sv = 0.45 + (Math.hypot(i - 107, j - 23) < 4.5 ? 0.4 : 0) - (j - 15) * 0.015;
          col = stampRamp[clamp(Math.floor(sv * 4), 0, 4)];
        } else {
          col = stampRamp[4];
        }
      }
      cardBuf[j * w + i] = col;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const phase = Math.PI * t / 24;
    const x0 = Math.round((size - w) / 2);
    const y0 = Math.round((size - h) / 2);

    // Smooth undulating paper curl wave traveling left <-> right
    for (let i = 0; i < w; i++) {
      const xn = (i - w / 2) / (w / 2); // -1..+1
      const curl = Math.round(Math.sin(phase - xn * 2.2) * (xn * xn) * 14);
      const tx = x0 + i;
      for (let j = 0; j < h; j++) {
        const col = cardBuf[j * w + i];
        if (!col) continue;
        const ty = y0 + j + curl;
        if (ty >= 6 && ty < size - 6) {
          data[ty * size + tx] = col;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return postcard_hi;
}
]);
