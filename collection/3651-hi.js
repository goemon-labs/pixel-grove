window.pixelBatch("3651-hi",[
function(){
const hooparcade_hi = (() => {
  // バスケシュート筐体 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rRed = ramp(["#3a0b1a", "#5f1125", "#8a1a2d", "#b52333", "#dc343f", "#f05656", "#ff847c", "#ffb8b0"]);
  const rNavy = ramp(["#111528", "#1a213d", "#263156", "#354472", "#475a91", "#5e75b2", "#7e95ce", "#a8bce6"]);
  const rBoard = ramp(["#7e89a6", "#9ca8c2", "#bcc6da", "#d8dfee", "#edf1f9", "#ffffff"]);
  const rSteel = ramp(["#2c334a", "#444e6c", "#626f92", "#8492b5", "#adb9d6", "#dce4f4"]);
  const rOrg = ramp(["#5a1d0b", "#8a3210", "#b84b14", "#df6a1a", "#f48c28", "#ffae44", "#ffcf72", "#fff0be"]);
  const rGold = ramp(["#7a4c0f", "#bd7e19", "#f0b42c", "#ffdf68", "#fff6c4"]);
  const rNet = ramp(["#8e98b4", "#b4bed6", "#d8e0ef", "#f4f7fc", "#ffffff"]);
  const outD = hex("#1b1024"), outM = hex("#321830"), outL = hex("#612638");
  const shadow = hex("#101424");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);

  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function lineD(x0, y0, x1, y1, c, w = 0) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      for (let oy = -w; oy <= w; oy++) {
        for (let ox = -w; ox <= w; ox++) {
          if (ox * ox + oy * oy <= w * w + 0.3) setD(x0 + ox, y0 + oy, c);
        }
      }
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function lineB(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      setB(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  // Cabinet silhouette (arched top marquee, angled lower chute cabinet, red side trim)
  for (let y = 14; y <= 148; y++) {
    let xL = 36, xR = 128;
    if (y < 32) {
      const u = (32 - y) / 18;
      const inset = Math.round((1 - Math.sqrt(Math.max(0, 1 - u * u))) * 16);
      xL = 36 + inset;
      xR = 128 - inset;
    } else if (y >= 94) {
      const spread = Math.min(11, Math.round((y - 94) * 0.22));
      xL = 36 - spread;
      xR = 128 + spread;
    }
    for (let x = xL; x <= xR; x++) {
      const micro = (hash2(x, y) - 0.5) * 0.04;
      const isLeftTrim = x < xL + 9;
      const isRightTrim = x > xR - 9;
      let c;
      if (y < 29) {
        // Glossy curved red marquee header
        const ny = (y - 14) / 15;
        const nx = (x - 82) / 46;
        let v = 0.72 - ny * 0.32 - nx * 0.12 + micro;
        if (y <= 16) v += 0.16;
        if (y >= 26) v -= 0.22;
        c = rRed[dIdx(v, rRed.length, x, y)];
      } else if (isLeftTrim || isRightTrim) {
        const edge = isLeftTrim ? (x - xL) / 9 : (xR - x) / 9;
        let v = isLeftTrim ? (0.72 - edge * 0.28) : (0.38 - (1 - edge) * 0.18);
        if (y > 94) v -= (y - 94) / 54 * 0.16;
        if (isLeftTrim && x === xL + 1) v = 0.88;
        if (isRightTrim && x === xR - 1) v = 0.18;
        c = rRed[dIdx(v + micro, rRed.length, x, y)];
      } else if (y < 95) {
        // Deep shadowed interior cage bay
        const ny = (y - 29) / 66;
        const distWall = Math.min(x - (xL + 9), (xR - 9) - x) / 24;
        let v = 0.10 + ny * 0.12 + Math.min(1, distWall) * 0.10 + micro;
        if (y < 36) v -= 0.06;
        c = rNavy[dIdx(v, rNavy.length, x, y)];
      } else if (y < 113) {
        // Dark interior chute alcove directly below ramp lip
        const ny = (y - 95) / 18;
        let v = 0.08 + ny * 0.14 + micro;
        c = rNavy[dIdx(v, rNavy.length, x, y)];
      } else {
        // Front navy steel cabinet apron with subtle brushed finish
        const ny = (y - 113) / 35;
        let v = 0.42 - ny * 0.24 + micro;
        if (y <= 115) v = 0.68;
        if (y >= 145) v = 0.14;
        if (x === xL + 9 || x === xR - 9) v = 0.08;
        c = rNavy[dIdx(v, rNavy.length, x, y)];
      }
      setB(x, y, c);
    }
  }

  // Front return panel red racing stripes & coin/vent slots
  for (let y = 128; y <= 133; y++) {
    for (let x = 44; x <= 120; x++) {
      const v = 0.60 - (y - 128) * 0.07 - (x - 82) / 120 * 0.15;
      setB(x, y, rRed[dIdx(v, rRed.length, x, y)]);
    }
  }
  for (let y = 138; y <= 143; y++) {
    for (let x = 44; x <= 120; x++) {
      const v = 0.56 - (y - 138) * 0.07 - (x - 82) / 120 * 0.15;
      setB(x, y, rRed[dIdx(v, rRed.length, x, y)]);
    }
  }
  // Brushed dark louver slats inside upper front panel
  for (let y = 117; y <= 124; y += 3) {
    for (let x = 50; x <= 114; x++) {
      setB(x, y, rNavy[0]);
      setB(x, y + 1, rNavy[4]);
    }
  }

  // Marquee inner recessed dark bezel
  for (let y = 18; y <= 26; y++) {
    for (let x = 49; x <= 115; x++) {
      setB(x, y, y === 18 || y === 26 ? rRed[1] : rNavy[1]);
    }
  }

  // Side wire cage mesh perspective lines inside cabinet walls
  for (let y = 33; y <= 92; y += 8) {
    lineB(45, y, 56, y + 6, rSteel[3]);
    lineB(45, y + 1, 56, y + 7, rSteel[1]);
    lineB(119, y, 108, y + 6, rSteel[2]);
    lineB(119, y + 1, 108, y + 7, rSteel[0]);
  }
  for (let x = 48; x <= 55; x += 3) {
    lineB(x, 32, x + 2, 95, rSteel[2]);
    lineB(S - x, 32, S - x - 2, 95, rSteel[1]);
  }

  // Crisp glossy white backboard with beveled red border frame
  for (let y = 32; y <= 70; y++) {
    for (let x = 51; x <= 113; x++) {
      const dx = Math.max(0, 55 - x, x - 109);
      const dy = Math.max(0, 36 - y, y - 66);
      if (Math.hypot(dx, dy) > 4.2) continue;
      if (x <= 55 || x >= 109 || y <= 36 || y >= 66) {
        const isEdge = x === 51 || x === 113 || y === 32 || y === 70;
        const v = isEdge ? 0.16 : 0.62 - (y - 32) / 38 * 0.24 - (x - 82) / 62 * 0.14;
        setB(x, y, rRed[dIdx(v, rRed.length, x, y)]);
      } else {
        const nx = (x - 82) / 28, ny = (y - 51) / 16;
        let v = 0.80 - ny * 0.22 - nx * 0.10;
        // Subtle glossy diagonal sheen across acrylic backboard
        if (Math.abs((x - 56) + (y - 37) * 1.4 - 16) < 4) v += 0.18;
        if (x === 56 || y === 37) v = 0.26;
        if (y >= 64) v -= 0.16;
        setB(x, y, rBoard[dIdx(v, rBoard.length, x, y, 0.28)]);
      }
    }
  }
  // Inner red target shooter's square (hollow)
  for (let y = 46; y <= 61; y++) {
    for (let x = 71; x <= 93; x++) {
      const border = x < 74 || x > 90 || y < 49 || y > 58;
      if (border) {
        const v = y < 49 ? 0.68 : y > 58 ? 0.36 : 0.52;
        setB(x, y, rRed[dIdx(v, rRed.length, x, y)]);
      } else {
        setB(x, y, rBoard[y === 49 ? 2 : 4]);
      }
    }
  }

  // Return chute curved lip & silver front rail posts
  for (let y = 94; y <= 101; y++) {
    for (let x = 35; x <= 129; x++) {
      const ny = (y - 94) / 7;
      let v = y === 94 ? 0.92 : y === 95 ? 0.72 : (0.48 - ny * 0.28);
      if (x < 40 || x > 124) v -= 0.10;
      setB(x, y, rSteel[dIdx(v, rSteel.length, x, y)]);
    }
  }
  // Return chute side red bolsters & dark ramp bed
  for (let y = 102; y <= 113; y++) {
    for (let x = 44; x <= 120; x++) {
      if (x < 49 || x > 115) {
        setB(x, y, rRed[dIdx(x < 49 ? 0.62 : 0.32, rRed.length, x, y)]);
      } else {
        const ny = (y - 102) / 11;
        setB(x, y, rNavy[dIdx(0.08 + ny * 0.12, rNavy.length, x, y)]);
      }
    }
  }
  // Front wire corner rails
  for (let y = 89; y <= 108; y++) {
    setB(34, y, rSteel[4]); setB(35, y, rSteel[2]);
    setB(129, y, rSteel[3]); setB(130, y, rSteel[1]);
  }
  // Soft chrome floor bevel bar at bottom
  for (let y = 148; y <= 150; y++) {
    for (let x = 26; x <= 138; x++) {
      setB(x, y, y === 148 ? rSteel[4] : rNavy[0]);
    }
  }

  // Selective colored outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = (y > 136 || x > 128) ? outD : (y < 26 ? outL : outM);
      }
    }
  }
  for (let y = 146; y < 154; y++) {
    for (let x = 22; x < 142; x++) {
      const i = y * S + x;
      if (!baseOut[i] && baseOcc[i - S]) baseOut[i] = outD;
    }
  }

  // High-detail basketball sprite drawer with curved seam grooves & pebbled shading
  function drawBall(cx, cy, r, spin) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const ir = Math.ceil(r) + 1;
    // Outline ring first
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r && d <= r + 1.15) setD(ix + dx, iy + dy, outD);
      }
    }
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const px = ix + dx, py = iy + dy;
        let v = clamp(0.45 - 0.34 * nx - 0.38 * ny + 0.32 * nz, 0, 1);
        // Subtle pebbled leather texture
        v += (hash2(px * 3, py * 3) - 0.5) * 0.08;
        // Rotating dark seams on sphere
        const sx = nx * Math.cos(spin) + nz * Math.sin(spin);
        const sz = -nx * Math.sin(spin) + nz * Math.cos(spin);
        const seam1 = Math.abs(ny) < 0.095;
        const seam2 = Math.abs(sx) < 0.095 && sz > -0.2;
        const seam3 = Math.abs(Math.abs(ny) - (0.36 + 0.25 * sx * sx)) < 0.085 && Math.abs(sx) < 0.85;
        if (seam1 || seam2 || seam3) v = 0.08;
        let col = rOrg[dIdx(v, rOrg.length, px, py)];
        if (Math.hypot(nx + 0.42, ny + 0.44) < 0.24) col = rOrg[7];
        setD(px, py, col);
      }
    }
  }

  function drawRimBack() {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const d = Math.hypot(dx / 17.5, dy / 3.4);
        if (d >= 0.72 && d <= 1.0 && dy <= 0) {
          setD(82 + dx, 63 + dy, dy < -1 ? rRed[2] : rRed[1]);
        }
      }
    }
    // Back bracket plate
    for (let y = 59; y <= 63; y++) {
      for (let x = 76; x <= 88; x++) setD(x, y, rRed[y === 59 ? 5 : 2]);
    }
  }
  function drawRimFront() {
    for (let dy = -2; dy <= 5; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx / 18.2, dy / 4.2);
        if (d >= 0.70 && d <= 1.05 && dy >= -1) {
          const px = 82 + dx, py = 63 + dy;
          let v = 0.62 - dy * 0.10 - (dx / 18) * 0.12;
          if (d > 0.94 || d < 0.75) v = 0.12;
          else if (dy === 1 && dx < 6) v = 0.88;
          setD(px, py, rRed[dIdx(v, rRed.length, px, py, 0.2)]);
        }
      }
    }
  }
  function drawNet(sway, flare) {
    const topY = 66, botY = 89;
    const nStrands = 7;
    const topXs = [], botXs = [];
    for (let i = 0; i < nStrands; i++) {
      const k = (i / (nStrands - 1)) * 2 - 1;
      topXs.push(82 + k * 15);
      botXs.push(82 + k * (9.5 + flare * 3.8) + sway);
    }
    // Diagonal woven diamond mesh cords
    for (let i = 0; i < nStrands - 1; i++) {
      for (let row = 0; row < 3; row++) {
        const k0 = row / 3, k1 = (row + 1) / 3;
        const y0 = topY + k0 * (botY - topY);
        const y1 = topY + k1 * (botY - topY);
        const xA0 = topXs[i] + (botXs[i] - topXs[i]) * k0;
        const xB0 = topXs[i + 1] + (botXs[i + 1] - topXs[i + 1]) * k0;
        const xA1 = topXs[i] + (botXs[i] - topXs[i]) * k1;
        const xB1 = topXs[i + 1] + (botXs[i + 1] - topXs[i + 1]) * k1;
        const midX0 = (xA0 + xB0) * 0.5, midY = (y0 + y1) * 0.5;
        const midX1 = (xA1 + xB1) * 0.5;
        lineD(xA0, y0, midX1, y1, row === 0 ? rNet[4] : rNet[2]);
        lineD(xB0, y0, midX1, y1, rNet[1]);
        lineD(midX0, y0, xA1, y1, rNet[2]);
        lineD(midX0, y0, xB1, y1, row === 2 ? rNet[0] : rNet[3]);
        // Small crisp knot glints
        setD(Math.round(midX1), Math.round(midY), rNet[4]);
      }
    }
    for (let i = 0; i < nStrands; i++) {
      lineD(topXs[i], topY, botXs[i], botY, i === 3 ? rNet[4] : rNet[i < 3 ? 3 : 1]);
    }
    // Scalloped bottom cord rim
    for (let i = 0; i < nStrands - 1; i++) {
      lineD(botXs[i], botY, botXs[i + 1], botY + (i % 2 === 0 ? 1 : -1), rNet[2]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Chasing marquee bulbs across top bezel (zero digits/text)
    for (let i = 0; i < 7; i++) {
      const lx = 55 + i * 9;
      const lit = ((Math.floor(t / 2) + i) % 7 === 0) || (t >= 17 && t <= 22 && i % 2 === 0);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.4) continue;
          const col = lit ? (d < 1.1 ? rGold[4] : rGold[2]) : rBoard[d < 1.2 ? 1 : 0];
          setD(lx + dx, 22 + dy, col);
        }
      }
    }

    // Ball trajectory matching hooparcade_16bit (arc into hoop -> swish through net -> chute roll back)
    let bx = 56, by = 116, br = 9.5, ballBehindRim = false, ballOnChute = true;
    let netSway = 0, netFlare = 0;
    const spin = (t / N) * Math.PI * 6;
    if (t <= 15) {
      const u = t / 15;
      bx = 56 + u * 26;
      by = 116 - 4 * u * (1 - u) * 72 - u * 59;
      br = 9.8 - u * 2.2;
      ballBehindRim = false;
      ballOnChute = u < 0.30;
    } else if (t <= 23) {
      const u = (t - 15) / 8;
      bx = 82 + Math.sin(u * Math.PI) * 2.2;
      by = 57 + u * 49;
      br = 7.6 + u * 0.9;
      ballBehindRim = true;
      ballOnChute = false;
      netFlare = Math.sin(u * Math.PI) * 1.9;
      netSway = Math.sin(u * Math.PI * 2.2) * 5.0;
    } else {
      const u = (t - 23) / 13;
      bx = 82 - u * 26;
      by = 106 + u * 10 - Math.abs(Math.sin(u * Math.PI * 2)) * 3.5;
      br = 8.5 + u * 1.3;
      ballBehindRim = false;
      ballOnChute = true;
      netSway = Math.exp(-u * 3.4) * Math.sin(u * Math.PI * 4) * 4.5;
    }

    drawRimBack();
    if (ballBehindRim) drawBall(bx, by, br, spin);
    drawNet(netSway, netFlare);
    drawRimFront();

    // Subtle crisp sparkle bursts on backboard when ball swishes through rim
    if (t >= 16 && t <= 21) {
      const k = 1 - Math.abs(t - 18.5) / 3;
      const len = Math.round(2 + k * 4);
      for (let d = -len; d <= len; d++) {
        setD(82 + d, 41, Math.abs(d) <= 1 ? rNet[4] : rGold[3]);
        setD(82, 41 + d, Math.abs(d) <= 1 ? rNet[4] : rGold[3]);
      }
      setD(68, 42, rGold[3]); setD(96, 42, rGold[3]);
    }

    // Contact shadow beneath ball rolling on lower ramp
    if (ballOnChute && by > 100) {
      const sx = Math.round(bx);
      for (let dx = -8; dx <= 8; dx++) {
        if (Math.abs(dx) < 8) setD(sx + dx, 125, shadow);
        if (Math.abs(dx) < 6) setD(sx + dx, 126, shadow);
      }
    }

    if (!ballBehindRim) drawBall(bx, by, br, spin);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hooparcade_hi;
},
function(){
const photobooth_hi = (() => {
  // プリント写真ブース 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.40) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rPink = ramp(["#6a2844", "#984062", "#c85f84", "#e484a6", "#f7adc6", "#ffcedf", "#ffe9f1", "#fff7fa"]);
  const rWall = ramp(["#7e8aa6", "#9aa6c2", "#bcc6dd", "#d6ddee", "#ebeefa", "#ffffff"]);
  const rCurt = ramp(["#5a688a", "#7888ac", "#9aaac9", "#bcc8e2", "#dbe3f4", "#f3f6fc", "#ffffff"]);
  const rPlinth = ramp(["#2c1c36", "#4a2c48", "#6d405e", "#945a7c"]);
  const rDark = ramp(["#111322", "#1c2038", "#2b3252", "#3e4870", "#586694"]);
  const rCyan = ramp(["#2c5a98", "#4e8ed2", "#78bef2", "#aae0ff", "#ddf6ff", "#ffffff"]);
  const rBulb = ramp(["#9c6418", "#dea22c", "#ffd65c", "#fff0a8", "#ffffff"]);
  const outD = hex("#26142c"), outM = hex("#4a2644"), outL = hex("#8a4a6a");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);

  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }

  // Main rounded arch roof & solid pastel booth cabinet
  for (let y = 20; y <= 144; y++) {
    for (let x = 22; x <= 141; x++) {
      if (y < 52) {
        const dx = (x - 81.5) / 59.5;
        const dy = (y - 52) / 31.5;
        if (dx * dx + dy * dy > 1.0) continue;
      }
      const micro = (hash2(x, y) - 0.5) * 0.035;
      let c;
      if (y < 52) {
        // Scalloped fluted pink dome awning roof
        const nx = (x - 81.5) / 59.5;
        const ny = (y - 52) / 31.5;
        const ribPhase = ((x - 22) % 15) / 15;
        const ribShade = Math.sin(ribPhase * Math.PI) * 0.22;
        let v = 0.50 - ny * 0.24 - nx * 0.16 + ribShade + micro;
        if (ribPhase < 0.08 || ribPhase > 0.92) v -= 0.16;
        if (y < 26) v += 0.14;
        if (x > 125) v -= 0.18;
        c = rPink[dIdx(v, rPink.length, x, y)];
      } else if (y >= 134) {
        const ny = (y - 134) / 10;
        let v = y === 134 ? 0.92 : 0.62 - ny * 0.45 + micro;
        c = y === 134 ? rWall[3] : rPlinth[dIdx(v, rPlinth.length, x, y)];
      } else if (x < 72) {
        // Left cream-white display & dispenser kiosk side
        const nx = (x - 22) / 50;
        const ny = (y - 52) / 82;
        let v = 0.72 - ny * 0.20 + (nx < 0.09 ? 0.18 : nx > 0.92 ? -0.18 : 0) + micro;
        // Rose top header band
        if (y >= 57 && y <= 65) {
          c = rPink[dIdx(0.55 - (y - 57) / 8 * 0.24 + micro, rPink.length, x, y)];
        } else {
          c = rWall[dIdx(v, rWall.length, x, y)];
        }
      } else {
        // Right pink structural wall framing the curtain entrance
        const isEdge = x > 132 || y < 56;
        let v = isEdge ? 0.34 : 0.48 - (y - 52) / 82 * 0.16 + micro;
        if (x === 140) v = 0.14;
        c = rPink[dIdx(v, rPink.length, x, y)];
      }
      setB(x, y, c);
    }
  }

  // Horizontal decorative arch trim band
  for (let y = 51; y <= 57; y++) {
    for (let x = 22; x <= 141; x++) {
      let v = y === 51 ? 0.88 : y === 52 ? 0.72 : y === 57 ? 0.18 : 0.46;
      if (x < 35) v += 0.12;
      if (x > 125) v -= 0.12;
      setB(x, y, rPink[dIdx(v, rPink.length, x, y)]);
    }
  }

  // Left glossy preview display screen bezel & cyan glass panel (no text)
  for (let y = 69; y <= 101; y++) {
    for (let x = 30; x <= 63; x++) {
      const dx = Math.max(0, 33 - x, x - 60);
      const dy = Math.max(0, 72 - y, y - 98);
      if (Math.hypot(dx, dy) > 3.2) continue;
      if (x <= 33 || x >= 60 || y <= 72 || y >= 98) {
        const isBevel = x === 30 || y === 69;
        const isBot = x === 63 || y === 101;
        setB(x, y, rPink[isBevel ? 6 : isBot ? 1 : 4]);
      } else {
        const ny = (y - 73) / 25;
        let v = 0.60 - ny * 0.34;
        // Diagonal glossy glass reflection stripes
        const stripe = (x - 34) + (y - 73) * 1.1;
        if (stripe > 7 && stripe < 13) v += 0.32;
        else if (stripe > 16 && stripe < 19) v += 0.20;
        if (x === 34 || y === 73) v = 0.18;
        setB(x, y, rCyan[dIdx(v, rCyan.length, x, y, 0.26)]);
      }
    }
  }

  // Cute round candy-style push buttons (pink & sky blue)
  function drawButton(cx, cy, rArr) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.4) continue;
        if (d > 3.5) { setB(cx + dx, cy + dy, rWall[0]); continue; }
        let v = 0.65 - (dx + dy) * 0.11;
        if (dx === -1 && dy === -1) v = 1.0;
        setB(cx + dx, cy + dy, rArr[dIdx(v, rArr.length, cx + dx, cy + dy, 0.2)]);
      }
    }
  }
  drawButton(38, 108, rPink);
  drawButton(54, 108, rCyan);

  // Photo strip dispenser slot recess
  for (let y = 117; y <= 130; y++) {
    for (let x = 32; x <= 61; x++) {
      if (y === 117 || x === 32) setB(x, y, rWall[0]);
      else if (y === 130 || x === 61) setB(x, y, rWall[5]);
      else if (y <= 125) setB(x, y, rDark[y < 120 ? 0 : 1]);
      else setB(x, y, rWall[y === 126 ? 2 : 1]);
    }
  }
  // Tiny subtle bevel feet
  for (let x = 26; x <= 42; x++) { setB(x, 143, outD); setB(x, 144, outD); }
  for (let x = 121; x <= 137; x++) { setB(x, 143, outD); setB(x, 144, outD); }

  // Entrance frame cutout border around curtain opening
  for (let y = 58; y <= 133; y++) {
    setB(71, y, rPink[1]); setB(72, y, rDark[0]);
    setB(131, y, rDark[0]); setB(132, y, rPink[2]);
  }
  // Chrome curtain rod at top of entrance
  for (let y = 58; y <= 61; y++) {
    for (let x = 73; x <= 130; x++) {
      setB(x, y, y === 58 ? rWall[5] : y === 59 ? rWall[3] : rWall[0]);
    }
  }

  // Selective colored outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = (y > 128 || x > 136) ? outD : (y < 42 ? outL : outM);
      }
    }
  }
  for (let y = 138; y < 148; y++) {
    for (let x = 22; x < 142; x++) {
      const i = y * S + x;
      if (!baseOut[i] && baseOcc[i - S]) baseOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Double strobe flash rhythm matching photobooth_16bit
    const f1 = (t >= 9 && t <= 12) ? (t === 10 || t === 11 ? 2 : 1) : 0;
    const f2 = (t >= 19 && t <= 22) ? (t === 20 || t === 21 ? 2 : 1) : 0;
    const flash = Math.max(f1, f2);

    // Marquee bulbs arcing along pink dome roof
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + 0.24 + i * ((Math.PI - 0.48) / 6);
      const lx = Math.round(81.5 + Math.cos(a) * 49);
      const ly = Math.round(50.5 + Math.sin(a) * 23);
      const lit = flash > 0 || ((Math.floor(t / 4) + i) % 3 === 0);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.4) continue;
          setD(lx + dx, ly + dy, lit ? (d < 1.1 ? rBulb[4] : rBulb[2]) : rPink[1]);
        }
      }
    }

    // Interior booth space revealed between curtain panels
    for (let y = 62; y <= 133; y++) {
      for (let x = 73; x <= 130; x++) {
        let c;
        if (flash === 2) {
          const dist = Math.hypot((x - 115) / 26, (y - 88) / 36);
          c = dist < 0.65 ? rCyan[5] : dist < 1.1 ? rCyan[4] : rCyan[3];
        } else if (flash === 1) {
          const dist = Math.hypot((x - 115) / 22, (y - 88) / 30);
          c = dist < 0.7 ? rCyan[4] : rDark[3];
        } else {
          // Dim booth interior back panel & subtle round stool peek
          const ny = (y - 62) / 71;
          let v = 0.16 + ny * 0.18;
          if (y >= 112 && x >= 102 && x <= 122) v = y < 116 ? 0.56 : 0.28;
          c = rDark[dIdx(v, rDark.length, x, y, 0.25)];
        }
        setD(x, y, c);
      }
    }

    // Crisp camera lens flash starburst right inside curtain gap
    if (flash > 0) {
      const fx = 114, fy = 86;
      const rad = flash === 2 ? 15 : 9;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const d = Math.hypot(dx, dy);
          if (d < (flash === 2 ? 6.5 : 4)) setD(fx + dx, fy + dy, rCyan[5]);
        }
      }
      for (let d = -rad; d <= rad; d++) {
        setD(fx + d, fy, Math.abs(d) < 9 ? rCyan[5] : rCyan[4]);
        setD(fx, fy + d, Math.abs(d) < 9 ? rCyan[5] : rCyan[4]);
        if (flash === 2 && Math.abs(d) <= 10) {
          setD(fx + d, fy + d, rCyan[4]);
          setD(fx + d, fy - d, rCyan[4]);
        }
      }
    }

    // Left main white pleated curtain gently swaying at bottom hem
    const hemSway = Math.sin(t * Math.PI * 2 / N) * 3.2 + (flash === 2 ? -2.2 : 0);
    for (let y = 62; y <= 133; y++) {
      const k = (y - 62) / 71;
      const sway = hemSway * k * k;
      const rEdge = Math.round(106 - k * 3.5 + sway);
      for (let x = 73; x <= rEdge; x++) {
        const pleatU = ((x - 73) * 0.42 - sway * 0.14);
        const fold = Math.sin(pleatU) * 0.34;
        let v = 0.56 + fold - k * 0.10;
        if (flash === 2 && x >= rEdge - 10) v += 0.42 * (1 - (rEdge - x) / 10);
        else if (flash === 1 && x >= rEdge - 6) v += 0.25 * (1 - (rEdge - x) / 6);
        if (y === 133) v -= 0.28;
        if (y <= 64) v -= 0.22;
        // Soft grommet shadow dips under rod
        setD(x, y, rCurt[dIdx(v, rCurt.length, x, y, 0.28)]);
      }
      setD(rEdge + 1, y, outM);
    }

    // Right narrow tucked curtain edge framing the flash gap
    for (let y = 62; y <= 133; y++) {
      const k = (y - 62) / 71;
      const sway = -hemSway * 0.38 * k * k;
      const lEdge = Math.round(123 + sway);
      for (let x = lEdge; x <= 130; x++) {
        const fold = Math.sin((x - lEdge) * 0.7) * 0.26;
        let v = 0.50 + fold - k * 0.08;
        if (flash > 0 && x <= lEdge + 3) v += flash === 2 ? 0.5 : 0.28;
        if (y === 133) v -= 0.25;
        setD(x, y, rCurt[dIdx(v, rCurt.length, x, y, 0.28)]);
      }
      setD(lEdge - 1, y, outM);
    }

    // Subtle strobe rays leaking past right booth edge during peak flash
    if (flash === 2) {
      for (let i = 0; i < 6; i++) {
        setD(135 + i, 86, rCyan[i < 3 ? 5 : 4]);
        setD(135 + i, 80 - (i >> 1), rCyan[4]);
        setD(135 + i, 92 + (i >> 1), rCyan[4]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return photobooth_hi;
},
function(){
const prizewheel_hi = (() => {
  // 回転抽選ルーレット 12fps・30コマ
  const S = 164;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.36) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rWhite = ramp(["#5a6484", "#828eae", "#a8b4d0", "#ccd4e8", "#e8edf7", "#ffffff"]);
  const rGold = ramp(["#4f2c0b", "#8a5212", "#bd7c1c", "#e4a82e", "#f7cc54", "#ffe896", "#fff8d4"]);
  const rPtr = ramp(["#4f0f1e", "#8e1828", "#c82636", "#ed444d", "#ff8482", "#ffd4d0"]);
  const wedgesR = [
    ramp(["#7c1424", "#b82032", "#dc3440", "#f46266", "#ffa8a4"]), // red
    ramp(["#8c5f08", "#c49410", "#eabf20", "#ffe054", "#fff5a8"]), // yellow
    ramp(["#125832", "#1e8c4c", "#2eb864", "#68de88", "#bcf8c4"]), // green
    ramp(["#143c88", "#2064c4", "#3290ec", "#76bcff", "#c4e4ff"]), // blue
    ramp(["#4e1c78", "#7832b0", "#a04cd6", "#cc82f2", "#ebc8ff"]), // purple
  ];
  const outD = hex("#1b132b"), outM = hex("#322246"), outL = hex("#584c70");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }

  function thickSegB(x0, y0, x1, y1, rad, isLeft) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      const ir = Math.ceil(rad);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          const v = (isLeft ? 0.72 : 0.48) - (dx / rad) * 0.28 - (dy / rad) * 0.14;
          setB(px, py, rWhite[dIdx(v, rWhite.length, px, py)]);
        }
      }
    }
  }

  // Sturdy white enameled A-frame stand legs behind wheel
  thickSegB(82, 82, 42, 139, 5.2, true);
  thickSegB(82, 82, 122, 139, 5.2, false);
  // Horizontal brace crossbar
  for (let y = 123; y <= 130; y++) {
    for (let x = 51; x <= 113; x++) {
      const v = 0.85 - (y - 123) / 7 * 0.56;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  // Wide beveled foot plinth bar
  for (let y = 136; y <= 147; y++) {
    for (let x = 30; x <= 134; x++) {
      const dx = Math.max(0, 34 - x, x - 130);
      const dy = Math.max(0, 140 - y, y - 143);
      if (Math.hypot(dx, dy) > 4.2) continue;
      const ny = (y - 136) / 11;
      let v = 0.86 - ny * 0.62;
      if (x > 125) v -= 0.16;
      if (y === 136) v = 1.0;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  // Top vertical pointer bracket post
  for (let y = 16; y <= 28; y++) {
    for (let x = 76; x <= 88; x++) {
      const v = 0.72 - (x - 76) / 12 * 0.42;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  // Selective outline for stand
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 136 ? outD : outM;
      }
    }
  }

  const cx = 82, cy = 72, R = 48;
  const numWedges = 10;

  // Precompute brass rim static shading mask so wheel spin is ultra fast
  const rimMask = new Int8Array(S * S); // 0=none, 1=outline, 2=rim, 3=face
  const faceDist = new Float32Array(S * S);
  const faceAng = new Float32Array(S * S);
  const rimCol = new Uint32Array(S * S);
  for (let y = cy - R - 4; y <= cy + R + 4; y++) {
    for (let x = cx - R - 4; x <= cx + R + 4; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      const i = y * S + x;
      faceDist[i] = d;
      faceAng[i] = Math.atan2(dy, dx);
      if (d > R + 3.6) continue;
      if (d > R + 2.3) {
        rimMask[i] = 1;
        rimCol[i] = dy > 10 ? outD : dy < -20 ? outL : outM;
      } else if (d >= R - 3.6) {
        rimMask[i] = 2;
        const rn = (d - (R - 3.6)) / 5.9;
        const bevel = Math.sin(rn * Math.PI) * 0.30;
        const light = 0.45 - (dx / R) * 0.24 - (dy / R) * 0.28 + bevel;
        rimCol[i] = rGold[dIdx(light, rGold.length, x, y, 0.28)];
      } else if (d >= R - 4.9) {
        rimMask[i] = 1;
        rimCol[i] = outD;
      } else {
        rimMask[i] = 3;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Smooth clockwise spin (exact full cycle per 30 frames)
    const angleOff = (t / N) * Math.PI * 2;
    const invW = numWedges / (Math.PI * 2);

    // Draw wheel face + brass bezel
    for (let y = cy - R - 4; y <= cy + R + 4; y++) {
      const row = y * S;
      for (let x = cx - R - 4; x <= cx + R + 4; x++) {
        const i = row + x;
        const m = rimMask[i];
        if (!m) continue;
        if (m < 3) { data[i] = rimCol[i]; continue; }
        const d = faceDist[i];
        const rawA = faceAng[i] - angleOff;
        const a = ((rawA % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const wFloat = a * invW;
        const idx = Math.floor(wFloat) % numWedges;
        const frac = wFloat - Math.floor(wFloat);
        const sep = Math.min(frac, 1 - frac) * d * (Math.PI * 2 / numWedges);
        if (sep < 0.9 && d > 11) { data[i] = outD; continue; }
        // Glossy top-left directional highlight & subtle inner bezel AO
        const dx = x - cx, dy = y - cy;
        let v = 0.56 - (dx / R) * 0.16 - (dy / R) * 0.20;
        if (frac < 0.22) v += 0.12;
        else if (frac > 0.80) v -= 0.10;
        if (d > R - 9) v -= (d - (R - 9)) / 4.5 * 0.28;
        if (d < 16) v -= (16 - d) / 6 * 0.18;
        const wRamp = wedgesR[idx % 5];
        data[i] = wRamp[dIdx(v, wRamp.length, x, y, 0.34)];
      }
    }

    // 10 Rotating gleaming silver pegs around rim border
    for (let k = 0; k < numWedges; k++) {
      const a = angleOff + k * (Math.PI * 2 / numWedges);
      const px = Math.round(cx + Math.cos(a) * (R - 0.5));
      const py = Math.round(cy + Math.sin(a) * (R - 0.5));
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.4) continue;
          setD(px + dx, py + dy, d > 1.7 ? outD : dx + dy < 0 ? rWhite[5] : rWhite[2]);
        }
      }
    }

    // Center brass domed hub cap with specular glint
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 11.8) continue;
        const px = cx + dx, py = cy + dy;
        if (d > 10.6) { setD(px, py, outD); continue; }
        let v = 0.62 - (dx + dy) * 0.036 - (d / 11) * 0.18;
        if (Math.hypot(dx + 3.5, dy + 3.5) < 2.6) v = 1.0;
        setD(px, py, rGold[dIdx(v, rGold.length, px, py, 0.25)]);
      }
    }

    // Top red triangular flapper pointer rapidly flicked by passing pegs!
    const flick = (t % 3 === 0) ? 1.0 : (t % 3 === 1 ? 0.52 : 0.0);
    for (let dy = 0; dy <= 20; dy++) {
      const half = Math.max(0.9, (1 - dy / 20) * 8.6);
      const tilt = Math.round(flick * (dy / 20) * 5.2);
      const ih = Math.ceil(half) + 1;
      for (let dx = -ih; dx <= ih; dx++) {
        const px = cx + dx + tilt, py = 13 + dy;
        if (Math.abs(dx) > half || dy === 0 || dy === 20) {
          if (Math.abs(dx) <= half + 1.0) setD(px, py, outD);
          continue;
        }
        let v = 0.66 - (dx / half) * 0.28 - (dy / 20) * 0.22;
        if (dx < -half * 0.4 && dy < 7) v = 0.92;
        setD(px, py, rPtr[dIdx(v, rPtr.length, px, py, 0.26)]);
      }
    }
    // Brass pin rivet securing top pointer
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) setD(cx + dx, 18 + dy, dx + dy < 0 ? rGold[6] : rGold[3]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return prizewheel_hi;
},
function(){
const garapon_hi = (() => {
  // ガラポン福引器 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.40) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWood = ramp(["#3a1f10", "#5b321a", "#7e4824", "#a36230", "#c68042", "#de9f5a", "#efbe7a", "#f8daa4"]);
  const rWalnut = ramp(["#22120b", "#381f13", "#502d1b", "#6b3e24"]);
  const rGold = ramp(["#5a340b", "#925c16", "#c88922", "#ecb43a", "#ffdc74", "#fff4c0"]);
  const rSilver = ramp(["#3d455c", "#626e8a", "#8a98b6", "#b6c2da", "#dce4f4", "#ffffff"]);
  const rRed = ramp(["#58101c", "#8f1928", "#c82734", "#ec444c", "#ff8482", "#ffd6d2"]);
  const outD = hex("#211214"), outM = hex("#3a201e"), outL = hex("#683d26");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);

  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setTmp(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitTmp(targetCol, targetOcc, outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          targetCol[i] = outC;
          if (targetOcc) targetOcc[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) {
        targetCol[i] = tmpCol[i];
        if (targetOcc) targetOcc[i] = 1;
        tmpOcc[i] = 0;
      }
    }
  }
  function poly(pts, shadeFn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = Math.max(8, minY); y <= Math.min(S - 9, maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(8, Math.floor(xs[i])); x <= Math.min(S - 9, Math.ceil(xs[i + 1])); x++) {
          setTmp(x, y, shadeFn(x, y));
        }
      }
    }
  }
  function woodGrain(x, y, horiz = true) {
    const u = horiz ? x : y, v = horiz ? y : x;
    return Math.sin(v * 0.65 + Math.sin(u * 0.14) * 1.4) * 0.08 + (hash2(x, y) - 0.5) * 0.04;
  }

  // Rear wooden A-frame legs behind drum
  poly([[30, 56], [48, 56], [44, 122], [26, 122]], (x, y) => rWood[dIdx(0.46 - (x - 26) / 22 * 0.18 + woodGrain(x, y, false), rWood.length, x, y)]);
  poly([[95, 56], [112, 56], [117, 122], [99, 122]], (x, y) => rWood[dIdx(0.32 - (x - 95) / 22 * 0.14 + woodGrain(x, y, false), rWood.length, x, y)]);
  commitTmp(baseCol, baseOcc, outM);

  // Sturdy wooden tray base platform (3/4 oblique)
  for (let y = 112; y <= 142; y++) {
    for (let x = 24; x <= 126; x++) {
      let v = 0.52 + woodGrain(x, y, true);
      if (y <= 115) v = 0.78 + woodGrain(x, y, true);
      else if (y <= 128) v = 0.62 - (y - 115) / 13 * 0.18 + woodGrain(x, y, true);
      else if (y >= 138) v = 0.24 + woodGrain(x, y, true);
      else v = 0.44 + woodGrain(x, y, true);
      if (x <= 28) v += 0.12;
      if (x >= 122) v -= 0.16;
      if (y === 129) v = 0.86;
      if (y >= 121 && y <= 132 && x >= 47 && x <= 101) {
        // Recessed brass-rimmed catch basin
        if (y === 121 || y === 132 || x === 47 || x === 101) {
          setTmp(x, y, rGold[y === 132 ? 4 : 1]);
          continue;
        }
        setTmp(x, y, rWalnut[dIdx(y < 125 ? 0.12 : 0.42 + woodGrain(x, y, true), rWalnut.length, x, y)]);
        continue;
      }
      setTmp(x, y, rWood[dIdx(v, rWood.length, x, y)]);
    }
  }
  commitTmp(baseCol, baseOcc, outD);

  // Front wooden pedestal post supporting drum center axle
  poly([[54, 65], [88, 65], [96, 118], [46, 118]], (x, y) => {
    const v = 0.54 - (x - 46) / 50 * 0.26 + woodGrain(x, y, false);
    return rWood[dIdx(v, rWood.length, x, y)];
  });
  commitTmp(baseCol, baseOcc, outM);

  // Selective base outline copy
  baseOut.set(baseCol);
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (!baseOcc[i] && (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S])) {
        baseOut[i] = y > 130 ? outD : outM;
      }
    }
  }

  function lineD(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      setD(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function drawRedBall(cx, cy, r = 7.5) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const ir = Math.ceil(r) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r && d <= r + 1.1) setD(ix + dx, iy + dy, outD);
      }
    }
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let v = 0.62 - (dx / r) * 0.30 - (dy / r) * 0.32;
        if (Math.hypot(dx + r * 0.36, dy + r * 0.36) < r * 0.25) v = 1.0;
        setD(ix + dx, iy + dy, rRed[dIdx(v, rRed.length, ix + dx, iy + dy, 0.24)]);
      }
    }
  }

  const cx = 71, cy = 67, R = 41;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Drum rotates one full turn over frames 0..27, rests during ball drop 28..47
    const rot = t <= 27 ? (t / 27) * Math.PI * 2 : 0;

    // 3D hexagonal drum vertices + slight offset back rim for thickness
    const hexPts = [], hexBack = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      const hx = cx + Math.cos(a) * R;
      const hy = cy + Math.sin(a) * R;
      hexPts.push([hx, hy]);
      hexBack.push([hx + 12, hy + 4]);
    }

    // Back thickness facets
    for (let i = 0; i < 6; i++) {
      const a = hexPts[i], b = hexPts[(i + 1) % 6], c = hexBack[(i + 1) % 6], d = hexBack[i];
      const avgY = (a[1] + b[1]) * 0.5;
      const avgX = (a[0] + b[0]) * 0.5;
      if (avgX < cx - 8) continue;
      const baseV = avgY < cy - 12 ? 0.64 : avgY > cy + 12 ? 0.20 : 0.38;
      poly([a, b, c, d], (x, y) => rWood[dIdx(baseV + woodGrain(x, y, true), rWood.length, x, y)]);
    }
    commitTmp(data, null, outM);

    // Front hexagonal face with wedge facet shading & subtle wood grain
    for (let i = 0; i < 6; i++) {
      const a = hexPts[i], b = hexPts[(i + 1) % 6];
      const mx = (a[0] + b[0]) * 0.5 - cx;
      const my = (a[1] + b[1]) * 0.5 - cy;
      const facetV = 0.58 - (mx / R) * 0.16 - (my / R) * 0.22;
      poly([[cx, cy], a, b], (x, y) => {
        const dx = x - cx, dy = y - cy;
        // Grain aligned to rotating facet
        const lx = dx * Math.cos(-rot) - dy * Math.sin(-rot);
        const ly = dx * Math.sin(-rot) + dy * Math.cos(-rot);
        const g = Math.sin(ly * 0.55 + Math.sin(lx * 0.12) * 1.2) * 0.06;
        return rWood[dIdx(facetV + g + (hash2(x, y) - 0.5) * 0.03, rWood.length, x, y)];
      });
    }
    commitTmp(data, null, outD);

    // Dark walnut seam borders & brass corner rivets
    for (let i = 0; i < 6; i++) {
      const a = hexPts[i], b = hexPts[(i + 1) % 6];
      lineD(a[0], a[1], b[0], b[1], rWalnut[1]);
      lineD(cx, cy, a[0], a[1], rWalnut[2]);
      const rx = Math.round(cx + Math.cos(rot + i * Math.PI / 3) * (R - 6));
      const ry = Math.round(cy + Math.sin(rot + i * Math.PI / 3) * (R - 6));
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) setD(rx + dx, ry + dy, dx + dy < 0 ? rGold[5] : rGold[1]);
        }
      }
    }

    // Drop spout hole rotating with drum
    const holeA = rot + Math.PI / 2;
    const hcx = Math.round(cx + Math.cos(holeA) * (R - 12));
    const hcy = Math.round(cy + Math.sin(holeA) * (R - 12));
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.4) continue;
        if (d > 4.0) setD(hcx + dx, hcy + dy, rGold[dy < 0 ? 1 : 4]);
        else setD(hcx + dx, hcy + dy, rWalnut[0]);
      }
    }

    // Center brass axle hub cap
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.8) continue;
        if (d > 8.6) { setD(cx + dx, cy + dy, outD); continue; }
        let v = 0.62 - (dx + dy) * 0.042 - (d / 9.5) * 0.14;
        if (Math.hypot(dx + 3, dy + 3) < 2.2) v = 1.0;
        setD(cx + dx, cy + dy, rGold[dIdx(v, rGold.length, cx + dx, cy + dy, 0.25)]);
      }
    }

    // Drop chute box under drum
    for (let y = 103; y <= 118; y++) {
      for (let x = 64; x <= 78; x++) {
        const border = x <= 65 || x >= 77 || y === 103;
        setTmp(x, y, border ? rWalnut[2] : rWalnut[0]);
      }
    }
    commitTmp(data, null, outD);

    // Red lottery ball rolling down spout -> bouncing into catch tray -> returning
    if (t >= 26 && t <= 45) {
      let bx = 71, by = 108;
      if (t <= 32) {
        const u = (t - 26) / 6;
        bx = 71 + u * 12;
        by = 106 + u * u * 19;
      } else if (t <= 38) {
        const u = (t - 32) / 6;
        bx = 83 + u * 8;
        by = 125 - Math.sin(u * Math.PI) * 9;
      } else if (t <= 42) {
        bx = 91;
        by = 125;
      } else {
        const u = (t - 42) / 3;
        bx = 91 - u * 20;
        by = 125 - Math.sin(u * Math.PI) * 6;
      }
      drawRedBall(bx, by, 7.2);
    }

    // Right wooden axle pillar
    for (let y = 66; y <= 117; y++) {
      for (let x = 106; x <= 118; x++) {
        const v = 0.56 - (x - 106) / 12 * 0.30 + woodGrain(x, y, false);
        setTmp(x, y, rWood[dIdx(v, rWood.length, x, y)]);
      }
    }
    commitTmp(data, null, outD);

    // Silver rotating crank arm + wooden/red handle grip extending rightward
    const crankA = rot + 0.45;
    const armX = Math.round(115 + Math.cos(crankA) * 16);
    const armY = Math.round(67 + Math.sin(crankA) * 20);
    const steps = Math.max(1, Math.ceil(Math.hypot(armX - 112, armY - 67) * 2));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const sx = 112 + (armX - 112) * k;
      const sy = 67 + (armY - 67) * k;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9.5) {
            setTmp(Math.round(sx + dx), Math.round(sy + dy), rSilver[dIdx(0.75 - dy * 0.16, rSilver.length, Math.round(sx + dx), Math.round(sy + dy), 0.2)]);
          }
        }
      }
    }
    // Red turned wooden handle knob
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = 0; dx <= 12; dx++) {
        const rad = 3.2 + Math.sin((dx / 12) * Math.PI) * 1.3;
        if (Math.abs(dy) > rad) continue;
        const v = 0.68 - (dy / rad) * 0.36 - (dx / 12) * 0.12;
        setTmp(armX + dx, armY + dy, rRed[dIdx(v, rRed.length, armX + dx, armY + dy, 0.22)]);
      }
    }
    commitTmp(data, null, outD);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return garapon_hi;
},
function(){
const shootinggallery_hi = (() => {
  // 射的の景品棚 12fps・40コマ
  const S = 164;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.38) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWood = ramp(["#341c0f", "#562e18", "#7c4623", "#a26230", "#c68244", "#e0a25c", "#f2c480", "#fbe0ab"]);
  const rBack = ramp(["#151226", "#1f1b38", "#2d2850", "#3e3769"]);
  const rRed = ramp(["#5a101e", "#8f1928", "#c82634", "#ec444c", "#ff8482", "#ffd6d2"]);
  const rWhite = ramp(["#6e7894", "#98a4c2", "#c2cce2", "#e2e8f5", "#ffffff"]);
  const rBlue = ramp(["#12306a", "#1e52a6", "#2e7ed8", "#5ea8f5", "#a8d8ff", "#e2f4ff"]);
  const rGold = ramp(["#5e380b", "#9a6016", "#cf8e20", "#f4bc36", "#ffdf70", "#fff5be"]);
  const rTin = ramp(["#566078", "#8490ac", "#b6c2d8", "#e2eaf6", "#ffffff"]);
  const outD = hex("#20121e"), outM = hex("#3a2028"), outL = hex("#683238");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function grain(x, y, horiz) {
    const u = horiz ? x : y, v = horiz ? y : x;
    return Math.sin(v * 0.62 + Math.sin(u * 0.14) * 1.4) * 0.07 + (hash2(x, y) - 0.5) * 0.04;
  }

  // Main wooden booth cabinet frame & planked back wall
  for (let y = 38; y <= 142; y++) {
    for (let x = 24; x <= 139; x++) {
      const isLeft = x <= 35, isRight = x >= 128;
      if (isLeft || isRight) {
        let v = (isLeft ? 0.62 - (x - 24) / 11 * 0.24 : 0.42 - (139 - x) / 11 * 0.18) + grain(x, y, false);
        if (x === 25) v = 0.85;
        if (x === 138) v = 0.18;
        setB(x, y, rWood[dIdx(v, rWood.length, x, y)]);
      } else {
        // Horizontal dark back planks with seam lines & subtle AO under awning/shelves
        const plank = (y - 38) % 14;
        let v = 0.42 + (Math.floor((y - 38) / 14) % 2) * 0.16 + grain(x, y, true) * 0.8;
        if (plank === 0) v = 0.04;
        else if (plank === 1) v += 0.12;
        if (y < 60) v -= (60 - y) / 22 * 0.28; // cast shadow from awning
        setB(x, y, rBack[dIdx(v, rBack.length, x, y)]);
      }
    }
  }

  // Two thick beveled wooden target shelves
  for (const sy of [88, 127]) {
    for (let y = sy; y <= sy + 11; y++) {
      for (let x = 31; x <= 132; x++) {
        const ny = (y - sy) / 11;
        let v = y === sy ? 0.88 : y <= sy + 4 ? 0.66 - ny * 0.18 : 0.36 - ny * 0.16;
        v += grain(x, y, true);
        if (y === sy + 11) v = 0.10;
        setB(x, y, rWood[dIdx(v, rWood.length, x, y)]);
      }
    }
  }
  // Lower cabinet apron molding
  for (let y = 138; y <= 144; y++) {
    for (let x = 21; x <= 142; x++) {
      let v = y === 138 ? 0.84 : y >= 143 ? 0.16 : 0.48;
      setB(x, y, rWood[dIdx(v + grain(x, y, true), rWood.length, x, y)]);
    }
  }

  // Red-and-white scalloped striped festival awning on top
  for (let y = 18; y <= 52; y++) {
    const spread = Math.min(11, Math.round((y - 18) * 0.35));
    const xL = 26 - spread, xR = 137 + spread;
    for (let x = xL; x <= xR; x++) {
      const sW = 19;
      const sx = x - 15;
      const stripe = Math.floor(sx / sW) & 1;
      const local = ((sx % sW) + sW) % sW / sW;
      // Scalloped rounded bottom lobes
      if (y > 43) {
        const lobe = Math.sqrt(Math.max(0, 1 - Math.pow((local - 0.5) * 2, 2))) * 8.5;
        if (y > 43 + lobe) continue;
      }
      const puff = Math.sin(local * Math.PI) * 0.22;
      const ny = (y - 18) / 34;
      let v = 0.58 - ny * 0.28 + puff + (hash2(x, y) - 0.5) * 0.03;
      if (y <= 21) v += 0.18;
      if (y > 42) v -= 0.14;
      if (local < 0.06 || local > 0.94) v -= 0.16;
      setB(x, y, (stripe === 0 ? rRed : rWhite)[dIdx(v, (stripe === 0 ? rRed : rWhite).length, x, y)]);
    }
  }

  // Selective colored outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 134 ? outD : y < 28 ? outL : outM;
      }
    }
  }

  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT() {
    for (let y = 12; y < S - 12; y++) {
      const r = y * S;
      for (let x = 12; x < S - 12; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outD;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }

  function drawCan(cx, botY, rCol, tilt = 0) {
    const h = Math.max(8, Math.round(31 * (1 - tilt * 0.72)));
    const half = 11;
    const topY = botY - h + 1;
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / Math.max(1, h);
      for (let x = cx - half; x <= cx + half; x++) {
        const nx = (x - cx) / half;
        const cyl = Math.cos(nx * Math.PI * 0.48) * 0.34 - nx * 0.16;
        if (y <= topY + 2) {
          setT(x, y, rTin[dIdx(0.62 - nx * 0.25, rTin.length, x, y, 0.2)]);
          continue;
        }
        if (h >= 16 && ny >= 0.34 && ny <= 0.60) {
          setT(x, y, rWhite[dIdx(0.56 + cyl, rWhite.length, x, y, 0.22)]);
          continue;
        }
        if (y >= botY - 1) {
          setT(x, y, rTin[dIdx(0.32 + cyl * 0.5, rTin.length, x, y, 0.2)]);
          continue;
        }
        let v = 0.42 + cyl;
        if (Math.abs(nx + 0.42) < 0.14) v += 0.24;
        setT(x, y, rCol[dIdx(v, rCol.length, x, y, 0.28)]);
      }
    }
    // Tilted silver lid visible when knocked backward
    if (tilt > 0.35) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -half + 1; dx <= half - 1; dx++) {
          const d = Math.hypot(dx / (half - 1), dy / 3.2);
          if (d <= 1.0) {
            setT(cx + dx, topY + dy, rTin[dIdx(d > 0.78 ? 0.32 : 0.76 - dx * 0.03, rTin.length, cx + dx, topY + dy, 0.2)]);
          }
        }
      }
    }
    commitT();
  }

  function drawBox(cx, botY, rCol) {
    const x0 = cx - 11, x1 = cx + 11;
    const y0 = botY - 25, y1 = botY;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const isRibbon = Math.abs(x - cx) <= 2 || Math.abs(y - (y0 + 10)) <= 2;
        if (isRibbon) {
          const rv = 0.64 - (x - cx) / 22 * 0.24 - (y - y0) / 26 * 0.18;
          setT(x, y, rGold[dIdx(rv, rGold.length, x, y, 0.24)]);
        } else {
          let v = 0.56 - (x - x0) / 22 * 0.22 - (y - y0) / 26 * 0.20;
          if (y === y0 || x === x0) v = 0.86;
          if (y === y1 || x === x1) v = 0.24;
          setT(x, y, rCol[dIdx(v, rCol.length, x, y, 0.28)]);
        }
      }
    }
    // Cute ribbon bow loops at top of prize box
    for (const side of [-1, 1]) {
      for (let dy = -3; dy <= 1; dy++) {
        for (let dx = 1; dx <= 6; dx++) {
          if (Math.hypot((dx - 3.5) / 2.8, (dy + 1) / 2.1) <= 1.0) {
            setT(cx + side * dx, y0 + dy, rGold[dy < -1 ? 5 : 3]);
          }
        }
      }
    }
    commitT();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Central red can knocked back, wobbles, and springs back upright
    let tilt = 0, wobbleX = 0, pop = false;
    if (t >= 8 && t <= 12) {
      tilt = (t - 8) / 4;
      pop = t <= 10;
    } else if (t > 12 && t <= 22) {
      tilt = 1 - Math.abs(Math.sin((t - 12) * Math.PI / 5)) * 0.22 * Math.exp(-(t - 12) * 0.22);
      wobbleX = Math.round(Math.sin((t - 12) * 2.4) * 2.2);
    } else if (t > 22 && t <= 30) {
      const u = (t - 22) / 8;
      tilt = (1 - u) * (1 - u);
    } else if (t === 7) {
      wobbleX = -2;
    }

    // Top shelf: blue box, HERO RED CAN, gold box
    drawBox(52, 87, rBlue);
    drawCan(82 + wobbleX, 87, rRed, tilt);
    drawBox(112, 87, rGold);

    // Lower shelf: red can, blue box, gold can
    drawCan(52, 126, rRed, 0);
    drawBox(82, 126, rBlue);
    drawCan(112, 126, rGold, 0);

    // Crisp hit starburst right when central can takes impact
    if (pop) {
      const sx = 82, sy = 64;
      const len = 7 + (10 - t) * 2;
      for (let d = -len; d <= len; d++) {
        setD(sx + d, sy, Math.abs(d) <= 3 ? rWhite[4] : rGold[4]);
        setD(sx, sy + d, Math.abs(d) <= 3 ? rWhite[4] : rGold[4]);
        if (Math.abs(d) <= len * 0.65) {
          setD(sx + d, sy + d, rWhite[4]);
          setD(sx + d, sy - d, rWhite[4]);
        }
      }
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 10) setD(sx + dx, sy + dy, rWhite[4]);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shootinggallery_hi;
},
function(){
const skee_ball_hi = (() => {
  // スキーボール台 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.36) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rRed = ramp(["#3f0b18", "#6d1424", "#9e1f30", "#cc2d3a", "#ea4e54", "#ff8482", "#ffc2be"]);
  const rWood = ramp(["#4e2a12", "#78421d", "#a4602a", "#c8803c", "#e4a456", "#f4c87a", "#fce2a8"]);
  const rBlue = ramp(["#143e88", "#226cc6", "#3a98ec", "#86cbff"]);
  const rGrn = ramp(["#145834", "#229652", "#3ec670", "#8cf0a4"]);
  const rYel = ramp(["#92640c", "#d4a01a", "#f8d438", "#fff092"]);
  const rBall = ramp(["#7684a4", "#a8b6d0", "#d4deef", "#eef3fb", "#ffffff"]);
  const rHole = ramp(["#101220", "#1c2038", "#2e3454"]);
  const rGold = ramp(["#c88e1c", "#f6ca42", "#fff4a8"]);
  const outD = hex("#1f1122"), outM = hex("#3a1b2e");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function polyB(pts, shadeFn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = Math.max(8, minY); y <= Math.min(S - 9, maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(8, Math.floor(xs[i])); x <= Math.min(S - 9, Math.ceil(xs[i + 1])); x++) {
          setB(x, y, shadeFn(x, y));
        }
      }
    }
  }

  // Oblique red outer cabinet housing
  polyB([[18, 108], [62, 140], [142, 76], [142, 34], [98, 22], [18, 92]], (x, y) => {
    const v = 0.28 + (140 - y) / 118 * 0.14 - (x - 80) / 120 * 0.10;
    return rRed[dIdx(v, rRed.length, x, y)];
  });
  // Upright rear red target cabinet box
  polyB([[78, 36], [118, 18], [142, 34], [142, 76], [102, 94]], (x, y) => {
    const v = 0.32 - (x - 110) / 60 * 0.14 - (y - 50) / 80 * 0.12;
    return rRed[dIdx(v, rRed.length, x, y)];
  });
  // Glossy red top rim of target hood
  polyB([[80, 38], [118, 22], [140, 35], [140, 74], [102, 90], [80, 74]], (x, y) => {
    const v = 0.56 - (y - 22) / 68 * 0.22 + (x < 110 ? 0.10 : -0.10);
    return rRed[dIdx(v, rRed.length, x, y)];
  });

  // Slanted wooden concentric scoring target deck
  const tx = 109, ty = 54;
  for (let y = 30; y <= 80; y++) {
    for (let x = 77; x <= 137; x++) {
      const dx = (x - tx) / 23.5;
      const dy = (y - ty) / 19.5;
      const r = Math.hypot(dx, dy);
      if (r > 1.15) continue;
      const shade = 0.62 - dy * 0.22 - dx * 0.14;
      let c;
      if (r > 1.02) c = rWood[dIdx(shade - 0.14, rWood.length, x, y)];
      else if (Math.abs(r - 1.02) < 0.035 || Math.abs(r - 0.84) < 0.035 || Math.abs(r - 0.66) < 0.035 || Math.abs(r - 0.48) < 0.035 || Math.abs(r - 0.28) < 0.035) c = outD;
      else if (r > 0.84) c = rBlue[dIdx(shade + 0.12, rBlue.length, x, y, 0.26)];
      else if (r > 0.66) c = rGrn[dIdx(shade + 0.12, rGrn.length, x, y, 0.26)];
      else if (r > 0.48) c = rYel[dIdx(shade + 0.14, rYel.length, x, y, 0.26)];
      else if (r > 0.28) c = rRed[dIdx(shade + 0.14, rRed.length, x, y, 0.26)];
      else c = rHole[dIdx(r * 1.4, rHole.length, x, y, 0.2)];
      setB(x, y, c);
    }
  }

  // Long oblique varnished maple wood alley lane leading upward to target deck
  for (let s = 0; s <= 160; s++) {
    const u = s / 160;
    const xL = 24 + u * 60;
    const yL = 94 - u * 29;
    const xR = 57 + u * 54;
    const yR = 120 - u * 33;
    for (let k = 0; k <= 64; k++) {
      const v = k / 64;
      const wx = Math.round(xL + v * (xR - xL));
      const wy = Math.round(yL + v * (yR - yL));
      const plank = Math.floor(v * 7);
      let l = (plank & 1) ? 0.66 : 0.56;
      if (Math.abs(v * 7 - Math.round(v * 7)) < 0.08) l = 0.28;
      if (v < 0.08 || v > 0.92) l = 0.24;
      // Smooth wood grain streaks along lane
      l += Math.sin((v * 28 + Math.sin(u * 10 + plank) * 0.7)) * 0.05;
      // Glossy ramp jump sheen near upper end
      if (u > 0.77 && u < 0.89) l += 0.24 * Math.sin(((u - 0.77) / 0.12) * Math.PI);
      l += (hash2(wx, wy) - 0.5) * 0.03;
      const col = rWood[dIdx(l, rWood.length, wx, wy)];
      setB(wx, wy, col);
      setB(wx, wy + 1, col);
    }
  }

  // Raised glossy red bumper side rails flanking lane
  polyB([[20, 92], [82, 60], [84, 65], [22, 98]], (x, y) => rRed[dIdx(0.76 - (x - 20) / 80 * 0.18, rRed.length, x, y)]);
  polyB([[20, 98], [82, 66], [82, 73], [20, 105]], (x, y) => rRed[dIdx(0.32, rRed.length, x, y)]);
  polyB([[60, 120], [113, 85], [115, 92], [62, 127]], (x, y) => rRed[dIdx(0.74 - (x - 60) / 80 * 0.16, rRed.length, x, y)]);
  polyB([[62, 127], [115, 92], [115, 100], [62, 136]], (x, y) => rRed[dIdx(0.26, rRed.length, x, y)]);

  // Front red kickplate face + recessed dark ball return slot
  polyB([[22, 98], [62, 127], [62, 139], [22, 110]], (x, y) => rRed[dIdx(0.50 - (y - 98) / 40 * 0.22, rRed.length, x, y)]);
  polyB([[27, 106], [56, 127], [56, 132], [27, 111]], (x, y) => rHole[0]);

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 106 ? outD : outM;
      }
    }
  }

  function drawBall(cx, cy, r) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const ir = Math.ceil(r) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r && d <= r + 1.1) setD(ix + dx, iy + dy, outD);
      }
    }
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let v = 0.68 - (dx / r) * 0.30 - (dy / r) * 0.34;
        if (Math.hypot(dx + r * 0.35, dy + r * 0.35) < r * 0.28) v = 1.0;
        setD(ix + dx, iy + dy, rBall[dIdx(v, rBall.length, ix + dx, iy + dy, 0.22)]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Pulsing golden glow halo inside red bullseye ring when scored
    if (t >= 23 && t <= 32) {
      for (let y = ty - 11; y <= ty + 11; y++) {
        for (let x = tx - 12; x <= tx + 12; x++) {
          const r = Math.hypot((x - tx) / 10.6, (y - ty) / 9.2);
          if (r > 0.62 && r < 0.96 && ((x + y + t) & 1) === 0) setD(x, y, rGold[1]);
        }
      }
    }

    // White ball rolls up alley -> arcs into center red ring -> returns down side
    let bx = 42, by = 102, br = 6.5;
    if (t <= 16) {
      const u = t / 16;
      bx = 42 + u * 51;
      by = 102 - u * 29;
      br = 6.8 - u * 0.9;
    } else if (t <= 26) {
      const u = (t - 16) / 10;
      bx = 93 + u * 16;
      by = 73 - u * 19 - Math.sin(u * Math.PI) * 20;
      br = u > 0.68 ? 4.8 : 5.8;
    } else if (t <= 32) {
      const u = (t - 26) / 6;
      if (u < 0.35) drawBall(tx, ty, 4.4);
      // Twinkle star sparks
      const len = t % 2 === 0 ? 5 : 3;
      for (let d = -len; d <= len; d++) {
        setD(tx + d, ty - 7, rGold[2]);
        setD(tx, ty - 7 + d, rBall[4]);
      }
      bx = -20;
    } else {
      const u = (t - 32) / 15;
      bx = 102 - u * 60;
      by = 86 + u * 31 - Math.abs(Math.sin(u * Math.PI * 2)) * 4.5;
      br = 5.5 + u * 1.1;
    }
    if (bx > 0) {
      // Soft contact shadow directly under rolling ball
      if (t <= 16 || t > 32) {
        for (let dx = -5; dx <= 5; dx++) setD(Math.round(bx) + dx, Math.round(by + br), outD);
      }
      drawBall(bx, by, br);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return skee_ball_hi;
},
function(){
const balloondartbooth_hi = (() => {
  // 風船割りダーツ盤 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.38) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWood = ramp(["#3a1f10", "#5d341b", "#824b26", "#a86834", "#cb8848", "#e5ac66", "#f5cf92"]);
  const rNavy = ramp(["#111834", "#1b2750", "#283970", "#385094", "#4d6bb8"]);
  const rGold = ramp(["#6a400b", "#aa6e18", "#e4aa2e", "#ffdc6c", "#fff5be"]);
  const bRamps = {
    r: ramp(["#580e1c", "#92182a", "#d02a38", "#f05058", "#ff8e8c", "#ffd8d6", "#ffffff"]),
    y: ramp(["#764b06", "#b67e0e", "#e6b41c", "#fcd838", "#ffea7c", "#fff8cc", "#ffffff"]),
    b: ramp(["#103e74", "#1a68b2", "#2e96dc", "#5cc2f8", "#a4e0ff", "#ddf6ff", "#ffffff"]),
    p: ramp(["#6c1c48", "#a8326e", "#df5896", "#f584b6", "#ffb8d6", "#ffe4f0", "#ffffff"]),
  };
  const outD = hex("#181226"), outM = hex("#2e2038"), outL = hex("#583834");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function grain(x, y, horiz) {
    const u = horiz ? x : y, v = horiz ? y : x;
    return Math.sin(v * 0.65 + Math.sin(u * 0.14) * 1.4) * 0.08 + (hash2(x, y) - 0.5) * 0.04;
  }

  // Thick wooden carnival frame with beveled mitred corners
  for (let y = 20; y <= 143; y++) {
    for (let x = 20; x <= 143; x++) {
      const dx = Math.max(0, 23 - x, x - 140);
      const dy = Math.max(0, 23 - y, y - 140);
      if (Math.hypot(dx, dy) > 3.5) continue;
      const inBoard = x >= 31 && x <= 132 && y >= 31 && y <= 132;
      if (!inBoard) {
        const top = y < 31 && (x - 20) <= (143 - y) && (143 - x) <= (143 - y) ? true : y < 31;
        const left = x < 31;
        const horiz = y < 31 || y > 132;
        let v = (y < 31 ? 0.72 : y > 132 ? 0.28 : x < 31 ? 0.64 : 0.34) + grain(x, y, horiz);
        if (y === 20 || x === 20) v = 0.88;
        if (y === 143 || x === 143) v = 0.14;
        if (y === 30 || x === 30) v = 0.20;
        if (y === 133 || x === 133) v = 0.68;
        setB(x, y, rWood[dIdx(v, rWood.length, x, y)]);
      } else {
        // Deep navy planked board backdrop with subtle vignette & peg dots
        const plank = (y - 31) % 34;
        const nx = (x - 81.5) / 51, ny = (y - 81.5) / 51;
        let v = 0.56 - Math.hypot(nx, ny) * 0.26 + grain(x, y, true) * 0.6;
        if (plank === 0 && y > 31) v = 0.06;
        else if (plank === 1 && y > 32) v += 0.12;
        if (y <= 34 || x <= 34) v -= 0.16; // recessed shadow from wood frame
        setB(x, y, rNavy[dIdx(v, rNavy.length, x, y)]);
      }
    }
  }

  // Brass corner nailheads on wooden frame
  for (const [cx, cy] of [[25, 25], [138, 25], [25, 138], [138, 138]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          setB(cx + dx, cy + dy, rGold[dx + dy < 0 ? 4 : dx + dy > 1 ? 0 : 2]);
        }
      }
    }
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = (y > 130 || x > 135) ? outD : y < 26 ? outL : outM;
      }
    }
  }

  function drawBalloon(cx, cy, scale, pal) {
    const rx = 12.2 * scale, ry = 14.0 * scale;
    if (rx < 2.2) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const irx = Math.ceil(rx) + 2, iry = Math.ceil(ry) + 4;
    // Soft cast shadow on navy board directly behind bottom-right of balloon
    for (let dy = -iry + 4; dy <= iry; dy++) {
      for (let dx = -irx + 4; dx <= irx + 3; dx++) {
        const ex = (dx - 3) / rx, ey = (dy - 4) / ry;
        if (ex * ex + ey * ey <= 0.92) setD(ix + dx, iy + dy, rNavy[0]);
      }
    }
    // Tied rubber knot at bottom
    if (scale > 0.45) {
      const ky = iy + Math.round(ry) + 1;
      for (let dx = -3; dx <= 3; dx++) {
        setD(ix + dx, ky, Math.abs(dx) === 3 ? outD : pal[dx < 0 ? 2 : 1]);
        setD(ix + dx, ky + 1, Math.abs(dx) >= 2 ? outD : pal[0]);
      }
    }
    // Glossy translucent latex balloon body with crisp specular highlight
    for (let dy = -iry; dy <= iry; dy++) {
      for (let dx = -irx; dx <= irx; dx++) {
        const ex = dx / rx;
        const ey = (dy + (dy > 0 ? 0.5 : 0)) / (ry * (dy > 0 ? 1.08 : 0.96));
        const d = ex * ex + ey * ey;
        if (d > 1.0) {
          if (d <= 1.18) setD(ix + dx, iy + dy, outD);
          continue;
        }
        const nz = Math.sqrt(Math.max(0, 1 - d));
        let v = 0.42 - ex * 0.28 - ey * 0.30 + nz * 0.28;
        // Subtle bounce rim glow along bottom-right curvature
        if (d > 0.72 && ex + ey > 0.2) v += 0.14;
        // Glossy oval glint reflection
        if (Math.hypot((ex + 0.36) * 1.4, (ey + 0.38) * 1.0) < 0.28) v = 1.0;
        else if (Math.hypot(ex + 0.22, ey + 0.14) < 0.12) v = 0.92;
        setD(ix + dx, iy + dy, pal[dIdx(v, pal.length, ix + dx, iy + dy, 0.26)]);
      }
    }
  }

  function drawPop(cx, cy, age) {
    const pal = bRamps.y;
    const rad = age === 0 ? 18 : age === 1 ? 23 : 15;
    if (age <= 1) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + age * 0.16;
        const len = i % 2 === 0 ? rad : rad * 0.62;
        for (let s = 0; s <= len; s += 0.7) {
          const px = Math.round(cx + Math.cos(a) * s);
          const py = Math.round(cy + Math.sin(a) * s);
          const c = s < len * 0.65 ? pal[6] : pal[4];
          setD(px, py, c);
          if (s < len * 0.45) { setD(px + 1, py, c); setD(px, py + 1, c); }
        }
      }
      if (age === 0) {
        for (let dy = -7; dy <= 7; dy++) {
          for (let dx = -7; dx <= 7; dx++) {
            if (dx * dx + dy * dy <= 52) setD(cx + dx, cy + dy, pal[6]);
          }
        }
      }
    }
    // Flying yellow latex shreds
    const dist = 9 + age * 5.0;
    const angles = [0.35, 1.25, 2.25, 3.55, 4.85, 5.65];
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      const sx = Math.round(cx + Math.cos(a) * dist);
      const sy = Math.round(cy + Math.sin(a) * dist + age * 1.4);
      setD(sx, sy, pal[3]); setD(sx + 1, sy, pal[4]);
      if (age < 3) { setD(sx, sy + 1, pal[2]); setD(sx - 1, sy, pal[1]); }
    }
  }

  const grid = [
    ["r", "b", "p"],
    ["p", "y", "r"],
    ["b", "r", "p"]
  ];
  const cols = [52, 82, 112];
  const rows = [52, 81, 110];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Center yellow balloon swells -> pops into starburst -> regrows
    let centerScale = 1.0, popAge = -1;
    if (t >= 7 && t <= 11) centerScale = 1.0 + (t - 7) * 0.055;
    else if (t >= 12 && t <= 17) { centerScale = 0; popAge = t - 12; }
    else if (t >= 18 && t <= 22) centerScale = 0;
    else if (t >= 23 && t <= 29) {
      const u = (t - 23) / 6;
      centerScale = 0.28 + u * 0.80 - (u > 0.7 ? (u - 0.7) * 0.22 : 0);
    }

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const bob = Math.round(Math.sin((t / N) * Math.PI * 2 + idx * 0.8) * 1.5);
        const cx = cols[c], cy = rows[r] + bob;
        if (idx === 4) {
          // Small peg hole on board behind center balloon
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (dx * dx + dy * dy <= 4) setD(82 + dx, 81 + dy, outD);
            }
          }
          if (centerScale > 0) drawBalloon(cx, cy, centerScale, bRamps.y);
          else if (popAge >= 0) drawPop(82, 81, popAge);
        } else {
          drawBalloon(cx, cy, 0.94, bRamps[grid[r][c]]);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return balloondartbooth_hi;
},
function(){
const teacupride_hi = (() => {
  // 回転ティーカップ遊具 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rPorc = ramp(["#7682a4", "#9aa6c6", "#bec8e0", "#dce2f2", "#f2f5fc", "#ffffff"]);
  const rInner = ramp(["#5c6688", "#7a85a8", "#9ea9c6", "#c4cde2", "#e2e7f4"]);
  const rPink = ramp(["#742048", "#ae346c", "#de5892", "#f588b6", "#ffc2dc", "#ffe8f2"]);
  const rGold = ramp(["#643c0b", "#9e6616", "#d89c24", "#f8c842", "#ffe686", "#fff8cc"]);
  const rBase = ramp(["#25346e", "#3a4f98", "#5672c6", "#809ee4", "#b2caf8", "#e2eeff"]);
  const outD = hex("#22142e"), outM = hex("#3e264c");

  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outC;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const spin = (t / N) * Math.PI * 2;
    const tilt = Math.sin(spin * 2) * 3.8;
    const cx = 82;

    // Circular rotating turntable floor platform with brass edge ring
    for (let y = 96; y <= 143; y++) {
      for (let x = 22; x <= 142; x++) {
        const dBot = Math.hypot((x - cx) / 58, (y - 122) / 19.5);
        const dTop = Math.hypot((x - cx) / 58, (y - 114) / 18.0);
        if (dBot > 1.0 && dTop > 1.0) continue;
        if (dTop <= 1.0) {
          if (dTop > 0.87) {
            const v = 0.68 - (x - cx) / 58 * 0.28 - (y - 114) / 18 * 0.16;
            setT(x, y, rGold[dIdx(v, rGold.length, x, y, 0.26)]);
          } else {
            const v = 0.72 - dTop * 0.28 - (x - cx) / 120 * 0.12;
            setT(x, y, rBase[dIdx(v, rBase.length, x, y, 0.30)]);
          }
        } else {
          const v = 0.28 - (x - cx) / 110 * 0.14;
          setT(x, y, rBase[dIdx(v, rBase.length, x, y, 0.26)]);
        }
      }
    }
    commitT(outD);

    // Chasing specular edge lights along turntable skirt
    for (let i = 0; i < 6; i++) {
      const a = spin + i * (Math.PI / 3);
      if (Math.sin(a) > -0.25) {
        const lx = Math.round(cx + Math.cos(a) * 52);
        const ly = Math.round(118 + Math.sin(a) * 14.5);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4.5) {
              setD(lx + dx, ly + dy, i % 2 === 0 ? rGold[dx + dy < 0 ? 5 : 3] : rPink[4]);
            }
          }
        }
      }
    }

    const handleA = spin + 0.3;
    const hCos = Math.cos(handleA), hSin = Math.sin(handleA);
    function drawHandle() {
      const hx = cx + hCos * 41.5;
      const hy = 77 + hSin * 6 + tilt * hCos * 0.5;
      const side = hCos >= 0 ? 1 : -1;
      for (let a = -Math.PI * 0.48; a <= Math.PI * 0.48; a += 0.05) {
        const ox = hx + Math.cos(a) * 15 * side;
        const oy = hy + Math.sin(a) * 19;
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > 3.9) continue;
            const v = 0.68 - (dx * side + dy) * 0.09 - (d / 4) * 0.14;
            setT(Math.round(ox + dx), Math.round(oy + dy), rPink[dIdx(v, rPink.length, Math.round(ox + dx), Math.round(oy + dy), 0.24)]);
          }
        }
      }
      commitT(outM);
    }

    if (hSin < 0) drawHandle();

    // Plump glossy porcelain teacup body with scrolling pink 5-petal flowers
    const topY = 50 + tilt * 0.35;
    const botY = 113;
    for (let y = Math.round(topY); y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const hw = 44.5 * Math.sqrt(Math.max(0.18, 1 - Math.pow(v, 1.85) * 0.62));
      const shift = Math.round(tilt * (0.5 - v));
      for (let x = Math.round(cx - hw) + shift; x <= Math.round(cx + hw) + shift; x++) {
        const nx = (x - (cx + shift)) / Math.max(1, hw);
        let l = 0.68 - nx * 0.34 - v * 0.16;
        if (nx < -0.52 && v < 0.72) l += 0.22; // ceramic gloss highlight band
        let c = rPorc[dIdx(l, rPorc.length, x, y)];
        if (v > 0.87) {
          c = rPink[dIdx(0.58 - nx * 0.28, rPink.length, x, y)];
        } else if (v < 0.08) {
          c = rGold[dIdx(0.68 - nx * 0.28, rGold.length, x, y, 0.25)];
        } else if (v > 0.24 && v < 0.74) {
          const theta = Math.asin(clamp(nx, -1, 1)) + spin;
          const wrap = ((theta / (Math.PI * 2) * 5) % 1 + 1) % 1;
          const fu = (wrap - 0.5) * 1.0;
          const fv = (v - 0.49) / 0.24;
          const fd = Math.hypot(fu * 2.25, fv * 1.15);
          if (fd < 0.25) c = rGold[dIdx(0.75 - nx * 0.22, rGold.length, x, y, 0.2)];
          else if (fd < 0.74) {
            const pAng = Math.atan2(fv, fu * 2.25);
            const petals = 0.57 + 0.17 * Math.cos(pAng * 5);
            if (fd < petals) c = rPink[dIdx(0.64 - nx * 0.28 - fd * 0.18, rPink.length, x, y, 0.28)];
          }
          if (Math.hypot((wrap - 0.05) * 2.8, (v - 0.52) * 2.2) < 0.14) c = rPink[4];
        }
        setT(x, y, c);
      }
    }
    commitT(outM);

    // Inner hollow oval opening of teacup with subtle depth shading
    const cupCx = cx + Math.round(tilt * 0.45);
    const rimY = Math.round(topY) + 2;
    for (let y = rimY - 15; y <= rimY + 15; y++) {
      for (let x = cupCx - 43; x <= cupCx + 43; x++) {
        const d = Math.hypot((x - cupCx) / 42.5, (y - rimY) / 14.0);
        if (d > 1.0) continue;
        if (d > 0.88) {
          setD(x, y, rGold[dIdx(y < rimY ? 0.78 : 0.56, rGold.length, x, y, 0.2)]);
        } else if (d > 0.82) {
          setD(x, y, outM);
        } else {
          const iv = 0.52 + (y - rimY) / 28 - d * 0.14;
          setD(x, y, rInner[dIdx(iv, rInner.length, x, y, 0.28)]);
        }
      }
    }

    // Center metallic steering pole & spinning round yellow wheel
    for (let y = rimY - 18; y <= rimY + 3; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        setD(cupCx + dx, y, rInner[dx < 0 ? 4 : dx > 1 ? 0 : 2]);
      }
    }
    const wy = rimY - 18;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx / 15.5, dy / 6.0);
        if (d <= 1.0 && d >= 0.46) {
          const v = 0.68 - dy * 0.08 - (dx / 16) * 0.14;
          setT(cupCx + dx, wy + dy, rGold[dIdx(v, rGold.length, cupCx + dx, wy + dy, 0.24)]);
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      const sa = spin * 2 + i * (Math.PI * 2 / 3);
      for (let s = 0; s <= 12; s++) {
        const k = s / 12;
        setT(Math.round(cupCx + Math.cos(sa) * k * 14), Math.round(wy + Math.sin(sa) * k * 5.2), rGold[2]);
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx / 16 + dy * dy / 9 <= 1.0) setT(cupCx + dx, wy + dy, rGold[dy < 0 ? 5 : 3]);
      }
    }
    commitT(outD);

    if (hSin >= 0) drawHandle();

    // Sparkling golden glint chasing around teacup rim
    const sparkA = spin + 1.1;
    if (Math.sin(sparkA) > -0.3) {
      const sx = Math.round(cupCx + Math.cos(sparkA) * 40);
      const sy = Math.round(rimY + Math.sin(sparkA) * 12);
      for (let d = -5; d <= 5; d++) {
        setD(sx + d, sy, Math.abs(d) < 2 ? rPorc[5] : rGold[4]);
        setD(sx, sy + d, Math.abs(d) < 2 ? rPorc[5] : rGold[4]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return teacupride_hi;
},
function(){
const pirateshipride_hi = (() => {
  // バイキング海賊船遊具 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.36) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rRed = ramp(["#420d1b", "#721626", "#a82132", "#d43340", "#ee5a5e", "#ff908c"]);
  const rWood = ramp(["#2e160c", "#4e2614", "#72391d", "#9a5228", "#be7238", "#dc9450", "#f0ba74"]);
  const rGold = ramp(["#5a340b", "#965f16", "#cf8e20", "#f4be36", "#ffe276", "#fff6c8"]);
  const rSteel = ramp(["#3f4862", "#687492", "#96a4c2", "#c8d4e8", "#edf3fc", "#ffffff"]);
  const rBase = ramp(["#1e243a", "#303a58", "#48567c", "#6878a2", "#90a0c4"]);
  const outD = hex("#1f1122"), outM = hex("#3a1b2e");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(tCol, tOcc, outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          tCol[i] = outC;
          if (tOcc) tOcc[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) {
        tCol[i] = tmpCol[i];
        if (tOcc) tOcc[i] = 1;
        tmpOcc[i] = 0;
      }
    }
  }
  function thickRedLeg(x0, y0, x1, y1, rad, isLeft) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      const ir = Math.ceil(rad);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy > rad * rad) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          let v = (isLeft ? 0.68 : 0.42) - (dx / rad) * 0.28;
          if (s % 18 === 0) v -= 0.14; // subtle structural collar band
          setT(px, py, rRed[dIdx(v, rRed.length, px, py, 0.28)]);
        }
      }
    }
  }

  // Heavy ground slate base deck
  for (let y = 128; y <= 142; y++) {
    for (let x = 28; x <= 136; x++) {
      const ny = (y - 128) / 14;
      let v = y === 128 ? 0.88 : 0.56 - ny * 0.42;
      if (x < 34 || x > 130) v -= 0.12;
      setT(x, y, rBase[dIdx(v + (hash2(x, y) - 0.5) * 0.04, rBase.length, x, y)]);
    }
  }
  commitT(baseCol, baseOcc, outD);

  // Two sturdy red A-frame tower pillars
  thickRedLeg(82, 34, 38, 130, 4.4, true);
  thickRedLeg(82, 34, 126, 130, 4.4, false);
  commitT(baseCol, baseOcc, outM);

  baseOut.set(baseCol);
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (!baseOcc[i] && (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S])) {
        baseOut[i] = y > 128 ? outD : outM;
      }
    }
  }

  const L = 74;
  const pivX = 82, pivY = 34;

  function shipPixel(lx, ly, sx, sy) {
    const ax = Math.abs(lx);
    if (ax > 49) return 0;
    let topEdge = -10.5;
    if (ax > 25) topEdge = -10.5 - Math.pow((ax - 25) / 24, 1.35) * 22.0;
    const botEdge = 18.8 - Math.pow(ax / 49, 1.85) * 37.0;
    if (ly < topEdge || ly > botEdge) return 0;

    // Carved gold dragon-head prow/stern finials
    if (ax > 40) {
      const v = 0.68 - (ly - topEdge) / 14 * 0.28;
      return rGold[dIdx(v, rGold.length, sx, sy, 0.22)];
    }
    // Gilded upper railing gunwale trim
    if (ly < topEdge + 3.8) {
      const v = 0.72 - (lx / 50) * 0.18;
      return rGold[dIdx(v, rGold.length, sx, sy, 0.24)];
    }
    if (ly < topEdge + 6.0) return rWood[0];
    // Ornate round golden shields along upper hull waist
    if (ax < 34 && Math.abs(ly + 1.0) < 3.6) {
      const slot = ((ax % 12.5) - 6.25);
      const sd = Math.hypot(slot, ly + 1.0);
      if (sd < 3.2) return rGold[sd < 1.2 ? 5 : sd > 2.4 ? 1 : 3];
    }
    // Layered clinker wooden hull planks with horizontal seams & curved shading
    const depth = (ly - topEdge) / Math.max(1, botEdge - topEdge);
    let v = 0.62 - depth * 0.36 - (lx / 60) * 0.10 + Math.sin(ly * 1.1) * 0.08;
    if (Math.abs(ly - 2.2) < 0.8 || Math.abs(ly - 9.2) < 0.8 || Math.abs(ly + 5.2) < 0.7) v = 0.06;
    if (ly > botEdge - 4.0) v = 0.16;
    v += (hash2(Math.round(lx), Math.round(ly)) - 0.5) * 0.05;
    return rWood[dIdx(v, rWood.length, sx, sy)];
  }

  function thickSteel(x0, y0, x1, y1) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) {
            setT(Math.round(cx + dx), Math.round(cy + dy), rSteel[dx + dy < 0 ? 4 : dx + dy > 0 ? 1 : 3]);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Wide smooth Viking pendulum arc staying well inside margins
    const theta = 0.64 * Math.sin((t / N) * Math.PI * 2);
    const cosT = Math.cos(theta), sinT = Math.sin(theta);

    // Twin steel suspension arms + mid cross-brace
    const hLx = pivX + (-21) * cosT - (L - 7) * sinT;
    const hLy = pivY + (-21) * sinT + (L - 7) * cosT;
    const hRx = pivX + (21) * cosT - (L - 7) * sinT;
    const hRy = pivY + (21) * sinT + (L - 7) * cosT;
    thickSteel(pivX, pivY, hLx, hLy);
    thickSteel(pivX, pivY, hRx, hRy);
    const mLx = pivX + (-13.5) * cosT - 44 * sinT;
    const mLy = pivY + (-13.5) * sinT + 44 * cosT;
    const mRx = pivX + (13.5) * cosT - 44 * sinT;
    const mRy = pivY + (13.5) * sinT + 44 * cosT;
    thickSteel(mLx, mLy, mRx, mRy);
    commitT(data, null, outD);

    // Inverse-mapped rotated wooden Viking ship hull
    const shipCx = pivX - L * sinT;
    const shipCy = pivY + L * cosT;
    for (let y = Math.floor(shipCy - 55); y <= Math.ceil(shipCy + 55); y++) {
      for (let x = Math.floor(shipCx - 60); x <= Math.ceil(shipCx + 60); x++) {
        const dx = x - pivX, dy = y - pivY;
        const lx = dx * cosT + dy * sinT;
        const ly = -dx * sinT + dy * cosT - L;
        const c = shipPixel(lx, ly, x, y);
        if (c) setT(x, y, c);
      }
    }
    commitT(data, null, outD);

    // Front golden pivot axle wheel & red hub ring
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 11.8) continue;
        const px = pivX + dx, py = pivY + dy;
        if (d > 8.2) {
          setT(px, py, rRed[dIdx(0.62 - (dx + dy) * 0.04, rRed.length, px, py, 0.24)]);
        } else {
          let v = 0.68 - (dx + dy) * 0.05;
          if (Math.hypot(dx + 2.5, dy + 2.5) < 2.1) v = 1.0;
          setT(px, py, rGold[dIdx(v, rGold.length, px, py, 0.22)]);
        }
      }
    }
    commitT(data, null, outD);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pirateshipride_hi;
},
function(){
const droptower_hi = (() => {
  // フリーフォール塔 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rWhite = ramp(["#5a6484", "#828ead", "#aab6d0", "#cdd6e8", "#e8edf7", "#ffffff"]);
  const rRed = ramp(["#4e0f1e", "#841828", "#be2634", "#e44048", "#ff7c7a", "#ffc6c2"]);
  const rGold = ramp(["#5c380a", "#9c6416", "#dca226", "#f8cc40", "#ffe684", "#fff6cc"]);
  const rRail = ramp(["#151a2e", "#242c4c", "#3a466e", "#566694", "#7e90be"]);
  const rWind = ramp(["#5cb8f8", "#a8e0ff", "#e8f8ff", "#ffffff"]);
  const outD = hex("#1b132b"), outM = hex("#322244");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function lineB(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      for (let oy = -w; oy <= w; oy++) {
        for (let ox = -w; ox <= w; ox++) {
          if (Math.abs(ox) + Math.abs(oy) <= w) setB(x0 + ox, y0 + oy, c);
        }
      }
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  const cx = 82;

  // Heavy multi-tier steel base pedestal platform
  for (let y = 135; y <= 148; y++) {
    for (let x = 40; x <= 124; x++) {
      let v = y === 135 ? 0.85 : 0.44 - (y - 135) / 13 * 0.30;
      if (x > 115) v -= 0.14;
      setB(x, y, rRail[dIdx(v, rRail.length, x, y)]);
    }
  }
  for (let y = 128; y <= 135; y++) {
    for (let x = 47; x <= 117; x++) {
      const v = y === 128 ? 0.90 : 0.56 - (y - 128) / 7 * 0.24;
      setB(x, y, rRail[dIdx(v, rRail.length, x, y)]);
    }
  }
  // Red decorative bumper stripe on pedestal
  for (let y = 139; y <= 143; y++) {
    for (let x = 50; x <= 114; x++) {
      setB(x, y, rRed[dIdx(0.64 - (y - 139) / 4 * 0.28, rRed.length, x, y)]);
    }
  }

  // Tall central steel track guide core
  for (let y = 32; y <= 128; y++) {
    for (let x = 75; x <= 89; x++) {
      const nx = (x - 82) / 7;
      let v = 0.26 - nx * 0.14;
      if (Math.abs(x - 78) <= 0 || Math.abs(x - 86) <= 0) v = 0.72;
      if (Math.abs(x - 82) <= 1) v = 0.10;
      setB(x, y, rRail[dIdx(v, rRail.length, x, y, 0.22)]);
    }
  }

  // Red & white alternating steel lattice bays with crisp X cross-bracing
  const bays = 6;
  const bayH = 16;
  for (let b = 0; b < bays; b++) {
    const y0 = 32 + b * bayH;
    const isRed = (b & 1) === 0;
    const pal = isRed ? rRed : rWhite;
    // Diagonal X braces
    lineB(68, y0, 96, y0 + bayH, pal[2], 1);
    lineB(96, y0, 68, y0 + bayH, pal[3], 1);
    // Horizontal bay tie girder
    for (let x = 66; x <= 98; x++) {
      setB(x, y0, pal[4]);
      setB(x, y0 + 1, pal[2]);
      setB(x, y0 + 2, pal[1]);
    }
  }
  // Vertical outer lattice columns with cylindrical highlight
  for (let y = 31; y <= 129; y++) {
    const seg = Math.floor((y - 32) / bayH) & 1;
    const pal = seg === 0 ? rRed : rWhite;
    for (let dx = 0; dx < 5; dx++) {
      const vL = dx === 0 ? 0.22 : dx === 1 ? 0.88 : dx === 2 ? 0.68 : 0.42;
      const vR = dx === 0 ? 0.56 : dx === 1 ? 0.72 : dx === 2 ? 0.44 : 0.18;
      setB(65 + dx, y, pal[dIdx(vL, pal.length, 65 + dx, y, 0.2)]);
      setB(94 + dx, y, pal[dIdx(vR, pal.length, 94 + dx, y, 0.2)]);
    }
  }

  // Red-and-white striped carnival domed crown cap at top
  for (let y = 17; y <= 31; y++) {
    const u = (y - 17) / 14;
    const hw = Math.round(5 + Math.sqrt(Math.max(0, u)) * 18);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const stripe = Math.floor((x - (cx - 24)) / 9) & 1;
      const pal = stripe === 0 ? rRed : rWhite;
      let v = 0.68 - (x - cx) / Math.max(1, hw) * 0.24 - u * 0.20;
      if (y === 31) v = 0.16;
      setB(x, y, pal[dIdx(v, pal.length, x, y, 0.28)]);
    }
  }
  // Golden beacon spire
  for (let y = 11; y <= 16; y++) {
    const hw = y < 14 ? 1 : 2;
    for (let x = cx - hw; x <= cx + hw; x++) setB(x, y, rGold[x < cx ? 5 : 3]);
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 128 ? outD : outM;
      }
    }
  }

  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outC;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Beacon twinkle pulse during peak hold
    if (t >= 24 && t <= 31 && (t & 1) === 0) {
      for (let d = -5; d <= 5; d++) {
        setD(cx + d, 11, rGold[5]);
        if (Math.abs(d) <= 3) setD(cx, 11 + d, rWhite[5]);
      }
    }

    // Slow climb (0..23), pause at top (24..31), thrilling rapid free-fall (32..38), brake bounce (39..47)
    const botY = 120, topY = 44;
    let ringY = botY, dropping = false;
    if (t <= 23) ringY = botY - (t / 23) * (botY - topY);
    else if (t <= 31) ringY = topY;
    else if (t <= 38) {
      const u = (t - 32) / 6;
      ringY = topY + u * u * (botY - topY);
      dropping = u > 0.25;
    } else {
      const u = (t - 38) / 9;
      ringY = botY - Math.sin(u * Math.PI) * 8.0 * (1 - u);
    }
    const ry = Math.round(ringY);

    // Crisp upward cyan wind streaks during free-fall drop
    if (dropping) {
      for (const [sx, len] of [[44, 30], [56, 20], [108, 20], [120, 30]]) {
        for (let dy = 0; dy < len; dy++) {
          const py = ry - 8 - dy;
          if (py < 30) break;
          setD(sx, py, rWind[dIdx(1 - dy / len, rWind.length, sx, py, 0.2)]);
          if (dy < len * 0.45) setD(sx + 1, py, rWind[2]);
        }
      }
    }

    // Back rim of circular yellow passenger seat gondola
    for (let dx = -34; dx <= 34; dx++) {
      const dy = Math.round(-Math.sqrt(Math.max(0, 1 - (dx / 34) ** 2)) * 5.5);
      if (Math.abs(dx) > 16) {
        setT(cx + dx, ry + dy - 2, rGold[1]);
        setT(cx + dx, ry + dy - 1, rGold[2]);
      }
    }
    commitT(outD);

    // Main front yellow rounded passenger ring + 5 red safety seats
    for (let y = ry - 5; y <= ry + 11; y++) {
      for (let x = cx - 39; x <= cx + 39; x++) {
        const dx = (x - cx) / 38.5;
        const dy = (y - (ry + 3)) / 8.8;
        if (dx * dx + dy * dy > 1.0) continue;
        let v = 0.66 - dy * 0.34 - dx * 0.22;
        if (y <= ry - 2) v = 0.88;
        if (y >= ry + 8) v -= 0.24;
        setT(x, y, rGold[dIdx(v, rGold.length, x, y, 0.28)]);
      }
    }
    for (const sx of [-25, -13, 0, 13, 25]) {
      for (let dy = -8; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const v = 0.62 - (dx / 3) * 0.20 - (dy / 8) * 0.16;
          setT(cx + sx + dx, ry + dy, rRed[dIdx(v, rRed.length, cx + sx + dx, ry + dy, 0.22)]);
        }
      }
      // Small glossy lap restraint bar
      for (let dx = -2; dx <= 2; dx++) setT(cx + sx + dx, ry + 1, rRail[4]);
    }
    commitT(outD);

    // Specular shine highlight on front arc of yellow ring
    for (let dx = -22; dx <= -16; dx++) setD(cx + dx, ry + 5, rWhite[5]);
    setD(cx - 21, ry + 4, rGold[5]);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return droptower_hi;
}
]);
