window.pixelBatch("3571-16bit",[
function(){
const tropical_water_villa_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 22, 34],      // 1: dark outline
    [136, 92, 42],     // 2: thatch roof deep
    [186, 134, 62],    // 3: thatch roof mid
    [226, 178, 88],    // 4: thatch roof bright
    [248, 212, 128],   // 5: thatch sunlit crest
    [98, 62, 38],      // 6: deck wood deep
    [148, 98, 56],     // 7: deck wood mid
    [192, 138, 82],    // 8: deck wood bright
    [232, 236, 244],   // 9: breezy white curtain
    [182, 206, 226],   // 10: curtain shade
    [26, 108, 148],    // 11: lagoon water deep
    [52, 168, 206],    // 12: lagoon water mid
    [134, 224, 242],   // 13: lagoon ripple highlight
    [255, 255, 255],   // 14: bright foam glint
    [34, 48, 64],      // 15: villa interior shade
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph);
    grid.fill(0);

    // Clear turquoise lagoon water patch underneath stilts
    disc(37, 54, 27, 7.2, (dx, dy, d) => {
      if (d > 0.88) return 11;
      return dy < -1 ? 13 : 12;
    });
    // Animated ripple rings beneath pier deck
    for (let k = 0; k < 2; k++) {
      const rp = ((t / N) + k * 0.5) % 1;
      const rx = 4 + rp * 11;
      const ry = 1.2 + rp * 2.8;
      const cx = k === 0 ? 27 : 48;
      for (let i = 0; i < 20; i++) {
        const ang = (i / 20) * Math.PI * 2;
        const x = cx + Math.cos(ang) * rx;
        const y = 55 + Math.sin(ang) * ry;
        if (Math.hypot((x - 37) / 25, (y - 54) / 6.2) <= 0.94 && (i + t) % 2 === 0) {
          setPx(x, y, rp < 0.5 ? 14 : 13);
        }
      }
    }

    // Wooden stilt pilings standing in lagoon water
    for (const px of [17, 29, 43, 55]) {
      for (let y = 43; y <= 55; y++) {
        setPx(px, y, 7);
        setPx(px + 1, y, 6);
      }
    }

    // Pier deck platform + tiny side boardwalk stairs into lagoon
    for (let y = 42; y <= 46; y++) {
      for (let x = 13; x <= 60; x++) {
        let c = y === 42 ? 8 : y === 46 ? 6 : 7;
        if (y === 43 && x % 4 === 0) c = 6;
        setPx(x, y, c);
      }
    }
    // Small wooden ladder steps dipping right into clear water
    for (let s = 0; s < 5; s++) {
      const sy = 45 + s * 2;
      const sx = 52 + s * 1;
      setPx(sx, sy, 8);
      setPx(sx + 1, sy, 7);
      setPx(sx + 2, sy, 6);
    }

    // Wooden bungalow walls with open front veranda
    for (let y = 29; y <= 42; y++) {
      for (let x = 19; x <= 48; x++) {
        setPx(x, y, (x % 4 === 0) ? 6 : x < 34 ? 8 : 7);
      }
    }
    // Dark shaded doorway opening behind breezy white curtains
    for (let y = 32; y <= 42; y++) {
      for (let x = 25; x <= 40; x++) setPx(x, y, 15);
    }

    // White breezy curtains swaying gently along front porch opening
    for (let j = 0; j < 11; j++) {
      const dx = Math.round(sway * (j / 10) * 1.6);
      setPx(25 + dx, 31 + j, 9);
      setPx(26 + dx, 31 + j, 10);
      setPx(40 + dx, 31 + j, 9);
      setPx(41 + dx, 31 + j, 10);
    }

    // Wooden deck railing posts
    for (let x = 14; x <= 51; x += 5) {
      for (let y = 37; y <= 42; y++) setPx(x, y, 6);
    }
    for (let x = 14; x <= 51; x++) setPx(x, 38, 8);

    // Thick layered golden-tan palm-thatch pitched bungalow roof
    for (let y = 14; y <= 31; y++) {
      const k = (y - 14) / 17;
      const hw = 4.0 + Math.pow(k, 0.85) * 19.5;
      for (let x = Math.round(33.5 - hw); x <= Math.round(33.5 + hw); x++) {
        const nx = (x - 33.5) / hw;
        let c = 3;
        if (y < 18 || (nx < -0.35 && k < 0.7)) c = 4;
        if (y < 16 && nx < 0.25) c = 5;
        if (nx > 0.35 || y > 29) c = 2;
        // Layered thatch fringe ridges
        if ((y === 21 || y === 26 || y === 30) && ((x & 1) === 0)) c = 2;
        setPx(x, y, c);
      }
    }
    // Roof ridge beam log cap
    for (let x = 29; x <= 38; x++) {
      setPx(x, 14, 5);
      setPx(x, 15, 3);
    }

    flush();
    return canvas;
  };
})();
return tropical_water_villa_16bit;
},
function(){
const stone_abbey_island_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 34],      // 1: dark outline
    [62, 66, 78],      // 2: granite rock deep
    [94, 98, 114],     // 3: granite rock mid
    [130, 136, 152],   // 4: granite rock light
    [136, 134, 128],   // 5: abbey wall deep
    [182, 178, 168],   // 6: abbey wall mid
    [224, 220, 210],   // 7: abbey wall bright
    [54, 72, 98],      // 8: slate roof deep
    [88, 112, 146],    // 9: slate roof bright
    [244, 200, 66],    // 10: gold spire ornament
    [255, 248, 178],   // 11: gold sparkle peak
    [255, 198, 86],    // 12: warm abbey lamp light
    [32, 74, 46],      // 13: tiny hillside moss shrub
    [68, 126, 68],     // 14: shrub highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function block(x0, y0, x1, y1, roof) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let c = x < x0 + 3 ? 7 : x > x1 - 3 ? 5 : 6;
        if (y === y0 && roof) c = 9;
        setPx(x, y, c);
      }
    }
    if (roof) {
      for (let x = x0 - 1; x <= x1 + 1; x++) setPx(x, y0, x > x1 - 2 ? 8 : 9);
      for (let x = x0; x <= x1; x++) setPx(x, y0 - 1, 9);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glint = Math.sin(ph * 2) > 0.35;
    grid.fill(0);

    // Steep rugged gray rocky island crag base
    for (let y = 41; y <= 61; y++) {
      const k = (y - 41) / 20;
      const hw = 14 + k * 14 + Math.sin(k * 7) * 1.4;
      for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
        const u = (x - 37) / hw;
        let c = u < -0.25 ? 4 : u > 0.3 ? 2 : 3;
        if (y > 58) c = 2;
        if (((x * 3 + y * 5) & 7) === 0 && u < 0.2) c = 4;
        setPx(x, y, c);
      }
    }
    // Small green scrub tufts clinging to rock slopes
    for (const [gx, gy] of [[21, 50], [50, 49], [28, 54], [46, 53]]) {
      setPx(gx, gy, 14); setPx(gx + 1, gy, 13); setPx(gx, gy + 1, 13);
    }

    // Layered stone village houses climbing up the rock mound
    block(17, 41, 29, 49, true);
    block(44, 41, 55, 49, true);
    block(24, 35, 49, 44, true);
    block(29, 28, 45, 36, true);

    // Central Gothic abbey nave & buttressed bell tower
    for (let y = 20; y <= 31; y++) {
      for (let x = 33; x <= 41; x++) {
        setPx(x, y, x < 36 ? 7 : x > 39 ? 5 : 6);
      }
    }

    // Tall slender Gothic slate spire rising toward top
    for (let y = 10; y <= 21; y++) {
      const hw = ((y - 10) / 11) * 4.5;
      for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
        setPx(x, y, x <= 37 ? 9 : 8);
      }
    }
    // Gleaming golden ornament needle at tip of spire
    setPx(37, 7, glint ? 11 : 10);
    setPx(37, 8, 10);
    setPx(37, 9, 10);
    if (glint) {
      setPx(35, 7, 11);
      setPx(39, 7, 11);
      setPx(37, 5, 11);
    }

    // Quietly blinking tiny amber lit abbey openings on hillside
    const wins = [[22, 45], [27, 44], [49, 45], [31, 39], [37, 39], [43, 39], [34, 32], [40, 32]];
    for (let i = 0; i < wins.length; i++) {
      const [wx, wy] = wins[i];
      const on = Math.sin(ph + i * 1.1) > -0.15;
      setPx(wx, wy, on ? 12 : 1);
      setPx(wx, wy + 1, on ? 12 : 5);
    }

    flush();
    return canvas;
  };
})();
return stone_abbey_island_16bit;
},
function(){
const moroccan_riad_gate_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 24],      // 1: dark outline
    [136, 62, 46],     // 2: terracotta wall deep
    [188, 92, 62],     // 3: terracotta wall mid
    [226, 132, 88],    // 4: terracotta bright
    [244, 174, 118],   // 5: warm stucco rim
    [28, 86, 158],     // 6: mosaic blue deep
    [54, 152, 224],    // 7: mosaic blue bright
    [232, 242, 250],   // 8: mosaic white tile
    [34, 22, 30],      // 9: dark arch doorway interior
    [255, 198, 70],    // 10: lantern amber glow
    [255, 246, 174],   // 11: lantern bright core
    [28, 82, 44],      // 12: palm leaf deep
    [62, 146, 64],     // 13: palm leaf bright
    [122, 200, 88],    // 14: palm leaf highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.1;
    const glow = Math.sin(ph * 2) > 0;
    grid.fill(0);

    // Rooftop palm tree fronds peeking higher behind terrace swaying in breeze
    const fronds = [
      [-1.0, -0.45, 13], [-0.45, -0.88, 12], [0.22, -0.92, 12],
      [0.85, -0.52, 14], [1.0, -0.18, 11],
    ];
    for (let y = 13; y <= 24; y++) {
      setPx(48, y, 2);
      setPx(49, y, 2);
      setPx(50, y, 2);
    }
    for (const [fx, fy, fl] of fronds) {
      for (let s = 0; s <= fl; s += 0.6) {
        const k = s / fl;
        const px = 49 + fx * s + sway * k * 1.4;
        const py = 13 + fy * s + k * k * 4.6;
        setPx(px, py, k < 0.45 ? 14 : k < 0.8 ? 13 : 12);
        setPx(px, py + 1, 12);
      }
    }

    // Warm terracotta courtyard mansion facade + rooftop crenellations
    for (let y = 23; y <= 60; y++) {
      for (let x = 10; x <= 64; x++) {
        let c = 3;
        if (x < 16 || y === 23) c = 4;
        if (x > 57 || y > 58) c = 2;
        if (y === 24 && x < 57) c = 5;
        setPx(x, y, c);
      }
    }
    // Stepped Moroccan parapet battlements along roof edge
    for (let x = 11; x <= 61; x += 6) {
      setPx(x, 21, 5); setPx(x + 1, 21, 5); setPx(x + 2, 21, 4);
      setPx(x, 22, 4); setPx(x + 1, 22, 3); setPx(x + 2, 22, 3);
    }

    // Vivid blue & white geometric zellige mosaic tile band across wall
    for (let y = 28; y <= 32; y++) {
      for (let x = 11; x <= 63; x++) {
        const pat = (x + y) % 4;
        setPx(x, y, pat === 0 ? 8 : pat === 2 ? 7 : 6);
      }
    }
    // Lower mosaic wainscot trim along sides of doorway
    for (let y = 49; y <= 55; y++) {
      for (let x = 11; x <= 24; x++) {
        setPx(x, y, ((x + y) & 1) === 0 ? 7 : 6);
      }
      for (let x = 50; x <= 63; x++) {
        setPx(x, y, ((x + y) & 1) === 0 ? 7 : 6);
      }
    }

    // Decorative horseshoe arch gate recess framing central entrance
    for (let y = 35; y <= 60; y++) {
      for (let x = 26; x <= 48; x++) {
        const dy = y - 43;
        const dx = x - 37;
        const inUpper = dy <= 0 && Math.hypot(dx / 9.2, dy / 7.2) <= 1.0;
        const inLower = dy > 0 && Math.abs(dx) <= (dy < 3 ? 7.8 : 7.2);
        const rimUpper = dy <= 0 && Math.hypot(dx / 11.2, dy / 9.0) <= 1.0 && !inUpper;
        const rimLower = dy > 0 && Math.abs(dx) <= 9.6 && !inLower;
        if (inUpper || inLower) setPx(x, y, 9);
        else if (rimUpper || rimLower) setPx(x, y, ((x + y) & 1) === 0 ? 7 : 8);
      }
    }

    // Softly pulsing brass hanging lantern inside the horseshoe arch
    setPx(37, 36, 10);
    setPx(37, 37, 10);
    setPx(36, 38, glow ? 11 : 10);
    setPx(37, 38, 11);
    setPx(38, 38, glow ? 11 : 10);
    setPx(36, 39, 10);
    setPx(37, 39, glow ? 11 : 10);
    setPx(38, 39, 10);
    setPx(37, 40, 10);
    if (glow) {
      setPx(35, 38, 10);
      setPx(39, 38, 10);
    }

    // Front terracotta entry step
    for (let x = 24; x <= 50; x++) {
      setPx(x, 60, 4);
      setPx(x, 61, 2);
    }

    flush();
    return canvas;
  };
})();
return moroccan_riad_gate_16bit;
},
function(){
const inca_stone_watchpost_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 24, 30],      // 1: dark outline
    [88, 86, 84],      // 2: stone deep seam
    [130, 128, 124],   // 3: stone mid gray
    [172, 168, 160],   // 4: stone bright
    [206, 200, 190],   // 5: sunlit stone crest
    [132, 92, 42],     // 6: thatch deep
    [182, 134, 64],    // 7: thatch mid
    [224, 178, 94],    // 8: thatch bright
    [248, 212, 134],   // 9: thatch highlight
    [32, 28, 36],      // 10: trapezoid dark interior
    [226, 236, 246],   // 11: mountain cloud soft
    [252, 254, 255],   // 12: mountain cloud white
    [54, 118, 56],     // 13: tiny alpine grass
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 0.9);
    grid.fill(0);

    // Passing high-Andes mist behind watchpost
    const c1 = 16 + (t / N) * 42;
    disc(c1, 24, 7.5, 2.8, (dx, dy) => (dy < 0 ? 12 : 11));
    disc(c1 + 4, 25, 4.5, 2.0, (dx, dy) => (dy < 0 ? 12 : 11));

    // Stepped stone terrace ledge
    for (let y = 55; y <= 60; y++) {
      for (let x = 13; x <= 61; x++) {
        setPx(x, y, y === 55 ? 5 : y > 58 ? 2 : 3);
        if (y === 55 && ((x & 3) === 0)) setPx(x, y, 13);
      }
    }

    // Tightly fitted polygonal gray Inca ashlar stone wall (slight inward batter!)
    for (let y = 32; y <= 55; y++) {
      const k = (y - 32) / 23;
      const xL = Math.round(20 - k * 2.5);
      const xR = Math.round(54 + k * 2.5);
      for (let x = xL; x <= xR; x++) {
        const row = Math.floor((y - 32) / 5);
        const seamY = (y - 32) % 5 === 0;
        const seamX = (x + row * 4) % 8 === 0;
        let c = x < 30 ? 4 : x > 49 ? 2 : 3;
        if (row === 0 && !seamX) c = 4;
        if (seamY || seamX) c = 2;
        if (x === xL && !seamY) c = 5;
        setPx(x, y, c);
      }
    }

    // Signature trapezoidal dark doorway and twin upper openings
    for (let y = 41; y <= 55; y++) {
      const hw = 3.2 + ((y - 41) / 14) * 1.6;
      for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
        setPx(x, y, 10);
      }
    }
    for (const wx of [25, 49]) {
      for (let y = 38; y <= 45; y++) {
        const hw = 2.0 + ((y - 38) / 7) * 1.0;
        for (let x = Math.round(wx - hw); x <= Math.round(wx + hw); x++) {
          setPx(x, y, 10);
        }
      }
      for (let x = wx - 3; x <= wx + 3; x++) setPx(x, 37, 5);
    }

    // Tall steep triangular golden thatched Andes gable roof
    for (let y = 13; y <= 34; y++) {
      const k = (y - 13) / 21;
      const hw = 2.5 + k * 21.5;
      for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
        const nx = (x - 37) / hw;
        let c = 7;
        if (nx < -0.3) c = 8;
        if (y < 18 && nx < 0.2) c = 9;
        if (nx > 0.35 || y > 32) c = 6;
        if (y % 4 === 0 && Math.abs(nx) < 0.92 && (x % 2 === 0)) c = 6;
        setPx(x, y, c);
      }
    }
    // Swaying overhanging thatch eave fringe tips
    for (let x = 15; x <= 59; x += 2) {
      setPx(x + sway, 34, (x % 4 === 0) ? 8 : 7);
      if (x % 4 === 0) setPx(x + sway, 35, 6);
    }

    // Front drifting small Andes cloud ribbon crossing stone wall seam
    const c2 = 54 - (t / N) * 40;
    disc(c2, 46, 5.8, 2.1, (dx, dy) => (dy < 0 ? 12 : 11));

    flush();
    return canvas;
  };
})();
return inca_stone_watchpost_16bit;
},
function(){
const dutch_canal_house_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 26],      // 1: dark outline
    [116, 36, 32],     // 2: red brick deep
    [164, 54, 44],     // 3: red brick mid
    [206, 82, 62],     // 4: red brick bright
    [232, 236, 244],   // 5: crisp white trim/sash
    [176, 186, 204],   // 6: trim shade
    [32, 38, 56],      // 7: dark slate/interior
    [76, 118, 152],    // 8: unlit cool glass pane
    [255, 198, 72],    // 9: warm room lamp amber
    [255, 246, 174],   // 10: warm lamp highlight
    [54, 60, 74],      // 11: iron beam / hook
    [102, 110, 128],   // 12: iron highlight
    [40, 82, 56],      // 13: front door green
    [78, 134, 86],     // 14: front door highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hookDx = Math.round(Math.sin(ph * 2) * 1.1);
    const lit1 = Math.sin(ph) > -0.15;
    const lit2 = Math.sin(ph + 2.0) > -0.1;
    const lit3 = Math.cos(ph) > 0.1;
    grid.fill(0);

    // Tall narrow Amsterdam red brick house facade
    for (let y = 26; y <= 60; y++) {
      for (let x = 21; x <= 51; x++) {
        let c = 3;
        if (y % 3 === 0 || (x + (y >> 1) * 3) % 7 === 0) c = 2;
        else if (x < 27) c = 4;
        if (x > 48 || y > 58) c = 2;
        setPx(x, y, c);
      }
    }
    // Slight dark side depth wall on right
    for (let y = 27; y <= 60; y++) {
      for (let x = 52; x <= 56; x++) setPx(x, y, 7);
    }

    // Iconic stepped crow-step gable roof rising to narrow crest
    const steps = [
      [21, 51, 23, 27],
      [24, 48, 19, 23],
      [28, 44, 15, 19],
      [32, 40, 11, 15],
    ];
    for (const [x0, x1, y0, y1] of steps) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          setPx(x, y, y === y0 ? 5 : (x < x0 + 2 ? 4 : (y % 2 === 0 ? 2 : 3)));
        }
      }
      // Crisp white sandstone coping caps on each stair step
      for (let x = x0 - 1; x <= x1 + 1; x++) setPx(x, y0, 5);
    }
    // Hoist beam projecting from gable peak + subtly swaying pulley hook
    for (let x = 35; x <= 37; x++) {
      setPx(x, 12, 12);
      setPx(x, 13, 11);
    }
    setPx(36, 14, 11);
    setPx(36, 15, 11);
    setPx(36 + hookDx, 16, 12);
    setPx(36 + hookDx, 17, 11);
    setPx(35 + hookDx, 18, 12);
    setPx(36 + hookDx, 18, 11);

    // Tall crisp white-framed Dutch front openings with flickering cozy room glow
    const rows = [
      { y0: 29, y1: 37, lit: lit1 },
      { y0: 40, y1: 48, lit: lit2 },
    ];
    for (const r of rows) {
      for (const wx of [24, 34, 44]) {
        for (let y = r.y0; y <= r.y1; y++) {
          for (let x = wx; x <= wx + 5; x++) {
            const sash = (x === wx || x === wx + 5 || y === r.y0 || y === r.y1 || y === ((r.y0 + r.y1) >> 1));
            if (sash) setPx(x, y, 5);
            else setPx(x, y, r.lit ? (((x + y) & 1) ? 10 : 9) : 8);
          }
        }
      }
    }
    // Attic shuttered loft opening
    for (let y = 19; y <= 24; y++) {
      for (let x = 33; x <= 39; x++) {
        const rim = (x === 33 || x === 39 || y === 19 || y === 24);
        setPx(x, y, rim ? 5 : lit3 ? 9 : 7);
      }
    }

    // Ground floor green front door + large canal house parlor pane + white stoop
    for (let y = 51; y <= 59; y++) {
      for (let x = 25; x <= 31; x++) {
        setPx(x, y, (x === 25 || x === 31 || y === 51) ? 5 : x < 28 ? 14 : 13);
      }
    }
    setPx(30, 55, 10);
    for (let y = 51; y <= 57; y++) {
      for (let x = 35; x <= 48; x++) {
        const sash = (x === 35 || x === 48 || y === 51 || y === 57 || x === 41);
        setPx(x, y, sash ? 5 : lit3 ? 10 : 8);
      }
    }
    for (let x = 19; x <= 57; x++) {
      setPx(x, 60, 6);
      setPx(x, 59, x < 45 ? 5 : 6);
    }

    flush();
    return canvas;
  };
})();
return dutch_canal_house_16bit;
},
function(){
const glamping_geodesic_dome_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 22, 34],      // 1: dark outline
    [186, 198, 218],   // 2: dome white shade
    [226, 234, 246],   // 3: dome white mid
    [248, 250, 255],   // 4: dome bright frame
    [255, 255, 255],   // 5: frame specular edge
    [122, 138, 162],   // 6: triangle strut line
    [98, 62, 36],      // 7: wood deck deep
    [148, 98, 56],     // 8: wood deck mid
    [194, 138, 82],    // 9: wood deck bright
    [46, 36, 52],      // 10: cozy interior dark
    [244, 164, 58],    // 11: warm dome glow mid
    [255, 228, 124],   // 12: warm fairy bulb bright
    [255, 250, 204],   // 13: peak lamp highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const k = steps ? i / steps : 0;
      setPx(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) > 0;
    grid.fill(0);

    // Wide wooden glamping deck platform base
    for (let y = 47; y <= 57; y++) {
      const pad = y > 53 ? 1 : 0;
      for (let x = 10 + pad; x <= 64 - pad; x++) {
        let c = y === 47 ? 9 : y > 53 ? 7 : 8;
        if (y === 48 && x % 5 === 0) c = 7;
        if (y === 52) c = 7;
        setPx(x, y, c);
      }
    }
    // Short front entry step
    for (let x = 31; x <= 43; x++) {
      setPx(x, 56, 9);
      setPx(x, 57, 7);
    }

    // Smooth white geodesic hemisphere dome shell
    const cx = 37, cy = 48, rx = 22.5, ry = 24.5;
    for (let y = 22; y <= 47; y++) {
      for (let x = 14; x <= 60; x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d > 1.0) continue;
        // Large clear triangular panoramic front opening showing cozy warm glow inside
        const inGlass = (y > 28 && y < 47 && Math.abs(x - cx) < (y - 25) * 0.65 && Math.hypot((x - cx) / 15.5, (y - 47) / 18) < 1.0);
        if (inGlass) {
          const dCenter = Math.hypot(x - cx, y - 38);
          let c = dCenter < (pulse ? 5.2 : 4.2) ? 13 : dCenter < 9.5 ? 12 : dCenter < 13.5 ? 11 : 10;
          setPx(x, y, c);
        } else {
          let c = 3;
          if (y < 30 && x < 42) c = 5;
          else if (x < 30) c = 4;
          else if (x > 46 || y > 44) c = 2;
          setPx(x, y, c);
        }
      }
    }

    // Crisp geodesic triangle strut mesh lines across dome exterior + clear glass
    const nodes = [
      [37, 24], [25, 31], [49, 31], [18, 40], [37, 36], [56, 40],
      [15, 47], [28, 47], [46, 47], [59, 47],
    ];
    const edges = [
      [0,1],[0,2],[0,4],[1,2],[1,3],[1,4],[2,4],[2,5],
      [3,6],[3,7],[1,7],[4,7],[4,8],[2,8],[5,8],[5,9],[3,4],[4,5],
    ];
    for (const [a, b] of edges) {
      line(nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1], 6);
    }
    // Warm hanging string bulb lights shimmering inside glass dome
    const bulbs = [[32, 35], [37, 32], [42, 35], [34, 41], [40, 41]];
    for (let i = 0; i < bulbs.length; i++) {
      const [bx, by] = bulbs[i];
      const bright = Math.sin(ph * 2 + i * 1.1) > -0.1;
      setPx(bx, by, bright ? 13 : 12);
    }

    // Warm deck lantern sitting on front-right deck corner
    for (let y = 44; y <= 49; y++) {
      for (let x = 55; x <= 58; x++) {
        setPx(x, y, (y === 44 || y === 49) ? 7 : pulse ? 13 : 12);
      }
    }
    if (pulse) {
      setPx(54, 46, 11);
      setPx(59, 46, 11);
    }

    // Cute tiny deck potted plant on front-left corner
    setPx(17, 46, 7); setPx(18, 46, 7);
    setPx(17, 45, 9); setPx(18, 45, 9);
    setPx(17, 44, 6);

    flush();
    return canvas;
  };
})();
return glamping_geodesic_dome_16bit;
},
function(){
const mountain_refuge_hut_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 22, 30],      // 1: dark outline
    [98, 96, 94],      // 2: stone base deep
    [138, 136, 130],   // 3: stone base mid
    [176, 174, 166],   // 4: stone highlight
    [122, 74, 42],     // 5: cabin wood deep
    [170, 110, 62],    // 6: cabin wood mid
    [212, 152, 92],    // 7: cabin wood bright
    [136, 26, 30],     // 8: red tin roof deep
    [206, 48, 44],     // 9: red tin roof vivid
    [244, 102, 82],    // 10: red tin highlight
    [26, 62, 118],     // 11: solar panel deep blue
    [52, 114, 186],    // 12: solar panel bright
    [255, 166, 48],    // 13: warm orange lamp glow
    [255, 232, 138],   // 14: lamp bright center
    [224, 230, 240],   // 15: wind vane metal
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = Math.sin(ph * 2) > -0.1;
    grid.fill(0);

    // Spinning wind vane / anemometer mast on upper roof edge
    for (let y = 14; y <= 24; y++) setPx(44, y, 15);
    const arm = Math.cos(ph * 3) * 4.6;
    const cupX1 = Math.round(44 + arm);
    const cupX2 = Math.round(44 - arm);
    const lo = Math.min(cupX1, cupX2), hi = Math.max(cupX1, cupX2);
    for (let x = lo; x <= hi; x++) setPx(x, 15, 15);
    setPx(cupX1, 14, 15);
    setPx(cupX1, 15, 10);
    setPx(cupX2, 14, 15);
    setPx(cupX2, 15, 2);

    // Stacked stone foundation masonry base
    for (let y = 49; y <= 58; y++) {
      for (let x = 14; x <= 57; x++) {
        let c = 3;
        if (y === 49) c = 4;
        else if (y > 56 || ((x + (y >> 1) * 3) % 6 === 0) || y % 3 === 0) c = 2;
        setPx(x, y, c);
      }
    }

    // Timber alpine hut cabin body rising under shed roof
    for (let y = 24; y <= 49; y++) {
      const topY = 23 + (56 - 16 > 0 ? Math.max(0, (56 - 16)) * 0 : 0);
      for (let x = 16; x <= 52; x++) {
        const slopeY = 30 - ((x - 16) / 36) * 9;
        if (y < slopeY) continue;
        let c = x < 24 ? 7 : x > 48 ? 5 : 6;
        if (y % 4 === 0) c = 5;
        if (x === 16 || x === 52) c = 5;
        setPx(x, y, c);
      }
    }

    // Bright red corrugated metal mono-pitch (shed) roof
    for (let x = 12; x <= 56; x++) {
      const yTop = Math.round(31 - ((x - 12) / 44) * 11);
      for (let dy = 0; dy < 5; dy++) {
        let c = dy === 0 ? 10 : dy === 4 ? 8 : 9;
        if (x % 3 === 0 && dy > 0 && dy < 4) c = 8;
        setPx(x, yTop + dy, c);
      }
    }

    // Sturdy mountain refuge door + cozy small round orange lit porthole
    for (let y = 37; y <= 49; y++) {
      for (let x = 22; x <= 30; x++) {
        setPx(x, y, (x === 22 || x === 30 || y === 37) ? 5 : x < 26 ? 7 : 6);
      }
    }
    setPx(28, 44, 14);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.3 && d > 3.1) setPx(41 + dx, 37 + dy, 15);
        else if (d <= 3.1) setPx(41 + dx, 37 + dy, (glow && d < 1.9) ? 14 : 13);
      }
    }

    // External tilted blue solar panel mounted beside hut
    for (let y = 44; y <= 57; y++) {
      setPx(59, y, 15);
      setPx(60, y, 2);
    }
    for (let s = 0; s <= 7; s++) {
      for (let r = 0; r <= 4; r++) {
        const px = 54 + s;
        const py = 41 + r + Math.floor(s * 0.4);
        const gridLine = (s === 0 || s === 7 || r === 0 || r === 4 || s === 3 || r === 2);
        setPx(px, py, gridLine ? 15 : 12);
        if (!gridLine && r > 2) setPx(px, py, 11);
      }
    }

    flush();
    return canvas;
  };
})();
return mountain_refuge_hut_16bit;
},
function(){
const forest_fire_lookout_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 20, 28],      // 1: dark outline
    [82, 50, 32],      // 2: timber deep
    [130, 82, 48],     // 3: timber mid
    [176, 118, 70],    // 4: timber bright
    [54, 66, 82],      // 5: roof shingle deep
    [86, 102, 122],    // 6: roof shingle mid
    [126, 144, 166],   // 7: roof highlight
    [66, 134, 184],    // 8: glass pane deep blue
    [126, 204, 240],   // 9: glass bright cyan
    [234, 250, 255],   // 10: glass sliding sheen
    [186, 36, 38],     // 11: windsock red shade
    [244, 72, 62],     // 12: windsock vivid red
    [250, 232, 224],   // 13: windsock white stripe
    [118, 112, 108],   // 14: stone footings
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function line(x0, y0, x1, y1, thick, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const k = steps ? i / steps : 0;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      for (let d = 0; d < thick; d++) setPx(x + d, y, c);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 22 + (t / N) * 32;
    grid.fill(0);

    // Tall tapered 4-leg timber truss frame + cross X-braces
    line(27, 36, 17, 60, 2, 3);
    line(46, 36, 56, 60, 2, 2);
    line(31, 36, 25, 58, 2, 2);
    line(42, 36, 48, 58, 2, 2);
    // Horizontal cross girders
    line(24, 43, 49, 43, 1, 3);
    line(20, 51, 53, 51, 1, 3);
    // Diagonal X bracing
    line(26, 37, 48, 43, 1, 2);
    line(47, 37, 25, 43, 1, 2);
    line(24, 44, 52, 51, 1, 2);
    line(49, 44, 21, 51, 1, 2);
    line(21, 52, 55, 59, 1, 2);
    line(52, 52, 18, 59, 1, 2);
    // Small stone footing pads
    for (const fx of [17, 25, 48, 56]) {
      setPx(fx, 60, 14); setPx(fx + 1, 60, 14); setPx(fx, 61, 14); setPx(fx + 1, 61, 14);
    }

    // Wraparound wooden catwalk balcony deck & railings
    for (let x = 18; x <= 56; x++) {
      setPx(x, 34, 4);
      setPx(x, 35, 3);
      setPx(x, 36, 2);
    }
    for (let x = 19; x <= 55; x += 6) {
      for (let y = 30; y <= 34; y++) setPx(x, y, 2);
    }
    for (let x = 19; x <= 55; x++) setPx(x, 30, 4);

    // All-around panoramic glass-walled fire lookout cab
    for (let y = 20; y <= 33; y++) {
      for (let x = 24; x <= 50; x++) {
        if (y > 28) {
          // Lower wooden wainscoting wall
          setPx(x, y, (x < 34) ? 4 : x > 45 ? 2 : 3);
        } else {
          // Panoramic glass panes with sliding diagonal specular gloss
          const framePx = (x === 24 || x === 30 || x === 37 || x === 44 || x === 50 || y === 20 || y === 28);
          if (framePx) setPx(x, y, 3);
          else {
            const diag = (x + (y - 20) * 0.8) - sheenX;
            setPx(x, y, Math.abs(diag) < 2.2 ? 10 : Math.abs(diag) < 4.5 ? 9 : 8);
          }
        }
      }
    }

    // Pyramidal hipped dark slate lookout roof
    for (let y = 13; y <= 21; y++) {
      const k = (y - 13) / 8;
      const hw = 2.0 + k * 17.5;
      for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
        const nx = (x - 37) / hw;
        setPx(x, y, nx < -0.25 ? 7 : nx > 0.35 ? 5 : 6);
      }
    }

    // Rooftop pole + flapping red-and-white striped windsock
    for (let y = 7; y <= 13; y++) setPx(37, y, 7);
    for (let i = 0; i < 11; i++) {
      const wy = 7 + Math.round(Math.sin(ph * 2 - i * 0.55) * (0.4 + i * 0.14));
      const h = i < 4 ? 2 : 1;
      for (let dy = 0; dy <= h; dy++) {
        const stripe = (i % 4 === 2);
        setPx(38 + i, wy + dy, stripe ? 13 : dy === 0 ? 12 : 11);
      }
    }

    flush();
    return canvas;
  };
})();
return forest_fire_lookout_16bit;
},
function(){
const ice_crystal_hotel_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 28, 48],      // 1: dark outline
    [42, 102, 168],    // 2: ice block deep
    [76, 158, 224],    // 3: ice block mid
    [138, 210, 248],   // 4: ice block bright
    [206, 242, 255],   // 5: frost sheen light
    [255, 255, 255],   // 6: pure crystal sparkle
    [24, 58, 126],     // 7: entrance dark blue recess
    [82, 188, 255],    // 8: pulsing aura mid cyan
    [164, 240, 255],   // 9: pulsing aura bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2);
    const glintX = 16 + (t / N) * 42;
    grid.fill(0);

    // Wide translucent packed-ice barrel-vault dome hotel
    disc(37, 51, 26, 28, (dx, dy, d) => {
      if (dy > 6) return 0;
      const row = Math.floor((dy + 28) / 5);
      const mortarY = (dy + 28) % 5 === 0;
      const mortarX = (dx + row * 5 + 30) % 10 === 0;
      let c = 3;
      if (dy < -18 || dx < -10) c = 4;
      if (dy < -21 && dx < 4) c = 5;
      if (dx > 12 || d > 0.9) c = 2;
      if (mortarY || mortarX) c = 2;
      if (Math.abs((dx + 37) - glintX) < 3.2 && dy < -4 && !mortarY) c = 6;
      return c;
    });

    // Snow floor cushion base edge
    for (let y = 54; y <= 59; y++) {
      for (let x = 11; x <= 63; x++) {
        setPx(x, y, y === 54 ? 6 : y > 57 ? 2 : 5);
      }
    }

    // Projecting arched ice tunnel entrance portal
    disc(37, 53, 12, 13, (dx, dy, d) => {
      if (dy > 4) return 0;
      if (d > 0.72) return dx < 0 ? 5 : 3;
      // Glowing pulsing pale-blue hotel lobby depth inside arch
      if (d < 0.36) return pulse > 0.2 ? 6 : 9;
      if (d < 0.56) return pulse > -0.2 ? 9 : 8;
      return 7;
    });
    // Crisp glowing inner floor reflection path spilling out
    for (let y = 54; y <= 58; y++) {
      const hw = 4 + (y - 54) * 1.1;
      for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
        setPx(x, y, pulse > 0.2 && Math.abs(x - 37) < 3 ? 6 : 9);
      }
    }

    // Decorative ice crystal fin crest atop main dome
    setPx(37, 20, 6);
    setPx(36, 21, 5); setPx(37, 21, 6); setPx(38, 21, 4);
    setPx(35, 22, 5); setPx(36, 22, 4); setPx(37, 22, 5); setPx(38, 22, 3); setPx(39, 22, 3);

    // Twinkling crystal star sparkle on upper ice dome wall
    if (pulse > 0.25) {
      setPx(24, 34, 6);
      setPx(23, 34, 5); setPx(25, 34, 5);
      setPx(24, 33, 5); setPx(24, 35, 5);
    }

    flush();
    return canvas;
  };
})();
return ice_crystal_hotel_16bit;
},
function(){
const desert_caravanserai_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 24],      // 1: dark outline
    [126, 88, 56],     // 2: adobe wall deep
    [176, 130, 84],    // 3: adobe wall mid
    [216, 174, 118],   // 4: adobe sunlit bright
    [244, 212, 158],   // 5: parapet crest
    [32, 24, 30],      // 6: arch gate dark recess
    [26, 94, 178],     // 7: blue banner flag deep
    [66, 154, 232],    // 8: blue banner flag bright
    [234, 88, 36],     // 9: torch flame deep orange
    [255, 198, 62],    // 10: torch flame bright
    [255, 248, 178],   // 11: torch flame tip
    [92, 58, 36],      // 12: wooden gate lintel / pole
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function tower(cx, topY, botY, hw) {
    for (let y = topY; y <= botY; y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        let c = nx < -0.25 ? 4 : nx > 0.35 ? 2 : 3;
        if (y === topY) c = 5;
        if (y === topY + 3) c = 2;
        if (y === botY) c = 2;
        setPx(x, y, c);
      }
    }
    // Rounded merlon battlements across tower top
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x += 2) {
      setPx(x, topY - 1, 5);
      setPx(x, topY - 2, 4);
    }
    // Tiny dark arrow slit
    setPx(cx, topY + 9, 6);
    setPx(cx, topY + 10, 6);
    setPx(cx, topY + 11, 6);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const fl = Math.sin(ph * 3) > 0;
    grid.fill(0);

    // Rear pair of corner watchtowers peeking above fortress wall
    tower(23, 24, 38, 3.8);
    tower(51, 24, 38, 3.8);

    // Thick adobe Silk-Road fortress curtain walls + roof terrace
    for (let y = 34; y <= 58; y++) {
      for (let x = 17; x <= 57; x++) {
        let c = y === 34 ? 5 : y > 55 ? 2 : 3;
        if (x < 24 && y > 35) c = 4;
        if (y === 37) c = 2;
        setPx(x, y, c);
      }
    }
    // Front battlements along wall parapet
    for (let x = 22; x <= 52; x += 4) {
      setPx(x, 32, 5); setPx(x + 1, 32, 5);
      setPx(x, 33, 4); setPx(x + 1, 33, 3);
    }

    // Front pair of larger round corner watchtowers
    tower(16, 29, 59, 4.8);
    tower(58, 29, 59, 4.8);

    // Grand recessed Silk-Road archway entrance portal
    for (let y = 41; y <= 58; y++) {
      for (let x = 29; x <= 45; x++) {
        if (y < 47 && Math.hypot((x - 37) / 8.0, (y - 47) / 6.0) > 1.0) continue;
        setPx(x, y, 6);
      }
    }
    // Raised sandy arch collar frame around gate
    for (let a = 0; a <= 18; a++) {
      const ang = Math.PI + (a / 18) * Math.PI;
      setPx(37 + Math.cos(ang) * 8.8, 47 + Math.sin(ang) * 6.8, 5);
    }

    // Pair of flickering wall torches flanking main fortress gate
    for (const tx of [25, 49]) {
      setPx(tx, 49, 12);
      setPx(tx, 48, 12);
      setPx(tx, 47, 12);
      setPx(tx, 46, 9);
      setPx(tx - 1, 45, 9);
      setPx(tx, 45, 10);
      setPx(tx + 1, 45, 9);
      setPx(tx + (fl ? 0 : 1), 44, fl ? 11 : 10);
      setPx(tx, 43, fl ? 10 : 9);
    }

    // Rooftop wooden flagpole + waving bright blue pennant flag
    for (let y = 13; y <= 34; y++) setPx(37, y, 12);
    for (let i = 0; i < 12; i++) {
      const wy = 14 + Math.round(Math.sin(ph * 2 - i * 0.52) * (0.4 + i * 0.14));
      const h = i < 7 ? 4 : 3 - Math.floor((i - 7) * 0.5);
      for (let dy = 0; dy < h; dy++) {
        setPx(38 + i, wy + dy, dy === 0 ? 8 : 7);
      }
    }

    // Solid desert stone threshold base step
    for (let x = 13; x <= 61; x++) {
      setPx(x, 59, 2);
      setPx(x, 58, x < 44 ? 4 : 2);
    }

    flush();
    return canvas;
  };
})();
return desert_caravanserai_16bit;
}
]);
