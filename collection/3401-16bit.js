window.pixelBatch("3401-16bit",[
function(){
const lunar_lander_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 38],      // 1: dark plum-navy outline
    [138, 86, 18],     // 2: gold foil deep
    [198, 134, 24],    // 3: gold foil mid
    [244, 194, 52],    // 4: gold foil bright
    [255, 238, 148],   // 5: gold specular glint
    [102, 112, 134],   // 6: slate metal deep
    [154, 166, 188],   // 7: slate metal mid
    [206, 216, 234],   // 8: slate metal bright
    [198, 210, 226],   // 9: white cabin shade
    [234, 240, 248],   // 10: white cabin mid
    [255, 255, 255],   // 11: pure white highlight
    [34, 56, 86],      // 12: dark viewport / thruster interior
    [76, 168, 242],    // 13: pale blue flame outer
    [154, 226, 255],   // 14: pale blue flame mid
    [236, 252, 255],   // 15: flame white-cyan core
    [214, 72, 62],     // 16: red accent stripe / hatch seal
    [48, 38, 56],      // 17: dark strut shadow
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(withOutline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) {
          main[i] = part[i];
        } else if (withOutline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) {
          main[i] = 1;
        }
      }
    }
    part.fill(0);
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / steps);
      const y = Math.round(y0 + (y1 - y0) * k / steps);
      if (w <= 1) pset(x, y, c);
      else {
        for (let dy = 0; dy < w; dy++) {
          for (let dx = 0; dx < w; dx++) pset(x + dx, y + dy, c);
        }
      }
    }
  }

  function drawFootpad(cx, cy) {
    for (let dx = -4; dx <= 4; dx++) {
      const c = dx < -1 ? 8 : dx > 2 ? 6 : 7;
      pset(cx + dx, cy, c);
      if (Math.abs(dx) <= 3) pset(cx + dx, cy + 1, dx < 0 ? 7 : 6);
    }
    pset(cx, cy - 1, 8);
  }

  function drawLeg(ax, ay, bx, by, fx, fy, bright) {
    const cMain = bright ? 8 : 7;
    const cShade = bright ? 7 : 6;
    // Upper and lower A-frame struts
    line(ax, ay, fx, fy - 1, cShade, 2);
    line(ax, ay, fx, fy - 1, cMain, 1);
    line(bx, by, fx + (fx < 37 ? 4 : -4), fy - 5, 17, 1);
    line(bx, by, Math.round((ax + fx) / 2), Math.round((ay + fy) / 2), cMain, 1);
    drawFootpad(fx, fy);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 1.35);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const oy = bob;

    main.fill(0);
    part.fill(0);

    // Exhaust plume (drawn without black outline so it glows softly)
    const flameLen = 6 + Math.round(pulse * 5);
    const flameW = 4 + Math.round(pulse * 1.5);
    for (let j = 0; j < flameLen; j++) {
      const y = 51 + oy + j;
      const frac = j / Math.max(1, flameLen - 1);
      const hw = Math.max(0, Math.round(flameW * (1 - frac * 0.85)));
      const wobble = Math.round(Math.sin(phase * 3 + j * 0.8) * (frac * 0.9));
      for (let dx = -hw; dx <= hw; dx++) {
        const ad = Math.abs(dx);
        // Dither outer tip pixels for soft pixel fade
        if (frac > 0.72 && ((dx + j + t) & 1)) continue;
        let c = 13;
        if (frac < 0.35 && ad <= Math.max(0, hw - 2)) c = 15;
        else if (ad <= Math.max(0, hw - 1) && frac < 0.75) c = 14;
        gset(37 + dx + wobble, y, c);
      }
    }

    // Back center struts (subtle depth)
    part.fill(0);
    line(28, 41 + oy, 23, 52 + oy, 6, 2);
    line(46, 41 + oy, 51, 52 + oy, 6, 2);
    drawFootpad(23, 53 + oy);
    drawFootpad(51, 53 + oy);
    commit(true);

    // Bottom thruster bell nozzle
    for (let j = 0; j < 7; j++) {
      const y = 44 + oy + j;
      const hw = 3 + Math.floor(j * 0.65);
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < -1 ? 8 : dx > hw - 2 ? 12 : 6;
        if (j === 6) c = Math.abs(dx) < hw - 1 ? 12 : 6;
        if (j === 5 && dx === 0) c = 14;
        pset(37 + dx, y, c);
      }
    }
    commit(true);

    // Side landing legs (front pair, wide bold silhouette)
    drawLeg(24, 34 + oy, 26, 42 + oy, 11, 56 + oy, true);
    drawLeg(50, 34 + oy, 48, 42 + oy, 63, 56 + oy, false);
    // Small front-right and front-left knee gold joints
    commit(true);

    // Gold octagonal descent stage body (3 beveled faces for crisp 16bit depth)
    for (let y = 30; y <= 44; y++) {
      const sy = y + oy;
      const taper = y === 30 ? 2 : y === 44 ? 2 : y === 31 || y === 43 ? 1 : 0;
      const xL = 22 + taper, xR = 52 - taper;
      for (let x = xL; x <= xR; x++) {
        const leftFace = x < 31;
        const rightFace = x > 43;
        let c = 3;
        if (y <= 32) c = leftFace ? 5 : rightFace ? 3 : 4;
        else if (y >= 42) c = 2;
        else if (leftFace) c = ((x + y) % 5 === 0) ? 5 : 4;
        else if (rightFace) c = ((x * 3 + y) % 5 === 0) ? 3 : 2;
        else c = ((x + y * 2) % 6 === 0) ? 4 : ((x + y) % 7 === 0) ? 2 : 3;

        // Crinkled foil horizontal band seam
        if (y === 37) c = leftFace ? 3 : 2;
        // Side black equipment vents / ladder edge
        if (x === 31 || x === 43) c = 1;
        if (y >= 33 && y <= 41 && x >= 34 && x <= 40) {
          if (x === 34 || x === 40 || y === 33 || y === 41) c = 1;
          else if (y === 35 || y === 39) c = 16;
          else c = ((x + y) & 1) ? 4 : 3;
        }
        pset(x, sy, c);
      }
    }
    // Small white deck platform lip on top of gold stage
    for (let x = 23; x <= 51; x++) {
      pset(x, 29 + oy, x < 34 ? 11 : x > 44 ? 7 : 9);
    }
    // Side leg mounting brackets
    pset(21, 35 + oy, 8); pset(21, 36 + oy, 7);
    pset(53, 35 + oy, 6); pset(53, 36 + oy, 6);
    // Tiny front ladder on left side of front face
    for (let y = 32; y <= 43; y += 2) {
      pset(32, y + oy, 8);
      pset(33, y + oy, 8);
    }
    commit(true);

    // Small RCS thruster pods left & right of cabin
    for (const sx of [20, 50]) {
      for (let dy = 0; dy < 4; dy++) {
        for (let dx = 0; dx < 4; dx++) {
          pset(sx + dx, 20 + oy + dy, dx === 0 && dy === 0 ? 8 : dx === 3 ? 6 : 7);
        }
      }
      pset(sx + (sx < 30 ? 0 : 3), 23 + oy, 12);
    }
    commit(true);

    // White spherical ascent cabin on top
    const cx = 37, cy = 21 + oy;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / 11.4, dy / 8.8);
        if (d > 1.0) continue;
        let c = 10;
        if (dy < -4 && dx < 3) c = 11;
        else if (d > 0.78 && (dy > 2 || dx > 4)) c = 7;
        else if (dy > 4 || dx > 6) c = 9;
        // Panel seam curves
        if (Math.abs(dx) === 6 && dy > -6 && dy < 7) c = 9;
        if (dy === 2 && Math.abs(dx) < 11) c = 9;
        pset(cx + dx, cy + dy, c);
      }
    }
    // Red collar band at cabin base
    for (let dx = -9; dx <= 9; dx++) {
      pset(cx + dx, 28 + oy, Math.abs(dx) > 6 ? 1 : 16);
    }
    // Triangular dark viewport windows + cyan glint
    for (let dy = -3; dy <= 1; dy++) {
      const span = 1 + (dy + 3) * 0.6;
      for (let dx = 0; dx <= span; dx++) {
        pset(cx - 4 - dx, cy + dy, dx === 1 && dy === -2 ? 14 : 12);
        pset(cx + 4 + dx, cy + dy, dx === 1 && dy === -2 ? 14 : 12);
      }
    }
    // Central oval docking hatch
    for (let dy = 2; dy <= 6; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && (dy === 2 || dy === 6)) continue;
        pset(cx + dx, cy + dy, dy === 2 || dx === -2 ? 7 : dy === 6 || dx === 2 ? 6 : 12);
      }
    }
    commit(true);

    // Top comms dish & blinking beacon mast
    line(37, 12 + oy, 37, 8 + oy, 7, 1);
    const beaconOn = (t % 12) < 6;
    pset(37, 7 + oy, beaconOn ? 15 : 16);
    if (beaconOn) {
      gset(36, 7 + oy, 14);
      gset(38, 7 + oy, 14);
    }
    // Small parabolic antenna left
    line(30, 14 + oy, 26, 10 + oy, 7, 1);
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx + dy) <= 1) pset(25 + dx, 9 + oy + dy, dx < 0 ? 11 : 8);
      }
    }
    // Thin right whip antenna
    line(44, 14 + oy, 48, 8 + oy, 8, 1);
    commit(true);

    // Copy main to ImageData
    out.set(main);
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
    return canvas;
  };
})();
return lunar_lander_16bit;
},
function(){
const orbital_shuttle_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 42],      // 1: dark outline
    [24, 46, 88],      // 2: navy deep
    [42, 78, 138],     // 3: navy mid
    [76, 122, 186],    // 4: navy highlight
    [164, 178, 202],   // 5: white hull shadow
    [214, 224, 238],   // 6: white hull mid
    [244, 248, 255],   // 7: white hull bright
    [255, 255, 255],   // 8: pure white specular
    [32, 38, 56],      // 9: heat shield / canopy dark
    [68, 86, 118],     // 10: hatch seam / nozzle steel
    [118, 136, 164],   // 11: metallic rim
    [24, 152, 224],    // 12: cyan thruster outer
    [98, 222, 255],    // 13: cyan thruster bright
    [228, 252, 255],   // 14: cyan white core
    [255, 198, 68],    // 15: amber nav lamp
    [242, 82, 82],     // 16: red wingtip lamp
    [98, 252, 172],    // 17: green cargo bay lamp
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 1.15);
    const oy = bob;

    main.fill(0);
    part.fill(0);

    // Upper cyan thruster plumes (flickering)
    const fLen1 = 7 + ((t % 4) < 2 ? 3 : 0) + (t % 2);
    const fLen2 = 6 + (((t + 2) % 4) < 2 ? 3 : 0);
    for (const [ny, fl] of [[34 + oy, fLen1], [41 + oy, fLen2]]) {
      for (let j = 0; j < fl; j++) {
        const x = 17 - j;
        const frac = j / fl;
        const hw = frac < 0.35 ? 2 : frac < 0.72 ? 1 : 0;
        for (let dy = -hw; dy <= hw; dy++) {
          if (frac > 0.7 && ((j + dy + t) & 1)) continue;
          const c = frac < 0.3 && Math.abs(dy) <= 1 ? 14 : frac < 0.65 ? 13 : 12;
          gset(x, ny + dy, c);
        }
      }
    }

    // Far swept wing tip peeking above hull
    for (let x = 22; x <= 44; x++) {
      const top = 28 + Math.round((x - 22) * 0.14);
      for (let y = top; y <= 33; y++) {
        pset(x, y + oy, y === top ? 4 : x < 28 ? 2 : 3);
      }
    }
    commit(true);

    // Tall navy vertical tail stabilizer fin
    for (let y = 16; y <= 33; y++) {
      const k = (y - 16) / 17;
      const xL = Math.round(16 + (1 - k) * 5);
      const xR = Math.round(28 - (1 - k) * 1);
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (x <= xL + 2) c = 4;
        else if (x >= xR - 2) c = 2;
        if (y === 21 || y === 22) c = 7; // crisp white fin stripe
        if (x === xR - 3 && y > 22) c = 2;
        pset(x, y + oy, c);
      }
    }
    // Tail fin tip beacon
    pset(21, 16 + oy, (t % 12 < 6) ? 16 : 2);
    commit(true);

    // Rear dual circular thruster nozzles
    for (const ny of [34 + oy, 41 + oy]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 0; dx++) {
          const c = dx === -3 ? 13 : dy < 0 ? 11 : dy === 2 ? 9 : 10;
          pset(20 + dx, ny + dy, c);
        }
      }
    }
    commit(true);

    // Main right-facing streamlined white & navy fuselage
    for (let x = 19; x <= 64; x++) {
      let yTop, yBot;
      if (x <= 46) {
        yTop = 29;
        yBot = 45;
      } else {
        const u = (x - 46) / 18;
        yTop = Math.round(29 + Math.pow(u, 1.55) * 10);
        yBot = Math.round(45 - Math.pow(u, 2.2) * 3);
      }
      if (x < 23) yTop += 22 - x;
      for (let y = yTop; y <= yBot; y++) {
        let c = 6;
        if (y <= yTop + 2) c = 8;
        else if (y <= yTop + 4) c = 7;
        else if (y >= yBot - 2) c = 9; // dark navy-slate thermal belly
        else if (y === yBot - 3) c = 2; // navy chine line
        else if (y === yBot - 4) c = 3; // mid navy flank band
        else if (y >= yBot - 6) c = 5;

        // Nose cone dark thermal cap
        if (x >= 60 && y >= yTop + 1) c = y < yTop + 3 ? 10 : 9;
        // Subtle hull panel seams
        if ((x === 28 || x === 45) && y > yTop + 1 && y < yBot - 2) c = 5;
        pset(x, y + oy, c);
      }
    }

    // Dorsal recessed cargo bay hatch (top spine)
    for (let x = 27; x <= 44; x++) {
      for (let y = 29; y <= 33; y++) {
        if (x === 27 || x === 44 || y === 33) pset(x, y + oy, 10);
        else if (x === 35 || x === 36) pset(x, y + oy, 1);
        else pset(x, y + oy, y === 30 ? 8 : 11);
      }
    }
    // Cargo bay hatch latch indicator
    pset(31, 31 + oy, (t % 16 < 8) ? 17 : 10);
    pset(40, 31 + oy, (t % 16 >= 8) ? 17 : 10);

    // Sleek dark cockpit windshield wrapping right nose
    for (let x = 47; x <= 57; x++) {
      const yT = 30 + Math.floor((x - 47) * 0.48);
      const yB = 36;
      for (let y = yT; y <= yB; y++) {
        if (x === 57 && y === yT) continue;
        let c = 9;
        if (y === yT + 1 && x >= 49 && x <= 53) c = 13; // cyan glass reflection
        else if (y === yT + 2 && x === 50) c = 8;
        else if (x === 51) c = 2; // pane mullion
        pset(x, y + oy, c);
      }
    }

    // Sequential side navigation lights running left to right
    const seq = Math.floor(t / 4) % 4;
    const lampXs = [26, 33, 40, 47];
    lampXs.forEach((lx, idx) => {
      const on = idx === seq || idx === ((seq + 3) % 4);
      pset(lx, 38 + oy, on ? (idx === 3 ? 13 : 15) : 10);
      if (idx === seq) pset(lx + 1, 38 + oy, idx === 3 ? 14 : 15);
    });
    commit(true);

    // Near short swept delta wing angled downward (3/4 oblique)
    for (let y = 41; y <= 52; y++) {
      const k = (y - 41) / 11;
      const xL = Math.round(20 + k * 2);
      const xR = Math.round(48 - k * 14);
      for (let x = xL; x <= xR; x++) {
        let c = 6;
        if (y <= 43) c = 7;
        else if (y >= 50) c = 2;
        else if (x >= xR - 4) c = 3; // dark navy leading edge
        else if (x >= xR - 6) c = 4;
        else if (x <= xL + 3) c = 5;
        if (y === 47 && x > xL + 4 && x < xR - 5) c = 3;
        pset(x, y + oy, c);
      }
    }
    // Wingtip glowing marker
    pset(32, 51 + oy, (t % 12 < 6) ? 13 : 3);
    commit(true);

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orbital_shuttle_16bit;
},
function(){
const asteroid_miner_ship_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 34],      // 1: dark outline
    [138, 86, 12],     // 2: industrial yellow deep
    [206, 146, 22],    // 3: industrial yellow mid
    [248, 202, 48],    // 4: industrial yellow bright
    [255, 240, 142],   // 5: yellow highlight
    [68, 74, 88],      // 6: heavy gray deep
    [114, 124, 142],   // 7: heavy gray mid
    [168, 178, 198],   // 8: silver-gray bright
    [224, 232, 244],   // 9: drill white-silver shine
    [28, 36, 48],      // 10: hazard black / recess
    [244, 128, 32],    // 11: amber work light mid
    [255, 224, 108],   // 12: amber work light bright
    [52, 168, 238],    // 13: blue cockpit glass / thruster
    [146, 228, 255],   // 14: cyan glint / thruster core
    [232, 250, 255],   // 15: bright spark / core
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function line(x0, y0, x1, y1, c, w = 2) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / steps);
      const y = Math.round(y0 + (y1 - y0) * k / steps);
      for (let dy = 0; dy < w; dy++) {
        for (let dx = 0; dx < w; dx++) pset(x + dx, y + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 1.3);
    const oy = bob;
    const armShift = Math.round(Math.sin(phase * 2) * 1.1);

    main.fill(0);
    part.fill(0);

    // Rear thruster glow (left side)
    const fLen = 5 + ((t % 4) < 2 ? 2 : 0);
    for (let j = 0; j < fLen; j++) {
      const x = 12 - j;
      const hw = j < 2 ? 2 : j < 4 ? 1 : 0;
      for (let dy = -hw; dy <= hw; dy++) {
        if (j >= fLen - 2 && ((j + dy + t) & 1)) continue;
        gset(x, 36 + oy + dy, j < 2 ? 15 : j < 4 ? 14 : 13);
      }
    }

    // Far work arm (upper)
    line(36, 28 + oy, 46, 19 + oy + armShift, 6, 3);
    line(36, 28 + oy, 46, 19 + oy + armShift, 8, 1);
    line(46, 19 + oy + armShift, 56, 22 + oy + armShift, 7, 3);
    // Upper claw
    pset(57, 20 + oy + armShift, 8); pset(58, 21 + oy + armShift, 8);
    pset(59, 21 + oy + armShift, 9);
    pset(57, 24 + oy + armShift, 6); pset(58, 24 + oy + armShift, 7);
    commit(true);

    // Rear engine blocks (left)
    for (let y = 29; y <= 43; y++) {
      for (let x = 13; x <= 20; x++) {
        let c = 7;
        if (x <= 15) c = y < 35 ? 8 : 6;
        else if (y < 32) c = 8;
        else if (y > 40) c = 6;
        if (y === 35 || y === 36) c = 10;
        pset(x, y + oy, c);
      }
    }
    commit(true);

    // Spinning silver conical drill nose (right side)
    const spin = t % 6;
    for (let x = 47; x <= 64; x++) {
      const frac = (x - 47) / 17;
      const hw = Math.max(0, Math.round(7.5 * (1 - frac)));
      for (let dy = -hw; dy <= hw; dy++) {
        const stripe = ((x + dy * 1.15 - spin * 1.0) % 5 + 5) % 5;
        let c = stripe < 1.2 ? 6 : stripe < 2.6 ? 7 : stripe < 4.1 ? 8 : 9;
        if (dy > hw - 2 && c > 6) c--;
        if (dy < -hw + 2 && x < 60 && c < 9) c++;
        pset(x, 36 + oy + dy, c);
      }
    }
    // Drill collar ring
    for (let y = 28; y <= 44; y++) {
      pset(46, y + oy, y < 33 ? 9 : y > 40 ? 6 : 7);
      pset(47, y + oy, y < 33 ? 8 : y > 40 ? 10 : 6);
    }
    // Crisp spark glint off spinning drill tip
    if (t % 6 === 0 || t % 6 === 3) {
      gset(65, 34 + oy, 15);
      gset(64, 33 + oy, 12);
    }
    commit(true);

    // Main boxy yellow & gray mining hull
    for (let y = 25; y <= 45; y++) {
      const xL = y < 28 || y > 42 ? 20 : 18;
      const xR = y < 28 || y > 42 ? 44 : 46;
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y <= 27) c = x < 34 ? 5 : 4;
        else if (y <= 30) c = 4;
        else if (y >= 41) c = 2;
        else if (x >= 33) c = y < 35 ? 4 : 3;

        // Rear ore cargo bay gray side plate
        if (x >= 20 && x <= 32 && y >= 29 && y <= 41) {
          c = y < 33 ? 8 : y > 38 ? 6 : 7;
          if (x === 20 || x === 32 || y === 29 || y === 41) c = 1;
          if (y === 35) c = 6;
        }
        // Hazard black-yellow diagonal stripe band along lower skirt
        if (y >= 40 && y <= 42 && x >= 33 && x <= 44) {
          c = (((x + y) >> 1) & 1) ? 4 : 10;
        }
        // Heavy corner bolts
        if ((x === 34 || x === 43) && (y === 30 || y === 38)) c = 6;
        pset(x, y + oy, c);
      }
    }
    // Armored cockpit viewport (upper right hull)
    for (let y = 29; y <= 34; y++) {
      for (let x = 35; x <= 43; x++) {
        if (x === 43 && y === 29) continue;
        let c = 13;
        if (y === 30 && x <= 39) c = 14;
        if (x === 36 && y === 30) c = 15;
        if (y >= 33 || x === 43) c = 10;
        pset(x, y + oy, c);
      }
    }
    // Top roof work beacon lamp
    const lightOn = (t % 8) < 4;
    for (let x = 28; x <= 33; x++) pset(x, 24 + oy, 7);
    pset(30, 22 + oy, lightOn ? 12 : 11);
    pset(31, 22 + oy, lightOn ? 15 : 11);
    pset(30, 23 + oy, lightOn ? 11 : 2);
    pset(31, 23 + oy, lightOn ? 12 : 2);
    if (lightOn) {
      gset(28, 21 + oy, 12);
      gset(33, 21 + oy, 12);
    }
    // Front lower headlight
    pset(45, 37 + oy, lightOn ? 15 : 12);
    pset(45, 38 + oy, lightOn ? 12 : 11);
    commit(true);

    // Near articulated work arm (lower foreground)
    line(34, 42 + oy, 44, 52 + oy - armShift, 6, 3);
    line(34, 42 + oy, 44, 52 + oy - armShift, 4, 2);
    line(44, 52 + oy - armShift, 56, 49 + oy - armShift, 7, 3);
    line(44, 52 + oy - armShift, 56, 49 + oy - armShift, 5, 1);
    // Joint cap
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) pset(44 + dx, 52 + oy - armShift + dy, dx < 0 ? 8 : 6);
    }
    // Lower pincer claw
    pset(57, 47 + oy - armShift, 8); pset(58, 47 + oy - armShift, 9);
    pset(59, 48 + oy - armShift, 8);
    pset(57, 51 + oy - armShift, 6); pset(58, 51 + oy - armShift, 7);
    pset(59, 50 + oy - armShift, 7);
    commit(true);

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return asteroid_miner_ship_16bit;
},
function(){
const solar_sail_craft_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 42],      // 1: dark outline
    [138, 86, 16],     // 2: gold foil deep
    [194, 134, 24],    // 3: gold foil shadow-mid
    [238, 184, 48],    // 4: gold foil bright
    [255, 228, 108],   // 5: gold ripple bright
    [255, 250, 206],   // 6: gold specular wave peak
    [82, 92, 114],     // 7: silver boom deep
    [138, 152, 178],   // 8: silver core mid
    [198, 210, 232],   // 9: silver core bright
    [244, 248, 255],   // 10: pure silver glint
    [42, 148, 226],    // 11: cyan probe eye / sensor
    [146, 228, 255],   // 12: bright cyan glint
    [168, 106, 22],    // 13: spar rib accent
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / steps);
      const y = Math.round(y0 + (y1 - y0) * k / steps);
      for (let dy = 0; dy < w; dy++) {
        for (let dx = 0; dx < w; dx++) pset(x + dx, y + dy, c);
      }
    }
  }

  function fillTri(x0, y0, x1, y1, x2, y2, shadeFn) {
    const minX = Math.max(2, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(2, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(y0, y1, y2)));
    const denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
    if (Math.abs(denom) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / denom;
        const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / denom;
        const g = 1 - a - b;
        if (a >= -0.01 && b >= -0.01 && g >= -0.01) {
          pset(x, y, shadeFn(x, y));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const tilt = Math.sin(phase) * 0.085; // gentle rocking tilt
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const wave = (t / N) * 2.0; // diagonal light ripple passes twice smoothly

    const ox = 33, oy = 37;
    function rot(lx, ly) {
      return [
        ox + lx * cosA - ly * sinA,
        oy + lx * sinA + ly * cosA
      ];
    }

    main.fill(0);
    part.fill(0);

    // 4 corners of grand diamond solar sail (slightly foreshortened 3/4 facing right)
    const [tx, ty] = rot(-3, -27);
    const [bx, by] = rot(1, 27);
    const [lx, ly] = rot(-25, 1);
    const [rx, ry] = rot(16, -2);
    const [mx, my] = rot(-2, 0);

    // Diagonal light ripple shader for golden thin-film panels
    function sailColor(baseBoost, seam) {
      return (x, y) => {
        // Subtle panel grid seams on thin film
        const u = x + y * 0.85;
        const ripplePos = ((wave % 1) * 90) - 10;
        const dist = Math.abs(u - (26 + ripplePos));
        let c = baseBoost;
        if (dist < 2.2) c = 6;
        else if (dist < 5.8) c = 5;
        else if (dist < 9.5 && ((x + y) & 1)) c = Math.min(5, c + 1);
        else if (seam && (((x - mx) % 9 === 0 && Math.abs(x - mx) > 3) || ((y - my) % 9 === 0 && Math.abs(y - my) > 3))) {
          c = Math.max(2, baseBoost - 1);
        }
        return c;
      };
    }

    // 4 sail quadrants with faceted lighting angles (top-left bright, bottom-right shaded)
    fillTri(mx, my, tx, ty, lx, ly, sailColor(4, true));
    fillTri(mx, my, tx, ty, rx, ry, sailColor(5, true));
    fillTri(mx, my, lx, ly, bx, by, sailColor(3, true));
    fillTri(mx, my, bx, by, rx, ry, sailColor(2, true));

    // Structural metallic spar cross-ribs radiating from hub
    line(mx, my, tx, ty, 9, 2);
    line(mx, my, tx, ty, 10, 1);
    line(mx, my, bx, by, 8, 2);
    line(mx, my, lx, ly, 8, 2);
    line(mx, my, rx, ry, 9, 2);
    // Darker rib accents along inner fold
    line(mx, my, Math.round((tx + lx) / 2), Math.round((ty + ly) / 2), 13, 1);
    line(mx, my, Math.round((bx + rx) / 2), Math.round((by + ry) / 2), 13, 1);
    commit(true);

    // Slender right-facing silver core probe boom piercing out from center
    const [p0x, p0y] = rot(-14, 0);
    const [p1x, p1y] = rot(30, 0);
    line(p0x, p0y - 1, p1x, p1y - 1, 10, 1);
    line(p0x, p0y, p1x, p1y, 9, 2);
    line(p0x, p0y + 2, p1x - 4, p1y + 2, 7, 1);

    // Silver octagonal hub housing at sail junction
    const [hx, hy] = rot(-1, 0);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 6) continue;
        const c = dy < -1 ? 10 : dy > 1 ? 7 : dx < 0 ? 9 : 8;
        pset(Math.round(hx) + dx, Math.round(hy) + dy, c);
      }
    }

    // Small forward silver sensor pod & cyan optical eye on nose tip
    const [nx, ny] = rot(28, 0);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 4) continue;
        let c = dy < 0 ? 10 : dy > 1 ? 7 : 8;
        if (dx >= 1 && Math.abs(dy) <= 1) c = (t % 18 < 9) ? 12 : 11;
        pset(Math.round(nx) + dx, Math.round(ny) + dy, c);
      }
    }
    // Delicate stabilizer finlets at rear tail of boom
    const [rx0, ry0] = rot(-14, 0);
    const [rf1x, rf1y] = rot(-19, -5);
    const [rf2x, rf2y] = rot(-19, 5);
    line(rx0, ry0, rf1x, rf1y, 9, 1);
    line(rx0, ry0, rf2x, rf2y, 7, 1);
    commit(true);

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solar_sail_craft_16bit;
},
function(){
const space_cargo_tug_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 20, 38],      // 1: dark outline
    [138, 52, 16],     // 2: orange tug deep
    [212, 92, 22],     // 3: orange tug mid
    [250, 146, 42],    // 4: orange tug bright
    [255, 214, 128],   // 5: orange highlight
    [68, 78, 98],      // 6: steel container deep
    [112, 126, 150],   // 7: steel container mid
    [164, 178, 202],   // 8: steel container bright
    [216, 226, 240],   // 9: metallic edge highlight
    [28, 38, 56],      // 10: glass / dark truss
    [54, 156, 232],    // 11: cyan glass / blue flame outer
    [134, 222, 255],   // 12: bright cyan glass / flame mid
    [232, 252, 255],   // 13: white-cyan core
    [42, 146, 78],     // 14: green lamp dim
    [98, 250, 138],    // 15: green lamp bright
    [255, 255, 255],   // 16: pure white glint
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function drawHexPod(cx, cy, lit) {
    for (let dy = -8; dy <= 8; dy++) {
      const ad = Math.abs(dy);
      const hw = ad <= 4 ? 5 : Math.max(2, 5 - (ad - 4));
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 7;
        if (dy <= -6 || (dy < -2 && dx < 2)) c = 8;
        else if (dy >= 5 || dx >= hw - 1) c = 6;
        if (dy === -7 && dx <= 2) c = 9;
        // Ribbed industrial seam bands
        if (dy === -4 || dy === 4) c = dx < 0 ? 8 : 6;
        // Top & bottom cap stripes
        if (Math.abs(dy) === 2 && dx >= -3 && dx <= 3) c = 10;
        pset(cx + dx, cy + dy, c);
      }
    }
    // Side green status lamp pulsing in sequence
    const lc = lit ? 15 : 14;
    pset(cx - 1, cy, lc);
    pset(cx, cy, lit ? 13 : 14);
    pset(cx + 1, cy, lc);
    if (lit) pset(cx, cy - 1, 15);
    // Tiny cargo stripe accent
    pset(cx - 3, cy - 5, 4); pset(cx - 2, cy - 5, 4);
    pset(cx + 2, cy + 5, 3); pset(cx + 3, cy + 5, 3);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 1.15);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const oy = bob;

    main.fill(0);
    part.fill(0);

    // Pulsing blue rear propulsion flame (left end)
    const fl = 4 + Math.round(pulse * 3);
    for (let j = 0; j < fl; j++) {
      const x = 11 - j;
      const frac = j / Math.max(1, fl - 1);
      const hw = frac < 0.35 ? 3 : frac < 0.72 ? 2 : 1;
      for (let dy = -hw; dy <= hw; dy++) {
        if (frac > 0.65 && ((j + dy + t) & 1)) continue;
        const c = frac < 0.3 && Math.abs(dy) <= 1 ? 13 : frac < 0.65 && Math.abs(dy) <= 1 ? 12 : 11;
        gset(x, 37 + oy + dy, c);
      }
    }

    // Central steel coupling spine beam connecting pods and tug
    for (let x = 14; x <= 52; x++) {
      for (let y = 35; y <= 39; y++) {
        pset(x, y + oy, y === 35 ? 9 : y === 39 ? 10 : 6);
      }
    }
    // Rear engine thruster bell housing
    for (let dy = -5; dy <= 5; dy++) {
      for (let x = 12; x <= 16; x++) {
        let c = x === 12 ? 12 : dy < -2 ? 9 : dy > 2 ? 6 : 7;
        if (x === 16) c = 10;
        pset(x, 37 + oy + dy, c);
      }
    }
    commit(true);

    // Three linked hexagonal cargo containers trailing behind tug
    const seq = Math.floor(t / 4) % 3;
    drawHexPod(22, 37 + oy, seq === 0);
    drawHexPod(35, 37 + oy, seq === 1);
    drawHexPod(48, 37 + oy, seq === 2);
    commit(true);

    // Right-facing orange command tug unit
    for (let y = 26; y <= 48; y++) {
      const k = Math.abs(y - 37) / 11;
      const xL = y < 29 || y > 45 ? 55 : 53;
      const xR = Math.round(67 - Math.pow(k, 2.2) * 3);
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y <= 29) c = x < 62 ? 5 : 4;
        else if (y <= 32) c = 4;
        else if (y >= 44) c = 2;
        else if (x >= xR - 2 && y > 35) c = 2;
        // White-gray armored side trim stripe
        if (y === 41 || y === 42) c = x === 54 ? 6 : 8;
        pset(x, y + oy, c);
      }
    }
    // Curved cyan forward cockpit canopy on tug
    for (let y = 30; y <= 37; y++) {
      for (let x = 59; x <= 65; x++) {
        if (x === 65 && (y === 30 || y === 37)) continue;
        let c = 11;
        if (y <= 32 && x <= 63) c = 12;
        if (x === 60 && y === 31) c = 16;
        if (y === 37 || x === 65) c = 10;
        pset(x, y + oy, c);
      }
    }
    // Small roof comms antenna stub on tug
    pset(57, 25 + oy, 8);
    pset(57, 24 + oy, 9);
    pset(57, 23 + oy, (t % 12 < 6) ? 15 : 14);
    // Tiny top & bottom maneuver thrusters
    pset(56, 25 + oy, 7); pset(58, 25 + oy, 7);
    pset(56, 49 + oy, 6); pset(58, 49 + oy, 6);
    commit(true);

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return space_cargo_tug_16bit;
},
function(){
const cyber_delivery_van_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 16, 32],      // 1: dark outline
    [34, 38, 56],      // 2: dark slate hull deep
    [54, 62, 86],      // 3: dark gray hull mid
    [88, 98, 128],     // 4: slate highlight
    [136, 148, 178],   // 5: top metal bevel highlight
    [22, 32, 52],      // 6: deep visor / recess
    [26, 142, 208],    // 7: cyan neon mid
    [88, 232, 255],    // 8: cyan neon bright
    [222, 252, 255],   // 9: cyan white core
    [214, 48, 138],    // 10: magenta-pink neon mid
    [255, 118, 204],   // 11: bright pink neon
    [255, 214, 240],   // 12: pink white highlight
    [24, 92, 186],     // 13: blue underglow outer
    [76, 186, 255],    // 14: blue underglow bright
    [255, 224, 128],   // 15: warm headlight accent
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase * 2) * 1.3);
    const pulse = Math.sin(phase * 2 + 0.5) * 0.5 + 0.5;
    const oy = bob;

    main.fill(0);
    part.fill(0);

    // Blue pulsing hover jets underneath body (no outline for soft glow)
    const jetLen = 4 + Math.round(pulse * 4);
    for (const jx of [20, 52]) {
      for (let j = 0; j < jetLen; j++) {
        const y = 49 + oy + j;
        const frac = j / Math.max(1, jetLen - 1);
        const hw = Math.max(1, Math.round(5 - frac * 3.5));
        for (let dx = -hw; dx <= hw; dx++) {
          if (frac > 0.65 && ((dx + j + t) & 1)) continue;
          const c = frac < 0.35 && Math.abs(dx) <= 2 ? 9 : frac < 0.72 && Math.abs(dx) <= 3 ? 14 : 13;
          gset(jx + dx, y, c);
        }
      }
    }

    // Angular boxy wheelless hover van chassis (right-facing)
    for (let y = 21; y <= 46; y++) {
      let xL = 10;
      let xR = 64;
      if (y === 21) { xL = 14; xR = 54; }
      else if (y === 22) { xL = 12; xR = 56; }
      else if (y < 32) { xR = 56 + Math.floor((y - 22) * 0.75); }
      else if (y > 43) { xL = 12; xR = 62; }

      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y <= 23) c = x < 42 ? 5 : 4;
        else if (y <= 25) c = 4;
        else if (y >= 42) c = 2;
        else if (x <= 13 || x >= 61) c = 2;
        // Door / panel seam line
        if (x === 46 && y > 24 && y < 44) c = 1;
        if (x === 22 && y > 25 && y < 42) c = 2;
        // Roof rib rack ridges
        if (y === 20) continue;
        pset(x, y + oy, c);
      }
    }
    // Low roof fairing pod
    for (let x = 18; x <= 48; x++) {
      pset(x, 20 + oy, x < 38 ? 5 : 4);
      pset(x, 19 + oy, x < 34 ? 4 : 3);
    }
    // Sleek angled windshield
    for (let y = 24; y <= 33; y++) {
      const xL = 50;
      const xR = 55 + Math.floor((y - 23) * 0.75);
      for (let x = xL; x <= Math.min(62, xR); x++) {
        let c = 6;
        if (y <= 27 && x >= 52 && x <= 56) c = 8;
        if (y === 25 && x === 53) c = 9;
        pset(x, y + oy, c);
      }
    }

    // Vibrant pink & cyan horizontal neon accent bands along lower hull
    const flow = t % 12;
    for (let x = 11; x <= 62; x++) {
      const cyanLit = ((x + flow * 2) % 10) < 3;
      pset(x, 38 + oy, cyanLit ? 9 : 8);
      pset(x, 39 + oy, 7);
      const pinkLit = ((x - flow * 2 + 40) % 12) < 3;
      pset(x, 41 + oy, pinkLit ? 12 : 11);
      pset(x, 42 + oy, 10);
    }

    // Glowing side delivery status monitor (abstract animated equalizer bars, no text)
    for (let y = 26; y <= 35; y++) {
      for (let x = 16; x <= 41; x++) {
        if (y === 26 || y === 35 || x === 16 || x === 41) pset(x, y + oy, 1);
        else pset(x, y + oy, 6);
      }
    }
    for (let b = 0; b < 5; b++) {
      const bx = 19 + b * 4;
      const h = 2 + ((Math.round(Math.sin(phase * 2 + b * 1.1) * 2.5 + 3)) % 6);
      for (let j = 0; j < h; j++) {
        const bc = j >= 4 ? 11 : j >= 2 ? 8 : 7;
        pset(bx, 33 + oy - j, bc);
        pset(bx + 1, 33 + oy - j, bc);
      }
    }
    // Tail pink bar lamp (left) & front cyan/warm headlight (right)
    for (let y = 30; y <= 36; y++) pset(10, y + oy, 11);
    pset(10, 32 + oy, 12); pset(10, 33 + oy, 12);
    pset(63, 35 + oy, 15); pset(64, 35 + oy, 9);
    pset(63, 36 + oy, 9);  pset(64, 36 + oy, 8);

    // Recessed underside hover pad pods
    for (const px of [15, 47]) {
      for (let x = px; x <= px + 10; x++) {
        pset(x, 46 + oy, 2);
        pset(x, 47 + oy, (x > px + 1 && x < px + 9) ? 14 : 6);
        pset(x, 48 + oy, (x > px + 2 && x < px + 8) ? 9 : 13);
      }
    }
    commit(true);

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_delivery_van_16bit;
},
function(){
const neon_cyber_bike_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 14, 28],      // 1: dark outline
    [28, 30, 48],      // 2: obsidian body deep
    [48, 52, 78],      // 3: obsidian body mid
    [84, 92, 128],     // 4: sleek body highlight
    [142, 156, 198],   // 5: sharp specular rim
    [206, 38, 134],    // 6: neon pink deep
    [255, 92, 192],    // 7: neon pink bright
    [255, 206, 240],   // 8: neon pink hot core
    [22, 152, 224],    // 9: neon cyan deep
    [76, 232, 255],    // 10: neon cyan bright
    [222, 252, 255],   // 11: neon cyan hot core
    [22, 26, 40],      // 12: hub dark interior
    [255, 255, 255],   // 13: pure white glint
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function drawHublessWheel(cx, cy, rOut, rIn, isCyan, spinPhase) {
    const cDeep = isCyan ? 9 : 6;
    const cBright = isCyan ? 10 : 7;
    const cCore = isCyan ? 11 : 8;
    for (let dy = -rOut; dy <= rOut; dy++) {
      for (let dx = -rOut; dx <= rOut; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOut || d < rIn) continue;
        // Dark outer tire rubber shell
        if (d >= rOut - 2.3) {
          pset(cx + dx, cy + dy, dy < 0 && dx < 2 ? 3 : 2);
        } else {
          // Rapidly spinning neon rim band with bright traveling energy arcs
          const ang = Math.atan2(dy, dx);
          const wave = ((ang + spinPhase) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          const mod = wave % Math.PI;
          let c = cDeep;
          if (mod < 0.72) c = cCore;
          else if (mod < 1.55) c = cBright;
          pset(cx + dx, cy + dy, c);
        }
      }
    }
    // Crisp specular wheel highlights
    pset(cx - 4, cy - rOut + 1, 5);
    pset(cx - 3, cy - rOut + 1, 4);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const vib = (t & 1) ? 0 : -1;
    const oy = vib;
    const spin = (t / N) * Math.PI * 4;

    main.fill(0);
    part.fill(0);

    // Flowing neon under-streak ribbons racing backward beneath bike (no outline)
    const sShift = (t * 4) % 20;
    for (let x = 6; x <= 62; x++) {
      const k = (x + sShift) % 20;
      if (k < 10) {
        const c = k < 3 ? 11 : k < 7 ? 10 : 9;
        gset(x, 51, c);
      } else if (k >= 12 && k < 18) {
        const c = k < 14 ? 8 : 7;
        gset(x, 52, c);
      }
    }

    // Back hubless glowing wheel (pink) and front wheel (cyan)
    drawHublessWheel(18, 41 + oy, 11, 6, false, spin);
    drawHublessWheel(55, 41 + oy, 11, 6, true, spin + 0.8);
    commit(true);

    // Low sleek futuristic obsidian chassis sweeping over both wheels
    for (let x = 11; x <= 64; x++) {
      let yTop, yBot;
      if (x < 24) {
        // Raised tail fairing
        const u = (x - 11) / 13;
        yTop = Math.round(28 + u * 6);
        yBot = Math.round(35 + u * 10);
      } else if (x < 40) {
        // Low sculpted rider seat saddle dip
        const u = (x - 24) / 16;
        yTop = Math.round(34 - u * 4);
        yBot = 46;
      } else if (x < 56) {
        // Forward aerodynamic bubble cowl rising over front wheel
        const u = (x - 40) / 16;
        yTop = Math.round(27 - Math.sin(u * Math.PI) * 3);
        yBot = Math.round(44 - u * 9);
      } else {
        // Sharp nose fairing beak pointing right
        const u = (x - 56) / 8;
        yTop = Math.round(27 + u * 8);
        yBot = Math.round(35 + u * 4);
      }
      for (let y = yTop; y <= yBot; y++) {
        // Avoid filling inside front/rear wheel centers solidly
        if (Math.hypot(x - 18, y - 41) < 9.5 && x < 27 && y > 32) continue;
        if (Math.hypot(x - 55, y - 41) < 9.5 && x > 46 && y > 32) continue;

        let c = 2;
        if (y === yTop) c = 5;
        else if (y === yTop + 1) c = 4;
        else if (y <= yTop + 3) c = 3;
        else if (x >= 30 && x <= 46 && y >= 39 && y <= 43) c = 12; // engine bay recess
        pset(x, y + oy, c);
      }
    }

    // Translucent dark tinted angled windscreen at front
    for (let x = 44; x <= 53; x++) {
      const yt = 23 + Math.floor((x - 44) * 0.45);
      for (let y = yt; y <= 27; y++) {
        let c = 12;
        if (y === yt) c = 10;
        else if (y === yt + 1 && x < 49) c = 11;
        pset(x, y + oy, c);
      }
    }

    // Vivid glowing side neon trim pipes along chassis flanks
    const pulseShift = (t * 2) % 12;
    for (let x = 14; x <= 56; x++) {
      if (x >= 26 && x <= 47) {
        const hot = ((x + pulseShift) % 12) < 3;
        pset(x, 38 + oy, hot ? 11 : 10);
        pset(x, 44 + oy, hot ? 8 : 7);
      }
    }
    // Tail pink laser strip & sharp cyan headlight blade
    pset(11, 29 + oy, 8); pset(12, 29 + oy, 7); pset(12, 30 + oy, 6);
    pset(62, 34 + oy, 13); pset(63, 34 + oy, 11); pset(64, 35 + oy, 10);
    // Tiny speed exhaust spark behind rear wheel
    if (t % 3 === 0) gset(6, 40 + oy, 7);
    if (t % 4 === 0) gset(5, 36 + oy, 10);
    commit(true);

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neon_cyber_bike_16bit;
},
function(){
const hover_taxi_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 20, 38],      // 1: dark outline
    [156, 98, 12],     // 2: taxi yellow deep
    [224, 158, 22],    // 3: taxi yellow mid
    [255, 208, 42],    // 4: taxi yellow bright
    [255, 244, 144],   // 5: yellow top specular
    [28, 32, 46],      // 6: checker black / dark trim
    [242, 246, 255],   // 7: checker white / pure gloss
    [42, 62, 92],      // 8: cabin glass deep
    [108, 178, 226],   // 9: cabin glass highlight
    [214, 244, 255],   // 10: glass specular / core jet
    [72, 82, 104],     // 11: hover nozzle metal deep
    [138, 152, 178],   // 12: hover nozzle metal bright
    [52, 154, 232],    // 13: pale-blue jet outer
    [136, 222, 255],   // 14: pale-blue jet mid
    [255, 118, 52],    // 15: roof beacon amber-red dim
    [255, 238, 128],   // 16: roof beacon bright flash
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function drawNozzle(cx, cy, jetLen, t) {
    for (let j = 0; j < jetLen; j++) {
      const y = cy + 3 + j;
      const frac = j / Math.max(1, jetLen - 1);
      const hw = Math.max(1, Math.round(3.5 - frac * 2.5));
      for (let dx = -hw; dx <= hw; dx++) {
        if (frac > 0.65 && ((dx + j + t) & 1)) continue;
        gset(cx + dx, y, frac < 0.35 && Math.abs(dx) <= 1 ? 10 : frac < 0.72 ? 14 : 13);
      }
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) === 4 && Math.abs(dy) === 2) continue;
        pset(cx + dx, cy + dy, dy < 0 ? 12 : dy === 2 ? 6 : 11);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 1.45);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const oy = bob;
    const jLen = 4 + Math.round(pulse * 4);

    main.fill(0);
    part.fill(0);

    // Back pair of hover nozzles (subtle depth)
    drawNozzle(24, 46 + oy, Math.max(3, jLen - 1), t);
    drawNozzle(50, 46 + oy, Math.max(3, jLen - 1), t + 1);
    commit(true);

    // Rounded vivid yellow taxi body (classic cute chubby sci-fi silhouette)
    for (let y = 22; y <= 46; y++) {
      let xL = 11, xR = 63;
      if (y < 33) {
        const u = (33 - y) / 11;
        xL = Math.round(13 + u * 8);
        xR = Math.round(57 - u * 11);
      } else if (y === 33) {
        xL = 12; xR = 60;
      } else if (y === 34) {
        xL = 11; xR = 62;
      } else if (y >= 44) {
        xL = 13 + (y - 44) * 2;
        xR = 61 - (y - 44) * 2;
      }
      for (let x = xL; x <= xR; x++) {
        let c = 4;
        if (y <= 24) c = x < 38 ? 5 : 4;
        else if (y === 34 || y === 35) c = x < 42 ? 5 : 4;
        else if (y >= 42) c = 2;
        else if (y >= 39) c = 3;
        else if (x <= xL + 2 || x >= xR - 2) c = 3;
        // Door vertical seams
        if ((x === 28 || x === 45) && y > 32 && y < 44) c = 2;
        pset(x, y + oy, c);
      }
    }

    // Crisp black & white checkerboard stripe along side flank
    for (let y = 37; y <= 40; y++) {
      const row = (y - 37) >> 1;
      for (let x = 13; x <= 60; x++) {
        const col = Math.floor((x - 13) / 3);
        pset(x, y + oy, ((row + col) & 1) ? 7 : 6);
      }
    }

    // Side & front curved cabin windows
    for (let y = 25; y <= 32; y++) {
      const u = (32 - y) / 7;
      const xL = Math.round(18 + u * 5);
      const xR = Math.round(53 - u * 7);
      for (let x = xL; x <= xR; x++) {
        if (x === 29 || x === 30 || x === 42 || x === 43) continue; // yellow pillars
        let c = 8;
        if (y <= 27 && ((x >= 24 && x <= 27) || (x >= 33 && x <= 39) || (x >= 46 && x <= 49))) c = 9;
        if (y === 26 && (x === 34 || x === 35)) c = 10;
        pset(x, y + oy, c);
      }
    }

    // Blinking taxi roof beacon light (no text)
    const beaconOn = (t % 12) < 6;
    for (let x = 31; x <= 40; x++) {
      for (let y = 18; y <= 21; y++) {
        if (y === 18 && (x === 31 || x === 40)) continue;
        pset(x, y + oy, y === 21 ? 6 : beaconOn ? (x < 37 ? 16 : 4) : 15);
      }
    }
    if (beaconOn) {
      gset(35, 16 + oy, 16);
      gset(29, 19 + oy, 16);
      gset(42, 19 + oy, 16);
    }

    // Tail lamp (red-orange) & bright headlights (right)
    pset(11, 36 + oy, 15); pset(11, 37 + oy, 15);
    pset(62, 36 + oy, 7);  pset(63, 36 + oy, 16);
    pset(62, 37 + oy, 10); pset(63, 37 + oy, 7);
    commit(true);

    // Front pair of chunky corner hover nozzles
    drawNozzle(18, 45 + oy, jLen, t + 2);
    drawNozzle(56, 45 + oy, jLen, t + 3);
    commit(true);

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hover_taxi_16bit;
},
function(){
const cyber_police_cruiser_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 18, 34],      // 1: dark outline
    [28, 32, 48],      // 2: black armor deep
    [52, 58, 82],      // 3: black armor mid
    [88, 98, 132],     // 4: dark metal highlight
    [166, 178, 204],   // 5: white armor shade
    [216, 226, 240],   // 6: white armor mid
    [248, 250, 255],   // 7: pure white highlight
    [24, 38, 62],      // 8: dark tinted glass
    [98, 178, 232],    // 9: glass cyan sheen
    [226, 42, 62],     // 10: red siren mid
    [255, 118, 128],   // 11: red siren bright
    [255, 228, 232],   // 12: red flash core
    [32, 124, 244],    // 13: blue siren / thrust mid
    [116, 212, 255],   // 14: blue siren / thrust bright
    [232, 252, 255],   // 15: white-blue flash core
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 1.35);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const oy = bob;
    const redOn = (t % 12) < 6;

    main.fill(0);
    part.fill(0);

    // Blue hover propulsion glow plumes underneath
    const fl = 4 + Math.round(pulse * 4);
    for (const px of [19, 51]) {
      for (let j = 0; j < fl; j++) {
        const y = 47 + oy + j;
        const frac = j / Math.max(1, fl - 1);
        const hw = Math.max(1, Math.round(5 - frac * 3.5));
        for (let dx = -hw; dx <= hw; dx++) {
          if (frac > 0.65 && ((dx + j + t) & 1)) continue;
          gset(px + dx, y, frac < 0.35 && Math.abs(dx) <= 2 ? 15 : frac < 0.72 ? 14 : 13);
        }
      }
    }

    // Angular rear stabilizer fin (sleek wedge behind roof)
    for (let y = 21; y <= 33; y++) {
      const k = (y - 21) / 12;
      const xL = Math.round(8 + k * 2);
      const xR = Math.round(14 + k * 4);
      for (let x = xL; x <= xR; x++) {
        pset(x, y + oy, x <= xL + 1 ? 4 : y < 24 ? 3 : 2);
      }
    }
    commit(true);

    // Sharp wedge-shaped white & black futuristic cruiser hull
    for (let y = 25; y <= 45; y++) {
      let xL = 10, xR = 64;
      if (y < 34) {
        const u = (34 - y) / 9;
        xL = Math.round(14 + u * 7);
        xR = Math.round(55 - u * 15);
      } else if (y === 34) { xL = 11; xR = 59; }
      else if (y === 35) { xL = 10; xR = 62; }
      else if (y > 42) {
        xL = 11 + (y - 42) * 2;
        xR = 63 - (y - 42) * 2;
      }

      for (let x = xL; x <= xR; x++) {
        // Two-tone patrol livery: crisp white center doors, sleek black hood & tail
        const isWhite = x >= 27 && x <= 46;
        let c;
        if (isWhite) {
          c = y <= 35 ? 7 : y >= 42 ? 5 : 6;
        } else {
          c = y <= 35 ? 4 : y >= 42 ? 2 : 3;
        }
        // Subtle crisp white lower side accent pinstripe
        if (y === 40 && x >= 12 && x <= 61) c = isWhite ? 13 : 6;
        // Door divider seam
        if (x === 27 || x === 46) c = 1;
        pset(x, y + oy, c);
      }
    }

    // Wrap-around dark tinted sharp angular cockpit canopy
    for (let y = 27; y <= 33; y++) {
      const u = (33 - y) / 6;
      const xL = Math.round(20 + u * 5);
      const xR = Math.round(51 - u * 9);
      for (let x = xL; x <= xR; x++) {
        if (x === 33 || x === 34) continue; // roof pillar
        let c = 8;
        if (y <= 29 && x >= 24 && x <= 42 && x !== 33 && x !== 34) c = 9;
        if (y === 28 && x === 36) c = 7;
        pset(x, y + oy, c);
      }
    }

    // Hover thruster cowling pads tucked beneath chassis
    for (const cx of [19, 51]) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        pset(x, 45 + oy, 3);
        pset(x, 46 + oy, Math.abs(x - cx) < 4 ? 14 : 2);
      }
    }

    // Tail red light & aggressive narrow cyan headlight blade
    pset(10, 36 + oy, 11); pset(10, 37 + oy, 10); pset(11, 37 + oy, 10);
    pset(60, 36 + oy, 15); pset(61, 36 + oy, 14); pset(62, 37 + oy, 14); pset(63, 37 + oy, 13);
    commit(true);

    // Alternating red/blue roof lightbar with crisp glowing flash pixels
    for (let x = 27; x <= 40; x++) {
      const isLeft = x < 34;
      const c = isLeft
        ? (redOn ? (x >= 29 && x <= 31 ? 12 : 11) : 10)
        : (!redOn ? (x >= 36 && x <= 38 ? 15 : 14) : 13);
      pset(x, 22 + oy, c);
      pset(x, 23 + oy, c);
      pset(x, 24 + oy, 2);
    }
    commit(true);

    // Soft alternating light halos radiating above siren bar
    if (redOn) {
      gset(28, 19 + oy, 11); gset(30, 18 + oy, 12); gset(32, 19 + oy, 11);
      gset(25, 21 + oy, 10);
    } else {
      gset(35, 19 + oy, 14); gset(37, 18 + oy, 15); gset(39, 19 + oy, 14);
      gset(42, 21 + oy, 13);
    }

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_police_cruiser_16bit;
},
function(){
const mars_habitat_crawler_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 36],      // 1: dark outline
    [146, 156, 178],   // 2: white hull deep
    [206, 214, 228],   // 3: white hull mid
    [240, 244, 250],   // 4: white hull bright
    [255, 255, 255],   // 5: pure white specular
    [48, 52, 66],      // 6: wheel tire / chassis deep
    [88, 96, 114],     // 7: metal mesh mid
    [138, 148, 168],   // 8: metal mesh bright
    [186, 198, 218],   // 9: alloy rim glint
    [206, 86, 36],     // 10: mars orange stripe deep
    [248, 128, 48],    // 11: mars orange stripe bright
    [32, 62, 98],      // 12: glass visor deep
    [88, 186, 238],    // 13: glass visor cyan glint
    [214, 248, 255],   // 14: glass white glint
    [255, 226, 112],   // 15: headlamp / beacon
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / steps);
      const y = Math.round(y0 + (y1 - y0) * k / steps);
      for (let dy = 0; dy < w; dy++) {
        for (let dx = 0; dx < w; dx++) pset(x + dx, y + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jolt = (t % 6 === 0 || t % 6 === 3) ? -1 : 0; // rugged crawler suspension bounce
    const oy = jolt;
    const dishSwing = Math.round(Math.sin(phase) * 3.2);

    main.fill(0);
    part.fill(0);

    // Lower armored dark suspension chassis rail connecting all 6 wheels
    for (let y = 41; y <= 49; y++) {
      for (let x = 10; x <= 63; x++) {
        let c = y === 41 ? 8 : y >= 47 ? 6 : 7;
        if (x === 21 || x === 37 || x === 53) c = 6;
        pset(x, y + oy, c);
      }
    }
    commit(true);

    // Roof comms dish swaying slowly left and right
    const mastX = 28, mastY = 23 + oy;
    line(mastX, mastY, mastX + Math.round(dishSwing * 0.4), 16 + oy, 8, 2);
    const dxCenter = mastX + dishSwing;
    for (let dy = -3; dy <= 3; dy++) {
      const span = 5 - Math.abs(dy);
      for (let dx = -span; dx <= span; dx++) {
        const y = 14 + oy + dy;
        const x = dxCenter + dx;
        if (Math.abs(dy) === 3 && Math.abs(dx) > 2) continue;
        pset(x, y, dy < 0 ? 5 : dx < 0 ? 4 : 2);
      }
    }
    // Small dish receiver spike
    pset(dxCenter + Math.sign(dishSwing || 1), 12 + oy, 11);
    commit(true);

    // Big faceted white polygonal habitat module (right-facing cab)
    for (let y = 23; y <= 42; y++) {
      let xL = 10, xR = 64;
      if (y === 23) { xL = 16; xR = 52; }
      else if (y === 24) { xL = 13; xR = 55; }
      else if (y < 29) { xL = 10 + Math.max(0, 26 - y); xR = 55 + (y - 24); }
      else if (y < 36) { xR = 60 + Math.floor((y - 29) * 0.7); }
      else if (y > 40) { xL = 11; xR = 63; }

      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y <= 25) c = x < 42 ? 5 : 4;
        else if (y <= 28) c = 4;
        else if (y >= 39) c = 2;
        else if (x <= xL + 1) c = 4;

        // Faceted vertical habitat ribbing seams
        if ((x === 22 || x === 35 || x === 48) && y > 24 && y < 41) c = 2;
        // Bold Mars orange mission identification band
        if (y === 36 || y === 37) c = y === 36 ? 11 : 10;
        pset(x, y + oy, c);
      }
    }

    // Round side crew porthole windows
    for (const wx of [16, 28, 41]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
          let c = 12;
          if (dx <= 0 && dy <= 0) c = 13;
          if (dx === -1 && dy === -1) c = 14;
          pset(wx + dx, 31 + oy + dy, c);
        }
      }
    }

    // Forward faceted armored command cockpit windshield (right)
    for (let y = 27; y <= 34; y++) {
      const xR = Math.min(62, 56 + Math.floor((y - 26) * 0.75));
      for (let x = 51; x <= xR; x++) {
        let c = 12;
        if (y <= 30 && x <= 57) c = 13;
        if (y === 28 && x === 53) c = 14;
        if (x === 56) c = 3; // vertical canopy bar
        pset(x, y + oy, c);
      }
    }
    // Front headlamp & top roof blinking marker
    pset(63, 37 + oy, 15); pset(64, 38 + oy, 15);
    pset(48, 22 + oy, (t % 12 < 6) ? 15 : 11);
    commit(true);

    // Six thick rotating metal-mesh rover wheels across the bottom
    const wheelXs = [12, 22, 32, 42, 52, 62];
    for (let i = 0; i < 6; i++) {
      const cx = wheelXs[i];
      const cy = 50;
      const R = 5;
      const rot = (t / N) * Math.PI * 2;
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > R + 0.1) continue;
          if (d <= 1.8) {
            pset(cx + dx, cy + dy, dy < 0 && dx < 0 ? 9 : 8);
          } else if (d >= R - 1.35) {
            const ang = Math.atan2(dy, dx) - rot;
            pset(cx + dx, cy + dy, Math.sin(ang * 6) > 0 ? (dy < 0 ? 8 : 6) : 7);
          } else {
            const ang = Math.atan2(dy, dx) - rot;
            pset(cx + dx, cy + dy, Math.abs(Math.sin(ang * 2)) < 0.38 ? 9 : ((dx + dy + i) & 1) ? 7 : 6);
          }
        }
      }
      commit(true);
    }

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mars_habitat_crawler_16bit;
}
]);
