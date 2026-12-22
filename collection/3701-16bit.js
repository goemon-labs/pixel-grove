window.pixelBatch("3701-16bit",[
function(){
const synthesizer_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 22, 38],     // 1 outline
    [30, 32, 48],     // 2 dark case deep
    [48, 52, 74],     // 3 dark case mid
    [72, 78, 106],    // 4 dark case top
    [110, 118, 152],  // 5 dark case edge highlight
    [136, 92, 54],    // 6 wood cheek deep
    [186, 128, 72],   // 7 wood cheek mid
    [224, 174, 108],  // 8 wood cheek highlight
    [14, 48, 38],     // 9 lcd deep bg
    [24, 86, 62],     // 10 lcd grid
    [68, 232, 138],   // 11 lcd wave vivid
    [194, 255, 212],  // 12 lcd wave core
    [248, 246, 238],  // 13 white key top
    [214, 218, 230],  // 14 white key shade
    [156, 164, 186],  // 15 white key front / pressed
    [232, 68, 84],    // 16 red knob
    [255, 146, 148],  // 17 red knob hi
    [248, 178, 52],   // 18 amber knob
    [255, 230, 126],  // 19 amber knob hi
    [62, 172, 246],   // 20 cyan knob
    [164, 226, 255],  // 21 cyan knob hi
    [228, 92, 198],   // 22 pink knob
    [255, 178, 238],  // 23 pink knob hi
    [255, 255, 250],  // 24 specular white
    [18, 20, 32],     // 25 recess / black key
    [68, 74, 102],    // 26 black key hi
    [240, 214, 118],  // 27 brass slider cap
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function drawKnob(cx, cy, base, hi, dotDx, dotDy) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 5) continue;
        let c = base;
        if (dx === dotDx && dy === dotDy) c = 24;
        else if (dy === 2 || dx === 2) c = 25;
        else if (dy < 0 && dx <= 0) c = hi;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Slight angled 3/4 synthesizer chassis: rear tilted panel + lower keyboard deck
    // Lower front lip / base shadow
    rect(7, 50, 58, 5, 2);
    rect(8, 49, 56, 2, 3);
    rect(9, 54, 54, 1, 1);

    // Side wood cheeks (classic analog synth look)
    for (let y = 18; y <= 52; y++) {
      const inset = y < 34 ? Math.round((34 - y) * 0.25) : 0;
      const lx = 6 + inset, rx = 62 - inset;
      for (let x = lx; x <= lx + 3; x++) {
        setPx(x, y, x === lx ? 8 : x === lx + 3 ? 6 : 7);
      }
      for (let x = rx; x <= rx + 3; x++) {
        setPx(x, y, x === rx ? 8 : x === rx + 3 ? 6 : 7);
      }
    }

    // Upper angled control panel (y=17..35)
    for (let y = 17; y <= 35; y++) {
      const inset = Math.round((35 - y) * 0.25);
      const x0 = 10 + inset, x1 = 61 - inset;
      for (let x = x0; x <= x1; x++) {
        let c = y === 17 ? 5 : y === 18 ? 4 : y >= 33 ? 2 : 3;
        if (x === x0 || x === x1) c = 2;
        if (y === 19 && x > x0 + 2 && x < x1 - 2) c = 4;
        setPx(x, y, c);
      }
    }
    // Top rear highlight strip
    rect(16, 17, 40, 1, 5);

    // Lower deck surround around keys (y=36..50)
    rect(10, 36, 52, 15, 2);
    rect(10, 35, 52, 1, 4);

    // Pitch / mod wheels on far left of keyboard deck
    rect(11, 38, 3, 10, 25);
    rect(12, 39 + (t % 6 < 3 ? 0 : 1), 1, 5, 4);
    rect(15, 38, 3, 10, 25);
    rect(16, 40, 1, 4, 26);

    // Green waveform LCD screen on upper left-center
    rect(16, 21, 20, 11, 25);
    rect(17, 22, 18, 9, 9);
    for (let x = 20; x < 34; x += 4) for (let y = 22; y < 31; y += 2) setPx(x, y, 10);
    for (let x = 17; x < 35; x++) setPx(x, 26, 10);
    const phase = (t / N) * Math.PI * 2;
    let prevY = 26;
    for (let i = 0; i < 18; i++) {
      const wy = 26 + Math.round(3.1 * Math.sin(phase * 2 + i * 0.55) * (0.78 + 0.22 * Math.cos(phase + i * 0.2)));
      const yA = Math.min(prevY, wy), yB = Math.max(prevY, wy);
      for (let py = yA; py <= yB; py++) setPx(17 + i, py, py === wy ? 12 : 11);
      setPx(17 + i, wy, 12);
      prevY = wy;
    }
    // Small glass glint on LCD corner
    setPx(18, 22, 24);
    setPx(19, 22, 12);

    // Color-coded rotary knobs (2 rows of 3 on upper right)
    const knobs = [
      [41, 23, 16, 17, 0, -1],
      [47, 23, 18, 19, 1, 0],
      [53, 23, 20, 21, -1, -1],
      [41, 29, 22, 23, 1, -1],
      [47, 29, 16, 17, 0, -1],
      [53, 29, 20, 21, 1, 0],
    ];
    for (let i = 0; i < knobs.length; i++) {
      const [kx, ky, b, h, dx, dy] = knobs[i];
      const wobble = (i === 0 && (t % 12) < 6) ? 1 : dx;
      drawKnob(kx, ky, b, h, wobble, dy);
    }

    // Mini LED indicator dots
    setPx(38, 21, (t % 18) < 9 ? 11 : 10);
    setPx(38, 25, (t % 12) < 6 ? 17 : 16);
    setPx(38, 29, 27);

    // White keys (8 visible chunky keys across x=19..59)
    // First three keys from left press down sequentially in a 36-frame loop
    const activeKey = Math.floor(t / 12); // 0, 1, 2
    const local = t % 12;
    const pressDepth = (local >= 1 && local <= 8) ? 2 : 0;

    for (let k = 0; k < 8; k++) {
      const kx = 19 + k * 5;
      const isDown = (k === activeKey) && pressDepth > 0;
      const ky = 37 + (isDown ? 2 : 0);
      const kh = isDown ? 11 : 12;
      rect(kx, 36, 4, 2, 25); // gap behind pressed key
      rect(kx, ky, 4, kh, isDown ? 15 : 13);
      rect(kx, ky + kh - 2, 4, 2, isDown ? 2 : 14);
      rect(kx + 3, ky, 1, kh, isDown ? 3 : 14);
      if (!isDown) setPx(kx, ky, 24);
      // Key divider gap
      rect(kx + 4, 37, 1, 13, 25);
    }

    // Black keys sitting cleanly between white keys (skip between 2-3 and 6-7)
    const bKeys = [0, 1, 3, 4, 5];
    for (const bk of bKeys) {
      const bx = 22 + bk * 5;
      rect(bx, 36, 3, 7, 25);
      rect(bx, 36, 2, 5, 26);
      setPx(bx, 36, 5);
    }

    // Subtle bevel sheen along wooden cheek tops
    setPx(10, 19, 24);
    setPx(61, 19, 24);

    flush();
    return canvas;
  };
})();
return synthesizer_16bit;
},
function(){
const keytar_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 20, 36],     // 1 outline
    [138, 22, 42],    // 2 red body deep
    [206, 38, 56],    // 3 red body mid
    [244, 72, 74],    // 4 red body bright
    [255, 146, 138],  // 5 red specular
    [28, 30, 46],     // 6 black neck deep
    [54, 58, 82],     // 7 black neck mid
    [94, 102, 134],   // 8 black neck hi
    [248, 246, 240],  // 9 white key
    [204, 210, 226],  // 10 white key shade
    [144, 152, 178],  // 11 white key pressed
    [22, 78, 172],    // 12 blue lamp dim
    [66, 192, 255],   // 13 blue lamp bright
    [208, 246, 255],  // 14 blue lamp core
    [214, 222, 238],  // 15 silver trim
    [255, 255, 250],  // 16 pure white spark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const bob = Math.round(Math.sin((t / N) * Math.PI * 2) * 1.1);

    // Sleek angled keytar: left black control neck rising slightly left-up, right vivid red streamlined body
    // Draw along rotated coords u (length along keytar), v (width)
    const cx = 37, cy = 37 + bob;
    const ang = -0.32;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function drawLocal(u, v, c) {
      const x = Math.round(cx + u * ca - v * sa);
      const y = Math.round(cy + u * sa + v * ca);
      setPx(x, y, c);
    }

    // Back extrusion thickness (gives chunky 16-bit 3D body depth)
    for (let pass = 0; pass < 2; pass++) {
      const dz = pass === 0 ? 3 : 0;
      // Black left control neck: u from -29 to -9
      for (let u = -29; u <= -9; u += 0.5) {
        const halfH = u < -25 ? 3.5 : u < -19 ? 4.2 : 5.0;
        for (let v = -halfH; v <= halfH; v += 0.5) {
          let c = 7;
          if (pass === 0 || v > 2.8) c = 6;
          else if (v < -2.6) c = 8;
          if (pass === 1 && u < -26 && v < -1.5) c = 15;
          drawLocal(u, v + dz, c);
        }
      }

      // Red streamlined angular body: u from -11 to 28
      for (let u = -11; u <= 28; u += 0.5) {
        // Tapered futuristic keytar wings
        let top = -8.5;
        let bot = 8.5;
        if (u > 14) {
          const k = (u - 14) / 14;
          top = -8.5 + k * 2.5;
          bot = 8.5 + k * 5.2; // sweeping lower wing
          if (u > 23) bot -= (u - 23) * 1.4;
        } else if (u < -5) {
          const k = (-5 - u) / 6;
          top = -8.5 + k * 3.5;
          bot = 8.5 - k * 3.0;
        }
        // Stylish notch cutout on far right edge
        if (u > 21 && u < 29) {
          top += (u - 21) * 0.45;
        }
        for (let v = top; v <= bot; v += 0.5) {
          let c = 3;
          if (pass === 0 || v > bot - 2.6) c = 2;
          else if (v < top + 2.8) c = 4;
          else if (u > 16 && v < 1) c = 4;
          // Diagonal chrome racing stripe across right wing
          if (pass === 1 && Math.abs(v - (u * 0.25 - 6.5)) < 0.7 && u > 13 && u < 25) c = 15;
          // Glossy curved top highlight
          if (pass === 1 && v < top + 1.4 && u > -2 && u < 16) c = 5;
          drawLocal(u, v + dz, c);
        }
      }
    }

    // Crisp specular streak
    for (let u = 0; u <= 11; u++) drawLocal(u, -7.2, 5);
    drawLocal(3, -7.2, 16);
    drawLocal(4, -7.2, 16);

    // Control pitch strip & sliders on black neck
    for (let u = -25; u <= -18; u++) drawLocal(u, 0, 15);
    for (let u = -22; u <= -14; u++) drawLocal(u, -2.5, 6);
    drawLocal(-17, -2.5, 15);
    drawLocal(-14, 2.2, 15);
    drawLocal(-12, 2.2, 15);

    // Blinking blue LED lamp on left control neck
    const blink = Math.sin((t / N) * Math.PI * 6);
    const lc = blink > 0.35 ? 14 : blink > -0.2 ? 13 : 12;
    drawLocal(-26, -1, lc);
    drawLocal(-25, -1, lc);
    drawLocal(-26, 0, lc === 14 ? 13 : lc);
    drawLocal(-25, 0, lc === 14 ? 13 : lc);
    if (blink > 0.35) {
      drawLocal(-27, -2, 13);
      drawLocal(-24, -2, 13);
      drawLocal(-27, 1, 13);
      drawLocal(-24, 1, 13);
    }

    // Recessed keyboard bed inside lower half of red body
    for (let u = -6; u <= 21; u += 0.5) {
      for (let v = -2.5; v <= 6.2; v += 0.5) {
        drawLocal(u, v, 6);
      }
    }

    // 7 white keys waving sequentially down the neck!
    for (let k = 0; k < 7; k++) {
      const wave = Math.sin((t / N) * Math.PI * 2 - k * 0.85);
      const pressed = wave > 0.55;
      const u0 = -5 + k * 3.8;
      const vShift = pressed ? 0.9 : 0;
      for (let du = 0; du <= 2.9; du += 0.5) {
        for (let v = -2 + vShift; v <= 5.5 + (pressed ? 0.3 : 0); v += 0.5) {
          let c = pressed ? 11 : 9;
          if (v > 4.2) c = pressed ? 6 : 10;
          if (du > 2.3) c = 10;
          drawLocal(u0 + du, v, c);
        }
      }
    }

    // 5 black keys
    const bkIdx = [0, 1, 3, 4, 5];
    for (const bk of bkIdx) {
      const u0 = -2.4 + bk * 3.8;
      for (let du = 0; du <= 1.8; du += 0.5) {
        for (let v = -2.2; v <= 1.6; v += 0.5) {
          drawLocal(u0 + du, v, v < -1.0 ? 8 : 6);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return keytar_16bit;
},
function(){
const electricbass_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 36],     // 1 outline
    [24, 34, 78],     // 2 navy body deep
    [38, 58, 126],    // 3 navy body mid
    [66, 98, 182],    // 4 navy body bright
    [134, 174, 240],  // 5 navy gloss hi
    [232, 236, 246],  // 6 white pickguard
    [186, 196, 218],  // 7 pickguard shade
    [146, 98, 58],    // 8 maple neck shade
    [206, 152, 94],   // 9 maple neck base
    [240, 200, 142],  // 10 maple highlight
    [52, 34, 32],     // 11 rosewood fretboard deep
    [88, 56, 46],     // 12 rosewood fretboard mid
    [138, 150, 176],  // 13 silver hardware / fret shade
    [214, 224, 242],  // 14 silver string / chrome
    [255, 255, 255],  // 15 pure specular / glint
    [30, 32, 48],     // 16 pickup black
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Diagonal from bottom-left (body) to upper-right (headstock)
    const cx = 37, cy = 37;
    const ang = -Math.PI / 4; // -45 deg: u+ goes upper-right
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function localPt(u, v) {
      return [Math.round(cx + u * ca - v * sa), Math.round(cy + u * sa + v * ca)];
    }

    function drawL(u, v, c) {
      const [x, y] = localPt(u, v);
      setPx(x, y, c);
    }

    function blob(cu, cv, ru, rv, c) {
      for (let dv = -rv; dv <= rv; dv += 0.5) {
        for (let du = -ru; du <= ru; du += 0.5) {
          if ((du * du) / (ru * ru) + (dv * dv) / (rv * rv) <= 1) {
            drawL(cu + du, cv + dv, c);
          }
        }
      }
    }

    // Back navy thickness
    for (const off of [2, 0]) {
      const shade = off === 2;
      // Bass guitar double-cutaway offset body (u in -30..-4)
      for (let u = -31; u <= -2; u += 0.5) {
        for (let v = -15; v <= 15; v += 0.5) {
          const lower = ((u + 20) * (u + 20)) / 121 + (v * v) / 169 <= 1;
          const upper = ((u + 12) * (u + 12)) / 64 + ((v + 1.5) * (v + 1.5)) / 82 <= 1;
          const topHorn = ((u + 5) * (u + 5)) / 36 + ((v + 8.5) * (v + 8.5)) / 11 <= 1;
          const botHorn = ((u + 7) * (u + 7)) / 24 + ((v - 7.8) * (v - 7.8)) / 9.5 <= 1;
          const cutTop = ((u + 2.5) * (u + 2.5)) / 16 + ((v + 4.8) * (v + 4.8)) / 6.5 <= 1;
          const cutBot = ((u + 3) * (u + 3)) / 14 + ((v - 4.5) * (v - 4.5)) / 6 <= 1;
          if ((lower || upper || topHorn || botHorn) && !cutTop && !cutBot) {
            let c = 3;
            if (shade || v > 7.5 || u < -26) c = 2;
            else if (v < -5.5 && u > -24) c = 4;
            if (!shade && v < -8.2 && u > -22 && u < -10) c = 5;
            if (!shade && topHorn && v < -9.5) c = 5;
            drawL(u, v + off, c);
          }
        }
      }
    }

    // White teardrop pickguard with travelling glossy sheen!
    const sheenPos = -24 + (t / N) * 26;
    for (let u = -22; u <= -7; u += 0.5) {
      for (let v = -5; v <= 9; v += 0.5) {
        const d1 = ((u + 16) * (u + 16)) / 42 + ((v - 2.5) * (v - 2.5)) / 34 <= 1;
        const d2 = ((u + 11) * (u + 11)) / 25 + ((v - 1.5) * (v - 1.5)) / 22 <= 1;
        if (d1 || d2) {
          let c = 6;
          if (v > 6.5 || u < -20.5) c = 7;
          if (Math.abs((u + v * 0.6) - sheenPos) < 2.2) c = 15;
          drawL(u, v, c);
        }
      }
    }

    // Dark split-coil bass pickup + chrome control knobs
    for (let u = -17; u <= -13; u += 0.5) for (let v = -3.8; v <= 3.8; v += 0.5) drawL(u, v, 16);
    drawL(-16, -2.5, 14);
    drawL(-16, 0.5, 14);
    drawL(-14, -0.5, 14);
    drawL(-14, 2.5, 14);

    // Lower bridge block
    for (let u = -25; u <= -21; u += 0.5) for (let v = -4; v <= 4; v += 0.5) drawL(u, v, v > 2 ? 13 : 14);
    for (let v = -3; v <= 3; v += 2) drawL(-23, v, 15);

    // 3 chrome knobs on lower-right side of body
    for (const [ku, kv] of [[-19, 8.2], [-14.5, 9.2], [-22.5, 6.2]]) {
      blob(ku, kv, 1.8, 1.8, 13);
      drawL(ku - 0.5, kv - 0.5, 15);
    }

    // Long slender neck + rosewood fretboard (u from -8 to +25)
    for (let u = -8; u <= 25; u += 0.5) {
      const hw = 3.9 - ((u + 8) / 33) * 0.65;
      for (let v = -hw - 0.8; v <= hw + 0.8; v += 0.5) {
        if (Math.abs(v) > hw) drawL(u, v, v < 0 ? 10 : 8);
        else drawL(u, v, v > 1.2 ? 11 : 12);
      }
      // Silver frets
      if (Math.abs((u + 8) % 4) < 0.35 && u > -7 && u < 24) {
        for (let v = -hw + 0.3; v <= hw - 0.3; v += 0.5) drawL(u, v, 13);
      }
    }
    // Fretboard pearl dot inlays
    for (const du of [-1, 6, 13, 20]) drawL(du, 0, 6);

    // Maple headstock + 4 big clover bass tuning pegs (u from 25 to 36)
    for (let u = 25; u <= 35; u += 0.5) {
      const top = -3.0 - (u > 27 ? 1.8 : 0);
      const bot = 2.6 + (u > 29 ? (35 - u) * 0.25 : 0);
      for (let v = top; v <= bot; v += 0.5) {
        const edge = ((u - 33) * (u - 33)) / 12 + ((v - 0.2) * (v - 0.2)) / 24;
        if (u > 32 && edge > 1) continue;
        let c = v < -1 ? 10 : v > 1.8 ? 8 : 9;
        drawL(u, v, c);
      }
    }
    // 4 chunky silver tuning pegs along top edge of headstock
    for (let i = 0; i < 4; i++) {
      const pu = 26.8 + i * 2.2;
      for (let v = -7.0; v <= -3.2; v += 0.5) drawL(pu, v, 13);
      blob(pu, -7.2, 1.3, 1.1, 14);
      drawL(pu - 0.3, -7.5, 15);
    }

    // Four clean vibrating silver bass strings spaced evenly along dark fretboard
    const activeStr = Math.floor(t / 6);
    const strPhase = t % 6;
    for (let s = 0; s < 4; s++) {
      const baseV = -2.4 + s * 1.6;
      const isActive = s === activeStr;
      const amp = isActive ? Math.sin(strPhase * 2.1) * 1.05 : 0;
      for (let u = -23; u <= 26; u += 1.0) {
        const env = (u > -22 && u < 24) ? Math.sin(((u + 22) / 46) * Math.PI) : 0;
        const vOff = baseV + amp * env;
        const sc = (isActive && strPhase < 3) ? 15 : (s % 2 === 0 ? 14 : 13);
        drawL(u, vOff, sc);
      }
    }

    flush();
    return canvas;
  };
})();
return electricbass_16bit;
},
function(){
const djdeck_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 38],     // 1 outline
    [26, 28, 44],     // 2 chassis deep
    [46, 50, 72],     // 3 chassis mid
    [76, 82, 114],    // 4 chassis top highlight
    [118, 126, 162],  // 5 bevel sheen
    [16, 18, 28],     // 6 vinyl dark
    [38, 42, 62],     // 7 vinyl groove
    [78, 86, 116],    // 8 vinyl glint
    [36, 148, 236],   // 9 cyan jog ring
    [144, 224, 255],  // 10 cyan bright
    [226, 66, 164],   // 11 pink jog ring
    [255, 164, 222],  // 12 pink bright
    [214, 224, 240],  // 13 silver fader / tonearm
    [138, 150, 178],  // 14 silver shade
    [92, 234, 134],   // 15 green VU LED
    [255, 224, 88],   // 16 yellow VU LED
    [255, 86, 98],    // 17 red VU LED
    [255, 255, 252],  // 18 pure white spark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function drawPlatter(cx, cy, rRing, rBright, spinAng) {
    // 3/4 oval turntable disc
    const rx = 12, ry = 10;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          let c = 6;
          if (d >= 0.84) c = (dy < -1 || dx < -3) ? rBright : rRing;
          else if (d >= 0.72) c = 14;
          else if (d >= 0.34) {
            c = ((Math.round(d * 14) % 2) === 0) ? 7 : 6;
            // Spinning specular sector and marker dot!
            const a = Math.atan2(dy / ry, dx / rx);
            const diff1 = Math.atan2(Math.sin(a - spinAng), Math.cos(a - spinAng));
            const diff2 = Math.atan2(Math.sin(a - spinAng - Math.PI), Math.cos(a - spinAng - Math.PI));
            if (Math.abs(diff1) < 0.25 && d < 0.68) c = 8;
            if (Math.abs(diff2) < 0.16 && d < 0.68) c = rBright;
          } else {
            // Center spinning label
            c = dy < 0 ? rBright : rRing;
          }
          setPx(cx + dx, cy + dy, c);
        }
      }
    }
    // Rotating bright strobe marker on vinyl edge
    const mx = Math.round(cx + Math.cos(spinAng) * 7.2);
    const my = Math.round(cy + Math.sin(spinAng) * 5.8);
    setPx(mx, my, 18);
    setPx(mx + 1, my, 18);
    // Center spindle
    setPx(cx, cy, 13);
    setPx(cx, cy - 1, 18);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Front thick skirt (3/4 oblique wide DJ controller box)
    for (let y = 45; y <= 54; y++) {
      for (let x = 6; x <= 65; x++) {
        if (y >= 53 && (x < 8 || x > 63)) continue;
        let c = y === 45 ? 4 : y >= 51 ? 2 : 3;
        if (x < 9 || x > 62) c = 2;
        setPx(x, y, c);
      }
    }
    // Front headphone jack & mini trim details
    rect(12, 48, 3, 2, 6);
    setPx(13, 48, 13);
    rect(55, 48, 4, 2, 10);

    // Top trapezoidal console deck (y=19..45)
    for (let y = 19; y <= 45; y++) {
      const k = (y - 19) / 26;
      const xL = Math.round(10 - k * 4);
      const xR = Math.round(61 + k * 4);
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y === 19) c = 5;
        else if (y === 20) c = 4;
        else if (x <= xL + 1 || x >= xR - 1) c = 2;
        else if (y === 44) c = 2;
        setPx(x, y, c);
      }
    }

    // Center mixer panel divider lines
    rect(29, 21, 14, 23, 2);
    rect(30, 22, 12, 21, 3);

    // Spinning blue left platter & pink right platter
    const spinL = (t / N) * Math.PI * 2;
    const spinR = -(t / N) * Math.PI * 2 + 1.2;
    drawPlatter(19, 32, 9, 10, spinL);
    drawPlatter(52, 32, 11, 12, spinR);

    // Little cue pads under each platter
    for (let p = 0; p < 3; p++) {
      rect(11 + p * 5, 42, 3, 2, (t % 12 === p * 4) ? 10 : 9);
      rect(47 + p * 5, 42, 3, 2, (t % 12 === ((p + 1) % 3) * 4) ? 12 : 11);
    }

    // Center vertical channel faders & EQ knobs
    for (const fx of [31, 40]) {
      rect(fx, 24, 1, 13, 6);
    }
    const faderL = 29 + Math.round(Math.sin((t / N) * Math.PI * 2) * 2.2);
    const faderR = 29 - Math.round(Math.sin((t / N) * Math.PI * 2) * 2.2);
    rect(30, faderL, 3, 2, 13); setPx(30, faderL, 18);
    rect(39, faderR, 3, 2, 13); setPx(39, faderR, 18);

    // Horizontal crossfader at bottom center
    rect(32, 41, 8, 1, 6);
    const cfX = 35 + Math.round(Math.sin((t / N) * Math.PI * 2) * 2.1);
    rect(cfX, 40, 2, 3, 13); setPx(cfX, 40, 18);

    // Alternating LED VU meter bars in center (y=25..36)
    const levelL = 3 + Math.round(3.5 + 3.5 * Math.sin((t / N) * Math.PI * 4));
    const levelR = 3 + Math.round(3.5 + 3.5 * Math.sin((t / N) * Math.PI * 4 + Math.PI));
    for (let i = 0; i < 6; i++) {
      const ly = 36 - i * 2;
      const col = i >= 5 ? 17 : i >= 3 ? 16 : 15;
      rect(34, ly, 2, 1, i < levelL ? col : 6);
      rect(36, ly, 2, 1, i < levelR ? col : 6);
    }

    // Corner top shine specks
    setPx(11, 19, 18);
    setPx(12, 19, 18);
    setPx(59, 19, 18);

    flush();
    return canvas;
  };
})();
return djdeck_16bit;
},
function(){
const drummachine_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 22, 36],     // 1 outline
    [98, 104, 120],   // 2 retro gray deep
    [152, 158, 174],  // 3 retro gray mid
    [198, 204, 218],  // 4 retro gray bright
    [232, 236, 246],  // 5 retro gray hi
    [42, 44, 58],     // 6 dark panel strip
    [26, 26, 38],     // 7 knob shadow / recess
    [214, 52, 54],    // 8 step red
    [255, 134, 124],  // 9 step red lit
    [236, 126, 36],   // 10 step orange
    [255, 194, 108],  // 11 step orange lit
    [238, 198, 48],   // 12 step yellow
    [255, 242, 146],  // 13 step yellow lit
    [224, 226, 232],  // 14 step white
    [255, 255, 255],  // 15 pure white / glow
    [146, 30, 38],    // 16 led dim
    [255, 56, 68],    // 17 led bright red
    [255, 198, 196],  // 18 led core
    [44, 96, 86],     // 19 mini lcd
    [110, 236, 178],  // 20 lcd text
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 16-step running index (2 frames per step = crisp 6 beats/sec tempo!)
    const active = Math.floor(t / 2) % 16;

    // Front vertical chassis depth
    rect(6, 47, 60, 7, 2);
    rect(7, 46, 58, 2, 3);
    rect(8, 53, 56, 1, 1);

    // Sloped retro gray tabletop housing (y=17..47)
    for (let y = 17; y <= 47; y++) {
      const k = (y - 17) / 30;
      const xL = Math.round(9 - k * 3);
      const xR = Math.round(62 + k * 3);
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y === 17) c = 5;
        else if (y === 18) c = 4;
        else if (x <= xL + 1 || x >= xR - 1) c = 2;
        else if (y >= 45) c = 2;
        setPx(x, y, c);
      }
    }

    // Dark recessed control header strip (classic TR-808 style band!)
    rect(10, 20, 52, 13, 6);
    rect(10, 32, 52, 1, 7);

    // Small retro accent stripes on left side of dark panel
    rect(12, 22, 8, 2, 8);
    rect(12, 25, 8, 2, 10);
    rect(12, 28, 8, 2, 12);

    // Tempo LCD readout screen
    rect(22, 22, 10, 6, 19);
    rect(23, 23, 8, 4, 19);
    const barW = 2 + (active % 4) * 2;
    rect(23, 24, barW, 2, 20);

    // Two rows of tiny voice knobs
    for (let i = 0; i < 6; i++) {
      const kx = 35 + i * 4;
      rect(kx, 22, 3, 3, 7);
      setPx(kx + 1, 22, 4);
      setPx(kx + 1, 23, i % 3 === 0 ? 10 : 14);
      rect(kx, 27, 3, 3, 7);
      setPx(kx + 1, 27, 5);
      setPx(kx + 1, 28, i % 2 === 0 ? 8 : 12);
    }

    // Label strip above 16 steps
    rect(10, 34, 52, 2, 2);

    // 16 step buttons (4 red, 4 orange, 4 yellow, 4 white) in a crisp horizontal row!
    // Each button 3px wide (x = 9..62, wait: 16*3 + 15*0 = 48, plus gaps: 16*3 + 3 group gaps = 51)
    for (let i = 0; i < 16; i++) {
      const group = (i / 4) | 0;
      const bx = 9 + i * 3 + group * 2;
      const isLit = i === active;
      let baseC = 8, hiC = 9;
      if (group === 1) { baseC = 10; hiC = 11; }
      else if (group === 2) { baseC = 12; hiC = 13; }
      else if (group === 3) { baseC = 14; hiC = 15; }

      // Tiny red running dot LED right above each step button!
      setPx(bx + 1, 35, isLit ? 18 : 16);
      if (isLit) {
        setPx(bx, 35, 17);
        setPx(bx + 2, 35, 17);
        setPx(bx + 1, 34, 17);
      }

      // Tall chunky step key
      rect(bx, 37, 2, 8, isLit ? hiC : baseC);
      rect(bx, 37, 2, 1, 15);
      rect(bx, 44, 2, 1, 7);
      if (isLit) {
        setPx(bx, 39, 15);
        setPx(bx + 1, 39, 15);
      }
      // Subtle groove between buttons
      if (i % 4 !== 3) rect(bx + 2, 37, 1, 8, 7);
    }

    // Play/start lamp blinks on beat 1 (active % 4 === 0)
    rect(12, 49, 5, 3, active % 4 === 0 ? 17 : 8);
    if (active % 4 === 0) setPx(13, 49, 18);

    // Top bevel highlights
    setPx(10, 17, 15);
    setPx(11, 17, 15);
    setPx(60, 17, 15);

    flush();
    return canvas;
  };
})();
return drummachine_16bit;
},
function(){
const theremin_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 20, 34],     // 1 outline
    [82, 42, 24],     // 2 wood deep
    [136, 74, 38],    // 3 wood mid
    [186, 112, 58],   // 4 wood warm
    [228, 166, 98],   // 5 wood highlight
    [126, 138, 166],  // 6 silver rod shade
    [194, 208, 232],  // 7 silver rod mid
    [255, 255, 255],  // 8 pure specular white
    [40, 42, 58],     // 9 faceplate dark
    [226, 186, 74],   // 10 brass dial
    [255, 232, 132],  // 11 brass hi
    [76, 198, 248],   // 12 soft cyan aura outer
    [164, 234, 255],  // 13 pale cyan ring bright
    [226, 250, 255],  // 14 near-white wave peak
    [224, 58, 72],    // 15 tiny red power jewel
  ];

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function setGlow(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    glow[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);

    // Subtle concentric cyan aura rings expanding smoothly from the right vertical pitch antenna (unoutlined glow layer)
    const ax = 50, ay = 23;
    for (let wave = 0; wave < 2; wave++) {
      const p = ((t / N) + wave * 0.5) % 1;
      const rad = 3.5 + p * 10.5;
      const c = p < 0.35 ? 14 : p < 0.72 ? 13 : 12;
      const steps = 48;
      for (let s = 0; s < steps; s++) {
        if (p > 0.72 && (s % 2 === 0)) continue;
        if (p > 0.48 && (s % 4 === 0)) continue;
        const a = (s / steps) * Math.PI * 2;
        const wx = Math.round(ax + Math.cos(a) * rad);
        const wy = Math.round(ay + Math.sin(a) * rad * 0.85);
        setGlow(wx, wy, c);
      }
    }

    // Left horizontal silver loop volume antenna
    // Mount bracket exiting left face of wooden box
    rect(19, 43, 7, 3, 6);
    rect(19, 43, 7, 1, 7);
    // Oval silver loop (chunky 2px thick ring!)
    for (let a = 0; a < 64; a++) {
      const ang = (a / 64) * Math.PI * 2;
      for (const rOff of [-0.7, 0.4]) {
        const lx = Math.round(13 + Math.cos(ang) * (7.2 + rOff));
        const ly = Math.round(44 + Math.sin(ang) * (3.8 + rOff * 0.6));
        let c = Math.sin(ang) < 0 ? 8 : Math.sin(ang) > 0.4 ? 6 : 7;
        setPx(lx, ly, c);
      }
    }

    // Vertical right silver pitch antenna rod (rising straight up)
    rect(48, 34, 5, 4, 6);
    rect(49, 34, 3, 2, 7);
    rect(49, 12, 3, 23, 6);
    rect(49, 12, 2, 23, 7);
    rect(49, 12, 1, 22, 8);
    // Rounded ball tip on vertical antenna
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          setPx(50 + dx, 11 + dy, dx < 0 && dy < 0 ? 8 : dy > 1 ? 6 : 7);
        }
      }
    }
    setPx(49, 10, 8);

    // Classic walnut wooden theremin cabinet (3/4 oblique view)
    // Short stubby rubber feet
    rect(25, 56, 4, 3, 9);
    rect(47, 56, 4, 3, 9);

    // Top flat wood surface (y=36..42)
    for (let y = 36; y <= 42; y++) {
      const k = (y - 36) / 6;
      const xL = Math.round(25 - k * 3);
      const xR = Math.round(52 + k * 2);
      for (let x = xL; x <= xR; x++) {
        let c = y === 36 ? 5 : y === 37 ? 4 : 3;
        if (y === 41 && ((x % 6) === 0)) c = 2;
        if (x > xR - 2) c = 2;
        setPx(x, y, c);
      }
    }

    // Front wood panel (y=42..56)
    for (let y = 42; y <= 56; y++) {
      for (let x = 22; x <= 54; x++) {
        let c = 3;
        if (y === 42) c = 5;
        else if (y >= 54 || x <= 23 || x >= 52) c = 2;
        else if (y === 46 || y === 51) c = (x % 5 === 0) ? 2 : 3;
        else if (x < 29 && y < 48) c = 4;
        setPx(x, y, c);
      }
    }

    // Recessed vintage dark control strip on front
    rect(25, 45, 25, 9, 9);
    rect(25, 45, 25, 1, 2);

    // Brass rotary tuning knobs
    for (const kx of [30, 38, 46]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) {
            setPx(kx + dx, 49 + dy, (dx < 0 && dy < 0) ? 11 : dy > 1 ? 2 : 10);
          }
        }
      }
      setPx(kx - 1, 48, 8);
    }

    // Tiny glowing power indicator jewel on corner
    const jewel = (t % 18) < 9 ? 15 : 2;
    setPx(27, 47, jewel);
    setPx(27, 48, 15);

    // Side right panel bevel sheen
    rect(53, 42, 2, 14, 2);
    setPx(26, 36, 8);
    setPx(27, 36, 8);

    flush();
    return canvas;
  };
})();
return theremin_16bit;
},
function(){
const samplerpad_16bit = (() => {
  const S = 70;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 36],     // 1 outline
    [28, 30, 44],     // 2 dark case deep
    [48, 52, 74],     // 3 dark case mid
    [82, 88, 118],    // 4 dark case top hi
    [130, 140, 174],  // 5 rim specular
    [86, 92, 114],    // 6 pad off deep
    [126, 134, 158],  // 7 pad off top
    [164, 172, 198],  // 8 pad off hi
    [226, 68, 158],   // 9 pink base
    [255, 162, 224],  // 10 pink lit
    [44, 176, 240],   // 11 cyan base
    [162, 234, 255],  // 12 cyan lit
    [244, 200, 48],   // 13 yellow base
    [255, 244, 144],  // 14 yellow lit
    [54, 206, 118],   // 15 green base
    [164, 255, 196],  // 16 green lit
    [255, 255, 255],  // 17 pure white core
  ];

  // Rhythmic 4x4 pad light patterns (0=off, 1=pink, 2=cyan, 3=yellow, 4=green)
  const patterns = [
    [1,0,0,2, 0,3,4,0, 0,4,3,0, 2,0,0,1],
    [0,1,2,0, 3,0,0,4, 4,0,0,3, 0,2,1,0],
    [1,0,3,0, 0,2,0,4, 4,0,2,0, 0,3,0,1],
    [0,0,2,2, 1,1,0,0, 0,0,4,4, 3,3,0,0],
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const patIdx = Math.floor(t / 8) % patterns.length;
    const local = t % 8;
    const pat = patterns[patIdx];

    // Slightly tilted 3/4 square desktop pad sampler body
    // Front thick edge (y=52..59)
    for (let y = 52; y <= 59; y++) {
      for (let x = 8; x <= 61; x++) {
        if (y >= 58 && (x < 10 || x > 59)) continue;
        let c = y === 52 ? 4 : y >= 56 ? 2 : 3;
        if (x < 10 || x > 59) c = 2;
        setPx(x, y, c);
      }
    }

    // Main square angled surface (y=11..52)
    for (let y = 11; y <= 52; y++) {
      const k = (y - 11) / 41;
      const xL = Math.round(12 - k * 4);
      const xR = Math.round(57 + k * 4);
      for (let x = xL; x <= xR; x++) {
        if (y === 11 && (x < xL + 2 || x > xR - 2)) continue;
        let c = 3;
        if (y === 11) c = 5;
        else if (y === 12) c = 4;
        else if (x <= xL + 1 || x >= xR - 1) c = 2;
        setPx(x, y, c);
      }
    }

    // Dark top mini toolbar strip
    rect(14, 14, 42, 4, 2);
    rect(16, 15, 3, 2, (t % 8) < 4 ? 12 : 11);
    rect(21, 15, 3, 2, 10);
    rect(26, 15, 3, 2, 16);
    rect(46, 15, 8, 2, 7);

    // 4x4 rounded silicone pads!
    for (let row = 0; row < 4; row++) {
      const vTop = 20 + row * 8;
      const kTop = (vTop - 11) / 41;
      const rowLeft = Math.round(15 - kTop * 3.5);
      const rowRight = Math.round(54 + kTop * 3.5);
      const span = rowRight - rowLeft;
      const pw = Math.floor((span - 6) / 4);
      for (let col = 0; col < 4; col++) {
        const px = rowLeft + col * (pw + 2);
        const state = pat[row * 4 + col];
        const pressed = state > 0 && local < 6;
        const dy = pressed ? 1 : 0;

        // Well shadow behind pad
        rect(px, vTop, pw, 6, 2);

        let darkC = 6, midC = 7, hiC = 8;
        if (pressed) {
          if (state === 1) { darkC = 9; midC = 10; hiC = 17; }
          else if (state === 2) { darkC = 11; midC = 12; hiC = 17; }
          else if (state === 3) { darkC = 13; midC = 14; hiC = 17; }
          else if (state === 4) { darkC = 15; midC = 16; hiC = 17; }
        }
        // Rounded pad cap
        for (let py = 0; py < 6; py++) {
          for (let px2 = 0; px2 < pw; px2++) {
            const corner = (py === 0 || py === 5) && (px2 === 0 || px2 === pw - 1);
            if (corner) continue;
            let c = midC;
            if (py === 5 || (py === 4 && !pressed)) c = darkC;
            else if (py === 0 || (px2 === 1 && py === 1)) c = hiC;
            setPx(px + px2, vTop + py + dy, c);
          }
        }
        if (pressed && local < 3) {
          setPx(px + (pw >> 1), vTop + 2 + dy, 17);
        }
      }
    }

    // Crisp rim specular dots
    setPx(15, 11, 17);
    setPx(16, 11, 17);
    setPx(53, 11, 17);

    flush();
    return canvas;
  };
})();
return samplerpad_16bit;
},
function(){
const grandpiano_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 16, 32],     // 1 outline
    [24, 24, 40],     // 2 piano black deep
    [44, 46, 70],     // 3 piano black mid
    [76, 82, 116],    // 4 piano glossy reflection
    [134, 144, 182],  // 5 piano sharp highlight
    [164, 116, 36],   // 6 gold harp deep
    [224, 176, 60],   // 7 gold harp mid
    [252, 224, 118],  // 8 gold string bright
    [248, 246, 238],  // 9 white key
    [206, 212, 228],  // 10 white key shade
    [146, 156, 182],  // 11 white key pressed
    [18, 18, 28],     // 12 black key
    [176, 46, 62],    // 13 crimson felt strip
    [255, 255, 250],  // 14 pure specular glint
    [232, 188, 78],   // 15 brass pedal
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function line(x0, y0, x1, y1, c) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      setPx(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Three turned legs + brass casters + pedal lyre
    rect(12, 46, 5, 16, 2); rect(13, 46, 2, 15, 3); rect(13, 60, 3, 2, 15);
    rect(34, 48, 5, 14, 2); rect(35, 48, 2, 13, 3); rect(35, 60, 3, 2, 15);
    rect(56, 38, 4, 18, 2); rect(57, 38, 2, 17, 3); rect(57, 54, 2, 2, 15);
    // Pedal lyre rods & 3 tiny brass pedals
    rect(24, 48, 1, 10, 2);
    rect(27, 48, 1, 10, 2);
    rect(23, 57, 6, 2, 15);
    setPx(24, 57, 8);
    setPx(27, 57, 8);

    // Raised open glossy black grand piano lid angled upward!
    for (let x = 12; x <= 62; x++) {
      const k = (x - 12) / 50;
      const topY = Math.round(28 - Math.sin(k * Math.PI * 0.72) * 16 - (1 - k) * 3);
      const botY = Math.round(35 - k * 10 + Math.max(0, (x - 44) * 0.35));
      for (let y = topY; y <= botY; y++) {
        let c = 3;
        if (y === topY) c = 5;
        else if (y === topY + 1) c = 4;
        else if (y >= botY - 1) c = 2;
        // Diagonal glossy piano reflection sheen across raised lid!
        if (Math.abs((x - y * 1.4) - 22) < 3) c = 4;
        if (Math.abs((x - y * 1.4) - 22) < 1) c = 5;
        setPx(x, y, c);
      }
    }
    // Top lid highlight pixels seated along upper curve
    setPx(23, 18, 14);
    setPx(24, 18, 5);

    // Prop stick holding the lid open!
    line(54, 29, 55, 16, 15);
    line(55, 29, 56, 16, 6);

    // Open interior golden soundboard & harp strings!
    const sparkIdx = (t * 2) % 36;
    for (let y = 29; y <= 38; y++) {
      const k = (y - 29) / 9;
      const xL = Math.round(14 + k * 2);
      const xR = Math.round(62 - (1 - k) * 5);
      for (let x = xL; x <= xR; x++) {
        // Classic grand curve on right tail
        if (x > 53 && y > 35 - (62 - x) * 0.4) continue;
        let c = 7;
        if (y <= 30 || x > xR - 4) c = 6;
        else if (x < 34 && y < 34) c = 8;
        // Diagonal golden strings
        if (((x - y) & 1) === 0 && x > 18 && x < 56) c = 8;
        // Traveling soft shimmer along gold strings!
        const dist = Math.abs((x - 18) - sparkIdx);
        if (dist < 2.2 && ((x + y) & 1) === 0) c = 14;
        setPx(x, y, c);
      }
    }

    // Streamlined curved black rim & body side skirt
    for (let y = 35; y <= 47; y++) {
      for (let x = 9; x <= 63; x++) {
        // Tail tapers gently on right
        if (x > 46 && y > 47 - Math.round((x - 46) * 0.42)) continue;
        if (y >= 45 && x < 10) continue;
        let c = 2;
        if (y === 35 || y === 36) c = 4;
        else if (y === 37) c = 3;
        else if (x > 42 && y < 41) c = 3;
        setPx(x, y, c);
      }
    }

    // Keyboard protruding tray + crimson felt strip!
    rect(8, 39, 32, 8, 2);
    rect(8, 38, 32, 1, 5);
    rect(9, 40, 30, 1, 13);

    // 10 crisp white keys with central wave animation!
    for (let k = 0; k < 10; k++) {
      const kx = 9 + k * 3;
      const distCenter = Math.abs(k - 4.5);
      const wave = Math.sin((t / N) * Math.PI * 2 - k * 0.7);
      const pressed = distCenter < 3.2 && wave > 0.5;
      const ky = 41 + (pressed ? 1 : 0);
      rect(kx, ky, 2, pressed ? 4 : 5, pressed ? 11 : 9);
      rect(kx, ky + (pressed ? 3 : 4), 2, 1, pressed ? 2 : 10);
      rect(kx + 2, 41, 1, 5, 12);
    }

    // Black sharps
    for (const bk of [0, 1, 3, 4, 5, 7, 8]) {
      rect(11 + bk * 3, 41, 1, 3, 12);
    }

    // Glossy edge glint on front curve
    setPx(48, 36, 14);
    setPx(49, 36, 5);
    setPx(50, 37, 5);

    flush();
    return canvas;
  };
})();
return grandpiano_16bit;
},
function(){
const ukulele_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [36, 20, 26],     // 1 outline
    [138, 72, 24],    // 2 honey wood deep
    [198, 122, 44],   // 3 honey wood mid
    [238, 174, 78],   // 4 honey wood bright
    [255, 224, 142],  // 5 honey wood highlight
    [66, 36, 24],     // 6 soundhole / fretboard deep
    [108, 62, 38],    // 7 fretboard mid
    [216, 186, 144],  // 8 ivory rosette / saddle
    [224, 228, 238],  // 9 string normal
    [255, 255, 246],  // 10 pure white glint / light
    [186, 194, 214],  // 11 silver tuning pegs
    [255, 242, 176],  // 12 warm soundhole rim glow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 36, cy = 36;
    const ang = -Math.PI / 4;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function drawL(u, v, c) {
      const x = Math.round(cx + u * ca - v * sa);
      const y = Math.round(cy + u * sa + v * ca);
      setPx(x, y, c);
    }

    // Thick 3D side body depth + warm honey figure-eight ukulele body!
    for (const off of [3, 0]) {
      const isSide = off > 0;
      for (let u = -29; u <= 2; u += 0.5) {
        for (let v = -15; v <= 15; v += 0.5) {
          const lower = ((u + 18.5) * (u + 18.5)) / 118 + (v * v) / 168 <= 1;
          const upper = ((u + 6.5) * (u + 6.5)) / 66 + (v * v) / 96 <= 1;
          if (lower || upper) {
            let c = 3;
            if (isSide) c = 2;
            else {
              const dOuterL = Math.hypot((u + 18.5) / 10.8, v / 13.0);
              const dOuterU = Math.hypot((u + 6.5) / 8.1, v / 9.8);
              const dEdge = Math.min(dOuterL, dOuterU);
              if (v > 6 || u < -25 || dEdge > 0.88) c = v < -3 ? 4 : 2;
              else if (v < -3) c = 4;
              if (v < -6.5 && u > -22 && u < -12) c = 5;
              if (v < -5 && u > -9 && u < -3) c = 5;
            }
            drawL(u, v + off, c);
          }
        }
      }
    }

    // Specular wood sheen dot on upper belly
    drawL(-17, -9, 10);
    drawL(-16, -9, 10);

    // Bridge
    for (let u = -21; u <= -18.5; u += 0.5) {
      for (let v = -4.8; v <= 4.8; v += 0.5) drawL(u, v, 6);
    }
    for (let v = -3.8; v <= 3.8; v += 0.5) drawL(-19.8, v, 8);

    // Round soundhole with softly pulsing warm light ring around rim!
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);
    for (let du = -5.5; du <= 5.5; du += 0.5) {
      for (let dv = -5.5; dv <= 5.5; dv += 0.5) {
        const d = Math.hypot(du, dv);
        if (d <= 3.8) drawL(-9.5 + du, dv, 6);
        else if (d <= 5.0) {
          let rc = 8;
          if (pulse > 0.45 && (du < 0 || dv < 0)) rc = 12;
          if (pulse > 0.78 && du < -1 && dv < -1) rc = 10;
          drawL(-9.5 + du, dv, rc);
        }
      }
    }

    // Short cheerful ukulele neck & rosewood fretboard
    for (let u = -3; u <= 23; u += 0.5) {
      const hw = 2.6 - ((u + 3) / 26) * 0.4;
      for (let v = -hw - 0.6; v <= hw + 0.6; v += 0.5) {
        if (Math.abs(v) > hw) drawL(u, v, v < 0 ? 5 : 2);
        else drawL(u, v, v > 0.8 ? 6 : 7);
      }
      if (Math.abs((u + 2) % 3.5) < 0.3 && u > -1 && u < 22) {
        for (let v = -hw + 0.2; v <= hw - 0.2; v += 0.5) drawL(u, v, 8);
      }
    }

    // Rounded headstock + 4 white/silver tuning pegs (2 each side!)
    for (let u = 23; u <= 31; u += 0.5) {
      const hw = u > 29 ? 2.4 : 3.2;
      for (let v = -hw; v <= hw; v += 0.5) {
        drawL(u, v, v < -1.5 ? 4 : v > 1.5 ? 2 : 3);
      }
    }
    for (const pu of [25.5, 28.5]) {
      for (const side of [-1, 1]) {
        drawL(pu, side * 3.8, 11);
        drawL(pu, side * 4.8, 11);
        drawL(pu, side * 5.6, 10);
      }
    }

    // 4 lightly vibrating nylon strings!
    for (let s = 0; s < 4; s++) {
      const baseV = -1.65 + s * 1.1;
      const amp = Math.sin((t / N) * Math.PI * 8 + s * 1.3) * 0.75;
      for (let u = -19.5; u <= 23.5; u += 0.5) {
        const env = (u > -19 && u < 22) ? Math.sin(((u + 19) / 41) * Math.PI) : 0;
        const sc = (Math.abs(amp) > 0.45 && u > -15 && u < -3) ? 10 : 9;
        drawL(u, baseV + amp * env, sc);
      }
    }

    flush();
    return canvas;
  };
})();
return ukulele_16bit;
},
function(){
const doublebass_16bit = (() => {
  const S = 74;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 28],     // 1 outline
    [88, 28, 22],     // 2 mahogany deep
    [144, 52, 32],    // 3 mahogany mid
    [194, 86, 46],    // 4 mahogany bright
    [238, 148, 86],   // 5 varnish highlight
    [34, 24, 30],     // 6 ebony fingerboard/tailpiece
    [72, 54, 62],     // 7 ebony highlight
    [214, 194, 152],  // 8 maple bridge
    [138, 150, 174],  // 9 silver endpin / string shade
    [226, 234, 248],  // 10 silver / white hair bright
    [255, 255, 252],  // 11 pure white sheen
    [164, 108, 56],   // 12 wooden bow stick
    [224, 172, 102],  // 13 bow stick highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function line(x0, y0, x1, y1, c) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      setPx(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const bx = 35;

    // Silver endpin spike extending down from bottom of bass
    rect(bx - 1, 58, 2, 9, 9);
    rect(bx - 1, 58, 1, 8, 10);
    rect(bx - 2, 57, 4, 2, 6);

    // Tall pear-shouldered double bass body with C-bouts! (y=23..58)
    for (let y = 23; y <= 58; y++) {
      let halfW = 0;
      if (y < 36) {
        const u = (y - 31) / 9;
        halfW = 10.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.85));
      } else if (y < 41) {
        // C-bout waist pinch
        const w = Math.abs(y - 38.5) / 2.5;
        halfW = 7.4 + w * 2.2;
      } else {
        const u = (y - 48) / 10.5;
        halfW = 14.5 * Math.sqrt(Math.max(0, 1 - u * u));
      }
      const xL = Math.round(bx - halfW);
      const xR = Math.round(bx + halfW);
      for (let x = xL; x <= xR; x++) {
        // Right side slight depth bevel
        let c = 3;
        if (x > xR - 3 || y > 55) c = 2;
        else if (x < xL + 4 && y < 53) c = 4;
        if (x === xL + 1 && y > 26 && y < 54) c = 5;
        if (x === xL + 2 && (y === 29 || y === 45)) c = 11;
        setPx(x, y, c);
      }
    }

    // F-holes carved symmetrically into lower belly
    for (const side of [-1, 1]) {
      const fx = bx + side * 7;
      for (let y = 39; y <= 49; y++) {
        setPx(fx + (y < 44 ? side : 0), y, 1);
      }
      setPx(fx + side, 39, 1);
      setPx(fx - side, 49, 1);
    }

    // Maple bridge
    rect(bx - 4, 44, 8, 2, 8);
    setPx(bx - 3, 44, 11);

    // Tall ebony tailpiece + long fingerboard
    for (let y = 47; y <= 57; y++) {
      const hw = y < 52 ? 3 : 2;
      rect(bx - hw, y, hw * 2, 1, 6);
      setPx(bx - hw + 1, y, 7);
    }
    for (let y = 13; y <= 38; y++) {
      const hw = y > 25 ? 2 : 2;
      rect(bx - hw, y, hw * 2, 1, 6);
      setPx(bx - hw, y, 7);
    }

    // Scroll & tuning pegs at top (y=7..14)
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 10) {
          setPx(bx + dx, 10 + dy, dx < 0 && dy < 0 ? 5 : dx > 1 ? 2 : 3);
        }
      }
    }
    rect(bx - 2, 12, 4, 3, 3);
    for (const py of [11, 13]) {
      rect(bx - 5, py, 3, 1, 9);
      rect(bx + 2, py, 3, 1, 9);
      setPx(bx - 5, py, 10);
      setPx(bx + 4, py, 10);
    }

    // 4 heavy vibrating silver strings
    const vib = Math.sin((t / N) * Math.PI * 12);
    for (let s = 0; s < 4; s++) {
      const sx0 = bx - 2 + s;
      const sxShift = (s === 0 || s === 1) ? Math.round(vib * 0.7) : Math.round(-vib * 0.6);
      for (let y = 14; y <= 46; y++) {
        const activeZone = (y > 26 && y < 44);
        const px = sx0 + (activeZone ? sxShift : 0);
        setPx(px, y, (y === 41 || y === 42) ? 11 : (s % 2 === 0 ? 10 : 9));
      }
    }

    // White horsehair bow gliding smoothly left-right across the strings!
    const bowSlide = Math.round(Math.sin((t / N) * Math.PI * 2) * 8);
    const by0 = 41, by1 = 38;
    const bl = 18 + bowSlide;
    const br = 51 + bowSlide;
    // Bow wooden stick (upper)
    line(bl, by0 - 3, br, by1 - 3, 12);
    line(bl + 1, by0 - 4, br - 1, by1 - 4, 13);
    // White horsehair ribbon (touching strings!)
    line(bl, by0, br, by1, 10);
    line(bl, by0 - 1, br, by1 - 1, 11);
    // Frog block at left end of bow
    rect(bl - 1, by0 - 3, 4, 4, 6);
    setPx(bl, by0 - 2, 10);
    // Tip
    rect(br - 1, by1 - 3, 2, 3, 10);

    flush();
    return canvas;
  };
})();
return doublebass_16bit;
}
]);
