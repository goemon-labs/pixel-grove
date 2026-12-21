window.pixelBatch("1921-hi",[
function(){
const skis_hi = (() => {
  // スキー板　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 164;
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
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#1b1324"), outM = hex("#3a162a");
  const redR = [hex("#4d0d24"), hex("#781434"), hex("#ad1935"), hex("#de253c"), hex("#f54349"), hex("#ff807a"), hex("#ffc2b8")];
  const whiteR = [hex("#6a7799"), hex("#96a9cc"), hex("#c7dbf2"), hex("#edf6ff"), hex("#fffefa")];
  const bindR = [hex("#1f1c2e"), hex("#34344f"), hex("#4f5678"), hex("#7686ab"), hex("#b0c4e3"), hex("#edf6ff")];

  // Build single sleek glossy red alpine ski with white racing stripe, upturned tip, and black/silver bindings
  const sw = 32, sh = 132;
  const sBuf = new Uint32Array(sw * sh);
  const sOcc = new Uint8Array(sw * sh);
  const scx = 16;

  for (let j = 4; j < sh - 4; j++) {
    const v = (j - 4) / (sh - 8); // 0=tip top, 1=tail bottom
    let halfW;
    if (v < 0.14) {
      // Graceful curved rounded upturned shovel tip
      const t = (0.14 - v) / 0.14;
      halfW = 11.5 * Math.sqrt(Math.max(0, 1 - t * t));
    } else if (v > 0.94) {
      halfW = 9.5 - ((v - 0.94) / 0.06) * 2.5;
    } else {
      // Classic parabolic carving waist
      halfW = 10.6 - Math.sin(((v - 0.14) / 0.80) * Math.PI) * 1.9;
    }
    for (let i = 1; i < sw - 1; i++) {
      const dx = i - scx;
      if (Math.abs(dx) > halfW) continue;
      const idx = j * sw + i;
      sOcc[idx] = 1;
      const u = dx / Math.max(1, halfW);
      const dither = bayer[j & 3][i & 3] / 16;

      // Dark black/silver mechanical ski binding mounted in center section
      if (j >= 56 && j <= 90 && Math.abs(dx) <= 7.8) {
        if (j <= 66 || j >= 80) {
          const isTop = j <= 66;
          const bv = 0.56 - u * 0.24 - ((isTop ? j - 56 : j - 80) / 10) * 0.20;
          sBuf[idx] = (Math.abs(dx) > 6.6 || j === 56 || j === 66 || j === 80 || j === 90)
            ? outD : pick(bindR, clamp(bv + (Math.abs(dx) < 2.2 ? 0.20 : 0), 0, 1), dither);
          continue;
        }
        // Center footplate bar between toe & heel clamps
        sBuf[idx] = pick(bindR, clamp(0.32 - u * 0.16, 0, 1), dither);
        continue;
      }

      // Glossy red ski deck with crisp diagonal white racing chevron stripe near tip & tail
      const inTipChevron = v > 0.14 && v < 0.34 && Math.abs(u + 0.05) < 0.26;
      const inDiagBand = (j >= 26 && j <= 34) || (j >= 104 && j <= 112);
      const gloss = Math.exp(-Math.pow(u + 0.28, 2) * 8) * 0.28;
      if (inTipChevron || inDiagBand) {
        sBuf[idx] = pick(whiteR, clamp(0.66 - u * 0.18 + gloss, 0, 1), dither);
      } else {
        let lv = 0.54 - u * 0.24 + gloss;
        if (v < 0.12) lv += 0.22; // Upturned shovel catching sky light
        if (Math.abs(u) > 0.86) lv -= 0.18;
        sBuf[idx] = pick(redR, clamp(lv, 0, 1), dither);
      }
    }
  }

  const skiSprite = new Uint32Array(sw * sh);
  for (let j = 1; j < sh - 1; j++) {
    for (let i = 1; i < sw - 1; i++) {
      const idx = j * sw + i;
      if (sOcc[idx]) { skiSprite[idx] = sBuf[idx]; continue; }
      if (sOcc[idx - 1] || sOcc[idx + 1] || sOcc[idx - sw] || sOcc[idx + sw]) {
        skiSprite[idx] = j > 90 ? outD : outM;
      }
    }
  }

  function blitRot(dstX, dstY, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const pivX = scx, pivY = sh - 18;
    for (let ty = 6; ty < size - 6; ty++) {
      const dy = ty - dstY;
      for (let tx = 6; tx < size - 6; tx++) {
        const dx = tx - dstX;
        const si = Math.round(c * dx + s * dy + pivX);
        const sj = Math.round(-s * dx + c * dy + pivY);
        if (si >= 0 && si < sw && sj >= 0 && sj < sh) {
          const col = skiSprite[sj * sw + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const spread = 0.20 + 0.22 * pulse(t, 1, 13, 15, 29) - 0.22 * pulse(t, 29, 34, 35, 43);

    // Pair of skis fanned around lower base pivot
    blitRot(72, 134, -spread);
    blitRot(92, 134, spread);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return skis_hi;
},
function(){
const surfboard_hi = (() => {
  // サーフボード　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 164;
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
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#131c36"), outM = hex("#183c6b");
  const aquaR = [hex("#0e3866"), hex("#125e94"), hex("#1289bf"), hex("#1cb5e0"), hex("#50d8f5"), hex("#96f2ff"), hex("#e0fbff"), hex("#fffefa")];
  const finR = [hex("#7a1c28"), hex("#b83024"), hex("#e86624"), hex("#ffa040"), hex("#ffd488")];

  const bw = 90, bh = 148;
  const bBuf = new Uint32Array(bw * bh);
  const bOcc = new Uint8Array(bw * bh);
  const bcx = 40;

  // Sleek curved dolphin-shaped orange skeg fin peeking from lower-right tail
  for (let j = 104; j <= 136; j++) {
    const t = (j - 104) / 32;
    const xStart = bcx + 10;
    const xEnd = bcx + 13 + Math.sin(Math.pow(t, 0.72) * Math.PI) * 19 + t * 8;
    const ySweep = xEnd - (bcx + 13);
    if (ySweep < 2) continue;
    for (let i = xStart; i <= xEnd; i++) {
      const idx = j * bw + i;
      bOcc[idx] = 1;
      const u = (i - xStart) / Math.max(1, xEnd - xStart);
      bBuf[idx] = pick(finR, clamp(0.72 - u * 0.25 - t * 0.30, 0, 1), bayer[j & 3][i & 3] / 16);
    }
  }

  // Pointed vertical surfboard silhouette with graceful curved shortboard tail
  for (let j = 8; j < bh - 8; j++) {
    const v = (j - 8) / (bh - 16); // 0=nose tip, 1=tail
    const taper = v > 0.78 ? 1.0 - Math.pow((v - 0.78) / 0.22, 1.8) * 0.42 : 1.0;
    const halfW = 29 * Math.sin(Math.pow(v, 0.74) * Math.PI) * (v > 0.60 ? 1.0 + (v - 0.60) * 0.40 : 1.0) * taper;
    if (halfW < 1) continue;
    for (let i = 4; i < bw - 4; i++) {
      const dx = i - bcx;
      if (Math.abs(dx) > halfW) continue;
      const idx = j * bw + i;
      bOcc[idx] = 1;
      const u = dx / halfW;
      const dome = Math.sqrt(Math.max(0, 1 - u * u * 0.82));
      const dither = bayer[j & 3][i & 3] / 16;

      // Crisp centered white wooden stringer line running nose to tail
      if (Math.abs(dx) <= 2.2) {
        bBuf[idx] = Math.abs(dx) <= 1.2 ? aquaR[7] : aquaR[6];
        continue;
      }

      // Glossy fiberglass sky-aqua curvature shading + bright deck band near nose
      let val = 0.28 + 0.44 * dome - u * 0.20 - (v - 0.35) * 0.14;
      if (v > 0.12 && v < 0.24 && Math.abs(u) > 0.12) {
        // Subtle crisp white/cyan racing stripe near nose
        val += 0.18;
      }
      if (Math.abs(u) > 0.84) val -= 0.18;
      bBuf[idx] = pick(aquaR, clamp(val, 0, 1), dither);
    }
  }

  const boardSprite = new Uint32Array(bw * bh);
  for (let j = 1; j < bh - 1; j++) {
    for (let i = 1; i < bw - 1; i++) {
      const idx = j * bw + i;
      if (bOcc[idx]) { boardSprite[idx] = bBuf[idx]; continue; }
      if (bOcc[idx - 1] || bOcc[idx + 1] || bOcc[idx - bw] || bOcc[idx + bw]) {
        boardSprite[idx] = j > 110 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 52;
    const slope = Math.sin(t * Math.PI / 26);
    const ang = 0.14 * slope;
    const c = Math.cos(ang), s = Math.sin(ang);

    const pivX = bcx, pivY = 74;
    const dstX = 79, dstY = 82;

    // Animated glossy white specular dot gliding down left rail
    const glintY = t < 34 ? 22 + t * 3.1 : -99;

    for (let ty = 6; ty < size - 6; ty++) {
      const dy = ty - dstY;
      for (let tx = 20; tx < size - 20; tx++) {
        const dx = tx - dstX;
        const si = Math.round(c * dx + s * dy + pivX);
        const sj = Math.round(-s * dx + c * dy + pivY);
        if (si >= 0 && si < bw && sj >= 0 && sj < bh) {
          let col = boardSprite[sj * bw + si];
          if (!col) continue;
          if (bOcc[sj * bw + si] && glintY > 0) {
            const v = (sj - 8) / (bh - 16);
            const hw = 29 * Math.sin(Math.pow(v, 0.78) * Math.PI);
            const gx = bcx - hw * 0.62;
            const gd = Math.hypot((si - gx) / 3.8, (sj - glintY) / 7.5);
            if (gd < 1.0) col = gd < 0.55 ? aquaR[7] : aquaR[6];
          }
          data[ty * size + tx] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return surfboard_hi;
},
function(){
const boxingglove_hi = (() => {
  // ボクシンググローブ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 164;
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
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#261022"), outM = hex("#4c152e");
  const redR = [hex("#4d0d24"), hex("#781534"), hex("#ab1733"), hex("#dc233b"), hex("#f83e4a"), hex("#ff7774"), hex("#ffb4ad"), hex("#fff0ed")];
  const whiteR = [hex("#4d4e6e"), hex("#7886ad"), hex("#adc2e3"), hex("#dcebfa"), hex("#fffefa")];

  // Pre-build plump glossy leather boxing glove head (120x102)
  const gw = 120, gh = 102;
  const gBuf = new Uint32Array(gw * gh);
  const gOcc = new Uint8Array(gw * gh);

  for (let j = 2; j < gh - 2; j++) {
    for (let i = 2; i < gw - 2; i++) {
      const idx = j * gw + i;
      const dither = bayer[j & 3][i & 3] / 16;

      // Plump main padded knuckle dome facing slightly upper-right
      const dFist = Math.hypot((i - 52) / 45, (j - 46) / 40);
      // Curved tucked leather thumb wrapping right side
      const dThumb = Math.hypot((i - 91) / 21, (j - 60) / 26);

      if (dFist > 1.0 && dThumb > 1.0) continue;

      if (dThumb <= 1.0 && (i > 76 || j > 54)) {
        gOcc[idx] = 1;
        const ux = (i - 91) / 21, uy = (j - 60) / 26;
        const dome = Math.sqrt(Math.max(0, 1 - dThumb * dThumb * 0.85));
        const spec = Math.exp(-((ux + 0.28) ** 2 + (uy + 0.35) ** 2) * 7.5);
        let v = 0.20 + 0.44 * dome + 0.34 * spec - ux * 0.14 - uy * 0.18;
        // Crisp dark crease where thumb nests beside palm
        if (i < 80 && j > 50) v -= 0.28;
        gBuf[idx] = pick(redR, clamp(v, 0, 1), dither);
      } else if (dFist <= 1.0) {
        gOcc[idx] = 1;
        const ux = (i - 52) / 45, uy = (j - 46) / 40;
        const dome = Math.sqrt(Math.max(0, 1 - dFist * dFist * 0.82));
        const spec = Math.exp(-((ux + 0.30) ** 2 * 1.4 + (uy + 0.38) ** 2 * 2.1) * 4.5);
        let v = 0.20 + 0.48 * dome + 0.42 * spec - ux * 0.12 - uy * 0.16;
        // Subtle leather palm crease curve
        if (uy > 0.25 && ux > 0.12 && Math.abs((ux - 0.18) - (uy - 0.25) * 0.6) < 0.09) v -= 0.26;
        // Secondary crisp highlight strip along upper knuckles
        if (Math.hypot((ux + 0.12) * 2.0, (uy + 0.56) * 3.0) < 0.36) v += 0.20;
        gBuf[idx] = pick(redR, clamp(v, 0, 1), dither);
      }
    }
  }
  const gloveSprite = new Uint32Array(gw * gh);
  for (let j = 1; j < gh - 1; j++) {
    for (let i = 1; i < gw - 1; i++) {
      const idx = j * gw + i;
      if (gOcc[idx]) { gloveSprite[idx] = gBuf[idx]; continue; }
      if (gOcc[idx - 1] || gOcc[idx + 1] || gOcc[idx - gw] || gOcc[idx + gw]) {
        gloveSprite[idx] = j > 68 ? outD : outM;
      }
    }
  }

  // Pre-build white Velcro wrist strap cuff band + red bottom trim (82x46)
  const cw = 82, ch = 46;
  const cBuf = new Uint32Array(cw * ch);
  const cOcc = new Uint8Array(cw * ch);
  for (let j = 2; j < ch - 2; j++) {
    for (let i = 2; i < cw - 2; i++) {
      const rx = 34;
      const dx = (i - 41) / rx;
      if (Math.abs(dx) > 1.0) continue;
      const topY = 8 + Math.sin(dx * Math.PI * 0.5) * 2;
      const botY = 40 - Math.abs(dx) * 2;
      if (j < topY || j > botY) continue;
      const idx = j * cw + i;
      cOcc[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;
      const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
      if (j < 13 || j > 31) {
        // Red leather wrist trim upper/lower bands
        cBuf[idx] = pick(redR, clamp(0.18 + 0.44 * cyl - dx * 0.16, 0, 1), dither);
      } else {
        // Clean glossy white Velcro cuff wrap
        let v = 0.36 + 0.54 * cyl - dx * 0.14;
        if (Math.abs(j - 13) < 1.2 || Math.abs(j - 31) < 1.2) v -= 0.25;
        cBuf[idx] = pick(whiteR, clamp(v, 0, 1), dither);
      }
    }
  }
  const cuffSprite = new Uint32Array(cw * ch);
  for (let j = 1; j < ch - 1; j++) {
    for (let i = 1; i < cw - 1; i++) {
      const idx = j * cw + i;
      if (cOcc[idx]) { cuffSprite[idx] = cBuf[idx]; continue; }
      if (cOcc[idx - 1] || cOcc[idx + 1] || cOcc[idx - cw] || cOcc[idx + cw]) cuffSprite[idx] = outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const pull = pulse(t, 2, 8, 9, 13);
    const punch = pulse(t, 9, 13, 15, 26);
    const shift = Math.round(14 * punch - 8 * pull);

    // Draw white cuff first slightly tilted on punch
    const cx0 = 78 + shift, cy0 = 114;
    const cAng = 0.18 * punch;
    const ca = Math.cos(cAng), sa = Math.sin(cAng);
    for (let ty = 80; ty < 152; ty++) {
      const dy = ty - cy0;
      for (let tx = 20; tx < 148; tx++) {
        const dx = tx - cx0;
        const si = Math.round(ca * dx + sa * dy + 41);
        const sj = Math.round(-sa * dx + ca * dy + 22);
        if (si >= 0 && si < cw && sj >= 0 && sj < ch) {
          const col = cuffSprite[sj * cw + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }

    // Draw plump red boxing glove with subtle forward impact squash-stretch
    const sx = 1.0 - 0.065 * punch;
    const sy = 1.0 + 0.04 * pull;
    const dw = Math.round(gw * sx), dh = Math.round(gh * sy);
    const ox = 20 + shift + (gw - dw);
    const oy = 18 + (gh - dh) - Math.round(3.5 * punch);
    for (let j = 0; j < dh; j++) {
      const sj = Math.min(gh - 1, Math.floor(j * gh / dh));
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < dw; i++) {
        const si = Math.min(gw - 1, Math.floor(i * gw / dw));
        const col = gloveSprite[sj * gw + si];
        if (col && ox + i >= 0 && ox + i < size) data[ty * size + ox + i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return boxingglove_hi;
},
function(){
const hurdle_hi = (() => {
  // ハードル　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 164;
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
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#181326"), outM = hex("#262245");
  const blueR = [hex("#101f4f"), hex("#163987"), hex("#195fc7"), hex("#1b8de8"), hex("#54ccff"), hex("#bdf2ff")];
  const steelR = [hex("#24223a"), hex("#3a3c5c"), hex("#58638c"), hex("#7e93bd"), hex("#adc2e3"), hex("#dcebfa"), hex("#fffefa")];
  const redR = [hex("#66122c"), hex("#a61a35"), hex("#e62e3d"), hex("#ff706e")];
  const whiteR = [hex("#6e7a9c"), hex("#a3b6d8"), hex("#d8eafc"), hex("#fffefa")];

  // Static weighted horizontal rear L-feet stretching back-right in perspective
  const legBuf = new Uint32Array(size * size);
  const legOcc = new Uint8Array(size * size);

  function drawFoot(fx, fy) {
    // Diagonal receding blue tube extending upper-right clearly behind upright base
    for (let k = 0; k <= 64; k++) {
      const s = k / 64;
      const px = fx + s * 28;
      const py = fy - s * 18;
      for (let r = -5; r <= 5; r++) {
        const tx = Math.round(px), ty = Math.round(py + r);
        legOcc[ty * size + tx] = 1;
        legBuf[ty * size + tx] = pick(blueR, clamp(0.68 - (r + 5) * 0.06, 0, 1), bayer[ty & 3][tx & 3] / 16);
      }
    }
    // Thick silver weighted base cap at front foot tip
    for (let j = -7; j <= 8; j++) {
      for (let i = -11; i <= 11; i++) {
        if ((Math.abs(i) === 11 && Math.abs(j) >= 6) || (Math.abs(j) === 8 && Math.abs(i) >= 9)) continue;
        const tx = fx + i, ty = fy + j;
        legOcc[ty * size + tx] = 1;
        legBuf[ty * size + tx] = pick(steelR, clamp(0.76 - (j + 7) * 0.04 - (i + 11) * 0.015, 0, 1), bayer[ty & 3][tx & 3] / 16);
      }
    }
  }
  drawFoot(34, 120);
  drawFoot(114, 120);

  const legSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (legOcc[i]) { legSprite[i] = legBuf[i]; continue; }
      if (legOcc[i - 1] || legOcc[i + 1] || legOcc[i - size] || legOcc[i + size]) legSprite[i] = outD;
    }
  }

  // Pre-render blue upright posts (vertical telescopic height tubes with silver spring pins)
  const uw = 104, uh = 70;
  const uBuf = new Uint32Array(uw * uh);
  const uOcc = new Uint8Array(uw * uh);
  for (const ux of [8, 96]) {
    for (let j = 2; j < uh - 2; j++) {
      for (let i = ux - 6; i <= ux + 6; i++) {
        const idx = j * uw + i;
        uOcc[idx] = 1;
        const nx = (i - ux) / 6;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        let v = 0.24 + 0.56 * cyl - nx * 0.20;
        if (j >= 14 && j <= 20) {
          // Silver spring-loaded height adjustment collar
          uBuf[idx] = pick(steelR, clamp(0.32 + 0.52 * cyl - nx * 0.16, 0, 1), bayer[j & 3][i & 3] / 16);
          continue;
        }
        // Subtle adjustment pin holes down tube
        if ((j === 32 || j === 44 || j === 56) && Math.abs(i - ux) <= 1) v = 0.08;
        uBuf[idx] = pick(blueR, clamp(v, 0, 1), bayer[j & 3][i & 3] / 16);
      }
    }
  }
  const uprightSprite = new Uint32Array(uw * uh);
  for (let j = 1; j < uh - 1; j++) {
    for (let i = 1; i < uw - 1; i++) {
      const idx = j * uw + i;
      if (uOcc[idx]) { uprightSprite[idx] = uBuf[idx]; continue; }
      if (uOcc[idx - 1] || uOcc[idx + 1] || uOcc[idx - uw] || uOcc[idx + uw]) uprightSprite[idx] = outD;
    }
  }

  // Pre-render crisp white-and-red diagonal/vertical striped crossbar plank (124x28)
  const cw = 124, ch = 28;
  const cBuf = new Uint32Array(cw * ch);
  for (let j = 0; j < ch; j++) {
    for (let i = 0; i < cw; i++) {
      if (i < 2 || i >= cw - 2 || j < 2 || j >= ch - 2) {
        cBuf[j * cw + i] = outD;
        continue;
      }
      const dither = bayer[j & 3][i & 3] / 16;
      const stripe = Math.floor((i - 2) / 15) & 1; // Alternating crisp red / white blocks
      const isWhite = stripe === 1;
      let v = 0.72 - ((j - 2) / (ch - 4)) * 0.28;
      if (j <= 5) v += 0.20;
      else if (j >= ch - 5) v -= 0.24;
      cBuf[j * cw + i] = pick(isWhite ? whiteR : redR, clamp(v, 0, 1), dither);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(legSprite);
    const t = frame % 42;
    const lean = pulse(t, 4, 14, 17, 29) - 0.24 * pulse(t, 29, 32, 33, 39);
    const dx = Math.round(7 * lean);
    const dy = Math.round(9 * lean);

    // Telescoping blue uprights slightly leaning back toward feet
    const drawH = Math.max(24, Math.round(uh * (1 - lean * 0.16)));
    const uy0 = 114 - drawH;
    for (let j = 0; j < drawH; j++) {
      const sj = Math.min(uh - 1, Math.floor(j * uh / drawH));
      const rowShift = Math.round(((drawH - j) / drawH) * dx);
      const ty = uy0 + j;
      for (let i = 0; i < uw; i++) {
        const col = uprightSprite[sj * uw + i];
        if (col) data[ty * size + 26 + i + rowShift] = col;
      }
    }

    // Striped red & white hurdle crossbar
    const cx0 = 16 + dx;
    const cy0 = 36 + dy;
    for (let j = 0; j < ch; j++) {
      const ty = cy0 + j;
      for (let i = 0; i < cw; i++) {
        data[ty * size + cx0 + i] = cBuf[j * cw + i];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hurdle_hi;
},
function(){
const baton_hi = (() => {
  // リレーバトン　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 164;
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
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#261522"), outM = hex("#592b1a");
  const goldR = [hex("#4d201c"), hex("#7c361a"), hex("#ad551b"), hex("#d98018"), hex("#f5aa22"), hex("#ffcf45"), hex("#ffea7e"), hex("#fff8c7"), hex("#fffefa")];

  // Diagonal hollow metallic gold aluminum relay baton (lower-left -> upper-right)
  const w = 148, h = 148;
  const buf = new Uint32Array(w * h);
  const occ = new Uint8Array(w * h);
  const cx = 74, cy = 74;
  const ux = 0.7071, uy = -0.7071; // axis toward upper-right open end
  const vx = 0.7071, vy = 0.7071;  // cross axis
  const rPipe = 18.5;

  for (let j = 6; j < h - 6; j++) {
    for (let i = 6; i < w - 6; i++) {
      const dx = i - cx, dy = j - cy;
      const s = dx * ux + dy * uy;
      const r = dx * vx + dy * vy;
      const idx = j * w + i;
      const dither = bayer[j & 3][i & 3] / 16;

      // Upper-right hollow rolled mouth ellipse (s centered at +54)
      const dOpen = Math.hypot((s - 54) / 10.5, r / rPipe);
      // Lower-left rounded end cap ellipse (s centered at -54)
      const dTail = Math.hypot((s + 54) / 10.5, r / rPipe);

      if (dOpen <= 1.0) {
        occ[idx] = 1;
        const innerD = Math.hypot((s - 54) / 7.2, r / (rPipe - 4.0));
        if (innerD <= 1.0) {
          // Dark hollow interior cavity with warm golden inner wall reflection on far side
          const wall = 0.08 + 0.24 * clamp((r / (rPipe - 4.0) + 0.4) * 0.65, 0, 1);
          buf[idx] = pick(goldR, wall, dither);
        } else {
          // Rolled metallic rim lip
          const lipV = 0.80 - (r / rPipe) * 0.34 - ((s - 54) / 10.5) * 0.14;
          buf[idx] = pick(goldR, clamp(lipV, 0, 1), dither);
        }
        continue;
      }

      if ((s >= -54 && s <= 54 && Math.abs(r) <= rPipe) || (s < -54 && dTail <= 1.0)) {
        occ[idx] = 1;
        const nr = r / rPipe;
        const cyl = Math.sqrt(Math.max(0, 1 - nr * nr));
        const spec = Math.exp(-Math.pow(nr + 0.36, 2) * 9.5);
        const bounce = nr > 0.62 ? (nr - 0.62) * 0.55 : 0;
        let v = 0.14 + 0.42 * cyl + 0.44 * spec + bounce;
        // Rolled lip collars near both ends
        if (Math.abs(s + 51) < 3.0 || Math.abs(s - 50) < 3.0) v += 0.12;
        if (s > 46 && s < 48) v -= 0.18;
        if (nr < -0.58 && nr > -0.78) v += 0.14;
        buf[idx] = pick(goldR, clamp(v, 0, 1), dither);
      }
    }
  }

  const sprite = new Uint32Array(w * h);
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i;
      if (occ[idx]) { sprite[idx] = buf[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        sprite[idx] = j > 78 ? outD : outM;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function shine(cx0, cy0, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? goldR[8] : goldR[6];
      plot(cx0 + i, cy0, c);
      plot(cx0, cy0 + i, c);
    }
    if (r >= 4) {
      plot(cx0 - 1, cy0 - 1, goldR[8]); plot(cx0 + 1, cy0 - 1, goldR[8]);
      plot(cx0 - 1, cy0 + 1, goldR[8]); plot(cx0 + 1, cy0 + 1, goldR[8]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const swing = pulse(t, 1, 12, 14, 28);
    const ang = 0.14 * swing;
    const shift = Math.round(5 * swing);
    const c = Math.cos(ang), s = Math.sin(ang);

    const dstX = 82 + shift, dstY = 82;
    for (let ty = 6; ty < size - 6; ty++) {
      const dy = ty - dstY;
      for (let tx = 6; tx < size - 6; tx++) {
        const dx = tx - dstX;
        const si = Math.round(c * dx + s * dy + cx);
        const sj = Math.round(-s * dx + c * dy + cy);
        if (si >= 0 && si < w && sj >= 0 && sj < h) {
          const col = sprite[sj * w + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }

    // Crisp gleam sliding along golden shaft
    if (t >= 4 && t <= 21) {
      const along = (t - 4) / 17;
      const lx = -38 + along * 72;
      const ly = 34 - along * 72;
      const gx = Math.round(dstX + lx * c - ly * s);
      const gy = Math.round(dstY + lx * s + ly * c);
      shine(gx, gy, Math.round(3.5 + 2.5 * Math.sin(along * Math.PI)));
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return baton_hi;
},
function(){
const hockeystick_hi = (() => {
  // アイスホッケーのスティック　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 164;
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
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#141328"), outM = hex("#262647");
  const darkR = [hex("#1c1a30"), hex("#2e2d4f"), hex("#485184"), hex("#778fbf"), hex("#b5c9e8")];
  const blueR = [hex("#101f52"), hex("#1540a1"), hex("#1476e0"), hex("#3fb7fc"), hex("#a6f2ff")];
  const tapeR = [hex("#6a7699"), hex("#96a9cc"), hex("#c7dcf2"), hex("#ecf6ff"), hex("#fffefa")];

  // Build composite hockey stick pointing from upper-left knob down to sweeping right-curved white-taped blade
  const w = 152, h = 152;
  const buf = new Uint32Array(w * h);
  const occ = new Uint8Array(w * h);

  // 1. Long slender diagonal carbon/blue shaft (from (20,16) down to heel (86,126))
  const steps = 280;
  for (let k = 0; k <= steps; k++) {
    const s = k / steps;
    const px = 22 + s * 62;
    const py = 18 + s * 106;
    const half = s < 0.04 ? 8.2 : 6.4;
    const ri = Math.ceil(half + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.hypot(dx, dy) > half) continue;
        const tx = Math.round(px + dx), ty = Math.round(py + dy);
        if (tx < 2 || tx >= w - 2 || ty < 2 || ty >= h - 2) continue;
        const idx = ty * w + tx;
        occ[idx] = 1;
        const n = (-dx * 0.85 + dy * 0.52) / half;
        const dither = bayer[ty & 3][tx & 3] / 16;
        if (s < 0.17) {
          // Black ribbed top grip tape wrap
          const wrap = Math.sin(s * 145) > 0.25 ? 0.18 : -0.14;
          buf[idx] = pick(darkR, clamp(0.45 + n * 0.28 + wrap, 0, 1), dither);
        } else if (s > 0.24 && s < 0.68) {
          // Signature royal-blue graphic shaft band with diagonal white racing accent stripes
          const stripe = Math.abs(s - 0.38) < 0.018 || Math.abs(s - 0.44) < 0.018;
          buf[idx] = stripe ? pick(tapeR, clamp(0.75 + n * 0.2, 0, 1), dither) : pick(blueR, clamp(0.55 + n * 0.32, 0, 1), dither);
        } else {
          // Dark composite lower shaft near blade heel
          buf[idx] = pick(darkR, clamp(0.42 + n * 0.28, 0, 1), dither);
        }
      }
    }
  }

  // 2. Curved sweeping right-pointing blade (heel (84,124) -> toe (138,108)) wrapped in cloth tape
  for (let k = 0; k <= 160; k++) {
    const s = k / 160;
    const bx = 79 + s * 58;
    const by = 123 - Math.pow(s, 1.35) * 18;
    const hh = 11.5 - Math.pow(s - 0.5, 2) * 5.0;
    const hi = Math.ceil(hh);
    for (let dy = -hi; dy <= hi; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dy) > hh && Math.hypot(dx, Math.abs(dy) - hh) > 2.5) continue;
        // Rounded toe tip at s > 0.90
        if (s > 0.92 && Math.hypot((s - 0.92) * 32, dy / (hh * 0.85)) > 1.2) continue;
        const tx = Math.round(bx + dx), ty = Math.round(by + dy);
        if (tx < 2 || tx >= w - 2 || ty < 2 || ty >= h - 2) continue;
        const idx = ty * w + tx;
        occ[idx] = 1;
        const dither = bayer[ty & 3][tx & 3] / 16;
        const ny = dy / hh;
        if (s > 0.16 && s < 0.88) {
          // Crisp overlapping diagonal white athletic cloth tape wraps
          const wrapPhase = ((bx - dy * 0.48) % 9 + 9) % 9 / 9;
          const crease = wrapPhase < 0.16 ? -0.22 : (wrapPhase < 0.30 ? 0.14 : 0);
          buf[idx] = pick(tapeR, clamp(0.68 - ny * 0.24 + crease, 0, 1), dither);
        } else {
          // Exposed dark carbon heel & rounded blade toe
          buf[idx] = pick(darkR, clamp(0.45 - ny * 0.28, 0, 1), dither);
        }
      }
    }
  }

  const sprite = new Uint32Array(w * h);
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i;
      if (occ[idx]) { sprite[idx] = buf[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        sprite[idx] = j > 90 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const back = pulse(t, 3, 10, 12, 16);
    const strike = pulse(t, 12, 16, 18, 34);
    const ang = 0.17 * back - 0.12 * strike;
    const shiftX = -Math.round(5 * back);

    const pivX = 28, pivY = 26;
    const dstX = 36 + shiftX, dstY = 28;
    const c = Math.cos(ang), s = Math.sin(ang);

    for (let ty = 6; ty < size - 6; ty++) {
      const dy = ty - dstY;
      for (let tx = 6; tx < size - 6; tx++) {
        const dx = tx - dstX;
        const si = Math.round(c * dx + s * dy + pivX);
        const sj = Math.round(-s * dx + c * dy + pivY);
        if (si >= 0 && si < w && sj >= 0 && sj < h) {
          const col = sprite[sj * w + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hockeystick_hi;
},
function(){
const hockeypuck_hi = (() => {
  // アイスホッケーのパック　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 164;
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
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#131124"), outM = hex("#222038");
  const puckR = [hex("#181529"), hex("#25233d"), hex("#373757"), hex("#4f5478"), hex("#6e7a9e"), hex("#9cb2d6"), hex("#d8e9fc")];

  // Pre-build matte vulcanized black rubber hockey puck mask (fast animated knurling + orbiting rim glint)
  const w = 136, h = 104;
  const rx = 58, ry = 31;
  const thick = 27;
  const pCx = 68, topCy = 38;

  const occ = new Uint8Array(w * h);
  const face = new Uint8Array(w * h); // 1=top, 2=side
  const topBuf = new Uint32Array(w * h);

  for (let j = 2; j < h - 2; j++) {
    for (let i = 2; i < w - 2; i++) {
      const dx = i - pCx;
      const nx = dx / rx;
      const dTop = Math.hypot(nx, (j - topCy) / ry);
      const dBot = Math.hypot(nx, (j - (topCy + thick)) / ry);
      const idx = j * w + i;
      const dither = bayer[j & 3][i & 3] / 16;

      if (dTop <= 1.0) {
        occ[idx] = 1;
        face[idx] = 1;
        const ny = (j - topCy) / ry;
        const grain = (hash2(i, j) - 0.5) * 0.05;
        // Subtle machined concentric rubber rings on flat top face
        const ring = Math.abs(dTop - 0.72) < 0.04 ? -0.14 : (Math.abs(dTop - 0.46) < 0.03 ? -0.09 : Math.sin(dTop * 28) * 0.03);
        let v = 0.36 - nx * 0.14 - ny * 0.18 + ring + grain;
        if (dTop > 0.89) v += ny < 0 ? 0.24 : -0.14;
        // Matte soft highlight crescent upper-left
        if (Math.hypot((nx + 0.35) * 1.3, (ny + 0.38) * 1.8) < 0.48) v += 0.18;
        topBuf[idx] = pick(puckR, clamp(v, 0, 1), dither);
      } else if ((j >= topCy && j <= topCy + thick && Math.abs(nx) <= 1.0) || (j > topCy + thick && dBot <= 1.0)) {
        occ[idx] = 1;
        face[idx] = 2;
      }
    }
  }

  const outMask = new Uint8Array(w * h);
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i;
      if (occ[idx]) continue;
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        outMask[idx] = j > 60 ? 2 : 1;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const glide = pulse(t, 1, 17, 22, 39);
    const shift = Math.round(glide * 10) - 5;
    const scroll = Math.round(glide * 44);
    const glintAng = 1.25 * Math.PI * glide;
    const gx = Math.round(pCx + Math.cos(glintAng) * 48);
    const gy = Math.round(topCy + Math.sin(glintAng) * 24);

    const ox = 14 + shift, oy = 32;
    for (let j = 0; j < h; j++) {
      const ty = oy + j;
      for (let i = 0; i < w; i++) {
        const idx = j * w + i;
        const tx = ox + i;
        if (outMask[idx]) {
          data[ty * size + tx] = outMask[idx] === 2 ? outD : outM;
          continue;
        }
        if (!occ[idx]) continue;
        if (face[idx] === 1) {
          let col = topBuf[idx];
          // Orbiting subtle edge sheen glint
          const gd = Math.hypot((i - gx) / 6, (j - gy) / 3.5);
          if (gd < 1.0 && Math.hypot((i - pCx) / rx, (j - topCy) / ry) > 0.72) {
            col = gd < 0.55 ? puckR[6] : puckR[5];
          }
          data[ty * size + tx] = col;
        } else {
          // Scrolling diamond-knurled vertical rubber rim side band
          const dx = i - pCx;
          const nx = dx / rx;
          const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
          const botCurve = Math.round(topCy + cyl * ry);
          const localJ = j - botCurve;
          const colCoord = ((i - pCx + 120 - scroll) % 8);
          const rowCoord = ((localJ + 40) % 8);
          const diamond = (colCoord + rowCoord) % 8 === 0 || (colCoord - rowCoord + 8) % 8 === 0;
          const isBand = localJ >= 3 && localJ <= thick - 4;
          const spec = Math.exp(-Math.pow(nx + 0.34, 2) * 10) * 0.26;
          let v = 0.14 + 0.26 * cyl + spec + (isBand ? (diamond ? 0.22 : -0.10) : 0);
          if (localJ < 2) v += 0.12;
          if (localJ > thick - 3) v -= 0.14;
          data[ty * size + tx] = pick(puckR, clamp(v, 0, 1), bayer[ty & 3][tx & 3] / 16);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hockeypuck_hi;
},
function(){
const curlingstone_hi = (() => {
  // カーリングストーン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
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
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#1b1324"), outM = hex("#352c44");
  const graniteR = [hex("#292538"), hex("#3e3a52"), hex("#5a546a"), hex("#78748d"), hex("#9a98b2"), hex("#bebdce"), hex("#e2e7f5"), hex("#fffefa")];
  const redR = [hex("#520e26"), hex("#7c1535"), hex("#b01835"), hex("#de253c"), hex("#f6424a"), hex("#ff807c"), hex("#ffc4ba"), hex("#fff2f0")];

  // Pre-build plump Scottish granite curling stone body + glossy crimson cap ring
  const w = 136, h = 100;
  const buf = new Uint32Array(w * h);
  const occ = new Uint8Array(w * h);
  const scx = 68, scy = 54;

  for (let j = 4; j < h - 4; j++) {
    for (let i = 4; i < w - 4; i++) {
      const dx = (i - scx) / 60;
      const dy = (j - scy) / 38;
      // Squashed oblate stone dome shape
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      // Flatten very top for red plate seat & gently flatten very bottom contact face
      if (dy < -0.78 || dy > 0.88) continue;
      const idx = j * w + i;
      occ[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;

      // Top red glossy circular collar disc cap
      const dCap = Math.hypot(dx / 0.72, (dy + 0.40) / 0.36);
      if (dCap <= 1.0) {
        const cx0 = dx / 0.72, cy0 = (dy + 0.40) / 0.36;
        const spec = Math.exp(-((cx0 + 0.34) ** 2 + (cy0 + 0.36) ** 2) * 7.5);
        let rv = 0.28 + 0.48 * Math.sqrt(Math.max(0, 1 - dCap * dCap * 0.5)) + 0.32 * spec;
        if (dCap > 0.86) rv -= 0.16;
        buf[idx] = pick(redR, clamp(rv, 0, 1), dither);
        continue;
      }

      // Speckled Scottish gray granite body with lighter polished center striking band
      const speck = (hash2(i * 2, j * 2) - 0.5) * 0.22 + (hash2(i, j) > 0.86 ? 0.18 : 0) - (hash2(i + 17, j + 9) > 0.88 ? 0.20 : 0);
      const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
      // Striking band wraps equator horizontally following sphere curve
      const bandCoord = dy - z * 0.28 + 0.12;
      const inBand = bandCoord > 0.04 && bandCoord < 0.34;
      let gv = (inBand ? 0.48 : 0.28) + 0.40 * z - dx * 0.16 - dy * 0.14 + (inBand ? speck * 0.35 : speck);
      if (Math.abs(bandCoord - 0.04) < 0.035 || Math.abs(bandCoord - 0.34) < 0.035) gv -= 0.18;
      if (dy > 0.65) gv -= 0.18;
      buf[idx] = pick(graniteR, clamp(gv, 0, 1), dither);
    }
  }
  const stoneSprite = new Uint32Array(w * h);
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i;
      if (occ[idx]) { stoneSprite[idx] = buf[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        stoneSprite[idx] = j > 56 ? outD : outM;
      }
    }
  }

  // Pre-build curved glossy red curling handle pointing right (76x54)
  const hw = 76, hh = 54;
  const hBuf = new Uint32Array(hw * hh);
  const hOcc = new Uint8Array(hw * hh);
  for (let j = 2; j < hh - 2; j++) {
    for (let i = 2; i < hw - 2; i++) {
      const idx = j * hw + i;
      const dither = bayer[j & 3][i & 3] / 16;
      // Round mounting base collar on left
      const inBase = Math.hypot((i - 18) / 14, (j - 42) / 9) <= 1.0;
      // Vertical swept post rising up
      const inStem = i >= 12 && i <= 26 && j >= 12 && j <= 43;
      // Curved horizontal ergonomic grip sweeping right
      const inGrip = j >= 6 && j <= 20 && i >= 14 && i <= 69 &&
        !(i > 60 && Math.hypot(i - 60, j - 13) > 9.5) &&
        !(i < 22 && Math.hypot(i - 22, j - 13) > 8.5);
      if (inGrip) {
        hOcc[idx] = 1;
        const v = 0.72 - ((j - 6) / 14) * 0.42 - ((i - 14) / 55) * 0.14;
        hBuf[idx] = pick(redR, clamp(v + (j < 10 ? 0.22 : 0), 0, 1), dither);
      } else if (inStem) {
        hOcc[idx] = 1;
        const nx = (i - 19) / 7;
        hBuf[idx] = pick(redR, clamp(0.45 + 0.35 * Math.sqrt(Math.max(0, 1 - nx * nx)) - nx * 0.20, 0, 1), dither);
      } else if (inBase) {
        hOcc[idx] = 1;
        hBuf[idx] = pick(redR, clamp(0.56 - (i - 18) * 0.02 - (j - 42) * 0.03, 0, 1), dither);
      }
    }
  }
  const handleSprite = new Uint32Array(hw * hh);
  for (let j = 1; j < hh - 1; j++) {
    for (let i = 1; i < hw - 1; i++) {
      const idx = j * hw + i;
      if (hOcc[idx]) { handleSprite[idx] = hBuf[idx]; continue; }
      if (hOcc[idx - 1] || hOcc[idx + 1] || hOcc[idx - hw] || hOcc[idx + hw]) handleSprite[idx] = outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const slide = pulse(t, 2, 18, 22, 44);
    const shiftX = Math.round(glideVal(slide));
    function glideVal(s) { return s * 10 - 5; }

    // 1. Granite stone body
    const ox = 14 + shiftX, oy = 46;
    for (let j = 0; j < h; j++) {
      const ty = oy + j;
      for (let i = 0; i < w; i++) {
        const col = stoneSprite[j * w + i];
        if (col) data[ty * size + ox + i] = col;
      }
    }

    // Moving bright ice-reflection glint sweeping across granite striking band
    const gu = Math.round(-42 + 78 * slide);
    const gx = 82 + shiftX + gu;
    const gy = Math.round(108 - (gu * gu) / 140);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 5, dy / 3) <= 1.0) {
          const tx = gx + dx, ty = gy + dy;
          if (data[ty * size + tx]) data[ty * size + tx] = Math.hypot(dx, dy) < 2.2 ? graniteR[7] : graniteR[6];
        }
      }
    }

    // 2. Curved red handle rotating/foreshortening subtly around center post
    const hSx = 1.0 - 0.36 * slide;
    const dw = Math.round(hw * hSx);
    const hx = 64 + shiftX + Math.round(9 * slide);
    const hy = 24 + Math.round(3.5 * slide);
    for (let j = 0; j < hh; j++) {
      const ty = hy + j;
      for (let i = 0; i < dw; i++) {
        const si = Math.min(hw - 1, Math.floor(i * hw / dw));
        const col = handleSprite[j * hw + si];
        if (col) data[ty * size + hx + i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return curlingstone_hi;
},
function(){
const yogamat_hi = (() => {
  // ヨガマット　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 164;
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
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#1f1224"), outM = hex("#381a45");
  const purpR = [hex("#381747"), hex("#502260"), hex("#6f2d96"), hex("#9446c7"), hex("#ba69ed"), hex("#dc99ff"), hex("#f2d4ff"), hex("#fffefa")];

  // Pre-build flat unrolled purple yoga mat flap (angled isometric sheet extending left)
  const sw = 104, sh = 58;
  const sBuf = new Uint32Array(sw * sh);
  const sOcc = new Uint8Array(sw * sh);

  for (let j = 2; j < sh - 2; j++) {
    for (let i = 2; i < sw - 2; i++) {
      // Parallelogram angled from back-right to front-left
      const skew = (sh - 12 - j) * 0.85;
      const lx = i - skew;
      const idx = j * sw + i;
      const dither = bayer[j & 3][i & 3] / 16;

      // Top mat face (thick foam mat top plane)
      if (j >= 4 && j <= 38 && lx >= 4 && lx <= 74) {
        sOcc[idx] = 1;
        // Crisp horizontal non-slip ribbed texture across mat width
        const rib = (Math.floor(j * 0.65) & 1) ? 0.06 : -0.05;
        let v = 0.68 - (j / 38) * 0.14 - (i / sw) * 0.10 + rib;
        if (j <= 6 || lx <= 6) v += 0.18;
        sBuf[idx] = pick(purpR, clamp(v, 0, 1), dither);
      } else if (j > 38 && j <= 51 && lx >= 4 && lx <= 74) {
        // Thick darker purple foam mat front edge wall
        sOcc[idx] = 1;
        const v = 0.24 - ((j - 38) / 13) * 0.12;
        sBuf[idx] = pick(purpR, clamp(v, 0, 1), dither);
      }
    }
  }
  const sheetSprite = new Uint32Array(sw * sh);
  for (let j = 1; j < sh - 1; j++) {
    for (let i = 1; i < sw - 1; i++) {
      const idx = j * sw + i;
      if (sOcc[idx]) { sheetSprite[idx] = sBuf[idx]; continue; }
      if (sOcc[idx - 1] || sOcc[idx + 1] || sOcc[idx - sw] || sOcc[idx + sw]) {
        sheetSprite[idx] = j > 38 ? outD : outM;
      }
    }
  }

  // Pre-build plump spiral coiled yoga mat roll on the right (90x88)
  const rw = 90, rh = 88;
  const rBuf = new Uint32Array(rw * rh);
  const rOcc = new Uint8Array(rw * rh);
  const rcx = 42, rcy = 48;

  for (let j = 2; j < rh - 2; j++) {
    for (let i = 2; i < rw - 2; i++) {
      const dx = i - rcx, dy = j - rcy;
      const dFront = Math.hypot(dx / 30, dy / 34);
      const dBack = Math.hypot((dx - 16) / 28, (dy + 14) / 32);
      const idx = j * rw + i;
      const dither = bayer[j & 3][i & 3] / 16;

      if (dFront <= 1.0) {
        // Spiral cross-section face on front-left end of cylinder
        rOcc[idx] = 1;
        const ang = Math.atan2(dy, dx);
        const rad = Math.hypot(dx / 30, dy / 34);
        const spiral = (rad * 3.1 - (ang + Math.PI) / (Math.PI * 2));
        const frac = spiral - Math.floor(spiral);
        const seam = Math.min(frac, 1 - frac);
        if (rad < 0.19) {
          rBuf[idx] = purpR[0]; // Hollow dark center roll tube
        } else if (seam < 0.14) {
          rBuf[idx] = outD; // Crisp dark spiral seam line
        } else {
          const bump = Math.sin(frac * Math.PI);
          rBuf[idx] = pick(purpR, clamp(0.42 + 0.36 * bump - (dy / 34) * 0.16, 0, 1), dither);
        }
      } else if (dBack <= 1.0 && (dx + dy > -18)) {
        // Curved outer cylindrical body receding upper-right
        rOcc[idx] = 1;
        // Project onto cylinder normal roughly perpendicular to diagonal (16, -14)
        const n = clamp((dx * 0.66 + dy * 0.75) / 36, -1, 1);
        const cyl = Math.sqrt(Math.max(0, 1 - n * n));
        const rib = (Math.floor((dx - dy) * 0.35) & 1) ? 0.04 : -0.04;
        let v = 0.18 + 0.48 * cyl - n * 0.22 + rib;
        if (n < -0.58) v += 0.18;
        rBuf[idx] = pick(purpR, clamp(v, 0, 1), dither);
      }
    }
  }
  const rollSprite = new Uint32Array(rw * rh);
  for (let j = 1; j < rh - 1; j++) {
    for (let i = 1; i < rw - 1; i++) {
      const idx = j * rw + i;
      if (rOcc[idx]) { rollSprite[idx] = rBuf[idx]; continue; }
      if (rOcc[idx - 1] || rOcc[idx + 1] || rOcc[idx - rw] || rOcc[idx + rw]) {
        rollSprite[idx] = j > 58 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const open = pulse(t, 2, 16, 21, 40);

    // 1. Flat unrolling purple mat sheet expanding smoothly leftward
    const sSx = 0.80 + 0.14 * open;
    const dwS = Math.round(sw * sSx);
    const sRight = 98;
    const sx0 = sRight - dwS + 14;
    const sy0 = 76;
    for (let j = 0; j < sh; j++) {
      const ty = sy0 + j;
      for (let i = 0; i < dwS; i++) {
        const si = Math.min(sw - 1, Math.floor(i * sw / dwS));
        const col = sheetSprite[j * sw + si];
        if (col && sx0 + i >= 0 && sx0 + i < size) data[ty * size + sx0 + i] = col;
      }
    }

    // 2. Plump coiled spiral roll subtly shrinking as mat unrolls rightward
    const rScale = 0.94 - 0.12 * open;
    const dwR = Math.round(rw * rScale), dhR = Math.round(rh * rScale);
    const rx0 = 56 + Math.round(8 * open) + (rw - dwR);
    const ry0 = 40 + (rh - dhR);
    for (let j = 0; j < dhR; j++) {
      const sj = Math.min(rh - 1, Math.floor(j * rh / dhR));
      const ty = ry0 + j;
      for (let i = 0; i < dwR; i++) {
        const si = Math.min(rw - 1, Math.floor(i * rw / dwR));
        const col = rollSprite[sj * rw + si];
        if (col && rx0 + i >= 0 && rx0 + i < size) data[ty * size + rx0 + i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yogamat_hi;
},
function(){
const pommelhorse_hi = (() => {
  // あん馬　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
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
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#221220"), outM = hex("#45212a");
  const leatherR = [hex("#3a161b"), hex("#541f25"), hex("#7e3823"), hex("#a44f27"), hex("#c76f2f"), hex("#e69345"), hex("#ffbe6e"), hex("#ffe6b0")];
  const blueR = [hex("#101f4f"), hex("#163885"), hex("#185ec7"), hex("#1b8ee8"), hex("#55cdff"), hex("#c2f2ff")];
  const steelR = [hex("#29263d"), hex("#474d70"), hex("#7284ab"), hex("#abc2e3"), hex("#dcebfa"), hex("#fffefa")];

  // Static sturdy royal-blue steel pedestal legs & silver floor pads
  const legBuf = new Uint32Array(size * size);
  const legOcc = new Uint8Array(size * size);
  for (const lx of [46, 118]) {
    // Vertical blue support column
    for (let y = 78; y <= 122; y++) {
      for (let x = lx - 8; x <= lx + 8; x++) {
        const idx = y * size + x;
        legOcc[idx] = 1;
        const nx = (x - lx) / 8;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        legBuf[idx] = pick(blueR, clamp(0.22 + 0.56 * cyl - nx * 0.22, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }
    // Wide beveled silver rubberized floor foot pad
    for (let y = 118; y <= 136; y++) {
      const spread = (y - 118) * 0.35;
      const hw = 16 + spread;
      for (let x = Math.round(lx - hw); x <= Math.round(lx + hw); x++) {
        if (y === 136 && Math.abs(x - lx) > hw - 3) continue;
        const idx = y * size + x;
        legOcc[idx] = 1;
        const nx = (x - lx) / hw;
        const v = y < 124 ? 0.80 - nx * 0.18 : y < 131 ? 0.52 - nx * 0.20 : 0.28 - nx * 0.14;
        legBuf[idx] = pick(steelR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }
  }
  const legSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (legOcc[i]) { legSprite[i] = legBuf[i]; continue; }
      if (legOcc[i - 1] || legOcc[i + 1] || legOcc[i - size] || legOcc[i + size]) legSprite[i] = outD;
    }
  }

  // Pre-render plump stitched brown leather pommel horse body (136x52)
  const hw = 136, hh = 52;
  const hBuf = new Uint32Array(hw * hh);
  const hOcc = new Uint8Array(hw * hh);
  for (let j = 2; j < hh - 2; j++) {
    for (let i = 2; i < hw - 2; i++) {
      // Capsule rounded horizontal cylinder
      const cx0 = clamp(i, 26, hw - 26);
      const d = Math.hypot((i - cx0) / 22, (j - 26) / 21);
      if (d > 1.0) continue;
      const idx = j * hw + i;
      hOcc[idx] = 1;
      const ny = (j - 26) / 21;
      const nx = (i - cx0) / 22;
      const cyl = Math.sqrt(Math.max(0, 1 - ny * ny - nx * nx * 0.5));
      const grain = (hash2(i, j) - 0.5) * 0.05;
      let v = 0.18 + 0.50 * cyl - ny * 0.24 - nx * 0.08 + grain;
      // Warm soft saddle sheen along upper leather crest
      if (ny < -0.25 && ny > -0.70 && Math.abs(i - hw / 2) < 42) v += 0.18;
      // Crisp stitched leather wrap seam rings around shoulder ends
      if (Math.abs(i - 26) < 1.3 || Math.abs(i - (hw - 26)) < 1.3) v -= 0.22;
      hBuf[idx] = pick(leatherR, clamp(v, 0, 1), bayer[j & 3][i & 3] / 16);
    }
  }
  const horseSprite = new Uint32Array(hw * hh);
  for (let j = 1; j < hh - 1; j++) {
    for (let i = 1; i < hw - 1; i++) {
      const idx = j * hw + i;
      if (hOcc[idx]) { horseSprite[idx] = hBuf[idx]; continue; }
      if (hOcc[idx - 1] || hOcc[idx + 1] || hOcc[idx - hw] || hOcc[idx + hw]) {
        horseSprite[idx] = j > 32 ? outD : outM;
      }
    }
  }

  // Pre-render single glossy white curved pommel handle arch with steel base clamps (46x42)
  const pw = 46, ph = 42;
  const pBuf = new Uint32Array(pw * ph);
  const pOcc = new Uint8Array(pw * ph);
  for (let j = 2; j < ph - 2; j++) {
    for (let i = 2; i < pw - 2; i++) {
      const dx = i - 23;
      const idx = j * pw + i;
      const dither = bayer[j & 3][i & 3] / 16;
      // Steel mounting sockets at bottom feet
      const inFoot = j >= 30 && j <= 38 && (Math.abs(dx + 13) <= 5.5 || Math.abs(dx - 13) <= 5.5);
      // Curved arched tubular white handle
      const archD = Math.hypot(dx / 13.5, (j - 29) / 21);
      const inArch = j <= 32 && archD >= 0.62 && archD <= 1.24;
      if (inFoot) {
        pOcc[idx] = 1;
        pBuf[idx] = pick(steelR, clamp(0.68 - ((j - 30) / 8) * 0.34, 0, 1), dither);
      } else if (inArch) {
        pOcc[idx] = 1;
        const tube = Math.sin(((archD - 0.62) / 0.62) * Math.PI);
        pBuf[idx] = pick(steelR, clamp(0.45 + 0.54 * tube - (dx / 15) * 0.14, 0, 1), dither);
      }
    }
  }
  const pommelSprite = new Uint32Array(pw * ph);
  for (let j = 1; j < ph - 1; j++) {
    for (let i = 1; i < pw - 1; i++) {
      const idx = j * pw + i;
      if (pOcc[idx]) { pommelSprite[idx] = pBuf[idx]; continue; }
      if (pOcc[idx - 1] || pOcc[idx + 1] || pOcc[idx - pw] || pOcc[idx + pw]) pommelSprite[idx] = outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(legSprite);
    const t = frame % 48;
    const leftDip = Math.round(6.5 * pulse(t, 3, 13, 16, 25));
    const rightDip = Math.round(6.5 * pulse(t, 25, 34, 37, 46));

    // Gently rocking/flexing leather pommel horse body
    const ang = 0.015 * (rightDip - leftDip);
    const c = Math.cos(ang), s = Math.sin(ang);
    const dstY = 82 + Math.round((leftDip + rightDip) * 0.25);
    for (let ty = 46; ty < 118; ty++) {
      const dy = ty - dstY;
      for (let tx = 8; tx < 156; tx++) {
        const dx = tx - 82;
        const si = Math.round(c * dx + s * dy + hw / 2);
        const sj = Math.round(-s * dx + c * dy + hh / 2);
        if (si >= 0 && si < hw && sj >= 0 && sj < hh) {
          const col = horseSprite[sj * hw + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }

    // Two alternating dipping curved white pommel handles
    for (const [px, py] of [[38, 28 + leftDip], [80, 28 + rightDip]]) {
      for (let j = 0; j < ph; j++) {
        const ty = py + j;
        for (let i = 0; i < pw; i++) {
          const col = pommelSprite[j * pw + i];
          if (col) data[ty * size + px + i] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pommelhorse_hi;
}
]);
