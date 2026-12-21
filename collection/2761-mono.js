window.pixelBatch("2761-mono",[
function(){
const mitarashi_dango_mono = (() => {
  // みたらし団子　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const sc = 2.08;
  const ox = (x) => 80 + (x - 36) * sc;
  const oy = (y) => 80 + (y - 36) * sc;

  const x0 = ox(9), y0 = oy(62);
  const x1 = ox(59), y1 = oy(13);
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;

  // Precompute diagonal bamboo skewer
  const stickBuf = new Uint8Array(S * S);
  for (let s = 0; s <= Math.ceil(len + 20); s++) {
    const px = x0 + ux * s;
    const py = y0 + uy * s;
    if (px < 12 || px > S - 12 || py < 12 || py > S - 12) continue;
    for (let w = -4.8; w <= 4.8; w += 0.6) {
      const xi = Math.round(px + nx * w);
      const yi = Math.round(py + ny * w);
      if (xi < 0 || xi >= S || yi < 0 || yi >= S) continue;
      if (Math.abs(w) > 3.1 || s < 2 || s > len + 18) stickBuf[yi * S + xi] = 2;
      else stickBuf[yi * S + xi] = bayer[yi & 3][xi & 3] < (w > 0.8 ? 5.2 : w < -1.0 ? 0.6 : 2.6) ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sheenPos = (t / N) * 1.4 - 0.2;
    const bounce = Math.sin(phase) * 1.4;

    for (let i = 0; i < stickBuf.length; i++) {
      const v = stickBuf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const positions = [23 * sc, 35 * sc, 47 * sc, 59 * sc];
    const r = 8.4 * sc;
    for (let i = 0; i < positions.length; i++) {
      const dist = positions[i];
      const wobble = Math.sin(phase * 2 + i * 0.7) * 0.9 + bounce * (0.4 + i * 0.12);
      const dcx = x0 + ux * dist + nx * wobble * 0.35;
      const dcy = y0 + uy * dist + ny * wobble * 0.35;
      const ri = Math.ceil(r + 3);

      for (let oy2 = -ri; oy2 <= ri; oy2++) {
        for (let ox2 = -ri; ox2 <= ri; ox2++) {
          const lx = ox2 / r;
          const ly = oy2 / (r * 0.94);
          const d = lx * lx + ly * ly;
          if (d > 1.0) continue;
          const xi = Math.round(dcx + ox2), yi = Math.round(dcy + oy2);
          if (xi < 0 || xi >= S || yi < 0 || yi >= S) continue;
          const idx = yi * S + xi;
          if (d > 0.86) { data[idx] = BLACK; continue; }

          // Base white mochi ball
          let dens = (lx > 0.35 || ly > 0.35) ? 3.2 : (lx < -0.22 && ly < -0.2 ? 0.0 : 0.8);
          // Warm toasted grill char marks peeking on lower white side
          const charD = Math.hypot((lx - 0.18) * 1.1, (ly - 0.22) * 1.3);
          const charD2 = Math.hypot((lx + 0.38) * 1.2, (ly - 0.28) * 1.1);
          if ((charD < 0.30 && i % 2 === 0) || charD2 < 0.24) dens = 8.5;

          // Thick glossy dark amber-soy mitarashi sauce draped across upper/front face
          const edgeWave = 0.34 + 0.16 * Math.sin(lx * 4.5 + i * 1.3);
          if (ly < edgeWave) {
            if (ly > edgeWave - 0.10) dens = 15.0; // crisp dark rim bead
            else {
              dens = (lx > 0.42 || ly > edgeWave - 0.22) ? 12.2 : (ly < -0.18 && lx < 0.25 ? 8.2 : 10.2);
            }
            // Flowing pure-white liquid gloss highlight down the skewer
            const uAlong = 1.0 - (i / 3.0);
            const glossDelta = Math.abs((uAlong - sheenPos) + (lx + ly) * 0.12);
            if (ly < edgeWave - 0.10) {
              if ((glossDelta < 0.15 && lx < 0.12 && ly < -0.02) || Math.hypot(lx + 0.35, ly + 0.35) < 0.23) {
                dens = 0.0;
              }
            }
          }
          data[idx] = bayer[yi & 3][xi & 3] < clamp(dens, 0.0, 15.0) ? BLACK : WHITE;
        }
      }

      // Glossy dripping tare bead dangling from middle dumplings
      if (i === 1 || i === 2) {
        const dropLen = Math.round((2 + (0.5 + 0.5 * Math.sin(phase + i * 1.8)) * 2.2) * sc);
        for (let k = 0; k <= dropLen; k++) {
          const w = k >= dropLen - 3 ? 3.2 : 2.2;
          for (let dx2 = -4; dx2 <= 4; dx2++) {
            if (Math.abs(dx2) > w) continue;
            const xi = Math.round(dcx + dx2), yi = Math.round(dcy + r - 3 + k);
            data[yi * S + xi] = (Math.abs(dx2) > w - 1.2 || k >= dropLen - 1) ? BLACK : (dx2 === -1 ? WHITE : (bayer[yi & 3][xi & 3] < 10 ? BLACK : WHITE));
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mitarashi_dango_mono;
},
function(){
const strawberry_daifuku_mono = (() => {
  // いちご大福　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.42;
  const oy = (y) => 80 + (y - 34) * sc;

  const seeds = [
    [-4, -6], [1, -8], [5, -4],
    [-7, -1], [-1, -2], [4, -1], [8, 2],
    [-5, 4], [1, 3], [6, 5], [-2, 8], [3, 8]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.3);
    const rx = (25.0 + sq * 2.0) * sc;
    const ry = (20.5 - sq * 2.0) * sc;
    const botY = oy(56);
    const cy = botY - ry;

    data.fill(0);

    // 1. Plump snowy-white mochi pillow body
    for (let y = Math.round(cy - ry - 4); y <= Math.ceil(botY + 2); y++) {
      for (let x = Math.round(cx - rx - 4); x <= Math.ceil(cx + rx + 4); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const r = Math.pow(Math.abs(nx), 2.15) + Math.pow(Math.abs(ny), 2.1);
        if (r > 1.0) continue;
        if (y > botY - 1 && Math.abs(nx) < 0.72) continue;
        const idx = y * S + x;
        if (r > 0.905 || y > botY - 3.5) { data[idx] = BLACK; continue; }
        let dens = 0.0;
        if (ny > 0.56 || (ny > 0.25 && nx > 0.55)) dens = 4.6;
        else if (ny > 0.28 || nx > 0.44) dens = 2.2;
        else if (nx > 0.14 || ny > 0.08) dens = 0.8;
        data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // 2. Wide dramatic opening slit showing rich dark adzuki bean paste pocket
    const slitTop = oy(18.0 + sq * 0.6);
    const slitBot = oy(45.0 - sq * 0.4);
    const slitMid = (slitTop + slitBot) * 0.5;
    const slitRx = (19.5 + sq * 1.1) * sc;
    const slitRy = (slitBot - slitTop) * 0.5;
    for (let y = Math.round(slitTop - 2); y <= Math.round(slitBot + 2); y++) {
      for (let x = Math.round(cx - slitRx - 2); x <= Math.round(cx + slitRx + 2); x++) {
        const nx = (x - cx) / slitRx;
        const ny = (y - slitMid) / slitRy;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const idx = y * S + x;
        if (d > 0.88) { data[idx] = BLACK; continue; }
        const bump = Math.sin(x * 0.35 + y * 0.30);
        let dens = (d > 0.72 || ny > 0.45) ? 13.6 : bump > 0.45 ? 9.8 : 11.8;
        data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // 3. Plump strawberry peeking proudly out through dark anko
    const bx = cx;
    const by = oy(27.5 - sq * 0.6);
    const srx = 13.0 * sc;
    const sry = 14.0 * sc;
    // Small fresh calyx leaf crown at top
    for (let dx = -11; dx <= 11; dx++) {
      const ly = Math.round(by - sry + Math.abs(dx) * 0.36 + 2);
      for (let k = -2; k <= 2; k++) {
        const xi = Math.round(bx + dx), yi = ly + k;
        data[yi * S + xi] = (Math.abs(k) === 2 || Math.abs(dx) >= 10) ? BLACK : (bayer[yi & 3][xi & 3] < (dx > 0 ? 7.5 : 4.2) ? BLACK : WHITE);
      }
    }
    const frontLimitBase = slitBot - 5.2 * sc;
    for (let y = Math.round(by - sry); y <= Math.round(by + sry); y++) {
      for (let x = Math.round(bx - srx - 2); x <= Math.round(bx + srx + 2); x++) {
        const ny = (y - by) / sry;
        const taper = ny < 0 ? (0.58 + 0.48 * (1 + ny)) : (1.0 - 0.14 * ny * ny);
        const nx = (x - bx) / (srx * Math.max(0.24, taper));
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const frontLimit = frontLimitBase - 3.6 * sc * nx * nx;
        if (y > frontLimit) continue;
        const idx = y * S + x;
        if (d > 0.89 || y > frontLimit - 2.2) { data[idx] = BLACK; continue; }
        let dens = 6.2 + Math.max(0, nx) * 4.0 + Math.max(0, ny) * 3.2;
        if (nx < -0.15 && ny < -0.08) dens = 4.2;
        // Crisp glossy strawberry highlight arc
        if (Math.hypot((nx + 0.34) * 1.15, (ny + 0.22) * 1.15) < 0.25) dens = 0.0;
        data[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.0) ? BLACK : WHITE;
      }
    }

    // Crisp strawberry seeds (white dot with ink ring) twinkling in rotation
    const glintIdx = Math.floor((t / N) * seeds.length) % seeds.length;
    for (let i = 0; i < seeds.length; i++) {
      const sx = Math.round(bx + seeds[i][0] * sc);
      const sy = Math.round(by + seeds[i][1] * sc);
      if (sy > slitBot - 6 * sc) continue;
      const bright = (i === glintIdx || i === (glintIdx + 5) % seeds.length);
      const r2 = bright ? 2 : 1;
      for (let dy = -r2 - 1; dy <= r2 + 1; dy++) {
        for (let dx = -r2 - 1; dx <= r2 + 1; dx++) {
          const ad = Math.abs(dx) + Math.abs(dy);
          if (ad <= r2) data[(sy + dy) * S + (sx + dx)] = WHITE;
          else if (ad === r2 + 1) data[(sy + dy) * S + (sx + dx)] = BLACK;
        }
      }
    }

    // Soft overlapping white lower mochi lip hugging front opening
    for (let x = Math.round(cx - slitRx); x <= Math.round(cx + slitRx); x++) {
      const u = (x - cx) / slitRx;
      if (Math.abs(u) > 0.98) continue;
      const ly = Math.round(slitMid + Math.sqrt(Math.max(0, 1 - u * u)) * slitRy * 0.96);
      data[(ly - 1) * S + x] = BLACK;
      data[ly * S + x] = WHITE;
      data[(ly + 1) * S + x] = WHITE;
      data[(ly + 2) * S + x] = WHITE;
      data[(ly + 3) * S + x] = BLACK;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return strawberry_daifuku_mono;
},
function(){
const monaka_sweet_mono = (() => {
  // 最中　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function sakuraRadius(ang) {
    const petal = Math.cos(ang * 5.0 - Math.PI / 2);
    const notch = Math.pow(Math.max(0, petal), 10.0) * 0.13;
    return 0.80 + 0.24 * petal - notch;
  }

  const cx = 80;
  const sc = 2.40;
  const rx = 25.5 * sc;
  const ry = 16.5 * sc;
  const oy = (y) => 80 + (y - 34) * sc;

  // Precompute static bottom wafer shell, dark anko sandwich layer, and embossed top wafer lid
  const botBuf = new Uint8Array(S * S);
  const ankoBuf = new Uint8Array(S * S); // 0 empty, 1 outline, 2 glossable body, 3 deep shadow
  const topBuf = new Uint8Array(S * S);
  const cMid = 80;

  // Bottom wafer (centered at cMid)
  const botBaseY = Math.round(oy(42.5));
  const wallBot = Math.round(4 * sc);
  for (let y = Math.round(botBaseY - ry - 4); y <= Math.round(botBaseY + ry + 4); y++) {
    for (let x = Math.round(cx - rx - 4); x <= Math.round(cx + rx + 4); x++) {
      const nx = (x - cx) / rx, ny = (y - botBaseY) / ry;
      const d = Math.hypot(nx, ny), r = sakuraRadius(Math.atan2(ny, nx));
      if (d > r) continue;
      if (d > r - 0.048) {
        for (let k = 0; k <= wallBot; k++) if (y + k < S) botBuf[(y + k) * S + x] = 2;
      } else {
        for (let k = wallBot; k >= wallBot - 3; k--) if (y + k < S && botBuf[(y + k) * S + x] === 0) botBuf[(y + k) * S + x] = k >= wallBot - 1 ? 2 : (bayer[(y + k) & 3][x & 3] < 7.8 ? 2 : 1);
        botBuf[y * S + x] = bayer[y & 3][x & 3] < (ny > 0.3 ? 6.8 : 3.2) ? 2 : 1;
      }
    }
  }
  // Fill bottom wafer lower wall thickness cleanly without per-frame overdraw
  for (let y = S - 2; y >= 1; y--) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!botBuf[i]) continue;
      if (botBuf[i] === 2) continue;
      const ny = (y - botBaseY) / ry;
      if (ny > 0.5) botBuf[i] = bayer[y & 3][x & 3] < 6.4 ? 2 : 1;
    }
  }

  // Dark adzuki bean paste layer (centered at cMid) using vertical span bounds per x
  const ankoBaseY = cMid;
  const rxA = rx * 0.90, ryA = ry * 0.92;
  const thick = Math.round(7.5 * sc);
  for (let x = Math.round(cx - rxA - 2); x <= Math.round(cx + rxA + 2); x++) {
    let minY = S, maxY = -1;
    for (let y = Math.round(ankoBaseY - ryA - 2); y <= Math.round(ankoBaseY + ryA + 2); y++) {
      const nx = (x - cx) / rxA, ny = (y - ankoBaseY) / ryA;
      if (Math.hypot(nx, ny) <= sakuraRadius(Math.atan2(ny, nx))) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    if (maxY < minY) continue;
    for (let y = minY; y <= Math.min(S - 1, maxY + thick); y++) {
      const idx = y * S + x;
      if (y <= minY + 2 || y >= maxY + thick - 2 || y === maxY) {
        ankoBuf[idx] = 1;
      } else {
        const ny = (y - ankoBaseY) / ryA;
        const bump = Math.sin(x * 0.34 + y * 0.34);
        ankoBuf[idx] = (y > maxY + thick - 5 || ny > 0.7) ? 3 : (bump > 0.45 ? 2 : 4);
      }
    }
  }
  // Ink left/right silhouette of anko slab
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (ankoBuf[i] && (!ankoBuf[i - 1] || !ankoBuf[i + 1] || !ankoBuf[i - 2] || !ankoBuf[i + 2])) {
        ankoBuf[i] = 1;
      }
    }
  }

  // Embossed top sakura wafer lid (centered at topRefY)
  const topRefY = Math.round(oy(26.5));
  const lidWall = Math.round(3 * sc);
  for (let y = Math.round(topRefY - ry - 4); y <= Math.round(topRefY + ry + 4); y++) {
    for (let x = Math.round(cx - rx - 4); x <= Math.round(cx + rx + 4); x++) {
      const nx = (x - cx) / rx, ny = (y - topRefY) / ry;
      const ang = Math.atan2(ny, nx);
      const d = Math.hypot(nx, ny), r = sakuraRadius(ang);
      if (d > r) continue;
      if (ny > 0.1 || d > r - 0.12) {
        for (let k = lidWall; k >= 1; k--) {
          const py = y + k;
          if (py < S && topBuf[py * S + x] === 0) {
            topBuf[py * S + x] = (k === lidWall || d > r - 0.045) ? 2 : (bayer[py & 3][x & 3] < (nx < 0 ? 3.5 : 6.8) ? 2 : 1);
          }
        }
      }
      const idx = y * S + x;
      if (d > r - 0.048) { topBuf[idx] = 2; continue; }
      const petalLine = Math.abs(Math.sin((ang * 5.0 - Math.PI / 2) * 0.5));
      let dens = 2.0 + (ny > 0.3 ? 1.8 : 0) + (nx > 0.42 ? 2.2 : 0);
      if (d > r - 0.12) dens = (ny > 0.25 || nx > 0.4) ? 6.2 : 0.6;
      else if (d > 0.18 && d < 0.27) dens = ny < 0 ? 0.5 : 8.5;
      else if (d <= 0.18) dens = d < 0.09 ? 0.0 : 3.2;
      else if (petalLine < 0.085 && d < 0.76) dens = 9.5;
      else if (Math.abs(d - r * 0.65) < 0.05 && ny < 0.15 && nx < 0.3) dens = 0.0;
      topBuf[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.0) ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bounce = Math.sin(phase) * 2.2;
    const botShift = Math.round(bounce * 0.3);
    const topShift = Math.round(-bounce * 0.7);
    const glossX = cx + (-0.8 + (t / N) * 1.6) * rxA;

    data.fill(0);

    // Blit bottom wafer
    for (let y = 12; y < S - 10; y++) {
      const ty = y + botShift;
      if (ty < 0 || ty >= S) continue;
      const srcRow = y * S, dstRow = ty * S;
      for (let x = 14; x < S - 14; x++) {
        const v = botBuf[srcRow + x];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // Blit dark anko sandwich layer with moving gloss sheen
    for (let y = 20; y < S - 12; y++) {
      const srcRow = y * S;
      for (let x = 18; x < S - 18; x++) {
        const a = ankoBuf[srcRow + x];
        if (!a) continue;
        if (a === 1) { data[srcRow + x] = BLACK; continue; }
        const sd = Math.abs(x - glossX);
        let dens = a === 3 ? 13.8 : a === 2 ? 9.6 : 11.8;
        if (y > cMid + 8 && sd < 9) dens = 0.0;
        else if (y > cMid + 4 && sd < 15) dens = 4.2;
        data[srcRow + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Blit embossed top sakura wafer lid
    for (let y = 10; y < S - 20; y++) {
      const ty = y + topShift;
      if (ty < 0 || ty >= S) continue;
      const srcRow = y * S, dstRow = ty * S;
      for (let x = 14; x < S - 14; x++) {
        const v = topBuf[srcRow + x];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return monaka_sweet_mono;
},
function(){
const strawberry_shaved_ice_mono = (() => {
  // いちごかき氷　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.15;
  const oy = (y) => 80 + (y - 38) * sc;
  const rimY = oy(41);
  const rx = 25.0 * sc;
  const topPeak = Math.round(oy(9));

  const base = new Uint8Array(S * S);

  // 1. Short stemmed retro clear glass foot base
  const footTop = Math.round(oy(59)), footBot = Math.round(oy(67));
  for (let y = footTop; y <= footBot; y++) {
    const v = (y - footTop) / (footBot - footTop);
    const hw = (v < 0.35 ? 6.5 : 6.5 + (v - 0.35) * 18.0) * sc;
    for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1.0) continue;
      const botArc = footBot - 3 + 3.8 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 0.90 || y > botArc - 2.6 || y < footTop + 2) base[idx] = 2;
      else base[idx] = bayer[y & 3][x & 3] < (u < -0.28 ? 0.0 : u > 0.38 ? 6.5 : 2.2) ? 2 : 1;
    }
  }

  // 2. Fluted clear glass bowl showing dark syrup-soaked ice inside
  const bowlBot = Math.round(oy(60));
  for (let y = Math.round(rimY); y <= bowlBot; y++) {
    const v = (y - rimY) / (bowlBot - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
    const hw = Math.max(8.5 * sc, rx * (0.30 + 0.70 * curve));
    for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1.0) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 0.945 || y >= bowlBot - 2) { base[idx] = 2; continue; }
      const flute = Math.sin(Math.asin(clamp(u, -1, 1)) * 10.0);
      let dens = (v > 0.65 || u > 0.55) ? 10.8 : 7.8;
      if (Math.abs(u) > 0.84 || v > 0.84) dens = u < 0 ? 1.0 : 6.0;
      else if (flute > 0.52 && u < -0.1) dens = 0.0; // crisp glass specular flute
      else if (flute < -0.60) dens = 13.0;
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // 3. Tall fluffy snowy-white shaved ice peak + cascading strawberry syrup
  const iceBot = Math.round(oy(47));
  for (let y = topPeak; y <= iceBot; y++) {
    const h = (y - topPeak) / (iceBot - topPeak);
    const halfW = 24.5 * sc * Math.pow(Math.min(1, h * 1.08), 0.72);
    for (let x = Math.round(cx - halfW - 5); x <= Math.round(cx + halfW + 5); x++) {
      const u = (x - cx) / Math.max(2.0, halfW);
      const puff = 0.08 * Math.sin(y * 0.4 + x * 0.14) + 0.05 * Math.cos(y * 0.65);
      if (Math.abs(u) > 1.0 + puff) continue;
      const bowlRim = rimY + 3.2 * sc * Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
      if (y > bowlRim + 2) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 0.94 + puff * 0.9 || h < 0.035) { base[idx] = 2; continue; }

      const fluff = Math.sin(x * 0.30 + Math.cos(y * 0.26) * 1.5);
      let dens = (u > 0.45 || h > 0.78) ? (fluff < -0.2 ? 3.2 : 1.4) : (fluff < -0.58 ? 2.6 : 0.0);

      const syrupWave = 0.24 + 0.14 * Math.sin(u * 5.2 + 0.4) + 0.09 * Math.cos(u * 9.0);
      const inSyrup = (h > syrupWave && Math.abs(u) < 0.86 + 0.18 * (h - 0.3)) || Math.hypot((u - 0.34) * 1.4, (h - 0.28) * 1.8) < 0.22;
      if (inSyrup) {
        if (Math.abs(h - syrupWave) < 0.028 && Math.hypot((u - 0.34) * 1.4, (h - 0.28) * 1.8) >= 0.22) dens = 14.5;
        else dens = (u > 0.50 || h > 0.84) ? 11.4 : (fluff < -0.45 ? 11.0 : fluff > 0.50 && u < 0.25 ? 4.2 : 8.2);
      }
      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.5) ? 2 : 1;
    }
  }

  // 4. Static condensed milk crown cap on summit
  for (let y = topPeak + 2; y <= Math.round(topPeak + 14 * sc); y++) {
    const h = (y - (topPeak + 2)) / (13 * sc);
    const hw = (10.5 * Math.pow(Math.max(0, h), 0.55) + (h > 0.5 ? 1.5 : 0)) * sc;
    for (let x = Math.round(cx - hw - 2); x <= Math.round(cx + hw + 2); x++) {
      const u = (x - cx) / Math.max(2, hw);
      if (Math.abs(u) > 1.0) continue;
      const skirt = 0.65 + 0.28 * Math.sin(u * 4.8 + 0.6);
      if (h > skirt) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 0.88 || h > skirt - 0.09 || h < 0.08) base[idx] = 2;
      else base[idx] = bayer[y & 3][x & 3] < (u > 0.55 ? 2.4 : 0.0) ? 2 : 1;
    }
  }

  // Re-draw flared crisp white glass bowl rim collar
  for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
    const u = (x - cx) / (rx + 2);
    if (Math.abs(u) > 1.0) continue;
    const rArc = Math.round(rimY + 4.5 * sc * Math.sqrt(Math.max(0, 1 - u * u * 0.96)));
    base[(rArc - 4) * S + x] = 2;
    base[(rArc - 3) * S + x] = 1;
    base[(rArc - 2) * S + x] = 1;
    base[(rArc - 1) * S + x] = 1;
    base[rArc * S + x] = 2;
  }

  const sparkles = [
    [cx - 26, oy(22)], [cx + 20, oy(20)], [cx - 13, oy(14)], [cx + 26, oy(32)], [cx - 32, oy(34)]
  ];
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Animated condensed milk drip rolling down front-left red syrup slope
    const dripLen = Math.round((4 + (0.5 + 0.5 * Math.sin(phase - Math.PI / 2)) * 5.2) * sc);
    const dx0 = Math.round(cx - 4 * sc);
    const dy0 = Math.round(oy(20));
    for (let k = 0; k <= dripLen; k++) {
      const w = k >= dripLen - 4 ? 3.8 : 2.6;
      for (let ox2 = -4; ox2 <= 4; ox2++) {
        if (Math.abs(ox2) > w) continue;
        plot(dx0 + ox2, dy0 + k, (Math.abs(ox2) > w - 1.3 || k >= dripLen - 1) ? BLACK : WHITE);
      }
    }

    // Crisp twinkling ice crystal diamond sparkles
    for (let i = 0; i < sparkles.length; i++) {
      const v = Math.pow(0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4), 5);
      const r = Math.round(v * 6);
      if (r >= 2) {
        const [sx, sy] = sparkles[i];
        for (let j = -r - 1; j <= r + 1; j++) { plot(sx + j, sy, BLACK); plot(sx, sy + j, BLACK); }
        for (let j = -r; j <= r; j++) { plot(sx + j, sy, WHITE); plot(sx, sy + j, WHITE); }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return strawberry_shaved_ice_mono;
},
function(){
const kashiwamochi_mono = (() => {
  // 柏餅　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function oakLobe(u) { return 1.0 + 0.16 * Math.sin(u * 13.5); }

  const cx = 80;
  const sc = 2.28;
  const oy = (y) => 80 + (y - 34.5) * sc;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const open = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const mochiSq = Math.sin(phase * 2) * 1.9;

    data.fill(0);

    // 1. Back half of large deep-green scalloped oak leaf rising slightly upward
    for (let y = Math.round(oy(9)); y <= Math.round(oy(51)); y++) {
      for (let x = Math.round(cx - 31 * sc); x <= Math.round(cx + 31 * sc); x++) {
        const nx = (x - cx) / (25.0 * sc);
        const ny = (y - oy(31.0 - open * 2.5)) / (18.5 * sc);
        const ang = Math.atan2(ny, nx);
        const r = Math.hypot(nx, ny);
        const maxR = oakLobe(ang) * 0.92;
        if (r > maxR || ny > 0.45) continue;
        const idx = y * S + x;
        if (r > maxR - 0.055) { data[idx] = BLACK; continue; }
        let dens = (nx > 0.45) ? 12.2 : (ny < -0.15 && nx < 0.25 ? 8.2 : 10.2);
        // Engraved oak leaf veins on back side
        if (Math.abs(nx) < 0.032 || Math.abs(Math.sin(ny * 10.0 + Math.abs(nx) * 7.0)) < 0.11) {
          dens = ny < -0.2 ? 3.2 : 14.0;
        }
        data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // 2. Plump round snowy-white mochi peeking snugly inside
    const mcy = oy(34.5) + mochiSq * 0.5;
    const mrx = 20.5 * sc + mochiSq * 0.85;
    const mry = 14.5 * sc - mochiSq * 0.85;
    for (let y = Math.round(mcy - mry - 3); y <= Math.round(mcy + mry + 3); y++) {
      for (let x = Math.round(cx - mrx - 3); x <= Math.round(cx + mrx + 3); x++) {
        const nx = (x - cx) / mrx;
        const ny = (y - mcy) / mry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const idx = y * S + x;
        if (d > 0.90) { data[idx] = BLACK; continue; }
        let dens = 0.0;
        if (ny > 0.48) dens = 3.8;
        else if (ny > 0.18 || nx > 0.42) dens = 1.6;
        data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // 3. Front folded scalloped oak leaf flap cradling lower mochi
    const flapTopBase = oy(34.0 + open * 3.8);
    for (let y = Math.round(oy(26)); y <= Math.round(oy(60)); y++) {
      for (let x = Math.round(cx - 28 * sc); x <= Math.round(cx + 28 * sc); x++) {
        const nx = (x - cx) / (26.2 * sc);
        const topWave = flapTopBase - 3.0 * sc * nx * nx + 2.2 * sc * Math.sin(nx * 10.5);
        const botCurve = oy(56.5) - 6.0 * sc * nx * nx + 1.5 * sc * Math.cos(nx * 9.0);
        if (y < topWave || y > botCurve) continue;
        if (Math.abs(nx) > 0.98 + 0.04 * Math.sin(y * 0.25)) continue;
        const idx = y * S + x;
        if (y < topWave + 2.6 || y > botCurve - 2.8 || Math.abs(nx) > 0.935) {
          data[idx] = BLACK;
          continue;
        }
        let dens = (y > botCurve - 12 || nx > 0.6) ? 11.4 : (nx < -0.25 && y < topWave + 11 ? 6.2 : 8.6);
        // Prominent pale curved main rib vein + parallel side veins!
        const midVeinY = oy(47.0) - nx * 4.5 * sc + Math.sin(nx * 3.0) * sc;
        const dMid = Math.abs(y - midVeinY);
        const sideVein = Math.abs(Math.sin(nx * 6.5 - (y - midVeinY) / sc * 0.25));
        if (dMid < 2.2) dens = nx < 0.35 ? 0.5 : 2.8;
        else if (dMid < 4.2 && y > midVeinY) dens = 14.5;
        else if (sideVein < 0.13 && Math.abs(y - midVeinY) < 9.5 * sc) dens = y < midVeinY ? 2.5 : 13.8;
        data[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.8) ? BLACK : WHITE;
      }
    }

    // Woody oak leaf stem sticking out right edge
    for (let k = 0; k <= 10; k++) {
      const sx = Math.round(cx + 24.5 * sc + k);
      const sy = Math.round(oy(41.5) - k * 0.4);
      for (let dy = -3; dy <= 3; dy++) {
        data[(sy + dy) * S + sx] = (Math.abs(dy) >= 2 || k >= 9) ? BLACK : (dy < 0 ? WHITE : (bayer[(sy + dy) & 3][sx & 3] < 8 ? BLACK : WHITE));
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kashiwamochi_mono;
},
function(){
const sakuramochi_mono = (() => {
  // 桜餅　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.42;
  const oy = (y) => 80 + (y - 34.5) * sc;
  const botY = oy(53);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.3);
    const rx = (25.5 + sq * 1.4) * sc;
    const ry = (17.8 - sq * 1.2) * sc;
    const cy = botY - ry;
    const sheenU = -0.65 + (0.5 + 0.5 * Math.sin(phase)) * 1.3;
    const sway = Math.sin(phase) * 1.1;

    data.fill(0);

    // 1. Plump oval grainy domyoji mochi body (delicate rounded rice grain clusters)
    for (let y = Math.round(cy - ry - 5); y <= Math.round(botY + 3); y++) {
      for (let x = Math.round(cx - rx - 5); x <= Math.round(cx + rx + 5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const ang = Math.atan2(ny, nx);
        const bump = 0.032 * Math.sin(ang * 15.0) + 0.022 * Math.cos(ang * 9.0);
        const r = nx * nx + ny * ny;
        if (r > 1.0 + bump) continue;
        const idx = y * S + x;
        if (r > 0.905 + bump * 0.8) { data[idx] = BLACK; continue; }

        const gx = Math.sin(x / sc * 1.25 + Math.cos(y / sc * 0.9) * 1.1);
        const gy = Math.cos(y / sc * 1.35 - Math.sin(x / sc * 0.8) * 1.0);
        const grain = gx * gy;

        let dens = 1.6 + Math.max(0, ny) * 3.8 + Math.max(0, nx) * 2.2;
        if (grain < -0.45) dens += 4.2; // crisp rounded rice grain seam
        else if (grain > 0.30 && ny < 0.25) dens = 0.0;
        if (Math.abs(nx - sheenU) < 0.22 && ny < 0.12 && grain > 0.18) dens = 0.0;
        data[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 12.5) ? BLACK : WHITE;
      }
    }

    // 2. Deep olive-green pickled sakura leaf curled diagonally around center belt
    for (let y = Math.round(cy - ry - 6); y <= Math.round(botY + 6); y++) {
      for (let x = Math.round(cx - rx - 6); x <= Math.round(cx + rx + 6); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1.08) continue;
        const uBelt = nx * 0.92 + ny * 0.34;
        const vBelt = -nx * 0.34 + ny * 0.92;
        const edgeFlutter = vBelt < -0.15 ? sway * 0.04 : 0;
        const beltHalf = 0.46 + 0.06 * Math.sin(vBelt * 4.5);
        if (Math.abs(uBelt) > beltHalf + edgeFlutter || vBelt < -0.78) continue;
        const idx = y * S + x;
        if (Math.abs(Math.abs(uBelt) - (beltHalf + edgeFlutter)) < 0.045 || vBelt < -0.73) {
          data[idx] = BLACK;
          continue;
        }
        let dens = (ny > 0.48 || uBelt > beltHalf - 0.14) ? 12.0 : (ny > 0.15 ? 9.8 : 7.8);
        const sideVein = Math.abs(Math.sin(vBelt * 7.5 - Math.abs(uBelt) * 5.0));
        if (Math.abs(uBelt) < 0.038) dens = ny < 0.2 ? 0.5 : 2.8;
        else if (sideVein < 0.12 && Math.abs(uBelt) < beltHalf - 0.06) dens = ny < 0.15 ? 2.5 : 13.8;
        data[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.5) ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sakuramochi_mono;
},
function(){
const kintsuba_sweet_mono = (() => {
  // きんつば　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const sc = 2.48;
  const ox = (x) => 80 + (x - 34) * sc;
  const oy = (y) => 80 + (y - 33.5) * sc;
  const topN = [ox(34), oy(10)];
  const topE = [ox(58), oy(23)];
  const topS = [ox(34), oy(37)];
  const topW = [ox(10), oy(23)];
  const sideH = Math.round(20 * sc);

  function xyToTopUV(px, py) {
    const dx = px - topN[0];
    const dy = py - topN[1];
    return [(dx / (24 * sc) + dy / (13.5 * sc)) * 0.5, (dy / (13.5 * sc) - dx / (24 * sc)) * 0.5];
  }

  function beanField(u, v, seed) {
    const w1 = Math.sin((u * 13.0 + seed) * 1.1) * Math.cos((v * 11.5 - seed) * 1.2);
    const w2 = Math.cos(u * 16.5 - v * 12.0 + seed * 2.1);
    const w3 = Math.sin(u * 8.5 + v * 14.0 - seed);
    return Math.max(0, 0.52 + 0.34 * w1 + 0.24 * w2 + 0.16 * w3);
  }

  // Precompute face coordinate info: face (1=L,2=R,3=T), edge flag, base density
  const faceId = new Uint8Array(S * S);
  const waveCoord = new Float32Array(S * S);
  const baseDens = new Float32Array(S * S);
  const beanMask = new Uint8Array(S * S);

  // 1. Left-front wall (W -> S)
  for (let x = Math.round(topW[0]); x <= Math.round(topS[0]); x++) {
    const u = (x - topW[0]) / (topS[0] - topW[0]);
    const yTop = topW[1] + (topS[1] - topW[1]) * u;
    for (let d = 0; d <= sideH; d++) {
      const v = d / sideH;
      const y = Math.round(yTop + d);
      const idx = y * S + x;
      const edge = Math.min(u, 1 - u, v, 1 - v);
      if (edge < 0.045) { faceId[idx] = 9; continue; }
      const b = beanField(u, v, 1.8);
      faceId[idx] = 1;
      waveCoord[idx] = 1.0 + u * 0.7 + v * 0.3;
      beanMask[idx] = b > 0.52 ? 1 : 0;
      baseDens[idx] = edge < 0.10 ? 5.2 : b > 0.72 ? 12.8 : b > 0.52 ? 9.8 : b > 0.36 ? 5.6 : 1.0;
    }
  }

  // 2. Right-front wall (S -> E)
  for (let x = Math.round(topS[0]); x <= Math.round(topE[0]); x++) {
    const u = (x - topS[0]) / (topE[0] - topS[0]);
    const yTop = topS[1] + (topE[1] - topS[1]) * u;
    for (let d = 0; d <= sideH; d++) {
      const v = d / sideH;
      const y = Math.round(yTop + d);
      const idx = y * S + x;
      const edge = Math.min(u, 1 - u, v, 1 - v);
      if (edge < 0.045 || x <= topS[0] + 1) { faceId[idx] = 9; continue; }
      const b = beanField(u, v, 4.7);
      faceId[idx] = 2;
      waveCoord[idx] = 2.0 + u * 0.7 + v * 0.3;
      beanMask[idx] = b > 0.42 ? 1 : 0;
      baseDens[idx] = edge < 0.10 ? 8.2 : b > 0.62 ? 13.8 : b > 0.42 ? 11.2 : b > 0.28 ? 7.2 : 3.2;
    }
  }

  // 3. Top face
  for (let y = Math.round(topN[1] - 2); y <= Math.round(topS[1] + 2); y++) {
    for (let x = Math.round(topW[0] - 2); x <= Math.round(topE[0] + 2); x++) {
      const [u, v] = xyToTopUV(x, y);
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const idx = y * S + x;
      const edge = Math.min(u, 1 - u, v, 1 - v);
      if (edge < 0.045) { faceId[idx] = 9; continue; }
      const b = beanField(u, v, 0.5);
      faceId[idx] = 3;
      waveCoord[idx] = u * 0.5 + v * 0.5;
      beanMask[idx] = b > 0.54 ? 1 : 0;
      baseDens[idx] = edge < 0.10 ? 4.4 : b > 0.74 ? 12.2 : b > 0.54 ? 8.8 : b > 0.38 ? 4.8 : 0.4;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = (t / N) * 3.0;
    for (let i = 0; i < faceId.length; i++) {
      const fid = faceId[i];
      if (!fid) { data[i] = 0; continue; }
      if (fid === 9) { data[i] = BLACK; continue; }
      const x = i % S, y = (i / S) | 0;
      let dens = baseDens[i];
      const dw = Math.abs(waveCoord[i] - sweep);
      if (dw < 0.17 || Math.abs(dw - 3.0) < 0.17) {
        dens = beanMask[i] ? 2.5 : 0.0;
      }
      data[i] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.5) ? BLACK : WHITE;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kintsuba_sweet_mono;
},
function(){
const mizu_yokan_mono = (() => {
  // 水ようかん　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80, cy = 78;
  const sc = 2.38;
  const ca = Math.cos(-0.46), sa = Math.sin(-0.46);

  const base = new Uint8Array(S * S);

  // 1. Curved outer green bamboo cylinder half-shell
  for (let y = 16; y <= S - 14; y++) {
    for (let x = 10; x <= S - 10; x++) {
      const dx = (x - cx) / sc, dy = (y - (cy + 5.5 * sc)) / sc;
      const u = dx * ca + dy * sa;
      const v = -dx * sa + dy * ca;
      if (Math.abs(u) > 26.5 || Math.abs(v) > 13.0) continue;
      const endCap = Math.abs(u) > 22.5 ? Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(u) - 22.5) / 4.2, 2))) : 1;
      if (Math.abs(v) > 13.0 * endCap) continue;
      const idx = y * S + x;
      if (Math.abs(v) > 13.0 * endCap - 1.15 || Math.abs(u) > 25.4) { base[idx] = 2; continue; }
      const nv = v / 13.0;
      let dens = nv > 0.5 ? 10.6 : nv > 0.15 ? 7.6 : nv < -0.45 ? 3.2 : 5.4;
      // Bamboo grain & vertical node ring
      if (Math.abs(Math.sin(v * 2.2)) < 0.15) dens += 1.6;
      if (Math.abs(u - 6) < 1.0) dens = nv > 0.1 ? 14.5 : 1.0;
      else if (Math.abs(u - 8) < 0.6) dens = 11.5;
      if (Math.abs(u) > 23.0) dens = nv < 0 ? 0.5 : 2.6;
      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.5) ? 2 : 1;
    }
  }

  // 2. Fresh-cut pale bamboo upper rim frame
  for (let y = 12; y <= S - 18; y++) {
    for (let x = 10; x <= S - 10; x++) {
      const dx = (x - cx) / sc, dy = (y - cy) / sc;
      const u = dx * ca + dy * sa;
      const v = -dx * sa + dy * ca;
      if (Math.abs(u) > 26.5 || Math.abs(v) > 13.0) continue;
      const isRim = Math.abs(u) > 22.2 || Math.abs(v) > 9.8;
      if (!isRim) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 25.4 || Math.abs(v) > 12.0 || (Math.abs(u) < 23.0 && Math.abs(v) < 10.6)) {
        base[idx] = 2;
      } else {
        const dens = (v / 13.0 < -0.65 || u < -22.2) ? 0.0 : 2.2;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jiggle = Math.sin(phase * 2) * 1.5;
    const sheenPos = -0.75 + (t / N) * 1.5;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // 3. Chilled glossy dark-maroon mizu-yokan jelly snugly filling trough
    for (let y = 18; y <= S - 22; y++) {
      for (let x = 18; x <= S - 18; x++) {
        const dx = (x - cx) / sc, dy = (y - (cy - 2.6 + jiggle)) / sc;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > 22.0 || Math.abs(v) > 9.5) continue;
        const nu = u / 22.0;
        const nv = v / 9.5;
        const idx = y * S + x;
        if (Math.abs(nu) > 0.94 || Math.abs(nv) > 0.89) { data[idx] = BLACK; continue; }
        let dens = (Math.abs(nu) > 0.84 || nv > 0.72) ? 13.4 : (nv > 0.30 || nu > 0.52 ? 11.4 : (nu < -0.15 && nv < -0.15 ? 8.8 : 10.2));
        // Crisp glassy white diagonal light streak sweeping across jelly
        const streak = (nu * 0.65 + nv * 0.35) - sheenPos;
        if (Math.abs(streak) < 0.115 && Math.abs(nu) < 0.84 && Math.abs(nv) < 0.76) dens = 0.0;
        else if (Math.abs(streak) < 0.19 && Math.abs(nu) < 0.88 && Math.abs(nv) < 0.80) dens = 2.8;
        if (Math.hypot(nu + 0.68, nv + 0.55) < 0.16) dens = 0.0;
        data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mizu_yokan_mono;
},
function(){
const xiaolongbao_mono = (() => {
  // 小籠包　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const sc = 2.28;
  const oy = (y) => 80 + (y - 33) * sc;
  const botY = Math.round(oy(59));

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.sin(phase * 2) * 2.4;
    const sway = Math.sin(phase) * 1.5;
    const cx = 80 + sway * 0.45;
    const topY = Math.round(oy(23) + sq * 0.9);
    const rx = 24.5 * sc + sq;

    data.fill(0);

    for (let y = topY; y <= botY; y++) {
      const h = (y - topY) / (botY - topY);
      let hw;
      if (h < 0.14) hw = (4.2 + (h / 0.14) * 3.6) * sc;
      else if (h < 0.30) hw = (7.8 + ((h - 0.14) / 0.16) * 8.5) * sc;
      else hw = rx * Math.pow(Math.sin(Math.min(1, (h - 0.12) / 0.96) * Math.PI), 0.56);
      hw = Math.max(4.0 * sc, hw);

      for (let x = Math.round(cx - hw - 2); x <= Math.round(cx + hw + 2); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const botArc = botY - 4.0 * sc + 4.0 * sc * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
        if (y > botArc) continue;
        const idx = y * S + x;
        if (Math.abs(u) > 0.935 || h < 0.032 || y > botArc - 2.8) { data[idx] = BLACK; continue; }

        const ang = Math.asin(clamp(u, -1, 1));
        const pleat = Math.sin(ang * 8.5 + h * 4.2 * (u < 0 ? 1 : 0.7));
        const pleatStrength = Math.max(0, 1.0 - h * 1.25);

        let dens = 0.4 + Math.max(0, u) * 3.8 + (h > 0.76 ? (h - 0.76) * 16.0 : 0);
        // Subtle warm broth translucency in lower sagging belly
        const soupField = (1.0 - u * u * 1.15) * (1.0 - Math.pow((h - 0.74) / 0.22, 2));
        if (soupField > 0.35 && h > 0.56 && h < 0.92 && u < 0.62) {
          dens += (h > 0.78 || u > 0.28) ? 2.4 : 1.0;
        }
        // Crisp pleated folds radiating from twisted crown knot
        if (pleatStrength > 0.18) {
          if (pleat < -0.68) dens = 14.5;
          else if (pleat < -0.25) dens += 3.2;
          else if (pleat > 0.42 && u < 0.35) dens = 0.0;
        }
        if (h > 0.105 && h < 0.155 && Math.abs(u) < 0.88) dens = 14.5; // pinch tie ring
        if (h < 0.105 && Math.sin(u * 5.0 + 0.4) < -0.35) dens = 13.5;

        data[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.5) ? BLACK : WHITE;
      }
    }

    // 2 delicate curling white steam wisps with dark ink halo rising above
    const strands = [
      { bx: 68, by: oy(20), h: 36, off: 0.2, amp: 4.5 },
      { bx: 94, by: oy(21), h: 34, off: 2.8, amp: 4.0 }
    ];
    for (const st of strands) {
      const lift = ((t + Math.round(st.off * 8)) % N) / N;
      const sy = st.by - Math.round(lift * 6);
      for (let k = 0; k < st.h; k++) {
        const u = k / st.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(st.bx + Math.sin(u * 4.5 - phase + st.off) * st.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return xiaolongbao_mono;
},
function(){
const mapo_tofu_mono = (() => {
  // 麻婆豆腐　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.26;
  const oy = (y) => 82 + (y - 35) * sc;
  const rimY = oy(36);
  const rx = 27.5 * sc;
  const ry = 12.2 * sc;
  const botY = Math.round(oy(63));
  const srx = rx * 0.88, sry = ry * 0.85;

  const base = new Uint8Array(S * S);
  const sauceMask = new Uint8Array(S * S);

  // 1. Foot ring
  const footTop = Math.round(oy(57));
  for (let y = footTop; y <= botY; y++) {
    const hw = (13.0 - (y - footTop) / sc * 0.25) * sc;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const idx = y * S + x;
      if (Math.abs(u) > 0.90 || y >= botY - 2) base[idx] = 2;
      else base[idx] = bayer[y & 3][x & 3] < (u < -0.35 ? 0.8 : u > 0.35 ? 6.8 : 2.8) ? 2 : 1;
    }
  }

  // 2. White porcelain round bowl body
  const bodyBot = Math.round(oy(58));
  for (let y = Math.round(rimY); y <= bodyBot; y++) {
    const v = (y - rimY) / (bodyBot - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
    const hw = Math.max(12.2 * sc, rx * (0.44 + 0.56 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const idx = y * S + x;
      if (Math.abs(u) > 0.95 || y >= bodyBot - 2) { base[idx] = 2; continue; }
      let dens = (v > 0.82 || u > 0.56) ? 6.4 : (v > 0.62 || u > 0.24 ? 3.0 : 0.4);
      if (u > -0.68 && u < -0.52 && v > 0.20 && v < 0.68) dens = 0.0;
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // 3. White porcelain oval rim + sauce mask
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx;
      const ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      const idx = y * S + x;
      if (d <= 1.0 && d > 0.77) {
        if (d > 0.93 || d < 0.80) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < (ny > 0.2 && nx > 0.3 ? 2.4 : 0.0) ? 2 : 1;
      }
      const snx = (x - cx) / srx, sny = (y - rimY) / sry;
      if (snx * snx + sny * sny <= 1.0) {
        sauceMask[idx] = 1;
        base[idx] = 1;
      }
    }
  }

  const cubes = [
    [cx - 13 * sc, rimY - 2 * sc, 14, 10],
    [cx - 3 * sc,  rimY - 5 * sc, 16, 11],
    [cx + 8 * sc,  rimY - 3 * sc, 14, 10],
    [cx - 8 * sc,  rimY + 3 * sc, 14, 10],
    [cx + 3 * sc,  rimY + 3 * sc, 14, 10],
    [cx + 14 * sc, rimY + 2 * sc, 12, 8]
  ];
  const scallions = [
    [-10, -1], [-2, -4], [5, -1], [11, -2], [-6, 2], [2, 2], [9, 4], [-14, 2], [1, -7]
  ];
  const bubbles = [
    [-16, -1, 0.0], [6, -6, 1.8], [-1, 6, 3.4], [15, 4, 5.0]
  ];
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    for (let i = 0; i < base.length; i++) {
      if (sauceMask[i]) {
        const x = i % S, y = (i / S) | 0;
        const nx = (x - cx) / srx;
        const ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        const wave = Math.sin(nx * 6.0 + phase) * Math.cos(ny * 6.0 - phase);
        let dens = d > 0.86 ? 13.6 : wave > 0.42 ? 7.2 : wave < -0.35 ? 11.4 : 9.4;
        if (Math.sin(x * 0.72 + y * 0.58) > 0.78 && d < 0.82) dens = 14.2; // minced pork speckle
        data[i] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      } else {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    // Silky snowy-white square tofu cubes bobbing gently
    for (let i = 0; i < cubes.length; i++) {
      const [bx0, by0, cw, ch] = cubes[i];
      const bx = Math.round(bx0), by = Math.round(by0 + Math.sin(phase + i * 1.2) * 1.1);
      for (let dy = -1; dy <= ch + 1; dy++) {
        for (let dx = -1; dx <= cw + 1; dx++) {
          const isIn = dx >= 0 && dx < cw && dy >= 0 && dy < ch;
          if (!isIn) plot(bx + dx, by + dy, BLACK);
          else {
            const dens = dy <= 3 ? 0.0 : (dy >= ch - 2 || dx >= cw - 2 ? 3.2 : 0.6);
            plot(bx + dx, by + dy, bayer[(by + dy) & 3][(bx + dx) & 3] < dens ? BLACK : WHITE);
          }
        }
      }
    }

    // Chopped green scallions (crisp dark rings with light dot centers)
    for (const [ox2, oy2] of scallions) {
      const sx = Math.round(cx + ox2 * sc), sy = Math.round(rimY + oy2 * sc);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const ad = Math.abs(dx) + Math.abs(dy);
          if (ad <= 1) plot(sx + dx, sy + dy, WHITE);
          else if (ad === 2) plot(sx + dx, sy + dy, BLACK);
        }
      }
    }

    // Pulsing hot chili-oil bubbles
    for (const [ox2, oy2, off] of bubbles) {
      const p = Math.sin(phase * 2 + off);
      if (p > 0.25) {
        const bx = Math.round(cx + ox2 * sc), by = Math.round(rimY + oy2 * sc);
        const r = p > 0.65 ? 3 : 2;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r - 0.8) plot(bx + dx, by + dy, WHITE);
            else if (d <= r + 0.3) plot(bx + dx, by + dy, BLACK);
          }
        }
      }
    }

    // 3 curling white woodcut steam wisps rising above
    const wisps = [
      { bx: cx - 26, by: rimY - ry - 4, h: 38, off: 0.0, amp: 4.5 },
      { bx: cx,      by: rimY - ry - 10, h: 40, off: 2.1, amp: 5.0 },
      { bx: cx + 26, by: rimY - ry - 2, h: 34, off: 4.3, amp: 4.0 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.6 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mapo_tofu_mono;
}
]);
