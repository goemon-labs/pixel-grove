window.pixelBatch("2681-8bit",[
function(){
const pedestrian_signal_8bit = (() => {
  // 歩行者用信号機　12fps・60コマ
  const S = 24, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#0e0e14";
  const BOX_D = "#1e202a", BOX_M = "#343846", BOX_H = "#5c6276", LENS = "#121218";
  const RED_OFF = "#40181c", RED_ON = "#f83838", RED_HI = "#ffb2a8";
  const GRN_OFF = "#123430", GRN_ON = "#30e8bc", GRN_HI = "#c2fff2";

  const stand = [
    "..OO..",
    ".OOOO.",
    "..OO..",
    ".O..O.",
    ".O..O."
  ];
  const walk = [
    "..OO..",
    ".OO.O.",
    "..OO..",
    ".O..O.",
    "O....O"
  ];

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }
  function drawIcon(pat, ox, oy, col, hi) {
    for (let j = 0; j < pat.length; j++) {
      for (let i = 0; i < pat[j].length; i++) {
        if (pat[j][i] === "O") px(ox + i, oy + j, j === 0 ? hi : col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    // Match 16bit cycle: 0..17 green ON, 18..35 green BLINK, 36..59 red ON
    let greenOn = false, redOn = false;
    if (t < 18) greenOn = true;
    else if (t < 36) greenOn = (Math.floor((t - 18) / 3) % 2) === 0;
    else redOn = true;

    // 1. Tall black housing (x=6..17, y=2..21)
    for (let y = 2; y <= 21; y++) {
      for (let x = 6; x <= 17; x++) {
        if ((x === 6 || x === 17) && (y === 2 || y === 21)) continue;
        if (x === 6 || x === 17 || y === 2 || y === 21) px(x, y, OUT);
        else if (y === 11 || y === 12) px(x, y, y === 11 ? BOX_D : BOX_H);
        else px(x, y, (x === 7 || y === 3) ? BOX_H : (x === 16 || y === 20) ? BOX_D : BOX_M);
      }
    }
    // Side visor hood tabs
    for (const y of [4, 5, 13, 14]) { px(5, y, OUT); px(18, y, OUT); }

    // 2. Top red lens panel (x=8..15, y=4..10)
    for (let y = 4; y <= 10; y++) {
      for (let x = 8; x <= 15; x++) {
        px(x, y, y === 4 ? OUT : LENS);
      }
    }
    drawIcon(stand, 9, 5, redOn ? RED_ON : RED_OFF, redOn ? RED_HI : RED_OFF);

    // 3. Bottom blue-green lens panel (x=8..15, y=13..19)
    for (let y = 13; y <= 19; y++) {
      for (let x = 8; x <= 15; x++) {
        px(x, y, y === 13 ? OUT : LENS);
      }
    }
    drawIcon(walk, 9, 14, greenOn ? GRN_ON : GRN_OFF, greenOn ? GRN_HI : GRN_OFF);
    return canvas;
  };
})();
return pedestrian_signal_8bit;
},
function(){
const festival_stall_8bit = (() => {
  // 縁日の露店　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#1e1214", DARK = "#301a1e";
  const WD_D = "#5c361e", WD_M = "#8e5830", WD_L = "#bc8048";
  const RED_D = "#a42224", RED_M = "#e23834", RED_H = "#ff8676";
  const WHT = "#fcf8ee", WHT_S = "#d6cec2";
  const LN_O = "#fca838", LN_Y = "#ffe87c", LN_W = "#fffcd6";
  const CYAN = "#56cee8", YEL = "#fcd644", GRN = "#56c65c", PNK = "#f880b2";

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // 1. Slanted red & white striped canopy roof (y=3..6)
    for (let y = 3; y <= 6; y++) {
      const pad = 6 - y;
      for (let x = 2 + pad; x <= 21 - pad; x++) {
        if (y === 3 || x === 2 + pad || x === 21 - pad) px(x, y, OUT);
        else {
          const isRed = ((x - 2) % 4) < 2;
          px(x, y, isRed ? (y === 4 ? RED_H : RED_M) : (y === 4 ? WHT : WHT_S));
        }
      }
    }

    // 2. Wooden stall posts & dark shaded interior (y=7..15)
    for (let y = 7; y <= 15; y++) {
      for (let x = 4; x <= 19; x++) {
        if (x === 4 || x === 19) px(x, y, OUT);
        else if (x === 5 || x === 18) px(x, y, WD_L);
        else px(x, y, DARK);
      }
    }

    // 3. Wooden counter table (x=3..20, y=16..20)
    for (let y = 16; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if (x === 3 || x === 20 || y === 16 || y === 20) px(x, y, OUT);
        else if (y === 17) px(x, y, WD_L);
        else px(x, y, (x % 3 === 0 || y === 19) ? WD_D : WD_M);
      }
    }

    // 4. Colorful goods arrayed neatly on counter
    for (const [gx, col] of [[6, CYAN], [9, YEL], [12, RED_M], [15, GRN], [17, PNK]]) {
      px(gx, 15, col);
      px(gx, 14, col === RED_M ? WHT : col);
    }

    // 5. Waving red & white noren curtain valance (y=7..9)
    for (let x = 3; x <= 20; x++) {
      const wave = Math.sin(x * 0.7 + ph) > 0.35 ? 1 : 0;
      const isRed = Math.floor((x - 3) / 3) % 2 === 0;
      for (let y = 7; y <= 8 + wave; y++) {
        if (x === 3 || x === 20 || y === 7) px(x, y, OUT);
        else px(x, y, isRed ? (wave ? RED_D : RED_M) : (wave ? WHT_S : WHT));
      }
    }

    // 6. Three crisp glowing lanterns pulsing warmly
    for (const [lx, off] of [[7, 0], [12, 16], [17, 32]]) {
      const glow = 0.5 + 0.5 * Math.sin(ph + off * 0.13);
      const core = glow > 0.55 ? LN_W : LN_Y;
      const mid = glow > 0.35 ? LN_O : RED_M;
      px(lx, 9, OUT);
      px(lx - 1, 10, mid); px(lx, 10, core); px(lx + 1, 10, mid);
      px(lx - 1, 11, RED_D); px(lx, 11, core); px(lx + 1, 11, RED_D);
      px(lx, 12, OUT);
    }
    return canvas;
  };
})();
return festival_stall_8bit;
},
function(){
const ev_charger_8bit = (() => {
  // EV充電スタンド　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#1c2230";
  const WH_D = "#a4b0c6", WH_M = "#e0e8f4", WH_HI = "#ffffff";
  const BLK = "#161a24", BLK_H = "#343c4c", CAB = "#3e4454";
  const GRN_D = "#1a6c3e", GRN_M = "#34d472", GRN_H = "#a6ffba", CYAN = "#4edaf8";

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const kt = (t + 20) % N;
    let lit = 0;
    if (kt < 36) lit = Math.min(4, Math.floor(kt / 8) + 1);
    else if (kt < 44) lit = 4;

    // 1. Thick curved black cable & holster hanging on right side
    const cable = [
      [15, 7], [17, 7], [18, 8], [18, 10], [18, 12], [18, 14], [17, 16], [16, 17], [15, 17]
    ];
    for (const [cx, cy] of cable) px(cx, cy, OUT);
    px(18, 10, CAB); px(18, 12, CAB); px(18, 14, CAB);
    // Plug nozzle resting neatly in holster
    px(16, 6, OUT); px(17, 6, BLK_H); px(18, 6, OUT);
    px(16, 7, BLK_H); px(17, 7, CAB); px(18, 7, OUT);
    px(16, 8, OUT); px(17, 8, OUT);

    // 2. White upright kiosk body (x=6..15, y=2..21)
    for (let y = 2; y <= 21; y++) {
      const base = y >= 19;
      const x0 = base ? 5 : 6;
      const x1 = base ? 16 : 15;
      for (let x = x0; x <= x1; x++) {
        if (y === 2 && (x === x0 || x === x1)) continue;
        if (x === x0 || x === x1 || y === 2 || y === 21 || (base && y === 19)) { px(x, y, OUT); continue; }
        if (base) px(x, y, x < 9 ? BLK_H : BLK);
        else if (x === x0 + 1 && y >= 4 && y <= 17) px(x, y, lit === 4 ? GRN_H : CYAN);
        else px(x, y, (y === 3 || x === x0 + 2) ? WH_HI : x >= x1 - 2 ? WH_D : WH_M);
      }
    }

    // 3. Recessed black status screen (x=8..13, y=5..13) with 4 green bars
    for (let y = 5; y <= 13; y++) {
      for (let x = 8; x <= 13; x++) {
        px(x, y, (y === 5 || y === 13 || x === 8 || x === 13) ? OUT : BLK);
      }
    }
    for (let i = 0; i < 4; i++) {
      const ry = 12 - i * 2;
      const on = i < lit;
      const col = on ? ((lit === 4 && (t & 2)) ? GRN_H : GRN_M) : GRN_D;
      for (let x = 9; x <= 12; x++) {
        px(x, ry, on && x === 9 ? GRN_H : col);
      }
    }

    for (const gy of [15, 17]) {
      for (let x = 9; x <= 12; x++) px(x, gy, WH_D);
    }
    return canvas;
  };
})();
return ev_charger_8bit;
},
function(){
const ticket_machine_8bit = (() => {
  // 券売機　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#0e1220";
  const NV_D = "#1a2644", NV_M = "#2a3c66", NV_H = "#4c689e";
  const SCR_BG = "#2276a8", SCR_L = "#56bce8", SCR_HI = "#c2f4ff";
  const BTN_OFF = "#184a74", BTN_ON = "#ffe06a";
  const SIL_D = "#586072", SIL_H = "#b8c2d4", SLOT = "#0c0e16";
  const TKT_W = "#fcf8ec", TKT_T = "#d48048";

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const active = Math.floor(t / 6) % 6;

    // 1. Navy metal cabinet (x=5..18, y=2..21)
    for (let y = 2; y <= 21; y++) {
      for (let x = 5; x <= 18; x++) {
        if ((x === 5 || x === 18) && (y === 2 || y === 21)) continue;
        if (x === 5 || x === 18 || y === 2 || y === 21) px(x, y, OUT);
        else if (y === 15) px(x, y, NV_D);
        else px(x, y, (x === 6 || y === 3) ? NV_H : (x === 17 || y === 20) ? NV_D : NV_M);
      }
    }

    // 2. Top illuminated status header bar (no text)
    for (let x = 7; x <= 16; x++) {
      px(x, 4, SCR_HI);
      px(x, 5, SCR_L);
    }

    // 3. Bright cyan touchscreen with 2x3 buttons lighting in sequence
    for (let y = 7; y <= 13; y++) {
      for (let x = 7; x <= 13; x++) px(x, y, SCR_BG);
    }
    for (let i = 0; i < 6; i++) {
      const col = i % 2, row = (i / 2) | 0;
      const bx = 8 + col * 3, by = 8 + row * 2;
      const lit = i === active;
      px(bx, by, lit ? BTN_ON : BTN_OFF);
      px(bx + 1, by, lit ? SCR_HI : BTN_OFF);
    }

    // 4. Right side silver coin slot & reader panel
    for (let y = 7; y <= 13; y++) {
      for (let x = 14; x <= 16; x++) px(x, y, x === 14 ? SIL_H : SIL_D);
    }
    px(15, 8, SLOT); px(15, 9, SLOT);
    px(15, 11, SLOT); px(15, 12, active % 2 === 0 ? BTN_ON : SCR_L);

    // 5. Bottom ticket dispenser slot + small white ticket sliding out & back
    for (let y = 17; y <= 19; y++) {
      for (let x = 8; x <= 15; x++) px(x, y, y === 17 ? SLOT : OUT);
    }
    const kt = (t + 16) % N;
    const len = kt < 14 ? (kt > 4 ? 2 : 1) : kt < 30 ? 2 : kt < 42 ? 1 : 0;
    if (len > 0) {
      for (let dy = 0; dy < len; dy++) {
        for (let x = 10; x <= 13; x++) px(x, 18 + dy, dy === 0 ? TKT_T : TKT_W);
      }
    }
    return canvas;
  };
})();
return ticket_machine_8bit;
},
function(){
const neon_signboard_8bit = (() => {
  // ネオン看板　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#0e0c16";
  const MET_D = "#202230", MET_M = "#3a3e52", MET_H = "#606680", BG = "#100e1c";
  const PNK_D = "#7a1a4e", PNK_M = "#ee4298", PNK_H = "#ffa8da", PNK_W = "#fff0fa";
  const CY_D = "#186080", CY_M = "#30cef2", CY_H = "#92f4ff", CY_W = "#f2ffff";

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  // Crisp 7x7 pink neon star shape
  const starPts = [
    [7, 8],
    [6, 10], [7, 10], [8, 10],
    [4, 11], [5, 11], [9, 11], [10, 11],
    [5, 12], [9, 12],
    [5, 13], [7, 13], [9, 13],
    [4, 14], [10, 14]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const flick = (t === 15 || t === 17) ? 0 : (t === 16 || t === 18) ? 2 : 1;
    const wave = Math.floor(t / 4) % 4;

    // 1. Short top mounting brackets (no wall!)
    for (const bx of [5, 17]) {
      px(bx, 3, MET_H); px(bx + 1, 3, MET_D);
      px(bx, 4, MET_M); px(bx + 1, 4, OUT);
    }

    // 2. Dark metal housing frame (x=2..21, y=5..18)
    for (let y = 5; y <= 18; y++) {
      for (let x = 2; x <= 21; x++) {
        if ((x === 2 || x === 21) && (y === 5 || y === 18)) continue;
        if (x === 2 || x === 21 || y === 5 || y === 18) px(x, y, OUT);
        else if (x === 3 || x === 20 || y === 6 || y === 17) {
          px(x, y, (y === 6 || x === 3) ? MET_H : MET_D);
        } else {
          px(x, y, BG);
        }
      }
    }

    // 3. Pink neon star outline flickering briefly
    const sCol = flick === 0 ? PNK_D : flick === 2 ? PNK_W : PNK_H;
    for (const [sx, sy] of starPts) px(sx, sy, sCol);
    if (flick >= 1) {
      px(7, 9, PNK_M); px(6, 12, PNK_M); px(8, 12, PNK_M);
    }

    // 4. Three flowing cyan right-pointing chevrons chasing left -> right
    const xs = [12, 15, 18];
    for (let i = 0; i < 3; i++) {
      const bx = xs[i];
      const active = (wave === i) || (wave === 3 && i === 2);
      const trail = ((wave - i + 4) % 4 === 1);
      const col = active ? CY_W : trail ? CY_H : CY_D;
      px(bx - 1, 9, col);
      px(bx, 10, col);
      px(bx + 1, 11, col);
      px(bx, 12, col);
      px(bx - 1, 13, col);
      if (active) px(bx, 11, CY_M);
    }
    return canvas;
  };
})();
return neon_signboard_8bit;
},
function(){
const bicycle_rack_8bit = (() => {
  // 駐輪ラック　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#1a1e2a";
  const ST_D = "#545c70", ST_M = "#8e98ae", ST_L = "#cad4e8", WHITE = "#ffffff";
  const BASE_D = "#404656";

  // Hand-pixeled clean 3-hoop wave rack (ordered left -> right for gliding luster sheen)
  const pipe = [
    [3, 17], [3, 16], [3, 15], [3, 14], [3, 13], [4, 11], [4, 10], [5, 9], [6, 9], [7, 10], [7, 11], [8, 13], [8, 14], [8, 15], [8, 16],
    [9, 15], [9, 14], [9, 13], [9, 12], [10, 10], [10, 9], [11, 8], [12, 8], [13, 9], [13, 10], [14, 12], [14, 13], [14, 14], [14, 15],
    [15, 14], [15, 13], [15, 12], [15, 11], [16, 9], [16, 8], [17, 7], [18, 7], [19, 8], [19, 9], [20, 11], [20, 12], [20, 13], [20, 14]
  ];
  // Fill vertical continuity cleanly
  const cleanPipe = [
    [3,17],[3,16],[3,15],[3,14],[3,13],[3,12],[4,11],[4,10],[5,9],[6,9],[7,10],[7,11],[8,12],[8,13],[8,14],[8,15],[8,16],
    [9,16],[9,15],[9,14],[9,13],[9,12],[9,11],[10,10],[10,9],[11,8],[12,8],[13,9],[13,10],[14,11],[14,12],[14,13],[14,14],[14,15],
    [15,15],[15,14],[15,13],[15,12],[15,11],[15,10],[16,9],[16,8],[17,7],[18,7],[19,8],[19,9],[20,10],[20,11],[20,12],[20,13],[20,14]
  ];
  void pipe;

  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = t < 24 ? t / 24 : (48 - t) / 24;
    const sheenIdx = p * (cleanPipe.length - 1);

    // 1. Anchored steel base feet
    for (const [fx, fy] of [[3, 18], [8, 17], [14, 16], [20, 15]]) {
      px(fx - 1, fy, OUT); px(fx, fy, BASE_D); px(fx + 1, fy, OUT);
    }

    // 2. Thin shadow underside line keeping arch interiors totally crisp & open!
    for (const [x, y] of cleanPipe) {
      px(x, y + 1, OUT);
    }

    // 3. Crisp metallic chrome hoops with gliding white specular band
    for (let i = 0; i < cleanPipe.length; i++) {
      const [x, y] = cleanPipe[i];
      const d = Math.abs(i - sheenIdx);
      const isPeak = (y === 9 && (x === 5 || x === 6)) || (y === 8 && (x === 11 || x === 12)) || (y === 7 && (x === 17 || x === 18));
      const col = d < 2.2 ? WHITE : d < 4.5 ? ST_L : isPeak ? ST_L : (x & 1 ? ST_M : ST_D);
      px(x, y, col);
      // Slight subtle highlight bevel above peak arches
      if (isPeak) px(x, y - 1, d < 3.5 ? WHITE : OUT);
    }

    // Sparkle glint on middle hoop top
    if (Math.abs(sheenIdx - 25) < 4) {
      px(11, 7, WHITE);
      px(12, 6, WHITE);
    }
    return canvas;
  };
})();
return bicycle_rack_8bit;
},
function(){
const coin_locker_8bit = (() => {
  // コインロッカー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#141a26";
  const BD_D = "#2c3648", BD_M = "#44526a", BD_L = "#6e829e";
  const DR_D = "#4a5c76", DR_M = "#7288a6", DR_H = "#a8c0da";
  const DARK = "#10141e", GOLD = "#f8d45c", WHITE = "#ffffff";

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const kt = (t + 16) % N;
    let open = 0;
    if (kt < 10) open = kt / 10;
    else if (kt < 28) open = 1;
    else if (kt < 38) open = 1 - (kt - 28) / 10;

    // 1. Dark-framed outer locker bank (x=3..20, y=3..20)
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if (x === 3 || x === 20 || y === 3 || y === 20) px(x, y, OUT);
        else px(x, y, (y === 4 || x === 4) ? BD_L : BD_D);
      }
    }

    // 2. Crisp 3x3 doors separated cleanly by dark frame lines
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const dx0 = 5 + c * 5;
        const dy0 = 5 + r * 5;
        const isCenter = (r === 1 && c === 1);

        if (isCenter && open > 0.1) {
          for (let dy = 0; dy < 4; dy++) {
            for (let dx = 0; dx < 4; dx++) px(dx0 + dx, dy0 + dy, DARK);
          }
          const pw = open > 0.55 ? 2 : 3;
          for (let dy = 0; dy < 4; dy++) {
            for (let dx = 0; dx < pw; dx++) px(dx0 + dx, dy0 + dy, dx === 0 ? DR_H : DR_M);
          }
          px(dx0 + pw - 1, dy0 + 2, kt >= 14 && kt <= 24 ? WHITE : GOLD);
        } else {
          for (let dy = 0; dy < 4; dy++) {
            for (let dx = 0; dx < 4; dx++) {
              px(dx0 + dx, dy0 + dy, (dy === 0 || dx === 0) ? DR_H : (dy === 3 ? DR_D : DR_M));
            }
          }
          px(dx0 + 1, dy0 + 3, BD_M);
          px(dx0 + 3, dy0 + 1, GOLD);
        }
      }
    }
    return canvas;
  };
})();
return coin_locker_8bit;
},
function(){
const information_kiosk_8bit = (() => {
  // 街角の案内板　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#161a24";
  const SL_D = "#5c6678", SL_M = "#98a2b4", SL_H = "#d4deec", FRAME = "#2e3644";
  const BG = "#eef0e2", PARK = "#7ac670", RIVER = "#58b2e8", ROAD = "#fcf8d4";
  const BLK_BL = "#c4cedc", BLK_PK = "#eeb8bc";
  const PIN_R = "#ec3034", PIN_D = "#8c3034", WHITE = "#ffffff";

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const blink = (t % 16) < 9;
    const sheenPos = ((t + 12) % N) / N * 28 - 4;

    // 1. Two silver support legs (y=15..20)
    for (const lx of [5, 17]) {
      for (let y = 15; y <= 20; y++) {
        px(lx, y, y === 20 ? OUT : SL_H);
        px(lx + 1, y, y === 20 ? OUT : SL_D);
      }
      px(lx - 1, 20, OUT); px(lx + 2, 20, OUT);
    }

    // 2. Wide horizontal glass-covered map board (x=2..21, y=4..15)
    for (let y = 4; y <= 15; y++) {
      for (let x = 2; x <= 21; x++) {
        if ((x === 2 || x === 21) && (y === 4 || y === 15)) continue;
        if (x === 2 || x === 21 || y === 4 || y === 15) { px(x, y, OUT); continue; }
        if (x === 3 || x === 20 || y === 5 || y === 14) {
          px(x, y, (y === 5 || x === 3) ? SL_H : SL_D);
          continue;
        }
        if (x === 4 || x === 19 || y === 6 || y === 13) { px(x, y, FRAME); continue; }

        // Color-coded map face (no text!)
        let col = BG;
        if (x >= 16 && x <= 17) col = RIVER;
        else if (x >= 5 && x <= 9 && y >= 7 && y <= 9) col = PARK;
        else if (x >= 11 && x <= 14 && y >= 7 && y <= 9) col = BLK_PK;
        else if (x >= 5 && x <= 14 && y >= 11 && y <= 12) col = BLK_BL;
        if (y === 10 || x === 10) col = ROAD;

        // Sweeping diagonal white glass reflection
        const dp = (x - 2) + (y - 4) * 0.72 - sheenPos;
        if (Math.abs(dp) < 1.1) col = WHITE;
        px(x, y, col);
      }
    }

    // 3. Flashing red "you are here" lamp at crossroads
    px(10, 10, blink ? PIN_R : PIN_D);
    if (blink) {
      px(10, 9, WHITE);
    }
    return canvas;
  };
})();
return information_kiosk_8bit;
},
function(){
const park_clock_8bit = (() => {
  // 公園の柱時計　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#101a14";
  const GRN_D = "#183a26", GRN_M = "#2a603e", GRN_H = "#4e9262";
  const GLD_D = "#94661a", GLD_M = "#e0ae36", GLD_H = "#ffe476";
  const FACE = "#fffdf6", FACE_S = "#dde0ea", HAND = "#181a24", WHITE = "#ffffff";

  // Clean crisp round gold-bezel white clock face (10x10 centered at x=11.5, y=7.5)
  const dial = [
    "..OOOOOO..",
    ".OGHHHHOO.",
    "OGFFFFFFGO",
    "OHFFFFFFMO",
    "OHFFFFFFMO",
    "OMFFFFFFMO",
    "OMFFFFFFDO",
    "OGFFFFFFDO",
    ".OGDDDDGO.",
    "..OOOOOO.."
  ];

  function px(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const step = t < 24 ? Math.floor(t / 8) : Math.floor((48 - t) / 8);
    const sheenX = 7 + ((t + 10) % N) / N * 10;

    // 1. Deep green ornate cast-iron column & pedestal (y=12..21)
    for (let y = 12; y <= 21; y++) {
      const hw = y === 12 || y === 16 ? 2 : y >= 20 ? 3 : 1;
      for (let x = 11 - hw; x <= 12 + hw; x++) {
        if (x === 11 - hw || x === 12 + hw || y === 21) px(x, y, OUT);
        else if (y === 13 || y === 16) px(x, y, GLD_M);
        else px(x, y, x <= 11 ? GRN_H : GRN_M);
      }
    }

    // 2. Round gold-rimmed crisp white clock face
    for (let j = 0; j < dial.length; j++) {
      const row = dial[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = 7 + i, y = 3 + j;
        let col = OUT;
        if (ch === "G") col = GLD_M;
        else if (ch === "H") col = Math.abs(x - sheenX) < 1.8 ? WHITE : GLD_H;
        else if (ch === "M") col = GLD_M;
        else if (ch === "D") col = GLD_D;
        else if (ch === "F") col = (i >= 6 && j >= 6) ? FACE_S : FACE;
        px(x, y, col);
      }
    }
    px(11, 2, GLD_H); px(12, 2, GLD_D);

    // Clean crisp hour & ticking minute hands (no digits, minimal rim ticks)
    px(11, 5, GRN_D); px(12, 10, GRN_D);
    px(11, 7, HAND); px(10, 6, HAND);
    if (step === 0) { px(12, 6, HAND); px(12, 5, HAND); }
    else if (step === 1) { px(12, 6, HAND); px(13, 6, HAND); }
    else { px(12, 7, HAND); px(13, 7, HAND); }
    px(11, 7, GLD_D);

    if (t >= 18 && t <= 26) px(9, 4, WHITE);
    return canvas;
  };
})();
return park_clock_8bit;
},
function(){
const drain_grate_8bit = (() => {
  // 側溝のグレーチング　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const OUT = "#14161e";
  const PIT_D = "#0e121c", PIT_M = "#182230";
  const CON_D = "#54565e", CON_M = "#7c7e86", CON_H = "#a4a6ae";
  const MET_D = "#484e5c", MET_M = "#7e8696", MET_H = "#bcc6d6";
  const WAT_D = "#2e96cc", WAT_L = "#78dcff", WHITE = "#f4fcff";

  const X0 = 2, X1 = 21, TY0 = 7, TY1 = 15, SY1 = 17;

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const flow = Math.floor((t / N) * 12);
    const sheenX = 3 + ((t + 12) % N) / N * 20;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if ((x === X0 || x === X1) && (y === TY0 || y === SY1)) continue;
        if (x === X0 || x === X1 || y === TY0 || y === SY1) { px(x, y, OUT); continue; }
        if (y > TY1) { px(x, y, y === SY1 - 1 ? CON_D : CON_M); continue; }
        if (x === X0 + 1 || x === X1 - 1 || y === TY0 + 1 || y === TY1) {
          px(x, y, (y === TY0 + 1 || x === X0 + 1) ? CON_H : CON_D);
          continue;
        }
        const ix = x - (X0 + 2);
        const iy = y - (TY0 + 2);
        const vBar = (ix % 3 === 0);
        const hBar = (iy === 2);
        if (vBar || hBar) {
          const wet = Math.abs(x - sheenX) < 1.8;
          px(x, y, wet ? (Math.abs(x - sheenX) < 0.8 ? WHITE : MET_H) : hBar ? MET_D : MET_M);
        } else {
          // Brighter clearer rainwater streams pouring through gaps
          const stream = ((ix + 1) % 3 === 2) || (ix === 2 || ix === 8 || ix === 14);
          if (stream) {
            const st = (y + flow) % 4;
            px(x, y, st === 0 ? WHITE : st <= 2 ? WAT_L : WAT_D);
          } else {
            px(x, y, iy < 2 ? PIT_D : PIT_M);
          }
        }
      }
    }
    return canvas;
  };
})();
return drain_grate_8bit;
}
]);
