window.pixelBatch("2671-mono",[
function(){
const bamboo_bridge_mono = (() => {
  // 竹の丸木橋 12fps・48コマ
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

  // Bridge spans x=16..139 (w=124 -> 79.5% occ)
  const X0 = 16, X1 = 139;
  const poles = [
    [48, false],
    [60, true],
    [72, false],
    [84, true],
    [96, false]
  ];
  const nodeXs = [44, 71, 99, 120];

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sag = Math.max(0, Math.sin(ph - 0.3)) * 6.5;
    const ropeSway = Math.round(Math.sin(ph * 2) * 2.0);
    data.fill(0);

    // 1. Cross-log supports underneath both ends
    for (const lx of [28, 127]) {
      for (let y = 46; y <= 113; y++) {
        for (let dx = -5; dx <= 5; dx++) {
          const isEdge = Math.abs(dx) === 5 || y === 46 || y === 113;
          let col;
          if (isEdge) col = BLACK;
          else if (dx <= -2) col = WHITE;
          else if (dx >= 2) col = BLACK;
          else col = bayer[y & 3][(lx + dx) & 3] < 6 ? BLACK : WHITE;
          plot(lx + dx, y, col);
        }
      }
    }

    // 2. Five thick bundled cylindrical bamboo poles with nodes & center sag
    for (let p = 0; p < poles.length; p++) {
      const [baseY, isOchre] = poles[p];
      for (let x = X0; x <= X1; x++) {
        const u = (x - X0) / (X1 - X0);
        const bend = Math.round(Math.sin(u * Math.PI) * sag);
        const cy = baseY + bend;
        const isNode = nodeXs.some(nx => Math.abs(x - nx) <= 1);
        const isEnd = x <= X0 + 1 || x >= X1 - 1;
        for (let dy = -5; dy <= 6; dy++) {
          if (isEnd && (dy <= -5 || dy >= 6)) continue;
          let col;
          if (dy <= -5 || dy >= 6 || isEnd) col = BLACK;
          else if (isNode) {
            if (x === nodeXs[0] - 1 || x === nodeXs[1] - 1 || x === nodeXs[2] - 1 || x === nodeXs[3] - 1) col = BLACK;
            else col = dy < 0 ? WHITE : BLACK;
          } else if (dy <= -2) col = WHITE;
          else if (dy >= 3) col = BLACK;
          else {
            const dens = isOchre ? (dy > 0 ? 9 : 5) : (dy > 0 ? 6 : 2.5);
            col = bayer[(cy + dy) & 3][x & 3] < dens ? BLACK : WHITE;
          }
          plot(x, cy + dy, col);
        }
      }
    }

    // 3. Hemp rope wraps binding both ends + dangling knotted tassels
    for (const [rx, side] of [[28, -1], [127, 1]]) {
      for (let y = 41; y <= 106; y++) {
        for (let dx = -5; dx <= 5; dx++) {
          const isEdge = Math.abs(dx) === 5 || y === 41 || y === 106;
          if (isEdge) {
            if (Math.abs(dx) >= 4 && (y <= 42 || y >= 105)) continue;
            plot(rx + dx, y, BLACK);
          } else {
            const twist = ((y + dx * 2) % 7) < 2;
            const col = twist ? BLACK : (dx <= -1 ? WHITE : (bayer[y & 3][(rx + dx) & 3] < 7 ? BLACK : WHITE));
            plot(rx + dx, y, col);
          }
        }
      }
      // Hanging rope tassel gently swaying
      const kx = rx + side * 4;
      for (let k = 0; k < 12; k++) {
        const sw = k >= 4 ? Math.round(ropeSway * (k - 3) / 8) : 0;
        const py = 106 + k;
        plot(kx + sw - 2, py, BLACK);
        plot(kx + sw + 2, py, BLACK);
        for (let dx = -1; dx <= 1; dx++) {
          plot(kx + sw + dx, py, k >= 10 || (k % 3 === 0 && dx === 1) ? BLACK : WHITE);
        }
      }
      // Top knot bump
      for (let dy = -3; dy <= 0; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) {
          plot(rx + side * 2 + dx, 40 + dy, dx * dx + dy * dy > 5 ? BLACK : WHITE);
        }
      }
    }

    // Small sprouting bamboo leaf accent on right knot
    const ly = 39 + (ropeSway > 0 ? 1 : 0);
    for (let i = 0; i < 9; i++) {
      const lx = 132 + i, yy = ly - Math.round(i * 0.45);
      plot(lx, yy - 1, BLACK); plot(lx, yy + 2, BLACK);
      plot(lx, yy, WHITE); plot(lx, yy + 1, i > 5 ? BLACK : WHITE);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_bridge_mono;
},
function(){
const stone_arch_bridge_mono = (() => {
  // 石の太鼓橋 12fps・48コマ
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

  // Bridge spans x=14..141 (128px -> 82.1% occ)
  const X0 = 14, X1 = 141;
  const postXs = [21, 49, 78, 106, 134];

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 14 + ((t + 12) % N) / N * 150 - 12;
    const shadowWave = Math.sin(ph * 2) * 2.4;
    data.fill(0);

    for (let x = X0; x <= X1; x++) {
      const u = (x - 77.5) / 63.5; // -1..1
      const archCurve = u * u * 36;
      const deckTop = Math.round(62 + archCurve);
      const railTop = deckTop - 18;
      const baseBottom = 127;
      const dxCenter = x - 77.5;
      const archHoleTop = 92 + (dxCenter * dxCenter) * 0.024;
      const isPost = postXs.some(px => Math.abs(x - px) <= 2);

      // Subtle swaying dark cast shadow ripples beneath arch span
      if (Math.abs(u) < 0.72) {
        const shY = 123 + Math.round(Math.sin(x * 0.11 + ph) * 1.4);
        const sLen = 4 + (Math.abs(u) < 0.45 ? 2 : 0);
        for (let dy = 0; dy < sLen; dy++) {
          const wob = ((x + dy * 2 + Math.round(shadowWave)) % 6 < 4);
          if (wob) plot(x, shY + dy, (dy <= 1 || ((x + dy) & 1)) ? BLACK : WHITE);
        }
      }

      const topY = railTop - (isPost ? 4 : 0);
      for (let y = topY; y <= baseBottom; y++) {
        const inArchHole = Math.abs(dxCenter) < 38 && y > archHoleTop;
        if (inArchHole) continue;

        const isOuterX = x <= X0 + 1 || x >= X1 - 1;
        const isTop = y <= topY + 1;
        const isBot = y >= baseBottom - 1;
        const archRim = Math.abs(dxCenter) < 42 && y >= archHoleTop - 8 && !inArchHole;
        const innerArchOut = Math.abs(dxCenter) < 39 && y >= archHoleTop - 2 && !inArchHole;

        if (isOuterX || isTop || isBot || innerArchOut) {
          plot(x, y, BLACK);
          continue;
        }

        const bv = bayer[y & 3][x & 3];
        let col;
        if (y < deckTop) {
          // Low curved stone balustrade & capped posts
          if (isPost) {
            const pEdge = postXs.some(px => Math.abs(x - px) === 2);
            if (pEdge) col = BLACK;
            else if (y <= railTop - 1) col = WHITE;
            else col = bv < (postXs.some(px => x === px + 1) ? 10 : 4) ? BLACK : WHITE;
          } else {
            if (y <= railTop + 3) col = WHITE;
            else if (y <= railTop + 5 || y >= deckTop - 2) col = BLACK;
            else if (y >= railTop + 6 && y <= railTop + 7) col = bv < 10 ? BLACK : WHITE;
            else {
              // Carved open balusters every 9px
              const m = x % 9;
              if (m >= 2 && m <= 5 && y > railTop + 7 && y < deckTop - 4) continue;
              if (m === 1 || m === 6) col = BLACK;
              else col = (m === 7) ? WHITE : (bv < 6 ? BLACK : WHITE);
            }
          }
        } else if (y < deckTop + 14) {
          // Oblique cobblestone deck curve catching traveling light sheen
          const joint = (x % 13 < 2) || (y === deckTop + 7);
          const dist = Math.abs(x - sheenX);
          if (joint) col = BLACK;
          else if (dist < 6.0) col = WHITE;
          else if (dist < 11.5) col = bv < 1.5 ? BLACK : WHITE;
          else col = bv < (y <= deckTop + 2 ? 1.5 : 5.5) ? BLACK : WHITE;
        } else if (archRim) {
          // Voussoir arch wedge stones & bright keystone
          const kStone = Math.abs(dxCenter) < 5;
          const vSeam = (Math.floor((x - 36) / 9) !== Math.floor((x - 38) / 9));
          col = vSeam ? BLACK : (kStone ? WHITE : (bv < 3.5 ? BLACK : WHITE));
        } else {
          // Pier ashlar masonry
          const row = Math.floor((y - deckTop) / 11);
          const off = (row & 1) ? 10 : 0;
          const mortar = ((y - deckTop) % 11 < 2) || ((x + off) % 21 < 2);
          col = mortar ? BLACK : (bv < (y > 113 ? 11.5 : 7.5) ? BLACK : WHITE);
        }
        plot(x, y, col);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_arch_bridge_mono;
},
function(){
const volcanic_crater_mono = (() => {
  // 火山の火口 12fps・48コマ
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

  // Crater rim spans x~18..137, smoke drifts up to y~20 (occ ~76.9%)
  const cx = 77.5, cy = 96;
  function inRim(x, y) {
    const nx = (x - cx) / 58.0;
    const ny = (y - cy) / 33.5;
    const jagged = Math.sin(x * 0.19 + 0.3) * 0.095 + Math.cos(x * 0.11 - y * 0.13) * 0.08;
    const extra = y < cy ? -Math.abs(Math.sin(x * 0.13)) * 0.14 : 0.05;
    return nx * nx + ny * ny + jagged + extra < 1.0;
  }
  function inMagma(x, y) {
    const nx = (x - cx) / 33.5;
    const ny = (y - (cy - 4)) / 17.5;
    return nx * nx + ny * ny + Math.sin(x * 0.22) * 0.075 < 1.0;
  }

  // 0=empty, 1=out, 2=rock, 3=magma, 4=innerRim, 5=glowRim
  const cls = new Uint8Array(S * S);
  const rockBase = new Uint32Array(S * S);
  for (let y = 50; y <= 134; y++) {
    for (let x = 16; x <= 140; x++) {
      if (!inRim(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!inRim(x - d, y) || !inRim(x + d, y) || !inRim(x, y - d) || !inRim(x, y + d)) edge = true;
      }
      if (edge) { cls[idx] = 1; continue; }
      if (inMagma(x, y)) {
        cls[idx] = 3;
      } else {
        const inner = inMagma(x - 2, y) || inMagma(x + 2, y) || inMagma(x, y - 2) || inMagma(x, y + 2);
        const nearGlow = inMagma(x, y + 6) || inMagma(x, y + 7) || inMagma(x - 6, y) || inMagma(x + 6, y);
        if (inner && y < cy + 6) cls[idx] = 4;
        else if (inner) cls[idx] = 1;
        else if (nearGlow && y < cy + 8) cls[idx] = 5;
        else {
          cls[idx] = 2;
          const ridge = Math.sin(x * 0.21 + y * 0.13);
          const hatch = ((x - y + 200) % 5 === 0) ? 2 : 0;
          const dens = y > 113 ? 13.5 + hatch : (ridge > 0.42 || y < 74 ? 8.5 : 11.8 + hatch);
          rockBase[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        }
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  const puffs = [
    [0, 72, 0], [12, 81, 1], [24, 76, -1], [36, 83, 0.5]
  ];
  const sparks = [
    [64, 0, -1], [80, 10, 0], [92, 22, 1], [72, 30, -0.5], [85, 40, 0.8]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const boil = 0.5 + 0.5 * Math.sin(ph * 2);
    data.fill(0);

    // 1. Billowing dithered smoke puffs drifting up and right
    for (const [delay, sx0, dir] of puffs) {
      const pt = (t + delay) % N;
      const u = pt / N;
      if (u > 0.88) continue;
      const py = Math.round(76 - u * 54);
      const px = Math.round(sx0 + u * 18 + dir * 4.5 + Math.sin(ph + delay) * 3.5);
      const rad = 6 + u * 9;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri - 2; dx <= ri + 2; dx++) {
          const dist = Math.hypot(dx / (rad * 1.25), dy / (rad * 0.78));
          if (dist > 1.0) continue;
          const gx = px + dx, gy = py + dy;
          if (gy < 18) continue;
          if (u > 0.55 && ((gx + gy) & 1) === 1) continue;
          if (dist > 0.72 && ((gx + gy) & 1) === 0) continue;
          const isRim = dist > 0.82;
          plot(gx, gy, isRim ? BLACK : (dist < 0.52 && dy < 0 ? WHITE : (bayer[gy & 3][gx & 3] < 7 ? BLACK : WHITE)));
        }
      }
    }

    // 2. Volcanic rock mound & boiling lava caldera
    for (let y = 50; y <= 134; y++) {
      for (let x = 16; x <= 140; x++) {
        const idx = y * S + x;
        const c = cls[idx];
        if (!c) continue;
        if (c === 1) data[idx] = BLACK;
        else if (c === 2) data[idx] = rockBase[idx];
        else if (c === 4) data[idx] = WHITE;
        else if (c === 5) {
          data[idx] = bayer[y & 3][x & 3] < (boil > 0.35 ? 4.5 : 8.0) ? BLACK : WHITE;
        } else {
          const w1 = Math.sin(x * 0.15 + ph);
          const w2 = Math.cos(y * 0.24 - ph * 2);
          const dist = Math.hypot((x - cx) / 32, (y - (cy - 4)) / 16);
          const heat = (1 - dist * 0.65) + (w1 + w2) * 0.22 + boil * 0.18;
          const dens = heat > 0.98 ? 0 : heat > 0.68 ? 2.5 : heat > 0.36 ? 7.5 : 12.0;
          data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        }
      }
    }

    // 3. Hot sparks leaping up out of boiling magma
    for (const [sx0, delay, drift] of sparks) {
      const st = (t + delay) % 24;
      if (st > 16) continue;
      const sx = Math.round(sx0 + drift * st * 1.3);
      const sy = Math.round(86 - st * 3.3 + st * st * 0.10);
      if (sy >= 22 && sy <= 116) {
        plot(sx - 1, sy, BLACK); plot(sx + 2, sy, BLACK);
        plot(sx, sy - 1, BLACK); plot(sx + 1, sy + 2, BLACK);
        plot(sx, sy, WHITE); plot(sx + 1, sy, WHITE);
        plot(sx, sy + 1, st < 10 ? WHITE : BLACK);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_crater_mono;
},
function(){
const floating_island_mono = (() => {
  // 浮遊島 12fps・48コマ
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

  // Pre-bake static island sprite (width ~92, height ~102) so frame loop is super crisp & fast!
  const spW = 104, spH = 112;
  const spOX = 26, spOY = 18; // tree canopy top at local y~4 -> world y~22+bob
  const spBuf = new Uint8Array(spW * spH); // 0=empty, 1=white, 2=black
  const cxL = 52; // local center (world 78)
  const topYL = 53; // grass crown top (world 71+bob)
  const tipYL = 107; // rock tip (world 125+bob)

  function putL(x, y, v) {
    if (x >= 0 && x < spW && y >= 0 && y < spH) spBuf[y * spW + x] = v;
  }

  for (let y = topYL - 10; y <= tipYL; y++) {
    for (let x = 4; x < spW - 4; x++) {
      let inside = false;
      let zone = 0; // 1=grass, 2=dirt, 3=rock
      if (y <= topYL + 5) {
        const dist = Math.hypot((x - cxL) / 45.0, (y - (topYL + 2)) / 12.5);
        if (dist < 1.0) { inside = true; zone = 1; }
      }
      if (!inside && y > topYL && y <= tipYL) {
        const f = (y - topYL) / (tipYL - topYL);
        const halfW = (1 - f) * 43.2 + Math.sin(y * 0.26) * 3.2;
        if (Math.abs(x - cxL) <= halfW) {
          inside = true;
          const turfH = 7 + ((x * 5) % 6);
          if (y < topYL + turfH) zone = 1;
          else if (f < 0.44) zone = 2;
          else zone = 3;
        }
      }
      if (!inside) continue;

      const hwCone = (1 - (y - topYL) / (tipYL - topYL)) * 43.2 + Math.sin(y * 0.26) * 3.2;
      const hwTop = Math.sqrt(Math.max(0, 1 - ((y - (topYL + 2)) / 12.5) ** 2)) * 45.0;
      const isOut = (y >= tipYL - 2) || (y <= topYL - 8) ||
        (Math.abs(x - cxL) > (y > topYL ? hwCone : hwTop) - 2.3);
      if (isOut) { putL(x, y, 2); continue; }

      const bv = bayer[y & 3][x & 3];
      if (zone === 1) {
        const turfEdge = y >= topYL + 6 + ((x * 5) % 6) - 1;
        if (turfEdge && y > topYL + 4) { putL(x, y, 2); continue; }
        const lit = y < topYL - 2 || (x < cxL - 7 && y < topYL + 4);
        const dens = lit ? 1.2 : ((x + y * 2) % 7 === 0 ? 7.5 : 4.2);
        putL(x, y, bv < dens ? 2 : 1);
      } else if (zone === 2) {
        const hatch = ((x + y) % 5 === 0) ? 2.2 : 0;
        const dens = (x > cxL + 14 ? 11.5 : x < cxL - 12 ? 5.5 : 8.5) + hatch;
        putL(x, y, bv < dens ? 2 : 1);
      } else {
        const hatch = ((x - y + 200) % 5 === 0) ? 2.5 : 0;
        const dens = (x > cxL + 7 || y > tipYL - 10 ? 13.5 : 10.5) + hatch;
        putL(x, y, bv < dens ? 2 : 1);
      }
    }
  }

  // Little stone pebble sitting on right side of meadow
  for (let dy = -4; dy <= 0; dy++) for (let dx = -4; dx <= 4; dx++) {
    const d = Math.hypot(dx / 4, dy / 3.5);
    if (d <= 1.0) putL(cxL + 18 + dx, topYL - 2 + dy, d > 0.72 ? 2 : (dx < 0 && dy < -1 ? 1 : 2));
  }

  // Cute sturdy tree left-of-center
  const txL = cxL - 15, tyL = topYL - 2;
  for (let y = tyL - 22; y <= tyL; y++) {
    for (let dx = -4; dx <= 3; dx++) {
      const isEdge = dx === -4 || dx === 3;
      if (isEdge) putL(txL + dx, y, 2);
      else putL(txL + dx, y, dx < 0 ? 1 : (bayer[y & 3][(txL + dx) & 3] < 10 ? 2 : 1));
    }
  }
  const canopy = [
    [txL - 1, tyL - 32, 16.5, 13.8],
    [txL - 13, tyL - 25, 12.0, 10.4],
    [txL + 10, tyL - 25, 12.0, 10.4]
  ];
  for (const [bx, by, rx, ry] of canopy) {
    for (let dy = -Math.ceil(ry) - 2; dy <= Math.ceil(ry) + 2; dy++) {
      for (let dx = -Math.ceil(rx) - 2; dx <= Math.ceil(rx) + 2; dx++) {
        const dist = Math.hypot(dx / rx, dy / ry);
        if (dist <= 1.15 && dist > 0.94) putL(bx + dx, by + dy, 2);
      }
    }
  }
  for (const [bx, by, rx, ry] of canopy) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const dist = Math.hypot(dx / rx, dy / ry);
        if (dist <= 0.94) {
          const lit = -dx * 0.045 - dy * 0.085;
          const bv = bayer[(by + dy) & 3][(bx + dx) & 3];
          const dens = lit > 0.35 ? 1.0 : lit < -0.25 ? 12.2 : 5.5;
          putL(bx + dx, by + dy, bv < dens ? 2 : 1);
        }
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 5.5);
    data.fill(0);

    for (let j = 0; j < spH; j++) {
      const py = spOY + bob + j;
      if (py < 0 || py >= S) continue;
      const rOff = py * S;
      const sOff = j * spW;
      for (let i = 0; i < spW; i++) {
        const v = spBuf[sOff + i];
        if (v) data[rOff + spOX + i] = v === 2 ? BLACK : WHITE;
      }
    }

    // Falling pebble dropping from bottom rock tip
    const pt = (t + 10) % 24;
    if (pt < 18) {
      const py = Math.min(139, Math.round(spOY + tipYL + bob + 5 + pt * pt * 0.072));
      const px = Math.round(78 + Math.sin(ph) * 1.4);
      if (py < 140) {
        plot(px - 2, py, BLACK); plot(px + 2, py, BLACK);
        plot(px, py - 2, BLACK); plot(px, py + 2, BLACK);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          plot(px + dx, py + dy, (dx < 1 && dy < 1) ? WHITE : BLACK);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_island_mono;
},
function(){
const cyber_grid_floor_mono = (() => {
  // 電脳グリッド床 12fps・48コマ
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

  // Tile bounds: 120x101 (occ 76.9%)
  const X0 = 18, X1 = 137, TY0 = 28, TY1 = 106, SY1 = 128;
  const gridX = [39, 57, 76, 94, 113];
  const gridY = [44, 62, 80, 99];

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  // 0=empty, 1=out, 2=topBase, 3=line, 4=node, 5=side
  const cls = new Uint8Array(S * S);
  const sideBase = new Uint32Array(S * S);

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideSlab(x - d, y) || !insideSlab(x + d, y) || !insideSlab(x, y - d) || !insideSlab(x, y + d)) edge = true;
      }
      if (edge) { cls[idx] = 1; continue; }

      if (y <= TY1) {
        const onV = gridX.some(gx => Math.abs(x - gx) <= 1);
        const onH = gridY.some(gy => Math.abs(y - gy) <= 1);
        if (onV && onH) cls[idx] = 4;
        else if (onV || onH) cls[idx] = 3;
        else cls[idx] = 2;
      } else {
        cls[idx] = 5;
        const dy = y - TY1;
        const vTrace = gridX.some(gx => Math.abs(x - gx) <= 1) && dy < 15;
        if (vTrace) sideBase[idx] = (dy < 6 || ((x + y) & 1) === 0) ? WHITE : BLACK;
        else if (dy === 1 || dy === 2) sideBase[idx] = WHITE;
        else if (dy === 10 && ((x & 1) === 0)) sideBase[idx] = WHITE;
        else sideBase[idx] = bayer[y & 3][x & 3] < (dy >= 17 ? 15.5 : 13.5) ? BLACK : WHITE;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= X0 + 2 && x <= X1 - 2 && y >= TY0 + 2 && y <= TY1) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pulseY = TY0 + ((t + 10) % N) / N * (TY1 - TY0 + 40) - 14;
    data.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const c = cls[idx];
        if (!c) continue;
        if (c === 1) { data[idx] = BLACK; continue; }
        if (c === 5) { data[idx] = sideBase[idx]; continue; }

        const dist = Math.abs(y - pulseY);
        if (c === 4) {
          data[idx] = WHITE;
        } else if (c === 3) {
          if (dist < 6.0) data[idx] = WHITE;
          else if (dist < 13.0) data[idx] = bayer[y & 3][x & 3] < 3 ? BLACK : WHITE;
          else data[idx] = bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE;
        } else {
          // Deep pitch dark substrate with faint dot matrix and subtle pulse glow around grid lines
          const nearL = gridX.some(gx => Math.abs(x - gx) <= 3) || gridY.some(gy => Math.abs(y - gy) <= 3);
          if (y >= TY1 - 1) data[idx] = WHITE;
          else if (nearL && dist < 10.5) data[idx] = bayer[y & 3][x & 3] < 11.5 ? BLACK : WHITE;
          else if ((x % 8 === 0) && (y % 8 === 0)) data[idx] = WHITE;
          else data[idx] = BLACK;
        }
      }
    }

    // Bright diamond pulse bursts popping at intersections when wave crosses each row
    for (const gy of gridY) {
      const dd = Math.abs(gy - pulseY);
      if (dd < 10.5) {
        const r = dd < 4 ? 5 : 3;
        for (const gx of gridX) {
          for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
            if (Math.abs(dx) + Math.abs(dy) <= r) plot(gx + dx, gy + dy, WHITE);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_grid_floor_mono;
},
function(){
const gas_lamp_mono = (() => {
  // レトロなガス灯 12fps・48コマ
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

  // Tall Victorian cast-iron lamp spanning y=16..137 (122px -> 78.2% occ)
  const cx = 78;

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph * 3) * 2.0);
    const glow = 0.72 + Math.sin(ph * 4) * 0.16 + Math.cos(ph * 2) * 0.12;
    data.fill(0);

    // 1. Cast-iron fluted post & stepped pedestal base (y=67..137)
    for (let y = 67; y <= 137; y++) {
      let hw = 5;
      if (y <= 73) hw = 10;
      else if (y >= 111 && y <= 115) hw = 8;
      else if (y >= 123 && y <= 128) hw = 12;
      else if (y >= 129) hw = 17;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const edge = x <= cx - hw + 1 || x >= cx + hw - 1 || y >= 136 || (y === 129 && Math.abs(x - cx) > 12) || (y === 123 && Math.abs(x - cx) > 8);
        if (edge) { plot(x, y, BLACK); continue; }
        const bv = bayer[y & 3][x & 3];
        let dens = x <= cx - hw + 3 ? 2.5 : x >= cx + hw - 3 ? 13.5 : 9.0;
        // Reflected warm lantern light cascading onto top collar & upper shaft
        if (y < 86) dens = Math.max(0.5, dens - (1 - (y - 67) / 19) * 6.5 * glow);
        plot(x, y, bv < dens ? BLACK : WHITE);
      }
    }
    // Decorative iron scroll brackets flanking lantern base
    for (const dir of [-1, 1]) {
      for (let dx = -16; dx <= 16; dx++) {
        plot(cx + dx, 70, Math.abs(dx) >= 15 ? BLACK : WHITE);
        plot(cx + dx, 71, BLACK);
        plot(cx + dx, 72, Math.abs(dx) >= 14 ? BLACK : WHITE);
        plot(cx + dx, 73, BLACK);
      }
      for (let dy = -6; dy <= 4; dy++) {
        for (let dx = 10; dx <= 17; dx++) {
          const d = Math.hypot((dx - 13.5) / 3.8, (dy + 1) / 4.2);
          if (d <= 1.0 && d >= 0.45) plot(cx + dir * dx, 68 + dy, d > 0.78 ? BLACK : WHITE);
        }
      }
    }

    // 2. Hexagonal glass lantern cage (y=32..67)
    for (let y = 32; y <= 67; y++) {
      const f = (y - 32) / 35;
      const hw = Math.round(17 - f * 5.2);
      const rib = Math.floor(hw * 0.48);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const outer = x <= cx - hw + 1 || x >= cx + hw - 1 || y <= 33 || y >= 66;
        const innerRib = Math.abs(x - (cx - rib)) <= 1 || Math.abs(x - (cx + rib)) <= 1;
        if (outer) {
          plot(x, y, BLACK);
        } else if (innerRib) {
          plot(x, y, (x === cx - rib || x === cx + rib) && glow > 0.65 ? WHITE : BLACK);
        } else {
          // Warm glass interior glowing radially around flickering flame
          const dist = Math.hypot((x - cx) / 13.5, (y - 49) / 13.5);
          const bv = bayer[y & 3][x & 3];
          let dens = dist < 0.45 ? 0 : dist < 0.78 ? 2.5 : dist < 1.02 ? 7.5 : 11.5;
          dens = Math.max(0, dens - (glow - 0.5) * 4);
          if (x <= cx - hw + 4 && y < 46 && Math.abs((x - (cx - hw)) + (y - 35)) > 6) dens = 0;
          plot(x, y, bv < dens ? BLACK : WHITE);
        }
      }
    }

    // 3. Flickering gas flame inside glass
    const fy = 51;
    for (let dy = -12; dy <= 5; dy++) {
      const fw = dy <= -10 ? 1 : dy <= -5 ? 3 : 5;
      const ox = dy <= -4 ? Math.round(sway * Math.min(1, (-dy - 3) / 6)) : 0;
      for (let dx = -fw - 1; dx <= fw + 1; dx++) {
        if (Math.abs(dx) === fw + 1 && dy <= -2) plot(cx + dx + ox, fy + dy, BLACK);
        else if (Math.abs(dx) <= fw) {
          plot(cx + dx + ox, fy + dy, WHITE);
        }
      }
    }
    // Tiny brass burner pipe beneath flame
    for (let y = 57; y <= 65; y++) {
      plot(cx - 2, y, BLACK); plot(cx + 2, y, BLACK);
      plot(cx - 1, y, WHITE); plot(cx, y, BLACK); plot(cx + 1, y, BLACK);
    }

    // 4. Stepped iron dome cap & spire finial (y=16..32)
    for (let y = 16; y <= 32; y++) {
      const f = (y - 16) / 16;
      const hw = y <= 20 ? 1 : y <= 24 ? 3 : Math.round(3 + (f - 0.5) * 36);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const edge = x <= cx - hw + 1 || x >= cx + hw - 1 || y === 16 || y >= 31;
        if (edge) plot(x, y, BLACK);
        else {
          const bv = bayer[y & 3][x & 3];
          let dens = x < cx - 2 ? 2.5 : x > cx + 4 ? 13 : 8.5;
          if (y >= 28) dens = Math.max(1, dens - 4.5 * glow);
          plot(x, y, bv < dens ? BLACK : WHITE);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gas_lamp_mono;
},
function(){
const bulletin_board_mono = (() => {
  // 街の掲示板 12fps・48コマ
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

  // Board spans x=18..137, y=20..136 (120x117 -> 76.9% occ)
  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 28 + ((t + 8) % N) / N * 100;
    const curl = Math.max(0, Math.sin(ph)) * 8.5;
    data.fill(0);

    // 1. Two sturdy wooden legs with footings (y=101..136)
    for (const lx of [36, 110]) {
      for (let y = 101; y <= 136; y++) {
        for (let dx = 0; dx < 10; dx++) {
          const edge = dx <= 1 || dx >= 8 || y >= 135;
          plot(lx + dx, y, edge ? BLACK : dx <= 4 ? WHITE : (bayer[y & 3][(lx + dx) & 3] < 10 ? BLACK : WHITE));
        }
      }
      for (let dx = -3; dx <= 12; dx++) { plot(lx + dx, 135, BLACK); plot(lx + dx, 136, BLACK); }
    }

    // 2. Wooden board frame & horizontal plank backing (x=25..130, y=41..104)
    for (let y = 41; y <= 104; y++) {
      for (let x = 25; x <= 130; x++) {
        const bv = bayer[y & 3][x & 3];
        const outer = x <= 26 || x >= 129 || y <= 42 || y >= 103;
        if (outer) { plot(x, y, BLACK); continue; }
        const inFrame = x <= 33 || x >= 122 || y <= 49 || y >= 96;
        if (inFrame) {
          if (x === 33 || x === 122 || y === 49 || y === 96) { plot(x, y, BLACK); continue; }
          let dens = y <= 47 ? 2.5 : y >= 98 ? 11.5 : (x <= 31 ? 3 : 8);
          if (y >= 43 && y <= 48 && Math.abs(x - sheenX) < 11) {
            dens = Math.abs(x - sheenX) < 5 ? 0 : 1.5;
          }
          plot(x, y, bv < dens ? BLACK : WHITE);
        } else {
          // Horizontal wood plank cork backing
          const seam = (y % 11 === 0);
          plot(x, y, seam ? BLACK : (bv < 8.5 ? BLACK : WHITE));
        }
      }
    }

    // 3. Static posted flyers (white & lightly stippled pale yellow, NO text!)
    const notes = [
      [41, 55, 28, 19, false],
      [76, 53, 23, 21, true],
      [103, 57, 15, 16, false],
      [43, 78, 25, 16, true]
    ];
    for (const [nx, ny, nw, nh, isYel] of notes) {
      for (let dy = 0; dy < nh; dy++) {
        for (let dx = 0; dx < nw; dx++) {
          const edge = dx === 0 || dx === nw - 1 || dy === 0 || dy === nh - 1;
          if (edge) { plot(nx + dx, ny + dy, BLACK); continue; }
          const dens = dy >= nh - 3 ? 6.5 : isYel ? 2.2 : 0;
          plot(nx + dx, ny + dy, bayer[(ny + dy) & 3][(nx + dx) & 3] < dens ? BLACK : WHITE);
        }
      }
      // Small pin head
      const px = nx + (nw >> 1), py = ny + 3;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(px + i, py + j, (i === 0 && j === 0 && isYel) ? WHITE : BLACK);
    }

    // Bottom-right curling flyer (x=80..111, y=76..94)
    const rx = 80, ry = 76, rw = 31, rh = 19;
    const cAmt = Math.round(curl);
    for (let dy = 0; dy < rh; dy++) {
      for (let dx = 0; dx < rw; dx++) {
        const fold = (dx - (rw - 1 - cAmt)) + (dy - (rh - 1 - cAmt));
        const px = rx + dx, py = ry + dy;
        if (fold > 2) {
          if (dx >= rw - 2 && dy >= rh - 2) continue;
          plot(px, py, BLACK); // dark shadow behind curled corner
        } else if (cAmt >= 2 && fold >= 0) {
          plot(px, py, fold === 0 || fold === 2 ? BLACK : (bayer[py & 3][px & 3] < 4 ? BLACK : WHITE));
        } else {
          const edge = dx === 0 || dy === 0 || dx === rw - 1 || dy === rh - 1;
          plot(px, py, edge ? BLACK : (dy >= rh - 3 ? (bayer[py & 3][px & 3] < 5 ? BLACK : WHITE) : WHITE));
        }
      }
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(rx + 15 + i, ry + 3 + j, BLACK);

    // 4. Pitched ceramic tile gable roof capping the board (y=20..41)
    for (let y = 20; y <= 41; y++) {
      const f = (y - 20) / 21;
      const x0 = Math.round(32 - f * 14);
      const x1 = Math.round(123 + f * 14);
      for (let x = x0; x <= x1; x++) {
        const edge = x <= x0 + 1 || x >= x1 - 1 || y <= 21 || y >= 40;
        if (edge) { plot(x, y, BLACK); continue; }
        const tileRib = (x % 9 < 2);
        const ridge = y <= 24;
        const eave = y >= 37;
        const dens = eave ? 13 : ridge ? 1.5 : tileRib ? 14 : (y < 30 ? 4.5 : 8.5);
        plot(x, y, bayer[y & 3][x & 3] < dens ? BLACK : WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bulletin_board_mono;
},
function(){
const bronze_statue_mono = (() => {
  // 広場の銅像 12fps・48コマ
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

  // Crisp heroic statue silhouette faithful to bronze_statue_16bit (spans y=19..136)
  // 0=empty, 1=ink outline, 2=patina shade(0..15)
  const mask = new Uint8Array(S * S);
  const shade = new Uint8Array(S * S);

  function setM(x, y, dens) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    const idx = iy * S + ix;
    mask[idx] = 2;
    shade[idx] = Math.max(0, Math.min(15, Math.round(dens)));
  }
  function fillPoly(pts, densFn) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px; if (px > maxX) maxX = px;
      if (py < minY) minY = py; if (py > maxY) maxY = py;
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let ins = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) setM(x, y, densFn(x, y));
      }
    }
  }
  function fillSeg(x0, y0, x1, y1, r0, r1, densFn) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const f = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      const r = r0 + (r1 - r0) * f;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setM(cx + dx, cy + dy, densFn(cx + dx, cy + dy, dx, dy));
      }
    }
  }
  function carveLine(x0, y0, x1, y1, w = 1) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const f = i / Math.max(1, steps);
      const cx = Math.round(x0 + (x1 - x0) * f), cy = Math.round(y0 + (y1 - y0) * f);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const idx = (cy + dy) * S + (cx + dx);
        if (mask[idx] === 2) mask[idx] = 1;
      }
    }
  }

  // Sweeping verdigris cloak billowing left behind torso
  fillPoly([[66, 56], [83, 57], [70, 90], [49, 86], [54, 70]], (x, y) => {
    const fold = Math.sin((x - 50) * 0.42 + (y - 60) * 0.14) * 3.8;
    return 9.2 + fold + (y > 80 ? 2 : 0);
  });

  // Two clearly separated sturdy legs & armored greaves + flanged boots
  fillPoly([[62, 77], [71, 77], [70, 95], [61, 95]], (x) => x < 65 ? 4.5 : 10.5);
  fillPoly([[76, 77], [85, 77], [86, 95], [77, 95]], (x) => x < 80 ? 4.5 : 10.5);
  fillPoly([[57, 94], [71, 94], [71, 99], [57, 99]], (x, y) => y < 96 ? 3 : 9.5);
  fillPoly([[76, 94], [90, 94], [90, 99], [76, 99]], (x, y) => y < 96 ? 3 : 9.5);

  // Armored skirt/tunic, waist belt & sculpted breastplate torso
  fillPoly([[61, 56], [84, 56], [86, 78], [60, 78]], (x, y) => {
    const lit = (84 - x) * 0.18 + (78 - y) * 0.08;
    return 9.5 - lit;
  });
  // Left bent arm resting firmly on hip
  fillSeg(62, 57, 56, 66, 3.6, 3.2, (x, y, dx) => dx < 0 ? 3.5 : 9.5);
  fillSeg(56, 66, 62, 73, 3.1, 2.8, (x, y, dx) => dx < 0 ? 4 : 9.5);
  // Raised right heroic arm thrusting skyward
  fillSeg(82, 57, 92, 47, 3.8, 3.0, (x, y, dx, dy) => dy < 0 ? 3.2 : 9.0);
  // Shoulder pauldrons
  fillSeg(63, 56, 64, 56, 4.8, 4.8, (x, y, dx, dy) => dy < -1 ? 2 : 8.5);
  fillSeg(82, 56, 83, 56, 5.2, 5.2, (x, y, dx, dy) => dy < -1 ? 2 : 8.5);
  // Crisp sculpted helmet head + visor + crest plume
  fillSeg(72, 46, 72, 49, 6.2, 5.8, (x, y, dx, dy) => (dx < -1 && dy < 0) ? 2.5 : (dx > 2 ? 11.5 : 6.5));
  fillPoly([[66, 39], [77, 38], [80, 44], [65, 43]], (x, y) => y < 41 ? 2.5 : 8.5);
  // Sword crossguard & pommel
  fillSeg(86, 42, 98, 50, 2.0, 2.0, () => 10.5);
  fillSeg(89, 50, 92, 47, 2.2, 2.2, () => 6.0);
  // Sharp slender raised sword blade angling cleanly toward (114, 21)
  fillPoly([[92, 45], [96, 47], [116, 23], [114, 21]], (x, y) => ((x - y) > 71 ? 0.5 : 5.5));

  // Hand-engraved internal ink separations for unmistakable figure clarity
  carveLine(61, 70, 84, 70, 2); // waist belt line
  carveLine(73, 78, 73, 95, 2); // gap separating legs
  carveLine(68, 45, 77, 45, 2); // helmet visor slit
  carveLine(65, 56, 61, 76, 1); // cloak fold edge
  carveLine(94, 46, 114, 23, 1); // sword blade center ridge

  // Crisp 2px outer ink contour
  const finalMask = new Uint8Array(mask);
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const idx = y * S + x;
      if (mask[idx]) continue;
      let hit = false;
      for (let dy = -2; dy <= 2 && !hit; dy++) {
        for (let dx = -2; dx <= 2 && !hit; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2 && mask[(y + dy) * S + (x + dx)] === 2) hit = true;
        }
      }
      if (hit) finalMask[idx] = 1;
    }
  }

  // Tiered classical stone plinth (y=99..136)
  const ped = new Uint32Array(S * S);
  for (let y = 99; y <= 136; y++) {
    let x0 = 51, x1 = 101;
    if (y <= 106) { x0 = 44; x1 = 108; }
    else if (y >= 127) { x0 = 39; x1 = 113; }
    for (let x = x0; x <= x1; x++) {
      const edge = x <= x0 + 1 || x >= x1 - 1 || y <= 100 || y >= 135 || y === 106 || y === 127;
      if (edge) { ped[y * S + x] = BLACK; continue; }
      const dens = (y <= 103 || y === 128 || x <= x0 + 5) ? 2 : (y >= 132 || x >= x1 - 5) ? 10.5 : 5.5;
      ped[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
    }
  }
  for (let y = 112; y <= 121; y++) {
    for (let x = 63; x <= 89; x++) {
      const edge = x === 63 || x === 89 || y === 112 || y === 121;
      ped[y * S + x] = edge ? BLACK : (y <= 114 || x <= 65 ? WHITE : (bayer[y & 3][x & 3] < 9.5 ? BLACK : WHITE));
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = 40 + ((t + 14) % N) / N * 140;
    data.set(ped);

    for (let y = 18; y <= 101; y++) {
      for (let x = 44; x <= 122; x++) {
        const idx = y * S + x;
        const m = finalMask[idx];
        if (!m) continue;
        if (m === 1) { data[idx] = BLACK; continue; }
        const dp = x + y * 0.65 - sheenPos;
        let dens = shade[idx];
        if (Math.abs(dp) < 4.5) dens = 0;
        else if (Math.abs(dp - 7) < 2.8) dens = Math.max(0, dens - 4);
        data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Sharp 4-point twinkling gleam right on raised sword tip (x=115, y=22)
    const gt = (t + 4) % 24;
    if (gt < 12) {
      const r = gt < 4 ? 3 : gt < 8 ? 7 : 5;
      const sx = 115, sy = 22;
      for (let i = -r - 1; i <= r + 1; i++) {
        plot(sx + i, sy - 1, BLACK); plot(sx + i, sy + 1, BLACK);
        plot(sx - 1, sy + i, BLACK); plot(sx + 1, sy + i, BLACK);
      }
      for (let i = -r; i <= r; i++) {
        plot(sx + i, sy, WHITE);
        plot(sx, sy + i, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bronze_statue_mono;
},
function(){
const brick_flowerbed_mono = (() => {
  // レンガの花壇 12fps・48コマ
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

  // Planter spans x=18..137 (w=120 -> 76.9% occ), flowers reach y~44
  const X0 = 18, X1 = 137, TY0 = 64, TY1 = 101, SY1 = 128;

  function insideBed(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    return !((x <= X0 + 2 || x >= X1 - 2) && (y <= TY0 + 2 || y >= SY1 - 2));
  }

  const base = new Uint32Array(S * S);
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideBed(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideBed(x - d, y) || !insideBed(x + d, y) || !insideBed(x, y - d) || !insideBed(x, y + d)) edge = true;
      }
      if (edge) { base[idx] = BLACK; continue; }
      const bv = bayer[y & 3][x & 3];

      if (y <= TY1) {
        const isRim = x <= X0 + 8 || x >= X1 - 8 || y <= TY0 + 6 || y >= TY1 - 6;
        if (isRim) {
          const seam = ((x % 18 < 2) && (y <= TY0 + 6 || y >= TY1 - 6)) || ((y % 14 < 2) && (x <= X0 + 8 || x >= X1 - 8));
          const dens = seam ? 16 : (y <= TY0 + 3 || y >= TY1 - 4 ? 2.5 : 7);
          base[idx] = bv < dens ? BLACK : WHITE;
        } else {
          // Dark crumbly stippled soil
          const clump = (x * 7 + y * 13) % 11;
          base[idx] = bv < (clump < 4 ? 14 : 11) ? BLACK : WHITE;
        }
      } else {
        const dy = y - TY1;
        const row = Math.floor(dy / 11);
        const off = (row & 1) ? 9 : 0;
        const mortar = (dy % 11 < 2) || ((x + off) % 18 < 2);
        const dens = mortar ? 16 : dy <= 4 ? 3 : dy >= 21 ? 12 : 8;
        base[idx] = bv < dens ? BLACK : WHITE;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  // kind: 0=white bloom, 1=stippled yellow bloom, 2=dark shaded red bloom
  const flowers = [
    [39, 69, 2], [58, 78, 1], [76, 67, 0], [96, 76, 2],
    [115, 69, 1], [51, 60, 0], [88, 58, 2], [106, 60, 0]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.max(0, Math.sin(ph)) * 3.0);
    data.set(base);

    // Lush stippled foliage bed backing
    for (const [fx, fy] of flowers) {
      const lx = fx + (sway > 1 ? 1 : 0);
      for (let dy = -8; dy <= 9; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const dist = Math.hypot(dx, dy * 1.1);
          if (dist <= 7.8 && fy + dy < 88) {
            const px = lx + dx, py = fy + dy + 5;
            if (dist > 6.4) plot(px, py, BLACK);
            else plot(px, py, bayer[py & 3][px & 3] < (dy > 2 ? 12.5 : dy < -2 ? 4.5 : 8.5) ? BLACK : WHITE);
          }
        }
      }
    }

    // Eight swaying blossoms with distinct 1-bit tonal petals
    for (let i = 0; i < flowers.length; i++) {
      const [fx, fy, kind] = flowers[i];
      const sw = Math.round(Math.max(0, Math.sin(ph - i * 0.3)) * 3.5);
      const px = fx + sw, py = fy;
      // Stem
      for (let k = 4; k <= 10; k++) {
        plot(fx + Math.round(sw * (1 - k / 12)), py + k, BLACK);
      }
      // 5 distinct petal circles + crisp outer rim + dot center
      const pDens = kind === 0 ? 0.5 : kind === 1 ? 4.0 : 10.5;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const r = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          const petalR = 4.6 + Math.cos(ang * 5) * 1.5;
          if (r <= petalR) {
            if (r > petalR - 1.2) plot(px + dx, py + dy, BLACK);
            else if (r <= 1.8) plot(px + dx, py + dy, kind === 2 ? WHITE : BLACK);
            else plot(px + dx, py + dy, bayer[(py + dy) & 3][(px + dx) & 3] < pDens ? BLACK : WHITE);
          }
        }
      }
    }

    // Single fluttering flower petal drifting upward & right
    const pt = (t + 12) % N;
    if (pt < 42) {
      const ppx = Math.round(85 + (pt / N) * 40);
      const ppy = Math.round(57 - Math.sin((pt / N) * Math.PI) * 28 + Math.sin(ph * 3) * 3.0);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) {
          plot(ppx + dx, ppy + dy, (Math.abs(dx) + Math.abs(dy) === 2) ? BLACK : WHITE);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brick_flowerbed_mono;
},
function(){
const iron_arch_gate_mono = (() => {
  // 鉄のアーチ門 12fps・48コマ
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

  // Gate spans x=18..137, y=18..136 (120x119 -> 76.9% occ)
  const cx = 77.5;
  const base = new Uint32Array(S * S);

  function putB(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) base[y * S + x] = col;
  }

  // 1. Flanking stone pillars (left x=21..39, right x=116..134, y=60..136)
  for (const [px0, px1] of [[21, 39], [116, 134]]) {
    for (let y = 60; y <= 136; y++) {
      const cap = y <= 67;
      const x0 = cap ? px0 - 3 : px0;
      const x1 = cap ? px1 + 3 : px1;
      for (let x = x0; x <= x1; x++) {
        const edge = x <= x0 + 1 || x >= x1 - 1 || y <= 61 || y >= 135;
        if (edge) { putB(x, y, BLACK); continue; }
        const mortar = (y === 67 || y === 88 || y === 108 || y === 127);
        if (mortar) { putB(x, y, BLACK); continue; }
        const dens = (x <= x0 + 5 || y <= 64) ? 2 : x >= x1 - 5 ? 11.5 : 6.5;
        putB(x, y, bayer[y & 3][x & 3] < dens ? BLACK : WHITE);
      }
    }
    // Stone ball finial atop each pillar
    const pc = (px0 + px1) >> 1;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.2) {
          putB(pc + dx, 53 + dy, d > 4.6 ? BLACK : (dx < -1 && dy < -1 ? WHITE : (bayer[(53 + dy) & 3][(pc + dx) & 3] < 8 ? BLACK : WHITE)));
        }
      }
    }
  }

  // 2. Ornate wrought-iron arch spanning pillar to pillar (clean concentric rails!)
  for (let a = 0; a <= 180; a += 0.35) {
    const rad = (a * Math.PI) / 180;
    for (const r of [43.5, 52.5]) {
      const x = Math.round(cx + Math.cos(rad) * r);
      const y = Math.round(80 - Math.sin(rad) * (r * 0.85));
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        putB(x + dx, y + dy, BLACK);
      }
    }
    const mx = Math.round(cx + Math.cos(rad) * 48.0);
    const my = Math.round(80 - Math.sin(rad) * (48.0 * 0.85));
    putB(mx, my, (Math.floor(a / 6) & 1) ? WHITE : BLACK);
  }
  for (let a = 9; a < 180; a += 18) {
    const rad = (a * Math.PI) / 180;
    const rx = Math.round(cx + Math.cos(rad) * 48.0);
    const ry = Math.round(80 - Math.sin(rad) * (48.0 * 0.85));
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.1 && d >= 1.5) putB(rx + dx, ry + dy, BLACK);
      else if (d < 1.5) putB(rx + dx, ry + dy, WHITE);
    }
  }

  // Apex decorative spearhead finial (x=74..81, y=20..36)
  for (let y = 20; y <= 36; y++) {
    const hw = y <= 21 ? 1 : y <= 27 ? 3 : y <= 30 ? 5 : 2;
    for (let dx = -hw; dx <= hw; dx++) {
      const edge = Math.abs(dx) >= hw - 0 || y === 20;
      putB(Math.round(cx) + dx, y, edge ? BLACK : (dx < 0 ? WHITE : (bayer[y & 3][(78 + dx) & 3] < 4 ? BLACK : WHITE)));
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const gapShift = Math.round(Math.sin(ph) * 4.5);
    data.set(base);

    // Central twin swinging wrought-iron low gate doors
    const doors = [
      [43, 74 - Math.max(0, gapShift)],
      [81 + Math.max(0, gapShift), 112]
    ];
    for (const [dx0, dx1] of doors) {
      for (let y = 85; y <= 132; y++) {
        const horiz = (y >= 89 && y <= 92) || (y >= 110 && y <= 112) || (y >= 129 && y <= 132);
        for (let x = dx0; x <= dx1; x++) {
          const isBar = (x <= dx0 + 2 || x >= dx1 - 2 || (x - dx0) % 9 <= 2);
          if (horiz) {
            plot(x, y, (y === 90 || y === 111) ? WHITE : BLACK);
          } else if (isBar) {
            if (y <= 87) {
              const mid = (x === dx0 + 1 || x === dx1 - 1 || (x - dx0) % 9 === 1);
              if (mid) plot(x, y, WHITE);
              else plot(x, y, BLACK);
            } else {
              const hi = (x === dx0 + 1 || (x - dx0) % 9 === 1);
              plot(x, y, hi ? WHITE : BLACK);
            }
          }
        }
      }
      // Small scroll dot inside center door panel
      const mx = (dx0 + dx1) >> 1;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.2 && d >= 1.4) plot(mx + dx, 100 + dy, BLACK);
        else if (d < 1.4) plot(mx + dx, 100 + dy, WHITE);
      }
    }

    // Crisp star glint flashing on top apex spearhead
    const gt = t % 24;
    if (gt < 10) {
      const r = gt < 3 ? 3 : gt < 7 ? 7 : 5;
      for (let i = -r - 1; i <= r + 1; i++) {
        plot(78 + i, 20 - 1, BLACK); plot(78 + i, 20 + 1, BLACK);
        plot(78 - 1, 20 + i, BLACK); plot(78 + 1, 20 + i, BLACK);
      }
      for (let i = -r; i <= r; i++) {
        plot(78 + i, 20, WHITE);
        plot(78, 20 + i, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iron_arch_gate_mono;
}
]);
