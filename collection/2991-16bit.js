window.pixelBatch("2991-16bit",[
function(){
const boardgame_16bit = (() => {
  // ボードゲーム盤　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 34],      // 1: dark outline
    [116, 72, 40],     // 2: board wooden rim deep
    [176, 120, 68],    // 3: rim mid
    [226, 178, 118],   // 4: rim top / inner cream
    [248, 238, 212],   // 5: center cream board
    [222, 54, 62],     // 6: red tile
    [252, 116, 108],   // 7: red bright / piece hi
    [152, 24, 38],     // 8: red deep shade
    [244, 198, 42],    // 9: yellow tile
    [42, 146, 232],    // 10: blue tile
    [126, 208, 255],   // 11: blue piece hi
    [20, 74, 148],     // 12: blue deep shade
    [48, 184, 92],     // 13: green tile
    [206, 194, 166],   // 14: inner board crease / decor
    [255, 255, 255],   // 15: pure white piece glint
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

  // Oblique diamond board mapping (u,v in [0..5] grid cells -> screen coords)
  const cx = 36, cy = 34;
  const hw = 25, hh = 15;
  function toScreen(u, v) {
    // u, v in -2.5..2.5
    const sx = cx + (u - v) * (hw / 5.0) * 1.05;
    const sy = cy + (u + v) * (hh / 5.0) * 1.08;
    return [sx, sy];
  }

  const tileColors = [6, 9, 10, 13]; // red, yellow, blue, green

  function drawPiece(sx, sy, isRed) {
    const px = Math.round(sx), py = Math.round(sy);
    const dk = isRed ? 8 : 12, mid = isRed ? 6 : 10, hi = isRed ? 7 : 11;
    // Small base disc + cone body + round pawn head
    for (let dx = -3; dx <= 3; dx++) setPx(px + dx, py + 1, dk);
    for (let dx = -3; dx <= 3; dx++) setPx(px + dx, py, dx < 0 ? hi : dx > 1 ? dk : mid);
    for (let y = -4; y <= -1; y++) {
      const r = y === -4 ? 1 : 2;
      for (let dx = -r; dx <= r; dx++) setPx(px + dx, py + y, dx < 0 ? hi : dx > 0 ? dk : mid);
    }
    for (let dy = -9; dy <= -5; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && (dy === -9 || dy === -5)) continue;
        setPx(px + dx, py + dy, dx < 0 && dy < -6 ? hi : dx > 1 || dy === -5 ? dk : mid);
      }
    }
    setPx(px - 1, py - 8, 15);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Draw board wooden thickness base underneath oblique diamond
    for (let dy = 6; dy >= 1; dy--) {
      for (let y = 12; y <= 62; y++) {
        for (let x = 4; x <= 68; x++) {
          const nu = (x - cx) / (hw + 2);
          const nv = (y - dy - cy) / (hh + 2);
          if (Math.abs(nu) + Math.abs(nv) <= 1.0) {
            setPx(x, y, dy >= 5 ? 2 : (x < cx ? 3 : 2));
          }
        }
      }
    }

    // Draw diamond top board surface with colorful looping track tiles around perimeter!
    for (let y = 10; y <= 58; y++) {
      for (let x = 4; x <= 68; x++) {
        const ax = (x - cx) / ((hw / 5.0) * 1.05);
        const ay = (y - cy) / ((hh / 5.0) * 1.08);
        const u = (ay + ax) * 0.5;
        const v = (ay - ax) * 0.5;
        if (Math.abs(u) > 2.75 || Math.abs(v) > 2.75) continue;

        if (Math.abs(u) > 2.5 || Math.abs(v) > 2.5) {
          setPx(x, y, (u + v) > 1.5 ? 2 : 4);
          continue;
        }

        const gu = Math.floor(u + 2.5); // 0..4
        const gv = Math.floor(v + 2.5); // 0..4
        const fu = (u + 2.5) - gu;
        const fv = (v + 2.5) - gv;
        const isBorder = gu === 0 || gu === 4 || gv === 0 || gv === 4;

        if (isBorder) {
          // Grid mortar line separating square spaces
          if (fu < 0.08 || fu > 0.92 || fv < 0.08 || fv > 0.92) {
            setPx(x, y, 1);
          } else {
            // Walk clockwise index around the 16 perimeter tiles!
            let idx = 0;
            if (gv === 0) idx = gu;
            else if (gu === 4) idx = 4 + gv;
            else if (gv === 4) idx = 8 + (4 - gu);
            else idx = 12 + (4 - gv);
            let tc = tileColors[idx % 4];
            if (fu < 0.24 && fv < 0.24 && tc === 6) tc = 7;
            setPx(x, y, tc);
          }
        } else {
          // Warm cream inner courtyard panel (no text!)
          let c = 5;
          if (Math.abs(u) > 1.38 || Math.abs(v) > 1.38) c = 14;
          else if (Math.abs(u + v) < 0.25 && Math.abs(u - v) < 0.9) c = 14;
          else if (Math.abs(u - v) < 0.25 && Math.abs(u + v) < 0.9) c = 14;
          setPx(x, y, c);
        }
      }
    }

    // Blue stationary pawn on front-left track cell (gu=1, gv=4)
    const [bx, by] = toScreen(1 - 2.0, 4 - 2.0);
    drawPiece(bx, by, false);

    // Red pawn hopping happily back & forth between two neighboring front-right track tiles!
    // From (gu=3, gv=4) to (gu=4, gv=4) then back
    let hopT = 0;
    const u = t / N;
    if (u < 0.35) hopT = u / 0.35;
    else if (u < 0.50) hopT = 1.0;
    else if (u < 0.85) hopT = 1.0 - (u - 0.50) / 0.35;
    else hopT = 0.0;
    if (t === 0) hopT = 0.45; // crisp mid-air hop at frame 0!

    const hopArc = Math.sin(hopT * Math.PI) * 9.5;
    const rGu = 3.0 + hopT * 1.0;
    const rGv = 4.0;
    const [rx, ry] = toScreen(rGu - 2.0, rGv - 2.0);
    // Tiny shadow dot on track beneath airborne red pawn
    if (hopArc > 1.5) {
      for (let dx = -2; dx <= 2; dx++) setPx(Math.round(rx + dx), Math.round(ry), 14);
    }
    drawPiece(rx, ry - hopArc, true);

    flush();
    return canvas;
  };
})();
return boardgame_16bit;
},
function(){
const shogiboard_16bit = (() => {
  // 将棋盤　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 20, 14],      // 1: dark outline
    [116, 70, 28],     // 2: wood foot/side deep
    [156, 100, 42],    // 3: wood right face shade
    [194, 134, 62],    // 4: wood front face mid
    [224, 170, 92],    // 5: kaya wood top base
    [244, 202, 128],   // 6: kaya wood light grain
    [255, 232, 178],   // 7: soft sheen band
    [255, 250, 224],   // 8: bright white-warm sheen crest
    [42, 32, 24],      // 9: ink grid line / star dot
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

  function drawFoot(fx, fy) {
    // Traditional carved octagonal shogi board foot (kuchinashi pod shape)
    for (let dy = 0; dy <= 7; dy++) {
      const hw = (dy === 0 || dy === 7) ? 3 : (dy === 1 || dy === 6) ? 4 : 4;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 4;
        if (dy === 0 || dy === 7 || dx >= hw - 1) c = 2;
        else if (dx >= 1 || dy >= 5) c = 3;
        else if (dx <= -2 && dy <= 3) c = 5;
        setPx(fx + dx, fy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const shinePos = -18 + ((t * 2.2) % 86);

    // 4 carved wooden feet (back-right subtly peeking, front-left & front-right prominent)
    drawFoot(21, 51);
    drawFoot(51, 51);
    drawFoot(41, 45); // subtle rear center depth? actually use classic corner left/right perspective
    // Clear rear wrong middle foot and place back-right properly offset
    grid.fill(0);
    drawFoot(19, 53);
    drawFoot(48, 53);
    drawFoot(57, 45);

    // Thick heavy wooden kaya board body: oblique 3/4 view!
    // Front face x: 10..52, y: 31..53
    // Top receding plane slopes up-right to x: 20..62, y: 12..31
    // Right side face slopes back from front-right (52,31..53) to back-right (62,12..44)

    // 1. Thick right side slab face
    for (let dx = 0; dx <= 10; dx++) {
      const x = 52 + dx;
      const yTop = Math.round(31 - dx * 1.9);
      const yBot = Math.round(53 - dx * 1.0);
      for (let y = yTop; y <= yBot; y++) {
        let c = 3;
        if (y === yTop || y >= yBot - 1 || dx === 10) c = 2;
        else if ((x + Math.round(y * 0.4)) % 5 === 0) c = 2;
        setPx(x, y, c);
      }
    }

    // 2. Thick vertical front wood slab face (x: 10..52, y: 31..53)
    for (let y = 31; y <= 53; y++) {
      for (let x = 10; x <= 52; x++) {
        let c = 4;
        if (y === 31) c = 6; // crisp front top bevel edge
        else if (y >= 52 || x >= 51) c = 2;
        else if (x >= 47 || y >= 49) c = 3;
        // Subtle vertical wood grain rings across front end-grain slab
        const grain = Math.sin(x * 0.45 + Math.sin(y * 0.15) * 1.2);
        if (grain > 0.78 && y > 32 && y < 51) c = 3;
        setPx(x, y, c);
      }
    }

    // 3. Oblique top surface playing deck (bilinear quad interpolation)
    for (let y = 12; y <= 31; y++) {
      const v = (y - 12) / 19; // 0 (back edge) -> 1 (front edge)
      const xL = Math.round(20 - v * 10);
      const xR = Math.round(62 - v * 10);
      for (let x = xL; x <= xR; x++) {
        const u = (x - xL) / Math.max(1, xR - xL);
        let c = 5;
        // Subtle longitudinal kaya wood grain texture
        const grain = Math.sin(u * 38.0 + Math.sin(v * 6.0) * 1.4);
        if (grain > 0.70) c = 6;
        else if (grain < -0.78) c = 4;

        // Crisp black stylized shogi grid lines (7x7 spaced cleanly so warm kaya squares shine!)
        const bu = (u - 0.08) / 0.84;
        const bv = (v - 0.10) / 0.80;
        if (bu >= -0.02 && bu <= 1.02 && bv >= -0.02 && bv <= 1.02) {
          const nearCol = Math.abs((bu * 6) - Math.round(bu * 6)) < 0.095;
          const nearRow = Math.abs((bv * 6) - Math.round(bv * 6)) < 0.115;
          if (nearCol && bv >= 0 && bv <= 1) c = 9;
          if (nearRow && bu >= 0 && bu <= 1) c = 9;

          // 4 traditional star points (hoshi) at intersections (2,2), (4,2), (2,4), (4,4)
          for (const [su, sv] of [[2 / 6, 2 / 6], [4 / 6, 2 / 6], [2 / 6, 4 / 6], [4 / 6, 4 / 6]]) {
            if (Math.hypot((bu - su) * 6, (bv - sv) * 6) < 0.28) c = 9;
          }
        }

        // Gentle pale white sheen gliding slowly diagonally across wooden top
        const sd = (x + y * 1.1) - shinePos;
        if (sd >= -2.2 && sd <= 2.2) c = (c === 9) ? 2 : 8;
        else if (sd > 2.2 && sd <= 6.0 && c !== 9) c = 7;

        setPx(x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return shogiboard_16bit;
},
function(){
const goboard_16bit = (() => {
  // 碁盤と碁石　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 14],      // 1: dark outline
    [136, 86, 40],     // 2: wood side deep
    [186, 130, 66],    // 3: wood side mid
    [226, 178, 106],   // 4: wood top base
    [244, 208, 142],   // 5: wood grain light
    [48, 36, 26],      // 6: grid line ink
    [28, 32, 46],      // 7: black stone deep
    [62, 68, 92],      // 8: black stone mid
    [126, 136, 166],   // 9: black stone glint
    [176, 190, 218],   // 10: white stone shadow
    [224, 232, 246],   // 11: white stone mid
    [255, 255, 255],   // 12: pure white stone top
    [168, 120, 58],    // 13: cast shadow on wood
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

  function drawStone(cx, cy, isWhite, liftY) {
    const sy = Math.round(cy - liftY);
    const sx = Math.round(cx);
    // Tiny soft shadow on board underneath lifted stone
    if (liftY > 0.5) {
      const sr = Math.max(1.8, 3.8 - liftY * 0.14);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx / sr, dy / (sr * 0.6)) <= 1.0) setPx(sx + dx, Math.round(cy) + dy + 1, 13);
        }
      }
    } else {
      // Ground contact crescent shadow on wood
      for (let dx = -2; dx <= 4; dx++) setPx(sx + dx, Math.round(cy) + 3, 13);
    }

    // Smooth glossy elliptical Go stone (double-convex clam shell look)
    const rx = 4.2, ry = 3.2;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        let c;
        if (isWhite) {
          c = (dy > 1.2 || dx > 2.2) ? 10 : (dx < -0.5 && dy < -0.5) ? 12 : 11;
          if (d > 0.82 && dy > 0) c = 10;
        } else {
          c = (dx < -1.0 && dy < -0.8) ? 9 : (dx < 0.5 && dy < 0.8) ? 8 : 7;
          if (dx === -2 && dy === -1) c = 12;
        }
        setPx(sx + dx, sy + dy, c);
      }
    }
  }

  // Static stones seated nicely around middle of 7x7 visible grid
  const staticStones = [
    [2, 2, false], [3, 2, true], [4, 2, false],
    [2, 3, true],  [3, 3, false],
    [4, 4, true],  [2, 4, false],
    [3, 4, false], [4, 3, true]
  ];

  // Grid mapping function matching oblique wooden Go board
  function gridPos(gx, gy) {
    const bu = gx / 6;
    const bv = gy / 6;
    const u = 0.12 + bu * 0.76;
    const v = 0.14 + bv * 0.72;
    const y = 20 + v * 28;
    const xL = 17 - v * 9;
    const xR = 63 - v * 9;
    const x = xL + u * (xR - xL);
    return [x, y];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Oblique thick wooden board right side face
    for (let dx = 0; dx <= 9; dx++) {
      const x = 54 + dx;
      const yTop = Math.round(48 - dx * 3.1);
      const yBot = Math.round(58 - dx * 2.8);
      for (let y = yTop; y <= yBot; y++) {
        setPx(x, y, dx >= 8 || y === yBot ? 2 : 3);
      }
    }
    // Front wooden board slab thickness
    for (let y = 48; y <= 58; y++) {
      for (let x = 8; x <= 54; x++) {
        let c = 3;
        if (y === 48) c = 5;
        else if (y >= 57 || x >= 53) c = 2;
        else if ((x + y) % 7 === 0) c = 2;
        setPx(x, y, c);
      }
    }

    // Top bright wooden Go grid face (y: 20..48)
    for (let y = 20; y <= 48; y++) {
      const v = (y - 20) / 28;
      const xL = Math.round(17 - v * 9);
      const xR = Math.round(63 - v * 9);
      for (let x = xL; x <= xR; x++) {
        const u = (x - xL) / Math.max(1, xR - xL);
        let c = 4;
        if (Math.sin(u * 26.0 + Math.sin(v * 5.0)) > 0.72) c = 5;

        const bu = (u - 0.12) / 0.76;
        const bv = (v - 0.14) / 0.72;
        if (bu >= -0.02 && bu <= 1.02 && bv >= -0.02 && bv <= 1.02) {
          const nearC = Math.abs((bu * 6) - Math.round(bu * 6)) < 0.11;
          const nearR = Math.abs((bv * 6) - Math.round(bv * 6)) < 0.13;
          if ((nearC && bv >= 0 && bv <= 1) || (nearR && bu >= 0 && bu <= 1)) {
            c = 6;
          }
          // Center star point (3,3) + corners
          for (const [hx, hy] of [[1 / 6, 1 / 6], [5 / 6, 1 / 6], [3 / 6, 3 / 6], [1 / 6, 5 / 6], [5 / 6, 5 / 6]]) {
            if (Math.hypot((bu - hx) * 6, (bv - hy) * 6) < 0.25) c = 6;
          }
        }
        setPx(x, y, c);
      }
    }

    // Draw existing black & white Go stones sorted back-to-front
    for (const [gx, gy, isW] of staticStones) {
      const [sx, sy] = gridPos(gx, gy);
      drawStone(sx, sy, isW, 0);
    }

    // Animated new white Go stone descending softly onto intersection (5, 2) then vanishing!
    const [nx, ny] = gridPos(5, 2);
    if (t >= 0 && t < 38) {
      if (t < 14) {
        const u = t / 14;
        const lift = (1 - u * u) * 18;
        drawStone(nx, ny, true, lift);
      } else if (t < 30) {
        drawStone(nx, ny, true, 0);
        // Subtle crisp placement twinkle right upon landing
        if (t < 19) {
          setPx(Math.round(nx) - 6, Math.round(ny) - 2, 12);
          setPx(Math.round(nx) + 6, Math.round(ny) - 2, 12);
        }
      } else if (t < 38) {
        // Gentle vanishing puff fade (opaque dither)
        const step = t - 30;
        if (step < 5) {
          for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -4; dx <= 4; dx++) {
              if (((dx + dy) & 1) === 0 && Math.hypot(dx / 4, dy / 3) <= 1.0 - step * 0.14) {
                setPx(Math.round(nx + dx), Math.round(ny + dy), 12);
              }
            }
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return goboard_16bit;
},
function(){
const playingcards_16bit = (() => {
  // トランプの束　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 32],      // 1: dark outline
    [138, 22, 42],     // 2: red card back deep
    [212, 38, 56],     // 3: red card back bright
    [252, 118, 120],   // 4: red pattern light
    [186, 198, 224],   // 5: white card border shade
    [226, 234, 246],   // 6: white card mid
    [255, 255, 255],   // 7: pure white card face
    [26, 26, 40],      // 8: spade black core
    [68, 74, 98],      // 9: spade subtle sheen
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

  function inSpade(lx, ly) {
    // Crisp large central black spade pip (tip up at ly=-6, bottom stem at ly=+8)
    const x = Math.abs(lx);
    if (ly >= -7.5 && ly <= 3.0) {
      const u = (ly + 7.5) / 10.5;
      if (u < 0.68) {
        return x <= Math.sin((u / 0.68) * Math.PI * 0.5) * 6.8 + 0.3;
      } else {
        const dLobe = Math.hypot(x - 3.0, ly - 0.5);
        return dLobe <= 3.5;
      }
    }
    if (ly > 2.5 && ly <= 8.0) {
      const stemW = 1.0 + Math.pow((ly - 2.5) / 5.5, 1.4) * 2.8;
      return x <= stemW;
    }
    return false;
  }

  function drawCard(pivX, pivY, ang, isFront) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const hw = 12.2, hh = 18.8;

    // Slight dark separator border around overlapping fanned cards
    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA + 22.0; // pivot at bottom edge!
        const rx = Math.max(0, Math.abs(lx) - (hw - 2.5));
        const ry = Math.max(0, Math.abs(ly) - (hh - 2.5));
        const rd = Math.hypot(rx, ry);
        if (rd > 3.2) continue;
        if (rd > 2.3) {
          setPx(sx, sy, 1); // crisp black outline separating overlapping fanned cards!
          continue;
        }

        let c = 7;
        if (!isFront) {
          // Red diamond-lattice card back
          if (Math.abs(lx) > hw - 2.6 || Math.abs(ly) > hh - 2.6) {
            c = lx > hw - 3.8 || ly > hh - 3.8 ? 5 : 7;
          } else {
            const p1 = Math.abs(((lx + ly + 60) % 5) - 2.5);
            const p2 = Math.abs(((lx - ly + 60) % 5) - 2.5);
            if (p1 < 0.7 || p2 < 0.7) c = 7;
            else if (p1 < 1.3 && p2 < 1.3) c = 4;
            else c = (lx > 5 || ly > 8) ? 2 : 3;
          }
        } else {
          // White front card displaying bold black Spade (no numbers/letters!)
          c = (lx > hw - 2.5 || ly > hh - 2.5) ? 6 : 7;
          if (Math.abs(lx) > hw - 1.2 || Math.abs(ly) > hh - 1.2) c = 5;
          if (inSpade(lx, ly)) {
            c = (lx < -1 && ly < -1) ? 9 : 8;
          }
          // Tiny corner mini-spade icons (symbol only, no numbers/letters)
          if (inSpade((lx + 9.2) * 2.4, (ly + 14.5) * 2.4)) c = 8;
          if (inSpade((lx - 9.2) * 2.4, (14.5 - ly) * 2.4)) c = 8;
        }
        setPx(sx, sy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Smooth fan expand & close cycle
    const phase = (t / N) * Math.PI * 2;
    const spread = 0.5 + 0.5 * Math.cos(phase); // wide open at frame 0!
    const baseStep = 0.20 + spread * 0.11; // angle between cards in fan
    const pivX = 35, pivY = 56;

    // 4 cards fanned: 3 red lattice backs on left + 1 crisp white front spade card on right!
    for (let i = 0; i < 4; i++) {
      const ang = (i - 1.7) * baseStep;
      drawCard(pivX + (i - 1.5) * 1.2, pivY, ang, i === 3);
    }

    flush();
    return canvas;
  };
})();
return playingcards_16bit;
},
function(){
const roulettewheel_16bit = (() => {
  // カジノルーレット　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 16, 20],      // 1: dark outline
    [68, 34, 22],      // 2: mahogany rim deep
    [118, 62, 34],     // 3: mahogany rim mid
    [168, 96, 52],     // 4: mahogany rim bright
    [32, 34, 48],      // 5: black pocket
    [188, 32, 46],     // 6: red pocket
    [238, 68, 72],     // 7: red pocket bright
    [26, 134, 72],     // 8: green single zero slot (no digits)
    [136, 86, 22],     // 9: gold turret deep
    [214, 154, 34],    // 10: gold turret mid
    [252, 212, 74],    // 11: gold turret bright
    [255, 244, 178],   // 12: gold glint
    [214, 224, 242],   // 13: ball shade / fret silver
    [255, 255, 255],   // 14: pure white ball core / glint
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
    grid.fill(0);

    const cx = 36, cy = 36;
    const wheelAng = (t / N) * Math.PI * 2;          // wheel spins clockwise
    const ballAng = -(t / N) * Math.PI * 2 * 2.0;    // ivory ball races counter-clockwise!
    const glintAng = (t / N) * Math.PI * 2;

    for (let y = 4; y <= 68; y++) {
      for (let x = 4; x <= 68; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 30.2) continue;

        let ang = Math.atan2(dy, dx);
        if (ang < 0) ang += Math.PI * 2;

        // Rotating sector index for red/black pockets (16 crisp readable pockets + 1 green)
        const rotAng = ((ang - wheelAng) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const sect = Math.floor(rotAng / (Math.PI / 8));
        const sectFrac = (rotAng % (Math.PI / 8)) / (Math.PI / 8);

        let c = 3;
        // 1. Dark mahogany outer bowl rim (r: 23.0..30.2)
        if (r >= 24.8) {
          c = (dx + dy < -8) ? 4 : (dx + dy > 10) ? 2 : 3;
          if (r > 29.0) c = 2;
          // Shiny gold outer inner bevel lip
          if (r < 25.9) c = (dx + dy < 0) ? 11 : 9;
        }
        // 2. Concave ball track channel where white ball zips (r: 20.5..24.8)
        else if (r >= 20.5) {
          c = (dx + dy < 0) ? 2 : 3;
          if (Math.abs(r - 22.8) < 0.7 && (dx + dy > 0)) c = 4;
        }
        // 3. Spinning red & black (plus one green) pocket ring (r: 13.0..20.5)
        else if (r >= 13.0) {
          if (sectFrac < 0.11 || sectFrac > 0.89) {
            c = 10; // crisp thin gold dividers between pockets
          } else if (sect === 0) {
            c = 8; // classic green pocket (no numbers!)
          } else {
            c = (sect % 2 === 1) ? (r > 17.5 ? 7 : 6) : 5;
          }
          // Thin brass fret ring borders around pocket band
          if (r > 19.6 || r < 14.0) c = (dx + dy < 0) ? 11 : 9;
        }
        // 4. Inner rotating wooden cone slope (r: 7.0..13.0)
        else if (r >= 7.0) {
          c = (dx + dy < 0) ? 4 : (dx + dy > 6) ? 2 : 3;
          // Rotating wood sheen spokes hint
          if (sectFrac < 0.12) c = 2;
        }
        // 5. Golden central turret cross spinner! (r < 7.0)
        else {
          c = (dx + dy < 0) ? 11 : 9;
          if (r < 3.2) c = (dx < 0 && dy < 0) ? 12 : 10;
        }

        // Cross arms extending cleanly from golden central turret hub
        if (r >= 2.0 && r <= 12.6) {
          const armAng = ((rotAng + Math.PI / 8) % (Math.PI / 2));
          if (Math.abs(armAng - Math.PI / 4) < 0.13) {
            const onLight = Math.cos(ang - glintAng) > 0.45;
            c = onLight ? 12 : (r > 10.5 ? 11 : 10);
          }
          // 4 golden finial ball knobs on tips of cross turret!
          for (let k = 0; k < 4; k++) {
            const ka = wheelAng + k * (Math.PI / 2) + Math.PI / 8;
            const kx = cx + Math.cos(ka) * 11.2;
            const ky = cy + Math.sin(ka) * 11.2;
            if (Math.hypot(x - kx, y - ky) <= 2.2) {
              c = Math.hypot(x - (kx - 0.6), y - (ky - 0.6)) < 1.0 ? 12 : 10;
            }
          }
        }

        setPx(x, y, c);
      }
    }

    // Small glossy white roulette ball racing along outer track in opposite direction!
    const br = 22.6;
    const bx = Math.round(cx + Math.cos(ballAng) * br);
    const by = Math.round(cy + Math.sin(ballAng) * br);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.2) {
          setPx(bx + dx, by + dy, d < 1.1 && dx <= 0 && dy <= 0 ? 14 : (dx > 0 || dy > 0) ? 13 : 14);
        }
      }
    }
    // Tiny speed gleam trailing ball
    const tx = Math.round(cx + Math.cos(ballAng + 0.16) * br);
    const ty = Math.round(cy + Math.sin(ballAng + 0.16) * br);
    setPx(tx, ty, 13);

    // Center turret specular gleam glint rotating across golden axle
    const gx = Math.round(cx + Math.cos(glintAng) * 1.4 - 0.5);
    const gy = Math.round(cy + Math.sin(glintAng) * 1.4 - 0.5);
    setPx(gx, gy, 14);

    flush();
    return canvas;
  };
})();
return roulettewheel_16bit;
},
function(){
const pinballtable_16bit = (() => {
  // ピンボール台　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 16, 36],      // 1: dark outline
    [22, 42, 98],      // 2: blue playfield deep
    [32, 74, 158],     // 3: blue playfield mid
    [58, 126, 218],    // 4: blue lane light
    [118, 132, 164],   // 5: metal side rail deep
    [182, 198, 224],   // 6: metal side rail bright
    [232, 240, 255],   // 7: pure glint / steel ball top
    [144, 24, 42],     // 8: red bumper / flipper deep
    [228, 46, 62],     // 9: red vivid
    [255, 132, 128],   // 10: red hit flash
    [226, 158, 26],    // 11: yellow bumper deep
    [255, 224, 72],    // 12: yellow bumper flash
    [56, 206, 246],    // 13: cyan bumper bright
    [255, 255, 255],   // 14: pure white spark / ball core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(1, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(1, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let p = ((x - x0) * vx + (y - y0) * vy) / len2;
        if (p < 0) p = 0; else if (p > 1) p = 1;
        const px = x0 + vx * p, py = y0 + vy * p;
        const d = Math.hypot(x - px, y - py);
        if (d <= r) setPx(x, y, fn(p, d, r, x - px, y - py));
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

  const bumpers = [
    { x: 27, y: 23, col: 9, hi: 10, rim: 8 },
    { x: 45, y: 23, col: 12, hi: 14, rim: 11 },
    { x: 36, y: 34, col: 13, hi: 14, rim: 4 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Ball bounces dynamically between flippers & upper bumpers!
    // 0..10: launches off left flipper toward bumper 0
    // 10..20: ricochets to bumper 1
    // 20..30: pings down to bumper 2
    // 30..40: rolls down to right flipper
    // 40..48: kicked back up toward left side
    let bx, by, hitIdx = -1, flipL = 0, flipR = 0;
    if (t < 12) {
      const k = t / 12;
      bx = 29 + (27 - 29) * k - Math.sin(k * Math.PI) * 5;
      by = 50 + (29 - 50) * k;
      if (t < 4) flipL = 1;
      if (t >= 10) hitIdx = 0;
    } else if (t < 24) {
      const k = (t - 12) / 12;
      bx = 27 + (43 - 27) * k;
      by = 29 + (29 - 29) * k - Math.sin(k * Math.PI) * 7;
      if (t < 16) hitIdx = 0;
      if (t >= 22) hitIdx = 1;
    } else if (t < 36) {
      const k = (t - 24) / 12;
      bx = 43 + (37 - 43) * k + Math.sin(k * Math.PI) * 5;
      by = 29 + (40 - 29) * k;
      if (t < 28) hitIdx = 1;
      if (t >= 33) hitIdx = 2;
    } else {
      const k = (t - 36) / 12;
      bx = 37 + (43 - 37) * k - Math.sin(k * Math.PI) * 4;
      by = 40 + (50 - 40) * k;
      if (t >= 43) flipR = 1;
      if (t < 40) hitIdx = 2;
    }

    // Slanted 3/4 trapezoidal arcade pinball cabinet + silver outer rails!
    for (let y = 7; y <= 63; y++) {
      const u = (y - 7) / 56; // 0 (top back) -> 1 (front flippers)
      const hw = Math.round(16 + u * 11);
      const xL = 36 - hw, xR = 36 + hw;
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y >= 59) {
          c = y === 59 ? 6 : 5; // sturdy silver bottom apron frame
        } else if (x <= xL + 2 || x >= xR - 2 || y <= 9) {
          c = (x <= xL + 2 || y <= 8) ? 6 : 5;
        } else {
          // Deep blue glossy arcade playfield
          c = (Math.abs(x - 36) < 3 && y > 18 && y < 48) ? 4 : (y < 18 ? 2 : 3);
          // Subtle glowing lane arrow chevrons leading toward bumpers
          if ((y === 42 || y === 45) && Math.abs(x - 36) === (y - 40)) c = 4;
        }
        setPx(x, y, c);
      }
    }

    // Side metallic triangular slingshot walls guiding ball neatly toward flippers
    capsule(18, 42, 23, 50, 1.5, () => 6);
    capsule(54, 42, 49, 50, 1.5, () => 6);

    // 3 glowing round pop bumpers!
    for (let i = 0; i < bumpers.length; i++) {
      const b = bumpers[i];
      const hit = (hitIdx === i);
      const rad = hit ? 5.2 : 4.5;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          let c = hit ? b.hi : b.col;
          if (d > rad - 1.2) c = hit ? 14 : b.rim;
          else if (d < 1.8) c = 14;
          setPx(b.x + dx, b.y + dy, c);
        }
      }
      // Burst sparks when ball strikes bumper!
      if (hit) {
        setPx(b.x - 6, b.y - 3, 14);
        setPx(b.x + 6, b.y - 3, 14);
        setPx(b.x, b.y - 6, 12);
      }
    }

    // Pair of bright red mechanical flippers at bottom center
    // Left flipper pivoting at (22, 52)
    const lEndY = flipL ? 47 : 56;
    capsule(22, 52, 32, lEndY, 2.3, (p, d, r, dx, dy) => dy < -0.5 ? 10 : dy > 0.9 ? 8 : 9);
    setPx(22, 52, 14);
    // Right flipper pivoting at (50, 52)
    const rEndY = flipR ? 47 : 56;
    capsule(50, 52, 40, rEndY, 2.3, (p, d, r, dx, dy) => dy < -0.5 ? 10 : dy > 0.9 ? 8 : 9);
    setPx(50, 52, 14);

    // Shiny steel pinball bouncing brightly across the playfield
    const rbx = Math.round(bx), rby = Math.round(by);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.3) {
          setPx(rbx + dx, rby + dy, dx < 0 && dy < 0 ? 14 : dx > 0 || dy > 0 ? 5 : 7);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return pinballtable_16bit;
},
function(){
const reversiboard_16bit = (() => {
  // リバーシ盤　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 22, 32],      // 1: dark outline
    [32, 34, 48],      // 2: frame dark
    [62, 66, 86],      // 3: frame mid bevel
    [18, 98, 56],      // 4: felt green deep
    [28, 144, 78],     // 5: felt green mid
    [52, 182, 102],    // 6: felt green bright cell
    [26, 30, 44],      // 7: black disc core
    [66, 72, 98],      // 8: black disc rim/glint
    [176, 190, 218],   // 9: white disc shade
    [226, 234, 248],   // 10: white disc mid
    [255, 255, 255],   // 11: pure white disc top
    [14, 74, 42],      // 12: grid line / shadow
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

  // Draw disc at grid center (sx, sy) with optional flip animation (flipAng: 0=black, PI=white)
  function drawDisc(sx, sy, isWhiteBase, liftY, flipAng) {
    const cx = Math.round(sx);
    const cy = Math.round(sy - liftY);
    // Cast shadow onto green felt board beneath disc
    if (liftY > 0.5) {
      for (let dy = -2; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.hypot(dx / 5.0, dy / 2.6) <= 1.0) setPx(cx + dx, Math.round(sy) + dy + 1, 12);
        }
      }
    }
    const cosF = Math.cos(flipAng);
    const showingWhite = isWhiteBase ? (cosF >= 0) : (cosF < 0);
    const rx = 5.4;
    const ry = Math.max(1.2, 3.8 * Math.abs(cosF));

    // Side edge thickness visible during mid-air flip!
    const edgeThick = Math.round(1.6 + Math.abs(Math.sin(flipAng)) * 1.4);
    for (let dy = 0; dy <= edgeThick; dy++) {
      for (let dx = -Math.round(rx); dx <= Math.round(rx); dx++) {
        if (Math.abs(dx / rx) <= 1.0 && Math.hypot(dx / rx, 0.5) <= 1.05) {
          setPx(cx + dx, cy + dy, showingWhite ? 7 : 9);
        }
      }
    }
    // Disc flat top face
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        let c;
        if (showingWhite) {
          c = (dx > 2 || dy > 1.5) ? 9 : (dx < -1 && dy < -0.5) ? 11 : 10;
          if (d > 0.84 && dx > 0) c = 9;
        } else {
          c = (dx < -1.5 && dy < -0.5) ? 8 : (d > 0.85) ? 7 : 7;
          if (dx === -2 && dy === -1) c = 10;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function cellCenter(col, row) {
    // 4x4 readable green Reversi board centered in canvas
    const v = (row + 0.5) / 4.0;
    const u = (col + 0.5) / 4.0;
    const y = 20 + v * 28;
    const xL = 17 - v * 8;
    const xR = 55 + v * 8;
    return [xL + u * (xR - xL), y];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Sturdy dark outer case thickness beneath oblique green felt board
    for (let y = 49; y <= 57; y++) {
      for (let x = 6; x <= 66; x++) {
        setPx(x, y, y >= 55 ? 2 : 3);
      }
    }

    // Main oblique trapezoidal green grid board with dark border rim
    for (let y = 17; y <= 50; y++) {
      const v = (y - 20) / 28;
      const xL = Math.round(17 - v * 8);
      const xR = Math.round(55 + v * 8);
      for (let x = xL - 3; x <= xR + 3; x++) {
        if (x < xL || x > xR || y < 20 || y > 48) {
          setPx(x, y, y < 20 || x < xL ? 3 : 2);
          continue;
        }
        const u = (x - xL) / Math.max(1, xR - xL);
        const col = Math.floor(u * 4);
        const row = Math.floor(v * 4);
        const fu = u * 4 - col;
        const fv = v * 4 - row;
        if (fu < 0.08 || fu > 0.92 || fv < 0.09 || fv > 0.91) {
          setPx(x, y, 12);
        } else {
          const check = (col + row) & 1;
          setPx(x, y, check ? 5 : 6);
        }
      }
    }

    // Standard opening 4 Reversi discs centered in the middle 2x2 cells!
    // (1,1) white, (2,1) black [FLIPS!], (1,2) black, (2,2) white
    const [w1x, w1y] = cellCenter(1, 1);
    const [b1x, b1y] = cellCenter(2, 1);
    const [b2x, b2y] = cellCenter(1, 2);
    const [w2x, w2y] = cellCenter(2, 2);

    drawDisc(w1x, w1y, true, 0, 0);

    // Animated flipping top-right black disc: hops up, flips 180° to white, stays briefly, flips back to black!
    let flipAng = 0, lift = 0;
    if (t >= 4 && t < 18) {
      const k = (t - 4) / 14;
      flipAng = k * Math.PI;
      lift = Math.sin(k * Math.PI) * 14.0;
    } else if (t >= 18 && t < 28) {
      flipAng = Math.PI;
      lift = 0;
    } else if (t >= 28 && t < 42) {
      const k = (t - 28) / 14;
      flipAng = Math.PI + k * Math.PI;
      lift = Math.sin(k * Math.PI) * 14.0;
    }
    if (t === 0) {
      flipAng = 1.05; // crisp dynamic mid-flip showcase at frame 0!
      lift = 10.5;
    }
    drawDisc(b1x, b1y, false, lift, flipAng);

    drawDisc(b2x, b2y, false, 0, 0);
    drawDisc(w2x, w2y, true, 0, 0);

    flush();
    return canvas;
  };
})();
return reversiboard_16bit;
},
function(){
const hanafuda_16bit = (() => {
  // 花札　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 16, 26],      // 1: dark outline
    [32, 30, 42],      // 2: black card thick border / hill
    [60, 58, 76],      // 3: black card edge sheen
    [164, 20, 32],     // 4: vermilion red moon deep
    [224, 38, 46],     // 5: vermilion red moon sky
    [250, 88, 74],     // 6: bright red moon glow
    [255, 246, 232],   // 7: crisp white full moon / pampas grass
    [214, 210, 204],   // 8: pampas grass shade
    [186, 22, 34],     // 9: rear card red accent
    [255, 255, 255],   // 10: pure white highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function drawSusukiCard(x0, y0, isFront, brightMoon) {
    const w = 31, h = 44;
    // Slight dark border thickness on card edge
    for (let y = y0; y <= y0 + h; y++) {
      for (let x = x0; x <= x0 + w; x++) {
        const bx = x - x0, by = y - y0;
        let c = 2; // classic thick black hanafuda card frame
        if (bx === 0 || by === 0) c = 3;
        else if (bx >= 3 && bx <= w - 3 && by >= 3 && by <= h - 3) {
          if (!isFront) {
            // Classic rear card with crisp red/black graphic glimpse
            c = by < 22 ? 9 : 2;
            if (by >= 16 && by <= 24 && Math.hypot(bx - 16, by - 21) < 6) c = 4;
          } else {
            // Iconic August Susuki (満月に芒) Hanafuda card!
            // Upper fiery red sky
            c = by < 20 ? 5 : 4;
            // Big luminous full moon nestled cleanly in upper center-left!
            const md = Math.hypot(bx - 14.5, by - 14.5);
            if (md <= 8.2) {
              c = brightMoon ? (md < 5.0 ? 10 : 7) : (md < 4.5 ? 7 : 8);
              if (brightMoon && md > 7.1) c = 7;
            }
            // Gently curving black rounded hill silhouette (classic Bouzu dome!)
            const dxHill = (bx - 16) / 14.5;
            const hillY = 25.0 + dxHill * dxHill * 9.5;
            if (by >= hillY) {
              c = by < hillY + 1.3 ? 3 : 2;
            }
            // Delicate sweeping white pampas grass arcs fanning over the black hill
            const arcs = [
              { x0: 15, y0: 41, x1: 7,  y1: 23, cX: 9,  cY: 32 },
              { x0: 16, y0: 41, x1: 12, y1: 21, cX: 13, cY: 31 },
              { x0: 16, y0: 41, x1: 20, y1: 22, cX: 18, cY: 31 },
              { x0: 17, y0: 41, x1: 25, y1: 25, cX: 22, cY: 33 },
            ];
            for (const a of arcs) {
              for (let s = 0; s <= 12; s++) {
                const k = s / 12;
                const ik = 1 - k;
                const px = ik * ik * a.x0 + 2 * ik * k * a.cX + k * k * a.x1;
                const py = ik * ik * a.y0 + 2 * ik * k * a.cY + k * k * a.y1;
                const dist = Math.hypot(bx - px, by - py);
                if (dist < (k > 0.72 ? 1.15 : 0.65)) {
                  c = k > 0.72 ? (brightMoon ? 10 : 7) : 8;
                }
              }
            }
          }
        }
        setPx(x, y, c);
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
    grid.fill(0);

    // Top card slides gracefully rightward revealing red full moon clearly, then rests back!
    const phase = (t / N) * Math.PI * 2;
    const slide = 0.5 + 0.5 * Math.cos(phase); // peaks open & bright at frame 0!
    const shiftX = Math.round(slide * 10);
    const shiftY = Math.round(slide * 2);

    // Rear overlapping Hanafuda card resting slightly upper-left
    drawSusukiCard(11, 10, false, false);
    // Crisp dark separator frame border behind front sliding card
    const fx = 18 + shiftX;
    const fy = 15 + shiftY;
    for (let y = fy - 1; y <= fy + 45; y++) {
      for (let x = fx - 1; x <= fx + 32; x++) {
        setPx(x, y, 1);
      }
    }
    // Front iconic August Susuki (full red-sky moon + black hill + white grass) card!
    drawSusukiCard(fx, fy, true, slide > 0.45);

    // Subtle crisp moonlight sparkle twinkle near bright full moon peak
    if (slide > 0.72) {
      setPx(fx + 22, fy + 8, 10);
      setPx(fx + 21, fy + 8, 7); setPx(fx + 23, fy + 8, 7);
      setPx(fx + 22, fy + 7, 7); setPx(fx + 22, fy + 9, 7);
    }

    flush();
    return canvas;
  };
})();
return hanafuda_16bit;
},
function(){
const karutacards_16bit = (() => {
  // かるた札　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 34],      // 1: dark outline
    [22, 86, 52],      // 2: green border deep
    [42, 138, 78],     // 3: green border mid
    [82, 184, 112],    // 4: green border bright
    [186, 198, 218],   // 5: washi card shadow
    [228, 232, 242],   // 6: washi card shade
    [252, 248, 238],   // 7: crisp warm white washi paper
    [255, 255, 255],   // 8: pure white highlight
    [164, 178, 198],   // 9: card thickness edge
    [32, 114, 66],     // 10: back card green weave pattern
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

  // Draw one angled rectangular green-bordered karuta card (no text!)
  function drawCard(cx, cy, ang, sxScale, isBack) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const hw = 9.8 * sxScale, hh = 14.0;
    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (Math.abs(lx) > hw + 0.9 || Math.abs(ly) > hh + 0.9) continue;
        // Thin crisp dark outline around each distinct card
        if (Math.abs(lx) > hw || Math.abs(ly) > hh) {
          setPx(sx, sy, 1);
          continue;
        }
        let c;
        if (isBack) {
          // Subtle green patterned backside revealed while leaping!
          c = ((Math.round(lx + ly) & 3) === 0) ? 4 : 10;
          if (Math.abs(lx) > hw - 1.5 || Math.abs(ly) > hh - 1.5) c = 2;
        } else {
          // Signature classic green-trimmed blank white Hyakunin-Isshu torifuda!
          if (Math.abs(lx) > hw - 2.3 || Math.abs(ly) > hh - 2.3) {
            c = (lx < -hw + 2.5 || ly < -hh + 2.5) ? 4 : (lx > hw - 2.5 || ly > hh - 2.5) ? 2 : 3;
          } else {
            c = 7;
            if (lx > hw - 3.6 || ly > hh - 3.6) c = 6;
            // Delicate inner white washi subtle texture (strictly NO text!)
            if (((Math.round(lx * 2) + Math.round(ly * 3)) % 13) === 0) c = 6;
          }
        }
        setPx(sx, sy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Rear 2 resting green-bordered karuta cards arranged diagonally
    drawCard(20, 32, -0.26, 1.0, false);
    drawCard(35, 39, -0.18, 1.0, false);

    // Front-most third card slaps energetically up-right flipping to show its back, then floats back down!
    let leap = 0, flipCos = 1, extraAng = 0;
    const u = t / N;
    if (u < 0.36) {
      // Crisp lively launch upward-right & mid-air flip!
      const k = u / 0.36;
      leap = Math.sin(k * Math.PI * 0.5);
      flipCos = Math.cos(k * Math.PI);
      extraAng = k * 0.42;
    } else if (u < 0.56) {
      leap = 1.0;
      flipCos = -1.0;
      extraAng = 0.42;
    } else {
      // Gentle fluttering settle down
      const k = (u - 0.56) / 0.44;
      leap = 1.0 - k;
      flipCos = Math.cos((1 - k) * Math.PI);
      extraAng = (1 - k) * 0.42;
    }
    if (t === 0) {
      leap = 0.85;
      flipCos = -0.82;
      extraAng = 0.36;
    }

    const baseFx = 41, baseFy = 47;
    const fx = baseFx + leap * 8;
    const fy = baseFy - leap * 20;
    const showBack = flipCos < 0;
    const widthScale = Math.max(0.18, Math.abs(flipCos));

    // Tiny subtle ground shadow left behind on surface where flying card lifted from
    if (leap > 0.15) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.hypot(dx / 5, dy / 3) < 0.9 && ((dx + dy) & 1) === 0) {
            setPx(baseFx + dx, baseFy + dy, 9);
          }
        }
      }
    }

    drawCard(fx, fy, -0.10 + extraAng, widthScale, showBack);

    // Subtle crisp slap speed lines behind leaping card!
    if (leap > 0.25 && leap < 0.95) {
      setPx(Math.round(fx) - 11, Math.round(fy) + 12, 8);
      setPx(Math.round(fx) - 13, Math.round(fy) + 14, 6);
      setPx(Math.round(fx) - 7, Math.round(fy) + 16, 8);
    }

    flush();
    return canvas;
  };
})();
return karutacards_16bit;
},
function(){
const airhockey_16bit = (() => {
  // エアホッケー台　12fps・48コマ　★記念の #3000★
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 42],      // 1: dark outline
    [138, 152, 184],   // 2: table side deep blue-gray
    [186, 200, 226],   // 3: table skirt shade
    [228, 236, 248],   // 4: white playfield cool
    [255, 255, 255],   // 5: pure white surface / spark
    [22, 68, 152],     // 6: blue rail deep
    [42, 134, 228],    // 7: blue rail / center line vivid
    [122, 204, 255],   // 8: blue rail highlight / puck top
    [146, 22, 42],     // 9: red mallet deep
    [226, 42, 58],     // 10: red mallet vivid
    [255, 134, 134],   // 11: red mallet highlight
    [34, 38, 56],      // 12: dark goal slot / legs
    [68, 76, 102],     // 13: leg highlight
    [184, 208, 236],   // 14: faint air vent pinholes
    [255, 236, 114],   // 15: crisp impact spark glint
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

  function drawMallet(mx, my) {
    const cx = Math.round(mx), cy = Math.round(my);
    // Wide round red striker base disc
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 5.0, dy / 3.6);
        if (d <= 1.0 && dy >= -2) {
          setPx(cx + dx, cy + dy + 1, dy > 1.8 || dx > 2 ? 9 : 10);
        }
      }
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 5.0, dy / 3.5);
        if (d <= 1.0) {
          setPx(cx + dx, cy + dy, (dx < -1 && dy < -1) ? 11 : d > 0.78 && dy > 0 ? 9 : 10);
        }
      }
    }
    // Raised ergonomic red knob handle standing vertically on top
    for (let dy = -6; dy <= 0; dy++) {
      const r = dy === -6 ? 1.5 : 2.1;
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) <= r) {
          setPx(cx + dx, cy + dy, dx < 0 && dy < -2 ? 11 : dx > 1 ? 9 : 10);
        }
      }
    }
    setPx(cx - 1, cy - 5, 5);
  }

  function drawPuck(px, py) {
    const cx = Math.round(px), cy = Math.round(py);
    for (let dy = -3; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx / 3.8, (dy - 1) / 2.6) <= 1.0) setPx(cx + dx, cy + dy, 6);
      }
    }
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 3.8, dy / 2.5);
        if (d <= 1.0) setPx(cx + dx, cy + dy, d < 0.55 ? 8 : 7);
      }
    }
    setPx(cx - 1, cy - 1, 5);
  }

  // Smooth ping-pong bounce trajectory inside table playing deck (table coords u in [-1..1], v in [-1..1])
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 4 short dark sturdy legs underneath table skirt corners
    const legs = [[15, 46, 20, 56], [54, 46, 59, 56], [24, 39, 27, 44], [47, 39, 50, 44]];
    for (const [x0, y0, x1, y1] of legs) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          setPx(x, y, x === x0 ? 13 : 12);
        }
      }
    }

    // Main horizontal sleek arcade air-hockey table (3/4 oblique perspective)
    // Back edge (y=20): x 16..58 ; Front edge (y=41): x 10..64 ; Skirt depth: y 41..48
    for (let y = 41; y <= 49; y++) {
      for (let x = 10; x <= 64; x++) {
        const corner = y >= 47 && (x <= 12 || x >= 62);
        if (corner) continue;
        let c = 3;
        if (y >= 47) c = 2;
        else if (y === 41) c = 6; // blue bumper rail front lip!
        else if (y === 42) c = 7;
        else if (x < 14 || x > 60) c = 2;
        setPx(x, y, c);
      }
    }

    // Glowing dark recessed blue rail rim frame wrapping top deck
    for (let y = 17; y <= 42; y++) {
      const v = (y - 20) / 21; // 0 (back) -> 1 (front)
      const vc = Math.max(0, Math.min(1, v));
      const xL = Math.round(16 - vc * 6);
      const xR = Math.round(58 + vc * 6);
      const railPad = 3;
      for (let x = xL - railPad; x <= xR + railPad; x++) {
        const onOuter = (y < 20 || y > 40 || x < xL || x > xR);
        if (onOuter) {
          let c = 7;
          if (y < 19 || x < xL - 1) c = 8;
          else if (y > 40 || x > xR + 1) c = 6;
          // Recessed dark goal slot cutouts on left & right ends!
          if (y >= 26 && y <= 34 && (x < xL || x > xR)) {
            c = 12;
          }
          setPx(x, y, c);
          continue;
        }

        // Crisp glossy white air-hockey playfield rink!
        const u = (x - xL) / Math.max(1, xR - xL); // 0..1
        let c = 5;
        if (y === 20 || y === 40 || x === xL || x === xR) c = 2;
        else if (y === 21 || y === 39) c = 4;
        // Center blue dividing line + center faceoff ring
        if (Math.abs(u - 0.5) < 0.022) c = 7;
        const dc = Math.hypot((u - 0.5) * 2.2, (vc - 0.5) * 1.15);
        if (Math.abs(dc - 0.28) < 0.04) c = 7;
        // Goal crease arcs on left & right edges
        const dl = Math.hypot(u * 2.2, (vc - 0.5) * 1.15);
        const dr = Math.hypot((1 - u) * 2.2, (vc - 0.5) * 1.15);
        if (Math.abs(dl - 0.28) < 0.045 || Math.abs(dr - 0.28) < 0.045) c = 10;
        // Subtle tiny perforated air-cushion pinholes pattern
        if (c === 5 && ((x & 3) === 0) && ((y & 3) === 0)) c = 14;

        setPx(x, y, c);
      }
    }

    // Helper: convert normalized rink (nu in [-1..1], nv in [-1..1]) to screen pixel
    function rinkPos(nu, nv) {
      const v = (nv + 1) * 0.5;
      const y = 21 + v * 19;
      const xL = 17 - v * 5;
      const xR = 57 + v * 5;
      const x = xL + (nu + 1) * 0.5 * (xR - xL);
      return [x, y];
    }

    // Fast dynamic puck bounce cycle: left mallet -> top wall -> right mallet -> bottom wall -> left mallet!
    const u = t / N;
    let pNu, pNv, sparkL = false, sparkR = false, sparkW = false;
    if (u < 0.25) {
      const k = u / 0.25;
      pNu = -0.68 + k * 0.72;
      pNv = 0.05 - k * 0.85;
      if (t < 3) sparkL = true;
      if (t > 9) sparkW = true;
    } else if (u < 0.50) {
      const k = (u - 0.25) / 0.25;
      pNu = 0.04 + k * 0.64;
      pNv = -0.80 + k * 0.78;
      if (t < 15) sparkW = true;
      if (t > 21) sparkR = true;
    } else if (u < 0.75) {
      const k = (u - 0.50) / 0.25;
      pNu = 0.68 - k * 0.72;
      pNv = -0.02 + k * 0.82;
      if (t < 27) sparkR = true;
      if (t > 33) sparkW = true;
    } else {
      const k = (u - 0.75) / 0.25;
      pNu = -0.04 - k * 0.64;
      pNv = 0.80 - k * 0.75;
      if (t < 39) sparkW = true;
      if (t > 45) sparkL = true;
    }

    // Subtle puck speed streak trail behind fast moving blue puck!
    const tPrev = ((t - 1) + N) % N;
    const uP = tPrev / N;
    let trNu = pNu, trNv = pNv;
    if (uP < 0.25) { const k = uP / 0.25; trNu = -0.68 + k * 0.72; trNv = 0.05 - k * 0.85; }
    else if (uP < 0.50) { const k = (uP - 0.25) / 0.25; trNu = 0.04 + k * 0.64; trNv = -0.80 + k * 0.78; }
    else if (uP < 0.75) { const k = (uP - 0.50) / 0.25; trNu = 0.68 - k * 0.72; trNv = -0.02 + k * 0.82; }
    else { const k = (uP - 0.75) / 0.25; trNu = -0.04 - k * 0.64; trNv = 0.80 - k * 0.75; }
    const [tx, ty] = rinkPos(trNu, trNv);
    setPx(Math.round(tx), Math.round(ty), 8);
    setPx(Math.round(tx) + 1, Math.round(ty), 8);

    // Responsive red mallets sliding slightly to intercept the blue puck!
    const lMNu = -0.78 + (sparkL ? 0.08 : 0);
    const lMNv = Math.max(-0.45, Math.min(0.45, pNv * 0.6));
    const rMNu = 0.78 - (sparkR ? 0.08 : 0);
    const rMNv = Math.max(-0.45, Math.min(0.45, -pNv * 0.45));

    const [mlx, mly] = rinkPos(lMNu, lMNv);
    const [mrx, mry] = rinkPos(rMNu, rMNv);
    const [px, py] = rinkPos(pNu, pNv);

    // Draw objects sorted gently back-to-front by screen Y
    const items = [
      { y: mly, draw: () => drawMallet(mlx, mly) },
      { y: mry, draw: () => drawMallet(mrx, mry) },
      { y: py,  draw: () => drawPuck(px, py) },
    ].sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();

    // Crisp gold-white impact sparks on hit moments!
    if (sparkL || sparkR || sparkW) {
      const sx = Math.round(px), sy = Math.round(py);
      setPx(sx - 4, sy - 3, 15);
      setPx(sx + 4, sy - 3, 15);
      setPx(sx, sy - 5, 5);
    }

    flush();
    return canvas;
  };
})();
return airhockey_16bit;
}
]);
