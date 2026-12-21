window.pixelBatch("2001-mono",[
function(){
const giraffe_plain_mono = (() => {
  // キリン　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function sdCap(px, py, ax, ay, bx, by, r1, r2) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - (r1 + (r2 - r1) * h);
  }
  function sdEll(px, py, cx, cy, rx, ry, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = px - cx, dy = py - cy;
    const u = (c * dx + s * dy) / rx, v = (-s * dx + c * dy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Giraffe irregular dark patches (engraved woodcut spots with crisp coat veins)
  const spots = [
    [82, 46, 5.2, 4.0, 0.2], [75, 57, 6.2, 4.4, -0.25], [84, 65, 5.4, 3.8, 0.15],
    [71, 71, 5.8, 4.5, 0.3], [79, 77, 6.0, 4.4, -0.1], [63, 79, 6.8, 5.2, 0.1],
    [52, 79, 6.5, 5.0, -0.2], [44, 83, 5.2, 4.5, 0.35], [58, 90, 6.8, 4.8, 0.05],
    [71, 88, 6.2, 4.4, -0.15], [82, 87, 5.0, 4.0, 0.2], [47, 94, 5.6, 4.3, -0.1],
    [65, 99, 5.0, 3.4, 0.25], [52, 108, 3.8, 4.2, 0.1], [80, 108, 3.6, 4.0, -0.1]
  ];
  function spotDist(x, y) {
    let d = 999;
    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      const di = sdEll(x, y, s[0], s[1], s[2], s[3], s[4]) + (hash2(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 1.4;
      if (di < d) d = di;
    }
    return d;
  }

  function tone(x, y, density) {
    return bayer[y & 3][x & 3] < density ? 2 : 1;
  }

  // Static far legs + body/neck base
  const bodyBuf = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Far legs (slightly recessed & darker)
      const flBack = sdCap(x, y, 60, 101, 56, 121, 5.2, 4.0);
      const flBack2 = sdCap(x, y, 56, 121, 58, 138, 4.0, 3.6);
      const flFront = sdCap(x, y, 86, 98, 89, 120, 5.0, 3.9);
      const flFront2 = sdCap(x, y, 89, 120, 88, 138, 3.9, 3.6);
      const dFar = smin(smin(flBack, flBack2, 2.5), smin(flFront, flFront2, 2.5), 0.1);

      // Near legs
      const nlBack = sdCap(x, y, 48, 96, 45, 118, 6.2, 4.2);
      const nlBack2 = sdCap(x, y, 45, 118, 47, 139, 4.2, 3.9);
      const nlFront = sdCap(x, y, 76, 95, 79, 118, 5.8, 4.2);
      const nlFront2 = sdCap(x, y, 79, 118, 79, 139, 4.2, 3.9);
      const hoofB = sdEll(x, y, 48, 140, 5.2, 3.4, 0);
      const hoofF = sdEll(x, y, 80, 140, 5.2, 3.4, 0);
      const dNearLeg = smin(smin(smin(nlBack, nlBack2, 2.5), hoofB, 1.5), smin(smin(nlFront, nlFront2, 2.5), hoofF, 1.5), 0.1);

      // Torso & tall neck
      const torso = smin(
        sdEll(x, y, 55, 86, 17, 15.5, -0.18),
        sdEll(x, y, 74, 82, 16, 16.5, -0.22),
        8
      );
      const chest = sdEll(x, y, 82, 83, 12, 14, 0.2);
      const neck = sdCap(x, y, 76, 76, 86, 36, 12.2, 7.6);
      const bodyAll = smin(smin(torso, chest, 6), neck, 7);

      // Short bristly mane along left/back edge of neck
      const dManeLine = sdCap(x, y, 68, 70, 79, 36, 1.0, 1.0);
      const maneTeeth = Math.sin(y * 1.15) * 0.9;
      const inMane = dManeLine < 3.4 + maneTeeth && x < 79 + (36 - y) * 0.18 && y > 35 && y < 74;

      const dNear = smin(bodyAll, dNearLeg, 3.5);
      const idx = y * size + x;

      if (inMane && dNear > -2.5) {
        if (dManeLine > 2.0 + maneTeeth) bodyBuf[idx] = 2;
        else bodyBuf[idx] = ((x + y) & 1) === 0 || bayer[y & 3][x & 3] < 10 ? 2 : 1;
        continue;
      }

      if (dNear <= 0.0) {
        // Crisp 2.6px engraved ink outline
        const thick = y > 108 ? 2.8 : 2.5;
        if (dNear > -thick) {
          bodyBuf[idx] = 2;
          continue;
        }
        // Hooves
        const isHoof = y > 135 && (x < 60 || (x > 72 && x < 90));
        if (isHoof) {
          if (y < 137.4) bodyBuf[idx] = 2;
          else if (x < 46 || (x > 75 && x < 78)) bodyBuf[idx] = tone(x, y, 7.5);
          else bodyBuf[idx] = tone(x, y, 13.5);
          continue;
        }
        // Inner contour between torso belly and near legs
        if ((y > 96 && y < 106) && (dNearLeg > -2.2 && bodyAll > -3.0 && x > 50 && x < 78)) {
          bodyBuf[idx] = 2;
          continue;
        }
        // Belly underside cool shade
        const isBelly = y > 93 && x > 50 && x < 80 && y < 106;
        // Leg shading
        if (y > 102) {
          const isBack = x < 62;
          const cx = isBack ? 46 : 79;
          let d = 1.2 + (x - cx + 4) * 0.5 + (y > 125 ? (y - 125) * 0.12 : 0);
          if (Math.abs(x - (cx - 2)) < 1.5 && y < 132) d = 0.0;
          // Knee joint accent
          if (Math.abs(y - 118) < 2.2) d += 2.2;
          // Upper leg spots
          const ds = spotDist(x, y);
          if (y < 118 && ds < 0) d = ds > -1.0 ? 15 : 11.5;
          bodyBuf[idx] = tone(x, y, d);
          continue;
        }
        // Base sunlit cream coat + gentle underside engraving
        const shadeX = clamp((x - 42) / 52, 0, 1);
        const shadeY = clamp((y - 38) / 62, 0, 1);
        let d = 0.6 + shadeY * 2.2 + (1 - shadeX) * 1.1;
        if (isBelly) d += 3.5;
        // Bright sunlit right chest & front neck highlight
        if (x > 80 && y < 86) d = Math.max(0, d - 1.8);
        if (bodyAll > -5.5 && x < 66) d += 1.6;
        // Engraved giraffe spots
        const ds = spotDist(x, y);
        if (ds < 0 && !isBelly) {
          if (ds > -1.05) d = 15.5;
          else {
            const inner = hash2(x, y);
            d = 10.6 + (y > 76 ? 1.8 : 0) + (inner > 0.72 ? 2.5 : -0.8);
            // Tiny woodcut hatch highlights inside upper spots
            if (x > 75 && y < 65 && ((x + y) % 4 === 0)) d -= 3.2;
          }
        }
        bodyBuf[idx] = tone(x, y, d);
      } else if (dFar <= 0.0) {
        if (dFar > -2.3) {
          bodyBuf[idx] = 2;
          continue;
        }
        if (y > 134) {
          bodyBuf[idx] = tone(x, y, 13.5);
          continue;
        }
        // Far legs recessed in clean 50-72% Bayer shade
        let d = 6.8 + (y > 118 ? 1.6 : 0) + (y < 106 ? 1.4 : 0);
        if (Math.abs(y - 120) < 2) d += 2.0;
        if (x < 57 || (x > 85 && x < 88)) d -= 1.8;
        bodyBuf[idx] = tone(x, y, d);
      }
    }
  }

  // Tail sprite (pivot around 41, 79)
  const tailW = 36, tailH = 48, tailOX = 22, tailOY = 72;
  const tailBuf = new Uint8Array(tailW * tailH);
  for (let j = 0; j < tailH; j++) {
    for (let i = 0; i < tailW; i++) {
      const x = tailOX + i, y = tailOY + j;
      const shaft = sdCap(x, y, 42, 79, 32, 102, 2.3, 1.5);
      const tuft = smin(sdEll(x, y, 30, 106, 4.4, 7.2, 0.35), sdCap(x, y, 31, 101, 27, 113, 3.0, 1.2), 1.8);
      const d = Math.min(shaft, tuft);
      if (d > 0) continue;
      const idx = j * tailW + i;
      if (d > -2.1) { tailBuf[idx] = 2; continue; }
      if (tuft < 0.2) {
        // Dark tufted hairs with engraved white streaks
        const streak = ((i + j) % 3 === 0) && x < 32 && y < 110;
        tailBuf[idx] = streak ? 1 : tone(x, y, 13.0);
      } else {
        tailBuf[idx] = tone(x, y, x > 37 ? 2.5 : 5.5);
      }
    }
  }

  // Ear sprite (pivot 80, 29)
  const earW = 30, earH = 22, earOX = 55, earOY = 20;
  const earBuf = new Uint8Array(earW * earH);
  for (let j = 0; j < earH; j++) {
    for (let i = 0; i < earW; i++) {
      const x = earOX + i, y = earOY + j;
      const d = sdEll(x, y, 71, 30, 10.5, 5.2, 0.22);
      if (d > 0) continue;
      const idx = j * earW + i;
      if (d > -2.2) { earBuf[idx] = 2; continue; }
      const inner = sdEll(x, y, 70.5, 30.8, 6.2, 2.4, 0.22);
      if (inner < 0) earBuf[idx] = tone(x, y, 9.5);
      else earBuf[idx] = tone(x, y, y < 29 ? 0.5 : 3.2);
    }
  }

  // Head sprite (drawn with vertical bob h)
  const headW = 68, headH = 60, headOX = 68, headOY = 4;
  const headBuf = new Uint8Array(headW * headH);
  for (let j = 0; j < headH; j++) {
    for (let i = 0; i < headW; i++) {
      const x = headOX + i, y = headOY + j;
      // Two ossicones (horns)
      const h1 = smin(sdCap(x, y, 81, 25, 79, 14, 2.5, 2.0), sdEll(x, y, 78.8, 12.5, 3.6, 3.6, 0), 1.0);
      const h2 = smin(sdCap(x, y, 92, 24, 93, 13, 2.5, 2.0), sdEll(x, y, 93.2, 11.8, 3.6, 3.6, 0), 1.0);
      const cranium = sdEll(x, y, 90, 31, 12.5, 11.5, -0.1);
      const snout = sdCap(x, y, 94, 34, 112, 41, 10.5, 7.6);
      const jaw = sdEll(x, y, 96, 40, 12.5, 7.8, 0.12);
      const dHead = smin(smin(cranium, snout, 3.5), jaw, 3.0);
      const dAll = Math.min(dHead, Math.min(h1, h2));
      if (dAll > 0) continue;
      const idx = j * headW + i;
      if (dAll > -2.4) { headBuf[idx] = 2; continue; }

      // Horn dark tufted tips
      if (y < 16.5) {
        headBuf[idx] = (y < 12.5 && (x === 78 || x === 92)) ? 1 : tone(x, y, 13.5);
        continue;
      }
      if (h1 < 0 && y < 23 && dHead > -0.5) { headBuf[idx] = tone(x, y, x < 80 ? 3 : 8); continue; }
      if (h2 < 0 && y < 22 && dHead > -0.5) { headBuf[idx] = tone(x, y, x < 93 ? 2 : 8); continue; }

      // Muzzle (lighter cream front nose with subtle dark rim & nostril)
      const isMuzzle = x > 103;
      if (isMuzzle) {
        const nostril = sdEll(x, y, 113.5, 39.2, 2.5, 1.5, 0.45);
        const smile = Math.abs((y - 45.2) + (x - 105) * 0.18) < 1.1 && x > 101 && x < 115;
        if (nostril < 0 || smile) { headBuf[idx] = 2; continue; }
        let d = (x > 113 || y > 43) ? 4.8 : 0.8;
        if (Math.abs(x - 104) < 1.2 && y > 36 && y < 44) d = 3.5;
        headBuf[idx] = tone(x, y, d);
        continue;
      }
      // Facial markings
      const browSpot = sdEll(x, y, 86, 28, 4.2, 3.2, -0.3);
      const cheekSpot = sdEll(x, y, 84, 37, 4.6, 3.8, 0.25);
      let d = y < 32 ? 0.4 : (y > 41 ? 3.8 : 1.4);
      if (browSpot < 0 || cheekSpot < 0) d = 11.2;
      if (x < 81) d += 1.5;
      headBuf[idx] = tone(x, y, d);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function blit(buf, w, h, ox, oy, dx, dy) {
    for (let j = 0; j < h; j++) {
      const ty = oy + dy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < w; i++) {
        const v = buf[j * w + i];
        if (!v) continue;
        const tx = ox + dx + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }
  }
  function blitRot(buf, w, h, ox, oy, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = Math.ceil(Math.hypot(w, h) * 0.65);
    const px = Math.round(cx + dx), py = Math.round(cy + dy);
    for (let y = -rx; y <= rx; y++) {
      for (let x = -rx; x <= rx; x++) {
        const si = Math.round(c * x + s * y + cx - ox);
        const sj = Math.round(-s * x + c * y + cy - oy);
        if (si < 0 || si >= w || sj < 0 || sj >= h) continue;
        const v = buf[sj * w + si];
        if (v) plot(px + x, py + y, v === 2 ? BLACK : WHITE);
      }
    }
  }
  function drawEye(dx, dy, closed) {
    const ex = 98 + dx, ey = 32 + dy;
    if (closed) {
      for (let i = -3; i <= 3; i++) {
        plot(ex + i, ey + 1 + (Math.abs(i) > 2 ? -1 : 0), BLACK);
        plot(ex + i, ey + 2 + (Math.abs(i) > 2 ? -1 : 0), BLACK);
      }
      return;
    }
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        const d = i * i / 12 + j * j / 14;
        if (d <= 1.25) plot(ex + i, ey + j, BLACK);
      }
    }
    // Crisp specular glint
    plot(ex + 1, ey - 2, WHITE);
    plot(ex + 2, ey - 2, WHITE);
    plot(ex + 1, ey - 1, WHITE);
    // Tiny upper eyelid highlight
    plot(ex - 2, ey - 3, WHITE);
    plot(ex - 1, ey - 4, WHITE);
  }

  return function(frame = 0) {
    const t = frame % 60;
    const sway = Math.sin(t * Math.PI / 30);
    const flick = pulse(t, 14, 22, 24, 32);
    const h = Math.round(sway * 1.6);

    data.fill(0);
    blitRot(tailBuf, tailW, tailH, tailOX, tailOY, 41, 79, 0.28 * sway + 0.08);
    for (let i = 0; i < bodyBuf.length; i++) {
      const v = bodyBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    blitRot(earBuf, earW, earH, earOX, earOY, 80, 29, -0.68 * flick, 0, h);
    blit(headBuf, headW, headH, headOX, headOY, 0, h);
    drawEye(0, h, t >= 36 && t < 39);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return giraffe_plain_mono;
},
function(){
const zebra_plain_mono = (() => {
  // シマウマ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function sdCap(px, py, ax, ay, bx, by, r1, r2) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - (r1 + (r2 - r1) * h);
  }
  function sdEll(px, py, cx, cy, rx, ry, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = px - cx, dy = py - cy;
    const u = (c * dx + s * dy) / rx, v = (-s * dx + c * dy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) {
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }

  // Far legs (static recessed)
  const farBuf = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const flB = smin(sdCap(x, y, 60, 96, 56, 114, 7.0, 5.2), sdCap(x, y, 56, 114, 59, 134, 5.2, 4.8), 2.5);
      const flF = smin(sdCap(x, y, 99, 92, 102, 114, 7.2, 5.2), sdCap(x, y, 102, 114, 100, 134, 5.2, 4.8), 2.5);
      const d = Math.min(flB, flF);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -2.6) { farBuf[idx] = 2; continue; }
      if (y > 127) { farBuf[idx] = tone(x, y, 14.0); continue; }
      const stripe = Math.sin(y * 0.55) > 0.2;
      farBuf[idx] = stripe ? tone(x, y, 12.5) : tone(x, y, 5.8);
    }
  }

  // Tail sprite (swishes from rump 44, 72)
  const tailW = 42, tailH = 48, tailOX = 14, tailOY = 66;
  const tailBuf = new Uint8Array(tailW * tailH);
  for (let j = 0; j < tailH; j++) {
    for (let i = 0; i < tailW; i++) {
      const x = tailOX + i, y = tailOY + j;
      const shaft = sdCap(x, y, 44, 72, 30, 92, 3.8, 3.2);
      const tuft = smin(sdEll(x, y, 27, 98, 6.2, 9.2, 0.35), sdCap(x, y, 30, 90, 22, 106, 4.2, 1.8), 2.0);
      const d = Math.min(shaft, tuft);
      if (d > 0) continue;
      const idx = j * tailW + i;
      if (d > -2.4) { tailBuf[idx] = 2; continue; }
      if (tuft < 0.3) {
        const streak = (i + j) % 4 === 0 && x < 29 && y < 102;
        tailBuf[idx] = streak ? 1 : tone(x, y, 13.5);
      } else {
        const band = ((x - y) % 9 + 9) % 9 < 5;
        tailBuf[idx] = band ? tone(x, y, 12.5) : tone(x, y, 2.2);
      }
    }
  }

  // Body + neck + near legs (with anatomical flowing zebra stripes)
  const bodyW = 94, bodyH = 114, bodyOX = 32, bodyOY = 28;
  const bodyBuf = new Uint8Array(bodyW * bodyH);
  for (let j = 0; j < bodyH; j++) {
    for (let i = 0; i < bodyW; i++) {
      const x = bodyOX + i, y = bodyOY + j;
      // Torso
      const rump = sdEll(x, y, 56, 78, 19.5, 19, 0.12);
      const chest = sdEll(x, y, 86, 75, 18.5, 19.5, -0.15);
      const belly = sdCap(x, y, 58, 79, 86, 78, 17, 17.5);
      const torso = smin(smin(rump, chest, 8), belly, 6);
      // Neck
      const neck = sdCap(x, y, 85, 68, 95, 43, 14.5, 11.2);
      // Upright short mane along back of neck
      const mane = sdCap(x, y, 76, 56, 86, 36, 4.0, 3.8);
      // Near legs
      const nlB = smin(sdCap(x, y, 48, 90, 44, 112, 8.2, 5.8), sdCap(x, y, 44, 112, 46, 133, 5.8, 5.2), 2.5);
      const nlF = smin(sdCap(x, y, 88, 88, 91, 113, 8.0, 5.8), sdCap(x, y, 91, 113, 90, 133, 5.8, 5.2), 2.5);
      const hoofB = sdEll(x, y, 47, 134, 6.2, 4.0, 0);
      const hoofF = sdEll(x, y, 91, 134, 6.2, 4.0, 0);
      const dLegs = smin(smin(nlB, hoofB, 1.5), smin(nlF, hoofF, 1.5), 0.1);
      const dBody = smin(smin(torso, neck, 6), dLegs, 3.2);
      const dAll = Math.min(dBody, mane);
      if (dAll > 0) continue;

      const idx = j * bodyW + i;
      if (dAll > -2.7) { bodyBuf[idx] = 2; continue; }

      // Upright striped mane
      if (mane < 0 && x < 84 + (54 - y) * 0.25 && y < 60) {
        const ms = Math.sin((y + x * 0.35) * 0.65);
        bodyBuf[idx] = ms > -0.15 ? 2 : tone(x, y, 2.0);
        continue;
      }
      // Hooves
      if (y > 128) {
        const isEdge = y < 130.5;
        bodyBuf[idx] = isEdge ? 2 : tone(x, y, (x < 45 || (x > 87 && x < 90)) ? 8.5 : 14.2);
        continue;
      }
      // Leg crease line between torso and near legs
      if (y > 90 && y < 98 && dLegs > -2.2 && torso > -3.5 && x > 54 && x < 85) {
        bodyBuf[idx] = 2;
        continue;
      }

      // Compute clean zebra stripe phase flowing naturally around rump, ribs, neck, and legs
      let isBlackStripe = false;
      if (y > 100) {
        // Horizontal leg stripes
        const ph = Math.sin((y - 98) * 0.56 + (x < 65 ? 0.6 : -0.3));
        isBlackStripe = ph > 0.18;
      } else if (x < 60 && y > 68) {
        // Slanting rump stripes
        const ph = Math.sin((x * 0.36 + y * 0.42));
        isBlackStripe = ph > 0.12;
      } else if (y < 64 && x > 74) {
        // Neck diagonal stripes
        const ph = Math.sin((y * 0.56 - x * 0.24));
        isBlackStripe = ph > 0.15;
      } else {
        // Barrel body vertical-curved stripes
        const curve = (y - 74) * (y - 74) * 0.012;
        const ph = Math.sin((x - curve) * 0.54);
        isBlackStripe = ph > 0.16;
      }
      // Subtle belly fade (belly underside stays lighter white with delicate shading)
      const isBelly = y > 87 && x > 56 && x < 84;
      if (isBlackStripe && !isBelly) {
        // Rich dark woodcut stripe with faint sunlit white hatch specks on top back
        const sunlit = y < 68 && x > 54 && x < 98 && ((x + y) % 5 === 0) && bayer[y & 3][x & 3] > 10;
        bodyBuf[idx] = sunlit ? 1 : 2;
      } else {
        // Bright white zebra coat with light lower/belly Bayer shade
        let d = 0.0;
        if (y > 84) d += (y - 84) * 0.35;
        if (y > 110) d += 1.6;
        if (x < 48) d += 1.2;
        bodyBuf[idx] = tone(x, y, d);
      }
    }
  }

  // Ear sprite (pivot 96, 36)
  const earW = 24, earH = 26, earOX = 82, earOY = 18;
  const earBuf = new Uint8Array(earW * earH);
  for (let j = 0; j < earH; j++) {
    for (let i = 0; i < earW; i++) {
      const x = earOX + i, y = earOY + j;
      const d = sdEll(x, y, 93, 30, 5.2, 10.5, -0.25);
      if (d > 0) continue;
      const idx = j * earW + i;
      if (d > -2.3) { earBuf[idx] = 2; continue; }
      if (y < 25) { earBuf[idx] = 2; continue; } // black ear tip
      const inner = sdEll(x, y, 93.8, 31.5, 2.2, 5.5, -0.25);
      earBuf[idx] = inner < 0 ? tone(x, y, 8.5) : 1;
    }
  }

  // Head sprite
  const headW = 62, headH = 54, headOX = 78, headOY = 22;
  const headBuf = new Uint8Array(headW * headH);
  for (let j = 0; j < headH; j++) {
    for (let i = 0; i < headW; i++) {
      const x = headOX + i, y = headOY + j;
      const cranium = sdEll(x, y, 98, 42, 13.5, 12.2, -0.15);
      const snout = sdCap(x, y, 100, 44, 122, 56, 11.2, 8.5);
      const forelock = sdEll(x, y, 98, 31, 7.0, 4.5, 0.25);
      const d = smin(smin(cranium, snout, 3.5), forelock, 1.5);
      if (d > 0) continue;
      const idx = j * headW + i;
      if (d > -2.6) { headBuf[idx] = 2; continue; }

      // Dark velvet muzzle tip
      const dMuz = Math.hypot(x - 123, y - 57);
      if (dMuz < 10.5) {
        if (dMuz < 10.5 && dMuz > 8.6 && x < 120) { headBuf[idx] = 2; continue; }
        const nostril = sdEll(x, y, 124, 55, 2.2, 1.5, 0.5);
        if (nostril < 0) { headBuf[idx] = 1; continue; } // highlight lip
        const shine = dMuz > 4 && x < 122 && y < 55 && ((x + y) & 3) === 0;
        headBuf[idx] = shine ? 1 : tone(x, y, 13.2);
        continue;
      }
      // Forelock dark mane tuft
      if (forelock < 0.2 && y < 34) { headBuf[idx] = 2; continue; }
      // Crisp curving cheek & forehead stripes
      const ph = Math.sin((x - y * 0.45) * 0.62);
      if (ph > 0.14) headBuf[idx] = 2;
      else headBuf[idx] = tone(x, y, y > 49 ? 2.5 : 0.4);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function blit(buf, w, h, ox, oy, dx, dy) {
    for (let j = 0; j < h; j++) {
      const ty = oy + dy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < w; i++) {
        const v = buf[j * w + i];
        if (!v) continue;
        const tx = ox + dx + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }
  }
  function blitRot(buf, w, h, ox, oy, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = Math.ceil(Math.hypot(w, h) * 0.65);
    const px = Math.round(cx + dx), py = Math.round(cy + dy);
    for (let y = -rx; y <= rx; y++) {
      for (let x = -rx; x <= rx; x++) {
        const si = Math.round(c * x + s * y + cx - ox);
        const sj = Math.round(-s * x + c * y + cy - oy);
        if (si < 0 || si >= w || sj < 0 || sj >= h) continue;
        const v = buf[sj * w + si];
        if (v) plot(px + x, py + y, v === 2 ? BLACK : WHITE);
      }
    }
  }
  function drawEye(dx, dy, closed) {
    const ex = 104 + dx, ey = 42 + dy;
    if (closed) {
      for (let i = -3; i <= 3; i++) {
        plot(ex + i, ey + 1, BLACK);
        plot(ex + i, ey + 2, BLACK);
      }
      return;
    }
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        if (i * i / 12 + j * j / 14 <= 1.25) plot(ex + i, ey + j, BLACK);
      }
    }
    plot(ex + 1, ey - 2, WHITE);
    plot(ex + 2, ey - 2, WHITE);
    plot(ex + 1, ey - 1, WHITE);
    // White ring accent so eye reads cleanly against dark stripe
    for (let j = -5; j <= 5; j++) {
      for (let i = -5; i <= 5; i++) {
        const d = i * i / 14 + j * j / 16;
        if (d > 1.22 && d < 1.55) plot(ex + i, ey + j, WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    const lean = pulse(t, 9, 25, 31, 48);
    const nod = Math.round(lean * 2.5);
    const lx = Math.round(lean * 2);
    const swish = pulse(t, 20, 27, 29, 41);

    data.fill(0);
    blitRot(tailBuf, tailW, tailH, tailOX, tailOY, 44, 72, 0.58 * swish);
    blit(farBuf, size, size, 0, 0, 0, 0);
    // Bend upper body/neck slightly forward just like 16bit
    for (let j = 0; j < bodyH; j++) {
      const y = bodyOY + j;
      const sx = Math.round(clamp((88 - y) / 36, 0, 1) * lean * 2.2);
      const ty = y;
      for (let i = 0; i < bodyW; i++) {
        const v = bodyBuf[j * bodyW + i];
        if (!v) continue;
        plot(bodyOX + i + sx, ty, v === 2 ? BLACK : WHITE);
      }
    }
    blitRot(earBuf, earW, earH, earOX, earOY, 96, 36, -0.38 * pulse(t, 36, 42, 43, 50), lx, nod);
    blit(headBuf, headW, headH, headOX, headOY, lx, nod);
    drawEye(lx, nod, t >= 41 && t <= 43);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return zebra_plain_mono;
},
function(){
const seaotter_mono = (() => {
  // ラッコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function sdCap(px, py, ax, ay, bx, by, r1, r2) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - (r1 + (r2 - r1) * h);
  }
  function sdEll(px, py, cx, cy, rx, ry, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = px - cx, dy = py - cy;
    const u = (c * dx + s * dy) / rx, v = (-s * dx + c * dy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Far hind flipper (dark recessed)
  const hindW = 48, hindH = 34, hindOX = 14, hindOY = 62;
  const hindBuf = new Uint8Array(hindW * hindH);
  for (let j = 0; j < hindH; j++) {
    for (let i = 0; i < hindW; i++) {
      const x = hindOX + i, y = hindOY + j;
      const d = smin(sdCap(x, y, 54, 82, 26, 72, 7.5, 5.5), sdEll(x, y, 25, 71, 8.5, 5.2, 0.3), 2);
      if (d > 0) continue;
      const idx = j * hindW + i;
      if (d > -2.5) hindBuf[idx] = 2;
      else hindBuf[idx] = tone(x, y, y < 71 ? 8.2 : 12.2);
    }
  }

  // Near hind foot/flipper + webbing ticks
  const footW = 54, footH = 40, footOX = 10, footOY = 64;
  const footBuf = new Uint8Array(footW * footH);
  for (let j = 0; j < footH; j++) {
    for (let i = 0; i < footW; i++) {
      const x = footOX + i, y = footOY + j;
      const d = smin(sdCap(x, y, 56, 86, 26, 83, 8.2, 7.0), sdEll(x, y, 22, 82, 8.5, 6.2, 0.25), 2);
      if (d > 0) continue;
      const idx = j * footW + i;
      if (d > -2.6) { footBuf[idx] = 2; continue; }
      const web = x < 34 && Math.abs((y - 82) + (x - 24) * 0.15) % 4 < 1.0;
      if (web) footBuf[idx] = 2;
      else footBuf[idx] = tone(x, y, y < 80 ? 5.2 : 10.6);
    }
  }

  // Body (plump floating otter torso, thick warm brown fur with sunlit belly ridge)
  const bodyW = 104, bodyH = 68, bodyOX = 18, bodyOY = 56;
  const bodyBuf = new Uint8Array(bodyW * bodyH);
  for (let j = 0; j < bodyH; j++) {
    for (let i = 0; i < bodyW; i++) {
      const x = bodyOX + i, y = bodyOY + j;
      const tail = sdCap(x, y, 52, 92, 26, 102, 11.5, 6.2);
      const belly = sdEll(x, y, 66, 88, 25, 19.5, -0.06);
      const chest = sdEll(x, y, 92, 85, 22, 20, -0.2);
      const d = smin(smin(tail, belly, 6), chest, 8);
      if (d > 0) continue;
      const idx = j * bodyW + i;
      if (d > -2.7) { bodyBuf[idx] = 2; continue; }

      // Woodcut directional fur strokes along belly contour
      const furGrain = (Math.sin(x * 0.55 + Math.cos(y * 0.35) * 1.4) + hash2(x >> 1, y >> 1) - 0.5) * 1.2;
      let dens = 4.2 + (y - 68) * 0.22 + furGrain;
      // Bright sunlit fluffy belly patch on upper middle
      const bellyLight = sdEll(x, y, 69, 77, 17, 7.5, -0.05);
      if (bellyLight < 0) dens -= 2.8;
      // Soft dark lower submerged edge
      if (y > 96) dens += 3.2;
      if (tail < -0.5 && x < 48) dens += 1.6;
      // Crisp white fur rim along top back of belly
      if (d > -5.5 && y < 74) dens = Math.min(dens, 1.2);
      bodyBuf[idx] = tone(x, y, dens);
    }
  }

  // Folded front paws on chest
  const pawsW = 38, pawsH = 38, pawsOX = 68, pawsOY = 56;
  const pawsBuf = new Uint8Array(pawsW * pawsH);
  for (let j = 0; j < pawsH; j++) {
    for (let i = 0; i < pawsW; i++) {
      const x = pawsOX + i, y = pawsOY + j;
      const p1 = sdCap(x, y, 80, 68, 86, 86, 6.2, 6.8);
      const p2 = sdCap(x, y, 90, 66, 94, 84, 6.2, 6.6);
      const d = Math.min(p1, p2);
      if (d > 0) continue;
      const idx = j * pawsW + i;
      if (d > -2.5) { pawsBuf[idx] = 2; continue; }
      // Paw divider line between the two hands
      if (Math.abs(p1 - p2) < 1.3 && y < 86) { pawsBuf[idx] = 2; continue; }
      const dens = y < 74 ? 5.2 : 9.8;
      // Tiny toe notches at top edge
      if (y < 66 && ((x - 77) % 4 === 0)) { pawsBuf[idx] = 2; continue; }
      pawsBuf[idx] = tone(x, y, dens);
    }
  }

  // Head (round adorable cream face, tiny round ears, dark triangle nose, crisp whiskers)
  const headW = 72, headH = 68, headOX = 78, headOY = 36;
  const headBuf = new Uint8Array(headW * headH);
  for (let j = 0; j < headH; j++) {
    for (let i = 0; i < headW; i++) {
      const x = headOX + i, y = headOY + j;
      const cranium = sdEll(x, y, 112, 69, 25, 23.5, -0.05);
      const earL = sdEll(x, y, 96, 51, 6.2, 6.5, -0.2);
      const earR = sdEll(x, y, 127, 50, 5.5, 6.0, 0.25);
      const d = smin(Math.min(earL, earR), cranium, 2.0);
      if (d > 0) continue;
      const idx = j * headW + i;
      if (d > -2.7) { headBuf[idx] = 2; continue; }

      // Ears shaded brown
      if ((earL < 0 || earR < 0) && cranium > -1.0) {
        headBuf[idx] = tone(x, y, 8.8);
        continue;
      }
      // Cream face core vs brown outer fur hood
      const dFace = sdEll(x, y, 115, 69, 19.5, 17.5, -0.06);
      if (dFace > 0) {
        const fur = (hash2(x >> 1, y >> 1) - 0.5) * 1.4;
        headBuf[idx] = tone(x, y, (y > 78 ? 10.5 : 7.6) + fur);
        continue;
      }
      // Rounded glossy dark nose
      const dNose = sdEll(x, y, 121.5, 70.5, 5.5, 3.8, 0.05);
      if (dNose < 0) {
        if (Math.hypot(x - 120.2, y - 69.2) < 1.8) headBuf[idx] = 1;
        else headBuf[idx] = 2;
        continue;
      }
      // Whisker pad subtle smile
      const wL = Math.abs(Math.hypot(x - 117, y - 72.5) - 5.2) < 0.9 && y > 73 && x > 113 && x < 121.5;
      const wR = Math.abs(Math.hypot(x - 126, y - 72.5) - 5.2) < 0.9 && y > 73 && x > 121.5 && x < 130;
      if (wL || wR) { headBuf[idx] = 2; continue; }

      // Bright fluffy cream face with airy bottom cheek stipple
      const dens = y > 79 ? (y - 79) * 0.45 : (x < 103 ? 1.2 : 0.0);
      headBuf[idx] = tone(x, y, dens);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function line(x0, y0, x1, y1, col) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      plot(Math.round(x0 + (x1 - x0) * i / steps), Math.round(y0 + (y1 - y0) * i / steps), col);
    }
  }
  function blit(buf, w, h, ox, oy, dx, dy) {
    for (let j = 0; j < h; j++) {
      const ty = oy + dy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < w; i++) {
        const v = buf[j * w + i];
        if (!v) continue;
        const tx = ox + dx + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }
  }
  function blitRot(buf, w, h, ox, oy, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = Math.ceil(Math.hypot(w, h) * 0.65);
    const px = Math.round(cx + dx), py = Math.round(cy + dy);
    for (let y = -rx; y <= rx; y++) {
      for (let x = -rx; x <= rx; x++) {
        const si = Math.round(c * x + s * y + cx - ox);
        const sj = Math.round(-s * x + c * y + cy - oy);
        if (si < 0 || si >= w || sj < 0 || sj >= h) continue;
        const v = buf[sj * w + si];
        if (v) plot(px + x, py + y, v === 2 ? BLACK : WHITE);
      }
    }
  }
  function drawEyes(dy, closed) {
    const pts = [[109, 63], [129, 62]];
    for (let k = 0; k < 2; k++) {
      const ex = pts[k][0], ey = pts[k][1] + dy;
      if (closed) {
        line(ex - 3, ey, ex + 3, ey + 1, BLACK);
        line(ex - 3, ey + 1, ex + 3, ey + 2, BLACK);
      } else {
        for (let j = -3; j <= 3; j++) {
          for (let i = -3; i <= 3; i++) {
            if (i * i + j * j <= 10) plot(ex + i, ey + j, BLACK);
          }
        }
        plot(ex + 1, ey - 1, WHITE);
        plot(ex + 1, ey - 2, WHITE);
      }
    }
  }
  function drawWhiskers(dy) {
    // Delicate ink whiskers fanning cleanly outward on cheeks
    const y0 = 72 + dy;
    line(115, y0, 99, y0 - 2, BLACK);
    line(115, y0 + 2, 100, y0 + 4, BLACK);
    line(128, y0, 142, y0 - 2, BLACK);
    line(128, y0 + 2, 141, y0 + 4, BLACK);
  }

  return function(frame = 0) {
    const t = frame % 48;
    const theta = t * Math.PI / 24;
    const kick = Math.sin(theta * 2);
    const bob = Math.round(Math.sin(theta) * 2.5);
    const lift = bob - Math.round(Math.cos(theta) * 2);

    data.fill(0);
    blitRot(hindBuf, hindW, hindH, hindOX, hindOY, 53, 82, 0.28 * kick + 0.24, 0, bob);
    blitRot(footBuf, footW, footH, footOX, footOY, 55, 86, -0.26 * kick - 0.1, 0, bob);
    blit(bodyBuf, bodyW, bodyH, bodyOX, bodyOY, 0, bob);
    blit(pawsBuf, pawsW, pawsH, pawsOX, pawsOY, 0, Math.round(Math.cos(theta * 2) * 1.5) + bob);
    blit(headBuf, headW, headH, headOX, headOY, 0, lift);
    drawWhiskers(lift);
    drawEyes(lift, t >= 32 && t <= 34);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return seaotter_mono;
},
function(){
const prairiedog_mono = (() => {
  // プレーリードッグ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function sdCap(px, py, ax, ay, bx, by, r1, r2) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - (r1 + (r2 - r1) * h);
  }
  function sdEll(px, py, cx, cy, rx, ry, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = px - cx, dy = py - cy;
    const u = (c * dx + s * dy) / rx, v = (-s * dx + c * dy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Short black-tipped tail (pivots 60, 114)
  const tailW = 40, tailH = 26, tailOX = 26, tailOY = 104;
  const tailBuf = new Uint8Array(tailW * tailH);
  for (let j = 0; j < tailH; j++) {
    for (let i = 0; i < tailW; i++) {
      const x = tailOX + i, y = tailOY + j;
      const d = smin(sdCap(x, y, 59, 116, 40, 114, 7.2, 5.2), sdEll(x, y, 36, 112, 6.2, 4.8, 0.25), 1.5);
      if (d > 0) continue;
      const idx = j * tailW + i;
      if (d > -2.5) { tailBuf[idx] = 2; continue; }
      if (x < 44) tailBuf[idx] = tone(x, y, 13.0);
      else tailBuf[idx] = tone(x, y, 4.8 + (y - 110) * 0.35);
    }
  }

  // Far short paw
  const farArmW = 24, farArmH = 24, farArmOX = 96, farArmOY = 70;
  const farArmBuf = new Uint8Array(farArmW * farArmH);
  for (let j = 0; j < farArmH; j++) {
    for (let i = 0; i < farArmW; i++) {
      const x = farArmOX + i, y = farArmOY + j;
      const d = sdCap(x, y, 102, 78, 112, 86, 4.8, 3.8);
      if (d > 0) continue;
      const idx = j * farArmW + i;
      farArmBuf[idx] = d > -2.2 ? 2 : tone(x, y, 7.2);
    }
  }

  // Upright plump body + hind feet
  const bodyW = 76, bodyH = 88, bodyOX = 46, bodyOY = 54;
  const bodyBuf = new Uint8Array(bodyW * bodyH);
  for (let j = 0; j < bodyH; j++) {
    for (let i = 0; i < bodyW; i++) {
      const x = bodyOX + i, y = bodyOY + j;
      const chest = sdEll(x, y, 82, 82, 20, 22, 0.08);
      const hips = sdEll(x, y, 78, 108, 25, 21.5, -0.04);
      const footF = sdEll(x, y, 93, 131, 12.5, 6.2, 0.0);
      const footB = sdEll(x, y, 70, 132, 11.5, 5.8, 0.0);
      const d = smin(smin(chest, hips, 8), Math.min(footF, footB), 2.5);
      if (d > 0) continue;
      const idx = j * bodyW + i;
      if (d > -2.7) { bodyBuf[idx] = 2; continue; }

      // Feet toes
      if (y > 125) {
        if (y > 129 && (Math.abs(x - 98) < 0.8 || Math.abs(x - 102) < 0.8 || Math.abs(x - 75) < 0.8)) {
          bodyBuf[idx] = 2; continue;
        }
        bodyBuf[idx] = tone(x, y, 9.2 + (y - 125) * 0.4);
        continue;
      }
      // Sunlit pale belly on right front, warm sandy woodcut fur on left back
      const bellyD = sdEll(x, y, 94, 96, 15.5, 25, 0.05);
      const furGrain = (Math.sin(y * 0.65 + hash2(x >> 1, y >> 1) * 1.8) - 0.1) * 1.1;
      if (bellyD < 0) {
        bodyBuf[idx] = tone(x, y, 0.4 + (y > 110 ? (y - 110) * 0.25 : 0) + Math.max(0, furGrain * 0.5));
      } else {
        let dens = 2.6 + clamp((78 - x) / 28, 0, 1) * 4.8 + (y > 110 ? 2.4 : 0) + furGrain;
        if (x > 70 && x < 84 && y < 112) dens -= 1.2;
        bodyBuf[idx] = tone(x, y, dens);
      }
    }
  }

  // Head (tilts slightly upward when sniffing)
  const headW = 70, headH = 60, headOX = 54, headOY = 18;
  const headBuf = new Uint8Array(headW * headH);
  for (let j = 0; j < headH; j++) {
    for (let i = 0; i < headW; i++) {
      const x = headOX + i, y = headOY + j;
      const skull = sdEll(x, y, 86, 48, 22, 18.5, -0.05);
      const snout = sdCap(x, y, 94, 48, 111, 50, 11.5, 7.6);
      const cheek = sdEll(x, y, 89, 55, 16, 11, 0.08);
      const ear = sdEll(x, y, 71, 37, 6.2, 5.0, -0.45);
      const d = smin(smin(skull, snout, 3.2), smin(cheek, ear, 2.2), 2.0);
      if (d > 0) continue;
      const idx = j * headW + i;
      if (d > -2.7) { headBuf[idx] = 2; continue; }

      // Cute tiny ear inner hollow
      if (sdEll(x, y, 72, 37.5, 3.0, 2.2, -0.45) < 0) { headBuf[idx] = tone(x, y, 10.5); continue; }
      // Black oval nose at tip
      const nose = sdEll(x, y, 115, 48, 3.8, 2.8, 0.2);
      if (nose < 0) {
        headBuf[idx] = Math.hypot(x - 114, y - 47) < 1.3 ? 1 : 2;
        continue;
      }
      // Gentle mouth line
      const mouth = Math.abs((y - 55.2) + (x - 108) * 0.2) < 1.0 && x > 103 && x < 114;
      if (mouth) { headBuf[idx] = 2; continue; }

      // Sandy crown/cheek shading + pale muzzle & forehead highlight
      let dens = 1.4 + clamp((88 - x) / 30, 0, 1) * 4.5 + (y > 57 ? 2.2 : 0);
      if (x > 96 && y < 54) dens = 0.0;
      if (y < 36 && x > 76 && x < 98) dens = Math.min(dens, 0.8);
      // Warm darker band along nape
      if (x < 75 && y > 40) dens += 2.2;
      headBuf[idx] = tone(x, y, dens + (hash2(x >> 1, y >> 1) - 0.5) * 0.9);
    }
  }

  // Near arm tucked at chest
  const nearArmW = 34, nearArmH = 26, nearArmOX = 72, nearArmOY = 70;
  const nearArmBuf = new Uint8Array(nearArmW * nearArmH);
  for (let j = 0; j < nearArmH; j++) {
    for (let i = 0; i < nearArmW; i++) {
      const x = nearArmOX + i, y = nearArmOY + j;
      const d = smin(sdCap(x, y, 80, 77, 93, 86, 5.2, 4.4), sdCap(x, y, 93, 86, 100, 88, 4.4, 3.6), 1.5);
      if (d > 0) continue;
      const idx = j * nearArmW + i;
      if (d > -2.2) { nearArmBuf[idx] = 2; continue; }
      nearArmBuf[idx] = tone(x, y, y < 82 ? 1.8 : 6.2);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function blit(buf, w, h, ox, oy, dx, dy) {
    for (let j = 0; j < h; j++) {
      const ty = oy + dy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < w; i++) {
        const v = buf[j * w + i];
        if (!v) continue;
        const tx = ox + dx + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }
  }
  function blitRot(buf, w, h, ox, oy, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = Math.ceil(Math.hypot(w, h) * 0.65);
    const px = Math.round(cx + dx), py = Math.round(cy + dy);
    for (let y = -rx; y <= rx; y++) {
      for (let x = -rx; x <= rx; x++) {
        const si = Math.round(c * x + s * y + cx - ox);
        const sj = Math.round(-s * x + c * y + cy - oy);
        if (si < 0 || si >= w || sj < 0 || sj >= h) continue;
        const v = buf[sj * w + si];
        if (v) plot(px + x, py + y, v === 2 ? BLACK : WHITE);
      }
    }
  }
  function drawEye(cx, cy, angle, dy, closed) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const lx = 95 - cx, ly = 44 - cy;
    const ex = Math.round(cx + c * lx - s * ly);
    const ey = Math.round(cy + s * lx + c * ly) + dy;
    if (closed) {
      for (let i = -3; i <= 3; i++) {
        plot(ex + i, ey + 1, BLACK);
        plot(ex + i, ey + 2, BLACK);
      }
      return;
    }
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        if (i * i / 13 + j * j / 15 <= 1.2) plot(ex + i, ey + j, BLACK);
      }
    }
    plot(ex + 1, ey - 2, WHITE);
    plot(ex + 2, ey - 2, WHITE);
    plot(ex + 1, ey - 1, WHITE);
  }

  return function(frame = 0) {
    const t = frame % 60;
    const sniff = pulse(t, 10, 21, 29, 45);
    const twitch = Math.round(Math.sin(t * Math.PI / 4) * sniff);
    const yOff = Math.round(-4 * sniff);
    const noseAng = -0.16 * sniff + twitch * 0.04;

    data.fill(0);
    blitRot(tailBuf, tailW, tailH, tailOX, tailOY, 59, 115, 0.2 * Math.sin(t * Math.PI / 30));
    blit(farArmBuf, farArmW, farArmH, farArmOX, farArmOY, 0, Math.round(yOff * 0.5));
    // Stretch body vertically slightly on alert lookout
    const sy = 1 + sniff * 0.045;
    for (let j = 0; j < bodyH; j++) {
      const y = bodyOY + j;
      const ty = Math.round(136 + (y - 136) * sy);
      for (let i = 0; i < bodyW; i++) {
        const v = bodyBuf[j * bodyW + i];
        if (!v) continue;
        plot(bodyOX + i, ty, v === 2 ? BLACK : WHITE);
        if (sy > 1.015) plot(bodyOX + i, ty - 1, v === 2 ? BLACK : WHITE);
      }
    }
    blitRot(headBuf, headW, headH, headOX, headOY, 84, 58, noseAng, 0, yOff);
    drawEye(84, 58, noseAng, yOff, t >= 38 && t <= 40);
    blit(nearArmBuf, nearArmW, nearArmH, nearArmOX, nearArmOY, 0, Math.round(yOff * 0.5) + twitch);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return prairiedog_mono;
},
function(){
const bushwarbler_mono = (() => {
  // ウグイス　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function sdCap(px, py, ax, ay, bx, by, r1, r2) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - (r1 + (r2 - r1) * h);
  }
  function sdEll(px, py, cx, cy, rx, ry, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = px - cx, dy = py - cy;
    const u = (c * dx + s * dy) / rx, v = (-s * dx + c * dy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Slender long tail (pivots 62, 92)
  const tailW = 54, tailH = 34, tailOX = 14, tailOY = 70;
  const tailBuf = new Uint8Array(tailW * tailH);
  for (let j = 0; j < tailH; j++) {
    for (let i = 0; i < tailW; i++) {
      const x = tailOX + i, y = tailOY + j;
      const d = sdCap(x, y, 63, 86, 21, 96, 6.2, 4.0);
      if (d > 0) continue;
      const idx = j * tailW + i;
      if (d > -2.4) { tailBuf[idx] = 2; continue; }
      const shaft = Math.abs((y - 86) - (63 - x) * 0.24) < 0.9;
      if (shaft) { tailBuf[idx] = 2; continue; }
      const upper = (y - 86) < (63 - x) * 0.24;
      // Fine feather barb texture
      const barb = ((x + y * 2) % 4 === 0) ? 1.5 : 0;
      tailBuf[idx] = tone(x, y, (upper ? 6.2 : 10.5) + barb);
    }
  }

  // Slender legs & toes
  const feetBuf = new Uint8Array(size * size);
  for (let y = 100; y < 138; y++) {
    for (let x = 58; x < 118; x++) {
      const l1 = sdCap(x, y, 81, 108, 76, 128, 2.0, 1.8);
      const t1a = sdCap(x, y, 76, 128, 67, 130, 1.9, 1.3);
      const t1b = sdCap(x, y, 76, 128, 86, 130, 1.9, 1.3);
      const l2 = sdCap(x, y, 96, 108, 93, 128, 2.0, 1.8);
      const t2a = sdCap(x, y, 93, 128, 85, 130, 1.9, 1.3);
      const t2b = sdCap(x, y, 93, 128, 106, 130, 1.9, 1.3);
      const d = Math.min(Math.min(l1, t1a, t1b), Math.min(l2, t2a, t2b));
      if (d > 0) continue;
      feetBuf[y * size + x] = d > -1.4 ? 2 : 1;
    }
  }

  // Plump songbird body & head
  const bodyW = 78, bodyH = 74, bodyOX = 46, bodyOY = 42;
  const bodyBuf = new Uint8Array(bodyW * bodyH);
  for (let j = 0; j < bodyH; j++) {
    for (let i = 0; i < bodyW; i++) {
      const x = bodyOX + i, y = bodyOY + j;
      const head = sdEll(x, y, 96, 62, 20.5, 18.5, 0.08);
      const chest = sdEll(x, y, 85, 86, 27, 22.5, -0.35);
      const d = smin(head, chest, 8);
      if (d > 0) continue;
      const idx = j * bodyW + i;
      if (d > -2.7) { bodyBuf[idx] = 2; continue; }

      // Distinct pale eyebrow stripe (signature Uguisu marking!)
      const brow = sdCap(x, y, 84, 54, 110, 56, 2.2, 1.8);
      if (brow < 0 && y < 58) { bodyBuf[idx] = 1; continue; }

      // Dark olive cap & back vs bright whitish throat & belly
      const splitLine = 68 + (95 - x) * 0.25 + (x > 96 ? (x - 96) * -0.45 : 0);
      const isBack = y < splitLine && !(x > 94 && y > 62);
      if (isBack) {
        let dens = 5.4 + clamp((82 - y) / 26, 0, 1) * 3.0;
        // Feather vane lines across back
        if ((y - x * 0.15) % 5 < 0.9 && y > 55) dens += 2.2;
        if (brow < 2.0 && brow >= 0 && y < 55) dens = 11.5; // crisp edge above brow
        bodyBuf[idx] = tone(x, y, dens);
      } else {
        // White throat & plump cream breast with airy bottom shadow
        let dens = y > 94 ? (y - 94) * 0.48 : 0.2;
        if (x < 78) dens += 1.8;
        bodyBuf[idx] = tone(x, y, dens);
      }
    }
  }

  // Layered scalloped wing
  const wingW = 54, wingH = 40, wingOX = 40, wingOY = 68;
  const wingBuf = new Uint8Array(wingW * wingH);
  for (let j = 0; j < wingH; j++) {
    for (let i = 0; i < wingW; i++) {
      const x = wingOX + i, y = wingOY + j;
      const d = sdEll(x, y, 67, 88, 22.5, 11.5, -0.35);
      if (d > 0) continue;
      const idx = j * wingW + i;
      if (d > -2.5) { wingBuf[idx] = 2; continue; }
      // Crisp feather scallop lines
      const rx = (x - 67) * Math.cos(-0.35) - (y - 88) * Math.sin(-0.35);
      const ry = (x - 67) * Math.sin(-0.35) + (y - 88) * Math.cos(-0.35);
      const featherLine = Math.abs(Math.sin(rx * 0.42 + ry * 0.12)) < 0.18 && rx < 12;
      const covertLine = Math.abs(ry + 2.0) < 1.1 && rx > -10 && rx < 16;
      if (featherLine || covertLine) { wingBuf[idx] = 2; continue; }
      if (ry < -4.0) wingBuf[idx] = tone(x, y, 3.6);
      else wingBuf[idx] = tone(x, y, 8.2 + (ry + 4) * 0.35);
    }
  }

  // Upper & lower beak sprites (pivot at 114, 65)
  const bkW = 28, bkH = 16, bkOX = 112, bkOY = 57;
  const upBuf = new Uint8Array(bkW * bkH);
  const loBuf = new Uint8Array(bkW * bkH);
  for (let j = 0; j < bkH; j++) {
    for (let i = 0; i < bkW; i++) {
      const x = bkOX + i, y = bkOY + j;
      const du = sdCap(x, y, 115, 62, 134, 64, 3.8, 1.0);
      if (du <= 0 && y <= 65.5) upBuf[j * bkW + i] = du > -1.7 ? 2 : tone(x, y, y < 62 ? 2.5 : 8.5);
      const dl = sdCap(x, y, 115, 66, 131, 66, 2.8, 0.9);
      if (dl <= 0 && y >= 64.5) loBuf[j * bkW + i] = dl > -1.7 ? 2 : tone(x, y, 6.2);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function blit(buf, w, h, ox, oy, dx, dy) {
    for (let j = 0; j < h; j++) {
      const ty = oy + dy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < w; i++) {
        const v = buf[j * w + i];
        if (!v) continue;
        const tx = ox + dx + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }
  }
  function blitRot(buf, w, h, ox, oy, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = Math.ceil(Math.hypot(w, h) * 0.65);
    const px = Math.round(cx + dx), py = Math.round(cy + dy);
    for (let y = -rx; y <= rx; y++) {
      for (let x = -rx; x <= rx; x++) {
        const si = Math.round(c * x + s * y + cx - ox);
        const sj = Math.round(-s * x + c * y + cy - oy);
        if (si < 0 || si >= w || sj < 0 || sj >= h) continue;
        const v = buf[sj * w + si];
        if (v) plot(px + x, py + y, v === 2 ? BLACK : WHITE);
      }
    }
  }
  function drawEye(dx, dy, closed) {
    const ex = 104 + dx, ey = 61 + dy;
    if (closed) {
      for (let i = -3; i <= 3; i++) { plot(ex + i, ey + 1, BLACK); plot(ex + i, ey + 2, BLACK); }
      return;
    }
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        if (i * i / 13 + j * j / 14 <= 1.2) plot(ex + i, ey + j, BLACK);
      }
    }
    plot(ex + 1, ey - 2, WHITE);
    plot(ex + 2, ey - 2, WHITE);
    plot(ex + 1, ey - 1, WHITE);
  }

  return function(frame = 0) {
    const t = frame % 54;
    const sing = pulse(t, 9, 13, 19, 22) + pulse(t, 23, 26, 28, 32);
    const yOff = -Math.round(sing * 1.8);
    const lift = pulse(t, 6, 18, 25, 40);

    data.fill(0);
    blitRot(tailBuf, tailW, tailH, tailOX, tailOY, 62, 87, 0.42 * lift);
    blit(feetBuf, size, size, 0, 0, 0, 0);
    // Subtle chest puff while singing
    const puff = 1 + 0.04 * sing;
    for (let j = 0; j < bodyH; j++) {
      const y = bodyOY + j;
      const ty = Math.round(92 + (y - 92) * puff) + yOff;
      for (let i = 0; i < bodyW; i++) {
        const v = bodyBuf[j * bodyW + i];
        if (!v) continue;
        const x = bodyOX + i;
        const tx = Math.round(86 + (x - 86) * puff);
        plot(tx, ty, v === 2 ? BLACK : WHITE);
        if (puff > 1.015) plot(tx + 1, ty, v === 2 ? BLACK : WHITE);
      }
    }
    blit(wingBuf, wingW, wingH, wingOX, wingOY, 0, yOff);
    // Dark singing mouth gape inside opened beak
    if (sing > 0.25) {
      for (let gy = 63; gy <= 66; gy++) {
        for (let gx = 114; gx <= 122; gx++) plot(gx, gy + yOff, BLACK);
      }
    }
    blitRot(loBuf, bkW, bkH, bkOX, bkOY, 114, 65, 0.5 * sing, Math.round(sing * 1.5), yOff);
    blitRot(upBuf, bkW, bkH, bkOX, bkOY, 114, 64, -0.22 * sing, Math.round(sing * 1.5), yOff);
    drawEye(Math.round(sing * 0.8), yOff, t >= 42 && t < 45);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bushwarbler_mono;
},
function(){
const manta_plain_mono = (() => {
  // マンタ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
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
  function polyDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function sdCap(px, py, ax, ay, bx, by, r1, r2) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - (r1 + (r2 - r1) * h);
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Far wing (upper swept triangular wing)
  const farPts = [[54, 72], [62, 24], [69, 25], [84, 52], [108, 66], [76, 76]];
  const fwW = 64, fwH = 60, fwOX = 50, fwOY = 20;
  const fwBuf = new Uint8Array(fwW * fwH);
  for (let j = 0; j < fwH; j++) {
    for (let i = 0; i < fwW; i++) {
      const x = fwOX + i, y = fwOY + j;
      const d = polyDist(x, y, farPts);
      if (d < 0) continue;
      const idx = j * fwW + i;
      if (d < 2.6) { fwBuf[idx] = 2; continue; }
      // Deep indigo wing with soft pale inner glint curving along leading edge
      const lead = sdSeg(x, y, 62, 24, 108, 66);
      let dens = 10.6 - clamp((lead - 3) / 14, 0, 1) * 0.8 + (y < 42 ? 1.8 : 0);
      if (lead > 3.2 && lead < 6.8 && y < 60) dens = 5.2;
      if (d < 5.5 && x < 72) dens = 4.5;
      // Subtle radial ridge hatching
      if (((x + y * 2) % 7 === 0) && d > 5) dens += 2.2;
      fwBuf[idx] = tone(x, y, dens);
    }
  }

  // Central manta body + white shoulder chevron patches + cephalic horns
  const bodyPts = [[44, 77], [58, 60], [82, 54], [116, 61], [129, 71], [124, 83], [110, 96], [84, 103], [58, 97]];
  const bW = 108, bH = 68, bOX = 38, bOY = 46;
  const bBuf = new Uint8Array(bW * bH);
  for (let j = 0; j < bH; j++) {
    for (let i = 0; i < bW; i++) {
      const x = bOX + i, y = bOY + j;
      const db = polyDist(x, y, bodyPts);
      // Two signature forward cephalic lobe fins
      const hornTop = sdCap(x, y, 114, 61, 134, 52, 5.2, 2.2);
      const hornBot = sdCap(x, y, 119, 82, 139, 78, 5.6, 2.4);
      const inH = hornTop <= 0 || hornBot <= 0;
      const dAll = Math.min(-db, hornTop, hornBot);
      if (dAll > 0) continue;
      const idx = j * bW + i;
      if (dAll > -2.6) { bBuf[idx] = 2; continue; }

      if (hornTop < 0 && x > 118) { bBuf[idx] = tone(x, y, y < 56 ? 4.5 : 10.5); continue; }
      if (hornBot < 0 && x > 123) { bBuf[idx] = tone(x, y, y < 80 ? 3.5 : 9.8); continue; }

      // Iconic crisp bright white manta shoulder patches (two sweeping triangles)
      const shTop = Math.hypot((x - 86) / 17, (y - 63) / 6.5);
      const shBot = Math.hypot((x - 90) / 16, (y - 84) / 6.2);
      if ((shTop < 1.0 && x < 102 && y > 57) || (shBot < 1.0 && x > 76 && y < 90)) {
        // Subtle delicate inner shade edge on shoulder mark
        const rim = Math.max(shTop, 0);
        bBuf[idx] = (y > 86 || (shTop > 0.78 && shTop < 1.0)) ? tone(x, y, 2.8) : 1;
        continue;
      }

      // Bright pale lower underside rim near head/belly
      let dens = 10.8 + (y > 86 ? 1.8 : 0) - (x > 96 && y < 74 ? 2.2 : 0);
      // Soft mid-tone dorsal highlight sweeping along spine
      const spine = Math.abs((y - 77) + (x - 84) * 0.08);
      if (spine < 3.6 && x > 56 && x < 114) dens = 5.2;
      // Clean wing trailing edge white highlight
      if (x < 68 && y > 78 && db < 6.2) dens = 2.0;
      if (inH && dAll < -2.6) dens = 8.5;
      // Subtle engraved dorsal texture stripes
      if (((x - y) % 8 === 0) && spine > 5 && x > 58 && x < 108) dens += 2.0;
      bBuf[idx] = tone(x, y, dens);
    }
  }

  // Near wing (large foreground sweeping curved wing)
  const nearPts = [[52, 92], [86, 98], [108, 92], [75, 134], [59, 139], [52, 128]];
  const nwW = 68, nwH = 58, nwOX = 46, nwOY = 88;
  const nwBuf = new Uint8Array(nwW * nwH);
  for (let j = 0; j < nwH; j++) {
    for (let i = 0; i < nwW; i++) {
      const x = nwOX + i, y = nwOY + j;
      const d = polyDist(x, y, nearPts);
      if (d < 0) continue;
      const idx = j * nwW + i;
      if (d < 2.6) { nwBuf[idx] = 2; continue; }
      const lead = sdSeg(x, y, 108, 92, 59, 139);
      let dens = 9.4 + clamp((lead - 4) / 22, 0, 1) * 3.0;
      // Bright leading margin bevel catching underwater sunlight
      if (lead < 7.5 && y > 95) dens = 2.5;
      else if (lead < 11.5) dens = 5.8;
      // White curving patch continuing from shoulder
      if (x > 62 && x < 84 && y > 96 && y < 108 && lead > 8) dens = 1.6;
      // Engraved curved ribbing lines
      if (((x + y) % 7 === 0) && lead > 12) dens += 2.0;
      nwBuf[idx] = tone(x, y, dens);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function drawDisk(cx, cy, r, c) {
    const u = Math.round(cx), v = Math.round(cy);
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (i * i + j * j <= r * r + 0.5) plot(u + i, v + j, c);
      }
    }
  }
  function blitStretchY(buf, w, h, ox, oy, pivotY, sy, dy) {
    for (let j = 0; j < h; j++) {
      const y = oy + j;
      const ty = Math.round(pivotY + (y - pivotY) * sy) + dy;
      const ty2 = sy > 1.02 ? ty + 1 : ty;
      for (let i = 0; i < w; i++) {
        const v = buf[j * w + i];
        if (!v) continue;
        const col = v === 2 ? BLACK : WHITE;
        plot(ox + i, ty, col);
        if (ty2 !== ty) plot(ox + i, ty2, col);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const drift = Math.round(Math.sin(phase - 1.2) * 3.0);

    data.fill(0);
    // Graceful undulating whip tail extending left
    for (let i = 0; i < 48; i++) {
      const x = 14 + i;
      const u = (48 - i) / 48;
      const y = drift + 76 + Math.round(9 * Math.sin(u * 1.4) + Math.sin(phase - u * 2.8) * u * 10);
      const r = i > 36 ? 2 : i > 18 ? 1 : 1;
      drawDisk(x, y, r, BLACK);
      if (i > 22 && i % 2 === 0) plot(x, y - r, WHITE);
    }

    // Far wing undulating slightly out of phase
    blitStretchY(fwBuf, fwW, fwH, fwOX, fwOY, 68, 0.90 - Math.sin(phase) * 0.25, drift);
    // Central body
    for (let j = 0; j < bH; j++) {
      const ty = bOY + j + drift;
      for (let i = 0; i < bW; i++) {
        const v = bBuf[j * bW + i];
        if (v) plot(bOX + i, ty, v === 2 ? BLACK : WHITE);
      }
    }
    // Crisp bright eye dot on right side of head
    const ex = 114, ey = 71 + drift;
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        if (i * i + j * j <= 8) plot(ex + i, ey + j, WHITE);
      }
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= 4) plot(ex + i + 1, ey + j, BLACK);
      }
    }
    plot(ex, ey - 1, WHITE);

    // Near wing undulating smoothly
    blitStretchY(nwBuf, nwW, nwH, nwOX, nwOY, 94, 0.90 + Math.sin(phase + 0.35) * 0.24, drift);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return manta_plain_mono;
},
function(){
const guppy_mono = (() => {
  // グッピー　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function sdEll(px, py, cx, cy, rx, ry, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = px - cx, dy = py - cy;
    const u = (c * dx + s * dy) / rx, v = (-s * dx + c * dy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Huge ornamental fan tail with radial rays & engraved leopard spots
  const tailW = 62, tailH = 92, tailOX = 14, tailOY = 34;
  const tailBuf = new Uint8Array(tailW * tailH);
  const tailSpots = [
    [36, 56, 3.2], [44, 64, 2.8], [30, 72, 3.6], [42, 79, 3.0],
    [33, 89, 3.4], [48, 86, 2.4], [38, 101, 3.2], [46, 97, 2.5], [27, 82, 2.5]
  ];
  for (let j = 0; j < tailH; j++) {
    for (let i = 0; i < tailW; i++) {
      const x = tailOX + i, y = tailOY + j;
      const dx = 72 - x, dy = y - 80;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      if (dx < 0 || Math.abs(ang) > 0.72) continue;
      // Scalloped fan outer margin
      const maxR = 54 + Math.sin(ang * 14) * 1.8 - ang * ang * 6;
      const dEdge = maxR - r;
      if (dEdge < 0) continue;
      const idx = j * tailW + i;
      if (dEdge < 2.6 || Math.abs(ang) > 0.675) { tailBuf[idx] = 2; continue; }

      // Black ornamental spots
      let hitSpot = false;
      for (const s of tailSpots) {
        if (Math.hypot(x - s[0], y - s[1]) < s[2]) { hitSpot = true; break; }
      }
      if (hitSpot) { tailBuf[idx] = 2; continue; }

      // Graceful radial fin rays
      const rayWave = Math.abs(Math.sin(ang * 16));
      let dens = 2.6 + (r / 54) * 4.4;
      if (rayWave < 0.14) dens = 12.2;
      else if (dEdge < 7.5) dens += 4.2; // dark outer fan lace trim
      // Bright translucent center area
      if (r > 16 && r < 34 && Math.abs(ang) < 0.35) dens -= 1.8;
      tailBuf[idx] = tone(x, y, dens);
    }
  }

  // Flowing dorsal top fin
  const topW = 54, topH = 34, topOX = 58, topOY = 38;
  const topBuf = new Uint8Array(topW * topH);
  for (let j = 0; j < topH; j++) {
    for (let i = 0; i < topW; i++) {
      const x = topOX + i, y = topOY + j;
      const d = sdEll(x, y, 86, 61, 24, 11.5, -0.35);
      if (d > 0 || y > 71) continue;
      const idx = j * topW + i;
      if (d > -2.4) { topBuf[idx] = 2; continue; }
      const ray = Math.abs(Math.sin((x - y * 0.6) * 0.52)) < 0.16;
      const dotSpot = Math.hypot(x - 76, y - 56) < 2.6 || Math.hypot(x - 90, y - 53) < 2.4;
      if (ray || dotSpot) topBuf[idx] = 2;
      else topBuf[idx] = tone(x, y, 5.2 + (62 - y) * 0.25);
    }
  }

  // Sleek streamlined body with gleaming metallic scales & white belly
  const bodyW = 92, bodyH = 56, bodyOX = 58, bodyOY = 54;
  const bodyBuf = new Uint8Array(bodyW * bodyH);
  for (let j = 0; j < bodyH; j++) {
    for (let i = 0; i < bodyW; i++) {
      const x = bodyOX + i, y = bodyOY + j;
      const main = sdEll(x, y, 108, 80, 36, 17.5, -0.04);
      const ped = sdEll(x, y, 74, 81, 14, 10.5, 0.05);
      const nose = sdEll(x, y, 134, 80, 12, 10.5, 0.08);
      const d = smin(smin(main, ped, 5), nose, 4);
      if (d > 0) continue;
      const idx = j * bodyW + i;
      if (d > -2.6) { bodyBuf[idx] = 2; continue; }

      // Curved gill cover arc
      const gill = Math.abs(Math.hypot(x - 110, y - 80) - 12.5) < 1.1 && x > 118 && x < 124 && y > 69 && y < 91;
      if (gill) { bodyBuf[idx] = 2; continue; }

      // Cute tiny upturned mouth
      const mouth = Math.abs((y - 81.5) + (x - 143) * 0.35) < 0.9 && x > 138;
      if (mouth) { bodyBuf[idx] = 2; continue; }

      // Delicate engraved fish scales on dorsal/mid flank
      let dens;
      if (y < 76) {
        const sx = (x - 68) % 8;
        const sy = ((y - 60) + (Math.floor((x - 68) / 8) & 1) * 3.5) % 7;
        const scArc = Math.abs(Math.hypot(sx - 4, sy - 3.5) - 3.2) < 0.7;
        dens = (scArc ? 9.5 : 4.2) + (76 - y) * 0.25;
        // Bold dark shimmering side spot
        if (Math.hypot(x - 95, y - 78) < 4.5) dens = 13.5;
        else if (Math.hypot(x - 81, y - 80) < 3.4) dens = 11.5;
      } else if (y < 86) {
        dens = 2.6 + (x < 94 ? 2.5 : 0);
        if (Math.hypot(x - 95, y - 78) < 4.5) dens = 13.5;
      } else {
        // Silvery white belly
        dens = (y > 92 ? (y - 92) * 0.8 : 0.2);
      }
      // Crisp sunlit highlight streak above eye & back
      if (y > 66 && y < 71 && x > 92 && x < 126) dens = 0.0;
      bodyBuf[idx] = tone(x, y, dens);
    }
  }

  // Fluttering side pectoral fin
  const finW = 28, finH = 24, finOX = 96, finOY = 82;
  const finBuf = new Uint8Array(finW * finH);
  for (let j = 0; j < finH; j++) {
    for (let i = 0; i < finW; i++) {
      const x = finOX + i, y = finOY + j;
      const d = sdEll(x, y, 108, 94, 11.5, 5.5, -0.45);
      if (d > 0) continue;
      const idx = j * finW + i;
      if (d > -2.0) finBuf[idx] = 2;
      else finBuf[idx] = ((x + y) % 4 === 0) ? 2 : tone(x, y, 2.2);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function blit(buf, w, h, ox, oy, dx, dy) {
    for (let j = 0; j < h; j++) {
      const ty = oy + dy + j;
      for (let i = 0; i < w; i++) {
        const v = buf[j * w + i];
        if (v) plot(ox + dx + i, ty, v === 2 ? BLACK : WHITE);
      }
    }
  }
  function blitRot(buf, w, h, ox, oy, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = Math.ceil(Math.hypot(w, h) * 0.65);
    const px = Math.round(cx + dx), py = Math.round(cy + dy);
    for (let y = -rx; y <= rx; y++) {
      for (let x = -rx; x <= rx; x++) {
        const si = Math.round(c * x + s * y + cx - ox);
        const sj = Math.round(-s * x + c * y + cy - oy);
        if (si < 0 || si >= w || sj < 0 || sj >= h) continue;
        const v = buf[sj * w + si];
        if (v) plot(px + x, py + y, v === 2 ? BLACK : WHITE);
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }

  return function(frame = 0) {
    const t = frame % 42;
    const phase = t * Math.PI / 21;
    const yOff = Math.round(3.2 * Math.sin(phase));
    const beat = Math.sin(phase * 3);

    data.fill(0);
    // Tail fan flexes gently left/right (width/height pulse)
    const sx = 0.94 - beat * 0.11;
    const sy = 0.94 + beat * 0.08;
    for (let j = 0; j < tailH; j++) {
      const y = tailOY + j;
      const ty = Math.round(80 + (y - 80) * sy) + yOff;
      for (let i = 0; i < tailW; i++) {
        const v = tailBuf[j * tailW + i];
        if (!v) continue;
        const x = tailOX + i;
        const tx = Math.round(74 + (x - 74) * sx);
        plot(tx, ty, v === 2 ? BLACK : WHITE);
        if (sx > 1.01) plot(tx + 1, ty, v === 2 ? BLACK : WHITE);
      }
    }
    blitRot(topBuf, topW, topH, topOX, topOY, 92, 68, 0.1 * beat, 0, yOff);
    blit(bodyBuf, bodyW, bodyH, bodyOX, bodyOY, 0, yOff);
    // Large bright round fish eye
    const ex = 131, ey = 75 + yOff;
    for (let j = -5; j <= 5; j++) {
      for (let i = -5; i <= 5; i++) {
        const d2 = i * i + j * j;
        if (d2 <= 25) plot(ex + i, ey + j, BLACK);
        if (d2 <= 16 && d2 > 6) plot(ex + i, ey + j, WHITE);
      }
    }
    plot(ex + 1, ey - 1, WHITE);
    plot(ex + 2, ey - 2, WHITE);
    plot(ex + 1, ey - 2, WHITE);

    blitRot(finBuf, finW, finH, finOX, finOY, 114, 88, 0.36 * Math.cos(phase * 3), 0, yOff);
    if (t > 19 && t < 26) sparkle(112, 70 + yOff, t === 22 ? 4 : 2);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guppy_mono;
},
function(){
const asari_mono = (() => {
  // アサリ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function sdCap(px, py, ax, ay, bx, by, r1, r2) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - (r1 + (r2 - r1) * h);
  }
  function sdEll(px, py, cx, cy, rx, ry, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = px - cx, dy = py - cy;
    const u = (c * dx + s * dy) / rx, v = (-s * dx + c * dy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Rounded triangular Manila clam shell distance (hinge top-leftish)
  function clamDist(x, y, cy) {
    const e1 = sdEll(x, y, 74, cy + 4, 52, 34, 0.0);
    const e2 = sdEll(x, y, 70, cy - 16, 30, 22, 0.0);
    return Math.min(e1, e2);
  }

  // Lower valve (resting base showing pale cream inner rim & dark inner cavity)
  const lowW = 122, lowH = 84, lowOX = 14, lowOY = 54;
  const lowBuf = new Uint8Array(lowW * lowH);
  for (let j = 0; j < lowH; j++) {
    for (let i = 0; i < lowW; i++) {
      const x = lowOX + i, y = lowOY + j;
      const d = sdEll(x, y, 74, 96, 51, 32, 0);
      if (d > 0) continue;
      const idx = j * lowW + i;
      if (d > -2.8) { lowBuf[idx] = 2; continue; }
      const cavity = sdEll(x, y, 74, 92, 42, 22, 0);
      if (cavity < 0) lowBuf[idx] = tone(x, y, 10.2 + (y < 86 ? 2.6 : 0));
      else {
        // Pale nacreous lip edge
        lowBuf[idx] = tone(x, y, y > 106 ? 4.8 : 1.5);
      }
    }
  }

  // Twin short ribbed siphons emerging right
  const tbW = 62, tbH = 40, tbOX = 84, tbOY = 72;
  const tbBuf = new Uint8Array(tbW * tbH);
  for (let j = 0; j < tbH; j++) {
    for (let i = 0; i < tbW; i++) {
      const x = tbOX + i, y = tbOY + j;
      const t1 = sdCap(x, y, 88, 86, 134, 83, 6.4, 5.4);
      const t2 = sdCap(x, y, 88, 97, 136, 98, 6.6, 5.8);
      const d = Math.min(t1, t2);
      if (d > 0) continue;
      const idx = j * tbW + i;
      if (d > -2.2) { tbBuf[idx] = 2; continue; }
      // Dark oval siphon openings at tip
      const o1 = sdEll(x, y, 134.5, 83, 2.2, 3.6, 0);
      const o2 = sdEll(x, y, 136.5, 98, 2.4, 4.0, 0);
      if (o1 < 0 || o2 < 0) { tbBuf[idx] = 2; continue; }
      // Subtle ring texture along soft pale siphons
      const ring = (Math.sin(x * 1.1) > 0.65) ? 2.2 : 0;
      const shade = (t1 < t2 ? (y - 80) : (y - 93)) * 0.65;
      tbBuf[idx] = tone(x, y, clamp(1.0 + shade + ring, 0, 8.5));
    }
  }

  // Upper engraved clam shell (concentric growth ridges + chevron zigzag bands)
  const upW = 122, upH = 92, upOX = 14, upOY = 36;
  const upBuf = new Uint8Array(upW * upH);
  for (let j = 0; j < upH; j++) {
    for (let i = 0; i < upW; i++) {
      const x = upOX + i, y = upOY + j;
      const e = sdEll(x, y, 74, 86, 51, 36, 0);
      const umbo = sdEll(x, y, 70, 56, 20, 14, 0);
      const d = Math.min(e, umbo);
      if (d > 0) continue;
      const idx = j * upW + i;
      if (d > -2.8) { upBuf[idx] = 2; continue; }

      // Radial distance from umbo peak (70, 54) for concentric growth rings
      const dx = x - 70, dy = (y - 54) * 1.15;
      const rad = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // Iconic Manila clam chevron zigzag markings!
      const zig = Math.sin(ang * 13 + Math.sin(rad * 0.25) * 1.4) + Math.cos(rad * 0.42);
      const ridge = Math.sin(rad * 0.62);
      let dens = 2.4 + clamp((rad - 18) / 52, 0, 1) * 2.8 + (y > 96 ? 2.6 : 0);
      // Alternating dark brown and cream chevron triangles
      if (zig > 0.72) dens += 7.6;
      else if (zig < -0.55) dens -= 1.8;
      // Crisp engraved concentric growth lines
      if (ridge > 0.88 && rad > 14) dens += 5.2;
      // Bright glossy umbo highlight upper-left
      const hi = Math.hypot((x - 56) / 14, (y - 68) / 9);
      if (hi < 1.0) dens = Math.min(dens, 1.0);
      upBuf[idx] = tone(x, y, dens);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function blit(buf, w, h, ox, oy, dx, dy) {
    for (let j = 0; j < h; j++) {
      const ty = oy + dy + j;
      for (let i = 0; i < w; i++) {
        const v = buf[j * w + i];
        if (v) plot(ox + dx + i, ty, v === 2 ? BLACK : WHITE);
      }
    }
  }
  function blitRot(buf, w, h, ox, oy, cx, cy, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = Math.ceil(Math.hypot(w, h) * 0.7);
    const px = Math.round(cx), py = Math.round(cy);
    for (let y = -rx; y <= rx; y++) {
      for (let x = -rx; x <= rx; x++) {
        const si = Math.round(c * x + s * y + cx - ox);
        const sj = Math.round(-s * x + c * y + cy - oy);
        if (si < 0 || si >= w || sj < 0 || sj >= h) continue;
        const v = buf[sj * w + si];
        if (v) plot(px + x, py + y, v === 2 ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    const open = pulse(t, 8, 23, 38, 54);
    const reach = pulse(t, 18, 30, 34, 45);

    data.fill(0);
    blit(lowBuf, lowW, lowH, lowOX, lowOY, 0, 0);
    if (open > 0.55) {
      const sx = 0.25 + reach * 0.75;
      for (let j = 0; j < tbH; j++) {
        for (let i = 0; i < tbW; i++) {
          const v = tbBuf[j * tbW + i];
          if (!v) continue;
          const x = tbOX + i;
          const tx = Math.round(88 + (x - 88) * sx);
          plot(tx, tbOY + j - Math.round(reach * 2), v === 2 ? BLACK : WHITE);
        }
      }
    }
    blitRot(upBuf, upW, upH, upOX, upOY, 24, 88, -0.32 * open);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return asari_mono;
},
function(){
const stinkbug_mono = (() => {
  // カメムシ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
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
  function polyDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Shield-shaped carapace (top-down facing right)
  const shieldPts = [
    [36, 80], [42, 62], [68, 49], [92, 46], [108, 63],
    [118, 72], [118, 88], [108, 97], [92, 114], [68, 111], [42, 98]
  ];
  // Pronotum (shoulder shield) & central triangular scutellum
  const scutPts = [[92, 60], [92, 100], [56, 80]];
  const bW = 92, bH = 82, bOX = 31, bOY = 39;
  const bBuf = new Uint8Array(bW * bH);
  for (let j = 0; j < bH; j++) {
    for (let i = 0; i < bW; i++) {
      const x = bOX + i, y = bOY + j;
      const d = polyDist(x, y, shieldPts);
      if (d < 0) continue;
      const idx = j * bW + i;
      if (d < 2.8) { bBuf[idx] = 2; continue; }

      // Seam line dividing pronotum (right front) and wing cases/scutellum (left)
      if (Math.abs(x - 92) < 1.5 && y > 48 && y < 112) { bBuf[idx] = 2; continue; }
      // Head collar line
      if (Math.abs(x - 107) < 1.5 && y > 65 && y < 95) { bBuf[idx] = 2; continue; }
      // Triangular scutellum seam
      const ds = polyDist(x, y, scutPts);
      if (Math.abs(ds) < 1.3 && x < 92) { bBuf[idx] = 2; continue; }

      // Dark overlapping membranous wing apex at rear left
      const isMembrane = x < 54;
      if (isMembrane) {
        const vein = Math.abs(Math.sin((y - 80) * 0.48)) < 0.16;
        bBuf[idx] = vein ? 1 : tone(x, y, 12.2);
        continue;
      }

      // Glossy botanical-plate stipple shading (light from upper-left)
      let dens = 2.8 + clamp((y - 52) / 56, 0, 1) * 5.2;
      if (ds > 0 && x < 92) {
        // Scutellum raised plate slightly brighter center
        dens -= 1.0;
        if (Math.hypot(x - 79, y - 73) < 8) dens = 0.6;
      } else if (x > 92 && x < 107) {
        // Pronotum shoulder ridge bright specular band
        if (y < 76 && x > 95) dens = Math.min(dens, 1.4);
        if (y > 92) dens += 2.2;
      } else if (x > 107) {
        // Small rounded head + glossy eyes
        if (Math.hypot(x - 114, y - 69) < 3.0 || Math.hypot(x - 114, y - 91) < 3.0) {
          bBuf[idx] = (x === 115 && (y === 68 || y === 90)) ? 1 : 2;
          continue;
        }
        dens = 4.2 + (y > 82 ? 3.0 : 0);
      }
      // Subtle engraved insect cuticle dimples
      if (((x * 3 + y * 5) % 17 === 0) && dens < 9) dens += 3.5;
      bBuf[idx] = tone(x, y, dens);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function thickLine(ax, ay, bx, by, r, col) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(ax + (bx - ax) * i / steps);
      const py = Math.round(ay + (by - ay) * i / steps);
      for (let j = -r; j <= r; j++) {
        for (let k = -r; k <= r; k++) {
          if (k * k + j * j <= r * r + 0.4) plot(px + k, py + j, col);
        }
      }
    }
  }
  function drawLeg(ax, ay, kx, ky, fx, fy) {
    // Black outer stroke + crisp pale/mid interior highlight for engraved look
    thickLine(ax, ay, kx, ky, 3, BLACK);
    thickLine(kx, ky, fx, fy, 2, BLACK);
    thickLine(ax, ay, kx, ky, 1, WHITE);
    thickLine(kx, ky, fx, fy, 0, WHITE);
  }
  function drawAntenna(ax, ay, mx, my, tx, ty) {
    thickLine(ax, ay, mx, my, 2, BLACK);
    thickLine(mx, my, tx, ty, 2, BLACK);
    thickLine(ax, ay, mx, my, 0, WHITE);
    thickLine(mx, my, tx, ty, 0, WHITE);
    // Bead segment ticks
    plot(Math.round(mx), Math.round(my), BLACK);
  }
  function rotPt(cx, cy, px, py, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = px - cx, dy = py - cy;
    return [cx + c * dx - s * dy, cy + s * dx + c * dy];
  }

  return function(frame = 0) {
    const t = frame % 36;
    const beat = Math.sin(t * Math.PI / 9);
    const turn = Math.sin(t * Math.PI / 18);
    const bodyY = Math.round(1.2 * beat);

    data.fill(0);
    // 6 jointed alternating legs (upper & lower pairs)
    const legs = [
      [58, 56, 38, 36, 22, 22, 0.24 * beat],
      [76, 52, 72, 28, 80, 16, -0.22 * beat],
      [98, 58, 114, 34, 130, 26, 0.24 * beat],
      [58, 104, 38, 124, 22, 138, 0.24 * beat],
      [76, 108, 72, 132, 80, 144, -0.22 * beat],
      [98, 102, 114, 126, 130, 134, 0.24 * beat]
    ];
    for (const [ax, ay, kx, ky, fx, fy, ang] of legs) {
      const k = rotPt(ax, ay, kx, ky, ang);
      const f = rotPt(ax, ay, fx, fy, ang);
      drawLeg(ax, ay, k[0], k[1], f[0], f[1]);
    }

    // Two slender segmented antennae
    const a1m = rotPt(116, 74, 131, 64, 0.24 * turn);
    const a1t = rotPt(116, 74, 143, 47, 0.24 * turn);
    drawAntenna(116, 74, a1m[0], a1m[1], a1t[0], a1t[1]);
    const a2m = rotPt(116, 86, 131, 96, -0.18 * turn + 0.05 * beat);
    const a2t = rotPt(116, 86, 143, 113, -0.18 * turn + 0.05 * beat);
    drawAntenna(116, 86, a2m[0], a2m[1], a2t[0], a2t[1]);

    // Shield carapace
    for (let j = 0; j < bH; j++) {
      const ty = bOY + j + bodyY;
      for (let i = 0; i < bW; i++) {
        const v = bBuf[j * bW + i];
        if (v) plot(bOX + i, ty, v === 2 ? BLACK : WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stinkbug_mono;
},
function(){
const earwig_mono = (() => {
  // ハサミムシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function sdCap(px, py, ax, ay, bx, by, r1, r2) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - (r1 + (r2 - r1) * h);
  }
  function sdEll(px, py, cx, cy, rx, ry, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = px - cx, dy = py - cy;
    const u = (c * dx + s * dy) / rx, v = (-s * dx + c * dy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Curved earwig pincer (cercus) top & bottom sprites (pivot around 49, 80)
  function makeJaw(sign) {
    const w = 42, h = 28, ox = 12, oy = sign < 0 ? 54 : 78;
    const buf = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const x = ox + i, y = oy + j;
        const p1 = sdCap(x, y, 49, 80 + sign * 6, 36, 80 + sign * 17, 4.6, 3.6);
        const p2 = sdCap(x, y, 36, 80 + sign * 17, 20, 80 + sign * 7, 3.6, 1.5);
        // Tiny inner tooth notch
        const tooth = sdEll(x, y, 34, 80 + sign * 13, 2.2, 1.8, 0);
        const d = Math.min(p1, p2, tooth);
        if (d > 0) continue;
        const idx = j * w + i;
        if (d > -2.0) { buf[idx] = 2; continue; }
        // Glossy top-edge highlight fading into dark engraved brown
        buf[idx] = tone(x, y, y < (80 + sign * 10) ? 4.5 : 11.2);
      }
    }
    return { buf, w, h, ox, oy };
  }
  const jawTop = makeJaw(-1);
  const jawBot = makeJaw(1);

  // Glossy segmented body (abdomen segments + elytra wing cases + thorax + head)
  const bW = 84, bH = 44, bOX = 44, bOY = 58;
  const bBuf = new Uint8Array(bW * bH);
  for (let j = 0; j < bH; j++) {
    for (let i = 0; i < bW; i++) {
      const x = bOX + i, y = bOY + j;
      const abd = sdEll(x, y, 66, 80, 21, 12.2, 0);
      const elytra = sdEll(x, y, 89, 80, 14, 11.8, 0);
      const thorax = sdEll(x, y, 106, 80, 7.5, 9.2, 0);
      const head = sdEll(x, y, 116, 80, 9.2, 8.8, 0);
      const d = Math.min(Math.min(abd, elytra), Math.min(thorax, head));
      if (d > 0) continue;
      const idx = j * bW + i;
      if (d > -2.5) { bBuf[idx] = 2; continue; }

      // Segmented abdomen rings with glossy light top bands
      if (x < 81) {
        const seg = (x - 46) % 7;
        if (seg < 1.3) { bBuf[idx] = 2; continue; }
        let dens = y < 78 ? 5.2 : 11.8;
        if (y > 72 && y < 76 && seg > 2) dens = 1.0; // shiny dorsal glint!
        bBuf[idx] = tone(x, y, dens);
        continue;
      }
      // Elytra / wing cases (smoother lighter highlight panel + central suture line)
      if (x >= 81 && x < 101) {
        if (Math.abs(y - 80) < 1.0 || Math.abs(x - 81) < 1.4 || Math.abs(x - 100) < 1.4) { bBuf[idx] = 2; continue; }
        let dens = y < 79 ? 3.8 : 9.8;
        if (y > 71 && y < 76) dens = 0.8;
        bBuf[idx] = tone(x, y, dens);
        continue;
      }
      // Thorax
      if (x >= 101 && x < 110) {
        if (Math.abs(x - 109) < 1.2) { bBuf[idx] = 2; continue; }
        bBuf[idx] = tone(x, y, y < 78 ? 4.8 : 10.6);
        continue;
      }
      // Head + beaded glossy eyes
      const eye1 = Math.hypot(x - 117, y - 73) < 2.6;
      const eye2 = Math.hypot(x - 117, y - 87) < 2.6;
      if (eye1 || eye2) {
        bBuf[idx] = (x === 118 && (y === 72 || y === 86)) ? 1 : 2;
        continue;
      }
      bBuf[idx] = tone(x, y, y < 78 ? 5.5 : 11.4);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function thickLine(ax, ay, bx, by, r, col) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(ax + (bx - ax) * i / steps);
      const py = Math.round(ay + (by - ay) * i / steps);
      for (let j = -r; j <= r; j++) {
        for (let k = -r; k <= r; k++) {
          if (k * k + j * j <= r * r + 0.4) plot(px + k, py + j, col);
        }
      }
    }
  }
  function drawLeg(ax, ay, kx, ky, fx, fy) {
    thickLine(ax, ay, kx, ky, 3, BLACK);
    thickLine(kx, ky, fx, fy, 2, BLACK);
    thickLine(ax, ay, kx, ky, 1, WHITE);
    thickLine(kx, ky, fx, fy, 0, WHITE);
  }
  function drawAnt(ax, ay, mx, my, tx, ty) {
    thickLine(ax, ay, mx, my, 2, BLACK);
    thickLine(mx, my, tx, ty, 1, BLACK);
    thickLine(ax, ay, mx, my, 0, WHITE);
  }
  function rotPt(cx, cy, px, py, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = px - cx, dy = py - cy;
    return [cx + c * dx - s * dy, cy + s * dx + c * dy];
  }
  function blitRot(sp, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = Math.ceil(Math.hypot(sp.w, sp.h) * 0.7);
    const px = Math.round(cx + dx), py = Math.round(cy + dy);
    for (let y = -rx; y <= rx; y++) {
      for (let x = -rx; x <= rx; x++) {
        const si = Math.round(c * x + s * y + cx - sp.ox);
        const sj = Math.round(-s * x + c * y + cy - sp.oy);
        if (si < 0 || si >= sp.w || sj < 0 || sj >= sp.h) continue;
        const v = sp.buf[sj * sp.w + si];
        if (v) plot(px + x, py + y, v === 2 ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const move = Math.sin(phase * 2);
    const close = pulse(t, 7, 13, 22, 32);
    const wag = Math.round(close * 5.0);

    data.fill(0);
    // 6 sleek alternating legs
    const legs = [
      [82, 71, 66, 54, 48, 42, move * 0.16],
      [96, 70, 92, 48, 98, 36, -move * 0.17],
      [108, 72, 118, 52, 132, 42, move * 0.18],
      [82, 89, 66, 106, 48, 118, move * 0.16],
      [96, 90, 92, 112, 98, 124, -move * 0.17],
      [108, 88, 118, 108, 132, 118, move * 0.18]
    ];
    for (const [ax, ay, kx, ky, fx, fy, ang] of legs) {
      const k = rotPt(ax, ay, kx, ky, ang);
      const f = rotPt(ax, ay, fx, fy, ang);
      drawLeg(ax, ay, k[0], k[1], f[0], f[1]);
    }

    // Long slender sweeping antennae
    const a1m = rotPt(122, 76, 134, 65, Math.sin(phase) * 0.2);
    const a1t = rotPt(122, 76, 146, 49, Math.sin(phase) * 0.2);
    drawAnt(122, 76, a1m[0], a1m[1], a1t[0], a1t[1]);
    const a2m = rotPt(122, 84, 134, 95, Math.cos(phase) * 0.18);
    const a2t = rotPt(122, 84, 146, 111, Math.cos(phase) * 0.18);
    drawAnt(122, 84, a2m[0], a2m[1], a2t[0], a2t[1]);

    // Pincers snapping shut as abdomen arches up
    blitRot(jawTop, 49, 77, -0.26 * close, 0, -wag);
    blitRot(jawBot, 49, 83, 0.26 * close, 0, -wag);

    // Body with smooth abdomen wag
    for (let j = 0; j < bH; j++) {
      for (let i = 0; i < bW; i++) {
        const v = bBuf[j * bW + i];
        if (!v) continue;
        const x = bOX + i;
        const dy = Math.round(-clamp((82 - x) / 34, 0, 1) * wag);
        plot(x, bOY + j + dy, v === 2 ? BLACK : WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return earwig_mono;
}
]);
