window.pixelBatch("3781-16bit",[
function(){
const magneticstirrer_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 22, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white / stir bar / glare
    [234, 240, 248],   // 3: white plate light
    [194, 206, 224],   // 4: white plate shade
    [148, 162, 184],   // 5: plate deep bevel
    [192, 228, 250],   // 6: glass beaker tint
    [136, 190, 224],   // 7: glass rim shade
    [32, 118, 202],    // 8: blue liquid deep
    [64, 166, 244],    // 9: blue liquid mid
    [132, 214, 255],   // 10: blue liquid vortex light
    [198, 240, 255],   // 11: foam / crest hi
    [72, 82, 102],     // 12: knob / dark tick
    [62, 218, 124],    // 13: green led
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
    const spin = u * Math.PI * 2 * 4; // fast stir bar rotation!
    grid.fill(0);

    // white square magnetic stirrer hotplate base (3/4 oblique)
    // sloped top deck
    for (let y = 40; y <= 50; y++) {
      const k = (y - 40) / 10;
      const xL = Math.round(16 - k * 5);
      const xR = Math.round(56 + k * 5);
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y === 40 || x === xL) c = 2;
        else if (x === xR || y === 50) c = 4;
        setPx(x, y, c);
      }
    }
    // front vertical skirt face
    for (let y = 51; y <= 62; y++) {
      for (let x = 11; x <= 61; x++) {
        if ((x === 11 || x === 61) && y === 62) continue;
        let c = y >= 59 ? 5 : 4;
        if (y === 51) c = 2;
        setPx(x, y, c);
      }
    }
    // front knob dial & glowing green power lamp
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) setPx(20 + dx, 56 + dy, dx + dy < 0 ? 3 : 12);
      }
    }
    setPx(51, 56, 13); setPx(52, 56, 13);

    // clear cylindrical glass beaker centered on deck
    const bxL = 21, bxR = 51, bTop = 12, bBot = 46;
    for (let y = bTop; y <= bBot; y++) {
      for (let x = bxL; x <= bxR; x++) {
        const nx = (x - 36) / 15;
        let c = Math.abs(nx) > 0.78 ? 7 : 6;
        // upper lip ring
        if (y <= bTop + 1) c = nx < 0 ? 2 : 7;
        setPx(x, y, c);
      }
    }
    // beaker bottom base ellipse
    for (let dy = -2; dy <= 3; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        if (Math.hypot(dx / 15, dy / 2.8) <= 1.0) {
          setPx(36 + dx, bBot + dy, dy > 0 ? 7 : 8);
        }
      }
    }
    // tiny pouring spout lip at upper-left corner
    setPx(19, 12, 2); setPx(20, 12, 2); setPx(20, 13, 6);

    // swirling vivid blue liquid with concave vortex funnel!
    for (let y = 21; y <= bBot + 1; y++) {
      for (let x = bxL + 1; x <= bxR - 1; x++) {
        const nx = (x - 36) / 14;
        // vortex dip deepest right at center nx = 0!
        const dip = Math.exp(-nx * nx * 6.5) * 6.5;
        const ripple = Math.sin(nx * 5 + spin) * 0.9;
        const surfY = 23.5 + dip + ripple;
        if (y < Math.round(surfY)) continue;

        let c = 9;
        if (y > 41 || Math.abs(nx) > 0.72) c = 8;
        // vortex central spiral bright column swirling downward
        const funnelW = (1 - (y - 23) / 26) * 0.52 + 0.14;
        const spiral = Math.sin((y - 23) * 0.75 - spin + nx * 3);
        if (Math.abs(nx) < funnelW && spiral > 0.1) c = 10;
        if (Math.abs(nx) < funnelW * 0.45 && y < 39) c = 11;
        // surface wave foam rim highlight
        if (Math.abs(y - surfY) < 1.25) c = Math.abs(nx) > 0.3 ? 11 : 10;
        setPx(x, y, c);
      }
    }

    // spinning white pill magnetic stir bar at beaker bottom!
    const halfLen = Math.max(2, Math.round(Math.abs(Math.cos(spin)) * 6.5));
    const endShade = Math.sin(spin) > 0 ? 11 : 2;
    for (let dx = -halfLen; dx <= halfLen; dx++) {
      setPx(36 + dx, 45, Math.abs(dx) === halfLen ? endShade : 2);
      setPx(36 + dx, 46, Math.abs(dx) > halfLen - 2 ? 4 : 3);
    }

    // crisp vertical glass specular reflection streak & volume tick marks
    for (let y = 16; y <= 44; y++) {
      setPx(24, y, 2);
      if (y % 4 !== 0 && y < 40) setPx(25, y, 11);
      if (y > 20 && y < 43 && y % 5 === 0) {
        setPx(47, y, 2); setPx(48, y, 2); setPx(49, y, 7);
      }
    }

    flush();
    return canvas;
  };
})();
return magneticstirrer_16bit;
},
function(){
const seismograph_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 36],      // 1: outline
    [42, 48, 64],      // 2: metal base deep
    [68, 76, 98],      // 3: metal base mid
    [108, 120, 148],   // 4: metal base hi
    [156, 170, 194],   // 5: silver arm / cap mid
    [216, 226, 244],   // 6: silver arm hi
    [255, 255, 255],   // 7: paper pure white hi
    [232, 236, 244],   // 8: paper mid
    [192, 200, 214],   // 9: paper shade
    [172, 196, 218],   // 10: faint paper grid line
    [228, 42, 54],     // 11: red ink / pen body
    [255, 138, 138],   // 12: red pen hi
    [152, 28, 38],     // 13: red deep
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
    // rapid seismic tremor swing of the red pen tip!
    const quake = (yPhase) => {
      const s = Math.sin(yPhase * 1.45) * 3.8 + Math.sin(yPhase * 3.3) * 2.1;
      const env = Math.max(0.25, Math.pow(Math.sin(yPhase * 0.25), 2));
      return s * env;
    };
    const scrollPhase = u * Math.PI * 2 * 2;
    const penDx = quake(scrollPhase);
    grid.fill(0);

    // heavy metal instrument base plate
    for (let y = 50; y <= 61; y++) {
      for (let x = 8; x <= 64; x++) {
        if ((x === 8 || x === 64) && y === 61) continue;
        let c = y <= 52 ? 4 : (y >= 59 ? 2 : 3);
        if (y === 50) c = 5;
        setPx(x, y, c);
      }
    }

    // right drum support pillar bracket
    for (let y = 26; y <= 51; y++) {
      for (let x = 56; x <= 61; x++) setPx(x, y, x < 58 ? 4 : 2);
    }

    // rotating white paper drum cylinder (vertical axis orientation so pen traces cleanly!)
    for (let y = 14; y <= 49; y++) {
      for (let x = 28; x <= 55; x++) {
        const nx = (x - 41.5) / 13.5;
        let c = 8;
        if (nx < -0.55) c = 9;
        else if (nx > 0.65) c = 9;
        else if (nx > -0.35 && nx < 0.15) c = 7;
        // faint scrolling horizontal graph paper lines as drum rotates
        const paperY = (y + u * 24) % 6;
        if (Math.floor(paperY) === 0 && Math.abs(nx) < 0.92) c = 10;
        // drawn scrolling red seismic wave trail on paper!
        if (y >= 16 && y <= 47) {
          const waveY = scrollPhase - (y - 31) * 0.35;
          const targetX = 41.5 + quake(waveY);
          if (Math.abs(x - targetX) < 0.95) c = 11;
          else if (Math.abs(x - targetX) < 1.35 && y > 30) c = 11;
        }
        setPx(x, y, c);
      }
    }
    // metallic top and bottom cylinder caps & vertical axle
    for (let x = 27; x <= 56; x++) {
      setPx(x, 13, x < 40 ? 6 : 5);
      setPx(x, 14, 5);
      setPx(x, 49, 5);
      setPx(x, 50, 2);
    }
    for (let y = 10; y <= 12; y++) { setPx(41, y, 6); setPx(42, y, 5); }

    // left upright sensor frame stanchion
    for (let y = 15; y <= 50; y++) {
      for (let x = 12; x <= 18; x++) setPx(x, y, x <= 13 ? 4 : (x >= 17 ? 2 : 3));
    }
    // suspended circular brass/silver pivot collar on stanchion
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx, dy) <= 4.1) setPx(15 + dx, 31 + dy, dx + dy < 0 ? 6 : 5);
      }
    }

    // slender silver stylus arm reaching horizontally across to vibrant red nib!
    const nibX = Math.round(41.5 + penDx);
    const nibY = 31;
    for (let x = 16; x <= nibX; x++) {
      const k = (x - 16) / Math.max(1, nibX - 16);
      const ay = Math.round(31 - Math.sin(k * Math.PI) * 1.0);
      setPx(x, ay, 6);
      if (x < nibX - 4) setPx(x, ay + 1, 5);
    }

    // crisp red recording pen tip holder vibrating right on trace line!
    for (let dy = -2; dy <= 2; dy++) {
      setPx(nibX, nibY + dy, dy < 0 ? 12 : (dy > 1 ? 13 : 11));
    }
    setPx(nibX - 1, nibY, 11); setPx(nibX + 1, nibY, 11);

    flush();
    return canvas;
  };
})();
return seismograph_16bit;
},
function(){
const oscilloscope_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 22, 32],      // 1: outline
    [118, 128, 146],   // 2: gray housing deep
    [164, 174, 192],   // 3: gray housing mid
    [212, 220, 234],   // 4: gray housing hi
    [34, 42, 54],      // 5: bezel / foot dark
    [18, 56, 36],      // 6: crt dark green
    [34, 86, 54],      // 7: crt grid lines
    [122, 236, 72],    // 8: lime wave mid
    [206, 255, 134],   // 9: lime wave bright core
    [255, 255, 255],   // 10: spark crest
    [232, 66, 68],     // 11: red terminal knob
    [250, 206, 68],    // 12: yellow knob accent
    [68, 168, 238],    // 13: blue knob accent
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

  function drawKnob(cx, cy, accent) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) setPx(cx + dx, cy + dy, dy > 1 ? 5 : (dx < 0 && dy < 0 ? 4 : accent));
      }
    }
    setPx(cx, cy - 1, 10);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * Math.PI * 2 * 2;
    grid.fill(0);

    // top metal carry handle bar
    for (let x = 22; x <= 48; x++) {
      setPx(x, 12, 4); setPx(x, 13, 2);
      if (x <= 24 || x >= 46) { setPx(x, 14, 2); setPx(x, 15, 3); }
    }
    // rubber base feet
    for (const fx of [12, 49, 57]) {
      for (let x = fx; x <= fx + 4; x++) { setPx(x, 58, 5); setPx(x, 59, 1); }
    }

    // 3/4 right side casing depth
    for (let y = 16; y <= 57; y++) {
      for (let x = 58; x <= 64; x++) {
        setPx(x, y, x >= 62 || y >= 55 ? 2 : 3);
      }
    }
    // top casing bevel
    for (let y = 14; y <= 15; y++) {
      const s = 15 - y;
      for (let x = 10 + s * 2; x <= 59 + s * 2; x++) {
        if (x > 64) continue;
        setPx(x, y, y === 14 ? 4 : 3);
      }
    }

    // main gray horizontal bench oscilloscope body
    for (let y = 16; y <= 57; y++) {
      for (let x = 8; x <= 57; x++) {
        if ((x === 8 || x === 57) && (y === 16 || y === 57)) continue;
        let c = 3;
        if (y === 16 || x === 9) c = 4;
        else if (y >= 55 || x >= 55) c = 2;
        if (x === 43 && y >= 19 && y <= 54) c = 2; // divider groove
        setPx(x, y, c);
      }
    }

    // left dark-green CRT graticule screen bezel
    for (let y = 20; y <= 51; y++) {
      for (let x = 12; x <= 40; x++) {
        const isRim = (x <= 13 || x >= 39 || y <= 21 || y >= 50);
        if (isRim) {
          setPx(x, y, (y === 20 || x === 12) ? 2 : 5);
        } else {
          // graticule dark green screen with fine grid lines
          const isGrid = ((x - 14) % 6 === 0) || ((y - 22) % 7 === 0);
          setPx(x, y, isGrid ? 7 : 6);
        }
      }
    }

    // bright lime/yellow-green smooth sine wave scrolling left -> right!
    for (let x = 14; x <= 38; x++) {
      const k = (x - 14) / 24;
      const wy = 35.5 - Math.sin(k * Math.PI * 2 * 1.5 - phase) * 9.0;
      const iy = Math.round(wy);
      if (iy > 22 && iy < 49) {
        setPx(x, iy, 9);
        setPx(x, iy + 1, 8);
        setPx(x, iy - 1, 8);
        if (iy < 29 || iy > 42) setPx(x, iy, 10);
      }
    }

    // right panel rotary knobs & small button controls (no numbers/text)
    drawKnob(49, 25, 13);
    drawKnob(49, 34, 12);
    // tiny power & calibration dots + bottom input terminal jacks
    setPx(47, 42, 8); setPx(48, 42, 8);
    setPx(52, 42, 5); setPx(53, 42, 5);
    drawKnob(48, 49, 11);
    setPx(53, 49, 5); setPx(54, 49, 5);

    flush();
    return canvas;
  };
})();
return oscilloscope_16bit;
},
function(){
const voltmeter_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [30, 34, 48],      // 2: black case deep
    [52, 58, 76],      // 3: black case mid
    [82, 92, 118],     // 4: bevel edge hi
    [255, 255, 255],   // 5: white dial face hi
    [232, 238, 246],   // 6: dial face mid
    [194, 204, 222],   // 7: dial shade / glass glare
    [118, 128, 146],   // 8: tick mark dark-gray
    [232, 46, 56],     // 9: red needle & terminal
    [255, 144, 142],   // 10: red hi
    [138, 26, 36],     // 11: red deep
    [152, 164, 186],   // 12: silver screw / center cap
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

  function drawTerminal(cx, cy, isRed) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        let c = isRed ? 9 : 3;
        if (d > 3.1) c = isRed ? 11 : 2;
        else if (dx < -1 && dy < -1) c = isRed ? 10 : 4;
        if (d < 1.5) c = 12; // metal jack socket center
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // needle swings smoothly left -> right, tiny quiver, smoothly back left!
    let ang;
    if (u < 0.42) {
      const k = u / 0.42;
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ang = -0.78 + eased * 1.38;
    } else if (u < 0.65) {
      ang = 0.60 + Math.sin((u - 0.42) * 55) * 0.06;
    } else {
      const k = (u - 0.65) / 0.35;
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ang = 0.60 - eased * 1.38;
    }
    grid.fill(0);

    // black slanted trapezoidal bench voltmeter body
    for (let y = 13; y <= 60; y++) {
      const k = (y - 13) / 47;
      const xL = Math.round(14 - k * 4);
      const xR = Math.round(58 + k * 4);
      for (let x = xL; x <= xR; x++) {
        if ((x === xL || x === xR) && (y === 13 || y === 60)) continue;
        let c = 3;
        if (y <= 15 || x <= xL + 1) c = 4;
        else if (y >= 55 || x >= xR - 2) c = 2;
        if (y === 44) c = 2; // crease dividing meter face & terminal deck
        if (y === 45) c = 4;
        setPx(x, y, c);
      }
    }

    // recessed fan-shaped crisp white analog scale meter face
    const px = 36, py = 41;
    for (let y = 18; y <= 41; y++) {
      for (let x = 16; x <= 56; x++) {
        const isRim = (x === 16 || x === 56 || y === 18 || y === 41);
        if (isRim) {
          setPx(x, y, (y === 18 || x === 16) ? 2 : 4);
          continue;
        }
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dx, -dy); // 0 straight up
        let c = y < 22 ? 6 : 5;
        if (Math.abs(a) < 1.02) {
          // curved scale arc & tick marks (no numbers!)
          if (Math.abs(d - 16.5) < 0.7) c = 8;
          if (Math.abs(d - 14.5) < 0.7 && a > 0.35) c = 9; // red danger zone arc
          const tick = Math.abs(((a + 1.0) * 6) % 1 - 0.5);
          if (d >= 16.5 && d <= 19.6 && tick > 0.42) c = 1;
        }
        // subtle diagonal glass sheen across dial
        if (Math.abs((x - 24) + (y - 19) * 0.8) < 1.6 && y < 34) c = 7;
        setPx(x, y, c);
      }
    }

    // slender animated red needle pivoting from bottom-center (px, py)
    const nLen = 17.5;
    const sa = Math.sin(ang), ca = Math.cos(ang);
    for (let r = 0; r <= nLen; r += 0.5) {
      const nx = Math.round(px + sa * r);
      const ny = Math.round(py - ca * r);
      if (nx > 17 && nx < 55 && ny > 19 && ny < 41) {
        setPx(nx, ny, r > 13 ? 10 : 9);
      }
    }
    // central round black/silver pivot cap covering needle root
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx / 4, dy / 3) <= 1.0 && py + dy <= 41) {
          setPx(px + dx, py + dy, dy < 0 ? 12 : 2);
        }
      }
    }

    // lower sloped terminal deck with prominent RED and BLACK binding posts
    drawTerminal(24, 53, true);
    drawTerminal(48, 53, false);

    flush();
    return canvas;
  };
})();
return voltmeter_16bit;
},
function(){
const vandegraaff_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 22, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white gleam / arc core
    [226, 234, 246],   // 3: silver sphere hi / white base light
    [176, 190, 212],   // 4: silver sphere mid / base shade
    [118, 134, 160],   // 5: silver sphere shade
    [78, 92, 118],     // 6: deep metal / belt
    [194, 230, 250],   // 7: clear column glass tint
    [138, 192, 228],   // 8: clear column shade
    [74, 206, 255],    // 9: electric spark cyan
    [168, 240, 255],   // 10: electric spark pale
    [232, 54, 62],     // 11: power switch red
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

  function drawArc(x0, y0, side, seed) {
    // jagged pale icy-blue electrostatic spark jumping outward (crisp glowing fx!)
    let cx = x0, cy = y0;
    for (let i = 0; i < 6; i++) {
      const nx = cx + side * 2 + (seed + i) % 2 * side;
      const ny = cy + (((i * 7 + seed * 3) % 5) - 2);
      const steps = 4;
      for (let s = 0; s <= steps; s++) {
        const px = Math.round(cx + (nx - cx) * (s / steps));
        const py = Math.round(cy + (ny - cy) * (s / steps));
        if (px >= 7 && px <= 64 && py >= 7 && py <= 40) {
          setFx(px, py, s % 2 === 0 ? 2 : 10);
          setFx(px, py + 1, 9);
        }
      }
      cx = nx; cy = ny;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sparkL = (t % 18) < 5;
    const sparkR = ((t + 9) % 18) < 5;
    const flash = sparkL || sparkR;
    grid.fill(0);
    fx.fill(0);

    // white compact base housing unit
    for (let y = 51; y <= 63; y++) {
      for (let x = 20; x <= 52; x++) {
        const dx = Math.max(0, 23 - x, x - 49);
        const dy = Math.max(0, 54 - y, y - 60);
        if (Math.hypot(dx, dy) > 3.5) continue;
        let c = 3;
        if (y <= 52 || x <= 22) c = 2;
        else if (y >= 61 || x >= 49) c = 4;
        if (y === 62) c = 5;
        setPx(x, y, c);
      }
    }
    // subtle red power switch dot & metal ground post
    setPx(26, 57, 11); setPx(27, 57, 11);
    setPx(45, 57, 5); setPx(46, 57, 6);

    // clear cylindrical support column containing subtly moving belt
    const beltOff = Math.floor(u * 12);
    for (let y = 30; y <= 51; y++) {
      for (let x = 31; x <= 41; x++) {
        let c = (x < 33 || x > 39) ? 8 : 7;
        // internal dark gray moving conveyor belt band
        if (x >= 34 && x <= 38) {
          c = ((y + beltOff) % 4 === 0) ? 5 : 6;
        }
        if (x === 32) c = 2; // crisp glass reflection stripe
        setPx(x, y, c);
      }
    }
    // metallic collar ring at column base and top
    for (let x = 29; x <= 43; x++) {
      setPx(x, 50, x < 36 ? 3 : 5);
      setPx(x, 51, 4);
      setPx(x, 31, x < 36 ? 3 : 5);
    }

    // large gleaming silver metal sphere crown!
    const cx = 36, cy = 20, r = 11.8;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / r, ny = dy / r;
        const lum = -nx * 0.55 - ny * 0.6 + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * 0.6;
        let c = 4;
        if (lum > 0.85) c = 2;
        else if (lum > 0.45) c = 3;
        else if (lum < 0.0) c = 6;
        else if (lum < 0.25) c = 5;
        // electric blue reflected sheen on active side when sparking!
        if (sparkL && nx < -0.58) c = flash ? 10 : 9;
        if (sparkR && nx > 0.58) c = flash ? 10 : 9;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // alternating crackling icy-blue electrostatic sparks!
    if (sparkL) {
      drawArc(24, 18, -1, t);
      if (t % 2 === 0) drawArc(25, 25, -1, t + 3);
    }
    if (sparkR) {
      drawArc(48, 18, 1, t + 1);
      if (t % 2 === 1) drawArc(47, 25, 1, t + 5);
    }

    flush();
    return canvas;
  };
})();
return vandegraaff_16bit;
},
function(){
const radiometer_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white vane / glare
    [214, 240, 255],   // 3: glass bulb tint pale
    [152, 206, 238],   // 4: glass rim shade
    [94, 148, 186],    // 5: glass deep edge
    [32, 36, 52],      // 6: black vane dark
    [68, 76, 98],      // 7: black vane sheen
    [186, 198, 218],   // 8: silver spindle needle
    [228, 238, 248],   // 9: white vane light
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

  function drawVane(cx, cy, halfW, isWhite) {
    const hw = Math.max(2, Math.round(halfW));
    for (let dy = -6; dy <= 6; dy++) {
      const span = Math.max(0, Math.round((1 - Math.abs(dy) / 6.5) * hw));
      for (let dx = -span; dx <= span; dx++) {
        let c = isWhite ? 9 : 6;
        if (isWhite && (dx < 0 || dy < -1)) c = 2;
        if (!isWhite && dy < -1 && dx < 0) c = 7;
        setPx(Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;
    grid.fill(0);

    // round flared clear glass pedestal foot & stem
    for (let y = 55; y <= 63; y++) {
      for (let x = 23; x <= 49; x++) {
        if (Math.hypot((x - 36) / 13, (y - 59) / 4.2) <= 1.0) {
          setPx(x, y, y < 58 && x < 34 ? 2 : (y > 60 ? 5 : 4));
        }
      }
    }
    for (let y = 45; y <= 57; y++) {
      const w = 3.8 + Math.max(0, (y - 51) * 0.75);
      for (let x = Math.round(36 - w); x <= Math.round(36 + w); x++) {
        setPx(x, y, x < 35 ? 2 : (x > 37 ? 5 : 3));
      }
    }

    // clear vacuum glass sphere bulb
    const cx = 36, cy = 28, r = 18.5;
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let c = 3;
        if (d >= 16.5) c = (dx + dy < -6) ? 2 : 5;
        else if (d >= 14.5) c = 4;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // subtle top knob finial
    for (let y = 7; y <= 10; y++) {
      for (let x = 34; x <= 38; x++) setPx(x, y, x === 34 ? 2 : 4);
    }

    // thin vertical needle spindle stand rising inside glass sphere
    for (let y = 26; y <= 46; y++) setPx(36, y, y < 32 ? 2 : 8);

    // 4 spinning diamond vanes (white one side, black other side) sorted back -> front!
    const vanes = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + i * (Math.PI / 2);
      const vx = cx + Math.sin(a) * 11.2;
      const depth = Math.cos(a); // -1 back, +1 front
      const vy = cy + 1 + depth * 3.0;
      // vane face normal swaps white vs black cleanly depending on facing angle
      const isWhite = Math.sin(a) > 0;
      const width = Math.abs(Math.cos(a)) * 5.2;
      vanes.push({ vx, vy, depth, isWhite, width });
    }
    vanes.sort((a, b) => a.depth - b.depth);

    for (const v of vanes) {
      // slender horizontal arm connecting spindle to vane
      const x0 = Math.min(36, Math.round(v.vx));
      const x1 = Math.max(36, Math.round(v.vx));
      for (let x = x0; x <= x1; x++) setPx(x, Math.round(v.vy), 8);
      drawVane(v.vx, v.vy, v.width, v.isWhite);
    }

    // curved fixed white specular reflection arc on upper-left of glass sphere
    for (let dy = -15; dy <= -4; dy++) {
      for (let dx = -15; dx <= -4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 12.2 && d < 14.3 && dx + dy > -23 && dx + dy < -15) {
          setPx(cx + dx, cy + dy, 2);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return radiometer_16bit;
},
function(){
const gyroscope_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 32],      // 1: outline
    [164, 114, 34],    // 2: gold ring deep
    [224, 172, 54],    // 3: gold ring mid
    [255, 224, 108],   // 4: gold ring hi
    [255, 250, 208],   // 5: gold spark glint
    [98, 110, 134],    // 6: silver deep
    [156, 170, 194],   // 7: silver mid
    [214, 226, 244],   // 8: silver hi
    [255, 255, 255],   // 9: pure white shine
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
    // slow circular precession tilt around pedestal point (36, 49)
    const prec = u * Math.PI * 2;
    const tiltX = Math.sin(prec) * 0.42; // tilts top left/right
    const spin = u * Math.PI * 2 * 5;
    grid.fill(0);

    // small sturdy silver pedestal stand at bottom
    for (let y = 57; y <= 63; y++) {
      for (let x = 25; x <= 47; x++) {
        if (Math.hypot((x - 36) / 11, (y - 60) / 3.2) <= 1.0) {
          setPx(x, y, x < 33 && y < 60 ? 8 : (x > 40 ? 6 : 7));
        }
      }
    }
    for (let y = 48; y <= 58; y++) {
      const w = 1.2 + (y - 48) * 0.35;
      for (let x = Math.round(36 - w); x <= Math.round(36 + w); x++) {
        setPx(x, y, x < 36 ? 8 : 6);
      }
    }

    // tilted gyroscope center balanced above pinpoint pivot (36, 48)
    const pivX = 36, pivY = 48;
    const axisLen = 20;
    const cx = pivX + Math.sin(tiltX) * axisLen;
    const cy = pivY - Math.cos(tiltX) * axisLen;
    const ca = Math.cos(tiltX), sa = Math.sin(tiltX);

    // transform local (lx, ly) to screen
    const toScr = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

    // steel central spindle axle piercing golden ring and silver disc
    for (let ly = -19; ly <= 19; ly += 0.5) {
      const [sx, sy] = toScr(0, ly);
      setPx(Math.round(sx), Math.round(sy), Math.abs(ly) > 16 ? 9 : 8);
      setPx(Math.round(sx) + 1, Math.round(sy), 6);
    }

    // thick spinning silver flywheel disc oriented perpendicular to tilted axis
    const discR = 12.5;
    for (let dy = -3; dy <= 3; dy += 0.5) {
      for (let lx = -discR; lx <= discR; lx += 0.5) {
        const [sx, sy] = toScr(lx, dy);
        // rotating shimmering radial sheen stripes across spinning silver edge
        const streak = Math.sin(Math.atan2(lx, 4) * 3 + spin + lx * 0.22);
        let c = 7;
        if (dy < -1.0 || streak > 0.65) c = 9;
        else if (dy < 0.5 || streak > 0.2) c = 8;
        else if (dy > 1.8) c = 6;
        setPx(Math.round(sx), Math.round(sy), c);
      }
    }

    // gleaming golden circular outer gimbal ring wrapping the spinning disc!
    const ringR = 16.8;
    const ringSteps = 90;
    for (let i = 0; i < ringSteps; i++) {
      const a = (i / ringSteps) * Math.PI * 2;
      const rx = Math.cos(a) * ringR;
      const ry = Math.sin(a) * ringR;
      const [sx, sy] = toScr(rx, ry);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (Math.hypot(ox, oy) > 1.45) continue;
          let c = 3;
          if (rx + ry < -9) c = 4;
          if (rx < -8 && ry < -8 && ox === 0 && oy === 0) c = 5;
          if (rx + ry > 11) c = 2;
          setPx(Math.round(sx + ox), Math.round(sy + oy), c);
        }
      }
    }

    // horizontal secondary gold inner arc giving unmistakable gyroscope depth
    for (let i = -30; i <= 30; i++) {
      const a = (i / 30) * 1.45;
      const rx = Math.sin(a) * 15.8;
      const ry = Math.cos(prec) * Math.cos(a) * 5.2;
      const [sx, sy] = toScr(rx, ry);
      setPx(Math.round(sx), Math.round(sy), Math.cos(a) > 0.3 ? 4 : 2);
      setPx(Math.round(sx), Math.round(sy) + 1, 3);
    }

    flush();
    return canvas;
  };
})();
return gyroscope_16bit;
},
function(){
const galileothermometer_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: crisp white glass gleam
    [220, 242, 255],   // 3: clear liquid pale tint
    [164, 212, 242],   // 4: glass rim mid
    [104, 158, 196],   // 5: glass rim deep
    [232, 56, 66],     // 6: red bulb mid
    [255, 148, 146],   // 7: red bulb hi
    [52, 138, 232],    // 8: blue bulb mid
    [146, 212, 255],   // 9: blue bulb hi
    [244, 198, 52],    // 10: yellow bulb mid
    [255, 240, 142],   // 11: yellow bulb hi
    [58, 198, 92],     // 12: green bulb mid
    [158, 248, 174],   // 13: green bulb hi
    [172, 184, 204],   // 14: silver pendant tag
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

  function drawBulb(cx, cy, cMid, cHi) {
    const iy = Math.round(cy);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.0) continue;
        let c = cMid;
        if (dx < 0 && dy < 0 && d < 2.8) c = cHi;
        if (dx === -2 && dy === -2) c = 2;
        setPx(cx + dx, iy + dy, c);
      }
    }
    // tiny metallic counterweight tag beneath bauble (no numbers!)
    setPx(cx, iy + 5, 14);
    setPx(cx - 1, iy + 6, 14); setPx(cx, iy + 6, 14); setPx(cx + 1, iy + 6, 14);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sheenY = 12 + ((u * 44) % 44);
    grid.fill(0);

    // flared round clear glass pedestal foot
    for (let y = 57; y <= 63; y++) {
      for (let x = 22; x <= 50; x++) {
        if (Math.hypot((x - 36) / 14, (y - 60) / 3.6) <= 1.0) {
          setPx(x, y, y < 59 && x < 34 ? 2 : (y > 61 ? 5 : 4));
        }
      }
    }

    // slender vertical clear glass cylinder filled with crystal pale liquid
    for (let y = 10; y <= 58; y++) {
      for (let x = 27; x <= 45; x++) {
        const nx = (x - 36) / 9;
        let c = 3;
        if (Math.abs(nx) > 0.78) c = 5;
        else if (Math.abs(nx) > 0.58) c = 4;
        // meniscus ring near top liquid surface
        if (y === 14 && Math.abs(nx) < 0.8) c = 2;
        if (y < 14 && Math.abs(nx) < 0.72) c = 4;
        setPx(x, y, c);
      }
    }
    // domed glass top cap finial
    for (let dy = -3; dy <= 0; dy++) {
      const w = 9 * Math.sqrt(Math.max(0, 1 - (dy / 3.2) * (dy / 3.2)));
      for (let x = Math.round(36 - w); x <= Math.round(36 + w); x++) {
        setPx(x, 10 + dy, x < 34 ? 2 : 4);
      }
    }

    // 4 colorful glass baubles (red, blue, yellow, green) bobbing out of phase!
    const orbs = [
      { bx: 35, by: 20 + Math.sin(u * Math.PI * 2) * 3.5, m: 6, h: 7 },
      { bx: 37, by: 30 + Math.sin(u * Math.PI * 2 + 1.7) * 3.8, m: 8, h: 9 },
      { bx: 34, by: 40 + Math.sin(u * Math.PI * 2 + 3.2) * 3.5, m: 10, h: 11 },
      { bx: 38, by: 50 + Math.sin(u * Math.PI * 2 + 4.8) * 2.8, m: 12, h: 13 },
    ];
    for (const o of orbs) drawBulb(o.bx, o.by, o.m, o.h);

    // crisp vertical glass specular highlight & gliding white light glint
    for (let y = 13; y <= 56; y++) {
      if (Math.abs(y - sheenY) < 6) {
        setPx(29, y, 2);
        setPx(30, y, 2);
      } else if (y % 2 === 0) {
        setPx(29, y, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return galileothermometer_16bit;
},
function(){
const springscale_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 40],      // 1: outline
    [54, 134, 194],    // 2: sky blue body deep
    [96, 186, 242],    // 3: sky blue body mid
    [164, 224, 255],   // 4: sky blue body hi
    [255, 255, 255],   // 5: pure white gleam
    [136, 148, 174],   // 6: silver spring/hook deep
    [194, 208, 228],   // 7: silver mid
    [232, 46, 56],     // 8: red pointer
    [176, 126, 36],    // 9: gold weight deep
    [232, 182, 58],    // 10: gold weight mid
    [255, 228, 122],   // 11: gold weight hi
    [32, 46, 66],      // 12: inner slot dark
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
    // stretch down smoothly, bounce slightly, rebound upward!
    let pull = 0;
    if (u < 0.4) {
      pull = Math.sin((u / 0.4) * Math.PI * 0.5) * 5.2;
    } else if (u < 0.65) {
      pull = 5.2 + Math.sin((u - 0.4) * Math.PI * 16) * 0.9;
    } else {
      pull = Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 5.2;
    }
    const dy = Math.round(pull);
    grid.fill(0);

    // silver top suspension ring
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      const rx = Math.round(36 + Math.cos(ang) * 3.8);
      const ry = Math.round(10 + Math.sin(ang) * 3.2);
      setPx(rx, ry, Math.cos(ang) < 0 ? 5 : 7);
    }

    // sky-blue slender vertical tubular scale body
    for (let y = 13; y <= 40; y++) {
      for (let x = 28; x <= 44; x++) {
        if ((x === 28 || x === 44) && (y === 13 || y === 40)) continue;
        let c = 3;
        if (x <= 30) c = 4;
        else if (x === 31 && y > 15 && y < 38) c = 5;
        else if (x >= 41) c = 2;
        if (y === 13 || y === 40) c = 7; // silver end caps
        setPx(x, y, c);
      }
    }

    // vertical viewing slot inside body exposing coiled silver spring & red pointer
    const pointerY = 25 + dy;
    for (let y = 16; y <= 37; y++) {
      for (let x = 33; x <= 39; x++) {
        setPx(x, y, 12);
      }
      // crisp graduation tick notches flanking slot (no numbers!)
      if (y % 3 === 0) {
        setPx(31, y, 5); setPx(41, y, 5);
      }
    }
    // coiled silver spring zig-zag stretching dynamically from y=16 to pointerY!
    const coils = 5;
    for (let i = 0; i <= 20; i++) {
      const k = i / 20;
      const sy = Math.round(16 + k * Math.max(4, pointerY - 16));
      const sx = Math.round(36 + Math.sin(k * coils * Math.PI * 2) * 2.2);
      setPx(sx, sy, 7);
      if (i % 2 === 0) setPx(sx, sy, 5);
    }
    // bright red horizontal pointer bar sliding down with tension
    for (let x = 32; x <= 40; x++) {
      setPx(x, pointerY, 8);
    }
    setPx(36, pointerY - 1, 8);

    // extending bottom steel rod & curved silver hook
    for (let y = 41; y <= 44 + dy; y++) {
      setPx(36, y, 7); setPx(35, y, 5);
    }
    const hy = 44 + dy;
    setPx(36, hy + 1, 7); setPx(37, hy + 2, 6); setPx(36, hy + 3, 7); setPx(35, hy + 2, 5);

    // round gleaming golden weight suspended from bottom hook!
    const wy = 53 + dy;
    // small top knob loop on weight
    for (let x = 34; x <= 38; x++) setPx(x, wy - 7, 11);
    for (let dyw = -6; dyw <= 6; dyw++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 6.8, dyw / 5.8);
        if (d > 1.0) continue;
        let c = 10;
        if (dx < -2 && dyw < -1) c = 11;
        else if (dx === -3 && dyw === -3) c = 5;
        else if (dx > 3 || dyw > 3) c = 9;
        setPx(36 + dx, wy + dyw, c);
      }
    }

    flush();
    return canvas;
  };
})();
return springscale_16bit;
},
function(){
const cellmitosis_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 26, 62],      // 1: outline
    [68, 162, 214],    // 2: cell rim deep sky
    [122, 212, 248],   // 3: cytoplasm mid sky
    [186, 238, 255],   // 4: cytoplasm pale translucent
    [244, 252, 255],   // 5: glossy membrane hi
    [76, 36, 146],     // 6: nucleus deep purple
    [128, 72, 212],    // 7: nucleus mid purple
    [188, 134, 248],   // 8: nucleus hi lavender
    [232, 206, 255],   // 9: nucleolus core glint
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
    // split amount: 0 = 1 round cell, 1 = pinched hourglass almost 2 cells!
    const split = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const sep = split * 13.5;
    const cellR = 21 - split * 6.5;
    const nucSep = split * 14.0;
    const nucR = 8.2 - split * 2.1;
    grid.fill(0);

    // smooth metaball field for translucent dividing pale sky-blue cell membrane!
    for (let y = 10; y <= 62; y++) {
      for (let x = 6; x <= 66; x++) {
        const dL = Math.hypot(x - (36 - sep), y - 36);
        const dR = Math.hypot(x - (36 + sep), y - 36);
        // metaball energy potential
        const field = (cellR * cellR) / Math.max(1, dL * dL + 4) + (cellR * cellR) / Math.max(1, dR * dR + 4);
        const thresh = split < 0.08 ? 1.85 : 1.0 + (1 - split) * 0.85;
        if (field < thresh) continue;

        let c = 3;
        if (field < thresh * 1.24) c = 2;
        else if (field > thresh * 1.7 && y < 34) c = 4;
        // subtle specular highlight on top-left curve of each lobe
        if (y < 32 && ((x - (36 - sep) < -3 && dL < cellR * 0.82 && dL > cellR * 0.45) ||
                       (x - (36 + sep) < -3 && dR < cellR * 0.82 && dR > cellR * 0.45))) {
          c = (y < 28 && split < 0.6) ? 5 : 4;
        }
        setPx(x, y, c);
      }
    }

    // subtle tiny organelle dot specks gently migrating with cytoplasm
    const dots = [
      [-10, -8], [-8, 9], [10, -7], [9, 8], [-5, 11], [6, -11]
    ];
    for (const [dx, dy] of dots) {
      const ox = Math.round(36 + dx + Math.sign(dx) * split * 9);
      const oy = Math.round(36 + dy * (1 - split * 0.25));
      if (grid[oy * S + ox] === 3 || grid[oy * S + ox] === 4) {
        setPx(ox, oy, 2);
      }
    }

    // smooth dividing purple nucleus metaball field inside cell!
    for (let y = 20; y <= 52; y++) {
      for (let x = 14; x <= 58; x++) {
        const dL = Math.hypot(x - (36 - nucSep), y - 36);
        const dR = Math.hypot(x - (36 + nucSep), y - 36);
        const nf = (nucR * nucR) / Math.max(1, dL * dL + 1) + (nucR * nucR) / Math.max(1, dR * dR + 1);
        const nt = split < 0.1 ? 1.9 : 1.0 + (1 - split) * 0.9;
        if (nf < nt) continue;
        let c = 7;
        if (nf < nt * 1.35) c = 6;
        else if (dL < nucR * 0.55 || dR < nucR * 0.55) c = 8;
        if ((dL < 2.1 && x <= 36 - nucSep && y <= 36) || (dR < 2.1 && x <= 36 + nucSep && y <= 36)) {
          c = 9;
        }
        setPx(x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return cellmitosis_16bit;
}
]);
