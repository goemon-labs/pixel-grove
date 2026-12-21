window.pixelBatch("2061-hi",[
function(){
const icetray_hi = (() => {
  // 製氷皿　12fps・72コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#111938"), outM: hex("#1c457d"), outL: hex("#3b8dc4"),
    white: hex("#fffdf9")
  };
  const trayR = makeRamp(["#153b73", "#1d5fa3", "#2b8ac9", "#55bde8", "#9be2fa", "#dbf8ff", "#fffef8"], 16);
  const iceR = makeRamp(["#2258a8", "#3a89d9", "#6ec2f7", "#aee8ff", "#e0f8ff", "#ffffff"], 14);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Oblique tray coordinate frame: u in [-1..1] along length, v in [-1..1] across 2 rows
  const cx = 80, cy = 78;
  const axX = 56, axY = 0.0;
  const bxX = -15, bxY = 23.0;
  const det = axX * bxY - bxX * axY;

  function drawTrayPixel(bufCol, bufOcc, x, y, yOff) {
    const dx = x - cx, dy = y - cy - yOff;
    // Test top rim deck first, then tapered plastic side wall underneath
    for (let z = 0; z <= 28; z += 2) {
      const shrink = 1.0 - z * 0.004;
      const u = ((dx * bxY - bxX * (dy - z)) / det) / shrink;
      const vv = ((axX * (dy - z) - dx * axY) / det) / shrink;
      const rx = Math.max(Math.abs(u) - 0.90, 0), ry = Math.max(Math.abs(vv) - 0.86, 0);
      const dEdge = Math.hypot(rx, ry);
      if (dEdge > 0.14) continue;
      const i = y * size + x;
      if (z === 0) {
        // Check if inside one of the 2x4 rounded cavities
        const colIdx = Math.floor((u + 0.94) / 0.47);
        const rowIdx = vv < 0 ? 0 : 1;
        let inHole = false;
        if (colIdx >= 0 && colIdx < 4) {
          const cu = -0.94 + (colIdx + 0.5) * 0.47;
          const cv = rowIdx === 0 ? -0.45 : 0.45;
          const du = Math.abs(u - cu) - 0.14;
          const dv = Math.abs(vv - cv) - 0.25;
          if (Math.hypot(Math.max(du, 0), Math.max(dv, 0)) < 0.06 && Math.abs(u - cu) < 0.20 && Math.abs(vv - cv) < 0.31) {
            inHole = true;
            // Inside recessed deep well wall shadow
            const wallV = (vv < cv - 0.16) ? 0.18 : (u < cu - 0.10 ? 0.38 : 0.26);
            bufCol[i] = sampleRamp(trayR, wallV, x, y, 0.06);
            bufOcc[i] = 1;
            return;
          }
        }
        if (!inHole) {
          let tv = 0.72 - u * 0.08 - vv * 0.14;
          if (vv < -0.90 || u < -0.94) tv += 0.18;
          if (vv > 0.84) tv = 0.86; // crisp front lip highlight
          bufCol[i] = tv > 0.94 ? P.white : sampleRamp(trayR, tv, x, y, 0.06);
          bufOcc[i] = 1;
          return;
        }
      } else {
        // Tapered glossy sky-blue molded outer tray wall
        const isFront = vv > 0.72;
        let wv = isFront ? (0.48 - (z / 28) * 0.30 - u * 0.10) : (0.28 - (z / 28) * 0.18);
        if (z <= 4) wv += 0.16;
        // Subtle vertical rib mold seams separating the 4 cube pockets on front face
        if (isFront && Math.abs(((u + 0.94) % 0.47) - 0.0) < 0.04) wv += 0.12;
        bufCol[i] = sampleRamp(trayR, wv, x, y, 0.06);
        bufOcc[i] = 1;
        return;
      }
    }
  }

  // Draw one glossy translucent rounded ice cube centered at (cxCube, cyCube)
  function drawIceCube(bufCol, bufOcc, cxCube, cyCube) {
    const hw = 10.5, hh = 7.2, thick = 11;
    for (let y = Math.floor(cyCube - hh - 4); y <= Math.ceil(cyCube + hh + thick); y++) {
      for (let x = Math.floor(cxCube - hw - 5); x <= Math.ceil(cxCube + hw + 5); x++) {
        const dx = x - cxCube, dy = y - cyCube;
        // Oblique top face parallelogram with rounded corners
        let hit = false;
        let zHit = 0;
        for (let z = 0; z <= thick; z += 1.5) {
          const sy = dy - z;
          const u = (dx * bxY - bxX * sy) / (11 * bxY);
          const vv = sy / 6.2;
          const d = Math.hypot(Math.max(Math.abs(u) - 0.65, 0), Math.max(Math.abs(vv) - 0.65, 0));
          if (d <= 0.32) {
            hit = true;
            zHit = z;
            break;
          }
        }
        if (!hit) continue;
        const i = y * size + x;
        if (zHit === 0) {
          // Glossy glistening ice top face with crisp diagonal white highlight
          const u = (dx * bxY - bxX * dy) / (11 * bxY);
          const vv = dy / 6.2;
          let iv = 0.72 - u * 0.18 - vv * 0.16;
          if (u < -0.2 && vv < 0.0) iv = 0.96;
          else if (Math.abs(u + vv) < 0.28) iv += 0.18;
          if (Math.abs(u) > 0.78 || Math.abs(vv) > 0.78) iv -= 0.12;
          bufCol[i] = iv > 0.93 ? P.white : sampleRamp(iceR, iv, x, y, 0.06);
        } else {
          // Frosted translucent cube side wall with inner refraction glow
          const isFront = (dy - zHit) > 0;
          let iv = (isFront ? 0.50 : 0.34) - (zHit / thick) * 0.22;
          if (dx < -3 && zHit > 3 && zHit < 8) iv += 0.22;
          bufCol[i] = sampleRamp(iceR, iv, x, y, 0.06);
        }
        bufOcc[i] = 2;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 72) + 72) % 72;
    const twist = pulse(t, 7, 22, 28, 45) - 0.6 * pulse(t, 43, 50, 54, 65);
    workCol.fill(0);
    workOcc.fill(0);

    // 1) Draw flexing ice tray
    for (let x = 14; x < 146; x++) {
      const yOff = Math.round(((x - cx) / 56) * twist * 8.5);
      for (let y = 40; y < 130; y++) {
        drawTrayPixel(workCol, workOcc, x, y, yOff);
      }
    }

    // 2) Draw 2x4 glistening ice cubes popping up gently out of cavities
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const cu = -0.94 + (col + 0.5) * 0.47;
        const cv = row === 0 ? -0.45 : 0.45;
        const px = cx + cu * axX + cv * bxX;
        const py = cy + cu * axY + cv * bxY;
        const yTwist = Math.round(((px - cx) / 56) * twist * 8.5);
        const popStart = col * 3 + row * 4;
        const lift = Math.round(13.5 * pulse(t - popStart, 10, 20, 25, 35));
        drawIceCube(workCol, workOcc, px, py + yTwist - 5 - lift);
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Delicate crisp rim around lifted ice cubes separating them from tray walls
          if (o === 2 && workOcc[i + size] === 1) data[i] = P.outM;
          else data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return icetray_hi;
},
function(){
const drinkingstraw_hi = (() => {
  // ストロー　12fps・60コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#2c1122"), outM: hex("#6b1b2d"), outL: hex("#917c96"),
    white: hex("#fffdf8"), bore: hex("#3b0e20")
  };
  const bodyW = makeRamp(["#8a96b3", "#b4c3db", "#dce8f5", "#f3f7fc", "#ffffff"], 12);
  const redR = makeRamp(["#73132b", "#ad1a34", "#e3293f", "#ff5e66", "#ffa6a8", "#ffd4d4"], 14);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Smooth articulated curved straw built from centerline spline: lower straight stem -> pleated bellows -> short upper tip
  function shadeStrawPoint(bufCol, bufOcc, px, py, u, sAlong, hw, isBellows, isOpening) {
    const nz = Math.sqrt(Math.max(0, 1 - u * u));
    // Glossy cylindrical highlight running left-of-center
    const spec = Math.exp(-Math.pow((u + 0.42) / 0.24, 2));
    const baseLit = 0.28 + nz * 0.52 - u * 0.16 + spec * 0.36;

    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 1 || ix >= size - 1 || iy < 1 || iy >= size - 1) return;
    const i = iy * size + ix;

    if (isOpening) {
      bufCol[i] = P.bore;
      bufOcc[i] = 2;
      return;
    }

    if (isBellows) {
      // Accordion pleated ribs along bellows section
      const pleat = Math.sin(sAlong * 1.45);
      const pv = baseLit + pleat * 0.18;
      bufCol[i] = pv > 0.94 ? P.white : sampleRamp(bodyW, pv, ix, iy, 0.05);
      bufOcc[i] = 1;
      return;
    }

    // Crisp red diagonal helical stripes wrapping around cylinder!
    const stripePhase = (sAlong * 0.048 + u * 0.28);
    const frac = stripePhase - Math.floor(stripePhase);
    const isRed = frac < 0.42;
    const ramp = isRed ? redR : bodyW;
    // Slight rim bounce on right shadow edge
    const v = baseLit + (u > 0.7 ? 0.08 : 0);
    bufCol[i] = (!isRed && v > 0.94) ? P.white : sampleRamp(ramp, isRed ? v * 0.92 : v, ix, iy, 0.06);
    bufOcc[i] = 1;
  }

  function stampCircleSlice(bufCol, bufOcc, cx, cy, tx, ty, hw, sAlong, isBellows) {
    // Normal vector perpendicular to tangent (tx, ty)
    const nx = -ty, ny = tx;
    const steps = Math.ceil(hw * 2.5);
    for (let k = -steps; k <= steps; k++) {
      const u = k / steps;
      const dist = u * hw;
      for (let dt = -1; dt <= 1; dt++) {
        shadeStrawPoint(bufCol, bufOcc, cx + nx * dist + tx * dt, cy + ny * dist + ty * dt, u, sAlong, hw, isBellows, false);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 60) + 60) % 60;
    const flex = pulse(t, 5, 24, 34, 53);
    const eFlex = flex * flex * (3 - 2 * flex);
    // Lower stem leans slightly right (0.17 rad), upper mouthpiece bends rightward across accordion joint
    const angBase = 0.18;
    const angTop = angBase + 0.34 + 0.98 * eFlex;

    workCol.fill(0);
    workOcc.fill(0);

    // Anchor bellows pivot at (74, 67) so full bending arc stays ~80% occ inside 160px
    const px = 74, py = 67;
    const baseHW = 10.2;

    // 1) Lower straight striped stem going down-left from pivot (length 68px)
    const bdx = -Math.sin(angBase), bdy = Math.cos(angBase);
    for (let s = 0; s <= 68; s += 0.75) {
      const cx = px + bdx * s;
      const cy = py + bdy * s;
      stampCircleSlice(workCol, workOcc, cx, cy, -bdx, -bdy, baseHW, 68 - s, false);
    }
    // Rounded open oval cap at bottom end
    const bxEnd = px + bdx * 68, byEnd = py + bdy * 68;
    for (let a = -baseHW; a <= baseHW; a += 0.6) {
      for (let b = -3.4; b <= 3.4; b += 0.6) {
        if ((a / baseHW) ** 2 + (b / 3.4) ** 2 <= 1) {
          const rx = bxEnd + bdy * a - bdx * b;
          const ry = byEnd - bdx * a - bdy * b;
          const ix = Math.round(rx), iy = Math.round(ry);
          if (ix >= 1 && ix < size - 1 && iy >= 1 && iy < size - 1) {
            workCol[iy * size + ix] = sampleRamp(bodyW, b > 0 ? 0.45 : 0.78, ix, iy, 0.04);
            workOcc[iy * size + ix] = 1;
          }
        }
      }
    }

    // 2) Flexible accordion pleated bellows arcing smoothly from angBase -> angTop
    let curX = px, curY = py;
    const bSteps = 28;
    const bStepLen = 0.88;
    for (let k = 0; k < bSteps; k++) {
      const frac = k / (bSteps - 1);
      const ang = angBase + (angTop - angBase) * frac;
      const tx = Math.sin(ang), ty = -Math.cos(ang);
      const pleatMod = Math.sin(frac * Math.PI * 10) * 1.45;
      stampCircleSlice(workCol, workOcc, curX, curY, tx, ty, baseHW + pleatMod, k * 1.2, true);
      curX += tx * bStepLen;
      curY += ty * bStepLen;
    }

    // 3) Upper short red-and-white striped drinking end (length 31px)
    const tdx = Math.sin(angTop), tdy = -Math.cos(angTop);
    for (let s = 0; s <= 31; s += 0.75) {
      const cx = curX + tdx * s;
      const cy = curY + tdy * s;
      stampCircleSlice(workCol, workOcc, cx, cy, tdx, tdy, baseHW, 80 + s, false);
    }

    // Dark recessed circular bore opening at top mouthpiece tip
    const mxEnd = curX + tdx * 31, myEnd = curY + tdy * 31;
    const nx = -tdy, ny = tdx;
    for (let a = -baseHW; a <= baseHW; a += 0.5) {
      for (let b = -4.2; b <= 4.2; b += 0.5) {
        const d = (a / baseHW) ** 2 + (b / 4.2) ** 2;
        if (d > 1) continue;
        const ix = Math.round(mxEnd + nx * a + tdx * b);
        const iy = Math.round(myEnd + ny * a + tdy * b);
        if (ix >= 1 && ix < size - 1 && iy >= 1 && iy < size - 1) {
          workCol[iy * size + ix] = d < 0.58 ? P.bore : sampleRamp(bodyW, d < 0.8 ? 0.58 : 0.86, ix, iy, 0.04);
          workOcc[iy * size + ix] = 2;
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 || x > 86 ? P.outD : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return drinkingstraw_hi;
},
function(){
const sakeflask_hi = (() => {
  // 徳利　12fps・72コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#1f182e"), outM: hex("#423f63"), outL: hex("#7c80a3"),
    white: hex("#fffef9"), bore: hex("#322a47")
  };
  const ceramicR = makeRamp(["#565678", "#8082a3", "#aeb2cc", "#d3d7e8", "#eceef5", "#fcfbf7", "#ffffff"], 16);
  const indigoR = makeRamp(["#1a255e", "#263c8c", "#3a62b8", "#6593db", "#9bc4f2"], 12);
  const dropR = makeRamp(["#1f4d91", "#3a85c9", "#78c8f2", "#c8f2ff", "#ffffff"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Tokkuri silhouette half-width profile for local y in [-58 (lip top) .. +58 (foot base)]
  function flaskHW(ly) {
    const u = (ly + 58) / 116; // 0 = rim, 1 = bottom
    if (u < 0 || u > 1) return -1;
    if (u < 0.11) {
      // Flared pouring lip tapering smoothly into neck
      const w = u / 0.11;
      return 21.0 - Math.sin(w * Math.PI * 0.5) * 9.5;
    }
    if (u < 0.30) {
      // Slender elegant waisted neck
      const w = (u - 0.11) / 0.19;
      return 11.5 - Math.sin(w * Math.PI) * 1.1 + w * 2.2;
    }
    if (u < 0.62) {
      // Plump sweeping shoulders out to belly
      const w = (u - 0.30) / 0.32;
      return 13.7 + Math.sin(w * Math.PI * 0.5) * 26.8;
    }
    if (u < 0.90) {
      // Rounding down smoothly to foot ring
      const w = (u - 0.62) / 0.28;
      return 40.5 - Math.pow(w, 1.35) * 16.5;
    }
    // Slight unglazed stoneware foot ring curve
    const w = (u - 0.90) / 0.10;
    return 24.0 - w * 2.2;
  }

  // Pre-build high-res local flask sprite (w=92, h=124) with porcelain glaze & indigo horizontal band
  const fw = 92, fh = 124;
  const fCol = new Uint32Array(fw * fh);
  const fOcc = new Uint8Array(fw * fh);
  const fcx = 46, fcy = 62;

  for (let y = 0; y < fh; y++) {
    const ly = y - fcy;
    const hw = flaskHW(ly);
    if (hw <= 0) continue;
    // Slight curved lip oval opening at top
    const isMouthTop = ly < -50;
    for (let x = 0; x < fw; x++) {
      const lx = x - fcx;
      if (Math.abs(lx) > hw) continue;
      const i = y * fw + x;
      const u = lx / hw;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      fOcc[i] = 1;

      if (isMouthTop) {
        // Oval opening rim around top of pouring lip
        const ov = Math.hypot(lx / 20.5, (ly + 53.5) / 4.2);
        if (ov < 0.66) {
          fCol[i] = sampleRamp(ceramicR, 0.10 + (ly + 56) * 0.04, x, y, 0.05);
          continue;
        }
        if (ov > 1.0) { fOcc[i] = 0; continue; }
      }

      // Slope normal from vertical profile derivative
      const hwUp = flaskHW(ly - 2), hwDn = flaskHW(ly + 2);
      const slope = (hwUp > 0 && hwDn > 0) ? (hwDn - hwUp) / 4.0 : 0;
      const ny = -slope * 0.72;
      const nLen = Math.hypot(u, ny, nz) || 1;
      const nxN = u / nLen, nyN = ny / nLen, nzN = nz / nLen;

      // Key light upper-left + porcelain glossy specular streak down shoulder
      const diff = clamp(-nxN * 0.52 - nyN * 0.45 + nzN * 0.73, 0, 1);
      const spec = Math.pow(clamp(-nxN * 0.40 - nyN * 0.36 + nzN * 0.84, 0, 1), 16);
      // Warm-cool bounce rim along right curve
      const rim = u > 0.62 ? 0.14 * ((u - 0.62) / 0.38) : 0;
      let val = 0.24 + diff * 0.62 + rim + spec * 0.35;

      // Curved indigo painted ceramic glaze band wrapping around lower belly (ly curved by cylindrical wrap!)
      const bandY = ly - nz * 4.5;
      const inBand = bandY > 11 && bandY < 26;
      const inThinStripe = bandY > 7 && bandY < 9.5;
      if (inBand || inThinStripe) {
        let bv = 0.18 + diff * 0.62 + spec * 0.32 + rim * 0.5;
        // Slight hand-brushed pigment edge fade
        fCol[i] = spec > 0.72 ? P.white : sampleRamp(indigoR, bv, x, y, 0.06);
      } else {
        // Subtle lower unglazed foot shadow line
        if (ly > 50) val -= 0.18 * ((ly - 50) / 8);
        // Glossy vertical porcelain highlight ribbon along upper-left curve
        if (u > -0.58 && u < -0.34 && ly > -44 && ly < 42) val += 0.20;
        fCol[i] = val > 0.96 ? P.white : sampleRamp(ceramicR, val, x, y, 0.06);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function drawDrop(cx, cy, sc) {
    if (sc <= 0.12) return;
    const rx = 5.4 * sc, ry = 7.6 * sc;
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      if (y < 2 || y >= size - 2) continue;
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        if (x < 2 || x >= size - 2) continue;
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        // Teardrop taper near top
        const widthMod = dy < 0 ? Math.max(0.1, 1 + dy * 0.62) : 1.0;
        const r = Math.hypot(dx / widthMod, dy);
        if (r > 1.0) continue;
        const i = y * size + x;
        let dv = 0.34 - dx * 0.28 + dy * 0.36;
        if (r > 0.80) dv -= 0.22;
        if (Math.hypot(dx + 0.30, dy - 0.10) < 0.28) dv = 0.98;
        workCol[i] = dv > 0.94 ? P.white : sampleRamp(dropR, dv, x, y, 0.05);
        workOcc[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 72) + 72) % 72;
    const pour = pulse(t, 7, 28, 38, 62);
    const ePour = pour * pour * (3 - 2 * pour);
    const angle = ePour * 1.38;
    const c = Math.cos(angle), s = Math.sin(angle);

    // Anchor pivot near center-left when upright so tilting right keeps flask balanced cleanly in canvas!
    const px = 66 - ePour * 6;
    const py = 86 - ePour * 14;

    workCol.fill(0);
    workOcc.fill(0);

    // Inverse-mapped crisp nearest rotation of pre-shaded porcelain tokkuri
    for (let y = 8; y < size - 8; y++) {
      const wy = y - py;
      for (let x = 8; x < size - 8; x++) {
        const wx = x - px;
        const lx = Math.round(wx * c + wy * s + fcx);
        const ly = Math.round(-wx * s + wy * c + fcy);
        if (lx < 0 || lx >= fw || ly < 0 || ly >= fh) continue;
        const si = ly * fw + lx;
        if (!fOcc[si]) continue;
        const di = y * size + x;
        workCol[di] = fCol[si];
        workOcc[di] = 1;
      }
    }

    // Clear falling sake drop emerging from right rim of tilted spout
    if (t >= 26 && t <= 50) {
      const lipX = px + (-55) * (-s) + 14 * c;
      const lipY = py + (-55) * c + 14 * s;
      const fallT = Math.max(0, t - 34);
      const dropSize = pulse(t, 25, 33, 44, 50);
      const dx = Math.min(size - 16, lipX + 4);
      const dy = Math.min(size - 14, lipY + 6 + fallT * fallT * 0.24);
      drawDrop(dx, dy, dropSize);
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 106 ? P.outD : y < 48 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sakeflask_hi;
},
function(){
const asianpear_hi = (() => {
  // 和梨　12fps・72コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#2e181e"), outM: hex("#5c2e20"), outL: hex("#8f5222"),
    spec: hex("#fff8d4"), dotHi: hex("#ffe7a1"), dotLo: hex("#c48636"),
    leafOut: hex("#153d29")
  };
  const pearR = makeRamp(["#632f18", "#914a1d", "#bd6d24", "#e39432", "#f5b849", "#fdd772", "#ffedb0"], 16);
  const stemR = makeRamp(["#361c17", "#5c3021", "#854b2c", "#ab6c3e"], 8);
  const leafR = makeRamp(["#174528", "#276929", "#46992c", "#7bc435", "#bce05a", "#e4f58f"], 12);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Pre-build plump Japanese nashi pear sprite + short wooden stem (w=120, h=124)
  const pw = 124, ph = 126;
  const pCol = new Uint32Array(pw * ph);
  const pOcc = new Uint8Array(pw * ph);
  const pcx = 62, pcy = 72;

  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const dx = x - pcx, dy = y - pcy;
      // Slightly oblate plump rounded Asian pear silhouette with soft shoulder lobes
      const u = dx / 54.0, v = dy / 49.0;
      const ang = Math.atan2(v, u);
      const rMod = 1.0 + 0.025 * Math.cos(ang * 2) - 0.03 * Math.exp(-Math.pow((ang + Math.PI * 0.5) / 0.55, 2));
      const r = Math.hypot(u, v) / rMod;
      if (r <= 1.0) {
        const i = y * pw + x;
        pOcc[i] = 1;
        // 3D sphere height with sunken stem basin at top-center
        let z = Math.sqrt(Math.max(0, 1 - r * r));
        const dBasin = Math.hypot(u * 1.35, (v + 0.58) * 1.9);
        const basin = Math.exp(-(dBasin * dBasin) / 0.14);
        z -= basin * 0.34;
        // Analytical normal via finite-like approx
        const nx = u * 0.92 + (u * basin * 0.85);
        const ny = v * 0.92 + ((v + 0.58) * basin * 2.1);
        const nz = Math.max(0.15, z);
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const diff = clamp((-nx * 0.48 - ny * 0.52 + nz * 0.70) / nLen, 0, 1);
        const spec = Math.pow(clamp((-nx * 0.36 - ny * 0.44 + nz * 0.82) / nLen, 0, 1), 20);
        // Subtle warm bounce rim along bottom-right curve
        const bounce = r > 0.72 && u + v > 0.35 ? 0.12 * ((r - 0.72) / 0.28) : 0;
        const mott = (sNoise(x * 0.11, y * 0.11) - 0.5) * 0.08;
        let val = 0.18 + diff * 0.68 + bounce + mott + spec * 0.24;
        if (basin > 0.35) val -= 0.26 * basin;

        // Characteristic fine pale russet lenticel speckles (果点) scattered across pear skin!
        const cellX = Math.floor(x / 5), cellY = Math.floor(y / 5);
        const hDot = hash2(cellX + 17, cellY + 31);
        let col;
        if (spec > 0.74 && v < 0.05) {
          col = P.spec;
        } else if (hDot > 0.48 && r < 0.94 && basin < 0.45) {
          const ox = cellX * 5 + 1 + Math.floor(hash2(cellX, cellY + 7) * 3);
          const oy = cellY * 5 + 1 + Math.floor(hash2(cellX + 11, cellY) * 3);
          if (x === ox && y === oy) {
            col = diff > 0.38 ? P.dotHi : P.dotLo;
          } else {
            col = sampleRamp(pearR, val, x, y, 0.07);
          }
        } else {
          col = sampleRamp(pearR, val, x, y, 0.07);
        }
        pCol[i] = col;
      }

      // Short slightly curved woody brown stem rising out of sunken top basin
      if (y >= 4 && y <= 41) {
        const sU = (y - 4) / 37; // 0 top, 1 base
        const sxCenter = pcx + Math.pow(1 - sU, 1.4) * 5.5;
        const sw = 3.2 + Math.sin(sU * Math.PI * 0.6) * 0.6 + (sU < 0.12 ? 1.0 : 0);
        if (Math.abs(x - sxCenter) <= sw) {
          const nx = (x - sxCenter) / sw;
          const v = 0.26 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 0.48 - nx * 0.22;
          pCol[y * pw + x] = sampleRamp(stemR, v, x, y, 0.05);
          pOcc[y * pw + x] = 2;
        }
      }
    }
  }

  // Pre-build fresh green veined pear leaf pointing right-up from stem (w=62, h=42)
  const lw = 62, lh = 42;
  const lCol = new Uint32Array(lw * lh);
  const lOcc = new Uint8Array(lw * lh);
  for (let y = 0; y < lh; y++) {
    for (let x = 0; x < lw; x++) {
      // Axis from stem base (4,30) arching toward tip (58,8)
      const dx = x - 4, dy = y - 30;
      const ax = 0.925, ay = -0.38;
      const s = dx * ax + dy * ay;
      const w = dx * (-ay) + dy * ax;
      const u = s / 58;
      if (u < 0 || u > 1) continue;
      // Gently cupped serrated leaf profile
      const serr = Math.sin(u * Math.PI * 10) * 0.9;
      const hw = 15.5 * Math.sin(Math.pow(u, 0.72) * Math.PI) + serr;
      const curveW = w + Math.sin(u * Math.PI) * 2.5;
      if (Math.abs(curveW) > hw) continue;
      const i = y * lw + x;
      lOcc[i] = 1;
      const wn = curveW / Math.max(1, hw);
      const midrib = Math.abs(curveW) < 1.25;
      const vein = Math.abs(Math.sin((u * 8.5 - Math.abs(wn) * 2.2) * Math.PI)) < 0.14 && Math.abs(wn) > 0.12 && Math.abs(wn) < 0.88;
      let lv = 0.48 - wn * 0.28 + Math.sin(u * Math.PI) * 0.18;
      if (midrib) lv += 0.24;
      else if (vein) lv -= 0.12;
      else if (wn < -0.15 && u > 0.15 && u < 0.65) lv += 0.08;
      lCol[i] = sampleRamp(leafR, lv, x, y, 0.06);
    }
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 72) + 72) % 72;
    const a = t * Math.PI / 36;
    const turn = Math.sin(a) * 0.11;
    const swayX = Math.sin(a) * 4.5;
    const leafTurn = turn + 0.22 * Math.sin(a - 0.9);

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Draw gently rolling pear & stem around bottom center pivot
    const cP = Math.cos(turn), sP = Math.sin(turn);
    const px = 80 + swayX, py = 92;
    for (let y = 12; y < size - 8; y++) {
      const wy = y - py;
      for (let x = 10; x < size - 10; x++) {
        const wx = x - px;
        const lx = Math.round(wx * cP + wy * sP + pcx);
        const ly = Math.round(-wx * sP + wy * cP + pcy);
        if (lx < 0 || lx >= pw || ly < 0 || ly >= ph) continue;
        const si = ly * pw + lx;
        if (!pOcc[si]) continue;
        const di = y * size + x;
        workCol[di] = pCol[si];
        workOcc[di] = pOcc[si];
      }
    }

    // 2) Draw green veined leaf flexing at top of stem
    const cL = Math.cos(leafTurn), sL = Math.sin(leafTurn);
    const lAttachX = px + (0) * cP - (-42) * sP;
    const lAttachY = py + (0) * sP + (-42) * cP;
    for (let y = 4; y < 78; y++) {
      const wy = y - lAttachY;
      for (let x = 58; x < size - 4; x++) {
        const wx = x - lAttachX;
        const lx = Math.round(wx * cL + wy * sL + 4);
        const ly = Math.round(-wx * sL + wy * cL + 30);
        if (lx < 0 || lx >= lw || ly < 0 || ly >= lh) continue;
        const si = ly * lw + lx;
        if (!lOcc[si]) continue;
        const di = y * size + x;
        workCol[di] = lCol[si];
        workOcc[di] = 3;
      }
    }

    // Selective chromatic outline (warm russet-brown around pear, deep forest green around leaf)
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          if (o === 3 && (workOcc[i + size] === 1 || workOcc[i + size] === 2)) data[i] = P.leafOut;
          else data[i] = workCol[i];
          continue;
        }
        const n = workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size];
        if (n) {
          if (n === 3) data[i] = P.leafOut;
          else data[i] = y > 96 || x > 106 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return asianpear_hi;
},
function(){
const peppercorns_hi = (() => {
  // 黒こしょう　12fps・78コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#170f16"), outM: hex("#2b1e24"), ao: hex("#1c1218")
  };
  const pepperR = makeRamp(["#1b1218", "#2b1f24", "#402d2b", "#594138", "#785a48", "#9e7b5c", "#c9a079", "#e3be96"], 16);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Pre-render wrinkled organic dried black peppercorn spheres with distinct seed wrinkle nets!
  function makeBerry(rad, seed) {
    const pad = 2;
    const w = (rad + pad) * 2 + 1;
    const pixels = new Uint32Array(w * w);
    const c = rad + pad;
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i - c, dy = j - c;
        const rNorm = Math.hypot(dx, dy) / rad;
        if (rNorm > 1.0 + 1.0 / rad) continue;
        if (rNorm > 1.0) {
          pixels[j * w + i] = (dx + dy < 0) ? P.outM : P.outD;
          continue;
        }
        const u = dx / rad, vv = dy / rad;
        // Domain-warped ridged wrinkle mesh mimicking dried piper nigrum skin!
        const wx = u * 2.6 + seed * 1.7;
        const wy = vv * 2.6 - seed * 2.3;
        const n1 = sNoise(wx, wy);
        const n2 = sNoise(wx * 2.2 + n1 * 1.5, wy * 2.2 - n1 * 1.2);
        const ridge = Math.abs(n2 * 2 - 1); // near 0 = sharp wrinkle valley, near 1 = pale raised ridge
        const nz = Math.sqrt(Math.max(0, 1 - rNorm * rNorm));
        const diff = clamp(-u * 0.48 - vv * 0.54 + nz * 0.69, 0, 1);
        let val = 0.08 + diff * 0.56;
        // Bright tan crests on ridges & deep dark brown-black valleys
        if (ridge > 0.60) val += (ridge - 0.60) * 0.72 * (0.4 + 0.6 * diff);
        else if (ridge < 0.25) val -= 0.16;
        if (rNorm > 0.80) val -= 0.20 * ((rNorm - 0.80) / 0.20);
        // Tiny warm matte catchlight on sunlit upper-left ridge
        if (u < -0.15 && vv < -0.15 && ridge > 0.66 && diff > 0.68) val += 0.18;
        pixels[j * w + i] = sampleRamp(pepperR, val, i, j, 0.06);
      }
    }
    return { w, c, r: rad, pixels };
  }

  const berries = [
    makeBerry(15, 1), makeBerry(14, 2), makeBerry(16, 3), makeBerry(15, 4), makeBerry(14, 5)
  ];

  // Compact triangular mound of peppercorns matching peppercorns_16bit (x: 20..124, y: 44..132)
  const pileList = [
    [1, 61, 60], [2, 86, 62], [3, 45, 76], [0, 102, 78],
    [4, 34, 98], [1, 114, 99], [2, 65, 81], [3, 89, 83],
    [0, 50, 96], [4, 77, 100], [1, 103, 100],
    [2, 29, 116], [3, 52, 117], [0, 76, 119], [4, 99, 118], [1, 121, 116],
    [2, 64, 104], [3, 88, 105]
  ];

  const rollBerry = makeBerry(15, 9);

  function stampBerry(buf, b, cx, cy, angle) {
    const { w, c, r, pixels } = b;
    const ix = Math.round(cx), iy = Math.round(cy);
    // Subtle dark contact shadow ring on berries underneath
    for (let dy = -r - 1; dy <= r + 2; dy++) {
      const ty = iy + dy;
      if (ty < 0 || ty >= size) continue;
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const tx = ix + dx;
        if (tx < 0 || tx >= size) continue;
        if (buf[ty * size + tx] && Math.hypot(dx, dy - 1) < r + 2.0) {
          buf[ty * size + tx] = P.ao;
        }
      }
    }
    const ca = Math.cos(angle), sa = Math.sin(angle);
    for (let j = -c; j <= c; j++) {
      const ty = iy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = -c; i <= c; i++) {
        const tx = ix + i;
        if (tx < 0 || tx >= size) continue;
        let col;
        if (angle === 0) {
          col = pixels[(j + c) * w + (i + c)];
        } else {
          const sx = Math.round(i * ca + j * sa + c);
          const sy = Math.round(-i * sa + j * ca + c);
          if (sx < 0 || sx >= w || sy < 0 || sy >= w) continue;
          col = pixels[sy * w + sx];
        }
        if (col) buf[ty * size + tx] = col;
      }
    }
  }

  // Pre-render static mound once
  const baseBuf = new Uint32Array(size * size);
  for (const [bi, x, y] of pileList) {
    stampBerry(baseBuf, berries[bi], x, y, 0);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(baseBuf);
    const t = ((frame % 78) + 78) % 78;
    const roll = pulse(t, 8, 42, 56, 57);
    if (t <= 56) {
      // Top berry rolls off the crest down the right slope with tiny realistic hops!
      const rx = 74 + roll * 63;
      const ry = 46 + roll * roll * 76 - Math.abs(Math.sin(roll * 4 * Math.PI)) * 4.5;
      stampBerry(data, rollBerry, rx, ry, roll * 6.5);
    } else {
      // Smoothly shrink-dissolve at bottom right & pop back cleanly to top crest
      const reset = pulse(t, 56, 76, 77, 78);
      if (reset < 0.5) {
        const s = Math.max(0.15, 1 - reset * 1.9);
        const rDraw = Math.round(14 * s);
        for (let dy = -rDraw; dy <= rDraw; dy++) {
          for (let dx = -rDraw; dx <= rDraw; dx++) {
            if (Math.hypot(dx, dy) <= rDraw) {
              const px = Math.round(137 + dx), py = Math.round(122 + dy);
              if (px >= 1 && px < size - 1 && py >= 1 && py < size - 1) data[py * size + px] = pepperR[Math.hypot(dx, dy) > rDraw - 1 ? 0 : 4];
            }
          }
        }
      } else {
        const s = Math.min(1, (reset - 0.5) * 2.0);
        const rDraw = Math.round(14 * s);
        for (let dy = -rDraw; dy <= rDraw; dy++) {
          for (let dx = -rDraw; dx <= rDraw; dx++) {
            if (Math.hypot(dx, dy) <= rDraw) {
              const px = Math.round(74 + dx), py = Math.round(46 + dy);
              if (px >= 1 && px < size - 1 && py >= 1 && py < size - 1) data[py * size + px] = pepperR[Math.hypot(dx, dy) > rDraw - 1 ? 0 : 6];
            }
          }
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peppercorns_hi;
},
function(){
const cinnamon_hi = (() => {
  // シナモンスティック　12fps・66コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#260f16"), outM: hex("#4d1a16"), outL: hex("#7d331b"),
    hollow: hex("#1d0a0f")
  };
  const barkR = makeRamp(["#361216", "#5c1d18", "#85301a", "#ad4920", "#d16a2d", "#ec9246", "#ffc375"], 16);
  const edgeR = makeRamp(["#5e2418", "#8f3f21", "#bd6130", "#e68e4d", "#ffca85"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Diagonal rolled cinnamon stick scaled boldly to ~80% occupancy in 160px
  const cw = 152, ch = 152;
  const srcCol = new Uint32Array(cw * ch);
  const srcOcc = new Uint8Array(cw * ch);
  const cx = 76, cy = 76;
  const ax = 0.72, ay = 0.694; // along stick (-1 back-left, +1 front-right)
  const bx = 0.694, by = -0.72; // across twin rolls

  // Twin parallel bark scrolls forming iconic heart/double-spiral cross-section
  for (let y = 2; y < ch - 2; y++) {
    for (let x = 2; x < cw - 2; x++) {
      const dx = (x - cx) * 0.78, dy = (y - cy) * 0.78;
      const s = dx * ax + dy * ay;
      const w = dx * bx + dy * by;

      // Length from back rounded end (-48) to front double-scroll cut (+40)
      if (s < -52 || s > 44) continue;
      const hw = 25.5;
      // Back-end rounding
      if (s < -36) {
        const uEnd = (-36 - s) / 14;
        if (uEnd > 1 || Math.abs(w) > hw * Math.sqrt(Math.max(0, 1 - uEnd * uEnd))) continue;
      }

      // Draw longitudinal bark cylinder body behind front spiral face
      if (s <= 33 && Math.abs(w) <= hw) {
        // Double-barrel valley groove right along center where two rolled edges curl inward!
        const rL = Math.abs(w + 11.8) / 13.7;
        const rR = Math.abs(w - 11.8) / 13.7;
        const inL = rL <= 1.0, inR = rR <= 1.0;
        if (inL || inR) {
          const i = y * cw + x;
          srcOcc[i] = 1;
          const wn = w / hw;
          // Fiber striations along length of bark
          const fib = sNoise(s * 0.14, w * 0.72) * 0.18 + Math.sin(w * 1.15 + sNoise(s * 0.08, w * 0.2) * 2.5) * 0.08;
          const crLocal = inL && (!inR || rL < rR) ? (w + 11.8) / 13.7 : (w - 11.8) / 13.7;
          const nz = Math.sqrt(Math.max(0, 1 - crLocal * crLocal));
          let v = 0.22 + nz * 0.56 + wn * 0.20 + fib - 0.10;
          // Dark vertical crease seam tucked down center between the twin curls!
          const valley = Math.exp(-Math.pow(w / 3.4, 2));
          v -= valley * 0.44;
          if (s < -42) v -= 0.16 * ((-42 - s) / 10);
          srcCol[i] = sampleRamp(barkR, v, x, y, 0.08);
        }
      }
    }
  }

  // Paint crisp front double-spiral cut face (two coiled bark scrolls side by side!)
  function drawScrollEnd(colBuf, occBuf, looseAmt) {
    const faceX = cx + ax * 42.3, faceY = cy + ay * 42.3;
    const rollOffsets = [-15.1, 15.1];
    for (let rIdx = 0; rIdx < 2; rIdx++) {
      const wOff = rollOffsets[rIdx];
      const scx = faceX + bx * wOff;
      const scy = faceY + by * wOff;
      const maxR = 17.6;
      // Draw hollow dark core + spiraling pale tan cut bark rim
      for (let j = -20; j <= 20; j++) {
        for (let i = -20; i <= 20; i++) {
          const px = Math.round(scx + i), py = Math.round(scy + j);
          if (px < 1 || px >= cw - 1 || py < 1 || py >= ch - 1) continue;
          const lx = (i * bx + j * by);
          const ly = (i * ax + j * ay) * 1.18;
          const r = Math.hypot(lx, ly);
          if (r > maxR) continue;
          const ang = Math.atan2(ly, lx);
          const idx = py * cw + px;
          occBuf[idx] = 2;

          const dir = rIdx === 0 ? 1 : -1;
          const loose = rIdx === 1 ? looseAmt * 0.16 : 0;
          const sp = (r / (5.6 + loose)) - (dir * ang + Math.PI) / (Math.PI * 2);
          const frac = sp - Math.floor(sp);
          const isCut = frac < 0.34 && r > 2.8;
          if (isCut) {
            const lit = clamp(0.68 - ly / 24 + lx / 28, 0, 1);
            colBuf[idx] = sampleRamp(edgeR, lit, px, py, 0.05);
          } else {
            colBuf[idx] = r < 5.5 ? P.hollow : barkR[r < 11 ? 1 : 2];
          }
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const frameCol = new Uint32Array(cw * ch);
  const frameOcc = new Uint8Array(cw * ch);

  return function(frame = 0) {
    const t = ((frame % 66) + 66) % 66;
    const a = t * Math.PI / 33;
    const roll = Math.sin(a) * 0.08;
    const dxOff = -Math.sin(a) * 4.5;
    const loose = pulse(t, 10, 22, 31, 48);

    frameCol.set(srcCol);
    frameOcc.set(srcOcc);
    drawScrollEnd(frameCol, frameOcc, loose);

    // Subtle curled bark tip gently separating slightly at peak loose
    if (loose > 0.05) {
      const tipX = Math.round(cx + ax * 42 + bx * 29 - loose * 3.5);
      const tipY = Math.round(cy + ay * 42 + by * 29 - loose * 3.5);
      for (let k = -5; k <= 5; k++) {
        const px = tipX + Math.round(bx * k * 0.65), py = tipY + Math.round(by * k * 0.65);
        if (px >= 2 && px < cw - 2 && py >= 2 && py < ch - 2) {
          frameCol[py * cw + px] = edgeR[7];
          frameCol[(py + 1) * cw + px] = edgeR[4];
          frameOcc[py * cw + px] = 2;
          frameOcc[(py + 1) * cw + px] = 2;
        }
      }
    }

    const c = Math.cos(roll), s = Math.sin(roll);
    data.fill(0);
    // Blit rotated & centered with selective warm-umber outline
    for (let y = 1; y < size - 1; y++) {
      const wy = y - 82;
      for (let x = 1; x < size - 1; x++) {
        const wx = x - (80 + dxOff);
        const lx = Math.round(wx * c + wy * s + cx);
        const ly = Math.round(-wx * s + wy * c + cy);
        if (lx < 1 || lx >= cw - 1 || ly < 1 || ly >= ch - 1) continue;
        const si = ly * cw + lx;
        if (frameOcc[si]) {
          data[y * size + x] = frameCol[si];
        } else if (frameOcc[si - 1] || frameOcc[si + 1] || frameOcc[si - cw] || frameOcc[si + cw]) {
          data[y * size + x] = y > 96 || x > 98 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cinnamon_hi;
},
function(){
const basil_hi = (() => {
  // バジル　12fps・66コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#0e211c"), outM: hex("#173b2a"), outL: hex("#285930"),
    gloss: hex("#ebff9e")
  };
  const leafR = makeRamp(["#0c3b22", "#12612b", "#208c2e", "#46b82d", "#84db3b", "#bcf060", "#e3fa8e"], 16);
  const stemR = makeRamp(["#113f22", "#227029", "#55ab2c", "#95d94c"], 8);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Generate plump cupped rounded basil leaf sprite with prominent sunken midrib & arched lateral veins
  function makeLeaf(len, maxHW, flip) {
    const pad = 4;
    const w = Math.ceil(len + pad * 2);
    const h = Math.ceil(maxHW * 2 + pad * 2);
    const col = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);
    const oy = h * 0.5;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const s = x - pad;
        const t = s / len;
        if (t < 0 || t > 1) continue;
        // Rounded plump sweet-basil oval profile tapering neatly to stem & pointed tip
        const hw = maxHW * Math.pow(Math.sin(t * Math.PI), 0.72) * (1 + 0.14 * (1 - t));
        const ww = y - oy;
        if (Math.abs(ww) > hw) continue;
        const wn = ww / Math.max(0.1, hw); // -1..1 across leaf
        const i = y * w + x;
        occ[i] = 1;

        // Sunken central midrib + curved herringbone lateral veins creating pillowy green quilted domes!
        const ribDist = Math.abs(ww);
        const midrib = ribDist < 1.3;
        const veinFreq = 5.4;
        const veinPhase = (t * veinFreq - Math.pow(Math.abs(wn), 0.85) * 1.45);
        const vDist = Math.abs((veinPhase - Math.floor(veinPhase)) - 0.5);
        const isVein = vDist > 0.37 && Math.abs(wn) > 0.10 && Math.abs(wn) < 0.90 && t > 0.08 && t < 0.92;

        // Pillow bubble puff between veins
        const puff = Math.cos((veinPhase - Math.floor(veinPhase) - 0.5) * Math.PI * 2) * 0.09;
        // Cupped curvature across width
        const cup = -wn * wn * 0.16;
        let val = 0.50 + puff + cup + (flip ? wn * 0.18 : -wn * 0.18) + Math.sin(t * Math.PI) * 0.14;
        if (midrib) val += 0.24;
        else if (isVein) val -= 0.22;
        else if (wn * (flip ? 1 : -1) > 0.1 && t > 0.18 && t < 0.72) val += 0.08;
        if (Math.abs(wn) > 0.86) val -= 0.18;
        col[i] = sampleRamp(leafR, val, x, y, 0.06);
      }
    }
    return { w, h, ox: pad, oy, col, occ };
  }

  const lTop = makeLeaf(60, 25, false);
  const lMid = makeLeaf(62, 24, false);
  const lBot = makeLeaf(60, 22, true);

  function stampLeaf(bufCol, bufOcc, leaf, attachX, attachY, ang, layerId, sheenWave) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const maxR = Math.hypot(leaf.w, leaf.h) + 2;
    const x0 = Math.max(1, Math.floor(attachX - maxR));
    const x1 = Math.min(size - 2, Math.ceil(attachX + maxR));
    const y0 = Math.max(1, Math.floor(attachY - maxR));
    const y1 = Math.min(size - 2, Math.ceil(attachY + maxR));
    for (let y = y0; y <= y1; y++) {
      const wy = y - attachY;
      for (let x = x0; x <= x1; x++) {
        const wx = x - attachX;
        const lx = Math.round(wx * c + wy * s + leaf.ox);
        const ly = Math.round(-wx * s + wy * c + leaf.oy);
        if (lx < 0 || lx >= leaf.w || ly < 0 || ly >= leaf.h) continue;
        const si = ly * leaf.w + lx;
        if (!leaf.occ[si]) continue;
        const di = y * size + x;
        let col = leaf.col[si];
        // Moving glossy waxy leaf sheen gliding across upper dome between veins
        const sheenPos = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(sheenWave));
        const u = (lx - leaf.ox) / leaf.w;
        if (Math.abs(u - sheenPos) < 0.08 && ly < leaf.oy + 4 && ly > leaf.oy - 12 && col !== leafR[0] && col !== leafR[1]) {
          col = lerpColor(col, P.gloss, 0.36);
        }
        bufCol[di] = col;
        bufOcc[di] = layerId;
      }
    }
  }

  function drawStem(bufCol, bufOcc) {
    // Gently curved woody-green stem descending from upper junction down to bottom
    for (let y = 52; y <= 141; y++) {
      const u = (y - 52) / 89;
      const sx = 82 - Math.pow(u, 1.3) * 14;
      const hw = 3.2 + u * 2.2;
      for (let x = Math.floor(sx - hw - 1); x <= Math.ceil(sx + hw + 1); x++) {
        const nx = (x - sx) / hw;
        if (Math.abs(nx) > 1) continue;
        const i = y * size + x;
        bufCol[i] = sampleRamp(stemR, 0.30 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 0.52 - nx * 0.25, x, y, 0.05);
        bufOcc[i] = 4;
      }
    }
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 66) + 66) % 66;
    const a = t * Math.PI / 33;
    workCol.fill(0);
    workOcc.fill(0);

    // 5 lush basil leaves arranged in classic opposite pairs around stem (matching basil_16bit!)
    stampLeaf(workCol, workOcc, lTop, 80, 74, -Math.PI * 0.5 + 0.09 * Math.sin(a), 1, a);
    stampLeaf(workCol, workOcc, lMid, 79, 82, -2.58 + 0.13 * Math.sin(a + 0.4), 2, a + 0.8);
    stampLeaf(workCol, workOcc, lMid, 82, 84, -0.56 + 0.13 * Math.cos(a), 3, a + 1.4);
    drawStem(workCol, workOcc);
    stampLeaf(workCol, workOcc, lBot, 76, 98, 2.86 + 0.15 * Math.sin(a - 0.7), 5, a + 2.2);
    stampLeaf(workCol, workOcc, lBot, 80, 99, 0.24 - 0.12 * Math.cos(a - 0.9), 6, a + 2.9);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Crisp deep-green overlap crease where upper leaves meet rear leaves
          if (o > workOcc[i + size] && workOcc[i + size] > 0 && o !== 4) data[i] = P.outM;
          else data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 98 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return basil_hi;
},
function(){
const maitake_hi = (() => {
  // マイタケ　12fps・66コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#21151d"), outM: hex("#3d252b"), outL: hex("#634942")
  };
  // Richer deep smoky gray-brown cap ramp with crisp pale cream ruffled margins (matches ref16!)
  const capR = makeRamp(["#29191f", "#3d2728", "#573d36", "#75594b", "#967a66", "#baa087", "#e3cfb3", "#f7ebd2"], 16);
  const stalkR = makeRamp(["#755242", "#9e7a62", "#c4a383", "#e3c8a5", "#f7e6c6", "#fff6e0"], 12);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Pre-render each frilly frond into its own compact sprite buffer for ultra-fast animation!
  function makeFrondSprite(ax, ay, baseAng, len, spread, seed, layer) {
    const pad = 10;
    const x0 = Math.max(2, Math.floor(ax - len - pad));
    const x1 = Math.min(size - 3, Math.ceil(ax + len + pad));
    const y0 = Math.max(2, Math.floor(ay - len - pad));
    const y1 = Math.min(size - 3, Math.ceil(ay + len + pad));
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const col = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const dx = px - ax, dy = py - ay;
        const r = Math.hypot(dx, dy);
        if (r > len * 1.16 || r < 3) continue;
        let dAng = Math.atan2(dy, dx) - baseAng;
        while (dAng > Math.PI) dAng -= Math.PI * 2;
        while (dAng < -Math.PI) dAng += Math.PI * 2;
        if (Math.abs(dAng) > spread) continue;
        const angNorm = dAng / spread;
        const edgeShape = Math.sqrt(Math.max(0.1, 1 - angNorm * angNorm * 0.72));
        const ruffle = Math.sin(angNorm * 7.5 + seed * 2.1) * 3.8 * (r / len)
          + Math.cos(angNorm * 13 - seed) * 1.8;
        const maxR = len * edgeShape + ruffle;
        if (r > maxR) continue;
        const rn = r / maxR;
        const fib = Math.sin(dAng * 26 + sNoise(px * 0.14, py * 0.14) * 1.4) * 0.08;
        const ring = Math.sin(rn * 11 + seed) * 0.07;
        let v = 0.20 + rn * 0.36 + (dy < 0 ? 0.10 : -0.10) + fib + ring;
        if (rn < 0.42) v -= 0.28 * (1 - rn / 0.42);
        if (rn > 0.85) v += 0.34 * ((rn - 0.85) / 0.15);
        else if (rn > 0.72) v -= 0.10;
        const idx = (py - y0) * w + (px - x0);
        col[idx] = sampleRamp(capR, v, px, py, 0.06);
        occ[idx] = layer;
      }
    }
    return { x0, y0, w, h, col, occ };
  }

  // Pre-build chunky branching cream fleshy stalk network
  const stalkCol = new Uint32Array(size * size);
  const stalkOcc = new Uint8Array(size * size);
  const branches = [
    [80, 134, 80, 96, 17, 11],
    [78, 114, 46, 86, 10, 5.5],
    [82, 114, 114, 84, 10, 5.5],
    [77, 102, 60, 72, 8.5, 4.5],
    [83, 102, 102, 70, 8.5, 4.5]
  ];
  for (const [bx0, by0, bx1, by1, r0, r1] of branches) {
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const px = bx0 + (bx1 - bx0) * u;
      const py = by0 + (by1 - by0) * u;
      const rad = r0 + (r1 - r0) * u;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          if (dx * dx + dy * dy > rad * rad) continue;
          const x = Math.round(px + dx), y = Math.round(py + dy);
          if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) continue;
          const i = y * size + x;
          const fib = Math.sin(dx * 0.9 + u * 5) * 0.06;
          const v = 0.44 + (-dx / rad) * 0.24 - u * 0.14 + (1 - Math.hypot(dx, dy) / rad) * 0.22 + fib;
          stalkCol[i] = sampleRamp(stalkR, v, x, y, 0.06);
          stalkOcc[i] = 1;
        }
      }
    }
  }

  // Pre-build 10 overlapping frond sprites grouped into back / mid / front layers
  const backFronds = [
    [makeFrondSprite(80, 62, -Math.PI * 0.5, 36, 0.95, 1.2, 2), 0, -4],
    [makeFrondSprite(58, 66, -2.05, 34, 0.85, 3.1, 2), -3, -3],
    [makeFrondSprite(102, 66, -1.08, 34, 0.85, 5.4, 2), 3, -3]
  ];
  const fgFronds = [
    [makeFrondSprite(62, 82, -2.42, 40, 0.72, 2.3, 3), -4, -1],
    [makeFrondSprite(98, 82, -0.72, 40, 0.72, 4.7, 3), 4, -1],
    [makeFrondSprite(76, 78, -1.92, 30, 0.82, 6.2, 4), -2, -2],
    [makeFrondSprite(86, 78, -1.22, 30, 0.82, 8.5, 4), 2, -2],
    [makeFrondSprite(68, 92, -2.28, 26, 0.78, 9.1, 5), -2, -3],
    [makeFrondSprite(92, 92, -0.86, 26, 0.78, 10.4, 5), 2, -3],
    [makeFrondSprite(80, 96, -1.57, 25, 0.88, 12.2, 6), 0, -4]
  ];

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function blit(sp, dx, dy, wavePhase, waveAmp) {
    const { x0, y0, w, h, col, occ } = sp;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j + dy;
      if (ty < 2 || ty >= size - 2) continue;
      const srcRow = j * w;
      const dstRow = ty * size;
      const wOff = waveAmp > 0 ? Math.round(Math.sin(j * 0.14 + wavePhase) * waveAmp) : 0;
      for (let i = 0; i < w; i++) {
        const o = occ[srcRow + i];
        if (!o) continue;
        const tx = x0 + i + dx + wOff;
        if (tx < 2 || tx >= size - 2) continue;
        workCol[dstRow + tx] = col[srcRow + i];
        workOcc[dstRow + tx] = o;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 66) + 66) % 66;
    const open = pulse(t, 6, 23, 29, 48);
    const eOpen = open * open * (3 - 2 * open);
    const wPhase = t * Math.PI / 11;

    workCol.fill(0);
    workOcc.fill(0);

    for (const [sp, mx, my] of backFronds) {
      blit(sp, Math.round(mx * eOpen), Math.round(my * eOpen), wPhase, eOpen * 1.4);
    }
    for (let i = 0; i < size * size; i++) {
      if (stalkOcc[i]) { workCol[i] = stalkCol[i]; workOcc[i] = 1; }
    }
    for (const [sp, mx, my] of fgFronds) {
      blit(sp, Math.round(mx * eOpen), Math.round(my * eOpen), wPhase, eOpen * 1.8);
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          if (o > workOcc[i + size] && workOcc[i + size] > 1) data[i] = P.outM;
          else data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 106 ? P.outD : y < 50 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return maitake_hi;
},
function(){
const salad_hi = (() => {
  // グリーンサラダ　12fps・60コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#221724"), outM: hex("#453d54"), outL: hex("#72748f"),
    white: hex("#fffef9"), seed: hex("#f7ffcc")
  };
  const bowlR = makeRamp(["#5c647d", "#848fa8", "#b2bed4", "#dce4f0", "#f2f5fa", "#fffef9"], 14);
  const letR = makeRamp(["#0f4222", "#1e7328", "#42a828", "#80d43b", "#bcf060", "#e6ff9e"], 14);
  const tomR = makeRamp(["#6e1427", "#ab1a2e", "#e32c3d", "#ff6866", "#ffa8a1", "#fff2ed"], 14);
  const cucR = makeRamp(["#1a592d", "#338c34", "#8cd45b", "#dcf59e", "#f7ffdb"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const cx = 80;

  // Back interior rim of ceramic bowl (y=46..98)
  const backCol = new Uint32Array(size * size);
  const backOcc = new Uint8Array(size * size);
  for (let y = 44; y < 104; y++) {
    for (let x = 14; x < 146; x++) {
      const u = (x - cx) / 62.5, vv = (y - 76) / 28.0;
      const r = Math.hypot(u, vv);
      if (r > 1.0) continue;
      const i = y * size + x;
      backOcc[i] = 1;
      if (r > 0.88) {
        backCol[i] = sampleRamp(bowlR, vv < 0 ? 0.90 - Math.abs(u) * 0.16 : 0.65, x, y, 0.05);
      } else {
        // Soft shadowed bowl interior cavity
        backCol[i] = sampleRamp(letR, 0.10 + (1 - r) * 0.12, x, y, 0.05);
      }
    }
  }

  // Front rounded glossy white ceramic bowl body (overlapping bottom edge of greens!)
  const frontCol = new Uint32Array(size * size);
  const frontOcc = new Uint8Array(size * size);
  for (let y = 74; y <= 140; y++) {
    const ly = y - 76;
    // Deep hemispherical bowl curve tapering into compact foot ring
    const uRim = Math.hypot((y - 76) / 56, 0);
    let hw = 0;
    if (y <= 128) {
      hw = 62.5 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, ly) / 54, 2.08)));
    } else if (y <= 136) {
      hw = 27.5 - (y - 128) * 0.4;
    } else continue;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const u = (x - cx) / Math.max(1, hw);
      if (Math.abs(u) > 1) continue;
      // Curve top lip smoothly downward matching oblique oval rim
      const topY = 76 + 24.5 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y < topY) continue;
      const i = y * size + x;
      frontOcc[i] = 1;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      let v = 0.24 + nz * 0.62 - u * 0.22 - (ly / 60) * 0.26;
      // Crisp bright glossy rim lip catching light
      if (y < topY + 4.5) v = 0.88 - Math.abs(u) * 0.22;
      // Broad soft curved ceramic specular reflection patch on left flank
      if (u > -0.66 && u < -0.22 && y > 96 && y < 120) v += 0.24;
      if (y >= 128) v = 0.26 + nz * 0.34;
      frontCol[i] = v > 0.94 ? P.white : sampleRamp(bowlR, v, x, y, 0.06);
    }
  }

  // Draw ruffled curly crisp lettuce leaf cluster
  function drawLettuce(bufCol, bufOcc, lx, ly, rad, seed, rise, layer) {
    const x0 = Math.max(4, Math.floor(lx - rad * 1.25));
    const x1 = Math.min(size - 5, Math.ceil(lx + rad * 1.25));
    const y0 = Math.max(4, Math.floor(ly - rad * 1.25));
    const y1 = Math.min(size - 5, Math.ceil(ly + rad * 1.25));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - lx, dy = y - (ly - rise * 4);
        const ang = Math.atan2(dy, dx);
        const r = Math.hypot(dx, dy);
        // Curly wavy scalloped edge lobes
        const curl = 1.0 + 0.16 * Math.sin(ang * 6 + seed * 1.9) + 0.09 * Math.cos(ang * 11 - seed);
        const maxR = rad * curl;
        if (r > maxR) continue;
        const rn = r / maxR;
        const i = y * size + x;
        const frill = Math.sin(ang * 6 + seed * 1.9) * 0.12 * rn;
        const fold = Math.sin(rn * 5.2 + ang * 2) * 0.06;
        let v = 0.36 + (1 - rn) * 0.28 + (-dy / maxR) * 0.22 + (-dx / maxR) * 0.10 + frill + fold;
        if (rn > 0.84) v += 0.20; // crisp pale frilly lettuce edge!
        if (rn < 0.28) v -= 0.10;
        bufCol[i] = sampleRamp(letR, v, x, y, 0.06);
        bufOcc[i] = layer;
      }
    }
  }

  // Draw crisp glossy cherry tomato
  function drawTomato(bufCol, bufOcc, tx, ty, rx, ry) {
    for (let y = Math.floor(ty - ry - 1); y <= Math.ceil(ty + ry + 1); y++) {
      for (let x = Math.floor(tx - rx - 1); x <= Math.ceil(tx + rx + 1); x++) {
        const u = (x - tx) / rx, vv = (y - ty) / ry;
        const r = Math.hypot(u, vv);
        if (r > 1.0) continue;
        const i = y * size + x;
        const nz = Math.sqrt(Math.max(0, 1 - r * r));
        const diff = clamp(-u * 0.45 - vv * 0.52 + nz * 0.72, 0, 1);
        const spec = Math.pow(clamp(-u * 0.35 - vv * 0.48 + nz * 0.80, 0, 1), 16);
        let v = 0.12 + diff * 0.68 + spec * 0.38;
        if (r > 0.88 && u + vv > 0.2) v -= 0.20;
        bufCol[i] = spec > 0.62 ? P.white : sampleRamp(tomR, v, x, y, 0.05);
        bufOcc[i] = 3;
      }
    }
  }

  // Draw crisp sliced cucumber oval with dark green skin rim & radial translucent seed pockets
  function drawCucumber(bufCol, bufOcc, ccx, ccy, rad, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = Math.floor(ccy - rad - 1); y <= Math.ceil(ccy + rad + 1); y++) {
      for (let x = Math.floor(ccx - rad - 1); x <= Math.ceil(ccx + rad + 1); x++) {
        const dx = x - ccx, dy = y - ccy;
        const r = Math.hypot(dx / 1.05, dy / 0.88);
        if (r > rad) continue;
        const rn = r / rad;
        const i = y * size + x;
        if (rn > 0.86) {
          bufCol[i] = sampleRamp(cucR, 0.12 + (dy < 0 ? 0.18 : 0), x, y, 0.05);
        } else {
          // Rotate seed star angle
          const lx = dx * c + dy * s, ly = -dx * s + dy * c;
          const a = Math.atan2(ly, lx);
          const seedLobe = Math.cos(a * 3);
          let cv = 0.58 + (1 - rn) * 0.28 + (-dy / rad) * 0.10;
          if (rn > 0.20 && rn < 0.58 && seedLobe > 0.52) {
            // Soft translucent seed pockets with pale cream seeds
            cv = rn > 0.32 && rn < 0.48 && seedLobe > 0.82 ? 0.96 : 0.46;
          }
          bufCol[i] = cv > 0.92 ? P.seed : sampleRamp(cucR, cv, x, y, 0.05);
        }
        bufOcc[i] = 4;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 60) + 60) % 60;
    const rise = pulse(t, 5, 16, 19, 33);
    const settle = pulse(t, 27, 34, 36, 48);
    const lift = rise - settle * 0.28;

    workCol.set(backCol);
    workOcc.set(backOcc);

    // Mound of crisp frilly lettuce leaves (layered back -> front)
    drawLettuce(workCol, workOcc, 58, 60, 26, 1.1, lift * 1.4, 2);
    drawLettuce(workCol, workOcc, 102, 58, 25, 2.7, lift * 1.6, 2);
    drawLettuce(workCol, workOcc, 82, 48, 24, 4.2, lift * 1.8, 2);

    // Slices of fresh cucumber & bright red cherry tomatoes nestled in the greens
    drawTomato(workCol, workOcc, 48, 70 - lift * 6, 17.5, 14.5);
    drawCucumber(workCol, workOcc, 78, 62 - lift * 6.5, 18.5, lift * 0.35);
    drawTomato(workCol, workOcc, 114, 71 - lift * 5.5, 16.5, 14.0);

    // Front ruffled lettuce lips overlapping edge of veggies
    drawLettuce(workCol, workOcc, 52, 82, 22, 5.5, lift * 1.0, 5);
    drawLettuce(workCol, workOcc, 82, 85, 25, 3.3, lift * 1.1, 5);
    drawLettuce(workCol, workOcc, 108, 82, 22, 7.1, lift * 0.9, 5);

    // White porcelain bowl sits cleanly in front of lower salad edge
    for (let y = 74; y <= 140; y++) {
      const row = y * size;
      for (let x = 14; x < 146; x++) {
        const i = row + x;
        if (frontOcc[i]) {
          workCol[i] = frontCol[i];
          workOcc[i] = 6;
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Thin crisp rim separating overlapping veggies & bowl lip
          if (o === 6 && workOcc[i - size] > 0 && workOcc[i - size] < 6) data[i] = P.outM;
          else if ((o === 3 || o === 4) && workOcc[i + size] === 2) data[i] = letR[0];
          else data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return salad_hi;
},
function(){
const lemonade_hi = (() => {
  // レモネード　12fps・72コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#1f182e"), outM: hex("#456585"), outL: hex("#7bb3d1"),
    white: hex("#fffdf9"), pith: hex("#fff8db")
  };
  const glassR = makeRamp(["#4b7296", "#81b4d4", "#b8e1f5", "#e2f5ff", "#ffffff"], 12);
  const liquidR = makeRamp(["#d48312", "#f0b41c", "#ffd93b", "#ffec75", "#fff7b3", "#fffde0"], 14);
  const rindR = makeRamp(["#bf730c", "#eb9e15", "#ffc824", "#ffe75e"], 10);
  const iceR = makeRamp(["#d8edfa", "#eef8ff", "#fffef9", "#ffffff"], 8);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const cx = 80;
  // Tall slightly tapered highball glass spanning y=16..144 (129px ~80.6% occ)
  function glassHW(y) {
    const u = (y - 24) / 118;
    return 44.5 - clamp(u, 0, 1) * 9.5;
  }

  // Static liquid backdrop & thick glass base
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  for (let y = 16; y <= 143; y++) {
    const hw = glassHW(y);
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const dx = x - cx;
      const u = dx / hw;
      if (Math.abs(u) > 1.0) continue;

      // Top elliptical rim opening (y=16..34)
      const rimOv = Math.hypot(dx / 44.5, (y - 25) / 8.5);
      // Bottom rounded glass base curve
      const botY = 135 + 8.5 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y < 25 && rimOv > 1.0) continue;
      if (y > botY) continue;

      const i = y * size + x;
      baseOcc[i] = 1;

      if (y <= 34 && rimOv <= 1.0) {
        if (rimOv > 0.84) {
          baseCol[i] = sampleRamp(glassR, y < 25 ? 0.90 : 0.72, x, y, 0.04);
        } else {
          // Empty upper glass air space showing cool translucent rim interior
          baseCol[i] = sampleRamp(glassR, 0.56 - (y - 16) * 0.012 + (u < -0.3 ? 0.25 : 0), x, y, 0.05);
        }
        continue;
      }

      // Liquid meniscus line around y=42 + bright elliptical surface
      const menOv = Math.hypot(dx / (glassHW(42) - 4), (y - 43) / 6.5);
      if (y > 32 && y < 49 && menOv <= 1.0 && Math.abs(u) < 0.90) {
        let lv = 0.76 - menOv * 0.14 - u * 0.08;
        if (menOv > 0.82) lv = 0.92;
        baseCol[i] = sampleRamp(liquidR, lv, x, y, 0.05);
        continue;
      }

      // Thick transparent glass side wall edge columns & heavy bottom optical glass chunk
      const isSideWall = Math.abs(u) > 0.88;
      const isThickBase = y > 125 + 6.5 * Math.sqrt(Math.max(0, 1 - u * u));
      if (isThickBase) {
        let gv = 0.34 + (1 - Math.abs(u)) * 0.38;
        if (y > botY - 3) gv -= 0.20;
        else if (Math.abs(u + 0.18) < 0.35 && y < botY - 4) gv = 0.90;
        baseCol[i] = sampleRamp(glassR, gv, x, y, 0.05);
      } else if (isSideWall) {
        let gv = 0.48 + (u < 0 ? 0.24 : -0.14);
        if (Math.abs(Math.abs(u) - 0.92) < 0.04) gv = 0.88;
        baseCol[i] = sampleRamp(glassR, gv, x, y, 0.04);
      } else if (y < 43) {
        baseCol[i] = sampleRamp(glassR, 0.62 - Math.abs(u) * 0.14, x, y, 0.05);
      } else {
        // Luminous sunny clear yellow lemonade body with warm amber edge refraction!
        let lv = 0.66 - Math.pow(Math.abs(u), 2.0) * 0.42 - ((y - 43) / 100) * 0.18;
        if (Math.abs(u) > 0.72) lv -= 0.16;
        if (u > -0.25 && u < 0.25 && y > 54 && y < 118) lv += 0.12;
        baseCol[i] = sampleRamp(liquidR, lv, x, y, 0.06);
      }
    }
  }

  // Draw rotating floating lemon slice inside glass
  function drawLemon(bufCol, bufOcc, lx, ly, rad, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = Math.floor(ly - rad - 1); y <= Math.ceil(ly + rad + 1); y++) {
      for (let x = Math.floor(lx - rad - 1); x <= Math.ceil(lx + rad + 1); x++) {
        if (x < 0 || x >= size || y < 0 || y >= size) continue;
        const dx = x - lx, dy = y - ly;
        const r = Math.hypot(dx, dy);
        if (r > rad) continue;
        // Clip cleanly inside glass liquid walls
        const hw = glassHW(y) - 5;
        if (Math.abs(x - cx) > hw) continue;
        const i = y * size + x;
        const rn = r / rad;
        if (rn > 0.88) {
          bufCol[i] = sampleRamp(rindR, 0.34 + (-dy / rad) * 0.42, x, y, 0.05);
        } else if (rn > 0.76 || rn < 0.12) {
          bufCol[i] = P.pith;
        } else {
          // 8 citrus radial segments separated by crisp cream pith spokes
          const rx = dx * c + dy * s, ry = -dx * s + dy * c;
          const a = Math.atan2(ry, rx);
          const spoke = Math.abs(Math.sin(a * 4));
          if (spoke < 0.14) {
            bufCol[i] = P.pith;
          } else {
            // Translucent juicy yellow citrus pulp vesicles
            const pulp = Math.sin(rn * 22 + a * 6) * 0.06;
            const v = 0.62 + (1 - rn) * 0.16 + (-dy / rad) * 0.16 + pulp;
            bufCol[i] = sampleRamp(liquidR, v, x, y, 0.06);
          }
        }
        bufOcc[i] = 2;
      }
    }
  }

  // Draw floating rounded ice cube near meniscus
  function drawIce(bufCol, bufOcc, ix, iy, sz, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const lim = Math.ceil(sz * 1.45);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const px = Math.round(ix + dx), py = Math.round(iy + dy);
        if (px < 0 || px >= size || py < 0 || py >= size) continue;
        if (Math.abs(px - cx) > glassHW(py) - 5) continue;
        const u = (dx * c + dy * s) / sz;
        const vv = (-dx * s + dy * c) / sz;
        const dBox = Math.hypot(Math.max(Math.abs(u) - 0.65, 0), Math.max(Math.abs(vv) - 0.65, 0));
        if (dBox > 0.35) continue;
        const i = py * size + px;
        let iv = 0.56 - u * 0.24 - vv * 0.26;
        if (dBox > 0.24 && u + vv > 0) iv -= 0.22;
        if (u < -0.15 && vv < -0.15) iv = 0.96;
        // Blend slightly with warm lemonade hue so cubes look genuinely submerged!
        const iceCol = iv > 0.93 ? P.white : sampleRamp(iceR, iv, px, py, 0.05);
        bufCol[i] = lerpColor(bufCol[i], iceCol, vv < 0 ? 0.85 : 0.62);
        bufOcc[i] = 2;
      }
    }
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 72) + 72) % 72;
    const a = t * Math.PI / 36;

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Floating ice cubes near top meniscus bobbing slightly
    drawIce(workCol, workOcc, 62, 54 + Math.sin(a * 2) * 3.5, 14.5, -0.32 + 0.22 * Math.cos(a));
    drawIce(workCol, workOcc, 94, 52 + Math.cos(a * 2) * 4.0, 15.0, 0.28 + 0.24 * Math.sin(a));

    // Submerged spinning lemon wheel floating center-glass
    drawLemon(workCol, workOcc, 80 + Math.cos(a) * 2.5, 89 + Math.sin(a * 2 - 0.4) * 4.2, 26.5, a * 2 * 0.38);

    // Crisp foreground vertical specular glass reflection bands & tiny effervescent bubbles
    for (let y = 26; y <= 130; y++) {
      const hw = glassHW(y);
      // Left broad glossy glass gleam streak
      const gxL = Math.round(cx - hw * 0.72);
      for (let w = 0; w < 4; w++) {
        const i = y * size + gxL + w;
        if (y > 32 && y < 122 && (y < 96 || y > 102)) {
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.82 : 0.45);
        }
      }
      // Thin right rim highlight line
      const gxR = Math.round(cx + hw * 0.82);
      if (y > 32 && y < 118) {
        workCol[y * size + gxR] = lerpColor(workCol[y * size + gxR], P.white, 0.55);
      }
    }
    // Delicate rising carbonation micro-bubbles
    const bubbles = [[58, 114, 0], [96, 102, 18], [72, 118, 36], [104, 112, 54]];
    for (const [bx, by0, lag] of bubbles) {
      const bu = ((t + lag) % 72) / 72;
      const by = Math.round(by0 - bu * 64);
      if (by > 44 && by < 124) {
        workCol[by * size + bx] = P.white;
        workCol[by * size + bx + 1] = glassR[10];
        workCol[(by + 1) * size + bx] = glassR[9];
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 110 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lemonade_hi;
}
]);
