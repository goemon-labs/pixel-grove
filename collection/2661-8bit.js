window.pixelBatch("2661-8bit",[
function(){
const warp_floor_8bit = (() => {
  // ワープの魔法床　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#161624";
  const ST_D = "#3a3e50", ST_M = "#54586c", ST_L = "#7c829a";
  const SIDE_D = "#2c2e3e", SIDE_M = "#464a5e";
  const R_D = "#2c5c98", R_M = "#4eaee8", R_L = "#94e2ff", R_W = "#f0fcff";

  const X0 = 2, X1 = 21, TY0 = 4, TY1 = 16, SY1 = 19;
  const cx = 11.5, cy = 10;
  const motes = [[10, 0], [12, 16], [13, 32]];

  function inside(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    return !((x === X0 || x === X1) && (y === TY0 || y === SY1));
  }
  // Cleaner crisp magic double-ring + diamond star rune pattern
  function isRune(x, y) {
    const dx = x - cx, dy = (y - cy) * 1.3;
    const r = Math.hypot(dx, dy);
    if (r < 0.9) return 2;
    const outer = Math.abs(r - 5.9) < 0.48;
    const inner = Math.abs(r - 3.3) < 0.46;
    const cross = (Math.abs(dx) < 0.55 || Math.abs(dy) < 0.55) && r > 1.6 && r <= 5.5;
    return (outer || inner || cross) ? 1 : 0;
  }
  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sweep = (t / N) * Math.PI * 2;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (y <= TY1) {
          const rn = isRune(x, y);
          if (rn > 0) {
            const ang = Math.atan2(y - cy, x - cx);
            const diff = ((ang - sweep) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
            const col = (diff < 0.65 || (rn === 2 && (t % 12 < 6))) ? R_W : (diff < 1.6 || rn === 2) ? R_L : diff < 2.8 ? R_M : R_D;
            px(x, y, col);
          } else {
            const border = x === X0 + 1 || x === X1 - 1 || y === TY0 + 1 || y === TY1;
            px(x, y, border ? (y === TY1 ? ST_L : ST_D) : ST_M);
          }
        } else {
          const sideRune = (x === 7 || x === 12 || x === 16) && y === 18;
          px(x, y, sideRune ? R_M : y === TY1 + 1 || y === SY1 - 1 ? SIDE_D : SIDE_M);
        }
      }
    }

    // Rising cyan light particles floating up from warp center
    for (const [mx, delay] of motes) {
      const mt = (t + delay) % N;
      const py = Math.round(10 - (mt / N) * 8);
      const pxx = mx + Math.round(Math.sin(mt * 0.35 + mx) * 0.6);
      if (py >= 2 && mt < 42) px(pxx, py, mt < 14 ? R_W : mt < 28 ? R_L : R_M);
    }
    return canvas;
  };
})();
return warp_floor_8bit;
},
function(){
const ancient_ruin_floor_8bit = (() => {
  // 古代遺跡の床　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#32261c", GROOVE = "#4e3e2e";
  const ST_D = "#7a644a", ST_M = "#a68a66", ST_L = "#ceb284", ST_HI = "#e8d4aa";
  const SIDE_D = "#584634", SIDE_M = "#80684c";
  const G_M = "#eaba3e", G_H = "#ffe876", G_W = "#fffcd6";

  const X0 = 2, X1 = 21, TY0 = 4, TY1 = 16, SY1 = 19;

  function inside(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    // Chipped corners top-right and bottom-left
    if (x >= X1 - 2 && y <= TY0 + 2 && (x - (X1 - 2)) + (TY0 + 2 - y) > 2) return false;
    if (x <= X0 + 1 && y >= SY1 - 1) return false;
    if (x === X0 && (y === 9 || y === 10)) return false;
    if ((x === X0 && y === TY0) || (x === X1 && y === SY1)) return false;
    return true;
  }

  // Ordered geometric spiral meander path across top stone slab
  const path = [];
  const pMap = new Int16Array(S * S);
  pMap.fill(-1);
  function addSeg(x0, y0, x1, y1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      const idx = y * S + x;
      if (pMap[idx] === -1) { pMap[idx] = path.length; path.push([x, y]); }
    }
  }
  addSeg(5, 6, 17, 6);
  addSeg(17, 6, 17, 14);
  addSeg(17, 14, 5, 14);
  addSeg(5, 14, 5, 9);
  addSeg(5, 9, 14, 9);
  addSeg(14, 9, 14, 11);
  addSeg(14, 11, 8, 11);
  const pLen = path.length;

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const head = ((t + 16) % N) / N * (pLen + 14) - 4;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (y <= TY1) {
          const gi = pMap[y * S + x];
          if (gi >= 0) {
            const d = head - gi;
            px(x, y, d >= 0 && d < 3 ? G_W : d >= 3 && d < 7 ? G_H : d >= 7 && d < 12 ? G_M : GROOVE);
          } else {
            const below = pMap[(y - 1) * S + x] >= 0;
            const grit = ((x * 7 + y * 11) % 13 === 0);
            let col = below ? ST_HI : y === TY0 + 1 || y === TY1 ? ST_L : grit ? ST_D : ST_M;
            if (x > 16 && y < 7) col = GROOVE;
            px(x, y, col);
          }
        } else {
          const crack = (x === 9 && y >= 18) || (x === 16 && y === 17);
          px(x, y, crack || y === TY1 + 1 || y === SY1 - 1 ? SIDE_D : SIDE_M);
        }
      }
    }
    return canvas;
  };
})();
return ancient_ruin_floor_8bit;
},
function(){
const coral_reef_bed_8bit = (() => {
  // サンゴ礁の海底　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#1a2e44";
  // Slightly warmer sandy tones keep seabed distinct from #dee5f0
  const SAND_D = "#9ab2a6", SAND_M = "#c8cf9e", SAND_L = "#e6e0b4";
  const CAUS = "#68d8f0", CAUS_W = "#ccf8ff";
  const SIDE_D = "#4c6c7e", SIDE_M = "#749498";
  const RK_D = "#404e68", RK_M = "#60728a", RK_H = "#8a9eb2";
  const PK_D = "#a42e5c", PK_M = "#ea588a", PK_H = "#ffb2cc";
  const OR_D = "#a63e1e", OR_M = "#ee742c", OR_H = "#ffc670";
  const WHITE = "#ffffff";

  const X0 = 2, X1 = 21, TY0 = 9, TY1 = 18, SY1 = 21;
  const bubbles = [[11, 0], [9, 16], [14, 32]];

  function inside(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    return !((x === X0 || x === X1) && (y === TY0 || y === SY1));
  }
  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  const pinkPts = [
    [7, 14, PK_M], [8, 14, PK_D], [7, 13, PK_M], [8, 13, PK_D],
    [7, 12, PK_M], [7, 11, PK_M], [6, 11, PK_H], [5, 10, PK_M], [5, 9, PK_H], [4, 8, PK_H],
    [8, 10, PK_D], [9, 9, PK_M], [9, 8, PK_H], [7, 9, PK_H], [7, 8, PK_H], [7, 7, PK_H]
  ];
  const orgPts = [
    [15, 15, OR_M], [16, 15, OR_D], [15, 14, OR_M], [16, 14, OR_D],
    [15, 13, OR_M], [15, 12, OR_M], [14, 11, OR_H], [13, 10, OR_H], [13, 9, OR_M],
    [16, 12, OR_D], [17, 11, OR_M], [18, 10, OR_H], [18, 9, OR_M], [15, 10, OR_H], [15, 9, OR_H]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }
        if (y <= TY1) {
          const net = Math.abs(Math.sin(x * 0.65 + y * 0.55 + ph) + Math.cos(x * 0.5 - y * 0.75 - ph));
          let col = y === TY1 ? SAND_L : ((x + y) % 5 === 0 ? SAND_D : SAND_M);
          if (net < 0.25) col = CAUS_W;
          else if (net < 0.48) col = ((x + y) & 1) ? CAUS : SAND_L;
          px(x, y, col);
        } else {
          px(x, y, y === TY1 + 1 || y === SY1 - 1 ? SIDE_D : SIDE_M);
        }
      }
    }

    for (const [rx, ry] of [[7, 15], [15, 16], [11, 16]]) {
      px(rx - 1, ry, RK_H); px(rx, ry, RK_M); px(rx + 1, ry, RK_D);
      px(rx - 2, ry + 1, RK_M); px(rx - 1, ry + 1, RK_D); px(rx, ry + 1, RK_D); px(rx + 1, ry + 1, RK_D);
    }

    // Subtle dark backing gives corals crisp silhouette contrast
    for (const [x, y] of pinkPts) { px(x, y + 1, OUT); }
    for (const [x, y] of orgPts) { px(x, y + 1, OUT); }
    for (const [x, y, c] of pinkPts) px(x, y, c);
    for (const [x, y, c] of orgPts) px(x, y, c);

    for (const [bx0, delay] of bubbles) {
      const bt = (t + delay) % N;
      const by = Math.round(13 - (bt / N) * 10);
      const bx = Math.round(bx0 + Math.sin(ph * 2 + delay) * 0.7);
      if (by >= 3 && bt < 42) {
        px(bx, by, WHITE);
        if (bt % 18 < 9) px(bx, by + 1, CAUS);
      }
    }
    return canvas;
  };
})();
return coral_reef_bed_8bit;
},
function(){
const waterfall_basin_8bit = (() => {
  // 滝つぼ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#141a26";
  const RK_D = "#404654", RK_M = "#68707e", RK_H = "#98a0ae";
  const W_D = "#0e486c", W_M = "#1a809e", W_L = "#44bcce", FOAM = "#d4f6ff", WHITE = "#ffffff";
  const cx = 11.5, cy = 12;

  function inOuter(x, y) {
    const nx = (x - cx) / 9.8, ny = (y - cy) / 8.0;
    const b = Math.sin(x * 0.9 + 0.5) * 0.08 + Math.cos(y * 0.8) * 0.08;
    return nx * nx + ny * ny + b < 1.0;
  }
  function inPool(x, y) {
    const nx = (x - cx) / 6.9, ny = (y - (cy - 0.5)) / 5.1;
    return nx * nx + ny * ny < 1.0;
  }
  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inOuter(x, y)) continue;
        const edge = !inOuter(x - 1, y) || !inOuter(x + 1, y) || !inOuter(x, y - 1) || !inOuter(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (inPool(x, y)) {
          const pd = Math.hypot((x - cx) / 6.7, (y - (cy - 0.5)) / 4.9);
          let col = pd < 0.45 ? W_D : pd < 0.78 ? W_M : W_L;
          if (!inPool(x, y - 1)) col = W_D;

          for (const off of [0, 24]) {
            const rp = ((t + off) % N) / N;
            const rr = 0.25 + rp * 0.7;
            if (Math.abs(pd - rr) < 0.14 && rp < 0.92) col = rp < 0.48 ? WHITE : FOAM;
          }
          if (pd < 0.29) col = ((x + y + (t >> 2)) & 1) ? WHITE : FOAM;
          px(x, y, col);
        } else {
          const rim = inPool(x - 1, y) || inPool(x + 1, y) || inPool(x, y - 1) || inPool(x, y + 1);
          if (rim) { px(x, y, OUT); continue; }
          px(x, y, y > 17 ? RK_D : (y < 8 || ((x + y) % 5 === 0) ? RK_H : RK_M));
        }
      }
    }

    // Jumping white splash droplets around center plunge point
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + ph * 0.5;
      const dt = (t + i * 12) % 16;
      const dist = 1 + dt * 0.22;
      const sx = Math.round(cx + Math.cos(ang) * dist);
      const sy = Math.round(cy - 1 + Math.sin(ang) * dist * 0.4 - (dt * 0.38 - dt * dt * 0.025));
      px(sx, Math.max(3, sy), WHITE);
    }
    return canvas;
  };
})();
return waterfall_basin_8bit;
},
function(){
const hot_spring_pool_8bit = (() => {
  // 露天の岩湯　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#1e202a";
  const RK_D = "#4a4850", RK_M = "#727078", RK_H = "#a2a0a6";
  const W_D = "#92c2ce", W_M = "#c2e2e8", W_L = "#e4f4f6", WHITE = "#ffffff";
  // Visible slate-blue rim keeps white steam ribbons sharp on #dee5f0
  const ST_RIM = "#96aec8";

  const cx = 11.5, cy = 14.5;
  const boulders = [
    [4.5, 13.5, 2.7, 2.4], [8, 10.5, 3.0, 2.4], [12, 9.5, 3.3, 2.5], [16, 10.8, 3.0, 2.5],
    [18.8, 14, 2.7, 2.6], [16.5, 17.8, 3.0, 2.6], [12, 18.8, 3.3, 2.5], [7.5, 18.0, 3.0, 2.6],
    [4.8, 16.5, 2.6, 2.3]
  ];

  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }
  function paintBoulder(bx, by, rx, ry) {
    for (let y = Math.floor(by - ry); y <= Math.ceil(by + ry); y++) {
      for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x++) {
        const nx = (x - bx) / rx, ny = (y - by) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.68) px(x, y, OUT);
        else px(x, y, -nx * 0.35 - ny * 0.7 > 0.2 ? RK_H : -nx * 0.35 - ny * 0.7 < -0.2 ? RK_D : RK_M);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // 1. Back boulders
    for (let i = 0; i < 5; i++) paintBoulder(...boulders[i]);

    // 2. Milky rippling hot spring pool
    for (let y = 10; y <= 19; y++) {
      for (let x = 5; x <= 18; x++) {
        if (Math.hypot((x - cx) / 6.8, (y - cy) / 4.2) >= 1.0) continue;
        const w = Math.sin(x * 0.7 + ph) * 0.5 + Math.cos(y * 1.1 - ph) * 0.5;
        let col = w > 0.42 ? WHITE : w > -0.15 ? W_L : w > -0.55 ? W_M : W_D;
        if (y <= 11) col = W_D;
        px(x, y, col);
      }
    }

    // 3. Front boulders
    for (let i = 5; i < boulders.length; i++) paintBoulder(...boulders[i]);

    // 4. Two curling white steam ribbons rising lazily upward
    for (const [rx, off] of [[9, 0], [14, 18]]) {
      for (let s = 0; s < 11; s++) {
        const y = 13 - s;
        if (y < 3) continue;
        const sway = Math.round(Math.sin(ph - s * 0.55 + off) * 1.05);
        const sx = rx + sway;
        if (s > 8 && ((sx + y + (t >> 2)) & 1)) continue;
        px(sx, y, WHITE);
        if (s < 8) {
          px(sx + 1, y, ST_RIM);
          if (s >= 2 && s <= 6) px(sx - 1, y, ST_RIM);
        }
      }
    }
    return canvas;
  };
})();
return hot_spring_pool_8bit;
},
function(){
const spike_floor_8bit = (() => {
  // とげの罠床　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#16141e";
  const ST_D = "#383846", ST_M = "#5c6072", ST_L = "#84889a";
  const SIDE_D = "#2a2a36", SIDE_M = "#424452";
  const HOLE = "#0e0c14";
  const SP_D = "#58667e", SP_M = "#a4b6d0", WHITE = "#ffffff";

  const X0 = 2, X1 = 21, TY0 = 3, TY1 = 17, SY1 = 20;
  // Generous vertical separation (5px pitch) so all 9 holes & spikes read distinctly!
  const holes = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) holes.push([6 + c * 5, 6 + r * 5]);
  }

  function inside(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    return !((x === X0 || x === X1) && (y === TY0 || y === SY1));
  }
  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const kt = (t + 14) % N;
    let ext = 0;
    if (kt < 6) ext = kt / 6;
    else if (kt < 24) ext = 1;
    else if (kt < 32) ext = 1 - (kt - 24) / 8;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }
        if (y <= TY1) {
          let isHole = false;
          for (const [hx, hy] of holes) {
            if (Math.abs(x - hx) <= 1 && y === hy) { isHole = true; break; }
          }
          if (isHole) px(x, y, HOLE);
          else {
            const border = x === X0 + 1 || x === X1 - 1 || y === TY0 + 1 || y === TY1;
            px(x, y, border ? (y === TY1 ? ST_L : ST_D) : ST_M);
          }
        } else {
          px(x, y, y === TY1 + 1 || y === SY1 - 1 || x % 5 === 0 ? SIDE_D : SIDE_M);
        }
      }
    }

    // 9 sharp separated silver spikes rising clearly from their 9 holes
    const hMax = Math.round(ext * 2);
    if (hMax > 0) {
      for (const [hx, hy] of holes) {
        px(hx - 1, hy, HOLE);
        px(hx, hy, SP_D);
        px(hx + 1, hy, HOLE);
        px(hx, hy - 1, hMax === 1 ? SP_M : SP_M);
        if (hMax >= 2) {
          px(hx, hy - 2, WHITE);
          if (ext >= 0.99 && kt >= 12 && kt <= 18) px(hx, hy - 2, WHITE);
          px(hx - 1, hy - 1, SP_D);
          px(hx + 1, hy - 1, SP_D);
        }
      }
    }
    return canvas;
  };
})();
return spike_floor_8bit;
},
function(){
const crumbling_floor_8bit = (() => {
  // 崩れる石床　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#181620", CRACK = "#121018";
  const ST_D = "#44424e", ST_M = "#6c6a76", ST_L = "#9896a2";
  const SIDE_D = "#302e38", SIDE_M = "#4e4c58";

  const X0 = 3, X1 = 20, TY0 = 4, TY1 = 15, SY1 = 18;
  const cracks = new Set([
    "7,4", "8,5", "9,6", "10,7", "11,8", "11,9", "10,10", "10,11", "9,12", "9,13", "9,14", "9,15", "9,16", "9,17",
    "11,9", "12,8", "13,8", "14,7", "15,8", "16,8", "17,9", "18,9",
    "8,7", "7,8", "6,8", "5,9", "4,10",
    "11,10", "12,11", "13,12", "14,13", "15,14", "15,15", "15,16",
    "13,5", "13,6", "12,7"
  ]);
  const pebbles = [[5, 16, 0], [10, 17, 8], [16, 16, 16], [19, 14, 24]];

  function inside(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    if ((x === X0 || x === X1) && (y === 8 || y === 13)) return false;
    if (x >= X1 - 1 && y <= TY0 + 1) return false;
    if (x <= X0 + 1 && y >= SY1 - 1) return false;
    return true;
  }
  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sx = (t % 4 === 1) ? -1 : (t % 4 === 3) ? 1 : 0;
    let sy = 0;
    if (t >= 26 && t <= 30) sy = 2;
    else if (t === 25 || t === 31 || (t >= 18 && t < 25 && (t & 1))) sy = 1;
    const ox = t < 33 ? sx : 0;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        const pxx = x + ox, pyy = y + sy;
        if (edge) { px(pxx, pyy, OUT); continue; }
        if (cracks.has(x + "," + y)) { px(pxx, pyy, CRACK); continue; }
        if (y <= TY1) {
          const lit = y === TY0 + 1 || y === TY1 || cracks.has(x + "," + (y - 1));
          px(pxx, pyy, lit ? ST_L : (((x * 5 + y * 7) % 11 === 0) ? ST_D : ST_M));
        } else {
          px(pxx, pyy, y === TY1 + 1 || y === SY1 - 1 ? SIDE_D : SIDE_M);
        }
      }
    }

    // Pebbles falling off edges
    for (const [bx, by, delay] of pebbles) {
      const pt = (t + delay) % 24;
      if (pt > 12) continue;
      const py = Math.min(21, Math.round(by + pt * 0.42));
      px(bx, py, ST_L);
      if (py + 1 <= 21) px(bx, py + 1, ST_D);
    }
    return canvas;
  };
})();
return crumbling_floor_8bit;
},
function(){
const mossy_brick_wall_8bit = (() => {
  // 苔むす石レンガ壁　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#18181e", MORTAR = "#303238";
  const BR_D = "#54565e", BR_M = "#7a7c84", BR_L = "#a8aab2";
  const M_D = "#1a4c26", M_M = "#348834", M_H = "#76c84e";
  const D_M = "#62d4ff", D_W = "#ffffff";

  const X0 = 2, X1 = 21, Y0 = 3, Y1 = 20;
  const rows = [
    [4, 3, [6, 5, 7]],
    [8, 3, [4, 7, 7]],
    [12, 3, [7, 5, 6]],
    [16, 3, [5, 7, 6]]
  ];
  const base = new Uint8Array(S * S);
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      base[y * S + x] = (x === X0 || x === X1 || y === Y0 || y === Y1) ? 1 : 2;
    }
  }
  for (const [ry, rh, widths] of rows) {
    let bx = X0 + 1;
    for (const w of widths) {
      for (let dy = 0; dy < rh; dy++) {
        for (let dx = 0; dx < w - 1; dx++) {
          const x = bx + dx, y = ry + dy;
          if (x >= X1) continue;
          base[y * S + x] = (dy === 0 || dx === 0) ? 5 : (dy === rh - 1 || dx === w - 2) ? 3 : 4;
        }
      }
      bx += w;
    }
  }
  const vines = [[5, 4, 6], [10, 4, 4], [14, 4, 7], [18, 4, 5], [7, 11, 3]];

  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const tp = base[y * S + x];
        if (tp === 1) px(x, y, OUT);
        else if (tp === 2) px(x, y, MORTAR);
        else px(x, y, tp === 5 ? BR_L : tp === 3 ? BR_D : BR_M);
      }
    }

    for (let x = X0 + 1; x <= X1 - 1; x++) {
      px(x, Y0 + 1, M_H);
      if (x % 3 === 0) px(x, Y0 + 2, M_D);
    }
    for (const [vx, vy, len] of vines) {
      for (let i = 0; i < len; i++) {
        px(vx, vy + i, i === 0 ? M_H : i === len - 1 ? M_D : M_M);
      }
    }

    // Bright clear water droplet falling from longest moss vine (x=14, y=11)
    const dt = (t + 16) % N;
    const dx = 14, dy0 = 11;
    if (dt < 14) {
      px(dx, dy0, D_W);
      if (dt > 6) px(dx, dy0 + 1, D_M);
    } else if (dt < 38) {
      const k = dt - 14;
      const py = Math.min(19, Math.round(dy0 + 1 + k * k * 0.015));
      if (py < 19) {
        px(dx, py - 1, D_W);
        px(dx, py, D_M);
        px(dx + 1, py, D_M);
      } else {
        px(dx - 1, 19, D_W); px(dx + 1, 19, D_W); px(dx, 18, D_M);
      }
    }
    return canvas;
  };
})();
return mossy_brick_wall_8bit;
},
function(){
const wooden_floor_tile_8bit = (() => {
  // 木の板張り床　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#2e1a10", SEAM = "#482a18";
  const WD_D = "#7a4a28", WD_M = "#a46a3a", WD_L = "#c68a52", WD_HI = "#e8b87c", SUN = "#ffe8b2";
  const SIDE_D = "#56321c", SIDE_M = "#80502c";
  const NAIL = "#3a363e", NAIL_H = "#a2a4ae";

  const X0 = 2, X1 = 21, TY0 = 4, TY1 = 16, SY1 = 19;
  const joints = [[12], [7, 16], [14], [9, 17]];

  function inside(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    return !((x === X0 || x === X1) && (y === TY0 || y === SY1));
  }
  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const bandCenter = 11.5 + Math.sin((t / N) * Math.PI * 2) * 3.5;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (y <= TY1) {
          const ry = y - (TY0 + 1);
          const row = Math.min(3, Math.floor(ry / 3));
          const ly = ry % 3;
          const js = joints[row];
          if ((ly === 2 && row < 3) || js.includes(x)) {
            px(x, y, SEAM);
            continue;
          }
          let col = ly === 0 ? WD_L : (Math.sin(x * 0.6 + row * 2.1) > 0.65 ? WD_D : WD_M);
          if (ly === 0 && js.some(j => x === j - 1 || x === j + 1)) col = NAIL_H;
          if (ly === 1 && js.some(j => x === j - 1)) col = NAIL;

          // Swaying warm sunlit diagonal band
          const diag = (x - bandCenter) + (y - 10) * 0.72;
          if (Math.abs(diag) < 1.9) col = col === WD_L ? SUN : WD_HI;
          else if (Math.abs(diag) < 3.0 && ((x + y) & 1) === 0 && col !== NAIL) col = WD_L;
          px(x, y, col);
        } else {
          px(x, y, (x === 10 || y === TY1 + 1 || y === SY1 - 1) ? SIDE_D : SIDE_M);
        }
      }
    }
    return canvas;
  };
})();
return wooden_floor_tile_8bit;
},
function(){
const checker_tile_floor_8bit = (() => {
  // 市松模様の床　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#181e30";
  const WH_D = "#b8c6da", WH_M = "#e4ecf6", WH_HI = "#ffffff";
  const BL_D = "#222e4a", BL_M = "#344466", BL_L = "#4e6288", SHEEN_B = "#a4c2e8";
  const SIDE_W = "#a6b2c8", SIDE_B = "#24304c";

  const X0 = 2, X1 = 21, TY0 = 4, TY1 = 16, SY1 = 19;

  function inside(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    return !((x === X0 || x === X1) && (y === TY0 || y === SY1));
  }
  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    // Ping-pong diagonal sheen gliding across and back
    const u = t < 24 ? t / 24 : (48 - t) / 24;
    const sheenPos = -2 + u * 34;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (y <= TY1) {
          const sx = Math.min(17, Math.max(0, x - 3));
          const sy = Math.min(11, Math.max(0, y - 5));
          const cx = Math.min(3, Math.floor(sx / 4.5));
          const cy = Math.min(3, Math.floor(sy / 3));
          const isW = ((cx + cy) & 1) === 0;
          let col = isW ? (sy % 3 === 0 ? WH_HI : WH_M) : (sy % 3 === 0 ? BL_L : BL_M);
          if (x === X0 + 1 || x === X1 - 1 || y === TY0 + 1) col = isW ? WH_D : BL_D;

          const dp = (x - X0) + (y - TY0) * 0.85 - sheenPos;
          if (Math.abs(dp) < 1.55) col = isW ? WH_HI : (Math.abs(dp) < 0.7 ? WH_M : SHEEN_B);
          else if (Math.abs(dp - 2.4) < 0.7) col = isW ? WH_HI : BL_L;
          px(x, y, col);
        } else {
          const cx = Math.min(3, Math.floor(Math.max(0, x - 3) / 4.5));
          const isW = ((cx + 3) & 1) === 0;
          px(x, y, y === TY1 + 1 ? (isW ? WH_D : OUT) : (isW ? SIDE_W : SIDE_B));
        }
      }
    }
    return canvas;
  };
})();
return checker_tile_floor_8bit;
}
]);
