window.pixelBatch("3791-16bit",[
function(){
const mriscanner_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white gantry hi
    [234, 240, 249],   // 3: white body light
    [194, 206, 224],   // 4: white body shade
    [148, 162, 186],   // 5: white deep depth
    [40, 50, 74],      // 6: deep bore tunnel
    [26, 34, 52],      // 7: tunnel shadow core
    [48, 164, 248],    // 8: blue guide light ring
    [152, 226, 255],   // 9: blue guide ring bright
    [82, 178, 232],    // 10: sky blue table pad mid
    [158, 224, 255],   // 11: sky blue table pad hi
    [48, 126, 180],    // 12: sky blue table shade
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // table slides smoothly into the bore (1) and back out (0)!
    const slide = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const glowHi = Math.sin(u * Math.PI * 2 * 2) > 0;
    grid.fill(0);

    // rear/side white gantry depth casing (3/4 perspective left-back)
    for (let y = 12; y <= 55; y++) {
      for (let x = 7; x <= 29; x++) {
        const d = Math.hypot((x - 24) / 18, (y - 31) / 21);
        if (d > 1.0 && y < 44) continue;
        if (y >= 44 && x < 10) continue;
        setPx(x, y, x < 13 || y > 50 ? 5 : 4);
      }
    }

    // main large white donut MRI gantry front face
    const cx = 31, cy = 31;
    for (let y = 10; y <= 55; y++) {
      for (let x = 11; x <= 51; x++) {
        const dx = x - cx, dy = y - cy;
        const dOuter = Math.hypot(dx / 19.5, dy / 20.5);
        // flat sturdy gantry foot base at bottom
        const inFoot = (y >= 43 && y <= 55 && Math.abs(dx) <= 18.5);
        if (dOuter > 1.0 && !inFoot) continue;
        const dBore = Math.hypot(dx / 9.2, (dy + 1) / 10.5);
        if (dBore <= 1.0) {
          // recessed dark bore tunnel
          let c = dBore < 0.65 ? 7 : 6;
          // glowing blue LED guide ring around inside rim!
          if (dBore >= 0.78 && dBore <= 0.96) c = glowHi ? 9 : 8;
          setPx(x, y, c);
        } else if (dBore <= 1.24) {
          // crisp chamfered inner tunnel bezel
          setPx(x, y, dy < 0 ? 5 : 2);
        } else {
          let c = 3;
          if (dy < -12 || dx < -13) c = 2;
          else if (dx > 13 || dy > 16) c = 4;
          if (y >= 52) c = 5;
          // subtle control stripe detail along upper ring face
          if (Math.abs(dOuter - 0.72) < 0.04 && dy < -4) c = 8;
          setPx(x, y, c);
        }
      }
    }

    // table pedestal column standing bottom-right-front
    for (let y = 44; y <= 59; y++) {
      for (let x = 44; x <= 55; x++) {
        if (y >= 56 && x >= 42 && x <= 57) { setPx(x, y, 5); continue; }
        setPx(x, y, x < 47 ? 3 : 4);
      }
    }
    for (let x = 41; x <= 58; x++) { setPx(x, 58, 4); setPx(x, 59, 5); }

    // sliding pale sky-blue patient bed sliding smoothly into the dark donut hole!
    const bedShift = Math.round(slide * 10);
    const frontX = 63 - bedShift;
    const backX = Math.max(28, 35 - bedShift);
    // white table carriage tray underneath mattress
    for (let y = 40; y <= 44; y++) {
      for (let x = backX; x <= frontX; x++) {
        setPx(x, y, y === 40 ? 2 : (y >= 43 ? 5 : 4));
      }
    }
    // sky-blue padded mattress surface
    for (let y = 36; y <= 39; y++) {
      for (let x = backX; x <= frontX; x++) {
        // softly clip bed inside bore perimeter so it looks truly inserted!
        if (x < 33 && Math.hypot((x - cx) / 9.2, (y - cy + 1) / 10.5) > 0.96) continue;
        setPx(x, y, y === 36 ? 11 : (y === 39 ? 12 : 10));
      }
    }

    flush();
    return canvas;
  };
})();
return mriscanner_16bit;
},
function(){
const ultrasound_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 22, 36],      // 1: outline
    [255, 255, 255],   // 2: pure white hi
    [234, 240, 248],   // 3: white cart light
    [194, 206, 224],   // 4: white cart shade
    [148, 162, 186],   // 5: white deep
    [32, 38, 52],      // 6: wheel / bezel / probe dark
    [16, 20, 28],      // 7: black monitor screen
    [98, 108, 122],    // 8: echo gray deep
    [156, 168, 182],   // 9: echo gray mid
    [214, 224, 236],   // 10: echo gray-white bright
    [64, 198, 248],    // 11: probe/status cyan glow
    [172, 238, 255],   // 12: probe glow bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const scanA = Math.sin(u * Math.PI * 2 * 2) * 0.52;
    const glow = Math.sin(u * Math.PI * 2) > 0;
    grid.fill(0);

    // 4 small black caster wheels under white cart
    for (const wx of [18, 41]) {
      for (let dy = 0; dy <= 4; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) === 2 && (dy === 0 || dy === 4)) continue;
          setPx(wx + dx, 58 + dy, dy < 2 && dx < 0 ? 5 : 6);
        }
      }
    }

    // wheeled white mobile cart lower cabinet body
    for (let y = 41; y <= 57; y++) {
      for (let x = 14; x <= 46; x++) {
        let c = 3;
        if (x === 14 || y === 41) c = 2;
        else if (x >= 43 || y >= 55) c = 4;
        if (x >= 44) c = 5;
        // drawer / shelf seam groove
        if (y === 49 && x >= 17 && x <= 42) c = 5;
        setPx(x, y, c);
      }
    }

    // angled top control console keyboard tray
    for (let y = 36; y <= 41; y++) {
      const s = 41 - y;
      for (let x = 13 + s; x <= 48 + s * 0.4; x++) {
        let c = y === 36 ? 2 : 3;
        if (y >= 38 && y <= 40 && x >= 17 && x <= 39 && (x % 3 !== 0)) c = 6;
        if (x === 43 && y === 39) c = 11; // tiny trackball cyan dot
        setPx(Math.round(x), y, c);
      }
    }

    // slim vertical monitor support pillar
    for (let y = 31; y <= 37; y++) {
      for (let x = 28; x <= 34; x++) setPx(x, y, x < 30 ? 2 : 4);
    }

    // tilted monitor display bezel mounted atop cart
    for (let y = 9; y <= 32; y++) {
      for (let x = 13; x <= 47; x++) {
        if ((x === 13 || x === 47) && (y === 9 || y === 32)) continue;
        const isBezel = (x <= 15 || x >= 45 || y <= 11 || y >= 30);
        if (isBezel) {
          setPx(x, y, (y <= 10 || x <= 14) ? 2 : (y >= 31 || x >= 46 ? 5 : 4));
        } else {
          // black ultrasound CRT/LCD display with flickering fan-shaped echo sector!
          let c = 7;
          const dx = x - 30, dy = y - 12;
          const d = Math.hypot(dx, dy);
          const a = Math.atan2(dx, dy);
          if (d >= 2 && d <= 16.5 && Math.abs(a) < 0.62) {
            const pulse = Math.sin(d * 0.85 - u * Math.PI * 2 * 2) * 0.5 + 0.5;
            const blob = Math.sin(dx * 0.65 + u * 6.28) * Math.cos(dy * 0.55 - u * 6.28);
            const lum = pulse * 0.5 + blob * 0.4 + (1 - d / 20) * 0.3;
            c = lum > 0.7 ? 10 : (lum > 0.32 ? 9 : 8);
            // bright sweeping ultrasound sector ray
            if (Math.abs(a - scanA) < 0.08) c = 10;
          }
          setPx(x, y, c);
        }
      }
    }

    // short dark connecting probe cord looping into right side of cart
    for (let i = 0; i <= 18; i++) {
      const k = i / 18;
      const px = 46 + Math.sin(k * Math.PI) * 9;
      const py = 46 + k * 7;
      setPx(Math.round(px), Math.round(py), 6);
    }

    // slim handheld ultrasound transducer probe held in right side bracket
    for (let x = 46; x <= 55; x++) setPx(x, 38, 4);
    for (let y = 26; y <= 46; y++) {
      const half = y < 31 ? 3.5 : (y > 41 ? 2.2 : 2.6);
      for (let x = Math.round(55 - half); x <= Math.round(55 + half); x++) {
        let c = x < 54 ? 2 : (x > 56 ? 5 : 3);
        if (y <= 28) c = glow ? 12 : 11; // soft glowing probe sensor head tip!
        setPx(x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return ultrasound_16bit;
},
function(){
const eyechart_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 38],      // 1: outline / crisp Landolt C black
    [255, 255, 255],   // 2: pure white panel hi
    [238, 242, 248],   // 3: white panel face
    [198, 208, 224],   // 4: frame bevel shade
    [148, 162, 184],   // 5: side edge depth
    [122, 134, 156],   // 6: silver corner screw / hang dot
    [32, 36, 48],      // 7: ring crisp dark edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawLandoltC(cx, cy, rOuter, rInner, gapAng) {
    const ir = Math.ceil(rOuter) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOuter || d < rInner) continue;
        let da = Math.atan2(dy, dx) - gapAng;
        da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        if (Math.abs(da) < 0.42) continue; // crisp C opening!
        setPx(Math.round(cx + dx), Math.round(cy + dy), d < rOuter - 0.7 ? 1 : 7);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // center C-ring smoothly rotates -> pauses briefly facing left -> rotates back!
    let centerAng = 0;
    if (t < 14) {
      const k = t / 13;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      centerAng = e * Math.PI;
    } else if (t < 28) {
      centerAng = Math.PI;
    } else if (t < 42) {
      const k = (t - 28) / 13;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      centerAng = Math.PI - e * Math.PI;
    } else {
      centerAng = 0;
    }
    grid.fill(0);

    // slim right/bottom depth shadow edge of rigid chart panel
    for (let y = 10; y <= 63; y++) {
      for (let x = 52; x <= 55; x++) setPx(x, y, 5);
    }
    for (let x = 18; x <= 54; x++) { setPx(x, 62, 5); setPx(x, 63, 5); }

    // crisp white vertical vision test chart board
    for (let y = 8; y <= 62; y++) {
      for (let x = 17; x <= 53; x++) {
        if ((x === 17 || x === 53) && (y === 8 || y === 62)) continue;
        let c = 3;
        if (y <= 10 || x <= 19) c = 2;
        else if (y >= 60 || x >= 51) c = 4;
        setPx(x, y, c);
      }
    }
    // subtle corner mounting screw dots
    setPx(20, 11, 6); setPx(50, 11, 6);
    setPx(20, 59, 6); setPx(50, 59, 6);

    // row 1: large top Landolt C (opens down)
    drawLandoltC(35, 19, 7.6, 4.4, Math.PI * 0.5);

    // row 2 (center hero row): animated rotating Landolt C!
    drawLandoltC(35, 36, 6.2, 3.4, centerAng);

    // row 3: 3 crisp small rings with clear C gaps
    drawLandoltC(24, 51, 3.6, 1.8, Math.PI);
    drawLandoltC(35, 51, 3.6, 1.8, -Math.PI * 0.5);
    drawLandoltC(46, 51, 3.6, 1.8, 0);

    flush();
    return canvas;
  };
})();
return eyechart_16bit;
},
function(){
const surgicaltray_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white crisp shine
    [222, 232, 246],   // 3: silver hi
    [176, 190, 212],   // 4: silver mid
    [122, 136, 160],   // 5: silver shade
    [82, 94, 118],     // 6: deep basin recess
    [206, 224, 242],   // 7: forceps cool shine
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawLine(x0, y0, x1, y1, r, c1, c2) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.hypot(dx, dy) <= r + 0.1) {
            setPx(Math.round(cx + dx), Math.round(cy + dy), dy < 0 ? c2 : c1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // subtle opening/closing jaw pinch + smooth rim sheen sweep!
    const pinch = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const sheenPos = Math.sin(u * Math.PI * 2) * 26;
    grid.fill(0);

    // silver kidney-shaped surgical emesis basin (3/4 oblique)
    const kidneyDist = (x, y) => {
      const nx = (x - 36) / 26;
      const curveY = 40 - nx * nx * 7.5; // classic bean indentation at top!
      const ny = (y - curveY) / 14;
      const widthMod = 1.0 - Math.exp(-nx * nx * 4.5) * 0.18;
      return Math.hypot(nx, ny / widthMod);
    };

    // lower outer curved basin skirt
    for (let y = 38; y <= 58; y++) {
      for (let x = 9; x <= 63; x++) {
        const d = kidneyDist(x, y - 5);
        if (d <= 0.96 && y >= 43) {
          setPx(x, y, y > 53 || x > 50 ? 6 : (x < 24 ? 4 : 5));
        }
      }
    }

    // flared metallic rim and recessed cool dish interior
    for (let y = 18; y <= 54; y++) {
      for (let x = 8; x <= 64; x++) {
        const d = kidneyDist(x, y);
        if (d > 1.0) continue;
        if (d >= 0.80) {
          let c = 3;
          if (y < 32 && x < 44) c = 2;
          else if (x > 52 || y > 48) c = 5;
          // gliding crisp pure-white highlight sheen around tray rim!
          if (Math.abs((x - 36) - sheenPos) < 4.5) c = 2;
          setPx(x, y, c);
        } else {
          // recessed basin interior
          let c = 4;
          if (d > 0.64) c = y < 38 ? 6 : 5;
          else if (x < 30 && y < 40) c = 3;
          else if (x > 46 || y > 45) c = 5;
          setPx(x, y, c);
        }
      }
    }

    // slender silver surgical forceps/hemostat resting cleanly across tray!
    const spread = 0.8 + pinch * 2.6;
    // crossed twin shafts pivoting at (38, 34)
    drawLine(21, 39, 53, 21 - spread, 1.0, 5, 2);
    drawLine(23, 44, 55, 23 + spread, 1.0, 6, 7);
    // pivot rivet pin
    setPx(38, 32, 6); setPx(39, 32, 2); setPx(38, 33, 5);
    // twin circular silver finger loops cleanly framed on left side
    for (const [lx, ly] of [[18, 41], [23, 47]]) {
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        const rx = Math.round(lx + Math.cos(ang) * 3.5);
        const ry = Math.round(ly + Math.sin(ang) * 3.0);
        setPx(rx, ry, Math.cos(ang) + Math.sin(ang) < 0 ? 2 : 5);
      }
    }

    flush();
    return canvas;
  };
})();
return surgicaltray_16bit;
},
function(){
const scalpel_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: razor white sheen
    [226, 234, 246],   // 3: steel hi
    [176, 190, 212],   // 4: steel mid
    [122, 136, 160],   // 5: steel shade
    [76, 88, 112],     // 6: grip groove deep
    [194, 224, 248],   // 7: icy blade edge tint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // gentle slight tilt & crisp razor reflection sweep tip -> handle!
    const tilt = Math.sin(u * Math.PI * 2) * 0.055;
    const glintK = 1.15 - ((u * 1.4) % 1.4); // starts at blade tip (1.0) down to handle (0.0)
    const ca = Math.cos(tilt - 0.72), sa = Math.sin(tilt - 0.72); // angled upper-right!
    const pivX = 36, pivY = 36;
    grid.fill(0);

    // draw scalpel in local coordinates (s in [-31..31] along shaft, w perpendicular)
    for (let s = -31; s <= 31; s += 0.45) {
      let wTop = 0, wBot = 0;
      const isBlade = s >= 10;
      if (!isBlade) {
        // sleek ergonomic steel handle tapering slightly toward bolster neck
        if (s < -27) {
          const cap = Math.sqrt(Math.max(0, 1 - Math.pow((-27 - s) / 4.2, 2)));
          wTop = -3.4 * cap; wBot = 3.4 * cap;
        } else if (s < 3) {
          wTop = -3.4 + (s + 27) * 0.025;
          wBot = 3.4 - (s + 27) * 0.025;
        } else {
          // slim beveled bolster neck
          wTop = -2.6 + (s - 3) * 0.14;
          wBot = 2.6 - (s - 3) * 0.14;
        }
      } else {
        // unmistakable curved surgical belly blade tapering to razor tip at s=31!
        const bk = (s - 10) / 21; // 0 heel -> 1 sharp tip
        wTop = -2.2 + bk * 1.6;
        // curved sharp cutting belly sweeping down & curving back to point
        wBot = 3.8 * Math.pow(Math.sin(Math.pow(1 - bk, 0.72) * Math.PI * 0.85), 0.75) + wTop + 0.5;
        if (bk < 0.08) wBot = 3.1;
      }

      const normK = (s + 31) / 62;
      const inGlint = Math.abs(normK - glintK) < 0.065;

      for (let w = wTop; w <= wBot; w += 0.45) {
        const px = Math.round(pivX + s * ca - w * sa);
        const py = Math.round(pivY + s * sa + w * ca);
        let c = 4;
        if (isBlade) {
          // bright icy surgical edge along bottom belly curve
          if (w > wBot - 1.1) c = 2;
          else if (w < wTop + 0.9) c = 5;
          else c = 7;
        } else {
          if (w < wTop + 1.0) c = 3;
          else if (w > wBot - 1.0) c = 5;
          // fine ribbed anti-slip grip grooves mid-handle
          if (s >= -18 && s <= 0 && Math.floor(s) % 3 === 0 && Math.abs(w) < 2.2) c = 6;
          // subtle slot cutout near front-handle mounting tang
          if (s >= 4 && s <= 9 && Math.abs(w) < 0.65) c = 6;
        }
        // zipping sharp white gleam flash running along steel!
        if (inGlint) c = 2;
        setPx(px, py, c);
      }
    }

    flush();
    return canvas;
  };
})();
return scalpel_16bit;
},
function(){
const hearingaid_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 26, 36],      // 1: outline
    [255, 255, 255],   // 2: pure white sheen
    [250, 232, 210],   // 3: pale beige hi
    [224, 194, 162],   // 4: pale beige mid
    [184, 150, 118],   // 5: beige shade
    [142, 112, 86],    // 6: beige deep / slot
    [206, 236, 252],   // 7: clear tube tint
    [152, 206, 234],   // 8: clear ear-dome shade
    [88, 196, 248],    // 9: sky blue sound wave mid
    [176, 234, 255],   // 10: sky blue sound wave pale
  ];

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function setFx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    fx[y * S + x] = c;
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
      const c = fx[i] || out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawArcWave(cx, cy, r, a0, a1, c) {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      const px = Math.round(cx + Math.cos(a) * r);
      const py = Math.round(cy + Math.sin(a) * r);
      if (px >= 6 && px <= 65 && py >= 6 && py <= 65) {
        setFx(px, py, c);
        setFx(px, py + 1, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sheenY = 18 + ((u * 42) % 42);
    grid.fill(0);
    fx.fill(0);

    // clear curved sound tube arching from upper-right ear hook down to clear ear-dome!
    for (let i = 0; i <= 32; i++) {
      const k = i / 32;
      const cx = 33 + Math.sin(k * 2.2) * 14 + k * 4;
      const cy = 12 + k * 38;
      setPx(Math.round(cx), Math.round(cy), 7);
      setPx(Math.round(cx) + 1, Math.round(cy), 8);
      setPx(Math.round(cx), Math.round(cy) + 1, 2);
    }

    // round translucent ear-dome tip at bottom end of clear tube
    const ex = 43, ey = 52;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 6.0, dy / 5.4);
        if (d > 1.0) continue;
        let c = 7;
        if (d > 0.78) c = 8;
        else if (dx < -1 && dy < -1) c = 2;
        setPx(ex + dx, ey + dy, c);
      }
    }

    // pale beige curved comma/magatama BTE hearing aid body!
    for (let i = 0; i <= 48; i++) {
      const k = i / 48; // 0 top hook -> 1 plump bottom tail
      const ang = -1.35 + k * 2.65;
      const cx = 32 - Math.cos(ang) * 14;
      const cy = 36 + Math.sin(ang) * 20;
      const r = 3.2 + Math.sin(k * Math.PI) * 5.2 + (k > 0.6 ? 1.5 : 0);
      const ir = Math.ceil(r) + 1;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          let c = 4;
          if (dx < -1.2 || dy < -1.5) c = 3;
          else if (dx > r * 0.45 || dy > r * 0.45) c = 5;
          if (d > r - 0.9 && dx > 0) c = 6;
          // gliding silky glossy highlight across curved outer edge
          if (Math.abs(py - sheenY) < 2.2 && dx < 0 && d < r * 0.85) c = 2;
          setPx(px, py, c);
        }
      }
    }
    // subtle dark rocker button slit & battery door line on body
    for (let y = 30; y <= 38; y++) setPx(17, y, 6);
    setPx(19, 44, 6); setPx(20, 44, 6);

    // 2 soft pale sky-blue sound wave arcs gently pulsing outward on upper-right!
    for (let w = 0; w < 2; w++) {
      const p = (u + w * 0.5) % 1;
      if (p > 0.85) continue;
      const rad = 8 + p * 14;
      const c = p < 0.45 ? 9 : 10;
      drawArcWave(42, 26, rad, -0.85, 0.45, c);
    }

    flush();
    return canvas;
  };
})();
return hearingaid_16bit;
},
function(){
const surgicallamp_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white light emit
    [234, 242, 252],   // 3: white dome light
    [194, 208, 226],   // 4: white dome shade
    [146, 162, 186],   // 5: dome deep rim
    [122, 134, 156],   // 6: joint metal / collar
    [206, 232, 255],   // 7: lens dim cool glow
    [238, 248, 255],   // 8: soft downward light veil
  ];

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function setFx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    fx[y * S + x] = c;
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
      const c = out[i] || fx[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const glow = (1 - Math.cos(u * Math.PI * 2)) * 0.5; // 0 soft -> 1 bright -> 0
    grid.fill(0);
    fx.fill(0);

    // soft pure-white diffused illumination cone fanning downward (no speckled black outline!)
    if (glow > 0.12) {
      const beamH = Math.round(9 + glow * 14);
      for (let dy = 0; dy <= beamH; dy++) {
        const y = 41 + dy;
        if (y > 63) break;
        const spread = 13 + dy * 0.72;
        for (let x = Math.round(36 - spread); x <= Math.round(36 + spread); x++) {
          if (x < 9 || x > 63) continue;
          const fade = dy / Math.max(1, beamH);
          const dither = ((x + y) & 1) === 0;
          if (fade < 0.45 && glow > 0.42) setFx(x, y, glow > 0.72 && dither ? 2 : 8);
          else if (fade < 0.85 && dither) setFx(x, y, 8);
        }
      }
    }

    // curved white overhead articulated ceiling arm descending to disc back
    for (let y = 7; y <= 21; y++) {
      for (let x = 33; x <= 39; x++) {
        setPx(x, y, x <= 34 ? 2 : (x >= 38 ? 5 : 3));
      }
    }
    // cylindrical pivot collar joint
    for (let x = 31; x <= 41; x++) { setPx(x, 15, 6); setPx(x, 16, 4); }
    for (let x = 32; x <= 40; x++) { setPx(x, 20, 6); setPx(x, 21, 5); }

    // slim outer curved white upper canopy rim behind face
    for (let dy = -15; dy <= 12; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        if (Math.hypot(dx / 21.8, (dy + 2) / 13.5) <= 1.0) {
          setPx(36 + dx, 31 + dy, dy < -4 ? 2 : 4);
        }
      }
    }

    // angled circular disc face tilted slightly toward viewer
    const cx = 36, cy = 34;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const d = Math.hypot(dx / 21.5, dy / 13.5);
        if (d > 1.0) continue;
        let c = 3;
        if (d >= 0.86) c = (dy > 4 || dx > 10) ? 5 : 2;
        else if (d < 0.25) c = 4;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 6 circular LED lens pods arranged like a crisp flower ring around center!
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const lx = Math.round(cx + Math.cos(a) * 12.2);
      const ly = Math.round(cy + Math.sin(a) * 7.4);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx / 4.4, dy / 3.4);
          if (d > 1.0) continue;
          let c = 7;
          if (d >= 0.82) c = 6;
          else if (d < 0.45 + glow * 0.42) c = 2;
          else if (glow > 0.45) c = 8;
          setPx(lx + dx, ly + dy, c);
        }
      }
    }

    // central sterile white/silver grab handle nub
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 2.9) {
          setPx(cx + dx, cy + dy, dy < 0 && dx < 0 ? 2 : (dy > 1 ? 5 : 6));
        }
      }
    }

    flush();
    return canvas;
  };
})();
return surgicallamp_16bit;
},
function(){
const hospitalbed_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white rail / pillow hi
    [234, 240, 248],   // 3: white frame light
    [194, 206, 224],   // 4: white frame shade
    [144, 158, 182],   // 5: metal frame deep
    [42, 48, 66],      // 6: wheel / actuator dark
    [96, 182, 232],    // 7: sky blue sheet mid
    [158, 222, 255],   // 8: sky blue sheet hi
    [54, 130, 184],    // 9: sky blue sheet shade
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawCaster(cx) {
    for (let dy = 0; dy <= 5; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && (dy === 0 || dy === 5)) continue;
        setPx(cx + dx, 57 + dy, dy === 1 && dx < 0 ? 5 : 6);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // motorized backrest lifts smoothly up (0 -> 0.72 rad) then gently lowers flat!
    const raise = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const ang = raise * 0.74;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    grid.fill(0);

    // 4 subtle rear/front small caster wheels & dark under-bed motor frame
    drawCaster(15);
    drawCaster(56);
    for (let y = 51; y <= 56; y++) {
      for (let x = 14; x <= 57; x++) {
        if (y === 56 && x > 18 && x < 53) continue;
        setPx(x, y, x < 17 || x > 54 ? 4 : 5);
      }
    }
    // central hydraulic scissor support arm
    for (let y = 47; y <= 53; y++) {
      for (let x = 28; x <= 44; x++) setPx(x, y, y < 49 ? 5 : 6);
    }

    // left footboard upright white panel
    for (let y = 37; y <= 52; y++) {
      for (let x = 8; x <= 12; x++) {
        setPx(x, y, x <= 9 ? 2 : (x === 12 ? 5 : 3));
      }
    }

    // right headboard upright white panel (head side is right!)
    for (let y = 31; y <= 52; y++) {
      for (let x = 59; x <= 63; x++) {
        setPx(x, y, x <= 60 ? 2 : (x === 63 ? 5 : 3));
      }
    }

    // static lower bed deck & left leg mattress section (x: 12..39)
    for (let y = 42; y <= 46; y++) {
      for (let x = 12; x <= 59; x++) setPx(x, y, y === 42 ? 2 : (y >= 45 ? 5 : 4));
    }
    for (let y = 37; y <= 41; y++) {
      for (let x = 13; x <= 39; x++) {
        let c = 7;
        if (y === 37) c = 8;
        else if (y === 41) c = 9;
        // white folded sheet cuff accent on foot half
        if (x >= 35 && x <= 38) c = y === 37 ? 2 : 3;
        setPx(x, y, c);
      }
    }

    // hinged right backrest section rotating upward around pivot (39, 41)!
    const pivX = 39, pivY = 41;
    for (let s = 0; s <= 20; s += 0.5) {
      for (let h = -5; h <= 0; h += 0.5) {
        const lx = s, ly = h;
        const px = Math.round(pivX + lx * ca + ly * sa);
        const py = Math.round(pivY - lx * sa + ly * ca);
        if (px > 63 || py < 19) continue;
        let c = h === 0 ? 4 : (h < -4 ? 8 : (h > -1.5 ? 9 : 7));
        // plump white pillow sitting near top end of backrest!
        if (s >= 13 && s <= 19.5 && h <= -2) {
          c = h < -4 ? 2 : 3;
        }
        setPx(px, py, c);
      }
    }
    // plump top bump of pillow following rotation
    for (let s = 14; s <= 19; s += 0.5) {
      for (let h = -8; h <= -5; h += 0.5) {
        if (Math.hypot((s - 16.5) / 2.8, (h + 5.5) / 2.8) > 1.0) continue;
        const px = Math.round(pivX + s * ca + h * sa);
        const py = Math.round(pivY - s * sa + h * ca);
        setPx(px, py, h < -6.2 ? 2 : 3);
      }
    }

    // crisp white side protective safety rail along front edge!
    for (let x = 18; x <= 44; x++) {
      setPx(x, 34, 2); setPx(x, 35, 4);
      setPx(x, 40, 3);
    }
    for (const rx of [19, 27, 35, 43]) {
      for (let y = 35; y <= 43; y++) setPx(rx, y, rx < 30 ? 2 : 4);
    }

    flush();
    return canvas;
  };
})();
return hospitalbed_16bit;
},
function(){
const pillorganizer_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white / pills
    [226, 236, 246],   // 3: clear white case hi
    [186, 202, 220],   // 4: clear white shade
    [142, 160, 184],   // 5: partition deep
    [62, 148, 232],    // 6: day 1 blue
    [52, 198, 212],    // 7: day 2 cyan
    [72, 204, 108],    // 8: day 3 green
    [248, 206, 58],    // 9: day 4 yellow
    [250, 134, 52],    // 10: day 5 orange
    [244, 104, 164],   // 11: day 6 pink
    [148, 104, 224],   // 12: day 7 purple
    [156, 214, 255],   // 13: blue lid underside / hi
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawPill(cx, cy) {
    for (let dy = -1; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx / 2.2, dy / 1.8) <= 1.0) {
          setPx(cx + dx, cy + dy, dy < 0 ? 2 : (dy > 1 ? 4 : 3));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // leftmost blue lid pops open, holds exposing 2 white round tablets, snaps shut!
    let lidOpen = 0; // 0 shut, 1 wide open
    if (t < 8) lidOpen = t / 7;
    else if (t < 28) lidOpen = 1;
    else if (t < 36) lidOpen = 1 - (t - 28) / 7;
    else lidOpen = 0;
    grid.fill(0);

    // clear translucent white 7-compartment organizer base body (3/4 oblique)
    for (let y = 38; y <= 55; y++) {
      for (let x = 7; x <= 65; x++) {
        if ((x === 7 || x === 65) && y === 55) continue;
        let c = y >= 52 ? 4 : 3;
        if (y === 38) c = 2;
        if (x === 7) c = 2;
        if (x === 65) c = 5;
        // subtle vertical translucent divider lines separating 7 bays
        const rel = x - 8;
        if (rel > 0 && rel < 56 && rel % 8 === 0) c = 5;
        // faint pills peeking subtly behind translucent front walls in other bays
        if (rel % 8 >= 2 && rel % 8 <= 5 && y >= 47 && y <= 51) c = 2;
        setPx(x, y, c);
      }
    }

    // 7 small colorful compartment bays along top deck (no text/letters!)
    const lidColors = [6, 7, 8, 9, 10, 11, 12];
    for (let i = 0; i < 7; i++) {
      const bx = 8 + i * 8;
      // interior bay cavity visible when day-0 lid opens
      if (i === 0 && lidOpen > 0.15) {
        for (let y = 29; y <= 37; y++) {
          for (let x = bx; x < bx + 8; x++) {
            setPx(x, y, (y === 29 || x === bx || x === bx + 7) ? 5 : 4);
          }
        }
        // two crisp round white pill tablets peeking cleanly inside!
        if (lidOpen > 0.3) {
          drawPill(bx + 2, 34);
          drawPill(bx + 5, 32);
        }
      } else {
        // closed colored snap lid with crisp top bevel shine
        for (let y = 29; y <= 37; y++) {
          for (let x = bx; x < bx + 8; x++) {
            let c = lidColors[i];
            if (x === bx + 7) c = 5;
            else if (y === 29) c = 2;
            else if (y === 30 && x >= bx + 1 && x <= bx + 5) c = 3;
            else if (y === 37) c = 1;
            else if (y === 36) c = 4; // subtle front snap thumb lip
            setPx(x, y, c);
          }
        }
      }
    }

    // animated leftmost blue hinged snap lid flipping upward!
    if (lidOpen > 0.15) {
      const lidH = Math.max(3, Math.round(lidOpen * 13));
      const lidTop = 28 - lidH;
      for (let y = lidTop; y <= 28; y++) {
        for (let x = 8; x <= 15; x++) {
          let c = y === lidTop ? 13 : 6;
          if (x === 8 || y === lidTop + 1) c = 13;
          if (x === 15) c = 5;
          setPx(x, y, c);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return pillorganizer_16bit;
},
function(){
const dentalchair_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white base/lamp hi
    [232, 238, 248],   // 3: white body light
    [192, 206, 224],   // 4: white shade
    [144, 158, 182],   // 5: white deep / metal joint
    [52, 134, 188],    // 6: sky cushion deep
    [98, 186, 238],    // 7: sky cushion mid
    [164, 224, 255],   // 8: sky cushion hi
    [255, 248, 210],   // 9: dental lamp warm-white glow
    [76, 86, 104],     // 10: dark hinge base
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawTube(x0, y0, x1, y1, r, c1, c2) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.hypot(dx, dy) <= r + 0.1) {
            setPx(Math.round(cx + dx), Math.round(cy + dy), dx + dy < 0 ? c2 : c1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // sky-blue backrest reclines smoothly backward (left) then rises upright!
    const recline = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const backAng = 0.25 + recline * 0.65; // radians tilted back from vertical!
    grid.fill(0);

    // slim white vertical pedestal & overhead dental lamp arm rising behind seat
    drawTube(45, 58, 45, 22, 1.8, 4, 2);
    drawTube(45, 22, 57, 13, 1.5, 4, 2);
    // white dental overhead lamp head pointing downward-left toward seat
    for (let dy = -4; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 5.0, dy / 3.4) <= 1.0) {
          setPx(57 + dx, 14 + dy, dy >= 2 && dx < 2 ? 9 : (dy < -1 ? 2 : 3));
        }
      }
    }

    // small white side cuspidor / rinse bowl unit perched by pedestal
    for (let y = 32; y <= 46; y++) {
      for (let x = 44; x <= 57; x++) setPx(x, y, y < 34 ? 2 : (x > 54 ? 5 : 3));
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 5, dy / 2.2) <= 1.0) {
          setPx(52 + dx, 31 + dy, dy < 0 ? 4 : 2);
        }
      }
    }

    // sturdy white hydraulic base floor plate & lift pillar
    for (let y = 55; y <= 62; y++) {
      for (let x = 22; x <= 48; x++) {
        if ((x === 22 || x === 48) && y === 62) continue;
        setPx(x, y, y === 55 ? 2 : (y >= 60 ? 5 : 4));
      }
    }
    for (let y = 45; y <= 55; y++) {
      for (let x = 28; x <= 40; x++) setPx(x, y, x < 31 ? 3 : 5);
    }

    // right-facing sky-blue cushioned seat pan & angled leg rest!
    const seatY = 42;
    drawTube(27, seatY, 44, seatY - 1, 3.6, 6, 8);
    drawTube(44, seatY - 1, 59, 49, 3.1, 6, 8);
    // white molded shell underside framing cushion
    drawTube(26, seatY + 3, 44, seatY + 2, 1.5, 5, 3);

    // articulated sky-blue cushioned backrest pivoting smoothly around (27, 42)!
    const px = 27, py = 42;
    const sa = Math.sin(backAng), ca = Math.cos(backAng);
    for (let s = 0; s <= 23; s += 0.5) {
      for (let w = -3.6; w <= 3.6; w += 0.5) {
        const bx = Math.round(px - s * sa + w * ca);
        const by = Math.round(py - s * ca - w * sa);
        if (bx < 8 || by < 13) continue;
        let c = 7;
        if (w < -1.8) c = 5; // white outer molded back shell
        else if (w > 1.8) c = 8;
        else if (w < 0.2) c = 6;
        setPx(bx, by, c);
      }
    }
    // plump contoured sky-blue headrest cushion atop backrest
    const hx = px - 24 * sa, hy = py - 24 * ca;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.2) {
          setPx(Math.round(hx + dx), Math.round(hy + dy), dx + dy < 0 ? 8 : 6);
        }
      }
    }

    // small dark pivot hub + sturdy white armrest attached solidly to seat edge
    setPx(27, 42, 10); setPx(28, 42, 10);
    for (let y = 39; y <= 43; y++) { setPx(30, y, 4); setPx(31, y, 5); setPx(40, y, 4); setPx(41, y, 5); }
    drawTube(29, 38, 41, 38, 1.2, 4, 2);

    flush();
    return canvas;
  };
})();
return dentalchair_16bit;
}
]);
