window.pixelBatch("2661-mono",[
function(){
const warp_floor_mono = (() => {
  // ワープの魔法床 12fps・48コマ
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
  const cx = 77.5, cy = 67;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  function isRune(x, y) {
    const dx = x - cx, dy = (y - cy) * 1.24;
    const r = Math.hypot(dx, dy);
    if (r < 6.8) return 2;
    const outer = Math.abs(r - 34.5) < 1.85;
    const inner = Math.abs(r - 24.4) < 1.65;
    const adx = Math.abs(dx), ady = Math.abs(dy);
    const starEdge = Math.abs(adx * 0.7 + ady * 0.7 - 17.0) < 1.5 && r <= 25.0;
    const cross = (adx < 1.9 || ady < 1.9) && r > 7.4 && r <= 24.5;
    if (outer || inner || starEdge || cross) return 1;
    return 0;
  }

  // 0=empty, 1=out, 2=stone, 3=runeLine, 4=runeOrb, 5=side, 6=sideRune
  const cls = new Uint8Array(S * S);
  const stoneBase = new Uint32Array(S * S);
  const runeAng = new Float32Array(S * S);

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideSlab(x - d, y) || !insideSlab(x + d, y) || !insideSlab(x, y - d) || !insideSlab(x, y + d)) edge = true;
      }
      if (edge) { cls[idx] = 1; continue; }
      const bv = bayer[y & 3][x & 3];

      if (y <= TY1) {
        const rn = isRune(x, y);
        if (rn > 0) {
          cls[idx] = rn === 2 ? 4 : 3;
          runeAng[idx] = Math.atan2(y - cy, x - cx);
        } else {
          cls[idx] = 2;
          const border = (x >= X0 + 4 && x <= X0 + 6) || (x >= X1 - 6 && x <= X1 - 4) || (y >= TY0 + 4 && y <= TY0 + 6) || (y >= TY1 - 4 && y <= TY1 - 2);
          const grit = ((x * 7 + y * 13) % 23 === 0) ? 3 : 0;
          let dens = border ? 14 : (y <= TY0 + 3 || y >= TY1 - 1) ? 4 : 8.5 + grit;
          const dx = x - cx, dy = (y - cy) * 1.24;
          const r = Math.hypot(dx, dy);
          if (r < 14 && r >= 6.8) dens = 11.5;
          stoneBase[idx] = bv < dens ? BLACK : WHITE;
        }
      } else {
        const dy = y - TY1;
        const runeSide = (Math.abs(x - 50) <= 2 || Math.abs(x - 78) <= 2 || Math.abs(x - 104) <= 2) && dy >= 6 && dy <= 14;
        if (runeSide) cls[idx] = 6;
        else {
          cls[idx] = 5;
          stoneBase[idx] = bv < (dy <= 2 || dy >= 18 ? 15 : 11) ? BLACK : WHITE;
        }
      }
    }
  }

  const motes = [
    [66, 0], [76, 8], [87, 16], [71, 24], [83, 32], [78, 40]
  ];

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweepAngle = (t / N) * Math.PI * 2;
    data.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const c = cls[idx];
        if (!c) continue;
        if (c === 1) data[idx] = BLACK;
        else if (c === 2 || c === 5) data[idx] = stoneBase[idx];
        else if (c === 6) {
          data[idx] = (t % 24 < 12) ? WHITE : (bayer[y & 3][x & 3] < 6 ? BLACK : WHITE);
        } else if (c === 4) {
          data[idx] = (t % 12 < 8) ? WHITE : (bayer[y & 3][x & 3] < 4 ? BLACK : WHITE);
        } else {
          const diff = ((runeAng[idx] - sweepAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          if (diff < 1.35) data[idx] = WHITE;
          else if (diff < 2.65) data[idx] = bayer[y & 3][x & 3] < 5 ? BLACK : WHITE;
          else data[idx] = bayer[y & 3][x & 3] < 12 ? BLACK : WHITE;
        }
      }
    }

    // Rising white light particles drifting upward from center orb
    for (const [mx, delay] of motes) {
      const mt = (t + delay) % N;
      if (mt >= 42) continue;
      const py = Math.round(71 - (mt / N) * 52);
      const px = mx + Math.round(Math.sin(mt * 0.25 + mx) * 2.5);
      if (py < 17) continue;
      const big = mt < 18;
      if (big) {
        plot(px, py, WHITE); plot(px + 1, py, WHITE);
        plot(px, py + 1, WHITE); plot(px + 1, py + 1, WHITE);
        plot(px - 1, py, BLACK); plot(px + 2, py, BLACK);
        plot(px, py - 1, BLACK); plot(px + 1, py + 2, BLACK);
      } else {
        plot(px, py, WHITE); plot(px, py - 1, BLACK); plot(px, py + 1, BLACK);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return warp_floor_mono;
},
function(){
const ancient_ruin_floor_mono = (() => {
  // 古代遺跡の床 12fps・48コマ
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
    // Chipped corners top-right & bottom-left + side notch
    if (x > X1 - 14 && y < TY0 + 14 && (x - (X1 - 14)) + (TY0 + 14 - y) > 12) return false;
    if (x < X0 + 11 && y > SY1 - 11 && (X0 + 11 - x) + (y - (SY1 - 11)) > 9) return false;
    if (x <= X0 + 4 && y >= 57 && y <= 64) return false;
    const tl = (x - X0) + (y - TY0);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 6 && br >= 6;
  }

  // Carved meander groove (3px wide trough) + ordered sequence for glowing pulse
  const grooveMap = new Int16Array(S * S);
  grooveMap.fill(-1);
  let seqCount = 0;

  function addSeg(x0, y0, x1, y1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      const gId = seqCount++;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const idx = (cy + dy) * S + (cx + dx);
          if (grooveMap[idx] === -1) grooveMap[idx] = gId;
        }
      }
    }
  }
  addSeg(32, 41, 110, 41);
  addSeg(110, 41, 110, 90);
  addSeg(110, 90, 32, 90);
  addSeg(32, 90, 32, 55);
  addSeg(32, 55, 96, 55);
  addSeg(96, 55, 96, 76);
  addSeg(96, 76, 48, 76);
  addSeg(48, 76, 48, 66);
  addSeg(48, 66, 82, 66);
  const pathLen = seqCount;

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
      const bv = bayer[y & 3][x & 3];

      if (y <= TY1) {
        if (grooveMap[idx] >= 0) {
          base[idx] = BLACK;
        } else {
          // Crisp highlight lip along lower edge of carved grooves
          const nearGrooveUp = grooveMap[(y - 2) * S + x] >= 0 || grooveMap[(y - 3) * S + x] >= 0;
          const grit = ((x * 7 + y * 13) % 23 === 0) ? 4 : 0;
          const crack = (x > 100 && y < 52 && Math.abs((x + y) - 147) <= 0);
          let dens = crack ? 16 : nearGrooveUp ? 1.5 : (y <= TY0 + 3 || y >= TY1 - 2) ? 2 : 5.5 + grit;
          base[idx] = bv < dens ? BLACK : WHITE;
        }
      } else {
        const dy = y - TY1;
        const crack = (Math.abs(x - 60) <= 1 && dy > 5) || (Math.abs(x - 101) <= 1 && dy < 16);
        const dens = crack || dy <= 2 || dy >= 17 ? 15 : 9;
        base[idx] = bv < dens ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const head = ((t + 16) % N) / N * (pathLen + 80) - 22;
    data.set(base);

    for (let y = 39; y <= 92; y++) {
      for (let x = 30; x <= 112; x++) {
        const idx = y * S + x;
        const gi = grooveMap[idx];
        if (gi < 0) continue;
        const dist = head - gi;
        if (dist >= 0 && dist < 16) {
          data[idx] = WHITE;
        } else if (dist >= 16 && dist < 38) {
          data[idx] = bayer[y & 3][x & 3] < 5 ? BLACK : WHITE;
        } else if (dist >= 38 && dist < 56) {
          data[idx] = bayer[y & 3][x & 3] < 11 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ancient_ruin_floor_mono;
},
function(){
const coral_reef_bed_mono = (() => {
  // サンゴ礁の海底 12fps・48コマ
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

  // Tile bounds: 120x86 + tall corals up to y~26 (h~111 -> occ 76.9%)
  const X0 = 18, X1 = 137, TY0 = 50, TY1 = 115, SY1 = 136;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 7 && tr >= 7 && bl >= 7 && br >= 7;
  }

  // 0=empty, 1=out, 2=sand, 3=side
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
      if (y <= TY1) cls[idx] = 2;
      else {
        cls[idx] = 3;
        const dy = y - TY1;
        sideBase[idx] = bayer[y & 3][x & 3] < (dy <= 2 || dy >= 16 ? 14 : 9) ? BLACK : WHITE;
      }
    }
  }

  // Pre-stamp corals + rocks into overlay sprite buffer (0=empty, 1=white, 2=black)
  const fg = new Uint8Array(S * S);
  function stampFg(x, y, v) {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) fg[y * S + x] = v;
  }

  function bakeCoral(segments, darkTone) {
    const pts = [];
    for (const [x0, y0, x1, y1, r] of segments) {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
      for (let i = 0; i <= steps; i++) {
        const cx = x0 + (x1 - x0) * i / steps;
        const cy = y0 + (y1 - y0) * i / steps;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.2) {
              const px = Math.round(cx + dx), py = Math.round(cy + dy);
              const bv = bayer[py & 3][px & 3];
              const lit = dx < -0.5 && dy < -0.5;
              const shad = dx > 0.8 || dy > 0.8;
              const v = lit ? 1 : shad ? (bv < (darkTone ? 14 : 10) ? 2 : 1) : (bv < (darkTone ? 9 : 4.5) ? 2 : 1);
              pts.push([px, py, v]);
            }
          }
        }
      }
    }
    for (const [px, py] of pts) {
      for (const [ox, oy] of [[-2,0],[2,0],[0,-2],[0,2],[-1,-1],[1,1],[-1,1],[1,-1]]) stampFg(px + ox, py + oy, 2);
    }
    for (const [px, py, v] of pts) stampFg(px, py, v);
  }

  // Reef rocks under coral bases
  for (const [rx, ry, rw, rh] of [[53, 90, 21, 11], [96, 94, 18, 11], [76, 101, 14, 9]]) {
    for (let dy = -rh; dy <= rh; dy++) {
      for (let dx = -rw; dx <= rw; dx++) {
        const dist = Math.hypot(dx / rw, dy / rh);
        if (dist > 1.0) continue;
        const px = rx + dx, py = ry + dy;
        if (dist > 0.84) stampFg(px, py, 2);
        else {
          const dens = dy < -2 ? 3 : dy > 2 ? 12 : 7;
          stampFg(px, py, bayer[py & 3][px & 3] < dens ? 2 : 1);
        }
      }
    }
  }

  // Left pink branching coral (lighter woodcut stipple)
  bakeCoral([
    [53, 89, 50, 62, 5.2],
    [50, 71, 34, 50, 4.1],
    [34, 50, 30, 39, 3.4],
    [50, 64, 64, 44, 3.9],
    [64, 44, 67, 32, 3.2],
    [50, 62, 46, 41, 3.4]
  ], false);

  // Right orange branching coral (richer hatched density)
  bakeCoral([
    [99, 94, 101, 66, 4.8],
    [101, 76, 117, 57, 3.9],
    [101, 71, 87, 53, 3.7],
    [87, 53, 85, 41, 3.0],
    [117, 57, 122, 48, 3.0]
  ], true);

  const bubbles = [
    [71, 0], [60, 12], [94, 24], [78, 36], [108, 18]
  ];

  function plot(x, y, col) {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const c = cls[idx];
        if (!c) continue;
        if (c === 1) data[idx] = BLACK;
        else if (c === 3) data[idx] = sideBase[idx];
        else {
          const w1 = Math.sin(x * 0.105 + y * 0.095 + ph);
          const w2 = Math.cos(x * 0.088 - y * 0.135 - ph);
          const net = Math.abs(w1 + w2);
          if (net < 0.23 || y >= TY1 - 2) data[idx] = WHITE;
          else if (net < 0.44) data[idx] = ((x + y) & 1) ? WHITE : BLACK;
          else data[idx] = bayer[y & 3][x & 3] < (((x + y) % 9 === 0) ? 7 : 3.5) ? BLACK : WHITE;
        }
      }
    }

    // Stamp rocks & corals cleanly over sand
    for (let y = 24; y <= 116; y++) {
      for (let x = 22; x <= 130; x++) {
        const idx = y * S + x;
        const v = fg[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
      }
    }

    // Rising fine white bubbles with crisp ink rim
    for (const [bx0, delay] of bubbles) {
      const bt = (t + delay) % N;
      if (bt >= 44) continue;
      const by = Math.round(85 - (bt / N) * 63);
      const bx = Math.round(bx0 + Math.sin(ph * 2 + delay) * 3.0);
      if (by < 19) continue;
      if (bt % 24 < 12) {
        plot(bx - 1, by, BLACK); plot(bx + 2, by, BLACK);
        plot(bx, by - 1, BLACK); plot(bx + 1, by - 1, BLACK);
        plot(bx, by + 2, BLACK); plot(bx + 1, by + 2, BLACK);
        plot(bx, by, WHITE); plot(bx + 1, by, WHITE);
        plot(bx, by + 1, WHITE); plot(bx + 1, by + 1, WHITE);
      } else {
        plot(bx - 1, by, BLACK); plot(bx + 1, by, BLACK);
        plot(bx, by - 1, BLACK); plot(bx, by + 1, BLACK);
        plot(bx, by, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_reef_bed_mono;
},
function(){
const waterfall_basin_mono = (() => {
  // 滝つぼ 12fps・48コマ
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

  // Organic rocky ring: ~117x97 (occ ~75%)
  const cx = 77.5, cy = 78;
  function inOuter(x, y) {
    const nx = (x - cx) / 57.5;
    const ny = (y - cy) / 48.0;
    const bump = Math.sin(x * 0.15 + 0.5) * 0.08 + Math.cos(y * 0.17 - 0.3) * 0.08;
    return nx * nx + ny * ny + bump < 1.0;
  }
  function inPool(x, y) {
    const nx = (x - cx) / 41.5;
    const ny = (y - (cy - 2)) / 31.0;
    const bump = Math.sin(x * 0.14) * 0.05 + Math.cos(y * 0.15) * 0.05;
    return nx * nx + ny * ny + bump < 1.0;
  }

  // 0=empty, 1=out, 2=rock, 3=pool
  const cls = new Uint8Array(S * S);
  const rockBase = new Uint32Array(S * S);
  const poolPd = new Float32Array(S * S);
  const poolAng = new Float32Array(S * S);
  const poolNorth = new Uint8Array(S * S);

  for (let y = 20; y <= 136; y++) {
    for (let x = 14; x <= 141; x++) {
      if (!inOuter(x, y)) continue;
      const idx = y * S + x;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!inOuter(x - d, y) || !inOuter(x + d, y) || !inOuter(x, y - d) || !inOuter(x, y + d)) edge = true;
      }
      if (edge) { cls[idx] = 1; continue; }

      if (inPool(x, y)) {
        cls[idx] = 3;
        poolPd[idx] = Math.hypot((x - cx) / 40.0, (y - (cy - 2)) / 29.5) + 0.01;
        poolAng[idx] = Math.atan2(y - (cy - 2), x - cx);
        if (!inPool(x, y - 4) || !inPool(x, y - 2)) poolNorth[idx] = 1;
      } else {
        const innerEdge = inPool(x - 2, y) || inPool(x + 2, y) || inPool(x, y - 2) || inPool(x, y + 2);
        if (innerEdge) { cls[idx] = 1; continue; }
        cls[idx] = 2;
        const strata = Math.sin(x * 0.12 + y * 0.18);
        const hatch = ((x + y) % 6 === 0) ? 2 : 0;
        let dens = y > 107 ? 12 + hatch : (y < 53 || strata > 0.48) ? 3.5 : 7.5 + hatch;
        if ((x * 5 + y * 11) % 23 === 0) dens = 14;
        rockBase[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    for (let y = 20; y <= 136; y++) {
      for (let x = 14; x <= 141; x++) {
        const idx = y * S + x;
        const c = cls[idx];
        if (!c) continue;
        if (c === 1) data[idx] = BLACK;
        else if (c === 2) data[idx] = rockBase[idx];
        else {
          const pd = poolPd[idx] - 0.01;
          const bv = bayer[y & 3][x & 3];
          let col;
          if (poolNorth[idx]) col = BLACK;
          else {
            const dens = pd < 0.45 ? 12.5 : pd < 0.78 ? 8.5 : 4.8;
            col = bv < dens ? BLACK : WHITE;
          }
          // Double expanding concentric white ripples
          for (const off of [0, 24]) {
            const rp = ((t + off) % N) / N;
            const rr = 0.22 + rp * 0.72;
            const diff = Math.abs(pd - rr);
            if (diff < (rp < 0.52 ? 0.055 : 0.036) && rp < 0.94) {
              col = WHITE;
            }
          }
          // Churning bright foam collar around central plunge point
          const churn = Math.sin(poolAng[idx] * 6 + ph * 2) * 0.04;
          if (pd < 0.27 + churn) {
            col = ((x + y + (t >> 1)) & 1) || pd < 0.14 ? WHITE : BLACK;
          }
          data[idx] = col;
        }
      }
    }

    // Active jumping white splash droplets popping around the plunge center
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + (t * 0.05);
      const dt = (t + i * 8) % 16;
      const dist = 7 + dt * 1.1;
      const sx = Math.round(cx + Math.cos(ang) * dist);
      const sy = Math.round(cy - 2 + Math.sin(ang) * dist * 0.55 - (dt * 1.9 - dt * dt * 0.145));
      plot(sx - 1, sy, BLACK); plot(sx + 2, sy, BLACK);
      plot(sx, sy - 1, BLACK); plot(sx + 1, sy + 2, BLACK);
      plot(sx, sy, WHITE); plot(sx + 1, sy, WHITE);
      plot(sx, sy + 1, WHITE); plot(sx + 1, sy + 1, WHITE);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterfall_basin_mono;
},
function(){
const hot_spring_pool_mono = (() => {
  // 露天の岩湯 12fps・48コマ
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

  // Boulder ring spans x~19..137, y~48..134 + steam rising to y~20 (occ ~76%)
  const cx = 77.5, cy = 92;
  const boulders = [
    [32, 88, 17, 14], [50, 69, 19, 14], [78, 62, 22, 14], [105, 69, 19, 14],
    [121, 89, 16, 15], [107, 110, 19, 15], [80, 117, 21, 14], [50, 112, 20, 15],
    [35, 103, 15, 13]
  ];

  const backB = new Uint32Array(S * S);
  const frontB = new Uint32Array(S * S);
  function paintBoulder(buf, bx, by, rx, ry) {
    const minX = Math.floor(bx - rx - 1), maxX = Math.ceil(bx + rx + 1);
    const minY = Math.floor(by - ry - 1), maxY = Math.ceil(by + ry + 1);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - bx) / rx, ny = (y - by) / ry;
        const dist = nx * nx + ny * ny;
        if (dist > 1.0) continue;
        const idx = y * S + x;
        if (dist > 0.78) { buf[idx] = BLACK; continue; }
        const lit = -nx * 0.35 - ny * 0.75;
        let dens = lit > 0.25 ? 2.5 : lit < -0.2 ? 12.0 : 7.0;
        if (lit < 0.05 && ((x + y) % 5 === 0)) dens += 2;
        buf[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }
  }
  for (let i = 0; i < 5; i++) paintBoulder(backB, ...boulders[i]);
  for (let i = 5; i < boulders.length; i++) paintBoulder(frontB, ...boulders[i]);

  function inWater(x, y) {
    return Math.hypot((x - cx) / 40, (y - cy) / 24) < 1.0;
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(backB);

    // Milky-white gently rippling thermal pool
    for (let y = 66; y <= 118; y++) {
      for (let x = 35; x <= 120; x++) {
        if (!inWater(x, y)) continue;
        const w = Math.sin(x * 0.115 + ph) * 0.5 + Math.cos(y * 0.20 - ph) * 0.5;
        const bv = bayer[y & 3][x & 3];
        let dens = y < 76 ? 5.5 : w > 0.35 ? 0 : w > -0.15 ? 1.2 : w > -0.55 ? 2.8 : 4.2;
        data[y * S + x] = bv < dens ? BLACK : WHITE;
      }
    }

    // Front boulder rim
    for (let i = 0; i < frontB.length; i++) {
      if (frontB[i]) data[i] = frontB[i];
    }

    // Two curling white steam ribbons rising lazily upward with delicate dotted ink edges
    for (const [rx, off] of [[62, 0], [94, 18]]) {
      for (let s = 0; s < 58; s++) {
        const y = 86 - s;
        if (y < 22) continue;
        const sway = Math.sin(ph - s * 0.10 + off) * (4.0 + s * 0.26);
        const cxS = Math.round(rx + sway);
        const hw = s < 12 ? 3 : s < 38 ? 5 : 3;
        const keep = s < 44 || ((cxS + y + (t >> 2)) & 1) === 0;
        if (!keep) continue;
        for (let dx = -hw; dx <= hw; dx++) {
          const isEdge = Math.abs(dx) === hw;
          if (isEdge) {
            if (s < 34 || ((y + dx) & 1) === 0) plot(cxS + dx, y, BLACK);
          } else if (Math.abs(dx) === hw - 1 && (s + dx) % 5 === 0) {
            plot(cxS + dx, y, BLACK);
          } else {
            plot(cxS + dx, y, WHITE);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_spring_pool_mono;
},
function(){
const spike_floor_mono = (() => {
  // とげの罠床 12fps・48コマ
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

  // Tile bounds: 120x97 + spikes extending up to y~25 (occ ~77%)
  const X0 = 18, X1 = 137, TY0 = 32, TY1 = 108, SY1 = 128;
  const holes = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      holes.push([41 + c * 36, 48 + r * 23]);
    }
  }

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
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
      const bv = bayer[y & 3][x & 3];

      if (y <= TY1) {
        let hit = 0;
        for (const [hx, hy] of holes) {
          const dist = Math.hypot((x - hx) / 8.5, (y - hy) / 6.0);
          if (dist < 1.0) { hit = 2; break; }
          if (dist < 1.28) { hit = 1; break; }
        }
        if (hit === 2) base[idx] = BLACK;
        else if (hit === 1) base[idx] = bv < 12 ? BLACK : WHITE;
        else {
          const border = (x >= X0 + 4 && x <= X0 + 6) || (x >= X1 - 6 && x <= X1 - 4) || (y >= TY0 + 4 && y <= TY0 + 6) || (y >= TY1 - 4 && y <= TY1 - 2);
          const grit = ((x * 5 + y * 9) % 19 === 0) ? 3 : 0;
          const dens = border ? 13 : (y <= TY0 + 3 || y >= TY1 - 1) ? 4 : 8.5 + grit;
          base[idx] = bv < dens ? BLACK : WHITE;
        }
      } else {
        const dy = y - TY1;
        const dens = dy <= 2 || dy >= 17 || x % 32 < 2 ? 15 : 11;
        base[idx] = bv < dens ? BLACK : WHITE;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const kt = (t + 14) % N;
    let ext;
    if (kt < 6) ext = kt / 6;
    else if (kt < 24) ext = 1.0;
    else if (kt < 32) ext = 1 - (kt - 24) / 8;
    else ext = 0.0;

    data.set(base);

    const spikeH = Math.round(ext * 26);
    if (spikeH > 0) {
      for (const [hx, hy] of holes) {
        for (let h = 0; h < spikeH; h++) {
          const y = hy - h;
          const hw = Math.max(0, Math.floor((1 - h / (spikeH + 0.8)) * 6.0));
          plot(hx - hw - 1, y, BLACK);
          plot(hx - hw - 2, y, BLACK);
          plot(hx + hw + 1, y, BLACK);
          plot(hx + hw + 2, y, BLACK);
          for (let dx = -hw; dx <= hw; dx++) {
            let col;
            if (h >= spikeH - 3) col = WHITE;
            else if (dx < 0) col = WHITE;
            else if (dx === 0) col = ((h & 1) ? BLACK : WHITE);
            else col = bayer[y & 3][(hx + dx) & 3] < 10 ? BLACK : WHITE;
            plot(hx + dx, y, col);
          }
        }
        // Gleaming star glint on spike tips when extended
        if (ext >= 0.99 && kt >= 12 && kt <= 20) {
          const tipY = hy - spikeH + 1;
          const r = (kt >= 14 && kt <= 17) ? 4 : 2;
          for (let i = -r - 1; i <= r + 1; i++) {
            plot(hx + i, tipY, BLACK);
            plot(hx, tipY + i, BLACK);
          }
          for (let i = -r; i <= r; i++) {
            plot(hx + i, tipY, WHITE);
            plot(hx, tipY + i, WHITE);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spike_floor_mono;
},
function(){
const crumbling_floor_mono = (() => {
  // 崩れる石床 12fps・48コマ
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

  // Tile bounds: 120x98, shifts max +7 down -> stays well inside canvas
  const X0 = 18, X1 = 137, TY0 = 26, TY1 = 100, SY1 = 123;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    if ((x <= X0 + 2 || x >= X1 - 2) && ((y >= 44 && y <= 47) || (y >= 70 && y <= 73) || (y >= 88 && y <= 90))) return false;
    if (x > X1 - 12 && y < TY0 + 12 && (x - (X1 - 12)) + (TY0 + 12 - y) > 10) return false;
    if (x < X0 + 10 && y > SY1 - 10 && (X0 + 10 - x) + (y - (SY1 - 10)) > 8) return false;
    const tl = (x - X0) + (y - TY0);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 6 && br >= 6;
  }

  const crackMask = new Uint8Array(S * S);
  function line(x0, y0, x1, y1, w = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -w; dy <= w; dy++) {
        for (let dx = -w; dx <= w; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x >= 0 && x < S && y >= 0 && y < S && Math.abs(dx) + Math.abs(dy) <= w + (w > 0 ? 1 : 0)) {
            crackMask[y * S + x] = 1;
          }
        }
      }
    }
  }
  line(41, 27, 60, 50, 1); line(60, 50, 78, 66, 2); line(78, 66, 69, 100, 1); line(69, 100, 71, 121, 1);
  line(78, 66, 112, 57, 1); line(112, 57, 134, 68, 1);
  line(60, 50, 26, 66, 1);
  line(78, 66, 101, 93, 1); line(101, 93, 106, 116, 0);
  line(50, 78, 30, 100, 0);
  line(85, 29, 90, 61, 0);

  // Pre-bake slab sprite in local buffer (x=18..137, y=26..123 -> 120x98)
  const spW = 120, spH = 98;
  const spBuf = new Uint8Array(spW * spH); // 0=empty, 1=white, 2=black
  for (let j = 0; j < spH; j++) {
    const y = TY0 + j;
    for (let i = 0; i < spW; i++) {
      const x = X0 + i;
      if (!insideSlab(x, y)) continue;
      let edge = false;
      for (let d = 1; d <= 2 && !edge; d++) {
        if (!insideSlab(x - d, y) || !insideSlab(x + d, y) || !insideSlab(x, y - d) || !insideSlab(x, y + d)) edge = true;
      }
      const sidx = j * spW + i;
      if (edge || crackMask[y * S + x]) { spBuf[sidx] = 2; continue; }
      const bv = bayer[y & 3][x & 3];
      if (y <= TY1) {
        const lit = y <= TY0 + 3 || y >= TY1 - 2 || crackMask[(y - 3) * S + x];
        const grit = ((x * 7 + y * 13) % 19 === 0) ? 4 : 0;
        const dens = lit ? 1.5 : 6.8 + grit;
        spBuf[sidx] = bv < dens ? 2 : 1;
      } else {
        const dy = y - TY1;
        const dens = dy <= 2 || dy >= 19 ? 15 : 10.5 + ((x % 5 === 0) ? 2 : 0);
        spBuf[sidx] = bv < dens ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  const pebbles = [
    [30, 110, 0, 5], [66, 119, 8, 6], [108, 110, 18, 5], [129, 96, 26, 4], [44, 117, 34, 5]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sx = (t % 4 === 1) ? -2 : (t % 4 === 3) ? 2 : 0;
    let sy = 0;
    if (t >= 26 && t <= 30) sy = 7;
    else if (t === 25 || t === 31 || t === 32) sy = 2;
    else if (t >= 18 && t < 25 && (t & 1)) sy = 2;
    const ox = t < 33 ? sx : 0;
    data.fill(0);

    for (let j = 0; j < spH; j++) {
      const py = TY0 + sy + j;
      if (py < 0 || py >= S) continue;
      const rowOff = py * S;
      const sOff = j * spW;
      for (let i = 0; i < spW; i++) {
        const v = spBuf[sOff + i];
        if (v) data[rowOff + X0 + ox + i] = v === 2 ? BLACK : WHITE;
      }
    }

    // Falling debris pebbles tumbling off edges
    for (const [bx, by, delay, sz] of pebbles) {
      const pt = (t + delay) % 24;
      if (pt > 14) continue;
      const py = Math.round(by + pt * pt * 0.14);
      if (py >= S - 8) continue;
      const px = bx + ((delay & 1) ? -1 : 1) * Math.floor(pt * 0.35);
      const r = Math.floor(sz / 2);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const isEdge = Math.abs(dx) === r || Math.abs(dy) === r;
          plot(px + dx, py + dy, isEdge ? BLACK : (dy < 0 && dx < 0 ? WHITE : (bayer[(py + dy) & 3][(px + dx) & 3] < 8 ? BLACK : WHITE)));
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crumbling_floor_mono;
},
function(){
const mossy_brick_wall_mono = (() => {
  // 苔むす石レンガ壁 12fps・48コマ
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

  // Front wall bounds: 120x108 (occ 76.9%)
  const X0 = 18, X1 = 137, Y0 = 24, Y1 = 131;

  const rows = [
    [28, 16, [34, 25, 30, 27]],
    [47, 16, [23, 36, 21, 36]],
    [66, 16, [32, 27, 34, 23]],
    [85, 16, [25, 34, 27, 30]],
    [104, 16, [36, 23, 30, 27]],
    [122, 8, [30, 32, 25, 29]]
  ];

  const base = new Uint32Array(S * S);
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      const idx = y * S + x;
      if (x <= X0 + 1 || x >= X1 - 1 || y <= Y0 + 1 || y >= Y1 - 1) base[idx] = BLACK;
      else base[idx] = BLACK;
    }
  }
  for (const [ry, rh, widths] of rows) {
    let bx = X0 + 2;
    for (const wRaw of widths) {
      const bw = Math.min(wRaw, X1 - bx - 1);
      for (let dy = 0; dy < rh; dy++) {
        for (let dx = 0; dx < bw; dx++) {
          if (dx >= bw - 2 || dy >= rh - 2) continue;
          if ((dx === 0 || dx === bw - 3) && (dy === 0 || dy === rh - 3)) continue;
          const x = bx + dx, y = ry + dy;
          if (y >= Y1 - 1) continue;
          const bv = bayer[y & 3][x & 3];
          let dens;
          if (dy <= 1 || dx <= 1) dens = 1;
          else if (dy >= rh - 4 || dx >= bw - 4) dens = 11.5;
          else dens = ((x * 7 + y * 5) % 23 === 0) ? 10 : 6;
          base[y * S + x] = bv < dens ? BLACK : WHITE;
        }
      }
      bx += wRaw;
    }
  }

  // Hanging lush moss curtains draped along top and mortar joints
  const vines = [
    [30, 26, 27], [39, 26, 16], [55, 26, 34], [73, 26, 21],
    [91, 26, 44], [106, 26, 25], [120, 26, 32],
    [43, 62, 21], [82, 81, 25], [110, 62, 18]
  ];
  function stampMoss(x, y, col) {
    if (x > X0 + 1 && x < X1 - 1 && y > Y0 + 1 && y < Y1 - 1) base[y * S + x] = col;
  }
  for (let x = X0 + 2; x <= X1 - 2; x++) {
    const topH = 6 + ((x * 5) % 6);
    for (let dy = 0; dy < topH; dy++) {
      const y = Y0 + 2 + dy;
      const col = dy === topH - 1 ? BLACK : (dy <= 1 && ((x & 1) === 0) ? WHITE : (((x + dy * 2) % 3 === 0) ? WHITE : BLACK));
      stampMoss(x, y, col);
    }
  }
  for (const [vx, vy, len] of vines) {
    for (let i = 0; i < len; i++) {
      const hw = i < len * 0.55 ? 3 : i < len * 0.85 ? 2 : 1;
      for (let dx = -hw - 1; dx <= hw + 1; dx++) {
        if (Math.abs(dx) === hw + 1 || i === len - 1) stampMoss(vx + dx, vy + i, BLACK);
        else {
          const stip = (dx < 0 && ((i + dx) % 3 === 0)) || (dx === 0 && (i % 4 === 0));
          stampMoss(vx + dx, vy + i, stip ? WHITE : BLACK);
        }
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    // Sparkling water droplet forming at tip of longest vine (x=91, y=70) & falling
    const dxTip = 91, dyTip = 70;
    const dt = (t + 16) % N;
    if (dt < 14) {
      const r = dt < 6 ? 2 : 3;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy * 0.85);
        if (d <= r + 1.1) plot(dxTip + dx, dyTip + dy + 2, d > r - 0.1 ? BLACK : WHITE);
      }
    } else if (dt < 38) {
      const k = dt - 14;
      const py = Math.min(127, Math.round(dyTip + 5 + k * k * 0.10));
      if (py < 124) {
        // Ink-outlined teardrop with gleaming white highlight core
        for (let dy = -4; dy <= 3; dy++) {
          const w = dy < -1 ? 1 : dy < 2 ? 2 : 1;
          for (let dx = -w - 1; dx <= w + 1; dx++) {
            const isRim = Math.abs(dx) === w + 1 || dy === -4 || dy === 3;
            plot(dxTip + dx, py + dy, isRim ? BLACK : WHITE);
          }
        }
      } else {
        // Crisp splash droplets near bottom edge
        for (const [ox, oy] of [[-5, -1], [-4, 0], [5, -1], [4, 0], [0, -3]]) {
          plot(dxTip + ox, 126 + oy, WHITE);
          plot(dxTip + ox, 127 + oy, BLACK);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mossy_brick_wall_mono;
},
function(){
const wooden_floor_tile_mono = (() => {
  // 木の板張り床 12fps・48コマ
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

  const rowJoints = [
    [74], [50, 106], [83], [43, 99], [66]
  ];

  // Precompute woodcut plank density map (255=empty, 254=black)
  const densMap = new Uint8Array(S * S);
  densMap.fill(255);
  const topMask = new Uint8Array(S * S);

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
        topMask[idx] = 1;
        const ry = y - (TY0 + 2);
        const rowIdx = Math.max(0, Math.min(4, Math.floor(ry / 15)));
        const localY = ry - rowIdx * 15;
        const joints = rowJoints[rowIdx];
        const isHSeam = localY >= 13 && rowIdx < 4;
        const isVSeam = joints.some(j => x >= j && x <= j + 1);
        if (isHSeam || isVSeam) {
          densMap[idx] = 254;
        } else {
          // Crisp engraved wood-grain lines + iron nail heads near butt joints
          const grain = Math.sin(x * 0.095 + rowIdx * 2.1 + Math.sin(localY * 0.42) * 1.15);
          let dens = localY <= 1 ? 1 : (grain > 0.72 ? 2.5 : grain < -0.68 ? 10 : ((localY === 5 || localY === 9) && x % 7 < 4 ? 7.5 : 5));
          const nearNail = joints.some(j => Math.abs(x - (j - 5)) <= 1 || Math.abs(x - (j + 6)) <= 1);
          if (nearNail && (Math.abs(localY - 3) <= 1 || Math.abs(localY - 9) <= 1)) {
            dens = (localY === 2 || localY === 8) ? 0 : 16;
          }
          densMap[idx] = Math.round(dens);
        }
      } else {
        const dy = y - TY1;
        const seam = Math.abs(x - 66) <= 1;
        densMap[idx] = (seam || dy <= 2 || dy >= 18) ? 254 : (dy <= 5 ? 4 : 9);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bandCenter = 74 + Math.sin(ph) * 18;
    data.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const bd = densMap[idx];
        if (bd === 255) continue;
        if (bd === 254) { data[idx] = BLACK; continue; }
        let d = bd;
        if (topMask[idx]) {
          const diag = (x - bandCenter) + (y - 67) * 0.72;
          if (Math.abs(diag) < 14) {
            const strength = (1 - Math.abs(diag) / 14) * 5.8;
            d = Math.max(0, d - strength);
          }
        }
        data[idx] = bayer[y & 3][x & 3] < d ? BLACK : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_floor_tile_mono;
},
function(){
const checker_tile_floor_mono = (() => {
  // 市松模様の床 12fps・48コマ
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

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  // Exact 4x4 marble grid inside x=22..133 (112px = 4x28), y=30..101 (72px = 4x18)
  const cls = new Uint8Array(S * S); // 0=empty, 1=out, 2=whiteTile, 3=darkTile, 4=side
  const baseDens = new Uint8Array(S * S);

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
        const sx = Math.max(0, Math.min(111, x - 22));
        const sy = Math.max(0, Math.min(71, y - 30));
        const cx = Math.floor(sx / 28);
        const cy = Math.floor(sy / 18);
        const isWhite = ((cx + cy) & 1) === 0;
        const lx = sx % 28, ly = sy % 18;
        const vein = Math.sin(x * 0.17 + y * 0.24 + Math.sin(x * 0.065) * 2.1) > 0.90;
        if (x < 22 || x > 133 || y < 30 || y > 101) {
          cls[idx] = isWhite ? 2 : 3;
          baseDens[idx] = y >= 104 ? (isWhite ? 0 : 6) : (isWhite ? 2 : 14);
        } else {
          cls[idx] = isWhite ? 2 : 3;
          if (isWhite) {
            baseDens[idx] = (lx === 0 || ly === 0) ? 0 : vein ? 5.5 : 1.0;
          } else {
            baseDens[idx] = (lx === 0 || ly === 0) ? 6 : vein ? 15.5 : 12.2;
          }
        }
      } else {
        cls[idx] = 4;
        const sx = Math.max(0, Math.min(111, x - 22));
        const cx = Math.floor(sx / 28);
        const isWhite = ((cx + 3) & 1) === 0;
        const dy = y - TY1;
        baseDens[idx] = dy <= 2 || dy >= 18 ? 16 : (isWhite ? 4 : 13.5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t < 24 ? t / 24 : (48 - t) / 24;
    const sheenPos = -10 + u * 198;
    data.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const c = cls[idx];
        if (!c) continue;
        if (c === 1) { data[idx] = BLACK; continue; }
        const bv = bayer[y & 3][x & 3];
        if (c === 4) {
          data[idx] = bv < baseDens[idx] ? BLACK : WHITE;
          continue;
        }
        const dp = (x - X0) + (y - TY0) * 0.88 - sheenPos;
        let dens = baseDens[idx];
        if (Math.abs(dp) < 7.5) {
          dens = c === 2 ? 0 : (Math.abs(dp) < 3.0 ? 2.5 : 5.5);
        } else if (Math.abs(dp - 11.5) < 2.6) {
          dens = c === 2 ? 0 : 7.5;
        }
        data[idx] = bv < dens ? BLACK : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return checker_tile_floor_mono;
}
]);
