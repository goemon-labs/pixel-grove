window.pixelBatch("2681-hi",[
function(){
const pedestrian_signal_hi = (() => {
  // 歩行者用信号機 12fps・60コマ
  const S = 164;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const R_BOX = makeRamp(["#1a1c26", "#2a2e3c", "#3e4456", "#5a6278", "#78829a"], 10);
  const OUT = hex("#0e0e14"), LENS = hex("#111218"), LENS_G = hex("#1a1c24");
  const RED_OFF = hex("#3e161a"), RED_ON = hex("#fa3838"), RED_HI = hex("#ffb8ae"), RED_GL = hex("#7a2224");
  const GRN_OFF = hex("#123430"), GRN_ON = hex("#30e8bc"), GRN_HI = hex("#c8fff4"), GRN_GL = hex("#1c6e60");

  const X0 = 48, X1 = 115, Y0 = 19, Y1 = 143;
  const base = new Uint32Array(S * S);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      const cxD = Math.min(x - X0, X1 - x), cyD = Math.min(y - Y0, Y1 - y);
      if (cxD < 2 && cyD < 2) continue;
      const edge = x === X0 || x === X1 || y === Y0 || y === Y1;
      if (edge) { base[y * S + x] = OUT; continue; }
      const lit = (x <= X0 + 5 || y <= Y0 + 3) ? 0.78 : (x >= X1 - 5 || y >= Y1 - 3) ? 0.16 : 0.44 - (x - 82) / 140;
      base[y * S + x] = R_BOX[clamp((lit * 9) | 0, 0, 9)];
      if (y >= 80 && y <= 83) base[y * S + x] = y <= 81 ? R_BOX[1] : R_BOX[7];
    }
  }
  // Side hood mounting tabs
  for (const yRange of [[32, 42], [93, 103]]) {
    for (let y = yRange[0]; y <= yRange[1]; y++) {
      for (let k = 1; k <= 3; k++) { base[y * S + X0 - k] = OUT; base[y * S + X1 + k] = OUT; }
    }
  }

  function paintLensBox(ly0, ly1) {
    for (let y = ly0; y <= ly1; y++) for (let x = 58; x <= 105; x++) {
      if (x === 58 || x === 105 || y === ly0 || y === ly1) base[y * S + x] = y === ly0 ? OUT : R_BOX[1];
      else if (y <= ly0 + 5) base[y * S + x] = OUT;
      else base[y * S + x] = ((x + y) % 4 === 0) ? LENS_G : LENS;
    }
  }
  paintLensBox(29, 73);
  paintLensBox(89, 133);

  // Smooth hi-bit capsule-drawn pedestrian silhouettes
  function buildMask(segs) {
    const pts = [];
    for (let y = 0; y < 34; y++) for (let x = 0; x < 34; x++) {
      let hit = false;
      for (const [ax, ay, bx, by, r] of segs) {
        const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy;
        const u = l2 ? clamp(((x - ax) * vx + (y - ay) * vy) / l2, 0, 1) : 0;
        if (Math.hypot(x - (ax + vx * u), y - (ay + vy * u)) <= r) { hit = true; break; }
      }
      if (hit) pts.push([x, y, y < 10]);
    }
    return pts;
  }
  const standPts = buildMask([
    [17, 4, 17, 4, 3.0],     // head
    [17, 10, 17, 20, 3.2],   // torso
    [12, 11, 12, 19, 1.5],   // left arm
    [22, 11, 22, 19, 1.5],   // right arm
    [12, 11, 22, 11, 1.8],   // shoulders
    [15, 20, 14, 31, 1.7],   // left leg
    [19, 20, 20, 31, 1.7]    // right leg
  ]);
  const walkPts = buildMask([
    [17, 4, 17, 4, 3.0],     // head
    [18, 10, 17, 20, 2.8],   // torso
    [17, 11, 10, 15, 1.5],   // back arm
    [18, 11, 25, 17, 1.5],   // front arm
    [16, 20, 10, 31, 1.7],   // back leg
    [18, 20, 23, 31, 1.7]    // front leg
  ]);

  function drawFigure(pts, ox, oy, col, hi, glowCol, isOn) {
    if (isOn) {
      for (const [px, py] of pts) {
        const bx = ox + px, by = oy + py;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const i = (by + dy) * S + bx + dx;
          if (data[i] === LENS || data[i] === LENS_G) data[i] = glowCol;
        }
      }
    }
    for (const [px, py, isHead] of pts) {
      const bx = ox + px, by = oy + py;
      data[by * S + bx] = isOn && (isHead || px === 17) ? hi : col;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let greenOn = false, redOn = false;
    if (t < 18) greenOn = true;
    else if (t < 36) greenOn = (Math.floor((t - 18) / 3) % 2) === 0;
    else redOn = true;

    data.set(base);
    drawFigure(standPts, 65, 36, redOn ? RED_ON : RED_OFF, redOn ? RED_HI : RED_OFF, RED_GL, redOn);
    drawFigure(walkPts, 65, 96, greenOn ? GRN_ON : GRN_OFF, greenOn ? GRN_HI : GRN_OFF, GRN_GL, greenOn);

    // Subtle bezel bounce dots
    if (redOn) for (let x = 62; x <= 101; x += 4) data[71 * S + x] = RED_GL;
    if (greenOn) for (let x = 62; x <= 101; x += 4) data[131 * S + x] = GRN_GL;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pedestrian_signal_hi;
},
function(){
const festival_stall_hi = (() => {
  // 縁日の露店 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const R_WD = makeRamp(["#422414", "#6e3f22", "#9a6034", "#c4844b", "#e0ab70"], 10);
  const R_RED = makeRamp(["#861a1e", "#c42c2a", "#ea463e", "#ff8470"], 8);
  const R_WHT = makeRamp(["#beb4a6", "#dfd7ca", "#f8f4ea", "#ffffff"], 8);
  const R_LANT = makeRamp(["#b02822", "#e8502e", "#fca838", "#ffe87c", "#fffcd6"], 10);
  const OUT = hex("#1e1214"), DARK_IN = hex("#2e181d");
  const GOODS = [hex("#56cee8"), hex("#fcd644"), hex("#ea463e"), hex("#56c65c"), hex("#f880b2"), hex("#56cee8")];
  const WHT = hex("#ffffff");

  const base = new Uint32Array(S * S);

  // 1. Slanted red & white striped canopy roof (y=24..48)
  for (let y = 24; y <= 48; y++) {
    const x0 = Math.round(31 - (y - 24) * 0.5);
    const x1 = Math.round(132 + (y - 24) * 0.5);
    for (let x = x0; x <= x1; x++) {
      const edge = x === x0 || x === x1 || y === 24 || y === 48;
      if (edge) { base[y * S + x] = OUT; continue; }
      const stripe = (((x - 19) % 14) < 7);
      const lit = clamp(0.86 - (y - 24) / 30, 0, 1);
      base[y * S + x] = (stripe ? R_RED : R_WHT)[clamp((lit * 7) | 0, 0, 7)];
    }
  }

  // 2. Wooden stall support posts & shaded interior backdrop
  for (let y = 49; y <= 98; y++) {
    for (let x = 31; x <= 132; x++) {
      const isPost = (x <= 37 || x >= 126);
      if (isPost) {
        const edge = x === 31 || x === 37 || x === 126 || x === 132;
        const lx = x <= 37 ? x - 31 : x - 126;
        base[y * S + x] = edge ? OUT : R_WD[lx <= 2 ? 7 : lx >= 5 ? 2 : 5];
      } else {
        base[y * S + x] = DARK_IN;
      }
    }
  }

  // 3. Timber counter table (x=24..139, y=98..139) + colorful festival goods
  for (let y = 98; y <= 139; y++) {
    for (let x = 24; x <= 139; x++) {
      const edge = x === 24 || x === 139 || y === 98 || y === 139;
      if (edge) { base[y * S + x] = OUT; continue; }
      if (y <= 106) {
        base[y * S + x] = y <= 101 ? R_WD[8] : y >= 105 ? R_WD[2] : R_WD[6];
      } else {
        const plank = ((x % 14) === 0) || y === 107;
        base[y * S + x] = plank ? R_WD[1] : R_WD[y > 130 ? 2 : 5];
      }
    }
  }
  const gxList = [44, 59, 74, 89, 104, 119];
  for (let i = 0; i < gxList.length; i++) {
    const gx = gxList[i], col = GOODS[i];
    for (let dy = -9; dy <= 0; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (Math.abs(dx) === 5 && dy <= -8) continue;
      const e = Math.abs(dx) === 5 || dy === -9 || dy === 0;
      base[(98 + dy) * S + gx + dx] = e ? OUT : (dx < -1 && dy < -4 ? WHT : col);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(base);

    // 4. Red & white striped noren curtain waving gently under eaves
    for (let x = 26; x <= 137; x++) {
      const wave = Math.round(Math.sin(x * 0.11 + ph) * 2.6);
      const isRed = (((x - 26) / 14) | 0) % 2 === 0;
      const botY = 63 + wave;
      for (let y = 48; y <= botY; y++) {
        if (y === 48 || y === botY || x === 26 || x === 137) { plot(x, y, OUT); continue; }
        const fold = wave > 0 && y > 56 ? -0.30 : (y < 53 ? 0.18 : 0);
        const ramp = isRed ? R_RED : R_WHT;
        plot(x, y, ramp[clamp(((0.62 + fold) * 7) | 0, 1, 7)]);
      }
    }

    // 5. Three softly pulsing chochin paper lanterns
    const lanterns = [[50, 0], [82, 16], [114, 32]];
    for (const [lx, off] of lanterns) {
      const glow = 0.55 + 0.45 * Math.sin(ph + off * 0.13);
      for (let dx = -3; dx <= 3; dx++) { plot(lx + dx, 65, OUT); plot(lx + dx, 66, OUT); plot(lx + dx, 83, OUT); plot(lx + dx, 84, OUT); }
      for (let dy = 67; dy <= 82; dy++) {
        const ny = (dy - 74.5) / 8.0;
        const hw = Math.round(Math.sqrt(Math.max(0.2, 1 - ny * ny * 0.55)) * 7.8);
        const rib = (dy === 71 || dy === 75 || dy === 79);
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(dx) === hw) plot(lx + dx, dy, OUT);
          else if (rib) plot(lx + dx, dy, R_LANT[1]);
          else {
            const dist = Math.hypot(dx / hw, ny * 0.72);
            const v = clamp((1.0 - dist * 0.72) * (0.68 + glow * 0.36), 0, 1);
            plot(lx + dx, dy, R_LANT[clamp((v * 9) | 0, 1, 9)]);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return festival_stall_hi;
},
function(){
const ev_charger_hi = (() => {
  // EV充電スタンド 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const R_WH = makeRamp(["#9aa8c0", "#c2cee2", "#e0e8f4", "#f5f8fc", "#ffffff"], 10);
  const R_DK = makeRamp(["#1a1e2a", "#2b3040", "#424a5e", "#5d6882"], 8);
  const OUT = hex("#1c2230"), BLK = hex("#141822");
  const GRN_D = hex("#1a6c3e"), GRN_M = hex("#34d472"), GRN_H = hex("#a8ffbe");
  const CYAN = hex("#4edaf8");

  const base = new Uint32Array(S * S);
  function plotB(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) base[y * S + x] = c;
  }

  // 1. Thick curved black charging cable looping neatly on right side
  for (let a = 0; a <= 360; a++) {
    const rad = (a * Math.PI) / 360;
    const cx = 106 + Math.sin(rad) * 16;
    const cy = 84 + Math.cos(rad) * 34;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.1) plotB(Math.round(cx + dx), Math.round(cy + dy), d > 2.6 ? OUT : dx < 0 ? R_DK[6] : R_DK[2]);
    }
  }
  // Charging plug nozzle in holster
  for (let y = 41; y <= 61; y++) for (let x = 106; x <= 123; x++) {
    const edge = x === 106 || x === 123 || y === 41 || y === 61;
    plotB(x, y, edge ? OUT : x <= 112 ? R_DK[6] : R_DK[2]);
  }

  // 2. White upright modern EV kiosk body + dark pedestal base (y=21..143)
  for (let y = 21; y <= 143; y++) {
    const isBase = y >= 133;
    const x0 = isBase ? 38 : 46;
    const x1 = isBase ? 112 : 104;
    for (let x = x0; x <= x1; x++) {
      if (y <= 23 && ((x - x0) + (y - 21) < 2 || (x1 - x) + (y - 21) < 2)) continue;
      const edge = x === x0 || x === x1 || y === 21 || y === 143 || (isBase && y === 133);
      if (edge) { plotB(x, y, OUT); continue; }
      if (isBase) {
        plotB(x, y, (x < 58 || y <= 136) ? R_DK[5] : R_DK[2]);
      } else {
        const lit = clamp(0.68 - (x - x0) / 80 + (x <= x0 + 5 || y <= 25 ? 0.28 : 0), 0, 1);
        plotB(x, y, R_WH[clamp((lit * 9) | 0, 0, 9)]);
      }
    }
  }

  // 3. Recessed black status display bezel (x=58..92, y=36..87)
  for (let y = 36; y <= 87; y++) for (let x = 58; x <= 92; x++) {
    const e = x === 58 || x === 92 || y === 36 || y === 87;
    plotB(x, y, e ? OUT : BLK);
  }
  // Intake louver slits on lower panel
  for (const gy of [101, 108, 115]) {
    for (let x = 60; x <= 90; x++) { plotB(x, gy, R_WH[2]); plotB(x, gy + 1, R_WH[0]); }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const kt = (t + 20) % N;
    let litBars = 0;
    if (kt < 36) litBars = Math.min(5, ((kt / 6) | 0) + 1);
    else if (kt < 44) litBars = 5;

    data.set(base);

    // Glowing vertical LED accent strip along left edge
    const ledCol = litBars === 5 ? GRN_H : CYAN;
    for (let y = 31; y <= 123; y++) {
      data[y * S + 52] = ledCol; data[y * S + 53] = ledCol; data[y * S + 54] = litBars === 5 ? GRN_M : hex("#94eeff");
    }

    // 5 stacked green charge bars lighting bottom -> top inside display
    for (let b = 0; b < 5; b++) {
      const by0 = 76 - b * 8;
      const isOn = b < litBars;
      const col = isOn ? (litBars === 5 && (t & 2) ? GRN_H : GRN_M) : GRN_D;
      for (let dy = 0; dy < 6; dy++) for (let x = 63; x <= 87; x++) {
        data[(by0 + dy) * S + x] = isOn && (dy === 0 || x < 71) ? GRN_H : col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ev_charger_hi;
},
function(){
const ticket_machine_hi = (() => {
  // 券売機 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const R_NV = makeRamp(["#16223e", "#263a66", "#39548c", "#5676b2"], 8);
  const R_SIL = makeRamp(["#50586a", "#788298", "#a8b4c8", "#d4deec"], 8);
  const OUT = hex("#0e1220"), SLOT = hex("#0c0e16");
  const SCR_BG = hex("#2276a8"), SCR_L = hex("#56bce8"), SCR_HI = hex("#c2f4ff");
  const BTN_OFF = hex("#184a74"), BTN_ON = hex("#ffe06a"), BTN_HI = hex("#fff8c2");
  const TKT_W = hex("#fcf8ec"), TKT_S = hex("#ddd6c4"), TKT_T = hex("#d48048");

  const X0 = 36, X1 = 127, Y0 = 21, Y1 = 141;
  const base = new Uint32Array(S * S);

  // 1. Navy steel cabinet body
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    const cxD = Math.min(x - X0, X1 - x), cyD = Math.min(y - Y0, Y1 - y);
    if (cxD < 2 && cyD < 2) continue;
    const edge = x === X0 || x === X1 || y === Y0 || y === Y1;
    if (edge) { base[y * S + x] = OUT; continue; }
    let v = (x <= X0 + 5 || y <= Y0 + 3) ? 0.85 : (x >= X1 - 5 || y >= Y1 - 4) ? 0.16 : 0.48;
    if (y >= 98 && y <= 102) v = y <= 100 ? 0.12 : 0.78;
    base[y * S + x] = R_NV[clamp((v * 7) | 0, 0, 7)];
  }
  // 2. Top illuminated blank header bar
  for (let y = 29; y <= 37; y++) for (let x = 46; x <= 117; x++) {
    base[y * S + x] = y === 29 ? OUT : y <= 32 ? SCR_HI : SCR_L;
  }
  // 3. Cyan touchscreen frame
  for (let y = 43; y <= 90; y++) for (let x = 46; x <= 93; x++) {
    const e = x === 46 || x === 93 || y === 43 || y === 90;
    base[y * S + x] = e ? OUT : y <= 46 ? SCR_HI : SCR_BG;
  }
  // 4. Brushed silver coin slot & card reader panel
  for (let y = 43; y <= 90; y++) for (let x = 99; x <= 119; x++) {
    const e = x === 99 || x === 119 || y === 43 || y === 90;
    base[y * S + x] = e ? OUT : R_SIL[clamp(((0.62 - (x - 99) / 28) * 7) | 0, 0, 7)];
  }
  for (let y = 51; y <= 63; y++) { base[y * S + 108] = SLOT; base[y * S + 109] = SLOT; }
  for (let x = 104; x <= 114; x++) { base[74 * S + x] = SLOT; base[75 * S + x] = SLOT; }
  // 5. Recessed bottom ticket dispenser tray
  for (let y = 110; y <= 130; y++) for (let x = 55; x <= 107; x++) {
    const e = x === 55 || x === 107 || y === 110 || y === 130;
    base[y * S + x] = e ? OUT : y <= 116 ? SLOT : R_NV[0];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const active = ((t / 6) | 0) % 6;
    data.set(base);

    // 2x3 blank touchscreen buttons lighting sequentially
    for (let i = 0; i < 6; i++) {
      const col = i % 2, row = (i / 2) | 0;
      const bx = 51 + col * 20, by = 50 + row * 12;
      const lit = i === active;
      for (let dy = 0; dy < 10; dy++) for (let dx = 0; dx < 17; dx++) {
        const e = dx === 0 || dy === 0 || dx === 16 || dy === 9;
        data[(by + dy) * S + bx + dx] = e ? (lit ? SCR_HI : OUT) : lit ? (dy <= 2 ? BTN_HI : BTN_ON) : BTN_OFF;
      }
    }
    // Indicator LED beside coin slot
    const led = (active & 1) === 0 ? BTN_ON : SCR_L;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) data[(82 + dy) * S + 109 + dx] = led;

    // Small white-and-ochre ticket peeking out & sliding back in
    const kt = (t + 16) % N;
    let outLen = 0;
    if (kt < 14) outLen = Math.round((kt / 14) * 13);
    else if (kt < 30) outLen = 13;
    else if (kt < 42) outLen = Math.round((1 - (kt - 30) / 12) * 13);
    if (outLen > 0) {
      for (let dy = 0; dy < outLen; dy++) for (let x = 70; x <= 92; x++) {
        const e = x === 70 || x === 92 || dy === outLen - 1;
        data[(115 + dy) * S + x] = e ? OUT : dy === 3 || dy === 4 ? TKT_T : dy === 0 ? TKT_S : TKT_W;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ticket_machine_hi;
},
function(){
const neon_signboard_hi = (() => {
  // ネオン看板 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT = hex("#0e0c16"), BG = hex("#100e1c");
  const MET_D = hex("#202230"), MET_M = hex("#3a3e52"), MET_H = hex("#666c86");
  const PNK_D = hex("#7a1a4e"), PNK_M = hex("#ee4298"), PNK_H = hex("#ffa8da"), PNK_W = hex("#fff0fa");
  const CY_D = hex("#186080"), CY_M = hex("#30cef2"), CY_H = hex("#92f4ff"), CY_W = hex("#f2ffff");

  const X0 = 18, X1 = 145, Y0 = 38, Y1 = 126;
  const base = new Uint32Array(S * S);

  // Mounting brackets at top (no wall!)
  for (const bx of [38, 116]) {
    for (let y = 24; y <= 38; y++) for (let dx = 0; dx < 10; dx++) {
      base[y * S + bx + dx] = (dx === 0 || dx === 9 || y === 24) ? OUT : dx <= 2 ? MET_H : dx >= 7 ? MET_D : MET_M;
    }
  }
  // Dark metal sign housing
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    const cxD = Math.min(x - X0, X1 - x), cyD = Math.min(y - Y0, Y1 - y);
    if (cxD < 2 && cyD < 2) continue;
    if (x === X0 || x === X1 || y === Y0 || y === Y1) { base[y * S + x] = OUT; continue; }
    const frame = x <= X0 + 6 || x >= X1 - 6 || y <= Y0 + 6 || y >= Y1 - 6;
    if (frame) base[y * S + x] = (y <= Y0 + 3 || x <= X0 + 3) ? MET_H : (y >= Y1 - 3 || x >= X1 - 3) ? MET_D : MET_M;
    else base[y * S + x] = BG;
  }

  // Precompute star outline distance map for fast frame rendering
  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = (i & 1) === 0 ? 26.0 : 11.0;
    starPts.push([54 + Math.cos(ang) * r, 82 + Math.sin(ang) * r]);
  }
  const starCore = [], starHalo = [];
  for (let y = Y0 + 7; y <= Y1 - 7; y++) for (let x = X0 + 7; x <= 86; x++) {
    let minD = 999;
    for (let i = 0; i < 10; i++) {
      const [ax, ay] = starPts[i], [bx, by] = starPts[(i + 1) % 10];
      const vx = bx - ax, vy = by - ay, u = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1);
      minD = Math.min(minD, Math.hypot(x - (ax + u * vx), y - (ay + u * vy)));
    }
    const idx = y * S + x;
    if (minD < 2.2) starCore.push(idx);
    else if (minD < 7.5) starHalo.push([idx, 1 - (minD - 2.2) / 5.3]);
  }

  // Precompute 3 right-pointing chevron arrows
  const chevrons = [91, 106, 121].map(bx => {
    const core = [], halo = [];
    for (let dy = -18; dy <= 18; dy++) {
      const cx = bx + (18 - Math.abs(dy)) * 0.56;
      const y = 82 + dy;
      for (let x = Math.floor(cx - 6); x <= Math.ceil(cx + 6); x++) {
        if (x < 84 || x > X1 - 7) continue;
        const d = Math.abs(x - cx);
        if (d < 2.1) core.push(y * S + x);
        else if (d < 5.8) halo.push([y * S + x, 1 - (d - 2.1) / 3.7]);
      }
    }
    return { core, halo };
  });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const starFlick = (t === 15 || t === 17) ? 0.35 : (t === 16 || t === 18) ? 1.25 : 1.0;
    const arrowWave = ((t / 4) | 0) % 4;
    data.set(base);

    // Pink star neon tube + dithered glow halo
    const sCore = starFlick < 0.5 ? PNK_D : starFlick > 1.1 ? PNK_W : PNK_H;
    for (let k = 0; k < starHalo.length; k++) {
      const [i, w] = starHalo[k];
      if (starFlick < 0.5) continue;
      const x = i % S, y = (i / S) | 0;
      const dit = BAYER[y & 3][x & 3] / 16;
      if (w * 0.85 * starFlick > dit) data[i] = w > 0.55 || starFlick > 1.1 ? PNK_M : PNK_D;
    }
    for (let k = 0; k < starCore.length; k++) data[starCore[k]] = sCore;

    // Three chasing cyan neon chevron arrows
    for (let c = 0; c < 3; c++) {
      const active = (arrowWave === c) || (arrowWave === 3 && c === 2);
      const trail = ((arrowWave - c + 4) % 4 === 1);
      const ch = chevrons[c];
      const coreCol = active ? CY_W : trail ? CY_H : CY_D;
      if (active || trail) {
        for (let k = 0; k < ch.halo.length; k++) {
          const [i, w] = ch.halo[k];
          const x = i % S, y = (i / S) | 0;
          const dit = BAYER[y & 3][x & 3] / 16;
          if (w * (active ? 0.88 : 0.48) > dit) data[i] = active ? CY_M : CY_D;
        }
      }
      for (let k = 0; k < ch.core.length; k++) data[ch.core[k]] = coreCol;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neon_signboard_hi;
},
function(){
const bicycle_rack_hi = (() => {
  // 駐輪ラック 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const R_ST = makeRamp(["#3e4658", "#68748c", "#95a2ba", "#c8d4e6", "#eef4fc", "#ffffff"], 12);
  const OUT = hex("#1a1e2a"), BASE_D = hex("#3e4454"), BASE_M = hex("#6c7486"), WHITE = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const pipeU = new Float32Array(S * S);
  pipeU.fill(-1);
  const pipeIdx = [];

  // Bolted oval anchor foot plates
  const feet = [26, 63, 100, 137];
  for (let f = 0; f < feet.length; f++) {
    const fx = feet[f], fy = Math.round(112 - (f / 3) * 10);
    for (let dy = -4; dy <= 5; dy++) for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx / 8.2, dy / 4.8);
      if (d > 1.05) continue;
      base[(fy + dy + 2) * S + fx + dx] = (d > 0.78 || dy === 5) ? OUT : dy <= 0 ? R_ST[9] : BASE_M;
    }
    base[(fy + 2) * S + fx - 4] = BASE_D; base[(fy + 2) * S + fx + 4] = BASE_D;
  }

  // Smooth 3-arch tubular chrome wave rack
  const pipeOcc = new Uint8Array(S * S);
  const pipeCol = new Uint32Array(S * S);
  const R = 4.6;
  for (let s = 0; s <= 480; s++) {
    const u = s / 480;
    const cx = 26 + u * 111;
    const baseLine = 112 - u * 10;
    const cy = baseLine - Math.pow(Math.abs(Math.sin(u * Math.PI * 3)), 0.72) * 56;
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist > R) continue;
      const x = Math.round(cx + dx), y = Math.round(cy + dy), i = y * S + x;
      pipeOcc[i] = 1;
      const lit = clamp(0.62 - (dy / R) * 0.56 - (dx / R) * 0.22, 0, 1);
      pipeCol[i] = R_ST[clamp((lit * 10) | 0, 0, 10)];
      pipeU[i] = u;
    }
  }
  for (let y = 30; y < 130; y++) for (let x = 14; x < 150; x++) {
    const i = y * S + x;
    if (pipeOcc[i]) {
      base[i] = pipeCol[i];
      if (pipeOcc[i - 1] && pipeOcc[i + 1] && pipeOcc[i - S] && pipeOcc[i + S]) pipeIdx.push(i);
    } else if (pipeOcc[i - 1] || pipeOcc[i + 1] || pipeOcc[i - S] || pipeOcc[i + S]) {
      base[i] = OUT;
    }
  }
  const pLen = pipeIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t < 24 ? t / 24 : (48 - t) / 24;
    const sheenU = p * 1.15 - 0.08;
    data.set(base);

    // Ping-pong specular highlight gliding along chrome hoops
    for (let k = 0; k < pLen; k++) {
      const i = pipeIdx[k];
      const du = Math.abs(pipeU[i] - sheenU);
      if (du < 0.068) data[i] = WHITE;
      else if (du < 0.115) data[i] = R_ST[10];
    }

    // Crisp sparkle at middle hoop apex
    if (Math.abs(sheenU - 0.5) < 0.08) {
      for (let i = -6; i <= 6; i++) { plot(82 + i, 51, WHITE); plot(82, 51 + i, WHITE); }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bicycle_rack_hi;
},
function(){
const coin_locker_hi = (() => {
  // コインロッカー 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const R_BODY = makeRamp(["#38465c", "#586b86", "#7a92b2", "#9eb6d4"], 8);
  const R_DOOR = makeRamp(["#465872", "#687fa0", "#8aa4c6", "#b6cde6"], 8);
  const OUT = hex("#141a26"), DARK_IN = hex("#121620");
  const LOCK_D = hex("#565c6c"), LOCK_H = hex("#d8e0ee"), GOLD = hex("#f8d45c"), WHITE = hex("#ffffff");

  const X0 = 26, X1 = 137, Y0 = 24, Y1 = 138;
  const dw = 31, dh = 32;
  const base = new Uint32Array(S * S);

  // Outer steel cabinet body
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    const edge = x === X0 || x === X1 || y === Y0 || y === Y1;
    if (edge) { base[y * S + x] = OUT; continue; }
    base[y * S + x] = (y <= Y0 + 3 || x <= X0 + 3) ? R_BODY[7] : (y >= Y1 - 4) ? R_BODY[0] : R_BODY[4];
  }

  // Paint 8 static closed locker doors (skip center 1,1 for animation)
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    if (r === 1 && c === 1) continue;
    const dx0 = X0 + 5 + c * 35, dy0 = Y0 + 5 + r * 36;
    for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) {
      const x = dx0 + dx, y = dy0 + dy;
      if (dx === 0 || dy === 0 || dx === dw - 1 || dy === dh - 1) base[y * S + x] = OUT;
      else if (dx <= 2 || dy <= 2) base[y * S + x] = R_DOOR[7];
      else if (dx >= dw - 3 || dy >= dh - 3) base[y * S + x] = R_DOOR[1];
      else base[y * S + x] = R_DOOR[4];
    }
    // Bottom louver slits
    for (const ly of [dy0 + 22, dy0 + 26]) {
      for (let x = dx0 + 7; x <= dx0 + 22; x++) { base[ly * S + x] = R_BODY[0]; base[(ly + 1) * S + x] = R_DOOR[6]; }
    }
    // Blank nameplate bezel
    for (let x = dx0 + 7; x <= dx0 + 21; x++) {
      base[(dy0 + 6) * S + x] = R_BODY[7]; base[(dy0 + 7) * S + x] = R_BODY[7]; base[(dy0 + 8) * S + x] = R_BODY[2];
    }
    // Brass coin lock plate (zero text/numbers!)
    for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 5; dx++) {
      base[(dy0 + 13 + dy) * S + dx0 + 21 + dx] = (dx === 0 || dy === 0) ? LOCK_H : LOCK_D;
    }
    base[(dy0 + 15) * S + dx0 + 23] = GOLD; base[(dy0 + 16) * S + dx0 + 23] = GOLD;
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const kt = (t + 16) % N;
    let openAmt = 0;
    if (kt < 10) openAmt = kt / 10;
    else if (kt < 28) openAmt = 1.0;
    else if (kt < 38) openAmt = 1 - (kt - 28) / 10;

    data.set(base);

    const dx0 = X0 + 5 + 35, dy0 = Y0 + 5 + 36;
    if (openAmt > 0.04) {
      // Dark interior cubby behind swinging door
      for (let y = dy0; y < dy0 + dh; y++) for (let x = dx0; x < dx0 + dw; x++) {
        plot(x, y, (x === dx0 || y === dy0 || x === dx0 + dw - 1 || y === dy0 + dh - 1) ? OUT : DARK_IN);
      }
      // Subtle floor/wall shelf depth inside cubby
      for (let x = dx0 + 1; x < dx0 + dw - 1; x++) plot(x, dy0 + dh - 5, R_BODY[0]);
      // Hinged door swung ajar
      const projW = Math.max(7, Math.round(dw * (1 - openAmt * 0.62)));
      for (let i = 0; i < projW; i++) {
        const u = i / projW;
        const topShift = Math.round(u * openAmt * 5.5);
        const botShift = Math.round(u * openAmt * 3.5);
        const yA = dy0 - topShift, yB = dy0 + dh - 1 + botShift;
        for (let y = yA; y <= yB; y++) {
          const e = i === 0 || i === projW - 1 || y === yA || y === yB;
          plot(dx0 + i, y, e ? OUT : i <= 2 ? R_DOOR[7] : R_DOOR[4]);
        }
      }
      // Gleaming keyhole sparkle on ajar door
      const kx = dx0 + projW - 4, ky = dy0 + 15;
      plot(kx, ky, kt >= 14 && kt <= 24 ? WHITE : GOLD);
      plot(kx, ky + 1, GOLD);
      if (kt >= 16 && kt <= 22) {
        const r = kt === 19 ? 5 : 3;
        for (let j = -r; j <= r; j++) { plot(kx + j, ky, WHITE); plot(kx, ky + j, WHITE); }
      }
    } else {
      // Closed center door
      for (let dy = 0; dy < dh; dy++) for (let dx = 0; dx < dw; dx++) {
        const x = dx0 + dx, y = dy0 + dy;
        if (dx === 0 || dy === 0 || dx === dw - 1 || dy === dh - 1) plot(x, y, OUT);
        else if (dx <= 2 || dy <= 2) plot(x, y, R_DOOR[7]);
        else if (dx >= dw - 3 || dy >= dh - 3) plot(x, y, R_DOOR[1]);
        else plot(x, y, R_DOOR[4]);
      }
      for (const ly of [dy0 + 22, dy0 + 26]) for (let x = dx0 + 7; x <= dx0 + 22; x++) {
        plot(x, ly, R_BODY[0]); plot(x, ly + 1, R_DOOR[6]);
      }
      for (let x = dx0 + 7; x <= dx0 + 21; x++) {
        plot(x, dy0 + 6, R_BODY[7]); plot(x, dy0 + 7, R_BODY[7]); plot(x, dy0 + 8, R_BODY[2]);
      }
      for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 5; dx++) {
        plot(dx0 + 21 + dx, dy0 + 13 + dy, (dx === 0 || dy === 0) ? LOCK_H : LOCK_D);
      }
      plot(dx0 + 23, dy0 + 15, GOLD); plot(dx0 + 23, dy0 + 16, GOLD);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coin_locker_hi;
},
function(){
const information_kiosk_hi = (() => {
  // 街角の案内板 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixRGB(c, r2, g2, b2, amt) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((r + (r2 - r) * amt + 0.5) | 0) | (((g + (g2 - g) * amt + 0.5) | 0) << 8) | (((b + (b2 - b) * amt + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      const a = cs[j], b = cs[j + 1];
      out[i] = mixRGB(a, b & 255, (b >> 8) & 255, (b >> 16) & 255, f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const R_SIL = makeRamp(["#5c6678", "#8894a8", "#b4c0d2", "#dce4f0"], 8);
  const OUT = hex("#161a24"), FRAME_D = hex("#2e3644");
  const MAP_BG = hex("#eef0e2"), PARK = hex("#7ac670"), PARK_D = hex("#4c964a");
  const RIVER = hex("#58b2e8"), RIVER_H = hex("#a4dcf8"), ROAD = hex("#fcf8d4");
  const BLK_BL = hex("#c4cedc"), BLK_PK = hex("#eeb8bc");
  const PIN_R = hex("#ec3034"), PIN_D = hex("#8c3034"), PIN_HI = hex("#ffc4ba"), WHITE = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const mapIdx = [];

  // Twin silver steel support legs
  for (const lx of [38, 116]) {
    for (let y = 102; y <= 138; y++) for (let dx = 0; dx < 10; dx++) {
      const e = dx === 0 || dx === 9 || y === 138;
      base[y * S + lx + dx] = e ? OUT : R_SIL[clamp(((0.76 - dx / 12) * 7) | 0, 0, 7)];
    }
    for (let dx = -3; dx <= 12; dx++) {
      base[138 * S + lx + dx] = OUT;
      base[136 * S + lx + dx] = (dx === -3 || dx === 12) ? OUT : R_SIL[4];
      base[137 * S + lx + dx] = (dx === -3 || dx === 12) ? OUT : R_SIL[3];
    }
  }

  // Wide horizontal glass-framed city map board (x=18..145, y=28..104)
  for (let y = 28; y <= 104; y++) for (let x = 18; x <= 145; x++) {
    const cxD = Math.min(x - 18, 145 - x), cyD = Math.min(y - 28, 104 - y);
    if (cxD < 2 && cyD < 2) continue;
    const i = y * S + x;
    if (x === 18 || x === 145 || y === 28 || y === 104) { base[i] = OUT; continue; }
    if (x <= 24 || x >= 139 || y <= 34 || y >= 98) {
      base[i] = (y <= 31 || x <= 21) ? R_SIL[7] : (y >= 101 || x >= 142) ? R_SIL[1] : R_SIL[4];
      continue;
    }
    if (x <= 26 || x >= 137 || y <= 36 || y >= 96) { base[i] = FRAME_D; continue; }

    mapIdx.push(i);
    let c = MAP_BG;
    const rivX = 112 + Math.sin(y * 0.068) * 7.5;
    if (Math.abs(x - rivX) < 6.4) {
      c = Math.abs(x - rivX + 2.2) < 1.5 ? RIVER_H : RIVER;
    } else if (x >= 32 && x <= 63 && y >= 41 && y <= 65) {
      c = ((Math.sin(x * 0.4) * Math.cos(y * 0.4)) > 0.45) ? PARK_D : PARK;
    } else if (x >= 72 && x <= 99 && y >= 41 && y <= 58) c = BLK_PK;
    else if (x >= 32 && x <= 61 && y >= 74 && y <= 92) c = BLK_BL;
    else if (x >= 72 && x <= 99 && y >= 71 && y <= 92) c = BLK_BL;
    else if (x >= 122 && x <= 132 && y >= 44 && y <= 88) c = PARK;

    if ((y >= 65 && y <= 68) || (x >= 65 && x <= 68)) c = ROAD;
    base[i] = c;
  }

  const mLen = mapIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const blinkOn = (t % 16) < 9;
    const sheenPos = ((t + 12) % N) / N * 185 - 32;
    data.set(base);

    // Sweeping white glass glare crossing diagonally
    for (let k = 0; k < mLen; k++) {
      const i = mapIdx[k];
      const x = i % S, y = (i / S) | 0;
      const dp = (x - 18) + (y - 28) * 0.72 - sheenPos;
      if (Math.abs(dp) < 5.6) data[i] = WHITE;
      else if (Math.abs(dp - 10.5) < 2.6) data[i] = mixRGB(data[i], 255, 255, 255, 0.45);
    }

    // Flashing red "you are here" pin lamp at crossroads (x=67, y=67)
    const px = 67, py = 67;
    if (blinkOn) {
      for (let a = 0; a < 32; a++) {
        const ang = (a / 32) * Math.PI * 2;
        plot(Math.round(px + Math.cos(ang) * 8.5), Math.round(py + Math.sin(ang) * 8.5), PIN_HI);
      }
    }
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.2) plot(px + dx, py + dy, d > 4.6 ? OUT : blinkOn ? (dx < -1 && dy < -1 ? WHITE : PIN_R) : PIN_D);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return information_kiosk_hi;
},
function(){
const park_clock_hi = (() => {
  // 公園の柱時計 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const R_GRN = makeRamp(["#122e1e", "#204e32", "#34784d", "#56a06e"], 8);
  const R_GLD = makeRamp(["#7a5014", "#b47c22", "#e0ae36", "#ffe476", "#fff8c8"], 10);
  const OUT = hex("#101a14"), FACE = hex("#fcfaf0"), FACE_S = hex("#d2d6de"), HAND = hex("#181a24"), WHITE = hex("#ffffff");
  const cx = 82, cy = 53;

  const base = new Uint32Array(S * S);
  const rimIdx = [], rimAng = [];

  // Ornate hunter-green column & flared pedestal (y=83..143)
  for (let y = 83; y <= 143; y++) {
    let hw = 5;
    if (y <= 88) hw = 10;
    else if (y >= 111 && y <= 114) hw = 8;
    else if (y >= 131 && y <= 136) hw = 12;
    else if (y >= 137) hw = 17;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const e = x === cx - hw || x === cx + hw || y === 143;
      if (e) { base[y * S + x] = OUT; continue; }
      const cyl = Math.cos(((x - cx) / (hw + 0.5)) * Math.PI * 0.5);
      const isGold = y === 85 || y === 86 || y === 112 || y === 113;
      const lit = clamp(0.32 + cyl * 0.52 - (x - cx) / (hw * 2.2), 0, 1);
      base[y * S + x] = isGold ? R_GLD[clamp((lit * 8) | 0, 0, 8)] : R_GRN[clamp((lit * 7) | 0, 0, 7)];
    }
  }
  // Decorative top gold finial spire (y=17..23)
  for (let y = 17; y <= 23; y++) {
    const hw = y <= 18 ? 1 : y <= 21 ? 3 : 5;
    for (let dx = -hw; dx <= hw; dx++) {
      base[y * S + cx + dx] = (Math.abs(dx) === hw || y === 17) ? OUT : R_GLD[dx < 0 ? 8 : 5];
    }
  }
  // Round brass bezel & white dial (NO digits!)
  for (let dy = -32; dy <= 32; dy++) for (let dx = -32; dx <= 32; dx++) {
    const r = Math.hypot(dx, dy);
    if (r > 31.8) continue;
    const i = (cy + dy) * S + (cx + dx);
    if (r > 28.5 || (r <= 22.8 && r > 21.0)) base[i] = OUT;
    else if (r > 22.8) {
      const lit = clamp(0.56 - dx / 44 - dy / 40, 0, 1);
      base[i] = R_GLD[clamp((lit * 9) | 0, 0, 9)];
      if (dy < 0) { rimIdx.push(i); rimAng.push(Math.atan2(dy, dx)); }
    } else {
      const sh = (dx > 5 && dy > 5) || r > 18.8;
      base[i] = sh && (dy > 0 || dx > 0) ? FACE_S : FACE;
    }
  }
  // 12 non-numeric tick marks
  for (let m = 0; m < 12; m++) {
    const ang = (m / 12) * Math.PI * 2;
    const rIn = m % 3 === 0 ? 14.8 : 16.5;
    for (let rr = rIn; rr <= 19.0; rr += 0.6) {
      const x = Math.round(cx + Math.cos(ang) * rr), y = Math.round(cy + Math.sin(ang) * rr);
      base[y * S + x] = m % 3 === 0 ? HAND : R_GRN[1];
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }
  function drawHand(ang, len, thick) {
    const steps = Math.ceil(len * 2);
    for (let s = 0; s <= steps; s++) {
      const r = (s / steps) * len;
      const hx = Math.round(cx + Math.cos(ang) * r), hy = Math.round(cy + Math.sin(ang) * r);
      for (let dy = -thick; dy <= thick; dy++) for (let dx = -thick; dx <= thick; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= thick) plot(hx + dx, hy + dy, HAND);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = t < 24 ? (t / 6) | 0 : ((48 - t) / 6) | 0;
    const minAng = -Math.PI / 2 + 0.35 + step * 0.22;
    const hrAng = -Math.PI / 2 - 1.05;
    const sheenAng = -Math.PI * 0.8 + ((t + 10) % N) / N * 1.4;
    data.set(base);

    // Moving glossy sheen across upper gold bezel
    for (let k = 0; k < rimIdx.length; k++) {
      if (Math.abs(rimAng[k] - sheenAng) < 0.38) data[rimIdx[k]] = WHITE;
    }

    drawHand(hrAng, 11.0, 1);
    drawHand(minAng, 16.5, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) plot(cx + dx, cy + dy, R_GLD[1]);
    }

    // Crisp sparkle on upper gold bezel
    if (t >= 18 && t <= 26) {
      const r = t >= 20 && t <= 24 ? 5 : 2;
      for (let i = -r; i <= r; i++) { plot(cx - 12 + i, cy - 23, WHITE); plot(cx - 12, cy - 23 + i, WHITE); }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_clock_hi;
},
function(){
const drain_grate_hi = (() => {
  // 側溝のグレーチング 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const R_CON = makeRamp(["#4e505a", "#6e707a", "#8c8e98", "#abaeb8"], 8);
  const R_MET = makeRamp(["#3e4452", "#6a7284", "#98a2b6", "#c6d0e2", "#ffffff"], 10);
  const OUT = hex("#14161e"), PIT_D = hex("#0e121c"), PIT_M = hex("#1a2636");
  const WAT_D = hex("#2e88bc"), WAT_L = hex("#88def8"), WHITE = hex("#f4fcff");

  const X0 = 16, X1 = 147, TY0 = 48, TY1 = 102, SY1 = 116;
  const base = new Uint32Array(S * S);
  const barIdx = [], streamIdx = [];

  for (let y = TY0; y <= SY1; y++) for (let x = X0; x <= X1; x++) {
    const cxD = Math.min(x - X0, X1 - x), cyD = Math.min(y - TY0, SY1 - y);
    if (cxD < 2 && cyD < 2) continue;
    const i = y * S + x;
    if (x === X0 || x === X1 || y === TY0 || y === SY1) { base[i] = OUT; continue; }
    if (y > TY1) {
      const dy = y - TY1;
      base[i] = dy <= 2 || dy >= 12 ? R_CON[0] : R_CON[clamp(((0.58 - dy / 20) * 7) | 0, 0, 7)];
      continue;
    }
    const inRim = x <= X0 + 7 || x >= X1 - 7 || y <= TY0 + 6 || y >= TY1 - 6;
    if (inRim) {
      const n = (hash2(x, y) - 0.5) * 0.2;
      const lit = (y <= TY0 + 3 || x <= X0 + 3) ? 0.85 : y >= TY1 - 3 ? 0.22 : 0.52 + n;
      base[i] = R_CON[clamp((lit * 7) | 0, 0, 7)];
      continue;
    }
    const ix = x - (X0 + 8), iy = y - (TY0 + 7);
    const vBar = (ix % 10) <= 2;
    const hBar = iy <= 2 || iy >= 37 || (iy >= 19 && iy <= 21);
    if (vBar || hBar) {
      const edge = (ix % 10 === 0 && !hBar) || iy === 21;
      base[i] = edge ? R_MET[6] : (iy >= 19 && iy <= 21) ? R_MET[1] : R_MET[4];
      barIdx.push(i);
    } else {
      const isStream = ((ix % 10) === 5 || (ix % 10) === 6) || ((ix % 20) === 4);
      base[i] = iy < 10 ? PIT_D : PIT_M;
      if (isStream) streamIdx.push(i);
    }
  }

  const bLen = barIdx.length, sLen = streamIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const flowOff = Math.round((t / N) * 48);
    const sheenX = 20 + ((t + 12) % N) / N * 144;
    data.set(base);

    // Clear thin rainwater streaks pouring into storm trough gaps
    for (let k = 0; k < sLen; k++) {
      const i = streamIdx[k];
      const y = (i / S) | 0;
      const st = (y + flowOff) % 14;
      if (st <= 1) data[i] = WHITE;
      else if (st <= 6) data[i] = WAT_L;
      else if (st <= 10) data[i] = WAT_D;
    }

    // Wet metallic sheen sliding along grate bars
    for (let k = 0; k < bLen; k++) {
      const i = barIdx[k];
      const d = Math.abs((i % S) - sheenX);
      if (d < 13) data[i] = d < 5 ? WHITE : R_MET[7];
    }

    // Occasional bright raindrop splash on top grate edge
    const spX = 40 + (t * 17) % 84;
    if (t % 4 < 2) {
      const spY = TY0 + 7 + (t % 9);
      plot(spX, spY, WHITE); plot(spX + 1, spY, WHITE); plot(spX, spY - 1, WAT_L);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drain_grate_hi;
}
]);
