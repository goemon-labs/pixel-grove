window.pixelBatch("3771-16bit",[
function(){
const guitaramp_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 16, 26],      // 1: outline
    [32, 34, 44],      // 2: black tolex deep
    [52, 56, 70],      // 3: tolex mid
    [76, 82, 100],     // 4: tolex hi / corner cap
    [186, 146, 62],    // 5: gold panel deep
    [228, 188, 86],    // 6: gold panel mid
    [255, 228, 134],   // 7: gold panel hi
    [82, 90, 104],     // 8: grille cloth dark
    [122, 132, 148],   // 9: grille cloth mid
    [166, 176, 192],   // 10: grille cloth hi
    [206, 214, 228],   // 11: grille bump peak
    [240, 48, 56],     // 12: red jewel lamp
    [255, 172, 168],   // 13: jewel lamp core
    [44, 48, 58],      // 14: speaker dark cone peek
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
    // crisp acoustic pulse thump on the speaker grille
    const thump = [0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 1, 0, 1, 2, 2, 1, 0, 0, 1, 2, 1, 0, 0][t];
    grid.fill(0);

    // top black strap carry handle
    for (let x = 25; x <= 44; x++) {
      const arch = x < 28 || x > 41 ? 14 : 12;
      setPx(x, arch, 4); setPx(x, arch + 1, 3);
      if (x <= 27 || x >= 42) { setPx(x, 15, 5); setPx(x, 16, 6); }
    }

    // 4 rubber feet under cabinet
    for (const fx of [12, 48, 57]) {
      for (let x = fx; x <= fx + 4; x++) { setPx(x, 59, 2); setPx(x, 60, 14); }
    }

    // right 3/4 cabinet side panel
    for (let y = 17; y <= 58; y++) {
      for (let x = 56; x <= 63; x++) {
        let c = x >= 61 ? 2 : 3;
        if (y === 17) c = 4;
        if ((x + y) % 5 === 0) c = 2; // subtle tolex grain
        setPx(x, y, c);
      }
    }

    // top cabinet edge bevel
    for (let y = 14; y <= 16; y++) {
      const s = 16 - y;
      for (let x = 11 + s * 2; x <= 57 + s * 2; x++) {
        if (x > 62) continue;
        setPx(x, y, y === 14 ? 4 : 3);
      }
    }

    // main black leatherette amp body
    for (let y = 17; y <= 58; y++) {
      for (let x = 9; x <= 55; x++) {
        if ((x === 9 || x === 55) && (y === 17 || y === 58)) continue;
        let c = 3;
        if (y <= 18 || x <= 10) c = 4;
        else if (y >= 56 || x >= 54) c = 2;
        // subtle metal corner protectors
        if ((x <= 12 || x >= 52) && (y <= 20 || y >= 55)) c = 4;
        setPx(x, y, c);
      }
    }

    // top gold control fascia panel
    for (let y = 20; y <= 27; y++) {
      for (let x = 13; x <= 51; x++) {
        setPx(x, y, y === 20 ? 7 : (y === 27 ? 5 : 6));
      }
    }
    // 5 gold/black rotary knobs
    for (let i = 0; i < 5; i++) {
      const kx = 17 + i * 6;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          setPx(kx + dx, 24 + dy, dy === -1 && dx === -1 ? 7 : (dy === 1 ? 2 : 3));
        }
      }
    }
    // glowing bright red jewel power lamp pulsing subtly on right of gold strip
    const lx = 47, ly = 23;
    setPx(lx, ly, thump > 0 ? 13 : 12); setPx(lx + 1, ly, thump === 2 ? 13 : 12);
    setPx(lx, ly + 1, 12); setPx(lx + 1, ly + 1, 12);

    // lower large recessed gray woven speaker grille with vibrating speaker bulge!
    const gcx = 32, gcy = 43;
    for (let y = 30; y <= 55; y++) {
      for (let x = 12; x <= 52; x++) {
        // thin cream/gold piping trim border
        if (y === 30 || y === 55 || x === 12 || x === 52) {
          setPx(x, y, (y === 30 || x === 12) ? 10 : 8);
          continue;
        }
        const d = Math.hypot((x - gcx) / 14, (y - gcy) / 10.5);
        // crisp woven crosshatch grille cloth
        const weave = ((x & 1) === 0 && (y & 1) === 0) ? 1 : 0;
        let c = weave ? 10 : 9;
        // faint circular speaker ring silhouette behind cloth
        if (d > 0.72 && d < 0.96) c = weave ? 9 : 8;
        else if (d < 0.34) c = 8;
        // dynamic thump forward highlight on speaker bulge!
        if (thump > 0) {
          const ringR = thump === 2 ? 0.65 : 0.45;
          if (Math.abs(d - ringR) < 0.16 && weave) c = 11;
          if (d < 0.28 && thump === 2) c = 10;
        }
        // shift subtle 1px highlight on left/top when vibrating forward
        if (thump === 2 && (y === 31 || x === 13)) c = 11;
        setPx(x, y, c);
      }
    }
    // subtle horizontal silver logo badge plate center-bottom of grille
    if (thump === 0) {
      for (let x = 27; x <= 37; x++) setPx(x, 34, 7);
    } else {
      for (let x = 27; x <= 37; x++) setPx(x, 34 - (thump === 2 ? 1 : 0), 11);
    }

    flush();
    return canvas;
  };
})();
return guitaramp_16bit;
},
function(){
const effectpedal_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 16, 36],      // 1: outline
    [82, 42, 138],     // 2: purple deep side
    [128, 68, 206],    // 3: purple mid
    [172, 112, 242],   // 4: purple hi bevel
    [214, 174, 255],   // 5: purple edge glint
    [32, 34, 48],      // 6: black knob deep
    [60, 66, 86],      // 7: knob top mid
    [120, 130, 152],   // 8: silver nut / shadow
    [182, 194, 214],   // 9: silver mid
    [232, 240, 252],   // 10: silver hi
    [255, 255, 255],   // 11: pure white specular
    [244, 48, 62],     // 12: red led on
    [104, 24, 34],     // 13: red led off
    [255, 166, 170],   // 14: red led core
    [255, 108, 122],   // 15: red glow halo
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

  function drawKnob(cx, cy, tickX, tickY) {
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        let c = dy > 2 ? 6 : (dx < -1 && dy < -1 ? 8 : 7);
        if (d > 3.2) c = 6;
        setPx(cx + dx, cy + dy, c);
      }
    }
    setPx(cx + tickX, cy + tickY, 11);
    setPx(cx + tickX, cy + tickY + 1, 10);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // crisp smooth click animation + LED ON glow!
    const pressed = (t >= 8 && t <= 22);
    const ledOn = (t >= 10 && t <= 27);
    const plungerDy = (t === 8 || t === 23) ? 1 : (pressed ? 2 : 0);
    grid.fill(0);

    // metallic input/output jack nuts peeking left & right sides
    for (let y = 27; y <= 33; y++) {
      setPx(14, y, y < 30 ? 10 : 8);
      setPx(15, y, 9);
      setPx(57, y, 8);
      setPx(58, y, y < 30 ? 9 : 8);
    }

    // deep purple 3/4 base bevel slab underside
    for (let y = 55; y <= 62; y++) {
      for (let x = 16; x <= 56; x++) {
        if ((x === 16 || x === 56) && y === 62) continue;
        setPx(x, y, x > 48 || y >= 61 ? 1 : 2);
      }
    }

    // main vivid purple metal stompbox top face
    for (let y = 10; y <= 57; y++) {
      for (let x = 16; x <= 56; x++) {
        const dx = Math.max(0, 19 - x, x - 53);
        const dy = Math.max(0, 13 - y, y - 54);
        if (Math.hypot(dx, dy) > 3.4) continue;
        let c = 3;
        if (y <= 12 || x <= 18) c = 4;
        if (y === 11 && x >= 19 && x <= 52) c = 5;
        if (x === 17 && y >= 13 && y <= 53) c = 5;
        if (y >= 54 || x >= 53) c = 2;
        // crisp recessed graphic band framing switch & knobs
        if (y === 29 && x >= 19 && x <= 53) c = 2;
        if (y === 30 && x >= 19 && x <= 53) c = 5;
        // tiny screw heads in 4 corners
        if ((x === 19 || x === 53) && (y === 13 || y === 53)) c = 9;
        setPx(x, y, c);
      }
    }

    // 3 black rotary knobs across upper deck
    drawKnob(24, 20, -1, -3);
    drawKnob(36, 20, 0, -3);
    drawKnob(48, 20, 1, -3);

    // upper center red LED indicator + subtle bloom halo when ON
    if (ledOn) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.2 && d <= 3.6) setPx(36 + dx, 35 + dy, 15);
        }
      }
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) {
          setPx(36 + dx, 35 + dy, ledOn ? (dx <= 0 && dy <= 0 ? 14 : 12) : 13);
        }
      }
    }

    // center prominent silver hex-nut mounting washer
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 6.0, dy / 4.2);
        if (d <= 1.0 && d >= 0.4) {
          setPx(36 + dx, 46 + dy, dx + dy < -2 ? 10 : (dy > 2 ? 8 : 9));
        }
      }
    }
    // plunger shaft shadow under switch cap
    for (let y = 41 + plungerDy; y <= 46; y++) {
      for (let x = 33; x <= 39; x++) setPx(x, y, x < 35 ? 9 : 8);
    }
    // silver mushroom footswitch cap depressing smoothly when pressed
    const sy = 42 + plungerDy;
    for (let dy = -4; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 4.8, dy / 3.4);
        if (d <= 1.0) {
          let c = 9;
          if (dy < -1 && dx < 1) c = 11;
          else if (dy < 0) c = 10;
          else if (dy > 1.5 || dx > 2) c = 8;
          setPx(36 + dx, sy + dy, c);
        }
      }
    }
    // crisp motion click glint lines on press transition
    if (t === 8 || t === 9) {
      setPx(29, 43, 11); setPx(28, 42, 11);
      setPx(43, 43, 11); setPx(44, 42, 11);
    }

    flush();
    return canvas;
  };
})();
return effectpedal_16bit;
},
function(){
const capturecard_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [14, 16, 26],      // 1: outline
    [28, 32, 46],      // 2: black side deep
    [46, 52, 70],      // 3: black top mid
    [70, 78, 102],     // 4: chamfer rim hi
    [104, 116, 144],   // 5: sharp top edge specular
    [48, 164, 255],    // 6: rgb blue
    [118, 96, 255],    // 7: rgb violet
    [194, 78, 232],    // 8: rgb purple-magenta
    [255, 92, 178],    // 9: rgb pink
    [186, 238, 255],   // 10: rgb bright sheen
    [255, 255, 255],   // 11: white status led on
    [72, 82, 102],     // 12: led off
    [18, 22, 32],      // 13: dark port / groove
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
    const ledOn = (t % 6) < 4;
    grid.fill(0);

    // chunky rounded 3/4 oblique external capture box front skirt
    for (let y = 41; y <= 53; y++) {
      for (let x = 8; x <= 64; x++) {
        const dx = Math.max(0, 14 - x, x - 58);
        const dy = Math.max(0, y - 47);
        if (Math.hypot(dx, dy) > 6.5) continue;
        let c = y >= 50 ? 1 : 2;
        if (y === 41) c = 5;
        else if (y === 42) c = 4;
        setPx(x, y, c);
      }
    }
    // subtle recessed HDMI / USB-C style port slits along front edge
    for (const [px, pw] of [[38, 7], [49, 5]]) {
      for (let y = 45; y <= 48; y++) {
        for (let x = px; x < px + pw; x++) setPx(x, y, 13);
      }
    }
    // blinking white status lamp on front-left lip
    for (let x = 16; x <= 21; x++) {
      setPx(x, 46, ledOn ? 11 : 12);
      setPx(x, 47, ledOn ? 10 : 12);
    }

    // glossy flat top slab tilted obliquely backward
    for (let y = 20; y <= 41; y++) {
      const k = (y - 20) / 21; // 0 rear -> 1 front
      const xL = Math.round(14 - k * 6);
      const xR = Math.round(58 + k * 6);
      for (let x = xL; x <= xR; x++) {
        if ((y <= 22 && (x < xL + 3 || x > xR - 3))) continue;
        let c = 3;
        if (y === 20 || x === xL) c = 5;
        else if (y <= 23 || x <= xL + 2) c = 4;
        else if (y >= 39 || x >= xR - 2) c = 2;

        // diagonal glossy RGB light band sweeping across top deck!
        const s = (x - 16) * 0.65 + (y - 20) * 1.45;
        const band = Math.abs(s - 31);
        if (band < 4.5 && x >= xL + 6 && x <= xR - 6 && y >= 22 && y <= 39) {
          if (band > 3.6) {
            c = 13;
          } else {
            // smooth flowing blue -> violet -> purple -> pink gradient along band
            const gradPos = ((x - 16) / 38 - u * 2 + 4) % 1;
            if (gradPos < 0.25) c = 6;
            else if (gradPos < 0.5) c = 7;
            else if (gradPos < 0.75) c = 8;
            else c = 9;
            // crisp moving center specular streak inside light band
            if (band < 1.1 && ((Math.round(gradPos * 12)) % 3 === 0)) c = 10;
          }
        }
        // subtle fine vent line recess
        if (y === 26 && x > xL + 6 && x < xL + 16) c = 13;
        setPx(x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return capturecard_16bit;
},
function(){
const greenscreen_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 22, 26],      // 1: outline
    [34, 38, 50],      // 2: stand black deep
    [58, 64, 82],      // 3: stand black mid
    [96, 106, 130],    // 4: stand highlight
    [22, 148, 52],     // 5: chroma green deep hem
    [42, 206, 70],     // 6: chroma green vivid mid
    [88, 240, 102],    // 7: chroma green bright
    [186, 255, 192],   // 8: diagonal soft white band
    [238, 255, 240],   // 9: bright core white band
    [122, 134, 158],   // 10: clamp silver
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
    const bandPos = u * 96 - 16; // sweeps diagonally across green backdrop
    grid.fill(0);

    // black free-standing folding legs & base cassette housing
    for (let x = 12; x <= 60; x++) {
      if (x > 21 && x < 51) continue;
      setPx(x, 60, 4); setPx(x, 61, 3); setPx(x, 62, 2);
    }
    // central stand pillar
    for (let y = 55; y <= 62; y++) {
      for (let x = 34; x <= 38; x++) setPx(x, y, x === 34 ? 4 : 2);
    }
    // wide rolled base cassette box
    for (let y = 53; y <= 58; y++) {
      for (let x = 14; x <= 58; x++) {
        let c = y === 53 ? 4 : (y >= 57 ? 2 : 3);
        if (x === 14 || x === 58) c = 2;
        setPx(x, y, c);
      }
    }
    // subtle end latches on cassette box
    setPx(17, 55, 10); setPx(55, 55, 10);

    // taut vivid chroma-green vertical backdrop cloth (edges gently breathe)
    for (let y = 11; y <= 52; y++) {
      const k = (y - 11) / 41;
      const flutter = Math.sin(u * Math.PI * 2 + k * 4.2) * Math.sin(k * Math.PI) * 0.9;
      const xL = Math.round(17 - flutter);
      const xR = Math.round(55 + flutter);
      for (let x = xL; x <= xR; x++) {
        let c = 6;
        if (x <= xL + 1 || x >= xR - 1 || y >= 51) c = 5;
        else if (x <= xL + 4 && y < 38) c = 7;
        // diagonal soft white light ribbon sweeping smoothly across green screen
        const dBand = Math.abs((x - 17) * 0.85 + (y - 11) * 0.72 - bandPos);
        if (dBand < 2.2 && x > xL + 1 && x < xR - 1) c = 9;
        else if (dBand < 4.8 && x > xL + 1 && x < xR - 1) c = 8;
        else if (dBand < 6.8 && x > xL + 1 && x < xR - 1) c = 7;
        setPx(x, y, c);
      }
    }

    // top black crossbar & silver clip clamps holding taut cloth
    for (let y = 8; y <= 11; y++) {
      for (let x = 15; x <= 57; x++) {
        setPx(x, y, y === 8 ? 4 : (y === 11 ? 2 : 3));
      }
    }
    for (const cx of [19, 36, 53]) {
      setPx(cx, 10, 10); setPx(cx, 11, 10);
    }

    flush();
    return canvas;
  };
})();
return greenscreen_16bit;
},
function(){
const softboxlight_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 20, 32],      // 1: outline
    [32, 36, 50],      // 2: stand / frame black deep
    [54, 62, 82],      // 3: frame mid
    [88, 98, 124],     // 4: frame rim hi
    [194, 208, 228],   // 5: diffuser cool edge
    [224, 236, 252],   // 6: diffuser light
    [244, 248, 255],   // 7: diffuser bright
    [255, 255, 255],   // 8: pure white emit core
    [214, 234, 255],   // 9: soft halo glow outer
    [238, 246, 255],   // 10: soft halo glow inner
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

  function drawLeg(x0, y0, x1, y1) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const px = Math.round(x0 + (x1 - x0) * k);
      const py = Math.round(y0 + (y1 - y0) * k);
      setPx(px, py, 3); setPx(px + 1, py, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const glow = (1 - Math.cos(u * Math.PI * 2)) * 0.5; // 0 neutral -> 1 bright bloom -> 0
    grid.fill(0);
    fx.fill(0);

    // black tripod stand legs at bottom
    drawLeg(36, 49, 19, 62);
    drawLeg(36, 49, 53, 62);
    drawLeg(36, 51, 36, 62);
    // central black vertical pole & collar clamps
    for (let y = 41; y <= 52; y++) {
      setPx(35, y, 4); setPx(36, y, 3); setPx(37, y, 2);
    }
    for (let x = 33; x <= 39; x++) {
      setPx(x, 49, 4); setPx(x, 50, 2);
    }

    // subtle outward white light halo ring blooming around box (no harsh black border!)
    if (glow > 0.25) {
      const pad = Math.round(1 + glow * 3.8);
      for (let y = 10 - pad; y <= 41 + pad; y++) {
        for (let x = 15 - pad; x <= 57 + pad; x++) {
          if (x >= 15 && x <= 57 && y >= 10 && y <= 41) continue;
          const dx = Math.max(0, 15 - x, x - 57);
          const dy = Math.max(0, 10 - y, y - 41);
          const d = Math.hypot(dx, dy);
          if (d <= pad && (((x + y) & 1) === 0 || d <= pad * 0.55)) {
            setFx(x, y, d < pad * 0.55 && glow > 0.65 ? 8 : 10);
          }
        }
      }
    }

    // black rear cone silhouette behind softbox frame
    for (let y = 39; y <= 43; y++) {
      const half = 16 - (y - 39) * 2.5;
      for (let x = Math.round(36 - half); x <= Math.round(36 + half); x++) {
        setPx(x, y, y === 39 ? 3 : 2);
      }
    }

    // large square black outer softbox frame hood
    for (let y = 10; y <= 41; y++) {
      for (let x = 15; x <= 57; x++) {
        const isRim = (x <= 18 || x >= 54 || y <= 13 || y >= 38);
        if (isRim) {
          let c = 3;
          if (y <= 12 || x <= 17) c = 4;
          if (y >= 39 || x >= 55) c = 2;
          // corner stitch bevel notches
          if ((x === 15 || x === 57) && (y === 10 || y === 41)) continue;
          setPx(x, y, c);
        } else {
          // glowing milky-white diffuser emitter panel
          const nx = (x - 36) / 18;
          const ny = (y - 25.5) / 12.5;
          const d = Math.hypot(nx, ny);
          let c = 6;
          if (d < 0.35 + glow * 0.55) c = 8;
          else if (d < 0.68 + glow * 0.38) c = 7;
          else if (d > 1.05 - glow * 0.15) c = 5;
          setPx(x, y, c);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return softboxlight_16bit;
},
function(){
const cameragimbal_16bit = (() => {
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
    [32, 36, 48],      // 2: matte black deep
    [54, 62, 82],      // 3: arm/grip mid
    [88, 98, 124],     // 4: arm/grip hi
    [136, 148, 174],   // 5: motor ring silver
    [208, 220, 238],   // 6: crisp silver hi
    [42, 122, 198],    // 7: lens blue coat
    [122, 210, 255],   // 8: lens sheen glint
    [255, 255, 255],   // 9: pure white spark
    [68, 222, 124],    // 10: green ready led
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

  function drawTube(x0, y0, x1, y1, r) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      const ir = Math.ceil(r) + 1;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            setPx(Math.round(cx + dx), Math.round(cy + dy), dx + dy < -0.6 ? 4 : (dx + dy > 1.2 ? 2 : 3));
          }
        }
      }
    }
  }

  function drawMotor(cx, cy, r) {
    const ir = Math.ceil(r) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let c = 3;
        if (d > r - 1.1) c = dx + dy < 0 ? 6 : 5;
        else if (d < 1.3) c = 2;
        setPx(Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // handle tilts left/right smoothly (±0.42 rad) around pivot (36, 33)
    const tilt = Math.sin(u * Math.PI * 2) * 0.42;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = 36, pivY = 31;
    const rot = (lx, ly) => [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    grid.fill(0);

    // rotating handheld grip handle underneath pivot
    const [gx0, gy0] = rot(0, 6);
    const [gx1, gy1] = rot(0, 29);
    drawTube(gx0, gy0, gx1, gy1, 3.8);
    // thumb joystick & green led dot on handle
    const [jx, jy] = rot(0, 12);
    setPx(Math.round(jx), Math.round(jy), 5);
    const [lx, ly] = rot(0, 16);
    setPx(Math.round(lx), Math.round(ly), 10);

    // tilted yaw motor drum & lower L-arm cradling up behind camera
    const [yx, yy] = rot(0, 5);
    drawMotor(yx, yy, 3.8);
    const [ax1, ay1] = rot(-11, 2);
    drawTube(yx, yy, ax1, ay1, 2.2);
    const [ax2, ay2] = rot(-13, -11);
    drawTube(ax1, ay1, ax2, ay2, 2.0);
    drawMotor(ax1, ay1, 3.2);
    drawMotor(ax2, ay2, 2.8);

    // counter-stabilized upper arm holding camera dead-level!
    drawTube(ax2, ay2, 23, 21, 1.8);
    // right support balance arm subtle frame staying level with camera
    drawTube(23, 21, 36, 26, 1.2);
    drawTube(36, 26, 48, 22, 1.2);

    // mini compact camera staying DEAD HORIZONTAL & rock steady at (36, 19)!
    const cx = 36, cy = 20;
    // small viewfinder hump top
    for (let y = 12; y <= 14; y++) {
      for (let x = 32; x <= 40; x++) setPx(x, y, y === 12 ? 4 : 3);
    }
    // matte black compact camera body
    for (let y = 15; y <= 26; y++) {
      for (let x = 25; x <= 47; x++) {
        if ((x === 25 || x === 47) && (y === 15 || y === 26)) continue;
        let c = 3;
        if (y <= 16 || x <= 26) c = 4;
        else if (y >= 24 || x >= 45) c = 2;
        setPx(x, y, c);
      }
    }
    // tiny green ready dot & silver shutter button
    setPx(28, 17, 10);
    setPx(43, 14, 6); setPx(44, 14, 5);
    // circular forward-facing dark glass lens
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        let c = 2;
        if (d >= 3.8) c = dx + dy < 0 ? 6 : 5;
        else if (d >= 2.2) c = 7;
        else if (dx < 0 && dy < 0) c = 8;
        setPx(cx + dx, cy + dy, c);
      }
    }
    setPx(cx - 1, cy - 1, 9);

    flush();
    return canvas;
  };
})();
return cameragimbal_16bit;
},
function(){
const pendisplay_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [30, 34, 48],      // 2: black bezel deep
    [52, 58, 76],      // 3: bezel mid
    [88, 98, 122],     // 4: bezel / stand hi
    [26, 32, 50],      // 5: dark glossy screen
    [40, 48, 72],      // 6: subtle screen glow mid
    [136, 150, 178],   // 7: pen silver clip
    [214, 226, 244],   // 8: pen white sheen
    [62, 206, 255],    // 9: cyan drawn curve
    [172, 240, 255],   // 10: cyan curve bright head
    [255, 96, 184],    // 11: pink drawn curve
    [255, 194, 228],   // 12: pink curve bright head
    [255, 255, 255],   // 13: pure white spark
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
    const penSway = Math.sin(u * Math.PI * 2) * 1.4;
    grid.fill(0);

    // rear folding tablet easel foot support
    for (let y = 50; y <= 59; y++) {
      const xStart = 20 + (y - 50) * 0.4;
      for (let x = Math.round(xStart); x <= 44; x++) {
        if (x > 25 && x < 39 && y > 54) continue;
        setPx(x, y, y >= 57 ? 2 : 3);
      }
    }

    // thin angled black LCD pen display frame (oblique tilted)
    for (let y = 15; y <= 52; y++) {
      const k = (y - 15) / 37;
      const xL = Math.round(13 - k * 5);
      const xR = Math.round(55 - k * 3);
      for (let x = xL; x <= xR; x++) {
        const onBezel = (x <= xL + 4 || x >= xR - 2 || y <= 17 || y >= 49);
        if (onBezel) {
          let c = 3;
          if (y === 15 || x === xL) c = 4;
          else if (y >= 50 || x >= xR - 1) c = 2;
          // 4 tiny express shortcut keys along left bezel strip
          if (x >= xL + 1 && x <= xL + 2 && (y === 24 || y === 29 || y === 34 || y === 39)) c = 4;
          setPx(x, y, c);
        } else {
          // dark glossy LCD panel
          let c = 5;
          if (Math.abs((x - 22) + (y - 18) * 0.6) < 2.2) c = 6; // subtle glass sheen
          setPx(x, y, c);
        }
      }
    }

    // animated vivid sky-blue & pink smooth curved brush strokes drawn on display
    const maxLen = Math.round(10 + Math.sin(u * Math.PI) * 28);
    for (let i = 0; i <= maxLen; i++) {
      const k = i / 38;
      // cyan S-curve
      const cx1 = 16 + k * 28;
      const cy1 = 34 - Math.sin(k * Math.PI * 2) * 8;
      const c1 = i > maxLen - 3 ? 10 : 9;
      setPx(Math.round(cx1), Math.round(cy1), c1);
      setPx(Math.round(cx1), Math.round(cy1) + 1, 9);
      // pink opposing flowing curve
      const cx2 = 16 + k * 27;
      const cy2 = 31 + Math.sin(k * Math.PI * 2 + 0.6) * 9;
      const c2 = i > maxLen - 3 ? 12 : 11;
      setPx(Math.round(cx2), Math.round(cy2), c2);
      setPx(Math.round(cx2) + 1, Math.round(cy2), 11);
    }
    // tiny white spark dot at active drawing tip
    const tk = maxLen / 38;
    setPx(Math.round(16 + tk * 28), Math.round(34 - Math.sin(tk * Math.PI * 2) * 8), 13);

    // black stylus pen resting along right side, gently bobbing/swaying
    for (let i = 0; i <= 36; i++) {
      const k = i / 36;
      const px = 62 - k * 9 + penSway * (1 - k * 0.5);
      const py = 18 + k * 36;
      const r = k > 0.85 ? (1 - (k - 0.85) / 0.15) * 1.9 + 0.4 : 2.1;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          let c = dx < 0 ? 4 : (dx > 1 ? 2 : 3);
          if (k > 0.38 && k < 0.52 && dx === 0) c = 7; // silver side button
          if (k > 0.92) c = 8; // crisp fine white-silver nib tip
          setPx(Math.round(px + dx), Math.round(py + dy), c);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return pendisplay_16bit;
},
function(){
const actioncamera_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [32, 36, 48],      // 2: black cube deep
    [54, 62, 82],      // 3: body mid
    [88, 98, 124],     // 4: body hi
    [136, 148, 174],   // 5: bezel silver-gray
    [22, 34, 58],      // 6: lens dark deep
    [48, 108, 178],    // 7: lens multi-coat blue
    [138, 214, 255],   // 8: icy blue glint sheen
    [255, 255, 255],   // 9: pure white spark
    [244, 48, 56],     // 10: red rec led on
    [122, 24, 32],     // 11: red led dim
    [255, 166, 160],   // 12: red led core
    [46, 78, 106],     // 13: tiny lcd front screen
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
    const recOn = (t % 12) < 7;
    const glintPos = ((u * 2) % 1) * 32 - 16;
    grid.fill(0);

    // bottom twin mounting fingers (action cam classic silhouette)
    for (const mx of [28, 36]) {
      for (let y = 55; y <= 62; y++) {
        for (let x = mx; x <= mx + 4; x++) {
          if (y === 59 && x >= mx + 1 && x <= mx + 3) continue; // bolt hole
          setPx(x, y, x === mx ? 4 : 2);
        }
      }
    }

    // top red-ringed shutter button
    for (let y = 12; y <= 15; y++) {
      for (let x = 19; x <= 29; x++) setPx(x, y, y === 12 ? 10 : 3);
    }

    // right 3/4 side depth with textured grip ridges
    for (let y = 17; y <= 54; y++) {
      for (let x = 55; x <= 61; x++) {
        let c = x >= 59 ? 2 : 3;
        if (y % 4 === 0 && x > 55 && x < 60) c = 2;
        setPx(x, y, c);
      }
    }

    // top bevel surface
    for (let y = 14; y <= 16; y++) {
      const s = 16 - y;
      for (let x = 12 + s; x <= 56 + s; x++) {
        if (x > 61) continue;
        setPx(x, y, y === 14 ? 4 : 3);
      }
    }

    // main palm-sized matte-black cube front face
    for (let y = 17; y <= 54; y++) {
      for (let x = 10; x <= 55; x++) {
        const dx = Math.max(0, 14 - x, x - 51);
        const dy = Math.max(0, 21 - y, y - 50);
        if (Math.hypot(dx, dy) > 4.4) continue;
        let c = 3;
        if (y <= 19 || x <= 12) c = 4;
        else if (y >= 51 || x >= 52) c = 2;
        setPx(x, y, c);
      }
    }

    // upper-left blinking red recording indicator lamp
    setPx(17, 22, recOn ? 12 : 11);
    setPx(18, 22, recOn ? 10 : 11);
    setPx(17, 23, recOn ? 10 : 11);
    setPx(18, 23, recOn ? 10 : 11);

    // left small monochrome status LCD screen
    for (let y = 27; y <= 40; y++) {
      for (let x = 14; x <= 26; x++) {
        let c = (y === 27 || x === 14) ? 2 : 13;
        if (y === 31 && x >= 16 && x <= 23 && x % 2 === 0) c = 8;
        if (y === 36 && x >= 16 && x <= 20) c = 5;
        setPx(x, y, c);
      }
    }
    // tiny power/mode badge dot below screen
    for (let x = 17; x <= 22; x++) setPx(x, 45, 5);

    // right prominent protruding wide-angle round glass lens
    const lx = 41, ly = 36;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 13.0) continue;
        let c = 6;
        if (d >= 10.6) c = (dx + dy < -4) ? 5 : 2;
        else if (d >= 9.0) c = 3;
        else if (d >= 6.8) c = 7;
        else if (d >= 4.2) c = 6;
        else if (d >= 2.2) c = 7;
        else c = 1;
        // diagonal sweeping icy-blue specular reflection band across glass!
        if (d < 8.8) {
          const band = Math.abs((dx + dy) - glintPos);
          if (band < 1.3) c = 9;
          else if (band < 3.0) c = 8;
        }
        setPx(lx + dx, ly + dy, c);
      }
    }
    // static tiny curved top-left glint dot
    setPx(lx - 4, ly - 5, 9);

    flush();
    return canvas;
  };
})();
return actioncamera_16bit;
},
function(){
const teleprompter_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [30, 34, 48],      // 2: hood black deep
    [52, 58, 76],      // 3: hood mid
    [88, 98, 124],     // 4: hood hi bevel
    [136, 148, 174],   // 5: knob / rail silver
    [62, 108, 148],    // 6: mirror glass deep edge
    [118, 182, 224],   // 7: mirror glass translucent tint
    [176, 224, 250],   // 8: scroll band light cyan
    [224, 246, 255],   // 9: scroll band bright
    [255, 255, 255],   // 10: sharp glass glint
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
    const scrollOff = (u * 28); // constant smooth upward scroll
    grid.fill(0);

    // bottom black flat base rail + display tray housing
    for (let y = 51; y <= 60; y++) {
      for (let x = 10; x <= 62; x++) {
        if ((x === 10 || x === 62) && y === 60) continue;
        let c = y === 51 ? 4 : (y >= 58 ? 2 : 3);
        if (y === 54 && x >= 15 && x <= 57) c = 5; // sleek mount rail stripe
        setPx(x, y, c);
      }
    }
    // side mounting thumbscrew knobs
    for (const kx of [12, 58]) {
      for (let y = 54; y <= 57; y++) {
        setPx(kx, y, 5); setPx(kx + 1, y, 4);
      }
    }

    // tapered matte-black teleprompter hood back wall & outer shroud
    for (let y = 12; y <= 50; y++) {
      const k = (y - 12) / 38;
      const xL = Math.round(13 - k * 3);
      const xR = Math.round(59 + k * 3);
      for (let x = xL; x <= xR; x++) {
        // hollow dark interior hood chamber
        if (y >= 16 && y <= 49 && x >= xL + 4 && x <= xR - 4) {
          setPx(x, y, (y < 24 || x > xR - 8) ? 2 : 1);
        } else {
          setPx(x, y, (y <= 14 || x === xL) ? 4 : (x >= xR - 2 ? 2 : 3));
        }
      }
    }

    // 45-degree angled translucent half-mirror glass pane sitting cleanly inside hood!
    for (let y = 16; y <= 49; y++) {
      const k = (y - 16) / 33; // 0 top-back -> 1 bottom-front
      const gxL = Math.round(23 - k * 8);
      const gxR = Math.round(56 - k * 8);
      for (let x = gxL; x <= gxR; x++) {
        const isEdge = (x === gxL || x === gxR || y === 16 || y === 49);
        if (isEdge) {
          setPx(x, y, (y === 16 || x === gxL) ? 10 : 6);
          continue;
        }
        // tilted semi-transparent glass surface
        let c = 7;
        if (x < gxL + 4 || y < 20) c = 8;
        else if (x > gxR - 4) c = 6;
        // scrolling pale sky-blue horizontal text-guide stripe bands (bottom -> top!)
        const localV = (y - 16 + scrollOff) % 7;
        if (localV >= 1 && localV < 3.4 && x > gxL + 4 && x < gxR - 4) {
          // rhythmic broken strip lengths evoking teleprompter lines (no actual text!)
          const lineIdx = Math.floor((y - 16 + scrollOff) / 7);
          const marginR = (lineIdx % 3) * 4;
          if (x < gxR - 5 - marginR) {
            c = localV < 2.1 ? 9 : 8;
          }
        }
        // subtle crisp diagonal specular streak over mirror
        if (Math.abs((x - gxL) * 0.8 - (y - 16) * 0.9) < 1.1 && x < gxR - 14) c = 10;
        setPx(x, y, c);
      }
    }

    // subtle left-front hood chamfer bevel overlay
    for (let y = 12; y <= 50; y++) {
      const xL = Math.round(13 - ((y - 12) / 38) * 3);
      setPx(xL, y, 4); setPx(xL + 1, y, 3);
    }

    flush();
    return canvas;
  };
})();
return teleprompter_16bit;
},
function(){
const videomixer_16bit = (() => {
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
    [30, 34, 48],      // 2: black console deep
    [50, 56, 74],      // 3: console surface mid
    [76, 86, 110],     // 4: bevel hi
    [18, 20, 30],      // 5: dark slot track
    [136, 148, 174],   // 6: silver lever shade
    [194, 208, 228],   // 7: silver lever mid
    [244, 248, 255],   // 8: silver lever hi
    [232, 46, 58],     // 9: red program lit
    [255, 144, 148],   // 10: red lit core
    [112, 34, 42],     // 11: red unlit
    [48, 212, 98],     // 12: green preview lit
    [162, 255, 188],   // 13: green lit core
    [28, 92, 48],      // 14: green unlit
    [255, 198, 62],    // 15: subtle yellow mode dot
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

  function drawBtn(x0, y0, w, h, cBase, cHi) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        setPx(x, y, (y === y0 || x === x0) ? cHi : cBase);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // lever moves front (bottom) -> back (top) -> hold -> back to front
    let leverPos = 0; // 0 front(bottom), 1 back(top)
    let swapped = false;
    if (t < 14) {
      leverPos = t / 13;
    } else if (t < 24) {
      leverPos = 1;
      swapped = true;
    } else if (t < 38) {
      leverPos = 1 - (t - 24) / 13;
      swapped = true;
    } else {
      leverPos = 0;
      swapped = false;
    }
    grid.fill(0);

    // wide matte-black tabletop video switcher body (3/4 oblique)
    for (let y = 18; y <= 55; y++) {
      const k = (y - 18) / 37;
      const xL = Math.round(10 - k * 3);
      const xR = Math.round(62 + k * 3);
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y <= 20) c = 4;
        else if (y >= 49) c = 2; // front sloped bevel skirt
        else if (x === xL || x === xR) c = 4;
        if (y === 48) c = 6;
        // subtle seam line separating button bank from T-bar zone
        if (x === 49 && y > 20 && y < 48) c = 2;
        setPx(x, y, c);
      }
    }

    // small top status dot indicators
    for (let i = 0; i < 4; i++) {
      setPx(15 + i * 8, 22, (swapped ? i === 2 : i === 0) ? 15 : 6);
      setPx(16 + i * 8, 22, 6);
    }

    // big square program RED (top row) & preview GREEN (bottom row) buttons!
    for (let i = 0; i < 4; i++) {
      const bx = 13 + i * 9;
      const topLit = swapped ? (i === 2) : (i === 0);
      const botLit = swapped ? (i === 0) : (i === 2);
      // red row
      drawBtn(bx, 27, 6, 6, topLit ? 9 : 11, topLit ? 10 : 9);
      // green row
      drawBtn(bx, 37, 6, 6, botLit ? 12 : 14, botLit ? 13 : 12);
    }

    // recessed dark vertical slot for T-bar fader lever on right end
    for (let y = 24; y <= 44; y++) {
      setPx(56, y, 5); setPx(57, y, 5);
    }
    // vertical tick marks flanking slot
    for (let y = 25; y <= 43; y += 3) {
      setPx(53, y, 6); setPx(60, y, 6);
    }

    // silver T-bar lever sliding smoothly front (y=42) -> back (y=24)
    const handleY = Math.round(41 - leverPos * 15);
    const stemBaseY = 34;
    for (let y = Math.min(stemBaseY, handleY); y <= Math.max(stemBaseY, handleY); y++) {
      setPx(56, y, 7); setPx(57, y, 6);
    }
    // chunky wide brushed-silver T-bar handle crosspiece
    for (let y = handleY - 2; y <= handleY + 2; y++) {
      for (let x = 51; x <= 62; x++) {
        let c = 7;
        if (y === handleY - 2) c = 8;
        else if (y === handleY + 2) c = 6;
        else if (x === 51 || x === 62) c = 6;
        setPx(x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return videomixer_16bit;
}
]);
