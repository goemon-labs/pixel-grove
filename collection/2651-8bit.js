window.pixelBatch("2651-8bit",[
function(){
const lava_floor_8bit = (() => {
  // 溶岩の床　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#1e0e16";
  const ROCK_D = "#341a20", ROCK_M = "#50282a", ROCK_H = "#6e3832", RIM = "#92482c";
  const SIDE_D = "#2a141a", SIDE_M = "#401e22";
  const LAVA_D = "#b83416", LAVA_M = "#ee6c1c", LAVA_H = "#ffba38", LAVA_W = "#fff098";

  const X0 = 2, X1 = 21, TY0 = 4, TY1 = 16, SY1 = 19;
  // Crisp dark volcanic rock plates separated by thinner glowing lava veins + center pool
  const topMap = [
    "....................",
    ".000010000010000100.",
    ".000210000210002100.",
    ".000100001100001000.",
    ".111100211112001111.",
    ".000000111111000000.",
    ".000002111111200000.",
    ".000000111111000000.",
    ".111120011110021111.",
    ".000100001200001000.",
    ".000100001000001000.",
    ".000210001000021000.",
    "...................."
  ];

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
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (y <= TY1) {
          const ch = topMap[y - TY0][x - X0];
          if (ch === "1") {
            const distC = Math.hypot(x - 11.5, y - 10);
            const hot = (distC < 3.2 ? 0.45 : 0) + pulse * 0.4 + Math.sin(x * 0.8 + y * 0.6 - ph) * 0.25;
            px(x, y, hot > 0.82 ? LAVA_W : hot > 0.52 ? LAVA_H : hot > 0.26 ? LAVA_M : LAVA_D);
          } else if (ch === "2") {
            px(x, y, pulse > 0.4 ? RIM : ROCK_H);
          } else {
            px(x, y, y === TY0 + 1 || y === TY1 ? ROCK_H : (((x * 7 + y * 13) % 7 === 0) ? ROCK_D : ROCK_M));
          }
        } else {
          if (x === 7 || x === 15) px(x, y, ((y + (t >> 3)) & 1) ? LAVA_H : LAVA_M);
          else px(x, y, y === TY1 + 1 || y === SY1 - 1 ? SIDE_D : SIDE_M);
        }
      }
    }

    // Center molten bubble swelling & popping cleanly
    const bt = (t + 18) % N;
    const bx = 11, by = 10;
    if (bt < 26) {
      px(bx, by, LAVA_W); px(bx + 1, by, LAVA_H);
      px(bx, by + 1, LAVA_H); px(bx + 1, by + 1, LAVA_D);
      if (bt >= 10) {
        px(bx - 1, by, LAVA_M); px(bx + 2, by, LAVA_M);
        px(bx, by - 1, LAVA_H); px(bx + 1, by - 1, LAVA_M);
      }
    } else if (bt < 38) {
      const pt = bt - 26;
      const r = 2 + Math.floor(pt / 5);
      px(bx - r, by, LAVA_W); px(bx + r + 1, by, LAVA_H);
      px(bx, by - r + 1, LAVA_H); px(bx + 1, by + r - 1, LAVA_M);
      if (pt < 7) px(bx + 1, Math.max(2, by - 1 - Math.floor(pt * 0.6)), LAVA_W);
    }

    const et = (t + 8) % 24;
    if (et < 12) px(7, TY1 + 1 + Math.floor(et / 4), LAVA_W);
    return canvas;
  };
})();
return lava_floor_8bit;
},
function(){
const poison_swamp_8bit = (() => {
  // 毒沼の床　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#1a0e22";
  const BANK_D = "#34223e", BANK_M = "#4c344a", BANK_H = "#624856";
  const PURP_D = "#3a165c", PURP_M = "#60248a", PURP_L = "#9442c2", BUB_HI = "#e2a8ff";
  const TOX_D = "#2e6c30", TOX_M = "#58b23e", TOX_H = "#9ce85e";
  const MIST_L = "#b6ec9a", MIST_D = "#76b272";

  const X0 = 2, X1 = 21, TY0 = 5, TY1 = 17, SY1 = 20;
  const bubbles = [[7, 9, 0], [15, 11, 16], [10, 14, 32]];

  function inside(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    return !((x === X0 || x === X1) && (y === TY0 || y === SY1));
  }
  function isBank(x, y) {
    const d = Math.min(x - X0, X1 - x, y - TY0, TY1 - y);
    const w = ((x + y) % 5 === 0) ? 0.5 : 0;
    return d - w < 2.2;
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

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (y <= TY1) {
          if (isBank(x, y)) {
            px(x, y, y === TY0 + 1 || y === TY1 ? BANK_H : ((x + y) % 3 === 0 ? BANK_D : BANK_M));
          } else {
            const v = Math.sin(x * 0.55 + y * 0.35 + ph) + Math.cos(x * 0.4 - y * 0.65 - ph);
            let col = v > 0.9 ? TOX_H : v > 0.3 ? TOX_M : v > -0.2 ? (((x + y) & 1) ? TOX_D : PURP_L) : v > -0.8 ? PURP_M : PURP_D;
            if (isBank(x, y - 1)) col = PURP_D;
            px(x, y, col);
          }
        } else {
          const drip = (x === 6 || x === 12 || x === 17) && y < SY1;
          if (drip) px(x, y, ((y + (t >> 3)) & 1) ? TOX_H : TOX_M);
          else px(x, y, y === TY1 + 1 ? OUT : BANK_M);
        }
      }
    }

    // Three sequential swelling & popping purple bubbles
    for (const [bx, by, delay] of bubbles) {
      const bt = (t + N - delay) % N;
      if (bt < 18) {
        const big = bt >= 8;
        if (!big) {
          px(bx, by, BUB_HI); px(bx + 1, by, PURP_L);
        } else {
          px(bx, by - 1, BUB_HI); px(bx + 1, by - 1, PURP_L);
          px(bx - 1, by, PURP_L); px(bx, by, PURP_M); px(bx + 1, by, PURP_M); px(bx + 2, by, OUT);
          px(bx, by + 1, PURP_D); px(bx + 1, by + 1, OUT);
        }
      } else if (bt < 26) {
        const r = bt < 22 ? 1 : 2;
        px(bx - r, by, BUB_HI); px(bx + r, by, TOX_H);
        px(bx, by - r, TOX_H); px(bx, by + r, PURP_L);
      }
    }

    // Thin opaque green mist wisps rising gently (safe y>=3)
    for (let i = 0; i < 2; i++) {
      const mt = (t + i * 24) % N;
      const my = Math.round(11 - (mt / N) * 8);
      const mx = Math.round(7 + i * 7 + Math.sin(ph + i * 2) * 1.4);
      for (let dx = -2; dx <= 2; dx++) {
        if (((mx + dx + my) & 1) === 0 || Math.abs(dx) <= 1) {
          px(mx + dx, my, Math.abs(dx) === 0 ? MIST_L : MIST_D);
        }
      }
      if (my > 3 && mt < 38) px(mx + (i ? -1 : 1), my - 1, MIST_L);
    }
    return canvas;
  };
})();
return poison_swamp_8bit;
},
function(){
const ice_floor_8bit = (() => {
  // 氷の床　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const EDGE = "#22467c";
  const DEEP = "#3472b8", MID = "#60b2e8", LIGHT = "#98e0fa", PALE = "#cef4ff", WHITE = "#ffffff";
  const SIDE_D = "#245292", SIDE_M = "#4086c6", SIDE_H = "#74c6f2";

  const X0 = 2, X1 = 21, TY0 = 4, TY1 = 16, SY1 = 19;
  const cracks = new Set([
    "5,7", "6,8", "7,8", "8,9", "9,8", "10,7",
    "15,6", "16,7", "16,8", "17,9", "14,9",
    "6,13", "7,14", "14,13", "15,14"
  ]);
  const crystals = [[7, 8], [13, 10], [10, 14]];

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
    const sheenPos = ((t + 16) % N) / N * 40 - 6;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, EDGE); continue; }

        if (y <= TY1) {
          const diag = ((x - X0) * 0.55 + (y - TY0) * 0.85) / 20;
          let col = diag < 0.32 ? LIGHT : diag < 0.68 ? MID : DEEP;
          if (y === TY0 + 1 || y === TY1) col = PALE;
          if (x === X0 + 1 && y < TY1) col = LIGHT;

          const dp = (x - X0) + (y - TY0) * 0.8 - sheenPos;
          if (Math.abs(dp) < 1.35) col = WHITE;
          else if (Math.abs(dp - 2.2) < 0.75) col = PALE;

          if (cracks.has(x + "," + y)) col = Math.abs(dp) < 2.2 ? WHITE : PALE;
          px(x, y, col);
        } else {
          const dy = y - TY1;
          const stripe = (x + dy) % 7 === 0;
          px(x, y, stripe ? LIGHT : dy === 1 ? SIDE_H : dy === 3 ? SIDE_D : SIDE_M);
        }
      }
    }

    // Embedded crystals flash as sheen passes
    for (const [cx, cy] of crystals) {
      const hit = (cx - X0) + (cy - TY0) * 0.8;
      const d = Math.abs(sheenPos - hit);
      if (d < 5.5) {
        px(cx, cy, WHITE);
        if (d < 2.6) {
          px(cx - 1, cy, PALE); px(cx + 1, cy, PALE);
          px(cx, cy - 1, PALE); px(cx, cy + 1, PALE);
        }
      }
    }
    return canvas;
  };
})();
return ice_floor_8bit;
},
function(){
const snowfield_tile_8bit = (() => {
  // 雪原のタイル　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  // Cool blue-slate shadow tones keep white snow clearly separated from #dee5f0
  const RIM = "#466494";
  const SIDE_D = "#6282b2", SIDE_M = "#84a4ce";
  const SHAD_D = "#9ab8dc", SHAD_M = "#bed6ef", SHAD_L = "#dceeff";
  const WHITE = "#ffffff", GLINT = "#a6e8ff";

  const X0 = 2, X1 = 21, TY0 = 4, TY1 = 16, SY1 = 19;
  const sparkles = [[6, 8, 0], [16, 10, 16], [11, 13, 32]];

  function inside(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 2 && tr >= 2 && bl >= 2 && br >= 2;
  }
  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) {
          px(x, y, (y === TY0 || x === X0) ? SIDE_M : RIM);
          continue;
        }
        const droop = Math.round(Math.sin(x * 0.55) * 0.7);
        const lipY = TY1 + droop;

        if (y <= lipY) {
          const m1 = Math.exp(-(((x - 8) ** 2) / 22 + ((y - 9) ** 2) / 10));
          const m2 = Math.exp(-(((x - 15) ** 2) / 20 + ((y - 10) ** 2) / 10));
          const m3 = Math.exp(-(((x - 11) ** 2) / 26 + ((y - 13) ** 2) / 8));
          const h = Math.max(m1, m2, m3);
          let col;
          if (y === lipY) col = SHAD_D;
          else if (y === lipY - 1 || y === TY0 + 1) col = SHAD_M;
          else if (h > 0.62) col = WHITE;
          else if (h > 0.34) col = SHAD_L;
          else col = SHAD_M;
          px(x, y, col);
        } else {
          const dy = y - lipY;
          px(x, y, dy === 1 || y === SY1 - 1 ? SIDE_D : (((x + y) & 3) === 0 ? SHAD_M : SIDE_M));
        }
      }
    }

    // Three twinkling snow crystals rotating in sequence (frame 0 shows 1st crisp!)
    for (const [sx, sy, delay] of sparkles) {
      const st = (t + 6 + N - delay) % N;
      if (st < 14) {
        px(sx, sy, WHITE);
        if (st >= 3 && st < 11) {
          px(sx - 1, sy, GLINT); px(sx + 1, sy, GLINT);
          px(sx, sy - 1, GLINT); px(sx, sy + 1, GLINT);
        }
        if (st >= 5 && st < 8) {
          px(sx - 1, sy, WHITE); px(sx + 1, sy, WHITE);
          px(sx, sy - 1, WHITE); px(sx, sy + 1, WHITE);
        }
      }
    }
    if ((t % 24) < 10) px(5, 12, GLINT);
    if ((t % 24) >= 12 && (t % 24) < 22) px(18, 7, GLINT);
    return canvas;
  };
})();
return snowfield_tile_8bit;
},
function(){
const cobblestone_tile_8bit = (() => {
  // 石畳のタイル　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#241e22", MORTAR = "#463d3a";
  const MOSS_D = "#2c582e", MOSS_H = "#62a44c";
  const ST_D = "#625850", ST_M = "#867a6e", ST_L = "#a69a8c", ST_HI = "#d6cec2", WET = "#f2f6fa";
  const SIDE_D = "#3a3230", SIDE_M = "#584e48";

  const X0 = 2, X1 = 21, TY0 = 4, TY1 = 16, SY1 = 19;
  const stones = [
    [3, 5, 5, 3, 1], [9, 5, 6, 3, 0], [16, 5, 5, 3, 1],
    [3, 9, 4, 3, 0], [8, 9, 6, 3, 1], [15, 9, 6, 3, -1],
    [3, 13, 6, 3, -1], [10, 13, 5, 3, 1], [16, 13, 5, 3, 0]
  ];
  const moss = new Set(["8,6", "8,7", "15,8", "7,10", "14,11", "14,12", "9,14", "9,15", "15,15"]);

  function inside(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    return !((x === X0 || x === X1) && (y === TY0 || y === SY1));
  }
  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  const sLit = new Uint8Array(S * S);
  const sTone = new Int8Array(S * S);
  for (const [sx, sy, sw, sh, ts] of stones) {
    for (let dy = 0; dy < sh; dy++) {
      for (let dx = 0; dx < sw; dx++) {
        const i = (sy + dy) * S + (sx + dx);
        sTone[i] = ts;
        sLit[i] = (dy === 0 || dx === 0) ? 3 : (dy === sh - 1 || dx === sw - 1) ? 1 : 2;
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheen = ((t + 16) % N) / N * 40 - 6;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (y <= TY1) {
          if (moss.has(x + "," + y)) {
            px(x, y, ((x + y) & 1) ? MOSS_H : MOSS_D);
          } else if (sLit[y * S + x]) {
            const lit = sLit[y * S + x];
            const ts = sTone[y * S + x];
            let col = lit === 3 ? (ts >= 0 ? ST_HI : ST_L) : lit === 1 ? ST_D : (ts > 0 ? ST_L : ST_M);
            const dp = (x - X0) + (y - TY0) * 0.85 - sheen;
            if (Math.abs(dp) < 1.2) col = lit === 3 ? WET : ST_HI;
            else if (Math.abs(dp - 2.2) < 0.7 && lit !== 1) col = ST_L;
            px(x, y, col);
          } else {
            px(x, y, MORTAR);
          }
        } else {
          const joint = ((x + (y === 18 ? 3 : 0)) % 6 === 0) || y === TY1 + 1;
          if (y === 17 && (x === 9 || x === 15)) px(x, y, MOSS_D);
          else px(x, y, joint || y === SY1 - 1 ? SIDE_D : SIDE_M);
        }
      }
    }
    return canvas;
  };
})();
return cobblestone_tile_8bit;
},
function(){
const sand_ripple_tile_8bit = (() => {
  // 砂紋の砂地　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#482a18";
  const SIDE_D = "#80522a", SIDE_M = "#a8723a", SIDE_H = "#cc9852";
  const SAND_D = "#b68040", SAND_M = "#dca858", SAND_L = "#f4ce7e", SAND_HI = "#fff0b6", SPARK = "#ffffe8";

  const X0 = 2, X1 = 21, TY0 = 4, TY1 = 16, SY1 = 19;
  const grains = [[0, 7, 1], [6, 10, 2], [11, 13, 1], [3, 14, 2], [14, 8, 1]];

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
    const ph = (t / N) * Math.PI * 2;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (y <= TY1) {
          const crest = Math.sin((y - TY0) * 1.45 + Math.sin(x * 0.45) * 0.9);
          const glint = Math.sin((x - t * 0.45) * 0.55 + y * 0.4);
          let col;
          if (crest > 0.55) col = glint > 0.72 ? SPARK : SAND_HI;
          else if (crest > 0.05) col = SAND_L;
          else if (crest > -0.5) col = SAND_M;
          else col = SAND_D;
          if (y === TY1) col = SAND_L;
          px(x, y, col);
        } else {
          const dy = y - TY1;
          px(x, y, dy === 1 ? SAND_D : dy === 2 ? SIDE_H : SIDE_D);
        }
      }
    }

    // Drifting sand grains moving rightward
    const span = X1 - X0 - 3;
    for (const [gx0, gy, sp] of grains) {
      const gx = X0 + 2 + ((gx0 + Math.floor((t * sp * span) / N)) % span);
      const y = Math.min(TY1 - 1, Math.max(TY0 + 1, gy + Math.round(Math.sin(ph + gx0) * 0.4)));
      px(gx, y, SPARK);
      if (gx > X0 + 2) px(gx - 1, y, SAND_HI);
    }
    return canvas;
  };
})();
return sand_ripple_tile_8bit;
},
function(){
const oasis_spring_8bit = (() => {
  // 砂漠のオアシス　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#2c1e16";
  const SAND_D = "#b07a3c", SAND_M = "#daa656", SAND_H = "#f6d486";
  const SIDE_D = "#7a4e26", SIDE_M = "#a47038";
  const W_D = "#126c86", W_M = "#24a8ba", W_L = "#5cdee4", FOAM = "#e8fcff";
  const GRASS_D = "#246c2c", GRASS_M = "#48a63e", GRASS_H = "#90d64e";
  const TRUNK_D = "#56341e", TRUNK_M = "#84522e";
  const LEAF_D = "#186030", LEAF_M = "#389a3e", LEAF_H = "#7ece50";

  const X0 = 2, X1 = 21, TY0 = 9, TY1 = 18, SY1 = 21;
  const pcx = 10, pcy = 13.5;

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
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 0.75);

    // 1. Desert sand slab with lush rim and turquoise spring
    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (y <= TY1) {
          const pd = Math.hypot((x - pcx) / 5.4, (y - pcy) / 3.2);
          if (pd < 1.0) {
            let col = pd < 0.45 ? W_D : pd < 0.8 ? W_M : W_L;
            if (y === 11 && pd > 0.72) col = SAND_D;
            for (const off of [0, 24]) {
              const rp = ((t + off) % N) / N;
              const rr = rp * 0.9;
              if (Math.abs(pd - rr) < 0.16 && rp < 0.92) col = rp < 0.5 ? FOAM : W_L;
            }
            px(x, y, col);
          } else if (pd < 1.32) {
            px(x, y, ((x + y) % 3 === 0) ? GRASS_H : ((x * 3 + y) % 4 === 0 ? GRASS_D : GRASS_M));
          } else {
            px(x, y, y === TY1 || ((x + y) % 5 === 0) ? SAND_H : (y === TY0 + 1 ? SAND_D : SAND_M));
          }
        } else {
          px(x, y, y === TY1 + 1 ? SAND_D : y === SY1 - 1 ? SIDE_D : SIDE_M);
        }
      }
    }

    // 2. Curved palm trunk with dark edge separation
    const bx = 17, by = 13;
    for (let i = 0; i < 7; i++) {
      const tx = bx + (i >= 3 ? 0 : -1) + (i >= 5 ? sway : 0);
      const ty = by - i;
      px(tx - 1, ty, OUT);
      px(tx, ty, (i & 1) ? TRUNK_M : TRUNK_D);
      px(tx + 1, ty, OUT);
    }
    const topX = bx + sway;
    const topY = 6;

    // 5 crisp arching palm fronds swaying in wind
    const fronds = [
      [-4, 1, LEAF_D], [-3, 0, LEAF_M], [-2, -1, LEAF_H], [-1, 0, LEAF_H],
      [-3, -2, LEAF_H], [-2, -2, LEAF_H], [-1, -1, LEAF_M],
      [0, -2, LEAF_H], [0, -1, LEAF_H], [1, -2, LEAF_M],
      [1, -1, LEAF_M], [2, -1, LEAF_H], [3, 0, LEAF_M], [4, 1, LEAF_D],
      [2, 0, LEAF_D], [-2, 1, LEAF_D]
    ];
    // Subtle dark backing underneath center crown so palm silhouette pops
    px(topX - 1, topY + 1, TRUNK_D); px(topX, topY + 1, OUT); px(topX + 1, topY + 1, TRUNK_D);
    for (const [dx, dy, c] of fronds) {
      const fx = Math.min(21, Math.max(2, topX + dx + (Math.abs(dx) >= 3 ? sway : 0)));
      const fy = Math.max(2, topY + dy);
      px(fx, fy, c);
    }
    return canvas;
  };
})();
return oasis_spring_8bit;
},
function(){
const crystal_cave_8bit = (() => {
  // 水晶の洞窟　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#120c1c";
  const RK_D = "#241e34", RK_M = "#3a304e", RK_H = "#584a6e";
  const CAVE_BG = "#0c0c1e", G1 = "#1a2858", G2 = "#2e5490", G3 = "#5ca4de";
  const BL_D = "#1a48a6", BL_M = "#3a94ec", BL_L = "#7edaff";
  const PU_D = "#4e2292", PU_M = "#8e4ae0", PU_L = "#d494ff";
  const WHITE = "#ffffff";

  const cx = 11.5, cy = 12;
  function inRock(x, y) {
    if (y > 20 || y < 3) return false;
    const nx = (x - cx) / 9.2, ny = (y - cy) / 8.5;
    const bump = Math.sin(x * 0.9) * 0.08 + Math.cos(y * 0.8) * 0.08;
    return (y >= 16 && Math.abs(x - cx) < 9.0) || (nx * nx + ny * ny + bump < 1.0);
  }
  function inOpen(x, y) {
    if (y > 19) return false;
    return Math.hypot((x - cx) / 5.4, (y - 14.5) / 6.2) < 1.0;
  }
  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  // Bold faceted blue & purple crystal clusters sticking cleanly around cave opening
  const shards = [
    { pts: [[6,18],[5,16],[5,14],[4,12],[4,10],[3,9]], purp: false, ord: 0 },
    { pts: [[8,18],[7,16],[7,14],[6,13]], purp: true, ord: 1 },
    { pts: [[17,18],[18,16],[18,14],[19,12],[19,10],[20,9]], purp: true, ord: 2 },
    { pts: [[15,18],[16,16],[16,14],[17,13]], purp: false, ord: 3 },
    { pts: [[9,7],[10,9],[10,10]], purp: false, ord: 4 },
    { pts: [[14,7],[13,9],[13,10]], purp: true, ord: 5 }
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const glow = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);

    // 1. Rocky dark cavern arch & pulsing glowing interior
    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inRock(x, y)) continue;
        const edge = !inRock(x - 1, y) || !inRock(x + 1, y) || !inRock(x, y - 1) || !inRock(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }
        if (inOpen(x, y)) {
          const dist = Math.hypot((x - cx) / 5.2, (y - 15) / 5.5);
          const v = (1 - dist) * (0.55 + glow * 0.45);
          px(x, y, v > 0.7 ? G3 : v > 0.42 ? G2 : v > 0.2 ? G1 : CAVE_BG);
        } else {
          const inner = inOpen(x - 1, y) || inOpen(x + 1, y) || inOpen(x, y - 1) || inOpen(x, y + 1);
          if (inner) px(x, y, OUT);
          else px(x, y, y < 8 || ((x + y * 2) % 7 === 0) ? RK_H : y > 17 ? RK_D : RK_M);
        }
      }
    }

    // 2. Thick crisp blue & purple crystals with dark outer backing and running white glint
    for (const s of shards) {
      const cD = s.purp ? PU_D : BL_D, cM = s.purp ? PU_M : BL_M, cL = s.purp ? PU_L : BL_L;
      const lt = ((t + s.ord * 8) % N) / N;
      const hit = lt < 0.45 ? Math.floor((lt / 0.45) * s.pts.length) : -1;
      for (let i = 0; i < s.pts.length; i++) {
        const [x, y] = s.pts[i];
        const side = i < s.pts.length - 1;
        if (side) { px(x - 1, y, cL); px(x + 1, y, cD); }
        px(x, y, i === hit ? WHITE : i === s.pts.length - 1 ? cL : cM);
      }
    }

    px(10, 17, glow > 0.45 ? WHITE : G3);
    px(12, 18, G3);
    return canvas;
  };
})();
return crystal_cave_8bit;
},
function(){
const dungeon_stairs_down_8bit = (() => {
  // ダンジョンの下り階段　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#16121c";
  const ST_D = "#403e4a", ST_M = "#686672", ST_L = "#94929c";
  const ST_WM = "#a67850", ST_WL = "#dea46a";
  const SIDE_D = "#2e2c38", SIDE_M = "#4c4a56";
  const PIT_0 = "#100c16", PIT_1 = "#221c28", PIT_2 = "#3a323e", PIT_3 = "#5c525e";
  const PIT_W1 = "#6e4836", PIT_W2 = "#a26842", PIT_W3 = "#d89254";
  const T_R = "#d04818", T_O = "#f8902a", T_Y = "#ffe060", T_W = "#fffac8";

  const X0 = 2, X1 = 21, TY0 = 4, TY1 = 17, SY1 = 20;
  const PX0 = 6, PX1 = 17, PY0 = 6, PY1 = 15;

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
    const ph = (t / N) * Math.PI * 2;
    const flick = 0.5 + 0.5 * Math.sin(ph * 3) * 0.7 + Math.cos(ph * 5) * 0.3;
    const tx = 4, ty = 7;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (y <= TY1) {
          if (x >= PX0 && x <= PX1 && y >= PY0 && y <= PY1) {
            if (x === PX0 || x === PX1 || y === PY0 || y === PY1) { px(x, y, OUT); continue; }
            const ry = y - PY0;
            const d = Math.hypot(x - tx, y - ty);
            const warm = d < (flick > 0.45 ? 11.5 : 8.5);
            if (x === PX0 + 1 || x === PX1 - 1) {
              px(x, y, ry <= 2 ? (warm && x < 10 ? PIT_W3 : PIT_3) : ry <= 5 ? PIT_2 : PIT_1);
            } else if (ry <= 2) {
              px(x, y, ry === 2 ? PIT_1 : warm ? PIT_W3 : PIT_3);
            } else if (ry <= 4) {
              px(x, y, ry === 4 ? PIT_0 : warm ? PIT_W2 : PIT_2);
            } else if (ry <= 6) {
              px(x, y, ry === 6 ? PIT_0 : warm ? PIT_W1 : PIT_1);
            } else {
              px(x, y, PIT_0);
            }
          } else {
            const seam = (x % 5 === 0) || (y % 5 === 0);
            const d = Math.hypot(x - tx, y - ty);
            let col = seam ? ST_D : (y === TY0 + 1 || y === TY1 || y === PY1 + 1 ? ST_L : ST_M);
            if (d < (flick > 0.5 ? 7 : 5) && !seam) col = d < 3.8 ? ST_WL : ST_WM;
            px(x, y, col);
          }
        } else {
          const seam = (x % 5 === 0) || y === TY1 + 1;
          px(x, y, seam || y === SY1 - 1 ? SIDE_D : SIDE_M);
        }
      }
    }

    // Wall torch with bright flickering orange-yellow flame
    const sway = Math.round(Math.sin(ph * 4) * 0.6);
    px(tx, ty + 2, SIDE_D);
    px(tx, ty + 1, OUT);
    px(tx, ty, T_W);
    px(tx + sway, ty - 1, T_Y);
    px(tx + sway, ty - 2, flick > 0.4 ? T_O : T_R);
    px(tx + 1, ty, T_O);
    px(tx - 1, ty, T_O);
    return canvas;
  };
})();
return dungeon_stairs_down_8bit;
},
function(){
const dungeon_stairs_up_8bit = (() => {
  // ダンジョンの上り階段　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#181822";
  const WALL_D = "#40424e", WALL_M = "#666876", WALL_H = "#8e929e";
  const ST_D = "#4e5260", ST_M = "#787e8c", ST_L = "#acb2c0";
  const SUN_L = "#e2ecf6", SUN_W = "#fffef2";

  const X0 = 2, X1 = 21, Y0 = 3, Y1 = 20;
  const motes = [[10, 8, 0], [13, 10, 10], [9, 13, 22], [14, 14, 32], [11, 16, 40]];

  function inside(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    return !((x === X0 || x === X1) && (y === Y0 || y === Y1));
  }
  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph);

    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        const inShaft = x >= 7 && x <= 16 && y >= 5 && y <= 18;
        if (inShaft) {
          if (x === 7 || x === 16) { px(x, y, OUT); continue; }
          if (y <= 6) {
            px(x, y, y === 5 ? SUN_W : SUN_L);
          } else {
            const ry = y - 7;
            const step = Math.floor(ry / 2);
            const inStep = ry % 2;
            let col = inStep === 1 ? ST_D : (step <= 1 ? SUN_L : step <= 3 ? ST_L : ST_M);
            // Diagonal white daylight beam pouring down-right
            const bc = 10.5 + (y - 5) * 0.25;
            const bw = 2.6 + (y - 5) * 0.14 + pulse * 0.4;
            if (Math.abs(x - bc) < bw && (inStep === 0 || Math.abs(x - bc) < bw * 0.6)) {
              col = y < 11 ? SUN_W : SUN_L;
            }
            px(x, y, col);
          }
        } else {
          const row = Math.floor((y - Y0) / 3);
          const off = (row & 1) ? 2 : 0;
          const mortar = ((y - Y0) % 3 === 0) || ((x + off) % 4 === 0);
          if (x === 6 || x === 17) px(x, y, WALL_H);
          else if (y >= 19) px(x, y, mortar ? ST_D : ST_M);
          else px(x, y, mortar ? WALL_D : WALL_M);
        }
      }
    }

    // Slow drifting bright motes inside light shaft
    for (const [mx, my, delay] of motes) {
      const mt = (t + delay) % N;
      const py = Math.max(6, Math.min(17, Math.round(my - (mt / N) * 4 + 2)));
      const pxx = Math.max(8, Math.min(15, Math.round(mx + Math.sin(ph + delay) * 0.8)));
      px(pxx, py, (mt % 16) < 10 ? SUN_W : SUN_L);
    }
    return canvas;
  };
})();
return dungeon_stairs_up_8bit;
}
]);
