window.pixelBatch("1951-hi",[
function(){
const junglegym_hi = (() => {
  // ジャングルジム　12fps・44コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const outD = hex("#1b1224"), outM = hex("#30213d"), outL = hex("#473454");
  const R = [hex("#551028"), hex("#7f1532"), hex("#ae1b36"), hex("#d92a3d"), hex("#f2454b"), hex("#ff776f"), hex("#ffaea0"), hex("#ffe0d6")];
  const Y = [hex("#5d2b12"), hex("#874118"), hex("#b55f1d"), hex("#df881e"), hex("#f7b224"), hex("#ffd449"), hex("#ffed82"), hex("#fff8c6")];
  const B = [hex("#12224d"), hex("#18377a"), hex("#1c52ad"), hex("#2272d8"), hex("#3c96f2"), hex("#6ec0ff"), hex("#a8deff"), hex("#e2f6ff")];
  const G = [hex("#0f3229"), hex("#174f3b"), hex("#207346"), hex("#2e9c4a"), hex("#47c14f"), hex("#7dde60"), hex("#bbf286"), hex("#ebffc7")];
  const S = [hex("#23243a"), hex("#3b3f5e"), hex("#586289"), hex("#7d8eb5"), hex("#a6b9db"), hex("#cedff5"), hex("#eef7ff"), hex("#ffffff")];
  const GL = [hex("#fff4a0"), hex("#fffce0"), hex("#ffffff")];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // 3D grid geometry: front 3x3 columns x 2 tiers, depth 1 tier back-right
  // World coords: x in [0, 1, 2], y in [0(top), 1(mid), 2(bot)], z in [0(front), 1(back)]
  const cellW = 46, cellH = 40;
  const frontX0 = 20, frontY0 = 56;
  const dzX = 28, dzY = -28;

  function nodePos(gx, gy, gz, sagTop, sagMid) {
    const x = frontX0 + gx * cellW + gz * dzX;
    let y = frontY0 + gy * cellH + gz * dzY;
    if (gz === 0) {
      if (gy === 0) y += sagTop;
      else if (gy === 1) y += sagMid;
    } else if (gy === 0) {
      y += sagTop * 0.25;
    }
    return [x, y];
  }

  function rasterPipe(buf, occ, x0, y0, x1, y1, radius, ramp, shadeBias) {
    const vx = x1 - x0, vy = y1 - y0;
    const len = Math.hypot(vx, vy) || 1;
    const tx = vx / len, ty = vy / len;
    // Perpendicular pointing towards upper-left light side
    let nx = -ty, ny = tx;
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }

    const minX = Math.max(2, Math.floor(Math.min(x0, x1) - radius - 2));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(x0, x1) + radius + 2));
    const minY = Math.max(2, Math.floor(Math.min(y0, y1) - radius - 2));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(y0, y1) + radius + 2));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x - x0, py = y - y0;
        const proj = px * tx + py * ty;
        if (proj < -radius * 0.7 || proj > len + radius * 0.7) continue;
        const cp = clamp(proj, 0, len);
        const cx = x0 + tx * cp, cy = y0 + ty * cp;
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > radius + 1.05) continue;

        const idx = y * size + x;
        if (dist > radius) {
          // Thin inner seam darkening only where already occupied
          if (occ[idx]) buf[idx] = ramp[0];
          continue;
        }
        const rn = (dx * nx + dy * ny) / radius; // +1 lit side, -1 shadow side
        const across = clamp(dist / radius, 0, 1);
        const cyl = Math.sqrt(Math.max(0, 1 - across * across * 0.85));
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        let val = 0.34 + shadeBias + 0.38 * rn + 0.14 * cyl + dither;
        // Subtle metallic paint specular stripe on upper-left quadrant
        if (rn > 0.34 && rn < 0.62) val += 0.14;
        // Slight bounce light on opposite bottom edge
        if (rn < -0.68) val += 0.10;
        // Slight end AO near joints
        if (cp < 6 || cp > len - 6) val -= 0.09 * (1 - Math.min(cp, len - cp) / 6);

        buf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
        occ[idx] = 1;
      }
    }
  }

  function rasterJoint(buf, occ, cx, cy, r) {
    const minX = Math.max(2, Math.floor(cx - r - 1));
    const maxX = Math.min(size - 3, Math.ceil(cx + r + 1));
    const minY = Math.max(2, Math.floor(cy - r - 1));
    const maxY = Math.min(size - 3, Math.ceil(cy + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const idx = y * size + x;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const dotL = nx * -0.52 + ny * -0.64 + nz * 0.56;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.07;
        let val = 0.28 + 0.66 * Math.max(0, dotL) + dither;
        if (d > r - 1.15) val = 0.10;
        else if (dotL > 0.86) val = 0.99;
        // Subtle ring clamp seam
        if (Math.abs(ny) < 0.22 && Math.abs(nx) < 0.9) val -= 0.12;
        buf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
        occ[idx] = 1;
      }
    }
    // Bright specular rivet glint
    const sx = Math.round(cx - r * 0.35), sy = Math.round(cy - r * 0.38);
    if (sx >= 2 && sx < size - 2 && sy >= 2 && sy < size - 2) {
      buf[sy * size + sx] = S[7];
      buf[sy * size + sx + 1] = S[6];
      buf[(sy + 1) * size + sx] = S[6];
    }
  }

  function applyOutline(buf, occ, outBuf) {
    outBuf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { outBuf[i] = buf[i]; continue; }
        const n = occ[i - size], s = occ[i + size], w = occ[i - 1], e = occ[i + 1];
        if (n || s || w || e) {
          outBuf[i] = n ? outD : (s && !w ? outL : outM);
        }
      }
    }
  }

  // Draw bowed horizontal pipe using segmented interpolation
  function rasterBowedPipe(buf, occ, x0, y0, x1, y1, bow, radius, ramp, shadeBias) {
    const segs = 12;
    for (let k = 0; k < segs; k++) {
      const t0 = k / segs, t1 = (k + 1) / segs;
      const sx0 = x0 + (x1 - x0) * t0;
      const sy0 = y0 + (y1 - y0) * t0 + Math.sin(t0 * Math.PI) * bow;
      const sx1 = x0 + (x1 - x0) * t1;
      const sy1 = y0 + (y1 - y0) * t1 + Math.sin(t1 * Math.PI) * bow;
      rasterPipe(buf, occ, sx0, sy0, sx1, sy1, radius, ramp, shadeBias);
    }
  }

  // Pre-bake static rear structure (z = 1 and depth bars from z = 0..1 at back/lower tier)
  const rearBuf = new Uint32Array(size * size);
  const rearOcc = new Uint8Array(size * size);
  const pr = 5.4;

  // Back wall vertical posts (z=1, y=0..2)
  for (let gx = 0; gx < 3; gx++) {
    const [bx0, by0] = nodePos(gx, 0, 1, 0, 0);
    const [bx1, by1] = nodePos(gx, 1, 1, 0, 0);
    const [bx2, by2] = nodePos(gx, 2, 1, 0, 0);
    rasterPipe(rearBuf, rearOcc, bx0, by0, bx1, by1, pr, R, -0.05);
    rasterPipe(rearBuf, rearOcc, bx1, by1, bx2, by2, pr, R, -0.08);
  }
  // Back wall horizontal bars (z=1, y=0 top & y=1 mid)
  for (let gx = 0; gx < 2; gx++) {
    const [a0x, a0y] = nodePos(gx, 0, 1, 0, 0);
    const [a1x, a1y] = nodePos(gx + 1, 0, 1, 0, 0);
    rasterPipe(rearBuf, rearOcc, a0x, a0y, a1x, a1y, pr, gx === 0 ? B : B, -0.04);

    const [b0x, b0y] = nodePos(gx, 1, 1, 0, 0);
    const [b1x, b1y] = nodePos(gx + 1, 1, 1, 0, 0);
    rasterPipe(rearBuf, rearOcc, b0x, b0y, b1x, b1y, pr, Y, -0.06);
  }
  // Depth pipes connecting z=0 mid/bot to z=1 (yellow/green like 16bit, keeping R/Y/B primary)
  for (let gx = 0; gx < 3; gx++) {
    const [m0x, m0y] = nodePos(gx, 1, 0, 0, 0);
    const [m1x, m1y] = nodePos(gx, 1, 1, 0, 0);
    rasterPipe(rearBuf, rearOcc, m0x, m0y, m1x, m1y, pr, G, -0.02);
  }
  // Back wall joints
  for (let gx = 0; gx < 3; gx++) {
    const [j0x, j0y] = nodePos(gx, 0, 1, 0, 0);
    rasterJoint(rearBuf, rearOcc, j0x, j0y, 7.6);
    const [j1x, j1y] = nodePos(gx, 1, 1, 0, 0);
    rasterJoint(rearBuf, rearOcc, j1x, j1y, 7.4);
  }
  // Front lower vertical posts (red, matching 16bit balance of red/yellow/blue)
  for (let gx = 0; gx < 3; gx++) {
    const [f1x, f1y] = nodePos(gx, 1, 0, 0, 0);
    const [f2x, f2y] = nodePos(gx, 2, 0, 0, 0);
    rasterPipe(rearBuf, rearOcc, f1x, f1y, f2x, f2y, 6.0, R, 0.04);
    // Slight dark rubber foot cap at bottom of front posts
    rasterJoint(rearBuf, rearOcc, f2x, f2y, 6.6);
  }

  // Pre-render the 5 discrete states of pressure (0..4) for crisp & ultra-fast playback
  const maxStates = 5;
  const states = [];
  for (let st = 0; st < maxStates; st++) {
    const buf = new Uint32Array(rearBuf);
    const occ = new Uint8Array(rearOcc);
    const pFrac = st / (maxStates - 1);
    const sagTop = pFrac * 4.5;
    const sagMid = pFrac * 1.8;
    const bow = pFrac * 3.5;

    // Front top-to-back depth bars (gy=0, connecting z=0..1)
    for (let gx = 0; gx < 3; gx++) {
      const [t0x, t0y] = nodePos(gx, 0, 0, sagTop, sagMid);
      const [t1x, t1y] = nodePos(gx, 0, 1, sagTop, sagMid);
      rasterPipe(buf, occ, t0x, t0y, t1x, t1y, pr, G, 0.02);
    }
    // Front upper vertical posts (gy=0..1, blue-to-red? 16bit uses blue on lower-left? Wait: top vertical=blue, mid=red)
    for (let gx = 0; gx < 3; gx++) {
      const [u0x, u0y] = nodePos(gx, 0, 0, sagTop, sagMid);
      const [u1x, u1y] = nodePos(gx, 1, 0, sagTop, sagMid);
      rasterPipe(buf, occ, u0x, u0y, u1x, u1y, 5.8, B, 0.05);
    }
    // Front top horizontal yellow bars (bow slightly downward under load)
    for (let gx = 0; gx < 2; gx++) {
      const [h0x, h0y] = nodePos(gx, 0, 0, sagTop, sagMid);
      const [h1x, h1y] = nodePos(gx + 1, 0, 0, sagTop, sagMid);
      rasterBowedPipe(buf, occ, h0x, h0y, h1x, h1y, bow, 6.0, Y, 0.06);
    }
    // Front middle horizontal red bars
    for (let gx = 0; gx < 2; gx++) {
      const [m0x, m0y] = nodePos(gx, 1, 0, sagTop, sagMid);
      const [m1x, m1y] = nodePos(gx + 1, 1, 0, sagTop, sagMid);
      rasterBowedPipe(buf, occ, m0x, m0y, m1x, m1y, bow * 0.4, 6.0, R, 0.06);
    }
    // Front top & mid spherical joints (silver)
    for (let gx = 0; gx < 3; gx++) {
      const [j0x, j0y] = nodePos(gx, 0, 0, sagTop, sagMid);
      rasterJoint(buf, occ, j0x, j0y, 8.6);
      const [j1x, j1y] = nodePos(gx, 1, 0, sagTop, sagMid);
      rasterJoint(buf, occ, j1x, j1y, 8.8);
    }
    // Extra inner depth bar cap glint at back-right top
    const [brx, bry] = nodePos(2, 0, 1, sagTop, sagMid);
    rasterJoint(buf, occ, brx, bry, 7.6);

    const out = new Uint32Array(size * size);
    applyOutline(buf, occ, out);
    states.push(out);
  }

  function plot(x, y, col) {
    if (x >= 1 && x < size - 1 && y >= 1 && y < size - 1) data[y * size + x] = col;
  }
  function shine(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? GL[2] : (Math.abs(i) <= Math.ceil(r * 0.75) ? GL[1] : GL[0]);
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 4) {
      plot(cx - 1, cy - 1, GL[2]); plot(cx + 1, cy - 1, GL[1]);
      plot(cx - 1, cy + 1, GL[1]); plot(cx + 1, cy + 1, GL[0]);
      plot(cx - 2, cy - 2, GL[0]); plot(cx + 2, cy + 2, GL[0]);
      plot(cx + 2, cy - 2, GL[0]); plot(cx - 2, cy + 2, GL[0]);
    }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 44;
    const p = pulse(t, 2, 12, 15, 28);
    const st = Math.round((maxStates - 1) * p);
    data.set(states[st]);

    const sagTop = (st / (maxStates - 1)) * 4.5;
    for (let i = 0; i < 3; i++) {
      const flash = pulse(t, 3 + i * 9, 7 + i * 9, 10 + i * 9, 15 + i * 9);
      if (flash > 0.25) {
        const [jx, jy] = nodePos(i, 0, 0, sagTop, 0);
        const r = Math.round(flash * 8);
        if (r >= 2) shine(Math.round(jx - 2), Math.round(jy - 2), r);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return junglegym_hi;
},
function(){
const horizontalbar_hi = (() => {
  // 鉄棒　12fps・44コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const outD = hex("#1d1226"), outM = hex("#361f38"), outL = hex("#522f47");
  const R = [hex("#511026"), hex("#781632"), hex("#a41a35"), hex("#cf273b"), hex("#ed4349"), hex("#ff6f6a"), hex("#ffa69a"), hex("#ffddd5")];
  const B = [hex("#11214b"), hex("#183779"), hex("#1d54b0"), hex("#2278e0"), hex("#3fa2ff"), hex("#78ccff"), hex("#b5e7ff"), hex("#e6f8ff")];
  const S = [hex("#24243b"), hex("#3d405f"), hex("#5b648b"), hex("#7f90b7"), hex("#a8badc"), hex("#d0e0f6"), hex("#f0f7ff"), hex("#ffffff")];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function drawPost(cx) {
    const topY = 26, botY = 140;
    const capR = 14, clampTop = 44, clampBot = 66;
    const postHalf = 9;

    // Main red cylindrical steel post
    for (let y = clampBot - 2; y <= botY; y++) {
      const taper = y > botY - 6 ? (y - (botY - 6)) / 6 : 0;
      const hw = postHalf + Math.round(taper * 1.5);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw; // -1..1
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        let val = 0.45 - u * 0.34 - Math.abs(u) * 0.14 + dither;
        // Crisp cylindrical paint specular on left side
        if (u > -0.58 && u < -0.26) val += 0.24;
        // Subtle bounce reflection on right edge
        if (u > 0.65 && u < 0.88) val += 0.10;
        // AO directly under blue collar
        if (y < clampBot + 5) val -= 0.26 * (1 - (y - (clampBot - 2)) / 7);
        // Bottom grounding shadow band
        if (y > botY - 8) val -= 0.20 * ((y - (botY - 8)) / 8);
        const idx = y * size + x;
        baseBuf[idx] = R[clamp(Math.floor(val * (R.length - 1)), 0, R.length - 1)];
        occ[idx] = 1;
      }
    }
    // Rounded bottom end edge
    for (let dy = 0; dy <= 3; dy++) {
      const hw = Math.round(postHalf + 1.5 - dy * 1.6);
      const y = botY + dy;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const idx = y * size + x;
        baseBuf[idx] = dy >= 2 ? R[0] : R[1];
        occ[idx] = 1;
      }
    }

    // Blue steel collar clamp holding the crossbar
    const clampW = 12.2;
    for (let y = clampTop; y <= clampBot; y++) {
      const ry = (y - (clampTop + clampBot) / 2) / ((clampBot - clampTop) / 2);
      const bulge = Math.sqrt(Math.max(0.25, 1 - ry * ry * 0.45));
      const hw = Math.round(clampW * (0.86 + 0.14 * bulge));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        let val = 0.46 - u * 0.30 - ry * 0.22 + dither;
        if (u > -0.58 && u < -0.22 && ry < 0.4) val += 0.24;
        if (ry < -0.78) val += 0.16;
        if (ry > 0.72) val -= 0.24;
        // Clamp seam grooves at top and bottom rim
        if (y === clampTop || y === clampBot) val -= 0.18;
        const idx = y * size + x;
        baseBuf[idx] = B[clamp(Math.floor(val * (B.length - 1)), 0, B.length - 1)];
        occ[idx] = 1;
      }
    }

    // Rounded silver bolt caps on outer sides of the blue clamp
    const sideDir = cx < size / 2 ? -1 : 1;
    const boltX = cx + sideDir * 7, boltY = (clampTop + clampBot) >> 1;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        const idx = (boltY + dy) * size + (boltX + dx);
        const l = 0.45 - dx * 0.12 - dy * 0.14;
        baseBuf[idx] = d > 2.4 ? B[0] : S[clamp(Math.floor(l * (S.length - 1)), 0, S.length - 1)];
      }
    }

    // Spherical red safety cap on top of post
    const capCy = topY + capR - 2;
    for (let y = capCy - capR; y <= capCy + 6; y++) {
      for (let x = cx - capR; x <= cx + capR; x++) {
        const dx = x - cx, dy = y - capCy;
        const d = Math.hypot(dx / capR, dy / (capR * 0.92));
        if (d > 1.0) continue;
        if (y > clampTop + 1) continue;
        const nx = dx / capR, ny = dy / capR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const dotL = nx * -0.48 + ny * -0.62 + nz * 0.62;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        let val = 0.24 + 0.68 * Math.max(0, dotL) + dither;
        if (dotL > 0.87) val = 0.99;
        if (y > clampTop - 3) val -= 0.22;
        const idx = y * size + x;
        baseBuf[idx] = R[clamp(Math.floor(val * (R.length - 1)), 0, R.length - 1)];
        occ[idx] = 1;
      }
    }
    // Glossy specular dot on red dome cap
    const sx = cx - 5, sy = capCy - 6;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) baseBuf[(sy + dy) * size + (sx + dx)] = R[7];
      }
    }
  }

  const leftCx = 27, rightCx = 136;
  drawPost(leftCx);
  drawPost(rightCx);

  // Selective outline around static posts
  const baseOutlined = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (occ[i]) { baseOutlined[i] = baseBuf[i]; continue; }
      const n = occ[i - size], s = occ[i + size], w = occ[i - 1], e = occ[i + 1];
      if (n || s || w || e) baseOutlined[i] = n ? outD : (s ? outL : outM);
    }
  }
  // Slightly thicken bottom shadow outline on feet
  for (let y = 138; y < size - 2; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (!baseOutlined[i] && occ[i - size]) baseOutlined[i] = outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const barX0 = leftCx + 8, barX1 = rightCx - 8;
  const barMid = (barX0 + barX1) / 2;
  const barSpan = (barX1 - barX0) / 2;
  const barBaseY = 55;
  const barHalfH = 6.5;

  return function(frame = 0) {
    data.set(baseOutlined);
    const t = frame % 44;
    const load = 8.5 * pulse(t, 1, 14, 16, 24) - 3.0 * pulse(t, 24, 27, 28, 34);
    const glintX = 24 + t * 2.9;

    // Draw flexing steel horizontal bar with crisp outline & metallic cylinder shading
    for (let x = barX0; x <= barX1; x++) {
      const u = (x - barMid) / barSpan; // -1..1
      const dip = Math.round(load * (1 - u * u));
      const cy = barBaseY + dip;
      const top = Math.floor(cy - barHalfH);
      const bot = Math.ceil(cy + barHalfH);

      // Subtle inner end-socket AO shadow where bar meets blue clamps
      const endDist = Math.min(x - barX0, barX1 - x);
      const endAO = endDist < 6 ? (1 - endDist / 6) * 0.25 : 0;
      const glint = Math.max(0, 1 - Math.abs(x - glintX) / 9);

      // Dark outline top & bottom
      data[(top - 1) * size + x] = outM;
      data[(bot + 1) * size + x] = outD;

      for (let y = top; y <= bot; y++) {
        const rn = (y - cy) / barHalfH; // -1 top .. +1 bottom
        let val;
        if (rn < -0.62) val = 0.72;
        else if (rn < -0.22) val = 0.96; // strong bright specular band along top
        else if (rn < 0.15) val = 0.62;
        else if (rn < 0.55) val = 0.34;  // horizon dark reflection
        else if (rn < 0.85) val = 0.46;  // bottom sky bounce
        else val = 0.20;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        val = val + dither - endAO;
        if (glint > 0.15 && rn > -0.75 && rn < 0.15) val += glint * 0.42;
        data[y * size + x] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
      }

      // Vertical inner socket rings right next to clamps
      if (endDist <= 2) {
        for (let y = top - 1; y <= bot + 1; y++) {
          data[y * size + x] = endDist === 0 ? B[0] : S[1];
        }
      }
    }

    // Traveling star sparkle along top of bar
    if (glintX > barX0 + 4 && glintX < barX1 - 4) {
      const gx = Math.round(glintX);
      const u = (gx - barMid) / barSpan;
      const gy = Math.round(barBaseY + load * (1 - u * u) - 3);
      const r = 4;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) <= 1 ? S[7] : S[6];
        if (gx + i >= barX0 && gx + i <= barX1) data[gy * size + gx + i] = c;
        if (gy + i >= 1 && gy + i < size - 1) data[(gy + i) * size + gx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return horizontalbar_hi;
},
function(){
const sandbox_hi = (() => {
  // 砂場　12fps・50コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const outD = hex("#22121f"), outM = hex("#3e202d"), outL = hex("#5a3134");
  const W = [hex("#4d2018"), hex("#6f301e"), hex("#914423"), hex("#b55c2b"), hex("#d57b39"), hex("#ea9a4e"), hex("#f6bc6e"), hex("#ffdc96")];
  const S = [hex("#8f5522"), hex("#b5732c"), hex("#d69138"), hex("#eab04b"), hex("#f5c762"), hex("#fddb7e"), hex("#ffeaa0"), hex("#fff6cc")];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Perspective trapezoid coordinates for wooden sandbox frame
  // Outer top corners, outer bottom corners, front face bottom
  const topY = 40, botY = 104, skirtY = 128;
  const topL = 38, topR = 126;
  const botL = 16, botR = 148;
  const thickTop = 10, thickBot = 12;

  function lerp(a, b, t) { return a + (b - a) * t; }

  // Masks & wood base pre-baked
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const sandMask = new Uint8Array(size * size);
  const sandUV = new Float32Array(size * size * 2);

  function woodGrain(u, v, seed) {
    const n = Math.sin(u * 28 + Math.sin(v * 6 + seed) * 1.8) * 0.5 + 0.5;
    const fine = (hash2(Math.floor(u * 120), Math.floor(v * 20) + seed) - 0.5) * 0.14;
    return (n - 0.5) * 0.12 + fine;
  }

  for (let y = topY - 1; y <= skirtY + 1; y++) {
    for (let x = botL - 2; x <= botR + 2; x++) {
      const idx = y * size + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

      if (y >= topY && y <= botY) {
        const ty = (y - topY) / (botY - topY);
        const ol = lerp(topL, botL, ty);
        const or = lerp(topR, botR, ty);
        if (x < ol || x > or) continue;
        occ[idx] = 1;

        const sideThick = lerp(9, 13, ty);
        const il = ol + sideThick;
        const ir = or - sideThick;
        const iy0 = topY + thickTop;
        const iy1 = botY - thickBot;

        if (x >= il && x <= ir && y >= iy0 && y <= iy1) {
          // Inside sandpit or visible inner side walls of timber frame
          const wallTopH = 12;
          const innerTopLimit = iy0 + wallTopH;
          const innerSideW = lerp(5, 7, ty);

          if (y < innerTopLimit) {
            // Far inner wooden plank wall
            const wy = (y - iy0) / wallTopH;
            const wx = (x - il) / (ir - il);
            let val = 0.28 + woodGrain(wy * 0.8, wx * 3.0, 11) + dither;
            if (wy < 0.15) val -= 0.14;
            if (wy > 0.85) val -= 0.16;
            if (Math.abs(wx - 0.24) < 0.012 || Math.abs(wx - 0.76) < 0.012) val -= 0.22; // plank joints
            baseBuf[idx] = W[clamp(Math.floor(val * (W.length - 1)), 0, W.length - 1)];
          } else if (x < il + innerSideW) {
            // Left inner wooden wall (shaded)
            const wx = (x - il) / innerSideW;
            let val = 0.34 + (1 - wx) * 0.12 + woodGrain(ty * 2.5, wx, 23) + dither;
            if (wx > 0.8) val -= 0.14;
            baseBuf[idx] = W[clamp(Math.floor(val * (W.length - 1)), 0, W.length - 1)];
          } else if (x > ir - innerSideW) {
            // Right inner wooden wall (sunlit warm wood)
            const wx = (ir - x) / innerSideW;
            let val = 0.56 - (1 - wx) * 0.12 + woodGrain(ty * 2.5, wx, 37) + dither;
            if (wx > 0.8) val -= 0.14;
            baseBuf[idx] = W[clamp(Math.floor(val * (W.length - 1)), 0, W.length - 1)];
          } else {
            // Play sand area
            sandMask[idx] = 1;
            const u = (x - (il + innerSideW)) / ((ir - innerSideW) - (il + innerSideW));
            const v = (y - innerTopLimit) / (iy1 - innerTopLimit);
            sandUV[idx * 2] = u;
            sandUV[idx * 2 + 1] = v;
          }
        } else {
          // Top horizontal wooden frame rim
          let val = 0.68 + dither;
          if (y < iy0) {
            const wy = (y - topY) / thickTop;
            const wx = (x - ol) / (or - ol);
            val = 0.72 - wy * 0.10 + woodGrain(wy * 0.8, wx * 3.5, 3) + dither;
            if (wy < 0.16) val += 0.12;
            if (wy > 0.84) val -= 0.22;
            if (Math.abs(wx - 0.12) < 0.012 || Math.abs(wx - 0.88) < 0.012) val -= 0.24;
          } else if (y > iy1) {
            const wy = (y - iy1) / thickBot;
            const wx = (x - ol) / (or - ol);
            val = 0.74 - wy * 0.14 + woodGrain(wy * 0.9, wx * 3.5, 7) + dither;
            if (wy < 0.16) val += 0.14;
            if (wy > 0.84) val -= 0.18;
            // Corner joints
            if (Math.abs(wx - 0.09) < 0.012 || Math.abs(wx - 0.91) < 0.012) val -= 0.25;
            // Nail heads on corners
            if ((Math.abs(wx - 0.05) < 0.012 || Math.abs(wx - 0.95) < 0.012) && Math.abs(wy - 0.5) < 0.15) val = 0.12;
          } else if (x < il) {
            const wx = (x - ol) / sideThick;
            val = 0.66 - (1 - wx) * 0.08 + woodGrain(ty * 2.5, wx, 15) + dither;
            if (wx < 0.16) val += 0.10;
            if (wx > 0.84) val -= 0.20;
          } else {
            const wx = (or - x) / sideThick;
            val = 0.64 - (1 - wx) * 0.12 + woodGrain(ty * 2.5, wx, 19) + dither;
            if (wx < 0.16) val -= 0.12;
            if (wx > 0.84) val -= 0.18;
          }
          baseBuf[idx] = W[clamp(Math.floor(val * (W.length - 1)), 0, W.length - 1)];
        }
      } else if (y > botY && y <= skirtY) {
        // Front vertical timber plank apron
        if (x < botL || x > botR) continue;
        occ[idx] = 1;
        const wy = (y - botY) / (skirtY - botY);
        const wx = (x - botL) / (botR - botL);
        let val = 0.44 - wy * 0.18 + woodGrain(wy * 1.1, wx * 4.0, 41) + dither;
        // Horizontal plank split
        if (Math.abs(wy - 0.5) < 0.045) val -= 0.28;
        else if (wy > 0.5 && wy < 0.58) val += 0.08;
        // Corner vertical support braces
        const isCorner = wx < 0.14 || wx > 0.86;
        if (isCorner) val -= 0.06;
        if (Math.abs(wx - 0.14) < 0.011 || Math.abs(wx - 0.86) < 0.011) val -= 0.26;
        // Iron bolt/nail dots on front corners
        if ((Math.abs(wx - 0.07) < 0.012 || Math.abs(wx - 0.93) < 0.012) &&
            (Math.abs(wy - 0.25) < 0.06 || Math.abs(wy - 0.75) < 0.06)) val = 0.06;
        if (wy < 0.09) val -= 0.12;
        if (wy > 0.88) val -= 0.18;
        baseBuf[idx] = W[clamp(Math.floor(val * (W.length - 1)), 0, W.length - 1)];
      }
    }
  }

  // Selective outline around wooden sandbox
  const baseOutlined = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (occ[i]) { baseOutlined[i] = baseBuf[i]; continue; }
      const n = occ[i - size], s = occ[i + size], w = occ[i - 1], e = occ[i + 1];
      if (n || s || w || e) baseOutlined[i] = n ? outD : (s ? outL : outM);
    }
  }
  for (let y = skirtY; y < size - 2; y++) {
    for (let x = botL - 2; x <= botR + 2; x++) {
      const i = y * size + x;
      if (!baseOutlined[i] && occ[i - size]) baseOutlined[i] = outD;
    }
  }

  // Pre-collect sand pixel coordinates & static noise for ultra-fast animation
  const sandIdxList = [];
  const sandNoiseList = [];
  for (let i = 0; i < size * size; i++) {
    if (!sandMask[i]) continue;
    sandIdxList.push(i);
    const x = i % size, y = (i / size) | 0;
    const g = (hash2(x, y) - 0.5) * 0.09 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
    sandNoiseList.push(g);
  }

  // Pre-bake height-normal sand shading for 12 discrete morph frames
  const nFrames = 12;
  const sandStates = [];
  for (let st = 0; st < nFrames; st++) {
    const fall = st / (nFrames - 1);
    const buf = new Uint32Array(sandIdxList.length);
    const mx = 0.34 + 0.04 * fall, my = 0.50 + 0.02 * fall;
    const mH = 1.0 - 0.56 * fall;
    const mR = 0.21 + 0.06 * fall;
    const hx = 0.65, hy = 0.54;
    const hD = 1.0 - 0.78 * fall;
    const hR = 0.20 - 0.09 * fall;

    function heightAt(u, v) {
      const dm = Math.hypot((u - mx) / mR, (v - my) / (mR * 1.15));
      const dh = Math.hypot((u - hx) / hR, (v - hy) / (hR * 1.05));
      const mound = Math.max(0, 1 - dm * dm);
      const hollow = Math.max(0, 1 - dh * dh);
      // Gentle sand ripples
      const rip = Math.sin(u * 20 + v * 9) * 0.012;
      return mound * mound * mH * 0.52 - hollow * hollow * hD * 0.48 + rip;
    }

    for (let k = 0; k < sandIdxList.length; k++) {
      const idx = sandIdxList[k];
      const u = sandUV[idx * 2], v = sandUV[idx * 2 + 1];
      const eps = 0.032;
      const hx0 = heightAt(u - eps, v), hx1 = heightAt(u + eps, v);
      const hy0 = heightAt(u, v - eps), hy1 = heightAt(u, v + eps);
      const slopeX = (hx1 - hx0) / (2 * eps);
      const slopeY = (hy1 - hy0) / (2 * eps);
      // Upper-left light direction — soft natural sand slope shading (no stark white blotches)
      let light = 0.56 - slopeX * 0.14 - slopeY * 0.18 + sandNoiseList[k] * 1.25;
      // Ambient shadow cast by back and left wooden frame walls onto sand
      if (v < 0.22) light -= 0.26 * (1 - v / 0.22);
      if (u < 0.16) light -= 0.22 * (1 - u / 0.16);
      if (u > 0.90) light -= 0.08 * ((u - 0.90) / 0.10);
      // Subtle sandy glint grains on sunlit areas
      if (sandNoiseList[k] > 0.068 && light > 0.56) light += 0.18;
      light = clamp(light, 0.06, 0.88);
      buf[k] = S[clamp(Math.floor(light * (S.length - 1)), 0, S.length - 1)];
    }
    sandStates.push(buf);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(baseOutlined);
    const t = frame % 50;
    const fall = pulse(t, 2, 20, 29, 47);
    const st = Math.round((nFrames - 1) * fall);
    const sBuf = sandStates[st];
    for (let k = 0; k < sandIdxList.length; k++) {
      data[sandIdxList[k]] = sBuf[k];
    }

    // Trickling sand grains sliding down from mound into hollow
    if (t >= 3 && t <= 42) {
      for (let i = 0; i < 8; i++) {
        const phase = ((t - 3 + i * 3.1) % 14) / 14;
        const gx = Math.round(62 + phase * 34 + Math.sin(i * 2.4) * 4);
        const gy = Math.round(68 + phase * 16 + (i % 3) * 3 - Math.sin(phase * Math.PI) * 3);
        const col = i % 2 === 0 ? S[7] : S[6];
        if (gx >= 20 && gx < size - 20 && gy >= 45 && gy < 105) {
          data[gy * size + gx] = col;
          data[gy * size + gx + 1] = S[5];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sandbox_hi;
},
function(){
const streetbin_hi = (() => {
  // 公共ごみ箱　12fps・44コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const outD = hex("#181523"), outM = hex("#262f34"), outL = hex("#3a4b45");
  const G = [hex("#0a2c2b"), hex("#0d463c"), hex("#10664c"), hex("#188b5b"), hex("#27ae63"), hex("#47cf6e"), hex("#7ee57d"), hex("#c2f79d"), hex("#f3ffd6")];
  const S = [hex("#1f2035"), hex("#363956"), hex("#545c82"), hex("#7989b0"), hex("#a4b6d9"), hex("#cdddf5"), hex("#eef6ff"), hex("#ffffff")];
  const C = [hex("#105b69"), hex("#28b7b4"), hex("#8df5e8")];
  const cavity = hex("#0f0c18");
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const cx = 82;

  // Dome top silhouette (y=22..72), waist band (y=72..84), ribbed lower body (y=84..134), rounded base (y=134..143)
  function halfWidthAt(y) {
    if (y < 22 || y > 143) return 0;
    if (y < 46) {
      const t = (46 - y) / 24;
      return Math.round(52 * Math.sqrt(Math.max(0, 1 - t * t)));
    }
    if (y < 68) return 52;
    if (y < 76) return Math.round(52 - (y - 68) * 0.9);
    if (y < 86) return 46;
    if (y < 130) return 45;
    const b = (y - 130) / 13;
    return Math.round(45 * Math.sqrt(Math.max(0, 1 - b * b * 0.72)));
  }

  // Opening slot geometry
  const slotX0 = 49, slotX1 = 114, slotY0 = 46, slotY1 = 71;

  for (let y = 22; y <= 143; y++) {
    const hw = halfWidthAt(y);
    if (hw <= 0) continue;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const idx = y * size + x;
      occ[idx] = 1;
      const u = (x - cx) / hw; // -1..1
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

      if (y < 76) {
        // Glossy domed green lid housing
        const v = (y - 22) / 54;
        const cyl = Math.sqrt(Math.max(0, 1 - u * u));
        let val = 0.24 + 0.42 * cyl - u * 0.22 - v * 0.16 + dither;
        // Bright curved upper-left dome reflection
        if (y >= 29 && y <= 41 && u > -0.68 && u < -0.10) {
          val += 0.34 * Math.sin(((y - 29) / 12) * Math.PI);
        }
        // Subtle green highlight rim across dome top
        if (y >= 28 && y <= 35 && u >= -0.10 && u < 0.38) val += 0.18;
        // Dark undercut directly beneath dome curve
        if (y > 68) val -= 0.26 * ((y - 68) / 8);
        baseBuf[idx] = G[clamp(Math.floor(val * (G.length - 1)), 0, G.length - 1)];
      } else if (y < 86) {
        // Beveled waist band with crisp teal rim catchlight
        const bv = (y - 76) / 10;
        let val = 0.26 - u * 0.22 + dither;
        if (bv < 0.28) {
          baseBuf[idx] = u < -0.15 ? C[2] : (u < 0.5 ? C[1] : C[0]);
          continue;
        } else if (bv > 0.72) {
          val -= 0.28;
        } else {
          val += 0.22 - Math.abs(u + 0.3) * 0.16;
        }
        baseBuf[idx] = G[clamp(Math.floor(val * (G.length - 1)), 0, G.length - 1)];
      } else {
        // Ribbed lower green body (no logos or text)
        const v = (y - 86) / 57;
        const cyl = Math.sqrt(Math.max(0, 1 - u * u));
        let val = 0.24 + 0.38 * cyl - u * 0.24 + dither;
        // 5 vertical recessed ribs
        if (y >= 92 && y <= 129 && Math.abs(x - cx) < 35) {
          const rx = (x - cx + 35) / 14;
          const frac = rx - Math.floor(rx);
          if (frac > 0.16 && frac < 0.36) val -= 0.24; // rib groove shadow
          else if (frac >= 0.36 && frac < 0.50) val += 0.15; // rib lit bevel
          if (y === 92 || y === 129) val -= 0.16;
        }
        // Soft shadow directly below waist rim
        if (y < 93) val -= 0.22 * (1 - (y - 86) / 7);
        // Bottom grounding shadow
        if (y > 128) val -= 0.24 * ((y - 128) / 15);
        baseBuf[idx] = G[clamp(Math.floor(val * (G.length - 1)), 0, G.length - 1)];
      }
    }
  }

  // Carve rounded horizontal dark throw-in cavity with thick outer bezel
  const cornerR = 6;
  for (let y = slotY0 - 2; y <= slotY1 + 2; y++) {
    for (let x = slotX0 - 2; x <= slotX1 + 2; x++) {
      const dx = Math.max(0, slotX0 + cornerR - x, x - (slotX1 - cornerR));
      const dy = Math.max(0, slotY0 + cornerR - y, y - (slotY1 - cornerR));
      const d = Math.hypot(dx, dy);
      if (d > cornerR + 2) continue;
      const idx = y * size + x;
      if (d <= cornerR) {
        // Dark interior cavity with slight bottom-lip depth reflection
        baseBuf[idx] = y > slotY1 - 2 ? S[1] : cavity;
      } else {
        // Beveled rim around opening
        baseBuf[idx] = y > slotY1 ? G[6] : (y < slotY0 ? G[0] : G[1]);
      }
    }
  }

  // Selective outline around entire bin
  const baseOutlined = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (occ[i]) { baseOutlined[i] = baseBuf[i]; continue; }
      const n = occ[i - size], s = occ[i + size], w = occ[i - 1], e = occ[i + 1];
      if (n || s || w || e) baseOutlined[i] = n ? outD : (s ? outL : outM);
    }
  }
  for (let y = 140; y < size - 2; y++) {
    for (let x = 40; x < 124; x++) {
      const i = y * size + x;
      if (!baseOutlined[i] && occ[i - size]) baseOutlined[i] = outD;
    }
  }

  // Draw silver hinge mounting pins on left and right edges of slot
  function drawHingePins() {
    for (const px of [slotX0 + 1, slotX1 - 1]) {
      const py = slotY0 + 6;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.2) continue;
          const idx = (py + dy) * size + (px + dx);
          if (d > 2.3) data[idx] = S[0];
          else if (dx < 0 && dy < 0) data[idx] = S[7];
          else if (dx <= 0 && dy <= 0) data[idx] = S[6];
          else data[idx] = S[3];
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(baseOutlined);
    const t = frame % 44;
    const push = pulse(t, 3, 13, 19, 28);
    const rebound = pulse(t, 28, 32, 33, 40);
    const swing = clamp(0.75 * push + 0.17 * rebound, 0, 0.85);

    // Silver push-flap swinging inward from upper hinge axis
    const fxTop = slotY0 + 3;
    const fullH = 22;
    const h = Math.max(4, Math.round(fullH * (1 - swing)));
    const inset = Math.round(swing * 3.5);
    const x0 = slotX0 + 5 + inset;
    const x1 = slotX1 - 5 - inset;

    // Slight cast shadow below flap onto dark cavity
    for (let x = x0; x <= x1; x++) {
      for (let y = fxTop + h; y <= Math.min(slotY1 - 1, fxTop + h + 2); y++) {
        data[y * size + x] = cavity;
      }
    }

    for (let y = fxTop; y < fxTop + h; y++) {
      const v = (y - fxTop) / Math.max(1, h - 1);
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / Math.max(1, x1 - x0);
        // Dark border around metal flap plate
        if (y === fxTop || y === fxTop + h - 1 || x === x0 || x === x1) {
          data[y * size + x] = y === fxTop + h - 1 ? S[0] : S[1];
          continue;
        }
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        // Brushed stainless diagonal reflection darkening as flap tilts inward
        const diag = u * 0.72 + v * 0.28;
        let val = 0.72 - v * 0.24 - swing * 0.34 + dither;
        if (diag > 0.20 && diag < 0.36) val += 0.26;
        else if (diag > 0.44 && diag < 0.50) val += 0.14;
        if (v > 0.80) val -= 0.18;
        // Subtle inner brushed horizontal grain
        if ((y & 3) === 1) val += 0.04;
        data[y * size + x] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
      }
    }

    // Re-draw horizontal silver axle rod peek and mounting pins on top
    for (let x = slotX0 + 3; x <= slotX1 - 3; x++) {
      data[(slotY0 + 3) * size + x] = S[4];
      data[(slotY0 + 4) * size + x] = S[2];
    }
    drawHingePins();

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return streetbin_hi;
},
function(){
const towercrane_hi = (() => {
  // タワークレーン　12fps・52コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const outD = hex("#1b1322"), outM = hex("#322435"), outL = hex("#4c3944");
  const Y = [hex("#5b2a10"), hex("#874115"), hex("#b45f1a"), hex("#dc881d"), hex("#f5b126"), hex("#ffd449"), hex("#ffec82"), hex("#fff8c7")];
  const S = [hex("#202136"), hex("#383c59"), hex("#545e85"), hex("#7889b2"), hex("#a2b5da"), hex("#cbdcf5"), hex("#edf6ff"), hex("#ffffff")];
  const K = [hex("#13111c"), hex("#242233"), hex("#3b3b52"), hex("#5b607a"), hex("#8c96b2")];
  const G = [hex("#132b59"), hex("#1c52a3"), hex("#2889df"), hex("#6ed4ff"), hex("#d8f6ff")];
  const R = [hex("#6a152e"), hex("#ba1c38"), hex("#f33d46"), hex("#ff9e8e")];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function rect(x0, y0, x1, y1, ramp, mode) {
    const ix0 = Math.max(2, Math.round(x0)), ix1 = Math.min(size - 3, Math.round(x1));
    const iy0 = Math.max(2, Math.round(y0)), iy1 = Math.min(size - 3, Math.round(y1));
    for (let y = iy0; y <= iy1; y++) {
      const v = (y - iy0) / Math.max(1, iy1 - iy0);
      for (let x = ix0; x <= ix1; x++) {
        const u = (x - ix0) / Math.max(1, ix1 - ix0);
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        let val = mode === "h" ? (0.76 - v * 0.44 + dither)
                : mode === "v" ? (0.74 - u * 0.40 + dither)
                : (0.72 - u * 0.24 - v * 0.28 + dither);
        if (mode === "block" && (x === ix0 || y === iy0)) val += 0.14;
        if (mode === "block" && (x === ix1 || y === iy1)) val -= 0.20;
        const idx = y * size + x;
        baseBuf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
        occ[idx] = 1;
      }
    }
  }

  function beam(x0, y0, x1, y1, halfW, ramp) {
    const vx = x1 - x0, vy = y1 - y0;
    const len = Math.hypot(vx, vy) || 1;
    const tx = vx / len, ty = vy / len;
    const nx = -ty, ny = tx;
    const minX = Math.max(2, Math.floor(Math.min(x0, x1) - halfW - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(x0, x1) + halfW + 1));
    const minY = Math.max(2, Math.floor(Math.min(y0, y1) - halfW - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(y0, y1) + halfW + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const proj = (x - x0) * tx + (y - y0) * ty;
        if (proj < -0.5 || proj > len + 0.5) continue;
        const dist = (x - x0) * nx + (y - y0) * ny;
        if (Math.abs(dist) > halfW) continue;
        const rn = dist / Math.max(0.5, halfW);
        const lit = 0.52 + rn * (-nx * 0.25 - ny * 0.28);
        const idx = y * size + x;
        baseBuf[idx] = ramp[clamp(Math.floor(lit * (ramp.length - 1)), 0, ramp.length - 1)];
        occ[idx] = 1;
      }
    }
  }

  // 1. Tower mast diagonal braces & vertical main yellow steel legs
  const mastL = 52, mastR = 67, mastTop = 44, mastBot = 132;
  const tiers = 5;
  const tierH = (mastBot - mastTop) / tiers;
  for (let i = 0; i < tiers; i++) {
    const ty0 = mastTop + i * tierH;
    const ty1 = ty0 + tierH;
    if (i % 2 === 0) beam(mastL + 1, ty0 + 1, mastR - 1, ty1 - 1, 1.8, Y);
    else beam(mastR - 1, ty0 + 1, mastL + 1, ty1 - 1, 1.8, Y);
    rect(mastL, ty1 - 1.5, mastR, ty1 + 1.5, Y, "h");
  }
  rect(mastL - 2, mastTop, mastL + 2, mastBot, Y, "v");
  rect(mastR - 2, mastTop, mastR + 2, mastBot, Y, "v");

  // Concrete/yellow ballast base block
  rect(44, 132, 75, 142, Y, "block");
  rect(47, 134, 72, 139, S, "block");
  rect(42, 140, 77, 144, Y, "h");

  // 2. Apex mast spire & steel tension stays (cables)
  rect(55, 23, 64, 44, Y, "v");
  // Tapered apex top
  beam(55, 24, 59.5, 17, 2.2, Y);
  beam(64, 24, 59.5, 17, 2.2, Y);
  // Diagonal cable stays holding jib and counterjib
  beam(59.5, 21, 132, 46, 1.4, S);
  beam(59.5, 21, 98, 46, 1.2, S);
  beam(59.5, 21, 24, 46, 1.4, S);

  // 3. Red aviation warning beacon on top spire
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 3.2) continue;
      const idx = (17 + dy) * size + (59 + dx);
      baseBuf[idx] = d < 1.3 ? R[3] : (dx < 0 && dy < 0 ? R[2] : R[1]);
      occ[idx] = 1;
    }
  }

  // 4. Horizontal jib (right) and counterjib (left) lattice
  const jibL = 16, jibR = 148, jibTop = 44, jibBot = 62;
  // Diagonal truss webbing inside jib
  const bays = 10;
  const bayW = (jibR - jibL) / bays;
  for (let b = 0; b < bays; b++) {
    const bx0 = jibL + b * bayW;
    const bx1 = bx0 + bayW;
    if (b % 2 === 0) beam(bx0 + 1, jibBot - 2, bx1 - 1, jibTop + 2, 1.6, Y);
    else beam(bx0 + 1, jibTop + 2, bx1 - 1, jibBot - 2, 1.6, Y);
    rect(bx1 - 1.2, jibTop + 2, bx1 + 1.2, jibBot - 2, Y, "v");
  }
  // Upper and lower steel chords of horizontal arm
  rect(jibL, jibTop, jibR, jibTop + 4, Y, "h");
  rect(jibL, jibBot - 3, jibR, jibBot + 1, Y, "h");
  // End pulley block tip on far right
  rect(144, jibTop + 2, 149, jibBot + 2, Y, "block");

  // 5. Concrete counterweight on far left counterjib
  rect(16, 46, 39, 68, S, "block");
  rect(18, 49, 37, 65, S, "h");
  // Subtle recessed weight slab stripes
  for (let sx = 23; sx <= 33; sx += 5) {
    rect(sx, 50, sx + 1, 64, K, "v");
  }
  rect(18, 46, 38, 49, S, "h");

  // 6. Operator cab tucked neatly right below jib next to tower
  rect(67, 62, 87, 81, Y, "block");
  // Front & side cab glass windows (sky blue reflection)
  rect(70, 65, 84, 76, G, "block");
  // Crisp diagonal window glint
  for (let k = 0; k < 8; k++) {
    const gx = 72 + k, gy = 74 - k;
    baseBuf[gy * size + gx] = G[4];
    baseBuf[gy * size + gx + 1] = G[3];
  }
  // Window divider mullion
  rect(77, 65, 78, 76, Y, "v");
  // Roof lip & bottom floor sill
  rect(66, 61, 88, 64, Y, "h");
  rect(67, 79, 87, 82, Y, "h");

  // Selective outline around static crane structure
  const baseOutlined = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (occ[i]) { baseOutlined[i] = baseBuf[i]; continue; }
      const n = occ[i - size], s = occ[i + size], w = occ[i - 1], e = occ[i + 1];
      if (n || s || w || e) baseOutlined[i] = n ? outD : (s ? outL : outM);
    }
  }
  for (let y = 142; y < size - 2; y++) {
    for (let x = 40; x < 80; x++) {
      const i = y * size + x;
      if (!baseOutlined[i] && occ[i - size]) baseOutlined[i] = outD;
    }
  }

  function plot(x, y, col) {
    if (x >= 1 && x < size - 1 && y >= 1 && y < size - 1) data[y * size + x] = col;
  }

  function drawLineDyn(x0, y0, x1, y1, col) {
    const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= len; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / len);
      const y = Math.round(y0 + (y1 - y0) * k / len);
      plot(x, y, col);
    }
  }

  function drawTrolley(cx, cy) {
    for (let y = cy - 4; y <= cy + 6; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const isBorder = y === cy - 4 || y === cy + 6 || x === cx - 9 || x === cx + 9;
        if (isBorder) { plot(x, y, outD); continue; }
        const v = (y - (cy - 4)) / 10;
        const val = 0.72 - v * 0.42;
        plot(x, y, S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)]);
      }
    }
    // Two little silver wheels riding underside of jib
    for (const wx of [cx - 5, cx + 5]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.5) plot(wx + dx, cy - 3 + dy, dx < 0 && dy < 0 ? S[7] : S[1]);
        }
      }
    }
  }

  function drawHook(cx, cy) {
    // Yellow/orange sheave block housing
    for (let y = cy - 6; y <= cy + 5; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        if (Math.abs(x - cx) === 6 && Math.abs(y - (cy - 0.5)) >= 4.5) continue;
        const isBorder = y === cy - 6 || y === cy + 5 || x === cx - 6 || x === cx + 6;
        if (isBorder) { plot(x, y, outD); continue; }
        const v = (y - (cy - 6)) / 11;
        const u = (x - cx) / 6;
        const val = 0.72 - v * 0.30 - u * 0.22;
        plot(x, y, Y[clamp(Math.floor(val * (Y.length - 1)), 0, Y.length - 1)]);
      }
    }
    // Black iron hook shank + curved J-hook (per prompt: 黒いフック)
    const hookPts = [
      [0, 6], [0, 9], [0, 12], [-1, 15], [1, 18], [4, 19], [6, 17], [6, 14]
    ];
    // Dark outline halo first
    for (const [px, py] of hookPts) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) plot(cx + px + dx, cy + py + dy, K[0]);
        }
      }
    }
    // Inner dark gunmetal core & specular edge
    for (const [px, py] of hookPts) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.5) plot(cx + px + dx, cy + py + dy, dx < 0 || dy < 0 ? K[3] : K[1]);
        }
      }
    }
    // Little bright rim glint on hook shank
    plot(cx - 1, cy + 8, K[4]);
    plot(cx - 1, cy + 9, K[4]);
    plot(cx + 5, cy + 16, K[4]);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(baseOutlined);
    const t = frame % 52;
    const travel = pulse(t, 2, 18, 27, 47);
    const down = pulse(t, 8, 23, 25, 39);
    const tx = 102 + Math.round(32 * travel);
    const hy = 86 + Math.round(28 * down);
    const sway = Math.round(4.2 * Math.sin(t * Math.PI / 8) * pulse(t, 2, 12, 42, 51));
    const hx = tx + sway;

    // Dual taut hoist cables from trolley to hook block
    drawLineDyn(tx - 3, 66, hx - 3, hy - 5, outD);
    drawLineDyn(tx - 2, 66, hx - 2, hy - 5, S[4]);
    drawLineDyn(tx + 2, 66, hx + 2, hy - 5, outD);
    drawLineDyn(tx + 3, 66, hx + 3, hy - 5, S[3]);

    drawTrolley(tx, 63);
    drawHook(hx, hy);

    // Subtle warning beacon pulse on spire top
    if (t % 26 < 10) {
      plot(59, 16, R[3]); plot(60, 16, R[3]);
      plot(59, 17, R[3]); plot(58, 17, R[2]);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return towercrane_hi;
},
function(){
const subwayentrance_hi = (() => {
  // 地下鉄の入口　12fps・52コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  const outD = hex("#141227"), outM = hex("#262343"), outL = hex("#3b3a63");
  const B = [hex("#0e1f4d"), hex("#143984"), hex("#1558b5"), hex("#167ede"), hex("#2ea7f7"), hex("#65d3ff"), hex("#a9f0ff"), hex("#e2fbff")];
  const S = [hex("#1f1e36"), hex("#323152"), hex("#4a517d"), hex("#6c7fa8"), hex("#95b0d6"), hex("#bdd6f0"), hex("#e0efff"), hex("#ffffff")];
  const W = [hex("#1a192e"), hex("#2c2a46"), hex("#434162"), hex("#5e5e80"), hex("#7f82a3"), hex("#a5adc9"), hex("#cbd4e8")];
  const L = [hex("#2d2c48"), hex("#505270"), hex("#8791ab"), hex("#d8e4f5"), hex("#fff2b2"), hex("#fff7d6"), hex("#ffffff")];
  const Y = [hex("#4d4c66"), hex("#7a7d99"), hex("#c7cadb"), hex("#f5eac4"), hex("#fff5b8"), hex("#fffde0")];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const stepMask = new Int8Array(size * size);
  stepMask.fill(-1);
  const cavWallMask = new Uint8Array(size * size);

  // 1. Blue entrance canopy (rounded trapezoid awning at top, NO text or logo)
  const canTopY = 18, canBotY = 48;
  for (let y = canTopY; y <= canBotY; y++) {
    const t = (y - canTopY) / (canBotY - canTopY);
    const l = Math.round(t < 0.25 ? lerp(32, 18, t / 0.25) : lerp(18, 22, (t - 0.25) / 0.75));
    const r = size - 1 - l;
    for (let x = l; x <= r; x++) {
      // Slightly round top corners
      const cornerDx = Math.max(0, l + 5 - x, x - (r - 5));
      if (t < 0.14 && cornerDx > 3) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const u = (x - l) / (r - l);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
      let val;
      if (y < canTopY + 11) {
        // Sunlit top bevel plane of blue canopy
        const vt = (y - canTopY) / 11;
        val = 0.78 - vt * 0.14 - Math.abs(u - 0.35) * 0.12 + dither;
        if (u > 0.10 && u < 0.48 && vt < 0.72) val += 0.14;
      } else if (y < canBotY - 5) {
        // Front vertical fascia band of blue awning
        const vf = (y - (canTopY + 11)) / (canBotY - canTopY - 16);
        val = 0.52 - vf * 0.14 - u * 0.08 + dither;
        // Subtle seam groove lines (pure architectural panel seams, zero text)
        if (Math.abs(u - 0.33) < 0.008 || Math.abs(u - 0.67) < 0.008) val -= 0.18;
        if (vf < 0.12) val += 0.16;
      } else {
        // Thick underside lip of canopy
        val = 0.18 + dither;
      }
      baseBuf[idx] = B[clamp(Math.floor(val * (B.length - 1)), 0, B.length - 1)];
    }
  }

  // 2. Side tiled concrete retaining walls & dark underground portal frame
  const wallTopY = canBotY + 1, wallBotY = 142;
  for (let y = wallTopY; y <= wallBotY; y++) {
    const t = (y - wallTopY) / (wallBotY - wallTopY);
    const outerL = Math.round(lerp(24, 18, t));
    const outerR = size - 1 - outerL;
    const innerL = Math.round(lerp(42, 29, t));
    const innerR = size - 1 - innerL;

    for (let x = outerL; x <= outerR; x++) {
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

      if (x < innerL || x > innerR) {
        // Concrete/stone tiled side cheek wall
        const isLeft = x < innerL;
        const distIn = isLeft ? (innerL - x) : (x - innerR);
        const tileH = 12;
        const mortarH = (y % tileH) === 0;
        let val = (isLeft ? 0.56 : 0.44) - t * 0.16 + dither;
        if (distIn <= 3) val += isLeft ? 0.16 : 0.08; // inner rim catchlight
        if (mortarH) val -= 0.22;
        if (y < wallTopY + 5) val -= 0.20; // canopy shadow
        baseBuf[idx] = W[clamp(Math.floor(val * (W.length - 1)), 0, W.length - 1)];
      } else {
        // Inside portal: either dark tunnel opening (upper) or descending stairs (lower)
        const stairStartY = 85;
        if (y < stairStartY) {
          // Dark subway tunnel interior receding backward
          const vt = (y - wallTopY) / (stairStartY - wallTopY);
          const edgeL = x - innerL, edgeR = innerR - x;
          const wallW = Math.round(lerp(12, 8, vt));
          if (edgeL < wallW || edgeR < wallW) {
            // Slanted side walls inside tunnel
            const isLeft = edgeL < wallW;
            const dEdge = isLeft ? edgeL : edgeR;
            let val = 0.24 - vt * 0.06 + (dEdge / wallW) * 0.08 + dither;
            if ((y % 10) === 0) val -= 0.10;
            baseBuf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
            cavWallMask[idx] = 1;
          } else {
            // Deep dark ceiling / tunnel back
            const archD = vt < 0.28 ? 0.12 : 0.04;
            baseBuf[idx] = S[vt < 0.18 ? 1 : 0];
            if (vt > 0.18 && ((y + Math.floor(archD * 10)) & 7) === 0) baseBuf[idx] = S[0];
            cavWallMask[idx] = 2;
          }
        }
      }
    }
  }

  // 3. Descending stairs inside portal (6 crisp perspective steps widening toward foreground)
  const stairTopY = 85;
  const numSteps = 6;
  const stepBounds = [85, 93, 102, 111, 121, 132, 143];
  for (let s = 0; s < numSteps; s++) {
    const sy0 = stepBounds[s];
    const sy1 = stepBounds[s + 1];
    const treadH = Math.max(4, Math.round((sy1 - sy0) * 0.56));
    for (let y = sy0; y < sy1; y++) {
      const t = (y - wallTopY) / (wallBotY - wallTopY);
      const innerL = Math.round(lerp(42, 29, t));
      const innerR = size - 1 - innerL;
      const isTread = (y - sy0) < treadH;
      for (let x = innerL; x <= innerR; x++) {
        const idx = y * size + x;
        occ[idx] = 1;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        if (isTread) {
          stepMask[idx] = s;
          // Base unlit cool grey-blue stair tread
          const v = (y - sy0) / treadH;
          let val = 0.26 + s * 0.05 + (1 - v) * 0.14 + dither;
          if (y === sy0) val += 0.14; // nose edge highlight
          baseBuf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
        } else {
          // Vertical riser face (darker)
          const v = (y - sy0 - treadH) / Math.max(1, sy1 - sy0 - treadH);
          let val = 0.12 + s * 0.02 + v * 0.06 + dither;
          if (y === sy0 + treadH) val -= 0.08;
          baseBuf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
        }
      }
    }
  }

  // Selective outline around main structure before adding foreground handrails
  const baseOutlined = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (occ[i]) { baseOutlined[i] = baseBuf[i]; continue; }
      const n = occ[i - size], s = occ[i + size], w = occ[i - 1], e = occ[i + 1];
      if (n || s || w || e) baseOutlined[i] = n ? outD : (s ? outL : outM);
    }
  }

  // Pre-build foreground silver pipe handrails (left & right) to layer cleanly over lit stairs
  const railBuf = new Uint32Array(size * size);
  const railOcc = new Uint8Array(size * size);

  function drawPipeSeg(x0, y0, x1, y1, rad) {
    const vx = x1 - x0, vy = y1 - y0;
    const len = Math.hypot(vx, vy) || 1;
    const tx = vx / len, ty = vy / len;
    const nx = -ty, ny = tx;
    const minX = Math.max(2, Math.floor(Math.min(x0, x1) - rad - 2));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(x0, x1) + rad + 2));
    const minY = Math.max(2, Math.floor(Math.min(y0, y1) - rad - 2));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(y0, y1) + rad + 2));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const p = (x - x0) * tx + (y - y0) * ty;
        if (p < -rad || p > len + rad) continue;
        const cp = clamp(p, 0, len);
        const dx = x - (x0 + tx * cp), dy = y - (y0 + ty * cp);
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const rn = ((dx * nx + dy * ny) / rad) * (ny < 0 ? -1 : 1);
        const lit = 0.48 - rn * 0.34;
        let val = lit;
        if (rn > -0.62 && rn < -0.25) val = 0.94;
        if (rn > 0.65) val = 0.22;
        const idx = y * size + x;
        railBuf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
        railOcc[idx] = 1;
      }
    }
  }

  function drawHandrail(isLeft) {
    const sgn = isLeft ? -1 : 1;
    const topX = 82 + sgn * 36, topY = 74;
    const botX = 82 + sgn * 56, botY = 128;
    // Vertical posts down to stair side blocks
    drawPipeSeg(topX, topY, topX, topY + 22, 3.0);
    drawPipeSeg(lerp(topX, botX, 0.5), lerp(topY, botY, 0.5), lerp(topX, botX, 0.5), lerp(topY, botY, 0.5) + 22, 3.0);
    drawPipeSeg(botX, botY, botX, botY + 18, 3.2);
    // Lower mid safety bar
    drawPipeSeg(topX, topY + 11, botX, botY + 9, 2.5);
    // Main top silver tubular handrail
    drawPipeSeg(topX, topY, botX, botY, 3.8);
  }
  drawHandrail(true);
  drawHandrail(false);

  const railOutlined = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (railOcc[i]) { railOutlined[i] = railBuf[i]; continue; }
      if (railOcc[i - size] || railOcc[i + size] || railOcc[i - 1] || railOcc[i + 1]) {
        railOutlined[i] = railOcc[i - size] ? outD : outM;
      }
    }
  }

  // Pre-collect stair pixel indices per step for fast illumination update
  const stepPixels = Array.from({ length: numSteps }, () => []);
  const wallGlowPixels = [];
  for (let i = 0; i < size * size; i++) {
    if (stepMask[i] >= 0) stepPixels[stepMask[i]].push(i);
    if (cavWallMask[i] === 1) wallGlowPixels.push(i);
  }

  // Collect handrail overlay pixel indices
  const railIdx = [], railCol = [];
  for (let i = 0; i < size * size; i++) {
    if (railOutlined[i]) { railIdx.push(i); railCol.push(railOutlined[i]); }
  }

  // Ceiling horizontal fluorescent light fixture coordinates
  const lampX0 = 56, lampX1 = 107, lampY0 = 53, lampY1 = 59;

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(baseOutlined);
    const t = frame % 52;
    const light = pulse(t, 2, 8, 28, 46);

    // Subtle light wash cast onto dark tunnel inner side walls when lamp turns on
    if (light > 0.15) {
      for (let k = 0; k < wallGlowPixels.length; k++) {
        const idx = wallGlowPixels[k];
        const y = (idx / size) | 0;
        const dither = (bayer[y & 3][idx & 3] / 16 - 0.5) * 0.20;
        if (light - (y - 52) / 60 + dither > 0.35) {
          data[idx] = y < 68 ? S[3] : S[2];
        }
      }
    }

    // Horizontal ceiling light fixture (housing + glowing tube)
    for (let y = lampY0 - 1; y <= lampY1 + 1; y++) {
      for (let x = lampX0 - 2; x <= lampX1 + 2; x++) {
        const idx = y * size + x;
        if (y === lampY0 - 1 || y === lampY1 + 1 || x === lampX0 - 2 || x === lampX1 + 2) {
          data[idx] = outD;
          continue;
        }
        if (x < lampX0 + 1 || x > lampX1 - 1) {
          data[idx] = S[2]; // fixture end caps
          continue;
        }
        const v = (y - lampY0) / (lampY1 - lampY0);
        if (light > 0.65) data[idx] = v > 0.25 && v < 0.78 ? L[6] : L[4];
        else if (light > 0.25) data[idx] = v > 0.25 && v < 0.78 ? L[4] : L[3];
        else data[idx] = v > 0.25 && v < 0.78 ? L[2] : L[0];
      }
    }

    // Steps light up sequentially from top (inside portal) downward to front
    for (let s = 0; s < numSteps; s++) {
      const stage = pulse(t, 6 + s * 2, 12 + s * 2, 27 + s * 2, 42 + s * 2);
      if (stage > 0.15) {
        const pxList = stepPixels[s];
        const colIdx = stage > 0.78 ? 4 : (stage > 0.48 ? 3 : 2);
        const noseCol = Y[Math.min(Y.length - 1, colIdx)];
        const midLit = stage > 0.65 ? L[4] : (stage > 0.35 ? L[3] : S[4]);
        const backLit = stage > 0.65 ? S[5] : S[3];
        const sy0 = stepBounds[s];
        const sy1 = stepBounds[s + 1];
        const treadH = Math.max(4, Math.round((sy1 - sy0) * 0.56));
        for (let k = 0; k < pxList.length; k++) {
          const idx = pxList[k];
          const y = (idx / size) | 0;
          const x = idx % size;
          // Center pool of warm light tapering toward side walls & back riser crease
          const center = 1 - Math.abs(x - 82) / 54;
          const dy = y - sy0;
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
          if (stage * (0.45 + 0.75 * center) + dither > 0.32) {
            data[idx] = dy === 0 ? noseCol : (dy < treadH - 1 ? midLit : backLit);
          }
        }
      }
    }

    // Overlay silver handrails cleanly in front of lit stairs
    for (let k = 0; k < railIdx.length; k++) {
      data[railIdx[k]] = railCol[k];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return subwayentrance_hi;
},
function(){
const satellitedish_hi = (() => {
  // パラボラアンテナ　12fps・52コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const outD = hex("#161529"), outM = hex("#282c4b"), outL = hex("#3d4670");
  const S = [hex("#1f2138"), hex("#323759"), hex("#4c5680"), hex("#6f82ad"), hex("#96add4"), hex("#bfd5ee"), hex("#e2f1ff"), hex("#ffffff")];
  const W = [hex("#2a2f4d"), hex("#48537d"), hex("#6e82ad"), hex("#9bb3d8"), hex("#c3d6ed"), hex("#e1eefc"), hex("#f4faff"), hex("#ffffff")];
  const C = [hex("#0e417d"), hex("#147cd6"), hex("#46caff"), hex("#c2f4ff")];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // 1. Pre-bake static blue-grey pedestal stand & pivot mount (scaled larger & centered)
  const standBuf = new Uint32Array(size * size);
  const standOcc = new Uint8Array(size * size);
  const pivX = 68, pivY = 92;

  // Heavy circular ground base (no roof)
  const baseCx = 68, baseCy = 136, baseRx = 40, baseRy = 11;
  for (let y = baseCy - baseRy; y <= baseCy + baseRy + 7; y++) {
    for (let x = baseCx - baseRx; x <= baseCx + baseRx; x++) {
      const dx = (x - baseCx) / baseRx;
      if (Math.abs(dx) > 1) continue;
      const topLimit = baseCy - Math.sqrt(Math.max(0, 1 - dx * dx)) * baseRy;
      const botLimit = baseCy + 6 + Math.sqrt(Math.max(0, 1 - dx * dx)) * baseRy * 0.72;
      if (y < topLimit || y > botLimit) continue;
      const idx = y * size + x;
      standOcc[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
      const isSide = y > baseCy + Math.sqrt(Math.max(0, 1 - dx * dx)) * baseRy * 0.52;
      let val = isSide ? (0.26 - dx * 0.16) : (0.60 - dx * 0.22 - ((y - baseCy) / baseRy) * 0.10);
      val += dither;
      standBuf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
    }
  }
  // Anchor bolt heads around base rim
  for (const bx of [baseCx - 26, baseCx + 26, baseCx]) {
    const by = bx === baseCx ? baseCy + 7 : baseCy + 2;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) standBuf[(by + dy) * size + (bx + dx)] = dx < 0 && dy < 0 ? S[6] : S[1];
      }
    }
  }

  // Tapered vertical blue-grey steel column rising from base to pivot housing
  for (let y = pivY; y <= baseCy + 2; y++) {
    const t = (y - pivY) / (baseCy + 2 - pivY);
    const hw = Math.round(11 + t * 5);
    for (let x = baseCx - hw; x <= baseCx + hw; x++) {
      const u = (x - baseCx) / hw;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
      let val = 0.48 - u * 0.30 - Math.abs(u) * 0.12 + dither;
      if (u > -0.60 && u < -0.25) val += 0.24;
      if (y > baseCy - 6) val -= 0.18;
      const idx = y * size + x;
      standBuf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
      standOcc[idx] = 1;
    }
  }

  // Rounded elevation pivot bracket at top of pedestal
  for (let dy = -15; dy <= 15; dy++) {
    for (let dx = -15; dx <= 15; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 14.5) continue;
      const idx = (pivY + dy) * size + (pivX + dx);
      standOcc[idx] = 1;
      const l = 0.46 - dx * 0.022 - dy * 0.025;
      let val = l + (bayer[(pivY + dy) & 3][(pivX + dx) & 3] / 16 - 0.5) * 0.06;
      if (d > 12.2) val = 0.12;
      else if (d < 5.0) val = d < 2.5 ? 0.88 : 0.22;
      standBuf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
    }
  }

  function drawArm(buf, occ, x0, y0, x1, y1, rad, ramp) {
    const vx = x1 - x0, vy = y1 - y0;
    const len = Math.hypot(vx, vy) || 1;
    const tx = vx / len, ty = vy / len;
    const nx = -ty, ny = tx;
    const minX = Math.max(2, Math.floor(Math.min(x0, x1) - rad - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(x0, x1) + rad + 1));
    const minY = Math.max(2, Math.floor(Math.min(y0, y1) - rad - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(y0, y1) + rad + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const p = (x - x0) * tx + (y - y0) * ty;
        if (p < -0.5 || p > len + 0.5) continue;
        const dist = (x - x0) * nx + (y - y0) * ny;
        if (Math.abs(dist) > rad) continue;
        const rn = dist / rad;
        let val = 0.56 - rn * 0.28;
        if (rn < -0.4) val = 0.88;
        const idx = y * size + x;
        buf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
        occ[idx] = 1;
      }
    }
  }

  function renderState(angle) {
    const buf = new Uint32Array(standBuf);
    const occ = new Uint8Array(standOcc);

    const baseTheta = -0.72 + angle;
    const cosT = Math.cos(baseTheta), sinT = Math.sin(baseTheta);
    const ax = cosT, ay = sinT;
    const vx = -sinT, vy = cosT;

    // Larger white parabolic dish filling ~78-82% comfortably
    const dcx = pivX + ax * 4 + vx * (-8);
    const dcy = pivY + ay * 4 + vy * (-8);
    const rx = 29;
    const ry = 60;

    // Rear mounting collar dome behind dish
    const backCx = dcx - ax * 16, backCy = dcy - ay * 16;
    for (let y = Math.max(2, Math.floor(backCy - 23)); y <= Math.min(size - 3, Math.ceil(backCy + 23)); y++) {
      for (let x = Math.max(2, Math.floor(backCx - 23)); x <= Math.min(size - 3, Math.ceil(backCx + 23)); x++) {
        const dx = x - backCx, dy = y - backCy;
        const u = dx * ax + dy * ay;
        const v = dx * vx + dy * vy;
        const d = Math.hypot(u / 20, v / 22);
        if (d > 1) continue;
        const idx = y * size + x;
        const l = 0.25 + (1 - d) * 0.24 - (dy / 22) * 0.20;
        buf[idx] = S[clamp(Math.floor(l * (S.length - 1)), 0, S.length - 1)];
        occ[idx] = 1;
      }
    }

    const scanR = 76;
    const minX = Math.max(4, Math.floor(dcx - scanR));
    const maxX = Math.min(size - 5, Math.ceil(dcx + scanR));
    const minY = Math.max(4, Math.floor(dcy - scanR));
    const maxY = Math.min(size - 5, Math.ceil(dcy + scanR));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - dcx, dy = y - dcy;
        const u = dx * ax + dy * ay;
        const v = dx * vx + dy * vy;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;

        const vNorm = v / ry;
        if (Math.abs(vNorm) <= 1.0) {
          const backMaxU = Math.sqrt(Math.max(0, 1 - vNorm * vNorm)) * rx * 0.16;
          const backMinU = -26 * (1 - vNorm * vNorm * 0.85) - Math.sqrt(Math.max(0, 1 - vNorm * vNorm)) * rx * 0.66;
          if (u >= backMinU && u <= backMaxU) {
            const idx = y * size + x;
            const depth = (u - backMinU) / Math.max(1, backMaxU - backMinU);
            let val = 0.22 + depth * 0.34 - vNorm * 0.18 + dither;
            if (Math.abs(Math.abs(vNorm) - 0.52) < 0.025) val -= 0.14;
            buf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
            occ[idx] = 1;
          }
        }

        const e = Math.hypot(u / rx, v / ry);
        if (e <= 1.0) {
          const idx = y * size + x;
          occ[idx] = 1;
          if (e > 0.90) {
            const rimL = 0.84 - (u / rx) * 0.14 - (dy / ry) * 0.18 + dither;
            buf[idx] = W[clamp(Math.floor(rimL * (W.length - 1)), 0, W.length - 1)];
          } else {
            const nx = -(dx / ry) * 0.72 + ax * 0.4;
            const ny = -(dy / ry) * 0.72 + ay * 0.4;
            let val = 0.64 + (nx * -0.45 + ny * -0.58) * 0.38 + (1 - e * e) * 0.10 + dither;
            if (Math.abs(e - 0.48) < 0.025) val -= 0.14;
            if (Math.abs(v) < 0.9 || Math.abs(u) < 0.9) val -= 0.10;
            if (e > 0.82 && nx * -0.5 + ny * -0.5 < 0) val -= 0.18 * ((e - 0.82) / 0.08);
            buf[idx] = W[clamp(Math.floor(val * (W.length - 1)), 0, W.length - 1)];
          }
        }
      }
    }

    // Center collar cap where feed arms converge on dish axis
    const hubX = Math.round(dcx - ax * 5), hubY = Math.round(dcy - ay * 5);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 36) {
          const idx = (hubY + dy) * size + (hubX + dx);
          buf[idx] = S[dx < 0 && dy < 0 ? 4 : 1];
        }
      }
    }

    // Receiver horn (LNB) floating out along dish axis + 3 crisp thin support arms
    const feedX = dcx + ax * 56, feedY = dcy + ay * 56;
    const p0x = dcx + vx * (-50) + ax * 2, p0y = dcy + vy * (-50) + ay * 2;
    const p1x = dcx + vx * 50 + ax * 2, p1y = dcy + vy * 50 + ay * 2;
    const p2x = dcx - ax * 12 + vx * 2, p2y = dcy - ay * 12 + vy * 2;

    drawArm(buf, occ, p0x, p0y, feedX, feedY, 2.2, S);
    drawArm(buf, occ, p1x, p1y, feedX, feedY, 2.2, S);
    drawArm(buf, occ, p2x, p2y, feedX, feedY, 2.4, S);

    // Larger bold LNB receiver cylinder & crisp glowing cyan antenna lens facing dish
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const px = Math.round(feedX + dx), py = Math.round(feedY + dy);
        if (px < 4 || px >= size - 4 || py < 4 || py >= size - 4) continue;
        const u = dx * ax + dy * ay;
        const v = dx * vx + dy * vy;
        if (u >= -9 && u <= 11 && Math.abs(v) <= (u < -2 ? 9.2 : 6.8)) {
          const idx = py * size + px;
          occ[idx] = 1;
          if (u < -4) {
            buf[idx] = Math.abs(v) < 5.5 ? C[u < -6.2 ? 3 : 2] : C[0];
          } else if (u > 7) {
            buf[idx] = S[v < 0 ? 4 : 1];
          } else {
            const lit = 0.56 - (v / 6.8) * 0.34;
            buf[idx] = S[clamp(Math.floor(lit * (S.length - 1)), 0, S.length - 1)];
          }
        }
      }
    }

    // Re-stamp pivot joint bolt cleanly in front
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.5) continue;
        const idx = (pivY + dy) * size + (pivX + dx);
        buf[idx] = d > 4.2 ? S[0] : (dx < 0 && dy < 0 ? S[6] : S[2]);
        occ[idx] = 1;
      }
    }

    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { out[i] = buf[i]; continue; }
        const n = occ[i - size], s = occ[i + size], w = occ[i - 1], e = occ[i + 1];
        if (n || s || w || e) out[i] = n ? outD : (s ? outL : outM);
      }
    }
    return out;
  }

  // Lazy pose cache for ultra-fast init (<2ms) & crisp rotation
  const nStates = 13;
  const poseCache = new Array(nStates);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 52;
    const sweep = pulse(t, 2, 16, 20, 41);
    const st = Math.round((nStates - 1) * sweep);
    if (!poseCache[st]) poseCache[st] = renderState(0.30 * (st / (nStates - 1)) - 0.06);
    data.set(poseCache[st]);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return satellitedish_hi;
},
function(){
const elevatordoor_hi = (() => {
  // エレベーターの扉　12fps・46コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const outD = hex("#161428"), outM = hex("#282a47"), outL = hex("#3e456e");
  const S = [hex("#202138"), hex("#35395b"), hex("#515c87"), hex("#7486b0"), hex("#9db3d8"), hex("#c3d8f0"), hex("#e2f1ff"), hex("#ffffff")];
  const W = [hex("#38344c"), hex("#58546e"), hex("#7e7c96"), hex("#a8a8bf"), hex("#d2d4e3"), hex("#eceef5")];
  const G = [hex("#0a4a57"), hex("#128379"), hex("#27b857"), hex("#65e358"), hex("#c5f982"), hex("#f2ffd9")];
  const Y = [hex("#7a5116"), hex("#d99a1e"), hex("#ffd449"), hex("#fff6bd")];
  const P = [hex("#6d1e32"), hex("#d93c4d"), hex("#ff8885"), hex("#ffe2df")];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Outer stainless elevator surround frame
  const fx0 = 26, fx1 = 138, fy0 = 18, fy1 = 144;
  // Inner door opening aperture
  const dx0 = 44, dx1 = 119, dy0 = 45, dy1 = 133;

  for (let y = fy0; y <= fy1; y++) {
    for (let x = fx0; x <= fx1; x++) {
      // Rounded top & bottom outer corners
      const cornerDx = Math.max(0, fx0 + 6 - x, x - (fx1 - 6));
      const cornerDy = Math.max(0, fy0 + 6 - y, y - (fy1 - 6));
      if (cornerDx * cornerDx + cornerDy * cornerDy > 36) continue;

      const idx = y * size + x;
      occ[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;

      // Check if inside the recessed elevator doorway aperture
      if (x >= dx0 && x <= dx1 && y >= dy0 && y <= dy1) {
        const u = (x - dx0) / (dx1 - dx0);
        const v = (y - dy0) / (dy1 - dy0);
        // Back wall of interior cab visible when doors open
        const inBackWall = u > 0.14 && u < 0.86 && v > 0.09 && v < 0.82;
        if (inBackWall) {
          // Cream-grey lit interior cab rear panel
          let val = 0.78 - Math.abs(u - 0.5) * 0.24 - v * 0.20 + dither;
          // Panel vertical seam
          if (Math.abs(u - 0.5) < 0.015) val -= 0.16;
          // Soft top shadow under cab ceiling
          if (v < 0.16) val -= 0.24 * (1 - (v - 0.09) / 0.07);
          baseBuf[idx] = W[clamp(Math.floor(val * (W.length - 1)), 0, W.length - 1)];

          // Horizontal stainless handrail inside cab at waist height
          if (y >= 88 && y <= 96 && u > 0.16 && u < 0.84) {
            const rv = (y - 88) / 8;
            let hv;
            if (rv < 0.15 || rv > 0.85) hv = 0.08;
            else if (rv < 0.42) hv = 0.94;
            else if (rv < 0.65) hv = 0.55;
            else hv = 0.28;
            baseBuf[idx] = S[clamp(Math.floor(hv * (S.length - 1)), 0, S.length - 1)];
          }
          // Handrail end brackets
          if ((Math.abs(u - 0.19) < 0.025 || Math.abs(u - 0.81) < 0.025) && y >= 89 && y <= 99) {
            baseBuf[idx] = S[1];
          }
        } else if (v >= 0.82) {
          // Dark cab floor receding inside
          const fv = (v - 0.82) / 0.18;
          let val = 0.20 + fv * 0.22 + dither;
          if (v > 0.94) val = 0.12;
          baseBuf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
        } else {
          // Shaded dark interior side walls and ceiling shadow
          baseBuf[idx] = v < 0.10 ? S[0] : (u < 0.14 || u > 0.86 ? S[1] : S[0]);
        }
        continue;
      }

      // Outer brushed stainless steel frame surround
      const u = (x - fx0) / (fx1 - fx0);
      const v = (y - fy0) / (fy1 - fy0);
      let val = 0.62 - u * 0.18 - v * 0.16 + dither;
      // Subtle horizontal brushed reflection band across top header
      if (y < dy0) {
        if (y >= fy0 + 2 && y <= fy0 + 6) val += 0.24;
        if (y > dy0 - 5) val -= 0.18;
        if (u > 0.08 && u < 0.36 && y < dy0 - 8) val += 0.16;
      }
      // Side jamb highlight bevel
      if (x === dx0 - 1 || x === dx0 - 2) val -= 0.26;
      if (x === dx1 + 1 || x === dx1 + 2) val += 0.14;
      if (y === dy0 - 1 || y === dy0 - 2) val -= 0.28;
      if (y === dy1 + 1 || y === dy1 + 2) val += 0.16;
      // Bottom floor sill track
      if (y > dy1 && y <= dy1 + 6 && x >= dx0 - 2 && x <= dx1 + 2) {
        val = (y % 2 === 0) ? 0.16 : 0.42;
      }
      // Outer metallic bevel rim
      if (y < fy0 + 3) val += 0.16;
      if (y > fy1 - 4) val -= 0.22;
      if (x < fx0 + 3) val += 0.10;
      if (x > fx1 - 3) val -= 0.16;
      // Subtle vertical brushed sheen
      if ((x & 3) === 0 && y >= dy0) val += 0.03;
      baseBuf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
    }
  }

  // Right-side hall call button panel (NO numbers, only tiny up/down round buttons)
  const px0 = 123, px1 = 134, py0 = 76, py1 = 108;
  for (let y = py0; y <= py1; y++) {
    for (let x = px0; x <= px1; x++) {
      const idx = y * size + x;
      if (y === py0 || y === py1 || x === px0 || x === px1) baseBuf[idx] = S[0];
      else baseBuf[idx] = (y === py0 + 1 || x === px0 + 1) ? S[2] : S[1];
    }
  }
  function drawButton(bx, by, ramp) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        const idx = (by + dy) * size + (bx + dx);
        baseBuf[idx] = d > 2.4 ? ramp[0] : (dx < 0 && dy < 0 ? ramp[3] : (dx <= 0 && dy <= 0 ? ramp[2] : ramp[1]));
      }
    }
  }
  drawButton(128, 86, Y);
  drawButton(128, 99, P);

  // Header arrival lamp housing (dark recessed window at center top)
  const lx0 = 66, lx1 = 97, ly0 = 23, ly1 = 41;
  for (let y = ly0; y <= ly1; y++) {
    for (let x = lx0; x <= lx1; x++) {
      const idx = y * size + x;
      if (y === ly0 || y === ly1 || x === lx0 || x === lx1) baseBuf[idx] = S[0];
      else baseBuf[idx] = S[1];
    }
  }

  // Selective outline around elevator frame
  const baseOutlined = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (occ[i]) { baseOutlined[i] = baseBuf[i]; continue; }
      const n = occ[i - size], s = occ[i + size], w = occ[i - 1], e = occ[i + 1];
      if (n || s || w || e) baseOutlined[i] = n ? outD : (s ? outL : outM);
    }
  }
  for (let y = fy1 - 1; y < size - 2; y++) {
    for (let x = fx0; x <= fx1; x++) {
      const i = y * size + x;
      if (!baseOutlined[i] && occ[i - size]) baseOutlined[i] = outD;
    }
  }

  // Pre-build left and right brushed stainless elevator door panels
  const doorW = 38, doorH = dy1 - dy0 + 1;
  const doorL = new Uint32Array(doorW * doorH);
  const doorR = new Uint32Array(doorW * doorH);

  function buildDoor(buf, isRight) {
    for (let j = 0; j < doorH; j++) {
      const v = j / (doorH - 1);
      for (let i = 0; i < doorW; i++) {
        const u = i / (doorW - 1);
        const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.05;
        let val = 0.66 - v * 0.14 - (isRight ? u : (1 - u)) * 0.08 + dither;
        // Diagonal glossy stainless reflection streak across both doors
        const diag = u * 0.68 + v * 0.52;
        if (diag > 0.34 && diag < 0.52) val += 0.24;
        else if (diag > 0.58 && diag < 0.66) val += 0.12;
        // Fine vertical brushed steel grain
        if ((i & 3) === 1) val += 0.04;
        // Bottom metallic kick plate band
        if (j > doorH - 7) val -= 0.24;
        // Edge shadow at meeting center seam and outer edge
        const seam = isRight ? i === 0 : i === doorW - 1;
        const inner = isRight ? i === 1 : i === doorW - 2;
        if (seam) val = 0.06;
        else if (inner) val -= 0.26;
        if (j === 0) val -= 0.18;
        if (j === doorH - 1) val = 0.10;
        buf[j * doorW + i] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
      }
    }
  }
  buildDoor(doorL, false);
  buildDoor(doorR, true);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(baseOutlined);
    const t = frame % 46;
    const gap = Math.round(31 * pulse(t, 7, 18, 26, 37));
    const lit = t >= 3 && t < 39;

    // Render left & right sliding doors clipped cleanly inside doorway aperture
    const lxBase = dx0 - gap;
    const rxBase = dx0 + doorW - gap + 2 * gap;
    for (let j = 0; j < doorH; j++) {
      const ty = dy0 + j;
      const row = ty * size;
      // Left door
      for (let i = 0; i < doorW; i++) {
        const tx = lxBase + i;
        if (tx >= dx0 && tx <= dx1) data[row + tx] = doorL[j * doorW + i];
      }
      // Right door
      for (let i = 0; i < doorW; i++) {
        const tx = rxBase + i;
        if (tx >= dx0 && tx <= dx1) data[row + tx] = doorR[j * doorW + i];
      }
    }

    // Green upward-pointing triangle arrival indicator lamp
    const tCx = 81.5, tTop = 26, tBot = 38;
    for (let y = tTop; y <= tBot; y++) {
      const frac = (y - tTop) / (tBot - tTop);
      const hw = frac * 9.5;
      for (let x = Math.floor(tCx - hw); x <= Math.ceil(tCx + hw); x++) {
        const idx = y * size + x;
        if (!lit) {
          data[idx] = G[0];
        } else {
          const dCenter = Math.hypot((x - tCx) / Math.max(1, hw), (y - 33) / 6);
          data[idx] = dCenter < 0.35 ? G[5] : (dCenter < 0.65 ? G[4] : (y === tBot ? G[2] : G[3]));
        }
      }
    }
    // Subtle glow rim around lit triangle inside housing
    if (lit) {
      for (let y = ly0 + 1; y < ly1; y++) {
        for (let x = lx0 + 1; x < lx1; x++) {
          const idx = y * size + x;
          if (data[idx] !== S[1]) continue;
          const distTri = Math.hypot(x - tCx, y - 33);
          if (distTri < 11.5 && ((x + y) & 1) === 0) data[idx] = G[1];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return elevatordoor_hi;
},
function(){
const rubberboat_hi = (() => {
  // ゴムボート　12fps・44コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const outD = hex("#1b1224"), outM = hex("#361f2f"), outL = hex("#572c2a");
  const O = [hex("#5b1e14"), hex("#872d18"), hex("#b83e18"), hex("#e25517"), hex("#f87a24"), hex("#ffa638"), hex("#ffd168"), hex("#fff0b5")];
  const S = [hex("#1f2036"), hex("#353959"), hex("#515b85"), hex("#7688b0"), hex("#a0b4d8"), hex("#c9dbf4"), hex("#ebf5ff"), hex("#ffffff")];
  const K = [hex("#14121f"), hex("#252336"), hex("#3b3b54"), hex("#606782")];
  const R = [hex("#7a1534"), hex("#c4203b"), hex("#f7434b"), hex("#ff9e92")];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Oblique 3/4 view matching 16bit: facing right, tilted slightly so far rim, interior deck, near thick flank & stern outboard motor all read clearly!
  function buildHull() {
    const buf = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);

    // Coordinate transform along oblique boat centerline: stern left-lower (46, 98), bow right-upper (136, 74)
    const sx0 = 44, sy0 = 96;
    const bx0 = 136, by0 = 70;
    const vx = bx0 - sx0, vy = by0 - sy0;
    const len = Math.hypot(vx, vy);
    const ux = vx / len, uy = vy / len; // stern -> bow
    const nx = -uy, ny = ux;            // points down-right across boat width (Wait: check sign!)
    // Make (px, py) positive downward (near side)
    const wx = uy > 0 ? -uy : uy, wy = ux; // wait: simpler explicit unit vector
    // ux=+0.96, uy=-0.27. Downward perpendicular = (+0.27, +0.96)
    const dxU = -uy, dyU = ux;

    // Tube oval half-width across perspective view (foreshortened vertically)
    function widthAt(s) {
      if (s < 0.08) return 24;
      if (s < 0.65) return 25;
      const t = clamp((s - 0.65) / 0.35, 0, 1);
      return 25 * Math.sqrt(Math.max(0, 1 - t * t));
    }

    // 1. Interior slatted floor deck & silver benches inside boat cavity
    for (let y = 36; y <= 132; y++) {
      for (let x = 24; x <= 148; x++) {
        const dx = x - sx0, dy = y - sy0;
        const proj = dx * ux + dy * uy;
        const s = proj / len;
        if (s < 0.02 || s > 0.96) continue;
        const off = dx * dxU + dy * dyU;
        const hw = widthAt(s);
        if (Math.abs(off) > hw) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        let val = 0.24 + (1 - Math.abs(off) / hw) * 0.14 - (off / hw) * 0.08 + dither;
        // Deck floor slat seams
        if (Math.abs((proj % 18) - 9) < 1.0) val -= 0.10;
        // Bench seat across middle interior
        if (s > 0.34 && s < 0.54) {
          val = s < 0.36 || s > 0.52 ? 0.12 : (0.72 - (off / hw) * 0.18 + dither);
        }
        buf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
      }
    }

    // 2. Lower thick side skirt of inflated pontoon (adds 3/4 oblique height & underside shadow!)
    const tubeR = 13.5;
    const samplePts = [];
    // Stern transom bar across back
    for (let k = -8; k <= 8; k++) {
      const f = k / 8;
      samplePts.push([sx0 + dxU * (f * 24), sy0 + dyU * (f * 24), 1.0, false]);
    }
    // Far upper tube & near lower tube running toward bow
    for (let k = 0; k <= 40; k++) {
      const s = k / 40;
      const hw = widthAt(s);
      const cx = sx0 + ux * (s * len), cy = sy0 + uy * (s * len);
      // Far rim slightly smaller/higher
      samplePts.push([cx - dxU * hw, cy - dyU * hw, 0.90, true]);
      // Near rim slightly lower/thicker
      samplePts.push([cx + dxU * hw, cy + dyU * hw, 1.08, false]);
    }

    // Draw side wall thickness below near tube (gives huge 3D chunkiness!)
    for (let k = 0; k <= 40; k++) {
      const s = k / 40;
      const hw = widthAt(s);
      const cx = sx0 + ux * (s * len) + dxU * hw;
      const cy = sy0 + uy * (s * len) + dyU * hw;
      for (let h = 0; h <= 16; h++) {
        for (let ox = -9; ox <= 9; ox++) {
          const d = Math.hypot(ox / 9.5, (h - 7) / 11);
          if (d > 1.0) continue;
          const px = Math.round(cx + ox), py = Math.round(cy + h + 1);
          if (px < 4 || px >= size - 4 || py < 4 || py >= size - 4) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          const val = 0.34 - (h / 16) * 0.24 + (bayer[py & 3][px & 3] / 16 - 0.5) * 0.05;
          buf[idx] = O[clamp(Math.floor(val * (O.length - 1)), 0, O.length - 1)];
        }
      }
    }

    // Draw main inflated cylindrical orange pontoon tubes back-to-front
    // Far tube first, then stern transom, then near tube + pointed curved bow nose
    const sorted = [];
    for (let k = 0; k <= 40; k++) {
      const s = k / 40;
      const hw = widthAt(s);
      const cx = sx0 + ux * (s * len), cy = sy0 + uy * (s * len);
      sorted.push([cx - dxU * hw, cy - dyU * hw, tubeR * 0.90, s, -1]);
    }
    for (let k = -8; k <= 8; k++) {
      const f = k / 8;
      sorted.push([sx0 + dxU * (f * 23), sy0 + dyU * (f * 23), tubeR * 0.92, 0, 0]);
    }
    for (let k = 0; k <= 40; k++) {
      const s = k / 40;
      const hw = widthAt(s);
      const cx = sx0 + ux * (s * len), cy = sy0 + uy * (s * len);
      sorted.push([cx + dxU * hw, cy + dyU * hw, tubeR * 1.06, s, 1]);
    }

    for (const [cx, cy, r, s, side] of sorted) {
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (px < 4 || px >= size - 4 || py < 4 || py >= size - 4) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          const rn = d / r;
          const nz = Math.sqrt(Math.max(0, 1 - rn * rn));
          const dotL = (dx / r) * -0.45 + (dy / r) * -0.68 + nz * 0.58;
          const dither = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.05;
          let val = 0.28 + 0.56 * Math.max(0, dotL) + (side === -1 ? 0.05 : -0.02) + dither;
          if (dotL > 0.85) val = 0.98;
          // Moulded tube seam weld bands
          if (Math.abs(s - 0.30) < 0.015 || Math.abs(s - 0.64) < 0.015) val -= 0.22;
          buf[idx] = O[clamp(Math.floor(val * (O.length - 1)), 0, O.length - 1)];
        }
      }
    }

    // Crisp rubber highlight streak near right curved bow
    for (let k = -5; k <= 5; k++) {
      const hx = Math.round(135 + k * 0.4), hy = Math.round(62 + k * 0.8);
      if (hx >= 4 && hx < size - 4 && hy >= 4 && hy < size - 4) {
        buf[hy * size + hx] = O[7];
        buf[hy * size + hx + 1] = O[6];
      }
    }

    // 3. Black grab-rope sagging along far & near inflated edges + dark rubber patch mounts
    function ropePath(side) {
      const anchors = [];
      for (const s of [0.16, 0.42, 0.68]) {
        const hw = widthAt(s) + (side > 0 ? 4 : -2);
        const cx = sx0 + ux * (s * len) + dxU * hw * side;
        const cy = sy0 + uy * (s * len) + dyU * hw * side + (side > 0 ? -4 : -8);
        anchors.push([cx, cy]);
      }
      for (let i = 0; i < anchors.length - 1; i++) {
        const [x0, y0] = anchors[i], [x1, y1] = anchors[i + 1];
        for (let k = 0; k <= 20; k++) {
          const f = k / 20;
          const rx = Math.round(x0 + (x1 - x0) * f);
          const ry = Math.round(y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * (side > 0 ? 6 : 4));
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (dx * dx + dy * dy > 4) continue;
              const idx = (ry + dy) * size + (rx + dx);
              buf[idx] = dy < 0 && Math.abs(dx) <= 1 ? K[3] : K[0];
              occ[idx] = 1;
            }
          }
        }
      }
      // Patch ring mounts
      for (const [ax, ay] of anchors) {
        const rx = Math.round(ax), ry = Math.round(ay);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            if (Math.hypot(dx / 4, dy / 3) > 1) continue;
            const idx = (ry + dy) * size + (rx + dx);
            buf[idx] = (dx * dx + dy * dy) > 6 ? K[0] : (dx < 0 && dy < 0 ? S[6] : S[3]);
            occ[idx] = 1;
          }
        }
      }
    }
    ropePath(-1);
    ropePath(1);

    // Extra side rub-rail stripe wrapping near hull flank
    for (let k = 0; k <= 36; k++) {
      const s = k / 36;
      const hw = widthAt(s);
      const px = Math.round(sx0 + ux * (s * len) + dxU * hw);
      const py = Math.round(sy0 + uy * (s * len) + dyU * hw + 10);
      if (px >= 4 && px < size - 4 && py >= 4 && py < size - 4) {
        buf[py * size + px] = O[1];
        buf[(py + 1) * size + px] = O[0];
      }
    }

    return { buf, occ };
  }

  // Prominent upright stern outboard motor matching 16bit (mounted high on left stern transom!)
  function buildMotor() {
    const w = 44, h = 74;
    const buf = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);
    // Engine cowl housing on top (x: 4..38, y: 4..30)
    for (let y = 4; y <= 30; y++) {
      for (let x = 4; x <= 38; x++) {
        const dx = Math.max(0, 10 - x, x - 32);
        const dy = Math.max(0, 10 - y, y - 24);
        if (dx * dx + dy * dy > 36) continue;
        const idx = y * w + x;
        occ[idx] = 1;
        const u = (x - 4) / 34, v = (y - 4) / 26;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        let val = 0.72 - v * 0.34 - u * 0.16 + dither;
        if (v < 0.25 && u > 0.14 && u < 0.65) val += 0.24;
        buf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
        // Bright red stripe across engine cowl
        if (y >= 19 && y <= 23 && x >= 7 && x <= 35) {
          buf[idx] = R[y === 19 ? 3 : (y <= 21 ? 2 : 1)];
        }
      }
    }
    // Thick vertical lower shaft down into water area
    for (let y = 28; y <= 66; y++) {
      const hw = y < 54 ? 7 : 8;
      for (let x = 22 - hw; x <= 22 + hw; x++) {
        const idx = y * w + x;
        occ[idx] = 1;
        const u = (x - 22) / hw;
        const val = 0.50 - u * 0.28 - Math.abs(u) * 0.14;
        buf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
      }
    }
    // Bottom fin / skeg pointing left
    for (let y = 56; y <= 68; y++) {
      for (let x = 8; x <= 16; x++) {
        if (y < 58 + (16 - x) * 0.5) continue;
        const idx = y * w + x;
        occ[idx] = 1;
        buf[idx] = S[x < 12 ? 1 : 3];
      }
    }
    return { buf, occ, w, h, ox: 12, oy: 42 };
  }

  const hull = buildHull();
  const motor = buildMotor();

  function renderRotated(angle, motorVibY) {
    const buf = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);
    const cx = 82, cy = 86;
    const c = Math.cos(angle), s = Math.sin(angle);

    // Draw upright motor mounted on left stern transom
    const mW = motor.w, mH = motor.h;
    for (let y = 24; y < 130; y++) {
      for (let x = 6; x < 70; x++) {
        const rx = x - cx, ry = y - cy;
        const sx = Math.round(c * rx + s * ry + cx) - motor.ox;
        const sy = Math.round(c * ry - s * rx + cy) - (motor.oy + motorVibY);
        if (sx < 0 || sx >= mW || sy < 0 || sy >= mH) continue;
        const mi = sy * mW + sx;
        if (!motor.occ[mi]) continue;
        const di = y * size + x;
        buf[di] = motor.buf[mi];
        occ[di] = 1;
      }
    }

    // Draw hull over stern mount seam
    for (let y = 20; y < size - 16; y++) {
      for (let x = 16; x < size - 6; x++) {
        const rx = x - cx, ry = y - cy;
        const sx = Math.round(c * rx + s * ry + cx);
        const sy = Math.round(c * ry - s * rx + cy);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        if (!hull.occ[si]) continue;
        const di = y * size + x;
        buf[di] = hull.buf[si];
        occ[di] = 1;
      }
    }

    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { out[i] = buf[i]; continue; }
        const n = occ[i - size], so = occ[i + size], w = occ[i - 1], e = occ[i + 1];
        if (n || so || w || e) out[i] = n ? outD : (so ? outL : outM);
      }
    }
    return out;
  }

  // Lazy pose cache keeps init <10ms AND frame avg <0.2ms
  const nAng = 9;
  const poseCache = new Map();

  return function(frame = 0) {
    const t = frame % 44;
    const wave = Math.sin(t * Math.PI / 22);
    const ang = -0.10 * wave;
    const aIdx = clamp(Math.round(((ang + 0.10) / 0.20) * (nAng - 1)), 0, nAng - 1);
    const vIdx = (t % 4 < 2) ? 0 : 1;
    const key = vIdx * 16 + aIdx;
    let img = poseCache.get(key);
    if (!img) {
      img = renderRotated(-0.10 + (aIdx / (nAng - 1)) * 0.20, vIdx === 0 ? 0 : -2);
      poseCache.set(key, img);
    }
    data.set(img);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rubberboat_hi;
},
function(){
const rollercoaster_hi = (() => {
  // ジェットコースター　12fps・52コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const outD = hex("#1b1224"), outM = hex("#361f32"), outL = hex("#542d3b");
  const R = [hex("#4d0d24"), hex("#781330"), hex("#a81933"), hex("#d52639"), hex("#f24148"), hex("#ff6e68"), hex("#ffa89e"), hex("#ffddd5"), hex("#fff6f2")];
  const Y = [hex("#58270f"), hex("#8b4214"), hex("#be6719"), hex("#e6951f"), hex("#ffbe28"), hex("#ffdc5c"), hex("#fff09c"), hex("#fffcd6")];
  const B = [hex("#101e46"), hex("#163475"), hex("#1a50ab"), hex("#2275dd"), hex("#47a3ff"), hex("#8bd6ff"), hex("#d2f1ff")];
  const S = [hex("#1f2036"), hex("#35395b"), hex("#515c86"), hex("#7688b2"), hex("#a0b5da"), hex("#c9dbf4"), hex("#ecf5ff"), hex("#ffffff")];
  const T = [hex("#13121e"), hex("#222133"), hex("#35354c"), hex("#4f526d")]; // dark rubber tire ramp
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function buildCarBody() {
    const buf = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);

    // 1. Tall rounded bucket seats (rear x: 30..58, front x: 69..97) with plush cushion & sculpted shell
    for (const sx of [30, 69]) {
      const syTop = 19, syBot = 62;
      for (let y = syTop; y <= syBot; y++) {
        const v = (y - syTop) / (syBot - syTop);
        // Rounded arched headrest top tapering slightly downward
        let wOff = 0;
        if (v < 0.22) {
          const tv = 1 - v / 0.22;
          wOff = Math.round(tv * tv * 6);
        }
        const leftX = sx + wOff;
        const rightX = sx + 26 - wOff;
        for (let x = leftX; x <= rightX; x++) {
          const idx = y * size + x;
          occ[idx] = 1;
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
          const shellSplit = sx + 12;
          if (x < shellSplit) {
            // Sculpted grey-blue rear fiberglass shell
            const u = (x - leftX) / Math.max(1, shellSplit - leftX);
            let val = 0.62 - u * 0.24 - v * 0.16 + dither;
            if (x <= leftX + 2) val += 0.20; // rim catchlight on left edge
            if (v < 0.08) val += 0.16;
            buf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
          } else {
            // Royal blue tufted cushion front facing right
            const u = (x - shellSplit) / Math.max(1, rightX - shellSplit);
            let val = 0.60 - v * 0.18 - Math.abs(u - 0.35) * 0.22 + dither;
            // Plush bolster sheen near headrest & upper backrest
            if (v < 0.14) val += 0.26;
            else if (v > 0.24 && v < 0.32) val -= 0.24; // stitched headrest crease
            else if (u < 0.12) val -= 0.22; // seam against shell
            else if (u > 0.30 && u < 0.62 && v < 0.65) val += 0.16; // soft cushion puff
            if (v > 0.88) val -= 0.20;
            buf[idx] = B[clamp(Math.floor(val * (B.length - 1)), 0, B.length - 1)];
          }
        }
      }
      // Subtle molded ridge separating headrest cushion
      for (let x = sx + 12; x <= sx + 25; x++) {
        const y = syTop + 12;
        if (occ[y * size + x]) buf[y * size + x] = B[0];
      }
    }

    // 2. Plump, thick, glossy red streamlined coaster car body (matching 16bit chunky proportions!)
    const bodyTop = 55, bodyBot = 104;
    const backX = 24;
    for (let y = bodyTop; y <= bodyBot; y++) {
      const v = (y - bodyTop) / (bodyBot - bodyTop); // 0 top .. 1 bottom
      // Smooth full-bodied rounded nose bulging generously on right (zero sharp beak!)
      let noseX;
      if (v < 0.56) {
        const tn = 1 - v / 0.56;
        noseX = 114 + Math.round(28 * Math.sqrt(Math.max(0, 1 - tn * tn * 0.92)));
      } else {
        const tn = (v - 0.56) / 0.44;
        noseX = 142 - Math.round(16 * tn * tn);
      }
      // Softly rounded rear bumper profile on left
      let leftEdge = backX;
      if (v < 0.10) leftEdge += Math.round((1 - v / 0.10) * 3);
      else if (v > 0.82) leftEdge += Math.round(((v - 0.82) / 0.18) * 6);

      for (let x = leftEdge; x <= noseX; x++) {
        const idx = y * size + x;
        occ[idx] = 1;
        const u = (x - leftEdge) / Math.max(1, noseX - leftEdge);
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;

        // Cylindrical/convex glossy red paint curve top-to-bottom
        const roundV = Math.sin(clamp(v, 0, 1) * Math.PI);
        let val = 0.24 + 0.36 * roundV + (1 - v) * 0.24 - u * 0.06 + dither;

        // Broad curved candy-red specular band along upper shoulder
        const glossCenter = 0.15 + u * u * 0.08;
        if (Math.abs(v - glossCenter) < 0.075 && u > 0.04 && u < 0.92) {
          val += 0.28;
          if (Math.abs(v - glossCenter) < 0.036 && u > 0.10 && u < 0.56) val = 0.96; // crisp glossy reflection streak
        }
        // Secondary warm specular highlight wrapping curved front nose
        const noseDist = Math.hypot((x - 131) / 9, (y - 68) / 10);
        if (noseDist < 1.0) val += (1 - noseDist) * 0.26;

        // Thick sculpted rear-to-nose yellow racing stripe sweeping upward toward front
        const stripeY = 0.57 - Math.pow(u, 1.35) * 0.14;
        const stripeHalf = 0.095 + (1 - u) * 0.015;
        if (Math.abs(v - stripeY) < stripeHalf && x > leftEdge + 5 && x < noseX - 3) {
          const sv = (v - stripeY) / stripeHalf; // -1..1
          let yv = 0.72 - sv * 0.26 + dither;
          if (sv < -0.55) yv += 0.20;
          if (sv > 0.65) yv -= 0.28;
          // Crisp dark red shadow groove under stripe
          if (sv > 0.85) { buf[idx] = R[1]; continue; }
          buf[idx] = Y[clamp(Math.floor(yv * (Y.length - 1)), 0, Y.length - 1)];
          continue;
        }

        // Deep ruby lower body roll shadow & bounce light along very bottom
        if (v > 0.74 && v < 0.90) val -= 0.18;
        if (v >= 0.90) val -= 0.26;
        // Slight vertical panel seam between rear & front passenger compartments
        if (Math.abs(x - 67) <= 0.5 && v > 0.18 && v < 0.85) val -= 0.16;
        // Edge rounding darkness at left & right contours
        if (x === leftEdge || x === noseX) val -= 0.22;
        if (y === bodyTop) val = 0.30;

        buf[idx] = R[clamp(Math.floor(val * (R.length - 1)), 0, R.length - 1)];
      }
    }

    // Small recessed seat-side cutout along upper edge of red body
    for (const cx0 of [58, 97]) {
      for (let y = bodyTop; y <= bodyTop + 3; y++) {
        for (let x = cx0; x <= cx0 + 2; x++) {
          buf[y * size + x] = R[1];
        }
      }
    }

    // Front circular headlight/bumper badge tucked neatly on nose cheek
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        const idx = (81 + dy) * size + (135 + dx);
        if (d > 3.2) buf[idx] = R[0];
        else if (d < 1.8 && dx <= 0 && dy <= 0) buf[idx] = Y[7];
        else buf[idx] = Y[d < 2.2 ? 5 : 2];
      }
    }

    // 3. Sturdy undercarriage steel chassis beam
    for (let y = 104; y <= 116; y++) {
      for (let x = 34; x <= 126; x++) {
        const idx = y * size + x;
        occ[idx] = 1;
        const v = (y - 104) / 12;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        let val = 0.50 - v * 0.28 + dither;
        if (y <= 106) val -= 0.20; // AO under red skirt
        if (y === 116) val = 0.10;
        buf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
      }
    }

    // Clamping roller wheels with chunky dark rubber tire + bright metallic silver rim + hub bolt!
    function drawWheel(wx, wy, rad) {
      const r = Math.ceil(rad);
      const cx0 = Math.round(wx), cy0 = Math.round(wy);
      const tireIn = rad * 0.68;
      const hubR = rad * 0.30;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const px = cx0 + dx, py = cy0 + dy;
          if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          if (d >= tireIn) {
            // Thick dark rubber tire ring with subtle tread sheen on upper-left
            const rn = (d - tireIn) / (rad - tireIn);
            const dot = (-dx * 0.55 - dy * 0.65) / rad;
            let tv = 0.42 + dot * 0.48 - Math.abs(rn - 0.5) * 0.26;
            if (d > rad - 1.0) tv = 0.02;
            buf[idx] = T[clamp(Math.floor(tv * (T.length - 1)), 0, T.length - 1)];
          } else if (d >= hubR) {
            // Polished silver metallic wheel rim
            const l = 0.52 - (dx / tireIn) * 0.26 - (dy / tireIn) * 0.28;
            let rv = l + (d > tireIn - 1.3 ? -0.18 : 0.06);
            if (dx < -1 && dy < -1 && d < tireIn - 1.4) rv += 0.28;
            buf[idx] = S[clamp(Math.floor(rv * (S.length - 1)), 0, S.length - 1)];
          } else {
            // Center steel hub cap bolt
            buf[idx] = dx < 0 && dy < 0 ? S[7] : (d > hubR - 0.9 ? S[1] : S[4]);
          }
        }
      }
    }

    // Front & rear bogie clamps (upper main road wheel + lower up-stop wheel, NO rail)
    for (const bx of [52, 110]) {
      // Sculpted steel yoke bracket connecting upper & lower axles
      for (let y = 104; y <= 131; y++) {
        for (let x = bx - 7; x <= bx + 7; x++) {
          const idx = y * size + x;
          occ[idx] = 1;
          const u = (x - bx) / 7;
          let val = 0.42 - u * 0.16;
          if (Math.abs(x - bx) === 7) val = 0.12;
          buf[idx] = S[clamp(Math.floor(val * (S.length - 1)), 0, S.length - 1)];
        }
      }
      drawWheel(bx, 108, 10.6); // thick upper road wheel
      drawWheel(bx, 130, 8.6);  // thick lower up-stop wheel
    }

    return { buf, occ };
  }

  // Thick, glossy, rounded yellow lap-bar / shoulder restraint arm
  function drawBarOn(buf, occ, pivotX, pivotY, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    function rotPt(lx, ly) {
      return [pivotX + lx * c - ly * s, pivotY + lx * s + ly * c];
    }
    function capsule(x0, y0, x1, y1, rad, ramp, isGoldPad) {
      const vx = x1 - x0, vy = y1 - y0;
      const len = Math.hypot(vx, vy) || 1;
      const tx = vx / len, ty = vy / len;
      const minX = Math.max(2, Math.floor(Math.min(x0, x1) - rad - 1));
      const maxX = Math.min(size - 3, Math.ceil(Math.max(x0, x1) + rad + 1));
      const minY = Math.max(2, Math.floor(Math.min(y0, y1) - rad - 1));
      const maxY = Math.min(size - 3, Math.ceil(Math.max(y0, y1) + rad + 1));
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const p = clamp((x - x0) * tx + (y - y0) * ty, 0, len);
          const dx = x - (x0 + tx * p), dy = y - (y0 + ty * p);
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const idx = y * size + x;
          occ[idx] = 1;
          if (d > rad - 1.25) { buf[idx] = ramp[0]; continue; }
          const rn = d / rad;
          const round = Math.sqrt(Math.max(0, 1 - rn * rn));
          const dotL = (-dx * 0.45 - dy * 0.65) / rad;
          let lit = 0.28 + round * 0.42 + dotL * 0.24;
          if (isGoldPad && dotL > 0.42 && rn < 0.72) lit += 0.24;
          if (isGoldPad && (p < 3.5 || p > len - 3.5) && rn > 0.45) lit -= 0.14;
          buf[idx] = ramp[clamp(Math.floor(lit * (ramp.length - 1)), 0, ramp.length - 1)];
        }
      }
    }

    const [a0x, a0y] = rotPt(0, 0);
    const [a1x, a1y] = rotPt(0, -28);
    const [a2x, a2y] = rotPt(16, -32);
    // Steel side linkage arm
    capsule(a0x, a0y, a1x, a1y, 4.6, S, false);
    // Thick chunky yellow safety lap bar pad curving over seat
    capsule(a1x, a1y, a2x, a2y, 6.8, Y, true);

    // Chunky round silver pivot hinge bolt cap
    const r = 6;
    const px = Math.round(pivotX), py = Math.round(pivotY);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.8) continue;
        const idx = (py + dy) * size + (px + dx);
        buf[idx] = d > 4.4 ? S[0] : (dx < 0 && dy < 0 ? S[7] : (d < 2.2 ? S[6] : S[3]));
        occ[idx] = 1;
      }
    }
  }

  const car = buildCarBody();

  function renderPose(carAngle, barAngle) {
    const buf = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);
    const cx = 82, cy = 84;
    const c = Math.cos(carAngle), s = Math.sin(carAngle);

    for (let y = 6; y < size - 6; y++) {
      for (let x = 6; x < size - 6; x++) {
        const rx = x - cx, ry = y - cy;
        const sx = Math.round(c * rx + s * ry + cx);
        const sy = Math.round(c * ry - s * rx + cy);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        if (!car.occ[si]) continue;
        const di = y * size + x;
        buf[di] = car.buf[si];
        occ[di] = 1;
      }
    }

    // Both yellow safety bars mounted neatly on thick side hinges
    for (const lx of [57, 96]) {
      const rx = lx - cx, ry = 74 - cy;
      const px = cx + rx * c - ry * s;
      const py = cy + rx * s + ry * c;
      drawBarOn(buf, occ, px, py, carAngle + barAngle);
    }

    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { out[i] = buf[i]; continue; }
        const n = occ[i - size], so = occ[i + size], w = occ[i - 1], e = occ[i + 1];
        if (n || so || w || e) out[i] = n ? outD : (so ? outL : outM);
      }
    }
    return out;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const poseCache = new Map();
  const nLock = 9, nDip = 9;

  return function(frame = 0) {
    const t = frame % 52;
    const lock = pulse(t, 1, 9, 37, 49);
    const dip = pulse(t, 10, 21, 24, 38);
    const li = Math.round(lock * (nLock - 1));
    const di = Math.round(dip * (nDip - 1));
    const key = li * 16 + di;
    let img = poseCache.get(key);
    if (!img) {
      const carAngle = 0.18 * (di / (nDip - 1));
      const barAngle = 0.78 * (li / (nLock - 1)) - 0.30;
      img = renderPose(carAngle, barAngle);
      poseCache.set(key, img);
    }
    data.set(img);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rollercoaster_hi;
}
]);
