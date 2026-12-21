window.pixelBatch("2731-mono",[
function(){
const champagne_flute_mono = (() => {
  // シャンパン　12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 82, topY = 15, bowlBot = 102, liqY = 30, ry = 6.2;
  const out = new Uint8Array(S * S);

  function fluteHalfW(y) {
    if (y < topY || y > bowlBot) return 0;
    const v = (y - topY) / (bowlBot - topY);
    if (v < 0.72) return 18.8 + Math.sin(v * Math.PI * 0.65) * 3.0;
    const u = (v - 0.72) / 0.28;
    return 21.6 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  const hwTop = fluteHalfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Long ultra-slender stem & circular glass foot
    for (let y = bowlBot - 2; y <= 140; y++) {
      const row = y * S;
      for (let x = cx - 6; x <= cx + 6; x++) {
        const dx = x - cx;
        if (Math.abs(dx) >= 4) out[row + x] = 2;
        else out[row + x] = dx < 0 ? 1 : (bayer[y & 3][x & 3] < (dx > 1 ? 6.8 : 2.2) ? 2 : 1);
      }
    }
    for (let y = 138; y <= 148; y++) {
      const v = (y - 138) / 10;
      const hw = 8.6 + Math.pow(v, 0.72) * 23.0;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.6 || y >= 146) out[row + x] = 2;
        else out[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : (u > 0.45 ? 6.8 : 2.4)) ? 2 : 1;
      }
    }

    // 2. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 2); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.85 ? 2 : 1;
      }
    }

    // 3. Tall slender flute filled with sparkling pale champagne
    for (let y = topY; y <= bowlBot; y++) {
      const hw = fluteHalfW(y);
      if (hw < 2.5) continue;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.7) { out[row + x] = 2; continue; }
        if (Math.abs(u) > 0.80) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        if (y < liqY) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.4) ? 2 : 1;
          continue;
        }
        let dens = 3.2;
        if (u > 0.42 || y > bowlBot - 8) dens = 6.2;
        else if (u < -0.25) dens = 1.6;
        if (u > -0.58 && u < -0.20 && y > liqY + 9 && y < bowlBot - 13) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Straight central thread of fine sparkling bubbles rising nonstop from tip
    for (let i = 0; i < 12; i++) {
      const u = ((t + i * (N / 12)) % N) / N;
      const by = Math.round((bowlBot - 9) - u * (bowlBot - 9 - liqY));
      const bx = Math.round(cx + Math.sin(u * Math.PI * 5 + i) * 1.6);
      px(bx, by, 1); px(bx + 1, by, 1); px(bx, by - 1, 1);
      if (i % 3 === 0) px(bx + 2, by, 2);
    }
    for (let i = 0; i < 5; i++) {
      const u = ((t + i * 10) % N) / N;
      const by = Math.round((bowlBot - 22) - u * 48);
      const bx = Math.round(cx + (i % 2 === 0 ? -6.5 : 6.5) + Math.sin(u * Math.PI * 3) * 1.3);
      px(bx, by, 1); px(bx + 1, by, 1);
    }

    // 5. Champagne surface ellipse with fizzy bright meniscus
    const hwL = fluteHalfW(liqY) - 3.6;
    for (let y = Math.floor(liqY - 6.0); y <= Math.ceil(liqY + 6.0); y++) {
      const ny = (y - liqY) / 5.2;
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) out[row + x] = d > 0.72 ? 2 : 1;
      }
    }

    // 6. Crisp rim lip + twinkling diamond sparkle star glint
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.72 && (ny >= -0.05 || d >= 0.85)) {
          out[row + x] = (d > 0.92 || d < 0.77) ? 2 : 1;
        }
      }
    }
    if ((t % 24) < 13) {
      const sg = Math.abs(Math.sin(p * 2)) > 0.35;
      const sx = cx + 13, sy = topY + 4;
      const r = sg ? 6 : 3;
      for (let k = -r - 1; k <= r + 1; k++) { px(sx + k, sy, 2); px(sx, sy + k, 2); }
      for (let k = -r + 1; k <= r - 1; k++) { px(sx + k, sy, 1); px(sx, sy + k, 1); }
      px(sx, sy, 1);
    }

    // 7. Crisp slender vertical glass highlight
    for (let y = topY + 11; y <= bowlBot - 11; y++) {
      const hw = fluteHalfW(y);
      if (hw < 6) continue;
      const lx = Math.round(cx - hw * 0.60);
      if (y > liqY + 4) out[y * S + lx - 1] = 2;
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return champagne_flute_mono;
},
function(){
const ochoko_sake_mono = (() => {
  // おちょこの日本酒　12fps・48コマ
  const S = 152;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 76, rimY = 58, rx = 56.0, ry = 31.0, botY = 130;
  const irx = 49.0, iry = 25.5;
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // White porcelain ochoko cup exterior (3/4 view)
  for (let y = 24; y <= botY; y++) {
    const row = y * S;
    for (let x = 16; x <= 136; x++) {
      const dx = x - cx;
      // Foot ring (koudai)
      if (y >= botY - 9 && y <= botY) {
        const hw = 29.0 - (y - (botY - 9)) * 0.9;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.8 || y >= botY - 2.8) base[row + x] = 2;
          else {
            const u = dx / hw;
            base[row + x] = bayer[y & 3][x & 3] < (u < -0.25 ? 1.2 : (u > 0.4 ? 8.2 : 4.2)) ? 2 : 1;
          }
          continue;
        }
      }
      // Flared rounded white porcelain exterior
      if (y >= rimY && y <= botY - 6) {
        const v = (y - rimY) / (botY - 6 - rimY);
        const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 1.8)), 0.48);
        const hw = 29.0 + (rx - 29.0) * curve;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 3.0 || y > botY - 8.5) base[row + x] = 2;
          else {
            const u = dx / hw;
            let dens = 0.0;
            if (u > 0.68 || v > 0.84) dens = 7.4;
            else if (u > 0.42) dens = 3.8;
            else if (u > 0.08) dens = 1.4;
            if (u > -0.66 && u < -0.44 && v > 0.25 && v < 0.68) dens = 0.0;
            base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }
      // Outer porcelain rim ellipse
      const nx = dx / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.72) {
        if (d > 0.92 || d < 0.77) base[row + x] = 2;
        else {
          const dens = (ny > 0.35 && nx > 0.35) ? 3.2 : 0.0;
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const ripR = 0.22 + 0.40 * (0.5 + 0.5 * Math.sin(p));
    out.set(base);

    // Inside white porcelain cavity with clear sake & classic cobalt double-ring janome pattern!
    for (let y = Math.floor(rimY - iry); y <= Math.ceil(rimY + iry); y++) {
      const ny = (y - rimY) / iry;
      const row = y * S;
      for (let x = Math.floor(cx - irx); x <= Math.ceil(cx + irx); x++) {
        const nx = (x - cx) / irx;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;

        let dens = 0.0;
        if (ny < -0.60) dens = 4.6;
        else if (ny < -0.18) dens = 1.6;
        else if (d > 0.80 && ny > 0.22) dens = 2.0;

        // Clean crisp blue double concentric janome rings subtly warped by gentle ripples
        const wx = Math.sin(ny * 7.0 + p) * 0.02;
        const wy = Math.cos(nx * 7.0 - p) * 0.02;
        const r = Math.hypot((nx + wx) * 0.94, (ny - 0.04 + wy) * 1.08);
        const inOuterRing = (r >= 0.57 && r <= 0.70);
        const inInnerRing = (r >= 0.27 && r <= 0.39);
        if (inOuterRing || inInnerRing) {
          // Crisp indigo janome double concentric circles!
          dens = ny > 0.15 ? 14.0 : 10.6;
        } else {
          const rr = Math.hypot(nx, ny * 1.08);
          if (Math.abs(rr - ripR) < 0.036 && ny > -0.58 && d < 0.85) {
            dens = 2.4;
          }
        }
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Crisp specular highlight bar on front-left sake surface
    for (let dx = -22; dx <= -14; dx++) {
      const sy = rimY + 2 + ((dx + 22) >> 2);
      out[sy * S + cx + dx] = 1;
      out[(sy + 1) * S + cx + dx] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ochoko_sake_mono;
},
function(){
const masu_sake_mono = (() => {
  // 升酒　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, baseY = 93;
  const topLeftX = cx - 49, topRightX = cx + 49, topY = baseY - 28, frontY = baseY - 4, wallH = 49;
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Back isometric wooden masu walls
    for (let y = baseY - 56; y <= baseY + 6; y++) {
      const dy = y - (baseY - 28);
      if (dy > 0) continue;
      const row = y * S;
      for (let x = topLeftX - 2; x <= topRightX + 2; x++) {
        const dx = x - cx;
        const dL = Math.abs(dx / 49) + Math.abs(dy / 24.5);
        if (dL <= 1.04) {
          if (dL > 0.96) out[row + x] = 2;
          else if (dL > 0.78) out[row + x] = bayer[y & 3][x & 3] < 2.2 ? 2 : 1;
          else out[row + x] = bayer[y & 3][x & 3] < 8.4 ? 2 : 1;
        }
      }
    }

    // 2. Clear glass seated inside masu overflowing with crystal sake
    const gTop = 37, gBot = 104, rx = 33.0, ry = 12.0;
    for (let y = gTop; y <= gBot; y++) {
      const v = (y - gTop) / (gBot - gTop);
      const hw = rx - v * 4.8;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.8) { out[row + x] = 2; continue; }
        if (Math.abs(u) > 0.86) { out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1); continue; }
        let dens = 2.0;
        if (u > 0.48) dens = 5.0;
        else if (u < -0.30) dens = 0.6;
        if (y >= gTop + 6 && y <= gTop + 8) dens = 8.4; // crisp rim shadow
        if (Math.sin(y * 0.22 + u * 3.0) > 0.58 && u < 0.25) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Overflowing domed sake meniscus (mokkiri!)
    const domeLift = 3.5 + Math.sin(p) * 1.4;
    for (let y = Math.floor(gTop - ry - 7); y <= Math.ceil(gTop + ry + 3); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - (gTop - domeLift * (1 - nx * nx))) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.18) continue;
        if (d > 0.90) { out[row + x] = 2; continue; }
        let dens = 0.8;
        if (d > 0.78 && ny < 0) dens = 4.6;
        else if (nx > 0.35) dens = 2.6;
        else if (nx < -0.15 && ny < 0.15) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    // Crisp specular glass bar + overflowing glistening meniscus crescent
    for (let x = cx - 20; x <= cx - 2; x++) {
      out[(gTop - 2) * S + x] = 1;
      out[(gTop - 1) * S + x] = 1;
    }
    for (let y = gTop + 10; y <= 84; y++) {
      const lx = Math.round(cx - rx * 0.64);
      out[y * S + lx - 1] = 2;
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
    }
    // Falling crystal-clear sake droplet sliding into masu
    const dp = ((t + 10) % N) / N;
    const dy0 = Math.round(gTop + 8 + dp * 44);
    const dx0 = cx + 18;
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const d = (ox / 2.6) * (ox / 2.6) + (oy / 3.6) * (oy / 3.6);
        if (d <= 1.0) px(dx0 + ox, dy0 + oy, (d > 0.55 || (ox > 1 && oy > 0)) ? 2 : 1);
      }
    }

    // 3. Front two hinoki wooden walls of masu box with wood grain & corner finger-joints!
    for (let dy = 0; dy <= wallH; dy++) {
      // Left sunlit wooden face
      for (let x = topLeftX; x <= cx; x++) {
        const u = (x - topLeftX) / 49;
        const y = Math.round(topY + u * (frontY - topY) + dy);
        const edge = x <= topLeftX + 2 || dy <= 2 || dy >= wallH - 2;
        if (edge) { px(x, y, 2); continue; }
        const grain = ((y + (x >> 4)) % 8 === 0);
        let dens = grain ? 5.6 : 2.2;
        if (dy < 6) dens = 0.6;
        // Authentic interlocking box finger-joint teeth at front corner!
        if (x > cx - 9 && ((dy >> 3) & 1) === 0) dens = 5.4;
        if (x > cx - 9 && (dy % 8 === 0)) dens = 13.0;
        if (x === cx - 9 && ((dy >> 3) & 1) === 0) dens = 13.0;
        px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
      // Right shaded wooden face
      for (let x = cx + 1; x <= topRightX; x++) {
        const u = (x - cx) / 49;
        const y = Math.round(frontY - u * (frontY - topY) + dy);
        const edge = x >= topRightX - 2 || dy <= 2 || dy >= wallH - 2;
        if (edge) { px(x, y, 2); continue; }
        const grain = ((y + (x >> 4)) % 8 === 0);
        let dens = grain ? 9.8 : 6.2;
        if (dy < 6) dens = 3.6;
        if (x < cx + 9 && ((dy >> 3) & 1) === 1) dens = 2.6;
        if (x < cx + 9 && (dy % 8 === 0)) dens = 13.0;
        if (x === cx + 9 && ((dy >> 3) & 1) === 1) dens = 13.0;
        px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
    // Crisp top front wooden edge bevel
    for (let x = topLeftX + 2; x <= topRightX - 2; x++) {
      const dist = Math.abs(x - cx) / 49;
      const y = Math.round(frontY - dist * (frontY - topY));
      px(x, y + 3, 1);
      px(x, y + 4, 1);
    }
    // Front corner crease line
    for (let dy = 3; dy <= wallH - 3; dy++) px(cx, frontY + dy, 2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return masu_sake_mono;
},
function(){
const highball_glass_mono = (() => {
  // ハイボール　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 67, hw = 35.5, topY = 26, botY = 138, liqY = 41, ry = 10.8;
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Heavy C-shaped clear mug handle on RIGHT
  for (let dy = -35; dy <= 35; dy++) {
    const y = 86 + dy;
    const row = y * S;
    for (let dx = -4; dx <= 31; dx++) {
      const dOut = (dx / 24.4) * (dx / 24.4) + (dy / 31.4) * (dy / 31.4);
      const dIn = ((dx - 1.8) / 11.8) * ((dx - 1.8) / 11.8) + (dy / 19.0) * (dy / 19.0);
      if (dOut <= 1.0 && dIn >= 1.0 && dx > -3) {
        const x = cx + 35 + dx;
        if (dOut > 0.80 || dIn < 1.24) base[row + x] = 2;
        else {
          const dens = (dy < -16 || dx < 4) ? 0.0 : (dy > 17 || dx > 18 ? 7.2 : 2.2);
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }
  // Back rim
  for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 2); y++) {
    const ny = (y - topY) / ry;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x - cx) / hw;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && ny <= 0.1) base[y * S + x] = d > 0.87 ? 2 : 1;
    }
  }
  // Heavy faceted glass mug body filled with sparkling pale-amber highball
  for (let y = topY; y <= botY + 6; y++) {
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 3.2 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { base[row + x] = 2; continue; }
      if (y > botArc - 11.4) {
        // Heavy faceted crystal mug base dimples!
        const dimple = Math.sin(u * 10.0) > 0.35;
        const dens = y > botArc - 4.8 ? 7.4 : (dimple ? 0.0 : 3.2);
        base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        continue;
      }
      if (Math.abs(u) > 0.86) { base[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1); continue; }
      if (y < liqY) { base[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.8) ? 2 : 1; continue; }
      let dens = 4.6;
      if (u > 0.45 || y > botArc - 18.5) dens = 7.8;
      else if (u < -0.32) dens = 2.6;
      if (u > -0.60 && u < -0.22 && y > liqY + 17 && y < botArc - 28) dens = 0.4;
      if (y > 99 && Math.abs(Math.sin(u * 9.5)) > 0.88 && u < 0.3) dens = 0.0; // lower flute glint
      base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  function drawLemonWedge(lx, ly, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const rx = dx * c + dy * s;
        const ry2 = -dx * s + dy * c;
        if (ry2 > 2.6) continue;
        const d = Math.hypot(rx, ry2);
        if (d > 17.5) continue;
        const x = Math.round(lx + dx), y = Math.round(ly + dy);
        if (d > 15.2 || ry2 > 0.6) { px(out, x, y, 2); continue; }
        if (d > 13.0) { px(out, x, y, bayer[y & 3][x & 3] < (ry2 < -4 ? 4.2 : 8.2) ? 2 : 1); continue; }
        if (d > 11.2) { px(out, x, y, 1); continue; }
        const spoke = Math.abs(rx) < 1.2 || Math.abs(Math.abs(rx) - Math.abs(ry2) * 0.9) < 1.2;
        px(out, x, y, spoke ? 1 : (bayer[y & 3][x & 3] < 3.4 ? 2 : 1));
      }
    }
  }

  function drawIce(icx, icy, sz, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = sz * 0.5;
    const lim = Math.ceil(sz * 0.78);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const rx = dx * c + dy * s;
        const ry2 = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry2) > hs) continue;
        if (Math.abs(rx) > hs - 2.0 && Math.abs(ry2) > hs - 2.0) continue;
        const x = Math.round(icx + dx), y = Math.round(icy + dy);
        if (Math.abs(rx) > hs - 1.9 || Math.abs(ry2) > hs - 1.9) px(out, x, y, 2);
        else {
          const lit = rx < 1.2 && ry2 < 1.6;
          px(out, x, y, bayer[y & 3][x & 3] < (lit ? 0.0 : (rx > hs - 3.6 || ry2 > hs - 3.6 ? 4.8 : 2.0)) ? 2 : 1);
        }
      }
    }
  }

  const bubbles = [
    { bx: -17, off: 0, sp: 1 }, { bx: 6, off: 5, sp: 2 }, { bx: -4, off: 11, sp: 1 },
    { bx: 13, off: 17, sp: 2 }, { bx: -11, off: 22, sp: 1 }, { bx: 2, off: 28, sp: 2 },
    { bx: 17, off: 34, sp: 1 }, { bx: -15, off: 40, sp: 2 }, { bx: 9, off: 9, sp: 1 },
    { bx: -2, off: 25, sp: 1 }, { bx: -19, off: 31, sp: 1 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.set(base);

    drawLemonWedge(cx + 12.0, 54 + Math.cos(p) * 3.0, -0.35 + Math.sin(p) * 0.08);
    drawIce(cx - 12.0, 52 + Math.sin(p) * 3.0, 17, 0.25 + Math.sin(p) * 0.08);
    drawIce(cx + 2.2, 78 + Math.cos(p + 1.0) * 2.6, 17, -0.22 + Math.cos(p) * 0.07);

    // Lively fizzing carbonation bubbles
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const u = ((t * b.sp + b.off) % N) / N;
      const by = Math.round((botY - 17) - u * (botY - 17 - liqY));
      const bx = Math.round(cx + b.bx + Math.sin(u * Math.PI * 4 + b.off) * 2.2);
      px(out, bx, by, 1); px(out, bx + 1, by, 1); px(out, bx, by - 1, 1);
      if (b.off % 3 === 0) px(out, bx + 1, by + 1, 2);
    }

    // Front glass rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // Crisp vertical specular highlight
    for (let y = topY + 13; y <= botY - 17; y++) {
      const lx = Math.round(cx - hw * 0.66);
      out[y * S + lx - 1] = 2;
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return highball_glass_mono;
},
function(){
const mojito_cocktail_mono = (() => {
  // モヒート　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 80, topY = 37, botY = 142, liqY = 50, ry = 10.4;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 33.0 - v * 4.8;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawMintLeaf(mx, my, ang, len, wid) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -len - 2; dy <= len + 2; dy++) {
      for (let dx = -wid - 2; dx <= wid + 2; dx++) {
        const u = dx / wid, v = dy / len;
        if (Math.abs(v) > 1.18) continue;
        const prof = Math.sin(Math.max(0, 1 - Math.abs(v)) * Math.PI * 0.5) * 1.05;
        if (Math.abs(u) > prof + 0.30) continue;
        const x = Math.round(mx + dx * c - dy * s);
        const y = Math.round(my + dx * s + dy * c);
        if (Math.abs(v) > 0.96 || Math.abs(u) > prof) { px(x, y, 2); continue; }
        let dens = 8.4;
        if (Math.abs(u) < 0.16) dens = 0.0; // crisp white central leaf vein
        else if (u > 0.35 || v > 0.35) dens = 11.4;
        else if (u < -0.2 && v < 0.1) dens = 5.4;
        px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
  }

  function drawLimeWheel(lx, ly, r) {
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 2.0) continue;
        const x = Math.round(lx + dx), y = Math.round(ly + dy);
        if (d > r) { px(x, y, 2); continue; }
        if (d > r - 3.2) { px(x, y, bayer[y & 3][x & 3] < (dy > 2 ? 11.2 : 7.8) ? 2 : 1); continue; }
        if (d > r - 5.0 || d < 2.8) { px(x, y, 1); continue; }
        const spoke = Math.abs(dx) < 1.2 || Math.abs(dy) < 1.2 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.4;
        px(x, y, spoke ? 1 : (bayer[y & 3][x & 3] < 4.2 ? 2 : 1));
      }
    }
  }

  const bubbles = [
    { bx: -15, off: 0 }, { bx: 4, off: 7 }, { bx: -4, off: 14 },
    { bx: 11, off: 21 }, { bx: -11, off: 28 }, { bx: 0, off: 35 },
    { bx: 15, off: 41 }, { bx: -13, off: 11 }
  ];
  const hwTop = halfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 2); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : 1;
      }
    }

    // 2. Tall clear glass with sparkling crushed ice crystals
    for (let y = topY; y <= botY + 6; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.4) {
          const dens = y > botArc - 4.4 ? 6.6 : (u < -0.25 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.86) { out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1); continue; }
        if (y < liqY) { out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.2 : 0.4) ? 2 : 1; continue; }
        // Faceted crushed ice mosaic crystals inside clear soda
        const cell = ((Math.floor(x / 9) * 13 + Math.floor(y / 9) * 29) % 7);
        let dens = 1.4;
        if (y < liqY + 30 || y > botArc - 32) {
          if (cell === 0 || cell === 2) dens = 0.0;
          else if (cell === 1 || cell === 4) dens = 2.6;
          else if (cell === 3) dens = 5.4;
        } else {
          dens = u > 0.45 ? 3.8 : 1.6;
          if (cell === 0 || cell === 5) dens = 0.0;
        }
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Submerged lime wheel & muddled mint leaves
    drawLimeWheel(cx + 9.5, 98, 15);
    drawMintLeaf(cx - 12.0, 78, -0.55, 13, 7);
    drawMintLeaf(cx + 4.4, 67, 0.72, 13, 6.5);

    // 4. Rising sparkling soda bubbles weaving around mint
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const u = ((t + b.off) % N) / N;
      const by = Math.round((botY - 17) - u * (botY - 17 - liqY));
      const bx = Math.round(cx + b.bx + Math.sin(u * Math.PI * 4 + b.off) * 3.0);
      px(bx - 1, by, 2); px(bx + 2, by, 2); px(bx, by - 2, 2); px(bx, by + 2, 2);
      px(bx, by, 1); px(bx + 1, by, 1); px(bx, by - 1, 1);
    }

    // 5. Lush swaying mint sprig & lime wheel perched on top rim
    const sway = Math.sin(p) * 0.14;
    drawLimeWheel(cx + 18.5, 42.0, 15);
    drawMintLeaf(cx - 16.2, 29.0, -0.75 + sway, 15, 8);
    drawMintLeaf(cx - 3.2, 26.0, 0.25 + sway, 15, 8);
    drawMintLeaf(cx - 8.6, 38.0, -0.1 + sway * 0.5, 11, 6.5);

    // 6. Front rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 7. Crisp vertical glass highlight
    for (let y = topY + 13; y <= botY - 17; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.65);
      out[y * S + lx - 1] = 2;
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mojito_cocktail_mono;
},
function(){
const tropical_cocktail_mono = (() => {
  // トロピカルカクテル　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, topY = 50, bowlBot = 119, liqY = 59, ry = 11.6;
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function bowlHalfW(y) {
    const v = (y - topY) / (bowlBot - topY);
    return Math.max(9.8, 30.0 + Math.sin(v * Math.PI) * 11.2 - Math.pow(v, 2.5) * 20.6);
  }

  function drawPineapple(px0, py0) {
    for (let dy = -21; dy <= 10; dy++) {
      for (let dx = -5; dx <= 24; dx++) {
        if (dx < -2 || dx + dy * 0.8 > 20.5 || dx - dy * 0.9 < -1.0) continue;
        const x = Math.round(px0 + dx), y = Math.round(py0 + dy);
        if (dx < 0 || dx + dy * 0.8 > 18.2 || dx - dy * 0.9 < 1.2) { px(x, y, 2); continue; }
        let dens = 2.6;
        if (dx + dy * 0.8 > 14.2) dens = 9.4; // textured rind edge
        else if (dx < 8 && dy < 0) dens = 0.0;
        px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
  }

  function drawUmbrella(p) {
    const twirl = Math.sin(p);
    const ux = 54, uy = 30;
    // Wooden toothpick shaft
    for (let s = 0; s <= 40; s++) {
      const sx = Math.round(ux + s * 0.28), sy = Math.round(uy + 2 + s * 0.90);
      px(sx - 1, sy, 2); px(sx, sy, 1); px(sx + 1, sy, 2);
    }
    // Conical striped paper umbrella canopy twirling gently
    for (let dy = -16; dy <= 3; dy++) {
      const w = (dy + 16) * 1.15;
      for (let dx = -Math.ceil(w + 2); dx <= Math.ceil(w + 2); dx++) {
        const px2 = Math.round(ux - 2 + dx * 0.94 + dy * 0.34);
        const py2 = Math.round(uy + dy * 0.94 - dx * 0.34);
        if (dy < -14 || dy > 1 || Math.abs(dx) > w) { px(px2, py2, 2); continue; }
        const seg = Math.floor(((dx + w) / Math.max(1, w * 2)) * 3 + (twirl * 0.6 + 3)) % 3;
        const dens = seg === 0 ? 0.6 : (seg === 1 ? 6.4 : 12.2);
        px(px2, py2, bayer[py2 & 3][px2 & 3] < dens ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Stemmed glass pedestal foot
    for (let y = bowlBot; y <= 134; y++) {
      const hw = 7.0;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        if (hw - Math.abs(x - cx) < 2.4) out[row + x] = 2;
        else out[row + x] = bayer[y & 3][x & 3] < (x < cx ? 0.0 : (x > cx + 2 ? 6.6 : 2.6)) ? 2 : 1;
      }
    }
    for (let y = 134; y <= 143; y++) {
      const v = (y - 134) / 9;
      const hw = 10.8 + v * 20.6;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.6 || y >= 141) out[row + x] = 2;
        else out[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : (u > 0.45 ? 6.6 : 2.4)) ? 2 : 1;
      }
    }

    // 2. Umbrella behind front glass lip
    drawUmbrella(p);

    // 3. Rounded tropical glass with THREE vivid sunset gradient layers!
    for (let y = topY; y <= bowlBot; y++) {
      const hw = bowlHalfW(y);
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.8 || y > bowlBot - 2.6) { out[row + x] = 2; continue; }
        if (Math.abs(u) > 0.87) { out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1); continue; }
        const wave = Math.sin(u * 4.2 + p) * 2.4;
        if (y < liqY + wave) { out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.6) ? 2 : 1; continue; }
        // Red (dark engraved) -> Orange (rich mid) -> Sunny Yellow (airy light)
        const yy = y + wave * 0.7;
        let dens = 2.0;
        if (yy > 98.5) dens = u > 0.38 ? 13.0 : 10.6;
        else if (yy > 79.0) dens = u > 0.42 ? 7.8 : 5.6;
        else dens = u < -0.25 ? 0.4 : 2.4;
        // Soft transition seam dither
        if (Math.abs(yy - 98.5) < 4.0) dens = 8.0 + (yy - 94.5) * 0.7;
        else if (Math.abs(yy - 79.0) < 4.0) dens = 3.2 + (yy - 75.0) * 0.65;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Liquid top ellipse
    const hwTop = 30.0;
    for (let y = Math.floor(liqY - 8.5); y <= Math.ceil(liqY + 8.5); y++) {
      const ny = (y - liqY) / 8.0;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop + 4); x <= Math.ceil(cx + hwTop - 4); x++) {
        const nx = (x - cx) / (hwTop - 4);
        if (nx * nx + ny * ny <= 1.0) out[row + x] = bayer[y & 3][x & 3] < (nx < 0.2 ? 0.0 : 2.2) ? 2 : 1;
      }
    }

    // 5. Golden pineapple wedge perched on right rim
    drawPineapple(cx + 22.8, 48);

    // 6. Front rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 7. Re-draw top umbrella cleanly in front
    drawUmbrella(p);

    // 8. Curved white specular streak
    for (let y = topY + 13; y <= bowlBot - 17; y++) {
      const hw = bowlHalfW(y);
      const lx = Math.round(cx - hw * 0.66);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tropical_cocktail_mono;
},
function(){
const martini_cocktail_mono = (() => {
  // マティーニ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 80, topY = 37, coneBot = 89, topHW = 54.0, ry = 12.0, liqBase = 50;
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 4.8;
    out.fill(0);

    // 1. Tall crisp slender stem & wide circular foot
    for (let y = coneBot - 2; y <= 136; y++) {
      const row = y * S;
      for (let x = cx - 6; x <= cx + 6; x++) {
        const dx = x - cx;
        if (Math.abs(dx) >= 4) out[row + x] = 2;
        else out[row + x] = dx < 0 ? 1 : (bayer[y & 3][x & 3] < (dx > 1 ? 6.8 : 2.2) ? 2 : 1);
      }
    }
    for (let y = 134; y <= 145; y++) {
      const v = (y - 134) / 11;
      const hw = 8.6 + Math.pow(v, 0.72) * 27.2;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.6 || y >= 143) out[row + x] = 2;
        else out[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : (u > 0.45 ? 6.8 : 2.4)) ? 2 : 1;
      }
    }

    // 2. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 2); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - topHW); x <= Math.ceil(cx + topHW); x++) {
        const nx = (x - cx) / topHW;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.88 ? 2 : 1;
      }
    }

    // 3. Inverted-triangle glass bowl filled with crystal-clear spirit
    for (let y = topY; y <= coneBot; y++) {
      const v = (y - topY) / (coneBot - topY);
      const hw = topHW * (1 - v) + 4.8 * v;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 3.0) { out[row + x] = 2; continue; }
        const ly = liqBase + u * tilt;
        if (y < ly) { out[row + x] = bayer[y & 3][x & 3] < (u > 0.55 ? 3.5 : 0.4) ? 2 : 1; continue; }
        let dens = 1.6;
        if (u > 0.42 || y > coneBot - 11) dens = 4.4;
        else if (u < -0.35) dens = 0.0;
        if (u > 0.72) dens = 7.4;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Gently tilting crystal surface ellipse
    const hwL = topHW * (1 - (liqBase - topY) / (coneBot - topY)) + 2.0;
    for (let y = Math.floor(liqBase - 14.0); y <= Math.ceil(liqBase + 14.0); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - (liqBase + nx * tilt)) / 8.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        out[row + x] = d > 0.84 ? 2 : (bayer[y & 3][x & 3] < (nx < -0.2 ? 0.0 : 1.0) ? 2 : 1);
      }
    }

    // 5. Cocktail pick piercing plump dark green olive with pimento eye!
    const ox = cx + 4.4, oy = liqBase + 3.2 + Math.sin(p) * 1.3;
    for (let s = 0; s <= 52; s++) {
      const sx = Math.round(cx + 30.2 - s * 0.72);
      const sy = Math.round(22 + s * 0.76);
      px(sx - 1, sy, 2); px(sx, sy, 1); px(sx + 1, sy, 2);
    }
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = (dx / 10.6) * (dx / 10.6) + (dy / 9.2) * (dy / 9.2);
        if (d > 1.38) continue;
        const x = Math.round(ox + dx), y = Math.round(oy + dy);
        if (d > 0.92) { px(x, y, 2); continue; }
        let dens = 8.4;
        if (dx > 3.5 || dy > 3.5) dens = 12.2;
        else if (dx < -2.2 && dy < 0.0) dens = 5.0;
        const pd = ((dx + 3.2) / 3.9) * ((dx + 3.2) / 3.9) + ((dy - 1.1) / 3.9) * ((dy - 1.1) / 3.9);
        if (pd < 1.0) dens = pd < 0.36 ? 0.0 : (pd > 0.76 ? 14.0 : 3.4); // pimento eye
        px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
    // Redraw upper cocktail pick & decorative bead emerging out of olive
    for (let s = 0; s <= 24; s++) {
      const sx = Math.round(cx + 30.2 - s * 0.72);
      const sy = Math.round(22 + s * 0.76);
      px(sx - 1, sy, 2); px(sx, sy, 1); px(sx + 1, sy, 2);
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 10) px(Math.round(cx + 30.2 + dx), Math.round(22 + dy), d > 4 ? 2 : 1);
      }
    }

    // 6. Front rim lip + twinkling sparkle star on left rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - topHW); x <= Math.ceil(cx + topHW); x++) {
        const nx = (x - cx) / topHW;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && (ny >= -0.05 || d >= 0.90)) {
          out[row + x] = (d > 0.93 || d < 0.81) ? 2 : 1;
        }
      }
    }
    if ((t % 24) < 11) {
      const sx = cx - 47, sy = topY + 2;
      for (let k = -6; k <= 6; k++) { px(sx + k, sy, 2); px(sx, sy + k, 2); }
      for (let k = -4; k <= 4; k++) { px(sx + k, sy, 1); px(sx, sy + k, 1); }
      px(sx, sy, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return martini_cocktail_mono;
},
function(){
const whiskey_rocks_mono = (() => {
  // ウイスキーロック　12fps・48コマ
  const S = 152;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 76, hw = 48.5, topY = 38, botY = 134, liqY = 67, ry = 15.0;
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 3); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : 1;
      }
    }

    // 2. Heavy thick-bottomed rocks glass & rich amber whiskey
    for (let y = topY; y <= botY + 7; y++) {
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 6.2 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.9 || y > botArc - 2.9) { out[row + x] = 2; continue; }
        // Very thick classic crystal bottom slab with shimmering caustic reflection!
        if (y > botArc - 18.2) {
          let dens = 2.6;
          if (y > botArc - 5.4) dens = 7.6;
          else if (u < -0.25 && u > -0.78 && y < botArc - 8.4) dens = 0.0;
          const glow = Math.sin(u * 4.5 + p);
          if (y < botArc - 9.4 && y > botArc - 17.6 && glow > 0.25 && Math.abs(u) < 0.72) dens = 0.0;
          else if (y < botArc - 11.4 && Math.abs(u) < 0.6) dens = 4.6;
          if (Math.abs(y - (botArc - 18.2)) < 1.3) dens = 13.0;
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.89) { out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1); continue; }
        if (y < liqY) { out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.8) ? 2 : 1; continue; }
        let dens = 9.0;
        if (u > 0.48 || y > botArc - 23.0) dens = 12.2;
        else if (u < -0.32) dens = 6.2;
        if (u > -0.64 && u < -0.30 && y > liqY + 11 && y < botArc - 27) dens = 3.2;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Large smooth hand-carved crystal ice sphere rotating & bobbing
    const icy = 75.0 + Math.sin(p) * 2.8;
    const ir = 25.4;
    const rot = Math.sin(p) * 0.45;
    for (let dy = -27; dy <= 27; dy++) {
      for (let dx = -27; dx <= 27; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > ir) continue;
        const nx = dx / ir, ny = dy / ir;
        const x = Math.round(cx + dx), y = Math.round(icy + dy);
        if (d > ir - 2.3) { px(x, y, 2); continue; }
        let dens = 2.0;
        if (dy > 2.6) {
          // Submerged hemisphere catching warm amber tone
          dens = (nx > 0.35 || ny > 0.6) ? 7.4 : 4.2;
          if (ny > 0.78) dens = 10.6;
        } else {
          if (nx > 0.42 || ny > 0.35) dens = 4.6;
          else if (nx < -0.20 && ny < 0.1) dens = 0.0;
        }
        // Rotating crystal facet glint line
        const facet = Math.cos((nx - rot * 0.6) * 5.0 + ny * 3.0);
        if (facet > 0.87 && d < ir - 4.4) dens = 0.0;
        px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }

    // 4. Liquid top meniscus ellipse hugging around the sphere
    const lrx = hw - 4.4;
    for (let y = Math.floor(liqY - 10.6); y <= Math.ceil(liqY + 10.6); y++) {
      const ny = (y - liqY) / 9.8;
      const row = y * S;
      for (let x = Math.floor(cx - lrx); x <= Math.ceil(cx + lrx); x++) {
        const nx = (x - cx) / lrx;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78) out[row + x] = ny > 0 ? 1 : 2;
      }
    }

    // 5. Front rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.80 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 6. Crisp vertical white glass specular bar
    for (let y = topY + 14; y <= botY - 22; y++) {
      const lx = Math.round(cx - hw * 0.72);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 8 !== 0 && y < botY - 36) out[y * S + lx + 2] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whiskey_rocks_mono;
},
function(){
const plum_wine_glass_mono = (() => {
  // 梅酒ロック　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, topY = 37, botY = 136, liqY = 62, ry = 16.5;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    if (v < 0.55) return 42.6 + Math.sin((v / 0.55) * Math.PI * 0.5) * 9.8;
    const u = (v - 0.55) / 0.45;
    return 52.4 * Math.sqrt(Math.max(0, 1 - u * u * 0.88));
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawIce(icx, icy, sz, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = sz * 0.5;
    const lim = Math.ceil(sz * 0.78);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const rx = dx * c + dy * s;
        const ry2 = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry2) > hs) continue;
        if (Math.abs(rx) > hs - 2.1 && Math.abs(ry2) > hs - 2.1) continue;
        const x = Math.round(icx + dx), y = Math.round(icy + dy);
        if (Math.abs(rx) > hs - 2.0 || Math.abs(ry2) > hs - 2.0) px(x, y, 2);
        else {
          const lit = rx < 1.5 && ry2 < 2.0;
          px(x, y, bayer[y & 3][x & 3] < (lit ? 0.0 : (rx > hs - 3.8 || ry2 > hs - 3.8 ? 5.2 : 2.2)) ? 2 : 1);
        }
      }
    }
  }

  const hwTop = halfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 3); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : 1;
      }
    }

    // 2. Round-bottomed clear glass filled with golden umeshu
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y);
      if (hw < 4) continue;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.8 || y > botY - 2.8) { out[row + x] = 2; continue; }
        if (y > botY - 9.4) { out[row + x] = bayer[y & 3][x & 3] < (y > botY - 4.4 ? 6.6 : (u < -0.25 ? 0.0 : 2.8)) ? 2 : 1; continue; }
        if (Math.abs(u) > 0.89) { out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1); continue; }
        if (y < liqY) { out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.6 : 0.8) ? 2 : 1; continue; }
        let dens = 4.8;
        if (u > 0.48 || y > botY - 19) dens = 8.0;
        else if (u < -0.32) dens = 2.6;
        if (u > -0.62 && u < -0.28 && y > liqY + 15 && y < botY - 24) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Plump dark-green whole ume plum resting at bottom swaying gently
    const ux = cx + 3.2 + Math.sin(p) * 2.2;
    const uy = 110.5 + Math.cos(p * 2) * 1.3;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const d = (dx / 15.2) * (dx / 15.2) + (dy / 13.0) * (dy / 13.0);
        if (d > 1.24) continue;
        const x = Math.round(ux + dx), y = Math.round(uy + dy);
        if (d > 0.86) { px(x, y, 2); continue; }
        let dens = 10.6;
        if (dx > 4.8 || dy > 4.4) dens = 13.8;
        else if (dx < -4.0 && dy < -1.6) dens = 6.2;
        if (Math.abs(dx - 4.4) < 1.3 && dy < -2 && dy > -10) dens = 15.0; // ume cleft dimple
        px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }

    // 4. Golden surface ellipse with expanding light ring (behind ice cube!)
    const hwL = halfW(liqY) - 4.8;
    const ringR = (t / N) * 0.9;
    for (let y = Math.floor(liqY - 13.4); y <= Math.ceil(liqY + 13.4); y++) {
      const ny = (y - liqY) / 12.0;
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const r = Math.sqrt(d);
        if (r > 0.80) out[row + x] = ny < 0 ? 2 : 1;
        else if (Math.abs(r - ringR * 0.85) < 0.085 && r < 0.72) out[row + x] = 1;
      }
    }

    // 5. Bobbing crystal ice cube cleanly on top-left
    drawIce(cx - 12.5, 65 + Math.sin(p) * 3.0, 20, 0.24 + Math.sin(p) * 0.08);

    // 6. Front rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.75 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 7. Curved white specular streak
    for (let y = topY + 14; y <= botY - 18; y++) {
      const hw = halfW(y);
      if (hw < 11) continue;
      const lx = Math.round(cx - hw * 0.70);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plum_wine_glass_mono;
},
function(){
const energy_drink_can_mono = (() => {
  // エナジードリンク　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  const bubbles = [
    { bx: -8.5, off: 0, r: 4.0 },
    { bx: -2.0, off: 12, r: 3.1 },
    { bx: -12.5, off: 24, r: 3.7 },
    { bx: 0.0, off: 36, r: 2.8 },
    { bx: -6.5, off: 18, r: 2.6 },
    { bx: 4.5, off: 6, r: 2.6 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Energetic subtle vibration jitter
    const jx = (t % 8 === 1 || t % 12 === 5) ? 2 : ((t % 8 === 3) ? -2 : 0);
    const jy = (t % 10 === 2) ? -2 : 0;
    const cx = 78 + jx;
    const topY = 39 + jy;
    const botY = 138 + jy;
    const hw = 31.4;
    out.fill(0);

    // 1. Sleek black aluminum can body with silver collar, lip & lightning-bolt motif (no text!)
    for (let y = topY; y <= botY; y++) {
      let chw = hw;
      if (y < topY + 11) chw = hw - (topY + 11 - y) * 0.55;
      else if (y > botY - 6) chw = hw - (y - (botY - 6)) * 0.7;
      const row = y * S;
      for (let x = Math.floor(cx - chw); x <= Math.ceil(cx + chw); x++) {
        const u = (x - cx) / chw;
        if (chw - Math.abs(x - cx) < 2.8 || y >= botY - 2) { out[row + x] = 2; continue; }
        // Bottom silver rim lip
        if (y >= botY - 6) {
          out[row + x] = (y === botY - 6) ? 2 : (bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : (u > 0.45 ? 6.6 : 2.6)) ? 2 : 1);
          continue;
        }
        // Top silver shoulder collar
        if (y <= topY + 10) {
          out[row + x] = (y === topY + 10) ? 2 : (bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : (u > 0.45 ? 6.6 : 2.4)) ? 2 : 1);
          continue;
        }
        // Matte metallic black aluminum body (rich engraved 11.5..14.6 + bold white reflection bar!)
        let dens = 13.4;
        if (u > 0.42) dens = 14.8;
        else if (u < -0.35) dens = 10.6;
        if (u > -0.68 && u < -0.46) dens = 0.0; // crisp chrome vertical highlight!

        // Bold neon yellow-green lightning-bolt band motif rendered crisp white with dark ink edge!
        if (y >= topY + 25 && y <= topY + 29 || y >= botY - 24 && y <= botY - 20) {
          dens = u > 0.45 ? 3.8 : 0.0;
        } else if (y >= topY + 32 && y <= botY - 28) {
          const vy = (y - (topY + 32)) / ((botY - 28) - (topY + 32));
          let isBolt = false;
          if (vy < 0.48) {
            const leftE = 0.08 - vy * 0.90;
            const rightE = 0.42 - vy * 0.65;
            if (u >= leftE && u <= rightE) isBolt = true;
          } else if (vy <= 0.56) {
            if (u >= -0.35 && u <= 0.45) isBolt = true;
          } else {
            const sv = (vy - 0.56) / 0.44;
            const leftE = -0.10 - sv * 0.24;
            const rightE = 0.34 * (1 - sv * 0.88) - 0.20 * sv;
            if (u >= leftE && u <= rightE) isBolt = true;
          }
          if (isBolt) dens = u > 0.24 ? 2.6 : 0.0;
        }
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 2. Top flat silver aluminum lid with open pull-tab slit & raised ring
    const lr = hw - 5.6;
    for (let y = topY - 7; y <= topY + 7; y++) {
      const ny = (y - topY) / 7.0;
      const row = y * S;
      for (let x = Math.floor(cx - lr); x <= Math.ceil(cx + lr); x++) {
        const nx = (x - cx) / lr;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.78) out[row + x] = ny > 0 ? 1 : 2;
        else out[row + x] = bayer[y & 3][x & 3] < (ny < 0 ? 4.4 : 1.4) ? 2 : 1;
      }
    }
    // Dark open drinking mouth slit
    for (let dy = 0; dy <= 3; dy++) {
      for (let dx = -11; dx <= -2; dx++) px(cx + dx, topY + dy, 2);
    }
    // Raised metallic pull-tab ring
    for (let dy = -2; dy <= 3; dy++) {
      for (let dx = 4; dx <= 10; dx++) {
        if (dx === 4 || dx === 10 || dy === -2 || dy === 3) px(cx + dx, topY + dy, 2);
        else px(cx + dx, topY + dy, 1);
      }
    }

    // 3. Bursting fizzy bubbles rising from open pull-tab mouth
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const u = ((t + b.off) % N) / N;
      const by = Math.round((topY - 5) - u * 23);
      if (by < 9) continue;
      const bx = Math.round(cx + b.bx + Math.sin(u * Math.PI * 3 + b.off) * 4.6);
      if (u < 0.85) {
        const r = Math.round(b.r);
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r + 0.3) px(bx + dx, by + dy, d > r - 1.3 ? 2 : 1);
          }
        }
      } else {
        px(bx - 3, by, 2); px(bx + 3, by, 2); px(bx, by - 3, 2);
        px(bx - 2, by, 1); px(bx + 2, by, 1); px(bx, by - 2, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return energy_drink_can_mono;
}
]);
