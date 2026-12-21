window.pixelBatch("2731-16bit",[
function(){
const champagne_flute_16bit = (() => {
  // シャンパン　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 32, 42],      // 1: dark chromatic outline
    // Slender clear glass flute
    [104, 130, 162],   // 2: glass deep shade
    [160, 188, 218],   // 3: glass mid
    [214, 232, 248],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Pale sparkling golden champagne
    [184, 162, 74],    // 6: champagne deep gold shadow
    [224, 204, 108],   // 7: champagne warm mid
    [248, 236, 158],   // 8: champagne bright pale gold
    [255, 252, 216]    // 9: champagne sparkling sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function fluteHalfW(y) {
    if (y < 7 || y > 47) return 0;
    const v = (y - 7) / 40;
    if (v < 0.72) {
      return 8.6 + Math.sin(v * Math.PI * 0.65) * 1.4;
    }
    const u = (v - 0.72) / 0.28;
    return 9.9 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 38;
    const topY = 7;
    const bowlBot = 47;
    const liqY = 14;
    const ry = 2.8;

    // 1. Long ultra-slender stem & round circular glass base
    for (let y = bowlBot - 1; y <= 65; y++) {
      setPx(cx - 1.5, y, 5);
      setPx(cx - 0.5, y, 4);
      setPx(cx + 0.5, y, 3);
      setPx(cx + 1.5, y, 2);
    }
    for (let y = 64; y <= 68; y++) {
      const v = (y - 64) / 4;
      const hw = 4.0 + Math.pow(v, 0.72) * 10.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === 68 ? 2 : (u < -0.2 ? 5 : (u > 0.45 ? 2 : 4)));
      }
    }

    // 2. Back rim
    const hwTop = fluteHalfW(topY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        if (nx * nx + ny * ny <= 1.0 && ny <= 0.1) setPx(x, y, 3);
      }
    }

    // 3. Tall slender flute filled with sparkling pale golden champagne
    for (let y = topY; y <= bowlBot; y++) {
      const hw = fluteHalfW(y);
      if (hw < 1.2) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.80) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y < liqY) {
          setPx(x, y, u < -0.3 ? 4 : 3);
          continue;
        }
        let col = 7;
        if (u > 0.42 || y > bowlBot - 3.5) col = 6;
        else if (u < -0.25) col = 8;
        if (u > -0.58 && u < -0.20 && y > liqY + 4 && y < bowlBot - 6) col = 9;
        setPx(x, y, col);
      }
    }

    // 4. Sparkling straight central thread of fine white bubbles rising nonstop from bottom point
    for (let i = 0; i < 11; i++) {
      const u = ((t * 1.0 + i * (N / 11)) % N) / N;
      const by = (bowlBot - 4) - u * (bowlBot - 4 - liqY);
      const bx = cx + Math.sin(u * Math.PI * 5 + i) * 0.8;
      setPx(bx, by, 5);
      if (i % 3 === 0) setPx(bx + 1, by - 1, 9);
    }
    // Delicate secondary bubble sparkles
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % N) / N;
      const by = (bowlBot - 10) - u * 22;
      const bx = cx + (i % 2 === 0 ? -3 : 3) + Math.sin(u * Math.PI * 3) * 0.6;
      setPx(bx, by, 5);
    }

    // 5. Champagne surface ellipse with fizzy white edge
    const hwL = fluteHalfW(liqY) - 1.5;
    for (let y = Math.round(liqY - 2.6); y <= Math.round(liqY + 2.6); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - liqY) / 2.4;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) setPx(x, y, d > 0.68 ? 5 : 9);
      }
    }

    // 6. Crisp rim lip with shimmering sparkle star glint
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.72 && (ny >= -0.05 || d >= 0.85)) {
          setPx(x, y, nx < 0.25 ? 5 : 4);
        }
      }
    }
    // Twinkling rim sparkle glint
    if ((t % 24) < 12) {
      const sg = Math.abs(Math.sin(p * 2)) > 0.4;
      const sx = cx + 6;
      const sy = topY + 2;
      setPx(sx, sy, 5);
      if (sg) {
        setPx(sx - 1, sy, 5); setPx(sx + 1, sy, 5);
        setPx(sx, sy - 1, 5); setPx(sx, sy + 1, 5);
      }
    }

    // 7. Crisp slender vertical glass highlight
    for (let y = topY + 5; y <= bowlBot - 5; y++) {
      const hw = fluteHalfW(y);
      if (hw < 3) continue;
      setPx(Math.round(cx - hw * 0.60), y, 5);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    render(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return champagne_flute_16bit;
},
function(){
const ochoko_sake_16bit = (() => {
  // おちょこの日本酒　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 30, 48],      // 1: dark chromatic outline
    // White porcelain ochoko cup (crisp blue-gray shade on light background)
    [120, 134, 162],   // 2: porcelain deep shadow
    [166, 180, 206],   // 3: porcelain cool shade
    [210, 218, 236],   // 4: porcelain mid
    [240, 244, 250],   // 5: porcelain light
    [255, 254, 248],   // 6: porcelain bright highlight
    // Cobalt blue janome (snake-eye) concentric rings visible inside
    [32, 72, 164],     // 7: deep cobalt blue
    [68, 120, 214],    // 8: clear blue submerged through sake
    // Crystal-clear shimmering sake surface sheen
    [212, 230, 248],   // 9: subtle clear sake tint
    [255, 255, 255]    // 10: bright ripple highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 34;
    const rimY = 26;
    const rx = 25.0;
    const ry = 13.8;
    const botY = 58;

    // 1. Classic porcelain ring foot (koudai)
    for (let y = botY - 4; y <= botY; y++) {
      const hw = 13.0 - (y - (botY - 4)) * 0.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === botY ? 2 : (u < -0.25 ? 4 : 3));
      }
    }

    // 2. Flared rounded white porcelain ochoko exterior (higher 3/4 view)
    for (let y = rimY; y <= botY - 3; y++) {
      const v = (y - rimY) / (botY - 3 - rimY);
      const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 1.8)), 0.48);
      const hw = 13.0 + (rx - 13.0) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 5;
        if (u < -0.55) c = 6;
        else if (u < 0.08) c = 5;
        else if (u < 0.50) c = 4;
        else c = 3;
        if (u > 0.72 || v > 0.85) c = 2;
        if (u > -0.66 && u < -0.44 && v > 0.25 && v < 0.68) c = 6;
        setPx(x, y, c);
      }
    }

    // 3. Inside porcelain cavity with clear sake + crisp cobalt double-ring janome pattern!
    const irx = 22.0;
    const iry = 11.4;
    for (let y = Math.round(rimY - iry); y <= Math.round(rimY + iry); y++) {
      for (let x = Math.round(cx - irx); x <= Math.round(cx + irx); x++) {
        const nx = (x - cx) / irx;
        const ny = (y - rimY) / iry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        // Inner porcelain bowl depth gradient
        let c = ny < -0.18 ? 4 : 5;
        if (ny < -0.60) c = 3;
        else if (d > 0.80 && ny > 0.22) c = 4;

        // Subtle clear liquid tint
        if (ny > -0.58 && d < 0.88 && ((x + y) % 6 === 0) && c === 5) c = 9;

        // Clean classic blue double concentric janome rings subtly warped by gentle ripples
        const wx = Math.sin(ny * 7.0 + p) * 0.04;
        const wy = Math.cos(nx * 7.0 - p) * 0.04;
        const r = Math.hypot((nx + wx) * 0.92, (ny - 0.05 + wy) * 1.12);
        if ((r >= 0.56 && r <= 0.69) || (r >= 0.28 && r <= 0.40)) {
          c = ny > 0.15 ? 7 : 8;
        }
        // Subtle moving liquid surface sparkle ring
        const ripR = 0.22 + 0.40 * (0.5 + 0.5 * Math.sin(p));
        if (Math.abs(Math.hypot(nx, ny * 1.08) - ripR) < 0.045 && ny > -0.58 && d < 0.85 && c !== 7 && c !== 8) {
          c = 10;
        }
        setPx(x, y, c);
      }
    }

    // Crisp specular glint on front-left sake surface
    setPx(cx - 10, rimY + 1, 10);
    setPx(cx - 9, rimY + 1, 10);
    setPx(cx - 8, rimY + 2, 10);

    // 4. Crisp outer white porcelain rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78) {
          let c = 6;
          if (ny > 0.35 && nx > 0.35) c = 4;
          else if (d > 0.92 && ny > 0.15) c = 3;
          setPx(x, y, c);
        }
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    render(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return ochoko_sake_16bit;
},
function(){
const masu_sake_16bit = (() => {
  // 升酒　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 26, 18],      // 1: dark chromatic outline
    // Pale hinoki cypress wood square masu box
    [136, 94, 52],     // 2: wood deep corner / shadow
    [176, 130, 76],    // 3: wood right face / shade
    [214, 172, 110],   // 4: wood left sunlit face
    [238, 206, 148],   // 5: wood bright top rim edge
    [250, 228, 184],   // 6: wood inner lip highlight
    // Clear glass inside masu overflowing with crystal sake
    [102, 132, 166],   // 7: glass deep shade
    [158, 188, 220],   // 8: glass cool mid
    [214, 234, 250],   // 9: glass rim light
    [255, 255, 255]    // 10: crystal sake dome & drop glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawMasuBack(cx, baseY) {
    // 3/4 isometric square hinoki wooden masu box (back walls)
    // Back diamond corners: top=(cx, baseY-24), left=(cx-22, baseY-13), right=(cx+22, baseY-13), front=(cx, baseY-2)
    for (let y = baseY - 25; y <= baseY + 12; y++) {
      for (let x = cx - 23; x <= cx + 23; x++) {
        const dx = x - cx;
        const dy = y - (baseY - 13);
        const dL = Math.abs(dx / 22) + Math.abs(dy / 11);
        if (dL <= 1.0 && dy <= 0) {
          // Back wood wall thickness
          setPx(x, y, dL > 0.78 ? 5 : 2);
        }
      }
    }
    // Slight wooden cavity shade visible around glass
    for (let y = baseY - 22; y <= baseY - 3; y++) {
      for (let x = cx - 19; x <= cx + 19; x++) {
        const dx = x - cx;
        const dy = y - (baseY - 13);
        const dL = Math.abs(dx / 19) + Math.abs(dy / 9.5);
        if (dL <= 0.92 && dL > 0.70) {
          setPx(x, y, 2);
        }
      }
    }
  }

  function drawGlassAndSake(cx, t) {
    const p = (t / N) * Math.PI * 2;
    const topY = 17;
    const botY = 47;
    const rx = 14.8;
    const ry = 5.4;

    // Clear glass body seated inside masu
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const hw = rx - v * 2.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.86) {
          setPx(x, y, u < 0 ? 9 : 7);
          continue;
        }
        let col = 8;
        if (u > 0.48) col = 7;
        else if (u < -0.30) col = 9;
        if (y === topY + 3 && Math.abs(u) < 0.85) col = 7;
        // Subtle glistening sake ripples inside glass
        if (Math.sin(y * 0.45 + u * 3.0) > 0.55 && u < 0.25) col = 10;
        setPx(x, y, col);
      }
    }

    // Overflowing domed sake meniscus (mokkiri!) wobbling gently
    const domeLift = 1.6 + Math.sin(p) * 0.6;
    for (let y = Math.round(topY - ry - 3); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - (topY - domeLift * (1 - nx * nx))) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let col = 9;
        if (d > 0.80) col = ny > 0 ? 10 : 7;
        else if (nx < -0.15 && ny < 0.15) col = 10;
        else if (nx > 0.35) col = 8;
        setPx(x, y, col);
      }
    }

    // Bright surface highlight crescent
    for (let x = cx - 9; x <= cx - 1; x++) setPx(x, topY - 1, 10);

    // Crisp left vertical glass highlight
    for (let y = topY + 4; y <= botY - 4; y++) {
      const lx = Math.round(cx - rx * 0.64);
      setPx(lx, y, 10);
      if (y % 4 !== 0 && y < botY - 8) setPx(lx + 1, y, 9);
    }

    // One crystal-clear sake droplet sliding smoothly down glass into masu
    const dp = ((t + 10) % N) / N;
    const dy = topY + 4 + dp * 22;
    const dx = cx + 8;
    setPx(dx, dy - 1, 10);
    setPx(dx - 1, dy, 9);
    setPx(dx, dy, 10);
    setPx(dx + 1, dy, 7);
    setPx(dx, dy + 1, 7);
  }

  function drawMasuFront(cx, baseY) {
    // Front two wooden walls hiding lower half of the glass
    const topLeftX = cx - 22, topMidX = cx, topRightX = cx + 22;
    const topY = baseY - 13, frontY = baseY - 2;
    const wallH = 22;

    for (let dy = 0; dy <= wallH; dy++) {
      // Left front sunlit face
      for (let x = topLeftX; x <= topMidX; x++) {
        const u = (x - topLeftX) / 22;
        const y = Math.round(topY + u * (frontY - topY) + dy);
        // Subtle horizontal hinoki wood grain lines
        const grain = ((y + (x >> 3)) % 5 === 0);
        let c = grain ? 3 : 4;
        if (dy < 3) c = 5;
        else if (dy === wallH) c = 2;
        // Authentic interlocking box finger-joint teeth at front corner!
        if (x > topMidX - 4 && ((dy >> 2) % 2 === 0)) c = 3;
        setPx(x, y, c);
      }
      // Right front shaded face
      for (let x = topMidX + 1; x <= topRightX; x++) {
        const u = (x - topMidX) / 22;
        const y = Math.round(frontY - u * (frontY - topY) + dy);
        const grain = ((y + (x >> 3)) % 5 === 0);
        let c = grain ? 2 : 3;
        if (dy < 3) c = 4;
        else if (dy === wallH) c = 2;
        if (x < topMidX + 4 && ((dy >> 2) % 2 === 1)) c = 4;
        setPx(x, y, c);
      }
    }
    // Crisp top wood lip front edge
    for (let x = topLeftX; x <= topRightX; x++) {
      const dist = Math.abs(x - cx) / 22;
      const y = Math.round(frontY - dist * (frontY - topY));
      setPx(x, y, x <= cx ? 6 : 5);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawMasuBack(35, 42);
    drawGlassAndSake(35, t);
    drawMasuFront(35, 42);
    applyOutline();
    flush();
    return canvas;
  };
})();
return masu_sake_16bit;
},
function(){
const highball_glass_16bit = (() => {
  // ハイボール　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 24, 24],      // 1: dark chromatic outline
    // Thick heavy glass mug
    [98, 128, 160],    // 2: glass deep shade
    [154, 184, 214],   // 3: glass mid
    [210, 232, 248],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Clear pale-amber sparkling highball
    [166, 108, 22],    // 6: highball deep amber shadow
    [214, 152, 38],    // 7: highball warm amber mid
    [244, 198, 72],    // 8: highball bright gold
    [255, 236, 146],   // 9: sparkling pale highlight
    // Ice cubes
    [164, 206, 228],   // 10: ice cool shadow
    [216, 240, 250],   // 11: ice mid
    [250, 254, 255],   // 12: ice glint
    // Lemon wedge
    [206, 148, 18],    // 13: lemon rind shade
    [248, 214, 48],    // 14: lemon bright peel
    [255, 244, 148]    // 15: lemon juicy pulp
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawLemonWedge(lx, ly, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const rx = dx * c + dy * s;
        const ry = -dx * s + dy * c;
        if (ry > 1.2) continue;
        const d = Math.hypot(rx, ry);
        if (d > 7.8) continue;
        let col = 15;
        if (d > 6.4) col = ry < -2.0 ? 14 : 13;
        else if (d > 5.4) col = 12;
        else if (Math.abs(rx) < 0.7 || Math.abs(Math.abs(rx) - Math.abs(ry) * 0.9) < 0.6) col = 12;
        setPx(lx + dx, ly + dy, col);
      }
    }
  }

  function drawIce(cx, cy, size, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = size / 2;
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        const rx = dx * c + dy * s;
        const ry = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry) > hs) continue;
        if (Math.abs(rx) > hs - 1.0 && Math.abs(ry) > hs - 1.0) continue;
        let col = 11;
        if (rx > hs - 1.5 || ry > hs - 1.5) col = 10;
        else if (rx < -hs + 1.8 || ry < -hs + 1.8) col = 12;
        if (Math.abs(rx) > hs - 0.85 || Math.abs(ry) > hs - 0.85) col = 1;
        setPx(cx + dx, cy + dy, col);
      }
    }
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 31;
    const hw = 16.5;
    const topY = 12;
    const botY = 64;
    const liqY = 19;
    const ry = 5.0;

    // 1. Thick heavy C-shaped glass handle on right
    const hx = cx + 16.5;
    const hy = 40;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -2; dx <= 14; dx++) {
        const dOuter = (dx / 11.2) ** 2 + (dy / 14.5) ** 2;
        const dInner = ((dx - 0.8) / 5.4) ** 2 + (dy / 8.8) ** 2;
        if (dOuter <= 1.0 && dInner >= 1.0 && dx > -1.5) {
          let c = 4;
          if (dy < -8 || dx < 2) c = 5;
          else if (dy > 8 || dx > 8.5) c = 2;
          else if (dInner < 1.32) c = 3;
          setPx(hx + dx, hy + dy, c);
        }
      }
    }

    // 2. Back glass rim
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const ny = (y - topY) / ry;
        if (nx * nx + ny * ny <= 1.0 && ny <= 0.1) setPx(x, y, 3);
      }
    }

    // 3. Heavy beer-mug style highball glass body with base facets
    for (let y = topY; y <= botY; y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.4 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 5.2) {
          // Heavy faceted glass bottom slab
          const dimple = Math.sin(u * 10.0) > 0.35;
          setPx(x, y, y > botArc - 2.0 ? 2 : (dimple ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.86) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y < liqY) {
          setPx(x, y, u < -0.3 ? 4 : 3);
          continue;
        }
        let col = 7;
        if (u > 0.45 || y > botArc - 8.5) col = 6;
        else if (u < -0.32) col = 8;
        if (u > -0.60 && u < -0.22 && y > liqY + 8 && y < botArc - 13) col = 9;
        // Subtle vertical mug dimple flutes near lower half
        if (y > 46 && Math.abs(Math.sin(u * 9.5)) > 0.90 && u < 0.3) col = 9;
        setPx(x, y, col);
      }
    }

    // 4. Bobbing ice cubes and tucked yellow lemon wedge
    drawLemonWedge(cx + 5.5, 25 + Math.cos(p) * 1.4, -0.35 + Math.sin(p) * 0.08);
    drawIce(cx - 5.5, 24 + Math.sin(p) * 1.4, 8, 0.25 + Math.sin(p) * 0.08);
    drawIce(cx + 1.0, 36 + Math.cos(p + 1.0) * 1.2, 8, -0.22 + Math.cos(p) * 0.07);

    // 5. Energetic fizzing carbonation bubbles rushing upward
    const bubbles = [
      { bx: -8, off: 0, sp: 1 }, { bx: 3, off: 5, sp: 2 }, { bx: -2, off: 11, sp: 1 },
      { bx: 6, off: 17, sp: 2 }, { bx: -5, off: 22, sp: 1 }, { bx: 1, off: 28, sp: 2 },
      { bx: 8, off: 34, sp: 1 }, { bx: -7, off: 40, sp: 2 }, { bx: 4, off: 9, sp: 1 },
      { bx: -1, off: 25, sp: 1 }, { bx: -9, off: 31, sp: 1 }
    ];
    for (const b of bubbles) {
      const u = ((t * b.sp + b.off) % N) / N;
      const by = (botY - 8) - u * (botY - 8 - liqY);
      const bx = cx + b.bx + Math.sin(u * Math.PI * 4 + b.off) * 1.0;
      setPx(bx, by, 5);
      if (b.off % 3 === 0) setPx(bx + 1, by, 9);
    }

    // 6. Front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76 && (ny >= -0.05 || d >= 0.90)) {
          setPx(x, y, nx < 0.25 ? 5 : 4);
        }
      }
    }

    // 7. Crisp vertical glass highlight
    for (let y = topY + 6; y <= botY - 8; y++) {
      const lx = Math.round(cx - hw * 0.66);
      setPx(lx, y, 5);
      if (y % 5 !== 0 && y < botY - 14) setPx(lx + 1, y, 4);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    render(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return highball_glass_16bit;
},
function(){
const mojito_cocktail_16bit = (() => {
  // モヒート　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 34, 30],      // 1: dark chromatic outline
    // Tall clear glass & sparkling clear soda
    [98, 130, 160],    // 2: glass deep shade
    [154, 188, 218],   // 3: glass mid
    [204, 232, 248],   // 4: glass rim light / clear soda
    [252, 254, 255],   // 5: bright white glint / bubble
    // Crushed sparkling ice crystals
    [158, 206, 224],   // 6: crushed ice shadow
    [214, 242, 252],   // 7: crushed ice bright face
    // Fresh vibrant green mint leaves
    [26, 94, 42],      // 8: mint deep shade
    [48, 146, 62],     // 9: mint rich green
    [94, 198, 86],     // 10: mint bright leaf
    [158, 232, 132],   // 11: mint leaf highlight
    // Bright green lime slice
    [40, 118, 42],     // 12: lime rind dark
    [94, 186, 60],     // 13: lime bright rind
    [176, 232, 112],   // 14: lime juicy pulp
    [232, 250, 202]    // 15: lime segment pith
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function halfW(y, topY, botY) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 15.2 - v * 2.2;
  }

  function drawMintLeaf(mx, my, ang, len, wid) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -len; dy <= len; dy++) {
      for (let dx = -wid; dx <= wid; dx++) {
        const u = dx / wid;
        const v = dy / len;
        if (Math.abs(v) > 1.0) continue;
        const profile = Math.sin((1 - Math.abs(v)) * Math.PI * 0.5) * 1.05;
        if (Math.abs(u) > profile) continue;
        const rx = mx + dx * c - dy * s;
        const ry = my + dx * s + dy * c;
        let col = 9;
        if (Math.abs(u) < 0.16) col = 11;
        else if (u > 0.35 || v > 0.35) col = 8;
        else if (u < -0.2 && v < 0.1) col = 10;
        setPx(rx, ry, col);
      }
    }
  }

  function drawLimeWheel(lx, ly, r) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let col = 14;
        if (d > r - 1.5) col = dy > 1 ? 12 : 13;
        else if (d > r - 2.3) col = 15;
        else if (d < 1.3) col = 15;
        else if (Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.7) col = 15;
        setPx(lx + dx, ly + dy, col);
      }
    }
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 37;
    const topY = 17;
    const botY = 66;
    const liqY = 23;
    const ry = 4.8;

    // 1. Back rim
    const hwTop = halfW(topY, topY, botY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        if (nx * nx + ny * ny <= 1.0 && ny <= 0.1) setPx(x, y, 3);
      }
    }

    // 2. Tall clear glass with crisp soda & sparkling crushed ice pile
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y, topY, botY);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.4 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.4) {
          setPx(x, y, y > botArc - 2.0 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.86) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y < liqY) {
          setPx(x, y, u < -0.3 ? 4 : 3);
          continue;
        }
        // Larger sparkling faceted crushed ice crystals inside clear soda
        const cell = ((Math.floor(x / 4) * 13 + Math.floor(y / 4) * 29) % 7);
        let col = 4;
        if (y < liqY + 14 || y > botArc - 15) {
          if (cell === 0 || cell === 2) col = 5;
          else if (cell === 1 || cell === 4) col = 7;
          else if (cell === 3) col = 6;
          else col = 4;
        } else {
          col = u > 0.45 ? 3 : (u < -0.3 ? 4 : 3);
          if (cell === 0 || cell === 5) col = 7;
        }
        setPx(x, y, col);
      }
    }

    // 3. Suspended lime wedge & muddled mint leaves inside glass
    drawLimeWheel(cx + 4.5, 45, 7);
    drawMintLeaf(cx - 5.5, 36, -0.55, 6, 3.2);
    drawMintLeaf(cx + 2.0, 31, 0.72, 6, 3.0);

    // 4. Rising sparkling soda bubbles weaving through crushed ice & mint
    const bubbles = [
      { bx: -7, off: 0 }, { bx: 2, off: 7 }, { bx: -2, off: 14 },
      { bx: 5, off: 21 }, { bx: -5, off: 28 }, { bx: 0, off: 35 },
      { bx: 7, off: 41 }, { bx: -6, off: 11 }
    ];
    for (const b of bubbles) {
      const u = ((t + b.off) % N) / N;
      const by = (botY - 8) - u * (botY - 8 - liqY);
      const bx = cx + b.bx + Math.sin(u * Math.PI * 4 + b.off) * 1.4;
      setPx(bx, by, 5);
    }

    // 5. Lush mint sprig perched on top gently swaying + bright lime wheel
    const sway = Math.sin(p) * 0.14;
    drawLimeWheel(cx + 8.5, 19.5, 7);
    drawMintLeaf(cx - 7.5, 13.5, -0.75 + sway, 7, 3.6);
    drawMintLeaf(cx - 1.5, 12.0, 0.25 + sway, 7, 3.6);
    drawMintLeaf(cx - 4.0, 17.5, -0.1 + sway * 0.5, 5, 3.0);

    // 6. Front rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76 && (ny >= -0.05 || d >= 0.90)) {
          setPx(x, y, nx < 0.25 ? 5 : 4);
        }
      }
    }

    // 7. Crisp vertical glass highlight
    for (let y = topY + 6; y <= botY - 8; y++) {
      const hw = halfW(y, topY, botY);
      const lx = Math.round(cx - hw * 0.65);
      setPx(lx, y, 5);
      if (y % 5 !== 0 && y < botY - 14) setPx(lx + 1, y, 4);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    render(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return mojito_cocktail_16bit;
},
function(){
const tropical_cocktail_16bit = (() => {
  // トロピカルカクテル　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 18, 28],      // 1: dark chromatic outline
    // Clear stemmed tropical glass
    [102, 128, 160],   // 2: glass deep shade
    [158, 186, 216],   // 3: glass mid
    [212, 232, 248],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Three vivid sunset layers (red -> orange -> sunny yellow)
    [164, 26, 40],     // 6: bottom deep ruby red
    [224, 52, 54],     // 7: bottom vivid red
    [238, 122, 28],    // 8: middle rich orange
    [252, 174, 48],    // 9: middle bright orange
    [252, 216, 62],    // 10: top sunny yellow
    [255, 244, 148],   // 11: top glowing highlight
    // Golden pineapple wedge garnish
    [194, 134, 24],    // 12: pineapple rind
    [248, 206, 62],    // 13: pineapple flesh
    [255, 238, 140],   // 14: pineapple glint
    // Tiny cute paper cocktail umbrella
    [206, 44, 114],    // 15: umbrella magenta stripe
    [252, 116, 172],   // 16: umbrella bright pink stripe
    [52, 186, 198],    // 17: umbrella cyan stripe
    [192, 144, 92]     // 18: wooden toothpick shaft
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawPineapple(px, py) {
    // Triangular golden pineapple wedge perched on right rim
    for (let dy = -9; dy <= 4; dy++) {
      for (let dx = -2; dx <= 10; dx++) {
        if (dx < 0 || dx + dy * 0.8 > 8.5 || dx - dy * 0.9 < 0.5) continue;
        let c = 13;
        if (dx + dy * 0.8 > 6.8) c = 12;
        else if (dx < 4 && dy < 0) c = 14;
        setPx(px + dx, py + dy, c);
      }
    }
  }

  function drawUmbrella(t) {
    const p = (t / N) * Math.PI * 2;
    const twirl = Math.sin(p);
    // Tiny cocktail umbrella tilted on left rim
    const cx = 25;
    const cy = 14;
    // Wooden pick extending into drink
    for (let s = 0; s <= 18; s++) {
      setPx(cx + s * 0.28, cy + 1 + s * 0.90, 18);
    }
    // Conical paper umbrella canopy with clean bold rotating stripes
    for (let dy = -7; dy <= 1; dy++) {
      const w = (dy + 7) * 1.15;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        const px = cx - 1 + dx * 0.94 + dy * 0.34;
        const py = cy + dy * 0.94 - dx * 0.34;
        const seg = Math.floor(((dx + w) / Math.max(1, w * 2)) * 3 + (twirl * 0.6 + 3)) % 3;
        let c = seg === 0 ? 16 : (seg === 1 ? 17 : 15);
        if (dy === -7) c = 18;
        if (dy === 1) c = seg === 1 ? 17 : 15;
        setPx(px, py, c);
      }
    }
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 36;
    const topY = 23;
    const bowlBot = 55;
    const liqY = 27;
    const ry = 5.4;

    // 1. Graceful stemmed glass pedestal foot
    for (let y = bowlBot; y <= 62; y++) {
      const hw = 3.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        setPx(x, y, x < cx ? 5 : (x > cx + 1 ? 2 : 3));
      }
    }
    for (let y = 62; y <= 66; y++) {
      const v = (y - 62) / 4;
      const hw = 5.0 + v * 9.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === 66 ? 2 : (u < -0.2 ? 5 : (u > 0.45 ? 2 : 4)));
      }
    }

    // 2. Umbrella shaft behind front glass lip
    drawUmbrella(t);

    // 3. Rounded tropical glass bowl with three sunset gradient layers
    for (let y = topY; y <= bowlBot; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const bulge = Math.sin(v * Math.PI) * 5.2;
      const hw = Math.max(4.5, 13.8 + bulge - Math.pow(v, 2.5) * 9.5);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.87) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        const wave = Math.sin(u * 4.2 + p) * 1.1;
        if (y < liqY + wave) {
          setPx(x, y, u < -0.3 ? 4 : 3);
          continue;
        }
        // Red -> Orange -> Sunny Yellow layers with crisp soft dither seam
        const bayer = ((x & 1) ^ (y & 1)) * 1.4;
        const yy = y + wave * 0.7 + bayer;
        let col = 10;
        if (yy > 45.5) col = u > 0.38 ? 6 : 7;
        else if (yy > 36.5) col = u > 0.42 ? 8 : 9;
        else col = u < -0.25 ? 11 : 10;
        setPx(x, y, col);
      }
    }

    // 4. Liquid top ellipse
    const hwTop = 13.8;
    for (let y = Math.round(liqY - 4.0); y <= Math.round(liqY + 4.0); y++) {
      for (let x = Math.round(cx - hwTop + 2); x <= Math.round(cx + hwTop - 2); x++) {
        const nx = (x - cx) / (hwTop - 2);
        const ny = (y - liqY) / 3.8;
        if (nx * nx + ny * ny <= 1.0) setPx(x, y, nx < 0.2 ? 11 : 10);
      }
    }

    // 5. Golden pineapple wedge perched cleanly on right rim
    drawPineapple(cx + 10.5, 22);

    // 6. Front rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76 && (ny >= -0.05 || d >= 0.90)) {
          setPx(x, y, nx < 0.25 ? 5 : 4);
        }
      }
    }

    // 7. Re-draw top umbrella cleanly in front
    drawUmbrella(t);

    // 8. Curved glass specular streak
    for (let y = topY + 6; y <= bowlBot - 8; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const hw = Math.max(4.5, 13.8 + Math.sin(v * Math.PI) * 5.2 - Math.pow(v, 2.5) * 9.5);
      const lx = Math.round(cx - hw * 0.66);
      setPx(lx, y, 5);
      if (y % 4 !== 0 && y < bowlBot - 14) setPx(lx + 1, y, 4);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    render(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return tropical_cocktail_16bit;
},
function(){
const martini_cocktail_16bit = (() => {
  // マティーニ　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 32, 42],      // 1: dark chromatic outline
    // Clear inverted-triangle martini glass & icy spirit
    [104, 130, 162],   // 2: glass deep shade
    [160, 188, 218],   // 3: glass mid
    [214, 234, 248],   // 4: glass light / icy liquid
    [253, 254, 255],   // 5: glass bright sparkle highlight
    // Cocktail pick
    [172, 132, 86],    // 6: pick shaft
    [226, 192, 134],   // 7: pick bead top
    // Green olive with red pimento center
    [52, 92, 34],      // 8: olive dark shadow
    [98, 146, 52],     // 9: olive rich green mid
    [152, 196, 86],    // 10: olive bright highlight
    [214, 48, 52],     // 11: red pimento center
    [252, 126, 120]    // 12: pimento glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 37;
    const topY = 17;
    const coneBot = 41;
    const topHW = 25.0;
    const ry = 5.6;
    const liqBase = 23;
    const tilt = Math.sin(p) * 2.2;

    // 1. Tall crisp slender stem & wide circular base
    for (let y = coneBot - 1; y <= 63; y++) {
      setPx(cx - 1.5, y, 5);
      setPx(cx - 0.5, y, 4);
      setPx(cx + 0.5, y, 3);
      setPx(cx + 1.5, y, 2);
    }
    for (let y = 62; y <= 67; y++) {
      const v = (y - 62) / 5;
      const hw = 4.0 + Math.pow(v, 0.72) * 12.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === 67 ? 2 : (u < -0.2 ? 5 : (u > 0.45 ? 2 : 4)));
      }
    }

    // 2. Back rim
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - topHW); x <= Math.round(cx + topHW); x++) {
        const nx = (x - cx) / topHW;
        const ny = (y - topY) / ry;
        if (nx * nx + ny * ny <= 1.0 && ny <= 0.1) setPx(x, y, 3);
      }
    }

    // 3. Inverted-triangle glass bowl filled with crystal-clear spirit
    for (let y = topY; y <= coneBot; y++) {
      const v = (y - topY) / (coneBot - topY);
      const hw = topHW * (1 - v) + 2.2 * v;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.88 - v * 0.04) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        const ly = liqBase + u * tilt;
        if (y < ly) {
          setPx(x, y, u < -0.4 ? 4 : 3);
          continue;
        }
        // Clear icy crystalline tint
        let col = 4;
        if (u > 0.42 || y > coneBot - 5) col = 3;
        else if (u < -0.35) col = 5;
        if (u > 0.7) col = 2;
        setPx(x, y, col);
      }
    }

    // 4. Gently tilting crystal liquid surface ellipse
    const hwL = topHW * (1 - (liqBase - topY) / (coneBot - topY)) + 1.0;
    for (let y = Math.round(liqBase - 6.0); y <= Math.round(liqBase + 6.0); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - (liqBase + nx * tilt)) / 3.8;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        setPx(x, y, d > 0.80 ? 5 : (nx < -0.2 ? 5 : 4));
      }
    }

    // 5. Cocktail pick piercing plump green olive with red pimento center
    const ox = cx + 2;
    const oy = liqBase + 1.5 + Math.sin(p) * 0.6;
    for (let s = 0; s <= 24; s++) {
      const px = cx + 14 - s * 0.72;
      const py = 10 + s * 0.76;
      setPx(px, py, 6);
      if (s === 0) {
        setPx(px - 1, py, 7); setPx(px + 1, py, 7); setPx(px, py - 1, 7);
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = (dx / 4.8) ** 2 + (dy / 4.2) ** 2;
        if (d > 1.0) continue;
        let c = 9;
        if (dx > 1.6 || dy > 1.6) c = 8;
        else if (dx < -1.0 && dy < 0.0) c = 10;
        // Bright red pimento eye on olive side
        const pd = ((dx + 1.5) / 1.8) ** 2 + ((dy - 0.5) / 1.8) ** 2;
        if (pd < 1.0) c = pd < 0.35 ? 12 : 11;
        setPx(ox + dx, oy + dy, c);
      }
    }
    // Redraw upper pick tip coming cleanly out of olive
    for (let s = 0; s <= 11; s++) {
      const px = cx + 14 - s * 0.72;
      const py = 10 + s * 0.76;
      setPx(px, py, 6);
      if (s === 0) {
        setPx(px - 1, py, 7); setPx(px + 1, py, 7); setPx(px, py - 1, 7);
      }
    }

    // 6. Front glass rim lip with sparkling twinkling glint
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - topHW); x <= Math.round(cx + topHW); x++) {
        const nx = (x - cx) / topHW;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && (ny >= -0.05 || d >= 0.90)) {
          setPx(x, y, nx < 0.25 ? 5 : 4);
        }
      }
    }
    if ((t % 24) < 10) {
      const sx = cx - 22;
      const sy = topY + 1;
      setPx(sx, sy, 5); setPx(sx - 1, sy, 5); setPx(sx + 1, sy, 5);
      setPx(sx, sy - 1, 5); setPx(sx, sy + 1, 5);
    }

    // 7. Diagonal glass highlight down left wall
    for (let y = topY + 4; y <= coneBot - 3; y++) {
      const v = (y - topY) / (coneBot - topY);
      const hw = topHW * (1 - v) + 2.2 * v;
      setPx(Math.round(cx - hw * 0.72), y, 5);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    render(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return martini_cocktail_16bit;
},
function(){
const whiskey_rocks_16bit = (() => {
  // ウイスキーロック　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 18, 18],      // 1: dark chromatic outline
    // Heavy thick-bottomed rocks glass
    [98, 128, 160],    // 2: glass deep shade
    [154, 184, 214],   // 3: glass mid
    [210, 232, 246],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Deep rich amber whiskey
    [96, 38, 12],      // 6: whiskey deep shadow
    [150, 68, 18],     // 7: whiskey rich amber
    [206, 114, 30],    // 8: whiskey luminous copper-gold
    [244, 178, 72],    // 9: amber caustic reflection glow
    // Large hand-carved crystal round ice sphere
    [146, 184, 208],   // 10: sphere cool shadow
    [204, 232, 246],   // 11: sphere mid
    [248, 254, 255]    // 12: sphere crisp glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 34;
    const hw = 21.8;
    const topY = 17;
    const botY = 60;
    const liqY = 30;
    const ry = 6.8;

    // 1. Back glass rim
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const ny = (y - topY) / ry;
        if (nx * nx + ny * ny <= 1.0 && ny <= 0.1) setPx(x, y, 3);
      }
    }

    // 2. Sturdy low heavy rocks glass filled with deep amber whiskey
    for (let y = topY; y <= botY; y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.8 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
        if (y > botArc) continue;
        // Very thick classic crystal slab glass base!
        if (y > botArc - 8.2) {
          let c = 3;
          if (y > botArc - 2.4) c = 2;
          else if (u < -0.25 && u > -0.78 && y < botArc - 3.8) c = 5;
          // Shimmering amber caustic bounce light reflecting through thick glass base
          const glow = Math.sin(u * 4.5 + p);
          if (y < botArc - 4.2 && y > botArc - 8.0 && glow > 0.25 && Math.abs(u) < 0.72) c = 9;
          else if (y < botArc - 5.2 && Math.abs(u) < 0.6) c = 8;
          setPx(x, y, c);
          continue;
        }
        if (Math.abs(u) > 0.89) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y < liqY) {
          setPx(x, y, u < -0.35 ? 4 : 3);
          continue;
        }
        let col = 7;
        if (u > 0.48 || y > botArc - 10.5) col = 6;
        else if (u < -0.32) col = 8;
        if (u > -0.64 && u < -0.30 && y > liqY + 5 && y < botArc - 12) col = 9;
        setPx(x, y, col);
      }
    }

    // 3. Large smooth hand-carved round ice sphere rotating & gently bobbing
    const icy = 33.5 + Math.sin(p) * 1.3;
    const ir = 11.4;
    const rot = Math.sin(p) * 0.45;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > ir) continue;
        const nx = dx / ir;
        const ny = dy / ir;
        let col = 11;
        // Submerged lower hemisphere catches warm amber whiskey tint
        if (dy > 1.2) {
          col = nx > 0.35 || ny > 0.6 ? 8 : 9;
          if (ny > 0.78) col = 7;
        } else {
          if (nx > 0.42 || ny > 0.35) col = 10;
          else if (nx < -0.20 && ny < 0.1) col = 12;
        }
        // Subtle rotating internal ice crack/facet gleam
        const facet = Math.cos((nx - rot * 0.6) * 5.0 + ny * 3.0);
        if (facet > 0.88 && d < ir - 2.0) col = dy > 1 ? 12 : 12;
        if (d > ir - 1.1) col = dy > 2 ? 6 : 1;
        setPx(cx + dx, icy + dy, col);
      }
    }

    // 4. Liquid top meniscus ellipse hugging around the sphere
    const lrx = hw - 2.0;
    for (let y = Math.round(liqY - 4.8); y <= Math.round(liqY + 4.8); y++) {
      for (let x = Math.round(cx - lrx); x <= Math.round(cx + lrx); x++) {
        const nx = (x - cx) / lrx;
        const ny = (y - liqY) / 4.4;
        const d = nx * nx + ny * ny;
        if (d > 1.0 || d < 0.76) continue;
        setPx(x, y, ny > 0 ? 9 : 6);
      }
    }

    // 5. Front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && (ny >= -0.05 || d >= 0.90)) {
          setPx(x, y, nx < 0.25 ? 5 : 4);
        }
      }
    }

    // 6. Crisp vertical specular highlights
    for (let y = topY + 6; y <= botY - 10; y++) {
      const lx = Math.round(cx - hw * 0.72);
      setPx(lx, y, 5);
      if (y % 5 !== 0 && y < botY - 16) setPx(lx + 1, y, 4);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    render(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return whiskey_rocks_16bit;
},
function(){
const plum_wine_glass_16bit = (() => {
  // 梅酒ロック　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 24, 22],      // 1: dark chromatic outline
    // Round-bottomed clear glass
    [100, 128, 160],   // 2: glass deep shade
    [156, 186, 214],   // 3: glass mid
    [212, 232, 248],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Golden umeshu plum wine
    [164, 100, 18],    // 6: umeshu deep amber shadow
    [214, 148, 34],    // 7: umeshu rich gold
    [244, 198, 66],    // 8: umeshu glowing gold
    [255, 238, 142],   // 9: golden surface ring sheen
    // Ice cube
    [164, 206, 228],   // 10: ice shadow
    [216, 240, 250],   // 11: ice mid
    [250, 254, 255],   // 12: ice glint
    // Plump dark-green whole ume plum resting at bottom
    [36, 72, 32],      // 13: ume dark shadow
    [68, 118, 44],     // 14: ume deep green mid
    [122, 168, 68]     // 15: ume soft highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function halfW(y, topY, botY) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    if (v < 0.55) return 19.2 + Math.sin((v / 0.55) * Math.PI * 0.5) * 4.4;
    const u = (v - 0.55) / 0.45;
    return 23.6 * Math.sqrt(Math.max(0, 1 - u * u * 0.88));
  }

  function drawIce(cx, cy, size, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = size / 2;
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        const rx = dx * c + dy * s;
        const ry = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry) > hs) continue;
        if (Math.abs(rx) > hs - 1.1 && Math.abs(ry) > hs - 1.1) continue;
        let col = 11;
        if (rx > hs - 1.6 || ry > hs - 1.6) col = 10;
        else if (rx < -hs + 1.8 || ry < -hs + 1.8) col = 12;
        if (Math.abs(rx) > hs - 0.85 || Math.abs(ry) > hs - 0.85) col = 1;
        setPx(cx + dx, cy + dy, col);
      }
    }
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 35;
    const topY = 17;
    const botY = 61;
    const liqY = 28;
    const ry = 7.4;

    // 1. Back rim
    const hwTop = halfW(topY, topY, botY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        if (nx * nx + ny * ny <= 1.0 && ny <= 0.1) setPx(x, y, 3);
      }
    }

    // 2. Round-bottomed clear glass bowl filled with golden umeshu
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y, topY, botY);
      if (hw < 2) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (y > botY - 4.2) {
          setPx(x, y, y > botY - 1.8 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.89) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y < liqY) {
          setPx(x, y, u < -0.3 ? 4 : 3);
          continue;
        }
        let col = 7;
        if (u > 0.48 || y > botY - 8.5) col = 6;
        else if (u < -0.32) col = 8;
        if (u > -0.62 && u < -0.28 && y > liqY + 7 && y < botY - 11) col = 9;
        setPx(x, y, col);
      }
    }

    // 3. Plump dark-green whole ume plum resting at bottom gently swaying
    const ux = cx + 1.5 + Math.sin(p) * 1.0;
    const uy = 49.5 + Math.cos(p * 2) * 0.6;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = (dx / 6.8) ** 2 + (dy / 5.8) ** 2;
        if (d > 1.0) continue;
        let col = 14;
        if (dx > 2.2 || dy > 2.0) col = 13;
        else if (dx < -1.8 && dy < -0.8) col = 15;
        // Cute tiny ume cleft dimple
        if (Math.abs(dx - 2) < 0.8 && dy < -1 && dy > -5) col = 13;
        setPx(ux + dx, uy + dy, col);
      }
    }

    // 4. Bobbing crystal ice cube near top-left
    drawIce(cx - 5.5, 30 + Math.sin(p) * 1.4, 9, 0.24 + Math.sin(p) * 0.08);

    // 5. Golden surface ellipse with expanding light ring
    const hwL = halfW(liqY, topY, botY) - 2.2;
    const ringR = (t / N) * 0.9;
    for (let y = Math.round(liqY - 6.0); y <= Math.round(liqY + 6.0); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - liqY) / 5.4;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const r = Math.sqrt(d);
        if (r > 0.80) setPx(x, y, ny < 0 ? 6 : 9);
        else if (Math.abs(r - ringR * 0.85) < 0.085 && r < 0.72) setPx(x, y, 9);
      }
    }

    // 6. Front rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76 && (ny >= -0.05 || d >= 0.90)) {
          setPx(x, y, nx < 0.25 ? 5 : 4);
        }
      }
    }

    // 7. Curved glass specular streak
    for (let y = topY + 6; y <= botY - 8; y++) {
      const hw = halfW(y, topY, botY);
      if (hw < 5) continue;
      const lx = Math.round(cx - hw * 0.70);
      setPx(lx, y, 5);
      if (y % 5 !== 0 && y < botY - 14) setPx(lx + 1, y, 4);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    render(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return plum_wine_glass_16bit;
},
function(){
const energy_drink_can_16bit = (() => {
  // エナジードリンク　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 18, 28],      // 1: dark chromatic outline
    // Sleek black aluminum can
    [28, 30, 42],      // 2: black can deep shadow
    [48, 52, 68],      // 3: black can mid
    [78, 84, 106],     // 4: black can sheen
    [122, 130, 156],   // 5: metallic reflection streak
    // Silver aluminum top rim & bottom lip
    [118, 128, 148],   // 6: silver shadow
    [176, 188, 208],   // 7: silver mid
    [224, 232, 246],   // 8: silver light
    [253, 254, 255],   // 9: silver specular glint
    // Vibrant neon yellow-green lightning band (no text!)
    [68, 156, 26],     // 10: lime dark shade
    [132, 224, 38],    // 11: lime neon mid
    [210, 255, 86],    // 12: lime bright highlight
    // Popping electric blue carbonation bubbles
    [44, 148, 238],    // 13: blue fizz deep
    [116, 212, 255],   // 14: blue fizz bright
    [232, 252, 255]    // 15: blue fizz core glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function render(t) {
    // Energetic subtle vibration / jitter of the can
    const jx = (t % 8 === 1 || t % 12 === 5) ? 1 : ((t % 8 === 3) ? -1 : 0);
    const jy = (t % 10 === 2) ? -1 : 0;
    const cx = 36 + jx;
    const topY = 17 + jy;
    const botY = 63 + jy;
    const hw = 14.5;

    // 1. Sleek black aluminum can body with tapered top shoulder & bottom lip
    for (let y = topY; y <= botY; y++) {
      let chw = hw;
      if (y < topY + 5) chw = hw - (topY + 5 - y) * 0.55;
      else if (y > botY - 3) chw = hw - (y - (botY - 3)) * 0.7;
      for (let x = Math.round(cx - chw); x <= Math.round(cx + chw); x++) {
        const u = (x - cx) / chw;
        // Bottom silver rim lip
        if (y >= botY - 2) {
          setPx(x, y, y === botY ? 6 : (u < -0.2 ? 9 : (u > 0.45 ? 6 : 8)));
          continue;
        }
        // Top silver shoulder collar
        if (y <= topY + 4) {
          setPx(x, y, y === topY + 4 ? 6 : (u < -0.2 ? 9 : (u > 0.45 ? 6 : 8)));
          continue;
        }
        // Sleek matte-metallic black body
        let col = 3;
        if (u > 0.42) col = 2;
        else if (u < -0.35) col = 4;
        if (u > -0.68 && u < -0.46) col = 5;

        // Bold electric neon yellow-green lightning-bolt band motif (no text!)
        if (y === topY + 12 || y === topY + 13 || y === botY - 11 || y === botY - 10) {
          col = u > 0.45 ? 10 : (u < -0.35 ? 12 : 11);
        } else if (y >= topY + 15 && y <= botY - 13) {
          const vy = (y - (topY + 15)) / ((botY - 13) - (topY + 15));
          // Sharp classic diagonal lightning bolt: upper slash down-left, flat shelf, lower spike down-left
          let isBolt = false;
          if (vy < 0.48) {
            const leftE = 0.08 - vy * 0.90;
            const rightE = 0.42 - vy * 0.65;
            if (u >= leftE && u <= rightE) isBolt = true;
          } else if (vy <= 0.56) {
            if (u >= -0.35 && u <= 0.45) isBolt = true;
          } else {
            const sv = (vy - 0.56) / 0.44;
            const leftE = -0.10 - sv * 0.24;
            const rightE = 0.34 * (1 - sv * 0.88) - 0.20 * sv;
            if (u >= leftE && u <= rightE) isBolt = true;
          }
          if (isBolt) col = u < 0.0 ? 12 : (u > 0.24 ? 10 : 11);
        }
        setPx(x, y, col);
      }
    }

    // 2. Top flat silver aluminum lid ellipse with open pull-tab hole
    const lr = hw - 2.6;
    for (let y = topY - 3; y <= topY + 3; y++) {
      for (let x = Math.round(cx - lr); x <= Math.round(cx + lr); x++) {
        const nx = (x - cx) / lr;
        const ny = (y - topY) / 3.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.78) setPx(x, y, ny > 0 ? 9 : 7);
        else setPx(x, y, ny < 0 ? 7 : 8);
      }
    }
    // Dark open drinking mouth slit on front-left of top lid
    for (let dy = 0; dy <= 1; dy++) {
      for (let dx = -5; dx <= -1; dx++) setPx(cx + dx, topY + dy, 2);
    }
    // Raised metallic pull-tab ring lifted slightly right
    setPx(cx + 2, topY - 1, 9); setPx(cx + 3, topY - 1, 9); setPx(cx + 4, topY - 1, 8);
    setPx(cx + 2, topY, 7); setPx(cx + 4, topY, 6);
    setPx(cx + 3, topY + 1, 8);

    // 3. Electric blue fizzy bubbles bursting & popping out of the opened mouth
    const bubbles = [
      { bx: -4, off: 0, r: 2.0 },
      { bx: -1, off: 12, r: 1.5 },
      { bx: -6, off: 24, r: 1.8 },
      { bx: 0, off: 36, r: 1.4 },
      { bx: -3, off: 18, r: 1.2 },
      { bx: 2, off: 6, r: 1.2 }
    ];
    for (const b of bubbles) {
      const u = ((t + b.off) % N) / N;
      const by = (topY - 2) - u * 11.5;
      if (by < 4) continue;
      const bx = cx + b.bx + Math.sin(u * Math.PI * 3 + b.off) * 2.2;
      if (u < 0.85) {
        const ri = b.r > 1.6 ? 1 : 0;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            setPx(bx + dx, by + dy, dx < 0 && dy < 0 ? 15 : (dx > 0 || dy > 0 ? 13 : 14));
          }
        }
      } else {
        setPx(bx - 1, by, 14);
        setPx(bx + 1, by, 14);
        setPx(bx, by - 1, 15);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    render(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return energy_drink_can_16bit;
}
]);
