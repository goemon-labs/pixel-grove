window.pixelBatch("2671-8bit",[
function(){
const bamboo_bridge_8bit = (() => {
  // 竹の丸木橋　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#1a1c16";
  const BG_D = "#2e5624", BG_M = "#589234", BG_H = "#98ce52";
  const BY_D = "#765e2a", BY_M = "#a88a42", BY_H = "#dac06c";
  const RP_D = "#624424", RP_M = "#9c723e", RP_H = "#d0a662";

  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sag = Math.max(0, Math.sin(ph - 0.3)) * 1.35;
    const sway = Math.round(Math.sin(ph * 2) * 0.65);

    // 1. Cross support logs underneath ends
    for (const lx of [4, 19]) {
      for (let y = 7; y <= 17; y++) {
        px(lx - 1, y, OUT);
        px(lx, y, BY_M);
        px(lx + 1, y, OUT);
      }
    }

    // 2. Four thick bundled bamboo logs alternating green & ochre with gentle center sag
    const poles = [[7, false], [10, true], [13, false], [16, true]];
    for (const [baseY, isOchre] of poles) {
      const cD = isOchre ? BY_D : BG_D;
      const cM = isOchre ? BY_M : BG_M;
      const cH = isOchre ? BY_H : BG_H;
      for (let x = 2; x <= 21; x++) {
        const u = (x - 2) / 19;
        const cy = baseY + Math.round(Math.sin(u * Math.PI) * sag);
        const node = (x === 7 || x === 12 || x === 16);
        if (x === 2 || x === 21) {
          px(x, cy - 1, OUT); px(x, cy, cD); px(x, cy + 1, OUT);
        } else {
          px(x, cy - 1, node ? cH : cH);
          px(x, cy, node ? cD : cM);
          px(x, cy + 1, OUT);
        }
      }
    }

    // 3. Hemp rope bindings & swaying dangling tassels at left & right
    for (const [rx, side] of [[4, -1], [19, 1]]) {
      for (let y = 5; y <= 17; y++) {
        px(rx - 1, y, OUT);
        px(rx, y, ((y + rx) % 3 === 0) ? RP_D : RP_M);
        px(rx + 1, y, OUT);
      }
      px(rx, 5, RP_H);
      // Small dangling rope tail
      const tx = Math.max(2, Math.min(21, rx + side));
      px(tx, 18, RP_M);
      px(Math.max(2, Math.min(21, tx + sway)), 19, RP_D);
    }
    // Tiny bamboo leaf accent near top-right knot
    px(20, 5 + (sway > 0 ? 1 : 0), BG_H);
    px(21, 4 + (sway > 0 ? 1 : 0), BG_M);
    return canvas;
  };
})();
return bamboo_bridge_8bit;
},
function(){
const stone_arch_bridge_8bit = (() => {
  // 石の太鼓橋　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#1a1a24", ARCH_D = "#2e303c";
  const ST_D = "#545662", ST_M = "#7e808c", ST_L = "#aaacb8", ST_HI = "#e0e4ec";
  const RAIL_M = "#9496a2", RAIL_H = "#c4c6d0";
  const SHAD = "#3e4456", SHAD_D = "#2a2e3e";

  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 1 + ((t + 12) % N) / N * 22;
    const wave = Math.round(Math.sin(ph * 2) * 0.6);

    for (let x = 2; x <= 21; x++) {
      const u = (x - 11.5) / 9.5;
      // Smooth rounded drum-bridge parabola (flat crown, sloping sides)
      const deckY = Math.round(9 + u * u * 5.2);
      const railY = deckY - 2;
      const isPost = (x === 3 || x === 8 || x === 11 || x === 12 || x === 15 || x === 20);
      const holeTop = 13.5 + (x - 11.5) * (x - 11.5) * 0.19;

      if (Math.abs(x - 11.5) < 4.8 && ((x + wave) & 1) === 0) {
        px(x, 19, SHAD_D);
        if (Math.abs(x - 11.5) < 3.0) px(x, 20, SHAD);
      }

      for (let y = railY - (isPost ? 1 : 0); y <= 19; y++) {
        const inHole = Math.abs(x - 11.5) < 5.5 && y > holeTop;
        if (inHole) continue;
        const isOut = x === 2 || x === 21 || y === railY - (isPost ? 1 : 0) || y === 19;
        if (isOut) { px(x, y, OUT); continue; }

        if (y < deckY) {
          if (isPost) px(x, y, y === railY ? RAIL_H : RAIL_M);
          else px(x, y, y === railY + 1 ? RAIL_H : ST_M);
        } else if (y < deckY + 2) {
          let col = y === deckY ? ST_L : ST_M;
          if (Math.abs(x - sheenX) < 1.8) col = Math.abs(x - sheenX) < 0.8 ? ST_HI : ST_L;
          px(x, y, col);
        } else if (Math.abs(x - 11.5) < 6.4 && y >= holeTop - 1.2) {
          px(x, y, Math.abs(x - 11.5) < 1.0 ? ST_HI : (x & 1 ? ST_L : ARCH_D));
        } else {
          px(x, y, (y % 2 === 0 && x % 3 === 0) || y === 18 ? ST_D : ST_M);
        }
      }
      if (Math.abs(x - 11.5) < 5.5) px(x, Math.min(19, Math.floor(holeTop)), OUT);
    }
    return canvas;
  };
})();
return stone_arch_bridge_8bit;
},
function(){
const volcanic_crater_8bit = (() => {
  // 火山の火口　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#160c10";
  const RK_D = "#2e1c1c", RK_M = "#4c2e2a", RK_H = "#724436", RK_RIM = "#9c4a2a";
  const MAG_D = "#a42212", MAG_M = "#e85818", MAG_H = "#ffae30", MAG_W = "#fff092";
  const SM_D = "#5c5662", SM_L = "#908a98";

  const cx = 11.5, cy = 15;
  function inRim(x, y) {
    const nx = (x - cx) / 9.4, ny = (y - cy) / 5.5;
    const jag = Math.sin(x * 1.1) * 0.1 + Math.cos(x * 0.7 - y * 0.8) * 0.08;
    const back = y < cy ? -Math.abs(Math.sin(x * 0.7)) * 0.16 : 0.05;
    return nx * nx + ny * ny + jag + back < 1.0;
  }
  function inMagma(x, y) {
    const nx = (x - cx) / 5.6, ny = (y - (cy - 0.8)) / 2.8;
    return nx * nx + ny * ny < 1.0;
  }
  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }
  const sparks = [[9, 0, -1], [12, 16, 0], [14, 32, 1]];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const boil = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Billowing thin gray smoke puffs rising up-right
    for (const [delay, sx0] of [[0, 11], [16, 12], [32, 13]]) {
      const u = ((t + delay) % N) / N;
      if (u > 0.86) continue;
      const py = Math.round(12 - u * 9);
      const pxx = Math.round(sx0 + u * 3 + Math.sin(ph + delay) * 0.7);
      if (py < 3) continue;
      px(pxx, py, SM_L);
      if (u < 0.7) px(pxx + 1, py, SM_D);
      if (u > 0.2 && u < 0.65) { px(pxx - 1, py, SM_D); px(pxx, py - 1, SM_L); }
    }

    // 2. Jagged rocky volcanic crater rim + boiling magma pool
    for (let y = 8; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inRim(x, y)) continue;
        const edge = !inRim(x - 1, y) || !inRim(x + 1, y) || !inRim(x, y - 1) || !inRim(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }
        if (inMagma(x, y)) {
          const d = Math.hypot((x - cx) / 5.4, (y - (cy - 0.8)) / 2.6);
          const heat = (1 - d * 0.65) + Math.sin(x * 0.9 + ph) * 0.2 + boil * 0.18;
          px(x, y, heat > 1.0 ? MAG_W : heat > 0.7 ? MAG_H : heat > 0.36 ? MAG_M : MAG_D);
        } else {
          const rim = inMagma(x - 1, y) || inMagma(x + 1, y) || inMagma(x, y - 1) || inMagma(x, y + 1);
          if (rim) px(x, y, RK_RIM);
          else px(x, y, y > 17 ? RK_D : (y < 12 || ((x + y) % 5 === 0) ? RK_H : RK_M));
        }
      }
    }

    // 3. Hot sparks popping out of crater
    for (const [sx0, delay, drift] of sparks) {
      const st = (t + delay) % 24;
      if (st > 14) continue;
      const sx = Math.round(sx0 + drift * st * 0.22);
      const sy = Math.round(13 - st * 0.62 + st * st * 0.02);
      if (sy >= 3 && sy <= 18) px(sx, sy, st < 6 ? MAG_W : st < 11 ? MAG_H : MAG_M);
    }
    return canvas;
  };
})();
return volcanic_crater_8bit;
},
function(){
const floating_island_8bit = (() => {
  // 浮遊島　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#18181e";
  const DR_D = "#402c24", DR_M = "#684632", DR_H = "#926648";
  const RK_D = "#4a4652", RK_M = "#706a76";
  const GR_D = "#20622a", GR_M = "#44a638", GR_H = "#90de52";
  const TR_D = "#54321c", TR_M = "#84522e";
  const LF_D = "#185628", LF_M = "#349438", LF_H = "#80d44e";
  const cx = 11.5;

  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.0); // top >= 2, tip <= 20
    const topY = 10 + bob;
    const tipY = 19 + bob;

    // 1. Grassy top meadow + inverted cone dirt/rock island
    for (let y = topY - 1; y <= tipY; y++) {
      const f = Math.max(0, (y - topY) / (tipY - topY));
      const halfW = y < topY ? 6.8 : Math.round((1 - f) * 7.6);
      for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
        const edge = y === tipY || Math.abs(x - cx) >= halfW - 0.1;
        if (edge) { px(x, y, OUT); continue; }
        if (y <= topY + (x % 3 === 0 ? 1 : 0)) {
          px(x, y, y < topY ? GR_H : (y > topY ? GR_D : GR_M));
        } else if (f < 0.48) {
          px(x, y, x > cx + 2 ? DR_D : x < cx - 2 ? DR_H : DR_M);
        } else {
          px(x, y, x > cx + 1 || y >= tipY - 1 ? RK_D : RK_M);
        }
      }
    }
    // Small meadow rock on right
    px(15, topY - 1, RK_M); px(16, topY - 1, RK_D);

    // 2. Small cute tree sitting left-of-center
    const tx = 9;
    for (let y = topY - 3; y <= topY - 1; y++) {
      px(tx, y, TR_M); px(tx + 1, y, TR_D);
    }
    const canopy = [
      "01110",
      "12211",
      "22110",
      "03300"
    ];
    for (let j = 0; j < canopy.length; j++) {
      for (let i = 0; i < 5; i++) {
        const c = canopy[j][i];
        if (c === "0") continue;
        px(tx - 2 + i, topY - 7 + j, c === "2" ? LF_H : c === "3" ? LF_D : LF_M);
      }
    }

    // 3. Tiny falling pebble beneath tip
    const pt = (t + 10) % 24;
    if (pt < 16) {
      const py = Math.min(21, tipY + 1 + Math.floor(pt * 0.25));
      if (py <= 21) px(11, py, RK_M);
    }
    return canvas;
  };
})();
return floating_island_8bit;
},
function(){
const cyber_grid_floor_8bit = (() => {
  // 電脳グリッド床　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#0e1e34";
  const BASE_D = "#080a12", BASE_M = "#0e121e";
  const SIDE_D = "#0c1424", SIDE_M = "#14243a";
  const G_D = "#186086", G_M = "#30bce0", G_H = "#8cf0ff", WHITE = "#f2ffff";

  const X0 = 2, X1 = 21, TY0 = 4, TY1 = 16, SY1 = 19;
  const gx = [5, 9, 13, 17];
  const gy = [7, 10, 13, 16];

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
    // Traveling light pulse back -> front (top -> bottom)
    const pulseY = TY0 + ((t + 10) % N) / N * (TY1 - TY0 + 6) - 2;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        if (edge) { px(x, y, OUT); continue; }

        if (y <= TY1) {
          const onV = gx.includes(x), onH = gy.includes(y);
          const dp = Math.abs(y - pulseY);
          if (onV && onH) px(x, y, dp < 2.1 ? WHITE : G_H);
          else if (onV || onH) px(x, y, dp < 1.0 ? WHITE : dp < 2.2 ? G_H : G_M);
          else px(x, y, y === TY0 + 1 ? G_D : (((x + y) & 3) === 0 ? BASE_M : BASE_D));
        } else {
          px(x, y, gx.includes(x) && y < SY1 ? (y === TY1 + 1 ? G_H : G_M) : (y === TY1 + 1 ? G_M : y === SY1 - 1 ? SIDE_D : SIDE_M));
        }
      }
    }
    return canvas;
  };
})();
return cyber_grid_floor_8bit;
},
function(){
const gas_lamp_8bit = (() => {
  // レトロなガス灯　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#14121c";
  const IR_D = "#242632", IR_M = "#404454", IR_H = "#6c7286", IR_W = "#8f6f58";
  const GL_BG = "#5c3e2a", GL_HI = "#c4e0f0";
  const FL_R = "#d65218", FL_O = "#fa9c2e", FL_Y = "#ffe266", FL_W = "#fffcd6";
  const cx = 11;

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph * 3) * 0.7);
    const glow = Math.sin(ph * 4) > -0.1;

    // 1. Ornate cast-iron post & pedestal base (y=11..21)
    for (let y = 11; y <= 21; y++) {
      let hw = 1;
      if (y === 11 || y === 17) hw = 2;
      else if (y === 20 || y === 21) hw = 3;
      for (let x = cx - hw; x <= cx + hw + 1; x++) {
        const edge = x === cx - hw || x === cx + hw + 1 || y === 21;
        if (edge) px(x, y, OUT);
        else px(x, y, y <= 13 && glow ? IR_W : x === cx - hw + 1 ? IR_H : IR_M);
      }
    }
    // Side decorative scroll arms below lantern
    px(cx - 3, 11, IR_M); px(cx + 4, 11, IR_M);
    px(cx - 3, 10, OUT); px(cx + 4, 10, OUT);

    // 2. Hexagonal glass lantern cage (y=5..10)
    for (let y = 5; y <= 10; y++) {
      const hw = y <= 7 ? 3 : 2;
      for (let x = cx - hw; x <= cx + hw + 1; x++) {
        if (x === cx - hw || x === cx + hw + 1 || y === 10) px(x, y, glow ? IR_W : OUT);
        else px(x, y, Math.abs(x - cx - 0.5) < 1.6 ? FL_O : GL_BG);
      }
    }
    px(cx - 2, 6, GL_HI); // subtle glass glint

    // 3. Flickering warm flame inside glass
    px(cx, 8, FL_W); px(cx + 1, 8, FL_Y);
    px(cx, 7, FL_Y); px(cx + 1, 7, glow ? FL_W : FL_O);
    px(cx + (sway > 0 ? 1 : 0), 6, glow ? FL_O : FL_R);

    // 4. Stepped iron dome cap & finial spire (y=2..4)
    for (let x = cx - 4; x <= cx + 5; x++) px(x, 4, (x === cx - 4 || x === cx + 5) ? OUT : glow ? IR_W : IR_M);
    for (let x = cx - 2; x <= cx + 3; x++) px(x, 3, x <= cx ? IR_H : IR_D);
    px(cx, 2, OUT); px(cx + 1, 2, OUT);
    return canvas;
  };
})();
return gas_lamp_8bit;
},
function(){
const bulletin_board_8bit = (() => {
  // 街の掲示板　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#221814";
  const RF_D = "#383e4e", RF_M = "#586072", RF_H = "#848ea2";
  const WD_D = "#54321c", WD_M = "#804e2a", WD_L = "#ae7440", WD_HI = "#e4b676";
  const BACK = "#865e36", BACK_D = "#624226";
  const PAP_W = "#fcfaf2", PAP_WS = "#d0ccc2", PAP_Y = "#fcec9a", PAP_YS = "#d4be78";
  const PIN_R = "#d83630", PIN_B = "#4286d6";

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 4 + ((t + 8) % N) / N * 16;
    const curl = Math.sin(ph) > 0.25 ? 2 : Math.sin(ph) > -0.25 ? 1 : 0;

    // 1. Two wooden legs (y=17..20)
    for (const lx of [6, 16]) {
      for (let y = 17; y <= 20; y++) {
        px(lx, y, OUT); px(lx + 1, y, y === 20 ? OUT : WD_L); px(lx + 2, y, OUT);
      }
    }

    // 2. Narrower wooden board frame tucked cleanly under wide flared roof (x=4..19, y=7..16)
    for (let y = 7; y <= 16; y++) {
      for (let x = 4; x <= 19; x++) {
        if (x === 4 || x === 19 || y === 7 || y === 16) { px(x, y, OUT); continue; }
        const frame = x === 5 || x === 18 || y === 8 || y === 15;
        if (frame) {
          px(x, y, y === 8 ? (Math.abs(x - sheenX) < 1.8 ? WD_HI : WD_L) : y === 15 ? WD_D : WD_M);
        } else {
          px(x, y, (y % 3 === 0) ? BACK_D : BACK);
        }
      }
    }

    // 3. Four clear blank flyers (no text!)
    const flyers = [
      [6, 9, 4, 2, false, PIN_R],
      [12, 9, 4, 2, true, PIN_B],
      [6, 12, 4, 2, true, PIN_B]
    ];
    for (const [fx, fy, fw, fh, isY, pin] of flyers) {
      for (let dy = 0; dy < fh; dy++) {
        for (let dx = 0; dx < fw; dx++) {
          px(fx + dx, fy + dy, dy === fh - 1 ? (isY ? PAP_YS : PAP_WS) : (isY ? PAP_Y : PAP_W));
        }
      }
      px(fx + 1, fy, pin);
    }
    // Bottom-right curling flyer
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 4; dx++) {
        const fold = (dx + dy) >= 5 - curl;
        if (curl >= 1 && fold && dx === 3 && dy === 2) px(13 + dx, 12 + dy, BACK_D);
        else if (curl >= 1 && fold) px(13 + dx, 12 + dy, PAP_YS);
        else px(13 + dx, 12 + dy, dy === 2 ? PAP_WS : PAP_W);
      }
    }
    px(15, 12, PIN_R);

    // 4. Wide tiled gable roof eaves (x=2..21, y=3..6)
    for (let y = 3; y <= 6; y++) {
      const pad = 6 - y;
      for (let x = 2 + pad; x <= 21 - pad; x++) {
        if (y === 3 || y === 6 || x === 2 + pad || x === 21 - pad) px(x, y, OUT);
        else px(x, y, (x & 1) ? RF_D : (y === 4 ? RF_H : RF_M));
      }
    }
    return canvas;
  };
})();
return bulletin_board_8bit;
},
function(){
const bronze_statue_8bit = (() => {
  // 広場の銅像　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#121c1e";
  const BR_DD = "#1a3632", BR_D = "#2a564e", BR_M = "#488e7e", BR_L = "#7ac4ae", BR_HI = "#baeec6";
  const ST_D = "#4c4e5c", ST_M = "#7a7c8a", ST_L = "#aeb2c0";
  const WHITE = "#ffffff";

  // Crisp classic hero silhouette: helmet head, broad cloak shoulders, straight stance, thin raised sword
  const statue = [
    "..............W.",
    ".............W..",
    "............L...",
    "...........L....",
    "....KK....M.....",
    "...KLMK..KKK....",
    "...KDMK..KM.....",
    "..KKLMKKMK......",
    ".KDMMMLMMK......",
    ".KDMMLMMMK......",
    "KDDMMLMMK.......",
    "KDK.KMKMK.......",
    "KK..KMKMK.......",
    "....KDKDK......."
  ];
  const map = { K: OUT, D: BR_D, M: BR_M, L: BR_L, W: BR_HI };

  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheenPos = 5 + ((t + 14) % N) / N * 26;

    // 1. Tiered gray stone pedestal (y=16..21)
    for (let y = 16; y <= 21; y++) {
      const x0 = y === 16 ? 7 : y >= 20 ? 6 : 8;
      const x1 = y === 16 ? 16 : y >= 20 ? 17 : 15;
      for (let x = x0; x <= x1; x++) {
        if (x === x0 || x === x1 || y === 16 || y === 21) px(x, y, OUT);
        else px(x, y, y === 17 || x === x0 + 1 ? ST_L : y === 20 ? ST_D : ST_M);
      }
    }
    px(10, 18, BR_L); px(11, 18, BR_M); px(12, 18, BR_M); px(13, 18, BR_DD);

    // 2. Sculpted bronze hero statue standing flush on pedestal
    for (let j = 0; j < statue.length; j++) {
      const row = statue[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = 5 + i, y = 2 + j;
        let col = map[ch];
        if (ch !== "K") {
          const dp = x + y * 0.65 - sheenPos;
          if (Math.abs(dp) < 0.85) col = WHITE;
          else if (Math.abs(dp - 1.5) < 0.65) col = BR_HI;
        }
        px(x, y, col);
      }
    }

    // 3. Gleam on raised sword tip (x=19, y=2)
    const gt = (t + 4) % 24;
    if (gt < 10) {
      px(19, 2, WHITE);
      if (gt >= 3 && gt <= 7) {
        px(18, 2, BR_HI); px(20, 2, BR_HI);
        px(19, 3, BR_HI);
      }
    }
    return canvas;
  };
})();
return bronze_statue_8bit;
},
function(){
const brick_flowerbed_8bit = (() => {
  // レンガの花壇　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#221212", MORT = "#482c26";
  const BR_D = "#702e24", BR_M = "#a44834", BR_H = "#d47252";
  const SOIL_D = "#2e1c16", SOIL_M = "#482e22";
  const LF_D = "#1a5628", LF_M = "#38983a", LF_H = "#80d44e";
  const RED = "#ea3a42", RED_L = "#ff8686";
  const YEL = "#fad43e", ORG = "#ee8026", WHT = "#fcfcff";

  const X0 = 2, X1 = 21, TY0 = 11, TY1 = 15, SY1 = 20;
  const flowers = [
    [6, 10, RED, YEL], [10, 11, YEL, ORG], [13, 9, WHT, YEL],
    [17, 10, RED, YEL], [8, 8, WHT, YEL], [15, 8, YEL, ORG]
  ];

  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) > 0.25 ? 1 : 0;

    // 1. Terracotta brick planter & dark soil
    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if ((x === X0 || x === X1) && (y === TY0 || y === SY1)) continue;
        if (x === X0 || x === X1 || y === TY0 || y === SY1) { px(x, y, OUT); continue; }
        if (y <= TY1) {
          const rim = x === X0 + 1 || x === X1 - 1 || y === TY0 + 1 || y === TY1;
          px(x, y, rim ? (x % 3 === 0 ? MORT : BR_H) : (((x + y) & 1) ? SOIL_D : SOIL_M));
        } else {
          const dy = y - TY1;
          const off = (dy >= 3) ? 2 : 0;
          const mortar = (dy === 2 || dy === 4) || ((x + off) % 4 === 0);
          px(x, y, mortar ? MORT : dy === 1 ? BR_H : dy === 5 ? BR_D : BR_M);
        }
      }
    }

    // 2. Green leafy base tufts swaying slightly rightward
    for (const [fx, fy] of flowers) {
      px(fx - 1, fy + 2, LF_D); px(fx, fy + 2, LF_M); px(fx + 1, fy + 2, LF_D);
      px(fx + sway, fy + 1, LF_H);
    }

    // 3. Red, yellow, & white small blossoms swaying in breeze
    for (let i = 0; i < flowers.length; i++) {
      const [fx, fy, cP, cC] = flowers[i];
      const sw = Math.sin(ph - i * 0.4) > 0.2 ? 1 : 0;
      const pxx = fx + sw;
      px(pxx - 1, fy, cP); px(pxx + 1, fy, cP);
      px(pxx, fy - 1, cP === RED ? RED_L : cP); px(pxx, fy + 1, cP);
      px(pxx, fy, cC);
    }

    // 4. Single red petal fluttering up-right
    const pt = (t + 12) % N;
    if (pt < 40) {
      const pxx = Math.min(21, Math.round(13 + (pt / N) * 8));
      const pyy = Math.max(3, Math.round(8 - Math.sin((pt / N) * Math.PI) * 4));
      px(pxx, pyy, RED_L);
    }
    return canvas;
  };
})();
return brick_flowerbed_8bit;
},
function(){
const iron_arch_gate_8bit = (() => {
  // 鉄のアーチ門　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#12121a", IR_D = "#222430", IR_M = "#404454", IR_H = "#7a8094";
  const ST_D = "#4a4a56", ST_M = "#787a86", ST_L = "#acaeba";
  const GOLD = "#f2ce62", WHITE = "#ffffff";
  const cx = 11.5;

  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const gap = Math.sin(ph) > 0.35 ? 1 : 0;

    // 1. Flanking stone pillars (x=3..5, x=18..20, y=9..21)
    for (const [x0, x1] of [[3, 5], [18, 20]]) {
      for (let y = 9; y <= 21; y++) {
        for (let x = x0; x <= x1; x++) {
          if (y === 9 || y === 21 || x === x0 || x === x1) px(x, y, OUT);
          else px(x, y, (y === 12 || y === 16) ? ST_D : ST_L);
        }
      }
      px(x0 + 1, 8, ST_L);
    }

    // 2. Ornate wrought-iron arch spanning pillar tops cleanly
    for (let a = 0; a <= 180; a += 5) {
      const rad = (a * Math.PI) / 180;
      const x = Math.round(cx + Math.cos(rad) * 7.6);
      const y = Math.round(10.5 - Math.sin(rad) * 6.4);
      px(x, y, IR_M);
      px(x, y - 1, (a % 25 === 0) ? IR_H : OUT);
      px(x, y + 1, OUT);
    }
    // Apex spearhead finial
    px(11, 2, GOLD); px(12, 2, GOLD);
    px(11, 3, IR_H); px(12, 3, GOLD);
    px(11, 4, OUT); px(12, 4, OUT);

    // 3. Central low double swinging iron gates (taller y=12..20 with gold tips)
    for (const [x0, x1] of [[6, 10 - gap], [13 + gap, 17]]) {
      for (let y = 12; y <= 20; y++) {
        const horiz = y === 13 || y === 16 || y === 20;
        for (let x = x0; x <= x1; x++) {
          if (horiz) px(x, y, y === 13 ? IR_H : y === 20 ? OUT : IR_M);
          else if (x === x0 || x === x1 || (x - x0) === 2) {
            px(x, y, y === 12 ? GOLD : IR_D);
          }
        }
      }
    }

    if (t % 24 < 8) {
      px(11, 2, WHITE);
      if (t % 24 >= 2 && t % 24 <= 5) {
        px(10, 2, WHITE); px(12, 2, WHITE);
      }
    }
    return canvas;
  };
})();
return iron_arch_gate_8bit;
}
]);
