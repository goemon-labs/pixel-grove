window.pixelBatch("2681-16bit",[
function(){
const pedestrian_signal_16bit = (() => {
  // 歩行者用信号機 12fps・60コマ
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [14, 14, 20];
  const BOX_D = [30, 32, 42];
  const BOX_M = [52, 56, 70];
  const BOX_H = [92, 98, 118];
  const LENS_BG = [18, 18, 24];
  const RED_OFF = [64, 24, 28];
  const RED_ON = [248, 56, 56];
  const RED_HI = [255, 178, 168];
  const GRN_OFF = [18, 52, 48];
  const GRN_ON = [48, 232, 188];
  const GRN_HI = [194, 255, 242];

  // Tall vertical black housing (NO pole, NO background): x=20..47 (28px), y=8..59 (52px -> 76.5%)
  const X0 = 20, X1 = 47, Y0 = 8, Y1 = 59;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Pixel silhouettes for standing red & walking blue-green pedestrian icons
  const standIcon = [
    "...OO...",
    "...OO...",
    "........",
    "..OOOO..",
    ".OOOOOO.",
    ".O.OO.O.",
    ".O.OO.O.",
    "...OO...",
    "..O..O..",
    "..O..O..",
    "..O..O..",
    "..O..O.."
  ];
  const walkIcon = [
    "...OO...",
    "...OO...",
    "........",
    "..OOOO..",
    ".OO.OO..",
    "O..OO.O.",
    "...OO.O.",
    "..OOOO..",
    ".OO..O..",
    ".O...O..",
    "O.....O.",
    "O.....O."
  ];

  function drawIcon(pattern, ox, oy, col, hi) {
    for (let j = 0; j < pattern.length; j++) {
      for (let i = 0; i < pattern[j].length; i++) {
        if (pattern[j][i] === 'O') {
          setPx(ox + i, oy + j, j < 2 || i === 3 ? hi : col);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Phase: 0..17 green ON, 18..35 green BLINK, 36..59 red ON (frame 0 shows green pedestrian bright!)
    let greenOn = false, redOn = false;
    if (t < 18) greenOn = true;
    else if (t < 36) greenOn = (Math.floor((t - 18) / 3) % 2) === 0;
    else redOn = true;

    d.fill(0);

    // 1. Sleek dark steel vertical signal housing with top visors
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const corner = (x === X0 || x === X1) && (y === Y0 || y === Y1);
        if (corner) continue;
        const edge = x === X0 || x === X1 || y === Y0 || y === Y1;
        if (edge) { setPx(x, y, OUT); continue; }
        let c = (x <= X0 + 2 || y === Y0 + 1) ? BOX_H : (x >= X1 - 2 || y >= Y1 - 1) ? BOX_D : BOX_M;
        // Center horizontal divider bar
        if (y === 33 || y === 34) c = y === 33 ? BOX_D : BOX_H;
        setPx(x, y, c);
      }
    }

    // 2. Top red lens panel (x=24..43, y=12..30)
    for (let y = 12; y <= 30; y++) {
      for (let x = 24; x <= 43; x++) {
        if (x === 24 || x === 43 || y === 12 || y === 30) {
          setPx(x, y, y === 12 ? OUT : BOX_D);
        } else if (y === 13 || y === 14) {
          setPx(x, y, OUT); // deep hood visor shadow
        } else {
          setPx(x, y, LENS_BG);
        }
      }
    }
    drawIcon(standIcon, 30, 16, redOn ? RED_ON : RED_OFF, redOn ? RED_HI : RED_OFF);
    if (redOn) {
      // Subtle glow halo dots on inner bezel
      for (let x = 26; x <= 41; x += 2) setPx(x, 29, RED_OFF);
    }

    // 3. Bottom blue-green lens panel (x=24..43, y=37..55)
    for (let y = 37; y <= 55; y++) {
      for (let x = 24; x <= 43; x++) {
        if (x === 24 || x === 43 || y === 37 || y === 55) {
          setPx(x, y, y === 37 ? OUT : BOX_D);
        } else if (y === 38 || y === 39) {
          setPx(x, y, OUT); // deep hood visor shadow
        } else {
          setPx(x, y, LENS_BG);
        }
      }
    }
    drawIcon(walkIcon, 30, 41, greenOn ? GRN_ON : GRN_OFF, greenOn ? GRN_HI : GRN_OFF);
    if (greenOn) {
      for (let x = 26; x <= 41; x += 2) setPx(x, 54, GRN_OFF);
    }

    // Small side hood tabs for unmistakable signal silhouette
    for (const y of [13, 14, 15, 38, 39, 40]) {
      setPx(X0 - 1, y, OUT); setPx(X1 + 1, y, OUT);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pedestrian_signal_16bit;
},
function(){
const festival_stall_16bit = (() => {
  // 縁日の露店 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [30, 18, 20];
  const WD_D = [92, 54, 30];
  const WD_M = [142, 88, 48];
  const WD_L = [188, 128, 72];
  const DARK_IN = [48, 26, 30];
  const RED_D = [164, 34, 36];
  const RED_M = [226, 56, 52];
  const RED_H = [255, 134, 118];
  const WHT = [252, 248, 238];
  const WHT_S = [214, 206, 194];
  const LANT_O = [252, 168, 56];
  const LANT_Y = [255, 232, 124];
  const LANT_W = [255, 252, 214];
  const CYAN = [86, 206, 232];
  const YEL = [252, 214, 68];
  const GRN = [86, 198, 92];
  const PNK = [248, 128, 178];

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    d.fill(0);

    // 1. Slanted tiled wooden canopy roof (x=8..59, y=10..20)
    for (let y = 10; y <= 20; y++) {
      const x0 = Math.round(13 - (y - 10) * 0.5);
      const x1 = Math.round(54 + (y - 10) * 0.5);
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || y === 10 || y === 20;
        if (edge) { setPx(x, y, OUT); continue; }
        const stripe = ((x - 10) % 6 < 3);
        const lit = y < 14;
        setPx(x, y, stripe ? (lit ? RED_H : RED_M) : (lit ? WHT : WHT_S));
      }
    }

    // 2. Wooden stall support posts & shaded interior backdrop
    for (let y = 21; y <= 57; y++) {
      for (let x = 13; x <= 54; x++) {
        if (y >= 41) continue; // lower counter drawn next
        const isPost = (x <= 15 || x >= 52);
        if (isPost) {
          setPx(x, y, (x === 13 || x === 54) ? OUT : (x === 14 ? WD_L : WD_D));
        } else {
          setPx(x, y, DARK_IN);
        }
      }
    }

    // 3. Wooden counter table with colorful festival toys/candies/masks on display (NO text/people!)
    for (let y = 41; y <= 57; y++) {
      for (let x = 10; x <= 57; x++) {
        const edge = x === 10 || x === 57 || y === 41 || y === 57;
        if (edge) { setPx(x, y, OUT); continue; }
        if (y <= 44) {
          setPx(x, y, y === 42 ? WD_L : WD_M); // tabletop
        } else {
          const plank = (x % 6 === 0) || y === 45;
          setPx(x, y, plank ? WD_D : (y > 54 ? WD_D : WD_M));
        }
      }
    }
    // Colorful small goods arrayed neatly on tabletop (y=36..41)
    const goods = [
      [18, CYAN], [24, YEL], [30, RED_M], [36, GRN], [42, PNK], [48, CYAN]
    ];
    for (let i = 0; i < goods.length; i++) {
      const [gx, col] = goods[i];
      for (let dy = -3; dy <= 0; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) === 2 && dy === -3) continue;
          const isEdge = Math.abs(dx) === 2 || dy === -3;
          setPx(gx + dx, 40 + dy, isEdge ? OUT : (dx < 0 && dy < 0 ? WHT : col));
        }
      }
    }

    // 4. Red & white noren/curtain valence waving softly in breeze along top eaves (x=11..56, y=20..26)
    for (let x = 11; x <= 56; x++) {
      const wave = Math.round(Math.sin(x * 0.25 + ph) * 1.1);
      const isRed = Math.floor((x - 11) / 6) % 2 === 0;
      const botY = 26 + wave;
      for (let y = 20; y <= botY; y++) {
        if (y === botY || x === 11 || x === 56) setPx(x, y, OUT);
        else if (y === 20) setPx(x, y, OUT);
        else {
          const fold = wave > 0 && y > 23;
          setPx(x, y, isRed ? (fold ? RED_D : RED_M) : (fold ? WHT_S : WHT));
        }
      }
    }

    // 5. Three softly glowing paper lanterns (chochin) pulsing warmly!
    const lanterns = [
      [21, 0], [34, 16], [47, 32]
    ];
    for (const [lx, off] of lanterns) {
      const glow = 0.5 + 0.5 * Math.sin(ph + off * 0.13);
      const cCore = glow > 0.55 ? LANT_W : LANT_Y;
      const cMid = glow > 0.35 ? LANT_O : RED_M;
      // Top & bottom black caps
      for (let dx = -1; dx <= 1; dx++) { setPx(lx + dx, 27, OUT); setPx(lx + dx, 34, OUT); }
      for (let dy = 28; dy <= 33; dy++) {
        const hw = dy === 28 || dy === 33 ? 2 : 3;
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(dx) === hw) setPx(lx + dx, dy, OUT);
          else if (dy === 30 && Math.abs(dx) <= 2) setPx(lx + dx, dy, RED_D); // paper rib line
          else setPx(lx + dx, dy, Math.abs(dx) <= 1 ? cCore : cMid);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return festival_stall_16bit;
},
function(){
const ev_charger_16bit = (() => {
  // EV充電スタンド 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [28, 34, 48];
  const WH_D = [164, 176, 198];
  const WH_M = [224, 232, 244];
  const WH_HI = [255, 255, 255];
  const BLK = [22, 26, 36];
  const BLK_H = [52, 60, 76];
  const CAB_D = [34, 38, 48];
  const CAB_M = [62, 68, 84];
  const GRN_D = [26, 108, 62];
  const GRN_M = [52, 212, 114];
  const GRN_H = [166, 255, 186];
  const CYAN = [78, 218, 248];

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Charging bar fills bottom -> top (0..5 bars) cleanly, holds full, then loops!
    const kt = (t + 20) % N; // frame 0 shows 3/5 bars brightly lit!
    let litBars = 0;
    if (kt < 36) litBars = Math.min(5, Math.floor(kt / 6) + 1);
    else if (kt < 44) litBars = 5;
    else litBars = 0;

    d.fill(0);

    // 1. Thick curved black charging cable & nozzle holster hanging neatly on right side
    for (let a = 0; a <= 180; a++) {
      const rad = (a * Math.PI) / 180;
      const cx = Math.round(44 + Math.sin(rad) * 6.5);
      const cy = Math.round(35 + Math.cos(rad) * 14);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 1) {
            const isCore = dx === 0 && dy === 0;
            setPx(cx + dx, cy + dy, isCore ? CAB_M : OUT);
          }
        }
      }
    }
    // Plug nozzle resting inside holster on upper right
    for (let y = 17; y <= 25; y++) {
      for (let x = 44; x <= 51; x++) {
        const edge = x === 44 || x === 51 || y === 17 || y === 25;
        setPx(x, y, edge ? OUT : (x <= 46 ? BLK_H : CAB_D));
      }
    }

    // 2. White sleek upright kiosk body (x=19..43, y=9..59 -> h=51px = 75%)
    for (let y = 9; y <= 59; y++) {
      const isBase = y >= 55;
      const x0 = isBase ? 16 : 19;
      const x1 = isBase ? 46 : 43;
      for (let x = x0; x <= x1; x++) {
        const roundTop = y === 9 && (x === x0 || x === x1);
        if (roundTop) continue;
        const edge = x === x0 || x === x1 || y === 9 || y === 59 || (isBase && y === 55);
        if (edge) { setPx(x, y, OUT); continue; }
        let c;
        if (isBase) c = (x < 24 || y === 56) ? BLK_H : CAB_D;
        else if (x <= x0 + 2 || y === 10) c = WH_HI;
        else if (x >= x1 - 3) c = WH_D;
        else c = WH_M;
        // Thin accent LED strip on left edge glowing cyan when charging!
        if (x === x0 + 3 && y >= 13 && y <= 51) c = litBars === 5 ? GRN_H : CYAN;
        setPx(x, y, c);
      }
    }

    // 3. Small dark recessed status screen (x=24..38, y=15..36)
    for (let y = 15; y <= 36; y++) {
      for (let x = 24; x <= 38; x++) {
        const edge = x === 24 || x === 38 || y === 15 || y === 36;
        setPx(x, y, edge ? OUT : BLK);
      }
    }
    // 5 stacked green charging bars lighting up bottom -> top inside the black screen (NO text!)
    for (let i = 0; i < 5; i++) {
      const by = 32 - i * 3;
      const isOn = i < litBars;
      const col = isOn ? (litBars === 5 && (t & 2) ? GRN_H : GRN_M) : GRN_D;
      for (let x = 26; x <= 36; x++) {
        setPx(x, by, isOn && x < 30 ? GRN_H : col);
        setPx(x, by + 1, col);
      }
    }

    // Small decorative horizontal intake grille lines on lower white panel
    for (const gy of [42, 45, 48]) {
      for (let x = 25; x <= 37; x++) setPx(x, gy, WH_D);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ev_charger_16bit;
},
function(){
const ticket_machine_16bit = (() => {
  // 券売機 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [14, 18, 32];
  const NV_D = [26, 38, 68];
  const NV_M = [42, 60, 102];
  const NV_H = [76, 104, 158];
  const SCR_BG = [34, 118, 168];
  const SCR_L = [86, 188, 232];
  const SCR_HI = [194, 244, 255];
  const BTN_OFF = [24, 74, 116];
  const BTN_ON = [255, 224, 106];
  const SIL_D = [88, 96, 114];
  const SIL_H = [184, 194, 212];
  const SLOT = [12, 14, 22];
  const TKT_W = [252, 248, 236];
  const TKT_T = [212, 128, 72];

  // Front-facing navy ticket machine: x=15..52 (38px), y=9..58 (50px -> 73.5%)
  const X0 = 15, X1 = 52, Y0 = 9, Y1 = 58;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activeBtn = Math.floor(t / 6) % 6;
    d.fill(0);

    // 1. Navy metal cabinet body
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const corner = (x === X0 || x === X1) && (y === Y0 || y === Y1);
        if (corner) continue;
        const edge = x === X0 || x === X1 || y === Y0 || y === Y1;
        if (edge) { setPx(x, y, OUT); continue; }
        let c = (x <= X0 + 2 || y === Y0 + 1) ? NV_H : (x >= X1 - 2 || y >= Y1 - 2) ? NV_D : NV_M;
        if (y === 41 || y === 42) c = y === 41 ? NV_D : NV_H;
        setPx(x, y, c);
      }
    }

    // 2. Top illuminated status header bar (no text!)
    for (let y = 12; y <= 15; y++) {
      for (let x = 19; x <= 48; x++) {
        setPx(x, y, y === 12 ? OUT : y === 13 ? SCR_HI : SCR_L);
      }
    }

    // 3. Bright cyan touchscreen with 2x3 grid of blank square buttons lighting sequentially
    for (let y = 18; y <= 37; y++) {
      for (let x = 19; x <= 38; x++) {
        const edge = x === 19 || x === 38 || y === 18 || y === 37;
        setPx(x, y, edge ? OUT : (y === 19 ? SCR_HI : SCR_BG));
      }
    }
    for (let i = 0; i < 6; i++) {
      const col = i % 2, row = (i / 2) | 0;
      const bx = 21 + col * 8, by = 21 + row * 5;
      const isLit = i === activeBtn;
      for (let dy = 0; dy < 4; dy++) {
        for (let dx = 0; dx < 7; dx++) {
          const isEdge = dx === 0 || dx === 6 || dy === 0 || dy === 3;
          setPx(bx + dx, by + dy, isEdge ? (isLit ? SCR_HI : OUT) : (isLit ? BTN_ON : BTN_OFF));
        }
      }
    }

    // 4. Right side coin slot & card reader panel
    for (let y = 18; y <= 37; y++) {
      for (let x = 41; x <= 49; x++) {
        const edge = x === 41 || x === 49 || y === 18 || y === 37;
        setPx(x, y, edge ? OUT : (x === 42 ? SIL_H : SIL_D));
      }
    }
    // Vertical coin slot
    for (let y = 21; y <= 26; y++) setPx(45, y, SLOT);
    // Horizontal bill/card reader lip
    for (let x = 43; x <= 47; x++) setPx(x, 31, SLOT);
    setPx(45, 34, activeBtn % 2 === 0 ? BTN_ON : SCR_L);

    // 5. Bottom ticket dispenser slot with small white ticket sliding out & back in!
    for (let y = 46; y <= 54; y++) {
      for (let x = 23; x <= 44; x++) {
        const edge = x === 23 || x === 44 || y === 46 || y === 54;
        setPx(x, y, edge ? OUT : (y <= 48 ? SLOT : NV_D));
      }
    }
    // Sliding small white ticket (offset so frame 0 shows ticket nicely peeking out!)
    const kt = (t + 16) % N;
    let outLen = 0;
    if (kt < 14) outLen = Math.round((kt / 14) * 5);
    else if (kt < 30) outLen = 5;
    else if (kt < 42) outLen = Math.round((1 - (kt - 30) / 12) * 5);

    if (outLen > 0) {
      for (let dy = 0; dy < outLen; dy++) {
        for (let x = 29; x <= 38; x++) {
          const edge = x === 29 || x === 38 || dy === outLen - 1;
          setPx(x, 48 + dy, edge ? OUT : (dy === 1 ? TKT_T : TKT_W));
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ticket_machine_16bit;
},
function(){
const neon_signboard_16bit = (() => {
  // ネオン看板 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [14, 12, 22];
  const MET_D = [32, 34, 48];
  const MET_M = [58, 62, 82];
  const MET_H = [96, 102, 128];
  const BG = [16, 14, 28];

  const PNK_D = [122, 26, 78];
  const PNK_M = [238, 66, 152];
  const PNK_H = [255, 168, 218];
  const PNK_W = [255, 240, 250];

  const CY_D = [24, 96, 128];
  const CY_M = [48, 206, 242];
  const CY_H = [146, 244, 255];
  const CY_W = [242, 255, 255];

  const X0 = 8, X1 = 59, Y0 = 16, Y1 = 51;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Distance to a 5-point star outline
  function starDist(px, py, cx, cy, rOut, rIn) {
    let minD = 999;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = (i & 1) === 0 ? rOut : rIn;
      pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]);
    }
    for (let i = 0; i < 10; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % 10];
      const vx = x1 - x0, vy = y1 - y0;
      const l2 = vx * vx + vy * vy;
      const u = Math.max(0, Math.min(1, ((px - x0) * vx + (py - y0) * vy) / l2));
      minD = Math.min(minD, Math.hypot(px - (x0 + u * vx), py - (y0 + u * vy)));
    }
    return minD;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Star flickers briefly around t=14..18 and sparkles bright
    const starFlick = (t === 15 || t === 17) ? 0.35 : (t === 16 || t === 18) ? 1.25 : 1.0;
    // Arrow chevrons flow cleanly left -> right!
    const arrowWave = Math.floor(t / 4) % 4;

    d.fill(0);

    // 1. Short top mounting brackets (projecting signboard silhouette, no wall!)
    for (const bx of [16, 48]) {
      for (let y = 10; y <= 16; y++) {
        for (let dx = 0; dx < 4; dx++) {
          setPx(bx + dx, y, (dx === 0 || dx === 3 || y === 10) ? OUT : (dx === 1 ? MET_H : MET_M));
        }
      }
    }

    // 2. Dark metal housing frame (x=8..59, y=16..51 -> 52px = 76.5%)
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const corner = (x === X0 || x === X1) && (y === Y0 || y === Y1);
        if (corner) continue;
        const edge = x === X0 || x === X1 || y === Y0 || y === Y1;
        if (edge) { setPx(x, y, OUT); continue; }
        const frame = x <= X0 + 2 || x >= X1 - 2 || y <= Y0 + 2 || y >= Y1 - 2;
        if (frame) {
          setPx(x, y, (y === Y0 + 1 || x === X0 + 1) ? MET_H : (y === Y1 - 1 || x === X1 - 1) ? MET_D : MET_M);
        } else {
          setPx(x, y, BG);
        }
      }
    }

    // 3. Pink neon star outline on left side (cx=22, cy=33.5)
    for (let y = Y0 + 3; y <= Y1 - 3; y++) {
      for (let x = X0 + 3; x <= 34; x++) {
        const sd = starDist(x, y, 22, 33.5, 10.5, 4.4);
        if (sd < 0.95) {
          const c = starFlick < 0.5 ? PNK_D : starFlick > 1.1 ? PNK_W : PNK_H;
          setPx(x, y, c);
        } else if (sd < 2.1 && starFlick > 0.5) {
          setPx(x, y, starFlick > 1.1 ? PNK_M : ((x + y) & 1 ? PNK_D : BG));
        }
      }
    }

    // 4. Three flowing cyan right-pointing neon chevron arrows (left -> right sequential chase!)
    const chevrons = [37, 43, 49];
    for (let i = 0; i < 3; i++) {
      const baseX = chevrons[i];
      const active = (arrowWave === i) || (arrowWave === 3 && i === 2);
      const trail = ((arrowWave - i + 4) % 4 === 1);
      const cCore = active ? CY_W : trail ? CY_H : CY_D;
      const cGlow = active ? CY_M : trail ? CY_D : BG;
      for (let dy = -7; dy <= 7; dy++) {
        const px = baseX + (7 - Math.abs(dy)) * 0.55;
        const ix = Math.round(px);
        const iy = 33 + dy;
        if (ix >= X0 + 3 && ix <= X1 - 3) {
          setPx(ix, iy, cCore);
          setPx(ix + 1, iy, cCore);
          if (cGlow !== BG) {
            if (ix - 1 > 33) setPx(ix - 1, iy, cGlow);
            if (ix + 2 <= X1 - 3) setPx(ix + 2, iy, cGlow);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neon_signboard_16bit;
},
function(){
const bicycle_rack_16bit = (() => {
  // 駐輪ラック 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [26, 30, 42];
  const ST_D = [84, 92, 112];
  const ST_M = [142, 152, 174];
  const ST_L = [202, 212, 232];
  const WHITE = [255, 255, 255];
  const BASE_D = [64, 70, 86];
  const BASE_M = [108, 116, 134];

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Clean sleek 3-arch tubular chrome wave rack (no tangled overlap!)
  const pipePts = [];
  for (let i = 0; i <= 200; i++) {
    const u = i / 200; // 0..1
    const px = 11 + u * 46;
    const baseLine = 46 - u * 4;
    // Smooth sin wave arches peaking 3 times across left -> right
    const archH = Math.pow(Math.abs(Math.sin(u * Math.PI * 3)), 0.72) * 23;
    const py = baseLine - archH;
    pipePts.push([px, py, u]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Ping-pong crisp white luster gliding left -> right -> left along steel hoops!
    const p = t < 24 ? t / 24 : (48 - t) / 24;
    const sheenU = p * 1.15 - 0.08;
    d.fill(0);

    // 1. Small bolted steel base plates anchoring each foot of the 3 arches
    const feet = [11, 26, 42, 57];
    for (let i = 0; i < feet.length; i++) {
      const fx = feet[i];
      const fy = Math.round(46 - (i / 3) * 4);
      for (let dy = -1; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dist = Math.hypot(dx / 3.2, dy / 1.8);
          if (dist > 1.05) continue;
          const edge = dist > 0.72 || dy === 2;
          setPx(fx + dx, fy + dy + 1, edge ? OUT : (dy <= 0 ? ST_L : BASE_M));
        }
      }
      setPx(fx - 1, fy + 1, BASE_D); setPx(fx + 1, fy + 1, BASE_D);
    }

    // 2. Crisp thin tubular steel outline pass (radius 2.2px -> sleek chrome bar!)
    for (const [px, py] of pipePts) {
      const ix = Math.round(px), iy = Math.round(py);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.8) setPx(ix + dx, iy + dy, OUT);
        }
      }
    }
    // 3. Smooth metallic chrome fill + gliding white specular sheen
    for (const [px, py, u] of pipePts) {
      const ix = Math.round(px), iy = Math.round(py);
      const isSheen = Math.abs(u - sheenU) < 0.075;
      const nearSheen = Math.abs(u - sheenU) < 0.13;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.5) {
            let c;
            if (isSheen) c = WHITE;
            else if (dy === -1) c = nearSheen ? WHITE : ST_L;
            else if (dy === 1 || dx === 1) c = ST_D;
            else c = ST_M;
            setPx(ix + dx, iy + dy, c);
          }
        }
      }
    }

    // Tiny clean sparkle when sheen hits middle hoop top!
    if (Math.abs(sheenU - 0.5) < 0.07) {
      const sx = 34, sy = 21;
      for (let i = -2; i <= 2; i++) {
        setPx(sx + i, sy, WHITE);
        setPx(sx, sy + i, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bicycle_rack_16bit;
},
function(){
const coin_locker_16bit = (() => {
  // コインロッカー 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [20, 26, 38];
  const BODY_D = [56, 70, 92];
  const BODY_M = [96, 116, 144];
  const BODY_L = [144, 166, 194];
  const DOOR_D = [74, 92, 118];
  const DOOR_M = [118, 140, 170];
  const DOOR_H = [174, 196, 222];
  const DARK_IN = [18, 22, 32];
  const LOCK_D = [86, 92, 108];
  const LOCK_H = [214, 224, 238];
  const GOLD = [248, 212, 92];
  const WHITE = [255, 255, 255];

  // 3x3 grid cabinet: x=11..56 (46px), y=10..57 (48px -> 70.6%)
  const X0 = 11, X1 = 56, Y0 = 10, Y1 = 57;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Middle-center door opens ajar smoothly, keyhole flashes, then shuts!
    // Offset so frame 0 shows it slightly ajar revealing dark cubby!
    const kt = (t + 16) % N;
    let openAmt = 0;
    if (kt < 10) openAmt = kt / 10;
    else if (kt < 28) openAmt = 1.0;
    else if (kt < 38) openAmt = 1 - (kt - 28) / 10;

    d.fill(0);

    // 1. Outer steel locker cabinet body
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const edge = x === X0 || x === X1 || y === Y0 || y === Y1;
        if (edge) { setPx(x, y, OUT); continue; }
        setPx(x, y, (y === Y0 + 1 || x === X0 + 1) ? BODY_L : (y >= Y1 - 2) ? BODY_D : BODY_M);
      }
    }

    // 2. Nine individual doors (3 columns x 3 rows)
    const dw = 13, dh = 13;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const dx0 = X0 + 2 + c * 14;
        const dy0 = Y0 + 2 + r * 14;
        const isCenter = (r === 1 && c === 1);

        if (isCenter && openAmt > 0.05) {
          // Dark open interior bay behind swinging door
          for (let y = dy0; y < dy0 + dh; y++) {
            for (let x = dx0; x < dx0 + dw; x++) {
              setPx(x, y, (x === dx0 || y === dy0) ? OUT : DARK_IN);
            }
          }
          // Swung-open angled door pivoted on its left hinge!
          const projW = Math.max(3, Math.round(dw * (1 - openAmt * 0.62)));
          for (let x = dx0; x < dx0 + projW; x++) {
            const lift = Math.round(((x - dx0) / projW) * openAmt * 2.5);
            for (let y = dy0 - lift; y < dy0 + dh + Math.round(((x - dx0) / projW) * openAmt * 1.5); y++) {
              const isEdge = x === dx0 || x === dx0 + projW - 1 || y === dy0 - lift || y === dy0 + dh - 1 + Math.round(((x - dx0) / projW) * openAmt * 1.5);
              setPx(x, y, isEdge ? OUT : (x === dx0 + 1 ? DOOR_H : DOOR_M));
            }
          }
          // Gleaming tiny keyhole on swinging door
          const kx = dx0 + projW - 2, ky = dy0 + 6;
          setPx(kx, ky, kt >= 14 && kt <= 24 ? WHITE : GOLD);
          if (kt >= 17 && kt <= 21) {
            setPx(kx - 1, ky, WHITE); setPx(kx + 1, ky, WHITE);
            setPx(kx, ky - 1, WHITE); setPx(kx, ky + 1, WHITE);
          }
        } else {
          // Closed door with crisp bevel, ventilation slits, handle recess & lock
          for (let dy = 0; dy < dh; dy++) {
            for (let dx = 0; dx < dw; dx++) {
              const x = dx0 + dx, y = dy0 + dy;
              if (dx === 0 || dx === dw - 1 || dy === 0 || dy === dh - 1) setPx(x, y, OUT);
              else if (dx === 1 || dy === 1) setPx(x, y, DOOR_H);
              else if (dx === dw - 2 || dy === dh - 2) setPx(x, y, DOOR_D);
              else setPx(x, y, DOOR_M);
            }
          }
          // Tiny louvers at bottom of door
          for (const ly of [dy0 + 9, dy0 + 11]) {
            for (let x = dx0 + 3; x <= dx0 + 9; x++) setPx(x, ly, BODY_D);
          }
          // Small coin lock plate on right (NO numbers or text!)
          setPx(dx0 + 9, dy0 + 5, LOCK_H);
          setPx(dx0 + 9, dy0 + 6, LOCK_D);
          setPx(dx0 + 10, dy0 + 5, GOLD);
          // Blank small label plate frame at top
          for (let x = dx0 + 3; x <= dx0 + 8; x++) setPx(x, dy0 + 3, BODY_L);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coin_locker_16bit;
},
function(){
const information_kiosk_16bit = (() => {
  // 街角の案内板 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [22, 26, 36];
  const SIL_D = [92, 102, 120];
  const SIL_M = [152, 162, 180];
  const SIL_H = [212, 222, 236];
  const FRAME_D = [46, 54, 68];
  const MAP_BG = [238, 240, 226];
  const PARK = [122, 198, 112];
  const PARK_D = [76, 150, 74];
  const RIVER = [88, 178, 232];
  const ROAD = [252, 248, 212];
  const BLK_BL = [196, 206, 220];
  const BLK_PK = [238, 184, 188];
  const PIN_R = [236, 48, 52];
  const PIN_HI = [255, 196, 186];
  const WHITE = [255, 255, 255];

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const blinkOn = (t % 16) < 9;
    const sheenPos = ((t + 12) % N) / N * 74 - 12;
    d.fill(0);

    // 1. Two sturdy silver steel legs (y=42..57)
    for (const lx of [16, 48]) {
      for (let y = 42; y <= 57; y++) {
        for (let dx = 0; dx < 4; dx++) {
          const edge = dx === 0 || dx === 3 || y === 57;
          setPx(lx + dx, y, edge ? OUT : dx === 1 ? SIL_H : SIL_D);
        }
      }
      // Small base foot pad
      for (let dx = -1; dx <= 4; dx++) setPx(lx + dx, 57, OUT);
      for (let dx = -1; dx <= 4; dx++) setPx(lx + dx, 56, SIL_M);
    }

    // 2. Wide horizontal glass-covered map board housing (x=8..59, y=12..43 -> 52px = 76.5%)
    for (let y = 12; y <= 43; y++) {
      for (let x = 8; x <= 59; x++) {
        const corner = (x === 8 || x === 59) && (y === 12 || y === 43);
        if (corner) continue;
        const outer = x === 8 || x === 59 || y === 12 || y === 43;
        if (outer) { setPx(x, y, OUT); continue; }
        const frame = x <= 10 || x >= 57 || y <= 14 || y >= 41;
        if (frame) {
          setPx(x, y, (y === 13 || x === 9) ? SIL_H : (y === 42 || x === 58) ? SIL_D : SIL_M);
          continue;
        }
        if (x === 11 || x === 56 || y === 15 || y === 40) { setPx(x, y, FRAME_D); continue; }

        // Color-coded simplified city map face (zero text!)
        let c = MAP_BG;
        // River curving down right side
        const rivX = 46 + Math.sin(y * 0.16) * 3;
        if (Math.abs(x - rivX) < 2.6) c = RIVER;
        // Green park quadrant top-left
        else if (x >= 13 && x <= 26 && y >= 17 && y <= 27) {
          c = ((x + y) % 5 === 0) ? PARK_D : PARK;
        }
        // Colored city blocks
        else if (x >= 30 && x <= 41 && y >= 17 && y <= 24) c = BLK_PK;
        else if (x >= 13 && x <= 25 && y >= 31 && y <= 38) c = BLK_BL;
        else if (x >= 30 && x <= 41 && y >= 29 && y <= 38) c = BLK_BL;
        else if (x >= 50 && x <= 54 && y >= 18 && y <= 36) c = PARK;

        // Crisp pale yellow main roads dividing districts
        if (y === 27 || y === 28 || x === 27 || x === 28) c = ROAD;

        // Diagonal white glass reflection sweeping across the map board!
        const dp = (x - 8) + (y - 12) * 0.72 - sheenPos;
        if (Math.abs(dp) < 2.4) c = WHITE;
        else if (Math.abs(dp - 4.2) < 1.1) {
          c = [Math.min(255, c[0] + 28), Math.min(255, c[1] + 28), Math.min(255, c[2] + 32)];
        }
        setPx(x, y, c);
      }
    }

    // 3. Flashing red "you are here" indicator lamp right at the crossroads (x=28, y=28)!
    const px = 28, py = 28;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          if (dx * dx + dy * dy > 3) setPx(px + dx, py + dy, OUT);
          else setPx(px + dx, py + dy, blinkOn ? (dx === -1 && dy === -1 ? WHITE : PIN_R) : [140, 48, 52]);
        }
      }
    }
    if (blinkOn) {
      setPx(px - 3, py, PIN_HI); setPx(px + 3, py, PIN_HI);
      setPx(px, py - 3, PIN_HI); setPx(px, py + 3, PIN_HI);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return information_kiosk_16bit;
},
function(){
const park_clock_16bit = (() => {
  // 公園の柱時計 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [16, 26, 20];
  const GRN_D = [24, 58, 38];
  const GRN_M = [42, 96, 62];
  const GRN_H = [78, 146, 98];
  const GLD_D = [148, 102, 26];
  const GLD_M = [224, 174, 54];
  const GLD_H = [255, 228, 118];
  const FACE = [252, 250, 240];
  const FACE_S = [212, 214, 222];
  const HAND = [24, 26, 36];
  const WHITE = [255, 255, 255];

  const cx = 34, cy = 22;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  function drawLine(x0, y0, x1, y1, col) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      setPx(Math.round(x0 + (x1 - x0) * i / steps), Math.round(y0 + (y1 - y0) * i / steps), col);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Minute hand ticks gently forward a few notches then eases back!
    const step = t < 24 ? Math.floor(t / 6) : Math.floor((48 - t) / 6);
    const minAng = -Math.PI / 2 + 0.35 + step * 0.22;
    const hrAng = -Math.PI / 2 - 1.05;
    const sheenAng = -Math.PI * 0.8 + ((t + 10) % N) / N * 1.4;
    d.fill(0);

    // 1. Deep green ornate cast-iron column & flared pedestal (y=34..59)
    for (let y = 34; y <= 59; y++) {
      let hw = 2;
      if (y <= 36) hw = 4;
      else if (y === 46 || y === 47) hw = 3;
      else if (y >= 54 && y <= 56) hw = 5;
      else if (y >= 57) hw = 7;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const edge = x === cx - hw || x === cx + hw || y === 59;
        if (edge) { setPx(x, y, OUT); continue; }
        let c = x === cx - hw + 1 ? GRN_H : x >= cx + hw - 1 ? GRN_D : GRN_M;
        if (y === 35 || y === 46) c = GLD_M; // subtle gold collar trim
        setPx(x, y, c);
      }
    }
    // Decorative gold top finial spire atop clock frame (y=7..10)
    setPx(cx, 7, OUT); setPx(cx - 1, 8, OUT); setPx(cx, 8, GLD_H); setPx(cx + 1, 8, OUT);
    setPx(cx - 2, 9, OUT); setPx(cx - 1, 9, GLD_H); setPx(cx, 9, GLD_M); setPx(cx + 1, 9, GLD_D); setPx(cx + 2, 9, OUT);

    // 2. Round brass/gold outer rim & crisp white clock face (NO digits!)
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const r = Math.hypot(dx, dy);
        if (r > 13.0) continue;
        if (r > 11.7) setPx(cx + dx, cy + dy, OUT);
        else if (r > 9.3) {
          const ang = Math.atan2(dy, dx);
          const nearGlint = dy < 0 && Math.abs(ang - sheenAng) < 0.45;
          setPx(cx + dx, cy + dy, nearGlint ? WHITE : (dx < -2 || dy < -4 ? GLD_H : dx > 3 || dy > 4 ? GLD_D : GLD_M));
        } else if (r > 8.6) setPx(cx + dx, cy + dy, OUT);
        else {
          const shade = dx > 2 && dy > 2 || r > 7.6;
          setPx(cx + dx, cy + dy, shade && (dy > 0 || dx > 0) ? FACE_S : FACE);
        }
      }
    }

    // 12 crisp non-numeric tick marks around dial
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const rx = Math.round(cx + Math.cos(ang) * 7.1);
      const ry = Math.round(cy + Math.sin(ang) * 7.1);
      setPx(rx, ry, i % 3 === 0 ? HAND : GRN_D);
    }

    // 3. Hour hand & ticking black minute hand
    drawLine(cx, cy, Math.round(cx + Math.cos(hrAng) * 4.5), Math.round(cy + Math.sin(hrAng) * 4.5), HAND);
    drawLine(cx, cy, Math.round(cx + Math.cos(minAng) * 6.8), Math.round(cy + Math.sin(minAng) * 6.8), HAND);
    setPx(cx, cy, GLD_D);

    // Extra tiny sparkle on top gold rim
    if (t >= 18 && t <= 26) {
      setPx(cx - 5, cy - 10, WHITE);
      if (t >= 20 && t <= 24) {
        setPx(cx - 6, cy - 10, GLD_H); setPx(cx - 4, cy - 10, GLD_H);
        setPx(cx - 5, cy - 11, WHITE); setPx(cx - 5, cy - 9, GLD_H);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_clock_16bit;
},
function(){
const drain_grate_16bit = (() => {
  // 側溝のグレーチング 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [20, 22, 30];
  const PIT_D = [14, 18, 28];
  const PIT_M = [24, 34, 48];
  const CON_D = [84, 86, 94];
  const CON_M = [124, 126, 134];
  const CON_H = [164, 166, 174];
  const MET_D = [72, 78, 92];
  const MET_M = [126, 134, 150];
  const MET_H = [188, 198, 214];
  const WAT_D = [46, 136, 188];
  const WAT_L = [136, 222, 248];
  const WHITE = [244, 252, 255];

  // Elongated oblique roadside gutter grate (x=7..60 = 54px -> 79.4%, y=20..48)
  const X0 = 7, X1 = 60, TY0 = 20, TY1 = 42, SY1 = 48;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const flowOff = Math.round((t / N) * 16);
    const sheenX = 9 + ((t + 12) % N) / N * 56;
    d.fill(0);

    // 1. Concrete curb housing + deep dark drainage trough beneath metal grate
    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const corner = (x === X0 || x === X1) && (y === TY0 || y === SY1);
        if (corner) continue;
        const outer = x === X0 || x === X1 || y === TY0 || y === SY1;
        if (outer) { setPx(x, y, OUT); continue; }

        if (y > TY1) {
          // Thin concrete slab front edge thickness
          const dy = y - TY1;
          setPx(x, y, dy === 1 || dy >= 5 ? CON_D : CON_M);
          continue;
        }

        const inFrame = x <= X0 + 2 || x >= X1 - 2 || y <= TY0 + 2 || y >= TY1 - 2;
        if (inFrame) {
          let c = (y === TY0 + 1 || x === X0 + 1) ? CON_H : (y === TY1 - 1) ? CON_D : CON_M;
          setPx(x, y, c);
          continue;
        }

        // Inside trough: metal grating bars over deep rushing rainwater!
        const innerX = x - (X0 + 3);
        const innerY = y - (TY0 + 3);
        const isVBar = (innerX % 4 === 0);
        const isHBar = (innerY === 0 || innerY === 15 || innerY === 7);

        if (isVBar || isHBar) {
          // Steel grate bar with wet sheen moving smoothly rightward
          const wet = Math.abs(x - sheenX) < 5.5;
          const col = wet ? (Math.abs(x - sheenX) < 2.2 ? WHITE : MET_H) : (innerX % 4 === 0 ? (isHBar ? MET_H : MET_M) : MET_H);
          setPx(x, y, isHBar && innerY === 7 ? MET_D : col);
        } else {
          // Deep dark pit interior with thin clear streams of rainwater pouring through gaps!
          const stream = ((innerX + 1) % 4 === 2) || ((innerX % 8) === 1);
          if (stream) {
            const streak = (y + flowOff) % 6;
            const c = streak === 0 ? WHITE : streak < 3 ? WAT_L : streak === 4 ? WAT_D : PIT_M;
            setPx(x, y, c);
          } else {
            setPx(x, y, innerY < 4 ? PIT_D : PIT_M);
          }
        }
      }
    }

    // Subtle rain splash sparkles hitting upper grate edge
    const spX = 18 + (t * 7) % 34;
    if (t % 4 < 2) setPx(spX, TY0 + 3 + (t % 5), WHITE);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drain_grate_16bit;
}
]);
