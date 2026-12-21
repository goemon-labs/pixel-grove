window.pixelBatch("2031-hi",[
function(){
const walkietalkie_hi = (() => {
  // トランシーバー　12fps・54コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_YEL = makeRamp(["#7a3a14", "#b85c12", "#e88b16", "#ffc229", "#ffea70"], 12);
  const R_BLK = makeRamp(["#171522", "#2b283b", "#46435f", "#737394", "#a9b6d4"], 10);
  const R_LCD = makeRamp(["#12312a", "#1f5343", "#367f58", "#65b56c"], 8);
  const OUT_D = hex("#141220"), OUT_M = hex("#362b30"), OUT_L = hex("#6b5c42");
  const LED_OFF = hex("#63182a"), LED_ON = hex("#ff3c4c"), LED_HI = hex("#ffb8b0"), BAR = hex("#d8ff72"), WHITE = hex("#fffcf5");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }
  function fillRR(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(0, x0 + r - x, x - (x1 - r)), dy = Math.max(0, y0 + r - y, y - (y1 - r));
      if (Math.hypot(dx, dy) <= r) put(x, y, fn(x, y));
    }
  }

  // Tall black rubber antenna (left top)
  fillRR(54, 14, 65, 62, 5, (x, y) => {
    const u = (x - 59.5) / 5.5;
    const cyl = clamp(0.75 - Math.abs(u + 0.35) * 0.65, 0.1, 1);
    const rib = y > 48 && (y % 4 === 0) ? -0.18 : 0;
    return shade(R_BLK, clamp(cyl + rib, 0.08, 0.96), BAYER[y & 3][x & 3] / 16);
  });
  // Right ribbed rotary volume knob
  fillRR(90, 38, 107, 56, 3, (x, y) => {
    const grip = ((x & 3) === 0) ? -0.22 : 0.08;
    return shade(R_BLK, clamp(0.55 - (x - 95) / 22 + grip, 0.1, 0.95), BAYER[y & 3][x & 3] / 16);
  });
  // Rugged top black rubber shoulder cap
  fillRR(46, 52, 118, 68, 6, (x, y) => shade(R_BLK, clamp(0.52 - (y - 52) / 30 - (x > 100 ? 0.15 : 0), 0.1, 0.92), BAYER[y & 3][x & 3] / 16));
  // Sturdy bright yellow main body housing with black rubber bumper sides
  fillRR(44, 62, 120, 144, 10, (x, y) => {
    const dit = BAYER[y & 3][x & 3] / 16;
    const sideGrip = x < 50 || x > 114;
    if (sideGrip && y > 78 && y < 134) {
      const notch = (y % 6 === 0) ? -0.22 : 0.08;
      return shade(R_BLK, clamp(0.38 + (x < 50 ? 0.15 : -0.12) + notch, 0.05, 0.85), dit);
    }
    const bevel = x < 54 || y < 68 ? 0.22 : x > 108 || y > 136 ? -0.22 : 0;
    return shade(R_YEL, clamp(0.58 + bevel - (x - 44) / 200, 0.08, 0.98), dit);
  });
  // Recessed LCD bezel & green monochrome screen (no text!)
  fillRR(54, 72, 110, 100, 4, (x, y) => shade(R_BLK, y < 76 ? 0.15 : y > 96 ? 0.65 : 0.30, 0.5));
  fillRR(58, 76, 106, 95, 2, (x, y) => shade(R_LCD, clamp(0.38 + (95 - y) / 45 - (x > 96 ? 0.12 : 0), 0.1, 0.92), BAYER[y & 3][x & 3] / 16));
  // Red transmit LED socket above bezel
  fillRR(77, 63, 87, 69, 2, () => LED_OFF);
  // Horizontal black speaker grille slots (lower front)
  for (let row = 0; row < 5; row++) {
    const sy = 107 + row * 6;
    fillRR(56, sy, 108, sy + 3, 1, (x, y) => y === sy ? R_BLK[0] : y === sy + 3 ? R_BLK[5] : R_BLK[1]);
  }

  const radioSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { radioSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      radioSp[i] = occ[i - S] && !occ[i + S] || y > 130 ? OUT_D : y < 60 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 54;
    const send = pulse(t, 7, 11, 35, 40);
    // Left side PTT push-to-talk button sliding inward!
    const px = 36 + Math.round(send * 5);
    for (let y = 76; y <= 104; y++) for (let x = px; x <= 46; x++) {
      const border = x === px || y === 76 || y === 104;
      const rib = (y % 5 === 0);
      plot(x, y, border ? OUT_D : rib ? R_BLK[1] : R_BLK[5]);
    }
    for (let i = 0; i < S * S; i++) if (radioSp[i]) data[i] = radioSp[i];
    if (send > 0.65) {
      // Glowing red transmit LED!
      for (let y = 63; y <= 69; y++) for (let x = 77; x <= 87; x++) plot(x, y, y < 66 && x > 79 && x < 85 ? LED_HI : LED_ON);
      plot(81, 64, WHITE); plot(82, 64, WHITE);
      // Animated green-yellow audio signal meter bars inside LCD screen
      const levels = [2, 4, 5, 3, 2, 4];
      const nBars = levels[Math.floor(t / 2) % 6];
      for (let i = 0; i < nBars; i++) {
        const bx = 63 + i * 7;
        const h = (i + 1) * 3;
        for (let y = 92 - h; y <= 92; y++) for (let x = bx; x <= bx + 4; x++) plot(x, y, BAR);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return walkietalkie_hi;
},
function(){
const flipphone_hi = (() => {
  // 折りたたみ携帯電話　12fps・72コマ
  const S = 160;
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
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_RED = makeRamp(["#521226", "#8c162e", "#c9213c", "#f03d52", "#ff848a", "#ffd0d0"], 12);
  const R_METAL = makeRamp(["#282438", "#4e4c6b", "#828da8", "#bccbe0", "#f0f7ff"], 10);
  const R_LCD_OFF = makeRamp(["#1b192a", "#2d2d44", "#464b68", "#6f7b9e"], 8);
  const R_LCD_ON = makeRamp(["#1355b0", "#228be8", "#5ccaff", "#c2f7ff", "#fffef8"], 10);
  const OUT_D = hex("#22121e"), OUT_M = hex("#58182e"), OUT_L = hex("#992d48");
  const CALL_G = hex("#47cc57"), CALL_R = hex("#f0404c"), KEY_GLOW = hex("#d8ffff");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Helper to fill rounded rectangle into given buffer + occ
  function fillRR(buf, occ, x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(0, x0 + r - x, x - (x1 - r)), dy = Math.max(0, y0 + r - y, y - (y1 - r));
      if (Math.hypot(dx, dy) <= r) { buf[y * S + x] = fn(x, y); occ[y * S + x] = 1; }
    }
  }
  function outline(buf, occ) {
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = occ[i - S] && !occ[i + S] ? OUT_D : y < 56 ? OUT_L : OUT_M;
    }
    return out;
  }

  // 1. Lower keypad deck (y=80..146)
  const bBuf = new Uint32Array(S * S), bOcc = new Uint8Array(S * S);
  fillRR(bBuf, bOcc, 48, 80, 112, 146, 11, (x, y) => {
    const dit = BAYER[y & 3][x & 3] / 16;
    const edge = x < 54 || y < 86 ? 0.16 : x > 106 || y > 138 ? -0.18 : 0;
    return shade(R_RED, clamp(0.54 + edge, 0.08, 0.96), dit);
  });
  // Circular metallic D-pad ring + center button
  for (let y = 86; y <= 108; y++) for (let x = 68; x <= 92; x++) {
    const d = Math.hypot(x - 80, y - 97);
    if (d <= 10.5) bBuf[y * S + x] = d > 9.0 ? OUT_M : d < 4.5 ? shade(R_METAL, 0.35 + (97 - y) * 0.08, 0.5) : shade(R_METAL, 0.65 - (y - 86) * 0.03, 0.5);
  }
  // Green & red call buttons flanking D-pad
  fillRR(bBuf, bOcc, 55, 96, 66, 102, 2, (x, y) => y < 99 ? mix(CALL_G, KEY_GLOW, 0.25) : CALL_G);
  fillRR(bBuf, bOcc, 94, 96, 105, 102, 2, (x, y) => y < 99 ? mix(CALL_R, KEY_GLOW, 0.25) : CALL_R);
  // 12 blank glossy keys (4 rows × 3 cols, no digits!)
  const keyRects = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const kx = 54 + c * 18, ky = 111 + r * 8;
    keyRects.push([kx, ky]);
    fillRR(bBuf, bOcc, kx, ky, kx + 14, ky + 5, 2, (x, y) => shade(R_METAL, y === ky ? 0.85 : y === ky + 5 ? 0.28 : 0.60, 0.5));
  }
  const baseSp = outline(bBuf, bOcc);

  // 2. Upper flip lid with recessed LCD display (y=14..78)
  const tBuf = new Uint32Array(S * S), tOcc = new Uint8Array(S * S);
  fillRR(tBuf, tOcc, 50, 14, 110, 78, 11, (x, y) => {
    const dit = BAYER[y & 3][x & 3] / 16;
    const edge = x < 56 || y < 20 ? 0.20 : x > 104 ? -0.18 : 0;
    return shade(R_RED, clamp(0.58 + edge, 0.1, 0.98), dit);
  });
  // Speaker earpiece slit
  fillRR(tBuf, tOcc, 72, 20, 88, 23, 1, () => OUT_D);
  // Screen outer bezel & dark off screen
  fillRR(tBuf, tOcc, 56, 27, 104, 69, 4, (x, y) => shade(R_METAL, y < 30 ? 0.2 : y > 66 ? 0.7 : 0.35, 0.5));
  fillRR(tBuf, tOcc, 60, 31, 100, 65, 2, (x, y) => {
    const diag = Math.abs((x - 60) + (y - 31) - 24) < 6;
    return shade(R_LCD_OFF, clamp(0.28 + (diag ? 0.42 : 0) + (65 - y) / 90, 0.1, 0.96), BAYER[y & 3][x & 3] / 16);
  });
  const topSp = outline(tBuf, tOcc);

  // 3. Central cylindrical silver/red hinge barrel (y=74..86)
  const hBuf = new Uint32Array(S * S), hOcc = new Uint8Array(S * S);
  fillRR(hBuf, hOcc, 52, 75, 108, 84, 4, (x, y) => {
    const metal = (x >= 59 && x <= 64) || (x >= 96 && x <= 101);
    const cyl = 1 - Math.abs(y - 78) / 5.5;
    return shade(metal ? R_METAL : R_RED, clamp(0.25 + cyl * 0.65, 0.08, 0.98), 0.5);
  });
  const hingeSp = outline(hBuf, hOcc);

  function blit(src) { for (let i = 0; i < S * S; i++) if (src[i]) data[i] = src[i]; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const fold = pulse(t, 6, 24, 29, 45);
    const sy = 1 - 0.66 * fold;
    blit(baseSp);
    // Scaled vertical upper lid hinged at y=79!
    const dh = Math.max(6, Math.round(66 * sy));
    const yTop = 79 - dh;
    for (let j = 0; j < dh; j++) {
      const sj = 13 + Math.min(65, Math.round(j / sy));
      const srow = sj * S, drow = (yTop + j) * S;
      for (let x = 46; x <= 114; x++) {
        const c = topSp[srow + x];
        if (c) data[drow + x] = c;
      }
    }
    blit(hingeSp);
    // Backlight glow when fully reopened!
    if (t >= 45 && t < 69) {
      for (let y = 31; y <= 65; y++) for (let x = 60; x <= 100; x++) {
        const diag = Math.abs((x - 60) + (y - 31) - 24) < 5;
        data[y * S + x] = shade(R_LCD_ON, clamp(0.32 + (diag ? 0.52 : 0) + (65 - y) / 70, 0.1, 1.0), BAYER[y & 3][x & 3] / 16);
      }
      // Sequentially illuminated blank cyan keys
      for (let r = 0; r < 4; r++) {
        if (t > 47 + r && t < 63 + r) {
          for (let c = 0; c < 3; c++) {
            const [kx, ky] = keyRects[r * 3 + c];
            for (let y = ky + 1; y <= ky + 4; y++) for (let x = kx + 2; x <= kx + 12; x++) data[y * S + x] = KEY_GLOW;
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flipphone_hi;
},
function(){
const simcard_hi = (() => {
  // SIMカード　12fps・66コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_CARD = makeRamp(["#8b96b5", "#bbc9e2", "#e1ebf8", "#f7faff", "#fffef8"], 10);
  const R_GOLD = makeRamp(["#6e3222", "#ab5c1a", "#de901c", "#ffc83b", "#ffeb82", "#fffbd0"], 12);
  const OUT_D = hex("#261c2e"), OUT_M = hex("#524d69"), OUT_L = hex("#8e9cba");
  const GROOVE = hex("#6b3622"), WHITE = hex("#ffffff"), CYAN_G = hex("#dff7ff");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  // Pearl-white SIM card rectangle (x=30..130, y=16..144) with diagonal clipped top-right corner!
  for (let y = 16; y <= 144; y++) for (let x = 30; x <= 130; x++) {
    // Chamfer cut on top-right corner: (x - 94) + (52 - y) > 0
    if (x > 94 && y < 52 && (x - 94) > (y - 16)) continue;
    const dx = Math.max(0, 36 - x, x - 124), dy = Math.max(0, 22 - y, y - 138);
    if (Math.hypot(dx, dy) > 6) continue;
    const idx = y * S + x; occ[idx] = 1;
    const dit = BAYER[y & 3][x & 3] / 16;
    const edge = (x < 35 || y < 21) ? 0.14 : (x > 125 || y > 139) ? -0.26 : 0;
    const sheen = Math.max(0, 1 - Math.abs((x + y) - 115) / 38) * 0.18;
    base[idx] = shade(R_CARD, clamp(0.68 + edge + sheen, 0.1, 1.0), dit);
  }

  // Prominent golden metallic contact pad (x=42..118, y=42..126) with clean rounded corners
  const padMask = new Uint8Array(S * S);
  for (let y = 42; y <= 126; y++) for (let x = 42; x <= 118; x++) {
    const dx = Math.max(0, 50 - x, x - 110), dy = Math.max(0, 50 - y, y - 118);
    if (Math.hypot(dx, dy) > 8) continue;
    const idx = y * S + x;
    const rOuter = Math.hypot(dx, dy);
    if (rOuter > 6.8) { base[idx] = GROOVE; continue; }
    // Subtle dark groove dividers separating 6 iconic SIM contact regions!
    const vLeft = Math.abs(x - 67) < 1.5;
    const vRight = Math.abs(x - 93) < 1.5;
    const hTop = Math.abs(y - 67) < 1.5 && (x < 67 || x > 93);
    const hMid = Math.abs(y - 84) < 1.5 && (x < 67 || x > 93);
    const hBot = Math.abs(y - 101) < 1.5 && (x < 67 || x > 93);
    const centerDiamond = Math.abs(Math.abs(x - 80) + Math.abs(y - 76) - 13) < 1.5 && x >= 67 && x <= 93;
    if (vLeft || vRight || hTop || hMid || hBot || centerDiamond) {
      base[idx] = GROOVE; continue;
    }
    padMask[idx] = 1;
    const dit = BAYER[y & 3][x & 3] / 16;
    const brush = Math.sin(x * 0.25 + y * 0.1) * 0.06;
    const bevel = (Math.abs(x - 67) < 3.5 || Math.abs(x - 93) < 3.5 || Math.abs(y - 67) < 3.2) ? 0.12 : 0;
    base[idx] = shade(R_GOLD, clamp(0.62 - (x + y - 140) * 0.004 + brush + bevel, 0.15, 0.96), dit);
  }

  const cardSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { cardSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      cardSp[i] = occ[i - S] && !occ[i + S] || x > 125 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(cardSp);
    const t = frame % 66;
    // Diagonal bright sheen ribbon sweeping smoothly across gold contact pads!
    const sweep = t * 2.8 - 10;
    for (let y = 42; y <= 126; y++) for (let x = 42; x <= 118; x++) {
      if (!padMask[y * S + x]) continue;
      const d = (x + y * 0.55) - sweep;
      if (d >= 0 && d <= 8) data[y * S + x] = d > 5.5 ? CYAN_G : WHITE;
    }
    // Crisp specular star glint on upper-left pad
    if (t >= 26 && t <= 34) {
      const r = Math.round(7.5 * pulse(t, 25, 29, 31, 35));
      for (let i = -r; i <= r; i++) { plot(56 + i, 56, WHITE); plot(56, 56 + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return simcard_hi;
},
function(){
const rammodule_hi = (() => {
  // メモリーモジュール　12fps・60コマ
  const S = 164;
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
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_PCB = makeRamp(["#0c332c", "#145740", "#1e8558", "#42bd76", "#9effb0"], 10);
  const R_CHIP = makeRamp(["#171926", "#2a2c40", "#454a63", "#707b96"], 8);
  const R_GOLD = makeRamp(["#7a3f1f", "#c97a26", "#f7bc35", "#fff085", "#fffdf0"], 10);
  const OUT_D = hex("#121524"), OUT_M = hex("#183e36"), OUT_L = hex("#2f7d58");
  const PIN_S = hex("#b4c5e0"), PULSE_L = hex("#a4ffba"), WHITE = hex("#fffdf5");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  // Horizontal green PCB card (x=14..150, y=48..116) with side mounting notches & bottom key notch!
  for (let y = 48; y <= 116; y++) for (let x = 14; x <= 150; x++) {
    // Semi-circular side retention notches
    if (Math.hypot(x - 14, y - 74) < 6.5 || Math.hypot(x - 150, y - 74) < 6.5) continue;
    // Keying notch along bottom edge near x=72
    if (y > 106 && Math.abs(x - 72) < 4) continue;
    const idx = y * S + x; occ[idx] = 1;
    const dit = BAYER[y & 3][x & 3] / 16;
    let col = shade(R_PCB, clamp(0.45 + (116 - y) / 140 - (x > 125 ? 0.1 : 0), 0.12, 0.72), dit);
    // Crisp gold-green top edge bevel & subtle silkscreen trace pattern
    if (y < 51) col = R_PCB[6];
    else if (y > 113) col = R_PCB[1];
    // Vertical fine PCB traces running from gold pins up to DRAM chips
    if (y >= 88 && y <= 104 && ((x - 18) % 4 === 0)) col = R_PCB[5];
    if (y >= 54 && y <= 60 && ((x - 20) % 6 === 0)) col = R_PCB[4];
    base[idx] = col;
  }
  // Row of 6 crisp dark DRAM memory chips with top/bottom silver solder pins
  const chipXs = [];
  for (let i = 0; i < 6; i++) {
    const cx0 = 24 + i * 20;
    chipXs.push(cx0 + 8);
    // Pins
    for (let px = cx0 + 2; px <= cx0 + 14; px += 3) {
      base[60 * S + px] = PIN_S; base[61 * S + px] = PIN_S;
      base[88 * S + px] = PIN_S; base[89 * S + px] = PIN_S;
    }
    for (let y = 62; y <= 87; y++) for (let x = cx0; x <= cx0 + 16; x++) {
      const border = x === cx0 || x === cx0 + 16 || y === 62 || y === 87;
      const spec = (x - cx0) < 5 && (y - 62) < 8 ? 0.16 : 0;
      base[y * S + x] = border ? OUT_D : shade(R_CHIP, clamp(0.32 + (87 - y) / 60 + spec, 0.08, 0.85), BAYER[y & 3][x & 3] / 16);
    }
  }
  // Tiny SMD capacitor array above chips
  for (let i = 0; i < 18; i++) {
    const mx = 22 + i * 7;
    base[55 * S + mx] = R_GOLD[4]; base[55 * S + mx + 1] = R_GOLD[4];
    base[56 * S + mx] = PIN_S; base[56 * S + mx + 1] = PIN_S;
  }
  // Bottom notched gold edge-connector fingers
  const pins = [];
  for (let x = 18; x <= 146; x += 4) {
    if (x >= 67 && x <= 77) continue;
    pins.push(x);
    for (let y = 105; y <= 115; y++) for (let dx = 0; dx < 2; dx++) {
      base[y * S + x + dx] = shade(R_GOLD, y < 109 ? 0.72 : 0.45, 0.5);
    }
  }

  const ramSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { ramSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      ramSp[i] = occ[i - S] && !occ[i + S] || y > 110 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  return function(frame = 0) {
    data.set(ramSp);
    const t = frame % 60;
    // Bright gleaming gold sweep across bottom connector pins
    const sx = t * 2.7;
    for (const px of pins) {
      if (Math.abs(px - sx) < 10) {
        for (let y = 105; y <= 115; y++) for (let dx = 0; dx < 2; dx++)
          data[y * S + px + dx] = Math.abs(px - sx) < 4 ? WHITE : R_GOLD[7];
      }
    }
    // Green-white data pulses shooting up traces into each DRAM chip!
    for (let j = 0; j < 6; j++) {
      const k = t - 6 - j * 6;
      if (k < 0 || k > 12) continue;
      const py = 104 - k;
      const px = chipXs[j];
      for (let dj = 0; dj < 3; dj++) for (let di = -1; di <= 1; di++) {
        data[(py - dj) * S + px + di] = dj === 0 ? WHITE : PULSE_L;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rammodule_hi;
},
function(){
const motherboard_hi = (() => {
  // マザーボード　12fps・54コマ
  const S = 160;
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
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_PCB = makeRamp(["#0f2438", "#124242", "#18665e", "#2d9272", "#6ee0a4"], 10);
  const R_METAL = makeRamp(["#2c2d42", "#515678", "#8393b4", "#bacce4", "#eef6ff"], 10);
  const R_GOLD = makeRamp(["#7a3f1f", "#c97a26", "#f7bc35", "#fff085"], 8);
  const OUT_D = hex("#141726"), OUT_M = hex("#1c3e48"), OUT_L = hex("#2e6e72");
  const LED_R = hex("#ff3c4d"), LED_Y = hex("#ffe869"), PULSE_L = hex("#a4ffcf"), WHITE = hex("#fffdf5");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }
  function fillRect(x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, fn(x, y));
  }

  // Main dark-teal PC motherboard slab (x=22..140, y=18..142)
  fillRect(22, 18, 140, 142, (x, y) => {
    const dit = BAYER[y & 3][x & 3] / 16;
    const border = x < 25 || x > 137 || y < 21 || y > 139;
    if (border) return R_PCB[0];
    // Gold mounting holes at 4 corners
    for (const [hx, hy] of [[29, 25], [133, 25], [29, 135], [133, 135]]) {
      const d = Math.hypot(x - hx, y - hy);
      if (d < 2.2) return OUT_D;
      if (d < 4.5) return R_GOLD[5];
    }
    // Fine teal copper trace grid radiating between socket & slots
    const tr = ((x % 8 === 0 && y > 35 && y < 130) || (y % 9 === 0 && x > 38 && x < 126)) ? 0.14 : 0;
    return shade(R_PCB, clamp(0.36 + (142 - y) / 280 + tr, 0.08, 0.72), dit);
  });
  // Left edge silver rear I/O metal port blocks
  for (const [y0, y1] of [[28, 48], [52, 72], [80, 102], [108, 128]]) {
    fillRect(16, y0, 34, y1, (x, y) => {
      const b = x === 16 || x === 34 || y === y0 || y === y1;
      return b ? OUT_D : shade(R_METAL, clamp(0.76 - (y - y0) / (y1 - y0) * 0.45, 0.12, 0.96), 0.5);
    });
  }
  // Prominent silver CPU socket square upper-center (x=54..96, y=38..80)
  fillRect(54, 38, 96, 80, (x, y) => {
    const frame = x < 59 || x > 91 || y < 43 || y > 75;
    if (frame) return shade(R_METAL, clamp(0.72 - (y - 38) / 80, 0.25, 0.96), 0.5);
    const pin = ((x + y) & 1) ? 0.08 : -0.06;
    return shade(R_METAL, clamp(0.45 + (80 - y) / 100 + pin, 0.15, 0.85), 0.5);
  });
  // Die sheen rectangle inside CPU socket
  fillRect(63, 47, 87, 71, (x, y) => shade(R_METAL, clamp(0.68 - Math.abs(x - y - 16) / 36, 0.3, 0.98), BAYER[y & 3][x & 3] / 16));
  // 4 vertical RAM DIMM slots right side (x=108..132, y=32..86)
  for (let i = 0; i < 4; i++) {
    const sx = 108 + i * 6;
    fillRect(sx, 32, sx + 3, 86, (x, y) => y < 37 || y > 81 ? R_GOLD[4] : (x === sx + 1 ? OUT_D : R_METAL[2]));
  }
  // Horizontal PCIe expansion slots lower section (blue & metallic)
  fillRect(44, 96, 102, 103, (x, y) => y === 99 || y === 100 ? OUT_D : hex("#42b8e8"));
  fillRect(44, 110, 102, 116, (x, y) => y === 113 ? OUT_D : R_METAL[5]);
  fillRect(44, 123, 102, 129, (x, y) => y === 126 ? OUT_D : R_METAL[4]);
  // Shiny round silver CMOS coin battery lower-right!
  for (let y = 98; y <= 122; y++) for (let x = 110; x <= 134; x++) {
    const d = Math.hypot(x - 122, y - 110);
    if (d > 11.5) continue;
    put(x, y, d > 10.2 ? OUT_D : shade(R_METAL, clamp(0.84 - Math.abs((x - 118) + (y - 106)) * 0.04, 0.25, 0.99), BAYER[y & 3][x & 3] / 16));
  }
  // Row of tiny cylindrical electrolytic capacitors left of CPU
  for (let r = 0; r < 4; r++) {
    const cy = 40 + r * 10;
    fillRect(41, cy, 48, cy + 7, (x, y) => {
      const d = Math.hypot(x - 44.5, y - cy - 3.5);
      return d > 3.6 ? R_PCB[1] : d < 2.0 ? R_METAL[8] : R_METAL[3];
    });
  }

  const moboSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { moboSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      moboSp[i] = occ[i - S] && !occ[i + S] || y > 134 ? OUT_D : y < 38 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  return function(frame = 0) {
    data.set(moboSp);
    const t = frame % 54;
    // Red onboard power status LED glowing near CPU socket
    if (t > 3 && t < 47) {
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) plot(48 + i, 86 + j, Math.hypot(i, j) < 1.3 ? WHITE : LED_R);
    }
    // Pulsing neon-mint data signals racing along PCB bus lines!
    for (let i = 0; i < 4; i++) {
      const k = t - 6 - i * 5;
      if (k < 0 || k >= 26) continue;
      const x = Math.min(106, 62 + i * 5 + Math.max(0, k - 2) * 2);
      const y = 80 + Math.min(10, k);
      for (let dx = 0; dx < 4; dx++) { plot(x + dx, y, k % 4 ? PULSE_L : WHITE); plot(x + dx, y + 1, PULSE_L); }
    }
    // Amber diagnostic blink near CMOS battery
    if (t > 25 && t < 38) {
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) plot(108 + i, 128 + j, LED_Y);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return motherboard_hi;
},
function(){
const networkswitch_hi = (() => {
  // スイッチングハブ　12fps・48コマ
  const S = 164;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_BLUE = makeRamp(["#192045", "#1f4388", "#2d6ec4", "#559be5", "#8cc4fa", "#dbf8ff"], 12);
  const R_GOLD = makeRamp(["#7a401d", "#ca8023", "#ffbd32", "#fff38b"], 6);
  const OUT_D = hex("#141524"), OUT_M = hex("#1c2b56"), OUT_L = hex("#4574b8");
  const PORT_BG = hex("#161526"), LED_G_OFF = hex("#174d3d"), LED_A_OFF = hex("#5f351e");
  const LED_G = hex("#a4ff58"), LED_G2 = hex("#45d664"), LED_A = hex("#fff176"), LED_A2 = hex("#f5992c");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }

  // Oblique horizontal brushed-blue metal switch chassis
  // Top deck skewed back-right: front y=74 (x=18..124), back y=46 (x=46..146)
  for (let y = 46; y <= 73; y++) {
    const f = (73 - y) / 27;
    const lx = Math.round(18 + f * 28), rx = Math.round(124 + f * 22);
    for (let x = lx; x <= rx; x++) {
      const brush = Math.sin(x * 0.14 + y * 0.1) * 0.04;
      const spec = Math.max(0, 1 - Math.abs((x - 52) + (y - 54) * 1.4) / 36) * 0.24;
      put(x, y, shade(R_BLUE, clamp(0.76 - (y - 46) * 0.006 + brush + spec, 0.25, 0.99), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Front face panel (x=18..124, y=74..116)
  for (let y = 74; y <= 116; y++) for (let x = 18; x <= 124; x++) {
    const border = x < 22 || x > 120 || y < 77 || y > 113;
    const v = border ? (y < 77 ? 0.66 : 0.26) : 0.44 + (116 - y) / 140;
    put(x, y, shade(R_BLUE, clamp(v, 0.10, 0.90), BAYER[y & 3][x & 3] / 16));
  }
  // Recessed dark bezel housing row of 5 RJ45 LAN ports
  for (let y = 84; y <= 108; y++) for (let x = 23; x <= 119; x++) put(x, y, R_BLUE[1]);
  // 5 RJ45 Ethernet ports with stepped cutout & gold contact pins!
  const portXs = [];
  for (let i = 0; i < 5; i++) {
    const px = 27 + i * 18;
    portXs.push(px);
    // Two LED indicator windows perched above each port
    for (let y = 78; y <= 81; y++) {
      for (let x = px + 2; x <= px + 5; x++) put(x, y, LED_G_OFF);
      for (let x = px + 9; x <= px + 12; x++) put(x, y, LED_A_OFF);
    }
    // Outer metallic port rim & dark interior socket cavity
    for (let y = 86; y <= 106; y++) for (let x = px; x <= px + 14; x++) {
      const notch = (y > 101 && (x < px + 3 || x > px + 11));
      const inner = x >= px + 2 && x <= px + 12 && y >= 88 && y <= 104 && !notch;
      if (!inner) { put(x, y, R_BLUE[3]); continue; }
      put(x, y, PORT_BG);
    }
    // Gleaming gold contact pin teeth inside top of each RJ45 jack
    for (let g = 0; g < 4; g++) {
      for (let y = 89; y <= 93; y++) put(px + 3 + g * 2, y, shade(R_GOLD, 0.72 - (y - 89) * 0.08, 0.5));
    }
  }
  // Right recessed side panel (receding up-right: x=125..146) with diagonal cooling vent slots!
  for (let x = 125; x <= 146; x++) {
    const f = (x - 125) / 21;
    const topY = Math.round(74 - f * 27), botY = Math.round(116 - f * 27);
    for (let y = topY; y <= botY; y++) {
      const sy = y + Math.round(f * 27);
      const vent = x >= 129 && x <= 142 && sy >= 84 && sy <= 108 && ((sy - 84) % 6 < 2);
      put(x, y, vent ? PORT_BG : shade(R_BLUE, clamp(0.28 - f * 0.10, 0.06, 0.55), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Little dark rubber feet under front corners
  for (const fx of [26, 108]) {
    for (let y = 117; y <= 120; y++) for (let x = fx; x <= fx + 10; x++) put(x, y, OUT_D);
  }

  const hubSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { hubSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      hubSp[i] = occ[i - S] && !occ[i + S] || y > 110 ? OUT_D : y < 60 ? OUT_L : OUT_M;
  }

  return function(frame = 0) {
    data.set(hubSp);
    const t = frame % 48;
    for (let i = 0; i < 5; i++) {
      const px = portXs[i];
      const k = (t * (i + 1) + i * 9) % 48;
      if (k < 32) {
        for (let y = 78; y <= 81; y++) for (let x = px + 2; x <= px + 5; x++)
          data[y * S + x] = y < 80 ? LED_G2 : LED_G;
      }
      if (k >= 18 && k < 39) {
        for (let y = 78; y <= 81; y++) for (let x = px + 9; x <= px + 12; x++)
          data[y * S + x] = y < 80 ? LED_A2 : LED_A;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return networkswitch_hi;
},
function(){
const poweradapter_hi = (() => {
  // ACアダプター　12fps・60コマ
  const S = 160;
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
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_BODY = makeRamp(["#181422", "#2b273d", "#444260", "#686a89", "#9ba9c9", "#dbeeff"], 12);
  const R_METAL = makeRamp(["#3e435e", "#7683a2", "#b0c3de", "#e2f0ff", "#fffef8"], 10);
  const OUT_D = hex("#14111c"), OUT_M = hex("#2d2940"), OUT_L = hex("#585a7a");
  const LED_OFF = hex("#134232"), LED_ON = hex("#47cc52"), LED_HI = hex("#c8ff78"), WHITE = hex("#fffcf5");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }
  function fillRR(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(0, x0 + r - x, x - (x1 - r)), dy = Math.max(0, y0 + r - y, y - (y1 - r));
      if (Math.hypot(dx, dy) <= r) put(x, y, fn(x, y));
    }
  }

  // Pair of gleaming flat silver AC plug prongs extending upward
  for (const px of [38, 72]) {
    fillRR(px, 18, px + 11, 48, 2, (x, y) => {
      // Classic Japanese/US plug pin hole near tip
      if (Math.hypot(x - (px + 5.5), y - 27) < 2.2) return R_BODY[2];
      const u = (x - px) / 11;
      const spec = u < 0.35 ? 0.25 : u > 0.72 ? -0.22 : 0;
      return shade(R_METAL, clamp(0.68 + spec - (y - 18) / 120, 0.12, 0.99), BAYER[y & 3][x & 3] / 16);
    });
  }
  // Matte black rounded rectangular AC power brick body
  fillRR(22, 46, 98, 118, 14, (x, y) => {
    const dit = BAYER[y & 3][x & 3] / 16;
    const edge = x < 30 || y < 54 ? 0.20 : x > 90 || y > 110 ? -0.18 : 0;
    const sheen = Math.max(0, 1 - Math.hypot((x - 42) / 28, (y - 68) / 22)) * 0.18;
    const groove = (y === 104 || y === 105) && x > 32 && x < 88 ? -0.14 : 0;
    return shade(R_BODY, clamp(0.32 + edge + sheen + groove, 0.04, 0.85), dit);
  });
  // Recessed dark status LED lens
  fillRR(40, 62, 54, 68, 2, () => LED_OFF);
  // Strain-relief rubber boot bottom center
  fillRR(52, 118, 68, 130, 3, (x, y) => shade(R_BODY, 0.28 + (59 - x) * 0.03 + (y > 125 ? -0.1 : 0), 0.5));

  const bodySp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { bodySp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      bodySp[i] = occ[i - S] && !occ[i + S] || y > 118 ? OUT_D : y < 50 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function disk(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) if (Math.hypot(i, j) <= r) plot(cx + i, cy + j, c);
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const ox = Math.round(5.5 * Math.sin(a));
    const oy = Math.round(3.2 * Math.cos(a));
    // Swaying curved black DC cable connecting bottom boot to right barrel connector
    const endX = 122 + ox, endY = 98 + oy;
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i <= 56; i++) {
        const u = i / 56;
        const px = Math.round(60 + (endX - 60) * (1 - Math.cos(u * Math.PI)) * 0.5);
        const py = Math.round(128 + 18 * Math.sin(u * Math.PI) + u * (endY - 128) + Math.sin(a) * Math.sin(2 * Math.PI * u) * 2.5);
        disk(px, py - (pass === 2 ? 2 : 0), [5.2, 3.6, 1.1][pass], [OUT_D, R_BODY[2], R_BODY[6]][pass]);
      }
    }
    for (let i = 0; i < S * S; i++) if (bodySp[i]) data[i] = bodySp[i];
    // Barrel connector plug tip swaying cleanly at cable end
    const tx = endX, ty = endY - 22;
    // Ribbed black grip housing
    for (let y = ty; y <= ty + 28; y++) for (let x = tx - 8; x <= tx + 8; x++) {
      const border = x === tx - 8 || x === tx + 8 || y === ty || y === ty + 28;
      const rib = y > ty + 14 && ((y % 4) === 0);
      plot(x, y, border ? OUT_D : rib ? R_BODY[1] : shade(R_BODY, 0.34 - (x - tx) * 0.03, 0.5));
    }
    // Silver cylindrical metal barrel tip pointing straight up!
    for (let y = ty - 20; y < ty; y++) for (let x = tx - 5; x <= tx + 5; x++) {
      const border = x === tx - 5 || x === tx + 5 || y === ty - 20;
      const bore = y === ty - 19 && Math.abs(x - tx) <= 2;
      plot(x, y, border || bore ? OUT_D : shade(R_METAL, 0.65 - (x - tx) * 0.08, 0.5));
    }
    // Active green power LED glow
    if (t > 8 && t < 49) {
      for (let y = 62; y <= 68; y++) for (let x = 40; x <= 54; x++)
        plot(x, y, y < 65 ? LED_HI : LED_ON);
      plot(45, 63, WHITE); plot(46, 63, WHITE); plot(47, 63, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return poweradapter_hi;
},
function(){
const wirelesscharger_hi = (() => {
  // ワイヤレス充電器　12fps・48コマ
  const S = 160;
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
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_WHITE = makeRamp(["#8a9ab8", "#b4c6e2", "#d8e6f7", "#f2f8ff", "#fffef8"], 10);
  const R_NAVY = makeRamp(["#15182e", "#1f2a4c", "#32436e", "#506794", "#7e98bf"], 10);
  const R_CYAN = makeRamp(["#145c9c", "#18a2dc", "#3ee0ff", "#bdffff", "#ffffff"], 10);
  const OUT_D = hex("#181a30"), OUT_M = hex("#323f66"), OUT_L = hex("#6c82ab");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const cx = 80, cy = 72, rx = 62, ry = 38, thick = 20;
  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  // Oblique sleek circular pad: dark navy cylindrical side wall + white top deck
  for (let y = 30; y <= 134; y++) for (let x = 14; x <= 146; x++) {
    const dit = BAYER[y & 3][x & 3] / 16;
    const dTop = Math.hypot((x - cx) / rx, (y - cy) / ry);
    if (dTop <= 1.0) {
      const idx = y * S + x; occ[idx] = 1;
      const edgeRing = dTop > 0.88 && dTop < 0.94;
      const sheen = Math.max(0, 1 - Math.hypot((x - 56) / 36, (y - 54) / 22)) * 0.25;
      base[idx] = shade(R_WHITE, clamp((edgeRing ? 0.52 : 0.72) + sheen - dTop * 0.16, 0.25, 1.0), dit);
      continue;
    }
    // Check cylindrical navy side wall extruded straight down `thick` px
    const dBot = Math.hypot((x - cx) / rx, (y - (cy + thick)) / ry);
    if ((Math.abs(x - cx) <= rx && y > cy && y <= cy + thick) || (y > cy + thick && dBot <= 1.0)) {
      const idx = y * S + x; occ[idx] = 1;
      // Depth below top rim curve
      const topEdge = cy + Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / rx, 2))) * ry;
      const dy = y - topEdge;
      const u = (x - cx) / rx;
      // Recessed glowing LED light-ring track halfway down navy side!
      const inBand = dy >= 6 && dy <= 10;
      const cyl = clamp(0.68 - Math.abs(u + 0.30) * 0.65, 0.08, 0.92);
      base[idx] = inBand ? R_CYAN[1] : shade(R_NAVY, clamp(cyl - dy * 0.015, 0.06, 0.94), dit);
    }
  }

  // Centered crisp lightning-bolt icon mask on white top face
  function inBolt(x, y) {
    const ux = (x - cx) / 1.0, uy = (y - cy) / 0.66; // perspective squashed
    if (uy < -26 || uy > 26) return false;
    // Upper slanted trapezoid arm
    if (uy <= 2) {
      const lx = -12 + (uy + 26) * (-0.18);
      const rxB = 6 + (uy + 26) * (-0.30);
      if (uy >= -4) return ux >= -18 && ux <= 16;
      return ux >= lx && ux <= rxB + 8;
    }
    // Lower sharp triangle tip
    const f = (uy - 2) / 24;
    return ux >= -2 - f * 6 && ux <= 14 - f * 22;
  }

  const dockSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { dockSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      dockSp[i] = occ[i - S] && !occ[i + S] || y > 110 ? OUT_D : y < 58 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  return function(frame = 0) {
    data.set(dockSp);
    const t = frame % 48;
    const run = t * Math.PI / 24;
    const litOn = t >= 18 && t < 40;
    // Draw lightning-bolt icon (silver metallic idle, radiant cyan glowing active!)
    for (let y = cy - 20; y <= cy + 20; y++) for (let x = cx - 22; x <= cx + 22; x++) {
      if (!inBolt(x, y)) continue;
      const dit = BAYER[y & 3][x & 3] / 16;
      if (litOn) {
        plot(x, y, shade(R_CYAN, clamp(0.65 + (cy - y) * 0.02, 0.25, 0.99), dit));
      } else {
        plot(x, y, shade(R_WHITE, clamp(0.28 + (cy - y) * 0.015, 0.1, 0.65), dit));
      }
    }
    // Orbiting luminous cyan chase light racing around the entire disc perimeter!
    for (let i = 0; i < 36; i++) {
      const ang = run - i * 0.042;
      const px = Math.round(cx + Math.cos(ang) * (rx - 1));
      const rear = Math.sin(ang) < 0;
      const py = Math.round((rear ? cy - 1 : cy + 7) + Math.sin(ang) * ry);
      const col = i > 24 ? R_CYAN[2] : i > 8 ? R_CYAN[5] : R_CYAN[9];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) plot(px + dx, py + dy, col);
    }
    // Extra front rim glow pulse when bolt illuminates
    if (t >= 19 && t < 43) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        plot(x, cy + ry + 8, R_CYAN[6]); plot(x, cy + ry + 9, R_CYAN[8]);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wirelesscharger_hi;
},
function(){
const flatbedscanner_hi = (() => {
  // スキャナー　12fps・72コマ
  const S = 160;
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
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_BODY = makeRamp(["#494f68", "#7d8ca3", "#b2c0d1", "#dce5ed", "#fffdf6"], 10);
  const R_GLASS = makeRamp(["#1f4266", "#376ea0", "#5aa6d6", "#9adbf8", "#e2ffff"], 10);
  const OUT_D = hex("#1b1729"), OUT_M = hex("#454a64"), OUT_L = hex("#7f8ea6");
  const LED_OFF = hex("#1b5239"), LED_ON = hex("#a6ff58"), BAR_C = hex("#a8ffff"), WHITE = hex("#ffffff");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }

  // 1. Open upright hinged top scanner lid (slightly tilted backward, inner grey foam cushion!)
  for (let y = 18; y <= 78; y++) {
    const f = (y - 18) / 60;
    const lx = Math.round(46 - f * 6), rx = Math.round(138 - f * 6);
    for (let x = lx; x <= rx; x++) {
      const dit = BAYER[y & 3][x & 3] / 16;
      const sideEdge = x > rx - 5;
      const pad = x >= lx + 8 && x <= rx - 11 && y >= 26 && y <= 70;
      if (sideEdge) { put(x, y, shade(R_BODY, 0.34, dit)); continue; }
      if (pad) {
        const gloss = Math.abs((x - lx) + (y - 26) - 42) < 9 ? 0.14 : 0;
        put(x, y, shade(R_BODY, clamp(0.68 + gloss - (y - 26) / 140, 0.3, 0.98), dit));
      } else {
        put(x, y, shade(R_BODY, clamp(0.84 - (y - 18) / 200, 0.5, 1.0), dit));
      }
    }
  }
  // Dual lid hinge brackets
  for (const hx of [56, 114]) {
    for (let y = 73; y <= 82; y++) for (let x = hx; x <= hx + 14; x++) put(x, y, R_BODY[2]);
  }
  // 2. Flatbed body deck skewed obliquely forward-left!
  // Back y=79 (x=40..132), front y=118 (x=18..110)
  for (let y = 79; y <= 118; y++) {
    const f = (y - 79) / 39;
    const lx = Math.round(40 - f * 22), rx = Math.round(132 - f * 22);
    for (let x = lx; x <= rx; x++) {
      const dit = BAYER[y & 3][x & 3] / 16;
      const border = x < lx + 9 || x > rx - 9 || y < 84 || y > 113;
      if (border) { put(x, y, shade(R_BODY, clamp(0.86 - f * 0.14, 0.4, 1.0), dit)); continue; }
      // Recessed tinted sky-blue rectangular glass platen!
      const glDiag = Math.abs((x - lx) * 0.9 + (y - 84) * 1.4 - 50) < 10;
      put(x, y, shade(R_GLASS, clamp(0.46 + (glDiag ? 0.32 : 0) - f * 0.18, 0.15, 0.95), dit));
    }
  }
  // 3. Front white fascia control panel (x=18..110, y=119..140)
  for (let y = 119; y <= 140; y++) for (let x = 18; x <= 110; x++) {
    const dit = BAYER[y & 3][x & 3] / 16;
    const foot = y > 136 && x > 32 && x < 96;
    if (foot) continue;
    // Recessed button panel cluster on left
    if (x >= 26 && x <= 56 && y >= 124 && y <= 132) {
      const b = x === 26 || x === 56 || y === 124 || y === 132;
      const isLed = x >= 47 && x <= 53 && y >= 126 && y <= 130;
      put(x, y, isLed ? LED_OFF : b ? R_BODY[1] : R_BODY[3]);
      continue;
    }
    put(x, y, shade(R_BODY, clamp(0.72 - (y - 119) / 48, 0.25, 0.96), dit));
  }
  // 4. Right side body panel receding up-right
  for (let x = 111; x <= 132; x++) {
    const f = (x - 111) / 21;
    const topY = Math.round(118 - f * 39), botY = Math.round(140 - f * 39);
    for (let y = topY; y <= botY; y++) put(x, y, shade(R_BODY, clamp(0.38 - f * 0.10, 0.12, 0.65), 0.5));
  }

  const scanSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { scanSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      scanSp[i] = occ[i - S] && !occ[i + S] || y > 132 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(scanSp);
    const t = frame % 72;
    const run = pulse(t, 6, 39, 43, 63);
    if (t >= 5 && t < 65) {
      // Glowing cyan-white linear scan light bar gliding beneath glass platen!
      const barY = Math.round(85 + run * 26);
      const lx = Math.round(49 - ((barY - 79) / 39) * 22);
      const rx = Math.round(122 - ((barY - 79) / 39) * 22);
      for (let dy = -2; dy <= 2; dy++) {
        const yy = barY + dy; if (yy < 84 || yy > 113) continue;
        const c = dy === 0 ? WHITE : BAR_C;
        for (let x = lx; x <= rx; x++) data[yy * S + x] = c;
      }
      // Blinking green status LED on front panel
      if (t % 10 < 6) {
        for (let y = 126; y <= 130; y++) for (let x = 47; x <= 53; x++) data[y * S + x] = LED_ON;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flatbedscanner_hi;
},
function(){
const filamentprinter_hi = (() => {
  // 3Dプリンター　12fps・64コマ
  const S = 164;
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
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_FRAME = makeRamp(["#171724", "#28263b", "#494b63", "#7d849e", "#bccce4", "#ebf5ff"], 12);
  const R_ORA = makeRamp(["#7a2b14", "#b84514", "#eb6218", "#ff9628", "#ffcf58"], 10);
  const R_LCD = makeRamp(["#0e424a", "#1ca098", "#5ef0e0"], 6);
  const OUT_D = hex("#141320"), OUT_M = hex("#2e2c42"), OUT_L = hex("#585e7a");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }
  function fillRect(x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, fn(x, y));
  }

  // Heavy black-and-orange gantry frame (open inside cavity!)
  // Top horizontal beam + orange corner brackets
  fillRect(28, 36, 136, 48, (x, y) => {
    const corner = x < 42 || x > 122;
    return shade(corner ? R_ORA : R_FRAME, clamp((y < 41 ? 0.68 : 0.34), 0.1, 0.96), BAYER[y & 3][x & 3] / 16);
  });
  // Left & right vertical aluminum gantry columns + orange clamps
  for (const [lx, rx, isL] of [[28, 42, true], [122, 136, false]]) {
    fillRect(lx, 46, rx, 128, (x, y) => {
      const slot = Math.abs(x - (lx + rx) * 0.5) < 2;
      const clampB = (y >= 62 && y <= 76);
      if (clampB) return shade(R_ORA, clamp(0.66 - (y - 62) * 0.02, 0.2, 0.96), 0.5);
      return shade(R_FRAME, clamp((slot ? 0.18 : 0.48) + (isL ? 0.08 : -0.06), 0.08, 0.85), 0.5);
    });
  }
  // X-axis steel horizontal linear rail (mid-height behind carriage!)
  fillRect(42, 65, 122, 74, (x, y) => shade(R_FRAME, y < 69 ? 0.86 : y > 72 ? 0.28 : 0.56, 0.5));
  // Lower heavy base electronics console box with teal LCD screen (no text!)
  fillRect(24, 120, 140, 144, (x, y) => {
    const dit = BAYER[y & 3][x & 3] / 16;
    if (x >= 34 && x <= 74 && y >= 126 && y <= 139) {
      const b = x === 34 || x === 74 || y === 126 || y === 139;
      return b ? OUT_D : shade(R_LCD, clamp(0.45 + (139 - y) / 30, 0.15, 0.96), dit);
    }
    if (Math.hypot(x - 94, y - 132) < 6) return shade(R_ORA, y < 132 ? 0.78 : 0.36, 0.5);
    return shade(R_FRAME, clamp(0.38 + (y < 125 ? 0.25 : y > 138 ? -0.16 : 0), 0.06, 0.92), dit);
  });

  const frameSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { frameSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      frameSp[i] = occ[i - S] && !occ[i + S] || y > 136 ? OUT_D : y < 48 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    // Lowering & rising heated print bed platform (inside frame bay!)
    const by = Math.round(98 + 12 * pulse(t, 5, 39, 44, 61));
    // Twin vertical chrome Z-screw support rods beneath print bed
    for (const rx of [62, 102]) {
      for (let y = by + 7; y <= 120; y++) {
        plot(rx - 2, y, OUT_D); plot(rx - 1, y, R_FRAME[7]); plot(rx, y, R_FRAME[9]); plot(rx + 1, y, R_FRAME[5]); plot(rx + 2, y, OUT_D);
      }
    }
    // Heated metallic/orange print bed plate
    for (let y = by; y <= by + 8; y++) for (let x = 46; x <= 118; x++) {
      const b = x === 46 || x === 118 || y === by || y === by + 8;
      data[y * S + x] = b ? OUT_D : y < by + 3 ? R_FRAME[10] : shade(R_ORA, y < by + 6 ? 0.65 : 0.35, 0.5);
    }
    // Static gantry frame drawn over bed edges
    for (let i = 0; i < S * S; i++) if (frameSp[i]) data[i] = frameSp[i];
    // Extruder carriage gliding smoothly left-right across X gantry!
    const cx = Math.round(82 - 24 * Math.cos(2 * a));
    // Curved orange filament feed strand from top spool down into moving nozzle head
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const fx = Math.round(52 + (cx - 52) * u);
      const fy = Math.round(28 + (60 - 28) * u - Math.sin(u * Math.PI) * 6);
      plot(fx, fy - 1, OUT_D); plot(fx, fy, R_ORA[6]); plot(fx + 1, fy, R_ORA[7]); plot(fx, fy + 1, OUT_D);
    }
    // Rotating orange filament spool perched top-left!
    const spX = 52, spY = 28;
    for (let j = -15; j <= 15; j++) for (let i = -15; i <= 15; i++) {
      const d = Math.hypot(i, j);
      if (d > 15.2) continue;
      if (d > 13.8) { plot(spX + i, spY + j, OUT_D); continue; }
      if (d < 4.5) { plot(spX + i, spY + j, d < 2.2 ? OUT_D : R_FRAME[6]); continue; }
      const ang = Math.atan2(j, i) - a * 0.5;
      const hole = Math.cos(ang * 4) > 0.72 && d > 6.5 && d < 11.5;
      if (hole) { plot(spX + i, spY + j, R_FRAME[3]); continue; }
      plot(spX + i, spY + j, d > 11.5 ? shade(R_FRAME, 0.65 - (i + j) * 0.02, 0.5) : shade(R_ORA, 0.62 - d * 0.02 + Math.sin(d * 2.0) * 0.08, 0.5));
    }
    // Moving orange-and-black printhead carriage + tapered brass nozzle tip!
    for (let y = 58; y <= 84; y++) for (let x = cx - 12; x <= cx + 12; x++) {
      const border = x === cx - 12 || x === cx + 12 || y === 58 || y === 84;
      const fan = Math.hypot(x - cx, y - 70);
      if (border) plot(x, y, OUT_D);
      else if (fan < 7.5) plot(x, y, fan < 2.5 ? R_FRAME[7] : R_FRAME[1]);
      else plot(x, y, shade(R_ORA, clamp(0.68 - (y - 58) / 42, 0.2, 0.96), 0.5));
    }
    // Brass hotend nozzle tip pointing downward
    for (let k = 0; k < 8; k++) {
      const hw = Math.max(1, 5 - Math.floor(k * 0.55));
      for (let x = cx - hw; x <= cx + hw; x++) plot(x, 85 + k, k > 5 ? R_ORA[8] : R_ORA[4]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return filamentprinter_hi;
}
]);
