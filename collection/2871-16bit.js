window.pixelBatch("2871-16bit",[
function(){
const kotatsu_16bit = (() => {
  // こたつ　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 22],     // 1: dark warm plum-espresso outline
    // Warm honey wood tabletop
    [104, 54, 24],    // 2: wood deep shadow
    [164, 96, 42],    // 3: wood mid
    [216, 148, 72],   // 4: wood bright oak
    [244, 194, 118],  // 5: wood rim highlight
    // Red plaid quilted kotatsu futon
    [106, 18, 30],    // 6: crimson deep shadow / dark stripe
    [186, 36, 48],    // 7: red mid cloth
    [238, 76, 72],    // 8: red bright highlight
    [242, 208, 128],  // 9: warm cream-gold plaid thin line
    [68, 20, 32],     // 10: deep burgundy plaid cross
    // Warm heater amber glow peeking under front hem
    [214, 78, 18],    // 11: heater deep orange
    [255, 154, 42],   // 12: heater bright amber
    [255, 226, 118],  // 13: heater luminous gold core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const glow = 0.55 + 0.45 * Math.sin(ph);
    const wave = Math.sin(ph);

    // 1. Warm amber glow radiating gently beneath the front blanket gap
    const gCx = 35.5, gTop = 47.0;
    for (let y = 47; y <= 57; y++) {
      const u = (y - 47) / 10;
      const hw = 21.0 - u * 4.5 + glow * 2.5;
      for (let x = Math.round(gCx - hw); x <= Math.round(gCx + hw); x++) {
        const nx = (x - gCx) / hw;
        const dist = Math.hypot(nx * 0.9, u * 0.95);
        if (dist <= 0.72 + glow * 0.25) {
          let c = 11;
          if (dist < 0.26 + glow * 0.14) c = 13;
          else if (dist < 0.52 + glow * 0.16) c = 12;
          setPx(x, y, c);
        }
      }
    }

    // 2. Plump draped red plaid quilted kotatsu blanket skirt
    const fTop = 30.0;
    for (let y = 26; y <= 54; y++) {
      const v = (y - 26) / 28; // 0 = top tuck -> 1 = flared hem
      const hw = 19.5 + Math.pow(v, 0.78) * 10.5;
      for (let x = Math.round(35.5 - hw); x <= Math.round(35.5 + hw); x++) {
        const nx = (x - 35.5) / hw;
        // Billowing wavy scalloped hem along the bottom!
        const fold = Math.sin(nx * 8.5 + wave * 0.6) * 1.4;
        const hemY = 50.0 + Math.pow(Math.abs(nx), 1.4) * 2.6 + fold * (0.4 + 0.6 * Math.abs(Math.sin(nx * 4.2))) + (wave * 0.6 * Math.sin(nx * 5.0));
        if (y > hemY) continue;
        // Soft curved shoulder contour at top sides
        const shoulderY = fTop - 2.0 + Math.pow(Math.max(0, Math.abs(nx) - 0.65) * 3.0, 2) * 3.0;
        if (y < shoulderY) continue;

        // Tartan / plaid coordinate grid curving slightly with skirt flare
        const px = (x - 35.5) * (1.0 - v * 0.22);
        const py = y - 28;
        const stripeX = ((Math.round(px + 40) % 9) === 0 || (Math.round(px + 40) % 9) === 1);
        const stripeY = ((Math.round(py) % 8) === 0 || (Math.round(py) % 8) === 1);
        const thinX = (Math.round(px + 40) % 9) === 4;
        const thinY = (Math.round(py) % 8) === 4;

        let c = 7;
        // 3D fold highlights & deep valleys
        const foldShade = Math.cos(nx * 8.5 + wave * 0.6);
        if (v > 0.80) c = glow > 0.5 && Math.abs(nx) < 0.7 ? 11 : 6; // warm under-bounce on bottom hem!
        else if (foldShade < -0.45 || nx > 0.65) c = 6;
        else if (foldShade > 0.45 && nx < 0.35) c = 8;

        // Plaid weaving pattern
        if (stripeX && stripeY) c = 10;
        else if (stripeX || stripeY) c = (foldShade > 0.5 && nx < 0.3) ? 7 : 6;
        if (thinX || thinY) c = (nx > 0.62 || v > 0.82) ? 7 : 9;

        // Hem thickness roll at very bottom edge
        if (y >= hemY - 1.2) {
          c = (Math.abs(nx) < 0.72 && glow > 0.42) ? 12 : 6;
        }
        setPx(x, y, c);
      }
    }

    // 3. Thick square oak tabletop resting neatly atop the red futon (3/4 trapezoid view)
    const txTop = 18, txBot = 53, tyTop = 16, tyBot = 31;
    // Front wooden beveled apron lip
    for (let y = tyBot; y <= tyBot + 4; y++) {
      for (let x = 11; x <= 60; x++) {
        if ((x === 11 || x === 60) && y === tyBot + 4) continue;
        setPx(x, y, y === tyBot ? 3 : (x > 46 || y === tyBot + 4 ? 2 : 3));
      }
    }
    // Main flat oak tabletop trapezoid surface
    for (let y = tyTop; y <= tyBot; y++) {
      const u = (y - tyTop) / (tyBot - tyTop);
      const xL = txTop - u * 7.0;
      const xR = txBot + u * 7.0;
      for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
        const vx = (x - xL) / (xR - xL);
        let c = 4;
        // Subtle horizontal wood plank grain
        const grain = Math.sin(u * 14.0 + Math.sin(vx * 5.0) * 0.9);
        if (y === tyTop || x <= xL + 1.1) c = 5;
        else if (y === tyBot || x >= xR - 1.1) c = 2;
        else if (u < 0.25 && vx < 0.68) c = grain > 0 ? 5 : 4;
        else if (grain < -0.55 || vx > 0.80) c = 3;
        else if (grain > 0.6 && vx < 0.55) c = 5;
        // Plank joints
        if (Math.abs(y - 21) < 0.5 || Math.abs(y - 26) < 0.5) c = 3;
        setPx(x, y, c);
      }
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kotatsu_16bit;
},
function(){
const standmirror_16bit = (() => {
  // 姿見ミラー　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 24, 34],     // 1: dark warm charcoal outline
    [98, 56, 28],     // 2: wood frame deep shadow
    [158, 96, 46],    // 3: wood frame mid
    [216, 150, 78],   // 4: wood frame bright
    [244, 200, 128],  // 5: wood highlight rim
    // Pale sky-blue mirror glass
    [114, 158, 198],  // 6: glass cool shadow edge
    [166, 208, 238],  // 7: glass mid sky tint
    [206, 236, 252],  // 8: glass pale ice
    [255, 255, 255],  // 9: sliding white glossy reflection
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 1. Rear angled wooden kickstand support leg behind mirror!
    for (let j = 0; j <= 34; j++) {
      const u = j / 34;
      const sx = 39.0 + u * 13.0;
      const sy = 25.0 + u * 35.0;
      setPx(sx - 1, sy, 3);
      setPx(sx, sy, 2);
      setPx(sx + 1, sy, 2);
    }
    // Small rear tie chain/hinge bar connecting leg to mirror back
    for (let i = 0; i <= 9; i++) {
      const u = i / 9;
      setPx(38.0 + u * 8.0, 48.0 - u * 1.5, 2);
    }

    // 2. Slim vertical wood-framed full-length mirror tilting gently backward
    const bandPos = -18 + ((t + 6) % N) / N * 76; // glides top -> bottom cleanly!
    const h = 52;
    for (let j = 0; j <= h; j++) {
      const u = j / h; // 0 = top -> 1 = bottom
      const shiftX = 2.6 - u * 5.2; // subtle backward tilt left-bottom -> right-top
      const cx = 31.0 + shiftX;
      const y = 8 + j;
      const hw = 11.5;

      // Side 3D wooden frame depth on right side
      for (let d = 1; d <= 3; d++) {
        setPx(cx + hw + d, y + 0.3, d === 3 ? 2 : 3);
      }

      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const x = cx + i;
        // Rounded very top corners
        if ((j === 0 || j === h) && Math.abs(i) > hw - 1.5) continue;

        const isFrame = Math.abs(i) >= hw - 2.4 || j <= 2 || j >= h - 2;
        if (isFrame) {
          let c = 3;
          if (i < -hw + 2.0 || j <= 1) c = (j === 0 ? 5 : 4);
          else if (i > hw - 2.0 || j >= h - 1) c = 2;
          // Crisp corner miter seam
          if (Math.abs(i) >= hw - 2.5 && (j === 2 || j === h - 2)) c = 2;
          setPx(x, y, c);
        } else {
          // Pale sky-blue mirror glass with subtle bevel & inner frame shadow
          const gi = i / (hw - 2.5);
          let c = 7;
          if (i <= -hw + 3.4 || j <= 4) c = 6; // inner recess shadow from wooden frame
          else if (gi < -0.15 && u < 0.65) c = 8;
          else if (u > 0.72) c = 6;

          // Subtle static faint corner glint lines
          if (Math.abs((j - 12) + i * 0.8) < 1.2 && j < 20) c = 8;

          // Sliding diagonal white reflection band moving steadily top -> bottom!
          const diag = j + i * 0.95 - bandPos;
          if (Math.abs(diag) < 3.6) {
            c = Math.abs(diag) < 1.8 ? 9 : 8;
          } else if (Math.abs(diag - 6.0) < 1.1) {
            c = 9;
          }
          setPx(x, y, c);
        }
      }
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return standmirror_16bit;
},
function(){
const nightstand_16bit = (() => {
  // ナイトテーブル　12fps・48コマ
  const S = 64, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 20, 18],     // 1: dark warm espresso outline
    [92, 50, 24],     // 2: wood deep shadow
    [148, 86, 40],    // 3: wood mid
    [198, 128, 64],   // 4: wood bright warm honey
    [234, 178, 108],  // 5: wood rim highlight
    [48, 28, 20],     // 6: deep dark interior recess
    [240, 198, 92],   // 7: brass round knob highlight
    [186, 134, 42],   // 8: brass knob shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function fillRect(x0, y0, x1, y1, c) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) setPx(x, y, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Drawer opens smoothly forward and closes quietly (frame 0 slightly ajar!)
    const open = (0.5 - 0.5 * Math.cos(ph - 0.85)) * 7.5;

    const xL = 13, xR = 42, yT = 17, yB = 47;
    const dxS = 11, dyS = -6;

    // 1. Short sturdy back wooden legs
    fillRect(20, 44, 23, 52, 2);
    fillRect(46, 42, 49, 51, 2);
    // Front wooden legs
    for (const lx of [15, 38]) {
      fillRect(lx, 47, lx + 3, 57, 3);
      for (let y = 47; y <= 57; y++) {
        setPx(lx, y, 4);
        setPx(lx + 3, y, 2);
      }
    }

    // 2. Right perspective wood side panel
    for (let y = yT; y <= yB; y++) {
      for (let d = 1; d <= dxS; d++) {
        const sy = y + Math.round((d / dxS) * dyS);
        let c = 3;
        if (d >= dxS - 2 || y > yB - 4) c = 2;
        setPx(xR + d, sy, c);
      }
    }

    // 3. Front body wood box
    fillRect(xL, yT, xR, yB, 3);
    for (let x = xL; x <= xR; x++) { setPx(x, yB, 2); setPx(x, yB - 1, 2); }
    for (let y = yT; y <= yB; y++) { setPx(xL, y, 4); setPx(xR, y, 2); setPx(xR + 1, y, 1); }

    // 4. Lower open shelf cubby (dark recessed interior + crisp plank lip)
    fillRect(xL + 3, 33, xR - 3, 44, 6);
    for (let x = xL + 3; x <= xR - 3; x++) {
      setPx(x, 43, 3);
      setPx(x, 44, 2);
      setPx(x, 32, 5);
    }
    // Slight wooden bevel ledge inside bottom shelf
    for (let d = 0; d < 4; d++) {
      for (let x = xL + 4 + d; x <= xR - 3; x++) {
        setPx(x, 42 - d, d < 2 ? 3 : 2);
      }
    }

    // 5. Beveled overhanging wooden tabletop slab
    for (let d = 0; d <= dxS + 1; d++) {
      const sy = yT - 1 + Math.round((d / dxS) * dyS);
      for (let x = xL - 2 + d; x <= xR + 1 + d; x++) {
        let c = (d === 0 || d === dxS + 1) ? 5 : 4;
        if (x > xL + 16 && d > 4) c = 4;
        if (Math.abs((yT - 1 + d) % 4) === 0 && x > xL && x < xR) c = 5;
        setPx(x, sy, c);
      }
    }
    fillRect(xL - 2, yT - 1, xR + 1, yT + 1, 4);
    for (let x = xL - 2; x <= xR + 1; x++) {
      setPx(x, yT - 1, 5);
      setPx(x, yT + 1, 2);
    }
    for (let d = 1; d <= dxS + 1; d++) {
      const sy = yT + Math.round((d / dxS) * dyS);
      setPx(xR + 1 + d, sy, 2);
      setPx(xR + 1 + d, sy + 1, 2);
    }

    // 6. Upper drawer recess (visible behind sliding drawer)
    fillRect(xL + 3, 20, xR - 3, 29, 6);

    // 7. Sliding upper wooden drawer + round knob!
    const dShiftX = -Math.round(open * 1.15);
    const dShiftY = Math.round(open * 0.65);
    const dx0 = xL + 3 + dShiftX;
    const dy0 = 20 + dShiftY;
    const dw = xR - xL - 6;
    const dh = 9;

    if (open > 0.3) {
      const depth = Math.ceil(open * 1.15) + 1;
      // Right wooden drawer side wall
      for (let j = 0; j <= dh; j++) {
        for (let i = 1; i <= depth; i++) {
          setPx(dx0 + dw + i, dy0 + j - Math.round(i * 0.55), j < 2 ? 5 : 4);
        }
      }
      // Drawer dark inner cavity visible from above
      for (let i = 0; i <= dw; i++) {
        for (let d = 1; d < depth; d++) {
          const px = dx0 + i + d;
          const py = dy0 - Math.round(d * 0.55);
          setPx(px, py, (i === 0 || i === dw) ? 5 : 6);
        }
      }
      for (let j = 0; j <= dh; j++) setPx(dx0 + dw, dy0 + j, 1);
    }

    // Drawer front face
    fillRect(dx0, dy0, dx0 + dw, dy0 + dh, 4);
    for (let i = 0; i <= dw; i++) {
      setPx(dx0 + i, dy0, 5);
      setPx(dx0 + i, dy0 + dh, 2);
    }
    for (let j = 0; j <= dh; j++) {
      setPx(dx0, dy0 + j, 5);
      setPx(dx0 + dw, dy0 + j, 2);
    }
    if (open > 0.4) {
      for (let i = 0; i <= dw; i++) { setPx(dx0 + i, dy0 - 1, 1); setPx(dx0 + i, dy0 + dh + 1, 1); }
      for (let j = 0; j <= dh; j++) setPx(dx0 - 1, dy0 + j, 1);
    }

    // Cute round brass drawer knob
    const kx = dx0 + dw * 0.5, ky = dy0 + dh * 0.5;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) {
          setPx(kx + dx, ky + dy, (dx < 0 && dy < 0) ? 7 : (dx > 0.5 || dy > 0.5 ? 2 : 8));
        }
      }
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nightstand_16bit;
},
function(){
const tvstand_16bit = (() => {
  // テレビ台　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 24],     // 1: dark warm charcoal outline
    [88, 48, 24],     // 2: wood deep shadow
    [144, 84, 38],    // 3: wood mid
    [194, 128, 64],   // 4: wood bright warm oak
    [232, 178, 108],  // 5: wood rim highlight
    [38, 28, 28],     // 6: deep dark interior
    // Glass door center
    [86, 124, 158],   // 7: glass dark edge / inner shadow
    [146, 194, 228],  // 8: glass mid sky cyan
    [206, 236, 252],  // 9: glass bright pale blue
    [255, 255, 255],  // 10: white glass sheen
    // Silver pulls
    [176, 192, 214],  // 11: brushed silver pull
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function fillRect(x0, y0, x1, y1, c) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) setPx(x, y, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const sheen = -16 + ((t + 10) % N) / N * 44;
    const open = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 4.5;

    const xL = 7, xR = 60, yT = 26, yB = 44;
    const dxS = 5, dyS = -4;

    // 1. Four short splayed dark wooden legs
    for (const [lx, s] of [[11, -1.6], [24, -0.6], [46, 0.6], [56, 1.6]]) {
      for (let j = 0; j <= 8; j++) {
        const u = j / 8;
        const x = lx + s * u;
        setPx(x - 1, yB + j, 3);
        setPx(x, yB + j, 2);
        setPx(x + 1, yB + j, 2);
      }
    }

    // 2. Top flat wooden board (3/4 trapezoid slant)
    for (let d = 0; d <= dxS; d++) {
      const sy = yT - 1 + Math.round((d / dxS) * dyS);
      for (let x = xL + d; x <= xR + d; x++) {
        setPx(x, sy, d === 0 || d === dxS ? 5 : 4);
      }
    }
    // Right wooden side panel
    for (let y = yT; y <= yB; y++) {
      for (let d = 1; d <= dxS; d++) {
        const sy = y + Math.round((d / dxS) * dyS);
        setPx(xR + d, sy, d >= dxS - 1 ? 2 : 3);
      }
    }

    // 3. Main front console frame
    fillRect(xL, yT, xR, yB, 3);
    for (let x = xL; x <= xR; x++) { setPx(x, yT, 5); setPx(x, yB, 2); setPx(x, yB - 1, 2); }
    for (let y = yT; y <= yB; y++) { setPx(xL, y, 4); setPx(xR, y, 2); setPx(xR + 1, y, 1); }

    // 4. Left wooden drawer (stationary)
    fillRect(10, 29, 23, 41, 4);
    for (let x = 10; x <= 23; x++) { setPx(x, 29, 5); setPx(x, 41, 2); }
    for (let y = 29; y <= 41; y++) { setPx(10, y, 5); setPx(23, y, 2); setPx(24, y, 1); }
    // Silver horizontal bar pull
    fillRect(15, 34, 18, 35, 11);
    for (let x = 15; x <= 18; x++) setPx(x, 35, 2);

    // 5. Center clear glass cabinet door with inner horizontal shelf & white sheen!
    const gx0 = 26, gx1 = 41, gy0 = 29, gy1 = 41;
    fillRect(gx0, gy0, gx1, gy1, 8);
    for (let y = gy0; y <= gy1; y++) {
      for (let x = gx0; x <= gx1; x++) {
        let c = 8;
        if (x === gx0 || x === gx1 || y === gy0 || y === gy1) c = 1;
        else if (y === gy0 + 1 || x === gx0 + 1) c = 7;
        else if (y === 35) c = 7; // subtle inner glass shelf peeking through!
        else if (y === 36) c = 9;
        else if (y < 35) c = 8;
        else c = 7;

        // Sliding white diagonal glass reflection band
        const diag = (x - gx0) * 0.8 + (y - gy0) * 0.7 - sheen;
        if (c !== 1 && Math.abs(diag) < 2.2) c = 10;
        else if (c !== 1 && Math.abs(diag - 4.4) < 0.9) c = 9;

        setPx(x, y, c);
      }
    }
    // Small silver hinge/knob dot on glass door edge
    setPx(gx1 - 2, 35, 10);

    // 6. Right drawer recess + slightly sliding right wooden drawer!
    fillRect(44, 29, 57, 41, 6);
    const dx = -Math.round(open * 0.9);
    const dy = Math.round(open * 0.7);
    const rx0 = 44 + dx, ry0 = 29 + dy, rw = 13, rh = 12;
    if (open > 0.3) {
      const depth = Math.ceil(open * 0.9) + 1;
      for (let j = 0; j <= rh; j++) {
        for (let i = 1; i <= depth; i++) {
          setPx(rx0 + rw + i, ry0 + j - Math.round(i * 0.65), j < 2 ? 5 : 4);
        }
      }
      for (let i = 0; i <= rw; i++) {
        for (let d = 1; d < depth; d++) {
          setPx(rx0 + i + d, ry0 - Math.round(d * 0.65), (i === 0 || i === rw) ? 5 : 6);
        }
      }
      for (let j = 0; j <= rh; j++) setPx(rx0 + rw, ry0 + j, 1);
    }
    fillRect(rx0, ry0, rx0 + rw, ry0 + rh, 4);
    for (let x = rx0; x <= rx0 + rw; x++) { setPx(x, ry0, 5); setPx(x, ry0 + rh, 2); }
    for (let y = ry0; y <= ry0 + rh; y++) { setPx(rx0, y, 5); setPx(rx0 + rw, y, 2); }
    if (open > 0.4) {
      for (let x = rx0; x <= rx0 + rw; x++) { setPx(x, ry0 - 1, 1); setPx(x, ry0 + rh + 1, 1); }
      for (let y = ry0; y <= ry0 + rh; y++) setPx(rx0 - 1, y, 1);
    }
    // Silver horizontal pull
    fillRect(rx0 + 5, ry0 + 5, rx0 + 8, ry0 + 6, 11);
    for (let x = rx0 + 5; x <= rx0 + 8; x++) setPx(x, ry0 + 6, 2);

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tvstand_16bit;
},
function(){
const barstool_16bit = (() => {
  // カウンターチェア　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 22, 34],     // 1: dark plum-slate outline
    // Chrome silver pole / base / ring
    [68, 82, 108],    // 2: chrome dark shadow
    [128, 148, 178],  // 3: chrome mid steel
    [194, 212, 236],  // 4: chrome light
    [255, 255, 255],  // 5: pure white gleam
    // Cherry-red glossy vinyl round cushion
    [126, 16, 36],    // 6: red deep shadow
    [206, 34, 48],    // 7: red vivid mid
    [252, 86, 86],    // 8: red glossy highlight
    [255, 168, 162],  // 9: red pale specular
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    // Half-turn oscillation angle (0 -> PI -> 0) for seat stitching & gleam
    const rot = (0.5 - 0.5 * Math.cos(ph)) * Math.PI;
    // Vertical traveling white shine running along chrome leg
    const glintY = 58 - ((t % N) / N) * 44;

    // 1. Wide domed circular silver pedestal base
    for (let y = 52; y <= 60; y++) {
      for (let x = 16; x <= 51; x++) {
        const nx = (x - cx) / 16.5;
        const ny = (y - 56.5) / 4.2;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          let c = 3;
          if (ny > 0.35 || nx > 0.55) c = 2;
          else if (nx < -0.25 && ny < 0.1) c = 4;
          if (Math.abs(nx + 0.35) < 0.12 && ny < 0.2) c = 5;
          setPx(x, y, c);
        }
      }
    }
    // Lower dark rubber rim under chrome base
    for (let x = 17; x <= 50; x++) {
      const nx = (x - cx) / 16.5;
      if (Math.abs(nx) <= 1.0) {
        const dy = Math.round(Math.sqrt(1 - nx * nx) * 4.2);
        setPx(x, 57 + dy, 2);
      }
    }

    // 2. Footrest ring BACK arc (behind vertical chrome leg)
    const ringY = 41.0, ringRx = 14.5, ringRy = 4.6;
    for (let a = Math.PI; a <= TAU; a += 0.04) {
      const rx = cx + Math.cos(a) * ringRx;
      const ry = ringY + Math.sin(a) * ringRy;
      setPx(rx, ry, 2);
      setPx(rx, ry - 1, 3);
    }

    // 3. Single gleaming vertical silver pedestal pole
    for (let y = 18; y <= 55; y++) {
      for (let x = cx - 2.5; x <= cx + 2.5; x++) {
        const nx = (x - cx) / 2.5;
        let c = 3;
        if (nx < -0.25) c = 4;
        else if (nx > 0.45) c = 2;
        if (Math.abs(y - glintY) < 3.0 && nx < 0.2) c = 5;
        setPx(x, y, c);
      }
    }
    // Subtle collar joint below seat cushion
    for (let x = cx - 5; x <= cx + 5; x++) {
      setPx(x, 19, 2); setPx(x, 20, 3); setPx(x, 21, 2);
    }

    // 4. Footrest ring FRONT arc & side support struts
    // Side support bars linking pole to ring
    for (let i = -13; i <= 13; i++) {
      const u = Math.abs(i) / 13;
      setPx(cx + i, ringY + u * 0.8, 3);
      setPx(cx + i, ringY + 1 + u * 0.8, 2);
    }
    for (let a = 0; a <= Math.PI; a += 0.03) {
      const rx = cx + Math.cos(a) * ringRx;
      const ry = ringY + Math.sin(a) * ringRy;
      const c = (Math.cos(a) < -0.15) ? 4 : (Math.cos(a) > 0.45 ? 2 : 3);
      setPx(rx, ry - 1, c);
      setPx(rx, ry, c);
      setPx(rx, ry + 1, 2);
      if (Math.abs(Math.cos(a) + 0.5) < 0.14) setPx(rx, ry - 1, 5);
    }

    // 5. Round plump red vinyl seat cushion slowly rotating half a turn!
    const seatY = 14.0, sRx = 18.0, sRy = 6.2;
    // Rounded thick vinyl side skirt (height 5px)
    for (let j = 0; j <= 5; j++) {
      for (let x = Math.floor(cx - sRx); x <= Math.ceil(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const curve = Math.sqrt(Math.max(0, 1 - nx * nx)) * sRy;
        const py = seatY + j + curve * 0.85;
        // Ribbed rotating side seam lines to clearly show half-turn spin!
        const ang = Math.acos(Math.max(-1, Math.min(1, nx)));
        const rib = Math.sin((ang + rot) * 4.0);
        let c = 7;
        if (j === 5 || nx > 0.55) c = 6;
        else if (nx < -0.45) c = 8;
        if (Math.abs(rib) < 0.14) c = 6; // crisp rotating seam groove
        if (j === 1 && Math.abs(Math.cos(ang + rot)) > 0.94) c = 5; // rotating chrome button rivet!
        setPx(x, py, c);
      }
    }
    // Glossy top circular red seat face
    for (let y = 7; y <= 21; y++) {
      for (let x = Math.floor(cx - sRx); x <= Math.ceil(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const ny = (y - seatY) / sRy;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;

        let c = 7;
        if (d2 > 0.82 && ny > 0.1) c = 6;
        else if (nx < -0.15 && ny < 0.25) c = 8;
        else if (nx > 0.45 || ny > 0.45) c = 6;

        // Rotating cross-stitch seam lines across cushion top!
        const ca = Math.cos(rot), sa = Math.sin(rot);
        const rx = nx * ca + ny * sa;
        const ry = -nx * sa + ny * ca;
        if (Math.abs(rx) < 0.045 || Math.abs(ry) < 0.045) {
          c = 6;
        }
        // Subtle crisp glossy highlight ellipse on upper-left dome
        if (Math.hypot((nx + 0.36) * 1.1, (ny + 0.36) * 1.7) < 0.20) c = 9;
        // White piping trim ring rim
        if (d2 > 0.85 && d2 <= 1.0 && ny < -0.15) c = 9;

        setPx(x, y, c);
      }
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barstool_16bit;
},
function(){
const displaycase_16bit = (() => {
  // コレクションケース　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 28, 44],     // 1: dark indigo-charcoal outline
    [48, 54, 74],     // 2: metal cap/base dark
    [88, 98, 126],    // 3: metal cap/base mid
    [138, 152, 182],  // 4: metal highlight rim
    // Glass case tones (cool cyan-blue clear glass so it pops cleanly on light bg!)
    [98, 134, 174],   // 5: glass dark edge / back pillar
    [146, 192, 228],  // 6: glass inner cool depth tint
    [192, 226, 248],  // 7: glass mid clear pane
    [224, 244, 255],  // 8: glass bright pale rim / shelf top
    [255, 255, 255],  // 9: diagonal white reflection band
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function fillRect(x0, y0, x1, y1, c) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) setPx(x, y, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const sheen = -34 + ((t + 12) % N) / N * 78;

    const xL = 16, xR = 45, yT = 11, yB = 56;
    const dxS = 8, dyS = -4; // slight crisp 3/4 depth

    // Tiny feet under plinth
    for (const fx of [18, 41]) {
      fillRect(fx, yB + 4, fx + 3, yB + 5, 2);
    }
    fillRect(48, yB, 51, yB + 1, 2);

    // 1. Back interior glass volume & dark corner frame bars
    // Rear vertical pillar visible through clear glass
    for (let y = yT + dyS; y <= yB + dyS; y++) {
      setPx(xL + dxS, y, 5);
      setPx(xL + dxS + 1, y, 6);
    }
    // Back glass pane faint tint
    for (let y = yT + 3; y <= yB - 1; y++) {
      for (let x = xL + 1; x <= xR - 1; x++) {
        setPx(x, y, 7);
      }
    }
    // Right glass side panel (slightly darker sky-slate depth!)
    for (let y = yT; y <= yB; y++) {
      for (let d = 1; d <= dxS; d++) {
        const sy = y + Math.round((d / dxS) * dyS);
        let c = 6;
        if (d === dxS || d === 1) c = 5;
        setPx(xR + d, sy, c);
      }
    }

    // 2. Three horizontal clear glass shelf boards inside cabinet!
    const shelves = [22, 33, 44];
    for (const sy of shelves) {
      // Top translucent glass surface in perspective
      for (let d = 0; d <= dxS; d++) {
        const oy = sy + Math.round((d / dxS) * dyS);
        for (let x = xL + d + 1; x <= xR + d - 1; x++) {
          setPx(x, oy, (d === 0 || d === dxS) ? 8 : 7);
        }
      }
      // Crisp cyan front glass edge thickness
      for (let x = xL + 1; x <= xR - 1; x++) {
        setPx(x, sy, 8);
        setPx(x, sy + 1, 5);
      }
      // Subtle metal shelf clip pegs on corner rods
      setPx(xL + 2, sy + 1, 3);
      setPx(xR - 2, sy + 1, 2);
      setPx(xR + dxS - 1, sy + dyS + 1, 2);
    }

    // 3. Diagonal white specular reflection sweeping across front glass door!
    for (let y = yT + 3; y <= yB - 1; y++) {
      for (let x = xL + 1; x <= xR - 1; x++) {
        const diag = (x - xL) * 0.78 + (y - yT) * 0.56 - sheen;
        if (Math.abs(diag) < 2.8) {
          setPx(x, y, Math.abs(diag) < 1.5 ? 9 : 8);
        } else if (Math.abs(diag - 5.4) < 1.0) {
          setPx(x, y, 8);
        }
      }
    }

    // 4. Vertical slim front metal/glass mullions & subtle door gap
    for (let y = yT; y <= yB; y++) {
      setPx(xL, y, 4); setPx(xL + 1, y, 5);
      setPx(xR - 1, y, 5); setPx(xR, y, 2);
      setPx(xR + dxS, y + dyS, 2);
    }
    // Small door handle strip on right glass door edge
    for (let y = 32; y <= 37; y++) {
      setPx(xR - 3, y, 3);
      setPx(xR - 2, y, 4);
    }

    // 5. Sleek dark charcoal top cap & bottom plinth base
    // Top cap
    for (let d = 0; d <= dxS; d++) {
      const sy = yT - 1 + Math.round((d / dxS) * dyS);
      for (let x = xL + d; x <= xR + d; x++) {
        setPx(x, sy, d === 0 || d === dxS ? 4 : 3);
      }
    }
    fillRect(xL, yT - 1, xR, yT + 2, 3);
    for (let x = xL; x <= xR; x++) { setPx(x, yT - 1, 4); setPx(x, yT + 2, 2); }

    // Bottom plinth
    for (let d = 0; d <= dxS; d++) {
      const sy = yB + Math.round((d / dxS) * dyS);
      for (let y = 0; y <= 3; y++) setPx(xR + d, sy + y, d >= dxS - 1 ? 2 : 3);
    }
    fillRect(xL, yB, xR, yB + 3, 3);
    for (let x = xL; x <= xR; x++) { setPx(x, yB, 4); setPx(x, yB + 3, 2); }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return displaycase_16bit;
},
function(){
const pegboard_16bit = (() => {
  // 有孔ボード　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 24, 22],     // 1: dark warm espresso outline
    [122, 74, 34],    // 2: birch wood deep shadow / side
    [186, 126, 68],   // 3: birch wood mid
    [226, 174, 108],  // 4: birch wood bright face
    [248, 212, 152],  // 5: birch highlight bevel
    [62, 42, 28],     // 6: crisp peg hole dark recess
    // Silver metal hooks & brackets
    [76, 92, 118],    // 7: silver deep shadow
    [148, 168, 198],  // 8: silver mid
    [214, 228, 246],  // 9: silver bright
    [255, 255, 255],  // 10: metallic crisp glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawHook(hx, hy, sway, glint) {
    // Mounting silver collar base pegged into board hole
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        setPx(hx + dx, hy + dy, dx < 0 || dy < 0 ? 9 : 7);
      }
    }
    // Swinging J-shaped silver hook!
    const len = 10;
    const tipX = hx + Math.sin(sway) * len;
    const tipY = hy + 1 + Math.cos(sway) * len;
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const px = hx + (tipX - hx) * u;
      const py = hy + 1 + (tipY - (hy + 1)) * u;
      setPx(px, py, glint && i > 4 && i < 10 ? 10 : 8);
      setPx(px + 1, py, 7);
    }
    // Upward curved hook tip
    for (let a = 0; a <= Math.PI * 0.9; a += 0.25) {
      const cx = tipX + 2.6 + Math.cos(Math.PI - a) * 2.6;
      const cy = tipY - 0.5 + Math.sin(a) * 2.8;
      setPx(cx, cy, (glint && a > 1.0 && a < 2.1) ? 10 : 9);
      setPx(cx, cy + 1, 7);
    }
    if (glint) {
      setPx(tipX + 4, tipY + 1, 10);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const xL = 9, xR = 56, yT = 10, yB = 56;

    // 1. Thick right & bottom wood edge bevel (3D pegboard panel thickness)
    for (let y = yT + 2; y <= yB + 2; y++) {
      setPx(xR + 1, y, 2);
      setPx(xR + 2, y, 2);
    }
    for (let x = xL + 2; x <= xR + 2; x++) {
      setPx(x, yB + 1, 2);
      setPx(x, yB + 2, 2);
    }

    // 2. Light birch wood rounded rectangular panel face
    for (let y = yT; y <= yB; y++) {
      for (let x = xL; x <= xR; x++) {
        const corner =
          (x === xL && (y === yT || y === yB)) ||
          (x === xR && (y === yT || y === yB));
        if (corner) continue;

        let c = 4;
        const grain = Math.sin((x - xL) * 0.45 + Math.sin((y - yT) * 0.14) * 1.4);
        if (x === xL || y === yT) c = 5;
        else if (x === xR || y === yB) c = 3;
        else if (grain < -0.55) c = 3;
        else if (grain > 0.65 && x < 42) c = 5;
        setPx(x, y, c);
      }
    }

    // 3. Regular evenly spaced peg holes!
    for (let py = yT + 6; py <= yB - 6; py += 7) {
      for (let px = xL + 6; px <= xR - 6; px += 7) {
        // Subtle 2x2 rounded circular hole
        setPx(px, py, 6);
        setPx(px + 1, py, 6);
        setPx(px, py + 1, 6);
        setPx(px + 1, py + 1, 6);
        // Bottom bevel highlight inside hole catching top-left light
        setPx(px, py + 2, 5);
        setPx(px + 1, py + 2, 5);
      }
    }

    // 4. Two hanging silver metal hooks swinging gently with glint!
    const swayL = Math.sin(ph) * 0.16;
    const swayR = Math.sin(ph - 1.1) * 0.16;
    const glintL = Math.sin(ph + 0.5) > 0.58;
    const glintR = Math.sin(ph - 1.6) > 0.58;
    drawHook(21.5, 22.5, swayL, glintL);
    drawHook(42.5, 22.5, swayR, glintR);

    // 5. Small matching birch wooden mini ledge shelf mounted on lower center
    const sx0 = 18, sx1 = 48, sy = 42;
    // Two little silver L-brackets supporting shelf
    for (const bx of [22, 43]) {
      for (let j = 0; j <= 6; j++) {
        setPx(bx, sy + 2 + j, 8);
        setPx(bx + 1, sy + 2 + j, 7);
      }
      setPx(bx + 2, sy + 3, 7);
      setPx(bx - 1, sy + 3, 9);
    }
    // Mini shelf top lip & thick front face
    for (let x = sx0; x <= sx1; x++) {
      setPx(x, sy - 2, 5);
      setPx(x, sy - 1, 5);
      setPx(x, sy, 4);
      setPx(x, sy + 1, 3);
      setPx(x, sy + 2, 2);
    }
    // Subtle dark shadow cast under mini shelf onto pegboard
    for (let x = sx0 + 1; x <= sx1; x++) {
      if (grid[(sy + 3) * S + x] === 4) setPx(x, sy + 3, 3);
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pegboard_16bit;
},
function(){
const shoerack_16bit = (() => {
  // 靴箱　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 22, 18],     // 1: dark warm espresso outline
    [104, 58, 26],    // 2: light oak deep shadow
    [164, 102, 48],   // 3: light oak mid
    [216, 152, 82],   // 4: light oak bright face
    [244, 202, 134],  // 5: oak top bevel highlight
    [48, 30, 22],     // 6: dark interior cavity
    [186, 202, 224],  // 7: small silver handle bright
    [98, 114, 138],   // 8: silver handle shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function fillRect(x0, y0, x1, y1, c) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) setPx(x, y, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Right door swings gently open toward viewer (0 -> 0.92 -> 0), frame 0 cracked ajar!
    const open = (0.5 - 0.5 * Math.cos(ph - 1.35)) * 0.92;

    const xL = 9, xR = 52, yT = 18, yB = 51;
    const dxS = 8, dyS = -5;

    // 1. Recessed wooden plinth base at bottom
    fillRect(xL + 2, yB, xR - 1, yB + 4, 2);
    for (let d = 1; d <= dxS; d++) {
      const sy = yB + Math.round((d / dxS) * dyS);
      for (let j = 0; j <= 3; j++) setPx(xR - 1 + d, sy + j, 2);
    }

    // 2. Right side panel (light oak 3/4 perspective)
    for (let y = yT; y <= yB; y++) {
      for (let d = 1; d <= dxS; d++) {
        const sy = y + Math.round((d / dxS) * dyS);
        setPx(xR + d, sy, d >= dxS - 1 || y > yB - 3 ? 2 : 3);
      }
    }

    // 3. Top flat overhanging wooden slab
    for (let d = 0; d <= dxS + 1; d++) {
      const sy = yT - 1 + Math.round((d / dxS) * dyS);
      for (let x = xL - 1 + d; x <= xR + 1 + d; x++) {
        setPx(x, sy, d === 0 || d === dxS + 1 ? 5 : 4);
      }
    }

    // 4. Main cabinet front shell
    fillRect(xL, yT, xR, yB, 3);
    for (let x = xL - 1; x <= xR + 1; x++) {
      setPx(x, yT - 1, 5); setPx(x, yT, 4); setPx(x, yT + 1, 2);
      if (x >= xL && x <= xR) setPx(x, yB, 2);
    }
    for (let y = yT; y <= yB; y++) { setPx(xL, y, 4); setPx(xR, y, 2); setPx(xR + 1, y, 1); }

    // 5. Left hinged wooden door (closed) with small silver pull handle
    fillRect(12, 21, 29, 48, 4);
    for (let x = 12; x <= 29; x++) { setPx(x, 21, 5); setPx(x, 48, 2); }
    for (let y = 21; y <= 48; y++) { setPx(12, y, 5); setPx(29, y, 2); setPx(30, y, 1); }
    // Subtle recessed vertical shaker grain panel
    for (let y = 24; y <= 45; y++) { setPx(15, y, 3); setPx(26, y, 3); }
    // Silver handle on inner right edge
    fillRect(26, 32, 27, 36, 7);
    setPx(27, 36, 8);

    // 6. Right interior cavity revealing 2 neat horizontal shelves!
    const ix0 = 31, ix1 = 49, iy0 = 21, iy1 = 48;
    fillRect(ix0, iy0, ix1, iy1, 6);
    for (const sy of [30, 39]) {
      fillRect(ix0, sy, ix1, sy + 1, 3);
      for (let x = ix0; x <= ix1; x++) { setPx(x, sy, 4); setPx(x, sy + 1, 2); }
    }

    // 7. Right hinged wooden door swinging smoothly open from right hinge (x = 49)!
    const hingeX = 49;
    const doorW = 18;
    const swingW = Math.round(doorW * Math.cos(open * 0.92));
    const projY = Math.round(Math.sin(open * 0.92) * 7.5);
    const doorEdgeX = hingeX - swingW;

    for (let i = 0; i <= swingW; i++) {
      const u = swingW > 0 ? i / swingW : 0; // 0 = outer free edge -> 1 = hinge
      const x = doorEdgeX + i;
      const yShift = Math.round((1 - u) * projY);
      const y0 = iy0 + yShift;
      const y1 = iy1 + yShift;
      for (let y = y0; y <= y1; y++) {
        let c = 4;
        if (y === y0) c = 5;
        else if (y === y1) c = 2;
        else if (i === 0) c = 5;
        else if (i === swingW) c = 2;
        else if (open > 0.25) c = (u < 0.45) ? 5 : 4; // catches bright light while swinging!
        // Dark border framing swung-open door
        if (open > 0.1 && (y === y0 - 1 || y === y1 + 1)) c = 1;
        setPx(x, y, c);
      }
      if (open > 0.08) {
        setPx(x, y0 - 1, 1);
        setPx(x, y1 + 1, 1);
      }
    }
    // Crisp door thickness edge on swinging left free edge
    if (open > 0.12) {
      for (let y = iy0 + projY; y <= iy1 + projY; y++) {
        setPx(doorEdgeX - 1, y, 2);
        setPx(doorEdgeX - 2, y, 1);
      }
    }
    // Small silver handle attached near free edge of right door
    if (swingW >= 6) {
      const hx = doorEdgeX + 2;
      const hy = 32 + Math.round(projY * 0.85);
      fillRect(hx, hy, hx + 1, hy + 4, 7);
      setPx(hx + 1, hy + 4, 8);
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shoerack_16bit;
},
function(){
const clothesrack_16bit = (() => {
  // ハンガーラック　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 20, 30],     // 1: dark outline
    [38, 42, 56],     // 2: matte black iron pipe shadow
    [68, 76, 98],     // 3: iron pipe mid
    [114, 126, 152],  // 4: iron pipe highlight
    // Warm wooden hanger bodies
    [122, 66, 30],    // 5: wood hanger shadow
    [188, 118, 58],   // 6: wood hanger mid
    [234, 174, 102],  // 7: wood hanger highlight
    // Silver hanger hooks / wheel hubs
    [156, 174, 202],  // 8: silver mid
    [232, 242, 255],  // 9: silver glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawLine(x0, y0, x1, y1, c, thick) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      setPx(px, py, c);
      if (thick) setPx(px + 1, py, 2);
    }
  }

  function drawCaster(cx, cy) {
    for (let dy = -2.2; dy <= 2.2; dy += 0.5) {
      for (let dx = -2.2; dx <= 2.2; dx += 0.5) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.1) {
          setPx(cx + dx, cy + dy, d < 0.85 ? 8 : (dy > 0.5 ? 2 : 3));
        }
      }
    }
    setPx(cx, cy - 2.5, 4);
  }

  function drawHanger(hx, hy, sway) {
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const rx = (lx, ly) => hx + lx * ca - ly * sa;
    const ry = (lx, ly) => hy + lx * sa + ly * ca;

    // Curved silver hook hooked onto horizontal top bar
    setPx(hx, hy - 1.5, 9);
    setPx(hx + 1, hy - 1.0, 8);
    setPx(rx(0, 1.5), ry(0, 1.5), 8);
    setPx(rx(0, 3.0), ry(0, 3.0), 8);
    setPx(rx(0, 4.5), ry(0, 4.5), 8);

    // Classic triangular empty wooden hanger shoulders + bottom crossbar
    const yApex = 5.5, yEnd = 12.0, hw = 8.5;
    drawLine(rx(0, yApex), ry(0, yApex), rx(-hw, yEnd), ry(-hw, yEnd), 7, true);
    drawLine(rx(0, yApex), ry(0, yApex), rx(hw, yEnd), ry(hw, yEnd), 6, true);
    drawLine(rx(-hw, yEnd), ry(-hw, yEnd), rx(hw, yEnd), ry(hw, yEnd), 5, false);
    // Tiny wood neck boss
    setPx(rx(0, yApex), ry(0, yApex), 6);
    setPx(rx(-1, yApex + 1), ry(-1, yApex + 1), 7);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Four rolling caster wheels at base corners
    drawCaster(15, 60);
    drawCaster(23, 55);
    drawCaster(50, 55);
    drawCaster(57, 60);

    // 1. Back black iron pipe uprights (3/4 perspective)
    drawLine(23, 14, 23, 55, 2, true);
    drawLine(50, 14, 50, 55, 2, true);

    // 2. Lower wire mesh grid shelf (3/4 perspective)
    for (let i = 0; i <= 5; i++) {
      const u = i / 5;
      const yBack = 51, yFront = 56;
      const xB = 22 + u * 29;
      const xF = 14 + u * 43;
      drawLine(xB, yBack, xF, yFront, i % 2 === 0 ? 3 : 2, false);
    }
    for (let j = 0; j <= 3; j++) {
      const v = j / 3;
      const y = 51 + v * 5;
      const xL = 22 - v * 8;
      const xR = 51 + v * 6;
      drawLine(xL, y, xR, y, j === 3 ? 3 : 2, false);
    }

    // 3. Two empty wooden hangers swinging gently side-to-side!
    const swayL = Math.sin(ph) * 0.19;
    const swayR = Math.sin(ph - 0.85) * 0.19;
    drawHanger(27.5, 13.5, swayL);
    drawHanger(44.5, 13.5, swayR);

    // 4. Front black iron frame uprights + top horizontal hanging bar
    drawLine(14, 15, 14, 57, 3, true);
    drawLine(57, 15, 57, 57, 3, true);
    // Side pipe connectors
    drawLine(14, 57, 23, 52, 3, true);
    drawLine(57, 57, 50, 52, 3, true);
    // Top side crossbar & gleaming top garment bar
    drawLine(14, 15, 23, 12, 4, true);
    drawLine(57, 15, 50, 12, 4, true);
    // Main top hanging rod
    for (let x = 14; x <= 57; x++) {
      setPx(x, 12, 4);
      setPx(x, 13, 3);
      setPx(x, 14, 2);
    }
    // Pipe end cap finials sticking slightly outward
    for (const ex of [12, 13, 58, 59]) {
      setPx(ex, 12, 4);
      setPx(ex, 13, 3);
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clothesrack_16bit;
},
function(){
const stoolottoman_16bit = (() => {
  // オットマン　12fps・48コマ
  const S = 64, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 24],     // 1: dark forest-charcoal outline
    // Deep green velvet/woven fabric cushion
    [16, 56, 38],     // 2: deep emerald shadow / dimple
    [28, 92, 62],     // 3: emerald mid shadow
    [48, 134, 88],    // 4: rich forest green mid
    [82, 174, 118],   // 5: velvet lit ridge
    [136, 214, 158],  // 6: soft velvet sheen
    // Short honey-walnut wooden legs
    [88, 48, 22],     // 7: wood leg shadow
    [146, 86, 40],    // 8: wood leg mid
    [204, 136, 66],   // 9: wood leg highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawLeg(x0, y0, dx, len, back) {
    for (let j = 0; j <= len; j++) {
      const u = j / len;
      const hw = 2.6 - u * 0.9;
      const lx = x0 + dx * u;
      for (let i = -hw; i <= hw; i += 0.5) {
        let c = back ? 7 : 8;
        if (!back && i < -hw * 0.25) c = 9;
        else if (i > hw * 0.35) c = 7;
        setPx(lx + i, y0 + j, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Gentle cushion breathing / center button dip!
    const sink = 0.5 - 0.5 * Math.cos(ph);

    // 1. Four short sturdy angled wooden legs
    drawLeg(18, 41, -2.0, 12, true);
    drawLeg(45, 41, 2.0, 12, true);
    drawLeg(14, 44, -2.5, 13, false);
    drawLeg(49, 44, 2.5, 13, false);

    // 2. Square tufted deep-green ottoman body (compact low footstool proportions!)
    // Front/side plump upholstered skirt (y = 33 .. 46)
    for (let y = 33; y <= 46; y++) {
      const v = (y - 33) / 13;
      const bulge = Math.sin(v * Math.PI) * (1.2 + sink * 1.0);
      const hw = 22.0 + bulge;
      for (let x = Math.round(31.5 - hw); x <= Math.round(31.5 + hw); x++) {
        const nx = (x - 31.5) / hw;
        if (Math.abs(nx) > 1.0) continue;
        // Rounded bottom corners
        const yBot = 44.5 - Math.pow(Math.max(0, Math.abs(nx) - 0.78) * 4.5, 2) * 1.4;
        if (y > yBot) continue;

        let c = 3;
        if (v > 0.78) c = 2;
        else if (nx > 0.32) c = 2;
        else if (nx < -0.35 && v < 0.65) c = 4;
        // Woven cloth texture
        if (((x + y) % 3 === 0) && c === 4 && (x % 2 === 0)) c = 5;
        if (((x + y) % 3 === 1) && c === 3) c = 2;
        // Subtle lower wooden base trim bar
        if (y >= yBot - 1.5 && Math.abs(nx) < 0.92) c = 7;
        setPx(x, y, c);
      }
    }

    // 3. Top diamond/rounded tufted seat cushion with sunken center button!
    const topCy = 29.0 + sink * 0.8;
    const rx = 23.2 + sink * 0.8;
    const ry = 8.8;
    for (let y = 14; y <= 38; y++) {
      for (let x = 6; x <= 57; x++) {
        // Superellipse square-rounded cushion contour
        const nx = (x - 31.5) / rx;
        const ny = (y - topCy) / ry;
        const sd = Math.pow(Math.abs(nx), 2.8) + Math.pow(Math.abs(ny), 2.8);
        if (sd > 1.0) continue;

        // Sunken dip strictly around center tufted button!
        const distC = Math.hypot(nx, ny * 1.15);
        const dimple = Math.exp(-distC * distC * 14.0) * (0.35 + sink * 0.45);
        const py = y + dimple * 2.4;

        let c = 4;
        // Velvet ridge highlights around pillowy tufted lobes
        if (dimple > 0.42) c = 2;
        else if (dimple > 0.22) c = 3;
        else if (nx < -0.18 && ny < 0.25 && sd < 0.78) c = 5;
        else if (ny > 0.52 || nx > 0.55) c = 3;
        else if (ny < -0.52 && nx < 0.1) c = 6;

        // 4 diagonal tufted fabric creases radiating out from the center button!
        const diag1 = Math.abs(Math.abs(nx) - Math.abs(ny) * 1.1);
        if (diag1 < 0.08 && distC > 0.14 && distC < 0.78) {
          c = (nx < 0 && ny < 0) ? 3 : 2;
        }
        // Subtle velvet fabric weave pulse breathing
        if (((x * 3 + y * 5) % 11 === 0) && c === 4 && sink > 0.4) c = 5;

        setPx(x, py, c);
      }
    }

    // Center dark tufted fabric button (sinks down slightly with breath!)
    const btnY = topCy + 0.8 + sink * 3.2;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2.2; dx <= 2.2; dx += 0.5) {
        if ((dx * dx) / 5.0 + (dy * dy) / 3.5 <= 1.0) {
          setPx(31.5 + dx, btnY + dy, (dx < 0 && dy < 0) ? 4 : 1);
        }
      }
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stoolottoman_16bit;
}
]);
