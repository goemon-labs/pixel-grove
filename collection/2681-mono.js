window.pixelBatch("2681-mono",[
function(){
const pedestrian_signal_mono = (() => {
  // 歩行者用信号機 12fps・60コマ
  const S = 156;
  const N = 60;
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

  // Tall vertical dark steel signal box: x=46..109 (64px), y=18..136 (119px -> 76.3% occ)
  const X0 = 46, X1 = 109, Y0 = 18, Y1 = 136;

  const base = new Uint32Array(S * S);
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      const corner = (x <= X0 + 1 || x >= X1 - 1) && (y <= Y0 + 1 || y >= Y1 - 1);
      if (corner) continue;
      const edge = x <= X0 + 1 || x >= X1 - 1 || y <= Y0 + 1 || y >= Y1 - 1;
      if (edge) { base[y * S + x] = BLACK; continue; }
      const bv = bayer[y & 3][x & 3];
      let dens = (x <= X0 + 5 || y <= Y0 + 4) ? 5 : (x >= X1 - 5 || y >= Y1 - 4) ? 14 : 11;
      if (y >= 75 && y <= 76) dens = 16;
      else if (y >= 77 && y <= 78) dens = 4;
      base[y * S + x] = bv < dens ? BLACK : WHITE;
    }
  }
  // Side hood tabs
  for (const [ya, yb] of [[29, 36], [87, 94]]) {
    for (let y = ya; y <= yb; y++) {
      for (const x of [X0 - 3, X0 - 2, X0 - 1, X1 + 1, X1 + 2, X1 + 3]) {
        base[y * S + x] = BLACK;
      }
    }
  }

  // Two recessed black lens panels
  for (const [py0, py1] of [[27, 70], [85, 128]]) {
    for (let y = py0; y <= py1; y++) {
      for (let x = 55; x <= 100; x++) {
        const edge = x === 55 || x === 100 || y === py0 || y === py1;
        base[y * S + x] = edge ? BLACK : (y <= py0 + 5 ? BLACK : BLACK);
      }
    }
  }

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

  function drawIcon(pattern, ox, oy, on) {
    for (let j = 0; j < pattern.length; j++) {
      for (let i = 0; i < pattern[j].length; i++) {
        if (pattern[j][i] !== 'O') continue;
        for (let dy = 0; dy < 3; dy++) {
          for (let dx = 0; dx < 3; dx++) {
            const x = ox + i * 3 + dx, y = oy + j * 3 + dy;
            if (on) {
              data[y * S + x] = WHITE;
            } else {
              data[y * S + x] = ((x + y) & 1) === 0 && (dx === 1 && dy === 1) ? WHITE : BLACK;
            }
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let greenOn = false, redOn = false;
    if (t < 18) greenOn = true;
    else if (t < 36) greenOn = (Math.floor((t - 18) / 3) % 2) === 0;
    else redOn = true;

    data.set(base);
    drawIcon(standIcon, 66, 33, redOn);
    drawIcon(walkIcon, 66, 91, greenOn);

    // Subtle bezel glow stipple on active lens bottom
    if (redOn) {
      for (let x = 59; x <= 96; x += 4) { data[68 * S + x] = WHITE; data[68 * S + x + 1] = WHITE; }
    }
    if (greenOn) {
      for (let x = 59; x <= 96; x += 4) { data[126 * S + x] = WHITE; data[126 * S + x + 1] = WHITE; }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pedestrian_signal_mono;
},
function(){
const festival_stall_mono = (() => {
  // 縁日の露店 12fps・48コマ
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

  // Stall spans x=18..137, y=23..132 (w=120 -> 76.9% occ)
  const base = new Uint32Array(S * S);

  function putB(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) base[y * S + x] = col;
  }

  // 1. Slanted striped awning roof (y=23..46)
  for (let y = 23; y <= 46; y++) {
    const x0 = Math.round(30 - (y - 23) * 0.52);
    const x1 = Math.round(125 + (y - 23) * 0.52);
    for (let x = x0; x <= x1; x++) {
      const edge = x <= x0 + 1 || x >= x1 - 1 || y <= 24 || y >= 45;
      if (edge) { putB(x, y, BLACK); continue; }
      const stripe = ((x - 22) % 14 < 7);
      const bv = bayer[y & 3][x & 3];
      const dens = stripe ? (y < 32 ? 10.5 : 13.5) : 0;
      putB(x, y, bv < dens ? BLACK : WHITE);
    }
  }

  // 2. Support posts & deep dark shaded interior backdrop
  for (let y = 47; y <= 94; y++) {
    for (let x = 30; x <= 125; x++) {
      const isPost = x <= 36 || x >= 119;
      if (isPost) {
        const edge = x <= 31 || x >= 124 || x === 36 || x === 119;
        putB(x, y, edge ? BLACK : (x <= 33 || x <= 121 && x >= 120 ? WHITE : (bayer[y & 3][x & 3] < 10 ? BLACK : WHITE)));
      } else {
        putB(x, y, BLACK);
      }
    }
  }

  // 3. Wooden counter table (y=94..132)
  for (let y = 94; y <= 132; y++) {
    for (let x = 23; x <= 132; x++) {
      const edge = x <= 24 || x >= 131 || y <= 95 || y >= 131;
      if (edge) { putB(x, y, BLACK); continue; }
      const bv = bayer[y & 3][x & 3];
      if (y <= 102) {
        putB(x, y, bv < (y <= 97 ? 2 : 5.5) ? BLACK : WHITE);
      } else {
        const plank = (x % 14 < 2) || (y >= 103 && y <= 104);
        putB(x, y, plank ? BLACK : (bv < (y > 123 ? 11 : 7.5) ? BLACK : WHITE));
      }
    }
  }

  // 6 festival toys/masks/sweets neatly arranged on tabletop (bright crisp silhouettes!)
  const goods = [
    [41, 1], [55, 4], [69, 7], [83, 2], [97, 5], [111, 0]
  ];
  for (const [gx, dens] of goods) {
    for (let dy = -9; dy <= 0; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) >= 4 && dy <= -8) continue;
        const edge = Math.abs(dx) === 5 || dy === -9;
        const py = 94 + dy, px = gx + dx;
        if (edge) putB(px, py, BLACK);
        else putB(px, py, (dx < -1 && dy < -3) ? WHITE : (bayer[py & 3][px & 3] < dens ? BLACK : WHITE));
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(base);

    // 4. Striped waving noren valence curtains along top eaves (x=25..130, y=46..61)
    for (let x = 25; x <= 130; x++) {
      const wave = Math.round(Math.sin(x * 0.11 + ph) * 2.5);
      const isDark = Math.floor((x - 25) / 13) % 2 === 0;
      const botY = 60 + wave;
      for (let y = 46; y <= botY; y++) {
        if (y >= botY - 1 || y <= 47 || x <= 26 || x >= 129) plot(x, y, BLACK);
        else {
          const fold = wave > 0 && y > 53 ? 3 : 0;
          const dens = (isDark ? 11 : 0.5) + fold;
          plot(x, y, bayer[y & 3][x & 3] < dens ? BLACK : WHITE);
        }
      }
    }

    // 5. Three softly pulsing Japanese paper lanterns (chochin)
    const lanterns = [[48, 0], [78, 16], [108, 32]];
    for (const [lx, off] of lanterns) {
      const glow = 0.5 + 0.5 * Math.sin(ph + off * 0.13);
      // Black caps top & bottom
      for (let dx = -4; dx <= 4; dx++) {
        plot(lx + dx, 63, BLACK); plot(lx + dx, 64, BLACK);
        plot(lx + dx, 79, BLACK); plot(lx + dx, 80, BLACK);
      }
      for (let dy = 65; dy <= 78; dy++) {
        const hw = (dy === 65 || dy === 78) ? 5 : (dy === 66 || dy === 77) ? 7 : 8;
        const rib = (dy === 69 || dy === 74);
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(dx) >= hw - 1) plot(lx + dx, dy, BLACK);
          else if (rib) plot(lx + dx, dy, BLACK);
          else {
            const dist = Math.abs(dx) / hw;
            const dens = glow > 0.55 ? 0 : (dist > 0.72 ? 4 : 0.8);
            plot(lx + dx, dy, bayer[dy & 3][(lx + dx) & 3] < dens ? BLACK : WHITE);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return festival_stall_mono;
},
function(){
const ev_charger_mono = (() => {
  // EV充電スタンド 12fps・48コマ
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

  // Charger spans y=20..136 (117px -> 75.0% occ)
  const base = new Uint32Array(S * S);
  function putB(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) base[y * S + x] = col;
  }

  // 1. Thick curved black charging cable & plug holster on right side
  for (let a = 0; a <= 180; a += 0.5) {
    const rad = (a * Math.PI) / 180;
    const cx = Math.round(101 + Math.sin(rad) * 15.0);
    const cy = Math.round(80 + Math.cos(rad) * 32.0);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.3) putB(cx + dx, cy + dy, (dx === -1 && dy <= 0) ? WHITE : BLACK);
      }
    }
  }
  // Holster plug nozzle upper right
  for (let y = 39; y <= 58; y++) {
    for (let x = 101; x <= 117; x++) {
      const edge = x <= 102 || x >= 116 || y <= 40 || y >= 57;
      putB(x, y, edge ? BLACK : (x <= 106 ? WHITE : (bayer[y & 3][x & 3] < 12 ? BLACK : WHITE)));
    }
  }

  // 2. White sleek upright kiosk body (x=43..99, y=20..136)
  for (let y = 20; y <= 136; y++) {
    const isBase = y >= 126;
    const x0 = isBase ? 36 : 43;
    const x1 = isBase ? 106 : 99;
    for (let x = x0; x <= x1; x++) {
      const roundTop = y <= 21 && (x <= x0 + 2 || x >= x1 - 2);
      if (roundTop) continue;
      const edge = x <= x0 + 1 || x >= x1 - 1 || y <= 21 || y >= 135 || (isBase && y === 126);
      if (edge) { putB(x, y, BLACK); continue; }
      const bv = bayer[y & 3][x & 3];
      if (isBase) {
        putB(x, y, bv < (x < 55 || y <= 129 ? 8 : 13.5) ? BLACK : WHITE);
      } else {
        let dens = (x <= x0 + 6 || y <= 23) ? 0 : x >= x1 - 7 ? 5 : 1.0;
        putB(x, y, bv < dens ? BLACK : WHITE);
      }
    }
  }

  // Recessed black status screen (x=54..88, y=34..83)
  for (let y = 34; y <= 83; y++) {
    for (let x = 54; x <= 88; x++) {
      putB(x, y, BLACK);
    }
  }

  // Decorative intake louver slots on lower white front panel
  for (const gy of [96, 103, 110]) {
    for (let x = 57; x <= 85; x++) {
      putB(x, gy, BLACK); putB(x, gy + 1, BLACK);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const kt = (t + 20) % N;
    let litBars = 0;
    if (kt < 36) litBars = Math.min(5, Math.floor(kt / 6) + 1);
    else if (kt < 44) litBars = 5;
    else litBars = 0;

    data.set(base);

    // Side status LED strip pulsing while charging
    for (let y = 30; y <= 118; y++) {
      const col = litBars === 5 || ((y + t) % 8 < 4) ? WHITE : BLACK;
      data[y * S + 49] = col; data[y * S + 50] = col;
      data[y * S + 48] = BLACK; data[y * S + 51] = BLACK;
    }

    // 5 stacked horizontal charging bars inside dark screen (bottom -> top)
    for (let i = 0; i < 5; i++) {
      const by = 72 - i * 8;
      const isOn = i < litBars;
      for (let dy = 0; dy < 5; dy++) {
        for (let x = 59; x <= 83; x++) {
          if (isOn) {
            const flash = litBars === 5 && (t & 2);
            data[(by + dy) * S + x] = (flash || dy <= 3 || x < 70) ? WHITE : (bayer[(by + dy) & 3][x & 3] < 2 ? BLACK : WHITE);
          } else {
            const rim = dy === 0 || dy === 4 || x === 59 || x === 83;
            data[(by + dy) * S + x] = rim ? (bayer[(by + dy) & 3][x & 3] < 9 ? BLACK : WHITE) : BLACK;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ev_charger_mono;
},
function(){
const ticket_machine_mono = (() => {
  // 券売機 12fps・48コマ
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

  // Front-facing navy cabinet: x=34..121 (88px), y=20..134 (115px -> 73.7% occ)
  const X0 = 34, X1 = 121, Y0 = 20, Y1 = 134;
  const base = new Uint32Array(S * S);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      const corner = (x <= X0 + 1 || x >= X1 - 1) && (y <= Y0 + 1 || y >= Y1 - 1);
      if (corner) continue;
      const edge = x <= X0 + 1 || x >= X1 - 1 || y <= Y0 + 1 || y >= Y1 - 1;
      if (edge) { base[y * S + x] = BLACK; continue; }
      const bv = bayer[y & 3][x & 3];
      let dens = (x <= X0 + 6 || y <= Y0 + 4) ? 5.5 : (x >= X1 - 6 || y >= Y1 - 5) ? 14 : 11;
      if (y >= 94 && y <= 95) dens = 16;
      else if (y >= 96 && y <= 97) dens = 4;
      base[y * S + x] = bv < dens ? BLACK : WHITE;
    }
  }

  // Top illuminated status header bar (no text!)
  for (let y = 27; y <= 36; y++) {
    for (let x = 43; x <= 112; x++) {
      const edge = x === 43 || x === 112 || y === 27 || y === 36;
      base[y * S + x] = edge ? BLACK : (y <= 30 ? WHITE : (bayer[y & 3][x & 3] < 2 ? BLACK : WHITE));
    }
  }

  // Touchscreen bezel (x=43..88, y=42..86)
  for (let y = 42; y <= 86; y++) {
    for (let x = 43; x <= 88; x++) {
      const edge = x <= 44 || x >= 87 || y <= 43 || y >= 85;
      base[y * S + x] = edge ? BLACK : (y <= 45 ? WHITE : (bayer[y & 3][x & 3] < 5 ? BLACK : WHITE));
    }
  }

  // Right coin-slot & card-reader stainless plate (x=94..113, y=42..86)
  for (let y = 42; y <= 86; y++) {
    for (let x = 94; x <= 113; x++) {
      const edge = x <= 95 || x >= 112 || y <= 43 || y >= 85;
      base[y * S + x] = edge ? BLACK : (x <= 97 ? WHITE : (bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE));
    }
  }
  for (let y = 48; y <= 61; y++) { base[y * S + 103] = BLACK; base[y * S + 104] = BLACK; }
  for (let x = 99; x <= 108; x++) { base[71 * S + x] = BLACK; base[72 * S + x] = BLACK; }

  // Bottom dispenser bay (x=52..103, y=105..124)
  for (let y = 105; y <= 124; y++) {
    for (let x = 52; x <= 103; x++) {
      const edge = x <= 53 || x >= 102 || y <= 106 || y >= 123;
      base[y * S + x] = edge ? BLACK : (y <= 111 ? BLACK : (bayer[y & 3][x & 3] < 13.5 ? BLACK : WHITE));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activeBtn = Math.floor(t / 6) % 6;
    data.set(base);

    // 2x3 grid of blank touchscreen buttons lighting sequentially
    for (let i = 0; i < 6; i++) {
      const col = i % 2, row = (i / 2) | 0;
      const bx = 48 + col * 19, by = 48 + row * 12;
      const isLit = i === activeBtn;
      for (let dy = 0; dy < 10; dy++) {
        for (let dx = 0; dx < 16; dx++) {
          const isEdge = dx === 0 || dx === 15 || dy === 0 || dy === 9;
          const x = bx + dx, y = by + dy;
          if (isLit) data[y * S + x] = isEdge ? BLACK : WHITE;
          else data[y * S + x] = isEdge ? BLACK : (bayer[y & 3][x & 3] < 10 ? BLACK : WHITE);
        }
      }
    }

    // Pulsing indicator lamp beneath card reader
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) {
        data[(79 + dy) * S + (103 + dx)] = (dx * dx + dy * dy > 2) ? BLACK : (activeBtn % 2 === 0 ? WHITE : BLACK);
      }
    }

    // Sliding small white ticket emerging from slot & tucking back in
    const kt = (t + 16) % N;
    let outLen = 0;
    if (kt < 14) outLen = Math.round((kt / 14) * 12);
    else if (kt < 30) outLen = 12;
    else if (kt < 42) outLen = Math.round((1 - (kt - 30) / 12) * 12);
    if (outLen > 0) {
      for (let dy = 0; dy < outLen; dy++) {
        for (let x = 66; x <= 89; x++) {
          const edge = x === 66 || x === 89 || dy === outLen - 1;
          const stripe = (dy >= 2 && dy <= 3 && x >= 68 && x <= 87);
          data[(110 + dy) * S + x] = edge ? BLACK : (stripe ? (bayer[dy & 3][x & 3] < 8 ? BLACK : WHITE) : WHITE);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ticket_machine_mono;
},
function(){
const neon_signboard_mono = (() => {
  // ネオン看板 12fps・48コマ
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

  // Signboard frame: x=18..137 (120px -> 76.9% occ), y=36..118 + top brackets y=22..36
  const X0 = 18, X1 = 137, Y0 = 36, Y1 = 118;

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
      const u = Math.max(0, Math.min(1, ((px - x0) * vx + (py - y0) * vy) / (vx * vx + vy * vy)));
      minD = Math.min(minD, Math.hypot(px - (x0 + u * vx), py - (y0 + u * vy)));
    }
    return minD;
  }

  const base = new Uint32Array(S * S);
  // Top mounting brackets
  for (const bx of [36, 110]) {
    for (let y = 22; y <= 36; y++) {
      for (let dx = 0; dx < 10; dx++) {
        const edge = dx <= 1 || dx >= 8 || y <= 23;
        base[y * S + (bx + dx)] = edge ? BLACK : (dx <= 4 ? WHITE : (bayer[y & 3][(bx + dx) & 3] < 10 ? BLACK : WHITE));
      }
    }
  }
  // Dark metal signboard housing
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      const corner = (x <= X0 + 2 || x >= X1 - 2) && (y <= Y0 + 2 || y >= Y1 - 2);
      if (corner) continue;
      const edge = x <= X0 + 1 || x >= X1 - 1 || y <= Y0 + 1 || y >= Y1 - 1;
      if (edge) { base[y * S + x] = BLACK; continue; }
      const frame = x <= X0 + 7 || x >= X1 - 7 || y <= Y0 + 7 || y >= Y1 - 7;
      if (frame) {
        const bevel = (x <= X0 + 4 || y <= Y0 + 4) ? 5.5 : 13;
        base[y * S + x] = bayer[y & 3][x & 3] < bevel ? BLACK : WHITE;
      } else {
        base[y * S + x] = BLACK;
      }
    }
  }

  // Precompute star distance map inside left panel
  const starD = new Float32Array(S * S);
  for (let y = Y0 + 8; y <= Y1 - 8; y++) {
    for (let x = X0 + 8; x <= 80; x++) {
      starD[y * S + x] = starDist(x, y, 50, 77, 24.5, 10.2);
    }
  }

  function plot(x, y, col) {
    if (x >= X0 + 8 && x <= X1 - 8 && y >= Y0 + 8 && y <= Y1 - 8) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const starFlick = (t === 15 || t === 17) ? 0.35 : (t === 16 || t === 18) ? 1.25 : 1.0;
    const arrowWave = Math.floor(t / 4) % 4;
    data.set(base);

    // 1. Luminous neon star tube outline (flickers sharply briefly!)
    for (let y = Y0 + 8; y <= Y1 - 8; y++) {
      for (let x = X0 + 8; x <= 80; x++) {
        const sd = starD[y * S + x];
        if (sd < 2.3) {
          data[y * S + x] = starFlick < 0.5 ? (bayer[y & 3][x & 3] < 10 ? BLACK : WHITE) : WHITE;
        } else if (sd < 4.9 && starFlick > 0.5) {
          const dens = starFlick > 1.1 ? 6 : 11.5;
          data[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        }
      }
    }

    // 2. Three sequential right-pointing neon chevron arrows (left -> right chase)
    const chevrons = [85, 99, 113];
    for (let i = 0; i < 3; i++) {
      const baseX = chevrons[i];
      const active = (arrowWave === i) || (arrowWave === 3 && i === 2);
      const trail = ((arrowWave - i + 4) % 4 === 1);
      for (let dy = -16; dy <= 16; dy++) {
        const ix = Math.round(baseX + (16 - Math.abs(dy)) * 0.55);
        const iy = 77 + dy;
        const bv = bayer[iy & 3][ix & 3];
        if (active) {
          for (let dx = -1; dx <= 2; dx++) plot(ix + dx, iy, WHITE);
          if (((ix + iy) & 1) === 0) { plot(ix - 2, iy, WHITE); plot(ix + 3, iy, WHITE); }
        } else if (trail) {
          plot(ix, iy, WHITE); plot(ix + 1, iy, bv < 3 ? BLACK : WHITE);
        } else {
          plot(ix, iy, bv < 8 ? BLACK : WHITE);
          plot(ix + 1, iy, bv < 10 ? BLACK : WHITE);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neon_signboard_mono;
},
function(){
const bicycle_rack_mono = (() => {
  // 駐輪ラック 12fps・48コマ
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

  // 3-arch undulating chrome pipe rack spanning x=18..137 (120px -> 76.9% occ)
  const pipePts = [];
  for (let i = 0; i <= 380; i++) {
    const u = i / 380;
    const px = 24 + u * 108;
    const baseLine = 107 - u * 10;
    const archH = Math.pow(Math.abs(Math.sin(u * Math.PI * 3)), 0.72) * 54;
    pipePts.push([px, baseLine - archH, u]);
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  const base = new Uint32Array(S * S);
  function putB(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) base[y * S + x] = col;
  }

  // Bolted circular steel base plates
  const feet = [24, 60, 96, 132];
  for (let i = 0; i < feet.length; i++) {
    const fx = feet[i];
    const fy = Math.round(107 - (i / 3) * 10);
    for (let dy = -3; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const dist = Math.hypot(dx / 7.5, dy / 4.2);
        if (dist > 1.05) continue;
        const edge = dist > 0.74 || dy >= 4;
        putB(fx + dx, fy + dy + 2, edge ? BLACK : (dy <= 0 ? WHITE : (bayer[(fy + dy) & 3][(fx + dx) & 3] < 8 ? BLACK : WHITE)));
      }
    }
    putB(fx - 3, fy + 2, BLACK); putB(fx + 3, fy + 2, BLACK);
  }

  // Bold outline pass for sleek chrome pipes
  for (const [px, py] of pipePts) {
    const ix = Math.round(px), iy = Math.round(py);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (dx * dx + dy * dy <= 28) putB(ix + dx, iy + dy, BLACK);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t < 24 ? t / 24 : (48 - t) / 24;
    const sheenU = p * 1.15 - 0.08;
    data.set(base);

    // Metallic chrome interior shading + ping-pong gliding white specular luster
    for (const [px, py, u] of pipePts) {
      const ix = Math.round(px), iy = Math.round(py);
      const isSheen = Math.abs(u - sheenU) < 0.07;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 11) {
            let col;
            if (isSheen) col = WHITE;
            else if (dy <= -1) col = WHITE;
            else if (dy >= 2 || dx >= 2) col = BLACK;
            else col = bayer[(iy + dy) & 3][(ix + dx) & 3] < 6.5 ? BLACK : WHITE;
            plot(ix + dx, iy + dy, col);
          }
        }
      }
    }

    // Crisp star glint when luster crosses top of middle arch
    if (Math.abs(sheenU - 0.5) < 0.08) {
      const sx = 78, sy = 48;
      for (let i = -6; i <= 6; i++) {
        plot(sx + i, sy - 1, BLACK); plot(sx + i, sy + 1, BLACK);
        plot(sx - 1, sy + i, BLACK); plot(sx + 1, sy + i, BLACK);
      }
      for (let i = -5; i <= 5; i++) { plot(sx + i, sy, WHITE); plot(sx, sy + i, WHITE); }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bicycle_rack_mono;
},
function(){
const coin_locker_mono = (() => {
  // コインロッカー 12fps・48コマ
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

  // 3x3 steel locker bank: x=20..135 (116px), y=18..136 (119px -> 76.3% occ)
  const X0 = 20, X1 = 135, Y0 = 18, Y1 = 136;
  const dw = 34, dh = 35;

  const base = new Uint32Array(S * S);
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      const edge = x <= X0 + 1 || x >= X1 - 1 || y <= Y0 + 1 || y >= Y1 - 1;
      if (edge) { base[y * S + x] = BLACK; continue; }
      const bv = bayer[y & 3][x & 3];
      base[y * S + x] = bv < (y <= Y0 + 4 || x <= X0 + 4 ? 4 : y >= Y1 - 5 ? 12 : 8.5) ? BLACK : WHITE;
    }
  }

  // Draw all 8 static closed doors into base buffer
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (r === 1 && c === 1) continue;
      const dx0 = X0 + 5 + c * 36;
      const dy0 = Y0 + 5 + r * 37;
      for (let dy = 0; dy < dh; dy++) {
        for (let dx = 0; dx < dw; dx++) {
          const x = dx0 + dx, y = dy0 + dy;
          if (dx <= 1 || dx >= dw - 2 || dy <= 1 || dy >= dh - 2) base[y * S + x] = BLACK;
          else if (dx <= 3 || dy <= 3) base[y * S + x] = WHITE;
          else if (dx >= dw - 4 || dy >= dh - 4) base[y * S + x] = bayer[y & 3][x & 3] < 11 ? BLACK : WHITE;
          else base[y * S + x] = bayer[y & 3][x & 3] < 5.5 ? BLACK : WHITE;
        }
      }
      // Blank label plate frame at top
      for (let x = dx0 + 7; x <= dx0 + 21; x++) { base[(dy0 + 6) * S + x] = WHITE; base[(dy0 + 7) * S + x] = BLACK; }
      // Louver ventilation slits near bottom
      for (const ly of [dy0 + 24, dy0 + 28]) {
        for (let x = dx0 + 7; x <= dx0 + 25; x++) { base[ly * S + x] = BLACK; base[(ly + 1) * S + x] = BLACK; }
      }
      // Coin lock plate & tiny keyhole (NO numbers or text!)
      for (let dy = 13; dy <= 18; dy++) for (let dx = 23; dx <= 28; dx++) {
        base[(dy0 + dy) * S + (dx0 + dx)] = (dy === 13 || dy === 18 || dx === 23 || dx === 28) ? BLACK : (dx <= 25 ? WHITE : BLACK);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const kt = (t + 16) % N;
    let openAmt = 0;
    if (kt < 10) openAmt = kt / 10;
    else if (kt < 28) openAmt = 1.0;
    else if (kt < 38) openAmt = 1 - (kt - 28) / 10;

    data.set(base);

    const dx0 = X0 + 5 + 36, dy0 = Y0 + 5 + 37;
    if (openAmt > 0.05) {
      // Dark interior cubby behind swinging door
      for (let y = dy0; y < dy0 + dh; y++) {
        for (let x = dx0; x < dx0 + dw; x++) {
          data[y * S + x] = (x <= dx0 + 1 || y <= dy0 + 1 || bayer[y & 3][x & 3] < 14.8) ? BLACK : WHITE;
        }
      }
      // Perspective swung-open door pivoted along left hinge
      const projW = Math.max(8, Math.round(dw * (1 - openAmt * 0.62)));
      for (let x = dx0; x < dx0 + projW; x++) {
        const u = (x - dx0) / projW;
        const lift = Math.round(u * openAmt * 5.5);
        const drop = Math.round(u * openAmt * 3.5);
        const topY = dy0 - lift, botY = dy0 + dh - 1 + drop;
        for (let y = topY; y <= botY; y++) {
          const isEdge = x <= dx0 + 1 || x >= dx0 + projW - 2 || y <= topY + 1 || y >= botY - 1;
          plot(x, y, isEdge ? BLACK : (x <= dx0 + 3 ? WHITE : (bayer[y & 3][x & 3] < 5.0 ? BLACK : WHITE)));
        }
      }
      // Flashing keyhole sparkle on swinging door edge
      const kx = dx0 + projW - 5, ky = dy0 + 17;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        plot(kx + dx, ky + dy, (Math.abs(dx) === 2 || Math.abs(dy) === 2) ? BLACK : WHITE);
      }
      if (kt >= 15 && kt <= 23) {
        const r = (kt >= 17 && kt <= 21) ? 6 : 3;
        for (let i = -r - 1; i <= r + 1; i++) {
          plot(kx + i, ky - 1, BLACK); plot(kx + i, ky + 1, BLACK);
          plot(kx - 1, ky + i, BLACK); plot(kx + 1, ky + i, BLACK);
        }
        for (let i = -r; i <= r; i++) { plot(kx + i, ky, WHITE); plot(kx, ky + i, WHITE); }
      }
    } else {
      // Closed center door
      for (let dy = 0; dy < dh; dy++) {
        for (let dx = 0; dx < dw; dx++) {
          const x = dx0 + dx, y = dy0 + dy;
          if (dx <= 1 || dx >= dw - 2 || dy <= 1 || dy >= dh - 2) data[y * S + x] = BLACK;
          else if (dx <= 3 || dy <= 3) data[y * S + x] = WHITE;
          else if (dx >= dw - 4 || dy >= dh - 4) data[y * S + x] = bayer[y & 3][x & 3] < 11 ? BLACK : WHITE;
          else data[y * S + x] = bayer[y & 3][x & 3] < 5.5 ? BLACK : WHITE;
        }
      }
      for (let x = dx0 + 7; x <= dx0 + 21; x++) { data[(dy0 + 6) * S + x] = WHITE; data[(dy0 + 7) * S + x] = BLACK; }
      for (const ly of [dy0 + 24, dy0 + 28]) {
        for (let x = dx0 + 7; x <= dx0 + 25; x++) { data[ly * S + x] = BLACK; data[(ly + 1) * S + x] = BLACK; }
      }
      for (let dy = 13; dy <= 18; dy++) for (let dx = 23; dx <= 28; dx++) {
        data[(dy0 + dy) * S + (dx0 + dx)] = (dy === 13 || dy === 18 || dx === 23 || dx === 28) ? BLACK : (dx <= 25 ? WHITE : BLACK);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coin_locker_mono;
},
function(){
const information_kiosk_mono = (() => {
  // 街角の案内板 12fps・48コマ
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

  // Wide map board: x=18..137 (120px -> 76.9% occ), y=26..101 + legs down to y=133
  const X0 = 18, X1 = 137, Y0 = 26, Y1 = 101;
  const base = new Uint32Array(S * S);
  const mapMask = new Uint8Array(S * S);

  // Two sturdy steel legs
  for (const lx of [36, 110]) {
    for (let y = 100; y <= 133; y++) {
      for (let dx = 0; dx < 10; dx++) {
        const edge = dx <= 1 || dx >= 8 || y >= 132;
        base[y * S + (lx + dx)] = edge ? BLACK : (dx <= 4 ? WHITE : (bayer[y & 3][(lx + dx) & 3] < 10 ? BLACK : WHITE));
      }
    }
    for (let dx = -3; dx <= 12; dx++) {
      base[131 * S + (lx + dx)] = BLACK;
      base[132 * S + (lx + dx)] = BLACK;
      base[133 * S + (lx + dx)] = BLACK;
    }
  }

  // Housing frame + crisp simplified town map face (zero text!)
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      const corner = (x <= X0 + 2 || x >= X1 - 2) && (y <= Y0 + 2 || y >= Y1 - 2);
      if (corner) continue;
      const outer = x <= X0 + 1 || x >= X1 - 1 || y <= Y0 + 1 || y >= Y1 - 1;
      if (outer) { base[y * S + x] = BLACK; continue; }
      const frame = x <= X0 + 6 || x >= X1 - 6 || y <= Y0 + 6 || y >= Y1 - 6;
      if (frame) {
        const dens = (x <= X0 + 4 || y <= Y0 + 4) ? 2 : 9.5;
        base[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        continue;
      }
      if (x <= X0 + 8 || x >= X1 - 8 || y <= Y0 + 8 || y >= Y1 - 8) {
        base[y * S + x] = BLACK;
        continue;
      }

      mapMask[y * S + x] = 1;
      const bv = bayer[y & 3][x & 3];
      const rivX = 106 + Math.sin(y * 0.07) * 7;
      let dens = 1.5; // light background map paper
      if (Math.abs(x - rivX) < 6.0) {
        // Winding river shaded with crisp ripples
        dens = (y % 4 === 0 && Math.abs(x - rivX) < 3.5) ? 2 : 8.5;
      } else if (x >= 30 && x <= 60 && y >= 39 && y <= 63) {
        // Park quadrant stippled foliage texture
        dens = ((x + y) % 5 === 0) ? 12 : 4.5;
      } else if (x >= 69 && x <= 95 && y >= 39 && y <= 57) {
        dens = 6.5; // city block pink-hatched
      } else if ((x >= 30 && x <= 58 && y >= 72 && y <= 89) || (x >= 69 && x <= 95 && y >= 67 && y <= 89)) {
        dens = 3.5; // city blocks light-shaded
      } else if (x >= 115 && x <= 125 && y >= 41 && y <= 84) {
        dens = ((x + y) % 5 === 0) ? 12 : 5.0; // east greenbelt
      }
      // Crisp bright white main avenues dividing districts
      if ((y >= 62 && y <= 66) || (x >= 62 && x <= 66)) dens = 0;
      else if (y === 61 || y === 67 || x === 61 || x === 67) dens = 16;

      base[y * S + x] = bv < dens ? BLACK : WHITE;
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const blinkOn = (t % 16) < 9;
    const sheenPos = ((t + 12) % N) / N * 170 - 26;
    data.set(base);

    // Sweeping diagonal white glass reflection across map surface
    for (let y = Y0 + 9; y <= Y1 - 9; y++) {
      for (let x = X0 + 9; x <= X1 - 9; x++) {
        const idx = y * S + x;
        if (!mapMask[idx]) continue;
        const dp = (x - X0) + (y - Y0) * 0.72 - sheenPos;
        if (Math.abs(dp) < 5.5 || Math.abs(dp - 9.5) < 2.2) {
          data[idx] = WHITE;
        }
      }
    }

    // Flashing "you are here" indicator lamp at crossroads (x=64, y=64)
    const px = 64, py = 64;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.2) {
          if (d > 4.2) plot(px + dx, py + dy, BLACK);
          else plot(px + dx, py + dy, blinkOn ? (dx < -1 && dy < -1 ? WHITE : WHITE) : (bayer[(py + dy) & 3][(px + dx) & 3] < 12 ? BLACK : WHITE));
        }
      }
    }
    if (blinkOn) {
      for (const [ox, oy] of [[-9, 0], [-8, 0], [8, 0], [9, 0], [0, -9], [0, -8], [0, 8], [0, 9]]) {
        plot(px + ox, py + oy, BLACK);
      }
      plot(px, py, BLACK); plot(px + 1, py, BLACK); plot(px, py + 1, BLACK);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return information_kiosk_mono;
},
function(){
const park_clock_mono = (() => {
  // 公園の柱時計 12fps・48コマ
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

  // Tall park column clock: y=16..136 (121px -> 77.6% occ)
  const cx = 78, cy = 51;
  const base = new Uint32Array(S * S);

  function putB(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) base[y * S + x] = col;
  }

  // Cast-iron column & flared pedestal (y=79..136)
  for (let y = 79; y <= 136; y++) {
    let hw = 5;
    if (y <= 84) hw = 10;
    else if (y >= 106 && y <= 109) hw = 8;
    else if (y >= 123 && y <= 128) hw = 12;
    else if (y >= 129) hw = 17;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const edge = x <= cx - hw + 1 || x >= cx + hw - 1 || y >= 135 || (y === 129 && Math.abs(x - cx) > 12) || (y === 123 && Math.abs(x - cx) > 8);
      if (edge) { putB(x, y, BLACK); continue; }
      const trim = (y >= 80 && y <= 82) || (y >= 107 && y <= 108);
      if (trim) { putB(x, y, x < cx ? WHITE : BLACK); continue; }
      const dens = x <= cx - hw + 4 ? 3 : x >= cx + hw - 4 ? 13 : 9.5;
      putB(x, y, bayer[y & 3][x & 3] < dens ? BLACK : WHITE);
    }
  }

  // Top pointed spire finial (y=16..23)
  for (let y = 16; y <= 23; y++) {
    const hw = y <= 17 ? 1 : y <= 20 ? 3 : 5;
    for (let dx = -hw; dx <= hw; dx++) {
      const edge = Math.abs(dx) === hw || y === 16;
      putB(cx + dx, y, edge ? BLACK : (dx < 0 ? WHITE : (bayer[y & 3][(cx + dx) & 3] < 8 ? BLACK : WHITE)));
    }
  }

  // Crisp round white clock face (r<=21)
  for (let dy = -21; dy <= 21; dy++) {
    for (let dx = -21; dx <= 21; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= 20.0) {
        const shade = (dx > 5 && dy > 5) || (r > 17.5 && (dx > 0 || dy > 0));
        putB(cx + dx, cy + dy, shade ? (bayer[(cy + dy) & 3][(cx + dx) & 3] < 2.2 ? BLACK : WHITE) : WHITE);
      } else if (r <= 22.0) {
        putB(cx + dx, cy + dy, BLACK);
      }
    }
  }

  // 12 non-numeric tick marks around dial
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    for (let s = 14; s <= (big ? 18 : 17); s++) {
      const tx = Math.round(cx + Math.cos(ang) * s);
      const ty = Math.round(cy + Math.sin(ang) * s);
      putB(tx, ty, BLACK);
      if (big) { putB(tx + 1, ty, BLACK); putB(tx, ty + 1, BLACK); }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  function drawHand(ang, len, thick) {
    const steps = Math.ceil(len * 2);
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(cx + Math.cos(ang) * (len * i / steps));
      const y = Math.round(cy + Math.sin(ang) * (len * i / steps));
      for (let dy = -thick; dy <= thick; dy++) {
        for (let dx = -thick; dx <= thick; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= thick) plot(x + dx, y + dy, BLACK);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = t < 24 ? Math.floor(t / 6) : Math.floor((48 - t) / 6);
    const minAng = -Math.PI / 2 + 0.35 + step * 0.22;
    const hrAng = -Math.PI / 2 - 1.05;
    const sheenAng = -Math.PI * 0.8 + ((t + 10) % N) / N * 1.4;
    data.set(base);

    // Metallic brass bezel outer ring with traveling top white glint
    for (let dy = -30; dy <= 30; dy++) {
      for (let dx = -30; dx <= 30; dx++) {
        const r = Math.hypot(dx, dy);
        if (r > 30.0 || r < 22.0) continue;
        if (r >= 28.0) { plot(cx + dx, cy + dy, BLACK); continue; }
        const ang = Math.atan2(dy, dx);
        const nearGlint = dy < 0 && Math.abs(ang - sheenAng) < 0.45;
        let dens = (dx < -4 || dy < -9) ? 1.5 : (dx > 6 || dy > 9) ? 11.5 : 5.5;
        if (nearGlint) dens = 0;
        plot(cx + dx, cy + dy, bayer[(cy + dy) & 3][(cx + dx) & 3] < dens ? BLACK : WHITE);
      }
    }

    // Hour & minute clock hands
    drawHand(hrAng, 11, 1);
    drawHand(minAng, 16, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) plot(cx + dx, cy + dy, (dx === 0 && dy === 0) ? WHITE : BLACK);
    }

    // Small crisp glint sparkle on upper bezel rim
    if (t >= 18 && t <= 26) {
      const sx = cx - 12, sy = cy - 22;
      const r = (t >= 20 && t <= 24) ? 5 : 3;
      for (let i = -r - 1; i <= r + 1; i++) {
        plot(sx + i, sy - 1, BLACK); plot(sx + i, sy + 1, BLACK);
        plot(sx - 1, sy + i, BLACK); plot(sx + 1, sy + i, BLACK);
      }
      for (let i = -r; i <= r; i++) { plot(sx + i, sy, WHITE); plot(sx, sy + i, WHITE); }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_clock_mono;
},
function(){
const drain_grate_mono = (() => {
  // 側溝のグレーチング 12fps・48コマ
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

  // Elongated oblique roadside grate: x=16..139 (124px -> 79.5% occ), y=45..111
  const X0 = 16, X1 = 139, TY0 = 45, TY1 = 97, SY1 = 111;

  // 0=empty, 1=out, 2=curb, 3=bar, 4=pit, 5=edge
  const cls = new Uint8Array(S * S);
  const basePix = new Uint32Array(S * S);

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      const corner = (x <= X0 + 2 || x >= X1 - 2) && (y <= TY0 + 2 || y >= SY1 - 2);
      if (corner) continue;
      const idx = y * S + x;
      const outer = x <= X0 + 1 || x >= X1 - 1 || y <= TY0 + 1 || y >= SY1 - 1;
      if (outer) { cls[idx] = 1; basePix[idx] = BLACK; continue; }
      const bv = bayer[y & 3][x & 3];

      if (y > TY1) {
        cls[idx] = 5;
        const dy = y - TY1;
        basePix[idx] = bv < (dy <= 2 || dy >= 11 ? 13 : 8.5) ? BLACK : WHITE;
        continue;
      }
      const inFrame = x <= X0 + 6 || x >= X1 - 6 || y <= TY0 + 6 || y >= TY1 - 6;
      if (inFrame) {
        cls[idx] = 2;
        const grit = ((x * 5 + y * 11) % 19 === 0) ? 4 : 0;
        const dens = (y <= TY0 + 4 || x <= X0 + 4) ? 2 : (y >= TY1 - 3 ? 11.5 : 6.5) + grit;
        basePix[idx] = bv < dens ? BLACK : WHITE;
        continue;
      }
      const innerX = x - (X0 + 7);
      const innerY = y - (TY0 + 7);
      const isVBar = (innerX % 9 <= 2);
      const isHBar = (innerY <= 2 || (innerY >= 17 && innerY <= 19) || innerY >= 36);
      if (isVBar || isHBar) {
        cls[idx] = 3;
      } else {
        cls[idx] = 4;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= X0 + 7 && x <= X1 - 7 && y >= TY0 + 7 && y <= TY1 - 7) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const flowOff = Math.round((t / N) * 36);
    const sheenX = 20 + ((t + 12) % N) / N * 130;
    data.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const c = cls[idx];
        if (!c) continue;
        if (c === 1 || c === 2 || c === 5) {
          data[idx] = basePix[idx];
        } else if (c === 3) {
          const wet = Math.abs(x - sheenX) < 12;
          const innerY = y - (TY0 + 7);
          const innerX = x - (X0 + 7);
          if (wet && Math.abs(x - sheenX) < 5) data[idx] = WHITE;
          else if (innerX % 9 === 0 || innerY <= 1 || innerY === 17) data[idx] = WHITE;
          else data[idx] = bayer[y & 3][x & 3] < (wet ? 4 : 9.5) ? BLACK : WHITE;
        } else {
          // Deep dark pit interior with rushing clear vertical rainwater streaks
          const innerX = x - (X0 + 7);
          const stream = (innerX % 9 === 5 || innerX % 9 === 6) && ((Math.floor(innerX / 9) & 1) === 0 || innerX % 9 === 5);
          if (stream) {
            const streak = (y + flowOff) % 13;
            data[idx] = streak < 4 ? WHITE : (streak < 7 ? (bayer[y & 3][x & 3] < 5 ? BLACK : WHITE) : BLACK);
          } else {
            data[idx] = BLACK;
          }
        }
      }
    }

    // Subtle raindrop splash twinkle hitting upper grate bar
    const spX = 40 + (t * 17) % 80;
    if (t % 4 < 2) {
      const sy = TY0 + 7 + (t % 11);
      plot(spX, sy, WHITE); plot(spX + 1, sy, WHITE); plot(spX, sy - 1, WHITE);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drain_grate_mono;
}
]);
