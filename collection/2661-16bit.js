window.pixelBatch("2661-16bit",[
function(){
const warp_floor_16bit = (() => {
  // ワープの魔法床 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [22, 22, 36];
  const ST_D = [64, 66, 84];
  const ST_M = [98, 102, 122];
  const ST_L = [138, 144, 166];
  const SIDE_D = [46, 48, 64];
  const SIDE_M = [74, 78, 98];
  const RUNE_D = [44, 92, 152];
  const RUNE_M = [78, 174, 232];
  const RUNE_L = [148, 226, 255];
  const RUNE_W = [240, 252, 255];

  const X0 = 8, X1 = 59, TY0 = 12, TY1 = 46, SY1 = 56;
  const cx = 33.5, cy = 29;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 2 && tr >= 2 && bl >= 2 && br >= 2;
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Clean double circle + crisp 4-point star emblem inside magic warp ring
  function isRune(x, y) {
    const dx = x - cx, dy = (y - cy) * 1.24;
    const r = Math.hypot(dx, dy);
    const outer = Math.abs(r - 15.0) < 0.72;
    const inner = Math.abs(r - 10.6) < 0.65;
    // Sharp 4-point star diamond + cardinal points extending to inner circle
    const adx = Math.abs(dx), ady = Math.abs(dy);
    const starEdge = Math.abs(adx * 0.7 + ady * 0.7 - 7.4) < 0.6 && r <= 10.8;
    const cross = (adx < 0.8 || ady < 0.8) && r > 3.2 && r <= 10.6;
    const centerOrb = r < 2.9;
    if (centerOrb) return 2;
    if (outer || inner || starEdge || cross) return 1;
    return 0;
  }

  const motes = [
    [29, 0], [33, 8], [38, 16], [31, 24], [36, 32], [34, 40]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweepAngle = (t / N) * Math.PI * 2; // clockwise
    d.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          const rn = isRune(x, y);
          if (rn > 0) {
            const ang = Math.atan2(y - cy, x - cx);
            const diff = ((ang - sweepAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
            const bright = diff < 1.25 || rn === 2;
            const superBright = diff < 0.48 || (rn === 2 && (t % 12 < 6));
            setPx(x, y, superBright ? RUNE_W : bright ? RUNE_L : diff < 2.6 ? RUNE_M : RUNE_D);
          } else {
            // Stone base with corner trim notches and subtle cyan reflection near center
            const dx = x - cx, dy = (y - cy) * 1.28;
            const r = Math.hypot(dx, dy);
            const border = x === X0 + 2 || x === X1 - 2 || y === TY0 + 2 || y === TY1 - 1;
            let c = border ? ST_D : (y === TY0 + 1 || y === TY1 ? ST_L : ST_M);
            if (r < 6 && ((x + y) & 1)) c = RUNE_D;
            if (((x * 7 + y * 13) % 19 === 0) && !border) c = ST_D;
            setPx(x, y, c);
          }
        } else {
          const dy = y - TY1;
          const runeSide = (x === 22 || x === 34 || x === 45) && dy >= 3 && dy <= 6;
          setPx(x, y, runeSide ? RUNE_M : dy === 1 || dy >= 8 ? SIDE_D : SIDE_M);
        }
      }
    }

    // Rising cyan light particles floating up from warp center and vanishing
    for (const [mx, delay] of motes) {
      const mt = (t + delay) % N;
      const py = Math.round(31 - (mt / N) * 23); // stays y>=8 inside canvas!
      const px = mx + Math.round(Math.sin(mt * 0.25 + mx) * 1.1);
      if (py >= 7 && mt < 42) {
        const col = mt < 14 ? RUNE_W : mt < 28 ? RUNE_L : RUNE_M;
        setPx(px, py, col);
        if (mt < 18) { setPx(px, py + 1, RUNE_M); }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return warp_floor_16bit;
},
function(){
const ancient_ruin_floor_16bit = (() => {
  // 古代遺跡の床 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [50, 38, 28];
  const ST_D = [122, 100, 74];
  const ST_M = [166, 138, 102];
  const ST_L = [206, 178, 132];
  const ST_HI = [232, 212, 170];
  const GROOVE = [78, 62, 46];
  const SIDE_D = [88, 70, 52];
  const SIDE_M = [128, 104, 76];
  const GOLD_M = [234, 186, 62];
  const GOLD_H = [255, 232, 118];
  const GOLD_W = [255, 252, 214];

  const X0 = 8, X1 = 59, TY0 = 12, TY1 = 46, SY1 = 56;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    // Chipped missing corners on top-right & bottom-left for ancient ruin look!
    if (x > X1 - 6 && y < TY0 + 6 && (x - (X1 - 6)) + (TY0 + 6 - y) > 5) return false;
    if (x < X0 + 5 && y > SY1 - 5 && (X0 + 5 - x) + (y - (SY1 - 5)) > 4) return false;
    // Small notch on left edge
    if (x <= X0 + 1 && y >= 25 && y <= 28) return false;
    const tl = (x - X0) + (y - TY0);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 2 && br >= 2;
  }

  // Carved geometric labyrinth/meander groove mask + ordered path coordinate for golden pulse
  const groovePath = [];
  const grooveMap = new Int16Array(S * S);
  grooveMap.fill(-1);

  function addSeg(x0, y0, x1, y1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      const idx = y * S + x;
      if (grooveMap[idx] === -1) {
        grooveMap[idx] = groovePath.length;
        groovePath.push([x, y]);
      }
    }
  }
  // Outer border meander flowing inward to geometric center
  addSeg(14, 18, 48, 18);
  addSeg(48, 18, 48, 39);
  addSeg(48, 39, 14, 39);
  addSeg(14, 39, 14, 24);
  addSeg(14, 24, 42, 24);
  addSeg(42, 24, 42, 33);
  addSeg(42, 33, 21, 33);
  addSeg(21, 33, 21, 29);
  addSeg(21, 29, 36, 29);
  const pathLen = groovePath.length;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const head = ((t + 16) % N) / N * (pathLen + 36) - 10;
    d.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          const gi = grooveMap[y * S + x];
          if (gi >= 0) {
            const dist = head - gi;
            if (dist >= 0 && dist < 5) setPx(x, y, GOLD_W);
            else if (dist >= 5 && dist < 14) setPx(x, y, GOLD_H);
            else if (dist >= 14 && dist < 24) setPx(x, y, GOLD_M);
            else setPx(x, y, GROOVE);
          } else {
            // Weathered sandstone face with bevel next to grooves
            const nearGrooveDown = grooveMap[(y - 1) * S + x] >= 0;
            const grit = (x * 7 + y * 11) % 19;
            let c = nearGrooveDown ? ST_HI : grit === 0 ? ST_D : grit > 15 ? ST_L : ST_M;
            if (y === TY0 + 1 || y === TY1) c = ST_L;
            // Weathering hairline crack top-right
            if (x > 44 && y < 22 && x + y === 64) c = GROOVE;
            setPx(x, y, c);
          }
        } else {
          const dy = y - TY1;
          const crack = (x === 26 && dy > 2) || (x === 44 && dy < 7);
          setPx(x, y, crack || dy === 1 || dy >= 8 ? SIDE_D : SIDE_M);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ancient_ruin_floor_16bit;
},
function(){
const coral_reef_bed_16bit = (() => {
  // サンゴ礁の海底 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [26, 46, 68];
  const SAND_D = [142, 178, 176];
  const SAND_M = [194, 212, 186];
  const SAND_L = [234, 232, 198];
  const CAUS = [120, 224, 246];
  const CAUS_W = [208, 250, 255];
  const SIDE_D = [76, 108, 126];
  const SIDE_M = [116, 148, 152];
  const ROCK_D = [64, 78, 104];
  const ROCK_M = [96, 114, 138];
  const ROCK_H = [138, 158, 178];
  const PK_D = [164, 54, 102];
  const PK_M = [234, 102, 148];
  const PK_H = [255, 178, 204];
  const OR_D = [166, 68, 36];
  const OR_M = [238, 122, 54];
  const OR_H = [255, 198, 118];
  const WHITE = [255, 255, 255];

  const X0 = 8, X1 = 59, TY0 = 22, TY1 = 50, SY1 = 59;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 3 && tr >= 3 && bl >= 3 && br >= 3;
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Helper to stamp outlined branching coral segments
  function drawCoralTree(segments, cols) {
    const pts = [];
    for (const [x0, y0, x1, y1, r] of segments) {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
      for (let i = 0; i <= steps; i++) {
        const cx = x0 + (x1 - x0) * i / steps;
        const cy = y0 + (y1 - y0) * i / steps;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.1) {
              const px = Math.round(cx + dx), py = Math.round(cy + dy);
              const col = dx < 0 && dy < 0 ? cols[2] : dx > 0 || dy > 0 ? cols[0] : cols[1];
              pts.push([px, py, col]);
            }
          }
        }
      }
    }
    for (const [px, py] of pts) {
      for (const [ox, oy] of [[-1,0],[1,0],[0,-1],[0,1]]) setPx(px + ox, py + oy, OUT);
    }
    for (const [px, py, col] of pts) setPx(px, py, col);
  }

  const pinkCoral = [
    [23, 39, 22, 27, 2.3],
    [22, 31, 15, 22, 1.8],
    [15, 22, 13, 17, 1.5],
    [22, 28, 28, 19, 1.7],
    [28, 19, 29, 14, 1.4],
    [22, 27, 20, 18, 1.5]
  ];
  const orangeCoral = [
    [43, 41, 44, 29, 2.1],
    [44, 33, 51, 25, 1.7],
    [44, 31, 38, 23, 1.6],
    [38, 23, 37, 18, 1.3],
    [51, 25, 53, 21, 1.3]
  ];

  const bubbles = [
    [31, 0], [26, 12], [41, 24], [34, 36], [47, 18]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    d.fill(0);

    // 1. Bright sandy seabed slab with undulating blue caustic light web!
    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          const w1 = Math.sin(x * 0.24 + y * 0.22 + ph);
          const w2 = Math.cos(x * 0.2 - y * 0.31 - ph);
          const net = Math.abs(w1 + w2);
          let c = y === TY1 ? SAND_L : ((x + y) % 7 === 0 ? SAND_D : SAND_M);
          if (net < 0.22) c = CAUS_W;
          else if (net < 0.44) c = ((x + y) & 1) ? CAUS : SAND_L;
          setPx(x, y, c);
        } else {
          const dy = y - TY1;
          setPx(x, y, dy === 1 || dy >= 7 ? SIDE_D : SIDE_M);
        }
      }
    }

    // 2. Small reef rocks tucked beneath coral bases
    const rocks = [[23, 39, 9, 5], [42, 41, 8, 5], [33, 44, 6, 4]];
    for (const [rx, ry, rw, rh] of rocks) {
      for (let dy = -rh; dy <= rh; dy++) {
        for (let dx = -rw; dx <= rw; dx++) {
          const dist = Math.hypot(dx / rw, dy / rh);
          if (dist > 1.0) continue;
          if (dist > 0.84) setPx(rx + dx, ry + dy, OUT);
          else setPx(rx + dx, ry + dy, dy < -1 ? ROCK_H : dy > 1 ? ROCK_D : ROCK_M);
        }
      }
    }

    // 3. Pink & orange branching corals
    drawCoralTree(pinkCoral, [PK_D, PK_M, PK_H]);
    drawCoralTree(orangeCoral, [OR_D, OR_M, OR_H]);

    // 4. Rising fine white bubbles drifting upward between corals
    for (const [bx0, delay] of bubbles) {
      const bt = (t + delay) % N;
      const by = Math.round(37 - (bt / N) * 28); // stays y>=9!
      const bx = Math.round(bx0 + Math.sin(ph * 2 + delay) * 1.4);
      if (by >= 8 && bt < 44) {
        if (bt % 24 < 12) {
          setPx(bx, by, WHITE);
          setPx(bx + 1, by, CAUS_W);
          setPx(bx, by + 1, CAUS);
        } else {
          setPx(bx, by, WHITE);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_reef_bed_16bit;
},
function(){
const waterfall_basin_16bit = (() => {
  // 滝つぼ 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [20, 26, 38];
  const ROCK_D = [64, 70, 84];
  const ROCK_M = [104, 112, 126];
  const ROCK_H = [152, 160, 174];
  const W_DEEP = [14, 72, 108];
  const W_MID = [26, 128, 158];
  const W_LIGHT = [68, 188, 206];
  const FOAM = [212, 246, 255];
  const WHITE = [255, 255, 255];

  const cx = 33.5, cy = 34;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Organic rocky ring surrounding round deep teal plunge basin
  function inOuter(x, y) {
    const nx = (x - cx) / 25.5;
    const ny = (y - cy) / 21.0;
    const bump = Math.sin(x * 0.34 + 0.5) * 0.08 + Math.cos(y * 0.38 - 0.3) * 0.08;
    return nx * nx + ny * ny + bump < 1.0;
  }
  function inPool(x, y) {
    const nx = (x - cx) / 18.2;
    const ny = (y - (cy - 1)) / 13.5;
    const bump = Math.sin(x * 0.32) * 0.05 + Math.cos(y * 0.35) * 0.05;
    return nx * nx + ny * ny + bump < 1.0;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    d.fill(0);

    for (let y = 10; y <= 58; y++) {
      for (let x = 7; x <= 60; x++) {
        if (!inOuter(x, y)) continue;
        const edge = !inOuter(x - 1, y) || !inOuter(x + 1, y) || !inOuter(x, y - 1) || !inOuter(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (inPool(x, y)) {
          const pd = Math.hypot((x - cx) / 17.5, (y - (cy - 1)) / 12.8);
          let c = pd < 0.45 ? W_DEEP : pd < 0.78 ? W_MID : W_LIGHT;
          // Deep wet bank lip shadow along northern rock rim
          if (!inPool(x, y - 1) || !inPool(x, y - 2)) c = W_DEEP;

          // Double expanding concentric white ripples radiating from impact center!
          for (const off of [0, 24]) {
            const rp = ((t + off) % N) / N;
            const rr = 0.22 + rp * 0.72;
            if (Math.abs(pd - rr) < 0.08 && rp < 0.94) {
              c = rp < 0.48 ? WHITE : FOAM;
            }
          }

          // Churning white foam collar right around central plunge spot
          const churn = Math.sin(Math.atan2(y - (cy - 1), x - cx) * 6 + ph * 2) * 0.04;
          if (pd < 0.26 + churn) {
            c = ((x + y + (t >> 2)) & 1) ? WHITE : FOAM;
          }
          setPx(x, y, c);
        } else {
          // Surrounding carved gray rock bank (lower half shows cliff thickness)
          const innerEdge = inPool(x - 1, y) || inPool(x + 1, y) || inPool(x, y - 1) || inPool(x, y + 1);
          if (innerEdge) { setPx(x, y, OUT); continue; }
          const strata = Math.sin(x * 0.28 + y * 0.42);
          let c = y > 47 ? ROCK_D : (y < 23 || strata > 0.48) ? ROCK_H : ROCK_M;
          if ((x * 5 + y * 11) % 13 === 0) c = ROCK_D;
          setPx(x, y, c);
        }
      }
    }

    // Active jumping white splash droplets popping around the plunge center!
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + (t * 0.05);
      const dt = (t + i * 8) % 16;
      const dist = 3 + dt * 0.48;
      const sx = Math.round(cx + Math.cos(ang) * dist);
      const sy = Math.round(cy - 1 + Math.sin(ang) * dist * 0.55 - (dt * 0.85 - dt * dt * 0.065));
      setPx(sx, sy, WHITE);
      if (dt < 8) setPx(sx, sy + 1, FOAM);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterfall_basin_16bit;
},
function(){
const hot_spring_pool_16bit = (() => {
  // 露天の岩湯 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [30, 32, 42];
  const ROCK_D = [74, 72, 80];
  const ROCK_M = [114, 112, 120];
  const ROCK_H = [162, 160, 166];
  const W_D = [146, 194, 206];
  const W_M = [194, 226, 232];
  const W_L = [228, 244, 246];
  const WHITE = [255, 255, 255];
  const STEAM_EDGE = [198, 214, 232];

  const cx = 33.5, cy = 40;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Round boulder ring enclosing a milky-white steaming hot spring pool
  const boulders = [
    [14, 38, 7.5, 6.2], [22, 30, 8.2, 6.0], [34, 27, 9.5, 6.2], [46, 30, 8.2, 6.2],
    [53, 39, 7.2, 6.5], [47, 48, 8.2, 6.5], [35, 51, 9.2, 6.2], [22, 49, 8.5, 6.5],
    [15, 45, 6.8, 5.8]
  ];

  function inWater(x, y) {
    return Math.hypot((x - cx) / 17.5, (y - cy) / 10.5) < 1.0;
  }

  function paintBoulder(bx, by, rx, ry) {
    const minX = Math.floor(bx - rx - 1), maxX = Math.ceil(bx + rx + 1);
    const minY = Math.floor(by - ry - 1), maxY = Math.ceil(by + ry + 1);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - bx) / rx, ny = (y - by) / ry;
        const dist = nx * nx + ny * ny;
        if (dist > 1.0) continue;
        if (dist > 0.72) setPx(x, y, OUT);
        else {
          const lit = -nx * 0.35 - ny * 0.75;
          setPx(x, y, lit > 0.25 ? ROCK_H : lit < -0.2 ? ROCK_D : ROCK_M);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    d.fill(0);

    // 1. Back boulders
    for (let i = 0; i < 5; i++) paintBoulder(...boulders[i]);

    // 2. Milky-white gently rippling hot spring surface
    for (let y = 28; y <= 52; y++) {
      for (let x = 14; x <= 53; x++) {
        if (!inWater(x, y)) continue;
        const w = Math.sin(x * 0.26 + ph) * 0.5 + Math.cos(y * 0.45 - ph) * 0.5;
        let c = w > 0.45 ? WHITE : w > -0.15 ? W_L : w > -0.55 ? W_M : W_D;
        if (y < 33) c = W_D; // soft inner shadow from back rocks
        setPx(x, y, c);
      }
    }

    // 3. Front boulders
    for (let i = 5; i < boulders.length; i++) paintBoulder(...boulders[i]);

    // 4. Two curling white steam ribbons rising lazily upward (with subtle slate-blue edge so clearly visible on #dee5f0!)
    const ribbons = [
      [27, 0],
      [41, 18]
    ];
    for (const [rx, off] of ribbons) {
      for (let s = 0; s < 24; s++) {
        const y = 37 - s; // stays y=14..37
        if (y < 10) continue;
        const sway = Math.sin(ph - s * 0.22 + off) * (1.8 + s * 0.14);
        const cxS = Math.round(rx + sway);
        const hw = s < 5 ? 1 : s < 16 ? 2 : 1;
        // Softly fade near top using checkerboard dither
        const keep = s < 18 || ((cxS + y + (t >> 2)) & 1) === 0;
        if (!keep) continue;
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(dx) === hw && (s > 12)) {
            if (((dx + y) & 1) === 0) setPx(cxS + dx, y, STEAM_EDGE);
          } else {
            setPx(cxS + dx, y, Math.abs(dx) === hw ? STEAM_EDGE : WHITE);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_spring_pool_16bit;
},
function(){
const spike_floor_16bit = (() => {
  // とげの罠床 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [22, 20, 30];
  const ST_D = [56, 56, 70];
  const ST_M = [88, 90, 106];
  const ST_L = [124, 128, 144];
  const SIDE_D = [42, 42, 54];
  const SIDE_M = [66, 68, 82];
  const HOLE_D = [14, 12, 20];
  const HOLE_RIM = [44, 42, 56];
  const SP_D = [104, 118, 142];
  const SP_M = [166, 182, 206];
  const SP_L = [222, 236, 250];
  const WHITE = [255, 255, 255];

  const X0 = 8, X1 = 59, TY0 = 14, TY1 = 47, SY1 = 56;
  const holes = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      holes.push([18 + c * 15.5, 21 + r * 10]);
    }
  }

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 2 && tr >= 2 && bl >= 2 && br >= 2;
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Offset phase so frame 0 shows spikes sharply extended with gleaming tips!
    const kt = (t + 14) % N;
    let ext;
    if (kt < 6) ext = kt / 6;           // snap out fast
    else if (kt < 24) ext = 1.0;        // hold extended
    else if (kt < 32) ext = 1 - (kt - 24) / 8; // retract smoothly
    else ext = 0.0;                     // hidden underneath

    d.fill(0);

    // 1. Dark gray stone tile with 9 round holes
    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          let hit = 0;
          for (const [hx, hy] of holes) {
            const dist = Math.hypot((x - hx) / 3.6, (y - hy) / 2.6);
            if (dist < 1.0) { hit = 2; break; }
            if (dist < 1.28) { hit = 1; break; }
          }
          if (hit === 2) setPx(x, y, HOLE_D);
          else if (hit === 1) setPx(x, y, HOLE_RIM);
          else {
            const border = x === X0 + 2 || x === X1 - 2 || y === TY0 + 2 || y === TY1 - 1;
            const c = border ? ST_D : (y === TY0 + 1 || y === TY1 ? ST_L : ((x * 5 + y * 9) % 17 === 0 ? ST_D : ST_M));
            setPx(x, y, c);
          }
        } else {
          const dy = y - TY1;
          setPx(x, y, dy === 1 || dy >= 7 || x % 14 === 0 ? SIDE_D : SIDE_M);
        }
      }
    }

    // 2. Draw spikes row by row (back to front) emerging from the 9 round holes
    const spikeH = Math.round(ext * 11);
    if (spikeH > 0) {
      for (const [hxf, hyf] of holes) {
        const hx = Math.round(hxf), hy = Math.round(hyf);
        for (let h = 0; h < spikeH; h++) {
          const y = hy - h;
          const hw = Math.floor((1 - h / (spikeH + 0.5)) * 2.6);
          setPx(hx - hw - 1, y, OUT);
          setPx(hx + hw + 1, y, OUT);
          for (let dx = -hw; dx <= hw; dx++) {
            const c = h === spikeH - 1 ? WHITE : dx < 0 ? SP_L : dx > 0 ? SP_D : SP_M;
            setPx(hx + dx, y, c);
          }
        }
        // Tip gleam flash while held extended
        if (ext >= 0.99 && kt >= 10 && kt <= 20) {
          const tipY = hy - spikeH + 1;
          const f = kt - 10;
          if (f >= 2 && f <= 8) {
            setPx(hx, tipY - 1, WHITE);
            if (f >= 4 && f <= 6) {
              setPx(hx - 1, tipY, WHITE);
              setPx(hx + 1, tipY, WHITE);
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spike_floor_16bit;
},
function(){
const crumbling_floor_16bit = (() => {
  // 崩れる石床 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [24, 22, 32];
  const CRACK = [18, 16, 24];
  const ST_D = [68, 66, 78];
  const ST_M = [108, 106, 118];
  const ST_L = [152, 150, 162];
  const SIDE_D = [48, 46, 56];
  const SIDE_M = [78, 76, 88];

  const X0 = 8, X1 = 59, TY0 = 12, TY1 = 44, SY1 = 54;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    // Jagged chipped perimeter suggesting imminent collapse
    if ((x === X0 || x === X1) && (y === 20 || y === 31 || y === 39)) return false;
    if (x > X1 - 5 && y < TY0 + 5 && (x - (X1 - 5)) + (TY0 + 5 - y) > 4) return false;
    if (x < X0 + 4 && y > SY1 - 4 && (X0 + 4 - x) + (y - (SY1 - 4)) > 3) return false;
    const tl = (x - X0) + (y - TY0);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 2 && br >= 2;
  }

  // Deep crisscrossing cracks
  const crackMask = new Uint8Array(S * S);
  function line(x0, y0, x1, y1, thick = 0) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      if (x >= 0 && x < S && y >= 0 && y < S) {
        crackMask[y * S + x] = 1;
        if (thick && x + 1 < S) crackMask[y * S + x + 1] = 1;
      }
    }
  }
  line(18, 12, 26, 22, 1); line(26, 22, 34, 29, 1); line(34, 29, 30, 44, 1); line(30, 44, 31, 53, 1);
  line(34, 29, 49, 25, 1); line(49, 25, 58, 30, 0);
  line(26, 22, 11, 29, 0);
  line(34, 29, 44, 41, 1); line(44, 41, 46, 51, 0);
  line(22, 34, 13, 44, 0);
  line(37, 13, 39, 27, 0);

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Falling debris pebbles tumbling off edges
  const pebbles = [
    [13, 48, 0, 2], [29, 52, 8, 3], [47, 48, 18, 2], [56, 42, 26, 2], [19, 51, 34, 2]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Tremble jitter + sudden brief drop and bounce back
    const sx = (t % 4 === 1) ? -1 : (t % 4 === 3) ? 1 : 0;
    let sy = 0;
    if (t >= 26 && t <= 30) sy = 3;
    else if (t === 25 || t === 31 || t === 32) sy = 1;
    else if (t >= 18 && t < 25 && (t & 1)) sy = 1;
    const ox = t < 22 ? sx : (t < 33 ? sx : 0);

    d.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        const px = x + ox, py = y + sy;
        if (edge) { setPx(px, py, OUT); continue; }
        if (crackMask[y * S + x]) { setPx(px, py, CRACK); continue; }

        if (y <= TY1) {
          const lit = y === TY0 + 1 || y === TY1 || crackMask[(y - 1) * S + x];
          const grit = (x * 7 + y * 13) % 15 === 0;
          setPx(px, py, lit ? ST_L : grit ? ST_D : ST_M);
        } else {
          const dy = y - TY1;
          setPx(px, py, dy === 1 || dy >= 8 ? SIDE_D : SIDE_M);
        }
      }
    }

    // Small falling stones spilling downward and resetting cleanly
    for (const [bx, by, delay, sz] of pebbles) {
      const pt = (t + delay) % 24;
      if (pt > 14) continue;
      const py = Math.round(by + pt * pt * 0.085);
      if (py >= S - 3) continue;
      const px = bx + (delay & 1 ? -1 : 1) * Math.floor(pt * 0.16);
      setPx(px, py, ST_M);
      setPx(px + 1, py, ST_L);
      if (sz >= 2) {
        setPx(px, py + 1, ST_D);
        setPx(px + 1, py + 1, OUT);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crumbling_floor_16bit;
},
function(){
const mossy_brick_wall_16bit = (() => {
  // 苔むす石レンガ壁 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [24, 24, 30];
  const MORTAR = [48, 50, 56];
  const BR_D = [84, 86, 94];
  const BR_M = [122, 124, 132];
  const BR_L = [164, 166, 174];
  const MOSS_D = [26, 76, 38];
  const MOSS_M = [52, 132, 52];
  const MOSS_H = [118, 196, 76];
  const DROP_M = [116, 212, 248];
  const DROP_W = [238, 252, 255];

  const X0 = 8, X1 = 59, Y0 = 10, Y1 = 56;
  const cls = new Uint8Array(S * S); // 0=empty, 1=out, 2=mortar, 3=brD, 4=brM, 5=brL

  // Irregular brick layout
  const rows = [
    [12, 7, [15, 11, 13, 12]],
    [20, 7, [10, 16, 9, 15]],
    [28, 7, [14, 12, 15, 10]],
    [36, 7, [11, 15, 12, 13]],
    [44, 7, [16, 10, 13, 12]],
    [52, 4, [13, 14, 11, 13]]
  ];

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (x === X0 || x === X1 || y === Y0 || y === Y1) cls[y * S + x] = 1;
      else cls[y * S + x] = 2;
    }
  }
  for (const [ry, rh, widths] of rows) {
    let bx = X0 + 1;
    for (let i = 0; i < widths.length; i++) {
      const bw = Math.min(widths[i], X1 - bx);
      for (let dy = 0; dy < rh; dy++) {
        for (let dx = 0; dx < bw; dx++) {
          if (dx === bw - 1 || dy === rh - 1) continue;
          if ((dx === 0 || dx === bw - 2) && (dy === 0 || dy === rh - 2)) continue;
          const x = bx + dx, y = ry + dy;
          if (y >= Y1) continue;
          const shade = (dy === 0 || dx === 0) ? 5 : (dy === rh - 2 || dx === bw - 2) ? 3 : 4;
          cls[y * S + x] = ((x * 7 + y * 5) % 19 === 0 && shade === 4) ? 3 : shade;
        }
      }
      bx += widths[i];
    }
  }

  // Hanging dark green moss curtains from mortar joints
  const vines = [
    [13, 11, 12], [17, 11, 7], [24, 11, 15], [32, 11, 9],
    [40, 11, 19], [46, 11, 11], [52, 11, 14],
    [19, 27, 9], [36, 35, 11], [48, 27, 8]
  ];

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    d.fill(0);

    // 1. Irregular stone brick wall
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const tp = cls[y * S + x];
        if (tp === 0) continue;
        if (tp === 1) setPx(x, y, OUT);
        else if (y === Y0 + 1) setPx(x, y, BR_L); // top stone lip
        else if (tp === 2) setPx(x, y, MORTAR);
        else setPx(x, y, tp === 5 ? BR_L : tp === 3 ? BR_D : BR_M);
      }
    }

    // 2. Thick lush moss patches draped along top and spilling down joints
    for (let x = X0 + 1; x <= X1 - 1; x++) {
      const topH = 2 + ((x * 5) % 3);
      for (let dy = 0; dy < topH; dy++) {
        const c = dy === 0 ? MOSS_H : dy === topH - 1 ? MOSS_D : MOSS_M;
        setPx(x, Y0 + 1 + dy, c);
      }
    }
    for (const [vx, vy, len] of vines) {
      for (let i = 0; i < len; i++) {
        const hw = i < len * 0.55 ? 1 : 0;
        const sway = (i > 6 && (t >= 18 && t <= 30)) ? (i % 2 === 0 ? 0 : 1) : 0;
        for (let dx = -hw; dx <= hw; dx++) {
          const c = dx === -hw && i % 3 === 0 ? MOSS_H : i > len - 3 || dx === hw ? MOSS_D : MOSS_M;
          setPx(vx + dx + (i > len - 4 ? sway * 0 : 0), vy + i, c);
        }
      }
    }

    // 3. Clear sparkling water droplet forming at the tip of longest moss vine (x=40, y=30) & falling!
    const dxTip = 40, dyTip = 30;
    const dt = (t + 16) % N; // frame 0 shows droplet gleaming mid-fall!
    if (dt < 14) {
      // Swelling teardrop hanging from moss tip
      setPx(dxTip, dyTip, DROP_W);
      if (dt > 5) {
        setPx(dxTip, dyTip + 1, DROP_M);
        setPx(dxTip - 1, dyTip + 1, OUT);
        setPx(dxTip + 1, dyTip + 1, OUT);
      }
    } else if (dt < 38) {
      // Falling sparkling water droplet
      const k = dt - 14;
      const py = Math.min(55, Math.round(dyTip + 2 + k * k * 0.046));
      if (py < 54) {
        setPx(dxTip, py - 1, DROP_W);
        setPx(dxTip, py, DROP_M);
        setPx(dxTip - 1, py, DROP_W);
        setPx(dxTip + 1, py, OUT);
        setPx(dxTip, py + 1, OUT);
      } else {
        // Tiny splash twinkle near bottom brick edge
        setPx(dxTip - 2, 54, DROP_W);
        setPx(dxTip + 2, 54, DROP_W);
        setPx(dxTip, 53, DROP_M);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mossy_brick_wall_16bit;
},
function(){
const wooden_floor_tile_16bit = (() => {
  // 木の板張り床 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [46, 26, 16];
  const SEAM = [72, 42, 24];
  const WD_D = [122, 74, 40];
  const WD_M = [164, 106, 58];
  const WD_L = [198, 138, 82];
  const WD_HI = [232, 184, 124];
  const SUN_L = [255, 232, 178];
  const SIDE_D = [86, 50, 28];
  const SIDE_M = [128, 80, 44];
  const NAIL = [58, 54, 62];
  const NAIL_HI = [162, 164, 174];

  const X0 = 8, X1 = 59, TY0 = 12, TY1 = 46, SY1 = 56;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 2 && tr >= 2 && bl >= 2 && br >= 2;
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  function warmMix(c, amt) {
    return [
      Math.round(c[0] + (SUN_L[0] - c[0]) * amt),
      Math.round(c[1] + (SUN_L[1] - c[1]) * amt),
      Math.round(c[2] + (SUN_L[2] - c[2]) * amt)
    ];
  }

  // Plank vertical stagger joints per row (row height = 7)
  const rowJoints = [
    [32], [22, 46], [36], [19, 43], [29]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bandCenter = 32 + Math.sin(ph) * 7.5;
    d.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          const ry = y - (TY0 + 1);
          const rowIdx = Math.min(4, Math.floor(ry / 7));
          const localY = ry % 7;
          const joints = rowJoints[rowIdx];
          const isHSeam = localY === 6 && rowIdx < 4;
          const isVSeam = joints.includes(x);
          let c;
          if (isHSeam || isVSeam) {
            c = SEAM;
          } else {
            // Subtle warm wood grain wave & small iron nail heads near joints
            const grain = Math.sin(x * 0.22 + rowIdx * 2.1 + Math.sin(localY * 0.8) * 1.1);
            if (localY === 0) c = WD_L;
            else if (grain > 0.72) c = WD_L;
            else if (grain < -0.68) c = WD_D;
            else c = (rowIdx & 1) ? WD_M : WD_M;
            // Nail heads
            const nearNailX = joints.some(j => x === j - 2 || x === j + 2);
            if (nearNailX && (localY === 1 || localY === 4)) {
              c = localY === 1 ? NAIL_HI : NAIL;
            }
          }
          // Soft diagonal light band gently swaying back and forth
          const diag = (x - bandCenter) + (y - 29) * 0.72;
          if (Math.abs(diag) < 6.5) {
            const strength = (1 - Math.abs(diag) / 6.5) * 0.48;
            if (strength > 0.16 || ((x + y) & 1) === 0) {
              c = warmMix(c, strength);
            }
          }
          setPx(x, y, c);
        } else {
          // Cross-section plank front face
          const dy = y - TY1;
          const plankEdge = (x === 29);
          setPx(x, y, plankEdge || dy === 1 || dy >= 8 ? SIDE_D : (dy === 2 ? WD_L : SIDE_M));
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_floor_tile_16bit;
},
function(){
const checker_tile_floor_16bit = (() => {
  // 市松模様の床 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  // Strong cool slate outline so white marble squares pop against #dee5f0!
  const OUT = [24, 30, 48];
  const WH_D = [184, 198, 218];
  const WH_M = [228, 236, 246];
  const WH_HI = [255, 255, 255];
  const BL_D = [34, 46, 74];
  const BL_M = [52, 68, 102];
  const BL_L = [78, 98, 136];
  const SHEEN_B = [164, 194, 232];
  const SIDE_W = [166, 178, 200];
  const SIDE_B = [36, 48, 76];

  const X0 = 8, X1 = 59, TY0 = 11, TY1 = 46, SY1 = 56;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 2 && tr >= 2 && bl >= 2 && br >= 2;
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Ping-pong smooth diagonal glossy band gliding across and back
    const u = t < 24 ? t / 24 : (48 - t) / 24;
    const sheenPos = -4 + u * 86;
    d.fill(0);

    // Exact 4x4 marble grid inside x=10..57 (48px = 4x12), y=13..44 (32px = 4x8)
    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          const sx = Math.max(0, Math.min(47, x - 10));
          const sy = Math.max(0, Math.min(31, y - 13));
          const cx = Math.floor(sx / 12);
          const cy = Math.floor(sy / 8);
          const isWhite = ((cx + cy) & 1) === 0;
          const localX = sx % 12;
          const localY = sy % 8;

          // Thin framed marble slab trim border around outer top edge
          if (x === 9 || x === 58 || y === 12 || y === 45 || y === 46) {
            setPx(x, y, y === 46 ? (isWhite ? WH_HI : BL_L) : (isWhite ? WH_D : BL_D));
            continue;
          }

          const vein = Math.sin(x * 0.4 + y * 0.55 + Math.sin(x * 0.15) * 2) > 0.88;
          let c;
          if (isWhite) {
            c = localY === 0 || localX === 0 ? WH_HI : vein ? WH_D : WH_M;
          } else {
            c = localY === 0 || localX === 0 ? BL_L : vein ? BL_D : BL_M;
          }

          // Polished glossy white diagonal reflection band sweeping cleanly across
          const dp = (x - X0) + (y - TY0) * 0.88 - sheenPos;
          if (Math.abs(dp) < 3.4) {
            c = isWhite ? WH_HI : SHEEN_B;
            if (Math.abs(dp) < 1.3 && !isWhite) c = WH_M;
          } else if (Math.abs(dp - 5.2) < 1.2) {
            c = isWhite ? WH_HI : BL_L;
          }
          setPx(x, y, c);
        } else {
          const sx = Math.max(0, Math.min(47, x - 10));
          const cx = Math.floor(sx / 12);
          const isWhite = ((cx + 3) & 1) === 0;
          const dy = y - TY1;
          setPx(x, y, dy === 1 ? (isWhite ? WH_D : OUT) : dy >= 8 ? OUT : (isWhite ? SIDE_W : SIDE_B));
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return checker_tile_floor_16bit;
}
]);
