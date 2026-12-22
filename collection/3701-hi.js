window.pixelBatch("3701-hi",[
function(){
const synthesizer_hi = (() => {
  // Analog synthesizer 12fps / 36 frames
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return lerp(
      lerp(hash2(xi, yi), hash2(xi + 1, yi), u),
      lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u),
      v
    );
  }
  function sampleRamp(ramp, v, x, y, amt = 0.55) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    const i = clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1);
    return ramp[i];
  }
  function mixCol(c1, c2, t) {
    t = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) * (1 - t) + (c2 & 255) * t);
    const g = Math.round(((c1 >> 8) & 255) * (1 - t) + ((c2 >> 8) & 255) * t);
    const b = Math.round(((c1 >> 16) & 255) * (1 - t) + ((c2 >> 16) & 255) * t);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const R_CASE = [hex("#131522"), hex("#1c1f30"), hex("#272b40"), hex("#343952"), hex("#434a68"), hex("#566084"), hex("#717ca6"), hex("#96a4cc"), hex("#c7d2ef")];
  const R_WOOD = [hex("#381f13"), hex("#54301b"), hex("#764525"), hex("#9a5d30"), hex("#bc7940"), hex("#d89756"), hex("#eab672"), hex("#f6d298")];
  const R_KEYW = [hex("#6d7591"), hex("#959eb8"), hex("#bec5d8"), hex("#dce0ea"), hex("#eef0f4"), hex("#f9f8f2"), hex("#fffef9")];
  const R_KEYB = [hex("#0e101a"), hex("#181b2a"), hex("#262b40"), hex("#3b425e"), hex("#566084"), hex("#7a86b0")];
  const R_LCD  = [hex("#08221b"), hex("#0d3629"), hex("#14503c"), hex("#1f7454"), hex("#33b87a"), hex("#5ce89d"), hex("#a4ffcb"), hex("#e2ffec")];
  const R_RED  = [hex("#58121e"), hex("#9a1f30"), hex("#d43242"), hex("#f25c64"), hex("#ff9999"), hex("#ffd8d4")];
  const R_AMB  = [hex("#66340c"), hex("#aa5b14"), hex("#df8a1e"), hex("#f7b834"), hex("#ffdc6e"), hex("#fff3b8")];
  const R_CYN  = [hex("#103862"), hex("#1964a4"), hex("#2c98df"), hex("#59c4f8"), hex("#a8e4ff"), hex("#e8f8ff")];
  const R_PNK  = [hex("#5a164a"), hex("#98227a"), hex("#d03ea8"), hex("#f070cc"), hex("#ffafe8"), hex("#ffe8f9")];
  const R_SLV  = [hex("#464d64"), hex("#6f7894"), hex("#9ca7c4"), hex("#c6d0e4"), hex("#e6ecf8"), hex("#ffffff")];
  const OUT_D  = hex("#1d1424");
  const OUT_M  = hex("#2e2034");
  const OUT_L  = hex("#4b3952");
  const RECESS = hex("#0f111c");
  const BRASS  = hex("#e8c866");
  const WHITE  = hex("#fffef8");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    base[i] = c;
    occ[i] = 1;
  }

  function addOutline(buf, mask) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = y > 118 ? OUT_D : y < 46 ? OUT_L : OUT_M;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!buf[i] && y > 112 && mask[i - S] && !mask[i + S]) buf[i] = OUT_D;
      }
    }
  }

  // Geometry matching synthesizer_16bit scaled smoothly to 164px (span ~ x:14..150, y:36..126)
  // Upper tilted panel: y=38..80, top narrows inward
  // Lower keyboard deck: y=80..118, front lip y=118..127
  function panelBounds(y) {
    if (y <= 80) {
      const k = (80 - y) / 42;
      const lx = Math.round(14 + k * 14);
      const rx = Math.round(149 - k * 14);
      return [lx, rx];
    }
    return [14, 149];
  }

  // Build static chassis
  for (let y = 38; y <= 126; y++) {
    const [lx, rx] = panelBounds(y);
    const innerL = lx + 11;
    const innerR = rx - 11;

    // Left and right solid walnut cheeks with curved corners
    for (let x = lx; x <= rx; x++) {
      if (y === 38 && (x === lx || x === rx)) continue;
      if (y >= 124 && (x < lx + (y - 123) * 2 || x > rx - (y - 123) * 2)) continue;
      if (x < innerL || x > innerR) {
        const isLeft = x < innerL;
        const u = isLeft ? (x - lx) / 10 : (x - (innerR + 1)) / 10;
        const grain = snoise((isLeft ? x : x - 20) * 0.45, y * 0.08 + snoise(x * 0.12, y * 0.06) * 2.2);
        const fine = hash2(x, y) * 0.08;
        let v = 0.56 - u * 0.28 + (grain - 0.5) * 0.34 + fine;
        if (y < 44) v += 0.18 * (1 - (y - 38) / 6);
        if (y > 114) v -= 0.22 * ((y - 114) / 12);
        if (u < 0.12) v += 0.20;
        if (u > 0.88) v -= 0.22;
        if (y === 80 || y === 81) v -= 0.08;
        setB(x, y, sampleRamp(R_WOOD, v, x, y, 0.5));
        // Tiny brass corner screws on wood cheeks
        if ((y === 48 || y === 116) && Math.abs(u - 0.5) < 0.22) {
          const cx = isLeft ? lx + 5 : rx - 5;
          if (Math.hypot(x - cx, y - (y === 48 ? 48 : 116)) <= 1.6) {
            setB(x, y, x < cx ? BRASS : hex("#7a5a22"));
          }
        }
      } else {
        // Dark brushed metal synthesizer chassis
        const brush = (snoise(x * 0.05, y * 0.7) - 0.5) * 0.10 + (hash2(x, y) - 0.5) * 0.04;
        if (y <= 80) {
          const t = (y - 38) / 42;
          let v = 0.42 - t * 0.14 + brush;
          if (y === 38) v = 0.88;
          else if (y === 39) v = 0.68;
          else if (y === 40) v = 0.54;
          else if (y >= 78) v = 0.14 + (80 - y) * 0.05;
          // Panel vertical bezel shadows next to wooden cheeks
          if (x < innerL + 3) v -= 0.18 * (1 - (x - innerL) / 3);
          if (x > innerR - 3) v -= 0.18 * (1 - (innerR - x) / 3);
          // Crisp silkscreen horizontal section rules
          if ((y === 44 || y === 75) && x > innerL + 6 && x < innerR - 6) v += 0.16;
          // Faint panel dial tick group dividers
          if (x === 89 && y >= 47 && y <= 73) v = 0.50;
          setB(x, y, sampleRamp(R_CASE, v, x, y, 0.42));
        } else if (y <= 116) {
          // Lower flat deck around pitch/mod wheels & keyboard bed
          let v = 0.28 + brush;
          if (y === 81) v = 0.68;
          else if (y === 82) v = 0.48;
          else if (y === 115) v = 0.40;
          else if (y === 116) v = 0.22;
          if (x < innerL + 3 || x > innerR - 3) v -= 0.10;
          setB(x, y, sampleRamp(R_CASE, v, x, y, 0.4));
        } else {
          // Front vertical lip below keyboard
          const t = (y - 117) / 9;
          let v = 0.34 - t * 0.24 + brush * 0.6;
          if (y === 117) v = 0.58;
          if (y === 118) v = 0.38;
          if (y >= 124) v = 0.10;
          setB(x, y, sampleRamp(R_CASE, v, x, y, 0.38));
        }
      }
    }
  }

  // Rubber feet hint under corners (subtle wide base)
  for (const fx of [26, 130]) {
    for (let y = 126; y <= 128; y++) {
      for (let x = fx; x < fx + 10; x++) {
        if (y === 128 && (x === fx || x === fx + 9)) continue;
        setB(x, y, y === 126 ? hex("#202230") : hex("#0f1018"));
      }
    }
  }

  // Upper silkscreen subtle control panel labels (fake crisp horizontal dash markings)
  for (const gx of [95, 109, 123]) {
    for (let dx = 0; dx < 5; dx++) setB(gx + dx, 46, R_CASE[6]);
  }
  for (let x = 39; x <= 74; x += 4) {
    setB(x, 45, R_CASE[5]);
    setB(x + 1, 45, R_CASE[5]);
  }
  // Tiny horizontal ventilation / speaker slots on far right top strip
  for (let s = 0; s < 3; s++) {
    for (let x = 94; x <= 126; x += 3) setB(x, 41 + s * 1, s === 0 ? RECESS : R_CASE[2]);
  }

  // Draw crisp beveled recessed waveform display frame (x:37..83, y:47..72)
  for (let y = 47; y <= 73; y++) {
    for (let x = 37; x <= 84; x++) {
      if ((y === 47 || y === 73) && (x === 37 || x === 84)) continue;
      if (x < 40 || x > 81 || y < 50 || y > 70) {
        let v = 0.14;
        if (y <= 49) v = 0.10;
        else if (y >= 71) v = 0.42;
        else if (x <= 39) v = 0.12;
        else if (x >= 82) v = 0.36;
        setB(x, y, sampleRamp(R_CASE, v, x, y, 0.25));
      } else {
        setB(x, y, R_LCD[0]);
      }
    }
  }

  // Keyboard bed recess (x:42..135, y:83..113)
  for (let y = 83; y <= 113; y++) {
    for (let x = 42; x <= 135; x++) {
      setB(x, y, y === 83 ? hex("#5c1a24") : RECESS); // classic subtle crimson key felt strip at top edge!
    }
  }

  // Pitch & mod wheel housing left of keys (x:27..40, y:85..112)
  for (const wx of [27, 34]) {
    for (let y = 86; y <= 111; y++) {
      for (let x = wx; x < wx + 6; x++) {
        setB(x, y, (x === wx || x === wx + 5 || y === 86 || y === 111) ? RECESS : hex("#232638"));
      }
    }
  }

  // Static miniature toggle switches & slider rails between screen and knobs
  for (let i = 0; i < 3; i++) {
    const sy = 50 + i * 8;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          setB(88 + dx, sy + dy, hex("#161926"));
        }
      }
    }
  }

  // Draw rotary knobs helper (with cast shadow, knurled ring, beveled cap, tick marks)
  function paintKnob(buf, cx, cy, ramp, angle) {
    // Tick dots around outer ring
    for (let a = 0; a < 9; a++) {
      const ang = -Math.PI * 1.25 + (a / 8) * Math.PI * 1.5;
      const tx = Math.round(cx + Math.cos(ang) * 7.4);
      const ty = Math.round(cy + Math.sin(ang) * 7.4);
      if (tx >= 0 && tx < S && ty >= 0 && ty < S) buf[ty * S + tx] = a === 0 || a === 4 || a === 8 ? BRASS : R_CASE[6];
    }
    for (let dy = -6; dy <= 7; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const px = cx + dx, py = cy + dy;
        const d = Math.hypot(dx, dy);
        if (dy > 0 && d <= 6.2 && Math.hypot(dx - 0.8, dy - 1.8) <= 5.5) {
          buf[py * S + px] = RECESS;
        }
        if (d <= 5.4) {
          const nz = Math.sqrt(Math.max(0, 1 - (d / 5.4) * (d / 5.4)));
          const lx = -dx / 5.4, ly = -dy / 5.4;
          let shade = 0.36 + 0.42 * nz + 0.22 * lx + 0.28 * ly;
          if (d > 4.2) {
            // Knurled dark skirt edge
            const ang = Math.atan2(dy, dx);
            const fl = Math.sin(ang * 10) > 0 ? 0.08 : -0.10;
            shade = 0.16 + 0.28 * clamp(lx + ly, 0, 1) + fl;
            buf[py * S + px] = sampleRamp(R_KEYB, shade, px, py, 0.35);
          } else {
            buf[py * S + px] = sampleRamp(ramp, shade, px, py, 0.4);
          }
        }
      }
    }
    // Indicator pointer line from center outward
    const ca = Math.cos(angle), sa = Math.sin(angle);
    for (let r = 0.8; r <= 3.7; r += 0.6) {
      const px = Math.round(cx + ca * r);
      const py = Math.round(cy + sa * r);
      buf[py * S + px] = WHITE;
    }
    // Specular dot top-left
    buf[(cy - 2) * S + (cx - 2)] = WHITE;
  }

  // Static miniature vertical sliders beside bottom edge of right panel
  for (let i = 0; i < 4; i++) {
    const sx = 95 + i * 9;
    for (let y = 71; y <= 75; y++) setB(sx, y, RECESS);
    for (let x = sx - 2; x <= sx + 2; x++) {
      setB(x, 73, R_SLV[4]);
      setB(x, 74, R_SLV[2]);
    }
  }

  // Apply selective outline to static chassis
  addOutline(base, occ);

  // Dynamic helpers writing straight into `out`
  function setO(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    out[y * S + x] = c;
  }
  function rectO(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setO(x + i, y + j, c);
  }

  // Pre-build static CRT/LCD phosphor grid background
  const lcdBg = new Uint32Array(42 * 21);
  for (let j = 0; j < 21; j++) {
    for (let i = 0; i < 42; i++) {
      let c = R_LCD[1];
      if (j === 0 || j === 20 || i === 0 || i === 41) c = R_LCD[0];
      else if (j === 10) c = R_LCD[2];
      else if (i % 7 === 0 && (j & 1) === 0) c = R_LCD[2];
      else if (j % 5 === 0 && (i & 1) === 0) c = R_LCD[2];
      else if (((i + j) & 3) === 0 && i < 18 && j < 8) c = mixCol(R_LCD[1], R_LCD[2], 0.5);
      lcdBg[j * 42 + i] = c;
    }
  }

  const blackKeys = [0, 1, 3, 4, 5]; // gaps between white keys

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    out.set(base);

    // 1. Pitch & Mod wheels subtle rocking texture
    const wShift = Math.round(Math.sin(phase * 3) * 1.1);
    for (let wi = 0; wi < 2; wi++) {
      const wx = wi === 0 ? 28 : 35;
      const off = wi === 0 ? wShift : 0;
      for (let y = 89; y <= 108; y++) {
        const arc = 1 - Math.abs((y - 98.5) / 10);
        const ridge = ((y + off) % 4 === 0) ? 0.16 : 0;
        const v = 0.22 + arc * 0.42 + ridge;
        const col = sampleRamp(R_SLV, v, wx, y, 0.28);
        setO(wx, y, col);
        setO(wx + 1, y, col);
        setO(wx + 2, y, sampleRamp(R_CASE, v * 0.85, wx + 2, y, 0.28));
        setO(wx + 3, y, sampleRamp(R_CASE, v * 0.5, wx + 3, y, 0.25));
      }
      // White thumb notch on wheel
      const ny = 97 + off;
      rectO(wx, ny, 3, 2, WHITE);
      rectO(wx + 3, ny, 1, 2, R_SLV[2]);
    }

    // 2. Green glowing oscilloscope LCD wave (x:40..81, y:50..70)
    for (let j = 0; j < 21; j++) {
      const dst = (50 + j) * S + 40;
      for (let i = 0; i < 42; i++) out[dst + i] = lcdBg[j * 42 + i];
    }
    let prevY = 60;
    for (let i = 0; i < 42; i++) {
      const env = 0.72 + 0.28 * Math.cos(phase + i * 0.12);
      const wy = clamp(Math.round(60 + 6.5 * Math.sin(phase * 2 + i * 0.31) * env), 52, 68);
      const yA = Math.min(prevY, wy), yB = Math.max(prevY, wy);
      // Soft green phosphor bloom under/around trace
      for (let py = yA - 2; py <= yB + 2; py++) {
        if (py < 51 || py > 69) continue;
        const d = py < yA ? yA - py : py > yB ? py - yB : 0;
        const px = 40 + i;
        if (d === 0) setO(px, py, py === wy ? R_LCD[7] : R_LCD[5]);
        else if (d === 1) setO(px, py, ((i + py) & 1) === 0 ? R_LCD[4] : R_LCD[3]);
        else if (d === 2 && ((i + py) & 3) === 0) setO(px, py, R_LCD[2]);
      }
      prevY = wy;
    }
    // Diagonal crisp glass sheen across top-left corner of LCD
    for (let i = 0; i < 11; i++) {
      if (i < 7) setO(42 + i, 51, R_LCD[6]);
      if (i < 5) setO(41 + i, 52 + i, ((i & 1) === 0) ? R_LCD[7] : R_LCD[5]);
    }
    setO(42, 52, WHITE);
    setO(43, 52, R_LCD[6]);

    // 3. Three tiny status LEDs next to screen
    const ledStates = [
      (t % 18) < 9 ? R_LCD[6] : R_LCD[2],
      (t % 12) < 6 ? R_RED[4] : R_RED[1],
      (t % 24) < 12 ? R_AMB[4] : R_AMB[1]
    ];
    for (let i = 0; i < 3; i++) {
      const sy = 50 + i * 8;
      const c = ledStates[i];
      rectO(87, sy - 1, 3, 3, c);
      setO(88, sy, WHITE);
      // Outer subtle glow dot
      if ((i === 0 && (t % 18) < 9) || (i === 1 && (t % 12) < 6) || (i === 2 && (t % 24) < 12)) {
        setO(88, sy - 2, mixCol(c, R_CASE[2], 0.4));
        setO(88, sy + 2, mixCol(c, R_CASE[2], 0.4));
      }
    }

    // 4. Six color-coded rotary knobs (2 rows x 3 cols)
    const knobDefs = [
      [98, 52, R_RED, -1.5 + 0.35 * Math.sin(phase * 2)],
      [112, 52, R_AMB, -0.4],
      [126, 52, R_CYN, -2.2],
      [98, 65, R_PNK, -0.8],
      [112, 65, R_RED, -1.9],
      [126, 65, R_CYN, -0.2 + 0.25 * Math.cos(phase * 3)],
    ];
    for (const [kx, ky, ramp, ang] of knobDefs) {
      paintKnob(out, kx, ky, ramp, ang);
    }

    // 5. Eight chunky sculpted white keys: first 3 from left sink sequentially!
    const activeKey = Math.floor(t / 12); // 0, 1, 2
    const local = t % 12;
    const pressDepth = local >= 1 && local <= 8 ? (local === 1 || local === 8 ? 2 : 4) : 0;

    for (let k = 0; k < 8; k++) {
      const kx = 43 + k * 11 + (k > 3 ? 0 : 0);
      const isDown = k === activeKey && pressDepth > 0;
      const dy = isDown ? pressDepth : 0;
      const topY = 84 + dy;
      const faceY = 107 + Math.round(dy * 0.5);
      const botY = 112;

      // Shadow gap at rear when pressed
      if (isDown) {
        rectO(kx, 84, 10, dy, RECESS);
        rectO(kx, 84 + dy, 10, 1, R_KEYW[0]);
      }

      // Key top sculpted surface
      for (let y = topY; y < faceY; y++) {
        const ty = (y - topY) / Math.max(1, faceY - topY);
        for (let x = kx; x < kx + 10; x++) {
          const tx = (x - kx) / 9;
          let v = isDown ? 0.42 + ty * 0.14 : 0.90 - ty * 0.16;
          if (tx > 0.85) v -= 0.16;
          if (tx < 0.10) v += isDown ? 0.04 : 0.08;
          if (!isDown && y === topY + 1 && tx < 0.7) v = 1.0;
          setO(x, y, sampleRamp(R_KEYW, v, x, y, 0.25));
        }
      }
      // Key rounded front lip vertical thickness
      for (let y = faceY; y <= botY; y++) {
        const tf = (y - faceY) / Math.max(1, botY - faceY);
        for (let x = kx; x < kx + 10; x++) {
          let v = (isDown ? 0.24 : 0.58) - tf * 0.25;
          if (x === kx + 9) v -= 0.12;
          setO(x, y, sampleRamp(R_KEYW, v, x, y, 0.25));
        }
      }
      // Key specular glint on top lip
      if (!isDown) rectO(kx + 1, faceY - 1, 7, 1, WHITE);
      // Key separator groove
      rectO(kx + 10, 84, 1, 29, RECESS);
      // Shadow bleed on right neighbor of pressed key
      if (isDown && k < 7) rectO(kx + 11, 84, 1, 24, R_KEYW[1]);
    }

    // 6. Five sculpted glossy black sharp keys sitting accurately between white keys
    for (const bk of blackKeys) {
      const bx = 50 + bk * 11;
      // Soft drop shadow cast slightly to right-bottom onto white keys
      rectO(bx + 6, 85, 2, 16, R_KEYW[1]);
      rectO(bx + 1, 99, 6, 2, R_KEYW[1]);
      for (let y = 84; y <= 98; y++) {
        const ty = (y - 84) / 14;
        for (let x = bx; x < bx + 6; x++) {
          const tx = (x - bx) / 5;
          let v = 0.26 + (1 - ty) * 0.26;
          if (tx < 0.25) v += 0.18;
          else if (tx > 0.78) v -= 0.18;
          if (y >= 95) v = 0.08 + (98 - y) * 0.06;
          if (y === 84) v = 0.75;
          setO(x, y, sampleRamp(R_KEYB, v, x, y, 0.3));
        }
      }
      // Glossy top-left glint on sharp key
      rectO(bx + 1, 85, 2, 8, R_KEYB[4]);
      setO(bx + 1, 85, R_SLV[4]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return synthesizer_hi;
},
function(){
const keytar_hi = (() => {
  // Keytar 12fps / 36 frames
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sampleRamp(ramp, v, x, y, amt = 0.5) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const R_RED  = [hex("#4d0d1d"), hex("#7c1428"), hex("#aa1d33"), hex("#d0293e"), hex("#ea434c"), hex("#f86662"), hex("#ff968b"), hex("#ffc8bf"), hex("#fff1ee")];
  const R_NECK = [hex("#111320"), hex("#1c2033"), hex("#2a3048"), hex("#3c4462"), hex("#545f84"), hex("#7683ac"), hex("#a4b2d8")];
  const R_KEYW = [hex("#7a82a0"), hex("#a8b0c8"), hex("#d2d7e6"), hex("#eaecf4"), hex("#f8f7f0"), hex("#fffef9")];
  const R_SLV  = [hex("#4e5670"), hex("#7b85a4"), hex("#aab5d2"), hex("#d2dcf0"), hex("#edf2fc"), hex("#ffffff")];
  const R_BLUE = [hex("#11347a"), hex("#1c60c8"), hex("#349eff"), hex("#78d2ff"), hex("#c8f0ff"), hex("#ffffff")];
  const OUT_D  = hex("#221226");
  const OUT_M  = hex("#3a1b2c");
  const OUT_L  = hex("#602938");
  const RECESS = hex("#0e101b");
  const WHITE  = hex("#fffef9");

  // Rotate around center, ang = -0.32 matching keytar_16bit (neck upper-right? Wait: in keytar_16bit u=-29..-9 is left-down!)
  // Check keytar_16bit: ang=-0.32 => cos=0.949, sin=-0.314. For u<0 (left neck): dx<0, dy>0 => lower-left! Right body => upper-right!
  const ang = -0.32;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const cxBase = 82, cyBase = 83;
  const sc = 2.25; // scale from 72px 16bit (~57u) to ~134px on 164px canvas

  // Pre-build static body sprite (neck + red body + chrome stripe + slider rails) with vertical offset headroom
  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function toUV(sx, sy) {
    const dx = (sx - cxBase) / sc;
    const dy = (sy - cyBase) / sc;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  }

  function inNeck(u, v) {
    if (u < -29.5 || u > -8.5) return false;
    let hw = u < -25 ? 3.5 + (u + 29.5) * 0.16 : u < -19 ? 4.3 + (u + 25) * 0.11 : 5.0;
    if (u < -28.0) hw -= (-28.0 - u) * 0.7;
    return Math.abs(v) <= hw;
  }

  function bodyBounds(u) {
    if (u < -11.5 || u > 28.5) return null;
    let top = -8.6, bot = 8.6;
    if (u > 13.5) {
      const k = (u - 13.5) / 15;
      top = -8.6 + k * 2.6;
      bot = 8.6 + k * 5.6;
      if (u > 23) bot -= (u - 23) * 1.6;
      if (u > 26.5) { top += (u - 26.5) * 0.9; bot -= (u - 26.5) * 0.9; }
    } else if (u < -5) {
      const k = (-5 - u) / 6.5;
      top = -8.6 + k * 3.7;
      bot = 8.6 - k * 3.1;
    }
    if (u > 20.5 && u <= 28.5) top += (u - 20.5) * 0.48;
    return [top, bot];
  }

  // Paint extruded lower shell first, then front face
  for (let sy = 16; sy < S - 16; sy++) {
    for (let sx = 10; sx < S - 10; sx++) {
      const [u, v] = toUV(sx, sy);
      const [uB, vB] = toUV(sx, sy - 6.5); // extrusion thickness
      const i = sy * S + sx;
      const noise = (hash2(sx, sy) - 0.5) * 0.05;

      const bbFront = bodyBounds(u);
      const frontBody = bbFront && v >= bbFront[0] && v <= bbFront[1];
      const frontNeck = inNeck(u, v);

      const bbBack = bodyBounds(uB);
      const backBody = bbBack && vB >= bbBack[0] && vB <= bbBack[1];
      const backNeck = inNeck(uB, vB);

      if (frontBody) {
        const [top, bot] = bbFront;
        const h = bot - top;
        const tv = (v - top) / h;
        let val = 0.62 - tv * 0.36 + noise;
        // Sculpted glossy curved shoulder highlight
        if (tv < 0.24) val += (0.24 - tv) * 1.15;
        if (tv > 0.78) val -= (tv - 0.78) * 0.85;
        if (u > 15 && tv < 0.52) val += 0.14;
        // Glossy metallic candy-red reflection band across upper curve
        const streakDist = Math.abs(v - (top + 1.45));
        if (streakDist < 0.85 && u > -4 && u < 17) val += 0.28 * (1 - streakDist / 0.85);
        if (streakDist < 0.35 && u > 1 && u < 11) val = 0.96;
        // Diagonal chrome racing stripe across right wing
        const stripe = Math.abs(v - (u * 0.25 - 6.4));
        const stripe2 = Math.abs(v - (u * 0.25 - 4.7));
        if (u > 13.0 && u < 25.2 && stripe < 0.82) {
          const sv = 0.82 - stripe * 0.35 + (u < 19 ? 0.1 : -0.1);
          base[i] = sampleRamp(R_SLV, sv, sx, sy, 0.3);
        } else if (u > 13.5 && u < 24.5 && stripe2 < 0.38) {
          base[i] = sampleRamp(R_SLV, 0.70, sx, sy, 0.25);
        } else {
          // Subtle bevel groove around wing perimeter
          if (tv < 0.06 || tv > 0.94 || u > 27.6) val -= 0.14;
          base[i] = sampleRamp(R_RED, val, sx, sy, 0.45);
        }
        // Small silver strap-peg nub & control dot details on far right wing
        if (Math.hypot(u - 21.8, v - 5.2) <= 0.9) base[i] = R_SLV[4];
        if (Math.hypot(u - 24.0, v - 4.4) <= 0.65) base[i] = R_NECK[1];
        occ[i] = 1;
      } else if (frontNeck) {
        let hw = u < -25 ? 3.5 + (u + 29.5) * 0.16 : u < -19 ? 4.3 + (u + 25) * 0.11 : 5.0;
        const tv = (v + hw) / (2 * hw);
        let val = 0.56 - tv * 0.34 + noise;
        if (tv < 0.22) val += 0.24;
        if (tv > 0.80) val -= 0.22;
        if (u < -26.5 && v < -1.0) {
          base[i] = sampleRamp(R_SLV, 0.72 - tv * 0.25, sx, sy, 0.3);
        } else {
          base[i] = sampleRamp(R_NECK, val, sx, sy, 0.4);
        }
        // Recessed touch pitch-ribbon strip & modulation wheel bay on neck
        if (u >= -24.5 && u <= -17.5 && Math.abs(v - 0.1) <= 1.15) {
          base[i] = sampleRamp(R_SLV, 0.72 - (v + 1.1) * 0.2, sx, sy, 0.25);
        }
        if (u >= -22.5 && u <= -13.0 && Math.abs(v + 2.55) <= 0.75) {
          base[i] = Math.abs(u + 16.8) < 0.9 ? WHITE : RECESS;
        }
        if (u >= -15.5 && u <= -11.0 && Math.abs(v - 2.35) <= 0.9) {
          base[i] = Math.abs(u + 13.8) < 0.55 || Math.abs(u + 11.9) < 0.55 ? R_SLV[4] : RECESS;
        }
        occ[i] = 1;
      } else if (backBody) {
        const [top, bot] = bbBack;
        const tv = (vB - top) / (bot - top);
        base[i] = sampleRamp(R_RED, 0.18 - tv * 0.08 + noise * 0.6, sx, sy, 0.35);
        occ[i] = 1;
      } else if (backNeck) {
        base[i] = sampleRamp(R_NECK, 0.14 + noise * 0.5, sx, sy, 0.35);
        occ[i] = 1;
      }
    }
  }

  // Paint recessed keyboard well into static base
  for (let sy = 16; sy < S - 16; sy++) {
    for (let sx = 10; sx < S - 10; sx++) {
      const [u, v] = toUV(sx, sy);
      if (u >= -6.2 && u <= 21.6 && v >= -2.7 && v <= 6.3) {
        base[sy * S + sx] = (v < -2.1 || u < -5.7) ? RECESS : R_NECK[0];
        occ[sy * S + sx] = 1;
      }
    }
  }

  // Small red speaker grill dots on upper-left of body above keyboard
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 5; c++) {
      const u = -3.5 + c * 2.2, v = -5.4 + r * 1.4;
      const sx = Math.round(cxBase + (u * ca - v * sa) * sc);
      const sy = Math.round(cyBase + (u * sa + v * ca) * sc);
      base[sy * S + sx] = R_RED[1];
      base[sy * S + sx + 1] = R_RED[0];
    }
  }

  // Silver grip collar accent joining neck to red body
  for (let sy = 16; sy < S - 16; sy++) {
    for (let sx = 10; sx < S - 10; sx++) {
      const [u, v] = toUV(sx, sy);
      if (u >= -10.8 && u <= -9.8 && v >= -4.8 && v <= 4.9) {
        base[sy * S + sx] = sampleRamp(R_SLV, 0.78 - (v + 5) * 0.05, sx, sy, 0.25);
        occ[sy * S + sx] = 1;
      }
    }
  }

  // Selective outline around static sprite
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 96 ? OUT_D : y < 60 ? OUT_L : OUT_M;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (!base[i] && y > 82 && occ[i - S] && !occ[i + S]) base[i] = OUT_D;
    }
  }

  // Precompute bounding box of base for fast row-blitting bob
  let bx0 = S, bx1 = 0, by0 = S, by1 = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (base[y * S + x]) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  }

  const blackIdx = [0, 1, 3, 4, 5];

  function drawKeyQuad(u0, u1, v0, v1, bob, ramp, bias, isPressed, isBlack) {
    // Project 4 corners to get tight screen bbox
    const pts = [
      [u0, v0], [u1, v0], [u1, v1], [u0, v1]
    ].map(([u, v]) => [cxBase + (u * ca - v * sa) * sc, cyBase + bob + (u * sa + v * ca) * sc]);
    const minX = clamp(Math.floor(Math.min(...pts.map(p => p[0]))), 0, S - 1);
    const maxX = clamp(Math.ceil(Math.max(...pts.map(p => p[0]))), 0, S - 1);
    const minY = clamp(Math.floor(Math.min(...pts.map(p => p[1]))), 0, S - 1);
    const maxY = clamp(Math.ceil(Math.max(...pts.map(p => p[1]))), 0, S - 1);
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const [u, v] = toUV(sx, sy - bob);
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        const tu = (u - u0) / (u1 - u0);
        const tv = (v - v0) / (v1 - v0);
        let shade;
        if (isBlack) {
          shade = 0.25 + (1 - tv) * 0.35 + (tu < 0.28 ? 0.2 : tu > 0.78 ? -0.18 : 0);
          if (tv > 0.84) shade = 0.08;
        } else {
          shade = isPressed ? 0.38 + tv * 0.14 : 0.90 - tv * 0.14;
          if (tv > 0.80) shade = isPressed ? 0.16 : 0.56 - (tv - 0.80) * 1.4;
          if (tu > 0.84) shade -= 0.18;
          if (!isPressed && tv < 0.16 && tu < 0.72) shade = 0.98;
          if (isPressed && tv < 0.16) shade = 0.12;
        }
        out[sy * S + sx] = sampleRamp(ramp, shade + bias, sx, sy, 0.28);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 2.5);
    out.fill(0);

    // Blit shifted static body
    for (let y = by0; y <= by1; y++) {
      const dy = y + bob;
      if (dy < 0 || dy >= S) continue;
      const srcRow = y * S;
      const dstRow = dy * S;
      for (let x = bx0; x <= bx1; x++) {
        const c = base[srcRow + x];
        if (c) out[dstRow + x] = c;
      }
    }

    // 7 waving white keys along body
    for (let k = 0; k < 7; k++) {
      const wave = Math.sin(phase - k * 0.85);
      const pressed = wave > 0.45;
      const u0 = -5.1 + k * 3.78;
      const u1 = u0 + 3.05;
      const v0 = -2.2 + (pressed ? 0.85 : 0);
      const v1 = 5.8 + (pressed ? 0.35 : 0);
      if (pressed) {
        drawKeyQuad(u0, u1, -2.2, v0, bob, R_NECK, -0.35, true, true);
      }
      drawKeyQuad(u0, u1, v0, v1, bob, R_KEYW, 0, pressed, false);
    }

    // 5 glossy black keys
    for (const bk of blackIdx) {
      const u0 = -2.6 + bk * 3.78;
      drawKeyQuad(u0, u0 + 1.85, -2.2, 1.85, bob, R_NECK, -0.05, false, true);
      // Glint on black key top-left
      const gx = Math.round(cxBase + ((u0 + 0.4) * ca - (-1.4) * sa) * sc);
      const gy = Math.round(cyBase + bob + ((u0 + 0.4) * sa + (-1.4) * ca) * sc);
      out[gy * S + gx] = R_SLV[4];
    }

    // Blinking glowing blue LED lamp on left control neck
    const blink = Math.sin(phase * 3);
    const lU = -25.8, lV = -0.2;
    const lx = Math.round(cxBase + (lU * ca - lV * sa) * sc);
    const ly = Math.round(cyBase + bob + (lU * sa + lV * ca) * sc);
    const glowR = blink > 0.35 ? 7 : blink > -0.2 ? 4 : 3;
    for (let dy = -glowR; dy <= glowR; dy++) {
      for (let dx = -glowR; dx <= glowR; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > glowR) continue;
        const px = lx + dx, py = ly + dy;
        if (px < 0 || px >= S || py < 0 || py >= S) continue;
        if (d <= 2.3) {
          out[py * S + px] = blink > 0.35 ? (d < 1.2 ? WHITE : R_BLUE[4]) : blink > -0.2 ? R_BLUE[2] : R_BLUE[1];
        } else if (blink > -0.1) {
          const bayerOn = (BAYER[((py & 3) << 2) | (px & 3)] / 16) < (1 - d / glowR) * (blink > 0.35 ? 0.85 : 0.45);
          if (bayerOn) out[py * S + px] = d < 4.5 ? R_BLUE[3] : R_BLUE[2];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return keytar_hi;
},
function(){
const electricbass_hi = (() => {
  // Electric bass 12fps / 24 frames
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.5) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_NAVY = [hex("#0e1330"), hex("#172252"), hex("#22347a"), hex("#324da2"), hex("#476bc8"), hex("#6892e6"), hex("#96bcf5"), hex("#cce0fc"), hex("#f2f7ff")];
  const R_MAP  = [hex("#6a4224"), hex("#966035"), hex("#be844c"), hex("#daa464"), hex("#ecc286"), hex("#f8dca8")];
  const R_ROSE = [hex("#241414"), hex("#3c231e"), hex("#58352a"), hex("#754a3a"), hex("#966450")];
  const R_PG   = [hex("#949eb6"), hex("#b8c2d6"), hex("#d5dceb"), hex("#e8edf5"), hex("#f6f8fc"), hex("#ffffff")];
  const R_SLV  = [hex("#485068"), hex("#737e9e"), hex("#a2aecb"), hex("#ccd6ea"), hex("#eaf0fa"), hex("#ffffff")];
  const R_BLK  = [hex("#10121d"), hex("#1d2133"), hex("#303650"), hex("#4b5476")];
  const OUT_D  = hex("#121024");
  const OUT_M  = hex("#1f1e3a");
  const OUT_L  = hex("#3b416c");
  const WHITE  = hex("#ffffff");

  const ang = -Math.PI / 4;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const cx = 82, cy = 83;
  const sc = 2.02;

  function toUV(sx, sy) {
    const dx = (sx - cx) / sc;
    const dy = (sy - cy) / sc;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  }
  function toXY(u, v) {
    return [Math.round(cx + (u * ca - v * sa) * sc), Math.round(cy + (u * sa + v * ca) * sc)];
  }

  function inBody(u, v) {
    const lower = ((u + 20) * (u + 20)) / 121 + (v * v) / 169 <= 1;
    const upper = ((u + 12) * (u + 12)) / 64 + ((v + 1.5) * (v + 1.5)) / 82 <= 1;
    const topHorn = ((u + 5) * (u + 5)) / 36 + ((v + 8.5) * (v + 8.5)) / 11 <= 1;
    const botHorn = ((u + 7) * (u + 7)) / 24 + ((v - 7.8) * (v - 7.8)) / 9.5 <= 1;
    const cutTop = ((u + 2.5) * (u + 2.5)) / 16 + ((v + 4.8) * (v + 4.8)) / 6.5 <= 1;
    const cutBot = ((u + 3) * (u + 3)) / 14 + ((v - 4.5) * (v - 4.5)) / 6 <= 1;
    return (lower || upper || topHorn || botHorn) && !cutTop && !cutBot;
  }

  function inPickguard(u, v) {
    const d1 = ((u + 16) * (u + 16)) / 42 + ((v - 2.5) * (v - 2.5)) / 34 <= 1;
    const d2 = ((u + 11) * (u + 11)) / 25 + ((v - 1.5) * (v - 1.5)) / 22 <= 1;
    return d1 || d2;
  }

  function inHeadstock(u, v) {
    if (u < 24.5 || u > 35.5) return false;
    const top = -3.1 - (u > 27 ? Math.min(2.1, (u - 27) * 0.9) : 0);
    const bot = 2.6 + (u > 29 ? (35.2 - u) * 0.25 : 0);
    if (v < top || v > bot) return false;
    if (u > 32) {
      const edge = ((u - 32.8) * (u - 32.8)) / 10 + ((v - 0.1) * (v - 0.1)) / 21;
      if (edge > 1) return false;
    }
    return true;
  }

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);
  const pgMask = new Uint8Array(S * S);

  for (let sy = 6; sy < S - 6; sy++) {
    for (let sx = 6; sx < S - 6; sx++) {
      const i = sy * S + sx;
      const [u, v] = toUV(sx, sy);
      const [uB, vB] = toUV(sx - 2, sy - 4.5);
      const noise = (hash2(sx, sy) - 0.5) * 0.04;

      if (inBody(u, v)) {
        // Metallic navy contoured bass body with glossy sky reflections
        const edge = !inBody(u - 0.9, v) || !inBody(u + 0.9, v) || !inBody(u, v - 0.9) || !inBody(u, v + 0.9);
        const contour = Math.min(1, Math.hypot((u + 18) / 14, v / 13));
        let val = 0.44 - v * 0.028 + (u + 20) * 0.008 + noise;
        if (v < -6.0 && u > -26 && u < -2) val += 0.24;
        if (v < -8.6 && u > -22 && u < -9) val = 0.88;
        if (u > -9 && v < -8.0) val += 0.22; // top horn glossy ridge
        if (v > 7.2 || u < -26) val -= 0.22;
        if (edge) val += v < 0 ? 0.12 : -0.18;
        // Subtle metallic flake shimmer
        if (snoise(sx * 0.65, sy * 0.65) > 0.78 && val > 0.35) val += 0.10;
        base[i] = sampleRamp(R_NAVY, val, sx, sy, 0.45);
        occ[i] = 1;

        // White pickguard mask & static pearl base (dynamic sheen drawn per frame)
        if (inPickguard(u, v)) {
          pgMask[i] = 1;
          base[i] = sampleRamp(R_PG, 0.65 - v * 0.03 + noise, sx, sy, 0.3);
        }
      } else if (inBody(uB, vB)) {
        base[i] = sampleRamp(R_NAVY, 0.14 + noise * 0.5, sx, sy, 0.35);
        occ[i] = 1;
      }

      // Long slender maple neck & rosewood fretboard
      if (u >= -8.5 && u <= 25.2) {
        const hw = 3.9 - ((u + 8.5) / 33.7) * 0.68;
        if (Math.abs(v) <= hw + 0.9) {
          if (Math.abs(v) > hw) {
            base[i] = sampleRamp(R_MAP, v < 0 ? 0.80 : 0.25, sx, sy, 0.3);
          } else {
            const grain = (snoise(u * 0.22, v * 1.4) - 0.5) * 0.18;
            let val = 0.56 - v * 0.08 + grain;
            // Frets
            const fretPhase = (u + 8.0) % 3.8;
            if (u > -7.2 && u < 24.4 && (fretPhase < 0.36 || fretPhase > 3.65)) {
              base[i] = sampleRamp(R_SLV, 0.72 - v * 0.06, sx, sy, 0.2);
            } else {
              base[i] = sampleRamp(R_ROSE, val, sx, sy, 0.4);
            }
            // Pearl dot inlays at standard frets
            for (const du of [-0.5, 7.1, 14.7, 22.3]) {
              if (Math.hypot(u - du, v) <= 0.88) base[i] = R_PG[4];
            }
          }
          occ[i] = 1;
        }
      }

      // Maple headstock with wood grain
      if (inHeadstock(u, v)) {
        const grain = (snoise(u * 0.45, v * 1.2) - 0.5) * 0.18;
        let val = 0.66 - v * 0.08 + grain;
        if (v < -2.5) val += 0.18;
        base[i] = sampleRamp(R_MAP, val, sx, sy, 0.4);
        occ[i] = 1;
      }
    }
  }

  // Bone nut at neck-headstock junction
  for (let v = -3.2; v <= 3.2; v += 0.35) {
    const [x, y] = toXY(24.7, v);
    base[y * S + x] = WHITE;
  }

  // Split-coil bass pickup (dark molded housing + pole pieces)
  for (let u = -17.5; u <= -13.0; u += 0.35) {
    for (let v = -4.2; v <= 4.2; v += 0.35) {
      const [x, y] = toXY(u, v);
      const isEdge = u < -17 || u > -13.5 || v < -3.7 || v > 3.7;
      base[y * S + x] = isEdge ? R_BLK[0] : v < 0 ? R_BLK[2] : R_BLK[1];
      pgMask[y * S + x] = 0;
    }
  }
  for (const [pu, pv] of [[-16.2, -2.5], [-16.2, -0.8], [-14.2, 0.8], [-14.2, 2.5]]) {
    for (let dv = -0.6; dv <= 0.6; dv += 0.35) for (let du = -0.6; du <= 0.6; du += 0.35) {
      if (du * du + dv * dv <= 0.45) {
        const [x, y] = toXY(pu + du, pv + dv);
        base[y * S + x] = du < 0 && dv < 0 ? WHITE : R_SLV[2];
      }
    }
  }

  // Heavy chrome bridge plate + 4 saddle barrels
  for (let u = -25.4; u <= -20.8; u += 0.35) {
    for (let v = -4.3; v <= 4.3; v += 0.35) {
      const [x, y] = toXY(u, v);
      const edge = u < -24.9 || u > -21.2 || Math.abs(v) > 3.9;
      base[y * S + x] = sampleRamp(R_SLV, edge ? 0.35 : 0.72 - v * 0.08, x, y, 0.25);
      pgMask[y * S + x] = 0;
    }
  }
  for (let s = 0; s < 4; s++) {
    const sv = -2.4 + s * 1.6;
    for (let du = -0.9; du <= 0.9; du += 0.35) {
      const [x, y] = toXY(-23.0 + du, sv);
      base[y * S + x] = du < 0 ? WHITE : R_SLV[3];
    }
  }

  // Three knurled chrome control knobs + output jack
  for (const [ku, kv, kr] of [[-19.2, 8.2, 1.9], [-14.5, 9.2, 1.9], [-22.6, 6.2, 1.35]]) {
    for (let dv = -kr; dv <= kr; dv += 0.35) {
      for (let du = -kr; du <= kr; du += 0.35) {
        const d = Math.hypot(du, dv);
        if (d <= kr) {
          const [x, y] = toXY(ku + du, kv + dv);
          const sv = 0.85 - (d / kr) * 0.45 - (du + dv) * 0.12;
          base[y * S + x] = sampleRamp(R_SLV, sv, x, y, 0.25);
          pgMask[y * S + x] = 0;
        }
      }
    }
    const [hx, hy] = toXY(ku - 0.5, kv - 0.5);
    base[hy * S + hx] = WHITE;
  }

  // Four chunky clover bass tuning pegs along headstock top edge
  for (let p = 0; p < 4; p++) {
    const pu = 26.6 + p * 2.3;
    // Peg post on headstock face
    for (let dv = -0.8; dv <= 0.8; dv += 0.35) for (let du = -0.8; du <= 0.8; du += 0.35) {
      if (du * du + dv * dv <= 0.7) {
        const [x, y] = toXY(pu + du, -1.5 + dv);
        base[y * S + x] = du < 0 ? WHITE : R_SLV[2];
        occ[y * S + x] = 1;
      }
    }
    // Shaft rising to clover key
    for (let pv = -7.1; pv <= -3.0; pv += 0.35) {
      for (let du = -0.45; du <= 0.45; du += 0.35) {
        const [x, y] = toXY(pu + du, pv);
        base[y * S + x] = sampleRamp(R_SLV, du < 0 ? 0.82 : 0.38, x, y, 0.25);
        occ[y * S + x] = 1;
      }
    }
    // Clover key head
    for (let dv = -1.3; dv <= 1.3; dv += 0.35) for (let du = -1.45; du <= 1.45; du += 0.35) {
      if ((du * du) / 2.1 + (dv * dv) / 1.6 <= 1) {
        const [x, y] = toXY(pu + du, -7.5 + dv);
        base[y * S + x] = sampleRamp(R_SLV, 0.78 - (du + dv) * 0.22, x, y, 0.25);
        occ[y * S + x] = 1;
      }
    }
    const [tx, ty] = toXY(pu - 0.5, -7.9);
    base[ty * S + tx] = WHITE;
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 96 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Precompute pickguard pixel list for ultra-fast traveling glossy sheen!
  const pgPixels = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    if (pgMask[i]) {
      const [u, v] = toUV(x, y);
      pgPixels.push(i, u + v * 0.55, base[i]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    out.set(base);

    // 1. Traveling glossy highlight sweep across white pickguard
    const sheenPos = -24 + (t / N) * 28;
    for (let k = 0; k < pgPixels.length; k += 3) {
      const idx = pgPixels[k];
      const diag = pgPixels[k + 1];
      const d = Math.abs(diag - sheenPos);
      if (d < 1.2) out[idx] = WHITE;
      else if (d < 2.6) out[idx] = R_PG[4];
      else if (d < 3.4) out[idx] = R_PG[3];
    }

    // 2. Four thick silver wound bass strings vibrating one after another
    const activeStr = Math.floor(t / 6); // 0..3
    const strLocal = t % 6;
    for (let s = 0; s < 4; s++) {
      const baseV = -2.4 + s * 1.6;
      const isAct = s === activeStr;
      const amp = isAct ? Math.sin(strLocal * 2.15) * 1.15 * (1 - strLocal / 7.5) : 0;
      const halfThick = s === 0 ? 0.55 : s === 1 ? 0.45 : s === 2 ? 0.35 : 0.25;
      for (let u = -23.0; u <= 26.2; u += 0.32) {
        const env = u > -22 && u < 24.4 ? Math.sin(((u + 22) / 46.4) * Math.PI) : 0;
        const vOff = baseV + amp * env;
        const wound = Math.floor(u * 2.2) & 1;
        const scBright = isAct && strLocal < 4 ? WHITE : (wound ? R_SLV[4] : R_SLV[3]);
        const scShade = wound ? R_SLV[2] : R_SLV[1];
        const [x0, y0] = toXY(u, vOff);
        out[y0 * S + x0] = scBright;
        if (halfThick >= 0.45) {
          const [x1, y1] = toXY(u, vOff + halfThick);
          out[y1 * S + x1] = scShade;
        }
        // Subtle twin ghost shimmer when plucked hard
        if (isAct && Math.abs(amp) > 0.35 && (Math.round(u) & 1) === 0) {
          const [gx, gy] = toXY(u, baseV - amp * env * 0.7);
          out[gy * S + gx] = R_SLV[3];
        }
      }
      // Subtle specular glint spark at pickup pluck point
      if (isAct && strLocal < 3) {
        const [sx, sy] = toXY(-10.5, baseV);
        out[sy * S + sx] = WHITE;
        out[sy * S + sx - 1] = R_SLV[4];
        out[sy * S + sx + 1] = R_SLV[4];
        out[(sy - 1) * S + sx] = R_SLV[4];
        out[(sy + 1) * S + sx] = R_SLV[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electricbass_hi;
},
function(){
const djdeck_hi = (() => {
  // Dual DJ Deck 12fps / 24 frames
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.5) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_CASE = [hex("#111320"), hex("#1b1e30"), hex("#272c44"), hex("#353b58"), hex("#474f72"), hex("#5e6992"), hex("#828fb8"), hex("#b2bee0"), hex("#e2e8f8")];
  const R_VIN  = [hex("#0c0e18"), hex("#141724"), hex("#1f2438"), hex("#2e354f"), hex("#465072"), hex("#6e7ba4"), hex("#a4b2d8")];
  const R_CYN  = [hex("#0c3468"), hex("#1664b8"), hex("#24a0ec"), hex("#64ccff"), hex("#b8eaff"), hex("#f2fcff")];
  const R_PNK  = [hex("#621242"), hex("#a82270"), hex("#e242a4"), hex("#ff7ecc"), hex("#ffc2ea"), hex("#fff2fa")];
  const R_SLV  = [hex("#4b536e"), hex("#7883a4"), hex("#a9b4d2"), hex("#d2dcf0"), hex("#edf2fc"), hex("#ffffff")];
  const R_GRN  = [hex("#164a2a"), hex("#2ea858"), hex("#58e688"), hex("#b8ffce")];
  const R_YEL  = [hex("#685010"), hex("#cc9a1e"), hex("#ffdc4c"), hex("#fff4ad")];
  const R_RED  = [hex("#62141e"), hex("#c82c3e"), hex("#ff5a6a"), hex("#ffc8cc")];
  const OUT_D  = hex("#151124");
  const OUT_M  = hex("#27203a");
  const OUT_L  = hex("#453f64");
  const RECESS = hex("#0b0d16");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Trapezoidal 3/4 oblique wide DJ controller deck (y:42..123, x widens 23..140 -> 13..150)
  for (let y = 42; y <= 104; y++) {
    const k = (y - 42) / 62;
    const xL = Math.round(23 - k * 10);
    const xR = Math.round(140 + k * 10);
    for (let x = xL; x <= xR; x++) {
      if (y === 42 && (x < xL + 3 || x > xR - 3)) continue;
      const brush = (snoise(x * 0.08, y * 0.65) - 0.5) * 0.09 + (hash2(x, y) - 0.5) * 0.04;
      let v = 0.36 - k * 0.09 + brush;
      if (y === 42) v = 0.88;
      else if (y === 43) v = 0.68;
      else if (y === 44) v = 0.50;
      else if (x <= xL + 2 || x >= xR - 2) v = 0.16;
      else if (y >= 102) v = 0.16;
      setB(x, y, sampleRamp(R_CASE, v, x, y, 0.42));
    }
  }
  // Front thick vertical skirt (y:105..124)
  for (let y = 105; y <= 124; y++) {
    const t = (y - 105) / 19;
    for (let x = 13; x <= 150; x++) {
      if (y >= 121 && (x < 13 + (y - 120) * 1.4 || x > 150 - (y - 120) * 1.4)) continue;
      const brush = (hash2(x, y) - 0.5) * 0.04;
      let v = 0.32 - t * 0.20 + brush;
      if (y === 105) v = 0.62;
      else if (y === 106) v = 0.44;
      else if (x < 17 || x > 146) v -= 0.10;
      if (y >= 122) v = 0.08;
      setB(x, y, sampleRamp(R_CASE, v, x, y, 0.38));
    }
  }
  // Front headphone jack ports & cyan power accent bar
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    const d = Math.hypot(dx, dy);
    if (d <= 3.2) setB(28 + dx, 113 + dy, d < 1.5 ? RECESS : sampleRamp(R_SLV, 0.72 - dy * 0.15, 28 + dx, 113 + dy, 0.2));
    if (d <= 2.2) setB(38 + dx, 113 + dy, d < 1.1 ? RECESS : sampleRamp(R_SLV, 0.68 - dy * 0.15, 38 + dx, 113 + dy, 0.2));
  }
  for (let y = 111; y <= 115; y++) for (let x = 124; x <= 136; x++) {
    setB(x, y, y === 111 || y === 115 ? RECESS : sampleRamp(R_CYN, y === 112 ? 0.85 : 0.62, x, y, 0.2));
  }
  // Subtle rubber foot nubs
  for (const fx of [22, 132]) for (let y = 124; y <= 126; y++) for (let x = fx; x < fx + 10; x++) {
    if (y === 126 && (x === fx || x === fx + 9)) continue;
    setB(x, y, hex("#0d0f18"));
  }

  // Center mixer faceplate recess (x:65..98, y:47..99)
  for (let y = 47; y <= 99; y++) {
    for (let x = 65; x <= 98; x++) {
      let v = 0.26;
      if (y === 47 || x === 65) v = 0.10;
      else if (y === 99 || x === 98) v = 0.44;
      else if (x === 66 || x === 97) v = 0.14;
      setB(x, y, sampleRamp(R_CASE, v, x, y, 0.3));
    }
  }
  // Small static EQ knob tops (2 cols x 3 rows in upper mixer)
  for (const kx of [71, 92]) {
    for (const ky of [52, 59, 66]) {
      for (let dy = -2; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.7) setB(kx + dx, ky + dy, dy > 1.8 ? RECESS : sampleRamp(R_SLV, 0.72 - (dx + dy) * 0.16, kx + dx, ky + dy, 0.25));
      }
      setB(kx - 1, ky - 1, WHITE);
    }
  }

  // Channel pitch tempo fader slots beside outer decks
  for (const fx of [61, 102]) {
    for (let y = 55; y <= 84; y++) setB(fx, y, RECESS);
    for (let y = 56; y <= 83; y += 3) { setB(fx - 2, y, R_CASE[5]); setB(fx + 2, y, R_CASE[5]); }
  }
  // Main vertical fader slots inside center mixer
  for (const fx of [71, 92]) {
    for (let y = 71; y <= 89; y++) { setB(fx, y, RECESS); setB(fx + 1, y, RECESS); }
    for (let y = 72; y <= 88; y += 4) { setB(fx - 2, y, R_CASE[6]); setB(fx + 3, y, R_CASE[6]); }
  }
  // Horizontal crossfader slot
  for (let x = 73; x <= 90; x++) { setB(x, 94, RECESS); setB(x, 95, RECESS); }
  for (let x = 74; x <= 89; x += 3) { setB(x, 92, R_CASE[6]); }

  // Selective outline around chassis
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 106 ? OUT_D : y < 50 ? OUT_L : OUT_M;
      }
    }
  }

  function setO(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    out[y * S + x] = c;
  }
  function rectO(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setO(x + i, y + j, c);
  }

  function drawPlatter(cx, cy, ramp, spinAng) {
    const rx = 28, ry = 23;
    // Outer shadow skirt under elevated jog wheel
    for (let dy = -ry; dy <= ry + 3; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        if (dy <= 6) continue;
        const d = Math.hypot(dx / rx, (dy - 2) / ry);
        if (d <= 1.03) setO(cx + dx, cy + dy, RECESS);
      }
    }
    const cosS = Math.cos(spinAng), sinS = Math.sin(spinAng);
    const cosS2 = -cosS, sinS2 = -sinS;
    for (let dy = -ry; dy <= ry; dy++) {
      const ny = dy / ry;
      const ny2 = ny * ny;
      for (let dx = -rx; dx <= rx; dx++) {
        const nx = dx / rx;
        const d2 = nx * nx + ny2;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        const px = cx + dx, py = cy + dy;
        let col;
        if (d >= 0.87) {
          const rimLit = 0.62 - ny * 0.25 - nx * 0.16;
          col = sampleRamp(ramp, rimLit, px, py, 0.28);
          if (d >= 0.94 && ny > 0.2) col = ramp[0];
        } else if (d >= 0.77) {
          const a = Math.atan2(ny, nx);
          const dimple = Math.sin(a * 24 + spinAng * 1.5) > 0.55 ? -0.22 : 0;
          col = sampleRamp(R_SLV, 0.58 - ny * 0.24 - nx * 0.18 + dimple, px, py, 0.3);
        } else if (d >= 0.31) {
          const groove = Math.sin(d * 68) * 0.08;
          const ux = nx / d, uy = ny / d;
          const c1 = ux * cosS + uy * sinS;
          const c2 = ux * cosS2 + uy * sinS2;
          let v = 0.22 + groove;
          const staticSpec = Math.abs(uy * 0.796 + ux * 0.605);
          if (staticSpec < 0.22) v += 0.30 * (1 - staticSpec / 0.22);
          col = sampleRamp(R_VIN, v, px, py, 0.35);
          if (c1 > 0.975 && d < 0.73) {
            col = sampleRamp(R_VIN, 0.66 + (c1 - 0.975) * 12, px, py, 0.25);
          } else if (c2 > 0.985 && d < 0.72) {
            col = sampleRamp(ramp, 0.80, px, py, 0.2);
          }
        } else {
          const dot = nx * cosS + ny * sinS;
          col = dot > d * 0.72 ? ramp[4] : sampleRamp(ramp, 0.66 - ny * 0.38, px, py, 0.25);
          if (d < 0.13) col = R_SLV[2];
        }
        setO(px, py, col);
      }
    }
    const mx = Math.round(cx + cosS * 16.5);
    const my = Math.round(cy + sinS * 13.5);
    rectO(mx - 1, my - 1, 3, 2, WHITE);
    rectO(cx - 1, cy - 1, 3, 3, R_SLV[3]);
    setO(cx, cy - 1, WHITE);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    out.set(base);

    // 1. Two spinning backlit platters (left cyan, right pink)
    drawPlatter(42, 72, R_CYN, phase);
    drawPlatter(121, 72, R_PNK, -phase + 1.2);

    // 2. Cue performance pads beneath each platter (4 cyan left, 4 pink right)
    for (let p = 0; p < 4; p++) {
      const lx = 20 + p * 10;
      const rx = 104 + p * 10;
      const litL = (t % 12) >= p * 3 && (t % 12) < (p + 1) * 3;
      const litR = ((t + 6) % 12) >= p * 3 && ((t + 6) % 12) < (p + 1) * 3;
      rectO(lx, 96, 8, 5, RECESS);
      rectO(lx + 1, 97, 6, 3, litL ? R_CYN[4] : R_CYN[1]);
      if (litL) rectO(lx + 2, 97, 4, 1, WHITE);
      rectO(rx, 96, 8, 5, RECESS);
      rectO(rx + 1, 97, 6, 3, litR ? R_PNK[4] : R_PNK[1]);
      if (litR) rectO(rx + 2, 97, 4, 1, WHITE);
    }

    // 3. Moving channel fader caps
    const fL = 78 + Math.round(Math.sin(phase) * 5);
    const fR = 78 - Math.round(Math.sin(phase) * 5);
    for (const [fx, fy] of [[68, fL], [89, fR]]) {
      rectO(fx, fy + 4, 7, 2, RECESS);
      rectO(fx, fy, 7, 4, R_SLV[3]);
      rectO(fx, fy, 7, 1, WHITE);
      rectO(fx, fy + 3, 7, 1, R_SLV[1]);
      rectO(fx + 1, fy + 2, 5, 1, RECESS);
    }

    // 4. Horizontal crossfader moving knob
    const cfX = 80 + Math.round(Math.sin(phase) * 5);
    rectO(cfX, 92, 4, 6, R_SLV[3]);
    rectO(cfX, 92, 4, 1, WHITE);
    rectO(cfX, 97, 4, 1, R_SLV[1]);
    rectO(cfX + 1, 93, 1, 4, RECESS);

    // 5. Dual animated LED VU meter bars in center (alternating rhythm!)
    const lvlL = Math.round(4.5 + 3.5 * Math.sin(phase * 2));
    const lvlR = Math.round(4.5 + 3.5 * Math.sin(phase * 2 + Math.PI));
    for (let i = 0; i < 8; i++) {
      const ly = 84 - i * 4;
      const ramp = i >= 6 ? R_RED : i >= 4 ? R_YEL : R_GRN;
      rectO(77, ly, 4, 3, i < lvlL ? ramp[2] : RECESS);
      if (i < lvlL) setO(78, ly, ramp[3]);
      rectO(82, ly, 4, 3, i < lvlR ? ramp[2] : RECESS);
      if (i < lvlR) setO(83, ly, ramp[3]);
    }

    // Specular glints on top edge corners
    rectO(28, 42, 6, 1, WHITE);
    rectO(129, 42, 4, 1, WHITE);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return djdeck_hi;
},
function(){
const drummachine_hi = (() => {
  // Retro Drum Machine 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.5) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_GRAY = [hex("#383d4d"), hex("#545b6e"), hex("#747c90"), hex("#969eb2"), hex("#b6bdd0"), hex("#cfd5e4"), hex("#e4e8f2"), hex("#f5f7fc")];
  const R_DARK = [hex("#11121c"), hex("#1c1f2e"), hex("#2a2e42"), hex("#3c425c"), hex("#545d7e")];
  const R_RED  = [hex("#6a161e"), hex("#a8242c"), hex("#d83c3e"), hex("#f2625e"), hex("#ff9e96"), hex("#ffe2de")];
  const R_ORG  = [hex("#6c2e0e"), hex("#b05218"), hex("#e27c24"), hex("#f8a642"), hex("#ffd07c"), hex("#fff2cf")];
  const R_YEL  = [hex("#6a500c"), hex("#b28a18"), hex("#e4bc28"), hex("#f8dc56"), hex("#fff09c"), hex("#fffce0")];
  const R_WHT  = [hex("#6e7488"), hex("#a2a8bc"), hex("#c8cedc"), hex("#e2e5ee"), hex("#f2f4f8"), hex("#ffffff")];
  const R_LCD  = [hex("#0e2e2a"), hex("#1c584e"), hex("#36a686"), hex("#76efb8"), hex("#d2ffea")];
  const R_LED  = [hex("#58121c"), hex("#a81e2c"), hex("#ff3848"), hex("#ff9ea4"), hex("#fff0ee")];
  const OUT_D  = hex("#201826");
  const OUT_M  = hex("#362c3e");
  const OUT_L  = hex("#564e64");
  const RECESS = hex("#0f111a");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Sloped retro gray tabletop housing (y:38..108, widening 21..142 -> 14..149)
  for (let y = 38; y <= 108; y++) {
    const k = (y - 38) / 70;
    const xL = Math.round(21 - k * 7);
    const xR = Math.round(142 + k * 7);
    for (let x = xL; x <= xR; x++) {
      if (y === 38 && (x < xL + 2 || x > xR - 2)) continue;
      const grain = (snoise(x * 0.25, y * 0.25) - 0.5) * 0.08 + (hash2(x, y) - 0.5) * 0.05;
      let v = 0.66 - k * 0.14 + grain;
      if (y === 38) v = 0.96;
      else if (y === 39) v = 0.84;
      else if (y === 40) v = 0.74;
      else if (x <= xL + 2 || x >= xR - 2) v = 0.26;
      else if (y >= 106) v = 0.34;
      setB(x, y, sampleRamp(R_GRAY, v, x, y, 0.42));
    }
  }
  // Vertical front skirt (y:109..126)
  for (let y = 109; y <= 126; y++) {
    const t = (y - 109) / 17;
    for (let x = 14; x <= 149; x++) {
      if (y >= 123 && (x < 14 + (y - 122) * 1.5 || x > 149 - (y - 122) * 1.5)) continue;
      const grain = (hash2(x, y) - 0.5) * 0.05;
      let v = 0.44 - t * 0.26 + grain;
      if (y === 109) v = 0.72;
      else if (y === 110) v = 0.54;
      else if (x < 18 || x > 145) v -= 0.12;
      setB(x, y, sampleRamp(R_GRAY, v, x, y, 0.4));
    }
  }

  // Dark upper control strip (classic TR-808 band)
  for (let y = 45; y <= 75; y++) {
    const k = (y - 38) / 70;
    const xL = Math.round(25 - k * 5);
    const xR = Math.round(138 + k * 5);
    for (let x = xL; x <= xR; x++) {
      let v = 0.36;
      if (y === 45 || x === xL) v = 0.12;
      else if (y === 75 || x === xR) v = 0.58;
      else if (y === 46) v = 0.18;
      setB(x, y, sampleRamp(R_DARK, v, x, y, 0.32));
    }
  }
  // Classic tri-color retro racing stripes on left of dark band
  const stripes = [[50, R_RED], [57, R_ORG], [64, R_YEL]];
  for (const [sy, ramp] of stripes) {
    for (let y = sy; y < sy + 5; y++) for (let x = 27; x <= 47; x++) {
      setB(x, y, y === sy ? ramp[4] : y === sy + 4 ? ramp[1] : ramp[2]);
    }
  }
  // Beveled dark housing for mini tempo LCD readout
  for (let y = 49; y <= 65; y++) for (let x = 51; x <= 75; x++) {
    setB(x, y, (y < 51 || x < 53) ? RECESS : (y > 63 || x > 73) ? R_DARK[4] : R_LCD[0]);
  }
  // Tiny horizontal divider strip above 16-step row
  for (let y = 78; y <= 84; y++) for (let x = 20; x <= 143; x++) {
    setB(x, y, y === 78 ? R_GRAY[1] : y === 84 ? R_GRAY[2] : R_DARK[1]);
  }
  // Group brackets marking 4x4 step groups
  for (let g = 0; g < 4; g++) {
    const gx = 20 + g * 31;
    for (let x = gx; x < gx + 28; x++) setB(x, 79, g === 0 ? R_RED[3] : g === 1 ? R_ORG[3] : g === 2 ? R_YEL[3] : R_WHT[4]);
  }

  // Two rows of 6 detailed mini voice knobs with colored indicator caps
  const knobCols = [R_RED, R_ORG, R_YEL, R_WHT, R_ORG, R_RED];
  for (let i = 0; i < 6; i++) {
    const kx = 84 + i * 9;
    for (let r = 0; r < 2; r++) {
      const ky = 54 + r * 13;
      for (let dy = -3; dy <= 4; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.6) {
          if (dy > 1.8 && d > 2.2) setB(kx + dx, ky + dy, RECESS);
          else if (d <= 2.3) setB(kx + dx, ky + dy, sampleRamp(knobCols[(i + r * 2) % 6], 0.72 - (dx + dy) * 0.14, kx + dx, ky + dy, 0.25));
          else setB(kx + dx, ky + dy, sampleRamp(R_DARK, 0.45 - (dx + dy) * 0.14, kx + dx, ky + dy, 0.25));
        }
      }
      setB(kx, ky - 1, WHITE);
    }
  }

  // Subtle corner chassis screws
  for (const [sx, sy] of [[25, 41], [138, 41], [19, 104], [144, 104]]) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      setB(sx + dx, sy + dy, dx === 0 && dy === 0 ? R_GRAY[1] : R_GRAY[5]);
    }
  }

  // Front stop / tap auxiliary buttons next to start/play lamp
  for (let i = 0; i < 3; i++) {
    const bx = 48 + i * 11;
    for (let y = 113; y <= 120; y++) for (let x = bx; x < bx + 8; x++) {
      setB(x, y, y === 113 ? R_GRAY[6] : y === 120 ? R_GRAY[0] : R_DARK[2]);
    }
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 108 ? OUT_D : y < 44 ? OUT_L : OUT_M;
      }
    }
  }

  function setO(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    out[y * S + x] = c;
  }
  function rectO(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setO(x + i, y + j, c);
  }

  const stepRamps = [R_RED, R_ORG, R_YEL, R_WHT];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const active = Math.floor(t / 2) % 16;
    out.set(base);

    // 1. Mini LCD tempo readout pulses bars with beat
    rectO(53, 51, 21, 13, R_LCD[0]);
    for (let x = 55; x <= 71; x += 4) rectO(x, 53, 2, 9, R_LCD[1]);
    const bars = 2 + (active % 4) + ((active & 4) ? 1 : 0);
    for (let b = 0; b < 5; b++) {
      const bx = 55 + b * 4;
      const lit = b < bars;
      rectO(bx, lit ? 54 + (4 - b) : 60, 2, lit ? 8 - (4 - b) : 2, lit ? R_LCD[3] : R_LCD[1]);
      if (lit) setO(bx, 54 + (4 - b), R_LCD[4]);
    }

    // 2. Sixteen sculpted TR-808 step buttons (4 red, 4 orange, 4 yellow, 4 white)
    // Plus glowing running red dot LED right above each step key!
    for (let i = 0; i < 16; i++) {
      const group = (i / 4) | 0;
      const bx = 20 + group * 31 + (i % 4) * 7;
      const isLit = i === active;
      const ramp = stepRamps[group];

      // Recessed LED lens above button
      rectO(bx + 1, 81, 4, 3, isLit ? R_LED[2] : R_LED[0]);
      if (isLit) {
        rectO(bx + 2, 81, 2, 2, WHITE);
        // Subtle red glow halo onto dark strip
        setO(bx, 82, R_LED[2]);
        setO(bx + 5, 82, R_LED[2]);
        setO(bx + 2, 80, R_LED[3]);
        setO(bx + 3, 80, R_LED[3]);
        setO(bx + 2, 84, R_LED[3]);
        setO(bx + 3, 84, R_LED[3]);
        setO(bx + 1, 80, R_LED[1]);
        setO(bx + 4, 80, R_LED[1]);
      }

      // Button well shadow
      rectO(bx - 1, 86, 8, 19, RECESS);

      // Tall beveled step key cap
      const dy = isLit ? 1 : 0;
      for (let py = 0; py < 17; py++) {
        for (let px = 0; px < 6; px++) {
          let v = isLit ? 0.78 - py * 0.016 : 0.48 - py * 0.016;
          if (py === 0) v = isLit ? 1.0 : 0.76;
          else if (py === 1) v += 0.14;
          else if (py >= 14) v -= 0.24;
          if (px === 0) v += 0.08;
          if (px === 5) v -= 0.12;
          setO(bx + px, 87 + py + dy, sampleRamp(ramp, v, bx + px, 87 + py, 0.25));
        }
      }
      // Center embedded mini step-LED lens strip inside key
      rectO(bx + 2, 91 + dy, 2, 3, isLit ? WHITE : ramp[0]);
      if (isLit) {
        rectO(bx + 1, 90 + dy, 4, 5, ramp[5]);
        rectO(bx + 2, 91 + dy, 2, 3, WHITE);
      }
    }

    // 3. Large start/play red lamp blinking every quarter note (active % 4 === 0)
    const beat1 = active % 4 === 0;
    rectO(27, 112, 16, 9, RECESS);
    rectO(28, 113, 14, 7, beat1 ? R_LED[2] : R_RED[0]);
    if (beat1) {
      rectO(29, 114, 12, 3, R_LED[3]);
      rectO(30, 114, 8, 1, WHITE);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drummachine_hi;
},
function(){
const theremin_hi = (() => {
  // Theremin 12fps / 36 frames
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.5) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_WOOD = [hex("#2e160d"), hex("#4a2413"), hex("#6a361c"), hex("#8c4b24"), hex("#ae6430"), hex("#cb8142"), hex("#e2a55f"), hex("#f3ca8c")];
  const R_FACE = [hex("#131520"), hex("#1f2334"), hex("#2e344c"), hex("#424a68"), hex("#5e698e")];
  const R_SLV  = [hex("#454d66"), hex("#6f7b9a"), hex("#9eabca"), hex("#c7d2e6"), hex("#e6edf9"), hex("#ffffff")];
  const R_BRAS = [hex("#58360e"), hex("#8a5818"), hex("#ba8226"), hex("#dfb03e"), hex("#f6d668"), hex("#fff2ae")];
  const R_AURA = [hex("#2b8be0"), hex("#56c0fb"), hex("#9ce4ff"), hex("#d8f6ff"), hex("#ffffff")];
  const R_RED  = [hex("#5a121c"), hex("#b82230"), hex("#f84250"), hex("#ffa6aa"), hex("#fff2f2")];
  const OUT_D  = hex("#23141f");
  const OUT_M  = hex("#3a222c");
  const OUT_L  = hex("#5b3b42");
  const RECESS = hex("#0f111c");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Rubber feet under walnut box (y:129..136)
  for (const fx of [56, 108]) {
    for (let y = 129; y <= 135; y++) for (let x = fx; x < fx + 11; x++) {
      if (y === 135 && (x === fx || x === fx + 10)) continue;
      setB(x, y, sampleRamp(R_FACE, x < fx + 4 ? 0.35 : 0.14, x, y, 0.25));
    }
  }

  // Left horizontal silver loop volume antenna (oval tube with specular highlight)
  // Mount collar extending left from cabinet
  for (let y = 98; y <= 107; y++) {
    for (let x = 44; x <= 57; x++) {
      const ty = (y - 98) / 9;
      setB(x, y, sampleRamp(R_SLV, 0.85 - Math.abs(ty - 0.32) * 1.4, x, y, 0.3));
    }
  }
  for (let y = 84; y <= 120; y++) {
    for (let x = 10; x <= 54; x++) {
      const nx = (x - 30) / 17.5;
      const ny = (y - 102) / 9.2;
      const d = Math.hypot(nx, ny);
      if (d >= 0.72 && d <= 1.08) {
        const ringT = (d - 0.72) / 0.36; // tubular cross-section
        const tube = Math.sin(ringT * Math.PI);
        const topLit = -ny * 0.32 + 0.42;
        const v = clamp(tube * 0.65 + topLit * 0.55 - 0.16, 0, 1);
        setB(x, y, sampleRamp(R_SLV, v, x, y, 0.35));
      }
    }
  }

  // Vertical right silver pitch antenna rod (rising from x=116, y=82 up to ball at y=24)
  // Insulated knurled mount base
  for (let y = 76; y <= 84; y++) {
    for (let x = 110; x <= 122; x++) {
      const tx = (x - 110) / 12;
      setB(x, y, y < 78 ? sampleRamp(R_SLV, 0.75 - Math.abs(tx - 0.35) * 1.2, x, y, 0.25) : sampleRamp(R_FACE, 0.5 - tx * 0.35, x, y, 0.25));
    }
  }
  for (let y = 26; y <= 76; y++) {
    for (let x = 113; x <= 119; x++) {
      const tx = (x - 113) / 6;
      const v = Math.sin(tx * Math.PI) * 0.78 + (tx < 0.4 ? 0.26 : -0.18);
      setB(x, y, sampleRamp(R_SLV, v, x, y, 0.3));
    }
  }
  // Chrome ball tip at top of pitch antenna
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    const d = Math.hypot(dx, dy);
    if (d <= 5.6) {
      const nz = Math.sqrt(Math.max(0, 1 - (d / 5.6) * (d / 5.6)));
      const v = 0.26 + nz * 0.58 - (dx + dy) * 0.08;
      setB(116 + dx, 24 + dy, sampleRamp(R_SLV, v, 116 + dx, 24 + dy, 0.3));
    }
  }
  setB(114, 21, WHITE);
  setB(115, 22, WHITE);

  // Classic walnut wooden cabinet (3/4 oblique: top y=82..97, front y=97..130)
  for (let y = 82; y <= 97; y++) {
    const k = (y - 82) / 15;
    const xL = Math.round(57 - k * 8);
    const xR = Math.round(121 + k * 6);
    for (let x = xL; x <= xR; x++) {
      if (y === 82 && (x === xL || x === xR)) continue;
      const g = snoise(x * 0.09, y * 0.48 + snoise(x * 0.04, y * 0.14) * 2.5);
      let v = 0.62 - k * 0.08 + (g - 0.5) * 0.30;
      if (y === 82) v = 0.90;
      else if (y === 83) v = 0.76;
      else if (x > xR - 4) v -= 0.24;
      if (x < xL + 4) v += 0.12;
      setB(x, y, sampleRamp(R_WOOD, v, x, y, 0.42));
    }
  }
  // Subtle wood ring join line & antenna flange shadow on top surface
  for (let dy = -3; dy <= 3; dy++) for (let dx = -8; dx <= 8; dx++) {
    if (Math.hypot(dx / 8, dy / 3) <= 1) setB(116 + dx, 84 + dy, R_WOOD[1]);
  }
  for (let y = 98; y <= 129; y++) {
    const t = (y - 98) / 31;
    for (let x = 49; x <= 127; x++) {
      if (y >= 127 && (x < 49 + (y - 126) || x > 127 - (y - 126))) continue;
      const g = snoise(x * 0.07, y * 0.36 + snoise(x * 0.05, y * 0.08) * 2.0);
      let v = 0.52 - t * 0.20 + (g - 0.5) * 0.32;
      if (y === 98) v = 0.88;
      else if (y === 99) v = 0.70;
      else if (y >= 126) v -= 0.22;
      if (x <= 52) v += 0.12;
      else if (x >= 122) v -= 0.26;
      // Right bevel side edge shadow
      if (x >= 121) v = 0.20 - t * 0.08 + (g - 0.5) * 0.16;
      setB(x, y, sampleRamp(R_WOOD, v, x, y, 0.45));
    }
  }
  // Corner dovetail brass join accents
  for (const sy of [104, 114, 123]) {
    for (let x = 49; x <= 51; x++) setB(x, sy, R_WOOD[1]);
    for (let x = 123; x <= 126; x++) setB(x, sy, R_WOOD[0]);
  }

  // Recessed vintage dark control faceplate on front (x:55..117, y:103..123)
  for (let y = 103; y <= 123; y++) {
    for (let x = 55; x <= 117; x++) {
      if ((y === 103 || y === 123) && (x === 55 || x === 117)) continue;
      const brushed = (snoise(x * 0.05, y * 0.9) - 0.5) * 0.08;
      let v = 0.30 + brushed;
      if (y === 103 || x === 55) v = 0.08;
      else if (y === 123 || x === 117) v = 0.65;
      else if (y === 104) v = 0.16;
      setB(x, y, sampleRamp(R_FACE, v, x, y, 0.3));
    }
  }
  // Thin brass trim bezel ticks around faceplate
  for (let x = 58; x <= 114; x += 2) {
    if (x < 68 || x > 74) setB(x, 121, R_BRAS[1]);
  }

  // Three gleaming brass rotary tuning knobs (pitch/vol/timbre)
  for (const kx of [71, 89, 107]) {
    const ky = 113;
    // Scale ticks around dial
    for (let a = 0; a < 7; a++) {
      const ang = -Math.PI * 1.15 + (a / 6) * Math.PI * 1.3;
      const tx = Math.round(kx + Math.cos(ang) * 7.6);
      const ty = Math.round(ky + Math.sin(ang) * 7.6);
      setB(tx, ty, R_BRAS[3]);
    }
    for (let dy = -6; dy <= 7; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (dy > 1 && d <= 6.2 && Math.hypot(dx - 0.8, dy - 1.5) <= 5.6) {
        setB(kx + dx, ky + dy, RECESS);
      }
      if (d <= 5.4) {
        const nz = Math.sqrt(Math.max(0, 1 - (d / 5.4) * (d / 5.4)));
        let v = 0.32 + nz * 0.48 - (dx + dy) * 0.07;
        if (d > 4.2) {
          const ang = Math.atan2(dy, dx);
          v += Math.sin(ang * 12) > 0 ? 0.08 : -0.14;
        }
        setB(kx + dx, ky + dy, sampleRamp(R_BRAS, v, kx + dx, ky + dy, 0.35));
      }
    }
    setB(kx - 2, ky - 2, WHITE);
    setB(kx - 1, ky - 2, R_BRAS[5]);
    setB(kx, ky - 3, RECESS);
    setB(kx, ky - 2, RECESS);
  }

  // Selective outline around instrument (NOT around the glowing aura rings!)
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 112 ? OUT_D : y < 80 ? OUT_L : OUT_M;
      }
    }
  }
  const solidMask = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) if (base[i]) solidMask[i] = 1;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(base);

    // 1. Expanding concentric cyan luminous soundfield rings around pitch antenna
    const ax = 116, ay = 49;
    for (let wave = 0; wave < 3; wave++) {
      const p = ((t / N) + wave / 3) % 1;
      const rad = 7 + p * 27;
      const fade = 1 - p;
      const colCore = p < 0.3 ? R_AURA[4] : p < 0.6 ? R_AURA[2] : p < 0.82 ? R_AURA[1] : R_AURA[0];
      const colHalo = p < 0.5 ? R_AURA[1] : R_AURA[0];
      const steps = Math.round(rad * 7.5);
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const wx = Math.round(ax + Math.cos(a) * rad);
        const wy = Math.round(ay + Math.sin(a) * rad * 0.82);
        if (wx < 4 || wx >= S - 4 || wy < 4 || wy >= S - 4) continue;
        const idx = wy * S + wx;
        if (solidMask[idx]) continue;
        const dither = BAYER[((wy & 3) << 2) | (wx & 3)] / 16;
        if (fade > dither * 0.92 + 0.08) {
          out[idx] = colCore;
          if (p < 0.55 && wx + 1 < S - 4 && !solidMask[idx + 1] && dither < fade * 0.6) {
            out[idx + 1] = colHalo;
          }
        }
      }
    }

    // 2. Gentle shimmer climbing the vertical silver pitch antenna rod
    const sparkY = Math.round(72 - ((t / N) * 44));
    for (let dy = -3; dy <= 3; dy++) {
      const py = sparkY + dy;
      if (py >= 28 && py <= 74) {
        out[py * S + 114] = Math.abs(dy) <= 1 ? WHITE : R_AURA[3];
        out[py * S + 115] = Math.abs(dy) <= 1 ? R_AURA[3] : R_AURA[2];
      }
    }

    // 3. Glowing red ruby power jewel indicator on left of faceplate
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 4);
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 2.3) {
        out[(110 + dy) * S + (60 + dx)] = pulse > 0.5 ? (d < 1.1 ? WHITE : R_RED[2]) : R_RED[1];
      } else if (pulse > 0.6 && d <= 3.3 && ((dx + dy) & 1) === 0) {
        out[(110 + dy) * S + (60 + dx)] = R_RED[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return theremin_hi;
},
function(){
const samplerpad_hi = (() => {
  // Pad Sampler 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.45) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_CASE = [hex("#111320"), hex("#1c2032"), hex("#282d44"), hex("#363d58"), hex("#475072"), hex("#5e6a92"), hex("#8290b8"), hex("#b4c0e0"), hex("#e4eaf8")];
  const R_OFF  = [hex("#3e4459"), hex("#565e76"), hex("#6f7892"), hex("#8c95b0"), hex("#abb4cc"), hex("#ccd3e6")];
  const R_PNK  = [hex("#7a1b54"), hex("#be2e82"), hex("#ec54ae"), hex("#ff90d4"), hex("#ffcff0"), hex("#fff6fc")];
  const R_CYN  = [hex("#12487a"), hex("#1f7cc4"), hex("#38b2f6"), hex("#7cd4ff"), hex("#c6efff"), hex("#f5fcff")];
  const R_YEL  = [hex("#7a580e"), hex("#be8e1a"), hex("#eec22a"), hex("#ffdf5a"), hex("#fff2a6"), hex("#fffee4")];
  const R_GRN  = [hex("#145834"), hex("#229454"), hex("#3ad076"), hex("#7cf0a6"), hex("#c6ffd8"), hex("#f4fff8")];
  const R_SLV  = [hex("#4d556e"), hex("#7d88a8"), hex("#b2bdd8"), hex("#dce4f4"), hex("#ffffff")];
  const OUT_D  = hex("#151122");
  const OUT_M  = hex("#272038");
  const OUT_L  = hex("#453f64");
  const RECESS = hex("#0d0f18");
  const WHITE  = hex("#ffffff");

  const patterns = [
    [1,0,0,2, 0,3,4,0, 0,4,3,0, 2,0,0,1],
    [0,1,2,0, 3,0,0,4, 4,0,0,3, 0,2,1,0],
    [1,0,3,0, 0,2,0,4, 4,0,2,0, 0,3,0,1],
    [0,0,2,2, 1,1,0,0, 0,0,4,4, 3,3,0,0],
  ];
  const padRamps = [R_OFF, R_PNK, R_CYN, R_YEL, R_GRN];

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Tilted 3/4 square desktop pad sampler body (top y:24..122, front skirt y:123..139)
  function deckSpan(y) {
    const k = (y - 24) / 98;
    return [Math.round(28 - k * 10), Math.round(135 + k * 10)];
  }

  for (let y = 24; y <= 122; y++) {
    const [xL, xR] = deckSpan(y);
    for (let x = xL; x <= xR; x++) {
      if (y === 24 && (x < xL + 4 || x > xR - 4)) continue;
      if (y === 25 && (x < xL + 2 || x > xR - 2)) continue;
      const noise = (snoise(x * 0.25, y * 0.25) - 0.5) * 0.06 + (hash2(x, y) - 0.5) * 0.04;
      let v = 0.34 - ((y - 24) / 98) * 0.08 + noise;
      if (y === 24) v = 0.90;
      else if (y === 25) v = 0.72;
      else if (y === 26) v = 0.52;
      else if (x <= xL + 2 || x >= xR - 2) v = 0.16;
      else if (y >= 120) v = 0.18;
      // Subtle molded bezel recess around 4x4 pad matrix
      if (y >= 44 && y <= 118 && x >= xL + 7 && x <= xR - 7) {
        v = y === 44 ? 0.12 : x === xL + 7 || x === xR - 7 ? 0.16 : 0.22 + noise * 0.5;
      }
      setB(x, y, sampleRamp(R_CASE, v, x, y, 0.4));
    }
  }
  // Vertical front thickness (y:123..138)
  for (let y = 123; y <= 138; y++) {
    const t = (y - 123) / 15;
    for (let x = 18; x <= 145; x++) {
      if (y >= 135 && (x < 18 + (y - 134) * 1.6 || x > 145 - (y - 134) * 1.6)) continue;
      let v = 0.30 - t * 0.20 + (hash2(x, y) - 0.5) * 0.03;
      if (y === 123) v = 0.62;
      else if (y === 124) v = 0.42;
      else if (x < 22 || x > 141) v -= 0.10;
      setB(x, y, sampleRamp(R_CASE, v, x, y, 0.35));
    }
  }
  // Rubber feet under front corners
  for (const fx of [28, 126]) for (let y = 138; y <= 140; y++) for (let x = fx; x < fx + 10; x++) {
    if (y === 140 && (x === fx || x === fx + 9)) continue;
    setB(x, y, hex("#0d0f18"));
  }

  // Upper dark toolbar strip with tiny knobs & mini meter
  for (let y = 30; y <= 40; y++) {
    const [xL, xR] = deckSpan(y);
    for (let x = xL + 6; x <= xR - 6; x++) {
      setB(x, y, (y === 30 || x === xL + 6) ? RECESS : (y === 40 || x === xR - 6) ? R_CASE[4] : R_CASE[1]);
    }
  }
  // Tiny rotary encoder knobs on right side of toolbar
  for (const kx of [104, 114, 124]) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 2.9) setB(kx + dx, 35 + dy, sampleRamp(R_SLV, 0.72 - (dx + dy) * 0.16, kx + dx, 35 + dy, 0.25));
    }
    setB(kx - 1, 34, WHITE);
  }
  // Subtle micro USB/power indicator accent on front skirt
  for (let x = 75; x <= 88; x++) setB(x, 129, R_SLV[2]);
  for (let x = 77; x <= 86; x++) setB(x, 130, RECESS);

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 122 ? OUT_D : y < 32 ? OUT_L : OUT_M;
      }
    }
  }

  function setO(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    out[y * S + x] = c;
  }

  // Rounded-corner silicone pad renderer in trapezoidal perspective
  function drawPad(row, col, state, litAmt) {
    const y0 = 47 + row * 17;
    const y1 = y0 + 14;
    const k0 = (y0 - 24) / 98;
    const k1 = (y1 - 24) / 98;
    const ramp = padRamps[state];
    const isLit = state > 0 && litAmt > 0;
    const dy = isLit ? 2 : 0;

    // Paint recessed well & subtle glow spill onto dark chassis when lit
    for (let sy = y0 - 1; sy <= y1 + 1; sy++) {
      const k = (sy - 24) / 98;
      const rL = Math.round(36 - k * 9.5);
      const rR = Math.round(127 + k * 9.5);
      const step = (rR - rL) / 4;
      const pL = Math.round(rL + col * step + 1);
      const pR = Math.round(rL + (col + 1) * step - 2);
      for (let sx = pL - 1; sx <= pR + 1; sx++) {
        if (sy === y0 - 1 || sy === y1 + 1 || sx === pL - 1 || sx === pR + 1) {
          if (isLit && (BAYER[((sy & 3) << 2) | (sx & 3)] / 16) < 0.72 * litAmt) {
            setO(sx, sy, ramp[1]);
          }
        } else {
          setO(sx, sy, RECESS);
        }
      }
    }

    // Paint rounded matte silicone cap
    for (let py = 0; py < 14; py++) {
      const sy = y0 + py + dy;
      if (sy > y1 + 1) continue;
      const k = (y0 + py - 24) / 98;
      const rL = Math.round(36 - k * 9.5);
      const rR = Math.round(127 + k * 9.5);
      const step = (rR - rL) / 4;
      const pL = Math.round(rL + col * step + 2);
      const pR = Math.round(rL + (col + 1) * step - 3);
      const w = pR - pL;
      for (let sx = pL; sx <= pR; sx++) {
        const px = sx - pL;
        const corner =
          (py === 0 && (px < 2 || px > w - 2)) ||
          (py === 1 && (px === 0 || px === w)) ||
          (py === 13 && (px < 2 || px > w - 2)) ||
          (py === 12 && (px === 0 || px === w));
        if (corner) continue;
        const u = px / Math.max(1, w);
        const tv = py / 13;
        const dome = Math.sin(u * Math.PI) * Math.sin(tv * Math.PI);
        let v;
        if (isLit) {
          v = 0.38 + dome * 0.48 * litAmt + (1 - tv) * 0.16;
          if (py === 0 || py === 1) v = 0.88;
          else if (py >= 11) v -= 0.22;
        } else {
          const grain = (hash2(sx, sy) - 0.5) * 0.06;
          v = 0.56 - tv * 0.26 + grain;
          if (py === 0) v = 0.92;
          else if (py === 1) v = 0.74;
          else if (py >= 11) v = 0.16 + (13 - py) * 0.08;
          if (px === 0) v += 0.12;
          else if (px === w) v -= 0.14;
        }
        setO(sx, sy, sampleRamp(ramp, v, sx, sy, 0.36));
      }
    }
    // Crisp specular center flash inside strongly pressed pad
    if (isLit && litAmt > 0.75) {
      const k = (y0 + 5 - 24) / 98;
      const rL = Math.round(36 - k * 9.5);
      const rR = Math.round(127 + k * 9.5);
      const mx = Math.round(rL + (col + 0.5) * (rR - rL) / 4);
      setO(mx - 1, y0 + 5 + dy, WHITE);
      setO(mx, y0 + 5 + dy, WHITE);
      setO(mx - 1, y0 + 6 + dy, ramp[4]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const patIdx = Math.floor(t / 8) % patterns.length;
    const local = t % 8;
    const pat = patterns[patIdx];
    const litAmt = local < 6 ? (local === 0 ? 1.0 : local < 4 ? 0.9 : 0.65) : 0;
    out.set(base);

    // Toolbar rhythmic LED buttons
    const tbColors = [R_CYN, R_PNK, R_GRN, R_YEL];
    for (let i = 0; i < 4; i++) {
      const bx = 37 + i * 11;
      const on = (patIdx === i);
      const ramp = tbColors[i];
      for (let y = 33; y <= 37; y++) for (let x = bx; x < bx + 8; x++) {
        out[y * S + x] = on ? (y === 33 ? WHITE : ramp[3]) : ramp[0];
      }
    }

    // 4x4 rounded illuminated silicone pads
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        drawPad(row, col, pat[row * 4 + col], litAmt);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return samplerpad_hi;
},
function(){
const grandpiano_hi = (() => {
  // Grand Piano 12fps / 36 frames
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.45) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_EBONY = [hex("#0d0e18"), hex("#171929"), hex("#24283e"), hex("#353c59"), hex("#4c557a"), hex("#6a76a2"), hex("#94a2cc"), hex("#c6d2ee"), hex("#f2f6ff")];
  const R_GOLD  = [hex("#5c3a10"), hex("#8c5c18"), hex("#bd8624"), hex("#e2b03a"), hex("#f5d25e"), hex("#ffeb9c"), hex("#fff8d6")];
  const R_KEYW  = [hex("#747c98"), hex("#a4acc4"), hex("#d0d6e4"), hex("#eaecf4"), hex("#f8f7f2"), hex("#fffef9")];
  const R_KEYB  = [hex("#0e101a"), hex("#1e2234"), hex("#38405c"), hex("#5e6a90")];
  const R_FELT  = [hex("#5e1420"), hex("#9a2232"), hex("#cc3648")];
  const OUT_D   = hex("#141020");
  const OUT_M   = hex("#231d36");
  const OUT_L   = hex("#444068");
  const RECESS  = hex("#0c0e18");
  const WHITE   = hex("#fffef9");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);
  const harpMask = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }
  function drawLine(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(x0 + (x1 - x0) * (i / steps));
      const py = Math.round(y0 + (y1 - y0) * (i / steps));
      for (let d = 0; d < w; d++) setB(px + d, py, c);
    }
  }

  // Three sculpted turned concert grand legs with brass ferrule casters
  const legs = [
    [26, 102, 138, 11],
    [76, 106, 138, 11],
    [126, 84, 126, 9],
  ];
  for (const [lx, y0, y1, w] of legs) {
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / (y1 - y0);
      const bulge = t < 0.22 ? 1.0 : 1.0 - t * 0.28 + Math.sin(t * 14) * 0.04;
      const hw = (w * 0.5) * bulge;
      for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
        const tx = (dx + hw) / Math.max(1, hw * 2);
        if (y >= y1 - 4) {
          setB(lx + dx, y, sampleRamp(R_GOLD, 0.78 - tx * 0.45, lx + dx, y, 0.3));
        } else {
          let v = 0.22 + (1 - Math.abs(tx - 0.30)) * 0.46;
          if (tx < 0.18) v += 0.14;
          setB(lx + dx, y, sampleRamp(R_EBONY, v, lx + dx, y, 0.35));
        }
      }
    }
    // Small brass wheel caster below each leg
    for (let dy = 0; dy <= 3; dy++) for (let dx = -2; dx <= 3; dx++) {
      if (Math.hypot(dx - 0.5, dy - 1.5) <= 2.3) {
        setB(lx + dx, y1 + dy, sampleRamp(R_GOLD, 0.62 - (dx + dy) * 0.12, lx + dx, y1 + dy, 0.25));
      }
    }
  }

  // Ornate pedal lyre + 3 gleaming brass pedals
  for (const rx of [51, 58]) {
    for (let y = 104; y <= 130; y++) {
      setB(rx, y, R_EBONY[2]);
      setB(rx + 1, y, R_EBONY[0]);
      setB(rx + 2, y, y % 2 ? R_GOLD[2] : R_GOLD[1]); // brass sustain rod inside lyre
    }
  }
  for (let y = 127; y <= 132; y++) for (let x = 47; x <= 63; x++) {
    setB(x, y, y === 127 ? R_EBONY[3] : R_EBONY[1]);
  }
  for (const px of [49, 55, 61]) {
    for (let x = px; x < px + 3; x++) {
      setB(x, 129, R_GOLD[5]);
      setB(x, 130, R_GOLD[3]);
      setB(x, 131, R_GOLD[1]);
    }
  }

  // Raised open glossy black grand piano lid angled upward (x:24..139)
  for (let x = 24; x <= 139; x++) {
    const k = (x - 24) / 115;
    const topY = Math.round(62 - Math.sin(k * Math.PI * 0.72) * 38 - (1 - k) * 6);
    const botY = Math.round(78 - k * 22 + Math.max(0, (x - 98) * 0.72));
    for (let y = topY; y <= botY; y++) {
      const ty = (y - topY) / Math.max(1, botY - topY);
      let v = 0.22 + (1 - ty) * 0.24;
      // Lacquer mirror diagonal reflections sweeping across lifted lid!
      const ref1 = Math.abs((x - y * 1.45) - 48);
      const ref2 = Math.abs((x - y * 1.45) - 64);
      if (ref1 < 6.5) v += 0.34 * (1 - ref1 / 6.5);
      if (ref2 < 3.5) v += 0.22 * (1 - ref2 / 3.5);
      if (y === topY) v = 0.90;
      else if (y === topY + 1) v = 0.72;
      else if (y >= botY - 2) v = 0.10;
      setB(x, y, sampleRamp(R_EBONY, v, x, y, 0.38));
    }
  }
  // Sharp lacquer specular curve highlight
  for (let x = 38; x <= 62; x++) {
    const k = (x - 24) / 115;
    const ty = Math.round(62 - Math.sin(k * Math.PI * 0.72) * 38 - (1 - k) * 6);
    setB(x, ty, x > 44 && x < 54 ? WHITE : R_EBONY[7]);
  }

  // Open interior golden cast-iron harp soundboard + diagonal gold strings
  for (let y = 63; y <= 84; y++) {
    const k = (y - 63) / 21;
    const xL = Math.round(30 + k * 4);
    const xR = Math.round(138 - (1 - k) * 12);
    for (let x = xL; x <= xR; x++) {
      if (x > 118 && y > 78 - (138 - x) * 0.45) continue;
      const gx = (x - xL) / (xR - xL);
      let v = 0.54 - gx * 0.22 - k * 0.16;
      if (y <= 65 || x > xR - 7) v -= 0.22;
      else if (x < 78 && y < 74) v += 0.18;
      // Soundboard cast-iron structural brace ribs
      if (Math.abs((x - 56) - y * 0.4) < 1.3 || Math.abs((x - 86) - y * 0.4) < 1.3) v += 0.18;
      // Dense diagonal copper-gold strings
      if (((x - y) % 3 === 0) && x > 36 && x < 126) v = 0.78 - gx * 0.16;
      setB(x, y, sampleRamp(R_GOLD, v, x, y, 0.36));
      harpMask[y * S + x] = 1;
    }
  }
  // Curved gold prop stick supporting open lid
  drawLine(120, 67, 123, 35, R_GOLD[4], 2);
  drawLine(122, 67, 125, 35, R_GOLD[1], 1);

  // Curved streamlined glossy black body rim & side case skirt
  for (let y = 78; y <= 107; y++) {
    for (let x = 19; x <= 141; x++) {
      // Classic sweeping grand tail curve on right
      if (x > 103 && y > 107 - Math.round((x - 103) * 0.92)) continue;
      if (y >= 103 && x < 22) continue;
      const ty = (y - 78) / 29;
      let v = 0.18 + (1 - ty) * 0.18;
      if (y === 78) v = 0.78;
      else if (y === 79) v = 0.58;
      else if (y === 80) v = 0.42;
      // Sweeping glossy curve reflection along tail rim
      if (x > 88 && x < 132 && ty > 0.14 && ty < 0.52) {
        const ref = Math.sin(((x - 88) / 44) * Math.PI);
        v += ref * 0.24;
      }
      if (y >= 103) v = 0.08;
      setB(x, y, sampleRamp(R_EBONY, v, x, y, 0.38));
    }
  }

  // Music desk hint peeking softly inside near left hinge
  for (let y = 69; y <= 77; y++) for (let x = 31; x <= 58; x++) {
    setB(x, y, y === 69 ? R_EBONY[5] : R_EBONY[1]);
  }

  // Protruding keyboard tray & crimson velvet key felt strip
  for (let y = 86; y <= 106; y++) for (let x = 16; x <= 89; x++) {
    let c = R_EBONY[1];
    if (y === 86) c = R_EBONY[6];
    else if (y === 87) c = R_EBONY[3];
    else if (y >= 104) c = R_EBONY[0];
    else if (x < 19 || x > 86) c = R_EBONY[2];
    setB(x, y, c);
  }
  for (let x = 19; x <= 85; x++) {
    setB(x, 89, R_FELT[2]);
    setB(x, 90, R_FELT[0]);
  }

  // Subtle glossy curved edge highlight on grand tail
  setB(108, 80, WHITE);
  setB(109, 80, WHITE);
  setB(110, 81, R_EBONY[7]);

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 118 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Precompute golden harp string pixel positions for shimmering gleam
  const harpPts = [];
  for (let y = 64; y <= 82; y++) for (let x = 36; x <= 126; x++) {
    if (harpMask[y * S + x] && ((x - y) % 3 === 0)) harpPts.push(y * S + x, x - 36, y);
  }

  function setO(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    out[y * S + x] = c;
  }
  function rectO(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setO(x + i, y + j, c);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    out.set(base);

    // 1. Traveling soft sparkle gleaming across open gold harp strings
    const sparkX = (t / N) * 90;
    for (let k = 0; k < harpPts.length; k += 3) {
      const idx = harpPts[k];
      const rx = harpPts[k + 1];
      const ry = harpPts[k + 2];
      const d = Math.abs(rx - sparkX);
      if (d < 2.2) out[idx] = WHITE;
      else if (d < 5.2 && ((rx + ry) & 1) === 0) out[idx] = R_GOLD[5];
    }
    // Star glint traveling softly on strings
    const gx = Math.round(42 + sparkX * 0.8);
    const gy = 72 + Math.round(Math.sin(phase * 2) * 2);
    if (harpMask[gy * S + gx]) {
      setO(gx, gy, WHITE);
      setO(gx - 1, gy, R_GOLD[6]);
      setO(gx + 1, gy, R_GOLD[6]);
      setO(gx, gy - 1, R_GOLD[6]);
      setO(gx, gy + 1, R_GOLD[6]);
    }

    // 2. Crisp white grand keys waving gently near center
    const numKeys = 11;
    for (let k = 0; k < numKeys; k++) {
      const kx = 19 + k * 6;
      const distCenter = Math.abs(k - 5);
      const wave = Math.sin(phase - k * 0.65);
      const pressed = distCenter < 3.4 && wave > 0.45;
      const dy = pressed ? 2 : 0;
      if (pressed) rectO(kx, 91, 5, dy, RECESS);
      for (let py = 0; py < (pressed ? 11 : 12); py++) {
        for (let px = 0; px < 5; px++) {
          let v = pressed ? 0.36 + py * 0.02 : 0.90 - py * 0.015;
          if (py >= (pressed ? 9 : 10)) v = pressed ? 0.14 : 0.56;
          if (px === 4) v -= 0.14;
          if (!pressed && py === 0 && px < 4) v = 1.0;
          setO(kx + px, 91 + dy + py, sampleRamp(R_KEYW, v, kx + px, 91 + py, 0.25));
        }
      }
      rectO(kx + 5, 91, 1, 13, RECESS);
    }

    // 3. Sharp black keys
    for (const bk of [0, 1, 3, 4, 5, 7, 8, 9]) {
      const bx = 23 + bk * 6;
      rectO(bx, 91, 3, 7, R_KEYB[0]);
      rectO(bx, 91, 2, 5, R_KEYB[2]);
      setO(bx, 91, R_KEYB[3]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return grandpiano_hi;
},
function(){
const ukulele_hi = (() => {
  // Ukulele 12fps / 24 frames
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.45) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_KOA  = [hex("#582a12"), hex("#82401a"), hex("#ad5d25"), hex("#d27d32"), hex("#ea9f47"), hex("#f7bf67"), hex("#feda8e"), hex("#fff0be")];
  const R_ROSE = [hex("#241210"), hex("#3e2018"), hex("#5e3222"), hex("#804930"), hex("#a46646")];
  const R_IVR  = [hex("#a88b64"), hex("#cfb68a"), hex("#ead7b0"), hex("#faf0d4"), hex("#fffcf0")];
  const R_SLV  = [hex("#545c74"), hex("#8691b0"), hex("#b8c2da"), hex("#e2e8f5"), hex("#ffffff")];
  const R_GLOW = [hex("#f0b848"), hex("#ffdf7e"), hex("#fff3b8"), hex("#ffffff")];
  const OUT_D  = hex("#2a151b");
  const OUT_M  = hex("#4a2520");
  const OUT_L  = hex("#703e28");
  const WHITE  = hex("#fffef6");

  const ang = -Math.PI / 4;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const cx = 82, cy = 83;
  const sc = 2.34;

  function toUV(sx, sy) {
    const dx = (sx - cx) / sc;
    const dy = (sy - cy) / sc;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  }
  function toXY(u, v) {
    return [Math.round(cx + (u * ca - v * sa) * sc), Math.round(cy + (u * sa + v * ca) * sc)];
  }
  function bodyDist(u, v) {
    const dL = Math.hypot((u + 18.5) / 10.9, v / 13.0);
    const dU = Math.hypot((u + 6.5) / 8.1, v / 9.8);
    return Math.min(dL, dU);
  }
  function inHeadstock(u, v) {
    if (u < 22.8 || u > 31.6) return false;
    const hw = u > 29.2 ? 2.5 + (31.6 - u) * 0.25 : 3.25;
    return Math.abs(v) <= hw;
  }

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  for (let sy = 6; sy < S - 6; sy++) {
    for (let sx = 6; sx < S - 6; sx++) {
      const i = sy * S + sx;
      const [u, v] = toUV(sx, sy);
      const [uB, vB] = toUV(sx - 2, sy - 6.0);
      const dFront = bodyDist(u, v);
      const dBack = bodyDist(uB, vB);
      const noise = (hash2(sx, sy) - 0.5) * 0.04;

      if (dFront <= 1.0 && u >= -29.8 && u <= 2.2) {
        // Warm golden koa wood with organic curved grain & subtle edge binding!
        const grain = snoise(u * 0.14, v * 0.95 + Math.sin(u * 0.2) * 1.4);
        const ripple = snoise(u * 0.85, v * 0.15) * 0.12;
        let val = 0.58 - v * 0.025 + (grain - 0.5) * 0.30 + ripple + noise;
        if (v < -4.2) val += 0.16;
        if (v > 6.5 || u < -25.5) val -= 0.20;
        if (dFront > 0.91) {
          // Cream-ivory body purfling trim
          base[i] = sampleRamp(R_IVR, 0.72 - v * 0.03, sx, sy, 0.25);
        } else if (dFront > 0.85) {
          val -= 0.16;
          base[i] = sampleRamp(R_KOA, val, sx, sy, 0.42);
        } else {
          // Soft varnished specular curve on upper-left belly
          if (Math.hypot((u + 16) / 6.5, (v + 7.5) / 2.6) <= 1.0) val += 0.26;
          if (Math.hypot((u + 7) / 4.0, (v + 5.6) / 2.0) <= 1.0) val += 0.22;
          base[i] = sampleRamp(R_KOA, val, sx, sy, 0.44);
        }
        occ[i] = 1;
      } else if (dBack <= 1.0 && uB >= -29.8 && uB <= 2.2) {
        const stripe = snoise(uB * 0.15, vB * 0.8) * 0.18;
        base[i] = sampleRamp(R_KOA, 0.18 + stripe + noise, sx, sy, 0.4);
        occ[i] = 1;
      }

      // Short cheerful ukulele neck & rosewood fretboard
      if (u >= -3.5 && u <= 23.2) {
        const hw = 2.65 - ((u + 3.5) / 26.7) * 0.42;
        if (Math.abs(v) <= hw + 0.65) {
          if (Math.abs(v) > hw) {
            base[i] = sampleRamp(R_KOA, v < 0 ? 0.82 : 0.22, sx, sy, 0.3);
          } else {
            const fp = (u + 2.5) % 3.5;
            if (u > -1.5 && u < 22.4 && (fp < 0.34 || fp > 3.35)) {
              base[i] = sampleRamp(R_IVR, 0.72 - v * 0.08, sx, sy, 0.2);
            } else {
              const wg = (snoise(u * 0.25, v * 1.4) - 0.5) * 0.16;
              base[i] = sampleRamp(R_ROSE, 0.52 - v * 0.10 + wg, sx, sy, 0.36);
            }
            for (const du of [4.2, 11.2, 18.2]) {
              if (Math.hypot(u - du, v) <= 0.65) base[i] = R_IVR[4];
            }
          }
          occ[i] = 1;
        }
      }

      // Rounded wooden headstock
      if (inHeadstock(u, v)) {
        const wg = (snoise(u * 0.3, v * 1.2) - 0.5) * 0.16;
        base[i] = sampleRamp(R_KOA, 0.55 - v * 0.08 + wg, sx, sy, 0.38);
        occ[i] = 1;
      }
    }
  }

  // Rosewood bridge + bone saddle
  for (let u = -21.2; u <= -18.2; u += 0.3) {
    for (let v = -4.9; v <= 4.9; v += 0.3) {
      const [x, y] = toXY(u, v);
      base[y * S + x] = (u < -20.8 || Math.abs(v) > 4.4) ? R_ROSE[0] : (v < 0 ? R_ROSE[2] : R_ROSE[1]);
    }
  }
  for (let v = -3.9; v <= 3.9; v += 0.3) {
    const [x, y] = toXY(-19.7, v);
    base[y * S + x] = WHITE;
  }

  // Bone nut at top of fretboard
  for (let v = -2.3; v <= 2.3; v += 0.3) {
    const [x, y] = toXY(22.9, v);
    base[y * S + x] = WHITE;
  }

  // Four white/silver tuning pegs (2 each side!)
  for (const pu of [25.6, 28.6]) {
    for (const side of [-1, 1]) {
      for (let pv = 2.6; pv <= 5.2; pv += 0.3) {
        for (let du = -0.35; du <= 0.35; du += 0.3) {
          const [x, y] = toXY(pu + du, side * pv);
          base[y * S + x] = R_SLV[side < 0 ? 3 : 1];
          occ[y * S + x] = 1;
        }
      }
      for (let dv = -0.9; dv <= 0.9; dv += 0.3) for (let du = -0.9; du <= 0.9; du += 0.3) {
        if (du * du + dv * dv <= 0.85) {
          const [x, y] = toXY(pu + du, side * 5.6 + dv);
          base[y * S + x] = du < 0 && dv < 0 ? WHITE : R_IVR[2];
          occ[y * S + x] = 1;
        }
      }
    }
  }

  // Specular wood sheen dots on upper belly
  const [hx, hy] = toXY(-16.5, -8.5);
  base[hy * S + hx] = WHITE;
  base[hy * S + hx + 1] = WHITE;
  base[(hy + 1) * S + hx] = R_KOA[7];

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 98 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Precompute soundhole & rosette coords
  const shPixels = [];
  for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
    const [u, v] = toUV(sx, sy);
    const d = Math.hypot(u + 9.5, v);
    if (d <= 5.4) shPixels.push(sy * S + sx, d, u + 9.5, v);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(phase);
    out.set(base);

    // 1. Dark recessed soundhole + carved rosette rim pulsing softly with warm light!
    for (let k = 0; k < shPixels.length; k += 4) {
      const idx = shPixels[k];
      const d = shPixels[k + 1];
      const du = shPixels[k + 2], dv = shPixels[k + 3];
      if (d <= 3.7) {
        out[idx] = d > 3.1 && (du + dv) > 0 ? R_ROSE[1] : R_ROSE[0];
      } else if (d <= 5.1) {
        const theta = Math.atan2(dv, du);
        const bead = Math.sin(theta * 16) > 0;
        if (pulse > 0.35 && (du < 0.8 || dv < 0.8)) {
          out[idx] = pulse > 0.72 && du < -1 && dv < -1 ? R_GLOW[3] : pulse > 0.55 ? R_GLOW[2] : R_GLOW[1];
        } else {
          out[idx] = bead ? R_IVR[3] : R_KOA[1];
        }
      }
    }

    // 2. Four lightly vibrating nylon strings shimmering over the soundhole
    for (let s = 0; s < 4; s++) {
      const baseV = -1.65 + s * 1.1;
      const amp = Math.sin(phase * 4 + s * 1.3) * 0.85;
      for (let u = -19.5; u <= 23.0; u += 0.32) {
        const env = u > -19 && u < 22 ? Math.sin(((u + 19) / 41) * Math.PI) : 0;
        const vOff = baseV + amp * env;
        const [x, y] = toXY(u, vOff);
        const spark = Math.abs(amp) > 0.45 && u > -15 && u < -3;
        out[y * S + x] = spark ? WHITE : (s % 2 === 0 ? R_SLV[3] : R_IVR[3]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ukulele_hi;
},
function(){
const doublebass_hi = (() => {
  // Double Bass 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.45) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_MAH  = [hex("#2f0d0f"), hex("#4d1714"), hex("#72231a"), hex("#9b3522"), hex("#c04a2b"), hex("#dc6c3a"), hex("#ee9656"), hex("#f8c284"), hex("#ffe5b8")];
  const R_EBON = [hex("#110d14"), hex("#1f1822"), hex("#322735"), hex("#4c3c4f"), hex("#6f5b72")];
  const R_MAP  = [hex("#886b42"), hex("#b59462"), hex("#dcc08c"), hex("#f4e2b8")];
  const R_SLV  = [hex("#4d5670"), hex("#7e8aa8"), hex("#b2bed8"), hex("#dce4f4"), hex("#ffffff")];
  const R_BOW  = [hex("#583218"), hex("#8c5426"), hex("#be7c3b"), hex("#e4ac60"), hex("#f6d294")];
  const OUT_D  = hex("#201018");
  const OUT_M  = hex("#36191e");
  const OUT_L  = hex("#592c28");
  const WHITE  = hex("#fffef9");

  const bx = 80;
  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Silver endpin spike + black rubber tip extending below bass (y:126..146)
  for (let y = 124; y <= 128; y++) for (let x = bx - 5; x <= bx + 4; x++) {
    setB(x, y, sampleRamp(R_EBON, 0.45 - (x - bx) * 0.08, x, y, 0.25));
  }
  for (let y = 128; y <= 145; y++) for (let x = bx - 2; x <= bx + 1; x++) {
    const tx = (x - (bx - 2)) / 3;
    setB(x, y, sampleRamp(R_SLV, 0.85 - tx * 0.55, x, y, 0.25));
  }
  for (let y = 144; y <= 147; y++) for (let x = bx - 3; x <= bx + 2; x++) {
    if (y === 147 && (x === bx - 3 || x === bx + 2)) continue;
    setB(x, y, R_EBON[0]);
  }

  // Back side rib thickness of double bass body (shifted right slightly for 3/4 depth)
  function bassHalfW(y) {
    if (y < 49 || y > 125) return 0;
    if (y < 77) {
      const u = (y - 67) / 18.5;
      return 23.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.85));
    } else if (y < 89) {
      const w = Math.abs(y - 83) / 6.0;
      return 15.8 + w * 4.8;
    } else {
      const u = (y - 104) / 22.0;
      return 31.8 * Math.sqrt(Math.max(0, 1 - u * u));
    }
  }
  for (let y = 50; y <= 125; y++) {
    const hw = bassHalfW(y);
    const xR = Math.round(bx + hw + 5);
    for (let x = Math.round(bx + hw - 2); x <= xR; x++) {
      setB(x, y, sampleRamp(R_MAH, 0.20 - ((x - (bx + hw)) / 6) * 0.12, x, y, 0.35));
    }
  }

  // Tall varnished mahogany front soundboard with classic C-bouts!
  for (let y = 49; y <= 125; y++) {
    const hw = bassHalfW(y);
    if (hw <= 0) continue;
    const xL = Math.round(bx - hw);
    const xR = Math.round(bx + hw);
    for (let x = xL; x <= xR; x++) {
      const nx = (x - bx) / hw;
      const g = snoise(x * 0.55, y * 0.08 + snoise(x * 0.08, y * 0.05) * 1.6);
      const arch = Math.sqrt(Math.max(0, 1 - nx * nx * 0.72));
      let v = 0.34 + arch * 0.34 + (g - 0.5) * 0.18;
      if (nx < -0.3) v += 0.16;
      if (nx > 0.58 || y > 119) v -= 0.26;
      // Double dark-cream purfling trim near body border
      const edgeDist = Math.min(x - xL, xR - x);
      if (edgeDist <= 2) v -= 0.28;
      else if (edgeDist === 3) v += 0.24;
      // Varnished curved vertical reflection sheen on left cheek
      if (nx > -0.82 && nx < -0.45 && y > 56 && y < 118 && !(y > 75 && y < 92)) {
        v += 0.22 * (1 - Math.abs(nx + 0.64) / 0.18);
      }
      setB(x, y, sampleRamp(R_MAH, v, x, y, 0.45));
    }
  }

  // Carved dark F-holes symmetrically flanking the bridge
  for (const side of [-1, 1]) {
    const fx = bx + side * 15;
    for (let y = 86; y <= 108; y++) {
      const t = (y - 86) / 22;
      const sx = Math.round(fx + side * Math.sin((t - 0.5) * Math.PI) * -2.2);
      setB(sx, y, R_EBON[0]);
      setB(sx + side, y, R_EBON[1]);
      if (y === 97) setB(sx - side, y, R_EBON[0]); // classic F notch
    }
    for (const [cx0, cy0] of [[fx + side * 2.5, 86], [fx - side * 2.5, 108]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 3.2) setB(Math.round(cx0 + dx), cy0 + dy, R_EBON[0]);
      }
    }
  }

  // Maple bridge standing proudly with carved foot arches
  for (let y = 94; y <= 99; y++) for (let x = bx - 9; x <= bx + 8; x++) {
    if (y === 99 && x > bx - 5 && x < bx + 4) continue;
    setB(x, y, sampleRamp(R_MAP, 0.85 - (y - 94) * 0.12 - ((x - bx) > 2 ? 0.2 : 0), x, y, 0.25));
  }

  // Tailpiece (y:103..124) & long ebony fingerboard (y:27..83)
  for (let y = 103; y <= 124; y++) {
    const hw = 6.5 - ((y - 103) / 21) * 3.0;
    for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
      const tx = (dx + hw) / (hw * 2);
      setB(bx + dx, y, sampleRamp(R_EBON, 0.22 + (tx < 0.35 ? 0.42 : 0.12 * (1 - tx)), bx + dx, y, 0.3));
    }
  }
  for (let y = 27; y <= 84; y++) {
    const hw = 3.8 + ((y - 27) / 57) * 2.4;
    for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
      const tx = (dx + hw) / (hw * 2);
      setB(bx + dx, y, sampleRamp(R_EBON, 0.22 + (tx < 0.32 ? 0.45 : 0.12 * (1 - tx)), bx + dx, y, 0.25));
    }
  }

  // Carved scroll volute & brass geared tuning pegs at top (y:12..28)
  for (let y = 21; y <= 28; y++) for (let x = bx - 4; x <= bx + 4; x++) {
    setB(x, y, sampleRamp(R_MAH, 0.56 - (x - bx) * 0.08, x, y, 0.35));
  }
  for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
    const d = Math.hypot(dx, dy);
    if (d <= 6.6) {
      const spiral = Math.sin(d * 2.1 + Math.atan2(dy, dx)) > 0.2 ? 0.14 : -0.14;
      setB(bx + dx, 19 + dy, sampleRamp(R_MAH, 0.56 - (dx + dy) * 0.05 + spiral, bx + dx, 19 + dy, 0.35));
    }
  }
  for (const py of [20, 26]) {
    for (let side of [-1, 1]) {
      const px0 = side < 0 ? bx - 12 : bx + 4;
      for (let x = px0; x < px0 + 8; x++) {
        setB(x, py, R_SLV[3]);
        setB(x, py + 1, R_SLV[1]);
      }
      for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) {
        setB(side < 0 ? bx - 12 + dx : bx + 11 + dx, py + dy, dy < 0 ? WHITE : R_SLV[2]);
      }
    }
  }

  // Selective outline around upright bass body (bow is overlaid dynamically and outlined cleanly too)
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 118 ? OUT_D : y < 38 ? OUT_L : OUT_M;
      }
    }
  }

  function setO(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    out[y * S + x] = c;
  }
  function drawBowLine(x0, y0, x1, y1, colFn, thick) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const px = Math.round(x0 + (x1 - x0) * k);
      const py = Math.round(y0 + (y1 - y0) * k);
      for (let dy = -thick; dy <= thick; dy++) {
        const c = colFn(k, dy);
        if (c) setO(px, py + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    out.set(base);

    // 1. Four thick vibrating silver strings down fingerboard to tailpiece
    const vib = Math.sin(phase * 6);
    for (let s = 0; s < 4; s++) {
      const sx0 = bx - 4 + s * 2.5;
      const shift = (s < 2 ? vib : -vib) * 1.1;
      for (let y = 27; y <= 104; y++) {
        const env = y > 55 && y < 95 ? Math.sin(((y - 55) / 40) * Math.PI) : 0;
        const px = Math.round(sx0 + shift * env);
        setO(px, y, (y > 83 && y < 91) ? WHITE : (s % 2 === 0 ? R_SLV[3] : R_SLV[2]));
        if (s === 0) setO(px + 1, y, R_SLV[1]); // thickest low E string
      }
    }

    // 2. Long wooden bow with white horsehair gliding smoothly left-right across strings!
    const bowSlide = Math.round(Math.sin(phase) * 17);
    const bl = 38 + bowSlide;
    const br = 114 + bowSlide;
    const by0 = 90, by1 = 83;

    // Subtle dark cast shadow of bow on bass belly
    drawBowLine(bl, by0 + 4, br, by1 + 4, (_k, dy) => dy === 0 ? hex("#421412") : 0, 0);

    // Horsehair ribbon outline & bright white strands
    drawBowLine(bl + 2, by0, br - 2, by1, (_k, dy) => Math.abs(dy) === 2 ? OUT_D : dy < 0 ? WHITE : R_SLV[3], 2);
    // Warm varnished curved wooden bow stick slightly above hair
    drawBowLine(bl + 1, by0 - 7, br, by1 - 6, (k, dy) => {
      if (Math.abs(dy) === 2) return OUT_M;
      const arch = Math.sin(k * Math.PI) * 0.25;
      return dy < 0 ? R_BOW[4] : dy === 0 ? sampleRamp(R_BOW, 0.58 + arch, Math.round(k * 70), dy, 0.2) : R_BOW[1];
    }, 2);

    // Ebony frog block with silver eye & tension screw at left end
    for (let dy = -9; dy <= 2; dy++) for (let dx = -4; dx <= 5; dx++) {
      const edge = dy === -9 || dy === 2 || dx === -4 || dx === 5;
      setO(bl + dx, by0 + dy, edge ? OUT_D : (dx < 0 && dy < -3 ? R_EBON[3] : R_EBON[1]));
    }
    setO(bl + 1, by0 - 4, R_SLV[4]);
    setO(bl - 6, by0 - 7, R_SLV[3]);
    setO(bl - 5, by0 - 7, R_SLV[4]);
    setO(bl - 6, by0 - 6, R_SLV[1]);

    // Ivory tip head at right end
    for (let dy = -7; dy <= 1; dy++) for (let dx = -2; dx <= 3; dx++) {
      const edge = dy === -7 || dy === 1 || dx === 3;
      setO(br + dx, by1 + dy, edge ? OUT_M : (dx < 1 && dy < -2 ? WHITE : R_MAP[2]));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return doublebass_hi;
}
]);
