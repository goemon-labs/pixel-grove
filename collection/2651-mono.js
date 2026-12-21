window.pixelBatch("2651-mono",[
function(){
const lava_floor_mono = (() => {
  // 溶岩の床 12fps・48コマ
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

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Tile bounds: 120x101 (occ 76.9%)
  const X0 = 18, X1 = 137, TY0 = 28, TY1 = 106, SY1 = 128;
  const cx = 77.5, cy = 67;

  const seeds = [
    [34, 41], [63, 36], [96, 39], [122, 46],
    [32, 69], [59, 62], [94, 67], [123, 73],
    [41, 94], [71, 95], [106, 92], [79, 51]
  ];

  // 0=empty, 1=out, 2=rock, 3=lava, 4=side, 5=lavaRim
  const baseType = new Uint8Array(S * S);
  const rockShade = new Uint8Array(S * S); // 0..16 density
  const lavaHot = new Float32Array(S * S);
  const sideLava = new Uint8Array(S * S);

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    if (tl < 6 || tr < 6 || bl < 6 || br < 6) return false;
    if (y >= 54 && y <= 57 && (x === X0 || x === X1)) return false;
    if (y >= 86 && y <= 88 && x === X0) return false;
    return true;
  }

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideSlab(x - d, y) || !insideSlab(x + d, y) || !insideSlab(x, y - d) || !insideSlab(x, y + d)) edge = true;
      }
      if (edge) { baseType[idx] = 1; continue; }

      if (y <= TY1) {
        let d1 = 999, d2 = 999, id1 = 0;
        const warp = Math.sin(x * 0.16 + y * 0.11) * 2.5 + Math.cos(x * 0.09 - y * 0.18) * 1.4;
        for (let i = 0; i < seeds.length; i++) {
          const sx = seeds[i][0], sy = seeds[i][1];
          const dist = Math.hypot((x - sx) * 0.92, (y - sy) * 1.15) + warp * 0.35;
          if (dist < d1) { d2 = d1; d1 = dist; id1 = i; }
          else if (dist < d2) d2 = dist;
        }
        const gap = d2 - d1;
        const cDist = Math.hypot((x - cx) * 0.85, (y - cy) * 1.25) + Math.sin(x * 0.25 - y * 0.2) * 0.9;
        if (cDist < 14.5 || gap < 5.0) {
          baseType[idx] = 3;
          const hotVal = cDist < 14.5 ? (14.5 - cDist) / 14.5 : (5.0 - gap) / 5.0;
          lavaHot[idx] = Math.min(1, hotVal * 1.18);
        } else if (gap < 8.4 || cDist < 17.6) {
          baseType[idx] = 5;
          rockShade[idx] = 7 + (id1 & 1);
        } else {
          baseType[idx] = 2;
          const n = hash2(x >> 1, y >> 1);
          // Woodcut dark basalt plates with engraved hatching and crisp bevel lip
          const hatch = ((x + y) % 5 === 0) ? 2.5 : ((x - y + 200) % 7 === 0 && (id1 & 1)) ? 1.5 : 0;
          let dens = 11.4 + hatch + (n - 0.5) * 2.2;
          if (y < TY0 + 7 || y > TY1 - 3) dens -= 3.2; // crisp top/front lit lip
          if (gap < 11.0 && gap >= 8.4) dens = 14.5; // dark scorched crack rim
          rockShade[idx] = Math.max(4, Math.min(16, Math.round(dens)));
        }
      } else {
        baseType[idx] = 4;
        const v1 = Math.abs(x - 50 - Math.sin(y * 0.22) * 2.8) < 2.6;
        const v2 = Math.abs(x - 97 + Math.cos(y * 0.18) * 2.4) < 2.4;
        if ((v1 && y < SY1 - 4) || (v2 && y < SY1 - 7)) sideLava[idx] = 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const pulse2 = 0.5 + 0.5 * Math.sin(ph * 2 - 0.8);
    data.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const tp = baseType[idx];
        if (tp === 0) continue;
        const bv = bayer[y & 3][x & 3];
        if (tp === 1) {
          data[idx] = BLACK;
        } else if (tp === 2) {
          let dens = rockShade[idx];
          if (y >= TY1 - 2) dens = 4;
          else if (y === TY1 - 3) dens = 14;
          data[idx] = bv < dens ? BLACK : WHITE;
        } else if (tp === 5) {
          // Rim glow reflected off rock edges
          const d = 8.8 - pulse * 3.0 + ((x + y) % 3 === 0 ? 1.5 : 0);
          data[idx] = bv < d ? BLACK : WHITE;
        } else if (tp === 3) {
          // Crisp molten lava: glowing white core, dithered fiery borders
          const wave = Math.sin(x * 0.21 + y * 0.14 - ph) * 0.5 + 0.5;
          const hot = lavaHot[idx] * 0.65 + pulse * 0.22 + wave * 0.13;
          const blackDens = hot > 0.68 ? 0 : hot > 0.42 ? 2.5 : hot > 0.22 ? 6.5 : 10.5;
          data[idx] = bv < blackDens ? BLACK : WHITE;
        } else {
          if (sideLava[idx]) {
            const band = (y + Math.floor(t * 0.5)) % 7 < 4;
            data[idx] = band || bv < 4 ? WHITE : BLACK;
          } else {
            const dy = y - TY1;
            const crk = ((x * 3 + y * 7) % 23 === 0) || (dy === 1);
            const dens = crk ? 16 : (dy < 5 ? 10 : dy > 16 ? 15 : ((x % 4 === 0) ? 14 : 12));
            data[idx] = bv < dens ? BLACK : WHITE;
          }
        }
      }
    }

    // Central swelling & popping magma dome bubble (offset so frame 0 shows mid-bubble)
    const bt = (t + 18) % N;
    const bcx = 78, bcy = 67;
    if (bt < 30) {
      const r = bt < 22 ? 3 + (bt / 22) * 8.5 : 11.5 + (bt - 22) * 0.5;
      const ri = Math.ceil(r) + 1;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.hypot(dx, dy * 1.15);
          if (dist <= r) {
            if (dist >= r - 2.0) plot(bcx + dx, bcy + dy, BLACK);
            else if (dx < -r * 0.15 && dy < -r * 0.1 && dist < r * 0.68) plot(bcx + dx, bcy + dy, WHITE);
            else if (dx > r * 0.15 && dy > r * 0.15 && bayer[(bcy + dy) & 3][(bcx + dx) & 3] < 6) plot(bcx + dx, bcy + dy, BLACK);
            else plot(bcx + dx, bcy + dy, WHITE);
          }
        }
      }
    } else if (bt < 42) {
      const pt = bt - 30;
      const rr = 7 + pt * 1.1;
      const ri = Math.ceil(rr) + 2;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.hypot(dx, dy * 1.15);
          const ad = Math.abs(dist - rr);
          if (ad < 1.3) plot(bcx + dx, bcy + dy, WHITE);
          else if (ad < 2.5) plot(bcx + dx, bcy + dy, BLACK);
        }
      }
      if (pt < 10) {
        const dropOff = Math.round(pt * 1.6);
        const dropUp = Math.round(pt * 2.5 - pt * pt * 0.25);
        for (const [ox, oy] of [[-5 - dropOff, -dropUp], [5 + dropOff, -dropUp - 2], [0, -dropUp - 5]]) {
          for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(bcx + ox + i, bcy + oy + j, (i === 0 && j === 0) ? WHITE : BLACK);
        }
      }
    }

    // Secondary flickering hot sparks along cracks
    if (pulse2 > 0.55) {
      const sy1 = 50 - Math.round(pulse2 * 5);
      plot(46, sy1, WHITE); plot(47, sy1, WHITE); plot(46, sy1 - 1, BLACK);
      const sy2 = 82 - Math.round(pulse * 5);
      plot(108, sy2, WHITE); plot(109, sy2, WHITE); plot(108, sy2 + 1, BLACK);
    }

    // Side drip ember
    const et = (t + 8) % 24;
    if (et < 10) {
      const ey = TY1 + 3 + Math.round(et * 1.7);
      plot(50, ey, WHITE); plot(51, ey, WHITE); plot(50, ey + 1, WHITE);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lava_floor_mono;
},
function(){
const poison_swamp_mono = (() => {
  // 毒沼の床 12fps・48コマ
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

  // Tile bounds: 120x97 + rising mist staying inside y>=18 (occ ~77%)
  const X0 = 18, X1 = 137, TY0 = 34, TY1 = 108, SY1 = 131;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 7 && tr >= 7 && bl >= 7 && br >= 7;
  }

  function isBank(x, y) {
    const wave = Math.sin(x * 0.13) * 3.8 + Math.cos(y * 0.15) * 3.4;
    const distEdge = Math.min(x - X0, X1 - x, y - TY0, TY1 - y);
    return distEdge + wave * 0.45 < 10.5;
  }

  // 0=empty, 1=out, 2=bank, 3=pool, 4=bankEdge, 5=wall
  const mask = new Uint8Array(S * S);
  const drip = new Uint8Array(S * S);

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideSlab(x - d, y) || !insideSlab(x + d, y) || !insideSlab(x, y - d) || !insideSlab(x, y + d)) edge = true;
      }
      if (edge) { mask[idx] = 1; continue; }
      if (y <= TY1) {
        if (isBank(x, y)) mask[idx] = 2;
        else if (isBank(x, y - 2) || isBank(x, y - 1)) mask[idx] = 4;
        else mask[idx] = 3;
      } else {
        mask[idx] = 5;
        if ((Math.abs(x - 41) <= 1 && y < TY1 + 14) ||
            (Math.abs(x - 78) <= 2 && y < TY1 + 18) ||
            (Math.abs(x - 110) <= 1 && y < TY1 + 12)) {
          drip[idx] = 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  const bubbles = [
    [50, 62, 0],
    [101, 78, 16],
    [66, 90, 32]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const m = mask[idx];
        if (!m) continue;
        const bv = bayer[y & 3][x & 3];
        if (m === 1 || m === 4) {
          data[idx] = BLACK;
        } else if (m === 2) {
          // Muddy textured rocky bank with woodcut stipple & crisp upper rim
          const grit = ((x * 5 + y * 9) % 13 < 3) ? 3 : 0;
          const dens = y < TY0 + 8 ? 4 + grit : y >= TY1 - 2 ? 3 : 7.5 + grit + ((y % 5 === 0) ? 2 : 0);
          data[idx] = bv < dens ? BLACK : WHITE;
        } else if (m === 3) {
          // Swirling viscous sludge: bright white ribbons weaving through dark hatched muck
          const s1 = Math.sin(x * 0.1 + y * 0.065 + ph);
          const s2 = Math.cos(x * 0.075 - y * 0.12 - ph);
          const v = s1 + s2;
          let dens;
          if (v > 0.96) dens = 0.5;
          else if (v > 0.42) dens = 3.0;
          else if (v > -0.1) dens = 7.5 + ((y & 1) ? 1.5 : -1.5);
          else if (v > -0.8) dens = 11.2;
          else dens = 14.0;
          data[idx] = bv < dens ? BLACK : WHITE;
        } else {
          if (drip[idx]) {
            const hi = ((y + Math.floor(t / 4)) % 6) < 4;
            data[idx] = hi ? WHITE : BLACK;
          } else {
            const dy = y - TY1;
            const dens = dy <= 2 ? 16 : dy > 18 ? 15 : 10 + ((x % 5 === 0) ? 3 : 0);
            data[idx] = bv < dens ? BLACK : WHITE;
          }
        }
      }
    }

    // Three sequential swelling & popping bubbles
    for (const [bx, by, delay] of bubbles) {
      const bt = (t + N - delay) % N;
      if (bt < 20) {
        const grow = bt < 14 ? bt / 14 : 1 + (bt - 14) * 0.08;
        const r = 3 + grow * 7.2;
        const ri = Math.ceil(r) + 1;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const dist = Math.hypot(dx, dy * 1.15);
            if (dist <= r) {
              if (dist >= r - 2.0) plot(bx + dx, by + dy, BLACK);
              else if (dx <= -1 && dy <= -1 && dist < r * 0.68) plot(bx + dx, by + dy, WHITE);
              else if (bayer[(by + dy) & 3][(bx + dx) & 3] < (dist < r * 0.65 ? 6 : 11)) plot(bx + dx, by + dy, BLACK);
              else plot(bx + dx, by + dy, WHITE);
            }
          }
        }
      } else if (bt < 29) {
        const pt = bt - 20;
        const rr = 6 + pt * 1.2;
        const ri = Math.ceil(rr) + 2;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const dist = Math.hypot(dx, dy * 1.2);
            const ad = Math.abs(dist - rr);
            if (ad < 1.2) plot(bx + dx, by + dy, WHITE);
            else if (ad < 2.4) plot(bx + dx, by + dy, BLACK);
          }
        }
      }
    }

    // Thin drifting sheer mist ribbons rising gently
    for (let i = 0; i < 3; i++) {
      const mt = (t + i * 16) % N;
      const my = Math.round(78 - (mt / N) * 50);
      const mx = Math.round(44 + i * 33 + Math.sin(ph + i * 2) * 6);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -14; dx <= 14; dx++) {
          const w = 1 - (dx * dx) / 196 - (dy * dy) / 10;
          if (w <= 0) continue;
          const px = mx + dx, py = my + dy;
          if (mt < 42 && ((px + py) & 1) === 0 && (w > 0.30 || (px & 1) === 0)) {
            plot(px, py, w > 0.55 ? WHITE : BLACK);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return poison_swamp_mono;
},
function(){
const ice_floor_mono = (() => {
  // 氷の床 12fps・48コマ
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

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  const crackCore = new Uint8Array(S * S);
  const crackRim = new Uint8Array(S * S);
  function drawCrack(x0, y0, x1, y1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) continue;
      crackCore[y * S + x] = 1;
      crackCore[y * S + x + 1] = 1;
      crackRim[(y + 1) * S + x] = 1;
      crackRim[(y - 1) * S + x] = 1;
    }
  }
  drawCrack(34, 48, 55, 60); drawCrack(55, 60, 64, 76); drawCrack(55, 60, 76, 55);
  drawCrack(96, 41, 106, 57); drawCrack(106, 57, 122, 64); drawCrack(106, 57, 94, 71);
  drawCrack(44, 87, 60, 96); drawCrack(85, 83, 101, 94);

  const crystals = [
    [50, 55], [87, 67], [64, 85]
  ];

  // 0=empty, 1=out, 2=top, 3=side
  const baseType = new Uint8Array(S * S);
  const baseDens = new Uint8Array(S * S);

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideSlab(x - d, y) || !insideSlab(x + d, y) || !insideSlab(x, y - d) || !insideSlab(x, y + d)) edge = true;
      }
      if (edge) { baseType[idx] = 1; continue; }
      if (y <= TY1) {
        baseType[idx] = 2;
        const diag = ((x - X0) * 0.55 + (y - TY0) * 0.75) / 125;
        let dens = diag < 0.25 ? 1.2 : diag < 0.6 ? 3.5 + (diag - 0.25) * 6 : 6.0 + (diag - 0.6) * 5;
        // Subtle crisp frost edge bands
        if (y <= TY0 + 4 || y >= TY1 - 2) dens = 0;
        else if (y === TY1 - 3) dens = 11;
        else if (x <= X0 + 4) dens = 1;
        // Embedded deep diamond crystal facets
        for (const [cx, cy] of crystals) {
          const dist = Math.abs(x - cx) + Math.abs(y - cy) * 1.1;
          if (dist < 9) dens = (x < cx && y < cy) ? 1 : 3.2;
          else if (dist < 13) dens = Math.max(dens, 7.5);
        }
        // Subtle diagonal engraved glass lines
        if (((x - y + 300) % 23 === 0) && dens > 2 && dens < 7) dens += 2.2;
        baseDens[idx] = Math.max(0, Math.min(16, Math.round(dens)));
      } else {
        baseType[idx] = 3;
        const dy = y - TY1;
        const stripe = (x + dy * 2) % 34;
        let dens = dy <= 5 ? 4 : dy >= 15 ? 10 : 7;
        if (dy <= 2) dens = 0;
        else if (stripe < 4) dens = 1;
        else if (stripe === 4) dens = 12;
        if (dy === 17 && x % 7 === 0) dens = 14;
        baseDens[idx] = dens;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    if (r >= 4) {
      plot(cx - 1, cy - 1, WHITE); plot(cx + 1, cy - 1, WHITE);
      plot(cx - 1, cy + 1, WHITE); plot(cx + 1, cy + 1, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = ((t + 16) % N) / N * 246 - 40;
    data.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const tp = baseType[idx];
        if (!tp) continue;
        if (tp === 1) { data[idx] = BLACK; continue; }

        if (tp === 2) {
          const dp = (x - X0) + (y - TY0) * 0.8 - sheenPos;
          if (Math.abs(dp) < 6.8 || Math.abs(dp - 12) < 2.6) {
            data[idx] = WHITE;
          } else if (crackCore[idx]) {
            data[idx] = WHITE;
          } else if (crackRim[idx]) {
            data[idx] = BLACK;
          } else {
            data[idx] = bayer[y & 3][x & 3] < baseDens[idx] ? BLACK : WHITE;
          }
        } else {
          data[idx] = bayer[y & 3][x & 3] < baseDens[idx] ? BLACK : WHITE;
        }
      }
    }

    for (const [cx, cy] of crystals) {
      const hitPos = (cx - X0) + (cy - TY0) * 0.8;
      const delta = Math.abs(sheenPos - hitPos);
      if (delta < 30) {
        const r = delta < 9 ? 7 : delta < 19 ? 5 : 3;
        sparkle(cx, cy, r);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ice_floor_mono;
},
function(){
const snowfield_tile_mono = (() => {
  // 雪原のタイル 12fps・48コマ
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

  // Tile bounds: 120x99 (occ 76.9%)
  const X0 = 18, X1 = 137, TY0 = 30, TY1 = 106, SY1 = 128;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = Math.hypot(Math.max(0, X0 + 11 - x), Math.max(0, TY0 + 9 - y));
    const tr = Math.hypot(Math.max(0, x - (X1 - 11)), Math.max(0, TY0 + 9 - y));
    const bl = Math.hypot(Math.max(0, X0 + 10 - x), Math.max(0, y - (SY1 - 10)));
    const br = Math.hypot(Math.max(0, x - (X1 - 10)), Math.max(0, y - (SY1 - 10)));
    return tl <= 11.5 && tr <= 11.5 && bl <= 10.2 && br <= 10.2;
  }

  const height = new Float32Array(S * S);
  for (let y = TY0; y <= TY1; y++) {
    for (let x = X0; x <= X1; x++) {
      const m1 = Math.exp(-(((x - 54) ** 2) / 730 + ((y - 54) ** 2) / 370));
      const m2 = Math.exp(-(((x - 100) ** 2) / 620 + ((y - 62) ** 2) / 390));
      const m3 = Math.exp(-(((x - 73) ** 2) / 940 + ((y - 87) ** 2) / 320));
      const edgeFall = Math.min(x - X0, X1 - x, y - TY0, TY1 - y) / 14;
      height[y * S + x] = (m1 * 0.92 + m2 * 0.8 + m3 * 0.88) * Math.min(1, edgeFall);
    }
  }

  const base = new Uint32Array(S * S);
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideSlab(x - d, y) || !insideSlab(x + d, y) || !insideSlab(x, y - d) || !insideSlab(x, y + d)) edge = true;
      }
      if (edge) { base[idx] = BLACK; continue; }

      const droop = Math.round(Math.sin(x * 0.11) * 3.2 + Math.cos(x * 0.062) * 2.2);
      const lipY = TY1 + droop;
      const bv = bayer[y & 3][x & 3];

      if (y <= lipY) {
        const sy = Math.min(TY1, y);
        const h = height[sy * S + x];
        const hx = height[sy * S + Math.min(X1, x + 2)] - h;
        const hy = height[Math.min(TY1, sy + 2) * S + x] - h;
        const lit = h * 0.65 - hx * 1.15 - hy * 1.45;
        let dens;
        if (y >= lipY - 2) dens = 14; // crisp overhang lip shadow
        else if (y >= lipY - 6) dens = 4.5;
        else if (lit > 0.36) dens = 0; // pure snowy crown
        else if (lit > 0.18) dens = 1.0;
        else if (lit > 0.02) dens = 2.6;
        else dens = 4.8;
        if (y <= TY0 + 3) dens = Math.min(dens, 1.5);
        base[idx] = bv < dens ? BLACK : WHITE;
      } else {
        const dy = y - lipY;
        // Cool packed snow cross-section with crisp horizontal hatching
        let dens = dy <= 2 ? 15 : dy >= 13 ? 11 : 6.5;
        if (dy === 6 && ((x + y) % 9 < 3)) dens = 2.5;
        else if (dy === 10 && x % 4 === 0) dens = 9.5;
        base[idx] = bv < dens ? BLACK : WHITE;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  function drawStar(cx, cy, r) {
    // Black halo so sparkle pops brilliantly on pure white snow
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK);
      plot(cx, cy + i, BLACK);
    }
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= Math.max(2, Math.round(r * 0.55))) plot(cx + i, cy + j, BLACK);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx, cy, WHITE);
  }

  const sparkles = [
    [45, 53, 0],
    [103, 66, 16],
    [68, 87, 32]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    for (const [sx, sy, delay] of sparkles) {
      const st = (t + 6 + N - delay) % N;
      if (st < 14) {
        const r = st < 4 ? 3 : st < 9 ? 7 : 5;
        drawStar(sx, sy, r);
      } else if (st < 18) {
        plot(sx, sy, BLACK); plot(sx + 1, sy, BLACK); plot(sx, sy + 1, BLACK);
      }
    }

    const gt = t % 24;
    if (gt < 10) {
      plot(37, 76, BLACK); plot(38, 76, WHITE); plot(36, 76, BLACK); plot(37, 75, BLACK); plot(37, 77, BLACK);
    }
    if (gt >= 12 && gt < 22) {
      plot(115, 48, BLACK); plot(116, 48, WHITE); plot(114, 48, BLACK); plot(115, 47, BLACK); plot(115, 49, BLACK);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snowfield_tile_mono;
},
function(){
const cobblestone_tile_mono = (() => {
  // 石畳のタイル 12fps・48コマ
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

  const stones = [
    [22, 32, 25, 16, 1], [50, 32, 35, 16, 0], [88, 32, 21, 16, -1], [112, 32, 22, 16, 1],
    [22, 51, 18, 18, 0], [43, 51, 28, 18, 1], [74, 51, 30, 18, 0],  [107, 51, 27, 18, -1],
    [22, 72, 32, 16, -1],[57, 72, 23, 16, 1], [83, 72, 25, 16, 0],  [111, 72, 23, 16, 1],
    [22, 91, 23, 13, 1], [48, 91, 32, 13, 0], [83, 91, 21, 13, -1], [107, 91, 27, 13, 0]
  ];

  // 0=empty, 1=out, 2=mortar, 3=moss, 4=stoneTop, 5=stoneSide, 6=stoneLit, 7=wall
  const cls = new Uint8Array(S * S);
  const densBuf = new Uint8Array(S * S);

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideSlab(x - d, y) || !insideSlab(x + d, y) || !insideSlab(x, y - d) || !insideSlab(x, y + d)) edge = true;
      }
      if (edge) { cls[idx] = 1; continue; }
      cls[idx] = y <= TY1 ? 2 : 7;
    }
  }

  for (const [sx, sy, sw, sh, ts] of stones) {
    for (let dy = 0; dy < sh; dy++) {
      for (let dx = 0; dx < sw; dx++) {
        if ((dx < 2 || dx >= sw - 2) && (dy < 2 || dy >= sh - 2) && (dx === 0 || dx === sw - 1 || dy === 0 || dy === sh - 1)) continue;
        const x = sx + dx, y = sy + dy;
        const idx = y * S + x;
        if (cls[idx] !== 2) continue;
        if (dy < 2 || dx < 2) {
          cls[idx] = 6;
          densBuf[idx] = ts >= 0 ? 0 : 2;
        } else if (dy >= sh - 2 || dx >= sw - 2) {
          cls[idx] = 5;
          densBuf[idx] = 11;
        } else {
          cls[idx] = 4;
          const grit = ((x * 7 + y * 13) % 19 === 0) ? 4 : 0;
          const hatch = (ts < 0 && ((x + y) % 5 === 0)) ? 3 : 0;
          densBuf[idx] = Math.min(13, (ts > 0 ? 2 : ts < 0 ? 6 : 4) + grit + hatch);
        }
      }
    }
  }

  // Stippled organic moss tufts nestled in mortar crevices
  const mossSpots = [
    [48, 39, 4], [85, 48, 5], [49, 49, 4], [41, 59, 4],
    [72, 69, 5], [104, 69, 5], [55, 81, 4], [81, 88, 5],
    [109, 89, 4], [46, 97, 4]
  ];
  for (const [mx, my, r] of mossSpots) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + ((dx + dy) & 1) * 2) {
          const x = mx + dx, y = my + dy;
          if (x > X0 + 2 && x < X1 - 2 && y > TY0 + 2 && y < TY1 - 1) {
            const idx = y * S + x;
            if (cls[idx] === 2 || (Math.abs(dx) + Math.abs(dy) < r - 1)) cls[idx] = 3;
          }
        }
      }
    }
  }

  const base = new Uint32Array(S * S);
  const stoneMask = new Uint8Array(S * S);
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      const idx = y * S + x;
      const tp = cls[idx];
      if (!tp) continue;
      const bv = bayer[y & 3][x & 3];
      if (tp === 1 || tp === 2) base[idx] = BLACK;
      else if (tp === 3) base[idx] = ((x + y) & 1) && (x % 3 !== 0) ? WHITE : BLACK;
      else if (tp === 7) {
        const dy = y - TY1;
        const brick = ((x + (dy > 11 ? 16 : 0)) % 32 < 2) || dy === 11 || dy <= 2;
        if (brick) base[idx] = BLACK;
        else if (dy <= 5 && ((x * 5) % 19 < 3)) base[idx] = ((x + y) & 1) ? BLACK : WHITE;
        else base[idx] = bv < (dy > 16 ? 12 : 8) ? BLACK : WHITE;
      } else {
        stoneMask[idx] = 1;
        base[idx] = bv < densBuf[idx] ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheen = ((t + 16) % N) / N * 232 - 30;
    data.set(base);

    for (let y = TY0 + 2; y <= TY1; y++) {
      for (let x = X0 + 2; x <= X1 - 2; x++) {
        const idx = y * S + x;
        if (!stoneMask[idx]) continue;
        const dp = (x - X0) + (y - TY0) * 0.85 - sheen;
        if (Math.abs(dp) < 5.0 || (Math.abs(dp - 9.5) < 2.2 && cls[idx] !== 5)) {
          data[idx] = WHITE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cobblestone_tile_mono;
},
function(){
const sand_ripple_tile_mono = (() => {
  // 砂紋の砂地 12fps・48コマ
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

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  // 0=empty, 1=out, 2=top, 3=side
  const cls = new Uint8Array(S * S);
  const crestBuf = new Float32Array(S * S);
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
        cls[idx] = 2;
        const ripplePhase = (y - TY0) * 0.40 + Math.sin(x * 0.06 + y * 0.022) * 1.6;
        crestBuf[idx] = Math.sin(ripplePhase);
      } else {
        cls[idx] = 3;
        const dy = y - TY1;
        const strata = Math.sin(x * 0.08 + dy * 0.42) > 0.25;
        let dens = dy <= 2 ? 14 : dy <= 6 ? 3 : dy >= 15 ? 11 : (strata ? 9 : 5.5);
        sideBase[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= X0 + 2 && x <= X1 - 2 && y >= TY0 + 2 && y <= TY1 - 2) data[y * S + x] = col;
  }

  const grains = [
    [0, 44, 1], [36, 57, 2], [73, 76, 1], [100, 92, 1],
    [22, 85, 2], [55, 48, 1], [92, 64, 2], [18, 69, 1],
    [45, 72, 2], [80, 52, 1]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const tp = cls[idx];
        if (!tp) continue;
        if (tp === 1) { data[idx] = BLACK; continue; }
        if (tp === 3) { data[idx] = sideBase[idx]; continue; }

        const crest = crestBuf[idx];
        const glintWave = Math.sin((x - t * 2.5) * 0.07 + y * 0.055);
        const bv = bayer[y & 3][x & 3];
        let dens;
        if (y >= TY1 - 2) dens = 1;
        else if (crest > 0.65) dens = glintWave > 0.72 ? 0 : 0.4;
        else if (crest > 0.16) dens = 2.0;
        else if (crest > -0.45) dens = (y % 3 === 0) ? 5.8 : 4.0;
        else dens = 8.4 + ((x + y) % 5 === 0 ? 1.5 : 0);
        data[idx] = bv < dens ? BLACK : WHITE;
      }
    }

    // Wind-blown sand grains skimming rightward
    const span = X1 - X0 - 12;
    for (const [gx0, gy, sp] of grains) {
      const gx = X0 + 6 + ((gx0 + Math.round((t * sp * span) / N)) % span);
      const bob = Math.round(Math.sin(ph * 2 + gx0) * 1.8);
      const y = Math.min(TY1 - 5, Math.max(TY0 + 5, gy + bob));
      plot(gx, y, WHITE); plot(gx + 1, y, WHITE);
      plot(gx, y + 1, BLACK); plot(gx - 1, y, WHITE);
      plot(gx - 2, y, BLACK);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sand_ripple_tile_mono;
},
function(){
const oasis_spring_mono = (() => {
  // 砂漠のオアシス 12fps・48コマ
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

  // Tile bounds: 120x86 + swaying palm rising to y~16 (total h~120 -> 76.9%)
  const X0 = 18, X1 = 137, TY0 = 52, TY1 = 115, SY1 = 136;
  const pcx = 69, pcy = 85;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 7 && tr >= 7 && bl >= 7 && br >= 7;
  }

  const base = new Uint32Array(S * S);
  const waterPd = new Float32Array(S * S);
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideSlab(x - d, y) || !insideSlab(x + d, y) || !insideSlab(x, y - d) || !insideSlab(x, y + d)) edge = true;
      }
      if (edge) { base[idx] = BLACK; continue; }
      const bv = bayer[y & 3][x & 3];

      if (y <= TY1) {
        const pd = Math.hypot((x - pcx) / 33.5, (y - pcy) / 20.0) + Math.sin(x * 0.17 + y * 0.13) * 0.05;
        if (pd < 1.0) {
          waterPd[idx] = pd + 0.01;
          let dens = pd < 0.45 ? 10.5 : pd < 0.8 ? 7.0 : 3.5;
          if (pd > 0.89 && y < pcy + 4) dens = 15; // crisp sunken shore shadow
          base[idx] = bv < dens ? BLACK : WHITE;
        } else if (pd < 1.25) {
          // Lush stippled shore grass collar with crisp outer ink rim
          if (pd > 1.2) base[idx] = BLACK;
          else if ((x + y * 2) % 7 === 0) base[idx] = WHITE;
          else base[idx] = bv < (pd < 1.08 ? 13 : 8.5) ? BLACK : WHITE;
        } else {
          // Warm rippled desert sand
          const dune = Math.sin(y * 0.25 + x * 0.05);
          const dens = y >= TY1 - 2 ? 1 : dune > 0.45 ? 1.5 : dune < -0.5 ? 6.0 : 3.5;
          base[idx] = bv < dens ? BLACK : WHITE;
        }
      } else {
        const dy = y - TY1;
        const dens = dy <= 2 ? 15 : dy >= 14 ? 11 : 7;
        base[idx] = bv < dens ? BLACK : WHITE;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) data[y * S + x] = col;
  }

  const fronds = [
    [-26, -7, -2], [-21, -18, -1], [0, -22, 0], [21, -16, 1], [25, -3, 2]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 3.0;
    data.set(base);

    // Double concentric white expanding water ripples
    for (let y = pcy - 22; y <= pcy + 22; y++) {
      for (let x = pcx - 36; x <= pcx + 36; x++) {
        const idx = y * S + x;
        const wp = waterPd[idx];
        if (!wp) continue;
        const pd = wp - 0.01;
        for (const off of [0, 24]) {
          const rp = ((t + off) % N) / N;
          const rr = rp * 0.90;
          if (Math.abs(pd - rr) < (rp < 0.55 ? 0.052 : 0.035) && rp < 0.91) {
            data[idx] = WHITE;
          }
        }
      }
    }

    // Palm tree trunk (ringed woodcut texture)
    const tx0 = 106, ty0 = 76;
    let topX = tx0, topY = ty0;
    for (let i = 0; i <= 40; i++) {
      const f = i / 40;
      const x = Math.round(tx0 + Math.sin(f * 1.4) * 7 + sway * f * 0.6);
      const y = ty0 - i;
      topX = x; topY = y;
      const hw = f < 0.35 ? 5 : f < 0.72 ? 4 : 3;
      for (let dx = -hw; dx <= hw; dx++) {
        const ring = (i % 6 < 2);
        let col = WHITE;
        if (dx === -hw || dx === hw) col = BLACK;
        else if (dx >= hw - 2) col = BLACK;
        else if (ring && dx > -hw + 1) col = BLACK;
        plot(x + dx, y, col);
      }
      plot(x - hw - 1, y, BLACK);
      plot(x + hw + 1, y, BLACK);
    }

    // Coconuts tucked beneath crown
    for (const [ox, oy] of [[-3, 5], [3, 5], [0, 6]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) plot(topX + ox + dx, topY + oy + dy, (dx < 0 && dy < 0) ? WHITE : BLACK);
      }
    }

    // 5 swaying palm fronds with crisp black outlines and feathered leaflets
    const pts = [];
    for (const [fx, fy, side] of fronds) {
      const sx = fx + sway * 1.15;
      const sy = fy + Math.sin(ph + side) * 2.0;
      for (let s = 0; s <= 26; s++) {
        const f = s / 26;
        const px = Math.round(topX + sx * f);
        const py = Math.round(topY + sy * f + f * f * 15);
        const w = Math.max(1, Math.round((1 - Math.abs(f - 0.45) * 1.4) * 3.5));
        for (let dy = -w; dy <= w; dy++) {
          const rib = dy === 0 && f < 0.75;
          const dark = dy > 0 || (f > 0.5 && (s & 1) === 0);
          pts.push([px, py + dy, rib ? WHITE : dark ? BLACK : WHITE]);
        }
      }
    }
    for (const [px, py] of pts) {
      plot(px - 1, py, BLACK); plot(px + 1, py, BLACK);
      plot(px, py - 1, BLACK); plot(px, py + 1, BLACK);
    }
    for (const [px, py, col] of pts) plot(px, py, col);

    // Crisp water sparkles
    if ((t % 12) < 5) {
      for (let i = -2; i <= 2; i++) { plot(pcx - 10 + i, pcy - 5, WHITE); plot(pcx - 10, pcy - 5 + i, WHITE); }
    }
    if (((t + 6) % 12) < 5) {
      for (let i = -2; i <= 2; i++) { plot(pcx + 14 + i, pcy + 3, WHITE); plot(pcx + 14, pcy + 3 + i, WHITE); }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oasis_spring_mono;
},
function(){
const crystal_cave_mono = (() => {
  // 水晶の洞窟 12fps・48コマ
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

  // Cave rock mass: x=22..134, y=24..128 (occ ~73%)
  const cx = 78, cy = 80;
  function inRock(x, y) {
    if (y > 127 || y < 25) return false;
    const nx = (x - cx) / 54;
    const ny = (y - cy) / 49.5;
    const bump = Math.sin(x * 0.12) * 0.08 + Math.cos(y * 0.14) * 0.08;
    const flatBase = y >= 108 && Math.abs(x - cx) < 53;
    return flatBase || (nx * nx + ny * ny + bump < 1.0);
  }
  function inOpening(x, y) {
    if (y > 118) return false;
    const nx = (x - cx) / 33.5;
    const ny = (y - 87) / 35.5;
    return nx * nx + ny * ny < 1.0;
  }

  const base = new Uint32Array(S * S);
  const openMask = new Uint8Array(S * S);
  for (let y = 24; y <= 129; y++) {
    for (let x = 20; x <= 136; x++) {
      if (!inRock(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!inRock(x - d, y) || !inRock(x + d, y) || !inRock(x, y - d) || !inRock(x, y + d)) edge = true;
      }
      if (edge) { base[idx] = BLACK; continue; }
      if (inOpening(x, y)) {
        openMask[idx] = 1;
        base[idx] = BLACK;
      } else {
        const innerEdge = inOpening(x - 2, y) || inOpening(x + 2, y) || inOpening(x, y - 2) || inOpening(x, y + 2);
        if (innerEdge) { base[idx] = BLACK; continue; }
        const strata = Math.sin(x * 0.11 + y * 0.16);
        const hatch = ((x + y) % 5 === 0) ? 2.5 : 0;
        let dens = y > 114 ? 14 : y < 56 || strata > 0.52 ? 5.5 + hatch : 10.5 + hatch;
        base[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }
  }

  // [bx, by, tx, ty, hw, isDarkFacet, order]
  const crystals = [
    [51, 113, 30, 62, 9.2, false, 0],
    [56, 115, 44, 83, 7.0, true,  1],
    [103, 113, 124, 66, 9.2, true,  2],
    [99, 115, 110, 85, 7.0, false, 3],
    [64, 51, 71, 72, 7.0, false, 4],
    [92, 51, 85, 69, 7.0, true,  5],
    [37, 97, 53, 90, 5.8, true,  6]
  ];

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  function drawCrystal(bx, by, tx, ty, hw, isDark, pulseT) {
    const vx = tx - bx, vy = ty - by;
    const len = Math.hypot(vx, vy);
    const nx = -vy / len, ny = vx / len;
    const minX = Math.floor(Math.min(bx, tx) - hw - 3);
    const maxX = Math.ceil(Math.max(bx, tx) + hw + 3);
    const minY = Math.floor(Math.min(by, ty) - hw - 3);
    const maxY = Math.ceil(Math.max(by, ty) + hw + 3);

    const pts = [];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x - bx, py = y - by;
        const along = (px * vx + py * vy) / len;
        if (along < 0 || along > len) continue;
        const side = px * nx + py * ny;
        const tA = along / len;
        const wHere = tA < 0.72 ? hw : hw * (1 - (tA - 0.72) / 0.28);
        if (Math.abs(side) > wHere) continue;
        const bv = bayer[y & 3][x & 3];
        let col;
        if (Math.abs(side) < 1.5) {
          col = Math.abs(tA - pulseT) < 0.18 ? WHITE : (isDark && tA < 0.5 && ((x + y) & 1) ? BLACK : WHITE);
        } else if (side < 0) {
          col = bv < (isDark ? 3.5 : 1.0) ? BLACK : WHITE;
        } else {
          col = bv < (isDark ? 12.5 : 8.5) ? BLACK : WHITE;
        }
        pts.push([x, y, col]);
      }
    }
    for (const [x, y] of pts) {
      for (const [ox, oy] of [[-2,0],[2,0],[0,-2],[0,2],[-1,-1],[1,1],[-1,1],[1,-1]]) plot(x + ox, y + oy, BLACK);
    }
    for (const [x, y, col] of pts) plot(x, y, col);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    data.set(base);

    // Pulsing dithered cavern glow
    for (let y = 52; y <= 118; y++) {
      for (let x = 44; x <= 112; x++) {
        const idx = y * S + x;
        if (!openMask[idx]) continue;
        const dist = Math.hypot((x - cx) / 32, (y - 92) / 32);
        const v = (1 - dist) * (0.55 + glow * 0.45);
        let dens = 16;
        if (v > 0.72) dens = 2.0;
        else if (v > 0.46) dens = 8.0;
        else if (v > 0.22) dens = 12.8;
        data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    for (const [bx, by, tx, ty, hw, isDark, order] of crystals) {
      const localT = ((t + order * 8) % N) / N;
      const pulseT = localT < 0.4 ? localT / 0.4 : -1;
      drawCrystal(bx, by, tx, ty, hw, isDark, pulseT);
    }

    // Floor shimmer reflection
    const w = glow > 0.4 ? 4 : 2;
    for (let i = -w; i <= w; i++) plot(74 + i, 108, WHITE);
    plot(83, 110, WHITE); plot(84, 110, WHITE);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_cave_mono;
},
function(){
const dungeon_stairs_down_mono = (() => {
  // ダンジョンの下り階段 12fps・48コマ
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

  // Tile bounds: 120x103 (occ 76.9%)
  const X0 = 18, X1 = 137, TY0 = 26, TY1 = 106, SY1 = 128;
  const PX0 = 41, PX1 = 113, PY0 = 37, PY1 = 94;
  const tx = 32, ty = 46;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  // Precompute base engraving density (0..16), 255=empty, 254=solid ink
  const densMap = new Uint8Array(S * S);
  densMap.fill(255);
  const torchLit = new Float32Array(S * S);

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideSlab(x - d, y) || !insideSlab(x + d, y) || !insideSlab(x, y - d) || !insideSlab(x, y + d)) edge = true;
      }
      if (edge) { densMap[idx] = 254; continue; }

      if (y <= TY1) {
        const dist = Math.hypot(x - tx, y - ty);
        if (x >= PX0 && x <= PX1 && y >= PY0 && y <= PY1) {
          if (x <= PX0 + 1 || x >= PX1 - 1 || y <= PY0 + 1 || y >= PY1 - 1) {
            densMap[idx] = 254;
            continue;
          }
          const relY = y - PY0;
          if (x <= PX0 + 9 || x >= PX1 - 9) {
            // Side masonry walls inside stairwell
            const depth = relY / (PY1 - PY0);
            let d = depth < 0.35 ? 6 : depth < 0.65 ? 10 : 13;
            if (relY % 11 <= 1) d = 16;
            densMap[idx] = d;
            if (x < PX0 + 14 && relY < 34) torchLit[idx] = Math.max(0, 1 - dist / 60) * 11.5;
          } else {
            // 5 receding stone steps descending into pitch darkness
            const step = Math.floor(relY / 11);
            const inStep = relY % 11;
            if (step === 0) {
              densMap[idx] = inStep >= 9 ? 14 : inStep === 0 ? 3 : 6;
              torchLit[idx] = Math.max(0, 1 - dist / 58) * 9.0;
            } else if (step === 1) {
              densMap[idx] = inStep >= 9 ? 16 : 9;
              torchLit[idx] = Math.max(0, 1 - dist / 58) * 7.5;
            } else if (step === 2) {
              densMap[idx] = inStep >= 9 ? 16 : 12;
              torchLit[idx] = Math.max(0, 1 - dist / 60) * 5.8;
            } else if (step === 3) {
              densMap[idx] = inStep >= 9 ? 16 : 14;
            } else {
              densMap[idx] = 16;
            }
          }
        } else {
          const seam = (x % 26 < 2) || (y % 24 < 2);
          let d = seam ? 15 : (y <= TY0 + 4 || y >= TY1 - 2 || (y >= PY1 + 1 && y <= PY1 + 3)) ? 3 : 7;
          if (dist < 46) torchLit[idx] = (1 - dist / 46) * 8.0;
          densMap[idx] = d;
        }
      } else {
        const dy = y - TY1;
        const seam = (x % 30 < 2) || (dy >= 10 && dy <= 11);
        densMap[idx] = seam || dy >= 18 ? 15 : 10;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flick = 0.78 + Math.sin(ph * 3) * 0.16 + Math.cos(ph * 5) * 0.08;
    data.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const baseD = densMap[idx];
        if (baseD === 255) continue;
        if (baseD === 254) { data[idx] = BLACK; continue; }
        const lit = torchLit[idx] * flick;
        const d = Math.max(0, baseD - lit);
        data[idx] = bayer[y & 3][x & 3] < d ? BLACK : WHITE;
      }
    }

    // Wall-mounted iron sconce & flickering torch flame
    for (let dy = 3; dy <= 10; dy++) for (let dx = -2; dx <= 2; dx++) plot(tx + dx, ty + dy, Math.abs(dx) <= 1 ? BLACK : BLACK);
    for (let dx = -4; dx <= 4; dx++) plot(tx + dx, ty + 3, BLACK);
    plot(tx, ty + 6, WHITE); plot(tx, ty + 7, WHITE);

    const sway = Math.round(Math.sin(ph * 4) * 1.8);
    // Ink halo around flame tip
    for (let dy = -9; dy <= 2; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const f = Math.hypot(dx - sway * Math.max(0, -dy) / 8, dy + 2);
        if (f < (dy < -3 ? 4.5 - (-dy - 3) * 0.45 : 5.2)) plot(tx + dx, ty + dy, BLACK);
      }
    }
    for (let dy = -7; dy <= 1; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const f = Math.hypot(dx - sway * Math.max(0, -dy) / 8, dy + 2);
        if (f < (dy < -2 ? 3.1 - (-dy - 2) * 0.35 : 3.6)) plot(tx + dx, ty + dy, WHITE);
      }
    }
    if ((t % 12) < 6) {
      plot(tx - sway, ty - 11, WHITE);
      plot(tx - sway + 1, ty - 11, BLACK);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dungeon_stairs_down_mono;
},
function(){
const dungeon_stairs_up_mono = (() => {
  // ダンジョンの上り階段 12fps・48コマ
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

  // Tile bounds: 120x110 (occ 76.9%)
  const X0 = 18, X1 = 137, TY0 = 23, TY1 = 131;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > TY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (TY1 - y);
    const br = (X1 - x) + (TY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  const densMap = new Uint8Array(S * S);
  densMap.fill(255);
  const shaftMask = new Uint8Array(S * S);

  for (let y = TY0; y <= TY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideSlab(x - d, y) || !insideSlab(x + d, y) || !insideSlab(x, y - d) || !insideSlab(x, y + d)) edge = true;
      }
      if (edge) { densMap[idx] = 254; continue; }

      const inShaft = x >= 48 && x <= 107 && y >= 32 && y <= 115;
      if (inShaft) {
        shaftMask[idx] = 1;
        if (x <= 50 || x >= 105) { densMap[idx] = 254; continue; }
        if (y < 46) {
          densMap[idx] = y < 40 ? 0 : 1;
        } else {
          const relY = y - 46;
          const stepIdx = Math.floor(relY / 14);
          const inStep = relY % 14;
          const topLight = 1 - stepIdx / 5;
          if (inStep >= 12) densMap[idx] = 14;
          else if (inStep <= 1) densMap[idx] = topLight > 0.5 ? 0 : 3;
          else densMap[idx] = Math.round(3 + (1 - topLight) * 9.5);
        }
      } else {
        // Flanking ashlar stone brick walls with crisp woodcut bevels
        const row = Math.floor((y - TY0) / 14);
        const off = (row & 1) ? 11 : 0;
        const mortar = ((y - TY0) % 14 < 2) || ((x + off) % 23 < 2);
        if (y >= 116) densMap[idx] = (y <= 118 || mortar) ? 14 : 9;
        else if (mortar) densMap[idx] = 15;
        else if (x === 45 || x === 46 || x === 109 || x === 110) densMap[idx] = 3;
        else densMap[idx] = ((x * 3 + y * 5) % 13 === 0) ? 11 : 8;
      }
    }
  }

  const motes = [
    [66, 46, 0], [78, 60, 10], [60, 76, 22], [87, 69, 32],
    [74, 89, 40], [83, 51, 16], [64, 100, 6]
  ];

  function plot(x, y, col) {
    if (x >= 51 && x <= 104 && y >= 34 && y <= 114) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.86 + Math.sin(ph) * 0.14;
    data.fill(0);

    for (let y = TY0; y <= TY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const baseD = densMap[idx];
        if (baseD === 255) continue;
        if (baseD === 254) { data[idx] = BLACK; continue; }

        let d = baseD;
        if (shaftMask[idx] && y >= 34 && y <= 114) {
          const beamCenter = 71 + (y - 36) * 0.28;
          const beamW = 20 + (y - 36) * 0.14;
          const bd = Math.abs(x - beamCenter);
          if (bd < beamW) {
            const strength = (1 - bd / beamW) * (1 - (y - 36) / 108) * 11.5 * pulse;
            d = Math.max(0, d - strength);
          }
        }
        data[idx] = bayer[y & 3][x & 3] < d ? BLACK : WHITE;
      }
    }

    // Floating dust motes drifting upward inside diagonal light beam
    for (const [mx, my, delay] of motes) {
      const mt = (t + delay) % N;
      const py = Math.round(my - (mt / N) * 23 + 11);
      const px = Math.round(mx + Math.sin(ph + delay) * 3.8);
      const big = (mt % 16) < 9;
      if (big) {
        plot(px, py, WHITE); plot(px + 1, py, WHITE);
        plot(px, py + 1, WHITE); plot(px + 1, py + 1, WHITE);
        plot(px - 1, py, BLACK); plot(px + 2, py, BLACK);
      } else {
        plot(px, py, WHITE); plot(px, py + 1, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dungeon_stairs_up_mono;
}
]);
