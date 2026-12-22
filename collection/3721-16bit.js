window.pixelBatch("3721-16bit",[
function(){
const bugle_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [36, 20, 28],     // 1 outline
    [136, 76, 18],    // 2 brass deep
    [194, 126, 28],   // 3 brass mid
    [238, 182, 46],   // 4 brass rich gold
    [255, 224, 98],   // 5 brass bright
    [255, 250, 198],  // 6 brass specular
    [255, 255, 255],  // 7 pure white glint
    [82, 42, 16],     // 8 deep bell interior
    [142, 22, 34],    // 9 red cord deep
    [214, 42, 52],    // 10 red cord mid
    [255, 114, 108],  // 11 red cord bright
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

    // Subtle proud upward tilt cycle of the right-facing bugle!
    const lift = Math.sin((t / N) * Math.PI * 2); // -1..+1
    const ang = -0.10 - Math.max(0, lift) * 0.14;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ox = 36, oy = 34;

    function drawL(u, v, c) {
      setPx(Math.round(ox + u * ca - v * sa), Math.round(oy + u * sa + v * ca), c);
    }

    // Back coiled brass tubing loop (u from -14 to 8, v in -1..11)
    for (let u = -16; u <= 8; u += 0.5) {
      for (let v = -1; v <= 12; v += 0.5) {
        const d = Math.hypot((u + 4) / 11.5, (v - 5.2) / 6.2);
        if (d >= 0.52 && d <= 1.0) {
          let c = 4;
          if (v > 7.5 || d > 0.88) c = 2;
          else if (v < 3.5 && d < 0.78) c = 5;
          if (Math.abs(v - 0.5) < 1 && u > -10 && u < 2) c = 6;
          drawL(u, v, c);
        }
      }
    }

    // Small brass cup mouthpiece at left end (u=-29..-25)
    for (let u = -29; u <= -24; u += 0.5) {
      const hw = u < -27 ? 3.5 : 2.0 + (u + 27) * 0.1;
      for (let v = -hw; v <= hw; v += 0.5) {
        drawL(u, v - 2, v < -hw * 0.3 ? 6 : v > hw * 0.4 ? 2 : 4);
      }
    }

    // Main horizontal conical brass tube flaring rightward into a wide classic bell!
    for (let u = -24; u <= 27; u += 0.5) {
      let hw = 2.6 + ((u + 24) / 51) * 2.2;
      if (u > 8) {
        const k = (u - 8) / 19;
        hw = 4.2 + k * k * 10.5;
      }
      for (let v = -hw; v <= hw; v += 0.5) {
        let c = 4;
        if (v > hw * 0.45) c = 2;
        else if (v > hw * 0.15) c = 3;
        else if (v < -hw * 0.42) c = 5;
        if (v < -hw * 0.65 && u > -14 && u < 22) c = 6;
        // Flared gold rim edge sheen
        if (u > 25) c = v < -2 ? 6 : v > 5 ? 3 : 5;
        drawL(u, v - 2, c);
      }
    }

    // Dark recessed right-facing bell opening ellipse (u=26..29)
    for (let v = -14; v <= 14; v += 0.5) {
      for (let u = 24; u <= 28.5; u += 0.5) {
        const d = Math.hypot((u - 26.5) / 2.2, v / 12.8);
        if (d <= 0.85) drawL(u, v - 2, d > 0.62 ? 2 : 8);
      }
    }

    // Red braided ornamental cord wrapping around coiled loop + swinging red tassel!
    for (let u = -8; u <= 4; u += 0.5) {
      const wrap = ((Math.round(u + 16) % 3) === 0);
      drawL(u, 0.2, wrap ? 11 : 10);
      drawL(u, 1.2, 9);
      drawL(u, 10.4, wrap ? 11 : 10);
      drawL(u, 11.4, 9);
    }
    // Twisted vertical cords draping downward to swinging tassels
    const tx = Math.round(ox + (-2) * ca - 12 * sa);
    const ty = Math.round(oy + (-2) * sa + 12 * ca);
    const swing = Math.sin((t / N) * Math.PI * 2 - 0.8) * 3.2;
    for (let k = 0; k < 2; k++) {
      const rx0 = tx + (k === 0 ? -5 : 5);
      const len = k === 0 ? 11 : 14;
      for (let s = 0; s <= len; s++) {
        const px = Math.round(rx0 + swing * (s / len));
        const py = ty + s;
        setPx(px, py, s % 2 === 0 ? 10 : 9);
        setPx(px + 1, py, 9);
      }
      // Chunky red tassel tuft
      const bx = Math.round(rx0 + swing);
      const by = ty + len;
      for (let dy = 0; dy <= 5; dy++) {
        const hw = dy < 2 ? 1.2 : 2.3;
        for (let dx = -hw; dx <= hw; dx += 1) {
          setPx(Math.round(bx + dx), by + dy, dx < 0 && dy < 3 ? 11 : dy > 3 ? 9 : 10);
        }
      }
    }

    // Crisp rim sparkle glint on raised golden bell edge!
    const gPhase = t % 16;
    if (gPhase < 6) {
      const gx = Math.round(ox + 26 * ca - (-13) * sa);
      const gy = Math.round(oy + 26 * sa + (-13) * ca);
      setGlow(gx, gy, 7);
      if (gPhase >= 1 && gPhase <= 4) {
        setGlow(gx - 2, gy, 6);
        setGlow(gx + 2, gy, 6);
        setGlow(gx, gy - 2, 6);
        setGlow(gx, gy + 2, 6);
      }
    }

    flush();
    return canvas;
  };
})();
return bugle_16bit;
},
function(){
const didgeridoo_16bit = (() => {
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
    [68, 36, 22],     // 2 dark bark deep
    [114, 62, 34],    // 3 dark bark mid
    [158, 92, 50],    // 4 dark bark bright
    [206, 134, 78],   // 5 bark warm hi
    [244, 240, 228],  // 6 ochre white dot
    [214, 62, 46],    // 7 ochre red dot
    [246, 202, 66],   // 8 ochre yellow dot
    [255, 255, 242],  // 9 light pulse core
    [40, 22, 18],     // 10 mouth bore cavity
    [232, 198, 128],  // 11 beeswax mouthpiece rim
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

    // Thick long diagonal wooden didgeridoo: narrow mouthpiece top-right (u=+30) -> wide lower bell mouth bottom-left (u=-30)
    const cx = 37, cy = 37;
    const ang = -Math.PI / 4;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pulseU = 26 - (t / N) * 56;
    const lowVib = (t % 2 === 0 ? 1 : -1) * 0.7;

    function drawL(u, v, c) {
      setPx(Math.round(cx + u * ca - v * sa), Math.round(cy + u * sa + v * ca), c);
    }

    for (let u = -30; u <= 30; u += 0.5) {
      const k = (u + 30) / 60; // 0 = wide bottom bell, 1 = narrow mouthpiece
      const baseHW = 8.4 - k * 3.8 + Math.sin(u * 0.14) * 0.5;
      // Subtle low drone tremor near wide lower bell mouth!
      const vibV = k < 0.35 ? lowVib * (1 - k / 0.35) : 0;
      for (let v = -baseHW; v <= baseHW; v += 0.5) {
        let c = 3;
        if (v > baseHW * 0.45) c = 2;
        else if (v < -baseHW * 0.42) c = 4;
        if (v < -baseHW * 0.72) c = 5;

        // Beeswax mouthpiece collar at upper-right end
        if (u > 27.5) {
          c = v < -1.5 ? 6 : v > 2 ? 2 : 11;
        } else if (u < -27.5) {
          // Wide lower bore rim
          c = Math.abs(v) < baseHW * 0.68 ? 10 : (v < 0 ? 4 : 2);
        } else {
          // Painted aboriginal-inspired white/red/yellow dot bands!
          const band = Math.abs((u + 24) % 10);
          const nearPulse = Math.abs(u - pulseU) < 4.5;
          if (band < 1.3 && Math.abs(Math.round(v * 0.7)) % 2 === 0) {
            c = nearPulse ? 9 : 6;
          } else if (band >= 2.8 && band < 4.0) {
            c = nearPulse ? 9 : 7;
          } else if (band >= 5.5 && band < 6.7 && Math.abs(v) < baseHW - 1.5) {
            const dotPos = ((Math.round(v) + 12) % 3) === 0;
            if (dotPos) c = nearPulse ? 9 : 8;
          } else if (band >= 8.0 && band < 9.0 && Math.abs(v) < baseHW - 2) {
            if (((Math.round(v) + 10) % 2) === 0) c = nearPulse ? 9 : 6;
          }
        }
        drawL(u, v + vibV, c);
      }
    }

    // Crisp rim highlight on wide opening
    for (let v = -5; v <= 3; v += 1) {
      drawL(-28.5, v + lowVib, v < -1 ? 5 : 10);
    }

    flush();
    return canvas;
  };
})();
return didgeridoo_16bit;
},
function(){
const bandoneon_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 32],     // 1 outline
    [26, 28, 42],     // 2 black wood deep
    [48, 52, 74],     // 3 black wood mid
    [82, 88, 120],    // 4 black wood sheen
    [164, 118, 34],   // 5 gold trim deep
    [232, 186, 56],   // 6 gold trim mid
    [255, 232, 126],  // 7 gold trim bright
    [122, 22, 34],    // 8 red bellows deep fold
    [194, 42, 54],    // 9 red bellows mid
    [244, 88, 86],    // 10 red bellows bright ridge
    [255, 162, 148],  // 11 red bellows hi
    [232, 236, 246],  // 12 white pearl button
    [146, 156, 182],  // 13 button pressed / shade
    [255, 255, 252],  // 14 pure white specular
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

    // Smooth breathing expand/contract bellows animation!
    const stretch = Math.round(Math.sin((t / N) * Math.PI * 2) * 3.5);
    const bellowsHalfW = 10 + stretch; // 6..14 => total width 12..28
    const cx = 36;
    const cy = 36;
    const folds = 6;

    // Central crimson pleated accordion bellows expanding smoothly!
    const bxL = cx - bellowsHalfW;
    const bxR = cx + bellowsHalfW;
    for (let x = bxL; x <= bxR; x++) {
      const u = (x - bxL) / Math.max(1, bxR - bxL); // 0..1
      const wave = Math.sin(u * folds * Math.PI * 2); // ridge/valley
      const edgeAmp = Math.round(Math.abs(wave) * 1.4);
      const y0 = 20 - edgeAmp;
      const y1 = 52 + edgeAmp;
      for (let y = y0; y <= y1; y++) {
        let c = 9;
        if (wave < -0.25) c = 8;
        else if (wave > 0.35) c = y < 32 ? 11 : 10;
        if (y > 46) c = wave > 0.3 ? 9 : 8;
        if (y < 23 && wave > 0.4) c = 11;
        // Gold corner protector trim bands
        if (y <= y0 + 2 || y >= y1 - 2) c = wave > 0 ? 7 : 5;
        setPx(x, y, c);
      }
    }

    // Left and right black-and-gold square wooden endboxes!
    const activeBtn = Math.floor((t / N) * 8);
    for (const side of [-1, 1]) {
      const x0 = side === -1 ? bxL - 17 : bxR;
      const boxW = 17;
      // Box body with subtle 3/4 oblique vertical angle
      for (let y = 17; y <= 55; y++) {
        for (let dx = 0; dx < boxW; dx++) {
          const x = x0 + dx;
          // Slightly chamfered corners
          if ((y === 17 || y === 55) && (dx === 0 || dx === boxW - 1)) continue;
          const border = y <= 19 || y >= 53 || dx <= 1 || dx >= boxW - 2;
          let c = 3;
          if (border) {
            c = (y <= 19 || (side === -1 ? dx <= 1 : dx >= boxW - 2)) ? 7 : (y >= 53 ? 5 : 6);
          } else {
            if (y < 23) c = 4;
            else if (y > 48) c = 2;
            // Subtle inner dark gold filigree square frame
            if (y === 22 || y === 50 || dx === 3 || dx === boxW - 4) c = 5;
          }
          setPx(x, y, c);
        }
      }
      // Small ivory round pearl buttons arranged neatly on outer face of each box!
      const btnCols = side === -1 ? [x0 + 5, x0 + 9, x0 + 12] : [x0 + 4, x0 + 7, x0 + 11];
      let idx = 0;
      for (let r = 0; r < 4; r++) {
        const by = 25 + r * 7;
        for (const colX of btnCols) {
          const isDown = (side === -1 && idx % 8 === activeBtn) || (side === 1 && (idx + 4) % 8 === activeBtn);
          rect(colX, by, 2, 2, isDown ? 13 : 12);
          if (!isDown) setPx(colX, by, 14);
          idx++;
        }
      }
    }

    // Crisp corner highlights
    setPx(bxL - 15, 18, 14);
    setPx(bxR + 1, 18, 14);

    flush();
    return canvas;
  };
})();
return bandoneon_16bit;
},
function(){
const concertina_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 30],     // 1 outline
    [82, 42, 24],     // 2 dark walnut deep
    [136, 74, 38],    // 3 walnut mid
    [186, 112, 58],   // 4 walnut bright
    [232, 168, 96],   // 5 walnut hi
    [24, 24, 36],     // 6 black bellows deep fold
    [48, 52, 74],     // 7 black bellows mid
    [86, 92, 122],    // 8 black bellows ridge
    [216, 178, 72],   // 9 brass trim / rosette
    [255, 232, 138],  // 10 brass highlight
    [242, 238, 224],  // 11 ivory button
    [255, 255, 252],  // 12 specular white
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

  function drawHexPanel(cx, cy, rx, ry, isLeft) {
    for (let dy = -ry; dy <= ry; dy++) {
      const u = Math.abs(dy) / ry;
      // Classic flat-top / angled hexagonal concertina face
      const halfW = u < 0.5 ? rx : rx * (1 - (u - 0.5) * 1.15);
      for (let dx = Math.round(-halfW); dx <= Math.round(halfW); dx++) {
        const edge = Math.abs(dx) > halfW - 1.8 || Math.abs(dy) > ry - 1.8;
        let c = 3;
        if (edge) c = (dy < 0 && (isLeft ? dx < 0 : dx > 0)) ? 5 : 2;
        else {
          if (dy < -4) c = 4;
          else if (dy > 6) c = 2;
          // Ornate brass corner ring
          const dist = Math.hypot(dx / (rx * 0.65), dy / (ry * 0.65));
          if (dist > 0.72 && dist < 0.85) c = dy < 0 ? 10 : 9;
          // Pierced wooden scrollwork star in center
          if (dist < 0.45 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1)) {
            c = 2;
          }
        }
        setPx(cx + dx, cy + dy, c);
      }
    }
    // Small ivory buttons arranged in hexagonal pattern around face
    const btns = [
      [-6, -5], [-6, 0], [-6, 5],
      [4, -5], [4, 0], [4, 5],
      [-1, -9], [-1, 8]
    ];
    for (const [bx, by] of btns) {
      setPx(cx + bx, cy + by, 11);
      setPx(cx + bx + 1, cy + by, 11);
      setPx(cx + bx, cy + by - 1, 12);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Smooth supple concertina bellows expansion & contraction!
    const stretch = Math.sin((t / N) * Math.PI * 2) * 3.4;
    const halfSpan = 8 + Math.round(stretch); // 5..11
    const cx = 36, cy = 36;
    const folds = 5;

    // Dark pleated hexagonal bellows connecting the two wooden panels!
    const bxL = cx - halfSpan;
    const bxR = cx + halfSpan;
    for (let x = bxL; x <= bxR; x++) {
      const u = (x - bxL) / Math.max(1, bxR - bxL);
      const wave = Math.sin(u * folds * Math.PI * 2);
      const ry = 17 + Math.round(wave * 1.4);
      for (let dy = -ry; dy <= ry; dy++) {
        let c = 7;
        if (wave < -0.25) c = 6;
        else if (wave > 0.35) c = dy < 0 ? 8 : 7;
        if (dy > 11) c = 6;
        // Subtle hexagonal crease stripes horizontally
        if (Math.abs(dy) === 9 || Math.abs(dy) === 0) c = wave > 0.2 ? 12 : 6;
        if (Math.abs(dy) === ry) c = 9;
        setPx(x, cy + dy, c);
      }
    }

    // Left & right walnut hexagonal wooden endplates!
    drawHexPanel(bxL - 5, cy, 11, 18, true);
    drawHexPanel(bxR + 5, cy, 11, 18, false);

    // Specular wooden corner dots
    setPx(bxL - 10, cy - 15, 12);
    setPx(bxR + 9, cy - 15, 12);

    flush();
    return canvas;
  };
})();
return concertina_16bit;
},
function(){
const timpani_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 28],     // 1 outline
    [104, 34, 24],    // 2 copper deep
    [164, 62, 34],    // 3 copper mid
    [224, 108, 52],   // 4 copper bright
    [255, 178, 112],  // 5 copper gloss highlight
    [255, 246, 224],  // 6 copper pure specular
    [244, 240, 232],  // 7 white drumhead
    [206, 208, 222],  // 8 drumhead shade / ripple
    [156, 162, 186],  // 9 drumhead dimple deep
    [28, 30, 44],     // 10 black iron frame deep
    [56, 60, 84],     // 11 black frame mid
    [98, 104, 134],   // 12 frame hi
    [214, 184, 72],   // 13 brass tension lug
    [255, 234, 144],  // 14 brass lug bright
    [255, 255, 255],  // 15 pure white spark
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

    const cx = 36;
    const hitPhase = t / N;
    const ringRadius = (t % 12) * 1.45;
    const bounce = t < 3 || (t >= 12 && t < 15) ? 1 : 0;
    const gleamShift = Math.sin((t / N) * Math.PI * 2) * 2.5;

    // Three black metal tripod struts & foot pedal mechanism under kettle!
    rect(19, 46, 4, 15, 10); rect(20, 46, 1, 14, 11);
    rect(49, 46, 4, 15, 10); rect(50, 46, 1, 14, 11);
    rect(34, 52, 4, 9, 10);
    // Horizontal lower brace ring + pedal plate protruding right-bottom
    rect(18, 57, 36, 4, 10);
    rect(19, 57, 34, 1, 12);
    rect(32, 60, 12, 3, 11);
    rect(34, 60, 8, 1, 12);

    // Big gleaming red-copper hemispherical kettle bowl (y=23..53)
    for (let y = 23; y <= 53; y++) {
      const k = Math.max(0, (y - 23) / 30);
      const rx = 25 * Math.sqrt(Math.max(0, 1 - k * k * 0.92));
      for (let dx = Math.round(-rx); dx <= Math.round(rx); dx++) {
        const u = dx / Math.max(1, rx); // -1..+1
        let c = 3;
        if (u > 0.45 || k > 0.78) c = 2;
        else if (u < -0.18 && k < 0.72) c = 4;
        // Soft shimmering vertical metallic specular reflection bar across copper bowl!
        if (Math.abs(dx - (-9 + gleamShift)) < 3.2 && k < 0.72 && k > 0.08) c = 5;
        if (Math.abs(dx - (-9 + gleamShift)) < 1.3 && k < 0.56 && k > 0.14) c = 6;
        setPx(cx + dx, y, c);
      }
    }

    // Black counterhoop rim wrapping top of kettle!
    for (let dy = -9; dy <= 11; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const d = Math.hypot(dx / 25.5, dy / 9.2);
        if (d <= 1.0 && dy >= -2) {
          setPx(cx + dx, 23 + dy + bounce, dy > 5 ? 10 : 11);
        }
      }
    }
    // 6 bright brass tuning lug handles around the black rim
    const lugs = [-22, -12, 0, 12, 22];
    for (const lx of lugs) {
      const ly = 23 + Math.round(Math.sqrt(Math.max(0, 1 - (lx / 25.5) ** 2)) * 8) + bounce;
      rect(cx + lx - 1, ly - 1, 3, 7, 13);
      setPx(cx + lx - 1, ly - 1, 14);
      setPx(cx + lx, ly + 5, 2);
      // Tiny T-bar handle
      rect(cx + lx - 2, ly - 2, 5, 1, 14);
    }

    // Wide oval white calfskin drumhead rippling from center strike!
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const d = Math.hypot(dx / 23.5, dy / 7.8);
        if (d <= 1.0) {
          let c = 7;
          if (d > 0.86) c = 8;
          else if (bounce && d < 0.28) c = 9;
          else {
            const distPx = Math.hypot(dx, dy * 2.8);
            if (Math.abs(distPx - ringRadius) < 1.8 && distPx < 19) c = 9;
            else if (Math.abs(distPx - (ringRadius - 2.6)) < 1.3 && distPx < 19) c = 8;
          }
          if (dx < -6 && dy < -2 && c === 7) c = 15;
          setPx(cx + dx, 21 + dy + bounce, c);
        }
      }
    }

    // Crisp rim glint
    setPx(cx - 18, 17 + bounce, 15);
    setPx(cx - 17, 17 + bounce, 15);

    flush();
    return canvas;
  };
})();
return timpani_16bit;
},
function(){
const marimba_16bit = (() => {
  const S = 74;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [30, 18, 28],     // 1 outline
    [76, 36, 22],     // 2 rosewood deep
    [134, 66, 36],    // 3 rosewood mid
    [186, 102, 54],   // 4 rosewood bright
    [232, 162, 96],   // 5 rosewood vibrating hi
    [118, 130, 158],  // 6 silver pipe shade
    [188, 202, 228],  // 7 silver pipe mid
    [255, 255, 255],  // 8 pure specular glint
    [34, 34, 48],     // 9 black frame leg
    [68, 74, 100],    // 10 black frame hi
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

    // Sweeping shimmer wave moving left-to-right across central wooden bars & silver pipes!
    const activeBar = Math.floor((t / N) * 10);

    // Left & right supporting frame legs + crossbar!
    rect(9, 24, 3, 35, 9); rect(10, 24, 1, 34, 10);
    rect(62, 24, 3, 35, 9); rect(63, 24, 1, 34, 10);
    rect(10, 49, 54, 2, 9);
    // Tiny caster wheels
    rect(8, 58, 5, 3, 9); rect(61, 58, 5, 3, 9);

    // Horizontal dark wood rail frame behind bars
    rect(10, 24, 54, 6, 2);

    // Curved row of hanging silver resonator tubes underneath bars (longer on left, shorter on right!)
    for (let i = 0; i < 10; i++) {
      const px = 13 + i * 5;
      const pipeLen = Math.round(31 - i * 2.15 + Math.sin(i * 0.5) * 1.2);
      const isLit = i === activeBar;
      for (let y = 29; y <= 29 + pipeLen; y++) {
        let c = 7;
        if (y === 29 + pipeLen) c = 6;
        setPx(px, y, isLit ? 8 : 7);
        setPx(px + 1, y, isLit ? 8 : c);
        setPx(px + 2, y, 6);
      }
    }

    // Two tiered rows of dark rosewood marimba tone bars (back raised sharps row + front naturals row)!
    // Back upper row (accidentals)
    for (let i = 0; i < 9; i++) {
      if (i === 2 || i === 6) continue;
      const bx = 14 + i * 5;
      const len = 10 - (i * 0.45);
      const lit = (i === activeBar) && (t % 2 === 0);
      const dy = lit ? 1 : 0;
      rect(bx, 18 - Math.round(len * 0.35) + dy, 3, 7, lit ? 5 : 2);
      rect(bx, 18 - Math.round(len * 0.35) + dy, 2, 6, lit ? 5 : 3);
      setPx(bx, 18 - Math.round(len * 0.35) + dy, 4);
    }

    // Front main row of 10 wooden tone bars vibrating sequentially!
    for (let i = 0; i < 10; i++) {
      const bx = 12 + i * 5;
      const barH = 12 - Math.round(i * 0.35);
      const isHit = i === activeBar;
      const vibY = isHit ? (t % 2 === 0 ? 1 : -1) : 0;
      rect(bx, 22 + vibY, 4, barH, isHit ? 5 : 3);
      rect(bx, 22 + vibY, 3, 2, isHit ? 8 : 4);
      rect(bx + 3, 22 + vibY, 1, barH, 2);
      rect(bx, 22 + barH - 2 + vibY, 4, 2, 2);
      // Small ivory cord pin dots
      setPx(bx + 1, 24 + vibY, 8);
      setPx(bx + 1, 22 + barH - 3 + vibY, 7);
    }

    // Horizontal frame front rail
    rect(9, 28, 56, 3, 2);
    rect(9, 28, 56, 1, 4);

    flush();
    return canvas;
  };
})();
return marimba_16bit;
},
function(){
const tubularbells_16bit = (() => {
  const S = 74;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 30],     // 1 outline
    [28, 30, 44],     // 2 black frame deep
    [54, 58, 82],     // 3 black frame mid
    [94, 102, 134],   // 4 black frame hi
    [136, 82, 20],    // 5 gold pipe deep
    [198, 136, 34],   // 6 gold pipe mid
    [242, 194, 56],   // 7 gold pipe bright
    [255, 236, 132],  // 8 gold pipe lit
    [255, 255, 244],  // 9 pure white sparkle
    [186, 196, 216],  // 10 hanging cord / caster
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

    // Tall black metal concert chime stand frame (x=14..59, y=9..64)
    // Lower T-feet + wheels
    rect(12, 61, 9, 4, 2); rect(13, 61, 7, 1, 4);
    rect(53, 61, 9, 4, 2); rect(54, 61, 7, 1, 4);
    // Side vertical posts
    rect(14, 9, 4, 53, 2); rect(15, 9, 1, 52, 4);
    rect(56, 9, 4, 53, 2); rect(57, 9, 1, 52, 4);
    // Top crossbar beam + lower stabilizer bar
    rect(13, 8, 48, 4, 2); rect(14, 8, 46, 1, 4);
    rect(18, 56, 38, 3, 2); rect(18, 56, 38, 1, 3);

    // 8 descending-length golden tubular chime pipes swaying & glittering left-to-right!
    const wavePos = (t / N) * 8;
    for (let i = 0; i < 8; i++) {
      const dist = Math.abs(i - wavePos);
      const wrapDist = Math.min(dist, 8 - dist);
      const isLit = wrapDist < 1.25;
      const swayX = wrapDist < 1.4 ? Math.round(Math.sin(t * 2.2 - i * 0.9) * 0.9) : 0;
      const bx = 20 + i * 4 + swayX;
      const pipeLen = 43 - i * 3;
      const topY = 15;

      // Tiny silver hanging loop string
      setPx(bx + 1, 12, 10);
      setPx(bx + 1, 13, 10);
      setPx(bx + 1, 14, 10);

      // Chunky 3px wide golden cylinder tube
      for (let y = topY; y <= topY + pipeLen; y++) {
        let cMid = isLit ? 8 : 7;
        let cSide = isLit ? 7 : 6;
        if (y === topY || y === topY + 1) cMid = 9;
        if (isLit && Math.abs(y - (topY + 12)) < 4) cMid = 9;
        setPx(bx, y, cMid);
        setPx(bx + 1, y, cSide);
        setPx(bx + 2, y, 5);
      }
      // Small brass top cap dot
      setPx(bx, topY, 9);

      // Crisp unoutlined sparkle glint when struck!
      if (wrapDist < 0.75) {
        const sy = topY + 6 + (i % 3) * 3;
        setGlow(bx + 1, sy - 2, 9);
        setGlow(bx - 1, sy, 8);
        setGlow(bx + 3, sy, 8);
      }
    }

    flush();
    return canvas;
  };
})();
return tubularbells_16bit;
},
function(){
const djembe_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 28],     // 1 outline
    [82, 42, 24],     // 2 wood deep
    [136, 74, 38],    // 3 wood mid
    [186, 112, 58],   // 4 wood bright
    [228, 166, 98],   // 5 wood carved highlight
    [244, 238, 224],  // 6 white goat skin head
    [206, 198, 184],  // 7 skin shade / ripple
    [164, 152, 138],  // 8 skin dimple pressed
    [232, 228, 218],  // 9 braided tuning ropes
    [255, 255, 248],  // 10 crisp white glint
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

    // Subtle rhythmic body wobble + alternating center/rim drumhead strikes!
    const sway = (t >= 1 && t <= 3) ? -1 : (t >= 13 && t <= 15) ? 1 : 0;
    const hitCenter = t < 5;
    const hitRim = t >= 12 && t < 17;
    const cx = 36 + sway;

    // Classic goblet-shaped carved wooden djembe body (y=16..63)
    for (let y = 16; y <= 63; y++) {
      let halfW = 10;
      if (y <= 38) {
        // Wide rounded upper cup bowl tapering down to tight waist
        const k = (y - 16) / 22;
        halfW = 20.5 - k * k * 11.2;
      } else {
        // Lower waist flaring out into sturdy carved foot bell
        const k = (y - 38) / 25;
        halfW = 9.3 + k * 4.8;
      }
      for (let dx = Math.round(-halfW); dx <= Math.round(halfW); dx++) {
        const u = dx / Math.max(1, halfW);
        let c = 3;
        if (u > 0.45) c = 2;
        else if (u < -0.28) c = 4;
        if (u < -0.68 && y > 18 && y < 60) c = 5;

        // Carved tribal zig-zag relief band around waist & lower base!
        if (y >= 44 && y <= 50) {
          const z = Math.abs(((dx + 32) % 6) - 3);
          if (Math.abs(y - (45 + z)) <= 0.7) c = u < 0 ? 5 : 2;
        }
        if (y >= 56 && y <= 59 && ((dx + 32) % 4 === 0)) c = 2;
        if (y === 63) c = 2;

        // Crisscross white woven tuning ropes wrapping the upper cup bowl!
        if (y >= 17 && y <= 38) {
          const rPhase1 = Math.abs(((dx + y * 0.6 + 60) % 7.5) - 0.6);
          const rPhase2 = Math.abs(((dx - y * 0.6 + 60) % 7.5) - 0.6);
          if (rPhase1 < 0.75 || rPhase2 < 0.75) {
            c = u > 0.5 ? 7 : 9;
          }
          // Thick horizontal woven collar belt at waist
          if (y === 37 || y === 38) c = (dx % 2 === 0) ? 9 : 7;
        }
        setPx(cx + dx, y, c);
      }
    }

    // Thick white goatskin oval drumhead on top with alternating center & rim dimple bounces!
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -21; dx <= 21; dx++) {
        const d = Math.hypot(dx / 20.5, dy / 6.8);
        if (d <= 1.0) {
          let c = 6;
          if (d > 0.85) c = 9;
          if (hitCenter) {
            const dc = Math.hypot(dx / 8, dy / 3);
            if (dc < 0.8 && t < 3) c = 8;
            else if (dc < 1.5 && t >= 2) c = 7;
          }
          if (hitRim) {
            const dr = Math.hypot((dx - 11) / 5.5, dy / 2.6);
            if (dr < 0.9 && t < 15) c = 8;
            else if (dr < 1.5 && t >= 14) c = 7;
          }
          if (dx < -7 && dy < -1 && c === 6) c = 10;
          setPx(cx + dx, 15 + dy + (hitCenter && t < 2 ? 1 : 0), c);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return djembe_16bit;
},
function(){
const bongo_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 28],     // 1 outline
    [102, 48, 24],    // 2 wood deep
    [164, 86, 40],    // 3 wood mid
    [216, 134, 62],   // 4 wood bright
    [248, 192, 114],  // 5 wood highlight
    [126, 138, 168],  // 6 silver hoop shade
    [206, 218, 240],  // 7 silver hoop mid
    [255, 255, 255],  // 8 pure specular white
    [246, 240, 224],  // 9 white skin drumhead
    [208, 200, 184],  // 10 skin shade
    [164, 152, 138],  // 11 skin dimple pressed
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

  function drawDrum(cx, cy, rx, h, bounce, ringAge) {
    const ryTop = Math.round(rx * 0.42);
    // Tapered wooden shell body
    for (let dy = 0; dy <= h; dy++) {
      const k = dy / h;
      const hw = rx * (1 - k * 0.14);
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        const u = dx / Math.max(1, hw);
        let c = 3;
        if (u > 0.45 || dy >= h - 1) c = 2;
        else if (u < -0.25) c = 4;
        if (u < -0.68 && dy > 2 && dy < h - 3) c = 5;
        // Subtle vertical wood stave stripes
        if (Math.abs((dx + 20) % 6) === 0 && dy > 4) c = u > 0.3 ? 2 : 3;
        // Bottom metallic rim band
        if (dy >= h - 3 && dy <= h - 1) c = u > 0.4 ? 6 : 7;
        setPx(cx + dx, cy + dy + bounce, c);
      }
    }
    // Silver upper hoop rim
    for (let dy = -ryTop + 2; dy <= ryTop + 3; dy++) {
      for (let dx = -rx - 1; dx <= rx + 1; dx++) {
        const d = Math.hypot(dx / (rx + 1), dy / ryTop);
        if (d <= 1.0 && dy >= 0) {
          setPx(cx + dx, cy + dy + bounce, dx > rx * 0.4 || dy > ryTop * 0.7 ? 6 : 7);
        }
      }
    }
    // Vertical silver tension lugs around drum shell
    for (const lx of [-Math.round(rx * 0.75), 0, Math.round(rx * 0.75)]) {
      rect(cx + lx - 1, cy + 4 + bounce, 2, h - 6, 6);
      setPx(cx + lx - 1, cy + 4 + bounce, 7);
    }
    // White drumhead oval with rhythmic expanding ripple ring!
    for (let dy = -ryTop; dy <= ryTop; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ryTop);
        if (d <= 1.0) {
          let c = 9;
          if (d > 0.85) c = 10;
          if (ringAge >= 0) {
            const rad = 0.22 + ringAge * 0.16;
            if (ringAge <= 1 && d < 0.32) c = 11;
            else if (Math.abs(d - rad) < 0.14 && d < 0.86) c = 10;
          }
          if (dx < -rx * 0.3 && dy < -1 && c === 9) c = 8;
          setPx(cx + dx, cy - 1 + dy + bounce, c);
        }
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

    // Alternating playful strikes: left larger hembra & right smaller macho!
    const lAge = t < 5 ? t : (t >= 12 && t < 17 ? t - 12 : -1);
    const rAge = (t >= 6 && t < 11) ? t - 6 : (t >= 18 && t < 23 ? t - 18 : -1);
    const bounceL = (lAge === 0 || lAge === 1) ? 1 : 0;
    const bounceR = (rAge === 0 || rAge === 1) ? 1 : 0;

    // Wooden center joining bridge block
    rect(34, 34, 8, 9, 2);
    rect(34, 34, 8, 2, 4);

    // Larger left bongo drum (hembra)
    drawDrum(23, 25, 16, 26, bounceL, lAge);
    // Smaller right bongo drum (macho)
    drawDrum(52, 28, 12, 23, bounceR, rAge);

    // Crisp rim specular dots
    setPx(12, 21 + bounceL, 8);
    setPx(44, 25 + bounceR, 8);

    flush();
    return canvas;
  };
})();
return bongo_16bit;
},
function(){
const cajon_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 28],     // 1 outline
    [102, 58, 28],    // 2 side wood deep
    [154, 96, 48],    // 3 side wood mid
    [206, 146, 82],   // 4 front tapa wood mid
    [240, 194, 126],  // 5 front tapa bright
    [255, 228, 174],  // 6 top sheen
    [26, 20, 22],     // 7 dark soundhole cavity
    [72, 44, 26],     // 8 soundhole rim bevel
    [255, 244, 196],  // 9 soft light inside hole
    [40, 38, 48],     // 10 rubber feet
    [164, 168, 184],  // 11 corner screw dots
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

    // Subtle crisp bass thump bounce + front tapa wood panel vibration!
    const thump = (t < 3 || (t >= 12 && t < 14)) ? 1 : 0;
    const vib = (t < 5) ? ((t % 2 === 0) ? 1 : -1) : 0;
    const dy0 = thump;
    const lightPulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);

    // Short dark rubber feet under box
    rect(16, 61, 5, 3, 10);
    rect(37, 61, 5, 3, 10);
    rect(50, 56, 4, 3, 10);

    // Top horizontal wood surface (3/4 oblique perspective)
    for (let y = 10; y <= 18; y++) {
      const k = (y - 10) / 8;
      const xL = Math.round(25 - k * 10);
      const xR = Math.round(57 - k * 15);
      for (let x = xL; x <= xR; x++) {
        let c = y === 10 ? 6 : 5;
        if (y === 11 || x === xL + 1) c = 6;
        if (((x + y) % 9) === 0) c = 4;
        setPx(x, y + dy0, c);
      }
    }

    // Right side panel showing the large circular soundhole!
    for (let x = 42; x <= 57; x++) {
      const k = (x - 42) / 15;
      const yTop = Math.round(18 - k * 8);
      const yBot = Math.round(61 - k * 6);
      for (let y = yTop; y <= yBot; y++) {
        let c = 3;
        if (y >= yBot - 2 || x >= 55) c = 2;
        else if (((y - yTop) % 7) === 0) c = 2;
        if (x === 42) c = 2;
        setPx(x, y + dy0, c);
      }
    }
    // Round soundhole on right side panel with soft flickering warmth inside!
    const hcx = 50, hcy = 34 + dy0;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 5.2, dy / 8.0);
        if (d <= 1.0) {
          let c = 7;
          if (d > 0.78) c = dx < 0 ? 8 : 2;
          else if (lightPulse > 0.55 && dx < -1 && dy > -3 && dy < 3) c = 9;
          else if (lightPulse > 0.35 && dx < 0 && dy > -4 && dy < 4) c = 8;
          setPx(hcx + dx, hcy + dy, c);
        }
      }
    }

    // Front bright wood-grain striking face (tapa panel, x=15..42, y=18..61)
    for (let y = 18; y <= 61; y++) {
      for (let x = 15; x <= 42; x++) {
        let c = 4;
        if (y === 18 || x === 15) c = 6;
        else if (x === 41 || x === 42) c = 3;
        else if (y >= 59) c = 3;
        else {
          // Subtle wavy pale wood grain stripes
          const grain = Math.sin((x + Math.sin(y * 0.16) * 2.0) * 0.55);
          if (grain > 0.45) c = 5;
          else if (grain < -0.6) c = 3;
        }
        // Subtle bright edge sheen when struck (keeps flat wood front clear)
        if (vib !== 0 && (x === 16 || x === 40 || y === 19)) {
          c = 6;
        }
        setPx(x, y + dy0, c);
      }
    }

    // Small corner metallic screws securing the tapa face!
    const screws = [[17, 20], [39, 20], [17, 39], [39, 39], [17, 58], [39, 58], [28, 20]];
    for (const [sx, sy] of screws) {
      setPx(sx, sy + dy0, 11);
    }

    flush();
    return canvas;
  };
})();
return cajon_16bit;
}
]);
